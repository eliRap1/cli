// Logic tests (no browser): node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { review, newCard, intervalFor, retrievability, DAY, dayStart } from '../js/srs.js';
import { checkTyped, checkSpoken, diffWords, normalize } from '../js/grade.js';
import { Session, cardTypes, typesFor, pickExercise, clozeGap, newBudget, buildChoices, dueCards, drillCount, markKnown, cid } from '../js/engine.js';
import { sanitize } from '../js/store.js';
import { COURSES, COURSE_LIST } from '../js/courses.js';
import { KEYS, METHOD, TIPS, SCENARIOS } from '../js/i18n.js';

function rngFrom(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

test('srs: stability 1 day means 90% recall after 1 day', () => {
  assert.ok(Math.abs(retrievability(1, 1) - 0.9) < 1e-9);
  assert.ok(Math.abs(intervalFor(10) - 10) < 1e-9);
});

test('srs: intervals expand on success and collapse on failure', () => {
  let now = new Date('2026-01-01T10:00:00').getTime();
  let card = review(newCard(now), 2, now, () => 0.5);
  const gaps = [];
  for (let i = 0; i < 6; i++) {
    const gap = Math.round((card.due - dayStart(now)) / DAY);
    gaps.push(gap);
    now = card.due + 3600000;
    card = review(card, 3, now, () => 0.5);
  }
  assert.equal(gaps[0], 1, 'first review is tomorrow');
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] > gaps[i - 1], `gap ${i} grows: ${gaps}`);
  assert.ok(gaps[5] > 30, `after six successes the gap is over a month: ${gaps}`);
  const failed = review(card, 1, card.due, () => 0.5);
  assert.ok(failed.s < card.s / 2, 'stability drops after a lapse');
  assert.equal(failed.lapses, 1);
  assert.ok(failed.due - card.due <= 15 * 60000, 'failed card is due again within minutes');
});

test('grade: exact, punctuation and case', () => {
  const o = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  assert.equal(checkTyped('quiero un cafe', ['Quiero un café.'], o).result, 'accent');
  assert.equal(checkTyped('¿Cómo estás?', ['¿Cómo estás?'], o).result, 'ok');
  assert.equal(checkTyped('como estas', ['¿Cómo estás?'], { ...o, strict: true }).result, 'wrong');
  assert.equal(checkTyped('  QUIERO  un café!! ', ['Quiero un café.'], o).result, 'ok');
  assert.equal(checkTyped('', ['Hola'], o).result, 'wrong');
});

test('grade: a slip is a typo only when it is not another real word', () => {
  const o = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  assert.equal(checkTyped('Necesito ayudda', ['Necesito ayuda.'], o).result, 'typo');
  assert.equal(checkTyped('Ella hablo hebreo', ['Ella habla hebreo.'], o).result, 'wrong', 'hablo is a different verb form');
  assert.equal(checkTyped('ano', ['año'], o).result, 'accent', 'n for ñ is flagged, not waved through as a typo');
  assert.equal(checkTyped('manana', ['mañana'], { ...o, strict: true }).result, 'wrong', 'strict mode counts a missing ñ as a mistake');
  assert.equal(checkTyped('Buenoz dias', ['Buenos días'], { ...o, strict: true }).result, 'wrong', 'a typo does not smuggle a missing accent past strict mode');
  assert.equal(checkTyped('si\u0301', ['Sí'], { ...o, strict: true }).result, 'ok', 'an accent typed as a combining mark is still an accent');
  assert.equal(checkTyped('Yo soy Dani', ['Soy Dani.', 'Yo soy Dani.'], o).result, 'ok', 'alternatives accepted');
});

test('grade: German and Russian spelling conventions', () => {
  assert.equal(checkTyped('tschuess', ['Tschüss'], { lang: 'de-DE' }).result, 'ok');
  assert.equal(checkTyped('ich heisse Dani', ['Ich heiße Dani.'], { lang: 'de-DE' }).result, 'ok');
  assert.equal(checkTyped('еще', ['ещё'], { lang: 'ru-RU' }).result, 'ok');
  assert.equal(checkTyped('малако', ['молоко'], { lang: 'ru-RU' }).result, 'wrong', 'vowel reduction spelled by ear is the mistake to catch');
  assert.equal(normalize('молоко́', 'ru-RU'), 'молоко', 'stress marks are ignored');
});

test('grade: diff marks the wrong word; speech is forgiving', () => {
  const d = diffWords('quiero una cafe', 'Quiero un café.', 'es-ES');
  assert.deepEqual(d.target.map((w) => w.ok), [true, false, true]);
  assert.deepEqual(d.input.map((w) => w.ok), [true, false, true]);
  assert.ok(checkSpoken(['donde esta el bano'], ['¿Dónde está el baño?'], 'es-ES').ok);
  assert.ok(!checkSpoken(['buenos días'], ['¿Dónde está el baño?'], 'es-ES').ok);
  const lex = COURSES.es.lexicon;
  assert.ok(!checkSpoken(['mi padre'], ['mi madre'], 'es-ES', lex).ok, 'a different word is a different answer');
  assert.ok(!checkSpoken(['hablo español'], ['No hablo español.'], 'es-ES', lex).ok, 'a dropped "no" changes the meaning');
  assert.ok(!checkSpoken(['estoy cansado'], ['Estoy cansada.'], 'es-ES', lex).ok, 'gender is not a recogniser error');
  assert.ok(checkSpoken(['algo raro', 'estoy cansada'], ['Estoy cansada.'], 'es-ES', lex).ok, 'any of the recogniser guesses may match');
});

test('courses: load, cloze word is findable, prompts are distinct per language', () => {
  assert.deepEqual(COURSE_LIST.map((c) => c.id), ['es', 'de', 'ru', 'fr', 'it', 'pt']);
  for (const c of COURSE_LIST) {
    for (const ui of ['en', 'he']) {
      const seen = new Map();
      for (const it of c.items) {
        assert.ok(it[ui], `${it.id} has ${ui}`);
        assert.ok(!seen.has(it[ui]), `${c.id}: "${it[ui]}" is the prompt of both ${seen.get(it[ui])} and ${it.id}`);
        seen.set(it[ui], it.id);
      }
    }
    for (const it of c.items.filter((i) => i.c)) {
      const gap = normalize(it.c, c.lang);
      assert.ok(it.t.split(/[\s'’]+/).some((w) => normalize(w, c.lang) === gap), `${it.id}: cloze "${it.c}" not in "${it.t}"`);
    }
    if (c.script) assert.ok(c.keyboard?.length, 'script course has a keyboard');
  }
});

test('russian: every letter needed can be typed on the on-screen keyboard', () => {
  const c = COURSES.ru;
  const keys = new Set(c.keyboard.join('') + ' -');
  for (const it of c.items.filter((i) => i.k !== 'l')) {
    for (const ch of normalize(it.t, c.lang)) assert.ok(keys.has(ch) || ch === 'ё', `${it.id}: "${ch}" in "${it.t}"`);
  }
});

test('engine: profile decides which cards and exercises exist', () => {
  assert.deepEqual(cardTypes({ listen: 0, read: 0, speak: 0, write: 0 }), ['comp', 'prod']);
  assert.deepEqual(cardTypes({ listen: 2, read: 2, speak: 1, write: 0 }), ['prod']);
  const ru = COURSES.ru, profile = ru.defaultProfile, tog = { audio: true, mic: true };
  const word = ru.items.find((i) => i.k !== 'l');
  const seen = new Set();
  const rng = rngFrom(3);
  for (let i = 0; i < 300; i++) {
    const card = { s: i % 2 ? 0 : 12, reps: i % 2 ? 0 : 4 };
    seen.add(pickExercise(word, 'comp', card, { course: ru, profile, tog, rng }));
    seen.add(pickExercise(word, 'prod', card, { course: ru, profile, tog, rng }));
  }
  assert.ok(!seen.has('listen-mc'), 'a learner who understands spoken Russian gets no listening quizzes');
  for (const ex of ['read-mc', 'read-aloud', 'dictation']) assert.ok(seen.has(ex), `${ex} is used`);
  assert.ok(!seen.has('speak') && !seen.has('produce'), 'no translating into a language the learner already speaks');
  const quiet = new Set();
  for (let i = 0; i < 200; i++) quiet.add(pickExercise(COURSES.es.items[20], i % 2 ? 'comp' : 'prod', { s: 12, reps: 4 }, { course: COURSES.es, profile: COURSES.es.defaultProfile, tog: { audio: false, mic: false }, rng }));
  assert.ok(!quiet.has('listen-mc') && !quiet.has('dictation') && !quiet.has('speak'), `silent mode avoids audio: ${[...quiet]}`);
});

test('engine: new material backs off as reviews pile up', () => {
  assert.equal(newBudget(10, 0, null), 7);
  assert.ok(newBudget(10, 30, null) < newBudget(10, 5, null));
  assert.equal(newBudget(10, 60, null), 1, 'a backlog slows new material to a trickle but does not stop it');
  assert.equal(newBudget(10, 60, 0.5), 0, 'unless the learner is already struggling');
  assert.ok(newBudget(10, 0, 0.5) < newBudget(10, 0, 0.9));
});

test('engine: choices are four distinct options with one correct', () => {
  const es = COURSES.es, cs = { intro: {}, cards: {}, units: {}, profile: es.defaultProfile };
  for (const item of es.items.slice(0, 40)) {
    for (const ui of ['en', 'he']) {
      const opts = buildChoices(item, { course: es, cs, ui, rng: rngFrom(7) });
      assert.equal(opts.length, 4);
      assert.equal(new Set(opts.map((o) => o.text)).size, 4);
      assert.equal(opts.filter((o) => o.correct).length, 1);
    }
  }
});

// Simulates a learner doing the daily session for weeks and checks the workload stays humane.
function simulate(courseId, days, accuracy, seed = 1) {
  const course = COURSES[courseId];
  const cs = { profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {} };
  const rng = rngFrom(seed);
  let now = new Date('2026-03-01T08:00:00').getTime();
  const perDay = [], kinds = new Set(), stories = [];
  let acc = null;
  for (let d = 0; d < days; d++) {
    const log = [];
    const s = new Session({ course, cs, minutes: 10, now, rng, recentAccuracy: acc, onLog: (e) => log.push(e) });
    let budget = 50, intros = 0; // roughly what fits in ten minutes
    let step;
    while (budget-- > 0 && (step = s.next() || (s.extend(now) ? s.next() : null))) {
      if (step.kind === 'pattern') s.finishPattern(step, now);
      else if (step.kind === 'story') { s.finishStory(step, { correct: 2, total: 3 }, now); stories.push(step.unit.id); budget -= 6; }
      else if (step.kind === 'intro') { s.finishIntro(step, {}, now); intros++; }
      else {
        kinds.add(step.ex);
        const correct = rng() < accuracy;
        s.answer(step, { correct, rating: correct ? 3 : 1 }, now);
      }
      now += 12000;
    }
    if (log.length >= 10) acc = log.filter((e) => e.correct).length / log.length;
    perDay.push({ intros, graded: log.length, due: dueCards(course, cs, now).length });
    now = dayStart(now) + DAY + 4 * 3600000;
  }
  return { perDay, kinds, cs, course, stories };
}

test('simulation: 90 days of Spanish stays sustainable and keeps progressing', () => {
  const { perDay, kinds, cs, course } = simulate('es', 90, 0.85);
  const met = Object.keys(cs.intro).length;
  assert.ok(met >= 150, `met ${met} items in 90 days`);
  assert.ok(perDay[0].intros >= 4, 'day one introduces several items');
  const late = perDay.slice(30);
  const backlog = Math.max(...late.map((d) => d.due));
  assert.ok(backlog <= 60, `backlog after a session never explodes (max ${backlog})`);
  for (const ex of ['listen-mc', 'read-mc', 'cloze', 'produce', 'speak', 'dictation']) assert.ok(kinds.has(ex), `${ex} appears`);
  const solid = Object.values(cs.cards).filter((c) => c.s >= 21).length;
  assert.ok(solid > 50, `${solid} cards reached long-term memory`);
  assert.ok(Object.keys(cs.cards).every((id) => course.byId[id.slice(0, -2)]));
});

test('simulation: a struggling learner gets fewer new items, not a pile of failures', () => {
  const weak = simulate('es', 30, 0.6, 5), strong = simulate('es', 30, 0.92, 5);
  assert.ok(Object.keys(weak.cs.intro).length < Object.keys(strong.cs.intro).length);
});

test('simulation: German and Russian courses run end to end', () => {
  for (const id of ['de', 'ru']) {
    const { perDay, cs } = simulate(id, 40, 0.85, 9);
    assert.ok(Object.keys(cs.intro).length > 60, `${id}: progressed`);
    assert.ok(perDay.every((d) => d.graded > 0 || d.intros > 0), `${id}: every day has work`);
  }
});

test('focus and weak-spot modes only use what was learned', () => {
  const { cs, course } = simulate('es', 20, 0.75, 11);
  const now = new Date('2026-04-01T08:00:00').getTime();
  for (const mode of ['listen', 'read', 'speak', 'write', 'weak']) {
    const s = new Session({ course, cs: structuredClone(cs), minutes: 10, mode, now, rng: rngFrom(2) });
    assert.ok(s.queue.length > 0, `${mode} has work`);
    assert.ok(s.queue.every((st) => st.kind === 'ex'), `${mode} introduces nothing new and plays no story`);
    const step = s.next();
    const allowed = { listen: ['listen-mc', 'dictation'], read: ['read-mc'], speak: ['speak'], write: ['cloze', 'produce'], weak: null }[mode];
    if (allowed) assert.ok(allowed.includes(step.ex), `${mode} → ${step.ex}`);
  }
});

test('i18n: every string used in the code exists in both languages', () => {
  const dir = path.resolve('js');
  const files = [...fs.readdirSync(dir), ...fs.readdirSync(path.join(dir, 'views')).map((f) => 'views/' + f)].filter((f) => f.endsWith('.js'));
  const used = new Set();
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of src.matchAll(/\bt\('([A-Za-z0-9_]+)'/g)) used.add(m[1]);
  }
  for (const k of ['sk_', 'skd_'].flatMap((p) => ['listen', 'read', 'speak', 'write'].map((s) => p + s))) used.add(k);
  for (const k of ['listen', 'read', 'speak', 'write', 'weak']) used.add('drill_' + k);
  const missing = [...used].filter((k) => !k.endsWith('_') && !KEYS.includes(k));
  assert.deepEqual(missing, [], 'missing strings');
  for (const list of [METHOD.flatMap((m) => [m.title, m.body]), TIPS, SCENARIOS]) {
    for (const row of list) assert.ok(row.en && /[֐-׿]/.test(row.he));
  }
});

test('service worker caches every file the app loads', () => {
  const sw = fs.readFileSync('sw.js', 'utf8');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of [...walk('js'), ...walk('css'), ...walk('data').filter((x) => x.endsWith('.js'))]) {
    assert.ok(sw.includes(`'${f.split(path.sep).join('/')}'`), `${f} is missing from sw.js`);
  }
});

// ── motivation ────────────────────────────────────────────────────────────────
import { pointsFor, levelInfo, streakInfo, newMilestones, headline, reminderIcs, practised } from '../js/motivation.js';
import { dayKey } from '../js/srs.js';

test('points reward real recall, not tapping', () => {
  assert.ok(pointsFor({ ex: 'produce', correct: true }) > pointsFor({ ex: 'cloze', correct: true }));
  assert.ok(pointsFor({ ex: 'cloze', correct: true }) > pointsFor({ ex: 'read-mc', correct: true }));
  assert.ok(pointsFor({ ex: 'produce', correct: true, rating: 2 }) < pointsFor({ ex: 'produce', correct: true, rating: 3 }), 'hints cost points');
  assert.equal(pointsFor({ ex: 'read-mc', correct: false }), 0, 'a wrong guess earns nothing');
  assert.equal(pointsFor({ ex: 'produce', correct: false }), 1, 'an honest failed recall still counts a little');
  const soon = pointsFor({ ex: 'produce', correct: true, review: true, gapDays: 1 });
  const late = pointsFor({ ex: 'produce', correct: true, review: true, gapDays: 30 });
  assert.ok(late > soon, 'remembering across a long gap is worth more');
  assert.equal(pointsFor({ ex: 'speak', correct: true, selfGraded: true }), pointsFor({ ex: 'speak', correct: false, selfGraded: true }), 'grading yourself generously earns nothing extra');
  assert.equal(pointsFor({ ex: 'produce', correct: true, review: true, gapDays: 9, due: false }), 1, 'repeating what is not due earns a token');
});

test('levels: quick at first, never stalling', () => {
  assert.deepEqual([0, 79, 80, 199, 200].map((x) => levelInfo(x).level), [1, 1, 2, 2, 3]);
  let prev = 0;
  for (let L = 1; L < 60; L++) {
    const need = levelInfo(20 * (L - 1) * (L + 2)).need;
    assert.ok(need > prev);
    prev = need;
  }
  const i = levelInfo(100);
  assert.equal(i.into + i.toNext, i.need);
});

function daysFrom(pattern, now) { // pattern: newest last, '1' practised, '0' missed
  const days = {};
  [...pattern].reverse().forEach((c, i) => { if (c === '1') days[dayKey(now - i * 86400000)] = { ms: 600000, n: 40, by: { es: 600000 } }; });
  return days;
}

test('streak forgives one missed day a week, and no more', () => {
  const now = new Date('2026-05-20T18:00:00').getTime();
  assert.equal(streakInfo(daysFrom('1111111', now), now).current, 7);
  assert.equal(streakInfo(daysFrom('1110111', now), now).current, 6, 'one gap is a rest day');
  const two = streakInfo(daysFrom('1110011', now), now);
  assert.equal(two.current, 2, 'two days off in a row end it');
  assert.equal(two.best, 3, 'the best streak is remembered');
  assert.equal(streakInfo(daysFrom('1101101', now), now).current, 3, 'a second gap within a week ends it');
  assert.equal(streakInfo(daysFrom('11111110', now), now).current, 7, 'today not done yet does not break it');
  assert.equal(streakInfo(daysFrom('111111100', now), now).current, 7, 'yesterday was the rest day; today can still save it');
  assert.equal(streakInfo(daysFrom('1111111000', now), now).current, 0, 'two full days missed: over');
  assert.equal(streakInfo(daysFrom('1111111010', now), now).current, 8, 'rest yesterday, today still open');
  assert.equal(streakInfo({}, now).current, 0);
  const wk = streakInfo(daysFrom('1110110', now), now).week.map((d) => d.state);
  assert.deepEqual(wk, ['done', 'done', 'done', 'rest', 'done', 'done', 'today']);
  assert.equal(streakInfo(daysFrom('1011111', now), now).total, 6);
  assert.ok(!practised({ ms: 30000, n: 3 }) && practised({ ms: 0, n: 10 }) && practised({ ms: 120000, n: 0 }));
});

test('milestones are awarded once, and only the top step is announced', () => {
  const { cs, course } = simulate('es', 12, 0.85, 4);
  const now = new Date('2026-03-13T09:00:00').getTime();
  const days = daysFrom('111111111111', now);
  const earned = {};
  const first = newMilestones({ course, cs, days, earned, now });
  assert.ok(first.some((m) => m.kind === 'met' && m.n === 10));
  assert.ok(first.some((m) => m.kind === 'unit' && m.unit.id === 'es01'));
  assert.ok(first.some((m) => m.kind === 'streak' && m.n === 7));
  assert.deepEqual(newMilestones({ course, cs, days, earned, now }), [], 'nothing is awarded twice');
  const top = headline(first);
  assert.equal(top.filter((m) => m.kind === 'met').length, 1);
  assert.ok(cs.xp > 500, `a simulated learner earned points (${cs.xp})`);
});

test('reminder file is a valid daily calendar event', () => {
  const ics = reminderIcs({ time: '07:30', minutes: 10, title: 'Daber, 10 min', note: 'After coffee; then practise', now: new Date('2026-05-20T09:00:00') });
  assert.match(ics, /BEGIN:VEVENT[\s\S]*DTSTART:20260521T073000[\s\S]*RRULE:FREQ=DAILY[\s\S]*END:VEVENT/);
  assert.ok(ics.includes('DESCRIPTION:After coffee' + String.fromCharCode(92) + '; then practise'), 'semicolons are escaped');
  assert.ok(ics.split('\r\n').every((l) => l.length < 200));
});

// ── stories ───────────────────────────────────────────────────────────────────
import { nextStory, storyUnlocked } from '../js/engine.js';

test('a unit story unlocks the day after the unit is finished, once', () => {
  const course = structuredClone({ units: COURSES.es.units.slice(0, 2).map((u) => ({ ...u })) });
  course.units[0].story = { title: { en: 'x', he: 'x' }, lines: [], questions: [] };
  course.items = course.units.flatMap((u) => u.items);
  course.byId = Object.fromEntries(course.items.map((i) => [i.id, i]));
  course.unitById = Object.fromEntries(course.units.map((u) => [u.id, u]));
  const day1 = new Date('2026-06-01T09:00:00').getTime();
  const cs = { profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {} };
  assert.equal(nextStory(course, cs, day1), null, 'nothing learned yet');
  for (const it of course.units[0].items) cs.intro[it.id] = day1;
  assert.ok(storyUnlocked(course.units[0], cs));
  assert.equal(nextStory(course, cs, day1 + 3600000), null, 'not on the same day');
  const day2 = day1 + 86400000;
  assert.equal(nextStory(course, cs, day2).id, 'es01');
  const s = new Session({ course: { ...COURSES.es, ...course }, cs, minutes: 10, now: day2, rng: rngFrom(1) });
  const step = s.queue.find((x) => x.kind === 'story');
  assert.ok(step, 'the daily session includes the story');
  const before = cs.xp || 0;
  assert.equal(s.finishStory(step, { correct: 3, total: 3 }, day2), 16);
  assert.equal(cs.xp, before + 16);
  assert.equal(nextStory(course, cs, day2), null, 'done stories are not served again');
  assert.equal(s.finishStory(step, { correct: 3, total: 3 }, day2), 2, 'replaying earns almost nothing');
});

test('every story in the data is well formed and belongs to a real unit', () => {
  for (const c of COURSE_LIST) {
    for (const u of c.units.filter((x) => x.story)) {
      const st = u.story;
      assert.ok(st.title.en && st.title.he && st.lines.length >= 3, `${u.id}: title and lines`);
      for (const l of st.lines) assert.ok(l.t && l.en && /[֐-׿]/.test(l.he), `${u.id}: line "${l.t}"`);
      for (const q of st.questions) {
        assert.ok(q.q.en && q.q.he && q.options.length === 3, `${u.id}: question shape`);
        assert.ok(q.options.every((o) => o.en && o.he), `${u.id}: options in both languages`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3, `${u.id}: answer index`);
      }
    }
  }
});

test('grade: endings carry the grammar, so they are never excused as typos', () => {
  const o = { lang: 'es-ES', lexicon: new Set() };
  assert.equal(checkTyped('Quiere un café', ['Quiero un café.'], o).result, 'wrong');
  assert.equal(checkTyped('coche nueva', ['coche nuevo'], o).result, 'wrong');
  assert.equal(checkTyped('pequeña', ['pequeño'], o).result, 'wrong');
  assert.equal(checkTyped('Nesecito ayuda', ['Necesito ayuda.'], o).result, 'wrong', 'two slips are not a typo');
  assert.equal(checkTyped('Necesiito ayuda', ['Necesito ayuda.'], o).result, 'typo', 'one slip in the stem of a long word is');
  assert.equal(checkTyped('hoal', ['hola'], o).result, 'wrong', 'short words get no typo allowance');
});

test('grade: a subject pronoun in the target may be left out, but not the whole sentence', () => {
  const o = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  assert.equal(checkTyped('¿Y quién eres?', ['¿Y tú quién eres?'], o).result, 'ok');
  assert.equal(checkTyped('y quien eres', ['¿Y tú quién eres?'], o).result, 'accent');
  assert.equal(checkTyped('¿Y?', ['¿Y tú?'], o).result, 'wrong');
  assert.equal(checkTyped('es mi amigo', ['Él es mi amigo.'], o).result, 'wrong', 'él / ella carry meaning and are not optional by rule');
  assert.equal(checkTyped('sono di Roma', ['Io sono di Roma.'], { lang: 'it-IT' }).result, 'ok');
  assert.equal(checkTyped('suis', ['Je suis'], { lang: 'fr-FR' }).result, 'wrong', 'French needs its pronouns');
});

test('engine: letters have one trace; drills never serve letters outside reading', () => {
  const ru = COURSES.ru, cs = { profile: { ...ru.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {} };
  const letter = ru.items.find((i) => i.k === 'l'), word = ru.items.find((i) => i.k !== 'l');
  assert.deepEqual(typesFor(letter, cs.profile), ['comp']);
  assert.deepEqual(typesFor(word, cs.profile), ['comp', 'prod']);
  const { cs: played } = simulate('ru', 8, 0.85, 3);
  assert.ok(Object.keys(played.cards).every((id) => !(ru.byId[id.slice(0, -2)].k === 'l' && id.endsWith('|p'))), 'no production cards for letters');
  const now = new Date('2026-03-20T08:00:00').getTime();
  for (const mode of ['listen', 'speak', 'write']) {
    const s = new Session({ course: ru, cs: structuredClone(played), minutes: 10, mode, now, rng: rngFrom(4) });
    let step, n = 0;
    while (n++ < 80 && (step = s.next() || (s.extend(now) ? s.next() : null))) {
      assert.notEqual(step.item.k, 'l', `${mode} drill served a letter`);
      s.answer(step, { correct: true, rating: 3 }, now);
    }
    assert.ok(drillCount(ru, played, mode) <= Object.keys(played.cards).filter((id) => ru.byId[id.slice(0, -2)].k !== 'l').length);
  }
  assert.equal(new Session({ course: ru, cs: structuredClone(played), mode: 'bogus', now, rng: rngFrom(1) }).mode, 'daily', 'an unknown mode falls back to the daily session');
});

test('engine: the daily ceiling on new items holds across sessions', () => {
  const es = COURSES.es, cs = { profile: { ...es.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {} };
  const now = new Date('2026-03-01T08:00:00').getTime();
  const first = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(1) });
  assert.equal(first.newCap, 9);
  const again = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(1), newToday: 9 });
  assert.ok(!again.queue.some((s) => s.kind === 'intro'), 'no new items planned once the ceiling is reached');
  assert.equal(again.extend(now), false, 'and none sneak in when the queue runs dry');
  assert.equal(again.extend(now, { force: true }), true, 'unless the learner explicitly asks for more');
  const partly = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(1), newToday: 7 });
  assert.equal(partly.queue.filter((s) => s.kind === 'intro').length, 2);
});

test('engine: recall comes before recognition, and a successful recall covers it', () => {
  const es = COURSES.es;
  const { cs } = simulate('es', 6, 1, 8);
  // Find a day on which both traces of some item are due.
  let now = new Date('2026-03-07T08:00:00').getTime(), s, both;
  for (let d = 0; d < 20 && !both; d++, now += 86400000) {
    s = new Session({ course: es, cs: structuredClone(cs), minutes: 10, now, rng: rngFrom(2) });
    const ex = s.queue.filter((x) => x.kind === 'ex');
    both = ex.find((x) => x.type === 'prod' && ex.some((y) => y.type === 'comp' && y.item === x.item));
  }
  assert.ok(both, 'found an item with both reviews due');
  const order = s.queue.filter((x) => x.kind === 'ex' && x.item === both.item).map((x) => x.type);
  assert.deepEqual(order, ['prod', 'comp'], 'production is asked first');
  const before = s.queue.length;
  let step;
  while ((step = s.next()) && !(step.kind === 'ex' && step.cid === both.cid)) {
    if (step.kind === 'ex') s.answer(step, { correct: true, rating: 3 }, now);
    else if (step.kind === 'intro') s.finishIntro(step, { known: true }, now);
    else if (step.kind === 'pattern') s.finishPattern(step, now);
  }
  s.answer(step, { correct: true, rating: 3 }, now);
  assert.ok(!s.queue.some((x) => x.cid === cid(both.item.id, 'comp')), 'the recognition review is credited, not shown');
  assert.ok(s.cs.cards[cid(both.item.id, 'comp')].due > now, 'and it is rescheduled');
  assert.ok(s.stats.implied >= 1 && before > 0);
});

test('engine: a missed item returns well after the correction, and nothing new starts at the end', () => {
  const es = COURSES.es;
  const { cs } = simulate('es', 10, 0.9, 6);
  const now = new Date('2026-03-12T08:00:00').getTime();
  const s = new Session({ course: es, cs: structuredClone(cs), minutes: 10, now, rng: rngFrom(3) });
  const step = s.next();
  if (step.kind === 'ex') {
    s.answer(step, { correct: false, rating: 1 }, now);
    const at = s.queue.findIndex((x) => x.cid === step.cid && x.retry);
    assert.ok(at >= Math.min(7, s.queue.length - 1), `retry is ${at} steps away`);
  }
  const s2 = new Session({ course: es, cs: structuredClone(cs), minutes: 10, now, rng: rngFrom(3) });
  let st, sawNew = false;
  while ((st = s2.next({ allowNew: false }))) {
    if (st.kind === 'intro' || st.kind === 'pattern') sawNew = true;
    if (st.kind === 'ex') s2.answer(st, { correct: true, rating: 3 }, now);
    if (st.kind === 'story') s2.finishStory(st, {}, now);
  }
  assert.ok(!sawNew, 'no introductions when there is no time left to practise them');
});

test('engine: the cloze gap moves, and multiple choice cannot be solved by punctuation', () => {
  const es = COURSES.es;
  const item = es.byId['es02:eres_de_aqui'];
  const gaps = new Set([0, 1, 2, 3].map((reps) => clozeGap(item, { reps, lapses: 0 }).toLowerCase()));
  assert.ok(gaps.size >= 2 && gaps.has('eres'), `gaps rotate: ${[...gaps]}`);
  const cs = { intro: Object.fromEntries(es.items.slice(0, 60).map((i) => [i.id, 1])), cards: {}, units: {}, profile: es.defaultProfile };
  let sameKind = 0, total = 0;
  for (const it of es.items.slice(0, 60).filter((i) => i.k === 's')) {
    const opts = buildChoices(it, { course: es, cs, ui: 'en', rng: rngFrom(5) });
    const q = (x) => /\?/.test(x);
    for (const o of opts) { total++; if (q(o.text) === q(it.en)) sameKind++; }
    assert.ok(opts.every((o) => es.items.find((i) => i.en === o.text && cs.intro[i.id])), 'only taught material is offered');
  }
  assert.ok(sameKind / total > 0.8, `options match the answer's sentence type (${Math.round((sameKind / total) * 100)}%)`);
  const pair = buildChoices(es.byId['es03:que_tal'], { course: es, cs, ui: 'en', rng: rngFrom(6) });
  assert.ok(!pair.some((o) => o.text === es.byId['es03:como_estas'].en), 'near-synonyms are never offered against each other');
});

test('engine: skipping marks items known; a profile change backfills the missing trace', () => {
  const es = COURSES.es, cs = { profile: { listen: 0, read: 0, speak: 2, write: 2 }, cards: {}, intro: {}, units: {}, sk: {} };
  const now = new Date('2026-03-01T08:00:00').getTime();
  markKnown(es, cs, es.units[0].items, now, rngFrom(1));
  assert.ok(es.units[0].items.every((i) => cs.intro[i.id] && cs.cards[cid(i.id, 'comp')].due > now + 5 * 86400000));
  assert.ok(!Object.keys(cs.cards).some((id) => id.endsWith('|p')), 'no production cards while speaking and writing are marked strong');
  cs.profile = { listen: 0, read: 0, speak: 0, write: 0 };
  const s = new Session({ course: es, cs, minutes: 10, now: now + 86400000, rng: rngFrom(1) });
  const added = Object.keys(cs.cards).filter((id) => id.endsWith('|p')).length;
  assert.ok(added > 0 && added <= 8, `production cards are added a few at a time (${added})`);
  assert.ok(s.queue.some((x) => x.kind === 'ex' && x.type === 'prod'));
});

test('store: a real saved state survives the repair step unchanged', () => {
  const { cs } = simulate('es', 5, 0.8, 2);
  const raw = {
    v: 1, ui: 'he', onboarded: true, course: 'es',
    settings: { minutes: 15, strictAccents: true, rate: 0.8, voices: { es: 'Monica' }, theme: 'dark', audio: false, mic: true, aiKey: 'k', aiModel: 'claude-haiku-5-5' },
    courses: { es: { ...structuredClone(cs), started: 5, xp: 321, stories: { es01: { ts: 9, ok: 2, n: 3 } } } },
    days: { '2026-03-01': { ms: 600000, n: 40, ok: 31, new: 7, by: { es: 600000 } } },
    log: [[1, 'es', 'es01:hola|c', 'read-mc', 2, 0]],
    milestones: { 'es:met10': 77 }, plan: { cue: 'coffee', time: '07:30' },
  };
  const s = sanitize(JSON.parse(JSON.stringify(raw)));
  assert.equal(s.onboarded, true);
  assert.equal(s.course, 'es');
  assert.deepEqual(s.settings, { ...raw.settings, sysKb: false });
  assert.deepEqual(s.courses.es.cards, cs.cards);
  assert.deepEqual(s.courses.es.intro, cs.intro);
  assert.equal(s.courses.es.xp, 321);
  assert.deepEqual(s.days, raw.days);
  assert.deepEqual(s.log, raw.log);
  assert.deepEqual(s.plan, raw.plan);
  assert.deepEqual(s.courses.es.stories, raw.courses.es.stories);
});

test('store: damaged or hostile saved data is repaired into something the app can run on', () => {
  for (const raw of [null, 42, [], {}, { v: 1, courses: { es: {} }, course: 'es', onboarded: true, ui: 'en' },
    { courses: { es: { profile: null, cards: { 'x|c': null, 'es01:hola|c': { s: 'a' } }, sk: { listen: 5 } } }, days: null, settings: { voices: null, minutes: 999 }, ui: '<img>' }]) {
    const s = sanitize(raw);
    assert.ok(s.settings.minutes >= 5 && s.settings.minutes <= 20 && typeof s.settings.voices === 'object');
    assert.ok(s.ui === null || s.ui === 'en' || s.ui === 'he');
    for (const c of Object.values(s.courses)) {
      assert.deepEqual(Object.keys(c.profile).sort(), ['listen', 'read', 'speak', 'write']);
      assert.ok(Object.values(c.cards).every((k) => Number.isFinite(k.s) && Number.isFinite(k.due)));
    }
    assert.equal(typeof s.days, 'object');
    assert.ok(!s.onboarded || (s.ui && s.courses[s.course]));
  }
});

test('transfer: story lines come back as new sentences, cold, a couple a day', () => {
  for (const c of COURSE_LIST.filter((x) => x.transfer.length)) {
    const prompts = new Set(c.items.flatMap((i) => [i.en, i.he]));
    for (const it of c.transfer) {
      assert.ok(it.x && it.words >= 3 && c.byId[it.id] === it);
      assert.ok(!prompts.has(it.en) && !prompts.has(it.he), `${it.id} repeats an item prompt`);
      assert.ok(!c.items.some((i) => normalize(i.t, c.lang) === normalize(it.t, c.lang)), `${it.id} repeats an item`);
      assert.ok(normalize(it.t, c.lang).split(' ').includes(normalize(it.c, c.lang)), `${it.id} cloze word`);
    }
    assert.ok(c.units.every((u) => u.transfer.length <= 5));
  }
  const es = COURSES.es;
  assert.ok(es.transfer.length >= 40, `Spanish has ${es.transfer.length} transfer sentences`);
  const cs = { profile: { ...es.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {} };
  const now = new Date('2026-03-10T08:00:00').getTime();
  const unit = es.units.find((u) => u.transfer.length >= 3);
  markKnown(es, cs, unit.items, now - 3 * 86400000, rngFrom(2));
  const s = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(9) });
  s.finishStory({ kind: 'story', unit }, { correct: 2, total: 3 }, now);
  const ids = unit.transfer.flatMap((it) => [cid(it.id, 'comp'), cid(it.id, 'prod')]);
  assert.ok(ids.every((id) => cs.cards[id] && cs.cards[id].reps === 0));
  assert.ok(ids.every((id) => cs.cards[id].due > now), 'nothing on the same day');
  const dueOn = (d) => ids.filter((id) => cs.cards[id].due <= now + d * 86400000).length;
  assert.equal(dueOn(1), 4, 'two sentences (four cards) tomorrow');
  assert.ok(dueOn(2) > dueOn(1));
  const later = new Session({ course: es, cs, minutes: 10, now: now + 86400000, rng: rngFrom(9) });
  const steps = [];
  let st;
  while ((st = later.next())) {
    if (st.kind === 'ex' && st.item.x) steps.push(st.ex);
    if (st.kind === 'ex') later.answer(st, { correct: true, rating: 3 }, now + 86400000);
    else if (st.kind === 'intro') later.finishIntro(st, { known: true }, now + 86400000);
    else if (st.kind === 'pattern') later.finishPattern(st, now + 86400000);
  }
  assert.ok(steps.length >= 2 && steps.every((ex) => ['dictation', 'produce', 'speak'].includes(ex)), `cold recall only: ${steps}`);
  assert.equal(s.finishStory({ kind: 'story', unit }, { correct: 3, total: 3 }, now), 2, 'replaying a story adds nothing new');
  const ru = COURSES.ru, rcs = { profile: { ...ru.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {} };
  const ru7 = ru.unitById.ru07;
  new Session({ course: ru, cs: rcs, minutes: 10, now, rng: rngFrom(1) }).finishStory({ kind: 'story', unit: ru7 }, {}, now);
  assert.ok(Object.keys(rcs.cards).length === ru7.transfer.length && Object.keys(rcs.cards).every((id) => id.endsWith('|p')), 'literacy track: one spelling card per sentence');
});
