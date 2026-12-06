// First run (and "add a language"): interface language → target language → what you can already do → daily time,
// with what the learner is learning for (B25: a trip puts the travel units first) and, behind a button, their
// name and how sentences talk to them (B9). Both optional: "Start learning" is the same one tap either way.

import { h, mark, go, refresh, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, keepData } from '../store.js';
import { profileEditor, coursePicker, segmented } from './parts.js';
import { COURSES, CATALOGUE, loadCourse } from '../courses.js';
import { placementList } from './placement.js';
import { applyPlacement } from '../engine.js';
import { setGoal, tracksOf, goalsFor } from '../kit.js';
import { goalPicker, planBlock, meQuick } from './me.js';

export function onboardingView({ add = false } = {}) {
  const root = h('div.onboard');
  let course = null;
  let profile = null;
  let profileFor = null; // keeps edits when stepping back and forth
  let known = []; // units the learner marked as already known in the placement check
  let answers = new Map(); // every answer in the placement check, "not yet" included
  let knownFor = null;
  let checker = null;
  let goal = { kind: null, date: '' }; // the answer to "What for?", saved with the course at the end
  let goalFor = null;
  let aboutOpen = false;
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
  // Each new step starts at its heading (MEAS-m2, PROD-m2): the keyboard and a screen reader are moved there,
  // as on every other screen, instead of staying on the button that was pressed and is now gone. Not on the
  // welcome, the first thing the app shows (its heading gets the focus as any first screen's does, js/app.js);
  // nor before the screen is on the page (the first step of "add a language": js/app.js does it then too).
  const page = (...kids) => {
    const last = kids[kids.length - 1];
    if (last instanceof Element && last.matches('.btn.primary')) kids[kids.length - 1] = h('div.ob-foot', last.__above || null, last);
    root.replaceChildren(h('div.onboard-inner', kids));
    const head = root.querySelector('h1');
    if (!head || root.classList.contains('welcome')) return;
    head.tabIndex = -1;
    if (root.isConnected) head.focus({ preventScroll: true });
  };
  // Where you are in the short setup: purely a visual cue.
  const steps = (i) => h('div.steps', { 'aria-hidden': 'true' },
    Array.from({ length: add ? 2 : 3 }, (_, k) => h('i' + (k === i ? '.on' : k < i ? '.past' : ''))));
  const next = (label, fn) => h('button.btn.primary', { type: 'button', onclick: fn }, label);

  function stepUi() {
    root.classList.add('welcome');
    // The app's name is the welcome's heading (an h1, as every screen has one), and under it what the app is
    // for, in both languages: the interface language is not chosen yet (PROD-m9).
    page(
      h('div.ob-brand',
        mark(64, true),
        h('h1.logo', 'Daber', h('span', ' · דבר')),
        h('div.ob-promise', { style: 'display: grid; justify-items: start; gap: 4px' },
          h('p', { lang: 'en', dir: 'ltr' }, 'Ten focused minutes a day to understand and speak.'),
          h('p', { lang: 'he', dir: 'rtl' }, 'עשר דקות ממוקדות ביום כדי להבין ולדבר.')),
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
    if (add && CATALOGUE.every((c) => state.courses[c.id])) {
      return page(h('h1', t('allAdded')), h('button.btn.primary', { type: 'button', onclick: () => leave('') }, t('back')));
    }
    page(
      h('div.ob-bar', steps(0), add ? h('button.btn.link.back', { type: 'button', onclick: () => leave('') }, t('cancel')) : null),
      h('h1', t('obWhich')),
      h('p.lead', t('obWhichSub')),
      coursePicker(pick, add ? Object.keys(state.courses) : []),
      loadNote);
  }
  // The picked course is loaded here (js/courses.js loadCourse: its files only, the first time); the next steps
  // need all of it (the profile it suggests, the placement check, its goals and tracks). A slow load says so
  // under the list; a failed one (offline) says why, and the list stays for another try.
  const loadNote = h('p.hint.ob-load', { role: 'status' });
  let picking = null;
  function pick(c, btn) {
    if (picking) return;
    picking = c.id;
    const list = btn?.closest('.picker');
    list?.setAttribute('aria-busy', 'true');
    const lang = c.name[state.ui];
    const slow = setTimeout(() => { loadNote.textContent = t('loadingCourse', { lang }); }, 200);
    const end = () => { clearTimeout(slow); picking = null; list?.removeAttribute('aria-busy'); };
    loadCourse(c.id).then((full) => {
      end();
      loadNote.textContent = '';
      // (unless the learner went elsewhere meanwhile)
      if (btn && !btn.isConnected) return;
      course = full;
      stepProfile();
    }, (err) => {
      end();
      // A new build took this page over (js/courses.js newBuild): the page again, on the new build, and the pick
      // goes on from there (below).
      if (err?.newBuild) {
        try { sessionStorage.setItem(PICKED, c.id); } catch { /* (the reload starts at the picker then) */ }
        location.reload();
        return;
      }
      loadNote.textContent = `${t('loadFailTitle', { lang })}. ${t('loadFailBody')}`;
    });
  }

  function stepProfile() {
    if (profileFor !== course.id) { profile = { ...course.defaultProfile }; profileFor = course.id; }
    const zero = Object.values(course.defaultProfile).every((v) => v === 0);
    const editor = h('div');
    const paint = () => editor.replaceChildren(profileEditor(profile));
    paint();
    const goOn = () => (hasPlacement() ? stepPlacement : add ? finish : stepMinutes)();
    // A course that starts from zero asks one thing: from zero (chosen already — one tap on Continue), or some
    // of it known. The four skills are asked only of someone who knows some: four rows of three buttons were the
    // first thing a beginner met, to leave untouched.
    if (zero) {
      const some = Object.values(profile).some((v) => v > 0);
      const detail = h('div.ob-detail', { hidden: !some }, editor, h('p.hint', t('obProfileHint')));
      const opt = (on, title, sub, fn) => h('button.pick.ob-opt' + (on ? '.on' : ''), { type: 'button', 'aria-pressed': String(on), onclick: fn },
        h('div.pick-native', title), h('div.sub', sub));
      const choice = h('div.picker.ob-level');
      const draw = (known) => {
        choice.replaceChildren(
          opt(!known, t('obFromZero'), t('obFromZeroSub'), () => { for (const k of Object.keys(profile)) profile[k] = 0; paint(); detail.hidden = true; draw(false); }),
          opt(known, t('obKnowSome'), t('obKnowSomeSub'), () => { detail.hidden = false; draw(true); detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));
      };
      draw(some);
      return page(
        h('div.ob-bar', steps(1), backBtn(stepCourse)),
        h('h1', t('obProfile', { lang: course.name[state.ui] })),
        choice, detail,
        next(t('continue'), goOn));
    }
    page(
      h('div.ob-bar', steps(1), backBtn(stepCourse)),
      h('h1', t('obProfile', { lang: course.name[state.ui] })),
      h('p.lead', t('obProfileSubPreset')),
      editor,
      h('p.hint', t('obProfileHint')),
      next(t('continue'), goOn));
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
    if (goalFor !== course.id) { goal = { kind: null, date: '' }; goalFor = course.id; }
    // The four buttons are named by the question above them.
    // What each daily time can do, one line each (ROADMAP §2), the chosen one marked: 5 keeps what you know,
    // 10 is steady progress, 15–20 noticeably faster. The buttons are described by the list.
    const MIN_LINE = { 5: 'obMin5', 10: 'obMin10', 15: 'obMin15', 20: 'obMin20' };
    const lines = h('ul.ob-mins', { id: 'ob-mins' }, [5, 10, 15, 20].map((m) => h('li', { 'data-min': m },
      h('b', t('nMin', { n: m })), ' ', t(MIN_LINE[m]))));
    const mark = (v) => lines.querySelectorAll('li').forEach((li) => li.classList.toggle('on', Number(li.dataset.min) === v));
    const minutes = segmented([5, 10, 15, 20].map((m) => [m, t('nMin', { n: m })]), state.settings.minutes, (v) => { state.settings.minutes = v; mark(v); paintEst(); }, '.wide');
    minutes.setAttribute('aria-labelledby', 'ob-minutes');
    minutes.setAttribute('aria-describedby', 'ob-mins');
    mark(state.settings.minutes);
    // With a trip date, how the daily time compares with it (the engine run forward on a course state like
    // the one about to be made: placement included).
    const est = h('div.ob-est');
    function paintEst() {
      est.querySelectorAll('.gl-est').forEach((b) => b._cleanup?.());
      est.replaceChildren();
      const full = COURSES[course.id];
      if (goal.kind !== 'travel' || !goal.date || !tracksOf(full).travel) return;
      const cs = { started: Date.now(), profile: { ...profile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
      if (hasPlacement() && known.length) applyPlacement(full, cs, known);
      setGoal(full, cs, 'travel', { date: goal.date });
      const block = planBlock(full, cs, { minutes: state.settings.minutes, keep: false, onUse: () => STEPS.stepMinutes() });
      if (block) est.append(block);
    }
    const picker = goalPicker(course, { kind: goal.kind, date: goal.date, compact: true, offer: goalsFor(course), onChange: (g) => { goal = g; paintEst(); } });
    paintEst();
    // About you: behind a button, so that the step stays short for whoever skips it.
    const about = h('div.ob-about', { hidden: !aboutOpen }, meQuick(course), h('p.hint', t('meOnbMore')));
    const aboutBtn = h('button.btn.link.small.ob-about-btn', {
      type: 'button', 'aria-expanded': String(aboutOpen),
      onclick: () => { aboutOpen = !aboutOpen; about.hidden = !aboutOpen; aboutBtn.setAttribute('aria-expanded', String(aboutOpen)); },
    }, t('meOnb'));
    page(
      h('div.ob-bar', steps(2), backBtn(() => (hasPlacement() ? stepPlacement : stepProfile)())),
      h('h1#ob-minutes', t('obMinutes')),
      h('p.lead', t('obMinutesSub')),
      minutes,
      lines,
      h('p.hint', t('obMinutesHint')),
      h('section.ob-goal', h('h2', t('glOnb')), picker, est),
      h('section.ob-me', aboutBtn, about),
      next(t('obStart'), finish));
  }

  function finish() {
    const cs = courseState(course.id, course.defaultProfile);
    cs.profile = { ...profile };
    if (hasPlacement() && known.length) applyPlacement(COURSES[course.id], cs, known);
    if (!add && goal.kind && goalFor === course.id) setGoal(COURSES[course.id], cs, goal.kind, { date: goal.date });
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
  // (a course picked just before the page was reloaded for a new build: picked again, the interface language kept)
  let again = null;
  try { again = CATALOGUE.find((c) => c.id === sessionStorage.getItem(PICKED)) || null; sessionStorage.removeItem(PICKED); } catch { /* none */ }
  if (again && (add ? state.courses[again.id] : !state.ui)) again = null;
  if (add) stepCourse();
  else if (again) pickUi(state.ui);
  else stepUi();
  if (again) pick(again, null);
  return root;
}
// (sessionStorage: a pick that reloaded the page, for the page that follows; this tab only)
const PICKED = 'daber.picked';
