import "server-only";
import type { GeneralQuestionTopic } from "../../shared/types";
import { formatAnswererLabel } from "../../shared/utils/format-answerer-label";
import { splitParagraphs } from "../../shared/utils/topic-raw-text";

type Props = {
  questionerName: string;
  topics: GeneralQuestionTopic[];
  executiveTitle: string;
  /** summary: 要旨を表示 / raw: 論点ごとの原文を表示（同じカード形式） */
  variant?: "summary" | "raw";
};

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2">
      {splitParagraphs(text).map((paragraph, i) => (
        <p key={`${i}-${paragraph.slice(0, 12)}`}>{paragraph}</p>
      ))}
    </div>
  );
}

/**
 * 一般質問詳細のカード形式（Q&Aまとめ）。
 * 論点ごとに質問と答弁を1枚のカードに並べる。要約・原文のどちらも同じ形で出す。
 */
export function QuestionCardView({
  questionerName,
  topics,
  executiveTitle,
  variant = "summary",
}: Props) {
  const isRaw = variant === "raw";
  // 原文は論点ごとの抜粋なので、全文と誤解されないよう「抜粋」と明記する
  const questionSuffix = isRaw ? "（質問・原文の抜粋）" : "（質問の要旨）";
  const answerSuffix = isRaw ? "（答弁・原文の抜粋）" : "（答弁の要旨）";

  return (
    <div className="flex flex-col gap-4">
      {topics.map((topic, idx) => {
        const questionText = isRaw
          ? topic.raw_question
          : topic.question_summary;
        const answerText = isRaw ? topic.raw_answer : topic.answer_summary;
        return (
          <section
            key={`${idx}-${topic.title}`}
            className="flex flex-col gap-3 rounded-2xl border border-mirai-border bg-white p-5"
          >
            <div className="flex items-start gap-2">
              <span className="shrink-0 rounded-full bg-archive-surface-tint px-2.5 py-0.5 text-xs font-bold text-archive-accent-deep">
                質問 {idx + 1}
              </span>
              <h2 className="font-rounded text-base font-bold leading-snug text-mirai-text">
                {topic.title}
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              {questionText && (
                <div className="rounded-xl bg-mirai-surface p-3.5">
                  <p className="mb-1 text-xs font-bold text-mirai-text">
                    {questionerName} 議員{questionSuffix}
                  </p>
                  <div className="text-sm leading-relaxed text-mirai-text-secondary">
                    <Paragraphs text={questionText} />
                  </div>
                </div>
              )}
              {answerText && (
                <div className="rounded-xl bg-archive-surface-tint p-3.5">
                  <p className="mb-1 text-xs font-bold text-archive-accent-deep">
                    {formatAnswererLabel(topic, executiveTitle)}
                    {answerSuffix}
                  </p>
                  <div className="text-sm leading-relaxed text-mirai-text">
                    <Paragraphs text={answerText} />
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
