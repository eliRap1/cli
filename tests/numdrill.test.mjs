// The numbers drill (W1-N, ROADMAP B7): which unit opens which level in every course, the trials each level
// generates in every language (values in range, readings straight from js/numbers.js, digits written as in the
// country), the digit forms accepted (14:30 / 14.30 / 1430…), answers in words and speech, the level-up rule,
// the record and its sanitizer, and the filler slot in the engine.   node --test tests/numdrill.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as N from '../js/numdrill.js';
import { cardinal, time, price, date, phone } from '../js/numbers.js';
import { COURSES, buildCourse, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { Session, WORDS_CAP } from '../js/engine.js';
import esRaw from '../data/es.js';
import { sanitize } from '../js/store.js';
import { STRINGS } from '../js/i18n.js';
import { DAY } from '../js/srs.js';
import { slots, sanitizer } from '../js/registry.js';
import { explainSlips } from '../js/slips.js';

N.registerNumbers();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const IDS = ['es', 'de', 'fr', 'it', 'pt', 'ru'];
// A learner who has finished every unit up to and including `upTo` (teaching order), or all of them.
function learner(course, upTo = null) {
  const cs = { started: NOW - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  const last = upTo ? course.unitById[upTo].index : Infinity;
  for (const u of course.units) if (u.index <= last) for (const it of u.items) cs.intro[it.id] = NOW - 20 * DAY;
  return cs;
}
const all = Object.fromEntries(IDS.map((id) => [id, learner(COURSES[id])]));

// ── Which unit opens which level ─────────────────────────────────────────────
test('levels: each course\'s number units open them; the literacy course has no phone level', () => {
  for (const id of IDS) {
    const c = COURSES[id];
    for (const lv of N.levelsFor(c)) {
      const want = N.OPENS[id][lv];
      // (a unit not written yet keeps its level closed; never another unit in its place)
      assert.equal(N.unitFor(c, lv), want ? c.unitById[want] || null : null, `${id} ${lv}`);
    }
  }
  assert.deepEqual(N.levelsFor(COURSES.ru), ['n20', 'n100', 'big', 'price', 'time', 'date'], 'no phone level in the literacy course');
  assert.deepEqual(N.levelsFor(COURSES.es), N.LEVELS);
  // The units named teach what the level needs (checked against the data, so a renamed unit is caught).
  const has = (id, unit, re) => assert.ok(COURSES[id].unitById[unit].items.some((it) => re.test(it.t)), `${unit}: ${re}`);
  has('es', 'es06', /\bcincuenta\b/); has('es', 'es06', /y media/); has('es', 'es27', /\bmayo\b/); has('es', 'es42', /ochocientos/);
  has('de', 'de06', /Euro fünfzig/); has('de', 'de06', /halb acht/); has('de', 'de17', /zweiunddreißig/); has('de', 'de17', /null eins sieben drei/);
  has('fr', 'fr10', /soixante-dix/); has('fr', 'fr10', /zéro six, douze/); has('fr', 'fr14', /et demie/);
  has('it', 'it11', /trentotto euro/); has('it', 'it15', /e mezza/);
  has('pt', 'pt11', /reais/); has('pt', 'pt11', /meia/); has('pt', 'pt15', /e meia/);
  has('ru', 'ru11', /^семь$/); has('ru', 'ru08', /^десять$/);
});

test('levels: open once the unit is finished and the numbers they use are open; closed ones say after which unit', () => {
  const es = COURSES.es;
  const open = (cs) => N.LEVELS.filter((lv) => N.isOpen(es, cs, lv));
  assert.deepEqual(open(learner(es, 'es05')), [], 'nothing before es06');
  assert.deepEqual(open(learner(es, 'es06')), ['n20', 'price', 'time']);
  assert.deepEqual(open(learner(es, 'es27')), ['n20', 'n100', 'price', 'time', 'date']);
  assert.deepEqual(open(learner(es, 'es42')), ['n20', 'n100', 'big', 'price', 'time', 'date']);
  assert.deepEqual(open(learner(es, 'es46')), N.LEVELS);
  assert.equal(N.plainKnown(es, learner(es, 'es06')), 'n20');
  assert.equal(N.plainKnown(es, learner(es, 'es27')), 'n100');
  assert.equal(N.plainKnown(es, learner(es, 'es46')), 'big');
  assert.equal(N.opensAfter(es, learner(es, 'es05'), 'n20').id, 'es06');
  assert.equal(N.opensAfter(es, learner(es, 'es06'), 'date').id, 'es27');
  assert.equal(N.opensAfter(es, learner(es, 'es06'), 'phone').id, 'es46', 'the phone waits for es46 (es42 comes before it)');
  assert.equal(N.opensAfter(es, learner(es, 'es46'), 'phone'), null, 'open: nothing to wait for');
  // A unit only half done does not open its level…
  const half = learner(es, 'es05');
  es.unitById.es06.items.slice(0, 5).forEach((it) => { half.intro[it.id] = NOW; });
  assert.equal(N.isOpen(es, half, 'n20'), false);
  // …but a level once practised stays open when its unit gains a new item later (the courses grow).
  const grown = learner(es, 'es27');
  N.finishRound(grown, 'date', { n: 20, ok: 15 }, NOW);
  delete grown.intro[es.unitById.es27.items[0].id];
  assert.deepEqual(['n100', 'date'].map((lv) => N.isOpen(es, grown, lv)), [false, true]);
  // French: 1–10 only in fr06, so 0–20 opens with fr10; there is no big-numbers or dates unit yet.
  const fr = COURSES.fr;
  assert.equal(N.isOpen(fr, learner(fr, 'fr06'), 'n20'), false);
  assert.deepEqual(N.LEVELS.filter((lv) => N.isOpen(fr, learner(fr, 'fr10'), lv)), ['n20', 'n100', 'price', 'phone']);
  assert.equal(N.opensAfter(fr, learner(fr, 'fr10'), 'time').id, 'fr14');
  if (!fr.unitById[N.OPENS.fr.big]) assert.equal(N.opensAfter(fr, all.fr, 'big'), null, 'not in the course yet: no unit to name');
  // Russian: 0–20 with the soft sign (ru11), the rest with double letters (ru15); prices with the genitive plural (ru26).
  const ru = COURSES.ru;
  assert.equal(N.isOpen(ru, learner(ru, 'ru10'), 'n20'), false);
  assert.equal(N.isOpen(ru, learner(ru, 'ru11'), 'n20'), true);
  assert.deepEqual(['n100', 'big'].map((lv) => N.isOpen(ru, learner(ru, 'ru15'), lv)), [true, true]);
  assert.equal(N.isOpen(ru, all.ru, 'price'), !!ru.unitById.ru26);
  assert.equal(N.isOpen(ru, all.ru, 'phone'), false);
});

// ── Trials per level and language ────────────────────────────────────────────
const inRange = {
  n20: (v) => Number.isInteger(v) && v >= 0 && v <= 20,
  n100: (v) => Number.isInteger(v) && v >= 0 && v <= 100,
  big: (v) => Number.isInteger(v) && v >= 100 && v <= 9999,
  price: (v) => Number.isInteger(v.e) && v.e >= 1 && v.e <= 999 && [0, 10, 20, 25, 30, 40, 45, 50, 60, 70, 75, 80, 90, 95, 99].includes(v.c),
  time: (v) => v.h >= 0 && v.h <= 23 && v.m >= 0 && v.m <= 59,
  date: (v) => v.m >= 1 && v.m <= 12 && v.d >= 1 && v.d <= 31 && !(v.m === 2 && v.d > 28),
};
const PHONE_SHAPE = { es: /^[679]\d{8}$/, fr: /^0[1-9]\d{8}$/, it: /^3[2-9]\d{8}$/, pt: /^[1-9]{2}9\d{8}$/, de: /^01[5-7]\d{7}$/ };
// What numbers.js itself says for the value: every reading the drill speaks or accepts comes from there.
function fromNumbers(kind, v, lang) {
  switch (kind) {
    case 'int': return [cardinal(v, lang)];
    case 'price': return price(v.e, v.c, lang);
    case 'time': return time(v.h, v.m, lang);
    case 'date': return date(v.d, v.m, lang);
    case 'phone': return phone(v, lang);
    default: return [];
  }
}

test('trials: every level in every language — values in range, spoken words from numbers.js, never the digits', () => {
  for (const id of IDS) {
    const c = COURSES[id];
    for (const lv of N.levelsFor(c)) {
      const round = N.makeRound(lv, c, all[id], { rng: rngFrom(id.charCodeAt(0) + lv.length), dir: 'hear' });
      assert.equal(round.length, N.TRIALS, `${id} ${lv}: a round is 20`);
      assert.ok(new Set(round.map((tr) => tr.key)).size >= (lv === 'n20' ? 15 : 19), `${id} ${lv}: hardly a repeat`);
      for (const tr of round) {
        const where = `${id} ${lv} ${tr.key}`;
        assert.equal(tr.kind, N.KIND[lv]);
        if (lv === 'phone') assert.match(tr.value, PHONE_SHAPE[id], where);
        else assert.ok(inRange[lv](tr.value), where);
        assert.ok(tr.say && !/\d/.test(tr.say), `${where}: spoken in words — "${tr.say}"`);
        // (the German phone reading of de17 — the code digit by digit, then pairs — is put together from numbers.js)
        const own = fromNumbers(tr.kind, tr.value, c.lang);
        const deCode = id === 'de' && lv === 'phone' && tr.say === N.phoneReadings(tr.value, c.lang).at(-1);
        assert.ok(own.includes(tr.say) || deCode, `${where}: "${tr.say}" is a numbers.js reading`);
        assert.ok(tr.answers.includes(tr.say) && tr.core[0] === tr.say, where);
        // The digits as shown read back as the same value (the keypad direction accepts what the screen shows).
        assert.ok(N.checkDigits(tr, tr.shown), `${where}: "${tr.shown}" reads back`);
        // Each reading of it is right in words.
        for (const r of tr.core) assert.ok(N.checkWords(tr, r, c).ok, `${where}: "${r}" accepted in words`);
      }
    }
  }
});

test('trials: before 21–99 are taught, prices and times use only what the price and time units teach', () => {
  for (const id of ['es', 'de']) {
    const c = COURSES[id];
    const early = learner(c, `${id}06`);
    for (const tr of N.makeRound('price', c, early, { rng: rngFrom(9) })) {
      assert.ok(tr.value.e <= 12 && [0, 10, 20, 30, 40, 50].includes(tr.value.c), `${id} ${tr.key}`);
    }
    for (const tr of N.makeRound('time', c, early, { rng: rngFrom(4) })) {
      assert.equal(tr.value.m % 5, 0, `${id} ${tr.key}`);
      assert.ok(![25, 35].includes(tr.value.m), `${id} ${tr.key}: no 25 or 35`);
      assert.ok(time(tr.value.h, tr.value.m, c.lang).includes(tr.say), `${id} ${tr.key}: a numbers.js reading`);
      // every number said is 20 or under, or a ten the unit teaches (cuarto, media, halb are words, not numbers;
      // cuarenta y cinco is 45, not 40 and 5)
      for (const n of N.numbersIn(tr.say, c.lang)) assert.ok(n <= 20 || [30, 40, 50].includes(n), `${id} ${tr.key}: ${n} in "${tr.say}"`);
    }
  }
  assert.deepEqual(N.numbersIn('las dos y cuarenta y cinco', 'es-ES'), [2, 45]);
  assert.deepEqual(N.numbersIn('vierzehn Uhr fünfundvierzig', 'de-DE'), [14, 45]);
  assert.deepEqual(N.numbersIn('vinte e duas horas e trinta', 'pt-BR'), [22, 30], 'both genders read back');
});

test('trials: a clock phrase is spoken only once the course has taught it; every reading is still an answer', () => {
  // No unit teaches counting back from the hour in Spanish (menos), Viertel / nach / vor in German, or para as in
  // Portuguese yet: those readings are never spoken, at the unit that opens times or after the whole course.
  const UNTAUGHT = { es: /\bmenos\b/, de: /\b(Viertel|nach|vor)\b/, pt: /\bpara\b/ };
  for (const [id, at] of [['es', 'es06'], ['es', null], ['de', 'de06'], ['de', null], ['pt', 'pt15'], ['pt', null]]) {
    const c = COURSES[id];
    const cs = at ? learner(c, at) : all[id];
    const round = [];
    for (let k = 0; k < 10; k++) round.push(...N.makeRound('time', c, cs, { rng: rngFrom(31 + k) }));
    const untaught = round.filter((tr) => UNTAUGHT[id].test(tr.say));
    assert.equal(untaught.length, 0, `${id} at ${at || 'the end'}: ${untaught.slice(0, 3).map((tr) => tr.say).join('; ')}`);
    assert.ok(round.every((tr) => tr.core[0] === tr.say && tr.answers.includes(tr.say)), `${id}: the spoken reading shown first`);
    // …and the readings with them are right in words all the same
    const { c: cc, tr } = make(id, 'time', { h: 14, m: 45 });
    assert.ok(N.checkWords(tr, { es: 'las tres menos cuarto', de: 'Viertel vor drei', pt: 'quinze para as três' }[id], cc).ok, `${id}: still an answer`);
  }
  // de06 teaches drei Uhr and halb acht (and sieben Uhr dreißig): those, or the hour and minutes in numbers.
  const de = COURSES.de;
  const says = N.makeRound('time', de, learner(de, 'de06'), { rng: rngFrom(8), n: 40 }).map((tr) => tr.say);
  assert.ok(says.every((x) => /\bUhr\b|^halb /.test(x)), says.join('; '));
  assert.ok(says.some((x) => /^halb /.test(x)) && says.some((x) => /Uhr \S+$/.test(x)), 'halb and Uhr with minutes both heard');
  // Once an item the learner has met uses a phrase, it may be spoken: Spanish with "Son las tres menos cuarto".
  const es = COURSES.es;
  const fake = { id: 'es', units: [{ id: 'x', items: [{ id: 'x1', t: 'Son las tres menos cuarto.' }, { id: 'x2', t: 'Son las tres y media.' }] }] };
  assert.equal(N.taughtTurns(fake, { intro: { x1: 1, x2: 1 } })('las tres menos cuarto'), true);
  assert.equal(N.taughtTurns(fake, { intro: { x2: 1 } })('las tres menos cuarto'), false, 'met only once the item is');
  assert.equal(N.taughtTurns(fake, { intro: { x2: 1 } })('las tres y media'), true);
  assert.equal(N.taughtTurns(fake, { intro: { x2: 1 } })('las tres y cuarto'), false, 'y cuarto not met');
  assert.equal(N.taughtTurns(es, null)('las tres menos cuarto'), true, 'without a learner, everything');
  // makeTrial on its own (no learner): every phrase, as before
  const rng = rngFrom(3);
  let menos = 0;
  for (let k = 0; k < 300; k++) if (/menos/.test(N.makeTrial('time', es, { rng, known: 'big' }).say)) menos++;
  assert.ok(menos > 0);
});

test('trials: written as in the country — 3,50 €, R$ 3,50, 14 h 30, 05.03., phone groups', () => {
  const sh = (kind, v, lang) => N.shownOf(kind, v, lang).replace(/ /g, ' ');
  assert.equal(sh('price', { e: 3, c: 50 }, 'es-ES'), '3,50 €');
  assert.equal(sh('price', { e: 12, c: 0 }, 'de-DE'), '12 €');
  assert.equal(sh('price', { e: 3, c: 50 }, 'pt-BR'), 'R$ 3,50');
  assert.equal(sh('price', { e: 12, c: 0 }, 'pt-BR'), 'R$ 12,00');
  assert.equal(sh('price', { e: 99, c: 90 }, 'ru-RU'), '99,90 ₽');
  assert.equal(sh('time', { h: 14, m: 30 }, 'es-ES'), '14:30');
  assert.equal(sh('time', { h: 9, m: 5 }, 'de-DE'), '9:05');
  assert.equal(sh('time', { h: 14, m: 30 }, 'fr-FR'), '14 h 30');
  assert.equal(sh('time', { h: 20, m: 0 }, 'fr-FR'), '20 h');
  assert.equal(sh('date', { d: 5, m: 3 }, 'de-DE'), '05.03.');
  assert.equal(sh('date', { d: 5, m: 3 }, 'es-ES'), '05/03');
  assert.equal(sh('date', { d: 5, m: 3 }, 'ru-RU'), '05.03');
  assert.equal(sh('phone', '612345678', 'es-ES'), '612 34 56 78');
  assert.equal(sh('phone', '0612345678', 'fr-FR'), '06 12 34 56 78');
  assert.equal(sh('phone', '3471234567', 'it-IT'), '347 123 4567');
  assert.equal(sh('phone', '11987654321', 'pt-BR'), '(11) 98765-4321');
  assert.equal(sh('phone', '0173486290', 'de-DE'), '0173 48 62 90');
});

test('readings: German phones also as de17 says them; Brazil says meia; Spain groups 3-2-2-2', () => {
  assert.ok(N.phoneReadings('0173486290', 'de-DE').includes('null eins sieben drei, achtundvierzig, zweiundsechzig, neunzig'), 'the de17 item');
  assert.ok(N.phoneReadings('11987654321', 'pt-BR')[0].includes('meia'));
  assert.equal(N.phoneReadings('612345678', 'es-ES')[0], 'seiscientos doce, treinta y cuatro, cincuenta y seis, setenta y ocho');
  assert.equal(N.phoneReadings('0612345678', 'fr-FR')[0], 'zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit');
  // German cardinals: 1100 also as tausendeinhundert and elfhundert; 100–199 with ein-
  const de = N.intReadings(1100, 'de-DE');
  for (const w of ['tausendhundert', 'tausendeinhundert', 'eintausendeinhundert', 'elfhundert']) assert.ok(de.includes(w), w);
  assert.ok(N.intReadings(2150, 'de-DE').includes('zweitausendeinhundertfünfzig'));
  assert.ok(N.intReadings(120, 'de-DE').includes('einhundertzwanzig'));
  // Spanish and Portuguese: a final one or two in either gender (veintiún / treinta y una euros or personas)
  for (const w of ['treinta y uno', 'treinta y un', 'treinta y una']) assert.ok(N.intReadings(31, 'es-ES').includes(w), w);
  assert.ok(N.intReadings(201, 'es-ES').includes('doscientas una') && !N.intReadings(201, 'es-ES').includes('doscientos una'), 'una only with -cientas');
  assert.ok(N.intReadings(32, 'pt-BR').includes('trinta e duas') && N.intReadings(41, 'pt-BR').includes('quarenta e uma'));
  // Russian: the counting form, and the feminine one / two
  assert.deepEqual(N.intReadings(21, 'ru-RU'), ['двадцать один', 'двадцать одна']);
  assert.deepEqual(N.intReadings(8, 'ru-RU'), ['восемь'], 'no oblique case (восьми) as a reading of the digits');
});

// ── Answers in digits (hear → keypad) ────────────────────────────────────────
const trialOf = (kind, value, extra = {}) => ({ kind, value, twelve: false, answers: [], core: [], ...extra });
test('digits: 14:30, 14.30, 1430, 14h30 and 14 h 30 are one time; the 12-hour rule only for a 12-hour reading', () => {
  const plain = trialOf('time', { h: 14, m: 30 });
  for (const x of ['14:30', '14.30', '1430', '14h30', '14 h 30', '14,30', '14 30', ' 14:30 ']) assert.ok(N.checkDigits(plain, x), x);
  for (const x of ['2:30', '230', '14:03', '15:30', '1:430', '', '14:', ':30', '2430']) assert.ok(!N.checkDigits(plain, x), `not: ${x}`);
  // "las dos y media": 2:30 or 14:30
  const twelve = trialOf('time', { h: 14, m: 30 }, { twelve: true });
  for (const x of ['2:30', '02:30', '230', '14:30']) assert.ok(N.checkDigits(twelve, x), x);
  assert.ok(!N.checkDigits(twelve, '3:30'));
  // midnight is 0:00 and 24:00; a whole hour may be typed without minutes
  const midnight = trialOf('time', { h: 0, m: 0 });
  for (const x of ['0:00', '00:00', '24:00', '0', '24h']) assert.ok(N.checkDigits(midnight, x), x);
  assert.ok(!N.checkDigits(midnight, '12:00'), 'medianoche is not noon');
  // In a round: a 24-hour reading needs the 24-hour digits, a named noon its own hour.
  const es = COURSES.es;
  for (const tr of N.makeRound('time', es, all.es, { n: 20, rng: rngFrom(21) })) {
    const { h, m } = tr.value;
    const pm = `${(h + 12) % 24}:${String(m).padStart(2, '0')}`;
    const is24 = tr.say === time(h, m, es.lang).at(-1) && h > 12;
    if (is24) assert.ok(!tr.twelve && !N.checkDigits(tr, pm), `${tr.say}: only ${h}:${m}`);
    if (/mediod|medianoche/.test(tr.say)) assert.ok(!tr.twelve, tr.say);
  }
  // In the hour after midnight the everyday reading is spoken, never a reading of the display (las cero cero cinco).
  for (const id of IDS) {
    const c = COURSES[id];
    const rng = rngFrom(5);
    for (let k = 0; k < 400; k++) {
      const tr = N.makeTrial('time', c, { rng, known: 'big' });
      if (tr.value.h === 0) assert.equal(tr.say, time(0, tr.value.m, c.lang)[0], `${id} ${tr.key}`);
    }
  }
});

test('digits: prices, whole numbers, dates and phone numbers in the forms people key them', () => {
  const p = trialOf('price', { e: 3, c: 50 });
  for (const x of ['3,50', '3.50', '3,5', '3€50', '3,50 €', 'R$ 3,50', '350', '3, 50']) assert.ok(N.checkDigits(p, x), x);
  for (const x of ['3', '3,05', '35', '30,50', '3,500']) assert.ok(!N.checkDigits(p, x), `not: ${x}`);
  const whole = trialOf('price', { e: 350, c: 0 });
  assert.ok(N.checkDigits(whole, '350') && N.checkDigits(whole, '350,00') && !N.checkDigits(whole, '3,50'));
  const n = trialOf('int', 2500);
  for (const x of ['2500', '2.500', '2,500', '2 500', '02500']) assert.ok(N.checkDigits(n, x), x);
  for (const x of ['25.00', '250', '2.5', '25 00']) assert.ok(!N.checkDigits(n, x), `not: ${x}`);
  const d = trialOf('date', { d: 15, m: 5 });
  for (const x of ['15/5', '15/05', '15.05.', '15.5', '15-5', '15 5', '1505']) assert.ok(N.checkDigits(d, x), x);
  for (const x of ['5/15', '15/6', '155', '1515']) assert.ok(!N.checkDigits(d, x), `not: ${x}`);
  assert.equal(N.parseDate('31/04'), null, 'no 31 April');
  const ph = trialOf('phone', '0612345678');
  for (const x of ['0612345678', '06 12 34 56 78', '06-12-34-56-78', '06.12.34.56.78']) assert.ok(N.checkDigits(ph, x), x);
  assert.ok(!N.checkDigits(ph, '612345678'), 'the 0 counts');
});

// ── Answers in words (digits → said or typed) ───────────────────────────────
const make = (id, level, value) => {
  const c = COURSES[id];
  const r = N.readingsOf(N.KIND[level], value, c.lang);
  return { c, tr: { level, kind: N.KIND[level], value, say: r.say[0], twelve: false, answers: r.all, core: r.core } };
};
test('words: every reading, with the words people put before it; digits are not words', () => {
  const ok = (id, level, value, text) => { const { c, tr } = make(id, level, value); return N.checkWords(tr, text, c); };
  for (const [id, text] of [['es', 'las dos y media'], ['es', 'son las dos y media'], ['es', 'a las catorce treinta'], ['fr', 'il est deux heures et demie'], ['fr', 'quatorze heures trente'],
    ['de', 'halb drei'], ['de', 'Es ist vierzehn Uhr dreißig'], ['it', 'le due e mezza'], ['it', 'alle due e mezza'], ['it', 'sono le quattordici e trenta'], ['pt', 'duas e meia'], ['pt', 'às duas e meia'],
    ['ru', 'половина третьего'], ['ru', 'четырнадцать тридцать']]) {
    assert.ok(ok(id, 'time', { h: 14, m: 30 }, text).ok, `${id}: ${text}`);
  }
  assert.ok(ok('it', 'time', { h: 1, m: 0 }, "all'una").ok);
  assert.ok(ok('pt', 'time', { h: 13, m: 0 }, 'à uma hora').ok);
  assert.ok(!ok('es', 'time', { h: 14, m: 30 }, 'las tres y media').ok, 'another time');
  for (const [id, text] of [['es', 'tres cincuenta'], ['es', 'son tres euros con cincuenta'], ['de', 'Das macht drei Euro fünfzig'], ['it', 'tre euro e cinquanta'], ['fr', 'trois euros cinquante'], ['pt', 'três e cinquenta'], ['ru', 'три рубля пятьдесят копеек']]) {
    assert.ok(ok(id, 'price', { e: 3, c: 50 }, text).ok, `${id}: ${text}`);
  }
  for (const [id, text] of [['es', 'quince de mayo'], ['es', 'el quince de mayo'], ['de', 'am fünfzehnten Mai'], ['de', 'den fünfzehnten Mai'], ['it', "il quindici maggio"], ['fr', 'le quinze mai'], ['ru', 'пятнадцатого мая']]) {
    assert.ok(ok(id, 'date', { d: 15, m: 5 }, text).ok, `${id}: ${text}`);
  }
  const digits = ok('es', 'n100', 34, '34');
  assert.equal(digits.ok, false);
  assert.equal(digits.result, 'digits');
  assert.equal(ok('es', 'n100', 34, '').ok, false);
});

test('words: the readings natives use that numbers.js does not list — 12-hour times, short prices, regional forms', () => {
  const ok = (id, level, value, text) => { const { c, tr } = make(id, level, value); return N.checkWords(tr, text, c).ok; };
  // 14:30 on the 12-hour clock with its minutes, in every language
  for (const [id, text] of [['es', 'las dos treinta'], ['es', 'las dos y treinta'], ['pt', 'duas e trinta'], ['fr', 'deux heures trente'], ['it', 'le due e trenta'],
    ['it', 'sono le due e trenta'], ['de', 'zwei Uhr dreißig'], ['ru', 'два тридцать'], ['ru', 'два часа тридцать минут'], ['ru', 'четырнадцать часов тридцать минут'],
    ['es', 'a las catorce y treinta'], ['fr', 'quatorze heures et demie'], ['pt', 'quatorze e trinta']]) {
    assert.ok(ok(id, 'time', { h: 14, m: 30 }, text), `${id}: ${text}`);
  }
  assert.ok(ok('es', 'time', { h: 14, m: 15 }, 'las dos y quince'));
  assert.ok(ok('fr', 'time', { h: 14, m: 45 }, 'deux heures quarante-cinq'));
  assert.ok(ok('de', 'time', { h: 14, m: 20 }, 'zehn vor halb drei') && ok('de', 'time', { h: 14, m: 40 }, 'zehn nach halb drei'));
  assert.ok(ok('de', 'time', { h: 14, m: 15 }, 'viertel drei') && ok('de', 'time', { h: 14, m: 45 }, 'dreiviertel drei'));
  assert.ok(ok('pt', 'time', { h: 14, m: 45 }, 'quinze pras três') && ok('pt', 'time', { h: 12, m: 40 }, 'vinte pra uma'));
  assert.ok(ok('ru', 'time', { h: 13, m: 30 }, 'час тридцать'));
  assert.ok(ok('fr', 'time', { h: 0, m: 30 }, 'minuit et demie') && ok('fr', 'time', { h: 0, m: 30 }, 'minuit trente'));
  // …and never another time: 10 before half three is 14:20 only; два тридцать is 2:30 or 14:30, never 15:30
  assert.ok(!ok('de', 'time', { h: 14, m: 40 }, 'zehn vor halb drei') && !ok('ru', 'time', { h: 15, m: 30 }, 'два тридцать'));
  assert.ok(!ok('es', 'time', { h: 2, m: 30 }, 'las catorce treinta'), 'a morning time is not said on the 24-hour clock as the afternoon');
  // prices said at the till
  for (const [id, text] of [['fr', 'trois cinquante'], ['fr', 'ça fait trois cinquante'], ['fr', 'trois euros cinquante centimes'], ['ru', 'три рубля пятьдесят'], ['it', 'tre euro cinquanta'], ['pt', 'três reais cinquenta']]) {
    assert.ok(ok(id, 'price', { e: 3, c: 50 }, text), `${id}: ${text}`);
  }
  assert.ok(!ok('fr', 'price', { e: 3, c: 50 }, 'trois soixante'));
  // numbers: одна тысяча … as on banknotes, нуль; vingt et une
  assert.ok(ok('ru', 'big', 1500, 'одна тысяча пятьсот') && ok('ru', 'big', 1500, 'тысяча пятьсот') && !ok('ru', 'big', 2500, 'одна тысяча пятьсот'));
  assert.ok(ok('ru', 'n20', 0, 'нуль') && ok('ru', 'n20', 0, 'ноль'));
  assert.ok(ok('fr', 'n100', 21, 'vingt et une') && ok('pt', 'n20', 14, 'quatorze'));
});

test('words: spelling — slips forgiven outside the literacy course, never in it; compounds apart; 1990 hyphens', () => {
  const run = (id, level, value, text) => { const { c, tr } = make(id, level, value); return N.checkWords(tr, text, c); };
  const slip = run('es', 'n100', 34, 'treinta y cuattro');
  assert.ok(slip.ok && slip.result === 'typo' && slip.best === 'treinta y cuatro', 'a finger slip, shown');
  assert.equal(run('es', 'n100', 34, 'treinta y cinco').ok, false, 'another number is wrong');
  assert.equal(run('es', 'n100', 34, 'treinta y cuarto').ok, false, 'a real word (cuarto) is not a slip for cuatro');
  assert.ok(run('it', 'n100', 23, 'ventitre').ok, 'an accent left out: right, with the accent shown');
  const apart = run('de', 'n100', 34, 'vier und dreißig');
  assert.ok(apart.ok && apart.result === 'spelling' && apart.best === 'vierunddreißig', 'German writes it as one word: right, the spelling shown');
  assert.ok(run('it', 'n100', 33, 'trenta tre').ok);
  assert.ok(run('de', 'n100', 34, 'vierunddreissig').ok, 'ss for ß');
  assert.ok(run('fr', 'n100', 91, 'quatre vingt onze').ok && run('fr', 'n100', 21, 'vingt-et-un').ok, 'hyphens or spaces (1990 spelling)');
  assert.ok(run('de', 'big', 1100, 'elfhundert').ok && run('de', 'big', 1100, 'tausendeinhundert').ok);
  // Russian (literacy): the exact spelling only
  assert.ok(run('ru', 'n20', 11, 'одиннадцать').ok);
  assert.equal(run('ru', 'n20', 11, 'одинадцать').ok, false, 'one н: wrong in the spelling course');
  assert.equal(run('ru', 'n20', 7, 'семь').ok, true);
  assert.equal(run('ru', 'n20', 7, 'сем').ok, false, 'no soft sign: wrong');
  assert.equal(run('ru', 'n100', 40, 'сорок').ok, true);
  assert.equal(run('ru', 'n100', 40, 'сарок').ok, false);
  assert.ok(run('ru', 'big', 500, 'пятьсот').ok && !run('ru', 'big', 500, 'пятсот').ok);
  assert.ok(run('ru', 'n20', 15, 'пятнадцать').ok, 'ё and е alike, stress marks ignored');
});

test('words: in the literacy course a misspelt number word is paired with its word, for the rule it breaks', () => {
  const ru = COURSES.ru;
  const pairs = (level, value, text) => { const r = N.readingsOf(N.KIND[level], value, ru.lang); return N.slipPairs({ answers: r.all }, text, ru); };
  assert.deepEqual(pairs('n20', 5, 'пят'), [{ typed: 'пят', target: 'пять' }]);
  assert.deepEqual(pairs('big', 2500, 'две тысечи пятсот'), [{ typed: 'тысечи', target: 'тысячи' }, { typed: 'пятсот', target: 'пятьсот' }]);
  assert.deepEqual(pairs('n100', 60, 'шездесят'), [{ typed: 'шездесят', target: 'шестьдесят' }]);
  assert.deepEqual(pairs('n100', 40, 'тридцать'), [], 'another number is not a slip');
  assert.deepEqual(pairs('n20', 3, 'два'), []);
  assert.deepEqual(pairs('n20', 5, 'пять'), [], 'nothing misspelt');
  assert.deepEqual(pairs('n100', 21, 'двадцать'), [], 'a word missing: no word-for-word slip');
  // …and js/slips.js names the rule (the soft sign, double letters), as in a session.
  const unitOf = (text, level, value) => explainSlips(ru, pairs(level, value, text)).map((w) => w.unit);
  if (ru.slips?.ru11) assert.deepEqual(unitOf('пят', 'n20', 5), ['ru11']);
  if (ru.slips?.ru15) assert.deepEqual(unitOf('одинадцать', 'n20', 11), ['ru15']);
});

test('words: a phone number in any grouping — pairs, digit by digit, mixed; meia in Brazil', () => {
  const run = (id, value, text) => { const { c, tr } = make(id, 'phone', value); return N.checkWords(tr, text, c).ok; };
  assert.ok(run('fr', '0612345678', 'zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit'));
  assert.ok(run('fr', '0612345678', 'zéro six un deux trois quatre cinq six sept huit'));
  assert.ok(run('fr', '0612345678', 'zéro six douze trente-quatre cinq six sept huit'), 'mixed');
  assert.ok(!run('fr', '0612345678', 'zéro six douze trente-quatre cinquante-six soixante-dix-sept'), 'one digit off');
  assert.ok(run('pt', '11987654321', 'um um nove oito sete meia cinco quatro três dois um'));
  assert.ok(run('pt', '11987654321', 'onze nove oito sete seis cinco quatro três dois um'));
  assert.ok(run('es', '612345678', 'seis doce treinta y cuatro cincuenta y seis setenta y ocho'));
  assert.ok(run('de', '0173486290', 'null eins sieben drei achtundvierzig zweiundsechzig neunzig'));
  assert.ok(run('de', '0173486290', 'null eins sieben drei vier acht sechs zwo neun null'));
});

test('speech: digits a recogniser writes count as the number; words as checkSpoken hears them; never any number', () => {
  const said = (id, level, value, list) => { const { c, tr } = make(id, level, value); return N.checkSaid({ ...tr, dir: 'read' }, list, c).ok; };
  assert.ok(said('es', 'time', { h: 14, m: 30 }, ['14:30']));
  assert.ok(said('es', 'time', { h: 14, m: 30 }, ['son las 2:30']), '"las dos y media", written 2:30');
  assert.ok(said('es', 'time', { h: 14, m: 30 }, ['las dos y media']));
  assert.ok(said('es', 'time', { h: 14, m: 30 }, ['las 2 y media']), 'a digit inside words');
  assert.ok(!said('es', 'time', { h: 14, m: 30 }, ['las 2']), 'a lone hour is not 2:30');
  assert.ok(!said('es', 'time', { h: 14, m: 30 }, ['3:30']));
  assert.ok(said('es', 'price', { e: 3, c: 50 }, ['3,50 €']));
  assert.ok(said('es', 'price', { e: 3, c: 50 }, ['tres con 50']));
  assert.ok(said('de', 'price', { e: 3, c: 50 }, ['3 € 50']));
  assert.ok(said('es', 'n100', 34, ['34']));
  assert.ok(said('es', 'n100', 34, ['treinta y cuatro']));
  assert.ok(!said('es', 'n100', 34, ['35']), 'not anyNumber: 35 is not 34');
  assert.ok(!said('es', 'n100', 34, ['treinta y cinco']));
  assert.ok(!said('es', 'n100', 34, ['34 35']), 'two numbers: not the one');
  assert.ok(said('es', 'big', 2500, ['2500']) && said('es', 'big', 2500, ['2.500']) && said('es', 'big', 2500, ['dos mil quinientos']));
  assert.ok(said('fr', 'phone', '0612345678', ['06 12 34 56 78']));
  assert.ok(said('fr', 'phone', '0612345678', ['zéro six 12 34 56 78']), 'words and digits mixed');
  assert.ok(!said('fr', 'phone', '0612345678', ['06 12 34 56 79']));
  assert.ok(said('es', 'date', { d: 15, m: 5 }, ['15 de mayo']));
  assert.ok(said('es', 'date', { d: 15, m: 5 }, ['15/05']));
  assert.ok(!said('es', 'date', { d: 15, m: 5 }, ['16 de mayo']));
  assert.ok(!said('es', 'n20', 3, []), 'nothing heard');
  // A date as a recogniser writes it: the day in digits before the month's name (15. Mai, 1er mai, 15 мая).
  for (const [id, d, m, text] of [['de', 15, 5, 'am 15. Mai'], ['de', 3, 10, '3. Oktober'], ['de', 3, 10, 'der 3. Oktober'], ['de', 15, 3, 'am 15. März'], ['fr', 1, 5, '1er mai'],
    ['fr', 1, 5, 'le 1er mai'], ['es', 15, 5, 'el 15 de mayo'], ['it', 15, 5, 'il 15 maggio'], ['pt', 15, 5, '15 de maio'], ['ru', 15, 5, '15 мая'], ['de', 15, 5, 'am 15. Mai 2027']]) {
    assert.ok(said(id, 'date', { d, m }, [text]), `${id}: ${text}`);
  }
  assert.ok(!said('de', 'date', { d: 15, m: 5 }, ['am 16. Mai']) && !said('de', 'date', { d: 15, m: 5 }, ['15. Juni']) && !said('fr', 'date', { d: 1, m: 5 }, ['2 mai']));
  assert.ok(!said('de', 'date', { d: 15, m: 5 }, ['am 15. 16. Mai']), 'two days: not the one');
  // The 12-hour clock only for a shown afternoon (or 0:30 said as 12:30): a shown 2:30 is not 14:30, as in words.
  assert.ok(!said('es', 'time', { h: 2, m: 30 }, ['14:30']), 'shown 2:30, said 14:30');
  assert.ok(said('es', 'time', { h: 2, m: 30 }, ['2:30']));
  assert.ok(said('es', 'time', { h: 0, m: 30 }, ['12:30']) && !said('es', 'time', { h: 12, m: 30 }, ['0:30']));
  assert.equal(N.checkWords(make('es', 'time', { h: 2, m: 30 }).tr, 'las catorce treinta', COURSES.es).ok, false, 'typed: the same rule');
});

// ── The level-up rule and the record ────────────────────────────────────────
test('level-up: a full round at 90% or more moves on, once and for good; times kept as the median', () => {
  const es = COURSES.es;
  const cs = learner(es, 'es27');
  assert.equal(N.nextLevel(es, cs), 'n20');
  assert.ok(N.movesUp(20, 18) && !N.movesUp(20, 17) && !N.movesUp(19, 19) && N.movesUp(20, 20));
  const r1 = N.finishRound(cs, 'n20', { n: 20, ok: 17, ms: 2400, dir: 'hear' }, NOW - 2 * DAY);
  assert.ok(!r1.up && !r1.passedRound && r1.xp === 4);
  assert.equal(N.nextLevel(es, cs), 'n20', '85%: stays');
  const short = N.finishRound(cs, 'n20', { n: 12, ok: 12, ms: 2000, dir: 'read' }, NOW - DAY);
  assert.ok(!short.up, 'a stopped round never moves up');
  const r2 = N.finishRound(cs, 'n20', { n: 20, ok: 18, ms: 1900.4, dir: 'hear' }, NOW);
  assert.ok(r2.up && r2.passedRound);
  assert.deepEqual(cs.ext.num.n20, { n: 20, ok: 18, ms: 1900, ts: NOW, d: 'hear', k: 3, up: true });
  assert.equal(r2.prev.ms, 2000, 'the last round is there to compare times');
  assert.equal(N.nextLevel(es, cs), 'n100', 'moved up');
  const bad = N.finishRound(cs, 'n20', { n: 20, ok: 9 }, NOW + DAY);
  assert.ok(!bad.up && cs.ext.num.n20.up === true, 'a later bad round does not take it back');
  assert.equal(N.finishRound(cs, 'n100', { n: 0, ok: 0 }).xp, 0, 'nothing answered: nothing stored');
  assert.equal(cs.ext.num.n100, undefined);
  assert.equal(N.finishRound(cs, 'n100', { n: 5, ok: 9 }, NOW).rec.ok, 5, 'never more right than asked');
  assert.equal(N.median([3000, 1000, 2000]), 2000);
  assert.equal(N.median([1000, 2000]), 1500);
  assert.equal(N.median([]), 0);
  // Every open level passed: the one practised longest ago comes back, after three days.
  for (const lv of N.LEVELS) N.finishRound(cs, lv, { n: 20, ok: 20 }, NOW - (lv === 'time' ? 9 : 4) * DAY);
  assert.equal(N.nextLevel(es, cs), null);
  assert.equal(N.reviewLevel(es, cs, NOW), 'time');
  assert.equal(N.reviewLevel(es, cs, NOW - 7 * DAY), null, 'nothing practised three days before then');
});

test('sanitizer: known levels, numbers in range, junk dropped; the store keeps it through a reload', () => {
  const raw = {
    n20: { n: 20, ok: 25, ms: -4, ts: NOW, d: 'hear', up: true, k: 2 },
    n100: { n: 'x' }, phone: { n: 3.7, ok: 1, ms: 9e9, ts: 'soon', d: 'sideways', up: 'yes' }, weird: { n: 1 }, big: null,
  };
  assert.deepEqual(N.cleanNum(raw), {
    n20: { n: 20, ok: 20, ms: 0, ts: NOW, d: 'hear', k: 2, up: true },
    phone: { n: 3, ok: 1, ms: 600000, ts: 0, d: 'hear', k: 1 },
  });
  assert.equal(N.cleanNum('junk'), undefined);
  assert.equal(sanitizer('num'), N.cleanNum);
  const st = sanitize({ ui: 'en', onboarded: true, course: 'es', courses: { es: { cards: {}, ext: { num: raw } } } });
  assert.deepEqual(Object.keys(st.courses.es.ext.num), ['n20', 'phone']);
  assert.equal(sanitize({ ui: 'en', courses: { es: { cards: {}, ext: { num: [] } } } }).courses.es.ext.num, undefined);
  // A round dated in the future (a clock set wrong, or a backup from such a device) is brought back to now: it
  // would make every day "done today" until then, and hold the filler back.
  const ahead = N.cleanNum({ n20: { n: 20, ok: 20, ts: NOW + 200 * DAY, up: true } }, { now: NOW });
  assert.equal(ahead.n20.ts, NOW);
  const es = COURSES.es;
  const cs = { ...learner(es, 'es27'), ext: { num: ahead } };
  assert.ok(!N.doneToday(cs, NOW + DAY) && N.fillNumbers({ course: es, cs, now: NOW + DAY, steps: [] }), 'the next day the filler runs');
  const loaded = sanitize({ ui: 'en', courses: { es: { cards: {}, ext: { num: { n20: { n: 20, ok: 20, ts: Date.now() + 200 * DAY } } } } } });
  assert.ok(loaded.courses.es.ext.num.n20.ts <= Date.now(), 'on load, through the store');
});

// ── The filler slot ──────────────────────────────────────────────────────────
test('filler: a round when the plan runs out — once a day, the level to move up from, hearing first', () => {
  const es = COURSES.es;
  const slot = slots().find((s) => s.name === 'numbers');
  assert.ok(slot && slot.priority === 20 && slot.fill === N.fillNumbers && !slot.provide && slot.modes.join() === 'daily' && !slot.catchUp,
    'a filler only (never in the daily plan itself), after connected listening (10)');
  const cs = learner(es, 'es27');
  const step = N.fillNumbers({ course: es, cs, now: NOW, steps: [] });
  assert.deepEqual([step.kind, step.level, step.dir, step.n], ['numbers', 'n20', 'hear', 20]);
  assert.ok(step.ms > 60000 && step.maxMs >= step.ms);
  assert.equal(N.fillNumbers({ course: es, cs, now: NOW, steps: [step] }), null, 'not twice in a session');
  assert.equal(N.fillNumbers({ course: es, cs, now: NOW, steps: [], tog: { audio: false, mic: true } }).dir, 'read', 'sound off: reading');
  N.finishRound(cs, 'n20', { n: 20, ok: 15, dir: 'hear' }, NOW - DAY);
  assert.equal(N.fillNumbers({ course: es, cs, now: NOW, steps: [] }).dir, 'read', 'the two directions in turn');
  N.finishRound(cs, 'n20', { n: 20, ok: 15, dir: 'read' }, NOW - 3600000);
  assert.equal(N.fillNumbers({ course: es, cs, now: NOW, steps: [] }), null, 'one round a day');
  assert.equal(N.fillNumbers({ course: es, cs: learner(es, 'es05'), now: NOW, steps: [] }), null, 'nothing open yet');
  const ru = COURSES.ru;
  assert.equal(N.fillNumbers({ course: ru, cs: learner(ru, 'ru11'), now: NOW, steps: [] }).dir, 'read', 'the literacy course reads');
  // In the engine: nothing due, no new items left today (the unit items' ceiling reached, and the words lane's)
  // → the numbers round before "That's everything".
  const s = new Session({ course: es, cs: learner(es, 'es27'), minutes: 10, now: NOW, newToday: 99, wordsToday: WORDS_CAP });
  s.queue = [];
  assert.equal(s.extend(NOW), true);
  const got = s.next({ now: NOW });
  assert.equal(got.kind, 'numbers');
  assert.equal(got.slot, 'numbers');
  assert.equal(s.extend(NOW), false, 'asked once per session');
  // With the words lane's room left, the round still comes first; the lane's words come after it (on top of the
  // day's own work, data/FORMAT.md), and the round is not asked again.
  const withWord = buildCourse(esRaw, { words: [{ key: 'casa', t: 'casa', en: 'house', he: 'בית', frame: 'Es mi ___.', rank: 50, after: 'es01' }] });
  const w = new Session({ course: withWord, cs: learner(withWord, 'es27'), minutes: 10, now: NOW, newToday: 99 });
  w.queue = [];
  assert.equal(w.extend(NOW), true);
  assert.equal(w.next({ now: NOW }).kind, 'numbers');
  assert.equal(w.extend(NOW), true, 'then the words lane');
  const more = w.queue.splice(0);
  assert.ok(more.length && more.every((st) => st.kind === 'intro' && st.item.lane === 'words'), more.map((st) => st.kind).join());
  // a stray step of a level the course does not have is passed over by the view (levelsFor)
  assert.ok(!N.levelsFor(ru).includes('phone'));
});

test('filler: the time left in the session — the quicker direction, or no round, rather than running long', () => {
  const es = COURSES.es;
  const at = (cs, spent, extra = {}) => N.fillNumbers({ course: es, cs, now: NOW, steps: [], minutes: 10, session: { stats: { elapsed: spent } }, ...extra });
  const fresh = learner(es, 'es27');
  assert.equal(at(fresh, 7 * 60000).dir, 'hear', 'three minutes left: a hearing round (about 100 s)');
  assert.equal(at(fresh, 9 * 60000 + 40000), null, '20 s left: no round');
  // the next round would be reading (about 180 s): with two minutes left it is a hearing round instead
  const read = learner(es, 'es27');
  N.finishRound(read, 'n20', { n: 20, ok: 15, dir: 'hear' }, NOW - DAY);
  assert.equal(at(read, 6 * 60000).dir, 'read', 'four minutes: reading, in turn');
  assert.equal(at(read, 8 * 60000).dir, 'hear', 'two minutes: hearing');
  assert.equal(at(read, 8 * 60000, { tog: { audio: false, mic: true } }), null, 'two minutes, sound off: nothing');
  assert.equal(at(read, 10 * 60000 + 5000).dir, 'read', '"Keep going" past the time: five more minutes');
  assert.ok(N.estimateMs('phone', 'read') > N.estimateMs('n20', 'read') && N.estimateMs('n20', 'read') > N.estimateMs('n20', 'hear'));
  assert.equal(N.timeLeft({ minutes: 10 }), null, 'outside a session: no limit');
  // Directions: no voice for the language on the device → reading only (unknown counts as there).
  assert.deepEqual(N.dirsFor(es, { voice: false }), ['read']);
  assert.deepEqual(N.dirsFor(es, { voice: null }), ['hear', 'read']);
  assert.equal(N.nextDir(es, fresh, 'n20', { voice: false }), 'read');
});

// ── Strings ──────────────────────────────────────────────────────────────────
test('strings: every numbers key in English and Hebrew; no range of digits inside a sentence', async () => {
  const pack = (await import('../js/strings/numbers.js')).default;
  const keys = Object.keys(pack);
  assert.ok(keys.length > 40);
  for (const k of keys) {
    assert.ok(k.startsWith('num'), k);
    const [en, he] = STRINGS[k];
    assert.ok(en && he && /[֐-׿]/.test(he), k);
    assert.deepEqual(en.match(/\{\w+\}/g)?.sort() || [], he.match(/\{\w+\}/g)?.sort() || [], `${k}: the same slots`);
    assert.ok(!/\d[–-]\d/.test(he), `${k}: a digit range would turn around in Hebrew`);
  }
});
