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
 * siteConfig.archiveHeroImage が設定されていれば、右寄せの背景画像と
 * 文字側（左）を覆うグラデーションを重ね、見出しの可読性を保つ。
 */
export function ArchiveHeroFrame({
  children,
  backgroundImage = siteConfig.archiveHeroImage,
  imageAlt = siteConfig.cityName,
}: Props) {
  return (
    <section className="relative mx-4 mt-2 overflow-hidden rounded-[28px] bg-archive-hero pc:mx-16 pc:rounded-[36px]">
      {backgroundImage && (
        <>
          <Image
            src={backgroundImage}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            quality={85}
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-archive-hero via-archive-hero/85 to-archive-hero/10"
          />
        </>
      )}
      <div className="relative p-6 pc:p-11">{children}</div>
    </section>
  );
}
