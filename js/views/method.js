// "How this works": the learning principles behind the app, in plain words.

import { h, icon, go } from '../ui.js';
import { t, METHOD } from '../i18n.js';
import { state } from '../store.js';
import { COURSES } from '../courses.js';

// The version of a card for this course: the course's own (m.course[id], e.g. German's longer road to
// conversation), else the reading-and-spelling course's (m.script), else the card itself.
export function cardFor(m, course) {
  if (!course) return m;
  return m.course?.[course.id] || (course.script && m.script) || m;
}

export function methodView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  return h('div.page',
    h('header.top', h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => (window.__daberNav ? history.back() : go('')) }, icon('back', 20)), h('h1', t('howWorks'))),
    h('p.lead', t('methodLead')),
    // A reading-and-spelling course gets its own version of the cards about listening and speaking.
    METHOD.map((m) => cardFor(m, course)).map((m, i) => h('section.card.method',
      h('div.unit-n', i + 1),
      h('div', h('h2', m.title[ui]), h('p', m.body[ui])))),
    h('section.card.tip', h('div.eyebrow', t('beyondTitle')), h('p', t(COURSES[state.course]?.script ? 'beyondBodyScript' : 'beyondBody'))));
}
