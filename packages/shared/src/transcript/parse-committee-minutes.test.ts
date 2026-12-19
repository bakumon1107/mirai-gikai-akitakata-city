import { describe, expect, it } from "vitest";
import {
  classifyCommitteeSpeaker,
  extractAgenda,
  isProceduralSpeech,
  parseCommitteeMinutes,
} from "./parse-committee-minutes";

const SAMPLE = `                                            【速報版】

１．議事日程
  （第12回 産業厚生常任委員会）
 １、開 会

 ２、議 題
  （１）議案審査【産業部】
     ①議案第40号 安芸高田市附属機関設置条例の一部を改正する条例
  （２）報告事項【産業部】
     ①有害鳥獣対策について

 ３、その他

２．出席委員は次のとおりである。（８名）
   委員長   南 澤 克 彦         副委員長   新   田   和   明

                          2
                                       【速報版】

                 ～～～～～～～～○～～～～～～～～
                     午前 １０時００分 開会
○南 澤 委 員 長     定刻となりました。これより委員会を開会いたします。
               藤本市長。
○藤 本 市 長       皆さん、おはようございます。
○熊 高 委 員       委員の人選はどうなっていますか。

                        22
                                    【速報版】

○森竹商工観光課長     学識経験者及び一般から選びます。
              ～～～～～～～～○～～～～～～～～
                 午前１１時２１分 閉会
`;

describe("parseCommitteeMinutes", () => {
  const speeches = parseCommitteeMinutes(SAMPLE);

  it("話者行ごとに発言を分け、1から通し番号を振る", () => {
    expect(speeches.map((s) => s.voiceNo)).toEqual([1, 2, 3, 4]);
    expect(speeches.map((s) => s.speakerLabel)).toEqual([
      "南澤委員長",
      "藤本市長",
      "熊高委員",
      "森竹商工観光課長",
    ]);
  });

  it("話者の区分を役職から判定する", () => {
    expect(speeches.map((s) => s.speakerType)).toEqual([
      "chairperson",
      "executive",
      "member",
      "executive",
    ]);
  });

  // 折り返し改行の連結は unwrapTranscriptLines 側のテストで確認している
  it("字下げした段落は改行で区切って残す", () => {
    expect(speeches[0].text).toBe(
      "定刻となりました。これより委員会を開会いたします。\n藤本市長。"
    );
    expect(speeches[2].text).toBe("委員の人選はどうなっていますか。");
  });

  it("ページ見出し・ページ番号・区切り線・閉会時刻を本文に含めない", () => {
    expect(speeches[3].text).toBe("学識経験者及び一般から選びます。");
  });

  it("話者行がなければ空配列", () => {
    expect(parseCommitteeMinutes("議事日程のみ")).toEqual([]);
  });

  it("本文の段落が「午後３時から」で始まっても時刻行として消さない", () => {
    const parsed = parseCommitteeMinutes(
      [
        "○森竹商工観光課長   説明会の日程です。",
        "           午後３時から市民会館で開きます。",
        "                 午後 ３時０５分 休憩",
      ].join("\n")
    );
    expect(parsed[0].text).toContain("午後３時から市民会館で開きます。");
    expect(parsed[0].text).not.toContain("休憩");
  });
});

describe("classifyCommitteeSpeaker", () => {
  it("話者名だけでは副委員長も委員長として扱う", () => {
    expect(classifyCommitteeSpeaker("新田副委員長")).toBe("chairperson");
  });
});

describe("副委員長の扱い", () => {
  it("委員長が進行している会議では、副委員長の質疑を委員の発言として扱う", () => {
    const parsed = parseCommitteeMinutes(
      [
        "○南澤委員長    質疑を行います。新田副委員長。",
        "○新田副委員長    成果指標の目標はどう決めましたか。",
      ].join("\n")
    );
    expect(parsed.map((s) => s.speakerType)).toEqual([
      "chairperson",
      "member",
    ]);
    expect(isProceduralSpeech(parsed[1])).toBe(false);
  });

  it("委員長の発言が無い会議では、副委員長を進行役として扱う", () => {
    const parsed = parseCommitteeMinutes(
      [
        "○新田副委員長    ただいまから会議を開きます。",
        "○熊高委員    質問します。",
      ].join("\n")
    );
    expect(parsed[0].speakerType).toBe("chairperson");
  });
});

describe("isProceduralSpeech", () => {
  it("委員長の指名・答弁の求め・休憩の宣言は議事進行として除く", () => {
    for (const text of [
      "答弁を求めます。森竹課長。",
      "ほかに質疑はありませんか。秋田委員。",
      "休憩を閉じて、会議を再開します。続いて、報告事項に移ります。",
    ]) {
      expect(isProceduralSpeech({ speakerType: "chairperson", text })).toBe(
        true
      );
    }
  });

  it("委員長でも採決の結果を述べた発言は残す", () => {
    for (const text of [
      "起立多数であります。よって、本件は原案のとおり可決すべきものと決しました。",
      "よって、本請願は不採択とすべきものと決定いたしました。",
      "よって、認定第1号は認定することに決しました。",
    ]) {
      expect(isProceduralSpeech({ speakerType: "chairperson", text })).toBe(
        false
      );
    }
  });

  it("委員・執行部の発言は短くても残す", () => {
    expect(
      isProceduralSpeech({ speakerType: "executive", text: "はい、そのとおりです。" })
    ).toBe(false);
    expect(
      isProceduralSpeech({ speakerType: "member", text: "あれば、お願いします。" })
    ).toBe(false);
  });
});

describe("extractAgenda", () => {
  it("議題の項目だけを取り出す", () => {
    expect(extractAgenda(SAMPLE)).toBe(
      [
        "（１）議案審査【産業部】",
        "①議案第40号 安芸高田市附属機関設置条例の一部を改正する条例",
        "（２）報告事項【産業部】",
        "①有害鳥獣対策について",
      ].join("\n")
    );
  });

  it("議題がなければ空文字", () => {
    expect(extractAgenda("本文")).toBe("");
  });
});
