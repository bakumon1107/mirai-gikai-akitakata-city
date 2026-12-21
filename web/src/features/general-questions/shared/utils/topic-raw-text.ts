import type { GeneralQuestionTopic } from "../types";

/**
 * すべての論点に質問・答弁の原文がそろっているか。
 * そろっていれば原文も要約と同じ論点カード形式で出せる。
 */
export function hasTopicRawText(topics: GeneralQuestionTopic[]): boolean {
  return (
    topics.length > 0 &&
    topics.every((t) => !!t.raw_question?.trim() && !!t.raw_answer?.trim())
  );
}

/** 要旨・原文を段落（改行区切り）に分ける。空の段落は捨てる */
export function splitParagraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}
