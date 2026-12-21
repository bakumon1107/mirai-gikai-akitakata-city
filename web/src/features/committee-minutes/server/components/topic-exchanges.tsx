import "server-only";
import {
  type DiscussionExchange,
  parseDiscussionExchanges,
} from "@mirai-gikai/shared/transcript/discussion-exchanges";
import { ChevronDown, MessagesSquare } from "lucide-react";

/** 最初から開いて見せるやり取りの数。残りは折りたたむ */
const VISIBLE_EXCHANGES = 3;

type Props = {
  discussionSummary: string | null;
};

function ExchangeItem({ exchange }: { exchange: DiscussionExchange }) {
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-mirai-surface-grouped px-3 py-3 md:px-4">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0 rounded bg-white px-1.5 py-0.5 text-xs font-bold text-primary-accent">
          問
        </span>
        <p className="text-sm leading-relaxed text-mirai-text">
          <span className="mr-1 text-xs text-mirai-text-muted">
            {exchange.asker}
          </span>
          {exchange.question}
        </p>
      </div>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 shrink-0 rounded bg-primary-accent px-1.5 py-0.5 text-xs font-bold text-white">
          答
        </span>
        <p className="text-sm leading-relaxed text-mirai-text">
          <span className="mr-1 text-xs text-mirai-text-muted">
            {exchange.answerer}
          </span>
          {exchange.answer}
        </p>
      </div>
    </li>
  );
}

/** 議題ごとの「主なやり取り」。問と答の形でなければ段落の要約として表示する */
export function TopicExchanges({ discussionSummary }: Props) {
  if (!discussionSummary || discussionSummary.trim().length === 0) {
    return null;
  }
  const exchanges = parseDiscussionExchanges(discussionSummary);
  const heading = (
    <p className="flex items-center gap-1.5 text-xs font-bold text-mirai-text-secondary">
      <MessagesSquare className="h-3.5 w-3.5" />
      主なやり取り
    </p>
  );

  if (!exchanges) {
    return (
      <div className="mt-3 flex flex-col gap-2 md:pl-9">
        {heading}
        <p className="text-sm leading-relaxed text-mirai-text-secondary">
          {discussionSummary}
        </p>
      </div>
    );
  }

  const visible = exchanges.slice(0, VISIBLE_EXCHANGES);
  const rest = exchanges.slice(VISIBLE_EXCHANGES);
  return (
    <div className="mt-3 flex flex-col gap-2 md:pl-9">
      {heading}
      <ul className="flex flex-col gap-2">
        {visible.map((e, i) => (
          <ExchangeItem key={`${i}-${e.asker}`} exchange={e} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-primary-accent hover:underline [&::-webkit-details-marker]:hidden">
            ほかのやり取りも見る（{rest.length}件）
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-2 flex flex-col gap-2">
            {rest.map((e, i) => (
              <ExchangeItem
                key={`${VISIBLE_EXCHANGES + i}-${e.asker}`}
                exchange={e}
              />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
