// W2-P: checkpoints, can-do lists, course end and the honest level line (ROADMAP B13); the honest numbers of
// Progress and Home (B19); per-course reset and remove (B21); the text size (B22); the honest copy of §2.
//   node --test tests/progress2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as CP from '../js/checkpoint.js';
import { sanitize } from '../js/store.js';
import { DAY, dayKey, dayStart } from '../js/srs.js';
import { STRINGS, METHOD } from '../js/i18n.js';
import progress2 from '../js/strings/progress2.js';
import checkpointStrings from '../js/strings/checkpoint.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import * as L from '../js/listen.js';
import { words } from '../js/grade.js';
import { report } from '../tools/coverage.mjs';
import { cardFor } from '../js/views/method.js';

const NOW = new Date('2026-05-12T09:00:00').getTime();
const q = (answer) => ({ q: { en: 'Q?', he: 'ש?' }, options: [{ en: 'a', he: 'א' }, { en: 'b', he: 'ב' }, { en: 'c', he: 'ג' }], answer, lines: [0] });
const WORDS = ['casa', 'perro', 'gato', 'mesa', 'agua', 'pan', 'leche', 'calle', 'tren', 'coche', 'libro', 'carta', 'playa', 'mar', 'sol',
  'luna', 'cielo', 'rojo', 'verde', 'azul', 'grande', 'nuevo'];

// A course in the shape js/courses.js builds: `n` units of two items each, every unit with a story of four
// lines; units 2 and 5 say what they let you do, unit 3 has a "Say it your way" task.
function fixture({ n = 22, library = [], script = false } = {}) {
  const course = { id: 'xx', lang: 'es-ES', script, units: [], items: [], byId: {}, unitById: {}, transfer: [], lexicon: new Set(), library };
  for (let index = 0; index < n; index++) {
    const id = 'xx' + String(index + 1).padStart(2, '0');
    const w = WORDS[index % WORDS.length];
    const unit = {
      id, index, title: { en: 'Unit ' + w, he: 'יחידה ' + w }, items: [], cando: [], talk: null,
      story: { title: { en: w, he: w }, lines: [
        { who: 'Ana', t: `Hola, la ${w} está aquí.`, en: '', he: '' },
        { who: 'Luis', t: `¿Dónde está la ${w} grande?`, en: '', he: '' },
        { who: 'Ana', t: `La ${w} está en la calle.`, en: '', he: '' },
        { who: 'Luis', t: 'Muy bien, gracias.', en: '', he: '' }],
      questions: [q(0), q(1), q(2)] },
    };
    if (index === 1 || index === 4) unit.cando = [{ en: `I can talk about ${w}.`, he: `אני יכול/ה לדבר על ${w}.` }, { en: 'I can ask where it is.', he: 'אני יכול/ה לשאול איפה זה.' }];
    if (index === 2) unit.talk = { en: 'Say where things are.', he: 'אמרו איפה דברים נמצאים.', q: [{ en: 'Where is the bag?', he: 'איפה התיק?' }] };
    for (const [key, t] of [[w, `La ${w}`], [w + '_aqui', `La ${w} está aquí.`]]) {
      const item = { id: `${id}:${key}`, unit: id, t, en: t, he: t, alt: [], hom: [], k: t.split(' ').length <= 2 ? 'w' : 's', words: t.split(' ').length };
      unit.items.push(item); course.items.push(item); course.byId[item.id] = item;
    }
    course.units.push(unit); course.unitById[id] = unit;
  }
  return course;
}
// A learner who has met the first `units` units; `solid` of them in long-term memory.
function learner(course, { units = 0, solid = units, at = NOW - 40 * DAY } = {}) {
  const cs = { started: at, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {}, xp: 0 };
  course.units.slice(0, units).forEach((u, k) => {
    for (const it of u.items) {
      cs.intro[it.id] = at;
      const s = k < solid ? 40 : 3;
      for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s, d: 5, due: NOW + 5 * DAY, last: NOW - DAY, reps: 4, lapses: 0 };
    }
  });
  return cs;
}

test('can-do lists: ticked once the unit is solid, not once it is met; situations counted per statement', () => {
  const c = fixture();
  const cs = learner(c, { units: 5, solid: 2 });
  const rows = CP.candoRows(c, cs);
  assert.deepEqual(rows.map((r) => [r.unit.id, r.state]), [['xx02', 'solid'], ['xx05', 'met']]);
  assert.deepEqual(CP.situations(rows), { n: 2, of: 4 });
  // With titles: every unit, those that list nothing by title (cando: []), so a list is never shown as complete.
  const all = CP.candoRows(c, cs, c.units, { titles: true });
  assert.equal(all.length, c.units.length);
  assert.deepEqual(all.slice(0, 3).map((r) => [r.unit.id, r.cando.length, r.state]), [['xx01', 0, 'solid'], ['xx02', 2, 'solid'], ['xx03', 0, 'met']]);
  assert.deepEqual(CP.situations(all), { n: 2, of: 4 }, 'the count is the same');
  assert.deepEqual(CP.candoListed(c), { listed: 2, of: 22 });
  // Every unit of the Spanish, German, French, Italian and Portuguese courses lists its situations since the
  // back-fill; the Russian course only from ru19 on. Where some units list none, the screen says how many do
  // (cdPartial).
  for (const course of Object.values(COURSES)) {
    const { listed, of } = CP.candoListed(course);
    assert.ok(listed > 0 && listed <= of, course.id);
  }
  assert.match(STRINGS.cdPartial[0], /Only \{u\} of the \{all\} units list their situations so far/);
  assert.equal(CP.unitState(c, cs, c.units[9]), 'open');
  // One stubborn item does not hide a solid unit (80%): here a unit of two items needs both.
  cs.cards['xx02:perro|p'].s = 2;
  assert.equal(CP.unitState(c, cs, c.units[1]), 'met');
});

test('checkpoints: one after every 10 units met, the highest reached offered, "Not now" rests it on Home', () => {
  const c = fixture();
  assert.equal(CP.checkpointCount(c), 2);
  assert.equal(CP.dueCheckpoint(c, learner(c, { units: 9 })), 0);
  const cs = learner(c, { units: 21 });
  assert.equal(CP.reached(c, cs), 2);
  assert.equal(CP.dueCheckpoint(c, cs), 2, 'past 20 units, the second one: the first would check less than they know');
  assert.equal(CP.offerOnHome(c, cs, NOW), 2);
  CP.snooze(cs, 2, NOW);
  assert.equal(CP.offerOnHome(c, cs, NOW + DAY), 0);
  assert.equal(CP.offerOnHome(c, cs, NOW + CP.LATER_DAYS * DAY + DAY), 2, 'the rest ends');
  for (let i = 0; i < 5; i++) CP.saveRun(cs, 2, { ts: NOW + i, src: 'xx20', gist: [2, 3], detail: [1, 2] });
  assert.equal(CP.runsOf(cs, 2).length, CP.RUNS_KEPT, 'the newest runs are kept');
  assert.equal(CP.dueCheckpoint(c, cs), 0);
  assert.equal(cs.ext.checkpoint.later, undefined, 'a run clears "Not now"');
  assert.equal(CP.lastRun(cs).run.ts, NOW + 4);
});

// Every story of the units met marked heard, as after normal use.
const heardAll = (c, cs) => { for (const u of c.units) if (u.items.every((i) => cs.intro[i.id])) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 2, n: 3 }; return cs; };

test('checkpoint text: an unseen library text that is open, else an unheard conversation, else the 10·n-th one, marked as heard', () => {
  const lib = [{ id: 'xxL001', after: 'xx10', level: 1, kind: 'message', title: { en: 'Note', he: 'פתק' },
    lines: [{ t: 'La casa está aquí.', en: '', he: '' }, { t: 'La mesa está aquí.', en: '', he: '' }], questions: [q(0)] }];
  const c = fixture({ library: lib });
  const cs = learner(c, { units: 12 });
  assert.deepEqual([CP.pickText(c, cs, 1).src.id, CP.pickText(c, cs, 1).fresh], ['xxL001', true]);
  // The text heard already: the conversation of a unit met whose story is not finished yet (the latest)…
  cs.ext.listen = { cards: { xxL001: { s: 3, d: 5, due: NOW + DAY, last: NOW - DAY, reps: 1, lapses: 0 } }, meta: {} };
  assert.deepEqual([CP.pickText(c, cs, 1).src.id, CP.pickText(c, cs, 1).fresh], ['xx12', true]);
  // …never one an earlier checkpoint used (it stays new for its own screen, but is not unheard any more)…
  CP.saveRun(cs, 1, { ts: NOW, src: 'xx12', fresh: true, gist: [3, 3] });
  assert.equal(CP.pickText(c, cs, 1).src.id, 'xx11');
  // …and with every conversation heard: the tenth unit's, heard before (fresh: false, and the screen says so).
  heardAll(c, cs);
  assert.deepEqual([CP.pickText(c, cs, 1).src.id, CP.pickText(c, cs, 1).fresh], ['xx10', false]);
  const plain = fixture();
  assert.deepEqual(CP.pickText(plain, heardAll(plain, learner(plain, { units: 20 })), 2), { src: L.sourceById(plain, 'xx20'), fresh: false });
  // The intro and the result say which: "a text you have not heard" only for a fresh one.
  assert.match(STRINGS.cpLead[0], /\{what\}/);
  assert.match(STRINGS.cpWhatText[0], /not heard/);
  assert.match(STRINGS.cpWhatAgain[0], /heard before/);
  assert.match(STRINGS.cpWhatAgain[1], /ששמעתם כבר/);
  assert.match(STRINGS.cpHonestAgain[0], /had heard this conversation before/);
  assert.doesNotMatch(STRINGS.cpHonestAgain[0], /not met in this form/);
  assert.match(STRINGS.cpWhatAgainRead[0], /read before/);
});

test('checkpoint gist questions: options shuffled, the right one followed', () => {
  const question = { q: { en: 'Q?', he: 'ש?' }, options: ['a', 'b', 'c', 'd'].map((x) => ({ en: x, he: x })), answer: 0 };
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    const sq = CP.shuffleOptions(question, CP.rngFrom('g' + i));
    assert.equal(sq.options[sq.answer].en, 'a');
    assert.equal(sq.options.length, 4);
    seen.add(sq.answer);
  }
  assert.ok(seen.size >= 3, 'the right answer is not always in the same place');
  assert.equal(question.answer, 0, 'the course data is not changed');
});

test('checkpoint questions: detail options hold the line heard once and two lines not in the text; dictation elsewhere', () => {
  const c = fixture();
  const src = L.sourceById(c, 'xx05');
  const rng = CP.rngFrom('seed');
  const qs = CP.detailQuestions(c, src, { rng });
  assert.equal(qs.length, CP.DETAIL_N);
  for (const d of qs) {
    assert.equal(d.options.length, 3);
    assert.equal(d.options[d.answer], src.lines[d.line].t);
    const own = new Set(src.lines.map((l) => l.t.toLowerCase()));
    assert.equal(d.options.filter((o) => own.has(o.toLowerCase())).length, 1, 'distractors never come from the same text');
  }
  assert.deepEqual(CP.detailQuestions(c, src, { rng: CP.rngFrom('seed') }), CP.detailQuestions(c, src, { rng: CP.rngFrom('seed') }), 'the same seed, the same questions');
  const at = CP.dictationLine(c, src, qs.map((d) => d.line));
  assert.ok(at >= 0 && !qs.some((d) => d.line === at));
  assert.deepEqual(CP.dictationScore({ matched: 4, total: 5 }), { right: 4, of: 5 });
});

test('checkpoint detail questions: the wrong options come only from what the learner has met', () => {
  // The fixture: each unit has its own word, so a line of an unmet unit holds a word never seen.
  const c = fixture();
  const cs = heardAll(c, learner(c, { units: 6 }));
  const met = new Set(c.units.slice(0, 6).map((u) => u.story.lines[0].t.split(' ')[2]));
  for (let seed = 0; seed < 20; seed++) {
    for (const d of CP.detailQuestions(c, L.sourceById(c, 'xx05'), { rng: CP.rngFrom('m' + seed), cs })) {
      for (const [k, o] of d.options.entries()) if (k !== d.answer) {
        const w = WORDS.find((x) => new RegExp(`\\b${x}\\b`).test(o) && !['grande', 'calle'].includes(x));
        assert.ok(!w || met.has(w), `"${o}" holds ${w}, from a unit not met`);
      }
    }
  }
  // The real Spanish course after 22 units: no wrong option holds a word outside the items and conversations met.
  const es = COURSES.es;
  const ces = heardAll(es, learner(es, { units: 22 }));
  const known = new Set();
  const add = (s) => words(s, es.lang).split(' ').filter(Boolean).forEach((w) => known.add(w));
  for (const u of es.units.slice(0, 22)) { u.items.forEach((it) => add(it.t)); (u.story?.lines || []).forEach((l) => add(l.t)); }
  const src = CP.pickText(es, ces, 2).src;
  let wrong = 0;
  for (let seed = 0; seed < 20; seed++) {
    for (const d of CP.detailQuestions(es, src, { rng: CP.rngFrom('e' + seed), cs: ces })) {
      d.options.forEach((o, k) => { if (k !== d.answer) { wrong++; assert.ok(words(o, es.lang).split(' ').every((w) => !w || known.has(w)), `"${o}" holds a word not met`); } });
    }
  }
  assert.ok(wrong >= 40, `${wrong} wrong options checked`);
  // Too little met to draw from: the whole course is the fallback, so a question can still be asked.
  const one = learner(c, { units: 1 });
  assert.equal(CP.detailQuestions(c, L.sourceById(c, 'xx01'), { rng: CP.rngFrom(1), cs: one }).length, CP.DETAIL_N);
});

test('checkpoint prompts: the units\' own speaking tasks first, then general ones; the literacy course writes', () => {
  const c = fixture();
  const ps = CP.openPrompts(c, learner(c, { units: 10 }), { rng: CP.rngFrom(1) });
  assert.equal(ps.length, CP.PROMPTS);
  assert.equal(ps[0].task.en, 'Say where things are.');
  assert.equal(ps[0].q.en, 'Where is the bag?');
  assert.ok(ps.every((p) => p.task.en && /[֐-׿]/.test(p.task.he)));
  const lit = CP.openPrompts(fixture({ script: true }), learner(c, { units: 10 }), { rng: CP.rngFrom(1) });
  assert.ok(lit.every((p) => /^Write/.test(p.task.en)), 'the literacy course spends the minute writing');
  assert.deepEqual(CP.cefrFor('A2', true).map((s) => s.sk), ['read', 'write']);
  assert.equal(CP.cefrFor('A1').length, 5);
  for (const lv of ['A1', 'A2']) for (const s of CP.CEFR[lv]) assert.ok(s.en && /[֐-׿]/.test(s.he));
});

test('checkpoint score: understood, dictation, speaking and self-assessment, each null when not asked', () => {
  const s = CP.scoreRun({ gist: [2, 3], detail: [2, 2], dict: [4, 5], speak: [1, 2, 3], cefr: { level: 'A1', a: [2, 1, 0, 2] } });
  assert.equal(s.understood, 0.8);
  assert.equal(s.dict, 0.8);
  assert.equal(s.speak, 2);
  assert.equal(s.self, 0.625);
  assert.deepEqual(CP.scoreRun({ gist: [0, 0] }), { understood: null, right: 0, asked: 0, dict: null, speak: null, self: null });
});

test('the level line only ever says "toward": A1 until words, hours and a checkpoint all agree', () => {
  const good = { gist: [3, 3], detail: [2, 2] };
  assert.equal(CP.levelLine({ lemmas: 300, hours: 20 }).kind, 'A1');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 80 }).kind, 'A1', 'no checkpoint: no claim beyond A1');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 40, last: good }).kind, 'A1', 'too few hours');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 80, last: { gist: [1, 3], detail: [1, 2] } }).kind, 'A1', 'a weak checkpoint');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 80, last: good }).kind, 'A2', 'every question right');
  const fresh = { fresh: true, gist: [2, 3], detail: [2, 2] }; // 80% of a text not heard before
  const a2 = CP.levelLine({ lemmas: 900, hours: 80, last: fresh });
  assert.equal(a2.kind, 'A2');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 80, last: { ...fresh, fresh: false } }).kind, 'A1', 'the same 80% of a conversation heard before is not enough');
  assert.equal(CP.levelLine({ lemmas: 900, hours: 80, last: { gist: [2, 3], detail: [2, 2] } }).kind, 'A1', 'a run kept without `fresh` counts as heard before');
  assert.deepEqual(a2.bench.hours, [150, 260]);
  assert.equal(CP.levelLine({ script: true, lemmas: 900 }).kind, 'script', 'the literacy course claims no CEFR level');
  // The words: never "you are A1/A2" in either language.
  for (const [k, [en, he]] of Object.entries({ ...progress2, ...checkpointStrings })) {
    assert.ok(!/\byou are (at )?(a |an )?(A1|A2|B1)\b|\byour level is\b/i.test(en), `${k}: ${en}`);
    assert.ok(!/אתם ב-?(A1|A2)|הרמה שלכם היא/.test(he), `${k}: ${he}`);
  }
  assert.match(STRINGS.lvA1[0], /toward A1/);
  assert.match(STRINGS.lvA2[1], /בדרך ל-A2/);
  // Words met: distinct forms of the targets met, digits and names left out, folded down for an estimate of lemmas.
  const c = fixture();
  const cs = learner(c, { units: 2 });
  assert.equal(CP.formsMet(c, cs), 5); // la casa está aquí perro
  c.units[1].items[1].t = 'La perro está aquí, Luis. Ana, la casa está con Marta.'; // speakers and a capital mid-sentence
  assert.equal(CP.formsMet(c, cs), 6, 'Luis and Ana (speakers) and Marta (a capital inside a sentence) are names'); // + con
  assert.equal(CP.lemmasOf(135), 100);
  assert.equal(CP.lemmasOf(154, 'es-ES'), 100, 'Spanish has the most forms per word');
});

test('the words estimate stays near the coverage tool\'s lemma count, and never far above it', () => {
  for (const [id, c] of Object.entries(COURSES)) {
    const rows = report(c, { freq: null }).rows;
    for (const frac of [0.25, 0.5, 0.75, 1]) {
      const k = Math.max(1, Math.round(c.units.length * frac));
      const cs = { intro: Object.fromEntries(c.units.slice(0, k).flatMap((u) => u.items.map((it) => [it.id, 1]))) };
      const est = CP.lemmasOf(CP.formsMet(c, cs), c.lang), tool = rows[k - 1].targetLemmas;
      // (a ratio taken at a course's end understates early on: the safe side for a claim)
      assert.ok(est <= tool * 1.08 && est >= tool * 0.78, `${id} after ${k} units: about ${est} words, the coverage tool ${tool}`);
    }
  }
});

test('the literacy course counts every text read, its unit texts as well as the library', () => {
  const c = COURSES.ru;
  const cs = learner(c, { units: 12 });
  heardAll(c, cs);
  const stories = c.units.slice(0, 12).filter((u) => u.story).length;
  assert.ok(stories >= 5);
  assert.equal(CP.textsRead(c, cs), stories, 'the unit texts read count');
  cs.ext.listen = { cards: { ruL001: { s: 3, d: 5, due: NOW + DAY, last: NOW - DAY, reps: 1, lapses: 0 } }, meta: {} };
  assert.equal(CP.textsRead(c, cs), stories + 1, 'and a library text read');
});

test('time: app minutes, minutes by kind and logged outside, the split, a week kept up for a year', () => {
  const k0 = dayKey(NOW), k1 = dayKey(NOW - DAY), k9 = dayKey(NOW - 9 * DAY);
  const days = {
    [k0]: { by: { xx: 10 * 60000, yy: 99 }, kinds: { xx: { listen: 3 * 60000, 'speak-open': 60000, 'talk-real': 30 * 60000 } } },
    [k1]: { by: { xx: 5 * 60000 }, kinds: { xx: { listen: 60000 } } },
    [k9]: { by: { xx: 20 * 60000 } },
  };
  assert.equal(CP.appMs(days, 'xx', { span: 7, now: NOW }), 15 * 60000);
  assert.equal(CP.appMs(days, 'xx'), 35 * 60000, 'all of it');
  assert.equal(CP.kindMs(days, 'xx', 'listen', { span: 7, now: NOW }), 4 * 60000);
  const outside = [{ ts: NOW - DAY, course: 'xx', kind: 'talk-real', min: 30 }, { ts: NOW - 20 * DAY, course: 'xx', kind: 'listen-extra', min: 15 }, { ts: NOW, course: 'yy', kind: 'talk-real', min: 60 }];
  assert.deepEqual(CP.outsideMin(outside, 'xx', { span: 7, now: NOW }), { 'talk-real': 30, 'listen-extra': 0 });
  assert.deepEqual(CP.outsideMin(outside, 'xx'), { 'talk-real': 30, 'listen-extra': 15 });
  const split = CP.timeSplit({ appMin: 15, connected: 4, open: 1, outside: { 'talk-real': 30, 'listen-extra': 0 } });
  assert.deepEqual(split.rows.map((r) => [r.key, r.min]), [['connected', 4], ['open', 1], ['practice', 10], ['talk', 30], ['extra', 0]]);
  assert.equal(split.total, 45);
  assert.equal(CP.yearHours(70), 61, 'ten minutes a day is about 61 hours a year (§2)');
});

test('phrases you can say: production cards recalled now at R ≥ 0.9 whose last answer was right', () => {
  const c = fixture({ n: 3 });
  const cs = learner(c, { units: 3 });
  const ids = c.items.map((i) => i.id + '|p');
  // all six: stable (40 days) and seen yesterday
  assert.equal(CP.phrasesYouCanSay(c, cs, { now: NOW }), 6);
  cs.cards[ids[0]] = { ...cs.cards[ids[0]], s: 1, last: NOW - 10 * DAY }; // forgotten by now
  cs.cards[ids[1]].k = 1; // marked known at placement, never answered here
  const log = [[NOW - DAY, 'xx', ids[2], 'produce', 1, 1], [NOW - 2 * DAY, 'xx', ids[3], 'produce', 1, 1], [NOW - DAY, 'xx', ids[3], 'produce', 3, 1]];
  cs.miss = { [ids[4]]: { input: 'x', ts: NOW - DAY, ex: 'produce' } }; // older than the log: the miss says the last answer was wrong
  assert.equal(CP.phrasesYouCanSay(c, cs, { log, now: NOW }), 2, ids.join(' '));
  assert.equal(CP.phrasesYouCanSay(c, learner(c, { units: 0 }), { now: NOW }), 0);
});

test('the slow-down hint in weeks: the unit a little way ahead, at today\'s rate and at the longer one', () => {
  const c = fixture({ n: 6 });
  const cs = learner(c, { units: 1 });
  const w = CP.slowWeeks({ course: c, cs, rateNow: 0.5, rateLonger: 2 });
  assert.equal(w.unit.id, 'xx04', 'three units ahead');
  assert.deepEqual([w.days, w.daysLonger], [12, 3]);
  assert.equal(CP.slowWeeks({ course: c, cs, rateNow: 1, rateLonger: 1 }), null, 'no gain: nothing to say');
  assert.equal(CP.slowWeeks({ course: c, cs, rateNow: 2, rateLonger: 3 }), null, 'less than a week apart: not worth a line');
  assert.equal(CP.slowWeeks({ course: c, cs: learner(c, { units: 6 }), rateNow: 1, rateLonger: 3 }), null, 'nothing left');
});

test('course end: the next stage from 80% of the items met, complete at 100%; places to go on, marked as unchecked', () => {
  const c = fixture({ n: 10 });
  assert.equal(CP.endStage(c, learner(c, { units: 7 })), null);
  assert.equal(CP.endStage(c, learner(c, { units: 8 })), 'next');
  assert.equal(CP.endStage(c, learner(c, { units: 10 })), 'done');
  for (const id of Object.keys(COURSES)) {
    const list = CP.RESOURCES[id];
    assert.ok(list && list.length >= 3 && list.length <= 4, `${id}: 3–4 places to go on to`);
    for (const r of list) assert.ok(r.name && r.en && /[֐-׿]/.test(r.he), `${id}: ${r.name}`);
  }
  assert.match(STRINGS.ceCheck[0], /could not check/);
  // Home speaks of a share of the course, never of the language; the course end promises no new units.
  for (const k of ['ceHomeNext', 'ceHomeDone']) {
    assert.match(STRINGS[k][0], /the \{lang\} course/, k);
    assert.match(STRINGS[k][1], /קורס ה\{lang\}/, k);
    assert.doesNotMatch(STRINGS[k][0], /(of|all of) \{lang\}[.:]/, k);
  }
  assert.match(STRINGS.ceComingBody[0], /^If more units are added/);
  assert.doesNotMatch(STRINGS.ceComingBody[0] + STRINGS.ceComing[0], /being written/);
  assert.match(STRINGS.ceComingBody[1], /^אם יתווספו/);
});

test('reset and remove one course: its progress, attempts and milestones go; days, streak and other courses stay', () => {
  const st = sanitize({
    v: 1, ui: 'en', onboarded: true, course: 'es',
    courses: {
      es: { started: 1, profile: { listen: 1, read: 0, speak: 0, write: 0 }, cards: { 'es01:hola|c': { s: 3, d: 5, due: 2, last: 1, reps: 1, lapses: 0 } }, intro: { 'es01:hola': 1 }, units: {}, sk: {}, xp: 50, ext: { goal: { kind: 'travel', ts: 1 }, checkpoint: { runs: { 1: [{ ts: 5, src: 'es10', gist: [1, 3] }] } } }, track: ['es04', 'es02'] },
      de: { started: 1, profile: {}, cards: {}, intro: { 'de01:hallo': 1 }, units: {}, sk: {} },
    },
    days: { '2026-05-10': { ms: 600000, n: 5, ok: 4, new: 1, by: { es: 300000, de: 300000 } } },
    log: [[1, 'es', 'es01:hola|c', 'listen-mc', 3, 0], [2, 'de', 'de01:hallo|c', 'listen-mc', 3, 0]],
    milestones: { 'es:met10': 1, 'de:met10': 1, streak3: 1 },
    ext: { outside: [{ ts: 1, course: 'es', kind: 'talk-real', min: 30 }, { ts: 1, course: 'de', kind: 'talk-real', min: 20 }] },
  });
  assert.ok(CP.resetCourse(st, 'es', 1000));
  const es = st.courses.es;
  assert.deepEqual([Object.keys(es.cards).length, Object.keys(es.intro).length, es.xp, es.started], [0, 0, 0, 1000]);
  assert.deepEqual(es.profile, { listen: 1, read: 0, speak: 0, write: 0 }, 'the skill levels are the learner\'s');
  assert.equal(es.ext.goal.kind, 'travel');
  assert.deepEqual(es.track, ['es04', 'es02'], 'the goal keeps its track');
  assert.equal(es.ext.checkpoint, undefined);
  assert.deepEqual(st.log.map((r) => r[1]), ['de']);
  assert.deepEqual(Object.keys(st.milestones).sort(), ['de:met10', 'streak3']);
  assert.equal(st.days['2026-05-10'].by.es, 300000, 'the time was practised: it stays');
  assert.equal(st.ext.outside.length, 2);
  assert.ok(CP.removeCourse(st, 'es'));
  assert.deepEqual(Object.keys(st.courses), ['de']);
  assert.equal(st.course, 'de');
  assert.deepEqual(st.ext.outside.map((e) => e.course), ['de']);
  assert.ok(st.onboarded);
  assert.ok(CP.removeCourse(st, 'de'));
  assert.equal(st.course, null);
  assert.equal(st.onboarded, false, 'no language left: the first-run setup');
  assert.equal(CP.removeCourse(st, 'zz'), false);
  // The sanitizer agrees: a state with nothing in it is the blank one.
  assert.equal(sanitize(JSON.parse(JSON.stringify(st))).onboarded, false);
});

test('saved data: checkpoint runs and the text size are repaired on load', () => {
  const st = sanitize({
    v: 1, ui: 'en', onboarded: true, course: 'es',
    courses: { es: { profile: {}, cards: {}, intro: {}, ext: { checkpoint: {
      runs: { 1: [{ ts: 3, src: 'es10', fresh: 'yes', gist: [2, 3], detail: [5, 2], dict: [3, 4], speak: [1, 9, 3], cefr: { level: 'A1', a: [2, 7, 1] }, ms: -4 }, 'junk', { ts: 'x' }, { ts: 4, src: 'es11', fresh: true }], x: [{ ts: 1 }] },
      later: { n: 1, until: 99 }, seen: { next: 5, done: 'no' }, extra: 1,
    } } } },
    ext: { display: { text: 130 } },
  });
  assert.deepEqual(st.courses.es.ext.checkpoint, {
    runs: { 1: [{ ts: 3, src: 'es10', gist: [2, 3], dict: [3, 4], speak: [1, 3], cefr: { level: 'A1', a: [2, 1] } }, { ts: 4, src: 'es11', fresh: true }] },
    later: { n: 1, until: 99 }, seen: { next: 5 },
  });
  assert.equal(CP.textSize(st), 130);
  assert.equal(CP.textSize(sanitize({ v: 1, ext: { display: { text: 400 } } })), 100, 'an unknown size is the browser\'s own');
  assert.equal(sanitize({ v: 1, ext: { display: 'big' } }).ext.display, undefined);
});

test('§2 copy: the method page says what 10 minutes can do (a Russian variant too), and Russian\'s sentences card', () => {
  const ten = METHOD.find((m) => m.title.en === 'What 10 minutes can do');
  assert.ok(ten, 'the card is there');
  assert.match(ten.body.en, /about 60 hours a year/);
  assert.match(ten.body.en, /150–260 hours/);
  assert.match(ten.script.body.en, /You already speak Russian/);
  assert.ok(/[֐-׿]/.test(ten.body.he) && /[֐-׿]/.test(ten.script.body.he));
  const sentences = METHOD.find((m) => m.title.en === 'Sentences, not word lists');
  assert.equal(sentences.script.title.en, 'Words you already say, then sentences and texts');
  // German takes longer than the 12–18 months (§2): its course says so; the others keep the card as it is.
  const de = cardFor(ten, COURSES.de);
  assert.match(de.body.en, /German takes longer/);
  assert.match(de.body.he, /גרמנית לוקחת יותר זמן/);
  assert.doesNotMatch(de.body.en, /realistic in 12–18 months\.$/);
  assert.equal(cardFor(ten, COURSES.es), ten);
  assert.equal(cardFor(ten, COURSES.ru), ten.script);
  assert.equal(cardFor(sentences, COURSES.de), sentences);
  // The literacy course claims no CEFR level, so its self-assessment is titled by skill.
  for (const k of ['cpSelfTitleScript', 'cpSelfScript']) for (const x of STRINGS[k]) assert.doesNotMatch(x, /A1|A2|\{level\}/, k);
  // Onboarding: one line per daily time; Progress: the listening bar says what it measures.
  for (const m of [5, 10, 15, 20]) assert.ok(STRINGS['obMin' + m], m);
  assert.match(STRINGS.obMin5[0], /keeps what you know/);
  assert.match(STRINGS.obMin10[0], /steady/);
  assert.match(STRINGS.obMin15[0], /noticeably faster/);
  assert.equal(STRINGS.pListenTaught[0], 'Listening (taught sentences)');
  assert.match(STRINGS.setPaceFaster[0], /more new words; you will forget a few more/i);
});
