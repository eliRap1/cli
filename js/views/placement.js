// "What can you already do?" — one row per unit, answered by the learner, instead of a single yes/no.
// A learner who reads four of the six alphabet groups skips those four and starts with the ones that
// are missing. Used in onboarding and from the course map.

import { h, icon, tl, meaning, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { placementRows, applyPlacement } from '../engine.js';
import { speak, stopSpeaking } from '../tts.js';
import { segmented } from './parts.js';

const PAGE = 6; // rows shown at a time; harder ones appear only when these were easy

// The list itself. onChange(units) is called with the units currently marked "yes";
// initial: units to show as already marked (when the learner steps back to this screen).
// answers: a Map (unit id → true / false) the caller keeps, so answers survive stepping back and forth.
export function placementList({ course, cs, onChange, initial = [], answers: kept = null }) {
  const ui = state.ui;
  const rows = placementRows(course, cs);
  const answers = kept || new Map(initial.map((u) => [u.id, true])); // unit id → true | false
  const last = rows.reduce((n, r, i) => (answers.has(r.unit.id) ? i + 1 : n), 0);
  let visible = Math.min(rows.length, Math.max(PAGE, Math.ceil(last / PAGE) * PAGE));
  let token = 0;
  const list = h('div.pl-list');
  const summary = h('div.pl-sum', { role: 'status' });
  // The same result in one line, for next to the button that applies it.
  const short = h('p.ob-sum', { 'aria-hidden': 'true' });

  const chosen = () => rows.filter((r) => answers.get(r.unit.id) === true).map((r) => r.unit);

  async function play(row) {
    const mine = ++token;
    stopSpeaking();
    for (const x of row.texts) {
      await speak(x.t, course.lang, { rate: state.settings.rate, voice: state.settings.voices[course.id] || '' });
      if (mine !== token) return;
    }
  }

  function paintSummary() {
    const yes = new Set(chosen().map((u) => u.id));
    const start = course.units.find((u) => !yes.has(u.id) && u.items.some((i) => !cs.intro[i.id]));
    // The unit title is isolated so its digits and punctuation keep their order inside Hebrew text.
    summary.replaceChildren(...[
      h('p', !yes.size ? t('plSumNone') : t(yes.size === 1 ? 'plSum1' : 'plSum', { k: yes.size })),
      yes.size && start ? h('p', t('plStart'), ' ', h('b', h('bdi', start.title[ui]))) : null,
      yes.size && !start ? h('p', t('plSumAll')) : null,
      yes.size ? h('p.hint', t('plSafety')) : null,
    ].filter(Boolean));
    short.replaceChildren(...(!yes.size ? [] : [t(yes.size === 1 ? 'plSum1' : 'plSum', { k: yes.size }),
      ...(start ? [' ', t('plStart'), ' ', h('b', h('bdi', start.title[ui]))] : [])]));
    onChange?.(chosen());
  }

  function rowNode(row) {
    const { unit } = row;
    const letters = unit.items.filter((i) => i.k === 'l').map((i) => i.t.split(' ')[0]).join(' ');
    const meanings = h('div.pl-meaning', { hidden: true },
      row.texts.filter((x) => x.item).map((x) => h('div', meaning(x.item))));
    const node = h('div.pl-row',
      h('div.pl-head',
        h('div.pl-words', row.texts.map((x) => tl(x.st || x.t, course))),
        state.settings.audio !== false
          ? h('button.icon-btn', { type: 'button', 'aria-label': t('plHear'), onclick: () => play(row) }, icon('play')) : null),
      h('div.sub', course.placement && letters ? t('plNew', { x: letters }) : `${unit.index + 1}. ${unit.title[ui]}`),
      meanings.childNodes.length ? h('button.btn.link.pl-show', {
        type: 'button', 'aria-expanded': 'false',
        onclick: (e) => { meanings.hidden = !meanings.hidden; e.currentTarget.setAttribute('aria-expanded', String(!meanings.hidden)); },
      }, t('plMeaning')) : null,
      meanings,
      segmented([[true, t('plYes')], [false, t('plNo')]], answers.get(unit.id), (v) => {
        answers.set(unit.id, v);
        node.classList.toggle('yes', v === true);
        node.classList.toggle('no', v === false);
        more();
        paintSummary();
      }, '.wide'));
    node.classList.toggle('yes', answers.get(unit.id) === true);
    node.classList.toggle('no', answers.get(unit.id) === false);
    return node;
  }

  // Harder rows appear only once nearly everything shown so far was easy.
  function more() {
    if (visible >= rows.length) return;
    const shown = rows.slice(0, visible);
    if (shown.filter((r) => answers.get(r.unit.id) === true).length < shown.length - 1) return;
    const from = visible;
    visible = Math.min(rows.length, visible + PAGE);
    list.append(h('div.pl-more', t('plFurther')), ...rows.slice(from, visible).map(rowNode));
  }

  list.append(...rows.slice(0, visible).map(rowNode));
  paintSummary();
  return {
    node: h('div.pl', state.settings.audio === false ? h('p.hint', t('plSoundOff')) : null, list, summary),
    chosen,
    short,
    count: rows.length,
    stop: () => { token++; stopSpeaking(); },
  };
}

// From the course map: the same check for whatever has not been started yet.
export function placementView() {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const list = placementList({ course, cs });
  const apply = () => {
    const units = list.chosen();
    list.stop();
    if (units.length) {
      applyPlacement(course, cs, units);
      save();
      toast(t('plDone', { n: units.length }));
    }
    leave('course');
  };
  const root = h('div.page.placement',
    h('header.top', h('h1', t(course.script ? 'plTitleRead' : 'plTitleKnow')), h('div.sub', course.name[state.ui])),
    list.count
      ? [h('p.lead', t(course.script ? 'plLeadRead' : 'plLeadKnow')), list.node,
        h('button.btn.primary', { type: 'button', onclick: apply }, t('plApply')),
        h('button.btn.link', { type: 'button', onclick: () => { list.stop(); leave('course'); } }, t('cancel'))]
      : [h('p.lead', t(course.placement ? 'plNothingScript' : 'plNothing')), h('button.btn.primary', { type: 'button', onclick: () => go('course') }, t('back'))]);
  root._cleanup = () => list.stop();
  return root;
}
