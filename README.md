# Daber · דבר

A language-learning web app built for ten focused minutes a day. It installs on a phone like an app, works
offline, keeps all progress on the device, and has an English and a Hebrew (right-to-left) interface.

**Courses**

| Course | For | Size |
| --- | --- | --- |
| Spanish | starting from zero | 20 units, 251 items |
| German | starting from zero | 14 units, 168 items |
| Russian | people who understand spoken Russian but can't read or write it | 16 units, 189 items |

## How it teaches

The app is designed around what research on adult language learning supports, and deliberately leaves out
hearts, gems and leagues.

- **Recall, not recognition.** Most exercises make you produce the sentence — type it or say it. Multiple
  choice is used only for the first meetings with an item.
- **Spaced repetition (FSRS-5).** Every item has its own memory model and returns just before you would forget it.
- **Sentences, one new thing at a time.** Each unit teaches one pattern in a few lines, then varies it across
  sentences that reuse earlier vocabulary.
- **Listening and speaking are first-class.** Audio-only exercises, dictation, and speaking checked by the
  phone's speech recognition (with self-grading as the fallback).
- **Practise what you lack.** For each language you rate your listening, reading, speaking and writing.
  Skills you already have are skipped; the others get the time. Single-skill drills and a "weak spots" drill
  are always available.
- **A sustainable load.** Sessions are timed. Reviews come first, and new material slows down automatically
  when reviews pile up or accuracy drops.

The exercise ladder for one item: meet it (hear, read, say aloud) → pick the meaning by ear or by eye →
fill the missing word → type the whole thing from your own language → say it → dictation.

## Using it

It is a static site with no build step.

```bash
npm start        # serves the folder on http://localhost:8080
```

To use it on a phone, host the repository root on any static host. With GitHub Pages:
**Settings → Pages → Build and deployment → Deploy from a branch**, pick the branch and `/ (root)`.
Open the published address on the phone and choose *Add to Home Screen* / *Install app*.

Progress lives in the browser's storage on that device. *Settings → Export backup* saves it to a file that
can be imported on another device.

### Voices

Listening uses the text-to-speech voices installed on the device, so quality depends on the phone. If a
language is silent, install its voice in the system text-to-speech settings (Android: *Settings → System →
Languages → Text-to-speech*; iOS: *Settings → Accessibility → Spoken Content → Voices*).

### Optional AI tutor

Paste an Anthropic API key in *Settings* to unlock the Tutor tab (conversation practice limited to the
material you have studied, with corrections) and "Explain my mistake" in sessions. The key stays in the
device's storage and requests go straight from the browser to the Anthropic API. Everything else works
without it.

## Project layout

```
index.html, manifest.webmanifest, sw.js   app shell, install metadata, offline cache
css/app.css                               all styling (light/dark, RTL-aware)
js/srs.js        FSRS-5 scheduler
js/engine.js     session builder: what to practise next and in which form
js/grade.js      typed and spoken answer checking, word diff
js/store.js      state, statistics, backup
js/tts.js        speech synthesis and recognition
js/ai.js         optional tutor (Claude Messages API)
js/i18n.js       interface strings, English and Hebrew
js/views/        screens: home, session, course, progress, tutor, settings, onboarding
data/            course content — see data/FORMAT.md
tests/run.mjs    logic tests, including a 90-day simulated learner
tests/e2e.cjs    browser walkthrough (needs Playwright and a local server)
```

## Development

```bash
npm test              # logic tests
npm run validate      # checks the course data files
node tests/e2e.cjs    # browser smoke test against http://localhost:8080
```

When any file changes, bump `VERSION` in `sw.js` so installed copies pick up the update.

To add or edit content, follow `data/FORMAT.md`. Item keys are permanent — progress is stored under them.
