# Course data format

Each course is one ES module in `data/<id>.js` with a default export. Validate with `node tools/validate.mjs <id>`.

```js
export default {
  id: 'es',
  name: { en: 'Spanish', he: 'ספרדית' },
  native: 'Español',
  lang: 'es-ES',                     // BCP-47 tag used for speech synthesis / recognition
  keys: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],   // helper keys shown above the keyboard
  script: false,                     // true = literacy course (full on-screen keyboard from `keyboard`, dictation first)
  keyboard: null,                    // for script courses: array of rows, each a string of letters
  blurb: { en: '…', he: '…' },       // one honest sentence shown on the language picker
  defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },   // 0 = none, 1 = some, 2 = strong
  units: [
    {
      id: 'es01',                    // course id + two digits, never renumbered
      title: { en: 'Hello', he: 'שלום' },
      pattern: { en: '…', he: '…' }, // the one thing to notice in this unit; lines separated by \n
      items: [
        // [key, target, english, hebrew, extra?]
        ['hola', 'Hola', 'Hello', 'שלום', { n: { en: 'The h is silent.', he: 'ה-h שקטה.' } }],
      ],
    },
  ],
};
```

## Item fields

- `key`: short slug `[a-z0-9_]+`, unique in the unit. Progress is stored under `unitId:key`, so **never rename or reuse** a key.
- `target`: natural spelling with capitals and punctuation. Grading ignores case and punctuation.
- `english`, `hebrew`: the prompt the learner translates *from*. It must point to exactly one target, so disambiguate
  in parentheses: `you (informal)`, `(to a woman)`, `good (masc.)`.
- extra:
  - `n: {en, he}` — short note (≤ 140 chars), only when there is something worth noticing.
  - `alt: [..]` — other fully correct targets for the same prompt.
  - `hom: [..]` — spellings that sound exactly like the target (French `fatigué` / `fatiguée`). Accepted in
    dictation, where the ear cannot tell them apart; not accepted when writing from the prompt.
  - `c: 'word'` — the word blanked in the fill-the-gap exercise (must be a word of the target). Defaults to the longest word.
  - `k: 'l' | 'w' | 's'` — letter / word-or-chunk / sentence. Defaults to `w` for 1–2 words, otherwise `s`.
  - `say: '…'` — text spoken instead of the target (letters: an example word).
  - `st: '…'` — display form with stress marks (Russian), shown in feedback.

Inside `pattern` and notes, wrap target-language snippets in double square brackets — `[[Buenos días]]` — so they
render left-to-right and bold inside Hebrew text.

## Course-level extras

- `similar: [[idA, idB, …], …]` — groups of items so close in meaning that one must never be offered as a
  wrong answer for another (`¿Qué tal?` / `¿Cómo estás?`).
- `placement: { rows: [{ unit, words: […] }, …] }` — for a literacy course: the reading check shown at the
  start, one row per unit. The words of a row must cover that unit's new letters and use no letter taught
  later; the learner marks each row "yes, easily" or "not yet", and the rows marked yes are skipped.
  Courses without it get the same check built from the last two sentences of each unit, offered when the
  learner says they already know some of the language (and from the course map at any time).

- `order: [unitId, …]` — the teaching order when it differs from the order in the file. Ids never change,
  so moving a unit keeps everyone's progress. Must list every unit once.
- `replies: { 'es02:como_te_llamas': ['es02:me_llamo', 'es02:soy'], … }` — questions and the items that
  really answer them. Used by the "answer it" step: the question is heard (no text) and answered in the
  language; any listed reply (or its alternatives) is right. A name or number in a reply may vary.
- `slips: { unitId: { en, he } }` — literacy courses: one line per spelling rule, shown under a
  misspelling that breaks exactly that rule.

## Stories — `data/<id>-stories.js`

One short dialogue or text per unit, keyed by unit id, built only from words taught up to that unit:

```js
export default {
  es03: {
    title: { en: 'Where are you?', he: 'איפה אתה?' },
    lines: [{ who: 'Marta', t: 'Hola, Luis. ¿Dónde estás?', en: '…', he: '…' }],   // `st` adds a stress-marked form
    questions: [{ q: { en: '…', he: '…' }, options: [{ en: '…', he: '…' }, …3], answer: 1, lines: [2] }],
  },
};
```

`lines` (0-based) names the line(s) that answer a question: after a wrong answer those lines are highlighted
in the text. A story is offered the day after its unit is finished. Up to five of its lines (3–9 words, not already an
item) then return as transfer practice — they need no extra data. A line that is wrong on purpose (a
character's slip that the story corrects, such as a man saying *obrigada*) carries `nx: true` and is never
used for practice; nor is a line that quotes a word in quotation marks.
