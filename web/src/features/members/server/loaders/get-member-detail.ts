import "server-only";
import { unstable_cache } from "next/cache";
import { siteConfig } from "@/config/site.config";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { CouncilMemberDetail } from "../../shared/types";
import {
  findCommitteesForMember,
  findMemberBySlug,
  findQuestionsForMember,
  findReportFeedsForMember,
} from "../repositories/member-repository";

export const getMemberDetail = unstable_cache(
  async (slug: string): Promise<CouncilMemberDetail | null> => {
    const member = await findMemberBySlug(slug);
    if (!member) return null;

    const [questions, committeesActivity, reportFeeds] = await Promise.all([
      siteConfig.features.generalQuestions
        ? findQuestionsForMember(member)
        : Promise.resolve([]),
      siteConfig.features.committeeMinutes
        ? findCommitteesForMember(member)
        : Promise.resolve([]),
      siteConfig.membersConfig.enableReportRss
        ? findReportFeedsForMember(member.id)
        : Promise.resolve([]),
    ]);

    return {
      ...member,
      questions,
      committeesActivity,
      reportFeeds,
    };
  },
  ["council-member-detail"],
  {
    revalidate: 600,
    tags: [
      CACHE_TAGS.MEMBERS,
      CACHE_TAGS.GENERAL_QUESTIONS,
      CACHE_TAGS.COMMITTEE_MINUTES,
    ],
  }
);
