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
    unlock: ['fr08', 'fr09'],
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
    id: 'fr-marche',
    unlock: ['fr10', 'fr19', 'fr21', 'fr22'],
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
        task: { en: 'No eggs today. Say that is a pity, and ask for a piece of cheese instead.', he: 'אין ביצים היום. אמרו שחבל, ובקשו במקום זה חתיכת גבינה.' },
        accept: [
          { t: 'Dommage. Un morceau de fromage, alors.', alt: ['C\'est dommage. Un morceau de fromage, s\'il vous plaît.', 'Dommage ! Alors, un morceau de fromage, s\'il vous plaît.', 'Dommage. Un morceau de fromage, s\'il vous plaît.', 'C\'est dommage. Alors, un morceau de fromage.', 'Ah, dommage. Un morceau de fromage, alors.', 'D\'accord. Un morceau de fromage, s\'il vous plaît.', 'Alors, un morceau de fromage, s\'il vous plaît.', 'Un morceau de fromage, alors.', 'Dommage. Je voudrais un morceau de fromage, s\'il vous plaît.', 'C\'est dommage. Je voudrais un morceau de fromage, alors.', 'Dommage ! Je voudrais un morceau de fromage, alors.', 'Ah, c\'est dommage. Un morceau de fromage, s\'il vous plaît.', 'D\'accord, un morceau de fromage.'] },
          'fr21:un_morceau_de_fromage',
        ],
        model: 'Dommage. Un morceau de fromage, alors.',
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
          { t: 'Désolé, samedi, je ne peux pas.', alt: ['Désolée, samedi, je ne peux pas.', 'Samedi, je ne peux pas, désolé.', 'Samedi, je ne peux pas, désolée.', 'Désolé, samedi, je suis déjà pris.', 'Désolée, samedi, je suis déjà prise.', 'C\'est dommage, samedi, je ne peux pas.', 'Désolé, je ne suis pas libre samedi.', 'Désolée, je ne suis pas libre samedi.', 'Samedi, je travaille. Désolé !', 'Samedi, je travaille. Désolée !', 'Samedi, je suis déjà pris. Désolé !', 'Samedi, je suis déjà prise. Désolée !', 'Je suis déjà pris samedi. Désolé !', 'Je suis déjà prise samedi. Désolée !', 'Samedi ? Désolé, je ne peux pas.', 'Samedi ? Désolée, je ne peux pas.', 'Ah non, désolé, samedi, je ne peux pas.', 'Ah non, désolée, samedi, je ne peux pas.', 'Samedi, je ne peux pas.', 'Samedi, je ne suis pas libre.'] },
          'fr22:desole_je_ne_peux_pas',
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
];
