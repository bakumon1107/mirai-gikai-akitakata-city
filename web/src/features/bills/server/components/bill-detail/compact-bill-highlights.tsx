import "server-only";
import { FileText, MessageSquareText } from "lucide-react";
import type { ComponentType } from "react";
import { siteConfig } from "@/config/site.config";
import { cn } from "@/lib/utils";
import type { BillWithContent } from "../../../shared/types";
import {
  extractDiscussionIssues,
  extractLifePoints,
} from "../../../shared/utils/compact-bill-detail";

interface CompactBillHighlightsProps {
  bill: BillWithContent;
}

function HighlightCard({
  icon: Icon,
  title,
  items,
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  items: string[];
}) {
  return (
    <section className="rounded-[22px] border border-mirai-border bg-white p-5 sm:p-6">
      <h2 className="inline-flex items-center gap-2 text-base font-bold text-mirai-text">
        <Icon className="size-4 text-primary-accent" aria-hidden />
        {title}
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mirai-text">
        {items.map((item, i) => (
          <li key={`${i}-${item}`}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * 「暮らしへの主なポイント」「議会での主な論点」を2枚のカードで並べる。
 * 取り出せる内容がないカードは出さない。
 */
export function CompactBillHighlights({ bill }: CompactBillHighlightsProps) {
  const lifePoints = extractLifePoints(bill.bill_content?.content);
  const issues = siteConfig.features.billDiscussions
    ? extractDiscussionIssues(bill.discussions)
    : [];

  if (lifePoints.length === 0 && issues.length === 0) {
    return null;
  }

  const isTwoColumn = lifePoints.length > 0 && issues.length > 0;

  return (
    <div className={cn("grid gap-4", isTwoColumn && "md:grid-cols-2")}>
      {lifePoints.length > 0 && (
        <HighlightCard
          icon={FileText}
          title="暮らしへの主なポイント"
          items={lifePoints}
        />
      )}
      {issues.length > 0 && (
        <HighlightCard
          icon={MessageSquareText}
          title="議会での主な論点"
          items={issues}
        />
      )}
    </div>
  );
}
