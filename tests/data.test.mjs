// New data fields and files (ROADMAP §5.2), the validator's checks of them, and the coverage report (B4).
// node --test tests/data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { COURSES, COURSE_LIST, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { knownAfter, unknownIn, checkLibrary, checkWords, checkDrills, lemma, loadFreq, report, printReport, lettersAfter, checkWordsStrict, shownAfter, speakerNames, SENSES } from '../tools/coverage.mjs';
import { WORDS_FROM_UNITS } from '../js/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('data: every course has its library, scenes, sounds and words, and the new fields reach the built course', () => {
  for (const c of COURSE_LIST) {
    for (const f of ['library', 'scenes', 'sounds', 'words']) {
      assert.ok(Array.isArray(c[f]), `${c.id}.${f}`);
      assert.ok(fs.existsSync(path.join(ROOT, 'data', `${c.id}-${f}.js`)), `data/${c.id}-${f}.js`);
    }
    assert.ok(Array.isArray(c.repair) && Array.isArray(c.look) && c.tracks && typeof c.tracks === 'object');
    for (const u of c.units) {
      assert.ok(Array.isArray(u.cando) && Array.isArray(u.drills), `${u.id}: cando and drills are lists`);
      for (const f of ['culture', 'talk', 'reply', 'topic']) assert.ok(f in u, `${u.id}.${f}`);
    }
    for (const it of c.items) for (const f of ['g', 'hf', 'me']) assert.ok(f in it, `${it.id}.${f}`);
  }
  // a unit's extras are carried as written
  const withExtras = COURSE_LIST.flatMap((c) => c.units).find((u) => u.cando.length);
  if (withExtras) assert.ok(withExtras.cando.every((x) => x.en && x.he));
});

test('data: FORMAT.md documents every new field and file', () => {
  const doc = fs.readFileSync(path.join(ROOT, 'data', 'FORMAT.md'), 'utf8');
  for (const f of ["'r'", '`g:', '`hf:', '`me:', 'use: true', '`repair:', '`tracks:', '`look:', '`verbs:', 'cando:', 'culture:', 'talk:', 'reply:', 'drills:', 'topic:',
    '<id>-library.js', '<id>-scenes.js', '<id>-sounds.js', '<id>-words.js', 'rejoinders', '--coverage']) {
    assert.ok(doc.includes(f), `FORMAT.md mentions ${f}`);
  }
});

// A course written to a scratch folder and checked by the real validator.
function validate(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daber-validate-'));
  fs.mkdirSync(path.join(dir, 'data'));
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, 'data', name), `export default ${JSON.stringify(body, null, 1)};\n`);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'validate.mjs'), 'xx'], { cwd: dir, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return { status: r.status, out: r.stdout + r.stderr };
}
const he = 'עברית';
const items = (u) => ['a', 'b', 'c', 'd', 'e', 'f'].map((k, i) => [k, `Palabra ${k} ${i}?`, `word ${k}`, he]);
const course = (extra = {}, unitExtra = {}) => ({
  id: 'xx', name: { en: 'Test', he }, blurb: { en: 'A test.', he }, native: 'Xx', lang: 'es-ES', keys: [],
  units: [{ id: 'xx01', title: { en: 'One', he }, pattern: { en: 'p', he }, items: items(), ...unitExtra }, { id: 'xx02', title: { en: 'Two', he }, pattern: { en: 'p', he }, items: items().map(([k, t, en, h]) => [k, t.replace('Palabra', 'Otra'), en, h]) }],
  ...extra,
});
const empty = { 'xx-library.js': [], 'xx-scenes.js': [], 'xx-sounds.js': [], 'xx-words.js': [] };

test('validator: a course with every new field, well formed, passes', () => {
  const good = course({
    repair: ['xx01:a'], tracks: { travel: ['xx02', 'xx01'] }, look: [['брат', 'брать']], verbs: { ser: { present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] } },
    replies: { 'xx01:b': ['xx01:c', { t: 'Sí.', en: 'Yes.', he }] },
  }, {
    topic: 'meeting people', cando: [{ en: 'I can greet.', he }, { en: 'I can ask.', he }], culture: { en: 'A note.', he },
    talk: { en: 'Talk.', he, q: [{ en: 'q1', he }, { en: 'q2', he }, { en: 'q3', he }] },
    reply: { from: { who: 'Ana', t: '¿Hola?', en: 'Hi?', he }, task: { en: 'Answer.', he }, models: ['Hola.', { t: 'Buenas.', en: 'Hi.', he }] },
    drills: [{ id: 'd1', cue: { en: 'Change it.', he }, from: 'Palabra a', to: 'Palabra b', alt: [] }],
  });
  good.units[0].items[0][4] = { k: 'r' };
  good.units[0].items[1][4] = { g: 'm', hf: 'עברית בנקבה', me: 'city' };
  const r = validate({
    'xx.js': good, ...empty,
    'xx-stories.js': { xx01: { title: { en: 't', he }, lines: [{ who: 'Ana', t: 'Hola.', en: 'Hi.', he, use: true }], questions: [] } },
    'xx-library.js': [{ id: 'xxL001', after: 'xx01', level: 1, kind: 'dialogue', title: { en: 'T', he }, lines: [{ who: 'Ana', t: 'Palabra a.', en: 'Word.', he }],
      gloss: { palabra: { en: 'word', he } }, questions: [{ q: { en: 'q', he }, options: [{ en: 'a', he }, { en: 'b', he }, { en: 'c', he }], answer: 0, lines: [0] }] }],
    'xx-scenes.js': [{ id: 'cafe', unlock: ['xx01'], title: { en: 'Café', he }, role: { en: 'You', he },
      turns: [{ app: ['¿Qué?'], task: { en: 'Order.', he }, accept: ['xx01:a', { t: 'Un café.' }, { slot: 'number' }], next: { 0: 0 }, repair: true, model: 'Un café.' }] }],
    'xx-sounds.js': [{ id: 'r-rr', label: { en: 'r', he }, tip: { en: 't', he }, pairs: Array.from({ length: 10 }, (_, i) => [`pero${i}`, `perro${i}`]), until: 'xx02' }],
    'xx-words.js': [{ key: 'mujer', t: 'mujer', en: 'woman', he, frame: 'Es una ___ muy simpática.', rank: 120, after: 'xx01' }],
  });
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /xx: OK — 2 units, 12 items, 1 texts, 1 scenes, 1 sound contrasts, 1 lane words/);
});

test('validator: malformed new fields are reported, each with what is wrong', () => {
  const bad = course({ repair: ['xx09:zz'], tracks: { travel: ['xx01', 'xx01'] }, look: [['a']], verbs: { ser: { present: ['soy'] } } }, {
    topic: 'Meeting!', cando: [{ en: 'only one', he }], culture: { en: 'a\nb\nc\nd', he }, talk: { en: 't', he, q: [] },
    reply: { from: { t: 'x' }, task: { en: 't' }, models: [] }, drills: [{ id: 'D 1', cue: { en: 'c' }, from: 'a', to: 'a' }],
  });
  bad.units[0].items[0][4] = { k: 'x', g: 'n', hf: 'not hebrew', me: 'phone' };
  const r = validate({
    'xx.js': bad,
    'xx-stories.js': { xx01: { title: { en: 't', he }, lines: [{ t: 'Hola.', en: 'Hi.', he, use: true, nx: true }], questions: [] } },
    'xx-library.js': [{ id: 'L1', after: 'xx07', level: 9, kind: 'poem', title: { en: 'T' }, lines: [{ t: 'x', en: 'y', he: 'no' }], questions: [{ q: { en: 'q', he }, options: [], answer: 3 }] }],
    'xx-scenes.js': [{ id: 'cafe', unlock: [], title: { en: 'C', he }, role: { en: 'R', he }, turns: [{ app: [], task: { en: 't', he }, accept: ['xx01:nope', { slot: 'colour' }], next: { 5: 9 }, model: '' }] }],
    'xx-sounds.js': [{ id: 'r', label: { en: 'r', he }, tip: { en: 't', he }, pairs: [['a', 'a']], until: 'xx09' }],
    'xx-words.js': [{ key: 'Mujer', t: 'mujer', en: 'woman', he, frame: 'Es una mujer.', rank: 0, after: 'xx01' }],
  });
  assert.equal(r.status, 1);
  for (const msg of [
    'k must be l|w|s|r', 'g must be m|f', 'hf must be the Hebrew prompt', 'me must be city|job|age',
    'topic must be', 'cando must be 2–3', 'culture must be en+he, at most 3 lines', 'talk needs en+he and q: 3', 'reply.from needs', 'reply.task needs', 'reply.models must be',
    'id must be [a-z0-9_]+', 'cue needs en+he', 'from and to must be two different',
    'repair must list existing item ids', 'tracks.travel: existing unit ids, each once', 'look must be', 'verbs.ser.present: 6 forms',
    'use must be true, and never with nx',
    'id must look like xxL001', 'after must be a unit id', 'level must be 1–6', 'kind must be one of', 'title needs en+he', 'line 0: needs t, en and he', '2–4 options', 'answer must index an option',
    'unlock must list unit ids', 'app must be one or more lines', 'accept names an unknown item xx01:nope', 'slot must be', 'next maps', 'model needs one good answer',
    'pairs must be 10–20 pairs', 'until must be a unit id',
    'key must be [a-z0-9_]+', 'frame must hold one ___', 'rank must be',
  ]) assert.ok(r.out.includes(msg), `reports "${msg}"\n${r.out}`);
});

test('validator: a question of a new unit needs its replies, unless it is a repair phrase', () => {
  const late = (extra) => {
    const c = course(extra);
    c.id = 'es';
    c.units = [{ id: 'es41', title: { en: 'T', he }, pattern: { en: 'p', he }, items: items() }];
    return c;
  };
  // (the real validator, on a scratch copy named es: only the schema runs, as the course has problems)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daber-validate-'));
  fs.mkdirSync(path.join(dir, 'data'));
  const run = (c) => {
    fs.writeFileSync(path.join(dir, 'data', 'es.js'), `export default ${JSON.stringify(c)};\n`);
    return spawnSync(process.execPath, [path.join(ROOT, 'tools', 'validate.mjs'), 'es'], { cwd: dir, encoding: 'utf8' });
  };
  const out = run(late()).stderr;
  assert.match(out, /es41:a: a question in a new unit needs replies/);
  const ok = run(late({ repair: ['es41:a', 'es41:b', 'es41:c', 'es41:d', 'es41:e', 'es41:f'] })).stderr;
  assert.doesNotMatch(ok, /needs replies/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('coverage: what a learner knows at a unit, and whether a text is readable there', () => {
  const es = COURSES.es;
  const known = knownAfter(es, es.unitById.es05.index);
  assert.ok(known.has('hola') && known.has('hambre'));
  assert.ok(!known.has('aeropuerto'), 'not before its unit');
  const r = unknownIn('Hola, Marta. Tengo hambre: 3 y 5.', known, es);
  assert.equal(r.unknown.length, 0, 'names and numbers count as known');
  assert.deepEqual(unknownIn('Hola, aeropuerto.', known, es).unknown, ['aeropuerto']);
  // Italian drops a tens word's last vowel before a vowel: still a number
  const it = COURSES.it, itKnown = knownAfter(it, it.units[0].index);
  assert.deepEqual(unknownIn("Ho quarant'anni, lei vent'anni.", new Set([...itKnown, 'ho', 'anni', 'lei']), it).unknown, []);
  // the library gate: a readable text passes, one full of new words does not
  const text = (id, t) => ({ id, after: 'es05', level: 1, kind: 'message', title: { en: 't', he }, lines: [{ t, en: 'x', he }] });
  const easy = { ...es, library: [text('esL001', 'Hola, Ana. ¿Tienes tiempo? Tengo hambre y no tengo dinero.')] };
  assert.deepEqual(checkLibrary(easy), []);
  const hard = { ...es, library: [text('esL002', 'El aeropuerto internacional cierra mañana por la huelga de controladores aéreos.')] };
  assert.match(checkLibrary(hard)[0], /esL002: .*% known at es05 \(needs 95%\)/);
  // Russian: 98% for reading, and a level-1 text only with the letters taught so far
  const ru = COURSES.ru;
  const first = ru.units[0];
  const letters = lettersAfter(ru, first.index);
  assert.ok(letters.has('м') && !letters.has('ж'));
  const ruText = { id: 'ruL001', after: first.id, level: 1, kind: 'story', title: { en: 't', he }, lines: [{ t: 'Мама там. Жук тут.', en: 'x', he }] };
  const errs = checkLibrary({ ...ru, library: [ruText] });
  assert.ok(errs.some((e) => /level 1 uses letters not taught by ru01: .*ж/.test(e)), errs.join('\n'));
  assert.ok(errs.some((e) => /needs 98%/.test(e)));
  // words lane frames and drills: known words only
  assert.deepEqual(checkWords({ ...es, words: [{ key: 'w', t: 'mujer', frame: 'Tengo ___ y hambre.', after: 'es05' }] }), []);
  assert.match(checkWords({ ...es, words: [{ key: 'w', t: 'mujer', frame: 'El aeropuerto ___.', after: 'es05' }] })[0], /aeropuerto/);
  const unit = { ...es.unitById.es05, drills: [{ id: 'd', from: 'El aeropuerto cierra.', to: 'Tengo hambre.' }] };
  const d = checkDrills({ ...es, units: es.units.map((u) => (u.id === 'es05' ? unit : u)) });
  assert.match(d.errs[0], /es05 drill d: "from" words not known: .*aeropuerto, cierra/);
  assert.deepEqual(d.warns, [], 'what the drill becomes is known here');
});

test('coverage: the words lane beside the units — its words count from their unit; the units-only figures stay', () => {
  const es = COURSES.es, freq = loadFreq('es');
  const units = report({ ...es, words: [] }, { freq });
  // the most frequent form neither the units nor this fixture's other words teach, placed at es05
  const g = freq ? units.gaps[0] : 'aeropuertos';
  const lane = report({ ...es, words: [{ key: 'w', t: g, en: 'x', he: 'x', frame: 'Hola ___.', rank: 1, after: 'es05' }] }, { freq });
  for (const k of ['forms', 'lemmas', 'targetLemmas', 'top1k', 'top2k', 'text']) assert.deepEqual(lane.rows.map((r) => r[k]), units.rows.map((r) => r[k]), `${k}: the units alone, as before`);
  const at = (r, id) => r.rows.find((x) => x.unit === id);
  assert.deepEqual([at(lane, 'es04').laneWords, at(lane, 'es05').laneWords, lane.lane], [0, 1, 1]);
  assert.equal(at(lane, 'es04').laneForms, at(lane, 'es04').forms, 'nothing before its unit');
  assert.equal(at(lane, 'es05').laneForms, at(lane, 'es05').forms + 1);
  assert.ok(lane.rows.every((x) => x.laneLemmas >= x.lemmas && x.laneTargetLemmas >= x.targetLemmas));
  if (freq) {
    assert.ok(at(lane, 'es05').laneText > at(lane, 'es05').text && lane.rows.every((x) => x.laneText >= x.text && x.laneTop1k >= x.top1k));
    assert.ok(units.gaps.includes(g) && lane.gaps.includes(g) && !lane.laneGaps.includes(g), 'the missing forms: without the lane\'s');
  }
  // printed: the lane's columns and its own total line, the course's size as before
  const printed = [];
  printReport({ ...es, words: [{ key: 'w', t: g, en: 'x', he: 'x', frame: 'Hola ___.', rank: 1, after: 'es05' }] }, (l) => printed.push(l));
  assert.ok(printed.some((l) => /^with the words lane \(1 words/.test(l)) && printed.some((l) => /about \d+ lemmas in the item targets alone/.test(l)));
  const none = [];
  printReport({ ...es, words: [] }, (l) => none.push(l));
  assert.ok(!none.some((l) => /^with the words lane/.test(l)), 'no lane, no lane line');
});

test('coverage: a lane frame strictly — only words the learner has been shown, with the earliest unit it passes at', () => {
  const lang = 'es-ES';
  const item = (unit, key, t, extra = {}) => ({ id: `${unit}:${key}`, unit, t, alt: [], hom: [], k: t.split(' ').length <= 2 ? 'w' : 's', n: null, ...extra });
  const units = [
    { id: 'xx01', index: 0, pattern: { en: '[[Soy]] = I am.', he: '[[Soy]] = אני.' },
      items: [item('xx01', 'hola', 'Hola', { alt: ['Buenas'] }), item('xx01', 'soy', 'Soy Ana.', { n: { en: 'Also: [[me llamo]] Ana.', he: 'גם: [[me llamo]] Ana.' } })],
      story: { lines: [{ who: 'La señora', t: 'Hola, Ana. ¿Qué tal?' }, { who: 'Ana', t: 'Bien.' }, { who: 'Camarero', t: 'Hola.' }] }, culture: null },
    { id: 'xx02', index: 1, pattern: null, items: [item('xx02', 'hambre', 'Tengo hambre.'), item('xx02', 'cam', 'El camarero.')], story: null, culture: null },
  ];
  const W = (key, t, frame, rank, after = 'xx01') => ({ key, t, en: 'x', he: 'x', frame, rank, after });
  const words = [
    W('alt', 'ana', 'Buenas, ___.', 1),             // "buenas": only an accepted answer
    W('own', 'ana', '¿Qué tal, ___?', 2),           // only in xx01's own conversation: from xx02
    W('label', 'x', 'La ___.', 3),                   // "la": only a speaker's label — no unit
    W('role', 'x', '___, camarero.', 4),             // "Camarero" labels a speaker; the word is taught in xx02
    W('note', 'x', 'Me llamo ___.', 5),              // a note's [[snippet]]: shown
    W('name', 'x', 'Ana, ___.', 6),                  // a name
    W('casa', 'casa', 'Soy ___.', 7),
    W('after', 'grande', 'Casa ___.', 9),            // an earlier lane word at the same unit (rank 7)
    W('later', 'roja', 'Casa ___.', 8, 'xx02'),      // …or at an earlier unit, with a smaller rank
    W('before', 'nueva', 'Casa ___.', 6.5),          // …but not one the lane brings after it (a larger rank)
    W('behind', 'vieja', 'Casa ___.', 6.7, 'xx02'),  // …even placed at an earlier unit: the lane runs behind the units,
  ];                                                 // and once both are open, the smaller rank comes first
  const course = { id: 'xx', lang, units, unitById: Object.fromEntries(units.map((u) => [u.id, u])), library: [], intl: [], words };
  assert.deepEqual([...speakerNames(course, { freq: null })].sort(), ['ana'], 'the name part only: not "la", "señora", "camarero"');
  const shown = shownAfter(course, 0);
  assert.ok(shown.has('hola') && shown.has('soy') && shown.has('me') && shown.has('llamo') && !shown.has('buenas') && !shown.has('qué'));
  assert.ok(shownAfter(course, 1).has('qué'), 'the conversation of an earlier unit');
  // (judged at each word's unit: the lane open from the first unit on)
  const notes = checkWordsStrict(course, { from: 1 });
  const of = (key) => notes.find((n) => n.startsWith(`words ${key}:`));
  assert.match(of('alt'), /: buenas — passes at no unit/);
  assert.match(of('own'), /: qué, tal — passes from xx02/);
  assert.match(of('label'), /: la — passes at no unit/);
  assert.match(of('role'), /: camarero — passes from xx02/);
  assert.match(of('before'), /: casa — passes at no unit/);
  assert.match(of('behind'), /: casa — passes at no unit/);
  for (const ok of ['note', 'name', 'casa', 'after', 'later']) assert.equal(of(ok), undefined, ok);
  // No word comes before the lane opens (js/engine.js WORDS_FROM_UNITS units finished; here both of the two): a
  // frame is judged there when its own unit is earlier — xx01's conversation has been heard by then.
  const gated = checkWordsStrict(course), g = (key) => gated.find((n) => n.startsWith(`words ${key}:`));
  assert.ok(WORDS_FROM_UNITS >= units.length, 'opens with both units finished');
  assert.equal(g('own'), undefined, 'qué, tal: shown by the time the lane opens');
  assert.match(g('alt'), /not shown by xx02 \(where the lane opens; only in an accepted answer.*: buenas — passes at no unit/);
  assert.match(g('behind'), /: casa — passes at no unit/, 'both come from where the lane opens: the smaller rank first');
  assert.equal(g('later'), undefined);
  // the lenient check (an error when it fails) lets the accepted answer and the labels through, as before
  const lenient = checkWords(course).join('\n');
  assert.doesNotMatch(lenient, /buenas|\bla\b|camarero/);
});

test('coverage: a lane frame strictly — a meaning or a set phrase taught later (SENSES), not just the forms', () => {
  // (the Italian editors' own catches: each form is shown early — "mi dai", "quanto fa", "meno male", "vuole" —
  // but not in this sense, nor the phrase)
  for (const [id, list] of Object.entries(SENSES)) for (const [, unit] of list) assert.ok(COURSES[id]?.unitById[unit], `${id}: ${unit} is a unit`);
  const it = COURSES.it;
  const W = (key, t, frame, after) => ({ key, t, en: 'x', he: 'x', frame, rank: 1e6, after });
  const drafts = [
    W('x_forza', 'forza', 'Dai, ___, andiamo a casa!', 'it11'),
    W('x_mano', 'mano', 'Mi fa male la ___.', 'it11'),
    W('x_arrivare', 'arrivare', 'Quanto ci vuole per ___ alla stazione?', 'it10'),
    W('x_mano25', 'mano', 'Mi fa male la ___.', 'it25'),          // where "mi fa male" is taught
    W('x_numero', 'numero', 'Mi dai il tuo ___?', 'it11'),         // "mi dai": you give, as taught
    W('x_dimmi', 'dimmi', 'Allora, ___ tutto, dai!', 'it18'),     // "dai", come on: taught at it17
  ];
  const notes = checkWordsStrict({ ...it, words: [...it.words, ...drafts] });
  const of = (key) => notes.find((n) => n.startsWith(`words ${key}:`)) || '';
  assert.match(of('x_forza'), /"Dai" in this sense is taught at it17 — passes from it17/);
  assert.match(of('x_mano'), /"fa male" in this sense is taught at it25 — passes from it25/);
  assert.match(of('x_arrivare'), /"ci vuole" in this sense is taught at it38 — passes from it38/);
  for (const ok of ['x_mano25', 'x_numero', 'x_dimmi']) assert.doesNotMatch(of(ok), /in this sense/, ok);
});

test('coverage: lemmas are folded by ending and a few irregular forms', () => {
  assert.equal(lemma('quieres', 'es-ES'), lemma('quiere', 'es-ES'));
  assert.equal(lemma('soy', 'es-ES'), lemma('eres', 'es-ES'));
  assert.equal(lemma('bin', 'de-DE'), lemma('ist', 'de-DE'));
  assert.equal(lemma('gemacht', 'de-DE'), lemma('machen', 'de-DE'));
  assert.notEqual(lemma('casa', 'es-ES'), lemma('cosa', 'es-ES'));
});

// content-es-de measured es01–es40 and de01–de15 (vocab.py / vocab2.py, ROADMAP §1): 385 and 158 lemmas in
// item targets (simplemma), and 64.5% and 49.5% of running subtitle text in known forms. The printed report
// must come within ±10% of both, on those same units.
test('coverage: the report reproduces content-es-de\'s figures within ±10%', (t) => {
  if (!loadFreq('es') || !loadFreq('de')) return t.skip('tools/freq lists missing');
  for (const [id, last, lemmas, text] of [['es', 40, 385, 64.5], ['de', 15, 158, 49.5]]) {
    const full = COURSES[id];
    const units = full.units.filter((u) => Number(u.id.slice(2)) <= last);
    const c = { ...full, units };
    const printed = [];
    const r = printReport(c, (line) => printed.push(line));
    const est = Number(/about (\d+) lemmas in the item targets alone/.exec(printed.join('\n'))?.[1]);
    assert.equal(est, r.rows.at(-1).targetLemmas);
    assert.ok(Math.abs(est - lemmas) <= lemmas * 0.1, `${id}: ${est} lemmas printed, ${lemmas} measured`);
    const cov = r.rows.at(-1).text;
    assert.ok(Math.abs(cov - text) <= text * 0.1, `${id}: ${cov.toFixed(1)}% running-text coverage, ${text}% measured`);
    assert.equal(r.gaps.length, 300);
    assert.ok(r.rows.every((x, i) => !i || x.forms >= r.rows[i - 1].forms), 'cumulative');
  }
});
