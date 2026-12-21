import { notFound, redirect } from "next/navigation";
import { siteConfig } from "@/config/site.config";
import { getLatestSessionWithQuestions } from "@/features/general-questions/server/loaders/get-latest-session-with-questions";
import { routes } from "@/lib/routes";

export const dynamic = "force-dynamic";

/**
 * 質問が公開されている最新会期の一般質問一覧へリダイレクトする（ヘッダーの「一般質問」の行き先）。
 * まだ 1 件も公開されていない場合は定例会ごとの一覧（準備中表示）へ回す。
 */
export default async function QuestionsLatestPage() {
  if (!siteConfig.features.generalQuestions) {
    notFound();
  }

  const sessionSlug = await getLatestSessionWithQuestions();

  redirect(
    sessionSlug ? routes.sessionQuestions(sessionSlug) : routes.questions()
  );
}
