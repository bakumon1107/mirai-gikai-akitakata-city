import { describe, expect, it } from "vitest";
import type { BillDiscussionItem } from "../types";
import {
  buildCompactProgressSteps,
  extractDiscussionIssues,
  extractLifePoints,
} from "./compact-bill-detail";

function makeDiscussion(questionSummary: string | null): BillDiscussionItem {
  return {
    id: questionSummary ?? "none",
    sessionDay: 1,
    questionerName: "山田 太郎",
    questionerNumber: null,
    questionerParty: null,
    memberSlug: null,
    questionSummary,
    questionRaw: null,
    answererRole: null,
    answererName: null,
    answerSummary: null,
    answerRaw: null,
    exchangeCount: 1,
  };
}

describe("extractLifePoints", () => {
  it("市民への影響の節の箇条書きを返す（強調記法は外す）", () => {
    const md = [
      "# 給食費の無償化",
      "## どんな議案？",
      "- 対象外の箇条書き",
      "## 市民への影響は？",
      "- **保護者の負担**がなくなります",
      "- 申請は不要です",
      "## 施行日",
      "- 令和9年4月1日",
    ].join("\n");
    expect(extractLifePoints(md)).toEqual([
      "保護者の負担がなくなります",
      "申請は不要です",
    ]);
  });

  it("箇条書きがなければ本文を文ごとに区切り、最大件数で切る", () => {
    const md = [
      "## 市民への関わり",
      "手続きが簡単になります。窓口でも申請できます。",
      "郵送にも対応します。費用はかかりません。",
    ].join("\n");
    expect(extractLifePoints(md, 3)).toEqual([
      "手続きが簡単になります。",
      "窓口でも申請できます。",
      "郵送にも対応します。",
    ]);
  });

  it("該当する節がない・本文がないときは空配列", () => {
    expect(extractLifePoints("## 改正の背景\n本文。")).toEqual([]);
    expect(extractLifePoints(null)).toEqual([]);
  });
});

describe("extractDiscussionIssues", () => {
  it("質問要約の1文目を重複なく返す", () => {
    expect(
      extractDiscussionIssues([
        makeDiscussion("財源の見通しは。次年度以降も続くか。"),
        makeDiscussion(null),
        makeDiscussion("財源の見通しは。別の補足。"),
        makeDiscussion("窓口のサポート体制は"),
      ])
    ).toEqual(["財源の見通しは。", "窓口のサポート体制は"]);
  });

  it("質疑がなければ空配列", () => {
    expect(extractDiscussionIssues(undefined)).toEqual([]);
  });
});

describe("buildCompactProgressSteps", () => {
  it("委員会審査中なら上程は完了・委員会は進行中", () => {
    expect(
      buildCompactProgressSteps("in_committee").map((s) => s.state)
    ).toEqual(["done", "current", "todo"]);
  });

  it("可決・否決などの議決後はすべて完了", () => {
    expect(buildCompactProgressSteps("approved").map((s) => s.state)).toEqual([
      "done",
      "done",
      "done",
    ]);
  });

  it("上程前はすべて未着手", () => {
    expect(buildCompactProgressSteps("preparing").map((s) => s.state)).toEqual([
      "todo",
      "todo",
      "todo",
    ]);
  });
});
