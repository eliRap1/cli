// First run (and "add a language"): interface language → target language → what you can already do → daily time.

import { h, mark, go, refresh, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, keepData } from '../store.js';
import { profileEditor, coursePicker, segmented } from './parts.js';
import { COURSES } from '../courses.js';
import { placementList } from './placement.js';
import { applyPlacement } from '../engine.js';

export function onboardingView({ add = false } = {}) {
  const root = h('div.onboard');
  let course = null;
  let profile = null;
  let profileFor = null; // keeps edits when stepping back and forth
  let known = []; // units the learner marked as already known in the placement check
  let answers = new Map(); // every answer in the placement check, "not yet" included
  let knownFor = null;
  let checker = null;
  // Each step is its own history entry, so the phone's Back gesture goes one step back instead of
  // leaving the app half set up.
  const STEPS = {};
  let current = '', depth = 0;
  const enter = (name, fn) => (...args) => {
    if (current && current !== name) history.pushState({ ob: name, depth: ++depth }, '');
    else history.replaceState({ ob: name, depth }, '');
    current = name;
    return fn(...args);
  };
  const onPop = (e) => {
    const name = e.state && e.state.ob;
    if (!name || !STEPS[name]) return;
    checker?.stop();
    current = name;
    depth = e.state.depth || 0;
    STEPS[name]();
  };
  window.addEventListener('popstate', onPop);
  root._cleanup = () => { window.removeEventListener('popstate', onPop); checker?.stop(); };
  const backBtn = (fn) => h('button.btn.link.back', { type: 'button', onclick: fn }, t('back'));

  // A step's main button (its last child) sits in a sticky footer, with an optional line above it.
  const page = (...kids) => {
    const last = kids[kids.length - 1];
    if (last instanceof Element && last.matches('.btn.primary')) kids[kids.length - 1] = h('div.ob-foot', last.__above || null, last);
    root.replaceChildren(h('div.onboard-inner', kids));
  };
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
        h('p.lead', 'App language · שפת הממשק'),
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
      return page(h('h1', t('allAdded')), h('button.btn.primary', { type: 'button', onclick: () => leave('') }, t('back')));
    }
    page(
      h('div.ob-bar', steps(0), add ? h('button.btn.link.back', { type: 'button', onclick: () => leave('') }, t('cancel')) : null),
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
      next(t('continue'), () => (hasPlacement() ? stepPlacement : add ? finish : stepMinutes)()));
  }

  // A literacy course always checks what the learner can read; any other course checks only when the
  // learner says they already know some of the language. Someone starting from zero is not asked.
  const hasPlacement = () => !!course.placement || Object.values(profile).some((v) => v > 0);

  // Row by row instead of all-or-nothing: what is marked is skipped, the rest is taught.
  function stepPlacement() {
    if (knownFor !== course.id) { known = []; answers = new Map(); knownFor = course.id; }
    const full = COURSES[course.id];
    const cs = state.courses[course.id] || { intro: {} };
    checker = placementList({ course: full, cs, answers, onChange: (units) => { known = units; } });
    const leave = (fn) => () => { checker.stop(); fn(); };
    page(
      h('div.ob-bar', steps(1), backBtn(leave(stepProfile))),
      h('h1', t(full.script ? 'plTitleRead' : 'plTitleKnow')),
      h('p.lead', t(full.script ? 'plLeadRead' : 'plLeadKnow')),
      checker.node,
      Object.assign(next(t('continue'), leave(add ? finish : stepMinutes)), { __above: checker.short }));
  }

  function stepMinutes() {
    // The four buttons are named by the question above them.
    const minutes = segmented([5, 10, 15, 20].map((m) => [m, t('nMin', { n: m })]), state.settings.minutes, (v) => { state.settings.minutes = v; }, '.wide');
    minutes.setAttribute('aria-labelledby', 'ob-minutes');
    page(
      h('div.ob-bar', steps(2), backBtn(() => (hasPlacement() ? stepPlacement : stepProfile)())),
      h('h1#ob-minutes', t('obMinutes')),
      h('p.lead', t('obMinutesSub')),
      minutes,
      h('p.hint', t('obMinutesHint')),
      next(t('obStart'), finish));
  }

  function finish() {
    const cs = courseState(course.id, course.defaultProfile);
    cs.profile = { ...profile };
    if (hasPlacement() && known.length) applyPlacement(COURSES[course.id], cs, known);
    state.course = course.id;
    state.onboarded = true;
    save();
    keepData();
    // The setup steps leave history entries behind; step back over them first, so that Back from Home
    // leaves the app rather than walking through an empty setup.
    window.removeEventListener('popstate', onPop);
    const done = () => { if (location.hash === '#/' || location.hash === '') refresh(); else go(''); };
    if (depth > 0) {
      window.addEventListener('popstate', done, { once: true });
      history.go(-depth);
    } else done();
  }

  // Register the steps under names, wrapped so that showing one records it in history.
  for (const [name, fn] of Object.entries({ stepUi, stepCourse, stepProfile, stepPlacement, stepMinutes })) STEPS[name] = fn;
  stepUi = enter('stepUi', STEPS.stepUi);
  stepCourse = enter('stepCourse', STEPS.stepCourse);
  stepProfile = enter('stepProfile', STEPS.stepProfile);
  stepPlacement = enter('stepPlacement', STEPS.stepPlacement);
  stepMinutes = enter('stepMinutes', STEPS.stepMinutes);
  if (add) stepCourse();
  else stepUi();
  return root;
}
