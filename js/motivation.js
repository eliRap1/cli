// Motivation layer: points, levels, streaks and milestones.
//
// Designed from the evidence rather than copied from games:
// - Feedback that tells you how competent you are becoming supports motivation; rewards that feel like
//   control undermine it (Deci, Koestner & Ryan 1999). So points are earned only by the things that cause
//   learning — recalling, producing, remembering across a gap — and there are no lives, gems or leagues.
// - An intact streak raises engagement, a visibly broken one lowers it, and being able to repair a break
//   softens the damage (Silverman & Barasch 2023). Missing a single day does not harm habit formation
//   (Lally et al. 2010). So one missed day a week is absorbed as a rest day, and totals that can never be
//   lost (days practised, best streak) sit next to the streak.

import { dayKey, addDays } from './srs.js';

// Harder kinds of retrieval are worth more: recognising < completing < producing from nothing.
export const EX_POINTS = {
  'letter-mc': 2, 'letter-rev': 2, 'read-mc': 2, 'read-recall': 3, 'listen-mc': 3,
  'read-aloud': 4, cloze: 4, dictation: 5, produce: 6, speak: 6,
};
const RECALL = new Set(['read-aloud', 'cloze', 'dictation', 'produce', 'speak']);

// gapDays: time since the card was last seen. Remembering after a long gap is the real achievement.
// The score must not be something to game: extra practice of what is not due earns a token, and a
// self-graded answer earns the same whatever grade the learner gives — so honesty costs nothing.
export function pointsFor({ ex, correct, rating = 3, review = false, gapDays = 0, due = true, selfGraded = false }) {
  if (!due) return correct ? 1 : 0;
  if (selfGraded) return 4;
  const base = EX_POINTS[ex] || 2;
  if (!correct) return RECALL.has(ex) ? 1 : 0; // an honest attempt at recall still teaches
  let p = rating >= 3 ? base : Math.ceil(base * 0.6);
  if (review && gapDays >= 2) p += Math.min(6, Math.floor(Math.log2(gapDays)) + 1);
  return p;
}

const levelStart = (L) => 20 * (L - 1) * (L + 2); // 0, 80, 200, 360, 560 … each level takes a little longer

export function levelInfo(xp = 0) {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  const need = levelStart(level + 1) - levelStart(level);
  const into = xp - levelStart(level);
  return { level, into, need, pct: into / need, toNext: need - into };
}

// A day counts when it had real practice, or when a session finished everything there was that day
// (doneBy): an honest early end must not break the streak or greet the learner as if they were away.
export const practised = (d) => !!d && (d.ms >= 120000 || d.n >= 10 || (!!d.doneBy && Object.keys(d.doneBy).length > 0 && d.n > 0));

// Length of the streak ending on (or just before) the day of `end`, walking backwards.
// At most one missed day in any 7 consecutive days is forgiven; it does not add to the count.
function walk(days, end, pendingOk) {
  let count = 0, i = 0, lastRest = -Infinity;
  const states = {};
  for (let t = end; ; t = addDays(t, -1), i++) {
    const k = dayKey(t);
    if (practised(days[k])) { count++; states[k] = 'done'; continue; }
    if (i === 0 && pendingOk) { states[k] = 'today'; continue; }
    if (i - lastRest >= 7) {
      // Only a rest day if the streak really continues on the far side of it.
      if (!practised(days[dayKey(addDays(t, -1))])) break;
      lastRest = i;
      states[k] = 'rest';
      continue;
    }
    break;
  }
  return { count, states };
}

export function streakInfo(days, now = Date.now()) {
  const cur = walk(days, now, true);
  const keys = Object.keys(days).filter((k) => practised(days[k]));
  let best = cur.count;
  for (const k of keys) {
    const [y, m, d] = k.split('-').map(Number);
    best = Math.max(best, walk(days, new Date(y, m - 1, d, 12).getTime(), false).count);
  }
  const week = [];
  for (let i = 6; i >= 0; i--) {
    const ts = addDays(now, -i);
    const k = dayKey(ts);
    week.push({ key: k, ts, state: cur.states[k] || (practised(days[k]) ? 'done' : i === 0 ? 'today' : 'missed') });
  }
  return {
    current: cur.count,
    best,
    total: keys.length,
    week,
    doneToday: practised(days[dayKey(now)]),
    // Only a rest day within the last seven days uses up this week's: one missed a fortnight ago does not.
    restUsed: week.some((d) => d.state === 'rest'),
  };
}

const SOLID = 21; // days of stability at which a memory counts as long-term

export function itemStrength(cs, item) {
  const cards = [cs.cards[item.id + '|c'], cs.cards[item.id + '|p']].filter(Boolean);
  if (!cards.length) return 0;
  return cards.reduce((a, c) => a + Math.min(1, c.s / SOLID), 0) / cards.length;
}

export function courseStats(course, cs) {
  const met = course.items.filter((i) => cs.intro[i.id]);
  return {
    met: met.length,
    solid: met.filter((i) => itemStrength(cs, i) >= 1).length,
    unitsDone: course.units.filter((u) => u.items.every((i) => cs.intro[i.id])),
  };
}

const STEPS = {
  met: [10, 25, 50, 100, 150, 200, 300],
  solid: [10, 25, 50, 100, 200],
  streak: [3, 7, 14, 30, 60, 100, 200, 365],
  days: [1, 10, 30, 60, 100, 200, 365],
  hours: [1, 3, 5, 10, 25, 50],
  level: [5, 10, 15, 20, 30, 40, 50],
};

// Milestones are facts about what the learner can now do, not prizes. Returns the ones reached but not
// yet recorded, and records them in `earned` (id → timestamp). Ids are stable.
export function newMilestones({ course, cs, days, earned, now = Date.now() }) {
  const s = courseStats(course, cs);
  const st = streakInfo(days, now);
  const ms = Object.values(days).reduce((a, d) => a + (d.by?.[course.id] || 0), 0);
  const have = {
    met: s.met, solid: s.solid, streak: st.current, days: st.total,
    hours: ms / 3600000, level: levelInfo(cs.xp || 0).level,
  };
  const out = [];
  const add = (id, kind, n, extra) => {
    if (earned[id]) return;
    earned[id] = now;
    out.push({ id, kind, n, ...extra });
  };
  for (const [kind, steps] of Object.entries(STEPS)) {
    const scope = kind === 'streak' || kind === 'days' ? '' : course.id + ':';
    for (const n of steps) if (have[kind] >= n) add(`${scope}${kind}${n}`, kind, n);
  }
  for (const u of s.unitsDone) add(`${course.id}:unit:${u.id}`, 'unit', u.index + 1, { unit: u });
  return out;
}

// Only the highest step of each kind is worth announcing when several are crossed at once
// (e.g. importing a backup or skipping a unit).
export function headline(list) {
  const top = new Map();
  for (const m of list) {
    const key = m.kind === 'unit' ? m.id : m.kind;
    if (!top.has(key) || top.get(key).n < m.n) top.set(key, m);
  }
  return [...top.values()];
}

// A concrete plan of the form "after X, I practise" makes people more likely to act on an intention
// (implementation intentions; Gollwitzer & Sheeran 2006). This turns the plan into a repeating
// calendar reminder the phone itself will fire — no server or notification permission needed.
// weekday (0 Sunday … 6 Saturday, as Date.getDay): a weekly event on that day instead of a daily one — the
// "When do you talk?" slot of the talk kit (ROADMAP B8). The first event is the next one still ahead.
export const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
export function reminderIcs({ time = '08:00', minutes = 10, title, note = '', now = new Date(), weekday = null }) {
  const [hh, mm] = time.split(':').map(Number);
  const p = (n) => String(n).padStart(2, '0');
  const local = (d) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
  const weekly = Number.isInteger(weekday) && weekday >= 0 && weekday <= 6;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);
  if (weekly) start.setDate(start.getDate() + ((weekday - start.getDay() + 7) % 7));
  if (start <= now) start.setDate(start.getDate() + (weekly ? 7 : 1));
  const end = new Date(start.getTime() + minutes * 60000);
  const esc = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daber//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:daber-${weekly ? 'weekly' : 'daily'}-${start.getTime()}@daber`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${local(start)}`, `DTEND:${local(end)}`, weekly ? `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[weekday]}` : 'RRULE:FREQ=DAILY',
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}
