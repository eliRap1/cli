// Content fixes of round 2 for Spanish, German and Russian (ROADMAP §A-C). node --test tests/w0c-es-de-ru.test.mjs
// Data only: item keys and unit ids are unchanged, so these check what the learner now sees and what is accepted.
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkTyped, STAND_IN } from '../js/grade.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();

// A sentence written from the prompt, as the session grades it.
const produce = (c, id, input) => {
  const C = COURSES[c], it = C.byId[id];
  return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: it.en }).result;
};
// Every text of a story a learner meets: the lines, who says them, and the questions with their options.
const storyTexts = (s) => [
  ...s.lines.flatMap((l) => [l.who || '', l.t, l.en, l.he]),
  ...(s.questions || []).flatMap((q) => [q.q.en, q.q.he, ...q.options.flatMap((o) => [o.en, o.he])]),
];
const stories = (c) => COURSES[c].units.filter((u) => u.story).map((u) => [u.id, u.story]);
const speakers = (s) => new Set(s.lines.map((l) => l.who));
const heWord = (w) => new RegExp(`(^|[^\\u0590-\\u05FF])(ו|ש|ל|כש|מ|ב)?${w}(?![\\u0590-\\u05FF])`);

test('A-C es: Hebrew prompts say what an Israeli would say', () => {
  const es = COURSES.es.byId;
  // "esta noche" is this evening: הערב, not הלילה — in the items and in the conversations that use it
  assert.equal(es['es09:esta_noche'].he, 'הערב');
  assert.match(es['es09:que_haces_noche'].he, /הערב/);
  for (const [id, s] of stories('es')) {
    for (const l of s.lines) if (/esta noche/i.test(l.t)) assert.ok(!/הלילה/.test(l.he), `${id}: "${l.t}" → ${l.he}`);
  }
  // "No pasa nada" is "no worries", not "nothing happened"
  assert.equal(es['es19:no_pasa_nada'].he, 'לא נורא.');
  for (const [id, s] of stories('es')) {
    for (const l of s.lines) if (/no pasa nada/i.test(l.t)) assert.ok(!/לא קרה כלום/.test(l.he), `${id}: ${l.he}`);
  }
});

test('A-C es: "¿Cómo?" is taught inside a sentence (es16:como_q, its published sentence); "¿Cómo?" alone is es16:como_solo, understood only', () => {
  const it = COURSES.es.byId['es16:como_q'];
  assert.equal(it.t, '¿Cómo vas a ir?');
  assert.equal(it.c, 'Cómo');
  assert.match(it.en, /\(informal\)/);
  assert.equal(produce('es', 'es16:como_q', '¿Cómo vas a ir?'), 'ok');
  assert.equal(produce('es', 'es16:como_q', '¿Cómo?'), 'wrong');
  // The prompt says "get there" / "להגיע לשם": its literal translations are right too — allí, allá and ahí are taught
  // in es08, and llegar is how a learner who knows it (from es25, when this item comes back) says "get there".
  for (const s of ['¿Cómo vas a ir allí?', '¿Cómo vas a ir allá?', '¿Cómo vas a ir ahí?', '¿Cómo vas a llegar?', '¿Cómo vas a llegar allí?', '¿Cómo vas a llegar ahí?']) {
    assert.equal(produce('es', 'es16:como_q', s), 'ok', s);
  }
  assert.equal(produce('es', 'es16:como_q', '¿Cómo vas?'), 'wrong', 'not "how is it going?"');
  assert.ok(!COURSES.es.similar['es16:como_q']?.has('es07:como_dices'), 'not "similar" to es07:como_dices');
  // a key never changes its sentence: "¿Cómo?" alone has its own key — heard alone it is "Sorry, what?", so it is
  // understood (k: r), and never offered as a wrong meaning of "¿Cómo dices?"
  const q = COURSES.es.byId['es16:como_solo'];
  assert.equal(q.t, '¿Cómo?');
  assert.equal(q.k, 'r');
  assert.ok(COURSES.es.similar['es16:como_solo']?.has('es07:como_dices'));
});

test('A-C es: what people say in Spain is right too', () => {
  for (const s of ['Disculpe', 'Perdona', 'Perdone', 'Disculpa', 'Perdón']) assert.equal(produce('es', 'es01:perdon', s), 'ok', s);
  for (const s of ['¿Dónde están los servicios?', '¿Dónde está el servicio?', '¿Dónde están los aseos?', '¿Dónde está el aseo?']) {
    assert.equal(produce('es', 'es08:donde_esta_bano', s), 'ok', s);
  }
  assert.equal(produce('es', 'es08:donde_esta_bano', '¿Dónde está los servicios?'), 'wrong', 'está with a plural is not a slip');
  assert.equal(produce('es', 'es06:cuanto_cuesta', '¿Cuánto es?'), 'ok');
  for (const s of ['¿Puedo pagar con la tarjeta?', '¿Se puede pagar con la tarjeta?', '¿Puedo pagar con tarjeta?']) {
    assert.equal(produce('es', 'es12:puedo_tarjeta', s), 'ok', s);
  }
});

test('A-C es: one cast, one story — and "Dani" is only ever the learner', () => {
  // "Dani" stands for the learner ("Me llamo Dani." — any name is right); no conversation has a Dani in it
  for (const [id, s] of stories('es')) {
    const texts = storyTexts(s);
    assert.ok(!texts.some((t) => new RegExp(`\\b${STAND_IN}\\b`).test(t)), `${id}: ${STAND_IN} is a character`);
    assert.ok(!texts.some((t) => heWord('דני').test(t)), `${id}: דני in the Hebrew`);
  }
  // the Israeli of the cast is now Tomer, from the first conversation he is in to the last
  const tomer = stories('es').filter(([, s]) => speakers(s).has('Tomer')).map(([id]) => id);
  assert.ok(tomer.length >= 20 && tomer.includes('es02') && tomer.includes('es40'), tomer.join(' '));
  assert.match(COURSES.es.unitById.es02.story.lines.find((l) => l.who === 'Tomer').t, /Soy de Israel/);
  // Marta is "de aquí" (es02): she is not the Israeli student of es07, nor anyone's mother
  assert.match(COURSES.es.unitById.es02.story.lines.find((l) => l.who === 'Marta' && /Soy de aquí/.test(l.t)).t, /aquí/);
  for (const [id, s] of stories('es')) {
    for (const l of s.lines.filter((x) => x.who === 'Marta')) {
      assert.ok(!/soy de Israel|soy tu madre/i.test(l.t), `${id}: Marta says "${l.t}"`);
    }
  }
  const es07 = COURSES.es.unitById.es07.story, es16 = COURSES.es.unitById.es16.story;
  // The Israeli student of es07 talks to Tomer: Yael, not Tamar, which is Tomer with other vowels (תמר / תומר).
  assert.deepEqual([...speakers(es07)].sort(), ['Tomer', 'Yael']);
  assert.ok(speakers(es16).has('Carmen') && !speakers(es16).has('Marta'));
  // renamed in the questions too, in both languages
  for (const s of [es07, es16]) assert.ok(!storyTexts(s).some((t) => /\bMarta\b/.test(t) || heWord('מרתה').test(t)));
  assert.ok(!storyTexts(es07).some((t) => /\bTamar\b/.test(t) || heWord('תמר').test(t)));
  assert.ok(storyTexts(es07).some((t) => heWord('יעל').test(t)) && storyTexts(es16).some((t) => heWord('כרמן').test(t)));
  // Ana learns Hebrew for her Israeli boyfriend (es26), so she did not grow up in Tel Aviv (es36). (In es37 she
  // knows that it never snows there, which anyone may know.)
  const es36 = COURSES.es.unitById.es36.story.lines;
  for (const l of es36.filter((x) => x.who === 'Ana')) assert.ok(!/Tel Aviv/.test(l.t), `es36: Ana says "${l.t}"`);
  assert.equal(es36[1].t, 'En Valencia. ¿Y tú?');
  assert.match(es36[1].he, /בוולנסיה/);
});

test('A-C es de ru: two speakers of one conversation are easy to tell apart', () => {
  // Same consonants, other vowels (Tomer / Tamar) sound alike in a voice and look alike in Hebrew (תומר / תמר).
  const skeleton = (n) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[aeiouyаеёиоуыэюяьъй]/g, '');
  for (const c of ['es', 'de', 'ru']) {
    for (const [id, s] of stories(c)) {
      const names = [...speakers(s)].filter(Boolean);
      for (const a of names) for (const b of names) {
        if (a < b) assert.notEqual(skeleton(a), skeleton(b), `${c} ${id}: ${a} / ${b}`);
      }
    }
  }
});

test('A-C de: "Dani" is only ever the learner — the Israeli of the conversations is Tomer', () => {
  // The items teach that Dani stands for the learner ("Ich bin Dani." — any name is right). A practised conversation
  // line is graded as written (its name is a character's), so a line with Dani in it would mark the learner's own
  // name wrong in the very sentence where the course said any name goes.
  for (const [id, s] of stories('de')) {
    const texts = storyTexts(s);
    assert.ok(!texts.some((t) => new RegExp(`\\b${STAND_IN}\\b`).test(t)), `${id}: ${STAND_IN} is a character`);
    assert.ok(!texts.some((t) => heWord('דני').test(t)), `${id}: דני in the Hebrew`);
  }
  for (const c of ['es', 'de', 'ru']) {
    for (const it of COURSES[c].transfer) assert.ok(!it.t.includes(STAND_IN), `${it.id}: "${it.t}"`);
  }
  const tomer = stories('de').filter(([, s]) => speakers(s).has('Tomer')).map(([id]) => id);
  assert.ok(tomer.length >= 10 && tomer.includes('de01') && tomer.includes('de15'), tomer.join(' '));
  const de02 = COURSES.de.transfer.find((x) => x.id === 'de02:~0');
  assert.equal(de02.t, 'Hallo, ich bin Tomer. Wie heißt du?');
  assert.match(de02.en, /Tomer/);
  assert.match(de02.he, /תומר/);
  // the items still use Dani for the learner, where any name is right
  const C = COURSES.de, item = C.byId['de02:ich_bin_dana'];
  assert.equal(checkTyped('Ich bin Noa.', [item.t, ...item.alt], { lang: C.lang, lexicon: C.lexicon, prompt: item.en }).result, 'ok');
});

test('A-C de: natural Hebrew, and Frau Weber is one person', () => {
  const de = COURSES.de;
  assert.equal(de.byId['de03:mir_gehts_gut'].he, 'אני בסדר.');
  for (const [id, s] of stories('de')) assert.ok(!storyTexts(s).some((t) => /שלומי|ששלומו/.test(t)), `${id}: שלומי`);
  // Lukas's mother in de11 …
  assert.ok(speakers(de.unitById.de11.story).has('Frau Weber'));
  // … is not the stranger who gives directions in de14
  const de14 = de.unitById.de14.story;
  assert.ok(speakers(de14).has('Herr Klein') && !speakers(de14).has('Frau Weber'));
  const texts = storyTexts(de14);
  assert.ok(!texts.some((t) => /\bWeber\b|\bwoman\b|\bher\b|האישה|ממנה|מודה לה/.test(t)), 'a man, in the lines and in the questions');
  const toHim = de14.lines.find((l) => /Können Sie das bitte noch einmal sagen/.test(l.t));
  assert.match(toHim.he, /אתה יכול/);
});

test('A-C ru: rules that hold, sounds that match, register marked', () => {
  const ru = COURSES.ru;
  // Russian р is a trill: the rr of "perro", not the single tap of "pero"
  assert.match(ru.byId['ru02:r'].en, /"perro"/);
  // ru13: г for "v" only in the masculine / neuter ending of какого? чьего? кого? чего? — not готова, здорова, Петрова
  for (const lang of ['en', 'he']) {
    const p = ru.unitById.ru13.pattern[lang];
    for (const w of ['како́го?', 'чьего́?', 'кого́?', 'чего́?', 'гото́ва', 'здоро́ва', 'Петро́ва']) assert.ok(p.includes(w), `ru13 ${lang}: ${w}`);
    assert.ok(!/ends in the sound "-ava \/ -ova \/ -iva" or/.test(p), `ru13 ${lang}: the old, too wide rule`);
  }
  // ru15: the roots that keep цы, in the pattern and in the цирк note
  const tsirk = ru.byId['ru15:tsirk'].n;
  for (const lang of ['en', 'he']) {
    for (const w of ['цыга́н', 'цыплёнок', 'на цы́почках', 'цыц']) {
      assert.ok(ru.unitById.ru15.pattern[lang].includes(w), `ru15 pattern ${lang}: ${w}`);
      assert.ok(tsirk[lang].includes(w), `ru15:tsirk note ${lang}: ${w}`);
    }
  }
  // every ты-prompt says so in Hebrew too (את/ה alone does not tell ты from вы)
  for (const id of ['ru12:znaesh', 'ru12:chto_ty_hochesh', 'ru12:ty_ponimaesh', 'ru12:kak_chuvstvuesh', 'ru12:ty_slyshish',
    'ru13:kogo_zhdyosh', 'ru16:pozvoni_mne', 'ru16:chto_delaesh_vecherom', 'ru16:napishi_kogda_doma']) {
    assert.match(ru.byId[id].he, /\(לא רשמי\)$/, id);
  }
  for (const it of ru.items) if (/\binformal\b/.test(it.en)) assert.match(it.he, /לא רשמי/, it.id);
});
