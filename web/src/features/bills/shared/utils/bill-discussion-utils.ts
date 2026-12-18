import type { BillDiscussionItem } from "../types";
import { splitTurns } from "./split-discussion-turns";

/** bill_discussions の取得行（council_members は議員紐付けがあれば入る） */
export type BillDiscussionRow = {
  id: string;
  session_day: number;
  questioner_name: string;
  questioner_number: string | null;
  questioner_party: string | null;
  question_summary: string | null;
  question_raw: string | null;
  answerer_role: string | null;
  answerer_name: string | null;
  answer_summary: string | null;
  answer_raw: string | null;
  exchange_count: number | null;
  council_members: { slug: string } | null;
};

export type BillDiscussionDayGroup = {
  sessionDay: number;
  label: string;
  items: BillDiscussionItem[];
};

/** 原文の1往復（再質問がない側は null） */
export type BillDiscussionRawTurn = {
  question: string | null;
  answer: string | null;
};

export function toBillDiscussionItem(
  row: BillDiscussionRow
): BillDiscussionItem {
  return {
    id: row.id,
    sessionDay: row.session_day,
    questionerName: row.questioner_name,
    questionerNumber: row.questioner_number,
    questionerParty: row.questioner_party,
    memberSlug: row.council_members?.slug ?? null,
    questionSummary: row.question_summary,
    questionRaw: row.question_raw,
    answererRole: row.answerer_role,
    answererName: row.answerer_name,
    answerSummary: row.answer_summary,
    answerRaw: row.answer_raw,
    exchangeCount: row.exchange_count ?? 1,
  };
}

/**
 * 質疑を定例会の日ごとにまとめる（日の昇順。同じ日の中は元の並びを保つ）
 */
export function groupDiscussionsBySessionDay(
  discussions: BillDiscussionItem[]
): BillDiscussionDayGroup[] {
  const byDay = new Map<number, BillDiscussionItem[]>();
  for (const item of discussions) {
    const items = byDay.get(item.sessionDay);
    if (items) {
      items.push(item);
    } else {
      byDay.set(item.sessionDay, [item]);
    }
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([sessionDay, items]) => ({
      sessionDay,
      label: `第${sessionDay}日`,
      items,
    }));
}

/** 質問者の表示名（例: "山田 太郎・3番・市民クラブ"） */
export function formatQuestionerLabel(item: BillDiscussionItem): string {
  const number = item.questionerNumber?.trim();
  const numberLabel = number
    ? number.endsWith("番")
      ? number
      : `${number}番`
    : null;
  return [item.questionerName, numberLabel, item.questionerParty]
    .filter((part): part is string => Boolean(part))
    .join("・");
}

/** 答弁者の表示名（例: "政策推進部長・田中 一郎"）。不明なら "答弁" */
export function formatAnswererLabel(item: BillDiscussionItem): string {
  const label = [item.answererRole, item.answererName]
    .filter((part): part is string => Boolean(part))
    .join("・");
  return label.length > 0 ? label : "答弁";
}

export function hasRawTranscript(item: BillDiscussionItem): boolean {
  return Boolean(item.questionRaw?.trim() || item.answerRaw?.trim());
}

/**
 * 原文を「（追加）」区切りで分け、質問と答弁を往復ごとに組にする
 */
export function buildRawTurns(
  item: BillDiscussionItem
): BillDiscussionRawTurn[] {
  const questions = splitTurns(item.questionRaw);
  const answers = splitTurns(item.answerRaw);
  const length = Math.max(questions.length, answers.length);
  return Array.from({ length }, (_, i) => ({
    question: questions[i] ?? null,
    answer: answers[i] ?? null,
  }));
}
