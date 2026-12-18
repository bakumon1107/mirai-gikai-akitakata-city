export type MemberExternalLinks = {
  website?: string;
  x?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  facebook?: string;
  note?: string;
  reportRssUrl?: string;
};

export type MemberExternalLinkItem = {
  kind:
    | "official"
    | "website"
    | "x"
    | "instagram"
    | "tiktok"
    | "youtube"
    | "facebook"
    | "note";
  label: string;
  url: string;
};

export type CouncilMemberSummary = {
  id: string;
  slug: string;
  name: string;
  nameKana: string | null;
  aliases: string[];
  district: string | null;
  factionId: string | null;
  factionName: string | null;
  committees: string[];
  termCount: number | null;
  officialProfileUrl: string | null;
  externalLinks: MemberExternalLinks;
  isActive: boolean;
};

export type MemberQuestionItem = {
  id: string;
  questionType: "general" | "representative";
  sessionName: string | null;
  summary: string | null;
  firstTopicTitle: string | null;
};

export type MemberCommitteeItem = {
  id: string;
  committeeSlug: string;
  committeeName: string;
  meetingDate: string;
  title: string;
  matchedTopicTitle: string | null;
};

export type MemberReportFeedItem = {
  id: string;
  sourceLabel: string;
  title: string;
  url: string;
  publishedAt: string;
};

export type CouncilMemberDetail = CouncilMemberSummary & {
  questions: MemberQuestionItem[];
  committeesActivity: MemberCommitteeItem[];
  reportFeeds: MemberReportFeedItem[];
};
