// Fix plan after review round 2, package PKG-3: time accounting, estimates, measurement and navigation. Each test
// names the finding it guards: the trip estimate (MEAS-6, DF-3), "Play all" as practice (CODE-2), replay points
// (CODE-m5), the course map on a goal track (IP-3, DF-m1), reading speed (RU-5), the checkpoint and a course reset
// (ES-m3, PROD-m3, CODE-m2). The onboarding's focus and "Back to Progress" are checked in the browser
// (tests/entry.e2e.cjs); the course map's current unit and the estimate's pace there too (tests/kit.e2e.cjs).
//   node --test tests/fix-time.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  state, addTime, addKindTime, todayMs, pace, itemPace, newPerDay, newToday, countNew, EXTRA_KINDS, ITEM_PACE, sanitize, streak,
} from '../js/store.js';
import { STRINGS } from '../js/i18n.js';
import { Session, nextNewItems, unitOrder } from '../js/engine.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { DAY, dayKey, dayStart } from '../js/srs.js';
import * as K from '../js/kit.js';
import * as L from '../js/listen.js';
import * as R from '../js/reading.js';
import * as CP from '../js/checkpoint.js';
import * as S from '../js/scenes.js';
import * as SND from '../js/sounds.js';
import * as F from '../js/fluency.js';
import * as N from '../js/numdrill.js';
import TRACKS from '../data/tracks.js';
import { planArgs } from '../js/views/me.js';
import { clock, relisten, dueNow } from '../js/views/listen.js';
import { currentUnit } from '../js/views/course.js';

// Every package the app registers at start, so that the sessions below are the app's own.
L.registerListening();
S.registerScenes();
SND.registerSounds();
F.registerFluency();
N.registerNumbers();
// (the screens' clocks listen for the app going to the background)
globalThis.document ||= { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };

const NOW = new Date('2026-03-10T09:00:00').getTime();
const es = COURSES.es, fr = COURSES.fr, ru = COURSES.ru;
const blank = (course, started = NOW) => ({ started, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
const fresh = () => { state.days = {}; state.log = []; state.courses = {}; state.ext = {}; };
// Every item of the first n units met (course order) 30 days ago, with solid cards due in nine days; their
// conversations heard.
function learner(course, n, started = NOW - 40 * DAY) {
  const cs = blank(course, started);
  for (const u of course.units.slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 30 * DAY;
      for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: NOW + 9 * DAY, last: NOW - 20 * DAY, reps: 3, lapses: 0 };
    }
    if (u.story) cs.stories[u.id] = { ts: NOW - 30 * DAY, ok: 2, n: 3 };
  }
  return cs;
}
const rngFrom = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ── MEAS-6, DF-3: the trip estimate against a forward run ──────────────────────────────────────────────
// A learner who answers in 12 seconds and gets 85% right practises 10 minutes every day on the travel track, the
// app's own session (every package's slot, the session screen's step times and caps), its time booked as the
// session screen books it (addTime with the step's time kind) and its answers logged. The estimate is the one
// the app shows (views/me.js planArgs → kit.simulateTrack): on the first day, nothing measured yet (the
// onboarding's), and four weeks in. It must land within ±15% of the day the run met the whole track. The first
// day's estimate is the same for every learner (nothing is measured yet), and one run is a noisy reference for it:
// with the words lanes filled, the same engine meets the Spanish track on days 89–100 as the answers fall (forward
// seeds 1–15; the estimate, a typical learner's, is 2–15% over those, 9% over their mean). So it is held against
// the mean of five runs; the estimate four weeks in, made from one run's own state, against that run.
function forward(course, { at = [0, 28], minutes = 10, seed = 3 } = {}) {
  fresh();
  const rng = rngFrom(seed);
  const start = new Date('2026-03-01T08:00:00').getTime();
  let now = start;
  const cs = blank(course, now);
  state.courses[course.id] = cs;
  const units = [...TRACKS[course.id].travel];
  K.setGoal(course, cs, 'travel', { now });
  assert.deepEqual(cs.track, units);
  const storyMs = (unit) => L.audioMs(unit.story.lines, course.lang) + (unit.story.questions?.length || 0) * 12000 + 40000;
  const est = {};
  let done = null;
  for (let d = 0; d < 365 && done == null; d++) {
    if (at.includes(d)) {
      const args = planArgs(course, cs, { minutes, now, keep: false });
      const r = K.simulateTrack({ ...args, units, days: 365 });
      est[d] = { days: r.doneAt == null ? null : Math.round((r.doneAt - dayStart(now)) / DAY), pace: args.pace, itemPace: args.itemPace, accuracy: args.accuracy, storePace: pace(course.id, now) };
    }
    const s = new Session({ course, cs, minutes, now, rng, recentAccuracy: null, pace: pace(course.id, now), newToday: newToday(course.id, now), me: {},
      onLog: ({ step, rating, review, now: t }) => { state.log.push([t, course.id, step.cid, step.ex, rating, review ? 1 : 0]); } });
    let elapsed = 0, afterPattern = false;
    for (let n = 0; n < 600; n++) {
      if (elapsed >= minutes * 60000 && !afterPattern) break;
      const allowNew = afterPattern || minutes * 60000 - elapsed > 90000;
      const st = s.next({ allowNew, now }) || (s.extend(now, { allowNew }) ? s.next({ allowNew, now }) : null);
      if (!st) break;
      afterPattern = st.kind === 'pattern';
      let ms = 12000;
      const ok = () => rng() < 0.85;
      if (st.kind === 'pattern') { s.finishPattern(st, now); ms = 25000; }
      else if (st.kind === 'intro') { s.finishIntro(st, {}, now); countNew(1, course.id, now); ms = 10000; }
      else if (st.kind === 'contrast') { s.finishContrast(st, {}, now); ms = 10000; }
      else if (st.kind === 'story') { s.finishStory(st, { correct: 2, total: 3 }, now); ms = Math.min(240000, storyMs(st.unit)); }
      else if (st.kind === 'listen' || st.kind === 'text') {
        const right = ok() ? 2 : 1;
        if (st.kind === 'text') L.finishText(course, cs, st.id, { correct: right, total: 2 }, now, rng); else L.finishListen(course, cs, st.id, { correct: right, total: 2 }, now, rng);
        s.finishStep(st, {});
        ms = Math.min(st.maxMs || 240000, st.ms + (right < 2 ? 25000 : 0));
      } else if (st.kind === 'scene') {
        const scene = S.sceneById(course, st.id);
        let ss = S.startScene(scene, { rng }), turns = 0;
        while (!ss.done && turns < 20) {
          if (ss.phase === 'model') { ss = S.modelSaid(scene, ss, { group: 0 }); continue; }
          ss = S.answerScene(scene, ss, ok() ? { ok: true, group: 0, heard: 'x' } : { ok: false, heard: 'x' });
          turns++;
        }
        S.finishScene(cs, scene, ss, now, { rng });
        s.finishStep(st, {});
        ms = Math.min(st.maxMs || 240000, Math.max(st.ms, turns * 15000));
      } else if (st.kind === 'pairs') { SND.finishPairs(cs, st.id, { n: st.n, ok: Math.round(st.n * 0.8) }, now); s.finishStep(st, {}); ms = st.ms; }
      else if (st.kind === 'numbers') { N.finishRound(cs, st.level, { n: st.n, ok: Math.round(st.n * 0.85), ms: 4000, dir: st.dir }, now); s.finishStep(st, {}); ms = st.ms; }
      else if (st.kind === 'quick') {
        const skip = new Set([...s.queue.map((q) => q.cid).filter(Boolean), ...s.graded]);
        const cues = F.quickCues(course, cs, { me: {}, now, rng, skip, heard: true });
        if (cues.length >= F.QUICK_MIN) {
          const res = cues.map((c) => { const right = ok(); s.answer({ kind: 'ex', cid: c.cid, item: c.item, type: c.type, ex: c.kind === 'ask' ? 'answer-it' : 'speak', quick: true }, { correct: right, rating: right ? 3 : 1 }, now); return { ok: right, ms: 2500 }; });
          F.logQuick(cs, F.quickSummary(res), now);
          ms = F.QUICK_MS;
        } else ms = 2000;
        s.finishStep(st, {});
      } else if (st.kind === 'retell') {
        F.logRetell(cs, { id: st.id, rounds: [{ ms: 60000, words: 40, wpm: 40, pauses: 3, used: [] }, { ms: 45000, words: 35, wpm: 45, pauses: 2, used: [] }, { ms: 30000, words: 25, wpm: 50, pauses: 1, used: [] }], self: 2 }, now);
        s.finishStep(st, {});
        ms = st.ms;
      } else if (st.kind === 'reply') { s.finishReply(st, { rating: ok() ? 3 : 1 }, now); ms = st.ms || 120000; }
      else if (st.kind === 'ex') { const right = ok(); s.answer(st, { correct: right, rating: right ? 3 : 1 }, now); }
      else { s.finishStep(st, {}); ms = st.ms || 30000; }
      addTime(ms, course.id, now, st.timeKind || null); // (as the session screen books a step: views/session.js tick)
      elapsed += ms;
      now += ms;
    }
    if (units.every((u) => course.unitById[u].items.every((i) => cs.intro[i.id]))) done = d;
    now = dayStart(now) + DAY + 8 * 3600000;
  }
  return { done, est };
}

for (const course of [es, fr]) {
  test(`trip estimate (MEAS-6): a 12 s/exercise learner on the ${course.id} travel track — within ±15% of a forward run`, () => {
    const { done, est } = forward(course);
    assert.ok(done != null, `${course.id}: the forward run met the track within a year`);
    const within = (day, e, left) => {
      const off = (e.days - left) / left;
      assert.ok(Math.abs(off) <= 0.15, `${course.id}, day ${day}: the estimate says ${e.days} more days, the run took ${left} (${Math.round(off * 100)}%; ${JSON.stringify(e)})`);
    };
    // the first day: against the mean of five runs (the same estimate for each: nothing measured yet)
    const more = [4, 5, 6, 7].map((seed) => forward(course, { at: [0], seed }));
    assert.ok(more.every((r) => r.done != null && r.est[0].days === est[0].days), 'the first day\'s estimate is every learner\'s');
    within(0, est[0], [done, ...more.map((r) => r.done)].reduce((a, b) => a + b, 0) / 5);
    within(28, est[28], done - 28);
    // the first day: nothing measured, so what a typical learner settles at (not the engine's first 5)
    assert.deepEqual([est[0].pace, est[0].itemPace], [K.PLAN_PACE, ITEM_PACE]);
    // four weeks in: one exercise costs more than all the time over all the answers would say (the packages'
    // steps are charged on their own), and the engine is given the pace the session screen gives it
    assert.ok(est[28].itemPace > est[28].pace, JSON.stringify(est[28]));
    assert.equal(est[28].pace, K.planPace(est[28].storePace));
  });
}

test('item pace (MEAS-6): the time booked by kind is left out; extra time and old days are not counted; 3.5 until measured', () => {
  fresh();
  assert.equal(itemPace('es', NOW), ITEM_PACE, 'nothing measured');
  assert.deepEqual(EXTRA_KINDS, ['listen-extra', 'talk-real', 'walk']);
  // a week: 10 minutes a day, 3 of them listening and 1 a scene, 30 answers a day; plus extra listening
  for (let i = 0; i < 7; i++) {
    const t = NOW - i * DAY;
    addTime(6 * 60000, 'es', t);
    addTime(3 * 60000, 'es', t, 'listen');
    addTime(60000, 'es', t, 'speak-open');
    addKindTime(20 * 60000, 'es', t, 'listen-extra');
    for (let k = 0; k < 30; k++) state.log.push([t - k * 1000, 'es', `es01:x${k}|p`, 'speak', 3, 1]);
  }
  assert.equal(pace('es', NOW), 3, '210 answers over 70 minutes practised');
  assert.equal(itemPace('es', NOW), 5, '210 answers over 42 minutes on items');
  assert.equal(pace('es', NOW, 4), 3, 'a fallback is only for what is not measured');
  assert.equal(pace('de', NOW, 4), 4);
  // the estimate is shown with the item pace, and its cache key changes with it
  const cs = learner(es, 3);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const args = planArgs(es, cs, { minutes: 10, now: NOW });
  assert.deepEqual([args.pace, args.itemPace], [3, 5]);
  assert.notEqual(K.planKey(es, cs, { minutes: 10, now: NOW, pace: 3, itemPace: 5 }), K.planKey(es, cs, { minutes: 10, now: NOW, pace: 3, itemPace: 4 }));
  // simulateTrack charges an exercise at itemPace: a slower one takes longer
  const units = K.goalUnits(es, cs);
  const run = (ip) => K.simulateTrack({ course: es, cs, units, minutes: 10, days: 365, now: NOW, pace: 3, itemPace: ip }).doneAt;
  assert.ok(run(3) > run(5), 'one exercise costs 60 / itemPace seconds');
});

test('the accuracy the estimate assumes (MEAS-6): over the last 600 answers', () => {
  assert.equal(K.ACC_WINDOW, 600);
  // a learner who gets 85% right, whose last 200 answers happened to go well (177 right): over 200 the estimate
  // would assume 0.9 (a date about a fifth sooner), over 600 it stays at 0.85
  const row = (ok, i) => [NOW - 100000 + i, 'es', 'es01:hola|p', 'speak', ok ? 3 : 1, 1];
  const log = [...Array.from({ length: 400 }, (_, i) => row(i % 20 > 2, i)), ...Array.from({ length: 200 }, (_, i) => row(i < 177, 400 + i))];
  assert.equal(K.planAccuracy('es', log), 0.85);
  assert.equal(K.planAccuracy('es', log.slice(-200)), 0.9);
});

test('slow-down note (DF-3): the rate is the new items really met a day over the last week, not today\'s budget', () => {
  fresh();
  for (let i = 1; i <= 7; i++) {
    const t = NOW - i * DAY;
    addTime(10 * 60000, 'es', t);
    if (i !== 3) countNew(i % 2 ? 2 : 1, 'es', t); // 2 1 _ 1 2 1 2: 9 in 7 days, every day practised
  }
  addTime(5 * 60000, 'es', NOW); countNew(4, 'es', NOW); // today is not a whole day: left out
  const r = newPerDay('es', { now: NOW });
  assert.ok(Math.abs(r.perDay - 9 / 7) < 1e-9, String(r.perDay));
  assert.deepEqual([r.days, r.practised], [7, 7]);
  // a course started three days ago: only those days
  const young = newPerDay('es', { now: NOW, started: NOW - 3 * DAY });
  assert.deepEqual([young.days, young.perDay], [3, (2 + 1 + 0) / 3]);
  // Home wires it so (views/home.js), and slowWeeks works from what was met
  const cs = learner(es, 20);
  const w = CP.slowWeeks({ course: es, cs, order: unitOrder(es, cs), rateNow: r.perDay, rateLonger: r.perDay + 3 });
  assert.ok(w && w.days > w.daysLonger);
});

// ── CODE-2: "Play all in a row" is not practice ────────────────────────────────────────────────────────
test('Play all (CODE-2): 10 minutes book extra listening only; a 30-minute pause books nothing; nothing after the end', () => {
  fresh();
  // a measured week before, so that the pace is not the default
  for (let i = 1; i < 7; i++) {
    addTime(8 * 60000, 'es', NOW - i * DAY);
    addTime(2 * 60000, 'es', NOW - i * DAY, 'listen');
    for (let k = 0; k < 30; k++) state.log.push([NOW - i * DAY + k, 'es', `es01:x${k}|p`, 'speak', 3, 1]);
  }
  const before = [pace('es', NOW + 3600000), itemPace('es', NOW + 3600000)];
  let T = NOW;
  const time = clock('es', 'listen-extra', 240000, { add: addKindTime, now: () => T });
  for (let k = 0; k < 5; k++) { T += 120000; if (k < 4) time.book(); else time.stop(); }
  T += 10 * 60000; // the done screen left open, then the screen closed
  time.stop();
  time.book();
  const d = state.days[dayKey(NOW)];
  assert.equal(todayMs(T, 'es'), 0, 'no practice time: the daily goal, Home\'s ring and the streak are the app\'s');
  assert.equal(todayMs(T), 0);
  assert.equal(d.kinds.es['listen-extra'], 600000);
  assert.deepEqual([pace('es', NOW + 3600000), itemPace('es', NOW + 3600000)], before, 'the measured paces are unchanged');
  // …but it is time with the language in the app: Progress counts it, as listening and in the hours
  assert.equal(CP.appMs(state.days, 'es', { span: 1, now: NOW }), 600000);
  // a pause of 30 minutes books nothing: one minute, the pause, one more minute
  const t2 = clock('es', 'listen-extra', 240000, { add: addKindTime, now: () => T });
  T += 60000; t2.pause();
  T += 30 * 60000; t2.book(); t2.resume();
  T += 60000; t2.stop();
  assert.equal(d.kinds.es['listen-extra'], 600000 + 120000);
  assert.equal(todayMs(T, 'es'), 0);
  // the sanitizer keeps the extra time
  assert.equal(sanitize(JSON.parse(JSON.stringify(state))).days[dayKey(NOW)].extraBy.es, 720000);
  // a screen that books practice still does (the default)
  const t3 = clock('es', 'listen', 240000, { now: () => T });
  T += 90000; t3.stop();
  assert.equal(todayMs(T, 'es'), 90000);
});

// ── CODE-m5: replay points ──────────────────────────────────────────────────────────────────────────────
test('replay (CODE-m5): a text heard again before it is due earns at most 1 point and is not rated again', () => {
  const cs = learner(es, 6);
  L.syncCards(es, cs);
  const id = es.units[2].id;
  const box = L.listenBox(cs);
  box.cards[id] = { s: 8, d: 5, due: NOW + 4 * DAY, last: NOW - 3 * DAY, reps: 2, lapses: 0 };
  const card = { ...box.cards[id] };
  assert.equal(dueNow(cs, id, NOW), false);
  const early = relisten(es, cs, id, { correct: 2, total: 2, asked: 2 }, NOW, { due: false });
  assert.ok(early.xp <= 1, `a not-due replay earned ${early.xp}`);
  assert.deepEqual(box.cards[id], card, 'the card keeps its date and stability');
  assert.equal(early.card.due, card.due, 'the result screen says when it is really due');
  assert.equal(L.metaOf(cs, id).n, 1, 'it still counts as heard');
  // again and again: one point each, never the card moved
  for (let k = 1; k < 5; k++) assert.ok(relisten(es, cs, id, { correct: 2, total: 2, asked: 2 }, NOW + k * 60000, { due: false }).xp <= 1);
  assert.deepEqual(box.cards[id], card);
  // due: full points, rated
  const later = NOW + 5 * DAY;
  assert.equal(dueNow(cs, id, later), true);
  const due = relisten(es, cs, id, { correct: 2, total: 2, asked: 2 }, later, { due: true });
  assert.equal(due.xp, 4);
  assert.ok(box.cards[id].due > later && box.cards[id].reps === card.reps + 1, 'rated: next due later');
});

test('replay (CODE-m5): "Read again" on the reading screen before a text is due earns at most 1 point and is not rated again', () => {
  const cs = learner(ru, 6);
  L.syncCards(ru, cs);
  const src = L.sources(ru).find((x) => x.kind === 'text' && L.isOpen(ru, cs, x));
  assert.ok(src, 'a library text open after six units');
  // read once, three days ago; due again in four days
  L.listenBox(cs).meta[src.id] = { n: 1, ts: NOW - 3 * DAY, q: 0 };
  const box = L.listenBox(cs);
  box.cards[src.id] = { s: 8, d: 5, due: NOW + 4 * DAY, last: NOW - 3 * DAY, reps: 2, lapses: 0 };
  const card = { ...box.cards[src.id] };
  assert.equal(R.dueNow(cs, src.id, NOW), false);
  // the reviewer's probe: read again five times in five minutes, all right — at most a point each, never rated
  let xp = 0;
  for (let k = 0; k < 5; k++) {
    const r = R.finishRead(ru, cs, src, { correct: 3, total: 3, due: R.dueNow(cs, src.id, NOW + k * 60000) }, NOW + k * 60000);
    assert.ok(r.xp <= 1, `an early re-read earned ${r.xp}`);
    assert.equal(r.card.due, card.due);
    xp += r.xp;
  }
  assert.ok(xp <= 5);
  assert.deepEqual(box.cards[src.id], card, 'the card keeps its date and stability: the real re-read stays where it was');
  assert.equal(L.metaOf(cs, src.id).n, 6, 'each still counts as read');
  // once due: rated, full points
  const later = NOW + 5 * DAY;
  assert.equal(R.dueNow(cs, src.id, later), true);
  const due = R.finishRead(ru, cs, src, { correct: 3, total: 3, due: true }, later);
  assert.ok(due.xp > 1, `a due re-read earned ${due.xp}`);
  assert.ok(box.cards[src.id].due > later && box.cards[src.id].reps === card.reps + 1, 'rated: next due later');
  // the reading screen passes whether the text was due when the read opened
  return import('node:fs').then((fs) => {
    const screen = fs.readFileSync(new URL('../js/views/reading.js', import.meta.url), 'utf8');
    assert.match(screen, /const due = R\.dueNow\(cs, src\.id\);/);
    assert.match(screen, /R\.finishRead\(course, cs, src, \{ correct, total, due \}, Date\.now\(\)\)/);
  });
});

// ── IP-3, DF-m1: the course map on a goal track ─────────────────────────────────────────────────────────
test('course map (IP-3): for a travel learner the current unit is the one the engine teaches next', () => {
  // (es01–es06 met: the Spanish track then moves es61, the bar, before es07)
  const met = es.units.slice(0, 6).map((u) => u.id);
  assert.deepEqual(met, ['es01', 'es02', 'es03', 'es04', 'es05', 'es06']);
  const cs = learner(es, 6);
  K.setGoal(es, cs, 'travel', { now: NOW });
  const next = nextNewItems(es, cs, 1)[0];
  assert.equal(currentUnit(es, cs).id, next.unit);
  assert.equal(next.unit, TRACKS.es.travel.find((u) => !met.includes(u)), 'the track\'s next unit');
  assert.notEqual(next.unit, 'es07', 'not the course order\'s next unit');
  // with no goal: the course order
  const plain = learner(es, 6);
  assert.equal(currentUnit(es, plain).id, 'es07');
  assert.equal(currentUnit(es, learner(es, es.units.length)), null);
});

// ── RU-5: reading speed ─────────────────────────────────────────────────────────────────────────────────
test('reading speed (RU-5): kept after the questions only when understood; a level-1 text over 250 wpm is too fast', () => {
  const cs = blank(ru);
  const src = L.sourceById(ru, 'ruL001');
  assert.equal(R.levelOf(src), 1);
  const words = R.wordCount(src.lines, ru.lang);
  // the auditor's glance: 6.6 s, 0 of 3 right
  const glance = R.recordRun(cs, 'ruL001', { words, ms: 6600, level: 1, correct: 0, total: 3 }, NOW);
  assert.deepEqual([glance.kept, glance.why], [false, 'understood']);
  assert.equal(R.runsOf(cs, 'ruL001').length, 0, 'not stored');
  assert.equal(R.currentWpm(cs), 0);
  // 1 of 3 is not enough; "no" to "Did you follow it?" neither
  assert.equal(R.recordRun(cs, 'ruL001', { words, ms: 20000, level: 1, correct: 1, total: 3 }, NOW).kept, false);
  assert.equal(R.recordRun(cs, 'ruL001', { words, ms: 20000, level: 1, correct: 0, total: 1 }, NOW).kept, false);
  // a level-1 text read at 260 a minute, all right: too fast to count (350 for the other levels)
  const fast = R.recordRun(cs, 'ruL001', { words: 26, ms: 6000, level: 1, correct: 3, total: 3 }, NOW);
  assert.deepEqual([fast.wpm, fast.kept, fast.why], [260, false, 'quick']);
  assert.equal(R.recordRun(blank(ru), 'ruL020', { words: 26, ms: 6000, level: 2, correct: 3, total: 3 }, NOW).kept, true);
  // 2 of 3 at a believable speed: kept, a first read
  const ok = R.recordRun(cs, 'ruL001', { words, ms: 21000, level: 1, correct: 2, total: 3 }, NOW);
  assert.equal(ok.kept, true);
  assert.equal(R.currentWpm(cs), ok.wpm);
  // a re-read is faster, and kept apart from the speed now
  const again = R.recordRun(cs, 'ruL001', { words, ms: 12000, level: 1, re: true, correct: 3, total: 3 }, NOW + 3 * DAY);
  assert.ok(again.kept && again.wpm > ok.wpm);
  assert.deepEqual(R.history(cs, 30, { first: true }).filter((r) => r.id === 'ruL001').map((r) => r.wpm), [ok.wpm]);
  assert.deepEqual(R.rereadGain(cs), { texts: 1, wpm: again.wpm - ok.wpm });
  // texts read before only (a unit's story, re-read in sessions): until a first read is timed, each text's
  // earliest timed read stands in for the speed now — never the faster reads of the same text after it
  const known = blank(ru);
  for (const [k, ms] of [[0, 60000], [2, 40000], [4, 30000]]) assert.equal(R.recordRun(known, 'ru05', { words: 40, ms, re: true, correct: 2, total: 2 }, NOW + k * DAY).kept, true);
  assert.deepEqual([R.history(known, 30, { first: true }).length, R.rereadGain(known).texts], [0, 0]);
  assert.equal(R.currentWpm(known), 40, 'the first timed read of ru05 (40 a minute), not 60 or 80');
  R.recordRun(known, 'ru06', { words: 40, ms: 48000, re: true, correct: 2, total: 2 }, NOW + 5 * DAY);
  assert.equal(R.currentWpm(known), 50, 'ru05 40 and ru06 50: the median of two is the upper one');
  // a first read timed: from then on the speed now is first reads alone
  R.recordRun(known, 'ruL001', { words: 21, ms: 21000, level: 1, correct: 3, total: 3 }, NOW + 6 * DAY);
  assert.equal(R.currentWpm(known), 60);
});

test('reading speed (RU-5): the reading screen records after the questions; the session times its silent read', async () => {
  const fs = await import('node:fs');
  const screen = fs.readFileSync(new URL('../js/views/reading.js', import.meta.url), 'utf8');
  const stopAt = screen.indexOf('function stopReading'), resultAt = screen.indexOf('function result(total)');
  assert.ok(stopAt > 0 && resultAt > stopAt);
  assert.doesNotMatch(screen.slice(stopAt, screen.indexOf('function question(')), /recordRun/, 'not when "Done" is tapped');
  assert.match(screen.slice(resultAt, resultAt + 400), /recordRun\(cs, src\.id, \{ words, ms: readMs, re: again, level: R\.levelOf\(src\), correct, total \}\)/);
  // a text heard before (in a session, as a unit's story) or timed already is a re-read there
  assert.match(screen, /const again = !first \|\| R\.runsOf\(cs, src\.id\)\.length > 0;/);
  // (the session's and the listen screen's timed read — kept when understood, a re-read marked re: 1, a
  // "yes" to "Did you follow it?" as 1 of 1 — is run in the browser: tests/entry.e2e.cjs, the literacy course)
});

// The lines that show what reading again gains and why a read was not kept wait for their strings, which the
// strings' owner adds (js/strings/reading.js): without them the reading screen shows neither (RU-5). This test
// keeps the hand-off from being lost — it fails until both are there, in both languages.
test('reading speed (RU-5): the strings for the re-read gain and a read not understood are there', () => {
  const want = {
    rdRereadGain: ['Reading a text again: about {n} words a minute faster than the first time (texts read again: {k}). Your speed above counts first reads only.', 'בקריאה חוזרת: בערך {n} מילים לדקה מהר יותר מהפעם הראשונה (טקסטים שנקראו שוב: {k}). המהירות שלמעלה נמדדת רק בקריאה ראשונה.'],
    rdNotUnderstood: ['The questions show this text is not clear yet, so this speed is not saved. Read it again on another day: understanding comes first.', 'מהשאלות נראה שהטקסט עוד לא ברור, ולכן המהירות הזאת לא נשמרה. קראו אותו שוב ביום אחר: ההבנה קודמת.'],
  };
  const missing = Object.keys(want).filter((k) => !Array.isArray(STRINGS[k]) || !STRINGS[k][0] || !/[֐-׿]/.test(STRINGS[k][1] || ''));
  assert.deepEqual(missing, [], `hand-off to the strings' owner (PKG-4): add to js/strings/reading.js ${JSON.stringify(Object.fromEntries(missing.map((k) => [k, want[k]])))}`);
  for (const lang of [0, 1]) assert.ok(STRINGS.rdRereadGain[lang].includes('{n}') && STRINGS.rdRereadGain[lang].includes('{k}'));
});

// ── ES-m3, PROD-m3, CODE-m2: the checkpoint and a course reset ──────────────────────────────────────────
test('checkpoint minute (ES-m3): the task comes with every question of its card', () => {
  const cs = learner(es, 10);
  const ps = CP.openPrompts(es, cs, { rng: CP.rngFrom(1) });
  const u = es.units[9];
  assert.equal(ps[0].task.en, u.talk.en);
  assert.deepEqual(ps[0].qs.map((q) => q.en), u.talk.q.map((q) => q.en));
  assert.ok(ps[0].qs.length > 1);
  assert.ok(ps.every((p) => Array.isArray(p.qs)));
});

test('course end (PROD-m3): places to go on to named in the interface\'s language where a name is a description', () => {
  const named = (r) => (typeof r.name === 'string' ? r.name : r.name.he);
  const he = Object.values(CP.RESOURCES).flat().filter((r) => typeof r.name !== 'string');
  assert.deepEqual(he.map((r) => r.name.he).sort(), ['הודעה שבועית', 'כתוביות ברוסית', 'ספרי שמע עם הטקסט', 'סדרות ברזילאיות עם כתוביות בפורטוגזית'].sort());
  assert.ok(he.every((r) => r.name.en && /[֐-׿]/.test(r.name.he)));
  assert.ok(CP.RESOURCES.ru.every((r) => named(r)));
});

test('reset (CODE-m2): a course started again is not "done today", and its ceiling on new items is a clean day\'s', () => {
  fresh();
  const cs = learner(es, 4);
  state.courses.es = cs;
  state.courses.de = learner(COURSES.de, 2);
  const k = dayKey(NOW);
  // the auditor's scenario: today's whole goal of Spanish done (10 minutes, "all done"), and a minute of German
  state.days[k] = { ms: 11 * 60000, n: 60, ok: 54, new: 9, by: { es: 10 * 60000, de: 60000 }, newBy: { es: 7, de: 2 }, freeBy: { es: 1 }, wordsBy: { es: 2 }, doneBy: { es: 1 }, kinds: { es: { listen: 2 * 60000 } } };
  const met = (id) => todayMs(NOW, id) >= 10 * 60000 || !!state.days[k].doneBy?.[id];
  assert.equal(met('es'), true);
  assert.equal(newToday('es', NOW), 6);
  const streakBefore = streak(NOW), hoursBefore = CP.appMs(state.days, 'es');
  assert.ok(CP.resetCourse(state, 'es', NOW));
  const d = state.days[k];
  assert.equal(d.doneBy, undefined, 'Home: not "all done" for today');
  assert.deepEqual([d.newBy, d.freeBy, d.wordsBy, d.new], [{ de: 2 }, undefined, undefined, 2]);
  assert.equal(todayMs(NOW, 'es'), 0, 'the fresh course\'s goal starts at 0');
  assert.equal(met('es'), false, 'not met: Home offers its first 10 minutes, not "a bit more"');
  assert.equal(todayMs(NOW, 'de'), 60000, 'the other course keeps its day');
  assert.deepEqual([d.ms, d.by.es, streak(NOW), CP.appMs(state.days, 'es')], [11 * 60000, 10 * 60000, streakBefore, hoursBefore], 'the time practised stays: the day, the streak, the hours');
  assert.equal(newToday('es', NOW), 0);
  // the time after the restart is the fresh course's
  addTime(3 * 60000, 'es', NOW + 60000);
  assert.equal(todayMs(NOW + 60000, 'es'), 3 * 60000);
  // started again twice in a day: the second restart starts from 0 as well
  CP.resetCourse(state, 'es', NOW + 120000);
  assert.equal(todayMs(NOW + 120000, 'es'), 0);
  // saved and loaded: the marks stay
  const back = sanitize(JSON.parse(JSON.stringify(state)));
  assert.deepEqual([back.days[k].resetBy, back.days[k].resetKindBy], [{ es: 13 * 60000 }, { es: 2 * 60000 }]);
  const room = new Session({ course: es, cs: state.courses.es, minutes: 10, now: NOW, newToday: newToday('es', NOW), me: {} }).newRoom;
  const clean = new Session({ course: es, cs: blank(es, NOW), minutes: 10, now: NOW, newToday: 0, me: {} }).newRoom;
  assert.equal(room, clean);
  // removed: the same
  state.days[k].newBy.de = 2; state.days[k].doneBy = { de: 1 };
  assert.ok(CP.removeCourse(state, 'de', NOW));
  assert.deepEqual([state.days[k].newBy, state.days[k].doneBy], [undefined, undefined]);
  state.courses.de = learner(COURSES.de, 0, NOW);
  assert.equal(todayMs(NOW, 'de'), 0, 'added back the same day: a fresh day');
});

test('reset (CODE-m2): the paces of a course started again are measured on its own answers, not the old minutes', () => {
  fresh();
  state.courses.es = learner(es, 4);
  // the reviewer's probe: a week of 10 minutes and 40 answers a day, 2 of the minutes listening
  for (let i = 1; i <= 6; i++) {
    addTime(8 * 60000, 'es', NOW - i * DAY);
    addTime(2 * 60000, 'es', NOW - i * DAY, 'listen');
    for (let n = 0; n < 40; n++) state.log.push([NOW - i * DAY + n, 'es', 'es01:hola|p', 'speak', 3, 1]);
  }
  assert.deepEqual([pace('es', NOW), itemPace('es', NOW)], [4, 5]);
  CP.resetCourse(state, 'es', NOW);
  assert.deepEqual([pace('es', NOW, 3), itemPace('es', NOW)], [3, ITEM_PACE], 'nothing of the fresh course measured yet: the fallbacks');
  // its sessions: the same 10 minutes and 40 answers a day — the same paces, not the floor of 2 (the item pace
  // once 10 minutes on items are measured: 8 a day here)
  const session = (t) => {
    addTime(8 * 60000, 'es', t);
    addTime(2 * 60000, 'es', t, 'listen');
    for (let n = 0; n < 40; n++) state.log.push([t + n, 'es', 'es01:hola|p', 'speak', 3, 1]);
  };
  session(NOW + 60000);
  assert.deepEqual([pace('es', NOW + 3600000), itemPace('es', NOW + 3600000)], [4, ITEM_PACE]);
  session(NOW + DAY);
  assert.deepEqual([pace('es', NOW + DAY + 3600000), itemPace('es', NOW + DAY + 3600000)], [4, 5], 'the next day');
});
