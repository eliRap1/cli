// Connected listening (W1-L, ROADMAP B1). Pure: no DOM, loads in Node.
//
// A conversation used to be heard once and never again, and connected speech was about 5% of practice
// against the quarter Nation's four strands give it. This module decides what is heard again, and when:
//   · coverage(): the share of a text's running words a learner knows. The gate that opens a library
//     text (95% for listening, 98% for reading: Hu & Nation 2000, van Zeeland & Schmitt 2013), and the
//     figure the listen screen shows. A contract: the tutor (W1-T) and the checkpoints (W2-P) use it too.
//   · listen cards: every finished story and library text gets an FSRS pseudo-card (js/pseudo.js) in
//     cs.ext.listen.cards[storyOrTextId], never in cs.cards. Its rating comes from the gist questions
//     (all right 3, one wrong 2, otherwise 1) and its interval is held to 2–90 days: one adaptive rule
//     instead of the fixed +1/+3/+7… ladders the audits proposed (judgement).
//   · the daily `listen` slot and the filler: what to hear today, within a quarter of the session.
//
// Stored per course: cs.ext.listen = { cards: { id: card }, meta: { id: { n, q, ts, first? } } }
//   n: times heard again (after the first hearing), q: where the gist questions continue, ts: last heard,
//   first: when a story was first finished (cs.stories[id].ts moves with every replay from the course map).

import { DAY, dayStart, cardR } from './srs.js';
import { words } from './grade.js';
import { numberWords } from './numbers.js';
import { pseudoCards, addPseudo, ratePseudo, cleanPseudoCards } from './pseudo.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';

export const PKG = 'listen';
// The re-listen interval: two days at the soonest (sooner is still an echo), three months at the latest.
export const MIN_DAYS = 2, MAX_DAYS = 90;
// A story is first heard again two days after it was finished.
export const FIRST_DAYS = 2;
// Share of known running words needed to open a text: for listening, and for reading (Russian).
export const LISTEN_MIN = 0.95, READ_MIN = 0.98;
// At most this share of a daily session goes to it (ROADMAP B1, Nation's strand of meaning-focused input) — and
// all the packages together stay within the engine's shared cap (js/engine.js PACKAGE_SHARE). With the cap, a
// quarter left the connected share in weeks 3–8 at about 20%; 0.3 lifts it, measured (fix plan §0).
export const SHARE = 0.3;
// Steps planned in a session: two in ten minutes, one more for every five minutes beyond (a learner who practises
// twenty minutes got the same two minutes of listening as one who practises ten, and ran out of texts: MEAS-4).
export const stepsFor = (minutes = 10) => Math.max(2, Math.round((Number(minutes) || 10) / 5));
// A day with a new story: the story (about two and a half minutes) takes the place of this many steps. In ten
// minutes it is the day's listening; a longer session hears more besides (at 20 minutes the story days left the
// connected share in weeks 3–8 at 18%, and their spare minutes ended sessions early once the course was learned).
export const STORY_STEPS = 2;
// A text longer than the room a session has for listening would never be heard (Russian ru27–36, ruL033–040):
// one may run over that room by up to this much when it is the session's only listening step (js/engine.js STRETCH).
export const LONG_STEP = 1.4;
// A story is heard again before it is due ("narrow listening": earlyListens) only to bring the day's listening up
// to this share of the session — the ROADMAP's target for connected listening (§E: a fifth of practice). Early
// re-listens filled every session's second step for the whole year, and new items paid for it: past the first
// months the due re-listens alone keep the share (fix plan, measured).
export const EARLY_UPTO = 0.2;
// After the first re-listen, a story is heard a little faster: it is known, and real speech is faster.
export const FASTER = 1.15;
// Gist questions asked per re-listen (rotating through the story's questions); a library text asks up to three.
export const GIST = 2, TEXT_QS = 3;
// A card not due yet is heard early only when it was last heard this many days ago (no daily loop of one story).
export const EARLY_DAYS = 2;
// Estimates for planning a session: device voices say about 2.5 words a second at rate 1; a learner
// reading Cyrillic for meaning, about 1.5. A multiple-choice question takes about 12 s.
const WPS = 2.5, READ_WPS = 1.5, LINE_GAP = 350, Q_MS = 12000;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const tokens = (s, lang) => words(s, lang).split(' ').filter(Boolean);

// ── What can be heard ────────────────────────────────────────────────────────
// Every unit's story and every library text, in teaching order (a text after the story of its unit).
// { id, kind: 'story' | 'text', unit, at, title, lines, questions, gloss, level?, type? }
const srcCache = new WeakMap();
export function sources(course) {
  // (kept until the course's library changes length: texts can be added while the app runs, as in the tests)
  const hit = srcCache.get(course);
  if (hit && hit.lib === (course.library || []).length) return hit.list;
  const out = [];
  for (const unit of course.units || []) {
    if (!unit.story || !Array.isArray(unit.story.lines) || !unit.story.lines.length) continue;
    out.push({ id: unit.id, kind: 'story', unit, at: unit.index, title: unit.story.title, lines: unit.story.lines, questions: unit.story.questions || [], gloss: unit.story.gloss || {}, order: 0 });
  }
  (course.library || []).forEach((tx, k) => {
    const unit = course.unitById?.[tx?.after];
    if (!unit || typeof tx.id !== 'string' || !Array.isArray(tx.lines) || !tx.lines.length) return;
    out.push({ id: tx.id, kind: 'text', unit, at: unit.index, title: tx.title, lines: tx.lines, questions: tx.questions || [], gloss: tx.gloss || {}, level: tx.level, type: tx.kind, order: k + 1 });
  });
  out.sort((a, b) => a.at - b.at || a.order - b.order);
  srcCache.set(course, { lib: (course.library || []).length, list: out });
  return out;
}
export const sourceById = (course, id) => sources(course).find((s) => s.id === id) || null;

// ── Stored state ─────────────────────────────────────────────────────────────
export function listenBox(cs) {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
  if (!isObj(box.cards)) box.cards = {};
  if (!isObj(box.meta)) box.meta = {};
  return box;
}
const cardOf = (cs, id) => (isObj(cs?.ext?.[PKG]?.cards) ? cs.ext[PKG].cards[id] : null) || null;
const NO_META = Object.freeze({ n: 0, q: 0, ts: 0 });
export const metaOf = (cs, id) => (isObj(cs?.ext?.[PKG]?.meta) ? cs.ext[PKG].meta[id] : null) || NO_META;

// The package's sanitizer: what it cannot read is dropped, card by card.
export function cleanListen(raw) {
  if (!isObj(raw)) return undefined;
  const nat = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
  const meta = {};
  for (const [id, m] of Object.entries(isObj(raw.meta) ? raw.meta : {})) {
    if (!isObj(m) || id.length > 120) continue;
    const time = (x) => (Number.isFinite(x) && x > 0 ? x : 0);
    meta[id] = { n: nat(m.n), q: nat(m.q), ts: time(m.ts) };
    if (time(m.first)) meta[id].first = m.first;
  }
  return { cards: cleanPseudoCards(raw.cards), meta };
}

// Has the learner heard it at least once? A story once it was finished, a text once its first round was done.
export function heard(cs, src) {
  if (!cs) return true;
  return src.kind === 'story' ? !!cs.stories?.[src.id] : !!cardOf(cs, src.id);
}

// When it was last heard (0: never): the story itself, a re-listen, or a replay from the listen screen.
export function lastHeard(cs, id) {
  return Math.max(cs.stories?.[id]?.ts || 0, cardOf(cs, id)?.last || 0, metaOf(cs, id).ts || 0);
}
export const heardToday = (cs, id, now) => lastHeard(cs, id) >= dayStart(now);

// When a story was first finished (0: unknown or never). Kept in meta.first when its card is made; a story
// not synced yet has only its one finish; a card made before `first` was kept is due two days after the
// day of that finish until it is first rated — and once rated, the story is not new anyway.
export function firstHeard(cs, id) {
  const m = metaOf(cs, id);
  if (m.first) return m.first;
  const card = cardOf(cs, id);
  if (card) return card.reps ? 0 : card.due - FIRST_DAYS * DAY;
  const st = cs.stories?.[id];
  return isObj(st) && Number.isFinite(st.ts) ? st.ts : 0;
}
// A new story was met today (in this or an earlier session): the day already has its connected listening.
// A replay of an old story from the course map is a re-listen, not a new story: it does not count.
export const storyToday = (cs, now) => Object.keys(cs.stories || {}).some((id) => isObj(cs.stories[id]) && firstHeard(cs, id) >= dayStart(now));

// Stories finished before their card exists (in a session, or before this feature) get one: due two days
// after the story, so the card is the same whenever it is first looked at. Returns how many were added.
export function syncCards(course, cs) {
  let added = 0;
  for (const src of sources(course)) {
    if (src.kind !== 'story') continue;
    const st = cs.stories?.[src.id];
    if (!isObj(st) || cardOf(cs, src.id)) continue;
    const ts = Number.isFinite(st.ts) ? st.ts : Date.now();
    addPseudo(cs, PKG, src.id, ts, { due: dayStart(ts) + FIRST_DAYS * DAY });
    listenBox(cs).meta[src.id] = { ...metaOf(cs, src.id), first: ts };
    added++;
  }
  return added;
}

// ── Coverage ─────────────────────────────────────────────────────────────────
// Known word forms, as the validator counts them (tools/coverage.mjs) but for this learner: the items
// met (targets, alternatives, homophones), conversation lines released as practice, and every story and
// library text heard. Numbers and the names of speakers count as known; so does a word written with a
// capital inside a sentence (a name) — in German only when the course has no such word, since German
// nouns are capitalised. A glossed word is never known by being glossed.
const numCache = {};
function numberSet(lang) {
  const id = lang.slice(0, 2);
  if (numCache[id]) return numCache[id];
  const set = new Set(Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat().flatMap((w) => tokens(w, lang)));
  // Italian drops a tens word's last vowel before a vowel: trent'anni, quarant'anni.
  if (id === 'it') for (let n = 20; n <= 90; n += 10) for (const w of numberWords(n, lang)) set.add(w.slice(0, -1));
  return (numCache[id] = set);
}

const knownCache = new WeakMap();
const EVERYONE = {};
function knownIndex(course, cs) {
  let per = knownCache.get(course);
  if (!per) knownCache.set(course, (per = new WeakMap()));
  const key = cs || EVERYONE;
  const sig = cs ? [Object.keys(cs.intro || {}).length, Object.keys(cs.stories || {}).length, Object.keys(cs.ext?.[PKG]?.cards || {}).length].join('|') : 'all';
  const hit = per.get(key);
  if (hit && hit.sig === sig) return hit;
  const lang = course.lang;
  const items = new Set();
  const add = (set, s) => { for (const w of tokens(s, lang)) set.add(w); };
  for (const it of course.items || []) {
    if (it.k === 'l' || (cs && !cs.intro?.[it.id])) continue;
    for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) add(items, s);
  }
  for (const it of course.transfer || []) if (!cs || cs.intro?.[it.id]) for (const s of [it.t, ...(it.alt || [])]) add(items, s);
  // International words (pizza, taxi) are understood without being taught, as the validator counts them (IP-2).
  for (const w of course.intl || []) add(items, w);
  const bySrc = new Map(), count = new Map(), names = new Set();
  for (const src of sources(course)) {
    for (const l of src.lines) if (l.who) add(names, l.who);
    if (!heard(cs, src)) continue;
    const set = new Set();
    for (const l of src.lines) add(set, l.t);
    bySrc.set(src.id, set);
    for (const w of set) count.set(w, (count.get(w) || 0) + 1);
  }
  const out = { sig, items, bySrc, count, names, nums: numberSet(lang) };
  per.set(key, out);
  return out;
}

// The words of a text, each marked when it is written as a name (a capital after the first word of its sentence,
// or after an elided article or preposition, wherever it stands: d'Emma, l'Italie, dell'Italia — the elision
// itself takes the sentence's capital, so a capital after it is the name's own: Known #3).
function wordsWithNames(text, course) {
  const out = [];
  const german = course.lang.startsWith('de');
  const isName = (w) => !german || !course.lexicon?.has(w);
  for (const sentence of String(text).split(/(?<=[.!?…])\s+/)) {
    sentence.split(/\s+/).filter(Boolean).forEach((tok, i) => {
      const cap = i > 0 && /^\p{Lu}/u.test(tok.replace(/^[^\p{L}]+/u, ''));
      const parts = tok.split(/['’]/);
      if (parts.length > 1) {
        parts.forEach((part, k) => {
          const named = k > 0 ? /^\p{Lu}/u.test(part) : cap && parts.length === 1;
          for (const w of tokens(part, course.lang)) out.push({ w, name: named && isName(w) });
        });
        return;
      }
      for (const w of tokens(tok, course.lang)) out.push({ w, name: cap && isName(w) });
    });
  }
  return out;
}

const linesOf = (text) => {
  if (text == null) return [];
  if (typeof text === 'string') return [text];
  if (Array.isArray(text)) return text.map((l) => (typeof l === 'string' ? l : l?.t || ''));
  if (Array.isArray(text.lines)) return linesOf(text.lines);
  return [String(text.t || '')];
};

// Contract (W1-T tutor texts, W2-P checkpoints, the gate below): the share of a text's running words this
// learner knows, and the words they do not — { share: 0..1, unknown: [word], total }. It also compares
// as a number (`coverage(…) >= 0.95`), since callers were wired before the shape was settled.
// Both argument orders work: coverage(course, cs, text, opts) — the round's contract — and
// coverage(text, course, cs, opts) — the Wave 0 stub's. text: a string, lines ({ t } or strings), or a
// story or library text. cs null: a learner who has finished the course.
// opts.exclude: a story or text id whose own lines do not count as known (default: the text's own id,
// so a story heard last week does not cover itself); opts.gloss: { word: … } never known by being glossed.
export function coverage(a, b, c, d) {
  let course, cs, text, opts;
  if (a && Array.isArray(a.units)) [course, cs, text, opts] = [a, b, c, d];
  else [text, course, cs, opts] = [a, b, c, d];
  if (!course || !Array.isArray(course.units)) return result(1, [], 0);
  opts ||= {};
  const idx = knownIndex(course, cs || null);
  const lang = course.lang;
  const glossed = new Set(Object.keys(opts.gloss || text?.gloss || {}).flatMap((k) => tokens(k, lang)));
  const exclude = opts.exclude !== undefined ? opts.exclude : text?.id;
  const own = exclude ? idx.bySrc.get(exclude) : null;
  const unknown = [];
  let total = 0;
  for (const line of linesOf(text)) {
    for (const { w, name } of wordsWithNames(line, course)) {
      total++;
      if (idx.items.has(w) || (idx.count.get(w) || 0) - (own?.has(w) ? 1 : 0) > 0) continue;
      if (/^\d/.test(w) || idx.nums.has(w) || idx.names.has(w) || (name && !glossed.has(w))) continue;
      unknown.push(w);
    }
  }
  return result(total ? (total - unknown.length) / total : 1, [...new Set(unknown)], total);
}
function result(share, unknown, total) {
  const out = { share, unknown, total };
  Object.defineProperty(out, 'valueOf', { value: () => share, enumerable: false });
  return out;
}

// ── Open, heard, due ─────────────────────────────────────────────────────────
export const unitDone = (course, cs, unitId) => {
  const u = course.unitById?.[unitId];
  return !!u && u.items.length > 0 && u.items.every((i) => cs.intro?.[i.id]);
};
export const gateFor = (course) => (course.script ? READ_MIN : LISTEN_MIN);

// Can it be heard? A story once its unit is learned (as the course map opens it). A text once its unit is
// learned and enough of its words are known now — so a learner who skipped units or missed a story is
// held back until they have the words; once heard, a text stays open.
export function isOpen(course, cs, src) {
  if (src.kind === 'story') return unitDone(course, cs, src.unit.id);
  if (heard(cs, src)) return true;
  return unitDone(course, cs, src.unit.id) && coverage(course, cs, src.lines, { gloss: src.gloss, exclude: null }).share >= gateFor(course);
}

// Everything the learner can hear now, in teaching order.
export const openSources = (course, cs) => sources(course).filter((s) => isOpen(course, cs, s));

// Listen cards due now, the most forgotten first; never one heard today.
export function dueListens(course, cs, now) {
  const cards = cs.ext?.[PKG]?.cards || {};
  return sources(course)
    .filter((s) => cards[s.id] && cards[s.id].due <= now && heard(cs, s) && !heardToday(cs, s.id, now))
    .map((s) => ({ src: s, card: cards[s.id], r: cardR(cards[s.id], now) }))
    .sort((a, b) => a.r - b.r || a.card.due - b.card.due)
    .map((x) => x.src);
}

// Texts that are open and have not been heard yet, in teaching order.
export const unreadTexts = (course, cs) => sources(course).filter((s) => s.kind === 'text' && !heard(cs, s) && isOpen(course, cs, s));

// Not due yet, but last heard a while ago: heard early when a session has room (narrow listening).
export function earlyListens(course, cs, now, { days = EARLY_DAYS } = {}) {
  const cards = cs.ext?.[PKG]?.cards || {};
  return sources(course)
    .filter((s) => cards[s.id] && cards[s.id].due > now && heard(cs, s) && lastHeard(cs, s.id) <= dayStart(now) - days * DAY)
    .sort((a, b) => cards[a.id].due - cards[b.id].due);
}

// ── Doing it ─────────────────────────────────────────────────────────────────
// The gist questions of a re-listen: `k` of the story's questions, starting where the last one stopped.
export function gistQuestions(questions, offset = 0, k = GIST) {
  const n = Array.isArray(questions) ? questions.length : 0;
  return Array.from({ length: Math.min(k, n) }, (_, i) => (offset + i) % n);
}

// All right = 3 (good), one wrong = 2 (hard), otherwise 1 (forgot). No questions: heard through, good.
// read: the learner read it instead of listening (outside the literacy course) — weaker evidence that it
// can be followed by ear, so at most 2: it comes back sooner.
export function gistRating(correct, total, { read = false } = {}) {
  const cap = read ? 2 : 3;
  if (!(total > 0)) return cap;
  const wrong = total - Math.max(0, Math.min(total, correct));
  if (wrong === 0) return cap;
  return wrong === 1 && total >= 2 ? 2 : 1;
}

// The order the options of a gist question are shown in: a stable shuffle of 0…n-1 for a seed. A story has
// about three questions and is heard again about nine times in three months, so each question comes back
// often; in a fixed order its answer would be remembered by position, and the rating would drift up to
// "good" whatever was understood.
export function optionOrder(n, seed) {
  let x = (Number(seed) >>> 0) || 1;
  const rnd = () => { // mulberry32
    x = (x + 0x6d2b79f5) >>> 0;
    let r = Math.imul(x ^ (x >>> 15), 1 | x);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const out = Array.from({ length: Math.max(0, n | 0) }, (_, i) => i);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
// The seed for one showing of a question: the text, the question, and which re-listen this is.
export const optionSeed = (id, question, round) => [...`${id}#${question}#${round}`].reduce((a, ch) => (Math.imul(a, 31) + ch.codePointAt(0)) >>> 0, 17);

// The rate of a re-listen: the learner's own on the first one, a little faster after that.
export const listenRate = (cs, id, base = 1) => Math.min(1.5, base * (metaOf(cs, id).n >= 1 ? FASTER : 1));

// A re-listen is done: the card is rated from the gist score and held to 2–90 days. `asked`: how many of
// the questions were used, so the next re-listen asks the following ones; `read`: read instead of heard
// (see gistRating). Returns { rating, card, xp }.
export function finishListen(course, cs, id, { correct = 0, total = 0, asked = total, read = false } = {}, now = Date.now(), rng = Math.random) {
  const rating = gistRating(correct, total, { read: read && !course.script });
  const card = ratePseudo(cs, PKG, id, rating, now, { rng, minDays: MIN_DAYS, maxDays: MAX_DAYS });
  const meta = listenBox(cs).meta;
  const m = (meta[id] = { ...metaOf(cs, id) });
  const n = sourceById(course, id)?.questions.length || 0;
  m.n += 1;
  m.ts = now;
  m.q = n ? (m.q + asked) % n : 0;
  return { rating, card, xp: 2 + Math.max(0, correct) };
}

// A library text's first round (listen, questions, listen while reading) is done: it goes on the
// re-listen schedule, first due in two days. A text already on it counts as a re-listen.
export function finishText(course, cs, id, { correct = 0, total = 0 } = {}, now = Date.now(), rng = Math.random) {
  if (cardOf(cs, id)) return { ...finishListen(course, cs, id, { correct, total, asked: 0 }, now, rng), first: false };
  const card = addPseudo(cs, PKG, id, now, { due: dayStart(now) + FIRST_DAYS * DAY });
  listenBox(cs).meta[id] = { ...metaOf(cs, id), ts: now };
  return { rating: null, card, xp: 3 + Math.max(0, correct), first: true };
}

// A story finished from the course map (story.js): the first time, its card is made (due in two days);
// a replay is a re-listen like any other, rated from its questions.
export function heardStory(course, cs, unitId, { correct = 0, total = 0 } = {}, { first = false } = {}, now = Date.now(), rng = Math.random) {
  if (first || !cardOf(cs, unitId)) { syncCards(course, cs); return null; }
  return finishListen(course, cs, unitId, { correct, total, asked: 0 }, now, rng);
}

// ── Planning ─────────────────────────────────────────────────────────────────
export function audioMs(lines, lang = '', rate = 1, { read = false } = {}) {
  const n = lines.reduce((a, l) => a + tokens(typeof l === 'string' ? l : l.t || '', lang).length, 0);
  return Math.round((n / ((read ? READ_WPS : WPS) * rate)) * 1000 + lines.length * LINE_GAP + 500);
}

// How long a step will take: a re-listen is heard once and asks two questions; a text's first round is
// heard (or read) twice and asks up to three.
export function estimateMs(course, src, kind = 'listen', rate = 1) {
  const once = audioMs(src.lines, course.lang, rate, { read: !!course.script });
  if (kind === 'text') return once * 2 + Math.min(TEXT_QS, src.questions.length) * Q_MS + 20000;
  return once + Math.min(GIST, src.questions.length) * Q_MS + 15000;
}

// The most time one step books: two and a half times its estimate (a slow reader, a question heard again),
// at least a minute and a half, and never more than a new story's 4 minutes (6 for a text's first round,
// which is heard twice). Time left idle on its screen beyond that is not listening, and must not count as
// such (ROADMAP B19) nor push the session past its minutes.
export const capMs = (kind, est) => Math.round(Math.min(kind === 'text' ? 360000 : 240000, Math.max(90000, 2.5 * est)));

// The step a session plays for a source: a re-listen, or a library text's first round.
export function stepFor(course, cs, src, { rate = 1 } = {}) {
  const kind = src.kind === 'text' && !heard(cs, src) ? 'text' : 'listen';
  const est = estimateMs(course, src, kind, kind === 'listen' ? listenRate(cs, src.id, rate) : rate);
  // Time is booked as connected listening (reading, in the literacy course).
  return { kind, id: src.id, ms: est, timeKind: course.script ? 'reading' : 'listen', maxMs: capMs(kind, est) };
}

// What to hear in a session, within budgetMs: a text not heard yet (one a session, the first in teaching order),
// then the listen cards that are due (most forgotten first), then — when `early` and room is left — a story heard
// again before it is due. An unread text comes first: after the due re-listens it rarely fitted, and half the
// library was never heard (MEAS-3). A step longer than the room may still come when it is the only one
// (LONG_STEP: `stretch`), and then nothing else does. The second step goes later in the session, so the
// listening is not one block. Every step is marked `giveWay`: listening comes every day, so in a session whose
// packages have room for one step only, a scene or the week's quick-fire may take its place (js/engine.js
// ONE_STEP_ROOM_MS).
export function planListening(course, cs, now, { budgetMs = Infinity, rate = 1, skip = new Set(), early = true, earlyUpto = Infinity, max = 2, at } = {}) {
  const picks = [];
  const seen = new Set(skip);
  let left = budgetMs, alone = false;
  const take = (src) => {
    if (alone || picks.length >= max || seen.has(src.id)) return;
    const st = stepFor(course, cs, src, { rate });
    seen.add(src.id);
    if (st.ms > left) {
      if (picks.length || !(st.ms <= LONG_STEP * left)) return;
      alone = true;
      picks.push({ ...st, stretch: true });
      return;
    }
    left -= st.ms;
    picks.push(st);
  };
  for (const src of unreadTexts(course, cs)) {
    take(src);
    if (picks.length) break;
  }
  for (const src of dueListens(course, cs, now)) take(src);
  if (early) {
    for (const src of earlyListens(course, cs, now)) {
      if (picks.reduce((a, p) => a + p.ms, 0) >= earlyUpto) break;
      take(src);
    }
  }
  return picks.map((p, i) => ({ ...p, giveWay: true, at: at ?? (i === 0 ? undefined : 'later') }));
}

// ── The daily slot and the filler (js/registry.js) ──────────────────────────
// Slot: after the warm-up, within SHARE of the session (and the engine's shared cap), two steps in ten minutes
// and one more for every five beyond (stepsFor), never in the three-minute catch-up, and with sound off only in
// the literacy course (where the texts are read). On a day that has a new story, the story takes the place of
// STORY_STEPS steps — in ten minutes it is that day's connected listening — except in the literacy course, where a
// unit's new text is short and reading volume is what the course is for. When the steps planned are short — under
// a fifth of the session together (EARLY_UPTO: the early units' re-listens of about a minute each) — one more comes,
// marked `spare`: the engine plans it last, in room no other package asked for (js/engine.js planSlots). Without it
// Spanish, whose early stories are the shortest, had 18.7–19.3% connected listening in weeks 3–8 (simulated at 10
// minutes, seeds 3/5/7); with it 20.1–20.3%, every course 20.2–20.8% on average, new items a day as many as before.
export function provideListening(ctx) {
  const { course, cs, now = Date.now(), mode = 'daily', catchUp = false, story = null, tog = null, budgetMs = Infinity } = ctx;
  tagStory(ctx);
  if (mode !== 'daily' || catchUp) return null;
  if (!course.script && tog && tog.audio === false) return null;
  const max = stepsFor(ctx.minutes) - (!course.script && (story || storyToday(cs, now)) ? STORY_STEPS : 0);
  if (max <= 0) return null;
  syncCards(course, cs);
  const upto = EARLY_UPTO * (Number(ctx.minutes) || 10) * 60000;
  const steps = planListening(course, cs, now, { budgetMs, rate: ctx.rate || 1, early: ctx.early !== false, earlyUpto: upto, max: max + 1 });
  if (steps.length > max) {
    if (steps.slice(0, max).reduce((a, s) => a + s.ms, 0) < upto) steps[max] = { ...steps[max], spare: true };
    else steps.length = max;
  }
  if (!steps.length) return null;
  // The second step goes about 40% of the way through what is planned: apart from the first, and early
  // enough to be reached once retries and new items' first recalls have been slotted in before it.
  const later = Math.round((ctx.steps?.length || 0) * 0.4);
  return steps.map((s) => (s.at === 'later' ? { ...s, at: later } : s));
}

// The day's new story is the biggest share of connected listening (ROADMAP B19), but engine.js plans it
// without a kind of time. The slot is asked right after, and is handed the plan's own step objects: it tags
// the story step, so its minutes are booked as listening (reading, in the literacy course). Only a story
// step with no kind yet is touched. A bridge until engine.js tags it where it plans it (W1-E):
//   steps.splice(…, 0, { kind: 'story', unit: story, timeKind: course.script ? 'reading' : 'listen' })
export function tagStory(ctx) {
  if (!ctx?.story || !Array.isArray(ctx.steps)) return;
  for (const st of ctx.steps) {
    if (isObj(st) && st.kind === 'story' && st.unit === ctx.story && !st.timeKind) st.timeKind = ctx.course?.script ? 'reading' : 'listen';
  }
}

// Filler, when the day's plan has run out: the listen cards due soonest (heard again, also early), then texts
// not heard yet — never something heard in the last two days (MIN_DAYS: the card just heard would otherwise stay
// the soonest and come back every day) or already in this session. Also after the planned listening is done. Up
// to FILL_STEPS, as far as the time left allows (the first always): the engine asks each filler once a session,
// and with one re-listen a learner who had finished the course's items saw sessions end minutes early (fix plan:
// Russian from month 8, Spanish at 20 minutes).
export const FILL_STEPS = 2;
export function fillListening(ctx) {
  const { course, cs, now = Date.now(), tog = null } = ctx;
  if (!course.script && tog && tog.audio === false) return null;
  syncCards(course, cs);
  const inSession = new Set((ctx.steps || []).map((s) => s.id).filter(Boolean));
  for (const s of ctx.session?.queue || []) if (s.id) inSession.add(s.id);
  // (a listening step still waiting in the session comes first)
  const isListen = (s) => s && (s.kind === 'listen' || s.kind === 'text');
  if ((ctx.session?.queue || []).some(isListen)) return null;
  const cards = cs.ext?.[PKG]?.cards || {};
  const rested = dayStart(now) - (MIN_DAYS - 1) * DAY;
  const soonest = sources(course)
    .filter((s) => cards[s.id] && heard(cs, s) && lastHeard(cs, s.id) < rested && !inSession.has(s.id))
    .sort((a, b) => cards[a.id].due - cards[b.id].due);
  const list = [...soonest, ...unreadTexts(course, cs).filter((s) => !inSession.has(s.id))];
  // (the time left, when the session keeps it: its minutes less what has been spent)
  const spent = ctx.session?.stats?.elapsed, total = Number(ctx.minutes) * 60000;
  let left = total > 0 && Number.isFinite(spent) ? total - spent : Infinity;
  const out = [];
  for (const src of list) {
    if (out.length >= FILL_STEPS) break;
    const st = stepFor(course, cs, src, { rate: ctx.rate || 1 });
    if (out.length && st.ms > left) break;
    left -= st.ms;
    out.push(st);
  }
  return out.length ? (out.length === 1 ? out[0] : out) : null;
}

export const LISTEN_SLOT = { priority: 10, maxShare: SHARE, provide: provideListening, fill: fillListening };

// Registers the slot and the sanitizer once (js/views/listen.js at app start; tests and simulations).
let registered = false;
export function registerListening() {
  if (registered) return;
  registered = true;
  registerSlot(PKG, LISTEN_SLOT);
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanListen);
}

// "Shadow 2 lines" (B6, recorded with js/record.js): which two lines to say after the voice — the lines
// that held a missed answer first, then the lines the content marks as worth saying (use: true), then the
// fullest lines of 3–9 words. Never a line that is wrong on purpose (nx). Indices, in the text's order.
export function shadowLines(lines, missed = new Set(), lang = '', k = 2) {
  const n = (l) => tokens(l.t || '', lang).length;
  const ok = lines.map((l, i) => ({ l, i, n: n(l) })).filter((x) => !x.l.nx && x.n >= 2);
  const score = (x) => (missed.has(x.i) ? 1000 : 0) + (x.l.use === true ? 100 : 0) + (x.n >= 3 && x.n <= 9 ? 10 + x.n : 0);
  return ok.sort((a, b) => score(b) - score(a) || a.i - b.i).slice(0, k).map((x) => x.i).sort((a, b) => a - b);
}

// For the listen screen: the date it is due next (or null), and how many times it was heard.
export function dueAt(cs, id) {
  const c = cardOf(cs, id);
  return c ? c.due : null;
}
export const timesHeard = (cs, src) => (heard(cs, src) ? 1 : 0) + metaOf(cs, src.id).n;
