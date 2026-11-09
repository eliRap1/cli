// Persistent state. Everything lives on the device (localStorage); nothing is sent anywhere.

import { dayKey, DAY } from './srs.js';

const KEY = 'daber.v1';
const LOG_MAX = 4000;
const ls = globalThis.localStorage || null;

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
  };
}

function load() {
  try {
    const raw = ls && ls.getItem(KEY);
    if (!raw) return blank();
    const s = JSON.parse(raw), b = blank();
    return { ...b, ...s, settings: { ...b.settings, ...(s.settings || {}) } };
  } catch {
    return blank();
  }
}

export let state = load();

export function save() {
  try {
    ls && ls.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function courseState(id, defaults) {
  if (!state.courses[id]) {
    state.courses[id] = {
      started: Date.now(),
      profile: { listen: 0, read: 0, speak: 0, write: 0, ...(defaults || {}) },
      cards: {}, intro: {}, units: {}, sk: {},
    };
  }
  return state.courses[id];
}

export function addTime(ms, courseId, now = Date.now()) {
  const k = dayKey(now);
  const d = (state.days[k] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.ms += ms;
  d.by[courseId] = (d.by[courseId] || 0) + ms;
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

export function countNew(n, now = Date.now()) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  d.new += n;
}

const practised = (d) => d && (d.ms >= 120000 || d.n >= 10);

export function streak(now = Date.now()) {
  let n = 0, t = now;
  if (!practised(state.days[dayKey(t)])) t -= DAY; // today still open — don't break the streak yet
  while (practised(state.days[dayKey(t)])) { n++; t -= DAY; }
  return n;
}

export function todayMs(now = Date.now()) {
  return state.days[dayKey(now)]?.ms || 0;
}

export function recentAccuracy(courseId, n = 40) {
  const rows = state.log.filter((r) => r[1] === courseId).slice(-n);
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
  const s = JSON.parse(text);
  if (!s || s.v !== 1 || typeof s.courses !== 'object') throw new Error('bad file');
  const key = state.settings.aiKey;
  const b = blank();
  state = { ...b, ...s, settings: { ...b.settings, ...(s.settings || {}), aiKey: key } };
  save();
}

export function resetAll() {
  state = blank();
  save();
}
