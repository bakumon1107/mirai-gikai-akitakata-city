/**
 * 安芸高田市 令和8年第4回定例会（令和8年12月定例会）の議案メタデータ。
 *
 * 出典: https://www.akitakata.jp/ja/parliament/giketu/e507/e148/
 * 会期: 令和8年12月7日（開会）〜12月22日（委員長報告・採決）
 *       https://www.akitakata.jp/ja/parliament/nittei/v151/
 *
 * generate-bill-contents-r8-4.ts（AI解説のローカル生成）と
 * ingest-bills-r8-4.ts（DB投入）の両方から参照する。
 */

export const SESSION_SLUG = "r8-4";
export const SESSION_NAME = "令和8年 第4回定例会";
export const SESSION_START = "2026-12-07";
export const SESSION_END = "2026-12-22";
export const SESSION_URL =
  "https://www.akitakata.jp/ja/parliament/giketu/e507/e148/";

export const COM_SOUMU = "bf7b0596-a28f-4074-af9e-10b7c09e7dae"; // 総務文教常任委員会
export const COM_SANGYO = "0b0384f5-387a-4fbb-88fe-526151f29aaf"; // 産業厚生常任委員会
export const COM_YOSAN = "5fea66aa-c920-4705-9e76-bad67f1a30bd"; // 予算決算常任委員会

/** download-pdfs-r8-4.ts の保存先 */
export const PDF_DIR = "/tmp/akitakata-pdfs-r8-4";
/** generate-bill-contents-r8-4.ts が書き出し、ingest-bills-r8-4.ts が読む */
export const OUTPUT_DIR = "/tmp/bill-contents-r8-4";

const MEDIA_BASE = "https://www.akitakata.jp/akitakata-media/filer_public";

/** 議案の提出日（＝公開日）。追加議案のみ個別指定する */
export const DEFAULT_PUBLISHED_AT = "2026-12-07";

export type BillMeta = {
  billNumber: string;
  name: string;
  committeeId: string;
  /** PDF_DIR 配下のファイル名（拡張子なし）。PDF未公開なら null */
  pdfKey: string | null;
  /**
   * 市議会サイト上の議案原文PDFのURL。未公開なら null。
   * DBの `pdf_url` にもダウンロード元にもこの1箇所が使われる。
   */
  pdfUrl: string | null;
  /** ＜説明資料＞PDFのURL。無ければ省略。`<pdfKey>-setsu.pdf` として保存される */
  setsuUrl?: string;
  publishedAt?: string;
  /**
   * AIに渡す議案本文・説明資料の文字数上限。省略時は 4000 / 3000。
   * 大部の議案で本題や附則（施行日）が切り捨てられる場合に引き上げる。
   */
  textLimit?: { main: number; setsu: number };
};

/** 説明資料PDFの保存キー */
export function setsuKey(pdfKey: string): string {
  return `${pdfKey}-setsu`;
}

/** 議案第62号・第63号共通の説明資料（人事院勧告及び特別職報酬の取扱い） */
const SETSU_62_63 = `${MEDIA_BASE}/66/3f/663f3b52-a180-4c02-9a7e-e330a1608177/gian-dai-6263gou-_setsumeishiryou-rei-wa-8nen-8gatsu-7nichi-no-jinjiin-kankoku-oyobi-tokubetsushoku-houshuu-no-toriatsukai-nitsuite.pdf`;

export const BILLS: BillMeta[] = [
  // ── 議案 ──────────────────────────────────────────
  {
    billNumber: "60",
    name: "安芸高田市公正で信頼される市政をつくる条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian60",
    pdfUrl: `${MEDIA_BASE}/96/c1/96c19a07-bbd1-45ce-9917-475bf8475c1b/gian-dai-60gou-aki-takadashi-kousei-de-shinrai-sareru-shisei-wotsukuru-jourei.pdf`,
    setsuUrl: `${MEDIA_BASE}/9b/b4/9bb4743c-33bb-40af-a121-8747835c0b4b/gian-dai-60gou-aki-takadashi-kousei-de-shinrai-sareru-shisei-wotsukuru-jourei.pdf`,
    // 新規条例で全28条。既定の4000字では第4章以降と附則（施行日）が落ちる
    textLimit: { main: 9000, setsu: 4000 },
  },
  {
    billNumber: "61",
    name: "安芸高田市事務分掌条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian61",
    pdfUrl: `${MEDIA_BASE}/39/05/3905c7a5-6613-4e3e-862a-2dc95b37421f/gian-dai-61gou-_aki-takadashi-jimu-bunshou-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
    setsuUrl: `${MEDIA_BASE}/6d/09/6d09052d-f959-455a-a203-e1a60a7ce3e8/gian-dai-61gou-_setsumeishiryou-aki-takadashi-jimu-bunshou-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
  },
  {
    billNumber: "62",
    name: "安芸高田市職員の給与に関する条例及び安芸高田市一般職の任期付職員の採用等に関する条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian62",
    pdfUrl: `${MEDIA_BASE}/24/a0/24a0382f-c117-4753-8159-73eaa81b82a4/gian-dai-62gou-_aki-takadashi-shokuin-no-kyuuyo-ni-kansu-ru-jourei-oyobi-aki-takadashi-ippanshoku-no-ninki-tsuki-shokuin-no-saiyou-nado-ni-kansu-ru-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
    setsuUrl: SETSU_62_63,
    // 23ページあり、既定の4000字では給料表改定と附則（施行日）が落ちる。
    // 改定内容は説明資料に要約されているため、そちらを厚めに渡す
    textLimit: { main: 6000, setsu: 14000 },
  },
  {
    billNumber: "63",
    name: "安芸高田市特別職の職員で常勤のものの給与及び旅費に関する条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian63",
    pdfUrl: `${MEDIA_BASE}/3b/1e/3b1ea1e2-585f-45f7-9cae-e564c3245aa9/gian-dai-63gou-_aki-takadashi-tokubetsushoku-no-shokuin-de-joukin-nomonono-kyuuyo-oyobi-ryohi-ni-kansu-ru-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
    setsuUrl: SETSU_62_63,
  },
  {
    billNumber: "64",
    name: "安芸高田市公の施設の指定管理者の指定について",
    committeeId: COM_SANGYO,
    pdfKey: "gian64",
    pdfUrl: `${MEDIA_BASE}/4d/f6/4df6e7ee-6ea9-4061-a5d9-a1114bb09f17/gian-dai-64gou-_aki-takadashi-kou-no-shisetsu-no-shitei-kanrisha-no-shitei-nitsuite.pdf`,
    setsuUrl: `${MEDIA_BASE}/c5/96/c596b110-2711-4e11-a740-96d7815da443/gian-dai-64gou-setsumeishiryou-_kou-no-shisetsu-no-shitei-kanrisha-no-shitei-nitsuite.pdf`,
  },
  {
    billNumber: "65",
    name: "安芸高田市認可地縁団体印鑑の登録及び証明に関する条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian65",
    pdfUrl: `${MEDIA_BASE}/39/ab/39ab6ec9-4c0a-4b41-8ef8-994f3a76e592/gian-dai-65gou-aki-takadashi-ninka-chien-dantai-inkan-no-touroku-oyobi-shoumei-ni-kansu-ru-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
  },
  {
    billNumber: "66",
    name: "安芸高田市太陽光発電設備の適正な設置等に関する条例",
    committeeId: COM_SANGYO,
    pdfKey: "gian66",
    pdfUrl: `${MEDIA_BASE}/1a/5b/1a5bf05c-a000-4d7f-a677-b3663ffa20b7/gian-dai-66gou-gian-aki-takadashi-taiyoukouhatsuden-setsubi-no-tekisei-na-setchi-nado-ni-kansu-ru-jourei.pdf`,
    setsuUrl: `${MEDIA_BASE}/e3/08/e3081a33-d0b6-4fa4-875b-347958efeed1/gian-dai-66gou-gian-setsumeishiryou-aki-takadashi-taiyoukouhatsuden-setsubi-no-tekisei-na-setchi-nado-ni-kansu-ru-jourei.pdf`,
  },
  {
    billNumber: "67",
    name: "安芸高田市火災予防条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gian67",
    pdfUrl: `${MEDIA_BASE}/19/7e/197e9a87-83fd-4fe3-bcaa-c7ba004b3ced/gian-dai-67gou-aki-takadashi-kasaiyobou-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
    setsuUrl: `${MEDIA_BASE}/31/0d/310dab26-d81a-4d13-bec9-4dda57bce3f9/gian-dai-67gou-aki-takadashi-kasaiyobou-jourei-no-ichibu-wo-kaisei-suru-jourei-setsumeishiryou.pdf`,
  },
  {
    billNumber: "68",
    name: "令和8年度安芸高田市一般会計補正予算（第5号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian68",
    pdfUrl: `${MEDIA_BASE}/32/1c/321cf4af-24ad-4bd5-862d-1dad09970c27/gian-dai-68gou-_rei-wa-8nendo-aki-takadashi-ippankaikei-hoseiyosan-dai-5gou.pdf`,
    setsuUrl: `${MEDIA_BASE}/98/12/981252f2-eaa1-4600-b380-5b0609fc38df/gian-dai-68gou-_setsumeishiryou-rei-wa-8nendo-aki-takadashi-ippankaikei-hoseiyosan-dai-5gou.pdf`,
  },
  {
    billNumber: "69",
    name: "令和8年度安芸高田市国民健康保険特別会計補正予算（第3号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian69",
    pdfUrl: `${MEDIA_BASE}/c9/b6/c9b6b9b5-4d13-4cf8-8038-6e1a6b0b8129/gian-dai-69gou-_rei-wa-8nendo-aki-takadashi-kokuminkenkouhoken-tokubetsukaikei-hoseiyosan-dai-3gou.pdf`,
  },
  {
    billNumber: "70",
    name: "令和8年度安芸高田市後期高齢者医療特別会計補正予算（第2号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian70",
    pdfUrl: `${MEDIA_BASE}/00/59/00591848-a4bd-43e8-8a1f-b4d281714d86/gian-dai-70gou-_rei-wa-8nendo-aki-takadashi-kouki-koureisha-iryou-tokubetsukaikei-hoseiyosan-dai-2gou.pdf`,
  },
  {
    billNumber: "71",
    name: "令和8年度安芸高田市介護保険特別会計補正予算（第3号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian71",
    pdfUrl: `${MEDIA_BASE}/a4/27/a427f62b-11df-4f2f-a730-8efdb7bd8229/gian-dai-71gou-_rei-wa-8nendo-aki-takadashi-kaigo-hoken-tokubetsukaikei-hoseiyosan-dai-3gou.pdf`,
  },
  {
    billNumber: "72",
    name: "令和8年度安芸高田市コミュニティ・プラント整備事業特別会計補正予算（第1号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian72",
    pdfUrl: `${MEDIA_BASE}/38/9f/389f0aae-7757-47c4-94e2-73d0e72f2474/gian-dai-72gou-_rei-wa-8nendo-aki-takadashi-komyuniteipuranto-seibi-jigyou-tokubetsukaikei-hoseiyosan-dai-1gou.pdf`,
  },
  {
    billNumber: "73",
    name: "令和8年度安芸高田市下水道事業会計補正予算（第2号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian73",
    pdfUrl: `${MEDIA_BASE}/77/79/7779957b-06e4-4838-b6ca-57d291306972/gian-dai-73gou-_rei-wa-8nendo-aki-takadashi-gesuidou-hoseiyosan-kaki-dai-2gou.pdf`,
  },
  {
    billNumber: "74",
    name: "令和8年度安芸高田市一般会計補正予算（第6号）",
    committeeId: COM_YOSAN,
    pdfKey: "gian74",
    pdfUrl: `${MEDIA_BASE}/00/e2/00e28bc0-f6bf-4f2a-9764-d8e4d9a7491e/gian-dai-74gou-_rei-wa-8nendo-aki-takadashi-ippankaikei-hoseiyosan-dai-6gou.pdf`,
    publishedAt: "2026-12-22", // 追加議案（最終日に提出・即日可決）
  },

  // ── 発議 ──────────────────────────────────────────
  {
    billNumber: "h9",
    name: "安芸高田市議会の議員の報酬及び費用弁償等に関する条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gianh9",
    pdfUrl: `${MEDIA_BASE}/3e/f9/3ef9e0d7-ba10-44ee-ba92-588650f4990c/hatsugi-dai-9gou-_aki-takadashi-gikai-no-giin-no-houshuu-oyobi-hiyou-benshou-nado-ni-kansu-ru-jourei-no-ichibu-wo-kaisei-suru-jourei.pdf`,
  },
  {
    billNumber: "h10",
    name: "安芸高田市議会の個人情報の保護に関する条例の一部を改正する条例",
    committeeId: COM_SOUMU,
    pdfKey: "gianh10",
    pdfUrl: `${MEDIA_BASE}/eb/07/eb074744-4f38-44cb-ba28-0031eb51a151/hatsugi-dai-10gou-aki-takadashi-gikai-no-kojinjouhou-no-hogo-ni-kansu-ru-jourei-no-ichibu-wo-kaisei-suru-jourei-_.pdf`,
    publishedAt: "2026-12-22", // 追加議案（最終日に提出・即日可決）
  },
];
