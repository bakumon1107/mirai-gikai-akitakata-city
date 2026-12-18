import type { Route } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export type FeaturedBillHighlightItem = {
  id: string;
  tagLabel: string;
  title: string;
  summary: string;
  statusLabel?: string;
};

type Props = {
  bills: FeaturedBillHighlightItem[];
  className?: string;
};

/**
 * トップページ用の「注目の議案」コンパクトカードセクション。
 * 議事録中心（ArchiveHomeView）で features.featuredBills が true のときに表示する。
 */
export function FeaturedBillsHighlightSection({
  bills,
  className = "mx-4 mt-10 rounded-[28px] bg-white p-5 pc:mx-16 pc:mt-12 pc:rounded-[32px] pc:p-9",
}: Props) {
  if (bills.length === 0) return null;

  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div>
        <h2 className="font-rounded text-xl font-bold text-mirai-text pc:text-2xl">
          注目の議案
        </h2>
        <p className="mt-0.5 text-xs text-mirai-text-secondary pc:text-sm">
          議会に上程された注目議案
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {bills.map((bill) => (
          <Link
            key={bill.id}
            href={routes.billDetail(bill.id) as Route}
            className="rounded-xl border border-mirai-border bg-white p-4 flex flex-col gap-1.5 hover:bg-archive-surface-tint transition-colors"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {bill.tagLabel && (
                <span className="text-xs text-primary-accent font-medium">
                  {bill.tagLabel}
                </span>
              )}
              {bill.statusLabel && (
                <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 text-[11px] font-medium text-archive-pill-text">
                  {bill.statusLabel}
                </span>
              )}
            </div>
            <p className="font-bold text-sm text-mirai-text leading-snug">
              {bill.title}
            </p>
            {bill.summary && (
              <p className="text-xs text-mirai-text-secondary leading-relaxed line-clamp-2">
                {bill.summary}
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
