// Logic tests (no browser): node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { review, newCard, intervalFor, retrievability, DAY, dayStart } from '../js/srs.js';
import { checkTyped, checkSpoken, diffWords, normalize } from '../js/grade.js';
import { Session, cardTypes, typesFor, pickExercise, clozeGap, newBudget, buildChoices, dueCards, drillCount, markKnown, cid, isWeak, releaseDrills, WORDS_A_SESSION } from '../js/engine.js';
import { sanitize, state, recentAccuracy, todayMs } from '../js/store.js';
import { COURSES, COURSE_LIST, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { KEYS, METHOD, TIPS, SCENARIOS, STRINGS } from '../js/i18n.js';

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
    // (a contrast card may come before an item missed four times or more: engine2.test.mjs)
    assert.ok(s.queue.every((st) => st.kind === 'ex' || st.kind === 'contrast'), `${mode} introduces nothing new and plays no story`);
    let step = s.next();
    while (step && step.kind === 'contrast') { s.finishContrast(step, {}, now); step = s.next({ now: now + 600000 }); }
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
  // …and lists nothing that does not exist: one missing file fails the whole offline install.
  const list = sw.slice(sw.indexOf('const FILES'), sw.indexOf('];'));
  for (const [, f] of list.matchAll(/'([^']+)'/g)) if (f !== './') assert.ok(fs.existsSync(f), `sw.js lists ${f}, which does not exist`);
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
  // A session that honestly ran out of things to practise counts, however short.
  assert.ok(practised({ ms: 2313, n: 4, doneBy: { es: 1 } }) && !practised({ ms: 0, n: 0, doneBy: { es: 1 } }));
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
  // (the first days of a course, with nothing due, have a higher ceiling: see the "day one" test)
  assert.equal(first.newCap, 14);
  const again = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(1), newToday: 14 });
  assert.ok(!again.queue.some((s) => s.kind === 'intro'), 'no new items planned once the ceiling is reached');
  assert.equal(again.extend(now), false, 'and none sneak in when the queue runs dry');
  assert.equal(again.extend(now, { force: true }), true, 'unless the learner explicitly asks for more');
  const partly = new Session({ course: es, cs, minutes: 10, now, rng: rngFrom(1), newToday: 12 });
  assert.equal(partly.queue.filter((s) => s.kind === 'intro').length, 2);
  // With reviews due, the ordinary ceiling.
  const later = { ...structuredClone(cs), cards: { 'es01:hola|c': { s: 1, d: 5, due: now - 1, last: now - DAY, reps: 1, lapses: 0 } }, intro: { 'es01:hola': now - DAY } };
  assert.equal(new Session({ course: es, cs: later, minutes: 10, now, rng: rngFrom(1) }).newCap, 9);
});

test('engine: recall comes before recognition, and a successful recall covers it', () => {
  const es = COURSES.es;
  const { cs } = simulate('es', 6, 1, 8);
  // Find a day on which both traces of some item are due.
  let now = new Date('2026-03-07T08:00:00').getTime(), s, both;
  for (let d = 0; d < 20 && !both; d++, now += 86400000) {
    s = new Session({ course: es, cs: structuredClone(cs), minutes: 10, now, rng: rngFrom(2) });
    const ex = s.queue.filter((x) => x.kind === 'ex');
    // (not a question the learner can already answer: its recognition review is a heard question of its own)
    const answerable = (it) => (es.replies[it.id] || []).some((r) => !r.lit && s.cs.intro[r.id]);
    both = ex.find((x) => x.type === 'prod' && !answerable(x.item) && ex.some((y) => y.type === 'comp' && y.item === x.item));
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
    settings: { minutes: 15, strictAccents: true, rate: 0.8, voices: { es: 'Monica' }, theme: 'dark', audio: false, mic: true, audioOff: '2026-03-01', micOff: '', aiKey: 'k', aiModel: 'claude-haiku-5-5' },
    courses: { es: { ...structuredClone(cs), started: 5, xp: 321, stories: { es01: { ts: 9, ok: 2, n: 3 } } } },
    days: { '2026-03-01': { ms: 600000, n: 40, ok: 31, new: 7, by: { es: 600000 }, newBy: { es: 7 }, doneBy: { es: 1 } } },
    log: [[1, 'es', 'es01:hola|c', 'read-mc', 2, 0]],
    milestones: { 'es:met10': 77 }, plan: { cue: 'coffee', time: '07:30' },
  };
  const s = sanitize(JSON.parse(JSON.stringify(raw)));
  assert.equal(s.onboarded, true);
  assert.equal(s.course, 'es');
  assert.deepEqual(s.settings, { ...raw.settings, sysKb: false, retention: 0.9 }, 'the pace setting (B20) defaults to steady');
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
  // One card per line: the line is said or written; the conversation itself was the listening.
  const ids = unit.transfer.map((it) => cid(it.id, 'prod'));
  assert.ok(unit.transfer.every((it) => !cs.cards[cid(it.id, 'comp')]), 'no separate recognition card');
  assert.ok(ids.every((id) => cs.cards[id] && cs.cards[id].reps === 0));
  assert.ok(ids.every((id) => cs.cards[id].due > now), 'nothing on the same day');
  const dueOn = (d) => ids.filter((id) => cs.cards[id].due <= now + d * 86400000).length;
  assert.equal(dueOn(1), 2, 'two sentences tomorrow');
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

// ── regression tests for defects found by the independent review ──────────────
import { activeCard, completeStory, parseCid } from '../js/engine.js';
import { numberWords } from '../js/numbers.js';

const blankCs = (course, profile) => ({ profile: { ...(profile || course.defaultProfile) }, cards: {}, intro: {}, units: {}, sk: {} });

// Plays one session the way the screen does: everything right unless `wrong(step)` says otherwise.
function play(s, now, { max = 400, wrong = () => false, allowNew = true, onStep = () => {} } = {}) {
  const served = [];
  let step;
  while (max-- > 0 && (step = s.next({ allowNew }) || (s.extend(now, { allowNew }) ? s.next({ allowNew }) : null))) {
    served.push(step);
    onStep(step);
    if (step.kind === 'pattern') s.finishPattern(step, now);
    else if (step.kind === 'story') s.finishStory(step, { correct: 3, total: 3 }, now);
    else if (step.kind === 'intro') s.finishIntro(step, {}, now);
    else { const bad = wrong(step); s.answer(step, { correct: !bad, rating: bad ? 1 : 3 }, now); }
    now += 12000;
  }
  return served;
}

test('grade: a literacy course excuses no misspelling as a typo', () => {
  const o = { lang: 'ru-RU', lexicon: COURSES.ru.lexicon, typos: false };
  for (const [typed, target] of [['сабака', 'собака'], ['малоко', 'молоко'], ['здраствуйте', 'здравствуйте'], ['руский', 'русский'], ['севодня', 'сегодня'], ['малчик', 'мальчик']]) {
    assert.equal(checkTyped(typed, [target], o).result, 'wrong', typed);
  }
  assert.equal(checkTyped('Мне нравиться.', ['Мне нравится.', 'Мне это нравится.'], o).result, 'wrong');
  assert.equal(checkTyped('собака', ['собака'], o).result, 'ok');
});

test('grade: a wrong form is never a typo, even when the course does not teach that form', () => {
  const none = new Set();
  const de = (a, b) => checkTyped(a, [b], { lang: 'de-DE', lexicon: none }).result;
  assert.equal(de('Er fahrt zum Bahnhof', 'Er fährt zum Bahnhof.'), 'wrong');
  assert.equal(de('Sprechst du Englisch?', 'Sprichst du Englisch?'), 'wrong');
  assert.equal(de('Mein Vater sprecht Deutsch', 'Mein Vater spricht Deutsch.'), 'wrong');
  assert.equal(de('Ich mochte ein Wasser', 'Ich möchte ein Wasser.'), 'wrong');
  assert.equal(de('Wir nahmen ein Taxi', 'Wir nehmen ein Taxi.'), 'wrong');
  assert.equal(de('Das ist meine Mütter', 'Das ist meine Mutter.'), 'wrong');
  assert.equal(de('Das ist seine Mutter', 'Das ist meine Mutter.'), 'wrong');
  assert.equal(de('Wir schrieben einen Brief', 'Wir schreiben einen Brief.'), 'wrong', 'ie/ei swapped is another tense');
  const es = (a, b) => checkTyped(a, [b], { lang: 'es-ES', lexicon: none }).result;
  assert.equal(es('Comimos a las dos', 'Comemos a las dos.'), 'wrong');
  assert.equal(es('No pudo ir', 'No puedo ir.'), 'wrong');
  assert.equal(es('Podamos ir', 'Podemos ir.'), 'wrong');
  assert.equal(es('Viene dos hermanos', 'Tiene dos hermanos.'), 'wrong');
  assert.equal(es('Tengo hombre', 'Tengo hambre.'), 'wrong');
  assert.equal(es('Quieremos agua', 'Queremos agua.'), 'wrong', 'an over-applied stem change');
  // …while real finger slips still pass, with or without the accent.
  assert.equal(es('Me gusta esta pelícla', 'Me gusta esta película.'), 'typo');
  assert.equal(es('Me gusta esta pelicla', 'Me gusta esta película.'), 'typo');
  assert.equal(es('una habtacion', 'una habitación'), 'typo');
  assert.equal(es('Trabahamos mucho', 'Trabajamos mucho.'), 'typo', 'a neighbouring key');
  assert.equal(es('Trabaho mucho', 'Trabajo mucho.'), 'wrong', 'but not within the last two letters');
  assert.equal(es('Es possible', 'Es posible.'), 'typo', 'a doubled consonant');
  assert.equal(de('Koenen Sie bitte langsamer sprechen', 'Können Sie bitte langsamer sprechen?'), 'typo');
  assert.equal(de('Könen Sie bitte langsamer sprechen', 'Können Sie bitte langsamer sprechen?'), 'typo');
  assert.equal(checkTyped('Wir machten das', ['Wir machen das.'], { lang: 'de-DE', lexicon: new Set(['machten']) }).result, 'wrong', 'a listed real form');
});

test('grade: an elided word cannot fuse with its neighbour', () => {
  const it = { lang: 'it-IT', lexicon: COURSES.it.lexicon };
  const T = ["Dov'è il bagno?", "Dov'è la toilette?", 'Dove è il bagno?'];
  assert.equal(checkTyped('Dove il bagno?', T, it).result, 'wrong', 'the verb is missing');
  assert.equal(checkSpoken(['dove il bagno'], T, 'it-IT', COURSES.it.lexicon).ok, false);
  assert.equal(checkTyped('Quante?', ['Quanto costa?', "Quant'è?", 'Quanto viene?'], it).result, 'wrong');
  assert.equal(checkTyped("Dov'è il bagno", T, it).result, 'ok');
  assert.equal(checkTyped('dovè il bagno', T, it).result, 'ok', 'a missing apostrophe is forgiven');
  assert.equal(checkTyped("dov'e il bagno", T, it).result, 'accent');
  assert.equal(checkSpoken(["dov'è il bagno"], T, 'it-IT', COURSES.it.lexicon).ok, true);
  const fr = { lang: 'fr-FR', lexicon: COURSES.fr.lexicon };
  const M = ["Je m'appelle Dani."];
  for (const bad of ["Je t'appelle Dani.", "Je s'appelle Dani.", 'Je appelle Dani.']) assert.equal(checkTyped(bad, M, fr).result, 'wrong', bad);
  assert.equal(checkTyped("Comment tu m'appelles ?", ["Comment tu t'appelles ?", "Comment t'appelles-tu ?"], fr).result, 'wrong');
  assert.equal(checkTyped('Je suis Israël.', ["Je suis d'Israël.", "Je viens d'Israël."], fr).result, 'wrong');
  assert.equal(checkTyped("Je suis l'Israël.", ["Je suis d'Israël.", "Je viens d'Israël."], fr).result, 'wrong');
  assert.equal(checkTyped('je mappelle dani', M, fr).result, 'ok');
  assert.equal(checkTyped('je m appelle dani', M, fr).result, 'ok');
  assert.equal(checkTyped("Je m'apelle Dani", M, fr).result, 'typo');
});

test('grade: the subject pronoun is optional only where it is a subject, one at a time, and never in dictation', () => {
  const es = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  assert.equal(checkTyped('Marta y vamos a la playa', ['Marta y yo vamos a la playa.'], es).result, 'wrong');
  assert.equal(checkSpoken(['marta y vamos a la playa'], ['Marta y yo vamos a la playa.'], 'es-ES', COURSES.es.lexicon).ok, false);
  assert.equal(checkTyped('Soy de Israel. ¿Y Luis?', ['Soy de Israel. ¿Y tú, Luis?'], es).result, 'wrong');
  assert.equal(checkTyped('¿En serio? No pasa nada. Tampoco.', ['¿En serio? No pasa nada. Yo tampoco.'], es).result, 'wrong');
  const T = ['¿Sí? Yo estoy en casa. Tú no estás aquí.'];
  assert.equal(checkTyped('¿Sí? Estoy en casa. No estás aquí.', T, es).result, 'ok');
  assert.equal(checkTyped('¿Sí? Estoy en casa. Tú no estás aquí.', T, es).result, 'ok', 'each pronoun is optional on its own');
  assert.equal(checkTyped('¿Sí? Yo estoy en casa. No estás aquí.', T, es).result, 'ok');
  assert.equal(checkTyped('Vengo con', ['Vengo con noi.'], { lang: 'it-IT' }).result, 'wrong', 'not after a preposition');
  assert.equal(checkTyped('y quién eres', ['¿Y tú quién eres?'], { ...es, pronouns: false }).result, 'wrong', 'dictation: what was said');
  assert.equal(checkTyped('Sou Dani', ['Eu sou Dani.'], { lang: 'pt-BR', pronouns: false }).result, 'wrong');
  assert.equal(checkTyped('Sou Dani', ['Eu sou Dani.'], { lang: 'pt-BR' }).result, 'ok');
});

test('grade: the comparison shown matches the verdict', () => {
  // strict accents: the missed accents are what gets highlighted
  assert.equal(checkTyped('como estas', ['¿Cómo estás?'], { lang: 'es-ES', strict: true }).result, 'wrong');
  const strict = diffWords('como estas', '¿Cómo estás?', 'es-ES', { strict: true });
  assert.deepEqual(strict.target.map((w) => w.ok), [false, false]);
  assert.deepEqual(strict.input.map((w) => w.ok), [false, false]);
  assert.equal(diffWords('como estas', '¿Cómo estás?', 'es-ES').matched, 2);
  // hyphenated and elided words are compared piece by piece; loose punctuation is never "wrong"
  const fr = diffWords('Excusez moi, où est la métro ?', 'Excusez-moi, où est le métro ?', 'fr-FR');
  assert.deepEqual(fr.target.filter((w) => !w.ok).map((w) => w.w), ['le']);
  assert.deepEqual(fr.input.filter((w) => !w.ok).map((w) => w.w), ['la']);
  assert.deepEqual(diffWords('Tu est fatigué ?', 'Tu es fatigué ?', 'fr-FR').input.filter((w) => !w.ok).map((w) => w.w), ['est']);
  assert.equal(diffWords('hay wi fi', '¿Hay wi-fi?', 'es-ES').input.every((w) => w.ok), true);
  const el = diffWords("Je t'appelle Dani", "Je m'appelle Dani.", 'fr-FR');
  assert.deepEqual(el.input.filter((w) => !w.ok).map((w) => w.w), ["t'"]);
  assert.equal(el.target.map((w) => (w.glue ? '' : ' ') + w.w).join('').trim(), "Je m'appelle Dani.", 'pieces join back into the line');
});

test('grade: a spoken number may arrive as digits', () => {
  const ok = (said, targets, lang) => checkSpoken([said], targets, lang, COURSES[lang.slice(0, 2)].lexicon).ok;
  assert.equal(ok('tengo 30 años', ['Tengo treinta años.', 'Yo tengo treinta años.'], 'es-ES'), true);
  assert.equal(ok('cuesta 5 euros', ['Cuesta cinco euros.'], 'es-ES'), true);
  assert.equal(ok('cuesta 5 €', ['Cuesta cinco euros.'], 'es-ES'), true);
  assert.equal(ok('es ist 3 Uhr', ['Es ist drei Uhr.', 'Es ist drei.'], 'de-DE'), true);
  assert.equal(ok('il est 3h', ['Il est trois heures.'], 'fr-FR'), true);
  assert.equal(ok('sono le 3', ['Sono le tre.'], 'it-IT'), true);
  assert.equal(ok('5', ['пять'], 'ru-RU'), true);
  assert.equal(ok('1 2 3', ['um, dois, três'], 'pt-BR'), true);
  assert.equal(ok('tengo 40 años', ['Tengo treinta años.'], 'es-ES'), false);
  assert.deepEqual(numberWords(21, 'de'), ['einundzwanzig']);
  assert.deepEqual(numberWords(23, 'it'), ['ventitré']);
  assert.deepEqual(numberWords(28, 'it'), ['ventotto']);
  assert.deepEqual(numberWords(71, 'fr'), ['soixante et onze']);
  assert.deepEqual(numberWords(95, 'fr'), ['quatre vingt quinze']);
  assert.deepEqual(numberWords(31, 'es'), ['treinta y uno']);
  assert.equal(numberWords(45, 'ru')[0], 'сорок пять');
  assert.ok(numberWords(8, 'ru').includes('восьми') && numberWords(45, 'ru').includes('сорока пяти'), 'Russian numbers in other cases');
});

test('data: "today first" accepts only the inverted word order', () => {
  const item = COURSES.de.byId['de08:heute_arbeite_ich'];
  assert.equal(checkTyped('Ich arbeite heute.', [item.t, ...item.alt], { lang: 'de-DE' }).result, 'wrong');
});

test('engine: a new item is not asked for straight after its answer was shown', () => {
  for (const id of ['es', 'ru', 'de']) {
    const course = COURSES[id], cs = blankCs(course);
    let now = new Date('2026-03-02T08:00:00').getTime();
    for (let day = 0; day < 6; day++) {
      const s = new Session({ course, cs, minutes: 10, now, rng: rngFrom(day + 1) });
      const served = play(s, now, { max: 60 });
      const two = new Set(served.filter((x) => x.kind === 'intro' && typesFor(x.item, cs.profile, course).length === 2).map((x) => x.item.id));
      let adjacent = 0;
      served.forEach((x, i) => {
        const prev = served[i - 1];
        if (x.kind === 'ex' && x.type === 'prod' && two.has(x.item.id) && prev && prev.kind === 'ex' && prev.item === x.item) adjacent++;
      });
      // only a lone last item with nothing else left to practise can end up back to back
      assert.ok(adjacent <= 1, `${id} day ${day}: ${adjacent} items had recall right after recognition`);
      now = dayStart(now) + DAY + 4 * 3600000;
    }
  }
  // Once there is older material to put in between, recall comes well after recognition.
  const { cs, course } = simulate('es', 20, 0.9, 3);
  const now = new Date('2026-03-22T08:00:00').getTime();
  const served = play(new Session({ course, cs, minutes: 10, now, rng: rngFrom(11) }), now, { max: 60 });
  const fresh = served.filter((x) => x.kind === 'intro').map((x) => x.item.id);
  assert.ok(fresh.length >= 3, 'the session introduces new items');
  const gaps = fresh.map((item) => {
    const c = served.findIndex((x) => x.kind === 'ex' && x.item.id === item && x.type === 'comp');
    const p = served.findIndex((x) => x.kind === 'ex' && x.item.id === item && x.type === 'prod');
    return c >= 0 && p >= 0 ? p - c : 99;
  });
  assert.ok(gaps.every((g) => g >= 4), `recall follows recognition too closely: ${gaps}`);
});

test('engine: a single-skill drill serves only that skill, also for story sentences', () => {
  const es = COURSES.es, ru = COURSES.ru;
  const card = { reps: 3, s: 10, lapses: 0 }, tog = { audio: true, mic: true }, rng = rngFrom(3);
  const pick = (course, item, type, force, profile = course.defaultProfile) => pickExercise(item, type, card, { course, profile, tog, rng, force });
  assert.equal(pick(es, es.transfer[0], 'comp', 'read'), 'read-mc');
  assert.equal(pick(es, es.transfer[0], 'comp', 'listen'), 'dictation');
  assert.equal(pick(es, es.transfer[0], 'comp', undefined), 'dictation');
  assert.equal(pick(ru, ru.transfer[0], 'prod', 'speak'), 'read-aloud');
  assert.equal(pick(ru, ru.transfer[0], 'prod', 'write'), 'dictation');
  // a learner who already writes Russian reads the story sentences instead of spelling them
  const reader = { listen: 2, read: 0, speak: 2, write: 2 };
  assert.deepEqual(typesFor(ru.transfer[0], reader, ru), ['comp']);
  assert.equal(pick(ru, ru.transfer[0], 'comp', undefined, reader), 'read-aloud');
});

test('engine: the daily ceiling is exact, and extra practice does not move a schedule it has no business moving', () => {
  for (const minutes of [5, 10, 15]) {
    const course = COURSES.es, cs = blankCs(course), now = new Date('2026-03-02T08:00:00').getTime();
    const s = new Session({ course, cs, minutes, now, rng: rngFrom(2) });
    play(s, now);
    assert.equal(s.stats.newItems, s.newCap, `${minutes} minutes: ${s.stats.newItems} new for a ceiling of ${s.newCap}`);
  }
  // A finished course: nothing is due, so everything served is extra practice. (The course grows: what a
  // month of practice has not reached yet is marked known, and every story heard.)
  const sim = simulate('fr', 30, 1, 9);
  const { cs, course } = sim;
  const now = new Date('2026-04-02T08:00:00').getTime();
  markKnown(course, cs, course.items.filter((i) => !cs.intro[i.id]), now - 10 * DAY, rngFrom(5));
  for (const u of course.units) if (u.story) (cs.stories ||= {})[u.id] ||= { ts: now - 10 * DAY, ok: 3, n: 3 };
  for (const c of Object.values(cs.cards)) { if (c.due <= now) c.due = now + 5 * DAY; }
  const before = structuredClone(cs.cards);
  const s = new Session({ course, cs, minutes: 10, now, rng: rngFrom(4) });
  const served = play(s, now, { max: 40 });
  assert.equal(s.stats.implied, 0, 'a recognition card that is not due is not credited');
  const shown = new Set(served.map((x) => x.cid));
  // (what is still new in a finished course is the words lane's: a word introduced here gets its cards at its
  // introduction, which shows it — not a schedule moved)
  const introduced = new Set(served.filter((x) => x.kind === 'intro').map((x) => x.item.id));
  assert.ok([...introduced].every((id) => course.byId[id]?.lane === 'words'), 'only words of the lane are new: ' + [...introduced].join(', '));
  for (const [id, c] of Object.entries(cs.cards)) {
    if (shown.has(id) || (!before[id] && introduced.has(parseCid(id).itemId))) continue;
    assert.deepEqual(c, before[id], `${id} was rescheduled without being shown`);
  }
  served.forEach((x, i) => {
    if (x.type !== 'prod') return;
    const near = served.slice(Math.max(0, i - 3), i).some((y) => y.item === x.item && y.type === 'comp');
    assert.ok(!near, `${x.cid} was asked right after its recognition card`);
  });
});

test('engine: near the end nothing new starts, and what was planned is re-planned in order', () => {
  const course = COURSES.ru, cs = blankCs(course);
  let now = new Date('2026-03-02T08:00:00').getTime();
  for (let d = 0; d < 3; d++) { play(new Session({ course, cs, minutes: 10, now, rng: rngFrom(d) }), now, { max: 45 }); now = dayStart(now) + DAY + 4 * 3600000; }
  const s = new Session({ course, cs, minutes: 10, now, rng: rngFrom(8) });
  assert.ok(s.queue.some((x) => x.kind === 'intro'), 'the plan contains new items');
  const late = play(s, now, { allowNew: false, max: 500 });
  assert.ok(late.every((x) => x.kind !== 'intro' && x.kind !== 'pattern'));
  assert.ok(!s.queue.some((x) => x.kind === 'intro' || x.kind === 'pattern'), 'no stray introductions stay behind');
  // "5 more minutes": the unit's explanation comes first again, items in course order.
  s.extend(now, { force: true });
  const more = play(s, now, { max: 30 }).filter((x) => x.kind === 'intro' || x.kind === 'pattern');
  const order = more.filter((x) => x.kind === 'intro').map((x) => course.items.indexOf(x.item));
  assert.deepEqual(order, order.slice().sort((a, b) => a - b), 'items arrive in course order');
  more.forEach((x, i) => {
    if (x.kind !== 'intro') return;
    const unit = course.unitById[x.item.unit];
    if (unit.items[0] === x.item) assert.ok(more.slice(0, i).some((y) => y.kind === 'pattern' && y.unit === unit), `${unit.id}: first item without its explanation`);
  });
  // An explanation read on a day when none of its items followed is shown again with the first item.
  const cs2 = blankCs(COURSES.es);
  cs2.units.es01 = now;
  assert.equal(new Session({ course: COURSES.es, cs: cs2, minutes: 10, now }).queue[0].kind, 'pattern');
});

test('engine: a switched-off skill is neither served, counted nor drilled; letters keep their one card', () => {
  const sim = simulate('es', 25, 0.8, 5);
  const { cs, course } = sim;
  let now = new Date('2026-03-27T08:00:00').getTime();
  cs.profile = { listen: 0, read: 0, speak: 2, write: 2 }; // production is "Well" now
  const live = dueCards(course, cs, now);
  assert.ok(live.length > 0 && live.every((c) => c.id.endsWith('|c')));
  // (grammar drills are production: none due, none released, none counted while production is off)
  const drill = course.drillItems[0];
  assert.deepEqual(typesFor(drill, cs.profile, course), []);
  assert.deepEqual(releaseDrills(course, { ...cs, intro: { ...cs.intro }, cards: { ...cs.cards } }, now), [], 'no drills released');
  const s = new Session({ course, cs, minutes: 10, now, rng: rngFrom(6) });
  // (the unit items: a word of the words lane comes on top of them, within its own ceiling — data/FORMAT.md)
  const planned = s.queue.filter((x) => x.kind === 'intro' && x.item.lane !== 'words').length;
  assert.ok(s.queue.filter((x) => x.kind === 'intro' && x.item.lane === 'words').length <= WORDS_A_SESSION, 'the words lane on top, one at most');
  // (counted after the session is set up: it adds the cards the new profile needs, e.g. for story lines; the words
  // lane's own reviews are left out, as the engine leaves them out: they take no unit item's place)
  const unitCard = (id) => course.byId[parseCid(id).itemId]?.lane !== 'words';
  const dueNow = dueCards(course, cs, now).filter((c) => unitCard(c.id));
  const soon = Object.entries(cs.cards).filter(([id, c]) => id.endsWith('|c') && unitCard(id) && c.due <= now + 3 * DAY).length;
  assert.equal(planned, Math.min(newBudget(10, Math.max(dueNow.length, Math.round(soon / 3)), null), s.newCap), 'the budget ignores the abandoned cards');
  const weak = new Session({ course, cs, minutes: 10, mode: 'weak', now, rng: rngFrom(6) });
  assert.ok(weak.queue.length > 0 && weak.queue.every((x) => x.type === 'comp'), 'weak spots come from the active skills only');
  // (weak spots: missed in the last 30 days or lapsed twice — engine.isWeak — and only the active comprehension trace)
  assert.equal(drillCount(course, cs, 'weak', undefined, now), Object.entries(cs.cards).filter(([id, c]) => isWeak(cs, id, c, now) && id.endsWith('|c')).length);

  // Russian: letters learned as recognition keep being reviewed after reading is marked "Well".
  const ru = COURSES.ru, rs = blankCs(ru);
  now = new Date('2026-03-02T08:00:00').getTime();
  for (let d = 0; d < 8; d++) { play(new Session({ course: ru, cs: rs, minutes: 10, now, rng: rngFrom(d) }), now, { max: 45 }); now = dayStart(now) + DAY + 4 * 3600000; }
  const letters = ru.items.filter((i) => i.k === 'l' && rs.intro[i.id]);
  assert.ok(letters.length > 10);
  rs.profile = { listen: 2, read: 2, speak: 1, write: 0 };
  assert.ok(letters.every((l) => activeCard(ru, rs, cid(l.id, 'comp'))), 'the existing letter card stays active');
  now += 30 * DAY;
  const due = dueCards(ru, rs, now).map((c) => parseCid(c.id).itemId);
  assert.ok(letters.every((l) => due.includes(l.id)), 'overdue letters are served');
  const again = new Session({ course: ru, cs: rs, minutes: 10, now, rng: rngFrom(1) });
  assert.ok(letters.every((l) => !rs.cards[cid(l.id, 'prod')]), 'no second card is created for a letter');
  assert.ok(again.queue.some((x) => x.kind === 'ex' && x.item.k === 'l'));
  // A story's sentences follow the profile too.
  const writer = blankCs(ru, { listen: 2, read: 0, speak: 2, write: 2 });
  const unit = ru.units.find((u) => u.transfer.length);
  for (const i of unit.items) writer.intro[i.id] = now - 2 * DAY;
  completeStory(ru, writer, unit, { correct: 3, total: 3 }, now);
  assert.ok(unit.transfer.every((t) => writer.cards[cid(t.id, 'comp')] && !writer.cards[cid(t.id, 'prod')]));
  assert.equal(dueCards(ru, writer, now + 5 * DAY).length, unit.transfer.length, 'and they are served');
});

test('srs + store: a repaired card never turns into NaN, and a lost introduction stamp is restored', () => {
  const now = new Date('2026-03-02T08:00:00').getTime();
  for (const g of [1, 2, 3, 4]) {
    const c = review({ s: 0, d: 0, due: 0, last: 0, reps: 3, lapses: 0 }, g, now, () => 0.5);
    assert.ok(Number.isFinite(c.s) && c.s > 0 && Number.isFinite(c.due) && Number.isFinite(c.d), `grade ${g}: ${JSON.stringify(c)}`);
  }
  const st = sanitize({
    v: 1, ui: 'en', onboarded: true, course: 'es',
    courses: { es: { intro: { 'es01:hola': 'yesterday' }, units: { es01: 1 }, cards: { 'es01:hola|c': { reps: 3, due: 5, last: 4 }, 'es01:hola|p': { reps: 2, s: 'x', due: 5 }, 'es01:gracias|p': { reps: 1, s: 2, d: 5, due: 5, last: 77 } } } },
  });
  const cs = st.courses.es;
  assert.equal(cs.intro['es01:hola'], 4);
  assert.equal(cs.intro['es01:gracias'], 77);
  const s = new Session({ course: COURSES.es, cs, minutes: 10, now, rng: rngFrom(1) });
  const served = play(s, now, { max: 60 });
  assert.ok(!served.some((x) => x.kind === 'intro' && ['es01:hola', 'es01:gracias'].includes(x.item.id)), 'an item with cards is not introduced again');
  const ids = served.filter((x) => x.kind === 'ex' && !x.retry).map((x) => x.cid);
  assert.equal(new Set(ids).size, ids.length, 'no card is served twice');
  for (const c of Object.values(cs.cards)) assert.ok(Number.isFinite(c.s) && Number.isFinite(c.due));
});

// ── placement check ───────────────────────────────────────────────────────────
import { placementRows, applyPlacement } from '../js/engine.js';

test('placement: each Russian row covers exactly its unit and uses no letter taught later', () => {
  const ru = COURSES.ru;
  const lettersOf = (unit) => unit.items.filter((i) => i.k === 'l').map((i) => i.t.split(' ')[0].toLowerCase());
  const taught = new Set();
  const rows = placementRows(ru, blankCs(ru));
  assert.deepEqual(rows.map((r) => r.unit.id), ['ru01', 'ru02', 'ru03', 'ru04', 'ru05', 'ru06']);
  for (const row of rows) {
    const fresh = lettersOf(row.unit);
    fresh.forEach((l) => taught.add(l));
    const used = new Set(row.texts.flatMap((x) => [...x.t.toLowerCase()]));
    for (const l of fresh) assert.ok(used.has(l), `${row.unit.id}: no check word contains "${l}"`);
    for (const ch of used) assert.ok(taught.has(ch), `${row.unit.id}: "${ch}" is taught in a later unit`);
  }
});

test('placement: marked units are skipped, the rest is taught from the first gap, and the check corrects itself', () => {
  const ru = COURSES.ru, cs = blankCs(ru);
  const now = new Date('2026-03-02T08:00:00').getTime();
  const rows = placementRows(ru, cs);
  // The learner reads four of the six rows: everything but units 3 and 5.
  applyPlacement(ru, cs, rows.filter((r) => !['ru03', 'ru05'].includes(r.unit.id)).map((r) => r.unit), now, rngFrom(1));
  for (const id of ['ru01', 'ru02', 'ru04', 'ru06']) assert.ok(ru.unitById[id].items.every((i) => cs.intro[i.id]), `${id} is known`);
  for (const id of ['ru03', 'ru05']) assert.ok(ru.unitById[id].items.every((i) => !cs.intro[i.id]), `${id} is still to learn`);
  const s = new Session({ course: ru, cs, minutes: 10, now, rng: rngFrom(2) });
  const first = s.queue.find((x) => x.kind === 'pattern' || x.kind === 'intro');
  assert.equal(first.kind, 'pattern');
  assert.equal(first.unit.id, 'ru03', 'the first lesson is the first unit that was not marked');
  assert.equal(dueCards(ru, cs, now).length, 0, 'nothing skipped is due today');
  const back = Object.values(cs.cards).map((c) => (c.due - now) / DAY);
  assert.ok(Math.min(...back) >= 10 && Math.max(...back) <= 25, `skipped material returns as a check after about two weeks (${Math.min(...back)}–${Math.max(...back)} days)`);
  assert.deepEqual(placementRows(ru, cs).map((r) => r.unit.id), ['ru03', 'ru05'], 'only untouched units are offered again');
  // A course without its own rows is checked with the last two sentences of each unit.
  const es = COURSES.es, rowsEs = placementRows(es, blankCs(es));
  assert.equal(rowsEs.length, es.units.length);
  assert.ok(rowsEs.every((r) => r.texts.length === 2 && r.texts.every((x) => x.item && x.item.unit === r.unit.id)));
});

test('grade: a misspelled word shows exactly which letters were wrong', () => {
  const marks = (a, b, lang, o) => {
    const d = diffWords(a, b, lang, o);
    const f = (w) => (w.letters ? w.letters.map((x) => (x.ok ? x.t : `[${x.t}]`)).join('') : `{${w.w}}`);
    return [d.target.filter((w) => !w.ok).map(f).join(' '), d.input.filter((w) => !w.ok).map(f).join(' ')];
  };
  assert.deepEqual(marks('рестаран', 'ресторан', 'ru-RU', { strict: true }), ['рест[о]ран', 'рест[а]ран']);
  assert.deepEqual(marks('buenas dias', 'Buenos días.', 'es-ES'), ['Buen[o]s', 'buen[a]s']);
  assert.deepEqual(marks('Er fahrt zum Bahnhof', 'Er fährt zum Bahnhof.', 'de-DE'), ['f[ä]hrt', 'f[a]hrt']);
  assert.deepEqual(marks('como estas', '¿Cómo estás?', 'es-ES', { strict: true }), ['¿C[ó]mo est[á]s?', 'c[o]mo est[a]s']);
  assert.deepEqual(marks('hola amigo', 'Adiós.', 'es-ES'), ['{Adiós.}', '{hola} {amigo}'], 'a different word is marked as a whole');
});

test('engine: "I already know this" does not use up the day\'s new items', () => {
  const course = COURSES.es, cs = blankCs(course), now = new Date('2026-03-02T08:00:00').getTime();
  const s = new Session({ course, cs, minutes: 5, now, rng: rngFrom(3) });
  let known = 0, step;
  while ((step = s.next() || (s.extend(now) ? s.next() : null)) && known < 40) {
    if (step.kind === 'pattern') s.finishPattern(step, now);
    else if (step.kind === 'intro') { s.finishIntro(step, { known: known < 4 }, now); known++; }
    else if (step.kind === 'ex') s.answer(step, { correct: true, rating: 3 }, now);
    else if (step.kind === 'story') s.finishStory(step, {}, now);
  }
  assert.equal(s.stats.newItems, s.newCap, 'the full number of really new items still comes');
  assert.equal(s.stats.knownSkips, 4);
});

import { explainSlips } from '../js/slips.js';
test('slips: a Russian misspelling is explained by the rule it breaks, and only then', () => {
  const ru = COURSES.ru;
  const why = (typed, target) => explainSlips(ru, [{ typed, target }]).map((x) => x.unit);
  assert.deepEqual(why('рестаран', 'ресторан'), ['ru07']);
  assert.deepEqual(why('малако', 'молоко'), ['ru07']);
  assert.deepEqual(why('систра', 'сестра'), ['ru08']);
  assert.deepEqual(why('хлеп', 'хлеб'), ['ru09']);
  assert.deepEqual(why('фторник', 'вторник'), ['ru09'], 'в before a voiceless т sounds ф');
  assert.deepEqual(why('бом', 'дом'), [], 'a slip no rule explains');
  assert.deepEqual(why('жыть', 'жить'), ['ru10']);
  assert.deepEqual(why('чясы', 'часы'), ['ru10']);
  assert.deepEqual(why('мать', 'мать'), []);
  assert.deepEqual(why('мат', 'мать'), ['ru11']);
  assert.deepEqual(why('нравиться', 'нравится'), ['ru12']);
  assert.deepEqual(why('учится', 'учиться'), ['ru12']);
  assert.deepEqual(why('ево', 'его'), ['ru13']);
  assert.deepEqual(why('здраствуйте', 'здравствуйте'), ['ru14']);
  assert.deepEqual(why('руский', 'русский'), ['ru15']);
  assert.deepEqual(why('подезд', 'подъезд'), ['ru06']);
  // An unstressed ending: the rule of unit 17 (check it against a stressed one), not the general vowel rule.
  assert.deepEqual(why('мамай', 'мамой'), ['ru17']);
  assert.deepEqual(why('работи', 'работе'), ['ru17']);
  const verbUnit = ru.slips.ru18 ? 'ru18' : 'ru17'; // verb endings get their own unit when the course has one
  assert.deepEqual(why('помнешь', 'помнишь'), [verbUnit]);
  assert.deepEqual(why('видют', 'видят'), [verbUnit]);
  assert.deepEqual(why('росии', 'россии'), ['ru15'], 'a doubled letter is not an ending slip');
  // Only a real inflected ending is unit 17; other unstressed vowels keep their own rule, a vowel under
  // stress gets none, and ь after ж ш ч щ is grammar (ты-verbs, feminine nouns), not softness.
  const whyS = (typed, target, st) => explainSlips(ru, [{ typed, target, st }]).map((x) => x.unit);
  const text = (typed, target) => explainSlips(ru, [{ typed, target }])[0]?.text.en || '';
  assert.deepEqual(whyS('очинь', 'очень', 'о́чень'), ['ru08']);
  assert.deepEqual(whyS('утра', 'утро', 'у́тро'), ['ru07']);
  assert.deepEqual(whyS('десить', 'десять', 'де́сять'), ['ru08']);
  assert.deepEqual(whyS('вечир', 'вечер', 'ве́чер'), ['ru08']);
  assert.deepEqual(whyS('работи', 'работе', 'рабо́те'), ['ru17']);
  assert.deepEqual(whyS('рабите', 'работе', 'рабо́те'), [], 'a slip in the stressed vowel is no rule');
  assert.deepEqual(why('площать', 'площадь'), ['ru09'], 'a final ь does not hide the end of the word');
  assert.deepEqual(why('помниш', 'помнишь'), ['ru12']);
  assert.match(text('помниш', 'помнишь'), /ты/);
  assert.deepEqual(why('ноч', 'ночь'), ['ru11']);
  assert.match(text('ноч', 'ночь'), /feminine/);
  assert.match(text('врачь', 'врач'), /feminine/);
  assert.match(text('мат', 'мать'), /soft/);
  assert.deepEqual(why('кошка', 'собака'), [], 'a different word is not a spelling slip');
  assert.equal(explainSlips(COURSES.es, [{ typed: 'grasias', target: 'gracias' }]).length, 0, 'only courses with rules');
});

test('grade: the learner may use their own name wherever the course says Dani', () => {
  const o = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  const T = ['Me llamo Dani.', 'Mi nombre es Dani.'];
  assert.equal(checkTyped('me llamo noa', T, o).result, 'ok');
  assert.equal(checkTyped('Mi nombre es Eli', T, o).result, 'ok');
  assert.equal(checkTyped('me llamo hola', T, o).result, 'wrong', 'a word of the course is not a name');
  assert.equal(checkTyped('me llamo', T, o).result, 'wrong');
  assert.equal(checkSpoken(['me llamo noa'], T, 'es-ES', COURSES.es.lexicon).ok, true);
});

test('grade: an added subject pronoun of the right person is fine; French may lose both apostrophe and accent', () => {
  const es = { lang: 'es-ES', lexicon: COURSES.es.lexicon };
  assert.equal(checkTyped('tu quieres agua', ['¿Quieres agua?'], { ...es, prompt: 'Do you want water?' }).result, 'ok');
  assert.equal(checkTyped('¿Tú hablas inglés?', ['¿Hablas inglés?'], { ...es, prompt: 'Do you speak English?' }).result, 'ok');
  assert.equal(checkTyped('ayer yo fui a la playa', ['Ayer fui a la playa.'], { ...es, prompt: 'Yesterday I went to the beach.' }).result, 'ok');
  assert.equal(checkTyped('yo vamos a la playa', ['Vamos a la playa.'], { ...es, prompt: 'We are going to the beach.' }).result, 'wrong', 'the wrong person stays wrong');
  assert.equal(checkTyped('tu quieres agua', ['¿Quieres agua?'], { ...es, prompt: 'Do you want water?', pronouns: false }).result, 'wrong', 'dictation: what was said');
  const fr = { lang: 'fr-FR', lexicon: COURSES.fr.lexicon };
  assert.equal(checkTyped('sil vous plait', ["S'il vous plaît"], fr).result, 'accent');
  assert.equal(checkTyped('laddition sil vous plait', ["L'addition, s'il vous plaît."], fr).result, 'accent');
  assert.equal(checkTyped('je mapelle dani', ["Je m'appelle Dani."], fr).result, 'typo');
  assert.equal(checkTyped('ich hätte gerne ein wasser', ['Ich hätte gern ein Wasser.'], { lang: 'de-DE' }).result, 'ok');
  assert.equal(checkTyped('хочу чай', ['Я хочу чай.'], { lang: 'ru-RU', typos: false }).result, 'ok');
});

test('answer it: a heard question is answered with any of its replies, any name, any number', () => {
  const es = COURSES.es;
  const o = { lang: 'es-ES', lexicon: es.lexicon, anyNumber: true };
  assert.equal(checkTyped('tengo 34 años', ['Tengo treinta años.'], o).result, 'ok');
  assert.equal(checkTyped('tengo treinta y cuatro años', ['Tengo treinta años.'], o).result, 'ok');
  assert.equal(checkTyped('son las cinco', ['Son las tres.', 'Es la una.'], o).result, 'ok');
  assert.equal(checkTyped('tengo hambre', ['Tengo treinta años.'], o).result, 'wrong');
  assert.equal(checkSpoken(['me llamo noa'], ['Me llamo Dani.', 'Soy Dani.'], 'es-ES', es.lexicon, { anyNumber: true }).ok, true);
  // the form is chosen only for a known question with a reply already met: then every listening review
  const q = es.items[0];
  const card = { reps: 3, s: 10, lapses: 0 }, tog = { audio: true, mic: true };
  const forms = new Set();
  for (let i = 0; i < 40; i++) forms.add(pickExercise(q, 'comp', card, { course: es, profile: es.defaultProfile, tog, rng: rngFrom(i), replies: [es.items[1]] }));
  assert.ok(forms.has('answer-it') && !forms.has('dictation'));
  assert.ok(![...Array(20)].some((_, i) => pickExercise(q, 'comp', card, { course: es, profile: es.defaultProfile, tog, rng: rngFrom(i), replies: [] }) === 'answer-it'));
});

test('grade: spoken times, prices with cents and R$ written as digits by the recogniser', () => {
  const ok = (c, said, target) => checkSpoken([said], [target], COURSES[c].lang, COURSES[c].lexicon).ok;
  for (const [c, said, target] of [
    ['es', 'Son las 3:30', 'Son las tres y media.'], ['es', 'a las 8:15', 'a las ocho y cuarto'], ['es', 'Es la 1:00', 'Es la una.'],
    ['es', 'Cuesta 3,50 €', 'Cuesta tres cincuenta.'], ['es', 'cuesta 3.50', 'Cuesta tres cincuenta.'],
    ['de', 'Das macht 12,50 €', 'Das macht zwölf Euro fünfzig.'], ['de', 'Es ist 3:00 Uhr', 'Es ist drei Uhr.'],
    ['pt', 'Custa R$ 10', 'Custa dez reais.'], ['fr', 'il est 3:30', 'Il est trois heures et demie.'], ['it', 'sono le 3:30', 'Sono le tre e mezza.'],
  ]) assert.ok(ok(c, said, target), `${said} → ${target}`);
  assert.ok(!ok('es', 'son las 3:30', 'Son las tres y cuarto.'), 'a different time stays wrong');
});

test('answer a heard question: listed answers with yes / no and "and you?", and free answers in real words', async () => {
  const { answerForms, allKnown } = await import('../js/grade.js');
  const es = COURSES.es;
  const forms = answerForms(['Tengo tiempo.'], es.lang);
  for (const said of ['sí tengo tiempo', 'tengo tiempo y tú', 'no tengo tiempo gracias']) {
    assert.ok(checkSpoken([said], forms, es.lang, es.lexicon).ok || said.startsWith('no tengo'), said);
  }
  assert.ok(allKnown('Sí claro', es.lexicon, es.lang));
  assert.ok(!allKnown('xyzzy blorp', es.lexicon, es.lang));
});

test('engine: plans use the learner\'s measured pace (exercises a minute), 5 until there is enough to measure', async () => {
  const store = await import('../js/store.js');
  const { dayKey } = await import('../js/srs.js');
  const now = new Date('2026-05-10T09:00:00').getTime();
  const keep = { log: store.state.log, days: store.state.days };
  try {
    store.state.log = [];
    store.state.days = {};
    assert.equal(store.pace('es', now), 5, 'nothing to measure yet');
    // 60 exercises in 20 minutes over the last week: 3 a minute.
    for (let i = 0; i < 60; i++) store.state.log.push([now - (i % 4) * 86400000 - 1000, 'es', 'x|p', 'produce', 3, 1]);
    for (let d = 0; d < 4; d++) store.state.days[dayKey(now - d * 86400000)] = { ms: 5 * 60000, n: 15, by: { es: 5 * 60000 } };
    assert.equal(store.pace('es', now), 3);
    // A slower learner gets fewer new items for the same reviews waiting.
    assert.ok(newBudget(10, 25, null, 3) < newBudget(10, 25, null, 5));
  } finally {
    store.state.log = keep.log;
    store.state.days = keep.days;
  }
});

test('transfer: a conversation line about the speaker accepts a woman\'s and a man\'s form', () => {
  const ok = (c, re, said) => {
    const it = COURSES[c].transfer.find((x) => re.test(x.t));
    assert.ok(it, `line ${re}`);
    return checkTyped(said, [it.t, ...it.alt], { lang: COURSES[c].lang, lexicon: COURSES[c].lexicon }).result !== 'wrong';
  };
  assert.ok(ok('fr', /Je suis content !/, 'Dani est mon ami ! Je suis contente !'));
  assert.ok(ok('fr', /Je suis très fatigué/, 'Non, non... Oui. Je suis très fatiguée.'));
  assert.ok(ok('es', /Estoy un poco perdido/, 'Perdón, ¿me puede ayudar? Estoy un poco perdida.'));
  assert.ok(ok('it', /Sono molto stanca/, 'Io? Non sto bene. Sono molto stanco.'));
  assert.ok(!COURSES.it.transfer.some((x) => x.alt.some((a) => /sono ia\b/.test(a))), 'only adjectives change');
});

test('courses: every item, conversation lines included, has its list fields (a missing one crashed the session)', () => {
  for (const c of COURSE_LIST) {
    for (const it of [...c.items, ...c.transfer]) {
      assert.ok(Array.isArray(it.alt) && Array.isArray(it.hom), `${it.id}: alt and hom must be lists`);
    }
  }
});

test('transfer: conversation lines accept real alternatives, not wrong forms', () => {
  const alts = Object.values(COURSES).flatMap((c) => c.transfer.flatMap((it) => it.alt));
  for (const bad of [/hotel bonita/, /hotel cara/, /tan cara/, /Me gusta esto más/, /estoría/, /eston\b/, /ein Biere/, /pas fatiguée/, /Ho cane/, /e birra:/, /mon amie/]) {
    assert.ok(!alts.some((a) => bad.test(a)), `no alternative matches ${bad}`);
  }
  // Real alternatives stay: other wordings, verb forms and spellings, both genders where the speaker talks
  // about themselves, a plural after a number.
  for (const good of [/Je suis contente/, /Perdona,/, /hab Zeit/, /Tschüs\b/, /Enchantée/, /obrigada/i, /Estoy aprendiendo español/, /Cómo fue/,
    /[Dd]e pequeña/, /zwei Biere/, /Alles in Ordnung/, /Sto studiando/, /Siga reto|Segue reto/, /Fale mais devagar/, /Estoy muy cansada/, /Sono molto stanco/]) {
    assert.ok(alts.some((a) => good.test(a)), `an alternative matches ${good}`);
  }
});

test('answer a heard question: the learner\'s own names and places fill the answers\' name slots', async () => {
  const { answerForms } = await import('../js/grade.js');
  const es = COURSES.es;
  const ans = (q) => answerForms((es.replies[q] || []).flatMap((r) => [r.t, ...r.alt]), es.lang);
  const ok = (q, said) => checkSpoken([said], ans(q), es.lang, es.lexicon, { anyNumber: true, slots: true }).ok;
  assert.ok(ok('es02:de_donde_eres', 'soy de Haifa'));
  assert.ok(ok('es13:donde_vives', 'vivo en Ramat Gan'));
  assert.ok(ok('es23:como_se_llama', 'se llama Yoav'));
  assert.ok(!ok('es02:de_donde_eres', 'soy de casa'), 'a word of the course is not a place name');
});

test('slips: the endings rule only from unit 17 on; before it the same slip is the unstressed-vowel rule', () => {
  const ru = COURSES.ru;
  const why = (typed, target, unit) => explainSlips(ru, [{ typed, target }], { unit }).map((x) => x.unit);
  assert.deepEqual(why('четыри', 'четыре', 'ru08'), ['ru08']);
  assert.deepEqual(why('кофи', 'кофе', 'ru04'), ['ru08']);
  assert.deepEqual(why('мамай', 'мамой', 'ru17'), ['ru17']);
});

test('motivation: the week\'s rest day counts as used only for a miss within the last seven days', () => {
  const now = new Date('2026-11-11T12:00:00').getTime();
  // 46 days of practice with misses 26 and 13 days ago: nothing missed this week.
  const days = daysFrom('1'.repeat(19) + '0' + '1'.repeat(12) + '0' + '1'.repeat(13), now);
  const info = streakInfo(days, now);
  assert.ok(info.current > 30 && !info.restUsed);
  const recent = daysFrom('1'.repeat(40) + '0' + '1'.repeat(3), now);
  assert.ok(streakInfo(recent, now).restUsed);
});

test('fill the gap: another form counts only from an alternative that is the same sentence except there', async () => {
  const { gapAnswers } = await import('../js/grade.js');
  const g = (c, id, gap) => gapAnswers(COURSES[c].byId[id], gap || COURSES[c].byId[id].c, COURSES[c].lang).map((w) => w.toLowerCase());
  assert.ok(!g('de', 'de05:ich_habe_hunger').includes('bin'), 'no "bin" from "Ich bin hungrig"');
  assert.ok(!g('fr', 'fr05:tu_as_faim').includes('avez'), 'no "avez" from "Vous avez faim ?"');
  assert.ok(!g('es', 'es09:manana_trabajar').includes('mañana'));
  assert.ok(g('es', 'es24:ocupado', 'ocupado').includes('ocupada'), 'the other gender of the same sentence counts');
});

test('answer a heard question: only names and places are slots (German nouns are not), and a misspelt name is no name', async () => {
  const { answerForms } = await import('../js/grade.js');
  const ok = (c, q, said) => {
    const C = COURSES[c];
    return checkTyped(said, answerForms((C.replies[q] || []).flatMap((r) => [r.t, ...r.alt]), C.lang), { lang: C.lang, lexicon: C.lexicon, anyNumber: true, slots: true, typos: false }).result !== 'wrong';
  };
  assert.ok(!ok('de', 'de05:hast_du_zeit', 'Ich habe keine Ziet'));
  assert.ok(!ok('de', 'de10:magst_du_bier', 'Ich mag Biir'));
  assert.ok(ok('de', 'de02:woher_kommst_du', 'Ich komme aus Haifa'));
  assert.ok(!ok('es', 'es02:de_donde_eres', 'soy de Isreal'), 'a misspelling of the listed place is not a place of your own');
  assert.ok(ok('es', 'es02:de_donde_eres', 'soy de Haifa'));
});

// The answer-it check exactly as the session does it: ok, the learner's own answer (free), or wrong.
async function answerIt(c, q, input) {
  const { answerForms, allKnown, nearMiss } = await import('../js/grade.js');
  const C = COURSES[c], item = C.byId[q];
  const answers = answerForms((C.replies[q] || []).flatMap((r) => [r.t, ...r.alt, ...(r.hom || [])]), C.lang);
  const r = checkTyped(input, answers, { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: '', anyNumber: true, ownName: true, slots: true });
  if (r.result !== 'wrong') return 'ok';
  return allKnown(input, C.lexicon, C.lang) && !nearMiss(input, answers, C.lang, { question: item.t }) ? 'free' : 'wrong';
}

test('grading (adversarial check): added pronouns must fit — register, "me gusta", agreement', () => {
  const produce = (c, id, input) => { const C = COURSES[c], it = C.byId[id]; return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: it.en }).result; };
  assert.equal(produce('es', 'es10:me_gusta_musica', 'Yo me gusta la música.'), 'wrong');
  assert.equal(produce('es', 'es29:quiere_bolsa', '¿Tú quiere bolsa?'), 'wrong');
  assert.equal(produce('es', 'es05:tienes_hambre', '¿Usted tienes hambre?'), 'wrong');
  assert.equal(produce('ru', 'ru16:chto_delaesh_vecherom', 'Что вы делаешь сегодня вечером?'), 'wrong');
  assert.equal(produce('es', 'es05:tienes_hambre', '¿Tú tienes hambre?'), 'ok', 'a fitting added pronoun is still fine');
  assert.equal(produce('es', 'es02:me_llamo', 'Yo me llamo Dani.'), 'ok');
});

test('grading (adversarial check): heard questions — articles are not numbers, near misses are wrong, names and places of your own', async () => {
  assert.equal(await answerIt('es', 'es04:que_quieres', 'Quiero una café'), 'wrong');
  assert.equal(await answerIt('de', 'de04:was_moechtest_du', 'ich möchte ein pizza'), 'wrong');
  assert.equal(await answerIt('de', 'de02:wie_heisst_du', 'Ich heißt Noa'), 'wrong');
  assert.equal(await answerIt('es', 'es16:cuantos_anos', 'Tengo treinta y un años'), 'ok');
  assert.equal(await answerIt('es', 'es02:eres_de_aqui', 'No, soy de Ramat Gan'), 'ok');
  assert.equal(await answerIt('es', 'es02:de_donde_eres', 'Soy de Tel Aviv'), 'ok');
  assert.equal(await answerIt('fr', 'fr02:tu_es_d_ici', 'Non, je suis de Haïfa'), 'ok');
  assert.equal(await answerIt('es', 'es02:de_donde_eres', 'Soy de aqu'), 'wrong');
  assert.equal(await answerIt('es', 'es02:como_te_llamas', "Me llamo Ma'ayan"), 'ok');
  const produce = (c, id, input) => { const C = COURSES[c], it = C.byId[id]; return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: true, pronouns: true, prompt: it.en }).result; };
  assert.equal(produce('es', 'es02:me_llamo', 'Me llamo Tal.'), 'ok', 'a name that is also a word');
  assert.equal(produce('es', 'es02:me_llamo', 'Me llamo Noa Cohen.'), 'ok', 'first name and surname');
  assert.equal(produce('es', 'es02:me_llamo', 'me llamo hola'), 'wrong');
});

test('grading (adversarial check): Spanish h-less verbs, contradicting yes / no, Russian hyphens, Portuguese você, gap fills', async () => {
  const typed = (c, id, input, extra = {}) => { const C = COURSES[c], it = C.byId[id]; return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: it.en, hyphens: true, ...extra }).result; };
  // a missing h that makes another word (ha → a, he → e, hecho → echo) is grammar; elsewhere it is spelling
  assert.equal(typed('es', 'es33:que_ha_pasado', '¿Qué a pasado?'), 'wrong');
  assert.equal(typed('es', 'es33:hoy_en_casa', 'Hoy e estado todo el día en casa.'), 'wrong');
  assert.equal(typed('es', 'es33:que_has_hecho', '¿Qué has echo hoy?'), 'wrong');
  assert.equal(typed('es', 'es01:hasta_luego', 'asta luego'), 'spelling');
  assert.equal(typed('es', 'es24:ocupado', 'Ahora estoy ocupando, te llamo luego.'), 'wrong', 'a gerund is not a slip');
  // yes before a negated answer, no before agreement
  assert.equal(await answerIt('es', 'es05:tienes_hambre', 'Sí, no tengo hambre'), 'wrong');
  assert.equal(await answerIt('de', 'de05:hast_du_hunger', 'Ja, ich habe keinen Hunger'), 'wrong');
  assert.equal(await answerIt('es', 'es05:tienes_hambre', 'No, no tengo hambre'), 'ok');
  assert.equal(await answerIt('es', 'es05:tienes_hambre', 'Sí, tengo hambre'), 'ok');
  const { answerForms } = await import('../js/grade.js');
  const forms = answerForms(['Claro, dime.', 'No tengo tiempo.', 'Sí, por favor.'], 'es');
  assert.ok(forms.includes('sí, claro, dime') && !forms.includes('no, claro, dime'));
  assert.ok(forms.includes('no, no tengo tiempo') && !forms.includes('sí, no tengo tiempo'));
  assert.ok(!forms.some((f) => /^(no|sí), sí, por favor/.test(f)));
  // Russian: typed, the hyphen of кто-то is spelling; spoken, the recogniser's spelling does not count
  assert.equal(typed('ru', 'ru16:kto_to_zvonil', 'Тебе кто то звонил.'), 'wrong');
  assert.equal(typed('ru', 'ru16:kto_to_zvonil', 'Тебе ктото звонил.'), 'wrong');
  assert.equal(typed('ru', 'ru16:kto_to_zvonil', 'Тебе кто-то звонил.'), 'ok');
  const C = COURSES.ru, it = C.byId['ru16:kto_to_zvonil'];
  assert.ok(checkSpoken(['тебе кто то звонил'], [it.t, ...it.alt], C.lang, C.lexicon).ok);
  // Portuguese drops você before a verb
  assert.equal(typed('pt', 'pt05:voce_tem_tempo', 'Tem tempo?'), 'ok');
  assert.equal(typed('pt', 'pt07:voce_entende', 'Entende?'), 'ok');
});

// ── W0-A bug fixes (ROADMAP §A) ──────────────────────────────────────────────
import { daysAway, offerCatchUp } from '../js/engine.js';
import { addDays } from '../js/srs.js';

test('A2: one missed day is not a comeback; the short way back needs two whole days away and a real backlog', () => {
  const now = new Date('2026-06-15T12:00:00').getTime();
  const day = (n) => dayKey(addDays(now, -n));
  const did = { ms: 600000, n: 40, ok: 30, new: 3, by: { es: 600000 } };
  // last practised `missed + 1` days ago (and once before that)
  const days = (missed) => ({ [day(missed + 1)]: did, [day(missed + 4)]: did });
  for (const missed of [0, 1, 2, 7]) assert.equal(daysAway(days(missed), now), missed, `${missed} missed`);
  assert.equal(daysAway({ ...days(1), [day(0)]: did }, now), 1, 'today\'s practice does not change it, and it is never counted as missed');
  assert.equal(daysAway({ [day(0)]: did }, now), 0, 'nothing before today: not away');
  assert.equal(daysAway({}, now), 0);
  assert.equal(daysAway({ [day(200)]: did }, now), 60, 'counted up to 60');
  // Yoav, day 11: one missed day, 30 due, 10 minutes → the normal session, new items included.
  assert.equal(offerCatchUp({ missed: 1, due: 30, minutes: 10, pace: 5 }), false);
  assert.equal(offerCatchUp({ missed: 1, due: 500, minutes: 10, pace: 5 }), false, 'one missed day never');
  assert.equal(offerCatchUp({ missed: 2, due: 50, minutes: 10, pace: 5 }), false, 'what is due fits one session');
  assert.equal(offerCatchUp({ missed: 2, due: 51, minutes: 10, pace: 5 }), true);
  assert.equal(offerCatchUp({ missed: 7, due: 41, minutes: 10, pace: 4 }), true, 'capacity uses the learner\'s pace');
});

test('A1: the daily goal is counted per language', () => {
  const now = new Date('2026-06-15T12:00:00').getTime();
  const k = dayKey(now);
  const saved = state.days[k];
  state.days[k] = { ms: 9 * 60000, n: 40, ok: 30, new: 3, by: { es: 9 * 60000 } };
  assert.equal(todayMs(now, 'es'), 9 * 60000);
  assert.equal(todayMs(now, 'de'), 0, 'nine minutes of Spanish leave German at zero');
  assert.equal(todayMs(now), 9 * 60000, 'the day as a whole (streak) still counts them');
  if (saved) state.days[k] = saved; else delete state.days[k];
});

test('A8: conversation lines do not count in the accuracy that slows new items', () => {
  const saved = state.log;
  const row = (card, rating) => [1, 'es', card, 'produce', rating, 1];
  state.log = [...Array.from({ length: 20 }, () => row('es01:hola|p', 3)), ...Array.from({ length: 20 }, (_, i) => row(`es0${1 + (i % 5)}:~${i % 5}|p`, 1))];
  assert.equal(recentAccuracy('es'), 1, 'twenty missed conversation lines do not halve the new items');
  state.log = [...Array.from({ length: 30 }, (_, i) => row(`es01:~${i}|p`, 1))];
  assert.equal(recentAccuracy('es'), null, 'only conversation lines: not enough to judge');
  state.log = [...state.log, [2, 'es', undefined, 'produce', 1, 1]];
  assert.equal(recentAccuracy('es'), null, 'a damaged row does not break it');
  state.log = saved;
});

test('A10: day one fills the session; new items come three at a time, each practised before the next three, the first recall after other work', () => {
  for (const id of ['es', 'de', 'fr', 'it', 'pt']) {
    const course = COURSES[id];
    const cs = blankCs(course);
    const rng = rngFrom(4);
    const start = new Date('2026-03-02T08:00:00').getTime();
    let now = start, elapsed = 0, n = 0, step;
    const limit = 10 * 60000;
    const s = new Session({ course, cs, minutes: 10, now, rng });
    assert.equal(s.newCap, 14, `${id}: nothing due on day one: a higher ceiling`);
    // Seconds a step takes, as measured in the learner simulations of the audit.
    const cost = (st) => (st.kind === 'pattern' ? 30 : st.kind === 'intro' ? 12 : 14) * 1000;
    const intro = {}, firsts = [], recalls = [];
    let run = 0, longest = 0;
    while (elapsed < limit) {
      const allowNew = limit - elapsed > 90000; // as the session screen does
      if (!(step = s.next({ allowNew, now }) || (s.extend(now, { allowNew }) ? s.next({ allowNew, now }) : null))) break;
      if (step.kind === 'pattern') s.finishPattern(step, now);
      else if (step.kind === 'intro') { intro[step.item.id] = { now, n }; s.finishIntro(step, {}, now); longest = Math.max(longest, ++run); }
      else {
        run = 0;
        const gap = () => ({ id: step.item.id, steps: n - intro[step.item.id].n - 1, ms: now - intro[step.item.id].now });
        if (step.first && !firsts.some((f) => f.id === step.item.id)) firsts.push(gap());
        if (step.first && step.type === 'prod' && !recalls.some((f) => f.id === step.item.id)) recalls.push(gap());
        const ok = rng() < 0.9;
        s.answer(step, { correct: ok, rating: ok ? 3 : 1 }, now);
      }
      now += cost(step);
      elapsed += cost(step);
      n++;
    }
    assert.ok(elapsed >= 8 * 60000, `${id}: day one lasts ${(elapsed / 60000).toFixed(1)} of 10 minutes`);
    assert.ok(firsts.length >= 10, `${id}: ${firsts.length} new items recalled`);
    // (INTRO_GROUP: before, day one was every introduction in a row and then every exercise)
    assert.equal(longest, 3, `${id}: at most three introductions in a row`);
    // an item's first exercise — picking it out — comes once its group has been shown: other steps between, soon
    assert.deepEqual(firsts.filter((f) => f.steps < 2), [], `${id}: a first exercise straight after its introduction`);
    assert.deepEqual(firsts.filter((f) => f.ms > 4 * 60000), [], `${id}: a first exercise long after its introduction`);
    // its first recall — typing or saying it — after the group's recognition: four other steps at least
    assert.ok(recalls.length >= 8, `${id}: ${recalls.length} first recalls`);
    assert.deepEqual(recalls.filter((f) => f.steps < 4 || f.ms < 45000), [], `${id}: first recalls too close to their introduction`);
  }
  // Later, with reviews due, the ordinary ceiling; and a struggling start gets no extra.
  const { cs, course } = simulate('es', 2, 0.9, 5);
  assert.equal(new Session({ course, cs, minutes: 10, now: new Date('2026-03-03T09:00:00').getTime() }).newCap, 9);
  assert.equal(new Session({ course, cs: blankCs(course), minutes: 10, now: Date.now(), recentAccuracy: 0.8 }).newCap, 9);
});

test('A9: asking for more brings new items even past the day\'s ceiling', () => {
  const es = COURSES.es;
  const now = new Date('2026-03-02T08:00:00').getTime();
  const s = new Session({ course: es, cs: blankCs(es), minutes: 5, now, newToday: 99 });
  assert.ok(!s.queue.some((x) => x.kind === 'intro'));
  assert.equal(s.extend(now, { force: true }), true);
  assert.ok(s.queue.some((x) => x.kind === 'intro'), 'what the home screen\'s "Practise a bit more" (more=1) asks for');
});

test('A13: the Hebrew for a missing accent mark does not say "stress"', () => {
  for (const k of ['almostAccent', 'setStrict', 'setStrictSub']) assert.ok(!STRINGS[k][1].includes('הטעמה'), k);
  assert.ok(STRINGS.almostAccent[1].includes('(אקסנט)'));
});
