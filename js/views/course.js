// Course map: every unit, its pattern and its items — a reference to browse and a way to skip what you know.
// Among the units, a marker for each checkpoint (one every 10 units: js/checkpoint.js), open once that many
// units are met; at the end, the course-end screen (what the whole course lets you do, where to go next).
// Above it, the reference (js/views/reference.js, B17): a search over what was met, and the Phrasebook and
// Grammar views beside the units.

import { h, icon, tl, rich, meaning, playBtn, refresh, toast, go } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { markKnown, storyUnlocked, placementRows, unitOrder } from '../engine.js';
import { itemStrength } from './progress.js';
import { readingLink } from './reading.js';
import { referenceView } from './reference.js';
import * as CP from '../checkpoint.js';

// The unit the sessions are teaching now: the first one with an item not met yet in the learner's teaching
// order (engine unitOrder: a goal's track first, IP-3), which is where the engine takes its next new items
// from. The map still lists the units in the course's order.
export const currentUnit = (course, cs) => unitOrder(course, cs).find((u) => u.items.some((i) => !cs.intro[i.id])) || null;

// unit: the unit to open (and bring into view); tab, q, topic: the reference's view, search and topic.
export function courseView({ unit: focus, tab = 'units', q = '', topic = '' } = {}) {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const current = currentUnit(course, cs);
  const open = course.unitById[focus] || current;

  function skipUnit(unit) {
    if (!confirm(t('skipConfirm', { title: unit.title[ui] }))) return;
    markKnown(course, cs, unit.items);
    cs.units[unit.id] ||= Date.now();
    save();
    toast(t('skipped'));
    // Stay with the course: show the unit that is now current, not the top of the page.
    const next = currentUnit(course, cs);
    location.replace('#/course' + (next ? '?unit=' + next.id : ''));
  }

  // A checkpoint's place in the map: after its tenth unit. Open (a link to it) once the learner has met that
  // many units, in whatever order (js/checkpoint.js reached); before that, what it waits for.
  const metUnits = CP.unitsMetIn(course, cs).length;
  const fmtDate = (ts) => new Date(ts).toLocaleDateString(ui, { day: 'numeric', month: 'short' });
  const marker = (n) => {
    const need = n * CP.EVERY;
    const last = CP.runsOf(cs, n).reduce((a, r) => Math.max(a, r?.ts || 0), 0);
    const title = h('b', t('cpMarker', { n }));
    if (CP.reached(course, cs) < n) {
      return h('div.cp-marker.locked', { 'data-checkpoint': n },
        h('span.cp-marker-ico', icon('lock', 18)),
        h('span.cp-marker-t', title, h('span.sub', t('cpMarkerLocked', { u: need, m: metUnits }))));
    }
    return h('a.cp-marker.open' + (last ? '.taken' : ''), { href: '#/checkpoint?n=' + n, 'data-checkpoint': n },
      h('span.cp-marker-ico', icon(last ? 'check' : 'target', 18)),
      h('span.cp-marker-t', title, h('span.sub', last ? t('cpMarkerDone', { date: fmtDate(last) }) : t('cpMarkerOpen', { u: need }))),
      icon('chev', 16));
  };
  const stage = CP.endStage(course, cs);
  const endLink = h('a.cp-marker.cp-marker-end', { href: '#/course-end' },
    h('span.cp-marker-ico', icon('award', 18)),
    h('span.cp-marker-t', h('b', t(stage === 'done' ? 'ceDoneTitle' : 'ceTitle')), h('span.sub', t('ceMarkerSub'))),
    icon('chev', 16));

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
    }).flatMap((row, i) => ((i + 1) % CP.EVERY === 0 && (i + 1) / CP.EVERY <= CP.checkpointCount(course) ? [row, marker((i + 1) / CP.EVERY)] : [row])),
    endLink),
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
