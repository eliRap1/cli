// Sounds: minimal-pair contrasts for ear training. Schema in data/FORMAT.md ("Sounds").
// Each pair differs in that one sound and nothing else, and both are real Portuguese (Brazil). No "final
// l" contrast: in Brazil a final l is said like u (mal and mau sound the same), so there is nothing to
// hear apart. For the same reason no pair here may end in l: the course's words are played in every
// Portuguese voice of the device, Lisbon's too, where a final l is still an l (são/sal was dropped).
// r or rr: both words of a pair keep the same vowel — not mora/morra (mora has an open o, morra, from
// morrer, a closed one, like corra and coma).
// Still to do with real devices (ROADMAP §D): check that the installed voices keep each pair apart.
export default [
  {
    id: 'nasal',
    label: { en: 'Nasal or not', he: 'אפי או לא' },
    tip: {
      en: 'In ão, ã and in a vowel before m or n at the end of a syllable (sim, mundo), the vowel goes through the nose and no m or n is heard. pau, mau, mudo have no nasal sound.',
      he: 'ב-ão, ב-ã ובתנועה שלפני m או n בסוף הברה (sim, ‏mundo), התנועה עוברת דרך האף ולא שומעים m או n. ב-pau, ‏mau, ‏mudo אין צליל אפי.',
    },
    pairs: [
      ['pão', 'pau'], ['mão', 'mau'], ['lã', 'lá'], ['sim', 'si'],
      ['mundo', 'mudo'], ['lindo', 'lido'], ['tanto', 'tato'], ['manta', 'mata'], ['minto', 'mito'],
      ['cinta', 'cita'], ['bomba', 'boba'], ['lombo', 'lobo'], ['tumba', 'tuba'], ['cantar', 'catar'],
    ],
    until: 'pt10',
  },
  {
    id: 'open-closed',
    label: { en: 'Open or closed: ó/ô, é/ê', he: 'פתוחה או סגורה: ó/ô, ‏é/ê' },
    tip: {
      en: 'ó and é are open, the mouth wide (avó, pé); ô and ê are closed, the mouth almost shut (avô, pê). avó is grandmother, avô grandfather. ou is said like ô: sou, dou, vou.',
      he: 'ó ו-é פתוחות, הפה פתוח (avó, ‏pé); ‏ô ו-ê סגורות, הפה כמעט סגור (avô, ‏pê). ‏avó היא סבתא, ו-avô הוא סבא. ‏ou נאמרת כמו ô: sou, ‏dou, ‏vou.',
    },
    pairs: [
      ['avó', 'avô'], ['vovó', 'vovô'], ['pode', 'pôde'], ['só', 'sou'], ['dó', 'dou'],
      ['vó', 'vou'], ['pós', 'pôs'], ['forma', 'fôrma'], ['sé', 'sê'], ['pé', 'pê'],
    ],
    until: 'pt10',
  },
  {
    id: 'pais-pais',
    label: { en: 'pais or país: one syllable or two', he: 'pais או país: הברה אחת או שתיים' },
    tip: {
      en: 'An accent on i or u splits it from the vowel before: pa-ís (country) has two syllables, pais (parents) one. The same in verbs: sai (leaves), sa-í (I left).',
      he: 'סימן מעל i או u מפריד אותן מהתנועה שלפניהן: pa-ís (ארץ) הן שתי הברות, ו-pais (הורים) הברה אחת. כך גם בפעלים: sai (יוצא), ‏sa-í (יצאתי).',
    },
    pairs: [
      ['pais', 'país'], ['sai', 'saí'], ['cai', 'caí'], ['saia', 'saía'], ['caia', 'caía'],
      ['baia', 'baía'], ['doido', 'doído'], ['trai', 'traí'], ['atrai', 'atraí'], ['distribui', 'distribuí'],
      ['sabia', 'sábia'], ['secretaria', 'secretária'],
    ],
    until: 'pt10',
  },
  {
    id: 'r-rr',
    label: { en: 'r or rr', he: 'r או rr' },
    tip: {
      en: 'Between vowels a single r is one quick tap of the tongue (caro); rr is a breathy h or a throat sound like the Hebrew ח (carro). An r at the start of a word sounds like rr.',
      he: 'בין תנועות, r אחת היא נקישה מהירה אחת של הלשון (caro); ‏rr היא h נשופה או צליל גרוני כמו ח׳ (carro). ‏r בתחילת מילה נשמעת כמו rr.',
    },
    pairs: [
      ['caro', 'carro'], ['careta', 'carreta'], ['coro', 'corro'], ['era', 'erra'], ['fera', 'ferra'],
      ['muro', 'murro'], ['carinho', 'carrinho'], ['foro', 'forro'], ['vara', 'varra'], ['encerado', 'encerrado'],
      ['tora', 'torra'],
    ],
    until: 'pt10',
  },
];
