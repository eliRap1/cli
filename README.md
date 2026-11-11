# Daber · דבר

A language-learning web app built for ten focused minutes a day. It installs on a phone like an app, works
offline, keeps all progress on the device, and has an English and a Hebrew (right-to-left) interface.

| Course | For | Size |
| --- | --- | --- |
| Spanish | starting from zero to about A2 | 40 units, 548 items, 20 conversations (more coming) |
| German | starting from zero | 15 units, 182 items, 15 conversations |
| Russian | people who understand spoken Russian but can't read or write it | 17 units, 200 items, 11 reading texts |
| French, Italian, Portuguese (Brazil) | starting from zero — starter courses | 8 units, 80 items, 8 conversations each |

## How it teaches

Built on well-replicated findings about memory (retrieval practice, spacing) and second-language learning,
plus design judgement; Daber itself has not been evaluated in a study. No hearts, gems or leagues.

- **Recall, not recognition.** Pulling an answer from memory strengthens it more than re-reading, and usually
  more than picking it from a list. Multiple choice is kept for first meetings, for items you have forgotten,
  and for a few quick reading checks. Otherwise you produce: write down what you hear, fill a gap, type the
  whole sentence, say it, read it aloud, answer a question you hear.
- **Spaced repetition (FSRS-5).** Each item has its own memory estimate and comes back when the chance of
  remembering it has dropped to about 90%. Reviews come first; new material slows down when reviews pile up
  or accuracy drops, and there is a ceiling on new items per day.
- **Recall before recognition.** When an item is due both for understanding and for producing, production is
  asked first; if you can produce it, the easier review is credited and skipped.
- **One pattern at a time.** Each unit explains one grammar or sound pattern in a few lines and varies it
  across sentences. After a mistake the rule is one tap away.
- **Connected language.** The day after a unit is finished you get a short conversation (or, in Russian, a
  text) made only of words you know: listen or read first, answer questions, then see the text, and then
  say one side of the conversation yourself.
- **Transfer.** Lines of that conversation then return as sentences you must write and say although they
  were never taught as items.
- **Practise what you lack.** You rate your listening, reading, speaking and writing per language; skills you
  have are skipped. Home points to your weakest skill, and single-skill and weak-spot drills are always there.
- **Strict where it matters.** Only a real finger slip counts as a typo: a doubled or dropped letter, a
  neighbouring key, two letters swapped. A changed vowel, a wrong ending or first letter, or anything
  that is itself a word of the language (`data/forms/`) is a wrong answer, and in the Russian spelling
  course no misspelling is waved through. Spoken answers must match word for word. A missing accent
  mark is a warning unless strict accents is on.
- **Motivation that tells the truth.** Points for recall (most for producing, a bonus for remembering after a
  long gap), levels, milestones, a streak that forgives one missed day a week, and a "when will I practise"
  plan with a calendar reminder.

## What it will not do on its own

Ten minutes a day builds the core sentences, the sound of the language and the habit. It does not make
anyone fluent. Conversation is learned by having conversations: once the first units feel easy, talk with a
person every week (a tutor, a language partner, a friend), use the sentences practised here, and ask to be
corrected; and add real listening such as shows and podcasts. The app says so on its *How this works* page.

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

### Voices and microphone

Listening uses the text-to-speech voices installed on the device, so quality depends on the phone. If a
language is silent, install its voice in the system text-to-speech settings (Android: *Settings → System →
Languages → Text-to-speech*; iOS: *Settings → Accessibility → Spoken Content → Voices*). Speaking exercises
use the browser's speech recognition where available and fall back to checking yourself against the answer.

### Optional AI tutor

Paste an Anthropic API key in *Settings* to unlock the Tutor tab (a conversation partner that builds mainly on
what you have studied, with corrections) and "Explain my mistake". The key stays on the device and requests go straight
from the browser to the Anthropic API. Everything else works without it.

## Project layout

```
index.html, manifest.webmanifest, sw.js   app shell, install metadata, offline cache
css/app.css                               design system and all styling (light/dark, RTL-aware)
js/srs.js          FSRS-5 scheduler
js/engine.js       session builder: what to practise next and in which form
js/grade.js        typed and spoken answer checking, word diff
js/numbers.js      number words (a recogniser may write a spoken number as digits)
js/motivation.js   points, levels, streak, milestones, reminder file
js/store.js        state (self-repairing), statistics, backup
js/tts.js          speech synthesis and recognition
js/ai.js           optional tutor (Claude Messages API)
js/i18n.js         interface strings, English and Hebrew
js/views/          screens: home, session, story, course, progress, tutor, settings, onboarding
data/              course content and stories — see data/FORMAT.md
data/forms/        real word forms per language, so a wrong form is never taken for a typo
tests/run.mjs      logic tests, including simulated learners
tests/e2e.cjs      browser walkthrough (needs Playwright and a local server)
tools/             course validator, proofreading-fix applier, icon generator
```

## Development

```bash
npm test              # logic tests
npm run validate      # checks the course data files
BASE=http://localhost:8080/ node tests/e2e.cjs    # browser walkthrough
```

When any file changes, bump `VERSION` in `sw.js` so installed copies pick up the update.

To add or edit content, follow `data/FORMAT.md`. Item keys are permanent — progress is stored under them.
