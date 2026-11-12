// The talk kit, About me, and goal order (W1-K, ROADMAP B8, B9, B25). Pure: no DOM, loads in Node.
//
// Saved data (each repaired by its sanitizer on every load and backup import):
//   state.ext.me       { name?, gender?: 'f' | 'm' | 'x', city?, job?, age?, family?, aiOk? }   About me (B9). The
//                      engine reads it (learner(): gender for the Hebrew prompts and gendered items, the name in
//                      place of "Dani"); the tutor gets it only when aiOk is true (ai.js aboutLearner).
//   state.ext.outside  [{ ts, course, kind: 'talk-real' | 'listen-extra', min }]   time with the language outside
//                      the app (B8), newest last; also booked as practice time of that kind (store addTime).
//   state.ext.kit      { talk?: { day, time, min } }   the weekly "When do you talk?" slot (B8).
//   cs.ext.kit         { log: [{ ts, min, words: [{ l1, t }], fixes: [t], own: [key] }] }   "After you talked".
//   cs.ext.goal        { kind, date?, ts, est? }   what the learner is learning for (B25); cs.track holds the
//                      units to teach first (the engine follows it). est: the last trip estimate, cached.

import { registerSanitizer, sanitizer } from './registry.js';
import { state, addTime } from './store.js';
import { Session, learner, otherGender, withName, meaningWithName, promptOf, addOwnItem, unitOrder } from './engine.js';
import { itemStrength, reminderIcs } from './motivation.js';
import { dayKey, dayStart, DAY } from './srs.js';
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
export const GOALS = ['travel', 'social', 'work', 'read', 'none'];
// What a course offers: a trip makes no sense for learning to read and write a language you already speak.
export const goalsFor = (course) => (course.script ? ['read', 'social', 'work'] : ['travel', 'social', 'work']);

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
  const track = tracksOf(course)[kind];
  if (track) cs.track = [...track];
  else delete cs.track;
  return goal;
}

// The units of the learner's track (their goal's), or [] when the goal has none.
export function goalUnits(course, cs) {
  const kind = cs.ext?.goal?.kind;
  return (kind && tracksOf(course)[kind]) || [];
}

export const unitMet = (course, cs, id) => !!course.unitById[id]?.items.every((i) => cs.intro[i.id]);

// How far the learner is along a list of units: { of, done (units met in full), next (first unit not yet) }.
export function trackProgress(course, cs, units) {
  const done = units.filter((id) => unitMet(course, cs, id));
  return { of: units.length, done: done.length, next: units.find((id) => !unitMet(course, cs, id)) || null };
}

// A small seeded generator, so that the same learner on the same day always gets the same estimate.
function rngFrom(seed) {
  let s = (seed >>> 0) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// What a step of the simulated session costs. perEx: one exercise at the learner's pace (exercises a minute,
// measured from their own sessions by store.pace, 5 until there is enough to measure). An introduction is
// shorter, an explanation and a conversation longer; a package's step (listening, a scene…) costs what its
// slot planned for it.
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
// already met. Returns { doneAt: the day every item of `units` has been met (day start), or null within `days`;
// by: units met in full at the end; of }.
export function simulateTrack({ course, cs, units, minutes = 10, days = 90, now = Date.now(), pace = 5, accuracy = 0.85, me = {}, usedMs = 0, newToday = 0, seed = 7 }) {
  const of = units.length;
  const sim = JSON.parse(JSON.stringify(cs));
  sim.ext ||= {};
  const items = units.flatMap((id) => course.unitById[id]?.items || []);
  const done = () => items.every((i) => sim.intro[i.id]);
  const by = () => units.filter((id) => unitMet(course, sim, id)).length;
  if (done()) return { doneAt: dayStart(now), by: of, of };
  const rng = rngFrom(seed);
  const perEx = 60000 / Math.min(6, Math.max(2, pace));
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
  }
  return { doneAt: null, by: by(), of };
}

// The trip estimate (B25): for each daily time in `options` (and the learner's own), whether the goal's units
// are all met by the trip, and when; how many otherwise. With no date: when, within a year.
// → null (no track) | { units, of, doneNow, past?, until, days, rows: [{ min, doneAt, by }], need, mine }
//   need: the smallest daily time that covers the track in time (null: none of them does); mine: the row of
//   the learner's own minutes.
export function tripPlan({ course, cs, minutes = 10, now = Date.now(), pace = 5, accuracy = 0.85, me = {}, usedMs = 0, newToday = 0, options = PLAN_MINUTES }) {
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
  base.rows = mins.map((min) => ({ min, ...simulateTrack({ course, cs, units, minutes: min, days: span, now, pace, accuracy, me, usedMs, newToday }) }));
  base.need = base.rows.find((r) => r.doneAt != null) || null;
  base.mine = base.rows.find((r) => r.min === minutes) || null;
  return base;
}

// What the estimate depends on: the same key means the same answer, so it is worked out again only when one
// of these has changed (another day, items met, the daily time, the date, the pace).
export function planKey(course, cs, { minutes, now = Date.now(), pace = 5, accuracy = 0.85, me = {} }) {
  const g = cs.ext?.goal || {};
  const met = Object.keys(cs.intro || {}).length;
  return [course.id, g.kind || '', g.date || '', minutes, met, dayKey(now), pace.toFixed(1), accuracy.toFixed(2), me.gender || ''].join('|');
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
// A sentence about the speaker, told by its English meaning (the one field every course has).
const FIRST_PERSON = /^(I|I'm|I've|I'd|I'll|My|Me|Mine|We|We're|We've|We'd|Our)\b/;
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
// Taught items only: not a letter, nor what people say to the learner (k: 'r'), a drill, a conversation line
// or the learner's own (unchecked) sentence.
const plainItem = (it) => !it.x && !it.own && it.k !== 'l' && it.k !== 'r' && it.k !== 'd' && it.lane !== 'words';
const strongestFirst = (cs) => (a, b) => itemStrength(cs, b) - itemStrength(cs, a) || (cs.intro[a.id] || 0) - (cs.intro[b.id] || 0);

// The card, built from what the learner has met: { about: [{ unit, items }], questions, repair: [{ item, met }],
// newest: unit | null }. Each item carries `solid` (both memories past 21 days).
export function talkCard(course, cs, { me = learner() } = {}) {
  const met = (it) => !!cs.intro[it.id];
  // The course's repair list; without one, the sentences the learner has met that ask for help.
  const listed = (course.repair || []).map((id) => course.byId[id]).filter(Boolean);
  const helpers = listed.length ? listed : course.items.filter((it) => plainItem(it) && met(it) && REPAIR_EN.test(it.en || ''));
  const repairIds = new Set(helpers.map((it) => it.id));
  const asksHelp = (it) => repairIds.has(it.id) || REPAIR_EN.test(it.en || '');
  const order = unitOrder(course, cs);
  const pos = new Map(order.map((u, i) => [u.id, i]));
  const items = ownForms(order.flatMap((u) => u.items).filter((it) => plainItem(it) && met(it) && !otherGender(it, me)), me);
  const tag = (it) => Object.assign(Object.create(null), { item: it, solid: itemStrength(cs, it) >= 1 });

  // 6–8 sentences about yourself: the solid ones first, then the strongest of the rest.
  const mine = items.filter((it) => FIRST_PERSON.test(it.en || '') && !QUESTION.test(it.t) && !asksHelp(it) && it.t.split(/\s+/).length >= 2)
    .sort(strongestFirst(cs)).slice(0, ABOUT_MAX).map(tag);
  const groups = new Map();
  for (const row of mine.sort((a, b) => pos.get(a.item.unit) - pos.get(b.item.unit))) {
    const unit = course.unitById[row.item.unit];
    // (units that share a topic share a group)
    const key = unit.topic || unit.id;
    if (!groups.has(key)) groups.set(key, { unit, items: [] });
    groups.get(key).items.push(row);
  }

  // 5 questions to ask: those with answers in the course (its replies: the learner can be asked them back) and
  // those put to the other person ("you") first, then the strongest.
  const score = (it) => (course.replies?.[it.id] ? 2 : 0) + (talksToYou(it) ? 1 : 0);
  const asks = items.filter((it) => QUESTION.test(it.t) && !asksHelp(it))
    .sort((a, b) => score(b) - score(a) || strongestFirst(cs)(a, b))
    .slice(0, QUESTIONS_MAX).map(tag);

  // Repair phrases: what saves a real conversation, so the ones not met yet are listed too, after the others.
  const repair = helpers.slice()
    .sort((a, b) => Number(met(b)) - Number(met(a)))
    .slice(0, REPAIR_MAX).map((it) => ({ item: it, met: met(it), solid: itemStrength(cs, it) >= 1 }));

  // The newest unit: the one whose items were met most recently.
  let newest = null, last = -1;
  for (const u of order) {
    const ts = Math.max(-1, ...u.items.map((i) => cs.intro[i.id] || -1));
    if (ts > last) { last = ts; newest = u; }
  }
  return { about: [...groups.values()], questions: asks, repair, newest: last > 0 ? newest : null };
}

// What a card line says and means for this learner: their name in place of "Dani", the prompt addressed to them.
export const lineOf = (course, item, ui, me) => ({
  t: withName(item.t, course, me, item),
  m: meaningWithName(promptOf(item, ui, me), ui, me, item),
});

// The card as plain text, to share or print. labels: { title, about, questions, repair, newest, notMet }.
export function cardText(card, { course, ui = 'en', me = {}, labels }) {
  const pick = (o) => (o ? o[ui] || o.en || '' : '');
  const line = (it, extra = '') => { const l = lineOf(course, it, ui, me); return `• ${l.t} — ${l.m}${extra}`; };
  const out = [labels.title, ''];
  if (card.about.length) {
    out.push(labels.about);
    for (const g of card.about) { out.push(`  ${pick(g.unit.title)}`); for (const r of g.items) out.push('  ' + line(r.item)); }
    out.push('');
  }
  if (card.questions.length) { out.push(labels.questions); for (const r of card.questions) out.push(line(r.item)); out.push(''); }
  if (card.repair.length) { out.push(labels.repair); for (const r of card.repair) out.push(line(r.item, r.met ? '' : ` (${labels.notMet})`)); out.push(''); }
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

// One tap: "talked N min" / "listened N min". Kept in state.ext.outside and booked as practice time of that
// kind, so the day's and the course's totals and Progress count it. Returns the entry, or null.
export function logOutside(courseId, kind, min, now = Date.now()) {
  const m = Math.round(Number(min));
  if (!COURSE_ID.test(courseId || '') || !OUTSIDE_KINDS.includes(kind) || !(m > 0 && m <= OUTSIDE_MIN_MAX)) return null;
  const entry = { ts: now, course: courseId, kind, min: m };
  const list = Array.isArray(state.ext.outside) ? state.ext.outside : (state.ext.outside = []);
  list.push(entry);
  if (list.length > OUTSIDE_MAX) list.splice(0, list.length - OUTSIDE_MAX);
  addTime(m * 60000, courseId, now, kind);
  return entry;
}

// Takes a logged entry back (a mistaken tap): out of the list, and its time out of that day's totals.
export function undoOutside(entry) {
  const list = state.ext.outside;
  const k = Array.isArray(list) ? list.findIndex((e) => e.ts === entry?.ts && e.course === entry.course && e.kind === entry.kind && e.min === entry.min) : -1;
  if (k < 0) return false;
  list.splice(k, 1);
  const d = state.days[dayKey(entry.ts)];
  if (d) {
    const ms = entry.min * 60000;
    const less = (o, key) => { if (o && Number.isFinite(o[key])) o[key] = Math.max(0, o[key] - ms); };
    less(d, 'ms');
    less(d.by, entry.course);
    less(d.kinds?.[entry.course], entry.kind);
  }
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
  for (const w of ws) {
    if (!w.t) continue;
    const it = addOwnItem(course, { t: w.t, [meaningKey]: w.l1, from: 'kit' }, { cs, now });
    if (it) items.push(it);
  }
  for (const t of fs) {
    const it = addOwnItem(course, { t, from: 'kit' }, { cs, now });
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
for (const [name, fn] of [['me', cleanMe], ['outside', cleanOutside], ['kit', cleanKit], ['goal', cleanGoal]]) {
  if (!sanitizer(name)) registerSanitizer(name, fn);
}
