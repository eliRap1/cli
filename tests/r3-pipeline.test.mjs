// Round 3, package B (logic, no browser): conversation lines' Hebrew prompts in the learner's gender (hf, and hm for a
// line a woman says), drills in the learner's gender, the German senses of the words-lane check, the words lane's keys
// in data/keys.json, and the catalogue and README sizes made from the data. The answer screen itself:
// tests/r3-pipeline.e2e.cjs.   node --test tests/r3-pipeline.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { COURSES, loadAll, buildCourse, drillGenders, CATALOGUE } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { promptOf } from '../js/engine.js';
import { checkWordsStrict, SENSES } from '../tools/coverage.mjs';
import { linePromptProblems, drillGenderProblems, courseKeys, keyProblems, keyText, catalogueOf } from '../tools/validate.mjs';
import { drillModel, shownAs, gradeTyped, genderPair, slipAgainst } from '../js/views/session.js';

const ROOT = new URL('..', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8');
const storiesOf = async (id) => (await import(`../data/${id}-stories.js`)).default;

// ── 1. A conversation line's feminine prompt (hf) ──────────────────────────────────────────────────────────────────
test('R3-B 1: a practised conversation line carries its hf, and a woman is prompted with it', async () => {
  // (the editors' lines: fr 16, it 29, pt 21 — every one of them practised)
  const counts = {};
  for (const c of Object.values(COURSES)) {
    const stories = await storiesOf(c.id);
    for (const [u, st] of Object.entries(stories)) {
      for (const [i, l] of st.lines.entries()) {
        if (!l.hf) continue;
        const it = c.byId[`${u}:~${i}`];
        if (!it) continue;
        counts[c.id] = (counts[c.id] || 0) + 1;
        assert.equal(it.hf, l.hf, `${it.id}: the line's hf`);
        assert.equal(it.he, l.he, `${it.id}: he as written`);
      }
    }
  }
  assert.ok(counts.fr >= 16 && counts.it >= 29 && counts.pt >= 21, JSON.stringify(counts));
  const line = COURSES.pt.byId['pt03:~3'];
  assert.equal(promptOf(line, 'he', { gender: 'f' }), line.hf);
  assert.match(line.hf, /עייפה/);
  assert.equal(promptOf(line, 'he', { gender: 'm' }), line.he, 'a man: the line as written');
  assert.equal(promptOf(line, 'he', {}), line.he, 'no gender chosen: the line as written');
  assert.equal(promptOf(line, 'en', { gender: 'f' }), line.en, 'English has no gender here');
  // it07:~6 "ואני מדבר…" — the line the first scan could not see (ו before אני)
  assert.match(promptOf(COURSES.it.byId['it07:~6'], 'he', { gender: 'f' }), /ואני מדברת/);
});

// review2/learner-it-pt/hf-scan.mjs, as a check: no practised prompt in French, Italian or Portuguese speaks to a woman
// as a man (the words that are the same for both — רואה, חולה, שותה… — left out).
test('R3-B 1: hf-scan finds no French, Italian or Portuguese prompt a woman sees in the masculine', () => {
  const MASC = /(?:^|[\s,.!?(])(?:ו|ש|כש)?אני (?:לא |עוד לא |כבר |גם |מאוד |ממש |קצת )?(יכול|צריך|מבין|יודע|מדבר|גר|עובד|הולך|נוסע|לומד|אוהב|חושב|מחפש|שומע|מרגיש|עייף|רעב|צמא|שמח|נשוי|גרוש|בטוח|מצטער|מוכן|עסוק|סטודנט|ישראלי|זוכר|מכיר|אוכל|מגיע|יוצא|חוזר|נשאר|מתחיל|גומר|משלם|מזמין|לוקח|קם|רץ|מתכוון|מסכים|מעדיף|שונא)(?=[\s,.!?]|$)/u;
  for (const id of ['fr', 'it', 'pt']) {
    const c = COURSES[id];
    const left = [...c.items, ...c.transfer].filter((it) => !it.hf && !it.g && it.k !== 'r' && it.k !== 'd' && MASC.test(it.he || ''));
    assert.deepEqual(left.map((it) => `${it.id}: ${it.he}`), [], id);
  }
});

test('R3-B 1–2: the validator takes a line\'s hf and hm only where the Hebrew differs', () => {
  const l = { t: 'Sì, ho sete!', en: 'Yes, I\'m thirsty!', he: 'כן, אני צמאה!' };
  assert.deepEqual(linePromptProblems(l), []);
  assert.deepEqual(linePromptProblems({ ...l, hm: 'כן, אני צמא!' }), []);
  assert.match(linePromptProblems({ ...l, hm: 'כן, אני צמאה!' }).join(), /hm must be the Hebrew prompt for a man/);
  assert.match(linePromptProblems({ ...l, hf: 'Yes!' }).join(), /hf must be the Hebrew prompt for a woman/);
  assert.match(linePromptProblems({ ...l, hf: 'כן, אני צמא!', hm: 'כן, אני צמא!' }).join(), /the same/);
  // every line of the data passes
  return Promise.all(Object.keys(COURSES).map(async (id) => {
    for (const [u, st] of Object.entries(await storiesOf(id))) {
      for (const [i, line] of st.lines.entries()) assert.deepEqual(linePromptProblems(line, `${u}:~${i}`), []);
    }
  }));
});

// ── 2. A line a woman says, prompted to a man (hm) ─────────────────────────────────────────────────────────────────
// (the two lines the plan names, practised by every learner: it06:~3 Giulia's "כן, אני צמאה!", it37:~1 "אני לא מכירה
// אותו" — the others are the content editors' list)
const HM = { 'it06:~3': 'כן, אני צמא! כמה זה עולה?', 'it37:~1': 'בסדר, גברתי. אבל איך לוקה נראה? אני לא מכיר אותו.' };
test('R3-B 2: a line\'s hm reaches its practice item; he stays as written', async () => {
  const stories = await storiesOf('it');
  for (const [id, hm] of Object.entries(HM)) {
    const it = COURSES.it.byId[id];
    assert.ok(it, `${id} is practised`);
    const [u, i] = id.split(':~');
    assert.equal(stories[u].lines[+i].hm, hm, `${id}: in the data`);
    assert.equal(it.hm, hm, `${id}: on the practice item`);
    assert.match(it.he, /צמאה|מכירה/);
    assert.equal(promptOf(it, 'he', { gender: 'f' }), it.he, 'a woman: the line as written');
    assert.equal(promptOf(it, 'he', {}), it.he, 'no gender chosen: the line as written');
    assert.equal(promptOf(it, 'en', { gender: 'm' }), it.en, 'English has no gender here');
  }
  // (a line given hm the same as he has none)
  const raw = (await import('../data/it.js')).default;
  const same = structuredClone(stories);
  same.it06.lines[3].hm = same.it06.lines[3].he;
  assert.equal(buildCourse(raw, { stories: same }).byId['it06:~3'].hm, null);
});
// promptOf is js/engine.js's (another package's file): until it reads hm this is a todo, then an ordinary test.
const engineReadsHm = promptOf({ he: 'אני צמאה', hm: 'אני צמא', en: 'I\'m thirsty' }, 'he', { gender: 'm' }) === 'אני צמא';
test('R3-B 2: a man is prompted with a line\'s hm (js/engine.js promptOf)', { todo: engineReadsHm ? false : 'js/engine.js promptOf does not read hm yet (hand-off)' }, () => {
  for (const [id, hm] of Object.entries(HM)) assert.equal(promptOf(COURSES.it.byId[id], 'he', { gender: 'm' }), hm, id);
});

// ── 3. Drills in the learner's gender ──────────────────────────────────────────────────────────────────────────────
test('R3-B 3: a drill about the speaker knows its answer as a man and as a woman says it', () => {
  const fr = COURSES.fr;
  assert.deepEqual(fr.byId['fr03:d:je_suis_content'].gt, { m: 'Je suis très content.', f: 'Je suis très contente.' });
  // (a "to" in the feminine: the man's is its alternative)
  assert.deepEqual(fr.byId['fr05:d:pas_fatiguee'].gt, { m: 'Je ne suis pas fatigué.', f: 'Je ne suis pas fatiguée.' });
  // beyond "I am": the speaker in another word of the sentence
  assert.equal(COURSES.it.byId['it30:d:ero_stanco'].gt?.f, 'Ero stanca.');
  assert.equal(COURSES.it.byId['it30:d:mi_ha_chiamato'].gt?.f, 'Giulia mi ha chiamata.');
  assert.equal(fr.byId['fr30:d:mangeais_quand'].gt?.f, "Je mangeais quand tu m'as appelée.");
  assert.equal(fr.byId['fr38:d:jamais_alle'].gt?.f, "Non, je n'y suis jamais allée.");
  assert.equal(COURSES.es.byId['es43:d:soy_alto'].gt?.f, 'Soy bastante alta y morena.');
  assert.equal(COURSES.es.byId['es36:d:tenia_perro'].gt?.f, 'Cuando era pequeña, tenía un perro.');
  assert.equal(COURSES.ru.byId['ru20:d:ya_razbil'].gt?.f, 'Я разбила чашку.');
  assert.equal(COURSES.ru.byId['ru23:d:vovremya'].gt?.f, 'Я пришла вовремя.');
  // never: a drill about the listener, one that asks for one gender, or a time ("Sono le tre e mezza")
  for (const id of ['fr03:d:tu_es_fatigue', 'fr03:d:vous_etes_fatigue', 'fr18:d:tu_es_alle', 'it19:d:sei_venuto', 'es03:d:muy_cansada',
    'it03:d:sono_stanca', 'it03:d:sono_contento', 'pt03:d:muito_cansada', 'fr31:d:desolee', 'it15:d:t0330']) {
    assert.equal(COURSES[id.slice(0, 2)].byId[id].gt, null, id);
  }
  // each pair: both answers right, one of them the drill's own
  let n = 0;
  for (const c of Object.values(COURSES)) {
    for (const it of c.drillItems.filter((x) => x.gt)) {
      n++;
      assert.ok([it.gt.m, it.gt.f].includes(it.t) && [it.gt.m, it.gt.f].every((x) => [it.t, ...it.alt].includes(x)), it.id);
    }
  }
  assert.ok(n >= 25, `${n} drills`);
});

test('R3-B 3: toF / toM say it where the app cannot find it, and are right like an alternative', () => {
  assert.deepEqual(drillGenders('fr', { to: 'Je suis né à Haïfa.', toF: 'Je suis née à Haïfa.' }), { m: 'Je suis né à Haïfa.', f: 'Je suis née à Haïfa.' });
  assert.deepEqual(drillGenders('fr', { to: 'Samedi, je suis déjà prise.', toM: 'Samedi, je suis déjà pris.' }), { m: 'Samedi, je suis déjà pris.', f: 'Samedi, je suis déjà prise.' });
  assert.equal(drillGenders('fr', { to: 'Je suis né à Haïfa.' }), null, '"né": otherGender does not see it');
  assert.equal(drillGenders('de', { to: 'Ich bin müde.', alt: ['Ich bin müde!'] }), null, 'German: no gender here');
  const item = (x) => [['bonjour', 'Bonjour', 'Hello', 'שלום'], ['merci', 'Merci', 'Thanks', 'תודה'], ['oui', 'Oui', 'Yes', 'כן'], ['non', 'Non', 'No', 'לא'],
    ['salut', 'Salut', 'Hi', 'היי'], ['pardon', 'Pardon', 'Sorry', 'סליחה']].map((r) => r.concat([x].filter(Boolean)));
  const raw = { id: 'xx', lang: 'fr-FR', units: [{ id: 'xx01', title: { en: 'x', he: 'x' }, pattern: { en: 'x', he: 'x' }, items: item(),
    drills: [{ id: 'ne', cue: { en: 'Say it about yourself.', he: 'אמרו את זה על עצמכם.' }, from: 'Il est né à Haïfa.', to: 'Je suis né à Haïfa.', toF: 'Je suis née à Haïfa.' }] }] };
  const d = buildCourse(raw).byId['xx01:d:ne'];
  assert.deepEqual(d.alt, ['Je suis née à Haïfa.']);
  assert.deepEqual(d.gt, { m: 'Je suis né à Haïfa.', f: 'Je suis née à Haïfa.' });
  // the validator
  assert.deepEqual(drillGenderProblems(raw.units[0].drills[0]), []);
  assert.match(drillGenderProblems({ from: 'a', to: 'b', toF: 'b' }).join(), /toF must be/);
  assert.match(drillGenderProblems({ from: 'a', to: 'b', toF: 'c', toM: 'd' }).join(), /not both/);
});

test('R3-B 3: the answer screen shows a drill in the learner\'s gender (session.js drillModel)', () => {
  const fr = COURSES.fr;
  const d = fr.byId['fr03:d:je_suis_content'];
  // a woman: accepted with "contente" — and shown "contente", not the man's sentence
  const typed = 'Je suis très contente.';
  const { r } = gradeTyped({ course: fr, item: d, ex: 'transform', input: typed, listed: [d.t, ...d.alt], me: { gender: 'f' }, drill: true });
  assert.equal(r.result, 'ok');
  assert.equal(drillModel(d, { gender: 'f' }, [r.best, typed], fr.lang), 'Je suis très contente.');
  assert.equal(drillModel(d, { gender: 'f' }, [], fr.lang), 'Je suis très contente.', 'also before she answers (the hint) and when she gives up');
  assert.equal(drillModel(d, { gender: 'm' }, [typed], fr.lang), 'Je suis très content.', 'a man: his own');
  assert.equal(drillModel(d, {}, [typed], fr.lang), 'Je suis très contente.', 'no gender chosen: the form the answer took');
  assert.equal(drillModel(d, { gender: 'x' }, ['je suis tres contente'], fr.lang), 'Je suis très contente.');
  assert.equal(drillModel(d, {}, [''], fr.lang), d.t, 'no answer, no gender: the drill\'s own');
  assert.equal(drillModel(fr.byId['fr05:d:pas_fatiguee'], { gender: 'm' }, [], fr.lang), 'Je ne suis pas fatigué.');
  // in every course
  assert.equal(drillModel(COURSES.ru.byId['ru23:d:vovremya'], { gender: 'f' }), 'Я пришла вовремя.');
  assert.equal(drillModel(COURSES.it.byId['it19:d:sono_andato'], { gender: 'f' }), 'Sono andata al mare.');
  assert.equal(drillModel(COURSES.es.byId['es43:d:soy_alto'], { gender: 'f' }), 'Soy bastante alta y morena.');
  // a drill that asks for one gender, and any other item, stay as they are
  const asWoman = COURSES.es.byId['es03:d:muy_cansada'];
  assert.equal(drillModel(asWoman, { gender: 'm' }), asWoman.t);
  const item = fr.items[0];
  assert.equal(drillModel(item, { gender: 'f' }), item.t);
  // what the screen shows, plays and records
  const shown = shownAs(d, 'Je suis très contente.');
  assert.equal(shown.t, 'Je suis très contente.');
  assert.equal(shown.id, d.id);
  assert.equal(shownAs(d, d.t), d);
  // the session screen uses it: the hint, the answer, its sound and the recording, the contrast card
  const src = read('js/views/session.js');
  for (const re of [/drillModel\(step\.item, session\.me/, /const model = drillModel\(item, session\.me, \[best, input\]/, /recordButton\(\{ text: model/,
    /tl\(named\(shown\), course\), playBtn\(shown, course\)/, /say\(shown, course\)/, /drillModel\(item, session\.me, \[c\.said\]/]) assert.match(src, re);
});

// A slip (a typo, an accent) in the other gender's form: the answer row shows it against the learner's own form, the one
// played and recorded — not against the man's sentence the grader matched.
test('R3-B 3: a slip in the other gender\'s form is compared with the learner\'s own (session.js slipAgainst)', () => {
  const fr = COURSES.fr;
  const d = fr.byId['fr03:d:je_suis_content'];
  for (const [typed, strict] of [['Je suis très contnt.', false], ['Je suis tres content.', true]]) {
    const { r } = gradeTyped({ course: fr, item: d, ex: 'transform', input: typed, listed: [d.t, ...d.alt], me: { gender: 'f' }, drill: true, strict });
    assert.ok(['typo', 'accent', 'wrong'].includes(r.result), `${typed}: ${r.result}`);
    assert.equal(r.best, 'Je suis très content.', typed);
    const model = drillModel(d, { gender: 'f' }, [r.best, typed], fr.lang, { ex: 'transform' });
    assert.equal(model, 'Je suis très contente.');
    assert.equal(slipAgainst(d, 'transform', r.best, model), null, `${typed}: compared with her form, the model`);
    // a man, or no gender chosen: the grader's match is the model itself
    const his = drillModel(d, { gender: 'm' }, [r.best, typed], fr.lang, { ex: 'transform' });
    assert.equal(slipAgainst(d, 'transform', r.best, his), r.best);
    assert.equal(slipAgainst(d, 'transform', r.best, drillModel(d, {}, [r.best, typed], fr.lang)), r.best);
  }
  // any other item: the grader's match, as before
  const item = fr.items.find((x) => x.alt.length);
  assert.equal(slipAgainst(item, 'produce', item.alt[0], item.t), item.alt[0]);
  // the session screen compares with it
  assert.match(read('js/views/session.js'), /diffWords\(input, slipOf \|\| named\(shown, model\)/);
});

// ── 1 + 3. A conversation line said as the learner's own, in their gender ─────────────────────────────────────────────
// A woman prompted "אני עייפה" (pt03:~3's hf) answers "Tô cansada…" and is right: the answer screen shows, plays and
// records "Tô cansada…", as for a drill — not the man's sentence the line is written in.
test('R3-B 1: a line said from its meaning is shown in the learner\'s gender, never against its prompt', () => {
  const pt = COURSES.pt;
  const line = pt.byId['pt03:~3'];
  const HIS = 'Tô cansado, Ana. Muito cansado.', HERS = 'Tô cansada, Ana. Muito cansada.';
  assert.deepEqual(line.gt, { m: HIS, f: HERS });
  const { r } = gradeTyped({ course: pt, item: line, ex: 'produce', input: HERS, listed: [line.t, ...line.alt], me: { gender: 'f' } });
  assert.equal(r.result, 'ok');
  for (const ui of ['he', 'en']) {
    for (const ex of ['produce', 'speak']) {
      assert.equal(drillModel(line, { gender: 'f' }, [r.best, HERS], pt.lang, { ex, ui }), HERS, `${ui} ${ex}: a woman`);
      assert.equal(drillModel(line, { gender: 'f' }, [], pt.lang, { ex, ui }), HERS, `${ui} ${ex}: a woman, before she answers`);
      assert.equal(drillModel(line, { gender: 'm' }, [HERS], pt.lang, { ex, ui }), HIS, `${ui} ${ex}: a man`);
      assert.equal(drillModel(line, {}, [HERS], pt.lang, { ex, ui }), HERS, `${ui} ${ex}: no gender, the form given`);
      assert.equal(drillModel(line, {}, [], pt.lang, { ex, ui }), HIS, `${ui} ${ex}: no gender, no answer`);
    }
    // heard or read, the line is the sentence on screen or in the ear
    for (const ex of ['dictation', 'read-aloud', 'read-mc', 'listen-mc', '']) {
      assert.equal(drillModel(line, { gender: 'f' }, [HERS], pt.lang, { ex, ui }), line.t, `${ui} ${ex || 'no exercise'}: as written`);
      assert.equal(genderPair(line, ex), null);
    }
  }
  // the other lines the hf-scan names: her form where the line has one
  for (const id of ['fr03:~3', 'fr31:~3', 'fr04:~1', 'fr05:~7', 'fr39:~3', 'it09:~5', 'it18:~3', 'it19:~2', 'it28:~8', 'it31:~6']) {
    const c = COURSES[id.slice(0, 2)], it = c.byId[id];
    assert.ok(it.hf && it.gt && it.gt.m === it.t, id);
    assert.equal(drillModel(it, { gender: 'f' }, [], c.lang, { ex: 'produce', ui: 'he' }), it.gt.f, id);
  }
  // a Russian line keeps the stress marks of the words the two forms share
  const ru = COURSES.ru.byId['ru08:~1'];
  assert.equal(ru.st, 'Сейча́с не могу́, я о́чень за́нят.');
  const hers = shownAs(ru, drillModel(ru, { gender: 'f' }, [], 'ru-RU', { ex: 'produce', ui: 'en' }));
  assert.equal(hers.t, 'Сейчас не могу, я очень занята.');
  assert.equal(hers.st, 'Сейча́с не могу́, я о́чень занята.');
  assert.equal(shownAs(ru, ru.t), ru, 'his: the line as it is, stress and all');
  // pt27:~5 "já estou indo": the Hebrew changes (יוצאת), the Portuguese does not — no pair
  assert.equal(pt.byId['pt27:~5'].gt, null);
  // In Hebrew a line's prompt may be in the other gender (no hf / hm for this learner yet: the content editors' lists).
  // Then the answer is shown as it was given, never in a gender the prompt contradicts.
  const es = COURSES.es;
  assert.ok(es.byId['es39:~1'].hm);
  const cansada = { ...es.byId['es39:~1'], hm: null }; // Marta: "אני מאוד עייפה", as before its hm
  assert.ok(!cansada.hm && cansada.t.endsWith('cansada.'));
  const herLine = cansada.t, hisLine = cansada.gt.m;
  assert.equal(drillModel(cansada, { gender: 'm' }, [herLine], es.lang, { ex: 'produce', ui: 'he' }), herLine, 'he: as the feminine prompt asked');
  assert.equal(drillModel(cansada, { gender: 'm' }, [hisLine], es.lang, { ex: 'produce', ui: 'he' }), hisLine, 'he: his own, as he gave it');
  assert.equal(drillModel(cansada, { gender: 'm' }, [], es.lang, { ex: 'produce', ui: 'he' }), herLine, 'he, no answer: as written');
  assert.equal(drillModel(cansada, { gender: 'm' }, [herLine], es.lang, { ex: 'produce', ui: 'en' }), hisLine, 'English ("I\'m very tired"): his own');
  assert.equal(drillModel(cansada, { gender: 'f' }, [hisLine], es.lang, { ex: 'produce', ui: 'he' }), herLine, 'a woman: the line is hers already');
  // …and with an hm for him, his own form — once the prompt shown is his (js/engine.js promptOf reads hm; until then
  // he still sees the woman's prompt, and the line as written)
  assert.equal(drillModel({ ...cansada, hm: 'היום לא בא לי. אני מאוד עייף.' }, { gender: 'm' }, [herLine], es.lang, { ex: 'produce', ui: 'he' }),
    engineReadsHm ? hisLine : herLine);
  // every pair of a line: a speaker's two genders, both right answers, one of them the line as written
  let n = 0;
  for (const c of Object.values(COURSES)) {
    for (const it of c.transfer.filter((x) => x.gt)) {
      n++;
      assert.ok([it.gt.m, it.gt.f].includes(it.t) && [it.gt.m, it.gt.f].every((x) => [it.t, ...it.alt].includes(x)), it.id);
    }
  }
  assert.ok(n >= 35, `${n} lines`);
  // the session screen passes the exercise and the interface language
  const src = read('js/views/session.js');
  for (const re of [/drillModel\(item, session\.me, \[best, input\], course\.lang, \{ ex: current\.ex, ui \}\)/,
    /drillModel\(item, session\.me, \[c\.said\], course\.lang, \{ ex: current\.miss\?\.ex, ui \}\)/,
    /drillModel\(step\.item, session\.me, \[\], course\.lang, \{ ex: step\.ex, ui \}\)/]) assert.match(src, re);
});

// ── 4. German senses of the lane's strict check ────────────────────────────────────────────────────────────────────
test('R3-B 4: German SENSES — ihr (you, to several; to her), zu (too; + a verb), doch (softening)', () => {
  for (const [, unit] of SENSES.de) assert.ok(COURSES.de.unitById[unit], unit);
  const de = COURSES.de;
  const W = (key, t, frame, after) => ({ key, t, en: 'x', he: 'x', frame, rank: 1e6, after });
  const drafts = [
    // the frames batch 2 changed or moved, as they were (data/de-words.js), and the like
    W('x_habt', 'habt', 'Wann ___ ihr Zeit?', 'de16'),
    W('x_seid', 'seid', 'Wo ___ ihr jetzt?', 'de16'),
    W('x_sei', 'sei', 'Bitte ___ nett zu ihr.', 'de16'),
    W('x_lang', 'lang', 'Der Film ist zu ___.', 'de16'),
    W('x_dinge', 'Dinge', 'Wir haben viele ___ zu tun.', 'de16'),
    W('x_jeder', 'jeder', 'Das weiß doch ___!', 'de16'),
    // …and at their units, or in the sense taught earlier
    W('x_habt28', 'habt', 'Wann ___ ihr Zeit?', 'de28'),
    W('x_sei29', 'sei', 'Bitte ___ nett zu ihr.', 'de29'),
    W('x_lang24', 'lang', 'Der Film ist zu ___.', 'de24'),
    W('x_jeder22', 'jeder', 'Das weiß doch ___!', 'de22'),
    W('x_doch', 'Zeit', 'Doch, ich habe ___!', 'de16'),         // Doch! after a "no": de14
    W('x_hause', 'Papa', '___ ist heute zu Hause.', 'de16'),     // zu Hause: de15
    W('x_bruder', 'meinem', 'Ich gehe heute zu ___ Bruder.', 'de16'), // zu = to (a person's place): de09
    W('x_name', 'Name', 'Wie ist Ihr ___?', 'de16'),             // Ihr = your, to a stranger: de16
    W('x_zeit', 'Zeit', 'Habt ihr ___?', 'de16'),                // the verb first: still you, to several friends
    W('x_mann', 'Mann', 'Wo arbeitet ihr ___?', 'de16'),          // her husband: no sense to wait for
  ];
  const notes = checkWordsStrict({ ...de, words: [...de.words, ...drafts] });
  const of = (key) => notes.find((n) => n.startsWith(`words ${key}:`)) || '';
  assert.match(of('x_habt'), /"habt ihr" in this sense is taught at de28 — passes from de28/);
  assert.match(of('x_seid'), /"seid ihr" in this sense is taught at de28 — passes from de28/);
  assert.match(of('x_sei'), /"zu ihr" in this sense is taught at de29 — passes from de29/);
  assert.match(of('x_lang'), /"zu lang" in this sense is taught at de24 — passes from de24/);
  assert.match(of('x_dinge'), /"zu tun" in this sense is taught at de39 — passes from de39/);
  assert.match(of('x_jeder'), /"doch" in this sense is taught at de22 — passes from de22/);
  assert.match(of('x_zeit'), /"habt ihr" in this sense is taught at de28 — passes from de28/i);
  for (const ok of ['x_habt28', 'x_sei29', 'x_lang24', 'x_jeder22', 'x_doch', 'x_hause', 'x_bruder', 'x_name', 'x_mann']) assert.equal(of(ok), '', ok);
  // the patterns one by one
  const which = (s) => SENSES.de.filter(([re]) => re.test(s)).map(([, u]) => u).join(',');
  for (const [s, u] of [['Ihr seid nett.', 'de28'], ['Wohin geht ihr?', 'de28'], ['Hallo, ihr zwei!', 'de28'], ['Was macht ihr heute?', 'de28'],
    ['Es geht ihr nicht gut.', 'de29'], ['Wie geht es ihr?', 'de29'], ['Kannst du ihr helfen?', 'de29'], ['Ihr geht es nicht gut.', 'de29'],
    ['Der Pullover ist zu groß.', 'de24'], ['Das ist zu viel für mich.', 'de24'], ['Zu spät!', 'de24'],
    ['Hast du Lust, ins Kino zu gehen?', 'de39'], ['Ich habe vergessen, die Pizza zu bestellen.', 'de39'],
    ['Komm doch mit!', 'de22'], ['Komm doch zu mir!', 'de22'],
    // (the verb first, as a yes / no question asks; a verb that is also er / sie's only where no noun follows: her)
    ['Habt ihr Zeit?', 'de28'], ['Seid ihr müde?', 'de28'], ['Kommt ihr mit?', 'de28'], ['Könnt ihr mir helfen?', 'de28'], ['Wollt ihr einen Kaffee?', 'de28'],
    ['Geht ihr heute ins Kino?', 'de28'], ['Ihr geht nach Hause.', 'de28'], ['Wo wohnt ihr?', 'de28'],
    ['Wo arbeitet ihr Mann?', ''], ['Was macht ihr Bruder?', ''], ['Wo wohnt ihr Freund?', ''], ['Geht ihr Sohn schon zur Schule?', ''],
    ["Ihr geht's nicht gut.", 'de29'], ["Wie geht's ihr?", 'de29'], ["Wie geht's?", ''],
    ['Wie ist Ihr Name?', ''], ['Ist das ihr Bruder?', ''], ['Ich war zu Hause.', ''], ['Ich fahre zu meinen Eltern.', ''], ['Ich gehe zu den Nachbarn.', ''],
    ['Doch, ich habe Zeit!', ''], ['Du kommst nicht? — Doch!', ''], ['Einen Moment … Doch! Ein Zimmer ist frei.', ''], ['Ja doch!', ''], ['Das ist jedoch gut.', '']]) {
    assert.equal(which(s), u, s);
  }
  // the German lane still passes the strict check: no note
  assert.deepEqual(checkWordsStrict(de), []);
});

// ── 5. The words lane's keys ───────────────────────────────────────────────────────────────────────────────────────
test('R3-B 5: data/keys.json holds every words-lane key with its word, and the validator checks it', () => {
  const saved = JSON.parse(read('data/keys.json'));
  for (const c of Object.values(COURSES)) {
    for (const w of c.wordItems) assert.equal(saved[c.id]?.[w.id], keyText(w.t), `${w.id}: recorded with its word`);
    const k = keyProblems(c, saved[c.id]);
    assert.deepEqual(k.errs, [], c.id);
    assert.ok(!k.notes.some((n) => /not in data\/keys\.json yet/.test(n)), `${c.id}: every key recorded`);
  }
  const es = COURSES.es;
  const lane = es.wordItems[0];
  const keys = courseKeys(es);
  assert.equal(keys[lane.id], keyText(lane.t));
  // a word changed under its key fails; a key not recorded yet is a note
  assert.match(keyProblems(es, { ...keys, [lane.id]: 'otra palabra' }).errs.join(), new RegExp(lane.id));
  const { [lane.id]: _, ...without } = keys;
  assert.match(keyProblems(es, without).notes.join(), new RegExp(`1 key\\(s\\) not in data/keys\\.json yet.*${lane.id}`));
});

// ── 6. The catalogue and the README, from the data ─────────────────────────────────────────────────────────────────
test('R3-B 6: js/catalogue.js and the README\'s course sizes say what the data does', async () => {
  assert.deepEqual(CATALOGUE, await catalogueOf());
  const readme = read('README.md');
  const name = { es: 'Spanish', de: 'German', fr: 'French', it: 'Italian', pt: 'Portuguese (Brazil)', ru: 'Russian' };
  for (const c of Object.values(COURSES)) {
    const row = readme.split('\n').find((l) => l.startsWith(`| ${name[c.id]} |`));
    assert.ok(row, c.id);
    const stories = c.units.filter((u) => u.story).length;
    const size = c.id === 'ru'
      ? `${c.units.length} units, ${c.items.length} items, ${stories} unit texts to read, ${c.library.length} graded texts`
      : `${c.units.length} units, ${c.items.length} items, ${stories} conversations, ${c.scenes.length} scenes, ${c.library.length} texts, ${c.wordItems.length} lane words`;
    assert.ok(row.endsWith(`| ${size} |`), `${c.id}: README says "${row.split('|').at(-2).trim()}", the data "${size}"`);
  }
  // the first visit's download, from the lazy-loading measurement
  assert.match(readme, /A first visit downloads about 0\.6 MB .* about 1 MB in all to Home.* about 1\.7 MB in all with one language/s);
});
