import type { Route } from "next";
import Link from "next/link";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import type { InSessionCounts } from "@/features/top-hero/server/loaders/load-top-hero-data";
import {
  buildSessionSteps,
  calcSessionProgress,
  formatSessionRange,
} from "@/features/top-hero/shared/utils/session-progress";
import { routes } from "@/lib/routes";

type Props = {
  currentSession: CouncilSession | null;
  nextSession: CouncilSession | null;
  today: string;
  counts: InSessionCounts | null;
  showBills: boolean;
  showGeneralQuestions: boolean;
};

const STEP_TAGS = {
  done: "おわった",
  current: "いまここ",
  upcoming: null,
} as const;

/**
 * 議案中心レイアウトのヒーロー直下に置く会期カード（billsSessionStyle: "card"）。
 * ヒーロー本体はそのまま維持し、会期中は進捗バー・会期の流れ・件数を表示、
 * 閉会中は次回定例会予定をコンパクトに表示する。
 */
export function BillsSessionProgressCard({
  currentSession,
  nextSession,
  today,
  counts,
  showBills,
  showGeneralQuestions,
}: Props) {
  if (!currentSession) {
    return (
      <div className="w-full bg-archive-hero px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-mirai-surface-warm px-3 py-1 text-xs font-bold text-archive-beige-text">
              閉会中
            </span>
            <span className="text-sm font-medium text-mirai-text">
              現在は閉会中です
            </span>
          </div>
          {nextSession && (
            <span className="text-xs text-mirai-text-secondary">
              次回予定: {nextSession.name}（
              {nextSession.start_date.replaceAll("-", ".")}〜）
            </span>
          )}
        </div>
      </div>
    );
  }

  const progress = calcSessionProgress(
    currentSession.start_date,
    currentSession.end_date,
    today
  );
  const steps = buildSessionSteps(
    currentSession.start_date,
    currentSession.end_date,
    today,
    currentSession.schedule_milestones
  );
  const billsHref =
    showBills && currentSession.slug
      ? routes.sessionBills(currentSession.slug)
      : null;
  const questionsHref =
    showGeneralQuestions && currentSession.slug
      ? routes.sessionQuestions(currentSession.slug)
      : null;

  return (
    <div className="w-full bg-archive-hero px-4 sm:px-6 lg:px-8 py-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-archive-pill-bg px-3 py-1 text-xs font-bold text-archive-pill-text">
              いま会期中
            </span>
            <span className="font-rounded text-base font-bold text-mirai-text">
              {currentSession.name}
            </span>
            <span className="rounded-full bg-mirai-surface-warm px-3 py-1 text-xs font-medium text-archive-beige-text">
              {formatSessionRange(
                currentSession.start_date,
                currentSession.end_date
              )}
            </span>
          </div>
          {progress && (
            <span className="text-xs font-medium text-archive-accent-deep">
              {progress.dayNumber}日目 / 全{progress.totalDays}日
            </span>
          )}
        </div>

        {progress && (
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-valuenow={progress.dayNumber}
            aria-valuemin={1}
            aria-valuemax={progress.totalDays}
            aria-label={`会期の進み具合 全${progress.totalDays}日中${progress.dayNumber}日目`}
          >
            <div
              className="h-full rounded-full bg-archive-accent"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-[1fr_220px] items-start">
          {steps.length > 0 && (
            <div className="rounded-2xl bg-white p-4">
              <h2 className="font-rounded text-sm font-bold text-mirai-text">
                会期の流れ
              </h2>
              <ul className="mt-2.5 flex flex-col gap-1.5">
                {steps.map((step) => (
                  <li
                    key={step.label}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-1.5 ${
                      step.status === "current" ? "bg-archive-surface-tint" : ""
                    }`}
                  >
                    <span className="min-w-[4.5rem] shrink-0 text-xs font-medium whitespace-nowrap text-mirai-text-secondary">
                      {step.date}
                    </span>
                    <span className="flex-1 text-xs sm:text-sm text-mirai-text">
                      {step.label}
                    </span>
                    {STEP_TAGS[step.status] && (
                      <span className="shrink-0 rounded-full bg-mirai-surface-warm px-2 py-0.5 text-[11px] whitespace-nowrap text-archive-beige-text">
                        {STEP_TAGS[step.status]}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
            {billsHref && counts && counts.deliberatingBills > 0 && (
              <Link
                href={billsHref as Route}
                className="flex flex-col gap-1 rounded-2xl bg-white p-4 hover:bg-archive-surface-tint transition-colors"
              >
                <span className="text-xs font-medium text-archive-accent">
                  今回の議案
                </span>
                <span className="font-rounded text-base font-bold text-mirai-text">
                  {counts.deliberatingBills}件を審議中
                </span>
              </Link>
            )}
            {questionsHref && counts && counts.questioners > 0 && (
              <Link
                href={questionsHref as Route}
                className="flex flex-col gap-1 rounded-2xl bg-white p-4 hover:bg-archive-surface-tint transition-colors"
              >
                <span className="text-xs font-medium text-archive-accent">
                  一般質問
                </span>
                <span className="font-rounded text-base font-bold text-mirai-text">
                  {counts.questioners}人が質問
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
