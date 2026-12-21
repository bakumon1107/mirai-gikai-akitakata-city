/**
 * 委員会会議録（pdftotext -layout で抽出したテキスト）を発言単位に分割する。
 *
 * 想定する本文の形（安芸高田市議会の会議録）:
 *   ○南 澤 委 員 長     定刻となりました。ただいまの出席委員は8名です。
 *                ……（字下げした続きの行）
 *   ○森竹商工観光課長      本案は、……
 *
 * - 話者マーク（○◯〇）から2文字以上の空白までを発言者ラベルとする
 * - ページ見出し（【速報版】）・ページ番号・区切り線（～～○～～）・開閉会の時刻行は除く
 * - 1つ目の話者行より前（議事日程・出席者名簿）は発言に含めない
 */
import { SPEAKER_MARK_RE, unwrapTranscriptLines } from "./unwrap-transcript";

export type CommitteeSpeakerType = "chairperson" | "member" | "executive";

export type ParsedCommitteeSpeech = {
  voiceNo: number;
  speakerLabel: string;
  speakerType: CommitteeSpeakerType;
  text: string;
};

// 本文から取り除く行（ページ見出し・ページ番号・区切り線・開閉会や休憩の時刻）。
// 時刻は「午後 ３時０５分 再開」のような行全体だけに絞り、本文の「午後３時から…」は残す
const NOISE_LINE_RE =
  /^(?:【[^】]*版】|[0-9０-９]+|～+[○◯〇]?～+|午[\s　]*[前後][\s　]*[0-9０-９]+[\s　]*時[\s　]*[0-9０-９]+[\s　]*分[\s　]*(?:開会|閉会|休憩|再開|散会))$/;

// "南 澤 委 員 長" のように1文字ずつ空いた氏名・役職を詰める
function compactLabel(label: string): string {
  return label.replace(/[\s　]+/g, "");
}

// 話者名だけで決める分類。副委員長はいったん chairperson にし、
// 委員長が出席している会議では parseCommitteeMinutes が member に直す
export function classifyCommitteeSpeaker(label: string): CommitteeSpeakerType {
  if (/委員長$/.test(label)) return "chairperson";
  if (/委員$/.test(label)) return "member";
  return "executive";
}

// 委員長の発言のうち、採決の結果として残すもの（「原案のとおり可決すべきものと決しました」など）
// 「不採択とすべきもの」「認定することに決しました」のような言い方も含める（不認定・不採択は部分一致で拾う）
const VOTE_RESULT_RE = /(可決|否決|認定|採択|承認)(と?すべきもの|することに)/;

/**
 * 公開ページに出さない議事進行だけの発言か。
 * 委員長の指名・「答弁を求めます」・休憩や再開の宣言などは中身が無いので除き、
 * 採決の結果を述べた発言だけ残す。委員・執行部の発言は短くても答えなので残す。
 */
export function isProceduralSpeech(speech: {
  speakerType: CommitteeSpeakerType;
  text: string;
}): boolean {
  return (
    speech.speakerType === "chairperson" && !VOTE_RESULT_RE.test(speech.text)
  );
}

export function parseCommitteeMinutes(
  rawText: string
): ParsedCommitteeSpeech[] {
  const lines = rawText
    .replace(/\f/g, "\n")
    .split("\n")
    .filter((line) => !NOISE_LINE_RE.test(line.trim()));

  const firstSpeaker = lines.findIndex((line) =>
    SPEAKER_MARK_RE.test(line.trim())
  );
  if (firstSpeaker === -1) return [];

  const speeches: ParsedCommitteeSpeech[] = [];
  for (const paragraph of unwrapTranscriptLines(
    lines.slice(firstSpeaker).join("\n")
  )) {
    if (SPEAKER_MARK_RE.test(paragraph)) {
      const body = paragraph.replace(SPEAKER_MARK_RE, "");
      const match = body.match(/^(.+?)[\s　]{2,}([\s\S]*)$/);
      const speakerLabel = compactLabel(match ? match[1] : body);
      // 話者名の取れない行は発言として数えない（発言番号を連番に保つ）
      if (speakerLabel.length === 0) continue;
      speeches.push({
        voiceNo: speeches.length + 1,
        speakerLabel,
        speakerType: classifyCommitteeSpeaker(speakerLabel),
        text: (match ? match[2] : "").trim(),
      });
      continue;
    }
    const current = speeches[speeches.length - 1];
    if (current) {
      current.text = current.text ? `${current.text}\n${paragraph}` : paragraph;
    }
  }

  return reclassifyViceChair(speeches);
}

/**
 * 委員長が出席して議事を進めている会議では、副委員長は委員として質疑するので member に直す。
 * 委員長の発言が無い（欠席で副委員長が進行した）会議だけ、副委員長を chairperson のままにする。
 * ※ 委員長が途中で席を外して副委員長が進行した場面までは見分けない
 */
function reclassifyViceChair(
  speeches: ParsedCommitteeSpeech[]
): ParsedCommitteeSpeech[] {
  const chairPresent = speeches.some(
    (s) => s.speakerType === "chairperson" && !isViceChair(s.speakerLabel)
  );
  if (!chairPresent) return speeches;
  return speeches.map((s) =>
    isViceChair(s.speakerLabel) ? { ...s, speakerType: "member" } : s
  );
}

function isViceChair(label: string): boolean {
  return /副委員長$/.test(label);
}

/**
 * 議事日程の「議題」部分（"２、議 題" から次の "３、" まで）を取り出す。見つからなければ空文字。
 */
export function extractAgenda(rawText: string): string {
  const lines = rawText.split("\n");
  const start = lines.findIndex((line) => /^\s*[0-9０-９]+、\s*議\s*題/.test(line));
  if (start === -1) return "";
  const end = lines.findIndex(
    (line, i) => i > start && /^\s*[0-9０-９]+、/.test(line)
  );
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n");
}
