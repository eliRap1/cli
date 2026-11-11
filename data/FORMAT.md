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
  - `k: 'l' | 'w' | 's' | 'r'` — letter / word-or-chunk / sentence / receptive. Defaults to `w` for 1–2 words,
    otherwise `s`. `r` marks what people say *to* the learner ("¿Qué te pongo?", "Sur place ou à emporter ?"):
    it is understood, never produced, so it gets one comprehension card (heard and recalled, not said).
  - `say: '…'` — text spoken instead of the target (letters: an example word).
  - `st: '…'` — display form with stress marks (Russian), shown in feedback.
  - `g: 'm' | 'f'` — on a first-person item that differs by the speaker's gender ("Estoy cansado" / "Estoy
    cansada"), whose sentence this is. Give both items, one `m` and one `f`: the learner practises only their own.
  - `hf: '…'` — the Hebrew prompt for a woman, where it differs from `hebrew` ("אני רעבה", "את מדברת…").
    Shown to learners who chose the feminine. Must differ from `hebrew`.
  - `me: 'city' | 'job' | 'age'` — the item holds a detail of the learner's own life ("Vivo en Tel Aviv."): any
    city, job or age the learner says in its place is right, as a name is in place of "Dani".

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
  language; any listed reply (or its alternatives) is right. A name or number in a reply may vary. A key
  may also be a statement, with its **rejoinders** — what people say back (`'es24:estoy_cansada':
  ['es24:por_que', { t: '¿Quieres un café?', en, he }]`). Every question item in a unit added from this round
  on (es41, de16, fr09, it09, pt09 and later) needs replies, unless it is a repair phrase (below); the
  validator checks it.
- `repair: ['es07:puedes_repetir', …]` — repair phrases (asking for a repeat, slower, a spelling). They go on
  the "Before you talk" card and are the accepted answers of a scene's repair turn.
- `tracks: { travel: ['es01', 'es02', 'es04', …], social: […] }` — teaching orders for a goal the learner
  chose. Each list holds existing unit ids, each once; units left out follow in the usual order.
- `look: [['брат', 'брать'], …]` — Russian look-alike pairs, offered as each other's wrong options in reading.
- `verbs: { ser: { present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] }, … }` — reference tables (15–25
  verbs, taught tenses only), six forms per tense: I, you, he/she, we, you all, they.
- `slips: { unitId: { en, he } }` — literacy courses: one line per spelling rule, shown under a
  misspelling that breaks exactly that rule.

## Unit extras

A unit may also carry (all optional, all checked by the validator):

```js
{
  id: 'es15', title: …, pattern: …, items: […],
  topic: 'food',                                   // phrasebook tag: short, lower case, English ("meeting people")
  cando: [{ en: 'I can order and pay in a café.', he: 'אני יכול/ה להזמין ולשלם בבית קפה.' }, …],   // 2–3
  culture: { en: '…', he: '…' },                   // a register or culture note, at most 3 lines, shown after the story
  talk: { en: 'Order for two at a café.', he: '…', q: [{ en, he }, { en, he }, { en, he }] },   // "Say it your way": task + 3 questions
  reply: {                                         // a message to answer in writing
    from: { who: 'Marta', t: '¿Quedamos mañana?', en: '…', he: '…' },
    task: { en: 'Say yes, and suggest a time.', he: '…' },
    models: [{ t: '¡Sí! ¿A las ocho?', en: '…', he: '…' }],   // or plain strings: ['¡Sí! ¿A las ocho?']
  },
  drills: [                                        // grammar transformations, 8–10 in a grammar unit
    { id: 'comi', cue: { en: 'Say it happened yesterday.', he: '…' }, from: 'Como en casa.', to: 'Comí en casa.', alt: [] },
  ],
}
```

- `cando`: what the unit lets the learner do, 2–3 statements; ticked in Progress when the unit is solid.
- `drills`: `id` is `[a-z0-9_]+`, unique in the unit (progress is kept under it). Every word of `from` must be
  known by the end of the unit (validator); `to` may hold the new forms the drill teaches (the validator notes
  them). `alt`: other right answers.
- Hebrew in all of them: natural Israeli Hebrew, gender-neutral where it can be (plural imperatives: "אמרו",
  "שאלו").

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
in the text. A story is offered the day after its unit is finished. Up to three of its lines (3–9 words, not already an
item) then return as transfer practice — chosen by `js/courses.js` `pickLines`: lines that say whole taught
items score up; names, interjections, one-word questions ("¿Ahora?", "¿Yo?") and a question that only
asks back the previous line ("¿Buenos días? No, Luis…") score down. Mark the lines worth saying yourself
with `use: true`: they are taken first (up to five), whatever their score. A line that is wrong on purpose (a
character's slip that the story corrects, such as a man saying *obrigada*) carries `nx: true` and is never
used for practice (`use` and `nx` never go together); nor is a line that quotes a word in quotation marks.

## Graded library — `data/<id>-library.js`

Short texts heard (and, in Russian, read) for meaning, each opened once almost all its words are known. A list:

```js
export default [
  {
    id: 'esL001',                 // course id + L + three digits, never renumbered
    after: 'es08',                // the unit after which it opens
    level: 1,                     // 1–6 (Russian reading levels; 1 = decodable, taught letters only)
    kind: 'voicemail',            // dialogue | message | voicemail | notice | menu | monologue | story | news
    title: { en: 'A message from Marta', he: 'הודעה ממרתה' },
    lines: [{ who: 'Marta', t: 'Hola, soy Marta…', en: '…', he: '…' }],   // `st`: stress-marked form (Russian)
    gloss: { 'mañana': { en: 'tomorrow', he: 'מחר' } },                     // tap-to-gloss for the few new words
    questions: [ …as in stories… ],                                          // 2–3
    source: 'adapted from …',     // optional: where a real text comes from
  },
];
```

**Coverage gate** (validator): at its `after` unit, at least 95% of a text's words are known — 98% for a
reading text (Russian) — counting the words of every item up to that unit, the conversations before it and the
library texts placed before it; numbers and names count as known, glossed words do not. A Russian level-1
text uses only letters taught by its unit. `node tools/known.mjs <id> <unit> --text "…"` shows the unknown words.
Mark register in the Hebrew ("(לא רשמי)" / "(רשמי)") where the language makes the difference.

## Scenes — `data/<id>-scenes.js`

Short spoken exchanges answered in the learner's own words, with branches. A list:

```js
export default [
  {
    id: 'es-cafe',
    unlock: ['es04', 'es06'],     // open once these units are finished
    title: { en: 'At the café', he: 'בבית הקפה' },
    role: { en: 'You are a customer.', he: 'אתם לקוחות.' },
    turns: [
      {
        app: ['¡Hola! ¿Qué te pongo?', 'Buenas, ¿qué vas a tomar?'],      // what the app says (one, at random)
        task: { en: 'Order two coffees, one with milk.', he: 'הזמינו שני קפה, אחד עם חלב.' },   // never a sentence to translate
        accept: ['es04:dos_cafes', { t: 'Dos cafés, uno con leche.', alt: ['…'] }, { slot: 'number' }],
        next: { 0: 1, 1: 2 },     // accept group index → the turn that follows (default: the next one)
        repair: true,             // optional: the line comes fast or with an unknown word; repair phrases answer it
        model: 'Dos cafés, por favor. Uno con leche.',                    // shown after two failed tries
      },
    ],
  },
];
```

- `accept`: item ids (`unit:key`, must exist), short answers `{ t, alt? }`, or slots `{ slot: 'number' | 'name' |
  'place' | 'time' }`. The group that matches picks the branch.
- App lines are audio only and may hold one or two unknown words; the task cue is in the interface language.

## Sounds — `data/<id>-sounds.js`

Minimal pairs for ear training, one entry per contrast:

```js
export default [
  {
    id: 'r-rr',
    label: { en: 'r or rr', he: 'r או rr' },
    tip: { en: 'rr is a long trill; a single r between vowels is one quick tap.', he: '…' },
    pairs: [['pero', 'perro'], ['caro', 'carro'], …],   // 10–20 pairs of two different words
    until: 'es10',                // trained while the learner's newest unit is at most this one
  },
];
```

## Words lane — `data/<id>-words.js`

Frequent words outside the units, each met inside a sentence the learner already knows (receptive only):

```js
export default [
  { key: 'mujer', t: 'mujer', en: 'woman', he: 'אישה', frame: 'Es una ___ muy simpática.', rank: 120, after: 'es05' },
];
```

- `key`: `[a-z0-9_]+`, unique in the file, never renamed (progress is stored under it).
- `frame`: a sentence with one `___` where the word goes; every other word of it is known at `after` (validator).
- `rank`: the word's place in the frequency list (`tools/freq/<id>.txt`); take words from the coverage
  report's "most frequent subtitle forms not known yet".

## Measuring a course

`node tools/validate.mjs <id> --coverage` prints, unit by unit in teaching order: new and total word forms,
estimated lemmas, the share of the 1,000 and 2,000 most frequent subtitle forms known, running-text coverage
(the share of all words heard in subtitles that are known), conversation words, and the 300 most frequent forms
still missing. The total gives two lemma estimates: with the alternatives (everything a learner meets), and in the
item targets alone, without names — the figure to quote as a course's size. Number words count as known (with
the Italian elided tens, *quarant'anni*). Paste it into the commit message of a content change.
