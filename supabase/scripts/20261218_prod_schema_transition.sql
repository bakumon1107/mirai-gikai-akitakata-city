-- =============================================================================
-- 本番DB移行スクリプト: 旧マイグレーション履歴（97本）→ 新ベース（10本）のスキーマへ
-- =============================================================================
--
-- 目的:
--   local-mirai-gikai ベースへの載せ替えに伴い、本番DBのスキーマを
--   supabase/migrations/ の新チェーン（20261124000001〜20261218000010）を
--   ゼロから適用した状態と同一にする。データは保持する。
--
-- このファイルは supabase/migrations/ には置かない（CLI に自動適用させない）。
-- 本番適用は手動で、必ずローカル検証のあとに行う。
--
-- 手順（概要）:
--   1. 本番のバックアップを取得する（Supabase ダッシュボードの Backups / pg_dump）
--   2. 本スクリプトを本番に適用する（1トランザクション。失敗時は全体がロールバック）
--        psql "$PROD_DB_URL" -v ON_ERROR_STOP=1 -f supabase/scripts/20261218_prod_schema_transition.sql
--   3. マイグレーション履歴を新チェーンに付け替える
--        supabase migration list --linked            # 旧97本が applied であることを確認
--        supabase migration repair --linked --status reverted <旧97本のバージョン...>
--        supabase migration repair --linked --status applied  <新10本のバージョン...>
--        supabase migration list --linked            # 新10本のみ applied であることを確認
--
-- 検証方法:
--   旧チェーン97本 + 本スクリプト を適用したDBと、新チェーン10本を適用したDBの
--   public スキーマ（列・制約・索引・トリガー・RLS・コメント・関数本体）が一致することを
--   ローカルのコンテナで確認済み。
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 0. 事前チェック: NOT NULL 化で失敗する孤立データがないこと
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  orphan_meetings integer;
  orphan_opinions integer;
BEGIN
  SELECT count(*) INTO orphan_meetings
  FROM public.community_consultation_meetings WHERE consultation_id IS NULL;
  SELECT count(*) INTO orphan_opinions
  FROM public.community_consultation_opinions WHERE consultation_id IS NULL;
  IF orphan_meetings > 0 OR orphan_opinions > 0 THEN
    RAISE EXCEPTION
      'consultation_id が NULL の行があります（meetings=%, opinions=%）。手動で整理してから再実行してください',
      orphan_meetings, orphan_opinions;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 1. 記者会見: 話者区分を新ベースの値へ変換（mayor→executive, staff→secretariat）
-- -----------------------------------------------------------------------------
ALTER TABLE public.press_conference_turns
  DROP CONSTRAINT press_conference_turns_speaker_check;

UPDATE public.press_conference_turns SET speaker = 'executive' WHERE speaker = 'mayor';
UPDATE public.press_conference_turns SET speaker = 'secretariat' WHERE speaker = 'staff';

ALTER TABLE public.press_conference_turns
  ADD CONSTRAINT press_conference_turns_speaker_check
  CHECK (speaker = ANY (ARRAY['executive'::text, 'reporter'::text, 'secretariat'::text]));

-- -----------------------------------------------------------------------------
-- 2. 国会版（diet_*）由来の名前を council_* に揃える
-- -----------------------------------------------------------------------------
ALTER TABLE public.council_sessions RENAME CONSTRAINT diet_sessions_pkey TO council_sessions_pkey;
ALTER TABLE public.council_sessions RENAME CONSTRAINT diet_sessions_slug_key TO council_sessions_slug_key;
ALTER INDEX public.idx_diet_sessions_slug RENAME TO idx_council_sessions_slug;
ALTER TABLE public.bills RENAME CONSTRAINT bills_diet_session_id_fkey TO bills_council_session_id_fkey;

-- -----------------------------------------------------------------------------
-- 3. 既存テーブルへの列追加・制約変更
-- -----------------------------------------------------------------------------

-- bills
ALTER TABLE public.bills ADD COLUMN discussion_summary text;

-- committees
ALTER TABLE public.committees ADD COLUMN committee_type text NOT NULL DEFAULT 'standing';
ALTER TABLE public.committees
  ADD CONSTRAINT committees_committee_type_check
  CHECK (committee_type = ANY (ARRAY['standing'::text, 'special'::text, 'budget'::text, 'audit'::text, 'management'::text]));
-- 既存行は既定値 standing になるため、予算決算常任委員会だけ区分を正す
UPDATE public.committees SET committee_type = 'budget'
  WHERE name = '予算決算常任委員会';

-- council_sessions
ALTER TABLE public.council_sessions ADD COLUMN schedule_milestones jsonb;

-- press_conference_items / turns / conferences
ALTER TABLE public.press_conference_items ADD COLUMN detail text;
ALTER TABLE public.press_conference_items ADD COLUMN material_url text;

UPDATE public.press_conferences SET created_at = now() WHERE created_at IS NULL;
UPDATE public.press_conferences SET updated_at = created_at WHERE updated_at IS NULL;
UPDATE public.press_conference_items SET created_at = now() WHERE created_at IS NULL;
UPDATE public.press_conference_turns SET created_at = now() WHERE created_at IS NULL;
ALTER TABLE public.press_conferences ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE public.press_conferences ALTER COLUMN updated_at SET NOT NULL;
ALTER TABLE public.press_conference_items ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE public.press_conference_turns ALTER COLUMN created_at SET NOT NULL;

DROP INDEX public.press_conferences_slug_idx; -- slug の UNIQUE 制約の索引と重複
ALTER INDEX public.press_conference_items_press_conference_id_order_index_idx
  RENAME TO press_conference_items_conference_order_idx;
ALTER INDEX public.press_conference_turns_press_conference_item_id_order_index_idx
  RENAME TO press_conference_turns_item_order_idx;

CREATE TRIGGER update_press_conferences_updated_at
  BEFORE UPDATE ON public.press_conferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- community_consultations / meetings / opinions
UPDATE public.community_consultations SET created_at = now() WHERE created_at IS NULL;
UPDATE public.community_consultations SET status = 'published' WHERE status IS NULL;
UPDATE public.community_consultation_opinions SET created_at = now() WHERE created_at IS NULL;
UPDATE public.community_consultation_opinions SET is_cross_department = false WHERE is_cross_department IS NULL;
ALTER TABLE public.community_consultations ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE public.community_consultations ALTER COLUMN status SET NOT NULL;
ALTER TABLE public.community_consultation_meetings ALTER COLUMN consultation_id SET NOT NULL;
ALTER TABLE public.community_consultation_opinions ALTER COLUMN consultation_id SET NOT NULL;
ALTER TABLE public.community_consultation_opinions ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE public.community_consultation_opinions ALTER COLUMN is_cross_department SET NOT NULL;
CREATE INDEX community_consultation_meetings_consultation_id_idx
  ON public.community_consultation_meetings USING btree (consultation_id);
CREATE INDEX community_consultation_opinions_consultation_id_idx
  ON public.community_consultation_opinions USING btree (consultation_id);

-- -----------------------------------------------------------------------------
-- 4. 新規テーブル（議員・議員別賛否・議会報告RSS・委員会会議録）
--    新チェーンを適用したDBから pg_dump で取り出した定義
-- -----------------------------------------------------------------------------
CREATE TABLE public.council_members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    name_kana text,
    aliases text[] DEFAULT '{}'::text[] NOT NULL,
    district text,
    faction_id uuid,
    committees text[] DEFAULT '{}'::text[] NOT NULL,
    term_count integer,
    official_profile_url text,
    external_links jsonb DEFAULT '{}'::jsonb NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.council_members IS '議会議員マスター（features.members 用）';
COMMENT ON COLUMN public.council_members.aliases IS '会議録の名寄せに使う表記ゆれ・旧姓・通称';
COMMENT ON COLUMN public.council_members.external_links IS '公式外部リンク（website/x/instagram/tiktok/youtube/facebook/note/reportRssUrl）';

CREATE TABLE public.bill_member_stances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bill_id uuid NOT NULL,
    member_id uuid NOT NULL,
    stance text NOT NULL,
    comment text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT bill_member_stances_stance_check CHECK ((stance = ANY (ARRAY['for'::text, 'against'::text, 'absent'::text, 'other'::text])))
);

CREATE TABLE public.member_report_feeds (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    member_id uuid NOT NULL,
    source_label text NOT NULL,
    title text NOT NULL,
    url text NOT NULL,
    published_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON TABLE public.member_report_feeds IS '無料RSS（YouTube/note/公式ブログ/Bluesky）から取得した議会報告の見出し・リンクのみを保持';

CREATE TABLE public.committee_meetings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    committee_id uuid,
    committee_name text NOT NULL,
    committee_slug text NOT NULL,
    meeting_date date NOT NULL,
    title text NOT NULL,
    source_id text,
    source_url text,
    summary text,
    speeches jsonb DEFAULT '[]'::jsonb NOT NULL,
    raw_text text DEFAULT ''::text NOT NULL,
    publish_status text DEFAULT 'draft'::text NOT NULL,
    speech_count integer GENERATED ALWAYS AS (
CASE
    WHEN (jsonb_typeof(speeches) = 'array'::text) THEN jsonb_array_length(speeches)
    ELSE 0
END) STORED,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT committee_meetings_publish_status_check CHECK ((publish_status = ANY (ARRAY['draft'::text, 'published'::text])))
);
COMMENT ON COLUMN public.committee_meetings.speech_count IS '発言数（speeches の要素数）。生成列のため直接更新しない';

CREATE TABLE public.committee_meeting_topics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    meeting_id uuid NOT NULL,
    topic_order integer NOT NULL,
    title text NOT NULL,
    summary text,
    discussion_summary text,
    speakers jsonb DEFAULT '[]'::jsonb NOT NULL,
    start_voice_no integer,
    end_voice_no integer,
    bill_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.council_members ADD CONSTRAINT council_members_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.council_members ADD CONSTRAINT council_members_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.bill_member_stances ADD CONSTRAINT bill_member_stances_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.bill_member_stances ADD CONSTRAINT bill_member_stances_bill_id_member_id_key UNIQUE (bill_id, member_id);
ALTER TABLE ONLY public.member_report_feeds ADD CONSTRAINT member_report_feeds_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.member_report_feeds ADD CONSTRAINT member_report_feeds_url_key UNIQUE (url);
ALTER TABLE ONLY public.committee_meetings ADD CONSTRAINT committee_meetings_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.committee_meetings ADD CONSTRAINT committee_meetings_committee_slug_meeting_date_title_key UNIQUE (committee_slug, meeting_date, title);
ALTER TABLE ONLY public.committee_meeting_topics ADD CONSTRAINT committee_meeting_topics_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.committee_meeting_topics ADD CONSTRAINT committee_meeting_topics_meeting_id_topic_order_key UNIQUE (meeting_id, topic_order);

ALTER TABLE ONLY public.council_members
    ADD CONSTRAINT council_members_faction_id_fkey FOREIGN KEY (faction_id) REFERENCES public.factions(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.bill_member_stances
    ADD CONSTRAINT bill_member_stances_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES public.bills(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.bill_member_stances
    ADD CONSTRAINT bill_member_stances_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.council_members(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.member_report_feeds
    ADD CONSTRAINT member_report_feeds_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.council_members(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.committee_meetings
    ADD CONSTRAINT committee_meetings_committee_id_fkey FOREIGN KEY (committee_id) REFERENCES public.committees(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.committee_meeting_topics
    ADD CONSTRAINT committee_meeting_topics_meeting_id_fkey FOREIGN KEY (meeting_id) REFERENCES public.committee_meetings(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.committee_meeting_topics
    ADD CONSTRAINT committee_meeting_topics_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES public.bills(id) ON DELETE SET NULL;

CREATE INDEX council_members_active_sort_idx ON public.council_members USING btree (is_active, sort_order, name_kana);
CREATE INDEX council_members_district_idx ON public.council_members USING btree (district);
CREATE INDEX council_members_faction_id_idx ON public.council_members USING btree (faction_id);
CREATE INDEX bill_member_stances_bill_id_idx ON public.bill_member_stances USING btree (bill_id);
CREATE INDEX bill_member_stances_member_id_idx ON public.bill_member_stances USING btree (member_id);
CREATE INDEX member_report_feeds_member_published_idx ON public.member_report_feeds USING btree (member_id, published_at DESC);
CREATE INDEX committee_meetings_committee_id_idx ON public.committee_meetings USING btree (committee_id);
CREATE INDEX committee_meetings_slug_date_idx ON public.committee_meetings USING btree (committee_slug, meeting_date DESC);
CREATE INDEX committee_meetings_source_id_idx ON public.committee_meetings USING btree (source_id);
CREATE INDEX committee_meetings_speech_count_idx ON public.committee_meetings USING btree (publish_status, speech_count, meeting_date DESC);
CREATE INDEX committee_meeting_topics_bill_id_idx ON public.committee_meeting_topics USING btree (bill_id);
CREATE INDEX committee_meeting_topics_meeting_id_idx ON public.committee_meeting_topics USING btree (meeting_id);

CREATE TRIGGER update_council_members_updated_at BEFORE UPDATE ON public.council_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_bill_member_stances_updated_at BEFORE UPDATE ON public.bill_member_stances FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_member_report_feeds_updated_at BEFORE UPDATE ON public.member_report_feeds FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_committee_meetings_updated_at BEFORE UPDATE ON public.committee_meetings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_committee_meeting_topics_updated_at BEFORE UPDATE ON public.committee_meeting_topics FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.council_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bill_member_stances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_report_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_meeting_topics ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 5. 議員と紐づく既存テーブルの列（council_members 作成後に追加）
-- -----------------------------------------------------------------------------

-- general_questions
ALTER TABLE public.general_questions ADD COLUMN answer_raw_text text;
ALTER TABLE public.general_questions ADD COLUMN member_id uuid
  REFERENCES public.council_members(id) ON DELETE SET NULL;
ALTER TABLE public.general_questions ADD COLUMN question_type text NOT NULL DEFAULT 'general';
ALTER TABLE public.general_questions
  ADD CONSTRAINT general_questions_question_type_check
  CHECK (question_type = ANY (ARRAY['general'::text, 'representative'::text]));
ALTER TABLE public.general_questions ALTER COLUMN session_day SET DEFAULT 1;
-- 同じ日に同じ議員が2回質問するケースを許容する（新ベースに合わせる）
ALTER TABLE public.general_questions
  DROP CONSTRAINT general_questions_council_session_id_session_day_questioner_key;
ALTER TABLE public.general_questions
  RENAME CONSTRAINT general_questions_council_session_id_session_day_order_key
  TO general_questions_council_session_id_session_day_question_o_key;
DROP INDEX public.general_questions_council_session_id_idx; -- 下の複合索引で代替
CREATE INDEX general_questions_session_order_idx
  ON public.general_questions USING btree (council_session_id, session_day, question_order);
CREATE INDEX general_questions_member_id_idx
  ON public.general_questions USING btree (member_id);
CREATE TRIGGER update_general_questions_updated_at
  BEFORE UPDATE ON public.general_questions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- bill_discussions（安芸高田の質疑ペア形式を維持し、議員紐付けと更新日時を追加）
ALTER TABLE public.bill_discussions ADD COLUMN member_id uuid
  REFERENCES public.council_members(id) ON DELETE SET NULL;
ALTER TABLE public.bill_discussions ADD COLUMN updated_at timestamp with time zone NOT NULL DEFAULT now();
CREATE INDEX bill_discussions_member_id_idx ON public.bill_discussions USING btree (member_id);
CREATE TRIGGER update_bill_discussions_updated_at
  BEFORE UPDATE ON public.bill_discussions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- -----------------------------------------------------------------------------
-- 6. 関数本体を新ベースの定義に揃える（処理内容は同じ。書式と is_admin の search_path のみ差分）
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bulk_publish_reports(p_config_id uuid, p_max_moderation_score integer, p_min_content_richness integer) RETURNS bigint
    LANGUAGE sql
    AS $$
  WITH updated AS (
    UPDATE interview_report r
    SET is_public_by_admin = true
    FROM interview_sessions s
    WHERE s.id = r.interview_session_id
      AND s.interview_config_id = p_config_id
      AND r.is_public_by_user = true
      AND r.is_public_by_admin = false
      AND r.moderation_score IS NOT NULL
      AND r.moderation_score <= p_max_moderation_score
      AND r.total_content_richness IS NOT NULL
      AND r.total_content_richness >= p_min_content_richness
    RETURNING r.id
  )
  SELECT count(*) FROM updated;
$$;

CREATE OR REPLACE FUNCTION public.count_bulk_publish_targets(p_config_id uuid, p_max_moderation_score integer, p_min_content_richness integer) RETURNS bigint
    LANGUAGE sql STABLE
    AS $$
  SELECT count(*)
  FROM interview_report r
  JOIN interview_sessions s ON s.id = r.interview_session_id
  WHERE s.interview_config_id = p_config_id
    AND r.is_public_by_user = true
    AND r.is_public_by_admin = false
    AND r.moderation_score IS NOT NULL
    AND r.moderation_score <= p_max_moderation_score
    AND r.total_content_richness IS NOT NULL
    AND r.total_content_richness >= p_min_content_richness;
$$;

CREATE OR REPLACE FUNCTION public.count_reactions_by_report_ids(report_ids uuid[]) RETURNS TABLE(interview_report_id uuid, reaction_type text, cnt bigint)
    LANGUAGE sql STABLE
    AS $$
  SELECT
    r.interview_report_id,
    r.reaction_type,
    count(*) AS cnt
  FROM report_reactions r
  WHERE r.interview_report_id = ANY(report_ids)
  GROUP BY r.interview_report_id, r.reaction_type;
$$;

CREATE OR REPLACE FUNCTION public.count_sessions_by_config_ids(p_config_ids uuid[]) RETURNS TABLE(interview_config_id uuid, session_count bigint)
    LANGUAGE sql STABLE
    AS $$
  SELECT
    s.interview_config_id,
    count(s.id) AS session_count
  FROM interview_sessions s
  WHERE s.interview_config_id = ANY(p_config_ids)
  GROUP BY s.interview_config_id;
$$;

CREATE OR REPLACE FUNCTION public.get_interview_statistics(p_config_id uuid) RETURNS TABLE(total_sessions bigint, completed_sessions bigint, avg_rating numeric, stance_for_count bigint, stance_against_count bigint, stance_neutral_count bigint, avg_total_content_richness numeric, role_subject_expert_count bigint, role_work_related_count bigint, role_daily_life_affected_count bigint, role_general_citizen_count bigint, avg_message_count numeric, median_duration_seconds numeric, public_by_user_count bigint, feedback_irrelevant_questions bigint, feedback_not_aligned bigint, feedback_misunderstood bigint, feedback_too_many_questions bigint, feedback_other bigint, total_cost_usd numeric, avg_cost_usd numeric)
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
  RETURN QUERY
  SELECT
    count(s.id) AS total_sessions,
    count(s.completed_at) AS completed_sessions,
    round(avg(s.rating)::numeric, 2) AS avg_rating,
    count(CASE WHEN r.stance = 'for' THEN 1 END) AS stance_for_count,
    count(CASE WHEN r.stance = 'against' THEN 1 END) AS stance_against_count,
    count(CASE WHEN r.stance = 'neutral' THEN 1 END) AS stance_neutral_count,
    round(avg(r.total_content_richness)::numeric, 1) AS avg_total_content_richness,
    count(CASE WHEN r.role = 'subject_expert' THEN 1 END) AS role_subject_expert_count,
    count(CASE WHEN r.role = 'work_related' THEN 1 END) AS role_work_related_count,
    count(CASE WHEN r.role = 'daily_life_affected' THEN 1 END) AS role_daily_life_affected_count,
    count(CASE WHEN r.role = 'general_citizen' THEN 1 END) AS role_general_citizen_count,
    round(avg(coalesce(mc.message_count, 0))::numeric, 1) AS avg_message_count,
    round(
      (SELECT percentile_cont(0.5) WITHIN GROUP (
        ORDER BY extract(epoch FROM (sub.completed_at - sub.started_at))
      )
      FROM interview_sessions sub
      WHERE sub.interview_config_id = p_config_id
        AND sub.completed_at IS NOT NULL
      )::numeric, 0
    ) AS median_duration_seconds,
    count(CASE WHEN r.is_public_by_user = true THEN 1 END) AS public_by_user_count,
    coalesce(max(fc.feedback_irrelevant_questions), 0) AS feedback_irrelevant_questions,
    coalesce(max(fc.feedback_not_aligned), 0) AS feedback_not_aligned,
    coalesce(max(fc.feedback_misunderstood), 0) AS feedback_misunderstood,
    coalesce(max(fc.feedback_too_many_questions), 0) AS feedback_too_many_questions,
    coalesce(max(fc.feedback_other), 0) AS feedback_other,
    coalesce(max(cc.total_cost), 0)::numeric AS total_cost_usd,
    CASE
      WHEN count(s.id) > 0 THEN round(coalesce(max(cc.total_cost), 0)::numeric / count(s.id), 6)
      ELSE 0::numeric
    END AS avg_cost_usd
  FROM interview_sessions s
  LEFT JOIN interview_report r ON r.interview_session_id = s.id
  LEFT JOIN (
    SELECT im.interview_session_id, count(*) AS message_count
    FROM interview_messages im
    GROUP BY im.interview_session_id
  ) mc ON mc.interview_session_id = s.id
  LEFT JOIN (
    SELECT
      count(*) FILTER (WHERE f.tag = 'irrelevant_questions') AS feedback_irrelevant_questions,
      count(*) FILTER (WHERE f.tag = 'not_aligned') AS feedback_not_aligned,
      count(*) FILTER (WHERE f.tag = 'misunderstood') AS feedback_misunderstood,
      count(*) FILTER (WHERE f.tag = 'too_many_questions') AS feedback_too_many_questions,
      count(*) FILTER (WHERE f.tag = 'other') AS feedback_other
    FROM interview_rating_feedbacks f
    JOIN interview_sessions fs ON fs.id = f.interview_session_id
    WHERE fs.interview_config_id = p_config_id
  ) fc ON true
  LEFT JOIN (
    SELECT sum(c.cost_usd) AS total_cost
    FROM chat_usage_events c
    JOIN interview_sessions cs ON cs.id::text = c.session_id
    WHERE cs.interview_config_id = p_config_id
  ) cc ON true
  WHERE s.interview_config_id = p_config_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  RETURN (
    EXISTS (
      SELECT 1
      FROM auth.users
      WHERE id = auth.uid()
        AND raw_app_meta_data->>'roles' LIKE '%admin%'
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.sum_chat_usage_cost(from_iso timestamp with time zone, to_iso timestamp with time zone) RETURNS numeric
    LANGUAGE sql STABLE
    AS $$
  SELECT coalesce(sum(cost_usd), 0)
  FROM public.chat_usage_events
  WHERE occurred_at >= from_iso
    AND occurred_at < to_iso;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 7. コメント（国会版の説明文を地方議会向けに更新）
-- -----------------------------------------------------------------------------
COMMENT ON TABLE public.bill_discussions IS '議案に対する本会議での質疑（議員ごとに質問要約・答弁要約を1行にまとめた質疑ペア形式）';
COMMENT ON COLUMN public.bills.council_session_id IS '紐付けられた会期ID';
COMMENT ON COLUMN public.bills.discussion_summary IS '議案に関する本会議・委員会での主な議論・質疑の要約（議案詳細に常時表示）';
COMMENT ON COLUMN public.bills.publish_status IS 'Publication status: draft (private), coming_soon, or published (public)';
COMMENT ON COLUMN public.committees.committee_type IS '委員会の区分（常任・特別・予算・決算・議会運営）';
COMMENT ON COLUMN public.council_sessions.council_url IS '議会公式サイトの会期・議案情報ページURL';
COMMENT ON COLUMN public.council_sessions.slug IS 'URL用のスラッグ（例: r8-03, 2026-06）';
COMMENT ON COLUMN public.council_sessions.schedule_milestones IS '会期の節目（代表質問・一般質問・常任委員会の期間と議案採決日）。未取得は null';
COMMENT ON COLUMN public.press_conference_items.resource_urls IS 'ラベル付きの複数資料リンク [{label, url}]。あれば material_url より優先して表示する';

COMMIT;
