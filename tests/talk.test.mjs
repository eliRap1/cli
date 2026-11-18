// Talking without a key (W1-T, ROADMAP B2) and the tutor's upgrades (B18): the scene state machine (branches,
// slots, repair, models, ratings), the daily scene slot, "Say it your way", the Talk strings in Hebrew, the
// scene data of es and fr, and what the tutor sends (formal address, About me only when allowed, the
// cheapest model by default, the 95% gate on a made text).   node --test tests/talk.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as S from '../js/scenes.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { Session, cid } from '../js/engine.js';
import { DAY, dayStart } from '../js/srs.js';
import { state, sanitize } from '../js/store.js';
import { sanitizer, slots } from '../js/registry.js';
import { STRINGS } from '../js/i18n.js';
import talkStrings from '../js/strings/talk.js';
import * as AI from '../js/ai.js';

S.registerScenes();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const es = COURSES.es, fr = COURSES.fr;
const rng0 = () => 0;

// A learner who has met every item of the given units (in teaching order: the first n units).
function learnerOf(course, n, { solid = 30 } = {}) {
  const cs = { started: NOW - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
  for (const u of course.units.slice(0, n)) {
    cs.units[u.id] = NOW - 30 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 30 * DAY;
      for (const ty of ['comp', 'prod']) cs.cards[cid(it.id, ty)] = { s: solid, d: 5, due: NOW + 9 * DAY, last: NOW - 9 * DAY, reps: 4, lapses: 0 };
    }
  }
  return cs;
}
const unitsUpTo = (course, id) => course.units.findIndex((u) => u.id === id) + 1;
const typed = (course, scene, st, text) => S.gradeTurn(course, scene, st.at, text, { typed: true });
const said = (course, scene, st, guesses) => S.gradeTurn(course, scene, st.at, guesses);

// ── branches ─────────────────────────────────────────────────────────────────
test('the accept group that takes the answer selects the branch', () => {
  const cafe = S.sceneById(es, 'es-cafe');
  const go = (answer) => {
    const st = S.startScene(cafe, { rng: rng0 });
    const v = typed(es, cafe, st, answer);
    assert.ok(v.ok, `"${answer}" answers the order`);
    return { v, next: S.answerScene(cafe, st, v) };
  };
  // one coffee → "¿Algo más?"; two → asked about the milk; two with the milk said → straight to the bill
  assert.equal(go('Un café con leche, por favor.').next.at, 1);
  assert.equal(go('Dos cafés, por favor.').next.at, 2);
  assert.equal(go('Quiero dos cafés.').next.at, 2);
  const both = go('Oye, dos cafés con leche.');
  assert.equal(both.next.at, 3);
  assert.equal(both.v.note?.code, 'polite', 'a polite word at the edge is fine, with a note');
  // spoken, without punctuation or accents, as a recogniser writes it
  const st = S.startScene(cafe, { rng: rng0 });
  assert.equal(S.answerScene(cafe, st, said(es, cafe, st, ['dos cafes por favor'])).at, 2);
  // the same turn index for every variant of the line: one run uses one variant throughout
  const v1 = S.startScene(cafe, { rng: () => 0.99 });
  assert.equal(v1.v, 1);
  assert.equal(S.lineOf(cafe, v1, 4), cafe.turns[4].app[1]);
  assert.equal(S.lineOf(cafe, v1, 5), cafe.turns[5].app[1], 'the price said fast and said slowly are the same price');
  // branches merge again: the toilets' short way ends at the same goodbye as the beach's
  const camino = S.sceneById(es, 'es-camino');
  let c = S.startScene(camino, { rng: rng0 });
  c = S.answerScene(camino, c, typed(es, camino, c, 'Perdone, ¿dónde están los aseos?'));
  assert.equal(c.at, 3);
  c = S.answerScene(camino, c, typed(es, camino, c, '¿A la derecha?'));
  assert.equal(c.at, 4);
  c = S.answerScene(camino, c, typed(es, camino, c, 'Gracias, hasta luego.'));
  assert.ok(c.done && c.phase === 'done');
  assert.deepEqual(c.log.map((r) => r.at), [0, 3, 4]);
});

// ── slots ────────────────────────────────────────────────────────────────────
test('slot answers: any number, the learner\'s own name, place and time', () => {
  const scene = { id: 'x', unlock: ['es02'], turns: [
    { app: ['¿Cuántas noches?'], task: { en: '', he: '' }, accept: [{ slot: 'number', t: 'Dos noches.', alt: ['Para dos noches.'] }], model: 'Dos noches.' },
    { app: ['¿A nombre de quién?'], task: { en: '', he: '' }, accept: [{ slot: 'name', t: 'A nombre de Dani.' }], model: 'A nombre de Dani.' },
    { app: ['¿De dónde eres?'], task: { en: '', he: '' }, accept: [{ slot: 'place' }], model: 'Soy de Israel.' },
    { app: ['¿A qué hora?'], task: { en: '', he: '' }, accept: [{ slot: 'time' }], model: 'A las ocho.' },
  ] };
  const ok = (at, x) => S.gradeTurn(es, scene, at, x, { typed: true }).ok;
  for (const x of ['Tres noches.', 'Para cuatro noches, por favor.', 'Cinco.', '7 noches']) assert.ok(ok(0, x), x);
  assert.ok(!ok(0, 'Sí.'), 'a number slot still needs a number');
  for (const x of ['A nombre de Yoav.', 'Noa Cohen.', 'Me llamo Shira.', 'Soy Tal.']) assert.ok(ok(1, x), x);
  assert.ok(!ok(1, 'Tengo hambre.'), 'not a name');
  for (const x of ['Soy de Haifa.', 'Haifa.', 'Soy de Ramat Gan.', 'Vivo en Haifa.']) assert.ok(ok(2, x), x);
  for (const x of ['A las nueve.', 'A las nueve y media.', 'Las diez y cuarto.']) assert.ok(ok(3, x), x);
  assert.ok(!ok(3, 'Mañana.'));
  // spoken: a name the recogniser capitalises or not
  assert.ok(S.gradeTurn(es, scene, 1, ['a nombre de yoav']).ok);
  // French frames come from the French course
  assert.ok(S.slotFrames(fr, 'time').includes('à huit heures'));
  assert.ok(S.slotFrames(es, 'name').includes('Me llamo Dani.'));
});

// ── a slip in a typed answer ─────────────────────────────────────────────────
test('typed with a slip: counted, with the answer written right, kept for the summary', () => {
  const hotel = S.sceneById(es, 'es-hotel');
  const st = { ...S.startScene(hotel, { rng: rng0 }), at: 5 };
  const v = typed(es, hotel, st, 'puedo pagar con tarjetta');
  assert.ok(v.ok && v.verdict === 'typo', JSON.stringify(v));
  assert.match(v.best, /tarjeta/);
  const next = S.answerScene(hotel, st, v);
  assert.equal(next.log.at(-1).fix, v.best);
  const cafe = S.sceneById(es, 'es-cafe');
  const a = typed(es, cafe, { ...S.startScene(cafe), at: 3 }, 'Gracias, cuanto cuesta');
  assert.ok(a.ok && a.verdict === 'accent' && /Cuánto/.test(a.best), JSON.stringify(a));
  // right as typed: nothing to correct
  const ok = typed(es, cafe, { ...S.startScene(cafe), at: 3 }, 'Gracias. ¿Cuánto es?');
  assert.equal(ok.verdict, 'ok');
  assert.ok(!('fix' in S.answerScene(cafe, { ...S.startScene(cafe), at: 3 }, ok).log.at(-1)));
  // spoken answers carry no correction
  assert.equal(S.gradeTurn(es, cafe, 3, ['gracias cuanto es']).best, '');
});

// ── repair ───────────────────────────────────────────────────────────────────
test('a repair turn: the line comes fast, repair phrases answer it, the next line comes slowly', () => {
  const chemin = S.sceneById(fr, 'fr-chemin');
  let st = S.startScene(chemin, { rng: rng0 });
  st = S.answerScene(chemin, st, typed(fr, chemin, st, 'Excusez-moi, où est la gare ?'));
  assert.equal(st.at, 1);
  assert.ok(chemin.turns[1].repair);
  assert.equal(S.paceOf(chemin, st), S.FAST);
  // the course's own repair phrases (fr.js `repair`) are accepted, as a group of their own
  const v = typed(fr, chemin, st, 'Vous parlez trop vite pour moi.');
  assert.ok(v.ok && v.repair, 'a phrase from the course list');
  assert.equal(v.group, chemin.turns[1].accept.length);
  st = S.answerScene(chemin, st, v);
  assert.equal(st.at, 2);
  assert.equal(S.paceOf(chemin, st), S.SLOW, 'the line after a repair is said slowly');
  // answering a repair turn's line with something else is not a repair
  const st1 = S.answerScene(chemin, S.startScene(chemin, { rng: rng0 }), typed(fr, chemin, S.startScene(chemin), 'Pardon, où est la gare ?'));
  assert.ok(!typed(fr, chemin, st1, 'À gauche.').ok);
  // of the course's repair list, a repair turn ("ask them to say it again") takes only the ask-again phrases:
  // not "Do you speak English?", "How do you say…", "How do you spell it?", "I don't know this word"
  for (const x of ['Vous parlez anglais ?', 'Comment on dit ça en français ?', 'Ça s\'écrit comment ?', 'Je ne connais pas ce mot.', 'Un moment, s\'il vous plaît.', 'Ça veut dire quoi ?']) {
    assert.ok(!typed(fr, chemin, st1, x).ok, `${x}: not an answer to "ask them to say it again"`);
  }
  for (const x of ['Pardon ?', 'Je ne comprends pas.', 'Vous pouvez répéter, s\'il vous plaît ?', 'Encore une fois, s\'il vous plaît.']) assert.ok(typed(fr, chemin, st1, x).ok, x);
  const kept = (c) => (c.repair || []).filter((id) => S.asksAgain(c.byId[id])).map((id) => c.byId[id].en);
  for (const c of [fr, COURSES.de, COURSES.it, COURSES.pt]) {
    for (const en of kept(c)) assert.ok(!/English|spell|write|mean|moment/i.test(en), `${c.id}: ${en}`);
    assert.ok(kept(c).some((en) => /repeat|again|once more/i.test(en)) && kept(c).some((en) => /slow/i.test(en)), `${c.id}: repeat and slower kept`);
  }
  // on an ordinary turn any phrase of the list still has the line said again (asking is never wrong there)
  const cafe = S.sceneById(fr, 'fr-cafe');
  assert.ok(typed(fr, cafe, S.startScene(cafe), 'Vous parlez anglais ?').repeat);
});

test('asking for the line again on an ordinary turn costs nothing, twice', () => {
  const cafe = S.sceneById(es, 'es-cafe');
  let st = S.startScene(cafe, { rng: rng0 });
  // Spanish has no course repair list: the scene's own repair answers count
  const v = typed(es, cafe, st, '¿Puede repetir, por favor?');
  assert.ok(!v.ok && v.repeat);
  st = S.answerScene(cafe, st, v);
  assert.equal(st.tries, 0);
  assert.equal(st.repeats, 1);
  assert.equal(S.paceOf(cafe, st), S.SLOW);
  st = S.answerScene(cafe, st, typed(es, cafe, st, '¿Perdón?'));
  assert.equal(st.repeats, 2);
  // a third request is a miss like any other
  st = S.answerScene(cafe, st, typed(es, cafe, st, '¿Perdón?'));
  assert.equal(st.tries, 1);
  // nothing heard: no try spent
  assert.equal(S.answerScene(cafe, st, S.gradeTurn(es, cafe, st.at, [])).tries, 1);
});

// ── models and the rating ────────────────────────────────────────────────────
test('two misses show the model, said once; the outcome rates the scene 3 / 2 / 1', () => {
  const cafe = S.sceneById(es, 'es-cafe');
  let st = S.startScene(cafe, { rng: rng0 });
  st = S.answerScene(cafe, st, typed(es, cafe, st, 'Hola, Marta.'));
  assert.equal(st.phase, 'turn');
  st = S.answerScene(cafe, st, typed(es, cafe, st, 'No sé.'));
  assert.equal(st.phase, 'model');
  // the model's own group picks the branch (Un café con leche: one coffee → "¿Algo más?")
  assert.equal(S.modelGroup(es, cafe, 0), 1);
  st = S.modelSaid(cafe, st, { group: S.modelGroup(es, cafe, 0) });
  assert.equal(st.at, 1);
  assert.deepEqual(S.outcome(st), { turns: 1, own: 0, models: 1, rating: 2 });
  // "Show me" at once also counts as shown
  st = S.modelSaid(cafe, S.giveUp(st), { group: 0 });
  assert.equal(S.outcome(st).rating, 1);
  assert.equal(S.ratingOf(0), 3);
  // a whole run with every answer of one's own: rating 3, a card outside cs.cards
  const cs = learnerOf(es, unitsUpTo(es, 'es06'));
  let r = S.startScene(cafe, { rng: rng0 });
  for (const a of ['Un café, por favor.', 'Y un agua, por favor.', 'Gracias. ¿Cuánto es?', '¿Perdón?', 'Gracias, adiós.']) r = S.answerScene(cafe, r, typed(es, cafe, r, a));
  assert.ok(r.done);
  assert.equal(S.outcome(r).rating, 3);
  const before = JSON.stringify(cs.cards);
  const res = S.finishScene(cs, cafe, r, NOW, { rng: () => 0.5 });
  assert.equal(res.rating, 3);
  assert.ok(res.fresh);
  assert.equal(JSON.stringify(cs.cards), before, 'never in the item cards');
  assert.ok(cs.ext.scenes.cards['es-cafe'].due >= dayStart(NOW) + DAY, 'not again today');
  assert.equal(cs.ext.scenes.last, NOW);
  assert.equal(cs.ext.scenes.newAt, NOW);
  assert.deepEqual(cs.ext.scenes.meta['es-cafe'], { n: 1, r: 3, ts: NOW });
  assert.equal(S.sceneXp(r), 15);
  // the next run is not new any more
  assert.ok(!S.finishScene(cs, cafe, r, NOW + 3 * DAY).fresh);
  assert.equal(cs.ext.scenes.newAt, NOW);
});

// ── the daily slot ───────────────────────────────────────────────────────────
test('the scene slot: one a day, due first, new ones every other day until five are known', () => {
  const cs = learnerOf(es, unitsUpTo(es, 'es20'));
  const ctx = (extra = {}) => ({ course: es, cs, now: NOW, mode: 'daily', tog: { audio: true, mic: true }, steps: [{ kind: 'ex' }, { kind: 'intro' }], ...extra });
  const open = S.openScenes(es, cs).map((s) => s.id);
  // (in teaching order; the Spanish scenes of units 9–20 are content of their own: the rules below do not depend on them)
  assert.deepEqual(open.slice(0, 2), ['es-cafe', 'es-camino']);
  assert.ok(open.includes('es-hotel') && open.length >= 3);
  const first = S.provideScene(ctx());
  assert.deepEqual({ kind: first.kind, id: first.id, at: first.at, timeKind: first.timeKind, fresh: first.fresh }, { kind: 'scene', id: 'es-cafe', at: 'afterNew', timeKind: 'speak-open', fresh: true });
  assert.ok(first.ms >= 90000 && first.ms <= 120000, 'about 1.5–2 minutes');
  // no new item today: in the middle of the plan
  assert.equal(S.provideScene(ctx({ steps: Array.from({ length: 20 }, () => ({ kind: 'ex' })) })).at, 8);
  for (const off of [{ mode: 'qa' }, { catchUp: true }, { tog: { audio: false, mic: true } }]) assert.equal(S.provideScene(ctx(off)), null, JSON.stringify(off));
  assert.equal(S.provideScene({ ...ctx(), course: COURSES.ru, cs: learnerOf(COURSES.ru, 40) }), null, 'not in the literacy course');
  // done today: nothing more today; tomorrow no new one (every other day), the day after, the next new one
  const cafe = S.sceneById(es, 'es-cafe');
  let run = S.startScene(cafe, { rng: rng0 });
  run = S.modelSaid(cafe, S.giveUp(run), { group: 1 });
  S.finishScene(cs, cafe, { ...run, done: true }, NOW, { rng: () => 0.5 });
  assert.equal(S.provideScene(ctx()), null);
  const card = cs.ext.scenes.cards['es-cafe'];
  assert.equal(S.sceneForToday(es, cs, NOW + DAY)?.scene.id ?? null, card.due <= NOW + DAY ? 'es-cafe' : null);
  card.due = NOW + 10 * DAY;
  assert.equal(S.sceneForToday(es, cs, NOW + DAY), null, 'a new scene every other day');
  assert.equal(S.sceneForToday(es, cs, NOW + 2 * DAY).scene.id, 'es-camino');
  // a due scene comes before a new one
  card.due = NOW + 2 * DAY;
  assert.deepEqual(S.sceneForToday(es, cs, NOW + 2 * DAY + 3600e3), { scene: cafe, fresh: false });
  // five known: new ones every third day
  cs.ext.scenes.cards = Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'es-cafe', 'es-camino'].map((id) => [id, { s: 9, d: 5, due: NOW + 99 * DAY, last: NOW, reps: 2, lapses: 0 }]));
  cs.ext.scenes.newAt = NOW;
  cs.ext.scenes.last = NOW;
  assert.equal(S.sceneForToday(es, cs, NOW + 2 * DAY), null);
  assert.equal(S.sceneForToday(es, cs, NOW + 3 * DAY).scene.id, open[2], 'the next one not known yet');
});

test('in a real session the scene comes right after the first new item, within its share', () => {
  assert.ok(slots().some((s) => s.name === 'scene'));
  // es01–es06 learned three weeks ago, nothing due: today brings new items of es07 and the café scene
  const cs = learnerOf(es, unitsUpTo(es, 'es06'));
  const s = new Session({ course: es, cs, minutes: 10, now: NOW, rng: () => 0.42, recentAccuracy: 0.95, me: {} });
  const i = s.queue.findIndex((x) => x.kind === 'scene');
  assert.ok(i > 0, 'a scene step is planned');
  assert.equal(s.queue[i].id, 'es-cafe');
  assert.equal(s.queue[i - 1].kind, 'intro', 'right after the first new item');
  assert.equal(s.queue.findIndex((x) => x.kind === 'intro'), i - 1);
  // A five-minute session: the packages, the day's story and the message to answer share half of it (2½ minutes:
  // js/engine.js PACKAGE_SHARE, fix plan DF-2). With the story of es06 waiting (about 2½ minutes), there is no room
  // for a scene as well — the story is that day's, the scene comes the next day.
  const five = (cs) => new Session({ course: es, cs, minutes: 5, now: NOW, rng: () => 0.42, recentAccuracy: 0.95, me: {} });
  const withStory = five(learnerOf(es, unitsUpTo(es, 'es06')));
  assert.ok(withStory.queue.some((x) => x.kind === 'story'), 'the story is planned');
  assert.ok(!withStory.queue.some((x) => x.kind === 'scene'), 'and no scene beside it in five minutes');
  // …on a day without a story it has the scene, planned at the short end (the slot's share of five minutes is 1.5)
  const told = learnerOf(es, unitsUpTo(es, 'es06'));
  for (const u of es.units.slice(0, unitsUpTo(es, 'es06'))) if (u.story) told.stories[u.id] = { ts: NOW - 20 * DAY, ok: 3, n: 3 };
  told.ext.reply = { cards: {}, last: NOW - DAY };
  const short = five(told);
  assert.ok(!short.queue.some((x) => x.kind === 'story'));
  const sc = short.queue.find((x) => x.kind === 'scene');
  assert.ok(sc, 'a scene in a 5-minute plan');
  assert.equal(sc.ms, S.SCENE_MIN_MS);
  assert.equal(short.queue[short.queue.indexOf(sc) - 1].kind, 'intro');
  // less room than a short scene: none
  const ctx = { course: es, cs: learnerOf(es, unitsUpTo(es, 'es06')), now: NOW, mode: 'daily', steps: [{ kind: 'intro' }] };
  assert.equal(S.provideScene({ ...ctx, budgetMs: S.SCENE_MIN_MS - 1 }), null);
  assert.equal(S.provideScene({ ...ctx, budgetMs: 180000 }).ms, S.SCENE_MS);
});

// ── stored data ──────────────────────────────────────────────────────────────
test('scenes and talk data survive the repair step, cleaned', () => {
  assert.ok(sanitizer('scenes') && sanitizer('talk'));
  const raw = {
    v: 1, ui: 'en', onboarded: true, course: 'es', settings: {},
    courses: { es: { started: NOW, profile: {}, cards: {}, intro: {}, units: {}, sk: {}, ext: {
      scenes: { cards: { 'es-cafe': { s: 3, d: 5, due: NOW, last: NOW, reps: 1, lapses: 0 }, bad: 'x' }, last: NOW, newAt: 'x', meta: { 'es-cafe': { n: 2, r: 7, ts: NOW } } },
      talk: { log: [{ u: 'es61', r: 2, ts: NOW, ms: 61000 }, { u: 'es61', r: 9, ts: NOW }, 'x'] },
    } } },
    ext: { talk: { formal: true, call: 'yes', ai: 1, other: 1 } },
  };
  const s = sanitize(raw);
  const sc = s.courses.es.ext.scenes;
  assert.deepEqual(Object.keys(sc.cards), ['es-cafe']);
  assert.equal(sc.last, NOW);
  assert.ok(!('newAt' in sc));
  assert.deepEqual(sc.meta['es-cafe'], { n: 2, r: 1, ts: NOW });
  assert.deepEqual(s.courses.es.ext.talk, { log: [{ u: 'es61', r: 2, ts: NOW, ms: 61000 }] });
  assert.deepEqual(s.ext.talk, { formal: true, ai: 1 });
});

// ── Say it your way ──────────────────────────────────────────────────────────
test('say it your way: taught chunks in a transcript, starters, sentences to use, the log', () => {
  const unit = es.unitById.es61;
  const { segs, used } = S.chunkMarks('hola me pone un cafe con leche y una caña por favor', unit.items, es.lang);
  const hits = segs.filter((x) => x.id);
  assert.deepEqual(hits.map((x) => x.t), ['me pone un cafe con leche', 'una caña']);
  assert.deepEqual(used, ['es61:me_pone_cafe', 'es61:cana']);
  assert.equal(segs.map((x) => x.t).join(''), 'hola me pone un cafe con leche y una caña por favor', 'nothing lost or added');
  // "Dani" in a taught sentence stands for any name
  const named = S.chunkMarks('Hola, me llamo Noa.', es.unitById.es02.items, es.lang);
  assert.deepEqual(named.segs.filter((x) => x.id).map((x) => x.t), ['me llamo Noa']);
  // short single words are not marked as chunks
  assert.deepEqual(S.chunkMarks('sí no', es.unitById.es01.items, es.lang).used, []);

  const cs = learnerOf(es, unitsUpTo(es, 'es61'), { solid: 5 });
  cs.cards[cid('es61:nada_mas', 'prod')].s = 40;
  cs.cards[cid('es61:me_cobras', 'prod')].s = 30;
  const st = S.starters(es, cs, unit, {});
  assert.ok(st.length >= 4 && st.length <= 6);
  assert.ok(st.some((it) => it.id === 'es61:nada_mas') && st.some((it) => it.id === 'es61:me_cobras'), 'solid ones first');
  assert.ok(st.every((it) => it.k !== 'r'), 'never what is only heard');
  assert.ok(S.talkUnits(es, cs).some((u) => u.id === 'es61'));
  // what to say, without a model answer of the unit's own: sentences picked for the questions, never a
  // paragraph put together from lines of different people (the receptionist's "Wie ist Ihr Name?")
  const hotel = S.sayHelp(COURSES.de, COURSES.de.unitById.de16, {});
  assert.equal(hotel.written, false);
  const said = hotel.items.map((it) => it.t);
  assert.ok(said.includes('Ich habe ein Zimmer reserviert.') && said.includes('Kann ich mit Karte zahlen?'), said.join(' | '));
  assert.ok(!said.includes('Wie ist Ihr Name?') && !said.some((x) => /Ihr(en)? (Pass|Schlüssel)/.test(x)), 'not the receptionist\'s lines: ' + said.join(' | '));
  assert.ok(hotel.items.length >= 3 && hotel.items.length <= 6 && hotel.items.every((it) => it.en));
  const mk = (t, en, k = 's') => ({ id: 'x:' + t, t, en, he: 'ע', k });
  const flat = { id: 'x', talk: { en: 'You are viewing a flat.', he: '', q: [{ en: 'Ask whether the bills are included.' }, { en: 'The owner asks what year you were born. Answer.' }] }, items: [
    mk('¿Están incluidos los gastos?', 'Are the bills included?'),
    mk('Está en el tercer piso.', 'It\'s on the third floor.'),
    mk('¿En qué año naciste?', 'What year were you born? (informal)'),
    mk('Nací en mil novecientos noventa.', 'I was born in 1990.'),
    mk('Me llamo Dani.', 'My name is Dani.'),
    mk('el gato', 'the cat', 'w'),
    mk('Los gastos', 'the bills', 'r'),
  ] };
  const fh = S.sayHelp(es, flat, { name: 'Noa' }).items.map((it) => it.t);
  assert.ok(fh.includes('¿Están incluidos los gastos?') && fh.includes('Nací en mil novecientos noventa.'), fh.join(' | '));
  assert.ok(!fh.includes('¿En qué año naciste?'), 'the owner\'s question is not an answer to it');
  assert.ok(!fh.includes('Los gastos'), 'never what is only heard');
  assert.ok(!fh.includes('el gato'), 'nothing that fits nothing');
  // a unit's own model answer (talk.model, one per question): that, with the learner's name for Dani
  const own = S.sayHelp(es, { ...flat, talk: { ...flat.talk, model: ['¿Están incluidos los gastos?', 'Nací en mil novecientos noventa. Vivo con Dani.'] } }, { name: 'Noa' });
  assert.equal(own.written, true);
  assert.deepEqual(own.rows.map((r) => r.q?.en), flat.talk.q.map((q) => q.en));
  assert.equal(own.rows[1].t, 'Nací en mil novecientos noventa. Vivo con Noa.');
  assert.equal(S.sayHelp(es, { ...flat, talk: { ...flat.talk, model: 'Hola.' } }, {}).rows[0].q, null);
  for (let i = 0; i < S.TALK_LOG_MAX + 5; i++) S.logTalk(cs, 'es61', i % 3, NOW + i, 60000);
  assert.equal(cs.ext.talk.log.length, S.TALK_LOG_MAX);
  assert.deepEqual(cs.ext.talk.log.at(-1), { u: 'es61', r: (S.TALK_LOG_MAX + 4) % 3, ts: NOW + S.TALK_LOG_MAX + 4, ms: 60000 });
});

// ── the scene data ───────────────────────────────────────────────────────────
test('es and fr scenes: models fit their turns, accepts resolve, branches stay in the scene', () => {
  const want = { es: ['es-cafe', 'es-camino', 'es-hotel'], fr: ['fr-cafe', 'fr-chemin'] };
  for (const course of [es, fr]) {
    const list = S.scenesOf(course);
    for (const id of want[course.id]) assert.ok(list.some((s) => s.id === id), id);
    for (const sc of list) {
      assert.ok(sc.unlock.every((u) => course.unitById[u]), `${sc.id}: unlock units exist`);
      assert.ok(sc.title.he && sc.role.he && /[֐-׿]/.test(sc.title.he));
      sc.turns.forEach((tu, i) => {
        const at = `${sc.id} turn ${i}`;
        assert.ok(tu.app.length >= 1 && tu.task.en && /[֐-׿]/.test(tu.task.he), `${at}: line and task`);
        for (const a of tu.accept) {
          if (typeof a === 'string') assert.ok(course.byId[a], `${at}: ${a} exists`);
          else if (!a.slot) assert.ok(a.t.split(/\s+/).length <= 14, `${at}: a short literal`);
        }
        assert.ok(S.gradeTurn(course, sc, i, tu.model, { typed: true }).ok, `${at}: the model "${tu.model}" answers its own turn`);
        assert.ok(S.gradeTurn(course, sc, i, [tu.model.replace(/[¿?¡!.,]/g, '').toLowerCase()]).ok, `${at}: the model, as a recogniser hears it`);
        for (const to of Object.values(tu.next || {})) assert.ok(to > i && to < sc.turns.length, `${at}: next goes forward`);
      });
      // every run ends: the longest path is within the turns
      assert.ok(sc.turns.some((tu) => tu.repair), `${sc.id}: has a repair turn`);
    }
  }
});

// ── strings ──────────────────────────────────────────────────────────────────
test('Talk labels exist in Hebrew and render in the Hebrew interface', async () => {
  const { t } = await import('../js/i18n.js');
  for (const [k, [en, he]] of Object.entries(talkStrings)) {
    assert.ok(en && STRINGS[k], `${k} merged`);
    assert.ok(/[֐-׿]/.test(he), `${k}: Hebrew`);
    // the same placeholders in both
    assert.deepEqual((en.match(/\{\w+\}/g) || []).sort(), (he.match(/\{\w+\}/g) || []).sort(), `${k}: placeholders`);
  }
  const ui = state.ui;
  state.ui = 'he';
  try {
    assert.equal(t('navTalk'), 'דיבור');
    assert.equal(t('tkQuickN', { n: 5 }), '5 שאלות שאתם יודעים לענות עליהן');
    assert.equal(t('tkIn2'), 'בעוד יומיים');
    assert.equal(t('scShowMe'), 'להציג תשובה', 'a button: an infinitive');
  } finally { state.ui = ui; }
  // a title at the end brings its own mark: the strings end without a full stop (talk.js adds one if needed)
  for (const k of ['tkFirstScene', 'tkSayFirst']) for (const x of talkStrings[k]) assert.ok(/\{title\}$/.test(x), k);
});

// ── the tutor (B18) ──────────────────────────────────────────────────────────
test('the cheapest model is the default, with what a conversation costs', () => {
  const cheapest = AI.cheapestModel();
  const priced = AI.MODELS.map(([id]) => AI.estimateCost(id));
  assert.equal(AI.estimateCost(cheapest), Math.min(...priced));
  assert.ok(AI.MODELS.every((m) => Number.isFinite(m[2]) && Number.isFinite(m[3])), 'every model has its list prices');
  // a learner without a key: the old default is replaced once; with a key, the model in use is kept
  const fresh = { settings: { aiKey: '', aiModel: AI.MODELS[0][0] }, ext: {} };
  assert.ok(AI.defaultModel(fresh));
  assert.equal(fresh.settings.aiModel, cheapest);
  fresh.settings.aiModel = AI.MODELS[0][0];
  assert.ok(!AI.defaultModel(fresh), 'once only: a model chosen later stays');
  assert.equal(fresh.settings.aiModel, AI.MODELS[0][0]);
  const keyed = { settings: { aiKey: 'k', aiModel: AI.MODELS[0][0] }, ext: {} };
  assert.ok(!AI.defaultModel(keyed));
  assert.equal(keyed.settings.aiModel, AI.MODELS[0][0]);
  // the cost of a request, from the token counts the API reports: cache reads at each model's own price
  // (Opus 5.5 and Sonnet 5.5: 0.05× the input price; Haiku 5.5: 0.1×), writes at 1.25×
  const [id, , inp, out, read] = AI.MODELS[0];
  assert.equal(AI.costOf({ input_tokens: 1e6, output_tokens: 1e6 }, id), inp + out);
  assert.equal(AI.costOf({ cache_read_input_tokens: 1e6, cache_creation_input_tokens: 1e6 }, id), read + inp * 1.25);
  const priceOf = (mid) => AI.MODELS.find((m) => m[0] === mid);
  assert.equal(priceOf('claude-opus-5-5')[4], 0.2);
  assert.equal(priceOf('claude-sonnet-5-5')[4], 0.1);
  assert.ok(Math.abs(AI.costOf({ cache_read_input_tokens: 200000 }, 'claude-opus-5-5') - 0.04) < 1e-12);
  assert.ok(Math.abs(AI.costOf({ cache_read_input_tokens: 1e6 }, 'claude-haiku-5-5') - priceOf('claude-haiku-5-5')[2] * 0.1) < 1e-12);
  assert.equal(AI.money(0.001), '< $0.01');
  assert.equal(AI.money(0.404), '$0.40');
});

test('the tutor\'s instructions: formal address, About me only when allowed, a unit to practise', () => {
  const base = { course: es, known: ['Hola'], ui: 'en', scenario: 'At a bar' };
  assert.match(AI.tutorSystem(base), /Address the learner with tú\./);
  assert.match(AI.tutorSystem({ ...base, formal: true }), /Address the learner with usted \(the formal address/);
  assert.match(AI.tutorSystem({ ...base, course: fr, formal: true }), /with vous/);
  const me = { name: 'Noa', gender: 'f', city: 'Haifa', job: 'nurse', age: 34 };
  const shy = AI.tutorSystem({ ...base, me });
  assert.ok(!/Noa|Haifa|nurse|34 years/.test(shy), 'nothing about the learner without their consent');
  const open = AI.tutorSystem({ ...base, me: { ...me, aiOk: true } });
  assert.match(open, /their name is Noa; a woman; lives in Haifa; work or studies: nurse; 34 years old/);
  assert.ok(!/Noa/.test(AI.tutorSystem({ ...base, course: COURSES.ru, me })), 'nor in the spelling course');
  const sc = AI.unitScenario(es, es.unitById.es61);
  assert.match(sc, /^Practise unit \d+, "At the bar in Spain"/);
  assert.match(sc, /¿Me pone un café con leche\?/);
  assert.ok(!/\[\[/.test(sc), 'markup taken out');
  assert.equal(AI.TRIPS.length, 5);
  for (const tr of AI.TRIPS) assert.ok(talkStrings[tr.key], tr.key);
  // a correction to save: the corrected sentence with its meaning, never a line of Hebrew or a ✓
  assert.equal(AI.correctionOf('Quiero un café.\n"quero" → quiero'), 'Quiero un café.');
  assert.deepEqual(AI.correctionParts('Quiero un café. ||| אני רוצה קפה.\n"quero" → quiero'), { t: 'Quiero un café.', tr: 'אני רוצה קפה.' });
  assert.deepEqual(AI.correctionParts('Quiero un café.'), { t: 'Quiero un café.', tr: '' });
  assert.equal(AI.feedbackText('Quiero un café. ||| I want a coffee.\nquero → quiero'), 'Quiero un café. — I want a coffee.\nquero → quiero');
  assert.equal(AI.correctionOf('✓'), '');
  assert.equal(AI.correctionParts('✓'), null);
  assert.equal(AI.correctionOf('תיקון: המשפט נכון'), '');
  // the tutor is asked for the translation on the corrected sentence's line
  assert.match(AI.tutorSystem(base), /corrected sentence, then " \|\|\| " and its English translation/);
});

test('"Make me a text" is kept only at 95% known words; corrections parse', async () => {
  const cs = learnerOf(es, unitsUpTo(es, 'es06'));
  const replies = [];
  const realFetch = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = async (url, init) => {
    bodies.push(JSON.parse(init.body));
    const text = replies.shift();
    return { ok: true, status: 200, json: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text }], usage: { input_tokens: 1000, output_tokens: 200 } }) };
  };
  const key = state.settings.aiKey;
  state.settings.aiKey = 'test';
  try {
    let spent = 0;
    replies.push('Marta: Hola, buenos días. ||| Hi.\nLuis: Hola. ¿Qué quieres? ||| Hi.\nMarta: Quiero un café con leche, por favor. ||| A coffee.');
    const okText = await AI.makeText({ course: es, cs, known: ['Hola'], ui: 'en', onUsage: (u, m) => { spent += AI.costOf(u, m); } });
    assert.ok(okText.lines && okText.share >= 0.95);
    assert.deepEqual(okText.lines[0], { who: 'Marta', t: 'Hola, buenos días.', tr: 'Hi.' });
    assert.ok(spent > 0, 'its cost is reported');
    assert.equal(bodies[0].model, AI.aiModel());
    assert.ok(!('thinking' in bodies[0]) && !('temperature' in bodies[0]));
    // too many new words twice: refused, after asking once for a rewrite that names them
    replies.push('El ornitorrinco desayuna mermelada de frambuesa. ||| x\nLa ornitóloga contempla el horizonte. ||| y', 'El ornitorrinco desayuna mermelada. ||| x\nLa ornitóloga contempla el horizonte. ||| y');
    const hard = await AI.makeText({ course: es, cs, known: ['Hola'], ui: 'en' });
    assert.equal(hard.lines, null);
    assert.ok(hard.share < 0.95);
    assert.match(bodies.at(-1).messages.at(-1).content, /ornitorrinco/);
    replies.push('Quiero un cafe ||| אני רוצה קפה ||| חסר אקסנט\nTengo hambre ||| אני רעב ||| ✓\nnot a correction line');
    const fixes = await AI.sayCorrections({ course: es, ui: 'he', task: 'Order', transcript: 'quero un cafe' });
    assert.deepEqual(fixes[0], { t: 'Quiero un cafe', tr: 'אני רוצה קפה', why: 'חסר אקסנט' });
    assert.equal(fixes.length, 2);
  } finally {
    globalThis.fetch = realFetch;
    state.settings.aiKey = key;
  }
});
