// Session engine: decides what to practise next and in which form.
// Pure logic (no DOM), so it can be tested in Node.

import { review, cardR, newCard, DAY, dayStart, dayKey, addDays } from './srs.js';
import { pointsFor, practised } from './motivation.js';
import { spellingTrap } from './slips.js';
import { slots, exerciseSkills } from './registry.js';

export const SKILLS = ['listen', 'read', 'speak', 'write'];
export const MODES = ['daily', 'listen', 'read', 'speak', 'write', 'weak'];
// How much practice a skill needs for each self-rated level: 0 = none yet, 1 = some, 2 = strong.
const NEED = [1, 0.55, 0];

export const cid = (itemId, type) => itemId + (type === 'comp' ? '|c' : '|p');
export const parseCid = (id) => ({ itemId: id.slice(0, -2), type: id.endsWith('|c') ? 'comp' : 'prod' });

// Every item has up to two memory traces: understanding it (comp) and producing it (prod).
// A trace is dropped when the learner already has both of its skills.
export function cardTypes(profile) {
  const comp = NEED[profile.listen] + NEED[profile.read] > 0;
  const prod = NEED[profile.speak] + NEED[profile.write] > 0;
  if (!comp && !prod) return ['comp', 'prod'];
  return [comp && 'comp', prod && 'prod'].filter(Boolean);
}

// A letter is one fact (shape ↔ sound), so it gets one trace, not two.
export function typesFor(item, profile, course) {
  const types = cardTypes(profile);
  // A conversation line comes back to be said or written (spelled, in a literacy course) — one card: the
  // conversation itself was the listening, and producing the line shows it is understood.
  if (item.x && course) return [types.includes('prod') ? 'prod' : 'comp'];
  if (item.k !== 'l') return types;
  return [types.includes('comp') ? 'comp' : 'prod'];
}

// Should this stored card still be asked? Decided per item, not per profile: a letter is reviewed through
// whichever single card it has, everything else through the traces its profile calls for. Cards of a
// trace the learner switched off stay stored but are neither served nor counted.
export function activeCard(course, cs, id) {
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item) return false;
  const want = typesFor(item, cs.profile, course);
  if (item.k === 'l') return type === want[0] || !cs.cards[cid(itemId, want[0])];
  return want.includes(type);
}

export function pickModality(type, profile, tog, rng) {
  if (type === 'comp') {
    // Understanding by ear is trained by ear: a success at reading says little about listening,
    // so comprehension reviews are mostly audio while listening still needs work.
    let l = NEED[profile.listen] * 3, r = NEED[profile.read];
    if (!tog.audio) l = 0;
    if (l + r === 0) return tog.audio && profile.listen <= profile.read ? 'listen' : 'read';
    return rng() < l / (l + r) ? 'listen' : 'read';
  }
  // Speaking is the goal of most learners: with the microphone on it comes at least as often as writing.
  let w = NEED[profile.write], s = NEED[profile.speak] * 1.25;
  if (!tog.mic) s = 0;
  if (w + s === 0) return 'write';
  return rng() < s / (w + s) ? 'speak' : 'write';
}

// Exercise ladder. Recognition (multiple choice) is only for the first meeting or after a lapse;
// from then on every step asks for recall: write down what you hear, read it aloud, fill the gap,
// produce the whole thing.
// replies: the items that answer this item when it is a question, already met by the learner.
export function pickExercise(item, type, card, { course, profile, tog, rng, force, replies = [] }) {
  if (item.k === 'l') return type === 'comp' ? 'letter-mc' : 'letter-rev';
  const mod = force || pickModality(type, profile, tog, rng);
  if (item.x) {
    // Transfer sentences are never shown first: straight to recall. A single-skill drill (force) still
    // gets an exercise of that skill.
    if (course.script) {
      if (type === 'comp') {
        if (force === 'listen' && tog.audio) return 'dictation';
        return tog.mic && profile.listen === 2 ? 'read-aloud' : 'read-mc';
      }
      if (force === 'speak' && tog.mic) return 'read-aloud';
      return tog.audio ? 'dictation' : 'produce';
    }
    if (type === 'comp') return tog.audio && force !== 'read' ? 'dictation' : 'read-mc';
    return mod === 'speak' ? 'speak' : 'produce';
  }
  const fresh = card.reps < 1 || card.s < 1;
  if (type === 'comp') {
    // A known question, heard and answered in the language: understanding shown the way a conversation
    // needs it. Every listening review of it, once one of its answers has been met.
    if (!fresh && replies.length && tog.audio && mod === 'listen' && force !== 'read') return 'answer-it';
    if (mod === 'listen' && tog.audio) return fresh ? 'listen-mc' : 'dictation';
    // A learner who already speaks the language proves they can read by reading aloud.
    if (!fresh && course.script && tog.mic && profile.listen === 2) return 'read-aloud';
    // Once an item is known, its meaning is recalled, not picked out of four.
    if (!fresh && !course.script) return 'read-recall';
    return 'read-mc';
  }
  if (course.script) {
    // Literacy track: the skill is spelling what you can already say.
    if (mod === 'speak' && force && tog.mic) return 'read-aloud';
    return tog.audio ? 'dictation' : 'produce';
  }
  // A short new word may be said the first time it is recalled, so day one already has a spoken answer.
  if (mod === 'speak' && (card.reps >= 1 || profile.write === 2 || force || item.words <= 2)) return 'speak';
  if (fresh && item.c && item.words >= 3) return 'cloze';
  return 'produce';
}

// Which word to blank: the unit's pattern word first, then a different one each time the item
// comes back in this form, so the sentence is not learned as "the one where Eres is missing".
export function clozeGap(item, card) {
  // A name that also stands in the meaning shown (Me llamo ____ — "My name is Dani") is just copied.
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const isName = (w) => /^\p{Lu}/u.test(w) && new RegExp('(^|[^\\p{L}])' + esc(w) + '($|[^\\p{L}])', 'u').test(item.en);
  const words = [...new Set(item.t.split(/[\s'’]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter((w) => w.length >= 2 && !isName(w)))];
  const order = [item.c, ...words.filter((w) => w.toLowerCase() !== String(item.c).toLowerCase())].filter(Boolean);
  return order[(card.reps + card.lapses) % order.length] || item.c;
}

export function exSkills(ex, course) {
  switch (ex) {
    case 'listen-mc': return ['listen'];
    case 'read-mc': case 'read-recall': case 'letter-mc': case 'letter-rev': case 'read-aloud': return ['read'];
    case 'dictation': return course.script ? ['write'] : ['listen', 'write'];
    case 'speak': return ['speak'];
    case 'answer-it': return ['listen', 'speak'];
    // An exercise form a package registered says which skills it trains (js/registry.js).
    default: return exerciseSkills(ex) || ['write'];
  }
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const isQuestion = (s) => /\?\s*$/.test(s);
const contentWords = (item) => new Set(item.t.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length >= 3));
// Cyrillic letters that beginners confuse with each other.
const CONFUSABLE = ['ВБ', 'НХ', 'РП', 'ИЙ', 'ШЩ', 'ЬЪ', 'ЕЭ', 'ЦЧ', 'ЗЭ', 'ГТ', 'УЮ', 'АЯ', 'ЕЁ'];

// Four options for a multiple-choice step. Distractors are things the learner has already met, of the
// same kind (question vs statement) and preferably sharing a word with the answer — so the choice is a
// real discrimination and cannot be made from punctuation or a name alone.
export function buildChoices(item, { course, cs, ui, rng, reverse = false }) {
  const field = reverse ? 't' : ui;
  const letter = item.k === 'l';
  const similar = course.similar?.[item.id];
  const words = contentWords(item);
  const me = item.t[0];
  const seen = new Set([item[field]]);
  const taught = [], untaught = [];
  for (const o of shuffle(course.items, rng)) {
    if (o.id === item.id || (o.k === 'l') !== letter || seen.has(o[field]) || similar?.has(o.id)) continue;
    seen.add(o[field]);
    let score = (o.unit === item.unit ? 1 : 0) + (o.k === item.k ? 1 : 0) + (Math.abs(o.words - item.words) <= 1 ? 1 : 0);
    if (letter) score += CONFUSABLE.some((p) => p.includes(me) && p.includes(o.t[0])) ? 4 : 0;
    else {
      score += isQuestion(o.t) === isQuestion(item.t) ? 3 : 0;
      for (const w of contentWords(o)) if (words.has(w)) { score += 2; break; }
    }
    (cs.intro[o.id] ? taught : untaught).push({ o, score });
  }
  const byScore = (a, b) => b.score - a.score;
  taught.sort(byScore);
  untaught.sort(byScore);
  // Untaught material is used only while fewer than three taught candidates exist.
  const pool = taught.length >= 3 ? taught.slice(0, 6) : [...taught, ...untaught.slice(0, 6 - taught.length)];
  // A letter's look-alike (Ц / Ч, Ш / Щ), once taught, is always one of the options: that is the
  // distinction the exercise is for.
  const twin = letter ? taught.find((p) => CONFUSABLE.some((pair) => pair.includes(me) && pair.includes(p.o.t[0]))) : null;
  const rest = shuffle(pool.filter((p) => p !== twin), rng);
  const wrong = (twin ? [twin, ...rest] : rest).slice(0, 3).map((p) => p.o);
  return shuffle([item, ...wrong], rng).map((o) => ({ text: o[field], correct: o.id === item.id, item: o }));
}

export function nextNewItems(course, cs, n) {
  const out = [];
  for (const item of course.items) {
    if (out.length >= n) break;
    if (!cs.intro[item.id]) out.push(item);
  }
  return out;
}

// Marks items as already known (placement, "skip this unit"): introduced, with a long first interval.
export function markKnown(course, cs, items, now = Date.now(), rng = Math.random) {
  for (const item of items) {
    if (cs.intro[item.id]) continue;
    cs.intro[item.id] = now;
    cs.units[item.unit] ||= now;
    for (const type of typesFor(item, cs.profile, course)) cs.cards[cid(item.id, type)] = { ...review(newCard(now), 4, now, rng), k: 1 };
  }
}

// Placement: the rows a learner can be asked about — units from which nothing has been learned yet.
// A literacy course lists its own check words per unit (course.placement.rows); any other course is
// checked with the last two sentences of each unit, which are its fullest.
export function placementRows(course, cs) {
  const fresh = (u) => !!u && !u.items.some((i) => cs && cs.intro[i.id]);
  if (course.placement) {
    return course.placement.rows
      .map((r) => ({ unit: course.unitById[r.unit], texts: r.words.map((w) => ({ t: w })) }))
      .filter((r) => fresh(r.unit));
  }
  return course.units.filter(fresh).map((unit) => {
    const sentences = unit.items.filter((i) => i.k === 's');
    const pool = sentences.length >= 2 ? sentences : unit.items.filter((i) => i.k !== 'l');
    return { unit, texts: pool.slice(-2).map((i) => ({ t: i.t, st: i.st, item: i })) };
  });
}

// Marks the chosen units as known: introduced, and due again only after a long first interval —
// so a too-generous answer corrects itself when the material comes back and is missed.
export function applyPlacement(course, cs, units, now = Date.now(), rng = Math.random) {
  for (const unit of units) {
    markKnown(course, cs, unit.items, now, rng);
    cs.units[unit.id] ||= now;
  }
}

// A unit's story unlocks the day after its last item was introduced, so it is met cold: known words,
// new sentences, no warm-up. Returns the first unit whose story is waiting, or null.
export function nextStory(course, cs, now) {
  const today = dayStart(now);
  for (const unit of course.units) {
    if (!unit.story || cs.stories?.[unit.id]) continue;
    if (!unit.items.every((i) => cs.intro[i.id])) continue;
    if (Math.max(...unit.items.map((i) => cs.intro[i.id])) >= today) continue;
    return unit;
  }
  return null;
}

export const storyUnlocked = (unit, cs) => !!unit.story && unit.items.every((i) => cs.intro[i.id]);

// Records a finished story. The first time, its lines are released as transfer practice, two new
// sentences a day starting tomorrow. Returns the points earned.
export function completeStory(course, cs, unit, { correct = 0, total = 0 } = {}, now = Date.now()) {
  const first = !(cs.stories ||= {})[unit.id];
  cs.stories[unit.id] = { ts: now, ok: correct, n: total };
  if (first) {
    (unit.transfer || []).forEach((item, i) => {
      cs.intro[item.id] = now;
      for (const type of typesFor(item, cs.profile, course)) {
        const id = cid(item.id, type);
        if (!cs.cards[id]) cs.cards[id] = { ...newCard(now), due: dayStart(now) + (1 + Math.floor(i / 2)) * DAY };
      }
    });
  }
  const xp = first ? 4 + 4 * correct : 2;
  cs.xp = (cs.xp || 0) + xp;
  return xp;
}

export function dueCards(course, cs, now) {
  const due = [];
  for (const [id, card] of Object.entries(cs.cards)) {
    if (card.due <= now && activeCard(course, cs, id)) due.push({ id, card, r: cardR(card, now) });
  }
  return due.sort((a, b) => a.r - b.r);
}

// How many new items today's session can afford. Reviews come first: the more that are due,
// the fewer new items — this keeps a 10-minute habit sustainable instead of building a backlog.
// pace: exercises a minute this learner really does (about 5 by default; measured from their sessions).
export function newBudget(minutes, dueCount, recentAccuracy, pace = 5) {
  const capacity = minutes * pace;
  const load = Math.min(1, dueCount / capacity);
  // Reviews may slow new material down but never stop it: one new item a day keeps the course moving,
  // unless accuracy says the learner is already overloaded.
  if (load >= 1) return recentAccuracy != null && recentAccuracy < 0.7 ? 0 : 1;
  let n = Math.max(1, Math.round(minutes * 0.7 * (1 - load)));
  if (recentAccuracy != null && recentAccuracy < 0.7) n = Math.max(1, Math.ceil(n / 2));
  return n;
}

const FORCE = {
  listen: { type: 'comp', mod: 'listen' },
  read: { type: 'comp', mod: 'read' },
  speak: { type: 'prod', mod: 'speak' },
  write: { type: 'prod', mod: 'write' },
};

// Can this card be used in a single-skill or weak-spots drill? Letters belong only to reading
// (through whichever card they have); weak spots are drawn from the traces that are still active.
function drillable(course, cs, id, card, mode) {
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item) return false;
  if (mode === 'weak') return card.lapses > 0 && activeCard(course, cs, id);
  const f = FORCE[mode];
  if (!f || !(card.reps > 0)) return false;
  if (item.k === 'l') return mode === 'read' && activeCard(course, cs, id);
  return type === f.type;
}

// Whole days without practice before today (yesterday first), across all languages: today does not count
// as missed while it is still going on. 0 when nothing was practised before today; 60 at most.
export function daysAway(days, now = Date.now()) {
  const today = dayKey(now);
  if (!Object.keys(days).some((k) => k < today && practised(days[k]))) return 0;
  let n = 0;
  while (n < 60 && !practised(days[dayKey(addDays(now, -(n + 1)))])) n++;
  return n;
}

// The short way back (three minutes of the most overdue reviews, nothing new) is offered only after at
// least two whole days away, and only when more is due than one session can hold: after a single missed
// day the normal session, new items included, is still the right size.
export function offerCatchUp({ missed, due, minutes, pace = 5 }) {
  return missed >= 2 && due > minutes * pace;
}

// Contract for W1-E (ROADMAP B3, B8): saves a sentence of the learner's own (a correction from a real
// conversation, a "word I needed") as their own item in cs.ext.own.items and returns that item — or null
// while it is not built yet, so callers (W1-K, W1-T) can be wired up before it lands.
export function addOwnItem(course, cs, { t, en = '', he = '', src = '' } = {}, now = Date.now()) {
  return null;
}

export function drillCount(course, cs, mode) {
  return Object.entries(cs.cards).filter(([id, c]) => drillable(course, cs, id, c, mode)).length;
}

// How many exercises should be waiting before a new item's first retrievals are slotted in, so that
// they are separated from the introduction and from each other by other work.
const SPACING = 8;
// A new item's first recall comes at least this many other steps and this long after its introduction:
// straight after it, the answer is still in short-term memory and the recall is an echo, not a retrieval.
const FIRST_GAP_STEPS = 2, FIRST_GAP_MS = 90000;
// The first days have no reviews to fill a session: the ceiling on new items is higher then, while it goes
// well, so day one is a full session rather than five minutes.
const START_DAYS = 3, START_CAP = 1.4, DAILY_CAP = 0.9;

// Where a step from a package's slot goes in the plan (js/registry.js): after the warm-up (beside the
// day's story, which comes first), after the first new item, at the end, or at a given index.
function slotIndex(steps, at) {
  let i;
  if (Number.isInteger(at)) i = Math.max(0, Math.min(steps.length, at));
  else if (at === 'end') i = steps.length;
  else if (at === 'afterNew') {
    const k = steps.findIndex((s) => s.kind === 'intro');
    i = k < 0 ? steps.length : k + 1;
  } else {
    i = Math.min(steps.length, 6);
    const story = steps.findIndex((s) => s.kind === 'story');
    if (story >= 0 && story <= i) i = story + 1;
  }
  // Never between a unit's explanation and its first item; after other slots' steps at the same place.
  while (i > 0 && i < steps.length && steps[i - 1].kind === 'pattern') i++;
  while (i < steps.length && steps[i].slot) i++;
  return i;
}
const slotSteps = (got) => [got].flat().filter((x) => x && typeof x === 'object' && typeof x.kind === 'string');

export class Session {
  // catchUp: the short way back after days away — the most overdue reviews only, nothing new, no story.
  constructor({ course, cs, minutes = 10, mode = 'daily', tog = { audio: true, mic: true }, now = Date.now(), rng = Math.random, recentAccuracy = null, newToday = 0, onLog = null, catchUp = false, pace = 5 }) {
    if (!MODES.includes(mode)) mode = 'daily';
    Object.assign(this, { course, cs, minutes, mode, tog, rng, onLog, recentAccuracy, newToday, catchUp, pace });
    // Ceiling on new items per day, across all of the day's sessions, so a keen day doesn't bury the
    // following days in reviews.
    this.newCap = Math.max(1, Math.round(minutes * (this.startDay(now) ? START_CAP : DAILY_CAP)));
    this.queue = [];
    this.served = 0;
    this.filled = new Set();
    this.graded = new Set();
    this.retries = new Map();
    this.patterns = new Set();
    this.stats = { n: 0, ok: 0, newItems: 0, mistakes: [], elapsed: 0, xp: 0, implied: 0 };
    this.started = now;
    this.build(now, recentAccuracy);
  }

  // One of the first days of the course, nothing due and going well (or too early to tell)?
  startDay(now) {
    const { cs, course } = this;
    if (this.mode !== 'daily' || this.catchUp) return false;
    if (this.recentAccuracy != null && this.recentAccuracy < 0.9) return false;
    const stamps = Object.values(cs.intro || {}).filter(Number.isFinite);
    const began = Number.isFinite(cs.started) ? cs.started : stamps.length ? Math.min(...stamps) : now;
    if (Math.round((dayStart(now) - dayStart(began)) / DAY) >= START_DAYS) return false;
    return dueCards(course, cs, now).length === 0;
  }

  get newRoom() {
    return Math.max(0, this.newCap - this.newToday - this.stats.newItems);
  }

  // After a profile change, items learned earlier may lack the trace that is now needed.
  // Add a few per session rather than flooding one day.
  backfill(now) {
    let added = 0;
    for (const item of [...this.course.items, ...this.course.transfer]) {
      if (!this.cs.intro[item.id]) continue;
      for (const type of typesFor(item, this.cs.profile, this.course)) {
        const id = cid(item.id, type);
        // (A letter keeps being reviewed through the one card it already has.)
        if (this.cs.cards[id] || (item.k === 'l' && this.cs.cards[cid(item.id, type === 'comp' ? 'prod' : 'comp')])) continue;
        if (added++ >= 8) return;
        this.cs.cards[id] = newCard(now);
      }
    }
  }

  build(now, recentAccuracy) {
    const { course, cs, minutes, mode } = this;
    const capacity = Math.round(minutes * this.pace);
    let picks = [];
    let fresh = [];

    if (mode === 'daily') {
      this.backfill(now);
      const due = dueCards(course, cs, now);
      picks = due.slice(0, capacity);
      // Plan against the heavier of today and the average of the next three days — counting only the
      // reviews the learner will actually get.
      const soon = Object.entries(cs.cards).filter(([id, c]) => c.due <= now + 3 * DAY && activeCard(course, cs, id)).length;
      const budget = newBudget(minutes, Math.max(due.length, Math.round(soon / 3)), recentAccuracy, this.pace);
      fresh = this.catchUp ? [] : nextNewItems(course, cs, Math.min(budget, this.newRoom));
    } else {
      picks = Object.entries(cs.cards)
        .filter(([id, c]) => drillable(course, cs, id, c, mode))
        .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
        .sort((a, b) => (mode === 'weak' ? b.card.lapses - a.card.lapses : 0) || a.r - b.r)
        .slice(0, capacity);
    }
    // When both traces of an item are in the plan, recall comes first and recognition much later —
    // otherwise seeing the answer seconds earlier turns recall into copying.
    const prodIn = new Set(picks.filter((p) => parseCid(p.id).type === 'prod').map((p) => parseCid(p.id).itemId));
    const late = picks.filter((p) => parseCid(p.id).type === 'comp' && prodIn.has(parseCid(p.id).itemId));
    picks = [...picks.filter((p) => !late.includes(p)), ...late];

    // Interleave: three reviews, then one new item.
    const steps = [];
    let f = 0;
    picks.forEach((p, i) => {
      steps.push(this.exStep(p.id));
      if ((i + 1) % 3 === 0 && f < fresh.length) steps.push(...this.introSteps(fresh[f++]));
    });
    while (f < fresh.length) steps.push(...this.introSteps(fresh[f++]));
    // One piece of connected language per session, after a short warm-up of reviews.
    const story = mode === 'daily' && !this.catchUp ? nextStory(course, cs, now) : null;
    if (story) steps.splice(Math.min(steps.length, 6), 0, { kind: 'story', unit: story });
    this.planSlots(steps, now, story);
    this.queue = steps;
    this.planned = steps.length;
  }

  // Feature packages add their own steps to the plan (js/registry.js), each within its share of the session's
  // minutes, so that no package can crowd out the reviews and new items. A provider that fails is skipped.
  planSlots(steps, now, story) {
    const total = this.minutes * 60000;
    for (const slot of slots()) {
      if (!slot.provide || !slot.modes.includes(this.mode) || (this.catchUp && !slot.catchUp)) continue;
      const budgetMs = slot.maxShare * total;
      let got;
      try {
        got = slot.provide(this.slotContext(now, { story, steps: steps.slice(), budgetMs }));
      } catch (e) {
        console.error(`slot ${slot.name} failed:`, e);
        continue;
      }
      let left = budgetMs;
      for (const st of slotSteps(got)) {
        const ms = Number.isFinite(st.ms) && st.ms > 0 ? st.ms : 60000;
        if (ms > left) continue; // over the slot's share: dropped
        left -= ms;
        steps.splice(slotIndex(steps, st.at), 0, { ...st, ms, slot: slot.name });
      }
    }
  }

  slotContext(now, extra = {}) {
    const { course, cs, mode, minutes, pace, rng, catchUp, tog } = this;
    return { course, cs, mode, minutes, pace, rng, catchUp, tog, now, session: this, ...extra };
  }

  // When the day's plan has run out: the next package filler (a story heard again, a numbers round…) in
  // priority order, each at most once per session. Returns how many steps were added.
  fillFromSlots(now) {
    for (const slot of slots()) {
      if (!slot.fill || this.filled.has(slot.name) || !slot.modes.includes(this.mode) || (this.catchUp && !slot.catchUp)) continue;
      this.filled.add(slot.name);
      let got;
      try {
        got = slot.fill(this.slotContext(now, { steps: this.queue.slice() }));
      } catch (e) {
        console.error(`slot ${slot.name} failed:`, e);
        continue;
      }
      const list = slotSteps(got);
      if (!list.length) continue;
      for (const st of list) this.queue.push({ ...st, slot: slot.name });
      return list.length;
    }
    return 0;
  }

  // A package's step (js/registry.js) is done. result.xp: points it earned.
  finishStep(step, result = {}) {
    const xp = Number.isFinite(result?.xp) ? Math.max(0, Math.round(result.xp)) : 0;
    if (xp) {
      this.cs.xp = (this.cs.xp || 0) + xp;
      this.stats.xp += xp;
    }
    const done = (this.stats.steps ||= {});
    done[step.kind] = (done[step.kind] || 0) + 1;
    return xp;
  }

  exStep(id, retry = false) {
    const { itemId, type } = parseCid(id);
    return { kind: 'ex', cid: id, item: this.course.byId[itemId], type, retry };
  }

  introSteps(item) {
    const unit = this.course.unitById[item.unit];
    const steps = [];
    // The explanation comes with the unit's first item — again, if it was read on a day when no item
    // of the unit followed it.
    const read = this.cs.units[unit.id];
    const met = unit.items.filter((i) => this.cs.intro[i.id]).length;
    // Read, and either several of its items followed or it was read today with at least one: otherwise
    // the explanation has gone cold (read at the very end of a session, items days later) and comes again.
    // Read within the last three days with an item of it met since: no need to show the whole card again
    // when new items of the unit trickle in one a day.
    const explained = read && (met >= 3 || met === unit.items.length || (met > 0 && dayStart(read) >= dayStart(this.started) - 2 * DAY));
    if (!explained && !this.patterns.has(unit.id)) {
      this.patterns.add(unit.id);
      steps.push({ kind: 'pattern', unit });
    }
    steps.push({ kind: 'intro', item });
    return steps;
  }

  // Adds more work when the queue runs dry before the time is up: a couple of new items while the
  // daily ceiling allows and things are going well, otherwise extra practice of the weakest memories.
  extend(now = Date.now(), { force = false, allowNew = true } = {}) {
    if (this.mode === 'daily' && allowNew && (!this.catchUp || force)) {
      const room = force || (this.newRoom > 0 && !(this.recentAccuracy != null && this.recentAccuracy < 0.7));
      // Asked for by the learner ("5 more minutes"): two more. Otherwise never past the day's ceiling.
      const n = force ? 2 : Math.min(2, this.newRoom);
      const fresh = room ? nextNewItems(this.course, this.cs, n).filter((it) => !this.queue.some((s) => s.item === it)) : [];
      if (fresh.length) {
        for (const it of fresh) this.queue.push(...this.introSteps(it));
        return true;
      }
    }
    if (this.mode !== 'daily') return this.pad(now, 10, { broad: true }) > 0;
    // Extra practice once today's plan is done: what is nearly due when the time runs on by itself; then the
    // packages' fillers (connected listening first); and anything learned when the learner asked for more.
    if (!force && this.pad(now, 10, { broad: false }) > 0) return true;
    if ((!this.catchUp || force) && this.fillFromSlots(now) > 0) return true;
    return force && this.pad(now, 10, { broad: true }) > 0;
  }

  // Extra practice: up to n of the weakest memories that are not part of this session yet.
  // Returns how many were added to the end of the queue.
  // broad: any learned card (spacing filler, "keep going"); otherwise only what is due within two days —
  // reviewing what is far from being forgotten teaches little, so a day with nothing left ends early.
  pad(now, n, { broad = true } = {}) {
    const inQueue = new Set(this.queue.map((s) => s.cid));
    const free = (id) => !inQueue.has(id) && !this.graded.has(id);
    const usable = ([id, c]) => {
      if (!free(id)) return false;
      if (this.mode !== 'daily') return drillable(this.course, this.cs, id, c, this.mode);
      if (!(c.reps > 0) || !activeCard(this.course, this.cs, id)) return false;
      if (!broad && c.due > now + 2 * DAY) return false;
      // Marked as known at placement: not used as filler before it is due (in a literacy course its
      // spelling still is — placement only checked reading — when the word holds a spelling trap).
      if (c.k && c.due > now) {
        const it = this.course.byId[parseCid(id).itemId];
        if (!(this.course.script && parseCid(id).type === 'prod' && it && spellingTrap(it.t, it.st))) return false;
      }
      // Recall before recognition here too, so the answer is never on screen shortly before it has to
      // be produced: a recognition card waits while the item's production card could still come up,
      // and a production card is left alone once the item's recognition is part of this session.
      const { itemId, type } = parseCid(id);
      if (type === 'prod') return free(cid(itemId, 'comp'));
      const sibling = cid(itemId, 'prod');
      const p = this.cs.cards[sibling];
      return !(p && p.reps > 0 && free(sibling) && activeCard(this.course, this.cs, sibling));
    };
    const more = Object.entries(this.cs.cards).filter(usable)
      .map(([id, card]) => ({ id, r: cardR(card, now) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, n);
    more.forEach((m) => this.queue.push(this.exStep(m.id)));
    return more.length;
  }

  // Chooses (or re-chooses, e.g. after sound is switched off) the form of an exercise step.
  pick(step) {
    const f = FORCE[this.mode];
    const card = this.cs.cards[step.cid];
    // A heard question comes up once one of its item answers has been met. Shown: what the learner can say
    // (met items and short answers); accepted: every listed answer, met or not.
    const all = this.course.replies?.[step.item.id] || [];
    const replies = all.some((r) => !r.lit && this.cs.intro[r.id]) ? all.filter((r) => r.lit || this.cs.intro[r.id]) : [];
    step.ex = pickExercise(step.item, step.type, card, {
      course: this.course, profile: this.cs.profile, tog: this.tog, rng: this.rng, force: f && f.mod, replies,
    });
    step.replies = step.ex === 'answer-it' ? replies : null;
    step.accept = step.ex === 'answer-it' ? all : null;
    // A retry of a gap asks for the same word again: the point is to recall what was missed.
    step.gap = step.ex === 'cloze' ? (step.keepGap || clozeGap(step.item, card)) : null;
    return step;
  }

  // allowNew = false near the end of the time: nothing new is introduced that could not be practised.
  next({ allowNew = true, now = Date.now() } = {}) {
    if (!allowNew) {
      // Everything new that was planned is dropped together, so that it is planned again in course
      // order (pattern card first) if the learner carries on.
      for (const s of this.queue) if (s.kind === 'pattern') this.patterns.delete(s.unit.id);
      this.queue = this.queue.filter((s) => s.kind !== 'intro' && s.kind !== 'pattern');
    }
    // A first recall that would come too soon after its introduction waits while other work goes first;
    // with nothing else waiting, more work is brought in, and only then does it come early.
    let k = this.readyIndex(now);
    if (k < 0 && this.queue.length) {
      this.extend(now, { allowNew });
      k = this.readyIndex(now);
      if (k < 0) k = Math.max(0, this.readyIndex(now, false));
    }
    const step = this.queue.length ? this.queue.splice(k, 1)[0] : null;
    if (!step) return null;
    this.served++;
    this.lastItem = step.item?.id ?? null;
    this.lastKind = step.kind;
    if (step.kind === 'ex' && !step.ex) this.pick(step);
    return step;
  }

  // The first step that may be served now: not a first recall that is still too close to its introduction,
  // not a step of an item whose earlier step is waiting (recall still comes before recognition), and — while
  // anything else can go first — not the item that was just asked (its answer is still on screen).
  // strict = false: the best step even if it has to come early.
  readyIndex(now, strict = true) {
    // A unit's explanation is followed by its first item, whatever else has become ready meanwhile.
    if (this.lastKind === 'pattern') {
      const k = this.queue.findIndex((s) => s.kind === 'intro');
      if (k >= 0) return k;
    }
    let early = -1;
    const held = new Set();
    for (let i = 0; i < this.queue.length; i++) {
      const s = this.queue[i];
      const waits = s.wait && (this.served < s.wait.steps || now < s.wait.until || s.item?.id === this.lastItem);
      if (waits) { if (early < 0) early = i; if (s.item) held.add(s.item.id); continue; }
      if (s.item && held.has(s.item.id)) continue;
      return i;
    }
    return strict ? -1 : early;
  }

  finishPattern(step, now = Date.now()) {
    this.cs.units[step.unit.id] = now;
  }

  // Understanding connected speech is the goal everything else serves, so it is worth real points.
  finishStory(step, { correct = 0, total = 0 } = {}, now = Date.now()) {
    const xp = completeStory(this.course, this.cs, step.unit, { correct, total }, now);
    this.stats.xp += xp;
    this.stats.story = { unit: step.unit, correct, total };
    return xp;
  }

  // After meeting a new item, its first retrievals follow in the same session — but far enough apart
  // that they come from memory rather than from the echo of having just seen it.
  finishIntro(step, { known = false } = {}, now = Date.now()) {
    const { item } = step;
    this.cs.intro[item.id] = now;
    const ids = typesFor(item, this.cs.profile, this.course).map((type) => cid(item.id, type));
    for (const id of ids) if (!this.cs.cards[id]) this.cs.cards[id] = newCard(now);
    // Something already known costs no learning effort, so it does not use up the day's new items:
    // the session moves on to the next thing that is really new.
    if (known) this.stats.knownSkips = (this.stats.knownSkips || 0) + 1;
    else this.stats.newItems++;
    if (known) {
      for (const id of ids) {
        // In a literacy course "known" means "I can read it": spelling it is still to learn, from
        // tomorrow (today it would be copied from the screen).
        if (this.course.script && item.k !== 'l' && parseCid(id).type === 'prod') {
          this.cs.cards[id] = { ...this.cs.cards[id], due: dayStart(now) + DAY };
          continue;
        }
        this.cs.cards[id] = review(this.cs.cards[id], 4, now, this.rng);
        this.graded.add(id);
      }
      return;
    }
    // When little else is waiting (the usual case for items added once the plan is done), older
    // material is brought in as filler; without it the two exercises would follow the introduction
    // and each other directly, and the second would be copied from the first one's feedback.
    const waiting = this.queue.filter((s) => s.kind === 'ex').length;
    if (waiting < SPACING) this.pad(now, SPACING - waiting);
    ids.forEach((id, i) => {
      if (this.queue.some((s) => s.cid === id)) return;
      let at = Math.min(this.queue.length, i === 0 ? 3 : 10);
      if (parseCid(id).type === 'comp' && ids.length > 1 && this.queue.length <= 3) {
        // No filler was available (the first day): recognition of this item goes before the waiting
        // production step of the previous new item, giving c(a) c(b) p(a) p(b) rather than c(b) p(b).
        const k = this.queue.findIndex((s) => s.first && s.type === 'prod');
        if (k >= 0) at = Math.min(at, k);
      }
      this.queue.splice(this.slot(at), 0, { ...this.exStep(id), first: true, wait: { steps: this.served + FIRST_GAP_STEPS, until: now + FIRST_GAP_MS } });
    });
  }

  // Nothing is slotted in between a unit's explanation and its first item.
  slot(at) {
    while (at > 0 && at < this.queue.length && this.queue[at - 1].kind === 'pattern') at++;
    return at;
  }

  // rating: 1 forgot · 2 hard (hint, typo, self-corrected) · 3 good
  answer(step, { correct, rating, self = false }, now = Date.now()) {
    const id = step.cid;
    const first = !this.graded.has(id);
    if (first) {
      this.graded.add(id);
      const card = this.cs.cards[id];
      const wasNew = !card.reps;
      // One success right after the introduction is weak evidence: see it again tomorrow.
      const g = correct ? (wasNew ? Math.min(rating, 2) : rating) : 1;
      this.cs.cards[id] = review(card, g, now, this.rng);
      const xp = pointsFor({
        ex: step.ex, correct, rating: g, review: !wasNew, gapDays: wasNew ? 0 : (now - card.last) / DAY,
        due: wasNew || card.due <= now, selfGraded: self,
      });
      this.cs.xp = (this.cs.xp || 0) + xp;
      this.stats.xp += xp;
      this.stats.n++;
      if (correct) this.stats.ok++;
      else if (!this.stats.mistakes.includes(step.item)) this.stats.mistakes.push(step.item);
      this.onLog?.({ step, correct, rating: g, review: !wasNew, now, xp });

      // Producing a sentence from memory proves it is understood: the recognition review that was
      // also due today is credited without spending time on it. Not for a question the learner can
      // already answer: its recognition review is the heard question to answer, practice of its own.
      const answerable = (this.course.replies?.[step.item.id] || []).some((r) => !r.lit && this.cs.intro[r.id]);
      if (correct && step.type === 'prod' && !answerable) {
        const other = cid(step.item.id, 'comp');
        const k = this.queue.findIndex((s) => s.kind === 'ex' && s.cid === other && !s.retry);
        const oc = this.cs.cards[other];
        // (For a transfer sentence this holds even on its first day: it was never shown as an item.)
        if (k >= 0 && !this.graded.has(other) && oc && (oc.reps > 0 || step.item.x)) {
          this.queue.splice(k, 1);
          this.graded.add(other);
          // Only a review that was due is credited. Extra practice of it is just no longer needed,
          // and its schedule stays as it was.
          if (oc.due <= now) {
            this.cs.cards[other] = review(oc, 3, now, this.rng);
            this.stats.implied++;
          }
        }
      }
    }
    if (!correct) {
      const tries = (this.retries.get(id) || 0) + 1;
      this.retries.set(id, tries);
      // Far enough away that the correction has left short-term memory.
      if (tries <= 3) {
        const at = this.slot(Math.min(this.queue.length, 8));
        this.queue.splice(at, 0, { ...this.exStep(id, true), keepGap: step.ex === 'cloze' ? step.gap : null });
        if (step.type === 'prod') {
          // Recognition of the same item must not come between a failed recall and the next attempt:
          // it would hand over the answer. It moves to just after the retry.
          const other = cid(step.item.id, 'comp');
          const k = this.queue.findIndex((s, n) => n < at && s.kind === 'ex' && s.cid === other);
          if (k >= 0) this.queue.splice(at, 0, ...this.queue.splice(k, 1));
        }
      }
    }
  }
}
