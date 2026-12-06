# Daber · דבר

A language-learning web app built for ten focused minutes a day. It installs on a phone like an app, works
offline, keeps all progress on the device, and has an English and a Hebrew (right-to-left) interface.

| Course | For | Where it takes you (judgement) | Size now (November 2026) |
| --- | --- | --- | --- |
| Spanish | starting from zero | from zero to A1, with most A2 grammar (about 600 words) | 61 units, 853 items, 61 conversations, 16 scenes, 30 texts, 313 lane words |
| German | starting from zero | from zero toward A2 (about 450 words now: short of a solid A1) | 43 units, 585 items, 43 conversations, 10 scenes, 30 texts, 259 lane words |
| French | starting from zero | from zero toward A2 (about 470 words now: short of a solid A1) | 43 units, 598 items, 43 conversations, 11 scenes, 40 texts, 269 lane words |
| Italian | starting from zero | from zero toward A2 (about 470 words now: short of a solid A1) | 40 units, 545 items, 40 conversations, 12 scenes, 40 texts, 261 lane words |
| Portuguese (Brazil) | starting from zero | from zero toward A2 (about 470 words now: short of a solid A1) | 40 units, 537 items, 40 conversations, 12 scenes, 40 texts, 260 lane words |
| Russian | people who understand spoken Russian but can't read or write it | reading Cyrillic, the main spelling rules, short messages and texts (literacy: no CEFR level is claimed) | 36 units, 464 items, 30 unit texts to read, 40 graded texts |

The content is still growing: units, scenes (short spoken situations answered in your own words) and texts
(the graded library heard or read beside the units) are being added to every course, so these sizes are a
snapshot. Lane words are the words lane's: frequent words outside the units, each met in a sentence you already
know and learned to understand, not to say (none in Russian, whose learners already speak it). Every Spanish,
German, French, Italian and Portuguese unit lists what it lets you do and has its conversation, a free-speaking
task, a message to answer and (all but a few) its pattern drills. In Russian, a reading course whose units come
with texts rather than conversations to speak, the units from ru19 on list what they let you do and have a message
to answer and drills.

The levels are estimates from vocabulary and grammar covered, not from a test: the word counts are lemmas in the
item targets (`node tools/validate.mjs <id> --coverage`), and no course reaches the roughly 700–1,000 words of a
solid A1 yet. With the words lane a course holds about 610–820 words to understand (the report's "with the words
lane" line); the counts above leave them out, since they are understood but never practised aloud. The app says
the same: Progress shows "working toward A1" or "toward A2", never "you are A2".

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
- **Words to understand.** Once ten units are finished (the first checkpoint's), the words lane adds frequent
  words the units do not teach, most frequent first: each is meant to be heard inside a sentence you already know
  (the validator lists the exceptions), then recalled for its meaning — you are asked what it means, never to say
  it. One a day in the plan, after the day's new items, while answers go well and the lane's own reviews still
  fit in the plan once the units' reviews have their place; up to three on a day with time to spare once the
  day's own work (and its listening) is done. Earlier it would slow the units just when the first conversations
  are being heard.
- **Practise what you lack.** You rate your listening, reading, speaking and writing per language; skills you
  have are skipped. Home points to your weakest skill, and single-skill and weak-spot drills are always there.
- **Strict where it matters.** Only a real finger slip counts as a typo: a doubled or dropped letter, a
  neighbouring key, two letters swapped. A changed vowel, a wrong ending or first letter, or anything
  that is itself a word of the language (`data/forms/`) is a wrong answer, and so is a slip that is a
  different sound — a single for a double consonant in Italian (*vorei*), a lost *h* in *chiamo*, *r* for
  *rr* or *l* for *lh* in Portuguese; the letters that differ are marked (the grader also names the sound,
  in English and Hebrew, for the answer screen to show). In the Russian spelling course no misspelling
  is waved through, and a misspelling is explained by the rule it breaks. Spoken answers must match word
  for word. A missing accent mark is a warning unless strict accents is on.
- **…and fair.** A polite word at the edge of an exact answer (*Quiero un café, por favor*; *Scusi, dov'è
  il bagno?*) is right. A number typed as digits counts, but like a spelling slip: the word to learn is shown
  against the digit and the review is rated below a clean answer (not in dictation, and not in the Russian
  spelling course, where writing the word is the point). A question you hear may be answered in
  your own words, which you then compare with the model answers yourself — unless you reached for a listed
  answer and missed it (*Estoy hambre*, *No hambre*): that is marked wrong and compared with the answer.
- **Scenes graded like a person would.** A scene's answers are your own words; what is taken and what is shown
  is checked turn by turn. A place said with its "from" (*Je suis d'Israël*, *Soy de Haifa*) is never taken for a
  name, while a name that is also a place (Eilat, Netanya, Haifa) is. An answer that is right but for a French
  elision (*Je suis de Israël*) or one letter in a word you know (*J'adore le fromaje*) is a near miss: not counted
  yet, shown as "almost" with what was off and the answer written right, and the turn is tried again. A slip that is
  taken is shown as your own sentence with only the slip put right — your numbers, your capital, a question's own
  "?", and a yes before an answer or an "and you?" after it written as the language writes them (*Sí, ¿tienes
  tiempo?*, *Ça va, et toi ?*).
- **In your own gender.** Hebrew says "I'm tired" differently for a man and a woman (אני עייף / אני עייפה). Once
  About me says which you are, the Hebrew prompts are in your gender — on items, on pattern drills and on the
  conversation lines you practise, wherever the Hebrew differs (204 of the 899 practised lines have a prompt for the
  other gender) — and an answer that speaks of yourself is shown, played, recorded and compared in your form
  (*contente* for a woman, *content* for a man): on the answer screen, in the hands-free walk and in the mistake
  notebook. With no gender chosen, the form you gave.
- **Goals, and the unit you want next.** A goal sets which units come first: travel (in Russian, reading),
  family and friends, work, or — in German and French — moving there (the flat, the registration form, the doctor,
  the bank, work and the neighbours: 32 units in German and 34 in French, picked from the course with the units they
  build on and ending with three units written for it — in German registering your address, opening a bank account,
  insurance and contracts; in French renting a flat, opening a bank account, the town hall and the préfecture). On the Course screen any open unit can be
  learned next: "Learn this unit next" moves it to the front with the earlier units it builds on (one line says
  which), your next new sentences come from them, and "Put it back" undoes it. It works with every goal. At most 12
  moved units are kept in front — a 13th sends the oldest one still to learn back to its place, and says so — and
  starting a language again (Settings → Your languages → Start again) returns it to the course's own order.
- **Motivation that tells the truth.** Points for recall (most for producing, a bonus for remembering after a
  long gap), levels, milestones, a streak that forgives one missed day a week, and a "when will I practise"
  plan with a calendar reminder. Home leads with the phrases you could say today; Progress shows what each
  unit lets you do (ticked once it is in long-term memory), where your time goes, and a level line worded
  "working toward A1 / A2" from words met, hours with the language (logged time outside the app included)
  and the last checkpoint.
- **Checkpoints, not exams.** Every 10 units: a text at normal speed with gist and detail questions; a
  dictation; three timed minutes of speaking (writing, in Russian), rated by yourself; and the CEFR
  self-assessment (in Russian, for reading and writing, with no level named). The text is one you have not heard
  where there is one (a library text, or a conversation you have not had yet); otherwise the conversation of the
  tenth unit, heard before, and the checkpoint says so. The course map marks each checkpoint after its tenth unit,
  open once you have finished that many units. At the end of a course (and from the course map's last row at any
  time): what it lets you do, unit by unit (every unit of the Spanish, German, French, Italian and Portuguese
  courses lists its situations; in Russian the units from ru19 on, and the screen says so), a 5-minute
  maintenance mode, and places to go on to (marked as unchecked: we cannot verify that they are still
  available).
- **Hands-free walk.** For the way somewhere, with headphones: only what you already know — the meaning, a
  pause to say the phrase, then the phrase (due ones first); questions to answer aloud; a conversation heard
  straight through. It speeds up a little with each week you walk. An answer changes a review only with the
  microphone on, for a due phrase the recogniser could judge; otherwise the time counts as extra listening.
  Three big buttons (repeat, pause, skip) and the headset keys; Home and the Listen screen link to it. Not in
  the Russian reading course.
- **Fluency.** Speed is practised apart from accuracy, each about once a week: quick-fire (sentences known for
  three weeks or more, cued by a question you hear or by the meaning in your own language; the aim is to start
  speaking within three seconds) and retelling a conversation you have heard at least twice, three times in
  shorter and shorter rounds (60, 45 and 30 seconds) with words a minute, pauses and the story's phrases
  counted. The daily session fits one in now and then (a retelling once you have finished five units and
  practised on fourteen days, or for a story of the fifth unit or later; "Not now" puts both off for a week); the
  Talk tab and Progress (a weekly trend) lead to both, and a conversation heard again from the Listen screen
  offers its retelling. A self-check, never a pronunciation score.

## What it will not do on its own

Ten minutes a day is about 60 hours a year. That builds the core phrases, the sounds and the habit: in our
simulations of a learner who practises every day and gets about 85% right, about 455–485 items in the first year
(roughly 365–440 words), and about 45–75 words more to understand from the words lane — some 425–500 words in all:
short of a solid A1. (Without the lane the year meets about 480–500 items: its new words and reviews take a little
of the time the units would get.) At fifteen minutes a day a year meets about 670 Spanish items (some 485–500
words, 590–600 with the lane's), and the whole German, French, Italian or Portuguese course in nine to ten months
(days 272–304), with 130–175 lane words besides (620–645 words in all). A solid A1 needs more than ten minutes a
day or more than a year, and more content than the courses have yet. From the third week about a fifth of the time
goes to connected listening (in Russian reading takes more: over a quarter from the third week, about two-fifths
over the year), and in the second month about 30–36% of the answers spoken aloud are in the language to
something heard in it — a question answered, a turn of a scene, quick-fire — rather than said from a cue in your
own language; more later in the year. The spoken scenes alone take some 25–50 turns over weeks 5–8 (on average
Spanish 28, German 32, French 24, Italian 37, Portuguese 49); a round of hearing the sounds apart comes about 60–75
times a year, and a quick-fire round at least every eight days. Courses that take adults to
everyday conversation (A2) plan 150–260 hours (Goethe-Institut: A1 60–150, A2 150–260). Add about 20 minutes of
listening to known material on the way somewhere and one 30-minute conversation a week, and it comes to about
190 hours a year: in our judgement, basic everyday conversation is realistic in 12–18 months for Spanish,
French, Italian and Portuguese; German takes longer. It does not make anyone fluent. Conversation is learned
by having conversations: once the first units feel easy, talk with a person every week (a tutor, a language
partner, a friend), use the sentences practised here, and ask to be corrected; and add real listening such as
shows and podcasts. The Russian course is the exception: the spoken language is already there, and reading and
writing need volume, which 10 minutes a day can give in months: every item of the course is met in about eight
months (nine to ten for a slower reader), in the same simulations. The app says all this on its *How this works*
page, and Settings offers a *Faster* pace (reviews at about 85% instead of 90%: more new words, a few more
forgotten).

## Using it

It is a static site with no build step.

```bash
npm start        # serves the folder on http://localhost:8080
```

To use it on a phone, host the repository root on any static host. With GitHub Pages:
**Settings → Pages → Build and deployment → Deploy from a branch**, pick the branch and `/ (root)`.
Open the published address on the phone and choose *Add to Home Screen* / *Install app*.

A first visit downloads about 0.6 MB (compressed, as GitHub Pages serves it) before the language picker, and then
only the language picked: about 1 MB in all to Home. Installed for offline use, the app also caches its other
screens and the learner's own languages, about 1.7 MB in all with one language; each further language adds its own
files, and a language not chosen is never downloaded (measured in November 2026, Spanish, on an emulated phone). An
update downloads the new build whole, with the learner's own languages, before it takes over: the app stays usable
offline in every language the learner has, and their progress, goals and About me are kept.

Progress lives in the browser's storage on that device. *Settings → Export backup* saves it to a file that
can be imported on another device. *Settings → Your languages* starts one language again or removes it (each
asks first, with a backup offered); *Text size* scales the whole interface (100–150%).

### Voices and microphone

Listening uses the text-to-speech voices installed on the device, so quality depends on the phone. If a
language is silent, install its voice in the system text-to-speech settings (Android: *Settings → System →
Languages → Text-to-speech*; iOS: *Settings → Accessibility → Spoken Content → Voices*). Speaking exercises
use the browser's speech recognition where available and fall back to checking yourself against the answer.

### Talking, with or without a key

The *Talk* tab holds everything for speaking: short spoken scenes answered in your own words, the conversations
you have learned (heard again, or one part played yourself), quick questions you hear and answer aloud,
quick-fire and retelling (Fluency), and a free minute on a unit's topic. None of it needs a key.

The optional AI tutor is opened from the Talk tab: paste an Anthropic API key in *Settings* to use it (a
conversation partner that builds mainly on what you have studied, with corrections, in writing or by voice) and
"Explain my mistake". The cheapest model is the default, and Settings shows what ten minutes of chat costs with
each model, at list prices. The key stays on the device and requests go straight from the browser to the
Anthropic API. Everything else works without it.

## Project layout

```
index.html, manifest.webmanifest, sw.js   app shell, install metadata, offline cache (the shell, and each of the
                                          learner's languages, cached per course)
css/app.css                               design system and shared styling (light/dark, RTL-aware)
css/<feature>.css                         one file per feature (listen, talk, sounds, numbers, engine …), same tokens
js/app.js          routing and the tab bar; loads the learner's course before its first screen (and reloads the page
                   instead once a new build's service worker has taken it over: code and data of one build)
js/courses.js      loads a course's data files when it is first needed (loadCourse; loadAll for tests and tools) and
                   indexes them for the engine
js/catalogue.js    the courses without their data (names, script, size, files), for the language picker, Home and
                   Settings: node tools/validate.mjs --write-catalogue after a course has grown
js/registry.js     plug-in points for features: screens, session steps, exercise forms, daily-plan slots, saved data
js/srs.js          FSRS-5 scheduler
js/pseudo.js       FSRS schedules for practice that is not an item (a conversation heard again, a scene)
js/engine.js       session builder: what to practise next and in which form
js/grade.js        typed and spoken answer checking, word diff
js/slips.js        Russian spelling slips explained by the rule they break
js/numbers.js      number words 0–9,999; times, prices, dates and phone numbers said as locals say them
js/numdrill.js     the generated numbers drill: levels, rounds, answer checks
js/listen.js       connected listening: the re-listen schedule, the graded library, the share of known words
js/scenes.js       spoken scenes with branches, and "Say it your way"
js/sounds.js       hearing the sounds: minimal pairs and their record per contrast
js/record.js       record and compare, and shadowing (a take stays in memory, never stored or sent)
js/kit.js          talk kit: "before you talk" and "after you talked", About me, goals and their tracks (travel, moving
                   there), "Learn this unit next" (the units a unit builds on, worked out from its words)
js/reading.js, js/punct.js   Russian reading track and punctuation checks
js/checkpoint.js   checkpoints, can-do lists, the course end, the honest level line, time by kind, reset of a course
js/walk.js         the hands-free walk: what is played, the pauses, the speed, what an answer may change
js/fluency.js      quick-fire and retelling: the cues, the timing, the weekly plan and trend
js/search.js       search over what was met (the reference on the Course screen)
js/motivation.js   points, levels, streak, milestones, reminder file
js/store.js        state (self-repairing), statistics, time by kind, backup
js/tts.js          speech synthesis (a voice per speaker where the phone has several) and recognition
js/ai.js           optional tutor (Claude Messages API), cost estimates
js/i18n.js         interface strings, English and Hebrew; each feature adds its own in js/strings/
js/views/          screens: home, session, story, course, progress, checkpoint (and course end), talk, scene,
                   listen, sounds, numbers, reading, kit, me, walk, fluency, reference, mistakes, tutor,
                   settings, onboarding, placement
data/              course content and stories — see data/FORMAT.md
data/<id>-library.js, -scenes.js, -sounds.js, -words.js
                   graded texts, spoken scenes, sound contrasts and the words lane (frequent words met in a known
                   sentence; tools/coverage.mjs checks each sentence and reports the lane beside the units)
data/forms/        real word forms per language, so a wrong form is never taken for a typo
data/keys.json     every published key with its sentence (node tools/validate.mjs --write-keys) — items, conversation
                   lines, drills and the words lane's words: a key never changes its sentence (or word), and the
                   validator checks it (not loaded by the app)
tests/run.mjs      logic tests, including simulated learners; tests/*.test.mjs, one file per feature
tests/*.e2e.cjs    browser walkthroughs (need Playwright and a local server): e2e.cjs and speech.cjs for the core;
                   one per feature: engine2, listen, talk, sounds, numbers, kit, reading, reference, progress2,
                   walk, fluency; integration.e2e.cjs and entry.e2e.cjs for how the screens link up; lazy.e2e.cjs
                   for loading one course at a time, offline, from saved states of earlier builds (tests/fixtures:
                   two languages; a travel goal, whose saved track follows this build's), and after a new build's
                   service worker has taken the page over; r3-grade (scene near misses), r3-pipeline (prompts and
                   answers in the learner's gender), r3-next ("Learn this unit next", moving there) and r3-state (a
                   daber-42 learner: two languages, a travel goal, a woman)
tools/             course validator and coverage report, known-words checker, proofreading-fix applier, icon generator
tools/freq/        subtitle word-frequency lists for the coverage report (CC BY-SA 4.0; see its README)
```

## Development

```bash
npm test              # logic tests
npm run validate      # checks the course data files
node tools/validate.mjs es --coverage   # …and measures a course: words, coverage of everyday speech, gaps
node tools/validate.mjs --write-catalogue   # js/catalogue.js again, after a course has grown (the picker's sizes)
BASE=http://localhost:8080/ node tests/e2e.cjs    # browser walkthrough (likewise tests/speech.cjs, tests/*.e2e.cjs)
# the browser suites: e2e, speech, engine2.e2e, listen.e2e, talk.e2e, sounds.e2e, numbers.e2e, integration.e2e,
# kit.e2e, reading.e2e, reference.e2e, progress2.e2e, walk.e2e, fluency.e2e, entry.e2e, lazy.e2e, r3-pipeline.e2e,
# r3-next.e2e, r3-grade.e2e, r3-state.e2e, first-session.e2e
```

When any file changes, bump `VERSION` in `sw.js` so installed copies pick up the update.

To add or edit content, follow `data/FORMAT.md`. Keys are permanent — of items, conversation lines, drills and
lane words alike: progress is stored under them.
