---
name: committee-minutes-akitakata
description: 安芸高田市議会の委員会会議録PDF（速報版・完成版）から、委員会議事録ページ（/committees）のデータをAIで生成してDBに登録する。新しい委員会会議録が公開されたとき、速報版を完成版に差し替えるときに使う。
---

# 委員会議事録データ作成スキル

## 呼び出しパターン

```
/committee-minutes-akitakata <PDF_URL> [PDF_URL ...]   # 新しい会議録を追加（メインフロー）
/committee-minutes-akitakata replace <id> <PDF_URL>    # 速報版を完成版に差し替え
/committee-minutes-akitakata review <id>               # 生成物の点検・手直し
```

引数なしで呼ばれた場合は、会議録一覧ページ（下記）を開き、まだ取り込んでいない委員会会議録を一覧にしてユーザーにどれを取り込むか確認する。

- 会議録一覧: https://www.akitakata.jp/ja/parliament/gikai201/e672-copy/ （令和8年。年が変わったらページを確認）
- 取り込み済み: `packages/seed/akitakata/committee-minutes-r8-data.ts` の `COMMITTEE_MINUTES_R8`
- **方針（2026-12 合意）**: まずは各委員会の直近1回だけを載せる。過去分をさかのぼるのはユーザーの指示があってから。

## 画面とデータの対応

| 画面 | データ |
|---|---|
| 会議ページ上部の要約 | `committee_meetings.summary` |
| 「この日に話し合われた議題」の各議題 | `committee_meeting_topics`（title / summary） |
| 議題の「主なやり取り」（問と答のペア） | `committee_meeting_topics.discussion_summary`。1行1発言の `問（熊高委員）：…` / `答（森竹商工観光課長）：…` 形式（`@mirai-gikai/shared/transcript/discussion-exchanges`） |
| 「わかりやすいやり取りを読む」（チャット形式） | `committee_meetings.speeches` の `simpleText`。**simpleText のある発言だけ**公開される |

委員長の議事進行（「答弁を求めます」「ほかにありませんか」など）は公開しない（`isProceduralSpeech`。採決結果の宣告だけは残す）。

---

## メインフロー（create）

作業フォルダは scratchpad 配下に1つ作り、PDF・中間ファイルをすべてそこに置く（以下 `<WORK>`）。コマンドはすべて `packages/seed` で実行する。

### ステップ 1: PDFを取得して中身を確認

```bash
curl -sSL -o <WORK>/<短い名前>.pdf "<PDF_URL>"
pdftotext -layout <WORK>/<短い名前>.pdf <WORK>/<短い名前>.txt
```

テキストを開いて以下を確認する。
- 委員会名・回次・開催日・速報版か完成版か
- 発言者が `○熊高委員` のように「○＋肩書」で始まっているか（パーサーはこの形を前提にしている）
- 会議次第（議題の一覧）があるか

### ステップ 2: 取り込み対象に追加

`committee-minutes-r8-data.ts` の配列に1件追加する。

```ts
{
  id: "sangyou-kousei-r080624",          // <委員会slug>-r<和暦YYMMDD>
  committeeName: "産業厚生常任委員会",
  committeeSlug: "sangyou-kousei",        // 既存の委員会と同じslugにする（DBの committees を確認）
  committeeType: "standing",              // 予算決算常任委員会は "budget"
  meetingDate: "2026-06-24",
  title: "第12回 産業厚生常任委員会（速報版）",
  sourceUrl: `${MEDIA_BASE}/…/….pdf`,
  pdfFile: "sangyou-r080624.pdf",         // <WORK> 内のファイル名
},
```

- 同じ委員会の古い回を置き換えるなら、古い要素は消してよい（DB上の古い会議は残る。ページから消すかはユーザーに確認）。
- 年が変わって配列名・ファイル名が合わなくなったら、新しいファイルに分けてよい（その場合は generate / ingest の import も直す）。

### ステップ 3: 生成（DBには書かない）

```bash
npx tsx akitakata/generate-committee-minutes.ts <WORK> <id> [id ...]
```

長い会議（決算審査など数百発言）は数十分かかるので `run_in_background` で回す。途中で止まっても、同じコマンドの再実行で続きから進む。

生成は4段階で、それぞれ `<WORK>` にキャッシュされる。

| 段階 | キャッシュ | 内容 |
|---|---|---|
| 1 | `<id>.structure.json` | 会議全体の要約・議題ごとの要約・発言範囲・質疑の要点 |
| 2 | `<id>.simple-v2.json` | 各発言のやさしい表現（原文の3〜5割の長さに要点を言い換え） |
| 3 | `<id>.exchanges-v1.json` | 議題ごとの主なやり取り（問と答のペア。通常6組まで、150発言以上の議題は12組まで） |
| 出力 | `<id>.json` | 上をまとめた取り込み用ファイル |

**プロンプトを変えたら、キャッシュのファイル名の版（`simple-v2` / `exchanges-v1`）を上げる。** 上げないと古い結果が使い回される。1件だけ作り直したいときは、該当キャッシュの要素を消して再実行する。

**議題の分け方（`<id>.structure.json`）を作り直したら、`<id>.exchanges-v1.json` も消す。** 主なやり取りは議題の順番（0始まりの添字）をキーに保存しているので、議題の数や順番が変わると別の議題に付いてしまう。

### ステップ 4: 点検（必須）

```bash
node ../../.claude/skills/committee-minutes-akitakata/scripts/check-numbers.mjs <WORK> <id> [id ...]
```

出力の見方:
- **長さの比**: 0.3〜0.5 が目安。0.7 を超えていたら、原文の言い回しを整えただけになっている（過去に実際に起きた）。プロンプトを見直す。
- **未変換(公開対象)**: 0 であること（委員長以外の発言と、委員長の採決結果の宣告が対象）。0 でなければ生成コマンドを再実行して補う。補い終わるまで主なやり取りは作られない。
- **原文にない数字**: 1件ずつ原文と見比べる。よくある原因と対処:
  - 漢数字（「二、三十代」→「20〜30代」）・ページ番号を前後の発言から補ったもの → 問題なし
  - 丸め（228万9,737円 → 229万円）→ 「約」を付ける
  - 合計の計算（学識1名＋一般8名 → 9名）→ 原文から確実に言えるなら可
  - 原文にない数字・取り違え → キャッシュ（`*.simple-v2.json` / `*.exchanges-v1.json`）を Edit で直し、生成コマンドを再実行して `<id>.json` を作り直す

あわせて、主なやり取りを数組・やさしい表現を数件、原文と読み比べ、意味がずれていないか（「申請39件のうち111本」のような関係の取り違えなど）を確認する。

### ステップ 5: ローカルDBに取り込み

```bash
npx tsx --env-file=../../.env akitakata/ingest-committee-minutes.ts <WORK> --dry-run <id>
npx tsx --env-file=../../.env akitakata/ingest-committee-minutes.ts <WORK> <id>
```

- 委員会マスター（committees）に無い委員会は作成される。
- 会議はいったん `draft` で書き、議題を入れ替えてから `published` にする。途中で止まったら同じコマンドを再実行する。
- 取り込み後、devサーバーのキャッシュを消してから画面を確認する（`/api/revalidate` に POST。`revalidateTag` は "max" なので2回読み込む）。

### ステップ 6: 画面で確認

http://localhost:3002/committees から該当の会議を開き、PC幅とスマホ幅（390px）の両方で確認する。
- 議題ごとに「主なやり取り」が問と答で出ているか、「ほかのやり取りも見る」が開くか
- 「わかりやすいやり取りを読む」に委員長の議事進行が出ていないか

### ステップ 7: ユーザーに報告

議題数・主なやり取りの組数・長さの比・数字の点検結果（直したものはその内容）・主なやり取りの例を1〜2組示す。

---

## 本番DBへの投入

**AI生成物はローカルで確認してから本番に入れる。本番DBへの書き込みは、必ずユーザーの明示の許可を取ってから行う。**

- 本番の環境変数ファイルを `--env-file` に指定して ingest を実行する（パスやキーをコミット・PR本文に書かない）。
- 本番にまだマイグレーションが当たっていない場合は投入できない。先に `npx supabase migration list --linked` で確認する（本番マイグレーションは手動）。

## 速報版 → 完成版の差し替え（replace）

1. 完成版PDFを取得し、`committee-minutes-r8-data.ts` の該当要素の `title`（「速報版」を外す）・`sourceUrl`・`pdfFile` を更新する。
2. 本文が変わっている可能性があるので、`<WORK>` の該当 `<id>.*.json` キャッシュを別名に退避してから生成をやり直す（`id` は変えない）。
3. ステップ 4〜6 を行う。会議は（委員会・開催日・タイトル）で上書きされるため、**タイトルを変えると別の会議として追加される**。古い速報版の会議はユーザーに確認のうえ非公開にする。

## 関連ファイル

- `packages/seed/akitakata/generate-committee-minutes.ts` — 生成（プロンプトはここ）
- `packages/seed/akitakata/ingest-committee-minutes.ts` — 取り込み
- `packages/seed/akitakata/committee-minutes-r8-data.ts` — 取り込み対象
- `packages/shared/src/transcript/parse-committee-minutes.ts` — PDFテキストの発言分割・議事進行の判定
- `packages/shared/src/transcript/discussion-exchanges.ts` — 主なやり取りの保存形式
- `web/src/features/committee-minutes/` — 表示
