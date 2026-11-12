// Sounds: minimal-pair contrasts for ear training. Schema in data/FORMAT.md ("Sounds").
// Each pair differs in that one sound and nothing else, and both are real Italian. Pairs whose vowels
// also differ in standard Italian are left out (sete/sette, capello/cappello, polo/pollo: open and closed
// e or o), and so is casa/cassa (many voices say casa with a z sound).
// gli and gn have too few real minimal pairs for a round of their own.
// Still to do with real devices (ROADMAP §D): check that the installed voices keep each pair apart.
export default [
  {
    id: 'double',
    label: { en: 'Single or double consonant', he: 'עיצור יחיד או כפול' },
    tip: {
      en: 'A double consonant is held longer: ll and nn are drawn out (palla, nonno), and before a double p, t or c the mouth stays closed a moment longer (fatto, ecco). The vowel before it is shorter. It changes the word: nono is ninth, nonno is grandfather.',
      he: 'עיצור כפול מוחזק זמן ארוך יותר: ll ו-nn נמשכות (palla, ‏nonno), ולפני p, ‏t או c כפולות הפה נשאר סגור רגע ארוך יותר (fatto, ‏ecco). התנועה שלפניו קצרה יותר. זה משנה את המילה: nono הוא תשיעי, ו-nonno הוא סבא.',
    },
    pairs: [
      ['pala', 'palla'], ['nono', 'nonno'], ['caro', 'carro'], ['fato', 'fatto'], ['note', 'notte'],
      ['sono', 'sonno'], ['camino', 'cammino'], ['eco', 'ecco'], ['tuta', 'tutta'], ['pena', 'penna'],
      ['copia', 'coppia'], ['dita', 'ditta'], ['fumo', 'fummo'], ['cane', 'canne'], ['fata', 'fatta'],
      ['vano', 'vanno'], ['ala', 'alla'], ['pane', 'panne'],
    ],
    until: 'it10',
  },
  {
    id: 'c-ch',
    label: { en: 'ci or chi, gi or ghi', he: 'ci או chi, ‏gi או ghi' },
    tip: {
      en: 'Before i and e, c sounds like the English ch of "chip" and g like the j of "jet" (ricci, giro). An h after them keeps them hard, k and g (ricchi, ghiro).',
      he: 'לפני i ו-e, ‏c נשמעת כמו צ׳ ו-g כמו ג׳ (ricci, ‏giro). ‏h אחריהן משאירה אותן קשות, כמו ק ו-ג רגילה (ricchi, ‏ghiro).',
    },
    pairs: [
      ['ci', 'chi'], ['baci', 'bachi'], ['mance', 'manche'], ['pance', 'panche'], ['marce', 'marche'],
      ['ricci', 'ricchi'], ['spicci', 'spicchi'], ['Cina', 'china'], ['giro', 'ghiro'], ['agi', 'aghi'],
      ['magi', 'maghi'], ['giaccio', 'ghiaccio'],
    ],
    until: 'it10',
  },
  {
    id: 'stress',
    label: { en: 'Where the stress falls', he: 'איפה נופל הטעם' },
    tip: {
      en: 'A written accent on the last vowel puts the stress there: parlò (he spoke), papà (dad). Without it, most words are stressed on the one before last: parlo (I speak), papa (pope).',
      he: 'סימן מעל התנועה האחרונה מעביר אליה את הטעם: parlò (הוא דיבר), ‏papà (אבא). בלי סימן, רוב המילים מוטעמות בהברה שלפני האחרונה: parlo (אני מדבר), ‏papa (אפיפיור).',
    },
    pairs: [
      ['papa', 'papà'], ['parlo', 'parlò'], ['canto', 'cantò'], ['mangio', 'mangiò'], ['torno', 'tornò'],
      ['compro', 'comprò'], ['lavoro', 'lavorò'], ['guardo', 'guardò'], ['capito', 'capitò'], ['faro', 'farò'],
      ['meta', 'metà'], ['pero', 'però'],
    ],
    until: 'it12',
  },
];
