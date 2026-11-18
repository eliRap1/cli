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

import { checkTyped, checkSpoken, answerForms, words, fold, STAND_IN, politeBare, sieveKeys, sieveInput, sievePasses, noWords, yesWords, NEAR_MISS, knownPlace, markForm } from './grade.js';
import { time as clockTime, cardinal } from './numbers.js';
import { ratePseudo, duePseudo, cleanPseudoCards } from './pseudo.js';
import { DAY, dayStart } from './srs.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';
import { SOLID, cid, otherGender, withName, learner } from './engine.js';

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
// The answers a turn lists are taken in every wording the course itself teaches for them (wordings, below): a
// taught item's other wordings inside them ("Mir geht's nicht gut. Ich habe Kopfschmerzen."), French without its
// "ne" ("Ça marche pas"), Brazilian pra / tô, the learner's own gender after "I am" ("Désolée, je suis déjà
// prise"), and each without its polite word ("y un vaso de agua" for "Y un vaso de agua, por favor.") — unless its
// task asks for that word ("Thank them and say goodbye": politeAsked). The groups of a turn are made once and kept
// (the data itself is never changed); a turn whose answers or task change is made again.
const groupsCache = new WeakMap();
export function groupsOf(course, scene, turn) {
  if (!isObj(turn)) return [];
  const sig = JSON.stringify([turn.accept || [], !!turn.repair, course.repair || [], course.lang || '', turn.task?.en || '']);
  let byTurn = groupsCache.get(course);
  if (!byTurn) groupsCache.set(course, (byTurn = new WeakMap()));
  const hit = byTurn.get(turn);
  if (hit && hit.sig === sig) return hit.groups;
  const keep = politeAsked(turn.task);
  const all = (list) => wordings(course, list, { keep });
  const out = (turn.accept || []).map((a, index) => {
    if (typeof a === 'string') {
      const it = course.byId?.[a];
      // (an item that is not there — content mid-edit — takes nothing, rather than breaking the scene)
      return { index, kind: 'item', id: a, targets: it ? all([it.t, ...(it.alt || [])]) : [], anyNumber: false };
    }
    if (isObj(a) && SLOTS.includes(a.slot)) {
      // (its own answers, and the bare ones: "Tres." answers "¿Cuántas noches?" as well as "Tres noches.")
      const given = typeof a.t === 'string' && a.t.trim() ? [a.t, ...(Array.isArray(a.alt) ? a.alt : [])] : [];
      return { index, kind: 'slot', slot: a.slot, targets: [...new Set([...all(given), ...slotFrames(course, a.slot)])], anyNumber: a.slot === 'number' || a.slot === 'time' };
    }
    if (isObj(a) && typeof a.t === 'string') return { index, kind: 'text', targets: all([a.t, ...(Array.isArray(a.alt) ? a.alt : [])]), anyNumber: false };
    return { index, kind: 'none', targets: [], anyNumber: false };
  });
  if (turn.repair) {
    const rep = repairTargets(course, scene, { own: false, again: true });
    if (rep.length) out.push({ index: out.length, kind: 'repair', targets: wordings(course, rep), anyNumber: false });
  }
  byTurn.set(turn, { sig, groups: out });
  return out;
}

// A turn's listed answers in every wording the course teaches for them (groupsOf): the answers themselves first,
// then their other wordings (js/courses.js lineVariants), then each of those without its polite word (grade.js
// politeBare) — but for the polite words the turn asks for (keep: politeAsked).
export function wordings(course, list, { keep = [] } = {}) {
  const lang = course.lang || '';
  const given = [...new Set((list || []).filter((x) => typeof x === 'string' && x.trim()))];
  const more = given.flatMap((x) => (typeof course.lineVariants === 'function' ? course.lineVariants(x) : []));
  const both = [...new Set([...given, ...more])];
  return [...new Set([...both, ...both.flatMap((x) => politeBare(x, lang, { keep }))])];
}

// The polite words a turn's task asks for (grade.js POLITE_KINDS), from its English: "Thank them and say goodbye"
// asks for the thanks, "Greet her" for the greeting, "Excuse yourself and ask…" for the excuse-me — or a please,
// which serves as one ("¿La playa, por favor?") — and "Say OK, …" for the OK. Those are the answer there, and stay.
const ASKED = {
  thanks: /\bthank/i, sorry: /\b(sorry|apologi[sz]e|excuse)/i, hello: /\b(greet|hello|say hi|good (morning|afternoon|evening|night))\b/i,
  please: /\b(please|politely|sorry|apologi[sz]e|excuse)/i, ok: /\b(ok|okay|agree|of course|all right|alright)\b/i,
};
export const politeAsked = (task) => Object.keys(ASKED).filter((k) => ASKED[k].test(isObj(task) && typeof task.en === 'string' ? task.en : ''));

// The words the sieve asks of each answer of a group (grade.js sieveKeys) — made once per group. (The forms that
// answerForms makes of an answer — a yes / no before it, "and you?" after it — only add words to it: an answer
// the sieve passes over has no form that could pass.)
const keysCache = new WeakMap();
function keysOf(group, lang) {
  let k = keysCache.get(group);
  if (!k) keysCache.set(group, (k = { keys: group.targets.map((x) => sieveKeys(x, lang)), forms: new Map() }));
  return k;
}
// The forms of these answers of a group that pass the sieve too, as answerForms makes them (each answer's made once
// and kept, with the words the sieve asks of each).
function formsFor(group, targets, lang, said) {
  const { forms } = keysOf(group, lang);
  const out = new Set();
  for (const t of targets) {
    let f = forms.get(t);
    if (!f) forms.set(t, (f = answerForms([t], lang).map((x) => [x, sieveKeys(x, lang)])));
    for (const [x, keys] of f) if (sievePasses(keys, said)) out.add(x);
  }
  return [...out];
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

// The course's thanks, goodbyes and wishes ("Grazie", "Arrivederci", "Buona giornata!", "Igualmente!"): one of them
// may be joined to an answer of a turn (gradeTurn). The items of the units that teach them (the first unit, and
// the unit of wishes and goodbyes where the course has one) whose meaning thanks, takes leave or wishes well —
// not a greeting ("Good evening" says hello too), nor a refusal or an acceptance ("Non, merci.", "Nein, danke."):
// a no or a yes joined to an answer changes it. (Not de31: its one goodbye, "Auf Wiederhören!", is the phone's —
// face to face, "Danke, auf Wiederhören!" is no goodbye; a phone scene lists it among its own answers.)
const CLOSING_UNITS = { es: ['es01', 'es40'], fr: ['fr01', 'fr31'], it: ['it01', 'it31'], pt: ['pt01', 'pt31'], de: ['de01', 'de16'] };
const CLOSING = /\b(thank|thanks|bye|goodbye|see you|have a (nice|good|great)|good night|you too|same to you|likewise|enjoy your)\b/i;
// (what takes leave or wishes well, as against a plain thanks: a turn whose task asks only for thanks — "Thank them,
// and ask how much it is" — takes a joined thanks, never a goodbye; an item that only thanks is a thanks)
const LEAVE = /\b(bye|goodbye|see you|have a (nice|good|great)|good night|you too|same to you|likewise|enjoy your|wish)\b/i;
const THANKS = /\bthanks?\b/i;
const closingCache = new WeakMap();
// kind 'thanks': only the course's plain thanks ("Gracias", "Vielen Dank"); otherwise every closing.
export function closingsOf(course, kind = 'all') {
  let byKind = closingCache.get(course);
  if (!byKind) closingCache.set(course, (byKind = {}));
  if (byKind[kind]) return byKind[kind];
  const lang = course.lang || '';
  const yesNo = new Set([...noWords(lang), ...yesWords(lang)].map((w) => fold(w, lang)));
  const opensYesNo = (t) => yesNo.has(fold(words(t, lang).split(' ')[0] || '', lang));
  const units = CLOSING_UNITS[String(course.lang || course.id || '').slice(0, 2)] || [];
  const out = units.flatMap((u) => course.unitById?.[u]?.items || [])
    .filter((it) => !['r', 'l', 'd'].includes(it.k) && !/\?\s*$/.test(it.t) && CLOSING.test(it.en || '') && !opensYesNo(it.t))
    .filter((it) => kind !== 'thanks' || (THANKS.test(it.en || '') && !LEAVE.test(it.en || '')))
    .flatMap((it) => [it.t, ...(it.alt || [])]);
  return (byKind[kind] = { index: -1, kind: 'closing', targets: wordings(course, out), anyNumber: false });
}

// A closing that names a time of day joins an answer only at that time of day: "Obrigada! Boa noite!" is no goodbye on
// a morning in Rio. The time is what the scene itself says: the turn's own answers (pt-rua lists "Tchau, bom dia!" and
// leaves "boa tarde" out), the other person's lines, and the scene's setting ("A busy morning in Rio"). Where these
// name daytime only, or evening only, a closing of the other time does not join; where they name both or neither, any
// does, as before. 1: daytime (morning, the day, the afternoon), 2: the evening and the night.
const TIME_OF_DAY = {
  es: [['buenos días', 1], ['buen día', 1], ['buenas tardes', 1], ['buenas noches', 2], ['que descanses', 2]],
  pt: [['bom dia', 1], ['boa tarde', 1], ['boa noite', 2]],
  fr: [['bonne journée', 1], ['bon après-midi', 1], ['bonsoir', 2], ['bonne soirée', 2], ['bonne nuit', 2]],
  it: [['buongiorno', 1], ['buona giornata', 1], ['buon pomeriggio', 1], ['buonasera', 2], ['buona sera', 2], ['buona serata', 2], ['buonanotte', 2], ['buona notte', 2]],
  de: [['guten Morgen', 1], ['schönen Tag', 1], ['guten Abend', 2], ['schönen Abend', 2], ['gute Nacht', 2]],
};
const ROLE_TIME = [[/\b(morning|afternoon)\b/i, 1], [/\b(evening|night|tonight)\b/i, 2]];
// The times of day these texts name: a bit each (1 | 2), 0 for none.
export function timesOfDay(texts, lang = '') {
  const key = (x) => ` ${fold(words(x, lang), lang)} `;
  const phrases = (TIME_OF_DAY[lang.slice(0, 2)] || []).map(([p, bit]) => [key(p), bit]);
  let out = 0;
  for (const x of texts) {
    if (typeof x !== 'string') continue;
    const k = key(x);
    for (const [p, bit] of phrases) if (k.includes(p)) out |= bit;
    if (out === 3) break;
  }
  return out;
}
// The course's closings of this kind (closingsOf) that may join an answer of turn `at`: those of the scene's time of
// day, where the scene names one (above). Made once per turn.
const turnClosingsCache = new WeakMap();
export function turnClosings(course, scene, at, kind) {
  const base = closingsOf(course, kind);
  const turn = scene?.turns?.[at];
  if (kind !== 'all' || !turn || !base.targets.length) return base;
  const sig = JSON.stringify([turn.accept || [], (scene.turns || []).map((tu) => tu.app || []), scene.role?.en || '', course.lang || '']);
  const hit = turnClosingsCache.get(turn);
  if (hit && hit.sig === sig && hit.base === base) return hit.group;
  const lang = course.lang || '';
  const role = ROLE_TIME.reduce((m, [re, bit]) => (re.test(scene.role?.en || '') ? m | bit : m), 0);
  const when = role | timesOfDay([...groupsOf(course, scene, turn).flatMap((g) => g.targets), ...(scene.turns || []).flatMap((tu) => tu.app || [])], lang);
  const targets = when === 1 || when === 2 ? base.targets.filter((x) => { const t = timesOfDay([x], lang); return !t || (t & when); }) : base.targets;
  const group = targets.length === base.targets.length ? base : { index: -1, kind: 'closing', targets, anyNumber: false };
  turnClosingsCache.set(turn, { sig, base, group });
  return group;
}
// The phrases that have a line said again on an ordinary turn (repairTargets), as a group of their own: made once
// per scene.
const againCache = new WeakMap();
function againGroup(course, scene) {
  const key = isObj(scene) ? scene : againCache;
  let byCourse = againCache.get(course);
  if (!byCourse) againCache.set(course, (byCourse = new WeakMap()));
  const sig = JSON.stringify([course.repair || [], (scene?.turns || []).map((tu) => (tu.repair ? tu.accept : 0))]);
  const hit = byCourse.get(key);
  if (hit && hit.sig === sig) return hit.group;
  const group = { index: -1, kind: 'again', targets: repairTargets(course, scene), anyNumber: false };
  byCourse.set(key, { sig, group });
  return group;
}

// Where one is from, said after one's name: a turn whose answers say both at once ("Je m'appelle Dani. Je suis
// d'Israël.") takes them with more in between ("Bonjour madame, je suis Dani, un ami de Léa. Je suis d'Israël."): a
// name answer of the turn joined to a sentence of those answers that says where one is from (the learner's own place
// standing in), on the branch of the answers that say both (gradeTurn, joinedAnswer). A place is never a name, so
// this is the one way such an answer is taken. → { index: -1, kind: 'place', of, targets } (of: the group that says
// both), or null where no answer of the turn says both. Made once per turn.
const OWN_PLACE_AT = /(^|[\s'’])(Tel Aviv|Israel|Israël|Israele)(?![\p{L}])/u;
const placeCache = new WeakMap();
export function placeGroup(course, scene, turn) {
  if (!isObj(turn)) return null;
  const groups = groupsOf(course, scene, turn);
  const hit = placeCache.get(turn);
  if (hit && hit.groups === groups) return hit.group;
  let group = null;
  const name = new RegExp(`\\b${STAND_IN}\\b`);
  for (const g of groups) {
    if (g.kind === 'repair') continue;
    // (each sentence, or piece between commas, of an answer that says both, that says where one is from and no name;
    // no lookbehind: older Safari cannot parse it)
    const pieces = g.targets.filter((t) => name.test(t) && OWN_PLACE_AT.test(t))
      .flatMap((t) => t.match(/[^.!?…,]+[.!?…,]*/gu) || []).map((x) => x.trim().replace(/,$/, '.'))
      .filter((x) => OWN_PLACE_AT.test(x) && !name.test(x));
    if (pieces.length) { group = { index: -1, kind: 'place', of: g.index, targets: [...new Set(pieces)], anyNumber: false }; break; }
  }
  placeCache.set(turn, { groups, group });
  return group;
}

// "and", per language: where two answers are joined ("Grazie e arrivederci!").
const AND = { es: ['y', 'e'], fr: ['et'], it: ['e', 'ed'], pt: ['e'], de: ['und'], ru: ['и'] };
// Two answers joined are tried only in an utterance of this many words at most.
const JOIN_MAX_WORDS = 14;

// A turn made ready ahead of its answer (js/views/scene.js, while the other person's line is said): its groups —
// its answers in every wording, the most a turn's first answer waits for (up to some 70 ms on a laptop, four times
// that on a mid-range phone) — the course's closings and the phrases that ask for the line again, each with the
// words the sieve asks of its answers. All are kept, so gradeTurn finds them made. Returns the turn's groups.
export function prepareTurn(course, scene, at) {
  const turn = scene?.turns?.[at];
  if (!turn) return [];
  const lang = course.lang || '';
  const groups = groupsOf(course, scene, turn);
  const kind = closingTurn(scene, at);
  const closing = kind ? [turnClosings(course, scene, at, kind)] : [];
  for (const g of [...groups, ...closing, ...(turn.repair ? [] : [againGroup(course, scene)])]) if (g.targets.length) keysOf(g, lang);
  return groups;
}

// Which of the course's closings may be joined to an answer of turn `at` (gradeTurn): all of them ('all') on a turn
// whose task takes leave or wishes well ("Thank him and say goodbye") and on a turn after which the scene can end;
// only a plain thanks ('thanks') on a turn whose task asks for thanks in mid-conversation ("Thank them, and ask how
// much it is"); none (null) anywhere else — "Adiós, tengo una reserva." where the task says "Greet them" mixes up
// hello and goodbye, and "Gracias. ¿Cuánto es? Adiós." leaves before paying.
export function closingTurn(scene, at) {
  const turn = scene?.turns?.[at];
  if (!turn) return null;
  const task = turn.task?.en || '';
  const n = scene.turns.length;
  if (LEAVE.test(task) || at === n - 1 || Object.values(turn.next || {}).some((x) => Number.isInteger(x) && (x < 0 || x >= n))) return 'all';
  return THANKS.test(task) ? 'thanks' : null;
}

// Grades an answer to turn `at`: said (the recogniser's guesses, best first) or typed (a string).
// → { ok, group, heard, verdict, note, best, repair }    right: the group that took it; typed with a slip
//                                                         (verdict 'accent' | 'typo' | 'spelling'), best is
//                                                         the answer it was taken for, to show it written right
//   { ok: false, repeat: true, heard }                   asked for the line again (not on a repair turn)
//   { ok: false, empty: true }                           nothing heard or typed
//   { ok: false, near: true, heard, group, best, why }   a near miss (grade.js NEAR_MISS): an answer of the turn but
//                                                         for a French elision ("Je suis de Israël."), or, typed, one
//                                                         letter off in a word of the course ("J'adore le fromaje.") —
//                                                         not right (a try is spent), but shown written right (best),
//                                                         with why ({ code, en, he }: [[…]] marks the target language)
//   { ok: false, heard }                                 not an answer to this turn
// The learner's own name stands in for the course's in every group, and their own place for the stand-in places
// Israel and Tel Aviv ("Und ich komme aus Haifa."); other places, names, numbers and times only in a slot group,
// where the turn asks for one ("Ich fahre nach Hamburg." is no answer where the turn wants Berlin). A place said with
// its "from" ("Je suis d'Israël.", "Soy de Haifa.") is never a name. Two answers joined in one breath ("Grazie e
// arrivederci!", "Grazie, altrettanto! Arrivederci!") are right too: one of the turn's answers, and either another of
// them (on the same branch) or one of the course's thanks, goodbyes and wishes — a goodbye or a wish only where the
// task takes leave or the scene can end, a plain thanks also where the task asks for thanks, neither anywhere else
// (closingTurn), and one that names a time of day only at the scene's time of day (turnClosings); the branch is the
// first one's. sieve: false checks every answer in full (tests).
export function gradeTurn(course, scene, at, input, { typed = false, sieve = true } = {}) {
  const turn = scene?.turns?.[at];
  if (!turn) return { ok: false, heard: '' };
  const lang = course.lang || '', lexicon = course.lexicon || null;
  const said = (typed ? [String(input ?? '')] : (Array.isArray(input) ? input : [input])).map((x) => String(x ?? '')).filter((x) => x.trim());
  if (!said.length) return { ok: false, empty: true, heard: '' };
  // The first near miss of the turn's own groups, in their order (returned when nothing takes the answer).
  let near = null;
  // (the answers that share too few words with what was said are not checked in full: grade.js sievePasses)
  // spoken: checked as heard (checkSpoken), or as written (checkTyped — a near miss looked for in what was heard is
  // checked as written, with no slip forgiven); look: a near miss is noted.
  const test = (g, what, keys = sieve ? sieveInput(what, lang) : null, { spoken = !typed, look = false } = {}) => {
    const need = keys ? keysOf(g, lang).keys : null;
    const targets = keys ? g.targets.filter((x, i) => sievePasses(need[i], keys)) : g.targets;
    if (!targets.length) return null;
    const list = keys ? formsFor(g, targets, lang, keys) : answerForms(targets, lang);
    if (!list.length) return null;
    const opts = { anyNumber: g.anyNumber, ownName: true, slots: g.kind === 'slot' ? true : 'own' };
    if (!spoken) {
      const r = checkTyped(what[0], list, { lang, lexicon, typos: typed, ...opts });
      if (r.result !== 'wrong') return { heard: what[0], verdict: r.result, note: r.note || null, best: asTyped(markForm(r.best || '', targets, lang), what[0]) };
      if (look && !near && r.why && NEAR_MISS.has(r.why.code)) near = { heard: what[0], group: g.index, best: asTyped(markForm(r.best || '', targets, lang), what[0]), why: { code: r.why.code, en: r.why.en, he: r.why.he } };
      return null;
    }
    const r = checkSpoken(what, list, lang, lexicon, opts);
    return r.ok ? { heard: r.heard, verdict: 'ok', note: null, best: '' } : null;
  };
  const groups = groupsOf(course, scene, turn).filter((g) => g.targets.length);
  const whole = sieve ? sieveInput(said, lang) : null;
  for (const g of groups) {
    const r = test(g, said, whole, { look: true });
    if (r) return { ok: true, group: g.index, ...r, repair: g.kind === 'repair' };
  }
  if (!turn.repair) {
    const again = againGroup(course, scene);
    if (again.targets.length && test(again, said, whole)) return { ok: false, repeat: true, heard: said[0] };
  }
  const kind = closingTurn(scene, at);
  const joined = joinedAnswer(course, scene, turn, groups, said, test, kind ? turnClosings(course, scene, at, kind) : null);
  if (joined) return joined;
  // (heard: only an elision can be a near miss — a recogniser writes real words — and only where what was heard has a
  // word that could lose its vowel, or one that lost it before a consonant: each guess checked as written)
  if (!typed && !near && lang.startsWith('fr') && said.some((x) => ELIDABLE_FR.test(` ${words(x, lang)} `))) {
    for (const g of groups) {
      for (const x of said) if (!near) test(g, [x], whole, { spoken: false, look: true });
      if (near) break;
    }
  }
  if (near) return { ok: false, near: true, ...near };
  return { ok: false, heard: said[0] };
}
// The answer an answer was taken for, as the learner wrote theirs: with a capital first where they wrote one, and the
// stop, mark or comma they ended with where the answer has none of its own: the learner's own sentence with only the
// slip put right. (A form with a yes or no before a listed answer, or an "and you?" after it, has the mark of the
// answer it was made from, put back by grade.js markForm before: "Sí, tengo dos hermanos.", "Ça va, et toi ?".) An answer
// that ends with its own mark keeps it: a question is shown with its "?" ("¿Cuánto cuesta?" for "Cuanto cuesta."),
// never as "¿Cuánto cuesta."; and a Spanish ¿ or ¡ left open where the answer lost its mark after its yes or no
// ("no, nada más, gracias. ¿Me cobras") is closed by its own mark, whatever the learner ended with.
function asTyped(best, typed) {
  if (!best) return best;
  let out = best;
  if (/^[^\p{L}]*\p{Lu}/u.test(typed)) out = out.replace(/^([^\p{L}]*)(\p{Ll})/u, (m, pre, ch) => pre + ch.toLocaleUpperCase());
  if (/[.!?…»"”]$/u.test(out.trim())) return out;
  const open = /[¡¿][^¡¿!?]*$/u.exec(out);
  if (open) return out.trim().replace(/\s*[.!?…,;:]+$/u, '') + (open[0][0] === '¿' ? '?' : '!');
  const end = /\s*[.!?…,;:]+$/u.exec(String(typed).trim());
  if (end) out = out.trim().replace(/\s*[.!?…,;:]+$/u, '') + end[0];
  return out;
}
// (a French word that loses its vowel before a vowel or an h, before one — si before il; or an elided word before a
// consonant: as words(…) writes them, with a space on each side)
const ELIDABLE_FR = / (de|le|la|je|me|te|se|ne|que|ce) [aeiouyàâäéèêëîïôöûüœæh]| si ils? | (d|l|j|m|t|s|n|qu|c) [bcçdfgjklmnpqrstvwxz]/u;

// Two answers in one utterance (gradeTurn): cut once — at a word boundary (a comma or a stop goes with the word
// before it, also where it stands alone: "Merci beaucoup ! | Bonne journée !"; an opening mark with the word after
// it: "Gracias | ¡ adiós !"), or at the language's "and", which goes — into two parts that each take an answer. One
// part takes an answer of the turn, and the other another answer of the turn on the same branch, or one of the
// course's thanks, goodbyes and wishes of the kind the turn takes, at the scene's time of day (closing: turnClosings)
// — or, after a name, where one is from (placeGroup). Each part is graded once.
// (a token that is only opening marks: ¡ ¿ « „ “ ‚ ‘ and an opening bracket)
const OPENING_MARK = /^[¡¿«„“‚‘(]+$/u;
function joinedAnswer(course, scene, turn, groups, said, test, closing = null) {
  const lang = course.lang || '';
  const and = new Set((AND[lang.slice(0, 2)] || []).map((w) => fold(w, lang)));
  // (a "no" that opens the utterance with no pause after it, a comma or a stop — and a recogniser writes none — is
  // never an answer of its own: "No me gusta mucho" says the opposite of "No, me gusta mucho" (js/grade.js
  // answerForms). So there is no cut right after it; a part that opens with it is graded as any answer is:
  // "no gracias | adiós" said is two answers.)
  const no = new Set(noWords(lang).map((w) => fold(w, lang)));
  closing ||= { index: -1, kind: 'closing', targets: [] };
  const place = placeGroup(course, scene, turn);
  const cache = new Map();
  // → { g, r } for the turn's group (or the closings: g.index -1) that takes this part, or null
  const take = (text) => {
    if (cache.has(text)) return cache.get(text);
    let hit = null;
    for (const g of [...groups, closing, ...(place ? [place] : [])]) {
      if (!g.targets.length) continue;
      const r = test(g, [text]);
      if (r) { hit = { g, r }; break; }
    }
    cache.set(text, hit);
    return hit;
  };
  const branch = (g) => (Number.isInteger(turn?.next?.[g.index]) ? turn.next[g.index] : -1);
  for (const one of said) {
    const toks = one.trim().split(/\s+/).filter(Boolean);
    if (toks.length < 2 || toks.length > JOIN_MAX_WORDS) continue;
    const cuts = [];
    const first = fold(words(toks[0], lang).split(' ')[0] || '', lang);
    const bareNo = no.has(first) && !/[,.!?;:…—–]$/.test(toks[0]);
    for (let k = 1; k < toks.length; k++) {
      if (k === 1 && bareNo) continue;
      // (a mark that stands alone stays with its word: the cut is on its other side, which grades the same words)
      if ((!/[\p{L}\p{N}]/u.test(toks[k]) && !OPENING_MARK.test(toks[k])) || OPENING_MARK.test(toks[k - 1])) continue;
      // (never inside a place of two words: "de Tel | Aviv" is no name after a place)
      if (knownPlace(fold(words(toks[k - 1], lang), lang)) && knownPlace(fold(words(toks[k], lang), lang))) continue;
      cuts.push([toks.slice(0, k).join(' '), toks.slice(k).join(' ')]);
      const w = fold(words(toks[k], lang), lang);
      if (and.has(w) && k + 1 < toks.length) cuts.push([toks.slice(0, k).join(' '), toks.slice(k + 1).join(' ')]);
    }
    for (const [left, right] of cuts) {
      if (!/\p{L}/u.test(left) || !/\p{L}/u.test(right)) continue;
      // (the shorter part first: it is the quicker to grade, and a cut with a part that takes nothing is no answer)
      const leftFirst = left.length <= right.length;
      const first = take(leftFirst ? left : right);
      if (!first) continue;
      const second = take(leftFirst ? right : left);
      if (!second) continue;
      const [a, b] = leftFirst ? [first, second] : [second, first];
      const turnA = a.g.index >= 0, turnB = b.g.index >= 0;
      if (!turnA && !turnB) continue;
      if (turnA && turnB && branch(a.g) !== branch(b.g)) continue;
      // (a name and where one is from: the branch of the answers that say both)
      const both = [a.g, b.g].some((x) => x.kind === 'place') ? groups.find((x) => x.index === place.of) : null;
      const g = both || (turnA ? a.g : b.g);
      const verdict = [a.r.verdict, b.r.verdict].find((v) => v && v !== 'ok') || 'ok';
      // (written right: the part with a slip put right, the other as it was said; a first part shown with the stop of
      // the answer it was taken for ends with the comma the learner went on with instead: "…quatro, oito, três…", not
      // "…quatro, oito. três…")
      const part = (p, text, first = false) => {
        if (p.r.verdict === 'ok' || !p.r.best) return text;
        const comma = first && /\.\s*$/u.test(p.r.best) ? /[,;:]$/u.exec(text.trim()) : null;
        return comma ? p.r.best.trim().replace(/\s*\.+$/u, '') + comma[0] : p.r.best;
      };
      const best = verdict === 'ok' ? '' : `${part(a, left, true)} ${part(b, right)}`;
      return { ok: true, group: g.index, heard: one, verdict, note: a.r.note || b.r.note || null, best, repair: g.kind === 'repair', joined: true };
    }
  }
  return null;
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
// For a learner who chose the feminine (About me), `talk.modelF` holds the model in a woman's words where it
// differs: a list as long as `model` (null or '' where it is the same), or one string when `model` is one.
export function sayHelp(course, unit, me, n = 6) {
  const qs = Array.isArray(unit.talk?.q) ? unit.talk.q : [];
  const fem = learner(me).gender === 'f' ? unit.talk?.modelF : null;
  const base = unit.talk?.model;
  const model = !fem ? base
    : Array.isArray(base) ? base.map((x, i) => (Array.isArray(fem) && typeof fem[i] === 'string' && fem[i].trim() ? fem[i] : x))
      : typeof fem === 'string' && fem.trim() ? fem : base;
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
