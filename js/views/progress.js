// Progress: what is in long-term memory, how each skill is doing, and how consistent the habit is.

import { h, icon, tl, meaning, playBtn, go } from '../ui.js';
import { SKILL_ICON } from './parts.js';
import { t, STRINGS } from '../i18n.js';
import { state, courseState, streak, retention } from '../store.js';
import { COURSES } from '../courses.js';
import { SKILLS, parseCid, cid } from '../engine.js';
import { DAY, dayKey, dayStart, addDays } from '../srs.js';
import { streakInfo } from '../motivation.js';
import { levelBox, weekStrip, badge, milestoneFromId, dayFormat } from './motiv.js';
import { soundsCard } from './sounds.js';
import { connectedMinutes } from './listen.js';

// ROADMAP §2 asks for the listening bar to say what it measures ("Listening (taught sentences)") beside
// connected listening. The label's string belongs to js/strings/progress2.js; until it is there, the bar
// keeps its plain name and the connected-listening line below it makes the difference.
const TAUGHT = 'pListenTaught';
const skillName = (sk) => t(sk === 'listen' && STRINGS[TAUGHT] ? TAUGHT : 'sk_' + sk);

const SOLID = 21; // days of stability after which an item counts as "in long-term memory"

export function itemStrength(cs, item) {
  const cards = ['comp', 'prod'].map((ty) => cs.cards[cid(item.id, ty)]).filter(Boolean);
  if (!cards.length) return 0;
  return cards.reduce((a, c) => a + Math.min(1, c.s / SOLID), 0) / cards.length;
}

export function progressView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();

  const met = course.items.filter((i) => cs.intro[i.id]);
  const solid = met.filter((i) => itemStrength(cs, i) >= 1).length;
  const ret = retention(course.id, 30, now);
  const totalMs = Object.values(state.days).reduce((a, d) => a + (d.by?.[course.id] || 0), 0);
  const totalMin = Math.round(totalMs / 60000);
  const hours = Math.floor(totalMin / 60), mins = totalMin % 60;

  const stat = (v, k, sub) => h('div.stat', h('div.stat-v', v), h('div.stat-k', k), sub ? h('div.sub', sub) : null);
  const stats = h('div.stats',
    stat(met.length, t('pMet'), t('ofN', { n: course.items.length })),
    stat(solid, t('pSolid'), t('pSolidSub')),
    stat(ret == null ? '–' : Math.round(ret * 100) + '%', t('pRetention'), t('pRetentionSub')),
    stat(hours ? t('hoursMin', { h: hours, m: mins }) : mins, hours ? t('pTime') : t('pMinutes'), t('pStreak', { n: streak(now) })));

  // A reading-and-spelling course has no listening or speaking exercises: no empty bars for them.
  // The listening bar is accuracy on single taught sentences; under it, the minutes of connected listening
  // this week (stories and texts heard; read, in the literacy course, under its reading bar), a link to Listen.
  const connected = course.script ? 'read' : 'listen';
  const week = connectedMinutes(course, { days: 7, now });
  const skills = h('div.card', h('h3', t('pSkills')), SKILLS.filter((sk) => !course.script || sk === 'read' || sk === 'write').map((sk) => {
    const rec = cs.sk[sk];
    const acc = rec && rec.recent.length ? rec.recent.reduce((a, b) => a + b, 0) / rec.recent.length : null;
    return [h('div.meter',
      h('div.meter-k', icon(SKILL_ICON[sk], 18), skillName(sk)),
      h('div.meter-bar', h('div', { style: `width:${acc == null ? 0 : Math.round(acc * 100)}%` })),
      h('div.meter-v', acc == null ? '–' : Math.round(acc * 100) + '%'),
      h('div.sub', rec ? t('nAttempts', { n: rec.n }) : t('notYetPractised'))),
    sk === connected ? h('a.meter-note', { href: '#/listen' }, icon(course.script ? 'eye' : 'ear', 16),
      h('span', t(course.script ? 'lsWeekRead' : 'lsWeek', { n: week })), icon('chev', 14)) : null];
  }), h('p.hint', t('pSkillsHint')));


  // Reviews coming up in the next 7 days.
  const start = dayStart(now);
  const counts = Array.from({ length: 7 }, () => 0);
  for (const [id, c] of Object.entries(cs.cards)) {
    if (!course.byId[parseCid(id).itemId]) continue;
    const day = Math.max(0, Math.floor((c.due - start) / DAY));
    if (day < 7) counts[day]++;
  }
  const max = Math.max(1, ...counts);
  const fmt = dayFormat(ui);
  const forecast = h('div.card', h('h3', t('pForecast')), h('div.bars', counts.map((n, i) =>
    h('div.bar-col', h('div.bar-n', n || ''), h('div.bar-v', { style: `height:${Math.round((n / max) * 100)}%` }),
      h('div.bar-k', i === 0 ? t('today') : fmt.format(new Date(start + i * DAY + DAY / 2)))))));


  const weak = Object.entries(cs.cards)
    .filter(([id, c]) => c.lapses > 0 && course.byId[parseCid(id).itemId])
    .sort((a, b) => b[1].lapses - a[1].lapses);
  const weakItems = [...new Set(weak.map(([id]) => course.byId[parseCid(id).itemId]))].slice(0, 6);
  const weakCard = weakItems.length ? h('div.card', h('h3', t('drill_weak')),
    h('ul.items', weakItems.map((it) => h('li', playBtn(it, course), h('div', tl(it.st || it.t, course, 'b'), h('div.sub', meaning(it)))))),
    h('button.btn.ghost', { type: 'button', onclick: () => go('session?mode=weak') }, t('practiseWeak'))) : null;

  // What the learner's own pace means for the rest of the course.
  // (the last week: the rate slows as reviews build up, and older weeks would overstate it)
  const span = Math.max(1, Math.min(7, Math.round((now - (cs.started || now)) / DAY) + 1));
  let recentNew = 0, activeDays = 0;
  for (let i = 0; i < span; i++) {
    const d = state.days[dayKey(addDays(now, -i))];
    if (d && d.newBy && d.newBy[course.id] != null) { recentNew += d.newBy[course.id]; activeDays++; }
  }
  const left = course.items.length - met.length;
  const pace = activeDays >= 3 && recentNew > 0 ? recentNew / span : 0;
  const outlook = h('div.card',
    h('h3', t('pOutlook')),
    span < 7 ? h('p', t('pTooEarly'))
      : pace && left ? h('p', t('pPace', { n: (Math.round(pace * 10) / 10).toLocaleString(ui), weeks: Math.max(1, Math.ceil(left / pace / 7)) })) : null,
    h('p.hint', t(course.script ? 'pHonestScript' : 'pHonest')));

  const info = streakInfo(state.days, now);
  // Of each kind of milestone only the highest reached: "100 met" already says "50 met".
  const top = new Map();
  for (const [id] of Object.entries(state.milestones || {})) {
    const m = milestoneFromId(id, course);
    if (!m) continue;
    const key = m.kind === 'unit' ? 'unit' : m.kind;
    if (!top.has(key) || top.get(key).n < m.n) top.set(key, m);
  }
  const reached = [...top.values()];
  const motiv = h('div.card',
    h('h3', t('weekTitle')), weekStrip(now),
    h('div.stats',
      h('div.stat.gold', h('div.stat-v', info.best), h('div.stat-k', t('bestStreak'))),
      h('div.stat', h('div.stat-v', info.total), h('div.stat-k', t('totalDays')))),
    h('p.hint', t('restNote')),
    h('h3', t('milestonesTitle')),
    reached.length ? h('div.badges', reached.map((m) => badge(m))) : h('p.hint', t('noMilestones')),
    levelBox(cs.xp || 0),
    h('p.hint', t('pointsHint')));

  return h('div.page',
    h('header.top', h('h1', t('navProgress')), h('div.sub', course.name[ui])),
    // What you know first, then what to work on, then the habit.
    stats, skills, soundsCard(course, cs), weakCard, forecast, outlook, motiv);
}
