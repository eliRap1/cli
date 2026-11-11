// Pieces shared between screens.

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
  return h('div.profile', SKILLS.map((sk) => {
    // The three buttons are named by their skill, so "Not yet / A bit / Well" is never heard without it.
    const seg = segmented(levels, profile[sk], (v) => { profile[sk] = v; onChange?.(); });
    seg.setAttribute('aria-labelledby', 'skill-' + sk);
    return h('div.profile-row',
      icon(SKILL_ICON[sk], 20),
      h('div.profile-k', h('span', { id: 'skill-' + sk }, t('sk_' + sk)), h('div.sub', t('skd_' + sk))),
      seg);
  }));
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
        h('div.sub.count', t('courseSize', { units: c.units.length, items: c.items.length }), c.units.length <= 10 ? ` · ${t('starter')}` : '')))));
}

// The keys a course needs under an answer box: accented letters, or for a new alphabet a whole on-screen
// keyboard (with a switch to the phone's own). onSwap(useSystem) redraws whatever holds the input.
export function keyRow(input, course, onSwap) {
  const act = (fn) => () => { if (input.disabled) return; fn(); input.dispatchEvent(new Event('input')); };
  // Touch and mouse use pointerdown (so the input keeps focus); keyboards, switches and screen readers
  // arrive as a click with no pointer behind it.
  const on = (fn) => ({
    onpointerdown: (e) => { e.preventDefault(); fn(); },
    onclick: (e) => { if (e.detail === 0) fn(); },
  });
  const put = (ch) => act(() => input.setRangeText(ch, input.selectionStart, input.selectionEnd, 'end'));
  const back = act(() => {
    const a = input.selectionStart, b = input.selectionEnd;
    if (a !== b) input.setRangeText('', a, b, 'end');
    else if (a > 0) input.setRangeText('', a - 1, a, 'end');
  });
  const key = (ch, cls = '') => h('button.key' + cls, { type: 'button', tabIndex: -1, 'aria-label': ch === ' ' ? t('keySpace') : null, ...on(put(ch)) }, ch === ' ' ? h('span.space-bar') : ch);
  const swap = (sys) => () => { if (!input.disabled) onSwap(sys); };
  if (course.script && course.keyboard && !state.settings.sysKb) {
    input.inputMode = 'none';
    return h('div.kbd', { lang: course.lang, dir: 'ltr' },
      course.keyboard.map((row) => h('div.kbd-row', [...row].map((ch) => key(ch)))),
      h('div.kbd-row',
        h('button.key.wide', { type: 'button', tabIndex: -1, 'aria-label': t('kbdSystem'), ...on(swap(true)) }, icon('kbd', 20)),
        key(','), key('?'), key(' ', '.space'), key('.'), key('!'), key('-'),
        h('button.key.wide', { type: 'button', tabIndex: -1, 'aria-label': t('keyBackspace'), ...on(back) }, icon('bksp', 22))));
  }
  input.removeAttribute('inputmode');
  if (!course.keys.length && !course.script) return null;
  return h('div.keys', { dir: 'ltr' },
    course.keys.map((ch) => key(ch)),
    course.script ? h('button.key', { type: 'button', tabIndex: -1, 'aria-label': t('kbdApp'), ...on(swap(false)) }, icon('kbd', 18)) : null);
}
