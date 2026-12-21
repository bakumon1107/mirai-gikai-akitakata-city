# トップ構成・パーツ候補・細部ヒアリング・シミュレーター仕様（Step 5.5 参照）

Step 5.5 で作業者へおすすめ構成を提示し、着手承認を得るときに参照するリファレンス。

---

## おすすめトップ構成・パーツの提案目安

調査結果から次の目安で `homeLayout` とパーツ候補（仮案）を提示し、利用者の希望に合わせて調整した内容を調査レポート末尾に記録する（議事録の原文は表示せず、要約・わかりやすい表現と公式会議録への出典リンクで対応する方針）。

| 調査結果 | おすすめ `homeLayout` | `features` の目安 |
|---|---|---|
| Tier 2（議案のAI解説が成立） | `"bills"`（議案中心） | `bills: true` ＋ 取れるアーカイブパーツを `true`（※`homeLayout: "bills"` は `bills: true` が前提） |
| Tier 1（議案一覧のみ）＋アーカイブ強/中 | `"archive"`（議事録・活動中心） | `bills: true` ＋ `generalQuestions` / `committeeMinutes` / `pressConferences` のうち取れるものを `true`（記者会見や委員会が `false` でもトップのヒーローは自動フォールバックされる） |
| Tier 1（議案一覧のみ）＋アーカイブ弱/なし | `"archive"` または `"bills"` | `bills: true`、取れないアーカイブパーツは `false` |
| Tier 0（議案一覧なし） | `"archive"` | `bills: false` ＋ 取れるアーカイブパーツのみ `true` |
| 議決結果が個人記名採決あり | 上記と同じ | `billsConfig.stanceGranularity: "member"` |
| 会派別賛否なし（可否のみ・票数のみ・会派なし） | 上記と同じ | `billsConfig.stanceGranularity: "none"`（`showFactionStances: false`） |
| 議案の議論・質疑ログなし | 上記と同じ | `billDiscussions: false` |
| 本会議会議録なし／要旨のみ | 上記と同じ | `generalQuestions: false` |
| 委員会議事録なし／匿名要約のみ | 上記と同じ | `committeeMinutes: false` |
| 首長記者会見なし | 上記と同じ | `pressConferences: false` |
| 議員名簿ページ不要 | 上記と同じ | `members: false`（使う場合は `membersConfig.hasDistricts` を選挙区有無に合わせ、`enableReportRss` の ON/OFF も確認する） |

`generalQuestions: true` にする場合は、一般質問一覧の「**テーマ別／議員別**」表示についても **切り替えできる形（既定）にするか、テーマ別固定／議員別固定にするか** をあわせてヒアリングし、決まった方針を調査レポート末尾に記録する（テンプレート標準は `SessionQuestionsViewSwitcher` による切替表示）。

---

## 細部設定・下層ページ表示形式のヒアリング（専門用語を使わない）

トップ構成とパーツの ON/OFF に加えて、次の細部項目も利用者に確認し、決まった内容を調査レポート末尾（詳細データ内のメモ）に記録する。
**質問するときは `membersConfig.hasDistricts` や `enableReportRss`、`executiveName` などのコード上の設定名・専門用語をそのまま出さず、「画面でどう見えるか」の平易な日本語で聞くこと。**
また、初心者が質問の数に圧倒されないよう、**最初から全項目を1つずつ回答させるのではなく「まずはおすすめ設定（標準のおまかせ）で始めてあとから調整できます。変えたいところがあれば教えてください」という前提で案内する**こと。

| 確認項目 | 内部の対応箇所 | 利用者への聞き方の例（専門用語なし） |
|---|---|---|
| 首長の氏名表示 | `executiveName` | 「記者会見ページなどで『市長』とだけ表示しますか？ それとも『○○市長』のように氏名も表示しますか？」 |
| 選挙区での絞り込み | `membersConfig.hasDistricts` | 「議員一覧ページに『選挙区で絞り込む』機能を表示しますか？（全市一括選挙区ならオフが自然です）」※シミュレーター出力では市・区で既定 `true` になりやすいため、全市一括の自治体では必ず確認する |
| 議員の公開 X リスト | `membersConfig.xListUrl` | 「議員をまとめた X（旧Twitter）の公開リストがあれば、議員一覧にリンクを出せます。使いますか？（あとからでも追加できます）」 |
| 議員の発信まとめ | `membersConfig.enableReportRss` | 「議員のブログ・YouTube・note などの最新投稿を、各議員ページに自動で載せますか？（既定はオフ）」 |
| やり取りの見せ方（下層ページ） | 一般質問・委員会・記者会見・議案議論の画面コンポーネント | 「一般質問・委員会・記者会見・議案の議論などのやり取りは、**吹き出し（チャット）形式**で見せますか？ それとも**要点まとめ（折りたたみ・カード）形式**にしますか？（既定は一般質問・委員会のやり取り・記者会見がチャット形式ベース、議案の議論は要約＋折りたたみです）」 |
| 運営者情報・配色 | `operator` / `externalLinks.report` / テーマカラー | 「運営者名・問い合わせ先・立場の開示・誤り報告フォーム・配色は公開前に必要ですが、まずは仮のまま進めてあとで整えますか？ 今決めますか？」 |

※ 首長氏名の表示有無や運営者情報・配色など、シミュレーターの URL パラメータで表現できない希望が出た場合も、調査レポート末尾に記録しておき、Step 6 以降の初期設定・カスタマイズで反映する。

---

## 外部シミュレーターでの実画面プレビュー（環境構築不要）

調査結果に合わせて、**プリセット済みのシミュレーター URL** を生成して利用者に提示する（Docker やローカル起動なしで、ブラウザですぐ見た目を確認できる）。

- ベース URL: `https://bakumon-mirai.github.io/local-mirai-gikai-sim/`
- クエリパラメータ:
  - `layout`: `bills` または `archive`
  - `sessionStyle`: `card`（会期カード・既定）または `bar`（開会・閉会バー）※`layout=bills` 時
  - `muni`: `city`（市・区）/ `town`（町村）/ `pref`（都道府県）
  - `stance`: `faction`（会派別）/ `member`（議員個人別）/ `none`（表示なし）
  - `bills` / `featuredBills` / `discussions` / `questions` / `committee` / `press` / `members` / `search` / `chat`: `1`（ON）または `0`（OFF）
  - `districts`: `1`（選挙区絞り込みあり）/ `0`（全市一括・絞り込みなし）※未指定時は `muni=town` のみ `0`
  - `rss`: `1`（議員の発信まとめ RSS 枠 ON）/ `0`（OFF・既定）
  - 下層画面のデザイン選択（標準と異なる場合のみ指定可）:
    - `billDetail`: `standard`（標準）/ `compact`（コンパクトカード）
    - `questionDetail`: `chat`（チャット形式・既定）/ `card`（Q&A カード形式）
    - `committeesList`: `archive`（アーカイブ型・既定）/ `filter`（フィルター一覧型）
    - `committeeDetail`: `standard`（標準）/ `simple`（シンプル）
    - `pressDetail`: `standard`（標準）/ `simple`（シンプル一覧）
- 例（Tier 2・市議会・全市一括選挙区・会派賛否あり・一般質問あり・議員一覧あり・委員会/記者会見なし）:
  `https://bakumon-mirai.github.io/local-mirai-gikai-sim/?layout=bills&sessionStyle=card&muni=city&bills=1&featuredBills=1&stance=faction&discussions=1&questions=1&committee=0&press=0&members=1&districts=0&search=1&chat=0`

利用者には「URL を開いて各パーツの ON/OFF や下層ページの見た目を確認・調整し、決まったら画面下の **『AI指示文をコピー』**（または『設定をコピー』）ボタンの内容をそのままチャットに貼ってほしい」と案内する。受け取った内容から `web/src/config/site.config.ts` へ反映し、画面デザインの補足があればあわせて対応する。
