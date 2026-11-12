// Sounds: minimal-pair contrasts for ear training. Schema in data/FORMAT.md ("Sounds").
// Each pair differs in that one sound and nothing else (silent letters aside), and both are real French.
// Words a voice may read two ways on their own (est: "is" or "east", fait, pull) are left out.
// Still to do with real devices (ROADMAP §D): check that the installed voices keep each pair apart.
export default [
  {
    id: 'u-ou',
    label: { en: 'u or ou', he: 'u או ou' },
    tip: {
      en: 'u (tu) is i said with the lips rounded and pushed forward; ou (tout) is like the Hebrew u. Say i, keep the tongue where it is, round the lips: that is u.',
      he: 'u ‏(tu) היא i שנאמרת עם שפתיים מעוגלות ודחופות קדימה; ou ‏(tout) היא כמו אוּ בעברית. אמרו i, השאירו את הלשון במקום ועגלו את השפתיים: זו u.',
    },
    pairs: [
      ['tu', 'tout'], ['rue', 'roue'], ['dessus', 'dessous'], ['vu', 'vous'], ['bu', 'bout'],
      ['pur', 'pour'], ['su', 'sous'], ['lu', 'loup'], ['nu', 'nous'], ['du', 'doux'],
      ['russe', 'rousse'], ['bulle', 'boule'], ['sur', 'sourd'], ['jus', 'joue'], ['mule', 'moule'],
    ],
    until: 'fr10',
  },
  {
    id: 'nasals',
    label: { en: 'Nasal vowels: in, an, on', he: 'תנועות אפיות: in, ‏an, ‏on' },
    tip: {
      en: 'Three vowels go through the nose, and no n is heard: in (vin, pain) is an open e; an and en (vent, sans) an open a; on (vont, bon) a rounded o.',
      he: 'שלוש תנועות עוברות דרך האף, ולא שומעים n: ‏in ‏(vin, pain) היא e פתוחה; ‏an ו-en ‏(vent, sans) הן a פתוחה; ‏on ‏(vont, bon) היא o מעוגלת.',
    },
    pairs: [
      ['vin', 'vent'], ['vent', 'vont'], ['bon', 'banc'], ['banc', 'bain'], ['bain', 'bon'],
      ['lent', 'long'], ['sans', 'son'], ['temps', 'thon'], ['pain', 'pont'], ['plein', 'plan'],
      ['main', 'mon'], ['blanc', 'blond'], ['rond', 'rang'], ['faim', 'fond'], ['dent', 'don'],
    ],
    until: 'fr10',
  },
  {
    id: 'le-les',
    label: { en: 'le or les, deux or des', he: 'le או les, ‏deux או des' },
    tip: {
      en: 'One or several is often heard only in the little word: le, de, ce are short and relaxed; les, des, ces end in é. deux, ceux, jeu have eu: lips rounded as for o while saying é.',
      he: 'אחד או כמה נשמע לעיתים קרובות רק במילה הקטנה: le, ‏de, ‏ce קצרות ורפויות; ‏les, ‏des, ‏ces נגמרות ב-é. ב-deux, ‏ceux, ‏jeu יש eu: שפתיים מעוגלות כמו ל-o בזמן שאומרים é.',
    },
    pairs: [
      ['le', 'les'], ['de', 'des'], ['le prix', 'les prix'], ['le bus', 'les bus'], ['le livre', 'les livres'],
      ['le sac', 'les sacs'], ['ce soir', 'ces soirs'], ['ce mois', 'ces mois'], ['je le prends', 'je les prends'],
      ['il le voit', 'il les voit'], ['deux', 'des'], ['deux pommes', 'des pommes'], ['ceux', 'ces'],
      ['jeu', "j'ai"], ['feu', 'fée'], ['bleu', 'blé'],
    ],
    until: 'fr10',
  },
  {
    id: 'e-ai',
    label: { en: 'é or è', he: 'é או è' },
    tip: {
      en: 'é (été, parlé) is a closed e, the mouth almost shut; è, ai, ais (était, parlait) is an open e, the mouth wider. In verbs it is often all that tells done from was doing, or will from would.',
      he: 'é ‏(été, parlé) היא e סגורה, הפה כמעט סגור; ‏è, ‏ai, ‏ais ‏(était, parlait) הן e פתוחה, הפה פתוח יותר. בפעלים זה לעיתים קרובות ההבדל היחיד בין "עשה" ל"היה עושה", או בין עתיד לתנאי.',
    },
    pairs: [
      ['mes', 'mais'], ['ses', 'sait'], ['les', 'lait'], ['pré', 'prêt'], ['dé', 'dès'],
      ['épée', 'épais'], ['été', 'était'], ['allé', 'allait'], ['parlé', 'parlait'], ['mangé', 'mangeait'],
      ['chanté', 'chantait'], ["j'irai", "j'irais"], ['je serai', 'je serais'], ["j'aimerai", "j'aimerais"],
    ],
    until: 'fr12',
  },
];
