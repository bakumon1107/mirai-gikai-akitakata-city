import { describe, expect, it } from "vitest";
import { resolveSourceLink } from "./resolve-source-link";

describe("resolveSourceLink", () => {
  const councilName = "安芸高田市議会";

  it("会議録URLがあれば会議録への案内を返す", () => {
    expect(
      resolveSourceLink({
        sourceUrl: "https://example.com/minutes/1",
        councilBaseUrl: "https://example.com/",
        councilName,
      })
    ).toEqual({
      href: "https://example.com/minutes/1",
      label: "安芸高田市議会 公式会議録を見る",
    });
  });

  it("会議録URLが危険・空なら議会公式サイトを案内する", () => {
    expect(
      resolveSourceLink({
        sourceUrl: "javascript:alert(1)",
        councilBaseUrl: "https://example.com/",
        councilName,
      })
    ).toEqual({
      href: "https://example.com/",
      label: "安芸高田市議会 公式サイトを見る",
    });
  });

  it("どちらも使えなければ null", () => {
    expect(
      resolveSourceLink({ sourceUrl: null, councilBaseUrl: "", councilName })
    ).toBeNull();
  });
});
