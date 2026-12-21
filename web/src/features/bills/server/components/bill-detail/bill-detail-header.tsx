import { FileText, MessageSquare } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { getInterviewLPLink } from "@/features/interview-config/shared/utils/interview-links";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDateWithDots } from "@/lib/utils/date";
import { BillDetailShareButton } from "../../../client/components/bill-detail/bill-detail-share-button";
import { BillStatusBadge } from "../../../client/components/bill-list/bill-status-badge";
import { BillTag } from "../../../client/components/bill-list/bill-tag";
import { getBillShareData } from "../../../client/utils/share";
import type { BillWithContent } from "../../../shared/types";
import { formatBillNumber } from "../../../shared/utils/format-bill-number";

interface BillDetailHeaderProps {
  bill: BillWithContent;
  hasInterviewConfig?: boolean;
  opinionCount?: number;
}

export async function BillDetailHeader({
  bill,
  hasInterviewConfig,
  opinionCount,
}: BillDetailHeaderProps) {
  const displayTitle = bill.bill_content?.title;
  const displaySummary = bill.bill_content?.summary;

  const { shareUrl, shareMessage, thumbnailUrl } = await getBillShareData(bill);

  const isArchiveLayout = siteConfig.homeLayout === "archive";

  return (
    <div
      className={cn(
        "mb-8 bg-white",
        isArchiveLayout
          ? "rounded-[28px] overflow-hidden pc:px-4"
          : "rounded-b-4xl"
      )}
    >
      {bill.thumbnail_url ? (
        <div className="relative w-full h-72 md:h-80">
          <Image
            src={bill.thumbnail_url}
            alt={bill.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority
          />
        </div>
      ) : (
        !isArchiveLayout && <div className="w-full h-20 bg-white-100" />
      )}

      <div className="px-4 pt-8 mb-3">
        {bill.bill_number && (
          <p className="text-xs font-medium text-muted-foreground mb-1">
            {formatBillNumber(bill.bill_number)}
          </p>
        )}
        {displayTitle && (
          <h1 className="text-2xl font-bold mb-3">{displayTitle}</h1>
        )}
        <div className="flex flex-row gap-4">
          <BillStatusBadge status={bill.status} className="w-fit" />
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            {bill.published_at && (
              <time>{formatDateWithDots(bill.published_at)} 提出</time>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-8">
        {displaySummary && (
          <p className="mb-4 leading-relaxed">{displaySummary}</p>
        )}

        {/* タグ表示 */}
        {bill.tags && bill.tags.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-4">
            {bill.tags.map((tag) => (
              <BillTag key={tag.id} tag={tag} />
            ))}
          </div>
        )}

        <p className="text-sm text-muted-foreground font-medium mb-4">
          {bill.name}
        </p>
        {opinionCount != null && opinionCount > 0 && (
          <Link
            href={routes.billOpinions(bill.id) as Route}
            className="flex items-center gap-1 mb-4 text-primary-accent hover:opacity-80"
          >
            <MessageSquare className="size-4 relative top-[1px]" />
            <span className="text-[14px] font-bold leading-[14px] tracking-[0.14px]">
              {opinionCount}
              件のご意見
            </span>
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {hasInterviewConfig && (
            <Button
              variant="default"
              size="sm"
              asChild
              className="bg-mirai-light-gradient text-[13px] font-bold text-gray-800 gap-1.5 py-1 px-3"
            >
              <Link href={getInterviewLPLink(bill.id) as Route}>
                <Image
                  src="/icons/interview-cooperation.svg"
                  alt=""
                  width={23}
                  height={23}
                />
                AIインタビューに協力する
              </Link>
            </Button>
          )}
          {bill.pdf_url && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="text-[13px] font-bold gap-1.5 py-1 px-3"
            >
              <a href={bill.pdf_url} target="_blank" rel="noopener noreferrer">
                <FileText className="size-4" />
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
      </div>
    </div>
  );
}
