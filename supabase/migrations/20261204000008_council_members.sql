-- ============================================================
-- 08. 議員マスター・議員別賛否・議会報告RSS（任意パーツ）
-- ============================================================
-- 対応パーツ: siteConfig.features.members
-- 依存先:
--   - 01_foundation_and_council.sql (factions, update_updated_at_column)
--   - 02_bills.sql (bills)
--   - 03_general_questions.sql (general_questions)

-- ------------------------------------------------------------
-- council_members（議員マスター）
-- ------------------------------------------------------------
CREATE TABLE public.council_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- URL用スラッグ（例: yamada-taro）
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  name_kana text,
  -- 会議録・委員会記録での表記ゆれ・旧姓・通称（例: ['山田委員', '山田 太郎']）
  aliases text[] NOT NULL DEFAULT '{}'::text[],
  -- 選挙区（政令市・都道府県等。全市一括の小規模自治体では null）
  district text,
  faction_id uuid REFERENCES public.factions(id) ON DELETE SET NULL,
  -- 所属委員会名一覧（改選・年次入替で更新）
  committees text[] NOT NULL DEFAULT '{}'::text[],
  term_count integer,
  official_profile_url text,
  -- 外部公式リンク集（中身は自動収集せずリンクのみ案内）
  -- { website?, x?, instagram?, tiktok?, youtube?, facebook?, note?, reportRssUrl? }
  external_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.council_members IS '議会議員マスター（features.members 用）';
COMMENT ON COLUMN public.council_members.aliases IS '会議録の名寄せに使う表記ゆれ・旧姓・通称';
COMMENT ON COLUMN public.council_members.external_links IS '公式外部リンク（website/x/instagram/tiktok/youtube/facebook/note/reportRssUrl）';

CREATE INDEX council_members_faction_id_idx
  ON public.council_members USING btree (faction_id);
CREATE INDEX council_members_district_idx
  ON public.council_members USING btree (district);
CREATE INDEX council_members_active_sort_idx
  ON public.council_members USING btree (is_active, sort_order, name_kana);

CREATE TRIGGER update_council_members_updated_at
  BEFORE UPDATE ON public.council_members
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.council_members ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- general_questions への任意紐付け（未設定時は questioner_name で名寄せ）
-- ------------------------------------------------------------
ALTER TABLE public.general_questions
  ADD COLUMN IF NOT EXISTS member_id uuid REFERENCES public.council_members(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS general_questions_member_id_idx
  ON public.general_questions USING btree (member_id);

-- ------------------------------------------------------------
-- bill_member_stances（各議員別賛否：個人記名採決を公開する自治体向け）
-- ------------------------------------------------------------
CREATE TABLE public.bill_member_stances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id uuid NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.council_members(id) ON DELETE CASCADE,
  stance text NOT NULL CHECK (stance IN ('for', 'against', 'absent', 'other')),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE (bill_id, member_id)
);

CREATE INDEX bill_member_stances_bill_id_idx
  ON public.bill_member_stances USING btree (bill_id);
CREATE INDEX bill_member_stances_member_id_idx
  ON public.bill_member_stances USING btree (member_id);

CREATE TRIGGER update_bill_member_stances_updated_at
  BEFORE UPDATE ON public.bill_member_stances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.bill_member_stances ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- member_report_feeds（任意・無料RSSキャッシュ：見出しとURLのみ保存）
-- ------------------------------------------------------------
CREATE TABLE public.member_report_feeds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.council_members(id) ON DELETE CASCADE,
  source_label text NOT NULL,
  title text NOT NULL,
  url text NOT NULL UNIQUE,
  published_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.member_report_feeds IS '無料RSS（YouTube/note/公式ブログ/Bluesky）から取得した議会報告の見出し・リンクのみを保持';

CREATE INDEX member_report_feeds_member_published_idx
  ON public.member_report_feeds USING btree (member_id, published_at DESC);

CREATE TRIGGER update_member_report_feeds_updated_at
  BEFORE UPDATE ON public.member_report_feeds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.member_report_feeds ENABLE ROW LEVEL SECURITY;
