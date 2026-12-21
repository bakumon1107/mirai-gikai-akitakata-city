import { describe, expect, it } from "vitest";
import { parseResourceLinks } from "./parse-resource-links";

describe("parseResourceLinks", () => {
  it("label と url を持つ要素を ResourceLink として返す", () => {
    expect(
      parseResourceLinks([
        { label: "資料", url: "https://example.jp/a.pdf" },
        { label: "宣言書", url: "https://example.jp/b.pdf" },
      ])
    ).toEqual([
      { label: "資料", url: "https://example.jp/a.pdf" },
      { label: "宣言書", url: "https://example.jp/b.pdf" },
    ]);
  });

  it("配列でない値は空配列にする", () => {
    expect(parseResourceLinks(null)).toEqual([]);
    expect(parseResourceLinks(undefined)).toEqual([]);
    expect(parseResourceLinks({ label: "資料", url: "x" })).toEqual([]);
  });

  it("型が合わない要素は除外する", () => {
    expect(
      parseResourceLinks([
        null,
        "https://example.jp/a.pdf",
        { label: 1, url: "https://example.jp/b.pdf" },
        { label: "資料" },
        { label: "資料", url: "https://example.jp/c.pdf" },
      ])
    ).toEqual([{ label: "資料", url: "https://example.jp/c.pdf" }]);
  });
});
