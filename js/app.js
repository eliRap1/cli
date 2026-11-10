// App shell: routing, navigation bar, theme and language direction.

import { h, icon } from './ui.js';
import { t } from './i18n.js';
import { state, restoreDailySwitches } from './store.js';
import { COURSES } from './courses.js';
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
const NAV = [['', 'home', 'navHome'], ['course', 'book', 'navCourse'], ['progress', 'chart', 'navProgress'], ['tutor', 'chat', 'navTutor'], ['settings', 'gear', 'navSettings']];

const main = document.getElementById('app');
const nav = document.getElementById('nav');
let current = null;

function render(keepScroll = false) {
  const scroll = keepScroll === true ? window.scrollY : 0;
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
  const view = ready ? (ROUTES[path] || homeView) : onboardingView;
  const bare = !ready || path === 'session' || path === 'add' || path === 'story';

  current = view(params);
  main.replaceChildren(current);
  main.scrollTop = 0;
  window.scrollTo(0, scroll);
  const section = NAV.find(([p]) => p === path);
  document.title = section && section[0] ? `${t(section[2])} · Daber` : 'Daber';
  document.body.classList.toggle('bare', bare);
  nav.replaceChildren(...(bare ? [] : NAV.map(([p, ico, key]) =>
    h('a' + (p === (ROUTES[path] ? path : '') ? '.on' : ''), { href: '#/' + p, 'aria-current': p === (ROUTES[path] ? path : '') ? 'page' : null }, icon(ico), h('span', t(key))))));
}

window.addEventListener('hashchange', () => { window.__daberNav = (window.__daberNav || 0) + 1; render(); });
// A refresh of the same screen (after skipping a unit, changing a setting) keeps the scroll position.
window.addEventListener('app:render', () => render(true));
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
