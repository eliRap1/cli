// Fluency (W2-F, ROADMAP B15): which sentences quick-fire asks (only solid ones), the 3-second rule and the
// ratings it gives through the engine's own path, the retelling measures from a fake transcript with
// timestamps, the weekly limits of the daily slot (and where it puts its steps), the weekly trend, the
// sanitizer, and the strings.   node --test tests/fluency.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as F from '../js/fluency.js';
import * as L from '../js/listen.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { Session, cid, SOLID } from '../js/engine.js';
import { DAY, dayStart, review } from '../js/srs.js';
import { sanitize } from '../js/store.js';
import { sanitizer, slots } from '../js/registry.js';
import { STRINGS } from '../js/i18n.js';
import flStrings from '../js/strings/fluency.js';

F.registerFluency();
L.registerListening();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const es = COURSES.es, ru = COURSES.ru;
const rng0 = () => 0;

// A learner who has met every item of the first n units (teaching order) a month ago; every card has the
// given stability, last seen nine days ago, due in nine days.
function learnerOf(course, n, { solid = 30, due = NOW + 9 * DAY } = {}) {
  const cs = { started: NOW - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  for (const u of course.units.slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 30 * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: solid, d: 5, due, last: NOW - 9 * DAY, reps: 4, lapses: 0 };
    }
  }
  return cs;
}
// …practising on `days` different days (the items met one day after another): past the first steps once five
// units are done (F.retellOpen: RETELL_UNITS units and RETELL_DAYS days of practice).
function practised(cs, days = 20) {
  Object.keys(cs.intro).forEach((id, i) => { cs.intro[id] = NOW - (30 - (i % days)) * DAY; });
  return cs;
}

// ── quick-fire: what is asked ────────────────────────────────────────────────
test('quick-fire asks only solid sentences (s ≥ 21), never letters or what is only heard, one cue per item', () => {
  const cs = learnerOf(es, 8);
  const all = F.quickPool(es, cs, { now: NOW, rng: rng0 });
  assert.ok(all.length >= F.QUICK_MIN, 'enough for a round');
  // make half the items weak: none of them may come up
  const weak = new Set();
  es.units.slice(0, 8).flatMap((u) => u.items).forEach((it, i) => {
    if (i % 2) return;
    weak.add(it.id);
    for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)].s = SOLID - 1;
  });
  const pool = F.quickPool(es, cs, { now: NOW, rng: rng0 });
  assert.ok(pool.length > 0);
  for (const c of pool) {
    assert.ok(cs.cards[c.cid].s >= SOLID, `${c.cid} is solid`);
    assert.ok(!['l', 'r', 'd'].includes(c.item.k), `${c.cid}: not a letter, heard-only or drill item`);
    assert.ok(c.kind === 'ask' || c.type === 'prod', 'a meaning cue says the sentence: its production card');
  }
  assert.ok(pool.every((c) => !weak.has(c.item.id) || c.kind === 'ask'), 'a weak sentence is never said from its meaning');
  assert.equal(new Set(pool.map((c) => c.item.id)).size, pool.length, 'one cue per item');
  // A card one day short of three weeks is not solid; at exactly SOLID it is.
  const one = learnerOf(es, 2, { solid: SOLID - 0.01 });
  assert.equal(F.quickPool(es, one, { now: NOW }).length, 0);
  assert.ok(F.quickPool(es, learnerOf(es, 2, { solid: SOLID }), { now: NOW }).length > 0);
});

test('quick-fire: heard questions only when one of their answers is met; none with the sound off; a card seen today or in the session is left out', () => {
  const cs = learnerOf(es, 8);
  const pool = F.quickPool(es, cs, { now: NOW, rng: rng0 });
  const asks = pool.filter((c) => c.kind === 'ask');
  assert.ok(asks.length > 0, 'questions are asked');
  for (const c of asks) assert.ok((es.replies[c.item.id] || []).some((r) => cs.intro[r.id]), `${c.item.id}: an answer is met`);
  assert.equal(F.quickPool(es, cs, { now: NOW, heard: false }).filter((c) => c.kind === 'ask').length, 0, 'no heard question with the sound off');
  // reviewed today: out
  const first = pool[0];
  cs.cards[first.cid].last = dayStart(NOW) + 3600e3;
  assert.ok(!F.quickPool(es, cs, { now: NOW, rng: rng0 }).some((c) => c.cid === first.cid), 'a card reviewed today is not asked again');
  // part of today's session: out
  const second = pool[1];
  assert.ok(!F.quickPool(es, cs, { now: NOW, rng: rng0, skip: new Set([second.cid]) }).some((c) => c.cid === second.cid));
  // a round has at most QUICK_CUES cues
  assert.ok(F.quickCues(es, learnerOf(es, 20), { now: NOW }).length <= F.QUICK_CUES);
});

test('quick-fire: the slowest sentences first (cs.ext.lat), and the literacy course has none', () => {
  const cs = learnerOf(es, 6);
  const pool = F.quickPool(es, cs, { now: NOW, rng: rng0 });
  const say = pool.filter((c) => c.kind === 'say');
  const slowest = say[say.length - 1];
  cs.ext.lat = { [slowest.cid]: 9000 };
  const again = F.quickPool(es, cs, { now: NOW, rng: rng0 }).filter((c) => c.kind === 'say');
  assert.equal(again[0].cid, slowest.cid, 'a sentence that took 9 s to start comes first');
  assert.equal(again[0].lat, 9000, 'its latency is carried with the cue');
  assert.deepEqual(F.quickPool(ru, learnerOf(ru, 6), { now: NOW }), [], 'no speaking drill in the reading course');
});

test('quick-fire: what counts as right — a question by any listed answer, a meaning by the sentence', () => {
  const cs = learnerOf(es, 8);
  const ask = F.quickPool(es, cs, { now: NOW, rng: rng0 }).find((c) => c.kind === 'ask' && c.item.id === 'es02:como_te_llamas');
  assert.ok(ask, 'the name question is asked');
  const tg = F.cueTargets(es, cs, ask);
  assert.ok(tg.answers.some((a) => /me llamo/i.test(a)), 'its reply is accepted');
  assert.ok(tg.opts.slots && tg.opts.anyNumber, 'a name or number in the reply may vary');
  const say = F.quickPool(es, cs, { now: NOW, rng: rng0 }).find((c) => c.kind === 'say');
  assert.equal(F.cueTargets(es, cs, say).answers[0], say.item.t);
});

// Review finding: an answer shown a few seconds earlier is copied, not recalled — rated 3, it would push the
// card weeks further on an echo.
test('quick-fire never deals a sentence just shown or heard: a question and its answers, both traces of an item, today\'s session', () => {
  const COURSE_IDS = ['es', 'de', 'fr', 'it', 'pt'];
  let asks = 0;
  for (const id of COURSE_IDS) {
    const course = COURSES[id];
    for (let seed = 1; seed <= 60; seed++) {
      let x = seed;
      const rng = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
      const cs = learnerOf(course, 12);
      const cues = F.quickCues(course, cs, { now: NOW, rng });
      cues.forEach((c, i) => {
        const linked = new Set(F.linkedItems(course, c.item.id));
        for (const d of cues.slice(i + 1)) assert.ok(!linked.has(d.item.id), `${id} seed ${seed}: ${c.kind} "${c.item.t}" then ${d.kind} "${d.item.t}" — a question and its answer in one round`);
        if (c.kind === 'ask') {
          asks++;
          // what the round shows after it is never dealt later
          for (const r of F.cueTargets(course, cs, c).shown) assert.ok(!cues.slice(i + 1).some((d) => d.item.id === r.id), `${id}: "${r.t}" shown, then asked`);
        }
      });
    }
  }
  assert.ok(asks > 100, 'questions were dealt');
  // the pt case of the review: "Você tem filhos?" (its answer "Tenho dois filhos.") and "I have two children."
  const pt = COURSES.pt;
  const q = Object.keys(pt.replies).find((k) => (pt.replies[k] || []).some((r) => r.id && /dois filhos/.test(r.t)));
  const r = pt.replies[q].find((x) => x.id && /dois filhos/.test(x.t));
  assert.ok(q && r, 'the review\'s pair exists');
  assert.ok(F.linkedItems(pt, q).includes(r.id) && F.linkedItems(pt, r.id).includes(q), 'linked both ways');

  // Across the day: the other trace of an item reviewed today, or in the rest of today's session, keeps it out.
  const cs = learnerOf(es, 8);
  const pool = F.quickPool(es, cs, { now: NOW, rng: rng0 });
  const say = pool.find((c) => c.kind === 'say');
  cs.cards[cid(say.item.id, 'comp')].last = dayStart(NOW) + 3600e3;
  assert.ok(!F.quickPool(es, cs, { now: NOW, rng: rng0 }).some((c) => c.item.id === say.item.id), 'its recognition card was reviewed today: not asked');
  const other = pool.filter((c) => c.kind === 'say')[1];
  assert.ok(!F.quickPool(es, cs, { now: NOW, rng: rng0, skip: new Set([cid(other.item.id, 'comp')]) }).some((c) => c.item.id === other.item.id), 'its recognition card is later in the session: not asked');
  // A question practised today: its answers are not cued from their meaning (its answer was on screen).
  const fresh = learnerOf(es, 8);
  const ask = F.quickPool(es, fresh, { now: NOW, rng: rng0 }).find((c) => c.kind === 'ask' && F.linkedItems(es, c.item.id).some((id) => fresh.cards[cid(id, 'prod')]));
  assert.ok(ask, 'a question whose answer is a met sentence');
  const answersOf = F.linkedItems(es, ask.item.id);
  fresh.cards[ask.cid].last = dayStart(NOW) + 3600e3;
  const after = F.quickPool(es, fresh, { now: NOW, rng: rng0 });
  assert.ok(!after.some((c) => answersOf.includes(c.item.id)), 'none of its answers');
  assert.ok(after.length >= F.QUICK_MIN, 'and still a round');
});

// ── the 3-second rule and the ratings ────────────────────────────────────────
test('the start of an answer: speech the recogniser reports when a word follows it, else the first word, else the final result', () => {
  assert.equal(F.startOf({ speech: 1000, word: 1700, final: 2600 }), 1000, 'a word 0.7 s after the start of speech: speech began then');
  assert.equal(F.startOf({ speech: 1000, word: 1000 + F.WORD_LAG + 1, final: 4000 }), 1000 + F.WORD_LAG + 1, 'a sound long before the first word (a cough, an "ehm") is not the start');
  assert.equal(F.startOf({ speech: null, word: 2100, final: 2600 }), 2100, 'no speech event: the first word');
  assert.equal(F.startOf({ speech: 900, word: null, final: 3900 }), 3900, 'no interim result: the final one (late, never early)');
  assert.equal(F.startOf({}), null);
  const ready = 10000;
  const rate = (times) => F.quickRating({ correct: true, ms: F.startOf(times) - ready });
  assert.equal(rate({ speech: ready + 2600, word: ready + 3400 }), 3, 'began at 2.6 s, its first word written at 3.4 s: within the aim');
  assert.equal(rate({ speech: ready + 500, word: ready + 3400 }), 2, 'a noise at 0.5 s does not make a slow answer fast');
});


test('rating: right within 3 s is good (3), right but slower — or not timed — is hard (2), wrong is 1', () => {
  assert.equal(F.TARGET_MS, 3000);
  assert.equal(F.quickRating({ correct: true, ms: 800 }), 3);
  assert.equal(F.quickRating({ correct: true, ms: 3000 }), 3, '3 s exactly is within');
  assert.equal(F.quickRating({ correct: true, ms: 3001 }), 2);
  assert.equal(F.quickRating({ correct: true, ms: 12000 }), 2, 'slow is never wrong');
  assert.equal(F.quickRating({ correct: true, ms: null }), 2, 'a start that was not measured is no proof of speed');
  assert.equal(F.quickRating({ correct: false, ms: 500 }), 1);
  const s = F.quickSummary([{ ok: true, ms: 1200 }, { ok: true, ms: 4100 }, { ok: false, ms: 900 }, { ok: true, ms: 2000 }]);
  assert.deepEqual({ n: s.n, ok: s.ok, fast: s.fast, slow: s.slow, missed: s.missed, med: s.med }, { n: 4, ok: 3, fast: 2, slow: 1, missed: 1, med: 2000 });
  assert.deepEqual(s.lat, [1200, 4100, 2000], 'the latencies of right answers only');
  assert.equal(F.median([]), null);
  assert.equal(F.median([4, 1, 3, 2]), 2.5);
});

test('ratings go through the engine: FSRS, the attempt log and cs.ext.lat, a slow right answer as 2', () => {
  const cs = learnerOf(es, 8);
  const [a, b] = F.quickPool(es, cs, { now: NOW, rng: rng0 }).filter((c) => c.kind === 'say');
  const logged = [];
  const s = new Session({ course: es, cs, mode: 'custom', ids: [a.cid, b.cid], minutes: 2, now: NOW, rng: () => 0.5, onLog: (e) => logged.push(e) });
  const before = { ...cs.cards[a.cid] };
  const step = (c) => ({ kind: 'ex', cid: c.cid, item: c.item, type: c.type, ex: 'speak', quick: true });
  s.answer(step(a), { correct: true, rating: F.quickRating({ correct: true, ms: 4200 }), latency: 4200 }, NOW);
  s.answer(step(b), { correct: true, rating: F.quickRating({ correct: true, ms: 1500 }), latency: 1500 }, NOW);
  assert.deepEqual(logged.map((e) => e.rating), [2, 3], 'slow → hard, fast → good');
  assert.equal(cs.cards[a.cid].reps, before.reps + 1, 'reviewed');
  assert.equal(cs.cards[a.cid].last, NOW);
  assert.equal(cs.ext.lat[a.cid], 4200, 'the start is kept as the engine keeps it');
  assert.equal(cs.ext.lat[b.cid], 1500);
  // the same card rated 2 comes back sooner than rated 3
  const hard = review(before, 2, NOW, () => 0.5), good = review(before, 3, NOW, () => 0.5);
  assert.ok(hard.due < good.due);
  assert.equal(cs.cards[a.cid].due, hard.due);
});

// ── retelling: the measures ──────────────────────────────────────────────────
test('retell metrics from a fake transcript with timestamps: words a minute, pauses over 1 s, phrases used', () => {
  const t0 = 1000;
  // the recogniser's results: words heard so far at each moment (interim bursts, one revision, a final)
  const events = [
    { at: t0 + 1800, words: 1 }, { at: t0 + 2300, words: 3 }, { at: t0 + 2700, words: 4 },
    { at: t0 + 4300, words: 6 }, // 1.6 s with nothing new: a pause
    { at: t0 + 4600, words: 5 }, // a revision downwards is not speech
    { at: t0 + 4900, words: 7 },
    { at: t0 + 7400, words: 9 }, // 2.5 s: a second pause
    { at: t0 + 7500, words: 9 }, // the final result, nothing new
  ];
  const p = F.pausesOf(events, { from: t0 });
  assert.equal(p.n, 2);
  assert.equal(p.ms, 1600 + 2500);
  assert.equal(p.startMs, 1800, 'before the first word is the start, not a pause');
  assert.equal(F.pausesOf(events, { gap: 2000 }).n, 1, 'the threshold is a parameter');
  assert.deepEqual(F.pausesOf([], {}), { n: 0, ms: 0, startMs: null });

  const unit = es.unitById.es03;
  const src = L.sourceById(es, 'es03');
  const chunks = F.retellChunks(es, src);
  assert.ok(chunks.some((c) => c.t === '¿Cómo estás?'), 'the unit\'s items are phrases');
  assert.ok(chunks.some((c) => c.id.startsWith('es03#')), 'and so are stretches of the story\'s lines');
  assert.ok(chunks.every((c) => c.k === 'w' || c.t.trim().split(/\s+/).length >= 2 || unit.items.includes(c)), 'no single word from a line');
  const text = 'hola marta cómo estás estoy en casa y tú estoy muy cansado';
  const m = F.roundMetrics({ text, events, ms: 30000, from: t0 }, { lang: es.lang, chunks });
  assert.equal(m.words, 12);
  assert.equal(m.wpm, 24, '12 words in 30 s');
  assert.equal(m.pauses, 2);
  assert.ok(m.used.includes('¿Cómo estás?') && m.used.includes('Estoy en casa.'), m.used.join(' | '));
  assert.ok(m.used.some((u) => /cansado/.test(u)), 'a stretch of a line said again counts');
  // without a recogniser only the time is known
  assert.deepEqual(F.roundMetrics({ ms: 45000, heard: false }, { lang: es.lang, chunks }), { ms: 45000, words: null, wpm: null, pauses: 0, pauseMs: 0, startMs: null, used: [] });
  // two points per round spoken (or timed), whatever the self-rating
  assert.equal(F.retellXp([m, { words: 0, ms: 45000 }, { words: null, ms: 30000 }]), 4);
});

test('retell: stories heard at least twice, the last heard first; the rounds are 60, 45 and 30 s', () => {
  assert.deepEqual(F.ROUNDS, [60000, 45000, 30000]);
  const cs = learnerOf(es, 6);
  for (const id of ['es01', 'es02', 'es03']) cs.stories[id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  L.syncCards(es, cs);
  assert.deepEqual(F.retellSources(es, cs), [], 'heard once: not yet');
  L.finishListen(es, cs, 'es02', { correct: 2, total: 2 }, NOW - 3 * DAY, rng0);
  L.finishListen(es, cs, 'es03', { correct: 2, total: 2 }, NOW - DAY, rng0);
  assert.deepEqual(F.retellSources(es, cs).map((s) => s.id), ['es03', 'es02']);
  assert.deepEqual(F.retellSources(ru, learnerOf(ru, 4)), []);
});

// ── weekly limits and the daily slot ─────────────────────────────────────────
// A learner with a story heard again today in the plan: the listen card of es03 due now — and, since a text not
// heard yet is planned before the re-listens (fix plan, MEAS-3), the texts open to them already heard. Past the
// first steps (practised): a retelling is for them. A message was answered yesterday, so none takes today's room
// (the packages, the story and the message share one cap: js/engine.js PACKAGE_SHARE).
function withRelisten(n = 10) {
  const cs = practised(learnerOf(es, n));
  cs.ext.reply = { cards: {}, last: NOW - DAY };
  for (const u of es.units.slice(0, n)) if (u.story) cs.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  L.syncCards(es, cs);
  for (const src of L.unreadTexts(es, cs)) L.finishText(es, cs, src.id, { correct: 2, total: 2 }, NOW - 6 * DAY, rng0);
  for (const [id, c] of Object.entries(cs.ext.listen.cards)) { c.due = id === 'es03' ? NOW - DAY : NOW + 30 * DAY; c.reps = 1; c.s = 5; c.last = NOW - 6 * DAY; }
  return cs;
}
const plan = (cs, opts = {}) => new Session({ course: es, cs, minutes: 10, now: NOW, rng: () => 0.5, ...opts }).queue;

test('the slot: a retelling right after a story heard again, at most once a week', () => {
  assert.ok(slots().some((s) => s.name === F.PKG), 'registered');
  const cs = withRelisten();
  const q = plan(cs);
  assert.ok(q.some((s) => s.kind === 'listen' && s.id === 'es03'), 'the re-listen is planned');
  const r = q.findIndex((s) => s.kind === 'retell');
  const k = q.findIndex((s) => s.kind === 'listen' && s.id === q[r]?.id);
  assert.ok(r >= 0 && k >= 0 && r > k, 'the retelling comes after the story it retells is heard again');
  assert.equal(q.filter((s) => s.kind === 'retell').length, 1, 'once');
  assert.equal(q[r].timeKind, 'speak-open', 'booked as speaking in your own words');
  assert.ok(q.slice(k + 1, r).every((s) => s.slot), 'nothing but other packages\' steps between them');
  assert.ok(!q.some((s) => s.kind === 'quick'), 'one fluency step a session');
  // once done, not again for a week, and then again
  F.logRetell(cs, { id: 'es03', rounds: [], self: 2 }, NOW - 3 * DAY);
  assert.equal(F.retellReady(cs, NOW), false);
  assert.ok(!plan(withRelistenLike(cs)).some((s) => s.kind === 'retell'));
  assert.equal(F.retellReady(cs, NOW + 4 * DAY), true, 'seven days after the day it was done');
  assert.equal(F.retellReady(cs, NOW + 3 * DAY), false, 'six days after');
});
// (the same learner, the re-listen due again)
function withRelistenLike(cs) { cs.ext.listen.cards.es03.due = NOW - DAY; return cs; }

test('the slot: quick-fire about once a week when there is no retelling, never in a catch-up, a short session, the reading course or for a strong speaker', () => {
  const cs = learnerOf(es, 12);
  const q = plan(cs);
  const k = q.findIndex((s) => s.kind === 'quick');
  assert.ok(k >= 0, 'quick-fire is planned');
  assert.equal(q[k].slot, F.PKG);
  assert.ok(q[k].ms <= 0.35 * 10 * 60000 && q[k].maxMs >= q[k].ms);
  F.logQuick(cs, F.quickSummary([{ ok: true, ms: 2000 }]), NOW - 2 * DAY);
  assert.ok(!plan(cs).some((s) => s.kind === 'quick'), 'done two days ago: not this week');
  assert.ok(plan(cs, { now: NOW + 5 * DAY }).some((s) => s.kind === 'quick'), 'a week later: again');
  const fresh = () => learnerOf(es, 12);
  assert.ok(!plan(fresh(), { minutes: 3, catchUp: true }).some((s) => s.kind === 'quick'), 'not in the catch-up');
  assert.ok(!plan(fresh(), { minutes: 4 }).some((s) => s.kind === 'quick'), 'not in a 4-minute session');
  const strong = fresh();
  strong.profile.speak = 2;
  assert.ok(!plan(strong).some((s) => s.kind === 'quick'), 'speaking marked strong: not added');
  assert.equal(F.provideFluency({ course: ru, cs: learnerOf(ru, 8), now: NOW, minutes: 10 }), null, 'not in the reading course');
  assert.ok(!plan(learnerOf(es, 12, { solid: 10 })).some((s) => s.kind === 'quick'), 'no solid sentences: no round');
  assert.equal(F.provideFluency({ course: es, cs: fresh(), now: NOW, minutes: 10, mode: 'speak' }), null, 'only in the daily session');
});

test('"Not now": neither step is offered again for a week, then it comes again', () => {
  const cs = learnerOf(es, 12);
  assert.ok(plan(cs).some((s) => s.kind === 'quick'));
  F.noteSkip(cs, NOW);
  assert.ok(!plan(cs).some((s) => s.kind === 'quick'), 'passed over today');
  assert.ok(!plan(cs, { now: NOW + 3600e3 }).some((s) => s.kind === 'quick'), 'later that day too');
  assert.ok(!plan(cs, { now: NOW + DAY }).some((s) => s.kind === 'quick'), 'not the next day (ES-m2: it came back every day)');
  assert.ok(!plan(cs, { now: NOW + 6 * DAY }).some((s) => s.kind === 'quick'), 'not for six days');
  assert.ok(plan(cs, { now: NOW + 7 * DAY }).some((s) => s.kind === 'quick'), 'a week later it comes again (it was never done)');
  assert.equal(F.retellReady(cs, NOW + 6 * DAY), false, 'the retelling waits the same week');
  assert.equal(F.retellReady(cs, NOW + 7 * DAY), true);
  assert.equal(F.cleanFluency({ quick: [], retell: [], skip: NOW }).skip, NOW, 'kept through a reload');
  assert.equal(F.cleanFluency({ skip: 'x' }).skip, undefined);
});

test('weekly limits count days, not hours', () => {
  const cs = learnerOf(es, 2);
  const lateMonday = new Date('2026-03-09T23:30:00').getTime();
  F.logQuick(cs, { n: 1, ok: 1, fast: 1, lat: [900] }, lateMonday);
  // (the app's day starts at 4:00: 23:30 on Monday is Monday)
  assert.equal(F.quickReady(cs, new Date('2026-03-15T22:00:00').getTime()), false, 'six days later');
  assert.equal(F.quickReady(cs, new Date('2026-03-16T03:50:00').getTime()), false, 'still Sunday by the app\'s clock');
  assert.equal(F.quickReady(cs, new Date('2026-03-16T04:10:00').getTime()), true, 'the seventh day, from its start');
  assert.equal(F.nextDay(0), 0);
  assert.equal(F.quickReady(learnerOf(es, 2), NOW), true, 'never done: ready');
});

// ── the weekly trend ─────────────────────────────────────────────────────────
test('the weekly trend: the median start of right answers and the median words a minute, per week, newest first', () => {
  const cs = learnerOf(es, 2);
  F.logQuick(cs, { n: 3, ok: 3, fast: 2, lat: [1000, 2000, 5000] }, NOW - 1 * DAY);
  F.logQuick(cs, { n: 2, ok: 2, fast: 2, lat: [1500, 2500] }, NOW - 2 * DAY);
  F.logRetell(cs, { id: 'es03', rounds: [{ ms: 60000, words: 40, wpm: 40, pauses: 3, used: ['a'] }, { ms: 45000, words: 36, wpm: 48, pauses: 2, used: [] }, { ms: 30000, words: 30, wpm: 60, pauses: 1, used: [] }], self: 2 }, NOW - 3 * DAY);
  F.logQuick(cs, { n: 2, ok: 1, fast: 0, lat: [4000] }, NOW - 15 * DAY);
  F.logRetell(cs, { id: 'es04', rounds: [{ ms: 60000, words: 0, wpm: 0, pauses: 0, used: [] }], self: 1 }, NOW - 16 * DAY);
  const rows = F.weeklyTrend(cs, NOW, 6);
  assert.equal(rows.length, 2, 'only weeks with something');
  assert.equal(rows[0].lat, 2000, 'median of 1000, 1500, 2000, 2500, 5000 — every answer, not a median of medians');
  assert.equal(rows[0].wpm, 48);
  assert.equal(rows[0].quick, 2);
  assert.equal(rows[0].retell, 1);
  assert.equal(rows[1].lat, 4000);
  assert.equal(rows[1].wpm, null, 'a round in which nothing was heard is no measure');
  assert.equal(rows[1].retell, 1);
  assert.ok(rows[0].from > rows[1].from);
  assert.equal(rows[0].to, dayStart(NOW) + DAY, 'this week ends with today');
});

// ── stored data ──────────────────────────────────────────────────────────────
test('sanitizer: the logs survive a reload, junk is dropped entry by entry, and they are kept short', () => {
  assert.equal(sanitizer(F.PKG), F.cleanFluency);
  const raw = {
    quick: [{ ts: NOW, n: 4, ok: 9, fast: 7, lat: [1200, -4, 'x', 2500] }, { ts: 'yesterday' }, null],
    retell: [
      { ts: NOW, id: 'es03', self: 3, rounds: [{ ms: 60000, words: 50, wpm: 50, pauses: 2, chunks: 4 }, { ms: 45000, words: null, wpm: null, pauses: 0, chunks: 0 }, {}, {}] },
      { ts: NOW, id: '<script>', rounds: [] },
    ],
  };
  const clean = F.cleanFluency(raw);
  assert.deepEqual(clean.quick, [{ ts: NOW, n: 4, ok: 4, fast: 4, lat: [1200, 2500] }]);
  assert.equal(clean.retell.length, 1);
  assert.equal(clean.retell[0].rounds.length, 3, 'three rounds at most');
  assert.deepEqual(clean.retell[0].rounds[1], { ms: 45000, words: null, wpm: null, pauses: 0, chunks: 0 });
  assert.equal(F.cleanFluency('nonsense'), undefined);
  // through the store's own sanitize()
  const st = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: { ...learnerOf(es, 1), ext: { fluency: raw } } } });
  assert.deepEqual(st.courses.es.ext.fluency, clean);
  // logs are capped
  const cs = learnerOf(es, 1);
  for (let i = 0; i < F.QUICK_LOG + 5; i++) F.logQuick(cs, { n: 1, ok: 1, fast: 1, lat: [1000] }, NOW + i);
  assert.equal(cs.ext.fluency.quick.length, F.QUICK_LOG);
});

test('a round left halfway is logged: the entry is written as the round goes (same start, same entry)', () => {
  const cs = learnerOf(es, 2);
  const t0 = NOW - 3600e3;
  F.logQuick(cs, F.quickSummary([{ ok: true, ms: 1200 }]), t0);
  F.logQuick(cs, F.quickSummary([{ ok: true, ms: 1200 }, { ok: false, ms: null }]), t0);
  assert.equal(cs.ext.fluency.quick.length, 1, 'one round');
  assert.deepEqual(cs.ext.fluency.quick[0], { ts: t0, n: 2, ok: 1, fast: 1, lat: [1200] });
  assert.equal(F.quickReady(cs, NOW), false, 'it counts for the week');
  F.logQuick(cs, F.quickSummary([{ ok: true, ms: 900 }]), NOW);
  assert.equal(cs.ext.fluency.quick.length, 2, 'another round is another entry');
  // a retelling: logged after each round, not rated; the rating updates the same entry
  F.logRetell(cs, { id: 'es03', rounds: [{ ms: 60000, words: 40, wpm: 40, pauses: 2, used: ['a'] }] }, t0);
  F.logRetell(cs, { id: 'es03', rounds: [{ ms: 60000, words: 40, wpm: 40, pauses: 2, used: ['a'] }, { ms: 45000, words: 36, wpm: 48, pauses: 1, used: [] }] }, t0);
  assert.equal(cs.ext.fluency.retell.length, 1);
  assert.equal(cs.ext.fluency.retell[0].self, 0, 'left before the rating: self 0');
  assert.equal(cs.ext.fluency.retell[0].rounds.length, 2);
  F.logRetell(cs, { id: 'es03', rounds: cs.ext.fluency.retell[0].rounds, self: 3 }, t0);
  assert.equal(cs.ext.fluency.retell.length, 1);
  assert.equal(cs.ext.fluency.retell[0].self, 3);
  assert.equal(F.retellReady(cs, NOW), false);
});

test('sanitizer: a time that cannot be a date (a damaged backup, a clock far ahead) is dropped, so the screen and the weekly slot keep working', () => {
  const now = Date.now();
  const raw = {
    quick: [{ ts: 9e15, n: 5, ok: 4, fast: 3, lat: [1200] }, { ts: 1e300, n: 1, ok: 1, fast: 1, lat: [] }, { ts: now - DAY, n: 2, ok: 2, fast: 2, lat: [900, 1000] }],
    retell: [{ ts: now + 400 * DAY, id: 'es03', self: 2, rounds: [] }, { ts: now - 2 * DAY, id: 'es03', self: 2, rounds: [] }],
    skip: 1e300,
  };
  const clean = F.cleanFluency(raw);
  assert.deepEqual(clean.quick.map((q) => q.ts), [now - DAY], 'only the readable round');
  assert.deepEqual(clean.retell.map((r) => r.ts), [now - 2 * DAY]);
  assert.equal(clean.skip, undefined, 'a "Not now" far in the future would close the slot for good');
  assert.ok(Number.isFinite(F.nextDay(F.lastQuick({ ext: { fluency: clean } }))));
  assert.equal(F.cleanFluency({ quick: [{ ts: now + 3600e3, n: 1, ok: 1, fast: 1, lat: [] }] }).quick.length, 1, 'a clock a little ahead is fine');
  const st = sanitize({ v: 1, ui: 'en', onboarded: true, course: 'es', courses: { es: { ...learnerOf(es, 1), ext: { fluency: raw } } } });
  assert.deepEqual(st.courses.es.ext.fluency, clean, 'through the store\'s sanitize()');
});

test('what the Fluency screen says about the daily session follows the plan\'s own rules', () => {
  const steps = [{ kind: 'ex' }, { kind: 'listen', id: 'es03' }, { kind: 'ex' }];
  for (let minutes = 3; minutes <= 20; minutes++) {
    for (const cs of [practised(learnerOf(es, 6)), learnerOf(es, 2)]) {
      const got = F.provideFluency({ course: es, cs, now: NOW, minutes, steps, budgetMs: F.SLOT_SHARE * minutes * 60000 });
      const offer = F.dailyOffer('retell', cs, { minutes, audio: true, now: NOW, course: es });
      assert.equal(got?.kind === 'retell', offer.why === null, `${minutes} minutes: the plan ${got?.kind || 'has none'}, the screen says ${offer.why || 'it can come'}`);
    }
  }
  // a beginner: not yet, and the screen says from when (the RETELL_DAYS-th day of practice at the earliest)
  const early = F.dailyOffer('retell', learnerOf(es, 2), { minutes: 10, now: NOW, course: es });
  assert.equal(early.why, 'early');
  assert.ok(early.next > dayStart(NOW), 'not today');
  assert.equal(F.minMinutes(F.RETELL_MS), 9);
  assert.equal(F.dailyOffer('retell', learnerOf(es, 2), { minutes: 5, now: NOW }).why, 'short', 'no retelling in a 5-minute session');
  assert.equal(F.dailyOffer('quick', learnerOf(es, 2), { minutes: 5, now: NOW }).why, null, 'quick-fire fits in 5 minutes');
  assert.equal(F.dailyOffer('retell', learnerOf(es, 2), { minutes: 10, audio: false, now: NOW }).why, 'sound', 'no retelling with the sound off');
  const silent = F.provideFluency({ course: es, cs: learnerOf(es, 2), now: NOW, minutes: 10, steps, budgetMs: F.SLOT_SHARE * 600000, tog: { audio: false } });
  assert.notEqual(silent?.kind, 'retell', 'the plan agrees');
  assert.equal(F.dailyOffer('quick', learnerOf(es, 2), { minutes: 10, audio: false, now: NOW }).why, null, 'quick-fire works with meanings only');
  const strong = learnerOf(es, 2);
  strong.profile.speak = 2;
  assert.equal(F.dailyOffer('quick', strong, { now: NOW }).why, 'strong');
  // "Not now" today: a week from today; done three days ago: a week after that day
  const later = learnerOf(es, 2);
  F.noteSkip(later, NOW);
  assert.equal(F.dailyOffer('quick', later, { now: NOW }).next, F.nextDay(NOW));
  assert.equal(F.nextDay(NOW), dayStart(NOW + 7 * DAY));
  assert.equal(F.dailyOffer('quick', later, { now: NOW + 3 * DAY }).next, F.nextDay(NOW), 'still a week from the "Not now"');
  const done = learnerOf(es, 2);
  F.logQuick(done, { n: 1, ok: 1, fast: 1, lat: [900] }, NOW - 3 * DAY);
  assert.equal(F.dailyOffer('quick', done, { now: NOW }).next, F.nextDay(NOW - 3 * DAY));
  F.noteSkip(done, NOW - 5 * DAY);
  assert.equal(F.dailyOffer('quick', done, { now: NOW }).next, F.nextDay(NOW - 3 * DAY), 'the later of the two');
});

test('strings: every fluency string in English and Hebrew', () => {
  for (const [k, row] of Object.entries(flStrings)) {
    assert.ok(k.startsWith('fl'), `${k}: the package prefix`);
    assert.deepEqual(STRINGS[k], row, `${k} merged`);
    assert.ok(row[0].trim() && /[֐-׿]/.test(row[1]), `${k}: both languages`);
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
    assert.equal(vars(row[0]), vars(row[1]), `${k}: the same placeholders`);
  }
});
