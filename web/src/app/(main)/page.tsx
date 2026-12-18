import { Container } from "@/components/layouts/container";
import { About } from "@/components/top/about";
import { Hero } from "@/components/top/hero";
import { TeamMirai } from "@/components/top/team-mirai";
import { siteConfig } from "@/config/site.config";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { BillDisclaimer } from "@/features/bills/client/components/bill-detail/bill-disclaimer";
import { BillsByTagSection } from "@/features/bills/server/components/bills-by-tag-section";
import { FeaturedBillSection } from "@/features/bills/server/components/featured-bill-section";
import { PreviousSessionSection } from "@/features/bills/server/components/previous-session-section";
import { loadHomeData } from "@/features/bills/server/loaders/load-home-data";
import type { BillWithContent } from "@/features/bills/shared/types";
import { getCardStatusLabel } from "@/features/bills/shared/utils/bill-status";
import { HomeChatClient } from "@/features/chat/client/components/home-chat-client";
import { CurrentCouncilSession } from "@/features/council-sessions/client/components/current-council-session";
import { getAllPastSessions } from "@/features/council-sessions/server/loaders/get-all-past-sessions";
import { getCurrentCouncilSession } from "@/features/council-sessions/server/loaders/get-current-council-session";
import { getPressConferences } from "@/features/press-conferences/server/loaders/get-press-conferences";
import { BillsSessionProgressCard } from "@/features/top-hero/server/components/bills-session-progress-card";
import { PressConferenceCard } from "@/features/top-hero/server/components/press-conference-card";
import { loadTopHeroData } from "@/features/top-hero/server/loaders/load-top-hero-data";
import { ArchiveHomeView } from "@/features/top-sections/server/components/archive-home-view";
import { CommitteeSection } from "@/features/top-sections/server/components/committee-section";
import type { FeaturedBillHighlightItem } from "@/features/top-sections/server/components/featured-bills-highlight-section";
import { QuestionsSection } from "@/features/top-sections/server/components/questions-section";
import { ThemeSection } from "@/features/top-sections/server/components/theme-section";
import { loadTopSectionsData } from "@/features/top-sections/server/loaders/load-top-sections-data";
import { getJapanTime } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

function toFeaturedHighlightItems(
  bills: BillWithContent[]
): FeaturedBillHighlightItem[] {
  return bills.map((bill) => ({
    id: bill.id,
    tagLabel: bill.tags?.[0]?.label ?? "",
    title: bill.bill_content?.title ?? bill.name,
    summary: bill.bill_content?.summary ?? "",
    statusLabel: getCardStatusLabel(bill.status),
  }));
}

function buildHomeChatBills(
  billsByTag: Array<{ bills: BillWithContent[] }>,
  featuredBills: BillWithContent[]
) {
  const featuredIds = new Set(featuredBills.map((b) => b.id));
  const seen = new Set<string>();
  const merged: BillWithContent[] = [];

  for (const bill of [
    ...billsByTag.flatMap((x) => x.bills),
    ...featuredBills,
  ]) {
    if (seen.has(bill.id)) continue;
    seen.add(bill.id);
    merged.push(bill);
  }

  return merged.map((bill) => ({
    name: `${bill.bill_content?.title}（${bill.name}）`,
    summary: bill.bill_content?.summary,
    tags: bill.tags?.map((tag) => tag.label) || [],
    isFeatured: featuredIds.has(bill.id),
  }));
}

async function ArchiveHome() {
  const needsHomeData =
    siteConfig.features.bills &&
    (siteConfig.features.aiChat || siteConfig.features.featuredBills);

  const [
    heroData,
    sectionsData,
    pastSessions,
    pressConferences,
    difficulty,
    homeData,
  ] = await Promise.all([
    loadTopHeroData(),
    loadTopSectionsData(),
    getAllPastSessions(),
    siteConfig.features.pressConferences
      ? getPressConferences()
      : Promise.resolve([]),
    siteConfig.features.aiChat
      ? getDifficultyLevel()
      : Promise.resolve("normal" as const),
    needsHomeData ? loadHomeData() : Promise.resolve(null),
  ]);

  const chatBills = homeData
    ? buildHomeChatBills(homeData.billsByTag, homeData.featuredBills)
    : [];
  const featuredBillHighlights = homeData
    ? toFeaturedHighlightItems(homeData.featuredBills)
    : [];

  return (
    <>
      <ArchiveHomeView
        currentSession={heroData.currentSession}
        nextSession={heroData.nextSession}
        latestConference={heroData.latestConference}
        recentConferences={heroData.recentConferences}
        inSessionCounts={heroData.inSessionCounts}
        today={heroData.today}
        sessionSlots={sectionsData.sessionSlots}
        committeeMeetings={sectionsData.committeeMeetings}
        questions={sectionsData.questions}
        questionSessionName={sectionsData.questionSessionName}
        billSummary={sectionsData.billSummary}
        billsSessionSlug={sectionsData.billsSessionSlug}
        isBillSessionInSession={sectionsData.isBillSessionInSession}
        featuredBills={featuredBillHighlights}
        pastSessions={pastSessions}
        pressConferences={pressConferences}
      />

      <Container>
        <About />
        <TeamMirai />
        <BillDisclaimer />
      </Container>

      {siteConfig.features.aiChat && (
        <HomeChatClient currentDifficulty={difficulty} bills={chatBills} />
      )}
    </>
  );
}

async function BillsHome() {
  const needsSectionsData =
    siteConfig.features.committeeMinutes ||
    siteConfig.features.generalQuestions;
  const needsHeroData =
    siteConfig.billsSessionStyle === "card" ||
    siteConfig.features.pressConferences;

  const [
    homeData,
    heroData,
    fallbackCurrentSession,
    sectionsData,
    currentDifficulty,
  ] = await Promise.all([
    siteConfig.features.bills ? loadHomeData() : Promise.resolve(null),
    needsHeroData ? loadTopHeroData() : Promise.resolve(null),
    needsHeroData
      ? Promise.resolve(null)
      : getCurrentCouncilSession(getJapanTime()),
    needsSectionsData ? loadTopSectionsData() : Promise.resolve(null),
    siteConfig.features.aiChat
      ? getDifficultyLevel()
      : Promise.resolve("normal" as const),
  ]);

  const currentSession = heroData?.currentSession ?? fallbackCurrentSession;
  const billsByTag = homeData?.billsByTag ?? [];
  const featuredBills = homeData?.featuredBills ?? [];
  const previousSessionData = homeData?.previousSessionData ?? null;
  const activeSessionSlug = homeData?.activeSessionSlug ?? null;

  const featuredBillIds = siteConfig.features.featuredBills
    ? new Set(featuredBills.map((b) => b.id))
    : new Set<string>();
  const chatBills = buildHomeChatBills(billsByTag, featuredBills);

  const showPressCard =
    siteConfig.features.pressConferences &&
    (heroData?.latestConference ?? null) !== null;
  const showCommitteeSection =
    siteConfig.features.committeeMinutes &&
    (sectionsData?.committeeMeetings.length ?? 0) > 0;
  const showQuestionsSection =
    siteConfig.features.generalQuestions &&
    (sectionsData?.questions.length ?? 0) > 0;
  const hasArchiveBand =
    showPressCard || showCommitteeSection || showQuestionsSection;

  return (
    <>
      <Hero />

      {siteConfig.billsSessionStyle === "card" && heroData ? (
        <BillsSessionProgressCard
          currentSession={heroData.currentSession}
          nextSession={heroData.nextSession}
          today={heroData.today}
          counts={heroData.inSessionCounts}
          showBills={siteConfig.features.bills}
          showGeneralQuestions={siteConfig.features.generalQuestions}
        />
      ) : (
        <CurrentCouncilSession session={currentSession} />
      )}

      {hasArchiveBand && (
        <div className="bg-mirai-surface-muted py-10">
          <Container>
            <div className="flex flex-col gap-10">
              {showPressCard && heroData?.latestConference && (
                <PressConferenceCard
                  conference={heroData.latestConference}
                  recent={heroData.recentConferences}
                />
              )}

              {showCommitteeSection && sectionsData && (
                <CommitteeSection
                  meetings={sectionsData.committeeMeetings}
                  isInSession={currentSession !== null}
                  className=""
                />
              )}

              {showQuestionsSection && sectionsData && (
                <QuestionsSection
                  questions={sectionsData.questions}
                  sessionName={sectionsData.questionSessionName}
                  className="rounded-[28px] bg-white p-5 pc:rounded-[32px] pc:p-9"
                />
              )}
            </div>
          </Container>
        </div>
      )}

      {siteConfig.features.bills && (
        <Container className="">
          <div className="py-10">
            <main className="flex flex-col gap-16">
              {siteConfig.features.featuredBills && (
                <FeaturedBillSection bills={featuredBills} />
              )}

              <BillsByTagSection
                billsByTag={billsByTag}
                featuredBillIds={featuredBillIds}
                sessionSlug={activeSessionSlug}
              />
            </main>
          </div>
        </Container>
      )}

      {siteConfig.features.search && (
        <Container>
          <ThemeSection className="mb-10 rounded-[28px] bg-white p-5 pc:mb-12 pc:rounded-[32px] pc:p-9" />
        </Container>
      )}

      {siteConfig.features.bills && previousSessionData && (
        <div className="bg-mirai-surface-muted py-10">
          <Container>
            <PreviousSessionSection
              session={previousSessionData.session}
              bills={previousSessionData.bills}
              totalBillCount={previousSessionData.totalBillCount}
            />
          </Container>
        </div>
      )}

      <Container>
        <About />
        <TeamMirai />
        <BillDisclaimer />
      </Container>

      {siteConfig.features.aiChat && (
        <HomeChatClient
          currentDifficulty={currentDifficulty}
          bills={chatBills}
        />
      )}
    </>
  );
}

export default async function Home() {
  if (siteConfig.homeLayout === "archive") {
    return <ArchiveHome />;
  }
  return <BillsHome />;
}
