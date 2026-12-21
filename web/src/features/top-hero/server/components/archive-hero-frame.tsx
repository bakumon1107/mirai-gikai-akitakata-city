import "server-only";

import Image from "next/image";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site.config";

type Props = {
  children: ReactNode;
  /** 背景画像（web/public 配下のパス）。空文字列なら背景色のみ */
  backgroundImage?: string;
  imageAlt?: string;
};

/**
 * 議事録・活動中心レイアウト（homeLayout: "archive"）のトップヒーロー外枠。
 * siteConfig.archiveHeroImage が設定されていれば、左側の背景に画像を薄く敷く。
 * 文字は画像の上に重なってよい前提で、レイアウトは画像の有無で変えない。
 */
export function ArchiveHeroFrame({
  children,
  backgroundImage = siteConfig.archiveHeroImage,
  imageAlt = siteConfig.cityName,
}: Props) {
  return (
    <section className="relative mx-4 mt-2 overflow-hidden rounded-[28px] bg-archive-hero pc:mx-16 pc:rounded-[36px]">
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[85%] md:w-[55%] pc:w-[42%]"
        >
          <Image
            src={backgroundImage}
            alt={imageAlt}
            fill
            priority
            sizes="(min-width: 1000px) 42vw, (min-width: 700px) 55vw, 85vw"
            quality={85}
            className="object-cover object-[72%_25%] opacity-40"
          />
          <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-r from-transparent to-archive-hero" />
        </div>
      )}
      <div className="relative p-6 pc:p-11">{children}</div>
    </section>
  );
}
