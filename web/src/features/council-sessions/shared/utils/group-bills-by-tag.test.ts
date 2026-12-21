import { describe, expect, it } from "vitest";
import {
  BILL_STATUS_ORDER,
  type BillWithContent,
} from "@/features/bills/shared/types";
import {
  groupBillsByPrimaryTag,
  partitionFeaturedBills,
} from "./group-bills-by-tag";

function makeBill(overrides: Partial<BillWithContent> = {}): BillWithContent {
  return {
    id: "bill-1",
    bill_number: "議案第1号",
    name: "テスト議案",
    is_featured: false,
    pdf_url: null,
    council_session_id: null,
    committee_id: null,
    publish_status: "published",
    published_at: null,
    share_thumbnail_url: null,
    status: "approved",
    status_note: null,
    status_order: BILL_STATUS_ORDER.approved,
    publish_status_order: 2,
    discussion_summary: null,
    thumbnail_url: null,
    created_at: "2026-03-01T00:00:00Z",
    updated_at: "2026-03-01T00:00:00Z",
    tags: [],
    ...overrides,
  };
}

describe("partitionFeaturedBills", () => {
  it("splits featured and regular bills preserving order", () => {
    const bills = [
      makeBill({ id: "b1", is_featured: false }),
      makeBill({ id: "b2", is_featured: true }),
      makeBill({ id: "b3", is_featured: true }),
    ];
    const { featured, regular } = partitionFeaturedBills(bills);
    expect(featured.map((b) => b.id)).toEqual(["b2", "b3"]);
    expect(regular.map((b) => b.id)).toEqual(["b1"]);
  });
});

describe("groupBillsByPrimaryTag", () => {
  it("groups bills by primary tag and places untagged bills under その他 at the end", () => {
    const bills = [
      makeBill({ id: "b1", tags: [] }),
      makeBill({ id: "b2", tags: [{ id: "t1", label: "子育て・教育" }] }),
      makeBill({ id: "b3", tags: [{ id: "t2", label: "予算・財政" }] }),
      makeBill({ id: "b4", tags: [{ id: "t1", label: "子育て・教育" }] }),
    ];
    const groups = groupBillsByPrimaryTag(bills);
    expect(groups.map((g) => g.label)).toEqual([
      "子育て・教育",
      "予算・財政",
      "その他",
    ]);
    expect(groups[0]?.bills.map((b) => b.id)).toEqual(["b2", "b4"]);
    expect(groups[2]?.bills.map((b) => b.id)).toEqual(["b1"]);
  });

  it("merges bills tagged その他 with untagged bills into a single trailing その他 group", () => {
    const bills = [
      makeBill({ id: "b1", tags: [{ id: "t-other", label: "その他" }] }),
      makeBill({ id: "b2", tags: [{ id: "t1", label: "子育て・教育" }] }),
      makeBill({ id: "b3", tags: [] }),
    ];
    const groups = groupBillsByPrimaryTag(bills);
    expect(groups.map((g) => g.label)).toEqual(["子育て・教育", "その他"]);
    expect(groups[1]?.bills.map((b) => b.id)).toEqual(["b1", "b3"]);
  });
});
