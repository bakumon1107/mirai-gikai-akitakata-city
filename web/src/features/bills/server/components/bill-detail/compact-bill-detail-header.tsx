import "server-only";
import { Circle, CircleCheck, CircleDot, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BillDetailShareButton } from "../../../client/components/bill-detail/bill-detail-share-button";
import { BillStatusBadge } from "../../../client/components/bill-list/bill-status-badge";
import { getBillShareData } from "../../../client/utils/share";
import type { BillWithContent } from "../../../shared/types";
import {
  buildCompactProgressSteps,
  type CompactProgressStepState,
} from "../../../shared/utils/compact-bill-detail";
import { formatBillNumber } from "../../../shared/utils/format-bill-number";

interface CompactBillDetailHeaderProps {
  bill: BillWithContent;
}

const STEP_ICON: Record<CompactProgressStepState, typeof CircleCheck> = {
  done: CircleCheck,
  current: CircleDot,
  todo: Circle,
};

const STEP_STATE_LABEL: Record<CompactProgressStepState, string> = {
  done: "完了",
  current: "進行中",
  todo: "これから",
};

/**
 * コンパクト表示の議案詳細ヘッダー（状態・タイトル・概要・進行を1枚のカードにまとめる）
 */
export async function CompactBillDetailHeader({
  bill,
}: CompactBillDetailHeaderProps) {
  const title = bill.bill_content?.title ?? bill.name;
  const summary = bill.bill_content?.summary;
  const steps = buildCompactProgressSteps(bill.status);
  const { shareUrl, shareMessage, thumbnailUrl } = await getBillShareData(bill);

  return (
    <header className="rounded-[22px] border border-mirai-border bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <BillStatusBadge status={bill.status} className="w-fit" />
        {bill.tags.map((tag) => (
          <span key={tag.id} className="font-bold text-primary-accent">
            {tag.label}
          </span>
        ))}
        {bill.bill_number && (
          <span className="text-mirai-text-muted">
            {formatBillNumber(bill.bill_number)}
          </span>
        )}
      </div>

      <h1 className="mt-3 text-2xl font-bold leading-snug text-mirai-text">
        {title}
      </h1>
      {summary && (
        <p className="mt-3 text-sm leading-relaxed text-mirai-text-secondary">
          {summary}
        </p>
      )}
      {title !== bill.name && (
        <p className="mt-2 text-xs text-mirai-text-muted">{bill.name}</p>
      )}

      <ol className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-mirai-surface px-3 py-3.5">
        {steps.map((step) => {
          const Icon = STEP_ICON[step.state];
          return (
            <li
              key={step.label}
              className={cn(
                "flex flex-col items-center gap-1 text-center text-xs font-bold",
                step.state === "todo"
                  ? "text-mirai-text-muted"
                  : "text-mirai-text"
              )}
            >
              <Icon
                className={cn(
                  "size-4",
                  step.state === "todo"
                    ? "text-mirai-text-muted"
                    : "text-primary-accent"
                )}
                aria-hidden
              />
              {step.label}
              <span className="sr-only">
                （{STEP_STATE_LABEL[step.state]}）
              </span>
            </li>
          );
        })}
      </ol>
      {bill.status_note && (
        <p className="mt-2 text-xs text-mirai-text-muted">{bill.status_note}</p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {bill.pdf_url && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="gap-1.5 text-[13px] font-bold"
          >
            <a href={bill.pdf_url} target="_blank" rel="noopener noreferrer">
              <FileText className="size-4" aria-hidden />
              議案原文（PDF）
            </a>
          </Button>
        )}
        <BillDetailShareButton
          shareMessage={shareMessage}
          shareUrl={shareUrl}
          thumbnailUrl={thumbnailUrl}
        />
      </div>
    </header>
  );
}
