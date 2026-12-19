import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type { GeneralQuestionDetail } from "../../shared/types";
import { findPublishedGeneralQuestionById } from "../repositories/general-questions-repository";

export async function getGeneralQuestionById(
  id: string
): Promise<GeneralQuestionDetail | null> {
  const cached = await _getCached(id);
  if (!cached) return null;
  // 旧シェイプのキャッシュが残っていても落ちないよう raw_text を補完する
  return { ...cached, raw_text: cached.raw_text ?? null };
}

const _getCached = unstable_cache(
  async (id: string): Promise<GeneralQuestionDetail | null> => {
    return findPublishedGeneralQuestionById(id);
  },
  // 論点ごとの原文（topics[].raw_question / raw_answer）を返すようにしたため v4 にバンプ
  ["general-question-by-id-v4"],
  {
    revalidate: 600,
    tags: [CACHE_TAGS.GENERAL_QUESTIONS],
  }
);
