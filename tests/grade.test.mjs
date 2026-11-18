// Grading fixes of round 2 (ROADMAP §A: A3–A7). node --test tests/grade.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkTyped, checkSpoken, answerForms, allKnown, nearMiss, diffWords, SOUND_NOTES } from '../js/grade.js';
import { explainSlips, boundarySlips } from '../js/slips.js';
import { COURSES, pickLines, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { words } from '../js/grade.js';

// A heard question answered in the language, as the session grades it: right, wrong, or the learner's own
// (real words, not on the list: compared by the learner, js/views/session.js).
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

test('A3: a listed answer missed by a learner who reached for it is wrong, not "your own answer"', () => {
  // the five answers Noa gave to ¿Tienes hambre? (sim-spanish)
  for (const s of ['Estoy hambre', 'No hambre', 'No soy hambre', 'Tengo no hambre', 'Hambre sí']) {
    assert.equal(answerIt('es', 'es05:tienes_hambre', s), 'wrong', s);
  }
  // …while answers of the learner's own still go to the self-check
  for (const s of ['Sí, un poco', 'Tengo sed', 'Tengo mucha hambre', 'Tengo hambre, quiero comer']) assert.equal(answerIt('es', 'es05:tienes_hambre', s), 'free', s);
  // a question word is answered with just the thing: "Un café" answers ¿Qué quieres?; a new word is the learner's own
  for (const s of ['Un café', 'Quiero agua', 'Quiero un té']) assert.equal(answerIt('es', 'es04:que_quieres', s), 'free', s);
  assert.equal(answerIt('es', 'es02:de_donde_eres', 'Estoy de Israel'), 'wrong');
  // the same in the other languages: être / avoir, essere / avere / stare, ser / estar, sein / haben
  assert.equal(answerIt('fr', 'fr05:tu_as_faim', 'Je suis faim'), 'wrong');
  assert.equal(answerIt('it', 'it05:hai_fame', 'Sono fame'), 'wrong');
  assert.equal(answerIt('it', 'it05:hai_fame', 'No fame'), 'wrong');
  assert.equal(answerIt('pt', 'pt03:tudo_bem', 'Sou cansada'), 'wrong');
  assert.equal(answerIt('de', 'de05:hast_du_hunger', 'Nein, Hunger'), 'wrong');
  // another form of the same verb is no swap (tô is estou)
  const pt = answerForms(['Estou cansada.'], 'pt-BR');
  assert.equal(nearMiss('Tô cansada', pt, 'pt-BR', { question: 'Você está cansada?' }), null);
  assert.ok(nearMiss('Sou cansada', pt, 'pt-BR', { question: 'Você está cansada?' }));
  // a listed answer negated, and two listed answers in a row, are the learner's own
  const es = answerForms(['Quiero comer.', 'Tengo hambre.'], 'es-ES');
  assert.equal(nearMiss('Tengo hambre, no quiero comer', es, 'es-ES', { question: '¿Tienes hambre?' }), null);
  assert.equal(nearMiss('Quiero comer, tengo hambre', es, 'es-ES', { question: '¿Tienes hambre?' }), null);
  // the answer to compare with is a listed one
  assert.equal(nearMiss('Estoy hambre', answerForms(['Tengo hambre.', 'Quiero comer.'], 'es-ES'), 'es-ES', { question: '¿Tienes hambre?' }), 'Tengo hambre.');
  // narrow (review of W0-B): a short answer without its verb is how people answer — only a "have" idiom's
  // bare noun is the trap; and words in another order are wrong only when a negation left its place
  for (const [c, q, s] of [['es', 'es11:tienes_hijos', 'Sí, dos hijos'], ['es', 'es02:eres_de_aqui', 'No, de Israel'],
    ['de', 'de05:hast_du_zeit', 'Nein, keine Zeit'], ['de', 'de04:moechtest_du_ein_bier', 'Ja, ein Bier'], ['de', 'de03:bist_du_muede', 'Nein, nicht müde'],
    ['pt', 'pt12:voce_tem_filhos', 'Sim, dois filhos'], ['it', 'it02:sei_di_qui', 'No, di Tel Aviv'], ['es', 'es05:tienes_hambre', 'Sí, tengo'],
    ['es', 'es12:puedes_venir', 'No puedo mañana'], ['it', 'it15:domani_alle_otto_va_bene', 'Non posso domani'],
    ['it', 'it15:che_giorno_e_oggi', 'È venerdì oggi'], ['es', 'es21:que_dia', 'Es miércoles hoy'], ['pt', 'pt15:que_dia_e_hoje', 'É sexta hoje']]) {
    assert.equal(answerIt(c, q, s), 'free', `${q}: ${s}`);
  }
  for (const [c, q, s] of [['fr', 'fr05:tu_as_faim', 'Oui, faim'], ['it', 'it05:hai_fame', 'Ho non fame'], ['de', 'de03:bist_du_muede', 'Ich nicht bin müde']]) {
    assert.equal(answerIt(c, q, s), 'wrong', `${q}: ${s}`);
  }
  const yn = { question: '¿Tienes hijos?' };
  // a number, an article, "none" or "much" after a dropped "have" is an answer of its own
  for (const s of ['Sí, uno', 'Sí, una', 'Sí, muchos']) assert.equal(nearMiss(s, answerForms(['Tengo uno.', 'Tengo una.', 'Tengo muchos.'], 'es-ES'), 'es-ES', yn), null, s);
  assert.equal(nearMiss('Nein, keine', answerForms(['Ich habe keine.'], 'de-DE'), 'de-DE', { question: 'Hast du Kinder?' }), null);
  // the no of "No, gracias" is an answer, not a negation; Brazilian "Sei não" for "Não sei" is right
  assert.equal(nearMiss('Gracias no', answerForms(['No, gracias.'], 'es-ES'), 'es-ES', { question: '¿Quieres más?' }), null);
  assert.equal(nearMiss('Sei não', answerForms(['Não sei.'], 'pt-BR'), 'pt-BR', { question: 'Você sabe?' }), null);
  assert.equal(nearMiss('Je ne pas suis fatigué', answerForms(['Je ne suis pas fatigué.'], 'fr-FR'), 'fr-FR', { question: 'Tu es fatigué ?' }), 'Je ne suis pas fatigué.');
});

test('A4: a finger slip anywhere is a typo; Italian and Portuguese sound slips are wrong, with the reason', () => {
  for (const s of ['Bueons días', 'Buenso días', 'Buenoss días']) assert.equal(produce('es', 'es01:buenos_dias', s).result, 'typo', s);
  const ciamo = produce('it', 'it02:mi_chiamo', 'Mi ciamo Dani');
  assert.equal(ciamo.result, 'wrong');
  assert.equal(ciamo.why?.code, 'it-ch');
  const vorei = produce('it', 'it04:vorrei_un_caffe', 'Vorei un caffè');
  assert.equal(vorei.result, 'wrong');
  assert.equal(vorei.why?.code, 'it-double');
  assert.ok(vorei.why.en && /[֐-׿]/.test(vorei.why.he));
  // a double is heard between vowels only: elsewhere a doubled letter is still a finger slip
  const it = (a, b) => checkTyped(a, [b], { lang: 'it-IT', lexicon: new Set() }).result;
  assert.equal(it('Che bela città', 'Che bella città'), 'wrong');
  // …and z between vowels is always said long, one z or two: it sounds right, only the spelling is off
  for (const [a, b] of [['Grazzie', 'Grazie'], ['Una piza', 'Una pizza'], ['Azzione', 'Azione']]) {
    const r = checkTyped(a, [b], { lang: 'it-IT', lexicon: new Set() });
    assert.equal(r.result, 'spelling', a);
    assert.equal(r.why, undefined, a);
  }
  assert.equal(it('Grrazie', 'Grazie'), 'typo');
  assert.equal(it('Buonngiorno', 'Buongiorno'), 'typo');
  assert.equal(it('Arivederci', 'Arrivederci'), 'wrong');
  // Portuguese r / rr, s / ss, lh / nh / l
  const none = new Set(), pt = (a, b) => checkTyped(a, [b], { lang: 'pt-BR', lexicon: none });
  assert.equal(pt('Tenho um caro', 'Tenho um carro.').why?.code, 'pt-rr');
  assert.equal(pt('Uma masa grande', 'Uma massa grande.').why?.code, 'pt-ss');
  assert.equal(pt('Meu filo', 'Meu filho.').why?.code, 'pt-lh');
  assert.equal(pt('Um vilho tinto', 'Um vinho tinto.').why?.code, 'pt-lh');
  for (const [a, b] of [['Tenho um caro', 'Tenho um carro.'], ['Meu filo', 'Meu filho.']]) assert.equal(pt(a, b).result, 'wrong');
  assert.ok(Object.values(SOUND_NOTES).every((n) => n.en && /[֐-׿]/.test(n.he)));
  // still: a typed word that is a word of the language is never a slip, and two vowels swapped are not one
  const es = (a, b, lexicon = none) => checkTyped(a, [b], { lang: 'es-ES', lexicon }).result;
  assert.equal(es('Tengo hamber', 'Tengo hambre'), 'typo');
  assert.equal(es('Tengo hamber', 'Tengo hambre', new Set(['hamber'])), 'wrong');
  assert.equal(es('Son las sies', 'Son las seis'), 'wrong');
  assert.equal(es('Trabaho mucho', 'Trabajo mucho.'), 'wrong', 'a changed letter at the end is still no slip');
  assert.equal(es('Vivo en Tel Aviv', 'Vivo en Tel Aviv.'), 'ok');
  // and Spanish keeps its typo for a doubled consonant elsewhere (Italian only is strict about it)
  assert.equal(es('Es possible', 'Es posible.'), 'typo');
});

test('A5: a polite word at the edge of an exact answer, and digits, are right — with a note', () => {
  // (digits count as 'spelling': the answer reads right, the word is still to learn — rated below a clean answer)
  const cases = [
    ['es', 'es04:quiero_cafe', 'Quiero un café, por favor', 'polite', 'ok'],
    ['es', 'es01:gracias', 'Muchas gracias', 'polite', 'ok'],
    ['fr', 'fr03:tres_bien', 'Très bien, merci.', 'polite', 'ok'],
    ['it', 'it08:dove_e_il_bagno', "Scusi, dov'è il bagno?", 'polite', 'ok'],
    ['fr', 'fr06:ca_coute_cinq_euros', 'Ça coûte 5 euros.', 'digits', 'spelling'],
  ];
  for (const [c, id, s, code, result] of cases) {
    const r = produce(c, id, s);
    assert.equal(r.result, result, s);
    assert.equal(r.note?.code, code, s);
    assert.ok(r.note.en && /[֐-׿]/.test(r.note.he), `${s}: a note in both languages`);
  }
  assert.match(produce('fr', 'fr06:ca_coute_cinq_euros', 'Ça coûte 5 euros.').note.en, /cinq/);
  assert.ok(checkSpoken(['quiero un café por favor'], ['Quiero un café.'], 'es-ES', COURSES.es.lexicon).ok, 'spoken too');
  // narrow: only at the edges of an otherwise exact answer of two words or more
  const none = new Set(), o = { lang: 'es-ES', lexicon: none };
  assert.equal(checkTyped('Quiero una café, por favor', ['Quiero un café.'], o).result, 'wrong');
  assert.equal(checkTyped('Quiero por favor un café', ['Quiero un café.'], o).result, 'wrong');
  assert.equal(checkTyped('Pues bueno', ['Bueno.'], o).result, 'wrong');
  assert.equal(checkTyped('Quiero un café, por favor', ['Quiero un café.'], { ...o, pronouns: false }).result, 'wrong', 'dictation: a word that was not said');
  assert.equal(checkTyped('Non, oui', ['Oui.'], { lang: 'fr-FR', lexicon: none }).result, 'wrong');
  assert.equal(checkTyped('Oui, je ne parle pas français', ['Je ne parle pas français.'], { lang: 'fr-FR', lexicon: none }).result, 'wrong', 'no yes before a no');
  assert.equal(checkTyped('Ja, ich spreche Deutsch', ['Ich spreche Deutsch.'], { lang: 'de-DE', lexicon: none }).result, 'ok');
  // dictation: the number word was what was said
  assert.equal(produce('es', 'es06:uno_dos_tres', 'uno, 2, 3', { pronouns: false }).result, 'wrong');
  // a literacy course: writing the number is the skill
  assert.equal(checkTyped('Мне 5 лет', ['Мне пять лет.'], { lang: 'ru-RU', lexicon: COURSES.ru.lexicon, typos: false }).result, 'wrong');
});

test('A6: Russian slips — the hush rule first, ц, ъ / ь, -тся as ца, word boundaries once taught', () => {
  const ru = COURSES.ru;
  const why = (typed, target, st) => explainSlips(ru, [{ typed, target, st }]).map((x) => x.unit);
  // a stressed vowel slip after ж ш ч щ is still the жи–ши rule (sim-russian: машына, хочю, ищю)
  assert.deepEqual(why('машына', 'машина', 'маши́на'), ['ru10']);
  assert.deepEqual(why('хочю', 'хочу', 'хочу́'), ['ru10']);
  assert.deepEqual(why('ищю', 'ищу', 'ищу́'), ['ru10']);
  // ц is not a hushing letter: цирк / цыган are learned with the word
  assert.deepEqual(why('цырк', 'цирк'), ['ru15']);
  assert.deepEqual(why('цыпленок', 'цыплёнок').includes('ru10'), false);
  // ь for ъ, and the other way round
  assert.deepEqual(why('сьел', 'съел'), ['ru06']);
  assert.deepEqual(why('подьезд', 'подъезд', 'подъе́зд'), ['ru06']);
  // -тся / -ться written as heard
  for (const [a, b] of [['нравица', 'нравится'], ['учица', 'учиться'], ['нравитса', 'нравится']]) assert.deepEqual(why(a, b), ['ru12'], a);
  // the rules that held before still hold
  assert.deepEqual(why('жыть', 'жить'), ['ru10']);
  assert.deepEqual(why('рабите', 'работе', 'рабо́те'), [], 'a slip in a stressed vowel is no rule');
  // word boundaries: nothing until the course teaches them (ru22, ru23)
  assert.deepEqual(boundarySlips(ru, 'я незнаю', 'Я не знаю.'), ru.slips.ru22 ? [{ unit: 'ru22', text: { en: ru.slips.ru22.en, he: ru.slips.ru22.he } }] : []);
  const taught = { slips: { ru22: { en: 'не apart', he: 'לא' }, ru23: { en: 'glue', he: 'ד' } } };
  assert.deepEqual(boundarySlips(taught, 'я незнаю', 'Я не знаю.').map((x) => x.unit), ['ru22']);
  assert.deepEqual(boundarySlips(taught, 'это не плохо', 'Это неплохо.').map((x) => x.unit), ['ru22']);
  assert.deepEqual(boundarySlips(taught, 'я вшколе', 'Я в школе.').map((x) => x.unit), ['ru23']);
  assert.deepEqual(boundarySlips(taught, 'мы в месте', 'Мы вместе.').map((x) => x.unit), ['ru23']);
  assert.deepEqual(boundarySlips(taught, 'я не знаю', 'Я не знаю.'), []);
  // the session's comparison still pairs the misspelled word with its target
  assert.equal(diffWords('я хочю чай', 'Я хочу чай.', 'ru-RU', { strict: true }).target.find((w) => w.typed)?.typed, 'хочю');
});

test('A7: conversation lines worth saying come back; lines that only work inside the scene do not', () => {
  const es = COURSES.es;
  const toks = (t) => words(t, es.lang).split(' ').filter(Boolean);
  for (const id of ['es01', 'es02', 'es03', 'es04', 'es05']) {
    const u = es.unitById[id], lines = u.story.lines;
    assert.ok(u.transfer.length >= 2, `${id}: at least two lines`);
    for (const it of u.transfer) {
      const i = Number(it.id.split(':~')[1]), l = lines[i];
      // not a line that starts by asking back the line before ("¿Buenos días? No, Luis. ¡Buenas tardes!")
      const first = l.t.split(/(?<=[.!?…])\s+/)[0];
      const prev = new Set(i ? toks(lines[i - 1].t) : []);
      const echo = /\?\s*$/.test(first) && toks(first).every((w) => prev.has(w)) && toks(l.t).length - toks(first).length < 4;
      assert.ok(!echo, `${id}: "${l.t}" only asks back`);
      // not mostly names ("¡Dani, por favor!"), not a pronoun asked back ("¿Yo? No, Luis…")
      const people = new Set(lines.map((x) => toks(x.who || '')[0]));
      assert.ok(toks(l.t).filter((w) => people.has(w)).length * 3 < toks(l.t).length, `${id}: "${l.t}" is mostly names`);
      assert.ok(!/^¿(Yo|Tú)\?/.test(l.t), `${id}: "${l.t}"`);
    }
  }
  // es01: the two greetings asked back are left out, the farewells kept
  const es01 = es.unitById.es01.transfer.map((t) => t.t);
  assert.ok(!es01.some((t) => /^¿Buenas (tardes|noches)\?/.test(t)), es01.join(' | '));
  // a line flagged use: true comes first, even one the scoring would leave out
  const unit = es.unitById.es04;
  const flagged = { ...unit, story: { ...unit.story, lines: unit.story.lines.map((l, i) => (i === unit.story.lines.length - 1 ? { ...l, use: true } : l)) } };
  const picked = pickLines(flagged, es, es.lang);
  assert.ok(picked.some((x) => x.i === unit.story.lines.length - 1), 'the flagged line is taken');
  assert.ok(picked.length <= 3);
  // up to five flagged lines; nx never
  const many = { ...unit, story: { ...unit.story, lines: unit.story.lines.map((l, i) => ({ ...l, use: true, nx: i === 0 })) } };
  const all = pickLines(many, es, es.lang);
  assert.ok(all.length === 5 && !all.some((x) => x.i === 0));
});
