-- =============================================================================
-- Migration: 安芸高田市版の独自拡張
-- =============================================================================
-- ベース環境（local-mirai-gikai）の機能別マイグレーション 0001〜0009 に対する
-- 安芸高田市版の差分。ベースのファイルは変更せず、このファイルで上書きする。
--
-- 1. bills: 議案番号の一意制約を「定例会ごと」にする（議案第1号は毎定例会にある）
-- 2. press_conference_items.resource_urls: ラベル付きの複数資料リンク
-- 3. bill_discussions: 質疑ペア形式（質問要約・答弁要約）に置き換え、議員への紐付け列を持つ
-- 4. community_consultations*: 地域懇談会アーカイブ
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. 議案番号は定例会ごとに一意
-- -----------------------------------------------------------------------------
DROP INDEX IF EXISTS public.bills_bill_number_unique;

CREATE UNIQUE INDEX IF NOT EXISTS bills_bill_number_council_session_unique
  ON public.bills (bill_number, council_session_id)
  WHERE (bill_number <> ''::text);

-- -----------------------------------------------------------------------------
-- 2. 記者会見の資料リンク（[{ "label": "資料", "url": "https://..." }]）
-- -----------------------------------------------------------------------------
ALTER TABLE public.press_conference_items
  ADD COLUMN IF NOT EXISTS resource_urls JSONB NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.press_conference_items.resource_urls IS
  'ラベル付きの複数資料リンク [{label, url}]。あれば material_url より優先して表示する';

-- -----------------------------------------------------------------------------
-- 3. 議案の質疑（質疑ペア形式）
-- -----------------------------------------------------------------------------
-- ベース（0009）の発言ターン形式を、安芸高田の質疑ペア形式に置き換える。
-- 新規環境では 0009 で作られた空のテーブルを作り直すだけなのでデータは失われない。
DROP TABLE IF EXISTS public.bill_discussions;

CREATE TABLE public.bill_discussions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id           UUID NOT NULL REFERENCES public.bills(id) ON DELETE CASCADE,
  -- 定例会の何日目の質疑か
  session_day       INTEGER NOT NULL,
  questioner_name   TEXT NOT NULL,
  questioner_number TEXT,
  questioner_party  TEXT,
  -- 議員ページへの紐付け（議員データ投入後に設定）
  member_id         UUID REFERENCES public.council_members(id) ON DELETE SET NULL,
  question_summary  TEXT,
  question_raw      TEXT,
  answerer_role     TEXT,
  answerer_name     TEXT,
  answer_summary    TEXT,
  answer_raw        TEXT,
  exchange_count    INTEGER NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT bill_discussions_bill_id_questioner_name_key
    UNIQUE (bill_id, questioner_name)
);

COMMENT ON TABLE public.bill_discussions IS
  '議案に対する本会議での質疑（議員ごとに質問要約・答弁要約を1行にまとめた質疑ペア形式）';

CREATE INDEX bill_discussions_bill_id_idx
  ON public.bill_discussions (bill_id);

CREATE INDEX bill_discussions_member_id_idx
  ON public.bill_discussions (member_id);

CREATE TRIGGER update_bill_discussions_updated_at
  BEFORE UPDATE ON public.bill_discussions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.bill_discussions ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. 地域懇談会
-- -----------------------------------------------------------------------------
-- 年度マスタ
CREATE TABLE IF NOT EXISTS public.community_consultations (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fiscal_year        TEXT NOT NULL UNIQUE,
  fiscal_year_label  TEXT NOT NULL,
  title              TEXT NOT NULL,
  pdf_url            TEXT,
  status             TEXT NOT NULL DEFAULT 'published',
  held_from          DATE,
  held_to            DATE,
  total_participants INTEGER,
  total_opinions     INTEGER,
  ai_year_summary    TEXT,
  ai_issue_cards     JSONB,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.community_consultations ENABLE ROW LEVEL SECURITY;

-- 開催記録（会場ごと）
CREATE TABLE IF NOT EXISTS public.community_consultation_meetings (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id         UUID NOT NULL
    REFERENCES public.community_consultations(id) ON DELETE CASCADE,
  location_name           TEXT NOT NULL,
  held_at                 DATE,
  participant_count       INTEGER,
  theme                   TEXT,
  ai_representative_quote TEXT
);

CREATE INDEX IF NOT EXISTS community_consultation_meetings_consultation_id_idx
  ON public.community_consultation_meetings (consultation_id);

ALTER TABLE public.community_consultation_meetings ENABLE ROW LEVEL SECURITY;

-- 意見
CREATE TABLE IF NOT EXISTS public.community_consultation_opinions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id     UUID NOT NULL
    REFERENCES public.community_consultations(id) ON DELETE CASCADE,
  department          TEXT NOT NULL,
  opinion_number      INTEGER,
  text                TEXT NOT NULL,
  is_cross_department BOOLEAN NOT NULL DEFAULT FALSE,
  opinion_type        TEXT,
  ai_summary          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS community_consultation_opinions_consultation_id_idx
  ON public.community_consultation_opinions (consultation_id);

ALTER TABLE public.community_consultation_opinions ENABLE ROW LEVEL SECURITY;

-- 意見のAIタグ
CREATE TABLE IF NOT EXISTS public.community_consultation_opinion_tags (
  opinion_id UUID NOT NULL
    REFERENCES public.community_consultation_opinions(id) ON DELETE CASCADE,
  tag        TEXT NOT NULL,
  PRIMARY KEY (opinion_id, tag)
);

ALTER TABLE public.community_consultation_opinion_tags ENABLE ROW LEVEL SECURITY;
