// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: heard app lines in everyday French (variant k of every turn belongs
// together), a task to do — never a sentence to translate —, natural wordings in `accept`, and a repair turn
// whose line comes fast. The course's repair phrases (fr.js `repair`) are accepted on every repair turn.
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
        model: 'Non merci, c\'est tout.',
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
    unlock: ['fr08', 'fr09'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are in Lyon, looking for the way.', he: 'אתם בליון ומחפשים את הדרך.' },
    turns: [
      {
        app: ['Oui ? Je peux vous aider ?', 'Bonjour ! Vous cherchez quelque chose ?'],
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
          { t: 'Tout droit, puis à gauche ?', alt: ['Tout droit et à gauche ?', 'Tout droit, puis à gauche.', 'Tout droit, et après à gauche ?', 'Tout droit et après à gauche.', 'Alors, tout droit, puis à gauche ?', 'D\'accord, tout droit et à gauche.', 'Tout droit, puis la deuxième à gauche ?'] },
        ],
        next: { 0: 4 },
        model: 'Tout droit, puis à gauche ?',
      },
      {
        app: ['Le métro ? C\'est là, à droite.', 'Le métro est juste là, à droite.'],
        task: { en: 'Say the direction back, to check.', he: 'חזרו על הכיוון, כדי לוודא.' },
        accept: [
          { t: 'Là, à droite ?', alt: ['À droite ?', 'À droite.', 'D\'accord, à droite.', 'Le métro est à droite ?', 'Juste là, à droite ?'] },
        ],
        model: 'Là, à droite ?',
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
        model: 'Merci beaucoup, bonne journée !',
      },
    ],
  },
];
