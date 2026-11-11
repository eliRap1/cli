// Persistent state. Everything lives on the device (localStorage); nothing is sent anywhere.

import { dayKey, dayStart, addDays, DAY } from './srs.js';
import { streakInfo } from './motivation.js';
import { sanitizer, onSanitizer } from './registry.js';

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
      audio: true, mic: true, aiKey: '', aiModel: 'claude-opus-5-5',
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

// Time is also booked by kind, so Progress can say where it went (ROADMAP B19). Other names are accepted
// as long as they are plain, so a later package does not have to change this file.
export const TIME_KINDS = ['listen', 'speak-open', 'talk-real', 'listen-extra'];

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
  };
  for (const [id, c] of Object.entries(isObj(raw.courses) ? raw.courses : {})) {
    if (!isObj(c)) continue;
    const p = isObj(c.profile) ? c.profile : {};
    const lvl = (v) => ([0, 1, 2].includes(v) ? v : 0);
    const cards = {};
    for (const [cardId, k] of Object.entries(isObj(c.cards) ? c.cards : {})) {
      if (!isObj(k) || !/\|[cp]$/.test(cardId)) continue;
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
  }
  for (const [k, d] of Object.entries(isObj(raw.days) ? raw.days : {})) {
    if (!isObj(d) || !/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
    s.days[k] = { ms: Math.max(0, num(d.ms)), n: num(d.n), ok: num(d.ok), new: num(d.new), by: stamps(d.by) };
    if (isObj(d.newBy)) s.days[k].newBy = stamps(d.newBy);
    if (isObj(d.doneBy)) s.days[k].doneBy = stamps(d.doneBy);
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

// Time spent in a course over the last `days` days (today included), all of it or one kind of it.
export function timeOf(courseId, { kind = null, days = 1, now = Date.now() } = {}) {
  let ms = 0;
  for (let i = 0; i < days; i++) {
    const d = state.days[dayKey(addDays(now, -i))];
    ms += (kind ? d?.kinds?.[courseId]?.[kind] : d?.by?.[courseId]) || 0;
  }
  return ms;
}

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

export function countNew(n, courseId, now = Date.now()) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.new += n;
  if (courseId) (d.newBy ||= {})[courseId] = (d.newBy[courseId] || 0) + n;
}

// New items met today in one course: the daily ceiling is per language.
export function newToday(courseId, now = Date.now()) {
  return state.days[dayKey(now)]?.newBy?.[courseId] || 0;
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

// Today's practice time: in one course when it is given (the daily goal is per language), else in all.
export function todayMs(now = Date.now(), courseId = null) {
  const d = state.days[dayKey(now)];
  return (courseId ? d?.by?.[courseId] : d?.ms) || 0;
}

// Exercises a minute this learner really does in a course, over the last week of practice: plans built
// on a fixed 5 a minute overloaded slower learners. 5 until there is enough to measure; kept within 2-6.
export function pace(courseId, now = Date.now()) {
  // (the same seven calendar days as the minutes: from the start of the day six days ago)
  const since = dayStart(now - 6 * DAY);
  const n = state.log.filter((r) => r[1] === courseId && r[0] >= since).length;
  let ms = 0;
  for (let i = 0; i < 7; i++) ms += state.days[dayKey(now - i * DAY)]?.by?.[courseId] || 0;
  if (n < 30 || ms < 10 * 60000) return 5;
  return Math.min(6, Math.max(2, n / (ms / 60000)));
}

// Conversation lines (transfer, `unit:~n`) are excluded: they are new sentences never taught as items, so
// missing them says nothing about whether the learner is overloaded — and must not slow new items down.
export function recentAccuracy(courseId, n = 40) {
  const rows = state.log.filter((r) => r[1] === courseId && !String(r[2]).includes(':~')).slice(-n);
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
