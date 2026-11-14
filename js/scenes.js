// Talking without a key (W1-T, ROADMAP B2). Pure: no DOM, loads in Node.
//
// Scenes (data/<id>-scenes.js, data/FORMAT.md "Scenes") are short spoken exchanges with branches: the app
// says a line (heard, not shown), a task in the interface language says what to do, and the learner answers
// in their own words, by voice or by typing. This module is their state machine and their grading; the
// screen and the session step are js/views/scene.js.
//   · gradeTurn: checkSpoken / checkTyped against every accept group of the turn, the learner's own name
//     and places standing in for the course's (slots), numbers free where a number slot asks for one. The
//     first group that takes the answer picks the branch: turn.next[group], else the next turn.
//   · a repair phrase ("¿Puede repetir?", "Plus lentement") on an ordinary turn has the line said again,
//     slowly, at no cost: asking is the right move when one has not understood. On a repair turn (the line
//     comes fast, or with a word the learner cannot know) it is the expected answer.
//   · two misses and the turn's model answer is shown, to be said once; the scene goes on.
//   · the outcome rates an FSRS pseudo-card in cs.ext.scenes.cards (js/pseudo.js): 3 when every answer was
//     the learner's own, 2 when one model was shown, 1 otherwise.
//   · the daily `scene` slot: at most one scene a day (about 1.75 minutes, 1.5 in a short session), after
//     the first new item.
// It also holds the pure half of "Say it your way" (B2): which units have a speaking task, the starters,
// taught chunks found in a transcript, what to say (the unit's own model answer, or sentences of the unit
// picked for its questions), and the self-rating log.
//
// Stored per course: cs.ext.scenes = { cards: { sceneId: card }, last?, newAt?, meta: { sceneId: { n, r, ts } } }
//   last: when a scene was last finished (one a day); newAt: when a scene was first finished (new ones are
//   spaced out); meta: times played, the last rating and when.
// cs.ext.talk = { log: [{ u, r, ts, ms }] }: "Say it your way", self-rated 2 said it · 1 partly · 0 not yet.
// state.ext.talk = { formal?, call?, ai? }: the tutor's address and mode, and that the cheapest model was
// made the default once (js/ai.js).

import { checkTyped, checkSpoken, answerForms, words, fold, STAND_IN } from './grade.js';
import { time as clockTime, cardinal } from './numbers.js';
import { ratePseudo, duePseudo, cleanPseudoCards } from './pseudo.js';
import { DAY, dayStart } from './srs.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';
import { SOLID, cid, otherGender, withName } from './engine.js';

export const PKG = 'scenes';
export const TALK = 'talk';
// Two misses, then the model (ROADMAP B2). A line can be asked for again twice per turn.
export const MAX_TRIES = 2, MAX_REPEATS = 2;
// A repair turn's line comes faster than the learner's own rate; a line asked for again, and the line after
// a repair, slower.
export const FAST = 1.25, SLOW = 0.75;
// A scene in the daily plan: about 1.75 minutes (ROADMAP B2: 1.5–2), planned at 1.5 where the slot's share of
// a short session has no more room (5 minutes × 0.3); a step's time capped at 4.
export const SCENE_MS = 105000, SCENE_MIN_MS = 90000, SCENE_MAX_MS = 240000;
// New scenes come every other day until this many are known, then every third day (judgement).
export const KNOWN_TARGET = 5, NEW_EVERY = 2, NEW_EVERY_LATER = 3;
// A scene is done again after a day at the soonest and four months at the latest.
export const MIN_DAYS = 1, MAX_DAYS = 120;
export const SLOTS = ['number', 'name', 'place', 'time'];
// "Say it your way": the self-ratings kept.
export const TALK_LOG_MAX = 200;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x) => (Number.isFinite(x) ? x : 0);

// ── Which scenes there are, and which are open ───────────────────────────────
export const scenesOf = (course) => (Array.isArray(course?.scenes) ? course.scenes : [])
  .filter((s) => isObj(s) && typeof s.id === 'string' && Array.isArray(s.turns) && s.turns.length && Array.isArray(s.unlock));
export const sceneById = (course, id) => scenesOf(course).find((s) => s.id === id) || null;

// A unit is done once all its items have been met (as for a story, or a library text).
export function unitDone(course, cs, unitId) {
  const u = course.unitById?.[unitId];
  return !!u && u.items.length > 0 && u.items.every((i) => cs?.intro?.[i.id]);
}
export const sceneOpen = (course, cs, scene) => scene.unlock.length > 0 && scene.unlock.every((u) => unitDone(course, cs, u));
export const openScenes = (course, cs) => scenesOf(course).filter((s) => sceneOpen(course, cs, s));

// The scene that opens next, and the unit it waits for: the one whose last unlock unit comes first in the
// teaching order. { scene, unit } or null.
export function nextLocked(course, cs) {
  let best = null;
  for (const scene of scenesOf(course)) {
    if (sceneOpen(course, cs, scene)) continue;
    const units = scene.unlock.map((u) => course.unitById?.[u]).filter(Boolean);
    if (!units.length) continue;
    const unit = units.reduce((a, b) => (b.index > a.index ? b : a));
    if (!best || unit.index < best.unit.index) best = { scene, unit };
  }
  return best;
}

// ── Grading a turn ───────────────────────────────────────────────────────────
// A time with its "at", as each language says it (the slot frames take both): a las ocho, à huit heures, um acht
// Uhr. In Italian and Portuguese the "at" joins the article of the hour: alle otto, all'una, a mezzogiorno; às
// oito (also without "horas"), à uma, ao meio-dia, à meia-noite — and "quinze para as oito" takes none.
const AT = {
  es: (s) => (/^(mediodía|medianoche)/.test(s) ? [`a ${s}`, ...(s.startsWith('mediodía') ? [`al ${s}`] : [])] : [`a ${s}`]),
  fr: (s) => [`à ${s}`],
  de: (s) => [`um ${s}`],
  it: (s) => (s.startsWith('le ') ? [`alle ${s.slice(3)}`] : /^l['’]/.test(s) ? [`all'${s.slice(2)}`] : /^mezz(ogiorno|anotte)/.test(s) ? [`a ${s}`] : []),
  pt: (s) => {
    if (/\bpara\s+(as?|o)\b/.test(s)) return [];
    if (s.startsWith('meio-dia')) return [`ao ${s}`];
    if (/^(uma|meia-noite|zero)\b/.test(s)) return [`à ${s}`, ...(s === 'uma hora' ? ['à uma'] : [])];
    return [`às ${s}`, ...(/^\S+ horas$/.test(s) ? [`às ${s.slice(0, -6)}`] : [])];
  },
};
const PLACE = /(^|[\s'’])(Israel|Israël|Israele|Tel Aviv)\b/u;

// What a slot group accepts besides any answers of its own (t, alt): a bare number; a name, said alone or in the
// course's own "I'm Dani" sentences; a place, alone or in its "I'm from Israel" sentences; a time. Numbers in
// a number or time answer may be any number, and a name or place any of the learner's own (grade.js slots).
export function slotFrames(course, slot) {
  const lang = course.lang || '', id = lang.slice(0, 2);
  const own = (re) => (course.items || [])
    .filter((it) => it.k !== 'r' && it.k !== 'l' && it.k !== 'd' && !/\?\s*$/.test(it.t) && re.test(it.t) && it.t.split(/\s+/).length <= 6)
    .flatMap((it) => [it.t, ...(it.alt || [])]);
  if (slot === 'number') return [cardinal(2, lang) || '2'];
  if (slot === 'name') return [STAND_IN, ...own(new RegExp(`\\b${STAND_IN}\\b`))];
  if (slot === 'place') return ['Israel', ...own(PLACE)];
  if (slot === 'time') {
    const out = [];
    for (const [hh, mm] of [[8, 0], [8, 30], [8, 15], [7, 45], [12, 0], [13, 0], [20, 0]]) {
      for (const s of clockTime(hh, mm, lang)) out.push(s, ...(AT[id] ? AT[id](s) : []));
    }
    return [...new Set(out)];
  }
  return [];
}

// The accept groups of a turn, each with its answers and how they are compared. A repair turn has the
// course's repair phrases (and the scene's own) as a last group of its own.
// { index, kind: 'item' | 'text' | 'slot' | 'repair', targets, anyNumber }
export function groupsOf(course, scene, turn) {
  const out = (turn?.accept || []).map((a, index) => {
    if (typeof a === 'string') {
      const it = course.byId?.[a];
      // (an item that is not there — content mid-edit — takes nothing, rather than breaking the scene)
      return { index, kind: 'item', id: a, targets: it ? [it.t, ...(it.alt || [])] : [], anyNumber: false };
    }
    if (isObj(a) && SLOTS.includes(a.slot)) {
      // (its own answers, and the bare ones: "Tres." answers "¿Cuántas noches?" as well as "Tres noches.")
      const given = typeof a.t === 'string' && a.t.trim() ? [a.t, ...(Array.isArray(a.alt) ? a.alt : [])] : [];
      return { index, kind: 'slot', slot: a.slot, targets: [...new Set([...given, ...slotFrames(course, a.slot)])], anyNumber: a.slot === 'number' || a.slot === 'time' };
    }
    if (isObj(a) && typeof a.t === 'string') return { index, kind: 'text', targets: [a.t, ...(Array.isArray(a.alt) ? a.alt : [])], anyNumber: false };
    return { index, kind: 'none', targets: [], anyNumber: false };
  });
  if (turn?.repair) {
    const rep = repairTargets(course, scene, { own: false, again: true });
    if (rep.length) out.push({ index: out.length, kind: 'repair', targets: rep, anyNumber: false });
  }
  return out;
}

// The course's repair list (data/FORMAT.md, course `repair`) holds every way of getting through a sentence one
// has not caught: asking for it again or more slowly, but also "Do you speak English?", "How do you spell it?",
// "What does it mean?", "One moment". A repair turn's task asks for the line again ("That went by fast. Ask
// them to say it again."), so of the course's list it takes only the phrases that do that — told apart by the
// item's English meaning, the one field every course has. (A scene whose repair turn hides an unknown word
// lists "What does it mean?" among its own answers.)
const ASK_AGAIN = /\b(repeat|again|once more|one more time|slow(ly|er)?|too fast|didn'?t (catch|get|understand)|don'?t understand|what did you say|sorry|pardon)\b/i;
const NOT_AGAIN = /\b(english|spell|write|mean|how do you say|moment|word)\b/i;
export const asksAgain = (it) => !!it && ASK_AGAIN.test(it.en || '') && !NOT_AGAIN.test(it.en || '');

// Phrases that ask for a line again: the course's repair list (only the ask-again ones with `again`), and the
// answers of this scene's own repair turns (a course without a repair list still has those). On an ordinary
// turn any of them has the line said again; nothing is lost by being generous there.
export function repairTargets(course, scene = null, { own = true, again = false } = {}) {
  const out = [];
  for (const id of course.repair || []) {
    const it = course.byId?.[id];
    if (it && (!again || asksAgain(it))) out.push(it.t, ...(it.alt || []));
  }
  if (own && scene) {
    for (const tu of scene.turns || []) {
      if (!tu.repair) continue;
      for (const a of tu.accept || []) {
        if (typeof a === 'string') { const it = course.byId?.[a]; if (it) out.push(it.t, ...(it.alt || [])); }
        else if (isObj(a) && typeof a.t === 'string' && !a.slot) out.push(a.t, ...(Array.isArray(a.alt) ? a.alt : []));
      }
    }
  }
  return [...new Set(out.filter((x) => typeof x === 'string' && x.trim()))];
}

// Grades an answer to turn `at`: said (the recogniser's guesses, best first) or typed (a string).
// → { ok, group, heard, verdict, note, best, repair }    right: the group that took it; typed with a slip
//                                                         (verdict 'accent' | 'typo' | 'spelling'), best is
//                                                         the answer it was taken for, to show it written right
//   { ok: false, repeat: true, heard }                   asked for the line again (not on a repair turn)
//   { ok: false, empty: true }                           nothing heard or typed
//   { ok: false, heard }                                 not an answer to this turn
export function gradeTurn(course, scene, at, input, { typed = false } = {}) {
  const turn = scene?.turns?.[at];
  if (!turn) return { ok: false, heard: '' };
  const lang = course.lang || '', lexicon = course.lexicon || null;
  const said = (typed ? [String(input ?? '')] : (Array.isArray(input) ? input : [input])).map((x) => String(x ?? '')).filter((x) => x.trim());
  if (!said.length) return { ok: false, empty: true, heard: '' };
  // The learner's name and places stand in for the course's (slots), in every group: the answers are theirs.
  const test = (targets, anyNumber) => {
    const forms = answerForms(targets, lang);
    if (typed) {
      const r = checkTyped(said[0], forms, { lang, lexicon, typos: true, anyNumber, ownName: true, slots: true });
      return r.result === 'wrong' ? null : { heard: said[0], verdict: r.result, note: r.note || null, best: r.best || '' };
    }
    const r = checkSpoken(said, forms, lang, lexicon, { anyNumber, ownName: true, slots: true });
    return r.ok ? { heard: r.heard, verdict: 'ok', note: null, best: '' } : null;
  };
  for (const g of groupsOf(course, scene, turn)) {
    if (!g.targets.length) continue;
    const r = test(g.targets, g.anyNumber);
    if (r) return { ok: true, group: g.index, ...r, repair: g.kind === 'repair' };
  }
  if (!turn.repair) {
    const rep = repairTargets(course, scene);
    if (rep.length && test(rep, false)) return { ok: false, repeat: true, heard: said[0] };
  }
  return { ok: false, heard: said[0] };
}

// The group the turn's model answer belongs to (the branch taken after it is shown): 0 if it fits none.
export function modelGroup(course, scene, at) {
  const turn = scene?.turns?.[at];
  if (!turn?.model) return 0;
  const r = gradeTurn(course, scene, at, turn.model, { typed: true });
  return r.ok && r.group < (turn.accept || []).length ? r.group : 0;
}

// ── The state machine ────────────────────────────────────────────────────────
// A run of a scene. v: which line variant is used, the same for every turn (variant k of each turn belongs
// together: a price said fast in one turn is the price said slowly in the next).
// phase: 'turn' (waiting for an answer) · 'model' (the model is shown, to be said once) · 'done'.
export function startScene(scene, { rng = Math.random } = {}) {
  const n = Math.max(1, ...scene.turns.map((tu) => (Array.isArray(tu.app) && tu.app.length) || 1));
  return { id: scene.id, at: 0, v: Math.min(n - 1, Math.floor(rng() * n)), tries: 0, repeats: 0, pace: 0, phase: 'turn', log: [], steps: 0, done: false, last: '' };
}

// The line the app says now.
export function lineOf(scene, st, at = st.at) {
  const app = scene.turns[at]?.app || [];
  return app.length ? app[st.v % app.length] : '';
}

// How fast it is said (× the learner's rate): asked for again or after a repair, slower; a repair turn faster.
export function paceOf(scene, st) {
  if (st.pace) return st.pace;
  return scene.turns[st.at]?.repair ? FAST : 1;
}

const nextOf = (turn, group, at) => (Number.isInteger(turn?.next?.[group]) ? turn.next[group] : at + 1);

function advance(scene, st, to, afterRepair) {
  const steps = st.steps + 1;
  // (a branch that jumps back could loop: a run never takes more than twice as many turns as the scene has)
  if (!(to < scene.turns.length) || to < 0 || steps >= scene.turns.length * 2) return { ...st, steps, phase: 'done', done: true };
  return { ...st, steps, at: to, tries: 0, repeats: 0, pace: afterRepair ? SLOW : 0, phase: 'turn', last: '' };
}

// The learner answered (a verdict of gradeTurn). Returns the next state; the state given is not changed.
export function answerScene(scene, st, verdict) {
  if (st.done || st.phase !== 'turn' || !verdict) return st;
  const turn = scene.turns[st.at];
  if (verdict.ok) {
    // (typed with a slip: the answer written right goes with it, for the summary)
    const fix = verdict.verdict && verdict.verdict !== 'ok' && verdict.best && verdict.best !== verdict.heard ? { fix: verdict.best } : {};
    const log = [...st.log, { at: st.at, ok: true, tries: st.tries + 1, said: verdict.heard || '', group: verdict.group ?? 0, ...fix }];
    return advance(scene, { ...st, log }, nextOf(turn, verdict.group ?? 0, st.at), !!turn.repair);
  }
  if (verdict.empty) return st; // nothing was heard: no try is spent
  if (verdict.repeat && st.repeats < MAX_REPEATS) return { ...st, repeats: st.repeats + 1, pace: SLOW, last: verdict.heard || '' };
  const tries = st.tries + 1;
  return { ...st, tries, last: verdict.heard || '', phase: tries >= MAX_TRIES ? 'model' : 'turn' };
}

// "Show me": the model at once (counts as shown).
export const giveUp = (st) => (st.done || st.phase !== 'turn' ? st : { ...st, phase: 'model' });

// The model was said once (or the learner says they said it): on to the branch the model belongs to.
export function modelSaid(scene, st, { group = 0, said = '' } = {}) {
  if (st.done || st.phase !== 'model') return st;
  const turn = scene.turns[st.at];
  const log = [...st.log, { at: st.at, ok: false, model: true, tries: st.tries, said, group }];
  return advance(scene, { ...st, log }, nextOf(turn, group, st.at), !!turn.repair);
}

// How it went: answers of the learner's own, models shown, and the pseudo-card's rating.
export const ratingOf = (models) => (models === 0 ? 3 : models === 1 ? 2 : 1);
export function outcome(st) {
  const own = st.log.filter((r) => r.ok).length;
  const models = st.log.filter((r) => r.model).length;
  return { turns: st.log.length, own, models, rating: ratingOf(models) };
}

// Points for a scene, as for answers elsewhere: 3 for an answer of one's own, 1 for a model said.
export const sceneXp = (st) => { const o = outcome(st); return 3 * o.own + o.models; };

// ── The scene's memory card ──────────────────────────────────────────────────
const boxOf = (cs) => {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
  if (!isObj(box.meta)) box.meta = {};
  return box;
};

// Rates the scene's card from a finished run and notes the day. Returns { rating, card, fresh }.
export function finishScene(cs, scene, st, now = Date.now(), { rng = Math.random } = {}) {
  const box = boxOf(cs);
  const fresh = !box.cards?.[scene.id];
  const { rating } = outcome(st);
  const card = ratePseudo(cs, PKG, scene.id, rating, now, { rng, minDays: MIN_DAYS, maxDays: MAX_DAYS });
  box.last = now;
  if (fresh) box.newAt = now;
  const m = box.meta[scene.id] || { n: 0 };
  box.meta[scene.id] = { n: num(m.n) + 1, r: rating, ts: now };
  return { rating, card, fresh };
}

// For the Talk tab: is it new, ready again, or when does it come back.
export function sceneStatus(cs, id, now = Date.now()) {
  const card = cs.ext?.[PKG]?.cards?.[id];
  const meta = cs.ext?.[PKG]?.meta?.[id] || null;
  if (!card) return { fresh: true, due: false, at: null, meta };
  return { fresh: false, due: card.due <= now, at: card.due, meta };
}

// ── The daily slot (js/registry.js) ──────────────────────────────────────────
// Today's scene: none if one was finished today; else a scene whose card is due (most forgotten first);
// else a scene not done yet — every other day until five are known, then every third day.
export function sceneForToday(course, cs, now = Date.now()) {
  if (!course || !cs || course.script) return null;
  const box = isObj(cs.ext?.[PKG]) ? cs.ext[PKG] : {};
  if (Number.isFinite(box.last) && box.last >= dayStart(now)) return null;
  const open = openScenes(course, cs);
  if (!open.length) return null;
  const byId = new Map(open.map((s) => [s.id, s]));
  const due = duePseudo(cs, PKG, now).find((d) => byId.has(d.id));
  if (due) return { scene: byId.get(due.id), fresh: false };
  const cards = isObj(box.cards) ? box.cards : {};
  const fresh = open.find((s) => !cards[s.id]);
  if (!fresh) return null;
  const known = Object.values(cards).filter((c) => isObj(c) && c.reps > 0).length;
  const gap = known < KNOWN_TARGET ? NEW_EVERY : NEW_EVERY_LATER;
  if (Number.isFinite(box.newAt) && dayStart(now) - dayStart(box.newAt) < gap * DAY) return null;
  return { scene: fresh, fresh: true };
}

// Slot provider: the day's scene after the first new item (in the middle of the plan on a day without new
// items), time booked as open speaking. Not in a short catch-up, not with sound off (the lines are heard),
// not in the literacy course (its scenes are messages answered in writing, B10).
export function provideScene(ctx) {
  const { course, cs, now = Date.now(), mode = 'daily', catchUp = false, tog = null } = ctx || {};
  if (mode !== 'daily' || catchUp || !course || !cs) return null;
  if (tog && tog.audio === false) return null;
  // (the slot's share of the session: a 5-minute plan has room for a scene at the short end of 1.5–2 minutes)
  const room = Number.isFinite(ctx.budgetMs) ? ctx.budgetMs : SCENE_MS;
  if (room < SCENE_MIN_MS) return null;
  const pick = sceneForToday(course, cs, now);
  if (!pick) return null;
  const steps = Array.isArray(ctx.steps) ? ctx.steps : [];
  const at = steps.some((s) => s && s.kind === 'intro') ? 'afterNew' : Math.min(steps.length, 8);
  return { kind: 'scene', id: pick.scene.id, fresh: pick.fresh, at, ms: Math.min(SCENE_MS, room), timeKind: 'speak-open', maxMs: SCENE_MAX_MS };
}
export const SCENE_SLOT = { priority: 25, maxShare: 0.3, provide: provideScene };

// ── Stored data ──────────────────────────────────────────────────────────────
export function cleanScenes(raw) {
  if (!isObj(raw)) return undefined;
  const out = { cards: cleanPseudoCards(raw.cards), meta: {} };
  if (Number.isFinite(raw.last)) out.last = raw.last;
  if (Number.isFinite(raw.newAt)) out.newAt = raw.newAt;
  for (const [id, m] of Object.entries(isObj(raw.meta) ? raw.meta : {})) {
    if (id.length > 120 || !isObj(m)) continue;
    out.meta[id] = { n: Math.max(0, Math.round(num(m.n))), r: [1, 2, 3].includes(m.r) ? m.r : 1, ts: num(m.ts) };
  }
  return out;
}
export function cleanTalk(raw, { scope = 'course' } = {}) {
  if (!isObj(raw)) return undefined;
  if (scope === 'global') {
    const out = {};
    if (raw.formal === true) out.formal = true;
    if (raw.call === true) out.call = true;
    if (raw.ai === 1) out.ai = 1;
    return out;
  }
  const log = (Array.isArray(raw.log) ? raw.log : [])
    .filter((r) => isObj(r) && typeof r.u === 'string' && r.u.length <= 40 && [0, 1, 2].includes(r.r) && Number.isFinite(r.ts))
    .slice(-TALK_LOG_MAX)
    .map((r) => ({ u: r.u, r: r.r, ts: r.ts, ms: Math.max(0, Math.round(num(r.ms))) }));
  return { log };
}

// Registers the slot and the sanitizers once (js/views/scene.js at app start; tests).
let registered = false;
export function registerScenes() {
  if (registered) return;
  registered = true;
  registerSlot('scene', SCENE_SLOT);
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanScenes);
  if (!sanitizer(TALK)) registerSanitizer(TALK, cleanTalk);
}

// ── "Say it your way" ────────────────────────────────────────────────────────
// Units with a speaking task (unit `talk`) whose items have all been met, in teaching order; and the first
// unit with one, for "opens after unit N".
export const talkUnits = (course, cs) => (course.units || []).filter((u) => u.talk && unitDone(course, cs, u.id));
export const firstTalkUnit = (course) => (course.units || []).find((u) => u.talk) || null;

// The things of a unit the learner says (not what is only heard, not letters or drills), as theirs.
const sayable = (it, me) => !['r', 'l', 'd'].includes(it.k) && !otherGender(it, me);

// Starters: 4–6 of the unit's sentences the learner knows best — solid ones (stable for three weeks) first,
// sentences before single words, then the strongest of the rest. In the unit's order.
export function starters(course, cs, unit, me, n = 6) {
  const s = (it) => cs.cards?.[cid(it.id, 'prod')]?.s ?? cs.cards?.[cid(it.id, 'comp')]?.s ?? 0;
  return unit.items
    .map((it, i) => ({ it, i, s: s(it) }))
    .filter(({ it }) => sayable(it, me) && cs.intro?.[it.id])
    .sort((a, b) => Number(b.s >= SOLID) - Number(a.s >= SOLID) || Number(b.it.k === 's') - Number(a.it.k === 's') || b.s - a.s || a.i - b.i)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.it);
}

// A whole sentence: a capital (or ¿ ¡ first) and a full stop or question mark last; not a bare phrase.
const SENTENCE = /^[¿¡"«]?\p{Lu}.*[.!?…]["»]?$/u;

// ── What to say ──────────────────────────────────────────────────────────────
// A unit may bring its own model answer (unit `talk.model`: one answer per question, in the course language,
// "Dani" for the learner's name; or one answer for the whole task). Then that is the model answer.
// Without one, nothing is put together into a paragraph: a unit's sentences belong to different people and
// moments ("Wie ist Ihr Name?" is the receptionist's, "Vivo en el primer piso" and "Está en el tercer piso"
// do not go together), so a paragraph of them answers nothing. Instead, up to n of the unit's sentences that
// fit its questions are offered as sentences to use, each with its meaning — honestly labelled as that.
// → { written: true, rows: [{ q: {en, he} | null, t }] }     the unit's own model answer
//   { written: false, items: [item] }                         sentences of the unit, in its order
export function sayHelp(course, unit, me, n = 6) {
  const qs = Array.isArray(unit.talk?.q) ? unit.talk.q : [];
  const model = unit.talk?.model;
  const own = (Array.isArray(model) ? model : [model]).map((x) => (typeof x === 'string' ? x.trim() : ''));
  if (own.some(Boolean)) {
    const rows = own.map((x, i) => (x ? { q: Array.isArray(model) ? qs[i] || null : null, t: withName(x, course, me) } : null)).filter(Boolean);
    return { written: true, rows };
  }
  return { written: false, items: usefulSentences(unit, me, n) };
}

// Words of an English meaning or question, for matching one against the other: lower case, notes in
// brackets left out ("(formal)"), the commonest words dropped, a plain stem ("booked" = "book", "nights" =
// "night"). Question words count a third ("Ask where they live" ↔ "Where do you live?").
const STOP = new Set(('a an the and or but of to in on at for with by as is are am was were be been being do does did have has had will would '
  + 'can could should shall may might must it its this that these those there here they them their he him his she her we us our i me my '
  + 'you your not no yes so if then than too very also just about whether one ones some any all each other another more most much many '
  + 'say says said tell told answer answers ask asks asked talk describe someone something thing things get got let like up out back '
  + 'into over again now please').split(' '));
const WH = new Set(['what', 'when', 'where', 'which', 'who', 'whom', 'why', 'how', 'from']);
const stemOf = (w) => w.replace(/'(s|re|ve|ll|m|d)$/, '').replace(/ies$/, 'y').replace(/(ing|ed|es|s)$/, '').replace(/(.)\1$/, '$1');
// ("without switching to English": what follows a "without" or "not" is what is not wanted)
function meaningWords(text) {
  const out = new Map();
  const plain = String(text || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/\b(without|not)\b[^,.;:!?—]*/g, ' ');
  for (const w of plain.match(/[a-z]+(?:'[a-z]+)?/g) || []) {
    if (w.length < 2 || STOP.has(w)) continue;
    out.set(stemOf(w), WH.has(w) ? 1 / 3 : 1);
  }
  return out;
}
const asks = (q) => /\bask\b/i.test(q);
const answers = (q) => /\b(answer|say|tell|describe|explain)\b/i.test(q) || (/\?\s*$/.test(q) && !asks(q));
const isQuestion = (t) => /[?¿]/.test(t);
// The learner's own voice, in the meaning: "I've booked a room", "My number is…", "We arrive at ten".
const OWN_VOICE = /^[("'«]*(i|i'm|i've|i'll|i'd|my|we|we're|we've|we'll|our)\b/i;

// Up to n sentences (or phrases of two words or more) of the unit that fit its questions, in the unit's order.
// Each scores by the words its meaning shares with a question — words common to many of the unit's meanings
// count less — a question less where the learner is to answer, a statement less where they are only to ask;
// the learner's own voice counts a little on its own. Nothing that fits nothing; when fewer than three fit,
// the unit's statements fill up.
export function usefulSentences(unit, me, n = 6) {
  const pool = unit.items.filter((it) => sayable(it, me) && it.en && it.t.trim().split(/\s+/).length >= 2);
  const df = new Map();
  const words = new Map(pool.map((it) => [it, meaningWords(it.en)]));
  for (const w of words.values()) for (const k of w.keys()) df.set(k, (df.get(k) || 0) + 1);
  // (the questions, and the task itself at half weight: it sets the scene more than it asks for a sentence)
  const qs = [...(unit.talk?.q || []).map((q) => [q?.en || '', 1]), [unit.talk?.en || '', 0.5]].filter(([q]) => q);
  const anyAsk = qs.some(([q]) => asks(q));
  const scored = pool.map((it, i) => {
    let fit = 0;
    for (const [q, weight] of qs) {
      const want = meaningWords(q);
      let s = 0;
      for (const [k, wt] of words.get(it)) if (want.has(k)) s += (weight * Math.min(wt, want.get(k))) / df.get(k);
      // (a question where the learner is to answer — and much less where the question asked is someone
      // else's: "The owner asks what year you were born" fits "What year were you born?", the owner's line)
      if (isQuestion(it.t) && !asks(q)) s *= /\basks\b/i.test(q) ? 0.1 : answers(q) ? 0.3 : 1;
      if (!isQuestion(it.t) && asks(q) && !answers(q)) s *= 0.6;
      fit = Math.max(fit, s);
    }
    let s = fit + (OWN_VOICE.test(it.en) ? 0.4 : 0);
    if (isQuestion(it.t) && !anyAsk) s *= 0.5;
    if (!SENTENCE.test(it.t.trim())) s *= 0.8;
    return { it, i, s };
  });
  const picked = scored.filter((x) => x.s >= 0.3).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n);
  if (picked.length < 3) {
    for (const x of scored.filter((y) => !picked.includes(y) && !isQuestion(y.it.t) && SENTENCE.test(y.it.t.trim()))) {
      if (picked.length >= 3) break;
      picked.push(x);
    }
  }
  return picked.sort((a, b) => a.i - b.i).map((x) => x.it);
}

// Taught chunks in what was said: the transcript cut into pieces, each { t, id } — id the item whose words
// (a whole item: "con leche", "la cuenta, por favor") appear there in order, or null. Matched without case,
// accents or punctuation; the longest chunks first; "Dani" matches any one word (a name). A single word
// counts only when it is a word item of four letters or more. Returns { segs, used: [itemIds] }.
export function chunkMarks(text, items, lang = '') {
  const src = String(text ?? '');
  const key = (w) => fold(words(w, lang), lang);
  const toks = [...src.matchAll(/[\p{L}\p{M}\p{N}]+/gu)].map((m) => ({ at: m.index, end: m.index + m[0].length, k: key(m[0]) }));
  const anyName = key(STAND_IN);
  const chunks = [];
  for (const it of items || []) {
    if (!it || it.k === 'l' || it.k === 'd') continue;
    for (const s of [it.t, ...(it.alt || [])]) {
      const w = key(s).split(' ').filter(Boolean);
      if (!w.length || (w.length === 1 && (it.k !== 'w' || w[0].length < 4 || w[0] === anyName))) continue;
      chunks.push({ w, id: it.id });
    }
  }
  chunks.sort((a, b) => b.w.length - a.w.length);
  const taken = new Array(toks.length).fill(false);
  const ranges = [];
  for (const c of chunks) {
    for (let i = 0; i + c.w.length <= toks.length; i++) {
      if (!c.w.every((x, k) => !taken[i + k] && (x === anyName || toks[i + k].k === x))) continue;
      for (let k = 0; k < c.w.length; k++) taken[i + k] = true;
      ranges.push({ from: toks[i].at, to: toks[i + c.w.length - 1].end, id: c.id });
    }
  }
  ranges.sort((a, b) => a.from - b.from);
  const segs = [];
  let pos = 0;
  for (const r of ranges) {
    if (r.from > pos) segs.push({ t: src.slice(pos, r.from), id: null });
    segs.push({ t: src.slice(r.from, r.to), id: r.id });
    pos = r.to;
  }
  if (pos < src.length) segs.push({ t: src.slice(pos), id: null });
  return { segs, used: [...new Set(ranges.map((r) => r.id))] };
}

// Notes a self-rating (2 said it · 1 partly · 0 not yet): kept on the device, never an FSRS rating.
export function logTalk(cs, unitId, rating, now = Date.now(), ms = 0) {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[TALK]) ? ext[TALK] : (ext[TALK] = {});
  const log = Array.isArray(box.log) ? box.log : (box.log = []);
  log.push({ u: String(unitId).slice(0, 40), r: [0, 1, 2].includes(rating) ? rating : 0, ts: now, ms: Math.max(0, Math.round(num(ms))) });
  if (log.length > TALK_LOG_MAX) log.splice(0, log.length - TALK_LOG_MAX);
  return log[log.length - 1];
}
