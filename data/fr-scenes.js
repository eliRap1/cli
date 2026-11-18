// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: heard app lines in everyday French (variant k of every turn belongs
// together), a task to do — never a sentence to translate —, natural wordings in `accept`, and a repair turn
// whose line comes fast. The course's repair phrases (fr.js `repair`) are accepted on every repair turn.

// Answers built from parts, for turns where people put the same few pieces together in many ways (a greeting, the
// answer, an "enchanté"): every choice of each part in turn ('' leaves the part out), joined with spaces, each
// sentence begun with a capital ("Bonjour, madame ! Je m'appelle Dani. Enchanté !").
const capital = (s) => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a, c) => a + c.toLocaleUpperCase('fr'));
const said = (...parts) => [...new Set(parts.reduce((acc, p) => acc.flatMap((a) => p.map((b) => [a, b].filter(Boolean).join(' '))), ['']).filter(Boolean).map(capital))];
const but = (list, t) => list.filter((x) => x !== t);

// fr-famille: lunch at Léa's parents' (fr11 the family, fr12 questions, fr15 likes). Her mother says vous; a man's
// and a woman's "enchanté(e)", "un ami / une amie" and "désolé(e)" are both listed.
const GREET_FAMILLE = ['', 'Bonjour !', 'Bonjour, madame !', 'Bonjour, Sophie !'];
const ME_FAMILLE = ["je m'appelle Dani.", 'je suis Dani.', "moi, c'est Dani."];
const NICE = ['', 'Enchanté !', 'Enchantée !'];
const MY_NAME_FAMILLE = [
  ...said(GREET_FAMILLE, [...ME_FAMILLE, 'je suis Dani, un ami de Léa.', 'je suis Dani, une amie de Léa.', "je suis Dani, l'ami de Léa.", "je suis Dani, l'amie de Léa.",
    "oui, je m'appelle Dani.", 'oui, je suis Dani.', "oui, c'est moi. Je m'appelle Dani.", 'mon nom est Dani.', "mon nom, c'est Dani."], NICE),
  ...said(['Enchanté !', 'Enchantée !', 'Enchanté, madame !', 'Enchantée, madame !', 'Bonjour, enchanté !', 'Bonjour, enchantée !'], ME_FAMILLE),
  'Dani.', 'Dani. Enchanté !', 'Dani. Enchantée !',
  ...said(['Bonjour, madame !'], ['Enchanté !', 'Enchantée !'], ME_FAMILLE),
  ...said(['', 'Bonjour !', 'Bonjour, madame !'], ["Je m'appelle Dani. Je suis un ami de Léa.", "Je m'appelle Dani. Je suis une amie de Léa.", "Moi, je m'appelle Dani."]),
  ...said(["Je m'appelle Dani.", 'Je suis Dani.'], ['Enchanté, madame !', 'Enchantée, madame !']),
];
// (your name and where you are from at once: she goes straight on, without asking where you are from)
// (fewer combinations than for the name alone: every answer listed here is weighed against what was said)
const MY_NAME_AND_PLACE_FAMILLE = [
  ...said(['', 'Bonjour !', 'Bonjour, madame !'], ME_FAMILLE, ["Je suis d'Israël.", "Je viens d'Israël.", 'Je suis de Tel Aviv.', "J'habite à Tel Aviv.",
    'Je suis de Tel Aviv, en Israël.', 'Je viens de Tel Aviv, en Israël.', "J'habite à Tel Aviv, en Israël."], ['', 'Enchanté !', 'Enchantée !']),
  ...said(['', 'Bonjour !', 'Bonjour, madame !'], ["je m'appelle Dani, je suis d'Israël.", "je m'appelle Dani et je suis d'Israël.", "je m'appelle Dani et je viens d'Israël.",
    "je suis Dani, d'Israël.", 'je suis Dani, de Tel Aviv.', "je m'appelle Dani, je suis de Tel Aviv."]),
  ...said(['Enchanté !', 'Enchantée !'], ["Je m'appelle Dani, je suis d'Israël.", "Je suis Dani, d'Israël."]),
  ...said(["Je m'appelle Dani, je suis d'Israël.", "Je suis Dani, d'Israël.", 'Je suis Dani, de Tel Aviv.'], ['Enchanté !', 'Enchantée !']),
];
// asking Thomas (a man of your age: tu or vous) how old his children are, with a hello in front or not
const HELLO_THOMAS = ['', 'Bonjour !', 'Bonjour, monsieur !', 'Bonjour, Thomas !', 'Bonjour, Bernard ! Bonjour, Thomas !', 'Salut, Thomas !', 'Salut !',
  'Enchanté !', 'Enchantée !', 'Bonjour ! Enchanté !', 'Bonjour ! Enchantée !', 'Bonjour, Thomas ! Enchanté !', 'Bonjour, Thomas ! Enchantée !', 'Enchanté, Thomas !', 'Enchantée, Thomas !'];
const HOW_OLD = ['Ils ont quel âge ?', 'Ils ont quel âge, les enfants ?', 'Les enfants ont quel âge ?', 'Et les enfants, ils ont quel âge ?', 'Quel âge ils ont ?', 'Quel âge ont-ils ?',
  'Quel âge ont les enfants ?', 'Ils ont quel âge, tes enfants ?', 'Tes enfants ont quel âge ?', 'Quel âge ont tes enfants ?', 'Ils ont quel âge, vos enfants ?',
  'Vos enfants ont quel âge ?', 'Quel âge ont vos enfants ?', 'Ils ont quel âge, ses enfants ?', 'Ses enfants ont quel âge ?',
  'Les enfants, ils ont quel âge ?', 'Tes enfants, ils ont quel âge ?', 'Vos enfants, ils ont quel âge ?', 'Quel âge ont-ils, les enfants ?'];
const SIBLINGS_FR = ['un frère.', 'une sœur.', 'deux frères.', 'deux sœurs.', 'un frère et une sœur.', 'une sœur et un frère.', 'deux frères et une sœur.',
  'deux sœurs et un frère.', 'un frère et deux sœurs.', 'une sœur et deux frères.', 'deux frères et deux sœurs.'];
const LIKE_CHEESE = [
  ...said(['', 'Oui,', 'Oh oui,', 'Ah oui,', 'Oui, oui,'], ["j'adore le fromage !", "j'aime beaucoup le fromage.", "j'aime le fromage.", "j'aime bien le fromage.", "j'adore ça !",
    "j'adore !", "j'aime beaucoup ça.", "j'aime beaucoup.", "j'aime bien.", "j'aime bien ça.", "j'adore le fromage français !", "j'aime le fromage français."]),
  "Moi aussi, j'adore le fromage !", "Oui ! Moi aussi, j'adore le fromage.", "Oui, moi aussi ! J'adore le fromage.", 'Oui, beaucoup !', 'Oui, beaucoup.',
  'Moi aussi !', 'Oui, moi aussi !', "Moi aussi, j'adore ça !", "Oui, moi aussi, j'adore ça !",
];
const NO_CHEESE = [
  ...said(['', 'Non,', 'Euh… non,', 'En fait,', 'Non, désolé,', 'Non, désolée,', 'Désolé,', 'Désolée,', 'Euh…'], ["je n'aime pas le fromage.", "je n'aime pas beaucoup le fromage.",
    "je n'aime pas ça.", "je n'aime pas beaucoup ça.", "je n'aime pas beaucoup."]),
  'Non, pas beaucoup.', 'Pas beaucoup.', 'Pas trop.', 'Non, pas trop.', 'Un peu.', 'Oui, un peu.', 'Non. Je préfère la pizza !', 'Pas beaucoup. Je préfère la pizza !',
];

export default [
  {
    id: 'fr-cafe',
    unlock: ['fr04', 'fr06'],
    title: { en: 'At the café', he: 'בבית הקפה' },
    role: { en: 'You are at a café in Bordeaux, ordering at the counter.', he: 'אתם בבית קפה בבורדו ומזמינים ליד הדלפק.' },
    turns: [
      {
        app: ['Bonjour ! Qu\'est-ce que je vous sers ?', 'Bonjour ! Vous désirez ?'],
        task: { en: 'Order a coffee for yourself — or two coffees, if a friend is with you.', he: 'הזמינו קפה לעצמכם — או שני קפה, אם חבר איתכם.' },
        accept: [
          'fr04:je_voudrais_un_cafe',
          { t: 'Un café, s\'il vous plaît.', alt: ['Bonjour, un café, s\'il vous plaît.', 'Je voudrais un café, s\'il vous plaît.', 'Un café sans sucre, s\'il vous plaît.', 'Un café, s\'il te plaît.', 'Un petit café, s\'il vous plaît.', 'Pour moi, un café.'] },
          'fr04:cafe_sans_sucre',
          'fr06:deux_cafes',
          { t: 'Deux cafés, s\'il vous plaît.', alt: ['Bonjour, deux cafés, s\'il vous plaît.', 'Deux cafés.', 'Je voudrais deux cafés.', 'Deux cafés, s\'il te plaît.'] },
        ],
        // two coffees: asked about the sugar
        next: { 3: 2, 4: 2 },
        model: 'Un café, s\'il vous plaît.',
      },
      {
        app: ['Et avec ceci ?', 'Avec ceci ?'],
        task: { en: 'Say no thanks, that is all.', he: 'אמרו לא תודה, זה הכול.' },
        accept: [
          { t: 'Non merci, c\'est tout.', alt: ['C\'est tout, merci.', 'Non, c\'est tout.', 'Non merci, ça va.', 'Ce sera tout, merci.', 'Non, merci. C\'est tout.', 'C\'est tout.'] },
          'fr01:non_merci',
        ],
        next: { 0: 3, 1: 3 },
        model: 'Non, merci.',
      },
      {
        app: ['Deux cafés. Avec du sucre ?', 'Très bien, deux cafés. Du sucre ?'],
        task: { en: 'Say you do not want sugar.', he: 'אמרו שאתם לא רוצים סוכר.' },
        accept: [
          { t: 'Sans sucre, s\'il vous plaît.', alt: ['Non, sans sucre.', 'Non merci, sans sucre.', 'Sans sucre, merci.', 'Non, sans sucre, s\'il vous plaît.', 'Sans sucre.', 'Pas de sucre, merci.'] },
          'fr01:non_merci',
        ],
        model: 'Sans sucre, s\'il vous plaît.',
      },
      {
        // said fast, as at a busy counter
        app: ['Voilà ! Alors, ça vous fait cinq euros, s\'il vous plaît.', 'Et voilà ! Ça fera six euros, s\'il vous plaît.'],
        task: { en: 'You did not catch the price. Ask them to repeat it.', he: 'לא קלטתם את המחיר. בקשו שיחזרו עליו.' },
        repair: true,
        accept: [
          { t: 'Pardon ? C\'est combien ?', alt: ['Pardon ?', 'Pardon, combien ?', 'C\'est combien ?', 'Combien ?', 'Vous pouvez répéter ?', 'Pouvez-vous répéter ?', 'Comment ?', 'Pardon, vous pouvez répéter ?', 'Pardon, je ne comprends pas.'] },
        ],
        model: 'Pardon ? C\'est combien ?',
      },
      {
        app: ['Cinq euros.', 'Six euros.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Merci, au revoir !', alt: ['Merci beaucoup, au revoir.', 'Voilà, merci.', 'Merci. Bonne journée !', 'Merci, bonne journée.', 'Au revoir, merci.', 'Merci, bonne journée, au revoir.'] },
          'fr01:merci_beaucoup',
          'fr01:merci',
          'fr01:au_revoir',
        ],
        model: 'Merci, au revoir !',
      },
    ],
  },
  {
    id: 'fr-chemin',
    // (after fr08, the unit of où est… ? and the directions: the repair turn takes fr01's "Plus lentement, s'il vous
    // plaît." and "Pardon ?", and fr09's phrases once they are taught — the scene no longer waits for fr09)
    // (the cost, simulated on seeds 3/5/7: at 10 minutes French scene turns in weeks 5–8 rise 19.7 → 24.3; at 5
    // minutes, whose reviews do not all fit on any day from month 4 on, 0.1–0.3 fewer exercises a day, so the cards
    // left due at a session's end in months 7–12 rise 78 → 100 — es and de are at 89 and 91; at 15 minutes
    // days ending early 1 → 1.7. Keeping scenes out of a full 5-minute session instead would leave it none at all.)
    unlock: ['fr08'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are in Lyon, looking for the way.', he: 'אתם בליון ומחפשים את הדרך.' },
    turns: [
      {
        app: ['Oui ? Je peux vous aider ?', 'Bonjour ! Vous êtes perdu ?'],
        task: { en: 'Excuse yourself and ask where the train station is — or the metro.', he: 'בקשו סליחה ושאלו איפה תחנת הרכבת — או המטרו.' },
        accept: [
          'fr08:ou_est_la_gare',
          { t: 'Excusez-moi, où est la gare ?', alt: ['Pardon, où est la gare ?', 'Bonjour, où est la gare, s\'il vous plaît ?', 'La gare, s\'il vous plaît ?', 'Excusez-moi, la gare, s\'il vous plaît ?', 'Où est la gare, s\'il vous plaît ?', 'Pardon, la gare ?'] },
          'fr08:ou_est_le_metro',
          { t: 'Le métro, s\'il vous plaît ?', alt: ['Bonjour, où est le métro ?', 'Où est le métro, s\'il vous plaît ?', 'Pardon, le métro ?', 'Excusez-moi, le métro, s\'il vous plaît ?'] },
        ],
        // the metro: close by, then the same goodbye
        next: { 2: 3, 3: 3 },
        model: 'Excusez-moi, où est la gare ?',
      },
      {
        // fast, with words the learner has not met (feu, deuxième, rue)
        app: ['La gare ? Alors, vous allez tout droit jusqu\'au feu, et après, c\'est la deuxième à gauche.', 'Ah, la gare… C\'est tout droit, puis la deuxième rue à gauche, après la pharmacie.'],
        task: { en: 'Too fast for you. Ask them to repeat, more slowly.', he: 'מהר מדי בשבילכם. בקשו שיחזרו, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Plus lentement, s\'il vous plaît.', alt: ['Vous pouvez répéter, plus lentement ?', 'Pardon, je ne comprends pas.', 'Vous parlez trop vite.', 'Encore une fois, s\'il vous plaît.', 'Pardon ?', 'Vous pouvez répéter ?', 'Pouvez-vous répéter, s\'il vous plaît ?'] },
        ],
        model: 'Plus lentement, s\'il vous plaît.',
      },
      {
        app: ['Tout droit, puis à gauche.', 'Tout droit… et après, à gauche.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'Tout droit, puis à gauche ?', alt: ['Tout droit et à gauche ?', 'Tout droit, et à gauche ?', 'Tout droit, puis à gauche.', 'Tout droit, et après à gauche ?', 'Tout droit et après à gauche.', 'Alors, tout droit, puis à gauche ?', 'D\'accord, tout droit et à gauche.', 'Tout droit, puis la deuxième à gauche ?'] },
        ],
        next: { 0: 4 },
        // (with what fr08 teaches: "puis" comes later)
        model: 'Tout droit, et à gauche ?',
      },
      {
        app: ['Le métro ? C\'est là, à droite.', 'Le métro est juste là, à droite.'],
        task: { en: 'Say the direction back, to check.', he: 'חזרו על הכיוון, כדי לוודא.' },
        accept: [
          { t: 'Là, à droite ?', alt: ['À droite ?', 'À droite.', 'D\'accord, à droite.', 'Le métro est à droite ?', 'Juste là, à droite ?'] },
        ],
        model: 'À droite ?',
      },
      {
        app: ['Voilà, c\'est ça.', 'Oui, c\'est ça.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Merci beaucoup, bonne journée !', alt: ['Merci beaucoup, au revoir !', 'Merci, au revoir.', 'Merci, bonne journée !', 'Super, merci !', 'D\'accord, merci. Au revoir !'] },
          'fr01:merci_beaucoup',
          'fr01:merci',
          'fr01:au_revoir',
        ],
        model: 'Merci beaucoup, au revoir !',
      },
    ],
  },
  {
    id: 'fr-famille',
    unlock: ['fr11', 'fr12', 'fr15'],
    title: { en: "Lunch at Léa's parents'", he: 'ארוחת צהריים אצל ההורים של לאה' },
    role: { en: "Your friend Léa has invited you to lunch with her family, at her parents' home in Lyon. Her mother opens the door. You have only just met: say vous to her.", he: 'החברה שלכם לאה הזמינה אתכם לארוחת צהריים עם המשפחה שלה, בבית של ההורים שלה בליון. אמא שלה פותחת את הדלת. רק עכשיו נפגשתם: פנו אליה ב-vous.' },
    turns: [
      {
        app: ['Bonjour ! Je suis Sophie, la mère de Léa. Et vous, vous êtes… ?', 'Ah, bonjour ! Moi, c\'est Sophie, la maman de Léa. Comment vous vous appelez ?'],
        task: { en: 'Greet her, and say your name.', he: 'ברכו אותה, ואמרו איך קוראים לכם.' },
        accept: [
          { slot: 'name', t: 'Bonjour, madame ! Je m\'appelle Dani.', alt: but(MY_NAME_FAMILLE, 'Bonjour, madame ! Je m\'appelle Dani.') },
          'fr02:je_mappelle',
          'fr02:je_suis',
          // (not a place slot: one here would also take a bare "Je suis d'Israël." for a name)
          { t: 'Bonjour, madame ! Je m\'appelle Dani. Je suis d\'Israël.', alt: but(MY_NAME_AND_PLACE_FAMILLE, 'Bonjour, madame ! Je m\'appelle Dani. Je suis d\'Israël.') },
        ],
        // name and where from at once: no "Vous venez d'où ?" after it
        next: { 3: 2 },
        model: 'Bonjour, madame ! Je m\'appelle Dani.',
      },
      {
        app: ['Enchantée ! Et vous venez d\'où ?', 'Enchantée ! Vous êtes d\'où ?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          { slot: 'place', t: 'Je suis d\'Israël.', alt: ['Je viens d\'Israël.', 'D\'Israël.', 'Moi, je suis d\'Israël.', 'Je suis de Tel Aviv.', 'Je viens de Tel Aviv.', 'De Tel Aviv.', 'Je suis d\'Israël, de Tel Aviv.', 'Je viens d\'Israël, de Tel Aviv.', 'Je suis de Tel Aviv, en Israël.', 'Je viens de Tel Aviv, en Israël.', 'D\'Israël, de Tel Aviv.', 'J\'habite à Tel Aviv.', 'J\'habite en Israël.', 'J\'habite à Tel Aviv, en Israël.', 'Je ne suis pas d\'ici. Je suis d\'Israël.'] },
          'fr02:je_suis_d_israel',
        ],
        model: 'Je suis d\'Israël.',
      },
      {
        // fast, with words the learner has not met (entrez, présente)
        app: ['Ah, très bien ! Entrez, entrez ! Alors, je vous présente Bernard, mon mari, et Thomas, le frère de Léa, avec ses deux enfants.', 'Très bien ! Entrez, entrez ! Bon, voilà Bernard, mon mari, et là, c\'est Thomas, le frère de Léa, avec sa fille et son fils.'],
        task: { en: 'She introduces everyone very fast. Ask her to say it again, more slowly.', he: 'היא מציגה את כולם מהר מאוד. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon ? Vous pouvez répéter, s\'il vous plaît ?', alt: ['Pardon ?', 'Pardon, vous pouvez répéter ?', 'Vous pouvez répéter ?', 'Vous pouvez répéter plus lentement ?', 'Vous pouvez répéter, plus lentement, s\'il vous plaît ?', 'Vous pouvez parler plus lentement ?', 'Vous pouvez parler plus lentement, s\'il vous plaît ?', 'Pardon, vous pouvez parler plus lentement ?', 'Pardon, plus lentement, s\'il vous plaît.', 'Pardon, je ne comprends pas.', 'Excusez-moi, vous pouvez répéter ?', 'Pardon, vous parlez trop vite pour moi.', 'Vous parlez trop vite !', 'Comment ?', 'Pardon, c\'est qui ?', 'C\'est qui ?'] },
          'fr09:vous_pouvez_repeter',
          'fr01:lentement_svp',
          'fr09:vous_parlez_trop_vite',
          'fr09:encore_une_fois',
        ],
        model: 'Plus lentement, s\'il vous plaît.',
      },
      {
        app: ['Voilà Bernard, mon mari. Et Thomas, le frère de Léa, avec ses deux enfants.', 'Bernard, c\'est mon mari. Et Thomas, c\'est le frère de Léa, avec sa fille et son fils.'],
        task: { en: "Say hello, and ask how old Thomas's children are.", he: 'אמרו שלום, ושאלו בני כמה הילדים של תומא.' },
        accept: [
          { t: 'Bonjour ! Ils ont quel âge, les enfants ?', alt: but(said(HELLO_THOMAS, HOW_OLD), 'Bonjour ! Ils ont quel âge, les enfants ?') },
        ],
        model: 'Bonjour ! Ils ont quel âge, les enfants ?',
      },
      {
        app: ['Huit ans et cinq ans ! Et vous, vous avez des frères et sœurs ?', 'Lucas a huit ans, et Emma, cinq ans. Et vous, vous avez des frères et sœurs ?'],
        task: { en: 'Say whether you have brothers or sisters, and how many.', he: 'אמרו אם יש לכם אחים או אחיות, וכמה.' },
        accept: [
          // (a number slot: "trois frères" is as right as "deux")
          { slot: 'number', t: 'Oui, j\'ai un frère et une sœur.', alt: but([...said(['', 'Oui,'], ['j\'ai'], SIBLINGS_FR), ...said(['', 'Oui,'], SIBLINGS_FR), 'Oui, deux.', 'Oui, trois.', 'Oui, j\'ai une sœur. Elle habite à Tel Aviv.', 'Oui, j\'ai un frère. Il habite à Tel Aviv.', ...said(['', 'Oui,'], ['j\'ai une sœur. Elle s\'appelle Noa.', 'j\'ai une sœur, Noa.', 'j\'ai un frère. Il s\'appelle Hugo.', 'j\'ai un frère, Hugo.'])], 'Oui, j\'ai un frère et une sœur.') },
          'fr11:un_frere_et_une_soeur',
          { t: 'Non, je n\'ai pas de frères et sœurs.', alt: ['Non, je n\'ai pas de frère.', 'Non, je n\'ai pas de sœur.', 'Non, je n\'ai pas de frères.', 'Je n\'ai pas de frères et sœurs.', 'Non, je n\'ai pas de frère ni de sœur.', 'Non, pas de frères et sœurs.', 'Non, je suis fils unique.', 'Non, je suis fille unique.', 'Non.'] },
        ],
        model: 'Oui, j\'ai un frère et une sœur.',
      },
      {
        app: ['Bon, à table ! Bon appétit !', 'Allez, on mange ! Bon appétit !'],
        task: { en: 'Thank her, and wish her the same.', he: 'הודו לה, ואחלו גם לה בתיאבון.' },
        accept: [
          'fr31:merci_vous_aussi',
          { t: 'Merci, bon appétit !', alt: ['Bon appétit !', 'Merci ! Bon appétit !', 'Merci beaucoup ! Bon appétit !', 'Merci, madame ! Bon appétit !', 'Bon appétit, merci !', 'Merci, vous aussi ! Bon appétit !', 'Merci beaucoup, vous aussi !', 'Merci, madame, vous aussi !', 'Merci, à vous aussi !', 'Bon appétit à vous aussi !', 'Merci, bon appétit à vous aussi !', 'Merci, bon appétit à vous !', 'Vous aussi !', 'Vous aussi, merci !'] },
          'fr31:bon_appetit',
        ],
        model: 'Merci, vous aussi !',
      },
      {
        app: ['Et le fromage, vous aimez ? Ici, à Lyon, on adore ça !', 'Vous aimez le fromage ? Ici, on adore le fromage !'],
        task: { en: 'Say whether you like cheese.', he: 'אמרו אם אתם אוהבים גבינה.' },
        accept: [
          'fr15:j_adore_le_fromage',
          { t: 'Oui, j\'adore le fromage !', alt: but(LIKE_CHEESE, 'Oui, j\'adore le fromage !') },
          { t: 'Non, je n\'aime pas le fromage.', alt: but(NO_CHEESE, 'Non, je n\'aime pas le fromage.') },
        ],
        model: 'Oui, j\'adore le fromage !',
      },
    ],
  },
  {
    id: 'fr-marche',
    // (no fr19: nothing of it is asked here, and the travel track, which skips it, opens the scene too)
    unlock: ['fr10', 'fr21', 'fr22'],
    title: { en: 'At the market', he: 'בשוק' },
    role: { en: 'It is Saturday morning at the market in Lyon. You are at a farmer\'s stall.', he: 'שבת בבוקר בשוק בליון. אתם ליד דוכן של חקלאי.' },
    turns: [
      {
        app: ['Bonjour ! Qu\'est-ce que vous voulez ?', 'Bonjour, bonjour ! Alors, qu\'est-ce que je vous mets ?'],
        task: { en: 'Ask for a kilo of tomatoes — or two kilos, if you are cooking for friends.', he: 'בקשו קילו עגבניות — או שני קילו, אם אתם מבשלים לחברים.' },
        accept: [
          'fr21:un_kilo_de_tomates',
          { slot: 'number', t: 'Un kilo de tomates, s\'il vous plaît.', alt: ['Deux kilos de tomates, s\'il vous plaît.', 'Bonjour, un kilo de tomates, s\'il vous plaît.', 'Bonjour, deux kilos de tomates, s\'il vous plaît.', 'Je voudrais un kilo de tomates, s\'il vous plaît.', 'Je voudrais deux kilos de tomates, s\'il vous plaît.', 'J\'aimerais un kilo de tomates, s\'il vous plaît.', 'Un kilo de tomates.', 'Deux kilos de tomates.', 'Je voudrais un kilo de tomates.', 'Je voudrais deux kilos de tomates.', 'Des tomates, s\'il vous plaît. Un kilo.', 'Bonjour, je voudrais un kilo de tomates, s\'il vous plaît.', 'Bonjour, je voudrais deux kilos de tomates, s\'il vous plaît.', 'Bonjour, je voudrais un kilo de tomates.', 'Bonjour, je voudrais deux kilos de tomates.', 'J\'aimerais deux kilos de tomates, s\'il vous plaît.'] },
        ],
        model: 'Un kilo de tomates, s\'il vous plaît.',
      },
      {
        app: ['Voilà les tomates. Et avec ceci ?', 'Et voilà ! Avec ceci ?'],
        task: { en: 'Ask whether they have eggs — or say that is all.', he: 'שאלו אם יש להם ביצים — או אמרו שזה הכול.' },
        accept: [
          'fr21:vous_avez_des_oeufs',
          { t: 'Vous avez des œufs ?', alt: ['Vous avez des œufs, s\'il vous plaît ?', 'Et des œufs, vous avez ?', 'Vous avez aussi des œufs ?', 'Et vous avez des œufs ?', 'Je voudrais des œufs, s\'il vous plaît.', 'Des œufs, s\'il vous plaît.', 'Et des œufs ?', 'Il y a des œufs ?', 'Est-ce qu\'il y a des œufs ?'] },
          'fr21:c_est_tout_merci',
          { t: 'Non, c\'est tout, merci.', alt: ['C\'est tout.', 'Non merci, c\'est tout.', 'Non, c\'est tout.', 'Non, merci. C\'est tout.', 'Non, ça va, merci.', 'Ce sera tout, merci.'] },
          'fr01:non_merci',
        ],
        // that is all: straight to the price
        next: { 2: 4, 3: 4, 4: 4 },
        model: 'Vous avez des œufs ?',
      },
      {
        // (goûtez: a word the learner has not met; "fromage" and the gist are enough)
        app: ['Des œufs ? Ah non, désolé, pas aujourd\'hui. Mais j\'ai du très bon fromage !', 'Ah, les œufs, c\'est fini pour aujourd\'hui. Mais goûtez le fromage, il est très bon !'],
        // (not "say that is a pity": Dommage comes with fr16, after this scene on the travel track — it is taken all the same)
        task: { en: 'No eggs today. Ask for a piece of cheese instead.', he: 'אין ביצים היום. בקשו במקום זה חתיכת גבינה.' },
        accept: [
          { t: 'Dommage. Un morceau de fromage, alors.', alt: ['C\'est dommage. Un morceau de fromage, s\'il vous plaît.', 'Dommage ! Alors, un morceau de fromage, s\'il vous plaît.', 'Dommage. Un morceau de fromage, s\'il vous plaît.', 'C\'est dommage. Alors, un morceau de fromage.', 'Ah, dommage. Un morceau de fromage, alors.', 'D\'accord. Un morceau de fromage, s\'il vous plaît.', 'Alors, un morceau de fromage, s\'il vous plaît.', 'Un morceau de fromage, alors.', 'Dommage. Je voudrais un morceau de fromage, s\'il vous plaît.', 'C\'est dommage. Je voudrais un morceau de fromage, alors.', 'Dommage ! Je voudrais un morceau de fromage, alors.', 'Ah, c\'est dommage. Un morceau de fromage, s\'il vous plaît.', 'D\'accord, un morceau de fromage.'] },
          'fr21:un_morceau_de_fromage',
        ],
        model: 'Un morceau de fromage, s\'il vous plaît.',
      },
      {
        app: ['Voilà ! C\'est tout ?', 'Et voilà, un beau morceau. Ce sera tout ?'],
        task: { en: 'Say yes, that is all, and ask how much it comes to.', he: 'אמרו שכן, זה הכול, ושאלו כמה זה יוצא.' },
        accept: [
          { t: 'Oui, c\'est tout. Ça fait combien ?', alt: ['Oui, c\'est tout, merci. Ça fait combien ?', 'C\'est tout, merci. Ça fait combien ?', 'Oui, merci. Ça fait combien ?', 'Oui, c\'est tout. C\'est combien ?', 'Oui, c\'est tout. Combien ça fait ?', 'Oui, ça fait combien en tout ?', 'C\'est tout. Ça fait combien ?', 'Oui. Ça fait combien ?', 'C\'est tout, merci. Combien ça fait ?', 'Oui, c\'est tout, merci. C\'est combien ?', 'Oui. Combien ?', 'C\'est tout. Combien ?', 'Combien ?'] },
          'fr21:ca_fait_combien',
          'fr06:c_est_combien',
        ],
        model: 'Oui, c\'est tout. Ça fait combien ?',
      },
      {
        // said fast, as at a busy stall
        app: ['Alors, ça vous fait sept euros quatre-vingt-dix, s\'il vous plaît.', 'Bon, alors, ça nous fait douze euros soixante-quinze, s\'il vous plaît.'],
        task: { en: 'That went by fast. Ask them to say the price again.', he: 'זה עבר מהר. בקשו שיגידו שוב את המחיר.' },
        repair: true,
        accept: [
          { t: 'Pardon ? Ça fait combien ?', alt: ['Pardon ?', 'Pardon, combien ?', 'Combien ?', 'Pardon, c\'est combien ?', 'Ça fait combien ?', 'Vous pouvez répéter ?', 'Pardon, vous pouvez répéter ?', 'Pardon, je n\'ai pas compris.', 'Comment ?'] },
          'fr09:vous_pouvez_repeter',
        ],
        model: 'Pardon ? Ça fait combien ?',
      },
      {
        app: ['Sept euros quatre-vingt-dix.', 'Douze euros soixante-quinze.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'fr22:je_peux_payer_par_carte',
          { t: 'Je peux payer par carte ?', alt: ['D\'accord. Je peux payer par carte ?', 'Merci. Je peux payer par carte ?', 'Je peux payer par carte, s\'il vous plaît ?', 'Vous prenez la carte ?', 'Par carte, ça va ?', 'Par carte, c\'est possible ?'] },
        ],
        model: 'Je peux payer par carte ?',
      },
      {
        // under ten euros, many stalls take no card: the run with the smaller sum hears a no
        app: ['Ah non, désolé : la carte, c\'est à partir de dix euros.', 'Oui, bien sûr, pas de problème. Allez-y.'],
        task: { en: 'Pay as they ask — cash or card — then thank them and say goodbye.', he: 'שלמו כמו שמבקשים — מזומן או כרטיס — ואז הודו ואמרו להתראות.' },
        accept: [
          { t: 'Merci, au revoir !', alt: ['D\'accord. Merci, au revoir !', 'Pas de problème. Merci, au revoir !', 'Voilà. Merci, au revoir !', 'D\'accord, voilà. Merci, au revoir !', 'Voilà, merci. Bonne journée !', 'Ah, d\'accord. Voilà. Merci, au revoir.', 'Voilà. Merci beaucoup, bonne journée !', 'Merci, bonne journée !', 'Merci beaucoup, au revoir !', 'Voilà, merci.'] },
          'fr01:merci_beaucoup',
          'fr01:au_revoir',
          'fr01:merci',
        ],
        model: 'Merci, au revoir !',
      },
    ],
  },
  {
    id: 'fr-billet',
    unlock: ['fr14', 'fr22', 'fr23'],
    title: { en: 'A train ticket', he: 'כרטיס לרכבת' },
    role: { en: 'You are at the ticket office of the Gare de Lyon, in Paris, and want to go to Annecy, in the Alps. The clerk speaks formally (vous).', he: 'אתם בקופה של תחנת גאר דה ליון בפריז, ורוצים לנסוע לאנסי, באלפים. הפקידה מדברת בלשון רשמית (vous).' },
    turns: [
      {
        app: ['Bonjour ! Je vous écoute.', 'Bonjour. C\'est pour aller où ?'],
        task: { en: 'Ask for a ticket to Annecy — or first ask what time the next train leaves.', he: 'בקשו כרטיס לאנסי — או קודם שאלו מתי יוצאת הרכבת הבאה.' },
        accept: [
          { slot: 'number', t: 'Un billet pour Annecy, s\'il vous plaît.', alt: ['Bonjour, un billet pour Annecy, s\'il vous plaît.', 'Je voudrais un billet pour Annecy, s\'il vous plaît.', 'Deux billets pour Annecy, s\'il vous plaît.', 'Je voudrais deux billets pour Annecy.', 'Un billet pour Annecy.', 'Deux billets pour Annecy.', 'Pour Annecy, s\'il vous plaît.', 'Je voudrais un billet pour Annecy.', 'Bonjour, je voudrais un billet pour Annecy.', 'Bonjour, je voudrais deux billets pour Annecy, s\'il vous plaît.'] },
          { t: 'Le prochain train pour Annecy part à quelle heure ?', alt: ['Bonjour, le prochain train pour Annecy part à quelle heure ?', 'Le prochain train pour Annecy, c\'est à quelle heure ?', 'À quelle heure part le prochain train pour Annecy ?', 'Le train pour Annecy part à quelle heure ?', 'À quelle heure part le train pour Annecy ?', 'Il y a un train pour Annecy à quelle heure ?', 'Il part à quelle heure, le prochain train pour Annecy ?', 'Le prochain train pour Annecy, s\'il vous plaît ?', 'Le prochain train pour Annecy, c\'est quand ?', 'Il est à quelle heure, le prochain train pour Annecy ?'] },
          { slot: 'number', t: 'Un aller-retour pour Annecy, s\'il vous plaît.', alt: ['Bonjour, un aller-retour pour Annecy, s\'il vous plaît.', 'Je voudrais un aller-retour pour Annecy, s\'il vous plaît.', 'Deux allers-retours pour Annecy, s\'il vous plaît.', 'Bonjour, deux allers-retours pour Annecy, s\'il vous plaît.', 'Un aller-retour pour Annecy.', 'Un aller simple pour Annecy, s\'il vous plaît.', 'Bonjour, un aller simple pour Annecy, s\'il vous plaît.'] },
        ],
        // the time first: told the next train, then asked for the ticket; return or one way said already: not asked
        next: { 1: 2, 2: 3 },
        model: 'Un billet pour Annecy, s\'il vous plaît.',
      },
      {
        app: ['Pour Annecy… Aller simple ou aller-retour ?', 'Très bien. Un aller simple ou un aller-retour ?'],
        task: { en: 'Ask for a return ticket — or one way, if you are staying there.', he: 'בקשו כרטיס הלוך ושוב — או רק הלוך, אם אתם נשארים שם.' },
        accept: [
          'fr23:un_aller_retour',
          { t: 'Aller-retour, s\'il vous plaît.', alt: ['Un aller-retour.', 'Aller-retour.', 'Aller-retour, merci.', 'Deux allers-retours, s\'il vous plaît.'] },
          { t: 'Un aller simple, s\'il vous plaît.', alt: ['Aller simple, s\'il vous plaît.', 'Un aller simple.', 'Aller simple.', 'Aller simple, merci.', 'Deux allers simples, s\'il vous plaît.'] },
        ],
        next: { 0: 3, 1: 3, 2: 3 },
        model: 'Un aller-retour, s\'il vous plaît.',
      },
      {
        app: ['Il y a un train à dix heures et quart. Je vous fais un billet ?', 'Le prochain part à onze heures et demie. Vous voulez un billet ?'],
        task: { en: 'Say yes, and ask for a return ticket — or two, if a friend is with you.', he: 'אמרו כן, ובקשו כרטיס הלוך ושוב — או שניים, אם חבר איתכם.' },
        accept: [
          { slot: 'number', t: 'Oui, un aller-retour, s\'il vous plaît.', alt: ['Oui, deux allers-retours, s\'il vous plaît.', 'Oui, s\'il vous plaît. Un aller-retour.', 'Oui, un aller-retour pour Annecy, s\'il vous plaît.', 'Oui, un billet aller-retour, s\'il vous plaît.', 'Oui, deux billets aller-retour, s\'il vous plaît.', 'Oui, merci. Un aller-retour.', 'Oui, un aller-retour.', 'Oui, deux allers-retours.', 'Oui, deux billets, s\'il vous plaît.', 'Oui, un billet aller-retour.', 'Oui, deux billets aller-retour.'] },
          'fr23:un_aller_retour',
        ],
        model: 'Oui, un aller-retour, s\'il vous plaît.',
      },
      {
        app: ['Alors, c\'est le train de dix heures et quart.', 'Alors, c\'est le train de onze heures et demie.'],
        task: { en: 'Say OK, and ask whether it is direct.', he: 'אמרו בסדר, ושאלו אם זו רכבת ישירה.' },
        accept: [
          { t: 'Oui, d\'accord. C\'est direct ?', alt: ['Oui, ça me va. C\'est direct ?', 'Oui. C\'est direct ?', 'Oui, ça marche. C\'est direct ?', 'Oui, d\'accord. Il est direct ?', 'Oui, très bien. C\'est direct ?', 'Oui, merci. C\'est direct ?', 'D\'accord. C\'est direct ?', 'Ça me va. C\'est un train direct ?', 'Oui. Il est direct ?', 'C\'est un train direct ?', 'Le train est direct ?'] },
          'fr23:c_est_direct',
        ],
        model: 'Oui, d\'accord. C\'est direct ?',
      },
      {
        // a word the learner cannot know (correspondance): asking what it means answers the turn
        app: ['Non, il n\'est pas direct : vous avez une correspondance à Lyon.', 'Ah non, ce n\'est pas direct. Il y a une correspondance à Lyon Part-Dieu.'],
        task: { en: 'There is a word you do not know. Ask what it means.', he: 'יש מילה שאתם לא מכירים. שאלו מה פירושה.' },
        repair: true,
        accept: [
          { t: 'Pardon, ça veut dire quoi, correspondance ?', alt: ['Correspondance ? Ça veut dire quoi ?', 'Ça veut dire quoi, correspondance ?', 'Qu\'est-ce que ça veut dire, correspondance ?', 'C\'est quoi, une correspondance ?', 'Une correspondance ? C\'est quoi ?', 'Une correspondance ? Ça veut dire quoi ?', 'Pardon, qu\'est-ce que ça veut dire ?', 'Pardon, ça veut dire quoi ?', 'Pardon, je ne connais pas ce mot.', 'Une correspondance ?'] },
          'fr09:ca_veut_dire_quoi',
          'fr09:je_ne_connais_pas_ce_mot',
          'fr09:c_est_quoi_ca',
        ],
        model: 'Pardon, ça veut dire quoi ?',
      },
      {
        app: ['Ça veut dire que vous changez de train à Lyon.', 'Une correspondance : vous devez changer de train à Lyon.'],
        task: { en: 'Now you understand. Say OK, and ask how much it is.', he: 'עכשיו הבנתם. אמרו בסדר, ושאלו כמה זה עולה.' },
        accept: [
          { t: 'Ah, d\'accord. C\'est combien ?', alt: ['D\'accord. C\'est combien ?', 'Ah, je vois. C\'est combien ?', 'D\'accord, merci. C\'est combien ?', 'Ah, d\'accord. Ça fait combien ?', 'D\'accord. Ça fait combien ?', 'D\'accord. Ça coûte combien ?', 'Je vois. Ça coûte combien ?', 'Pas de problème. C\'est combien ?', 'Ah bon. C\'est combien ?', 'Ah, d\'accord. Ça coûte combien ?', 'Ah, je vois. Ça coûte combien ?', 'D\'accord. Combien ça coûte ?', 'Ah, d\'accord. Combien ça coûte ?', 'D\'accord. Et c\'est combien ?', 'Je vois. C\'est combien ?'] },
          'fr06:c_est_combien',
          'fr21:ca_fait_combien',
        ],
        model: 'Ah, d\'accord. C\'est combien ?',
      },
      {
        app: ['Alors, ça fait quatre-vingt-dix-huit euros.', 'Ça vous fait soixante-quatorze euros, s\'il vous plaît.'],
        task: { en: 'Say OK, and ask what time the train gets to Annecy.', he: 'אמרו בסדר, ושאלו באיזו שעה הרכבת מגיעה לאנסי.' },
        accept: [
          { t: 'D\'accord. Le train arrive à quelle heure à Annecy ?', alt: ['D\'accord. Il arrive à quelle heure à Annecy ?', 'D\'accord. On arrive à quelle heure à Annecy ?', 'D\'accord. Le train arrive à quelle heure ?', 'D\'accord, voilà. Le train arrive à quelle heure ?', 'Le train arrive à quelle heure à Annecy ?', 'Le train arrive à quelle heure ?', 'Il arrive à quelle heure à Annecy ?', 'Il arrive à quelle heure ?', 'On arrive à quelle heure à Annecy ?', 'À quelle heure arrive le train à Annecy ?', 'À quelle heure on arrive à Annecy ?', 'Et le train arrive à quelle heure ?', 'Le train arrive à Annecy à quelle heure ?', 'D\'accord. Le train arrive à Annecy à quelle heure ?', 'Il arrive à Annecy à quelle heure ?', 'D\'accord. Il arrive à Annecy à quelle heure ?', 'Le train arrive quand à Annecy ?', 'Il arrive quand ?', 'D\'accord. Il arrive quand ?'] },
        ],
        model: 'D\'accord. Le train arrive à quelle heure à Annecy ?',
      },
      {
        app: ['À quatorze heures dix. Bon voyage !', 'Il arrive à quinze heures vingt. Bon voyage !'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Merci beaucoup. Au revoir !', alt: ['Merci, au revoir !', 'Merci beaucoup, bonne journée !', 'Merci, bonne journée !', 'Super, merci ! Au revoir.', 'D\'accord, merci. Au revoir !', 'Merci beaucoup, madame. Au revoir !', 'Merci, madame. Bonne journée !', 'Merci, madame. Au revoir !'] },
          'fr01:merci_beaucoup',
          'fr01:merci',
          'fr01:au_revoir',
        ],
        model: 'Merci beaucoup. Au revoir !',
      },
    ],
  },
  {
    id: 'fr-pharmacie',
    unlock: ['fr14', 'fr20', 'fr22', 'fr24'],
    title: { en: 'At the pharmacy', he: 'בבית המרקחת' },
    role: { en: 'You are in a pharmacy in Nice and do not feel well. The pharmacist speaks formally (vous).', he: 'אתם בבית מרקחת בניס ולא מרגישים טוב. הרוקחת מדברת בלשון רשמית (vous).' },
    turns: [
      {
        app: ['Bonjour ! Je peux vous aider ?', 'Bonjour. Qu\'est-ce qui ne va pas ?'],
        task: { en: 'Say you have a sore throat — or a headache, if you prefer.', he: 'אמרו שכואב לכם הגרון — או הראש, אם תעדיפו.' },
        accept: [
          // since when, said already: the pharmacist goes on to the fever
          { t: 'J\'ai mal à la gorge depuis hier.', alt: ['J\'ai mal à la tête depuis hier.', 'J\'ai mal à la gorge depuis ce matin.', 'J\'ai mal à la tête depuis ce matin.', 'J\'ai mal à la gorge depuis hier soir.', 'J\'ai mal à la tête depuis hier soir.', 'Bonjour, j\'ai mal à la gorge depuis hier.', 'Bonjour, j\'ai mal à la tête depuis hier.', 'J\'ai mal à la gorge depuis deux jours.', 'J\'ai mal à la tête depuis deux jours.', 'J\'ai mal à la gorge depuis trois jours.', 'J\'ai mal à la tête depuis trois jours.', 'Bonjour, j\'ai mal à la gorge depuis deux jours.', 'Bonjour, j\'ai mal à la tête depuis deux jours.'] },
          'fr24:j_ai_mal_a_la_gorge',
          'fr24:j_ai_mal_a_la_tete',
          { t: 'Bonjour, j\'ai mal à la gorge.', alt: ['Bonjour, j\'ai mal à la tête.', 'J\'ai très mal à la gorge.', 'J\'ai très mal à la tête.', 'J\'ai un peu mal à la gorge.', 'J\'ai un peu mal à la tête.', 'Je suis malade. J\'ai mal à la gorge.', 'Je suis malade. J\'ai mal à la tête.', 'Vous avez quelque chose contre le mal de gorge ?', 'J\'ai mal à la gorge et à la tête.', 'J\'ai mal à la tête et à la gorge.'] },
          'fr24:quelque_chose_contre_le_mal_de_tete',
        ],
        next: { 0: 2 },
        model: 'J\'ai mal à la gorge.',
      },
      {
        app: ['Depuis quand ?', 'Ah. Et ça fait mal depuis quand ?'],
        task: { en: 'Say since when: yesterday, this morning — or a few days.', he: 'אמרו ממתי: מאתמול, מהבוקר — או כבר כמה ימים.' },
        accept: [
          { t: 'Depuis hier.', alt: ['Depuis hier soir.', 'Depuis hier matin.', 'Depuis ce matin.', 'Depuis lundi.', 'Depuis mardi.', 'Depuis mercredi.', 'Depuis jeudi.', 'Depuis vendredi.', 'Depuis samedi.', 'Depuis dimanche.', 'J\'ai mal depuis hier.', 'J\'ai mal depuis ce matin.', 'Ça fait mal depuis hier.', 'Hier.', 'Hier soir.', 'Ce matin.'] },
          { slot: 'number', t: 'Depuis deux jours.', alt: ['Depuis trois jours.', 'J\'ai mal depuis deux jours.', 'Ça fait mal depuis deux jours.'] },
        ],
        model: 'Depuis hier.',
      },
      {
        app: ['Et vous avez de la fièvre ?', 'D\'accord. Vous avez de la fièvre ?'],
        task: { en: 'Say you have a bit of a fever — or that you have none.', he: 'אמרו שיש לכם קצת חום — או שאין לכם חום.' },
        accept: [
          'fr24:j_ai_de_la_fievre_depuis_hier',
          { t: 'Oui, un peu.', alt: ['Oui, j\'ai un peu de fièvre.', 'Oui, un peu de fièvre.', 'Oui, j\'ai de la fièvre.', 'Oui, depuis hier.', 'Oui, depuis ce matin.', 'Oui, j\'ai de la fièvre depuis ce matin.', 'Un peu.', 'Oui.'] },
          { t: 'Non, je n\'ai pas de fièvre.', alt: ['Non, j\'ai pas de fièvre.', 'Non, pas de fièvre.', 'Je n\'ai pas de fièvre.', 'Non, ça va.', 'Non.'] },
        ],
        // no fever: something for the pain alone
        next: { 2: 4 },
        model: 'Oui, un peu.',
      },
      {
        app: ['Bon. Prenez ça pour la fièvre. Et si ça ne va pas mieux demain, il faut aller chez le médecin.', 'Alors, prenez ça, c\'est pour la fièvre. Et si demain ça ne va pas mieux, allez chez le médecin, d\'accord ?'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          { t: 'D\'accord. Combien par jour ?', alt: ['D\'accord, merci. Combien par jour ?', 'D\'accord. Je prends combien par jour ?', 'D\'accord. Il faut prendre combien par jour ?', 'D\'accord. Combien de fois par jour ?', 'Merci. Combien par jour ?', 'Combien par jour ?', 'Combien de fois par jour ?', 'Je prends combien par jour ?', 'Je dois prendre combien par jour ?', 'Il faut prendre combien par jour ?'] },
        ],
        next: { 0: 5 },
        model: 'D\'accord. Combien par jour ?',
      },
      {
        app: ['Bon, alors je vous donne ça. C\'est très bien, vous allez voir.', 'Alors, prenez ça : ça marche très bien.'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          { t: 'D\'accord. Combien par jour ?', alt: ['D\'accord, merci. Combien par jour ?', 'D\'accord. Je prends combien par jour ?', 'D\'accord. Il faut prendre combien par jour ?', 'D\'accord. Combien de fois par jour ?', 'Merci. Combien par jour ?', 'Combien par jour ?', 'Combien de fois par jour ?', 'Je prends combien par jour ?', 'Je dois prendre combien par jour ?', 'Il faut prendre combien par jour ?'] },
        ],
        model: 'D\'accord. Combien par jour ?',
      },
      {
        // said fast, with words the learner has not met (repas, comprimés, maximum)
        app: ['Alors, vous en prenez deux le matin et deux le soir, après le repas, et pendant cinq jours maximum.', 'Bon, c\'est deux comprimés le matin et deux le soir, toujours après le repas, d\'accord ?'],
        task: { en: 'That was fast. Ask them to say it again, more slowly.', he: 'זה היה מהר. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon, vous pouvez répéter plus lentement ?', alt: ['Vous pouvez répéter plus lentement, s\'il vous plaît ?', 'Pardon, vous pouvez répéter ?', 'Pardon, plus lentement, s\'il vous plaît.', 'Vous pouvez parler plus lentement ?', 'Vous pouvez parler plus lentement, s\'il vous plaît ?', 'Pardon, je n\'ai pas compris.', 'Pardon ?'] },
          'fr09:vous_pouvez_repeter',
          'fr09:vous_parlez_trop_vite',
        ],
        model: 'Pardon, vous pouvez répéter plus lentement ?',
      },
      {
        app: ['Deux le matin et deux le soir.', 'Deux comprimés le matin, et deux le soir.'],
        task: { en: 'Say it back, to check you have it right.', he: 'חזרו על זה, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'Deux le matin et deux le soir ?', alt: ['Deux le matin et deux le soir.', 'Deux le matin, deux le soir ?', 'Deux le matin, deux le soir.', 'D\'accord, deux le matin et deux le soir.', 'D\'accord. Deux le matin et deux le soir.', 'Deux comprimés le matin et deux le soir ?', 'Le matin et le soir ?'] },
        ],
        model: 'Deux le matin et deux le soir ?',
      },
      {
        app: ['C\'est ça. Ça fait six euros cinquante. Et buvez beaucoup d\'eau, hein !', 'Exactement. Six euros cinquante, s\'il vous plaît. Et beaucoup d\'eau, surtout !'],
        task: { en: 'Pay, thank them and say goodbye.', he: 'שלמו, הודו ואמרו להתראות.' },
        accept: [
          { t: 'Merci beaucoup. Au revoir !', alt: ['Voilà. Merci beaucoup, au revoir !', 'Voilà. Merci, au revoir !', 'D\'accord, voilà. Merci, au revoir !', 'Merci, au revoir !', 'Merci beaucoup, bonne journée !', 'Merci, bonne journée !', 'Voilà, merci. Bonne journée !', 'Je peux payer par carte ? Merci !'] },
          'fr01:merci_beaucoup',
          'fr01:merci',
          'fr01:au_revoir',
        ],
        model: 'Merci beaucoup. Au revoir !',
      },
    ],
  },
  {
    id: 'fr-invitation',
    unlock: ['fr21', 'fr22', 'fr26'],
    title: { en: 'An invitation', he: 'הזמנה' },
    role: { en: 'Your French friend Camille calls you. Friends say tu to each other.', he: 'החברה הצרפתייה שלכם, קמיי, מתקשרת אליכם. בין חברים פונים ב-tu.' },
    turns: [
      {
        app: ['Salut, c\'est Camille ! Dis, tu veux venir dîner chez moi samedi ?', 'Allô ? Salut, c\'est Camille ! Ça te dit de venir dîner à la maison samedi soir ?'],
        task: { en: 'Accept with pleasure — or say you are already busy on Saturday.', he: 'קבלו את ההזמנה בשמחה — או אמרו שבשבת אתם כבר תפוסים.' },
        accept: [
          'fr26:avec_plaisir',
          { t: 'Oui, avec plaisir !', alt: ['Bonjour, Camille ! Oui, avec plaisir !', 'Avec plaisir, merci !', 'Oui, avec plaisir. Merci !', 'Oui, bonne idée !', 'Oui, super !', 'Oui, ça marche !', 'Oui, pourquoi pas ?', 'Oui, je suis libre samedi.', 'Oui, samedi, je suis libre.', 'Super, merci !', 'Oui, avec plaisir ! Merci, Camille !', 'Super ! Avec plaisir !', 'Avec plaisir ! À quelle heure ?', 'Oui, avec plaisir ! À quelle heure ?', 'Oui, bonne idée ! Avec plaisir.'] },
          'fr26:samedi_je_suis_deja_pris',
          'fr26:samedi_je_suis_deja_prise',
          { t: 'Désolé, samedi, je ne peux pas.', alt: ['Désolée, samedi, je ne peux pas.', 'Samedi, je ne peux pas, désolé.', 'Samedi, je ne peux pas, désolée.', 'Désolé, samedi, je suis déjà pris.', 'Désolée, samedi, je suis déjà prise.', 'C\'est dommage, samedi, je ne peux pas.', 'Désolé, je ne suis pas libre samedi.', 'Désolée, je ne suis pas libre samedi.', 'Samedi, je travaille. Désolé !', 'Samedi, je travaille. Désolée !', 'Samedi, je suis déjà pris. Désolé !', 'Samedi, je suis déjà prise. Désolée !', 'Je suis déjà pris samedi. Désolé !', 'Je suis déjà prise samedi. Désolée !', 'Samedi ? Désolé, je ne peux pas.', 'Samedi ? Désolée, je ne peux pas.', 'Ah non, désolé, samedi, je ne peux pas.', 'Ah non, désolée, samedi, je ne peux pas.', 'Samedi, je ne peux pas.', 'Samedi, je ne suis pas libre.'] },
          'fr22:desole_je_ne_peux_pas',
          'fr22:desolee_je_ne_peux_pas',
        ],
        // yes at once: the meal; busy: another day first
        next: { 0: 2, 1: 2 },
        model: 'Oui, avec plaisir !',
      },
      {
        app: ['Ah, dommage ! Et dimanche, alors ?', 'Oh, c\'est dommage… Et dimanche soir, tu es libre ?'],
        task: { en: 'Say Sunday works for you.', he: 'אמרו שיום ראשון מתאים לכם.' },
        accept: [
          { t: 'Dimanche, ça marche !', alt: ['Oui, dimanche, ça marche !', 'Oui, dimanche, je suis libre.', 'Dimanche, je suis libre.', 'Dimanche, avec plaisir !', 'Oui, dimanche, avec plaisir.', 'Oui, dimanche, ça me va.', 'Dimanche, ça me va.', 'Dimanche, pas de problème.', 'Oui, je suis libre.', 'Oui, pourquoi pas ?', 'Oui, bonne idée !'] },
          'fr26:ca_marche',
          'fr26:avec_plaisir',
          'fr26:bonne_idee',
        ],
        model: 'Dimanche, ça marche !',
      },
      {
        app: ['Super ! Viens à huit heures. Ah, et dis-moi : tu manges de la viande ?', 'Génial ! Alors, à huit heures, chez moi. Et au fait, tu manges de la viande ?'],
        task: { en: 'Say you do not eat meat — or that you eat everything.', he: 'אמרו שאתם לא אוכלים בשר — או שאתם אוכלים הכול.' },
        accept: [
          'fr21:je_ne_mange_pas_de_viande',
          { t: 'Non, je ne mange pas de viande.', alt: ['Non, je mange pas de viande.', 'Non, pas de viande, merci.', 'Non, désolé, je ne mange pas de viande.', 'Non, désolée, je ne mange pas de viande.', 'Euh… non, je ne mange pas de viande.', 'En fait, je ne mange pas de viande.', 'Non, pas de viande.', 'Non.', 'Non, je suis végétarien.', 'Non, je suis végétarienne.'] },
          { t: 'Oui, je mange de tout.', alt: ['Oui, je mange de tout. Pas de problème.', 'Oui, pas de problème.', 'Oui, je mange de la viande.', 'Oui, j\'adore la viande.', 'Je mange de tout.', 'Oui.'] },
        ],
        // meat is fine: the easier answer
        next: { 2: 4 },
        model: 'Non, je ne mange pas de viande.',
      },
      {
        app: ['Pas de problème ! Je fais des légumes et du fromage, alors.', 'Ah, d\'accord, c\'est noté ! Alors, je fais une pizza aux légumes.'],
        task: { en: 'Say great, and ask whether you should bring something — wine, for example.', he: 'אמרו שזה מצוין, ושאלו אם להביא משהו — יין, למשל.' },
        accept: [
          { t: 'Super ! Je prends du vin ?', alt: ['Super ! Je prends quelque chose ?', 'Super. Je prends une bouteille de vin ?', 'Génial ! Je prends du vin ?', 'C\'est super ! Je prends du vin ?', 'D\'accord ! Je prends du vin ?', 'D\'accord. Je prends quelque chose ?', 'Merci ! Je prends du vin ?', 'Super ! Je peux prendre du vin ?', 'Super ! Je prends du pain ?', 'Super ! Je prends des fruits ?', 'Je prends du vin ?', 'Je prends quelque chose ?', 'Je prends une bouteille de vin ?', 'Je prends du pain ?', 'Super ! Je prends quelque chose ? Du vin ?', 'C\'est super ! Je prends une bouteille de vin ?', 'Super ! Je prends du vin, alors ?', 'Super ! J\'apporte du vin ?'] },
        ],
        next: { 0: 5 },
        model: 'Super ! Je prends du vin ?',
      },
      {
        app: ['Super ! Alors, je fais du poulet.', 'Parfait, c\'est plus facile pour moi !'],
        task: { en: 'Say great, and ask whether you should bring something — wine, for example.', he: 'אמרו שזה מצוין, ושאלו אם להביא משהו — יין, למשל.' },
        accept: [
          { t: 'Super ! Je prends du vin ?', alt: ['Super ! Je prends quelque chose ?', 'Super. Je prends une bouteille de vin ?', 'Génial ! Je prends du vin ?', 'C\'est super ! Je prends du vin ?', 'D\'accord ! Je prends du vin ?', 'D\'accord. Je prends quelque chose ?', 'Merci ! Je prends du vin ?', 'Super ! Je peux prendre du vin ?', 'Super ! Je prends du pain ?', 'Super ! Je prends des fruits ?', 'Je prends du vin ?', 'Je prends quelque chose ?', 'Je prends une bouteille de vin ?', 'Je prends du pain ?', 'Super ! Je prends quelque chose ? Du vin ?', 'C\'est super ! Je prends une bouteille de vin ?', 'Super ! Je prends du vin, alors ?', 'Super ! J\'apporte du vin ?'] },
        ],
        model: 'Super ! Je prends du vin ?',
      },
      {
        // the address, said fast, with words the learner has not met (étage, troisième, code)
        app: ['Oh, c\'est gentil, merci ! Alors, mon adresse : c\'est au quatorze, rue des Lilas, au troisième étage, et le code, c\'est quatre-vingt-sept B.', 'Oui, si tu veux, merci ! Bon, j\'habite au quatorze, rue des Lilas. Troisième étage, et le code de la porte, c\'est le quatre-vingt-sept B.'],
        task: { en: 'She gives you her address, fast. Ask her to say it again, more slowly.', he: 'היא אומרת לכם את הכתובת, מהר. בקשו שתגיד אותה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon ? Tu peux répéter, s\'il te plaît ?', alt: ['Tu peux répéter, s\'il te plaît ?', 'Tu peux répéter ?', 'Tu peux répéter plus lentement ?', 'Pardon, tu peux répéter ?', 'Plus lentement, s\'il te plaît.', 'Tu parles trop vite pour moi !', 'Pardon, je n\'ai pas compris.', 'Encore une fois, s\'il te plaît.', 'Vous pouvez répéter ?', 'Pardon ?'] },
          'fr09:tu_peux_parler_lentement',
        ],
        model: 'Pardon ? Tu peux répéter, s\'il te plaît ?',
      },
      {
        app: ['Quatorze, rue des Lilas. Au troisième étage.', 'J\'habite au quatorze, rue des Lilas. Troisième étage.'],
        task: { en: 'Say the address back, to check.', he: 'חזרו על הכתובת, כדי לוודא.' },
        accept: [
          { t: 'Quatorze, rue des Lilas ?', alt: ['Quatorze, rue des Lilas.', 'Au quatorze, rue des Lilas ?', 'D\'accord, quatorze, rue des Lilas.', 'Quatorze, rue des Lilas, troisième étage ?', 'D\'accord. Quatorze, rue des Lilas, au troisième étage.', 'Rue des Lilas ?', 'Quatorze, rue des Lilas, au troisième étage ?', 'Au quatorze, rue des Lilas, troisième étage ?', 'Au quatorze, rue des Lilas, au troisième étage ?'] },
        ],
        model: 'Quatorze, rue des Lilas ?',
      },
      {
        app: ['C\'est ça ! Bon, je te laisse. Bisous !', 'Voilà ! Bon, je dois y aller. À bientôt !'],
        task: { en: 'Thank her for the invitation and say goodbye.', he: 'הודו לה על ההזמנה ואמרו להתראות.' },
        accept: [
          'fr26:merci_pour_l_invitation',
          { t: 'Merci pour l\'invitation ! Au revoir !', alt: ['Merci pour l\'invitation ! À samedi !', 'Merci pour l\'invitation ! À dimanche !', 'Merci pour l\'invitation, Camille !', 'Merci, Camille ! À samedi !', 'Merci, Camille ! À dimanche !', 'Super, merci ! À samedi !', 'Merci beaucoup ! Au revoir !', 'Merci, à samedi !', 'Merci, à dimanche !', 'Merci de l\'invitation ! Au revoir !', 'Merci pour l\'invitation, Camille ! À samedi !', 'Merci pour l\'invitation, Camille ! À dimanche !', 'Merci pour l\'invitation ! Au revoir, Camille !'] },
          'fr01:merci_beaucoup',
          'fr01:au_revoir',
        ],
        model: 'Merci pour l\'invitation ! Au revoir !',
      },
    ],
  },
  {
    id: 'fr-restaurant',
    // (no fr17: its passé composé is not asked here, and the travel track, which skips it, opens the scene too)
    unlock: ['fr21', 'fr32'],
    title: { en: 'Dinner at a restaurant', he: 'ארוחת ערב במסעדה' },
    role: { en: 'You are having dinner with a friend at a small restaurant in Toulouse. The waiter speaks formally (vous).', he: 'אתם בארוחת ערב עם חבר במסעדה קטנה בטולוז. המלצר מדבר בלשון רשמית (vous).' },
    turns: [
      {
        app: ['Bonsoir ! Vous avez réservé ?', 'Bonsoir ! Vous avez une réservation ?'],
        task: { en: 'Say you booked a table for two — or, if you did not book, ask whether they have a table for two.', he: 'אמרו שהזמנתם שולחן לשניים — או, אם לא הזמנתם, שאלו אם יש להם שולחן לשניים.' },
        accept: [
          'fr17:j_ai_reserve_une_table',
          { t: 'Oui, j\'ai réservé une table pour deux.', alt: ['Bonsoir, j\'ai réservé une table pour deux.', 'Oui, on a réservé une table pour deux.', 'Oui, nous avons réservé une table pour deux.', 'Oui, on a réservé pour deux.', 'Oui, une table pour deux.', 'Oui, pour deux personnes.', 'Oui, pour deux.', 'Oui, j\'ai réservé.', 'J\'ai réservé.', 'Oui, on a réservé.', 'Oui, nous avons réservé.', 'On a réservé une table pour deux.', 'Nous avons réservé une table pour deux.', 'Bonsoir, on a réservé une table pour deux.', 'Oui, j\'ai une réservation.', 'Oui, j\'ai une réservation pour deux.', 'Oui, nous avons une réservation pour deux.'] },
          { t: 'Non. Vous avez une table pour deux ?', alt: ['Non, je n\'ai pas réservé. Vous avez une table pour deux ?', 'Non, on n\'a pas réservé. Vous avez une table pour deux ?', 'Non. Vous avez une table pour deux, s\'il vous plaît ?', 'Non, désolé. Vous avez une table pour deux ?', 'Non, désolée. Vous avez une table pour deux ?', 'Vous avez une table pour deux ?', 'Vous avez une table pour deux, s\'il vous plaît ?', 'Est-ce que vous avez une table pour deux ?', 'Non, est-ce que vous avez une table pour deux ?', 'Non. Il y a une table pour deux ?', 'Il y a une table pour deux ?', 'Non. On est deux.', 'Non, nous sommes deux.', 'Une table pour deux, s\'il vous plaît.', 'Non. Une table pour deux, s\'il vous plaît.', 'Non, nous n\'avons pas réservé. Vous avez une table pour deux ?'] },
          'fr34:j_ai_une_reservation_au_nom_de',
          { t: 'Oui, au nom de Dani.', alt: ['Oui, j\'ai réservé au nom de Dani.', 'Oui, j\'ai une réservation au nom de Dani.', 'Oui, une table pour deux au nom de Dani.', 'Oui, j\'ai réservé une table pour deux au nom de Dani.', 'Oui, on a réservé au nom de Dani.'] },
        ],
        // not booked: a table outside; booked, with the name said: straight on to the menu
        next: { 2: 2, 3: 3, 4: 3 },
        model: 'Oui, j\'ai réservé une table pour deux.',
      },
      {
        app: ['C\'est à quel nom ?', 'Très bien. À quel nom ?'],
        task: { en: 'Give the name the table is booked under: yours.', he: 'אמרו על איזה שם השולחן מוזמן: השם שלכם.' },
        accept: [
          { slot: 'name', t: 'Au nom de Dani.', alt: ['C\'est au nom de Dani.', 'Dani.', 'C\'est Dani.', 'Dani, s\'il vous plaît.'] },
        ],
        next: { 0: 3 },
        model: 'Dani.',
      },
      {
        // (terrasse, dehors: the gist is enough)
        app: ['Pour deux ? Alors… il y a une table en terrasse. Ça vous va ?', 'Pas de problème. Il reste une table dehors, ça vous va ?'],
        task: { en: 'There is a table outside. Say that is fine, thank you.', he: 'יש שולחן בחוץ. אמרו שזה בסדר, תודה.' },
        accept: [
          { t: 'Oui, très bien, merci.', alt: ['Oui, ça me va, merci.', 'Oui, ça me va.', 'Ça me va, merci.', 'Oui, merci.', 'Oui, parfait, merci.', 'Parfait, merci.', 'Oui, super, merci.', 'Super, merci !', 'D\'accord, merci.', 'Oui, d\'accord.', 'Oui, pas de problème.', 'Pas de problème, merci.', 'Très bien, merci.', 'Oui, très bien.', 'Oui, ça va.', 'Ça va, merci.', 'Oui, c\'est bien.', 'C\'est parfait, merci.', 'Oui, avec plaisir.', 'Très bien.', 'Oui, c\'est très bien, merci.', 'Parfait !', 'Super !'] },
          'fr26:ca_marche',
          'fr16:d_accord',
        ],
        model: 'Oui, très bien, merci.',
      },
      {
        // said fast, with words the learner has not met (plat du jour, poulet rôti, bœuf bourguignon, carottes, pommes de terre)
        app: ['Voici la carte. Et ce soir, le plat du jour, c\'est un poulet rôti avec des petits légumes du marché.', 'Alors, voilà la carte. Ce soir, comme plat du jour, on a un bœuf bourguignon, avec des carottes et des pommes de terre.'],
        task: { en: 'The waiter tells you the dish of the day, fast. Ask him to say it again, more slowly.', he: 'המלצר אומר לכם מהי מנת היום, מהר. בקשו שיגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon, vous pouvez répéter plus lentement ?', alt: ['Pardon, vous pouvez répéter ?', 'Vous pouvez répéter ?', 'Vous pouvez répéter plus lentement ?', 'Vous pouvez répéter, s\'il vous plaît ?', 'Vous pouvez répéter plus lentement, s\'il vous plaît ?', 'Plus lentement, s\'il vous plaît.', 'Pardon, plus lentement, s\'il vous plaît.', 'Pardon ? Le plat du jour ?', 'Pardon, je n\'ai pas compris.', 'Vous parlez trop vite pour moi.', 'Encore une fois, s\'il vous plaît.', 'Pardon ?', 'Vous pouvez parler plus lentement ?', 'Vous pouvez parler plus lentement, s\'il vous plaît ?', 'Je n\'ai pas compris.', 'Pardon, je n\'ai pas compris. Vous pouvez répéter ?'] },
          'fr09:vous_pouvez_repeter',
          'fr09:vous_parlez_trop_vite',
        ],
        model: 'Pardon, vous pouvez répéter plus lentement ?',
      },
      {
        app: ['Le plat du jour, c\'est du poulet, avec des légumes. Vous avez choisi ?', 'Le plat du jour, c\'est du bœuf, avec des légumes. Vous avez choisi ?'],
        task: { en: 'Order the dish of the day — or, if you do not eat meat, say so.', he: 'הזמינו את מנת היום — או, אם אתם לא אוכלים בשר, אמרו את זה.' },
        accept: [
          { t: 'Je vais prendre ça, s\'il vous plaît.', alt: ['Oui, je vais prendre ça.', 'Je vais prendre ça.', 'Je prends ça.', 'Pour moi, le plat du jour, s\'il vous plaît.', 'Pour moi, le plat du jour.', 'Le plat du jour, s\'il vous plaît.', 'Le plat du jour.', 'Le plat du jour, pour moi, s\'il vous plaît.', 'Je vais prendre le plat du jour.', 'Je vais prendre le plat du jour, s\'il vous plaît.', 'Je voudrais le plat du jour, s\'il vous plaît.', 'Je prends le plat du jour.', 'Oui, le plat du jour, s\'il vous plaît.', 'Oui. Pour moi, le plat du jour.', 'Deux plats du jour, s\'il vous plaît.', 'Pour moi, le poulet, s\'il vous plaît.', 'Le poulet, s\'il vous plaît.', 'Je vais prendre le poulet.', 'Pour moi, le bœuf, s\'il vous plaît.', 'Le bœuf, s\'il vous plaît.', 'Je vais prendre le bœuf.', 'Je voudrais le poulet, s\'il vous plaît.', 'Je voudrais le bœuf, s\'il vous plaît.', 'Je voudrais le plat du jour.', 'Deux plats du jour.', 'Pour moi, ce sera le plat du jour.', 'Je prends le poulet, s\'il vous plaît.', 'Je prends le poulet.', 'Le poulet, pour moi.', 'Oui, le poulet pour moi.', 'Je prends le bœuf, s\'il vous plaît.', 'Je prends le bœuf.', 'Le bœuf, pour moi.'] },
          'fr21:je_ne_mange_pas_de_viande',
          { t: 'Je ne mange pas de viande. Vous avez quelque chose sans viande ?', alt: ['Désolé, je ne mange pas de viande.', 'Désolée, je ne mange pas de viande.', 'Je ne mange pas de viande. Il y a quelque chose sans viande ?', 'Je ne mange pas de viande. Vous avez autre chose ?', 'Vous avez quelque chose sans viande ?', 'Il y a quelque chose sans viande ?', 'Je ne mange pas de viande, désolé.', 'Je ne mange pas de viande, désolée.', 'Pour moi, quelque chose sans viande, s\'il vous plaît.', 'Désolé, je ne mange pas de viande. Vous avez quelque chose sans viande ?', 'Désolée, je ne mange pas de viande. Vous avez quelque chose sans viande ?', 'Je ne mange pas de viande. Vous avez quelque chose avec des légumes ?', 'Je suis végétarien.', 'Je suis végétarienne.', 'Je suis végétarien. Vous avez quelque chose sans viande ?', 'Je suis végétarienne. Vous avez quelque chose sans viande ?', 'Je ne mange pas de viande. Il y a autre chose ?'] },
        ],
        // the dish of the day: on to the end of the meal
        next: { 0: 6 },
        model: 'Je vais prendre ça, s\'il vous plaît.',
      },
      {
        app: ['Pas de viande ? Alors, il y a une omelette au fromage.', 'Sans viande ? Pas de problème : on a une pizza aux légumes.'],
        task: { en: 'Say yes, you will have that.', he: 'אמרו שכן, תיקחו את זה.' },
        accept: [
          { t: 'Oui, je la prends.', alt: ['Oui, très bien. Je la prends.', 'D\'accord, je la prends.', 'Oui, je vais la prendre.', 'Je la prends.', 'Oui, je vais prendre ça.', 'Oui, je prends ça.', 'Oui, très bien, merci.', 'Oui, merci.', 'D\'accord, merci.', 'Parfait, merci.', 'Super, merci !', 'Oui, ça me va.', 'Ça me va.', 'Oui, une omelette, s\'il vous plaît.', 'Une omelette, s\'il vous plaît.', 'Oui, une pizza aux légumes, s\'il vous plaît.', 'Une pizza aux légumes, s\'il vous plaît.', 'Une pizza, s\'il vous plaît.', 'Oui, la pizza, s\'il vous plaît.', 'Oui, une omelette.', 'Oui, la pizza.', 'D\'accord, une pizza aux légumes.', 'D\'accord, une omelette au fromage.', 'Oui, je veux bien.', 'Oui, s\'il vous plaît.', 'Oui, avec plaisir.', 'Très bien, je la prends.', 'Parfait, je la prends.', 'Oui, je prends l\'omelette.', 'Je prends l\'omelette.', 'Je vais prendre l\'omelette.', 'L\'omelette, s\'il vous plaît.', 'Oui, l\'omelette, s\'il vous plaît.', 'Oui, je prends la pizza.', 'Je prends la pizza.', 'Je vais prendre la pizza.', 'La pizza, s\'il vous plaît.'] },
          'fr26:ca_marche',
          'fr16:d_accord',
        ],
        model: 'Oui, je la prends.',
      },
      {
        // after the meal
        app: ['Ça a été ? Vous voulez un dessert ? Un café ?', 'Alors, ça a été ? Un petit dessert, un café ?'],
        task: { en: 'Say it was very good — but no dessert, thank you: ask for the bill.', he: 'אמרו שהיה טעים מאוד — אבל בלי קינוח, תודה: בקשו את החשבון.' },
        accept: [
          { t: 'C\'était très bon, merci. L\'addition, s\'il vous plaît.', alt: ['C\'était très bon. L\'addition, s\'il vous plaît.', 'Oui, c\'était très bon. L\'addition, s\'il vous plaît.', 'Oui, c\'était très bon, merci. L\'addition, s\'il vous plaît.', 'C\'était super, merci. L\'addition, s\'il vous plaît.', 'Oui, c\'était super ! L\'addition, s\'il vous plaît.', 'Très bon, merci. L\'addition, s\'il vous plaît.', 'Non, merci. C\'était très bon. L\'addition, s\'il vous plaît.', 'C\'était très bon ! Non merci, l\'addition, s\'il vous plaît.', 'Non, merci. L\'addition, s\'il vous plaît.', 'Non, merci, ça va. L\'addition, s\'il vous plaît.', 'Oui, très bien, merci. L\'addition, s\'il vous plaît.', 'Oui, merci. L\'addition, s\'il vous plaît.', 'C\'était délicieux. L\'addition, s\'il vous plaît.', 'C\'était super bon. L\'addition, s\'il vous plaît.', 'C\'était bon, merci. L\'addition, s\'il vous plaît.', 'Oui, c\'était bon. L\'addition, s\'il vous plaît.', 'Oui, très bon. L\'addition, s\'il vous plaît.', 'Très bon ! Non merci. L\'addition, s\'il vous plaît.', 'C\'était très bon. Non, merci. L\'addition, s\'il vous plaît.', 'C\'était très bon, merci. Je peux avoir l\'addition, s\'il vous plaît ?', 'C\'était très bon. Je peux avoir l\'addition ?', 'C\'était délicieux, merci. L\'addition, s\'il vous plaît.', 'Très bien, merci ! L\'addition, s\'il vous plaît.', 'Non, merci. Je peux avoir l\'addition, s\'il vous plaît ?'] },
          'fr04:l_addition',
        ],
        // (a model without "c'était", fr29: the scene opens before it on the travel track; "C'était…" is taken)
        model: 'Très bon, merci. L\'addition, s\'il vous plaît.',
      },
      {
        app: ['Voilà l\'addition. Vous payez comment ?', 'Ça vous fait quarante-deux euros. Vous réglez comment ?'],
        task: { en: 'Say you are paying by card — or in cash.', he: 'אמרו שאתם משלמים בכרטיס — או במזומן.' },
        accept: [
          'fr32:par_carte',
          { t: 'Par carte, s\'il vous plaît.', alt: ['Par carte, merci.', 'Je paie par carte.', 'Je paye par carte.', 'Je vais payer par carte.', 'Avec la carte, s\'il vous plaît.', 'Avec la carte.', 'Par carte bancaire, s\'il vous plaît.'] },
          'fr22:je_peux_payer_par_carte',
          'fr32:en_especes',
          { t: 'En espèces, s\'il vous plaît.', alt: ['En espèces, merci.', 'Je paie en espèces.', 'Je paye en espèces.', 'Je vais payer en espèces.', 'En liquide, s\'il vous plaît.', 'En liquide.'] },
        ],
        // in cash: the change, not the code
        next: { 3: 9, 4: 9 },
        model: 'Par carte, s\'il vous plaît.',
      },
      {
        app: ['Tapez votre code, s\'il vous plaît… Voilà, c\'est bon. Vous voulez le ticket ?', 'Vous pouvez taper votre code… Merci. Vous voulez le ticket ?'],
        task: { en: 'Say no thank you, you do not need it.', he: 'אמרו לא תודה, אתם לא צריכים.' },
        accept: [
          'fr32:non_merci_ca_va',
          { t: 'Non, merci.', alt: ['Non, merci beaucoup.', 'Non, c\'est bon.', 'Non, c\'est bon, merci.', 'Non, ça va.', 'Non, ça va, merci.', 'Non, merci, ce n\'est pas la peine.'] },
        ],
        next: { 0: 10, 1: 10 },
        model: 'Non, merci, ça va.',
      },
      {
        // (monnaie: the change; the gist is enough)
        app: ['Merci. Et voilà votre monnaie. Vous voulez le ticket ?', 'Merci beaucoup. Voilà la monnaie… Vous voulez le ticket ?'],
        task: { en: 'Say no thank you, you do not need it.', he: 'אמרו לא תודה, אתם לא צריכים.' },
        accept: [
          'fr32:non_merci_ca_va',
          { t: 'Non, merci.', alt: ['Non, merci beaucoup.', 'Non, c\'est bon.', 'Non, c\'est bon, merci.', 'Non, ça va.', 'Non, ça va, merci.', 'Non, merci, ce n\'est pas la peine.'] },
        ],
        model: 'Non, merci, ça va.',
      },
      {
        app: ['Merci à vous ! Bonne soirée !', 'Merci, et bonne soirée !'],
        task: { en: 'Thank him, wish him a good evening too, and say goodbye.', he: 'הודו לו, אחלו גם לו ערב טוב, ונפרדו.' },
        accept: [
          'fr31:merci_vous_aussi',
          { t: 'Merci, vous aussi ! Au revoir !', alt: ['Merci, vous aussi. Au revoir !', 'Merci, à vous aussi ! Au revoir !', 'Vous aussi, merci ! Au revoir !', 'Merci, vous aussi ! Bonne soirée !', 'Merci, bonne soirée ! Au revoir !', 'Merci beaucoup, bonne soirée !', 'Merci, bonne soirée !', 'Bonne soirée ! Au revoir !', 'Merci beaucoup. Au revoir !', 'Merci beaucoup, vous aussi ! Au revoir !', 'Merci, à vous aussi ! Bonne soirée !', 'Vous aussi ! Au revoir !', 'Merci, vous aussi ! Au revoir, monsieur !', 'Au revoir, bonne soirée !', 'Merci, bonne soirée ! Au revoir, monsieur !'] },
          'fr31:bonne_soiree',
          'fr01:au_revoir',
        ],
        model: 'Merci, vous aussi ! Au revoir !',
      },
    ],
  },
  {
    id: 'fr-hotel',
    unlock: ['fr20', 'fr31', 'fr34'],
    title: { en: 'A problem in the room', he: 'בעיה בחדר' },
    role: { en: 'You are staying at a small hotel in Marseille. Something is wrong in your room, so you go down to the reception desk. The receptionist speaks formally (vous).', he: 'אתם במלון קטן במרסיי. משהו לא בסדר בחדר, אז ירדתם לדלפק הקבלה. פקיד הקבלה מדבר בלשון רשמית (vous).' },
    turns: [
      {
        app: ['Bonsoir ! Je peux vous aider ?', 'Bonsoir. Il y a un problème ?'],
        task: { en: 'Say there is a problem in your room: the air conditioning does not work — or there is no hot water.', he: 'אמרו שיש בעיה בחדר: המזגן לא עובד — או שאין מים חמים.' },
        accept: [
          'fr34:la_clim_ne_marche_pas',
          { t: 'Il y a un problème dans ma chambre : la clim ne marche pas.', alt: ['Bonsoir, il y a un problème dans ma chambre : la clim ne marche pas.', 'Bonsoir. Il y a un problème : la clim ne marche pas.', 'Oui, il y a un problème : la clim ne marche pas.', 'Bonsoir, la clim ne marche pas.', 'Oui, la clim ne marche pas.', 'Dans ma chambre, la clim ne marche pas.', 'La clim ne marche pas dans ma chambre.', 'Excusez-moi, la clim ne marche pas.', 'Il y a un problème avec la clim.', 'Oui, il y a un problème avec la clim.', 'Excusez-moi, il y a un problème : la clim ne marche pas.', 'Oui, dans ma chambre, la clim ne marche pas.', 'La climatisation ne marche pas.', 'La clim ne fonctionne pas.', 'Oui, la clim ne marche pas dans ma chambre.', 'Oui, il y a un problème dans ma chambre : la clim ne marche pas.', 'Bonsoir, la clim ne marche pas dans ma chambre.'] },
          'fr34:il_n_y_a_pas_d_eau_chaude',
          { t: 'Il n\'y a pas d\'eau chaude dans ma chambre.', alt: ['Il y a un problème dans ma chambre : il n\'y a pas d\'eau chaude.', 'Bonsoir, il y a un problème dans ma chambre : il n\'y a pas d\'eau chaude.', 'Bonsoir. Il y a un problème : il n\'y a pas d\'eau chaude.', 'Oui, il y a un problème : il n\'y a pas d\'eau chaude.', 'Bonsoir, il n\'y a pas d\'eau chaude.', 'Oui, il n\'y a pas d\'eau chaude.', 'Dans ma chambre, il n\'y a pas d\'eau chaude.', 'Excusez-moi, il n\'y a pas d\'eau chaude.', 'Il y a un problème avec l\'eau chaude.', 'Oui, il y a un problème avec l\'eau chaude.', 'Excusez-moi, il y a un problème : il n\'y a pas d\'eau chaude.', 'Oui, dans ma chambre, il n\'y a pas d\'eau chaude.', 'Il y a pas d\'eau chaude.', 'Oui, il n\'y a pas d\'eau chaude dans ma chambre.', 'Oui, il y a un problème dans ma chambre : il n\'y a pas d\'eau chaude.', 'Il n\'y a pas d\'eau chaude dans la salle de bain.'] },
        ],
        // no hot water: asked whether you waited
        next: { 2: 2, 3: 2 },
        model: 'Il y a un problème dans ma chambre : la clim ne marche pas.',
      },
      {
        // (bouton, fenêtre, porte: the gist is enough)
        app: ['Ah, la clim… Il y a un bouton, à côté de la fenêtre. Ça ne marche pas ?', 'La clim ? C\'est le bouton, là, à côté de la porte. Ça ne marche pas ?'],
        task: { en: 'Say no, it really does not work: you tried.', he: 'אמרו שלא, זה באמת לא עובד: ניסיתם.' },
        accept: [
          { t: 'Non, ça ne marche pas.', alt: ['Non, ça marche pas.', 'Non, ça ne marche pas. J\'ai essayé.', 'Non, j\'ai essayé, mais ça ne marche pas.', 'Non, non, ça ne marche pas.', 'Non, elle ne marche pas.', 'Non, la clim ne marche pas.', 'Non, ça ne fonctionne pas.', 'Oui, mais ça ne marche pas.', 'Oui, j\'ai essayé, mais ça ne marche pas.', 'Oui, oui, mais ça ne marche pas.', 'Non, rien. Ça ne marche pas.', 'Non, j\'ai essayé.', 'Non, ça ne marche pas du tout.', 'Non, désolé, ça ne marche pas.', 'Non, désolée, ça ne marche pas.', 'Non, j\'ai essayé. Ça ne marche pas.', 'Oui, j\'ai essayé. Ça ne marche pas.', 'J\'ai essayé, mais ça ne marche pas.'] },
          'fr34:ca_ne_marche_pas',
        ],
        next: { 0: 3, 1: 3 },
        model: 'Non, ça ne marche pas.',
      },
      {
        app: ['Pas d\'eau chaude ? Le soir, il faut cinq minutes. Vous avez attendu ?', 'Ah… Le soir, pour l\'eau chaude, il faut cinq minutes. Vous avez attendu ?'],
        task: { en: 'Say yes, you waited — ten minutes! — but there is still no hot water.', he: 'אמרו שכן, חיכיתם — עשר דקות! — אבל עדיין אין מים חמים.' },
        accept: [
          { t: 'Oui, mais il n\'y a pas d\'eau chaude.', alt: ['Oui, dix minutes ! Mais il n\'y a pas d\'eau chaude.', 'Oui, dix minutes, mais il n\'y a pas d\'eau chaude.', 'Oui, j\'ai attendu dix minutes, mais il n\'y a pas d\'eau chaude.', 'Oui, j\'ai attendu, mais il n\'y a pas d\'eau chaude.', 'Oui, vingt minutes, mais il n\'y a pas d\'eau chaude.', 'Oui, quinze minutes, mais il n\'y a pas d\'eau chaude.', 'Oui, mais il y a pas d\'eau chaude.', 'Oui, mais il n\'y a toujours pas d\'eau chaude.', 'Oui, dix minutes. Il n\'y a pas d\'eau chaude.', 'Oui, mais ça ne marche pas.', 'Oui, dix minutes, mais ça ne marche pas.', 'Oui, j\'ai attendu dix minutes, mais rien.', 'Oui, dix minutes ! Et il n\'y a pas d\'eau chaude.', 'Oui, j\'ai attendu dix minutes, mais il n\'y a toujours pas d\'eau chaude.', 'Oui, j\'ai attendu dix minutes. Il n\'y a pas d\'eau chaude.', 'Oui, dix minutes ! Mais il n\'y a toujours pas d\'eau chaude.', 'Oui, dix minutes ! Toujours pas d\'eau chaude.'] },
        ],
        model: 'Oui, dix minutes ! Mais il n\'y a pas d\'eau chaude.',
      },
      {
        app: ['Je suis vraiment désolé. Quelqu\'un vient demain matin.', 'Ah, je suis désolé… Quelqu\'un vient demain, à neuf heures.'],
        task: { en: 'Ask whether you can have another room tonight.', he: 'שאלו אם אפשר לקבל חדר אחר הלילה.' },
        accept: [
          { t: 'Je peux avoir une autre chambre ?', alt: ['Je peux avoir une autre chambre, s\'il vous plaît ?', 'Je peux avoir une autre chambre ce soir ?', 'Je peux avoir une autre chambre pour ce soir ?', 'Est-ce que je peux avoir une autre chambre ?', 'Est-ce que je peux avoir une autre chambre ce soir ?', 'Est-ce que je peux avoir une autre chambre, s\'il vous plaît ?', 'Puis-je avoir une autre chambre ?', 'Je pourrais avoir une autre chambre ?', 'Vous avez une autre chambre ?', 'Vous avez une autre chambre pour ce soir ?', 'Est-ce que vous avez une autre chambre ?', 'Est-ce que vous avez une autre chambre pour ce soir ?', 'Il y a une autre chambre ?', 'Il y a une autre chambre pour ce soir ?', 'Je peux changer de chambre ?', 'Ce serait possible de changer de chambre ?', 'D\'accord. Je peux avoir une autre chambre ?', 'Et ce soir ? Je peux avoir une autre chambre ?', 'Une autre chambre, s\'il vous plaît.', 'Une autre chambre, c\'est possible ?', 'Je voudrais une autre chambre.', 'Je voudrais une autre chambre, s\'il vous plaît.', 'J\'aimerais une autre chambre, s\'il vous plaît.', 'Je voudrais changer de chambre.', 'Est-ce que je peux changer de chambre ?', 'Ce serait possible d\'avoir une autre chambre ?', 'C\'est possible d\'avoir une autre chambre ?', 'Vous pourriez me donner une autre chambre ?', 'Est-ce que je pourrais avoir une autre chambre ?'] },
          'fr39:ce_serait_possible_de_changer_de_chambre',
        ],
        model: 'Je peux avoir une autre chambre ?',
      },
      {
        // said fast, with words the learner has not met (cinquième, ascenseur, fond, couloir)
        app: ['Oui, bien sûr ! Alors, je vous donne la chambre quarante-sept, au cinquième étage. L\'ascenseur est au fond du couloir, à droite.', 'Oui, attendez… Voilà : la quarante-sept, au cinquième étage, au fond du couloir. Elle est très bien, vous allez voir.'],
        task: { en: 'That was fast. Ask the receptionist to say it again, more slowly.', he: 'זה היה מהר. בקשו מפקיד הקבלה שיגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon, vous pouvez répéter plus lentement ?', alt: ['Pardon, vous pouvez répéter ?', 'Vous pouvez répéter ?', 'Vous pouvez répéter plus lentement ?', 'Vous pouvez répéter, s\'il vous plaît ?', 'Vous pouvez répéter plus lentement, s\'il vous plaît ?', 'Plus lentement, s\'il vous plaît.', 'Pardon, plus lentement, s\'il vous plaît.', 'Pardon, la chambre ?', 'Pardon, je n\'ai pas compris.', 'Vous parlez trop vite pour moi.', 'Encore une fois, s\'il vous plaît.', 'Pardon ?', 'Vous pouvez parler plus lentement ?', 'Vous pouvez parler plus lentement, s\'il vous plaît ?', 'Je n\'ai pas compris.', 'Pardon, je n\'ai pas compris. Vous pouvez répéter ?'] },
          'fr09:vous_pouvez_repeter',
          'fr09:vous_parlez_trop_vite',
        ],
        model: 'Pardon, vous pouvez répéter plus lentement ?',
      },
      {
        app: ['La chambre quarante-sept. Au cinquième étage.', 'La quarante-sept… au cinquième étage.'],
        task: { en: 'Say the room number back, to check.', he: 'חזרו על מספר החדר, כדי לוודא.' },
        accept: [
          { t: 'La chambre quarante-sept ?', alt: ['La chambre quarante-sept.', 'Quarante-sept ?', 'Chambre quarante-sept ?', 'La quarante-sept ?', 'D\'accord, la chambre quarante-sept.', 'D\'accord, quarante-sept.', 'La chambre quarante-sept, au cinquième étage ?', 'Quarante-sept, au cinquième étage ?', 'Quarante-sept, au cinquième ?', 'La chambre quarante-sept, c\'est ça ?', 'Quarante-sept, c\'est ça ?', 'Quarante-sept, d\'accord.'] },
        ],
        model: 'La chambre quarante-sept ?',
      },
      {
        app: ['C\'est ça. Voici votre clé. Et encore pardon !', 'Exactement. Voilà la clé. Et je suis vraiment désolé !'],
        task: { en: 'Say it is all right, thank him and wish him a good evening.', he: 'אמרו שזה לא נורא, הודו לו ואחלו לו ערב טוב.' },
        accept: [
          { t: 'Ce n\'est pas grave. Merci, bonne soirée !', alt: ['Ce n\'est pas grave. Merci beaucoup, bonne soirée !', 'C\'est pas grave. Merci, bonne soirée !', 'Pas grave ! Merci, bonne soirée !', 'Ce n\'est rien. Merci, bonne soirée !', 'Ce n\'est pas grave, merci. Bonne soirée !', 'Merci beaucoup ! Ce n\'est pas grave. Bonne soirée !', 'Merci, ce n\'est pas grave. Bonne soirée !', 'Merci beaucoup, bonne soirée !', 'Merci, bonne soirée !', 'Ce n\'est pas grave. Merci !', 'Pas de problème. Merci, bonne soirée !', 'Ce n\'est rien, merci. Bonne soirée !', 'Ce n\'est pas grave. Bonne soirée !', 'Ce n\'est pas grave. Merci, bonne nuit !', 'Ce n\'est rien. Merci beaucoup. Bonne soirée !'] },
          'fr31:ce_n_est_pas_grave',
          'fr31:bonne_soiree',
          'fr01:merci_beaucoup',
        ],
        model: 'Ce n\'est pas grave. Merci, bonne soirée !',
      },
    ],
  },
  {
    id: 'fr-telephone',
    unlock: ['fr14', 'fr26', 'fr35'],
    title: { en: 'A phone call', he: 'שיחת טלפון' },
    role: { en: 'You call your friend Julie at home. Her father answers and speaks formally (vous). With Julie, you say tu.', he: 'אתם מתקשרים הביתה לחברה שלכם ז׳ולי. אבא שלה עונה ומדבר בלשון רשמית (vous). עם ז׳ולי מדברים ב-tu.' },
    turns: [
      {
        app: ['Allô ?', 'Allô, oui ?'],
        task: { en: 'Say hello, say who you are, and ask to speak to Julie.', he: 'אמרו שלום, אמרו מי אתם, ובקשו לדבר עם ז׳ולי.' },
        accept: [
          { t: 'Bonjour, c\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.', alt: ['Allô, bonjour, c\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, monsieur, c\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Allô ? C\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, ici Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, je m\'appelle Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, je suis Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, c\'est Dani. Est-ce que je peux parler à Julie, s\'il vous plaît ?', 'Bonjour, c\'est Dani. Je peux parler à Julie, s\'il vous plaît ?', 'Bonjour, c\'est Dani. J\'aimerais parler à Julie, s\'il vous plaît.', 'Bonjour, c\'est Dani. Julie est là, s\'il vous plaît ?', 'Bonjour, c\'est Dani, un ami de Julie. Elle est là ?', 'Bonjour, c\'est Dani, une amie de Julie. Elle est là ?', 'Bonjour, c\'est Dani. Je voudrais parler à Julie.', 'Allô ? C\'est Dani. Je voudrais parler à Julie.', 'C\'est Dani. Je voudrais parler à Julie.', 'C\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, c\'est Dani. Je peux parler à Julie ?', 'Bonjour, c\'est Dani. Julie est là ?', 'Bonjour, monsieur, c\'est Dani. Julie est là ?', 'Allô, bonjour ! C\'est Dani. Julie est là ?', 'Allô ? C\'est Dani. Julie est là ?', 'Bonjour, monsieur, c\'est Dani. Est-ce que Julie est là ?', 'Bonjour, c\'est Dani. Est-ce que Julie est là, s\'il vous plaît ?', 'Bonjour, c\'est Dani, une amie de Julie. Est-ce qu\'elle est là ?', 'Bonjour, c\'est Dani, un ami de Julie. Est-ce qu\'elle est là ?', 'Bonjour, c\'est Dani. Je pourrais parler à Julie, s\'il vous plaît ?', 'Allô, bonjour, monsieur. Ici Dani. Je pourrais parler à Julie ?'] },
          { t: 'Bonjour, je voudrais parler à Julie, s\'il vous plaît.', alt: ['Bonjour, monsieur. Je voudrais parler à Julie, s\'il vous plaît.', 'Allô, bonjour. Je voudrais parler à Julie, s\'il vous plaît.', 'Je voudrais parler à Julie, s\'il vous plaît.', 'Bonjour, est-ce que je peux parler à Julie, s\'il vous plaît ?', 'Bonjour, je peux parler à Julie, s\'il vous plaît ?', 'Est-ce que je peux parler à Julie, s\'il vous plaît ?', 'Je peux parler à Julie, s\'il vous plaît ?', 'Bonjour, j\'aimerais parler à Julie, s\'il vous plaît.', 'J\'aimerais parler à Julie, s\'il vous plaît.', 'Bonjour, Julie est là, s\'il vous plaît ?', 'Julie est là, s\'il vous plaît ?', 'Bonjour, je voudrais parler à Julie.', 'Je voudrais parler à Julie.', 'Allô, bonjour. Je voudrais parler à Julie.', 'Bonjour, je peux parler à Julie ?', 'Je peux parler à Julie ?', 'Bonjour, Julie est là ?', 'Julie est là ?', 'Bonjour, est-ce que Julie est là ?', 'Est-ce que Julie est là, s\'il vous plaît ?', 'Bonjour, je pourrais parler à Julie, s\'il vous plaît ?', 'Allô, bonjour ! Julie est là ?'] },
        ],
        // the name said already: put through at once
        next: { 0: 2 },
        model: 'Bonjour, c\'est Dani. Je voudrais parler à Julie, s\'il vous plaît.',
      },
      {
        app: ['C\'est de la part de qui ?', 'Oui… C\'est de la part de qui ?'],
        task: { en: 'Say who is calling: your name.', he: 'אמרו מי מדבר: השם שלכם.' },
        accept: [
          { slot: 'name', t: 'C\'est Dani.', alt: ['De la part de Dani.', 'C\'est de la part de Dani.', 'C\'est Dani, un ami de Julie.', 'C\'est Dani, une amie de Julie.', 'Dani, un ami de Julie.', 'Dani, une amie de Julie.', 'Ici Dani.', 'Oui, c\'est Dani.', 'Pardon ! C\'est Dani.'] },
        ],
        model: 'C\'est Dani.',
      },
      {
        app: ['Ne quittez pas, je vous la passe.', 'Très bien. Ne quittez pas, je vous la passe… Julie ! Téléphone !'],
        task: { en: 'He is putting you through to her. Thank him.', he: 'הוא מעביר אתכם אליה. הודו לו.' },
        accept: [
          { t: 'Merci, monsieur.', alt: ['Merci beaucoup, monsieur.', 'Merci beaucoup.', 'Merci !', 'Merci bien.', 'D\'accord, merci.', 'Oui, merci.', 'Très bien, merci.'] },
          'fr01:merci',
          'fr01:merci_beaucoup',
        ],
        model: 'Merci, monsieur.',
      },
      {
        app: ['Allô ? Salut ! Ça va ?', 'Allô, oui ? Ah, salut ! Comment ça va ?'],
        task: { en: 'Say hi, and ask whether she is free on Saturday — to go to the cinema.', he: 'אמרו היי, ושאלו אם היא פנויה בשבת — ללכת לקולנוע.' },
        accept: [
          { t: 'Salut, Julie ! Tu es libre samedi ?', alt: ['Salut ! Tu es libre samedi ?', 'Salut, Julie ! Ça va bien. Tu es libre samedi ?', 'Salut ! Ça va bien, merci. Tu es libre samedi ?', 'Salut, Julie ! Ça va. Tu es libre samedi ?', 'Ça va bien, merci. Tu es libre samedi ?', 'Ça va. Est-ce que tu es libre samedi ?', 'Salut, Julie ! Est-ce que tu es libre samedi ?', 'Salut ! Samedi, tu es libre ?', 'Salut, Julie ! Ça te dit d\'aller au cinéma samedi ?', 'Salut ! Ça te dit d\'aller au cinéma samedi ?', 'Salut, Julie ! Tu veux aller au cinéma samedi ?', 'Salut ! Tu veux aller au cinéma samedi ?', 'Salut ! Tu es libre samedi ? Ça te dit d\'aller au cinéma ?', 'Salut, Julie ! Tu es libre samedi ? On va au cinéma ?', 'Ça te dit d\'aller au cinéma samedi ?', 'Tu veux aller au cinéma samedi ?', 'Salut ! Tu peux venir au cinéma samedi ?', 'Salut, Julie ! Ça va bien, et toi ? Tu es libre samedi ?', 'Salut ! Ça va bien, et toi ? Tu es libre samedi ?', 'Ça va bien, et toi ? Tu es libre samedi ?', 'Salut, ça va ! Tu es libre samedi ?', 'Salut ! Ça va. Tu es libre samedi ?', 'Salut, Julie ! Ça va très bien. Tu es libre samedi ?', 'Salut ! Tu es libre samedi pour aller au cinéma ?', 'Tu es libre samedi pour aller au cinéma ?', 'Salut, Julie ! Tu es libre samedi ? Ça te dit d\'aller au cinéma ?', 'Salut ! Tu es libre samedi ? Tu veux aller au cinéma ?', 'Salut, Julie ! Tu es libre samedi ? Tu veux aller au cinéma ?', 'Salut ! Ça va, et toi ? Tu es libre samedi ? Ça te dit d\'aller au cinéma ?', 'Ça va, et toi ? Tu es libre samedi pour aller au cinéma ?', 'Samedi, tu es libre ? On va au cinéma ?'] },
          'fr14:tu_es_libre_samedi',
          'fr26:ca_te_dit_d_aller_au_cinema',
        ],
        model: 'Salut, Julie ! Tu es libre samedi ? Ça te dit d\'aller au cinéma ?',
      },
      {
        // said fast, on a bad line, with words the learner has not met (regarde, vers, après-midi, à partir de)
        app: ['Samedi ? Attends, je regarde… Alors, samedi, je travaille jusqu\'à six heures, mais après, je suis libre. On se retrouve vers sept heures et demie ?', 'Ah, samedi… Attends, ça coupe un peu… Samedi matin, je ne peux pas, mais l\'après-midi, je suis libre, à partir de trois heures.'],
        task: { en: 'She speaks fast, and the line is bad. Ask her to say it again — or to speak louder.', he: 'היא מדברת מהר, והקו לא טוב. בקשו שתגיד את זה שוב — או שתדבר חזק יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon, je t\'entends mal. Tu peux répéter ?', alt: ['Pardon ? Tu peux répéter ?', 'Tu peux répéter, s\'il te plaît ?', 'Tu peux répéter ?', 'Je t\'entends mal. Tu peux répéter ?', 'Ça coupe ! Tu peux répéter ?', 'Tu peux parler plus fort ?', 'Tu peux parler plus fort, s\'il te plaît ?', 'Pardon, tu peux parler plus fort ?', 'Je t\'entends mal. Tu peux parler plus fort ?', 'Pardon, je n\'ai pas compris.', 'Tu peux parler plus lentement ?', 'Plus lentement, s\'il te plaît.', 'Pardon ?', 'Je t\'entends mal.', 'Allô ? Je t\'entends mal.', 'Je ne t\'entends pas bien.', 'Allô ? Je ne t\'entends pas bien.', 'Ça coupe !', 'Allô ? Ça coupe !', 'Je n\'ai pas compris.'] },
          'fr35:je_t_entends_mal_ca_coupe',
          'fr35:vous_pouvez_parler_plus_fort',
          'fr09:tu_peux_parler_lentement',
        ],
        model: 'Pardon, je t\'entends mal. Tu peux répéter ?',
      },
      {
        app: ['Samedi, je travaille jusqu\'à six heures. Après, je suis libre. Sept heures et demie, ça te va ?', 'Samedi matin, je ne peux pas. L\'après-midi, je suis libre. Trois heures, ça te va ?'],
        task: { en: 'Say that time works for you, and suggest meeting in front of the cinema.', he: 'אמרו שהשעה מתאימה לכם, והציעו להיפגש מול הקולנוע.' },
        accept: [
          { t: 'Ça marche ! On se retrouve devant le cinéma ?', alt: ['Ça marche. On se retrouve devant le cinéma ?', 'Ça me va ! On se retrouve devant le cinéma ?', 'Oui, ça me va. On se retrouve devant le cinéma ?', 'D\'accord ! On se retrouve devant le cinéma ?', 'Oui, d\'accord. On se retrouve devant le cinéma ?', 'Super ! On se retrouve devant le cinéma ?', 'Oui, ça marche ! On se retrouve devant le cinéma.', 'Ça marche ! Devant le cinéma ?', 'D\'accord. Devant le cinéma ?', 'Ça marche ! On se voit devant le cinéma ?', 'On se retrouve devant le cinéma ?', 'Ça marche ! Rendez-vous devant le cinéma ?', 'Oui, ça me va. Devant le cinéma ?', 'Super ! Devant le cinéma ?', 'Oui, ça marche. On se retrouve devant le cinéma ?', 'Ça me va ! Devant le cinéma, alors ?', 'Ça marche ! Devant le cinéma, alors ?'] },
          { slot: 'time', t: 'Ça marche ! On se retrouve devant le cinéma à sept heures et demie.', alt: ['On se retrouve devant le cinéma à sept heures et demie ?', 'D\'accord, on se retrouve devant le cinéma à sept heures et demie.', 'Ça me va ! Devant le cinéma, à sept heures et demie ?', 'Ça marche ! On se retrouve à sept heures et demie devant le cinéma ?', 'Ça marche ! On se retrouve devant le cinéma à trois heures.', 'On se retrouve devant le cinéma à trois heures ?', 'D\'accord, on se retrouve devant le cinéma à trois heures.', 'Ça me va ! Devant le cinéma, à trois heures ?', 'Ça marche ! À trois heures devant le cinéma ?', 'Ça marche ! À sept heures et demie devant le cinéma ?', 'Sept heures et demie, ça me va. On se retrouve devant le cinéma ?', 'Sept heures et demie, ça marche. On se retrouve devant le cinéma ?', 'Trois heures, ça me va. On se retrouve devant le cinéma ?', 'Trois heures, ça marche. On se retrouve devant le cinéma ?', 'Ça marche. Devant le cinéma, à sept heures et demie ?', 'Ça marche. Devant le cinéma, à trois heures ?'] },
          'fr26:on_se_retrouve_devant_le_cinema',
        ],
        model: 'Ça marche ! On se retrouve devant le cinéma ?',
      },
      {
        app: ['Super ! Oh, pardon, il y a quelqu\'un à la porte… Je ne peux pas parler maintenant !', 'Parfait ! Ah, attends… mon frère m\'appelle. Je dois y aller !'],
        task: { en: 'Say no problem: you will call her back tonight. Then say bye.', he: 'אמרו שאין בעיה: תחזרו אליה הערב. ואז אמרו ביי.' },
        accept: [
          { t: 'Pas de problème, je te rappelle ce soir. Salut !', alt: ['Pas de problème ! Je te rappelle ce soir.', 'Pas de problème, je te rappelle ce soir. À ce soir !', 'Pas de problème, je te rappelle ce soir. Bisous !', 'D\'accord, je te rappelle ce soir. Salut !', 'D\'accord, je te rappelle ce soir.', 'Ce n\'est pas grave, je te rappelle ce soir. Salut !', 'Je te rappelle ce soir. Salut !', 'Je te rappelle ce soir.', 'Pas de problème ! Je vais te rappeler ce soir. Salut !', 'Pas de problème, je t\'appelle ce soir. Salut !', 'Je t\'appelle ce soir. Salut !', 'Pas de problème, je te rappelle plus tard. Salut !', 'Je te rappelle plus tard. Salut !', 'Pas de problème, je te rappelle demain. Salut !', 'D\'accord, je te rappelle ce soir. Bisous !', 'Pas de problème, je te rappelle ce soir. À plus !', 'D\'accord, je te rappelle ce soir. À plus !', 'Pas de problème ! Je te rappelle ce soir. Au revoir !'] },
          'fr25:je_t_appelle_ce_soir',
          'fr35:je_te_rappelle_dans_cinq_minutes',
        ],
        model: 'Pas de problème, je te rappelle ce soir. Salut !',
      },
    ],
  },
  {
    id: 'fr-commissariat',
    unlock: ['fr10', 'fr30', 'fr36'],
    title: { en: 'At the police station', he: 'בתחנת המשטרה' },
    role: { en: 'You are at a police station in Paris: your wallet was stolen on the metro — or you have lost your passport. The officer speaks formally (vous).', he: 'אתם בתחנת משטרה בפריז: גנבו לכם את הארנק במטרו — או שאיבדתם את הדרכון. השוטרת מדברת בלשון רשמית (vous).' },
    turns: [
      {
        app: ['Bonjour. Je vous écoute.', 'Bonjour. Qu\'est-ce qui s\'est passé ?'],
        task: { en: 'Say you would like to report a theft: your wallet has been stolen — or say you have lost your passport.', he: 'אמרו שאתם רוצים להגיש תלונה: גנבו לכם את הארנק — או אמרו שאיבדתם את הדרכון.' },
        accept: [
          { t: 'Je voudrais porter plainte. On m\'a volé mon portefeuille.', alt: ['Bonjour. Je voudrais porter plainte. On m\'a volé mon portefeuille.', 'Bonjour, je voudrais porter plainte : on m\'a volé mon portefeuille.', 'On m\'a volé mon portefeuille. Je voudrais porter plainte.', 'Bonjour. On m\'a volé mon portefeuille. Je voudrais porter plainte.', 'Bonjour, on m\'a volé mon portefeuille.', 'On m\'a volé mon portefeuille dans le métro.', 'On m\'a volé mon portefeuille dans le métro. Je voudrais porter plainte.', 'J\'aimerais porter plainte. On m\'a volé mon portefeuille.', 'Je voudrais porter plainte. On a volé mon portefeuille.', 'On a volé mon portefeuille !', 'On m\'a volé mon portefeuille dans le métro, ce matin.', 'Ce matin, on m\'a volé mon portefeuille dans le métro.', 'Je voudrais porter plainte. On m\'a volé mon portefeuille dans le métro.', 'Je voudrais porter plainte : on m\'a volé mon portefeuille dans le métro.'] },
          'fr36:on_m_a_vole_mon_portefeuille',
          'fr36:je_voudrais_porter_plainte',
          'fr36:j_ai_perdu_mon_passeport',
          { t: 'Bonjour. J\'ai perdu mon passeport.', alt: ['Bonjour, j\'ai perdu mon passeport.', 'J\'ai perdu mon passeport, je crois.', 'Bonjour. J\'ai perdu mon passeport. C\'est urgent !', 'J\'ai perdu mon passeport. C\'est urgent !', 'Bonjour, je ne trouve pas mon passeport.', 'Mon passeport ? Je ne le trouve pas !'] },
        ],
        // the wallet said: where and when; a complaint alone: what was stolen; the passport: where it was lost
        next: { 0: 2, 1: 2, 3: 4, 4: 4 },
        model: 'Je voudrais porter plainte. On m\'a volé mon portefeuille.',
      },
      {
        app: ['Très bien. Qu\'est-ce qu\'on vous a volé ?', 'D\'accord. On vous a volé quoi ?'],
        task: { en: 'Say what was stolen: your wallet.', he: 'אמרו מה נגנב: הארנק שלכם.' },
        accept: [
          { t: 'On m\'a volé mon portefeuille.', alt: ['Mon portefeuille.', 'Mon portefeuille, dans le métro.', 'On m\'a volé mon portefeuille dans le métro.', 'Mon portefeuille. Dans le métro, ce matin.', 'On a volé mon portefeuille.', 'On m\'a volé mon portefeuille ce matin.', 'On m\'a volé mon portefeuille dans le métro, ce matin.'] },
          'fr36:on_m_a_vole_mon_portefeuille',
        ],
        model: 'On m\'a volé mon portefeuille.',
      },
      {
        app: ['Ça s\'est passé où ? Et quand ?', 'D\'accord. C\'était où, et à quelle heure ?'],
        task: { en: 'Say it was on the metro, this morning — at about nine, if you like.', he: 'אמרו שזה היה במטרו, הבוקר — בסביבות תשע, אם תרצו.' },
        accept: [
          { t: 'Dans le métro, ce matin.', alt: ['C\'était dans le métro, ce matin.', 'Ce matin, dans le métro.', 'Ça s\'est passé dans le métro, ce matin.', 'Dans le métro, ce matin. Il y avait beaucoup de monde.', 'Ce matin, dans le métro. Il y avait beaucoup de monde.', 'Dans le métro, ligne quatre, ce matin.', 'Dans le métro.', 'C\'était dans le métro.', 'Ça s\'est passé ce matin, dans le métro.'] },
          { slot: 'time', t: 'Dans le métro, ce matin, à neuf heures.', alt: ['C\'était dans le métro, à neuf heures.', 'Dans le métro, à neuf heures.', 'Ce matin, à neuf heures, dans le métro.', 'À neuf heures, dans le métro.', 'Dans le métro, vers neuf heures.', 'Dans le métro, ce matin, vers neuf heures.', 'C\'était ce matin, à neuf heures, dans le métro.', 'Dans le métro, ce matin, à neuf heures et demie.', 'Dans le métro, à neuf heures et demie.', 'C\'était dans le métro, à neuf heures et demie.', 'Dans le métro, à neuf heures et quart.', 'Dans le métro, ce matin, à neuf heures et quart.', 'Dans le métro, à neuf heures moins le quart.', 'C\'était dans le métro, ce matin, à neuf heures.', 'Ce matin, dans le métro, à neuf heures.', 'Ce matin, vers neuf heures, dans le métro.', 'Ça s\'est passé dans le métro, ce matin, vers neuf heures.', 'Ça s\'est passé dans le métro, ce matin, à neuf heures.', 'C\'était dans le métro, ce matin, vers neuf heures.'] },
        ],
        model: 'Dans le métro, ce matin.',
      },
      {
        app: ['Il y avait quoi, dans votre portefeuille ?', 'Et qu\'est-ce qu\'il y avait dans le portefeuille ?'],
        task: { en: 'Say what was in it: your card, twenty euros — and your passport.', he: 'אמרו מה היה בו: הכרטיס שלכם, עשרים אירו — והדרכון.' },
        accept: [
          { slot: 'number', t: 'Ma carte, vingt euros et mon passeport.', alt: ['Ma carte, vingt euros, et mon passeport.', 'Il y avait ma carte, vingt euros et mon passeport.', 'Ma carte, mon passeport et vingt euros.', 'Il y avait ma carte, mon passeport et vingt euros.', 'Ma carte bancaire, vingt euros et mon passeport.', 'Ma carte et mon passeport. Et vingt euros.', 'Ma carte, de l\'argent et mon passeport.', 'Il y avait de l\'argent, ma carte et mon passeport.', 'Ma carte et vingt euros. Et mon passeport !', 'Il y avait ma carte, vingt euros… et mon passeport !', 'Il y avait ma carte bancaire, vingt euros et mon passeport.', 'Ma carte, mon passeport et de l\'argent.', 'Il y avait ma carte, mon passeport et de l\'argent.'] },
        ],
        // the passport question is for the other branch
        next: { 0: 5 },
        model: 'Ma carte, vingt euros et mon passeport.',
      },
      {
        app: ['Votre passeport ? Vous l\'avez perdu où ?', 'Ah, le passeport… Vous l\'avez perdu où, et quand ?'],
        task: { en: 'Say you do not know — maybe on the metro, yesterday.', he: 'אמרו שאתם לא יודעים — אולי במטרו, אתמול.' },
        accept: [
          { t: 'Je ne sais pas. Dans le métro, peut-être, hier.', alt: ['Je ne sais pas. Peut-être dans le métro, hier.', 'Je ne sais pas. Hier, dans le métro, peut-être.', 'Je ne sais pas… Dans le métro, peut-être.', 'Je ne sais pas. Peut-être dans le métro.', 'Je sais pas. Dans le métro, peut-être, hier.', 'Euh… je ne sais pas. Dans le métro, peut-être.', 'Je ne sais pas. Hier, peut-être dans le métro.', 'Dans le métro, peut-être. Hier.', 'Hier, dans le métro, peut-être.', 'Peut-être dans le métro, hier soir.', 'Je ne sais pas. Hier soir, dans le métro, peut-être.', 'Je ne sais pas. Peut-être hier, dans le métro.', 'Je ne sais pas. Dans le métro, hier, peut-être.', 'Je ne sais pas. Peut-être dans le métro, hier soir.', 'Je ne sais pas, peut-être dans le métro.'] },
          'fr09:je_ne_sais_pas',
          'fr16:euh_je_ne_sais_pas',
        ],
        model: 'Je ne sais pas. Dans le métro, peut-être, hier.',
      },
      {
        // said fast, with words the learner has not met (remplir, formulaire, prénom, adresse, joindre)
        app: ['Bon. Alors, il faut remplir ce formulaire : nom, prénom, adresse en France, et un numéro de téléphone où on peut vous joindre.', 'Très bien. Je vais avoir besoin de votre nom, de votre prénom, de votre adresse ici, à Paris, et d\'un numéro de téléphone.'],
        task: { en: 'That was fast, with words you do not know. Ask the officer to say it again, more slowly.', he: 'זה היה מהר, עם מילים שאתם לא מכירים. בקשו מהשוטרת שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Pardon, vous pouvez répéter plus lentement ?', alt: ['Pardon, vous pouvez répéter ?', 'Vous pouvez répéter ?', 'Vous pouvez répéter plus lentement ?', 'Vous pouvez répéter, s\'il vous plaît ?', 'Vous pouvez répéter plus lentement, s\'il vous plaît ?', 'Plus lentement, s\'il vous plaît.', 'Pardon, plus lentement, s\'il vous plaît.', 'Vous pouvez parler plus lentement, s\'il vous plaît ?', 'Pardon, je n\'ai pas compris.', 'Je n\'ai rien compris.', 'Vous parlez trop vite pour moi.', 'Encore une fois, s\'il vous plaît.', 'Pardon ?', 'Vous pouvez parler plus lentement ?', 'Je n\'ai pas compris.', 'Pardon, je n\'ai pas compris. Vous pouvez répéter ?'] },
          'fr09:vous_pouvez_repeter',
          'fr09:vous_parlez_trop_vite',
        ],
        model: 'Pardon, vous pouvez répéter plus lentement ?',
      },
      {
        app: ['Votre nom, et votre numéro de téléphone, s\'il vous plaît.', 'Il me faut votre nom et votre numéro de téléphone.'],
        task: { en: 'Give your name and your phone number.', he: 'תנו את השם ואת מספר הטלפון שלכם.' },
        accept: [
          { slot: 'number', t: 'Je m\'appelle Dani. Mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.', alt: ['Je m\'appelle Dani, et mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Je m\'appelle Dani. Mon numéro est le zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Je suis Dani. Mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Dani. Mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Dani. Le zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Dani, zéro six, douze, quarante, soixante-dix, quatre-vingts.', 'Je m\'appelle Dani. Mon numéro, c\'est le zéro six, vingt-trois, quarante-cinq, soixante-sept, quatre-vingt-neuf.', 'Je m\'appelle Dani. Mon numéro, c\'est le zéro six, soixante-dix-sept, quatre-vingt-dix-huit, soixante-quinze, quatre-vingt-douze.', 'Je m\'appelle Dani. Mon numéro, c\'est le 054 123 4567.'] },
        ],
        model: 'Je m\'appelle Dani. Mon numéro, c\'est le zéro six, douze, quarante, soixante-dix, quatre-vingts.',
      },
      {
        app: ['Merci. Si on le retrouve, on vous appelle. Bonne journée !', 'C\'est noté. Si on le retrouve, on vous appelle. Au revoir !'],
        task: { en: 'Thank the officer and say goodbye.', he: 'הודו לשוטרת ונפרדו.' },
        accept: [
          'fr31:merci_vous_aussi',
          { t: 'Merci beaucoup. Au revoir !', alt: ['Merci, au revoir !', 'Merci beaucoup, madame. Au revoir !', 'Merci, madame. Au revoir !', 'Merci beaucoup, bonne journée !', 'Merci, bonne journée !', 'Merci beaucoup, madame. Bonne journée !', 'Merci beaucoup, vous aussi ! Au revoir !', 'Merci, vous aussi. Au revoir !', 'D\'accord, merci beaucoup. Au revoir !', 'Merci beaucoup. Bonne journée, au revoir !', 'Merci, au revoir, madame !'] },
          'fr01:merci_beaucoup',
          'fr01:merci',
          'fr01:au_revoir',
        ],
        model: 'Merci beaucoup. Au revoir !',
      },
    ],
  },
];
