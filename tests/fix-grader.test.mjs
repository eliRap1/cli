// Review round 2, package 1: the grader and the scenes take what the course teaches, and the courses build fast.
// node --test tests/fix-grader.test.mjs
//   · start-up: the pre-checks that keep js/courses.js from building every course's patterns on every line change no
//     wording (built both ways), and the items and conversation lines hash as they did before them;
//   · scenes: a taught item's other wording inside a listed answer, French without "ne", the learner's own gender, a
//     listed answer without its polite word (but for one the turn asks for: "Thank them…"), two answers joined
//     ("Grazie e arrivederci!", and said: "no gracias adiós"), a phone number of any word count — all right; a place of
//     one's own only where the turn asks for one, or for the stand-in Israel / Tel Aviv; the phone's "Auf
//     Wiederhören!" joins no answer face to face; the sieve that keeps grading a turn of a thousand answers fast never changes a verdict, and
//     the worst turn grades a wrong answer, far off or a near miss, in 300 ms;
//   · Spanish "Perdón," / "Disculpa," / "Disculpe," before an answer, and a greeting before them; Russian punctuation
//     (a stop with a capital for a comma after a greeting, a call or a little word opening the sentence — never a
//     joining word's or a question's comma; no capital after an added pronoun, but after two sentences run together;
//     "вам" for "Вам", quotation marks from unit 30), ё typed as е;
//   · role-play: the line in its listed and found wordings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

import { COURSES, buildCourse, lineTargets, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import * as S from '../js/scenes.js';
import { checkTyped, checkSpoken, politeBare, sieveKeys, sieveInput, sievePasses, words } from '../js/grade.js';
import { missingMarks } from '../js/punct.js';

const md5 = (x) => createHash('md5').update(x).digest('hex');
const load = async (p) => { try { return (await import(`../data/${p}`)).default; } catch { return null; } };
// What a course's items and conversation lines hash to (ids, targets, wordings), as review round 2 measured it.
function outputHash(c) {
  const h = createHash('md5');
  for (const it of c.items) h.update(JSON.stringify([it.id, it.t, it.alt || null, it.x || null]));
  for (const u of c.units) for (const t of u.transfer || []) h.update(JSON.stringify([t.id, t.t, t.alt]));
  return h.digest('hex');
}
// …and what they are built from (units, teaching order, conversations, word forms). The words lane was in the
// snapshot as an empty list; it builds no item and no conversation line (its words are items of their own, outside
// course.items), so it is held at the snapshot's [] here: a lane being filled does not stop the comparison.
async function inputHash(id) {
  const raw = await load(`${id}.js`), more = await load(`${id}2.js`);
  return md5(JSON.stringify([raw.units, raw.order || null, more?.units || null, JSON.parse(JSON.stringify(await load(`${id}-stories.js`), (k, v) => (k === 'hf' || k === 'hm' ? undefined : v))), await load(`forms/${id}.js`), []]));
}

// ── Start-up ─────────────────────────────────────────────────────────────────────────────────────────────
test('start-up: the pre-checks of a line\'s other wordings change none of them (every course built both ways)', async () => {
  for (const id of ['es', 'de', 'fr', 'it', 'pt', 'ru']) {
    const raw = await load(`${id}.js`);
    const fast = buildCourse(raw), all = buildCourse(raw, { scanAll: true });
    assert.equal(outputHash(fast), outputHash(all), id);
    assert.deepEqual(fast.transfer.map((t) => [t.id, t.alt]), all.transfer.map((t) => [t.id, t.alt]), id);
    // (and a scene's answers, with the larger cap: the same wordings)
    const answers = (fast.scenes || []).flatMap((sc) => sc.turns.flatMap((tu) => tu.accept.filter((a) => a && typeof a.t === 'string').map((a) => a.t))).slice(0, 60);
    for (const a of answers) assert.deepEqual(fast.lineVariants(a), all.lineVariants(a), a);
  }
});

// Measured before the pre-checks (HEAD 49a0f8b, review round 2): [what the course is built from, what it builds].
const BEFORE = {
  es: ['d92451aacc90d1c2078c8187a2572c14', '50ac34fdf07a338a9cd0e16c2971f080'], de: ['0711ca07dacf642ffcaea90e89caed99', '950ee5bf4977f455a834dee92dde746e'],
  fr: ['0951b9efee23e03f713d8c582d9eebab', '537de19cc5f62cb5b35e8aa4da7cd802'], it: ['ef0e9ae7b10e7613e257c90a6c01b569', 'ede86aafd8ff3636f30b84e7f2f28609'],
  pt: ['5028d04754fd3f80ee6bed8d2c33daf2', '51e32edc988383d6086804afc58894a0'], ru: ['9211e57931f0301cceeb09b4f939e6cf', '28d1183c8d7342e37f9d05d0f34aaa50'],
};
test('start-up: every course whose data is as it was builds the same items and conversation lines as before', async (t) => {
  let compared = 0;
  for (const [id, [input, output]] of Object.entries(BEFORE)) {
    // (a course whose content has changed since builds other lines: the test above covers it)
    if ((await inputHash(id)) !== input) { t.diagnostic(`${id}: content changed since the snapshot, compared both ways above only`); continue; }
    assert.equal(outputHash(COURSES[id]), output, id);
    compared++;
  }
  // (content packages change courses after this snapshot: those are compared both ways above)
  assert.ok(compared >= 1, `${compared} courses compared with the snapshot`);
});

// ── Spanish "Perdón," ────────────────────────────────────────────────────────────────────────────────────
const produce = (c, id, input, extra = {}) => {
  const C = COURSES[c], it = C.byId[id];
  return checkTyped(input, [it.t, ...it.alt], { lang: C.lang, lexicon: C.lexicon, typos: !C.script, pronouns: true, prompt: it.en, ...extra });
};
test('"Perdón," "Disculpa," "Disculpe," before a Spanish answer: right, with the polite note', () => {
  const es = COURSES.es, it = es.byId['es08:donde_esta_bano'];
  assert.ok(it, 'es08:donde_esta_bano');
  for (const w of ['Perdón', 'Disculpa', 'Disculpe', 'Perdona', 'Oiga']) {
    const r = produce('es', it.id, `${w}, ¿Dónde está el baño?`);
    assert.equal(r.result, 'ok', w);
    assert.equal(r.note?.code, 'polite', w);
  }
  assert.ok(checkSpoken(['perdón dónde está el baño'], [it.t, ...it.alt], es.lang, es.lexicon, { prompt: it.en }).ok, 'heard');
  // (still only before the answer, and never the answer itself)
  assert.equal(produce('es', it.id, '¿Dónde está el baño? Perdón.').result, 'wrong');
  assert.equal(checkTyped('Perdón', ['Perdón'], { lang: es.lang, lexicon: es.lexicon }).result, 'ok');
  // a greeting before an answer that opens with an "excuse me" is an extra, as before any answer; a second greeting
  // before a greeting, or a second "excuse me" before one, is not
  const opt = { lang: es.lang, lexicon: es.lexicon, typos: true };
  for (const x of ['Hola, perdón, ¿cuánto?', 'Hola, disculpe, ¿cuánto?', 'Vale, perdón, ¿cuánto?']) {
    const r = checkTyped(x, ['Perdón, ¿cuánto?', 'Disculpe, ¿cuánto?'], opt);
    assert.equal(r.result, 'ok', x);
    assert.equal(r.note?.code, 'polite', x);
  }
  for (const [x, list] of [['Perdón, perdón, ¿cuánto?', ['Perdón, ¿cuánto?']], ['Hola, buenos días.', ['Buenos días.']], ['Hola, vale, gracias.', ['Vale, gracias.']],
    ['Hola, perdón, buenos días.', ['Buenos días.']]]) assert.equal(checkTyped(x, list, opt).result, 'wrong', x);
  const de = COURSES.de;
  assert.equal(checkTyped('Hallo, Entschuldigung, wo ist der Bahnhof?', ['Entschuldigung, wo ist der Bahnhof?'], { lang: de.lang, lexicon: de.lexicon }).result, 'ok');
  // in the scenes too
  for (const [id, x] of [['es-camino', 'Hola, perdón, ¿la playa?'], ['es-camino', 'Hola, disculpa, ¿la playa?'], ['es-cafe', 'Hola, perdón, ¿cuánto?']]) {
    const sc = S.sceneById(es, id);
    const at = sc ? sc.turns.findIndex((tu, k) => typedOk(es, sc, k, x.replace(/^Hola, (\p{L})/u, (m, ch) => ch.toUpperCase()))) : -1;
    if (at < 0) continue;
    assert.ok(typedOk(es, sc, at, x), `${id}#${at}: ${x}`);
    assert.ok(heardOk(es, sc, at, x), `${id}#${at}: ${x} heard`);
  }
});

// ── Scenes ───────────────────────────────────────────────────────────────────────────────────────────────
// The turn of a scene that lists this answer (in an accept group's t / alt, or as an item's target): [scene, its
// index], the index -1 when the data no longer has it (content edited since the audit).
function turnListing(c, sceneId, answer) {
  const sc = S.sceneById(c, sceneId);
  if (!sc) return [null, -1];
  const listed = (a) => (typeof a === 'string' ? [c.byId[a]?.t, ...(c.byId[a]?.alt || [])] : a && typeof a.t === 'string' ? [a.t, ...(a.alt || [])] : []);
  return [sc, sc.turns.findIndex((tu) => (tu.accept || []).some((a) => listed(a).includes(answer)))];
}
const typedOk = (c, sc, at, x) => S.gradeTurn(c, sc, at, x, { typed: true }).ok;
const heardOk = (c, sc, at, x) => S.gradeTurn(c, sc, at, [words(x, c.lang)]).ok;

test('es-cafe: the listed answer without its "por favor" ("y un vaso de agua")', () => {
  const es = COURSES.es;
  const [sc, at] = turnListing(es, 'es-cafe', 'Y un vaso de agua, por favor.');
  assert.ok(at >= 0, 'es-cafe lists "Y un vaso de agua, por favor."');
  assert.ok(typedOk(es, sc, at, 'y un vaso de agua'));
  assert.ok(heardOk(es, sc, at, 'y un vaso de agua'));
  assert.deepEqual(politeBare('Y un vaso de agua, por favor.', 'es-ES'), ['Y un vaso de agua.']);
});

test('a polite word the turn asks for stays in its answers ("Thank them and say goodbye": the thanks is the answer)', () => {
  assert.deepEqual(S.politeAsked({ en: 'Thank them and say goodbye.' }), ['thanks']);
  assert.deepEqual(S.politeAsked({ en: 'Greet her, and say your name.' }), ['hello']);
  assert.deepEqual(S.politeAsked({ en: 'Excuse yourself and ask where the beach is.' }), ['sorry', 'please']);
  assert.deepEqual(S.politeAsked({ en: 'Say OK, thank her and say goodbye.' }), ['thanks', 'ok']);
  assert.deepEqual(S.politeAsked({ en: 'Order a coffee.' }), []);
  assert.deepEqual(politeBare('Gracias, hasta luego.', 'es-ES', { keep: ['thanks'] }), []);
  assert.deepEqual(politeBare('Hola, me llamo Dani. Encantada.', 'es-ES', { keep: ['hello'] }), []);
  assert.deepEqual(politeBare('Vale, gracias. Adiós.', 'es-ES', { keep: ['thanks'] }), ['Gracias. Adiós.']);
  assert.deepEqual(politeBare('Hola, me llamo Dani. Encantada.', 'es-ES'), ['Me llamo Dani. Encantada.']);
  // in a scene: a turn that asks for thanks gets its answers with an "OK" or a "please" it does not ask for taken
  // off, but not with the thanks taken off ("¿Cuánto te debo?" for "Gracias. ¿Cuánto te debo?" — unless the turn
  // takes that wording some other way)
  let refused = 0, eased = 0;
  for (const id of ['es', 'fr', 'it', 'pt', 'de']) {
    const c = COURSES[id];
    for (const sc of S.scenesOf(c)) sc.turns.forEach((tu, at) => {
      if (!/\bthank/i.test(tu.task?.en || '') || /\b(ok|okay|please|of course)\b/i.test(tu.task?.en || '')) return;
      const made = new Set(S.groupsOf(c, sc, tu).flatMap((g) => g.targets));
      for (const a of tu.accept || []) {
        if (!a || typeof a.t !== 'string') continue;
        for (const x of [a.t, ...(a.alt || [])]) {
          const kept = politeBare(x, c.lang, { keep: ['thanks'] });
          for (const b of kept) assert.ok(made.has(b), `${sc.id} #${at}: "${b}" (from "${x}")`);
          eased += kept.length;
          for (const b of politeBare(x, c.lang).filter((y) => !kept.includes(y) && !made.has(y))) {
            if (!typedOk(c, sc, at, b)) refused++;
          }
        }
      }
    });
  }
  assert.ok(refused >= 10 && eased >= 3, `${refused} answers refused without their thanks, ${eased} taken without an OK or a please`);
  const es = COURSES.es, cafe = S.sceneById(es, 'es-cafe');
  const pay = cafe ? cafe.turns.findIndex((tu) => tu.accept.some((a) => a?.t === 'Gracias. ¿Cuánto te debo?' || a?.alt?.includes('Gracias. ¿Cuánto te debo?'))) : -1;
  if (pay >= 0) assert.equal(typedOk(es, cafe, pay, '¿Cuánto te debo?'), S.groupsOf(es, cafe, cafe.turns[pay]).some((g) => g.targets.includes('¿Cuánto te debo?')));
});

// Every answer the audit found refused (review round 2, verify/scene-alts.out): a listed scene answer with a taught
// item's other wording in it. [scene, the answer it lists, what was said]
const ITEM_WORDINGS = [
  ["de-hotel", "Vielen Dank! Gute Nacht!", "Dankeschön! Gute Nacht!"],
  ["de-hotel", "Vielen Dank! Gute Nacht!", "Danke sehr! Gute Nacht!"],
  ["de-baeckerei", "Wie bitte? Wie viel kostet das?", "Wie bitte? Was kostet das?"],
  ["de-baeckerei", "Wie bitte? Wie viel kostet das?", "Wie bitte? Wieviel kostet das?"],
  ["de-zug", "Ja, heute. Wann fährt der Zug ab?", "Ja, heute. Um wieviel Uhr fährt der Zug ab?"],
  ["de-zug", "Vielen Dank! Tschüss!", "Dankeschön! Tschüss!"],
  ["de-zug", "Vielen Dank! Tschüss!", "Danke sehr! Tschüss!"],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Halsschmerzen und Fieber.", "Ich fühle mich nicht gut. Ich hab Halsschmerzen und Fieber."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Halsschmerzen und Fieber.", "Ich fühle mich nicht gut. Ich habe Fieber und Halsschmerzen."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Halsschmerzen und Fieber.", "Mir geht's nicht gut. Ich habe Halsschmerzen und Fieber."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Ich hab Kopfschmerzen."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Mir tut der Kopf weh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Der Kopf tut mir weh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Mein Kopf tut weh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Mein Kopf tut mir weh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Ich habe Kopfweh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Ich fühle mich nicht gut. Ich hab Kopfweh."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Mir geht es nicht gut. Ich habe Kopfschmerzen."],
  ["de-arzt", "Ich fühle mich nicht gut. Ich habe Kopfschmerzen.", "Mir geht's nicht gut. Ich habe Kopfschmerzen."],
  ["de-arzt", "Vielen Dank! Tschüss!", "Dankeschön! Tschüss!"],
  ["de-arzt", "Vielen Dank! Tschüss!", "Danke sehr! Tschüss!"],
  ["de-termin", "Ja, kein Problem. Vielen Dank! Tschüss!", "Ja, kein Problem. Dankeschön! Tschüss!"],
  ["de-termin", "Ja, kein Problem. Vielen Dank! Tschüss!", "Ja, kein Problem. Danke sehr! Tschüss!"],
  ["de-wohnung", "Schön. Wie hoch ist die Miete?", "Schön. Wie viel ist die Miete?"],
  ["de-einladung", "Wie bitte? Noch einmal, bitte.", "Wie bitte? Bitte noch mal."],
  ["de-einladung", "Wie bitte? Noch einmal, bitte.", "Wie bitte? Bitte nochmal."],
  ["de-einladung", "Wie bitte? Noch einmal, bitte.", "Wie bitte? Nochmal, bitte."],
  ["de-einladung", "Wie bitte? Noch einmal, bitte.", "Wie bitte? Noch mal, bitte."],
  ["de-einladung", "Wie bitte? Noch einmal, bitte.", "Wie bitte? Bitte noch einmal."],
  ["fr-cafe", "Pardon ? C'est combien ?", "Pardon ? Ça coûte combien ?"],
  ["fr-cafe", "Pardon ? C'est combien ?", "Pardon ? Combien ça coûte ?"],
  ["fr-cafe", "Pardon ? C'est combien ?", "Pardon ? Combien est-ce que ça coûte ?"],
  ["fr-marche", "Oui, c'est tout. Ça fait combien ?", "Oui, c'est tout. Ça fait combien en tout ?"],
  ["fr-marche", "Pardon ? Ça fait combien ?", "Pardon ? Combien ça fait ?"],
  ["fr-marche", "Pardon ? Ça fait combien ?", "Pardon ? Ça fait combien en tout ?"],
  ["fr-billet", "Ah, d'accord. C'est combien ?", "Ah, d'accord. Combien est-ce que ça coûte ?"],
  ["fr-restaurant", "Je ne mange pas de viande. Vous avez quelque chose sans viande ?", "Je mange pas de viande. Vous avez quelque chose sans viande ?"],
  ["fr-restaurant", "C'était très bon, merci. L'addition, s'il vous plaît.", "C'était très bon, merci. L'addition, s'il te plaît."],
  ["fr-restaurant", "Merci, vous aussi ! Au revoir !", "À vous aussi, merci ! Au revoir !"],
  ["fr-hotel", "Il n'y a pas d'eau chaude dans ma chambre.", "Il y a pas d'eau chaude dans ma chambre."],
  ["fr-hotel", "Il n'y a pas d'eau chaude dans ma chambre.", "Y a pas d'eau chaude dans ma chambre."],
  ["fr-hotel", "Ce n'est pas grave. Merci, bonne soirée !", "C'est rien. Merci, bonne soirée !"],
  ["fr-telephone", "Salut, Julie ! Tu es libre samedi ?", "Salut, Julie ! Es-tu libre samedi ?"],
  ["fr-telephone", "Salut, Julie ! Tu es libre samedi ?", "Salut, Julie ! Samedi, tu es libre ?"],
  ["fr-telephone", "Ça marche ! On se retrouve devant le cinéma à sept heures et demie.", "Ça me va ! On se retrouve devant le cinéma à sept heures et demie."],
  ["fr-telephone", "Pas de problème, je te rappelle ce soir. Salut !", "Aucun problème, je te rappelle ce soir. Salut !"],
  ["fr-telephone", "Pas de problème, je te rappelle ce soir. Salut !", "Pas de souci, je te rappelle ce soir. Salut !"],
  ["fr-commissariat", "Je voudrais porter plainte. On m'a volé mon portefeuille.", "Je voudrais porter plainte. Je me suis fait voler mon portefeuille."],
  ["fr-commissariat", "Je voudrais porter plainte. On m'a volé mon portefeuille.", "Je voudrais porter plainte. Mon portefeuille a été volé."],
  ["fr-commissariat", "Je voudrais porter plainte. On m'a volé mon portefeuille.", "Je veux porter plainte. On m'a volé mon portefeuille."],
];
test('scenes: a taught item\'s other wording inside a listed answer is right (every one the audit found refused)', (t) => {
  let tried = 0;
  for (const [id, listed, said] of ITEM_WORDINGS) {
    const c = COURSES[id.slice(0, 2)];
    const [sc, at] = turnListing(c, id, listed);
    if (at < 0) { t.diagnostic(`${id}: "${listed}" is no longer listed`); continue; }
    assert.ok(typedOk(c, sc, at, said), `${id} #${at}: "${said}"`);
    tried++;
  }
  assert.ok(tried >= 30, `${tried} answers tried`);
  // the plan's example, by name
  const de = COURSES.de;
  const [arzt, a0] = turnListing(de, 'de-arzt', 'Ich fühle mich nicht gut. Ich habe Kopfschmerzen.');
  if (a0 >= 0) assert.ok(typedOk(de, arzt, a0, 'Mir geht es nicht gut. Ich habe Kopfschmerzen.'));
});

// The same for French without its "ne" and in the speaker's other gender (verify/scene-fr.out).
const FRENCH_SPOKEN = [
  ["fr-pharmacie", "Je n'ai pas de fièvre.", "J'ai pas de fièvre."],
  ["fr-invitation", "Désolé, samedi, je ne peux pas.", "Désolé, samedi, je peux pas."],
  ["fr-invitation", "Désolée, samedi, je ne peux pas.", "Désolée, samedi, je peux pas."],
  ["fr-invitation", "Samedi, je ne peux pas, désolé.", "Samedi, je peux pas, désolé."],
  ["fr-invitation", "Samedi, je ne peux pas, désolée.", "Samedi, je peux pas, désolée."],
  ["fr-invitation", "Désolé, samedi, je suis déjà pris.", "Désolée, samedi, je suis déjà pris."],
  ["fr-invitation", "Désolée, samedi, je suis déjà prise.", "Désolé, samedi, je suis déjà prise."],
  ["fr-invitation", "C'est dommage, samedi, je ne peux pas.", "C'est dommage, samedi, je peux pas."],
  ["fr-invitation", "Désolé, je ne suis pas libre samedi.", "Désolé, je suis pas libre samedi."],
  ["fr-invitation", "Désolée, je ne suis pas libre samedi.", "Désolée, je suis pas libre samedi."],
  ["fr-invitation", "Samedi, je suis déjà pris. Désolé !", "Samedi, je suis déjà pris. Désolée !"],
  ["fr-invitation", "Samedi, je suis déjà prise. Désolée !", "Samedi, je suis déjà prise. Désolé !"],
  ["fr-invitation", "Je suis déjà pris samedi. Désolé !", "Je suis déjà pris samedi. Désolée !"],
  ["fr-invitation", "Je suis déjà prise samedi. Désolée !", "Je suis déjà prise samedi. Désolé !"],
  ["fr-invitation", "Samedi ? Désolé, je ne peux pas.", "Samedi ? Désolé, je peux pas."],
  ["fr-invitation", "Samedi ? Désolée, je ne peux pas.", "Samedi ? Désolée, je peux pas."],
  ["fr-invitation", "Ah non, désolé, samedi, je ne peux pas.", "Ah non, désolé, samedi, je peux pas."],
  ["fr-invitation", "Ah non, désolée, samedi, je ne peux pas.", "Ah non, désolée, samedi, je peux pas."],
  ["fr-invitation", "Samedi, je ne peux pas.", "Samedi, je peux pas."],
  ["fr-invitation", "Samedi, je ne suis pas libre.", "Samedi, je suis pas libre."],
  ["fr-invitation", "Non, désolé, je ne mange pas de viande.", "Non, désolé, je mange pas de viande."],
  ["fr-invitation", "Non, désolée, je ne mange pas de viande.", "Non, désolée, je mange pas de viande."],
  ["fr-invitation", "Euh… non, je ne mange pas de viande.", "Euh… non, je mange pas de viande."],
  ["fr-invitation", "En fait, je ne mange pas de viande.", "En fait, je mange pas de viande."],
  ["fr-restaurant", "Non, je n'ai pas réservé. Vous avez une table pour deux ?", "Non, j'ai pas réservé. Vous avez une table pour deux ?"],
  ["fr-restaurant", "Non, on n'a pas réservé. Vous avez une table pour deux ?", "Non, on a pas réservé. Vous avez une table pour deux ?"],
  ["fr-restaurant", "Non, nous n'avons pas réservé. Vous avez une table pour deux ?", "Non, nous avons pas réservé. Vous avez une table pour deux ?"],
  ["fr-restaurant", "Je n'ai pas compris.", "J'ai pas compris."],
  ["fr-restaurant", "Pardon, je n'ai pas compris. Vous pouvez répéter ?", "Pardon, j'ai pas compris. Vous pouvez répéter ?"],
  ["fr-restaurant", "Je ne mange pas de viande. Vous avez quelque chose sans viande ?", "Je mange pas de viande. Vous avez quelque chose sans viande ?"],
  ["fr-restaurant", "Désolé, je ne mange pas de viande.", "Désolé, je mange pas de viande."],
  ["fr-restaurant", "Désolée, je ne mange pas de viande.", "Désolée, je mange pas de viande."],
  ["fr-restaurant", "Je ne mange pas de viande. Il y a quelque chose sans viande ?", "Je mange pas de viande. Il y a quelque chose sans viande ?"],
  ["fr-restaurant", "Je ne mange pas de viande. Vous avez autre chose ?", "Je mange pas de viande. Vous avez autre chose ?"],
  ["fr-restaurant", "Je ne mange pas de viande, désolé.", "Je mange pas de viande, désolé."],
  ["fr-restaurant", "Je ne mange pas de viande, désolée.", "Je mange pas de viande, désolée."],
  ["fr-restaurant", "Désolé, je ne mange pas de viande. Vous avez quelque chose sans viande ?", "Désolé, je mange pas de viande. Vous avez quelque chose sans viande ?"],
  ["fr-restaurant", "Désolée, je ne mange pas de viande. Vous avez quelque chose sans viande ?", "Désolée, je mange pas de viande. Vous avez quelque chose sans viande ?"],
  ["fr-restaurant", "Je ne mange pas de viande. Vous avez quelque chose avec des légumes ?", "Je mange pas de viande. Vous avez quelque chose avec des légumes ?"],
  ["fr-restaurant", "Je ne mange pas de viande. Il y a autre chose ?", "Je mange pas de viande. Il y a autre chose ?"],
  ["fr-restaurant", "Non, merci, ce n'est pas la peine.", "Non, merci, c'est pas la peine."],
  ["fr-restaurant", "Non, merci, ce n'est pas la peine.", "Non, merci, c'est pas la peine."],
  ["fr-hotel", "Il y a un problème dans ma chambre : la clim ne marche pas.", "Il y a un problème dans ma chambre : la clim marche pas."],
  ["fr-hotel", "Bonsoir, il y a un problème dans ma chambre : la clim ne marche pas.", "Bonsoir, il y a un problème dans ma chambre : la clim marche pas."],
  ["fr-hotel", "Bonsoir. Il y a un problème : la clim ne marche pas.", "Bonsoir. Il y a un problème : la clim marche pas."],
  ["fr-hotel", "Oui, il y a un problème : la clim ne marche pas.", "Oui, il y a un problème : la clim marche pas."],
  ["fr-hotel", "Oui, la clim ne marche pas.", "Oui, la clim marche pas."],
  ["fr-hotel", "Dans ma chambre, la clim ne marche pas.", "Dans ma chambre, la clim marche pas."],
  ["fr-hotel", "La clim ne marche pas dans ma chambre.", "La clim marche pas dans ma chambre."],
  ["fr-hotel", "Excusez-moi, il y a un problème : la clim ne marche pas.", "Excusez-moi, il y a un problème : la clim marche pas."],
  ["fr-hotel", "Oui, dans ma chambre, la clim ne marche pas.", "Oui, dans ma chambre, la clim marche pas."],
  ["fr-hotel", "La clim ne fonctionne pas.", "La clim fonctionne pas."],
  ["fr-hotel", "Oui, la clim ne marche pas dans ma chambre.", "Oui, la clim marche pas dans ma chambre."],
  ["fr-hotel", "Oui, il y a un problème dans ma chambre : la clim ne marche pas.", "Oui, il y a un problème dans ma chambre : la clim marche pas."],
  ["fr-hotel", "Bonsoir, la clim ne marche pas dans ma chambre.", "Bonsoir, la clim marche pas dans ma chambre."],
  ["fr-hotel", "Non, ça ne marche pas. J'ai essayé.", "Non, ça marche pas. J'ai essayé."],
  ["fr-hotel", "Non, j'ai essayé, mais ça ne marche pas.", "Non, j'ai essayé, mais ça marche pas."],
  ["fr-hotel", "Non, elle ne marche pas.", "Non, elle marche pas."],
  ["fr-hotel", "Non, la clim ne marche pas.", "Non, la clim marche pas."],
  ["fr-hotel", "Non, ça ne fonctionne pas.", "Non, ça fonctionne pas."],
  ["fr-hotel", "Oui, mais ça ne marche pas.", "Oui, mais ça marche pas."],
  ["fr-hotel", "Oui, j'ai essayé, mais ça ne marche pas.", "Oui, j'ai essayé, mais ça marche pas."],
  ["fr-hotel", "Oui, oui, mais ça ne marche pas.", "Oui, oui, mais ça marche pas."],
  ["fr-hotel", "Non, rien. Ça ne marche pas.", "Non, rien. Ça marche pas."],
  ["fr-hotel", "Non, ça ne marche pas du tout.", "Non, ça marche pas du tout."],
  ["fr-hotel", "Non, désolé, ça ne marche pas.", "Non, désolé, ça marche pas."],
  ["fr-hotel", "Non, désolée, ça ne marche pas.", "Non, désolée, ça marche pas."],
  ["fr-hotel", "Non, j'ai essayé. Ça ne marche pas.", "Non, j'ai essayé. Ça marche pas."],
  ["fr-hotel", "Oui, j'ai essayé. Ça ne marche pas.", "Oui, j'ai essayé. Ça marche pas."],
  ["fr-hotel", "J'ai essayé, mais ça ne marche pas.", "J'ai essayé, mais ça marche pas."],
  ["fr-hotel", "Oui, mais ça ne marche pas.", "Oui, mais ça marche pas."],
  ["fr-hotel", "Oui, dix minutes, mais ça ne marche pas.", "Oui, dix minutes, mais ça marche pas."],
  ["fr-hotel", "Je n'ai pas compris.", "J'ai pas compris."],
  ["fr-hotel", "Pardon, je n'ai pas compris. Vous pouvez répéter ?", "Pardon, j'ai pas compris. Vous pouvez répéter ?"],
  ["fr-hotel", "Ce n'est pas grave. Merci beaucoup, bonne soirée !", "C'est pas grave. Merci beaucoup, bonne soirée !"],
  ["fr-hotel", "Ce n'est rien. Merci, bonne soirée !", "C'est rien. Merci, bonne soirée !"],
  ["fr-hotel", "Merci beaucoup ! Ce n'est pas grave. Bonne soirée !", "Merci beaucoup ! C'est pas grave. Bonne soirée !"],
  ["fr-hotel", "Merci, ce n'est pas grave. Bonne soirée !", "Merci, c'est pas grave. Bonne soirée !"],
  ["fr-hotel", "Ce n'est rien, merci. Bonne soirée !", "C'est rien, merci. Bonne soirée !"],
  ["fr-hotel", "Ce n'est pas grave. Bonne soirée !", "C'est pas grave. Bonne soirée !"],
  ["fr-hotel", "Ce n'est pas grave. Merci, bonne nuit !", "C'est pas grave. Merci, bonne nuit !"],
  ["fr-hotel", "Ce n'est rien. Merci beaucoup. Bonne soirée !", "C'est rien. Merci beaucoup. Bonne soirée !"],
  ["fr-telephone", "Je ne t'entends pas bien.", "Je t'entends pas bien."],
  ["fr-telephone", "Allô ? Je ne t'entends pas bien.", "Allô ? Je t'entends pas bien."],
  ["fr-telephone", "Je n'ai pas compris.", "J'ai pas compris."],
  ["fr-telephone", "Ce n'est pas grave, je te rappelle ce soir. Salut !", "C'est pas grave, je te rappelle ce soir. Salut !"],
  ["fr-commissariat", "Bonjour, je ne trouve pas mon passeport.", "Bonjour, je trouve pas mon passeport."],
  ["fr-commissariat", "Je ne sais pas. Peut-être dans le métro, hier.", "Je sais pas. Peut-être dans le métro, hier."],
  ["fr-commissariat", "Je ne sais pas. Hier, dans le métro, peut-être.", "Je sais pas. Hier, dans le métro, peut-être."],
  ["fr-commissariat", "Je ne sais pas… Dans le métro, peut-être.", "Je sais pas… Dans le métro, peut-être."],
  ["fr-commissariat", "Je ne sais pas. Peut-être dans le métro.", "Je sais pas. Peut-être dans le métro."],
  ["fr-commissariat", "Euh… je ne sais pas. Dans le métro, peut-être.", "Euh… je sais pas. Dans le métro, peut-être."],
  ["fr-commissariat", "Je ne sais pas. Hier, peut-être dans le métro.", "Je sais pas. Hier, peut-être dans le métro."],
  ["fr-commissariat", "Je ne sais pas. Hier soir, dans le métro, peut-être.", "Je sais pas. Hier soir, dans le métro, peut-être."],
  ["fr-commissariat", "Je ne sais pas. Peut-être hier, dans le métro.", "Je sais pas. Peut-être hier, dans le métro."],
  ["fr-commissariat", "Je ne sais pas. Dans le métro, hier, peut-être.", "Je sais pas. Dans le métro, hier, peut-être."],
  ["fr-commissariat", "Je ne sais pas. Peut-être dans le métro, hier soir.", "Je sais pas. Peut-être dans le métro, hier soir."],
  ["fr-commissariat", "Je ne sais pas, peut-être dans le métro.", "Je sais pas, peut-être dans le métro."],
  ["fr-commissariat", "Je n'ai rien compris.", "J'ai rien compris."],
  ["fr-commissariat", "Je n'ai pas compris.", "J'ai pas compris."],
  ["fr-commissariat", "Pardon, je n'ai pas compris. Vous pouvez répéter ?", "Pardon, j'ai pas compris. Vous pouvez répéter ?"],
];
test('French scenes: without "ne", and in the learner\'s own gender — typed and heard', (t) => {
  const fr = COURSES.fr;
  let tried = 0;
  for (const [id, listed, said] of FRENCH_SPOKEN) {
    const [sc, at] = turnListing(fr, id, listed);
    if (at < 0) { t.diagnostic(`${id}: "${listed}" is no longer listed`); continue; }
    assert.ok(typedOk(fr, sc, at, said), `${id} #${at}: "${said}" typed`);
    assert.ok(heardOk(fr, sc, at, said), `${id} #${at}: "${said}" heard`);
    tried++;
  }
  assert.ok(tried >= 80, `${tried} answers tried`);
  for (const [id, listed, said] of [['fr-hotel', 'Non, ça ne marche pas. J\'ai essayé.', 'Non, ça marche pas. J\'ai essayé.'],
    ['fr-invitation', 'Désolé, samedi, je ne peux pas.', 'Désolée, samedi, je peux pas.']]) {
    const [sc, at] = turnListing(fr, id, listed);
    if (at >= 0) assert.ok(typedOk(fr, sc, at, said), said);
  }
});

test('two answers joined in one breath: one of the turn\'s, and another of it or a thanks, goodbye or wish of the course', () => {
  const it = COURSES.it, sc = S.sceneById(it, 'it-bar');
  assert.ok(sc, 'it-bar');
  const at = sc.turns.findIndex((tu) => /goodbye/i.test(tu.task?.en || ''));
  assert.ok(at >= 0);
  for (const x of ['Grazie e arrivederci!', 'Grazie, altrettanto! Arrivederci!', 'Arrivederci e buona giornata!', 'Grazie, a presto!']) {
    assert.ok(typedOk(it, sc, at, x), `${x} typed`);
    assert.ok(heardOk(it, sc, at, x), `${x} heard`);
  }
  // never two pieces of which neither is an answer of the turn, nor a no with no pause after it, nor two branches
  const C = buildCourse({ id: 'xj', lang: 'es-ES', name: { en: 'x', he: 'x' }, keys: [], units: [{ id: 'xj01', title: { en: 'x', he: 'x' }, pattern: { en: '', he: '' },
    items: [['gracias', 'Gracias', 'Thank you', 'תודה'], ['adios', 'Adiós', 'Goodbye', 'להתראות'], ['me_gusta', 'Me gusta mucho.', 'I like it a lot.', 'אני מאוד אוהב/ת את זה.']] }] }, { words: [], stories: {} });
  const scene = { id: 'xj-test', unlock: ['xj01'], turns: [
    { app: ['¿Te gusta?'], accept: [{ t: 'Sí, mucho.' }, { t: 'No, nada.' }, 'xj01:me_gusta'], next: { 0: 1, 1: 2, 2: 1 } },
    { app: ['Bien.'], accept: [{ t: 'Vale.' }] }, { app: ['Ah.'], accept: [{ t: 'Vale.' }] }] };
  assert.equal(S.gradeTurn(C, scene, 0, 'Sí, mucho. No, nada.', { typed: true }).ok, false, 'two branches');
  assert.equal(S.gradeTurn(C, scene, 0, 'Sí, mucho. Me gusta mucho.', { typed: true }).group, 0, 'the same branch: the first part\'s group');
  assert.equal(S.gradeTurn(C, scene, 0, 'Gracias. Adiós.', { typed: true }).ok, false, 'no answer of the turn in it');
  assert.equal(S.gradeTurn(C, scene, 0, ['no me gusta mucho']).ok, false, 'a no without its pause');
  // …but an answer that opens with a no, said, joins a goodbye as typed: a recogniser writes no comma
  const es = COURSES.es, hotel = S.sceneById(es, 'es-hotel');
  if (hotel?.turns?.[6]) {
    assert.ok(typedOk(es, hotel, 6, 'No, gracias. Adiós.'), 'es-hotel 6 typed');
    assert.ok(S.gradeTurn(es, hotel, 6, ['no gracias adiós']).ok, 'es-hotel 6 heard');
  }
  for (const [c, id, x] of [['de', 'de-baeckerei', 'Nein, danke. Tschüss.'], ['fr', 'fr-restaurant', 'Non, merci. Au revoir.']]) {
    const C = COURSES[c], sc = S.sceneById(C, id);
    const at = sc ? sc.turns.findIndex((tu, k) => S.closingTurn(sc, k) === 'all' && heardOk(C, sc, k, x.split('.')[0] + '.')) : -1;
    if (at >= 0) assert.ok(heardOk(C, sc, at, x), `${id}#${at}: ${x} heard`);
  }
  // a goodbye joins only where the task takes leave or the scene can end: never the arrival greeting, nor a turn in
  // mid-conversation — there a turn that asks for thanks takes a thanks joined, and still no goodbye
  for (const [c, id, at, x, ok] of [
    ['es', 'es-hotel', 0, 'Adiós, tengo una reserva.', false],
    ['it', 'it-bar', 0, 'Arrivederci, un caffè, per favore.', false],
    ['de', 'de-hotel', 0, 'Auf Wiedersehen, ich habe ein Zimmer reserviert.', false],
    ['es', 'es-cafe', 3, 'Gracias. ¿Cuánto es? Adiós.', false],
    ['fr', 'fr-restaurant', 2, 'Très bien, merci. Au revoir !', false],
    ['de', 'de-baeckerei', 2, 'Das ist alles, danke. Tschüss!', false],
    ['es', 'es-cafe', 3, '¿Cuánto es? Gracias.', true],
    ['fr', 'fr-restaurant', 2, 'Oui, très bien. Merci beaucoup !', true],
    ['de', 'de-baeckerei', 2, 'Das ist alles. Vielen Dank!', true],
  ]) {
    const C = COURSES[c], sc = S.sceneById(C, id);
    assert.ok(sc, id);
    assert.equal(typedOk(C, sc, at, x), ok, `${id}#${at} typed: ${x}`);
    assert.equal(heardOk(C, sc, at, x), ok, `${id}#${at} heard: ${x}`);
  }
  assert.equal(S.closingTurn(S.sceneById(es, 'es-hotel'), 0), null);
  assert.equal(S.closingTurn(S.sceneById(es, 'es-cafe'), 3), 'thanks');
  assert.equal(S.closingTurn(S.sceneById(it, 'it-bar'), at), 'all');
  assert.ok(!S.closingsOf(es, 'thanks').targets.some((x) => /adi[oó]s|hasta/i.test(x)), 'a thanks is no goodbye');
  assert.ok(S.closingsOf(es, 'thanks').targets.some((x) => /gracias/i.test(x)));
  // face to face, the phone's goodbye joins no answer (de31 is no closing there)
  const de = COURSES.de;
  assert.ok(!S.closingsOf(de).targets.some((x) => /Wiederhören/.test(x)), 'Auf Wiederhören is no shared closing');
  const zug = S.sceneById(de, 'de-zug');
  const bye = zug ? zug.turns.findIndex((tu) => /say goodbye/i.test(tu.task?.en || '')) : -1;
  if (bye >= 0) {
    assert.equal(typedOk(de, zug, bye, 'Danke, auf Wiederhören!'), false, 'de-zug: Danke, auf Wiederhören!');
    assert.ok(typedOk(de, zug, bye, 'Danke, auf Wiedersehen!') || typedOk(de, zug, bye, 'Danke schön! Auf Wiedersehen!'), 'de-zug: Auf Wiedersehen');
  }
});

test('a phone number in words is right however many words it takes (fr-commissariat)', () => {
  const fr = COURSES.fr;
  const [sc, at] = turnListing(fr, 'fr-commissariat', 'Je m\'appelle Dani. Mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.');
  assert.ok(at >= 0, 'fr-commissariat: the phone-number turn');
  for (const x of ['Je m\'appelle Noa. Mon numéro, c\'est le zéro six, un, deux, trois, quatre, cinq, six, sept, huit.',
    'Je m\'appelle Noa. Mon numéro, c\'est le zéro six, cent vingt-trois, quarante-cinq, soixante-sept, huit.',
    'Je m\'appelle Noa. Mon numéro, c\'est le zéro six douze.', 'Zéro six un deux trois quatre cinq six sept huit']) {
    assert.ok(typedOk(fr, sc, at, x), x);
    assert.ok(heardOk(fr, sc, at, x), `${x} heard`);
  }
  // an article stays one where it is one: "una café" is no "un café"
  assert.equal(checkTyped('una café', ['un café'], { lang: 'es-ES', anyNumber: true }).result, 'wrong');
});

test('a place or a number of one\'s own only where the turn asks for one', () => {
  const de = COURSES.de, zug = S.sceneById(de, 'de-zug');
  if (zug) {
    assert.ok(!S.groupsOf(de, zug, zug.turns[0]).some((g) => g.kind === 'slot'), 'de-zug turn 0 has no slot');
    assert.equal(typedOk(de, zug, 0, 'Ich fahre nach Hamburg.'), false);
    assert.equal(heardOk(de, zug, 0, 'Ich fahre nach Hamburg.'), false);
    assert.equal(typedOk(de, zug, 0, 'Ich fahre nach Berlin.'), true);
  }
  // …where it does, the learner's own place
  const it = COURSES.it, bar = S.sceneById(it, 'it-bar');
  const at = bar ? bar.turns.findIndex((tu) => tu.accept.some((a) => a?.slot === 'place')) : -1;
  if (at >= 0) assert.ok(typedOk(it, bar, at, 'Sono di Haifa.') && heardOk(it, bar, at, 'sono di haifa'));
  // …and in any group, the learner's own place for the stand-in Israel or Tel Aviv, as their own name for Dani
  const kenn = S.sceneById(de, 'de-kennenlernen');
  const k5 = kenn ? kenn.turns.findIndex((tu) => S.groupsOf(de, kenn, tu).some((g) => g.kind !== 'slot' && g.targets.includes('Danke! Ich lerne Deutsch. Und ich komme aus Israel.'))) : -1;
  if (k5 >= 0) {
    assert.ok(typedOk(de, kenn, k5, 'Danke! Ich lerne Deutsch. Und ich komme aus Haifa.'), 'de-kennenlernen: Haifa typed');
    assert.ok(heardOk(de, kenn, k5, 'Danke! Ich lerne Deutsch. Und ich komme aus Haifa.'), 'de-kennenlernen: Haifa heard');
  }
  const fam = S.sceneById(COURSES.es, 'es-familia');
  if (fam && typedOk(COURSES.es, fam, 0, 'Me llamo Dani. Soy de Tel Aviv.')) {
    assert.ok(typedOk(COURSES.es, fam, 0, 'Me llamo Noa. Soy de Haifa.'), 'es-familia: name and place typed');
    assert.ok(heardOk(COURSES.es, fam, 0, 'Me llamo Noa. Soy de Haifa.'), 'es-familia: name and place heard');
  }
  // (a scene's own place stays fixed there)
  const bigl = S.sceneById(COURSES.it, 'it-biglietto');
  if (bigl) assert.equal(typedOk(COURSES.it, bigl, 0, 'Un biglietto per Milano, per favore.'), false, 'it-biglietto: Milano');
  // the learner's own name stays theirs in every group
  const es = COURSES.es;
  for (const sc of S.scenesOf(es)) {
    const k = sc.turns.findIndex((tu) => S.groupsOf(es, sc, tu).some((g) => g.kind !== 'slot' && g.targets.some((x) => /^Me llamo Dani\.?$/.test(x))));
    if (k >= 0) { assert.ok(typedOk(es, sc, k, 'Me llamo Yoav.'), sc.id); break; }
  }
});

test('the sieve never changes a verdict (answers built from the turns\' own, typed and heard)', () => {
  // (a few scenes, one of each spoken course: checked in full without the sieve, a large turn takes a second an
  // answer — every turn of every scene was compared so, 0 verdicts changed, in the package's own run)
  const pick = [['es', 'es-cafe'], ['fr', 'fr-commissariat'], ['it', 'it-bar'], ['de', 'de-arzt'], ['pt', 'pt-lanchonete']];
  const FRONT = { es: 'Hola', de: 'Hallo', fr: 'Bonjour', it: 'Buongiorno', pt: 'Oi' };
  const slip = (x) => x.replace(/(\p{L})(\p{L})(\p{L}{4,})/u, '$1$3$2');
  let n = 0;
  for (const [id, sceneId] of pick) {
    const c = COURSES[id], sc = S.sceneById(c, sceneId);
    if (!sc) continue;
    sc.turns.forEach((tu, at) => {
      const inputs = new Set(['nada de nada', 'Danke und tschüss']);
      // (Portuguese lists the most answers of all: one of each group there)
      for (const g of S.groupsOf(c, sc, tu)) for (const x of g.targets.slice(0, id === 'pt' ? 1 : 2)) {
        inputs.add(x); inputs.add(slip(x)); inputs.add(x.replace(/['’]/g, '')); inputs.add(`${FRONT[id]}, ${x}`); inputs.add(x.replace(/\bDani\b/g, 'Noa'));
      }
      for (const x of inputs) {
        for (const typed of [true, false]) {
          const what = typed ? x : [words(x, c.lang)];
          const a = S.gradeTurn(c, sc, at, what, { typed }), b = S.gradeTurn(c, sc, at, what, { typed, sieve: false });
          assert.deepEqual([a.ok, a.group, a.verdict, !!a.repeat], [b.ok, b.group, b.verdict, !!b.repeat], `${sceneId} #${at} ${typed ? 'typed' : 'heard'} "${x}"`);
          n++;
        }
      }
    });
  }
  assert.ok(n > 1000, `${n} answers`);
  // what the sieve asks: all but two of the words that must be said
  const said = sieveInput('Je mappelle Noa', 'fr-FR');
  assert.ok(sievePasses(sieveKeys("Je m'appelle Dani.", 'fr-FR'), said, 0), 'an apostrophe left out, a name of one\'s own');
  assert.ok(sievePasses(sieveKeys('Quiero treinta y un cafés con leche.', 'es-ES'), sieveInput('quiero 31 cafes con leche', 'es-ES'), 0), 'digits and accents');
  assert.equal(sievePasses(sieveKeys('Quiero una mesa para dos personas.', 'es-ES'), sieveInput('esto no es nada', 'es-ES')), false);
});

test('the slowest scene turn grades a wrong answer within 300 ms, typed and heard (Node)', async () => {
  // the turn with the most listed answers of all the courses, in a course built afresh (nothing made yet)
  let worst = null;
  for (const c of Object.values(COURSES)) for (const sc of S.scenesOf(c)) sc.turns.forEach((tu, at) => {
    const n = (tu.accept || []).reduce((a, x) => a + (typeof x === 'string' ? 1 + (c.byId[x]?.alt.length || 0) : 1 + (x?.alt?.length || 0)), 0);
    if (!worst || n > worst.n) worst = { n, id: c.id, sc, at };
  });
  const raw = await load(`${worst.id}.js`);
  const best = { typed: Infinity, heard: Infinity };
  // (the best of a few fresh starts: the test runner shares the processor with other files)
  for (let k = 0; k < 4 && (best.typed > 300 || best.heard > 300); k++) {
    const c = buildCourse(raw);
    let t0 = performance.now();
    assert.equal(S.gradeTurn(c, worst.sc, worst.at, 'esto no es ninguna respuesta posible aquí', { typed: true }).ok, false);
    best.typed = Math.min(best.typed, performance.now() - t0);
    t0 = performance.now();
    assert.equal(S.gradeTurn(c, worst.sc, worst.at, ['esto no es ninguna respuesta', 'esto no es una respuesta', 'esto es nada']).ok, false);
    best.heard = Math.min(best.heard, performance.now() - t0);
  }
  assert.ok(best.typed <= 300 && best.heard <= 300, `${worst.sc.id} #${worst.at} (${worst.n} answers): typed ${best.typed.toFixed(0)} ms, heard ${best.heard.toFixed(0)} ms`);
  // …and a near miss, the commonest wrong answer: a listed answer of each group with its last word another
  // ("…tem alguma coisa pra dor de banana?"), which shares its words with hundreds of the turn's answers
  const c = buildCourse(raw);
  const near = (worst.sc.turns[worst.at].accept || []).map((a) => (typeof a === 'string' ? c.byId[a]?.t : a?.t))
    .filter((x) => typeof x === 'string' && /\p{L}+[^\p{L}]*$/u.test(x) && x.trim().split(/\s+/).length > 2)
    .map((x) => x.replace(/\p{L}+([^\p{L}]*)$/u, 'banana$1'));
  assert.ok(near.length, 'near misses');
  for (const x of near) {
    let ms = Infinity;
    for (let k = 0; k < 3 && ms > 300; k++) {
      const t0 = performance.now();
      assert.equal(S.gradeTurn(c, worst.sc, worst.at, x, { typed: true }).ok, false, x);
      assert.equal(S.gradeTurn(c, worst.sc, worst.at, [words(x, c.lang), words(x, c.lang).split(' ').slice(1).join(' ')]).ok, false, x);
      ms = Math.min(ms, (performance.now() - t0) / 2);
    }
    assert.ok(ms <= 300, `${worst.sc.id} #${worst.at}: "${x}" ${ms.toFixed(0)} ms`);
  }
});

test('the groups of a turn are made once and leave the scene data as it was', () => {
  const es = COURSES.es, sc = S.sceneById(es, 'es-cafe');
  const before = JSON.stringify(sc);
  const a = S.groupsOf(es, sc, sc.turns[1]);
  S.gradeTurn(es, sc, 1, 'y un vaso de agua', { typed: true });
  assert.equal(JSON.stringify(sc), before);
  assert.equal(S.groupsOf(es, sc, sc.turns[1]), a, 'kept');
  // (a turn whose answers change is made again)
  const turn = JSON.parse(JSON.stringify(sc.turns[1]));
  const one = S.groupsOf(es, sc, turn);
  turn.accept = [{ t: 'Una cerveza, por favor.' }];
  assert.notEqual(S.groupsOf(es, sc, turn), one);
  assert.ok(S.groupsOf(es, sc, turn)[0].targets.includes('Una cerveza.'));
});

test('a listed answer without its polite word: the front, the end, both — two words left at least', () => {
  assert.deepEqual(politeBare('Hola, quiero un café, por favor.', 'es-ES'), ['Quiero un café, por favor.', 'Hola, quiero un café.', 'Quiero un café.']);
  assert.deepEqual(politeBare('Perdone, ¿dónde está el baño?', 'es-ES'), ['¿Dónde está el baño?']);
  assert.deepEqual(politeBare('¡Hola, Marta!', 'es-ES'), []);
  assert.deepEqual(politeBare('Agua, por favor.', 'es-ES'), []);
  assert.deepEqual(politeBare('Muchas gracias por todo.', 'es-ES'), []);
  assert.equal(politeBare("Bonjour, je voudrais un café, s'il vous plaît.", 'fr-FR').at(-1), 'Je voudrais un café.');
  assert.deepEqual(politeBare('Danke schön, auf Wiedersehen!', 'de-DE'), ['Auf Wiedersehen!']);
});

// ── Russian ──────────────────────────────────────────────────────────────────────────────────────────────
const ru = COURSES.ru;
const ruTyped = (id, input) => {
  const it = ru.byId[id];
  assert.ok(it, id);
  return checkTyped(input, [it.t, ...it.alt], { lang: ru.lang, lexicon: ru.lexicon, typos: false, pronouns: true, prompt: it.en, hyphens: true, punct: { course: ru, unit: it.unit } });
};
test('Russian: a stop after a greeting or a call, a pronoun added, "вам" for "Вам" — right; the comma before что stays', () => {
  for (const [id, input] of [['ru16:privet_kak_dela', 'Привет! Как дела?'], ['ru16:privet_kak_dela', 'Привет, как дела?'], ['ru29:mama_ty_doma', 'Мама! Ты дома?'],
    ['ru31:zhdu_vashego_otveta', 'Я жду Вашего ответа.'], ['ru33:spasibo_za_vse', 'Спасибо вам за все!'], ['ru33:spasibo_za_vse', 'Спасибо Вам за все!']]) {
    const r = ruTyped(id, input);
    assert.equal(r.result, 'ok', `${id}: ${input} ${r.why?.en || ''}`);
  }
  assert.equal(ruTyped('ru33:spasibo_za_vse', 'Спасибо вам за все!').best, 'Спасибо вам за все!', 'shown as it was meant');
  for (const [id, input, kind] of [['ru16:privet_kak_dela', 'Привет как дела?', 'greeting'], ['ru29:mama_ty_doma', 'Мама ты дома?', 'address'],
    ['ru30:on_skazal_chto_pridyot', 'Он сказал что придёт.', 'comma'], ['ru31:zhdu_vashego_otveta', 'жду Вашего ответа.', 'capital']]) {
    const r = ruTyped(id, input);
    assert.equal(r.result, 'wrong', input);
    assert.ok(r.why?.kinds?.includes(kind), `${input}: ${r.why?.kinds}`);
  }
  // a stop never stands in for the comma before что, но, а, когда, если, потому что
  assert.deepEqual(missingMarks('Я думаю. Что он прав.', 'Я думаю, что он прав.').map((x) => x.kind), ['comma']);
  // …nor for one that closes no greeting, call or little word opening the sentence, nor with a small letter after it
  // (the literacy course teaches writing): unit 30's comma before a question inside a sentence stays required
  for (const [id, input] of [['ru16:privet_kak_dela', 'Привет. как дела?'], ['ru29:mama_ty_doma', 'Мама. ты дома?'], ['ru29:on_navernoe_doma', 'Он. Наверное, дома.'],
    ['ru29:kak_dela_dorogaya', 'Как дела. дорогая?'], ['ru30:ne_znayu_gde_on', 'Я не знаю. где он.'], ['ru30:ne_znayu_gde_on', 'Я не знаю. Где он.'],
    ['ru30:znaesh_kuda_on_poshyol', 'Ты знаешь. куда он пошёл?'], ['ru30:sprosi_mozhno_li_voyti', 'Спроси. можно ли войти.'], ['ru32:kupi_hleb', 'Купи хлеб. пожалуйста.']]) {
    if (!ru.byId[id]) continue;
    assert.equal(ruTyped(id, input).result, 'wrong', input);
  }
  for (const [id, input] of [['ru29:izvinite_gde_apteka', 'Извините! Пожалуйста, где здесь аптека?'],
    ['ru29:mama_ty_doma', 'Мама — ты дома?'], ['ru29:konechno_ya_pridu', 'Конечно! Я приду!'], ['ru29:on_navernoe_doma', 'Он, наверное, дома.']]) {
    if (!ru.byId[id]) continue;
    const r = ruTyped(id, input);
    assert.equal(r.result, 'ok', `${input} ${r.why?.en || ''}`);
  }
  // (integration review) …but not after a little word that cannot be said alone, nor before a call that follows
  // the opener: unit 29 teaches exactly these commas
  for (const [id, input] of [['ru29:k_sozhaleniyu_ne_smogu', 'К сожалению! Я не смогу.'], ['ru29:k_sozhaleniyu_ne_smogu', 'К сожалению. Я не смогу.'],
    ['ru29:po_moemu_otlichnaya_ideya', 'По-моему. Это отличная идея.'], ['ru29:kazhetsya_my_opazdyvaem', 'Кажется. Мы опаздываем.'],
    ['ru29:kstati_gde_klyuchi', 'Кстати. Где ключи?'], ['ru29:spasibo_babushka', 'Спасибо. Бабушка!'], ['ru29:spasibo_babushka', 'Спасибо — бабушка!'],
    ['ru31:zdravstvuyte_irina_petrovna', 'Здравствуйте. Ирина Петровна!']]) {
    if (!ru.byId[id]) continue;
    assert.equal(ruTyped(id, input).result, 'wrong', input);
  }
  // an added «я» where the sentence already names the speaker is no subject: «Я у меня нет денег.»
  for (const [id, input] of [['ru26:net_deneg', 'Я у меня нет денег.'], ['ru26:mnogo_del', 'Я у меня много дел.'], ['ru26:net_klyuchey', 'Я у меня нет ключей.'],
    ['ru19:rabotayu_nochyu', 'Я ночью я работаю.']]) {
    if (!ru.byId[id]) continue;
    assert.equal(ruTyped(id, input).result, 'wrong', input);
  }
  for (const id of ['ru26:net_deneg', 'ru19:rabotayu_nochyu']) {
    if (!ru.byId[id]) continue;
    assert.equal(ruTyped(id, ru.byId[id].t).result, 'ok', ru.byId[id].t);
  }
  // two sentences run together keep the stop's capital (only words added before it excuse it: "Я жду Вашего ответа.")
  assert.deepEqual(missingMarks('Я дома мама ушла.', 'Я дома. Мама ушла.').map((x) => x.kind), ['capital']);
  assert.deepEqual(missingMarks('Привет как дела?', 'Привет! Как дела?').map((x) => x.kind), ['capital']);
  assert.deepEqual(missingMarks('Я дома и мама ушла.', 'Я дома. Мама ушла.').map((x) => x.kind), ['capital']);
  assert.deepEqual(missingMarks('Я жду Вашего ответа.', 'Жду Вашего ответа.'), []);
  // and a capital after an abbreviation's dot is still asked for
  assert.deepEqual(missingMarks('Молоко, хлеб и т. д. потом домой', 'Молоко, хлеб и т. д. Потом домой.').map((x) => x.kind), ['capital']);
});

test('Russian from unit 30: quoted words in quotation marks, with a dash before who spoke; the keys are there', () => {
  for (const input of ['Я дома, сказал он.', 'Я дома — сказал он.']) {
    const r = ruTyped('ru30:ya_doma_skazal_on', input);
    assert.equal(r.result, 'wrong', input);
    assert.deepEqual(r.why.kinds, ['quotes'], input);
    assert.ok(/quotation marks/.test(r.why.en) && /[֐-׿]/.test(r.why.he), r.why.en);
  }
  assert.deepEqual(ruTyped('ru30:ya_doma_skazal_on', '«Я дома», сказал он.').why?.kinds, ['dash']);
  for (const input of ['«Я дома», — сказал он.', '"Я дома", - сказал он.', 'Он сказал: «Я дома».']) assert.equal(ruTyped('ru30:ya_doma_skazal_on', input).result, 'ok', input);
  assert.equal(ruTyped('ru30:papa_skazal_molodets', 'Папа сказал: «Молодец!»').result, 'ok');
  assert.equal(ruTyped('ru30:ya_seychas_pridu_skazala_mama', '— Я сейчас приду, — сказала мама.').result, 'ok');
  assert.deepEqual(ruTyped('ru30:ya_seychas_pridu_skazala_mama', 'Я сейчас приду, сказала мама.').why?.kinds, ['dash']);
  // before unit 30, no quotation marks are asked for
  assert.deepEqual(missingMarks('Я дома, сказал он.', '«Я дома», — сказал он.'), []);
  const keys = ru.keyboard.join('');
  for (const ch of ['«', '»', '—', ':']) assert.ok(keys.includes(ch), ch);
  assert.ok(Math.max(...ru.keyboard.map((r) => [...r].length)) <= 13, 'no row much longer than the top one');
});

test('Russian: е typed for ё is right before unit 33, with the word as the course writes it; no note from unit 33', () => {
  const early = ru.items.find((it) => it.k !== 'l' && /ё/.test(it.t) && ru.unitById[it.unit].index < ru.unitById.ru33.index);
  const r = ruTyped(early.id, early.t.replace(/ё/g, 'е'));
  assert.equal(r.result, 'ok');
  assert.equal(r.note?.code, 'yo');
  assert.ok(/print often writes/.test(r.note.en) && /[֐-׿]/.test(r.note.he) && /\[\[[^\]]*ё/.test(r.note.en), r.note.en);
  assert.equal(ruTyped(early.id, early.t).note, undefined, 'written with ё: no note');
  const late = ru.items.find((it) => ru.unitById[it.unit].index >= ru.unitById.ru33.index && /е/.test(it.t) && it.k !== 'l');
  assert.notEqual(ruTyped(late.id, late.t).note?.code, 'yo');
});

// ── Role-play ────────────────────────────────────────────────────────────────────────────────────────────
test('role-play: a line said in its listed or found wordings is right, the learner\'s own name never in it', () => {
  const es = COURSES.es, unit = es.unitById.es02;
  const n = unit.story.lines.findIndex((l) => l.t === 'Soy de Israel. ¿Y tú, Luis?');
  assert.ok(n >= 0, 'es02 line');
  const targets = lineTargets(es, unit, n);
  assert.ok(targets.includes('Soy de Israel. ¿Y tú, Luis?'));
  const said = (x) => checkSpoken([x], targets, es.lang, es.lexicon, { prompt: unit.story.lines[n].en, ownName: false }).ok;
  assert.ok(said('yo soy de israel y tú luis'), 'Yo soy de Israel. ¿Y tú, Luis?');
  assert.ok(said('soy de israel y tú luis'));
  assert.equal(said('soy de israel y tú pedro'), false, 'the line\'s own name');
  assert.deepEqual(lineTargets(es, unit, 99), []);
});

// ── Data shapes agreed with the Spanish data package ─────────────────────────────────────────────────────
test('a reply model may be a gender\'s (g), and "Say it your way" shows a woman her own model (talk.modelF)', () => {
  const C = buildCourse({ id: 'xg', lang: 'es-ES', name: { en: 'x', he: 'x' }, keys: [], units: [{ id: 'xg01', title: { en: 'x', he: 'x' }, pattern: { en: '', he: '' },
    items: [['estoy_cansado', 'Estoy cansado.', "I'm tired.", 'אני עייף.', { g: 'm' }], ['estoy_cansada', 'Estoy cansada.', "I'm tired.", 'אני עייפה.', { g: 'f' }]],
    reply: { from: { who: 'Ana', t: '¿Qué tal?', en: 'How are you?', he: 'מה נשמע?' }, models: [{ t: 'Estoy cansada.', en: '', he: '', g: 'f' }, 'Bien.'] },
    talk: { en: 'Say how you are.', he: 'x', q: [{ en: 'How are you?', he: 'x' }, { en: 'Why?', he: 'x' }], model: ['Estoy cansado.', 'Trabajo mucho.'], modelF: ['Estoy cansada.', null] } }] }, { words: [], stories: {} });
  const unit = C.unitById.xg01;
  assert.deepEqual(unit.reply.models.map((m) => m.g), ['f', null]);
  assert.deepEqual(S.sayHelp(C, unit, { gender: 'f' }).rows.map((r) => r.t), ['Estoy cansada.', 'Trabajo mucho.']);
  assert.deepEqual(S.sayHelp(C, unit, { gender: 'm' }).rows.map((r) => r.t), ['Estoy cansado.', 'Trabajo mucho.']);
  assert.deepEqual(S.sayHelp(C, unit, { gender: '' }).rows.map((r) => r.t), ['Estoy cansado.', 'Trabajo mucho.']);
});
