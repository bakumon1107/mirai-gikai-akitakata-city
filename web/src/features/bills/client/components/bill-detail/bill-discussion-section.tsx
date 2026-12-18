"use client";

import {
  Building2,
  ChevronDown,
  ChevronUp,
  FileText,
  MessagesSquare,
  Sparkles,
  User,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";
import type { BillDiscussionItem } from "../../../shared/types";
import {
  buildRawTurns,
  formatAnswererLabel,
  formatQuestionerLabel,
  groupDiscussionsBySessionDay,
  hasRawTranscript,
} from "../../../shared/utils/bill-discussion-utils";

type ViewMode = "summary" | "raw";

interface BillDiscussionSectionProps {
  discussionSummary: string | null;
  discussions: BillDiscussionItem[];
}

function QuestionerLabel({ item }: { item: BillDiscussionItem }) {
  const label = formatQuestionerLabel(item);
  const showLink = siteConfig.features.members && item.memberSlug != null;
  if (showLink && item.memberSlug) {
    return (
      <Link
        href={routes.memberDetail(item.memberSlug) as Route}
        className="text-xs font-bold text-primary-accent hover:underline"
      >
        {label}
      </Link>
    );
  }
  return <span className="text-xs font-bold text-mirai-text">{label}</span>;
}

function QuestionBubble({
  item,
  text,
}: {
  item: BillDiscussionItem;
  text: string;
}) {
  return (
    <div className="flex flex-row gap-2.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mirai-gradient-start text-primary-accent">
        <User className="size-4" aria-hidden />
      </div>
      <div className="flex max-w-[85%] flex-col items-start gap-1">
        <QuestionerLabel item={item} />
        <div className="rounded-2xl rounded-tl-sm border border-mirai-border bg-mirai-surface px-4 py-3 text-sm leading-relaxed text-mirai-text whitespace-pre-wrap">
          {text}
        </div>
      </div>
    </div>
  );
}

function AnswerBubble({
  item,
  text,
}: {
  item: BillDiscussionItem;
  text: string;
}) {
  return (
    <div className="flex flex-row-reverse gap-2.5">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mirai-surface-grouped text-mirai-text-secondary">
        <Building2 className="size-4" aria-hidden />
      </div>
      <div className="flex max-w-[85%] flex-col items-end gap-1">
        <span className="text-xs font-bold text-mirai-text">
          {formatAnswererLabel(item)}
        </span>
        <div className="rounded-2xl rounded-tr-sm bg-mirai-surface-grouped px-4 py-3 text-sm leading-relaxed text-mirai-text whitespace-pre-wrap">
          {text}
        </div>
      </div>
    </div>
  );
}

function DiscussionExchange({
  item,
  viewMode,
}: {
  item: BillDiscussionItem;
  viewMode: ViewMode;
}) {
  // 原文モードでも原文がない質疑は要約で表示する
  if (viewMode === "raw" && hasRawTranscript(item)) {
    return (
      <div className="flex flex-col gap-3">
        {buildRawTurns(item).map((turn, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: 往復の順序は固定
          <div key={i} className="flex flex-col gap-3">
            {turn.question && (
              <QuestionBubble item={item} text={turn.question} />
            )}
            {turn.answer && <AnswerBubble item={item} text={turn.answer} />}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {item.questionSummary && (
        <QuestionBubble item={item} text={item.questionSummary} />
      )}
      {item.answerSummary && (
        <AnswerBubble item={item} text={item.answerSummary} />
      )}
      {item.exchangeCount > 1 && (
        <p className="text-right text-xs text-mirai-text-muted">
          質問と答弁は計 {item.exchangeCount} 往復
        </p>
      )}
    </div>
  );
}

export function BillDiscussionSection({
  discussionSummary,
  discussions,
}: BillDiscussionSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("summary");

  const dayGroups = useMemo(
    () => groupDiscussionsBySessionDay(discussions),
    [discussions]
  );
  const canShowRaw = useMemo(
    () => discussions.some(hasRawTranscript),
    [discussions]
  );

  const hasSummary =
    discussionSummary != null && discussionSummary.trim().length > 0;
  const hasDiscussions = discussions.length > 0;

  if (!hasSummary && !hasDiscussions) {
    return null;
  }

  return (
    <section aria-labelledby="bill-discussion-heading">
      <h2
        id="bill-discussion-heading"
        className="text-[22px] font-bold mb-4 inline-flex items-center gap-2 text-mirai-text"
      >
        <MessagesSquare
          className="size-5 text-primary-accent shrink-0"
          aria-hidden
        />
        議会での主な議論・質疑
      </h2>

      <div className="rounded-2xl border border-mirai-border bg-white p-5 sm:p-6 flex flex-col gap-4">
        {hasSummary && (
          <div className="rounded-xl bg-mirai-surface px-4 py-3.5">
            <p className="text-xs font-bold text-primary-accent mb-1.5">
              議論の要約
            </p>
            <p className="text-sm leading-relaxed text-mirai-text whitespace-pre-wrap">
              {discussionSummary}
            </p>
          </div>
        )}

        {hasDiscussions && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((prev) => !prev)}
                className="gap-1.5"
              >
                {isOpen ? (
                  <ChevronUp className="size-4" aria-hidden />
                ) : (
                  <ChevronDown className="size-4" aria-hidden />
                )}
                {isOpen
                  ? "本会議での質疑を閉じる"
                  : `本会議での質疑を読む（${discussions.length}人）`}
              </Button>

              {isOpen && canShowRaw && (
                <div
                  className="inline-flex items-center gap-1"
                  role="group"
                  aria-label="質疑の表示形式"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "summary" ? "default" : "outline"}
                    aria-pressed={viewMode === "summary"}
                    onClick={() => setViewMode("summary")}
                    className="gap-1"
                  >
                    <Sparkles className="size-3.5" aria-hidden />
                    要約
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={viewMode === "raw" ? "default" : "outline"}
                    aria-pressed={viewMode === "raw"}
                    onClick={() => setViewMode("raw")}
                    className="gap-1"
                  >
                    <FileText className="size-3.5" aria-hidden />
                    原文
                  </Button>
                </div>
              )}
            </div>

            {isOpen && (
              <div className="flex flex-col gap-6 pt-2 border-t border-archive-divider">
                {dayGroups.map((group) => (
                  <div key={group.sessionDay} className="flex flex-col gap-5">
                    <h3 className="text-xs font-bold text-mirai-text-secondary bg-mirai-surface-grouped rounded-full px-3 py-1 w-fit">
                      {group.label}
                    </h3>
                    {group.items.map((item) => (
                      <DiscussionExchange
                        key={item.id}
                        item={item}
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                ))}
                {viewMode === "summary" && (
                  <p className="text-xs text-mirai-text-muted">
                    ※
                    質問と答弁の要約はAIが会議録をもとに作成しています。正確な内容は原文や会議録をご確認ください。
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
