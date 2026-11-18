// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: heard app lines in everyday Italian (variant k of every turn belongs
// together), a task to do — never a sentence to translate —, natural wordings in `accept`, and a repair turn
// whose line comes fast. The course's ask-again phrases (it.js `repair`) are accepted on every repair turn.
// Staff (barista, shopkeeper, clerk, pharmacist, waiter, receptionist, police officer, a stranger in the street) speak
// formally (Lei); friends, and people of the learner's age at a party, say tu.

// it-festa: a name, with or without "nice to meet you" (the learner's own name stands in for Dani), and where one is
// from — with "and you?" after it, or without.
const NAME_PIACERE = ['Piacere! Mi chiamo Dani.', 'Piacere, Dani.', 'Piacere, sono Dani.', 'Piacere! Sono Dani.', 'Piacere! Io sono Dani.',
  'Piacere! Io mi chiamo Dani.', 'Molto piacere! Mi chiamo Dani.', 'Molto piacere, sono Dani.', 'Piacere di conoscerti! Mi chiamo Dani.',
  'Mi chiamo Dani. Piacere di conoscerti!', 'Mi chiamo Dani. Molto piacere!', 'Sono Dani. Piacere!', 'Io sono Dani. Piacere!', 'Io mi chiamo Dani. Piacere!',
  'Piacere, Sara! Mi chiamo Dani.', 'Piacere, Sara! Sono Dani.', 'Ciao, Sara! Mi chiamo Dani. Piacere!', 'Ciao, Sara! Sono Dani. Piacere!',
  'Ciao! Mi chiamo Dani. Piacere!', 'Ciao! Sono Dani. Piacere!', 'Ciao! Piacere, Dani.', 'Dani. Piacere!', 'Dani, piacere!',
  // (the name alone: "piacere" is hers to say, too)
  'Mi chiamo Dani.', 'Sono Dani.', 'Io sono Dani.', 'Io mi chiamo Dani.', 'Ciao! Mi chiamo Dani.', 'Ciao! Sono Dani.', 'Ciao, Sara! Mi chiamo Dani.',
  'Ciao, Sara! Sono Dani.',
  // ("nice to meet you" after the name, as well as before it)
  'Sono Dani. Piacere di conoscerti!', 'Io sono Dani. Piacere di conoscerti!', 'Piacere di conoscerti! Sono Dani.', 'Molto piacere, Sara! Sono Dani.',
  'Molto piacere, Sara! Mi chiamo Dani.'];
// How you are (it03), and the same asked back in every way it03 teaches ("E tu?", "E tu, come stai?", "Tu come stai?",
// "E tu, come va?"): asked back, she answers first. A list built from the other, so no plain answer lacks its
// asked-back form — a missing one would be taken for the plain answer with "e tu?" forgiven, and she would not answer.
const HOW = ['Bene, grazie.', 'Bene!', 'Bene, bene.', 'Molto bene, grazie.', 'Molto bene!', 'Benissimo, grazie!', 'Benissimo!', 'Sto bene, grazie.', 'Sto bene.',
  'Io sto bene.', 'Sto molto bene, grazie.', 'Tutto bene, grazie!', 'Tutto bene!', 'Sì, tutto bene!', 'Sì, bene, grazie!', 'Sì, grazie!', 'Ciao! Bene!',
  'Ciao! Bene, grazie.', 'Ciao! Tutto bene!', 'Ciao! Sto bene, grazie.', 'Così così.', 'Ciao! Così così.', 'Non sto bene.', 'Sono stanco.', 'Sono molto stanco.',
  'Bene, ma sono molto stanco.', 'Così così: sono molto stanco.', 'Benissimo! Sono molto contento.', 'Sono molto contento!'];
const HOW_BACK = HOW.flatMap((x) => [`${x} E tu?`, `${x} E tu, come stai?`, `${x} Tu come stai?`, `${x} E tu, come va?`])
  .concat(['Bene, grazie! Come stai?', 'Bene, tu?', 'Bene, grazie. Tu?', 'Tutto bene, tu?']);
// ("di Tel Aviv." in lower case on purpose, as in it-bar: a capital "Di" hides the place from the slot)
const FROM = ['No, non sono di qui. Sono di Tel Aviv.', 'No, sono di Tel Aviv.', 'Sono di Tel Aviv.', 'Io sono di Tel Aviv.', 'No, io sono di Tel Aviv.',
  'No, vengo da Tel Aviv.', 'Vengo da Tel Aviv.', 'No, non sono di qui. Vengo da Tel Aviv.', 'No, non sono di qua. Sono di Tel Aviv.', 'No, sono di Israele.',
  'Sono di Israele.', 'No, vengo da Israele.', 'Vengo da Israele.', 'No, non sono di qui. Sono di Israele.', 'No, sono di Tel Aviv, in Israele.',
  'Sono di Tel Aviv, in Israele.', 'No, non sono di qui. Sono di Tel Aviv, in Israele.', 'Non sono di qui, sono di Tel Aviv, in Israele.',
  'No, di Tel Aviv.', 'di Tel Aviv.', 'No, Tel Aviv.', 'Tel Aviv.'];
// (not from Rome: a text group — in a slot group the first place, Roma, would be the slot; here only Tel Aviv and
// Israele stand for the learner's own)
const FROM_ROMA = ['No, non sono di Roma. Sono di Tel Aviv.', 'Non sono di Roma, sono di Tel Aviv.', 'No, non sono di Roma. Sono di Israele.',
  'No, non sono di Roma. Vengo da Tel Aviv.'];
// (with "and you?" — or any other way it02 asks it back: a text group, not a slot — a slot also takes a place said
// bare, and that is the next one's. The learner's own place still stands in for Tel Aviv and Israele there.)
const FROM_BACK = ['Non sono di qui, sono di Tel Aviv.', ...FROM, ...FROM_ROMA].flatMap((x) => [`${x} E tu?`, `${x} E tu, di dove sei?`, `${x} Tu di dove sei?`,
  `${x} E tu, da dove vieni?`, `${x} E tu, sei di qui?`, `${x} Tu sei di qui?`, `${x} E tu, sei di Roma?`, `${x} Tu sei di Roma?`]);

export default [
  {
    id: 'it-festa',
    // (open after it02, it03 and it31 — teaching position 4, the first Italian scene: how are you, names, where you are
    // from and goodbyes, all said with those units' words. She also asks what you do, fast: no job and no study is
    // taught yet, so the learner gets through it with the lifesavers of it01 and it02 — Non capisco, Più piano, per
    // favore, Parli inglese? Nothing said changes with the learner's gender: the answers that do, "Sono stanco" /
    // "Sono stanca", are taken in both forms)
    unlock: ['it02', 'it03', 'it31'],
    title: { en: 'At a party', he: 'במסיבה' },
    role: { en: 'You are at Giulia’s party in Rome and know no one there but her. A young woman comes over to talk to you. At a party, people your age say tu.', he: 'אתם במסיבה של ג׳וליה ברומא, ולא מכירים שם אף אחד חוץ ממנה. בחורה צעירה ניגשת לדבר איתכם. במסיבה, בני אותו גיל פונים זה לזה ב־tu.' },
    turns: [
      {
        app: ['Ciao! Come va?', 'Ciao! Tutto bene?'],
        task: { en: 'Say how you are, and ask how she is.', he: 'אמרו מה שלומכם, ושאלו מה שלומה.' },
        accept: [
          // (HOW_BACK[0] is the model itself)
          { t: 'Bene, grazie! E tu?', alt: HOW_BACK.slice(1) },
          // (how you are, without asking back: she does not answer what was not asked)
          { t: 'Bene, grazie.', alt: HOW.slice(1) },
        ],
        // asked back: she answers first
        next: { 0: 2 },
        model: 'Bene, grazie! E tu?',
      },
      {
        app: ['Io sono Sara. E tu, come ti chiami?', 'Io mi chiamo Sara. E tu, come ti chiami?'],
        task: { en: 'Tell her your name — and that you are glad to meet her.', he: 'אמרו לה איך קוראים לכם — ושנעים לכם להכיר.' },
        accept: [
          { slot: 'name', t: 'Mi chiamo Dani. Piacere!', alt: NAME_PIACERE },
        ],
        next: { 0: 3 },
        model: 'Mi chiamo Dani. Piacere!',
      },
      {
        app: ['Bene, bene, grazie! Io sono Sara. E tu, come ti chiami?', 'Tutto bene, grazie! Io mi chiamo Sara. E tu?'],
        task: { en: 'Tell her your name — and that you are glad to meet her.', he: 'אמרו לה איך קוראים לכם — ושנעים לכם להכיר.' },
        accept: [
          { slot: 'name', t: 'Mi chiamo Dani. Piacere!', alt: NAME_PIACERE },
        ],
        model: 'Mi chiamo Dani. Piacere!',
      },
      {
        app: ['Piacere! Sei di Roma?', 'Piacere mio! E sei di qui?'],
        task: { en: 'Say you are not from here, and where you are from.', he: 'אמרו שאתם לא מכאן, ומאיפה אתם.' },
        accept: [
          // (where from, and "and you?": she answers it at once)
          { t: 'Non sono di qui, sono di Tel Aviv. E tu?', alt: [...FROM_BACK.slice(1), 'Piacere! Non sono di qui, sono di Tel Aviv. E tu?', 'Piacere! No, sono di Tel Aviv. E tu?',
            'Piacere! No, non sono di qui. Sono di Tel Aviv. E tu?'] },
          { slot: 'place', t: 'Non sono di qui, sono di Tel Aviv.', alt: [...FROM, 'Piacere! Non sono di qui, sono di Tel Aviv.', 'Piacere! No, sono di Tel Aviv.', 'Piacere! Sono di Tel Aviv.',
            'Piacere! No, non sono di qui. Sono di Tel Aviv.'] },
          { t: FROM_ROMA[0], alt: FROM_ROMA.slice(1) },
          // (not from here, and no more: she asks where from)
          'it02:non_sono_di_qui',
          { t: 'No, non sono di qui.', alt: ['No.', 'No, non sono di qua.', 'No, io non sono di qui.', 'No, non sono di Roma.', 'Non sono di Roma.', 'No, non sono di qui, scusa.'] },
        ],
        next: { 0: 6, 1: 5, 2: 5 },
        model: 'Non sono di qui, sono di Tel Aviv.',
      },
      {
        app: ['Ah, no? E di dove sei?', 'No? Allora di dove sei?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          { t: 'Sono di Tel Aviv. E tu?', alt: FROM_BACK.filter((x) => x !== 'Sono di Tel Aviv. E tu?') },
          { slot: 'place', t: 'Sono di Tel Aviv.', alt: ['Non sono di qui, sono di Tel Aviv.', ...FROM.filter((x) => x !== 'Sono di Tel Aviv.')] },
        ],
        next: { 0: 6 },
        model: 'Sono di Tel Aviv.',
      },
      {
        app: ['Ah, che bello!', 'Ah, bello!'],
        task: { en: 'Ask her where she is from.', he: 'שאלו אותה מאיפה היא.' },
        accept: [
          'it02:di_dove_sei',
          'it02:sei_di_qui',
          { t: 'E tu, di dove sei?', alt: ['E tu? Di dove sei?', 'Tu di dove sei?', 'E tu?', 'E tu, sei di qui?', 'E tu? Sei di qui?', 'Tu sei di qui?', 'E tu, sei di Roma?', 'Sei di Roma?',
            'Tu sei di Roma?', 'E tu, da dove vieni?', 'Tu da dove vieni?', 'Grazie! E tu, di dove sei?', 'Grazie! E tu?', 'Sì! E tu, di dove sei?', 'Sì! E tu?'] },
        ],
        model: 'E tu, di dove sei?',
      },
      {
        // said fast, with words the learner has not met (cosa, fai, studi, lavori): what do you do?
        app: ['Io sono di qui, di Roma. E tu, cosa fai? Studi? Lavori?', 'Io? Sono di Roma, sì. E tu che fai, studi o lavori?'],
        task: { en: 'That went by fast. Say you do not understand, and ask her to speak more slowly.', he: 'זה עבר מהר. אמרו שאתם לא מבינים, ובקשו שתדבר לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Scusa, non capisco. Più piano, per favore.', alt: ['Non capisco. Più piano, per favore.', 'Scusami, non capisco. Più piano, per favore.', 'Scusa, non capisco.', 'Non capisco, scusa.',
            'Scusa? Non capisco.', 'Più piano, per favore.', 'Scusa, più piano, per favore.', 'Scusa, più piano.', 'Più piano, per piacere.', 'Più lentamente, per favore.',
            'Scusa?', 'Come?', 'Scusa, come?', 'Scusa, puoi ripetere?', 'Puoi ripetere, per favore?', 'Puoi parlare più piano?', 'Scusa, non ho capito.',
            'Non ho capito. Più piano, per favore.'] },
          'it01:sos_non_capisco',
          'it01:sos_piu_piano',
        ],
        model: 'Scusa, non capisco. Più piano, per favore.',
      },
      {
        app: ['Sono di Roma. E tu… cosa fai?', 'Sono di Roma, sì. E tu… che fai?'],
        task: { en: 'She is asking what you do — and you cannot say that in Italian yet. Say sorry, and ask whether she speaks English.', he: 'היא שואלת במה אתם עוסקים — ואת זה אתם עוד לא יודעים להגיד באיטלקית. אמרו סליחה, ושאלו אם היא מדברת אנגלית.' },
        accept: [
          'it02:sos_parli_inglese',
          { t: 'Scusa, parli inglese?', alt: ['Scusa, non capisco. Parli inglese?', 'Non capisco. Parli inglese?', 'Non capisco, scusa. Parli inglese?', 'Scusa, non capisco. Tu parli inglese?',
            'Scusami, parli inglese?', 'Scusa, tu parli inglese?', 'Tu parli inglese?', 'Ah, scusa! Parli inglese?', 'Scusa, parli l\'inglese?', 'Parli l\'inglese?',
            'Scusa, non capisco. Parli l\'inglese?', 'Mi dispiace, non capisco. Parli inglese?', 'Mi dispiace, parli inglese?', 'Scusa, parli inglese? Non capisco.'] },
        ],
        model: 'Scusa, parli inglese?',
      },
      {
        app: ['Sì, sì! Oh, scusa… Giulia mi chiama. Ci vediamo dopo!', 'Sì! Ah, scusa, è Giulia… A dopo!'],
        task: { en: 'Giulia is calling her over. Say goodbye: see you later.', he: 'ג׳וליה קוראת לה. היפרדו ממנה: נתראה אחר כך.' },
        accept: [
          'it31:ci_vediamo_dopo',
          { t: 'Ciao, a dopo!', alt: ['Ciao, Sara! A dopo!', 'Va bene, ciao! A dopo!', 'Ok, ciao! A dopo!', 'Ok, a dopo!', 'Va bene, a dopo!', 'A dopo, ciao!', 'Ciao, ci vediamo dopo!',
            'Ciao, Sara! Ci vediamo dopo!', 'Ciao! Ci vediamo!', 'Ciao, a più tardi!', 'Ciao, a presto!', 'Ciao ciao!', 'Ok, ciao!', 'Va bene, ciao!',
            'Ciao! Piacere di conoscerti!', 'Ciao, Sara! Piacere di conoscerti!', 'Piacere di conoscerti! A dopo!', 'Ciao! Buona serata!', 'Ciao, buona serata!',
            'Buona serata! A dopo!', 'A dopo, Sara!', 'Ci vediamo dopo, Sara!', 'Ciao, a dopo, Sara!', 'Certo, a dopo!'] },
          'it31:ci_vediamo',
          'it31:a_presto',
          'it01:ciao',
        ],
        model: 'Ciao, a dopo!',
      },
    ],
  },
  {
    id: 'it-bar',
    // (open after it04 and it06, as fr-cafe is: the barista's Lei is heard, never asked of the learner, and the
    // models need nothing later — the repair turn's model is the price asked again, "Scusi" comes with it09)
    unlock: ['it04', 'it06'],
    title: { en: 'At the bar', he: 'בבר' },
    role: { en: 'You are at a bar in Bologna, ordering at the counter. The barista speaks formally (Lei).', he: 'אתם בבר בבולוניה ומזמינים ליד הדלפק. הבריסטה מדבר בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno! Cosa prende?', 'Buongiorno, prego. Mi dica!'],
        task: { en: 'Say good morning and order a coffee.', he: 'אמרו בוקר טוב והזמינו קפה.' },
        accept: [
          'it04:vorrei_un_caffe',
          { t: 'Un caffè, per favore.', alt: ['Buongiorno, un caffè, per favore.', 'Buongiorno! Un caffè, per favore.', 'Vorrei un caffè, per favore.', 'Buongiorno, vorrei un caffè.', 'Buongiorno, vorrei un caffè, per favore.', 'Un caffè.', 'Per me un caffè.', 'Un caffè, grazie.', 'Un caffè, per piacere.', 'Buongiorno, un caffè.', 'Prendo un caffè.', 'Buongiorno, prendo un caffè.', 'Buongiorno! Vorrei un caffè, per piacere.', 'Buongiorno, un caffè per me.'] },
          'it04:un_caffe',
        ],
        model: 'Buongiorno! Un caffè, per favore.',
      },
      {
        app: ['Un caffè. Altro?', 'Un caffè, va bene. Prende altro?'],
        task: { en: 'Say that is all — or order a second coffee, for your friend.', he: 'אמרו שזה הכול — או הזמינו עוד קפה, בשביל החבר שלכם.' },
        accept: [
          'it04:non_voglio_niente',
          { t: 'No, grazie.', alt: ['No, grazie, basta così.', 'Basta così, grazie.', 'No, niente, grazie.', 'Niente, grazie.', 'No, grazie. Niente.', 'No, va bene così.', 'Va bene così, grazie.', 'No, grazie mille.', 'No, non voglio niente, grazie.', 'Basta così.', 'No, basta così.', 'No, basta così, grazie.', 'È tutto.', 'È tutto, grazie.', 'No, è tutto, grazie.', 'No, niente.', 'Nient\'altro, grazie.', 'No, nient\'altro, grazie.'] },
          'it06:due_caffe',
          { t: 'Sì, due caffè.', alt: ['Un altro caffè, per favore.', 'Sì, un altro caffè, per favore.', 'Sì, un caffè per il mio amico.', 'Sì, un caffè per la mia amica.', 'Un caffè per il mio amico.', 'Un caffè per la mia amica.', 'Due caffè.', 'Sì, due caffè, per favore.', 'Un altro caffè.', 'Sì, un altro caffè.', 'Sì, ancora un caffè, per favore.', 'Vorrei due caffè.', 'Sì, vorrei un altro caffè.', 'Sì, anche un caffè per lui.', 'Sì, anche un caffè per lei.', 'Un altro, per favore.', 'Sì, un altro, per favore.', 'Sì, un altro.', 'Anche un caffè per il mio amico.', 'Anche un caffè per la mia amica.', 'Sì, ancora un caffè.', 'Ancora un caffè, per favore.'] },
        ],
        // a second coffee: the price of two
        next: { 2: 4, 3: 4 },
        model: 'No, grazie.',
      },
      {
        // said fast, as at a busy counter
        app: ['Allora, un caffè: un euro e venti, grazie.', 'Bene, allora: un euro e trenta, prego.'],
        task: { en: 'That went by fast. Ask them to say it again.', he: 'זה עבר מהר. בקשו שיגידו את זה שוב.' },
        repair: true,
        accept: [
          { t: 'Scusi, quanto costa?', alt: ['Quanto costa?', 'Scusi?', 'Come, scusi?', 'Scusi, come?', 'Come?', 'Quanto?', 'Scusi, quanto?', 'Quant\'è?', 'Scusi, quant\'è?', 'Scusi, non capisco.', 'Non capisco, scusi.', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Può ripetere?', 'Scusi, può ripetere?', 'Quanto fa?', 'Scusi, quanto fa?'] },
          'it06:quanto_costa',
          'it01:sos_piu_piano',
          'it01:sos_non_capisco',
        ],
        model: 'Quanto costa?',
      },
      {
        app: ['Un euro e venti.', 'Un euro e trenta.'],
        task: { en: 'Say OK, and thank them.', he: 'אמרו בסדר, והודו.' },
        accept: [
          { t: 'Va bene, grazie.', alt: ['Ok, grazie.', 'Grazie mille.', 'Sì, grazie.', 'Va bene. Grazie mille.', 'Ah, ok. Grazie.', 'Ecco, grazie.', 'Ecco a Lei.', 'Ecco a Lei, grazie.', 'Ah, va bene. Grazie.'] },
          'it01:grazie',
        ],
        next: { 0: 6, 1: 6 },
        model: 'Va bene, grazie.',
      },
      {
        // said fast: the price of two coffees
        app: ['Allora, due caffè: due euro e quaranta, grazie.', 'Bene, allora: due euro e sessanta, prego.'],
        task: { en: 'That went by fast. Ask them to say it again.', he: 'זה עבר מהר. בקשו שיגידו את זה שוב.' },
        repair: true,
        accept: [
          { t: 'Scusi, quanto costa?', alt: ['Quanto costa?', 'Scusi?', 'Come, scusi?', 'Scusi, come?', 'Come?', 'Quanto?', 'Scusi, quanto?', 'Quant\'è?', 'Scusi, quant\'è?', 'Scusi, non capisco.', 'Non capisco, scusi.', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Può ripetere?', 'Scusi, può ripetere?', 'Quanto fa?', 'Scusi, quanto fa?'] },
          'it06:quanto_costa',
          'it01:sos_piu_piano',
          'it01:sos_non_capisco',
        ],
        model: 'Quanto costa?',
      },
      {
        app: ['Due euro e quaranta.', 'Due euro e sessanta.'],
        task: { en: 'Say OK, and thank them.', he: 'אמרו בסדר, והודו.' },
        accept: [
          { t: 'Va bene, grazie.', alt: ['Ok, grazie.', 'Grazie mille.', 'Sì, grazie.', 'Va bene. Grazie mille.', 'Ah, ok. Grazie.', 'Ecco, grazie.', 'Ecco a Lei.', 'Ecco a Lei, grazie.', 'Ah, va bene. Grazie.'] },
          'it01:grazie',
        ],
        model: 'Va bene, grazie.',
      },
      {
        app: ['Grazie a Lei! Ma Lei è di qui?', 'Grazie! Ma Lei di dov\'è?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          { slot: 'place', t: 'Sono di Tel Aviv.', alt: ['No, sono di Tel Aviv.', 'No, non sono di qui. Sono di Tel Aviv.', 'Non sono di qui, sono di Tel Aviv.', 'Sono di Israele.', 'No, sono di Israele.', 'Vengo da Israele.', 'Vengo da Tel Aviv.', 'Sono israeliano, di Tel Aviv.', 'Sono israeliana, di Tel Aviv.', 'No, sono israeliano, di Tel Aviv.', 'No, sono israeliana, di Tel Aviv.', 'di Tel Aviv.', 'No, di Tel Aviv.'] },
          // ("di Tel Aviv." in lower case on purpose: a capital "Di" hides the place from the slot in js/grade.js, so "Di Haifa." would not be taken)
          'it02:non_sono_di_qui',
          'it09:sono_israeliano',
          'it09:sono_israeliana',
          { t: 'No, sono israeliano.', alt: ['No, sono israeliana.', 'No, non sono di qui. Sono israeliano.', 'No, non sono di qui. Sono israeliana.'] },
        ],
        model: 'Sono di Tel Aviv.',
      },
      {
        app: ['Che bello! Buona giornata!', 'Bello! Arrivederci, e buona giornata!'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Grazie, arrivederci!', alt: ['Grazie, buona giornata!', 'Buona giornata!', 'Grazie mille, arrivederci.', 'Arrivederci, grazie!', 'Grazie, anche a Lei!', 'Grazie, anche a Lei. Arrivederci!', 'Ciao, grazie!', 'Grazie mille, buona giornata!', 'Anche a Lei!', 'Arrivederci, buona giornata!', 'Grazie, altrettanto!', 'Altrettanto!', 'Buona giornata anche a Lei!', 'Grazie, buona giornata anche a Lei!', 'Grazie! Buona giornata anche a Lei!'] },
          'it01:arrivederci',
          'it01:grazie',
          'it01:ciao',
        ],
        model: 'Grazie, arrivederci!',
      },
    ],
  },
  {
    id: 'it-scusi',
    // (open after it06, it09 and it31 — teaching position 10: Permesso (it31), Mi scusi (it09), the time (it06) and
    // thanks. Everyone is a stranger: the answers listed are formal, as it09 teaches, and a bare "Scusa!" is no apology
    // here — though the grader still forgives a "Scusa," before a right answer, as it forgives any polite word)
    unlock: ['it06', 'it09', 'it31'],
    title: { en: 'Excuse me!', he: 'סליחה!' },
    role: { en: 'A busy morning in Milan, and you are in a hurry. Everyone you meet is a stranger: they speak formally (Lei), and so do you.', he: 'בוקר עמוס במילאנו, ואתם ממהרים. כל מי שאתם פוגשים זר לכם: הם מדברים בלשון רשמית (Lei), וגם אתם.' },
    turns: [
      {
        // on a crowded tram: "Are you getting off (at the next stop)?" (scende, prossima: not met yet)
        app: ['Scusi, Lei scende?', 'Scende alla prossima?'],
        task: { en: 'You are on a crowded tram, and this is your stop. A woman in front of the door asks whether you are getting off. Say yes, and ask to get past.', he: 'אתם בחשמלית צפופה, וזאת התחנה שלכם. אישה שעומדת מול הדלת שואלת אם אתם יורדים. אמרו כן, ובקשו לעבור.' },
        accept: [
          { t: 'Sì, permesso!', alt: ['Sì, sì. Permesso!', 'Sì! Permesso, scusi.', 'Sì, scusi. Permesso!', 'Sì, mi scusi. Permesso!', 'Sì, grazie. Permesso!', 'Sì, permesso, grazie.',
            'Permesso!', 'Permesso, scusi!', 'Scusi, permesso!', 'Mi scusi, permesso!', 'Permesso, grazie!', 'Sì, scendo. Permesso!', 'Sì, scendo. Permesso, scusi.',
            // ("Scusi!" asks to get past, too — with "Sì" before it: a bare "Scusi?" still asks for the line again)
            'Sì, scusi!', 'Sì, mi scusi!', 'Sì, scusi, scusi!', 'Scusi, permesso, scendo!', 'Permesso, scendo!', 'Sì, scusi, posso passare?', 'Scusi, posso passare?'] },
          'it31:permesso',
        ],
        model: 'Sì, permesso!',
      },
      {
        app: ['Ahi! Attenzione!', 'Ahi! Ma guardi dove va!'],
        task: { en: 'Off the tram, looking at your phone, you bump into a man. Say sorry.', he: 'כשאתם יורדים מהחשמלית ומסתכלים בטלפון, אתם נתקלים בגבר. אמרו סליחה.' },
        accept: [
          'it09:scusi',
          { t: 'Mi scusi!', alt: ['Oh, mi scusi!', 'Oh, scusi!', 'Scusi, scusi!', 'Mi scusi, mi scusi!', 'Scusi tanto!', 'Mi scusi tanto!', 'Mi scusi, signore!', 'Scusi, signore!',
            'Oh, scusi, signore!', 'Scusi! Mi dispiace.', 'Mi scusi, mi dispiace!', 'Oh, mi scusi tanto!', 'Ah, mi scusi!', 'Ah, scusi!', 'Oddio, mi scusi!',
            'Mi scusi, signore, mi dispiace.', 'Mi dispiace!', 'Oh, mi dispiace!'] },
        ],
        model: 'Mi scusi!',
      },
      {
        app: ['Niente, niente. Non si preoccupi.', 'Va bene, va bene… non fa niente.'],
        task: { en: 'He is fine. You are late: ask him the time.', he: 'הוא בסדר. אתם מאחרים: שאלו אותו מה השעה.' },
        accept: [
          'it06:che_ore_sono',
          { t: 'Scusi, che ore sono?', alt: ['Mi scusi, che ore sono?', 'Scusi, che ora è?', 'Mi scusi, che ora è?', 'Scusi, che ore sono, per favore?', 'Che ore sono, per favore?',
            'Scusi, signore, che ore sono?', 'Grazie. Scusi, che ore sono?', 'Grazie! Che ore sono, per favore?', 'Grazie, è molto gentile. Che ore sono?',
            'Scusi, ha un minuto? Che ore sono?', 'Scusi, sa che ore sono?', 'Mi scusi, sa che ore sono?', 'Mi scusi, sa che ora è?', 'Scusi, sa che ora è?',
            'Scusi, signore, che ora è?', 'Scusi, ha l\'ora?', 'Mi scusi, ha l\'ora?', 'Scusi, che ore sono adesso?'] },
        ],
        model: 'Scusi, che ore sono?',
      },
      {
        // said fast (the numbers of it06: the line said slowly next is one the learner can follow)
        app: ['Sono le dieci e cinque.', 'Sono le nove e dieci.'],
        task: { en: 'That went by fast. Ask him to say it again, more slowly.', he: 'זה עבר מהר. בקשו שיגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Scusi, più piano, per favore.', alt: ['Mi scusi, più piano, per favore.', 'Più piano, per favore.', 'Più piano, per piacere.', 'Più lentamente, per favore.',
            'Scusi, non capisco.', 'Mi scusi, non capisco.', 'Non capisco, scusi.', 'Scusi, non capisco. Più piano, per favore.', 'Scusi?', 'Come, scusi?', 'Scusi, come?',
            'Scusi, che ore sono?', 'Che ore sono, scusi?', 'Scusi, può ripetere?', 'Può ripetere, per favore?', 'Può parlare più piano?', 'Scusi, non ho capito.',
            'Scusi, può ripetere più piano?', 'Mi scusi, può ripetere più piano?'] },
          'it01:sos_piu_piano',
          'it01:sos_non_capisco',
        ],
        model: 'Scusi, più piano, per favore.',
      },
      {
        app: ['Sono le dieci e cinque.', 'Sono le nove e dieci.'],
        task: { en: 'Thank him — that was very kind of him.', he: 'הודו לו — זה היה נחמד מאוד מצדו.' },
        accept: [
          'it09:e_molto_gentile',
          { t: 'Grazie mille!', alt: ['Grazie mille, è molto gentile!', 'Grazie, molto gentile!', 'Molto gentile, grazie!', 'Grazie, signore!', 'Grazie mille, signore!', 'Ah, grazie!',
            'Grazie tante!', 'Ok, grazie!', 'Va bene, grazie!', 'Va bene, grazie mille!', 'Ah, grazie mille!', 'Grazie, signore. È molto gentile.',
            'Le dieci e cinque? Grazie!', 'Le dieci e cinque. Grazie mille!', 'Ah, le dieci e cinque! Grazie, è molto gentile.', 'Le nove e dieci? Grazie!',
            'Le nove e dieci. Grazie mille!', 'Ah, le nove e dieci! Grazie, è molto gentile.', 'Grazie, è gentilissimo!', 'Grazie, gentilissimo!', 'Perfetto, grazie!',
            // (thanks and goodbye at once: a goodbye cannot be joined on to a thanks here)
            'Grazie, è molto gentile. Arrivederci!', 'Grazie mille, arrivederci!'] },
          'it01:grazie',
        ],
        model: 'Grazie, è molto gentile!',
      },
      {
        app: ['Prego! Buona giornata!', 'Di niente. Buona giornata!'],
        task: { en: 'He wishes you a nice day. Wish him the same, and say goodbye.', he: 'הוא מאחל לכם יום טוב. אחלו גם לו, והיפרדו.' },
        accept: [
          { t: 'Grazie, anche a Lei! Arrivederci!', alt: ['Grazie, anche a Lei!', 'Anche a Lei!', 'Anche a Lei, grazie!', 'Anche a Lei! Arrivederci!', 'Grazie mille, anche a Lei!',
            'Buona giornata anche a Lei!', 'Grazie, buona giornata anche a Lei!', 'Grazie! Buona giornata anche a Lei!', 'Grazie, buona giornata anche a Lei! Arrivederci!',
            'Arrivederci, e buona giornata anche a Lei!', 'Grazie, altrettanto!', 'Altrettanto!', 'Altrettanto, grazie!', 'Grazie, altrettanto! Arrivederci!',
            'Grazie mille, altrettanto!', 'Grazie, ugualmente!', 'Grazie, buona giornata!', 'Buona giornata! Arrivederci!', 'Arrivederci, buona giornata!',
            'Grazie, buona giornata! Arrivederci!'] },
          'it31:buona_giornata',
          // (a goodbye with no wish is what many say, too)
          { t: 'Grazie, arrivederci!', alt: ['Grazie mille, arrivederci!', 'Va bene, grazie. Arrivederci!', 'Arrivederci, grazie!', 'Arrivederla!', 'Grazie, arrivederla!'] },
          'it01:arrivederci',
        ],
        model: 'Grazie, anche a Lei! Arrivederci!',
      },
    ],
  },
  {
    id: 'it-strada',
    unlock: ['it08', 'it09', 'it10', 'it24'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are in Florence, looking for the museum — or the station. You stop a woman in the street; she speaks formally (Lei).', he: 'אתם בפירנצה ומחפשים את המוזיאון — או את התחנה. אתם עוצרים אישה ברחוב; היא מדברת בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Sì? Mi dica.', 'Buongiorno! Posso aiutarLa?'],
        task: { en: 'Excuse yourself and ask the way to the museum — or to the station.', he: 'בקשו סליחה ושאלו איך מגיעים למוזיאון — או לתחנה.' },
        accept: [
          { t: 'Scusi, per il museo?', alt: ['Mi scusi, per il museo?', 'Scusi, per andare al museo?', 'Scusi, dov\'è il museo?', 'Dov\'è il museo?', 'Scusi, il museo?', 'Buongiorno, per il museo?', 'Scusi, dov\'è il museo, per favore?', 'Il museo, per favore?', 'Per il museo, per favore?', 'Buongiorno, dov\'è il museo?', 'Scusi, mi può aiutare? Dov\'è il museo?', 'Scusi, vado al museo. Dov\'è?', 'Mi scusi, dov\'è il museo?', 'Scusi, dove è il museo?', 'Scusi, come si va al museo?', 'Scusi, cerco il museo.'] },
          'it24:scusi_per_la_stazione',
          'it08:dove_e_la_stazione',
          { t: 'Scusi, dov\'è la stazione?', alt: ['La stazione, per favore?', 'Scusi, la stazione?', 'Per la stazione, per favore?', 'Buongiorno, per la stazione?', 'Scusi, dov\'è la stazione, per favore?', 'Buongiorno, dov\'è la stazione?', 'Scusi, mi può aiutare? Dov\'è la stazione?', 'Scusi, vado alla stazione. Dov\'è?', 'Mi scusi, dov\'è la stazione?', 'Scusi, dove è la stazione?', 'Scusi, come si va alla stazione?', 'Scusi, cerco la stazione.'] },
        ],
        // the station: other directions, then the same "is it far?"
        next: { 1: 3, 2: 3, 3: 3 },
        model: 'Scusi, per il museo?',
      },
      {
        // fast, with a word the learner has not met (semaforo): asking what it means answers it too
        app: ['Il museo? Allora, vada sempre dritto fino al semaforo, e giri a destra.', 'Ah, il museo! Vada sempre dritto, e al semaforo giri a destra.'],
        task: { en: 'That was too fast for you, with a word you do not know. Ask her to say it again, more slowly — or ask what the word means.', he: 'זה היה מהר מדי בשבילכם, ועם מילה שאתם לא מכירים. בקשו שתגיד את זה שוב, לאט יותר — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          'it10:puo_parlare_piu_piano',
          'it10:puo_ripetere',
          'it01:sos_piu_piano',
          'it10:non_ho_capito',
          'it10:come_scusi',
          { t: 'Scusi, può ripetere più piano?', alt: ['Può ripetere più piano, per favore?', 'Scusi, non ho capito. Può ripetere?', 'Scusi, può ripetere, per favore?', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Scusi, non capisco.', 'Può ripetere?', 'Scusi, può ripetere?'] },
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire semaforo?', alt: ['Cosa vuol dire semaforo?', 'Semaforo? Cosa vuol dire?', 'Che cosa vuol dire semaforo?', 'Semaforo?', 'Scusi, cosa vuol dire?', 'Cosa significa semaforo?'] },
        ],
        model: 'Può parlare più piano?',
      },
      {
        app: ['Vada sempre dritto, e giri a destra.', 'Sempre dritto… e poi a destra.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'Sempre dritto e a destra?', alt: ['Sempre dritto e poi a destra?', 'Sempre dritto, e poi a destra?', 'Dritto e a destra?', 'Sempre dritto e giro a destra?', 'Allora, sempre dritto e a destra?', 'Va bene: sempre dritto e a destra.', 'Sempre dritto e a destra.', 'Ok, sempre dritto e a destra.', 'Sempre diritto e a destra?', 'Vado sempre dritto e giro a destra?', 'Sempre dritto, e al semaforo a destra?', 'Ho capito: sempre dritto e a destra.', 'Ah, ho capito! Sempre dritto e a destra.', 'Sempre dritto e poi giro a destra?', 'Sempre dritto, poi a destra?', 'Dritto e poi a destra?', 'Vado dritto e giro a destra?'] },
        ],
        next: { 0: 5 },
        model: 'Sempre dritto e a destra?',
      },
      {
        // fast, with words the learner has not met (dopo, semaforo; poi): asking what one means answers it too
        app: ['La stazione? Allora, attraversi la piazza e prenda la seconda a sinistra, dopo il semaforo.', 'Ah, la stazione… Attraversi la piazza, e poi la seconda strada a sinistra, vicino al bar.'],
        task: { en: 'That was too fast for you, with a word you do not know. Ask her to say it again, more slowly — or ask what the word means.', he: 'זה היה מהר מדי בשבילכם, ועם מילה שאתם לא מכירים. בקשו שתגיד את זה שוב, לאט יותר — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          'it10:puo_parlare_piu_piano',
          'it10:puo_ripetere',
          'it01:sos_piu_piano',
          'it10:non_ho_capito',
          'it10:come_scusi',
          { t: 'Scusi, può ripetere più piano?', alt: ['Può ripetere più piano, per favore?', 'Scusi, non ho capito. Può ripetere?', 'Scusi, può ripetere, per favore?', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Scusi, non capisco.', 'Può ripetere?', 'Scusi, può ripetere?'] },
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire semaforo?', alt: ['Cosa vuol dire semaforo?', 'Semaforo? Cosa vuol dire?', 'Che cosa vuol dire semaforo?', 'Semaforo?', 'Scusi, cosa vuol dire?', 'Cosa significa semaforo?', 'Cosa vuol dire dopo?', 'Cosa vuol dire poi?'] },
        ],
        model: 'Può parlare più piano?',
      },
      {
        app: ['Attraversi la piazza, e prenda la seconda a sinistra.', 'La piazza… e poi la seconda a sinistra.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'La piazza e la seconda a sinistra?', alt: ['La piazza e poi la seconda a sinistra?', 'La piazza, e la seconda a sinistra?', 'Attraverso la piazza e prendo la seconda a sinistra?', 'Attraverso la piazza e poi la seconda a sinistra?', 'Attraversi la piazza e la seconda a sinistra?', 'La seconda a sinistra?', 'Dopo la piazza, la seconda a sinistra?', 'Ok, la piazza e la seconda a sinistra.', 'Va bene: la piazza e la seconda a sinistra.', 'Allora, la piazza e la seconda a sinistra?', 'La piazza e poi la seconda strada a sinistra?', 'Ho capito: la piazza e la seconda a sinistra.', 'Ah, ho capito! La piazza e la seconda a sinistra.', 'La seconda a sinistra dopo la piazza?', 'La seconda strada a sinistra?'] },
        ],
        model: 'La piazza e la seconda a sinistra?',
      },
      {
        app: ['Sì, esatto.', 'Sì, sì. Esatto!'],
        task: { en: 'Ask whether it is far.', he: 'שאלו אם זה רחוק.' },
        accept: [
          'it24:e_lontano',
          { t: 'Grazie. È lontano?', alt: ['Va bene, grazie. È lontano?', 'Ok. È lontano?', 'Ed è lontano?', 'Ma è lontano?', 'È lontano da qui?', 'Grazie, ma è lontano?', 'Perfetto. È lontano?', 'È vicino?', 'Grazie. È vicino?', 'Quanto è lontano?'] },
        ],
        model: 'Grazie. È lontano?',
      },
      {
        app: ['No, no: sono cinque minuti a piedi.', 'No, sono dieci minuti a piedi.'],
        task: { en: 'Thank her — she was very kind — and say goodbye.', he: 'הודו לה — היא הייתה נחמדה מאוד — ואמרו להתראות.' },
        accept: [
          'it09:e_molto_gentile',
          { t: 'Grazie, è molto gentile. Arrivederci!', alt: ['Grazie mille, arrivederci!', 'Grazie, arrivederci.', 'Grazie mille, è molto gentile.', 'Molto gentile, grazie. Arrivederci!', 'Grazie, buona giornata!', 'Grazie mille. Buona giornata!', 'Perfetto, grazie. Arrivederci!', 'Meno male! Grazie, arrivederci.', 'Molto gentile, grazie.', 'Grazie mille, è molto gentile. Arrivederci!'] },
          'it01:grazie',
          'it01:arrivederci',
        ],
        model: 'Grazie, è molto gentile. Arrivederci!',
      },
    ],
  },
  {
    id: 'it-alimentari',
    unlock: ['it22', 'it23'],
    title: { en: 'At the deli counter', he: 'בדלפק המעדנייה' },
    role: { en: 'You are in a small grocery shop in Bologna, at the deli counter. The shopkeeper speaks formally (Lei).', he: 'אתם במכולת קטנה בבולוניה, ליד דלפק המעדנייה. המוכר מדבר בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno! Desidera?', 'Buongiorno! Prego, mi dica.'],
        task: { en: 'Say good morning and ask for some bread.', he: 'אמרו בוקר טוב ובקשו לחם.' },
        accept: [
          'it23:vorrei_del_pane',
          { t: 'Buongiorno, vorrei del pane.', alt: ['Buongiorno! Vorrei del pane, per favore.', 'Del pane, per favore.', 'Buongiorno, del pane, per favore.', 'Vorrei un po\' di pane, per favore.', 'Buongiorno, vorrei un po\' di pane.', 'Mi dà del pane, per favore?', 'Un po\' di pane, per favore.', 'Il pane, per favore.', 'Vorrei del pane, per piacere.', 'Buongiorno, mi dà del pane?'] },
        ],
        model: 'Buongiorno, vorrei del pane.',
      },
      {
        app: ['Ecco il pane. Altro?', 'Ecco a Lei. Desidera altro?'],
        task: { en: 'Ask for two hundred grams of cheese — or as much as you want.', he: 'בקשו מאתיים גרם גבינה — או כמה שאתם רוצים.' },
        accept: [
          'it23:due_etti_di_formaggio',
          { slot: 'number', t: 'Due etti di formaggio, per favore.', alt: ['Vorrei due etti di formaggio.', 'Sì, due etti di formaggio, per favore.', 'Sì, vorrei due etti di formaggio.', 'Due etti di formaggio.', 'Mi dà due etti di formaggio?', 'Mi dà due etti di formaggio, per favore?', 'Duecento grammi di formaggio, per favore.', 'Vorrei duecento grammi di formaggio.', 'Sì, anche due etti di formaggio.', 'E due etti di formaggio, per favore.', 'Un etto di formaggio, per favore.', 'Vorrei un etto di formaggio.', 'Sì, un etto di formaggio.', 'Mezzo chilo di formaggio, per favore.', 'Sì, del formaggio: due etti, per favore.', 'Due etti.', 'Anche due etti di formaggio.', 'Sì, vorrei anche due etti di formaggio.', 'Duecento grammi di formaggio.'] },
        ],
        model: 'Due etti di formaggio, per favore.',
      },
      {
        app: ['Ecco il formaggio. Altro?', 'Ecco qua. Qualcos\'altro?'],
        task: { en: 'Ask whether they have any milk — or say that is all.', he: 'שאלו אם יש להם חלב — או אמרו שזה הכול.' },
        accept: [
          'it23:ce_del_latte',
          { t: 'Avete del latte?', alt: ['Ha del latte?', 'Sì, c\'è del latte?', 'Avete latte?', 'C\'è anche del latte?', 'E del latte, c\'è?', 'Sì, avete del latte?', 'Vorrei anche del latte.', 'Anche del latte, per favore.', 'Sì, del latte, per favore.', 'Avete anche del latte?', 'Del latte, per favore.', 'Vorrei del latte.', 'Vorrei del latte, per favore.'] },
          'it23:basta_cosi',
          { t: 'No, grazie.', alt: ['Niente, grazie.', 'No, niente, grazie.', 'No, è tutto.', 'No, è tutto, grazie.', 'Va bene così, grazie.', 'No, va bene così.', 'No, nient\'altro.'] },
        ],
        // that is all: straight to the price
        next: { 2: 4, 3: 4 },
        model: 'C\'è del latte?',
      },
      {
        app: ['Il latte? No, mi dispiace, oggi non c\'è.', 'Latte? Eh, no, oggi non c\'è!'],
        task: { en: 'Say what a pity — that is all, then.', he: 'אמרו שחבל — אז זה הכול.' },
        accept: [
          { t: 'Che peccato! Basta così, grazie.', alt: ['Peccato! Allora basta così.', 'Che peccato. Allora basta così, grazie.', 'Peccato. Basta così, grazie.', 'Va bene, basta così.', 'Allora basta così, grazie.', 'Che peccato! Allora è tutto.', 'Peccato. Nient\'altro, grazie.', 'Ok, basta così, grazie.', 'Non c\'è problema. Basta così.', 'Va bene, grazie. Basta così.', 'Che peccato! Allora basta così.', 'Peccato! Basta così.', 'Che peccato! Nient\'altro, grazie.', 'Allora è tutto, grazie.', 'Peccato. Va bene così, grazie.'] },
          'it17:che_peccato',
          'it23:basta_cosi',
        ],
        model: 'Che peccato! Basta così, grazie.',
      },
      {
        // said fast
        app: ['Allora, pane e formaggio… sono sette euro e ottanta.', 'Bene: pane e formaggio, fanno dodici euro e venti in tutto.'],
        task: { en: 'That went by fast. Ask them to say the price again.', he: 'זה עבר מהר. בקשו שיגידו שוב את המחיר.' },
        repair: true,
        accept: [
          { t: 'Scusi, quanto fa?', alt: ['Scusi, quanto?', 'Scusi, quant\'è?', 'Scusi, quanto costa?', 'Quanto costa?', 'Scusi, può ripetere?', 'Scusi, non ho capito.', 'Più piano, per favore.', 'Scusi, quanto fa in tutto?', 'Può ripetere?'] },
          'it11:quanto_fa',
          'it10:puo_ripetere',
          'it10:come_scusi',
        ],
        model: 'Scusi, quanto fa?',
      },
      {
        app: ['Sette euro e ottanta.', 'Dodici euro e venti.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'it22:posso_pagare_con_la_carta',
          { t: 'Va bene. Posso pagare con la carta?', alt: ['Ok. Posso pagare con la carta?', 'Con la carta, va bene?', 'Grazie. Posso pagare con la carta?', 'La carta va bene?', 'Va bene. Si può pagare con la carta?', 'E posso pagare con la carta?'] },
        ],
        model: 'Posso pagare con la carta?',
      },
      {
        // under ten euros, many small shops take no card: the run with the smaller sum hears a no
        app: ['Con la carta? No, scusi: con la carta solo da dieci euro in su.', 'Sì, certo! Prego.'],
        task: { en: 'Pay as they ask — cash or card — then thank them and say goodbye.', he: 'שלמו כמו שמבקשים — מזומן או כרטיס — ואז הודו ואמרו להתראות.' },
        accept: [
          { t: 'Va bene. Grazie, arrivederci!', alt: ['Ecco. Grazie, arrivederci!', 'Grazie, arrivederci.', 'Grazie mille, arrivederci!', 'Ok, ecco. Grazie!', 'Va bene, grazie. Buona giornata!', 'Grazie, buona giornata!', 'Ecco a Lei. Arrivederci!', 'Non c\'è problema. Grazie, arrivederci!', 'Nessun problema. Arrivederci!', 'Ecco a Lei. Grazie, arrivederci!', 'Grazie mille, buona giornata!'] },
          'it01:grazie',
          'it01:arrivederci',
        ],
        model: 'Va bene. Grazie, arrivederci!',
      },
    ],
  },
  {
    id: 'it-biglietto',
    unlock: ['it10', 'it15', 'it24'],
    title: { en: 'A train ticket', he: 'כרטיס לרכבת' },
    role: { en: 'You are at the ticket office of Florence station and want to go to Rome. The clerk speaks formally (Lei).', he: 'אתם בקופה של תחנת הרכבת בפירנצה ורוצים לנסוע לרומא. הפקידה מדברת בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno! Mi dica.', 'Buongiorno. Prego, dove va?'],
        task: { en: 'Ask for a ticket to Rome — or first ask what time the next train leaves.', he: 'בקשו כרטיס לרומא — או קודם שאלו מתי יוצאת הרכבת הבאה.' },
        accept: [
          'it24:un_biglietto_per_roma',
          // (the numbers of tickets listed, not a number slot: that would take a bare "Due." as an answer to "Dove va?")
          { t: 'Un biglietto per Roma.', alt: ['Buongiorno, un biglietto per Roma.', 'Due biglietti per Roma.', 'Tre biglietti per Roma.', 'Quattro biglietti per Roma.', 'Due biglietti per Roma, per favore.', 'Vorrei due biglietti per Roma.', 'Vorrei tre biglietti per Roma.', 'Buongiorno, due biglietti per Roma.', 'Buongiorno, due biglietti per Roma, per favore.', 'Buongiorno, tre biglietti per Roma.', 'Buongiorno, un biglietto per Roma, per favore.', 'Per Roma, per favore.', 'Roma, per favore.', 'Vorrei un biglietto per Roma, per favore.', 'Buongiorno, vorrei un biglietto per Roma.', 'Buongiorno, vorrei due biglietti per Roma.'] },
          { t: 'Andata e ritorno per Roma, per favore.', alt: ['Un biglietto di andata e ritorno per Roma, per favore.', 'Un biglietto per Roma, andata e ritorno.', 'Un biglietto per Roma, andata e ritorno, per favore.', 'Vorrei un biglietto di andata e ritorno per Roma.', 'Roma, andata e ritorno, per favore.', 'Buongiorno, andata e ritorno per Roma, per favore.', 'Due biglietti per Roma, andata e ritorno.', 'Due biglietti di andata e ritorno per Roma, per favore.', 'Un biglietto di andata e ritorno per Roma.', 'Andata e ritorno per Roma.', 'Un biglietto per Roma, per favore. Andata e ritorno.'] },
          'it24:a_che_ora_parte_il_prossimo_treno',
          { t: 'A che ora parte il prossimo treno per Roma?', alt: ['Quando parte il prossimo treno per Roma?', 'Buongiorno, a che ora parte il prossimo treno per Roma?', 'Scusi, a che ora parte il prossimo treno?', 'Il prossimo treno per Roma, a che ora parte?', 'Il prossimo treno per Roma?', 'Buongiorno, quando parte il prossimo treno per Roma?', 'A che ora parte il treno per Roma?', 'Scusi, a che ora parte il treno per Roma?', 'Quando parte il treno per Roma?'] },
        ],
        // the return already said: not asked; the time first: told the next train, then the ticket
        next: { 2: 3, 3: 2, 4: 2 },
        model: 'Un biglietto per Roma, per favore.',
      },
      {
        app: ['Solo andata o andata e ritorno?', 'Bene. Solo andata, o andata e ritorno?'],
        task: { en: 'Ask for a return ticket — or one way, if you are staying there.', he: 'בקשו כרטיס הלוך ושוב — או רק הלוך, אם אתם נשארים שם.' },
        accept: [
          'it24:andata_e_ritorno',
          { t: 'Solo andata, per favore.', alt: ['Solo andata.', 'Solo andata, grazie.', 'Andata, per favore.', 'Solo andata, per piacere.'] },
          { t: 'Andata e ritorno, grazie.', alt: ['Due biglietti di andata e ritorno.', 'Due andata e ritorno, per favore.', 'Andata e ritorno, tutti e due.'] },
        ],
        next: { 0: 3, 1: 3, 2: 3 },
        model: 'Andata e ritorno, per favore.',
      },
      {
        app: ['Il prossimo parte alle dieci e un quarto. Le faccio il biglietto?', 'Il prossimo è alle undici e mezza. Vuole il biglietto?'],
        task: { en: 'Say yes, and ask for a return ticket.', he: 'אמרו כן, ובקשו כרטיס הלוך ושוב.' },
        accept: [
          { t: 'Sì, andata e ritorno, per favore.', alt: ['Sì, un biglietto di andata e ritorno, per favore.', 'Sì, grazie. Andata e ritorno.', 'Sì, andata e ritorno.', 'Sì, un biglietto per Roma, andata e ritorno.', 'Sì, due biglietti di andata e ritorno, per favore.', 'Sì, per favore. Andata e ritorno.', 'Sì, un biglietto andata e ritorno.', 'Sì, grazie. Un biglietto di andata e ritorno.', 'Sì, un biglietto di andata e ritorno.'] },
          'it24:andata_e_ritorno',
        ],
        model: 'Sì, andata e ritorno, per favore.',
      },
      {
        app: ['Ecco il biglietto. Il treno parte alle dieci e un quarto.', 'Ecco a Lei. Il treno parte alle undici e mezza.'],
        task: { en: 'Ask which platform it leaves from.', he: 'שאלו מאיזה רציף היא יוצאת.' },
        accept: [
          'it24:da_che_binario_parte',
          { t: 'Da che binario parte?', alt: ['Da quale binario parte?', 'Grazie. Da che binario parte?', 'Che binario?', 'Quale binario?', 'Da che binario?', 'E il binario?', 'Da che binario parte il treno?', 'Da quale binario parte il treno?', 'Grazie. Da quale binario?', 'Il binario, per favore?', 'Qual è il binario?', 'Grazie. E da che binario parte?'] },
        ],
        model: 'Da che binario parte?',
      },
      {
        // said fast, with a word the learner has not met (attenzione): asking what it means answers it too
        app: ['Binario sedici. Ma attenzione: oggi il treno è in ritardo di venti minuti.', 'Allora, binario nove… ma oggi è in ritardo di mezz\'ora, attenzione!'],
        task: { en: 'That went by fast, with a word you do not know. Ask her to say it again — or ask what the word means.', he: 'זה עבר מהר, ועם מילה שאתם לא מכירים. בקשו שתגיד את זה שוב — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          { t: 'Scusi, può ripetere?', alt: ['Scusi?', 'Scusi, che binario?', 'Che binario, scusi?', 'Scusi, non ho capito.', 'Può parlare più piano, per favore?', 'Più piano, per favore.', 'Può ripetere, per favore?', 'Scusi, può ripetere, per favore?', 'Scusi, da che binario?', 'Scusi, quale binario?', 'Può ripetere?', 'Che binario?', 'Quale binario?'] },
          'it10:puo_ripetere',
          'it10:non_ho_capito',
          'it10:come_scusi',
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire attenzione?', alt: ['Cosa vuol dire attenzione?', 'Attenzione? Cosa vuol dire?', 'Che cosa vuol dire attenzione?', 'Attenzione?', 'Scusi, cosa vuol dire?', 'Cosa significa attenzione?'] },
        ],
        model: 'Scusi, può ripetere?',
      },
      {
        app: ['Binario sedici. Il treno è in ritardo: venti minuti.', 'Binario nove. Il treno è in ritardo: mezz\'ora.'],
        task: { en: 'Say OK, and ask whether you have to change trains.', he: 'אמרו בסדר, ושאלו אם צריך להחליף רכבת.' },
        accept: [
          'it24:devo_cambiare',
          { t: 'Va bene. Devo cambiare?', alt: ['Ok, grazie. Devo cambiare?', 'Grazie. Devo cambiare treno?', 'Va bene. Devo cambiare treno?', 'E devo cambiare?', 'Va bene. Bisogna cambiare?', 'Ok. Devo cambiare?', 'Il treno è diretto?', 'È diretto?', 'Va bene, grazie. Devo cambiare?'] },
        ],
        model: 'Va bene. Devo cambiare?',
      },
      {
        app: ['No, è diretto. Buon viaggio!', 'No, no, è un treno diretto. Buon viaggio!'],
        task: { en: 'Thank her and say goodbye.', he: 'הודו לה ואמרו להתראות.' },
        accept: [
          { t: 'Grazie, arrivederci!', alt: ['Grazie mille, arrivederci!', 'Perfetto, grazie. Arrivederci!', 'Grazie, buona giornata!', 'Grazie mille. Buona giornata!', 'Grazie, è molto gentile. Arrivederci!', 'Va bene, grazie. Arrivederci!', 'Meno male! Grazie, arrivederci.', 'Buona giornata anche a Lei!', 'Grazie! Buona giornata anche a Lei!', 'Grazie, buona giornata anche a Lei!', 'Grazie mille! Buona giornata anche a Lei!'] },
          'it01:grazie',
          'it01:arrivederci',
          'it09:e_molto_gentile',
        ],
        model: 'Grazie, arrivederci!',
      },
    ],
  },
  {
    id: 'it-farmacia',
    unlock: ['it10', 'it21', 'it25'],
    title: { en: 'At the pharmacy', he: 'בבית המרקחת' },
    role: { en: 'You are in a pharmacy in Naples and do not feel well. The pharmacist speaks formally (Lei).', he: 'אתם בבית מרקחת בנאפולי ולא מרגישים טוב. הרוקח מדבר בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno! Mi dica.', 'Buongiorno. Come posso aiutarLa?'],
        task: { en: 'Say your throat hurts — or ask for something for a headache.', he: 'אמרו שכואב לכם הגרון — או בקשו משהו נגד כאב ראש.' },
        accept: [
          { t: 'Ho mal di gola.', alt: ['Buongiorno, ho mal di gola.', 'Mi fa male la gola.', 'Buongiorno, mi fa male la gola.', 'Ho un po\' di mal di gola.', 'Non sto bene. Ho mal di gola.', 'Sto male, ho mal di gola.', 'Mi fa molto male la gola.', 'Buongiorno. Non sto bene, ho mal di gola.', 'Ha qualcosa per il mal di gola?', 'Buongiorno, ha qualcosa per il mal di gola?', 'Vorrei qualcosa per il mal di gola.', 'Avete qualcosa per il mal di gola?'] },
          'it25:ho_mal_di_gola_da_ieri',
          // (the days listed, not a number slot: that would take a bare "Due." as an answer to "Mi dica" and skip "Da quando?")
          { t: 'Ho mal di gola da tre giorni.', alt: ['Ho mal di gola da due giorni.', 'Ho mal di gola da quattro giorni.', 'Buongiorno, ho mal di gola da due giorni.', 'Buongiorno, ho mal di gola da tre giorni.', 'Mi fa male la gola da due giorni.', 'Mi fa male la gola da tre giorni.', 'Buongiorno, mi fa male la gola da due giorni.', 'Buongiorno, mi fa male la gola da tre giorni.', 'Da tre giorni ho mal di gola.', 'Da due giorni ho mal di gola.', 'Ho mal di gola da qualche giorno.', 'Mi fa male la gola da qualche giorno.'] },
          'it25:ha_qualcosa_per_il_mal_di_testa',
          { t: 'Ho mal di testa.', alt: ['Buongiorno, ho mal di testa.', 'Mi fa male la testa.', 'Ho mal di testa. Ha qualcosa?', 'Buongiorno, ho mal di testa. Ha qualcosa?', 'Vorrei qualcosa per il mal di testa.', 'Ha qualcosa per la testa?', 'Buongiorno, vorrei qualcosa per il mal di testa.', 'Buongiorno, ha qualcosa per il mal di testa?'] },
        ],
        // since when, said already: on to the fever; a headache: something for it at once
        next: { 1: 2, 2: 2, 3: 4, 4: 4 },
        model: 'Ho mal di gola.',
      },
      {
        app: ['Da quando?', 'Ah. E da quando?'],
        task: { en: 'Say since when: since yesterday — or for a few days.', he: 'אמרו ממתי: מאתמול — או כבר כמה ימים.' },
        accept: [
          { t: 'Da ieri.', alt: ['Da ieri sera.', 'Da stamattina.', 'Da ieri mattina.', 'Ho mal di gola da ieri.', 'Mi fa male da ieri.', 'Da ieri, scusi.'] },
          'it25:ho_mal_di_gola_da_ieri',
          { slot: 'number', t: 'Da tre giorni.', alt: ['Da due giorni.', 'Ho mal di gola da tre giorni.', 'Mi fa male da due giorni.', 'Mi fa male la gola da tre giorni.', 'Tre giorni.', 'Da qualche giorno.', 'Ho mal di gola da qualche giorno.', 'Mi fa male da qualche giorno.'] },
        ],
        model: 'Da ieri.',
      },
      {
        app: ['Ha anche la febbre?', 'E la febbre? Ha la febbre?'],
        task: { en: 'Say you have a bit of a fever — or that you do not.', he: 'אמרו שיש לכם קצת חום — או שאין לכם.' },
        accept: [
          { t: 'Sì, un po\'.', alt: ['Sì, ho un po\' di febbre.', 'Sì, ho la febbre.', 'Un po\'.', 'Sì, un po\' di febbre.', 'Sì, da ieri.', 'Sì, ho la febbre da ieri.', 'Sì, un poco.', 'Sì, ho anche la febbre.', 'Sì.', 'Sì, da due giorni.', 'Sì, da tre giorni.'] },
          'it25:ho_la_febbre_da_tre_giorni',
          { t: 'No, non ho la febbre.', alt: ['No, la febbre no.', 'Non ho la febbre.', 'No, niente febbre.', 'No.'] },
        ],
        model: 'Sì, un po\'.',
      },
      {
        app: ['Allora prenda queste pastiglie per la gola.', 'Bene. Per la gola, prenda queste pastiglie.'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          { t: 'Va bene. Quante al giorno?', alt: ['Quante al giorno?', 'Quante volte al giorno?', 'Va bene. Quante volte al giorno?', 'Ok, grazie. Quante al giorno?', 'Grazie. Quante al giorno?', 'E quante al giorno?', 'Quante ne prendo al giorno?', 'Quante devo prendere al giorno?', 'Va bene, grazie. Quante al giorno?', 'Quante pastiglie al giorno?', 'Quante ne devo prendere?', 'Va bene. Cosa devo fare?', 'Va bene. Quante ne devo prendere al giorno?', 'Quante ne devo prendere al giorno?', 'Ok. Quante al giorno?', 'Quante devo prendere?', 'Quante ne prendo?'] },
        ],
        next: { 0: 5 },
        model: 'Va bene. Quante al giorno?',
      },
      {
        app: ['Per il mal di testa? Allora, prenda queste: vanno molto bene.', 'Mal di testa… Ecco, queste vanno molto bene.'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          { t: 'Va bene. Quante al giorno?', alt: ['Quante al giorno?', 'Quante volte al giorno?', 'Va bene. Quante volte al giorno?', 'Ok, grazie. Quante al giorno?', 'Grazie. Quante al giorno?', 'E quante al giorno?', 'Quante ne prendo al giorno?', 'Quante devo prendere al giorno?', 'Va bene, grazie. Quante al giorno?', 'Quante pastiglie al giorno?', 'Quante ne devo prendere?', 'Va bene. Cosa devo fare?', 'Va bene. Quante ne devo prendere al giorno?', 'Quante ne devo prendere al giorno?', 'Ok. Quante al giorno?', 'Quante devo prendere?', 'Quante ne prendo?'] },
        ],
        model: 'Va bene. Quante al giorno?',
      },
      {
        // said fast, with words the learner has not met (dopo, pasti; pastiglia): asking what one means answers it too
        app: ['Allora, ne prende una la mattina e una la sera, dopo i pasti, per cinque giorni.', 'Allora: una pastiglia la mattina e una la sera, con un po\' d\'acqua, per cinque giorni.'],
        task: { en: 'That was fast, with a word you do not know. Ask them to say it again, more slowly — or ask what the word means.', he: 'זה היה מהר, ועם מילה שאתם לא מכירים. בקשו שיגידו את זה שוב, לאט יותר — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          { t: 'Scusi, può ripetere più piano?', alt: ['Può ripetere più piano, per favore?', 'Scusi, può parlare più piano?', 'Può ripetere, per favore?', 'Scusi, può ripetere?', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Scusi, non ho capito.', 'Come, scusi?', 'Scusi, quante al giorno?', 'Scusi, può ripetere, per favore?', 'Può ripetere?'] },
          'it10:puo_parlare_piu_piano',
          'it10:puo_ripetere',
          'it10:non_ho_capito',
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire pasti?', alt: ['Cosa vuol dire pasti?', 'Che cosa vuol dire pasti?', 'Pasti? Cosa vuol dire?', 'Dopo i pasti?', 'Cosa vuol dire pastiglia?', 'Che cosa vuol dire pastiglia?', 'Pastiglia? Cosa vuol dire?', 'Scusi, cosa vuol dire?', 'Cosa significa pasti?', 'Cosa significa pastiglia?'] },
        ],
        model: 'Scusi, può ripetere più piano?',
      },
      {
        app: ['Una la mattina e una la sera.', 'Una pastiglia la mattina, e una la sera.'],
        task: { en: 'Say it back, to check you have it right.', he: 'חזרו על זה, כדי לוודא שהבנתם נכון.' },
        accept: [
          // (the dose said back is checked: the one the pharmacist said, in both versions)
          { t: 'Una la mattina e una la sera?', alt: ['Una la mattina e una la sera.', 'Va bene: una la mattina e una la sera.', 'Ok, una la mattina e una la sera.', 'Allora, una la mattina e una la sera?', 'Una di mattina e una di sera?', 'Ho capito: una la mattina e una la sera.', 'Una pastiglia la mattina e una la sera?', 'Ah, ho capito! Una la mattina e una la sera.', 'Una la mattina, una la sera?'] },
        ],
        model: 'Una la mattina e una la sera?',
      },
      {
        app: ['Esatto. Sono otto euro e cinquanta. E beva tanta acqua!', 'Esatto. Sono sei euro e novanta. E tanta acqua, mi raccomando!'],
        task: { en: 'Pay, thank them and say goodbye.', he: 'שלמו, הודו ואמרו להתראות.' },
        accept: [
          { t: 'Grazie mille, arrivederci!', alt: ['Grazie, arrivederci.', 'Ecco. Grazie, arrivederci!', 'Va bene, grazie. Arrivederci!', 'Grazie, è molto gentile. Arrivederci!', 'Grazie, buona giornata!', 'Grazie mille. Buona giornata!', 'Ecco a Lei. Grazie!', 'Ecco a Lei. Grazie, arrivederci!'] },
          'it01:grazie',
          'it01:arrivederci',
          'it09:e_molto_gentile',
        ],
        model: 'Grazie mille, arrivederci!',
      },
    ],
  },
  {
    id: 'it-invito',
    unlock: ['it10', 'it15', 'it27'],
    title: { en: 'An invitation', he: 'הזמנה' },
    role: { en: 'Your Italian friend Marco calls you. Friends say tu to each other.', he: 'החבר האיטלקי שלכם, מרקו, מתקשר אליכם. בין חברים פונים ב-tu.' },
    turns: [
      {
        app: ['Pronto? Ciao, sono Marco! Senti, stasera andiamo a mangiare una pizza con Sara e Giulia. Ti va di venire?', 'Ciao, sono Marco! Senti, stasera pizza con Giulia e Sara. Vieni anche tu?'],
        task: { en: 'Say you would love to — or that you already have plans tonight.', he: 'אמרו שתשמחו לבוא — או שכבר יש לכם תוכניות הערב.' },
        accept: [
          'it27:volentieri',
          'it27:ci_sto',
          'it27:si_perche_no',
          { t: 'Sì, vengo volentieri!', alt: ['Sì, vengo!', 'Sì, grazie! Vengo volentieri.', 'Che bello! Sì, vengo.', 'Certo, vengo!', 'Sì, certo!', 'Sì, mi va!', 'Sì, dai, vengo.', 'Ciao, Marco! Sì, volentieri!', 'Sì, volentieri, grazie!', 'Che bello! Volentieri!', 'Ciao! Sì, vengo volentieri.', 'Certo, vengo volentieri!', 'Sì, grazie, volentieri!'] },
          'it27:mi_dispiace_non_posso',
          'it27:stasera_ho_gia_un_impegno',
          'it22:stasera_non_posso_venire',
          { t: 'Mi dispiace, stasera non posso.', alt: ['Stasera non posso, mi dispiace.', 'Mi dispiace, stasera ho già un impegno.', 'Purtroppo stasera non posso.', 'Che peccato, stasera non posso.', 'Mi dispiace, ma stasera ho già un impegno.', 'Stasera no, mi dispiace.', 'Mi dispiace, stasera ho un impegno.', 'Ciao, Marco! Mi dispiace, stasera non posso.', 'Mi dispiace, non posso venire.'] },
        ],
        // yes at once: the time; busy: another day first
        next: { 0: 2, 1: 2, 2: 2, 3: 2 },
        model: 'Sì, volentieri!',
      },
      {
        app: ['Che peccato! E domani sera? Puoi?', 'Peccato! Allora magari domani sera?'],
        task: { en: 'Say tomorrow evening works — you would love to.', he: 'אמרו שמחר בערב מתאים לכם — ותשמחו לבוא.' },
        accept: [
          { t: 'Domani sì, volentieri!', alt: ['Sì, domani va bene.', 'Domani va bene.', 'Domani sì!', 'Sì, domani posso.', 'Domani posso, sì.', 'Domani sera va bene.', 'Sì, domani sera volentieri.', 'Domani volentieri!', 'Sì, domani ci sto.', 'Sì, domani sera posso.', 'Domani sera sì, volentieri.', 'Va bene, domani!', 'Sì, domani sera va bene.', 'Sì, domani!', 'Domani sera, sì.'] },
          'it27:volentieri',
          'it27:ci_sto',
          'it27:si_perche_no',
        ],
        model: 'Domani sì, volentieri!',
      },
      {
        app: ['Che bello! Allora ci vediamo alle otto, va bene?', 'Perfetto! Facciamo alle otto?'],
        task: { en: 'Eight is too early for you. Suggest nine — or another time.', he: 'שמונה מוקדם מדי בשבילכם. הציעו תשע — או שעה אחרת.' },
        accept: [
          'it27:facciamo_alle_nove',
          // (the later times listed, not a time slot: that would take any time, eight included — "Alle otto va bene.")
          { t: 'Facciamo alle nove?', alt: ['Alle nove va bene?', 'Alle nove?', 'Alle nove, va bene?', 'Meglio alle nove.', 'Alle otto non posso. Facciamo alle nove?', 'Alle otto no. Alle nove?', 'Facciamo alle nove e mezza?', 'Alle nove e mezza?', 'Possiamo fare alle nove?', 'No, facciamo alle nove.', 'Alle otto è presto. Facciamo alle nove?', 'Alle otto è presto. Alle nove?', 'Facciamo alle dieci?', 'Alle dieci?', 'Facciamo alle otto e mezza?', 'Alle otto e mezza?', 'Meglio alle nove e mezza.', 'Alle otto non posso. Alle nove?'] },
        ],
        model: 'Facciamo alle nove?',
      },
      {
        // said fast: where to meet
        app: ['Ok, va bene! Allora ci vediamo davanti al bar della signora Rossi, e andiamo insieme in pizzeria.', 'Va bene! Allora ci vediamo davanti al bar della signora Rossi, quello vicino alla stazione.'],
        task: { en: 'You did not catch where. Ask him to say it again.', he: 'לא קלטתם איפה. בקשו שיגיד את זה שוב.' },
        repair: true,
        accept: [
          'it27:dove_ci_vediamo',
          { t: 'Scusa, dove ci vediamo?', alt: ['Scusa, dove?', 'Dove, scusa?', 'Come? Dove?', 'Scusa, puoi ripetere?', 'Puoi ripetere, per favore?', 'Scusa, non ho capito.', 'Non ho capito. Dove ci vediamo?', 'Scusa, non ho capito dove.', 'Scusa, dove ci vediamo? Puoi ripetere?', 'Scusa?', 'Dove?', 'Come, scusa?'] },
          'it10:puoi_ripetere',
          'it10:puoi_parlare_piu_piano',
          'it10:non_ho_capito',
        ],
        model: 'Scusa, dove ci vediamo?',
      },
      {
        app: ['Davanti al bar della signora Rossi.', 'Al bar della signora Rossi, vicino alla stazione.'],
        task: { en: 'Say it back, to check.', he: 'חזרו על זה, כדי לוודא.' },
        accept: [
          { t: 'Davanti al bar della signora Rossi?', alt: ['Al bar della signora Rossi?', 'Davanti al bar?', 'Al bar della signora Rossi.', 'Davanti al bar della signora Rossi. Va bene!', 'Ok, al bar della signora Rossi.', 'Va bene, davanti al bar della signora Rossi.', 'Il bar della signora Rossi?', 'Al bar vicino alla stazione?', 'Ok, davanti al bar.', 'Ho capito: davanti al bar della signora Rossi.', 'Ah, al bar della signora Rossi!', 'Ok, davanti al bar della signora Rossi.', 'Va bene, al bar della signora Rossi.'] },
        ],
        model: 'Davanti al bar della signora Rossi?',
      },
      {
        app: ['Esatto! Ciao, ciao!', 'Sì, esatto. Allora a presto, ciao!'],
        task: { en: 'Say OK, and goodbye.', he: 'אמרו בסדר, ולהתראות.' },
        accept: [
          { t: 'Va bene, ciao!', alt: ['Ok, ciao!', 'Perfetto, ciao!', 'Ciao, a presto!', 'Ciao, ci vediamo!', 'Va bene, a stasera!', 'A stasera, ciao!', 'Ciao, Marco!', 'Grazie, ciao!', 'Ciao ciao!', 'Va bene, a domani!', 'Va bene, ci vediamo! Ciao!', 'A stasera!', 'Ciao, a domani!', 'A presto!', 'A dopo!', 'Ciao, a dopo!', 'Perfetto, a stasera!'] },
          'it01:ciao',
          'it15:a_domani',
        ],
        model: 'Va bene, ciao!',
      },
    ],
  },
  {
    id: 'it-trattoria',
    unlock: ['it04', 'it14', 'it21', 'it23', 'it32'],
    title: { en: 'A meal at a trattoria', he: 'ארוחה בטרטוריה' },
    role: { en: 'You are on your own and walk into a small trattoria in Rome, with no booking. The waiter speaks formally (Lei).', he: 'אתם לבד ונכנסים לטרטוריה קטנה ברומא, בלי להזמין מקום מראש. המלצר מדבר בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno! Ha prenotato?', 'Buonasera! Ha una prenotazione?'],
        task: { en: 'You have not booked. Say so, and ask whether there is a free table.', he: 'לא הזמנתם מקום. אמרו את זה, ושאלו אם יש שולחן פנוי.' },
        accept: [
          { t: 'No, non ho prenotato. Avete un tavolo?', alt: ['No, non ho prenotato. C\'è un tavolo libero?', 'No. C\'è un tavolo libero?', 'No, mi dispiace. C\'è un tavolo libero?', 'No, non ho prenotato. Avete un tavolo libero?', 'No. Avete un tavolo libero?', 'No, non ho una prenotazione. C\'è un tavolo libero?', 'No, non ho una prenotazione. Avete un tavolo libero?', 'No, non ho una prenotazione. Avete un tavolo?', 'No. Avete un tavolo?', 'No, non ho prenotato. C\'è un tavolo?', 'No. C\'è un tavolo?', 'C\'è un tavolo libero?', 'Avete un tavolo libero?', 'No, non ho prenotato. C\'è un posto libero?', 'No. C\'è un posto libero?', 'No, non ho prenotato. Ci sono posti liberi?', 'No. Ci sono posti liberi?', 'No, non ho prenotato. Avete un tavolo per una persona?', 'No. Avete un tavolo per una persona?', 'No. Un tavolo per uno, per favore.', 'No, non ho prenotato. Un tavolo per uno?', 'No. Un tavolo per una persona, per favore.', 'No, non ho prenotato. Un tavolo per una persona, per favore.', 'Un tavolo per una persona, per favore.', 'No, sono solo. C\'è un tavolo libero?', 'No, sono sola. C\'è un tavolo libero?', 'No, mi dispiace, non ho prenotato. C\'è un tavolo libero?', 'No, non ho prenotato. Posso mangiare qui?', 'No, non ho prenotato. C\'è posto?', 'No. C\'è posto?', 'C\'è posto?', 'No, non ho una prenotazione. C\'è posto?', 'No. Avete un tavolo per uno?', 'No, non ho prenotato. Avete un tavolo per uno?', 'Avete un tavolo per uno?', 'C\'è un tavolo per uno?', 'No, purtroppo. C\'è un tavolo libero?', 'No, mi dispiace. Avete un tavolo libero?'] },
          'it21:ci_sono_posti_liberi',
        ],
        model: 'No, non ho prenotato. Avete un tavolo?',
      },
      {
        app: ['Sì, certo. Si accomodi, prego. Allora, cosa prende?', 'Sì, c\'è un tavolo qui. Prego, si accomodi. Cosa Le porto?'],
        task: { en: 'Order a pizza — or first ask what there is to eat today.', he: 'הזמינו פיצה — או קודם שאלו מה יש לאכול היום.' },
        accept: [
          'it04:vorrei_una_pizza',
          { t: 'Una pizza, per favore.', alt: ['Vorrei una pizza.', 'Prendo una pizza.', 'Prendo una pizza, per favore.', 'Per me una pizza, per favore.', 'Una pizza, grazie.', 'Una pizza margherita, per favore.', 'Vorrei una pizza margherita.', 'Una margherita, per favore.', 'Allora, una pizza, per favore.', 'La pizza, per favore.', 'Per me la pizza.', 'Una pizza.', 'Una pizza margherita.', 'Una margherita.', 'Prendo la pizza.', 'Una pizza, per piacere.'] },
          'it21:cosa_ce_da_mangiare',
          { t: 'Cosa c\'è da mangiare oggi?', alt: ['Che cosa c\'è da mangiare oggi?', 'Che c\'è da mangiare oggi?', 'Oggi cosa c\'è da mangiare?', 'Oggi che cosa c\'è?', 'Cosa c\'è oggi?', 'Che cosa c\'è oggi?', 'Scusi, cosa c\'è da mangiare?', 'Cosa avete oggi?', 'Che cosa avete oggi?', 'Cosa c\'è di buono oggi?', 'Cosa mi consiglia?', 'Che cosa mi consiglia?', 'Cosa consiglia?', 'Cosa c\'è oggi da mangiare?'] },
        ],
        // the pizza at once: on to the drink; asking first: the dishes of the day, said fast
        next: { 0: 4, 1: 4 },
        model: 'Vorrei una pizza, per favore.',
      },
      {
        // fast, with a word the learner has not met (carbonara; naturalmente): asking what it means answers it too
        app: ['Oggi abbiamo la carbonara, e naturalmente la pizza.', 'Allora, oggi c\'è la pizza, e c\'è anche la carbonara: è molto buona!'],
        task: { en: 'That was fast, with a word you do not know. Ask them to say it again — or ask what the word means.', he: 'זה היה מהר, ועם מילה שאתם לא מכירים. בקשו שיגידו את זה שוב — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          'it10:puo_ripetere',
          'it10:puo_parlare_piu_piano',
          'it10:non_ho_capito',
          'it10:come_scusi',
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire carbonara?', alt: ['Cosa vuol dire carbonara?', 'Che cosa vuol dire carbonara?', 'Carbonara? Cosa vuol dire?', 'Scusi, che cos\'è la carbonara?', 'Che cos\'è la carbonara?', 'Cos\'è la carbonara?', 'Scusi, cos\'è la carbonara?', 'La carbonara? Cos\'è?', 'Cosa significa carbonara?', 'Scusi, cos\'è?', 'Che cos\'è?', 'Cos\'è?', 'Scusi, cosa vuol dire?', 'Cosa vuol dire naturalmente?', 'Scusi, cosa vuol dire naturalmente?', 'Naturalmente?'] },
          { t: 'Scusi, può ripetere?', alt: ['Scusi, può ripetere, per favore?', 'Scusi, può ripetere più piano?', 'Può ripetere più piano, per favore?', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Scusi, non ho capito.', 'Scusi?', 'Può ripetere?'] },
        ],
        model: 'Scusi, può ripetere?',
      },
      {
        app: ['La carbonara è una pasta di Roma: è molto buona! O c\'è la pizza.', 'C\'è la pizza… o la carbonara: è una pasta di Roma, molto buona.'],
        task: { en: 'Order the carbonara — or a pizza.', he: 'הזמינו את הקרבונרה — או פיצה.' },
        accept: [
          { t: 'La carbonara, per favore.', alt: ['Allora la carbonara, per favore.', 'Vorrei la carbonara.', 'Vorrei la carbonara, per favore.', 'Prendo la carbonara.', 'Allora prendo la carbonara.', 'Per me la carbonara, per favore.', 'Una carbonara, per favore.', 'Allora una carbonara, per favore.', 'Va bene, la carbonara.', 'La carbonara.', 'Vorrei una carbonara.', 'Prendo una carbonara.', 'Una carbonara, grazie.', 'Allora la carbonara.', 'Allora la carbonara, grazie.', 'Carbonara, per favore.'] },
          'it04:vorrei_una_pizza',
          { t: 'Allora una pizza, per favore.', alt: ['Una pizza, per favore.', 'La pizza, per favore.', 'Allora la pizza, per favore.', 'Vorrei una pizza.', 'Prendo una pizza.', 'Prendo la pizza.', 'Allora prendo la pizza.', 'Per me una pizza, per favore.', 'Per me la pizza.', 'Una pizza margherita, per favore.', 'La pizza.', 'Una pizza.'] },
        ],
        model: 'Allora una pizza, per favore.',
      },
      {
        app: ['Bene. E da bere?', 'Benissimo. E da bere, cosa prende?'],
        task: { en: 'Ask for still water — or some red wine.', he: 'בקשו מים בלי גז — או קצת יין אדום.' },
        accept: [
          'it23:dell_acqua_naturale',
          { t: 'Acqua naturale, grazie.', alt: ['Dell\'acqua naturale.', 'Un\'acqua naturale.', 'Acqua naturale.', 'Una bottiglia di acqua naturale, per favore.', 'Una bottiglia d\'acqua naturale, per favore.', 'Dell\'acqua, per favore. Naturale.', 'Vorrei dell\'acqua naturale.', 'Vorrei un\'acqua naturale.', 'Per me acqua naturale, grazie.', 'Per me dell\'acqua naturale, per favore.', 'Acqua naturale e vino rosso, per favore.', 'Dell\'acqua naturale e del vino rosso, per favore.', 'Acqua, per favore.', 'Dell\'acqua, per favore.', 'Un\'acqua, per favore.'] },
          'it23:una_bottiglia_di_vino_rosso',
          { t: 'Del vino rosso, per favore.', alt: ['Un vino rosso, per favore.', 'Vino rosso, per favore.', 'Un po\' di vino rosso, per favore.', 'Vorrei del vino rosso.', 'Vorrei un vino rosso.', 'Un vino rosso.', 'Del vino rosso.', 'Per me vino rosso, grazie.', 'Per me del vino rosso, per favore.', 'Un rosso, per favore.', 'Vino rosso, grazie.', 'Un po\' di vino rosso.', 'Mezzo litro di vino rosso, per favore.', 'Un bicchiere di vino rosso, per favore.', 'Un bicchiere di vino rosso.', 'Un bicchiere di rosso, per favore.', 'Vorrei un bicchiere di vino rosso.', 'Mezza bottiglia di vino rosso, per favore.'] },
        ],
        model: 'Dell\'acqua naturale, per favore.',
      },
      {
        app: ['Allora, tutto bene? Le porto qualcos\'altro?', 'Tutto bene? Le porto qualcos\'altro? Un caffè?'],
        task: { en: 'Say it was all delicious, thank you — and ask for the bill.', he: 'אמרו שהכול היה טעים מאוד, תודה — ובקשו את החשבון.' },
        accept: [
          { t: 'Sì, tutto buonissimo, grazie! Il conto, per favore.', alt: ['Tutto buonissimo, grazie! Il conto, per favore.', 'Sì, è tutto buonissimo, grazie! Il conto, per favore.', 'Sì, buonissimo, grazie! Il conto, per favore.', 'Buonissimo, grazie! Il conto, per favore.', 'Sì, tutto buonissimo! Il conto, per favore.', 'Sì, grazie, tutto buonissimo. Il conto, per favore.', 'Sì, tutto ottimo, grazie! Il conto, per favore.', 'Sì, molto buono, grazie. Il conto, per favore.', 'Sì, era tutto buonissimo. Il conto, per favore.', 'Era tutto buonissimo, grazie. Il conto, per favore.', 'Tutto buonissimo, grazie. Mi porta il conto, per favore?', 'Sì, tutto buonissimo, grazie! Posso avere il conto?', 'Sì, tutto buonissimo, grazie! No, niente. Il conto, per favore.', 'Sì, tutto buonissimo, grazie! Solo il conto, per favore.', 'Tutto buonissimo! Il conto, per favore.', 'Sì, tutto buonissimo. Il conto, per cortesia.', 'Era tutto buonissimo. Il conto, per favore.', 'Sì, molto buono! Il conto, per favore.', 'Tutto buonissimo! Mi porta il conto?'] },
          'it32:si_tutto_buonissimo',
          'it04:il_conto_per_favore',
          { t: 'No, grazie. Il conto, per favore.', alt: ['No, grazie, basta così. Il conto, per favore.', 'Basta così, grazie. Il conto, per favore.', 'No, grazie mille. Il conto, per favore.', 'No, niente, grazie. Il conto, per favore.', 'Solo il conto, per favore.', 'No, solo il conto, grazie.', 'Mi porta il conto, per favore?', 'Posso avere il conto, per favore?', 'Sì, tutto bene, grazie. Il conto, per favore.', 'Tutto bene, grazie. Il conto, per favore.'] },
        ],
        model: 'Sì, tutto buonissimo, grazie! Il conto, per favore.',
      },
      {
        // said fast
        app: ['Allora, ecco il conto: sono diciotto euro e cinquanta in tutto.', 'Ecco il conto: fanno ventidue euro in tutto, grazie.'],
        task: { en: 'That went by fast. Ask them to say it again.', he: 'זה עבר מהר. בקשו שיגידו את זה שוב.' },
        repair: true,
        accept: [
          { t: 'Scusi, quant\'è?', alt: ['Scusi, quanto fa?', 'Scusi, quanto?', 'Quant\'è, scusi?', 'Scusi, quanto fa in tutto?', 'Scusi, quant\'è in tutto?', 'Scusi, quanto costa?', 'Scusi, può ripetere?', 'Scusi, non ho capito.', 'Più piano, per favore.', 'Scusi, quanto ha detto?', 'Può ripetere?'] },
          'it11:quanto_fa',
          'it10:puo_ripetere',
          'it10:come_scusi',
          'it20:scusi_cosa_ha_detto',
        ],
        model: 'Scusi, quant\'è?',
      },
      {
        app: ['Diciotto euro e cinquanta.', 'Ventidue euro.'],
        task: { en: 'Ask whether there is a cover charge.', he: 'שאלו אם משלמים גם דמי שולחן.' },
        accept: [
          'it32:c_e_il_coperto',
          { t: 'Va bene. C\'è il coperto?', alt: ['Grazie. C\'è il coperto?', 'Ok. C\'è il coperto?', 'E il coperto?', 'C\'è anche il coperto?', 'Il coperto è incluso?', 'Con il coperto?', 'È con il coperto?', 'Scusi, c\'è il coperto?', 'Va bene. E il coperto?', 'Si paga il coperto?', 'Va bene. Si paga il coperto?', 'Il coperto è compreso?', 'Grazie. Il coperto è compreso?'] },
        ],
        model: 'Va bene. C\'è il coperto?',
      },
      {
        app: ['Sì, il coperto è due euro: è già nel conto. Paga in contanti o con la carta?', 'Sì, sono due euro, ma è già nel conto. In contanti o con la carta?'],
        task: { en: 'Pay cash and tell them to keep the change — or ask whether you can pay by card.', he: 'שלמו במזומן ואמרו להם לשמור את העודף — או שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          { t: 'In contanti. Tenga il resto.', alt: ['In contanti. Ecco, tenga il resto.', 'Pago in contanti. Tenga il resto.', 'In contanti. Ecco a Lei. Tenga il resto.', 'Contanti. Tenga il resto.', 'In contanti, grazie. Tenga il resto.', 'Pago in contanti. Ecco, tenga pure il resto.', 'In contanti. Tenga pure il resto.', 'Ecco. Tenga il resto.', 'Ecco a Lei. Tenga il resto.', 'Ecco venticinque euro. Tenga il resto.', 'In contanti. Ecco venticinque euro: tenga il resto.', 'In contanti.', 'Contanti.', 'In contanti, grazie.', 'Ecco, tenga pure il resto.', 'Ecco a Lei, tenga pure il resto.', 'In contanti, grazie. Tenga pure il resto.', 'Tenga pure il resto, grazie.', 'Il resto è per Lei.'] },
          'it32:pago_in_contanti',
          'it32:tenga_il_resto',
          'it22:posso_pagare_con_la_carta',
          { t: 'Con la carta, per favore.', alt: ['Con la carta.', 'Con la carta, grazie.', 'Pago con la carta.', 'Carta, per favore.', 'Con la carta, se possibile.'] },
        ],
        model: 'In contanti. Tenga il resto.',
      },
      {
        app: ['Grazie mille! Ecco lo scontrino. Arrivederci, e buona giornata!', 'Grazie a Lei! Ecco lo scontrino. Buona serata!'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Grazie, arrivederci!', alt: ['Grazie mille, arrivederci!', 'Grazie, buona giornata!', 'Grazie, buona serata!', 'Grazie mille, buona giornata!', 'Grazie mille, buona serata!', 'Grazie, altrettanto!', 'Grazie, altrettanto! Arrivederci.', 'Grazie, anche a Lei!', 'Arrivederci, grazie!', 'Grazie, tutto buonissimo. Arrivederci!', 'Grazie a Lei! Arrivederci!', 'Buona giornata!', 'Buona serata!', 'Grazie, anche a Lei. Arrivederci!'] },
          'it01:arrivederci',
          'it31:grazie_altrettanto',
          'it31:grazie_mille',
          'it01:grazie',
        ],
        model: 'Grazie, arrivederci!',
      },
    ],
  },
  {
    id: 'it-albergo',
    unlock: ['it10', 'it21', 'it31', 'it34'],
    title: { en: 'A problem in the room', he: 'בעיה בחדר' },
    role: { en: 'You are staying at a small hotel in Florence. Something is wrong in your room, so you go down to reception. The receptionist speaks formally (Lei).', he: 'אתם מתארחים במלון קטן בפירנצה. משהו לא בסדר בחדר, אז אתם יורדים לקבלה. פקידת הקבלה מדברת בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buonasera! Mi dica.', 'Buonasera! Tutto bene in camera?'],
        task: { en: 'Say the shower in your room does not work — or that it is too noisy.', he: 'אמרו שהמקלחת בחדר לא עובדת — או שיש יותר מדי רעש.' },
        accept: [
          'it34:la_doccia_non_funziona',
          { t: 'Scusi, la doccia non funziona.', alt: ['Buonasera. La doccia non funziona.', 'Buonasera, scusi: la doccia non funziona.', 'No, la doccia non funziona.', 'Scusi, in camera la doccia non funziona.', 'La doccia in camera non funziona.', 'Scusi, la doccia in camera non funziona.', 'Scusi, c\'è un problema: la doccia non funziona.', 'C\'è un problema: la doccia non funziona.', 'Buonasera. C\'è un problema in camera: la doccia non funziona.', 'Scusi, la doccia non funziona, e non c\'è acqua calda.', 'La doccia non funziona, e non c\'è acqua calda.', 'Scusi, non funziona la doccia.', 'Buonasera. Nella mia camera la doccia non funziona.', 'La doccia della mia camera non funziona.', 'Buonasera, ho un problema: la doccia non funziona.'] },
          'it34:non_c_e_acqua_calda',
          { t: 'Scusi, non c\'è acqua calda.', alt: ['No, non c\'è acqua calda.', 'Buonasera. Non c\'è acqua calda.', 'Scusi, in camera non c\'è acqua calda.', 'C\'è un problema: non c\'è acqua calda.', 'Scusi, non c\'è l\'acqua calda.', 'Scusi, c\'è un problema: non c\'è acqua calda.', 'Buonasera, ho un problema: non c\'è acqua calda.'] },
          'it34:l_aria_condizionata_non_funziona',
          { t: 'Scusi, l\'aria condizionata non funziona.', alt: ['No, l\'aria condizionata non funziona.', 'Buonasera. L\'aria condizionata non funziona.', 'Scusi, in camera l\'aria condizionata non funziona.', 'C\'è un problema: l\'aria condizionata non funziona.', 'Buonasera, ho un problema: l\'aria condizionata non funziona.'] },
          'it34:c_e_troppo_rumore',
          { t: 'Scusi, c\'è troppo rumore.', alt: ['No, c\'è troppo rumore.', 'Buonasera. C\'è troppo rumore.', 'Scusi, in camera c\'è troppo rumore.', 'C\'è un problema: c\'è troppo rumore.', 'Scusi, c\'è troppo rumore in camera.', 'C\'è troppo rumore in camera.', 'Buonasera, scusi: in camera c\'è troppo rumore.', 'Scusi, c\'è un problema: c\'è troppo rumore.', 'Buonasera. In camera c\'è troppo rumore.', 'No, c\'è troppo rumore in camera.', 'Buonasera, ho un problema: c\'è troppo rumore.'] },
        ],
        // the noise: a room on the street, so another room; anything broken: which room first
        next: { 6: 2, 7: 2 },
        model: 'Scusi, la doccia non funziona.',
      },
      {
        app: ['Ah, mi dispiace! Che camera è?', 'Davvero? Mi dispiace tanto. Che camera è?'],
        task: { en: 'Say your room number: 24.', he: 'אמרו את מספר החדר: 24.' },
        accept: [
          { slot: 'number', t: 'La ventiquattro.', alt: ['Camera ventiquattro.', 'La camera ventiquattro.', 'È la ventiquattro.', 'È la camera ventiquattro.', 'La numero ventiquattro.', 'Numero ventiquattro.', 'Ventiquattro.', 'La mia camera è la ventiquattro.', 'Sono nella camera ventiquattro.', 'La mia è la ventiquattro.'] },
        ],
        next: { 0: 3 },
        model: 'La ventiquattro.',
      },
      {
        app: ['Eh, sì: la camera è sulla strada, mi dispiace.', 'Il rumore? Eh, sì, è la strada… mi dispiace tanto.'],
        task: { en: 'Ask whether you can change rooms.', he: 'שאלו אם אפשר להחליף חדר.' },
        accept: [
          { t: 'Posso cambiare camera?', alt: ['Scusi, posso cambiare camera?', 'Posso cambiare la camera?', 'Si può cambiare camera?', 'È possibile cambiare camera?', 'Sarebbe possibile cambiare camera?', 'Potrei cambiare camera?', 'Posso avere un\'altra camera?', 'C\'è un\'altra camera?', 'C\'è un\'altra camera libera?', 'Avete un\'altra camera?', 'Avete un\'altra camera libera?', 'Allora posso cambiare camera?', 'Va bene. Posso cambiare camera?', 'Mi dispiace, ma posso cambiare camera?', 'Ci sono altre camere libere?', 'Vorrei cambiare camera.', 'Vorrei cambiare camera, per favore.', 'Vorrei un\'altra camera.', 'Vorrei un\'altra camera, per favore.'] },
        ],
        model: 'Posso cambiare camera?',
      },
      {
        app: ['Allora… c\'è un\'altra camera libera, al quarto piano. Va bene?', 'Un momento… Ecco: c\'è una camera libera al quarto piano. Le va bene?'],
        task: { en: 'Say yes, that is fine — thank you.', he: 'אמרו שכן, זה בסדר — תודה.' },
        accept: [
          { t: 'Sì, va bene, grazie.', alt: ['Va bene, grazie.', 'Sì, grazie.', 'Sì, va benissimo, grazie.', 'Sì, perfetto. Grazie mille!', 'Perfetto, grazie!', 'Sì, certo. Grazie!', 'Va bene, grazie mille.', 'Sì, grazie mille.', 'Sì, va bene. Grazie, è molto gentile.', 'Sì, sì, va bene!', 'Benissimo, grazie!', 'Ok, grazie.', 'Sì, mi va bene, grazie.', 'Certo, va bene.', 'Sì, mi va bene.', 'Va bene.', 'Sì, va bene.', 'Va benissimo, grazie mille!', 'Sì, perfetto!'] },
          'it09:e_molto_gentile',
          'it31:grazie_mille',
        ],
        model: 'Sì, va bene, grazie.',
      },
      {
        // said fast, with a word the learner has not met (ascensore): asking what it means answers it too
        app: ['Ecco le chiavi. Ah, ma oggi l\'ascensore non funziona!', 'Ecco le chiavi. Purtroppo oggi l\'ascensore non funziona, mi dispiace.'],
        task: { en: 'That was fast, with a word you do not know. Ask them to say it again — or ask what the word means.', he: 'זה היה מהר, ועם מילה שאתם לא מכירים. בקשו שיגידו את זה שוב — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          'it10:puo_ripetere',
          'it10:puo_parlare_piu_piano',
          'it10:non_ho_capito',
          'it10:come_scusi',
          'it10:cosa_vuol_dire',
          { t: 'Scusi, cosa vuol dire ascensore?', alt: ['Cosa vuol dire ascensore?', 'Che cosa vuol dire ascensore?', 'Ascensore? Cosa vuol dire?', 'Scusi, che cos\'è l\'ascensore?', 'Che cos\'è l\'ascensore?', 'Cos\'è l\'ascensore?', 'L\'ascensore? Cos\'è?', 'Cosa significa ascensore?', 'Ascensore?', 'Scusi, cosa vuol dire?'] },
          { t: 'Scusi, può ripetere?', alt: ['Scusi, può ripetere, per favore?', 'Scusi, può ripetere più piano?', 'Può ripetere più piano, per favore?', 'Più piano, per favore.', 'Scusi, più piano, per favore.', 'Scusi, non ho capito.', 'Scusi?', 'Può ripetere?'] },
        ],
        model: 'Scusi, può ripetere?',
      },
      {
        app: ['L\'ascensore non funziona: per il quarto piano, oggi si va a piedi. Mi dispiace!', 'Per andare al quarto piano… l\'ascensore oggi non funziona. Deve andare a piedi.'],
        task: { en: 'Say no problem — and ask what time you have to check out.', he: 'אמרו שאין בעיה — ושאלו עד איזו שעה צריך לפנות את החדר.' },
        accept: [
          'it34:a_che_ora_devo_lasciare_la_camera',
          { t: 'Non c\'è problema. A che ora devo lasciare la camera?', alt: ['Nessun problema. A che ora devo lasciare la camera?', 'Va bene. A che ora devo lasciare la camera?', 'Ok, non c\'è problema. A che ora devo lasciare la camera?', 'Non c\'è problema, grazie. A che ora devo lasciare la camera?', 'Va bene, grazie. A che ora devo lasciare la camera?', 'Ah, ho capito! A che ora devo lasciare la camera?', 'Non c\'è problema. E a che ora devo lasciare la camera?', 'Va bene. E a che ora devo lasciare la camera?', 'Allora a che ora devo lasciare la camera?', 'Non c\'è problema. Entro che ora devo lasciare la camera?', 'Non c\'è problema. A che ora bisogna lasciare la camera?', 'Non c\'è problema. Quando devo lasciare la camera?', 'Non c\'è problema. A che ora è il check-out?', 'A che ora è il check-out?'] },
        ],
        model: 'Non c\'è problema. A che ora devo lasciare la camera?',
      },
      {
        app: ['Domenica, alle dieci. Buona serata!', 'Alle dieci e mezza. Buona serata!'],
        task: { en: 'Thank them, and wish them a good evening too.', he: 'הודו, ואחלו גם להם ערב טוב.' },
        accept: [
          { t: 'Grazie mille, buona serata!', alt: ['Grazie, buona serata!', 'Grazie mille! Buona serata!', 'Grazie, è molto gentile. Buona serata!', 'Grazie, anche a Lei!', 'Grazie, altrettanto!', 'Grazie mille, altrettanto!', 'Buona serata, grazie!', 'Grazie! Buona serata anche a Lei.', 'Grazie mille. Buona serata anche a Lei!', 'Grazie, buonanotte!', 'Grazie mille, buonanotte!', 'Buona serata anche a Lei!', 'Buona serata!', 'Grazie mille. Anche a Lei!', 'Grazie, anche a Lei. Buona serata!'] },
          'it31:grazie_altrettanto',
          'it31:buona_serata',
          'it09:e_molto_gentile',
        ],
        model: 'Grazie mille, buona serata!',
      },
    ],
  },
  {
    id: 'it-telefono',
    // (it35 and what it builds on: open on the travel track too, which has neither it13 nor it27 — "volentieri"
    // is taken, not asked for)
    unlock: ['it10', 'it31', 'it35'],
    title: { en: 'A phone call', he: 'שיחת טלפון' },
    role: { en: 'Your phone rings: a number you do not know. Friends say tu to each other.', he: 'הטלפון שלכם מצלצל: מספר שאתם לא מכירים. בין חברים פונים ב-tu.' },
    turns: [
      {
        app: ['Pronto? Ciao!', 'Pronto? Ciao, sono io!'],
        task: { en: 'You do not know this number. Answer, and ask who is speaking.', he: 'אתם לא מכירים את המספר. ענו, ושאלו מי מדבר.' },
        accept: [
          'it35:pronto_chi_parla',
          { t: 'Ciao… scusa, chi parla?', alt: ['Scusa, chi parla?', 'Chi parla?', 'Scusa, chi è?', 'Ciao, chi è?', 'Ciao! Chi parla?', 'Ciao, chi parla?', 'Scusa, chi sei?', 'Chi sei?', 'Ciao… chi sei?', 'Pronto, chi parla?', 'Scusi, chi parla?', 'Scusi, chi è?', 'Sì, pronto? Chi parla?', 'Pronto? Scusa, chi parla?', 'Pronto? Chi sei?', 'Ciao, scusa, chi sei?', 'Pronto? Scusa, chi sei?', 'Scusa, ma chi sei?', 'Scusa, ma chi parla?'] },
          'it02:chi_e',
        ],
        model: 'Pronto? Chi parla?',
      },
      {
        app: ['Sono Luca! Ti chiamo dal treno. Hai un minuto?', 'Sono io, Luca! Sono sul treno. Hai un minuto?'],
        task: { en: 'Say hi to Luca: yes, you have a minute — or say sorry, you cannot talk right now.', he: 'אמרו שלום ללוקה: כן, יש לכם דקה — או אמרו שסליחה, אתם לא יכולים לדבר עכשיו.' },
        accept: [
          { t: 'Ciao, Luca! Sì, certo.', alt: ['Ciao, Luca! Sì.', 'Ciao! Sì, certo.', 'Sì, certo! Ciao, Luca.', 'Ciao, Luca! Certo!', 'Sì, ho un minuto.', 'Ciao, Luca! Sì, ho un minuto.', 'Ciao, Luca! Sì, dimmi.', 'Sì, dimmi.', 'Ciao, Luca! Sì, va bene.', 'Ciao! Sì, ho tempo.', 'Ciao, Luca! Sì, ho tempo.', 'Ciao, Luca! Sì, certo. Dove sei?', 'Ciao, Luca! Come stai?', 'Ciao, Luca! Sì, certo. Come stai?', 'Sì, certo.', 'Certo! Dimmi.', 'Ciao, Luca! Dimmi.'] },
          'it10:certo',
          'it35:scusa_adesso_non_posso_parlare',
          { t: 'Ciao, Luca! Scusa, adesso non posso parlare.', alt: ['Ciao, Luca! Scusa, ora non posso parlare.', 'Scusa, Luca, adesso non posso parlare.', 'Ciao! Scusa, adesso non posso parlare.', 'Ciao, Luca! Mi dispiace, adesso non posso parlare.', 'Mi dispiace, adesso non posso parlare.', 'Scusa, adesso non ho tempo.', 'Ciao, Luca! Scusa, adesso non ho tempo.', 'Ciao, Luca! Scusa, adesso non posso.', 'Scusa, adesso non posso.', 'No, scusa, adesso non posso parlare.', 'Ciao, Luca! Scusa, sono al lavoro. Adesso non posso parlare.', 'Ciao, Luca! Adesso non posso parlare.', 'Scusa, Luca, adesso non posso.'] },
        ],
        // busy: he asks you to call back
        next: { 2: 4, 3: 4 },
        model: 'Ciao, Luca! Sì, certo.',
      },
      {
        // a bad line on the train: only bits of it come through
        app: ['Allora… senti… stasera… alle… …mi senti?', 'Senti… il treno… Bologna… …Pronto? Mi senti?'],
        task: { en: 'The line keeps cutting out: you only catch bits. Say you cannot hear him well — or ask him to say it again.', he: 'הקו כל הזמן נקטע: אתם קולטים רק חלקים. אמרו שאתם לא שומעים אותו טוב — או בקשו שיחזור על זה.' },
        repair: true,
        accept: [
          'it35:non_ti_sento_bene',
          { t: 'Luca, non ti sento bene.', alt: ['Scusa, non ti sento bene.', 'Non ti sento.', 'Luca, non ti sento.', 'Pronto? Non ti sento bene.', 'Non ti sento bene. Puoi ripetere?', 'Scusa, non ti sento. Puoi ripetere?', 'Non ti sento bene: qui c\'è poco campo.', 'Pronto? Luca? Non ti sento.', 'No, non ti sento bene.', 'Come? Non ti sento.', 'Scusa, puoi ripetere?', 'Pronto? Pronto?', 'Pronto? Non ti sento!', 'C\'è poco campo.', 'Luca, non ti sento! Puoi ripetere?'] },
          'it35:qui_c_e_poco_campo',
          'it10:puoi_ripetere',
          'it10:puoi_parlare_piu_piano',
          'it10:non_ho_capito',
        ],
        model: 'Non ti sento bene.',
      },
      {
        app: ['Mi senti adesso? Il treno arriva a Bologna alle otto. Mi vieni a prendere alla stazione?', 'Adesso mi senti? Stasera arrivo a Bologna, alle nove. Mi vieni a prendere alla stazione?'],
        task: { en: 'Say yes, of course — see you at the station.', he: 'אמרו שכן, בטח — נתראה בתחנה.' },
        accept: [
          { t: 'Sì, volentieri! Ci vediamo alla stazione.', alt: ['Sì, certo! Ci vediamo alla stazione.', 'Volentieri! Ci vediamo alla stazione.', 'Certo! Ci vediamo alla stazione.', 'Sì, ti sento. Volentieri!', 'Sì, vengo volentieri.', 'Sì, certo, vengo!', 'Certo, vengo alla stazione.', 'Sì, vengo alla stazione.', 'Va bene, ci vediamo alla stazione!', 'Ci vediamo alla stazione!', 'Sì, ti sento. Certo, vengo!', 'Sì, vengo. A stasera!', 'Volentieri! A stasera!', 'Sì, certo! A stasera!', 'Sì, ci sto!', 'Certo! Vengo volentieri.', 'Sì, vengo!', 'Sì, ti vengo a prendere!', 'Certo, ti vengo a prendere.', 'Sì, ti vengo a prendere alla stazione.', 'Sì, adesso ti sento. Volentieri!', 'Sì, ti sento. Vengo volentieri!', 'Va bene, vengo alla stazione.', 'Certo! Ci vediamo stasera alla stazione.'] },
          'it27:volentieri',
          'it27:ci_sto',
          'it10:certo',
        ],
        next: { 0: 5, 1: 5, 2: 5, 3: 5 },
        model: 'Sì, certo! Ci vediamo alla stazione.',
      },
      {
        app: ['Ah, va bene. Allora mi richiami più tardi?', 'Ah, scusa! Allora mi puoi richiamare più tardi?'],
        task: { en: 'Say yes: you will call him back in five minutes — or that you will send him a WhatsApp message.', he: 'אמרו שכן: תחזרו אליו בעוד חמש דקות — או שתשלחו לו הודעה בוואטסאפ.' },
        accept: [
          'it35:ti_richiamo_tra_cinque_minuti',
          { t: 'Sì, ti richiamo tra cinque minuti.', alt: ['Sì, certo. Ti richiamo tra cinque minuti.', 'Certo, ti richiamo tra cinque minuti.', 'Sì, sì, ti richiamo tra cinque minuti.', 'Sì, ti richiamo fra cinque minuti.', 'Va bene, ti richiamo tra cinque minuti.', 'Sì, tra cinque minuti ti richiamo.', 'Certo! Tra cinque minuti, va bene?', 'Sì, tra cinque minuti.', 'Sì, ti richiamo tra dieci minuti.', 'Sì, ti richiamo dopo.', 'Sì, ti richiamo più tardi.', 'Certo, ti richiamo dopo.', 'Sì, ti richiamo tra cinque minuti. Ciao!'] },
          'it35:ti_mando_un_messaggio_su_whatsapp',
          { t: 'No, ti mando un messaggio su WhatsApp.', alt: ['Sì, oppure ti mando un messaggio su WhatsApp.', 'Ti scrivo su WhatsApp.', 'Va bene, ti scrivo su WhatsApp.', 'Sì, ti mando un WhatsApp.', 'Ti mando un messaggio, va bene?', 'Ti mando un messaggio su WhatsApp, va bene?', 'Sì, ti mando un messaggio.'] },
        ],
        model: 'Sì, ti richiamo tra cinque minuti.',
      },
      {
        app: ['Grazie! Ciao, a dopo!', 'Va bene, grazie! Allora a dopo, ciao!'],
        task: { en: 'Say goodbye: see you later.', he: 'אמרו להתראות: נתראה אחר כך.' },
        accept: [
          'it31:ci_vediamo_dopo',
          { t: 'Ciao, a dopo!', alt: ['Ciao, ci vediamo dopo!', 'Va bene, a dopo!', 'Ciao, Luca! A dopo!', 'Ciao, a più tardi!', 'Ciao ciao!', 'Ciao, a presto!', 'A stasera!', 'Ciao, a stasera!', 'Ok, ciao!', 'Ciao, Luca!', 'Ciao, ci vediamo stasera!', 'Ci vediamo stasera!'] },
          'it31:ci_vediamo',
          'it31:a_presto',
          'it01:ciao',
        ],
        model: 'Ciao, a dopo!',
      },
    ],
  },
  {
    id: 'it-polizia',
    unlock: ['it09', 'it10', 'it11', 'it36'],
    title: { en: 'At the police station', he: 'בתחנת המשטרה' },
    role: { en: 'You are at a police station in Rome: your wallet has been stolen — or you have lost your passport. The officer speaks formally (Lei).', he: 'אתם בתחנת משטרה ברומא: גנבו לכם את הארנק — או שאיבדתם את הדרכון. השוטרת מדברת בלשון רשמית (Lei).' },
    turns: [
      {
        app: ['Buongiorno. Mi dica: che cosa è successo?', 'Buongiorno. Cosa è successo?'],
        task: { en: 'Say someone has stolen your wallet — or that you have lost your passport.', he: 'אמרו שגנבו לכם את הארנק — או שאיבדתם את הדרכון.' },
        accept: [
          'it36:mi_hanno_rubato_il_portafoglio',
          { t: 'Buongiorno. Mi hanno rubato il portafoglio.', alt: ['Mi hanno rubato il portafoglio. Devo fare una denuncia.', 'Buongiorno. Mi hanno rubato il portafoglio. Devo fare una denuncia.', 'Buongiorno, devo fare una denuncia: mi hanno rubato il portafoglio.', 'Devo fare una denuncia. Mi hanno rubato il portafoglio.', 'Vorrei fare una denuncia. Mi hanno rubato il portafoglio.', 'Buongiorno. Vorrei fare una denuncia: mi hanno rubato il portafoglio.', 'Buongiorno, mi hanno rubato il portafoglio.', 'Scusi, mi hanno rubato il portafoglio.', 'Mi hanno rubato il portafoglio, stamattina.', 'Buongiorno, mi hanno rubato il portafoglio in autobus.', 'Mi hanno rubato il portafoglio in autobus.', 'Mi hanno rubato il portafoglio sull\'autobus.'] },
          'it36:ho_perso_il_passaporto',
          { t: 'Buongiorno. Ho perso il passaporto.', alt: ['Buongiorno, ho perso il passaporto.', 'Buongiorno. Ho perso il mio passaporto.', 'Scusi, ho perso il passaporto.', 'Ho perso il passaporto. Mi può aiutare?', 'Buongiorno. Ho perso il passaporto. Mi può aiutare?', 'Buongiorno, ho perso il passaporto. Devo fare una denuncia.', 'Ho perso il passaporto. Devo fare una denuncia.'] },
        ],
        // the passport: where it was lost, then the same questions
        next: { 2: 3, 3: 3 },
        model: 'Buongiorno. Mi hanno rubato il portafoglio.',
      },
      {
        app: ['Mi dispiace. E dove è successo?', 'Mi dispiace molto. Dove è successo? E quando?'],
        task: { en: 'Say it happened on the bus, this morning.', he: 'אמרו שזה קרה באוטובוס, הבוקר.' },
        accept: [
          { t: 'In autobus, stamattina.', alt: ['Stamattina, in autobus.', 'Sull\'autobus, stamattina.', 'Stamattina, sull\'autobus.', 'In autobus.', 'Sull\'autobus.', 'È successo in autobus, stamattina.', 'È successo stamattina, in autobus.', 'È successo sull\'autobus, stamattina.', 'Stamattina in autobus.', 'In autobus, questa mattina.', 'Sull\'autobus, questa mattina.', 'Questa mattina, in autobus.', 'In autobus, stamattina, vicino alla stazione.', 'Sull\'autobus per la stazione, stamattina.', 'È successo stamattina sull\'autobus.', 'È successo stamattina in autobus.'] },
        ],
        model: 'In autobus, stamattina.',
      },
      {
        app: ['Com\'era il portafoglio?', 'E il portafoglio, com\'era?'],
        task: { en: 'Say it is red, with fifty euros in it.', he: 'אמרו שהוא אדום, ויש בו חמישים אירו.' },
        accept: [
          { t: 'Rosso, con cinquanta euro.', alt: ['È rosso, con cinquanta euro.', 'Era rosso, con cinquanta euro.', 'Rosso. Con cinquanta euro.', 'Un portafoglio rosso, con cinquanta euro.', 'È un portafoglio rosso, con cinquanta euro.', 'Era rosso. E c\'erano cinquanta euro.', 'Rosso, e c\'erano cinquanta euro.', 'È rosso, e ci sono cinquanta euro.', 'Rosso, con cinquanta euro dentro.', 'Era rosso, con cinquanta euro dentro.', 'Rosso, con dentro cinquanta euro.', 'È rosso. Con cinquanta euro.', 'Rosso. Dentro c\'erano cinquanta euro.', 'È rosso, e dentro ci sono cinquanta euro.', 'È rosso e ci sono cinquanta euro dentro.'] },
        ],
        next: { 0: 4 },
        model: 'Rosso, con cinquanta euro.',
      },
      {
        app: ['Il passaporto? E dove l\'ha perso?', 'Mi dispiace. Dove l\'ha perso, il passaporto?'],
        task: { en: 'Say you do not know — maybe on the train.', he: 'אמרו שאתם לא יודעים — אולי ברכבת.' },
        accept: [
          { t: 'Non lo so. Forse sul treno.', alt: ['Non lo so… forse sul treno.', 'Forse sul treno.', 'Non lo so. Magari sul treno.', 'Sul treno, forse.', 'Non lo so. Forse sul treno, ieri.', 'Non lo so, forse in treno.', 'Forse in treno.', 'Non so. Forse sul treno.', 'Non lo so. Credo sul treno.', 'Non lo so. Penso sul treno.', 'Non ne ho idea. Forse sul treno.', 'Non lo so. Forse l\'ho lasciato sul treno.', 'Forse l\'ho lasciato sul treno.', 'Non lo so. Forse l\'ho perso sul treno.', 'Forse l\'ho perso sul treno.'] },
          'it10:non_lo_so',
        ],
        model: 'Non lo so. Forse sul treno.',
      },
      {
        app: ['Va bene. Come si chiama?', 'Bene. Il Suo nome, per favore?'],
        task: { en: 'Give your name.', he: 'אמרו את שמכם.' },
        accept: [
          { slot: 'name', t: 'Mi chiamo Dani.', alt: ['Sono Dani.', 'Dani.', 'Il mio nome è Dani.', 'Mi chiamo Dani, D, A, N, I.', 'Mi chiamo Dani Levi.', 'Dani Levi.', 'Sono Dani Levi.', 'Il mio nome è Dani Levi.'] },
        ],
        model: 'Mi chiamo Dani.',
      },
      {
        // said fast, with words the learner has not met
        app: ['Bene. Adesso facciamo la denuncia. E se c\'è qualcosa, La chiamiamo: mi dà un numero di telefono?', 'Allora, facciamo la denuncia, e poi La chiamiamo noi: mi lascia un numero di telefono?'],
        task: { en: 'That went by fast. Ask her to say it again.', he: 'זה עבר מהר. בקשו שתגיד את זה שוב.' },
        repair: true,
        accept: [
          { t: 'Scusi, può ripetere?', alt: ['Scusi, può ripetere, per favore?', 'Può ripetere più piano, per favore?', 'Scusi, non ho capito.', 'Scusi, può parlare più piano?', 'Più piano, per favore.', 'Scusi?', 'Scusi, può ripetere più piano?', 'Scusi, non ho capito. Può ripetere?', 'Può ripetere?'] },
          'it10:puo_ripetere',
          'it10:puo_parlare_piu_piano',
          'it10:non_ho_capito',
          'it10:come_scusi',
          'it20:scusi_cosa_ha_detto',
        ],
        model: 'Scusi, può ripetere?',
      },
      {
        app: ['Mi dà un numero di telefono?', 'Il Suo numero di telefono, per favore.'],
        task: { en: 'Say yes, of course — here is your number.', he: 'אמרו שכן, בטח — הנה המספר שלכם.' },
        accept: [
          'it11:ecco_il_mio_numero',
          { t: 'Sì, certo. Ecco il mio numero.', alt: ['Certo, ecco il mio numero.', 'Sì, ecco il mio numero.', 'Ecco il mio numero di telefono.', 'Sì, ecco il mio numero di telefono.', 'Certo. Ecco il mio numero di telefono.', 'Certo! Ecco il numero.', 'Ecco il numero.', 'Sì, certo. Ecco.', 'Certo, ecco.'] },
          { slot: 'number', t: 'Il mio numero è tre quattro sette, ventidue, quindici, ottantotto.', alt: ['È tre quattro sette, ventidue, quindici, ottantotto.', 'Tre quattro sette, ventidue, quindici, ottantotto.', 'Sì, è tre quattro sette, ventidue, quindici, ottantotto.', 'Certo, è tre quattro sette, ventidue, quindici, ottantotto.', 'Certo, il mio numero è tre quattro sette, ventidue, quindici, ottantotto.', 'Sì, il mio numero è tre quattro sette, ventidue, quindici, ottantotto.', 'Il mio numero è tre quattro sette.', 'È tre quattro sette.', 'Sì, è tre quattro sette.', 'Certo, è tre quattro sette.', 'Certo, il mio numero è tre quattro sette.', 'Sì, il mio numero è tre quattro sette.', 'Il mio numero è tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'È tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Sì, è tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Certo, è tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Certo, il mio numero è tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Ecco il mio numero: tre quattro sette.', 'Certo, ecco il mio numero: tre quattro sette.', 'Sì, ecco il mio numero: tre quattro sette.', 'Ecco il mio numero: tre quattro sette, ventidue, quindici, ottantotto.', 'Certo, ecco il mio numero: tre quattro sette, ventidue, quindici, ottantotto.', 'Ecco il mio numero: tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.', 'Certo, ecco il mio numero: tre, quattro, sette, due, due, cinque, cinque, otto, otto, sei.'] },
        ],
        model: 'Sì, certo. Ecco il mio numero.',
      },
      {
        app: ['Grazie. Allora La chiamiamo noi. Arrivederci!', 'Va bene, grazie. Se c\'è qualcosa, La chiamiamo. Buona giornata!'],
        task: { en: 'Thank her — she has been very kind — and say goodbye.', he: 'הודו לה — היא הייתה נחמדה מאוד — ואמרו להתראות.' },
        accept: [
          'it09:e_molto_gentile',
          { t: 'Grazie, è molto gentile. Arrivederci!', alt: ['Grazie mille, arrivederci!', 'Grazie, arrivederci.', 'Grazie mille, è molto gentile.', 'Molto gentile, grazie. Arrivederci!', 'Grazie, buona giornata!', 'Grazie mille. Buona giornata!', 'Grazie mille, è molto gentile. Arrivederci!', 'Grazie, è molto gentile. Buona giornata!', 'Grazie di tutto. Arrivederci!', 'Grazie per tutto, arrivederci.', 'Grazie, anche a Lei. Arrivederci!', 'Grazie, altrettanto. Arrivederci!', 'Lei è molto gentile, grazie. Arrivederci!'] },
          'it01:arrivederci',
          'it31:grazie_mille',
          'it01:grazie',
        ],
        model: 'Grazie, è molto gentile. Arrivederci!',
      },
    ],
  },
];
