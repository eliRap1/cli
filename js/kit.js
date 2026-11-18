// The talk kit, About me, and goal order (W1-K, ROADMAP B8, B9, B25). Pure: no DOM, loads in Node.
//
// Saved data (each repaired by its sanitizer on every load and backup import):
//   state.ext.me       { name?, gender?: 'f' | 'm' | 'x', city?, job?, age?, family?, aiOk? }   About me (B9). The
//                      engine reads it (learner(): gender for the Hebrew prompts and gendered items, the name in
//                      place of "Dani"); the tutor gets it only when aiOk is true (ai.js aboutLearner).
//   state.ext.outside  [{ ts, course, kind: 'talk-real' | 'listen-extra', min }]   time with the language outside
//                      the app (B8), newest last; also booked by kind in days[k].kinds, never as app practice
//                      time (days[k].ms and .by stay as they were: the daily goal, streak and pace are the app's).
//   state.ext.kit      { talk?: { day, time, min } }   the weekly "When do you talk?" slot (B8).
//   cs.ext.kit         { log: [{ ts, min, words: [{ l1, t }], fixes: [t], own: [key] }] }   "After you talked".
//   cs.ext.goal        { kind, date?, ts, est? }   what the learner is learning for (B25); cs.track holds the
//                      units to teach first (the engine follows it). est: the last trip estimate, cached.
//   cs.ext.next        [{ u, units, ts }]   "Learn this unit next" (DF-4), newest first: the unit asked for and the
//                      units moved to the front with it (those it builds on, then itself). cs.track is these, then
//                      the goal's track (orderOf).

import { registerSanitizer, sanitizer } from './registry.js';
import { state } from './store.js';
import { Session, learner, otherGender, withName, meaningWithName, promptOf, addOwnItem, unitOrder } from './engine.js';
import { itemStrength, reminderIcs } from './motivation.js';
import { dayKey, dayStart, DAY } from './srs.js';
import { words } from './grade.js';
import TRACKS from '../data/tracks.js';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
// One line of plain text: control characters and runs of spaces go, and it is cut to n characters.
const plain = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '');
const COURSE_ID = /^[a-z]{2,8}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const OWN_KEY = /^[a-z0-9_]{1,40}$/;

// ── About me (B9) ─────────────────────────────────────────────────────────────────────────────────────────
// f: a woman, m: a man, x: rather not say (both forms of a gendered sentence stay in practice, and Hebrew
// prompts keep their usual form).
export const GENDERS = ['f', 'm', 'x'];
export const ME_LEN = { name: 40, city: 60, job: 60, family: 120 };
export const AGE_MIN = 1, AGE_MAX = 119;

export function cleanMe(raw, { scope = 'global' } = {}) {
  if (scope !== 'global' || !isObj(raw)) return undefined;
  const out = {};
  for (const [k, n] of Object.entries(ME_LEN)) {
    const v = plain(raw[k], n);
    if (v) out[k] = v;
  }
  if (GENDERS.includes(raw.gender)) out.gender = raw.gender;
  const age = typeof raw.age === 'string' && /^\s*\d{1,3}\s*$/.test(raw.age) ? Number(raw.age) : raw.age;
  if (Number.isInteger(age) && age >= AGE_MIN && age <= AGE_MAX) out.age = age;
  // Only an explicit yes: anything else means nothing is sent.
  if (raw.aiOk === true) out.aiOk = true;
  return Object.keys(out).length ? out : undefined;
}

// Merges a change into the saved details (a field set to '' or null is removed). Returns the clean result.
export function updateMe(change, st = state) {
  const next = { ...(isObj(st.ext.me) ? st.ext.me : {}), ...change };
  for (const [k, v] of Object.entries(next)) if (v === '' || v == null || v === false) delete next[k];
  const clean = cleanMe(next);
  if (clean) st.ext.me = clean;
  else delete st.ext.me;
  return clean || {};
}

// A sentence of the course with the learner's name in it, for the About me screen to show what the name is
// for: the first item that says "Dani" about the learner (never a conversation line).
export function nameExample(course, me) {
  const item = course.items.find((i) => !i.x && !i.own && /\bDani\b/.test(i.t) && i.k !== 'r');
  if (!item) return null;
  return { item, t: withName(item.t, course, me, item) };
}

// ── Goal and order (B25) ──────────────────────────────────────────────────────────────────────────────────
// live: moving there — settling in where the language is spoken (a track in data/tracks.js, German and French).
export const GOALS = ['travel', 'live', 'social', 'work', 'read', 'none'];
// Goals offered only where the course has a track for them (the others are offered everywhere: without a track
// they keep the course's order, which already starts with talking about yourself).
const TRACK_ONLY = ['live'];
// (course may be the catalogue's entry, without its units: the onboarding asks before the course is loaded)
const hasTrack = (course, goal) => Array.isArray(TRACKS[course.id]?.[goal]) || Array.isArray(course.tracks?.[goal]);
// What a course offers: a trip makes no sense for learning to read and write a language you already speak.
export const goalsFor = (course) => (course.script ? ['read', 'social', 'work']
  : ['travel', ...TRACK_ONLY.filter((g) => hasTrack(course, g)), 'social', 'work']);

// The tracks of a course: data/tracks.js, with the course file's own `tracks` winning for the same goal. Only
// units that exist, each once.
export function tracksOf(course) {
  const all = { ...(TRACKS[course.id] || {}), ...(isObj(course.tracks) ? course.tracks : {}) };
  const out = {};
  for (const [goal, ids] of Object.entries(all)) {
    if (!Array.isArray(ids)) continue;
    const list = [...new Set(ids.filter((id) => typeof id === 'string' && course.unitById?.[id]))];
    if (list.length) out[goal] = list;
  }
  return out;
}

const dateOk = (d) => typeof d === 'string' && DATE.test(d) && !Number.isNaN(new Date(d + 'T12:00:00').getTime());
// A day as a timestamp at noon local time (the date input gives 'YYYY-MM-DD').
export const dateTs = (d) => (dateOk(d) ? new Date(d + 'T12:00:00').getTime() : null);
export const dateOf = (ts) => dayKey(ts);

export function cleanGoal(raw, { scope = 'course' } = {}) {
  if (scope !== 'course' || !isObj(raw) || !GOALS.includes(raw.kind)) return undefined;
  const out = { kind: raw.kind, ts: Number.isFinite(raw.ts) ? raw.ts : 0 };
  if (raw.kind === 'travel' && dateOk(raw.date)) out.date = raw.date;
  const e = raw.est;
  if (isObj(e) && typeof e.key === 'string' && e.key.length <= 200 && Array.isArray(e.rows)) {
    const rows = e.rows.filter((r) => Array.isArray(r) && r.length === 3 && r.every(Number.isFinite)).slice(0, 6);
    if (rows.length) out.est = { key: e.key, at: Number.isFinite(e.at) ? e.at : 0, of: Number.isInteger(e.of) ? e.of : 0, rows };
  }
  return out;
}

// Sets what the learner is learning for, and the teaching order that goes with it: the goal's track first
// (cs.track, read by the engine's unitOrder), or the course's own order when the goal has no track. A date only
// for a trip. Returns the saved goal, or null for an unknown goal.
export function setGoal(course, cs, kind, { date = null, now = Date.now() } = {}) {
  if (!GOALS.includes(kind)) return null;
  const goal = { kind, ts: now };
  if (kind === 'travel' && dateOk(date)) goal.date = date;
  (cs.ext ||= {}).goal = goal;
  // (the units the learner moved to the front stay in front: "Learn this unit next" below)
  const track = orderOf(course, cs);
  if (track) cs.track = track;
  else delete cs.track;
  return goal;
}

// The units of the learner's track (their goal's), or [] when the goal has none.
export function goalUnits(course, cs) {
  const kind = cs.ext?.goal?.kind;
  return (kind && tracksOf(course)[kind]) || [];
}

// The teaching order saved with a goal (cs.track) is the goal's track as this build lists it. setGoal copies the
// track into the course state, so a track saved by an older build stays behind when data/tracks.js grows (the
// Spanish travel track: 13 units in daber-41, 20 now): the trip plan and goalUnits count the new units while the
// engine (unitOrder) still teaches the old order, and the units added for the scenes come dozens of units late. The
// app brings it up to date when the course is opened (js/app.js); the trip estimate kept with the goal goes too (it
// was worked out on the old order, and its key does not name the track). Units the learner moved to the front
// ("Learn this unit next", cs.ext.next) stay in front of it. An order left with neither a goal nor such a unit goes
// (the course's own order): only those two make one, and a course started again (js/checkpoint.js resetCourse)
// keeps the order but not the picks that made it, so without a goal the units once moved would stay in front for
// good, with nothing on the course map to say so or to put them back. Without a goal, a pick or a stored order
// nothing changes. → true when cs changed (the caller saves).
export function syncTrack(course, cs) {
  if (!course || !cs) return false;
  const track = orderOf(course, cs);
  const same = track
    ? Array.isArray(cs.track) && cs.track.length === track.length && cs.track.every((id, k) => id === track[k])
    : !Object.prototype.hasOwnProperty.call(cs, 'track');
  if (same) return false;
  if (track) cs.track = track;
  else delete cs.track;
  if (cs.ext?.goal) delete cs.ext.goal.est;
  return true;
}

export const unitMet = (course, cs, id) => !!course.unitById[id]?.items.every((i) => cs.intro[i.id]);

// How far the learner is along a list of units: { of, done (units met in full), next (first unit not yet) }.
export function trackProgress(course, cs, units) {
  const done = units.filter((id) => unitMet(course, cs, id));
  return { of: units.length, done: done.length, next: units.find((id) => !unitMet(course, cs, id)) || null };
}

// ── "Learn this unit next" (DF-4) ─────────────────────────────────────────────────────────────────────────
// A unit asked for out of order moves to the front of the learner's order, after the units it builds on that are
// not met yet; the goal's track (or the course's order) follows. The engine needs nothing new: cs.track is the
// order it teaches (engine unitOrder), and the session's new items come from the front of it.
//
// What a unit builds on, told by its words (a course has no prerequisite list: each unit is written with the
// words of the units before it in the course's order). Counted as tools/known.mjs counts: the words of item targets
// (with their alternatives and homophones) and of the conversations heard; numbers, the conversations' speakers,
// a capitalised word after the first of its sentence (not in German, where every noun has one) and the course's
// international words pass. A unit is ready when its sentences hold at least NEXT_SAYS of the known words the
// course's order gives them (the rest of their words are the unit's own new ones), and its conversation, heard the
// day after it, NEXT_TALK of its words (or as many as the course's order gives it). Short of that, the earlier unit
// (in the course's order) that teaches most of the missing words is taken — the earliest of equals — and the same is
// asked of it in turn. Why these two: the hand-made travel tracks (data/tracks.js) meet them — 0.85 or more of the
// course order's known words in their units' sentences for 111 of their 117 units (none under 0.72), and nine words
// in ten of each conversation (tests/fix-de-data.test.mjs) — so a unit moved forward is as well prepared as a travel
// unit is. Asking for every word the course's order knows would bring most of the course along (German, from the
// start: 657 units moved over its 40 units, against 392; a unit of the second half comes with 9 to 20 now).
export const NEXT_SAYS = 0.85, NEXT_TALK = 0.9;
// Picks kept (the newest first). Past this many, a pick that moves nothing the learner sees goes first (its unit met
// in full, or gone from the course), and only then the oldest: its unit goes back to its place, and the course map
// says so when it happens (js/views/course.js).
export const NEXT_MAX = 12;

const wordIndexes = new WeakMap();
// The words of a course, unit by unit (worked out once per course object).
function wordIndex(course) {
  let ix = wordIndexes.get(course);
  if (ix) return ix;
  const lang = course.lang || '';
  const capsAreNouns = /^de/.test(lang);
  const W = (s) => words(String(s ?? ''), lang).split(' ').filter(Boolean);
  const names = new Set(course.units.flatMap((u) => (u.story?.lines || []).flatMap((l) => W(l.who))));
  const intl = new Set((Array.isArray(course.intl) ? course.intl : []).flatMap(W));
  // the words of a text that must be known: not a number, a name, a letter spelled out or an international word
  const counted = (text) => {
    const out = [];
    for (const sentence of String(text ?? '').split(/(?<=[.!?…])\s+/)) {
      sentence.split(/\s+/).filter(Boolean).forEach((tok, i) => {
        const bare = tok.replace(/^[^\p{L}]+/u, '');
        if (capsAreNouns && /^\p{Lu}$/u.test(bare.replace(/[^\p{L}]/gu, ''))) return;
        if (!capsAreNouns && i > 0 && /^\p{Lu}/u.test(bare)) return;
        for (const w of W(tok)) if (!/^\d/.test(w) && !names.has(w) && !intl.has(w)) out.push(w);
      });
    }
    return out;
  };
  const at = new Map(course.units.map((u, i) => [u.id, i]));
  const teaches = new Map(), says = new Map(), talk = new Map(), heard = new Map();
  for (const u of course.units) {
    const items = u.items.filter((it) => it.k !== 'l');
    teaches.set(u.id, new Set(items.flatMap((it) => [it.t, ...(it.alt || []), ...(it.hom || [])].flatMap(W))));
    says.set(u.id, items.flatMap((it) => counted(it.t)));
    const lines = u.story?.lines || [];
    talk.set(u.id, lines.flatMap((l) => counted(l.t)));
    heard.set(u.id, new Set(lines.flatMap((l) => W(l.t))));
  }
  // How much of each unit is known in the course's own order: the most that can be asked of it.
  const full = new Map();
  const known = new Set();
  for (const u of course.units) {
    const before = share(says.get(u.id), known);
    for (const w of teaches.get(u.id)) known.add(w);
    full.set(u.id, { says: before, talk: share(talk.get(u.id), known) });
    for (const w of heard.get(u.id)) known.add(w);
  }
  ix = { W, at, teaches, says, talk, heard, full };
  wordIndexes.set(course, ix);
  return ix;
}
function share(list, known) {
  if (!list.length) return 1;
  let n = 0;
  for (const w of list) if (known.has(w)) n++;
  return n / list.length;
}
// The words the learner knows: the items met (unit items and the words lane), the conversations heard.
function knownWords(course, cs, ix) {
  const known = new Set();
  for (const u of course.units) {
    for (const it of u.items) if (it.k !== 'l' && cs.intro?.[it.id]) for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) for (const w of ix.W(s)) known.add(w);
    if (cs.stories?.[u.id]) for (const w of ix.heard.get(u.id)) known.add(w);
  }
  for (const it of course.wordItems || []) if (cs.intro?.[it.id]) for (const w of ix.W(it.t)) known.add(w);
  return known;
}

// The units `id` builds on that the learner has not met in full, in the course's order (see above). [] for a
// unit that needs nothing more; the literacy course is not asked (its units build letter by letter on all before).
export function unitNeeds(course, cs, id) {
  if (!course.unitById?.[id] || course.script) return [];
  const ix = wordIndex(course);
  const base = knownWords(course, cs, ix);
  const open = (u) => !unitMet(course, cs, u.id);
  const chosen = new Set();
  for (let guard = 0; guard <= course.units.length; guard++) {
    const seq = [...chosen].sort((a, b) => ix.at.get(a) - ix.at.get(b)).concat(id);
    const known = new Set(base);
    let add = null;
    for (const v of seq) {
      const full = ix.full.get(v);
      let miss = [];
      if (share(ix.says.get(v), known) < NEXT_SAYS * full.says - 1e-9) miss = ix.says.get(v).filter((w) => !known.has(w));
      const then = new Set([...known, ...ix.teaches.get(v)]);
      if (!miss.length && share(ix.talk.get(v), then) < Math.min(NEXT_TALK, full.talk) - 1e-9) miss = ix.talk.get(v).filter((w) => !then.has(w));
      if (miss.length) {
        // the unit before it that teaches (or lets the learner hear) most of the missing words; the earliest of equals
        let best = null, most = 0;
        for (const u of course.units) {
          if (ix.at.get(u.id) >= ix.at.get(v)) break;
          if (chosen.has(u.id) || !open(u)) continue;
          let n = 0;
          for (const w of miss) if (ix.teaches.get(u.id).has(w) || ix.heard.get(u.id).has(w)) n++;
          if (n > most) { most = n; best = u.id; }
        }
        if (best) { add = best; break; }
      }
      for (const w of ix.teaches.get(v)) known.add(w);
      for (const w of ix.heard.get(v)) known.add(w);
    }
    if (!add) break;
    chosen.add(add);
  }
  return [...chosen].sort((a, b) => ix.at.get(a) - ix.at.get(b));
}

const isUnitId = (x) => typeof x === 'string' && /^[a-z0-9-]{1,32}$/.test(x);
// The learner's picks (cs.ext.next) whose unit this course has, each with its units that still exist.
export function nextPicks(course, cs) {
  const list = Array.isArray(cs?.ext?.next) ? cs.ext.next : [];
  return list.filter((p) => course?.unitById?.[p?.u])
    .map((p) => ({ ...p, units: (Array.isArray(p.units) ? p.units : [p.u]).filter((id) => course.unitById[id]) }));
}
// The order the learner is taught in (cs.track): the units of their picks, newest pick first, then their goal's
// track. null: the course's own order.
export function orderOf(course, cs) {
  const out = [];
  const seen = new Set();
  const put = (id) => { if (!seen.has(id)) { seen.add(id); out.push(id); } };
  for (const p of nextPicks(course, cs)) p.units.forEach(put);
  const kind = cs?.ext?.goal?.kind;
  for (const id of (kind && tracksOf(course)[kind]) || []) put(id);
  return out.length ? out : null;
}
// Unit ids in the order taught now, the ones met in full left out.
const openOrder = (course, cs) => unitOrder(course, cs).filter((u) => !unitMet(course, cs, u.id)).map((u) => u.id);

// What "Learn this unit next" would do for unit `id`: { unit, needs: [ids it builds on, not met], units: those and
// itself (the unit's own place last, if not met), already: these come first anyway (nothing would move) }; null
// for a unit met in full, an unknown unit, or the literacy course.
export function nextPlan(course, cs, id) {
  const unit = course.unitById?.[id];
  if (!unit || course.script || unitMet(course, cs, id)) return null;
  const needs = unitNeeds(course, cs, id);
  const units = [...needs, id];
  const head = openOrder(course, cs).slice(0, units.length);
  const already = head.length === units.length && units.every((u) => head.includes(u));
  return { unit, needs, units, already };
}

// Moves unit `id` (and what it builds on) to the front: a pick saved in cs.ext.next, cs.track made again. A pick of
// the same unit before is replaced; past NEXT_MAX picks, one that moves nothing any more goes before the oldest.
// The trip estimate kept with the goal goes (it was worked out on the old order).
// → the pick (to undo with), or null when there is nothing to move.
export function learnNext(course, cs, id, { now = Date.now() } = {}) {
  const plan = nextPlan(course, cs, id);
  if (!plan || plan.already) return null;
  const pick = { u: id, units: plan.units, ts: now };
  const ext = (cs.ext ||= {});
  const list = [pick, ...(Array.isArray(ext.next) ? ext.next : []).filter((p) => p?.u !== id)];
  while (list.length > NEXT_MAX) {
    // the oldest pick whose unit is met in full or gone (never the new one); none: the oldest of all
    let k = list.length - 1;
    while (k > 0 && course.unitById[list[k]?.u] && !unitMet(course, cs, list[k].u)) k--;
    list.splice(k > 0 ? k : list.length - 1, 1);
  }
  ext.next = list;
  applyOrder(course, cs);
  return pick;
}
// Takes a pick back (Undo, "Put it back"): the unit returns to its place in the goal's or the course's order.
export function undoNext(course, cs, pick) {
  const list = Array.isArray(cs?.ext?.next) ? cs.ext.next : [];
  const k = list.findIndex((p) => p?.u === pick?.u && p?.ts === pick?.ts);
  if (k < 0) return false;
  list.splice(k, 1);
  if (!list.length) delete cs.ext.next;
  applyOrder(course, cs);
  return true;
}
function applyOrder(course, cs) {
  const track = orderOf(course, cs);
  if (track) cs.track = track;
  else delete cs.track;
  if (cs.ext?.goal) delete cs.ext.goal.est;
}
// The pick that moved unit `id`, while it is not met in full (the course map offers to put it back).
export const pickOf = (course, cs, id) => (unitMet(course, cs, id) ? null : nextPicks(course, cs).find((p) => p.u === id) || null);
// The newest pick whose unit is not met in full yet: { pick, unit, needs: its other units not met yet }, or null.
export function activePick(course, cs) {
  for (const p of nextPicks(course, cs)) {
    if (unitMet(course, cs, p.u)) continue;
    return { pick: p, unit: course.unitById[p.u], needs: p.units.filter((id) => id !== p.u && !unitMet(course, cs, id)) };
  }
  return null;
}

// cs.ext.next as saved: picks with a unit id, its units (unit ids, the unit itself among them) and a time.
export function cleanNext(raw, { scope = 'course' } = {}) {
  if (scope !== 'course' || !Array.isArray(raw)) return undefined;
  const seen = new Set();
  const out = [];
  for (const p of raw) {
    if (!isObj(p) || !isUnitId(p.u) || !Number.isFinite(p.ts) || !Array.isArray(p.units) || seen.has(p.u)) continue;
    const units = [...new Set(p.units.filter(isUnitId))].slice(0, 100);
    if (!units.includes(p.u)) continue;
    seen.add(p.u);
    out.push({ u: p.u, units, ts: p.ts });
    if (out.length >= NEXT_MAX) break;
  }
  return out.length ? out : undefined;
}

// Unit numbers as the course map shows them, runs joined: [1, 3, 4, 5, 9] → "1, 3-5, 9" (a hyphen: it stays
// between its numbers in right-to-left text too).
export function unitNumbers(course, ids) {
  const ns = [...new Set(ids.map((id) => course.unitById[id]?.index).filter(Number.isInteger).map((i) => i + 1))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < ns.length; i++) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    out.push(j - i >= 2 ? `${ns[i]}-${ns[j]}` : j > i ? `${ns[i]}, ${ns[j]}` : `${ns[i]}`);
    i = j;
  }
  return out.join(', ');
}

// A small seeded generator, so that the same learner on the same day always gets the same estimate.
function rngFrom(seed) {
  let s = (seed >>> 0) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// What a step of the simulated session costs. perEx: one exercise at the learner's item pace (exercises a
// minute of the time spent on items, store.itemPace: the packages' time, which has a step of its own here, is
// left out of it). An introduction is shorter, an explanation and a conversation longer; a package's step
// (listening, a scene…) costs what its slot planned for it.
function stepMs(st, perEx) {
  if (st.kind === 'ex' || st.kind === 'contrast') return perEx;
  if (st.kind === 'intro') return perEx * 0.6;
  if (st.kind === 'pattern') return 25000;
  if (st.kind === 'story') return 150000;
  return Number.isFinite(st.ms) && st.ms > 0 ? st.ms : 60000;
}

// A package's practice (a scene, a story heard again, a sounds round…) is planned by its own schedule, which
// the simulation cannot move on (only the package's screen rates it): left alone, the same scene would come up
// every simulated day. Once one has been done, the package's next step is not counted for this many days —
// their schedules space them at least that far (scenes and stories heard again: a day or two at first, the
// message to answer: three). Judgement, on the cautious side.
export const SLOT_GAP_DAYS = 2;

export const PLAN_MINUTES = [5, 10, 15, 20];
export const PLAN_MAX_DAYS = 365;
const STEP_GUARD = 600; // steps in one simulated day at most: a plan that never ends is a bug, not a learner

// Forward simulation of the real engine (Session: reviews first, the day's ceiling on new items, the
// packages' slots), one session a day of `minutes`, on a copy of the learner's course state. Answers are right
// with probability `accuracy`. Day 0 is today, with `usedMs` of it already practised and `newToday` items
// already met. pace: what the session screen gives the engine (store.pace: exercises a minute of all the time
// practised); itemPace: what one exercise costs (store.itemPace), the same by default. Returns { doneAt: the
// day every item of `units` has been met (day start), or null within `days`; by: units met in full at the end;
// of }.
// (a generator that pauses after each simulated day, so that tripPlanLater can let the screen breathe)
function* trackRun({ course, cs, units, minutes = 10, days = 90, now = Date.now(), pace = 5, itemPace = pace, accuracy = 0.85, me = {}, usedMs = 0, newToday = 0, seed = 7 }) {
  const of = units.length;
  const sim = JSON.parse(JSON.stringify(cs));
  sim.ext ||= {};
  const items = units.flatMap((id) => course.unitById[id]?.items || []);
  const done = () => items.every((i) => sim.intro[i.id]);
  const by = () => units.filter((id) => unitMet(course, sim, id)).length;
  if (done()) return { doneAt: dayStart(now), by: of, of };
  const rng = rngFrom(seed);
  const perEx = 60000 / Math.min(6, Math.max(2, itemPace));
  const acc = Math.min(0.97, Math.max(0.5, accuracy));
  let day = dayStart(now);
  const served = {}; // slot name → the simulated day its last step was counted
  for (let d = 0; d < days; d++) {
    // (each later day starts in the morning; today starts now, with what is left of today's minutes)
    let t = d === 0 ? Math.max(now, day + 9 * 3600000) : day + 9 * 3600000;
    let left = minutes * 60000 - (d === 0 ? usedMs : 0);
    if (left >= 60000) {
      const s = new Session({ course, cs: sim, minutes, now: t, rng, pace, me, recentAccuracy: acc, newToday: d === 0 ? newToday : 0 });
      for (let n = 0; left > 0 && n < STEP_GUARD; n++) {
        const allowNew = left > 90000; // as the session screen: nothing new in the last minute and a half
        const st = s.next({ allowNew, now: t }) || (s.extend(t, { allowNew }) ? s.next({ allowNew, now: t }) : null);
        if (!st) break;
        if (st.slot) {
          if (served[st.slot] != null && d - served[st.slot] < SLOT_GAP_DAYS) { s.finishStep(st, {}); continue; }
          served[st.slot] = d;
        }
        if (st.kind === 'pattern') s.finishPattern(st, t);
        else if (st.kind === 'intro') s.finishIntro(st, {}, t);
        else if (st.kind === 'story') s.finishStory(st, { correct: 2, total: 3 }, t);
        else if (st.kind === 'ex') { const ok = rng() < acc; s.answer(st, { correct: ok, rating: ok ? 3 : 1 }, t); }
        else if (st.kind === 'contrast') s.finishContrast(st, { right: true }, t);
        else if (st.kind === 'reply') s.finishReply(st, { rating: 3 }, t);
        else s.finishStep(st, {});
        const ms = stepMs(st, perEx);
        left -= ms;
        t += ms;
      }
    }
    if (done()) return { doneAt: day, by: of, of };
    day = dayStart(day + DAY + 3 * 3600000); // (a day with a clock change is 23 or 25 hours)
    yield;
  }
  return { doneAt: null, by: by(), of };
}
const drain = (run) => { for (;;) { const r = run.next(); if (r.done) return r.value; } };
export const simulateTrack = (args) => drain(trackRun(args));

// The trip estimate (B25): for each daily time in `options` (and the learner's own), whether the goal's units
// are all met by the trip, and when; how many otherwise. With no date: when, within a year.
// → null (no track) | { units, of, doneNow, past?, until, days, rows: [{ min, doneAt, by }], need, mine }
//   need: the smallest daily time that covers the track in time (null: none of them does); mine: the row of
//   the learner's own minutes.
function* planRun({ course, cs, minutes = 10, now = Date.now(), pace = 5, itemPace = pace, accuracy = 0.85, me = {}, usedMs = 0, newToday = 0, options = PLAN_MINUTES }) {
  const goal = cs.ext?.goal;
  const units = goalUnits(course, cs);
  if (!goal || !units.length) return null;
  const of = units.length;
  const doneNow = trackProgress(course, cs, units).done;
  const until = goal.kind === 'travel' ? dateTs(goal.date) : null;
  const days = until ? Math.round((dayStart(until) - dayStart(now)) / DAY) : PLAN_MAX_DAYS;
  const base = { units, of, doneNow, until, days: Math.max(0, days), rows: [], need: null, mine: null };
  if (doneNow === of) return base;
  if (until && days < 0) return { ...base, past: true }; // (a trip today is not past: nothing more can be met by it)
  const span = Math.min(days, PLAN_MAX_DAYS);
  const mins = [...new Set([...options, minutes])].filter((m) => Number.isFinite(m) && m > 0).sort((a, b) => a - b);
  // (the course state as it is now: worked out a slice at a time, the learner may go on meanwhile)
  const frozen = JSON.parse(JSON.stringify(cs));
  for (const min of mins) base.rows.push({ min, ...(yield* trackRun({ course, cs: frozen, units, minutes: min, days: span, now, pace, itemPace, accuracy, me, usedMs, newToday })) });
  base.need = base.rows.find((r) => r.doneAt != null) || null;
  base.mine = base.rows.find((r) => r.min === minutes) || null;
  return base;
}
export const tripPlan = (args) => drain(planRun(args));

// The same, worked out about `slice` ms at a time with the screen's turn in between: in one go it takes
// 100–200 ms on a laptop and about a second on a slow phone, long enough to freeze Home. Resolves to the plan,
// or null once `alive()` says nobody is waiting for it any more (the screen was left).
export async function tripPlanLater(args, { slice = 12, alive = () => true, pause = () => new Promise((r) => setTimeout(r, 0)) } = {}) {
  const clock = () => (globalThis.performance?.now ? performance.now() : Date.now());
  const run = planRun(args);
  let from = clock();
  for (;;) {
    const r = run.next();
    if (r.done) return r.value;
    if (clock() - from >= slice) {
      await pause();
      if (!alive()) return null;
      from = clock();
    }
  }
}

// The answers' success rate the estimate assumes for weeks ahead: the learner's own over their last 600
// graded answers (about three weeks at ten minutes a day; not 40, which one poor session can swing), drawn
// toward a usual 0.85 while there are few (as if 40 such answers came first), then kept within 0.75–0.95 and
// rounded to 0.05. Why the band: the engine keeps the load where most answers are right (below 0.7 it halves
// the new items), so a run of poor sessions does not last for months — taken as the rate for the whole trip it
// moved the date by months (0.7 → 98 days, 0.65 → 257, the Spanish track at 10 minutes). Rounded, so that the
// cached estimate is not worked out again for a change that makes no difference. Why 600: one step of 0.05 moves
// a date by about a fifth, and over 200 answers a learner who gets 85% right reads 0.8 or 0.9 about a third of
// the time by chance; over 600, about a tenth (forward runs of the five travel tracks, estimates made on nine days
// of the first three months: within ±15% of the run 33 of 45 times with 200, 38 of 45 with 600). Conversation
// lines and drills are left out, as in store.recentAccuracy.
export const ACC_PRIOR = 0.85, ACC_WINDOW = 600, ACC_WEIGHT = 40, ACC_MIN = 0.75, ACC_MAX = 0.95;
export function planAccuracy(courseId, log = state.log) {
  const rows = (Array.isArray(log) ? log : []).filter((r) => Array.isArray(r) && r[1] === courseId && !/:~|:d:/.test(String(r[2]))).slice(-ACC_WINDOW);
  const ok = rows.filter((r) => r[4] > 1).length;
  const acc = (ok + ACC_PRIOR * ACC_WEIGHT) / (rows.length + ACC_WEIGHT);
  return Math.round(Math.min(ACC_MAX, Math.max(ACC_MIN, acc)) * 20) / 20;
}
// The measured pace, to the half exercise a minute (store.pace moves a little with every session).
export const planPace = (p) => Math.round(Math.min(6, Math.max(2, Number(p) || 5)) * 2) / 2;
// The pace the estimate gives the engine until the learner's own is measured (store.pace(id, now, PLAN_PACE)):
// the 2.8–3.1 a learner who answers in about 12 seconds settles at (forward runs, every course), not the 5 the
// engine starts a first session with — a plan of months at 5 met new items a quarter faster than the learner
// then does. One exercise meanwhile costs store.ITEM_PACE.
export const PLAN_PACE = 3;

// What the estimate depends on: the same key means the same answer, so it is worked out again only when one
// of these has changed (another day, items met, the daily time, the date, the pace).
export function planKey(course, cs, { minutes, now = Date.now(), pace = 5, itemPace = pace, accuracy = 0.85, me = {} }) {
  const g = cs.ext?.goal || {};
  const met = Object.keys(cs.intro || {}).length;
  return [course.id, g.kind || '', g.date || '', minutes, met, dayKey(now), pace.toFixed(1), itemPace.toFixed(1), accuracy.toFixed(2), me.gender || ''].join('|');
}
// The estimate in the compact form kept in cs.ext.goal.est, and back.
export const packPlan = (key, plan, now = Date.now()) => ({ key, at: now, of: plan.of, rows: plan.rows.map((r) => [r.min, r.doneAt || 0, r.by]) });
export function unpackPlan(course, cs, est, now = Date.now()) {
  const units = goalUnits(course, cs);
  const goal = cs.ext?.goal;
  if (!est || !goal || !units.length) return null;
  const until = goal.kind === 'travel' ? dateTs(goal.date) : null;
  const rows = est.rows.map(([min, doneAt, by]) => ({ min, doneAt: doneAt || null, by, of: est.of }));
  const plan = { units, of: units.length, doneNow: trackProgress(course, cs, units).done, until, rows, need: rows.find((r) => r.doneAt != null) || null };
  if (until && dayStart(until) < dayStart(now)) plan.past = true;
  return plan;
}

// What the estimate comes to, for the words on screen:
//   met         every unit of the track is met already
//   past        the trip date has passed
//   mineDone    the learner's daily time covers the track before the trip            { mine }
//   need        it does not, a longer daily time would                                { mine, need }
//   none        not even the longest daily time does (best: what it reaches)          { mine, best }
//   noDate      no trip date: when the learner's daily time covers it                 { mine }
//   noDateYear  no trip date, and not within a year                                  { mine }
// The longer time offered (need) is always longer than the learner's own: the simulation draws right and wrong
// answers at random, so two daily times can, rarely, come out in the "wrong" order.
export function planVerdict(plan, minutes) {
  if (!plan) return null;
  if (plan.doneNow >= plan.of) return { kind: 'met' };
  if (plan.past) return { kind: 'past' };
  const mine = plan.rows.find((r) => r.min === minutes) || null;
  if (plan.until) {
    if (mine?.doneAt) return { kind: 'mineDone', mine };
    const need = plan.rows.find((r) => r.doneAt && r.min > minutes);
    if (need) return { kind: 'need', mine, need };
    return { kind: 'none', mine, best: plan.rows.reduce((a, r) => (!a || r.by > a.by || (r.by === a.by && r.min > a.min) ? r : a), null) };
  }
  return mine?.doneAt ? { kind: 'noDate', mine } : { kind: 'noDateYear', mine };
}

// ── "Before you talk" (B8) ────────────────────────────────────────────────────────────────────────────────
export const ABOUT_MAX = 8, ABOUT_MIN = 6, QUESTIONS_MAX = 5, REPAIR_MAX = 6;
// Topics the card always takes from the newest end (what the learner is working on now); the older ones take
// turns, week by week, for the places left. Judgement: three of eight sentences, two of five questions.
export const ABOUT_FRESH = 3, QUESTIONS_FRESH = 2;
// A sentence about the speaker, told by its English meaning (the one field every course has). Not "Me too" or
// "Me neither": an answer to someone else's sentence says nothing about you on its own.
const FIRST_PERSON = /^(I|I'm|I've|I'd|I'll|My|We|We're|We've|We'd|Our)\b/;
const QUESTION = /\?\s*$/;
// What asks for help in a conversation — again, slower, a spelling, a meaning — told by the English meaning
// as well: a course without a repair list (data/FORMAT.md `repair`) still has such sentences, and they belong
// under "When you get lost", not among the sentences about yourself.
export const REPAIR_EN = /\b(repeat|again|once more|one more time|slow(ly|er)?|too fast|(do not|don'?t|didn'?t) (understand|catch|get)|what does .*mean|what do you mean|how do you (say|spell)|spell (it|that)|write it|(one|just a) moment|pardon|speak english)\b/i;
const talksToYou = (it) => /\byou(r)?\b/i.test(it.en || '');
// Whose sentence it is, where that matters: the item's `g`, or its English meaning's "(woman speaking)" — some
// early units mark the pair only there.
const SPEAKER = /\((wo)?man speaking\)/i;
export const speakerOf = (it) => it.g || (SPEAKER.test(it.en || '') ? (/\(woman/i.test(it.en) ? 'f' : 'm') : null);
// The learner's own form of a gendered pair; with no gender given, one of the two (the first met), not both.
function ownForms(items, me) {
  const g = me?.gender;
  const seen = new Set();
  return items.filter((it) => {
    const who = speakerOf(it);
    if (!who) return true;
    if (g === 'f' || g === 'm') return who === g;
    const key = it.unit + '|' + (it.en || '').replace(SPEAKER, '').trim();
    return !seen.has(key) && seen.add(key);
  });
}
// The learner's own form of a sentence whose other gender is only an alternative answer, not an item of its
// own ("Sono molto contento", alt "Sono molto contenta"; "Estoy muy ocupada", alt "… ocupado"): an alt that
// differs from the target in one word, by a gender ending of the course's language (German "gern" / "gerne" is
// not one, French "pris" / "prise" is). Only a sentence about "I" (its English meaning): in "we" and "my boss"
// the ending is not the speaker's. Where it still guesses wrong ("my friend", amigo / amiga), the sentence shown
// is an accepted answer all the same. → { m, f } (the two sentences) or null.
const O_A = [
  (m, f) => m.length >= 4 && m.endsWith('o') && f === m.slice(0, -1) + 'a', // cansado / cansada, contento, solo
  (m, f) => m.endsWith('or') && f === m + 'a', //                              profesor / profesora
];
const GENDER_ENDING = {
  es: O_A, it: O_A, pt: O_A,
  fr: [
    (m, f) => m.endsWith('é') && f === m + 'e', //                             fatigué / fatiguée, né / née
    (m, f) => m.length >= 4 && /[^aeiouyé]$/i.test(m) && f === m + 'e', //    pris / prise, content / contente
    (m, f) => m.endsWith('en') && f === m + 'ne', //                           italien / italienne
  ],
  de: [(m, f) => m.length >= 4 && f === m + 'in'], //                          Lehrer / Lehrerin
};
const bare = (w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
// lang: the course's id ('es', 'fr'…), by default the item's own (its unit id starts with it).
export function genderPair(it, lang = String(it.unit || '').replace(/\d.*$/, '')) {
  const rules = GENDER_ENDING[lang];
  if (!rules || speakerOf(it) || !/^I\b/.test(it.en || '') || !Array.isArray(it.alt)) return null;
  const a = it.t.split(/\s+/);
  for (const alt of it.alt) {
    const b = String(alt).split(/\s+/);
    if (a.length !== b.length) continue;
    const diff = a.map((w, i) => [bare(w), bare(b[i])]).filter(([x, y]) => x !== y);
    if (diff.length !== 1) continue;
    const [x, y] = diff[0];
    if (rules.some((same) => same(x, y))) return { m: it.t, f: alt };
    if (rules.some((same) => same(y, x))) return { m: alt, f: it.t };
  }
  return null;
}
// What the learner says: their own form where the item has one only as an alt; else the item's target.
export const ownText = (it, me, lang) => {
  const g = me?.gender;
  return (g === 'f' || g === 'm') ? genderPair(it, lang)?.[g] || it.t : it.t;
};
// Taught items only: not a letter, nor what people say to the learner (k: 'r'), a drill, a conversation line
// or the learner's own (unchecked) sentence.
const plainItem = (it) => !it.x && !it.own && it.k !== 'l' && it.k !== 'r' && it.k !== 'd' && it.lane !== 'words';
// What a sentence says, for telling two that say the same apart: its English meaning without the bracketed
// notes ("(informal)", "(woman speaking)"), the punctuation, and a "not" ("I'm tired" / "I'm not tired" are
// one thing to say on a card).
const sense = (it) => (it.en || it.t).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/\b(not|n't)\b|n't\b/g, ' ').replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
// The learner's name: "Soy Dani" and "Me llamo Dani" both say it — one is enough.
const saysName = (it) => /\bDani\b/.test(it.t);

// The card takes turns week by week — which older topics come up, which sentences of a topic — and stays the
// same all week (a card shared on Monday is the one printed on Thursday).
export const weekOf = (now) => Math.floor(dayStart(now) / (7 * DAY));
const rotate = (list, n) => {
  const k = list.length ? ((n % list.length) + list.length) % list.length : 0;
  return [...list.slice(k), ...list.slice(0, k)];
};

// Up to `max` rows spread over their topics (units that share a `topic` tag are one topic): the `fresh` newest
// topics every week, the older ones taking turns for the places left. One row from each chosen topic, newest
// topic first, then a second (at most `per` from a topic, unless that leaves fewer than `min`). Within a topic
// the higher `tier` first, the rows of a tier taking turns. A card that only took the strongest would show the
// first units' sentences for good: once both memories pass 21 days, every item is as strong as the next.
function spread(rows, { min, max, per, fresh, week, tier = () => 0 }) {
  const topics = new Map();
  for (const r of rows) {
    if (!topics.has(r.topic)) topics.set(r.topic, { at: -1, rows: [] });
    const tpc = topics.get(r.topic);
    tpc.at = Math.max(tpc.at, r.pos);
    tpc.rows.push(r);
  }
  const list = [...topics.values()].sort((a, b) => b.at - a.at);
  for (const tpc of list) {
    const tiers = [...new Set(tpc.rows.map(tier))].sort((a, b) => b - a);
    tpc.rows = tiers.flatMap((x) => rotate(tpc.rows.filter((r) => tier(r) === x).sort((a, b) => a.ord - b.ord), week));
  }
  const left = Math.max(0, max - fresh);
  const chosen = list.length <= max ? list : [...list.slice(0, fresh), ...rotate(list.slice(fresh), week * left).slice(0, left)];
  const out = [];
  for (let round = 0; out.length < max && (round < per || out.length < min); round++) {
    const before = out.length;
    for (const tpc of chosen) if (out.length < max && tpc.rows[round]) out.push(tpc.rows[round]);
    if (out.length === before) break;
  }
  return out;
}

// One sentence of each meaning: the solid one, else the stronger, else the one taught first.
function oneEach(rows) {
  const best = new Map();
  for (const r of rows) {
    const k = sense(r.item);
    const b = best.get(k);
    if (!b || r.solid > b.solid || (r.solid === b.solid && (r.strength > b.strength || (r.strength === b.strength && r.ord < b.ord)))) best.set(k, r);
  }
  return rows.filter((r) => best.get(sense(r.item)) === r);
}

// The card, built from what the learner has met: { about: [{ unit, items }], questions, repair: [{ item, met }],
// newest: unit | null }. Each row carries `solid` (both memories past 21 days) and `t`, what the learner says
// (ownText). It grows with the learner (see spread) and changes week by week (`now`).
export function talkCard(course, cs, { me = learner(), now = Date.now() } = {}) {
  const met = (it) => !!cs.intro[it.id];
  // The course's repair list; without one, the sentences the learner has met that ask for help.
  const listed = (course.repair || []).map((id) => course.byId[id]).filter(Boolean);
  const helpers = listed.length ? listed : course.items.filter((it) => plainItem(it) && met(it) && REPAIR_EN.test(it.en || ''));
  const repairIds = new Set(helpers.map((it) => it.id));
  const asksHelp = (it) => repairIds.has(it.id) || REPAIR_EN.test(it.en || '');
  const order = unitOrder(course, cs);
  const pos = new Map(order.map((u, i) => [u.id, i]));
  const all = order.flatMap((u) => u.items);
  const ord = new Map(all.map((it, i) => [it.id, i]));
  const items = ownForms(all.filter((it) => plainItem(it) && met(it) && !otherGender(it, me)), me);
  const week = weekOf(now);
  const tag = (it) => {
    const unit = course.unitById[it.unit];
    const strength = itemStrength(cs, it);
    return Object.assign(Object.create(null), {
      item: it, t: ownText(it, me, course.id), solid: strength >= 1, strength,
      // (units that share a topic share a group)
      topic: unit.topic || unit.id, pos: pos.get(it.unit) ?? 0, ord: ord.get(it.id) ?? 0,
    });
  };
  const view = ({ item, t, solid }) => Object.assign(Object.create(null), { item, t, solid });

  // 6–8 sentences about yourself: solid ones when there are enough of them, spread over the topics — the
  // newest every week, the others in turn — with the learner's name once, at the head of its topic.
  const about = oneEach(items.filter((it) => FIRST_PERSON.test(it.en || '') && !QUESTION.test(it.t) && !asksHelp(it) && it.t.split(/\s+/).length >= 2).map(tag));
  const solidOnly = about.filter((r) => r.solid).length >= ABOUT_MIN;
  const pool = about.filter((r) => !solidOnly || r.solid);
  // ("My name is…" before "I'm…": the way people say it when they meet)
  const name = pool.filter((r) => saysName(r.item))
    .sort((a, b) => Number(/^My name\b/.test(b.item.en || '')) - Number(/^My name\b/.test(a.item.en || '')) || b.solid - a.solid || b.strength - a.strength || a.ord - b.ord)[0];
  const n = name ? 1 : 0;
  const mine = [...(name ? [name] : []), ...spread(pool.filter((r) => !saysName(r.item)), {
    min: ABOUT_MIN - n, max: ABOUT_MAX - n, per: 2, fresh: ABOUT_FRESH, week, tier: (r) => Number(r.solid),
  })];
  const groups = new Map();
  for (const row of mine.sort((a, b) => a.pos - b.pos || (a === name ? -1 : b === name ? 1 : a.ord - b.ord))) {
    if (!groups.has(row.topic)) groups.set(row.topic, { unit: course.unitById[row.item.unit], items: [] });
    groups.get(row.topic).items.push(view(row));
  }

  // 5 questions to ask, one a topic where there are enough: within a topic, those with answers in the course
  // first (its replies: the learner can be asked them back), then those put to the other person ("you").
  const score = (it) => (course.replies?.[it.id] ? 2 : 0) + (talksToYou(it) ? 1 : 0);
  const asks = spread(oneEach(items.filter((it) => QUESTION.test(it.t) && !asksHelp(it)).map(tag)), {
    min: QUESTIONS_MAX, max: QUESTIONS_MAX, per: 1, fresh: QUESTIONS_FRESH, week, tier: (r) => 2 * score(r.item) + Number(r.solid),
  }).sort((a, b) => a.ord - b.ord).map(view);

  // Repair phrases: what saves a real conversation, so the ones not met yet are listed too, after the others.
  const repair = helpers.slice()
    .sort((a, b) => Number(met(b)) - Number(met(a)))
    .slice(0, REPAIR_MAX).map((it) => ({ item: it, t: ownText(it, me, course.id), met: met(it), solid: itemStrength(cs, it) >= 1 }));

  // The newest unit: the one whose items were met most recently.
  let newest = null, last = -1;
  for (const u of order) {
    const ts = Math.max(-1, ...u.items.map((i) => cs.intro[i.id] || -1));
    if (ts > last) { last = ts; newest = u; }
  }
  return { about: [...groups.values()], questions: asks, repair, newest: last > 0 ? newest : null };
}

// What a card line says and means for this learner: their own form (`text`, a row's t), their name in place of
// "Dani", the prompt addressed to them.
export const lineOf = (course, item, ui, me, text = item.t) => ({
  t: withName(text, course, me, item),
  m: meaningWithName(promptOf(item, ui, me), ui, me, item),
});

// The card as plain text, to share or print. labels: { title, about, questions, repair, newest, notMet }.
export function cardText(card, { course, ui = 'en', me = {}, labels }) {
  const pick = (o) => (o ? o[ui] || o.en || '' : '');
  const line = (r, extra = '') => { const l = lineOf(course, r.item, ui, me, r.t); return `• ${l.t} — ${l.m}${extra}`; };
  const out = [labels.title, ''];
  if (card.about.length) {
    out.push(labels.about);
    for (const g of card.about) { out.push(`  ${pick(g.unit.title)}`); for (const r of g.items) out.push('  ' + line(r)); }
    out.push('');
  }
  if (card.questions.length) { out.push(labels.questions); for (const r of card.questions) out.push(line(r)); out.push(''); }
  if (card.repair.length) { out.push(labels.repair); for (const r of card.repair) out.push(line(r, r.met ? '' : ` (${labels.notMet})`)); out.push(''); }
  if (card.newest) out.push(`${labels.newest}: ${pick(card.newest.title)}${card.newest.talk ? ' — ' + pick(card.newest.talk) : ''}`);
  return out.join('\n').trim() + '\n';
}

// ── "When do you talk?" (B8) ──────────────────────────────────────────────────────────────────────────────
export const TALK_DEFAULT = { day: 4, time: '18:00', min: 30 };
export const TALK_MINUTES = [15, 30, 45, 60];
export function cleanTalkSlot(raw) {
  if (!isObj(raw)) return undefined;
  const day = Number.isInteger(raw.day) && raw.day >= 0 && raw.day <= 6 ? raw.day : TALK_DEFAULT.day;
  const time = typeof raw.time === 'string' && TIME.test(raw.time) ? raw.time : TALK_DEFAULT.time;
  const min = Number.isInteger(raw.min) && raw.min >= 5 && raw.min <= 180 ? raw.min : TALK_DEFAULT.min;
  return { day, time, min };
}
// The next time the slot comes round (now or later today counts while it has not started).
export function nextTalk(talk, now = Date.now()) {
  const slot = cleanTalkSlot(talk) || TALK_DEFAULT;
  const [hh, mm] = slot.time.split(':').map(Number);
  const d = new Date(now);
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((slot.day - d.getDay() + 7) % 7), hh, mm);
  if (at.getTime() <= now) at.setDate(at.getDate() + 7);
  return at.getTime();
}
// A calendar file with the slot as a weekly event (motivation.js reminderIcs, RRULE:FREQ=WEEKLY).
export const talkIcs = ({ talk, title, note = '', now = Date.now() }) => {
  const slot = cleanTalkSlot(talk) || TALK_DEFAULT;
  return reminderIcs({ time: slot.time, minutes: slot.min, title, note, now: new Date(now), weekday: slot.day });
};

// ── Time with the language outside the app (B8, counted in B19) ──────────────────────────────────────────
export const OUTSIDE_KINDS = ['talk-real', 'listen-extra'];
export const OUTSIDE_MAX = 1000;
export const OUTSIDE_MIN_MAX = 600; // ten hours in one go is already a lot
export function cleanOutside(raw, { scope = 'global' } = {}) {
  if (scope !== 'global' || !Array.isArray(raw)) return undefined;
  return raw.filter((e) => isObj(e) && Number.isFinite(e.ts) && typeof e.course === 'string' && COURSE_ID.test(e.course)
    && OUTSIDE_KINDS.includes(e.kind) && Number.isInteger(e.min) && e.min > 0 && e.min <= OUTSIDE_MIN_MAX)
    .map((e) => ({ ts: e.ts, course: e.course, kind: e.kind, min: e.min }))
    .sort((a, b) => a.ts - b.ts)
    .slice(-OUTSIDE_MAX);
}

// Time outside the app is not practice in the app, so it stays out of the day's and the course's totals
// (days[k].ms and .by): those are what the daily goal and Home's ring, the streak, and the measured pace are
// worked out from (store.pace: exercises a minute of app time — an hour of podcast would cut the new items the
// engine plans). Only its kind is booked, in days[k].kinds[course][kind] (the store's time kinds, which have no
// other reader of these two that counts them as app time; the Listen screen takes the logged listening back out
// of 'listen-extra'), and every entry is in state.ext.outside: total hours with the language (B19) add them.
function bookOutside(courseId, kind, ms, now) {
  const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
  const box = ((d.kinds ||= {})[courseId] ||= {});
  box[kind] = Math.max(0, (box[kind] || 0) + ms);
}

// One tap: "talked N min" / "listened N min". Kept in state.ext.outside and booked as time of that kind (not
// as app practice: see bookOutside). Returns the entry, or null.
export function logOutside(courseId, kind, min, now = Date.now()) {
  const m = Math.round(Number(min));
  if (!COURSE_ID.test(courseId || '') || !OUTSIDE_KINDS.includes(kind) || !(m > 0 && m <= OUTSIDE_MIN_MAX)) return null;
  const entry = { ts: now, course: courseId, kind, min: m };
  const list = Array.isArray(state.ext.outside) ? state.ext.outside : (state.ext.outside = []);
  list.push(entry);
  if (list.length > OUTSIDE_MAX) list.splice(0, list.length - OUTSIDE_MAX);
  bookOutside(courseId, kind, m * 60000, now);
  return entry;
}

// Takes a logged entry back (a mistaken tap): out of the list, and its time out of that day's kind.
export function undoOutside(entry) {
  const list = state.ext.outside;
  const k = Array.isArray(list) ? list.findIndex((e) => e.ts === entry?.ts && e.course === entry.course && e.kind === entry.kind && e.min === entry.min) : -1;
  if (k < 0) return false;
  list.splice(k, 1);
  if (state.days[dayKey(entry.ts)]?.kinds?.[entry.course]) bookOutside(entry.course, entry.kind, -entry.min * 60000, entry.ts);
  return true;
}

// Minutes of each kind in the last `days` days (today included), in one course.
export function outsideMinutes(courseId, { days = 7, now = Date.now(), list = state.ext.outside } = {}) {
  const since = dayStart(now) - (days - 1) * DAY;
  const out = Object.fromEntries(OUTSIDE_KINDS.map((k) => [k, 0]));
  for (const e of Array.isArray(list) ? list : []) if (e.course === courseId && e.ts >= since && e.ts <= now + DAY) out[e.kind] += e.min;
  return out;
}

// ── "After you talked" (B8) ───────────────────────────────────────────────────────────────────────────────
export const LOG_MAX = 100, LOG_ROWS = 20;
const cleanWord = (w) => {
  if (!isObj(w)) return null;
  const l1 = plain(w.l1, 200), t = plain(w.t, 200);
  return l1 || t ? { l1, t } : null;
};
function cleanLog(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((e) => isObj(e) && Number.isFinite(e.ts))
    .map((e) => ({
      ts: e.ts,
      min: Number.isInteger(e.min) && e.min >= 0 && e.min <= OUTSIDE_MIN_MAX ? e.min : 0,
      words: (Array.isArray(e.words) ? e.words : []).map(cleanWord).filter(Boolean).slice(0, LOG_ROWS),
      fixes: (Array.isArray(e.fixes) ? e.fixes : []).map((x) => plain(x, 200)).filter(Boolean).slice(0, LOG_ROWS),
      own: (Array.isArray(e.own) ? e.own : []).filter((k) => typeof k === 'string' && OWN_KEY.test(k)).slice(0, 2 * LOG_ROWS),
    }))
    .sort((a, b) => a.ts - b.ts)
    .slice(-LOG_MAX);
}

// state.ext.kit (global): the weekly slot. cs.ext.kit (per course): the log of real conversations.
export function cleanKit(raw, { scope = 'global' } = {}) {
  if (!isObj(raw)) return undefined;
  if (scope === 'course') return { log: cleanLog(raw.log) };
  const talk = cleanTalkSlot(raw.talk);
  return talk ? { talk } : {};
}

// Saves a real conversation: its minutes (as time outside the app), and each "word I needed" that has the
// target the partner gave, and each correction received, as the learner's own sentences (engine addOwnItem:
// an item of `<course>-own`, "yours, not checked", due from tomorrow). A word without its target stays in the
// log, to be filled in later (fillWord). Returns { entry, items }, or null when there is nothing to save.
export function saveAfterTalk(course, cs, { min = 0, words = [], fixes = [], ui = 'en', now = Date.now() } = {}) {
  const m = Math.max(0, Math.min(OUTSIDE_MIN_MAX, Math.round(Number(min) || 0)));
  const ws = (Array.isArray(words) ? words : []).map(cleanWord).filter(Boolean).slice(0, LOG_ROWS);
  const fs = (Array.isArray(fixes) ? fixes : []).map((x) => plain(x, 200)).filter(Boolean).slice(0, LOG_ROWS);
  if (!m && !ws.length && !fs.length) return null;
  const items = [];
  const meaningKey = ui === 'he' ? 'he' : 'en';
  // (each its own millisecond: addOwnItem keys an item by its time, and a time already taken gets an 'x' more —
  // forty sentences of one moment would grow past the 40 characters a key may have, and be lost)
  let at = now;
  for (const w of ws) {
    if (!w.t) continue;
    const it = addOwnItem(course, { t: w.t, [meaningKey]: w.l1, from: 'kit' }, { cs, now: at++ });
    if (it) items.push(it);
  }
  for (const t of fs) {
    const it = addOwnItem(course, { t, from: 'kit' }, { cs, now: at++ });
    if (it) items.push(it);
  }
  const box = isObj(cs.ext?.kit) ? cs.ext.kit : ((cs.ext ||= {}).kit = { log: [] });
  const log = Array.isArray(box.log) ? box.log : (box.log = []);
  const entry = { ts: now, min: m, words: ws, fixes: fs, own: [...new Set(items.map((it) => it.id.split(':').pop()))] };
  log.push(entry);
  if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
  if (m) logOutside(course.id, 'talk-real', m, now);
  // (each addOwnItem builds the own items afresh: the current objects, not the ones returned on the way)
  return { entry, items: items.map((it) => course.byId[it.id] || it) };
}

// The target for a "word I needed" saved without one (the learner looked it up later): it becomes an own item.
export function fillWord(course, cs, ts, index, target, { ui = 'en', now = Date.now() } = {}) {
  const entry = cs.ext?.kit?.log?.find((e) => e.ts === ts);
  const w = entry?.words?.[index];
  const t = plain(target, 200);
  if (!w || !t) return null;
  const it = addOwnItem(course, { t, [ui === 'he' ? 'he' : 'en']: w.l1, from: 'kit' }, { cs, now });
  if (!it) return null;
  w.t = t;
  const key = it.id.split(':').pop();
  if (!entry.own.includes(key)) entry.own.push(key);
  return it;
}

// ── Registration ──────────────────────────────────────────────────────────────────────────────────────────
// (the same guard as the other packages: a name another module registered first keeps its sanitizer)
for (const [name, fn] of [['me', cleanMe], ['outside', cleanOutside], ['kit', cleanKit], ['goal', cleanGoal], ['next', cleanNext]]) {
  if (!sanitizer(name)) registerSanitizer(name, fn);
}
