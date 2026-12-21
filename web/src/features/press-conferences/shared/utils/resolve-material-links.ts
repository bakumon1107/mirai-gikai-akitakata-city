import { toSafeExternalUrl } from "@/lib/utils/safe-url";
import type { ResourceLink } from "../types";

const DEFAULT_MATERIAL_LABEL = "配付資料（PDF）";

/**
 * 発表項目に表示する資料リンクを組み立てる。
 *
 * - ラベル付きの複数リンク（resourceUrls）があればそれを優先する
 * - 無ければ単一の materialUrl を既定ラベルで1件として扱う
 * - http(s) 以外の URL・空ラベル・重複 URL は除外する
 */
export function resolveMaterialLinks(item: {
  resourceUrls: ResourceLink[];
  materialUrl: string | null;
}): ResourceLink[] {
  const seen = new Set<string>();
  const links: ResourceLink[] = [];

  for (const link of item.resourceUrls) {
    const url = toSafeExternalUrl(link.url);
    const label = link.label.trim();
    if (!url || !label || seen.has(url)) continue;
    seen.add(url);
    links.push({ label, url });
  }

  if (links.length > 0) return links;

  const fallback = toSafeExternalUrl(item.materialUrl);
  return fallback ? [{ label: DEFAULT_MATERIAL_LABEL, url: fallback }] : [];
}
