-- =============================================================================
-- Migration: 議案詳細の議論・質疑セクション基盤（PR 2/4）
-- =============================================================================
-- - bills.discussion_summary: 議案に関する委員会・本会議での主な議論の要約
-- - bill_discussions: 議案に紐づく質疑・議論のやり取り（チャット／タイムライン表示対応）
-- =============================================================================

-- 1. bills.discussion_summary
ALTER TABLE bills
  ADD COLUMN IF NOT EXISTS discussion_summary TEXT;

COMMENT ON COLUMN bills.discussion_summary IS '議案に関する本会議・委員会での主な議論・質疑の要約（議案詳細に常時表示）';

-- 2. bill_discussions
CREATE TABLE IF NOT EXISTS bill_discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  session_label TEXT NOT NULL,
  meeting_date DATE,
  speaker_name TEXT NOT NULL,
  speaker_role TEXT NOT NULL DEFAULT 'member'
    CHECK (speaker_role IN ('member', 'executive', 'chair', 'other')),
  faction_name TEXT,
  member_id UUID REFERENCES council_members(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE bill_discussions IS '議案に関する本会議・委員会での具体的な質疑・答弁ログ';
COMMENT ON COLUMN bill_discussions.session_label IS '会議名ラベル（例: 総務委員会（2026年3月12日）、本会議 質疑）';
COMMENT ON COLUMN bill_discussions.speaker_role IS '発言者区分: member(議員), executive(行政/理事者), chair(委員長/議長), other(その他)';

CREATE INDEX IF NOT EXISTS idx_bill_discussions_bill_sort
  ON bill_discussions (bill_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_bill_discussions_member_id
  ON bill_discussions (member_id);

DROP TRIGGER IF EXISTS update_bill_discussions_updated_at ON bill_discussions;
CREATE TRIGGER update_bill_discussions_updated_at
  BEFORE UPDATE ON bill_discussions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE bill_discussions ENABLE ROW LEVEL SECURITY;
