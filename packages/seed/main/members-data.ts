import type { Database } from "@mirai-gikai/supabase";

type CouncilMemberInsert =
  Database["public"]["Tables"]["council_members"]["Insert"];

export function createSampleCouncilMembers(
  factions: Array<{ id: string; name: string }>
): CouncilMemberInsert[] {
  const factionByName = new Map(factions.map((f) => [f.name, f.id]));
  const primaryFactionId = factionByName.get("mirai") ?? factions[0]?.id ?? null;

  return [
    {
      slug: "yamada-taro",
      name: "山田 太郎",
      name_kana: "やまだ たろう",
      aliases: ["山田太郎", "山田委員"],
      district: "中央区",
      faction_id: primaryFactionId,
      committees: ["総務企画委員会", "予算特別委員会"],
      term_count: 2,
      official_profile_url: "https://www.example.lg.jp/gikai/members/yamada",
      external_links: {
        website: "https://example.com/yamada",
        x: "https://x.com/example_yamada",
        note: "https://note.com/example_yamada",
      },
      is_active: true,
      sort_order: 1,
    },
    {
      slug: "sato-hanako",
      name: "佐藤 花子",
      name_kana: "さとう はなこ",
      aliases: ["佐藤花子", "佐藤委員"],
      district: "東区",
      faction_id: primaryFactionId,
      committees: ["文教厚生委員会"],
      term_count: 3,
      official_profile_url: "https://www.example.lg.jp/gikai/members/sato",
      external_links: {
        website: "https://example.com/sato",
        youtube: "https://www.youtube.com/@example_sato",
      },
      is_active: true,
      sort_order: 2,
    },
    {
      slug: "suzuki-ichiro",
      name: "鈴木 一郎",
      name_kana: "すずき いちろう",
      aliases: ["鈴木一郎", "鈴木委員"],
      district: "西区",
      faction_id: null,
      committees: ["建設環境委員会"],
      term_count: 1,
      official_profile_url: "https://www.example.lg.jp/gikai/members/suzuki",
      external_links: {
        x: "https://x.com/example_suzuki",
      },
      is_active: true,
      sort_order: 3,
    },
  ];
}
