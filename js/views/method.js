// "How this works": the learning principles behind the app, in plain words.

import { h, icon, go } from '../ui.js';
import { t, METHOD } from '../i18n.js';
import { state } from '../store.js';
import { COURSES } from '../courses.js';

export function methodView() {
  const ui = state.ui;
  return h('div.page',
    h('header.top', h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => (window.__daberNav ? history.back() : go('')) }, icon('back', 20)), h('h1', t('howWorks'))),
    h('p.lead', t('methodLead')),
    METHOD.map((m, i) => h('section.card.method',
      h('div.unit-n', i + 1),
      h('div', h('h3', m.title[ui]), h('p', m.body[ui])))),
    h('section.card.tip', h('div.eyebrow', t('beyondTitle')), h('p', t(COURSES[state.course]?.script ? 'beyondBodyScript' : 'beyondBody'))));
}
