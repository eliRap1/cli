// App shell: routing, navigation bar, theme and language direction.

import { h, icon } from './ui.js';
import { t } from './i18n.js';
import { state, restoreDailySwitches } from './store.js';
import { COURSES } from './courses.js';
import { route, routes } from './registry.js';
import { homeView } from './views/home.js';
import { sessionView } from './views/session.js';
import { progressView } from './views/progress.js';
import { courseView } from './views/course.js';
import { tutorView } from './views/tutor.js';
import { settingsView } from './views/settings.js';
import { methodView } from './views/method.js';
import { onboardingView } from './views/onboarding.js';
import { storyView } from './views/story.js';
import { placementView } from './views/placement.js';
// Feature packages: each view module registers its own screens, steps and slots (js/registry.js).
import './views/listen.js';
import './views/talk.js';
import './views/scene.js';
import './views/sounds.js';
import './views/numbers.js';
import './views/kit.js';
import './views/me.js';
import './views/reading.js';
import './views/checkpoint.js';
import './views/walk.js';
import './views/fluency.js';
import './views/reference.js';
import './views/mistakes.js';

const ROUTES = {
  '': homeView,
  session: sessionView,
  progress: progressView,
  course: courseView,
  tutor: tutorView,
  settings: settingsView,
  method: methodView,
  story: storyView,
  placement: placementView,
  add: () => onboardingView({ add: true }),
};
// Full-screen routes: no tab bar.
const BARE = ['session', 'add', 'story'];
// The browser tab's title per screen (a screen reader announces it on every change of screen).
const TITLES = { '': 'navHome', course: 'navCourse', progress: 'navProgress', tutor: 'navTutor', settings: 'navSettings', method: 'howWorks', session: 'sessionTitle', story: 'storyTalk', placement: 'plTitleKnow', add: 'addLang' };
const NAV = [['', 'home', 'navHome'], ['course', 'book', 'navCourse'], ['progress', 'chart', 'navProgress'], ['tutor', 'chat', 'navTutor'], ['settings', 'gear', 'navSettings']];

// The tab bar, with any tab a package registered: in place of the one it replaces, otherwise before Settings.
function navItems() {
  const items = NAV.slice();
  for (const r of routes()) {
    if (!r.nav) continue;
    const tab = [r.path, r.nav.icon || 'info', r.nav.label || r.title || r.path];
    const k = items.findIndex(([p]) => p === r.nav.replaces);
    if (k >= 0) items[k] = tab;
    else items.splice(items.length - 1, 0, tab);
  }
  return items;
}

// The tab a screen belongs to: its own, or the one a package put in its place (the Tutor is opened from the
// Talk tab, which took the Tutor tab's place), so the bar still says where the learner is.
const tabOf = (path) => routes().find((r) => r.nav?.replaces === path)?.path ?? path;

const main = document.getElementById('app');
const nav = document.getElementById('nav');
let current = null;

// A redraw of the same screen (a language chip, a theme) replaces every element, the focused one too. The
// control is noted by what it is and says, so the keyboard and a screen reader stay on it in the new screen
// instead of falling back to <body> and the top of the page.
const focusSig = (el) => [el.tagName, el.type || '', el.id, el.getAttribute('aria-label') || '', (el.textContent || '').trim().slice(0, 80)].join('|');
function focusMark() {
  const el = document.activeElement;
  if (!el || el === main || !main.contains(el)) return null;
  const sig = focusSig(el);
  return { tag: el.tagName, sig, nth: [...main.querySelectorAll(el.tagName)].filter((e) => focusSig(e) === sig).indexOf(el) };
}
function focusHeading() {
  const head = main.querySelector('h1');
  if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
function refocus(mark) {
  const same = [...main.querySelectorAll(mark.tag)].filter((e) => focusSig(e) === mark.sig);
  const el = same[Math.min(mark.nth, same.length - 1)];
  if (el) {
    if (el.tabIndex < 0) el.tabIndex = -1; // a heading that had the focus
    el.focus({ preventScroll: true });
  }
  // Gone (a note that closed itself) or disabled now: the screen's heading.
  if (document.activeElement !== el) focusHeading();
}

function render(keepScroll = false) {
  const scroll = keepScroll === true ? window.scrollY : 0;
  const mark = keepScroll === true ? focusMark() : null;
  current?._cleanup?.();
  restoreDailySwitches();
  const ui = state.ui || 'en';
  document.documentElement.lang = ui;
  document.documentElement.dir = ui === 'he' ? 'rtl' : 'ltr';
  if (state.settings.theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = state.settings.theme;

  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const params = Object.fromEntries(new URLSearchParams(query));
  const ready = state.onboarded && COURSES[state.course];
  const extra = ROUTES[path] ? null : route(path);
  const known = !!(ROUTES[path] || extra);
  const view = ready ? (ROUTES[path] || extra?.view || homeView) : onboardingView;
  const bare = !ready || BARE.includes(path) || !!extra?.bare;

  current = view(params);
  main.replaceChildren(current);
  main.scrollTop = 0;
  window.scrollTo(0, scroll);
  // (a reading-and-spelling course reads texts and checks reading, rather than conversations and knowledge)
  const script = !!COURSES[state.course]?.script;
  const titleKey = !ready ? null : !known ? TITLES[''] : extra ? extra.title
    : script && path === 'story' ? 'storyText' : script && path === 'placement' ? 'plTitleRead' : TITLES[path];
  document.title = titleKey ? `${t(titleKey)} · Daber` : 'Daber';
  document.body.classList.toggle('bare', bare);
  nav.setAttribute('aria-label', t('navMain'));
  const here = known ? tabOf(path) : '';
  nav.replaceChildren(...(bare ? [] : navItems().map(([p, ico, key]) =>
    h('a' + (p === here ? '.on' : ''), { href: '#/' + p, 'aria-current': p === here ? 'page' : null }, icon(ico), h('span', t(key))))));
  // A new screen starts at its heading, so a screen reader reads it from the top and the keyboard is not
  // left on <body>. A session or story moves the focus itself, step by step; a refresh of the same screen
  // (keepScroll) puts it back on the control that had it.
  if (keepScroll === true) { if (mark) refocus(mark); } else if (!main.contains(document.activeElement)) focusHeading();
}

window.addEventListener('hashchange', () => { window.__daberNav = (window.__daberNav || 0) + 1; render(); });
// A refresh of the same screen (after skipping a unit, changing a setting) keeps the scroll position.
window.addEventListener('app:render', () => render(true));
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
