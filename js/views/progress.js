// Progress: where you stand (an honest level line, never a level claimed), what you can do, how each skill is
// doing, where your time goes, what is in long-term memory, and how consistent the habit is (ROADMAP B13, B19).

import { h, icon, tl, playBtn, go } from '../ui.js';
import { SKILL_ICON } from './parts.js';
import { t } from '../i18n.js';
import { state, courseState, streak, retention } from '../store.js';
import { COURSES } from '../courses.js';
import { SKILLS, parseCid, cid, weakCards, withName, meaningWithName, promptOf } from '../engine.js';
import { DAY, dayKey, dayStart, addDays } from '../srs.js';
import { streakInfo } from '../motivation.js';
import { levelBox, weekStrip, badge, milestoneFromId, dayFormat } from './motiv.js';
import { soundsCard } from './sounds.js';
import { fluencyCard } from './fluency.js';
import { connectedMinutes, weekLine } from './listen.js';
import { levelCard, candoCard, endCard, hoursText } from './checkpoint.js';
import * as CP from '../checkpoint.js';

// The listening bar is accuracy on single taught sentences: its name says so (ROADMAP §2), beside the line
// of connected listening under it.
const skillName = (sk) => t(sk === 'listen' ? 'pListenTaught' : 'sk_' + sk);

const SOLID = 21; // days of stability after which an item counts as "in long-term memory"

export function itemStrength(cs, item) {
  const cards = ['comp', 'prod'].map((ty) => cs.cards[cid(item.id, ty)]).filter(Boolean);
  if (!cards.length) return 0;
  return cards.reduce((a, c) => a + Math.min(1, c.s / SOLID), 0) / cards.length;
}

// "Where your time goes", the last 7 days: connected listening (reading, in the literacy course), speaking in
// your own words, the rest of the app, and what was logged outside it — with the week set against a year and
// the benchmark of §2, so ten minutes a day is seen for what it is.
function timeCard(course, now) {
  const appMin = CP.appMs(state.days, course.id, { span: 7, now }) / 60000;
  const open = CP.kindMs(state.days, course.id, 'speak-open', { span: 7, now }) / 60000;
  const split = CP.timeSplit({ appMin, connected: connectedMinutes(course, { days: 7, now }), open, outside: CP.outsideMin(state.ext.outside, course.id, { span: 7, now }) });
  const max = Math.max(1, ...split.rows.map((r) => r.min));
  const label = (key) => t(key === 'connected' && course.script ? 'p2T_connectedRead' : 'p2T_' + key);
  // (the literacy course has no speaking of its own, nor real conversations to log in the language it teaches to read)
  const rows = split.rows.filter((r) => !(course.script && (r.key === 'open' || r.key === 'talk')) || r.min > 0);
  return h('section.card.p2-time',
    h('h2.ch', t('p2TimeTitle')),
    h('p.sub', t('p2TimeSub')),
    h('ul.p2-rows', rows.map((r) => h('li.p2-row',
      h('span.p2-k', label(r.key)),
      h('span.p2-bar', { 'aria-hidden': 'true' }, h('span', { style: `width:${Math.round((r.min / max) * 100)}%` })),
      h('span.p2-v', t('nMin', { n: Math.round(r.min) })))) ),
    h('p', t('p2Week', { t: hoursText(split.total), lang: course.name[state.ui], y: CP.yearHours(split.total) })),
    h('p.hint', t(course.script ? 'p2BenchScript' : 'p2Bench')),
    h('a.btn.link.small', { href: '#/kit?at=outside' }, t('p2LogOutside')));
}

export function progressView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const me = state.ext?.me || {};

  const met = course.items.filter((i) => cs.intro[i.id]);
  const solid = met.filter((i) => itemStrength(cs, i) >= 1).length;
  const ret = retention(course.id, 30, now);
  // Time with the language: the app's own, plus what was logged outside it (B19).
  const appMin = CP.appMs(state.days, course.id) / 60000;
  const out = CP.outsideMin(state.ext.outside, course.id);
  const outMin = out['talk-real'] + out['listen-extra'];
  const totalMin = Math.round(appMin + outMin);

  const stat = (v, k, sub) => h('div.stat', h('div.stat-v', v), h('div.stat-k', k), sub ? h('div.sub', sub) : null);
  const stats = h('div.stats',
    stat(met.length, t('pMet'), t('ofN', { n: course.items.length })),
    stat(solid, t('pSolid'), t('pSolidSub')),
    stat(ret == null ? '–' : Math.round(ret * 100) + '%', t('pRetention'), t('pRetentionSub')),
    // (hours to one decimal: "1 h 36 min" does not fit a tile in large type, least of all in Hebrew)
    stat(totalMin >= 60 ? (Math.round(totalMin / 6) / 10).toLocaleString(ui) : totalMin, totalMin >= 60 ? t('p2Total') : t('p2TotalMin'),
      outMin ? t('p2TotalSub', { app: hoursText(appMin), out: hoursText(outMin) }) : t('pStreak', { n: streak(now) })));

  // A reading-and-spelling course has no listening or speaking exercises: no empty bars for them.
  // The listening bar is accuracy on single taught sentences; under it, the minutes of connected listening
  // this week (stories and texts heard; read, in the literacy course, under its reading bar), a link to the
  // screen where they are heard (read, in the literacy course: #/reading).
  const connected = course.script ? 'read' : 'listen';
  const week = connectedMinutes(course, { days: 7, now });
  const skills = h('section.card', h('h2.ch', t('pSkills')), SKILLS.filter((sk) => !course.script || sk === 'read' || sk === 'write').map((sk) => {
    const rec = cs.sk[sk];
    const acc = rec && rec.recent.length ? rec.recent.reduce((a, b) => a + b, 0) / rec.recent.length : null;
    return [h('div.meter',
      h('div.meter-k', icon(SKILL_ICON[sk], 18), skillName(sk)),
      h('div.meter-bar', h('div', { style: `width:${acc == null ? 0 : Math.round(acc * 100)}%` })),
      h('div.meter-v', acc == null ? '–' : Math.round(acc * 100) + '%'),
      h('div.sub', rec ? t('nAttempts', { n: rec.n }) : t('notYetPractised'))),
    sk === connected ? h('a.meter-note', { href: course.script ? '#/reading' : '#/listen' }, icon(course.script ? 'eye' : 'ear', 16),
      h('span', weekLine(course, week)), icon('chev', 14)) : null];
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
  const forecast = h('section.card', h('h2.ch', t('pForecast')), h('div.bars', counts.map((n, i) =>
    h('div.bar-col', h('div.bar-n', n || ''), h('div.bar-v', { style: `height:${Math.round((n / max) * 100)}%` }),
      h('div.bar-k', i === 0 ? t('today') : fmt.format(new Date(start + i * DAY + DAY / 2)))))));

  // Weak spots by the rule the drill behind the button and Home's tile use (js/engine.js isWeak: missed in the
  // last 30 days, or forgotten twice or more), so the card lists only what that drill will ask.
  const weakItems = [...new Set(weakCards(course, cs, now).map((w) => w.item))].slice(0, 6);
  // "My mistakes" (#/mistakes, B16): the last wrong answers next to the right ones, once there are any.
  const misses = Object.keys(cs.miss || {}).length;
  const mistakes = misses ? h('a.btn.ghost.p2-mistakes', { href: '#/mistakes' }, icon('pen', 18), h('span', t('p2Mistakes'))) : null;
  const weakCard = weakItems.length || misses ? h('section.card', h('h2.ch', t('drill_weak')),
    // (the sentence and its meaning with the learner's own name and gender, as the session shows them: DF-m5)
    weakItems.length ? h('ul.items', weakItems.map((it) => h('li', playBtn(it, course), h('div', tl(withName(it.st || it.t, course, me, it), course, 'b'),
      h('div.sub', meaningWithName(promptOf(it, ui, me), ui, me, it)))))) : null,
    weakItems.length ? h('button.btn.ghost', { type: 'button', onclick: () => go('session?mode=weak') }, t('practiseWeak')) : null,
    mistakes, mistakes ? h('p.hint', t('p2MistakesSub')) : null) : null;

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
  const outlook = h('section.card',
    h('h2.ch', t('pOutlook')),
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
  const motiv = h('section.card',
    h('h2.ch', t('weekTitle')), weekStrip(now),
    h('div.stats',
      h('div.stat.gold', h('div.stat-v', info.best), h('div.stat-k', t('bestStreak'))),
      h('div.stat', h('div.stat-v', info.total), h('div.stat-k', t('totalDays')))),
    h('p.hint', t('restNote')),
    h('h2.ch', t('milestonesTitle')),
    reached.length ? h('div.badges', reached.map((m) => badge(m))) : h('p.hint', t('noMilestones')),
    levelBox(cs.xp || 0),
    h('p.hint', t('pointsHint')));

  return h('div.page',
    h('header.top', h('h1', t('navProgress')), h('div.sub', course.name[ui])),
    // What you know and where you stand first, then what to work on and where the time goes, then the habit.
    stats, levelCard(course, cs, now), endCard(course, cs), candoCard(course, cs),
    // (the fluency trend: quick-fire starts and retelling speed by week, once there is a week to show — js/views/fluency.js)
    skills, timeCard(course, now), soundsCard(course, cs), fluencyCard(course, cs, now), weakCard, forecast, outlook, motiv);
}
