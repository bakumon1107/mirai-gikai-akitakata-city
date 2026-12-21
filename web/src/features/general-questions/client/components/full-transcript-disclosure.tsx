"use client";

import { ChevronDown, ChevronUp, ScrollText } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/ui/button";

interface FullTranscriptDisclosureProps {
  children: ReactNode;
}

/**
 * 一般質問の原文タブで、論点ごとの抜粋の下に発言の全文を折りたたんで置く
 */
export function FullTranscriptDisclosure({
  children,
}: FullTranscriptDisclosureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <section className="rounded-2xl border border-mirai-border bg-white p-5">
      <Button
        type="button"
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full justify-between px-0 text-base font-bold text-mirai-text hover:bg-transparent"
      >
        <span className="inline-flex items-center gap-2">
          <ScrollText className="size-5 text-primary-accent" aria-hidden />
          発言の全文を読む
        </span>
        {isOpen ? (
          <ChevronUp className="size-5" aria-hidden />
        ) : (
          <ChevronDown className="size-5" aria-hidden />
        )}
      </Button>
      <div id={panelId} hidden={!isOpen} className="pt-4">
        {children}
      </div>
    </section>
  );
}
