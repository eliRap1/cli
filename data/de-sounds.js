// Sounds: minimal-pair contrasts for ear training. Schema in data/FORMAT.md ("Sounds").
// Each pair differs in that one sound and nothing else, and both are real German. (mochte/möchte: the ch
// after ö is the soft one, as it always is after a front vowel — the vowel is the only real difference.)
// "ich/ach" in the roadmap is one sound in two places, never two words: what Hebrew and English speakers
// mix up is ch with sch, so that is the contrast here.
// until: by the teaching order of data/de.js (its `order`), not by the unit's number: de12 is the 10th unit
// taught, de10 the 12th. u/ü and o/ö are trained over the first ten units, long/short and ch/sch over two
// more.
// Still to do with real devices (ROADMAP §D): check that the installed voices keep each pair apart.
export default [
  {
    id: 'u-ue',
    label: { en: 'u or ü', he: 'u או ü' },
    tip: {
      en: 'ü is i said with the lips rounded and pushed forward; u is like the Hebrew u. Mütter (mothers), müsste (would have to), würde (would) need the ü.',
      he: 'ü היא i שנאמרת עם שפתיים מעוגלות ודחופות קדימה; ‏u היא כמו אוּ בעברית. ‏Mütter (אימהות), ‏müsste (היה צריך), ‏würde (היה) צריכות ü.',
    },
    pairs: [
      ['Mutter', 'Mütter'], ['Bruder', 'Brüder'], ['drucken', 'drücken'], ['fuhren', 'führen'], ['Tour', 'Tür'],
      ['Gute', 'Güte'], ['musste', 'müsste'], ['wurde', 'würde'], ['durfte', 'dürfte'], ['spulen', 'spülen'],
      ['Stuck', 'Stück'],
    ],
    until: 'de12',
  },
  {
    id: 'o-oe',
    label: { en: 'o or ö', he: 'o או ö' },
    tip: {
      en: 'ö is e said with rounded lips; o is like the Hebrew o. schon (already) and schön (beautiful), mochte (liked) and möchte (would like) differ only in it.',
      he: 'ö היא e שנאמרת עם שפתיים מעוגלות; ‏o היא כמו אוֹ בעברית. ‏schon (כבר) ו-schön (יפה), ‏mochte (אהב) ו-möchte (הייתי רוצה) נבדלות רק בה.',
    },
    pairs: [
      ['schon', 'schön'], ['konnte', 'könnte'], ['mochte', 'möchte'], ['Ofen', 'Öfen'], ['Bogen', 'Bögen'],
      ['lose', 'löse'], ['hohle', 'Höhle'], ['Vogel', 'Vögel'], ['Boden', 'Böden'], ['Kloster', 'Klöster'],
      ['Große', 'Größe'],
    ],
    until: 'de12',
  },
  {
    id: 'long-short',
    label: { en: 'Long or short vowel', he: 'תנועה ארוכה או קצרה' },
    tip: {
      en: 'A long vowel is held (Miete, Staat, den); a short one is clipped by the consonant after it (Mitte, Stadt, denn). A double consonant or two consonants after the vowel usually mean short.',
      he: 'תנועה ארוכה נמשכת (Miete, ‏Staat, ‏den); תנועה קצרה נקטעת בעיצור שאחריה (Mitte, ‏Stadt, ‏denn). עיצור כפול או שני עיצורים אחרי התנועה מסמנים בדרך כלל תנועה קצרה.',
    },
    pairs: [
      ['Miete', 'Mitte'], ['Staat', 'Stadt'], ['Höhle', 'Hölle'], ['Hüte', 'Hütte'], ['Kahn', 'kann'],
      ['Ofen', 'offen'], ['Wahl', 'Wall'], ['Saat', 'satt'], ['bieten', 'bitten'], ['den', 'denn'],
      ['wen', 'wenn'], ['ihn', 'in'], ['Beet', 'Bett'], ['Rate', 'Ratte'], ['kam', 'Kamm'],
    ],
    until: 'de10',
  },
  {
    id: 'ch-sch',
    label: { en: 'ch or sch', he: 'ch או sch' },
    tip: {
      en: 'After e, i, ä, ö, ü and consonants, ch is soft: the tongue as for the y of "yes", with breath through it (mich, Kirche) — not sch. After a, o, u, au it is the back sound of the Hebrew ח (lachen, rauchen). sch is like the Hebrew ש.',
      he: 'אחרי e, ‏i, ‏ä, ‏ö, ‏ü ואחרי עיצורים, ch רכה: הלשון כמו ב-י׳, והאוויר עובר דרכה (mich, ‏Kirche) — לא ש׳. אחרי a, ‏o, ‏u, ‏au היא הצליל האחורי של ח׳ (lachen, ‏rauchen). ‏sch היא כמו ש׳.',
    },
    pairs: [
      ['Kirche', 'Kirsche'], ['mich', 'misch'], ['Fichte', 'fischte'], ['Löcher', 'Löscher'], ['Wicht', 'wischt'],
      ['wachen', 'waschen'], ['tauchen', 'tauschen'], ['rauchen', 'rauschen'], ['Lachen', 'Laschen'], ['Mache', 'Masche'],
    ],
    until: 'de10',
  },
];
