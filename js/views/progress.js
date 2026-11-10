// Progress: what is in long-term memory, how each skill is doing, and how consistent the habit is.

import { h, icon, tl, meaning, playBtn, go } from '../ui.js';
import { SKILL_ICON } from './parts.js';
import { t } from '../i18n.js';
import { state, courseState, streak, retention } from '../store.js';
import { COURSES } from '../courses.js';
import { SKILLS, parseCid, cid } from '../engine.js';
import { DAY, dayKey, dayStart, addDays } from '../srs.js';
import { streakInfo } from '../motivation.js';
import { levelBox, weekStrip, badge, milestoneFromId, dayFormat } from './motiv.js';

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
    stat(hours ? `${hours}:${String(mins).padStart(2, '0')}` : mins, hours ? t('pHours') : t('pMinutes'), t('pStreak', { n: streak(now) })));

  const skills = h('div.card', h('h3', t('pSkills')), SKILLS.map((sk) => {
    const rec = cs.sk[sk];
    const acc = rec && rec.recent.length ? rec.recent.reduce((a, b) => a + b, 0) / rec.recent.length : null;
    return h('div.meter',
      h('div.meter-k', icon(SKILL_ICON[sk], 18), t('sk_' + sk)),
      h('div.meter-bar', h('div', { style: `width:${acc == null ? 0 : Math.round(acc * 100)}%` })),
      h('div.meter-v', acc == null ? '–' : Math.round(acc * 100) + '%'),
      h('div.sub', rec ? t('nAttempts', { n: rec.n }) : t('notYetPractised')));
  }), h('p.hint', t('pSkillsHint')));

  // Last 12 weeks, one square per day.
  const goal = state.settings.minutes * 60000;
  const cells = [];
  for (let i = 83; i >= 0; i--) {
    const ts = addDays(now, -i), d = state.days[dayKey(ts)];
    const ms = d ? d.ms : 0;
    const lvl = !ms ? 0 : ms < goal * 0.5 ? 1 : ms < goal ? 2 : 3;
    cells.push(h('div.cell.l' + lvl, { title: `${dayKey(ts)} · ${Math.round(ms / 60000)}′` }));
  }
  const heat = h('div.card', h('h3', t('pActivity')), h('div.heat', { dir: 'ltr' }, cells),
    h('div.legend', t('less'), h('div.cell.l0'), h('div.cell.l1'), h('div.cell.l2'), h('div.cell.l3'), t('more')));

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

  const units = h('div.card', h('h3', t('pUnits')), course.units.map((u) => {
    const seen = u.items.filter((i) => cs.intro[i.id]).length;
    const strength = u.items.reduce((a, i) => a + itemStrength(cs, i), 0) / u.items.length;
    return h('button.meter.unit', { type: 'button', onclick: () => go('course?unit=' + u.id) },
      h('div.meter-k', `${u.index + 1}. ${u.title[ui]}`),
      h('div.meter-bar', h('div.seen', { style: `width:${(seen / u.items.length) * 100}%` }), h('div', { style: `width:${strength * 100}%` })),
      h('div.meter-v', `${seen}/${u.items.length}`));
  }), h('p.hint', t('pUnitsHint')));

  const weak = Object.entries(cs.cards)
    .filter(([id, c]) => c.lapses > 0 && course.byId[parseCid(id).itemId])
    .sort((a, b) => b[1].lapses - a[1].lapses);
  const weakItems = [...new Set(weak.map(([id]) => course.byId[parseCid(id).itemId]))].slice(0, 6);
  const weakCard = weakItems.length ? h('div.card', h('h3', t('pWeak')),
    h('ul.items', weakItems.map((it) => h('li', playBtn(it, course), h('div', tl(it.st || it.t, course, 'b'), h('div.sub', meaning(it)))))),
    h('button.btn.ghost', { type: 'button', onclick: () => go('session?mode=weak') }, t('drill_weak'))) : null;

  // What the learner's own pace means for the rest of the course.
  let recentNew = 0, activeDays = 0;
  for (let i = 0; i < 14; i++) {
    const d = state.days[dayKey(addDays(now, -i))];
    if (d && d.newBy && d.newBy[course.id] != null) { recentNew += d.newBy[course.id]; activeDays++; }
  }
  const left = course.items.length - met.length;
  const pace = activeDays >= 3 && recentNew > 0 ? recentNew / 14 : 0;
  const outlook = h('div.card',
    h('h3', t('pOutlook')),
    pace && left ? h('p', t('pPace', { n: (Math.round(pace * 10) / 10).toLocaleString(ui), weeks: Math.max(1, Math.ceil(left / pace / 7)) })) : null,
    h('p.hint', t('pHonest')));

  const info = streakInfo(state.days, now);
  const reached = Object.entries(state.milestones || {}).sort((a, b) => b[1] - a[1])
    .map(([id]) => milestoneFromId(id, course)).filter(Boolean).slice(0, 14);
  const motiv = h('div.card',
    levelBox(cs.xp || 0),
    h('p.hint', t('pointsHint')),
    h('h3', t('weekTitle')), weekStrip(now),
    h('div.stats',
      h('div.stat.gold', h('div.stat-v', info.best), h('div.stat-k', t('bestStreak'))),
      h('div.stat', h('div.stat-v', info.total), h('div.stat-k', t('totalDays')))),
    h('p.hint', t('restNote')),
    h('h3', t('milestonesTitle')),
    reached.length ? h('div.badges', reached.map((m) => badge(m))) : h('p.hint', t('noMilestones')));

  return h('div.page',
    h('header.top', h('h1', t('navProgress')), h('div.sub', course.name[ui])),
    motiv, stats, outlook, skills, heat, forecast, weakCard, units);
}
