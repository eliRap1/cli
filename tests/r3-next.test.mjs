// Round 3, package R3-C: "Learn this unit next" (DF-4) and the "Moving there" goal track for German and French.
//   · what a unit builds on (js/kit.js unitNeeds): earlier units only, never one met, and with them the unit is as well
//     prepared as a travel unit — its sentences and its conversation measured as tools/known.mjs measures;
//   · learnNext / undoNext: the unit and what it needs move to the front of the learner's order (cs.track), the
//     goal's track follows, the session's new items come from them, and one step puts it all back; with the travel and
//     the moving-there tracks, a goal changed afterwards, saved states of daber-41/42 and the store's repair; a course
//     started again without a goal goes back to the course's order; past NEXT_MAX picks, one that moves nothing goes first;
//   · the "live" goal: offered where a course has the track (the catalogue's entry too), chosen as travel is, its
//     units picked for living there and every unit their words need before them, its scenes, its estimate;
//   · the strings, English and Hebrew.
//   node --test tests/r3-next.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { COURSES, CATALOGUE, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import * as K from '../js/kit.js';
import TRACKS from '../data/tracks.js';
import { nextNewItems, unitOrder, Session, cid } from '../js/engine.js';
import { sanitize } from '../js/store.js';
import { resetCourse } from '../js/checkpoint.js';
import { words, STAND_IN } from '../js/grade.js';
import { intlOf, castOf, unknownIn } from '../tools/known.mjs';
import * as S from '../js/scenes.js';
import meStrings from '../js/strings/me.js';
import { STRINGS, DUPLICATES } from '../js/i18n.js';
import { DAY } from '../js/srs.js';

const NOW = new Date('2026-11-18T10:00:00').getTime();
const de = COURSES.de, fr = COURSES.fr, es = COURSES.es, ru = COURSES.ru;
const LANGS = ['es', 'de', 'fr', 'it', 'pt'];
const blank = (c) => ({ started: NOW, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
// A learner who has met (and heard the conversations of) these units.
function metIn(c, ids, cs = blank(c)) {
  for (const id of ids) {
    const u = c.unitById[id];
    cs.units[id] = NOW - 5 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 5 * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: 20, d: 5, due: NOW + 9 * DAY, last: NOW - 5 * DAY, reps: 3, lapses: 0 };
    }
    if (u.story) cs.stories[id] = { ts: NOW - 4 * DAY, ok: 3, n: 3 };
  }
  return cs;
}
const at = (c, id) => c.units.findIndex((u) => u.id === id);
const unitsOf = (items) => [...new Set(items.map((i) => i.unit))];
const W = (c, s) => words(String(s), c.lang).split(' ').filter(Boolean);

// The share of a unit's conversation a learner knows after these units and the unit itself, counted by
// tools/known.mjs (as tests/fix-de-data.test.mjs counts the travel tracks): items of the units, the conversations of
// the units before, the course's international words; numbers and names pass.
function talkKnown(c, before, id) {
  const known = intlOf(c), names = new Set([...castOf(c), STAND_IN.toLowerCase()]);
  for (const u of [...before, id].map((x) => c.unitById[x])) {
    for (const it of u.items) if (it.k !== 'l') for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) W(c, s).forEach((w) => known.add(w));
    if (u.id !== id && u.story) for (const l of u.story.lines) W(c, l.t).forEach((w) => known.add(w));
  }
  const lines = (c.unitById[id].story?.lines || []).map((l) => l.t);
  const { unknown, total } = unknownIn(c, lines.join(' '), known, names);
  return { share: total ? 1 - unknown.length / total : 1, unknown };
}

// ── what a unit builds on ────────────────────────────────────────────────────────────────────────────────
test('unitNeeds: earlier units only, in the course\'s order; with them every unit\'s conversation is nine words in ten known', () => {
  for (const id of LANGS) {
    const c = COURSES[id];
    let moved = 0;
    for (const u of c.units) {
      const needs = K.unitNeeds(c, blank(c), u.id);
      moved += needs.length;
      assert.ok(needs.every((n) => at(c, n) >= 0 && at(c, n) < u.index), `${u.id}: only units before it (${needs})`);
      assert.deepEqual(needs, [...needs].sort((a, b) => at(c, a) - at(c, b)), `${u.id}: in the course's order`);
      assert.equal(new Set(needs).size, needs.length);
      // its conversation, the day after it: nine words in ten known (tools/known.mjs's count)
      const k = talkKnown(c, needs, u.id);
      assert.ok(k.share >= 0.9 - 1e-9, `${id} ${u.id}: ${(k.share * 100).toFixed(0)}% of its conversation known with ${needs.join(' ')} (${[...new Set(k.unknown)].join(', ')})`);
    }
    // a unit moved forward brings part of what comes before it, not all of it
    const before = c.units.reduce((n, u) => n + u.index, 0);
    assert.ok(moved < 0.75 * before, `${id}: ${moved} units brought along, of ${before} before them`);
  }
  // the first unit needs nothing; the literacy course is not asked (its units build letter by letter on all before)
  assert.deepEqual(K.unitNeeds(de, blank(de), 'de01'), []);
  assert.deepEqual(K.unitNeeds(ru, blank(ru), ru.units[20].id), []);
  assert.deepEqual(K.unitNeeds(de, blank(de), 'nope'), []);
});

test('unitNeeds: what the learner has met is never asked again, and knowing more needs less', () => {
  const fresh = K.unitNeeds(de, blank(de), 'de24');
  assert.ok(fresh.length >= 5, `de24 (the flat) builds on several units: ${fresh}`);
  const first10 = de.units.slice(0, 10).map((u) => u.id);
  const later = K.unitNeeds(de, metIn(de, first10), 'de24');
  assert.ok(later.every((n) => !first10.includes(n)), 'no unit met is moved again');
  assert.ok(later.length < fresh.length, `${later.length} after ten units, ${fresh.length} at the start`);
  // a unit met in part can still be needed (its items not met yet come with it), and its items met count
  const part = blank(de);
  part.intro[de.unitById.de01.items[0].id] = NOW;
  assert.ok(K.unitNeeds(de, part, 'de03').includes('de01'));
  for (const it of de.unitById.de01.items.slice(1)) part.intro[it.id] = NOW;
  delete part.intro[de.unitById.de01.items[0].id];
  assert.ok(!K.unitNeeds(de, part, 'de03').includes('de01'), 'all but one of its sentences met: enough');
});

// ── learnNext / undoNext ─────────────────────────────────────────────────────────────────────────────────
test('learnNext: the unit and what it builds on move to the front; the session\'s new items come from them', () => {
  const cs = metIn(de, de.units.slice(0, 10).map((u) => u.id));
  const plan = K.nextPlan(de, cs, 'de30');
  assert.equal(plan.already, false);
  assert.deepEqual(plan.units, [...plan.needs, 'de30']);
  // before: the course's order (de14, the 11th unit, comes next)
  assert.equal(nextNewItems(de, cs, 1)[0].unit, de.units[10].id);
  const pick = K.learnNext(de, cs, 'de30', { now: NOW });
  assert.deepEqual(pick, { u: 'de30', units: plan.units, ts: NOW });
  assert.deepEqual(cs.track, plan.units, 'no goal: the moved units, then the course\'s order');
  assert.deepEqual(unitOrder(de, cs).filter((u) => !K.unitMet(de, cs, u.id)).slice(0, plan.units.length).map((u) => u.id), plan.units);
  // the new items, in order: the units it builds on, then the doctor
  const n = plan.units.reduce((a, id) => a + de.unitById[id].items.length, 0);
  assert.deepEqual(unitsOf(nextNewItems(de, cs, n)), plan.units);
  assert.notEqual(plan.units[0], de.units[10].id, 'a unit other than the course order\'s next comes first');
  // and a session teaches them: its first new item is of the first moved unit
  const s = new Session({ course: de, cs, minutes: 10, now: NOW + 3600000, rng: () => 0.5, pace: 5, me: {} });
  let first = null;
  for (let k = 0; k < 80 && !first; k++) {
    const st = s.next({ allowNew: true, now: NOW + 3600000 });
    if (!st) break;
    if (st.kind === 'intro') first = st.item;
    else if (st.kind === 'pattern') s.finishPattern(st, NOW + 3600000);
    else if (st.kind === 'ex') s.answer(st, { correct: true, rating: 3 }, NOW + 3600000);
    else if (st.kind === 'story') s.finishStory(st, { correct: 3, total: 3 }, NOW + 3600000);
    else if (st.kind === 'contrast') s.finishContrast(st, { right: true }, NOW + 3600000);
    else if (st.kind === 'reply') s.finishReply(st, { rating: 3 }, NOW + 3600000);
    else s.finishStep(st, {});
  }
  assert.ok(first, 'the session meets a new item');
  assert.equal(first.unit, plan.units[0], `the session's first new item (${first.id}) is of ${plan.units[0]}`);
  // Undo: back to the course's order, nothing left behind
  assert.equal(K.undoNext(de, cs, pick), true);
  assert.equal(cs.track, undefined);
  assert.equal(cs.ext.next, undefined);
  assert.equal(nextNewItems(de, cs, 1)[0].unit, de.units[10].id);
  assert.equal(K.undoNext(de, cs, pick), false, 'once');
});

test('learnNext: nothing to move for the unit taught now, a unit met, the literacy course; a pick again replaces the old one', () => {
  const cs = blank(de);
  assert.equal(K.nextPlan(de, cs, 'de01').already, true, 'the first unit is next anyway');
  assert.equal(K.learnNext(de, cs, 'de01'), null);
  assert.equal(cs.ext.next, undefined);
  const done = metIn(de, ['de01']);
  assert.equal(K.nextPlan(de, done, 'de01'), null, 'met in full');
  assert.equal(K.nextPlan(ru, blank(ru), ru.units[5].id), null, 'the literacy course keeps its order');
  // two picks: the newer comes first; the same unit again replaces its pick
  const a = K.learnNext(de, cs, 'de24', { now: NOW });
  const b = K.learnNext(de, cs, 'de30', { now: NOW + 1 });
  assert.deepEqual(cs.ext.next.map((p) => p.u), ['de30', 'de24']);
  assert.equal(cs.track[cs.track.indexOf('de30') + 1] !== undefined, true);
  assert.ok(cs.track.indexOf('de30') < cs.track.indexOf('de24'), 'the newer pick first');
  for (const id of [...b.units, ...a.units]) assert.ok(cs.track.includes(id), id);
  assert.equal(new Set(cs.track).size, cs.track.length, 'each unit once');
  K.learnNext(de, cs, 'de24', { now: NOW + 2 });
  assert.deepEqual(cs.ext.next.map((p) => p.u), ['de24', 'de30'], 'asked again: first again, once');
  // the moved unit is "next up" while it is still to learn
  assert.equal(K.activePick(de, cs).unit.id, 'de24');
  assert.equal(K.pickOf(de, cs, 'de24').u, 'de24');
  assert.equal(K.pickOf(de, cs, 'de05'), null);
  // at most NEXT_MAX picks are kept
  const many = blank(de);
  for (const u of de.units.slice(5, 5 + K.NEXT_MAX + 3)) K.learnNext(de, many, u.id, { now: NOW + u.index });
  assert.equal(many.ext.next.length, K.NEXT_MAX);
});

test('learnNext past NEXT_MAX picks: one that moves nothing any more goes first, a unit still to learn keeps its place in front', () => {
  // (the review's case: de38 asked for first, then twelve more; one of the older picks' units met meanwhile)
  const cs = blank(de);
  const first = K.learnNext(de, cs, 'de38', { now: NOW });
  const at = (id) => unitOrder(de, cs).map((u) => u.id).indexOf(id);
  const place = at('de38');
  assert.ok(place < first.units.length, 'de38 in front');
  const more = de.units.slice(20, 37).map((u) => u.id).filter((id) => id !== 'de38');
  let k = 0;
  for (const id of more) {
    if (cs.ext.next.length >= K.NEXT_MAX) break;
    K.learnNext(de, cs, id, { now: NOW + ++k });
  }
  assert.equal(cs.ext.next.length, K.NEXT_MAX);
  assert.equal(cs.ext.next.at(-1).u, 'de38', 'the oldest pick');
  // one of the newer picks' units met in full: the thirteenth pick drops it, not de38
  const metId = cs.ext.next[3].u;
  metIn(de, [metId], cs);
  const extra = more.find((id) => !cs.ext.next.some((p) => p.u === id) && !K.unitMet(de, cs, id) && K.nextPlan(de, cs, id) && !K.nextPlan(de, cs, id).already);
  assert.ok(extra, 'a thirteenth unit to ask for');
  assert.ok(K.learnNext(de, cs, extra, { now: NOW + 100 }));
  assert.equal(cs.ext.next.length, K.NEXT_MAX);
  assert.equal(cs.ext.next[0].u, extra);
  assert.ok(!cs.ext.next.some((p) => p.u === metId), `the pick of ${metId}, met, goes`);
  assert.ok(K.pickOf(de, cs, 'de38'), 'de38 is still moved forward (tag, "Put it back")');
  assert.ok(at('de38') < cs.track.length, 'and still in the order in front');
  // a unit gone from the course (a later build) goes before a unit still to learn too
  cs.ext.next.splice(5, 0, { u: 'de99', units: ['de99'], ts: NOW - 1 });
  cs.ext.next.length = K.NEXT_MAX;
  const keep = cs.ext.next.map((p) => p.u).filter((u) => u !== 'de99');
  const extra2 = de.units.map((u) => u.id).find((id) => !cs.ext.next.some((p) => p.u === id) && K.nextPlan(de, cs, id) && !K.nextPlan(de, cs, id).already);
  assert.ok(K.learnNext(de, cs, extra2, { now: NOW + 101 }));
  assert.deepEqual(cs.ext.next.map((p) => p.u), [extra2, ...keep]);
  // every pick still to learn: the oldest goes (its unit back in its place; the course map says so)
  const oldest = cs.ext.next.at(-1).u;
  const extra3 = de.units.map((u) => u.id).find((id) => !cs.ext.next.some((p) => p.u === id) && K.nextPlan(de, cs, id) && !K.nextPlan(de, cs, id).already);
  assert.ok(K.learnNext(de, cs, extra3, { now: NOW + 102 }));
  assert.equal(cs.ext.next.length, K.NEXT_MAX);
  assert.ok(!cs.ext.next.some((p) => p.u === oldest), 'the oldest pick goes');
  assert.equal(K.pickOf(de, cs, oldest), null);
});

test('learnNext with a goal: the travel and moving-there tracks follow the moved units; a goal chosen later keeps them', () => {
  for (const goal of ['travel', 'live']) {
    const cs = blank(de);
    K.setGoal(de, cs, goal, { now: NOW });
    const track = K.tracksOf(de)[goal];
    assert.deepEqual(cs.track, track);
    cs.ext.goal.est = { key: 'kept', at: NOW, of: track.length, rows: [[10, 0, 3]] };
    const pick = K.learnNext(de, cs, 'de38', { now: NOW });
    assert.deepEqual(cs.track, [...pick.units, ...track.filter((u) => !pick.units.includes(u))], goal);
    assert.equal(cs.ext.goal.est, undefined, `${goal}: the estimate of the old order goes`);
    assert.deepEqual(K.goalUnits(de, cs), track, `${goal}: the goal's own units are still its track`);
    assert.equal(K.syncTrack(de, cs), false, `${goal}: the order saved is this build's`);
    // a goal changed afterwards: the moved units stay in front
    K.setGoal(de, cs, 'social', { now: NOW });
    assert.deepEqual(cs.track, pick.units);
    K.setGoal(de, cs, goal === 'travel' ? 'live' : 'travel', { now: NOW });
    assert.deepEqual(cs.track.slice(0, pick.units.length), pick.units);
    // put back: the goal's order alone
    K.undoNext(de, cs, pick);
    assert.deepEqual(cs.track, K.tracksOf(de)[goal === 'travel' ? 'live' : 'travel']);
  }
});

test('saved states: daber-41/42 learners keep working; a pick survives the store, a new build\'s track and a reload', () => {
  // the trip saved by daber-41 (Spanish, its 13-unit travel track): a pick, then this build's track after it
  const trip = sanitize(JSON.parse(fs.readFileSync(new URL('./fixtures/state-daber-41-trip.json', import.meta.url), 'utf8')));
  const cs = trip.courses.es;
  assert.equal(cs.track.length, 13, 'the fixture is the old track');
  const pick = K.learnNext(es, cs, 'es51', { now: NOW });
  assert.ok(pick, 'the shop moves forward');
  assert.deepEqual(cs.track, [...pick.units, ...TRACKS.es.travel.filter((u) => !pick.units.includes(u))]);
  assert.equal(cs.ext.goal.est, undefined);
  assert.equal(cs.ext.goal.kind, 'travel');
  const n = pick.units.reduce((a, id) => a + es.unitById[id].items.filter((i) => !cs.intro[i.id]).length, 0);
  assert.deepEqual(unitsOf(nextNewItems(es, cs, n)), pick.units.filter((id) => !K.unitMet(es, cs, id)));
  // saved and loaded again (the store's repair): the same order, the same pick
  const back = sanitize(JSON.parse(JSON.stringify(trip))).courses.es;
  assert.deepEqual(back.ext.next, cs.ext.next);
  assert.deepEqual(back.track, cs.track);
  assert.equal(K.syncTrack(es, back), false);
  // an older stored order (a build that knew no picks wrote cs.track): the pick and this build's track come back
  back.track = TRACKS.es.travel.slice(0, 13);
  assert.equal(K.syncTrack(es, back), true);
  assert.deepEqual(back.track, cs.track);
  // the daber-41 state without a goal (Spanish and German): a German pick, kept through the store
  const plain = sanitize(JSON.parse(fs.readFileSync(new URL('./fixtures/state-daber-41.json', import.meta.url), 'utf8')));
  const dcs = plain.courses.de;
  assert.equal(dcs.track, undefined);
  const p2 = K.learnNext(de, dcs, 'de17', { now: NOW });
  assert.deepEqual(dcs.track, p2.units);
  assert.equal(K.syncTrack(de, dcs), false);
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(plain))).courses.de.track, p2.units);
  // a unit that a later build no longer has is dropped from the order, and a pick of one is passed over
  dcs.track = ['de99', ...p2.units];
  assert.equal(K.syncTrack(de, dcs), true);
  assert.deepEqual(dcs.track, p2.units);
  dcs.ext.next = [{ u: 'de99', units: ['de05', 'de99'], ts: NOW }, ...dcs.ext.next];
  assert.equal(K.syncTrack(de, dcs), false);
  assert.equal(K.activePick(de, dcs).unit.id, 'de17');
});

test('cleanNext: the store repairs cs.ext.next; a course started again forgets the picks, keeps its goal', () => {
  assert.equal(K.cleanNext([{ u: 'de24', units: ['de01', 'de24'], ts: 1 }], { scope: 'global' }), undefined);
  assert.equal(K.cleanNext('x'), undefined);
  assert.equal(K.cleanNext([]), undefined);
  assert.deepEqual(K.cleanNext([
    { u: 'de24', units: ['de01', 'de24', 'de01', 5, 'BAD ID'], ts: 1 },
    { u: 'de24', units: ['de24'], ts: 2 }, // the same unit twice: the first kept
    { u: 'de30', units: ['de01'], ts: 3 }, // its own unit missing
    { u: 'de31', units: ['de31'] }, // no time
    null, 'de05',
    { u: 'de05', units: ['de05'], ts: 4, extra: 'x' },
  ]), [{ u: 'de24', units: ['de01', 'de24'], ts: 1 }, { u: 'de05', units: ['de05'], ts: 4 }]);
  // through the whole store
  const st = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'de', courses: { de: { ...blank(de), ext: { next: [{ u: 'de24', units: ['de23', 'de24'], ts: 5 }, { bad: 1 }] }, track: ['de23', 'de24'] } } });
  assert.deepEqual(st.courses.de.ext.next, [{ u: 'de24', units: ['de23', 'de24'], ts: 5 }]);
  // started again (js/checkpoint.js resetCourse): the goal stays and its track is the order again
  const s2 = { courses: { de: blank(de) }, days: {}, log: [], ext: {} };
  K.setGoal(de, s2.courses.de, 'live', { now: NOW });
  K.learnNext(de, s2.courses.de, 'de38', { now: NOW });
  resetCourse(s2, 'de', NOW);
  assert.equal(s2.courses.de.ext.next, undefined);
  assert.equal(K.syncTrack(de, s2.courses.de), true);
  assert.deepEqual(s2.courses.de.track, TRACKS.de.live);
  // started again without a goal: the moved units do not stay in front (the order left behind goes: the course's)
  const s3 = { courses: { de: blank(de) }, days: {}, log: [], ext: {} };
  K.learnNext(de, s3.courses.de, 'de30', { now: NOW });
  assert.ok(s3.courses.de.track.length > 1);
  resetCourse(s3, 'de', NOW);
  assert.equal(s3.courses.de.ext.next, undefined);
  assert.equal(K.syncTrack(de, s3.courses.de), true);
  assert.equal(Object.prototype.hasOwnProperty.call(s3.courses.de, 'track'), false);
  assert.deepEqual(unitOrder(de, s3.courses.de).map((u) => u.id), de.units.map((u) => u.id));
  assert.equal(K.activePick(de, s3.courses.de), null);
  assert.equal(K.syncTrack(de, s3.courses.de), false, 'once');
  // the same through the store (a reload after "Start again"): the order goes, the state is saved without it
  const s4 = { v: 1, ui: 'en', onboarded: true, course: 'de', courses: { de: blank(de) }, days: {}, log: [], ext: {} };
  K.learnNext(de, s4.courses.de, 'de24', { now: NOW });
  resetCourse(s4, 'de', NOW);
  const back = sanitize(JSON.parse(JSON.stringify(s4))).courses.de;
  assert.ok(Array.isArray(back.track) && back.ext.next === undefined, 'the store keeps the order left behind');
  assert.equal(K.syncTrack(de, back), true);
  assert.equal(back.track, undefined);
});

test('unitNumbers: unit numbers as the map shows them, runs joined', () => {
  const ids = (ns) => ns.map((n) => de.units[n - 1].id);
  assert.equal(K.unitNumbers(de, ids([1, 3, 4, 5, 9])), '1, 3-5, 9');
  assert.equal(K.unitNumbers(de, ids([2, 3])), '2, 3');
  assert.equal(K.unitNumbers(de, ids([7])), '7');
  assert.equal(K.unitNumbers(de, []), '');
  assert.equal(K.unitNumbers(de, ['nope', ...ids([10, 11, 12])]), '10-12');
});

// ── Moving there ─────────────────────────────────────────────────────────────────────────────────────────
test('live goal: offered for German and French only (also before the course is loaded), sanitised, chosen as travel is', () => {
  assert.ok(K.GOALS.includes('live'));
  assert.deepEqual(K.goalsFor(de), ['travel', 'live', 'social', 'work']);
  assert.deepEqual(K.goalsFor(fr), ['travel', 'live', 'social', 'work']);
  for (const id of ['es', 'it', 'pt']) assert.deepEqual(K.goalsFor(COURSES[id]), ['travel', 'social', 'work'], id);
  assert.deepEqual(K.goalsFor(ru), ['read', 'social', 'work']);
  // the onboarding asks with the catalogue's entry, before the course's data is loaded
  for (const c of CATALOGUE) assert.deepEqual(K.goalsFor(c), K.goalsFor(COURSES[c.id]), c.id);
  assert.deepEqual(K.cleanGoal({ kind: 'live', ts: 3, date: '2027-01-15' }), { kind: 'live', ts: 3 }, 'a date only for a trip');
  const cs = blank(fr);
  assert.deepEqual(K.setGoal(fr, cs, 'live', { date: '2027-01-15', now: NOW }), { kind: 'live', ts: NOW });
  assert.deepEqual(cs.track, TRACKS.fr.live);
  const back = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'fr', courses: { fr: cs } }).courses.fr;
  assert.deepEqual(back.track, TRACKS.fr.live);
  assert.equal(K.syncTrack(fr, back), false);
  // the engine teaches the track's units first
  const n = TRACKS.fr.live.slice(0, 12).reduce((a, id) => a + fr.unitById[id].items.length, 0);
  assert.deepEqual(unitsOf(nextNewItems(fr, cs, n)), TRACKS.fr.live.slice(0, 12));
});

test('live tracks: the units for living there, each after every unit its words need, in the course\'s order', () => {
  // the situations of settling in, by the units that teach them (titles and targets)
  const LIVING = {
    de: { de17: /form/i, de18: /what do you do/i, de19: /meet/i, de21: /market/i, de23: /by bus/i, de24: /flat/i, de26: /what did you do today/i, de29: /help you/i, de30: /doctor/i, de31: /could you/i, de33: /if you have time/i, de34: /where is it/i },
    fr: { fr07: /speak/i, fr09: /repeat/i, fr10: /numbers to 100/i, fr14: /days and times/i, fr20: /is there/i, fr21: /food shopping/i, fr22: /can i/i, fr23: /getting around/i, fr24: /hurts/i, fr26: /invitations/i, fr27: /my day/i, fr34: /hotel/i, fr35: /phone/i },
  };
  const targets = { de24: /Wohnung/, de17: /Telefonnummer|geboren|buchstabieren/, de30: /Arzt|Seit wann/, de31: /Termin/, fr24: /médecin|pharmacie/, fr35: /rappel|appel/, fr27: /travail/ };
  for (const id of ['de', 'fr']) {
    const c = COURSES[id];
    const live = TRACKS[id].live;
    assert.ok(Array.isArray(live) && live.length >= 8 && live.length < c.units.length, `${id}: a part of the course (${live.length})`);
    assert.equal(new Set(live).size, live.length, `${id}: each unit once`);
    assert.deepEqual(live, [...live].sort((a, b) => at(c, a) - at(c, b)), `${id}: in the course's order`);
    assert.deepEqual(K.tracksOf(c).live, live);
    for (const [u, re] of Object.entries(LIVING[id])) {
      assert.ok(live.includes(u), `${id}: ${u} on the track`);
      assert.match(c.unitById[u].title.en, re, `${u}: ${c.unitById[u].title.en}`);
    }
    for (const [u, re] of Object.entries(targets)) if (u.startsWith(id)) assert.ok(c.unitById[u].items.some((it) => re.test(it.t)), `${u}: a sentence for living there`);
    // prerequisites respected: every unit a track unit needs (from the start) is before it on the track
    for (const u of live) {
      for (const n of K.unitNeeds(c, blank(c), u)) assert.ok(live.indexOf(n) >= 0 && live.indexOf(n) < live.indexOf(u), `${id}.live: ${u} needs ${n} before it`);
    }
    // and, as the travel tracks are checked (tests/fix-de-data.test.mjs), each conversation is nine words in ten known
    for (const [k, u] of live.entries()) {
      const r = talkKnown(c, live.slice(0, k), u);
      assert.ok(r.share >= 0.9 - 1e-9, `${id}.live ${u}: ${(r.share * 100).toFixed(0)}% known (${[...new Set(r.unknown)].join(', ')})`);
    }
    // not the travel track under another name: the units of daily life it holds that a trip does not
    const travel = TRACKS[id].travel;
    assert.ok(live.filter((u) => !travel.includes(u)).length >= 5, `${id}: ${live.filter((u) => !travel.includes(u))}`);
  }
});

test('live tracks: the scenes for living there open on them, each once every unit it waits for is taught', () => {
  const onTrack = (c) => c.scenes.filter((sc) => sc.unlock.every((u) => TRACKS[c.id].live.includes(u))).map((sc) => sc.id);
  assert.deepEqual(onTrack(de), ['de-cafe', 'de-kennenlernen', 'de-hotel', 'de-baeckerei', 'de-zug', 'de-weg', 'de-arzt', 'de-termin', 'de-wohnung']);
  assert.deepEqual(onTrack(fr), ['fr-cafe', 'fr-chemin', 'fr-famille', 'fr-marche', 'fr-billet', 'fr-pharmacie', 'fr-invitation', 'fr-hotel', 'fr-telephone']);
  // the flat, the doctor and the appointment open while the track is taught, not after it: a learner on the track
  // who has met its units up to the scene's last one has it open
  for (const [c, id] of [[de, 'de-wohnung'], [de, 'de-arzt'], [de, 'de-termin'], [fr, 'fr-telephone'], [fr, 'fr-pharmacie']]) {
    const sc = S.sceneById(c, id);
    const live = TRACKS[c.id].live;
    const last = Math.max(...sc.unlock.map((u) => live.indexOf(u)));
    const cs = metIn(c, live.slice(0, last + 1));
    K.setGoal(c, cs, 'live', { now: NOW });
    assert.equal(S.sceneOpen(c, cs, sc), true, `${id} open after ${live[last]} (place ${last + 1} of ${live.length})`);
    // (no later than in the course's order, where it waits for the same units)
    const inCourse = Math.max(...sc.unlock.map((u) => at(c, u))) + 1;
    assert.ok(last + 1 <= inCourse, `${id}: place ${last + 1} on the track, ${inCourse} in the course`);
  }
});

test('live goal: the estimate runs the track (no date: when, at the learner\'s daily time)', () => {
  const cs = blank(de);
  K.setGoal(de, cs, 'live', { now: NOW });
  const plan = K.tripPlan({ course: de, cs, minutes: 20, now: NOW, pace: K.PLAN_PACE, itemPace: 3.5, options: [20] });
  assert.equal(plan.of, TRACKS.de.live.length);
  assert.equal(plan.until, null);
  const v = K.planVerdict(plan, 20);
  assert.ok(['noDate', 'noDateYear'].includes(v.kind), v.kind);
  assert.ok(plan.mine.by > 0);
});

// ── strings ─────────────────────────────────────────────────────────────────────────────────────────────
test('strings: every new key in English and Hebrew, with the same placeholders, none taken twice', () => {
  const keys = Object.keys(meStrings).filter((k) => /^nx|^gl_live|_live$|^glUsualNext$|^glTrackNext/.test(k));
  assert.ok(keys.length >= 20, keys.join(' '));
  const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  for (const k of keys) {
    const [en, he] = meStrings[k];
    assert.ok(en && he, k);
    assert.match(he, /[֐-׿]/, `${k}: Hebrew`);
    assert.equal(vars(en), vars(he), `${k}: placeholders`);
    assert.deepEqual(STRINGS[k], meStrings[k], `${k}: served by t()`);
  }
  for (const k of ['glUnits', 'glAllMet', 'glNoDate', 'glNoDateYear', 'glTrackNext']) assert.equal(vars(STRINGS[k + '_live'][0]), vars(STRINGS[k][0]), `${k}_live: the travel line's placeholders`);
  for (const n of ['0', '1', 'N']) for (const k of ['nxWhy', 'nxMoved', 'nxHeadSub']) assert.ok(STRINGS[k + n], k + n);
  for (const k of ['nxDoneBack', 'glUsualNext', 'glTrackNext', 'glTrackNext_live']) assert.ok(keys.includes(k), k);
  assert.deepEqual(DUPLICATES.filter((d) => d.startsWith('me:')), []);
});
