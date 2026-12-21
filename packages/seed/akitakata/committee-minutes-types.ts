import type { ParsedCommitteeSpeech } from "@mirai-gikai/shared/transcript/committee-minutes";

/** generate-committee-minutes.ts が書き出し、ingest-committee-minutes.ts が読む生成物の形 */
export type GeneratedTopic = {
  title: string;
  summary: string;
  discussion_summary: string | null;
  start_voice_no: number;
  end_voice_no: number;
  speakers: string[];
};

export type GeneratedSpeech = ParsedCommitteeSpeech & { simpleText: string };

export type GeneratedMeeting = {
  id: string;
  summary: string;
  topics: GeneratedTopic[];
  speeches: GeneratedSpeech[];
  rawText: string;
};
