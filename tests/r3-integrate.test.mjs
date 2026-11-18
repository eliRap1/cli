// Round 3, integration: the hand-offs the four packages left, applied.
// node --test tests/r3-integrate.test.mjs
//   1. fr-famille's first turn takes a name with "…Je suis de Tel Aviv, en Israël." (MY_NAME_AND_PLACE_FAMILLE);
//   2. the answer in the learner's own gender (engine drillModel) is what the hands-free walk says after a line, and what
//      the mistake notebook shows and plays (search.js missView); the reference search finds a line by its hm too;
//   3. pt02:d:nao_sou_brasileiro and pt40:d:entao take a woman's answer, and show it to her;
//   4. a scene's answer shown written right after a yes or no, or with an "and you?" after it, has its end mark
//      (grade.js markForm): "Ça va, et toi ?", "Sí, ¿tienes tiempo?", never "…, y tú." nor an open ¿;
//   5. fr-chemin opens after fr08 (where the directions are taught), each model said with words known by then, in the
//      usual order and on the travel and moving-there tracks — French scenes come earlier in weeks 5–8;
//   6. js/registry.js documents provide.waited(ctx); sw.js is daber-43 or later;
//   7. a state saved by daber-42 (tests/fixtures/state-daber-42.json: made with that build's own engine, kit and store —
//      Spanish and French practised, a travel goal on Spanish, About me a woman) loads with nothing lost.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { COURSES, loadAll } from '../js/courses.js';
await loadAll();
import * as S from '../js/scenes.js';
import * as W from '../js/walk.js';
import * as R from '../js/search.js';
import * as K from '../js/kit.js';
import { cid, drillModel, unitOrder } from '../js/engine.js';
import { answerForms, markForm, PAUSE_MARK, words, STAND_IN, checkTyped } from '../js/grade.js';
import { cardinal } from '../js/numbers.js';
import { DAY } from '../js/srs.js';
import { sanitize } from '../js/store.js';
import TRACKS from '../data/tracks.js';
import { intlOf, castOf, unknownIn } from '../tools/known.mjs';

const { fr, pt, es } = COURSES;
const ROOT = new URL('../', import.meta.url);
const typed = (c, id, at, x) => S.gradeTurn(c, S.sceneById(c, id), at, x, { typed: true });
const heard = (c, id, at, x) => S.gradeTurn(c, S.sceneById(c, id), at, [String(x).toLowerCase().replace(/[!?.,…¡¿]/g, '').replace(/\s+/g, ' ').trim()]);
const NOW = new Date('2026-03-10T09:00:00').getTime();

// ── 1 ──
test('R3 integration 1: fr-famille T0 takes a name with "Je suis de Tel Aviv, en Israël." — not that place alone', () => {
  for (const x of ["Bonjour ! Je m'appelle Dani. Je suis de Tel Aviv, en Israël.", "Bonjour, madame ! Je m'appelle Noa. Je suis de Tel Aviv, en Israël.",
    "Je m'appelle Noa. Je suis de Tel Aviv, en Israël. Enchantée !", "Bonjour ! Je suis Dani. J'habite à Tel Aviv, en Israël.",
    "Bonjour, madame ! Je m'appelle Dani. Je viens de Tel Aviv, en Israël."]) {
    const t = typed(fr, 'fr-famille', 0, x), h = heard(fr, 'fr-famille', 0, x);
    assert.ok(t.ok && h.ok, x);
    // (name and where from at once: the branch that does not ask "Vous venez d'où ?" afterwards)
    assert.equal(S.sceneById(fr, 'fr-famille').turns[0].next[t.group], 2, x);
  }
  for (const x of ['Je suis de Tel Aviv, en Israël.', "J'habite à Tel Aviv, en Israël."]) {
    assert.equal(typed(fr, 'fr-famille', 0, x).ok, false, x);
    assert.equal(heard(fr, 'fr-famille', 0, x).ok, false, x);
  }
});

// ── 2 ──
const blank = (c) => ({ started: NOW - 60 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} });
const card = (over = {}) => ({ s: 30, d: 5, due: NOW - DAY, last: NOW - 9 * DAY, reps: 4, lapses: 0, ...over });
test('R3 integration 2: the hands-free walk says a practised line in the learner\'s own gender (engine drillModel)', () => {
  const line = pt.byId['pt03:~3'];
  assert.deepEqual(line.gt, { m: 'Tô cansado, Ana. Muito cansado.', f: 'Tô cansada, Ana. Muito cansada.' });
  const cs = blank(pt);
  cs.intro[line.id] = NOW - 30 * DAY;
  // (a line still being learnt: one that is solid is left to the unit's own items, engine activeCard)
  cs.cards[cid(line.id, 'prod')] = card({ s: 3 });
  const HE = { lang: 'he-IL', ui: 'he', fallback: false }, EN = { lang: 'en-US', ui: 'en', fallback: false };
  const entry = (me, ui, prompt) => W.buildPlaylist(pt, cs, { now: NOW, minutes: 15, ui, prompt, me }).entries.find((e) => e.kind === 'prod' && e.id === line.id);
  // a woman hears her own prompt (hf) and then her own sentence, said twice
  const her = entry({ gender: 'f' }, 'he', HE);
  assert.equal(her.meaning, line.hf);
  assert.equal(her.target, line.gt.f);
  assert.deepEqual(her.segs.filter((s) => s.voice === 'target').map((s) => s.say), [line.gt.f, line.gt.f]);
  // her answer is taken
  assert.ok(checkTyped(line.gt.f, [her.target, line.t, ...(line.alt || [])], { lang: pt.lang }).result !== 'wrong');
  assert.equal(entry({ gender: 'm' }, 'he', HE).target, line.gt.m);
  assert.equal(entry({ gender: 'f' }, 'en', EN).target, line.gt.f, 'English prompts have no gender: her own form');
  assert.equal(entry({}, 'he', HE).target, line.t, 'no gender chosen: the line as written');
  // the walk follows the session's own rule: the very same function
  assert.equal(entry({ gender: 'f' }, 'he', HE).target, drillModel(line, { gender: 'f' }, [], pt.lang, { ex: 'speak', ui: 'he' }));
});

test('R3 integration 2: the mistake notebook shows and plays a drill or a line in the learner\'s own gender', () => {
  const d = fr.byId['fr03:d:je_suis_content'];
  assert.ok(d.gt, 'fr03 je_suis_content has its gender pair');
  const cs = blank(fr);
  cs.intro[d.id] = NOW - 10 * DAY;
  cs.miss = { [cid(d.id, 'prod')]: { input: 'Je suis tres contant.', ts: NOW - DAY, ex: 'transform' } };
  const [entry] = R.recentMisses(fr, cs, { now: NOW });
  const her = R.missView(fr, cs, entry, { gender: 'f' }, 'en');
  assert.equal(her.kind, 'diff');
  assert.equal(her.shown.t, d.gt.f, 'her own form shown and played');
  assert.ok(her.diff.target.some((w) => w.w.startsWith('contente')), JSON.stringify(her.diff.target.map((w) => w.w)));
  const his = R.missView(fr, cs, entry, { gender: 'm' }, 'en');
  assert.equal(his.shown, undefined, 'a man: the drill as written');
  assert.ok(his.diff.target.some((w) => /^content\b/.test(w.w)), JSON.stringify(his.diff.target.map((w) => w.w)));
  // the notebook passes the interface language on
  const [g] = R.notebook(fr, cs, { now: NOW, me: { gender: 'f' }, ui: 'he' });
  assert.equal(g.entries[0].view.shown.t, d.gt.f);
  // a line: in Hebrew a woman's own form only where her prompt was hers (pt03:~3 has hf)
  const line = pt.byId['pt03:~3'];
  const cp = blank(pt);
  cp.intro[line.id] = NOW - 10 * DAY;
  cp.miss = { [cid(line.id, 'prod')]: { input: 'To cansada Ana muito cansado', ts: NOW - DAY, ex: 'produce' } };
  const [e2] = R.recentMisses(pt, cp, { now: NOW });
  assert.equal(R.missView(pt, cp, e2, { gender: 'f' }, 'he').shown.t, line.gt.f);
  assert.equal(R.missView(pt, cp, e2, { gender: 'm' }, 'he').shown, undefined);
  // nothing given ("I don't know", a spoken answer marked "not yet": input '') — still her own form, as the answer
  // screen showed it; a man's, the item as written
  cs.miss = { [cid(d.id, 'prod')]: { input: '', ts: NOW - DAY, ex: 'transform' } };
  const [e3] = R.recentMisses(fr, cs, { now: NOW });
  const herNone = R.missView(fr, cs, e3, { gender: 'f' }, 'en');
  assert.equal(herNone.kind, 'none');
  assert.equal(herNone.shown.t, d.gt.f);
  assert.equal(R.missView(fr, cs, e3, { gender: 'm' }, 'en').shown, undefined);
  assert.equal(R.missView(fr, cs, e3, {}, 'en').shown, undefined, 'no gender chosen: the drill as written');
  cp.miss = { [cid(line.id, 'prod')]: { input: '', ts: NOW - DAY, ex: 'produce' } };
  const [e4] = R.recentMisses(pt, cp, { now: NOW });
  const herLine = R.missView(pt, cp, e4, { gender: 'f' }, 'he');
  assert.equal(herLine.kind, 'none');
  assert.equal(herLine.shown.t, line.gt.f);
  assert.equal(R.missView(pt, cp, e4, { gender: 'm' }, 'he').shown, undefined);
  const [g2] = R.notebook(pt, cp, { now: NOW, me: { gender: 'f' }, ui: 'he' });
  assert.equal(g2.entries[0].view.shown.t, line.gt.f);
  // a heard question's miss keeps its own answer (no gender form put in its place)
  const view = fs.readFileSync(new URL('js/views/mistakes.js', ROOT), 'utf8');
  assert.match(view, /const right = view\.shown \|\| item;/);
  assert.match(view, /R\.notebook\(course, cs, \{ now, me: learner\(\), ui \}\)/);
});

test('R3 integration 2: the reference search finds a practised line by its masculine prompt (hm)', () => {
  const line = es.byId['es36:~3'];
  assert.ok(line.hm);
  const cs = blank(es);
  cs.intro[line.id] = NOW - DAY;
  cs.stories.es36 = { ts: NOW - DAY, ok: 0, n: 1 };
  const found = R.search(R.buildIndex(es, cs), 'הייתי הולך לים', { lang: es.lang }).results;
  assert.ok(found.some((x) => x.key === 'l:es36:3'), JSON.stringify(found.map((x) => x.key)));
  // (and by the feminine prompt a line carries, hf)
  const her = es.byId['es36:~2'];
  assert.ok(her.hf);
  assert.ok(R.search(R.buildIndex(es, cs), 'גם אני הייתי נוסעת', { lang: es.lang }).results.some((x) => x.key === 'l:es36:2'));
});

// ── 3 ──
test('R3 integration 3: pt02 nao_sou_brasileiro and pt40 entao take a woman\'s answer and show it to her', () => {
  for (const [id, her, his] of [['pt02:d:nao_sou_brasileiro', 'Eu não sou brasileira.', 'Eu não sou brasileiro.'], ['pt40:d:entao', 'Estou cansada, então vou dormir.', 'Estou cansado, então vou dormir.']]) {
    const d = pt.byId[id];
    assert.deepEqual(d.gt, { m: his, f: her }, id);
    assert.notEqual(checkTyped(her, [d.t, ...d.alt], { lang: pt.lang }).result, 'wrong', id);
    assert.equal(drillModel(d, { gender: 'f' }, [], pt.lang), her);
    assert.equal(drillModel(d, { gender: 'm' }, [], pt.lang), his);
  }
  assert.notEqual(checkTyped('Tô cansada, então vou dormir.', [pt.byId['pt40:d:entao'].t, ...pt.byId['pt40:d:entao'].alt], { lang: pt.lang }).result, 'wrong');
});

// ── 4 ──
test('R3 integration 4: a form with a yes or no, or an "and you?", is shown with its end mark (grade.js markForm)', () => {
  const shown = (answers, lang) => Object.fromEntries(answerForms(answers, lang).map((f) => f.split(PAUSE_MARK).join('')).filter((f) => !answers.includes(f)).map((f) => [f, markForm(f, answers, lang)]));
  const esF = shown(['Claro, dime.', 'Estoy bien.', '¿Tienes tiempo?', '¡Muy bien!', 'Nada más, gracias. ¿Me cobras?'], 'es');
  assert.equal(esF['sí, claro, dime'], 'sí, claro, dime.');
  assert.equal(esF['Estoy bien, y tú'], 'Estoy bien, ¿y tú?');
  assert.equal(esF['Estoy bien, gracias y tú'], 'Estoy bien, gracias, ¿y tú?');
  assert.equal(esF['Estoy bien, gracias'], 'Estoy bien, gracias.');
  assert.equal(esF['sí, tienes tiempo'], 'sí, ¿tienes tiempo?');
  assert.equal(esF['sí, muy bien'], 'sí, ¡muy bien!');
  assert.equal(esF['no, nada más, gracias. ¿Me cobras'], 'no, nada más, gracias. ¿Me cobras?');
  const frF = shown(['Ça va.', 'Tu viens avec moi ?'], 'fr');
  assert.equal(frF['Ça va, et toi'], 'Ça va, et toi ?');
  assert.equal(frF['oui, tu viens avec moi '], 'oui, tu viens avec moi ?');
  assert.equal(shown(['Gut.'], 'de')['Gut, danke und dir'], 'Gut, danke, und dir?');
  assert.equal(shown(['Хорошо.'], 'ru')['Хорошо, а ты'], 'Хорошо, а ты?');
  // every one of them: an end mark, and no Spanish ¿ or ¡ left open
  for (const [lang, list] of [['es', esF], ['fr', frF]]) {
    for (const v of Object.values(list)) {
      assert.match(v, /[.!?]$/u, `${lang}: ${v}`);
      assert.ok(!/[¿¡][^?!]*$/u.test(v), `${lang}: ${v}`);
    }
  }
  // what is not such a form is left as it is (a listed answer; one with a mark of its own; a learner's name in it)
  assert.equal(markForm('Ponme una caña', ['Ponme una caña.'], 'es'), 'Ponme una caña');
  assert.equal(markForm('¿Cuánto cuesta?', ['¿Cuánto cuesta?'], 'es'), '¿Cuánto cuesta?');
  assert.equal(markForm('sí, me llamo Noa', ['Me llamo Dani.'], 'es'), 'sí, me llamo Noa.');
  // a listed answer that starts with its own yes ("Sí, vale. ¿Dónde estáis?", es-scenes.js es-llamada): its "Sí," is not
  // taken for a lead, so the correction is not built from another answer ("¡Vale! ¿Dónde estáis?") with its ¡ left open
  const vale = ['¡Vale! ¿Dónde estáis?', 'Sí, vale. ¿Dónde estáis?', 'Vale. ¿Dónde?', 'Sí. ¿Dónde estáis?'];
  assert.equal(markForm('Sí, vale. ¿Dónde estáis, y tú', vale, 'es'), 'Sí, vale. ¿Dónde estáis?, ¿y tú?');
  assert.equal(markForm('Sí, vale. ¿Dónde estáis, gracias y tú', vale, 'es'), 'Sí, vale. ¿Dónde estáis?, gracias, ¿y tú?');
  assert.equal(markForm('Sí, vale. ¿Dónde estáis', vale, 'es'), 'Sí, vale. ¿Dónde estáis?');
  // (and a lead before an answer that has none of its own is still taken off: "sí, ¡vale! ¿Dónde estáis?")
  assert.equal(markForm('sí, vale! ¿Dónde estáis', vale, 'es'), 'sí, ¡vale! ¿Dónde estáis?');
  for (const f of answerForms(vale, 'es').map((x) => x.split(PAUSE_MARK).join('')).filter((x) => !vale.includes(x))) {
    const v = markForm(f, vale, 'es');
    assert.match(v, /[.!?]$/u, v);
    assert.ok(!/[¿¡][^?!]*$/u.test(v) && !/¡[^!]*$/u.test(v), `open ¿ or ¡: ${f} → ${v}`);
  }
  // the grader's forms themselves are unchanged (grading is not touched)
  assert.ok(answerForms(['Claro, dime.'], 'es').includes('sí, claro, dime'));
});

test('R3 integration 4: in a scene, a slip after a yes or before an "and you?" is shown with the right mark', () => {
  const YES = { es: 'si', fr: 'oui', it: 'si', pt: 'sim', de: 'ja' }, TAIL = { es: 'y tu', fr: 'et toi', it: 'e tu', pt: 'e voce', de: 'und du' };
  const bare = (x) => x.normalize('NFD').replace(/[̀-ͯ]/gu, '').normalize('NFC');
  let n = 0, tails = 0;
  for (const c of ['es', 'fr', 'it', 'pt', 'de']) {
    for (const sc of S.scenesOf(COURSES[c]).slice(0, 4)) sc.turns.forEach((tu, at) => {
      for (const g of S.groupsOf(COURSES[c], sc, tu)) for (const t of g.targets.slice(0, 1)) {
        const core = bare(t).replace(/^[¡¿]/u, '').replace(/\s*[.!?…]+\s*$/u, '');
        for (const [kind, x] of [['lead', `${YES[c]}, ${core[0].toLowerCase()}${core.slice(1)}.`], ['tail', `${core}, ${TAIL[c]}.`]]) {
          const r = S.gradeTurn(COURSES[c], sc, at, x, { typed: true });
          if (!r.ok || r.verdict === 'ok' || !r.best || r.joined) continue;
          n++;
          assert.match(r.best, /[.!?…]\s*$/u, `${sc.id} T${at} ${x} → ${r.best}`);
          assert.ok(!/[¿¡][^?!]*$/u.test(r.best), `${sc.id} T${at} ${x} → ${r.best}`);
          if (kind === 'tail' && new RegExp(`${TAIL[c].split(' ')[0]} \\S+[?.!\\s]*$`, 'iu').test(bare(r.best))) { tails++; assert.match(r.best, /\?\s*$/u, `${sc.id} T${at} ${x} → ${r.best}`); }
        }
      }
    });
  }
  assert.ok(n >= 100 && tails >= 50, `checked ${n}, with "and you?" ${tails}`);
});

// ── 5 ──
const orderOf = (c, goal) => { const cs = blank(c); if (goal) K.setGoal(c, cs, goal, { now: 0 }); return unitOrder(c, cs).map((u) => u.id); };
function unknownInModels(c, sc, goal) {
  const order = orderOf(c, goal), at = Math.max(...sc.unlock.map((u) => order.indexOf(u)));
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
test('R3 integration 5: fr-chemin opens after fr08, its models said with words known then (usual, travel, moving there)', () => {
  const sc = S.sceneById(fr, 'fr-chemin');
  assert.deepEqual(sc.unlock, ['fr08']);
  for (const goal of [null, 'travel', 'live']) assert.deepEqual(unknownInModels(fr, sc, goal), [], goal || 'usual');
  // open once fr08 is met, before fr09
  const cs = blank(fr);
  for (const u of fr.units.slice(0, fr.units.findIndex((u) => u.id === 'fr08') + 1)) for (const it of u.items) cs.intro[it.id] = NOW - DAY;
  assert.equal(S.sceneOpen(fr, cs, sc), true);
  // every model answers its own turn, typed and heard, and the repair turn is answered with fr01's phrase
  sc.turns.forEach((tu, i) => {
    assert.ok(typed(fr, 'fr-chemin', i, tu.model).ok, `T${i} ${tu.model}`);
    assert.ok(heard(fr, 'fr-chemin', i, tu.model).ok, `T${i} ${tu.model} heard`);
  });
  assert.ok(sc.turns[1].repair && fr.byId['fr01:lentement_svp'].t === sc.turns[1].model);
  // the other French scenes keep what their models need
  for (const other of S.scenesOf(fr)) if (other.id !== 'fr-hotel') for (const goal of [null, 'live']) assert.deepEqual(unknownInModels(fr, other, goal), [], `${other.id} ${goal || 'usual'}`);
});

// ── 6 ──
test('R3 integration 6: registry documents provide.waited(ctx); sw.js is daber-43 or later', () => {
  const reg = fs.readFileSync(new URL('js/registry.js', ROOT), 'utf8');
  const plan = reg.slice(reg.indexOf('Daily plan'), reg.indexOf('Stored data'));
  assert.match(plan, /provide\.waited\?\(ctx\)/);
  assert.match(plan, /LATE_PRIORITY/);
  const sw = fs.readFileSync(new URL('sw.js', ROOT), 'utf8');
  const v = sw.match(/const VERSION = 'daber-(\d+)';/);
  assert.ok(v && Number(v[1]) >= 43, `sw.js VERSION is ${v && v[0]}`);
});

// ── 7 ──
test('R3 integration 7: a daber-42 state (two courses, a travel goal, a woman) loads with nothing lost', () => {
  const raw = JSON.parse(fs.readFileSync(new URL('./fixtures/state-daber-42.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(raw.courses).sort(), ['es', 'fr']);
  assert.equal(raw.courses.es.ext.goal.kind, 'travel');
  assert.equal(raw.ext.me.gender, 'f');
  const s = sanitize(structuredClone(raw));
  const same = (a, b, at) => assert.deepEqual(a, b, at);
  for (const k of ['ui', 'onboarded', 'course', 'days', 'log', 'milestones', 'backupAt']) same(s[k], raw[k], k);
  same(s.ext.me, raw.ext.me, 'About me');
  for (const k of Object.keys(raw.settings)) same(s.settings[k], raw.settings[k], `settings.${k}`);
  for (const id of ['es', 'fr']) {
    const a = raw.courses[id], b = s.courses[id];
    for (const k of Object.keys(a)) if (k !== 'ext') same(b[k], a[k], `${id}.${k}`);
    for (const k of Object.keys(a.ext)) same(b.ext[k], a.ext[k], `${id}.ext.${k}`);
  }
  // the goal's track is this build's travel track, the goal itself kept; French (no goal) has no order of its own
  K.syncTrack(es, s.courses.es);
  same(s.courses.es.track, TRACKS.es.travel, 'the travel track');
  same({ kind: s.courses.es.ext.goal.kind, date: s.courses.es.ext.goal.date, ts: s.courses.es.ext.goal.ts }, { kind: 'travel', date: raw.courses.es.ext.goal.date, ts: raw.courses.es.ext.goal.ts });
  assert.equal(K.syncTrack(fr, s.courses.fr), false);
  assert.equal(s.courses.fr.track, undefined);
  // the units met stay met, and the next new items come from where the learner was
  for (const id of ['es', 'fr']) {
    const c = COURSES[id], cs = s.courses[id];
    const met = Object.keys(cs.intro).filter((x) => c.byId[x]);
    assert.equal(met.length, Object.keys(raw.courses[id].intro).filter((x) => c.byId[x]).length, `${id}: every item met is still one of the course`);
    assert.ok(met.length > 40, `${id}: ${met.length} met`);
  }
});
