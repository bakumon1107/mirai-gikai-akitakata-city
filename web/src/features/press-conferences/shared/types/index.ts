export type PressConferenceStatus =
  | "draft"
  | "structuring"
  | "review"
  | "published"
  | "error";

export type Speaker = "executive" | "reporter" | "secretariat";

export type PressConferenceTurn = {
  id: string;
  speaker: Speaker;
  speakerName: string | null;
  content: string;
  orderIndex: number;
};

/** 発表項目の資料リンク（安芸高田市版独自：ラベル付きで複数持てる） */
export type ResourceLink = {
  label: string;
  url: string;
};

export type PressConferenceItem = {
  id: string;
  itemType: "announcement" | "qa";
  orderIndex: number;
  title: string;
  summary: string | null;
  materialUrl: string | null;
  /** ラベル付きの複数資料リンク。あれば materialUrl より優先して表示する */
  resourceUrls: ResourceLink[];
  detail: string | null;
  turns: PressConferenceTurn[];
};

export type PressConference = {
  id: string;
  slug: string;
  title: string;
  heldAt: string;
  youtubeUrl: string | null;
  status: PressConferenceStatus;
  items: PressConferenceItem[];
};

/**
 * 日付チップ用の軽量な会見情報（設計書 5.4 節）。
 *
 * トップの「これまでの会見」は日付とリンク先しか要らないため、
 * 発表・質疑・発言本文を含む {@link PressConference} は使わない。
 */
export type PressConferenceRef = {
  id: string;
  slug: string;
  heldAt: string;
};

/**
 * トップの会見カード用の軽量な表現（設計書 5.4 節）。
 *
 * カードに出すのは話題のタイトルだけなので、発言本文は持たない。
 */
export type PressConferenceSummary = PressConferenceRef & {
  topics: { id: string; title: string }[];
};

/**
 * 一覧・アーカイブセクション用の軽量な会見情報（質疑全文 turns / detail を含まない）。
 */
export type PressConferenceListItem = {
  id: string;
  slug: string;
  title: string;
  heldAt: string;
  announcementTitles: string[];
  qaCount: number;
};
