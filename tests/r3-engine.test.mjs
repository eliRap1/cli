// Round 3, package D (engine): the open done-when misses of the daily plan — scene turns in weeks 5–8, sound-contrast
// rounds, the gap between quick-fire rounds, and the Russian reviews left at the end of a session (fix plan R3-D).
// The full measurements (seeds 3/5/7 at 10 and 15 minutes, and seeds 1–12) are in the package's report; here are the
// rules, and the small simulations a unit test can afford.   node --test tests/r3-engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Session, cid, unitOrder, promptOf, dueCards, replyLate, behindOn, nextReply, PACKAGE_SHARE, LATE_PRIORITY, REPLY_PRIORITY,
  REPLY_WAITED_PRIORITY, REPLY_EVERY, STORY_MS, BEHIND_MINUTES, parseCid,
} from '../js/engine.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { DAY, dayStart, dayKey } from '../js/srs.js';
import { slots, registerSlot } from '../js/registry.js';
import { ratePseudo } from '../js/pseudo.js';
import * as L from '../js/listen.js';
import * as F from '../js/fluency.js';
import * as S from '../js/scenes.js';
import * as SND from '../js/sounds.js';
import { registerNumbers } from '../js/numdrill.js';

// Every package the app registers at start (as js/app.js does), so the plans below are the app's own.
L.registerListening();
S.registerScenes();
SND.registerSounds();
F.registerFluency();
registerNumbers();

const NOW = new Date('2026-03-10T09:00:00').getTime();
const es = COURSES.es, fr = COURSES.fr, ru = COURSES.ru;
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const priority = (name) => slots().find((x) => x.name === name)?.priority;
const slotSteps = (s) => s.queue.filter((st) => st.slot);
const kinds = (s) => s.queue.filter((st) => st.slot || st.kind === 'reply').map((st) => st.kind);

// A learner who has met every item of the first n units (teaching order) a month ago, with solid cards due in
// nine days, the stories of those units heard (their re-listens due as given) and a message answered `replied`.
function learnerOf(course, n, { relisten = () => NOW + 30 * DAY, replied = NOW - DAY } = {}) {
  const cs = { started: NOW - 90 * DAY, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  let i = 0;
  for (const u of unitOrder(course, cs).slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    if (u.story) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
    for (const it of u.items) {
      cs.intro[it.id] = NOW - (40 - (i++ % 25)) * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: 30, d: 5, due: NOW + 9 * DAY, last: NOW - 9 * DAY, reps: 4, lapses: 0 };
    }
  }
  L.syncCards(course, cs);
  for (const src of L.unreadTexts(course, cs)) L.finishText(course, cs, src.id, { correct: 2, total: 2 }, NOW - 6 * DAY, () => 0);
  for (const [id, c] of Object.entries(cs.ext.listen.cards)) Object.assign(c, { due: relisten(id), reps: 1, s: 5, last: NOW - 6 * DAY });
  cs.ext.reply = { cards: {}, last: replied };
  return cs;
}
const plan = (course, cs, opts = {}) => new Session({ course, cs, minutes: 10, now: NOW, rng: rngFrom(3), me: {}, recentAccuracy: 0.9, ...opts });

// A small daily simulation (85% right, 12 s an exercise), the app's packages registered: what each day planned and
// what was wanted before it was built (a scene: S.sceneForToday). As in R/measure/full-sim2.mjs, shorter.
// Each day also keeps the unit reviews due once the plan was built (after the credited ones: dueUnits — at most
// the load Session.build plans against), the new unit items it planned (planNew), the session's capacity in
// exercises, and the items still to meet (left).
function simulate(course, days, { minutes = 10, seed = 3 } = {}) {
  const rng = rngFrom(seed);
  let now = new Date('2026-03-01T08:00:00').getTime();
  const cs = { started: now, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, ext: {}, stories: {}, xp: 0 };
  const out = [], answers = [];
  for (let d = 1; d <= days; d++) {
    const wanted = !!S.sceneForToday(course, cs, now);
    // (the session screen's pace, as js/store.js measures it: answers of the last seven days a minute practised)
    const since = dayStart(now) - 6 * DAY, n7 = answers.filter((t) => t >= since).length, ms7 = out.filter((x) => x.start >= since).reduce((a, x) => a + x.ms, 0);
    const pace = n7 < 30 || ms7 < 600000 ? 5 : Math.min(6, Math.max(2, n7 / (ms7 / 60000)));
    const s = new Session({ course, cs, minutes, now, rng, pace, recentAccuracy: 0.85, me: {}, tog: { audio: true, mic: true }, onLog: () => answers.push(now) });
    const day = { d, start: now, ms: 0, wanted, planned: kinds(s), cap: slotSteps(s).reduce((a, st) => a + st.ms, 0) + s.queue.filter((st) => st.kind === 'reply').reduce((a, st) => a + st.ms, 0) + (s.queue.some((st) => st.kind === 'story') ? STORY_MS : 0), stretch: slotSteps(s).some((st) => st.stretch), done: [], new: 0, dueEnd: 0 };
    Object.assign(day, {
      dueUnits: dueCards(course, cs, now, {}).filter(({ id }) => course.byId[parseCid(id).itemId]?.lane !== 'words').length,
      planNew: s.queue.filter((st) => st.kind === 'intro' && st.item.lane !== 'words').length,
      capacity: Math.round(minutes * pace),
      left: course.items.filter((it) => it.lane !== 'words' && !(it.id in cs.intro)).length,
    });
    let elapsed = 0, step, n = 0, after = false;
    while (n++ < 400 && (elapsed < minutes * 60000 || after)) {
      step = s.next({ allowNew: after || minutes * 60000 - elapsed > 90000, now }) || (s.extend(now) ? s.next({ now }) : null);
      if (!step) break;
      after = step.kind === 'pattern';
      let ms = 12000;
      if (step.kind === 'pattern') { s.finishPattern(step, now); ms = 25000; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); ms = 10000; day.new++; }
      else if (step.kind === 'contrast') { s.finishContrast(step, {}, now); ms = 10000; }
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); ms = 120000; }
      else if (step.kind === 'listen') { L.finishListen(course, cs, step.id, { correct: 2, total: 2 }, now, rng); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'text') { L.finishText(course, cs, step.id, { correct: 2, total: 2 }, now, rng); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'scene') { const sc = S.sceneById(course, step.id); let st = S.startScene(sc, { rng }); let t = 0; while (!st.done && t++ < 20) st = st.phase === 'model' ? S.modelSaid(sc, st, { group: 0 }) : S.answerScene(sc, st, rng() < 0.85 ? { ok: true, group: 0, heard: 'x' } : { ok: false, heard: 'x' }); S.finishScene(cs, sc, st, now, { rng }); s.finishStep(step, {}); ms = Math.max(step.ms, t * 15000); }
      else if (step.kind === 'pairs') { SND.finishPairs(cs, step.id, { n: step.n, ok: Math.round(step.n * 0.8) }, now); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'quick') { F.logQuick(cs, F.quickSummary([{ ok: true, ms: 2000 }]), now); s.finishStep(step, {}); ms = F.QUICK_MS; }
      else if (step.kind === 'retell') { F.logRetell(cs, { id: step.id, rounds: [], self: 2 }, now); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'reply') { s.finishReply(step, { rating: 3 }, now); ms = step.ms; }
      else if (step.kind === 'ex') { const ok = rng() < 0.85; s.answer(step, { correct: ok, rating: ok ? 3 : 1 }, now); }
      else { s.finishStep(step, {}); ms = step.ms || 30000; }
      day.done.push(step.kind);
      elapsed += ms;
      now += ms;
    }
    day.ms = elapsed;
    day.dueEnd = dueCards(course, cs, now, {}).length;
    out.push(day);
    now = dayStart(now) + DAY + 8 * 3600e3;
  }
  return out;
}
const runs = new Map();
const sim = (course, days, opts = {}) => {
  const key = `${course.id}:${days}:${JSON.stringify(opts)}`;
  if (!runs.has(key)) runs.set(key, simulate(course, days, opts));
  return runs.get(key);
};
const gaps = (list) => list.slice(1).map((d, i) => d - list[i]);

// ── 1. Scene turns in weeks 5–8: the order of the packages, the message to answer ──────────────────────────────
test('R3-D 1: the order the packages are asked in — listening, a step that waited, the scene, the sounds round, the message, the week\'s fluency', () => {
  assert.equal(PACKAGE_SHARE, 0.5, 'half the session for the packages, the story and the message');
  // (a message that has waited two days or more: at LATE_PRIORITY, after the steps that waited)
  const order = [priority('listen'), LATE_PRIORITY, priority('scene'), REPLY_WAITED_PRIORITY, priority('sounds'), REPLY_PRIORITY, priority('fluency')];
  assert.deepEqual(order, [...order].sort((a, b) => a - b), order.join(' < '));
  assert.equal(new Set(order).size, order.length);
  assert.equal(F.SLOT_PRIORITY, 28);
  assert.equal(SND.SLOT_PRIORITY, 26);
});

test('R3-D 1: a scene that is due keeps its day; the message to answer waits — and after three days the listening gives way to it', () => {
  // es, eight units: the café scene new, two stories due to be heard again, no quick-fire this week; a message
  // due today, since yesterday, or since three days
  const day = (dueAgo, answeredAgo) => {
    const cs = learnerOf(es, 8, { relisten: (id) => (['es03', 'es05'].includes(id) ? NOW - DAY : NOW + 30 * DAY), replied: NOW - answeredAgo * DAY });
    F.logQuick(cs, F.quickSummary([{ ok: true, ms: 2000 }]), NOW - 2 * DAY);
    F.logRetell(cs, { id: 'es01', rounds: [], self: 2 }, NOW - 2 * DAY);
    const unit = es.units.find((u) => u.reply && cs.stories[u.id]);
    nextReply(es, cs, NOW); // (the units' message cards, made as their stories were heard)
    for (const c of Object.values(cs.ext.reply.cards)) c.due = NOW + 30 * DAY;
    ratePseudo(cs, 'reply', unit.id, 3, NOW - 9 * DAY, { minDays: 1, maxDays: 1 });
    cs.ext.reply.cards[unit.id].due = dayStart(NOW) - dueAgo * DAY + 3600e3;
    assert.ok(S.sceneForToday(es, cs, NOW), 'a scene is due');
    assert.ok(nextReply(es, cs, NOW), 'and a message');
    return cs;
  };
  const today = day(0, 4), oneDay = day(1, 4), twoDays = day(2, 5), threeDays = day(3, 6);
  const waited = (cs) => [0, 1, 2].map((k) => replyLate(es, cs, NOW - k * DAY));
  assert.deepEqual([today, oneDay, twoDays, threeDays].map(waited), [[false, false, false], [true, false, false], [true, true, false], [true, true, true]]);
  const shared = PACKAGE_SHARE * 10 * 60000;
  const used = (s) => s.queue.reduce((a, st) => a + (st.slot || st.kind === 'reply' ? st.ms : 0), 0);
  const listens = (k) => k.filter((x) => x === 'listen' || x === 'text').length;
  // due today, or since yesterday: the scene and the two re-listens keep their places; the message waits
  for (const cs of [today, oneDay]) {
    const s = plan(es, cs);
    const k = kinds(s);
    assert.ok(k.includes('scene') && listens(k) >= 2, k.join(', '));
    assert.ok(!k.includes('reply') || used(s) <= shared + 1, k.join(', '));
  }
  // waiting for two days or three: right after the first re-listen (after three it may take a re-listen's place) — the
  // scene still comes, the second re-listen gives its place
  for (const cs of [twoDays, threeDays]) {
    const s = plan(es, cs);
    const k = kinds(s);
    assert.ok(k.includes('reply') && k.includes('scene') && listens(k) >= 1, k.join(', '));
    assert.ok(used(s) <= shared + 1, `${used(s) / 1000} s of ${shared / 1000} s`);
  }
  // answered: the next one REPLY_EVERY days on, as before
  assert.equal(REPLY_EVERY, 3);
});

test('R3-D 1: a scene due in weeks 5–8 is planned that day — or the next, after a quick-fire or retelling that had already waited (simulated, es and fr, ten minutes)', () => {
  // before R3-D a due scene waited for the message to answer, the week's fluency and two re-listens, day after day
  // (R/measure/full-sim2.mjs, es seed 7: wanted on days 49, 50 and 51, done on 52; about half the days a scene was
  // wanted in weeks 5–8 had no room for it; in this simulation, fr: planned on 4 of the 11 days it was wanted)
  for (const course of [es, fr]) {
    const all = sim(course, 57);
    const days = all.filter((x) => x.d >= 29 && x.d <= 56);
    const wanted = days.filter((x) => x.wanted);
    assert.ok(wanted.length >= 3, `${course.id}: scenes wanted on ${wanted.length} days`);
    const missed = wanted.filter((x) => !x.planned.includes('scene'));
    for (const x of missed) {
      assert.ok(x.planned.some((k) => k === 'quick' || k === 'retell'), `${course.id} day ${x.d}: only a fluency step that waited takes a scene's day (${x.planned.join(',')})`);
      // (the next day — or the one after, when a second fluency step that had waited took that day too: fr days 48–50
      // in this simulation, a retelling and then the week's quick-fire)
      const soon = [all[x.d], all[x.d + 1]].filter(Boolean);
      assert.ok(soon.some((y) => y.planned.includes('scene')) || x.d >= 55, `${course.id} day ${x.d}: the scene within two days (${soon.map((y) => y.planned.join(',')).join(' | ')})`);
    }
    assert.ok(missed.length <= wanted.length / 3, `${course.id}: ${missed.length} of ${wanted.length} scene days moved`);
    // (and within the shared room every day, but for a stretched step)
    for (const x of days) assert.ok(x.stretch || x.cap <= PACKAGE_SHARE * 10 * 60000 + 1, `${course.id} day ${x.d}: ${Math.round(x.cap / 1000)} s`);
  }
});

// ── 2. Sound-contrast rounds: every other day, a round left out made up the next day ───────────────────────────
test('R3-D 2: roundToday — every other day; the day after a round that came a day late; never twice a day', () => {
  const es5 = learnerOf(es, 5);
  const at = (...ago) => {
    const cs = structuredClone(es5);
    cs.ext.sounds = { stress: { days: ago.sort((a, b) => b - a).map((k) => ({ d: dayKey(NOW - k * DAY), n: 20, ok: 16 })) } };
    return SND.roundToday(es, cs, NOW);
  };
  assert.equal(at(), true, 'never practised');
  assert.equal(at(0), false, 'one today');
  assert.equal(at(2), true, 'two days ago');
  assert.equal(at(1), false, 'yesterday, on time (the one before two days earlier)');
  assert.equal(at(1, 3), false);
  assert.equal(at(1, 4), true, 'yesterday\'s came a day late: today keeps the rhythm');
  assert.equal(at(1, 9), true, 'after days away');
  assert.equal(at(0, 4), false, 'still one a day');
  // the daily slot follows it
  const cs = structuredClone(es5);
  cs.ext.sounds = { stress: { days: [{ d: dayKey(NOW - 4 * DAY), n: 20, ok: 16 }, { d: dayKey(NOW - DAY), n: 20, ok: 16 }] } };
  const step = SND.provideSounds({ course: es, cs, now: NOW, budgetMs: 120000, steps: [], voices: null });
  assert.ok(step && step.kind === 'pairs', 'a round the day after a late one');
});

test('R3-D 2: sound rounds keep their rhythm in the crowded first two months (simulated, es and fr, ten minutes)', () => {
  // every other day from day 2 is 30 rounds in 60 days; before R3-D a full day pushed each later round back (this
  // simulation, seed 3: es 26, fr 22; after: 30 and 30) — the package's year measurements are in its report
  for (const course of [es, fr]) {
    const days = sim(course, 60);
    const rounds = days.filter((x) => x.done.includes('pairs')).map((x) => x.d);
    assert.ok(rounds.length >= 28, `${course.id}: ${rounds.length} rounds on days ${rounds.join(' ')}`);
    assert.ok(Math.max(...gaps(rounds)) <= 4, `${course.id}: gaps ${gaps(rounds).join(' ')}`);
    // never two days running but to make up a round that came late
    for (let i = 2; i < rounds.length; i++) if (rounds[i] - rounds[i - 1] === 1) assert.ok(rounds[i - 1] - rounds[i - 2] > 2, `${course.id}: ${rounds[i - 2]}, ${rounds[i - 1]}, ${rounds[i]}`);
  }
});

// ── 3. Quick-fire: a day late at most ──────────────────────────────────────────────────────────────────────────
test('R3-D 3: the fluency slot says when its step has waited; quick-fire first once it has, the retelling on a tie', () => {
  const cs = learnerOf(es, 12);
  const ctx = (over = {}) => ({ course: es, cs, now: NOW, mode: 'daily', minutes: 10, budgetMs: 210000, steps: [{ kind: 'listen', id: 'es03' }], ...over });
  assert.equal(F.provideFluency.waited(ctx()), true, 'never done: ready since its first day');
  F.logQuick(cs, F.quickSummary([{ ok: true, ms: 2000 }]), NOW - 7 * DAY);
  F.logRetell(cs, { id: 'es03', rounds: [], self: 2 }, NOW - 3 * DAY);
  assert.equal(F.quickReady(cs, NOW), true);
  assert.equal(F.provideFluency.waited(ctx()), false, 'quick-fire ready today only');
  assert.equal(F.provideFluency.waited(ctx({ now: NOW + DAY })), true, 'the day after, it has waited');
  assert.equal(F.provideFluency.waited(ctx({ mode: 'listen' })), false);
  assert.equal(F.provideFluency.waited(ctx({ catchUp: true })), false);
  assert.equal(F.provideFluency.waited({ ...ctx(), course: ru, cs: learnerOf(ru, 4) }), false, 'not in the reading course');
  // both ready: quick-fire waiting since yesterday goes first, the retelling the day after
  const both = learnerOf(es, 12);
  F.logQuick(both, F.quickSummary([{ ok: true, ms: 2000 }]), NOW - 8 * DAY);
  F.logRetell(both, { id: 'es03', rounds: [], self: 2 }, NOW - 9 * DAY);
  Object.keys(both.intro).forEach((id, i) => { both.intro[id] = NOW - (30 - (i % 20)) * DAY; });
  for (const c of Object.values(both.cards)) c.last = NOW - 9 * DAY;
  assert.equal(F.provideFluency({ ...ctx(), cs: both })?.kind, 'quick', 'quick-fire, a day late, before a retelling two days late');
  // a tie (both a week after "Not now"): the retelling, as before
  const tie = learnerOf(es, 12);
  Object.keys(tie.intro).forEach((id, i) => { tie.intro[id] = NOW - (30 - (i % 20)) * DAY; });
  F.noteSkip(tie, NOW - 7 * DAY);
  assert.equal(F.provideFluency({ ...ctx(), cs: tie })?.kind, 'retell');
});

test('R3-D 3: quick-fire is never more than eight days apart (simulated, es, fr and de, 150 days, ten minutes)', () => {
  for (const course of [es, fr, COURSES.de]) {
    const days = sim(course, 150, { seed: 5 });
    const quick = days.filter((x) => x.done.includes('quick')).map((x) => x.d);
    assert.ok(quick.length >= 15, `${course.id}: quick-fire on ${quick.length} days`);
    assert.ok(Math.max(...gaps(quick)) <= 8, `${course.id}: gaps ${gaps(quick).join(' ')}`);
  }
});

// ── 4. The Russian reading course: nothing new on a day already full of reviews ──────────────────────────────────
test('R3-D 4: the literacy course takes nothing new on a day whose reviews fill the session; other courses still one; a five-minute session still one', () => {
  assert.equal(BEHIND_MINUTES, 10);
  assert.equal(behindOn(ru, 30, 25, 10), true);
  assert.equal(behindOn(ru, 20, 25, 10), false);
  assert.equal(behindOn(ru, 80, 75, 15), true);
  assert.equal(behindOn(es, 30, 25, 10), false, 'one new item a day keeps the other courses moving');
  // (in five minutes the Russian reviews fill the session most days from the third month: the rule would stop the
  // course on a third of them — R3-D review, simulated seeds 3/5/7: 1.09 → 0.72 new items a day in months 3–12)
  assert.equal(behindOn(ru, 30, 25, 5), false, 'a five-minute session keeps its one new item a day');
  const full = (course) => {
    const cs = learnerOf(course, 6);
    for (const c of Object.values(cs.cards)) c.due = NOW - DAY;
    return cs;
  };
  const intros = (course, cs, minutes = 10) => plan(course, cs, { pace: 3, minutes }).queue.filter((st) => st.kind === 'intro').length;
  const r = full(ru), e = full(es);
  assert.ok(Object.keys(r.cards).length > 10 * 3, 'more reviews due than ten minutes hold');
  assert.equal(intros(ru, r), 0, 'Russian: no new letter or word');
  assert.equal(intros(ru, r, 15), 0, 'nor in fifteen minutes');
  assert.ok(intros(ru, r, 5) >= 1, 'in five minutes, one all the same');
  assert.ok(intros(es, e) >= 1, 'Spanish: one new item all the same');
  // with room for the reviews, Russian has its new items again
  const calm = learnerOf(ru, 6);
  assert.ok(intros(ru, calm) >= 1);
});

test('R3-D 4: the Russian reviews left at the end of a session in months 7–12: two at most, every item met — nothing new on the days the reviews fill the session (simulated, a year)', () => {
  const days = sim(ru, 365, { seed: 3 });
  // the rule at work: from the third month, while items are left, a day whose reviews (due once the plan was built)
  // fill the session plans no new item — on many days (in this simulation, seeds 3/5/7: 98/85/113 such days; without
  // the rule each of them had one)
  const full = days.filter((x) => x.d > 60 && x.left > 0 && x.dueUnits >= x.capacity);
  assert.ok(full.length >= 30, `${full.length} days full of reviews`);
  const fresh = full.filter((x) => x.planNew > 0);
  assert.equal(fresh.length, 0, `new items planned on days ${fresh.map((x) => x.d).join(' ')}`);
  // a guard on the outcome, which this one seed cannot tell from the rule's absence (it gives 1.72 without it, 1.90
  // with; seeds 5 and 7 give 3.05 and 2.45 without, 1.97 and 2.38 with): the full measurement over seeds 3/5/7 is
  // 2.27 without → 1.67 with (R/measure/full-sim2.mjs, the package's report)
  // (measured over three seeds, since one cannot tell: with new items in groups of three, seeds 3/5/7 give
  // 2.15/1.78/1.71 — a mean of 1.88, where the same three gave 2.08 before)
  const lateMean = (list) => { const late = list.filter((x) => x.d > 180); return late.reduce((a, x) => a + x.dueEnd, 0) / late.length; };
  const means = [lateMean(days), lateMean(sim(ru, 365, { seed: 5 })), lateMean(sim(ru, 365, { seed: 7 }))];
  const mean = means.reduce((a, b) => a + b, 0) / means.length;
  assert.ok(mean <= 2, `${mean.toFixed(2)} reviews left a day (${means.map((m) => m.toFixed(2)).join(' ')})`);
  const met = days.reduce((a, x) => a + x.new, 0);
  assert.equal(met, ru.items.length, 'every item met in the year');
});

test('R3-D 4: a five-minute Russian learner keeps a new item a day, the reviews filling the session or not (simulated, four months)', () => {
  // (with the rule in five minutes, this simulation, seeds 3/5/7: no new item on 24/22/37 of days 61–200 and
  // 240/246/235 items met by day 200; without it on none, and 346/340/342)
  const days = sim(ru, 120, { minutes: 5 });
  const m3 = days.filter((x) => x.d > 60 && x.left > 0);
  assert.ok(m3.length >= 50);
  assert.ok(m3.filter((x) => x.dueUnits >= x.capacity).length >= 30, 'the reviews fill the five minutes on most days');
  const none = m3.filter((x) => x.planNew === 0);
  assert.equal(none.length, 0, `no new item on days ${none.map((x) => x.d).join(' ')}`);
});

// ── A hand-off from R3-B (js/engine.js is this package's file): a line's hm is a man's prompt ──────────────────
test('R3-B hand-off: a line a woman says is prompted to a man with its hm; to a woman and to no gender as written', () => {
  const line = { he: 'כן, אני צמאה!', hm: 'כן, אני צמא!', en: 'Yes, I\'m thirsty!', x: true };
  assert.equal(promptOf(line, 'he', { gender: 'm' }), line.hm);
  assert.equal(promptOf(line, 'he', { gender: 'f' }), line.he);
  assert.equal(promptOf(line, 'he', {}), line.he);
  assert.equal(promptOf(line, 'en', { gender: 'm' }), line.en);
  assert.equal(promptOf({ ...line, hf: 'כן, אני צמאה!!' }, 'he', { gender: 'f' }), 'כן, אני צמאה!!');
});

// (last: the slots it registers stay registered)
test('R3-D 1: a provider is asked once, in priority order — or right after the listening when its step has waited (provide.waited)', () => {
  const asked = [];
  let live = false;
  const early = (ctx) => (live ? (asked.push(['early', ctx.budgetMs]), null) : null);
  const late = (ctx) => (live ? (asked.push(['late', ctx.budgetMs]), { kind: 't-late', ms: 1000 }) : null);
  late.waited = () => live;
  registerSlot('t-r3-early', { priority: 21, provide: early });
  registerSlot('t-r3-late', { priority: 90, provide: late });
  live = true;
  let s;
  try { s = plan(es, learnerOf(es, 4)); } finally { live = false; }
  assert.deepEqual(asked.map((x) => x[0]), ['late', 'early'], 'asked once each; the one that waited first');
  assert.ok(s.queue.some((st) => st.kind === 't-late' && st.slot === 't-r3-late'));
  // a `waited` that throws, or says anything but true, leaves the slot in its place
  late.waited = () => { throw new Error('x'); };
  asked.length = 0;
  live = true;
  try { plan(es, learnerOf(es, 4)); } finally { live = false; }
  assert.deepEqual(asked.map((x) => x[0]), ['early', 'late']);
});
