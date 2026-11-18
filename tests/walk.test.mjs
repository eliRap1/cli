// The hands-free walk (W2-H, ROADMAP B14): the playlist built from a fixed learner (known material only, due
// first, kinds taking turns, one entry per item, the conversation in the middle), the pauses, the speed rule,
// what a spoken answer may change (nothing without the microphone; with it, only a graded answer of a due
// card — wrong only at a second try, never for part of an answer), when the recogniser is stopped, the time
// (extra listening on top of the daily practice: no goal, streak, pace or connected listening from it), the
// conversations taking turns, the voice of the meanings, the saved data and the strings.
//   node --test tests/walk.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as W from '../js/walk.js';
import { buildCourse, COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { cid } from '../js/engine.js';
import { DAY, dayKey } from '../js/srs.js';
import { state, sanitize, addTime, pace, todayMs, timeOf } from '../js/store.js';
import { practised } from '../js/motivation.js';
import { connectedMinutes } from '../js/views/listen.js';
import { sanitizer } from '../js/registry.js';
import { STRINGS, DUPLICATES } from '../js/i18n.js';
import walkStrings from '../js/strings/walk.js';

W.registerWalk();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const rng0 = () => 0.5;

// A small course in the shape js/courses.js builds: a unit with a question and its answers, a conversation,
// and a second unit not met yet.
const course = buildCourse({
  id: 'xw', name: { en: 'Test', he: 'בדיקה' }, lang: 'es-ES', defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: [
    { id: 'xw01', title: { en: 'Hello', he: 'שלום' }, pattern: { en: '', he: '' }, items: [
      ['hola', 'Hola', 'Hello', 'שלום'],
      ['buenos_dias', 'Buenos días', 'Good morning', 'בוקר טוב'],
      ['me_llamo', 'Me llamo Dani.', 'My name is Dani.', 'קוראים לי דני.'],
      ['como_te_llamas', '¿Cómo te llamas?', 'What\'s your name?', 'איך קוראים לך?'],
      ['gracias', 'Gracias', 'Thank you', 'תודה'],
      ['la_cuenta', 'La cuenta, por favor.', 'The bill, please.', 'החשבון, בבקשה.'],
    ] },
    { id: 'xw02', title: { en: 'Later', he: 'אחר כך' }, pattern: { en: '', he: '' }, items: [['agua', 'Agua', 'Water', 'מים']] },
  ],
  replies: { 'xw01:como_te_llamas': ['xw01:me_llamo', { t: 'Soy Dani.', en: 'I\'m Dani.', he: 'אני דני.' }] },
}, {
  stories: { xw01: { title: { en: 'Hello, Luis', he: 'שלום, לואיס' }, questions: [], lines: [
    { who: 'Marta', t: 'Hola, Luis. Buenos días.', en: 'Hi, Luis. Good morning.', he: 'היי, לואיס. בוקר טוב.' },
    { who: 'Luis', t: 'Hola. Me llamo Luis.', en: 'Hi. My name is Luis.', he: 'היי. קוראים לי לואיס.' },
    { who: 'Marta', t: 'Gracias, Luis.', en: 'Thanks, Luis.', he: 'תודה, לואיס.' },
  ] } },
});

// A learner who met unit 1 three weeks ago: every card known and solid, a few due; "La cuenta" introduced
// today (not reviewed yet: not known); unit 2 not met. Its conversation heard five days ago.
const card = (over = {}) => ({ s: 30, d: 5, due: NOW + 9 * DAY, last: NOW - 9 * DAY, reps: 4, lapses: 0, ...over });
function learner({ due = ['xw01:buenos_dias|p', 'xw01:como_te_llamas|c', 'xw01:gracias|c', 'xw01:gracias|p'], story = true } = {}) {
  const cs = { started: NOW - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  for (const it of course.unitById.xw01.items) {
    cs.intro[it.id] = NOW - 21 * DAY;
    for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = card();
  }
  cs.intro['xw01:la_cuenta'] = NOW - 3600e3;
  for (const ty of ['comp', 'prod']) cs.cards[cid('xw01:la_cuenta', ty)] = { s: 0, d: 0, due: NOW - 1000, last: 0, reps: 0, lapses: 0 };
  // (the most forgotten due card first: gracias|p has the lowest stability)
  for (const id of due) cs.cards[id] = card({ s: id === 'xw01:gracias|p' ? 2 : 6, due: NOW - DAY, last: NOW - 7 * DAY, reps: 3 });
  if (story) cs.stories.xw01 = { ts: NOW - 5 * DAY, ok: 0, n: 0 };
  return cs;
}
const EN = { lang: 'en-US', ui: 'en', fallback: false };
const HE = { lang: 'he-IL', ui: 'he', fallback: false };

// ── the playlist ─────────────────────────────────────────────────────────────
test('playlist: known material only, due cards first and most forgotten first, kinds taking turns', () => {
  const cs = learner();
  const p = W.buildPlaylist(course, cs, { now: NOW, minutes: 15, ui: 'en', prompt: EN });
  const cards = p.entries.filter((e) => e.kind !== 'story');
  // Never something not reviewed yet (la_cuenta, introduced today) or not met (unit 2).
  assert.ok(!p.entries.some((e) => e.id === 'xw01:la_cuenta' || e.id === 'xw02:agua'), 'an unknown item is played');
  // One entry per item: the four items with cards, plus hola/buenos_dias/me_llamo — six items, six entries.
  assert.equal(new Set(cards.map((e) => e.id)).size, cards.length, 'an item is played twice');
  assert.equal(cards.length, 5, cards.map((e) => e.kind + ':' + e.id).join(' '));
  // Due first: every due entry before every entry that is not due.
  const firstNotDue = cards.findIndex((e) => !e.due);
  assert.ok(firstNotDue > 0 && cards.slice(firstNotDue).every((e) => !e.due), cards.map((e) => e.due).join(','));
  assert.equal(p.due, 3);
  // The due ones: a sentence to say (the most forgotten), the heard question, then the next sentence to say.
  assert.deepEqual(cards.slice(0, 3).map((e) => [e.kind, e.cid]), [
    ['prod', 'xw01:gracias|p'], ['qa', 'xw01:como_te_llamas|c'], ['prod', 'xw01:buenos_dias|p']]);
  // (gracias|c is due too, but gracias is already in the walk as a sentence to say)
  assert.ok(!cards.some((e) => e.cid === 'xw01:gracias|c'));
  // The question's card is its heard answer: never also a sentence to understand.
  assert.ok(!cards.some((e) => e.kind === 'comp' && e.id === 'xw01:como_te_llamas'));
  assert.deepEqual(p.counts, { prod: cards.filter((e) => e.kind === 'prod').length, comp: cards.filter((e) => e.kind === 'comp').length, qa: 1, story: 1 });
});

test('playlist: the conversation is one already heard, in the middle; none before a story is finished', () => {
  const p = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'en', prompt: EN });
  const at = p.entries.findIndex((e) => e.kind === 'story');
  assert.equal(at, Math.ceil((p.entries.length - 1) / 2));
  const story = p.entries[at];
  assert.equal(story.id, 'xw01');
  assert.deepEqual(story.cast, ['Marta', 'Luis']);
  // Straight through: every line in order, 350 ms between lines, nothing to answer.
  assert.deepEqual(story.segs.filter((s) => s.say).map((s) => s.say), course.unitById.xw01.story.lines.map((l) => l.t));
  assert.ok(story.segs.every((s) => !s.answer));
  assert.deepEqual(story.segs.filter((s) => s.pause).map((s) => s.pause), [W.LINE_GAP, W.LINE_GAP]);
  const none = W.buildPlaylist(course, learner({ story: false }), { now: NOW, minutes: 15, ui: 'en', prompt: EN });
  assert.equal(none.counts.story, 0);
  // The last walk's conversation is not played again when there is another (here there is not).
  assert.equal(W.pickStory(course, learner(), NOW, { last: 'xw01' }).id, 'xw01');
});

test('playlist: within its minutes; a real course fills a walk and keeps every entry inside it', () => {
  // (everything this learner knows takes about a minute: fifteen minutes hold all of it, and no more)
  const all = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'en', prompt: EN });
  assert.ok(all.ms < 2 * 60000, all.ms);
  // Spanish, twelve units met: a walk of each length is filled (not much under, never over).
  const es = COURSES.es;
  const cs = { started: NOW - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  for (const u of es.units.slice(0, 12)) {
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 30 * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = card({ s: 10 + (it.t.length % 20) });
    }
    cs.stories[u.id] = { ts: NOW - 4 * DAY, ok: 3, n: 3 };
  }
  const sizes = [];
  for (const m of [10, 15, 20]) {
    const p = W.buildPlaylist(es, cs, { now: NOW, minutes: m, ui: 'he', prompt: HE });
    sizes.push(p.entries.length);
    assert.ok(p.ms <= m * 60000 && p.ms > m * 60000 * 0.9, `${m} min: ${p.ms}`);
    assert.equal(p.counts.story, 1);
    assert.ok(p.counts.prod && p.counts.comp && p.counts.qa, JSON.stringify(p.counts));
    assert.equal(p.ms, p.entries.reduce((a, e) => a + e.ms, 0));
  }
  assert.ok(sizes[0] < sizes[1] && sizes[1] < sizes[2], sizes.join(' < '));
});

test('playlist: no voice for the meanings — nothing to say from a meaning; the meaning is shown, not said', () => {
  const p = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'he', prompt: { lang: null, ui: null } });
  assert.equal(p.counts.prod, 0);
  const comp = p.entries.find((e) => e.kind === 'comp');
  assert.ok(comp);
  assert.deepEqual(comp.segs.map((s) => [s.step, !!s.say]), [['hear', true], ['gap', false], ['meaning', false]]);
  assert.equal(comp.meaning, course.byId[comp.id].he, 'the meaning to show, in the interface\'s language');
  assert.ok(p.counts.qa === 1, 'questions are still asked');
});

test('playlist: the meanings in the interface language (Hebrew, a woman addressed as one; the learner\'s name)', () => {
  const p = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'he', prompt: HE, me: { name: 'Noa', gender: 'f' } });
  const prod = p.entries.find((e) => e.cid === 'xw01:buenos_dias|p');
  assert.equal(prod.segs[0].say, 'בוקר טוב');
  assert.equal(prod.segs[0].voice, 'prompt');
  const qa = p.entries.find((e) => e.kind === 'qa');
  assert.equal(qa.model, 'Me llamo Noa.', 'the model answer says the learner\'s name');
  const en = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'he', prompt: EN });
  assert.equal(en.entries.find((e) => e.cid === 'xw01:buenos_dias|p').segs[0].say, 'Good morning', 'no Hebrew voice: English');
});

test('not offered in a literacy course', () => {
  assert.equal(W.walkOffered(COURSES.ru), false);
  assert.equal(W.walkOffered(COURSES.es), true);
  const p = W.buildPlaylist(COURSES.ru, learner(), { now: NOW, prompt: EN });
  assert.deepEqual(p.entries, []);
  assert.equal(W.walkReady(course, learner()), true);
  assert.equal(W.walkReady(course, { cards: {} }), false);
});

// ── pauses ───────────────────────────────────────────────────────────────────
test('pauses: 1.5 s + 0.5 s a word to say it, a 2 s gap, 4 s to answer a question', () => {
  assert.equal(W.answerPause('Hola', 'es'), 2000);
  assert.equal(W.answerPause('Buenos días', 'es'), 2500);
  assert.equal(W.answerPause('Me llamo Dani.', 'es'), 3000);
  // (an elided word counts: "dov'è" is two words to say)
  assert.equal(W.answerPause('Scusi, dov\'è il bagno?', 'it'), 4000);
  const p = W.buildPlaylist(course, learner(), { now: NOW, minutes: 15, ui: 'en', prompt: EN, speed: 1.1 });
  const prod = p.entries.find((e) => e.cid === 'xw01:buenos_dias|p');
  assert.deepEqual(prod.segs.map((s) => s.step), ['prompt', 'answer', 'model', 'gap', 'again']);
  assert.deepEqual(prod.segs.map((s) => s.pause || 0), [0, 2500, 0, 2000, 0]);
  assert.ok(prod.segs[1].answer);
  // The target at 1×, then again at the walk's speed; the meaning at the voice's own rate.
  assert.deepEqual(prod.segs.filter((s) => s.say).map((s) => [s.voice, s.rate || 1]), [['prompt', 1], ['target', 1], ['target', 1.1]]);
  // (a learner who already speaks and writes has only cards to understand)
  const listener = learner();
  listener.profile = { listen: 0, read: 0, speak: 2, write: 2 };
  const comp = W.buildPlaylist(course, listener, { now: NOW, minutes: 15, ui: 'en', prompt: EN, speed: 1.1 }).entries.find((e) => e.kind === 'comp');
  assert.deepEqual(comp.segs.map((s) => [s.step, s.pause || 0]), [['hear', 0], ['gap', 2000], ['meaning', 0]]);
  assert.deepEqual(comp.segs.filter((s) => s.say).map((s) => [s.voice, s.rate || 1]), [['target', 1.1], ['prompt', 1]]);
  const qa = p.entries.find((e) => e.kind === 'qa');
  assert.deepEqual(qa.segs.map((s) => [s.step, s.pause || 0, !!s.answer]), [['question', 0, false], ['answer', 4000, true], ['model', 0, false]]);
  // With the microphone on, an answer pause listens a little longer (a recogniser waits for the speaker).
  assert.equal(W.entryMs(prod, { mic: true }) - W.entryMs(prod, { mic: false }), W.MIC_EXTRA);
});

// ── the speed rule ───────────────────────────────────────────────────────────
test('speed: 1× the first week, about 0.05 more for every week walked, up to 1.2×', () => {
  assert.equal(W.walkSpeed({}, NOW), 1);
  assert.equal(W.walkSpeed(undefined, NOW), 1);
  const cs = { ext: {} };
  W.noteWalk(cs, 10 * 60000, NOW);
  assert.equal(W.walkSpeed(cs.ext.walk, NOW), 1, 'the week of the first walk is still 1×');
  W.noteWalk(cs, 10 * 60000, NOW + DAY);
  assert.equal(cs.ext.walk.weeks, 1, 'two walks in a week count as one week');
  const week = (k) => NOW + k * 7 * DAY;
  assert.equal(W.walkSpeed(cs.ext.walk, week(1)), 1.05, 'the next week');
  // Weeks without a walk do not count: speed follows practice, not the calendar.
  assert.equal(W.walkSpeed(cs.ext.walk, week(9)), 1.05);
  for (let k = 1; k <= 8; k++) W.noteWalk(cs, 10 * 60000, week(k));
  assert.equal(cs.ext.walk.weeks, 9);
  assert.equal(W.walkSpeed(cs.ext.walk, week(8)), 1.2, 'never above 1.2×');
  assert.equal(W.walkSpeed({ weeks: 3, wk: W.weekOf(NOW) - 2 }, NOW), 1.15);
  assert.equal(W.walkSpeed({ weeks: 3, wk: W.weekOf(NOW) }, NOW), 1.1, 'this week\'s walk is not counted yet');
});

test('speed: a walk counts once three minutes of it were heard', () => {
  const cs = { ext: {} };
  W.noteWalk(cs, 2 * 60000, NOW);
  assert.ok(!(cs.ext.walk.weeks > 0) && !(cs.ext.walk.n > 0), 'two minutes counted');
  W.noteWalk(cs, W.MIN_WALK_MS, NOW, { story: 'xw01' });
  assert.equal(cs.ext.walk.weeks, 1);
  assert.equal(cs.ext.walk.n, 1);
  assert.equal(cs.ext.walk.story, 'xw01');
  assert.deepEqual(cs.ext.walk.played, ['xw01']);
  assert.equal(cs.ext.walk.last, NOW);
});

// Four units, each with a conversation, all heard: walks take turns through them.
const four = buildCourse({
  id: 'xv', name: { en: 'Test', he: 'בדיקה' }, lang: 'es-ES', defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: ['a', 'b', 'c', 'd'].map((k) => ({ id: `xv0${k}`, title: { en: k, he: k }, pattern: { en: '', he: '' }, items: [[`hola_${k}`, 'Hola', 'Hello', 'שלום']] })),
}, {
  stories: Object.fromEntries(['a', 'b', 'c', 'd'].map((k) => [`xv0${k}`, { title: { en: k, he: k }, questions: [], lines: [
    { who: 'Marta', t: 'Hola.', en: 'Hi.', he: 'היי.' }, { who: 'Luis', t: 'Hola, Marta.', en: 'Hi, Marta.', he: 'היי, מרתה.' }] }])),
});
test('the conversation: walks take turns through every finished one, not the same two', () => {
  const cs = { started: NOW - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  four.units.forEach((u, k) => {
    for (const it of u.items) { cs.intro[it.id] = NOW - 30 * DAY; for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = card(); }
    cs.stories[u.id] = { ts: NOW - (20 - k) * DAY, ok: 2, n: 2 };
  });
  const seq = [];
  for (let d = 0; d < 8; d++) {
    const p = W.buildPlaylist(four, cs, { now: NOW + d * DAY, minutes: 10, ui: 'en', prompt: EN });
    const story = p.entries.find((e) => e.kind === 'story');
    seq.push(story.id);
    W.noteStory(cs, story.id);
  }
  assert.deepEqual(seq.slice(0, 4).sort(), ['xv0a', 'xv0b', 'xv0c', 'xv0d'], seq.join(' '));
  assert.deepEqual(seq.slice(4), seq.slice(0, 4), 'not in turn: ' + seq.join(' '));
  assert.deepEqual(cs.ext.walk.played, seq.slice(4));
  // A walk that did not count (under three minutes) still remembers the conversation it played to its end.
  const short = { ext: {} };
  W.noteWalk(short, 60000, NOW, { story: 'xv0b' });
  assert.deepEqual([short.ext.walk.n, short.ext.walk.story], [undefined, 'xv0b']);
});

// ── what an answer may change ────────────────────────────────────────────────
const entryFor = (cs, id, opts = {}) => W.buildPlaylist(course, cs, { now: NOW, minutes: 15, ui: 'en', prompt: EN, ...opts }).entries.find((e) => e.cid === id);

test('no microphone: nothing is rescheduled, whatever was heard, and the time is extra listening', () => {
  const cs = learner();
  const before = JSON.parse(JSON.stringify(cs));
  const e = entryFor(cs, 'xw01:buenos_dias|p');
  for (const verdict of [{ graded: true, ok: true, rating: 3, heard: 'Buenos días' }, { graded: true, ok: false, rating: 1, heard: 'Gracias' }, { graded: false, ok: false, rating: 0, heard: '' }]) {
    const r = W.applyAnswer(cs, e, verdict, { mic: false, now: NOW, rng: rng0 });
    assert.equal(r.rescheduled, false);
    assert.equal(W.timeKindOf(r), W.WALK_KIND);
  }
  assert.deepEqual(cs, before, 'the learner\'s state changed without the microphone');
});

test('microphone on: a graded answer of a due card is its review; not graded, or not due, changes nothing', () => {
  const cs = learner();
  const e = entryFor(cs, 'xw01:buenos_dias|p');
  // Not graded (noise): no change.
  const noise = W.judgeAnswer(e, ['xq zzv blorp'], course);
  assert.equal(noise.graded, false);
  const was = { ...cs.cards[e.cid] };
  assert.equal(W.applyAnswer(cs, e, noise, { mic: true, now: NOW, rng: rng0 }).rescheduled, false);
  assert.deepEqual(cs.cards[e.cid], was);
  // Right: reviewed as good, due later, and its time is practice.
  const right = W.judgeAnswer(e, ['buenos días'], course);
  assert.deepEqual([right.graded, right.ok, right.rating], [true, true, 3]);
  const r = W.applyAnswer(cs, e, right, { mic: true, now: NOW, rng: rng0 });
  assert.equal(r.rescheduled, true);
  assert.equal(W.timeKindOf(r), null);
  assert.equal(cs.cards[e.cid].reps, was.reps + 1);
  assert.ok(cs.cards[e.cid].due > NOW + DAY);
  assert.ok(r.xp > 0 && cs.xp === r.xp);
  assert.deepEqual([r.ex, r.skills], ['speak', ['speak']]);
  // Now it is not due: a second right answer changes nothing.
  const again = { ...cs.cards[e.cid] };
  assert.equal(W.applyAnswer(cs, e, right, { mic: true, now: NOW + 60000, rng: rng0 }).rescheduled, false);
  assert.deepEqual(cs.cards[e.cid], again);
  // Wrong, in real words of the language: at the first try a second try (nothing changes yet); at the second,
  // forgotten, and kept for the mistakes notebook.
  const cs2 = learner();
  const e2 = entryFor(cs2, 'xw01:buenos_dias|p');
  const first = W.judgeAnswer(e2, ['gracias'], course);
  assert.deepEqual([first.graded, first.retry], [false, true]);
  assert.equal(W.applyAnswer(cs2, e2, first, { mic: true, now: NOW, rng: rng0 }).rescheduled, false);
  const wrong = W.judgeAnswer(e2, ['gracias'], course, { again: true });
  assert.deepEqual([wrong.graded, wrong.ok, wrong.rating, wrong.retry], [true, false, 1, false]);
  assert.equal(W.applyAnswer(cs2, e2, wrong, { mic: true, now: NOW, rng: rng0 }).rescheduled, true);
  assert.equal(cs2.cards[e2.cid].lapses, 1);
  assert.equal(cs2.miss[e2.cid].input, 'gracias');
  // Overruled on screen ("My answer was right", as in a session): remembered with an effort — rating 2, no
  // lapse, nothing for the notebook.
  const cs3 = learner();
  const e3 = entryFor(cs3, 'xw01:buenos_dias|p');
  const o = W.applyAnswer(cs3, e3, { ...wrong, ok: true, rating: 2, self: true }, { mic: true, now: NOW, rng: rng0 });
  assert.deepEqual([o.rescheduled, o.rating], [true, 2]);
  assert.equal(cs3.cards[e3.cid].lapses, 0);
  assert.ok(!cs3.miss?.[e3.cid]);
});

test('microphone on: part of an answer is never graded; one that sounds wrong is graded only at the second try', () => {
  const item = (id) => course.byId[`xw01:${id}`];
  const prod = (id) => ({ kind: 'prod', id: `xw01:${id}`, cid: `xw01:${id}|p`, item: item(id), target: item(id).t });
  const verdict = (e, said, again = false) => {
    const v = W.judgeAnswer(e, [said], course, { again });
    return v.graded ? (v.ok ? 'right' : 'wrong') : v.retry ? 'retry' : v.part ? 'part' : 'open';
  };
  // Cut off by a late start, the wind or the end of the pause: the start, the end, a word dropped.
  for (const [id, said] of [['me_llamo', 'Me llamo'], ['me_llamo', 'llamo Dani'], ['la_cuenta', 'La cuenta'], ['la_cuenta', 'la cuenta favor'], ['buenos_dias', 'Buenos']]) {
    assert.equal(verdict(prod(id), said), 'part', said);
    assert.equal(verdict(prod(id), said, true), 'part', said + ' (second try)');
  }
  // One word off, or another sentence of the course: a second try first, then wrong.
  for (const said of ['Hola días', 'Gracias', 'Hola buenos días']) {
    assert.equal(verdict(prod('buenos_dias'), said), 'retry', said);
    assert.equal(verdict(prod('buenos_dias'), said, true), 'wrong', said + ' (second try)');
  }
  // Right at either try; noise never graded.
  assert.equal(verdict(prod('buenos_dias'), 'buenos días'), 'right');
  assert.equal(verdict(prod('buenos_dias'), 'buenos días', true), 'right');
  assert.equal(verdict(prod('buenos_dias'), 'xq zzv blorp', true), 'open');
  // A heard question: part of a listed answer is not graded either.
  const qa = entryFor(learner(), 'xw01:como_te_llamas|c');
  assert.equal(verdict(qa, 'me llamo'), 'part');
  assert.equal(verdict(qa, 'me llamo', true), 'part');
});

test('microphone on: the recogniser is not stopped while words are arriving, and given up on when it never ends', () => {
  const pause = 2500, end = pause + W.MIC_EXTRA;
  assert.equal(W.stopListening({ elapsed: end - 1, pause }), false, 'stopped inside the pause');
  assert.equal(W.stopListening({ elapsed: end, pause }), true, 'silence: stopped at the end');
  assert.equal(W.stopListening({ elapsed: end, sinceSound: 300, pause }), false, 'stopped in the middle of an answer');
  assert.equal(W.stopListening({ elapsed: end + 2000, sinceSound: W.MIC_TAIL + 1, pause }), true, 'a second of silence after the answer');
  assert.equal(W.stopListening({ elapsed: end + W.MIC_MORE, sinceSound: 0, pause }), true, 'never later than MIC_MORE');
  assert.ok(W.listenLimit(pause) > end + W.MIC_MORE && W.listenLimit(pause) - end - W.MIC_MORE <= 5000, 'given up on too late');
});

test('judging a heard question: a listed answer is right, a reach for one that missed is wrong, own words are not checked', () => {
  const cs = learner();
  const qa = entryFor(cs, 'xw01:como_te_llamas|c');
  assert.equal(qa.kind, 'qa');
  assert.equal(W.judgeAnswer(qa, ['me llamo Yoav'], course).ok, true, 'a name of the learner\'s own');
  assert.equal(W.judgeAnswer(qa, ['soy Dani'], course).ok, true, 'a short listed answer');
  // The question said back is a reach that missed (js/grade.js nearMiss): a second try, then wrong.
  assert.deepEqual([W.judgeAnswer(qa, ['cómo te llamas'], course).retry, W.judgeAnswer(qa, ['cómo te llamas'], course).graded], [true, false]);
  const back = W.judgeAnswer(qa, ['cómo te llamas'], course, { again: true });
  assert.deepEqual([back.graded, back.ok], [true, false]);
  // An answer of the learner's own in real words cannot be checked: not graded, no change.
  const own = W.judgeAnswer(qa, ['hola buenos días'], course, { again: true });
  assert.deepEqual([own.graded, own.retry], [false, false]);
  const before = JSON.parse(JSON.stringify(cs.cards));
  W.applyAnswer(cs, qa, own, { mic: true, now: NOW, rng: rng0 });
  assert.deepEqual(cs.cards, before);
  // Nothing heard; a sentence to understand or a conversation has no answer to judge.
  assert.equal(W.judgeAnswer(qa, [], course).graded, false);
  assert.equal(W.judgeAnswer(qa, [''], course).graded, false);
  const comp = W.buildPlaylist(course, cs, { now: NOW, minutes: 15, ui: 'en', prompt: EN }).entries.find((e) => e.kind === 'comp');
  assert.equal(W.judgeAnswer(comp, ['Hola'], course).graded, false);
});

test('time: a walk is extra listening on top of the daily practice — no goal, streak, pace or connected listening from it', () => {
  assert.equal(W.timeKindOf(null), W.WALK_KIND);
  assert.equal(W.timeKindOf({ rescheduled: false }), 'walk');
  assert.equal(W.timeKindOf({ rescheduled: true }), null);
  const saved = { days: state.days, log: state.log, outside: state.ext.outside };
  state.days = {}; state.log = []; state.ext.outside = [];
  const xw = { id: 'xw' };
  // A learner who did a ten-minute session of 50 exercises on each of the last seven days…
  for (let i = 0; i < 7; i++) {
    const ts = NOW - i * DAY - 3600e3;
    addTime(10 * 60000, 'xw', ts);
    for (let k = 0; k < 50; k++) state.log.push([ts + k, 'xw', 'xw01:hola|p', 'speak', 3, 1]);
  }
  const before = { pace: pace('xw', NOW), today: todayMs(NOW, 'xw'), connected: connectedMinutes(xw, { days: 7, now: NOW }) };
  assert.equal(before.pace, 5);
  // …and walked fifteen minutes with the microphone off every day.
  for (let i = 0; i < 7; i++) W.bookExtra(state.days, 'xw', 15 * 60000, NOW - i * DAY - 7200e3);
  assert.equal(pace('xw', NOW), before.pace, 'a walk slows the session down');
  assert.equal(todayMs(NOW, 'xw'), before.today, 'a walk fills the daily goal');
  assert.equal(connectedMinutes(xw, { days: 7, now: NOW }), before.connected, 'single sentences counted as connected listening');
  assert.equal(timeOf('xw', { kind: 'listen-extra', days: 7, now: NOW }), 0);
  assert.equal(W.walkMinutes(state.days, 'xw', { now: NOW }), 7 * 15);
  assert.equal(W.walkMinutes(state.days, 'xw', { now: NOW, span: Infinity }), 7 * 15);
  // A day with only a walk is not a practised day (the streak), and the goal is untouched.
  state.days = {};
  W.bookExtra(state.days, 'xw', 20 * 60000, NOW);
  const d = state.days[dayKey(NOW)];
  assert.equal(todayMs(NOW, 'xw'), 0);
  assert.equal(practised(d), false);
  // An answer that counted as a review is practice, as its logged attempt is.
  addTime(20000, 'xw', NOW, W.timeKindOf({ rescheduled: true }));
  assert.equal(d.by.xw, 20000);
  assert.deepEqual(d.kinds.xw, { walk: 20 * 60000 });
  // (kept across a reload)
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify({ ui: 'en', courses: {}, days: state.days }))).days[dayKey(NOW)].kinds, { xw: { walk: 20 * 60000 } });
  W.bookExtra(state.days, 'xw', 0, NOW);
  W.bookExtra(state.days, 'xw', NaN, NOW);
  assert.equal(d.kinds.xw.walk, 20 * 60000);
  Object.assign(state, { days: saved.days, log: saved.log });
  state.ext.outside = saved.outside;
});

// ── the voice of the meanings ────────────────────────────────────────────────
test('the meanings: a Hebrew voice for a Hebrew interface, English without one (and said so), none without either', () => {
  const has = (...langs) => (lang) => langs.includes(lang);
  assert.deepEqual(W.promptVoice('he', has('he-IL', 'en-US')), { lang: 'he-IL', ui: 'he', fallback: false });
  assert.deepEqual(W.promptVoice('he', has('en-US')), { lang: 'en-US', ui: 'en', fallback: true });
  assert.deepEqual(W.promptVoice('en', has('he-IL', 'en-US')), { lang: 'en-US', ui: 'en', fallback: false });
  assert.deepEqual(W.promptVoice('he', has()), { lang: null, ui: null, fallback: true });
  // (voices not loaded yet: not taken as there)
  assert.equal(W.promptVoice('he', () => null).lang, null);
});

// ── saved data and strings ───────────────────────────────────────────────────
test('saved data: the speed record per course and the screen\'s choices survive a reload; junk is dropped', () => {
  assert.equal(sanitizer('walk'), W.cleanWalk);
  assert.deepEqual(W.cleanWalk({ weeks: 3.7, wk: 2900, n: -1, last: 'x', story: 'es01', extra: 1 }), { weeks: 3, n: 0, last: 0, wk: 2900, story: 'es01' });
  assert.deepEqual(W.cleanWalk({ played: ['es01', 7, '', 'es02', 'es01', 'x'.repeat(200)] }).played, ['es01', 'es02']);
  assert.equal(W.cleanWalk({ played: Array.from({ length: 100 }, (_, i) => `s${i}`) }).played.length, W.PLAYED_MAX);
  assert.equal(W.cleanWalk('junk'), undefined);
  assert.deepEqual(W.cleanWalk({ mic: 'yes', min: 7 }, { scope: 'global' }), { mic: false, min: W.DEFAULT_MIN });
  assert.deepEqual(W.choicesOf({}), { mic: false, min: 15 });
  const raw = { ui: 'en', onboarded: true, course: 'es', settings: {}, courses: { es: { cards: {}, intro: {}, ext: { walk: { weeks: 2, wk: 2900, n: 4, last: NOW } } } }, ext: { walk: { mic: true, min: 20 } } };
  const s = sanitize(JSON.parse(JSON.stringify(raw)));
  assert.deepEqual(s.courses.es.ext.walk, { weeks: 2, n: 4, last: NOW, wk: 2900 });
  assert.deepEqual(s.ext.walk, { mic: true, min: 20 });
});

test('strings: every key in English and Hebrew, none repeating another package\'s', () => {
  for (const [key, row] of Object.entries(walkStrings)) {
    assert.ok(Array.isArray(row) && row.length === 2 && row[0] && row[1], key);
    assert.ok(/[֐-׿]/.test(row[1]), `${key}: no Hebrew`);
    assert.equal(STRINGS[key], row, `${key} is not merged`);
    // (a speed is put beside a Hebrew line, never inside it: "1.2×" would be reordered right to left)
    assert.ok(!/×/.test(row[1]), `${key}: × inside Hebrew`);
  }
  assert.ok(!DUPLICATES.some((d) => d.startsWith('walk:')), DUPLICATES.join(' '));
});
