import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { QuestionSessionList } from "@/features/general-questions/server/components/question-session-list";
import { getQuestionSessionSummaries } from "@/features/general-questions/server/loaders/get-question-session-summaries";

export const metadata: Metadata = {
  title: `一般質問一覧 | ${siteConfig.siteName}`,
  description: `${siteConfig.councilName}の定例会ごとの一般質問の一覧です。`,
};

export const dynamic = "force-dynamic";

/** 定例会ごとの一般質問一覧（安芸高田市版：最新会期へのリダイレクトではなく一覧を表示） */
export default async function QuestionsPage() {
  if (!siteConfig.features.generalQuestions) {
    notFound();
  }

  const summaries = await getQuestionSessionSummaries();

  return (
    <Container className="py-8">
      <div className="mb-6">
        <h1 className="font-rounded text-2xl font-bold text-mirai-text pc:text-3xl">
          一般質問一覧
        </h1>
        <p className="mt-2 text-sm text-mirai-text-secondary">
          定例会ごとに、議員が問い、{siteConfig.cityName}
          が答えた内容をご覧いただけます。
        </p>
      </div>

      <QuestionSessionList summaries={summaries} />
    </Container>
  );
}
