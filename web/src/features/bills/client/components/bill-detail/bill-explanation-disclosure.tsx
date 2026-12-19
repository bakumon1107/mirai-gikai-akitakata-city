"use client";

import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Button } from "@/components/ui/button";

interface BillExplanationDisclosureProps {
  children: ReactNode;
}

/**
 * コンパクト表示の議案詳細で、AI解説の全文を折りたたんで置く
 */
export function BillExplanationDisclosure({
  children,
}: BillExplanationDisclosureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  return (
    <section className="rounded-[22px] border border-mirai-border bg-white p-5 sm:p-6">
      <Button
        type="button"
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full justify-between px-0 text-base font-bold text-mirai-text hover:bg-transparent"
      >
        <span className="inline-flex items-center gap-2">
          <BookOpen className="size-5 text-primary-accent" aria-hidden />
          議案の解説をくわしく読む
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
