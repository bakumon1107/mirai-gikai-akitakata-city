import type { Database } from "@mirai-gikai/supabase";

type BillDiscussionInsert =
  Database["public"]["Tables"]["bill_discussions"]["Insert"];
type BillMemberStanceInsert =
  Database["public"]["Tables"]["bill_member_stances"]["Insert"];

export const SAMPLE_BILL_DISCUSSION_SUMMARY =
  "委員会審査では、対象世帯への周知方法と申請手続きの簡素化、および次年度以降の財源確保の見通しが主な論点となりました。市側はオンライン申請の導入と窓口サポートの拡充を説明し、採決の結果、賛成多数で可決されました。";

export function createSampleBillDiscussions(
  billId: string,
  memberIds: string[]
): BillDiscussionInsert[] {
  // 質疑ペア形式: 議員ごとに質問要約と答弁要約を1行にまとめる
  return [
    {
      bill_id: billId,
      session_day: 2,
      questioner_name: "山田 太郎",
      questioner_number: "3",
      questioner_party: "市民クラブ",
      member_id: memberIds[0] ?? null,
      question_summary:
        "制度の対象となる市民が申請漏れを起こさないよう、オンライン手続きだけでなく窓口や郵送でのサポート体制をどう整える予定か。",
      question_raw: null,
      answerer_role: "政策推進部長",
      answerer_name: null,
      answer_summary:
        "対象世帯には個別に案内通知を送付し、支所にも相談窓口を設置する。スマートフォンからの申請も3分程度で完了する設計としている。",
      answer_raw: null,
      exchange_count: 2,
    },
    {
      bill_id: billId,
      session_day: 2,
      questioner_name: "佐藤 花子",
      questioner_number: "7",
      questioner_party: "未来の会",
      member_id: memberIds[1] ?? null,
      question_summary:
        "初年度だけでなく中長期的な財政負担の見通しを市民にわかりやすく公開し、効果検証の指標も明示すべきではないか。",
      question_raw: null,
      answerer_role: "財政課長",
      answerer_name: null,
      answer_summary:
        "3年間の財政見通しを予算資料とあわせて公表し、申請率と利用者満足度を効果検証の指標とする。",
      answer_raw: null,
      exchange_count: 1,
    },
  ];
}

export function createSampleBillMemberStances(
  billId: string,
  memberIds: string[]
): BillMemberStanceInsert[] {
  const stances: BillMemberStanceInsert[] = [];
  if (memberIds[0]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[0],
      stance: "for",
      comment: "市民生活の支援につながる施策として賛成しました。",
    });
  }
  if (memberIds[1]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[1],
      stance: "for",
      comment: "次年度以降の効果検証と財政見通しの公開を前提に賛成しました。",
    });
  }
  if (memberIds[2]) {
    stances.push({
      bill_id: billId,
      member_id: memberIds[2],
      stance: "against",
      comment: "恒久財源の裏付けが不十分であるため反対しました。",
    });
  }
  return stances;
}
