// Grading fixes of round 2 found by the content writers, and the Russian spelling rules of units 19–28
// (W1-R; ROADMAP B10 and the PLAN notes). node --test tests/grade2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkTyped, checkSpoken, answerForms, allKnown, nearMiss, regularised } from '../js/grade.js';
import { explainSlips, boundarySlips } from '../js/slips.js';
import { missingMarks, courseNames, punctLevel } from '../js/punct.js';
import { COURSES, otherGender, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { normalize } from '../js/grade.js';

// A heard question answered in the language, as the session grades it (tests/grade.test.mjs does the same).
function answerIt(c, q, input) {
  const C = COURSES[c], item = C.byId[q];
  const answers = answerForms((C.replies[q] || []).flatMap((r) => [r.t, ...r.alt, ...(r.hom || [])]), C.lang);
  const r = checkTyped(input, answers, { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: '', anyNumber: true, ownName: true, slots: true });
  if (r.result !== 'wrong') return 'ok';
  return allKnown(input, C.lexicon, C.lang) && !nearMiss(input, answers, C.lang, { question: item.t }) ? 'free' : 'wrong';
}
const produce = (c, id, input, extra = {}) => {
  const C = COURSES[c], it = C.byId[id];
  return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: it.en, ...extra });
};

test('œ typed as oe is the same letters: counted, like a missing accent', () => {
  assert.equal(produce('fr', 'fr11:un_frere_et_une_soeur', "J'ai un frère et une soeur.").result, 'accent');
  assert.equal(produce('fr', 'fr21:vous_avez_des_oeufs', 'Vous avez des oeufs ?').result, 'accent');
  assert.equal(produce('fr', 'fr11:un_frere_et_une_soeur', "J'ai un frère et une sœur.").result, 'ok');
  // strict accents: still the accent rule (a missing mark), never a typo
  assert.equal(produce('fr', 'fr21:vous_avez_des_oeufs', 'Vous avez des oeufs ?', { strict: true }).result, 'wrong');
});

test('Portuguese answer-it: a verb in the wrong person and a dropped "de" are near misses, a gender is not', () => {
  for (const [q, s] of [
    ['pt16:voce_gosta_de_cerveja', 'Eu gosta de cerveja'], ['pt13:onde_voce_mora', 'Mora em Haifa'], ['pt16:voce_gosta_de_dancar', 'Gosto dançar'],
    ['pt16:o_que_gosta_de_fazer', 'Gosto dançar'], ['pt14:o_senhor_precisa', 'Preciso ajuda'], ['pt14:de_onde_voces_sao', 'A gente somos de Israel'],
  ]) assert.equal(answerIt('pt', q, s), 'wrong', `${q}: ${s}`);
  // the comparison is with a listed answer
  const pt = (q) => answerForms(COURSES.pt.replies[q].flatMap((r) => [r.t, ...r.alt]), 'pt-BR');
  assert.equal(nearMiss('Eu gosta de cerveja', pt('pt16:voce_gosta_de_cerveja'), 'pt-BR', { question: 'Você gosta de cerveja?' }), 'Eu gosto de cerveja.');
  assert.equal(nearMiss('Preciso ajuda', pt('pt14:o_senhor_precisa'), 'pt-BR', { question: 'O senhor precisa de ajuda?' }), 'Preciso de ajuda.');
  assert.equal(nearMiss('A gente somos de Israel', pt('pt14:de_onde_voces_sao'), 'pt-BR', { question: 'De onde vocês são?' }), 'A gente é de Israel.');
  assert.ok(/^Moro em /.test(nearMiss('Mora em Haifa', pt('pt13:onde_voce_mora'), 'pt-BR', { question: 'Onde você mora?' })));
  // a real gender variant stays the learner's own (or right): cansado / cansada, obrigado / obrigada
  const tired = answerForms(['Estou cansado.'], 'pt-BR');
  assert.equal(nearMiss('Estou cansada', tired, 'pt-BR', { question: 'Você está cansado?' }), null);
  assert.equal(nearMiss('Obrigada pela ajuda', answerForms(['Obrigado pela ajuda.'], 'pt-BR'), 'pt-BR', { question: 'Tudo certo?' }), null);
  assert.equal(nearMiss('Sono stanca', answerForms(['Sono stanco.'], 'it-IT'), 'it-IT', { question: 'Sei stanco?' }), null);
  // …also an adjective that opens the answer; a verb or a word that does not agree in its place is still a near miss
  for (const [lang, listed, typed, q] of [['es-ES', 'Listo para salir.', 'Lista para salir', '¿Estás listo?'], ['pt-BR', 'Pronto para sair.', 'Pronta para sair', 'Você está pronto?'],
    ['pt-BR', 'Solteiro, sem filhos.', 'Solteira, sem filhos', 'Você é casado?'], ['it-IT', 'Contento di essere qui.', 'Contenta di essere qui', 'Come stai?'],
    ['es-ES', 'Nuevo en la ciudad.', 'Nueva en la ciudad', '¿Eres de aquí?']]) assert.equal(nearMiss(typed, answerForms([listed], lang), lang, { question: q }), null, typed);
  for (const [lang, listed, typed, q] of [['es-ES', 'Quiero un café.', 'Quiera un café', '¿Qué quieres?'], ['es-ES', 'Claro que sí.', 'Clara que sí', '¿Puedes venir?'],
    ['it-IT', 'Solo andata, grazie.', 'Sola andata, grazie', 'Andata e ritorno?']]) assert.ok(nearMiss(typed, answerForms([listed], lang), lang, { question: q }), typed);
  // answers of the learner's own stay free: a place of their own, a shorter answer, "Sou daqui"
  for (const [q, s] of [['pt13:onde_voce_mora', 'Moro em Ramat Gan'], ['pt13:onde_voce_mora', 'Moro perto daqui'], ['pt02:de_onde', 'Sou daqui'],
    ['pt16:voce_gosta_de_futebol', 'Gosto muito'], ['pt14:de_onde_voces_sao', 'Somos de Haifa']]) {
    assert.notEqual(answerIt('pt', q, s), 'wrong', `${q}: ${s}`);
  }
  // gostar without its "de" only when what follows is plainly the thing liked (an infinitive, an article, the
  // noun the question put after "de"); any other word starts an answer of the learner's own
  for (const s of ['Gosto às vezes', 'Gosto as vezes', 'Não gosto nem um pouco', 'Gosto, claro', 'Gosto sempre', 'Gosto um pouco', 'Gosto mais ou menos', 'Gosto bastante']) {
    assert.equal(answerIt('pt', 'pt16:voce_gosta_de_futebol', s), 'free', s);
  }
  for (const [q, s] of [['pt16:voce_gosta_de_futebol', 'Gosto futebol'], ['pt16:voce_gosta_de_futebol', 'Gosto o futebol'], ['pt16:voce_gosta_de_cerveja', 'Eu gosto cerveja'],
    ['pt16:o_que_gosta_de_fazer', 'Gosto praia'], ['pt16:o_que_gosta_de_fazer', 'Gosto muito dançar'], ['pt16:o_que_gosta_de_fazer', 'Eu gosto falar português'],
    ['pt16:o_que_gosta_de_fazer', 'Gosto ler'], ['pt16:o_que_gosta_de_fazer', 'Gosto ir à praia']]) {
    assert.equal(answerIt('pt', q, s), 'wrong', `${q}: ${s}`);
  }
  assert.equal(nearMiss('Gosto futebol', pt('pt16:voce_gosta_de_futebol'), 'pt-BR', { question: 'Você gosta de futebol?' }), 'Não gosto de futebol.', 'compared with the answer that says it with "de"');
  // the same in the other Romance languages: a dropped preposition, a person that does not agree with its subject
  assert.ok(nearMiss('Vivo Tel Aviv', answerForms(['Vivo en Tel Aviv.'], 'es-ES'), 'es-ES', { question: '¿Dónde vives?' }));
  assert.ok(nearMiss('Io è di Roma', answerForms(['Io sono di Roma.'], 'it-IT'), 'it-IT', { question: 'Di dove sei?' })); // (not "sei": it is also six, and numbers may vary)
  assert.equal(nearMiss('Somos de Israel', answerForms(['Soy de Israel.'], 'es-ES'), 'es-ES', { question: '¿De dónde eres?' }), null, 'no subject: maybe a couple');
  // "con" may go (tres euros cincuenta), and a listed answer is never a near miss
  assert.equal(nearMiss('Tres euros cincuenta', answerForms(['Tres euros con cincuenta.'], 'es-ES'), 'es-ES', { question: '¿Cuánto es?' }), null);
  assert.equal(nearMiss('Je parle un peu français', answerForms(['Je parle un peu de français.', 'Je parle un peu français.'], 'fr-FR'), 'fr-FR', { question: 'Tu parles français ?' }), null);
});

test('French: an added accent that makes another real form is wrong; a real word after an elision is no typo', () => {
  for (const [id, s] of [['fr27:je_me_leve_a_sept_heures', 'Je me levé à sept heures.'], ['fr26:je_t_invite', "Je t'invité !"], ['fr26:ca_marche', 'Ça marché !']]) {
    const r = produce('fr', id, s);
    assert.equal(r.result, 'wrong', s);
    assert.equal(r.why?.code, 'other-word', s);
    assert.ok(r.why.en && /[֐-׿]/.test(r.why.he));
  }
  assert.equal(produce('fr', 'fr27:je_m_habille_et_je_pars', "Je m'habile et je pars au travail.").result, 'wrong');
  // a missing accent is still the warning, and a real slip still a typo
  assert.equal(produce('fr', 'fr27:je_me_leve_a_sept_heures', 'Je me leve a sept heures.').result, 'accent');
  assert.equal(produce('fr', 'fr26:ca_marche', 'Ca marche !').result, 'accent');
  assert.equal(produce('fr', 'fr27:je_m_habille_et_je_pars', "Je m'habillle et je pars au travail.").result, 'typo');
  // Spanish éste, ésta, sólo: an older spelling of the same word (the RAE allows it), still the accent warning
  const es = COURSES.es, bar = es.byId['es53:bar_donde'];
  if (bar) assert.equal(checkTyped('Éste es el bar donde nos conocimos.', [bar.t, ...bar.alt], { lang: es.lang, lexicon: es.lexicon }).result, 'accent');
  for (const [typed, target] of [['Ésta es mi casa.', 'Esta es mi casa.'], ['Sólo quiero un café.', 'Solo quiero un café.']]) {
    assert.equal(checkTyped(typed, [target], { lang: es.lang, lexicon: es.lexicon }).result, 'accent', typed);
  }
  assert.equal(checkTyped('Él está aquí.', ['El está aquí.'], { lang: es.lang, lexicon: es.lexicon }).result, 'wrong', 'él is another word');
});

test('a verb taught as irregular, given its regular ending, is wrong with the reason (narrow)', () => {
  const r = produce('fr', 'fr23:prenez_la_premiere_rue_a_droite', 'Prendez la première rue à droite.');
  assert.equal(r.result, 'wrong');
  assert.equal(r.why?.code, 'irregular');
  assert.match(r.why.en, /prendre/);
  const lex = COURSES.fr.lexicon;
  assert.equal(regularised('comprendons', 'comprenons', 'fr-FR', lex)?.verb, 'comprendre');
  assert.equal(regularised('prendent', 'prennent', 'fr-FR', lex)?.verb, 'prendre');
  assert.equal(regularised('teno', 'tengo', 'es-ES', COURSES.es.lexicon)?.verb, 'tener');
  // not for a regular verb, a real word, or a slip that is something else
  assert.equal(regularised('parlons', 'parlez', 'fr-FR', lex), null);
  assert.equal(regularised('prenons', 'prenez', 'fr-FR', lex), null);
  assert.equal(regularised('tenga', 'tengo', 'es-ES', COURSES.es.lexicon), null);
});

test('French story lines get the other gender also after j\'étais, je me suis … and Désolé', () => {
  const real = (w) => COURSES.fr.lexicon.has(normalize(w, 'fr-FR'));
  const cases = [
    ['Je suis très fatigué.', 'Je suis très fatiguée.'],
    ["Quand j'étais petite, je travaillais avec mon père.", "Quand j'étais petit, je travaillais avec mon père."],
    ["J'étais très fatigué, alors j'ai pris un café.", "J'étais très fatiguée, alors j'ai pris un café."],
    ['Ce matin, je me suis levé tard.', 'Ce matin, je me suis levée tard.'],
    ['Je ne me suis pas levée tôt.', 'Je ne me suis pas levé tôt.'],
    ['Je ne suis pas fatigué.', 'Je ne suis pas fatiguée.'],
    ['Ce soir ? Désolé, je ne peux pas.', 'Ce soir ? Désolée, je ne peux pas.'],
    ['Non, désolée. Il n\'y a pas de table.', 'Non, désolé. Il n\'y a pas de table.'],
  ];
  for (const [a, b] of cases) assert.equal(otherGender('fr', a, real), b, a);
  // never: a participle that does not agree, someone else, a name, the learner addressed
  for (const a of ['Je me suis dit que non.', 'Il est désolé.', 'Je suis Léa.', 'Et toi, Dani, tu es allé où ?', "Je suis d'Israël."]) assert.equal(otherGender('fr', a, real), a, a);
  // every French story line still reads right in the other gender (the patterns that changed it, checked by hand)
  for (const u of COURSES.fr.units) for (const l of u.story?.lines || []) {
    const x = otherGender('fr', l.t, real);
    if (x === l.t) continue;
    assert.equal(x.split(/\s+/).length, l.t.split(/\s+/).length, l.t);
    assert.ok(/(suis|étais|Désolé|désolé)/i.test(l.t), l.t);
  }
});

test('Russian slips of units 19–28: each explained by its rule, and only from its unit on', () => {
  const ru = COURSES.ru;
  const why = (typed, target, unit, st) => explainSlips(ru, [{ typed, target, st }], { unit }).map((x) => x.unit);
  const rules = [
    ['ru19', [['девочька', 'девочка'], ['ночьной', 'ночной'], ['женьщина', 'женщина'], ['поньчик', 'пончик'], ['помощьник', 'помощник']]],
    ['ru20', [['безплатно', 'бесплатно'], ['разписание', 'расписание'], ['зделать', 'сделать'], ['бесопасно', 'безопасно'], ['черезчур', 'чересчур'],
      ['взпомнить', 'вспомнить'], ['расказать', 'рассказать'], ['бесонница', 'бессонница']]],
    ['ru21', [['кожанная', 'кожаная'], ['куринный', 'куриный'], ['деревяный', 'деревянный'], ['осений', 'осенний'], ['современый', 'современный']]],
    ['ru24', [['жолтый', 'жёлтый'], ['шол', 'шёл'], ['чорный', 'чёрный'], ['ножём', 'ножом'], ['чужёй', 'чужой'], ['пирожёк', 'пирожок']]],
  ];
  for (const [unit, list] of rules) {
    if (!ru.slips[unit]) continue;
    for (const [a, b] of list) {
      assert.deepEqual(why(a, b, unit), [unit], `${a} → ${b}`);
      assert.deepEqual(why(a, b), [unit], `${a} → ${b} (no unit given)`);
      assert.deepEqual(why(a, b, 'ru10').includes(unit), false, `${a}: not before ${unit}`);
    }
  }
  // ru24 is checked before the stressed-vowel exit: a stress mark on the ё does not hide it
  if (ru.slips.ru24) assert.deepEqual(why('жолтый', 'жёлтый', 'ru24', 'жёлтый'), ['ru24']);
  // a root is not a prefix: низкий keeps its final-consonant rule
  assert.deepEqual(why('нискиф', 'низкий'), ['ru09']);
  assert.deepEqual(why('росия', 'россия'), ['ru15'], 'Россия is no prefix');
  // units 25–28, once the course has them: the item's own unit names the ending
  const later = [['ru25', 'хорошем', 'хорошим'], ['ru25', 'новам', 'новом'], ['ru26', 'яблоков', 'яблок'], ['ru26', 'месяцов', 'месяцев'],
    ['ru27', 'подругай', 'подругой'], ['ru27', 'мужом', 'мужем'], ['ru27', 'врачем', 'врачом'], ['ru28', 'училася', 'училась'], ['ru28', 'волнуйсь', 'волнуйся']];
  for (const [unit, a, b] of later) if (ru.slips[unit] && ru.unitById[unit]) assert.deepEqual(why(a, b, unit), [unit], `${a} → ${b}`);
  // …and before them the older rule still speaks (ru17 for an unstressed ending)
  assert.deepEqual(why('мамай', 'мамой', 'ru17'), ['ru17']);
  // a course without those lines falls back to the older rule instead of saying nothing
  const old = { ...ru, slips: Object.fromEntries(Object.entries(ru.slips).filter(([k]) => !['ru25', 'ru27'].includes(k))) };
  assert.deepEqual(explainSlips(old, [{ typed: 'хорошем', target: 'хорошим' }], { unit: 'ru25' }).map((x) => x.unit), ['ru17']);
});

test('Russian word boundaries: a dropped hyphen and "вообщем" are unit 23, once reached', () => {
  const ru = COURSES.ru;
  const b = (input, target, unit) => boundarySlips(ru, input, target, { unit }).map((x) => x.unit);
  for (const [input, target] of [['мы опоздали изза пробки', 'Мы опоздали из-за пробки.'], ['мы опоздали из за пробки', 'Мы опоздали из-за пробки.'],
    ['что то случилось', 'Что-то случилось?'], ['наконец то', 'Наконец-то!'], ['вообщем всё хорошо', 'В общем, всё хорошо.'], ['я вообщем не понимаю', 'Я вообще не понимаю.']]) {
    assert.deepEqual(b(input, target, 'ru23'), ['ru23'], input);
    assert.deepEqual(b(input, target, 'ru10'), [], `${input}: not before unit 23`);
  }
  assert.deepEqual(b('Мы опоздали из-за пробки', 'Мы опоздали из-за пробки.', 'ru23'), []);
  // the session names a hyphenated word itself: with hyphens off, a dropped hyphen is not explained twice
  assert.deepEqual(boundarySlips(ru, 'кто то', 'кто-то', { unit: 'ru30', hyphens: false }), []);
  assert.deepEqual(boundarySlips(ru, 'вообщем всё хорошо', 'В общем, всё хорошо.', { unit: 'ru30', hyphens: false }).map((x) => x.unit), ['ru23']);
  assert.deepEqual(b('я незнаю', 'Я не знаю.', 'ru22'), ['ru22']);
});

test('Russian punctuation and capitals: a warning before unit 16, wrong from there on, never in speech', () => {
  const ru = COURSES.ru;
  const typed = (input, target, unit) => checkTyped(input, [target], { lang: ru.lang, lexicon: ru.lexicon, typos: false, hyphens: true, punct: { course: ru, unit } });
  // from unit 16 on: wrong, with the reason
  for (const [input, target, kind] of [
    ['Я думаю что он прав.', 'Я думаю, что он прав.', 'comma'], ['Я хочу но не могу', 'Я хочу, но не могу.', 'comma'], ['Напиши когда будешь дома', 'Напиши, когда будешь дома.', 'comma'],
    ['Привет как дела?', 'Привет, как дела?', 'greeting'], ['привет, как дела?', 'Привет, как дела?', 'capital'],
  ]) {
    const r = typed(input, target, 'ru16');
    assert.equal(r.result, 'wrong', input);
    assert.equal(r.why?.code, 'punct', input);
    assert.ok(r.why.kinds.includes(kind), `${input}: ${r.why.kinds}`);
    assert.ok(r.why.en && /[֐-׿]/.test(r.why.he), input);
  }
  // before unit 16: counted, rated below a clean answer ('spelling'), with a note
  const early = typed('это мама', 'Это мама.', 'ru02');
  assert.equal(early.result, 'spelling');
  assert.equal(early.note?.code, 'punct');
  assert.deepEqual(early.note.kinds, ['capital']);
  // right as written: unchanged
  assert.equal(typed('Я думаю, что он прав.', 'Я думаю, что он прав.', 'ru16').result, 'ok');
  assert.equal(typed('Это мама', 'Это мама.', 'ru02').result, 'ok');
  // a word item has no capital to ask for; an alternative answer is checked against itself
  assert.equal(typed('мама', 'мама', 'ru01').result, 'ok');
  assert.equal(checkTyped('Я думаю, он прав.', ['Я думаю, что он прав.', 'Я думаю, он прав.'], { lang: ru.lang, lexicon: ru.lexicon, typos: false, punct: { course: ru, unit: 'ru16' } }).result, 'ok');
  // a comma the target does not have is never asked for, nor one of another kind (a list, two clauses)
  assert.equal(typed('Я опаздываю извини.', 'Я опаздываю, извини.', 'ru16').result, 'ok');
  // a wrong word stays wrong for its own reason
  assert.equal(typed('Я думаю что он прав', 'Я знаю, что он прав.', 'ru16').why, undefined);
  // speech: no commas from a recogniser, so no check
  assert.ok(checkSpoken(['я думаю что он прав'], ['Я думаю, что он прав.'], ru.lang, ru.lexicon).ok);
  // other courses: no check, whatever is passed
  assert.equal(checkTyped('quiero un café', ['Quiero un café.'], { lang: 'es-ES', lexicon: COURSES.es.lexicon, punct: { course: COURSES.es, unit: 'es04' } }).result, 'ok');
});

test('Russian quoted speech starts with a capital, and a name used in address is set off wherever it stands', () => {
  const ru = COURSES.ru;
  const typed = (input, target, unit) => checkTyped(input, [target], { lang: ru.lang, lexicon: ru.lexicon, typos: false, punct: { course: ru, unit } });
  // the first word of a quote is no name: "Quoted speech starts with a capital letter"
  for (const [input, target, word] of [['Папа сказал молодец!', 'Папа сказал: «Молодец!»', 'Молодец'], ['Он сказал: «я дома».', 'Он сказал: «Я дома».', 'Я'],
    ['Мама спросила: «ты дома?»', 'Мама спросила: «Ты дома?»', 'Ты'], ['Он сказал: — я дома.', 'Он сказал: — Я дома.', 'Я']]) {
    const r = typed(input, target, 'ru30');
    assert.equal(r.result, 'wrong', input);
    // (and from unit 30 the quotation marks themselves: an answer typed without any is told so too)
    assert.deepEqual(r.why.kinds, /[«»"„“”]/.test(input) || !/[«»]/.test(target) ? ['quote'] : ['quote', 'quotes'], input);
    assert.ok(r.why.en.includes(`[[${word}]]`) && /Quoted speech/.test(r.why.en) && /[֐-׿]/.test(r.why.he), r.why.en);
  }
  for (const id of ['ru30:papa_skazal_molodets', 'ru30:ya_doma_skazal_on', 'ru30:ty_doma_sprosila_mama']) {
    const it = ru.byId[id];
    if (!it) continue;
    const r = checkTyped(it.t.toLowerCase(), [it.t, ...it.alt], { lang: ru.lang, lexicon: ru.lexicon, typos: false, punct: { course: ru, unit: it.unit } });
    assert.ok(!r.why?.kinds?.includes('name'), `${id}: ${r.why?.en}`);
  }
  // a closing quote, and a word after "?" in quoted speech, ask for nothing
  assert.equal(typed('«Кто там?» — спросил дедушка.', '«Кто там?» — спросил дедушка.', 'ru30').result, 'ok');
  // address: both commas, in the middle of a sentence too, named by the word between them
  const marks = (input, target) => missingMarks(input, target, { names: courseNames(ru) }).map((x) => `${x.kind}:${x.word}`);
  assert.deepEqual(marks('Я дома мама не волнуйся', 'Я дома, мама, не волнуйся.'), ['address:мама']);
  assert.deepEqual(marks('Я дома, мама не волнуйся', 'Я дома, мама, не волнуйся.'), ['address:мама']);
  assert.deepEqual(marks('Спасибо Аня всё хорошо', 'Спасибо, Аня, всё хорошо.'), ['address:Аня']);
  assert.deepEqual(marks('Спасибо, Аня всё хорошо', 'Спасибо, Аня, всё хорошо.'), ['address:Аня'], 'the closing comma is asked for');
  assert.deepEqual(marks('Слушай Даня ты где?', 'Слушай, Даня, ты где?'), ['address:Даня'], 'слушай is no name');
  assert.deepEqual(marks('Слушай ты где?', 'Слушай, ты где?'), [], 'a capital at the start of a sentence makes no name');
  assert.deepEqual(marks('Аня ты спишь?', 'Аня, ты спишь?'), ['address:Аня'], 'a name of the course at the start');
  assert.deepEqual(marks('Привет как дела?', 'Привет, как дела?'), ['greeting:Привет']);
  assert.equal(typed('Дети идите ужинать!', 'Дети, идите ужинать!', 'ru29').why?.kinds?.[0], 'address');
  // the polite Вы of a letter (unit 31) is no name; a date or an address after a comma calls no one; an
  // abbreviation's dot ends no sentence (ул. Герцля), and after it a capital is a name or a new sentence
  for (const [input, target] of [['Как у вас дела?', 'Как у Вас дела?'], ['Спасибо вам за письмо.', 'Спасибо Вам за письмо.'], ['Жду вашего ответа.', 'Жду Вашего ответа.']]) {
    const r = typed(input, target, 'ru31');
    assert.deepEqual(r.why?.kinds, ['polite'], input);
    assert.ok(/polite \[\[Вы\]\]/.test(r.why.en) && /[֐-׿]/.test(r.why.he), r.why.en);
  }
  assert.ok(!courseNames(ru).has('вас') && !courseNames(ru).has('вы'));
  assert.deepEqual(marks('Хайфа 12 ноября 2026 г.', 'Хайфа, 12 ноября 2026 г.'), []);
  assert.deepEqual(marks('ул. Герцля д. 5 кв. 12', 'ул. Герцля, д. 5, кв. 12'), []);
  assert.deepEqual(marks('ул. герцля, д. 5, кв. 12', 'ул. Герцля, д. 5, кв. 12'), ['name:Герцля']);
  assert.deepEqual(marks('Купи хлеб и т. д. потом позвони.', 'Купи хлеб и т. д. Потом позвони.'), ['capital:потом']);
  assert.deepEqual(marks('Не приду, т. е. завтра.', 'Не приду, т. е. завтра.'), []);
  assert.deepEqual(marks('Я позвоню им. они ждут.', 'Я позвоню им. Они ждут.'), ['capital:они'], 'им is a word, not an abbreviation');
  // every target of the course, typed as it is written, is never flagged
  const names = courseNames(ru);
  for (const it of ru.items) for (const t of [it.t, ...(it.alt || [])]) {
    const p = punctLevel(ru, it.unit) || {};
    assert.deepEqual(missingMarks(t, t, { names, little: p.little, questions: p.questions }), [], t);
  }
});
