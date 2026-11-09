// Pieces shared by onboarding and settings.

import { h } from '../ui.js';
import { t } from '../i18n.js';
import { state } from '../store.js';
import { SKILLS } from '../engine.js';
import { COURSE_LIST } from '../courses.js';

export function segmented(options, value, onPick) {
  const wrap = h('div.seg', { role: 'group' });
  const paint = (v) => [...wrap.children].forEach((b, i) => b.classList.toggle('on', options[i][0] === v));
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
    h('div.profile-k', t('sk_' + sk), h('div.sub', t('skd_' + sk))),
    segmented(levels, profile[sk], (v) => { profile[sk] = v; onChange?.(); }))));
}

export function coursePicker(onPick, exclude = []) {
  return h('div.picker', COURSE_LIST.filter((c) => !exclude.includes(c.id)).map((c) =>
    h('button.pick', { type: 'button', onclick: () => onPick(c) },
      h('div.pick-native', { lang: c.lang, dir: 'ltr' }, c.native),
      h('div.pick-name', c.name[state.ui]),
      h('div.sub', c.blurb[state.ui]),
      h('div.sub.count', t('courseSize', { units: c.units.length, items: c.items.length })))));
}
