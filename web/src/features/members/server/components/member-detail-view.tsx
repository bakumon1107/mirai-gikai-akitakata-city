import "server-only";
import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  MessageSquareText,
  Rss,
  User,
  Users,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site.config";
import { formatJapaneseDate } from "@/features/committee-minutes/shared/utils/format-japanese-date";
import { questionTypeLabel } from "@/features/general-questions/shared/utils/question-type-label";
import { routes } from "@/lib/routes";
import type { CouncilMemberDetail } from "../../shared/types";
import { buildMemberExternalLinkItems } from "../../shared/utils/member-utils";

type Props = {
  member: CouncilMemberDetail;
};

export function MemberDetailView({ member }: Props) {
  const linkItems = buildMemberExternalLinkItems(
    member.officialProfileUrl,
    member.externalLinks
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={routes.members() as Route}
          className="inline-flex items-center gap-1 text-sm text-mirai-text-muted hover:text-mirai-text"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          議員一覧へ戻る
        </Link>
      </div>

      {/* プロフィールヘッダー */}
      <header className="rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-white text-primary-accent shadow-xs">
            <User className="size-8" aria-hidden />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              {member.district && (
                <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-bold text-primary-accent">
                  {member.district}
                </span>
              )}
              <span className="rounded-full bg-white/70 px-3 py-0.5 text-xs font-medium text-mirai-text-secondary">
                {member.factionName ?? "無所属"}
              </span>
              {!member.isActive && (
                <span className="rounded-full bg-mirai-surface-warm px-2.5 py-0.5 text-xs font-medium text-archive-beige-text">
                  前議員
                </span>
              )}
              {member.termCount != null && (
                <span className="text-xs text-mirai-text-secondary">
                  当選 {member.termCount}期
                </span>
              )}
            </div>
            <h1 className="font-rounded text-2xl font-bold text-mirai-text">
              {member.name}
              {member.nameKana && (
                <span className="ml-2 text-xs font-normal text-mirai-text-secondary">
                  （{member.nameKana}）
                </span>
              )}
            </h1>
            {member.committees.length > 0 && (
              <p className="text-xs sm:text-sm text-mirai-text-secondary">
                所属委員会: {member.committees.join(" / ")}
              </p>
            )}
          </div>
        </div>

        {linkItems.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/50">
            {linkItems.map((item) => (
              <a
                key={item.kind}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-mirai-text shadow-2xs hover:opacity-85 transition-opacity"
              >
                <Globe className="size-3.5 text-primary-accent" aria-hidden />
                {item.label}
                <ExternalLink
                  className="size-3 text-mirai-text-muted"
                  aria-hidden
                />
              </a>
            ))}
          </div>
        )}

        <p className="text-[11px] text-mirai-text-secondary">
          ※
          外部リンク先の内容は各議員が管理するものであり、当サイトは中立の立場から公式リンクのみ掲載しています。
        </p>
      </header>

      {/* 本会議での質問履歴 */}
      {siteConfig.features.generalQuestions && (
        <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
          <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
            <MessageSquareText
              className="size-4 text-primary-accent"
              aria-hidden
            />
            本会議での質問履歴（{member.questions.length}件）
          </h2>
          {member.questions.length === 0 ? (
            <p className="text-xs text-mirai-text-secondary">
              登録されている一般質問・代表質問はまだありません。
            </p>
          ) : (
            <ul className="divide-y divide-archive-divider">
              {member.questions.map((q) => (
                <li key={q.id} className="py-3 first:pt-1 last:pb-0">
                  <Link
                    href={routes.questionDetail(q.id) as Route}
                    className="flex flex-col gap-1.5 rounded-xl p-2 -mx-2 hover:bg-archive-surface-tint transition-colors"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-archive-pill-bg px-2 py-0.5 font-medium text-archive-pill-text">
                        {questionTypeLabel(q.questionType)}
                      </span>
                      {q.sessionName && (
                        <span className="text-mirai-text-secondary">
                          {q.sessionName}
                        </span>
                      )}
                    </div>
                    <p className="font-rounded text-sm font-bold text-mirai-text">
                      {q.firstTopicTitle ?? q.summary ?? "一般質問"}
                    </p>
                    {q.summary && (
                      <p className="text-xs text-mirai-text-secondary leading-relaxed">
                        {q.summary}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                      質問・答弁の詳細を読む
                      <ChevronRight className="size-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* 委員会での活動 */}
      {siteConfig.features.committeeMinutes && (
        <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
          <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
            <Users className="size-4 text-primary-accent" aria-hidden />
            委員会での発言・参加会議（{member.committeesActivity.length}件）
          </h2>
          {member.committeesActivity.length === 0 ? (
            <p className="text-xs text-mirai-text-secondary">
              紐づいた委員会記録はまだありません。
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {member.committeesActivity.map((c) => (
                <Link
                  key={c.id}
                  href={routes.committeeMeeting(c.committeeSlug, c.id) as Route}
                  className="rounded-xl border border-mirai-border p-4 flex flex-col gap-1.5 hover:bg-archive-surface-tint transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-mirai-text">
                      {c.committeeName}
                    </span>
                    <span className="text-mirai-text-secondary">
                      {formatJapaneseDate(c.meetingDate)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-mirai-text">
                    {c.matchedTopicTitle ?? c.title}
                  </p>
                  <span className="mt-auto pt-1 inline-flex items-center gap-1 text-xs font-medium text-archive-accent">
                    会議の詳細を見る
                    <ChevronRight className="size-3.5" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 任意オプション: 無料RSSから取得した議会報告（見出し・リンクのみ） */}
      {siteConfig.membersConfig.enableReportRss &&
        member.reportFeeds.length > 0 && (
          <section className="rounded-2xl border border-mirai-border bg-white p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-rounded text-base font-bold text-mirai-text flex items-center gap-1.5">
                <Rss className="size-4 text-archive-accent" aria-hidden />
                議員の議会報告（外部リンク）
              </h2>
              <span className="text-[11px] text-mirai-text-muted">
                見出しとリンクのみ掲載
              </span>
            </div>
            <ul className="divide-y divide-archive-divider">
              {member.reportFeeds.map((feed) => (
                <li key={feed.id} className="py-3 first:pt-1 last:pb-0">
                  <a
                    href={feed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 hover:text-archive-accent transition-colors"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2 text-xs text-mirai-text-secondary">
                        <span>
                          {formatJapaneseDate(feed.publishedAt.slice(0, 10))}
                        </span>
                        <span className="rounded-full bg-mirai-surface-grouped px-2 py-0.5 text-[11px]">
                          {feed.sourceLabel}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-mirai-text">
                        {feed.title}
                      </span>
                    </div>
                    <ExternalLink
                      className="size-4 shrink-0 text-mirai-text-muted"
                      aria-hidden
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
    </div>
  );
}
