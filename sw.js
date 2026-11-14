// Offline support. Bump VERSION whenever any file changes so phones pick up the new build.
const VERSION = 'daber-37';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'css/listen.css', 'css/talk.css', 'css/sounds.css', 'css/numbers.css', 'css/kit.css', 'css/me.css',
  'css/reading.css', 'css/walk.css', 'css/fluency.css', 'css/reference.css', 'css/progress2.css', 'css/checkpoint.css', 'css/engine.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'js/app.js', 'js/ui.js', 'js/i18n.js', 'js/store.js', 'js/srs.js', 'js/grade.js', 'js/engine.js',
  'js/courses.js', 'js/tts.js', 'js/ai.js', 'js/motivation.js', 'js/numbers.js', 'js/slips.js',
  'js/registry.js', 'js/pseudo.js',
  'js/listen.js', 'js/scenes.js', 'js/sounds.js', 'js/record.js', 'js/numdrill.js', 'js/kit.js',
  'js/punct.js', 'js/reading.js', 'js/checkpoint.js', 'js/walk.js', 'js/fluency.js', 'js/search.js',
  'js/strings/listen.js', 'js/strings/talk.js', 'js/strings/sounds.js', 'js/strings/numbers.js', 'js/strings/kit.js', 'js/strings/me.js',
  'js/strings/reading.js', 'js/strings/walk.js', 'js/strings/fluency.js', 'js/strings/reference.js', 'js/strings/progress2.js', 'js/strings/checkpoint.js', 'js/strings/engine.js',
  'js/views/home.js', 'js/views/session.js', 'js/views/progress.js', 'js/views/course.js',
  'js/views/tutor.js', 'js/views/settings.js', 'js/views/method.js', 'js/views/onboarding.js', 'js/views/parts.js', 'js/views/story.js', 'js/views/motiv.js', 'js/views/placement.js',
  'js/views/listen.js', 'js/views/talk.js', 'js/views/scene.js', 'js/views/sounds.js', 'js/views/numbers.js', 'js/views/kit.js',
  'js/views/me.js', 'js/views/reading.js', 'js/views/checkpoint.js', 'js/views/walk.js', 'js/views/fluency.js', 'js/views/reference.js',
  'js/views/mistakes.js',
  'data/es.js', 'data/de.js', 'data/ru.js', 'data/es2.js', 'data/fr.js', 'data/pt.js', 'data/it.js',
  'data/de2.js', 'data/fr2.js', 'data/it2.js', 'data/pt2.js', 'data/ru2.js',
  'data/es-stories.js', 'data/de-stories.js', 'data/ru-stories.js', 'data/fr-stories.js', 'data/it-stories.js', 'data/pt-stories.js',
  'data/es-library.js', 'data/de-library.js', 'data/ru-library.js', 'data/fr-library.js', 'data/it-library.js', 'data/pt-library.js',
  'data/es-scenes.js', 'data/de-scenes.js', 'data/ru-scenes.js', 'data/fr-scenes.js', 'data/it-scenes.js', 'data/pt-scenes.js',
  'data/es-sounds.js', 'data/de-sounds.js', 'data/ru-sounds.js', 'data/fr-sounds.js', 'data/it-sounds.js', 'data/pt-sounds.js',
  'data/es-words.js', 'data/de-words.js', 'data/ru-words.js', 'data/fr-words.js', 'data/it-words.js', 'data/pt-words.js',
  'data/forms/es.js', 'data/forms/de.js', 'data/forms/fr.js', 'data/forms/it.js', 'data/forms/pt.js',
  'data/tracks.js',
];

// (cache: 'reload' — each file from the server itself, never an older copy from the browser's HTTP cache: the
// files cached here are what every launch is served until the next VERSION, so they must all be of this build)
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

// Cache first (PROD-3): the app opens at once, also on a stalled network ("lie-fi", where network first waited
// 4 s for every file: about 22 s to Home), from the files of this VERSION — all cached together when it was
// installed. Updates come as a new VERSION: the browser checks sw.js at every launch, caches the new build whole
// and switches to it, so the next launch has it. A file is never refreshed on its own in the background: on a
// weak network some refreshes would land and others not, and a mix of two builds can stop the app from starting
// (a module that imports what an older one does not export); refreshing every file at every launch would also
// download the whole app again each time, on a phone's data.
// Only the page itself is asked of the network first, and for at most a second.
const PAGE_WAIT = 1000;
const fromCache = (request) => caches.match(request, { ignoreSearch: true });

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const fresh = fetch(e.request);
    const soon = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('slow')), PAGE_WAIT);
      fresh.then((r) => { clearTimeout(timer); if (r.ok) resolve(r); else reject(new Error(String(r.status))); }, (err) => { clearTimeout(timer); reject(err); });
    });
    fresh.catch(() => {}); // (a late failure after the cached page was served is no error)
    e.respondWith(soon.catch(() => fromCache(e.request).then((hit) => hit || caches.match('index.html')).then((hit) => hit || fresh)));
    return;
  }
  e.respondWith(fromCache(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    // (a file this build did not cache: kept for the next time offline)
    if (res.ok) {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
    }
    return res;
  })));
});
