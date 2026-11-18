// Spanish data fixes of review round 2 (PKG-5): the speaker's gender, About me, Hebrew prompts for a woman, scenes
// every few units, and a key that keeps its sentence. node --test tests/fix-es-data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { checkTyped, checkSpoken } from '../js/grade.js';
import { typesFor, unitOrder } from '../js/engine.js';
import * as S from '../js/scenes.js';
import { knownAfter, unknownIn } from '../tools/known.mjs';
import * as cov from '../tools/coverage.mjs';
import { STAND_IN } from '../js/grade.js';

const es = COURSES.es;
const item = (id) => { const it = es.byId[id]; assert.ok(it, id); return it; };
const profile = { listen: 0, read: 0, speak: 0, write: 0 };

// ── ES-2: "Estoy cansada" is a woman's own sentence ─────────────────────────────────────────────────────────────
test('es03: the tired pair carries its gender; each learner practises saying only their own', () => {
  const m = item('es03:estoy_cansado'), f = item('es03:estoy_cansada');
  assert.equal(m.g, 'm');
  assert.equal(f.g, 'f');
  assert.equal(m.twin, f.id);
  assert.equal(f.twin, m.id);
  // a woman: no production card for the man's sentence, one for hers (and the man's understood)
  assert.ok(!typesFor(m, profile, es, { gender: 'f' }).includes('prod'));
  assert.ok(typesFor(m, profile, es, { gender: 'f' }).includes('comp'));
  assert.ok(typesFor(f, profile, es, { gender: 'f' }).includes('prod'));
  // a man: the other way round; no gender chosen: both said
  assert.ok(!typesFor(f, profile, es, { gender: 'm' }).includes('prod'));
  assert.ok(typesFor(m, profile, es, { gender: 'm' }).includes('prod'));
  assert.ok(typesFor(m, profile, es, {}).includes('prod') && typesFor(f, profile, es, {}).includes('prod'));
});

// ── models in the learner's gender ──────────────────────────────────────────────────────────────────────────────
const taughtBy = (unitId, text) => {
  const u = es.unitById[unitId];
  const known = cov.knownAfter(es, u.index, { stories: 'through' });
  const standIn = new RegExp(`(?<![\\p{L}\\p{N}])${STAND_IN}(?![\\p{L}\\p{N}])`, 'gu');
  return cov.unknownIn(String(text).replace(standIn, ' '), known, es).unknown;
};

test('reply models that speak of the writer come in both genders (g), the rest for everyone', () => {
  // es02 "Soy Dani, amigo / amiga de Marta"; es03 "estoy muy cansado / cansada"
  for (const [u, m, f] of [['es02', /amigo de Marta/, /amiga de Marta/], ['es03', /muy cansado/, /muy cansada/]]) {
    const models = es.unitById[u].reply.models;
    const man = models.filter((x) => x.g === 'm'), woman = models.filter((x) => x.g === 'f');
    assert.equal(man.length, 1, u);
    assert.equal(woman.length, 1, u);
    assert.match(man[0].t, m);
    assert.match(woman[0].t, f);
    assert.ok(models.some((x) => !x.g), `${u}: a model for everyone too`);
    // (the same sentence otherwise, and its Hebrew in the writer's gender)
    assert.equal(man[0].t.replace(m, ''), woman[0].t.replace(f, ''));
    assert.notEqual(man[0].he, woman[0].he);
  }
  // no reply model of the first 30 units speaks of its writer in one gender without its twin of the other
  const SELF = /\b(estoy|soy)\s+(?:muy\s+|un poco\s+)?(cansad|perdid|content|ocupad|enferm|preocupad|list|nervios|segur|amig)(o|a)\b/iu;
  for (const u of unitOrder(es, { intro: {}, units: {}, cards: {} }).slice(0, 30)) {
    for (const x of u.reply?.models || []) if (SELF.test(x.t)) assert.ok(x.g === 'm' || x.g === 'f', `${u.id}: "${x.t}" needs g and a twin`);
  }
});

test('talk models: one for everyone where Spanish allows it, else the woman\'s beside it (talk.modelF), all taught', () => {
  // es18: feliz is the same for both, and is the unit's own item
  assert.match(es.unitById.es18.talk.model[0], /Estoy muy feliz por ti/);
  for (const [u, at, m, f] of [['es03', 1, /cansado/, /cansada/], ['es07', 1, /Soy ingeniero/, /Soy ingeniera/], ['es20', 0, /perdido/, /perdida/]]) {
    const t = es.unitById[u].talk;
    assert.ok(Array.isArray(t.modelF) && t.modelF.length === t.model.length, `${u}: modelF as long as model`);
    assert.match(t.model[at], m);
    assert.match(t.modelF[at], f);
    t.modelF.forEach((x, i) => { if (i !== at) assert.ok(!x, `${u}: modelF[${i}] empty where the model is the same for both`); });
    assert.deepEqual(taughtBy(u, t.modelF[at]), [], `${u}: modelF words taught by the end of the unit`);
  }
  // no talk model of the course says "I am" in a gendered form without its feminine beside it, and every
  // feminine model uses words taught by the end of its unit (as the model must: tools/validate.mjs)
  const SELF = /\b(estoy|soy)\s+(?:muy\s+|un poco\s+|bastante\s+)?(cansad|perdid|content|ocupad|enferm|preocupad|ingenier|alt|baj|casad|solter|nervios|list)o\b/iu;
  for (const u of es.units) {
    const model = u.talk?.model;
    (Array.isArray(model) ? model : model ? [model] : []).forEach((x, i) => {
      if (SELF.test(x)) assert.ok((Array.isArray(u.talk.modelF) ? u.talk.modelF[i] : u.talk.modelF), `${u.id}: talk model "${x}" needs its feminine in modelF`);
    });
    const fem = u.talk?.modelF;
    for (const x of (Array.isArray(fem) ? fem : fem ? [fem] : [])) if (x) assert.deepEqual(taughtBy(u.id, x), [], `${u.id}: modelF "${x}" uses taught words`);
  }
});

test('reply models that describe the writer\'s own looks come one for a man, one for a woman (es43)', () => {
  const models = es.unitById.es43.reply.models;
  assert.deepEqual(models.map((m) => m.g), ['m', 'f']);
  assert.match(models[0].t, /Soy alto/);
  assert.match(models[1].t, /Soy bastante baja/);
  // and no reply model of the course says "I am" + a gendered word without g
  const SELF = /\b(estoy|soy)\s+(?:muy\s+|un poco\s+|bastante\s+)?(cansad|perdid|content|ocupad|enferm|preocupad|ingenier|alt|baj|casad|solter|nervios|list|amig)(o|a)\b/iu;
  for (const u of es.units) for (const m of u.reply?.models || []) if (SELF.test(m.t)) assert.ok(m.g === 'm' || m.g === 'f', `${u.id}: "${m.t}" needs g`);
});

// ── ES-1: About me ──────────────────────────────────────────────────────────────────────────────────────────────
test('About me: the items that hold the learner\'s own city, age and job say so', () => {
  assert.equal(item('es13:vivo').me, 'city');
  assert.equal(item('es36:vivia_tel_aviv').me, 'city');
  assert.equal(item('es16:tengo_anos').me, 'age');
  assert.equal(item('es07:soy_ingeniero').me, 'job');
  assert.equal(item('es13:vivo').hf, 'אני גרה בתל אביב.');
  assert.equal(item('es16:tengo_anos').hf, 'אני בת שלושים.');
  assert.equal(item('es07:soy_ingeniero').hf, 'אני מהנדסת.');
});

// With the session's About-me grading (js/views/session.js aboutMe, PKG-4), a learner's own city, age and job are right.
const session = await import('../js/views/session.js').catch(() => ({}));
test('About me: "Vivo en Haifa.", an age, a job of one\'s own are right, typed and said', { skip: typeof session.aboutMe !== 'function' && 'needs aboutMe (js/views/session.js)' }, () => {
  const me = { gender: 'f', city: 'Haifa', age: 41, job: 'enfermera' };
  const typed = (id, input) => {
    const it = item(id);
    const about = session.aboutMe([it], es, me, [input]);
    const targets = [it.t, ...it.alt, ...about.targets];
    return checkTyped(input, targets, { lang: es.lang, lexicon: es.lexicon, typos: true, pronouns: true, prompt: it.en, ownName: true, slots: about.slots, anyNumber: about.anyNumber }).result;
  };
  const said = (id, heard) => {
    const it = item(id);
    const about = session.aboutMe([it], es, me, [heard]);
    return checkSpoken([heard], [it.t, ...it.alt, ...about.targets], es.lang, es.lexicon, { pronouns: true, prompt: it.en, ownName: true, slots: about.slots, anyNumber: about.anyNumber }).ok;
  };
  for (const [id, input] of [['es13:vivo', 'Vivo en Haifa.'], ['es36:vivia_tel_aviv', 'Vivía en Haifa con mis padres.'], ['es16:tengo_anos', 'Tengo cuarenta y un años.'], ['es07:soy_ingeniero', 'Soy enfermera.']]) {
    assert.ok(['ok', 'accent'].includes(typed(id, input)), `${id}: "${input}" typed`);
    assert.ok(said(id, input.toLowerCase().replace(/[.,¿?¡!]/g, '')), `${id}: "${input}" said`);
  }
  assert.equal(typed('es13:vivo', 'Vivo en casa.'), 'wrong', 'a word, not a place');
});

// ── ES-m4: the Hebrew prompt for a woman ────────────────────────────────────────────────────────────────────────
// The 79 items the learner lens listed (R/learner-es/v2/hfall.mjs: a masculine "I" in the Hebrew prompt). Where the
// feminine is spelled the same (שותה, רואה, מחכה: אני מחכה is both) or the line is a waiter's, there is no hf: it
// would be the same prompt (the validator refuses an hf equal to he).
const LISTED = `es02:no_entiendo es03:estoy_cansado es05:necesito_ayuda es05:porque_tengo_sed es05:tengo_hambre es05:tengo_que_irme
es05:tengo_sed es07:estudio es07:hablo_poco es07:no_hablo es07:no_se es07:soy_ingeniero es07:trabajo es08:voy_a_casa es08:voy_al_trabajo
es09:manana_trabajar es09:voy_a_comer es09:voy_a_descansar es10:me_gusta_bailar es10:me_gusta_musica es10:me_gustan_perros
es10:no_me_gusta es10:pelicula es19:ya_voy es12:lo_siento es12:no_puedo es12:no_puedo_hoy es13:aprendo es13:bebo es13:como
es13:leo es13:vivo es15:no_como_carne es16:porque es18:creo_que_no es18:creo_que_si es18:de_acuerdo es18:estoy_feliz
es18:no_me_siento_bien es18:te_quiero es18:tengo_miedo es20:aeropuerto es20:taxi es23:ceno es23:levantarme es23:me_ducho
es23:me_levanto es23:salgo_amigos es23:salgo_trabajo es24:esperando_marta es24:ocupado es24:te_espero es24:viendo_serie
es39:me_gustaria_no_puedo es39:semana_que_viene es39:te_invito es26:para_el_lunes es26:para_hablar es26:para_un_examen
es26:por_eso es26:trabajo_para es29:comprar_zapatos es29:esos_zapatos es30:las_veo es30:no_la_veo es30:ya_lo_se
es31:le_pregunto es35:espera_no_entiendo es34:creo_fiebre es34:estoy_enfermo es34:ir_al_medico es34:me_siento_mal
es34:mucho_mejor es36:antes_trabajaba es37:verano_invierno es40:lo_que_quieras es41:llevo_media_hora
es51:ahora_se_lo_cambio es56:no_lo_veo_asi`.split(/\s+/);
const SAME = new Set(['es13:bebo', 'es24:viendo_serie', 'es24:esperando_marta', 'es24:te_espero', 'es30:las_veo', 'es30:no_la_veo', 'es41:llevo_media_hora', 'es56:no_lo_veo_asi', 'es51:ahora_se_lo_cambio']);

test('every masculine "I" prompt the learner lens listed has its feminine (hf) or a gender twin', () => {
  assert.equal(LISTED.length, 79);
  for (const id of LISTED) {
    const it = item(id);
    if (SAME.has(id)) {
      assert.ok(!it.hf, `${id}: no hf`);
      assert.ok(it.k === 'r' || !STRICT.test(it.he), `${id}: "${it.he}" is the same for a woman`);
      continue;
    }
    assert.ok(it.hf || it.g, `${id}: hf or g`);
    if (it.hf) assert.notEqual(it.hf, it.he, id);
  }
});

// A masculine form of the speaker that a woman writes differently, after אני / כשאני / שאני / הייתי (מבין → מבינה);
// not שותה, רואה, מחכה, חולה, מורה, which are spelled the same for both.
const MASC = 'מבין|יודע|רעב|צמא|חייב|צריך|לומד|עובד|הולך|מדבר|גר|עייף|עצוב|אוהב|מחפש|יכול|חושב|מרגיש|נוסע|אוכל|שמח|עסוק|נשוי|מצטער|בטוח|מוכן|מפחד|מסכים|מזמין|קם|יוצא|מתקלח|קורא|כותב|בא|חוזר|מגיע|משלם|מעדיף|מכיר|לוקח|מצליח|מת|מתגעגע|מאחר|מבקש|שולח|משאיר|אומר|שומע|מעביר|מסתדר|מתחיל|גומר|מהנדס|סטודנט|ישראלי|בן|קטן';
const STRICT = new RegExp(`(^|[\\s,(])(אני|שאני|כשאני|הייתי|כשהייתי|שהייתי)\\s+((לא|כבר|מאוד|תמיד|קצת|ממש|עדיין|הכי)\\s+)*(${MASC})(?=[\\s.,!?)]|$)`);

test('no Spanish prompt says "I" in a masculine form a woman writes differently, without its feminine', () => {
  const missing = es.items.filter((it) => !it.hf && !it.g && it.k !== 'r' && STRICT.test(it.he)).map((it) => `${it.id}: ${it.he}`);
  assert.deepEqual(missing, []);
  // the regex itself: it finds what it should, and leaves what a woman says the same
  for (const he of ['אני לא מבין.', 'כשהייתי קטן, גרתי ליד הים.', 'אתמול לא יכולתי ללכת כי הייתי צריך לעבוד.', 'אני בן שלושים.']) assert.match(he, STRICT, he);
  for (const he of ['אני לא שותה קפה.', 'אני מחכה למרתה.', 'אני רוצה קפה.', 'הוא לא יכול לבוא.', 'אני מקווה שכן.']) assert.doesNotMatch(he, STRICT, he);
});

test('Hebrew unit titles do not speak to or as a man only', () => {
  const MASC_TITLE = new RegExp(`(^|\\s)(אתה|תבוא|תאחר|תגיע|תתקשר|תקשיב|תראה|חכה)(?=[\\s.,!?…]|$)|(^|\\s)(אני|שאני)\\s+((לא|מאוד)\\s+)*(${MASC})(?=[\\s.,!?…]|$)`);
  const bad = es.units.filter((u) => MASC_TITLE.test(u.title.he)).map((u) => `${u.id}: ${u.title.he}`);
  assert.deepEqual(bad, []);
  assert.equal(es.unitById.es05.title.he, 'יש לי, אני צריך/ה');
  assert.equal(es.unitById.es10.title.he, 'מה אני אוהב/ת');
  assert.equal(es.unitById.es24.title.he, 'מה עושים עכשיו?');
  assert.equal(es.unitById.es41.title.he, 'כמה זמן כבר כאן?');
  assert.equal(es.unitById.es52.title.he, 'אני רוצה שתבוא/י');
  assert.equal(es.unitById.es54.title.he, 'אני שמח/ה שאת/ה מרגיש/ה טוב יותר');
});

// ── rank 5, ES-4: a scene every two or three units ──────────────────────────────────────────────────────────────
const order = unitOrder(es, { intro: {}, units: {}, cards: {} }).map((u) => u.id);
const posOf = (sc) => Math.max(...sc.unlock.map((u) => order.indexOf(u))) + 1;

test('scenes open every two or three units: no gap of more than 3 teaching positions up to position 30', () => {
  const at = [...new Set(S.scenesOf(es).map(posOf))].sort((a, b) => a - b);
  let last = at[0];
  for (const p of at.filter((x) => x <= 31)) {
    assert.ok(p - last - 1 <= 3, `positions ${last + 1}–${p - 1} without a new scene (${at.join(', ')})`);
    last = p;
  }
  assert.ok(30 - last <= 3, `no scene after position ${last}`);
  assert.deepEqual(S.sceneById(es, 'es-bar').unlock, ['es61', 'es12']);
  assert.deepEqual(S.sceneById(es, 'es-restaurante').unlock, ['es15', 'es12']);
  // the file lists them in teaching order up to es-tren: the Talk tab offers the first open one not done yet
  const early = S.scenesOf(es).slice(0, 10).map(posOf);
  assert.deepEqual(early, [...early].sort((a, b) => a - b));
});

const NEW = ['es-familia', 'es-barrio', 'es-finde', 'es-llamada', 'es-restaurante', 'es-bar'];
test('the scenes of months 1–2 use what their units teach: models known, at most two new words a line', () => {
  for (const id of NEW) {
    const sc = S.sceneById(es, id);
    assert.ok(sc, id);
    const idx = Math.max(...sc.unlock.map((u) => es.unitById[u].index));
    const known = knownAfter(es, idx);
    const unknown = (x) => unknownIn(es, x, known).unknown;
    assert.ok(sc.turns.some((tu) => tu.repair), `${id}: has a repair turn`);
    const variants = new Set(sc.turns.map((tu) => tu.app.length));
    assert.equal(variants.size, 1, `${id}: every turn has the same number of variants`);
    sc.turns.forEach((tu, i) => {
      // (a repair turn's model may say back the word it asks about: "¿Croquetas? ¿Qué es eso?")
      const heard = new Set(tu.repair ? tu.app.flatMap((a) => unknown(a)) : []);
      assert.deepEqual(unknown(tu.model).filter((w) => !heard.has(w)), [], `${id} turn ${i}: the model "${tu.model}" uses taught words`);
      // the croquetas of es-bar are named in the turn before (asked about there): the model repeats the word heard
      if (!tu.repair) for (const a of tu.app) assert.ok(unknown(a).filter((w) => w !== 'croquetas').length <= 2, `${id} turn ${i}: "${a}"`);
      assert.ok(S.gradeTurn(es, sc, i, tu.model, { typed: true }).ok, `${id} turn ${i}: the model typed`);
      assert.ok(S.gradeTurn(es, sc, i, [tu.model.replace(/[¿?¡!.,]/g, '').toLowerCase()]).ok, `${id} turn ${i}: the model heard`);
      for (const to of Object.values(tu.next || {})) assert.ok(to > i && to < sc.turns.length, `${id} turn ${i}: next goes forward`);
    });
  }
});

test('scenes accept a learner\'s natural answers in either gender, with or without the polite word', () => {
  const ok = (id, at, said) => S.gradeTurn(es, S.sceneById(es, id), at, said, { typed: true }).ok;
  assert.ok(ok('es-familia', 0, 'Hola, soy Noa. Encantada.'));
  assert.ok(ok('es-familia', 0, 'Hola, me llamo Avi. Encantado.'));
  assert.ok(ok('es-familia', 1, 'Soy de Haifa.'));
  assert.ok(ok('es-familia', 4, 'Sí, tengo tres hermanos.'));
  assert.ok(ok('es-barrio', 0, '¿Se puede?'));
  assert.ok(ok('es-finde', 0, 'No hice nada especial.'));
  assert.ok(ok('es-llamada', 1, 'Ahora estoy ocupada, te llamo luego.'));
  assert.ok(ok('es-llamada', 3, 'Vale, voy a las diez.'));
  assert.ok(ok('es-restaurante', 0, 'Una mesa para dos, por favor.'));
  assert.ok(ok('es-bar', 0, '¿Me pones dos cañas?'));
  // a wrong answer stays wrong
  assert.ok(!ok('es-barrio', 2, 'Quiero una cerveza.'));
});

// (review of PKG-5: the new scenes refused answers made only of taught words, the units' own talk models among them)
test('the new scenes take the units\' own answers for the same situation, and the usual ways of saying them, typed and heard', () => {
  // → the turn that follows; typed and heard must both be right, on the same branch
  const take = (id, at, said) => {
    const sc = S.sceneById(es, id);
    const typed = S.gradeTurn(es, sc, at, said, { typed: true });
    const heard = S.gradeTurn(es, sc, at, [said.replace(/[¿?¡!.,]/g, '').toLowerCase()]);
    assert.ok(typed.ok, `${id} turn ${at}, typed: "${said}"`);
    assert.ok(heard.ok, `${id} turn ${at}, heard: "${said}"`);
    assert.equal(heard.group, typed.group, `${id} turn ${at}: "${said}" takes the same branch heard`);
    return sc.turns[at].next?.[typed.group] ?? at + 1;
  };
  const model = (u, k) => es.unitById[u].talk.model[k];
  // es02: name and where from at once — Isabel goes straight on ("¡Ah, qué bien! Pasa, pasa…"), not "¿De dónde eres?"
  assert.equal(model('es02', 0), 'Hola, me llamo Dani. Soy de Israel.');
  assert.equal(take('es-familia', 0, model('es02', 0)), 2);
  assert.equal(take('es-familia', 0, 'Hola, me llamo Noa. Soy de Tel Aviv. Encantada.'), 2);
  for (const said of ['Hola, soy Dani, amigo de Pablo.', 'Hola, Isabel. Soy Noa.', 'Mucho gusto, Isabel. Me llamo Avi.', 'Hola, ¿qué tal? Soy Dani.']) assert.equal(take('es-familia', 0, said), 1);
  // …and where you are from is not your name (no place slot on that turn)
  assert.ok(!S.gradeTurn(es, S.sceneById(es, 'es-familia'), 0, 'Soy de Israel.', { typed: true }).ok);
  assert.equal(take('es-familia', 3, 'Hola, Nuria. ¿Qué tal estás?'), 4);
  assert.equal(take('es-familia', 3, 'Encantada, Nuria. ¿Cómo estás?'), 4);
  // es11 "Tengo dos hermanos y una hermana." (and any number of them)
  assert.equal(take('es-familia', 4, model('es11', 0)), 5);
  for (const said of ['Sí, dos hermanos.', 'Sí, una hermana.', 'Sí, tengo tres.', 'Sí, tengo un hermano y tres hermanas.']) assert.equal(take('es-familia', 4, said), 5);
  for (const said of ['Sí, mucha.', 'Sí, gracias, tengo mucha hambre.']) take('es-familia', 5, said);
  assert.ok(!S.gradeTurn(es, S.sceneById(es, 'es-familia'), 5, 'Gracias.', { typed: true }).ok, 'thanks alone says nothing of being hungry');
  take('es-barrio', 2, 'Vale. Perdón, ¿puedo pagar con tarjeta?');
  take('es-barrio', 4, 'Aquí tienes. Muchas gracias, ¡hasta luego!');
  // es17 "Fui a la playa con mi familia." → "¿Y te gustó?"; nothing at all → "¿Nada? ¿Y el sábado por la noche?"
  assert.equal(take('es-finde', 0, model('es17', 0)), 1);
  for (const said of ['Bien. Ayer fui a la playa.', 'Muy bien. El sábado vi una película. ¡Fue increíble!']) assert.equal(take('es-finde', 0, said), 1);
  for (const said of ['No hice nada.', 'Bien. No hice nada.']) assert.equal(take('es-finde', 0, said), 2);
  assert.equal(take('es-finde', 0, 'Bien. Estuve en casa.'), 3, 'a weekend at home: straight on to his');
  take('es-finde', 2, 'Nada, estuve en casa. Vi una película.');
  // (heard without its comma, "No vi una película" says the opposite)
  assert.ok(!S.gradeTurn(es, S.sceneById(es, 'es-finde'), 2, ['no vi una película']).ok);
  take('es-finde', 4, '¿De verdad? ¿Te gustó?');
  take('es-finde', 5, 'Sí, vamos.');
  // es24 "Lo siento, ahora no puedo. Te llamo luego." → "¿Hablamos mañana?"
  assert.equal(model('es24', 1), 'Lo siento, ahora no puedo. Te llamo luego.');
  for (const said of [model('es24', 1), 'Lo siento, hoy no puedo.', 'Ahora no puedo, lo siento.', 'No puedo, estoy ocupada.', 'Hoy no puedo.']) assert.equal(take('es-llamada', 1, said), 4);
  assert.equal(take('es-llamada', 1, 'Vale, ¿dónde?'), 2);
  take('es-llamada', 0, 'Hola, Marta. Nada, estoy viendo una serie.');
  take('es-llamada', 4, 'Vale, mañana hablamos.');
  take('es-llamada', 5, '¡Hasta mañana!');
});

test('scene branches follow what was said: a weekend at the beach is asked about, one with the family is not', () => {
  const sc = S.sceneById(es, 'es-finde');
  const to = (said) => { const r = S.gradeTurn(es, sc, 0, said, { typed: true }); assert.ok(r.ok, said); return sc.turns[0].next?.[r.group] ?? 1; };
  assert.equal(to('Muy bien. Fui a la playa.'), 1, '"¿Y te gustó?"');
  assert.equal(to('Bien. Vi una película.'), 1);
  assert.equal(to('Bien. No hice nada especial.'), 2, '"¿Nada? ¿Y el sábado por la noche?"');
  for (const said of ['Muy bien. Comí con mi familia.', 'Muy bien. Hablé con mi madre.', 'Más o menos. Trabajé mucho.']) assert.equal(to(said), 3, `${said}: straight on to his weekend`);
  // es-familia: a guest who came for lunch is not offered to leave at the table
  const last = S.sceneById(es, 'es-familia').turns.at(-1);
  assert.doesNotMatch(last.task.en, /go/);
  assert.ok(!last.accept.includes('es05:tengo_que_irme'));
});

// ── CODE-m4: a key keeps its sentence ───────────────────────────────────────────────────────────────────────────
test('es16: es16:como_q keeps "¿Cómo vas a ir?", its published sentence; "¿Cómo?" alone has its own key, understood only', () => {
  const ir = item('es16:como_q');
  assert.equal(ir.t, '¿Cómo vas a ir?');
  assert.equal(ir.c, 'Cómo');
  const produce = (id, input) => { const it = item(id); return checkTyped(input, [it.t, ...it.alt], { lang: es.lang, lexicon: es.lexicon, typos: true, pronouns: true, prompt: it.en }).result; };
  assert.equal(produce('es16:como_q', '¿Cómo vas a ir?'), 'ok');
  assert.equal(produce('es16:como_q', '¿Cómo vas a llegar?'), 'ok');
  assert.equal(produce('es16:como_q', '¿Cómo?'), 'wrong');
  // its replies stay with it (the "answer it" step: "En coche.")
  assert.ok(es.replies['es16:como_q']?.length >= 3);
  assert.equal(es.replies['es16:como_solo'], undefined);
  // "¿Cómo?" alone, a receptive item under a key of its own: heard alone, it is "Sorry, what?"
  const q = item('es16:como_solo');
  assert.equal(q.t, '¿Cómo?');
  assert.equal(q.k, 'r');
  assert.deepEqual(typesFor(q, profile, es, {}), ['comp']);
  assert.ok(es.similar['es16:como_solo']?.has('es07:como_dices'), 'never offered as a wrong meaning of "¿Cómo dices?"');
  // es16 keeps every key it had, in its order; "¿Cómo?" is met just before the question
  const keys = es.unitById.es16.items.map((i) => i.id.split(':')[1]);
  assert.equal(keys.indexOf('como_q'), keys.indexOf('como_solo') + 1);
  assert.equal(es.byId['es16:como_vas_ir'], undefined, 'the key used only between published builds is not used');
});
