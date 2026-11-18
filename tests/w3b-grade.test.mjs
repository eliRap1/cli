// W3b-GRADE: what the content reviewers confirmed in the generated wordings of a conversation line and in the
// grader (round 2, wave 3) — Brazilian pra / para with its article, an item's word never swapped where it meets the
// rest of a longer clause nor into the other register, Italian elisions written out in full, the Italian double
// consonant, the "at" of a time in a scene, and a place after a capitalised word in a listed answer.
//   node --test tests/w3b-grade.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildCourse, registersOf, COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { checkTyped, checkSpoken, answerForms, nearMiss, slotIn } from '../js/grade.js';
import { slotFrames, gradeTurn } from '../js/scenes.js';
import { lineAltRegisterNotes } from '../tools/validate.mjs';

// ── Fixture courses, in the shape of data/<id>.js ─────────────────────────────────────────────────────────
const PROFILE = { listen: 0, read: 0, speak: 0, write: 0 };
const raw = (id, lang, units) => ({ id, lang, name: { en: id, he: id }, script: false, defaultProfile: PROFILE,
  units: units.map(([uid, items]) => ({ id: uid, title: { en: uid, he: uid }, pattern: { en: 'p', he: 'p' }, items })) });
// A story whose lines all come back as sentences to practise (use: true; at most five a unit).
const story = (lines) => ({ title: { en: 't', he: 't' }, questions: [],
  lines: lines.map((t, i) => ({ who: i % 2 ? 'Ana' : 'Rui', t, en: `(${t})`, he: `(${t})`, use: true })) });
// A course of one item a unit, each unit with up to five lines; → { line: its generated wordings }
function wordings(id, lang, items, groups) {
  const units = groups.map((_, k) => [`${id}${String(k + 1).padStart(2, '0')}`, k < items.length ? [items[k]] : [[`w${k}`, `palavra${k}`, `word ${k}`, `מילה ${k}`]]]);
  const stories = Object.fromEntries(groups.map((lines, k) => [units[k][0], story(lines)]));
  const course = buildCourse(raw(id, lang, units), { words: [], stories });
  return Object.fromEntries(course.transfer.map((it) => [it.t, it.alt]));
}
// The generated wordings of a real conversation line, found by its text (content changes the ids): null if gone.
const real = (c, t) => COURSES[c].transfer.find((it) => it.t === t)?.alt || null;

// ── 1. Brazilian pra / para keeps its article ────────────────────────────────────────────────────────────
test('pt spoken: pra is "para a" before a thing and "para" only where no article follows — never both; para alone is pra only before a person, a name, a verb', () => {
  const w = wordings('xp', 'pt-BR', [['oi', 'Oi!', 'Hi!', 'היי!']], [
    ['Liga pra polícia!', 'Fica pra próxima, Ana.', 'A gente vai pra praia no sábado?', 'Vire pra direita.', 'Remédio pra dor de cabeça.'],
    ['Vou pra casa.', 'Liga pra ela!', 'Vou viajar pra São Paulo.', 'Tem pra comer aqui?', 'Fica pra amanhã.'],
    ['Uma mesa pra dois.', 'Pede pra ela me ligar.', 'Pra onde você vai?', 'É pra mim?', 'Vou pras montanhas.'],
    ['Vou pro hotel agora.', 'Vou para a praia hoje.', 'Liga para mim!', 'Vou para os jogos.', 'Dá para pagar com cartão?'],
    ['O ônibus para aqui.', 'Ele para o carro.', 'Ela para a moto na esquina.', 'Isso é para você.', 'A gente vai para casa.'],
    ['Pra ser sincero, não gostei.', 'Uma mesa pra quinze pessoas.', 'Pra viagem, por favor.', 'Isso é pra si mesmo.', 'O bolo é pra quarenta pessoas.'],
    ['Fica pra sábado.', 'Fica pra março.', 'Uma mesa pra duzentas pessoas.', 'O ônibus para a cada hora.', 'Para ser sincero, gostei.'],
  ]);
  const has = (line, alt) => assert.ok(w[line]?.includes(alt), `${line} → ${alt}: ${w[line]?.join(' | ')}`);
  const not = (line, re) => assert.ok(w[line] && !w[line].some((a) => re.test(a)), `${line}: ${re} — ${w[line]?.join(' | ')}`);
  // a thing: the article, and only with it
  has('Liga pra polícia!', 'Liga para a polícia!'); not('Liga pra polícia!', /para polícia/);
  has('Fica pra próxima, Ana.', 'Fica para a próxima, Ana.'); not('Fica pra próxima, Ana.', /para próxima/);
  has('A gente vai pra praia no sábado?', 'A gente vai para a praia no sábado?'); not('A gente vai pra praia no sábado?', /para praia/);
  has('Vire pra direita.', 'Vire para a direita.'); not('Vire pra direita.', /para direita/);
  has('Remédio pra dor de cabeça.', 'Remédio para a dor de cabeça.');
  // no article: a person, a name, a verb, casa, a word of time, a number, a question word
  for (const [line, alt] of [['Vou pra casa.', 'Vou para casa.'], ['Liga pra ela!', 'Liga para ela!'], ['Vou viajar pra São Paulo.', 'Vou viajar para São Paulo.'],
    ['Tem pra comer aqui?', 'Tem para comer aqui?'], ['Fica pra amanhã.', 'Fica para amanhã.'], ['Uma mesa pra dois.', 'Uma mesa para dois.'],
    ['Pede pra ela me ligar.', 'Pede para ela me ligar.'], ['Pra onde você vai?', 'Para onde você vai?'], ['É pra mim?', 'É para mim?'],
    // (ser, which has no letters before its ending to spare; the numbers past twelve; si; "pra viagem", to take away;
    // the masculine days and the months)
    ['Pra ser sincero, não gostei.', 'Para ser sincero, não gostei.'], ['Uma mesa pra quinze pessoas.', 'Uma mesa para quinze pessoas.'],
    ['Pra viagem, por favor.', 'Para viagem, por favor.'], ['Isso é pra si mesmo.', 'Isso é para si mesmo.'],
    ['O bolo é pra quarenta pessoas.', 'O bolo é para quarenta pessoas.'], ['Fica pra sábado.', 'Fica para sábado.'],
    ['Fica pra março.', 'Fica para março.'], ['Uma mesa pra duzentas pessoas.', 'Uma mesa para duzentas pessoas.']]) {
    has(line, alt);
    not(line, /para a /);
  }
  // the plural, and the other way round
  has('Vou pras montanhas.', 'Vou para as montanhas.');
  has('Vou pro hotel agora.', 'Vou para o hotel agora.');
  has('Vou para a praia hoje.', 'Vou pra praia hoje.');
  has('Vou para os jogos.', 'Vou pros jogos.');
  has('Liga para mim!', 'Liga pra mim!');
  has('Dá para pagar com cartão?', 'Dá pra pagar com cartão?');
  has('Isso é para você.', 'Isso é pra você.');
  has('A gente vai para casa.', 'A gente vai pra casa.');
  has('Para ser sincero, gostei.', 'Pra ser sincero, gostei.');
  // para the verb (parar) is never pra
  not('O ônibus para aqui.', /\bpra\b/);
  not('Ele para o carro.', /\bpro\b/);
  not('Ela para a moto na esquina.', /\bpra\b/);
  // (nor where the a is that of "a cada": every hour)
  not('O ônibus para a cada hora.', /\bpra\b/);
});

test('pt spoken, in the course: the conversation lines keep the article of pra', () => {
  for (const it of COURSES.pt.transfer) {
    for (const a of it.alt) assert.ok(!/\b[Pp]ara (praia|polícia|próxima|direita|esquerda|farmácia|festa|escola|rodoviária|estação)\b/.test(a), `${it.id}: "${a}" (${it.t})`);
  }
  const cases = [
    ['Chama a polícia! A delegacia fica ali, na esquina.', 'Liga para a polícia! A delegacia fica ali, na esquina.', /Liga para polícia/],
    ['Fica pra próxima, Ana. Vamos ver o pôr do sol?', 'Fica para a próxima, Ana. Vamos ver o pôr do sol?', /para próxima/],
    ['Ótimo! A gente vai pra praia no sábado?', 'Ótimo! A gente vai para a praia no sábado?', /para praia/],
    ['Então liga pra ele!', 'Então liga para ele!', /para a ele/],
    ['No sábado não vai dar. Vou viajar pra São Paulo.', 'No sábado não vai dar. Vou viajar para São Paulo.', /para a São/],
  ];
  let seen = 0;
  for (const [line, good, bad] of cases) {
    const alt = real('pt', line);
    if (!alt) continue;
    seen++;
    assert.ok(alt.includes(good), `${line}: ${alt.join(' | ')}`);
    assert.ok(!alt.some((a) => bad.test(a)), `${line}: ${alt.join(' | ')}`);
  }
  assert.ok(seen >= 3, `${seen} of the reviewers' lines still in the course`);
});

// ── 2. An item's word swapped only where it fits the clause, and in the line's register ───────────────────
test('line wordings: a sentence item never swaps the word that meets the rest of a longer clause ("Quem é ela?" is never "Quem fala ela?")', () => {
  const pt = wordings('xp', 'pt-BR', [['quem_e', 'Quem é?', 'Who is it?', 'מי זה?', { alt: ['Quem fala?'] }]], [
    ['Quem é ela?', 'Alô? Quem é?', 'Quem é? Sou eu, a Ana.', 'Quem é o seu professor?'],
  ]);
  assert.ok(!pt['Quem é ela?'].some((a) => /Quem fala/.test(a)), pt['Quem é ela?'].join(' | '));
  assert.ok(!pt['Quem é o seu professor?'].some((a) => /Quem fala/.test(a)), pt['Quem é o seu professor?'].join(' | '));
  assert.ok(pt['Alô? Quem é?'].includes('Alô? Quem fala?'), 'a whole clause: the item\'s other wording');
  assert.ok(pt['Quem é? Sou eu, a Ana.'].includes('Quem fala? Sou eu, a Ana.'));
  const es = wordings('xs', 'es-ES', [['recomiendas', '¿Qué recomiendas?', 'What do you recommend?', 'מה את/ה ממליץ/ה?', { alt: ['¿Qué me recomiendas?'] }],
    ['cuanto', '¿Cuánto cuesta?', 'How much is it?', 'כמה זה עולה?', { alt: ['¿Cuánto es?'] }]], [
    ['Sí, gracias. ¿Qué recomiendas hoy?', 'Hola. ¿Qué recomiendas?'],
    ['¿Cuánto cuesta un café?', 'Perdón. ¿Cuánto cuesta?'],
  ]);
  // (a wording that keeps the word that meets the rest still fits: "recomiendas" stays where "hoy" follows)
  assert.ok(es['Sí, gracias. ¿Qué recomiendas hoy?'].includes('Sí, gracias. ¿Qué me recomiendas hoy?'));
  assert.ok(es['Hola. ¿Qué recomiendas?'].includes('Hola. ¿Qué me recomiendas?'));
  assert.ok(!es['¿Cuánto cuesta un café?'].some((a) => /Cuánto es un café/.test(a)), es['¿Cuánto cuesta un café?'].join(' | '));
  assert.ok(es['Perdón. ¿Cuánto cuesta?'].includes('Perdón. ¿Cuánto es?'));
  // the course's line the reviewers named
  const line = real('pt', 'Com a Carla? Quem é ela? Eu não conheço ela.');
  if (line) assert.ok(!line.some((a) => /Quem fala/.test(a)), line.join(' | '));
  for (const c of Object.values(COURSES)) for (const it of c.transfer) assert.ok(!it.alt.some((a) => /Quem fala ela/.test(a)), it.id);
});

test('line wordings: a word alone stands for its other spelling only — not for another ending (Excusez-moi / Excuse-moi, perdona / perdone)', () => {
  const es = wordings('xs', 'es-ES', [['oye_perdona', 'Oye, perdona.', 'Hey, sorry.', 'סליחה.', { alt: ['Perdona.', 'Perdone.'] }]], [
    ['Perdona, ¿tienes hora?', 'Perdona, Luis, no puedo.'],
  ]);
  assert.ok(!es['Perdona, ¿tienes hora?'].some((a) => /Perdone/.test(a)), es['Perdona, ¿tienes hora?'].join(' | '));
  const it = wordings('xi', 'it-IT', [['sempre_dritto', 'sempre dritto', 'straight on', 'ישר', { alt: ['dritto', 'diritto', 'sempre diritto'] }]], [
    ['A sinistra e dritto.', 'Vada sempre dritto per due minuti.'],
  ]);
  assert.ok(it['A sinistra e dritto.'].includes('A sinistra e diritto.'), 'dritto / diritto: one word, two spellings');
  assert.ok(it['Vada sempre dritto per due minuti.'].includes('Vada sempre diritto per due minuti.'), 'a phrase: a word for a word anywhere');
});

test('line wordings: never "tu" and "vous" in one breath — the fr08 pair Excusez-moi / Excuse-moi only where the line says nothing else of its register', () => {
  const fr = wordings('xf', 'fr-FR', [
    ['ou_est_le_metro', 'Excusez-moi, où est le métro ?', 'Excuse me, where is the metro?', 'סליחה, איפה המטרו?', { alt: ['Excuse-moi, où est le métro ?'] }],
    ['fatigue', 'Tu es fatigué ?', 'Are you tired?', 'את/ה עייף/ה?', { alt: ['Vous êtes fatigué ?'] }],
  ], [
    ['Excusez-moi, où est la gare ?', "Pardon, madame… Excusez-moi, c'est ma place.", 'Bonsoir, monsieur. Excusez-moi, ce serait possible de changer de chambre ?',
      "Excusez-moi ! Une bière, s'il vous plaît !", 'Excusez-moi, vous avez l\'heure ?'],
    ['Tu es fatigué ? Tu as faim ?', 'Tu es fatigué ? On rentre ?'],
  ]);
  assert.ok(fr['Excusez-moi, où est la gare ?'].includes('Excuse-moi, où est la gare ?'), 'nothing else of the register: either');
  for (const line of ["Pardon, madame… Excusez-moi, c'est ma place.", 'Bonsoir, monsieur. Excusez-moi, ce serait possible de changer de chambre ?',
    "Excusez-moi ! Une bière, s'il vous plaît !", "Excusez-moi, vous avez l'heure ?"]) {
    assert.ok(fr[line] && !fr[line].some((a) => /Excuse-moi/.test(a)), `${line}: ${fr[line]?.join(' | ')}`);
  }
  assert.ok(!fr['Tu es fatigué ? Tu as faim ?'].some((a) => /vous/i.test(a)), fr['Tu es fatigué ? Tu as faim ?'].join(' | '));
  assert.ok(fr['Tu es fatigué ? On rentre ?'].includes('Vous êtes fatigué ? On rentre ?'), 'the whole line in the other register');
  // the registers a line speaks in
  assert.deepEqual([...registersOf('fr', "Pardon, madame… Excuse-moi, c'est ma place.")].sort(), ['f', 'i']);
  assert.deepEqual([...registersOf('fr', 'Excusez-moi, où est la gare ?')], ['f']);
  assert.deepEqual([...registersOf('fr', "Dis-moi, t'as faim ?")], ['i']);
  assert.deepEqual([...registersOf('fr', 'Allons chez Marie, il y a assez de place.')], []);
  assert.deepEqual([...registersOf('es', 'Perdona, señor, ¿tienes hora?')].sort(), ['f', 'i']);
  assert.deepEqual([...registersOf('es', 'Perdone, señor, ¿tiene hora?')], ['f']);
  assert.deepEqual([...registersOf('it', 'Scusi, signora, per piazza Navona?')], ['f']);
  assert.deepEqual([...registersOf('de', 'Sie kommt morgen.')], [], 'at the start: she');
  assert.deepEqual([...registersOf('de', 'Woher kommen Sie?')], ['f']);
  assert.deepEqual([...registersOf('de', 'Woher kommst du?')], ['i']);
  // in the courses: no generated wording speaks in two registers where its line keeps one
  for (const c of Object.values(COURSES)) {
    for (const it of c.transfer) {
      const one = registersOf(c.id, it.t).size < 2;
      for (const a of it.alt) assert.ok(!one || registersOf(c.id, a).size < 2, `${it.id}: "${a}" (${it.t})`);
    }
  }
  const gare = real('fr', 'Excusez-moi, où est la gare ?');
  if (gare) assert.ok(gare.includes('Excuse-moi, où est la gare ?'));
  // the validator notes a line's own alt that mixes them
  assert.equal(lineAltRegisterNotes({ t: 'Pardon, madame.', alt: ['Excuse-moi, madame.'] }, 'fr-FR', registersOf).length, 1);
  assert.deepEqual(lineAltRegisterNotes({ t: 'Pardon, madame.', alt: ['Excusez-moi, madame.'] }, 'fr-FR', registersOf), []);
  assert.deepEqual(lineAltRegisterNotes({ t: 'Pardon.' }, 'fr-FR', registersOf), []);
});

// ── 3. Italian elisions written out in full ──────────────────────────────────────────────────────────────
const C = (c) => COURSES[c];
const typed = (c, input, target, opts = {}) => checkTyped(input, [target], { lang: C(c).lang, lexicon: C(c).lexicon, ...opts });

test('Italian elision: dov\'è / dove è, com\'è / come è, cos\'è / cosa è, anch\'io / anche io are one answer; c\'è is never "ci è"; French full forms stay wrong', () => {
  for (const [input, target] of [
    ['Saprebbe dirmi dove è la fermata?', "Saprebbe dirmi dov'è la fermata?"], ["Dov'è il bagno?", 'Dove è il bagno?'], ['Come è la camera?', "Com'è la camera?"],
    ['Cosa è questo?', "Cos'è questo?"], ['Anche io.', "Anch'io."], ['Quando è il concerto?', "Quand'è il concerto?"], ["Com'era il film?", 'Come era il film?'],
    ['Aspetto mezza ora.', "Aspetto mezz'ora."], ["Dov'eri ieri?", 'Dove eri ieri?'], ['Quanto è?', "Quant'è?"], ["Quant'è in tutto?", 'Quanto è in tutto?'],
  ]) assert.equal(typed('it', input, target).result, 'ok', `${input} for ${target}`);
  assert.equal(typed('it', 'Saprebbe dirmi dove e la fermata?', "Saprebbe dirmi dov'è la fermata?").result, 'accent', 'the accent still counts');
  // (spoken: the recogniser writes either, read aloud too; a dictation is written as it was said)
  assert.ok(checkSpoken(['saprebbe dirmi dove è la fermata'], ["Saprebbe dirmi dov'è la fermata?"], 'it-IT', C('it').lexicon).ok);
  assert.ok(checkSpoken(['dove è il bagno'], ["Dov'è il bagno?"], 'it-IT', C('it').lexicon, { pronouns: false }).ok);
  assert.equal(typed('it', 'Dove è il bagno?', "Dov'è il bagno?", { pronouns: false }).result, 'wrong', 'a dictation');
  // not where only one is Italian
  for (const [input, target] of [['Ci è un bar?', "C'è un bar?"], ['La acqua, per favore.', "L'acqua, per favore."], ['Una amica.', "Un'amica."], ['Lo amico di Marco.', "L'amico di Marco."], ['Dove sono?', "Dov'è?"]]) {
    assert.equal(typed('it', input, target).result, 'wrong', `${input} for ${target}`);
  }
  for (const [input, target] of [['Je ai faim.', "J'ai faim."], ['Le ami de Paul.', "L'ami de Paul."], ['Si il vous plaît.', "S'il vous plaît."], ['Je me appelle Paul.', "Je m'appelle Paul."]]) {
    assert.equal(typed('fr', input, target).result, 'wrong', `${input} for ${target}`);
  }
  // the course's items: each elided "dov'è" is right written out in full
  let n = 0;
  for (const it of C('it').items) {
    if (it.k === 'l' || !/(^|[^\p{L}])[Dd]ov['’]è(?!\p{L})/u.test(it.t)) continue;
    n++;
    const full = it.t.replace(/(^|[^\p{L}])([Dd])ov['’]è(?!\p{L})/gu, '$1$2ove è');
    assert.equal(typed('it', full, it.t).result, 'ok', `${it.id}: ${full}`);
  }
  assert.ok(n >= 2, `${n} items with dov'è`);
  // the course's items with Quant'è as an alternative (it06 quanto_costa, it11 quanto_fa): "Quanto è" is right too
  let q = 0;
  for (const it of C('it').items) {
    for (const a of it.alt.filter((x) => /^Quant['’]è(?!\p{L})/u.test(x))) {
      q++;
      const full = a.replace(/^Quant['’]è/u, 'Quanto è');
      assert.equal(checkTyped(full, [it.t, ...it.alt], { lang: C('it').lang, lexicon: C('it').lexicon }).result, 'ok', `${it.id}: ${full}`);
    }
  }
  assert.ok(q >= 2, `${q} alternatives with Quant'è`);
});

// ── 4. The Italian double consonant ──────────────────────────────────────────────────────────────────────
test('Italian double consonant: one for two is a sound, never a typo — cch and ggh too ("Porta gli ochiali"), whether or not another word results', () => {
  for (const [input, target] of [['Porta gli ochiali.', 'Porta gli occhiali.'], ['Il nonno è vechio.', 'Il nonno è vecchio.'], ['La machina è rossa.', 'La macchina è rossa.'],
    ['Vorei un caffè.', 'Vorrei un caffè.'], ['Ho una pala.', 'Ho una palla.'], ['Porta gli occhialli.', 'Porta gli occhiali.']]) {
    const r = typed('it', input, target);
    assert.equal(r.result, 'wrong', `${input}: ${r.result}`);
    assert.equal(r.why?.code, 'it-double', input);
  }
  // a doubled letter where no double is heard is still a finger slip
  assert.equal(typed('it', 'Grrazie mille.', 'Grazie mille.').result, 'typo');
  // the same rule as the sounds lesson: each of its pairs, either way round, is a different sound
  const double = C('it').sounds.find((s) => s.id === 'double');
  assert.ok(double && double.pairs.length >= 10);
  for (const [one, two] of double.pairs) {
    for (const [input, target] of [[one, two], [two, one]]) {
      const r = typed('it', input, target);
      assert.equal(r.result, 'wrong', `${input} for ${target}: ${r.result}`);
      assert.equal(r.why?.code, 'it-double', `${input} for ${target}`);
    }
  }
  // the course's own words with cch / ggh: one c or g less is the double-consonant sound, not a typo
  let n = 0;
  for (const it of C('it').items) {
    if (it.k === 'l') continue;
    for (const w of it.t.split(/[^\p{L}]+/u).filter((x) => /[aeiouàèéìòù](cc|gg)h[ei]/.test(x))) {
      n++;
      const one = w.replace(/(cc|gg)h/, (m) => m.slice(1));
      const r = typed('it', it.t.replace(w, one), it.t);
      assert.equal(r.result, 'wrong', `${it.id}: ${one} for ${w}`);
      assert.equal(r.why?.code, 'it-double', `${it.id}: ${one}`);
    }
  }
  assert.ok(n >= 2, `${n} words with cch / ggh`);
  // a heard answer with the slip is a near miss, compared with the answer — not an answer of the learner's own
  assert.equal(nearMiss('Porta gli ochiali', ['Porta gli occhiali.'], 'it-IT'), 'Porta gli occhiali.');
  assert.equal(nearMiss('Ho una pala', ['Ho una palla.'], 'it-IT'), 'Ho una palla.');
});

// ── 5. The "at" of a time in a scene ─────────────────────────────────────────────────────────────────────
test('scene time slot: "at" joins the article — alle otto, all\'una, a mezzogiorno; às oito, à uma, ao meio-dia — never "alle le otto"', () => {
  const frames = (c) => slotFrames(C(c), 'time');
  const it = frames('it'), pt = frames('pt'), es = frames('es');
  for (const s of ['le otto', 'alle otto', 'alle otto e mezza', "l'una", "all'una", 'mezzogiorno', 'a mezzogiorno', 'alle tredici']) assert.ok(it.includes(s), `it: ${s}`);
  assert.ok(!it.some((s) => /\balle le\b|\ba le\b|\balle l['’]|\ba l['’]|\balle mezzo/.test(s)), it.join(' | '));
  for (const s of ['às oito', 'às oito horas', 'às oito e meia', 'à uma', 'à uma hora', 'ao meio-dia']) assert.ok(pt.includes(s), `pt: ${s}`);
  // (\b is ASCII only in JS, and à is no word character: the start of a word is the start or a space)
  const ptWrong = /(^|\s)à (?!uma|meia-noite|zero)|(^|\s)às (uma|meio)|(^|\s)às quinze para/;
  for (const bad of ['à oito horas', 'às uma hora', 'às meio-dia', 'às quinze para as oito', 'Chego à oito.']) assert.ok(ptWrong.test(bad), `the guard sees ${bad}`);
  assert.ok(!pt.some((s) => ptWrong.test(s)), pt.join(' | '));
  for (const s of ['a las ocho', 'a la una', 'al mediodía']) assert.ok(es.includes(s), `es: ${s}`);
  for (const s of ['à huit heures', 'à midi']) assert.ok(frames('fr').includes(s), `fr: ${s}`);
  for (const s of ['um acht Uhr', 'um halb neun']) assert.ok(frames('de').includes(s), `de: ${s}`);
  // a scene turn that asks for a time, in the course
  const scene = (c) => ({ id: `${c}-time`, unlock: [C(c).units[0].id], turns: [{ app: ['?'], accept: [{ slot: 'time' }] }] });
  const ok = (c, said, typedIt = true) => gradeTurn(C(c), scene(c), 0, typedIt ? said : [said], { typed: typedIt }).ok;
  for (const said of ['Alle otto.', 'Alle 9.', "All'una.", 'A mezzogiorno.', 'Alle otto e mezza.', 'Le otto.']) assert.ok(ok('it', said), `it: ${said}`);
  assert.ok(ok('it', 'alle nove', false), 'heard');
  for (const said of ['Alle le otto.', 'A le otto.', "Alle l'una."]) assert.equal(ok('it', said), false, `it: ${said}`);
  for (const said of ['Às oito.', 'Às 9.', 'À uma.', 'Ao meio-dia.', 'Às oito e meia.']) assert.ok(ok('pt', said), `pt: ${said}`);
  for (const said of ['A las ocho.', 'Al mediodía.']) assert.ok(ok('es', said), `es: ${said}`);
});

// ── 6. A place after a capitalised word in a listed answer ───────────────────────────────────────────────
test('slots: a capitalised word before the place is no part of the slot — "Di Haifa." for "Di Tel Aviv.", "Aus Haifa." for "Aus Israel." — and a run all of names comes first', () => {
  assert.deepEqual(slotIn('Di Tel Aviv.'), { slot: 'Tel Aviv', head: 'Di ', tail: '.' });
  assert.deepEqual(slotIn('Sono di Israele.'), { slot: 'Israele', head: 'Sono di ', tail: '.' });
  assert.deepEqual(slotIn("Je suis d'Israël."), { slot: 'Israël', head: "Je suis d'", tail: '.' });
  // (two runs: the one all of names is the slot — Berlin, the learner's own place, not the Israel just heard)
  assert.deepEqual(slotIn('Aus Israel? Ich komme aus Berlin.'), { slot: 'Berlin', head: 'Aus Israel? Ich komme aus ', tail: '.' });
  assert.deepEqual(slotIn('A Roma, con Marco.'), { slot: 'Marco', head: 'A Roma, con ', tail: '.' });
  assert.deepEqual(slotIn('Aus Israel? Toll!'), { slot: 'Israel', head: 'Aus ', tail: '? Toll!' });
  assert.equal(slotIn('No, Soy de aquí.'), null, 'no listed name or place');
  assert.equal(slotIn('Israel Dani Cohen.'), null, 'a run that ends in a word that is no slot name');
  const slot = (c, input, answer) => checkTyped(input, answerForms([answer], C(c).lang), { lang: C(c).lang, lexicon: C(c).lexicon, anyNumber: true, slots: true }).result;
  for (const [c, input, answer] of [['it', 'Di Haifa.', 'Di Tel Aviv.'], ['it', 'Da Haifa.', 'Da Tel Aviv.'], ['it', 'Di Haifa.', 'Di Israele.'], ['it', 'No, di Haifa.', 'Di Tel Aviv.'],
    ['de', 'Aus Haifa.', 'Aus Israel.'], ['es', 'De Haifa.', 'De Israel.'], ['es', 'De Ramat Gan.', 'De Israel.'], ['pt', 'De Haifa.', 'De Israel.'], ['it', 'Sono di Haifa.', 'Sono di Israele.']]) {
    assert.equal(slot(c, input, answer), 'ok', `${c}: ${input} for ${answer}`);
  }
  assert.equal(slot('it', 'Di Tel Aviv.', 'Di Tel Aviv.'), 'ok');
  assert.equal(slot('it', 'Di casa.', 'Di Tel Aviv.'), 'wrong', 'a word of the course is no place');
  assert.equal(slot('it', 'Di Isreale.', 'Di Israele.'), 'wrong', 'a misspelt place is no place of one\'s own');
  // the course's replies that open with "Di" / "Aus" / "De"
  const said = (c, q, input) => {
    const answers = answerForms((C(c).replies[q] || []).flatMap((r) => [r.t, ...(r.alt || [])]), C(c).lang);
    return checkTyped(input, answers, { lang: C(c).lang, lexicon: C(c).lexicon, anyNumber: true, slots: true }).result;
  };
  if (C('it').replies['it02:di_dove_sei']) assert.equal(said('it', 'it02:di_dove_sei', 'Di Haifa.'), 'ok');
  if (C('de').replies['de02:woher_kommst_du']) assert.equal(said('de', 'de02:woher_kommst_du', 'Aus Haifa.'), 'ok');
  if (C('es').replies['es02:de_donde_eres']) assert.equal(said('es', 'es02:de_donde_eres', 'De Haifa.'), 'ok');
  // a reply with two places or names: the learner's own is the one all of names
  if (C('de').replies['de02:ich_komme_aus_israel']?.some((r) => r.t === 'Aus Israel? Ich komme aus Berlin.')) {
    for (const input of ['Aus Israel? Ich komme aus Haifa.', 'Aus Israel? Ich bin aus Haifa.', 'Aus Israel? Ich komme aus München.', 'Aus Israel? Ich komme aus Berlin.']) {
      assert.equal(said('de', 'de02:ich_komme_aus_israel', input), 'ok', input);
    }
  }
  if (C('it').replies['it19:dove_sei_andato']?.some((r) => r.t === 'A Roma, con Marco.')) assert.equal(said('it', 'it19:dove_sei_andato', 'A Roma, con Yoav.'), 'ok');
  // heard too
  assert.ok(checkSpoken(['di haifa'], answerForms(['Di Tel Aviv.'], 'it-IT'), 'it-IT', C('it').lexicon, { slots: true }).ok);
  assert.ok(checkSpoken(['aus israel ich komme aus haifa'], answerForms(['Aus Israel? Ich komme aus Berlin.'], 'de-DE'), 'de-DE', C('de').lexicon, { slots: true }).ok);
});
