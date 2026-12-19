"use client";

import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { type ReactNode, useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";

interface BillExplanationDisclosureProps {
  children: ReactNode;
}

const STORAGE_PREFIX = "bill-explanation-open:";

/**
 * コンパクト表示の議案詳細で、AI解説の全文を折りたたんで置く。
 * 解説内で「詳しさ」を切り替えるとページが再読込されるため、
 * 開閉状態をページごとに sessionStorage へ残し、開いたまま戻れるようにする。
 */
export function BillExplanationDisclosure({
  children,
}: BillExplanationDisclosureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(
        STORAGE_PREFIX + window.location.pathname
      );
      if (saved === "1") setIsOpen(true);
    } catch {
      // ストレージが使えない環境では閉じた状態のまま表示する
    }
  }, []);

  const toggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    try {
      sessionStorage.setItem(
        STORAGE_PREFIX + window.location.pathname,
        next ? "1" : "0"
      );
    } catch {
      // ストレージが使えない環境では保存しない（開閉自体は動く）
    }
  };

  return (
    <section className="rounded-[22px] border border-mirai-border bg-white p-5 sm:p-6">
      <Button
        type="button"
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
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
