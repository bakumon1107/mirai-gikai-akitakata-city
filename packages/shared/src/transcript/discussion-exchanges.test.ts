import { describe, expect, it } from "vitest";
import {
  formatDiscussionExchanges,
  parseDiscussionExchanges,
} from "./discussion-exchanges";

describe("formatDiscussionExchanges / parseDiscussionExchanges", () => {
  const exchanges = [
    {
      asker: "熊高委員",
      question: "委員はどう選びますか。",
      answerer: "森竹商工観光課長",
      answer: "DXにくわしい人も選べます。",
    },
    {
      asker: "秋田委員",
      question: "人数は減りますか。",
      answerer: "森竹商工観光課長",
      answer: "市の職員も加わるので減りません。",
    },
  ];

  it("保存用の文字列にして戻すと元のやり取りになる", () => {
    const text = formatDiscussionExchanges(exchanges);
    expect(text).toBe(
      "問（熊高委員）：委員はどう選びますか。\n答（森竹商工観光課長）：DXにくわしい人も選べます。\n問（秋田委員）：人数は減りますか。\n答（森竹商工観光課長）：市の職員も加わるので減りません。"
    );
    expect(parseDiscussionExchanges(text)).toEqual(exchanges);
  });

  it("話者名に全角括弧が入っていても読める", () => {
    const withParen = [
      {
        asker: "熊高（慎）委員",
        question: "内訳を教えてください。",
        answerer: "平川税務課長",
        answer: "財産なしが79％です。",
      },
    ];
    expect(
      parseDiscussionExchanges(formatDiscussionExchanges(withParen))
    ).toEqual(withParen);
  });

  it("段落形式の要約は null を返す", () => {
    expect(
      parseDiscussionExchanges("熊高委員が人選を問い、課長が答弁した。")
    ).toBeNull();
  });

  it("問と答の順が崩れていると null を返す", () => {
    expect(
      parseDiscussionExchanges("答（課長）：はい。\n問（委員）：いかがですか。")
    ).toBeNull();
    expect(parseDiscussionExchanges("問（委員）：いかがですか。")).toBeNull();
  });

  it("空・null は null を返す", () => {
    expect(parseDiscussionExchanges(null)).toBeNull();
    expect(parseDiscussionExchanges("")).toBeNull();
  });
});
