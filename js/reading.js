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
// Stored per course: cs.ext.reading = { runs: { textId: [{ ts, wpm, words, ms, re? }] }, ladder: { n, ts } } — re: 1
// on a run of a text read before (a re-read: a session's re-read step, a unit's story, a text read on this screen
// or timed already), which says more about the text than about the reader (RU-5). The speed now is first reads
// only (currentWpm; until there is one, each text's earliest timed read). Runs kept before re-reads were marked:
// the first of each text counts as its first read.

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
// A level-1 text is short and plain, but read by someone still learning the letters: faster than 250 words a
// minute it was glanced at, not read (RU-5: a 6.6 s look at a level-1 text counted as 191, and 300 would have
// counted too). Judgement, below the general bound.
export const MAX_WPM_L1 = 250;
// A read is kept only when it was understood: at least 2 of 3 questions right (two thirds of those asked), or
// "yes" to "Did you follow it?" (RU-5: a glance with 0 of 3 right was kept as the speed now).
export const understood = (correct, total) => total > 0 && correct * 3 >= total * 2;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nat = (x) => (Number.isFinite(x) && x > 0 ? Math.round(x) : 0);
// The latest RUNS_KEPT runs of a text (oldest first), its first read always among them: the speed now is
// measured on first reads.
function trimRuns(list) {
  if (list.length <= RUNS_KEPT) return list;
  const first = list.find((r) => !r.re);
  return first ? [first, ...list.filter((r) => r !== first).slice(-(RUNS_KEPT - 1))] : list.slice(-RUNS_KEPT);
}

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
    const ok = list.filter(isObj).map((r) => ({ ts: nat(r.ts), wpm: nat(r.wpm), words: nat(r.words), ms: nat(r.ms), ...(r.re ? { re: 1 } : {}) }))
      .filter((r) => r.ts && r.wpm && r.wpm <= MAX_WPM).sort((a, b) => a.ts - b.ts);
    // (runs kept before re-reads were marked: every run of a text but its first was a re-read)
    if (ok.length && !ok.some((r) => r.re)) ok.forEach((r, i) => { if (i) r.re = 1; });
    if (ok.length) runs[id] = trimRuns(ok);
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
// Is a run believable? (see MIN_MS, MAX_WPM, MAX_WPM_L1; level: the text's, null for a unit's own text)
export const believable = (words, ms, level = null) => ms >= MIN_MS && wpmOf(words, ms) <= (level === 1 ? MAX_WPM_L1 : MAX_WPM) && words > 0;
// The level a speed bound goes by: a library text's own (1 when it has none), none for a unit's text.
export const levelOf = (src) => (src?.kind === 'text' ? src.level || 1 : null);
// Which band a speed is in: 0 (below 60), 1 (60–119), 2 (120–179), 3 (180 and up).
export const bandOf = (wpm) => BANDS.filter((b) => wpm >= b).length;

export const runsOf = (cs, id) => (isObj(cs?.ext?.[PKG]?.runs) && Array.isArray(cs.ext[PKG].runs[id]) ? cs.ext[PKG].runs[id] : []);
export const bestWpm = (cs, id) => runsOf(cs, id).reduce((m, r) => Math.max(m, r.wpm), 0);
export const lastRun = (cs, id) => runsOf(cs, id).slice(-1)[0] || null;

// A silent read is done and its questions answered: kept when believable and understood (RU-5: recorded after
// the questions, not before them). A run of a text timed before is a re-read (re), kept apart from the speed
// now; re: true marks one as such in any case. level: the text's (levelOf); correct, total: the questions (or
// the "Did you follow it?" answer, 1 of 1); without them (null) nothing is checked. Returns { wpm, kept, why
// ('quick' | 'understood' | null: why it was not kept), prev (the last run before, or null), best (before this
// one), band }.
export function recordRun(cs, id, { words, ms, re = false, level = null, correct = null, total = null }, now = Date.now()) {
  const wpm = wpmOf(words, ms);
  const prev = lastRun(cs, id), best = bestWpm(cs, id);
  const why = !believable(words, ms, level) ? 'quick' : total != null && !understood(correct, total) ? 'understood' : null;
  const kept = !why;
  if (kept) {
    const box = readingBox(cs);
    const again = re || (box.runs[id] || []).length > 0;
    box.runs[id] = trimRuns([...(box.runs[id] || []), { ts: now, wpm, words, ms: Math.round(ms), ...(again ? { re: 1 } : {}) }]);
  }
  return { wpm, kept, why, prev, best, band: bandOf(wpm) };
}

// Kept runs, oldest first: [{ ts, wpm, id, re? }]; the last `n` of them. first: the first reads only (each
// text's first timed read: what the reader's speed is now).
export function history(cs, n = 30, { first = false } = {}) {
  const all = [];
  for (const [id, list] of Object.entries(isObj(cs?.ext?.[PKG]?.runs) ? cs.ext[PKG].runs : {})) for (const r of list) if (!first || !r.re) all.push({ ...r, id });
  return all.sort((a, b) => a.ts - b.ts).slice(-n);
}
// The learner's typical speed now: the median of the last five first reads (one slow text does not set it).
// A text read again goes faster because it is known, not because the reader is: those gains are rereadGain's.
// Until a first read is timed (every text timed so far was read before: a unit's story, which is first read as
// a story, or a learner far into the course when timing began), each text's earliest timed read stands in — the
// nearest those texts come to a first read, never the faster reads of the same text that follow it.
export function currentWpm(cs) {
  let last = history(cs, 5, { first: true });
  if (!last.length) last = earliestRuns(cs).slice(-5);
  const wpm = last.map((r) => r.wpm).sort((a, b) => a - b);
  return wpm.length ? wpm[Math.floor(wpm.length / 2)] : 0;
}
// Each text's earliest kept run, oldest first: [{ ts, wpm, id, re? }].
function earliestRuns(cs) {
  const out = [];
  for (const [id, list] of Object.entries(isObj(cs?.ext?.[PKG]?.runs) ? cs.ext[PKG].runs : {})) {
    const r = list.reduce((a, b) => (!a || b.ts < a.ts ? b : a), null);
    if (r) out.push({ ...r, id });
  }
  return out.sort((a, b) => a.ts - b.ts);
}
// What reading a text again gains, shown apart from the speed now: over the texts read more than once, the
// median of (best re-read − first read). → { texts, wpm } (texts 0: nothing read again yet).
export function rereadGain(cs) {
  const gains = [];
  for (const list of Object.values(isObj(cs?.ext?.[PKG]?.runs) ? cs.ext[PKG].runs : {})) {
    const first = list.find((r) => !r.re), again = list.filter((r) => r.re && (!first || r.ts > first.ts));
    if (first && again.length) gains.push(Math.max(...again.map((r) => r.wpm)) - first.wpm);
  }
  gains.sort((a, b) => a - b);
  return { texts: gains.length, wpm: gains.length ? gains[Math.floor(gains.length / 2)] : 0 };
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
// it as new. due: whether a text read before was due when it was opened (dueNow); one read again before it was
// due is not a review (notDue). Returns what js/listen.js returns ({ rating, card, xp, first? }); xp is what
// is still to be added (completeStory books the points of a first story itself).
export function finishRead(course, cs, src, { correct = 0, total = 0, due = true } = {}, now = Date.now(), rng = Math.random) {
  if (src.kind === 'story' && !L.heard(cs, src)) {
    completeStory(course, cs, src.unit, { correct, total }, now);
    L.heardStory(course, cs, src.id, { correct, total }, { first: true }, now, rng);
    return { rating: null, card: cs.ext?.[L.PKG]?.cards?.[src.id] || null, xp: 0, first: true };
  }
  if (src.kind === 'text' && !L.heard(cs, src)) return L.finishText(course, cs, src.id, { correct, total }, now, rng);
  const rate = () => L.finishListen(course, cs, src.id, { correct, total, asked: total }, now, rng);
  return due ? rate() : notDue(cs, src.id, rate);
}

// Is a text's (or a story's) re-read due now? One never scheduled (a story with no card yet) is: it is rated as
// it always was.
export const dueNow = (cs, id, now = Date.now()) => (L.dueAt(cs, id) ?? -Infinity) <= now;
// A text read or heard again before it was due — "Read again" here, a replay on the listen screen — is not a
// review (CODE-m5): rate() (js/listen.js finishListen) still counts it as read (when, how often, which questions
// come next), but the card keeps its date and stability, and it earns at most 1 point — where a re-read a minute
// later earned 2 and a point per right answer, again and again, and moved the real spaced re-read later each
// time. Returns rate()'s result with the card as it stays (its due date is the one to show).
export function notDue(cs, id, rate) {
  const before = L.listenBox(cs).cards[id] || null;
  const res = rate();
  if (before) L.listenBox(cs).cards[id] = before;
  return { ...res, rating: null, card: before || res.card, xp: Math.min(1, res.xp || 0) };
}

// A unit's story finished from the course map, the Talk tab or the Listen screen (js/views/story.js): the first
// time, it is met as the session meets it (completeStory: lines released, points, its card made); heard again
// when due, its re-listen is rated from the questions; replayed before then, it is not a review (notDue): counted
// as heard, the card keeps its date, and the replay earns at most 1 point — where each replay paid
// completeStory's 2 and moved the spaced re-listen later. Returns what js/listen.js heardStory returns.
export function finishStory(course, cs, unit, { correct = 0, total = 0 } = {}, now = Date.now(), rng = Math.random) {
  const first = !cs.stories?.[unit.id];
  const due = first || dueNow(cs, unit.id, now);
  const xp0 = cs.xp || 0;
  completeStory(course, cs, unit, { correct, total }, now);
  if (due) return L.heardStory(course, cs, unit.id, { correct, total }, { first }, now, rng);
  const res = notDue(cs, unit.id, () => L.heardStory(course, cs, unit.id, { correct, total }, { first: false }, now, rng));
  cs.xp = xp0 + Math.min(1, (cs.xp || 0) - xp0);
  return res;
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

// The whole words a shortened word of an item is read as (ru35, RU-7: "ул." is read "улица", "руб." "рубль",
// "рубля" or "рублей"): the words of its spoken form (say, hom) and of its note's examples that start with it and
// are longer — a Russian abbreviation is cut after a consonant, so the whole word starts with it. Only for an
// item with a spoken form of its own, and a word written with a full stop after it ("ул.,"). Returns abbr => [words] | null.
function readOut(it) {
  if (!it.say && !it.hom?.length) return () => null;
  const note = typeof it.n === 'string' ? it.n : it.n?.en || '';
  // (a note's example that is itself shortened, with its full stop — "never [[теле.]]" — is not a whole word)
  const pool = [it.say || '', ...(it.hom || []), ...(note.match(/\[\[[^\]]+\]\]/g) || []).filter((x) => !/\.\]\]$/.test(x))].join(' ')
    .replace(/́/g, '').toLowerCase().split(/[^\p{L}-]+/u).filter(Boolean);
  return (abbr) => {
    const out = [...new Set(pool.filter((w) => w.length > abbr.length && w.startsWith(abbr)))];
    return out.length ? out : null;
  };
}

// Eight words of growing length for the ladder, from what the learner has met (taught words; with their
// stress marks where the course has them), shortest first. Each is { w, st, syl, say? } — syl: its syllables;
// say: for a shortened word (ru35), the whole words it is read as, which the ladder says and takes read aloud.
// A different set each time (rng), but always rising: one word from each eighth of the lengths available.
export function ladderWords(course, cs, { n = LADDER_N, rng = Math.random } = {}) {
  const seen = new Map();
  const add = (plain, st, say = null) => {
    const w = plain.toLowerCase().replace(/[^\p{L}-]/gu, '');
    if (w.length < 2 || w.includes('-') || seen.has(w)) return;
    seen.set(w, { w, st: st && st.replace(/́/g, '').toLowerCase() === w ? st.toLowerCase() : w, ...(say ? { say } : {}) });
  };
  const met = (it) => !cs || cs.intro?.[it.id];
  for (const it of course.items || []) {
    if (it.k === 'l' || !met(it)) continue;
    const plain = it.t.split(/\s+/), marked = (it.st || '').split(/\s+/);
    const full = readOut(it);
    plain.forEach((p, i) => {
      const w = p.replace(/[^\p{L}-]/gu, '');
      add(w, (marked[i] || '').replace(/[^\p{L}́-]/gu, ''), /\p{L}\.\W*$/u.test(p) ? full(w.toLowerCase()) : null);
    });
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
