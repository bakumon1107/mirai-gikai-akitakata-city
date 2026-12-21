import { toSafeExternalUrl } from "@/lib/utils/safe-url";
import type { MemberExternalLinkItem, MemberExternalLinks } from "../types";

const EXTERNAL_LINK_KEYS: Array<{
  key: keyof Omit<MemberExternalLinks, "reportRssUrl">;
  label: string;
}> = [
  { key: "website", label: "公式HP" },
  { key: "x", label: "X" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
  { key: "facebook", label: "Facebook" },
  { key: "note", label: "note" },
];

/**
 * DB の external_links JSONB を安全にパースし、許可プロトコル（http/https）のみ残す。
 */
export function parseMemberExternalLinks(raw: unknown): MemberExternalLinks {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const result: MemberExternalLinks = {};

  for (const { key } of EXTERNAL_LINK_KEYS) {
    const val = obj[key];
    if (typeof val === "string") {
      const safe = toSafeExternalUrl(val);
      if (safe) result[key] = safe;
    }
  }

  if (typeof obj.reportRssUrl === "string") {
    const safe = toSafeExternalUrl(obj.reportRssUrl);
    if (safe) result.reportRssUrl = safe;
  }

  return result;
}

/**
 * 議会公式プロフィールと各種 SNS リンクを表示順の配列へ組み立てる。
 */
export function buildMemberExternalLinkItems(
  officialProfileUrl: string | null,
  links: MemberExternalLinks
): MemberExternalLinkItem[] {
  const items: MemberExternalLinkItem[] = [];
  const safeOfficial = toSafeExternalUrl(officialProfileUrl);
  if (safeOfficial) {
    items.push({
      kind: "official",
      label: "議会公式プロフィール",
      url: safeOfficial,
    });
  }

  for (const { key, label } of EXTERNAL_LINK_KEYS) {
    const url = links[key];
    if (url) {
      items.push({ kind: key, label, url });
    }
  }

  return items;
}

/**
 * 名寄せ用に空白・敬称（議員・委員）を取り除いた正規化文字列を返す。
 */
export function normalizeMemberName(name: string): string {
  return name
    .replace(/[\s　]+/g, "")
    .replace(/(議員|委員)$/u, "")
    .trim();
}

/**
 * 議員マスタの氏名・aliases と会議録上の発言者名が一致するかを判定する。
 */
export function matchesMemberByName(
  member: { name: string; aliases: string[] },
  speakerName: string
): boolean {
  const target = normalizeMemberName(speakerName);
  if (!target) return false;

  const candidates = [member.name, ...member.aliases]
    .map(normalizeMemberName)
    .filter(Boolean);

  return candidates.includes(target);
}
