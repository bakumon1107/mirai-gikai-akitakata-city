import { Vote } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";
import type { BillStatusEnum, MemberStance } from "../../../shared/types";
import { STANCE_LABELS } from "../../../shared/types";
import {
  groupMemberStancesByBucket,
  type MemberStanceBucketKey,
} from "../../../shared/utils/bill-stance-utils";

function getBucketStyle(key: MemberStanceBucketKey) {
  switch (key) {
    case "for":
      return {
        badgeBg: "bg-stance-for-bg",
        badgeText: "text-primary-accent",
      };
    case "against":
      return {
        badgeBg: "bg-stance-against-bg",
        badgeText: "text-stance-against",
      };
    default:
      return {
        badgeBg: "bg-mirai-surface-muted",
        badgeText: "text-mirai-text",
      };
  }
}

interface MemberStanceCardProps {
  stances: MemberStance[];
  billStatus?: BillStatusEnum;
}

export function MemberStanceCard({
  stances,
  billStatus,
}: MemberStanceCardProps) {
  const isPreparing = billStatus === "preparing";

  if (!isPreparing && stances.length === 0) {
    return null;
  }

  const groups = groupMemberStancesByBucket(stances);
  const commentedStances = stances.filter(
    (s) => s.comment != null && s.comment.trim().length > 0
  );

  return (
    <section aria-labelledby="member-stances-heading">
      <h2
        id="member-stances-heading"
        className="text-[22px] font-bold mb-4 inline-flex items-center gap-2 text-mirai-text"
      >
        <Vote className="size-5 text-primary-accent shrink-0" aria-hidden />
        議員ごとの賛否
      </h2>
      <div className="rounded-2xl border border-mirai-border bg-white px-6 py-5 flex flex-col gap-5">
        {isPreparing && stances.length === 0 ? (
          <p className="py-4 text-center text-sm text-mirai-text-muted">
            採決後に各議員の賛否を公開します。
          </p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {groups.map((group) => {
                const style = getBucketStyle(group.key);
                return (
                  <span
                    key={group.key}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-bold ${style.badgeBg} ${style.badgeText}`}
                  >
                    <span>{group.label}</span>
                    <span>{group.items.length}名</span>
                  </span>
                );
              })}
            </div>

            <div className="flex flex-col gap-4">
              {groups.map((group) => {
                const style = getBucketStyle(group.key);
                return (
                  <div
                    key={group.key}
                    className="border-t border-archive-divider pt-4 first:border-0 first:pt-0"
                  >
                    <h3 className="text-sm font-bold text-mirai-text-secondary mb-2.5">
                      {group.label}（{group.items.length}名）
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => {
                        const labelSuffix =
                          item.stance !== "for" && item.stance !== "against"
                            ? `（${STANCE_LABELS[item.stance]}）`
                            : "";
                        const content = (
                          <>
                            <span className="font-semibold text-mirai-text">
                              {item.member.name}
                            </span>
                            {item.member.factionName && (
                              <span className="text-mirai-text-muted">
                                {item.member.factionName}
                              </span>
                            )}
                            {labelSuffix && (
                              <span
                                className={`text-[11px] font-bold ${style.badgeText}`}
                              >
                                {labelSuffix}
                              </span>
                            )}
                          </>
                        );
                        return (
                          <li key={item.id}>
                            {siteConfig.features.members ? (
                              <Link
                                href={
                                  routes.memberDetail(item.member.slug) as Route
                                }
                                className="inline-flex items-center gap-1.5 rounded-full border border-mirai-border bg-mirai-surface px-3 py-1 text-xs hover:border-primary/50 transition-colors"
                              >
                                {content}
                              </Link>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-mirai-border bg-mirai-surface px-3 py-1 text-xs">
                                {content}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>

            {commentedStances.length > 0 && (
              <div className="border-t border-archive-divider pt-4 flex flex-col gap-3">
                <h3 className="text-sm font-bold text-mirai-text-secondary">
                  主な賛否理由・コメント
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {commentedStances.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl bg-mirai-surface px-4 py-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-mirai-text">
                          {item.member.name}
                        </span>
                        {item.member.factionName && (
                          <span className="text-xs text-mirai-text-muted">
                            {item.member.factionName}
                          </span>
                        )}
                        <span className="text-xs font-bold text-mirai-text-secondary">
                          [{STANCE_LABELS[item.stance]}]
                        </span>
                      </div>
                      <p className="text-mirai-text-secondary leading-relaxed whitespace-pre-wrap">
                        {item.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
