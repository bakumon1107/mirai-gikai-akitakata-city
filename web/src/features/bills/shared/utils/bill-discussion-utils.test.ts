import { describe, expect, it } from "vitest";
import type { BillDiscussionItem } from "../types";
import {
  type BillDiscussionRow,
  buildRawTurns,
  formatAnswererLabel,
  formatQuestionerLabel,
  groupDiscussionsBySessionDay,
  hasRawTranscript,
  toBillDiscussionItem,
} from "./bill-discussion-utils";

function makeItem(overrides: Partial<BillDiscussionItem>): BillDiscussionItem {
  return {
    id: "d1",
    sessionDay: 1,
    questionerName: "山田 太郎",
    questionerNumber: null,
    questionerParty: null,
    memberSlug: null,
    questionSummary: null,
    questionRaw: null,
    answererRole: null,
    answererName: null,
    answerSummary: null,
    answerRaw: null,
    exchangeCount: 1,
    ...overrides,
  };
}

describe("toBillDiscussionItem", () => {
  const row: BillDiscussionRow = {
    id: "d1",
    session_day: 2,
    questioner_name: "山田 太郎",
    questioner_number: "3",
    questioner_party: "市民クラブ",
    question_summary: "質問の要旨",
    question_raw: "質問原文",
    answerer_role: "総務部長",
    answerer_name: null,
    answer_summary: "答弁の要旨",
    answer_raw: "答弁原文",
    exchange_count: 2,
    council_members: { slug: "yamada-taro" },
  };

  it("DBの行を表示用の形に変換する", () => {
    expect(toBillDiscussionItem(row)).toEqual({
      id: "d1",
      sessionDay: 2,
      questionerName: "山田 太郎",
      questionerNumber: "3",
      questionerParty: "市民クラブ",
      memberSlug: "yamada-taro",
      questionSummary: "質問の要旨",
      questionRaw: "質問原文",
      answererRole: "総務部長",
      answererName: null,
      answerSummary: "答弁の要旨",
      answerRaw: "答弁原文",
      exchangeCount: 2,
    });
  });

  it("議員紐付けがなければ memberSlug は null、往復数の欠損は1とみなす", () => {
    const item = toBillDiscussionItem({
      ...row,
      council_members: null,
      exchange_count: null,
    });
    expect(item.memberSlug).toBeNull();
    expect(item.exchangeCount).toBe(1);
  });
});

describe("groupDiscussionsBySessionDay", () => {
  it("日の昇順にまとめ、同じ日の中は元の並びを保つ", () => {
    const groups = groupDiscussionsBySessionDay([
      makeItem({ id: "a", sessionDay: 3 }),
      makeItem({ id: "b", sessionDay: 1 }),
      makeItem({ id: "c", sessionDay: 3 }),
    ]);
    expect(groups.map((g) => g.label)).toEqual(["第1日", "第3日"]);
    expect(groups[1].items.map((i) => i.id)).toEqual(["a", "c"]);
  });

  it("空配列なら空配列を返す", () => {
    expect(groupDiscussionsBySessionDay([])).toEqual([]);
  });
});

describe("formatQuestionerLabel", () => {
  it("名前・議席番号・会派をつなぐ", () => {
    expect(
      formatQuestionerLabel(
        makeItem({ questionerNumber: "3", questionerParty: "市民クラブ" })
      )
    ).toBe("山田 太郎・3番・市民クラブ");
  });

  it("議席番号がすでに「番」付きなら重ねない", () => {
    expect(formatQuestionerLabel(makeItem({ questionerNumber: "12番" }))).toBe(
      "山田 太郎・12番"
    );
  });

  it("番号・会派がなければ名前のみ", () => {
    expect(formatQuestionerLabel(makeItem({}))).toBe("山田 太郎");
  });
});

describe("formatAnswererLabel", () => {
  it("役職と氏名をつなぐ", () => {
    expect(
      formatAnswererLabel(
        makeItem({ answererRole: "市長", answererName: "田中 一郎" })
      )
    ).toBe("市長・田中 一郎");
  });

  it("どちらもなければ「答弁」", () => {
    expect(formatAnswererLabel(makeItem({}))).toBe("答弁");
  });
});

describe("hasRawTranscript", () => {
  it("質問か答弁の原文があれば true", () => {
    expect(hasRawTranscript(makeItem({ answerRaw: "答弁原文" }))).toBe(true);
  });

  it("原文が空白のみなら false", () => {
    expect(hasRawTranscript(makeItem({ questionRaw: "  " }))).toBe(false);
  });
});

describe("buildRawTurns", () => {
  it("（追加）区切りの質問と答弁を往復ごとに組にする", () => {
    expect(
      buildRawTurns(
        makeItem({
          questionRaw: "質問1（追加）質問2（追加）質問3",
          answerRaw: "答弁1（追加）答弁2",
        })
      )
    ).toEqual([
      { question: "質問1", answer: "答弁1" },
      { question: "質問2", answer: "答弁2" },
      { question: "質問3", answer: null },
    ]);
  });

  it("原文がなければ空配列", () => {
    expect(buildRawTurns(makeItem({}))).toEqual([]);
  });
});
