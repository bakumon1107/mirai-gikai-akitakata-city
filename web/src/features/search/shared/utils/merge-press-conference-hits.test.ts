import { describe, expect, it } from "vitest";
import { mergePressConferenceHits } from "./merge-press-conference-hits";

const pc = (id: string, heldAt: string) => ({
  id,
  slug: `slug-${id}`,
  title: `会見${id}`,
  held_at: heldAt,
});

describe("mergePressConferenceHits", () => {
  it("同じ会見を1件にまとめ、一致した項目タイトルを重複なく集める", () => {
    const result = mergePressConferenceHits(
      [pc("a", "2026-10-26")],
      [
        { itemTitle: "ゼロカーボン宣言", conference: pc("a", "2026-10-26") },
        { itemTitle: "ゼロカーボン宣言", conference: pc("a", "2026-10-26") },
        { itemTitle: "Jクレジット協定", conference: pc("a", "2026-10-26") },
      ]
    );
    expect(result).toEqual([
      {
        id: "a",
        slug: "slug-a",
        title: "会見a",
        heldAt: "2026-10-26",
        matchedItems: ["ゼロカーボン宣言", "Jクレジット協定"],
      },
    ]);
  });

  it("開催日の新しい順に並べ、件数を制限する", () => {
    const result = mergePressConferenceHits(
      [pc("old", "2026-05-01"), pc("new", "2026-11-24")],
      [{ itemTitle: "議題", conference: pc("mid", "2026-08-01") }],
      2
    );
    expect(result.map((r) => r.id)).toEqual(["new", "mid"]);
  });

  it("一致が無ければ空配列を返す", () => {
    expect(mergePressConferenceHits([], [])).toEqual([]);
  });
});
