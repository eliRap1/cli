// Pieces shared by onboarding and settings.

import { h, icon } from '../ui.js';
import { t } from '../i18n.js';
import { state } from '../store.js';
import { SKILLS } from '../engine.js';
import { COURSE_LIST } from '../courses.js';

export const SKILL_ICON = { listen: 'ear', read: 'eye', speak: 'mic', write: 'pen' };

export function segmented(options, value, onPick, cls = '') {
  const wrap = h('div.seg' + cls, { role: 'group' });
  const paint = (v) => [...wrap.children].forEach((b, i) => {
    b.classList.toggle('on', options[i][0] === v);
    b.setAttribute('aria-pressed', options[i][0] === v);
  });
  options.forEach(([val, label]) => wrap.append(h('button', {
    type: 'button',
    onclick: () => { paint(val); onPick(val); },
  }, label)));
  paint(value);
  return wrap;
}

// "What can you already do?" — drives which exercises the app gives.
export function profileEditor(profile, onChange) {
  const levels = [[0, t('lvl0')], [1, t('lvl1')], [2, t('lvl2')]];
  return h('div.profile', SKILLS.map((sk) => h('div.profile-row',
    icon(SKILL_ICON[sk], 20),
    h('div.profile-k', t('sk_' + sk), h('div.sub', t('skd_' + sk))),
    segmented(levels, profile[sk], (v) => { profile[sk] = v; onChange?.(); }))));
}

// A letter that only this language has stands in for a flag.
const GLYPH = { es: 'ñ', de: 'ß', ru: 'я', fr: 'ç', it: 'è', pt: 'ã' };

export function coursePicker(onPick, exclude = []) {
  return h('div.picker', COURSE_LIST.filter((c) => !exclude.includes(c.id)).map((c) =>
    h('button.pick.course', { type: 'button', onclick: () => onPick(c) },
      h('div.pick-glyph', { lang: c.lang, 'aria-hidden': 'true' }, GLYPH[c.id] || c.native[0]),
      h('div.pick-head',
        h('div.pick-native', { lang: c.lang, dir: 'ltr' }, c.native),
        h('div.pick-name', c.name[state.ui])),
      icon('chev', 20),
      h('div.pick-body',
        h('div.sub', c.blurb[state.ui]),
        h('div.sub.count', t('courseSize', { units: c.units.length, items: c.items.length }))))));
}
