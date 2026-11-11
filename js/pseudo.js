// Pseudo-cards: an FSRS memory schedule for practice that is not an item — a story heard again, a scene,
// a library text. They use the same scheduler (srs.js) but live in cs.ext.<pkg>.cards[id], never in
// cs.cards, so dueCards / activeCard, the item statistics and the daily item plan never see them.
// Pure: no DOM, testable in Node. A package registers cleanPseudoCards in its sanitizer.

import { review, newCard, cardR, dayStart, DAY } from './srs.js';

const num = (x, d = 0) => (Number.isFinite(x) ? x : d);
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

// The card box of a package, created on first use.
export function pseudoCards(cs, pkg) {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[pkg]) ? ext[pkg] : (ext[pkg] = {});
  return isObj(box.cards) ? box.cards : (box.cards = {});
}

// Puts a new card in the box (if it is not there yet), due at `due` (default: now). Returns the card.
export function addPseudo(cs, pkg, id, now = Date.now(), { due = now } = {}) {
  const cards = pseudoCards(cs, pkg);
  if (!cards[id]) cards[id] = { ...newCard(now), due };
  return cards[id];
}

// Rates a card (1 forgot · 2 hard · 3 good · 4 easy) and reschedules it. The interval can be held within
// [minDays, maxDays]: a story is worth hearing again after two days at the earliest, and within three months.
export function ratePseudo(cs, pkg, id, rating, now = Date.now(), { rng = Math.random, minDays = 0, maxDays = Infinity } = {}) {
  const cards = pseudoCards(cs, pkg);
  const next = review(cards[id] || newCard(now), Math.min(4, Math.max(1, Math.round(rating))), now, rng);
  const lo = minDays > 0 ? dayStart(now) + minDays * DAY : -Infinity;
  const hi = Number.isFinite(maxDays) ? dayStart(now) + maxDays * DAY : Infinity;
  next.due = Math.min(hi, Math.max(lo, next.due));
  cards[id] = next;
  return next;
}

// Cards due by `now`, the most forgotten first.
export function duePseudo(cs, pkg, now = Date.now()) {
  const cards = cs.ext?.[pkg]?.cards;
  if (!isObj(cards)) return [];
  return Object.entries(cards)
    .filter(([, c]) => isObj(c) && c.due <= now)
    .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
    .sort((a, b) => a.r - b.r);
}

// For a package's sanitizer: keeps well-formed cards only, every field a finite number.
export function cleanPseudoCards(raw) {
  const out = {};
  for (const [id, k] of Object.entries(isObj(raw) ? raw : {})) {
    if (!isObj(k) || id.length > 120) continue;
    out[id] = { s: num(k.s), d: num(k.d), due: num(k.due), last: num(k.last), reps: Math.max(0, num(k.reps)), lapses: Math.max(0, num(k.lapses)) };
  }
  return out;
}
