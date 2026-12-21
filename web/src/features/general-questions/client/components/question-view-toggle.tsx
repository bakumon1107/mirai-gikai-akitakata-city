"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface QuestionViewToggleProps {
  summarySlot: ReactNode;
  rawTranscriptSlot?: ReactNode;
}

/**
 * 一般質問詳細の「要約」と「詳しく（原文）」の切り替え。
 * 原文が無い場合は切り替えボタンを出さず要約のみ表示する。
 */
export function QuestionViewToggle({
  summarySlot,
  rawTranscriptSlot,
}: QuestionViewToggleProps) {
  const [mode, setMode] = useState<"summary" | "raw">("summary");

  if (!rawTranscriptSlot) return <>{summarySlot}</>;

  return (
    <div>
      <div className="mb-6 flex gap-2">
        <Button
          type="button"
          variant={mode === "summary" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("summary")}
        >
          要約
        </Button>
        <Button
          type="button"
          variant={mode === "raw" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("raw")}
        >
          詳しく（原文）
        </Button>
      </div>
      {mode === "summary" ? summarySlot : rawTranscriptSlot}
    </div>
  );
}
