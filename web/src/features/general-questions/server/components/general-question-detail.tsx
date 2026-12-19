import "server-only";

import { ChevronLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { routes } from "@/lib/routes";
import { FullTranscriptDisclosure } from "../../client/components/full-transcript-disclosure";
import { QuestionChatView } from "../../client/components/question-chat-view";
import { QuestionViewToggle } from "../../client/components/question-view-toggle";
import type { GeneralQuestionDetail as GeneralQuestionDetailData } from "../../shared/types";
import { questionTypeLabel } from "../../shared/utils/question-type-label";
import { resolveSourceLink } from "../../shared/utils/resolve-source-link";
import { hasTopicRawText } from "../../shared/utils/topic-raw-text";
import { QuestionCardView } from "./question-card-view";
import { RawTranscriptView } from "./raw-transcript-view";

type Props = {
  question: GeneralQuestionDetailData;
  session: CouncilSession | null;
};

/**
 * 「詳しく（原文）」タブの中身。
 * カード形式で論点ごとの原文抜粋がそろっていれば、要約と同じカードで抜粋を並べ、
 * その下に発言の全文（raw_text）を折りたたんで置く。抜粋が無ければ全文だけを出す。
 */
function renderRawTranscript(
  question: GeneralQuestionDetailData,
  rawText: string,
  detailStyle: "chat" | "card"
): ReactNode {
  const fullTranscript = (
    <RawTranscriptView rawText={rawText} topics={question.topics} />
  );

  if (detailStyle !== "card" || !hasTopicRawText(question.topics)) {
    return (
      <div className="rounded-[28px] bg-white p-5 pc:p-9">{fullTranscript}</div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-mirai-text-secondary">
        論点ごとに、会議録から質問と答弁の一部を抜き出しています。発言の全文は下から読めます。
      </p>
      <QuestionCardView
        questionerName={question.questioner_name}
        topics={question.topics}
        executiveTitle={siteConfig.executiveTitle}
        variant="raw"
      />
      <FullTranscriptDisclosure>{fullTranscript}</FullTranscriptDisclosure>
    </div>
  );
}

/**
 * 一般質問・代表質問の詳細（見出しカード＋要約/原文＋出典）
 */
export function GeneralQuestionDetail({ question, session }: Props) {
  const gqConfig = siteConfig.generalQuestionsConfig;
  const backHref = session?.slug
    ? routes.sessionQuestions(session.slug)
    : routes.questions();
  const sourceLink = resolveSourceLink({
    sourceUrl: question.source_url,
    councilBaseUrl: siteConfig.councilBaseUrl,
    councilName: siteConfig.councilName,
  });
  const rawText =
    gqConfig.showRawTranscript && question.raw_text ? question.raw_text : null;

  const rawTranscript = rawText
    ? renderRawTranscript(question, rawText, gqConfig.detailStyle)
    : undefined;

  const summary =
    gqConfig.detailStyle === "card" ? (
      <QuestionCardView
        questionerName={question.questioner_name}
        topics={question.topics}
        executiveTitle={siteConfig.executiveTitle}
      />
    ) : (
      <div className="rounded-[28px] bg-white p-5 pc:p-9">
        <div className="mx-auto max-w-3xl">
          <QuestionChatView topics={question.topics} />
        </div>
      </div>
    );

  return (
    <Container className="py-8">
      <div className="mb-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-sm text-mirai-text-secondary hover:text-mirai-text"
        >
          <ChevronLeft className="w-4 h-4" />
          質問の一覧に戻る
        </Link>
      </div>
      <div className="mb-6 flex flex-col gap-2.5 rounded-2xl bg-gradient-to-br from-mirai-gradient-start to-mirai-gradient-end px-6 py-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-primary-accent">
            {questionTypeLabel(question.question_type)}
          </span>
          <span className="text-xs text-mirai-text-secondary">
            {session?.name ? `${session.name}　｜　` : ""}第
            {question.session_day}日
          </span>
        </div>
        <h1 className="font-rounded text-xl font-bold text-mirai-text pc:text-2xl">
          {question.questioner_name} 議員の質問と答弁
        </h1>
        {question.questioner_party && (
          <p className="text-xs text-mirai-text-secondary">
            所属会派: {question.questioner_party}
          </p>
        )}
        {question.summary && (
          <p className="text-sm leading-relaxed text-mirai-text">
            {question.summary}
          </p>
        )}
      </div>

      {question.topics.length > 0 ? (
        <QuestionViewToggle
          summarySlot={summary}
          rawTranscriptSlot={rawTranscript}
        />
      ) : (
        (rawTranscript ?? (
          <div className="rounded-2xl border border-mirai-border bg-white p-5 text-sm text-mirai-text-secondary leading-relaxed">
            論点の要約は現在準備中です。詳しい発言内容は下記の公式会議録をご確認ください。
          </div>
        ))
      )}

      {sourceLink && (
        <div className="mt-8 rounded-2xl border border-mirai-border bg-white p-5">
          <p className="text-xs text-mirai-text-secondary leading-relaxed">
            正確な発言記録・原文は公式会議録をご確認ください。
          </p>
          <a
            href={sourceLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary-accent hover:underline"
          >
            {sourceLink.label}
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}
    </Container>
  );
}
