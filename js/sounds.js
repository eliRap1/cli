// Hearing the sounds (W1-S, ROADMAP B5): minimal-pair trials and their per-contrast record. Pure: no DOM,
// loads in Node.
//
// No exercise used to train hearing a difference, and perception training is among the better-supported
// pronunciation interventions (Sakai & Moorman 2018), especially with many voices (Thomson 2018). A round is
// 20 trials, about 90 s: one word of a pair is played in a randomly chosen installed voice at a slightly
// varied speed, and the learner taps which of the two written words it was.
//
// Scheduling, outside FSRS (a contrast is a skill, not an item to remember):
//   · while the learner is in the first units (units begun ≤ the contrast's `until`): about twice a week
//     (every OFTEN_DAYS, ROADMAP B5) until it is heard right ≥90% on two separate days;
//   · after that — or once the learner has gone past `until` — once a month, as a check;
//   · a day at <80% after mastery takes the mastery back (the ear has not kept it).
// Two contrasts are learnt at a time (OPEN_MAX), and the daily slot plans a round every other day (GAP_DAYS;
// one left out for want of room comes the next day without moving the rest: roundToday): with every contrast
// of a course open at once, a learner at 85% met a 90 s round every single day for weeks — far over the time
// the roadmap gives sounds (§2: a weekly 90 s block). Two at a time, each comes every 3–4 days, as B5 asks, and
// a learner meets about three rounds a week. A contrast that takes long gives way after a turn (TURN_DAYS days of
// practice) and comes back once the others had theirs.
// "Units begun" counts units with any item met, so a learner on a goal track (B25) or placed further on is
// measured by how far they have come, not by the number of the unit they started with.
//
// Stored per course: cs.ext.sounds = { [contrastId]: { days: [{ d: 'YYYY-MM-DD', n, ok }], mastered?: 'YYYY-MM-DD' } }

import { DAY, dayStart, dayKey } from './srs.js';
import { rankVoices, regionOf } from './tts.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';

export const PKG = 'sounds';
// A round: 20 trials of about 4.5 s (word, tap, the verdict) ≈ 90 s. Fewer when the session is short.
export const TRIALS = 20, MIN_TRIALS = 10, TRIAL_MS = 4500;
// About twice a week while it is being learnt; once a month after.
export const OFTEN_DAYS = 3, MONTHLY_DAYS = 30;
// Learnt at a time; days of practice in a turn; days from one round of the daily session to the next.
export const OPEN_MAX = 2, TURN_DAYS = 4, GAP_DAYS = 2;
// Mastered: at least MASTER right on MASTER_DAYS separate days, each with MIN_N trials or more. A later day
// below LAPSE (with MIN_N trials) takes it back.
export const MASTER = 0.9, MASTER_DAYS = 2, MIN_N = 10, LAPSE = 0.8;
// At most this share of a daily session: 90 s of a 10-minute session is 15%.
export const SHARE = 0.2;
// The rate varies by up to ±10% from trial to trial (ROADMAP B5): a word is not one fixed sound.
export const RATE_SPREAD = 0.1;
// Days kept per contrast (the monthly checks of five years), contrasts kept per course, trials a day counts.
const KEEP = 60, MAX_CONTRASTS = 64, MAX_DAY_N = 400;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const ID = /^[a-z0-9_-]{1,40}$/i;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const nat = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

// A day key that names a real day (not 2026-13-45) and is not after tomorrow. A day ahead of the clock (a
// backup from a phone set wrong) would sort last, read as the latest round and hold its contrast back for
// months; tomorrow is still allowed for a phone that crossed the date line.
export function realDay(key, now = Date.now()) {
  if (typeof key !== 'string' || !DAY_KEY.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return false;
  return key <= dayKey(now + DAY);
}

// ── The contrasts of a course ────────────────────────────────────────────────
// The literacy course has none (its problem is spelling, not hearing), and an entry that cannot be played
// (fewer than two usable pairs) is passed over rather than trusted.
export function contrasts(course) {
  if (!course || course.script || !Array.isArray(course.sounds)) return [];
  return course.sounds.filter((c) => isObj(c) && typeof c.id === 'string' && ID.test(c.id)
    && Array.isArray(c.pairs) && c.pairs.filter(okPair).length >= 2);
}
const okPair = (p) => Array.isArray(p) && p.length === 2 && p.every((w) => typeof w === 'string' && w.trim()) && p[0] !== p[1];
export const contrastById = (course, id) => contrasts(course).find((c) => c.id === id) || null;

// ── Stored state ─────────────────────────────────────────────────────────────
export function soundsBox(cs) {
  const ext = (cs.ext ||= {});
  return isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
}
const NO_REC = Object.freeze({ days: Object.freeze([]) });
export const recordOf = (cs, id) => (isObj(cs?.ext?.[PKG]?.[id]) && Array.isArray(cs.ext[PKG][id].days) ? cs.ext[PKG][id] : NO_REC);

// When the contrast was mastered (its day key), or null — read from the days in order, so a lapse after
// mastery takes it back. `kept`: the mastery stored earlier. It counts only when it is older than every day
// still kept (days beyond KEEP are dropped, and with them the evidence: the stored day stands for it);
// otherwise the days themselves decide.
export function masteredOf(days, kept = null, now = Date.now()) {
  let good = 0, at = null;
  if (kept && realDay(kept, now) && (!days.length || kept < days[0].d)) { good = MASTER_DAYS; at = kept; }
  for (const x of days) {
    if (!(x.n >= MIN_N)) continue;
    const acc = x.ok / x.n;
    if (acc >= MASTER) {
      good++;
      if (good >= MASTER_DAYS && !at) at = x.d;
    } else if (acc < LAPSE) {
      good = 0;
      at = null;
    }
  }
  return at;
}

// The package's sanitizer: days merged per day key and sorted, counts made whole and consistent (ok ≤ n),
// mastery recomputed from them; what cannot be read is dropped, and so is a day that is not a real date
// or lies in the future (realDay). ctx: what the store passes ({ scope, courseId }); now, for the tests.
export function cleanSounds(raw, { now = Date.now() } = {}) {
  if (!isObj(raw)) return undefined;
  const out = {};
  for (const [id, r] of Object.entries(raw).slice(0, MAX_CONTRASTS)) {
    if (!ID.test(id) || !isObj(r)) continue;
    const byDay = new Map();
    for (const x of Array.isArray(r.days) ? r.days : []) {
      if (!isObj(x) || !realDay(x.d, now)) continue;
      const n = Math.min(MAX_DAY_N, nat(x.n));
      if (!n) continue;
      const ok = Math.min(n, nat(x.ok));
      const was = byDay.get(x.d);
      byDay.set(x.d, was ? { d: x.d, n: Math.min(MAX_DAY_N, was.n + n), ok: Math.min(MAX_DAY_N, was.ok + ok, was.n + n) } : { d: x.d, n, ok });
    }
    const days = [...byDay.values()].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    const kept = days.slice(-KEEP);
    const rec = { days: kept };
    const m = masteredOf(kept, typeof r.mastered === 'string' ? r.mastered : null, now);
    if (m) rec.mastered = m;
    out[id] = rec;
  }
  return out;
}

// ── Where the learner is ─────────────────────────────────────────────────────
// How many units the learner has begun (an item of it met).
export function unitsBegun(course, cs) {
  let n = 0;
  for (const u of course.units || []) if ((u.items || []).some((i) => cs.intro?.[i.id])) n++;
  return n;
}

// 'closed' (nothing learnt yet), 'often' (being learnt: every OFTEN_DAYS) or 'monthly'.
export function phaseOf(course, cs, contrast) {
  const begun = unitsBegun(course, cs);
  if (!begun) return 'closed';
  if (recordOf(cs, contrast.id).mastered) return 'monthly';
  const until = course.unitById?.[contrast.until]?.index;
  return Number.isInteger(until) && begun - 1 <= until ? 'often' : 'monthly';
}
export const intervalOf = (phase) => (phase === 'often' ? OFTEN_DAYS : MONTHLY_DAYS);

// The start of a day from its key (local 04:00, as dayStart gives it).
function keyStart(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dayStart(new Date(y, m - 1, d, 12).getTime());
}
// Whole calendar days from a day key to now (0: today).
export const daysSince = (key, now) => Math.round((dayStart(now) - keyStart(key)) / DAY);
export const lastDay = (rec) => (rec.days.length ? rec.days[rec.days.length - 1].d : null);

// The contrasts being learnt now (a Set of ids): of those in their 'often' phase that can be heard here, at
// most OPEN_MAX — the ones with the fewest turns behind them (a turn: TURN_DAYS days of practice), in the
// data's order, which is the order they matter in. So the first two are learnt first; one heard right
// leaves and the next comes in; one that takes long gives way after its turn and comes back after the
// others had theirs. voices: the device's list (null: not known yet), as in playable().
export function openIds(course, cs, voices = null) {
  const list = contrasts(course).map((c, k) => ({ c, k }))
    .filter(({ c }) => phaseOf(course, cs, c) === 'often' && playable(voices, course.lang, c))
    .map(({ c, k }) => ({ id: c.id, k, turn: Math.floor(recordOf(cs, c.id).days.length / TURN_DAYS) }))
    .sort((a, b) => a.turn - b.turn || a.k - b.k);
  return new Set(list.slice(0, OPEN_MAX).map((x) => x.id));
}

// When a contrast is next due: { phase, due, inDays (0 when due), last }. Never practised: due now.
// phase 'waiting': in its 'often' phase, but not among the contrasts learnt now (openIds); it is not due
// until its turn comes. opts.voices: the device's list; opts.open: openIds, when already worked out.
export function dueOf(course, cs, contrast, now, { voices = null, open = null } = {}) {
  let phase = phaseOf(course, cs, contrast);
  const last = lastDay(recordOf(cs, contrast.id));
  if (phase === 'often' && !(open || openIds(course, cs, voices)).has(contrast.id)) phase = 'waiting';
  if (phase === 'closed' || phase === 'waiting') return { phase, due: false, inDays: Infinity, last };
  if (!last) return { phase, due: true, inDays: 0, last };
  // (a last day after today — the clock moved back — counts as today)
  const left = Math.max(0, intervalOf(phase) - Math.max(0, daysSince(last, now)));
  return { phase, due: left === 0, inDays: left, last };
}

// ── Voices ───────────────────────────────────────────────────────────────────
// The voices a contrast can be played in: the language's real voices (not the novelty ones), and of the
// contrast's region only when it has one (z or s is heard only in voices from Spain).
// voices: the device's list; null: not known yet.
export function voicesForContrast(voices, lang, contrast) {
  if (!Array.isArray(voices)) return null;
  const all = rankVoices(voices, lang);
  return contrast?.region ? all.filter((v) => regionOf(v.lang) === String(contrast.region).toUpperCase()) : all;
}
// Can it be played? With the voice list unknown, any contrast without a region (it will be, or the step
// says there is no sound); a regional one only once a voice of that region is seen.
export function playable(voices, lang, contrast) {
  const list = voicesForContrast(voices, lang, contrast);
  return list === null ? !contrast.region : list.length > 0;
}

// ── What is due ──────────────────────────────────────────────────────────────
// Due contrasts that can be played, the one waited for longest first (never practised first, in the data's
// order, which is the order they matter in).
export function dueContrasts(course, cs, now, { voices = null } = {}) {
  const open = openIds(course, cs, voices);
  const list = contrasts(course).map((c, k) => ({ c, k, due: dueOf(course, cs, c, now, { voices, open }) }))
    .filter((x) => x.due.due && playable(voices, course.lang, x.c));
  return list.sort((a, b) => (a.due.last || '') < (b.due.last || '') ? -1 : (a.due.last || '') > (b.due.last || '') ? 1 : a.k - b.k).map((x) => x.c);
}

// Any round today, of any contrast.
export function practisedToday(course, cs, now) {
  const today = dayKey(now);
  return contrasts(course).some((c) => lastDay(recordOf(cs, c.id)) === today);
}
// Any round in the last `days` days (today included), of any contrast: the daily slot plans one at most
// every GAP_DAYS days.
export function practisedWithin(course, cs, now, days = GAP_DAYS) {
  return contrasts(course).some((c) => { const d = lastDay(recordOf(cs, c.id)); return !!d && daysSince(d, now) < days; });
}

// May the daily session plan a round today? Every GAP_DAYS days — and a round that came a day late (left out on
// its day for want of room in the session) does not move the next one: the day after a late round may have one
// too, so the rounds keep their every-other-day rhythm. Never two today. Without it each round squeezed out of
// a full day pushed every later one back by a day: a simulated year had 15–22% fewer rounds than the learner was
// due (fix plan R3-D); a round may still come on two days running only to make up one that was left out.
export function roundToday(course, cs, now) {
  const ago = [...new Set(contrasts(course).flatMap((c) => recordOf(cs, c.id).days.map((x) => x.d)))]
    .map((d) => daysSince(d, now)).filter((k) => k >= 0).sort((a, b) => a - b);
  const [last, before] = ago;
  if (last == null || last >= GAP_DAYS) return true;
  return last > 0 && before != null && before - last > GAP_DAYS && last + 1 >= GAP_DAYS;
}

// Trials that fit a budget: up to 20, at least 10 (fewer would not say much about the day).
export function trialsFor(budgetMs = Infinity) {
  const n = Math.floor(budgetMs / TRIAL_MS);
  return n >= MIN_TRIALS ? Math.min(TRIALS, n) : 0;
}

// The session step for a contrast. maxMs caps the time booked if it is left open.
export const stepFor = (contrast, n = TRIALS) => ({ kind: 'pairs', id: contrast.id, n, ms: n * TRIAL_MS, maxMs: Math.max(120000, 2 * n * TRIAL_MS) });

// ── The daily slot (js/registry.js) ──────────────────────────────────────────
// A round in the middle of the day's plan (a change of pace, and early enough not to be cut off by the
// time running out), only: in a daily session (not the catch-up), with sound on, after the learner's first
// day (day one is for the first words), every other day (GAP_DAYS, any contrast, a round from the Sounds
// screen too; a round that came a day late is made up without moving the next: roundToday), and when a
// contrast is due and can be heard.
export function provideSounds(ctx) {
  const { course, cs, now = Date.now(), mode = 'daily', catchUp = false, tog = null, budgetMs = Infinity, voices = null } = ctx;
  if (mode !== 'daily' || catchUp || (tog && tog.audio === false)) return null;
  if (!contrasts(course).length) return null;
  if (Number.isFinite(cs.started) && dayStart(cs.started) >= dayStart(now)) return null;
  if (!roundToday(course, cs, now)) return null;
  const n = trialsFor(budgetMs);
  if (!n) return null;
  const next = dueContrasts(course, cs, now, { voices })[0];
  if (!next) return null;
  return { ...stepFor(next, n), at: Math.round((ctx.steps?.length || 0) * 0.5) };
}

// Priority 26: after the day's scene (25) and before the message to answer (js/engine.js REPLY_PRIORITY), which
// waits for the next day when the two do not fit (a message every third day had taken the room of a round due
// every other day); after a message that has already waited a day (REPLY_WAITED_PRIORITY).
export const SLOT_PRIORITY = 26;
export const SOUNDS_SLOT = { priority: SLOT_PRIORITY, maxShare: SHARE, provide: provideSounds };

// Registers the slot and the sanitizer once. provide: the browser's version, which knows the voices.
let registered = false;
export function registerSounds({ provide = provideSounds } = {}) {
  if (registered) return;
  registered = true;
  registerSlot(PKG, { ...SOUNDS_SLOT, provide });
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanSounds);
}

// ── A round ──────────────────────────────────────────────────────────────────
// The trials of a round: every pair once in a shuffled order before any comes again (and never the same
// pair twice running); which of its two words is played, and which side each is shown on, by chance.
// { a, b, target: 0 | 1, flip } — the word heard is [a, b][target]; flip: b is shown first.
export function makeTrials(contrast, n = TRIALS, rng = Math.random) {
  const pairs = contrast.pairs.filter(okPair);
  const out = [];
  let prev = -1;
  while (out.length < n && pairs.length) {
    const order = shuffle(pairs.map((_, i) => i), rng);
    if (order.length > 1 && order[0] === prev) [order[0], order[1]] = [order[1], order[0]];
    for (const i of order) {
      if (out.length >= n) break;
      out.push({ a: pairs[i][0], b: pairs[i][1], target: rng() < 0.5 ? 0 : 1, flip: rng() < 0.5 });
      prev = i;
    }
  }
  return out;
}
function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export const heardWord = (trial) => (trial.target ? trial.b : trial.a);
export const otherWord = (trial) => (trial.target ? trial.a : trial.b);

// A trial's voice: one of the contrast's voices by chance, another than the last one where there is another.
export function pickVoice(list, rng = Math.random, prev = null) {
  if (!list || !list.length) return null;
  const pool = list.length > 1 && prev ? list.filter((v) => v.name !== prev) : list;
  return pool[Math.floor(rng() * pool.length) % pool.length];
}
// A trial's rate: the learner's, ±10% (two decimals).
export const trialRate = (base = 1, rng = Math.random) => Math.round(base * (1 - RATE_SPREAD + 2 * RATE_SPREAD * rng()) * 100) / 100;

// A round is done: its trials join today's entry for the contrast, and mastery is read again.
// Returns { rec, mastered (reached by this round), lost (taken back by it), xp }. Points: 1 + one per five
// right — about what a re-listen earns for the same time; a perception round is not recall.
export function finishPairs(cs, id, { n = 0, ok = 0 } = {}, now = Date.now()) {
  n = nat(n);
  ok = Math.min(n, nat(ok));
  const box = soundsBox(cs);
  const before = isObj(box[id]) ? box[id] : { days: [] };
  if (!n) return { rec: before, mastered: false, lost: false, xp: 0 };
  const d = dayKey(now);
  const days = (Array.isArray(before.days) ? before.days : []).map((x) => ({ ...x }));
  const today = days.find((x) => x.d === d);
  if (today) { today.n = Math.min(MAX_DAY_N, today.n + n); today.ok = Math.min(today.n, today.ok + ok); } else days.push({ d, n, ok });
  const kept = days.slice(-KEEP);
  const rec = { days: kept };
  const m = masteredOf(kept, typeof before.mastered === 'string' ? before.mastered : null, now);
  if (m) rec.mastered = m;
  box[id] = rec;
  return { rec, mastered: !!m && !before.mastered, lost: !m && !!before.mastered, xp: 1 + Math.floor(ok / 5) };
}

// For the Sounds screen and Progress: what the learner has done with a contrast.
// { n, ok, last: { d, n, ok } | null, month: { n, ok } (the last 30 days), mastered, ago (days since last) }
export function statsOf(cs, id, now = Date.now()) {
  const rec = recordOf(cs, id);
  let n = 0, ok = 0;
  const month = { n: 0, ok: 0 };
  for (const x of rec.days) {
    n += x.n;
    ok += x.ok;
    if (daysSince(x.d, now) < 30) { month.n += x.n; month.ok += x.ok; }
  }
  const last = rec.days.length ? { ...rec.days[rec.days.length - 1] } : null;
  return { n, ok, last, month, mastered: rec.mastered || null, ago: last ? daysSince(last.d, now) : null };
}

// Whole per cent, rounded down (never "100%" for 19 of 20).
export const pct = (ok, n) => (n > 0 ? Math.floor((100 * ok) / n) : 0);
