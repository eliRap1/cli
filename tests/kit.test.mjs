// The talk kit, About me, and goal order (W1-K, ROADMAP B8, B9, B25): the tracks and the order they set, the
// trip estimate (a forward run of the engine) and its verdict, the "Before you talk" card, the weekly calendar
// file, time outside the app (booked by kind, undone), "After you talked" (own items), the sanitizers through the
// store, and the strings in both languages.   node --test tests/kit.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as K from '../js/kit.js';
import TRACKS from '../data/tracks.js';
import { COURSES } from '../js/courses.js';
import { nextNewItems, promptOf, learner, cid } from '../js/engine.js';
import { state, sanitize, timeOf } from '../js/store.js';
import { sanitizer } from '../js/registry.js';
import { reminderIcs } from '../js/motivation.js';
import { aboutLearner } from '../js/ai.js';
import { DAY, dayKey, dayStart } from '../js/srs.js';
import kitStrings from '../js/strings/kit.js';
import meStrings from '../js/strings/me.js';
import { STRINGS, DUPLICATES } from '../js/i18n.js';

const NOW = new Date('2026-11-12T10:00:00').getTime();
const es = COURSES.es, fr = COURSES.fr, ru = COURSES.ru;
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
const fresh = () => { state.ext = {}; state.days = {}; state.ui = 'en'; };

// ── tracks (B25) ─────────────────────────────────────────────────────────────
test('tracks: every unit id exists in its course, once; Spanish travel is the roadmap list', () => {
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
  assert.deepEqual(TRACKS.es.travel, ['es01', 'es02', 'es04', 'es06', 'es61', 'es07', 'es08', 'es15', 'es20', 'es29', 'es34', 'es46']);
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
  // es01 and es02 in full, then es04 — es03 is skipped for now
  const n = es.unitById.es01.items.length + es.unitById.es02.items.length + 3;
  const next = nextNewItems(es, cs, n);
  assert.deepEqual([...new Set(next.map((i) => i.unit))], ['es01', 'es02', 'es04']);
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
  assert.ok(about.some((r) => r.item.t === 'Je suis fatiguée.'), 'her own form');
  assert.ok(about[0].solid, 'the solid ones first');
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
  const es10 = K.talkCard(es, learnerOf(es, 10), { me: {} });
  assert.ok(es10.repair.length >= 3 && es10.repair.every((r) => r.met && K.REPAIR_EN.test(r.item.en)), es10.repair.map((r) => r.item.t).join(' | '));
  // no gender given: one of each pair, not both
  const x = K.talkCard(fr, cs, { me: {} }).about.flatMap((g) => g.items).map((r) => r.item.t);
  assert.ok(!(x.includes('Je suis fatigué.') && x.includes('Je suis fatiguée.')));
  // nothing met: nothing about you, but the repair phrases still help
  const none = K.talkCard(fr, blank(fr), { me: {} });
  assert.deepEqual([none.about.length, none.questions.length, none.newest], [0, 0, null]);
  assert.ok(none.repair.length > 0 && none.repair.every((r) => !r.met));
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
  assert.equal(timeOf('es', { now: NOW }), 30 * 60000, 'and in the course\'s day');
  assert.deepEqual(K.outsideMinutes('es', { now: NOW }), { 'talk-real': 30, 'listen-extra': 15 }, 'the last 7 days, this course');
  assert.equal(K.logOutside('es', 'gaming', 10, NOW), null);
  assert.equal(K.logOutside('es', 'talk-real', 0, NOW), null);
  assert.equal(K.logOutside('es', 'talk-real', 601, NOW), null);
  assert.ok(K.undoOutside(a));
  assert.equal(K.undoOutside(a), false, 'once');
  assert.equal(timeOf('es', { kind: 'talk-real', now: NOW }), 0);
  assert.equal(state.days[dayKey(NOW)].ms, 10 * 60000, 'only the French ten minutes are left that day');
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

test('estimate: a package\'s step is counted, but not every simulated day (its own schedule spaces it)', async () => {
  const { registerSlot } = await import('../js/registry.js');
  const cs = blank(es);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const units = K.goalUnits(es, cs);
  const plain = K.simulateTrack({ course: es, cs, units, minutes: 10, days: 300, now: NOW });
  // a package that would fill half of every session, every day
  let asked = 0;
  registerSlot('t-kit-heavy', { priority: 1, maxShare: 0.5, provide: () => { asked++; return { kind: 't-kit-heavy', at: 'warmup', ms: 5 * 60000 }; } });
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
