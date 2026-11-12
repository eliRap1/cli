// Sounds: minimal-pair contrasts for ear training. Schema in data/FORMAT.md ("Sounds").
// Each pair differs in that one sound and nothing else (written accents and spelling aside), and both
// are real Spanish. region: the contrast is played only in voices of that country (seseo: in Latin
// America z/c and s sound the same, and both pronunciations are correct).
// Still to do with real devices (ROADMAP §D): check that the installed voices keep each pair apart.
export default [
  {
    id: 'r-rr',
    label: { en: 'r or rr', he: 'r או rr' },
    tip: {
      en: 'Between vowels a single r is one quick tap of the tongue tip (pero); rr is a roll of several taps (perro). Both are made with the tip of the tongue; the Hebrew r is made in the throat.',
      he: 'בין תנועות, r אחת היא נקישה מהירה אחת של קצה הלשון (pero); ‏rr היא גלגול של כמה נקישות (perro). שתיהן נוצרות בקצה הלשון, ואילו ר׳ בעברית נוצרת בגרון.',
    },
    pairs: [
      ['pero', 'perro'], ['caro', 'carro'], ['para', 'parra'], ['pera', 'perra'], ['cero', 'cerro'],
      ['coro', 'corro'], ['foro', 'forro'], ['ahora', 'ahorra'], ['coral', 'corral'], ['careta', 'carreta'],
      ['perito', 'perrito'], ['enterado', 'enterrado'], ['encerado', 'encerrado'], ['jara', 'jarra'],
    ],
    until: 'es10',
  },
  {
    id: 'stress',
    label: { en: 'Where the stress falls', he: 'איפה נופל הטעם' },
    tip: {
      en: 'The written accent marks the stressed syllable: papá, habló. Without one, a word ending in a vowel, n or s is stressed on the one before last: papa, hablo. The stress can change the word (potato or dad) or the tense (I speak or he spoke).',
      he: 'הסימן מעל האות מראה את ההברה המוטעמת: papá, ‏habló. בלי סימן, מילה שנגמרת בתנועה, ב-n או ב-s מוטעמת בהברה שלפני האחרונה: papa, ‏hablo. הטעם יכול לשנות את המילה (תפוח אדמה או אבא) או את הזמן (אני מדבר או הוא דיבר).',
    },
    pairs: [
      ['papa', 'papá'], ['esta', 'está'], ['hablo', 'habló'], ['canto', 'cantó'], ['tomo', 'tomó'],
      ['paso', 'pasó'], ['llego', 'llegó'], ['trabajo', 'trabajó'], ['hable', 'hablé'], ['compro', 'compró'],
      ['público', 'publico'], ['número', 'numero'], ['término', 'termino'], ['sábana', 'sabana'], ['ánimo', 'animo'],
    ],
    until: 'es10',
  },
  {
    id: 'z-s',
    label: { en: 'z or s (Spain)', he: 'z או s (ספרד)' },
    tip: {
      en: 'In most of Spain, z and c before e or i sound like th in English "think": caza, cien. s is always s: casa, sien. In Latin America both sound like s, and that is correct there too.',
      he: 'ברוב ספרד, z ו-c לפני e או i נשמעות כמו th באנגלית (think): caza, ‏cien. ‏s היא תמיד ס: casa, ‏sien. באמריקה הלטינית שתיהן נשמעות כמו ס, וגם זה נכון.',
    },
    pairs: [
      ['casa', 'caza'], ['coser', 'cocer'], ['siento', 'ciento'], ['sien', 'cien'], ['sima', 'cima'],
      ['tasa', 'taza'], ['caso', 'cazo'], ['sumo', 'zumo'], ['serrar', 'cerrar'], ['poso', 'pozo'],
      ['masa', 'maza'], ['abrasar', 'abrazar'], ['casar', 'cazar'], ['rosa', 'roza'], ['losa', 'loza'],
    ],
    until: 'es10',
    region: 'ES',
  },
  {
    id: 'question',
    label: { en: 'Question or statement', he: 'שאלה או קביעה' },
    tip: {
      en: 'A yes/no question often has the same words as a statement: only the voice tells them apart. It rises at the end of a question and falls at the end of a statement.',
      he: 'שאלת כן/לא היא לעיתים קרובות אותן מילים כמו משפט רגיל: רק הקול מבדיל ביניהם. בסוף שאלה הקול עולה, ובסוף קביעה הוא יורד.',
    },
    pairs: [
      ['¿Habla español?', 'Habla español.'], ['¿Está aquí?', 'Está aquí.'], ['¿Tienes hambre?', 'Tienes hambre.'],
      ['¿Es caro?', 'Es caro.'], ['¿Vienes mañana?', 'Vienes mañana.'], ['¿Hay agua?', 'Hay agua.'],
      ['¿Es tu casa?', 'Es tu casa.'], ['¿Quieres café?', 'Quieres café.'], ['¿Está cerrado?', 'Está cerrado.'],
      ['¿Son las tres?', 'Son las tres.'], ['¿Vives aquí?', 'Vives aquí.'], ['¿Hablas inglés?', 'Hablas inglés.'],
    ],
    until: 'es10',
  },
];
