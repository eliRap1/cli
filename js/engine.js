// Session engine: decides what to practise next and in which form.
// Pure logic (no DOM), so it can be tested in Node.

import { review, cardR, newCard, DAY, dayStart } from './srs.js';
import { pointsFor } from './motivation.js';

export const SKILLS = ['listen', 'read', 'speak', 'write'];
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

export function pickModality(type, profile, tog, rng) {
  if (type === 'comp') {
    let l = NEED[profile.listen] * 1.3, r = NEED[profile.read];
    if (!tog.audio) l = 0;
    if (l + r === 0) return tog.audio && profile.listen <= profile.read ? 'listen' : 'read';
    return rng() < l / (l + r) ? 'listen' : 'read';
  }
  let w = NEED[profile.write], s = NEED[profile.speak] * 0.8;
  if (!tog.mic) s = 0;
  if (w + s === 0) return 'write';
  return rng() < s / (w + s) ? 'speak' : 'write';
}

// Exercise ladder: recognition first, then scaffolded recall, then free production.
export function pickExercise(item, type, card, { course, profile, tog, rng, force }) {
  if (item.k === 'l') return type === 'comp' ? 'letter-mc' : 'letter-rev';
  const mod = force || pickModality(type, profile, tog, rng);
  const fresh = card.reps < 1 || card.s < 2;
  if (type === 'comp') {
    if (mod === 'read' || !tog.audio) return 'read-mc';
    return !fresh && card.reps >= 2 && card.s >= 6 && !force ? 'dictation' : 'listen-mc';
  }
  if (mod === 'speak' && (card.reps >= 1 || profile.write === 2 || force)) return 'speak';
  if (fresh) {
    if (course.script && tog.audio) return 'dictation';
    if (item.c && item.words >= 3) return 'cloze';
    return 'produce';
  }
  if (course.script && tog.audio && rng() < 0.35) return 'dictation';
  return 'produce';
}

export function exSkills(ex, course) {
  switch (ex) {
    case 'listen-mc': return ['listen'];
    case 'read-mc': case 'letter-mc': case 'letter-rev': return ['read'];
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

// Four options for a multiple-choice step. Distractors come from material the learner has met
// (or the same unit), so the choice is a real discrimination rather than a give-away.
export function buildChoices(item, { course, cs, ui, rng, reverse = false }) {
  const field = reverse ? 't' : ui;
  const seen = new Set([item[field]]);
  const pool = [];
  for (const o of shuffle(course.items, rng)) {
    if (o.id === item.id || (o.k === 'l') !== (item.k === 'l') || seen.has(o[field])) continue;
    seen.add(o[field]);
    const score = (o.unit === item.unit ? 2 : 0) + (cs.intro[o.id] ? 2 : 0) + (o.k === item.k ? 1 : 0) +
      (Math.abs(o.words - item.words) <= 1 ? 1 : 0);
    pool.push({ o, score });
  }
  pool.sort((a, b) => b.score - a.score);
  const wrong = shuffle(pool.slice(0, 7), rng).slice(0, 3).map((p) => p.o);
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
  if (load >= 1) return 0;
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

export class Session {
  constructor({ course, cs, minutes = 10, mode = 'daily', tog = { audio: true, mic: true }, now = Date.now(), rng = Math.random, recentAccuracy = null, newToday = 0, onLog = null }) {
    Object.assign(this, { course, cs, minutes, mode, tog, rng, onLog, recentAccuracy, newToday });
    // Ceiling on new items per day, so a keen day doesn't bury the following days in reviews.
    this.newCap = Math.round(minutes * 1.5);
    this.queue = [];
    this.graded = new Set();
    this.retries = new Map();
    this.stats = { n: 0, ok: 0, newItems: 0, mistakes: [], elapsed: 0, xp: 0 };
    this.build(now, recentAccuracy);
  }

  get types() {
    const f = FORCE[this.mode];
    return f ? [f.type] : cardTypes(this.cs.profile);
  }

  build(now, recentAccuracy) {
    const { course, cs, minutes, mode } = this;
    const capacity = Math.round(minutes * 5);
    const force = FORCE[mode];
    const usable = (id) => {
      const item = course.byId[parseCid(id).itemId];
      return item && !(force && mode !== 'read' && item.k === 'l');
    };
    let picks = [];
    let fresh = [];

    if (mode === 'daily') {
      const due = dueCards(course, cs, now, this.types);
      picks = due.slice(0, capacity);
      fresh = nextNewItems(course, cs, newBudget(minutes, due.length, recentAccuracy));
    } else if (mode === 'weak') {
      picks = Object.entries(cs.cards)
        .filter(([id, c]) => usable(id) && c.lapses > 0)
        .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
        .sort((a, b) => b.card.lapses - a.card.lapses || a.r - b.r)
        .slice(0, capacity);
    } else {
      // Focus drill: one skill only, weakest memories first — due or not.
      picks = Object.entries(cs.cards)
        .filter(([id, c]) => usable(id) && parseCid(id).type === force.type && c.reps > 0)
        .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
        .sort((a, b) => a.r - b.r)
        .slice(0, capacity);
    }

    // Keep the two cards of one item apart.
    for (let i = 0; i + 2 < picks.length; i++) {
      if (parseCid(picks[i].id).itemId === parseCid(picks[i + 1].id).itemId) {
        [picks[i + 1], picks[i + 2]] = [picks[i + 2], picks[i + 1]];
      }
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
    if (!this.cs.units[unit.id] && !this.queue.some((s) => s.kind === 'pattern' && s.unit === unit) && !this._patterns?.has(unit.id)) {
      (this._patterns ||= new Set()).add(unit.id);
      steps.push({ kind: 'pattern', unit });
    }
    steps.push({ kind: 'intro', item });
    return steps;
  }

  // Adds more work when the queue runs dry before the time is up: a couple of new items while the
  // daily ceiling allows and things are going well, otherwise extra practice of the weakest memories.
  extend(now = Date.now(), { force = false } = {}) {
    const room = force || (this.newToday + this.stats.newItems < this.newCap && !(this.recentAccuracy != null && this.recentAccuracy < 0.7));
    const fresh = room ? nextNewItems(this.course, this.cs, 2).filter((it) => !this.queue.some((s) => s.item === it)) : [];
    if (this.mode === 'daily' && fresh.length) {
      for (const it of fresh) this.queue.push(...this.introSteps(it));
      return true;
    }
    const inQueue = new Set(this.queue.map((s) => s.cid));
    const more = Object.entries(this.cs.cards)
      .filter(([id, c]) => this.course.byId[parseCid(id).itemId] && this.types.includes(parseCid(id).type) && c.reps > 0 && !inQueue.has(id) && !this.graded.has(id))
      .map(([id, card]) => ({ id, r: cardR(card, now) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, 10);
    more.forEach((m) => this.queue.push(this.exStep(m.id)));
    return more.length > 0;
  }

  next() {
    const step = this.queue.shift() || null;
    if (step && step.kind === 'ex' && !step.ex) {
      const f = FORCE[this.mode];
      step.ex = pickExercise(step.item, step.type, this.cs.cards[step.cid], {
        course: this.course, profile: this.cs.profile, tog: this.tog, rng: this.rng, force: f && f.mod,
      });
    }
    return step;
  }

  finishPattern(step, now = Date.now()) {
    this.cs.units[step.unit.id] = now;
  }

  // Understanding connected speech is the goal everything else serves, so it is worth real points.
  finishStory(step, { correct = 0, total = 0 } = {}, now = Date.now()) {
    const first = !(this.cs.stories ||= {})[step.unit.id];
    this.cs.stories[step.unit.id] = { ts: now, ok: correct, n: total };
    const xp = first ? 4 + 4 * correct : 2;
    this.cs.xp = (this.cs.xp || 0) + xp;
    this.stats.xp += xp;
    this.stats.story = { unit: step.unit, correct, total };
    return xp;
  }

  // After meeting a new item its first retrievals follow within the same session, a few steps apart.
  finishIntro(step, { known = false } = {}, now = Date.now()) {
    const { item } = step;
    this.cs.intro[item.id] = now;
    this.stats.newItems++;
    const types = cardTypes(this.cs.profile);
    types.forEach((type, i) => {
      const id = cid(item.id, type);
      if (!this.cs.cards[id]) this.cs.cards[id] = newCard(now);
      if (known) {
        this.cs.cards[id] = review(this.cs.cards[id], 4, now, this.rng);
        this.graded.add(id);
      } else {
        const at = Math.min(this.queue.length, i === 0 ? 2 : 6);
        this.queue.splice(at, 0, this.exStep(id));
      }
    });
  }

  // rating: 1 forgot · 2 hard (hint, typo, self-corrected) · 3 good
  answer(step, { correct, rating }, now = Date.now()) {
    const id = step.cid;
    const first = !this.graded.has(id);
    if (first) {
      this.graded.add(id);
      const card = this.cs.cards[id];
      const wasNew = !card.reps;
      // One success right after the introduction is weak evidence: see it again tomorrow.
      const g = correct ? (wasNew ? Math.min(rating, 2) : rating) : 1;
      this.cs.cards[id] = review(card, g, now, this.rng);
      const xp = pointsFor({ ex: step.ex, correct, rating: g, review: !wasNew, gapDays: wasNew ? 0 : (now - card.last) / DAY });
      this.cs.xp = (this.cs.xp || 0) + xp;
      this.stats.xp += xp;
      this.stats.n++;
      if (correct) this.stats.ok++;
      else if (!this.stats.mistakes.includes(step.item)) this.stats.mistakes.push(step.item);
      this.onLog?.({ step, correct, rating: g, review: !wasNew, now, xp });
    }
    if (!correct) {
      const tries = (this.retries.get(id) || 0) + 1;
      this.retries.set(id, tries);
      if (tries <= 3) this.queue.splice(Math.min(this.queue.length, 3), 0, this.exStep(id, true));
    }
  }
}
