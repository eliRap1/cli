// Home: today's goal, the one big button, and single-skill drills.

import { h, icon, go, refresh, ring } from '../ui.js';
import { t, TIPS } from '../i18n.js';
import { state, save, courseState, streak, todayMs } from '../store.js';
import { COURSES } from '../courses.js';
import { dueCards, parseCid } from '../engine.js';
import { hasVoice } from '../tts.js';
import { dayKey } from '../srs.js';

export function homeView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const due = dueCards(course, cs, now).length;
  const fresh = course.items.filter((i) => !cs.intro[i.id]).length;
  const goal = state.settings.minutes * 60000;
  const done = todayMs(now);
  const days = streak(now);

  const chips = h('div.chips',
    Object.keys(state.courses).filter((id) => COURSES[id]).map((id) => h('button.chip' + (id === course.id ? '.on' : ''), {
      type: 'button',
      onclick: () => { state.course = id; save(); refresh(); },
    }, COURSES[id].name[ui])),
    Object.keys(state.courses).length < Object.keys(COURSES).length
      ? h('button.chip.add', { type: 'button', 'aria-label': t('addLang'), onclick: () => go('add') }, icon('plus', 16)) : null);

  const label = done >= goal ? t('startExtra') : done > 30000 ? t('startContinue') : t('startSession', { n: state.settings.minutes });
  const hero = h('section.card.hero',
    h('div.hero-ring', ring(done / goal),
      h('div.ring-text', h('b', Math.floor(done / 60000)), h('span', t('ofMin', { n: state.settings.minutes })))),
    h('div.hero-side',
      h('div.streak' + (days ? '.on' : ''), icon('flame', 20), ' ', t(days === 0 ? 'streak0' : days === 1 ? 'streak1' : 'streakN', { n: days })),
      h('div.kv', h('b', due), ' ', t('dueNow')),
      h('div.kv', h('b', fresh), ' ', t('newLeft'))),
    h('button.btn.primary.wide', { type: 'button', onclick: () => go('session?mode=daily') }, label),
    done >= goal ? h('p.hint', t('goalMet')) : null);

  const count = (type, pred = (c) => c.reps > 0) =>
    Object.entries(cs.cards).filter(([id, c]) => course.byId[parseCid(id).itemId] && (!type || parseCid(id).type === type) && pred(c)).length;
  const drills = [
    ['listen', 'ear', count('comp')],
    ['read', 'eye', count('comp')],
    ['speak', 'mic', count('prod')],
    ['write', 'pen', count('prod')],
    ['weak', 'target', count(null, (c) => c.lapses > 0)],
  ];
  const drillGrid = h('div.drills', drills.map(([mode, ico, n]) =>
    h('button.drill', { type: 'button', disabled: !n, onclick: () => go('session?mode=' + mode) },
      icon(ico, 24), h('div.drill-k', t('drill_' + mode)), h('div.sub', n ? t('nItems', { n }) : t('drillEmpty')))));

  const tip = TIPS[Math.abs(dayKey(now).split('-').reduce((a, b) => a + Number(b), 0)) % TIPS.length];

  return h('div.page',
    h('header.top', h('div.logo.small', 'Daber'), chips),
    hero,
    hasVoice(course.lang) === false ? h('section.card.warn', t('noVoice', { lang: course.name[ui] })) : null,
    h('h3.section', t('trainOne')),
    drillGrid,
    h('section.card.tip', { onclick: () => go('method') },
      h('div.eyebrow', t('whyTitle')), h('p', tip[ui]), h('span.link', t('howWorks'))));
}
