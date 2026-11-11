// Spaced-repetition scheduler: FSRS-5 memory model.
// Each card carries a stability S (days until recall probability drops to 90%)
// and a difficulty D (1..10). Short-term steps are handled by the session, not here.

export const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192,
  1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];
const F = 19 / 81;
const C = -0.5;

export const DAY = 86400000;
const ROLLOVER = 4 * 3600000; // a "day" runs 04:00 → 04:00 so late-night sessions count for the same day
export const RETENTION = 0.9;
// The pace setting (ROADMAP B20): "Steady" schedules for 90% recall, "Faster" for 85% — intervals about
// 60% longer, so more time goes to new material and a few more things are forgotten.
export const RETENTIONS = [0.9, 0.85];
export const MAX_INTERVAL = 365;
export const RELEARN_DELAY = 10 * 60000;

const clampD = (d) => Math.min(10, Math.max(1, d));
const initD = (g) => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);

export function retrievability(S, days) {
  if (!(S > 0)) return 0;
  return Math.pow(1 + (F * Math.max(0, days)) / S, C);
}

export function intervalFor(S, retention = RETENTION) {
  return (S / F) * (Math.pow(retention, 1 / C) - 1);
}

export function dayStart(ts) {
  const d = new Date(ts - ROLLOVER);
  d.setHours(0, 0, 0, 0);
  return d.getTime() + ROLLOVER;
}

export function dayKey(ts) {
  const d = new Date(ts - ROLLOVER);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Same local time n calendar days away (unlike adding 24h, this is right across clock changes).
export function addDays(ts, n) {
  const d = new Date(ts);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

export function newCard(now) {
  return { s: 0, d: 0, due: now, last: 0, reps: 0, lapses: 0 };
}

export function cardR(card, now) {
  return card.reps ? retrievability(card.s, (now - card.last) / DAY) : 0;
}

// g: 1 = forgot, 2 = hard, 3 = good, 4 = easy. Returns a new card; never mutates.
// retention: the recall probability the next interval aims for (RETENTIONS); the memory model itself
// (stability, difficulty) does not depend on it.
export function review(card, g, now, rng = Math.random, { retention = RETENTION } = {}) {
  let s, d;
  // A card without a usable memory state (never reviewed, or repaired after a damaged save) starts fresh.
  if (!card.reps || !(card.s > 0)) {
    s = W[g - 1];
    d = initD(g);
  } else {
    const r = cardR(card, now);
    const d0 = card.d >= 1 ? card.d : initD(3);
    const moved = d0 + (-W[6] * (g - 3) * (10 - d0)) / 9;
    d = clampD(W[7] * initD(4) + (1 - W[7]) * moved);
    if (g === 1) {
      const sf = W[11] * Math.pow(d0, -W[12]) * (Math.pow(card.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
      s = Math.min(sf, card.s);
    } else {
      const grow =
        (11 - d0) * Math.pow(card.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) *
        (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1) * Math.exp(W[8]);
      s = card.s * (1 + grow);
    }
  }
  s = Math.max(0.05, s);

  let due;
  if (g === 1) {
    due = now + RELEARN_DELAY;
  } else {
    let iv = intervalFor(s, RETENTIONS.includes(retention) ? retention : RETENTION);
    if (iv > 4) iv *= 0.95 + rng() * 0.1; // small fuzz so cards learned together don't stay clumped forever
    iv = Math.min(MAX_INTERVAL, Math.max(1, Math.round(iv)));
    due = dayStart(now) + iv * DAY;
  }
  return {
    s, d, due, last: now,
    reps: card.reps + 1,
    lapses: card.lapses + (g === 1 && card.reps > 0 ? 1 : 0),
  };
}
