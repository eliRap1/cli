// German data fixes of review round 2 (PKG-6): two early German scenes, the formal goodbyes, drill cues that give an
// untaught word, gender-neutral Hebrew; scene unlocks and travel tracks for fr, it and pt.
// node --test tests/fix-de-data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { unitOrder } from '../js/engine.js';
import { words, STAND_IN } from '../js/grade.js';
import { cardinal } from '../js/numbers.js';
import * as S from '../js/scenes.js';
import * as K from '../js/kit.js';
import { intlOf, castOf, unknownIn } from '../tools/known.mjs';
import TRACKS from '../data/tracks.js';

const de = COURSES.de;
const scene = (c, id) => { const sc = S.sceneById(c, id); assert.ok(sc, id); return sc; };
const typed = (c, sc, at, text) => S.gradeTurn(c, sc, at, text, { typed: true });
const heard = (c, sc, at, text) => S.gradeTurn(c, sc, at, [text.toLowerCase().replace(/[!?.,…]/g, '')]);
// the turn a run goes to after this answer
const nextAfter = (sc, at, r) => (Number.isInteger(sc.turns[at].next?.[r.group]) ? sc.turns[at].next[r.group] : at + 1);
const blank = (c) => ({ started: 0, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
// a learner who has met every item of these units
const met = (c, units) => { const cs = blank(c); for (const u of units) for (const it of c.unitById[u].items) cs.intro[it.id] = 1; return cs; };

// The units in teaching order: the usual one, or the travel track's (its units first, the rest after).
const orderOf = (c, travel) => {
  const cs = blank(c);
  if (travel) K.setGoal(c, cs, 'travel', { now: 0 });
  return unitOrder(c, cs).map((u) => u.id);
};
// Where a scene opens: the place of its last unlock unit in that order (1-based).
const opensAt = (c, sc, travel) => { const order = orderOf(c, travel); return Math.max(...sc.unlock.map((u) => order.indexOf(u))) + 1; };
// The words of a scene's models that a learner does not know when it opens (as tools/known.mjs counts: the items of
// the units up to it, the conversations before it, the course's international words; numbers, names and the speakers
// of the conversations pass, and so do the number words to a hundred), in the usual order or on the travel track.
function unknownInModels(c, sc, travel) {
  const order = orderOf(c, travel), at = opensAt(c, sc, travel) - 1;
  const known = intlOf(c);
  for (let n = 0; n <= 100; n++) words(cardinal(n, c.lang) || '', c.lang).split(' ').forEach((w) => w && known.add(w));
  order.slice(0, at + 1).forEach((uid, i) => {
    const u = c.unitById[uid];
    for (const it of u.items) if (it.k !== 'l') for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) words(s, c.lang).split(' ').forEach((w) => w && known.add(w));
    if (i < at && u.story) for (const l of u.story.lines) words(l.t, c.lang).split(' ').forEach((w) => w && known.add(w));
  });
  const names = new Set([...castOf(c), STAND_IN.toLowerCase()]);
  return sc.turns.flatMap((tu, i) => unknownIn(c, tu.model, known, names).unknown.map((w) => `T${i} ${w}`));
}

// ── the first German scenes (MEAS-5, DF-5) ──────────────────────────────────────────────────────────────────────
test('de-cafe opens after de04 and de06, de-kennenlernen after de02, de03 and de07: German has a scene from week one', () => {
  const cafe = scene(de, 'de-cafe'), meet = scene(de, 'de-kennenlernen');
  assert.deepEqual(cafe.unlock, ['de04', 'de06']);
  assert.deepEqual(meet.unlock, ['de02', 'de03', 'de07']);
  assert.equal(S.sceneOpen(de, met(de, ['de01', 'de02', 'de03', 'de04', 'de05']), cafe), false, 'not before de06');
  assert.equal(S.sceneOpen(de, met(de, ['de04', 'de06']), cafe), true);
  assert.equal(S.sceneOpen(de, met(de, ['de02', 'de03', 'de04', 'de05', 'de06']), meet), false, 'not before de07');
  assert.equal(S.sceneOpen(de, met(de, ['de02', 'de03', 'de07']), meet), true);
  // the first German scene opens at teaching position 6, in the usual order and on the travel track
  for (const travel of [false, true]) {
    const first = Math.min(...S.scenesOf(de).map((sc) => opensAt(de, sc, travel)));
    assert.ok(first <= 7, `first German scene at ${first}${travel ? ' (travel)' : ''}`);
  }
  assert.equal(S.nextLocked(de, met(de, ['de01', 'de02', 'de03'])).scene.id, 'de-cafe');
});

test('de-cafe and de-kennenlernen: each model is said with what the unlock units teach, and taken typed and heard', () => {
  for (const id of ['de-cafe', 'de-kennenlernen']) {
    const sc = scene(de, id);
    for (const travel of [false, true]) assert.deepEqual(unknownInModels(de, sc, travel), [], `${id}${travel ? ' (travel)' : ''}`);
    sc.turns.forEach((tu, i) => {
      assert.ok(typed(de, sc, i, tu.model).ok, `${id} T${i} model typed`);
      assert.ok(heard(de, sc, i, tu.model).ok, `${id} T${i} model heard`);
      assert.equal(tu.app.length, 2, `${id} T${i}: two variants`);
    });
    // a repair turn: the line comes fast; the course's own asking-again phrases (de07) answer it
    const rep = sc.turns.findIndex((tu) => tu.repair);
    assert.ok(rep > 0, `${id} has a repair turn`);
    assert.ok(typed(de, sc, rep, 'Noch einmal, bitte.').ok);
    assert.ok(typed(de, sc, rep, 'Langsamer, bitte.').ok);
  }
});

test('de-cafe: a coffee and a pizza in one breath or one by one, the bill, a price asked again, a tip, goodbye', () => {
  const sc = scene(de, 'de-cafe');
  // both at once: straight to after the meal; one of them: the waiter asks for the other
  for (const a of ['Einen Kaffee und eine Pizza, bitte.', 'Ich hätte gern eine Pizza und einen Kaffee.', 'Ein Kaffee und eine Pizza.', 'Guten Tag, ich möchte einen Kaffee und eine Pizza.',
    // two whole orders, one after the other
    'Ich möchte einen Kaffee, bitte. Und eine Pizza.', 'Ich möchte einen Kaffee und ich möchte eine Pizza.', 'Ich nehme eine Pizza und ich nehme einen Kaffee.']) {
    const r = typed(de, sc, 0, a);
    assert.ok(r.ok, a);
    assert.equal(nextAfter(sc, 0, r), 3, a);
  }
  assert.equal(nextAfter(sc, 0, typed(de, sc, 0, 'Einen Kaffee, bitte.')), 1);
  assert.equal(nextAfter(sc, 0, typed(de, sc, 0, 'Ich möchte eine Pizza.')), 2);
  assert.equal(nextAfter(sc, 1, typed(de, sc, 1, 'Eine Pizza, bitte.')), 3);
  assert.equal(nextAfter(sc, 2, typed(de, sc, 2, 'Und einen Kaffee, bitte.')), 3);
  // after a verb the coffee is "einen Kaffee"
  assert.equal(typed(de, sc, 0, 'Ich möchte ein Kaffee und eine Pizza.').ok, false);
  // it was good, and the bill — the bill alone will do, the praise alone will not
  assert.ok(typed(de, sc, 3, 'Sehr gut, danke. Die Rechnung, bitte.').ok);
  assert.ok(typed(de, sc, 3, 'Ja, sehr gut! Zahlen, bitte.').ok);
  assert.ok(typed(de, sc, 3, 'Die Rechnung, bitte.').ok);
  // (a plain "good" is as good an answer as "very good")
  for (const a of ['Gut, danke. Die Rechnung, bitte.', 'Ja, es war gut. Die Rechnung, bitte.', 'Sehr gut, danke. Und die Rechnung, bitte.']) {
    assert.ok(typed(de, sc, 3, a).ok, a);
    assert.ok(heard(de, sc, 3, a).ok, `${a} (heard)`);
  }
  assert.equal(typed(de, sc, 3, 'Sehr gut, danke.').ok, false);
  assert.equal(typed(de, sc, 3, 'Gut, danke.').ok, false);
  // the fast price: asked again with what de01 and de06 teach
  assert.ok(sc.turns[4].repair);
  for (const a of ['Entschuldigung, wie viel?', 'Wie viel kostet das?', 'Entschuldigung, was kostet das?']) assert.ok(typed(de, sc, 4, a).ok, a);
  // the total with the tip: any amount
  for (const a of ['Zwölf, bitte.', 'Machen Sie zwölf.', 'Dreizehn, bitte.', 'Stimmt so.', 'Hier, zwölf Euro. Stimmt so.', 'Machen Sie zwölf Euro, bitte.']) assert.ok(typed(de, sc, 5, a).ok, a);
  // (euro is masculine in Hebrew: twelve euros, שנים־עשר יורו)
  assert.match(sc.turns[5].task.he, /שנים־עשר יורו/);
  assert.ok(heard(de, sc, 5, 'zwölf bitte').ok);
  // goodbye: Tschüss or the formal Auf Wiedersehen
  for (const a of ['Danke, tschüss!', 'Danke schön, auf Wiedersehen!', 'Auf Wiedersehen!', 'Danke, Ihnen auch!']) assert.ok(typed(de, sc, 6, a).ok, a);
});

test('de-kennenlernen: fine and asking back, a name and a place of the learner\'s own, asking again, "Ich lerne Deutsch"', () => {
  const sc = scene(de, 'de-kennenlernen');
  // asking back: she answers it; not asking back: she does not
  // (the full "Wie geht es dir?" that de03 teaches as well as the short one)
  for (const a of ['Gut, danke! Und dir?', 'Mir geht es gut. Und dir?', 'Sehr gut, und du?', 'Gut, danke. Und wie geht es dir?', 'Mir geht es gut. Und wie geht es dir?',
    'Danke, mir geht es gut. Wie geht es dir?']) {
    const r = typed(de, sc, 0, a);
    assert.ok(r.ok, a);
    assert.equal(nextAfter(sc, 0, r), 1, a);
    assert.equal(nextAfter(sc, 0, heard(de, sc, 0, a)), 1, `${a} (heard)`);
  }
  for (const a of ['Gut, danke.', 'Mir geht\'s gut.', 'Sehr gut.']) assert.equal(nextAfter(sc, 0, typed(de, sc, 0, a)), 2, a);
  assert.equal(nextAfter(sc, 0, heard(de, sc, 0, 'gut danke und dir')), 1);
  for (const at of [1, 2]) {
    for (const a of ['Ich heiße Noa.', 'Ich bin Tomer. Freut mich!', 'Mein Name ist Dani.']) {
      const r = typed(de, sc, at, a);
      assert.ok(r.ok, a);
      assert.equal(nextAfter(sc, at, r), 3, a);
    }
  }
  // (asking back with de02's own question, or with a "Freut mich!" first)
  for (const a of ['Ich komme aus Israel.', 'Aus Haifa.', 'Ich bin aus Israel. Und du?', 'Ich komme aus Israel. Woher kommst du?', 'Aus Israel. Und woher kommst du?',
    'Freut mich! Ich komme aus Israel.']) {
    assert.ok(typed(de, sc, 3, a).ok, a);
    assert.ok(heard(de, sc, 3, a).ok, `${a} (heard)`);
  }
  assert.ok(typed(de, sc, 4, 'Entschuldigung, langsamer, bitte.').ok);
  for (const a of ['Danke! Ich lerne Deutsch.', 'Danke, ich spreche ein bisschen Deutsch.', 'Ich lerne Deutsch.']) assert.ok(typed(de, sc, 5, a).ok, a);
  assert.equal(typed(de, sc, 5, 'Danke!').ok, false, 'the thanks alone says nothing about learning German');
});

// ── formal goodbyes (DF-m3) ─────────────────────────────────────────────────────────────────────────────────────
test('Auf Wiedersehen (de16) and Auf Wiederhören (de31) are taught, with English and Hebrew', () => {
  const bye = de.byId['de16:auf_wiedersehen'], phone = de.byId['de31:auf_wiederhoeren'];
  assert.ok(bye && phone);
  assert.equal(bye.t, 'Auf Wiedersehen!');
  assert.equal(phone.t, 'Auf Wiederhören!');
  for (const it of [bye, phone]) assert.ok(it.en && it.he && it.n?.en && it.n?.he, it.id);
  assert.match(phone.en, /phone/);
});

test('the closings of de-zug, de-termin and de-arzt: Auf Wiedersehen face to face, Auf Wiederhören on the phone', () => {
  const closing = (sc) => sc.turns.findIndex((tu) => /say goodbye/i.test(tu.task.en));
  const zug = scene(de, 'de-zug'), termin = scene(de, 'de-termin'), arzt = scene(de, 'de-arzt');
  // at the ticket counter and at the doctor's
  for (const sc of [zug, arzt]) {
    const at = closing(sc);
    assert.ok(at >= 0, sc.id);
    for (const a of ['Danke schön, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Auf Wiedersehen!', 'Danke, tschüss!']) assert.ok(typed(de, sc, at, a).ok, `${sc.id}: ${a}`);
    assert.equal(sc.turns[at].model, 'Vielen Dank! Auf Wiedersehen!', sc.id);
    // "Auf Wiederhören" is the phone's goodbye: never the answer face to face
    assert.equal(typed(de, sc, at, 'Auf Wiederhören!').ok, false, sc.id);
  }
  // on the phone to the hairdresser: both are heard there; the model takes the phone's
  const at = closing(termin);
  assert.equal(at, termin.turns.length - 1);
  for (const a of ['Auf Wiederhören!', 'Danke schön, auf Wiederhören!', 'Danke schön, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Ja, kein Problem. Vielen Dank! Auf Wiederhören!',
    'Alles klar. Danke schön! Auf Wiedersehen!', 'Ja, kein Problem. Vielen Dank! Tschüss!', 'Danke, tschüss!', 'Vielen Dank! Tschüss!', 'Tschüss!']) assert.ok(typed(de, termin, at, a).ok, `de-termin: ${a}`);
  assert.equal(termin.turns[at].model, 'Ja, kein Problem. Vielen Dank! Auf Wiederhören!');
  for (const sc of [zug, termin, arzt]) assert.ok(heard(de, sc, closing(sc), sc.turns[closing(sc)].model).ok, sc.id);
});

// The joined "thanks + Auf Wiederhören" at a counter is taken by the course's shared goodbyes (js/scenes.js
// CLOSING_UNITS.de lists de31): the phone's goodbye leaves that list in PKG-1's file (de: ['de01', 'de16']).
test('face to face, "Danke, auf Wiederhören!" is not taken either', () => {
  const closing = (sc) => sc.turns.findIndex((tu) => /say goodbye/i.test(tu.task.en));
  for (const id of ['de-zug', 'de-arzt']) {
    const sc = scene(de, id);
    for (const a of ['Danke, auf Wiederhören!', 'Vielen Dank! Auf Wiederhören!']) assert.equal(typed(de, sc, closing(sc), a).ok, false, `${id}: ${a}`);
  }
});

// ── drill cues (DF-m7) and the German Hebrew ────────────────────────────────────────────────────────────────────
test('a drill whose answer needs a word no unit teaches (a gender, a singular, a strong participle) gives it in its cue', () => {
  const drill = (u, id) => { const d = de.unitById[u].drills.find((x) => x.id === id); assert.ok(d, `${u} ${id}`); return d; };
  for (const [u, id, word] of [['de38', 'in_blau', 'Blau'], ['de24', 'ein_haus', 'das Haus'], ['de24', 'ein_nachbar', 'der Nachbar'], ['de30', 'ein_fuss', 'der Fuß'],
    ['de27', 'hier_ausgestiegen', 'ausgestiegen']]) {
    const d = drill(u, id);
    assert.ok(d.cue.en.includes(`[[${word}]]`) && d.cue.he.includes(`[[${word}]]`), `${u} ${id}`);
    assert.ok(d.to.includes(word.split(' ').pop()), `${u} ${id}: the word is the answer's`);
  }
});

test('German Hebrew: unit titles that fit anyone, and a feminine prompt where a woman says it otherwise', () => {
  assert.equal(de.unitById.de10.title.he, 'מה אני אוהב/ת');
  assert.equal(de.unitById.de18.title.he, 'במה עובדים?');
  assert.equal(de.unitById.de28.title.he, 'מכירים אותו?');
  for (const id of ['de30:ich_bin_seit_gestern_krank', 'de37:ich_freue_mich_auf_das_wochenende']) {
    const it = de.byId[id];
    assert.ok(it.hf && it.hf !== it.he, id);
  }
});

// ── travel tracks and scene unlocks (IP-1, IP-2, DF-m6, KNOWN #6) ───────────────────────────────────────────────
test('travel tracks: in course order, each unit once; de14 after de12, it16–it18 and pt17/pt18 on them', () => {
  for (const id of ['fr', 'it', 'pt', 'de']) {
    const at = (u) => COURSES[id].units.findIndex((x) => x.id === u);
    const list = TRACKS[id].travel;
    assert.ok(list.every((u) => at(u) >= 0), `${id}: units exist`);
    assert.equal(new Set(list).size, list.length, `${id}: each once`);
    assert.deepEqual(list, [...list].sort((a, b) => at(a) - at(b)), `${id}.travel in course order`);
  }
  const de2 = TRACKS.de.travel;
  assert.equal(de2[de2.indexOf('de12') + 1], 'de14');
  for (const [id, units] of [['it', ['it16', 'it17', 'it18']], ['pt', ['pt17', 'pt18']]]) {
    for (const u of units) assert.ok(TRACKS[id].travel.includes(u), `${id}: ${u}`);
  }
  // (it16 before it17: it17's conversation asks "Ti piace ballare?")
  assert.equal(TRACKS.it.travel[TRACKS.it.travel.indexOf('it17') - 1], 'it16');
  // the Spanish list: the roadmap's, with the units its scenes need (tests/kit.test.mjs)
  assert.deepEqual(TRACKS.es.travel, ['es01', 'es02', 'es03', 'es04', 'es05', 'es06', 'es61', 'es07', 'es08', 'es12', 'es15', 'es20', 'es22', 'es29', 'es30', 'es34', 'es43', 'es46', 'es47', 'es59']);
});

test('travel tracks: each unit\'s conversation is at least nine words in ten known when it comes on the track', () => {
  // (known as tools/known.mjs counts: the items of the track's units so far, the conversations before, the course's
  // international words and the speakers' names)
  for (const id of ['fr', 'it', 'pt', 'de']) {
    const c = COURSES[id];
    const known = intlOf(c), names = new Set([...castOf(c), STAND_IN.toLowerCase()]);
    for (const u of TRACKS[id].travel) {
      const unit = c.unitById[u];
      for (const it of unit.items) if (it.k !== 'l') for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) words(s, c.lang).split(' ').forEach((w) => w && known.add(w));
      const lines = (unit.story?.lines || []).map((l) => l.t);
      const total = lines.reduce((n, l) => n + words(l, c.lang).split(' ').filter(Boolean).length, 0);
      const { unknown } = unknownIn(c, lines.join(' '), known, names);
      assert.ok(!total || unknown.length / total <= 0.1, `${u}: ${unknown.length} of ${total} unknown (${[...new Set(unknown)].join(', ')})`);
      for (const l of lines) words(l, c.lang).split(' ').forEach((w) => w && known.add(w));
    }
  }
});

test('scene unlocks: it and pt have a scene from unit 7, and the shop, market and phone scenes open on the travel track', () => {
  const it = COURSES.it, pt = COURSES.pt, fr = COURSES.fr;
  assert.deepEqual(scene(it, 'it-bar').unlock, ['it04', 'it06']);
  assert.deepEqual(scene(pt, 'pt-lanchonete').unlock, ['pt04', 'pt06', 'pt31']);
  // (its repair model asks again with pt31's Desculpa, as it-bar's does without it09's Scusi: pt09's Como? comes later)
  const lanch = scene(pt, 'pt-lanchonete'), rep = lanch.turns.findIndex((tu) => tu.repair);
  assert.equal(lanch.turns[rep].model, 'Desculpa, quanto é?');
  assert.ok(heard(pt, lanch, rep, lanch.turns[rep].model).ok);
  assert.ok(!scene(it, 'it-alimentari').unlock.includes('it17'));
  assert.ok(!scene(pt, 'pt-feira').unlock.includes('pt17'));
  assert.ok(!scene(it, 'it-telefono').unlock.some((u) => u === 'it13' || u === 'it27'));
  assert.deepEqual(scene(fr, 'fr-marche').unlock, ['fr10', 'fr21', 'fr22']);
  assert.deepEqual(scene(fr, 'fr-restaurant').unlock, ['fr21', 'fr32']);
  for (const c of [it, pt]) {
    for (const travel of [false, true]) {
      const first = Math.min(...S.scenesOf(c).map((sc) => opensAt(c, sc, travel)));
      assert.ok(first <= 7, `${c.id}: first scene at ${first}${travel ? ' (travel)' : ''}`);
    }
  }
  // on the travel track, during it: the units each of these scenes waits for are all on the track
  for (const [c, ids] of [[it, ['it-bar', 'it-alimentari', 'it-telefono']], [pt, ['pt-lanchonete', 'pt-feira']], [fr, ['fr-marche', 'fr-restaurant']], [de, ['de-cafe', 'de-kennenlernen', 'de-zug', 'de-baeckerei']]]) {
    const track = TRACKS[c.id].travel;
    for (const id of ids) assert.ok(scene(c, id).unlock.every((u) => track.includes(u)), `${id} opens on the travel track`);
  }
});

test('the scenes that open earlier now: every model is said with words known when they open, in either order', () => {
  // (pt-feira's "Dois quilos" is the plural of the taught quilo, as before)
  const allowed = { 'pt-feira': ['T2 quilos'] };
  for (const [c, ids] of [[COURSES.it, ['it-bar', 'it-alimentari', 'it-telefono']], [COURSES.pt, ['pt-lanchonete', 'pt-feira']], [COURSES.fr, ['fr-marche', 'fr-restaurant']],
    [de, ['de-zug', 'de-baeckerei', 'de-weg', 'de-arzt', 'de-termin']]]) {
    for (const id of ids) {
      const sc = scene(c, id);
      for (const travel of [false, true]) {
        assert.deepEqual(unknownInModels(c, sc, travel).filter((w) => !(allowed[id] || []).includes(w)), [], `${id}${travel ? ' (travel)' : ''}`);
      }
      sc.turns.forEach((tu, i) => assert.ok(typed(c, sc, i, tu.model).ok, `${id} T${i} model`));
    }
  }
});
