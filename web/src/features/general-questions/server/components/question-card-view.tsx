import "server-only";
import type { GeneralQuestionTopic } from "../../shared/types";
import { formatAnswererLabel } from "../../shared/utils/format-answerer-label";

type Props = {
  questionerName: string;
  topics: GeneralQuestionTopic[];
  executiveTitle: string;
};

/**
 * 一般質問詳細のカード要約形式（Q&Aまとめ）。
 * 論点ごとに「質問の要旨」と「答弁の要旨」を1枚のカードに並べる。
 */
export function QuestionCardView({
  questionerName,
  topics,
  executiveTitle,
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      {topics.map((topic, idx) => (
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
            {topic.question_summary && (
              <div className="rounded-xl bg-mirai-surface p-3.5">
                <p className="mb-1 text-xs font-bold text-mirai-text">
                  {questionerName} 議員（質問の要旨）
                </p>
                <p className="text-sm leading-relaxed text-mirai-text-secondary">
                  {topic.question_summary}
                </p>
              </div>
            )}
            {topic.answer_summary && (
              <div className="rounded-xl bg-archive-surface-tint p-3.5">
                <p className="mb-1 text-xs font-bold text-archive-accent-deep">
                  {formatAnswererLabel(topic, executiveTitle)}（答弁の要旨）
                </p>
                <p className="text-sm leading-relaxed text-mirai-text">
                  {topic.answer_summary}
                </p>
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
