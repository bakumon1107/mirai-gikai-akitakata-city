/**
 * 市議会サイトの「議決結果.pdf」を読み、定例会の議案の status / status_note を更新する。
 * セッション非依存。議決結果PDFは「令和N年 議案及び議決結果」ページに定例会ごとに載る。
 *   https://www.akitakata.jp/ja/parliament/giketu/e507/
 *
 * 実行（必ず --dry-run で差分を確認してから本番に反映する）:
 *   source .env.production && \
 *   NEXT_PUBLIC_SUPABASE_URL=$SUPABASE_URL \
 *   SUPABASE_SERVICE_ROLE_KEY=$SUPABASE_SERVICE_ROLE_KEY \
 *   pnpm --filter @mirai-gikai/seed exec tsx akitakata/apply-voting-results.ts <slug> <PDFのURLまたはパス> [--dry-run]
 *
 * PDFにあってDBに無い議案（追加議案・意見書の登録漏れ）は一覧で警告する。
 * 審議結果の文言を判別できない行は更新せず、異常終了して人に確認させる。
 */

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { createSeedClient, extractPdfText } from "./lib/bill-pipeline";
import {
  buildStatusNote,
  parseVotingResults,
  resultToStatus,
} from "./lib/voting-results";

const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run");
const [slug, source] = args.filter((a) => !a.startsWith("--"));

function resolvePdf(src: string): string {
  if (!/^https?:\/\//.test(src)) return src;
  const dest = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), "voting-results-")),
    "giketsu-kekka.pdf"
  );
  // -f: HTTPエラー時に失敗させる（付けないと404のHTMLをPDFとして読む）
  execFileSync("curl", ["-fsSL", src, "-o", dest], { stdio: "pipe" });
  return dest;
}

async function main(): Promise<void> {
  if (!slug || !source) {
    console.error(
      "使い方: apply-voting-results.ts <slug> <PDFのURLまたはパス> [--dry-run]"
    );
    process.exitCode = 1;
    return;
  }

  const results = parseVotingResults(extractPdfText(resolvePdf(source)));
  if (results.length === 0) {
    console.error("❌ 議決結果を1件も読み取れませんでした（PDFを確認してください）");
    process.exitCode = 1;
    return;
  }

  const supabase = createSeedClient();
  const { data: session, error: sessionError } = await supabase
    .from("council_sessions")
    .select("id, name")
    .eq("slug", slug)
    .single();
  if (sessionError || !session) {
    console.error(`❌ セッション ${slug} が見つかりません`, sessionError);
    process.exitCode = 1;
    return;
  }

  const { data: bills, error: billsError } = await supabase
    .from("bills")
    .select("id, bill_number, status, status_note")
    .eq("council_session_id", session.id);
  if (billsError || !bills) {
    console.error("❌ 議案の取得に失敗しました", billsError);
    process.exitCode = 1;
    return;
  }
  const billByNumber = new Map(bills.map((b) => [b.bill_number, b]));

  console.log(
    `\n${isDryRun ? "🔍 DRY RUN" : "🚀 反映"}: ${session.name} 議決結果 ${results.length}件`
  );

  const missing: string[] = [];
  const unknown: string[] = [];
  let updated = 0;

  for (const result of results) {
    const status = resultToStatus(result.resultLabel);
    if (!status) {
      unknown.push(`${result.billNumber}（${result.resultLabel}）`);
      continue;
    }
    const bill = billByNumber.get(result.billNumber);
    if (!bill) {
      missing.push(result.billNumber);
      continue;
    }
    const note = buildStatusNote(result);
    if (bill.status === status && bill.status_note === note) {
      console.log(`  ⏭️  [${result.billNumber}] 反映済み`);
      continue;
    }
    console.log(
      `  ${isDryRun ? "[dry-run]" : "✅"} [${result.billNumber}] ${bill.status} → ${status} / ${note}`
    );
    updated += 1;
    if (isDryRun) continue;
    const { error } = await supabase
      .from("bills")
      .update({ status, status_note: note })
      .eq("id", bill.id);
    if (error) {
      console.error(`  ❌ [${result.billNumber}] 更新失敗`, error);
      process.exitCode = 1;
    }
  }

  const decided = new Set(results.map((r) => r.billNumber));
  const undecided = bills
    .map((b) => b.bill_number)
    .filter((n) => !decided.has(n));

  console.log(`\n${isDryRun ? "更新予定" : "更新"}: ${updated}件`);
  if (missing.length > 0) {
    console.warn(
      `⚠️  PDFにあるがDBに未登録の議案: ${missing.join(", ")}（議案登録スキルで追加してから再実行）`
    );
  }
  if (undecided.length > 0) {
    console.warn(`⚠️  DBにあるがPDFに議決結果が無い議案: ${undecided.join(", ")}`);
  }
  if (unknown.length > 0) {
    console.error(`❌ 審議結果を判別できず未更新: ${unknown.join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
