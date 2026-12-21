/**
 * Next.js cache tags for revalidation
 */
export const CACHE_TAGS = {
  BILLS: "bills",
  BILL_DISCUSSIONS: "bill-discussions",
  COMMITTEE_MINUTES: "committee-minutes",
  COUNCIL_SESSIONS: "council-sessions",
  DIET_SESSIONS: "diet-sessions",
  GENERAL_QUESTIONS: "general-questions",
  INTERVIEW_CONFIGS: "interview-configs",
  MEMBERS: "members",
  PRESS_CONFERENCES: "press-conferences",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export const ALL_CACHE_TAGS = Object.values(CACHE_TAGS);
