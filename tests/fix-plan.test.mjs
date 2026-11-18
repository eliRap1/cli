// Fix plan after review round 2, package PKG-2: the session plan, new items, the packages' time, listening and
// conversation lines. Each test names the finding it guards (MEAS-1, DF-2, MEAS-3/4, CODE-3, KNOWN #3/#4, IP-2,
// ES-m2/DF-m2/IP-m4); the simulations that measured them are in the plan's §0.   node --test tests/fix-plan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  Session, cid, parseCid, creditable, activeCard, answerable, isAsked, markKnown, applyPlacement, nextReply, completeStory,
  syncTransfer, unitOrder, SOLID, LINE_DONE, LINES_A_DAY, PACKAGE_SHARE, LITERACY_SHARE, STORY_MS, ONE_STEP_ROOM_MS, PLACED_REPLY_DAYS,
  STRETCH, REPLY_EVERY,
} from '../js/engine.js';
import { ratePseudo } from '../js/pseudo.js';
import { COURSES, buildCourse, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { DAY, dayStart } from '../js/srs.js';
import { slots } from '../js/registry.js';
import * as L from '../js/listen.js';
import * as F from '../js/fluency.js';
import * as S from '../js/scenes.js';
import * as SND from '../js/sounds.js';
import { registerNumbers } from '../js/numdrill.js';
import { courseKeys, keyProblems, mergeKeys, keyText } from '../tools/validate.mjs';
import esRaw from '../data/es.js';

// Every package the app registers at start (as js/app.js does), so the plans below are the app's own.
L.registerListening();
S.registerScenes();
SND.registerSounds();
F.registerFluency();
registerNumbers();

const NOW = new Date('2026-03-10T09:00:00').getTime();
const es = COURSES.es, ru = COURSES.ru;
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const blank = (course) => ({ started: NOW - 90 * DAY, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
const ME = {};
// A learner who has met every item of the first n units (teaching order), on different days, with solid cards
// due in nine days.
function learnerOf(course, n, { solid = 30, due = NOW + 9 * DAY } = {}) {
  const cs = blank(course);
  let i = 0;
  for (const u of unitOrder(course, cs).slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - (40 - (i++ % 25)) * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: solid, d: 5, due, last: NOW - 9 * DAY, reps: 4, lapses: 0 };
    }
  }
  return cs;
}
// …who has also heard the stories of those units (listen cards due as given, rated once) and answered a message
// yesterday (so none takes today's room unless a test wants one).
function listener(course, n, { due = (id) => NOW + 30 * DAY, texts = true } = {}) {
  const cs = learnerOf(course, n);
  for (const u of unitOrder(course, cs).slice(0, n)) if (u.story) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  L.syncCards(course, cs);
  if (texts) for (const src of L.unreadTexts(course, cs)) L.finishText(course, cs, src.id, { correct: 2, total: 2 }, NOW - 6 * DAY, () => 0);
  for (const [id, c] of Object.entries(cs.ext.listen.cards)) Object.assign(c, { due: due(id), reps: 1, s: 5, last: NOW - 6 * DAY });
  cs.ext.reply = { cards: {}, last: NOW - DAY };
  return cs;
}
const plan = (course, cs, opts = {}) => new Session({ course, cs, minutes: 10, now: NOW, rng: rngFrom(3), me: ME, recentAccuracy: 0.9, ...opts });
const slotSteps = (s) => s.queue.filter((st) => st.slot);
// What the packages, the day's story and the message to answer take of the plan (the shared cap counts the story
// as STORY_MS and the message as its own ms).
const packageMs = (s) => s.queue.reduce((a, st) => a + (st.slot ? st.ms : st.kind === 'story' ? STORY_MS : st.kind === 'reply' ? st.ms : 0), 0);

// ── 1. Implied credit for statements with rejoinders (MEAS-1) ────────────────
test('MEAS-1: a statement with a rejoinder is credited like any solid card; a question the learner can answer is not', () => {
  const cs = learnerOf(es, 3);
  const statement = es.byId['es02:me_llamo'], question = es.byId['es02:como_te_llamas'];
  assert.ok(answerable(es, cs, statement) && !isAsked(statement), '"Me llamo Dani." has rejoinders the learner knows ("Mucho gusto.")');
  assert.ok(answerable(es, cs, question) && isAsked(question));
  for (const it of [statement, question]) cs.cards[cid(it.id, 'comp')].due = NOW - DAY;
  assert.equal(creditable(es, cs, cid(statement.id, 'comp'), NOW, ME), true, 'credited: 327 of the 525 Spanish items with replies are statements');
  assert.equal(creditable(es, cs, cid(question.id, 'comp'), NOW, ME), false, 'hearing it and answering is its review');
  // a production card not solid yet: no credit for either
  cs.cards[cid(statement.id, 'prod')].s = SOLID - 1;
  assert.equal(creditable(es, cs, cid(statement.id, 'comp'), NOW, ME), false);
});

test('MEAS-1: every second credit of a statement with rejoinders is kept as a heard answer (answer-it), with the sound on', () => {
  const make = (reps) => {
    const cs = learnerOf(es, 3);
    cs.profile.listen = 2; // (listening marked strong: the every-third listening check is off, so only this rule keeps)
    cs.cards[cid('es02:me_llamo', 'comp')] = { s: 30, d: 5, due: NOW - DAY, last: NOW - 30 * DAY, reps, lapses: 0 };
    return cs;
  };
  const id = cid('es02:me_llamo', 'comp');
  const kept = plan(es, make(4));
  const step = kept.queue.find((st) => st.cid === id);
  assert.ok(step, 'reps 4: kept, asked');
  assert.equal(step.check, 'listen');
  assert.equal(kept.pick({ ...step }).ex, 'answer-it', 'as a heard sentence to answer ("Mucho gusto.")');
  assert.equal(kept.stats.kept >= 1, true);
  const credited = plan(es, make(5));
  assert.ok(!credited.queue.some((st) => st.cid === id), 'reps 5: credited');
  assert.ok(credited.cs.cards[id].due > NOW && credited.cs.cards[id].reps === 6);
  // with the sound off it cannot be heard: credited
  const silent = plan(es, make(4), { tog: { audio: false, mic: true } });
  assert.ok(!silent.queue.some((st) => st.cid === id));
});

test('MEAS-1: a conversation line said right for a month is retired, as drills are', () => {
  const cs = learnerOf(es, 3);
  const line = es.transfer.find((t) => t.unit === 'es02');
  cs.intro[line.id] = NOW - 60 * DAY;
  const id = cid(line.id, 'prod');
  cs.cards[id] = { s: LINE_DONE - 1, d: 5, due: NOW - DAY, last: NOW - 30 * DAY, reps: 5, lapses: 0 };
  assert.equal(activeCard(es, cs, id, ME), true);
  cs.cards[id].s = LINE_DONE;
  assert.equal(activeCard(es, cs, id, ME), false, 'kept, no longer asked: the unit\'s own items keep its words practised');
  assert.equal(LINE_DONE, 30);
});

// ── 2. One cap for all packages (DF-2) ───────────────────────────────────────
// (R3-D: half the session, from 45% — at 45% the scenes, the sounds rounds and the week's fluency did not all fit
// in the second month: tests/r3-engine.test.mjs)
test('DF-2: the packages, the day\'s story and the message to answer stay within half of the session (65% in the literacy course)', () => {
  assert.equal(PACKAGE_SHARE, 0.5);
  assert.equal(LITERACY_SHARE, 0.65);
  const check = (course, cs, minutes, label) => {
    const s = plan(course, cs, { minutes });
    const room = (course.script ? LITERACY_SHARE : PACKAGE_SHARE) * minutes * 60000;
    const stretched = slotSteps(s).filter((st) => st.stretch);
    const over = stretched.length ? Math.max(...stretched.map((st) => st.ms)) * (1 - 1 / 1.4) : 0;
    assert.ok(packageMs(s) <= room + over + 1, `${label}, ${minutes} min: ${Math.round(packageMs(s) / 1000)} s of ${room / 1000} s`);
    return s;
  };
  // a full week of package work waiting: re-listens due, a text open, a scene, quick-fire, sounds, a message
  for (const minutes of [5, 10, 15, 20]) {
    const busy = listener(es, 14, { due: () => NOW - DAY, texts: false });
    busy.ext.reply = undefined;
    const s = check(es, busy, minutes, 'es, everything due');
    if (minutes >= 10) assert.ok(slotSteps(s).length >= 2, `${minutes} min: package steps besides the message`);
  }
  // a day with a new story and a message (es09 learned, its story waiting): little or no room is left
  const storyDay = listener(es, 9, { due: () => NOW - DAY });
  delete storyDay.stories[unitOrder(es, storyDay)[8].id];
  storyDay.ext.reply = undefined;
  const sd = check(es, storyDay, 10, 'es, story day');
  assert.ok(sd.queue.some((st) => st.kind === 'story'));
  // the literacy course reads more
  const reader = listener(ru, 20, { due: () => NOW - DAY, texts: false });
  check(ru, reader, 10, 'ru');
  // before the fix the packages planned 8–10 of 10 minutes from week 3 (R/learner-de-fr/plan-probe.mjs)
  const de = listener(COURSES.de, 12, { due: () => NOW - DAY, texts: false });
  de.ext.reply = undefined;
  check(COURSES.de, de, 10, 'de');
});

test('DF-2: the week\'s quick-fire is planned even on a day with two re-listens due (the fluency slot is not crowded out)', () => {
  const cs = listener(es, 12, { due: (id) => (['es03', 'es05'].includes(id) ? NOW - DAY : NOW + 30 * DAY) });
  assert.ok(F.quickReady(cs, NOW));
  const s = plan(es, cs);
  const kinds = slotSteps(s).map((st) => st.kind);
  assert.ok(kinds.includes('quick') || kinds.includes('retell'), `a fluency step: ${kinds.join(', ')}`);
  assert.ok(kinds.filter((k) => k === 'listen' || k === 'text').length >= 1, 'and the listening');
  assert.equal(F.FLUENCY_SLOT.priority, F.SLOT_PRIORITY);
  // (R3-D: asked after the day's scene — but once a round has waited a day, right after the listening:
  // tests/r3-engine.test.mjs)
  assert.ok(F.SLOT_PRIORITY > slots().find((x) => x.name === 'scene').priority, 'after the scene on its first day');
});

test('DF-2: in five minutes (room for one step) the daily listening gives way to a scene or quick-fire, and comes back the next day', () => {
  assert.ok(PACKAGE_SHARE * 5 * 60000 < ONE_STEP_ROOM_MS && PACKAGE_SHARE * 10 * 60000 >= ONE_STEP_ROOM_MS);
  const cs = listener(es, 8, { due: (id) => (id === 'es03' ? NOW - DAY : NOW + 30 * DAY) });
  assert.ok(S.sceneForToday(es, cs, NOW), 'a scene is due');
  const five = plan(es, cs, { minutes: 5 });
  const kinds = slotSteps(five).map((st) => st.kind);
  assert.ok(kinds.includes('scene') || kinds.includes('quick'), `a scene or quick-fire: ${kinds.join(', ')}`);
  assert.ok(!kinds.includes('listen'), 'the re-listen gave way');
  assert.ok(packageMs(five) <= PACKAGE_SHARE * 5 * 60000);
  // ten minutes have room for both
  const ten = plan(es, listener(es, 8, { due: (id) => (id === 'es03' ? NOW - DAY : NOW + 30 * DAY) }));
  const k10 = slotSteps(ten).map((st) => st.kind);
  assert.ok(k10.includes('listen') && k10.some((k) => ['scene', 'quick', 'retell'].includes(k)), k10.join(', '));
  // nothing else waiting: the five-minute listening is there
  const quiet = listener(es, 8, { due: (id) => (id === 'es03' ? NOW - DAY : NOW + 30 * DAY) });
  quiet.ext.scenes = { cards: Object.fromEntries(S.openScenes(es, quiet).map((sc) => [sc.id, { s: 9, d: 5, due: NOW + 9 * DAY, last: NOW, reps: 2, lapses: 0 }])), meta: {}, last: NOW, newAt: NOW };
  F.logQuick(quiet, F.quickSummary([{ ok: true, ms: 2000 }]), NOW - DAY);
  quiet.ext.sounds = undefined;
  const k5 = slotSteps(plan(es, quiet, { minutes: 5 })).map((st) => st.kind);
  assert.ok(k5.includes('listen') || k5.includes('pairs'), k5.join(', '));
});

test('done-when: the week\'s retelling fits beside a later unit\'s long re-listen (over 90 s), stretched; not where a session is too short for one', () => {
  // es41's re-listen runs about 105 s: with 270 s shared (before R3-D) that left less than the retelling's 180 s,
  // and without the stretch the retelling stopped fitting as the course went on (simulated, pt: 15 days between two
  // retellings). With half the session shared the two fit side by side, and the retelling is stretched only where
  // they do not.
  const n = unitOrder(es, blank(es)).findIndex((u) => u.id === 'es41') + 1;
  const cs = listener(es, n, { due: (id) => (id === 'es41' ? NOW - DAY : NOW + 30 * DAY) });
  assert.ok(F.retellReady(cs, NOW) && F.retellOpen(es, cs, L.sourceById(es, 'es41')));
  const s = plan(es, cs);
  const steps = slotSteps(s);
  const listen = steps.find((st) => st.kind === 'listen' && st.id === 'es41');
  assert.ok(listen && listen.ms > 90000, `the re-listen: ${listen && Math.round(listen.ms / 1000)} s`);
  const retell = steps.find((st) => st.kind === 'retell');
  assert.ok(retell, `a retelling: ${steps.map((st) => st.kind).join(', ')}`);
  assert.equal(retell.id, 'es41');
  assert.ok(steps.indexOf(retell) > steps.indexOf(listen), 'right after its re-listen');
  assert.ok(packageMs(s) <= PACKAGE_SHARE * 10 * 60000 + F.RETELL_MS * (1 - 1 / STRETCH) + 1, `${Math.round(packageMs(s) / 1000)} s`);
  // the provider: stretched by up to STRETCH where the Fluency screen says a retelling fits (minMinutes), not below
  const ask = (minutes, budgetMs) => F.provideFluency({ course: es, cs, now: NOW, minutes, steps: [{ kind: 'listen', id: 'es41' }], budgetMs });
  assert.equal(F.minMinutes(F.RETELL_MS), 9);
  assert.equal(ask(10, 200000)?.stretch, false, 'room enough: not marked');
  assert.equal(ask(10, 140000)?.kind, 'retell');
  assert.notEqual(ask(10, 120000)?.kind, 'retell', 'more than STRETCH over: none');
  assert.notEqual(ask(8, 140000)?.kind, 'retell', 'a session too short for a retelling is not stretched');
  const eight = plan(es, listener(es, n, { due: (id) => (id === 'es41' ? NOW - DAY : NOW + 30 * DAY) }), { minutes: 8 });
  assert.ok(!slotSteps(eight).some((st) => st.kind === 'retell'), 'nor in an eight-minute plan');
});

// ── 3. Listening (MEAS-3, MEAS-4, RU-4) ──────────────────────────────────────
test('MEAS-3: a text not heard yet is planned first, before the due re-listens', () => {
  const cs = listener(es, 12, { due: () => NOW - DAY, texts: false });
  for (const c of Object.values(cs.cards).slice(0, 40)) c.due = NOW - DAY; // (a day with reviews: a plan of some length)
  const unread = L.unreadTexts(es, cs);
  assert.ok(unread.length, 'texts are open');
  const picks = L.provideListening({ course: es, cs, now: NOW, mode: 'daily', minutes: 10, steps: [], budgetMs: L.SHARE * 600000 });
  assert.deepEqual([picks[0].kind, picks[0].id], ['text', unread[0].id], 'the first in teaching order, before the due re-listens');
  const s = plan(es, cs);
  const mine = slotSteps(s).filter((st) => st.slot === 'listen');
  assert.equal(mine[0].kind, 'text', 'and first in the session');
  assert.equal(mine.filter((st) => st.kind === 'text').length, 1, 'one a session');
  assert.equal(L.SHARE, 0.3);
});

test('MEAS-4: the listening steps scale with the minutes, and the filler may add more once the plan is done', () => {
  const cs = listener(es, 20, { due: () => NOW - DAY, texts: false });
  const all = (minutes) => L.provideListening({ course: es, cs, now: NOW, mode: 'daily', minutes, steps: [], budgetMs: 1e9 }) || [];
  // (and one spare besides, when those are under a fifth of the session together: planned last, js/engine.js)
  const steps = (minutes) => all(minutes).filter((st) => !st.spare);
  assert.equal(steps(10).length, 2);
  assert.equal(steps(15).length, 3);
  assert.equal(steps(20).length, 4);
  assert.equal(L.stepsFor(5), 2);
  for (const minutes of [10, 15, 20]) {
    const spare = all(minutes).filter((st) => st.spare);
    const short = steps(minutes).reduce((a, st) => a + st.ms, 0) < L.EARLY_UPTO * minutes * 60000;
    assert.equal(spare.length, short ? 1 : 0, `${minutes} min`);
  }
  // a day with a new story: the story takes two steps' place — none besides it in ten minutes, two in twenty
  const story = es.unitById.es05;
  assert.equal(L.provideListening({ course: es, cs, now: NOW, mode: 'daily', minutes: 10, steps: [], budgetMs: 1e9, story }), null);
  assert.equal((L.provideListening({ course: es, cs, now: NOW, mode: 'daily', minutes: 20, steps: [], budgetMs: 1e9, story }) || []).filter((st) => !st.spare).length, 2);
  // the filler: also after the planned listening is done (not while a listening step still waits)
  const fill = L.fillListening({ course: es, cs, now: NOW, steps: [{ kind: 'listen', id: 'es03' }], minutes: 20, session: { queue: [], stats: { elapsed: 15 * 60000 } } });
  const list = Array.isArray(fill) ? fill : [fill];
  assert.ok(list.length >= 1 && list.every((st) => st.id !== 'es03'));
});

test('MEAS-3: a text longer than the day\'s room comes alone, stretched (ru27–36 were never read)', () => {
  const cs = learnerOf(ru, ru.units.length);
  for (const u of ru.units) if (u.story) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  L.syncCards(ru, cs);
  // the longest text open to this reader that a ten-minute day can stretch to (ruL035, 264 s, needs 15 minutes),
  // the others read already
  const tenRoom = L.SHARE * 10 * 60000;
  const open = L.unreadTexts(ru, cs).map((src) => ({ src, ms: L.stepFor(ru, cs, src).ms })).sort((a, b) => b.ms - a.ms);
  assert.ok(open.length >= 5, `${open.length} texts open`);
  const long = open.find((x) => x.ms <= L.LONG_STEP * tenRoom);
  assert.ok(long.ms > tenRoom, `${long.src.id}: ${Math.round(long.ms / 1000)} s, longer than the ${tenRoom / 1000} s a ten-minute day has for it`);
  for (const { src } of open) if (src !== long.src) L.finishText(ru, cs, src.id, { correct: 2, total: 2 }, NOW - 6 * DAY, () => 0);
  for (const c of Object.values(cs.ext.listen.cards)) Object.assign(c, { due: NOW + 30 * DAY, last: NOW - 6 * DAY });
  const room = long.ms / 1.2;
  const picks = L.planListening(ru, cs, NOW, { budgetMs: room });
  assert.deepEqual(picks.map((p) => [p.id, p.stretch]), [[long.src.id, true]], 'alone, marked');
  assert.deepEqual(L.planListening(ru, cs, NOW, { budgetMs: long.ms / 1.5 }).some((p) => p.id === long.src.id), false, 'not when far longer');
  // the engine lets it run over by up to STRETCH when it is the package's only step
  const s = plan(ru, cs);
  assert.ok(slotSteps(s).some((st) => st.id === long.src.id), `${long.src.id} is planned in a real ten-minute session`);
});

test('RU-4: in the literacy course a day with a new unit text still reads from the library', () => {
  const cs = listener(ru, 10, { due: () => NOW - DAY, texts: false });
  const next = unitOrder(ru, cs)[9];
  delete cs.stories[next.id];
  const got = L.provideListening({ course: ru, cs, now: NOW, mode: 'daily', minutes: 10, steps: [], budgetMs: 1e9, story: next });
  assert.ok(got?.length >= 1);
});

// ── 4. Known #3 and IP-2 ─────────────────────────────────────────────────────
test('Known #3 and IP-2: coverage takes "d\'Emma" as a name and the course\'s international words as known', () => {
  const fr = COURSES.fr, it = COURSES.it;
  // a learner who has finished the course: every word known but the names
  const cov = L.coverage(fr, null, "Je parle d'Emma et de l'Italie avec Léa.");
  assert.ok(!cov.unknown.includes('emma') && !cov.unknown.includes('italie'), cov.unknown.join(', '));
  // a beginner who knows nothing: the names are still not counted as unknown, the words are — also a word that
  // takes the sentence's capital after an elision ("D'accord")
  const beginner = blank(fr);
  const unk = L.coverage(fr, beginner, "Je parle d'Emma. D'accord.").unknown;
  assert.ok(!unk.includes('emma'), unk.join(', '));
  assert.ok(unk.includes('parle') && unk.includes('accord'), unk.join(', '));
  // intl: understood without being taught (as the validator counts them)
  assert.ok(it.intl.includes('pizza') && it.intl.includes('taxi'));
  const itBeginner = blank(it);
  assert.deepEqual(L.coverage(it, itBeginner, 'pizza taxi').unknown, []);
  assert.ok(L.coverage(it, itBeginner, 'pizza gelato').unknown.includes('gelato'), 'other words still count');
});

// ── 5. Conversation lines after content changes (CODE-3) ─────────────────────
test('CODE-3: lines of stories finished before an update are introduced, at most two a day, and practised', () => {
  const course = es;
  const rng = rngFrom(3);
  let now = NOW;
  const cs = blank(course);
  // es01–es10 learned a month ago; each story finished then, when its lines were other lines (old ids)
  const ten = unitOrder(course, cs).slice(0, 10);
  for (const u of ten) {
    markKnown(course, cs, u.items, now - 30 * DAY, rng);
    const old = { ...u, transfer: u.transfer.map((t, i) => ({ ...t, id: `${u.id}:~${90 + i}` })) };
    completeStory(course, cs, old, { correct: 3, total: 3 }, now - 29 * DAY);
  }
  const current = ten.flatMap((u) => u.transfer);
  assert.ok(current.length >= 20 && current.every((t) => !cs.intro[t.id]), 'none of the current lines met');
  // the first session introduces them, spread from tomorrow: at most LINES_A_DAY first meetings a day
  const firstDay = new Session({ course, cs, minutes: 10, now, rng, me: ME, recentAccuracy: 0.9 });
  assert.ok(current.every((t) => cs.intro[t.id]), 'all introduced');
  const perDay = new Map();
  for (const t of current) for (const ty of ['prod', 'comp']) {
    const c = cs.cards[cid(t.id, ty)];
    if (!c) continue;
    const d = dayStart(c.due);
    if (ty === 'prod' || !cs.cards[cid(t.id, 'prod')]) perDay.set(d, (perDay.get(d) || 0) + 1);
  }
  assert.ok([...perDay.values()].every((n) => n <= LINES_A_DAY), `per day: ${[...perDay.values()].join(' ')}`);
  assert.ok(Math.min(...perDay.keys()) > dayStart(now), 'from tomorrow');
  assert.equal(syncTransfer(course, cs, now), 0, 'once only');
  assert.ok(firstDay.queue.length > 0);
  // thirty days of sessions: every current line has been practised
  for (let d = 0; d < 30; d++) {
    const s = new Session({ course, cs, minutes: 10, now, rng, me: ME, recentAccuracy: 0.9 });
    let step, n = 0;
    while (n++ < 60 && (step = s.next({ now }) || (s.extend(now) ? s.next({ now }) : null))) {
      if (step.kind === 'pattern') s.finishPattern(step, now);
      else if (step.kind === 'story') s.finishStory(step, { correct: 2, total: 3 }, now);
      else if (step.kind === 'intro') s.finishIntro(step, {}, now);
      else if (step.kind === 'ex') s.answer(step, { correct: true, rating: 3 }, now);
      else if (step.kind === 'reply') s.finishReply(step, { rating: 3 }, now);
      else s.finishStep(step, {});
      now += 12000;
    }
    now = dayStart(now) + DAY + 5 * 3600e3;
  }
  const practised = current.filter((t) => Object.keys(cs.cards).some((id) => parseCid(id).itemId === t.id && cs.cards[id].reps > 0));
  assert.equal(practised.length, current.length, `${practised.length} of ${current.length} practised (13 of 30 were even met before the fix)`);
});

test('CODE-3: a story never finished, or marked heard with no line ever met, releases nothing', () => {
  const cs = learnerOf(es, 5);
  assert.equal(syncTransfer(es, cs, NOW), 0);
  cs.stories.es01 = { ts: NOW - 5 * DAY, ok: 3, n: 3 };
  assert.equal(syncTransfer(es, cs, NOW), 0);
});

// ── 5b. Permanent keys (CODE-3, CODE-m4) ─────────────────────────────────────
test('CODE-m4: validate fails when a key\'s sentence changes, and --write-keys accepts it on purpose', () => {
  // the functions
  const raw = { ...esRaw, units: esRaw.units.slice(0, 3) };
  const built = buildCourse(raw);
  const saved = courseKeys(built);
  assert.ok(Object.keys(saved).length > 20 && Object.keys(saved).some((k) => k.includes(':~')), 'items and conversation lines');
  assert.equal(saved['es01:hola'], keyText('¡Hola!'));
  // a drill's progress is stored under its key too (es02:d:eres_de_aqui: its answer)
  assert.equal(saved['es02:d:eres_de_aqui'], keyText(built.byId['es02:d:eres_de_aqui'].t));
  assert.ok(built.drillItems.every((it) => typeof saved[it.id] === 'string'), 'every drill');
  assert.match(keyProblems(built, { ...saved, 'es02:d:eres_de_aqui': 'eres de alli' }).errs.join(' '), /es02:d:eres_de_aqui/);
  assert.deepEqual(keyProblems(built, saved).errs, []);
  assert.equal(keyText('¿Cómo?'), keyText('Cómo'), 'case and punctuation do not count');
  const changed = { ...saved, 'es01:hola': 'buenas' };
  const k = keyProblems(built, changed);
  assert.equal(k.errs.length, 1);
  assert.match(k.errs[0], /es01:hola/);
  const gone = keyProblems(built, { ...saved, 'es01:zzz': 'zzz' });
  assert.deepEqual(gone.errs, []);
  assert.match(gone.notes.join(' '), /gone/);
  const merged = mergeKeys(changed, saved);
  assert.deepEqual(merged.changed, ['es01:hola']);
  assert.equal(merged.keys['es01:hola'], saved['es01:hola']);
  // the command, in a copy of data/ with its own keys.json (a saved key whose sentence is then changed)
  const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'daber-keys-'));
  try {
    fs.mkdirSync(path.join(tmp, 'data'));
    for (const f of fs.readdirSync(path.join(repo, 'data'))) if (f !== 'keys.json') fs.symlinkSync(path.join(repo, 'data', f), path.join(tmp, 'data', f));
    const run = (...args) => spawnSync(process.execPath, [path.join(repo, 'tools', 'validate.mjs'), 'es', ...args], { cwd: tmp, encoding: 'utf8' });
    const none = run();
    assert.equal(none.status, 0, 'no keys.json yet: the check is skipped');
    const write = run('--write-keys');
    assert.equal(write.status, 0, write.stdout + write.stderr);
    const keys = JSON.parse(fs.readFileSync(path.join(tmp, 'data', 'keys.json'), 'utf8'));
    assert.equal(keys.es['es01:hola'], keyText(es.byId['es01:hola'].t));
    assert.equal(run().status, 0, 'unchanged: OK');
    keys.es['es01:hola'] = 'buenas';
    fs.writeFileSync(path.join(tmp, 'data', 'keys.json'), JSON.stringify(keys));
    const bad = run();
    assert.equal(bad.status, 1, 'a changed sentence under its key fails');
    assert.match(bad.stdout + bad.stderr, /es01:hola/);
    assert.equal(run('--write-keys').status, 0, 'accepted on purpose');
    assert.equal(run().status, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ── 6. Russian placement (KNOWN #4) ──────────────────────────────────────────
test('KNOWN #4: placed past ru15, the placed units\' messages wait PLACED_REPLY_DAYS days instead of coming one after another', () => {
  const cs = blank(ru);
  const units = unitOrder(ru, cs).slice(0, 15);
  applyPlacement(ru, cs, units, NOW, rngFrom(1));
  assert.equal(nextReply(ru, cs, NOW), null, 'day 1: no message of a placed unit');
  assert.equal(nextReply(ru, cs, NOW + 20 * DAY), null);
  const placed = units.filter((u) => u.reply && !u.story);
  assert.ok(placed.length >= 5, `${placed.length} placed units have a message`);
  for (const u of placed) assert.equal(cs.ext.reply.cards[u.id].due, dayStart(NOW) + PLACED_REPLY_DAYS * DAY);
  assert.ok(nextReply(ru, cs, NOW + (PLACED_REPLY_DAYS + 1) * DAY), 'they come back after the long first interval');
  // …as messages known (rated once): each answered well from day 60 (as Session.finishReply rates it) is not asked
  // again within weeks — a new card's first short interval brought ru01–ru06 back 18 days later, one after another
  const seen = [];
  for (let d = PLACED_REPLY_DAYS; d < 110; d++) {
    const now = dayStart(NOW) + d * DAY + 9 * 3600e3;
    const u = nextReply(ru, cs, now);
    if (!u) continue;
    seen.push([d, u.id]);
    ratePseudo(cs, 'reply', u.id, 3, now, { rng: rngFrom(d), minDays: REPLY_EVERY, maxDays: 60 });
    cs.ext.reply.last = now;
  }
  const first = new Map();
  for (const [d, id] of seen) {
    if (!placed.some((u) => u.id === id)) continue;
    if (first.has(id)) assert.fail(`${id} again on day ${d} (first on day ${first.get(id)})`);
    first.set(id, d);
  }
  assert.equal(first.size, placed.length, `each placed message once from day 60: ${seen.map(([d, id]) => `d${d} ${id}`).join(', ')}`);
});

// ── 10. Retell gate and "Not now" (ES-m2, DF-m2, IP-m4) ──────────────────────
test('ES-m2: no retelling in the daily plan before five units and fourteen days of practice; "Not now" holds for a week', () => {
  assert.equal(F.RETELL_UNITS, 5);
  assert.equal(F.RETELL_DAYS, 14);
  const steps = [{ kind: 'ex' }, { kind: 'listen', id: 'es03' }];
  const ask = (cs, now = NOW) => F.provideFluency({ course: es, cs, now, minutes: 10, steps, budgetMs: 600000 });
  // a beginner of the first week: units es01–es03, met over three days
  const week1 = learnerOf(es, 3);
  Object.keys(week1.intro).forEach((id, i) => { week1.intro[id] = NOW - (i % 3) * DAY; });
  assert.notEqual(ask(week1)?.kind, 'retell');
  assert.equal(F.dailyOffer('retell', week1, { now: NOW, course: es }).why, 'early');
  // five units, but in five days: not yet
  const fast = learnerOf(es, 6);
  Object.keys(fast.intro).forEach((id, i) => { fast.intro[id] = NOW - (i % 5) * DAY; });
  for (const c of Object.values(fast.cards)) c.last = NOW - DAY;
  assert.notEqual(ask(fast)?.kind, 'retell');
  // past the first steps: the retelling comes
  const past = learnerOf(es, 6);
  assert.equal(ask(past)?.kind, 'retell');
  // a story of the fifth unit or later is retold whenever it is heard again (a learner placed further on)
  const fifth = unitOrder(es, week1)[5];
  assert.equal(F.provideFluency({ course: es, cs: week1, now: NOW, minutes: 10, steps: [{ kind: 'listen', id: fifth.id }], budgetMs: 600000 })?.kind, 'retell');
  // "Not now": neither for a week
  F.noteSkip(past, NOW);
  for (const d of [0, 1, 3, 6]) assert.equal(ask(past, NOW + d * DAY), null, `day ${d}`);
  assert.equal(ask(past, NOW + 7 * DAY)?.kind, 'retell');
});

// A small daily simulation (85% right, 12 s a step), the app's packages registered: the done-when readings that a
// unit test can afford. The full runs are R/measure/full-sim2.mjs (fix plan §0).
function simulate(course, days, minutes = 10, seed = 3) {
  const rng = rngFrom(seed);
  let now = new Date('2026-03-01T08:00:00').getTime();
  const cs = { started: now, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, ext: {}, stories: {}, xp: 0 };
  const out = [];
  for (let d = 1; d <= days; d++) {
    const s = new Session({ course, cs, minutes, now, rng, recentAccuracy: 0.85, me: ME, tog: { audio: true, mic: true } });
    const day = { d, cap: packageMs(s), kinds: slotSteps(s).map((st) => st.kind), stretch: slotSteps(s).some((st) => st.stretch) };
    let elapsed = 0, step, n = 0, after = false;
    while (n++ < 400 && (elapsed < minutes * 60000 || after)) {
      step = s.next({ allowNew: after || minutes * 60000 - elapsed > 90000, now }) || (s.extend(now) ? s.next({ now }) : null);
      if (!step) break;
      after = step.kind === 'pattern';
      let ms = 12000;
      if (step.kind === 'pattern') { s.finishPattern(step, now); ms = 25000; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); ms = 10000; }
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); ms = 120000; }
      else if (step.kind === 'listen') { L.finishListen(course, cs, step.id, { correct: 2, total: 2 }, now, rng); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'text') { L.finishText(course, cs, step.id, { correct: 2, total: 2 }, now, rng); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'scene') { const sc = S.sceneById(course, step.id); let st = S.startScene(sc, { rng }); let t = 0; while (!st.done && t++ < 20) st = st.phase === 'model' ? S.modelSaid(sc, st, { group: 0 }) : S.answerScene(sc, st, { ok: true, group: 0, heard: 'x' }); S.finishScene(cs, sc, st, now, { rng }); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'pairs') { SND.finishPairs(cs, step.id, { n: step.n, ok: step.n }, now); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'quick') { F.logQuick(cs, F.quickSummary([{ ok: true, ms: 2000 }]), now); s.finishStep(step, {}); ms = F.QUICK_MS; }
      else if (step.kind === 'retell') { F.logRetell(cs, { id: step.id, rounds: [], self: 2 }, now); s.finishStep(step, {}); ms = step.ms; }
      else if (step.kind === 'reply') { s.finishReply(step, { rating: 3 }, now); ms = step.ms || 120000; }
      else if (step.kind === 'ex') s.answer(step, { correct: rng() < 0.85, rating: 3 }, now);
      else { s.finishStep(step, {}); ms = step.ms || 30000; }
      elapsed += ms;
      now += ms;
    }
    out.push(day);
    now = dayStart(now) + DAY + 8 * 3600e3;
  }
  return out;
}

test('done-when (simulated, es, ten minutes, 60 days): within the cap every day, quick-fire weekly, the first retelling after two weeks and again within two', () => {
  const days = simulate(es, 60);
  const cap = PACKAGE_SHARE * 10 * 60000;
  for (const x of days) assert.ok(x.stretch || x.cap <= cap + 1, `day ${x.d}: ${Math.round(x.cap / 1000)} s planned`);
  const quick = days.filter((x) => x.kinds.includes('quick')).map((x) => x.d);
  const retell = days.filter((x) => x.kinds.includes('retell')).map((x) => x.d);
  assert.ok(quick.length >= 4, `quick-fire on days ${quick.join(', ')}`);
  for (let i = 1; i < quick.length; i++) assert.ok(quick[i] - quick[i - 1] <= 10, `quick-fire gap ${quick[i - 1]} → ${quick[i]}`);
  assert.ok(retell.length >= 1 && retell[0] >= F.RETELL_DAYS, `the first retelling on day ${retell[0]}`);
  const late = retell.filter((d) => d > 42);
  assert.ok(late.length >= 1 && 60 - Math.max(...retell) <= 14, `retellings on days ${retell.join(', ')}`);
  assert.ok(days.filter((x) => x.kinds.includes('listen') || x.kinds.includes('text')).length >= 30, 'connected listening most days');
});
