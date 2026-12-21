/**
 * サイト設定ファイル（Admin）
 *
 * Fork して別の地方議会向けに使用する場合はこのファイルを変更してください。
 * web 側の `web/src/config/site.config.ts` と値を揃える必要があります。
 *
 * @see FORK_GUIDELINES.md
 * @see docs/20260304_1000_別地域向けfork手順.md
 */
export const siteConfig = {
  /** 「みらい議会」の名称を使う場合は「みらい議会＠地域名」形式にすること */
  siteName: "みらい議会＠安芸高田市",
  /** 自治体名（例: "サンプル市" / "サンプル県" / "サンプル町"） */
  cityName: "安芸高田市",
  /** 議会名（例: "サンプル市議会" / "サンプル県議会"） */
  councilName: "安芸高田市議会",
  /** 住民の呼称（例: "市民" / "県民" / "区民" / "町民"）。AIプロンプトから参照する */
  residentTerm: "市民",
  councilBaseUrl: "https://www.akitakata.jp/",
  councilBillsDetailUrl:
    "https://www.akitakata.jp/ja/parliament/giketu/e507/u153-copy/",
  /**
   * 会派名の例。AI情報収集のプロンプトで、会派名の表記ゆれを吸収するために使う。
   */
  councilFactionExamples: "（安芸高田市議会は全員無所属）",
} as const;
