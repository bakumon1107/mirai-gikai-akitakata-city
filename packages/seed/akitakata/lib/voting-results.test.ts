import { describe, expect, it } from "vitest";
import {
  buildStatusNote,
  parseVotingResults,
  resultToStatus,
} from "./voting-results";

// 令和8年第4回・第3回・第2回定例会の議決結果PDFを pdftotext -layout した抜粋
const SAMPLE = `
                     令和8年第4回安芸高田市議会定例会 議決一覧
議案番号             案                     件         議決年月日      審議結果
         安芸高田市職員の給与に関する条例及び安芸高田市一般職の任期付職員の採用
議案第62号                                            R8.12.7   原案可決
         等に関する条例の一部を改正する条例
発議第9号                                             R8.12.7   原案可決
議案第68号 令和8年度安芸高田市一般会計補正予算（第5号）                   R8.12.11   原案可決
認定第10号 令和7年度安芸高田市北財産区特別会計決算の認定について            R8.9.29   原案認定
諮問第4号 人権擁護委員の推薦につき意見を求めることについて                R8.9.7   原案同意
同意第3号    安芸高田市公平委員会委員の選任の同意について                R8.6.11   原案同意
承認第2号                                          R8.6.11   原案承認
       閉会中の継続調査の件について                      R8.12.22    承認
`;

describe("parseVotingResults", () => {
  it("議案番号・議決日・審議結果を行ごとに取り出す", () => {
    expect(parseVotingResults(SAMPLE)).toEqual([
      { billNumber: "62", resultLabel: "原案可決", decidedOn: "2026-12-07" },
      { billNumber: "h9", resultLabel: "原案可決", decidedOn: "2026-12-07" },
      { billNumber: "68", resultLabel: "原案可決", decidedOn: "2026-12-11" },
      { billNumber: "nin10", resultLabel: "原案認定", decidedOn: "2026-09-29" },
      { billNumber: "shi4", resultLabel: "原案同意", decidedOn: "2026-09-07" },
      { billNumber: "doi3", resultLabel: "原案同意", decidedOn: "2026-06-11" },
      { billNumber: "sho2", resultLabel: "原案承認", decidedOn: "2026-06-11" },
    ]);
  });

  it("議案番号の無い行（閉会中の継続調査など）は拾わない", () => {
    const text = "       閉会中の継続調査の件について    R8.12.22    承認";
    expect(parseVotingResults(text)).toEqual([]);
  });

  it("番号や日付の間に空白が入っても読める", () => {
    const text = "議案 第 7 号 何かの条例   R 8 . 3 . 2   原案可決";
    expect(parseVotingResults(text)).toEqual([
      { billNumber: "7", resultLabel: "原案可決", decidedOn: "2026-03-02" },
    ]);
  });
});

describe("resultToStatus", () => {
  it.each([
    ["原案可決", "approved"],
    ["修正可決", "approved"],
    ["原案認定", "approved"],
    ["原案同意", "approved"],
    ["原案承認", "approved"],
    ["採択", "approved"],
    ["否決", "rejected"],
    ["不採択", "rejected"],
    ["不同意", "rejected"],
    ["不認定", "rejected"],
  ] as const)("%s → %s", (label, status) => {
    expect(resultToStatus(label)).toBe(status);
  });

  it("判別できない文言は null（推測で可決扱いにしない）", () => {
    expect(resultToStatus("継続審査")).toBeNull();
  });
});

describe("buildStatusNote", () => {
  it("月/日 本会議で<審議結果> の形にする", () => {
    expect(
      buildStatusNote({
        billNumber: "60",
        resultLabel: "原案可決",
        decidedOn: "2026-12-22",
      })
    ).toBe("12/22 本会議で原案可決");
  });
});
