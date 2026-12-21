import type { PressConferenceSearchResult } from "../types/search-types";

export type PressConferenceHitRow = {
  id: string;
  slug: string;
  title: string;
  held_at: string;
};

/**
 * 記者会見の検索結果（会見タイトル一致・発表/質疑項目一致）を会見単位にまとめる。
 * - 同じ会見は1件に集約し、一致した項目タイトルを matchedItems に重複なく集める
 * - 開催日の新しい順に並べ、limit 件までに絞る
 */
export function mergePressConferenceHits(
  titleHits: PressConferenceHitRow[],
  itemHits: Array<{ itemTitle: string; conference: PressConferenceHitRow }>,
  limit = 50
): PressConferenceSearchResult[] {
  const byId = new Map<string, PressConferenceSearchResult>();

  const ensure = (row: PressConferenceHitRow) => {
    const existing = byId.get(row.id);
    if (existing) return existing;
    const created: PressConferenceSearchResult = {
      id: row.id,
      slug: row.slug,
      title: row.title,
      heldAt: row.held_at,
      matchedItems: [],
    };
    byId.set(row.id, created);
    return created;
  };

  for (const row of titleHits) ensure(row);

  for (const { itemTitle, conference } of itemHits) {
    const result = ensure(conference);
    if (itemTitle && !result.matchedItems.includes(itemTitle)) {
      result.matchedItems.push(itemTitle);
    }
  }

  return [...byId.values()]
    .sort((a, b) => b.heldAt.localeCompare(a.heldAt))
    .slice(0, limit);
}
