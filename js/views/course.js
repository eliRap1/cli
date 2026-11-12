// Course map: every unit, its pattern and its items — a reference to browse and a way to skip what you know.
// Above it, the reference (js/views/reference.js, B17): a search over what was met, and the Phrasebook and
// Grammar views beside the units.

import { h, icon, tl, rich, meaning, playBtn, refresh, toast, go } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { markKnown, storyUnlocked, placementRows } from '../engine.js';
import { itemStrength } from './progress.js';
import { readingLink } from './reading.js';
import { referenceView } from './reference.js';

// unit: the unit to open (and bring into view); tab, q, topic: the reference's view, search and topic.
export function courseView({ unit: focus, tab = 'units', q = '', topic = '' } = {}) {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const current = course.units.find((u) => u.items.some((i) => !cs.intro[i.id]));
  const open = course.unitById[focus] || current;

  function skipUnit(unit) {
    if (!confirm(t('skipConfirm', { title: unit.title[ui] }))) return;
    markKnown(course, cs, unit.items);
    cs.units[unit.id] ||= Date.now();
    save();
    toast(t('skipped'));
    // Stay with the course: show the unit that is now current, not the top of the page.
    const next = course.units.find((u) => u.items.some((i) => !cs.intro[i.id]));
    location.replace('#/course' + (next ? '?unit=' + next.id : ''));
  }

  // The map itself: the Units view of the reference.
  const map = () => [
    h('p.lead', t('courseLead')),
    placementRows(course, cs).length
      ? h('button.btn.ghost', { type: 'button', onclick: () => go('placement') }, t('courseCheck')) : null,
    h('div.legend', h('span.dot'), t('stNew'), h('span.dot.learning'), t('stLearning'), h('span.dot.solid'), t('stSolid')),
    h('div.units', course.units.map((unit) => {
      const seen = unit.items.filter((i) => cs.intro[i.id]).length;
      const strength = unit.items.reduce((a, i) => a + itemStrength(cs, i), 0) / unit.items.length;
      const stage = seen === unit.items.length ? '.done' : unit === current ? '.current' : seen ? '.started' : '';
      return h('details.unit' + stage, { open: unit === open, 'data-unit': unit.id },
        h('summary',
          h('div.unit-n', unit.index + 1),
          h('div.unit-head',
            h('div.unit-title', unit.title[ui]),
            h('div.meter-bar', h('div.seen', { style: `width:${(seen / unit.items.length) * 100}%` }), h('div', { style: `width:${strength * 100}%` }))),
          h('div.meter-v', `${seen}/${unit.items.length}`),
          icon('chev', 18)),
        h('div.unit-body',
          h('div.pattern', rich(unit.pattern[ui], course)),
          h('ul.items', unit.items.map((it) => {
          const s = cs.intro[it.id] ? itemStrength(cs, it) : -1;
          return h('li' + (s < 0 ? '.unseen' : ''),
            playBtn(it, course),
            h('div', tl(it.st || it.t, course, 'b'), h('div.sub', meaning(it))),
            h('span.dot' + (s >= 1 ? '.solid' : s >= 0 ? '.learning' : ''), { role: 'img', title: t(s >= 1 ? 'stSolid' : s >= 0 ? 'stLearning' : 'stNew'), 'aria-label': t(s >= 1 ? 'stSolid' : s >= 0 ? 'stLearning' : 'stNew') }));
          })),
          storyUnlocked(unit, cs)
            ? h('button.btn.ghost', { type: 'button', onclick: () => go('story?unit=' + unit.id) }, t(course.script ? 'storyOpenText' : 'storyOpen')) : null,
          seen < unit.items.length
            ? h('button.btn.link', { type: 'button', onclick: () => skipUnit(unit) }, t('skipUnit')) : null));
    })),
    h('p.hint', t(course.units.length <= 10 ? 'courseEndsStarter' : 'courseEnds')),
  ];

  // A unit asked for (?unit=…) is shown in the map, whatever the address said before.
  const asked = focus && course.unitById[focus];
  const page = h('div.page.rf-page',
    h('header.top', h('h1', course.name[ui]), h('div.sub', { lang: course.lang, dir: 'ltr' }, course.native),
      // Connected listening has no tab: its screen is one tap from here, where the conversations come from, and
      // from the Talk tab. In the literacy course the texts are read on the reading track instead (js/views/reading.js).
      course.script ? readingLink(course)
        : h('a.btn.ghost.small.course-listen', { href: '#/listen' }, icon('ear', 18), h('span', t('navListen')))),
    ...referenceView(course, cs, asked ? { map } : { tab, q, topic, map }));
  // Bring the unit asked for into view once the page is on screen.
  if (asked) {
    requestAnimationFrame(() => page.querySelector(`[data-unit="${focus}"]`)?.scrollIntoView({ block: 'start' }));
  }
  return page;
}
