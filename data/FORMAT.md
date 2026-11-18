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
    city, job or age the learner says in its place is right, as a name is in place of "Dani", when the sentence is
    written or said from its meaning (or answers a heard question); never in a dictation or a gap. A city is any
    place (written as a name); where the grader finds no place in the sentence, the city is the name right after a
    place word (in, nach, aus, à, a, en, em, de, di, da, no, na) — one word, words joined by a hyphen, or Tel Aviv —
    so write the city there, and never as a run of capitalised words that includes a German noun ("in Berlin
    Freunde": Berlin is the city). An age is any number; a job is the sentence's **last word** ("Soy ingeniero."), which
    may be the job in About me (written in the course's script), a job of the app's list in either gender (`JOBS` in
    `js/views/session.js`: "Soy profesora." for "Soy ingeniero.", taught or not), or any other word that is no word
    of the course and no misspelling of one ("Ich bin müde." stays wrong). In Italian an age may be an elided ten
    ("quarant'anni").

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
  chose. Each list holds existing unit ids, each once; units left out follow in the usual order. Tracks live in
  `data/tracks.js` (`{ es: { travel: […] }, … }`, kept by the goal feature so that a track can change without
  editing a course file); a course file's own `tracks` wins for the same goal. A track may change between builds:
  learners who chose that goal earlier follow the new list from their next start (js/kit.js `syncTrack`). The goals:
  `travel`, `social`, `work` (a goal with no track keeps the usual order) and `live` (moving there: the flat, the
  registration, the doctor, the bank, work, the neighbours) — `live` is offered only where a course has the track
  (German and French now), the other goals everywhere. Each unit of a track must come after the units its words need
  (tests/r3-next.test.mjs checks it as tools/known.mjs counts), and its scenes open while the track is taught. A unit
  the learner moves ahead ("Learn this unit next", with the units it builds on) comes before any track.
- `look: [['брат', 'брать'], …]` — Russian look-alike pairs, offered as each other's wrong options in reading.
- `intl: ['pizza', 'taxi', …]` — international words a learner understands without being taught (lower case, one
  word each, a short list). `node tools/known.mjs <id> --stories` counts them as known from the first unit, so a
  conversation may use them; every other word must be taught by its unit.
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
  talk: { en: 'Order for two at a café.', he: '…', q: [{ en, he }, { en, he }, { en, he }],   // "Say it your way": task + 3 questions
          model: ['Dos cafés, por favor.', 'Uno con leche.', 'Soy Dani.'] },               // optional: one model answer per question
  reply: {                                         // a message to answer in writing
    from: { who: 'Marta', t: '¿Quedamos mañana?', en: '…', he: '…' },
    task: { en: 'Say yes, and suggest a time.', he: '…' },
    models: [{ t: '¡Sí! ¿A las ocho?', en: '…', he: '…' }],   // or plain strings: ['¡Sí! ¿A las ocho?']
  },                                               // a model may carry g: 'm' | 'f' (below)
  drills: [                                        // grammar transformations, 8–10 in a grammar unit
    { id: 'comi', cue: { en: 'Say it happened yesterday.', he: '…' }, from: 'Como en casa.', to: 'Comí en casa.', alt: [] },
  ],
}
```

- `cando`: what the unit lets the learner do, 2–3 statements, each one situation ("I can order and pay in a
  café", never a grammar label). Progress lists them under "What you can do" and ticks a unit's statements once
  80% of its items are in long-term memory (not as soon as they are met); "Situations covered: n of N" counts the
  statements of the whole course. Until every unit has `cando`, Progress adds how many units list theirs (so the
  count is not read as the whole course) and lists the units met without one by title, and the course-end
  screen lists every unit, those without `cando` by title. Checkpoints (every 10 units) borrow the `talk` tasks
  of the units met for their timed minutes of speaking.
- `talk.model`: the model answer of "Say it your way", behind its "Show a model answer" button, so that the
  learner tries first — one answer per question (a list as long as `q`), or one string for the whole task. It is
  in the course language, with "Dani" (the whole word) where the learner's own name goes (the app puts theirs in).
  Without it the app builds a model from the unit's items. Every word of it must be taught by the end of the unit
  (validator; only a note in Russian, which the learner speaks).
- **Models in the learner's gender.** A model that speaks of its writer as a man or a woman ("Estoy muy cansado",
  "Soy Dani, amigo de Marta") comes in both forms:
  - `reply.models`: give both models, each as `{ t, en, he, g: 'm' }` and `{ t, en, he, g: 'f' }`. A learner who
    chose a gender in About me sees the models of that gender and those without `g`; one who chose none sees all.
  - `talk.modelF`: the model as a woman says it, beside `talk.model` — a list as long as `model` (`null` or `''`
    where the answer is the same for both), or one string when `model` is one string. A learner who chose the
    feminine in About me sees it in place of `model`; everyone else sees `model`. Its words are taught like
    `model`'s.
- `drills`: `id` is `[a-z0-9_]+`, unique in the unit (progress is kept under it). Every word of `from` must be
  known by the end of the unit (validator); `to` may hold the new forms the drill teaches (the validator notes
  them). `alt`: other right answers.
- **Drills in the learner's gender.** A drill whose answer speaks of the speaker ("Say it about yourself": "Je suis
  très content.") lists the other gender's answer in `alt` ("Je suis très contente."): both are right, and the answer
  screen shows, plays and compares the one of the gender chosen in About me (with none chosen, the one the learner
  gave). The app finds the pair itself after "I am" (*je suis, sono, estoy, sou*: as for a conversation line), and
  where the two differ only in the speaker's words (*content / contente*, *stanco / stanca*, *разбил / разбила*) in a
  sentence with the speaker in it (*je, me, mi, ero, yo, soy, era, eu, я*) and no listener (*tu, vous, sei*): "Tu es
  fatigué ?" is about the listener, whose gender the app does not know. Where it cannot ("Je suis né", "déjà pris"), say it: `toF: '…'`, the answer as a woman says it where `to` is
  a man's, or `toM: '…'` the other way round — right like an `alt`, a sentence other than `to` and `from`. A drill
  that asks for one gender ("Say it as a woman") lists only that one.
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

`node tools/known.mjs <id> --stories` lists each story's words that its unit has not taught. Numbers, the course's
`intl` words and the story's speakers pass, and a word with a capital after the first of its sentence passes as a
name — except in German, where nouns have capitals too: there the speakers of all the course's conversations pass
(a character may be named in another's story), and every other word, Berlin as much as Bahnhof, must be taught
(a letter spelled out, "B, E, N", passes like a number).

`lines` (0-based) names the line(s) that answer a question: after a wrong answer those lines are highlighted
in the text. A story is offered the day after its unit is finished. Up to three of its lines (3–9 words, not already an
item) then return as transfer practice — chosen by `js/courses.js` `pickLines`: lines that say whole taught
items score up; names, interjections, one-word questions ("¿Ahora?", "¿Yo?") and a question that only
asks back the previous line ("¿Buenos días? No, Luis…") score down. Mark the lines worth saying yourself
with `use: true`: they are taken first (up to five), whatever their score. A line that is wrong on purpose (a
character's slip that the story corrects, such as a man saying *obrigada*) carries `nx: true` and is never
used for practice (`use` and `nx` never go together); nor is a line that quotes a word in quotation marks.

A line practised that way is also right in other wordings, which the app finds itself:
- the other wordings of a taught item the line says (its target and every alternative stand for each other:
  "A sinistra e dritto" ↔ "…e diritto"). Where the item's words are a whole clause — bounded by the line's
  punctuation, or by "and" / "but" — any of them. Inside a longer clause an item that is a sentence of its own
  ("Quem é?", "Me gusta.") never has the word that meets the rest of the clause swapped ("Quem é ela?" never
  becomes "Quem fala ela?", "Me gusta que vengas" keeps its *gusta*): only a wording that keeps those words fits
  ("Estudio español aquí" → "Estoy aprendiendo español aquí"), and never one that would break the line ("Es geht
  ihm…" never becomes "Geht so ihm…", "Ich weiß nicht, ob…" never "Keine Ahnung, ob…"). An item that is a phrase
  in lower case (*todo recto*, *sempre dritto*, *mi madre*) slots into a sentence: there a word for a word fits
  anywhere. A word alone stands only for its other spelling (*dritto / diritto*, *Tschüs / Tschüss*), never for
  another ending (*Excusez-moi / Excuse-moi*, *perdona / perdone*). Nothing that only adds or drops words at its
  edge, unless the item's words are the whole sentence;
- never a wording that speaks to someone both formally and as a friend where the line keeps to one register:
  "Pardon, madame… Excusez-moi, …" is never "…Excuse-moi, …", "Tu es fatigué ? Tu as faim ?" never "Vous êtes
  fatigué ? Tu as faim ?" (*vous, votre, monsieur, madame*, a verb in *-ez*; *usted, señor, perdone*; *Lei,
  signora, scusi*; *Sie, Ihnen*; *o senhor*; and the friendly forms: *tu, toi, Excuse-moi; tú, perdona; tu,
  scusa; du; tu, teu*). `node tools/validate.mjs` notes a line's own `alt` that does;
- the speaker's other gender where the speaker talks about themselves ("Tô cansada, Ana. Muito cansada.");
- French without the *ne* of a negation ("Ça va pas", "J'ai pas de voiture"), and Brazilian *pro / pra / pros /
  pras* for *para o / para a / para os / para as* and back, and *tô / tá* for *estou / está* — accepted, never
  required. *pra* keeps its article: before a thing it is *para a* ("Liga pra polícia" → "Liga para a polícia",
  never "para polícia"); only before a person, a name, a verb, a number, *casa* or a word of place or time (a
  month, *sábado*, *domingo*) it is *para* alone ("pra ela", "pra São Paulo", "pra ser", "pra comer", "pra quinze",
  "pra casa", "pra amanhã", "pra si", and "pra viagem", to take away), and *para* alone is *pra* before a person, a
  name, a verb, a number, *casa* or a question word — never *para* the verb ("O ônibus para aqui", "Ele para o
  carro", "O ônibus para a cada hora").

What the app cannot find, list on the line: `alt: ['Chi è lei?']` — other wordings of the line itself (a word
order, a second way to say it), each different from `t`; never on an `nx` line. They come first and are always kept.

Its Hebrew prompt, when the line is practised that way, is the learner's own sentence, so it follows the gender chosen
in About me, as an item's does (`hf`):
- `hf: '…'` — the prompt for a woman, where `he` speaks as a man ("אני עייף" → `hf: 'אני עייפה'`, "ואני מדבר…" →
  "ואני מדברת…"): shown to a learner who chose the feminine.
- `hm: '…'` — the prompt for a man, where `he` is a woman's, said by a woman in the story ("אני צמאה" → `hm: 'אני צמא'`):
  shown to a learner who chose the masculine. A learner who chose neither sees `he` as written.

Each only where the Hebrew differs: Hebrew, different from `he` (and `hf` from `hm`; the validator checks it). Change
only the speaker's own words ("אני עייפה"); "את יודעת…" said to another character stays as it is. A line that speaks
in the other gender in the language too ("Je suis fatigué") is right in both forms already (above), and said from its
meaning the answer screen shows, plays and compares it in the learner's gender, as for a drill ("Tô cansada, Ana."
for a woman, pt03:~3; the hands-free walk says it so, and the mistake notebook shows it so) — where the prompt agrees: in Hebrew, only when the prompt shown was the learner's own (`hf`,
`hm`) or the line is in their gender already; otherwise the form they gave. So a line without its `hf` / `hm` still
reads right, but the learner sees their own form only once it has one. Heard or read (a dictation, reading aloud) a
line is always shown as written.

The word blanked out of such a line (when it is filled in) is its longest word that is not a name or a place: not a
speaker (`who`), not the stand-in Dani, not a common name or place, and not a word written with its capital after
the first word of a sentence. In German, where nouns have capitals too, not a word that no item teaches and that only
ever appears with its capital after the first word of a sentence in the conversations and texts (Berlin, Potsdam,
Goethestraße — and so no untaught noun either), nor one the line's English writes the same with its capital, unless
an item teaches it with another English word ("Ich bin Ingenieurin." / "I'm an engineer.": a word, not a name).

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
    questions: [ …as in stories… ],                                          // 2–3; a Russian reading text: 3
    source: 'adapted from …',     // optional: where a real text comes from
  },
];
```

**Coverage gate** (validator): at its `after` unit, at least 95% of a text's words are known — 98% for a
reading text (Russian) — counting the words of every item up to that unit, the conversations before it and the
library texts placed before it; numbers and names count as known, glossed words do not. A Russian level-1
text uses only letters taught by its unit. `node tools/known.mjs <id> <unit> --text "…"` shows the unknown words.
Mark register in the Hebrew ("(לא רשמי)" / "(רשמי)") where the language makes the difference.

**Checkpoints** (every 10 units met) play, at normal speed, something the learner has not heard yet: a library
text (the open one placed latest), else the conversation of a unit met whose story is not finished yet. When
there is neither, they fall back on the conversation of the tenth unit, heard before: the screen says so, and
the level line asks more of that run (90% understood instead of 70%). Its own questions are the gist questions
(up to three, so give a text three; their options are shuffled); two "which of these did you hear?" questions
(the wrong options drawn from lines the learner has met) and a dictation line are drawn from its lines of 3–9
words — the dictation never from a line with a glossed word, which the learner was never taught (give each text at
least one short line without one: the validator notes a text that has none). Texts placed at units 10, 20, 30…
make the checkpoints check unseen language, as they are meant to; every course has library texts now.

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
        app: ['¡Hola! ¿Qué te pongo?', 'Buenas, ¿qué vas a tomar?'],      // what the app says (variant k, the same k on every turn)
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
- A slot group may carry its own answers too — `{ slot: 'number', t: 'Tres noches.', alt: ['Para tres noches.'] }` —
  besides the bare ones every slot takes (a number alone, the learner's name or place alone or in the course's
  "Me llamo Dani" sentences, a time alone or with its "at": *a las ocho, al mediodía; à huit heures; um acht Uhr;
  alle otto, all'una, a mezzogiorno; às oito, à uma, ao meio-dia*). A number or time in them may be any, a name or
  place the learner's own — also after a capitalised word that is no name: in "Di Tel Aviv." or "Aus Israel." the
  place alone is the slot ("Di Haifa."). Where an answer has two, the one that is all names is the learner's own:
  in "Aus Israel? Ich komme aus Berlin." it is Berlin ("Aus Israel? Ich komme aus Haifa.").
- App lines are audio only and may hold one or two unknown words; the task cue is in the interface language.
- **One variant per run.** A run picks one variant number and uses it on every turn: the k-th line of each turn's
  `app` belongs with the k-th line of the others (a price said fast in one turn is the same price said slowly in
  the next). Give every turn the same number of variants, or a single line (a turn with fewer wraps round).
- **Asking again is never a mistake.** On an ordinary turn, a repair phrase ("¿Puede repetir?", "Más despacio, por
  favor") has the line said again, slowly, at no cost (twice per turn at most).
- **A repair turn** (`repair: true`: the line comes fast, or hides a word the learner cannot know) is answered by
  its own `accept` groups and by the *ask-again* phrases of the course `repair` list — those whose English asks for
  a repeat or for slower speech. "How do you spell it?", "What does it mean?" or "One moment" do not answer it;
  a turn that hides an unknown word lists "What does it mean?" in its own `accept`. The line after a repair turn
  is said slowly.
- **`next` goes forward**, to a later turn; branches merge again by pointing on to the same turn. A turn without
  `next` (or a group it does not name) leads to the turn after it, and the last turn ends the scene. (A jump back
  is cut off: a run never takes more than twice as many turns as the scene has.)
- `model` is shown after two misses, to be said once; the scene goes on along the branch the model belongs to.
- `unlock`: the units whose words the models need — every word of each `model` is known once they are finished (as
  tools/known.mjs counts, in the usual order and on every goal's track), and no more: a scene that waits for a unit
  it does not need opens later than it could (fr-chemin opens after fr08, the directions; its repair turn takes fr01's
  "Plus lentement, s'il vous plaît."). App lines may hold words not taught yet.
- **What the learner sees after a slip.** A typed answer with a slip is taken and shown written right: the learner's
  own sentence with only the slip put right (their capital, their numbers; a listed question keeps its "?"; a form
  with a yes or no before a listed answer, or "and you?" after it, ends as Spanish, French… write it: "Sí, ¿tienes
  tiempo?", "Ça va, et toi ?"). A French elision missed ("de Israël") or one letter off in a word of the course
  ("fromaje") is a near miss: not taken, shown as "almost" with the answer written right and what was off, and the
  turn is tried again. List each answer with its own end mark, as it is written.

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
    region: 'ES',                 // optional: played only in voices of this country (two capital letters)
  },
];
```

- `region`: a contrast that only one country's speakers make. Spanish *z* / *s* (*caza* / *casa*) is heard
  only in voices from Spain (`'ES'`): in Latin American voices the two words sound the same, so the pair would be
  a trick. With `region`, the contrast is played only in installed voices of that country (`es-ES`), and it is
  left out on a phone that has none. Without it, any voice of the course's language will do.

## Words lane — `data/<id>-words.js`

Frequent words outside the units, each met inside a sentence the learner already knows (receptive only):

```js
export default [
  { key: 'mujer', t: 'mujer', en: 'woman', he: 'אישה', frame: 'Es una ___ muy simpática.', rank: 120, after: 'es05' },
];
```

- `key`: `[a-z0-9_]+`, unique in the file, never renamed (progress is stored under it, as `es-w:mujer`). Like an item's,
  it keeps its word: data/keys.json records it (`node tools/validate.mjs <id> --write-keys` once the word is published),
  and the validator then fails when the word under a key changes — give a new word a new key.
- `frame`: a sentence with one `___` where the word goes; every other word of it is known at `after` (validator).
- `rank`: the word's place in the frequency list (`tools/freq/<id>.txt`); take words from the coverage
  report's "most frequent subtitle forms not known yet, the words lane's counted".
- `after`: the unit whose items must all be met before the word comes (the earliest its frame allows); no word
  comes before the lane opens (below).

How the lane runs (js/engine.js): a word is understood, never said — one comprehension card, heard in its frame and
then recalled. The lane opens once ten units are finished (`WORDS_FROM_UNITS`, the first checkpoint's; any ten, every
item met): open from the first day, its words and their first reviews slowed the units in the first weeks, and
Spanish's connected listening in weeks 3–8 fell under a fifth (about 19.6%, simulated). Three words a day at most, on
top of the unit items, never in their place: the daily plan brings one, after the day's unit items, while answers go
well (80% right), while every review the lane has due fits in the plan, and while the reviews due are not piling up
(at most `WORDS_LOAD` = 1.25 times what the day holds). Its reviews do not count against the unit items' budget, and
take only the review slots the units' own reviews leave: a fresh lane card is weak and would otherwise come first,
leaving the units' reviews for the next day. More words come only once the day's own work is done — the plan, then
the packages' fillers (a re-listen first) — up to the three. Its words and reviews do share the session's minutes:
in a year at ten minutes a day (simulated, seeds 3/5/7) the lane brings 45–75 words, about 0.2 a day from month 3
(110–170 at fifteen minutes), and the unit items met by day 365 fall by about 4% (Spanish 480 against 500): the
extra ones a day brings when its plan runs out early. The lemmas met grow by 4–12% (Spanish about 425 against 380).

**Known words, strictly.** The validator's error check counts every word the other checks count (an item's accepted
wordings, every word of a speaker's label). A frame is also held to a stricter rule, reported as a note (not an
error) with the earliest unit where it would pass — move the word there, or change the frame. A word of the frame
counts only if the learner has been *shown* it when the word can come: when every item of `after` is met, or when
the lane opens if that is later (the tenth unit in teaching order, for a learner who takes them in order) — below,
"`after`" is that unit:

- the item targets of the units up to and including `after` — not their alternatives or homophones (an accepted
  answer is never shown unless the learner types it), with the course's `intl` words and numbers;
- the conversations of the units *before* `after` (a unit's own conversation unlocks the day after its last item,
  and the word may come first), and their culture notes;
- the `[[…]]` snippets of the patterns and item notes of the units up to and including `after`;
- the lane's earlier words: those it surely brings first — a smaller `rank` (the order it brings them in), able to
  come at the same unit or an earlier one — the word itself, not its frame. A word placed earlier with a larger
  `rank` does not count: the lane runs behind the units, and once both are open the smaller rank comes first;
- names: a capitalised word after the first of its sentence (not in German), and only the name part of a speaker's
  label — *Rossi* of "Signora Rossi", *Weber* of "Frau Weber"; nothing of "Una signora", "L'employée",
  "Cameriere" (a label's first word when it has several, a title, and a one-word label that is a word of the
  language which the course does not write as a name).

The check works on word forms: a word shown earlier in another meaning (Italian *mi dai*, you give, before *Dai!*,
come on) or a set phrase taught as one later (*mi fa male*, *ci vuole*) passes it. `SENSES` in tools/coverage.mjs
lists those found so far, each with the unit that teaches it; a frame (with its word in place) that holds one
earlier is a note too — in German *ihr* = you, to several friends (*habt ihr*, de28; before it only the formal *Ihr*,
your) and *ihr* = (to) her (*es geht ihr*, *zu ihr*, de29), *zu* + an adjective = too (*zu hoch*, de24), *zu* + a verb
(*viel zu tun*, de39) and *doch* softening a sentence (*Komm doch mit!*, de22; de14 teaches only the answer *Doch!*).
Add to it when a review finds another.

## Measuring a course

`node tools/validate.mjs <id> --coverage` prints, unit by unit in teaching order: new and total word forms,
estimated lemmas, the share of the 1,000 and 2,000 most frequent subtitle forms known, running-text coverage
(the share of all words heard in subtitles that are known), conversation words, and the 300 most frequent forms
still missing. The total gives two lemma estimates: with the alternatives (everything a learner meets), and in the
item targets alone, without names — the figure to quote as a course's size. Number words count as known (with
the Italian elided tens, *quarant'anni*). With a words lane, each row also gives the lane's words placed by then
and the forms, lemmas, top-1,000/2,000 shares and running-text coverage *with* them (`+`), and the total a line
"with the words lane": words understood in a known sentence, never said — beside the course's size, not in it.
The missing forms are then those neither the units nor the lane hold. Paste it into the commit message of a
content change.
