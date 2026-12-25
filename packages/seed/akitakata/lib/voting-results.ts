/**
 * 市議会サイトの「議決結果.pdf」（議決一覧）を読み取る純粋関数。
 *
 * PDFは `pdftotext -layout` で抽出したテキストを渡す。1行が
 *   議案第62号 <件名> R8.12.7 原案可決
 * の形になる。件名が長い行は前後の行に折り返されるが、議案番号と
 * 議決年月日・審議結果は必ず同じ行に残るため、行単位で拾える。
 * 「閉会中の継続調査の件」など議案番号の無い行は対象外。
 */

import type { Database } from "@mirai-gikai/supabase";

export type BillStatus = Database["public"]["Enums"]["bill_status_enum"];

export type VotingResult = {
  /** DBの bills.bill_number（例: "62", "h9", "nin1"） */
  billNumber: string;
  /** PDFに書かれた審議結果（例: "原案可決"） */
  resultLabel: string;
  /** 議決年月日（YYYY-MM-DD） */
  decidedOn: string;
};

/** 議決一覧の種別 → bill_number の接頭辞（format-bill-number.ts と対応） */
const KIND_PREFIX: Record<string, string> = {
  議案: "",
  発議: "h",
  認定: "nin",
  諮問: "shi",
  同意: "doi",
  承認: "sho",
};

const ROW_PATTERN =
  /(議案|発議|認定|諮問|同意|承認)\s*第\s*(\d+)\s*号.*?R\s*(\d+)\s*\.\s*(\d+)\s*\.\s*(\d+)\s+(\S+)\s*$/;

/** 令和N年 → 西暦 */
function reiwaToYear(reiwa: number): number {
  return 2018 + reiwa;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function parseVotingResults(text: string): VotingResult[] {
  const results: VotingResult[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(ROW_PATTERN);
    if (!m) continue;
    const [, kind, num, reiwa, month, day, resultLabel] = m;
    const year = reiwaToYear(Number(reiwa));
    results.push({
      billNumber: `${KIND_PREFIX[kind]}${Number(num)}`,
      resultLabel,
      decidedOn: `${year}-${pad2(Number(month))}-${pad2(Number(day))}`,
    });
  }
  return results;
}

/**
 * 審議結果の文言を bills.status に変換する。判別できない文言は null を返し、
 * 呼び出し側で人が確認できるようにする（推測で可決扱いにしない）。
 */
export function resultToStatus(resultLabel: string): BillStatus | null {
  // 「不採択」「否決」は「採択」「可決」を含むので先に判定する
  if (/否決|不採択|不同意|不承認|不認定/.test(resultLabel)) return "rejected";
  if (/可決|認定|同意|承認|採択/.test(resultLabel)) return "approved";
  return null;
}

/** 例: "12/22 本会議で原案可決" */
export function buildStatusNote(result: VotingResult): string {
  const [, month, day] = result.decidedOn.split("-").map(Number);
  return `${month}/${day} 本会議で${result.resultLabel}`;
}
