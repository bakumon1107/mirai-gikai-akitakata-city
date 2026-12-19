/**
 * generate-committee-minutes.ts
 *
 * 委員会会議録PDFから、委員会議事録ページ用のJSONを作る（DBには書かない）。
 *   1. pdftotext で本文を抜き出し、発言単位に分割する
 *   2. claude CLI で「会議全体の要約」と「議題ごとの要約・発言範囲」を作る
 *   3. claude CLI で各発言を「やさしい表現」（simpleText）に直す
 *      ※ 公開ページは simpleText のある発言だけを表示する
 *   4. claude CLI で議題ごとの「主なやり取り」（問と答のペア）を作り、
 *      discussion_summary に入れる
 *
 * 生成物は作業フォルダに <id>.json として保存する。内容を確認してから
 * ingest-committee-minutes.ts で取り込むこと（AI生成物はローカルで確認してから投入する）。
 * 途中で止まっても、保存済みの段階は再実行時に読み込んで続きから進める。
 *
 * 使い方（packages/seed で実行）:
 *   tsx akitakata/generate-committee-minutes.ts <作業フォルダ> [id ...]
 *   作業フォルダには committee-minutes-r8-data.ts の pdfFile を置いておく。
 */
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  extractAgenda,
  isProceduralSpeech,
  type ParsedCommitteeSpeech,
  parseCommitteeMinutes,
} from "@mirai-gikai/shared/transcript/committee-minutes";
import {
  type DiscussionExchange,
  formatDiscussionExchanges,
} from "@mirai-gikai/shared/transcript/discussion-exchanges";
import {
  COMMITTEE_MINUTES_R8,
  type CommitteeMinutesSpec,
} from "./committee-minutes-r8-data";
import type {
  GeneratedMeeting,
  GeneratedSpeech,
  GeneratedTopic,
} from "./committee-minutes-types";

/** これより短い発言（指名・「異議なし」など）は原文のまま simpleText にする */
const SHORT_SPEECH_CHARS = 40;
/** やさしい表現への書き換えを1回に頼む原文の文字数の目安 */
const SIMPLE_BATCH_CHARS = 9000;


function callClaude(prompt: string): unknown {
  const raw = execFileSync("claude", ["-p", "--output-format", "text"], {
    input: prompt,
    encoding: "utf-8",
    timeout: 900_000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const fenced = raw.match(/```json\s*([\s\S]*?)\s*```/);
  const bare = raw.match(/[[{][\s\S]*[\]}]/);
  const jsonStr = fenced?.[1] ?? bare?.[0];
  if (!jsonStr) throw new Error("応答からJSONを取り出せませんでした");
  return JSON.parse(jsonStr);
}

function formatSpeeches(speeches: ParsedCommitteeSpeech[]): string {
  return speeches
    .map((s) => `[${s.voiceNo}] ${s.speakerLabel}：${s.text}`)
    .join("\n");
}

function buildStructurePrompt(
  spec: CommitteeMinutesSpec,
  agenda: string,
  speeches: ParsedCommitteeSpeech[]
): string {
  return `安芸高田市議会「${spec.committeeName}」（${spec.meetingDate}）の会議録です。
市民向けの議事録ページに載せる要約を、JSONのみで作成してください。

## 制約
- 会議録に書かれている事実だけを書く。数値・固有名詞・議案番号は原文どおり。推測で補わない
- 評価・意見（「良い」「問題だ」など）を書き加えない。誰が何を問い、何と答えたかを書く
- 議題は会議次第の「議題」の項目ごとに1つ。発言範囲は [番号] で示した発言番号で、議題の説明開始から次の議題に移る直前まで
- speakers は、その議題で質疑・発言した委員と答弁者の表記（例: 「熊高委員」「森竹商工観光課長」）。委員長の議事進行だけの場合は含めない
- discussion_summary は質疑の要点（誰が何を尋ね、執行部がどう答えたか）。質疑がなかった議題は null
- 採決があった議案は結果（全会一致で可決すべきもの と決定 など）を summary に含める

## 出力形式
{
  "summary": "会議全体の要約（2〜3文）",
  "topics": [
    {
      "title": "議題名（例: 議案第40号 附属機関設置条例の一部改正）",
      "summary": "議題の内容と結果（1〜2文）",
      "discussion_summary": "質疑の要点（2〜4文）または null",
      "start_voice_no": 3,
      "end_voice_no": 20,
      "speakers": ["熊高委員", "森竹商工観光課長"]
    }
  ]
}

## 会議次第（議題）
${agenda}

## 発言（[発言番号] 発言者：本文）
${formatSpeeches(speeches)}`;
}

function buildSimplifyPrompt(
  spec: CommitteeMinutesSpec,
  speeches: ParsedCommitteeSpeech[]
): string {
  return `安芸高田市議会「${spec.committeeName}」の会議録の各発言を、議会になじみのない市民（中学生）が読んでも「この人は何を言ったのか」がすぐわかる、わかりやすい言葉に書き直してください。原文の言い回しを整えるだけの書き換えは不可です。JSONのみで出力してください。

## 書き方
- 発言の要点だけを残し、短くまとめる。長さの目安は原文の3〜5割、長い説明でも5文程度まで
- 前置き・お礼・あいさつ・同じことの繰り返し・言いよどみ・資料のページ指示（「○ページを御覧ください」）・「〜と思うんですが」などのぼかしは削る
- 行政・議会の用語は日常の言葉に言い換える。言い換えると制度名がわからなくなるものは、短い説明のあとに括弧で残す（例: 「回収できずにあきらめた税金など（不納欠損）」「計画どおりに進んでいるかの目安（成果指標）」）
- 質問は「〜について聞きました」ではなく「〜はどうなっていますか」のように問いの形で、答弁は結論を先に書く
- 「です・ます」調で、1文は短く（40字程度まで）
- 主語は原文から明らかな範囲で補ってよい（「市では」「この事業は」など）

## 守ること
- 原文に書かれていない事実・数値・評価を足さない。発言者の意図を推測で補わない
- 残す数値・固有名詞・議案番号・日付は原文どおり。細かい数値は要点に必要なものだけ残す
- 委員長の議事進行（指名・「ほかにありませんか」など）は1文で簡潔に
- 入力のすべての発言番号について出力する

## 例（形式の参考。内容・数値はこの例から持ち込まない）
原文: ただいまの御質問でございますが、本事業につきましては、えー、当初予算の段階で見込んでおりました件数に対しまして、実績といたしましては若干下回ったということでございまして、これにつきましては周知の不足もあったのではないかというふうに考えておりますので、来年度以降、広報紙等を活用しながら周知に努めてまいりたいと考えております。
書き直し: 利用は予定より少し下回りました。知らせ方が足りなかったと考えています。来年度からは広報紙などで知らせていきます。

## 出力形式
{ "items": [ { "voiceNo": 4, "simpleText": "…" } ] }

## 発言（[発言番号] 発言者：本文）
${formatSpeeches(speeches)}`;
}

/** 発言の多い議題（決算の総括など）は、載せるやり取りの上限を増やす */
function maxExchanges(speechCount: number): number {
  return speechCount >= 150 ? 12 : 6;
}

function buildExchangesPrompt(
  spec: CommitteeMinutesSpec,
  topic: GeneratedTopic,
  speeches: { voiceNo: number; speakerLabel: string; simpleText: string }[]
): string {
  const max = maxExchanges(speeches.length);
  return `安芸高田市議会「${spec.committeeName}」の議題「${topic.title}」の質疑から、市民向けページに載せる「主なやり取り」を、委員の質問と執行部の答弁のペアでまとめてください。JSONのみで出力してください。

## 書き方
- 1組＝委員の1つの論点の質問と、それへの答弁。同じ論点の再質問・追加の答弁は1組にまとめる
- 多くても${max}組。市民の暮らしに関わる論点、金額・件数など具体的な答えが出た論点を優先する
- question は問いの形（「〜はどうなっていますか」）、answer は結論を先に。それぞれ1〜2文・60字程度まで
- 「です・ます」調。行政用語は日常の言葉にする（必要なら括弧で用語を残す）
- asker / answerer は発言者の表記をそのまま使う（例: 「熊高委員」「稲田農林水産課長」）。複数が答えた場合は主に答えた1人
- 委員が意見を述べただけで答弁がない発言、委員長の議事進行は入れない

## 守ること
- 発言に書かれていない事実・数値・評価を足さない。数値・固有名詞は発言どおり
- 該当するやり取りがなければ { "exchanges": [] }

## 出力形式
{ "exchanges": [ { "asker": "…委員", "question": "…", "answerer": "…課長", "answer": "…" } ] }

## 議題の概要
${topic.summary}

## 発言（[発言番号] 発言者：わかりやすく直した本文）
${speeches.map((s) => `[${s.voiceNo}] ${s.speakerLabel}：${s.simpleText}`).join("\n")}`;
}

/** 保存形式（1行1発言）を崩さないよう改行を除く */
function toOneLine(s: string): string {
  return s.replace(/\s*\n\s*/g, "").trim();
}

function toExchanges(parsed: unknown): DiscussionExchange[] {
  const items = (parsed as { exchanges?: unknown })?.exchanges;
  if (!Array.isArray(items)) throw new Error("exchanges がありません");
  return items.flatMap((item) => {
    const { asker, question, answerer, answer } = item as Record<
      string,
      unknown
    >;
    if (
      typeof asker !== "string" ||
      typeof question !== "string" ||
      typeof answerer !== "string" ||
      typeof answer !== "string"
    ) {
      return [];
    }
    const exchange = {
      asker: toOneLine(asker),
      question: toOneLine(question),
      answerer: toOneLine(answerer),
      answer: toOneLine(answer),
    };
    // 空の項目があると保存形式が解析できず、議題全体が段落表示に戻るので捨てる
    return Object.values(exchange).some((v) => v.length === 0)
      ? []
      : [exchange];
  });
}

function toGeneratedTopics(parsed: unknown): {
  summary: string;
  topics: GeneratedTopic[];
} {
  const obj = parsed as { summary?: unknown; topics?: unknown };
  if (typeof obj?.summary !== "string" || !Array.isArray(obj.topics)) {
    throw new Error("summary / topics の形が不正です");
  }
  const topics = obj.topics.map((t, i) => {
    const topic = t as Record<string, unknown>;
    if (
      typeof topic.title !== "string" ||
      typeof topic.summary !== "string" ||
      typeof topic.start_voice_no !== "number" ||
      typeof topic.end_voice_no !== "number"
    ) {
      throw new Error(`topics[${i}] の形が不正です`);
    }
    return {
      title: topic.title,
      summary: topic.summary,
      discussion_summary:
        typeof topic.discussion_summary === "string"
          ? topic.discussion_summary
          : null,
      start_voice_no: topic.start_voice_no,
      end_voice_no: topic.end_voice_no,
      speakers: Array.isArray(topic.speakers)
        ? topic.speakers.filter((s): s is string => typeof s === "string")
        : [],
    };
  });
  return { summary: obj.summary, topics };
}

function toSimpleTextMap(parsed: unknown): Map<number, string> {
  const items = (parsed as { items?: unknown })?.items;
  if (!Array.isArray(items)) throw new Error("items がありません");
  const map = new Map<number, string>();
  for (const item of items) {
    const { voiceNo, simpleText } = item as Record<string, unknown>;
    if (typeof voiceNo === "number" && typeof simpleText === "string") {
      map.set(voiceNo, simpleText.trim());
    }
  }
  return map;
}

function batchSpeeches(
  speeches: ParsedCommitteeSpeech[]
): ParsedCommitteeSpeech[][] {
  const batches: ParsedCommitteeSpeech[][] = [];
  let current: ParsedCommitteeSpeech[] = [];
  let size = 0;
  for (const speech of speeches) {
    if (current.length > 0 && size + speech.text.length > SIMPLE_BATCH_CHARS) {
      batches.push(current);
      current = [];
      size = 0;
    }
    current.push(speech);
    size += speech.text.length;
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

function readJson<T>(filePath: string): T | null {
  return fs.existsSync(filePath)
    ? (JSON.parse(fs.readFileSync(filePath, "utf-8")) as T)
    : null;
}

/**
 * 途中で書き込みに失敗しても、前回までの正常なファイル（再開用のキャッシュ）を壊さないよう、
 * 同じフォルダの一時ファイルに書いてから置き換える。
 */
function writeJson(filePath: string, value: unknown): void {
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmpPath, `${JSON.stringify(value, null, 2)}\n`);
    fs.renameSync(tmpPath, filePath);
  } catch (e) {
    fs.rmSync(tmpPath, { force: true });
    throw e;
  }
}

/**
 * 段階3: 議題ごとの「主なやり取り」（問と答のペア）。
 * 議題の順番（添字）をキーに保存し、途中から再開できるようにする。
 * 議題の分け方（structure.json）を作り直したら、このキャッシュも消すこと。
 */
function generateTopicExchanges(
  spec: CommitteeMinutesSpec,
  topics: GeneratedTopic[],
  speeches: GeneratedSpeech[],
  workDir: string
): Record<string, DiscussionExchange[]> {
  const exchangesPath = path.join(workDir, `${spec.id}.exchanges-v1.json`);
  const exchanges =
    readJson<Record<string, DiscussionExchange[]>>(exchangesPath) ?? {};
  for (const [i, topic] of topics.entries()) {
    // 質疑がなかった議題（discussion_summary が null）は作らない
    if (topic.discussion_summary == null || exchanges[i] !== undefined) {
      continue;
    }
    const inRange = speeches.filter(
      (s) =>
        s.voiceNo >= topic.start_voice_no &&
        s.voiceNo <= topic.end_voice_no &&
        s.simpleText.length > 0
    );
    if (inRange.length === 0) continue;
    console.log(`  主なやり取りを生成中 議題${i + 1}（${inRange.length}発言）`);
    exchanges[i] = toExchanges(
      callClaude(buildExchangesPrompt(spec, topic, inRange))
    );
    writeJson(exchangesPath, exchanges);
  }
  return exchanges;
}

async function generate(spec: CommitteeMinutesSpec, workDir: string) {
  console.log(`\n📝 ${spec.title}`);
  const pdfPath = path.join(workDir, spec.pdfFile);
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDFがありません: ${pdfPath}`);
  }
  const rawText = execFileSync("pdftotext", ["-layout", pdfPath, "-"], {
    encoding: "utf-8",
    maxBuffer: 64 * 1024 * 1024,
  });
  const speeches = parseCommitteeMinutes(rawText);
  if (speeches.length === 0) throw new Error("発言を取り出せませんでした");
  console.log(`  発言 ${speeches.length} 件`);

  // 段階1: 会議全体と議題ごとの要約
  const structurePath = path.join(workDir, `${spec.id}.structure.json`);
  let structure = readJson<{ summary: string; topics: GeneratedTopic[] }>(
    structurePath
  );
  if (!structure) {
    console.log("  議題ごとの要約を生成中…");
    structure = toGeneratedTopics(
      callClaude(buildStructurePrompt(spec, extractAgenda(rawText), speeches))
    );
    writeJson(structurePath, structure);
  }
  console.log(`  議題 ${structure.topics.length} 件`);

  // 段階2: 発言をやさしい表現に（バッチごとに保存して再開できるようにする）
  // 書き換え方針を改めたら版を上げ、古い途中結果を使い回さないようにする
  const simplePath = path.join(workDir, `${spec.id}.simple-v2.json`);
  const simple = new Map<number, string>(
    Object.entries(readJson<Record<string, string>>(simplePath) ?? {}).map(
      ([k, v]) => [Number(k), v]
    )
  );
  // 議事進行だけの発言（委員長の指名など）は公開しないので書き換えない
  const pending = speeches.filter(
    (s) =>
      !isProceduralSpeech(s) &&
      s.text.length >= SHORT_SPEECH_CHARS &&
      !simple.has(s.voiceNo)
  );
  const batches = batchSpeeches(pending);
  for (const [i, batch] of batches.entries()) {
    console.log(
      `  やさしい表現に変換中 ${i + 1}/${batches.length}（${batch.length}件）`
    );
    const result = toSimpleTextMap(
      callClaude(buildSimplifyPrompt(spec, batch))
    );
    for (const speech of batch) {
      const text = result.get(speech.voiceNo);
      if (text) simple.set(speech.voiceNo, text);
    }
    writeJson(simplePath, Object.fromEntries(simple));
  }

  const missing = pending.filter((s) => !simple.has(s.voiceNo));
  if (missing.length > 0) {
    console.warn(
      `  ⚠️  変換されなかった発言 ${missing.length} 件（再実行で補完）: ${missing
        .slice(0, 10)
        .map((s) => s.voiceNo)
        .join(", ")}`
    );
  }

  const generatedSpeeches = speeches.map((s) => ({
    ...s,
    simpleText: isProceduralSpeech(s)
      ? ""
      : s.text.length < SHORT_SPEECH_CHARS
        ? s.text
        : (simple.get(s.voiceNo) ?? ""),
  }));

  // 変換できていない発言があるうちは主なやり取りを作らない（欠けた入力から作った結果をキャッシュに残さない）
  const exchanges =
    missing.length > 0
      ? {}
      : generateTopicExchanges(
          spec,
          structure.topics,
          generatedSpeeches,
          workDir
        );
  if (missing.length > 0) {
    console.warn(
      "  ⚠️  変換されなかった発言があるため、主なやり取りは作りませんでした（再実行で作成）"
    );
  }

  const meeting: GeneratedMeeting = {
    id: spec.id,
    summary: structure.summary,
    // 主なやり取りが作れた議題は、段落の要約を問と答の形に置き換える
    topics: structure.topics.map((topic, i) => {
      const list = exchanges[i];
      return list && list.length > 0
        ? { ...topic, discussion_summary: formatDiscussionExchanges(list) }
        : topic;
    }),
    speeches: generatedSpeeches,
    rawText,
  };
  writeJson(path.join(workDir, `${spec.id}.json`), meeting);
  console.log(`  ✅ ${spec.id}.json を保存しました`);
}

async function main() {
  const [workDir, ...ids] = process.argv.slice(2);
  if (!workDir) {
    console.error(
      "使い方: tsx akitakata/generate-committee-minutes.ts <作業フォルダ> [id ...]"
    );
    process.exit(1);
  }
  const targets =
    ids.length > 0
      ? COMMITTEE_MINUTES_R8.filter((s) => ids.includes(s.id))
      : COMMITTEE_MINUTES_R8;
  for (const spec of targets) {
    await generate(spec, workDir);
  }
}

main().catch((e) => {
  console.error("❌", e instanceof Error ? e.message : e);
  process.exit(1);
});
