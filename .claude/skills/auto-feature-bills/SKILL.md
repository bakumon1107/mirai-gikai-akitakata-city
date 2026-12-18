---
name: auto-feature-bills
description: 会期内の議案を住民目線の100点満点基準で評価し、注目の議案（bills.is_featured）を選定・DB反映する手順。注目議案の選定・自動設定を依頼されたときに必ず参照すること。
---

# 注目議案の自動選定（`bills.is_featured`）

会期内の議案を住民目線の共通基準（100点満点＋除外ルール）でスコアリングし、ユーザー確認のうえで `bills.is_featured` を更新する。

DB 接続は `db-access` スキル（`.claude/skills/db-access/SKILL.md`）の規約に従う。

## 前提・自治体設定の読み替え

- 評価基準の自治体名・住民呼称は、`web/src/config/site.config.ts` の `cityName` / `councilName` / `residentTerm` に合わせて読み替える（例: 県民・市民・区民・町民・村民）。
- `siteConfig.features.bills` または `siteConfig.features.featuredBills` が `false` の場合は、トップページの「注目の議案」セクションが非表示であることを事前に伝える。

---

## 評価基準（100点満点）

### 1. 住民への直接影響範囲（45点満点）

- **45点**: 自治体住民全体に広く影響する（医療・福祉・教育・交通・税など）
- **30点**: 特定の世代や状況の住民に影響する（子育て世代、高齢者、障害者など）
- **15点**: 一部の住民・事業者に影響する
- **0点**: 庁舎・役所内部や特定業者のみ、一般住民への影響がほぼない

### 2. 生活への具体的変化（35点満点）

高く評価するのは**「住民自身の」行動・選択肢・費用・受けられるサービスが変わる場合**。
行政や業者・専門職の手続きや権限が変わるだけで、住民の日常に変化が生じない場合は低く評価する。

- **35点**: 住民自身の家計・日常生活に直接的・具体的な変化をもたらす
- **20点**: 住民が受けられるサービスや手続きに変化が生じる
- **10点**: 住民生活に間接的に影響する可能性がある
- **0点**: 行政・業者・専門職側の手続きや権限・体制が変わるだけで、住民自身の行動・生活は変わらない
  （例: 「〜できるようにする」「体制を整備する」「公表する」が行政側の話の場合）

### 3. 話題性・関心度（20点満点）

- **20点**: 子育て・医療・防災・環境・貧困支援など住民関心が高いテーマ
- **10点**: 都市整備・産業・交通など一定の関心があるテーマ
- **0点**: 行政内部の手続き・人事・会計処理など関心が低いテーマ

### 除外ルール（スコアに関係なく `excluded: true`）

以下に該当する議案は、原則として注目対象から除外する。

- 予算案・補正予算案（条例・制度の変更を伴わないもの、および一般会計・特別会計・企業会計の予算案全般）
- 職員給与・定数・特殊勤務手当等の内部調整
- 和解・契約締結・外部監査契約のみの議案
- 法令改正に伴う形式的な規定整備のみ

### 採用ライン（既定）

- **`excluded: false` かつ `score >= 75` 点** を注目議案の候補とする。
- 議案数や会期の性格によって候補が 0 件または多すぎる場合（目安: 10件超）は、Step 4 の確認時にスコア上位 N 件や閾値調整（例: 70点以上 / 80点以上）、あるいは特筆すべき予算案の個別追加を提案してユーザーと決める。

---

## 実行手順

### Step 1: 対象環境と会期を確認する

作業を始める前に、以下をユーザーに確認する（依頼文で明示されていれば復唱のみ）。

1. **対象 DB**: ローカル DB（`.env`）か本番 DB（`.env.production`）か
2. **対象会期**: どの定例会・臨時会か（指定がなければ `council_sessions` の最新会期を候補として提示する）
3. **対象ステータス**: 既定は `publish_status = 'published'`（公開前の確認・設定として `draft` も含めるか必要なら確認する）

### Step 2: 対象議案と解説（`bill_contents`）を取得する

`db-access` の規約に従い、env ファイルから環境変数を読み込んで取得する（キーをコマンドに直書きしない）。

```bash
# ローカル DB の場合（本番なら .env.production に読み替える）
set -a && . ./.env && set +a

# 会期一覧の確認
curl -sS "$SUPABASE_URL/rest/v1/council_sessions?select=id,slug,name,start_date,end_date&order=start_date.desc" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"

# 対象会期の議案と解説を取得（<SESSION_ID> は上で確認した UUID）
curl -sS "$SUPABASE_URL/rest/v1/bills?select=id,bill_number,name,status,publish_status,is_featured,bill_contents(difficulty_level,title,summary,content)&council_session_id=eq.<SESSION_ID>&publish_status=eq.published&order=bill_number.asc" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"
```

- 1議案に複数の `bill_contents`（`normal` / `hard`）がある場合は、`normal` を優先して読む（なければ取得できた方を使う）。
- `bill_contents` が未登録、かつ `title`・`summary` が空の議案は評価対象外として件数を控えておく（未評価の議案の `is_featured` は不用意に書き換えない）。

### Step 3: 全評価対象議案をスコアリングする

- 議案が多い場合は 5〜10 件ずつ丁寧に評価し、漏れなく全件の以下を算出する。
  - `id`（`bills.id` の UUID。**突合には必ず `id` を使い、`bill_number` のみで突合しない**）
  - `bill_number`
  - `breakdown`: 影響範囲（0〜45） / 生活変化（0〜35） / 話題性（0〜20）
  - `score`: 上記の合計（0〜100）
  - `excluded`: `true` / `false`
  - `reason`: 50文字以内の評価理由
- 本文（`content`）が長い場合は冒頭〜主要ポイント（目安800〜1,200文字程度）と `title`・`summary` を中心に確認し、実質的な住民影響を見落とさないようにする。

### Step 4: 判定結果を一覧で提示し、承認を得る

**DB を更新する前に**、スコア降順で結果一覧をユーザーに提示し、承認を得る。

提示フォーマット例:

| 判定 | 議案番号 | タイトル | 点数 | 内訳 (影響/生活/話題) | 除外 | 現在 | 理由 |
|---|---|---|---:|---|---|---|---|
| ★ 注目 | 第12号 | ○○条例の一部改正 | 85 | 30 / 35 / 20 | - | false → **true** | 子育て世帯の利用料負担が直接軽減される |
| - | 第3号 | 一般会計補正予算 | 65 | 30 / 20 / 15 | 除外 | false | 補正予算案のため除外対象 |

あわせて以下を明記する。
- 評価対象件数・評価対象外件数（`bill_contents` 未登録など）
- 注目候補件数と、現在からの変更件数（`false → true` / `true → false`）
- 「この内容で `<対象環境>` の `bills.is_featured` を更新してよいですか？（個別の追加・除外があればお知らせください）」

### Step 5: DB へ反映し、結果を検証する

ユーザーの承認（および個別調整の指示）を受けたら、**変更が発生する議案のみ** `bills.id` 指定で `PATCH` する。

```bash
# 例: 注目に設定する議案（UUID はカンマ区切りで複数指定可能）
curl -sS -X PATCH "$SUPABASE_URL/rest/v1/bills?id=in.(<UUID1>,<UUID2>)" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"is_featured": true}'

# 例: 注目を外す議案（対象がある場合のみ）
curl -sS -X PATCH "$SUPABASE_URL/rest/v1/bills?id=in.(<UUID3>)" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{"is_featured": false}'
```

更新後、対象会期の `is_featured = true` の一覧を再取得して期待どおりの件数・議案になっていることを確認し、ユーザーに報告する。

> **キャッシュについて**: 公開サイト（`web`）のトップページは `unstable_cache`（既定 `revalidate: 600` 秒）でキャッシュされているため、REST API 経由の直接更新は反映まで最大10分程度かかることがある。即時反映が必要な場合は Admin 画面から該当議案を保存するか、再デプロイを行う。
