import { describe, expect, it } from "vitest";
import { resolveMaterialLinks } from "./resolve-material-links";

describe("resolveMaterialLinks", () => {
  it("ラベル付きの複数リンクをそのまま返す", () => {
    expect(
      resolveMaterialLinks({
        resourceUrls: [
          { label: "資料", url: "https://example.jp/a.pdf" },
          { label: "宣言書", url: "https://example.jp/b.pdf" },
        ],
        materialUrl: "https://example.jp/fallback.pdf",
      })
    ).toEqual([
      { label: "資料", url: "https://example.jp/a.pdf" },
      { label: "宣言書", url: "https://example.jp/b.pdf" },
    ]);
  });

  it("resourceUrls が空なら materialUrl を既定ラベルで1件返す", () => {
    expect(
      resolveMaterialLinks({
        resourceUrls: [],
        materialUrl: "https://example.jp/fallback.pdf",
      })
    ).toEqual([
      { label: "配付資料（PDF）", url: "https://example.jp/fallback.pdf" },
    ]);
  });

  it("危険なスキーム・空ラベル・重複URLを除外する", () => {
    expect(
      resolveMaterialLinks({
        resourceUrls: [
          { label: "悪意", url: "javascript:alert(1)" },
          { label: "  ", url: "https://example.jp/empty-label.pdf" },
          { label: "資料", url: "https://example.jp/a.pdf" },
          { label: "資料（重複）", url: "https://example.jp/a.pdf" },
        ],
        materialUrl: null,
      })
    ).toEqual([{ label: "資料", url: "https://example.jp/a.pdf" }]);
  });

  it("どちらも無ければ空配列を返す", () => {
    expect(
      resolveMaterialLinks({ resourceUrls: [], materialUrl: null })
    ).toEqual([]);
  });
});
