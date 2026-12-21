/**
 * 委員会会議録の取り込み対象（各常任委員会の直近1回）。
 *
 * 出典: 安芸高田市議会「令和8年 会議録」
 *   https://www.akitakata.jp/ja/parliament/gikai201/e672-copy/
 * いずれも【速報版】。完成版が出たら sourceUrl を差し替えて再取り込みする。
 *
 * pdfFile は generate-committee-minutes.ts に渡す作業フォルダ内のファイル名。
 */
export type CommitteeMinutesSpec = {
  /** 作業フォルダ内の出力ファイル名に使うID */
  id: string;
  committeeName: string;
  committeeSlug: string;
  /** committees.committee_type（委員会マスターに無い場合の作成時に使う） */
  committeeType: "standing" | "special" | "budget" | "audit" | "management";
  /** YYYY-MM-DD */
  meetingDate: string;
  title: string;
  sourceUrl: string;
  pdfFile: string;
};

const MEDIA_BASE = "https://www.akitakata.jp/akitakata-media/filer_public";

export const COMMITTEE_MINUTES_R8: CommitteeMinutesSpec[] = [
  {
    id: "yosan-kessan-r080918",
    committeeName: "予算決算常任委員会",
    committeeSlug: "yosan-kessan",
    committeeType: "budget",
    meetingDate: "2026-09-18",
    title: "第17回 予算決算常任委員会（決算審査 第2日・速報版）",
    sourceUrl: `${MEDIA_BASE}/5c/c9/5cc96480-7f75-47da-be89-ee5593cc80ba/sokuhou-han-aki-takadashi-yosan-kessan-jounin-iinkai-r080918.pdf`,
    pdfFile: "yosan-r080918.pdf",
  },
  {
    id: "soumu-bunkyou-r080623",
    committeeName: "総務文教常任委員会",
    committeeSlug: "soumu-bunkyou",
    committeeType: "standing",
    meetingDate: "2026-06-23",
    title: "第17回 総務文教常任委員会（速報版）",
    sourceUrl: `${MEDIA_BASE}/03/59/0359cf65-4c95-4230-84a0-849c2e609eaf/sokuhou-han-aki-takadashi-dai-17kai-soumu-bunkyou-jounin-iinkai-r080623.pdf`,
    pdfFile: "soumu-r080623.pdf",
  },
  {
    id: "sangyou-kousei-r080624",
    committeeName: "産業厚生常任委員会",
    committeeSlug: "sangyou-kousei",
    committeeType: "standing",
    meetingDate: "2026-06-24",
    title: "第12回 産業厚生常任委員会（速報版）",
    sourceUrl: `${MEDIA_BASE}/0d/85/0d851969-3514-4281-bdae-9286a90e1e09/sokuhou-han-aki-takadashi-dai-12kai-sangyou-kousei-jounin-iinkai-r080624.pdf`,
    pdfFile: "sangyou-r080624.pdf",
  },
];
