// Motivation pieces shared by home, the session summary and progress.

import { dayKey } from '../srs.js';
import { h, icon } from '../ui.js';
import { t } from '../i18n.js';
import { state } from '../store.js';
import { levelInfo, streakInfo } from '../motivation.js';

export function levelBox(xp = 0, { compact = false, up = false } = {}) {
  const L = levelInfo(xp);
  return h('div.level' + (compact ? '.compact' : '') + (up ? '.up' : ''),
    h('div.level-badge', L.level),
    h('div.level-main',
      h('div.level-top', h('span.level-name', t('levelN', { n: L.level })), h('span.level-pts', `${xp.toLocaleString()} ${t('points')}`)),
      h('div.level-bar', h('div.level-fill', { style: `width:${Math.round(L.pct * 100)}%` })),
      h('div.level-next', t('toNext', { n: L.toNext, m: L.level + 1 }))));
}

const DAY_LABEL = { done: 'dDone', rest: 'dRest', missed: 'dMissed', today: 'dToday' };

// Day names short enough for seven columns: Hebrew "ד׳" rather than "יום ד׳".
export const dayFormat = (ui) => new Intl.DateTimeFormat(ui, { weekday: ui === 'he' ? 'narrow' : 'short' });

export function weekStrip(now = Date.now()) {
  const info = streakInfo(state.days, now);
  const fmt = dayFormat(state.ui);
  const full = new Intl.DateTimeFormat(state.ui, { weekday: 'long' });
  // Days before the learner started are not "missed": they get no state at all.
  const started = Math.min(...Object.values(state.courses).map((c) => c.started || now), now);
  const firstDay = dayKey(started);
  return h('div.week', info.week.map((d, i) => {
    const before = d.key < firstDay && d.state === 'missed';
    const cls = i === 6 ? (d.state === 'done' ? 'today.done' : 'today') : before ? 'none' : d.state;
    const name = fmt.format(new Date(d.ts - 4 * 3600000));
    const day = full.format(new Date(d.ts - 4 * 3600000));
    const label = before ? day : `${day} — ${t(DAY_LABEL[d.state])}`;
    return h('div.week-day.' + cls, { title: label, 'aria-label': label }, h('span.week-dot'), h('span.week-k', name));
  }));
}

const ICON = { met: 'star', solid: 'award', streak: 'flame', days: 'calendar', hours: 'clock', level: 'trend', unit: 'check' };

export function milestoneLabel(m, ui) {
  if (m.kind === 'unit') return t('m_unit', { n: m.n, title: m.unit ? m.unit.title[ui] : '' });
  if ((m.kind === 'days' || m.kind === 'hours') && m.n === 1) return t('m_' + m.kind + '1');
  return t('m_' + m.kind, { n: m.n });
}

export function badge(m, cls = '') {
  return h('span.badge' + cls, icon(ICON[m.kind] || 'star', 16), milestoneLabel(m, state.ui));
}

// Rebuilds a milestone from its stored id ("es:met50", "streak7", "es:unit:es01").
export function milestoneFromId(id, course) {
  const parts = id.split(':');
  if (parts.length > 1 && parts[0] !== course.id) return null;
  const tail = parts.length > 1 ? parts.slice(1) : parts;
  if (tail[0] === 'unit') {
    const unit = course.unitById[tail[1]];
    return unit ? { id, kind: 'unit', n: unit.index + 1, unit } : null;
  }
  const m = /^([a-z]+)(\d+)$/.exec(tail[0]);
  return m ? { id, kind: m[1], n: Number(m[2]) } : null;
}

// Deliberate practice works on the weakest link: the skill with the lowest recent accuracy.
// skills: the skills this course trains (a reading-and-spelling course trains reading and writing only).
export function weakestSkill(cs, { mic = true, skills = ['speak', 'listen', 'read', 'write'] } = {}) {
  // A skill the learner wants but has not practised at all, while the others have been, needs a nudge
  // more than any weak one: speaking switched off on day one should not stay off unnoticed.
  const total = Object.values(cs.sk || {}).reduce((a, r) => a + (r.n || 0), 0);
  const wants = (sk) => (cs.profile?.[sk] ?? 0) < 2 && (sk !== 'speak' || mic);
  const unused = skills.find((sk) => wants(sk) && total >= 30 && !(cs.sk?.[sk]?.n));
  if (unused) return { sk: unused, why: 'unused' };
  let worst = null;
  for (const [sk, rec] of Object.entries(cs.sk || {})) {
    if (!skills.includes(sk) || !rec.recent || rec.recent.length < 8) continue;
    const acc = rec.recent.reduce((a, b) => a + b, 0) / rec.recent.length;
    if (!worst || acc < worst.acc) worst = { sk, acc };
  }
  return worst && worst.acc < 0.9 ? { sk: worst.sk, why: 'weak' } : null;
}
