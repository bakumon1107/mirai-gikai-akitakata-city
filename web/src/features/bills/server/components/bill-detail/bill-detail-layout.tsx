import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { InterviewLandingSection } from "@/features/interview-config/client/components/interview-landing-section";
import { getInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { BillInterviewOpinionsSection } from "@/features/interview-report/server/components/bill-interview-opinions-section";
import { getPublicReportsByBillId } from "@/features/interview-report/server/loaders/get-public-reports-by-bill-id";
import { routes } from "@/lib/routes";
import { BillDetailClient } from "../../../client/components/bill-detail/bill-detail-client";
import { BillDisclaimer } from "../../../client/components/bill-detail/bill-disclaimer";
import { BillDiscussionSection } from "../../../client/components/bill-detail/bill-discussion-section";
import { BillExplanationDisclosure } from "../../../client/components/bill-detail/bill-explanation-disclosure";
import { BillStatusProgress } from "../../../client/components/bill-detail/bill-status-progress";
import { FactionStanceCard } from "../../../client/components/bill-detail/faction-stance-card";
import { MemberStanceCard } from "../../../client/components/bill-detail/member-stance-card";
import type { BillWithContent } from "../../../shared/types";
import { resolveBillStanceGranularity } from "../../../shared/utils/bill-stance-utils";
import { BillShareButtons } from "../share/bill-share-buttons";
import { BillContent } from "./bill-content";
import { BillDetailHeader } from "./bill-detail-header";
import { CompactBillDetailHeader } from "./compact-bill-detail-header";
import { CompactBillHighlights } from "./compact-bill-highlights";

interface BillDetailLayoutProps {
  bill: BillWithContent;
  currentDifficulty: DifficultyLevelEnum;
}

export async function BillDetailLayout({
  bill,
  currentDifficulty,
}: BillDetailLayoutProps) {
  const stanceGranularity = resolveBillStanceGranularity({
    showFactionStances: siteConfig.features.showFactionStances,
    stanceGranularity: siteConfig.billsConfig.stanceGranularity,
  });

  const showFactionStances =
    stanceGranularity === "faction" &&
    (bill.status === "preparing" ||
      (bill.faction_stances && bill.faction_stances.length > 0));

  const showMemberStances =
    stanceGranularity === "member" &&
    (bill.status === "preparing" ||
      (bill.member_stances && bill.member_stances.length > 0));

  const showDiscussions =
    siteConfig.features.billDiscussions &&
    ((bill.discussion_summary != null &&
      bill.discussion_summary.trim().length > 0) ||
      (bill.discussions != null && bill.discussions.length > 0));

  const [interviewConfig, publicReportsResult] = await Promise.all([
    getInterviewConfig(bill.id),
    getPublicReportsByBillId(bill.id),
  ]);

  const postContentSections = (
    <>
      {showDiscussions && (
        <div className="my-8">
          <BillDiscussionSection
            discussionSummary={bill.discussion_summary}
            discussions={bill.discussions ?? []}
          />
        </div>
      )}
      {publicReportsResult.totalCount > 0 && (
        <div className="my-8">
          <BillInterviewOpinionsSection
            billId={bill.id}
            reports={publicReportsResult.reports}
            totalCount={publicReportsResult.totalCount}
          />
        </div>
      )}
      {siteConfig.features.aiInterview && interviewConfig != null && (
        <div className="my-8">
          <InterviewLandingSection billId={bill.id} />
        </div>
      )}
      {showFactionStances && (
        <div className="my-8">
          <FactionStanceCard
            stances={bill.faction_stances ?? []}
            billStatus={bill.status}
          />
        </div>
      )}
      {showMemberStances && (
        <div className="my-8">
          <MemberStanceCard
            stances={bill.member_stances ?? []}
            billStatus={bill.status}
          />
        </div>
      )}
      <div className="my-8">
        <BillShareButtons bill={bill} />
      </div>
      <div className="my-8">
        <BillDisclaimer />
      </div>
    </>
  );

  if (siteConfig.billsConfig.detailStyle === "compact") {
    return (
      <Container className="pt-6 pb-10">
        <BillDetailClient
          bill={bill}
          currentDifficulty={currentDifficulty}
          hasInterviewConfig={interviewConfig != null}
        >
          <div className="flex flex-col gap-5">
            <CompactBillDetailHeader bill={bill} />
            <CompactBillHighlights bill={bill} />
            {bill.bill_content?.content && (
              <BillExplanationDisclosure>
                <BillContent bill={bill} />
              </BillExplanationDisclosure>
            )}
          </div>
        </BillDetailClient>

        {postContentSections}

        <Button variant="outline" size="sm" asChild className="gap-1.5">
          <Link href={routes.bills()}>
            <ArrowLeft className="size-4" aria-hidden />
            議案一覧に戻る
          </Link>
        </Button>
      </Container>
    );
  }

  const isArchiveLayout = siteConfig.homeLayout === "archive";

  if (isArchiveLayout) {
    return (
      <Container className="pt-6 pb-10">
        <BillDetailClient
          bill={bill}
          currentDifficulty={currentDifficulty}
          hasInterviewConfig={interviewConfig != null}
        >
          <BillDetailHeader
            bill={bill}
            hasInterviewConfig={interviewConfig != null}
            opinionCount={publicReportsResult.totalCount}
          />
          <div className="my-8">
            <BillStatusProgress
              status={bill.status}
              statusNote={bill.status_note}
            />
          </div>

          <BillContent bill={bill} />
        </BillDetailClient>

        {postContentSections}
      </Container>
    );
  }

  return (
    <div className="container mx-auto pb-8 max-w-4xl">
      {/*
        テキスト選択機能とチャット連携の実装パターン:
        - BillContentはServer Componentのまま保持（SSRによる高速な初期レンダリング）
        - BillDetailClientでクライアントサイド機能（テキスト選択、チャット連携）を提供
        - このパターンによりSSRを保持しつつインタラクティブ機能を実装
      */}
      <BillDetailClient
        bill={bill}
        currentDifficulty={currentDifficulty}
        hasInterviewConfig={interviewConfig != null}
      >
        <BillDetailHeader
          bill={bill}
          hasInterviewConfig={interviewConfig != null}
          opinionCount={publicReportsResult.totalCount}
        />
        <Container>
          {/* 議案ステータス進捗 */}
          <div className="my-8">
            <BillStatusProgress
              status={bill.status}
              statusNote={bill.status_note}
            />
          </div>

          <BillContent bill={bill} />
        </Container>
      </BillDetailClient>

      <Container>{postContentSections}</Container>
    </div>
  );
}
