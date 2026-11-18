// The engine's round-2 scheduling (W1-E, ROADMAP B3 with the engine sides of B9, B20, B24, B25): receptive
// items, implied credit, leeches and the contrast card, the last miss and latency per card, retries never
// rated good, the Russian dictation / writing alternation and free letters, gender, the pace setting, the
// learner's track, and the words lane — plus a time-based simulation of the gain. Pass 2 (B2, B8, B9, B10,
// B11, B12): transformation drills, answer-it for solid items and Quick questions, the message to answer,
// the learner's own sentences and name, Russian look-alikes, and pair swaps in conversation lines.
//   node --test tests/engine2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Session, typesFor, activeCard, pickExercise, dueCards, nextNewItems, nextWords, unitOrder, buildChoices, cid, parseCid,
  creditable, creditCard, recordMiss, needsContrast, contrastOf, retryHint, noteLatency, literacyWriting, freeItem,
  otherGender, promptOf, exSkills, SOLID, MAX_RETRIES, LEECH, WORDS_CAP, WORDS_A_SESSION, WORDS_ACCURACY, WORDS_LOAD, WORDS_FROM_UNITS, laneOpen, unitsFinished,
  MODES, DRILLS_A_DAY, DRILL_DONE, REPLY_EVERY, releaseDrills, drillsReady, quickQuestions, quickSteps, drillCount, syncReplies, nextReply,
  addOwnItem, removeOwnItem, syncOwn, withName, meaningWithName, lookAlikes, filledGap, drillUnchanged, drillGrading,
} from '../js/engine.js';
import { COURSES, buildCourse, registerOwn, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { review, newCard, intervalFor, cardR, DAY, dayStart } from '../js/srs.js';
import { sanitize, state, countNew, newToday, countWords, wordsToday, MISS_MAX, OWN_MAX, recentAccuracy } from '../js/store.js';
import { checkTyped } from '../js/grade.js';
import { EVERY } from '../js/checkpoint.js';
import esRaw from '../data/es.js';
import ptRaw from '../data/pt.js';
import deRaw from '../data/de.js';

const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const NOW = new Date('2026-03-02T08:00:00').getTime();
const blank = (course, profile) => ({ started: NOW - 60 * DAY, profile: { ...(profile || course.defaultProfile) }, cards: {}, intro: {}, units: {}, sk: {}, ext: {} });
const card = (o = {}) => ({ s: 10, d: 5, due: NOW - 3600e3, last: NOW - 10 * DAY, reps: 4, lapses: 0, ...o });
const ME = {}; // no learner details: the tests never read the shared saved state by accident
const TOG = { audio: true, mic: true };

// A small course of its own (id zz, Spanish sounds), so the tests do not depend on content being written.
const ZZ = buildCourse({
  id: 'zz', lang: 'es-ES', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: [
    { id: 'zz01', title: { en: 'One', he: 'אחת' }, pattern: { en: 'Estar for how you are.\nSecond line.', he: 'estar למצב.\nשורה שנייה.' }, items: [
      ['hola', 'Hola', 'Hello', 'שלום'],
      ['que_te_pongo', '¿Qué te pongo?', 'What can I get you? (bartender)', 'מה להביא לך? (ברמן)', { k: 'r' }],
      ['estoy_cansado', 'Estoy cansado.', "I'm tired. (man speaking)", 'אני עייף.', { g: 'm' }],
      ['estoy_cansada', 'Estoy cansada.', "I'm tired. (woman speaking)", 'אני עייפה.', { g: 'f' }],
      ['hablas', '¿Hablas español?', 'Do you speak Spanish?', 'אתה מדבר ספרדית?', { hf: 'את מדברת ספרדית?' }],
      ['me_llamo', 'Me llamo Dani.', 'My name is Dani.', 'קוראים לי דני.', { alt: ['Soy Dani.'] }],
    ] },
    { id: 'zz02', title: { en: 'Two', he: 'שתיים' }, pattern: { en: 'Two.', he: 'שתיים.' }, items: [
      ['un_cafe', 'Un café, por favor.', 'A coffee, please.', 'קפה אחד, בבקשה.'],
      ['la_cuenta', 'La cuenta, por favor.', 'The bill, please.', 'את החשבון, בבקשה.'],
    ] },
    { id: 'zz03', title: { en: 'Three', he: 'שלוש' }, pattern: { en: 'Three.', he: 'שלוש.' }, items: [
      ['adios', 'Adiós', 'Goodbye', 'להתראות'],
    ] },
  ],
});

// ── receptive items ─────────────────────────────────────────────────────────────────────────────────
test('receptive: a k:"r" item gets one comprehension card, heard first, then recalled from the sound', () => {
  const item = ZZ.byId['zz01:que_te_pongo'];
  for (const profile of [{ listen: 0, read: 0, speak: 0, write: 0 }, { listen: 2, read: 2, speak: 0, write: 0 }, { listen: 2, read: 2, speak: 2, write: 2 }]) {
    assert.deepEqual(typesFor(item, profile, ZZ, ME), ['comp'], JSON.stringify(profile));
  }
  const pick = (c, o = {}) => pickExercise(item, 'comp', c, { course: ZZ, profile: ZZ.defaultProfile, tog: TOG, rng: rngFrom(1), ...o });
  assert.equal(pick({ reps: 0, s: 0 }), 'listen-mc', 'the first meeting: recognised by ear');
  for (let i = 0; i < 20; i++) assert.equal(pick({ reps: 3, s: 9 }, { rng: rngFrom(i) }), 'listen-recall', 'then recalled from the sound alone');
  assert.equal(pick({ reps: 3, s: 9 }, { tog: { audio: false, mic: true } }), 'read-recall', 'without sound: read, then recalled');
  assert.equal(pick({ reps: 0, s: 0 }, { tog: { audio: false, mic: true } }), 'read-mc');
  assert.equal(pick({ reps: 3, s: 9 }, { force: 'read' }), 'read-recall', 'a reading drill reads it');
  assert.equal(pick({ reps: 3, s: 9 }, { replies: [ZZ.byId['zz02:un_cafe']] }), 'answer-it', 'a question, once an answer is known, is answered');
  assert.deepEqual(exSkills('listen-recall', ZZ), ['listen']);

  // Played: one card, and an old production card of it (from before it was marked receptive) is never asked.
  const cs = blank(ZZ);
  const s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(2), me: ME });
  let step;
  while ((step = s.next({ now: NOW + 600000 }))) {
    if (step.kind === 'pattern') s.finishPattern(step, NOW);
    else if (step.kind === 'intro') s.finishIntro(step, {}, NOW);
    else if (step.kind === 'ex') {
      if (step.item.id === item.id) assert.equal(step.ex, 'listen-mc');
      s.answer(step, { correct: true, rating: 3 }, NOW);
    }
  }
  assert.ok(cs.cards[cid(item.id, 'comp')] && !cs.cards[cid(item.id, 'prod')], 'one card');
  cs.cards[cid(item.id, 'prod')] = card();
  assert.equal(activeCard(ZZ, cs, cid(item.id, 'prod'), ME), false);
  assert.ok(!dueCards(ZZ, cs, NOW, ME).some((d) => d.id === cid(item.id, 'prod')));
  const speak = new Session({ course: ZZ, cs, minutes: 10, mode: 'speak', now: NOW, rng: rngFrom(3), me: ME });
  assert.ok(!speak.queue.some((x) => x.cid === cid(item.id, 'prod')), 'nor drilled for speaking');
});

// ── implied credit ─────────────────────────────────────────────────────────────────────────────────
test('implied credit: comprehension is credited only behind a solid production card, every third kept for listening', () => {
  const id = 'zz02:un_cafe';
  const setup = ({ prodS = 30, prodDue = NOW + 9 * DAY, compReps = 4, profile } = {}) => {
    const cs = blank(ZZ, profile);
    for (const it of ZZ.items) cs.intro[it.id] = NOW - 40 * DAY;
    cs.cards[cid(id, 'prod')] = card({ s: prodS, due: prodDue, reps: 6 });
    cs.cards[cid(id, 'comp')] = card({ s: 12, due: NOW - 3600e3, last: NOW - 12 * DAY, reps: compReps });
    return cs;
  };
  // s ≥ 21, not due itself: credited without being asked, rescheduled from today as a good review at its due time
  let cs = setup();
  const before = cs.cards[cid(id, 'comp')];
  let s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  assert.equal(s.stats.credited, 1);
  assert.ok(!s.queue.some((x) => x.cid === cid(id, 'comp')), 'not asked');
  const after = cs.cards[cid(id, 'comp')];
  assert.equal(after.reps, before.reps + 1);
  assert.ok(after.due >= dayStart(NOW) + DAY && after.s > before.s, 'rescheduled, stronger');
  const atDue = review(before, 3, before.due, () => 0.5);
  assert.ok(Math.abs(after.s - atDue.s) < 1e-9, 'credited as a good review at its due time (no bonus for the wait)');
  assert.ok(creditCard(before, NOW + 30 * DAY, () => 0.5).due > NOW + 30 * DAY, 'credited late: due again only after a new interval');

  // not for a production card under SOLID days, nor one that is due itself (it is asked; a right answer credits)
  for (const o of [{ prodS: SOLID - 1 }, { prodDue: NOW - 1 }]) {
    cs = setup(o);
    s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
    assert.equal(s.stats.credited, 0, JSON.stringify(o));
    assert.ok(s.queue.some((x) => x.cid === cid(id, 'comp')), 'asked');
  }
  // every third review of the card is kept as a real listening check while listening needs work …
  cs = setup({ compReps: 6 });
  s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  assert.equal(s.stats.credited, 0);
  assert.equal(s.stats.kept, 1);
  const kept = s.queue.find((x) => x.cid === cid(id, 'comp'));
  assert.equal(kept.check, 'listen');
  assert.ok(['dictation', 'answer-it'].includes(s.pick(kept).ex), `a heard check: ${kept.ex}`);
  // … and credited all the same when the learner already understands spoken language well
  cs = setup({ compReps: 6, profile: { listen: 2, read: 0, speak: 0, write: 0 } });
  assert.equal(new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME }).stats.credited, 1);
  // a question the learner can answer is never credited: its comprehension review is the heard question
  const es = COURSES.es, q = 'es02:como_te_llamas';
  const qs = blank(es);
  for (const r of es.replies[q]) if (r.id) qs.intro[r.id] = NOW - 40 * DAY;
  qs.cards[cid(q, 'prod')] = card({ s: 40, due: NOW + 20 * DAY });
  qs.cards[cid(q, 'comp')] = card();
  assert.equal(creditable(es, qs, cid(q, 'comp'), NOW, ME), false);
  // letters, receptive items and conversation lines have one card: nothing to credit from
  assert.equal(creditable(ZZ, setup(), cid('zz01:que_te_pongo', 'comp'), NOW, ME), false);
});

// ── leeches ─────────────────────────────────────────────────────────────────────────────────────────
test('leeches: a failed card comes back at most twice a session; from four lapses a contrast card goes first', () => {
  assert.equal(MAX_RETRIES, 2);
  assert.equal(LEECH, 4);
  const id = cid('zz02:la_cuenta', 'prod');
  const setup = (lapses) => {
    const cs = blank(ZZ);
    for (const it of ZZ.items) cs.intro[it.id] = NOW - 40 * DAY;
    cs.cards[id] = card({ lapses, reps: 9, s: 3 });
    return cs;
  };
  const cs = setup(3);
  const s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  let now = NOW, step, misses = 0, contrasts = 0, order = [];
  while ((step = s.next({ now })) && order.length < 80) {
    order.push(step.kind === 'contrast' ? 'C' : step.cid === id ? 'X' : '.');
    if (step.kind === 'contrast') {
      contrasts++;
      assert.equal(step.miss.input, 'la cuenta por favo');
      s.finishContrast(step, {}, now);
      assert.ok(cs.miss[id].c, 'the miss is marked as contrasted');
      const next = s.queue.find((x) => x.cid === id);
      assert.ok(next && next.wait, 'the exercise after it waits: straight after the answer was shown it would be copied');
    } else if (step.kind === 'ex' && step.cid === id) {
      misses++;
      s.answer(step, { correct: false, rating: 1, input: 'la cuenta por favo' }, now);
      assert.equal(cs.miss[id].input, 'la cuenta por favo', 'the last wrong input is kept');
      assert.equal(cs.miss[id].ex, step.ex);
    } else if (step.kind === 'ex') s.answer(step, { correct: true, rating: 3 }, now);
    else if (step.kind === 'intro') s.finishIntro(step, {}, now);
    else if (step.kind === 'pattern') s.finishPattern(step, now);
    now += 15000;
  }
  assert.equal(misses, 3, `asked once and retried twice, not a third time: ${order.join('')}`);
  assert.equal(cs.cards[id].lapses, 4);
  assert.equal(contrasts, 1, 'the lapse that made it a leech: a contrast before its next showing (once a session)');
  assert.ok(order.indexOf('C') < order.lastIndexOf('X'));
  // next day: the last miss was after the contrast, so the next showing has one again
  assert.ok(needsContrast(cs, id));
  const s2 = new Session({ course: ZZ, cs, minutes: 10, now: NOW + DAY, rng: rngFrom(2), me: ME });
  const k = s2.queue.findIndex((x) => x.kind === 'contrast' && x.cid === id);
  assert.ok(k >= 0 && s2.queue[k + 1].cid === id, 'the contrast card comes right before the showing');
  // under four lapses: no contrast
  const young = setup(1);
  const s3 = new Session({ course: ZZ, cs: young, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const first = s3.queue.find((x) => x.cid === id);
  s3.answer(s3.pick(first), { correct: false, rating: 1, input: 'x' }, NOW);
  assert.ok(!s3.queue.some((x) => x.kind === 'contrast'));
});

test('contrast card: what it compares, and "my answer was right" only for a name or another wording', () => {
  const item = ZZ.byId['zz01:me_llamo'];
  const name = contrastOf(ZZ, item, { input: 'Me llamo Noa', ex: 'produce' });
  assert.equal(name.right, true, 'only the name differs');
  assert.ok(name.diff.target.some((w) => !w.ok && /Dani/.test(w.w)));
  assert.equal(contrastOf(ZZ, item, { input: 'soy dani', ex: 'speak' }).right, true, 'an alternative of the item');
  assert.equal(contrastOf(ZZ, item, { input: 'Me llamo Noa', ex: 'dictation' }).right, false, 'in a dictation only what was said is right');
  const tired = ZZ.byId['zz01:estoy_cansada'];
  assert.equal(contrastOf(ZZ, tired, { input: 'Soy cansada', ex: 'produce' }).right, false, 'a real mistake (the first word is no name)');
  assert.equal(contrastOf(ZZ, tired, { input: '', ex: 'read-recall' }).diff, null, 'nothing typed: the answer alone');
  // "my answer was right" forgives the lapse and forgets the miss
  const cs = blank(ZZ);
  const id = cid(item.id, 'prod');
  cs.cards[id] = card({ lapses: 5 });
  recordMiss(cs, id, { input: 'Me llamo Noa', ex: 'produce' }, NOW);
  const s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const c = s.queue.find((x) => x.kind === 'contrast');
  s.finishContrast(c, { right: true }, NOW);
  assert.equal(cs.cards[id].lapses, 4);
  assert.ok(!cs.miss[id]);
});

// ── the last miss and latency ───────────────────────────────────────────────────────────────────────
test('cs.miss: every wrong answer is kept per card, the newest 300, and survives the repair step', () => {
  const cs = blank(ZZ);
  for (let i = 0; i < MISS_MAX + 15; i++) recordMiss(cs, `zz01:k${i}|p`, { input: 'x' + i, ex: 'produce' }, NOW + i);
  assert.equal(Object.keys(cs.miss).length, MISS_MAX);
  assert.ok(!cs.miss['zz01:k0|p'] && cs.miss[`zz01:k${MISS_MAX + 14}|p`], 'the oldest go first');
  // a wrong pick is kept as the phrase picked (session.js passes picked.t), a give-up as ''
  const s = new Session({ course: ZZ, cs: blank(ZZ), minutes: 10, now: NOW, me: ME });
  s.cs.cards['zz01:hola|c'] = card();
  s.answer({ kind: 'ex', cid: 'zz01:hola|c', item: ZZ.byId['zz01:hola'], type: 'comp', ex: 'listen-mc' }, { correct: false, rating: 1, input: 'Adiós' }, NOW);
  assert.deepEqual(s.cs.miss['zz01:hola|c'], { input: 'Adiós', ts: NOW, ex: 'listen-mc' });
  const raw = { v: 1, ui: 'en', course: 'zz', courses: { zz: { ...s.cs, miss: { ...s.cs.miss, 'bad': { input: 'x', ts: 1 }, 'zz01:a|c': { input: 3, ts: 'no' }, 'zz01:b|p': { input: 'y', ts: 5, ex: 'speak', c: 9 } } } } };
  const back = sanitize(JSON.parse(JSON.stringify(raw))).courses.zz.miss;
  assert.deepEqual(back['zz01:hola|c'], { input: 'Adiós', ts: NOW, ex: 'listen-mc' });
  assert.deepEqual(back['zz01:b|p'], { input: 'y', ts: 5, ex: 'speak', c: 9 });
  assert.ok(!back.bad && !back['zz01:a|c']);
});

test('latency: a rolling median of the last five right first answers, per card, kept through the repair step', () => {
  const cs = blank(ZZ);
  const id = 'zz01:hola|p';
  assert.equal(noteLatency(cs, id, 5000), 5000);
  noteLatency(cs, id, 1000);
  assert.equal(noteLatency(cs, id, 9000), 5000);
  assert.equal(noteLatency(cs, id, 2000), 3500);
  for (const ms of [8000, 8000, 8000]) noteLatency(cs, id, ms);
  assert.deepEqual(cs.ext.sched.lat5[id], [9000, 2000, 8000, 8000, 8000]);
  assert.equal(cs.ext.lat[id], 8000);
  assert.equal(noteLatency(cs, id, NaN), null);
  assert.equal(noteLatency(cs, id, -5), null);
  // through the session: a right first answer with its latency, not a wrong one, not a retry
  const s = new Session({ course: ZZ, cs: blank(ZZ), minutes: 10, now: NOW, me: ME });
  for (const k of ['zz01:hola|p', 'zz02:un_cafe|p']) s.cs.cards[k] = card();
  const st = (k) => ({ kind: 'ex', cid: k, item: ZZ.byId[parseCid(k).itemId], type: 'prod', ex: 'produce' });
  s.answer(st('zz01:hola|p'), { correct: true, rating: 3, latency: 2400 }, NOW);
  s.answer(st('zz02:un_cafe|p'), { correct: false, rating: 1, latency: 900 }, NOW);
  assert.deepEqual(s.cs.ext.lat, { 'zz01:hola|p': 2400 });
  const raw = { v: 1, ui: 'en', course: 'zz', courses: { zz: { ...s.cs, ext: { ...s.cs.ext, lat: { ...s.cs.ext.lat, 'zz01:x|p': 'slow', bad: 3 } } } } };
  const back = sanitize(JSON.parse(JSON.stringify(raw))).courses.zz.ext;
  assert.deepEqual(back.lat, { 'zz01:hola|p': 2400 });
  assert.deepEqual(back.sched.lat5, { 'zz01:hola|p': [2400] });
});

// ── a second try ────────────────────────────────────────────────────────────────────────────────────
test('a spoken answer right only at the second try is rated hard, never good', () => {
  const s = new Session({ course: ZZ, cs: blank(ZZ), minutes: 10, now: NOW, me: ME, rng: () => 0.5 });
  const c0 = card({ s: 12 });
  s.cs.cards['zz01:hola|p'] = { ...c0 };
  s.cs.cards['zz02:un_cafe|p'] = { ...c0 };
  s.answer({ kind: 'ex', cid: 'zz01:hola|p', item: ZZ.byId['zz01:hola'], type: 'prod', ex: 'speak', spokenOnce: true }, { correct: true, rating: 3 }, NOW);
  s.answer({ kind: 'ex', cid: 'zz02:un_cafe|p', item: ZZ.byId['zz02:un_cafe'], type: 'prod', ex: 'speak' }, { correct: true, rating: 3 }, NOW);
  assert.deepEqual(s.cs.cards['zz01:hola|p'], review(c0, 2, NOW, () => 0.5));
  assert.deepEqual(s.cs.cards['zz02:un_cafe|p'], review(c0, 3, NOW, () => 0.5));
});

test('the retry after a close spoken answer names the contrast', () => {
  const pt = COURSES.pt, es = COURSES.es;
  assert.deepEqual(retryHint('Sou cansada', ['Estou cansada.'], pt), { kind: 'verb', said: 'Sou', want: 'Estou', pair: 'ser / estar' });
  assert.equal(retryHint('Estoy cansado', ['Estoy cansada.'], es).kind, 'ending');
  assert.equal(retryHint('Estoy cansado', ['Estoy cansada.'], es).said, 'cansado');
  assert.equal(retryHint('Tengo hambre', ['Estoy cansada.'], es), null, 'two words off: no single contrast');
  assert.equal(retryHint('blorp zzx', ['Estoy cansada.'], es), null, 'not words of the language: misheard');
  assert.equal(retryHint('', ['Hola'], es), null);
});

// ── Russian literacy ────────────────────────────────────────────────────────────────────────────────
test('Russian: dictation, then alternating with writing from the meaning; after three right dictations, reading or writing', () => {
  const tog = TOG;
  assert.equal(literacyWriting({ reps: 0, lapses: 0 }, tog), 'dictation');
  assert.equal(literacyWriting({ reps: 1, lapses: 0 }, tog), 'dictation');
  assert.equal(literacyWriting({ reps: 2, lapses: 0 }, tog), 'produce', 'from the third review: written from the meaning');
  assert.equal(literacyWriting({ reps: 3, lapses: 0 }, tog), 'dictation');
  assert.equal(literacyWriting({ reps: 4, lapses: 0 }, tog, 3), 'produce');
  assert.equal(literacyWriting({ reps: 5, lapses: 0 }, tog, 3), 'read-aloud', 'three right dictations: read instead');
  assert.equal(literacyWriting({ reps: 5, lapses: 0 }, { audio: true, mic: false }, 3), 'read-recall');
  assert.equal(literacyWriting({ reps: 5, lapses: 0 }, { audio: false, mic: true }, 0), 'produce', 'no sound: written from the meaning');
  const ru = COURSES.ru;
  const word = ru.items.find((i) => i.k !== 'l' && i.k !== 'r');
  const kinds = new Set();
  for (let reps = 0; reps < 8; reps++) kinds.add(pickExercise(word, 'prod', { reps, s: 5, lapses: 0 }, { course: ru, profile: ru.defaultProfile, tog, rng: rngFrom(reps) }));
  assert.deepEqual([...kinds].sort(), ['dictation', 'produce']);
  assert.equal(pickExercise(word, 'prod', { reps: 5, s: 5, lapses: 0 }, { course: ru, profile: ru.defaultProfile, tog, rng: rngFrom(1), force: 'write' }), 'dictation', 'a writing drill is unchanged');
  // the session counts right dictations and passes them on
  const cs = blank(ru);
  const id = cid(word.id, 'prod');
  cs.intro[word.id] = NOW - 30 * DAY;
  cs.cards[id] = card({ reps: 5 });
  const s = new Session({ course: ru, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  for (let i = 0; i < 3; i++) {
    s.graded.delete(id);
    s.answer({ kind: 'ex', cid: id, item: word, type: 'prod', ex: 'dictation' }, { correct: true, rating: 3 }, NOW);
  }
  assert.equal(cs.ext.sched.dict[id], 3);
  cs.cards[id] = card({ reps: 5 });
  assert.ok(['read-aloud', 'read-recall'].includes(s.pick({ kind: 'ex', cid: id, item: word, type: 'prod' }).ex));
});

test('Russian: letters and trap-free words do not count against the day\'s ceiling on new items', () => {
  const ru = COURSES.ru;
  const letter = ru.items.find((i) => i.k === 'l');
  assert.equal(freeItem(ru, letter), true);
  assert.equal(freeItem(ru, { t: 'мама', k: 'w' }), true, 'nothing in мама to get wrong');
  assert.equal(freeItem(ru, { t: 'молоко', k: 'w' }), false, 'unstressed о: a trap');
  assert.equal(freeItem(COURSES.es, COURSES.es.items[0]), false, 'only in the literacy course');
  const free = (it) => freeItem(ru, it);
  const plain = nextNewItems(ru, blank(ru), 4);
  const more = nextNewItems(ru, blank(ru), 4, { free, maxFree: 20 });
  assert.equal(plain.length, 4);
  assert.equal(more.filter((i) => !free(i)).length, Math.min(4, more.filter((i) => !free(i)).length));
  assert.ok(more.length > 4, `free items come on top (${more.length})`);
  assert.deepEqual(more.map((i) => i.id), ru.items.slice(0, more.length).map((i) => i.id), 'in the course order');
  // a day of play: the free ones are counted apart
  const cs = blank(ru);
  const s = new Session({ course: ru, cs, minutes: 10, now: NOW, rng: rngFrom(4), me: ME });
  let step, kinds = { new: 0, free: 0 };
  while ((step = s.next({ now: NOW + 3600e3 }) || (s.extend(NOW + 3600e3) ? s.next({ now: NOW + 3600e3 }) : null)) && s.served < 200) {
    if (step.kind === 'pattern') s.finishPattern(step, NOW);
    else if (step.kind === 'intro') kinds[s.finishIntro(step, {}, NOW)]++;
    else if (step.kind === 'ex') s.answer(step, { correct: true, rating: 3 }, NOW);
    else if (step.kind === 'story') s.finishStory(step, {}, NOW);
  }
  assert.ok(kinds.free > 0 && s.stats.freeNew === kinds.free);
  assert.equal(s.stats.newItems, kinds.new);
  assert.ok(s.stats.newItems <= s.newCap, 'the ceiling holds for the rest');
  // …but not without end: with the clock standing still (every first recall waits), at most as many again
  const still = blank(ru);
  const t = new Session({ course: ru, cs: still, minutes: 10, now: NOW, rng: rngFrom(5), me: ME });
  for (let i = 0; i < 300; i++) {
    const st = t.next({ now: NOW }) || (t.extend(NOW) ? t.next({ now: NOW }) : null);
    if (!st) break;
    if (st.kind === 'pattern') t.finishPattern(st, NOW);
    else if (st.kind === 'intro') t.finishIntro(st, {}, NOW);
    else if (st.kind === 'ex') t.answer(st, { correct: true, rating: 3 }, NOW);
  }
  assert.ok(t.stats.freeNew <= t.newCap && t.stats.newItems <= t.newCap, `free ${t.stats.freeNew}, counted ${t.stats.newItems}, ceiling ${t.newCap}`);
  assert.equal(new Session({ course: ru, cs: blank(ru), minutes: 10, now: NOW, me: ME, freeToday: 99 }).queue.filter((x) => x.free).length, 0, 'and per day');
  // the day's count: met, but the ceiling only sees the ones that count
  const k = new Date(NOW).toISOString();
  const saved = structuredClone(state.days);
  countNew(3, 'ru', NOW);
  countNew(5, 'ru', NOW, { free: true });
  assert.equal(newToday('ru', NOW), 3);
  state.days = saved;
  assert.ok(k);
});

// ── gender ─────────────────────────────────────────────────────────────────────────────────────────
test('gender: the other gender\'s sentence is never practised as one\'s own; a woman gets the feminine Hebrew prompt', () => {
  const m = ZZ.byId['zz01:estoy_cansado'], f = ZZ.byId['zz01:estoy_cansada'];
  assert.equal(m.twin, f.id);
  assert.equal(f.twin, m.id);
  const profile = ZZ.defaultProfile;
  assert.deepEqual(typesFor(m, profile, ZZ, { gender: 'f' }), ['comp']);
  assert.deepEqual(typesFor(f, profile, ZZ, { gender: 'f' }), ['comp', 'prod']);
  assert.deepEqual(typesFor(m, profile, ZZ, { gender: 'm' }), ['comp', 'prod']);
  assert.deepEqual(typesFor(f, profile, ZZ, { gender: 'm' }), ['comp']);
  for (const g of [undefined, 'x']) assert.deepEqual(typesFor(m, profile, ZZ, { gender: g }), ['comp', 'prod'], `gender ${g}: both`);
  assert.equal(otherGender(ZZ.byId['zz01:hola'], { gender: 'f' }), false);
  // cards made before the gender was set are no longer asked
  const cs = blank(ZZ);
  for (const it of ZZ.items) cs.intro[it.id] = NOW - 9 * DAY;
  for (const it of [m, f]) for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = card();
  const due = (me) => dueCards(ZZ, cs, NOW, me).map((d) => d.id);
  assert.ok(due({}).includes(cid(m.id, 'prod')));
  assert.ok(!due({ gender: 'f' }).includes(cid(m.id, 'prod')) && due({ gender: 'f' }).includes(cid(f.id, 'prod')));
  const s = new Session({ course: ZZ, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: { gender: 'f' } });
  assert.ok(!s.queue.some((x) => x.cid === cid(m.id, 'prod')));
  const drill = new Session({ course: ZZ, cs, minutes: 10, mode: 'speak', now: NOW, rng: rngFrom(1), me: { gender: 'f' } });
  assert.ok(!drill.queue.some((x) => x.cid === cid(m.id, 'prod')), 'nor in a speaking drill');
  // Hebrew prompts
  const q = ZZ.byId['zz01:hablas'];
  assert.equal(promptOf(q, 'he', { gender: 'f' }), 'את מדברת ספרדית?');
  assert.equal(promptOf(q, 'he', { gender: 'm' }), 'אתה מדבר ספרדית?');
  assert.equal(promptOf(q, 'he', {}), 'אתה מדבר ספרדית?');
  assert.equal(promptOf(q, 'en', { gender: 'f' }), 'Do you speak Spanish?');
  const known = blank(ZZ);
  for (const it of ZZ.items) known.intro[it.id] = NOW;
  const opts = buildChoices(ZZ.byId['zz01:hola'], { course: ZZ, cs: known, ui: 'he', rng: rngFrom(3), me: { gender: 'f' } });
  const all = new Set();
  for (let i = 0; i < 30; i++) for (const o of buildChoices(ZZ.byId['zz01:que_te_pongo'], { course: ZZ, cs: known, ui: 'he', rng: rngFrom(i), me: { gender: 'f' } })) all.add(o.text);
  assert.ok(all.has('את מדברת ספרדית?') && !all.has('אתה מדבר ספרדית?'), 'options in the feminine too');
  assert.equal(opts.length, 4);
  // real data: the courses pair their gendered items
  assert.ok(COURSES.pt.items.some((i) => i.twin), 'Portuguese has twins');
});

// ── pace setting ───────────────────────────────────────────────────────────────────────────────────
test('pace: 0.85 gives longer intervals than 0.90; the session and the repair step honour the setting', () => {
  assert.ok(intervalFor(10, 0.85) > 1.5 * intervalFor(10, 0.9));
  const c = card({ s: 20 });
  const steady = review(c, 3, NOW, () => 0.5), faster = review(c, 3, NOW, () => 0.5, { retention: 0.85 });
  assert.equal(steady.s, faster.s, 'the memory estimate is the same');
  assert.ok(faster.due > steady.due, 'only the next date moves');
  assert.equal(review(c, 3, NOW, () => 0.5, { retention: 0.5 }).due, steady.due, 'an unknown value falls back to steady');
  const s = new Session({ course: ZZ, cs: blank(ZZ), minutes: 10, now: NOW, me: ME, retention: 0.85, rng: () => 0.5 });
  assert.equal(s.retention, 0.85);
  s.cs.cards['zz01:hola|p'] = { ...c };
  s.answer({ kind: 'ex', cid: 'zz01:hola|p', item: ZZ.byId['zz01:hola'], type: 'prod', ex: 'produce' }, { correct: true, rating: 3 }, NOW);
  assert.equal(s.cs.cards['zz01:hola|p'].due, faster.due);
  assert.equal(new Session({ course: ZZ, cs: blank(ZZ), minutes: 10, now: NOW, me: ME }).retention, 0.9, 'steady by default');
  for (const [v, want] of [[0.85, 0.85], [0.9, 0.9], [0.7, 0.9], ['0.85', 0.9], [undefined, 0.9]]) {
    assert.equal(sanitize({ v: 1, settings: { retention: v } }).settings.retention, want, String(v));
  }
});

// ── track order ────────────────────────────────────────────────────────────────────────────────────
test('track: new items follow the learner\'s track first, then the rest of the course in order', () => {
  const es = COURSES.es;
  const cs = blank(es);
  cs.track = ['es05', 'es03', 'nope', 'es05'];
  assert.deepEqual(unitOrder(es, cs).slice(0, 3).map((u) => u.id), ['es05', 'es03', es.units[0].id]);
  assert.equal(unitOrder(es, cs).length, es.units.length, 'every unit once');
  const first = nextNewItems(es, cs, es.unitById.es05.items.length + 1);
  assert.deepEqual(first.map((i) => i.id), [...es.unitById.es05.items.map((i) => i.id), es.unitById.es03.items[0].id]);
  for (const it of es.unitById.es05.items) cs.intro[it.id] = NOW;
  assert.equal(nextNewItems(es, cs, 1)[0].id, es.unitById.es03.items[0].id);
  const s = new Session({ course: es, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  assert.equal(s.queue.find((x) => x.kind === 'intro').item.unit, 'es03');
  assert.equal(nextNewItems(es, { ...cs, track: null }, 1)[0].id, es.items[0].id, 'without a track: the course order');
  // kept through the repair step, cleaned
  const back = sanitize({ v: 1, ui: 'en', course: 'es', courses: { es: { ...blank(es), track: ['es05', 'es03', 5, 'es03', '<b>'] } } }).courses.es;
  assert.deepEqual(back.track, ['es05', 'es03']);
  assert.equal(sanitize({ v: 1, courses: { es: { ...blank(es), track: 'travel' } } }).courses.es.track, undefined);
});

// ── words lane ─────────────────────────────────────────────────────────────────────────────────────
const WORDS = [
  { key: 'mujer', t: 'mujer', en: 'woman', he: 'אישה', frame: 'Es una ___ muy simpática.', rank: 120, after: 'es01' },
  { key: 'casa', t: 'casa', en: 'house', he: 'בית', frame: 'Es mi ___.', rank: 50, after: 'es01' },
  { key: 'hombre', t: 'hombre', en: 'man', he: 'גבר', frame: 'Es un ___.', rank: 140, after: 'es01' },
  { key: 'perro', t: 'perro', en: 'dog', he: 'כלב', frame: 'Es un ___.', rank: 300, after: 'es01' },
  { key: 'tarde', t: 'tarde', en: 'afternoon', he: 'אחר הצהריים', frame: 'Buenas ___.', rank: 90, after: 'es30' },
  { key: 'bad', t: 'x', en: 'no frame', he: 'אין', frame: 'nothing to fill', rank: 1 },
];

test('words lane: receptive items from course.words, most frequent first, once their frame is known', () => {
  const es = buildCourse(esRaw, { words: WORDS });
  assert.deepEqual(es.wordItems.map((w) => w.id), ['es-w:casa', 'es-w:tarde', 'es-w:mujer', 'es-w:hombre', 'es-w:perro'], 'by rank; a word without a frame is left out');
  const w = es.byId['es-w:mujer'];
  assert.equal(w.k, 'r');
  assert.equal(w.say, 'Es una mujer muy simpática.', 'the sentence is what is heard');
  assert.deepEqual(typesFor(w, es.defaultProfile, es, ME), ['comp']);
  assert.ok(!es.items.includes(w) && !es.units.some((u) => u.items.includes(w)), 'never a unit item');
  const cs = blank(es);
  assert.deepEqual(nextWords(es, cs, 3), [], 'nothing before es01 is known');
  for (const it of es.unitById.es01.items) cs.intro[it.id] = NOW - DAY;
  // the lane opens with the first checkpoint: its units finished (every item met, in any order)
  assert.equal(WORDS_FROM_UNITS, EVERY, 'the first checkpoint\'s units');
  assert.deepEqual(nextWords(es, cs, 9), [], 'es01 is known, but the lane is not open yet');
  const first = es.units.slice(0, WORDS_FROM_UNITS);
  for (const u of first.slice(0, -1)) for (const it of u.items) cs.intro[it.id] = NOW - DAY;
  for (const it of first.at(-1).items.slice(1)) cs.intro[it.id] = NOW - DAY;
  assert.deepEqual([unitsFinished(es, cs), laneOpen(es, cs), nextWords(es, cs, 9).length], [WORDS_FROM_UNITS - 1, false, 0], 'one item short of it');
  cs.intro[first.at(-1).items[0].id] = NOW - DAY;
  assert.ok(laneOpen(es, cs) && !first.includes(es.unitById.es30));
  assert.deepEqual(nextWords(es, cs, 9).map((x) => x.id), ['es-w:casa', 'es-w:mujer', 'es-w:hombre', 'es-w:perro'], 'tarde waits for es30');
  // (any ten units: a learner placed further on, or who skipped a unit, has them too)
  const skipped = blank(es);
  for (const u of es.units.slice(1, WORDS_FROM_UNITS + 1)) for (const it of u.items) skipped.intro[it.id] = NOW - DAY;
  assert.ok(laneOpen(es, skipped) && nextWords(es, skipped, 9).length === 0, 'open, but casa\'s frame waits for es01');
  assert.equal(COURSES.es.wordItems.length, COURSES.es.words.length, 'the real files load');
});

test('words lane: one a day in the plan (up to three as it runs), on top of the unit items, never in their place', () => {
  const withWords = buildCourse(esRaw, { words: WORDS }), without = buildCourse(esRaw, { words: [] });
  // (a learner past the first checkpoint, where the lane opens: the rest of its units met earlier, none of their
  // cards due today)
  const opened = (cs) => {
    for (const u of withWords.units.slice(0, WORDS_FROM_UNITS)) {
      cs.units[u.id] ||= NOW - 20 * DAY;
      for (const it of u.items) {
        if (cs.intro[it.id]) continue;
        cs.intro[it.id] = NOW - 20 * DAY;
        for (const type of typesFor(it, cs.profile, withWords, ME)) cs.cards[cid(it.id, type)] = card({ due: NOW + 20 * DAY });
      }
    }
    return cs;
  };
  const make = () => { const cs = blank(withWords); for (const it of withWords.items.slice(0, 30)) { cs.intro[it.id] = NOW - 5 * DAY; cs.units[it.unit] = NOW - 5 * DAY; } return opened(cs); };
  const a = new Session({ course: withWords, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const b = new Session({ course: without, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const intros = (s) => s.queue.filter((x) => x.kind === 'intro');
  const words = intros(a).filter((x) => x.item.lane === 'words');
  assert.equal(WORDS_A_SESSION, 1);
  assert.equal(words.length, WORDS_A_SESSION, 'one word in the plan');
  assert.deepEqual(intros(a).filter((x) => !x.item.lane).map((x) => x.item.id), intros(b).map((x) => x.item.id), 'the same unit items');
  const lastUnit = Math.max(...intros(a).map((x, i) => (x.item.lane ? -1 : a.queue.indexOf(x))));
  assert.ok(a.queue.indexOf(words[0]) > lastUnit, 'after them');
  assert.ok(!a.queue.some((x) => x.kind === 'pattern' && !withWords.unitById[x.unit.id]), 'no explanation card for a word');
  // the day's count: none after three, one while room is left
  const lane = (o) => intros(new Session({ course: withWords, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME, ...o })).filter((x) => x.item.lane).length;
  assert.equal(lane({ wordsToday: WORDS_CAP }), 0);
  assert.equal(lane({ wordsToday: WORDS_CAP - 1 }), 1);
  // none before the lane opens (the first checkpoint's units), in the plan or once the day's work is done
  const before = blank(withWords);
  for (const it of withWords.items.slice(0, 30)) { before.intro[it.id] = NOW - 5 * DAY; before.units[it.unit] = NOW - 5 * DAY; }
  const shut = new Session({ course: withWords, cs: before, minutes: 10, now: NOW, rng: rngFrom(1), me: ME, newToday: 99 });
  assert.equal(intros(shut).filter((x) => x.item.lane).length, 0, 'not in the plan');
  shut.queue = [];
  assert.equal(shut.extendWords(), false, 'nor as the session runs');
  // MEAS-2: whatever the reviews (a day full of them still gets its word), but not while answers go badly
  const busy = make();
  for (const it of withWords.items.slice(0, 30)) for (const t of ['p', 'c']) busy.cards[`${it.id}|${t}`] = card();
  const full = new Session({ course: withWords, cs: busy, minutes: 10, now: NOW, rng: rngFrom(1), me: ME, recentAccuracy: 0.9 });
  assert.ok(full.queue.filter((x) => x.kind === 'ex').length >= Math.round(10 * full.pace), 'the reviews fill the day');
  assert.equal(intros(full).filter((x) => x.item.lane).length, 1, 'and the word still comes');
  // …while the reviews due are at most WORDS_LOAD times what the day holds: past that they are piling up, and a word
  // would only add to them (simulated: the cards left due at the session's end grew all year)
  const cap = Math.round(10 * full.pace);
  const pile = (n) => { const cs = make(); let k = 0; for (const it of withWords.items) { if (k >= n) break; for (const t of ['p', 'c']) if (k < n) { cs.intro[it.id] = NOW - 5 * DAY; cs.cards[`${it.id}|${t}`] = card(); k++; } } return cs; };
  const wordsWith = (n) => intros(new Session({ course: withWords, cs: pile(n), minutes: 10, now: NOW, rng: rngFrom(1), me: ME, recentAccuracy: 0.9 })).filter((x) => x.item.lane).length;
  assert.equal(wordsWith(Math.floor(WORDS_LOAD * cap)), 1, 'up to the ceiling: the word');
  assert.equal(wordsWith(Math.floor(WORDS_LOAD * cap) + 6), 0, 'past it: none today');
  // (the lane's own reviews do not count against the unit items' budget: the same unit items with them due)
  const laneDue = make();
  for (const it of withWords.wordItems) { laneDue.intro[it.id] = NOW - 5 * DAY; laneDue.cards[`${it.id}|c`] = card(); }
  const unitIds = (s) => intros(s).filter((x) => !x.item.lane).map((x) => x.item.id);
  assert.deepEqual(unitIds(new Session({ course: withWords, cs: laneDue, minutes: 10, now: NOW, rng: rngFrom(1), me: ME })), unitIds(b), 'the lane\'s reviews take no unit item\'s place');
  // …nor a unit review's: with more of the units' reviews due than the plan holds, the lane's (a fresh lane card is
  // weak, and would sort first) take only the room they leave — none here — and the word waits while its reviews
  // are left out; with room to spare they are in the plan, weakest first as ever, and the word comes
  const withLane = (cs) => { for (const it of withWords.wordItems.slice(0, 2)) { cs.intro[it.id] = NOW - 4 * DAY; cs.cards[`${it.id}|c`] = card({ s: 2, last: NOW - 4 * DAY }); } return cs; };
  const plan = (cs) => new Session({ course: withWords, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME, recentAccuracy: 0.9 });
  const reviews = (s) => s.queue.filter((x) => x.kind === 'ex'), laneWords = (s) => intros(s).filter((x) => x.item.lane).length;
  const over = plan(withLane(pile(cap + 10))), unitsOnly = plan(pile(cap + 10));
  assert.ok(dueCards(withWords, over.cs, NOW, ME).filter((d) => withWords.byId[parseCid(d.id).itemId].lane).length === 2, 'the lane\'s two are due');
  assert.equal(reviews(unitsOnly).length, cap);
  assert.deepEqual(reviews(over).map((x) => x.cid), reviews(unitsOnly).map((x) => x.cid), 'the same unit reviews: the lane\'s take none of their slots');
  assert.deepEqual([laneWords(over), laneWords(unitsOnly)], [0, 1], 'no new word while the lane\'s own reviews are left out');
  const roomy = plan(withLane(pile(cap - 10))), lanes = reviews(roomy).filter((x) => x.item.lane);
  assert.equal(lanes.length, 2, 'room to spare: the lane\'s reviews are in');
  const r = new Map(dueCards(withWords, roomy.cs, NOW, ME).map((d) => [d.id, d.r])), first = reviews(roomy).indexOf(lanes[0]);
  assert.ok(first < reviews(roomy).length - 2 && reviews(roomy).slice(0, first).every((x) => r.get(x.cid) <= r.get(lanes[0].cid)), 'weakest first, not last');
  assert.equal(laneWords(roomy), 1, 'and the word comes');
  assert.equal(lane({ recentAccuracy: WORDS_ACCURACY }), 1);
  assert.equal(lane({ recentAccuracy: WORDS_ACCURACY - 0.05 }), 0, 'not while answers go badly');
  // more as the session runs, once its plan is done and no unit item is left for today: up to the day's three
  const done = blank(withWords);
  for (const it of withWords.items) { done.intro[it.id] = NOW - 5 * DAY; done.units[it.unit] = NOW - 5 * DAY; }
  const more = new Session({ course: withWords, cs: done, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  for (let k = 0; k < 6; k++) {
    for (const st of more.queue.splice(0)) if (st.kind === 'intro') more.finishIntro(st, {}, NOW);
    if (!more.extend(NOW, { allowNew: true })) break;
  }
  assert.equal(more.stats.newWords, WORDS_CAP, 'three in all');
  // met: one comprehension card, counted as a word, heard first then recalled
  const step = words[0];
  assert.equal(a.finishIntro(step, {}, NOW), 'word');
  assert.equal(a.stats.newWords, 1);
  assert.equal(a.stats.newItems, 0);
  assert.ok(a.cs.cards[`${step.item.id}|c`] && !a.cs.cards[`${step.item.id}|p`]);
  const ex = (reps) => pickExercise(step.item, 'comp', { reps, s: reps ? 5 : 0 }, { course: withWords, profile: withWords.defaultProfile, tog: TOG, rng: rngFrom(1) });
  assert.equal(ex(0), 'listen-mc');
  assert.equal(ex(3), 'listen-recall');
  const opts = buildChoices(step.item, { course: withWords, cs: a.cs, ui: 'en', rng: rngFrom(2), me: ME });
  assert.equal(new Set(opts.map((o) => o.text)).size, 4);
  assert.ok(opts.filter((o) => o.correct).length === 1);
  // the card survives the repair step
  const back = sanitize(JSON.parse(JSON.stringify({ v: 1, ui: 'en', course: 'es', courses: { es: a.cs } }))).courses.es;
  assert.ok(back.cards[`${step.item.id}|c`]);
  // the store's day count
  const saved = structuredClone(state.days);
  countWords(2, 'es', NOW);
  assert.equal(wordsToday('es', NOW), 2);
  assert.equal(sanitize({ v: 1, days: state.days }).days[Object.keys(state.days).find((k) => state.days[k].wordsBy)].wordsBy.es, 2);
  state.days = saved;
});

// ── the gain, measured ─────────────────────────────────────────────────────────────────────────────
// A learner who does ten minutes a day, every day: a reviewed card is remembered with the probability the
// model gives it, a first recall with 0.85; every step costs a fixed number of seconds. (The full-year run
// against the previous engine is in the W1-E report: months 3–12, 2.02 → 2.40 new items a day.)
const COST = { 'listen-mc': 9, 'read-mc': 8, 'letter-mc': 6, 'letter-rev': 6, 'read-recall': 8, 'listen-recall': 10, cloze: 14, dictation: 16, produce: 18, speak: 12, 'answer-it': 15, 'read-aloud': 10, transform: 18 };
function simulate(course, days, { seed = 1, retention = null } = {}) {
  const rng = rngFrom(seed), memory = rngFrom(seed * 7 + 3);
  const cs = blank(course);
  let now = new Date('2026-03-01T08:00:00').getTime();
  cs.started = now;
  const out = [];
  const log = [];
  for (let d = 0; d < days; d++) {
    const rows = log.slice(-40);
    const acc = rows.length < 15 ? null : rows.filter(Boolean).length / rows.length;
    const s = new Session({ course, cs, minutes: 10, now, rng, recentAccuracy: acc, me: ME, retention });
    let elapsed = 0, intros = 0, words = 0;
    while (elapsed < 600000) {
      const allowNew = 600000 - elapsed > 90000;
      const step = s.next({ allowNew, now }) || (s.extend(now, { allowNew }) ? s.next({ allowNew, now }) : null);
      if (!step) break;
      let sec = 14;
      if (step.kind === 'pattern') { s.finishPattern(step, now); sec = 30; }
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); sec = 120; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); intros++; if (step.item.lane === 'words') words++; sec = 12; }
      else if (step.kind === 'contrast') { s.finishContrast(step, {}, now); sec = 12; }
      else if (step.kind === 'reply') { s.finishReply(step, { rating: 3 }, now); sec = 100; }
      else {
        const c = cs.cards[step.cid];
        const ok = memory() < (c.reps ? cardR(c, now) : 0.85);
        s.answer(step, { correct: ok, rating: ok ? 3 : 1, input: ok ? '' : 'x' }, now);
        if (!step.item.x) log.push(ok);
        sec = (COST[step.ex] || 14) + (ok ? 0 : 6);
      }
      elapsed += sec * 1000;
      now += sec * 1000;
    }
    out.push({ intros, words, credited: s.stats.credited + s.stats.implied, kept: s.stats.kept, due: dueCards(course, cs, now, ME).length, ms: elapsed });
    now = dayStart(now) + DAY + 8 * 3600000;
  }
  return { out, cs };
}

test('simulation: at ten minutes a day, comprehension of solid items is credited and new items keep coming', () => {
  // (the units alone, as this was measured: the words lane, on top, is checked below)
  const { out } = simulate(buildCourse(esRaw, { words: [] }), 90);
  const month = (m) => out.slice(m * 30, m * 30 + 30);
  const avg = (list, f) => list.reduce((a, x) => a + f(x), 0) / list.length;
  const third = month(2);
  assert.ok(avg(third, (x) => x.credited) >= 3, `credits a day in month 3: ${avg(third, (x) => x.credited).toFixed(1)}`);
  assert.ok(avg(third, (x) => x.kept) > 0, 'some are kept as listening checks');
  // (2.46 when the early units had no drills or messages; with them, ~12% of month-3 time goes to grammar
  // drills and ~5% to messages — 2.27 in this run, 2.0-2.3 across seeds)
  assert.ok(avg(third, (x) => x.intros) >= 2.2, `new items a day in month 3: ${avg(third, (x) => x.intros).toFixed(2)}`);
  assert.ok(Math.max(...out.slice(30).map((x) => x.due)) <= 60, 'the backlog after a session stays small');
  assert.ok(out.every((x) => x.ms <= 11 * 60000), 'ten minutes a day');
  // (the faster pace, 0.85, adds more again over a year — 2.69 a day in months 3–12 — but within three months
  // one run is too noisy to show it: the pace test above checks the intervals instead)
  // With the words lane filled (data/es-words.js), its word comes on top once the lane opens at the first checkpoint
  // (day 46–48 here, seeds 1–4): none in the first weeks, 0.67–0.83 a day in month 3, and the unit items keep most
  // of their pace — their reviews come first, but their time is shared with the lane's, which are at their most in
  // its first weeks (1.93–2.23 a day against 2.03–2.33 without it over seeds 1–4: 88–100%); the backlog stays small.
  const lane = simulate(COURSES.es, 90).out, third2 = lane.slice(60, 90);
  assert.ok(lane.slice(0, 30).every((x) => x.words === 0), 'none in the first month: the lane is not open yet');
  const words = avg(third2, (x) => x.words), units = avg(third2, (x) => x.intros - x.words);
  assert.ok(words >= 0.5, `lane words a day in month 3: ${words.toFixed(2)}`);
  assert.ok(units >= 0.8 * avg(third, (x) => x.intros), `unit items a day in month 3 with the lane: ${units.toFixed(2)} (without: ${avg(third, (x) => x.intros).toFixed(2)})`);
  assert.ok(Math.max(...lane.slice(30).map((x) => x.due)) <= 60, 'the backlog after a session stays small with the lane');
  assert.ok(lane.every((x) => x.ms <= 11 * 60000), 'ten minutes a day with the lane');
});

// ════ Pass 2: new practice kinds (B2 answer-it and Quick questions, B8 own items, B9 the learner's name,
// B10 a message to answer, B12 transformation drills) and the courses.js pair-swap fix ══════════════════

// A small course of its own with drills, a message to answer, questions with answers and a conversation.
const YY_STORIES = {
  yy01: {
    title: { en: 'Hello', he: 'שלום' },
    lines: [
      { who: 'Ana', t: 'Oi, Pedro! Tudo bem?', en: 'Hi, Pedro! All good?', he: 'היי, פדרו! הכול טוב?' },
      { who: 'Pedro', t: 'Tudo bem. Fala mais devagar, por favor!', en: 'All good. Speak more slowly, please!', he: 'הכול טוב. דברי לאט יותר, בבקשה!', use: true },
    ],
    questions: [],
  },
};
const YY = buildCourse({
  id: 'yy', lang: 'pt-BR', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  replies: {
    'yy01:como_vai': ['yy01:tudo_bem', { t: 'Bem, obrigado.', en: 'Fine, thanks.', he: 'טוב, תודה.' }],
    'yy01:estou_cansada': ['yy01:por_que'],
    'yy02:onde_mora': ['yy02:moro_em'],
  },
  units: [
    {
      id: 'yy01', title: { en: 'One', he: 'אחת' }, pattern: { en: '[[falo]] = I speak.', he: '[[falo]] = אני מדבר.' },
      items: [
        ['como_vai', 'Como vai?', 'How are you?', 'מה שלומך?'],
        ['tudo_bem', 'Tudo bem.', 'All good.', 'הכול טוב.'],
        ['estou_cansada', 'Estou cansada.', "I'm tired. (woman speaking)", 'אני עייפה.'],
        ['por_que', 'Por quê?', 'Why?', 'למה?'],
        ['fala_devagar', 'Fala mais devagar, por favor.', 'Speak more slowly, please.', 'דבר לאט יותר, בבקשה.', { alt: ['Fale mais devagar, por favor.'] }],
        ['me_chamo', 'Me chamo Dani.', 'My name is Dani.', 'קוראים לי דני.'],
      ],
      drills: [
        { id: 'eu_falo', cue: { en: 'Say it about yourself.', he: 'אמרו את זה על עצמכם.' }, from: 'Ele fala português.', to: 'Eu falo português.' },
        { id: 'eu_moro', cue: { en: 'Say it about yourself.', he: 'אמרו את זה על עצמכם.' }, from: 'Ele mora aqui.', to: 'Eu moro aqui.', alt: ['Moro aqui.'] },
        { id: 'nao', cue: { en: 'Say the opposite.', he: 'אמרו את ההפך.' }, from: 'Eu falo inglês.', to: 'Eu não falo inglês.' },
        { id: 'voce', cue: { en: 'Ask Ana.', he: 'שאלו את אנה.' }, from: 'Ele fala inglês.', to: 'Você fala inglês?' },
        { id: 'BAD id', from: 'x', to: 'y' },
      ],
      reply: {
        from: { who: 'Ana', t: 'Oi! Tudo bem? Você fala português?', en: 'Hi! All good? Do you speak Portuguese?', he: 'היי! הכול טוב? אתה מדבר פורטוגזית?' },
        task: { en: 'Say you speak a little, and ask how she is.', he: 'כתבו שאתם מדברים קצת, ושאלו מה שלומה.' },
        models: ['Falo um pouco. E você, tudo bem?', { t: 'Sim, um pouco! Como vai?', en: 'Yes, a little! How are you?', he: 'כן, קצת! מה שלומך?' }],
      },
    },
    {
      id: 'yy02', title: { en: 'Two', he: 'שתיים' }, pattern: { en: 'Two.', he: 'שתיים.' },
      items: [
        ['onde_mora', 'Onde você mora?', 'Where do you live?', 'איפה אתה גר?'],
        ['moro_em', 'Moro em Tel Aviv.', 'I live in Tel Aviv.', 'אני גר בתל אביב.'],
      ],
      drills: [{ id: 'ela', cue: { en: 'Say it about Ana.', he: 'אמרו את זה על אנה.' }, from: 'Eu moro aqui.', to: 'Ela mora aqui.' }],
      reply: { from: { who: 'Ana', t: 'Onde você mora?', en: 'Where do you live?', he: 'איפה אתה גר?' }, task: { en: 'Answer.', he: 'ענו.' }, models: ['Moro em Tel Aviv.'] },
    },
  ],
}, { stories: YY_STORIES });
const metAll = (course, cs, at = NOW - 30 * DAY) => {
  for (const it of course.items) {
    cs.intro[it.id] = at;
    cs.units[it.unit] = at;
    for (const ty of typesFor(it, cs.profile, course, ME)) cs.cards[cid(it.id, ty)] = card({ s: 40, due: NOW + 20 * DAY, last: NOW - 20 * DAY });
  }
  return cs;
};
const playAll = (s, now, { right = () => true, max = 200 } = {}) => {
  const served = [];
  let step;
  while (max-- > 0 && (step = s.next({ now }))) {
    served.push(step);
    if (step.kind === 'pattern') s.finishPattern(step, now);
    else if (step.kind === 'intro') s.finishIntro(step, {}, now);
    else if (step.kind === 'story') s.finishStory(step, { correct: 1, total: 1 }, now);
    else if (step.kind === 'contrast') s.finishContrast(step, {}, now);
    else if (step.kind === 'reply') s.finishReply(step, { rating: 3 }, now);
    else if (step.kind === 'ex') { const ok = right(step); s.answer(step, { correct: ok, rating: ok ? 3 : 1, input: ok ? '' : 'x' }, now); }
  }
  return served;
};

// ── transformation drills (B12) ───────────────────────────────────────────────────────────────────────
test('drills: each row is an item of its own — one production card, the sentence to change and the cue as prompt', () => {
  const ids = YY.drillItems.map((it) => it.id);
  assert.deepEqual(ids, ['yy01:d:eu_falo', 'yy01:d:eu_moro', 'yy01:d:nao', 'yy01:d:voce', 'yy02:d:ela'], 'a row without a proper id is left out');
  const d = YY.byId['yy01:d:eu_moro'];
  assert.equal(d.k, 'd');
  assert.equal(d.t, 'Eu moro aqui.');
  assert.equal(d.from, 'Ele mora aqui.');
  assert.deepEqual(d.alt, ['Moro aqui.']);
  assert.equal(promptOf(d, 'he', ME), 'אמרו את זה על עצמכם.', 'the cue is the prompt');
  assert.ok(!YY.items.includes(d) && !YY.unitById.yy01.items.includes(d), 'never a unit item: never introduced');
  for (const profile of [{ listen: 0, read: 0, speak: 0, write: 0 }, { listen: 2, read: 2, speak: 2, write: 2 }, { listen: 0, read: 0, speak: 2, write: 0 }]) {
    assert.deepEqual(typesFor(d, profile, YY, ME), ['prod'], JSON.stringify(profile));
  }
  for (const force of [undefined, 'speak', 'write']) {
    assert.equal(pickExercise(d, 'prod', { reps: 0, s: 0 }, { course: YY, profile: YY.defaultProfile, tog: TOG, rng: rngFrom(1), force }), 'transform');
  }
  assert.deepEqual(exSkills('transform', YY, 'speak'), ['speak']);
  assert.deepEqual(exSkills('transform', YY, 'write'), ['write']);
  // the real content: French, Italian and Portuguese units from 09 have drills
  for (const id of ['fr', 'it', 'pt']) {
    const c = COURSES[id];
    assert.ok(c.drillItems.length >= 8, `${id}: ${c.drillItems.length} drills`);
    assert.ok(c.drillItems.every((it) => /^[a-z]{2}\d\d:d:[a-z0-9_]+$/.test(it.id) && c.byId[it.id] === it && it.t && it.from && it.cue.en && it.cue.he));
  }
  // a drill answer is graded like any production: the to-sentence or an alternative
  assert.equal(checkTyped('moro aqui', [d.t, ...d.alt], { lang: YY.lang, lexicon: YY.lexicon }).result, 'ok');
  assert.equal(checkTyped('Ele mora aqui.', [d.t, ...d.alt], { lang: YY.lang, lexicon: YY.lexicon }).result, 'wrong');
});

test('drills: released once the unit\'s story is done, three a day in teaching order, never in a catch-up or an overloaded day', () => {
  const cs = metAll(YY, blank(YY));
  cs.intro['yy02:moro_em'] = NOW; // (yy02 has no story: its drills wait for the day after its last item)
  const unit = YY.unitById.yy01;
  assert.equal(drillsReady(unit, cs, NOW), false, 'the story is not done yet');
  let s = new Session({ course: YY, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  assert.ok(!s.queue.some((x) => x.item?.k === 'd'), 'no drill before the story');
  cs.stories = { yy01: { ts: NOW - 2 * DAY, ok: 1, n: 1 } };
  // a unit without a story: the day after its last item was met
  assert.equal(drillsReady(YY.unitById.yy02, cs, NOW), false);
  assert.equal(drillsReady(YY.unitById.yy02, cs, NOW + DAY), true);
  // the short way back after days away releases nothing
  new Session({ course: YY, cs, minutes: 3, now: NOW, rng: rngFrom(1), me: ME, catchUp: true });
  assert.ok(!YY.drillItems.some((it) => cs.intro[it.id]));
  // (a few reviews are due: the warm-up)
  for (const it of YY.items.slice(0, 5)) cs.cards[cid(it.id, 'prod')] = card({ s: 6, reps: 3 });
  s = new Session({ course: YY, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const drills = s.queue.filter((x) => x.kind === 'ex' && x.item.k === 'd');
  assert.deepEqual(drills.map((x) => x.item.id), ['yy01:d:eu_falo', 'yy01:d:eu_moro', 'yy01:d:nao'], 'three, in order');
  assert.equal(s.stats.drills, DRILLS_A_DAY);
  assert.ok(drills.every((x) => x.type === 'prod' && cs.cards[x.cid].reps === 0));
  assert.ok(s.queue.indexOf(drills[0]) >= 3, 'not the first thing of the day');
  // released means met: the same day, nothing more; the next day the next three
  new Session({ course: YY, cs, minutes: 10, now: NOW + 3600e3, rng: rngFrom(1), me: ME });
  assert.equal(YY.drillItems.filter((it) => cs.intro[it.id]).length, 3);
  assert.deepEqual(releaseDrills(YY, cs, NOW + DAY).map((x) => x.id), ['yy01:d:voce', 'yy02:d:ela']);
  // played: said or written, graded, rescheduled; a miss comes back in the session
  const cs2 = metAll(YY, blank(YY));
  cs2.stories = { yy01: { ts: NOW - 2 * DAY, ok: 1, n: 1 } };
  const s2 = new Session({ course: YY, cs: cs2, minutes: 10, now: NOW, rng: rngFrom(3), me: ME });
  const served = playAll(s2, NOW, { right: (st) => st.item.id !== 'yy01:d:nao' });
  const seen = served.filter((x) => x.kind === 'ex' && x.item.k === 'd');
  assert.ok(seen.every((x) => x.ex === 'transform' && ['speak', 'write'].includes(x.how)), seen.map((x) => `${x.ex}/${x.how}`).join(' '));
  assert.equal(seen.filter((x) => x.item.id === 'yy01:d:nao').length, 1 + MAX_RETRIES, 'a missed drill comes back, at most twice');
  assert.ok(cs2.cards['yy01:d:eu_falo|p'].due > NOW && cs2.cards['yy01:d:eu_falo|p'].reps === 1);
  // a drill that is solid (DRILL_DONE days of stability) is retired: kept, but neither asked nor counted
  const done = { ...cs2, cards: { ...cs2.cards, 'yy01:d:eu_falo|p': card({ s: DRILL_DONE, reps: 3, due: NOW - DAY }), 'yy01:d:eu_moro|p': card({ s: DRILL_DONE - 1, reps: 3, due: NOW - DAY }) } };
  assert.equal(activeCard(YY, done, 'yy01:d:eu_falo|p', ME), false);
  assert.equal(activeCard(YY, done, 'yy01:d:eu_moro|p', ME), true);
  const dueIds = dueCards(YY, done, NOW, ME).map((c) => c.id);
  assert.ok(!dueIds.includes('yy01:d:eu_falo|p') && dueIds.includes('yy01:d:eu_moro|p'));
  // an overloaded day releases nothing
  const cs3 = metAll(YY, blank(YY));
  cs3.stories = { yy01: { ts: NOW - 2 * DAY, ok: 1, n: 1 } };
  for (let i = 0; i < 60; i++) cs3.cards[`yy01:x${i}|p`] = card();
  const heavy = new Session({ course: YY, cs: cs3, minutes: 10, now: NOW, rng: rngFrom(1), me: ME, recentAccuracy: 0.5 });
  assert.equal(heavy.stats.drills, 0);
  // drills say nothing about overload: left out of the accuracy that slows new items down
  const saved = state.log;
  state.log = Array.from({ length: 20 }, (_, i) => [NOW + i, 'yy', 'yy01:d:nao|p', 'transform', 1, 1]);
  assert.equal(recentAccuracy('yy'), null);
  state.log = saved;
  // the cards survive the repair step
  const back = sanitize(JSON.parse(JSON.stringify({ v: 1, ui: 'en', course: 'yy', courses: { yy: cs2 } }))).courses.yy;
  assert.ok(back.cards['yy01:d:eu_falo|p'] && back.intro['yy01:d:eu_falo']);
});

// ── answer-it for solid items (B2) ────────────────────────────────────────────────────────────────────
test('answer-it: about half of the speaking reviews of a solid item with a met answer are the heard question, answered', () => {
  const q = YY.byId['yy01:como_vai'];
  const replies = [YY.byId['yy01:tudo_bem']];
  const pick = (c, o = {}) => pickExercise(q, 'prod', c, { course: YY, profile: { listen: 2, read: 2, speak: 0, write: 2 }, tog: TOG, rng: rngFrom(1), replies, ...o });
  const solid = Array.from({ length: 10 }, (_, reps) => pick({ reps, lapses: 0, s: 30 }));
  assert.equal(solid.filter((x) => x === 'answer-it').length, 5, solid.join(' '));
  assert.ok(solid.every((x) => ['answer-it', 'speak'].includes(x)), 'the other half is said from the meaning');
  for (const [c, o, why] of [
    [{ reps: 4, lapses: 0, s: SOLID - 1 }, {}, 'not yet solid'],
    [{ reps: 4, lapses: 0, s: 30 }, { replies: [] }, 'no answer met'],
    [{ reps: 4, lapses: 0, s: 30 }, { tog: { audio: false, mic: true } }, 'no sound'],
    [{ reps: 4, lapses: 0, s: 30 }, { force: 'write' }, 'a writing drill'],
  ]) assert.notEqual(pick(c, o), 'answer-it', why);
  // a statement with rejoinders counts as well ("Estou cansada." → "Por quê?")
  assert.equal(pickExercise(YY.byId['yy01:estou_cansada'], 'prod', { reps: 2, lapses: 0, s: 30 }, { course: YY, profile: { listen: 2, read: 2, speak: 0, write: 2 }, tog: TOG, rng: rngFrom(1), replies: [YY.byId['yy01:por_que']] }), 'answer-it');
  // in a session: the step carries what can be said and what is accepted
  const cs = metAll(YY, blank(YY, { listen: 2, read: 2, speak: 0, write: 2 }));
  cs.cards[cid(q.id, 'prod')] = card({ s: 30, reps: 6, lapses: 0 });
  const s = new Session({ course: YY, cs, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const step = s.queue.find((x) => x.cid === cid(q.id, 'prod'));
  s.pick(step);
  assert.equal(step.ex, 'answer-it');
  assert.deepEqual(step.replies.map((r) => r.t), ['Tudo bem.', 'Bem, obrigado.']);
});

// ── Quick questions (B2, mode qa) ─────────────────────────────────────────────────────────────────────
test('quick questions: every met question with a met answer, due or not, heard and answered, with a normal review', () => {
  assert.ok(MODES.includes('qa'));
  const cs = metAll(YY, blank(YY));
  delete cs.intro['yy02:moro_em']; // its question has no answer the learner has met
  delete cs.cards['yy02:moro_em|c']; delete cs.cards['yy02:moro_em|p'];
  delete cs.intro['yy01:fala_devagar']; // (not a question: never in the list anyway)
  const list = quickQuestions(YY, cs, ME, NOW).map((x) => x.item.id);
  assert.deepEqual(list.sort(), ['yy01:como_vai', 'yy01:estou_cansada']);
  assert.equal(drillCount(YY, cs, 'qa', ME), 2);
  const before = structuredClone(cs.cards);
  const s = new Session({ course: YY, cs, minutes: 5, mode: 'qa', now: NOW, rng: rngFrom(1), me: ME });
  assert.equal(s.mode, 'qa');
  assert.ok(s.queue.every((x) => x.kind === 'ex'), 'nothing new, no story, no message');
  const served = playAll(s, NOW);
  assert.deepEqual(served.map((x) => x.ex), ['answer-it', 'answer-it']);
  for (const x of served) {
    assert.equal(x.type, 'comp', 'the card a heard question reviews');
    assert.ok(cs.cards[x.cid].reps === before[x.cid].reps + 1 && cs.cards[x.cid].last === NOW, 'reviewed although not due');
  }
  // with the sound off the step stays (the question is read), and the comprehension card is used
  // unless the profile has none: then the production card
  const quiet = new Session({ course: YY, cs: metAll(YY, blank(YY)), minutes: 5, mode: 'qa', now: NOW, rng: rngFrom(1), me: ME, tog: { audio: false, mic: false } });
  assert.ok(playAll(quiet, NOW).every((x) => x.ex === 'answer-it'));
  const talker = metAll(YY, blank(YY, { listen: 2, read: 2, speak: 0, write: 0 }));
  assert.ok(quickQuestions(YY, talker, ME, NOW).every((x) => parseCid(x.id).type === 'prod'));
  // nothing met yet: an empty round
  assert.equal(new Session({ course: YY, cs: blank(YY), minutes: 5, mode: 'qa', now: NOW, rng: rngFrom(1), me: ME }).queue.length, 0);
  // as steps for another screen's plan (a Talk tab filler): answered by ear in a daily session too
  const steps = quickSteps(YY, metAll(YY, blank(YY)), { me: ME, now: NOW, n: 1 });
  assert.equal(steps.length, 1);
  assert.ok(steps[0].qa && steps[0].kind === 'ex');
  const daily = new Session({ course: YY, cs: metAll(YY, blank(YY)), minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  assert.equal(daily.pick({ ...steps[0] }).ex, 'answer-it');
});

// ── a message to answer in writing (B10) ──────────────────────────────────────────────────────────────
test('reply: the unit\'s message the day after its story, then every few days; the comparison reschedules it', () => {
  const u = YY.unitById.yy01;
  assert.equal(u.reply.from.who, 'Ana');
  assert.deepEqual(u.reply.models.map((m) => m.t), ['Falo um pouco. E você, tudo bem?', 'Sim, um pouco! Como vai?'], 'a model may be a plain string');
  assert.equal(u.reply.models[0].en, '');
  const cs = metAll(YY, blank(YY));
  // yy02 has no story: its message waits for the day after its last item
  cs.intro['yy02:moro_em'] = NOW;
  assert.equal(nextReply(YY, cs, NOW), null, 'the story is not done yet');
  cs.stories = { yy01: { ts: NOW, ok: 1, n: 1 } };
  assert.equal(nextReply(YY, cs, NOW), null, 'not on the day of the story');
  const tomorrow = dayStart(NOW) + DAY + 9 * 3600e3;
  assert.equal(nextReply(YY, cs, tomorrow)?.id, 'yy01');
  // in the plan: one step, in the middle, about two minutes
  const s = new Session({ course: YY, cs, minutes: 10, now: tomorrow, rng: rngFrom(1), me: ME });
  const steps = s.queue.filter((x) => x.kind === 'reply');
  assert.equal(steps.length, 1);
  assert.equal(steps[0].unit.id, 'yy01');
  assert.ok(steps[0].ms >= 60000);
  // answering it: it fits → back in REPLY_EVERY days at the earliest; points as for a self-checked answer
  s.answer(steps[0], { correct: true, rating: 3 }, tomorrow); // (not a card: nothing happens)
  const xp = s.finishReply(steps[0], { rating: 3 }, tomorrow);
  assert.equal(xp, 4);
  assert.equal(s.stats.replies, 1);
  assert.equal(s.stats.steps.reply, 1);
  const c = cs.ext.reply.cards.yy01;
  assert.ok(c.reps === 1 && c.due >= dayStart(tomorrow) + REPLY_EVERY * DAY, 'every few days');
  assert.equal(cs.ext.reply.last, tomorrow);
  // no other message for REPLY_EVERY days, even though yy02's is due by then
  assert.equal(nextReply(YY, cs, tomorrow + DAY), null);
  assert.equal(nextReply(YY, cs, tomorrow + REPLY_EVERY * DAY)?.id, 'yy02');
  // "it does not fit" also waits a few days (the message itself is the same)
  s.finishReply({ kind: 'reply', unit: YY.unitById.yy02 }, { rating: 1 }, tomorrow + REPLY_EVERY * DAY);
  assert.ok(cs.ext.reply.cards.yy02.due >= dayStart(tomorrow + REPLY_EVERY * DAY) + REPLY_EVERY * DAY);
  // not in a catch-up, not in a short session, not for a learner who speaks and writes well already
  const fresh = () => { const x = metAll(YY, blank(YY)); x.stories = { yy01: { ts: NOW - 3 * DAY, ok: 1, n: 1 } }; return x; };
  assert.ok(!new Session({ course: YY, cs: fresh(), minutes: 3, now: NOW, rng: rngFrom(1), me: ME, catchUp: true }).queue.some((x) => x.kind === 'reply'));
  assert.ok(!new Session({ course: YY, cs: fresh(), minutes: 4, now: NOW, rng: rngFrom(1), me: ME }).queue.some((x) => x.kind === 'reply'));
  const fluent = fresh(); fluent.profile = { listen: 0, read: 0, speak: 2, write: 2 };
  assert.equal(nextReply(YY, fluent, NOW), null);
  // the schedule survives the repair step; damaged entries do not
  const raw = JSON.parse(JSON.stringify({ v: 1, ui: 'en', course: 'yy', courses: { yy: cs } }));
  raw.courses.yy.ext.reply.cards['bad id!'] = { s: 1 };
  raw.courses.yy.ext.reply.cards.yy09 = 'x';
  const back = sanitize(raw).courses.yy.ext.reply;
  assert.deepEqual(Object.keys(back.cards).sort(), ['yy01', 'yy02']);
  assert.equal(back.last, cs.ext.reply.last);
  assert.equal(sanitize({ v: 1, courses: { yy: { ext: { reply: 7 } } } }).courses.yy.ext.reply, undefined);
  // the real content: every French, Italian and Portuguese unit from 09 has a message with models
  for (const id of ['fr', 'it', 'pt']) assert.ok(COURSES[id].units.filter((x) => x.reply).every((x) => x.reply.models.length && x.reply.from.t && x.reply.task.en && x.reply.task.he));
});

// ── the learner's own sentences (B3, B8) ──────────────────────────────────────────────────────────────
test('own items: a sentence of the learner\'s own becomes an item with both cards, marked as theirs, and survives the repair step', () => {
  const es = buildCourse(esRaw, { words: [] }); // (a course object of its own: registering changes it)
  const cs = blank(es);
  assert.equal(addOwnItem(es, { t: '   ' }, { cs, now: NOW }), null, 'no text, no item');
  const it = addOwnItem(es, { t: 'Necesito  un médico.', en: 'I need a doctor.', he: 'אני צריך רופא.', from: 'talk' }, { cs, now: NOW });
  assert.match(it.id, /^es-own:[a-z0-9_]+$/);
  assert.equal(it.unit, 'es-own');
  assert.equal(it.t, 'Necesito un médico.');
  assert.ok(it.own && it.from === 'talk' && it.k === 's');
  assert.ok(!es.items.includes(it) && es.byId[it.id] === it);
  for (const ty of ['comp', 'prod']) {
    const c = cs.cards[cid(it.id, ty)];
    assert.ok(c && c.reps === 0 && c.due === dayStart(NOW) + DAY, `${ty}: due tomorrow — today it would be copied`);
    assert.match(cid(it.id, ty), /\|[cp]$/);
  }
  assert.ok(!dueCards(es, cs, NOW, ME).some((d) => d.id.startsWith('es-own')));
  assert.equal(dueCards(es, cs, dayStart(NOW) + DAY + 3600e3, ME).filter((d) => d.id.startsWith('es-own')).length, 2);
  // the same sentence again is the same item; a meaning given later fills in a missing one
  const bare = addOwnItem(es, { t: 'Me duele la cabeza.' }, { cs, now: NOW + 1000 });
  assert.equal(addOwnItem(es, { t: 'me duele la cabeza' }, { cs, now: NOW + 2000 }).id, bare.id);
  assert.equal(cs.ext.own.items.length, 2);
  // without a meaning it cannot be asked from the meaning: heard and written down (or read aloud)
  assert.deepEqual(typesFor(bare, cs.profile, es, ME), ['comp']);
  assert.equal(pickExercise(bare, 'comp', { reps: 2, s: 3 }, { course: es, profile: cs.profile, tog: TOG, rng: rngFrom(1) }), 'dictation');
  assert.equal(pickExercise(bare, 'comp', { reps: 2, s: 3 }, { course: es, profile: cs.profile, tog: { audio: false, mic: true }, rng: rngFrom(1) }), 'read-aloud');
  const named = addOwnItem(es, { t: 'Me duele la cabeza.', he: 'כואב לי הראש.' }, { cs, now: NOW + 3000 });
  assert.equal(named.he, 'כואב לי הראש.');
  assert.equal(named.en, 'כואב לי הראש.', 'one meaning stands in for the other');
  assert.deepEqual(typesFor(named, cs.profile, es, ME), ['comp', 'prod']);
  // played tomorrow like any item
  const later = dayStart(NOW) + DAY + 3600e3;
  const s = new Session({ course: es, cs, minutes: 10, now: later, rng: rngFrom(2), me: ME });
  assert.ok(s.queue.some((x) => x.kind === 'ex' && x.item.own));
  playAll(s, later);
  assert.ok(cs.cards[cid(it.id, 'prod')].reps === 1);
  // through the repair step (a backup, a reload), then rebuilt on a fresh course object
  const back = sanitize(JSON.parse(JSON.stringify({ v: 1, ui: 'en', course: 'es', courses: { es: cs } }))).courses.es;
  assert.deepEqual(back.ext.own.items.map((o) => o.t), ['Necesito un médico.', 'Me duele la cabeza.']);
  assert.ok(back.cards[cid(it.id, 'prod')] && back.intro[it.id]);
  const es2 = buildCourse(esRaw, { words: [] });
  assert.equal(es2.byId[it.id], undefined);
  syncOwn(es2, back);
  assert.equal(es2.byId[it.id].t, 'Necesito un médico.');
  assert.ok(dueCards(es2, back, later + 30 * DAY, ME).some((d) => d.id === cid(it.id, 'prod')), 'counted wherever cards are counted');
  // damaged rows are dropped; other notes of the package are kept
  const dirty = sanitize({ v: 1, courses: { es: { ext: { own: { items: [{ key: 'ok1', t: 'Hola.' }, { key: 'BAD', t: 'x' }, { key: 'ok2' }, { key: 'ok1', t: 'dup' }], note: 'kept' } } } } }).courses.es.ext.own;
  assert.deepEqual(dirty.items.map((o) => o.key), ['ok1']);
  assert.equal(dirty.note, 'kept');
  // taken away again: item, cards and miss
  cs.miss = { [cid(it.id, 'prod')]: { input: 'x', ts: NOW, ex: 'produce' } };
  assert.ok(removeOwnItem(es, it.key ?? it.id.split(':')[1], { cs }));
  assert.ok(!es.byId[it.id] && !cs.cards[cid(it.id, 'prod')] && !cs.intro[it.id] && !cs.miss[cid(it.id, 'prod')]);
  // the Wave 0 stub's argument order still works
  const old = addOwnItem(es, cs, { t: 'Una vez más.', en: 'Once more.' }, NOW + 5000);
  assert.ok(old && old.own && cs.cards[cid(old.id, 'prod')]);
  // the list is bounded
  assert.equal(OWN_MAX, 500);
  const many = blank(es);
  for (let i = 0; i < OWN_MAX + 3; i++) addOwnItem(es, { t: `Frase ${i}.`, en: `Sentence ${i}.` }, { cs: many, now: NOW + i * 1000 });
  assert.equal(many.ext.own.items.length, OWN_MAX);
  assert.equal(many.ext.own.items[0].t, 'Frase 3.', 'the oldest went first');
  assert.equal(Object.keys(many.cards).length, 2 * OWN_MAX);
  // with a course id it uses the saved state, and saves it
  const kept = state.courses.es;
  const got = addOwnItem('es', { t: 'Hasta pronto.', en: 'See you soon.', from: 'kit' }, { now: NOW });
  assert.ok(got && state.courses.es.ext.own.items.some((o) => o.t === 'Hasta pronto.'));
  removeOwnItem('es', got.id.split(':')[1]);
  assert.ok(!COURSES.es.byId[got.id]);
  if (kept) state.courses.es = kept; else delete state.courses.es;
  registerOwn(COURSES.es, []);
});

// ── the learner's own name (B9) ───────────────────────────────────────────────────────────────────────
test('name: "Dani" is shown as the learner\'s own name where it is written in the course\'s script', () => {
  const es = COURSES.es, ru = COURSES.ru;
  const item = es.byId['es02:me_llamo'] || es.items.find((i) => /\bDani\b/.test(i.t));
  assert.equal(withName('Me llamo Dani.', es, { name: 'Noa' }), 'Me llamo Noa.');
  assert.equal(withName('Me llamo Dani.', es, { name: 'נועה' }), 'Me llamo Dani.', 'a Hebrew-script name stays out of a Spanish sentence');
  assert.equal(withName('Me llamo Dani.', es, {}), 'Me llamo Dani.');
  assert.equal(withName('¿Dani? ¡Hola!', es, { name: 'Noa' }, { x: true }), '¿Dani? ¡Hola!', 'in a conversation line Dani is a character');
  assert.equal(withName('Меня зовут Dani.', ru, { name: 'Лена' }), 'Меня зовут Лена.');
  assert.equal(withName('Меня зовут Dani.', ru, { name: 'Lena' }), 'Меня зовут Dani.');
  // … and in a meaning, where the name is written in the interface language's script
  assert.equal(meaningWithName('My name is Dani.', 'en', { name: 'Noa' }), 'My name is Noa.');
  assert.equal(meaningWithName('קוראים לי דני.', 'he', { name: 'נועה' }), 'קוראים לי נועה.');
  // (a name in Latin letters, as the Spanish sentence shows it: isolated in the Hebrew line, FSI … PDI, the plain-text
  // <bdi> — tests/lazy.test.mjs, IP-m6, has the rest)
  assert.equal(meaningWithName('קוראים לי דני.', 'he', { name: 'Noa' }), 'קוראים לי \u2068Noa\u2069.');
  assert.equal(meaningWithName('My name is Dani.', 'en', { name: 'נועה' }), 'My name is Dani.', 'a Hebrew-script name stays out of an English meaning, as out of the Spanish sentence');
  assert.equal(meaningWithName('דניאל ודני', 'he', { name: 'נועה' }), 'דניאל ונועה', 'the word דני, with a joined prefix — not inside another word');
  assert.equal(meaningWithName('הדני', 'he', { name: 'נועה' }), 'הדני');
  // the contrast card compares with the learner's own name
  const c = contrastOf(es, item, { input: 'Me lamo Noa.', ts: NOW, ex: 'produce' }, { name: 'Noa' });
  assert.ok(c.diff.target.some((w) => /Noa/.test(w.w)) && !c.diff.target.some((w) => /Dani/.test(w.w)));
  assert.deepEqual(c.diff.target.filter((w) => !w.ok).map((w) => w.w.replace(/[^\p{L}]/gu, '')), ['llamo']);
});

// ── courses.js: pair swaps only where the word stands as in its item ──────────────────────────────────
test('courses: a one-word pair (Fala / Fale) is swapped only where the word stands as in its item, never into every line', () => {
  const story = (lines) => ({ title: { en: 't', he: 't' }, lines: lines.map((t, i) => ({ who: i % 2 ? 'Ana' : 'Rui', t, en: `line ${i} ${t}`, he: `שורה ${i}`, use: true })), questions: [] });
  const pt = buildCourse(ptRaw, { stories: { pt01: story(['E por que você fala português tão bem?', 'Desculpa. Fala mais devagar, por favor!', 'Fala inglês? Eu falo um pouco.']) } });
  const alts = Object.fromEntries(pt.unitById.pt01.transfer.map((it) => [it.t, it.alt]));
  assert.ok(alts['E por que você fala português tão bem?'], 'the line is practised');
  assert.ok(!alts['E por que você fala português tão bem?'].some((a) => /\bfale\b/i.test(a)), 'você fala is never "você fale"');
  assert.ok(alts['Desculpa. Fala mais devagar, por favor!'].includes('Desculpa. Fale mais devagar, por favor!'), 'the request may be either');
  assert.ok(!(alts['Fala inglês? Eu falo um pouco.'] || []).some((a) => /\bFale inglês/.test(a)), 'a question with the subject left out is not a request');
  // the same rule keeps the variants that belong: after the same word (ich hab / ich habe) …
  const de = buildCourse(deRaw, { stories: { de05: story(['Ich hab Zeit, und du?', 'Hab keine Angst, das ist gut.']) } });
  const dealts = Object.fromEntries(de.unitById.de05.transfer.map((it) => [it.t, it.alt]));
  assert.ok(dealts['Ich hab Zeit, und du?'].includes('Ich habe Zeit, und du?'));
  // … and a one-word item's other form anywhere (allí / allá)
  const es = buildCourse(esRaw, { stories: { es08: story(['Mi casa está allí, a la derecha.', 'Bueno, la estación está cerca.']) } });
  const esalts = Object.fromEntries(es.unitById.es08.transfer.map((it) => [it.t, it.alt]));
  assert.ok(esalts['Mi casa está allí, a la derecha.'].includes('Mi casa está allá, a la derecha.'));
});

// ── Russian look-alikes (B3, B11: course.look) ─────────────────────────────────────────────────────────
test('look-alikes: once the other word is taught it is always one of the options when reading', () => {
  const ru = COURSES.ru;
  const words = ru.items.filter((i) => i.k !== 'l' && i.words === 1).slice(0, 12);
  const [a, b] = words;
  const course = { ...ru, look: [[a.t.replace(/[.!?]/g, ''), b.t.replace(/[.!?]/g, '').toUpperCase()]] };
  assert.deepEqual([...lookAlikes(course, a)], [b.t.replace(/[.!?]/g, '').toLowerCase()]);
  assert.equal(lookAlikes(course, words[5]), null);
  assert.equal(lookAlikes(ru, a), ru.look.length ? lookAlikes(ru, a) : null);
  const cs = blank(ru);
  for (const it of ru.items.slice(0, 60)) cs.intro[it.id] = NOW - DAY;
  cs.intro[b.id] = NOW - DAY;
  for (let seed = 1; seed <= 12; seed++) {
    const opts = buildChoices(a, { course, cs, ui: 'en', rng: rngFrom(seed), me: ME });
    assert.ok(opts.some((o) => o.item.id === b.id), `seed ${seed}: the look-alike is an option`);
  }
  // not taught yet: not forced in
  delete cs.intro[b.id];
  let forced = 0;
  for (let seed = 1; seed <= 12; seed++) if (buildChoices(a, { course, cs, ui: 'en', rng: rngFrom(seed), me: ME }).some((o) => o.item.id === b.id)) forced++;
  assert.ok(forced < 12);
});

// ════ Review fixes: the contrast card compares what the exercise asked for, and offers "my answer was
// right" only for a name; a drill answered with its starting sentence is wrong ═══════════════════════════

// A German and an Italian course of their own: every noun has a capital, and so has the formal Sie / Lei.
const DE = buildCourse({
  id: 'dz', lang: 'de-DE', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: [{ id: 'dz01', title: { en: 'One', he: 'אחת' }, pattern: { en: 'Nouns.', he: 'שמות עצם.' }, items: [
    ['kaffee', 'der Kaffee', 'the coffee', 'הקפה'],
    ['tee', 'der Tee', 'the tea', 'התה'],
    ['wasser', 'Ich möchte ein Wasser.', "I'd like a water.", 'אני רוצה מים.'],
    ['milch', 'die Milch', 'the milk', 'החלב'],
    ['sprechen_sie', 'Sprechen Sie Englisch?', 'Do you speak English? (formal)', 'אתה מדבר אנגלית? (רשמי)'],
    ['sprichst_du', 'Sprichst du Deutsch?', 'Do you speak German?', 'אתה מדבר גרמנית?'],
    ['aus_israel', 'Ich komme aus Israel.', 'I come from Israel.', 'אני מישראל.'],
    ['heisse', 'Ich heiße Dani.', 'My name is Dani.', 'קוראים לי דני.'],
    ['wohne', 'Ich wohne in Tel Aviv.', 'I live in Tel Aviv.', 'אני גר בתל אביב.'],
  ] }],
});
const IT = buildCourse({
  id: 'iz', lang: 'it-IT', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: [{ id: 'iz01', title: { en: 'One', he: 'אחת' }, pattern: { en: 'Lei.', he: 'Lei.' }, items: [
    ['e_lei', 'E Lei?', 'And you? (formal)', 'ואתה? (רשמי)'],
    ['e_tu', 'E tu?', 'And you?', 'ואתה?'],
  ] }],
});

test('contrast card: "my answer was right" for a name or a place of the learner\'s own, never for a German noun or the formal Sie / Lei', () => {
  const right = (course, id, input, me = ME) => contrastOf(course, course.byId[id], { input, ex: 'produce' }, me).right;
  // real mistakes, whatever the capitals
  assert.equal(right(DE, 'dz01:kaffee', 'der Tee'), false, 'another noun of the course');
  assert.equal(right(DE, 'dz01:wasser', 'Ich möchte ein Milch.'), false);
  assert.equal(right(DE, 'dz01:sprechen_sie', 'Sprechen du Englisch?'), false, 'the formal Sie is no name');
  assert.equal(right(IT, 'iz01:e_lei', 'E tu?'), false, 'nor the formal Lei');
  assert.equal(right(DE, 'dz01:aus_israel', 'Ich komme aus Isreal.'), false, 'a misspelt place is not another place');
  assert.equal(right(DE, 'dz01:kaffee', 'der Kafee'), false, 'a misspelt noun is not a name');
  assert.equal(right(DE, 'dz01:aus_israel', 'Ich komme aus Deutsch.'), false, 'a word of the course is not a place');
  // names and places of the learner's own
  assert.equal(right(DE, 'dz01:aus_israel', 'Ich komme aus Haifa.'), true, 'a place that is no word of the course');
  assert.equal(right(DE, 'dz01:wohne', 'Ich wohne in Ramat Gan.'), true, 'a place of two words for another of two');
  assert.equal(right(DE, 'dz01:wohne', 'Ich wohne in Haifa.'), true, 'one word for two');
  assert.equal(right(DE, 'dz01:heisse', 'Ich heiße Noa.'), true, 'the learner\'s name for Dani');
  assert.equal(right(DE, 'dz01:heisse', 'Ich heiße Nao.', { name: 'Noa' }), false, 'a misspelling of the learner\'s own name');
  assert.equal(right(DE, 'dz01:heisse', 'Ich heiße Noa.', { name: 'Noa' }), true, 'the learner\'s own name, as the card shows it');
  // the real courses: a capitalised word of a sentence (a German noun, a formal "you", a name) swapped for
  // another word of the course is never offered as right
  let n = 0;
  for (const id of ['es', 'fr', 'it', 'pt', 'de']) {
    const c = COURSES[id];
    const pool = [...c.lexicon].filter((w) => /^\p{L}{3,}$/u.test(w)).sort();
    for (const it of c.items.slice(0, 400)) {
      const ws = it.t.split(' ');
      ws.forEach((w, k) => {
        const core = w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
        if (!k || !/^\p{Lu}\p{L}+$/u.test(core)) return;
        const other = pool[(n * 7919 + k) % pool.length];
        if (other === core.toLowerCase()) return;
        const input = ws.map((x, j) => (j === k ? x.replace(core, other[0].toUpperCase() + other.slice(1)) : x)).join(' ');
        const c2 = contrastOf(c, it, { input, ex: 'produce' }, ME);
        if (c2.right) assert.ok([it.t, ...it.alt, ...(it.hom || [])].some((a) => a.toLowerCase() === input.toLowerCase()), `${id} ${it.t} ← ${input}`);
        n++;
      });
    }
  }
  assert.ok(n > 100, `${n} swaps tried`);
});

test('contrast card: after a heard question, the answer is compared with one that fits; after a gap, the sentence with the word typed in it', () => {
  const q = YY.byId['yy01:como_vai'];
  const cs = blank(YY);
  cs.intro['yy01:tudo_bem'] = NOW - DAY;
  // an answer that does not fit: compared with the answer the course teaches, never with the question
  const a = contrastOf(YY, q, { input: 'Moro em Haifa.', ex: 'answer-it' }, ME, { cs });
  assert.equal(a.answer.t, 'Tudo bem.');
  assert.ok(!a.diff.target.some((w) => /Como|vai/.test(w.w)), 'the question is not shown as the right answer');
  assert.equal(a.right, false);
  // a near miss: the closest answer, word by word
  const b = contrastOf(YY, q, { input: 'Bem obrigada', ex: 'answer-it' }, ME, { cs });
  assert.equal(b.answer.t, 'Bem, obrigado.', 'the closest answer, a short one too');
  assert.deepEqual(b.diff.input.filter((w) => !w.ok).map((w) => w.w), ['obrigada']);
  // only the place differs from an answer: the learner's own place, right
  const where = contrastOf(YY, YY.byId['yy02:onde_mora'], { input: 'Moro em Haifa.', ex: 'answer-it' }, ME, { cs });
  assert.equal(where.answer.t, 'Moro em Tel Aviv.');
  assert.equal(where.right, true);
  // no answers listed: what was said, and nothing to compare
  assert.equal(contrastOf(YY, YY.byId['yy01:por_que'], { input: 'Sim', ex: 'answer-it' }, ME).diff, null);

  // a gap: the sentence with the word typed in it
  const es = ZZ.byId['zz01:estoy_cansada'];
  const g = contrastOf(ZZ, es, { input: 'Soy', ex: 'cloze', gap: 'Estoy' }, ME);
  assert.equal(g.said, 'Soy cansada.');
  assert.deepEqual(g.diff.target.filter((w) => !w.ok).map((w) => w.w), ['Estoy'], 'only the gap is marked');
  assert.equal(contrastOf(ZZ, es, { input: 'Estoy cansado', ex: 'cloze', gap: 'cansada' }, ME).said, 'Estoy cansado', 'the whole sentence typed');
  assert.equal(contrastOf(ZZ, es, { input: 'Soy', ex: 'cloze', gap: 'nada' }, ME).diff, null, 'a gap that is not there: nothing to compare');
  assert.equal(filledGap("Je m'appelle Dani.", 'appelle', 'apelle', 'fr-FR'), "Je m'apelle Dani.", 'after an elision');
  assert.equal(filledGap('¿Hablas español?', 'Hablas', 'Hablo', 'es-ES'), '¿Hablo español?', 'punctuation kept');

  // the session keeps the gap with the miss, and the repair step keeps it
  const cs2 = blank(ZZ);
  const id = cid(es.id, 'prod');
  cs2.cards[id] = card({ lapses: 3 });
  cs2.intro[es.id] = NOW - 30 * DAY;
  const s = new Session({ course: ZZ, cs: cs2, minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const step = { ...s.queue.find((x) => x.cid === id) };
  step.ex = 'cloze';
  step.gap = 'cansada';
  s.answer(step, { correct: false, rating: 1, input: 'cansado' }, NOW);
  assert.deepEqual(cs2.miss[id], { input: 'cansado', ts: NOW, ex: 'cloze', gap: 'cansada' });
  const st = sanitize({ v: 1, courses: { zz: { ...cs2 } } });
  assert.equal(st.courses.zz.miss[id].gap, 'cansada');
  // a leech now: its contrast card compares the sentence with the word typed in it
  const s2 = new Session({ course: ZZ, cs: cs2, minutes: 10, now: NOW + DAY, rng: rngFrom(1), me: ME });
  const c = s2.queue.find((x) => x.kind === 'contrast' && x.cid === id);
  assert.ok(c, 'a contrast card before the leech');
  assert.equal(contrastOf(ZZ, es, c.miss, ME).said, 'Estoy cansado.');
});

test('drills: the sentence started from is never a right answer — nor, in a number drill, the digits typed again', () => {
  const NUM = buildCourse({
    id: 'nz', lang: 'fr-FR', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
    units: [{ id: 'nz01', title: { en: 'One', he: 'אחת' }, pattern: { en: 'Numbers.', he: 'מספרים.' }, items: [['age', "J'ai vingt ans.", "I'm twenty.", 'אני בן עשרים.']],
      drills: [
        { id: 'age_32', cue: { en: 'Say it in words.', he: 'אמרו את זה במילים.' }, from: "J'ai 32 ans.", to: "J'ai trente-deux ans." },
        { id: 'n21', cue: { en: 'Write the number in words', he: 'כתבו את המספר במילים' }, from: '21', to: 'vingt et un' },
        { id: 'tu', cue: { en: 'Say it to a friend.', he: 'אמרו את זה לחבר.' }, from: "J'ai vingt ans.", to: 'Tu as vingt ans.' },
      ] }],
  });
  const opts = (c, d) => ({ lang: c.lang, lexicon: c.lexicon, typos: !c.script, pronouns: true, prompt: '', ownName: true, hyphens: true, ...drillGrading(d) });
  const d = NUM.byId['nz01:d:age_32'];
  // (without the drill's rule, the grader reads the digits as the words: the bug)
  assert.equal(checkTyped(d.from, [d.t], { lang: NUM.lang, lexicon: NUM.lexicon, prompt: '' }).result, 'spelling');
  assert.deepEqual(drillGrading(d), { digits: false });
  assert.deepEqual(drillGrading(NUM.byId['nz01:d:tu']), {}, 'a drill without digits keeps the grader\'s rules');
  assert.deepEqual(drillGrading(NUM.byId['nz01:age']), {}, 'not a drill');
  for (const c of [NUM, ...['fr', 'it', 'pt', 'de', 'ru'].map((id) => COURSES[id])]) {
    for (const x of c.drillItems) {
      const targets = [x.t, ...x.alt];
      assert.ok(drillUnchanged(x, x.from, c.lang) && drillUnchanged(x, ` ${x.from.toLowerCase()} `, c.lang), `${x.id}: unchanged`);
      assert.ok(!drillUnchanged(x, x.t, c.lang), `${x.id}: the answer is a change`);
      assert.equal(checkTyped(x.from, targets, opts(c, x)).result, 'wrong', `${x.id}: "${x.from}" typed back`);
      assert.notEqual(checkTyped(x.t, targets, opts(c, x)).result, 'wrong', `${x.id}: the answer itself`);
    }
  }
  assert.equal(checkTyped("J'ai 32 ans", [d.t], opts(NUM, d)).result, 'wrong', 'digits without the full stop');
  assert.equal(checkTyped('21', ['vingt et un'], opts(NUM, NUM.byId['nz01:d:n21'])).result, 'wrong');
});
