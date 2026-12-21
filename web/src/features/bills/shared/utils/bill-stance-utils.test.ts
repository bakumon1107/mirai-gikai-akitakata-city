import { describe, expect, it } from "vitest";
import type { MemberStance } from "../types";
import {
  classifyStanceBucket,
  groupMemberStancesByBucket,
  resolveBillStanceGranularity,
} from "./bill-stance-utils";

describe("resolveBillStanceGranularity", () => {
  it("resolves faction when showFactionStances is true and granularity is faction", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: true,
        stanceGranularity: "faction",
      })
    ).toBe("faction");
  });

  it("falls back to none for legacy showFactionStances=false when granularity is faction", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: false,
        stanceGranularity: "faction",
      })
    ).toBe("none");
  });

  it("respects explicit member or none granularity regardless of legacy flag", () => {
    expect(
      resolveBillStanceGranularity({
        showFactionStances: false,
        stanceGranularity: "member",
      })
    ).toBe("member");
    expect(
      resolveBillStanceGranularity({
        showFactionStances: true,
        stanceGranularity: "none",
      })
    ).toBe("none");
  });
});

describe("groupMemberStancesByBucket", () => {
  const sample: MemberStance[] = [
    {
      id: "1",
      stance: "for",
      comment: null,
      member: {
        id: "m1",
        slug: "yamada",
        name: "山田 太郎",
        factionName: "市民クラブ",
        district: "中央区",
      },
    },
    {
      id: "2",
      stance: "conditional_for",
      comment: "条件付き",
      member: {
        id: "m2",
        slug: "sato",
        name: "佐藤 花子",
        factionName: "未来の会",
        district: "東区",
      },
    },
    {
      id: "3",
      stance: "against",
      comment: "財源懸念",
      member: {
        id: "m3",
        slug: "suzuki",
        name: "鈴木 一郎",
        factionName: null,
        district: "西区",
      },
    },
  ];

  it("groups stances into non-empty buckets in for/against/other order", () => {
    const groups = groupMemberStancesByBucket(sample);
    expect(groups.map((g) => g.key)).toEqual(["for", "against"]);
    expect(groups[0]?.items).toHaveLength(2);
    expect(groups[1]?.items).toHaveLength(1);
  });

  it("classifies neutral/considering into other", () => {
    expect(classifyStanceBucket("neutral")).toBe("other");
    expect(classifyStanceBucket("considering")).toBe("other");
  });
});
