import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface LinkButtonProps {
  href: string;
  icon: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  children: ReactNode;
  target?: string;
  rel?: string;
}

export function LinkButton({
  href,
  icon,
  children,
  target = "_blank",
  rel = "noopener noreferrer",
}: LinkButtonProps) {
  return (
    <Button
      asChild
      variant="outline"
      // 長い文言でもスマホ幅からはみ出さないよう、幅を親に収めて折り返す
      className="w-fit max-w-full rounded-full px-6 py-3 h-auto whitespace-normal"
    >
      <a href={href} target={target} rel={rel}>
        <Image
          src={icon.src}
          alt={icon.alt}
          width={icon.width}
          height={icon.height}
          className="flex-shrink-0"
        />
        <span className="min-w-0 text-[15px] font-bold">{children}</span>
        <Image
          src="/icons/arrow-right.svg"
          alt=""
          width={16}
          height={15}
          className="flex-shrink-0"
        />
      </a>
    </Button>
  );
}
