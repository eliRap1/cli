// Review round 3, package A: the grading of scene answers.
// node --test tests/r3-grade.test.mjs
//   1. a name is never a place said with its "from": "Je suis d'Israël." on a name turn (and es "Soy de Israel", it "Sono
//      di Tel Aviv", pt "Sou de Israel", de "Ich bin aus Israel", a place of one's own after its "from") — while every
//      name answer, with the learner's own name in it, still passes, and a name with where one is from after it still
//      does ("Bonjour madame, je suis Noa, une amie de Léa. Je suis d'Israël.");
//   2. French elision: "Je suis de Israël." is a near miss (not right, not plainly wrong): shown written right, with why;
//      the learner's own place takes d' before a vowel, de before a consonant, either before an h;
//   3. the answer shown written right after a slip in a number answer is the learner's own sentence, numbers as given —
//      never the masked form with '#' — and "et" is never a number outside one ("vingt et un" is one);
//   4. a one-letter slip in a word of the course that is no finger slip ("fromaje") is a near miss, the word shown right;
//   5. a closing that names a time of day joins an answer only at the scene's time of day: no "Boa noite" in pt-rua's
//      morning.
// Review fixes: a place that is also a given name (Eilat, Netanya, Haifa, Roma) is a name when said without its "from";
// the answer shown written right keeps its own "?" or "!" (never "¿Cuánto cuesta.", and a Spanish ¿ is never left
// open); a joined answer keeps a mark that stands alone ("Merci beaucoup ! Bonne journée !"), and the comma the
// learner went on with after its first part.
import test from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, loadAll } from '../js/courses.js';
await loadAll();
import * as S from '../js/scenes.js';
import { checkTyped, words, maskNumbers, withNumbersOf, NEAR_MISS, answerForms } from '../js/grade.js';

const C = COURSES;
const typed = (c, id, at, x) => S.gradeTurn(C[c], S.sceneById(C[c], id), at, x, { typed: true });
// (heard: as a recogniser writes it — lower case, no punctuation, an apostrophe kept)
const heard = (c, id, at, x) => S.gradeTurn(C[c], S.sceneById(C[c], id), at, [String(x).toLowerCase().replace(/[!?.,…¡¿]/g, '').replace(/\s+/g, ' ').trim()]);
const nameTurns = (c) => S.scenesOf(C[c]).flatMap((sc) => sc.turns.map((tu, at) => [sc, at, tu]).filter(([, , tu]) => (tu.accept || []).some((a) => a && a.slot === 'name')));
const turnOf = (c, id, pred) => S.sceneById(C[c], id).turns.findIndex(pred);

// ── 1. A place phrase is no name ─────────────────────────────────────────────
const PLACE_PHRASES = {
  // (a place that is also a given name — Eilat, Netanya, Haifa, Roma, Paris — only with its "from": alone it is a name)
  fr: ["Je suis d'Israël.", "D'Israël.", "Je m'appelle d'Israël.", "Je suis d'Eilat.", "D'Ashkelon.", 'Je suis de Tel Aviv.', 'Je viens de Haïfa.', 'De Haïfa.', 'Tel Aviv.',
    'Je suis de Netanya.', 'De Paris.', 'Je viens de Beer Sheva.'],
  es: ['Soy de Israel.', 'De Israel.', 'Soy de Tel Aviv.', 'Me llamo de Israel.', 'Soy de Haifa.', 'De Haifa.', 'Tel Aviv.', 'Soy de Eilat.', 'Soy de Roma.', 'Madrid.'],
  it: ['Sono di Tel Aviv.', 'Sono di Israele.', 'Di Tel Aviv.', 'Vengo da Israele.', 'Di Haifa.', "Sono d'Israele.", 'Tel Aviv.', "Sono d'Eilat.", 'Sono di Roma.'],
  pt: ['Sou de Israel.', 'De Israel.', 'Sou de Tel Aviv.', 'De Haifa.', 'Sou de Haifa.', 'Tel Aviv.', 'Sou de Eilat.', 'De Netanya.'],
  de: ['Ich bin aus Israel.', 'Aus Israel.', 'Ich komme aus Tel Aviv.', 'Ich bin aus Haifa.', 'Aus Haifa.', 'Tel Aviv.', 'Ich komme aus Rom.', 'Aus Netanya.'],
};
test('R3-A 1: no name turn of any course takes a place said with its "from" (typed or heard)', () => {
  let turns = 0;
  for (const [c, list] of Object.entries(PLACE_PHRASES)) {
    for (const [sc, at] of nameTurns(c)) {
      turns++;
      for (const x of list) {
        assert.equal(typed(c, sc.id, at, x).ok, false, `${sc.id} T${at} typed ${x}`);
        assert.equal(heard(c, sc.id, at, x).ok, false, `${sc.id} T${at} heard ${x}`);
      }
    }
  }
  assert.ok(turns >= 15, `name turns checked: ${turns}`);
});

test('R3-A 1: every name turn still takes its model answer with the learner\'s own name in it', () => {
  for (const c of Object.keys(PLACE_PHRASES)) {
    for (const [sc, at, tu] of nameTurns(c)) {
      // (also the places that are given names too: a learner may be called Eilat, Netanya, Haifa, Roma or Rom)
      for (const n of ['Noa', 'Yoav', 'Noa Cohen', 'Tal', 'Shira', 'Avi', 'Aviv', 'Israel', 'Eilat', 'Netanya', 'Haifa', 'Haïfa', 'Roma', 'Rom', 'Paris']) {
        const x = tu.model.replace(/Dani/g, n);
        assert.equal(typed(c, sc.id, at, x).ok, true, `${sc.id} T${at} typed ${x}`);
        assert.equal(heard(c, sc.id, at, x).ok, true, `${sc.id} T${at} heard ${x}`);
      }
      // (typed, a name with an apostrophe: Re'ut)
      assert.equal(typed(c, sc.id, at, tu.model.replace(/Dani/g, "Re'ut")).ok, true, `${sc.id} T${at} Re'ut`);
    }
  }
});

test('R3-A 1: an item answer with the stand-in name takes no place phrase either (the session\'s items)', () => {
  const fr = C.fr;
  const fake = { id: 'x', unlock: ['fr02'], turns: [{ app: ['x'], task: { en: 'Say your name.', he: 'x' }, accept: ['fr02:je_suis'], model: 'Je suis Dani.' }] };
  assert.equal(S.gradeTurn(fr, fake, 0, "Je suis d'Israël.", { typed: true }).ok, false);
  const bare = { id: 'y', unlock: ['fr02'], turns: [{ app: ['x'], task: { en: 'Say your name.', he: 'x' }, accept: [{ slot: 'name' }], model: 'Je suis Dani.' }] };
  assert.equal(S.gradeTurn(fr, bare, 0, "Je suis d'Israël.", { typed: true }).ok, false);
  assert.equal(S.gradeTurn(fr, bare, 0, 'Je suis Noa.', { typed: true }).ok, true);
  assert.equal(checkTyped("Je m'appelle d'Israël.", ["Je m'appelle Dani."], { lang: fr.lang, lexicon: fr.lexicon }).result, 'wrong');
  assert.equal(checkTyped('Me llamo Noa.', ['Me llamo Dani.'], { lang: C.es.lang, lexicon: C.es.lexicon }).result, 'ok');
});

test('R3-A 1: a name and where one is from, with more in between, still passes — on the branch that says both', () => {
  const at = 0;
  for (const x of ["Bonjour madame, je suis Dani, un ami de Léa. Je suis d'Israël.", 'Bonjour madame, je suis Noa, une amie de Léa. Je suis de Haïfa.', "Je suis Noa, une amie de Léa. Je viens d'Israël."]) {
    const r = typed('fr', 'fr-famille', at, x);
    assert.equal(r.ok, true, x);
    // (the group whose answers say name and place at once: she goes straight on, without asking where you are from)
    assert.equal(r.group, 3, x);
  }
  // …but a place alone, or two places, is still no answer to "say your name"
  for (const x of ["Je suis d'Israël. Je suis d'Israël.", 'Je suis de Tel Aviv.', 'de Tel Aviv.']) assert.equal(typed('fr', 'fr-famille', at, x).ok, false, x);
});

// ── 2. French elision ────────────────────────────────────────────────────────
test('R3-A 2: "Je suis de Israël." is a near miss, shown written right, with why in English and Hebrew', () => {
  const at = turnOf('fr', 'fr-famille', (tu) => (tu.accept || []).some((a) => a && a.slot === 'place'));
  for (const [x, best] of [['Je suis de Israël.', "Je suis d'Israël."], ['Je viens de Israël.', "Je viens d'Israël."], ['De Israël.', "D'Israël."], ['Je suis de Eilat.', "Je suis d'Eilat."]]) {
    for (const r of [typed('fr', 'fr-famille', at, x), heard('fr', 'fr-famille', at, x)]) {
      assert.equal(r.ok, false, x);
      assert.equal(r.near, true, x);
      assert.equal(r.best, best, x);
      assert.equal(r.why.code, 'elision');
      assert.ok(NEAR_MISS.has(r.why.code));
      assert.match(r.why.en, /drops its vowel/);
      assert.match(r.why.he, /[֐-׿]/);
      assert.ok(r.why.en.includes(`[[${best.match(/d'\S+?(?=[.!?]|$)/i)[0]}]]`), r.why.en);
    }
  }
  // the learner's own place written right: d' before a vowel (and never "d'D'Eilat"), de before a consonant, either before an h
  for (const x of ["Je suis d'Israël.", "Je suis d'Eilat.", 'Je suis de Haïfa.', "Je suis d'Haïfa.", 'Je suis de Berlin.', 'Je viens de Tel Aviv.']) {
    const r = typed('fr', 'fr-famille', at, x);
    assert.equal(r.ok, true, x);
    assert.ok(!/d'D'|D'D'/i.test(r.best || ''), r.best);
    assert.equal(heard('fr', 'fr-famille', at, x).ok, true, x);
  }
  // …and the other way round: d' before a consonant is a near miss too
  const r = typed('fr', 'fr-famille', at, "Je suis d'Berlin.");
  assert.equal(r.ok, false);
  assert.equal(r.near, true);
  assert.equal(r.best, 'Je suis de Berlin.');
  assert.match(r.why.en, /keeps its vowel before a consonant/);
  // a name after "de" elides as a place does: "Au nom d'Aviv." (and "A nombre de Aviv." in Spanish, which has none)
  const res = turnOf('fr', 'fr-restaurant', (tu) => (tu.accept || []).some((a) => a && a.slot === 'name'));
  for (const x of ['Au nom de Noa.', "Au nom d'Aviv.", "Au nom d'Israël.", 'Au nom de Hila.', "Au nom d'Hila."]) assert.equal(typed('fr', 'fr-restaurant', res, x).ok, true, x);
  const aviv = typed('fr', 'fr-restaurant', res, 'Au nom de Aviv.');
  assert.equal(aviv.near, true);
  assert.equal(aviv.best, "Au nom d'Aviv.");
  const hotel = turnOf('es', 'es-hotel', (tu) => (tu.accept || []).some((a) => a && a.slot === 'name'));
  for (const x of ['A nombre de Aviv.', 'A nombre de Israel.', 'A nombre de Noa Cohen.']) assert.equal(typed('es', 'es-hotel', hotel, x).ok, true, x);
});

test('R3-A 2: an elision near miss in a session answer is wrong, with the line why (je ai, le ami, que il)', () => {
  const fr = C.fr, o = { lang: fr.lang, lexicon: fr.lexicon };
  for (const [x, t] of [['Je ai faim.', "J'ai faim."], ['Je ne aime pas le fromage.', "Je n'aime pas le fromage."], ['Je suis de Israël.', "Je suis d'Israël."]]) {
    const r = checkTyped(x, [t], o);
    assert.equal(r.result, 'wrong', x);
    assert.equal(r.why?.code, 'elision', x);
    assert.equal(r.best, t);
  }
  // (an h that is not silent is not elided: nothing to flag where the listed answer keeps its "le")
  assert.equal(checkTyped('Je mange le haricot.', ['Je mange le haricot.'], o).result, 'ok');
  // (not French: no elision note)
  assert.equal(checkTyped('Soy de Israel.', ['Soy de Israel.'], { lang: C.es.lang, lexicon: C.es.lexicon }).result, 'ok');
});

test('R3-A 2: a near miss spends a try (it is not right) and does not move the scene on', () => {
  const sc = S.sceneById(C.fr, 'fr-famille');
  const at = turnOf('fr', 'fr-famille', (tu) => (tu.accept || []).some((a) => a && a.slot === 'place'));
  let st = { ...S.startScene(sc, { rng: () => 0 }), at };
  const v = S.gradeTurn(C.fr, sc, at, 'Je suis de Israël.', { typed: true });
  st = S.answerScene(sc, st, v);
  assert.equal(st.at, at);
  assert.equal(st.tries, 1);
  assert.equal(st.phase, 'turn');
  assert.equal(st.log.length, 0);
  st = S.answerScene(sc, st, S.gradeTurn(C.fr, sc, at, "Je suis d'Israël.", { typed: true }));
  assert.equal(st.log.at(-1).ok, true);
});

// ── 3. The answer written right after a slip in a number answer ─────────────
test('R3-A 3: the correction keeps the learner\'s own numbers and never shows "#"', () => {
  const marche = turnOf('fr', 'fr-marche', (tu) => (tu.accept || []).some((a) => a && a.slot === 'number'));
  const familia = turnOf('es', 'es-familia', (tu) => (tu.accept || []).some((a) => a && a.slot === 'number'));
  const famille = turnOf('fr', 'fr-famille', (tu) => /how many|brothers|sisters/i.test(tu.task?.en || ''));
  for (const [c, id, at, x, best] of [
    ['fr', 'fr-marche', marche, "Trois kilos de tomates, s'il vous plait.", "Trois kilos de tomates, s'il vous plaît."],
    ['fr', 'fr-marche', marche, "trois kilos de tomates, s'il vous plait.", "Trois kilos de tomates, s'il vous plaît."],
    ['fr', 'fr-marche', marche, "3 kilos de tomates, s'il vous plait.", "3 kilos de tomates, s'il vous plaît."],
    ['es', 'es-familia', familia, 'Si, tengo dos hermanos.', 'Sí, tengo dos hermanos.'],
    ['es', 'es-familia', familia, 'Si, tengo cuatro hermanos y una hermana.', 'Sí, tengo cuatro hermanos y una hermana.'],
    ['fr', 'fr-famille', famille, "J'ai un frere et une soeur.", "J'ai un frère et une sœur."],
  ]) {
    const r = typed(c, id, at, x);
    assert.equal(r.ok, true, x);
    assert.equal(r.verdict, 'accent', x);
    assert.equal(r.best, best, x);
  }
  // "vingt et un" is one number; an "et" between two things is a word
  assert.equal(typed('fr', 'fr-famille', famille, "Oui, j'ai vingt et un frères.").ok, true);
  assert.equal(maskNumbers("J'ai un frère et une sœur.", 'fr-FR'), 'j ai un frère et une sœur');
  assert.equal(maskNumbers('Et toi ?', 'fr-FR'), 'et toi');
  assert.equal(maskNumbers("J'ai vingt et un ans.", 'fr-FR'), 'j ai # ans');
  assert.equal(maskNumbers('Tengo treinta y cuatro años.', 'es-ES'), 'tengo # años');
  assert.equal(maskNumbers('cero seis, cuarenta y dos, quince', 'es-ES'), '#');
  assert.equal(maskNumbers('zéro six un deux', 'fr-FR'), '#');
  assert.equal(maskNumbers('Una café', 'es-ES'), 'una café');
  assert.equal(withNumbersOf("Deux kilos de tomates, s'il vous plaît.", 'trois kilos de tomates', 'fr-FR'), "Trois kilos de tomates, s'il vous plaît.");
  assert.equal(withNumbersOf('Son las ocho y media.', 'son las 9 y media', 'es-ES'), 'Son las 9 y media.');
});

test('R3-A 3: no slip in any number or time answer of any scene is shown with "#"', () => {
  let n = 0;
  for (const c of ['es', 'fr', 'it', 'pt', 'de']) {
    for (const sc of S.scenesOf(C[c])) sc.turns.forEach((tu, at) => {
      for (const g of S.groupsOf(C[c], sc, tu)) {
        if (!g.anyNumber) continue;
        // (each of the group's first answers with a number in, its marks left off where it has any)
        for (const t of g.targets.filter((x) => maskNumbers(x, C[c].lang).includes('#')).slice(0, 6)) {
          const bare = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (bare === t) continue;
          const r = S.gradeTurn(C[c], sc, at, bare, { typed: true });
          if (!r.ok || r.verdict === 'ok') continue;
          n++;
          assert.ok(!r.best.includes('#'), `${sc.id} T${at} ${bare} → ${r.best}`);
          // (the learner's numbers, as typed: the answer shown has the words typed, marks and punctuation aside)
          const plain = (x) => words(x, C[c].lang).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          assert.equal(plain(r.best), plain(bare), `${sc.id} T${at} ${bare} → ${r.best}`);
        }
      }
    });
  }
  assert.ok(n >= 20, `slips checked: ${n}`);
});

// ── 4. One letter off in a word of the course ────────────────────────────────
test('R3-A 4: "J\'adore le fromaje." is a near miss with "fromage" shown; a finger slip is still a typo', () => {
  const at = turnOf('fr', 'fr-famille', (tu) => /cheese/i.test(tu.task?.en || ''));
  for (const [x, best] of [["J'adore le fromaje.", "J'adore le fromage."], ["J'adore le fromag.", "J'adore le fromage."]]) {
    const r = typed('fr', 'fr-famille', at, x);
    assert.equal(r.ok, false, x);
    assert.equal(r.near, true, x);
    assert.equal(r.best, best);
    assert.equal(r.why.code, 'one-letter');
    assert.ok(r.why.en.includes('[[fromage]]') && r.why.he.includes('[[fromage]]'), r.why.en);
  }
  const typo = typed('fr', 'fr-famille', at, "J'adore le fromagge.");
  assert.equal(typo.ok, true);
  assert.equal(typo.verdict, 'typo');
  // heard: a recogniser writes real words, and "fromaje" is none — no near miss
  assert.equal(heard('fr', 'fr-famille', at, "J'adore le fromaje.").near, undefined);
  // a wrong word that is itself a word (another form) stays plainly wrong, with no one-letter line
  const es = C.es, o = { lang: es.lang, lexicon: es.lexicon };
  const r = checkTyped('Él habla español.', ['Él hablo español.'], o);
  assert.equal(r.result, 'wrong');
  assert.notEqual(r.why?.code, 'one-letter');
  assert.equal(checkTyped("J'adore le fromaje.", ["J'adore le fromage."], { lang: C.fr.lang, lexicon: C.fr.lexicon }).why?.code, 'one-letter');
  // (and the near miss is no right answer anywhere: not counted)
  assert.equal(checkTyped("J'adore le fromaje.", ["J'adore le fromage."], { lang: C.fr.lang, lexicon: C.fr.lexicon }).result, 'wrong');
});

// ── 5. A closing at the scene's time of day ──────────────────────────────────
test('R3-A 5: pt-rua\'s last turn takes no "Boa noite" in the morning; its own goodbyes still join', () => {
  const sc = S.sceneById(C.pt, 'pt-rua'), last = sc.turns.length - 1;
  for (const x of ['Obrigada! Boa noite!', 'Obrigado! Boa noite!', 'Obrigada, boa noite!']) {
    assert.equal(typed('pt', 'pt-rua', last, x).ok, false, x);
    assert.equal(heard('pt', 'pt-rua', last, x).ok, false, x);
  }
  for (const x of ['Obrigada! Tchau!', 'Valeu! Tchau!', 'Obrigado! Até logo!', 'Obrigada! Bom dia!', 'Muito obrigada! Tchau, tchau!']) {
    assert.equal(typed('pt', 'pt-rua', last, x).ok, true, x);
    assert.equal(heard('pt', 'pt-rua', last, x).ok, true, x);
  }
  assert.ok(!S.turnClosings(C.pt, sc, last, 'all').targets.some((x) => /noite/i.test(x)));
  assert.ok(S.closingsOf(C.pt, 'all').targets.some((x) => /noite/i.test(x)));
});

test('R3-A 5: an evening scene keeps its evening goodbyes, and a scene that names no time keeps them all', () => {
  assert.equal(S.timesOfDay(['Valeu! Tchau, bom dia!'], 'pt-BR'), 1);
  assert.equal(S.timesOfDay(['Boa noite!'], 'pt-BR'), 2);
  assert.equal(S.timesOfDay(['Bom dia!', 'Boa noite!'], 'pt-BR'), 3);
  assert.equal(S.timesOfDay(['Tchau!'], 'pt-BR'), 0);
  // (pt-restaurante: dinner — "Boa noite" still joins a thanks there)
  const rest = S.sceneById(C.pt, 'pt-restaurante'), end = rest.turns.length - 1;
  assert.ok(S.turnClosings(C.pt, rest, end, 'all').targets.some((x) => /noite/i.test(x)));
  // (a made-up scene that names no time: every closing joins, as before)
  const plain = { id: 'z', unlock: ['pt01'], role: { en: 'In the street.', he: 'x' }, turns: [{ app: ['Pronto.'], task: { en: 'Thank her and say goodbye.', he: 'x' }, accept: ['pt01:obrigado', 'pt01:obrigada'], model: 'Obrigado!' }] };
  assert.equal(S.turnClosings(C.pt, plain, 0, 'all'), S.closingsOf(C.pt, 'all'));
  assert.equal(S.gradeTurn(C.pt, plain, 0, 'Obrigada! Boa noite!', { typed: true }).ok, true);
  // (and an Italian bar in the day: no "Buonanotte" joined)
  const bar = S.sceneById(C.it, 'it-bar'), bye = bar.turns.length - 1;
  assert.equal(S.gradeTurn(C.it, bar, bye, 'Grazie! Buonanotte!', { typed: true }).ok, false);
  assert.equal(S.gradeTurn(C.it, bar, bye, 'Grazie! Arrivederci!', { typed: true }).ok, true);
});

// ── Review fixes ─────────────────────────────────────────────────────────────
test('R3-A review 1: a place that is also a given name is a name, said alone; with its "from" it is still no name', () => {
  for (const [c, id, at, x] of [['es', 'es-familia', 0, 'Me llamo Eilat.'], ['es', 'es-familia', 0, 'Me llamo Netanya.'], ['fr', 'fr-famille', 0, "Je m'appelle Haïfa."],
    ['de', 'de-kennenlernen', 1, 'Ich heiße Roma.'], ['it', 'it-festa', 1, 'Mi chiamo Eilat.'], ['fr', 'fr-restaurant', 1, 'Haïfa.']]) {
    assert.equal(typed(c, id, at, x).ok, true, `${id} typed ${x}`);
    assert.equal(heard(c, id, at, x).ok, true, `${id} heard ${x}`);
  }
  // (and in a session item with the stand-in name)
  assert.equal(checkTyped('Me llamo Eilat.', ['Me llamo Dani.'], { lang: C.es.lang, lexicon: C.es.lexicon }).result, 'ok');
  // a place that is no name stays no name: "Tel Aviv.", "Madrid." on a name turn (above), and after "au nom de" too
  const res = turnOf('fr', 'fr-restaurant', (tu) => (tu.accept || []).some((a) => a && a.slot === 'name'));
  assert.equal(typed('fr', 'fr-restaurant', res, 'Au nom de Tel Aviv.').ok, false);
  assert.equal(typed('fr', 'fr-restaurant', res, "Au nom d'Eilat.").ok, true);
  assert.equal(typed('fr', 'fr-restaurant', res, 'Au nom de Eilat.').best, "Au nom d'Eilat.");
});

test('R3-A review 2: the answer shown written right keeps its own "?" or "!"; the learner\'s mark only where it has none', () => {
  for (const [c, id, at, x, best] of [
    ['es', 'es-cafe', 3, 'Cuanto cuesta.', '¿Cuánto cuesta?'],
    ['es', 'es-cafe', 4, 'Como dices.', '¿Cómo dices?'],
    ['es', 'es-camino', 0, 'Perdon, donde esta la playa.', 'Perdón, ¿dónde está la playa?'],
  ]) assert.equal(typed(c, id, at, x).best, best, x);
  // every slip on an answer that is a question or an exclamation, in every scene: shown with the mark of the answer it
  // was taken for — the learner's own mark only where that answer has none (an answer after its yes or no, as
  // answerForms makes it: "Oui, dimanche, ça marche." for "Oui, dimanche, ca marche.") — and a Spanish ¿ or ¡ is never
  // left open, nor closed by a full stop ("No, nada más, gracias. ¿Me cobras?" for "No, nada mas, gracias. ¿Me cobras.")
  const bare = (x) => x.replace(/\u2063/gu, '').replace(/\s+/gu, ' ').trim().toLowerCase();
  let n = 0, kept = 0;
  for (const c of ['es', 'fr', 'it', 'pt', 'de']) {
    for (const sc of S.scenesOf(C[c])) sc.turns.forEach((tu, at) => {
      const groups = S.groupsOf(C[c], sc, tu);
      const listed = new Set(groups.flatMap((g) => g.targets).map(bare));
      const unmarked = new Set(answerForms(groups.flatMap((g) => g.targets), C[c].lang).filter((f) => !/[.!?…]\s*$/u.test(f)).map(bare));
      for (const g of groups) {
        for (const t of g.targets.slice(0, 4)) {
          if (!/[?!]\s*$/u.test(t)) continue;
          for (const end of ['.', '']) {
            const x = t.normalize('NFD').replace(/[\u0300-\u036f]/gu, '').normalize('NFC').replace(/\s*[?!]+\s*$/u, end);
            const r = S.gradeTurn(C[c], sc, at, x, { typed: true });
            if (!r.ok || r.verdict === 'ok' || !r.best) continue;
            n++;
            if (/[?!]\s*$/u.test(r.best)) kept++;
            // (or another listed answer, which ends as it is listed: "Ponme una caña." for "¿Ponme una cana.")
            else assert.ok(unmarked.has(bare(r.best.replace(/\s*[.,;:…]+$/u, ''))) || listed.has(bare(r.best)), `${sc.id} T${at} ${x} → ${r.best}`);
            const opens = [...r.best].filter((ch) => ch === '¿').length, closes = [...r.best].filter((ch) => ch === '?').length;
            assert.ok(opens <= closes && !/[¿¡][^?!]*$/u.test(r.best), `${sc.id} T${at} ${x} → ${r.best}`);
          }
        }
      }
    });
  }
  assert.ok(kept >= 100 && kept > n * 0.9, `slips checked: ${n}, shown with their own mark: ${kept}`);
});

test('R3-A review 3: a joined answer keeps a mark that stands alone with its word (French "Merci beaucoup !")', () => {
  const sc = S.sceneById(C.fr, 'fr-cafe'), last = sc.turns.length - 1;
  for (const [x, best] of [['Merci beaucoup ! Bonne journee !', 'Merci beaucoup ! Bonne journée !'], ['Merci beaucoup ! À bientot !', 'Merci beaucoup ! À bientôt !']]) {
    const r = typed('fr', 'fr-cafe', last, x);
    assert.equal(r.ok, true, x);
    assert.equal(r.joined, true, x);
    assert.equal(r.best, best, x);
  }
  // (a first part shown with the stop of the answer it was taken for ends with the learner's comma, as they went on)
  const del = S.sceneById(C.pt, 'pt-delegacia'), tel = del.turns.findIndex((tu) => /telefone/.test(tu.model || ''));
  const joined = typed('pt', 'pt-delegacia', tel, 'Eu sou Dani. Meu telefone e dois, cinco, quatro, oito, tres, nove, sete, zero.');
  assert.equal(joined.ok, true);
  assert.ok(/oito, tr/.test(joined.best) && !/oito\. /.test(joined.best), joined.best);
  // (an opening mark that stands alone goes with the word after it)
  const es = S.sceneById(C.es, 'es-cafe'), bye = es.turns.length - 1;
  const r = typed('es', 'es-cafe', bye, 'Gracias ¡ que tengas un buen dia !');
  assert.equal(r.ok, true);
  assert.equal(r.best, 'Gracias ¡Que tengas un buen día!');
});
