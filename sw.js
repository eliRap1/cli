// Offline support. Bump VERSION whenever any file changes so phones pick up the new build.
const VERSION = 'daber-46';
// The app shell: every screen, string and style, the icons, and the catalogue of courses (js/catalogue.js). No
// course's data: those are COURSE_FILES, below, cached per course (PROD-2).
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'css/listen.css', 'css/talk.css', 'css/sounds.css', 'css/numbers.css', 'css/kit.css', 'css/me.css',
  'css/reading.css', 'css/walk.css', 'css/fluency.css', 'css/reference.css', 'css/progress2.css', 'css/checkpoint.css', 'css/engine.css',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'js/app.js', 'js/ui.js', 'js/i18n.js', 'js/store.js', 'js/srs.js', 'js/grade.js', 'js/engine.js',
  'js/courses.js', 'js/catalogue.js', 'js/tts.js', 'js/ai.js', 'js/motivation.js', 'js/numbers.js', 'js/slips.js',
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
  // (the goal tracks of every course: a few kilobytes, read by the goal picker of the shell)
  'data/tracks.js',
];
// Each course's data, as js/catalogue.js lists it (tests/lazy.test.mjs checks that the two agree). A course is cached
// when the app loads it, and every course the learner has is cached again with each new build, at install: the app
// stays fully offline for the learner's languages, and a first visit downloads the shell and one course only.
const COURSE_FILES = {
  es: ['data/es.js', 'data/es2.js', 'data/es-stories.js', 'data/es-library.js', 'data/es-scenes.js', 'data/es-sounds.js', 'data/es-words.js', 'data/forms/es.js'],
  de: ['data/de.js', 'data/de2.js', 'data/de-stories.js', 'data/de-library.js', 'data/de-scenes.js', 'data/de-sounds.js', 'data/de-words.js', 'data/forms/de.js'],
  ru: ['data/ru.js', 'data/ru2.js', 'data/ru-stories.js', 'data/ru-library.js', 'data/ru-scenes.js', 'data/ru-sounds.js', 'data/ru-words.js'],
  fr: ['data/fr.js', 'data/fr2.js', 'data/fr-stories.js', 'data/fr-library.js', 'data/fr-scenes.js', 'data/fr-sounds.js', 'data/fr-words.js', 'data/forms/fr.js'],
  it: ['data/it.js', 'data/it2.js', 'data/it-stories.js', 'data/it-library.js', 'data/it-scenes.js', 'data/it-sounds.js', 'data/it-words.js', 'data/forms/it.js'],
  pt: ['data/pt.js', 'data/pt2.js', 'data/pt-stories.js', 'data/pt-library.js', 'data/pt-scenes.js', 'data/pt-sounds.js', 'data/pt-words.js', 'data/forms/pt.js'],
};
// The learner's languages, as the app last told them (js/app.js tellWorker), in a cache of their own that outlives
// every VERSION: what the next build caches at install.
const META = 'daber-meta';
const CHOSEN = 'chosen-courses.json';
const known = (ids) => (Array.isArray(ids) ? ids : []).filter((id) => Object.prototype.hasOwnProperty.call(COURSE_FILES, id));
async function chosenCourses() {
  const hit = await caches.open(META).then((c) => c.match(CHOSEN)).catch(() => null);
  if (hit) return known(await hit.json().catch(() => []));
  // Never told (an update from daber-41, whose page did not tell): the courses an older build has cached — the
  // whole app, in daber-41 — so that nothing that worked offline stops working; the app tells which it needs at
  // its next start, and the build after this one caches those only.
  const ids = new Set();
  for (const key of await caches.keys()) {
    if (key === VERSION || key === META) continue;
    const old = await caches.open(key);
    for (const [id, files] of Object.entries(COURSE_FILES)) if (await old.match(files[0], { ignoreSearch: true })) ids.add(id);
  }
  return [...ids];
}
// A course's files not cached yet in this build (`fresh`: asked of the server, as at install; otherwise checked
// with it, so a file the browser has just downloaded is not downloaded again).
async function cacheCourses(cache, ids, fresh) {
  const want = known(ids).flatMap((id) => COURSE_FILES[id]);
  const missing = [];
  for (const f of want) if (!(await cache.match(f, { ignoreSearch: true }))) missing.push(f);
  await cache.addAll(missing.map((f) => new Request(f, { cache: fresh ? 'reload' : 'no-cache' })));
}

// (cache: 'reload' — each file from the server itself, never an older copy from the browser's HTTP cache: the
// files cached here are what every launch is served until the next VERSION, so they must all be of this build)
// The install fails, and the build before stays, unless the shell and every chosen course are cached whole.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then(async (c) => {
      await c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
      await cacheCourses(c, await chosenCourses(), true);
    })
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== META).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()));
});

// The app says which languages the learner has (at start, and when one is added or removed): they are kept for
// the next build, and any not cached yet in this one is cached now — the course chosen on a first visit, whose
// files the page fetched before this worker was in charge.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'courses') return;
  const ids = known(e.data.ids);
  e.waitUntil(Promise.all([
    caches.open(META).then((c) => c.put(CHOSEN, new Response(JSON.stringify(ids), { headers: { 'content-type': 'application/json' } }))),
    caches.open(VERSION).then((c) => cacheCourses(c, ids, false)),
  ]).catch(() => {}));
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
