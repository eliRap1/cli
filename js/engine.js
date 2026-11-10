// Session engine: decides what to practise next and in which form.
// Pure logic (no DOM), so it can be tested in Node.

import { review, cardR, newCard, DAY, dayStart } from './srs.js';
import { pointsFor } from './motivation.js';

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
  if (item.x && course && course.script) return ['prod']; // a new sentence in a literacy course: spell it
  if (item.k !== 'l') return types;
  return [types.includes('comp') ? 'comp' : 'prod'];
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
  let w = NEED[profile.write], s = NEED[profile.speak] * 0.8;
  if (!tog.mic) s = 0;
  if (w + s === 0) return 'write';
  return rng() < s / (w + s) ? 'speak' : 'write';
}

// Exercise ladder. Recognition (multiple choice) is only for the first meeting or after a lapse;
// from then on every step asks for recall: write down what you hear, read it aloud, fill the gap,
// produce the whole thing.
export function pickExercise(item, type, card, { course, profile, tog, rng, force }) {
  if (item.k === 'l') return type === 'comp' ? 'letter-mc' : 'letter-rev';
  const mod = force || pickModality(type, profile, tog, rng);
  if (item.x) {
    // Transfer sentences are never shown first: straight to recall.
    if (type === 'comp') return tog.audio ? 'dictation' : 'read-mc';
    if (course.script) return tog.audio ? 'dictation' : 'produce';
    return mod === 'speak' ? 'speak' : 'produce';
  }
  const fresh = card.reps < 1 || card.s < 1;
  if (type === 'comp') {
    if (mod === 'listen' && tog.audio) return fresh ? 'listen-mc' : 'dictation';
    // A learner who already speaks the language proves they can read by reading aloud.
    if (!fresh && course.script && tog.mic && profile.listen === 2) return 'read-aloud';
    return 'read-mc';
  }
  if (course.script) {
    // Literacy track: the skill is spelling what you can already say.
    if (mod === 'speak' && force && tog.mic) return 'read-aloud';
    return tog.audio ? 'dictation' : 'produce';
  }
  if (mod === 'speak' && (card.reps >= 1 || profile.write === 2 || force)) return 'speak';
  if (fresh && item.c && item.words >= 3) return 'cloze';
  return 'produce';
}

// Which word to blank: the unit's pattern word first, then a different one each time the item
// comes back in this form, so the sentence is not learned as "the one where Eres is missing".
export function clozeGap(item, card) {
  const words = [...new Set(item.t.split(/[\s'’]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter((w) => w.length >= 2))];
  const order = [item.c, ...words.filter((w) => w.toLowerCase() !== String(item.c).toLowerCase())].filter(Boolean);
  return order[(card.reps + card.lapses) % order.length] || item.c;
}

export function exSkills(ex, course) {
  switch (ex) {
    case 'listen-mc': return ['listen'];
    case 'read-mc': case 'letter-mc': case 'letter-rev': case 'read-aloud': return ['read'];
    case 'dictation': return course.script ? ['write'] : ['listen', 'write'];
    case 'speak': return ['speak'];
    default: return ['write'];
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
  const wrong = shuffle(pool, rng).slice(0, 3).map((p) => p.o);
  return shuffle([item, ...wrong], rng).map((o) => ({ text: o[field], correct: o.id === item.id }));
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
    for (const type of typesFor(item, cs.profile, course)) cs.cards[cid(item.id, type)] = review(newCard(now), 4, now, rng);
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

export function dueCards(course, cs, now, types = cardTypes(cs.profile)) {
  const due = [];
  for (const [id, card] of Object.entries(cs.cards)) {
    const { itemId, type } = parseCid(id);
    if (!course.byId[itemId] || !types.includes(type)) continue;
    if (card.due <= now) due.push({ id, card, r: cardR(card, now) });
  }
  return due.sort((a, b) => a.r - b.r);
}

// How many new items today's session can afford. Reviews come first: the more that are due,
// the fewer new items — this keeps a 10-minute habit sustainable instead of building a backlog.
export function newBudget(minutes, dueCount, recentAccuracy) {
  const capacity = minutes * 5;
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

// Can this card be used in a single-skill or weak-spots drill? Letters belong only to reading.
function drillable(course, id, card, mode) {
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item) return false;
  if (mode === 'weak') return card.lapses > 0;
  const f = FORCE[mode];
  return !!f && type === f.type && card.reps > 0 && !(mode !== 'read' && item.k === 'l');
}

export function drillCount(course, cs, mode) {
  return Object.entries(cs.cards).filter(([id, c]) => drillable(course, id, c, mode)).length;
}

export class Session {
  constructor({ course, cs, minutes = 10, mode = 'daily', tog = { audio: true, mic: true }, now = Date.now(), rng = Math.random, recentAccuracy = null, newToday = 0, onLog = null }) {
    if (!MODES.includes(mode)) mode = 'daily';
    Object.assign(this, { course, cs, minutes, mode, tog, rng, onLog, recentAccuracy, newToday });
    // Ceiling on new items per day, across all of the day's sessions, so a keen day doesn't bury the
    // following days in reviews.
    this.newCap = Math.max(1, Math.round(minutes * 0.9));
    this.queue = [];
    this.graded = new Set();
    this.retries = new Map();
    this.patterns = new Set();
    this.stats = { n: 0, ok: 0, newItems: 0, mistakes: [], elapsed: 0, xp: 0, implied: 0 };
    this.build(now, recentAccuracy);
  }

  get types() {
    const f = FORCE[this.mode];
    return f ? [f.type] : cardTypes(this.cs.profile);
  }

  get newRoom() {
    return Math.max(0, this.newCap - this.newToday - this.stats.newItems);
  }

  // After a profile change, items learned earlier may lack the trace that is now needed.
  // Add a few per session rather than flooding one day.
  backfill(now) {
    let added = 0;
    for (const item of this.course.items) {
      if (!this.cs.intro[item.id]) continue;
      for (const type of typesFor(item, this.cs.profile, this.course)) {
        const id = cid(item.id, type);
        if (this.cs.cards[id] || (item.k === 'l' && this.cs.cards[cid(item.id, type === 'comp' ? 'prod' : 'comp')])) continue;
        if (added++ >= 8) return;
        this.cs.cards[id] = newCard(now);
      }
    }
  }

  build(now, recentAccuracy) {
    const { course, cs, minutes, mode } = this;
    const capacity = Math.round(minutes * 5);
    let picks = [];
    let fresh = [];

    if (mode === 'daily') {
      this.backfill(now);
      const due = dueCards(course, cs, now, this.types);
      picks = due.slice(0, capacity);
      // Plan against the heavier of today and the average of the next three days.
      const soon = Object.entries(cs.cards).filter(([id, c]) => course.byId[parseCid(id).itemId] && c.due <= now + 3 * DAY).length;
      const budget = newBudget(minutes, Math.max(due.length, Math.round(soon / 3)), recentAccuracy);
      fresh = nextNewItems(course, cs, Math.min(budget, this.newRoom));
      // When both traces of an item are due, recall comes first and recognition much later —
      // otherwise seeing the answer seconds earlier turns recall into copying.
      const prodDue = new Set(picks.filter((p) => parseCid(p.id).type === 'prod').map((p) => parseCid(p.id).itemId));
      const late = picks.filter((p) => parseCid(p.id).type === 'comp' && prodDue.has(parseCid(p.id).itemId));
      picks = [...picks.filter((p) => !late.includes(p)), ...late];
    } else {
      picks = Object.entries(cs.cards)
        .filter(([id, c]) => drillable(course, id, c, mode))
        .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
        .sort((a, b) => (mode === 'weak' ? b.card.lapses - a.card.lapses : 0) || a.r - b.r)
        .slice(0, capacity);
    }

    // Interleave: three reviews, then one new item.
    const steps = [];
    let f = 0;
    picks.forEach((p, i) => {
      steps.push(this.exStep(p.id));
      if ((i + 1) % 3 === 0 && f < fresh.length) steps.push(...this.introSteps(fresh[f++]));
    });
    while (f < fresh.length) steps.push(...this.introSteps(fresh[f++]));
    // One piece of connected language per session, after a short warm-up of reviews.
    const story = mode === 'daily' ? nextStory(course, cs, now) : null;
    if (story) steps.splice(Math.min(steps.length, 6), 0, { kind: 'story', unit: story });
    this.queue = steps;
    this.planned = steps.length;
  }

  exStep(id, retry = false) {
    const { itemId, type } = parseCid(id);
    return { kind: 'ex', cid: id, item: this.course.byId[itemId], type, retry };
  }

  introSteps(item) {
    const unit = this.course.unitById[item.unit];
    const steps = [];
    if (!this.cs.units[unit.id] && !this.patterns.has(unit.id)) {
      this.patterns.add(unit.id);
      steps.push({ kind: 'pattern', unit });
    }
    steps.push({ kind: 'intro', item });
    return steps;
  }

  // Adds more work when the queue runs dry before the time is up: a couple of new items while the
  // daily ceiling allows and things are going well, otherwise extra practice of the weakest memories.
  extend(now = Date.now(), { force = false, allowNew = true } = {}) {
    if (this.mode === 'daily' && allowNew) {
      const room = force || (this.newRoom > 0 && !(this.recentAccuracy != null && this.recentAccuracy < 0.7));
      const fresh = room ? nextNewItems(this.course, this.cs, 2).filter((it) => !this.queue.some((s) => s.item === it)) : [];
      if (fresh.length) {
        for (const it of fresh) this.queue.push(...this.introSteps(it));
        return true;
      }
    }
    const inQueue = new Set(this.queue.map((s) => s.cid));
    const usable = ([id, c]) => {
      if (inQueue.has(id) || this.graded.has(id)) return false;
      if (this.mode !== 'daily') return drillable(this.course, id, c, this.mode);
      return this.course.byId[parseCid(id).itemId] && this.types.includes(parseCid(id).type) && c.reps > 0;
    };
    const more = Object.entries(this.cs.cards).filter(usable)
      .map(([id, card]) => ({ id, r: cardR(card, now) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, 10);
    more.forEach((m) => this.queue.push(this.exStep(m.id)));
    return more.length > 0;
  }

  // Chooses (or re-chooses, e.g. after sound is switched off) the form of an exercise step.
  pick(step) {
    const f = FORCE[this.mode];
    const card = this.cs.cards[step.cid];
    step.ex = pickExercise(step.item, step.type, card, {
      course: this.course, profile: this.cs.profile, tog: this.tog, rng: this.rng, force: f && f.mod,
    });
    step.gap = step.ex === 'cloze' ? clozeGap(step.item, card) : null;
    return step;
  }

  // allowNew = false near the end of the time: nothing new is introduced that could not be practised.
  next({ allowNew = true } = {}) {
    let step;
    while ((step = this.queue.shift())) {
      if (allowNew || (step.kind !== 'intro' && step.kind !== 'pattern')) break;
      if (step.kind === 'pattern') this.patterns.delete(step.unit.id);
    }
    if (step && step.kind === 'ex' && !step.ex) this.pick(step);
    return step || null;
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
    this.stats.newItems++;
    typesFor(item, this.cs.profile, this.course).forEach((type, i) => {
      const id = cid(item.id, type);
      if (!this.cs.cards[id]) this.cs.cards[id] = newCard(now);
      if (known) {
        this.cs.cards[id] = review(this.cs.cards[id], 4, now, this.rng);
        this.graded.add(id);
      } else {
        const at = Math.min(this.queue.length, i === 0 ? 3 : 10);
        this.queue.splice(at, 0, this.exStep(id));
      }
    });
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
      // also due today is credited without spending time on it.
      if (correct && step.type === 'prod') {
        const other = cid(step.item.id, 'comp');
        const k = this.queue.findIndex((s) => s.kind === 'ex' && s.cid === other && !s.retry);
        // (For a transfer sentence this holds even on its first day: it was never shown as an item.)
        if (k >= 0 && !this.graded.has(other) && this.cs.cards[other] && (this.cs.cards[other].reps > 0 || step.item.x)) {
          this.queue.splice(k, 1);
          this.graded.add(other);
          this.cs.cards[other] = review(this.cs.cards[other], 3, now, this.rng);
          this.stats.implied++;
        }
      }
    }
    if (!correct) {
      const tries = (this.retries.get(id) || 0) + 1;
      this.retries.set(id, tries);
      // Far enough away that the correction has left short-term memory.
      if (tries <= 3) this.queue.splice(Math.min(this.queue.length, 8), 0, this.exStep(id, true));
    }
  }
}
