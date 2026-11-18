// The hands-free audio walk (W2-H, ROADMAP B14): what is played, in which order, with which pauses, at which
// speed, and what a spoken answer may change. Pure: no DOM, loads in Node. The screen is js/views/walk.js.
//
// Why it exists: ten minutes a day is about 61 hours a year, so listening volume has to come from outside them
// (ROADMAP §2: about 20 minutes on the way somewhere). Pimsleur's anticipation format — hear the meaning, say
// it in the pause, hear it said — is retrieval practice, and that is borrowed; its fixed schedule is not
// (§3): FSRS keeps deciding what is due. TTS did about as well as a human voice for comprehension (Bione &
// Cardoso 2020), so the device voices are enough.
//
// What is played — known material only, nothing new:
//   prod   a production card: the meaning (a Hebrew or English voice) · 1.5 s + 0.5 s per word to say it ·
//          the target at 1× · a 2 s gap · the target again, at the walk's speed
//   comp   a comprehension card: the target · a 2 s gap · the meaning
//   qa     a question the learner can answer (answer-it): the question · 4 s to answer · a model answer
//   story  one finished conversation (or a library text already heard), straight through
// Due cards first (most forgotten first), then known cards that are not due, until the walk's length is
// filled: a walk with only due cards would last two minutes on most days.
//
// The honest rule: FSRS changes only when the microphone is on, the card is due and the recogniser graded
// the answer (heard it, and could tell right from wrong — and a wrong answer only at a second try, never a
// cut-off one). Otherwise nothing is rescheduled — hearing an answer is no evidence of having recalled it —
// and the time is extra listening, kept apart from the daily practice (WALK_KIND, bookExtra).
//
// Stored (registerWalk): cs.ext.walk = { weeks, wk, n, last, story, played }   per course: weeks walked (the
//   speed rule), the last week counted, walks counted, when the last one was counted, the conversation the
//   last walk played, and the conversations walks played (oldest first: walks take turns through them);
// state.ext.walk = { mic, min }   global: the screen's two choices (answer into the microphone, minutes);
// days[k].kinds[course].walk   the walk's extra listening, in ms (bookExtra).

import { DAY, dayStart, dayKey, addDays, review, cardR } from './srs.js';
import { words, fold, checkSpoken, allKnown, answerForms, nearMiss } from './grade.js';
import { syncOwn, quickQuestions, activeCard, parseCid, answerable, promptOf, withName, meaningWithName, retentionOf, recordMiss, drillModel } from './engine.js';
import { pointsFor } from './motivation.js';
import * as L from './listen.js';
import { registerSanitizer, sanitizer } from './registry.js';

export const PKG = 'walk';
// The mode name reserved for it (js/registry.js RESERVED.modes): the walk is its own screen, #/walk.
export const MODE = 'audio';
// Lengths offered (minutes): ROADMAP §2 plans 15–20 minutes of hands-free listening; 10 for a short way.
export const MINUTES = [10, 15, 20];
export const DEFAULT_MIN = 15;
// Pauses (ms). The learner's turn after a meaning: 1.5 s + 0.5 s per word of the answer (ROADMAP B14).
export const PAUSE_BASE = 1500, PAUSE_WORD = 500;
// Between the target and the target again, and between a heard sentence and its meaning.
export const GAP = 2000;
// The learner's turn after a heard question.
export const ANSWER_PAUSE = 4000;
// Between two entries, and between the lines of a conversation.
export const BETWEEN = 1200, LINE_GAP = 350;
// With the microphone on, the recogniser listens this much longer than the pause: starting to speak takes a
// moment, and a recogniser stops by itself on silence anyway.
export const MIC_EXTRA = 2500;
// …and is not stopped while words are still arriving (heard in the last MIC_TAIL ms): an answer cut off by the
// app's own timer is not an answer. At most MIC_MORE longer for that. A recogniser that has not finished
// MIC_HANG after that is given up on (one that never ends would silence a walk nobody is looking at).
export const MIC_TAIL = 1000, MIC_MORE = 4000, MIC_HANG = 3000;
// Conversations remembered as played on a walk (cs.ext.walk.played), for walks to take turns through them.
export const PLAYED_MAX = 60;
// Speed (judgement, ROADMAP B14): about 0.05× faster for every week walked, up to 1.2×.
export const SPEED_STEP = 0.05, SPEED_MAX = 1.2;
// A walk counts for the speed rule (and as a walk) once this much of it was heard: starting one and closing
// it must not make the next one faster.
export const MIN_WALK_MS = 3 * 60000;
// Device voices say about 2.5 words a second at rate 1 (as js/listen.js plans with).
const WPS = 2.5, SAY_EXTRA = 300;
// The order kinds take turns in, so that a walk is not twenty sentences to say in a row.
const TURNS = ['prod', 'qa', 'prod', 'comp'];

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nat = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
const round2 = (x) => Math.round(x * 100) / 100;

// ── Where it is offered ──────────────────────────────────────────────────────
// Not in a literacy course (Russian reading and writing): its learners already speak the language, and its
// practice is reading and spelling, which cannot be done with the eyes on the street.
export const walkOffered = (course) => !!course && !course.script;
// Offered, and something is known to play (a card reviewed at least once).
export const walkReady = (course, cs) => walkOffered(course) && !!cs && Object.values(cs.cards || {}).some((c) => c && c.reps > 0);

// ── Pauses and lengths ───────────────────────────────────────────────────────
export const wordsIn = (text, lang = '') => words(String(text || ''), lang).split(' ').filter(Boolean).length;
// The learner's turn to say a sentence: 1.5 s, and half a second for each of its words.
export const answerPause = (target, lang = '') => PAUSE_BASE + PAUSE_WORD * Math.max(1, wordsIn(target, lang));
// How long a line takes to say (for planning only: the voice decides).
export const speechMs = (text, rate = 1, lang = '') => Math.round((1000 * Math.max(1, wordsIn(text, lang))) / WPS / Math.max(0.5, rate)) + SAY_EXTRA;
// An entry's length: what is said, the pauses, the gap before the next one. mic: the answer pauses listen longer.
export function entryMs(entry, { rate = 1, mic = false, lang = '' } = {}) {
  let ms = BETWEEN;
  for (const s of entry.segs) {
    if (s.say) ms += speechMs(s.say, (s.rate || 1) * (s.voice === 'target' ? rate : 1), s.voice === 'target' ? lang : '');
    if (s.pause) ms += s.pause + (s.answer && mic ? MIC_EXTRA : 0);
  }
  return ms;
}

// ── Speed ────────────────────────────────────────────────────────────────────
// A week is a block of seven days (by the 04:00 day rollover the rest of the app uses).
export const weekOf = (ts) => Math.floor(dayStart(ts) / (7 * DAY));
// The walk's speed, as a factor on the learner's own rate: 1× in the first week walked, +0.05 for every
// earlier week in which a walk was heard, up to 1.2×. Weeks walked, not weeks of the calendar: speed follows
// practice, and a learner back after months is not met at full speed by a walk taken once in spring.
export function walkSpeed(box, now = Date.now()) {
  const weeks = nat(box?.weeks);
  const before = Math.max(0, weeks - (weeks && box.wk === weekOf(now) ? 1 : 0));
  return round2(Math.min(SPEED_MAX, 1 + SPEED_STEP * before));
}
// A walk heard: counted once `ms` of it was heard (MIN_WALK_MS), and the week with it. The screen calls it as
// soon as that much was heard (a walk ended by closing the app still counts), once per walk. story: what it
// played (noteStory). Returns the box.
export function noteWalk(cs, ms, now = Date.now(), { story = '' } = {}) {
  const box = walkBox(cs);
  if (story) noteStory(cs, story);
  if (!(ms >= MIN_WALK_MS)) return box;
  const wk = weekOf(now);
  if (box.wk !== wk) { box.weeks = nat(box.weeks) + 1; box.wk = wk; }
  box.n = nat(box.n) + 1;
  box.last = now;
  return box;
}
// A conversation played to its end on a walk: the last one, and last in the order walks take turns in.
export function noteStory(cs, id) {
  const box = walkBox(cs);
  if (typeof id !== 'string' || !id) return box;
  box.story = id;
  box.played = [...(Array.isArray(box.played) ? box.played : []).filter((x) => x !== id), id].slice(-PLAYED_MAX);
  return box;
}

// ── Time ─────────────────────────────────────────────────────────────────────
// The walk comes on top of the daily practice (ROADMAP §2: ten minutes, and about twenty hands-free), so its
// time that counted as no review is kept apart from the app's practice time: booked by kind only, under a kind
// of its own, days[k].kinds[course].walk — not in the day's or the course's totals (days[k].ms, .by). Those are
// the daily goal and Home's ring, the streak, and the measured pace (store.pace: exercises a minute): a walk
// with the microphone off would otherwise meet the goal, keep the streak, and cut the pace, and with it the
// reviews and new items of the next session. (Time outside the app is booked the same way, js/kit.js.) Nor is
// it 'listen-extra', which the Listen screen counts as connected listening: most of a walk is single taught
// sentences. An entry whose answer counted as a review is practice (addTime with no kind), as its logged
// attempt is.
export const WALK_KIND = 'walk';
export const timeKindOf = (result) => (result?.rescheduled ? null : WALK_KIND);
// Books ms of a walk's extra listening in days (state.days): its kind only.
export function bookExtra(days, courseId, ms, now = Date.now()) {
  if (!days || !courseId || !(ms > 0)) return;
  const d = (days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  const box = ((d.kinds ||= {})[courseId] ||= {});
  box[WALK_KIND] = (box[WALK_KIND] || 0) + ms;
}
// Minutes of walk listening in a course over the last `span` days (today included; Infinity: all of them), for
// a screen that shows where the time goes (B19: extra listening).
export function walkMinutes(days, courseId, { span = 7, now = Date.now() } = {}) {
  let ms = 0;
  if (span === Infinity) for (const d of Object.values(days || {})) ms += d?.kinds?.[courseId]?.[WALK_KIND] || 0;
  else for (let i = 0; i < span; i++) ms += days?.[dayKey(addDays(now, -i))]?.kinds?.[courseId]?.[WALK_KIND] || 0;
  return Math.round(ms / 60000);
}

// ── Listening for an answer ──────────────────────────────────────────────────
// Whether the recogniser should be stopped now, `elapsed` ms after it started, `sinceSound` ms after it last
// heard words: at the end of the pause and MIC_EXTRA, unless words are still arriving, and never later than
// MIC_MORE after that.
export function stopListening({ elapsed, sinceSound = Infinity, pause }) {
  const end = pause + MIC_EXTRA;
  if (elapsed < end) return false;
  if (elapsed >= end + MIC_MORE) return true;
  return !(sinceSound < MIC_TAIL);
}
// When a recogniser that has not finished is given up on (ms after it started).
export const listenLimit = (pause) => pause + MIC_EXTRA + MIC_MORE + MIC_HANG;

// ── Stored state ─────────────────────────────────────────────────────────────
export function walkBox(cs) {
  const ext = (cs.ext ||= {});
  return isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
}
// The sanitizer: per course the speed record, globally the screen's choices; anything else is dropped.
export function cleanWalk(raw, { scope = 'course' } = {}) {
  if (!isObj(raw)) return undefined;
  if (scope === 'global') return { mic: raw.mic === true, min: MINUTES.includes(raw.min) ? raw.min : DEFAULT_MIN };
  const out = { weeks: nat(raw.weeks), n: nat(raw.n), last: Number.isFinite(raw.last) && raw.last > 0 ? raw.last : 0 };
  if (Number.isInteger(raw.wk)) out.wk = raw.wk;
  if (typeof raw.story === 'string' && raw.story.length <= 120) out.story = raw.story;
  if (Array.isArray(raw.played)) {
    const ids = [...new Set(raw.played.filter((x) => typeof x === 'string' && x && x.length <= 120))].slice(-PLAYED_MAX);
    if (ids.length) out.played = ids;
  }
  return out;
}
export function registerWalk() {
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanWalk);
}
// The screen's choices (state.ext.walk), with their defaults.
export const choicesOf = (ext) => cleanWalk(isObj(ext?.[PKG]) ? ext[PKG] : {}, { scope: 'global' });

// ── The voice of the meanings ────────────────────────────────────────────────
// The meanings are said in the interface language: a Hebrew (he-IL) voice for a Hebrew interface, else English
// (an English interface, or no Hebrew voice on the phone — the screen says so). has(lang) → whether the phone
// has a voice for it (true / false / null for not known yet, taken as no).
// Returns { lang: 'he-IL' | 'en-US' | null, ui: 'he' | 'en' | null, fallback }: fallback when a Hebrew
// interface hears English; lang null when there is no voice for either (no sentences to say then).
export function promptVoice(ui, has) {
  if (ui === 'he' && has('he-IL') === true) return { lang: 'he-IL', ui: 'he', fallback: false };
  if (has('en-US') === true) return { lang: 'en-US', ui: 'en', fallback: ui === 'he' };
  return { lang: null, ui: null, fallback: ui === 'he' };
}

// ── The playlist ─────────────────────────────────────────────────────────────
// Segments, in order: { say, voice: 'target' | 'prompt', rate?, who?, step } is spoken (rate: a factor on the
// learner's own rate; the meanings are said at 1); { pause, answer?, step } waits (answer: the learner's turn,
// where the microphone listens). step names the moment for the screen: prompt, answer, model, gap, again,
// hear, meaning, question, line.

// The meaning the learner translates from, in the voice's language (a woman's prompt in Hebrew, their name).
function meaningOf(item, ui, me) {
  return meaningWithName(promptOf(item, ui, me), ui, me, item);
}

// (the target in the learner's own gender where a drill or a line has both — "Je suis très contente." for a woman —
// as the session's answer screen says it: engine.js drillModel, the line said from its meaning)
function prodEntry(course, item, card, { ui, screen, me, speed }) {
  const target = withName(drillModel(item, me, [], course.lang, { ex: 'speak', ui: ui || screen }), course, me, item);
  const meaning = meaningOf(item, ui, me);
  return {
    kind: 'prod', id: item.id, item, target, meaning,
    segs: [
      { say: meaning, voice: 'prompt', step: 'prompt' },
      { pause: answerPause(target, course.lang), answer: true, step: 'answer' },
      { say: target, voice: 'target', rate: 1, step: 'model' },
      { pause: GAP, step: 'gap' },
      { say: target, voice: 'target', rate: speed, step: 'again' },
    ],
  };
}

function compEntry(course, item, card, { ui, screen, me, speed }) {
  const target = withName(item.t, course, me, item);
  const meaning = meaningOf(item, ui || screen, me);
  return {
    kind: 'comp', id: item.id, item, target, meaning,
    segs: [
      { say: target, voice: 'target', rate: speed, step: 'hear' },
      { pause: GAP, step: 'gap' },
      // (no voice for the meanings: it is shown, for as long as it would take to say)
      ui ? { say: meaning, voice: 'prompt', step: 'meaning' } : { pause: GAP, step: 'meaning' },
    ],
  };
}

// The answers a heard question takes (all listed ones), and the model answer said after the pause: one the
// learner has met, else the first listed.
function qaEntry(course, cs, item, card, { ui, screen, me, speed }) {
  const all = course.replies?.[item.id] || [];
  const model = all.find((r) => !r.lit && cs.intro[r.id]) || all.find((r) => r.lit) || all[0];
  const said = withName(model.t, course, me, model.lit ? null : model);
  const meaning = meaningOf(item, ui || screen, me);
  return {
    kind: 'qa', id: item.id, item, target: withName(item.t, course, me, item), meaning, model: said, accept: all,
    segs: [
      { say: withName(item.t, course, me, item), voice: 'target', rate: speed, step: 'question' },
      { pause: ANSWER_PAUSE, answer: true, step: 'answer' },
      { say: said, voice: 'target', rate: speed, step: 'model' },
    ],
  };
}

export function storyEntry(src, { speed = 1 } = {}) {
  const segs = [];
  src.lines.forEach((l, i) => {
    if (i) segs.push({ pause: LINE_GAP, step: 'line', line: i });
    segs.push({ say: l.t, voice: 'target', rate: speed, who: l.who || '', step: 'line', line: i });
  });
  return { kind: 'story', id: src.id, src, title: src.title, cast: [...new Set(src.lines.map((l) => l.who || ''))], segs };
}

// The conversation of the walk: one already heard (a finished story, or a library text heard once). Walks take
// turns through them: first one never played on a walk, else the one a walk played longest ago (played: ids,
// oldest first — cs.ext.walk.played); among those, the one due soonest for hearing again, then the one heard
// longest ago. Never the one the last walk played when there is another. null when none is finished yet.
export function pickStory(course, cs, now = Date.now(), { last = cs?.ext?.[PKG]?.story || '', played = cs?.ext?.[PKG]?.played || [] } = {}) {
  const heard = L.openSources(course, cs).filter((s) => L.heard(cs, s));
  if (!heard.length) return null;
  const order = new Map((Array.isArray(played) ? played : []).map((id, i) => [id, i]));
  const walked = (s) => (order.has(s.id) ? order.get(s.id) : -1);
  const dueOf = (s) => L.dueAt(cs, s.id) ?? Infinity;
  const sorted = heard.slice().sort((a, b) => walked(a) - walked(b) || dueOf(a) - dueOf(b) || L.lastHeard(cs, a.id) - L.lastHeard(cs, b.id) || a.at - b.at);
  return sorted.find((s) => s.id !== last) || sorted[0];
}

// Can this card be played, and how? An item that is not known yet (no review), a letter (literacy: there is no
// letter to hear without seeing it), a grammar drill (its prompt is a sentence to change, said in the
// language: it needs the screen) and a sentence saved without a meaning are left out.
function playable(course, cs, id, card, me) {
  if (!card || !(card.reps > 0)) return null;
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item || !cs.intro[item.id] || item.k === 'l' || item.k === 'd') return null;
  if (!item.en && !item.he) return null;
  if (!activeCard(course, cs, id, me)) return null;
  return { item, type };
}

// The walk's playlist for a learner now. Options: minutes (its length), ui (the interface language), prompt
// (promptVoice(): which voice says the meanings), me (About me), speed (walkSpeed), rate (the learner's own
// rate, for the estimates), mic (the answer pauses listen longer), last (the conversation the last walk
// played; by default the one saved). Returns { entries, ms, counts: { prod, comp, qa, story }, due } — due:
// entries of due cards. Each entry: { kind, id, cid?, due?, item?, target?, meaning?, model?, segs, ms }.
export function buildPlaylist(course, cs, { now = Date.now(), minutes = DEFAULT_MIN, ui = 'en', prompt = null, me = null, speed = 1, rate = 1, mic = false, last = cs?.ext?.[PKG]?.story || '' } = {}) {
  const empty = { entries: [], ms: 0, counts: { prod: 0, comp: 0, qa: 0, story: 0 }, due: 0 };
  if (!walkOffered(course) || !cs) return empty;
  const voice = prompt || { lang: null, ui: null };
  // (ui: the language the meanings are said in; screen: the interface's, for a meaning only shown)
  const opts = { ui: voice.ui, screen: ui, me, speed };
  const budget = Math.max(1, minutes) * 60000;
  const size = { rate, mic, lang: course.lang };
  const lists = { prod: [], comp: [], qa: [] };

  // Questions the learner can answer — heard and answered — with the card their heard answer reviews.
  // (most forgotten first, as quickQuestions gives them)
  const qaCards = new Set();
  for (const { id, item } of quickQuestions(course, cs, me, now)) {
    const card = cs.cards[id];
    if (!playable(course, cs, id, card, me)) continue;
    qaCards.add(id);
    lists.qa.push({ ...qaEntry(course, cs, item, card, opts), cid: id, due: card.due <= now });
  }
  // Every other known card, due or not: production (only with a voice for the meanings) and comprehension.
  // (the learner's own sentences are items too, as in a session)
  syncOwn(course, cs);
  for (const [id, card] of Object.entries(cs.cards)) {
    if (qaCards.has(id)) continue;
    const p = playable(course, cs, id, card, me);
    if (!p) continue;
    if (p.type === 'prod' && !voice.lang) continue;
    // (a question's comprehension card is its heard answer: in the qa list, or left for the session)
    if (p.type === 'comp' && answerable(course, cs, p.item)) continue;
    const make = p.type === 'prod' ? prodEntry : compEntry;
    lists[p.type].push({ ...make(course, p.item, card, opts), cid: id, due: card.due <= now, r: cardR(card, now) });
  }
  // Most forgotten first (r: the chance of recalling it now), the card id breaking ties so the order is stable.
  const byNeed = (a, b) => a.r - b.r || (a.cid < b.cid ? -1 : 1);
  lists.prod.sort(byNeed);
  lists.comp.sort(byNeed);

  // The conversation goes in first (it is the one thing a walk always has, once there is one), if it fits.
  const src = pickStory(course, cs, now, { last });
  let story = src ? storyEntry(src, { speed }) : null;
  if (story) story.ms = entryMs(story, size);
  if (story && story.ms > budget * 0.6) story = null;
  let total = story ? story.ms : 0;

  // Then the cards, taking turns by kind: every due card first, then known ones that are not due.
  // One entry per item: a sentence said from its meaning is not heard again as a sentence to understand.
  const out = [];
  const seen = new Set();
  for (const wantDue of [true, false]) {
    const queues = Object.fromEntries(Object.entries(lists).map(([k, list]) => [k, list.filter((e) => e.due === wantDue)]));
    for (let turn = 0; total < budget && Object.values(queues).some((q) => q.length); turn++) {
      // (a kind's turn goes to its next item not in the walk yet — the lists are sorted alike, so the item at
      // its front is often one another kind just took; a kind with nothing left gives its turn to the next)
      const q = queues[TURNS[turn % TURNS.length]];
      let e = q.shift();
      while (e && seen.has(e.id)) e = q.shift();
      if (!e) continue;
      e.ms = entryMs(e, size);
      // (one that does not fit leaves room for a shorter one)
      if (total + e.ms > budget) continue;
      seen.add(e.id);
      out.push(e);
      total += e.ms;
    }
  }
  // The conversation in the middle: a break between the sentences, and heard even when the walk ends early.
  if (story) out.splice(Math.ceil(out.length / 2), 0, story);
  const counts = { prod: 0, comp: 0, qa: 0, story: 0 };
  for (const e of out) counts[e.kind]++;
  return { entries: out, ms: total, counts, due: out.filter((e) => e.due).length };
}

// ── A spoken answer ──────────────────────────────────────────────────────────
// The recogniser is a rough judge, and on a walk nobody looks at the screen to overrule it, so an answer is
// marked wrong only on firm evidence — firmer than in a session, where a first miss gets a second try and
// the learner can overrule:
//   right       one of the answers (rating 3), at either try.
//   wrong       real words of the language that are not the answer, heard at the second try (rating 1). At
//               the first try such an answer gets a second one instead (retry: the prompt is said again), as
//               in a session. In a heard question, wrong only when it reached for a listed answer and missed
//               it (js/grade.js nearMiss): any other answer in real words is the learner's own, which the app
//               cannot check.
//   not graded  nothing heard; not words of the language (traffic, a misheard answer); or only part of an
//               answer — its words in order, but not all of them ("Me llamo" for "Me llamo Dani"): cut off by
//               a late start, the wind or the end of the pause, it is no evidence either way.
// Returns { graded, ok, rating, heard, retry, part }.
export function judgeAnswer(entry, guesses, course, { again = false } = {}) {
  const heard = (guesses || []).find((g) => String(g || '').trim()) || '';
  const none = { graded: false, ok: false, rating: 0, heard, retry: false, part: false };
  if (!heard || !entry || (entry.kind !== 'prod' && entry.kind !== 'qa')) return none;
  const list = (guesses || []).filter((g) => String(g || '').trim());
  const right = (r) => ({ ...none, graded: true, ok: true, rating: 3, heard: r.heard });
  // (wrong: at the first try a second one, at the second the review)
  const wrong = (said) => (again ? { ...none, graded: true, rating: 1, heard: said } : { ...none, retry: true, heard: said });
  if (entry.kind === 'prod') {
    const item = entry.item;
    const targets = [entry.target, item.t, ...(item.alt || []), ...(item.hom || [])];
    const r = checkSpoken(list, targets, course.lang, course.lexicon, { prompt: item.en, ownName: !item.x });
    if (r.ok) return right(r);
    if (list.some((g) => partOf(g, targets, course.lang))) return { ...none, heard: r.heard, part: true };
    return allKnown(r.heard, course.lexicon, course.lang) ? wrong(r.heard) : { ...none, heard: r.heard };
  }
  const answers = answerForms((entry.accept || []).flatMap((r) => [r.t, ...(r.alt || []), ...(r.hom || [])]), course.lang);
  const r = checkSpoken(list, answers, course.lang, course.lexicon, { prompt: '', anyNumber: true, ownName: true, slots: true });
  if (r.ok) return right(r);
  if (list.some((g) => partOf(g, answers, course.lang))) return { ...none, heard: r.heard, part: true };
  const missed = allKnown(r.heard, course.lexicon, course.lang) && nearMiss(r.heard, answers, course.lang, { question: entry.item.t });
  return missed ? wrong(r.heard) : { ...none, heard: r.heard };
}

// Only part of one of the answers: its words in order (accents aside), but fewer of them — the start, the
// end, or the answer with a word dropped.
export function partOf(heard, targets, lang = '') {
  const split = (x) => words(String(x || ''), lang).split(' ').filter(Boolean).map((w) => fold(w, lang));
  const u = split(heard);
  if (!u.length) return false;
  return targets.some((t) => {
    const w = split(t);
    if (u.length >= w.length) return false;
    let k = 0;
    for (const x of w) if (k < u.length && x === u[k]) k++;
    return k === u.length;
  });
}

// What a walk's answer changes. FSRS only when the microphone is on, the recogniser graded the answer and the
// card is due; then the wrong answer is kept for the mistakes notebook too, as in a session. (An answer the
// learner overruled on screen — "My answer was right" — comes as { graded, ok: true, rating: 2 }, as in a
// session.) Returns
// { rescheduled, rating?, ex?, skills?, xp }: what the screen logs. Mutates cs only when rescheduled.
export function applyAnswer(cs, entry, verdict, { mic = false, now = Date.now(), rng = Math.random, retention = null } = {}) {
  const no = { rescheduled: false, xp: 0 };
  if (!mic || !verdict?.graded || !entry?.cid) return no;
  const card = cs.cards?.[entry.cid];
  if (!card || !(card.reps > 0) || card.due > now) return no;
  const ex = entry.kind === 'qa' ? 'answer-it' : 'speak';
  cs.cards[entry.cid] = review(card, verdict.rating, now, rng, { retention: retentionOf(retention) });
  if (!verdict.ok) recordMiss(cs, entry.cid, { input: verdict.heard, ex }, now);
  const xp = pointsFor({ ex, correct: verdict.ok, rating: verdict.rating, review: true, gapDays: (now - (card.last || now)) / DAY, due: true });
  cs.xp = (cs.xp || 0) + xp;
  return { rescheduled: true, rating: verdict.rating, ex, skills: entry.kind === 'qa' ? ['listen', 'speak'] : ['speak'], xp };
}

// One line about a playlist for the screen: how many of each, and how long.
export const playlistMinutes = (list) => Math.max(1, Math.round((list?.ms || 0) / 60000));
