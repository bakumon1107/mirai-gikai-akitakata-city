import { toSafeExternalUrl } from "@/lib/utils/safe-url";

export type SourceLink = {
  href: string;
  label: string;
};

/**
 * 一般質問の出典リンクを決める。
 * 会議録URLがあればそれを、なければ議会公式サイトを案内する。どちらも安全なURLでなければ null。
 */
export function resolveSourceLink(params: {
  sourceUrl: string | null | undefined;
  councilBaseUrl: string | null | undefined;
  councilName: string;
}): SourceLink | null {
  const sourceHref = toSafeExternalUrl(params.sourceUrl);
  if (sourceHref) {
    return {
      href: sourceHref,
      label: `${params.councilName} 公式会議録を見る`,
    };
  }
  const baseHref = toSafeExternalUrl(params.councilBaseUrl);
  if (baseHref) {
    return {
      href: baseHref,
      label: `${params.councilName} 公式サイトを見る`,
    };
  }
  return null;
}
