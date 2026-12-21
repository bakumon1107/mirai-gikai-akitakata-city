import type { BillDiscussionItem, BillStatusEnum } from "../types";
import { getCurrentStep } from "./bill-progress";

/** 「暮らしへの主なポイント」を取り出す見出しの目印（AI解説の「市民への影響は？」「市民への関わり」など） */
const LIFE_SECTION_HEADING_RE = /(市民|住民|暮らし|生活|影響|関わり)/;

const DEFAULT_MAX_ITEMS = 3;

export type CompactProgressStepState = "done" | "current" | "todo";

export type CompactProgressStep = {
  label: string;
  state: CompactProgressStepState;
};

/** Markdown の強調・リンク記法を外して素のテキストにする */
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/(\*|_)(.+?)\1/g, "$2")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

/** 文を「。」で区切る（句点は残す） */
function splitSentences(text: string): string[] {
  return (text.match(/[^。]+。?/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * 議案解説の Markdown から「暮らしへの主なポイント」を取り出す。
 * 市民への影響を述べた見出し（##）の節を探し、箇条書きがあればそれを、
 * なければ本文を文ごとに区切って先頭から返す。該当する節がなければ空配列。
 */
export function extractLifePoints(
  markdown: string | null | undefined,
  maxItems = DEFAULT_MAX_ITEMS
): string[] {
  if (!markdown) return [];

  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex(
    (line) => /^##\s/.test(line) && LIFE_SECTION_HEADING_RE.test(line)
  );
  if (start === -1) return [];

  const body: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2}\s/.test(line)) break;
    body.push(line);
  }

  const bullets = body
    .map((line) => line.match(/^\s*(?:[-*・]|\d+[.)．])\s+(.+)$/)?.[1])
    .filter((item): item is string => Boolean(item))
    .map(stripInlineMarkdown)
    .filter((item) => item.length > 0);
  if (bullets.length > 0) return bullets.slice(0, maxItems);

  const paragraph = body
    .filter((line) => !/^\s*(#|\||>)/.test(line))
    .map(stripInlineMarkdown)
    .join("");
  return splitSentences(paragraph).slice(0, maxItems);
}

/**
 * 本会議での質疑から「議会での主な論点」を取り出す（各質問要約の1文目。重複は除く）
 */
export function extractDiscussionIssues(
  discussions: BillDiscussionItem[] | null | undefined,
  maxItems = DEFAULT_MAX_ITEMS
): string[] {
  const issues: string[] = [];
  for (const item of discussions ?? []) {
    const first = splitSentences(item.questionSummary?.trim() ?? "")[0];
    if (first && !issues.includes(first)) {
      issues.push(first);
    }
    if (issues.length >= maxItems) break;
  }
  return issues;
}

/**
 * コンパクト表示用の進行ステップ（議案上程 → 委員会審査 → 本会議議決）
 */
export function buildCompactProgressSteps(
  status: BillStatusEnum
): CompactProgressStep[] {
  // getCurrentStep: 0=上程前, 1=上程, 2=委員会, 3=本会議, 4=議決済み
  const current = getCurrentStep(status);
  const steps: { label: string; reachedAt: number }[] = [
    { label: "議案上程", reachedAt: 1 },
    { label: "委員会審査", reachedAt: 2 },
    { label: "本会議議決", reachedAt: 3 },
  ];
  return steps.map(({ label, reachedAt }) => {
    if (current > reachedAt) {
      return { label, state: "done" };
    }
    if (current === reachedAt) return { label, state: "current" };
    return { label, state: "todo" };
  });
}
