export type SearchTab = "all" | "bills" | "questions" | "committees" | "press";

export type BillSearchResult = {
  id: string;
  title: string;
  summary: string | null;
  session: string;
  publishedAt: string | null;
  tags: string[];
};

export type QuestionSearchResult = {
  id: string;
  questioner: string;
  topics: string[];
  summary: string | null;
  session: string;
};

export type CommitteeSearchResult = {
  id: string;
  committeeName: string;
  committeeSlug: string;
  title: string;
  summary: string | null;
  meetingDate: string;
  matchedTopics: string[];
};

export type PressConferenceSearchResult = {
  id: string;
  slug: string;
  title: string;
  heldAt: string;
  /** 一致した発表・質疑の項目タイトル */
  matchedItems: string[];
};

export type SearchResults = {
  bills: BillSearchResult[];
  questions: QuestionSearchResult[];
  committees: CommitteeSearchResult[];
  pressConferences: PressConferenceSearchResult[];
};
