// Course map: every unit, its pattern and its items — a reference to browse and a way to skip what you know.
// Among the units, a marker for each checkpoint (one every 10 units: js/checkpoint.js), open once that many
// units are met; at the end, the course-end screen (what the whole course lets you do, where to go next).
// Above it, the reference (js/views/reference.js, B17): a search over what was met, and the Phrasebook and
// Grammar views beside the units. In an open unit, "Learn this unit next" (DF-4, js/kit.js learnNext): the unit
// and the units it builds on move to the front of the learner's order, said in one line before and after, and put
// back with one tap; the list then names the unit that comes next at its top.

import { h, icon, tl, rich, meaning, playBtn, refresh, toast, go } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { markKnown, storyUnlocked, placementRows, unitOrder } from '../engine.js';
import { nextPlan, learnNext, undoNext, pickOf, activePick, unitNumbers, unitMet, nextPicks, NEXT_MAX } from '../kit.js';
import { itemStrength } from './progress.js';
import { readingLink } from './reading.js';
import { referenceView } from './reference.js';
import * as CP from '../checkpoint.js';

// The unit the sessions are teaching now: the first one with an item not met yet in the learner's teaching
// order (engine unitOrder: a goal's track first, IP-3), which is where the engine takes its next new items
// from. The map still lists the units in the course's order.
export const currentUnit = (course, cs) => unitOrder(course, cs).find((u) => u.items.some((i) => !cs.intro[i.id])) || null;
// The unit to keep open when the map is drawn again after "Learn this unit next" or its undo (not brought to the
// top as a unit asked for in the address is: the screen stays where it was).
let reopen = null;

// unit: the unit to open (and bring into view); tab, q, topic: the reference's view, search and topic.
export function courseView({ unit: focus, tab = 'units', q = '', topic = '' } = {}) {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const current = currentUnit(course, cs);
  const open = course.unitById[focus] || course.unitById[reopen] || current;
  reopen = null;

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

  // ── "Learn this unit next" ──
  // (the map drawn again where it was, the unit still open; the focus on the control that takes the step back,
  // brought into view if the line at the top pushed it down)
  const redraw = (unit, sel) => {
    reopen = unit.id;
    try { history.replaceState(history.state, '', '#/course'); } catch { /* a sandboxed frame */ }
    refresh();
    document.querySelector(`[data-unit="${unit.id}"] ${sel}`)?.focus();
  };
  function moveUp(unit) {
    // (past NEXT_MAX picks the oldest may go while its unit is still to learn: it goes back to its place, said here)
    const waiting = nextPicks(course, cs).filter((p) => !unitMet(course, cs, p.u)).map((p) => p.u);
    if (!learnNext(course, cs, unit.id)) return;
    save();
    const kept = new Set(nextPicks(course, cs).map((p) => p.u));
    const back = waiting.find((u) => u !== unit.id && !kept.has(u));
    toast(back ? t('nxDoneBack', { n: unit.index + 1, m: course.unitById[back].index + 1, max: NEXT_MAX }) : t('nxDone', { n: unit.index + 1 }));
    redraw(unit, '.nx-undo');
  }
  function putBack(unit, pick) {
    if (!undoNext(course, cs, pick)) return;
    save();
    toast(t('nxUndone', { n: unit.index + 1 }));
    redraw(unit, '.nx-btn');
  }
  // The units still to learn of those moved with it, as the map numbers them: "3-5, 9".
  const said = (key, ids, vars = {}) => t(key + (ids.length > 1 ? 'N' : ids.length ? '1' : '0'), { n: ids.length, list: unitNumbers(course, ids), ...vars });
  // An open unit's line: the action and what it will do, or that it was moved and the way back. Worked out when the
  // unit is opened (it reads the unit's words against what the learner knows: a few milliseconds a unit).
  const nextRow = (unit) => {
    const box = h('div.nx', { 'data-nx': unit.id });
    const fill = () => {
      if (box.dataset.done) return;
      box.dataset.done = '1';
      const id = 'nx-' + unit.id;
      const pick = pickOf(course, cs, unit.id);
      if (pick) {
        const needs = pick.units.filter((u) => u !== unit.id && !unitMet(course, cs, u));
        box.append(h('p.sub.nx-line', { id }, said('nxMoved', needs)),
          h('button.btn.link.small.nx-undo', { type: 'button', 'aria-describedby': id, onclick: () => putBack(unit, pick) }, t('nxUndo')));
        return;
      }
      const plan = nextPlan(course, cs, unit.id);
      if (!plan) return;
      if (plan.already) {
        if (unit !== current) box.append(h('p.sub.nx-line', t('nxAlready')));
        return;
      }
      box.append(h('button.btn.ghost.small.nx-btn', { type: 'button', 'aria-describedby': id, onclick: () => moveUp(unit) }, t('nxLearn')),
        h('p.sub.nx-line', { id }, said('nxWhy', plan.needs)));
    };
    return { box, fill };
  };
  // The top of the list: the unit asked for, while it is still to learn, and what came with it.
  const nextHead = () => {
    const a = activePick(course, cs);
    if (!a) return null;
    return h('div.callout.accent.nx-head',
      icon('target'),
      h('div#nx-head-t.nx-head-t', h('b', t('nxHead', { n: a.unit.index + 1, title: a.unit.title[ui] })), h('div.sub', said('nxHeadSub', a.needs))),
      h('button.btn.link.small.nx-head-undo', { type: 'button', 'aria-describedby': 'nx-head-t', onclick: () => putBack(a.unit, a.pick) }, t('nxUndo')));
  };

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
    course.script ? null : nextHead(),
    placementRows(course, cs).length
      ? h('button.btn.ghost', { type: 'button', onclick: () => go('placement') }, t('courseCheck')) : null,
    h('div.legend', h('span.dot'), t('stNew'), h('span.dot.learning'), t('stLearning'), h('span.dot.solid'), t('stSolid')),
    h('div.units', course.units.map((unit) => {
      const seen = unit.items.filter((i) => cs.intro[i.id]).length;
      const strength = unit.items.reduce((a, i) => a + itemStrength(cs, i), 0) / unit.items.length;
      const stage = seen === unit.items.length ? '.done' : unit === current ? '.current' : seen ? '.started' : '';
      const nx = course.script ? null : nextRow(unit);
      const moved = !!nx && !!pickOf(course, cs, unit.id);
      if (nx && unit === open) nx.fill();
      return h('details.unit' + stage, { open: unit === open, 'data-unit': unit.id, ontoggle: (e) => { if (nx && e.target.open) nx.fill(); } },
        h('summary',
          h('div.unit-n', unit.index + 1),
          h('div.unit-head',
            h('div.unit-title', unit.title[ui], moved ? h('span.nx-tag', t('nxTag')) : null),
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
          nx ? nx.box : null,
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
