// Connected listening (W1-L, ROADMAP B1): coverage, the re-listen schedule, the daily slot and the filler,
// library texts, and the voices.   node --test tests/listen.test.mjs
// Library files are empty today, so texts are tested on fixtures; the stories of the real courses are used
// where the engine plans a session.
import test from 'node:test';
import assert from 'node:assert/strict';

import * as L from '../js/listen.js';
import { castVoices, rankVoices, rotateVoice, reviewVoice, regionOf, regionName, speakerVoice, ROTATE_RATES } from '../js/tts.js';
import { Session } from '../js/engine.js';
import { COURSES } from '../js/courses.js';
import { sanitize, state } from '../js/store.js';
import { DAY, dayStart } from '../js/srs.js';
import { slots, sanitizer } from '../js/registry.js';

L.registerListening();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const q = (answer, lines) => ({ q: { en: 'Q?', he: 'ש?' }, options: [{ en: 'a', he: 'א' }, { en: 'b', he: 'ב' }, { en: 'c', he: 'ג' }], answer, lines });

// A small course in the shape js/courses.js builds: two units, a story, two library texts.
function fixture({ lang = 'es-ES', script = false, library = null } = {}) {
  const raw = [
    { id: 'xx01', items: [['hola', 'Hola'], ['buenos_dias', 'Buenos días'], ['me_llamo', 'Me llamo Dani.']],
      story: { title: { en: 'Hello', he: 'שלום' }, lines: [
        { who: 'Marta', t: 'Hola, Luis. Buenos días.', en: 'Hi', he: 'היי' },
        { who: 'Luis', t: 'Hola, Marta. Me llamo Luis.', en: 'Hi', he: 'היי' },
        { who: 'Marta', t: '¿Luis? Buenos días, Luis.', en: 'Luis?', he: 'לואיס?' }],
      questions: [q(0, [0]), q(1, [1]), q(2, [2])] } },
    { id: 'xx02', items: [['donde', '¿Dónde está el bar?'], ['aqui', 'Aquí está.'], ['gracias', 'Gracias.']], story: null },
  ];
  const course = { id: 'xx', lang, script, units: [], items: [], byId: {}, unitById: {}, transfer: [], lexicon: new Set(), replies: {} };
  raw.forEach((u, index) => {
    const unit = { id: u.id, index, items: [], story: u.story, title: { en: u.id, he: u.id } };
    for (const [key, t] of u.items) {
      const item = { id: `${u.id}:${key}`, unit: u.id, t, en: t, he: t, alt: [], hom: [], k: t.split(' ').length <= 2 ? 'w' : 's', words: t.split(' ').length };
      unit.items.push(item); course.items.push(item); course.byId[item.id] = item;
      t.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean).forEach((w) => course.lexicon.add(w));
    }
    course.units.push(unit); course.unitById[unit.id] = unit;
  });
  course.library = library ?? [
    { id: 'xxL001', after: 'xx02', level: 1, kind: 'voicemail', title: { en: 'Voicemail', he: 'הודעה' },
      lines: [{ who: 'Marta', t: 'Hola, Luis. ¿Dónde está el bar? Aquí está. Gracias.', en: '…', he: '…' }], questions: [q(0, [0]), q(1, [0])] },
    { id: 'xxL002', after: 'xx02', level: 1, kind: 'message', title: { en: 'Tomorrow', he: 'מחר' },
      lines: [{ t: 'Hola, Luis. Mañana: ¿dónde está el bar? Aquí está. Gracias.', en: '…', he: '…' }], gloss: { 'mañana': { en: 'tomorrow', he: 'מחר' } }, questions: [q(0, [0])] },
  ];
  return course;
}
const learner = (course, units = [], { stories = {} } = {}) => {
  const cs = { started: NOW - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, ext: {}, stories: { ...stories } };
  for (const id of units) for (const it of course.unitById[id].items) cs.intro[it.id] = NOW - 20 * DAY;
  return cs;
};

// ── coverage ─────────────────────────────────────────────────────────────────
test('coverage: a fixed text against a fixed learner, in both argument orders', () => {
  const c = fixture();
  const cs = learner(c, ['xx01']);
  // Hola(k) Luis(name, speaker) dónde(?) está(?) el(?) bar(?) 25(number) gracias(?)
  const r = L.coverage(c, cs, 'Hola, Luis. ¿Dónde está el bar? Tengo 25 años.');
  assert.deepEqual(r.unknown, ['dónde', 'está', 'el', 'bar', 'tengo', 'años']);
  assert.equal(r.total, 9);
  assert.equal(r.share, 3 / 9);
  const same = L.coverage('Hola, Luis. ¿Dónde está el bar? Tengo 25 años.', c, cs);
  assert.deepEqual({ ...same }, { ...r }, 'the Wave 0 stub\'s order gives the same answer');
  assert.ok(r < 0.34 && r > 0.33, 'it compares as a number');
  // After unit 2 only "tengo" and "años" are new.
  const cs2 = learner(c, ['xx01', 'xx02']);
  assert.deepEqual(L.coverage(c, cs2, [{ t: 'Hola, Luis.' }, '¿Dónde está el bar? Tengo 25 años.']).unknown, ['tengo', 'años']);
  // Numbers as words count as known; a capitalised word inside a sentence is a name; a glossed one is not.
  assert.equal(L.coverage(c, cs2, 'Gracias, Pedro. Aquí está.').share, 1);
  assert.equal(L.coverage(c, cs2, 'Aquí está veinticinco.').share, 1);
  assert.deepEqual(L.coverage(c, cs2, 'Aquí está Mañana.', { gloss: { 'mañana': {} } }).unknown, ['mañana']);
  // Nobody given: a learner who has finished the course.
  assert.equal(L.coverage(c, null, '¿Dónde está el bar?').share, 1);
  assert.equal(L.coverage(c, cs, '').share, 1, 'an empty text is no obstacle');
  assert.equal(L.coverage(null, null, 'x').share, 1, 'nor is a missing course (a caller wired too early)');
});

test('coverage: what was heard counts, but a story never covers itself; German nouns are not names', () => {
  const c = fixture();
  const cs = learner(c, ['xx01']);
  const story = L.sourceById(c, 'xx01');
  // "Luis" and "Marta" are speakers (names); everything else is taught in unit 1.
  assert.equal(L.coverage(c, cs, story).share, 1);
  // A word met only in a heard text is known elsewhere, not in that text itself.
  const lib = fixture({ library: [{ id: 'xxL001', after: 'xx01', level: 1, kind: 'story', title: { en: 'x', he: 'x' }, lines: [{ t: 'Hola, playa.', en: '', he: '' }], questions: [] }] });
  const cs3 = learner(lib, ['xx01']);
  assert.deepEqual(L.coverage(lib, cs3, 'Hola, playa.').unknown, ['playa']);
  L.finishText(lib, cs3, 'xxL001', {}, NOW);
  assert.deepEqual(L.coverage(lib, cs3, 'Hola, playa.').unknown, [], 'heard in the library text');
  assert.deepEqual(L.coverage(lib, cs3, L.sourceById(lib, 'xxL001')).unknown, ['playa'], '…but not inside that text');
  // German: a capitalised word the course has is a noun to know, not a name.
  const de = fixture({ lang: 'de-DE' });
  de.lexicon.add('haus');
  const csd = learner(de, ['xx01']);
  assert.deepEqual(L.coverage(de, csd, 'Hola das Haus und Berlin.').unknown, ['das', 'haus', 'und']);
});

test('coverage: the real courses — every story is covered by what is taught before it (sanity)', () => {
  for (const id of ['es', 'de', 'fr']) {
    const c = COURSES[id];
    const cs = learner(c, []);
    for (const u of c.units) for (const it of u.items) cs.intro[it.id] = NOW - DAY;
    // Everything taught: each story is understood almost in full (names, numbers, a few forms aside).
    for (const src of L.sources(c).filter((s) => s.kind === 'story').slice(0, 8)) {
      assert.ok(L.coverage(c, cs, src).share >= 0.8, `${src.id}: ${L.coverage(c, cs, src).share}`);
    }
  }
});

// ── the schedule ─────────────────────────────────────────────────────────────
test('gist score → rating: all right 3, one wrong 2, otherwise 1', () => {
  assert.equal(L.gistRating(2, 2), 3);
  assert.equal(L.gistRating(1, 2), 2);
  assert.equal(L.gistRating(0, 2), 1);
  assert.equal(L.gistRating(3, 3), 3);
  assert.equal(L.gistRating(2, 3), 2);
  assert.equal(L.gistRating(1, 3), 1);
  assert.equal(L.gistRating(0, 1), 1, 'the only question missed is not "one wrong out of several"');
  assert.equal(L.gistRating(0, 0), 3, 'no questions: heard through');
});

test('a finished story gets a listen card due two days later, outside the item cards', () => {
  const c = fixture();
  const ts = NOW - 3 * 3600000;
  const cs = learner(c, ['xx01'], { stories: { xx01: { ts, ok: 3, n: 3 } } });
  assert.equal(L.syncCards(c, cs), 1);
  assert.equal(L.syncCards(c, cs), 0, 'once');
  const card = cs.ext.listen.cards.xx01;
  assert.equal(card.due, dayStart(ts) + 2 * DAY);
  assert.equal(card.reps, 0);
  assert.deepEqual(cs.cards, {}, 'never in cs.cards');
  assert.deepEqual(L.dueListens(c, cs, NOW + DAY).map((s) => s.id), []);
  assert.deepEqual(L.dueListens(c, cs, dayStart(ts) + 2 * DAY + 1000).map((s) => s.id), ['xx01']);
});

test('the interval is held to 2–90 days, the questions rotate, and the rate rises after the first re-listen', () => {
  const c = fixture();
  const cs = learner(c, ['xx01'], { stories: { xx01: { ts: NOW - 5 * DAY, ok: 3, n: 3 } } });
  L.syncCards(c, cs);
  assert.deepEqual(L.gistQuestions(c.unitById.xx01.story.questions, L.metaOf(cs, 'xx01').q), [0, 1]);
  assert.equal(L.listenRate(cs, 'xx01', 1), 1, 'the first re-listen at the learner\'s own rate');
  // Forgot: back in two days, not ten minutes.
  let r = L.finishListen(c, cs, 'xx01', { correct: 0, total: 2, asked: 2 }, NOW, () => 0.5);
  assert.equal(r.rating, 1);
  assert.equal(r.card.due, dayStart(NOW) + 2 * DAY);
  assert.deepEqual(L.gistQuestions(c.unitById.xx01.story.questions, L.metaOf(cs, 'xx01').q), [2, 0], 'the next two questions');
  assert.equal(L.listenRate(cs, 'xx01', 1), 1.15);
  assert.equal(L.listenRate(cs, 'xx01', 0.8), 0.8 * 1.15);
  // Right every time: never more than 90 days.
  let t = NOW;
  for (let i = 0; i < 15; i++) {
    t = Math.max(t + DAY, cs.ext.listen.cards.xx01.due);
    r = L.finishListen(c, cs, 'xx01', { correct: 2, total: 2 }, t, () => 0.5);
    assert.ok(r.card.due - dayStart(t) >= 2 * DAY && r.card.due - dayStart(t) <= 90 * DAY, `interval ${(r.card.due - dayStart(t)) / DAY}`);
  }
  assert.equal(r.card.due - dayStart(t), 90 * DAY, 'reaches the ceiling');
  assert.equal(L.metaOf(cs, 'xx01').n, 16);
  assert.ok(L.lastHeard(cs, 'xx01') === t);
});

test('a replay from the course map is a re-listen; the first hearing makes the card', () => {
  const c = fixture();
  const cs = learner(c, ['xx01']);
  cs.stories.xx01 = { ts: NOW, ok: 2, n: 3 };
  assert.equal(L.heardStory(c, cs, 'xx01', { correct: 2, total: 3 }, { first: true }, NOW), null);
  assert.equal(cs.ext.listen.cards.xx01.due, dayStart(NOW) + 2 * DAY);
  const later = NOW + 4 * DAY;
  const r = L.heardStory(c, cs, 'xx01', { correct: 3, total: 3 }, { first: false }, later, () => 0.5);
  assert.equal(r.rating, 3);
  assert.equal(cs.ext.listen.cards.xx01.reps, 1);
  assert.equal(L.metaOf(cs, 'xx01').q, 0, 'a replay asks all questions: the rotation stays where it was');
});

// ── library texts ────────────────────────────────────────────────────────────
test('library: a text opens after its unit and at ≥95% known words (98% for reading); then it is scheduled', () => {
  const c = fixture();
  const one = learner(c, ['xx01']);
  assert.deepEqual(L.unreadTexts(c, one).map((s) => s.id), [], 'its unit is not learned yet');
  const cs = learner(c, ['xx01', 'xx02']);
  assert.equal(L.coverage(c, cs, L.sourceById(c, 'xxL001')).share, 1);
  assert.ok(L.coverage(c, cs, L.sourceById(c, 'xxL002')).share < 0.95, 'a glossed word is still unknown');
  assert.deepEqual(L.unreadTexts(c, cs).map((s) => s.id), ['xxL001']);
  // A reading course (Russian) needs 98%: one unknown word in 12 keeps a text closed there.
  const read = fixture({ script: true, library: [{ id: 'xxL001', after: 'xx02', level: 1, kind: 'notice', title: { en: 'x', he: 'x' },
    lines: [{ t: 'Hola, Luis. ¿Dónde está el bar? Aquí está. Gracias. '.repeat(3) + 'Playa.', en: '', he: '' }], questions: [] }] });
  const csr = learner(read, ['xx01', 'xx02']);
  const share = L.coverage(read, csr, L.sourceById(read, 'xxL001')).share;
  assert.ok(share >= 0.95 && share < 0.98, String(share));
  assert.deepEqual(L.unreadTexts(read, csr), []);
  const listenToo = { ...read, script: false };
  assert.deepEqual(L.unreadTexts(listenToo, csr).map((s) => s.id), ['xxL001'], 'the same text opens for listening at 95%');
  // The first round puts the text on the re-listen schedule, first due in two days.
  const r = L.finishText(c, cs, 'xxL001', { correct: 2, total: 2 }, NOW);
  assert.equal(r.first, true);
  assert.equal(cs.ext.listen.cards.xxL001.due, dayStart(NOW) + 2 * DAY);
  assert.ok(L.heard(cs, L.sourceById(c, 'xxL001')));
  assert.deepEqual(L.unreadTexts(c, cs), []);
  // Again through the text step: a re-listen.
  assert.equal(L.finishText(c, cs, 'xxL001', { correct: 1, total: 2 }, NOW + 3 * DAY, () => 0.5).first, false);
});

test('plan: a due card first, then a new text, then an early re-listen — within the budget, two steps at most', () => {
  const c = fixture();
  const cs = learner(c, ['xx01', 'xx02'], { stories: { xx01: { ts: NOW - 4 * DAY, ok: 3, n: 3 } } });
  L.syncCards(c, cs);
  const plan = L.planListening(c, cs, NOW, { budgetMs: 150000 });
  assert.deepEqual(plan.map((s) => [s.kind, s.id]), [['listen', 'xx01'], ['text', 'xxL001']]);
  for (const s of plan) {
    assert.equal(s.timeKind, 'listen', 'the time is tagged as connected listening');
    assert.ok(s.ms > 10000 && s.ms <= 150000 && s.maxMs >= s.ms);
  }
  assert.ok(plan.reduce((a, s) => a + s.ms, 0) <= 150000);
  assert.deepEqual(L.planListening(c, cs, NOW, { budgetMs: plan[0].ms }).map((s) => s.id), ['xx01'], 'what does not fit is left out');
  // The literacy course books it as reading.
  const read = fixture({ script: true });
  const csr = learner(read, ['xx01'], { stories: { xx01: { ts: NOW - 4 * DAY } } });
  L.syncCards(read, csr);
  assert.equal(L.planListening(read, csr, NOW)[0].timeKind, 'reading');
});

test('stories alone (no library texts) still give a plan; an empty course gives nothing', () => {
  const c = fixture({ library: [] });
  const cs = learner(c, ['xx01', 'xx02'], { stories: { xx01: { ts: NOW - 4 * DAY } } });
  assert.deepEqual(L.provideListening({ course: c, cs, now: NOW, budgetMs: 150000, steps: [] }).map((s) => s.id), ['xx01']);
  assert.equal(L.provideListening({ course: c, cs: learner(c, ['xx01']), now: NOW, budgetMs: 150000, steps: [] }), null);
  // Heard yesterday: nothing early either (two days' rest).
  const cs2 = learner(c, ['xx01'], { stories: { xx01: { ts: NOW - DAY } } });
  assert.equal(L.provideListening({ course: c, cs: cs2, now: NOW, budgetMs: 150000, steps: [] }), null);
  // Heard again three days ago, not due yet (rated well): heard again early when the session has room.
  const cs3 = learner(c, ['xx01'], { stories: { xx01: { ts: NOW - 6 * DAY } } });
  L.syncCards(c, cs3);
  L.finishListen(c, cs3, 'xx01', { correct: 2, total: 2 }, NOW - 3 * DAY, () => 0.5);
  cs3.ext.listen.cards.xx01.due = NOW + 3 * DAY;
  assert.deepEqual(L.provideListening({ course: c, cs: cs3, now: NOW, budgetMs: 150000, steps: [] }).map((s) => s.id), ['xx01']);
  assert.equal(L.provideListening({ course: c, cs: cs3, now: NOW, budgetMs: 150000, steps: [], early: false }), null);
});

test('slot: only when something is eligible — never in catch-up, never on a day with a new story, not with sound off', () => {
  const c = fixture();
  const cs = learner(c, ['xx01', 'xx02'], { stories: { xx01: { ts: NOW - 4 * DAY } } });
  const ctx = { course: c, cs, now: NOW, budgetMs: 150000, steps: [], mode: 'daily', tog: { audio: true, mic: true } };
  assert.ok(L.provideListening(ctx)?.length);
  assert.equal(L.provideListening({ ...ctx, catchUp: true }), null);
  assert.equal(L.provideListening({ ...ctx, story: c.unitById.xx01 }), null, 'a story is planned today');
  assert.equal(L.provideListening({ ...ctx, mode: 'listen' }), null);
  assert.equal(L.provideListening({ ...ctx, tog: { audio: false } }), null);
  // A story finished earlier today (another session) counts as today's story.
  const today = learner(c, ['xx01', 'xx02'], { stories: { xx01: { ts: NOW - 4 * DAY }, xx02: { ts: NOW - 3600000 } } });
  assert.equal(L.provideListening({ ...ctx, cs: today }), null);
  // The literacy course reads: sound off is no obstacle there.
  const read = fixture({ script: true });
  assert.ok(L.provideListening({ ...ctx, course: read, cs: learner(read, ['xx01'], { stories: { xx01: { ts: NOW - 4 * DAY } } }), tog: { audio: false } })?.length);
  // Registered once, first among the fillers.
  assert.equal(slots().find((s) => s.name === 'listen').priority, 10);
  assert.equal(slots().find((s) => s.name === 'listen').maxShare, 0.25);
});

test('in a real session: the listen step comes after the warm-up, within a quarter, and not in catch-up', () => {
  const es = COURSES.es;
  const cs = learner(es, ['es01', 'es02', 'es03']);
  for (const u of ['es01', 'es02', 'es03']) cs.stories[u] = { ts: NOW - 5 * DAY, ok: 3, n: 3 };
  const s = new Session({ course: es, cs, minutes: 10, now: NOW, rng: rngFrom(3) });
  const mine = s.queue.filter((st) => st.slot === 'listen');
  assert.ok(mine.length >= 1 && mine.length <= 2, `${mine.length} listen steps`);
  assert.ok(mine.reduce((a, st) => a + st.ms, 0) <= 0.25 * 10 * 60000);
  assert.ok(s.queue.indexOf(mine[0]) <= 7, 'after the warm-up');
  assert.ok(mine.every((st) => st.kind === 'listen' && st.timeKind === 'listen'));
  assert.equal(new Session({ course: es, cs, minutes: 3, now: NOW, catchUp: true }).queue.filter((st) => st.slot === 'listen').length, 0);
  // A story waiting today (es04 learned two days ago): no re-listen besides it.
  const cs4 = learner(es, ['es01', 'es02', 'es03', 'es04']);
  for (const u of ['es01', 'es02', 'es03']) cs4.stories[u] = { ts: NOW - 5 * DAY };
  const s4 = new Session({ course: es, cs: cs4, minutes: 10, now: NOW, rng: rngFrom(3) });
  assert.ok(s4.queue.some((st) => st.kind === 'story'));
  assert.equal(s4.queue.filter((st) => st.slot === 'listen').length, 0);
});

test('filler: when the plan runs out, a re-listen comes first — never one heard in the last two days', () => {
  const es = COURSES.es;
  const cs = learner(es, ['es01', 'es02']);
  cs.stories.es01 = { ts: NOW - 6 * DAY };
  cs.stories.es02 = { ts: NOW - 6 * DAY };
  L.syncCards(es, cs);
  L.finishListen(es, cs, 'es01', { correct: 2, total: 2 }, NOW - DAY, () => 0.5);
  L.finishListen(es, cs, 'es02', { correct: 2, total: 2 }, NOW - 3 * DAY, () => 0.5);
  cs.ext.listen.cards.es02.due = NOW + 2 * DAY;
  const step = L.fillListening({ course: es, cs, now: NOW, steps: [] });
  assert.equal(step.id, 'es02', 'es01 was heard yesterday');
  assert.equal(L.fillListening({ course: es, cs, now: NOW, steps: [{ kind: 'listen', id: 'es02' }] }), null, 'not twice in a session');
  // In the engine: nothing due, no new items left today → the filler's re-listen before "That's everything".
  const s = new Session({ course: es, cs, minutes: 10, now: NOW, newToday: 99 });
  s.queue = [];
  assert.equal(s.extend(NOW), true);
  assert.equal(s.next({ now: NOW }).kind, 'listen');
});

test('shadow lines: missed answer lines first, then lines marked use, never a line wrong on purpose', () => {
  const lines = [{ t: 'Hola.' }, { t: 'Me llamo Luis y soy de aquí.' }, { t: 'Soy de Madrid, no de aquí.', nx: true }, { t: '¿Y tú? ¿De dónde eres?', use: true }, { t: 'Bien, gracias.' }];
  assert.deepEqual(L.shadowLines(lines, new Set()), [1, 3]);
  assert.deepEqual(L.shadowLines(lines, new Set([4])), [3, 4]);
  assert.deepEqual(L.shadowLines(lines, new Set([2])), [1, 3], 'nx never');
});

test('stored data: the sanitizer keeps clean cards and drops the rest, also through the store\'s repair', () => {
  assert.equal(typeof sanitizer('listen'), 'function');
  const raw = { cards: { es03: { s: 3, d: 5, due: 5, last: 1, reps: 2, lapses: 0 }, bad: null, x: { s: 'no' } }, meta: { es03: { n: 2, q: 1, ts: 9 }, junk: 'x' }, extra: 1 };
  const clean = L.cleanListen(raw);
  assert.deepEqual(Object.keys(clean.cards).sort(), ['es03', 'x']);
  assert.deepEqual(clean.cards.x, { s: 0, d: 0, due: 0, last: 0, reps: 0, lapses: 0 });
  assert.deepEqual(clean.meta, { es03: { n: 2, q: 1, ts: 9 } });
  assert.equal(L.cleanListen('nope'), undefined);
  const s = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: { profile: {}, cards: {}, intro: {}, ext: { listen: raw } } } });
  assert.deepEqual(s.courses.es.ext.listen, clean);
  assert.ok(state);
});

// ── voices ───────────────────────────────────────────────────────────────────
const VOICES = [
  { name: 'Google español', lang: 'es-ES', localService: false }, { name: 'Monica', lang: 'es-ES', localService: true },
  { name: 'Paulina', lang: 'es-MX', localService: true }, { name: 'Bells', lang: 'es-ES' }, { name: 'Samantha', lang: 'en-US' },
];
test('voices: each speaker a different installed voice, stable; one voice falls back to a pitch shift', () => {
  assert.deepEqual(rankVoices(VOICES, 'es-ES', 'Monica').map((v) => v.name), ['Monica', 'Google español', 'Paulina'], 'chosen first, novelty voices and other languages out');
  const two = castVoices(VOICES, 'es-ES', ['Marta', 'Luis'], '');
  assert.notEqual(two.Marta.voice, two.Luis.voice);
  assert.deepEqual(castVoices(VOICES, 'es-ES', ['Marta', 'Luis'], ''), two, 'the same every time');
  const four = castVoices(VOICES, 'es-ES', ['Marta', 'Luis', 'Ana', 'Pedro'], '');
  assert.equal(new Set(Object.values(four).map((v) => v.voice)).size, 3, 'all three voices used');
  assert.ok(Object.values(four).some((v) => v.pitch !== 1), 'a shared voice is pitched apart');
  const one = castVoices([VOICES[1]], 'es-ES', ['Marta', 'Luis'], 'Monica');
  assert.deepEqual(one, { Marta: { voice: 'Monica', pitch: 1.1 }, Luis: { voice: 'Monica', pitch: 0.8 } });
  // In Node there is no speech synthesis: speakerVoice falls back the same way.
  assert.deepEqual(speakerVoice('es-ES', 'Luis', ['Marta', 'Luis']), { voice: '', pitch: 0.8 });
});

test('voices: a solid item\'s review rotates through the other voices at 1.15–1.25×, labelled by region', () => {
  const a = rotateVoice('es-ES', { list: VOICES, chosen: 'Monica', turn: 0 });
  const b = rotateVoice('es-ES', { list: VOICES, chosen: 'Monica', turn: 1 });
  assert.notEqual(a.voice, 'Monica');
  assert.notEqual(b.voice, 'Monica');
  assert.notEqual(a.voice, b.voice);
  assert.equal(b.region, 'MX');
  for (let i = 0; i < 6; i++) {
    const r = rotateVoice('es-ES', { list: VOICES, base: 1, turn: i }).rate;
    assert.ok(r >= 1.15 && r <= 1.25, String(r));
  }
  assert.deepEqual(ROTATE_RATES, [1.15, 1.2, 1.25]);
  assert.equal(rotateVoice('es-ES', { list: VOICES, base: 0.8, turn: 2 }).rate, 1, '× the learner\'s own rate');
  assert.equal(reviewVoice({ s: 30, reps: 4 }, 'es-ES', { list: VOICES, turn: 0 }).rate, 1.15);
  assert.equal(reviewVoice({ s: 10, reps: 4 }, 'es-ES', { list: VOICES }), null, 'not solid yet: the learner\'s own voice');
  assert.equal(reviewVoice(null, 'es-ES'), null);
  assert.equal(regionOf('es_MX'), 'MX');
  assert.equal(regionOf('pt-BR'), 'BR');
  assert.equal(regionOf('es'), '');
  assert.equal(regionName('MX', 'en'), 'Mexico');
  assert.match(regionName('MX', 'he'), /[֐-׿]/);
});

// ── the measurement (ROADMAP B1, "Done when") ────────────────────────────────
// A Spanish learner, 10 minutes a day for 150 days, on the real engine with the slot registered: from week 3
// at least a fifth of session time is connected listening, and every story finished in the first two months
// is heard again at least three times within 90 days. (The full 365-day run is in the package's report.)
test('simulation: ≥20% connected listening from week 3, each story heard again ≥3 times in 90 days', () => {
  const course = COURSES.es;
  const cs = { started: 0, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, ext: {}, stories: {} };
  const rng = rngFrom(7);
  let now = new Date('2026-03-01T08:00:00').getTime();
  cs.started = now;
  const storyMs = (unit) => L.audioMs(unit.story.lines, course.lang) + unit.story.questions.length * 12000 + 40000;
  const finished = {}, heardOn = {};
  let acc = null, conn = 0, total = 0;
  for (let d = 0; d < 150; d++) {
    const log = [];
    const s = new Session({ course, cs, minutes: 10, now, rng, recentAccuracy: acc, onLog: (e) => log.push(e) });
    let elapsed = 0;
    for (let n = 0; elapsed < 600000 && n < 400; n++) {
      const step = s.next({ allowNew: 600000 - elapsed > 90000, now }) || (s.extend(now) ? s.next({ now }) : null);
      if (!step) break;
      let ms = 12000, listening = false;
      if (step.kind === 'pattern') { s.finishPattern(step, now); ms = 25000; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); ms = 10000; }
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); ms = storyMs(step.unit); listening = true; finished[step.unit.id] = d; }
      else if (step.kind === 'listen' || step.kind === 'text') {
        const ok = rng() < 0.85 ? 2 : 1;
        L.finishListen(course, cs, step.id, { correct: ok, total: 2 }, now, rng);
        s.finishStep(step, {});
        ms = step.ms + (ok < 2 ? 25000 : 0); listening = true;
        (heardOn[step.id] ||= []).push(d);
      } else if (step.kind === 'ex') { const ok = rng() < 0.85; s.answer(step, { correct: ok, rating: ok ? 3 : 1 }, now); }
      elapsed += ms; now += ms;
      if (d >= 14) { total += ms; if (listening) conn += ms; }
    }
    if (log.length >= 10) acc = log.filter((e) => e.correct).length / log.length;
    now = dayStart(now) + DAY + 4 * 3600000;
  }
  assert.ok(conn / total >= 0.2, `connected listening from week 3: ${(100 * conn / total).toFixed(1)}%`);
  const early = Object.entries(finished).filter(([, d]) => d <= 59);
  assert.ok(early.length >= 8, `${early.length} stories finished in two months`);
  for (const [id, d] of early) {
    const n = (heardOn[id] || []).filter((x) => x > d && x <= d + 90).length;
    assert.ok(n >= 3, `${id}: heard again ${n} times within 90 days`);
  }
});
