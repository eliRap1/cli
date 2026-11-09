// App shell: routing, navigation bar, theme and language direction.

import { h, icon } from './ui.js';
import { t } from './i18n.js';
import { state } from './store.js';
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

const ROUTES = {
  '': homeView,
  session: sessionView,
  progress: progressView,
  course: courseView,
  tutor: tutorView,
  settings: settingsView,
  method: methodView,
  story: storyView,
  add: () => onboardingView({ add: true }),
};
const NAV = [['', 'home', 'navHome'], ['course', 'book', 'navCourse'], ['progress', 'chart', 'navProgress'], ['tutor', 'chat', 'navTutor'], ['settings', 'gear', 'navSettings']];

const main = document.getElementById('app');
const nav = document.getElementById('nav');
let current = null;

function render() {
  current?._cleanup?.();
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
  window.scrollTo(0, 0);
  document.body.classList.toggle('bare', bare);
  nav.replaceChildren(...(bare ? [] : NAV.map(([p, ico, key]) =>
    h('a' + (p === (ROUTES[path] ? path : '') ? '.on' : ''), { href: '#/' + p }, icon(ico), h('span', t(key))))));
}

window.addEventListener('hashchange', render);
window.addEventListener('app:render', render);
render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
