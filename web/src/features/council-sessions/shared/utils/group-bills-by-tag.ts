import type { BillWithContent } from "@/features/bills/shared/types";

export type BillTagGroup = {
  label: string;
  bills: BillWithContent[];
};

const OTHER_CATEGORY_LABEL = "その他";

/**
 * 議案配列を「注目の議案（is_featured: true）」と「それ以外」に分ける
 */
export function partitionFeaturedBills(bills: BillWithContent[]): {
  featured: BillWithContent[];
  regular: BillWithContent[];
} {
  const featured: BillWithContent[] = [];
  const regular: BillWithContent[] = [];

  for (const bill of bills) {
    if (bill.is_featured) {
      featured.push(bill);
    } else {
      regular.push(bill);
    }
  }

  return { featured, regular };
}

/**
 * 議案を先頭タグ（カテゴリ）ごとにグループ化する。
 * タグ未設定の議案は「その他」として末尾にまとめる。
 */
export function groupBillsByPrimaryTag(
  bills: BillWithContent[]
): BillTagGroup[] {
  const groupMap = new Map<string, BillWithContent[]>();
  const otherBills: BillWithContent[] = [];

  for (const bill of bills) {
    const primaryLabel = bill.tags[0]?.label;
    if (!primaryLabel || primaryLabel === OTHER_CATEGORY_LABEL) {
      otherBills.push(bill);
      continue;
    }
    const existing = groupMap.get(primaryLabel);
    if (existing) {
      existing.push(bill);
    } else {
      groupMap.set(primaryLabel, [bill]);
    }
  }

  const result: BillTagGroup[] = Array.from(groupMap.entries()).map(
    ([label, grouped]) => ({
      label,
      bills: grouped,
    })
  );

  if (otherBills.length > 0) {
    result.push({
      label: OTHER_CATEGORY_LABEL,
      bills: otherBills,
    });
  }

  return result;
}
