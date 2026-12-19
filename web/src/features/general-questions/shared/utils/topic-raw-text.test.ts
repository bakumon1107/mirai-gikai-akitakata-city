import { describe, expect, it } from "vitest";
import type { GeneralQuestionTopic } from "../types";
import { hasTopicRawText, splitParagraphs } from "./topic-raw-text";

function topic(overrides: Partial<GeneralQuestionTopic>): GeneralQuestionTopic {
  return {
    title: "論点",
    question_summary: "質問の要旨",
    answer_summary: "答弁の要旨",
    answerer_role: "市長",
    answerer_name: "藤本",
    ...overrides,
  };
}

describe("hasTopicRawText", () => {
  it("全論点に質問・答弁の原文があれば true", () => {
    expect(
      hasTopicRawText([
        topic({ raw_question: "質問原文", raw_answer: "答弁原文" }),
        topic({ raw_question: "質問原文2", raw_answer: "答弁原文2" }),
      ])
    ).toBe(true);
  });

  it("答弁の原文が空白だけの論点があれば false", () => {
    expect(
      hasTopicRawText([
        topic({ raw_question: "質問原文", raw_answer: "答弁原文" }),
        topic({ raw_question: "質問原文2", raw_answer: "  " }),
      ])
    ).toBe(false);
  });

  it("質問の原文が無い論点があれば false", () => {
    expect(hasTopicRawText([topic({ raw_answer: "答弁原文" })])).toBe(false);
  });

  it("論点が無ければ false", () => {
    expect(hasTopicRawText([])).toBe(false);
  });
});

describe("splitParagraphs", () => {
  it("改行で段落に分け、空行と前後の空白を除く", () => {
    expect(splitParagraphs("一段落目\n\n 二段落目 \n三段落目\n")).toEqual([
      "一段落目",
      "二段落目",
      "三段落目",
    ]);
  });

  it("null や空文字は空配列", () => {
    expect(splitParagraphs(null)).toEqual([]);
    expect(splitParagraphs("")).toEqual([]);
  });
});
