// Integration of the fix packages after review round 2: the hand-offs between packages that landed in files no
// package owned. Each test names the hand-off it guards.
//   node --test tests/integrate.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { DAY } from '../js/srs.js';
import { checkTyped, checkSpoken } from '../js/grade.js';
import * as L from '../js/listen.js';
import * as R from '../js/reading.js';
import * as S from '../js/scenes.js';
import { Session, cid, unitOrder, PACKAGE_SHARE } from '../js/engine.js';
import { registerSlot } from '../js/registry.js';

const NOW = new Date('2026-03-10T09:00:00').getTime();
const blank = (course, started = NOW) => ({ started, profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {}, xp: 0 });
function learner(course, n) {
  const cs = blank(course, NOW - 40 * DAY);
  for (const u of course.units.slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) cs.intro[it.id] = NOW - 30 * DAY;
    if (u.story) cs.stories[u.id] = { ts: NOW - 30 * DAY, ok: 2, n: 3 };
  }
  return cs;
}

// ── PKG-3 → story view: a story replayed from the course map is not a review before it is due (CODE-m5) ─────────
test('story replay (CODE-m5): replayed before its re-listen is due, a story earns at most 1 point and its card stays', () => {
  const es = COURSES.es;
  const cs = learner(es, 6);
  L.syncCards(es, cs);
  const unit = es.units[2];
  const box = L.listenBox(cs);
  box.cards[unit.id] = { s: 8, d: 5, due: NOW + 4 * DAY, last: NOW - 3 * DAY, reps: 2, lapses: 0 };
  const card = { ...box.cards[unit.id] };
  const xp0 = cs.xp;
  for (let k = 0; k < 5; k++) R.finishStory(es, cs, unit, { correct: 3, total: 3 }, NOW + k * 60000);
  assert.ok(cs.xp - xp0 <= 5, `five early replays earned ${cs.xp - xp0}`);
  assert.deepEqual(box.cards[unit.id], card, 'the card keeps its date and stability');
  assert.equal(L.metaOf(cs, unit.id).n, 5, 'each still counts as heard');
  assert.equal(cs.stories[unit.id].ts, NOW + 4 * 60000, 'and as the story heard last');
  // once due: rated from the questions, with completeStory's points for a replay
  const later = NOW + 5 * DAY, before = cs.xp;
  R.finishStory(es, cs, unit, { correct: 3, total: 3 }, later);
  assert.equal(cs.xp - before, 2);
  assert.ok(box.cards[unit.id].due > later && box.cards[unit.id].reps === card.reps + 1, 'rated: next due later');
  // a first finish is met as the session meets it: lines released, points, a card due in two days
  const fresh = learner(es, 6);
  const u7 = es.units[6];
  for (const it of u7.items) fresh.intro[it.id] = NOW - DAY;
  delete fresh.stories[u7.id];
  R.finishStory(es, fresh, u7, { correct: 2, total: 3 }, NOW);
  assert.equal(fresh.xp, 4 + 4 * 2);
  assert.ok(fresh.stories[u7.id] && L.listenBox(fresh).cards[u7.id], 'marked heard, with its card');
});

// ── PKG-3 → reading ladder: a shortened word is read out as the whole word (RU-7) ────────────────────────────────
test('reading ladder (RU-7): the abbreviations of ru35 are said and taken as the whole word', () => {
  const ru = COURSES.ru;
  const all = R.ladderWords(ru, null, { n: 5000 });
  const say = Object.fromEntries(all.filter((x) => x.say).map((x) => [x.w, x.say]));
  assert.deepEqual(Object.keys(say).sort(), ['кв', 'мин', 'руб', 'см', 'тел', 'ул', 'эл']);
  assert.deepEqual(say['ул'], ['улица']);
  assert.ok(say['руб'].includes('рублей') && say['руб'].includes('рубль'), 'руб.: the forms its note teaches');
  assert.ok(!say['тел'].includes('теле'), 'not the note\'s wrong cut ("never теле.")');
  for (const [w, list] of Object.entries(say)) {
    for (const full of list) assert.ok(checkSpoken([full], [w, ...list], ru.lang, ru.lexicon, { pronouns: false, ownName: false }).ok, `${w}: ${full}`);
    assert.ok(!checkSpoken(['дом'], [w, ...list], ru.lang, ru.lexicon, { pronouns: false, ownName: false }).ok, `${w}: not any word`);
  }
  // a word written with no full stop after it is no abbreviation, whatever its item says aloud
  assert.ok(all.every((x) => !x.say || ['кв', 'мин', 'руб', 'см', 'тел', 'ул', 'эл'].includes(x.w)));
});

// ── PKG-1 → grader: Italian elides a ten before "anni" (quarant'anni), and the ten is a number ───────────────────
test('any number (Italian): an elided ten is a number — "Ho quarant\'anni" answers as "Ho 40 anni" does', () => {
  const it = COURSES.it, opts = { lang: it.lang, lexicon: it.lexicon, anyNumber: true };
  for (const s of ["Ho quarant'anni.", "Ho vent'anni.", "Ho cinquant'anni.", "Ho ventun anni.", "Ho cent'anni.", 'Ho 40 anni.', 'Ho quarantadue anni.']) {
    assert.equal(checkTyped(s, ["Ho trent'anni."], opts).result, 'ok', s);
    assert.ok(checkSpoken([s.toLowerCase()], ["Ho trent'anni."], it.lang, it.lexicon, { anyNumber: true }).ok, s);
  }
  assert.equal(checkTyped("Ho trent'anni.", ['Ho quarantadue anni.'], opts).result, 'ok');
  // not without anyNumber, and a slip stays a slip
  assert.equal(checkTyped("Ho quarant'anni.", ["Ho trent'anni."], { lang: it.lang, lexicon: it.lexicon }).result, 'wrong');
  assert.notEqual(checkTyped("Ho quarant'ani.", ["Ho trent'anni."], opts).result, 'ok');
});

// ── PKG-1 → scene view: a turn's answers are made while its line is said ──────────────────────────────────────────
test('scenes: prepareTurn makes a turn\'s groups ahead, and gradeTurn grades with those very groups', () => {
  const pt = COURSES.pt;
  const scene = S.scenesOf(pt).find((x) => x.id === 'pt-farmacia');
  assert.ok(scene);
  const groups = S.prepareTurn(pt, scene, 0);
  assert.ok(groups.length && groups.some((g) => g.targets.length));
  assert.equal(S.groupsOf(pt, scene, scene.turns[0]), groups, 'kept: the same groups');
  const right = (scene.turns[0].accept || []).map((a) => (typeof a === 'string' ? pt.byId[a]?.t : a?.t)).find(Boolean);
  const t0 = performance.now();
  assert.ok(S.gradeTurn(pt, scene, 0, right, { typed: true }).ok, right);
  assert.ok(performance.now() - t0 < 300, 'the answer is checked at once');
  assert.deepEqual(S.prepareTurn(pt, scene, 99), []);
});

// ── Integration: the §0 matrix — Spanish connected listening under a fifth in weeks 3–8 (19.1%) ─────────────────
// Two short re-listens (the early units' stories, about a minute each) are under a fifth of a session: a third comes,
// marked spare, and the engine plans it last, in room no other package asked for — never in place of one.
L.registerListening();
// (two packages asked after the listening: a later step of a package waits only for the next one to plan its first
// — a spare one waits for them all)
let probeMs = 0;
registerSlot('zy-probe', { priority: 80, maxShare: 0.2, provide: () => (probeMs ? { kind: 'probe', ms: 10000 } : null) });
registerSlot('zz-probe', { priority: 90, maxShare: 0.4, provide: () => (probeMs ? { kind: 'probe', ms: probeMs } : null) });
function listener(course, n) {
  const cs = blank(course, NOW - 90 * DAY);
  let i = 0;
  for (const u of unitOrder(course, cs).slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - (40 - (i++ % 25)) * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: 30, d: 5, due: NOW + 9 * DAY, last: NOW - 9 * DAY, reps: 4, lapses: 0 };
    }
    if (u.story) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  }
  L.syncCards(course, cs);
  for (const src of L.unreadTexts(course, cs)) L.finishText(course, cs, src.id, { correct: 2, total: 2 }, NOW - 6 * DAY, () => 0);
  for (const c of Object.values(cs.ext.listen.cards)) Object.assign(c, { due: NOW - DAY, reps: 1, s: 5, last: NOW - 6 * DAY });
  cs.ext.reply = { cards: {}, last: NOW - DAY };
  return cs;
}
const rngFrom = (seed) => { let x = seed; return () => ((x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const planOf = (course, cs) => new Session({ course, cs, minutes: 10, now: NOW, rng: rngFrom(3), me: {}, recentAccuracy: 0.9 });

test('listening (§0 matrix): two short re-listens get a spare third, planned only in room the other packages left', () => {
  const es = COURSES.es;
  const fifth = L.EARLY_UPTO * 10 * 60000;
  probeMs = 0;
  const s = planOf(es, listener(es, 8));
  const listens = s.queue.filter((st) => st.slot === 'listen');
  assert.equal(listens.length, 3, listens.map((st) => st.id).join(' '));
  assert.ok(listens[0].ms + listens[1].ms < fifth, 'the two planned are under a fifth of the session');
  assert.equal(listens.filter((st) => st.spare).length, 1);
  // a package asked after the listening takes the room first: the spare is left out, not the package
  const shared = PACKAGE_SHARE * 10 * 60000;
  probeMs = Math.round(shared - listens[0].ms - listens[1].ms - 10000 - listens[2].ms / 2);
  const t = planOf(es, listener(es, 8));
  assert.ok(t.queue.some((st) => st.slot === 'zy-probe') && t.queue.some((st) => st.slot === 'zz-probe'), 'the other packages are planned');
  assert.equal(t.queue.filter((st) => st.slot === 'listen').length, 2, 'and the spare is not (the second step is)');
  probeMs = 0;
  // two longer steps (a fifth of the session or more): no spare
  const ru = COURSES.ru;
  const r = L.provideListening({ course: ru, cs: listener(ru, 30), now: NOW, mode: 'daily', minutes: 10, steps: [], budgetMs: 1e9 }) || [];
  const regular = r.filter((st) => !st.spare);
  assert.equal(r.some((st) => st.spare), regular.reduce((a, st) => a + st.ms, 0) < fifth);
});

// ── Review of the integration: a key keeps the sentence of the build learners have (CODE-m4) ──────────────────────
test('permanent keys: a learner of the published build keeps "¿Cómo vas a ir?" under es16:como_q; "¿Cómo?" comes new', async () => {
  const fs = await import('node:fs');
  const es = COURSES.es;
  // the published build stored "¿Cómo vas a ir?" under es16:como_q; data/keys.json records that, and never "¿Cómo?"
  const keys = JSON.parse(fs.readFileSync(new URL('../data/keys.json', import.meta.url), 'utf8')).es;
  assert.equal(keys['es16:como_q'], 'cómo vas a ir');
  assert.equal(keys['es16:como_solo'], 'cómo');
  assert.equal(es.byId['es16:como_q'].t, '¿Cómo vas a ir?');
  // a learner who met es01–es16 on the published build (where es16 had no "¿Cómo?" alone)
  const cs = blank(es, NOW - 120 * DAY);
  const order = unitOrder(es, cs).map((u) => u.id);
  const upto = new Set(order.slice(0, order.indexOf('es16') + 1));
  for (const it of es.items) {
    if (!upto.has(it.id.split(':')[0]) || it.x || it.k === 'd' || it.id === 'es16:como_solo') continue;
    cs.intro[it.id] = NOW - 30 * DAY;
    for (const t of ['c', 'p']) cs.cards[`${it.id}|${t}`] = { due: NOW + 20 * DAY, s: 40, d: 4, reps: 6, lapses: 0, last: NOW - 10 * DAY };
  }
  for (const u of upto) cs.stories[u] = { ts: NOW - 30 * DAY, ok: 2, n: 2 };
  const s = new Session({ course: es, cs, minutes: 10, now: NOW, rng: () => 0.5, pace: 5, tog: { audio: true, mic: true } });
  const intros = s.queue.filter((q) => q.kind === 'intro').map((q) => q.item.id);
  assert.ok(intros.includes('es16:como_solo'), `"¿Cómo?" is introduced: ${intros.join(', ')}`);
  assert.ok(!intros.includes('es16:como_q'), 'the question is not met again as new');
  assert.ok(!s.queue.some((q) => q.item?.id === 'es16:como_q' && q.kind === 'intro'));
});
