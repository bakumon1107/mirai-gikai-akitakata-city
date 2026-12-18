import { describe, expect, it } from "vitest";
import {
  buildMemberExternalLinkItems,
  matchesMemberByName,
  normalizeMemberName,
  parseMemberExternalLinks,
} from "./member-utils";

describe("member-utils", () => {
  it("parseMemberExternalLinks は安全な http/https URL のみ抽出し不正スキームを除外する", () => {
    const parsed = parseMemberExternalLinks({
      website: "https://example.com/member",
      x: "javascript:alert(1)",
      youtube: "https://www.youtube.com/@member",
      note: 123,
    });
    expect(parsed).toEqual({
      website: "https://example.com/member",
      youtube: "https://www.youtube.com/@member",
    });
  });

  it("buildMemberExternalLinkItems は公式プロフィールを先頭に並べる", () => {
    const items = buildMemberExternalLinkItems(
      "https://www.example.lg.jp/member/1",
      {
        website: "https://example.com",
        x: "https://x.com/example",
      }
    );
    expect(items.map((i) => i.label)).toEqual([
      "議会公式プロフィール",
      "公式HP",
      "X",
    ]);
  });

  it("normalizeMemberName は空白と敬称（議員・委員）を除去する", () => {
    expect(normalizeMemberName("山田　太郎 議員")).toBe("山田太郎");
    expect(normalizeMemberName("山田 委員")).toBe("山田");
  });

  it("matchesMemberByName は氏名と aliases の表記ゆれを吸収して一致判定する", () => {
    const member = { name: "山田 太郎", aliases: ["山田太郎", "山田委員"] };
    expect(matchesMemberByName(member, "山田　太郎 議員")).toBe(true);
    expect(matchesMemberByName(member, "山田委員")).toBe(true);
    expect(matchesMemberByName(member, "佐藤 花子")).toBe(false);
  });
});
