/**
 * 安芸高田市 令和8年第2回定例会（令和8年6月定例会）の追加登録分の議案メタデータ。
 *
 * 出典: https://www.akitakata.jp/ja/parliament/giketu/e507/u153-copy-2/
 * 会期: 令和8年6月11日（開会）〜6月29日（委員長報告・採決）
 *
 * 第2回定例会の議案の大半は旧方式のスクリプトで登録済み。ここには
 * 議決結果PDFとの突合で見つかった登録漏れ（最終日に提出・即日可決された
 * 議案第46号と意見書2件）だけを持たせる。セッションは既存のものを使う。
 *
 * generate-bill-contents-r8-2.ts（AI解説のローカル生成）と
 * ingest-bills-r8-2.ts（DB投入）の両方から参照する。
 */

export const SESSION_SLUG = "r8-2";
export const SESSION_NAME = "令和8年 第2回定例会";
export const SESSION_START = "2026-06-11";
export const SESSION_END = "2026-06-29";
export const SESSION_URL =
  "https://www.akitakata.jp/ja/parliament/giketu/e507/u153-copy-2/";

export const COM_SOUMU = "bf7b0596-a28f-4074-af9e-10b7c09e7dae"; // 総務文教常任委員会
export const COM_SANGYO = "0b0384f5-387a-4fbb-88fe-526151f29aaf"; // 産業厚生常任委員会
export const COM_YOSAN = "5fea66aa-c920-4705-9e76-bad67f1a30bd"; // 予算決算常任委員会

/** download-pdfs-r8-2.ts の保存先 */
export const PDF_DIR = "/tmp/akitakata-pdfs-r8-2";
/** generate-bill-contents-r8-2.ts が書き出し、ingest-bills-r8-2.ts が読む */
export const OUTPUT_DIR = "/tmp/bill-contents-r8-2";

const MEDIA_BASE = "https://www.akitakata.jp/akitakata-media/filer_public";

/** 議案の提出日（＝公開日）。3件とも最終日に提出された */
export const DEFAULT_PUBLISHED_AT = "2026-06-29";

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
};

/** 説明資料PDFの保存キー */
export function setsuKey(pdfKey: string): string {
  return `${pdfKey}-setsu`;
}

export const BILLS: BillMeta[] = [
  // ── 議案（追加議案） ──────────────────────────────────
  {
    billNumber: "46",
    name: "財産の取得について（安芸高田市立小中学校用電子黒板等購入）",
    committeeId: COM_SOUMU,
    pdfKey: "gian46",
    pdfUrl: `${MEDIA_BASE}/e4/74/e474c287-7b26-483a-9762-ff99e2e04209/1_gian-dai-46gou-_zaisan-no-shutoku-nitsuite-aki-takadashi-ritsu-shouchuugakkou-you-denshi-kokuban-nado-kounyuu.pdf`,
    setsuUrl: `${MEDIA_BASE}/b5/1a/b51afba8-2a33-44d8-a1cb-6c9fb0654ad6/2_gian-setsumeishiryou-_zaisan-no-shutoku-nitsuite-aki-takadashi-ritsu-shouchuugakkou-you-denshi-kokuban-nado-kounyuu.pdf`,
  },

  // ── 発議（意見書） ──────────────────────────────────
  {
    billNumber: "h4",
    name: "地方財政の充実・強化に関する意見書について",
    committeeId: COM_SOUMU,
    pdfKey: "gianh4",
    pdfUrl: `${MEDIA_BASE}/65/83/6583862e-aea9-4402-b35b-f68d163bd288/hatsugi-dai-4gou-chihou-zaisei-no-juujitsu-kyouka-ni-kansu-ru-ikensho-nitsuite.pdf`,
  },
  {
    billNumber: "h5",
    name: "核兵器禁止条約第1回再検討会議へのオブザーバー参加を求める意見書について",
    committeeId: COM_SOUMU,
    pdfKey: "gianh5",
    pdfUrl: `${MEDIA_BASE}/40/fe/40fed4a5-72a1-4060-ab19-bfbbaa5c2471/hatsugi-dai-5gou-_kakuheiki-kinshi-jouyaku-dai-1kai-saikentou-kaigi-henoobuza-ba-sanka-wo-motome-ru-ikensho.pdf`,
  },
];
