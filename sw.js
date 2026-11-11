// Offline support. Bump VERSION whenever any file changes so phones pick up the new build.
const VERSION = 'daber-28';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'js/app.js', 'js/ui.js', 'js/i18n.js', 'js/store.js', 'js/srs.js', 'js/grade.js', 'js/engine.js',
  'js/courses.js', 'js/tts.js', 'js/ai.js', 'js/motivation.js', 'js/numbers.js', 'js/slips.js',
  'js/views/home.js', 'js/views/session.js', 'js/views/progress.js', 'js/views/course.js',
  'js/views/tutor.js', 'js/views/settings.js', 'js/views/method.js', 'js/views/onboarding.js', 'js/views/parts.js', 'js/views/story.js', 'js/views/motiv.js', 'js/views/placement.js',
  'data/es.js', 'data/de.js', 'data/ru.js', 'data/es2.js', 'data/fr.js', 'data/pt.js', 'data/it.js',
  'data/de2.js', 'data/fr2.js', 'data/it2.js', 'data/pt2.js', 'data/ru2.js',
  'data/es-stories.js', 'data/de-stories.js', 'data/ru-stories.js', 'data/fr-stories.js', 'data/it-stories.js', 'data/pt-stories.js',
  'data/forms/es.js', 'data/forms/de.js', 'data/forms/fr.js', 'data/forms/it.js', 'data/forms/pt.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

// Network first (so updates arrive when online), cache as the offline fallback.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Network first so updates arrive, but a stalled connection falls back to the cache after 4 seconds.
  const fresh = fetch(e.request);
  const patient = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('slow')), 4000);
    fresh.then((r) => { clearTimeout(timer); resolve(r); }, (err) => { clearTimeout(timer); reject(err); });
  });
  e.respondWith(
    patient
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))));
});
