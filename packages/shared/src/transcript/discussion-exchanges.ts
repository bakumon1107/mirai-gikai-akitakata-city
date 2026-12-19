/**
 * 委員会の議題ごとの「主なやり取り」（問と答のペア）。
 *
 * committee_meeting_topics.discussion_summary（text 列）に、1行1発言の
 * 「問（熊高委員）：…」「答（森竹商工観光課長）：…」の形で保存する。
 * 生成側（packages/seed）と表示側（web）で同じ形式を使うため共通化している。
 */
export type DiscussionExchange = {
  asker: string;
  question: string;
  answerer: string;
  answer: string;
};

// 話者名に全角括弧が入っても読めるよう（例:「熊高（慎）委員」）、名前は最短一致で「）：」まで取る
const LINE_RE = /^(問|答)（(.+?)）：(.+)$/;

/** やり取りを discussion_summary に保存する文字列にする */
export function formatDiscussionExchanges(
  exchanges: DiscussionExchange[]
): string {
  return exchanges
    .map(
      (e) =>
        `問（${e.asker.trim()}）：${e.question.trim()}\n答（${e.answerer.trim()}）：${e.answer.trim()}`
    )
    .join("\n");
}

/**
 * discussion_summary を問と答のペアに戻す。
 * この形式でない文章（従来の段落形式の要約など）のときは null を返す。
 */
export function parseDiscussionExchanges(
  text: string | null | undefined
): DiscussionExchange[] | null {
  if (!text) return null;
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0 || lines.length % 2 !== 0) return null;

  const exchanges: DiscussionExchange[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const q = lines[i].match(LINE_RE);
    const a = lines[i + 1].match(LINE_RE);
    if (!q || !a || q[1] !== "問" || a[1] !== "答") return null;
    exchanges.push({
      asker: q[2],
      question: q[3].trim(),
      answerer: a[2],
      answer: a[3].trim(),
    });
  }
  return exchanges;
}
