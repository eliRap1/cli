// W3-DATA: the engine and data fixes the content writers reported (round 2, wave 3) — the gap word of a
// conversation line, the other wordings a line takes, what tools/known.mjs counts as known, the dictation of a
// checkpoint, a "no" or a greeting before an answer, and the course's international words.
//   node --test tests/w3data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildCourse, namesOf, gapWord, otherGender, clozeOf, registerOwn, COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { checkTyped, checkSpoken, answerForms, words } from '../js/grade.js';
import { dictationLine } from '../js/checkpoint.js';
import { gradeTurn, groupsOf } from '../js/scenes.js';
import { knownAfter, unknownIn, storyReport, castOf } from '../tools/known.mjs';
import { intlProblems, lineAltProblems, dictationProblems } from '../tools/validate.mjs';

// ── Fixture courses, in the shape of data/<id>.js ─────────────────────────────────────────────────────────
const PROFILE = { listen: 0, read: 0, speak: 0, write: 0 };
const raw = (id, lang, units, extra = {}) => ({ id, lang, name: { en: id, he: id }, script: false, defaultProfile: PROFILE, ...extra,
  units: units.map(([uid, items]) => ({ id: uid, title: { en: uid, he: uid }, pattern: { en: 'p', he: 'p' }, items })) });
// A story whose lines all come back as sentences to practise (use: true; at most five a unit).
const story = (lines) => ({ title: { en: 't', he: 't' }, questions: [],
  lines: lines.map((l, i) => (typeof l === 'string' ? { who: i % 2 ? 'Ana' : 'Rui', t: l } : l)).map((l) => ({ en: `(${l.t})`, he: `(${l.t})`, use: true, ...l })) });
const transferOf = (course, unit) => Object.fromEntries(course.unitById[unit].transfer.map((it) => [it.t, it]));

const DE = buildCourse(raw('xd', 'de-DE', [
  ['xd01', [
    ['hallo', 'Hallo!', 'Hello!', 'שלום!'],
    ['es_geht', 'Es geht.', 'So-so.', 'ככה ככה.', { alt: ['Geht so.'] }],
    ['weiss_nicht', 'Ich weiß nicht.', "I don't know.", 'אני לא יודע/ת.', { alt: ['Keine Ahnung.'] }],
    ['bahnhof', 'der Bahnhof', 'the station', 'תחנת הרכבת'],
    ['aus_berlin', 'Ich komme aus Berlin.', 'I come from Berlin.', 'אני מברלין.'],
    ['kommst_du', 'Kommst du aus Israel?', 'Are you from Israel?', 'את/ה מישראל?'],
    ['wie_geht_es_ihm', 'Wie geht es ihm?', 'How is he?', 'מה שלומו?'],
    ['nicht_so_gut', 'nicht so gut', 'not so well', 'לא כל כך טוב'],
  ]],
  ['xd02', [
    ['ingenieurin', 'Ich bin Ingenieurin.', "I'm an engineer. (a woman)", 'אני מהנדסת.'],
    ['wohnung', 'die Wohnung', 'the flat', 'הדירה'],
    ['wohne', 'Ich wohne in Tel Aviv.', 'I live in Tel Aviv.', 'אני גר/ה בתל אביב.'],
    ['auch', 'Ich auch.', 'Me too.', 'גם אני.'],
    ['mit', 'mit Anna', 'with Anna', 'עם אנה'],
  ]],
]), { words: [], stories: {
  xd01: story([
    { who: 'Tomer', t: 'Hallo! Kommst du aus Potsdam?', en: 'Hello! Are you from Potsdam?' },
    { who: 'Julia', t: 'Nein, aus Berlin. Und du, Tomer?', en: 'No, from Berlin. And you, Tomer?' },
    { who: 'Tomer', t: 'Es geht ihm nicht so gut.', en: "He isn't doing so well." },
    { who: 'Julia', t: 'Guten Morgen. Es geht. Und dir?', en: 'Good morning. So-so. And you?' },
    { who: 'Tomer', t: 'Ich weiß nicht, ob Anna kommt.', en: "I don't know if Anna is coming." },
  ]),
  xd02: story([
    { who: 'Frau Weber', t: 'Die Wohnung ist in der Goethestraße.', en: 'The flat is in Goethestraße.' },
    { who: 'Tomer', t: 'Echt? Du bist auch Ingenieurin?', en: "Really? You're an Ingenieurin too?" },
    { who: 'Frau Weber', t: 'Ich wohne mit Petra in Potsdam.', en: 'I live with Petra in Potsdam.' },
  ]),
} });

// ── 1. The gap word of a conversation line is never a name or a place ─────────────────────────────────────
test('gap word: never a name or a place — a capital after the first word where nouns have none; in German the speakers, the course\'s names and places', () => {
  // where nouns have no capital, a capital after the first word of a sentence is a name
  assert.equal(gapWord('Soy de Israel. ¿Y tú, Luis?', new Set(), 'es-ES'), 'Soy');
  assert.equal(gapWord('Marco abita a Roma.', new Set(['marco']), 'it-IT'), 'abita', 'a speaker that opens the line');
  assert.equal(gapWord('Giulia abita a Roma.', new Set(), 'it-IT'), 'Giulia', '(not known for a name: the longest word)');
  assert.equal(gapWord('Giulia abita a Roma.', new Set(['giulia']), 'it-IT'), 'abita');
  // German nouns have capitals too: there only the course's names count
  assert.equal(gapWord('Kommst du aus Berlin?', new Set(), 'de-DE'), 'Berlin', '(no list of names: any longest word)');
  assert.equal(gapWord('Kommst du aus Berlin?', new Set(['berlin']), 'de-DE'), 'Kommst');
  // the names of the German fixture: speakers (without their title), places, a character named in a line
  const names = namesOf(DE, Object.fromEntries(DE.units.map((u) => [u.id, u.story])));
  assert.deepEqual([...names].sort(), [...DE.names].sort(), 'what buildCourse keeps as course.names');
  for (const n of ['tomer', 'julia', 'weber', 'berlin', 'potsdam', 'goethestraße', 'petra', 'dani', 'israel']) assert.ok(names.has(n), `${n} is a name`);
  for (const w of ['frau', 'bahnhof', 'wohnung', 'ingenieurin', 'hallo', 'kommst', 'ich']) assert.ok(!names.has(w), `${w} is no name`);
  // …and so the lines' gap words: a better word, the line kept
  const de1 = transferOf(DE, 'xd01'), de2 = transferOf(DE, 'xd02');
  assert.equal(de1['Hallo! Kommst du aus Potsdam?'].c, 'Kommst');
  assert.equal(de1['Nein, aus Berlin. Und du, Tomer?'].c, 'Nein');
  assert.equal(de2['Die Wohnung ist in der Goethestraße.'].c, 'Wohnung', 'a street no item teaches');
  assert.equal(de2['Ich wohne mit Petra in Potsdam.'].c, 'wohne');
  assert.equal(de2['Echt? Du bist auch Ingenieurin?'].c, 'Ingenieurin', 'a taught noun the English line leaves in German is still a word');
});

test('gap word, in the courses: never a speaker, a known name or place, or a name of the course; never a capital after the first word but in German', () => {
  for (const c of Object.values(COURSES)) {
    // (a speaker's name: a word of a `who` that the conversations never write in lower case — not Бабушка, бабушка)
    const lines = c.units.flatMap((u) => u.story?.lines || []);
    const lower = new Set(lines.flatMap((l) => String(l.t).split(/[^\p{L}]+/u)).filter((w) => w && w === w.toLowerCase()));
    const who = new Set(lines.flatMap((l) => String(l.who || '').toLowerCase().split(/[\s.]+/)).filter((w) => w && !lower.has(w)));
    for (const it of c.transfer) {
      const gap = it.c.toLowerCase();
      assert.ok(!c.names.has(gap), `${it.id}: "${it.c}" is a name (${it.t})`);
      assert.ok(!who.has(gap) || ['frau', 'herr', 'madame', 'signora'].includes(gap), `${it.id}: "${it.c}" is a speaker`);
      if (c.lang.startsWith('de')) continue;
      // (the gap is a word of the line: not one written with a capital after the first word of its sentence)
      const mid = new RegExp(`(^|[^.!?…:¿¡]\\s)${it.c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u');
      assert.ok(!(/^\p{Lu}/u.test(it.c) && mid.test(it.t) && !it.t.startsWith(it.c)) || it.t.split(/[.!?…:]\s+/).some((s) => s.replace(/^[¿¡"«\s]+/u, '').startsWith(it.c)),
        `${it.id}: "${it.c}" is a capital after the first word (${it.t})`);
    }
  }
  // the lines the German reviewers named: Berlin and Potsdam are never blanked out
  for (const it of COURSES.de.transfer) assert.ok(!['Berlin', 'Potsdam', 'Deutschland', 'Israel'].includes(it.c), `${it.id}: ${it.c}`);
});

// ── 2. An item's other wording is swapped in only where it fits the line ─────────────────────────────────
test('other wordings: a wording swapped in only where the item\'s words are a clause of their own — never into a longer construction', () => {
  const de1 = transferOf(DE, 'xd01');
  // "Es geht." / "Geht so.": a clause of its own, either
  assert.ok(de1['Guten Morgen. Es geht. Und dir?'].alt.includes('Guten Morgen. Geht so. Und dir?'));
  // …but "Es geht ihm nicht so gut" is another construction: never "Geht so ihm nicht so gut"
  assert.ok(!de1['Es geht ihm nicht so gut.'].alt.some((a) => /Geht so/i.test(a)), de1['Es geht ihm nicht so gut.'].alt.join(' | '));
  // "Ich weiß nicht" / "Keine Ahnung": not before a clause that hangs on it
  assert.ok(!de1['Ich weiß nicht, ob Anna kommt.'].alt.some((a) => /Keine Ahnung/i.test(a)), de1['Ich weiß nicht, ob Anna kommt.'].alt.join(' | '));
  // a phrase in lower case slots into its sentence as any of its wordings does; a word for a word anywhere
  const ES = buildCourse(raw('xs', 'es-ES', [['xs01', [
    ['todo_recto', 'todo recto', 'straight on', 'ישר', { alt: ['todo derecho', 'derecho'] }],
    ['mi_madre', 'mi madre', 'my mother', 'אמא שלי', { alt: ['mi mamá'] }],
    ['me_gusta', 'Me gusta.', 'I like it.', 'אני אוהב/ת את זה.', { alt: ['Me encanta.'] }],
    ['un_cafe', 'Un café.', 'A coffee.', 'קפה אחד.', { alt: ['Café.'] }],
  ]]]), { words: [], stories: { xs01: story(['Sigue todo recto y después a la izquierda.', 'Mi madre también. Y luego no le gusta nada.', 'Me gustaría un té, gracias.',
    'Quiero un café con leche.', '¿Un café? Sí, gracias.']) } });
  const es = transferOf(ES, 'xs01');
  assert.ok(es['Sigue todo recto y después a la izquierda.'].alt.includes('Sigue todo derecho y después a la izquierda.'));
  assert.ok(es['Mi madre también. Y luego no le gusta nada.'].alt.includes('Mi mamá también. Y luego no le gusta nada.'));
  assert.deepEqual(es['Me gustaría un té, gracias.'].alt, [], '"Me gusta" is not in "Me gustaría"');
  // a wording that only drops or adds words at its edge: only where the item's words are the whole sentence
  assert.ok(!es['Quiero un café con leche.'].alt.some((a) => /Quiero café/.test(a)), es['Quiero un café con leche.'].alt.join(' | '));
  assert.ok(es['¿Un café? Sí, gracias.'].alt.includes('¿Café? Sí, gracias.'));
  // a clause hangs on the item with no comma too, as Spanish, Italian and Portuguese write it: "No sé si…" is never
  // "No lo sé si…" — while a preposition after it is no clause ("Quiero un café para llevar")
  const ES2 = buildCourse(raw('xs', 'es-ES', [['xs01', [
    ['no_se', 'No sé.', "I don't know.", 'אני לא יודע/ת.', { alt: ['No lo sé.'] }],
    ['me_gusta', 'Me gusta.', 'I like it.', 'אני אוהב/ת את זה.', { alt: ['Me encanta.'] }],
    ['quiero_cafe', 'Quiero un café.', 'I want a coffee.', 'אני רוצה קפה.', { alt: ['Me gustaría un café.'] }],
  ]]]), { words: [], stories: { xs01: story(['No sé si viene mañana.', 'No sé dónde está Luis.', 'Me gusta que vengas.', 'Quiero un café para llevar.']) } });
  const es2 = transferOf(ES2, 'xs01');
  assert.deepEqual(es2['No sé si viene mañana.'].alt, []);
  assert.deepEqual(es2['No sé dónde está Luis.'].alt, []);
  // (round 2, W3b: an item that is a sentence of its own never swaps a word where it meets the rest of a longer
  // clause — "Me gusta que vengas" keeps its "gusta" — while a wording that keeps those words still fits)
  assert.deepEqual(es2['Me gusta que vengas.'].alt, [], 'no word for a word inside a longer clause');
  assert.ok(es2['Quiero un café para llevar.'].alt.includes('Me gustaría un café para llevar.'), es2['Quiero un café para llevar.'].alt.join(' | '));
  const IT2 = buildCourse(raw('xi', 'it-IT', [['xi01', [['non_lo_so', 'Non lo so.', "I don't know.", 'אני לא יודע/ת.', { alt: ['Non so.', 'Io non lo so.'] }]]]]),
    { words: [], stories: { xi01: story(['Non so dove abita Marco.', 'Non so se viene domani.']) } });
  assert.deepEqual(transferOf(IT2, 'xi01')['Non so dove abita Marco.'].alt, []);
  assert.deepEqual(transferOf(IT2, 'xi01')['Non so se viene domani.'].alt, []);
});

// ── 3. tools/known.mjs: in German a capital is no name ───────────────────────────────────────────────────
test('known words: in German only the speakers of the course and numbers pass untaught — a place or a noun must be taught; elsewhere a capital is a name', () => {
  // German: the cast of every conversation (a character named in another's story), not Potsdam or Goethestraße
  assert.deepEqual([...castOf(DE)].sort(), ['frau', 'julia', 'tomer', 'weber']);
  const report = Object.fromEntries(storyReport(DE).map((r) => [r.unit.id, r.unknown]));
  assert.ok(report.xd01.includes('potsdam'), 'a place no item teaches');
  assert.ok(!report.xd01.includes('berlin'), 'a place an item teaches');
  assert.ok(!report.xd01.includes('tomer') && !report.xd01.includes('julia'), 'the speakers');
  assert.ok(report.xd02.includes('goethestraße') && report.xd02.includes('petra'));
  assert.ok(!report.xd02.includes('potsdam'), 'heard in the story before');
  assert.ok(!report.xd02.includes('weber') && !report.xd02.includes('tomer'));
  const known = knownAfter(DE, 1), cast = castOf(DE);
  assert.deepEqual(unknownIn(DE, 'Ich habe 3 Kinder.', known, cast).unknown, ['habe', 'kinder'], 'a number passes, a noun does not');
  assert.deepEqual(unknownIn(DE, 'Julia wohnt in Hamburg.', known, cast).unknown, ['wohnt', 'hamburg']);
  // a letter spelled out is no word to teach
  assert.deepEqual(unknownIn(DE, 'Ich komme aus B, E, R, und dann A.', known, cast).unknown, ['dann'], 'und: heard in the story before');
  // elsewhere a capital after the first word of a sentence is a name
  const ES = buildCourse(raw('xs', 'es-ES', [['xs01', [['vivo', 'Vivo en Madrid.', 'I live in Madrid.', 'אני גר/ה במדריד.']]]]), { words: [], stories: {} });
  assert.deepEqual(unknownIn(ES, 'Vivo en Potsdam.', knownAfter(ES, 0)).unknown, []);
  assert.deepEqual(unknownIn(ES, 'Potsdam, vivo en Potsdam.', knownAfter(ES, 0)).unknown, ['potsdam'], 'not the first word of a sentence');
});

// ── 4. A checkpoint's dictation is never a line with a glossed word ──────────────────────────────────────
test('checkpoint dictation: never a line with a glossed word (a word never taught); the fallback neither; none at all when every line has one', () => {
  const course = { lang: 'es-ES' };
  const L = (t) => ({ who: 'A', t });
  const src = { lines: [L('Hoy vamos a Segovia en tren.'), L('Hace mucho calor aquí hoy.'), L('Mira, el acueducto es muy bonito.'), L('Comemos en un restaurante pequeño.'), L('Por la tarde volvemos a casa.')],
    gloss: { acueducto: { en: 'aqueduct', he: 'אמת מים' }, 'restaurante pequeño': { en: 'small restaurant', he: 'מסעדה קטנה' } } };
  const at = dictationLine(course, src);
  assert.ok(at >= 0 && !/acueducto|restaurante pequeño/.test(src.lines[at].t), src.lines[at]?.t);
  assert.notEqual(at, 2, 'the middle line has the glossed word');
  // the fallback (2–12 words) skips them too
  const short = { lines: [L('El acueducto.'), L('Muy bonito.'), L('Mira el acueducto.')], gloss: { acueducto: {} } };
  assert.equal(dictationLine(course, short), 1);
  assert.equal(dictationLine(course, { lines: [L('El acueducto es alto.'), L('Mira el acueducto.')], gloss: { acueducto: {} } }), -1);
  // the validator notes a text without a line to dictate, so its writers can add one
  const lib = { lang: 'es-ES', library: [{ id: 'xsL001', ...src }, { id: 'xsL002', lines: [L('El acueducto es alto.'), L('Mira el acueducto.')], gloss: { acueducto: {} } }] };
  const notes = dictationProblems(lib, dictationLine);
  assert.equal(notes.length, 1);
  assert.match(notes[0], /xsL002/);
  // the courses' texts: no dictation of a glossed word anywhere
  for (const c of Object.values(COURSES)) {
    for (const tx of c.library) {
      const i = dictationLine(c, tx);
      if (i < 0) continue;
      const ws = ` ${words(tx.lines[i].t, c.lang)} `;
      for (const g of Object.keys(tx.gloss || {})) assert.ok(!ws.includes(` ${words(g, c.lang)} `), `${tx.id}: line ${i} has the glossed "${g}"`);
    }
  }
});

// ── 5. A "no" before an answer that is not negated ───────────────────────────────────────────────────────
const LANGS = { es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR', de: 'de-DE' };
const typed = (c, input, answer) => checkTyped(input, answerForms([answer], LANGS[c]), { lang: LANGS[c], lexicon: COURSES[c].lexicon, anyNumber: true, slots: true }).result;
const spoken = (c, input, answer) => checkSpoken([input], answerForms([answer], LANGS[c]), LANGS[c], COURSES[c].lexicon, { anyNumber: true, slots: true }).ok;

test('a "no" before an answer: never where it makes another sentence — spoken (no comma) never, typed only with the comma', () => {
  for (const [c, answer, without, withComma] of [
    ['es', 'Me gusta mucho.', 'No me gusta mucho', 'No, me gusta mucho.'],
    ['es', 'Me lo llevo.', 'No me lo llevo', 'No, me lo llevo.'],
    ['es', 'Creo que tengo fiebre.', 'No creo que tengo fiebre', 'No, creo que tengo fiebre.'],
    ['fr', "J'aime le fromage.", "Non j'aime le fromage", "Non, j'aime le fromage."],
    ['it', 'Mi piace molto.', 'No mi piace molto', 'No, mi piace molto.'],
    ['pt', 'Gosto muito.', 'Não gosto muito', 'Não, gosto muito.'],
    ['de', 'Ich habe Zeit.', 'Nein ich habe Zeit', 'Nein, ich habe Zeit.'],
  ]) {
    assert.equal(typed(c, without, answer), 'wrong', `${c} typed: ${without}`);
    assert.equal(spoken(c, without.toLowerCase(), answer), false, `${c} spoken: ${without}`);
    assert.equal(spoken(c, words(withComma, LANGS[c]), answer), false, `${c} spoken, the comma unheard: ${withComma}`);
    assert.equal(typed(c, withComma, answer), 'ok', `${c} typed: ${withComma}`);
    // the answer itself, and a yes before it, as before
    assert.equal(typed(c, answer, answer), 'ok');
  }
  for (const [c, yes, answer] of [['es', 'Sí me gusta mucho', 'Me gusta mucho.'], ['fr', "Oui j'aime le fromage", "J'aime le fromage."], ['it', 'Sì mi piace molto', 'Mi piace molto.'],
    ['pt', 'Sim gosto muito', 'Gosto muito.'], ['de', 'Ja ich habe Zeit', 'Ich habe Zeit.']]) {
    assert.equal(spoken(c, yes.toLowerCase(), answer), true, `${c}: ${yes}`);
  }
  // a no before a negated answer cannot make a new sentence: forgiven, typed or spoken
  for (const [c, input, answer] of [['es', 'No no tengo hambre', 'No tengo hambre.'], ['fr', 'Non je ne sais pas', 'Je ne sais pas.'], ['it', 'No non lo so', 'Non lo so.'],
    ['pt', 'Não não sei', 'Não sei.'], ['de', 'Nein ich habe keine Zeit', 'Ich habe keine Zeit.']]) {
    assert.equal(typed(c, input, answer), 'ok', `${c} typed: ${input}`);
    assert.equal(spoken(c, input.toLowerCase(), answer), true, `${c} spoken: ${input}`);
  }
  // a greeting or a thanks before the "no" changes nothing: the pause must follow the "no" itself
  for (const [c, input, answer] of [
    ['es', 'Hola, no me gusta mucho.', 'Me gusta mucho.'], ['es', 'Vale, no me gusta mucho.', 'Me gusta mucho.'], ['es', 'Gracias, no me lo llevo.', 'Me lo llevo.'],
    ['fr', "Bonjour, non j'aime le fromage.", "J'aime le fromage."], ['it', 'Ciao, no mi piace molto.', 'Mi piace molto.'],
    ['pt', 'Oi, não gosto muito.', 'Gosto muito.'], ['pt', 'Obrigado, não gosto muito.', 'Gosto muito.'], ['de', 'Hallo, nein ich habe Zeit.', 'Ich habe Zeit.'],
  ]) {
    assert.equal(typed(c, input, answer), 'wrong', `${c} typed: ${input}`);
    assert.equal(spoken(c, input, answer), false, `${c} heard with its commas: ${input}`);
  }
  for (const [c, input, answer] of [['es', 'Hola, no, me gusta mucho.', 'Me gusta mucho.'], ['pt', 'Oi, não, gosto muito.', 'Gosto muito.'], ['de', 'Hallo, nein, ich habe Zeit.', 'Ich habe Zeit.']]) {
    assert.equal(typed(c, input, answer), 'ok', `${c} typed: ${input}`);
  }
  assert.equal(typed('pt', 'Nao, gosto muito.', 'Gosto muito.'), 'accent', 'the "no" without its accent, with its pause');
  // …and "No, gracias" refuses what "Gracias" accepts, with the comma or not
  for (const [c, input, answer] of [['es', 'No, gracias', 'Gracias.'], ['fr', 'Non, merci', 'Merci.'], ['de', 'Nein, danke', 'Danke.']]) assert.equal(typed(c, input, answer), 'wrong', input);
});

test('a "no" before an answer in a scene: a turn\'s answer with a "no" before it is never taken by voice or without the comma', () => {
  const C = buildCourse(raw('xs', 'es-ES', [['xs01', [['me_gusta', 'Me gusta mucho.', 'I like it a lot.', 'אני מאוד אוהב/ת את זה.'], ['no_me_gusta', 'No me gusta.', "I don't like it.", 'אני לא אוהב/ת את זה.']]]]), { words: [], stories: {} });
  const scene = { id: 'xs-test', unlock: ['xs01'], turns: [{ app: ['¿Te gusta?'], accept: ['xs01:me_gusta', 'xs01:no_me_gusta'], next: [1, 1] }, { app: ['Vale.'], accept: [{ t: 'Adiós.' }] }] };
  assert.equal(gradeTurn(C, scene, 0, 'No me gusta mucho', { typed: true }).ok, false);
  assert.equal(gradeTurn(C, scene, 0, ['no me gusta mucho']).ok, false);
  assert.deepEqual([gradeTurn(C, scene, 0, 'No, me gusta mucho.', { typed: true }).group, gradeTurn(C, scene, 0, ['no me gusta']).group], [0, 1]);
  assert.equal(gradeTurn(C, scene, 0, 'Hola, no me gusta mucho.', { typed: true }).ok, false, 'a greeting before the "no"');
  assert.equal(gradeTurn(C, scene, 0, 'Hola, no, me gusta mucho.', { typed: true }).group, 0);
  const cafe = COURSES.es.scenes.find((x) => x.id === 'es-cafe');
  if (cafe) assert.equal(gradeTurn(COURSES.es, cafe, 0, 'Hola, no quiero un café.', { typed: true }).ok, false, 'es-cafe');
  // every scene of the five spoken courses, heard (one answer a turn: the probe is slow): a no before a listed answer
  // that is not negated is taken only by a group that lists an answer with that very "no" itself ("No, prefiero el
  // dinero.": the scene's own words, which a recogniser cannot tell from "No prefiero el dinero")
  const NO = { es: 'No', fr: 'Non', it: 'No', pt: 'Não', de: 'Nein' };
  const NEG = /(^|\s)(no|non|não|nein|nicht|kein\p{L}*|ne|n|pas|nunca|nada|mai|niente|nie|nichts|jamais|rien|tampoco)(?!\p{L})/u;
  let probed = 0;
  for (const id of Object.keys(NO)) {
    const c = COURSES[id];
    const own = new RegExp(`^${NO[id]}\\s*[,.!]`, 'iu');
    for (const sc of c.scenes) {
      sc.turns.forEach((tu, at) => {
        const t = (tu.accept || []).map((a) => (typeof a === 'string' ? c.byId[a]?.t : a?.t)).find((x) => x && !NEG.test(words(x, c.lang)) && !/^(sí|si|sì|oui|sim|ja)\b/iu.test(x));
        if (!t) return;
        const body = t.replace(/^[¡¿]/u, '');
        const input = `${NO[id]} ${body[0].toLowerCase()}${body.slice(1)}`;
        probed++;
        const r = gradeTurn(c, sc, at, [words(input, c.lang)]);
        if (r.ok && !r.repair) assert.ok(groupsOf(c, sc, tu)[r.group].targets.some((x) => own.test(x.replace(/^[¡¿]/u, ''))), `${sc.id} turn ${at}: "${input}" taken by group ${r.group}`);
      });
    }
  }
  assert.ok(probed > 100, `${probed} answers probed`);
});

// ── 6. A greeting or an "OK" before an answer ────────────────────────────────────────────────────────────
test('a greeting or an "OK" before an answer is forgiven like "please" — never where it is the answer or changes it', () => {
  const pol = (c, input, answer) => checkTyped(input, [answer], { lang: LANGS[c], lexicon: COURSES[c].lexicon });
  for (const [c, input, answer] of [
    ['es', 'Hola, quiero un café.', 'Quiero un café.'], ['es', 'Buenos días, quiero un café.', 'Quiero un café.'], ['es', 'Buenas tardes, una mesa para dos.', 'Una mesa para dos.'],
    ['es', 'Vale, diez euros.', 'Diez euros.'], ['es', 'De acuerdo, nos vemos mañana.', 'Nos vemos mañana.'], ['es', 'Buenas noches, ¿cuánto cuesta?', '¿Cuánto cuesta?'],
    ['de', 'Entschuldigung, wo ist der Bahnhof?', 'Wo ist der Bahnhof?'], ['de', 'Entschuldigen Sie, wo ist der Bahnhof?', 'Wo ist der Bahnhof?'],
    ['de', 'Hallo, ich möchte ein Bier.', 'Ich möchte ein Bier.'], ['de', 'Guten Tag, ich möchte ein Bier.', 'Ich möchte ein Bier.'], ['de', 'Okay, ich komme mit.', 'Ich komme mit.'], ['de', 'Ok ich komme mit', 'Ich komme mit.'],
    ['fr', 'Bonjour, je voudrais un café.', 'Je voudrais un café.'], ['fr', 'Bonsoir, une table pour deux.', 'Une table pour deux.'], ['fr', 'Salut, ça va ?', 'Ça va ?'], ["fr", "D'accord, on y va.", 'On y va.'],
    ['it', 'Buongiorno, un caffè per favore.', 'Un caffè, per favore.'], ['it', 'Buonasera, un tavolo per due.', 'Un tavolo per due.'], ['it', 'Salve, dov\'è il bagno?', "Dov'è il bagno?"],
    ['it', 'Ciao, come stai?', 'Come stai?'], ['it', 'Va bene, a domani.', 'A domani.'],
    ['pt', 'Oi, tudo bem?', 'Tudo bem?'], ['pt', 'Olá, tudo bem?', 'Tudo bem?'], ['pt', 'Bom dia, um café.', 'Um café.'], ['pt', 'Boa tarde, um café.', 'Um café.'],
    ['pt', 'Boa noite, a conta, por favor.', 'A conta, por favor.'], ['pt', 'Tá, vamos lá.', 'Vamos lá.'], ['pt', 'Beleza, vamos lá.', 'Vamos lá.'],
    ['pt', 'Beleza vamos lá', 'Vamos lá.'], ['es', 'Buenas quiero un café', 'Quiero un café.'], ['es', 'Vale quiero un café', 'Quiero un café.'],
    ['es', 'De acuerdo, con mi madre.', 'Con mi madre.'], ['es', 'De acuerdo nos vemos mañana', 'Nos vemos mañana.'],
  ]) {
    const r = pol(c, input, answer);
    assert.ok(r.result === 'ok' || r.result === 'accent', `${c}: "${input}" for "${answer}": ${r.result}`);
    assert.equal(r.note?.code, 'polite', input);
  }
  for (const [c, input, answer, why] of [
    ['es', 'Vale diez euros', 'Diez euros.', '"it costs ten euros"'], ['es', 'Vale 10 euros', 'Diez euros.', 'in digits'], ['es', 'Vale un euro', 'Un euro.', '"it costs a euro"'],
    ['es', 'Vale mucho dinero', 'Mucho dinero.', 'an amount'], ['es', 'Buenas ideas', 'Ideas.', 'an adjective'], ['pt', 'Tá muito cansado', 'Muito cansado.', '"he is very tired"'],
    ['pt', 'Tá vamos lá', 'Vamos lá.', 'tá with no pause'], ['es', 'De acuerdo con mi madre.', 'Con mi madre.', '"as my mother says"'],
    ['fr', "D'accord avec mon frère.", 'Avec mon frère.', '"in agreement with my brother"'],
    ['es', 'Hola, buenas tardes.', 'Buenas tardes.', 'the answer is a greeting'], ['es', 'Hola, hola.', 'Hola.', 'the answer itself'],
    ['es', 'Vale, de acuerdo.', 'De acuerdo.', 'the answer is an OK'], ['de', 'Hallo, guten Tag.', 'Guten Tag.', 'a greeting'], ['fr', 'Salut, bonjour.', 'Bonjour.', 'a greeting'],
    ['it', 'Ciao, buongiorno.', 'Buongiorno.', 'a greeting'], ['pt', 'Oi, bom dia.', 'Bom dia.', 'a greeting'], ['pt', 'Tá, tá bom.', 'Tá bom.', 'the answer is an OK'],
  ]) assert.equal(pol(c, input, answer).result, 'wrong', `${c}: "${input}" for "${answer}" (${why})`);
  // heard: a greeting needs no comma (it changes nothing), the words that would change the sentence are not taken
  assert.equal(checkSpoken(['hola quiero un café'], ['Quiero un café.'], 'es-ES', COURSES.es.lexicon).ok, true);
  assert.equal(checkSpoken(['vale diez euros'], ['Diez euros.'], 'es-ES', COURSES.es.lexicon).ok, false);
  for (const [said, answer, lang, ok] of [['vale quiero un café', 'Quiero un café.', 'es-ES', true], ['buenas quiero un café', 'Quiero un café.', 'es-ES', true],
    ['beleza vamos lá', 'Vamos lá.', 'pt-BR', true], ['tá vamos lá', 'Vamos lá.', 'pt-BR', false], ['vale veinte euros', 'Veinte euros.', 'es-ES', false]]) {
    assert.equal(checkSpoken([said], answerForms([answer], lang), lang, COURSES[lang.slice(0, 2)].lexicon).ok, ok, said);
  }
  assert.equal(checkSpoken(['guten tag ich möchte ein bier'], ['Ich möchte ein Bier.'], 'de-DE', COURSES.de.lexicon).ok, true);
});

// ── 7. The other wordings of a conversation line ─────────────────────────────────────────────────────────
test('line wordings: every wording of a taught item stands for the others; French without "ne"; Brazilian pra / tô; the speaker\'s gender everywhere; the line\'s own alt', () => {
  const IT = buildCourse(raw('xi', 'it-IT', [['xi01', [
    ['sempre_dritto', 'sempre dritto', 'straight ahead', 'ישר', { alt: ['dritto', 'sempre diritto', 'diritto'] }],
    ['chi_e_lei', 'Chi è lei?', 'Who is she?', 'מי היא?'],
  ]]]), { words: [], stories: { xi01: story([
    'La stazione? A sinistra e dritto.', 'Vada sempre dritto per due minuti.', { who: 'Ana', t: 'Lei chi è?', alt: ['Chi è lei?', 'Lei chi è?'] },
  ]) } });
  const it = transferOf(IT, 'xi01');
  assert.ok(it['La stazione? A sinistra e dritto.'].alt.includes('La stazione? A sinistra e diritto.'), 'an alternative of the item, not its target');
  assert.ok(it['Vada sempre dritto per due minuti.'].alt.includes('Vada sempre diritto per due minuti.'));
  assert.deepEqual(it['Lei chi è?'].alt, ['Chi è lei?'], 'the line\'s own alt, first (never the line itself)');
  assert.ok(IT.lexicon.has('lei'));

  const FR = buildCourse(raw('xf', 'fr-FR', [['xf01', [['ca_va', 'Ça va.', "It's fine.", 'בסדר.']]]]), { words: [], stories: { xf01: story([
    'Non, ça ne va pas.', "Je n'ai pas de voiture.", "Ce n'est pas loin !", "C'est n'importe quoi.", "Ne t'inquiète pas !"]) } });
  const fr = transferOf(FR, 'xf01');
  assert.ok(fr['Non, ça ne va pas.'].alt.includes('Non, ça va pas.'));
  assert.ok(fr["Je n'ai pas de voiture."].alt.includes("J'ai pas de voiture."));
  assert.ok(fr["Ce n'est pas loin !"].alt.includes("C'est pas loin !"));
  assert.ok(fr["Ne t'inquiète pas !"].alt.includes("T'inquiète pas !"));
  assert.deepEqual(fr["C'est n'importe quoi."].alt, [], 'no negation there');
  const FR2 = buildCourse(raw('xf', 'fr-FR', [['xf01', [['ca_va', 'Ça va.', "It's fine.", 'בסדר.']]]]), { words: [], stories: { xf01: story(["C'est joli, n'est-ce pas ?", "Ce n'est pas joli, n'est-ce pas ?"]) } });
  const fr2 = transferOf(FR2, 'xf01');
  assert.deepEqual(fr2["C'est joli, n'est-ce pas ?"].alt, [], 'the tag "n\'est-ce pas" keeps its n\'');
  assert.deepEqual(fr2["Ce n'est pas joli, n'est-ce pas ?"].alt, ["C'est pas joli, n'est-ce pas ?"]);
  // the gap of an item with none given: an elided word in its parts, a word whose apostrophe is its own whole
  assert.equal(clozeOf("C'est à qui ?"), 'qui');
  assert.equal(clozeOf("Dov'è l'ufficio?"), 'ufficio');
  assert.equal(clozeOf("Il y a quelqu'un ici ?"), "quelqu'un");
  assert.equal(clozeOf("Elle part aujourd'hui."), "aujourd'hui");
  const own = registerOwn(FR2, [{ key: 'q1', t: "Il y a quelqu'un ici ?", en: 'Is anyone here?' }, { key: 'q3', t: "Elle part aujourd'hui.", en: 'She leaves today.' }]);
  assert.deepEqual(own.map((it) => it.c), ["quelqu'un", "aujourd'hui"]);

  const PT = buildCourse(raw('xp', 'pt-BR', [['xp01', [
    ['cansado', 'Estou cansado.', "I'm tired. (a man)", 'אני עייף.', { g: 'm' }], ['cansada', 'Estou cansada.', "I'm tired. (a woman)", 'אני עייפה.', { g: 'f' }],
    ['bom', 'Está bom.', "It's fine.", 'זה בסדר.'],
  ]]]), { words: [], stories: { xp01: story(['Eu vou pra praia amanhã.', 'Vou para o hotel agora.', 'Tô cansado, Ana. Muito cansado.', 'Está bom, obrigado.', 'Estou bem, e você?']) } });
  const pt = transferOf(PT, 'xp01');
  assert.ok(pt['Eu vou pra praia amanhã.'].alt.includes('Eu vou para a praia amanhã.'));
  assert.ok(pt['Vou para o hotel agora.'].alt.includes('Vou pro hotel agora.'));
  assert.ok(pt['Está bom, obrigado.'].alt.includes('Tá bom, obrigado.'));
  assert.ok(pt['Estou bem, e você?'].alt.includes('Tô bem, e você?'));
  const tired = pt['Tô cansado, Ana. Muito cansado.'].alt;
  assert.ok(tired.includes('Tô cansada, Ana. Muito cansada.') && tired.includes('Estou cansado, Ana. Muito cansado.'), tired.join(' | '));
  assert.ok(!tired.some((a) => /cansada.*cansado|cansado.*cansada/.test(a)), 'every repeat in the same gender');
  // otherGender: every repeat said of the speaker, not another person's word
  assert.equal(otherGender('pt', 'Tô cansado, Ana. Muito cansado.'), 'Tô cansada, Ana. Muito cansada.');
  assert.equal(otherGender('es', 'Estoy cansado y Luis está cansado.'), 'Estoy cansada y Luis está cansado.');
  assert.equal(otherGender('pt-BR', 'Estou cansado.'), 'Estou cansada.', 'a language as well as a course id');
});

test('line wordings: a line\'s own alt is checked — each different from the line and each other, never on a line wrong on purpose', () => {
  assert.deepEqual(lineAltProblems({ t: 'Lei chi è?', alt: ['Chi è lei?'] }), []);
  assert.equal(lineAltProblems({ t: 'Lei chi è?', alt: ['Lei chi è!'] }).length, 1, 'the line itself');
  assert.equal(lineAltProblems({ t: 'Lei chi è?', alt: ['Chi è lei?', 'chi è lei'] }).length, 1, 'twice');
  assert.equal(lineAltProblems({ t: 'Lei chi è?', alt: [] }).length, 1);
  assert.equal(lineAltProblems({ t: 'Lei chi è?', alt: 'Chi è lei?' }).length, 1);
  assert.equal(lineAltProblems({ t: 'Obrigada!', nx: true, alt: ['Obrigado!'] }).length, 1);
  assert.deepEqual(lineAltProblems({ t: 'Lei chi è?' }), []);
  // the courses' data passes
  for (const c of Object.values(COURSES)) for (const u of c.units) for (const l of u.story?.lines || []) assert.deepEqual(lineAltProblems(l, u.id), []);
});

// ── 8. International words a learner knows untaught ──────────────────────────────────────────────────────
test('international words: a course\'s intl list is known from the first unit, and checked', () => {
  const units = [['xf01', [['bonjour', 'Bonjour !', 'Hello!', 'שלום!'], ['un_cafe', 'un café', 'a coffee', 'קפה']]]];
  const story1 = { xf01: story(['Bonjour ! Un café et une pizza ?', 'Un taxi ? Bonjour !']) };
  const without = buildCourse(raw('xf', 'fr-FR', units), { words: [], stories: story1 });
  const withIntl = buildCourse(raw('xf', 'fr-FR', units, { intl: ['pizza', 'taxi'] }), { words: [], stories: story1 });
  assert.deepEqual(without.intl, []);
  assert.deepEqual(withIntl.intl, ['pizza', 'taxi']);
  const unknown = (c) => storyReport(c)[0].unknown;
  assert.ok(unknown(without).includes('pizza') && unknown(without).includes('taxi'));
  assert.ok(!unknown(withIntl).includes('pizza') && !unknown(withIntl).includes('taxi'));
  assert.deepEqual(unknown(withIntl).filter((w) => w !== 'et' && w !== 'une'), []);
  // the validator: lower case, one word each, each once; a short list
  assert.deepEqual(intlProblems(['pizza', 'taxi', 'croissant', "o'k"]), [[], []]);
  for (const bad of [['Pizza'], ['pizza', 'pizza'], ['ice cream'], 'pizza', [3]]) assert.equal(intlProblems(bad)[0].length, 1, JSON.stringify(bad));
  assert.equal(intlProblems(Array.from({ length: 31 }, (_, i) => 'w' + 'abcdefghijklmnopqrstuvwxyzäöüßé'[i]))[1].length, 1, 'a note past 30 words');
  for (const c of Object.values(COURSES)) if (c.intl.length) assert.deepEqual(intlProblems(c.intl)[0], [], c.id);
});
