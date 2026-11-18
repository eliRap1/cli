// Reference search and the mistake notebook (W2-G, ROADMAP B16, B17): the accent-folded search over what was
// met (items, finished conversations, unit titles), the phrasebook by topic, the grammar list, "Practise these"
// (the engine's custom mode: only those items' cards, due or not, rated as any review), the weak-spots
// definition (missed in the last 30 days, or two lapses or more), and the notebook's groups (a Russian spelling
// rule, the Russian commas and capitals, else the unit) with each answer over the right one; a gap typed alone is
// checked for commas and capitals in its sentence. Strings in both languages, a topic name for every topic.
//   node --test tests/reference.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import * as R from '../js/search.js';
import { Session, MODES, MISS_DAYS, isWeak, weakCards, customCards, drillCount, cid, gapPunct, filledGap } from '../js/engine.js';
import { COURSES, buildCourse, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { DAY } from '../js/srs.js';
import { explainSlips, boundarySlips } from '../js/slips.js';
import { diffWords, checkTyped, gapAnswers } from '../js/grade.js';
import { tokens, courseNames } from '../js/punct.js';
import REF from '../js/strings/reference.js';
import { STRINGS, DUPLICATES } from '../js/i18n.js';

const NOW = new Date('2026-05-04T09:00:00').getTime();
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const card = (o = {}) => ({ s: 10, d: 5, due: NOW + 5 * DAY, last: NOW - 5 * DAY, reps: 4, lapses: 0, ...o });
const blank = (course) => ({ started: NOW - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {}, miss: {} });
// Meets items: intro and both cards (solid when s ≥ 21).
const meet = (cs, items, o = {}) => { for (const it of items) { cs.intro[it.id] = NOW - 20 * DAY; for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = card(o); } };

// A small course of its own (Spanish sounds, a German-like unit for umlauts), so the tests do not depend on
// content being written elsewhere.
const ZZ = buildCourse({
  id: 'zz', lang: 'es-ES', name: { en: 'Test', he: 'בדיקה' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  units: [
    { id: 'zz01', title: { en: 'Hello', he: 'שלום' }, topic: 'meeting people', pattern: { en: 'Greetings.\nSecond line.', he: 'ברכות.\nשורה שנייה.' }, items: [
      ['hola', 'Hola', 'Hello', 'שלום'],
      ['gracias', 'Gracias', 'Thank you', 'תודה'],
      ['manana', 'Hasta mañana', 'See you tomorrow', 'נתראה מחר'],
    ] },
    { id: 'zz02', title: { en: 'At the café', he: 'בבית הקפה' }, topic: 'eating out', pattern: { en: 'Ordering with [[quiero]].', he: 'להזמין עם [[quiero]].' }, items: [
      ['quiero_cafe', 'Quiero un café.', 'I want a coffee.', 'אני רוצה קפה.'],
      ['la_cuenta', 'La cuenta, por favor.', 'The bill, please.', 'את החשבון, בבקשה.'],
    ], drills: [{ id: 'dos', cue: { en: 'Two.', he: 'שניים.' }, from: 'Quiero un café.', to: 'Quiero dos cafés.' }] },
    { id: 'zz03', title: { en: 'Schön', he: 'יפה' }, pattern: { en: 'Umlauts.', he: 'אומלאוט.' }, items: [
      ['schoen', 'Das ist schön.', 'That is beautiful.', 'זה יפה.'],
    ] },
  ],
}, {
  stories: {
    zz01: { title: { en: 'Morning', he: 'בוקר' }, lines: [
      { who: 'Ana', t: 'Hola, Luis. ¿Qué tal?', en: 'Hi, Luis. How are you?', he: 'היי, לואיס. מה נשמע?' },
      { who: 'Luis', t: 'Muy bien, gracias. Hasta mañana.', en: 'Very well, thanks. See you tomorrow.', he: 'טוב מאוד, תודה. נתראה מחר.' },
    ], questions: [] },
    zz02: { title: { en: 'Coffee', he: 'קפה' }, lines: [{ who: 'Ana', t: 'Un café con leche.', en: 'A white coffee.', he: 'קפה עם חלב.' }], questions: [] },
  },
});

test('search keys: accents folded as the grader does, then every mark off; apostrophes and punctuation go', () => {
  assert.deepEqual(R.searchKeys('¿Mañana?', 'es-ES'), ['mañana', 'manana']);
  assert.deepEqual(R.searchKeys('schön', 'de-DE'), ['schoen', 'schon']);
  assert.deepEqual(R.searchKeys('ещё', 'ru-RU'), ['ещё', 'еще']);
  assert.deepEqual(R.searchKeys('приве́т', 'ru-RU'), ['привет'], 'a stress mark is not part of the word');
  assert.deepEqual(R.searchKeys("Je m'appelle", 'fr-FR'), ['je mappelle']);
  assert.deepEqual(R.searchKeys('אַבָּא', 'es-ES'), ['אַבָּא', 'אבא'], 'Hebrew points are dropped in the loose key');
  assert.deepEqual(R.searchKeys('  ', 'es'), ['']);
});

test('search: only what was met — items, finished conversations, and every unit title', () => {
  const cs = blank(ZZ);
  meet(cs, ZZ.unitById.zz01.items);
  const idx = R.buildIndex(ZZ, cs);
  assert.equal(idx.filter((e) => e.kind === 'unit').length, 3, 'every unit title');
  assert.deepEqual(idx.filter((e) => e.kind === 'item').map((e) => e.item.id), ['zz01:hola', 'zz01:gracias', 'zz01:manana']);
  assert.equal(idx.filter((e) => e.kind === 'line').length, 0, 'no conversation finished yet');
  // "Quiero" is not met: not found
  assert.equal(R.search(idx, 'quiero', { lang: 'es-ES' }).total, 0);
  cs.stories.zz01 = { ts: NOW - DAY, ok: 1, n: 1 };
  const idx2 = R.buildIndex(ZZ, cs);
  assert.equal(idx2.filter((e) => e.kind === 'line').length, 2, 'the lines of a finished conversation');
  // drills are changes to make, not phrases: never in the index, even once met
  meet(cs, ZZ.unitById.zz02.items);
  cs.intro['zz02:d:dos'] = NOW;
  assert.ok(!R.buildIndex(ZZ, cs).some((e) => e.item?.k === 'd'));
});

test('search: accent-folded, in the language and in both meanings; one letter only at a word start', () => {
  const cs = blank(ZZ);
  meet(cs, [...ZZ.unitById.zz01.items, ...ZZ.unitById.zz03.items]);
  cs.stories.zz01 = { ts: NOW - DAY, ok: 1, n: 1 };
  const idx = R.buildIndex(ZZ, cs);
  const ids = (q, lang = 'es-ES') => R.search(idx, q, { lang }).results.map((e) => e.key);
  assert.deepEqual(ids('manana'), ['i:zz01:manana', 'l:zz01:1'], 'mañana typed without its ñ');
  assert.deepEqual(ids('MAÑANA'), ['i:zz01:manana', 'l:zz01:1'], 'capitals do not matter');
  assert.deepEqual(ids('thank'), ['i:zz01:gracias', 'l:zz01:1'], 'the English meaning');
  assert.deepEqual(ids('תודה'), ['i:zz01:gracias', 'l:zz01:1'], 'the Hebrew meaning');
  assert.deepEqual(ids('schon'), ['i:zz03:schoen', 'u:zz03'], 'schön without its umlaut (the phrase before the unit called so)');
  // (a German course also takes the umlaut spelt out, as its grader does)
  const DE = buildCourse({ id: 'zd', lang: 'de-DE', name: { en: 'D', he: 'ג' }, script: false, defaultProfile: ZZ.defaultProfile,
    units: [{ id: 'zd01', title: { en: 'One', he: 'אחת' }, pattern: { en: 'p', he: 'פ' }, items: [['schoen', 'Das ist schön.', 'That is nice.', 'זה יפה.']] }] }, { stories: {}, words: [] });
  const csDe = blank(DE);
  meet(csDe, DE.items);
  for (const q of ['schoen', 'schon', 'schön']) assert.deepEqual(R.search(R.buildIndex(DE, csDe), q, { lang: 'de-DE' }).results.map((e) => e.key), ['i:zd01:schoen'], q);
  assert.ok(ids('café').includes('u:zz02'), 'a unit title, met or not');
  assert.ok(ids('cafe').includes('u:zz02'), '…accent-folded too');
  // a target word start outranks a meaning match and the middle of a word
  assert.equal(ids('hola')[0], 'i:zz01:hola');
  // one letter: word starts only ("h" is in "ahora", but only Hola, Hasta… start with it)
  const h1 = R.search(idx, 'h', { lang: 'es-ES' }).results.map((e) => e.t || e.unit?.title.en);
  assert.ok(h1.length && h1.every((x) => /(^|[^\p{L}])h/iu.test(x) || /(^|\s)h/i.test(x)), JSON.stringify(h1));
  // a limit, with the total
  const some = R.search(idx, 'manana', { lang: 'es-ES', limit: 1 });
  assert.equal(some.results.length, 1);
  assert.equal(some.total, 2);
  assert.equal(R.search(idx, '   ', { lang: 'es-ES' }).total, 0, 'an empty query finds nothing');
});

test('status: new, learning, solid — for an item and a unit', () => {
  const cs = blank(ZZ);
  const [a, b] = ZZ.unitById.zz01.items;
  assert.equal(R.statusOf(cs, a), 'new');
  meet(cs, [a], { s: 30 });
  meet(cs, [b], { s: 5 });
  assert.equal(R.statusOf(cs, a), 'solid');
  assert.equal(R.statusOf(cs, b), 'learning');
  assert.equal(R.unitStatus(cs, ZZ.unitById.zz01), 'learning');
  assert.equal(R.unitStatus(cs, ZZ.unitById.zz02), 'new');
  meet(cs, ZZ.unitById.zz03.items, { s: 40 });
  assert.equal(R.unitStatus(cs, ZZ.unitById.zz03), 'solid');
});

test('phrasebook by topic, and every pattern in Grammar', () => {
  const cs = blank(ZZ);
  meet(cs, ZZ.unitById.zz01.items.slice(0, 2));
  assert.deepEqual(R.topicsOf(ZZ).map((x) => x.topic), ['meeting people', 'eating out']);
  assert.deepEqual(R.metTopics(ZZ, cs).map((x) => x.topic), ['meeting people'], 'only topics with something met');
  assert.deepEqual(R.phrasebook(ZZ, cs).map((g) => [g.unit.id, g.items.length]), [['zz01', 2]]);
  meet(cs, ZZ.unitById.zz02.items);
  assert.deepEqual(R.phrasebook(ZZ, cs, { topic: 'eating out' }).map((g) => g.unit.id), ['zz02']);
  assert.deepEqual(R.grammarList(ZZ, cs).map((x) => [x.unit.id, x.status]), [['zz01', 'learning'], ['zz02', 'learning'], ['zz03', 'new']]);
});

test('"Practise these": the address round-trips, and the count is what the session will ask', () => {
  const cs = blank(ZZ);
  meet(cs, ZZ.unitById.zz01.items);
  const ids = ['zz01:hola', 'zz01:gracias|p', 'zz99:nothing'];
  const href = R.customHref(ids);
  assert.match(href, /^session\?mode=custom&ids=/);
  const back = new URLSearchParams(href.split('?')[1]);
  assert.equal(back.get('mode'), 'custom');
  assert.deepEqual(back.get('ids').split(','), ids, 'ids with : and | come back as they were');
  assert.equal(R.practiseCount(ZZ, cs, ids), 2, 'one item, one card; the unknown id is left out');
  assert.equal(R.practiseCount(ZZ, cs, ['zz02:quiero_cafe']), 0, 'an item never met has no card to ask');
  // the address holds the first MAX_IDS: the count is of those, never of more than the session gets
  const many = [...Array(R.MAX_IDS).keys()].map((i) => 'zz99:x' + i);
  assert.equal(R.practiseCount(ZZ, cs, [...many, 'zz01:hola']), 0, 'an item past the cap is not counted');
  assert.ok(!R.customHref([...many, 'zz01:hola']).includes('hola'), '…and not in the address');
  assert.equal(R.practiseCount(ZZ, cs, ['zz01:hola', ...many]), 1);
  // results: items and practised lines, never units
  const idx = R.buildIndex(ZZ, cs);
  assert.deepEqual(R.practiseIds(idx.filter((e) => e.kind !== 'line')), ['zz01:hola', 'zz01:gracias', 'zz01:manana']);
});

test('engine custom mode: only those items\' cards, due or not, rated as any review', () => {
  assert.ok(MODES.includes('custom'));
  const cs = blank(ZZ);
  meet(cs, [...ZZ.unitById.zz01.items, ...ZZ.unitById.zz02.items], { due: NOW + 20 * DAY });
  // something due that is not asked for: never served
  cs.cards['zz02:la_cuenta|p'].due = NOW - DAY;
  const ids = ['zz01:hola', 'zz02:quiero_cafe|c'];
  assert.deepEqual(customCards(ZZ, cs, ids, {}), ['zz01:hola|p', 'zz01:hola|c', 'zz02:quiero_cafe|c']);
  const s = new Session({ course: ZZ, cs, mode: 'custom', ids, now: NOW, rng: rngFrom(3), me: {} });
  assert.equal(s.mode, 'custom');
  const served = [];
  let step;
  for (let n = 0; n < 20 && (step = s.next({ now: NOW + n * 60000 }) || (s.extend(NOW) ? s.next({ now: NOW }) : null)); n++) {
    assert.equal(step.kind, 'ex', 'nothing new, no story, no package step');
    served.push(step.cid);
    s.answer(step, { correct: false, rating: 1 }, NOW + n * 60000);
  }
  assert.ok(served.length >= 3, served.join(' '));
  assert.ok(served.every((x) => ['zz01:hola|p', 'zz01:hola|c', 'zz02:quiero_cafe|c'].includes(x)), served.join(' '));
  // rated as any review: a miss is a lapse, the card comes back soon, and the miss is kept for the notebook
  assert.equal(cs.cards['zz01:hola|p'].lapses, 1);
  assert.ok(cs.cards['zz01:hola|p'].due < NOW + DAY);
  assert.ok(cs.miss['zz01:hola|p']);
  assert.equal(cs.cards['zz02:la_cuenta|p'].reps, 4, 'the due card that was not asked for is untouched');
  // nothing asked for (or only unknown ids): an empty session
  assert.equal(new Session({ course: ZZ, cs, mode: 'custom', ids: [], now: NOW, me: {} }).queue.length, 0);
  assert.equal(new Session({ course: ZZ, cs, mode: 'custom', ids: ['nope:x'], now: NOW, me: {} }).queue.length, 0);
});

test('engine custom mode: what does not fit the session comes in as it runs, each card once', () => {
  const cs = blank(ZZ);
  meet(cs, ZZ.items);
  const ids = ZZ.items.map((i) => i.id);
  const s = new Session({ course: ZZ, cs, mode: 'custom', ids, minutes: 0.2, pace: 5, now: NOW, rng: rngFrom(5), me: {} });
  assert.equal(s.queue.length, 1, 'a session of one step');
  const seen = new Set();
  let step, n = 0;
  while (n++ < 40 && (step = s.next({ now: NOW }) || (s.extend(NOW) ? s.next({ now: NOW }) : null))) {
    assert.ok(!seen.has(step.cid), 'each card once when answered right');
    seen.add(step.cid);
    s.answer(step, { correct: true, rating: 3 }, NOW);
  }
  // recall first: a right recall credits (or makes needless) the recognition of the same item
  assert.ok([...seen].every((x) => ids.includes(x.slice(0, -2))));
  assert.ok(ids.every((id) => seen.has(id + '|p')), 'every item was asked');
});

test('weak spots: missed in the last 30 days, or two lapses or more — not every card that ever lapsed', () => {
  assert.equal(MISS_DAYS, 30);
  const cs = blank(ZZ);
  meet(cs, ZZ.unitById.zz01.items);
  const [a, b, c] = ZZ.unitById.zz01.items;
  cs.cards[cid(a.id, 'prod')].lapses = 1; // one lapse long ago, missed 40 days ago: not weak now
  cs.miss[cid(a.id, 'prod')] = { input: 'x', ts: NOW - 40 * DAY, ex: 'produce' };
  cs.miss[cid(b.id, 'comp')] = { input: '', ts: NOW - 10 * DAY, ex: 'read-recall' }; // missed recently, no lapse (a first answer)
  cs.cards[cid(c.id, 'prod')].lapses = 2; // two lapses: weak whenever they were
  assert.equal(isWeak(cs, cid(a.id, 'prod'), undefined, NOW), false);
  assert.equal(isWeak(cs, cid(b.id, 'comp'), undefined, NOW), true);
  assert.equal(isWeak(cs, cid(c.id, 'prod'), undefined, NOW), true);
  assert.equal(isWeak(cs, cid(b.id, 'comp'), undefined, NOW + 25 * DAY), false, 'the miss ages out');
  assert.deepEqual(weakCards(ZZ, cs, NOW, {}).map((x) => x.id), [cid(c.id, 'prod'), cid(b.id, 'comp')], 'the most lapsed first');
  assert.equal(drillCount(ZZ, cs, 'weak', {}, NOW), 2);
  const s = new Session({ course: ZZ, cs, mode: 'weak', now: NOW, rng: rngFrom(2), me: {} });
  assert.deepEqual(s.queue.map((x) => x.cid).sort(), [cid(b.id, 'comp'), cid(c.id, 'prod')].sort());
  // a switched-off skill's card is not a weak spot to drill
  cs.profile = { listen: 2, read: 2, speak: 0, write: 0 };
  assert.deepEqual(weakCards(ZZ, cs, NOW, {}).map((x) => x.id), [cid(c.id, 'prod')]);
});

test('notebook: the last 30 days, newest first, by unit; a choice shows what it was taken for', () => {
  const cs = blank(ZZ);
  meet(cs, [...ZZ.unitById.zz01.items, ...ZZ.unitById.zz02.items]);
  cs.miss['zz01:gracias|p'] = { input: 'Grasias', ts: NOW - 2 * DAY, ex: 'produce' };
  cs.miss['zz01:hola|c'] = { input: 'Gracias', ts: NOW - 1 * DAY, ex: 'read-mc' };
  cs.miss['zz02:la_cuenta|p'] = { input: '', ts: NOW - 3 * DAY, ex: 'speak' };
  cs.miss['zz02:quiero_cafe|p'] = { input: 'Quiero un te.', ts: NOW - 31 * DAY, ex: 'produce' }; // too old
  cs.miss['zz09:gone|p'] = { input: 'x', ts: NOW, ex: 'produce' }; // an item that is not there
  assert.deepEqual(R.recentMisses(ZZ, cs, { now: NOW }).map((x) => x.id), ['zz01:hola|c', 'zz01:gracias|p', 'zz02:la_cuenta|p']);
  const book = R.notebook(ZZ, cs, { now: NOW, me: {} });
  assert.deepEqual(book.map((g) => [g.key, g.entries.map((e) => e.id)]), [
    ['unit:zz01', ['zz01:hola|c', 'zz01:gracias|p']],
    ['unit:zz02', ['zz02:la_cuenta|p']],
  ]);
  const [picked, typed] = book[0].entries;
  assert.equal(picked.view.kind, 'picked');
  assert.equal(picked.view.picked.id, 'zz01:gracias', 'the option taken, as an item with its meaning');
  assert.equal(typed.view.kind, 'diff');
  assert.deepEqual(typed.view.diff.target.map((w) => w.ok), [false], 'the right answer, the misspelt word marked');
  assert.ok(typed.view.diff.target[0].letters, '…letter by letter');
  assert.equal(book[1].entries[0].view.kind, 'none', 'nothing said: not remembered');
});

test('notebook: a heard question is compared with an answer that fits; own sentences and words have groups', () => {
  const course = buildCourse({
    id: 'zq', lang: 'es-ES', name: { en: 'Q', he: 'ש' }, script: false, defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
    units: [{ id: 'zq01', title: { en: 'Q', he: 'ש' }, pattern: { en: 'p', he: 'פ' }, items: [
      ['como_te_llamas', '¿Cómo te llamas?', "What's your name?", 'איך קוראים לך?'],
      ['me_llamo', 'Me llamo Dani.', 'My name is Dani.', 'קוראים לי דני.'],
    ] }],
    replies: { 'zq01:como_te_llamas': ['zq01:me_llamo'] },
  }, { stories: {}, words: [] });
  const cs = blank(course);
  meet(cs, course.items);
  cs.miss['zq01:como_te_llamas|c'] = { input: 'Me llama Dani', ts: NOW - DAY, ex: 'answer-it' };
  const [g] = R.notebook(course, cs, { now: NOW, me: {} });
  const e = g.entries[0];
  assert.equal(e.view.kind, 'diff');
  assert.equal(e.view.answer.t, 'Me llamo Dani.', 'compared with the answer, not with the question');
  // own sentences: a group of their own
  cs.ext.own = { items: [{ key: 'o1', t: 'Tengo dos gatos.', en: 'I have two cats.', ts: NOW }] };
  cs.intro['zq-own:o1'] = NOW;
  cs.cards['zq-own:o1|p'] = card();
  cs.miss['zq-own:o1|p'] = { input: 'Tengo dos gatas.', ts: NOW - 1000, ex: 'produce' };
  assert.deepEqual(R.notebook(course, cs, { now: NOW, me: {} }).map((x) => x.key), ['own', 'unit:zq01']);
});

test('notebook: a Russian misspelling is filed under the spelling rule it breaks, from its unit on', () => {
  const ru = COURSES.ru;
  const cs = blank(ru);
  // an item of the course with a misspelling the rules explain (an unstressed о written а, or е written и)
  let found = null;
  for (const it of ru.items) {
    if (it.k === 'l' || !it.st) continue;
    for (const [from, to] of [['о', 'а'], ['е', 'и']]) {
      const k = it.t.indexOf(from);
      if (k < 0) continue;
      const typed = it.t.slice(0, k) + to + it.t.slice(k + 1);
      const d = diffWords(typed, it.t, ru.lang, { strict: true });
      const stressed = new Map(String(it.st).split(/\s+/).map((w) => [w.replace(/́/g, '').toLowerCase().replace(/[^\p{L}]/gu, ''), w]));
      const rules = explainSlips(ru, d.target.filter((w) => w.typed).map((w) => ({ typed: w.typed, target: w.w, st: stressed.get(w.w.toLowerCase().replace(/[^\p{L}]/gu, '')) })), { unit: it.unit });
      if (rules.length) { found = { it, typed, rule: rules[0] }; break; }
    }
    if (found) break;
  }
  assert.ok(found, 'a misspelling with a rule');
  meet(cs, [found.it]);
  cs.miss[cid(found.it.id, 'prod')] = { input: found.typed, ts: NOW - DAY, ex: 'dictation' };
  const [g] = R.notebook(ru, cs, { now: NOW, me: {} });
  assert.equal(g.kind, 'slip');
  assert.equal(g.key, `slip:${found.rule.unit}:${found.rule.text.en}`);
  assert.equal(g.unit.id, found.rule.unit);
  assert.ok(g.rule.en && /[֐-׿]/.test(g.rule.he), 'the rule in both languages');
  // words run together (не with a verb): the boundary rule, once the item's unit has reached it
  const ne = ru.items.find((it) => /(^|\s)не [а-яё]{3,}/i.test(it.t) && ru.unitById[it.unit].index >= (ru.unitById.ru22?.index ?? 1e9));
  if (ne) {
    const joined = ne.t.replace(/(^|\s)не ([а-яё]{3,})/i, '$1не$2');
    assert.ok(boundarySlips(ru, joined, ne.t, { unit: ne.unit }).length, 'the boundary rule applies');
    const cs2 = blank(ru);
    meet(cs2, [ne]);
    cs2.miss[cid(ne.id, 'prod')] = { input: joined, ts: NOW - DAY, ex: 'produce' };
    const [g2] = R.notebook(ru, cs2, { now: NOW, me: {} });
    assert.equal(g2.kind, 'slip');
    assert.equal(g2.unit.id, 'ru22');
  }
  // a course without spelling rules files a misspelling under its unit
  const cs3 = blank(ZZ);
  meet(cs3, ZZ.unitById.zz01.items);
  cs3.miss['zz01:gracias|p'] = { input: 'Grasias', ts: NOW - DAY, ex: 'dictation' };
  assert.equal(R.notebook(ZZ, cs3, { now: NOW, me: {} })[0].kind, 'unit');
});

// Russian items for the commas and capitals check, found in the course (unit 16 on), so that the tests follow the
// content: one with a comma the check asks for, one with a name inside the sentence.
const RU = COURSES.ru;
const ruLater = RU.items.filter((it) => it.k !== 'l' && it.k !== 'd' && RU.unitById[it.unit].index >= RU.unitById[R.PUNCT_FROM].index);
const ruComma = ruLater.find((it) => {
  const k = it.t.indexOf(',');
  return k > 0 && /^\p{Lu}/u.test(it.t) && R.punctMiss(RU, it, it.t.slice(0, k) + it.t.slice(k + 1), it.t)?.issues.every((x) => x.kind !== 'capital');
});
const ruName = ruLater.find((it) => tokens(it.t).some((x, k) => k > 0 && !x.start && /^\p{Lu}/u.test(x.raw) && courseNames(RU).has(x.w) && !/^[Вв]ы|^Ваш/.test(x.raw)));

test('notebook: a Russian answer with every word right but a comma or a capital left out is filed under that rule, marked', () => {
  assert.ok(ruComma && ruName, 'items to test with');
  const cs = blank(RU);
  meet(cs, [ruComma]);
  const k = ruComma.t.indexOf(',');
  const noComma = ruComma.t.slice(0, k) + ruComma.t.slice(k + 1);
  const lower = ruComma.t[0].toLowerCase() + ruComma.t.slice(1);
  cs.miss[cid(ruComma.id, 'prod')] = { input: noComma, ts: NOW - 1000, ex: 'produce' };
  cs.miss[cid(ruComma.id, 'comp')] = { input: lower, ts: NOW - DAY, ex: 'dictation' };
  const book = R.notebook(RU, cs, { now: NOW, me: {} });
  assert.deepEqual(book.map((g) => [g.key, g.kind, g.unit.id, g.entries.length]), [['punct:comma', 'punct', R.PUNCT_FROM, 1], ['punct:capital', 'punct', R.PUNCT_FROM, 1]]);
  const [comma, capital] = book.map((g) => g.entries[0].view);
  // the reason, as the answer screen gives it, in both languages
  assert.ok(comma.punct.note.en && /פסיק/.test(comma.punct.note.he), JSON.stringify(comma.punct.note));
  assert.ok(/capital/.test(capital.punct.note.en) && /אות גדולה/.test(capital.punct.note.he), JSON.stringify(capital.punct.note));
  // the comma left out is marked in the right answer (as the screen writes it, stress marks and all), and only it
  const shown = ruComma.st || ruComma.t;
  assert.equal(comma.punct.marks.map((x) => x.t).join(''), shown);
  assert.deepEqual(comma.punct.marks.filter((x) => x.mark).map((x) => x.t), [',']);
  assert.deepEqual(capital.punct.marks.filter((x) => x.mark).map((x) => x.t), [shown[0]]);
  assert.equal(capital.punct.marks.findIndex((x) => x.mark), 0, 'the first letter');
  // a spoken answer is never held to commas: a recogniser writes none
  const cs2 = blank(RU);
  meet(cs2, [ruComma]);
  cs2.miss[cid(ruComma.id, 'prod')] = { input: noComma, ts: NOW - 1000, ex: 'speak' };
  assert.equal(R.notebook(RU, cs2, { now: NOW, me: {} })[0].kind, 'unit');
  // wrong words as well: filed as before, the comma named under the answer
  cs2.miss[cid(ruComma.id, 'prod')] = { input: noComma.replace(/[а-яё]+[.?!]?$/i, 'тест'), ts: NOW - 1000, ex: 'produce' };
  const [g] = R.notebook(RU, cs2, { now: NOW, me: {} });
  assert.equal(g.kind, 'unit');
  assert.ok(g.entries[0].view.punct?.issues.length, 'the comma is still named');
  assert.equal(g.entries[0].view.punct.marks, null, 'no marks when the words do not line up');
});

test('a gap typed alone: no capital for the first word of its sentence, but a name keeps its capital (session and notebook)', () => {
  const punct = { course: RU, unit: ruName.unit };
  // the first word in the gap, typed in lower case: right
  const first = tokens(ruName.t)[0].raw;
  const typed = first.toLowerCase();
  const filled = filledGap(ruName.t, first, typed, RU.lang);
  assert.ok(filled && filled !== typed, 'the gap is found');
  const targets = gapAnswers(ruName, first, RU.lang);
  const plain = checkTyped(typed, targets, { lang: RU.lang, lexicon: RU.lexicon, typos: false });
  assert.notEqual(plain.result, 'wrong');
  assert.equal(checkTyped(typed, targets, { lang: RU.lang, lexicon: RU.lexicon, typos: false, punct }).result, 'wrong', 'checked alone, it would be wrong');
  assert.equal(gapPunct(plain, ruName.t, filled, punct), plain, 'in its sentence it is right');
  // a name in the gap, typed in lower case: wrong, and the reason is the name
  const name = tokens(ruName.t).find((x, k) => k > 0 && !x.start && /^\p{Lu}/u.test(x.raw) && courseNames(RU).has(x.w)).raw;
  const low = name.toLowerCase();
  const plain2 = checkTyped(low, gapAnswers(ruName, name, RU.lang), { lang: RU.lang, lexicon: RU.lexicon, typos: false });
  const r = gapPunct(plain2, ruName.t, filledGap(ruName.t, name, low, RU.lang), punct);
  assert.equal(r.result, 'wrong');
  assert.ok(/name/.test(r.why.en) && /שם/.test(r.why.he), JSON.stringify(r.why));
  assert.equal(r.best, plain2.best, 'best stays the gap');
  // the notebook alike: the first word's capital is no miss of the gap; the name's is
  const cs = blank(RU);
  meet(cs, [ruName]);
  cs.miss[cid(ruName.id, 'prod')] = { input: typed, ts: NOW - 1000, ex: 'cloze', gap: first };
  cs.miss[cid(ruName.id, 'comp')] = { input: low, ts: NOW - DAY, ex: 'cloze', gap: name };
  const book = R.notebook(RU, cs, { now: NOW, me: {} });
  const byId = Object.fromEntries(book.flatMap((g) => g.entries.map((e) => [e.id, [g.key, e.view.punct]])));
  assert.equal(byId[cid(ruName.id, 'prod')][1], null, 'the first word: nothing left out');
  assert.equal(byId[cid(ruName.id, 'comp')][0], 'punct:capital');
  assert.deepEqual(byId[cid(ruName.id, 'comp')][1].marks.filter((x) => x.mark).map((x) => x.t), [name[0]]);
  // other courses, and the session's plain verdict when nothing is left out, pass through
  assert.equal(gapPunct(plain, ruName.t, filled, null), plain);
  assert.equal(gapPunct({ result: 'wrong' }, ruName.t, filled, punct).result, 'wrong');
});

test('strings: every reference and notebook string in both languages, none taken from another screen', () => {
  for (const [k, row] of Object.entries(REF)) {
    assert.ok(Array.isArray(row) && row.length === 2 && row[0].trim(), `${k}: English`);
    assert.ok(/[֐-׿]/.test(row[1]), `${k}: Hebrew`);
    assert.deepEqual(STRINGS[k], row, `${k} is served by t()`);
  }
  assert.ok(!DUPLICATES.some((d) => d.startsWith('reference:')), DUPLICATES.join(' '));
  // the topic names: rfT_ + the tag with its spaces as _ — one for every topic of every course, so that a chip
  // never falls back to the tag written in English in the Hebrew interface
  assert.equal(STRINGS.rfT_eating_out[1], 'לאכול בחוץ');
  for (const c of Object.values(COURSES)) {
    for (const { topic } of R.topicsOf(c)) {
      const row = STRINGS[R.topicKey(topic)];
      assert.ok(row && row[0].trim() && /[֐-׿]/.test(row[1]), `${c.id}: no name for the topic "${topic}" (${R.topicKey(topic)} in js/strings/reference.js)`);
    }
  }
  // every key is used: by name in the code, or as a topic name
  const code = ['js/search.js', 'js/views/reference.js', 'js/views/mistakes.js', 'js/views/session.js', 'js/views/course.js'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  for (const k of Object.keys(REF)) if (!k.startsWith('rfT_')) assert.ok(code.includes(`'${k}'`), `${k} is not used`);
  assert.equal(REF.mkDaysAgo2[1], 'לפני יומיים');
});

test('the hooks of other packages are in the session and the Talk tab', () => {
  const session = fs.readFileSync('js/views/session.js', 'utf8');
  // (typed() grades with gradeTyped, review round 2 PKG-4)
  assert.match(session, /gradeTyped\(\{\s*course, item: step\.item, ex: step\.ex, input: input\.value, listed,/);
  assert.match(session, /const punct = course\.script \? \{ course, unit: item\.unit \} : null/, 'the commas and capitals check in typed answers');
  assert.match(session, /checkTyped\(input, targets, \{ \.\.\.opts, punct \}\)/);
  assert.match(session, /gapPunct\(checkTyped\(input, targets, opts\), item\.t, filled, punct\)/, 'a gap typed alone, in its sentence');
  assert.match(session, /boundarySlips\(course, input, item\.t, \{ unit: item\.unit, hyphens: false \}\)/, 'words run together or apart');
  const talk = fs.readFileSync('js/views/talk.js', 'utf8');
  assert.match(talk, /sayCard\(course, cs\),\s*kitCard\(course\),\s*aiCard\(\)/, 'the kit card between "Say it your way" and the tutor');
  assert.match(talk, /go\(reads \? 'reading' : 'listen'\)/);
  const courseView = fs.readFileSync('js/views/course.js', 'utf8');
  assert.match(courseView, /course\.script \? readingLink\(course\)/);
});
