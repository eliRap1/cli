// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: heard app lines in everyday Italian (variant k of every turn belongs
// together), a task to do — never a sentence to translate —, natural wordings in `accept`, and a repair turn
// whose line comes fast. The course's ask-again phrases (it.js `repair`) are accepted on every repair turn.
// Staff (barista, shopkeeper, clerk, pharmacist, a stranger in the street) speak formally (Lei); friends say tu.
export default [
  {
    id: 'it-bar',
    unlock: ['it04', 'it06', 'it09'],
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
        model: 'Scusi, quanto costa?',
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
        model: 'Scusi, quanto costa?',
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
          { t: 'Grazie, arrivederci!', alt: ['Grazie, buona giornata!', 'Buona giornata!', 'Grazie mille, arrivederci.', 'Arrivederci, grazie!', 'Grazie, anche a Lei!', 'Grazie, anche a Lei. Arrivederci!', 'Ciao, grazie!', 'Grazie mille, buona giornata!', 'Anche a Lei!', 'Arrivederci, buona giornata!', 'Grazie, altrettanto!', 'Altrettanto!'] },
          'it01:arrivederci',
          'it01:grazie',
          'it01:ciao',
        ],
        model: 'Grazie, arrivederci!',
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
    unlock: ['it17', 'it22', 'it23'],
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
          { t: 'Grazie, arrivederci!', alt: ['Grazie mille, arrivederci!', 'Perfetto, grazie. Arrivederci!', 'Grazie, buona giornata!', 'Grazie mille. Buona giornata!', 'Grazie, è molto gentile. Arrivederci!', 'Va bene, grazie. Arrivederci!', 'Meno male! Grazie, arrivederci.'] },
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
];
