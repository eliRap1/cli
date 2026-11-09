// First run (and "add a language"): interface language → target language → what you can already do → daily time.

import { h, mark, tl, go, refresh } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { profileEditor, coursePicker, segmented } from './parts.js';
import { COURSES } from '../courses.js';
import { markKnown } from '../engine.js';

export function onboardingView({ add = false } = {}) {
  const root = h('div.onboard');
  let course = null;
  let profile = null;
  let profileFor = null; // keeps edits when stepping back and forth
  let canRead = false; // placement answer for courses that start with an alphabet
  const backBtn = (fn) => h('button.btn.link.back', { type: 'button', onclick: fn }, t('back'));

  const page = (...kids) => root.replaceChildren(h('div.onboard-inner', kids));
  // Where you are in the short setup: purely a visual cue.
  const steps = (i) => h('div.steps', { 'aria-hidden': 'true' },
    Array.from({ length: add ? 2 : 3 }, (_, k) => h('i' + (k === i ? '.on' : k < i ? '.past' : ''))));
  const next = (label, fn) => h('button.btn.primary', { type: 'button', onclick: fn }, label);

  function stepUi() {
    root.classList.add('welcome');
    page(
      h('div.ob-brand',
        mark(64, true),
        h('div.logo', 'Daber', h('span', ' · דבר')),
        h('div.ob-words', { 'aria-hidden': 'true' },
          [['es', 'Hola'], ['de', 'Hallo'], ['ru', 'Привет']].map(([lang, word]) => h('span.tl', { lang }, word)))),
      h('div.ob-sheet',
        h('p.lead', 'Choose your language · בחרו שפה'),
        h('div.picker',
          h('button.pick', { type: 'button', onclick: () => pickUi('en') }, h('div.pick-native', 'English')),
          h('button.pick', { type: 'button', onclick: () => pickUi('he') }, h('div.pick-native', { lang: 'he', dir: 'rtl' }, 'עברית')))));
  }
  function pickUi(ui) {
    state.ui = ui;
    save();
    document.documentElement.lang = ui;
    document.documentElement.dir = ui === 'he' ? 'rtl' : 'ltr';
    root.classList.remove('welcome');
    stepCourse();
  }

  function stepCourse() {
    if (add && Object.keys(COURSES).every((id) => state.courses[id])) {
      return page(h('h1', t('allAdded')), h('button.btn.primary', { type: 'button', onclick: () => go('') }, t('back')));
    }
    page(
      h('div.ob-bar', steps(0), add ? h('button.btn.link.back', { type: 'button', onclick: () => go('') }, t('cancel')) : null),
      h('h1', t('obWhich')),
      h('p.lead', t('obWhichSub')),
      coursePicker((c) => { course = c; stepProfile(); }, add ? Object.keys(state.courses) : []));
  }

  function stepProfile() {
    if (profileFor !== course.id) { profile = { ...course.defaultProfile }; profileFor = course.id; }
    const zero = Object.values(course.defaultProfile).every((v) => v === 0);
    const editor = h('div');
    const paint = () => editor.replaceChildren(profileEditor(profile));
    paint();
    page(
      h('div.ob-bar', steps(1), backBtn(stepCourse)),
      h('h1', t('obProfile', { lang: course.name[state.ui] })),
      h('p.lead', t(zero ? 'obProfileSub' : 'obProfileSubPreset')),
      editor,
      h('p.hint', t('obProfileHint')),
      next(t('continue'), course.placement ? stepPlacement : add ? finish : stepMinutes));
  }

  // One honest question instead of days of letter drills for someone who can already read.
  function stepPlacement() {
    const answer = (yes) => () => { canRead = yes; (add ? finish : stepMinutes)(); };
    page(
      h('div.ob-bar', steps(1), backBtn(stepProfile)),
      h('h1', t('obRead')),
      h('div.ob-read', course.placement.words.map((w) => tl(w, course))),
      h('p.lead', t('obReadSub')),
      h('button.btn.ghost', { type: 'button', onclick: answer(true) }, t('obReadYes')),
      next(t('obReadNo'), answer(false)));
  }

  function stepMinutes() {
    page(
      h('div.ob-bar', steps(2), backBtn(() => (course.placement ? stepPlacement : stepProfile)())),
      h('h1', t('obMinutes')),
      h('p.lead', t('obMinutesSub')),
      segmented([5, 10, 15, 20].map((m) => [m, t('nMin', { n: m })]), state.settings.minutes, (v) => { state.settings.minutes = v; }, '.wide'),
      h('p.hint', t('obMinutesHint')),
      next(t('obStart'), finish));
  }

  function finish() {
    const cs = courseState(course.id, course.defaultProfile);
    cs.profile = { ...profile };
    if (canRead && course.placement) {
      const full = COURSES[course.id];
      markKnown(full, cs, full.units.filter((u) => course.placement.skip.includes(u.id)).flatMap((u) => u.items));
    }
    state.course = course.id;
    state.onboarded = true;
    save();
    if (location.hash === '#/' || location.hash === '') refresh();
    else go('');
  }

  if (add) stepCourse();
  else stepUi();
  return root;
}
