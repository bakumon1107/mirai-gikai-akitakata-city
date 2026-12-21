import type { ResourceLink } from "../types";

/**
 * DB の press_conference_items.resource_urls（jsonb）を ResourceLink[] に変換する。
 * jsonb は型が保証されないため、label / url が文字列の要素だけを採用する。
 */
export function parseResourceLinks(value: unknown): ResourceLink[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (typeof entry !== "object" || entry === null) return [];
    const { label, url } = entry as Record<string, unknown>;
    if (typeof label !== "string" || typeof url !== "string") return [];
    return [{ label, url }];
  });
}
