// The engine's round-2 scheduling (W1-E, ROADMAP B3 with the engine sides of B9, B20, B24, B25): receptive
// items, implied credit, leeches and the contrast card, the last miss and latency per card, retries never
// rated good, the Russian dictation / writing alternation and free letters, gender, the pace setting, the
// learner's track, and the words lane — plus a time-based simulation of the gain.
//   node --test tests/engine2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Session, typesFor, activeCard, pickExercise, dueCards, nextNewItems, nextWords, unitOrder, buildChoices, cid, parseCid,
  creditable, creditCard, recordMiss, needsContrast, contrastOf, retryHint, noteLatency, literacyWriting, freeItem,
  otherGender, promptOf, exSkills, SOLID, MAX_RETRIES, LEECH, WORDS_CAP,
} from '../js/engine.js';
import { COURSES, buildCourse } from '../js/courses.js';
import { review, newCard, intervalFor, cardR, DAY, dayStart } from '../js/srs.js';
import { sanitize, state, countNew, newToday, countWords, wordsToday, MISS_MAX } from '../js/store.js';
import esRaw from '../data/es.js';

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
  assert.deepEqual(nextWords(es, cs, 9).map((x) => x.id), ['es-w:casa', 'es-w:mujer', 'es-w:hombre', 'es-w:perro'], 'tarde waits for es30');
  assert.equal(COURSES.es.wordItems.length, COURSES.es.words.length, 'the real files load (empty today)');
});

test('words lane: three a day on top of the unit items, never in their place', () => {
  const withWords = buildCourse(esRaw, { words: WORDS }), without = buildCourse(esRaw, { words: [] });
  const make = () => { const cs = blank(withWords); for (const it of withWords.items.slice(0, 30)) { cs.intro[it.id] = NOW - 5 * DAY; cs.units[it.unit] = NOW - 5 * DAY; } return cs; };
  const a = new Session({ course: withWords, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const b = new Session({ course: without, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME });
  const intros = (s) => s.queue.filter((x) => x.kind === 'intro');
  const words = intros(a).filter((x) => x.item.lane === 'words');
  assert.equal(words.length, WORDS_CAP, 'three words');
  assert.deepEqual(intros(a).filter((x) => !x.item.lane).map((x) => x.item.id), intros(b).map((x) => x.item.id), 'the same unit items');
  const lastUnit = Math.max(...intros(a).map((x, i) => (x.item.lane ? -1 : a.queue.indexOf(x))));
  assert.ok(a.queue.indexOf(words[0]) > lastUnit, 'after them');
  assert.ok(!a.queue.some((x) => x.kind === 'pattern' && !withWords.unitById[x.unit.id]), 'no explanation card for a word');
  // the day's count: none after three, fewer after one
  assert.equal(intros(new Session({ course: withWords, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME, wordsToday: 3 })).filter((x) => x.item.lane).length, 0);
  assert.equal(intros(new Session({ course: withWords, cs: make(), minutes: 10, now: NOW, rng: rngFrom(1), me: ME, wordsToday: 2 })).filter((x) => x.item.lane).length, 1);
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
const COST = { 'listen-mc': 9, 'read-mc': 8, 'letter-mc': 6, 'letter-rev': 6, 'read-recall': 8, 'listen-recall': 10, cloze: 14, dictation: 16, produce: 18, speak: 12, 'answer-it': 15, 'read-aloud': 10 };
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
    let elapsed = 0, intros = 0;
    while (elapsed < 600000) {
      const allowNew = 600000 - elapsed > 90000;
      const step = s.next({ allowNew, now }) || (s.extend(now, { allowNew }) ? s.next({ allowNew, now }) : null);
      if (!step) break;
      let sec = 14;
      if (step.kind === 'pattern') { s.finishPattern(step, now); sec = 30; }
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); sec = 120; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); intros++; sec = 12; }
      else if (step.kind === 'contrast') { s.finishContrast(step, {}, now); sec = 12; }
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
    out.push({ intros, credited: s.stats.credited + s.stats.implied, kept: s.stats.kept, due: dueCards(course, cs, now, ME).length, ms: elapsed });
    now = dayStart(now) + DAY + 8 * 3600000;
  }
  return { out, cs };
}

test('simulation: at ten minutes a day, comprehension of solid items is credited and new items keep coming', () => {
  const { out } = simulate(COURSES.es, 90);
  const month = (m) => out.slice(m * 30, m * 30 + 30);
  const avg = (list, f) => list.reduce((a, x) => a + f(x), 0) / list.length;
  const third = month(2);
  assert.ok(avg(third, (x) => x.credited) >= 3, `credits a day in month 3: ${avg(third, (x) => x.credited).toFixed(1)}`);
  assert.ok(avg(third, (x) => x.kept) > 0, 'some are kept as listening checks');
  assert.ok(avg(third, (x) => x.intros) >= 2.3, `new items a day in month 3: ${avg(third, (x) => x.intros).toFixed(2)} (2.46 before this change)`);
  assert.ok(Math.max(...out.slice(30).map((x) => x.due)) <= 60, 'the backlog after a session stays small');
  assert.ok(out.every((x) => x.ms <= 11 * 60000), 'ten minutes a day');
  // (the faster pace, 0.85, adds more again over a year — 2.69 a day in months 3–12 — but within three months
  // one run is too noisy to show it: the pace test above checks the intervals instead)
});
