// The talk kit, About me, and goal order (W1-K, ROADMAP B8, B9, B25): the tracks and the order they set, the
// trip estimate (a forward run of the engine) and its verdict, the "Before you talk" card, the weekly calendar
// file, time outside the app (booked by kind, undone), "After you talked" (own items), the sanitizers through the
// store, and the strings in both languages.   node --test tests/kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as K from '../js/kit.js';
import TRACKS from '../data/tracks.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { nextNewItems, promptOf, learner, cid, unitOrder } from '../js/engine.js';
import { state, sanitize, timeOf, pace, todayMs, addTime } from '../js/store.js';
import { sanitizer } from '../js/registry.js';
import { reminderIcs, streakInfo } from '../js/motivation.js';
import { aboutLearner } from '../js/ai.js';
import { DAY, dayKey, dayStart } from '../js/srs.js';
import kitStrings from '../js/strings/kit.js';
import meStrings from '../js/strings/me.js';
import { STRINGS, DUPLICATES } from '../js/i18n.js';

const NOW = new Date('2026-11-12T10:00:00').getTime();
const es = COURSES.es, fr = COURSES.fr, ru = COURSES.ru, it = COURSES.it, de = COURSES.de;
const blank = (course) => ({ started: NOW, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
// A learner who has met every item of the first n units (teaching order); the first `solid` of them long-term.
function learnerOf(course, n, { solid = 0, step = DAY } = {}) {
  const cs = blank(course);
  course.units.slice(0, n).forEach((u, k) => {
    cs.units[u.id] = NOW - (n - k) * step;
    u.items.forEach((it, i) => {
      cs.intro[it.id] = NOW - (n - k) * step + i;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: k < solid ? 30 : 4, d: 5, due: NOW + 3 * DAY, last: NOW - 2 * DAY, reps: 3, lapses: 0 };
    });
  });
  return cs;
}
const fresh = () => { state.ext = {}; state.days = {}; state.log = []; state.ui = 'en'; };
const aboutOf = (card) => card.about.flatMap((g) => g.items);

// ── tracks (B25) ─────────────────────────────────────────────────────────────
test('tracks: every unit id exists in its course, once; Spanish travel is the roadmap list with the units its scenes need', () => {
  for (const [id, tracks] of Object.entries(TRACKS)) {
    const course = COURSES[id];
    assert.ok(course, `${id} is a course`);
    for (const [goal, list] of Object.entries(tracks)) {
      assert.ok(K.GOALS.includes(goal), `${id}.${goal} is a goal`);
      assert.equal(new Set(list).size, list.length, `${id}.${goal}: each unit once`);
      for (const u of list) assert.ok(course.unitById[u], `${id}.${goal}: ${u} exists`);
      assert.ok(list.length >= 8 && list.length < course.units.length, `${id}.${goal}: a part of the course first (${list.length})`);
    }
  }
  assert.deepEqual(TRACKS.es.travel, ['es01', 'es02', 'es03', 'es04', 'es05', 'es06', 'es61', 'es07', 'es08', 'es12', 'es15', 'es20', 'es22', 'es29', 'es30', 'es34', 'es43', 'es46', 'es47', 'es59']);
  // (the roadmap's own list is all on it, in its order: es61, the bar, moved forward)
  const roadmap = ['es01', 'es02', 'es04', 'es06', 'es61', 'es07', 'es08', 'es15', 'es20', 'es29', 'es34', 'es46', 'es59'];
  assert.deepEqual(TRACKS.es.travel.filter((u) => roadmap.includes(u)), roadmap);
  // the scenes a trip needs open on it: every unit each waits for is on the track
  const onTrack = es.scenes.filter((sc) => sc.unlock.every((u) => TRACKS.es.travel.includes(u))).map((sc) => sc.id);
  assert.deepEqual(onTrack, ['es-cafe', 'es-camino', 'es-barrio', 'es-restaurante', 'es-bar', 'es-hotel', 'es-farmacia', 'es-cita', 'es-comisaria']);
  // and apart from es61 the list keeps the course's order
  const esAt = (u) => es.units.findIndex((x) => x.id === u);
  const rest = TRACKS.es.travel.filter((u) => u !== 'es61');
  assert.deepEqual(rest, [...rest].sort((a, b) => esAt(a) - esAt(b)));
  // the other tracks keep the course's order: a unit put before the one that teaches its words gains nothing
  for (const id of ['fr', 'it', 'pt', 'de']) {
    const at = (u) => COURSES[id].units.findIndex((x) => x.id === u);
    const list = TRACKS[id].travel;
    assert.deepEqual(list, [...list].sort((a, b) => at(a) - at(b)), `${id}.travel in course order`);
  }
  for (const id of ['es', 'fr', 'it', 'pt', 'de']) assert.ok(K.tracksOf(COURSES[id]).travel?.length, `${id} has a travel track`);
  assert.deepEqual(K.tracksOf(ru), {}, 'the literacy course keeps its order');
  assert.deepEqual(K.goalsFor(ru), ['read', 'social', 'work']);
  assert.deepEqual(K.goalsFor(es), ['travel', 'social', 'work']);
  // the course file's own tracks win, and an unknown unit is dropped
  const own = K.tracksOf({ ...es, tracks: { travel: ['es02', 'es01', 'nope', 'es02'] } });
  assert.deepEqual(own.travel, ['es02', 'es01']);
});

test('goal: travel sets cs.track and the engine teaches those units first; another goal restores the order', () => {
  const cs = blank(es);
  const g = K.setGoal(es, cs, 'travel', { date: '2027-01-15', now: NOW });
  assert.deepEqual(g, { kind: 'travel', ts: NOW, date: '2027-01-15' });
  assert.deepEqual(cs.track, TRACKS.es.travel);
  // es01 to es06 in full, then es61 (the bar), moved forward from the end of the course before es07
  const first = ['es01', 'es02', 'es03', 'es04', 'es05', 'es06'];
  const n = first.reduce((a, u) => a + es.unitById[u].items.length, 0) + 3;
  const next = nextNewItems(es, cs, n);
  assert.deepEqual([...new Set(next.map((i) => i.unit))], [...first, 'es61']);
  // it survives the store's repair
  const back = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: cs } }).courses.es;
  assert.deepEqual(back.track, TRACKS.es.travel);
  assert.deepEqual(back.ext.goal, { kind: 'travel', ts: NOW, date: '2027-01-15' });

  K.setGoal(es, cs, 'social', { date: '2027-01-15', now: NOW });
  assert.equal(cs.track, undefined, 'no track: the course order');
  assert.deepEqual(cs.ext.goal, { kind: 'social', ts: NOW }, 'a date only for a trip');
  assert.equal(K.setGoal(es, cs, 'space'), null);
  assert.deepEqual(K.setGoal(es, cs, 'travel', { date: '2027-02-31x' }), { kind: 'travel', ts: cs.ext.goal.ts }, 'a bad date is dropped');
});

test('goal sanitizer: kinds, dates and the cached estimate are checked', () => {
  assert.equal(K.cleanGoal({ kind: 'fun' }), undefined);
  assert.equal(K.cleanGoal({ kind: 'travel' }, { scope: 'global' }), undefined);
  assert.deepEqual(K.cleanGoal({ kind: 'travel', date: '15.1.2027', ts: 'x' }), { kind: 'travel', ts: 0 });
  assert.deepEqual(K.cleanGoal({ kind: 'work', date: '2027-01-15', ts: 5 }), { kind: 'work', ts: 5 });
  const est = { key: 'k', at: 1, of: 12, rows: [[10, 123, 12], [5, 0, 7], ['x', 1, 2], [1, 2]] };
  assert.deepEqual(K.cleanGoal({ kind: 'travel', ts: 1, est }).est, { key: 'k', at: 1, of: 12, rows: [[10, 123, 12], [5, 0, 7]] });
});

test('goal: a track saved by an older build becomes this build\'s (syncTrack): the order taught, the plan, the kept estimate', () => {
  // (data/tracks.js in daber-41: the roadmap's 13 units; setGoal copied them into the course state)
  const DABER41 = ['es01', 'es02', 'es04', 'es06', 'es61', 'es07', 'es08', 'es15', 'es20', 'es29', 'es34', 'es46', 'es59'];
  const date = dayKey(NOW + 120 * DAY);
  const chosen = blank(es);
  K.setGoal(es, chosen, 'travel', { date, now: NOW });
  const old = blank(es);
  K.setGoal(es, old, 'travel', { date, now: NOW });
  old.track = DABER41.slice();
  old.ext.goal.est = { key: 'kept', at: NOW, of: 20, rows: [[10, 0, 16]] };
  // before: the plan counts this build's 20 units, the engine teaches the old 13 first (es22 far behind them)
  assert.equal(K.goalUnits(es, old).length, TRACKS.es.travel.length);
  assert.ok(unitOrder(es, old).findIndex((u) => u.id === 'es22') >= TRACKS.es.travel.length, 'the old order (the finding)');
  assert.equal(K.syncTrack(es, old), true);
  assert.deepEqual(old.track, TRACKS.es.travel);
  assert.deepEqual(unitOrder(es, old).slice(0, TRACKS.es.travel.length).map((u) => u.id), TRACKS.es.travel);
  assert.deepEqual(old.ext.goal, { kind: 'travel', ts: NOW, date }, 'the goal stays; the estimate of the old order goes');
  assert.equal(K.syncTrack(es, old), false, 'nothing more to change');
  assert.equal(K.syncTrack(es, chosen), false, 'a goal set in this build is left as it is');
  // the 10-minute row of the trip plan is that of a learner who chose the goal now
  const row = (cs) => K.tripPlan({ course: es, cs, minutes: 10, now: NOW }).mine;
  assert.deepEqual(row(old), row(chosen));
  assert.ok(row(old).doneAt, 'ten minutes a day covers the track');
  // a goal without a track keeps the course order (a stored order goes); no goal and no unit moved forward (R3-C,
  // "Learn this unit next"): a stored order goes too — only a goal or a pick makes one, and a course started again
  // keeps the order without the picks that made it (tests/r3-next.test.mjs); nothing stored: nothing is touched
  const social = blank(es);
  K.setGoal(es, social, 'social', { now: NOW });
  social.track = DABER41.slice();
  assert.equal(K.syncTrack(es, social), true);
  assert.equal(Object.prototype.hasOwnProperty.call(social, 'track'), false);
  assert.equal(K.syncTrack(es, social), false);
  const none = blank(es);
  none.track = DABER41.slice();
  assert.equal(K.syncTrack(es, none), true);
  assert.equal(Object.prototype.hasOwnProperty.call(none, 'track'), false);
  assert.equal(K.syncTrack(es, none), false);
  assert.equal(K.syncTrack(es, blank(es)), false);
  assert.equal(K.syncTrack(es, undefined), false);
  // every course with a travel track: an emptied or reordered stored track comes back whole
  for (const id of ['de', 'fr', 'it', 'pt']) {
    const cs = blank(COURSES[id]);
    K.setGoal(COURSES[id], cs, 'travel', { now: NOW });
    cs.track = cs.track.slice(1).reverse();
    assert.equal(K.syncTrack(COURSES[id], cs), true, id);
    assert.deepEqual(cs.track, K.tracksOf(COURSES[id]).travel, id);
  }
});

// ── the trip estimate ───────────────────────────────────────────────────────
test('estimate: the engine run forward — deterministic, more minutes never later, the learner state untouched', () => {
  const cs = learnerOf(es, 2);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const before = JSON.stringify(cs);
  const units = K.goalUnits(es, cs);
  const run = (minutes, days = 200) => K.simulateTrack({ course: es, cs, units, minutes, days, now: NOW });
  const ten = run(10);
  assert.deepEqual(run(10), ten, 'the same answer twice');
  assert.equal(JSON.stringify(cs), before, 'the real course state is not changed');
  assert.ok(ten.doneAt > NOW && ten.by === units.length, 'ten minutes a day gets there');
  const twenty = run(20), five = run(5);
  assert.ok(twenty.doneAt <= ten.doneAt, '20 min/day is no later than 10');
  assert.ok(!five.doneAt || five.doneAt >= ten.doneAt, '5 min/day is no sooner');
  const short = run(10, 5);
  assert.equal(short.doneAt, null, 'not in five days');
  assert.ok(short.by >= 2 && short.by < units.length, `some units met in five days (${short.by})`);
  // a faster measured pace gets there sooner; already met: today
  assert.ok(K.simulateTrack({ course: es, cs, units, minutes: 10, days: 200, now: NOW, pace: 6 }).doneAt <= K.simulateTrack({ course: es, cs, units, minutes: 10, days: 200, now: NOW, pace: 3 }).doneAt);
  assert.deepEqual(K.simulateTrack({ course: es, cs, units: ['es01'], now: NOW }), { doneAt: dayStart(NOW), by: 1, of: 1 });
  // a day already practised in full leaves nothing for today
  const used = K.simulateTrack({ course: es, cs, units, minutes: 10, days: 1, now: NOW, usedMs: 10 * 60000 });
  assert.equal(used.by, 2, 'nothing new on a day already used up');
});

test('estimate: tripPlan and its verdict — covered in time, a longer day needed, not reachable, past, no date', () => {
  const cs = blank(es);
  K.setGoal(es, cs, 'travel', { date: '2027-01-15', now: NOW });
  const plan = K.tripPlan({ course: es, cs, minutes: 10, now: NOW });
  assert.equal(plan.of, TRACKS.es.travel.length);
  assert.deepEqual(plan.rows.map((r) => r.min), [5, 10, 15, 20]);
  assert.equal(plan.days, Math.round((dayStart(new Date('2027-01-15T12:00:00').getTime()) - dayStart(NOW)) / DAY));
  const v = K.planVerdict(plan, 10);
  assert.ok(['mineDone', 'need', 'none'].includes(v.kind));
  for (const r of plan.rows) if (r.doneAt) assert.ok(r.doneAt < new Date('2027-01-15T12:00:00').getTime(), 'a covered row ends before the trip');

  // a trip in five days: not even 20 minutes covers twelve units
  K.setGoal(es, cs, 'travel', { date: dayKey(NOW + 5 * DAY), now: NOW });
  const soon = K.tripPlan({ course: es, cs, minutes: 10, now: NOW });
  const vs = K.planVerdict(soon, 10);
  assert.equal(vs.kind, 'none');
  assert.equal(vs.best.min, 20, 'the most it reaches is with the longest time');
  // past, met, no date
  K.setGoal(es, cs, 'travel', { date: dayKey(NOW - 2 * DAY), now: NOW });
  assert.equal(K.planVerdict(K.tripPlan({ course: es, cs, now: NOW }), 10).kind, 'past');
  K.setGoal(es, cs, 'travel', { now: NOW });
  const free = K.tripPlan({ course: es, cs, minutes: 10, now: NOW });
  assert.equal(free.until, null);
  assert.equal(K.planVerdict(free, 10).kind, 'noDate');
  const done = learnerOf(es, es.units.length);
  K.setGoal(es, done, 'travel', { date: '2027-01-15', now: NOW });
  assert.equal(K.planVerdict(K.tripPlan({ course: es, cs: done, now: NOW }), 10).kind, 'met');
  // no track, no plan
  K.setGoal(es, cs, 'work', { now: NOW });
  assert.equal(K.tripPlan({ course: es, cs, now: NOW }), null);
});

test('verdict: the longer time offered is always longer than the learner\'s own', () => {
  const base = { of: 12, doneNow: 3, until: NOW + 30 * DAY };
  const rows = (...r) => r.map(([min, doneAt, by]) => ({ min, doneAt, by }));
  assert.deepEqual(K.planVerdict({ ...base, rows: rows([5, null, 6], [10, NOW + 9 * DAY, 12]) }, 10).kind, 'mineDone');
  const need = K.planVerdict({ ...base, rows: rows([5, NOW + 20 * DAY, 12], [10, null, 9], [15, NOW + 25 * DAY, 12]) }, 10);
  assert.equal(need.kind, 'need');
  assert.equal(need.need.min, 15, 'not the 5 minutes that (by chance) came out sooner');
  assert.equal(K.planVerdict({ ...base, rows: rows([10, null, 9], [20, null, 11]) }, 10).best.min, 20);
  assert.equal(K.planVerdict({ ...base, until: null, rows: rows([10, null, 10]) }, 10).kind, 'noDateYear');
  assert.equal(K.planVerdict(null, 10), null);
});

test('estimate cache: the key follows what the answer depends on, and the packed form comes back', () => {
  const cs = blank(es);
  K.setGoal(es, cs, 'travel', { date: '2027-01-15', now: NOW });
  const key = K.planKey(es, cs, { minutes: 10, now: NOW });
  assert.equal(K.planKey(es, cs, { minutes: 10, now: NOW + 3600000 }), key, 'later the same day: the same');
  assert.notEqual(K.planKey(es, cs, { minutes: 15, now: NOW }), key);
  assert.notEqual(K.planKey(es, cs, { minutes: 10, now: NOW + DAY }), key);
  cs.intro['es01:hola'] = NOW;
  assert.notEqual(K.planKey(es, cs, { minutes: 10, now: NOW }), key, 'an item met');
  const plan = K.tripPlan({ course: es, cs, minutes: 10, now: NOW });
  const packed = K.packPlan('k', plan, NOW);
  assert.deepEqual(K.cleanGoal({ ...cs.ext.goal, est: packed }).est, packed, 'kept by the sanitizer');
  const back = K.unpackPlan(es, cs, packed, NOW);
  assert.deepEqual(back.rows.map((r) => [r.min, r.doneAt, r.by]), plan.rows.map((r) => [r.min, r.doneAt, r.by]));
  assert.deepEqual(K.planVerdict(back, 10), K.planVerdict(plan, 10));
});

// ── About me (B9) ────────────────────────────────────────────────────────────
test('about me: the sanitizer keeps only clean details; aiOk only when it is true', () => {
  assert.equal(K.cleanMe(null), undefined);
  assert.equal(K.cleanMe({}), undefined, 'nothing to keep');
  assert.equal(K.cleanMe({ name: 'Noa' }, { scope: 'course' }), undefined, 'global only');
  const me = K.cleanMe({ name: '  Noa\u0000  Levi ', gender: 'woman', city: 'x'.repeat(200), job: 7, age: '34', family: 'two kids', aiOk: 'yes', extra: 1 });
  assert.deepEqual(me, { name: 'Noa Levi', city: 'x'.repeat(K.ME_LEN.city), family: 'two kids', age: 34 });
  assert.deepEqual(K.cleanMe({ gender: 'x', age: 0, aiOk: true }), { gender: 'x', aiOk: true });
  assert.equal(K.cleanMe({ age: 120 }), undefined);
  assert.equal(K.cleanMe({ age: 3.5 }), undefined);
  for (const g of K.GENDERS) assert.equal(K.cleanMe({ gender: g }).gender, g);
  // through the store, as on every load and backup import
  const st = sanitize({ v: 1, ui: 'he', onboarded: true, course: 'es', courses: { es: blank(es) }, ext: { me: { name: 'נועה', gender: 'f', aiOk: 1 } } });
  assert.deepEqual(st.ext.me, { name: 'נועה', gender: 'f' });
  assert.equal(sanitizer('me'), K.cleanMe);
  assert.equal(sanitizer('outside'), K.cleanOutside);
  assert.equal(sanitizer('kit'), K.cleanKit);
  assert.equal(sanitizer('goal'), K.cleanGoal);
});

test('about me: what the screen writes is what the engine and the tutor read', () => {
  fresh();
  K.updateMe({ name: 'Noa', gender: 'f' });
  K.updateMe({ city: 'Haifa', age: '34' });
  assert.deepEqual(state.ext.me, { name: 'Noa', gender: 'f', city: 'Haifa', age: 34 });
  assert.deepEqual(learner(), state.ext.me);
  const item = fr.byId['fr09:je_peux_parler_anglais'];
  assert.equal(promptOf(item, 'he'), item.hf, 'a woman is addressed as one in Hebrew');
  K.updateMe({ gender: 'm' });
  assert.equal(promptOf(item, 'he'), item.he);
  assert.equal(aboutLearner(state.ext.me), '', 'nothing for the tutor without a yes');
  K.updateMe({ aiOk: true });
  assert.match(aboutLearner(state.ext.me), /Noa.*Haifa.*34/);
  K.updateMe({ aiOk: false, city: '' });
  assert.deepEqual(state.ext.me, { name: 'Noa', gender: 'm', age: 34 });
  K.updateMe({ name: null, gender: null, age: null });
  assert.equal(state.ext.me, undefined, 'all cleared');
  // the name in a sentence of the course
  const ex = K.nameExample(es, { name: 'Noa' });
  assert.ok(/Noa/.test(ex.t) && !/Dani/.test(ex.t), ex.t);
  assert.equal(K.nameExample(es, { name: 'נועה' }).t, K.nameExample(es, {}).t, 'Hebrew letters stay out of a Spanish sentence');
});

// ── "Before you talk" (B8) ───────────────────────────────────────────────────
test('card: 6–8 sentences about yourself from what was met, in your own form; 5 questions; repair phrases', () => {
  const cs = learnerOf(fr, 10, { solid: 6 });
  const card = K.talkCard(fr, cs, { me: { gender: 'f' } });
  const about = card.about.flatMap((g) => g.items);
  assert.ok(about.length >= K.ABOUT_MIN && about.length <= K.ABOUT_MAX, `${about.length} sentences about me`);
  for (const r of about) {
    assert.ok(cs.intro[r.item.id], 'only met items');
    assert.ok(!/\?\s*$/.test(r.item.t), 'not a question');
    assert.notEqual(K.speakerOf(r.item), 'm', `not the man's form: ${r.item.t}`);
    assert.ok(!K.REPAIR_EN.test(r.item.en), `not a repair phrase: ${r.item.t}`);
  }
  assert.ok(!about.some((r) => r.t === 'Je suis fatigué.' || r.t === 'Je ne suis pas fatigué.'), 'not the man\'s form');
  assert.ok(about.every((r) => r.solid), 'solid sentences, when there are enough of them');
  // grouped by unit, in teaching order
  const pos = card.about.map((g) => fr.units.indexOf(g.unit));
  assert.deepEqual(pos, [...pos].sort((a, b) => a - b));
  assert.ok(card.questions.length === K.QUESTIONS_MAX && card.questions.every((r) => /\?\s*$/.test(r.item.t) && cs.intro[r.item.id]));
  // repair: the course list, the met ones first
  assert.ok(card.repair.length && card.repair.every((r) => fr.repair.includes(r.item.id)));
  const firstUnmet = card.repair.findIndex((r) => !r.met);
  if (firstUnmet >= 0) assert.ok(card.repair.slice(firstUnmet).every((r) => !r.met));
  assert.equal(card.newest.id, fr.units[9].id, 'the unit met last');
  // a course without a repair list: the met sentences that ask for help
  const bare = { ...es, repair: undefined };
  const es10 = K.talkCard(bare, learnerOf(bare, 10), { me: {} });
  assert.ok(es10.repair.length >= 3 && es10.repair.every((r) => r.met && K.REPAIR_EN.test(r.item.en)), es10.repair.map((r) => r.item.t).join(' | '));
  // with one, the list (the content package knows what saves a conversation), and none of it among the questions
  if (es.repair?.length) {
    const card = K.talkCard(es, learnerOf(es, 10), { me: {} });
    assert.ok(card.repair.every((r) => es.repair.includes(r.item.id)));
    assert.ok(!card.questions.some((r) => es.repair.includes(r.item.id)));
  }
  // her own form shows up as the weeks go round, his never; no gender given: one of each pair, not both
  const weeks = [0, 1, 2, 3, 4, 5].map((w) => NOW + w * 7 * DAY);
  const hers = weeks.flatMap((now) => aboutOf(K.talkCard(fr, learnerOf(fr, 3, { solid: 3 }), { me: { gender: 'f' }, now })).map((r) => r.t));
  assert.ok(hers.includes('Je suis fatiguée.') && !hers.includes('Je suis fatigué.'), hers.join(' | '));
  for (const now of weeks) {
    const x = aboutOf(K.talkCard(fr, cs, { me: {}, now })).map((r) => r.t);
    assert.ok(!(x.includes('Je suis fatigué.') && x.includes('Je suis fatiguée.')));
  }
  // nothing met: nothing about you, but the repair phrases still help
  const none = K.talkCard(fr, blank(fr), { me: {} });
  assert.deepEqual([none.about.length, none.questions.length, none.newest], [0, 0, null]);
  assert.ok(none.repair.length > 0 && none.repair.every((r) => !r.met));
});

test('card: it grows with the learner — newer topics every week, the older ones in turn, the name once', () => {
  const cs = learnerOf(es, 45, { solid: 45 });
  const topic = (r) => es.unitById[r.item.unit].topic || r.item.unit;
  const early = new Set(es.units.slice(0, 5).map((u) => u.id));
  const cards = [0, 1, 2, 3].map((w) => K.talkCard(es, cs, { me: { gender: 'm' }, now: NOW + w * 7 * DAY }));
  for (const card of cards) {
    const about = aboutOf(card);
    assert.ok(about.length >= K.ABOUT_MIN && about.length <= K.ABOUT_MAX, `${about.length} sentences`);
    assert.ok(about.filter((r) => !early.has(r.item.unit)).length >= 5, 'most from past the first five units: ' + about.map((r) => r.item.unit).join(' '));
    assert.ok(new Set(about.map(topic)).size >= 6, 'spread over the topics');
    assert.equal(about.filter((r) => /\bDani\b/.test(r.item.t)).length, 1, 'the name once');
    assert.ok(about.some((r) => r.t === 'Me llamo Dani.'), '"My name is…", the way people say it');
    assert.ok(!about.some((r) => /^Me (too|neither)\b/i.test(r.item.en)), 'not "Me too": ' + about.map((r) => r.t).join(' | '));
    const qs = card.questions;
    assert.equal(qs.length, K.QUESTIONS_MAX);
    assert.ok(new Set(qs.map(topic)).size === K.QUESTIONS_MAX, 'questions from five topics');
    assert.ok(qs.filter((r) => !early.has(r.item.unit)).length >= 3, 'questions past the first units: ' + qs.map((r) => r.t).join(' | '));
  }
  // the newest topics every week; the others take turns
  const topics = cards.map((c) => new Set(aboutOf(c).map(topic)));
  const always = [...topics[0]].filter((x) => topics.every((s) => s.has(x)));
  assert.ok(always.length >= K.ABOUT_FRESH && always.length < topics[0].size, `the same ${always.length} topics every week`);
  assert.ok(new Set(topics.flatMap((s) => [...s])).size >= 15, 'four weeks cover many topics');
  // the same all week (a card shared on Monday is the one printed on Thursday)
  const sameWeek = K.weekOf(NOW + DAY) === K.weekOf(NOW) ? NOW + DAY : NOW - DAY;
  const lines = (c) => [...aboutOf(c), ...c.questions].map((r) => r.t);
  assert.deepEqual(lines(K.talkCard(es, cs, { me: { gender: 'm' }, now: sameWeek })), lines(cards[0]));
  assert.notDeepEqual(lines(cards[1]), lines(cards[0]));
  // one of two sentences that say the same thing: "I'm tired" / "I'm not tired"
  const deCs = learnerOf(de, 8, { solid: 8 });
  for (let w = 0; w < 6; w++) {
    const x = aboutOf(K.talkCard(de, deCs, { me: {}, now: NOW + w * 7 * DAY })).map((r) => r.t);
    assert.ok(!(x.includes('Ich bin müde.') && x.includes('Ich bin nicht müde.')), x.join(' | '));
  }
});

test('card: the learner\'s own form where the other gender is only an alternative answer', () => {
  const contento = it.byId['it03:sono_contento'];
  assert.deepEqual(K.genderPair(contento), { m: 'Sono molto contento.', f: 'Sono molto contenta.' });
  assert.equal(K.ownText(contento, { gender: 'f' }), 'Sono molto contenta.');
  assert.equal(K.ownText(contento, { gender: 'm' }), 'Sono molto contento.');
  assert.equal(K.ownText(contento, { gender: 'x' }), 'Sono molto contento.', 'rather not say: the item as it is');
  assert.equal(K.ownText(es.byId['es24:ocupada'], { gender: 'm' }), 'Estoy muy ocupado.', 'the target is the woman\'s');
  assert.equal(K.ownText(es.byId['es24:ocupado'], { gender: 'f' }), 'Ahora estoy ocupada, te llamo luego.');
  assert.equal(K.ownText(es.byId['es07:soy_ingeniero'], { gender: 'f' }), 'Soy ingeniera.');
  // French by its endings (né / née). The course's own fr18 sentence is two items now, one per gender (g): the
  // learner's own is the item the engine gives them, and the item has no pair of its own.
  const ne = { unit: 'fr18', t: 'Je suis né en Israël.', en: 'I was born in Israel.', alt: ['Je suis née en Israël.'] };
  assert.equal(K.ownText(ne, { gender: 'f' }), 'Je suis née en Israël.');
  assert.equal(K.ownText(ne, { gender: 'm' }), 'Je suis né en Israël.');
  assert.equal(K.genderPair(fr.byId['fr18:je_suis_ne_en_israel']), null, 'a gender twin');
  assert.equal(K.ownText(fr.byId['fr18:je_suis_nee_en_israel'], { gender: 'm' }), 'Je suis née en Israël.', 'a twin keeps its own text');
  // not the speaker's ending: "my boss", "we", what is taken; German "gern" / "gerne" (an ending of French only)
  for (const id of ['es26:por_telefono', 'es21:estamos_cansados', 'es30:me_lo_llevo']) assert.equal(K.genderPair(es.byId[id]), null, id);
  for (const id of ['de10:ich_hoere_gern_musik', 'de31:ich_haette_gern_einen_termin']) if (de.byId[id]) assert.equal(K.genderPair(de.byId[id]), null, id);
  assert.deepEqual(K.genderPair({ unit: 'de05', t: 'Ich bin Lehrer.', en: "I'm a teacher.", alt: ['Ich bin Lehrerin.'] }), { m: 'Ich bin Lehrer.', f: 'Ich bin Lehrerin.' });
  assert.equal(K.genderPair({ unit: 'ru05', t: 'Я устал.', en: "I'm tired.", alt: ['Я устала.'] }), null, 'no rules for a language without them');
  // through the card and its text, as the weeks go round
  const cs = learnerOf(it, 3, { solid: 3 });
  const cards = [0, 1, 2, 3, 4, 5].map((w) => K.talkCard(it, cs, { me: { gender: 'f' }, now: NOW + w * 7 * DAY }));
  const said = cards.flatMap((c) => aboutOf(c).map((r) => r.t));
  assert.ok(said.includes('Sono molto contenta.') && !said.includes('Sono molto contento.'), said.join(' | '));
  const labels = { title: 'T', about: 'A', questions: 'Q', repair: 'R', newest: 'N', notMet: 'n' };
  const text = cards.map((c) => K.cardText(c, { course: it, ui: 'en', me: { gender: 'f' }, labels })).join('\n');
  assert.match(text, /Sono molto contenta\. — I'm very happy\./);
  assert.ok(!/Sono molto contento\./.test(text));
});

test('card text: the sections, the learner\'s name, what is not learned yet', () => {
  const cs = learnerOf(es, 8);
  const card = K.talkCard(es, cs, { me: { name: 'Noa', gender: 'f' } });
  const labels = { title: 'Before you talk: Spanish', about: 'About me', questions: 'Questions to ask', repair: 'When you get lost', newest: 'Newest topic', notMet: 'not learned yet' };
  const text = K.cardText(card, { course: es, ui: 'en', me: { name: 'Noa', gender: 'f' }, labels });
  for (const l of [labels.title, labels.about, labels.questions, labels.repair, labels.newest]) assert.ok(text.includes(l), l);
  assert.match(text, /Me llamo Noa\. — My name is Noa\./);
  assert.ok(!/Dani/.test(text));
  const he = K.cardText(card, { course: es, ui: 'he', me: { name: 'Noa', gender: 'f' }, labels });
  assert.match(he, /[֐-׿]/, 'meanings in Hebrew');
  const frText = K.cardText(K.talkCard(fr, blank(fr), {}), { course: fr, ui: 'en', me: {}, labels });
  assert.match(frText, /\(not learned yet\)/);
});

// ── "When do you talk?" ──────────────────────────────────────────────────────
test('weekly slot: the next time it comes round, and a weekly calendar event', () => {
  const thu = new Date('2026-11-12T10:00:00'); // a Thursday
  assert.equal(thu.getDay(), 4);
  const slot = { day: 4, time: '18:00', min: 30 };
  assert.equal(new Date(K.nextTalk(slot, thu.getTime())).toString(), new Date('2026-11-12T18:00:00').toString(), 'later today');
  assert.equal(new Date(K.nextTalk(slot, new Date('2026-11-12T19:00:00').getTime())).toString(), new Date('2026-11-19T18:00:00').toString(), 'next week');
  assert.equal(new Date(K.nextTalk({ day: 0, time: '09:30', min: 45 }, thu.getTime())).toString(), new Date('2026-11-15T09:30:00').toString(), 'Sunday');
  const ics = K.talkIcs({ talk: slot, title: 'Conversation in Spanish', note: 'Before: the kit; after: the words', now: new Date('2026-11-12T19:00:00').getTime() });
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=TH/);
  assert.match(ics, /DTSTART:20261119T180000/);
  assert.match(ics, /DTEND:20261119T183000/);
  assert.match(ics, /SUMMARY:Conversation in Spanish/);
  assert.match(ics, /DESCRIPTION:Before: the kit\\; after: the words/);
  // the daily reminder is as it was
  const daily = reminderIcs({ time: '08:00', minutes: 10, title: 'Daber', now: thu });
  assert.match(daily, /RRULE:FREQ=DAILY/);
  assert.match(daily, /DTSTART:20261113T080000/);
  assert.deepEqual(K.cleanTalkSlot({ day: 9, time: '25:00', min: 2 }), K.TALK_DEFAULT);
  assert.deepEqual(K.cleanKit({ talk: { day: 1, time: '07:15', min: 45 }, junk: 1 }), { talk: { day: 1, time: '07:15', min: 45 } });
});

// ── time outside the app ─────────────────────────────────────────────────────
test('outside: one tap is kept and booked as time of its kind; undo takes it back', () => {
  fresh();
  const a = K.logOutside('es', 'talk-real', 30, NOW);
  const b = K.logOutside('es', 'listen-extra', 15, NOW - 2 * DAY);
  K.logOutside('es', 'listen-extra', 20, NOW - 9 * DAY);
  K.logOutside('fr', 'talk-real', 10, NOW);
  assert.deepEqual(a, { ts: NOW, course: 'es', kind: 'talk-real', min: 30 });
  assert.equal(state.ext.outside.length, 4);
  assert.equal(timeOf('es', { kind: 'talk-real', now: NOW }), 30 * 60000, 'booked by kind');
  assert.equal(timeOf('es', { now: NOW }), 0, 'not as app practice in the course\'s day');
  assert.equal(state.days[dayKey(NOW)].ms, 0, 'nor in the day\'s');
  assert.deepEqual(K.outsideMinutes('es', { now: NOW }), { 'talk-real': 30, 'listen-extra': 15 }, 'the last 7 days, this course');
  assert.equal(K.logOutside('es', 'gaming', 10, NOW), null);
  assert.equal(K.logOutside('es', 'talk-real', 0, NOW), null);
  assert.equal(K.logOutside('es', 'talk-real', 601, NOW), null);
  assert.ok(K.undoOutside(a));
  assert.equal(K.undoOutside(a), false, 'once');
  assert.equal(timeOf('es', { kind: 'talk-real', now: NOW }), 0);
  assert.equal(timeOf('fr', { kind: 'talk-real', now: NOW }), 10 * 60000, 'only the French ten minutes are left that day');
  assert.equal(state.days[dayKey(NOW)].ms, 0);
  assert.ok(K.undoOutside(b));
  // the sanitizer
  const clean = K.cleanOutside([{ ts: 2, course: 'es', kind: 'talk-real', min: 5 }, { ts: 1, course: 'es', kind: 'listen-extra', min: 3 }, { ts: 3, course: 'ES!', kind: 'talk-real', min: 5 },
    { ts: 4, course: 'es', kind: 'talk-real', min: 2.5 }, { ts: 'x', course: 'es', kind: 'talk-real', min: 5 }, null]);
  assert.deepEqual(clean.map((e) => e.ts), [1, 2]);
  assert.equal(K.cleanOutside(Array.from({ length: 1200 }, (_, i) => ({ ts: i, course: 'es', kind: 'talk-real', min: 1 }))).length, K.OUTSIDE_MAX);
  assert.equal(K.cleanOutside({}), undefined);
  const st = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: blank(es) }, ext: { outside: [{ ts: 1, course: 'es', kind: 'talk-real', min: 5, x: 1 }] } });
  assert.deepEqual(st.ext.outside, [{ ts: 1, course: 'es', kind: 'talk-real', min: 5 }]);
});

// ── "After you talked" ───────────────────────────────────────────────────────
test('after you talked: words with their target and corrections become own items; the minutes count', () => {
  fresh();
  const cs = learnerOf(es, 4);
  const res = K.saveAfterTalk(es, cs, {
    min: 25, ui: 'he', now: NOW,
    words: [{ l1: 'מחבת', t: 'la sartén' }, { l1: 'מקרר', t: '' }, { l1: '', t: '' }],
    fixes: ['Estuve en Madrid el año pasado.', '   '],
  });
  assert.equal(res.items.length, 2);
  const [word, fix] = res.items;
  assert.match(word.id, /^es-own:/);
  assert.equal(word.t, 'la sartén');
  assert.equal(word.he, 'מחבת', 'the meaning in the interface language');
  assert.ok(word.own && es.byId[word.id]?.own && es.byId[word.id].t === word.t, 'an own item: "yours, not checked"');
  assert.equal(cs.ext.own.items.length, 2);
  for (const it of res.items) {
    for (const ty of ['comp', 'prod']) assert.equal(cs.cards[cid(it.id, ty)].due, dayStart(NOW) + DAY, 'practised from tomorrow');
  }
  assert.equal(fix.t, 'Estuve en Madrid el año pasado.');
  assert.deepEqual(res.entry.words, [{ l1: 'מחבת', t: 'la sartén' }, { l1: 'מקרר', t: '' }], 'a word without its target stays in the log');
  assert.deepEqual(res.entry.fixes, ['Estuve en Madrid el año pasado.']);
  assert.equal(res.entry.own.length, 2);
  assert.deepEqual(state.ext.outside, [{ ts: NOW, course: 'es', kind: 'talk-real', min: 25 }]);
  assert.equal(timeOf('es', { kind: 'talk-real', now: NOW }), 25 * 60000);
  // the missing word, looked up later
  const later = K.fillWord(es, cs, NOW, 1, 'la nevera', { ui: 'he', now: NOW + DAY });
  assert.equal(later.t, 'la nevera');
  assert.equal(later.he, 'מקרר');
  assert.equal(cs.ext.kit.log[0].words[1].t, 'la nevera');
  assert.equal(cs.ext.kit.log[0].own.length, 3);
  assert.equal(K.fillWord(es, cs, NOW, 7, 'x'), null);
  // nothing to save
  assert.equal(K.saveAfterTalk(es, cs, { min: 0, words: [{ l1: '', t: '' }], fixes: [''] }), null);
  // the same sentence twice is one item
  K.saveAfterTalk(es, cs, { fixes: ['Estuve en Madrid el año pasado.'], now: NOW + 2 * DAY });
  assert.equal(cs.ext.own.items.length, 3);
  // the log survives the store's repair, with the own items
  const back = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: cs } }).courses.es;
  assert.deepEqual(back.ext.kit.log, cs.ext.kit.log);
  assert.equal(back.ext.own.items.length, 3);
  assert.deepEqual(K.cleanKit({ log: [{ ts: 1, min: -3, words: [{ l1: 'x' }, 'y'], fixes: [1, 'ok'], own: ['A!', 'o1'] }] }, { scope: 'course' }),
    { log: [{ ts: 1, min: 0, words: [{ l1: 'x', t: '' }], fixes: ['ok'], own: ['o1'] }] });
});

test('after you talked: forty entries at once are forty own items, each with a key of its own', () => {
  fresh();
  const cs = learnerOf(es, 2);
  const words = Array.from({ length: 20 }, (_, i) => ({ l1: 'word ' + i, t: `palabra número ${i}` }));
  const fixes = Array.from({ length: 20 }, (_, i) => `Frase corregida número ${i}.`);
  const res = K.saveAfterTalk(es, cs, { words, fixes, now: NOW });
  assert.equal(res.items.length, 40);
  assert.equal(res.entry.own.length, 40);
  assert.ok(cs.ext.own.items.every((o) => /^[a-z0-9_]{1,40}$/.test(o.key)), 'every key short enough for the store');
  const back = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: cs } }).courses.es;
  assert.equal(back.ext.own.items.length, 40, 'all kept on the next load');
  assert.deepEqual(back.ext.kit.log[0].own, res.entry.own);
});

test('outside: logged time is not app practice — the pace, the daily goal and the streak are as they were', () => {
  fresh();
  // six days of 10 minutes and 50 exercises each (5 a minute), nothing yet today
  for (let d = 1; d <= 6; d++) {
    const ts = NOW - d * DAY;
    addTime(10 * 60000, 'es', ts);
    for (let i = 0; i < 50; i++) state.log.push([ts + i, 'es', 'es01:hola', 'speak', 3, 0]);
  }
  const look = (now) => ({ pace: pace('es', now), today: todayMs(now, 'es'), all: todayMs(now), done: streakInfo(state.days, now).doneToday, streak: streakInfo(state.days, now).current });
  const before = look(NOW + 2000);
  assert.equal(before.pace, 5);
  K.logOutside('es', 'listen-extra', 60, NOW - 2 * DAY); // an hour of podcast two days ago
  K.logOutside('es', 'talk-real', 15, NOW); // one tap today
  K.saveAfterTalk(es, learnerOf(es, 2), { min: 45, now: NOW + 1000 }); // a conversation noted afterwards
  assert.deepEqual(look(NOW + 2000), before);
  // what it is booked as: its kinds, and the list
  assert.equal(timeOf('es', { kind: 'talk-real', now: NOW + 2000 }), 60 * 60000);
  assert.equal(timeOf('es', { kind: 'listen-extra', days: 7, now: NOW + 2000 }), 60 * 60000);
  assert.deepEqual(K.outsideMinutes('es', { now: NOW + 2000 }), { 'talk-real': 60, 'listen-extra': 60 });
});

test('estimate: worked out a slice at a time gives the same answer, and stops when nobody waits', async () => {
  const cs = learnerOf(es, 2);
  K.setGoal(es, cs, 'travel', { date: dayKey(NOW + 40 * DAY), now: NOW });
  const args = { course: es, cs, minutes: 10, now: NOW };
  const sync = K.tripPlan(args);
  let pauses = 0;
  const later = await K.tripPlanLater(args, { slice: 0, pause: () => { pauses++; return Promise.resolve(); } });
  assert.deepEqual(later, sync);
  assert.ok(pauses > 20, `the screen gets its turns (${pauses})`);
  let turns = 3;
  assert.equal(await K.tripPlanLater(args, { slice: 0, alive: () => turns-- > 0, pause: () => Promise.resolve() }), null, 'the screen was left');
  // the learner going on meanwhile does not change the answer being worked out
  const live = JSON.parse(JSON.stringify(cs));
  const moving = await K.tripPlanLater({ ...args, cs: live }, { slice: 0, pause: () => { live.intro[`es04:t${pauses++}`] = NOW; return Promise.resolve(); } });
  assert.deepEqual(moving.rows, sync.rows);
});

test('estimate: the accuracy it assumes is smoothed and kept within 0.75–0.95; the pace to the half', () => {
  const row = (ok, i, id = 'es01:hola', course = 'es') => [NOW - 10000 + i, course, id, 'speak', ok ? 3 : 1, 0];
  const many = (n, ok, id) => Array.from({ length: n }, (_, i) => row(ok(i), i, id));
  assert.equal(K.planAccuracy('es', []), K.ACC_PRIOR, 'nothing measured yet: the usual');
  const good = many(200, (i) => i % 10 !== 0); // 90 %
  assert.equal(K.planAccuracy('es', good), 0.9);
  // one poor session (40 answers, half wrong): the last 40 alone would say 0.5
  const poor = [...good, ...Array.from({ length: 40 }, (_, i) => row(i % 2 === 0, 500 + i))];
  assert.ok(K.planAccuracy('es', poor) >= 0.8, `one session moves it a little (${K.planAccuracy('es', poor)})`);
  assert.equal(K.planAccuracy('es', many(200, (i) => i % 2 === 0)), K.ACC_MIN, 'struggling for weeks: the floor');
  assert.equal(K.planAccuracy('es', many(200, () => true)), K.ACC_MAX);
  assert.equal(K.planAccuracy('es', many(20, () => false)), 0.75, 'a few answers move it only so far');
  assert.equal(K.planAccuracy('es', many(200, () => false, 'es01:~1')), K.ACC_PRIOR, 'conversation lines do not count');
  assert.equal(K.planAccuracy('fr', good), K.ACC_PRIOR, 'another course does not count');
  for (const log of [good, poor, many(77, (i) => i % 3 !== 0)]) {
    const a = K.planAccuracy('es', log);
    assert.equal(Math.round(a * 20), a * 20, `${a}: to 0.05`);
  }
  assert.deepEqual([4.83, 4.7, 9, 1, undefined].map(K.planPace), [5, 4.5, 6, 2, 5]);
  // the band's ends, for a learner who has met nothing: within the year at 10 minutes, and in order
  const cs = blank(es);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const at = (accuracy) => K.tripPlan({ course: es, cs, minutes: 10, now: NOW, accuracy, options: [10] }).rows[0].doneAt;
  assert.ok(at(K.ACC_MIN) && at(K.ACC_MAX) && at(K.ACC_MAX) <= at(K.ACC_MIN));
});

test('estimate: a package\'s step is counted, but not every simulated day (its own schedule spaces it)', async () => {
  const { registerSlot } = await import('../js/registry.js');
  const cs = blank(es);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const units = K.goalUnits(es, cs);
  const plain = K.simulateTrack({ course: es, cs, units, minutes: 10, days: 300, now: NOW });
  // a package that would fill most of the packages' room in every session, every day (four of the four and a half
  // minutes that all of them share in ten: js/engine.js PACKAGE_SHARE — a step over that is not planned at all)
  let asked = 0;
  registerSlot('t-kit-heavy', { priority: 1, maxShare: 0.5, provide: () => { asked++; return { kind: 't-kit-heavy', at: 'warmup', ms: 4 * 60000 }; } });
  const heavy = K.simulateTrack({ course: es, cs, units, minutes: 10, days: 300, now: NOW });
  assert.ok(asked > 10, 'the slot was asked');
  assert.ok(heavy.doneAt > plain.doneAt, 'its time slows the plan down');
  const days = (r) => Math.round((r.doneAt - dayStart(NOW)) / DAY);
  assert.ok(days(heavy) < 2 * days(plain), `but it does not take half of every day (${days(plain)} → ${days(heavy)} days)`);
  assert.equal(K.SLOT_GAP_DAYS, 2);
});

// ── strings ──────────────────────────────────────────────────────────────────
test('strings: every kit and me key in English and Hebrew, with the same placeholders, and every goal named', () => {
  assert.deepEqual(DUPLICATES, []);
  for (const [k, row] of Object.entries({ ...kitStrings, ...meStrings })) {
    assert.ok(Array.isArray(row) && row.length === 2, k);
    assert.ok(row[0].trim() && /[֐-׿]/.test(row[1]), `${k}: both languages`);
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(vars(row[1]), vars(row[0]), `${k}: the same placeholders`);
    assert.equal(STRINGS[k], row, `${k} is merged`);
  }
  for (const g of K.GOALS) for (const k of [`gl_${g}`, `gl_${g}Sub`]) assert.ok(meStrings[k], k);
  for (const g of K.GENDERS) assert.ok(meStrings['meGender_' + g]);
  // keys of other packages the screens use
  for (const k of ['ownItem', 'nMin', 'back', 'on', 'off', 'navTalk']) assert.ok(STRINGS[k], k);
});
