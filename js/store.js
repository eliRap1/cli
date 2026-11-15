// Persistent state. Everything lives on the device (localStorage); nothing is sent anywhere.

import { dayKey, dayStart, addDays, DAY, RETENTION, RETENTIONS } from './srs.js';
import { streakInfo } from './motivation.js';
import { sanitizer, onSanitizer, registerSanitizer } from './registry.js';
import { cleanPseudoCards } from './pseudo.js';

const KEY = 'daber.v1';
const LOG_MAX = 4000;
// Private modes and some settings block storage entirely: run in memory then, and say so (Home).
let ls = null;
try { ls = globalThis.localStorage || null; ls?.getItem(KEY); } catch { ls = null; }
export const storage = { ok: !!ls, failed: false };

function blank() {
  return {
    v: 1,
    ui: null,
    onboarded: false,
    course: null,
    settings: {
      minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'auto',
      // aiModel '' = the cheapest row of js/ai.js MODELS, which aiModel() there puts in its place. (This file
      // cannot import ai.js for it: ai.js reads the state as it loads, so each would wait for the other.)
      audio: true, mic: true, aiKey: '', aiModel: '',
      retention: RETENTION, // pace (ROADMAP B20): 0.9 steady, 0.85 faster
    },
    courses: {},
    days: {},
    log: [],
    milestones: {},
    plan: null, // { cue, time } — when the learner intends to practise
    backupAt: 0, // last time a backup file was saved
    ext: {}, // feature packages' own global data, ext.<name> (see js/registry.js)
  };
}

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x, d = 0) => (Number.isFinite(x) ? x : d);
const SAFE = /^[a-z][a-z0-9_-]{0,31}$/i;
const CARD_ID = /\|[cp]$/;

// ── the engine's own saved data (W1-E, ROADMAP B3, B16, B25) ─────────────────────────────────────────
// cs.miss[cardId] = { input, ts, ex, c?, gap? }: the last wrong answer per card, for the contrast card before
// a leech's next showing (c: when that contrast was shown; gap: in a gap exercise, the word the gap stood
// for, input being only what was typed in it) and for the mistakes notebook (B16). The newest
// MISS_MAX are kept: an old slip says little about what is hard now.
export const MISS_MAX = 300;
export function cleanMiss(raw) {
  const rows = Object.entries(isObj(raw) ? raw : {})
    .filter(([id, m]) => CARD_ID.test(id) && isObj(m) && Number.isFinite(m.ts))
    .map(([id, m]) => {
      const row = { input: typeof m.input === 'string' ? m.input.slice(0, 300) : '', ts: m.ts, ex: typeof m.ex === 'string' ? m.ex.slice(0, 32) : '' };
      if (Number.isFinite(m.c)) row.c = m.c;
      if (typeof m.gap === 'string' && m.gap) row.gap = m.gap.slice(0, 60);
      return [id, row];
    })
    .sort((a, b) => b[1].ts - a[1].ts)
    .slice(0, MISS_MAX);
  return Object.fromEntries(rows);
}
// cs.track: the units to teach first, in this order, for a goal the learner chose (B25); null = course order.
const UNIT_ID = /^[a-z0-9-]{1,32}$/;
export function cleanTrack(raw) {
  if (!Array.isArray(raw)) return null;
  const ids = [...new Set(raw.filter((x) => typeof x === 'string' && UNIT_ID.test(x)))].slice(0, 300);
  return ids.length ? ids : null;
}
// cs.ext.lat[cardId]: rolling median of the milliseconds from a prompt being ready to the first keystroke or
// the first sound of an answer (B3, used by fluency B15). cs.ext.sched: the engine's bookkeeping —
// credits (implied comprehension credits so far: every third may be kept as a real listening check),
// dict[cardId] (right dictations, Russian literacy), lat5[cardId] (the last few latencies the median is of).
const msOk = (v) => Number.isFinite(v) && v > 0 && v < 3600000;
registerSanitizer('lat', (raw) => {
  if (!isObj(raw)) return undefined;
  return Object.fromEntries(Object.entries(raw).filter(([id, v]) => CARD_ID.test(id) && msOk(v)).map(([id, v]) => [id, Math.round(v)]));
});
registerSanitizer('sched', (raw) => {
  if (!isObj(raw)) return undefined;
  const counts = (o) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(([id, v]) => CARD_ID.test(id) && Number.isInteger(v) && v > 0));
  return {
    credits: Number.isInteger(raw.credits) && raw.credits > 0 ? raw.credits : 0,
    dict: counts(raw.dict),
    lat5: Object.fromEntries(Object.entries(isObj(raw.lat5) ? raw.lat5 : {})
      .filter(([id, v]) => CARD_ID.test(id) && Array.isArray(v))
      .map(([id, v]) => [id, v.filter(msOk).map(Math.round).slice(-5)])
      .filter(([, v]) => v.length)),
  };
});

// cs.ext.own.items: the learner's own sentences (B3, B8; engine addOwnItem), { key, t, en, he, from, ts },
// the newest OWN_MAX kept. Other fields of cs.ext.own (a package's notes about them) are kept as stored.
export const OWN_MAX = 500;
const OWN_KEY = /^[a-z0-9_]{1,40}$/;
const text = (v, n = 200) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
export function cleanOwn(raw) {
  if (!isObj(raw)) return undefined;
  const out = {};
  for (const [k, v] of Object.entries(raw)) if (k !== 'items' && SAFE.test(k) && v !== undefined) out[k] = v;
  const seen = new Set();
  out.items = (Array.isArray(raw.items) ? raw.items : [])
    .filter((o) => isObj(o) && OWN_KEY.test(o.key) && text(o.t) && !seen.has(o.key) && seen.add(o.key))
    .slice(-OWN_MAX)
    .map((o) => ({ key: o.key, t: text(o.t), en: text(o.en), he: text(o.he), from: text(o.from, 32), ts: num(o.ts) }));
  return out;
}
// cs.ext.reply: when each unit's message to answer is due again (pseudo-cards, by unit id) and when the
// last one was answered (B10).
export function cleanReply(raw) {
  if (!isObj(raw)) return undefined;
  const out = { cards: Object.fromEntries(Object.entries(cleanPseudoCards(raw.cards)).filter(([id]) => UNIT_ID.test(id))) };
  if (Number.isFinite(raw.last)) out.last = raw.last;
  return out;
}
// (a package that registered the same name first keeps it: its module loaded before this one)
if (!sanitizer('own')) registerSanitizer('own', cleanOwn);
if (!sanitizer('reply')) registerSanitizer('reply', cleanReply);

// Time is also booked by kind, so Progress can say where it went (ROADMAP B19). Other names are accepted
// as long as they are plain, so a later package does not have to change this file.
export const TIME_KINDS = ['listen', 'speak-open', 'talk-real', 'listen-extra'];
// The kinds that are booked on their own (addKindTime, js/kit.js bookOutside, js/walk.js bookExtra), never in
// the day's or the course's practice time: extra listening (Play all in a row, and what was logged outside the
// app), real conversations logged, and a walk's time that counted as no review. Every other kind is part of the
// practice time as well (addTime with a kind).
export const EXTRA_KINDS = ['listen-extra', 'talk-real', 'walk'];

// A package's data (cs.ext.<name>, state.ext.<name>) is repaired by the sanitizer it registered. Data of a
// package that has not registered yet (its module loads after the saved state) is kept as stored and
// cleaned the moment it registers: dropping it would lose a learner's progress on every page load.
function cleanExt(raw, scope, courseId) {
  const out = {};
  for (const [name, v] of Object.entries(isObj(raw) ? raw : {})) {
    if (!SAFE.test(name) || v === undefined) continue;
    const fn = sanitizer(name);
    let clean = v;
    if (fn) {
      try { clean = fn(v, { scope, courseId }); } catch { clean = undefined; }
    }
    if (clean !== undefined) out[name] = clean;
  }
  return out;
}

// Repairs anything read from storage or a backup file into a shape the app can always run on.
// Unknown or damaged parts are dropped rather than trusted.
export function sanitize(raw) {
  const b = blank();
  if (!isObj(raw)) return b;
  const s = { ...b };
  const stamps = (o) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(([, v]) => Number.isFinite(v)));
  s.ui = raw.ui === 'he' || raw.ui === 'en' ? raw.ui : null;
  const st = isObj(raw.settings) ? raw.settings : {};
  s.settings = {
    ...b.settings,
    minutes: [5, 10, 15, 20].includes(st.minutes) ? st.minutes : b.settings.minutes,
    strictAccents: !!st.strictAccents,
    rate: [0.8, 1, 1.15].includes(st.rate) ? st.rate : 1,
    voices: isObj(st.voices) ? Object.fromEntries(Object.entries(st.voices).filter(([, v]) => typeof v === 'string')) : {},
    theme: ['auto', 'light', 'dark'].includes(st.theme) ? st.theme : 'auto',
    audio: st.audio !== false,
    mic: st.mic !== false,
    // Switched off from inside a session: only for that day (on the bus today, at home tomorrow).
    audioOff: typeof st.audioOff === 'string' ? st.audioOff : '',
    micOff: typeof st.micOff === 'string' ? st.micOff : '',
    sysKb: !!st.sysKb,
    aiKey: typeof st.aiKey === 'string' ? st.aiKey : '',
    aiModel: typeof st.aiModel === 'string' ? st.aiModel : b.settings.aiModel,
    retention: RETENTIONS.includes(st.retention) ? st.retention : RETENTION,
  };
  for (const [id, c] of Object.entries(isObj(raw.courses) ? raw.courses : {})) {
    if (!isObj(c)) continue;
    const p = isObj(c.profile) ? c.profile : {};
    const lvl = (v) => ([0, 1, 2].includes(v) ? v : 0);
    const cards = {};
    for (const [cardId, k] of Object.entries(isObj(c.cards) ? c.cards : {})) {
      if (!isObj(k) || !CARD_ID.test(cardId)) continue;
      cards[cardId] = { s: num(k.s), d: num(k.d), due: num(k.due), last: num(k.last), reps: num(k.reps), lapses: num(k.lapses) };
      if (k.k === 1) cards[cardId].k = 1; // marked known at placement, not yet reviewed
    }
    const sk = {};
    for (const [name, r] of Object.entries(isObj(c.sk) ? c.sk : {})) {
      if (isObj(r)) sk[name] = { n: num(r.n), ok: num(r.ok), recent: Array.isArray(r.recent) ? r.recent.filter((x) => x === 0 || x === 1).slice(-50) : [] };
    }
    const started = num(c.started, Date.now());
    // A card exists only for an item that was introduced. A lost stamp is restored, so the item is not
    // "introduced" a second time on top of the cards it already has.
    const intro = stamps(c.intro);
    for (const [cardId, k] of Object.entries(cards)) intro[cardId.slice(0, -2)] ??= k.last || started;
    s.courses[id] = {
      started,
      profile: { listen: lvl(p.listen), read: lvl(p.read), speak: lvl(p.speak), write: lvl(p.write) },
      cards, intro, units: stamps(c.units), sk,
      xp: Math.max(0, num(c.xp)),
      stories: Object.fromEntries(Object.entries(isObj(c.stories) ? c.stories : {}).filter(([, v]) => isObj(v))),
      ext: cleanExt(c.ext, 'course', id),
    };
    // (only when there is something: a state without them stays exactly as it was)
    const miss = cleanMiss(c.miss);
    if (Object.keys(miss).length) s.courses[id].miss = miss;
    const track = cleanTrack(c.track);
    if (track) s.courses[id].track = track;
  }
  for (const [k, d] of Object.entries(isObj(raw.days) ? raw.days : {})) {
    if (!isObj(d) || !/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    s.days[k] = { ms: Math.max(0, num(d.ms)), n: num(d.n), ok: num(d.ok), new: num(d.new), by: stamps(d.by) };
    if (isObj(d.newBy)) s.days[k].newBy = stamps(d.newBy);
    if (isObj(d.freeBy)) s.days[k].freeBy = stamps(d.freeBy);
    if (isObj(d.wordsBy)) s.days[k].wordsBy = stamps(d.wordsBy);
    if (isObj(d.doneBy)) s.days[k].doneBy = stamps(d.doneBy);
    if (isObj(d.extraBy)) s.days[k].extraBy = stamps(d.extraBy);
    if (isObj(d.resetBy)) s.days[k].resetBy = stamps(d.resetBy);
    if (isObj(d.resetKindBy)) s.days[k].resetKindBy = stamps(d.resetKindBy);
    if (isObj(d.kinds)) {
      const kinds = {};
      for (const [cid, o] of Object.entries(d.kinds)) {
        const clean = Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(([kind, v]) => SAFE.test(kind) && Number.isFinite(v) && v >= 0));
        if (Object.keys(clean).length) kinds[cid] = clean;
      }
      if (Object.keys(kinds).length) s.days[k].kinds = kinds;
    }
  }
  s.log = Array.isArray(raw.log) ? raw.log.filter((r) => Array.isArray(r) && Number.isFinite(r[0]) && typeof r[1] === 'string').slice(-LOG_MAX) : [];
  s.milestones = Object.fromEntries(Object.entries(isObj(raw.milestones) ? raw.milestones : {}).filter(([, v]) => Number.isFinite(v)));
  s.backupAt = Math.max(0, num(raw.backupAt));
  s.plan = isObj(raw.plan) ? { cue: typeof raw.plan.cue === 'string' ? raw.plan.cue : null, time: /^\d\d:\d\d$/.test(raw.plan.time) ? raw.plan.time : '08:00' } : null;
  s.course = typeof raw.course === 'string' && s.courses[raw.course] ? raw.course : Object.keys(s.courses)[0] || null;
  s.onboarded = !!raw.onboarded && !!s.ui && !!s.course;
  s.ext = cleanExt(raw.ext, 'global', null);
  return s;
}

function load() {
  try {
    const raw = ls && ls.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : blank();
  } catch {
    return blank();
  }
}

export let state = load();

// A package registered its sanitizer after the state was loaded: its data is repaired now.
onSanitizer((name, fn) => {
  const fix = (box, scope, courseId) => {
    if (!isObj(box) || !(name in box)) return;
    let clean;
    try { clean = fn(box[name], { scope, courseId }); } catch { clean = undefined; }
    if (clean === undefined) delete box[name];
    else box[name] = clean;
  };
  fix(state.ext, 'global', null);
  for (const [id, cs] of Object.entries(state.courses)) fix(cs.ext, 'course', id);
});

export function save() {
  try {
    if (!ls) throw new Error('no storage');
    ls.setItem(KEY, JSON.stringify(state));
    storage.failed = false;
    return true;
  } catch {
    if (!storage.failed) { storage.failed = true; globalThis.dispatchEvent?.(new Event('app:unsaved')); }
    return false;
  }
}

// Asks the browser not to clear this site's data when the phone runs short of space.
export async function keepData() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch { /* not supported: nothing to do */ }
}

export function courseState(id, defaults) {
  if (!state.courses[id]) {
    state.courses[id] = {
      started: Date.now(),
      profile: { listen: 0, read: 0, speak: 0, write: 0, ...(defaults || {}) },
      cards: {}, intro: {}, units: {}, sk: {}, ext: {},
    };
  }
  state.courses[id].ext ||= {};
  return state.courses[id];
}

// kind (optional): what the time was spent on (TIME_KINDS), booked in days[k].kinds[course][kind] on top of
// the day's and the course's total — it is practice time all the same.
export function addTime(ms, courseId, now = Date.now(), kind = null) {
  const k = dayKey(now);
  const d = (state.days[k] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.ms += ms;
  d.by[courseId] = (d.by[courseId] || 0) + ms;
  if (kind && SAFE.test(kind)) {
    const box = ((d.kinds ||= {})[courseId] ||= {});
    box[kind] = (box[kind] || 0) + ms;
  }
}

// Time with the language in the app that is not practice: "Play all in a row" (CODE-2) — nothing is asked,
// rated or scheduled there. Booked under its kind only (days[k].kinds[course][kind]), and in days[k].extraBy
// (the app's time with the language in that course, js/checkpoint.js appMs: Progress counts it as listening and
// in the hours), never in the day's or the course's practice time (days[k].ms, .by): the daily goal and Home's
// ring, the streak and the measured pace stay as they were.
export function addKindTime(ms, courseId, now = Date.now(), kind = 'listen-extra') {
  if (!(ms > 0) || !courseId || !SAFE.test(kind || '')) return;
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  const box = ((d.kinds ||= {})[courseId] ||= {});
  box[kind] = (box[kind] || 0) + ms;
  (d.extraBy ||= {})[courseId] = (d.extraBy[courseId] || 0) + ms;
}

// Time spent in a course over the last `days` days (today included), all of it or one kind of it.
export function timeOf(courseId, { kind = null, days = 1, now = Date.now() } = {}) {
  let ms = 0;
  for (let i = 0; i < days; i++) {
    const d = state.days[dayKey(addDays(now, -i))];
    ms += (kind ? d?.kinds?.[courseId]?.[kind] : d?.by?.[courseId]) || 0;
  }
  return ms;
}

// A course started again ("Start again", or removed and added back: js/checkpoint.js resetCourse, removeCourse)
// is a fresh course for its daily goal and its measured paces (CODE-m2): the practice time of the course today
// and on the days before that a week's pace looks back on (seven, and one more for a clock change) is marked as
// before the restart (days[k].resetBy, and of it the time booked by kind, resetKindBy). The time stays where it
// is (.by, .ms): it was practised, and the streak, the hours and the week's minutes count it. Without this, a
// course started again after its 10 minutes said "goal met" at once, and its pace divided the fresh answers
// (the old ones go with the course: dropTraces) by the old minutes, down to the floor of 2, for a week.
export function markRestart(days, courseId, now = Date.now()) {
  for (let i = 0; i < 8; i++) {
    const d = days?.[dayKey(addDays(now, -i))];
    if (!d) continue;
    const ms = d.by?.[courseId] || 0, kindMs = byKind(d, courseId);
    if (ms > 0) (d.resetBy ||= {})[courseId] = ms;
    if (kindMs > 0) (d.resetKindBy ||= {})[courseId] = kindMs;
  }
}
// The practice time of a course on a day since it was last started again (all of it, when it was not), and of
// it the part booked by kind (listening, reading, a scene: the packages' steps; never the extra kinds, which
// are not practice time).
const byKind = (d, courseId) => Object.entries(d?.kinds?.[courseId] || {}).reduce((a, [kind, v]) => a + (EXTRA_KINDS.includes(kind) ? 0 : v), 0);
const practiceMs = (d, courseId) => Math.max(0, (d?.by?.[courseId] || 0) - (d?.resetBy?.[courseId] || 0));
const practiceKindMs = (d, courseId) => Math.max(0, byKind(d, courseId) - (d?.resetKindBy?.[courseId] || 0));

export function logAttempt({ courseId, cardId, ex, skills, correct, rating, review, now = Date.now() }) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.n++;
  if (correct) d.ok++;
  const cs = state.courses[courseId];
  for (const sk of skills) {
    const rec = (cs.sk[sk] ||= { n: 0, ok: 0, recent: [] });
    rec.n++;
    if (correct) rec.ok++;
    rec.recent.push(correct ? 1 : 0);
    if (rec.recent.length > 50) rec.recent.shift();
  }
  state.log.push([now, courseId, cardId, ex, rating, review ? 1 : 0]);
  if (state.log.length > LOG_MAX) state.log.splice(0, state.log.length - LOG_MAX);
}

// free: an item that costs next to nothing to learn (a letter or a word without a spelling trap in the
// literacy course): counted as met, but not against the day's ceiling on new items (freeBy).
export function countNew(n, courseId, now = Date.now(), { free = false } = {}) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.new += n;
  if (courseId) (d.newBy ||= {})[courseId] = (d.newBy[courseId] || 0) + n;
  if (courseId && free) (d.freeBy ||= {})[courseId] = (d.freeBy[courseId] || 0) + n;
}

// New items met today in one course that count against the daily ceiling (it is per language).
export function newToday(courseId, now = Date.now()) {
  const d = state.days[dayKey(now)];
  return Math.max(0, (d?.newBy?.[courseId] || 0) - (d?.freeBy?.[courseId] || 0));
}

// Letters and trap-free words met today in one course (literacy): on top of the ceiling, with a bound.
export function freeToday(courseId, now = Date.now()) {
  return state.days[dayKey(now)]?.freeBy?.[courseId] || 0;
}

// Words of the words lane (B24) met today in one course: they have a small ceiling of their own.
export function countWords(n, courseId, now = Date.now()) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  (d.wordsBy ||= {})[courseId] = (d.wordsBy[courseId] || 0) + n;
}
export function wordsToday(courseId, now = Date.now()) {
  return state.days[dayKey(now)]?.wordsBy?.[courseId] || 0;
}

export function streak(now = Date.now()) {
  return streakInfo(state.days, now).current;
}

// A switch turned off for the day comes back on the next day.
export function restoreDailySwitches(now = Date.now()) {
  const today = dayKey(now);
  let changed = false;
  for (const key of ['audio', 'mic']) {
    const off = state.settings[key + 'Off'];
    if (off && off !== today) { state.settings[key] = true; state.settings[key + 'Off'] = ''; changed = true; }
  }
  if (changed) save();
}

// Today's practice time: in one course when it is given (the daily goal is per language; since the course was
// started again, when it was today: markRestart), else in all.
export function todayMs(now = Date.now(), courseId = null) {
  const d = state.days[dayKey(now)];
  return (courseId ? practiceMs(d, courseId) : d?.ms) || 0;
}

// Exercises a minute this learner really does in a course, over the last week of practice: plans built
// on a fixed 5 a minute overloaded slower learners. 5 until there is enough to measure; kept within 2-6.
// fallback: what to assume until there is enough to measure (the engine's 5; the trip estimate passes the pace
// a typical learner settles at, js/kit.js PLAN_PACE).
export function pace(courseId, now = Date.now(), fallback = 5) {
  // (the same seven calendar days as the minutes: from the start of the day six days ago)
  const since = dayStart(now - 6 * DAY);
  const n = state.log.filter((r) => r[1] === courseId && r[0] >= since).length;
  let ms = 0;
  for (let i = 0; i < 7; i++) ms += practiceMs(state.days[dayKey(now - i * DAY)], courseId);
  if (n < 30 || ms < 10 * 60000) return fallback;
  return Math.min(6, Math.max(2, n / (ms / 60000)));
}

// Exercises a minute of the time spent on items alone, over the same seven days: the graded answers over the
// practice time less the time booked by kind (listening, reading, a scene, a retelling: a package's step, which
// the trip estimate charges at its own length — kit.js stepMs). pace() divides by all of it, and an estimate
// that took that for one exercise counted the packages' time twice (MEAS-6: day 147 for a track a forward run
// finishes on day 103). Steps with no kind of their own (introductions, explanations, sound pairs, numbers, the
// message, quick-fire) still count as item time: the estimate charges them again at their own length, a small
// overestimate. Until there is enough to measure, ITEM_PACE: what a learner who answers in about 12 seconds
// measures here (3.4–3.9 over the first ten weeks of a forward run, every course). Kept within 2–6.
export const ITEM_PACE = 3.5;
export function itemPace(courseId, now = Date.now(), fallback = ITEM_PACE) {
  const since = dayStart(now - 6 * DAY);
  const n = state.log.filter((r) => r[1] === courseId && r[0] >= since).length;
  let ms = 0;
  for (let i = 0; i < 7; i++) {
    const d = state.days[dayKey(now - i * DAY)];
    ms += Math.max(0, practiceMs(d, courseId) - practiceKindMs(d, courseId));
  }
  if (n < 30 || ms < 10 * 60000) return fallback;
  return Math.min(6, Math.max(2, n / (ms / 60000)));
}

// New items met a day in one course, over the `days` whole days before today (only those since the course was
// started): what the learner really meets now, which Home's "in weeks" note works from (DF-3) — not the engine's
// budget for today, which the day's reviews move. → { perDay, days (counted), practised (days with practice) }.
export function newPerDay(courseId, { days = 7, now = Date.now(), started = null } = {}) {
  const from = Number.isFinite(started) ? dayStart(started) : -Infinity;
  let n = 0, span = 0, practised = 0;
  for (let i = 1; i <= days; i++) {
    const t = addDays(now, -i);
    if (dayStart(t) < from) break;
    span++;
    const d = state.days[dayKey(t)];
    n += d?.newBy?.[courseId] || 0;
    if ((d?.by?.[courseId] || 0) > 0 || (d?.newBy?.[courseId] || 0) > 0) practised++;
  }
  return { perDay: span ? n / span : 0, days: span, practised };
}

// Conversation lines (transfer, `unit:~n`) and transformation drills (`unit:d:id`) are excluded: they are
// new sentences never taught as items, so missing them says nothing about whether the learner is overloaded
// — and must not slow new items down.
export function recentAccuracy(courseId, n = 40) {
  const rows = state.log.filter((r) => r[1] === courseId && !/:~|:d:/.test(String(r[2]))).slice(-n);
  if (rows.length < 15) return null;
  return rows.filter((r) => r[4] > 1).length / rows.length;
}

// Share of review attempts (not first exposures) that were remembered, last `days` days.
export function retention(courseId, days = 30, now = Date.now()) {
  const rows = state.log.filter((r) => r[1] === courseId && r[5] && r[0] > now - days * DAY);
  if (rows.length < 10) return null;
  return rows.filter((r) => r[4] > 1).length / rows.length;
}

export function exportData() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.settings.aiKey = ''; // never put the key in a backup file
  return JSON.stringify(copy);
}

export function importData(text) {
  const raw = JSON.parse(text);
  if (!isObj(raw) || raw.v !== 1 || !isObj(raw.courses) || !Object.keys(raw.courses).length) throw new Error('bad file');
  const next = sanitize(raw);
  if (!next.course) throw new Error('bad file');
  next.settings.aiKey = state.settings.aiKey; // the key never travels in a backup
  state = next;
  save();
}

export function resetAll() {
  state = blank();
  save();
}
