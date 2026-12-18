"use client";

import { Layers, List, Sparkles } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/config/site.config";
import { CompactBillCard } from "@/features/bills/client/components/bill-list/compact-bill-card";
import type {
  BillTag,
  BillWithContent,
  ComingSoonBill,
} from "@/features/bills/shared/types";
import { routes } from "@/lib/routes";
import {
  groupBillsByPrimaryTag,
  partitionFeaturedBills,
} from "../../shared/utils/group-bills-by-tag";

type StatusFilterType = "all" | "approved" | "rejected" | "other";
type ListViewMode = "flat" | "category";

type Props = {
  bills: BillWithContent[];
  comingSoonBills?: ComingSoonBill[];
};

function filterBillsByStatus(
  bills: BillWithContent[],
  filter: StatusFilterType
): BillWithContent[] {
  switch (filter) {
    case "approved":
      return bills.filter((b) => b.status === "approved");
    case "rejected":
      return bills.filter((b) => b.status === "rejected");
    case "other":
      return bills.filter(
        (b) => b.status !== "approved" && b.status !== "rejected"
      );
    default:
      return bills;
  }
}

function filterComingSoonByStatus(
  bills: ComingSoonBill[],
  filter: StatusFilterType
): ComingSoonBill[] {
  switch (filter) {
    case "approved":
      return bills.filter((b) => b.status === "approved");
    case "rejected":
      return bills.filter((b) => b.status === "rejected");
    case "other":
      return bills.filter(
        (b) => b.status !== "approved" && b.status !== "rejected"
      );
    default:
      return bills;
  }
}

function filterByTag<T extends { tags: BillTag[] }>(
  items: T[],
  tagId: string | null
): T[] {
  if (!tagId) return items;
  return items.filter((item) => item.tags.some((t) => t.id === tagId));
}

function getUniqueTags(
  bills: BillWithContent[],
  comingSoonBills: ComingSoonBill[]
): BillTag[] {
  const tagMap = new Map<string, BillTag>();
  for (const bill of bills) {
    for (const tag of bill.tags) {
      if (!tagMap.has(tag.id)) {
        tagMap.set(tag.id, tag);
      }
    }
  }
  for (const bill of comingSoonBills) {
    for (const tag of bill.tags) {
      if (!tagMap.has(tag.id)) {
        tagMap.set(tag.id, tag);
      }
    }
  }
  return Array.from(tagMap.values());
}

export function BillListWithStatusFilter({
  bills,
  comingSoonBills = [],
}: Props) {
  const searchParams = useSearchParams();
  const initialTagId = searchParams.get("tag");

  const [activeStatusFilter, setActiveStatusFilter] =
    useState<StatusFilterType>("all");
  const [activeTagId, setActiveTagId] = useState<string | null>(initialTagId);
  const [viewMode, setViewMode] = useState<ListViewMode>("flat");

  const uniqueTags = useMemo(
    () => getUniqueTags(bills, comingSoonBills),
    [bills, comingSoonBills]
  );

  const filteredBills = useMemo(() => {
    const byStatus = filterBillsByStatus(bills, activeStatusFilter);
    return filterByTag(byStatus, activeTagId);
  }, [bills, activeStatusFilter, activeTagId]);

  const showFeaturedSection =
    siteConfig.features.featuredBills &&
    activeStatusFilter === "all" &&
    activeTagId === null;

  const { featuredBills, mainBills } = useMemo(() => {
    if (!showFeaturedSection) {
      return {
        featuredBills: [] as BillWithContent[],
        mainBills: filteredBills,
      };
    }
    const { featured, regular } = partitionFeaturedBills(filteredBills);
    return { featuredBills: featured, mainBills: regular };
  }, [filteredBills, showFeaturedSection]);

  const categorizedGroups = useMemo(
    () => (viewMode === "category" ? groupBillsByPrimaryTag(mainBills) : []),
    [mainBills, viewMode]
  );

  const filteredComingSoon = useMemo(() => {
    const byStatus = filterComingSoonByStatus(
      comingSoonBills,
      activeStatusFilter
    );
    return filterByTag(byStatus, activeTagId);
  }, [comingSoonBills, activeStatusFilter, activeTagId]);

  const statusFilters: {
    key: StatusFilterType;
    label: string;
  }[] = [
    { key: "all", label: "ALL" },
    { key: "approved", label: "可決" },
    { key: "rejected", label: "否決" },
    { key: "other", label: "その他" },
  ];

  const isArchiveLayout = siteConfig.homeLayout === "archive";
  const noResults =
    filteredBills.length === 0 && filteredComingSoon.length === 0;

  return (
    <div className="flex flex-col gap-4">
      {/* ステータスフィルター・表示切替 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          {statusFilters.map((filter) => (
            <Button
              key={filter.key}
              variant="ghost"
              aria-pressed={activeStatusFilter === filter.key}
              onClick={() => setActiveStatusFilter(filter.key)}
              className={`h-[29px] px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${
                activeStatusFilter === filter.key
                  ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
                  : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
              }`}
            >
              {filter.label}
            </Button>
          ))}
        </div>

        {uniqueTags.length > 0 && (
          <div
            className="inline-flex items-center gap-1 rounded-full border border-mirai-border bg-white p-0.5"
            role="group"
            aria-label="議案一覧の表示形式"
          >
            <Button
              type="button"
              size="sm"
              variant={viewMode === "flat" ? "default" : "ghost"}
              aria-pressed={viewMode === "flat"}
              onClick={() => setViewMode("flat")}
              className="h-7 rounded-full px-3 text-xs gap-1"
            >
              <List className="size-3.5" aria-hidden />
              フラット一覧
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "category" ? "default" : "ghost"}
              aria-pressed={viewMode === "category"}
              onClick={() => setViewMode("category")}
              className="h-7 rounded-full px-3 text-xs gap-1"
            >
              <Layers className="size-3.5" aria-hidden />
              カテゴリ別
            </Button>
          </div>
        )}
      </div>

      {/* タグフィルターボタン */}
      {uniqueTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            aria-pressed={activeTagId === null}
            onClick={() => setActiveTagId(null)}
            className={`h-[29px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeTagId === null
                ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
                : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
            }`}
          >
            すべてのタグ
          </Button>
          {uniqueTags.map((tag) => (
            <Button
              key={tag.id}
              variant="ghost"
              aria-pressed={activeTagId === tag.id}
              onClick={() => setActiveTagId(tag.id)}
              className={`h-[29px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                activeTagId === tag.id
                  ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
                  : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
              }`}
            >
              {tag.label}
            </Button>
          ))}
        </div>
      )}

      {/* タグフィルターボタン */}
      {uniqueTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            onClick={() => setActiveTagId(null)}
            className={`h-[29px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
              activeTagId === null
                ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
                : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
            }`}
          >
            すべてのタグ
          </Button>
          {uniqueTags.map((tag) => (
            <Button
              key={tag.id}
              variant="ghost"
              onClick={() => setActiveTagId(tag.id)}
              className={`h-[29px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                activeTagId === tag.id
                  ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
                  : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
              }`}
            >
              {tag.label}
            </Button>
          ))}
        </div>
      )}

      {/* 議案リスト */}
      {noResults ? (
        <p className="text-center py-12 text-muted-foreground">
          該当する議案がありません
        </p>
      ) : (
        <>
          {featuredBills.length > 0 && (
            <section
              aria-labelledby="featured-bills-heading"
              className="rounded-2xl border border-primary/30 bg-gradient-to-br from-mirai-gradient-start/60 to-mirai-gradient-end/60 p-4 sm:p-5 flex flex-col gap-3"
            >
              <h3
                id="featured-bills-heading"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-accent"
              >
                <Sparkles className="size-4 shrink-0" aria-hidden />
                注目の議案（{featuredBills.length}件）
              </h3>
              <div
                className={
                  isArchiveLayout
                    ? "grid gap-3 pc:grid-cols-2"
                    : "flex flex-col gap-3"
                }
              >
                {featuredBills.map((bill) => (
                  <Link
                    key={bill.id}
                    href={routes.billDetail(bill.id)}
                    className={isArchiveLayout ? "block" : undefined}
                  >
                    <CompactBillCard
                      bill={bill}
                      className={isArchiveLayout ? "h-full" : undefined}
                    />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {mainBills.length > 0 &&
            (viewMode === "category" ? (
              <div className="flex flex-col gap-6">
                {categorizedGroups.map((group) => (
                  <section key={group.label} className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-mirai-text">
                        {group.label}
                      </h3>
                      <span className="rounded-full bg-mirai-surface-grouped px-2.5 py-0.5 text-xs font-bold text-mirai-text-secondary">
                        {group.bills.length}件
                      </span>
                    </div>
                    <div
                      className={
                        isArchiveLayout
                          ? "grid gap-3 pc:grid-cols-2"
                          : "flex flex-col gap-3"
                      }
                    >
                      {group.bills.map((bill) => (
                        <Link
                          key={bill.id}
                          href={routes.billDetail(bill.id)}
                          className={isArchiveLayout ? "block" : undefined}
                        >
                          <CompactBillCard
                            bill={bill}
                            className={isArchiveLayout ? "h-full" : undefined}
                          />
                        </Link>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div
                className={
                  isArchiveLayout
                    ? "grid gap-3 pc:grid-cols-2"
                    : "flex flex-col gap-3"
                }
              >
                {mainBills.map((bill) => (
                  <Link
                    key={bill.id}
                    href={routes.billDetail(bill.id)}
                    className={isArchiveLayout ? "block" : undefined}
                  >
                    <CompactBillCard
                      bill={bill}
                      className={isArchiveLayout ? "h-full" : undefined}
                    />
                  </Link>
                ))}
              </div>
            ))}

          {/* これから掲載される議案 */}
          {filteredComingSoon.length > 0 && (
            <div className="flex flex-col gap-6 mt-4">
              <div className="flex flex-col gap-2">
                <h3 className="text-[22px] font-bold text-black leading-[1.48]">
                  これから掲載される議案
                </h3>
                <p className="text-xs text-mirai-text-secondary">
                  順次掲載されていきます
                </p>
              </div>
              <div
                className={
                  isArchiveLayout
                    ? "grid gap-3 pc:grid-cols-2"
                    : "flex flex-col gap-3"
                }
              >
                {filteredComingSoon.map((bill) => (
                  <Card
                    key={bill.id}
                    className={
                      isArchiveLayout
                        ? "border border-black h-full"
                        : "border border-black"
                    }
                  >
                    <CardContent className="flex items-center justify-between py-4 px-5">
                      <div className="flex flex-col gap-1 min-w-0">
                        <h4 className="font-bold text-base text-black leading-tight">
                          {bill.title || bill.name}
                        </h4>
                        {bill.title && bill.title !== bill.name && (
                          <p className="text-xs text-mirai-text-subtle">
                            {bill.name}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
