import { unstable_cache } from "next/cache";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type {
  BillDiscussionItem,
  BillWithContent,
  FactionStance,
  MemberStance,
} from "../../shared/types";
import {
  type BillDiscussionRow,
  toBillDiscussionItem,
} from "../../shared/utils/bill-discussion-utils";
import {
  findBillDiscussionsByBillId,
  findFactionStancesByBillId,
  findMemberStancesByBillId,
  findPublishedBillById,
  findTagsByBillId,
} from "../repositories/bill-repository";
import { getBillContentWithDifficulty } from "./helpers/get-bill-content";

export async function getBillById(id: string): Promise<BillWithContent | null> {
  // キャッシュ外でcookiesにアクセス
  const difficultyLevel = await getDifficultyLevel();
  return _getCachedBillById(id, difficultyLevel);
}

const _getCachedBillById = unstable_cache(
  async (
    id: string,
    difficultyLevel: DifficultyLevelEnum
  ): Promise<BillWithContent | null> => {
    // 基本的なbill情報、会派見解、個人別賛否、議論ログ、コンテンツ、タグを並列取得
    // 公開ステータスの議案のみを取得
    const [
      bill,
      factionStancesRaw,
      memberStancesRaw,
      discussionsRaw,
      billContent,
      tagsResult,
    ] = await Promise.all([
      findPublishedBillById(id),
      findFactionStancesByBillId(id),
      findMemberStancesByBillId(id),
      findBillDiscussionsByBillId(id),
      getBillContentWithDifficulty(id, difficultyLevel),
      findTagsByBillId(id),
    ]);

    if (!bill) {
      console.error("Failed to fetch bill");
      return null;
    }

    const billTags = tagsResult;

    const factionStances: FactionStance[] = factionStancesRaw
      .filter(
        (
          fs
        ): fs is typeof fs & {
          factions: NonNullable<(typeof fs)["factions"]>;
        } => fs.factions !== null
      )
      .map((fs) => ({
        id: fs.id,
        stance: fs.type,
        comment: fs.comment,
        faction: {
          id: fs.factions.id,
          name: fs.factions.name,
          display_name: fs.factions.display_name,
          sort_order: fs.factions.sort_order,
        },
      }))
      .sort((a, b) => a.faction.sort_order - b.faction.sort_order);

    // 議員個人別賛否データを整形
    type MemberStanceRow = {
      id: string;
      stance: string;
      comment: string | null;
      council_members: {
        id: string;
        slug: string;
        name: string;
        district: string | null;
        sort_order: number;
        factions: { display_name: string } | null;
      } | null;
    };

    const validStances = new Set<MemberStance["stance"]>([
      "for",
      "against",
      "neutral",
      "conditional_for",
      "conditional_against",
      "considering",
      "continued_deliberation",
    ]);

    const memberStances: MemberStance[] = (
      memberStancesRaw as unknown as MemberStanceRow[]
    )
      .filter(
        (
          ms
        ): ms is MemberStanceRow & {
          council_members: NonNullable<MemberStanceRow["council_members"]>;
        } => ms.council_members !== null
      )
      .sort(
        (a, b) => a.council_members.sort_order - b.council_members.sort_order
      )
      .map((ms) => ({
        id: ms.id,
        stance: validStances.has(ms.stance as MemberStance["stance"])
          ? (ms.stance as MemberStance["stance"])
          : "neutral",
        comment: ms.comment,
        member: {
          id: ms.council_members.id,
          slug: ms.council_members.slug,
          name: ms.council_members.name,
          factionName: ms.council_members.factions?.display_name ?? null,
          district: ms.council_members.district,
        },
      }));

    // 本会議での質疑（質疑ペア形式）を整形
    const discussions: BillDiscussionItem[] = (
      discussionsRaw as BillDiscussionRow[]
    ).map(toBillDiscussionItem);

    // タグデータを整形
    const tags =
      billTags
        ?.map((bt) => bt.tags)
        .filter((tag): tag is { id: string; label: string } => tag !== null) ||
      [];

    return {
      ...bill,
      faction_stances: factionStances.length > 0 ? factionStances : undefined,
      member_stances: memberStances.length > 0 ? memberStances : undefined,
      discussions: discussions.length > 0 ? discussions : undefined,
      bill_content: billContent || undefined,
      tags,
    };
  },
  // v2: 質疑（discussions）を質疑ペア形式に変更
  ["bill-by-id-v2"],
  {
    revalidate: 600, // 10分（600秒）
    tags: [CACHE_TAGS.BILLS],
  }
);
