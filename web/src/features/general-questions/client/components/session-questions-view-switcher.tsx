"use client";

import { Layers, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";

type ViewMode = "topics" | "speakers";

type Props = {
  topicsView: ReactNode;
  speakersView: ReactNode;
};

/**
 * 一般質問一覧の表示切替（テーマ別／議員別）。
 * Server Component のまま描画した2つのビューを受け取って切り替えることで、
 * クライアントバンドルを増やさずに双方向切替を提供する。
 */
export function SessionQuestionsViewSwitcher({
  topicsView,
  speakersView,
}: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>("topics");

  return (
    <div className="flex flex-col gap-6">
      <div
        className="inline-flex items-center gap-1.5 self-start rounded-full border border-mirai-border bg-white p-1"
        role="group"
        aria-label="一般質問の表示形式"
      >
        <Button
          type="button"
          size="sm"
          variant={viewMode === "topics" ? "default" : "ghost"}
          aria-pressed={viewMode === "topics"}
          onClick={() => setViewMode("topics")}
          className="rounded-full gap-1.5"
        >
          <Layers className="size-3.5" aria-hidden />
          テーマ別
        </Button>
        <Button
          type="button"
          size="sm"
          variant={viewMode === "speakers" ? "default" : "ghost"}
          aria-pressed={viewMode === "speakers"}
          onClick={() => setViewMode("speakers")}
          className="rounded-full gap-1.5"
        >
          <Users className="size-3.5" aria-hidden />
          議員別
        </Button>
      </div>

      {viewMode === "topics" ? topicsView : speakersView}
    </div>
  );
}
