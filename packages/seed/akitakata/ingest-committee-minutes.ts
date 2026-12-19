/**
 * ingest-committee-minutes.ts
 *
 * generate-committee-minutes.ts が作った <id>.json を committee_meetings /
 * committee_meeting_topics に取り込む。同じ（委員会・開催日・タイトル）の会議は
 * 上書きし、議題は入れ替える。委員会マスター（committees）に無い委員会は作成する。
 *
 * 使い方（packages/seed で実行。既定はローカルDB）:
 *   tsx --env-file=../../.env akitakata/ingest-committee-minutes.ts <作業フォルダ> [--dry-run] [id ...]
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { isProceduralSpeech } from "@mirai-gikai/shared/transcript/committee-minutes";
import { normalizeTranscriptText } from "@mirai-gikai/shared/transcript/unwrap";
import { createAdminClient } from "../shared/helper";
import {
  COMMITTEE_MINUTES_R8,
  type CommitteeMinutesSpec,
} from "./committee-minutes-r8-data";
import type { GeneratedMeeting } from "./committee-minutes-types";

type SupabaseClient = ReturnType<typeof createAdminClient>;

async function ensureCommittee(
  supabase: SupabaseClient,
  spec: CommitteeMinutesSpec,
  isDryRun: boolean
): Promise<string | null> {
  const { data: existing, error } = await supabase
    .from("committees")
    .select("id")
    .eq("name", spec.committeeName)
    .maybeSingle();
  if (error) throw error;
  if (existing) return existing.id;
  if (isDryRun) {
    console.log(`  [dry-run] 委員会を作成: ${spec.committeeName}`);
    return null;
  }
  const { data, error: insertError } = await supabase
    .from("committees")
    .insert({ name: spec.committeeName, committee_type: spec.committeeType })
    .select("id")
    .single();
  if (insertError) throw insertError;
  console.log(`  委員会を作成しました: ${spec.committeeName}`);
  return data.id;
}

async function ingest(
  supabase: SupabaseClient,
  spec: CommitteeMinutesSpec,
  workDir: string,
  isDryRun: boolean
) {
  const filePath = path.join(workDir, `${spec.id}.json`);
  if (!fs.existsSync(filePath)) {
    console.warn(`⏭️  生成物がありません: ${filePath}`);
    return;
  }
  const meeting = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  ) as GeneratedMeeting;
  const missingSimple = meeting.speeches.filter((s) => !s.simpleText).length;
  console.log(
    `\n🏛️  ${spec.title}: 発言 ${meeting.speeches.length} 件 / 議題 ${meeting.topics.length} 件`
  );
  if (missingSimple > 0) {
    console.warn(
      `  ⚠️  やさしい表現が未生成の発言が ${missingSimple} 件あります（公開ページには出ません）`
    );
  }

  const committeeId = await ensureCommittee(supabase, spec, isDryRun);
  const row = {
    committee_id: committeeId,
    committee_name: spec.committeeName,
    committee_slug: spec.committeeSlug,
    meeting_date: spec.meetingDate,
    title: spec.title,
    source_url: spec.sourceUrl,
    summary: meeting.summary,
    speeches: meeting.speeches.map((s) => ({
      voiceNo: s.voiceNo,
      speakerLabel: s.speakerLabel,
      speakerType: s.speakerType,
      text: s.text,
      // 議事進行だけの発言は simpleText を持たせず、公開ページに出さない
      simpleText: isProceduralSpeech(s) ? undefined : s.simpleText || undefined,
    })),
    raw_text: normalizeTranscriptText(meeting.rawText),
    // 議題の入れ替えが終わるまでは下書きにしておき、途中で失敗しても半端な状態を公開しない
    publish_status: "draft",
  };

  if (isDryRun) {
    console.log("  [dry-run] 取り込みは行いません");
    return;
  }

  const { data: saved, error } = await supabase
    .from("committee_meetings")
    .upsert(row, { onConflict: "committee_slug,meeting_date,title" })
    .select("id")
    .single();
  if (error) throw error;

  const { error: deleteError } = await supabase
    .from("committee_meeting_topics")
    .delete()
    .eq("meeting_id", saved.id);
  if (deleteError) throw deleteError;

  if (meeting.topics.length > 0) {
    const { error: topicError } = await supabase
      .from("committee_meeting_topics")
      .insert(
        meeting.topics.map((t, i) => ({
          meeting_id: saved.id,
          topic_order: i + 1,
          title: t.title,
          summary: t.summary,
          discussion_summary: t.discussion_summary,
          speakers: t.speakers.map((label) => ({ label })),
          start_voice_no: t.start_voice_no,
          end_voice_no: t.end_voice_no,
        }))
      );
    if (topicError) throw topicError;
  }

  const { error: publishError } = await supabase
    .from("committee_meetings")
    .update({ publish_status: "published" })
    .eq("id", saved.id);
  if (publishError) throw publishError;
  console.log("  ✅ 取り込みました");
}

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes("--dry-run");
  const [workDir, ...ids] = args.filter((a) => a !== "--dry-run");
  if (!workDir) {
    console.error(
      "使い方: tsx --env-file=../../.env akitakata/ingest-committee-minutes.ts <作業フォルダ> [--dry-run] [id ...]"
    );
    process.exit(1);
  }
  const targets =
    ids.length > 0
      ? COMMITTEE_MINUTES_R8.filter((s) => ids.includes(s.id))
      : COMMITTEE_MINUTES_R8;
  const supabase = createAdminClient();
  for (const spec of targets) {
    await ingest(supabase, spec, workDir, isDryRun);
  }
}

main().catch((e) => {
  console.error("❌", e instanceof Error ? e.message : e);
  console.error(
    "   途中で止まった会議は下書きのまま残ります。同じコマンドを再実行してください。"
  );
  process.exit(1);
});
