import type {
  BillStanceGranularity,
  MemberStance,
  StanceTypeEnum,
} from "../types";

export type MemberStanceBucketKey = "for" | "against" | "other";

export type MemberStanceGroup = {
  key: MemberStanceBucketKey;
  label: string;
  items: MemberStance[];
};

/**
 * 後方互換の `showFactionStances` と新しい `stanceGranularity` から実効粒度を決定する。
 * - `stanceGranularity` が "member" または "none" の場合はそのまま優先
 * - `stanceGranularity` が "faction" かつ `showFactionStances === false` の場合は "none"
 */
export function resolveBillStanceGranularity(params: {
  showFactionStances: boolean;
  stanceGranularity: BillStanceGranularity;
}): BillStanceGranularity {
  if (params.stanceGranularity === "none") return "none";
  if (params.stanceGranularity === "member") return "member";
  return params.showFactionStances ? "faction" : "none";
}

export function classifyStanceBucket(
  stance: StanceTypeEnum
): MemberStanceBucketKey {
  switch (stance) {
    case "for":
    case "conditional_for":
      return "for";
    case "against":
    case "conditional_against":
      return "against";
    default:
      return "other";
  }
}

export function groupMemberStancesByBucket(
  stances: MemberStance[]
): MemberStanceGroup[] {
  const buckets: Record<MemberStanceBucketKey, MemberStance[]> = {
    for: [],
    against: [],
    other: [],
  };

  for (const item of stances) {
    buckets[classifyStanceBucket(item.stance)].push(item);
  }

  const ordered: Array<{ key: MemberStanceBucketKey; label: string }> = [
    { key: "for", label: "賛成" },
    { key: "against", label: "反対" },
    { key: "other", label: "その他・保留" },
  ];

  return ordered
    .filter((entry) => buckets[entry.key].length > 0)
    .map((entry) => ({
      key: entry.key,
      label: entry.label,
      items: buckets[entry.key],
    }));
}
