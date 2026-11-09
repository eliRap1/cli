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
  - `c: 'word'` — the word blanked in the fill-the-gap exercise (must be a word of the target). Defaults to the longest word.
  - `k: 'l' | 'w' | 's'` — letter / word-or-chunk / sentence. Defaults to `w` for 1–2 words, otherwise `s`.
  - `say: '…'` — text spoken instead of the target (letters: an example word).
  - `st: '…'` — display form with stress marks (Russian), shown in feedback.

Inside `pattern` and notes, wrap target-language snippets in double square brackets — `[[Buenos días]]` — so they
render left-to-right and bold inside Hebrew text.
