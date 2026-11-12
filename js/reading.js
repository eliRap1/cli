// The Russian reading track (W1-R, ROADMAP B11): volume, speed and real print. Pure: no DOM, loads in Node.
//
// A heritage speaker knows the words by ear; what the literacy course has to build is reading volume and
// speed (repeated reading improves both: Therrien 2004). The graded texts (data/ru-library.js, the course
// `library`) and the units' own texts are read here:
//   · silently, against a timer — words per minute, kept per text, so a text read again on a later day
//     shows the gain (target bands, a judgement: about 60, then 120, then 180 words a minute);
//   · then three questions, then the text with each line a tap away from being heard;
//   · re-read on later days on the same schedule as listening (js/listen.js listen cards: one FSRS
//     pseudo-card per text, rated from the questions), so the daily slot and this screen agree.
// And a word ladder: eight words of growing length, read in syllables first (пра-ви-тель-ство), then whole.
//
// Stored per course: cs.ext.reading = { runs: { textId: [{ ts, wpm, words, ms }] }, ladder: { n, ts } }.

import { words as wordsOf } from './grade.js';
import { registerSanitizer, sanitizer } from './registry.js';
import * as L from './listen.js';
import { completeStory } from './engine.js';

export const PKG = 'reading';
// Words-per-minute bands for silent reading (judgement, after adult silent-reading norms): below 60 a reader
// is still sounding words out; about 120 is comfortable everyday reading; 180 and up, reading as adults do.
export const BANDS = [60, 120, 180];
// A run is kept when it is believable: at least 5 seconds, and no faster than 350 words a minute — a glance
// and a tap on "Done", not a read. (Fluent adults read for meaning at about 200–300 words a minute; a learner
// still building the skill is slower, so faster than 350 is skimming, and kept it would set the chart and the
// speed now.) Runs kept per text, and words on a ladder.
export const MIN_MS = 5000, MAX_WPM = 350, RUNS_KEPT = 12, LADDER_N = 8;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nat = (x) => (Number.isFinite(x) && x > 0 ? Math.round(x) : 0);

// ── Stored state ─────────────────────────────────────────────────────────────
export function readingBox(cs) {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
  if (!isObj(box.runs)) box.runs = {};
  if (!isObj(box.ladder)) box.ladder = { n: 0, ts: 0 };
  return box;
}

// The package's sanitizer: runs with finite numbers only, the latest RUNS_KEPT of each text.
export function cleanReading(raw) {
  if (!isObj(raw)) return undefined;
  const runs = {};
  for (const [id, list] of Object.entries(isObj(raw.runs) ? raw.runs : {})) {
    if (id.length > 120 || !Array.isArray(list)) continue;
    const ok = list.filter(isObj).map((r) => ({ ts: nat(r.ts), wpm: nat(r.wpm), words: nat(r.words), ms: nat(r.ms) }))
      .filter((r) => r.ts && r.wpm && r.wpm <= MAX_WPM).sort((a, b) => a.ts - b.ts).slice(-RUNS_KEPT);
    if (ok.length) runs[id] = ok;
  }
  const lad = isObj(raw.ladder) ? raw.ladder : {};
  return { runs, ladder: { n: nat(lad.n), ts: nat(lad.ts) } };
}

// ── Words per minute ─────────────────────────────────────────────────────────
// Running words of a text (its lines, or a string), as the grader splits them: "кто-то" is two, as it is read.
export function wordCount(text, lang = 'ru-RU') {
  const lines = typeof text === 'string' ? [text] : (Array.isArray(text) ? text : text?.lines || []).map((l) => (typeof l === 'string' ? l : l?.t || ''));
  return lines.reduce((n, l) => n + wordsOf(l, lang).split(' ').filter(Boolean).length, 0);
}
export const wpmOf = (words, ms) => (ms > 0 ? Math.round(words / (ms / 60000)) : 0);
// Is a run believable? (see MIN_MS, MAX_WPM)
export const believable = (words, ms) => ms >= MIN_MS && wpmOf(words, ms) <= MAX_WPM && words > 0;
// Which band a speed is in: 0 (below 60), 1 (60–119), 2 (120–179), 3 (180 and up).
export const bandOf = (wpm) => BANDS.filter((b) => wpm >= b).length;

export const runsOf = (cs, id) => (isObj(cs?.ext?.[PKG]?.runs) && Array.isArray(cs.ext[PKG].runs[id]) ? cs.ext[PKG].runs[id] : []);
export const bestWpm = (cs, id) => runsOf(cs, id).reduce((m, r) => Math.max(m, r.wpm), 0);
export const lastRun = (cs, id) => runsOf(cs, id).slice(-1)[0] || null;

// A silent read is done: kept when believable. Returns { wpm, kept, prev (the last run before, or null),
// best (before this one), band }.
export function recordRun(cs, id, { words, ms }, now = Date.now()) {
  const wpm = wpmOf(words, ms);
  const prev = lastRun(cs, id), best = bestWpm(cs, id);
  const kept = believable(words, ms);
  if (kept) {
    const box = readingBox(cs);
    box.runs[id] = [...(box.runs[id] || []), { ts: now, wpm, words, ms: Math.round(ms) }].slice(-RUNS_KEPT);
  }
  return { wpm, kept, prev, best, band: bandOf(wpm) };
}

// Every kept run, oldest first, for the chart: [{ ts, wpm, id }]; the last `n` of them.
export function history(cs, n = 30) {
  const all = [];
  for (const [id, list] of Object.entries(isObj(cs?.ext?.[PKG]?.runs) ? cs.ext[PKG].runs : {})) for (const r of list) all.push({ ...r, id });
  return all.sort((a, b) => a.ts - b.ts).slice(-n);
}
// The learner's typical speed now: the median of the last five runs (one slow text does not set it).
export function currentWpm(cs) {
  const last = history(cs, 5).map((r) => r.wpm).sort((a, b) => a - b);
  return last.length ? last[Math.floor(last.length / 2)] : 0;
}

// ── What can be read ─────────────────────────────────────────────────────────
// The graded texts and the units' own texts the learner can read now (open, as the listen screen decides),
// texts first by level, then the units' texts; each with its word count, best speed, and when it is due again.
export function readingList(course, cs, now = Date.now()) {
  if (!course?.script) return [];
  return L.openSources(course, cs).map((src) => ({
    src, id: src.id, level: src.kind === 'text' ? src.level || 1 : null, words: wordCount(src.lines, course.lang),
    best: bestWpm(cs, src.id), last: lastRun(cs, src.id), read: L.heard(cs, src), due: L.dueAt(cs, src.id), dueNow: (L.dueAt(cs, src.id) ?? Infinity) <= now,
  })).sort((a, b) => (a.level == null) - (b.level == null) || (a.level || 0) - (b.level || 0) || a.src.at - b.src.at);
}
// The texts due to be read again, the most forgotten first (the listen cards' own order).
export const dueToReread = (course, cs, now = Date.now()) => (course?.script ? L.dueListens(course, cs, now) : []);

// A read is done: a text's first round goes on the schedule (due in two days), a text read again is rated
// from its questions. A unit's own text read here for the first time is met as the course map and the session
// meet it (js/engine.js completeStory): marked read, its lines released as practice, its card made (due in
// two days) — so it says "Read again" here, comes back on the shared schedule, and the session does not offer
// it as new. Returns what js/listen.js returns ({ rating, card, xp, first? }); xp is what is still to be added
// (completeStory books the points of a first story itself).
export function finishRead(course, cs, src, { correct = 0, total = 0 } = {}, now = Date.now(), rng = Math.random) {
  if (src.kind === 'story' && !L.heard(cs, src)) {
    completeStory(course, cs, src.unit, { correct, total }, now);
    L.heardStory(course, cs, src.id, { correct, total }, { first: true }, now, rng);
    return { rating: null, card: cs.ext?.[L.PKG]?.cards?.[src.id] || null, xp: 0, first: true };
  }
  if (src.kind === 'text' && !L.heard(cs, src)) return L.finishText(course, cs, src.id, { correct, total }, now, rng);
  return L.finishListen(course, cs, src.id, { correct, total, asked: total }, now, rng);
}

// ── Syllables and the word ladder ────────────────────────────────────────────
const VOWELS = 'аеёиоуыэюя';
const SONORANT = 'лмнрй';
// A word split into syllables for reading aloud, as Russian school readers print it: one vowel each; a single
// consonant goes to the next syllable (ма-ма); й, ь and ъ stay with the syllable before (чай-ник, день-ги,
// подъ-езд); a sonorant (л м н р) before another consonant closes its syllable (кар-та, пон-чик); any other
// cluster opens the next one (се-стра, о-кно). Judgement: a reading aid, not the hyphenation rules.
// Stress marks (U+0301) ride along with their vowel. Returns the syllables: ['пра', 'ви', 'тель', 'ство'].
export function syllables(word) {
  const chars = [...String(word)];
  const isV = (ch) => VOWELS.includes((ch || '').toLowerCase());
  const vowelAt = chars.map((ch, i) => (isV(ch) ? i : -1)).filter((i) => i >= 0);
  if (vowelAt.length < 2) return [chars.join('')];
  const cuts = [];
  for (let k = 0; k + 1 < vowelAt.length; k++) {
    let a = vowelAt[k] + 1;
    if (chars[a] === '́') a++;
    const b = vowelAt[k + 1];
    const between = chars.slice(a, b).map((c) => c.toLowerCase());
    let cut;
    if (between.length <= 1) cut = between[0] === 'й' ? b : a;
    else {
      const softAt = between.findIndex((c, i) => i > 0 && (c === 'ь' || c === 'ъ'));
      if (between[0] === 'й') cut = a + 1;
      else if (between[0] === between[1]) cut = a + 1; // a double letter is split: рос-си-я, клас-сы
      else if (softAt > 0 && softAt < between.length - 1) cut = a + softAt + 1;
      else if (softAt === between.length - 1) cut = b;
      else if (SONORANT.includes(between[0]) && !SONORANT.includes(between[1])) cut = a + 1;
      else cut = a;
    }
    cuts.push(cut);
  }
  const out = [];
  let from = 0;
  for (const c of cuts) { out.push(chars.slice(from, c).join('')); from = c; }
  out.push(chars.slice(from).join(''));
  return out.filter(Boolean);
}

// Eight words of growing length for the ladder, from what the learner has met (taught words; with their
// stress marks where the course has them), shortest first. Each is { w, st, syl } — syl: its syllables.
// A different set each time (rng), but always rising: one word from each eighth of the lengths available.
export function ladderWords(course, cs, { n = LADDER_N, rng = Math.random } = {}) {
  const seen = new Map();
  const add = (plain, st) => {
    const w = plain.toLowerCase().replace(/[^\p{L}-]/gu, '');
    if (w.length < 2 || w.includes('-') || seen.has(w)) return;
    seen.set(w, { w, st: st && st.replace(/́/g, '').toLowerCase() === w ? st.toLowerCase() : w });
  };
  const met = (it) => !cs || cs.intro?.[it.id];
  for (const it of course.items || []) {
    if (it.k === 'l' || !met(it)) continue;
    const plain = it.t.split(/\s+/), marked = (it.st || '').split(/\s+/);
    plain.forEach((p, i) => add(p.replace(/[^\p{L}-]/gu, ''), (marked[i] || '').replace(/[^\p{L}́-]/gu, '')));
  }
  // (too few met yet — the first days — so the first units' words stand in)
  if (seen.size < n) for (const it of (course.items || []).slice(0, 120)) if (it.k !== 'l') it.t.split(/\s+/).forEach((p, i) => add(p, (it.st || '').split(/\s+/)[i] || ''));
  const pool = [...seen.values()].sort((a, b) => a.w.length - b.w.length || (a.w < b.w ? -1 : 1));
  if (!pool.length) return [];
  // (lengths spread evenly from the shortest to the longest word met; at each, a word of the nearest length)
  const min = pool[0].w.length, max = pool[pool.length - 1].w.length;
  const out = [];
  for (let k = 0; k < n; k++) {
    const want = Math.round(min + ((max - min) * k) / Math.max(1, n - 1));
    const left = pool.filter((x) => !out.includes(x));
    if (!left.length) break;
    const gap = Math.min(...left.map((x) => Math.abs(x.w.length - want)));
    const near = left.filter((x) => Math.abs(x.w.length - want) === gap);
    out.push(near[Math.floor(rng() * near.length)]);
  }
  return out.sort((a, b) => a.w.length - b.w.length).map((x) => ({ ...x, syl: syllables(x.st) }));
}
export function ladderDone(cs, now = Date.now()) {
  const box = readingBox(cs);
  box.ladder = { n: (box.ladder.n || 0) + 1, ts: now };
  return box.ladder;
}

// Registers the sanitizer once (js/views/reading.js at app start; tests).
let registered = false;
export function registerReading() {
  if (registered) return;
  registered = true;
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanReading);
}
