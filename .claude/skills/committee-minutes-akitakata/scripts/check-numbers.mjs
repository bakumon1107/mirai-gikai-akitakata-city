// 委員会議事録の生成物に出てくる数字が、原文（PDFのテキスト）にあるかを確かめる。
//
// 使い方: node check-numbers.mjs <作業フォルダ> <id> [id ...]
//   <作業フォルダ>/<id>.json（generate-committee-minutes.ts の出力）を読む。
//
// 見るもの:
//   - 各発言の simpleText（やさしい表現）の数字が、その発言の原文にあるか
//   - 議題の「主なやり取り」（discussion_summary）の数字が、会議録全体にあるか
// 原文にない数字は、丸め（228万9,737円 → 229万円）・表記ゆれ（1万4,400 → 14,400）・
// 誤りのどれかなので、1件ずつ原文と見比べて判断する。
import fs from "node:fs";
import path from "node:path";

// packages/shared/src/transcript/parse-committee-minutes.ts の VOTE_RESULT_RE と同じ条件にすること
// （.mjs から TS を読み込めないため写している）
const VOTE_RESULT_RE = /(可決|否決|認定|採択|承認)(と?すべきもの|することに)/;

const [dir, ...ids] = process.argv.slice(2);
if (!dir || ids.length === 0) {
  console.error("使い方: node check-numbers.mjs <作業フォルダ> <id> [id ...]");
  process.exit(1);
}

// 「1万4,400」は「14400」としても照合できるよう、万の表記を数字に開いたものも足す
const expandMan = (s) =>
  s.replace(/(\d+)万(\d{1,4})?/g, (_, man, rest) =>
    String(Number(man) * 10000 + Number(rest ?? 0))
  );
const normalize = (s) => {
  const base = s.normalize("NFKC").replace(/[,，\s]/g, "");
  return `${base}|${expandMan(base)}`;
};
const numbersIn = (s) =>
  s
    .normalize("NFKC")
    .replace(/[,，\s]/g, "")
    .match(/\d+(?:\.\d+)?/g) ?? [];

let problems = 0;
for (const id of ids) {
  const meeting = JSON.parse(
    fs.readFileSync(path.join(dir, `${id}.json`), "utf-8")
  );
  const whole = normalize(meeting.rawText);
  const bad = [];

  let empty = 0;
  let rawChars = 0;
  let simpleChars = 0;
  for (const s of meeting.speeches) {
    if (!s.simpleText) {
      // 公開すべき発言（委員長以外と、委員長の採決結果の宣告）に simpleText が無ければ数える
      if (s.speakerType !== "chairperson" || VOTE_RESULT_RE.test(s.text)) {
        empty++;
      }
      continue;
    }
    rawChars += s.text.length;
    simpleChars += s.simpleText.length;
    const src = normalize(s.text);
    for (const n of numbersIn(s.simpleText)) {
      if (!src.includes(n)) bad.push(`発言${s.voiceNo}: ${n} ／ ${s.simpleText}`);
    }
  }

  let pairs = 0;
  for (const [i, t] of meeting.topics.entries()) {
    if (!t.discussion_summary) continue;
    for (const line of t.discussion_summary.split("\n")) {
      if (line.startsWith("問")) pairs++;
      for (const n of numbersIn(line)) {
        if (!whole.includes(n)) bad.push(`議題${i + 1}: ${n} ／ ${line}`);
      }
    }
  }

  const ratio = rawChars ? (simpleChars / rawChars).toFixed(2) : "-";
  console.log(
    `${id}: 議題${meeting.topics.length} 主なやり取り${pairs}組 長さの比${ratio} 未変換(公開対象)${empty} 原文にない数字${bad.length}`
  );
  for (const b of bad) console.log(`  ${b}`);
  problems += bad.length + empty;
}
process.exit(problems > 0 ? 2 : 0);
