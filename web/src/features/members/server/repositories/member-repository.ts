import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import { toSafeExternalUrl } from "@/lib/utils/safe-url";
import type {
  CouncilMemberSummary,
  MemberCommitteeItem,
  MemberQuestionItem,
  MemberReportFeedItem,
} from "../../shared/types";
import {
  matchesMemberByName,
  parseMemberExternalLinks,
} from "../../shared/utils/member-utils";

type MemberRow = {
  id: string;
  slug: string;
  name: string;
  name_kana: string | null;
  aliases: string[];
  district: string | null;
  faction_id: string | null;
  committees: string[];
  term_count: number | null;
  official_profile_url: string | null;
  external_links: unknown;
  is_active: boolean;
  factions: { id: string; display_name: string } | null;
};

function mapMemberRow(row: MemberRow): CouncilMemberSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameKana: row.name_kana,
    aliases: row.aliases ?? [],
    district: row.district,
    factionId: row.faction_id,
    factionName: row.factions?.display_name ?? null,
    committees: row.committees ?? [],
    termCount: row.term_count,
    officialProfileUrl: toSafeExternalUrl(row.official_profile_url),
    externalLinks: parseMemberExternalLinks(row.external_links),
    isActive: row.is_active,
  };
}

export async function findActiveMembers(): Promise<CouncilMemberSummary[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("council_members")
    .select(
      `
      id,
      slug,
      name,
      name_kana,
      aliases,
      district,
      faction_id,
      committees,
      term_count,
      official_profile_url,
      external_links,
      is_active,
      factions (
        id,
        display_name
      )
    `
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name_kana", { ascending: true });

  if (error) {
    console.error("Failed to fetch council members:", error);
    throw error;
  }

  return ((data ?? []) as unknown as MemberRow[]).map(mapMemberRow);
}

export async function findMemberBySlug(
  slug: string
): Promise<CouncilMemberSummary | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("council_members")
    .select(
      `
      id,
      slug,
      name,
      name_kana,
      aliases,
      district,
      faction_id,
      committees,
      term_count,
      official_profile_url,
      external_links,
      is_active,
      factions (
        id,
        display_name
      )
    `
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch council member by slug:", error);
    throw error;
  }

  if (!data) {
    return null;
  }

  return mapMemberRow(data as unknown as MemberRow);
}

const QUESTIONS_PAGE_SIZE = 200;
const MAX_MEMBER_QUESTIONS = 20;

export async function findQuestionsForMember(
  member: Pick<CouncilMemberSummary, "id" | "name" | "aliases">
): Promise<MemberQuestionItem[]> {
  const supabase = createAdminClient();
  const items: MemberQuestionItem[] = [];
  let offset = 0;

  while (items.length < MAX_MEMBER_QUESTIONS) {
    const { data, error } = await supabase
      .from("general_questions")
      .select(
        `
      id,
      member_id,
      question_type,
      questioner_name,
      summary,
      topics,
      council_sessions (
        name,
        start_date
      )
    `
      )
      .eq("publish_status", "published")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + QUESTIONS_PAGE_SIZE - 1);

    if (error) {
      console.error("Failed to fetch member questions:", error);
      throw error;
    }

    if (!data || data.length === 0) {
      break;
    }

    for (const q of data) {
      const isMatch =
        q.member_id !== null
          ? q.member_id === member.id
          : matchesMemberByName(member, q.questioner_name);

      if (!isMatch) continue;

      const topics = Array.isArray(q.topics)
        ? (q.topics as Array<{ title?: string }>)
        : [];
      const session = q.council_sessions as { name?: string } | null;
      items.push({
        id: q.id,
        questionType:
          q.question_type === "representative" ? "representative" : "general",
        sessionName: session?.name ?? null,
        summary: q.summary,
        firstTopicTitle: topics[0]?.title ?? null,
      });

      if (items.length >= MAX_MEMBER_QUESTIONS) {
        break;
      }
    }

    if (data.length < QUESTIONS_PAGE_SIZE) {
      break;
    }
    offset += QUESTIONS_PAGE_SIZE;
  }

  return items;
}

const COMMITTEES_PAGE_SIZE = 100;
const MAX_MEMBER_COMMITTEES = 12;

export async function findCommitteesForMember(
  member: Pick<CouncilMemberSummary, "name" | "aliases">
): Promise<MemberCommitteeItem[]> {
  const supabase = createAdminClient();
  const items: MemberCommitteeItem[] = [];
  let offset = 0;

  while (items.length < MAX_MEMBER_COMMITTEES) {
    const { data, error } = await supabase
      .from("committee_meetings")
      .select(
        `
      id,
      committee_slug,
      committee_name,
      meeting_date,
      title,
      committee_meeting_topics (
        title,
        speakers
      )
    `
      )
      .eq("publish_status", "published")
      .order("meeting_date", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + COMMITTEES_PAGE_SIZE - 1);

    if (error) {
      console.error("Failed to fetch member committees:", error);
      throw error;
    }

    if (!data || data.length === 0) {
      break;
    }

    for (const m of data) {
      const topics = Array.isArray(m.committee_meeting_topics)
        ? (m.committee_meeting_topics as Array<{
            title?: string;
            speakers?: Array<{ label?: string }>;
          }>)
        : [];

      const matchedTopic = topics.find((t) =>
        Array.isArray(t.speakers)
          ? t.speakers.some(
              (s) =>
                typeof s.label === "string" &&
                matchesMemberByName(member, s.label)
            )
          : false
      );

      if (matchedTopic) {
        items.push({
          id: m.id,
          committeeSlug: m.committee_slug,
          committeeName: m.committee_name,
          meetingDate: m.meeting_date,
          title: m.title,
          matchedTopicTitle: matchedTopic.title ?? null,
        });
      }
      if (items.length >= MAX_MEMBER_COMMITTEES) break;
    }

    if (data.length < COMMITTEES_PAGE_SIZE) {
      break;
    }
    offset += COMMITTEES_PAGE_SIZE;
  }

  return items;
}

export async function findReportFeedsForMember(
  memberId: string
): Promise<MemberReportFeedItem[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("member_report_feeds")
    .select("id, source_label, title, url, published_at")
    .eq("member_id", memberId)
    .order("published_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Failed to fetch member report feeds:", error);
    throw error;
  }

  const items: MemberReportFeedItem[] = [];
  for (const row of data ?? []) {
    const safeUrl = toSafeExternalUrl(row.url);
    if (!safeUrl) continue;
    items.push({
      id: row.id,
      sourceLabel: row.source_label,
      title: row.title,
      url: safeUrl,
      publishedAt: row.published_at,
    });
  }
  return items;
}
