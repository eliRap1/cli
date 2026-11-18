// The Russian reading track (W1-R, ROADMAP B11): words per minute, the re-read schedule shared with
// listening, syllables and the word ladder, the seed texts, look-alikes, and the stored data's repair.
// node --test tests/reading.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as R from '../js/reading.js';
import * as L from '../js/listen.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { checkLibrary, lettersAfter } from '../tools/coverage.mjs';
import { DAY, dayStart } from '../js/srs.js';
import { buildChoices } from '../js/engine.js';

const ru = COURSES.ru;
const NOW = new Date('2026-11-12T10:00:00').getTime();
// A learner with every unit up to `last` learned.
function learner(last = 'ru08') {
  const cs = { started: NOW - 30 * DAY, profile: { listen: 2, read: 1, speak: 1, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  for (const u of ru.units) {
    if (u.index > ru.unitById[last].index) break;
    cs.units[u.id] = NOW - 10 * DAY;
    for (const it of u.items) cs.intro[it.id] = NOW - 10 * DAY;
  }
  return cs;
}

test('words per minute: counted, kept when believable, compared with the last read', () => {
  assert.equal(R.wpmOf(60, 60000), 60);
  assert.equal(R.wpmOf(21, 15000), 84);
  assert.equal(R.bandOf(40), 0);
  assert.equal(R.bandOf(60), 1);
  assert.equal(R.bandOf(150), 2);
  assert.equal(R.bandOf(200), 3);
  assert.equal(R.wordCount('Кто-то звонил.'), 3, 'a hyphenated word is read as its parts');
  assert.equal(R.wordCount(ru.library[0].lines), 21);
  const cs = learner();
  // too quick to be a read: not kept — a tap at once, and a glance (21 words in 3.5 s is 360 a minute)
  const quick = R.recordRun(cs, 'ruL001', { words: 21, ms: 1500 }, NOW);
  assert.equal(quick.kept, false);
  assert.equal(R.recordRun(cs, 'ruL001', { words: 21, ms: 3500 }, NOW).kept, false);
  assert.equal(R.recordRun(cs, 'ruL001', { words: 60, ms: 9000 }, NOW).kept, false, '400 words a minute is skimming');
  assert.deepEqual(R.runsOf(cs, 'ruL001'), []);
  assert.ok(R.MAX_WPM <= 400 && R.MIN_MS >= 5000);
  const a = R.recordRun(cs, 'ruL001', { words: 21, ms: 21000 }, NOW);
  assert.equal(a.wpm, 60);
  assert.equal(a.kept, true);
  assert.equal(a.prev, null);
  const b = R.recordRun(cs, 'ruL001', { words: 21, ms: 14000 }, NOW + 3 * DAY);
  assert.equal(b.wpm, 90);
  assert.equal(b.prev.wpm, 60);
  assert.equal(R.bestWpm(cs, 'ruL001'), 90);
  assert.deepEqual(R.history(cs).map((r) => r.wpm), [60, 90]);
  // the second run of a text is a re-read, whatever the caller said (RU-5): kept apart from the speed now
  assert.deepEqual(R.runsOf(cs, 'ruL001').map((r) => !!r.re), [false, true]);
  assert.deepEqual(R.history(cs, 30, { first: true }).map((r) => r.wpm), [60]);
  // the speed now is the median of the last five first reads — not the last one alone, nor a text read again
  for (const [k, ms] of [[4, 30000], [5, 10500], [6, 12000]]) R.recordRun(cs, 'ruL002', { words: 21, ms }, NOW + k * DAY);
  for (const [k, id, ms] of [[7, 'ruL004', 18000], [8, 'ruL005', 14000]]) R.recordRun(cs, id, { words: 21, ms }, NOW + k * DAY);
  // first reads: 60, 42, 70, 90 → 70; with the re-reads (90, 120, 105) it would have said 90
  assert.equal(R.currentWpm(cs), 70);
  // what reading again gains, apart: ruL001 60 → 90, ruL002 42 → 120 (best re-read)
  assert.deepEqual(R.rereadGain(cs), { texts: 2, wpm: 78 });
  // only the latest runs of a text are kept
  for (let k = 0; k < 20; k++) R.recordRun(cs, 'ruL003', { words: 24, ms: 20000 - k * 100 }, NOW + (10 + k) * DAY);
  assert.equal(R.runsOf(cs, 'ruL003').length, R.RUNS_KEPT);
  // …and its first read among them, the one the speed now is measured on
  assert.deepEqual([R.runsOf(cs, 'ruL003')[0].ts, !!R.runsOf(cs, 'ruL003')[0].re, !!R.runsOf(cs, 'ruL003')[1].re], [NOW + 10 * DAY, false, true]);
});

test('a read goes on the listening schedule: first due in two days, then rated from the questions', () => {
  const cs = learner('ru08');
  const src = L.sourceById(ru, 'ruL001');
  assert.ok(src && L.isOpen(ru, cs, src), 'the first text is open after unit 3');
  const list = R.readingList(ru, cs, NOW);
  assert.ok(list.some((r) => r.id === 'ruL001' && r.level === 1 && !r.read));
  const first = R.finishRead(ru, cs, src, { correct: 2, total: 2 }, NOW, () => 0.5);
  assert.equal(first.first, true);
  assert.equal(cs.ext.listen.cards.ruL001.due, dayStart(NOW) + 2 * DAY);
  assert.equal(R.dueToReread(ru, cs, NOW + DAY).some((s) => s.id === 'ruL001'), false);
  assert.ok(R.dueToReread(ru, cs, NOW + 3 * DAY).some((s) => s.id === 'ruL001'));
  // read again, every answer right: a longer interval; with misses, a shorter one
  const again = R.finishRead(ru, cs, src, { correct: 2, total: 2 }, NOW + 3 * DAY, () => 0.5);
  assert.equal(again.rating, 3);
  assert.ok(again.card.due >= dayStart(NOW + 3 * DAY) + 2 * DAY);
  const cs2 = learner('ru08');
  R.finishRead(ru, cs2, src, { correct: 2, total: 2 }, NOW, () => 0.5);
  const missed = R.finishRead(ru, cs2, src, { correct: 0, total: 2 }, NOW + 3 * DAY, () => 0.5);
  assert.equal(missed.rating, 1);
  assert.ok(missed.card.due <= again.card.due);
  // not a literacy course: nothing here
  assert.deepEqual(R.readingList(COURSES.es, {}, NOW), []);
});

test("a unit's own text read here first is met as a story: marked read, its lines released, back on the schedule", () => {
  const cs = learner('ru08');
  L.syncCards(ru, cs);
  const row = R.readingList(ru, cs, NOW).find((r) => r.id === 'ru08');
  assert.ok(row && !row.read, 'listed once the unit is learned, not read yet');
  const r = R.finishRead(ru, cs, row.src, { correct: 3, total: 3 }, NOW, () => 0.5);
  assert.equal(r.first, true);
  assert.equal(r.rating, null, 'a first read is not rated as a re-read');
  assert.ok(cs.stories.ru08 && cs.stories.ru08.ts === NOW, 'marked read, as the course map and the session mark it');
  assert.ok(cs.xp > 0 && r.xp === 0, 'its points booked once');
  const transfer = ru.unitById.ru08.transfer || [];
  if (transfer.length) assert.ok(transfer.every((it) => cs.intro[it.id]), 'its lines released as practice');
  assert.equal(cs.ext.listen.cards.ru08.reps, 0);
  assert.equal(cs.ext.listen.cards.ru08.due, dayStart(NOW) + 2 * DAY);
  const later = R.readingList(ru, cs, NOW + 5 * DAY).find((x) => x.id === 'ru08');
  assert.equal(later.read, true, '"Read again" from now on');
  assert.ok(R.dueToReread(ru, cs, NOW + 3 * DAY).some((s) => s.id === 'ru08'), 'it comes back due');
  // and read again, it is rated
  assert.equal(R.finishRead(ru, cs, row.src, { correct: 3, total: 3 }, NOW + 3 * DAY, () => 0.5).rating, 3);
});

test('syllables for reading aloud, and a ladder of eight words of growing length', () => {
  const split = (w) => R.syllables(w).join('-');
  assert.equal(split('правительство'), 'пра-ви-тель-ство');
  assert.equal(split('мама'), 'ма-ма');
  assert.equal(split('деньги'), 'день-ги');
  assert.equal(split('подъезд'), 'подъ-езд');
  assert.equal(split('чайник'), 'чай-ник');
  assert.equal(split('пончик'), 'пон-чик');
  assert.equal(split('сестра'), 'се-стра');
  assert.equal(split('россия'), 'рос-си-я');
  assert.equal(split('кот'), 'кот');
  assert.equal(split('рабо́те'), 'ра-бо́-те', 'a stress mark stays on its vowel');
  // every split puts the word back together, with one vowel a syllable
  for (const it of ru.items.filter((i) => i.k !== 'l')) {
    for (const w of it.t.toLowerCase().split(/[^а-яё]+/).filter(Boolean)) {
      const s = R.syllables(w);
      assert.equal(s.join(''), w, w);
      assert.ok(s.every((x) => (x.match(/[аеёиоуыэюя]/g) || []).length <= 1), `${w}: ${s.join('-')}`);
    }
  }
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const words = R.ladderWords(ru, learner('ru24'), { rng });
  assert.equal(words.length, R.LADDER_N);
  for (let i = 1; i < words.length; i++) assert.ok(words[i].w.length >= words[i - 1].w.length, words.map((x) => x.w).join(' '));
  assert.ok(words.at(-1).w.length >= 9, 'it climbs to a long word');
  assert.ok(words.every((x) => x.syl.join('').replace(/́/g, '') === x.w));
  // only words the learner has met (the first unit: its few words)
  const early = R.ladderWords(ru, learner('ru02'), { rng });
  const met = new Set(ru.units.slice(0, 2).flatMap((u) => u.items).filter((i) => i.k !== 'l').flatMap((i) => i.t.toLowerCase().split(/[^а-яё]+/)));
  assert.ok(early.every((x) => met.has(x.w)), early.map((x) => x.w).join(' '));
  const cs = learner();
  assert.deepEqual(R.ladderDone(cs, NOW), { n: 1, ts: NOW });
});

test('the seed texts: level 1, 20–60 words, taught letters only, readable where they open, questions that hold', () => {
  const texts = ru.library.filter((t) => /^ruL00[1-6]$/.test(t.id));
  assert.equal(texts.length, 6);
  for (const tx of texts) {
    assert.equal(tx.level, 1, tx.id);
    const n = R.wordCount(tx.lines);
    assert.ok(n >= 20 && n <= 60, `${tx.id}: ${n} words`);
    const letters = lettersAfter(ru, ru.unitById[tx.after].index);
    const extra = [...new Set(tx.lines.map((l) => l.t).join(' ').toLowerCase().replace(/[^а-яё]/g, ''))].filter((ch) => !letters.has(ch));
    assert.deepEqual(extra, [], `${tx.id}: letters not taught by ${tx.after}`);
    for (const l of tx.lines) {
      assert.ok(l.st && l.st.replace(/́/g, '') === l.t, `${tx.id}: st matches t — ${l.t}`);
      assert.ok(l.en && /[֐-׿]/.test(l.he), `${tx.id}: en and he`);
    }
    assert.equal(tx.questions.length, 3, tx.id);
    for (const q of tx.questions) {
      assert.ok(q.answer >= 0 && q.answer < q.options.length && q.options.length === 3, tx.id);
      assert.ok(q.lines.every((i) => i >= 0 && i < tx.lines.length), tx.id);
    }
  }
  assert.deepEqual(checkLibrary(ru).filter((e) => /ruL00[1-6]/.test(e)), []);
});

test('look-alikes: a pair in course.look is always among the options of a reading check', () => {
  const brat = ru.items.find((i) => i.t === 'брат');
  const other = ru.items.find((i) => i.k !== 'l' && i.words === 1 && i !== brat && i.t !== 'брат' && i.t.length === 4);
  assert.ok(brat && other);
  const course = { ...ru, look: [['брат', other.t]] };
  const cs = learner('ru24');
  // read-mc shows the word and asks its meaning (reverse: false); either way the look-alike is one of the four
  for (const reverse of [false, true]) {
    for (let k = 0; k < 5; k++) {
      const choices = buildChoices(brat, { course, cs, ui: 'en', rng: Math.random, reverse });
      assert.ok(choices.some((c) => c.item === other), `the look-alike is offered (${reverse ? 'words' : 'meanings'})`);
    }
  }
});

test('stored data: the sanitizer keeps believable runs and drops the rest', () => {
  assert.equal(R.cleanReading(null), undefined);
  const clean = R.cleanReading({ runs: { ruL001: [{ ts: NOW, wpm: 70, words: 21, ms: 18000 }, { ts: 0, wpm: 70 }, { ts: NOW, wpm: 9000 }, 'x'], bad: 'x' }, ladder: { n: 2.4, ts: NOW } });
  assert.deepEqual(clean, { runs: { ruL001: [{ ts: NOW, wpm: 70, words: 21, ms: 18000 }] }, ladder: { n: 2, ts: NOW } });
});
