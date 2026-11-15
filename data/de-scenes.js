// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: app lines heard (never shown) in everyday German, with at most one or
// two words the learner has not met; variant k of every turn belongs with variant k of the others (a price said
// fast is the same price said slowly next); a task to do in the interface language, never a sentence to
// translate; natural wordings in `accept` (the grader adds a bitte / danke at the edge, a ja or nein in front,
// the learner's own name and places); a repair turn whose line comes fast or hides a word; a model answer built
// from what the unlock units teach. Strangers, staff and the doctor say Sie; friends say du.

// Ordering at a table (de-cafe): a coffee and a pizza, either first, with or without "Ich möchte / Ich hätte gern /
// Ich nehme". Alone, as people order, the coffee may be "ein Kaffee" too; after a verb it is "einen Kaffee".
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const ORDER_VERBS = ['Ich möchte ', 'Ich hätte gern ', 'Ich hätte gerne ', 'Ich nehme ', 'Für mich '];
const COFFEE_ONLY = [...ORDER_VERBS.map((v) => `${v}einen Kaffee.`), 'Ein Kaffee, bitte.', 'Einen Kaffee.', 'Kaffee, bitte.', 'Erst mal einen Kaffee, bitte.'];
const PIZZA_ONLY = [...ORDER_VERBS.map((v) => `${v}eine Pizza.`), 'Eine Pizza.', 'Pizza, bitte.', 'Eine Pizza Margherita, bitte.'];
const COFFEE_AND_PIZZA = [...new Set(['', ...ORDER_VERBS].flatMap((v) => [
  ...(v ? ['einen Kaffee'] : ['einen Kaffee', 'ein Kaffee']).flatMap((k) => [`${cap(v + k)} und eine Pizza, bitte.`, `${cap(v + k)} und eine Pizza Margherita, bitte.`]),
  `${cap(v + 'eine Pizza')} und einen Kaffee, bitte.`, `${cap(v + 'eine Pizza Margherita')} und einen Kaffee, bitte.`,
])), 'Einen Kaffee, bitte. Und eine Pizza.', 'Einen Kaffee, bitte, und eine Pizza.', 'Eine Pizza, bitte. Und einen Kaffee.', 'Kaffee und Pizza, bitte.',
'Einmal Kaffee und einmal Pizza, bitte.', 'Ich habe Hunger. Einen Kaffee und eine Pizza, bitte.',
// …and two whole orders, one after the other ("Ich möchte einen Kaffee, bitte. Und eine Pizza.")
...['Ich möchte ', 'Ich hätte gern ', 'Ich nehme '].flatMap((v) => [`${v}einen Kaffee, bitte. Und eine Pizza.`, `${v}einen Kaffee, bitte, und eine Pizza.`,
  `${v}einen Kaffee und ${v.toLowerCase()}eine Pizza.`, `${v}eine Pizza, bitte. Und einen Kaffee.`, `${v}eine Pizza und ${v.toLowerCase()}einen Kaffee.`])];
// After the meal (de-cafe): it was good, and the bill — each part in the ways people say it.
const WAS_GOOD = ['Sehr gut, danke.', 'Ja, sehr gut, danke.', 'Danke, sehr gut.', 'Ja, danke, sehr gut.', 'Sehr gut!', 'Ja, sehr gut!', 'Ja, danke.', 'Alles gut, danke.',
  'Ja, alles gut, danke.', 'Ja, alles gut.', 'Super, danke.', 'Ja, super, danke.', 'Es war sehr gut, danke.', 'Ja, es war sehr gut.', 'Es war super.', 'Sehr lecker, danke.', 'Ja, sehr lecker!', 'Lecker, danke!',
  'Gut, danke.', 'Danke, gut.', 'Ja, gut, danke.', 'Ja, danke, gut.', 'Ja, gut.', 'Ja, es war gut.', 'Es war gut, danke.', 'Ja, lecker!', 'Lecker!', 'Ja, es war lecker.'];
const THE_BILL = ['Die Rechnung, bitte.', 'Die Rechnung, bitte schön.', 'Zahlen, bitte.', 'Ich möchte zahlen.', 'Ich möchte bitte zahlen.', 'Ich möchte bezahlen.', 'Kann ich bitte zahlen?',
  'Kann ich zahlen, bitte?', 'Ich hätte gern die Rechnung.', 'Was macht das?', 'Was kostet das?', 'Wie viel kostet das?', 'Wie viel macht das?',
  'Und die Rechnung, bitte.'];
// Fine, and asking back (de-kennenlernen); the name and the place, alone or with a "Freut mich!".
const FINE = ['Gut', 'Gut, danke', 'Danke, gut', 'Sehr gut', 'Sehr gut, danke', 'Danke, sehr gut', 'Mir geht\'s gut', 'Mir geht\'s gut, danke', 'Danke, mir geht\'s gut',
  'Mir geht\'s sehr gut', 'Mir geht\'s sehr gut, danke', 'Es geht mir gut', 'Es geht mir gut, danke', 'Alles gut', 'Alles gut, danke', 'Super', 'Super, danke',
  'Mir geht es gut', 'Mir geht es gut, danke', 'Danke, mir geht es gut', 'Mir geht es sehr gut', 'Mir geht es sehr gut, danke', 'Danke, es geht mir gut'];
// (de03 teaches the full "Wie geht es dir?" beside "Wie geht's?": both ask back)
const ASK_BACK = ['Und dir?', 'Und du?', 'Und wie geht\'s dir?', 'Und dir, wie geht\'s?', 'Wie geht\'s dir?', 'Und wie geht es dir?', 'Wie geht es dir?'];
const FINE_BACK = FINE.flatMap((f) => ASK_BACK.map((b) => `${f}! ${b}`));
const MY_NAME = ['Ich heiße Dani.', 'Ich bin Dani.', 'Mein Name ist Dani.', 'Dani.'];
const MY_NAME_GLAD = MY_NAME.flatMap((n) => [n, `${n} Freut mich!`, `Freut mich! ${n}`, `${n} Freut mich sehr!`, `Hallo! ${n}`]);

// A day proposed for an appointment, in the everyday ways of saying it (de-termin): Monday to Saturday, as a
// hairdresser is shut on Sundays.
const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const proposeDay = (d) => [`${d}.`, `${d}, bitte.`, `Am ${d}.`, `Am ${d}?`, `Am ${d}, bitte.`, `Geht ${d}?`, `Geht es am ${d}?`, `Ginge ${d}?`, `Ginge es am ${d}?`,
  `Wäre ${d} möglich?`, `Wäre es am ${d} möglich?`, `${d} wäre gut.`, `${d} wäre super.`, `Am ${d}, wenn das geht.`, `Haben Sie am ${d} Zeit?`,
  `Hätten Sie am ${d} Zeit?`, `Haben Sie am ${d} einen Termin frei?`, `Hätten Sie am ${d} einen Termin?`];
// …and a day with a time (de19: "Am Montag um acht?"); the time is any (a time slot), "halb" said with it.
const proposeDayTime = WEEKDAYS.flatMap((d) => [`Am ${d} um zehn?`, `Am ${d} um zehn Uhr?`, `Am ${d} um halb zehn?`, `${d} um zehn?`, `Wäre ${d} um zehn möglich?`,
  `Geht es am ${d} um zehn?`, `Haben Sie am ${d} um zehn Zeit?`, `Hätten Sie am ${d} um zehn Zeit?`, `Am ${d} um zehn, wenn das geht.`]);
// A later time instead of the one offered (de-termin), with or without saying first that ten is no good.
const LATER = ['Geht es um vier?', 'Geht es auch um vier?', 'Geht auch vier Uhr?', 'Geht es um vier Uhr?', 'Geht es um halb fünf?', 'Wäre vier Uhr möglich?',
  'Wäre halb fünf möglich?', 'Hätten Sie um vier Zeit?', 'Haben Sie um vier Zeit?', 'Ginge es um vier?', 'Würde Ihnen vier Uhr passen?', 'Vielleicht um vier?', 'Um vier?'];
const NOT_TEN = ['', 'Leider nicht. ', 'Nein, leider nicht. ', 'Um zehn kann ich nicht. ', 'Um zehn kann ich leider nicht. ', 'Nein, um zehn kann ich nicht. ',
  'Um zehn muss ich arbeiten. ', 'Nein, um zehn muss ich arbeiten. ', 'Nein, da muss ich arbeiten. ', 'Da kann ich leider nicht. ', 'Um zehn geht es leider nicht. '];
const laterTime = NOT_TEN.flatMap((a) => LATER.map((b) => a + b));
// A question with a word of reaction before it ("Schön! Und …", "Na ja. …"), each core with and without "Und":
// built, so that every core takes every lead, rather than listed one by one (de-wohnung).
const lead = (cores, heads = ['', 'Schön! ', 'Super! ', 'Toll! ', 'Prima! ', 'Okay. ', 'Gut. ', 'Danke. ', 'Ach so. ', 'Na ja. ', 'Hm. ']) =>
  [...new Set(cores.flatMap((q) => [q, `Und ${q[0].toLowerCase()}${q.slice(1)}`]).flatMap((q) => heads.map((h) => h + q)))];
// Agreeing, then a thanks and a goodbye, each of them optional (de-termin, on the phone).
// (Auf Wiederhören is the phone's goodbye, Auf Wiedersehen the face-to-face one; on the phone both are heard.)
const bye = (oks) => oks.flatMap((a) => ['', ' Danke!', ' Danke schön!', ' Vielen Dank!']
  .flatMap((b) => ['', ' Tschüss!', ' Auf Wiederhören!', ' Auf Wiedersehen!'].map((c) => a + b + c)));
// Sunday instead, with or without a word of regret first (de-einladung).
const SUNDAY = ['', 'Schade! ', 'Oh, schade! ', 'Wie schade! ', 'Okay, schade. ', 'Ach, schade! ', 'Na ja, schade. '].flatMap((a) => ['Und am Sonntag?', 'Und Sonntag?', 'Am Sonntag?',
  'Hast du am Sonntag Zeit?', 'Hast du dann am Sonntag Zeit?', 'Geht es am Sonntag?', 'Geht Sonntag?', 'Passt dir Sonntag?', 'Kannst du am Sonntag?', 'Wollen wir uns am Sonntag treffen?',
  'Wollen wir am Sonntag gehen?', 'Hast du am Sonntag Lust?', 'Wie wäre es mit Sonntag?', 'Und wie wäre es mit Sonntag?', 'Vielleicht am Sonntag?'].map((b) => a + b));
// From when the flat is free (de-wohnung, whether the rent suits or not).
const FREE_FROM = ['Ab wann ist die Wohnung frei?', 'Ab wann ist sie frei?', 'Wann ist die Wohnung frei?', 'Ab wann kann ich einziehen?'];

export default [
  {
    // (the first German scene: open after units 4 and 6, as fr-cafe and es-cafe are; only what de01–de06 teach is
    // needed — "Wie viel kostet das?" is the repair as well, before the course's own repair phrases in de07)
    id: 'de-cafe',
    unlock: ['de04', 'de06'],
    title: { en: 'At the café', he: 'בבית הקפה' },
    role: { en: 'You are at a table in an Italian café in Munich, at lunchtime. The waiter speaks formally (Sie).', he: 'אתם יושבים ליד שולחן בבית קפה איטלקי במינכן, בצהריים. המלצר מדבר בלשון רשמית (Sie).' },
    turns: [
      {
        app: ['Hallo! Was möchten Sie?', 'Guten Tag! Was bekommen Sie?'],
        task: { en: 'Order a coffee and a pizza.', he: 'הזמינו קפה ופיצה.' },
        accept: [
          { t: 'Einen Kaffee und eine Pizza, bitte.', alt: COFFEE_AND_PIZZA.filter((x) => x !== 'Einen Kaffee und eine Pizza, bitte.') },
          'de04:einen_kaffee_bitte',
          { t: 'Ich möchte einen Kaffee.', alt: COFFEE_ONLY.filter((x) => x !== 'Ich möchte einen Kaffee.') },
          'de04:ich_moechte_eine_pizza',
          { t: 'Eine Pizza, bitte.', alt: PIZZA_ONLY },
        ],
        // both at once: straight to after the meal; one of them: the waiter asks for the other
        next: { 0: 3, 3: 2, 4: 2 },
        model: 'Einen Kaffee und eine Pizza, bitte.',
      },
      {
        app: ['Einen Kaffee, gern. Und zu essen?', 'Gern. Und was möchten Sie essen?'],
        task: { en: 'Order a pizza too.', he: 'הזמינו גם פיצה.' },
        accept: [
          'de04:ich_moechte_eine_pizza',
          { t: 'Eine Pizza, bitte.', alt: [...PIZZA_ONLY, 'Und eine Pizza, bitte.', 'Ja, eine Pizza, bitte.', 'Ja, ich möchte eine Pizza.', 'Ja, ich hätte gern eine Pizza.',
            'Eine Pizza, bitte. Ich habe Hunger.', 'Ich habe Hunger. Eine Pizza, bitte.', 'Ja, ich habe Hunger. Eine Pizza, bitte.'] },
        ],
        next: { 0: 3, 1: 3 },
        model: 'Eine Pizza, bitte.',
      },
      {
        app: ['Eine Pizza, gern. Und zu trinken?', 'Gern. Und was möchten Sie trinken?'],
        task: { en: 'Order a coffee too.', he: 'הזמינו גם קפה.' },
        accept: [
          'de04:einen_kaffee_bitte',
          { t: 'Und einen Kaffee, bitte.', alt: [...COFFEE_ONLY, 'Ja, einen Kaffee, bitte.', 'Einen Kaffee, bitte. Und ein Wasser.', 'Einen Kaffee und ein Wasser, bitte.'] },
        ],
        model: 'Einen Kaffee, bitte.',
      },
      {
        app: ['Hat es geschmeckt?', 'Und? War alles gut?'],
        task: { en: 'Later, after the meal, the waiter comes back. Say it was very good, and ask for the bill.', he: 'אחרי הארוחה המלצר חוזר. אמרו שהיה טוב מאוד, ובקשו את החשבון.' },
        accept: [
          { t: 'Sehr gut, danke. Die Rechnung, bitte.', alt: WAS_GOOD.flatMap((g) => THE_BILL.map((b) => `${g} ${b}`)).filter((x) => x !== 'Sehr gut, danke. Die Rechnung, bitte.') },
          'de04:die_rechnung_bitte',
          { t: 'Zahlen, bitte.', alt: THE_BILL.filter((x) => x !== 'Zahlen, bitte.') },
        ],
        model: 'Sehr gut, danke. Die Rechnung, bitte.',
      },
      {
        // said fast, as in a busy café
        app: ['Gern. Das macht dann zusammen elf Euro fünfzig, bitte.', 'Gerne. Zusammen sind das dann elf Euro zwanzig.'],
        task: { en: 'That went by fast. Ask for the price again.', he: 'זה עבר מהר. שאלו שוב כמה זה עולה.' },
        repair: true,
        accept: [
          { t: 'Entschuldigung, wie viel?', alt: ['Wie viel, bitte?', 'Wie viel?', 'Entschuldigung, wie viel kostet das?', 'Entschuldigung, was kostet das?', 'Wie bitte? Wie viel?',
            'Wie bitte?', 'Was macht das?', 'Entschuldigung, was macht das?', 'Wie viel macht das?', 'Noch einmal, bitte. Wie viel?', 'Entschuldigung, noch einmal, bitte.',
            'Wie viel ist das?', 'Entschuldigung, wie viel ist das?', 'Entschuldigung, ich verstehe nicht. Wie viel?'] },
          'de06:wie_viel_kostet_das',
        ],
        model: 'Entschuldigung, wie viel kostet das?',
      },
      {
        app: ['Elf Euro fünfzig.', 'Elf Euro zwanzig.'],
        task: { en: 'Pay, and round it up to twelve euros as a tip: in Germany you tell the waiter the total you are paying.', he: 'שלמו ועגלו לשנים־עשר יורו, כטיפ: בגרמניה אומרים למלצר כמה משלמים בסך הכול.' },
        accept: [
          // (any total: a number slot)
          { slot: 'number', t: 'Zwölf, bitte.', alt: ['Zwölf Euro, bitte.', 'Zwölf.', 'Zwölf Euro.', 'Machen Sie zwölf.', 'Machen Sie zwölf, bitte.', 'Machen wir zwölf.', 'Zwölf, danke.',
            'Zwölf, bitte. Danke!', 'Zwölf, stimmt so.', 'Zwölf Euro, stimmt so.', 'Hier sind zwölf Euro.', 'Hier sind zwölf Euro, stimmt so.', 'Das sind zwölf Euro.', 'Stimmt so.', 'Stimmt so, danke.',
            'Hier, zwölf Euro. Stimmt so.', 'Hier, zwölf Euro.', 'Zwölf Euro, bitte. Stimmt so.', 'Machen Sie zwölf Euro, bitte.', 'Machen Sie zwölf Euro.'] },
        ],
        model: 'Zwölf, bitte.',
      },
      {
        app: ['Danke schön! Einen schönen Tag noch!', 'Vielen Dank! Schönen Tag noch!'],
        task: { en: 'Thank him and say goodbye.', he: 'הודו לו ואמרו להתראות.' },
        accept: [
          { t: 'Danke, tschüss!', alt: ['Danke schön, tschüss!', 'Vielen Dank, tschüss!', 'Tschüss, danke!', 'Danke, Ihnen auch! Tschüss!', 'Danke, gleichfalls! Tschüss!', 'Danke, Ihnen auch.',
            'Danke, gleichfalls.', 'Ihnen auch! Tschüss!', 'Danke, auf Wiedersehen!', 'Danke schön, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Danke, Ihnen auch. Auf Wiedersehen!'] },
          'de01:tschuess',
          'de16:auf_wiedersehen',
          'de01:vielen_dank',
          'de01:danke',
        ],
        model: 'Danke, tschüss!',
      },
    ],
  },
  {
    // (open after de07: the asking-again phrases of the repair turn are taught there)
    id: 'de-kennenlernen',
    unlock: ['de02', 'de03', 'de07'],
    title: { en: 'Meeting someone at a party', he: 'היכרות במסיבה' },
    role: { en: 'You are at a party at a friend’s flat in Leipzig. A young woman you have not met starts talking to you. At a party, people your age say du.', he: 'אתם במסיבה בדירה של חבר בלייפציג. בחורה שאתם לא מכירים מתחילה לדבר איתכם. במסיבה, בני אותו גיל פונים זה לזה ב־du.' },
    turns: [
      {
        app: ['Hallo! Na, wie geht\'s?', 'Hi! Wie geht\'s dir?'],
        task: { en: 'Say you are fine — and ask how she is.', he: 'אמרו שטוב לכם — ושאלו מה שלומה.' },
        accept: [
          { t: 'Gut, danke! Und dir?', alt: FINE_BACK.filter((x) => x !== 'Gut, danke! Und dir?') },
          // (fine, without asking back: she does not answer what was not asked)
          'de03:mir_gehts_gut',
          'de03:sehr_gut_danke',
          { t: 'Gut, danke.', alt: FINE.filter((x) => x !== 'Gut, danke').map((x) => `${x}.`) },
        ],
        next: { 1: 2, 2: 2, 3: 2 },
        model: 'Gut, danke! Und dir?',
      },
      {
        app: ['Mir geht\'s auch gut, danke! Ich bin Julia. Und wie heißt du?', 'Auch gut, danke! Ich heiße Julia. Und du?'],
        task: { en: 'Tell her your name.', he: 'אמרו לה איך קוראים לכם.' },
        accept: [
          { slot: 'name', t: 'Ich heiße Dani.', alt: MY_NAME_GLAD.filter((x) => x !== 'Ich heiße Dani.') },
        ],
        next: { 0: 3 },
        model: 'Ich heiße Dani.',
      },
      {
        app: ['Schön! Ich bin Julia. Und wie heißt du?', 'Super! Ich heiße Julia. Und du?'],
        task: { en: 'Tell her your name.', he: 'אמרו לה איך קוראים לכם.' },
        accept: [
          { slot: 'name', t: 'Ich heiße Dani.', alt: MY_NAME_GLAD.filter((x) => x !== 'Ich heiße Dani.') },
        ],
        model: 'Ich heiße Dani.',
      },
      {
        app: ['Freut mich! Woher kommst du?', 'Schön, dich kennenzulernen! Woher kommst du?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          'de02:ich_komme_aus_israel',
          { slot: 'place', t: 'Ich komme aus Israel.', alt: ['Aus Israel.', 'Ich bin aus Israel.', 'Ich komme aus Tel Aviv.', 'Aus Tel Aviv.', 'Ich komme aus Israel, aus Tel Aviv.',
            'Aus Israel, aus Tel Aviv.', 'Ich komme aus Israel. Und du?', 'Aus Israel. Und du?', 'Ich bin aus Israel. Und du?', 'Freut mich auch! Ich komme aus Israel.',
            'Mich auch! Ich komme aus Israel.', 'Ich komme aus Tel Aviv, in Israel.', 'Ich komme aus Israel. Woher kommst du?', 'Ich komme aus Israel. Und woher kommst du?',
            'Aus Israel. Und woher kommst du?', 'Aus Israel. Woher kommst du?', 'Ich bin aus Israel. Woher kommst du?', 'Ich bin aus Israel. Und woher kommst du?',
            'Freut mich! Ich komme aus Israel.', 'Freut mich! Ich bin aus Israel.', 'Freut mich! Aus Israel.', 'Freut mich auch! Ich komme aus Israel. Und du?',
            'Freut mich! Ich komme aus Israel. Und du?', 'Freut mich! Ich komme aus Israel. Woher kommst du?'] },
        ],
        model: 'Ich komme aus Israel.',
      },
      {
        // fast, and with words the learner has not met (schon, richtig)
        app: ['Cool, ich komme aus Berlin. Und du sprichst ja schon richtig gut Deutsch!', 'Echt? Ich bin aus Berlin. Und dein Deutsch ist ja schon richtig gut!'],
        task: { en: 'That went by fast. Ask her to say it again, more slowly.', he: 'זה עבר מהר. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Entschuldigung, langsamer, bitte.', alt: ['Langsamer, bitte.', 'Noch einmal, bitte. Langsamer, bitte.', 'Noch einmal, bitte.', 'Entschuldigung, noch einmal, bitte.',
            'Bitte noch einmal, langsamer.', 'Noch mal, bitte. Langsamer!', 'Entschuldigung, ich verstehe nicht.', 'Ich verstehe nicht. Langsamer, bitte.',
            'Ich verstehe nicht. Noch einmal, bitte.', 'Sorry, ich verstehe nicht.', 'Sorry, noch einmal, bitte.', 'Sorry, langsamer, bitte.', 'Wie bitte?', 'Wie bitte? Langsamer, bitte.',
            'Kannst du das noch einmal sagen?', 'Kannst du bitte langsamer sprechen?', 'Kannst du das bitte wiederholen?', 'Kannst du das noch mal sagen?'] },
        ],
        model: 'Entschuldigung, langsamer, bitte.',
      },
      {
        app: ['Ich komme aus Berlin. Und du sprichst gut Deutsch!', 'Ich bin aus Berlin. Und dein Deutsch ist sehr gut!'],
        task: { en: 'Thank her, and say you are learning German.', he: 'הודו לה, ואמרו שאתם לומדים גרמנית.' },
        accept: [
          { t: 'Danke! Ich lerne Deutsch.', alt: ['Danke schön! Ich lerne Deutsch.', 'Vielen Dank! Ich lerne Deutsch.', 'Danke! Ich lerne noch Deutsch.', 'Oh, danke! Ich lerne Deutsch.',
            'Danke! Ich lerne gerade Deutsch.', 'Danke! Ich lerne jetzt Deutsch.', 'Danke! Ich lerne Deutsch. Ich spreche ein bisschen Deutsch.',
            'Danke! Ich lerne Deutsch, aber ich spreche nur ein bisschen.', 'Danke! Ich spreche ein bisschen Deutsch. Ich lerne Deutsch.',
            'Danke! Ich lerne Deutsch, aber ich verstehe nicht alles.', 'Danke! Ich lerne Deutsch. Und ich komme aus Israel.'] },
          'de07:ich_lerne_deutsch',
          { t: 'Danke! Ich spreche ein bisschen Deutsch.', alt: ['Danke! Ich spreche nur ein bisschen Deutsch.', 'Danke, aber ich spreche nur ein bisschen Deutsch.', 'Danke! Ich spreche ein bisschen.',
            'Danke! Nur ein bisschen.', 'Danke schön! Ich spreche ein bisschen Deutsch.', 'Danke! Ein bisschen.', 'Danke! Ich spreche ein wenig Deutsch.', 'Danke! Ich spreche etwas Deutsch.'] },
          'de07:ich_spreche_ein_bisschen_deutsch',
        ],
        model: 'Danke! Ich lerne Deutsch.',
      },
    ],
  },
  {
    id: 'de-hotel',
    unlock: ['de06', 'de16'],
    title: { en: 'At the hotel desk', he: 'בדלפק הקבלה של המלון' },
    role: { en: 'You arrive at a small hotel in Hamburg in the evening. The receptionist speaks formally (Sie).', he: 'הגעתם בערב למלון קטן בהמבורג. פקידת הקבלה מדברת בלשון רשמית (Sie).' },
    turns: [
      {
        app: ['Guten Abend! Kann ich Ihnen helfen?', 'Hallo, guten Abend! Was kann ich für Sie tun?'],
        task: { en: 'Greet her and say you have booked a room — or, if you have not, ask whether they have a room free.', he: 'ברכו לשלום ואמרו שהזמנתם חדר — או, אם לא הזמנתם, שאלו אם יש להם חדר פנוי.' },
        accept: [
          'de16:ich_habe_ein_zimmer_reserviert',
          { t: 'Hallo, ich habe ein Zimmer reserviert.', alt: ['Guten Abend, ich habe ein Zimmer reserviert.', 'Guten Tag, ich habe ein Zimmer reserviert.', 'Guten Tag, ich habe ein Zimmer gebucht.', 'Hallo, ich habe ein Zimmer gebucht.', 'Ich habe eine Reservierung.', 'Guten Tag, ich habe eine Reservierung.', 'Ich habe ein Zimmer für zwei Nächte reserviert.', 'Guten Abend, ich habe ein Zimmer für zwei Nächte reserviert.', 'Ich habe ein Zimmer auf den Namen Dani reserviert.', 'Ich habe reserviert.', 'Guten Abend, ich habe reserviert.', 'Hallo, ich habe reserviert.', 'Guten Abend, ich habe eine Reservierung.', 'Hallo, ich habe eine Reservierung.', 'Guten Abend, ich habe ein Zimmer gebucht.'] },
          'de16:haben_sie_ein_zimmer_frei',
          { t: 'Guten Tag, haben Sie noch ein Zimmer frei?', alt: ['Hallo, haben Sie noch ein Zimmer frei?', 'Guten Tag, haben Sie ein Zimmer frei?', 'Hallo, haben Sie ein Zimmer frei?', 'Guten Abend, haben Sie ein Zimmer frei?', 'Haben Sie noch ein Zimmer?', 'Haben Sie ein Zimmer?', 'Ich brauche ein Zimmer.', 'Guten Tag, ich brauche ein Zimmer.', 'Ich möchte ein Zimmer.', 'Ein Zimmer, bitte.', 'Ich habe nicht reserviert. Haben Sie noch ein Zimmer frei?', 'Guten Abend, haben Sie noch ein Zimmer frei?', 'Haben Sie noch Zimmer frei?', 'Hallo, haben Sie noch Zimmer frei?', 'Guten Abend, haben Sie noch Zimmer frei?', 'Guten Abend, haben Sie noch ein Zimmer?', 'Guten Abend, ich brauche ein Zimmer.', 'Guten Abend, ich möchte ein Zimmer.', 'Ich habe kein Zimmer reserviert. Haben Sie noch ein Zimmer frei?', 'Guten Abend, ich habe nicht reserviert. Haben Sie noch ein Zimmer frei?',
            'Ich habe keine Reservierung.', 'Ich habe keine Reservierung. Haben Sie ein Zimmer frei?', 'Ich habe keine Reservierung. Haben Sie noch ein Zimmer frei?',
            'Guten Abend, ich habe keine Reservierung. Haben Sie ein Zimmer frei?', 'Guten Abend, ich habe keine Reservierung. Haben Sie noch ein Zimmer frei?',
            // (the nights said already: the next line asks for them all the same, and they are said again)
            'Haben Sie ein Zimmer für zwei Nächte?', 'Haben Sie noch ein Zimmer für zwei Nächte?', 'Haben Sie für zwei Nächte ein Zimmer frei?', 'Haben Sie ein Zimmer für eine Nacht?',
            'Haben Sie noch ein Zimmer für eine Nacht?', 'Ich brauche ein Zimmer für zwei Nächte.', 'Ich brauche ein Zimmer für eine Nacht.', 'Guten Abend, haben Sie ein Zimmer für zwei Nächte?'] },
        ],
        // no booking: straight to the nights
        next: { 2: 2, 3: 2 },
        model: 'Hallo, ich habe ein Zimmer reserviert.',
      },
      {
        app: ['Ja, gern. Wie ist Ihr Name, bitte?', 'Gerne. Und Ihr Name, bitte?'],
        task: { en: 'Give your name.', he: 'אמרו את השם שלכם.' },
        accept: [
          { slot: 'name', t: 'Mein Name ist Dani.', alt: ['Ich heiße Dani.', 'Ich bin Dani.', 'Dani.', 'Auf den Namen Dani.', 'Der Name ist Dani.'] },
        ],
        next: { 0: 3 },
        model: 'Mein Name ist Dani.',
      },
      {
        app: ['Ja, ein Zimmer ist noch frei. Für wie viele Nächte?', 'Ja, wir haben noch ein Zimmer frei. Wie viele Nächte?'],
        task: { en: 'Say how many nights you want to stay.', he: 'אמרו לכמה לילות אתם רוצים להישאר.' },
        accept: [
          'de16:fuer_zwei_naechte',
          { slot: 'number', t: 'Für drei Nächte, bitte.', alt: ['Für drei Nächte.', 'Drei Nächte.', 'Drei Nächte, bitte.', 'Für eine Nacht.', 'Eine Nacht.', 'Nur eine Nacht.', 'Nur für eine Nacht.', 'Zwei, bitte.', 'Nur zwei Nächte.'] },
        ],
        model: 'Für zwei Nächte, bitte.',
      },
      {
        app: ['Danke. Ihren Pass, bitte.', 'Alles klar. Ich brauche noch Ihren Pass, bitte.'],
        task: { en: 'Hand her your passport.', he: 'תנו לה את הדרכון.' },
        accept: [
          'de16:hier_ist_mein_pass',
          { t: 'Ja, hier ist mein Pass.', alt: ['Hier, bitte.', 'Ja, hier, bitte.', 'Bitte schön.', 'Hier ist er.', 'Ja, hier ist er.', 'Moment, hier ist mein Pass.', 'Einen Moment, bitte. Hier ist mein Pass.', 'Bitte.', 'Hier.', 'Hier, bitte schön.', 'Klar, hier ist mein Pass.', 'Bitte schön, hier ist mein Pass.', 'Ja, natürlich. Hier ist mein Pass.', 'Natürlich, hier ist mein Pass.', 'Hier ist mein Pass, bitte schön.'] },
        ],
        model: 'Hier ist mein Pass.',
      },
      {
        // fast, with numbers the learner has not met (zweihundertvierzehn) and a new word (Stock)
        app: ['Danke schön. So, Sie haben Zimmer zweihundertvierzehn, im zweiten Stock, und hier ist Ihr Schlüssel.', 'Vielen Dank. Also, Ihr Zimmer ist die dreihundertzwölf, im dritten Stock. Hier ist Ihr Schlüssel.'],
        task: { en: 'You missed the room number. Ask her to say it again.', he: 'לא קלטתם את מספר החדר. בקשו שתגיד אותו שוב.' },
        repair: true,
        accept: [
          { t: 'Entschuldigung, noch einmal, bitte.', alt: ['Entschuldigung, welches Zimmer?', 'Welches Zimmer?', 'Welche Nummer?', 'Entschuldigung, welche Nummer?', 'Wie bitte? Welches Zimmer?', 'Wie bitte? Welche Nummer?', 'Noch einmal, bitte. Welches Zimmer?', 'Welches Zimmer, bitte?', 'Können Sie das bitte wiederholen?', 'Entschuldigung, wie bitte?', 'Entschuldigung, ich verstehe nicht.', 'Wie bitte? Noch einmal, bitte.', 'Entschuldigung, welches Zimmer, bitte?'] },
        ],
        model: 'Entschuldigung, noch einmal, bitte.',
      },
      {
        app: ['Zimmer zweihundertvierzehn. Hier ist Ihr Schlüssel.', 'Zimmer dreihundertzwölf. Hier ist Ihr Schlüssel.'],
        task: { en: 'Thank her, and ask what time breakfast is.', he: 'הודו לה, ושאלו באיזו שעה ארוחת הבוקר.' },
        accept: [
          'de16:um_wie_viel_uhr_ist_das_fruehstueck',
          { t: 'Danke. Wann ist das Frühstück?', alt: ['Danke schön. Wann gibt es Frühstück?', 'Vielen Dank. Und wann ist das Frühstück?', 'Danke. Und das Frühstück?', 'Und wann gibt es Frühstück?', 'Ab wann gibt es Frühstück?', 'Danke. Ab wann ist das Frühstück?', 'Vielen Dank. Um wie viel Uhr gibt es Frühstück?'] },
        ],
        model: 'Danke. Um wie viel Uhr ist das Frühstück?',
      },
      {
        app: ['Von sieben bis zehn. Gute Nacht!', 'Ab halb sieben. Gute Nacht!'],
        task: { en: 'Thank her and say good night.', he: 'הודו לה ואמרו לילה טוב.' },
        accept: [
          { t: 'Vielen Dank! Gute Nacht!', alt: ['Danke, gute Nacht!', 'Danke schön. Gute Nacht!', 'Danke, Ihnen auch!', 'Danke, Ihnen auch. Gute Nacht!', 'Vielen Dank, Ihnen auch!', 'Danke, gleichfalls!', 'Gute Nacht, danke!', 'Super, danke. Gute Nacht!', 'Danke, bis morgen!'] },
          'de01:gute_nacht',
          'de01:vielen_dank',
          'de01:danke',
        ],
        model: 'Vielen Dank! Gute Nacht!',
      },
    ],
  },
  {
    id: 'de-baeckerei',
    unlock: ['de16', 'de21'],
    title: { en: 'At the bakery', he: 'במאפייה' },
    role: { en: 'It is Saturday morning at a bakery in Hanover, and you are buying breakfast.', he: 'שבת בבוקר במאפייה בהנובר, ואתם קונים ארוחת בוקר.' },
    turns: [
      {
        app: ['Guten Morgen! Was darf es sein?', 'Morgen! Was bekommen Sie?'],
        task: { en: 'Order some bread rolls — say how many — or, if you would rather, two pieces of cake.', he: 'הזמינו לחמניות — אמרו כמה — או, אם אתם מעדיפים, שתי פרוסות עוגה.' },
        accept: [
          'de21:sechs_broetchen_bitte',
          { slot: 'number', t: 'Vier Brötchen, bitte.', alt: ['Ich hätte gern vier Brötchen.', 'Ich hätte gern vier Brötchen, bitte.', 'Ich möchte vier Brötchen, bitte.', 'Guten Morgen, vier Brötchen, bitte.', 'Vier Brötchen.', 'Ich nehme vier Brötchen.', 'Ein Brötchen, bitte.', 'Ich hätte gern ein Brötchen.', 'Ich möchte vier Brötchen.', 'Guten Morgen, ich hätte gern vier Brötchen.', 'Guten Morgen, vier Brötchen.', 'Morgen! Vier Brötchen, bitte.', 'Vier Brötchen, bitte schön.',
            'Guten Morgen, ich möchte vier Brötchen.', 'Guten Morgen, ich möchte vier Brötchen, bitte.', 'Zwei Brötchen und ein Stück Kuchen, bitte.', 'Vier Brötchen und zwei Stück Kuchen, bitte.'] },
          'de21:zwei_stueck_kuchen_bitte',
          { slot: 'number', t: 'Ich hätte gern zwei Stück Kuchen.', alt: ['Zwei Stück Kuchen.', 'Guten Morgen, zwei Stück Kuchen, bitte.', 'Ich möchte zwei Stück Kuchen, bitte.', 'Ich nehme zwei Stück Kuchen.', 'Ein Stück Kuchen, bitte.', 'Ich hätte gern ein Stück Kuchen.', 'Ich möchte zwei Stück Kuchen.', 'Guten Morgen, ich hätte gern zwei Stück Kuchen.', 'Morgen! Zwei Stück Kuchen, bitte.'] },
        ],
        model: 'Sechs Brötchen, bitte.',
      },
      {
        app: ['Gern. Sonst noch etwas?', 'Bitte schön. Darf es noch etwas sein?'],
        task: { en: 'Ask for a bottle of water too — or, if that is all, say so.', he: 'בקשו גם בקבוק מים — או, אם זה הכול, אמרו את זה.' },
        accept: [
          'de21:eine_flasche_wasser_bitte',
          { t: 'Ja, eine Flasche Wasser, bitte.', alt: ['Und eine Flasche Wasser, bitte.', 'Ja, und eine Flasche Wasser.', 'Ich hätte gern noch eine Flasche Wasser.', 'Ja, ein Wasser, bitte.', 'Und ein Wasser, bitte.', 'Ich möchte noch ein Wasser.', 'Noch eine Flasche Wasser, bitte.', 'Eine Flasche Wasser.', 'Ja, eine Flasche Wasser.', 'Und eine Flasche Wasser.', 'Ja, noch eine Flasche Wasser.', 'Ein Wasser, bitte.', 'Und ein Wasser.',
            'Ich hätte gern eine Flasche Wasser.', 'Ja, ich hätte gern eine Flasche Wasser.', 'Ich möchte eine Flasche Wasser.', 'Ja, ich möchte noch eine Flasche Wasser.', 'Ich möchte noch eine Flasche Wasser.'] },
          'de21:nein_danke_das_ist_alles',
          { t: 'Nein, danke, das ist alles.', alt: ['Das ist alles, danke.', 'Nein, das ist alles.', 'Das ist alles.', 'Nein, danke.', 'Das wär\'s, danke.', 'Das war\'s, danke.', 'Nein, danke, das wär\'s.', 'Das war\'s.', 'Nein, das war\'s.', 'Nein, danke, das war\'s.', 'Das wär\'s.'] },
        ],
        // that is all: straight to the price
        next: { 2: 3, 3: 3 },
        model: 'Eine Flasche Wasser, bitte.',
      },
      {
        app: ['Eine Flasche Wasser, gern. Und sonst?', 'Bitte schön, das Wasser. Noch etwas?'],
        task: { en: 'Say that is all, thank you.', he: 'אמרו שזה הכול, תודה.' },
        accept: [
          'de21:nein_danke_das_ist_alles',
          { t: 'Nein, danke, das ist alles.', alt: ['Das ist alles, danke.', 'Nein, das ist alles.', 'Das ist alles.', 'Nein, danke.', 'Das wär\'s, danke.', 'Das war\'s, danke.', 'Nein, danke, das wär\'s.', 'Das war\'s.', 'Nein, das war\'s.', 'Nein, danke, das war\'s.', 'Das wär\'s.'] },
          'de01:nein_danke',
        ],
        model: 'Nein, danke. Das ist alles.',
      },
      {
        // said fast, as on a busy Saturday
        app: ['So, das macht dann zusammen sieben Euro achtzig, bitte.', 'Das sind zusammen neun Euro vierzig, bitte schön.'],
        task: { en: 'That went by fast. Ask her to say the price again.', he: 'זה עבר מהר. בקשו שתגיד שוב את המחיר.' },
        repair: true,
        accept: [
          { t: 'Wie bitte? Wie viel kostet das?', alt: ['Entschuldigung, wie viel?', 'Wie bitte? Wie viel?', 'Wie viel, bitte?', 'Entschuldigung, wie viel kostet das?', 'Was kostet das?', 'Noch einmal, bitte. Wie viel?', 'Wie viel?', 'Was macht das?', 'Wie viel macht das?', 'Entschuldigung, was macht das?',
            'Können Sie das bitte wiederholen?', 'Entschuldigung, können Sie das bitte wiederholen?', 'Können Sie das wiederholen?'] },
          'de06:wie_viel_kostet_das',
        ],
        model: 'Wie bitte? Wie viel kostet das?',
      },
      {
        app: ['Sieben Euro achtzig.', 'Neun Euro vierzig.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס אשראי.' },
        accept: [
          'de16:kann_ich_mit_karte_zahlen',
          { t: 'Kann ich mit Karte zahlen?', alt: ['Geht auch Karte?', 'Geht es mit Karte?', 'Nehmen Sie Karte?', 'Kann ich hier mit Karte zahlen?', 'Kann ich mit Kreditkarte zahlen?', 'Kann ich mit Kreditkarte bezahlen?', 'Mit Karte, bitte.', 'Ich zahle mit Karte.', 'Kann ich mit EC-Karte zahlen?', 'Mit Karte?', 'Geht Karte?', 'Geht das mit Karte?', 'Ich möchte mit Karte zahlen.'] },
        ],
        model: 'Kann ich mit Karte zahlen?',
      },
      {
        app: ['Mit Karte? Nein, das geht hier nicht.', 'Karte? Nein, nur bar.'],
        // (de14, "Kein Problem", comes before this scene on the travel track too: data/tracks.js)
        task: { en: 'Say no problem, and hand her the cash.', he: 'אמרו שאין בעיה, ותנו לה מזומן.' },
        accept: [
          { t: 'Kein Problem. Hier, bitte.', alt: ['Kein Problem, hier, bitte schön.', 'Okay, kein Problem. Hier, bitte.', 'Alles klar. Hier, bitte.', 'Okay. Hier, bitte schön.', 'Bitte schön.', 'Hier, bitte.', 'Kein Problem, ich zahle bar.', 'Dann zahle ich bar.', 'Bitte.', 'Okay, hier, bitte.', 'Kein Problem. Bitte schön.', 'Ach so, kein Problem. Hier, bitte.', 'Okay, dann zahle ich bar.', 'Okay. Hier, bitte.', 'Ach so. Hier, bitte.', 'Ach so. Hier, bitte schön.', 'Ach so, dann zahle ich bar.'] },
          'de14:kein_problem',
          'de14:alles_klar',
          // (cash of any amount)
          { slot: 'number', t: 'Kein Problem, hier sind zehn Euro.', alt: ['Hier sind zehn Euro.', 'Okay, hier sind zehn Euro.', 'Kein Problem. Hier sind zehn Euro, bitte.', 'Alles klar, hier sind zehn Euro.', 'Ach so. Hier sind zehn Euro.'] },
        ],
        model: 'Kein Problem. Hier, bitte.',
      },
      {
        app: ['Danke schön! Einen schönen Tag noch!', 'Vielen Dank! Tschüss, schönes Wochenende!'],
        task: { en: 'Thank her and say goodbye.', he: 'הודו לה ואמרו להתראות.' },
        accept: [
          { t: 'Danke, Ihnen auch! Tschüss!', alt: ['Danke, gleichfalls! Tschüss!', 'Danke, Ihnen auch.', 'Danke schön. Tschüss!', 'Vielen Dank. Tschüss!', 'Danke, tschüss!', 'Tschüss, danke!', 'Danke, gleichfalls.', 'Ihnen auch! Tschüss!', 'Danke, Ihnen auch. Auf Wiedersehen!', 'Danke schön, Ihnen auch!', 'Auf Wiedersehen!', 'Danke, auf Wiedersehen!', 'Danke, gleichfalls. Auf Wiedersehen!',
            'Danke schön, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!'] },
          'de01:tschuess',
          'de16:auf_wiedersehen',
          'de01:vielen_dank',
          'de01:danke',
        ],
        model: 'Danke, Ihnen auch! Tschüss!',
      },
    ],
  },
  {
    id: 'de-zug',
    unlock: ['de09', 'de20'],
    title: { en: 'A train ticket, then the platform', he: 'כרטיס לרכבת, ואז לרציף' },
    role: { en: 'You are at the ticket counter at Munich station, going to Berlin. Then you wait on the platform.', he: 'אתם בקופת הכרטיסים בתחנת מינכן, בדרך לברלין. אחר כך אתם מחכים על הרציף.' },
    turns: [
      {
        app: ['Guten Tag! Wohin fahren Sie?', 'Hallo! Wohin möchten Sie fahren?'],
        task: { en: 'Say you are going to Berlin — or ask straight away when the train to Berlin leaves.', he: 'אמרו שאתם נוסעים לברלין — או שאלו ישר מתי יוצאת הרכבת לברלין.' },
        accept: [
          'de09:ich_fahre_nach_berlin',
          { t: 'Nach Berlin, bitte.', alt: ['Einmal nach Berlin, bitte.', 'Einmal Berlin, bitte.', 'Eine Fahrkarte nach Berlin, bitte.', 'Ein Ticket nach Berlin, bitte.', 'Ich möchte nach Berlin fahren.', 'Ich möchte nach Berlin.', 'Ich muss nach Berlin.', 'Nach Berlin.', 'Guten Tag, nach Berlin, bitte.', 'Guten Tag, einmal nach Berlin, bitte.', 'Guten Tag! Ich fahre nach Berlin.', 'Ich möchte eine Fahrkarte nach Berlin.', 'Eine Fahrkarte nach Berlin.', 'Berlin, bitte.'] },
          { t: 'Wann fährt der Zug nach Berlin ab?', alt: ['Wann fährt der Zug nach Berlin?', 'Wann fährt ein Zug nach Berlin?', 'Um wie viel Uhr fährt der Zug nach Berlin ab?', 'Um wie viel Uhr fährt der Zug nach Berlin?', 'Wann fährt der nächste Zug nach Berlin?', 'Guten Tag, wann fährt der Zug nach Berlin?', 'Guten Tag, wann fährt der Zug nach Berlin ab?', 'Wann fährt der nächste Zug nach Berlin ab?'] },
        ],
        // asked for the time at once: the times come straight away
        next: { 2: 2 },
        model: 'Nach Berlin, bitte.',
      },
      {
        app: ['Nach Berlin, gern. Fahren Sie heute?', 'Gern. Und wann möchten Sie fahren? Heute?'],
        task: { en: 'Say yes, today — and ask when the train leaves.', he: 'אמרו שכן, היום — ושאלו מתי הרכבת יוצאת.' },
        accept: [
          'de20:wann_faehrt_der_zug_ab',
          { t: 'Ja, heute. Wann fährt der Zug ab?', alt: ['Ja, heute. Wann fährt der Zug?', 'Ja, jetzt. Wann fährt der Zug ab?', 'Heute. Wann fährt der Zug?', 'Ja, heute. Um wie viel Uhr fährt der Zug?', 'Ja. Wann fährt der nächste Zug?', 'Heute, bitte. Wann fährt der Zug ab?', 'Ja, heute. Wann fährt der nächste Zug?', 'Ja, heute. Wann fährt der Zug nach Berlin?', 'Ja, heute. Wann fährt der Zug nach Berlin ab?', 'Ja, heute. Um wie viel Uhr fährt der Zug ab?', 'Heute. Wann fährt der Zug ab?'] },
        ],
        model: 'Ja, heute. Wann fährt der Zug ab?',
      },
      {
        // fast, with words the learner has not met (nächste, Gleis)
        app: ['Der nächste fährt um vierzehn Uhr achtundzwanzig, von Gleis neun. Das macht neunundachtzig Euro.', 'Der nächste fährt um fünfzehn Uhr zwölf ab, Gleis sieben. Neunundsiebzig Euro, bitte.'],
        task: { en: 'That was a lot at once. Ask her to say it again, more slowly.', he: 'זה היה הרבה בבת אחת. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Können Sie das bitte noch einmal sagen?', alt: ['Noch einmal, bitte. Langsamer, bitte.', 'Entschuldigung, noch einmal, bitte.', 'Wie bitte? Langsamer, bitte.', 'Entschuldigung, langsamer, bitte.', 'Können Sie das wiederholen?', 'Können Sie das bitte wiederholen?', 'Wie bitte? Um wie viel Uhr?', 'Entschuldigung, um wie viel Uhr?', 'Entschuldigung, können Sie das noch einmal sagen?', 'Entschuldigung, können Sie bitte langsamer sprechen?'] },
        ],
        model: 'Können Sie bitte langsamer sprechen?',
      },
      {
        app: ['Um vierzehn Uhr achtundzwanzig. Gleis neun. Neunundachtzig Euro.', 'Um fünfzehn Uhr zwölf. Gleis sieben. Neunundsiebzig Euro.'],
        task: { en: 'Ask whether you have to change trains.', he: 'שאלו אם צריך להחליף רכבת.' },
        accept: [
          'de20:muss_ich_umsteigen',
          { t: 'Danke. Muss ich umsteigen?', alt: ['Und muss ich umsteigen?', 'Muss ich auch umsteigen?', 'Okay. Muss ich umsteigen?', 'Muss ich in Leipzig umsteigen?', 'Fährt der Zug direkt?', 'Fährt der Zug direkt nach Berlin?', 'Gut. Muss ich umsteigen?', 'Alles klar. Muss ich umsteigen?', 'Okay, danke. Muss ich umsteigen?'] },
        ],
        model: 'Muss ich umsteigen?',
      },
      {
        app: ['Nein, der Zug fährt direkt. Gute Reise!', 'Nein, Sie müssen nicht umsteigen. Gute Reise!'],
        task: { en: 'Thank her and say goodbye.', he: 'הודו לה ואמרו להתראות.' },
        accept: [
          { t: 'Vielen Dank! Auf Wiedersehen!', alt: ['Danke schön, auf Wiedersehen!', 'Danke, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Danke schön. Tschüss!', 'Danke, tschüss!',
            'Vielen Dank! Tschüss!', 'Super, danke!', 'Alles klar, danke!', 'Super, vielen Dank!', 'Danke! Auf Wiedersehen!', 'Danke schön! Auf Wiedersehen!'] },
          'de16:auf_wiedersehen',
          'de01:vielen_dank',
          'de01:danke',
          'de01:tschuess',
        ],
        model: 'Vielen Dank! Auf Wiedersehen!',
      },
      {
        app: ['Fahren Sie auch nach Berlin? Der Zug hat heute Verspätung, zwanzig Minuten.', 'Sie wollen auch nach Berlin? Der Zug hat Verspätung, zwanzig Minuten, glaube ich.'],
        task: { en: 'On the platform, a woman speaks to you. Say yes — and ask when the train leaves now.', he: 'על הרציף אישה פונה אליכם. אמרו שכן — ושאלו מתי הרכבת יוצאת עכשיו.' },
        accept: [
          { t: 'Ja. Wann fährt der Zug jetzt ab?', alt: ['Ja. Wann fährt er jetzt ab?', 'Ja. Wann fährt er jetzt?', 'Ja, nach Berlin. Wann fährt der Zug jetzt?', 'Oh nein! Wann fährt der Zug jetzt?', 'Echt? Wann fährt der Zug jetzt ab?', 'Wann fährt der Zug jetzt?', 'Und wann fährt er jetzt?', 'Wann kommt der Zug jetzt?', 'Ja, ich fahre auch nach Berlin. Wann fährt der Zug jetzt?', 'Ja, ich fahre auch nach Berlin. Wann fährt der Zug jetzt ab?', 'Ja, nach Berlin. Wann fährt der Zug jetzt ab?', 'Ja. Und wann fährt der Zug jetzt?', 'Echt? Wann fährt er jetzt?', 'Oh nein! Wann fährt der Zug jetzt ab?'] },
          'de20:wann_faehrt_der_zug_ab',
        ],
        model: 'Ja. Wann fährt der Zug jetzt ab?',
      },
      {
        app: ['Um vierzehn Uhr achtundvierzig, glaube ich.', 'Um fünfzehn Uhr zweiunddreißig, glaube ich.'],
        // (de14, "Kein Problem", comes before this scene on the travel track too: data/tracks.js)
        task: { en: 'Say no problem — you have time.', he: 'אמרו שאין בעיה — יש לכם זמן.' },
        accept: [
          { t: 'Kein Problem, ich habe Zeit.', alt: ['Okay, kein Problem. Ich habe Zeit.', 'Kein Problem. Ich habe heute Zeit.', 'Ach so. Kein Problem, ich habe Zeit.', 'Alles klar. Ich habe Zeit.', 'Kein Problem, wir haben Zeit.', 'Ich habe Zeit.', 'Na ja, ich habe Zeit.', 'Okay, kein Problem.', 'Alles klar, kein Problem.', 'Kein Problem, ich habe viel Zeit.', 'Na ja, kein Problem.', 'Okay, ich habe Zeit.', 'Okay, ich habe viel Zeit.', 'Gut, ich habe Zeit.'] },
          'de14:kein_problem',
          'de05:wir_haben_zeit',
        ],
        model: 'Kein Problem, ich habe Zeit.',
      },
    ],
  },
  {
    id: 'de-weg',
    unlock: ['de09', 'de22'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are in Berlin and stop someone in the street to ask the way.', he: 'אתם בברלין ועוצרים מישהו ברחוב כדי לשאול איך מגיעים.' },
    turns: [
      {
        app: ['Ja, bitte?', 'Ja? Kann ich Ihnen helfen?'],
        task: { en: 'Excuse yourself and ask where the station is — or whether there is a supermarket around here.', he: 'בקשו סליחה ושאלו איפה תחנת הרכבת — או אם יש כאן סופרמרקט.' },
        accept: [
          'de09:entschuldigung_wo_ist_der_bahnhof',
          { t: 'Entschuldigung, wo ist der Bahnhof, bitte?', alt: ['Wo ist der Bahnhof, bitte?', 'Wo ist der Bahnhof?', 'Entschuldigung, der Bahnhof?', 'Der Bahnhof, bitte?', 'Entschuldigung, wie komme ich zum Bahnhof?', 'Wie komme ich zum Bahnhof?', 'Entschuldigung, wissen Sie, wo der Bahnhof ist?', 'Entschuldigung, wo ist hier der Bahnhof?', 'Hallo, wo ist der Bahnhof?', 'Entschuldigen Sie, wo ist der Bahnhof?', 'Entschuldigen Sie, wo ist hier der Bahnhof?', 'Wo ist hier der Bahnhof?', 'Hallo, wo ist hier der Bahnhof?'] },
          'de21:gibt_es_hier_einen_supermarkt',
          { t: 'Entschuldigung, gibt es hier einen Supermarkt?', alt: ['Gibt es hier einen Supermarkt?', 'Entschuldigung, wo ist hier ein Supermarkt?', 'Wo ist ein Supermarkt?', 'Entschuldigung, gibt es hier in der Nähe einen Supermarkt?', 'Ein Supermarkt, bitte?', 'Entschuldigung, wo ist der Supermarkt?', 'Entschuldigen Sie, gibt es hier einen Supermarkt?', 'Entschuldigung, wo ist ein Supermarkt?'] },
        ],
        // a supermarket: close by, then the same question
        next: { 2: 3, 3: 3 },
        model: 'Entschuldigung, wo ist der Bahnhof?',
      },
      {
        // fast, with words the learner has not met (Kirche, vorbei)
        app: ['Zum Bahnhof? Gehen Sie hier immer geradeaus bis zur Ampel, dann die zweite Straße links, an der Kirche vorbei.', 'Ach, der Bahnhof! Also, Sie gehen geradeaus bis zur Ampel, und dann nehmen Sie die zweite Straße links, bei der Kirche.'],
        task: { en: 'That was too fast for you. Ask them to say it again, more slowly.', he: 'זה היה מהר מדי בשבילכם. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Langsamer, bitte.', alt: ['Entschuldigung, langsamer, bitte.', 'Noch einmal, bitte. Langsamer, bitte.', 'Wie bitte? Noch einmal, bitte.', 'Entschuldigung, ich verstehe nicht. Langsamer, bitte.', 'Können Sie das bitte wiederholen?', 'Können Sie das noch einmal sagen?', 'Entschuldigung, können Sie bitte langsamer sprechen?', 'Entschuldigung, noch einmal, bitte.'] },
        ],
        model: 'Können Sie bitte langsamer sprechen?',
      },
      {
        app: ['Geradeaus bis zur Ampel. Dann die zweite Straße links.', 'Geradeaus bis zur Ampel … und dann die zweite links.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          // (only the second street left: "… und dann links?" is a wrong check, and "Genau." must not confirm it)
          { t: 'Geradeaus bis zur Ampel und dann die zweite Straße links?', alt: ['Geradeaus bis zur Ampel, dann die zweite links?', 'Bis zur Ampel und dann die zweite Straße links?', 'Geradeaus und dann die zweite Straße links?', 'Also geradeaus bis zur Ampel und dann die zweite Straße links.', 'Okay, geradeaus bis zur Ampel und dann die zweite links.', 'Die zweite Straße links?', 'Geradeaus bis zur Ampel, dann die zweite Straße links?', 'Geradeaus bis zur Ampel und dann die zweite links?', 'Also, geradeaus bis zur Ampel und dann die zweite links?', 'Also, geradeaus bis zur Ampel und dann die zweite Straße links?', 'Bis zur Ampel und dann die zweite links?', 'Geradeaus, dann die zweite Straße links?',
            'Die zweite links?', 'Bis zur Ampel, dann die zweite Straße links?', 'Bis zur Ampel, dann die zweite links?', 'Also bis zur Ampel und dann die zweite Straße links?',
            'Also bis zur Ampel und dann die zweite links?', 'Also die zweite Straße links?', 'Also die zweite links?'] },
        ],
        next: { 0: 4 },
        model: 'Geradeaus bis zur Ampel und dann die zweite Straße links?',
      },
      {
        app: ['Ein Supermarkt? Ja, gehen Sie hier geradeaus und dann rechts.', 'Ja, gehen Sie geradeaus, und dann ist er rechts.'],
        task: { en: 'Say the directions back, to check.', he: 'חזרו על ההוראות, כדי לוודא.' },
        accept: [
          'de09:geradeaus_und_dann_rechts',
          { t: 'Geradeaus und dann rechts?', alt: ['Geradeaus, dann rechts?', 'Also geradeaus und dann rechts.', 'Okay, geradeaus und dann rechts.', 'Rechts?', 'Dann rechts?', 'Geradeaus und rechts?'] },
        ],
        model: 'Geradeaus und dann rechts?',
      },
      {
        app: ['Genau.', 'Ja, genau so.'],
        task: { en: 'Ask whether it is far.', he: 'שאלו אם זה רחוק.' },
        accept: [
          { t: 'Ist es weit?', alt: ['Ist das weit?', 'Und ist es weit?', 'Ist es weit von hier?', 'Okay. Ist es weit?', 'Danke. Ist es weit?', 'Ist es nicht weit?', 'Ist das weit von hier?', 'Ist der Bahnhof weit?', 'Ist der Supermarkt weit?', 'Ist der Bahnhof weit von hier?', 'Wie weit ist es?', 'Wie weit ist das?', 'Und wie weit ist es?', 'Wie weit ist es von hier?'] },
        ],
        model: 'Ist es weit?',
      },
      {
        // (no "Nein" in front: it answers "Wie weit ist es?" too)
        app: ['Es ist nicht weit. Fünf Minuten zu Fuß.', 'Nicht weit. Zehn Minuten, vielleicht.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Super, vielen Dank! Tschüss!', alt: ['Vielen Dank! Tschüss!', 'Danke schön. Tschüss!', 'Danke, tschüss!', 'Super, danke!', 'Alles klar, vielen Dank!', 'Danke, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Super, vielen Dank!', 'Alles klar, danke!',
            'Danke schön, auf Wiedersehen!', 'Vielen Dank! Auf Wiedersehen!'] },
          'de01:vielen_dank',
          'de01:danke',
          'de01:tschuess',
          'de16:auf_wiedersehen',
        ],
        // (the model without "Super": de15 comes after this scene opens on the travel track)
        model: 'Vielen Dank! Tschüss!',
      },
    ],
  },
  {
    id: 'de-arzt',
    unlock: ['de16', 'de30'],
    title: { en: 'At the doctor’s', he: 'אצל הרופאה' },
    role: { en: 'You are ill in Berlin and see a doctor. She speaks formally (Sie).', he: 'חליתם בברלין והלכתם לרופאה. היא מדברת בלשון רשמית (Sie).' },
    turns: [
      {
        app: ['Guten Tag! Was fehlt Ihnen denn?', 'Guten Tag, setzen Sie sich. Was fehlt Ihnen?'],
        task: { en: 'Say what is wrong: a sore throat and a temperature — or a headache, or your back.', he: 'אמרו מה יש לכם: כאב גרון וחום — או כאב ראש, או כאב גב.' },
        accept: [
          'de30:ich_habe_halsschmerzen_und_fieber',
          { t: 'Ich fühle mich nicht gut. Ich habe Halsschmerzen und Fieber.', alt: ['Ich habe Fieber.', 'Ich habe Fieber und Halsschmerzen.', 'Ich bin krank. Ich habe Fieber.', 'Mir geht es nicht gut. Ich habe Fieber.', 'Ich habe Halsschmerzen und Fieber, und ich bin sehr müde.', 'Ich habe Kopfschmerzen und Fieber.', 'Ich habe Fieber und Kopfschmerzen.', 'Mir tut der Kopf weh, und ich habe Fieber.', 'Mir tut der Hals weh, und ich habe Fieber.', 'Ich habe Halsschmerzen, und ich habe Fieber.', 'Guten Tag. Ich habe Halsschmerzen und Fieber.', 'Mir geht es nicht gut. Ich habe Halsschmerzen und Fieber.', 'Ich bin krank. Ich habe Halsschmerzen und Fieber.', 'Ich fühle mich nicht gut. Ich habe Fieber.',
            'Ich habe Fieber, und mir tut der Kopf weh.', 'Ich habe Fieber, und mir tut der Hals weh.', 'Ich habe Fieber, und ich habe Halsschmerzen.',
            // (the since said already: "Seit wann?" comes all the same, after the temperature)
            'Ich habe seit gestern Fieber.', 'Ich habe seit gestern Halsschmerzen und Fieber.'] },
          'de30:ich_habe_kopfschmerzen',
          'de30:mir_tut_der_ruecken_weh',
          'de30:ich_fuehle_mich_nicht_gut',
          { t: 'Ich fühle mich nicht gut. Ich habe Kopfschmerzen.', alt: ['Ich fühle mich nicht gut. Mir tut der Rücken weh.', 'Ich habe Halsschmerzen.', 'Ich fühle mich nicht gut. Ich habe Halsschmerzen.', 'Ich habe Kopfschmerzen und Rückenschmerzen.', 'Mir tut der Kopf weh.', 'Ich bin krank. Ich habe Kopfschmerzen.', 'Mir tun die Füße weh.', 'Ich habe Bauchschmerzen.', 'Mir tut der Hals weh.', 'Ich bin krank.', 'Guten Tag. Ich habe Kopfschmerzen.', 'Guten Tag. Ich habe Halsschmerzen.', 'Guten Tag. Mir tut der Rücken weh.',
            'Ich habe Kopfschmerzen und Halsschmerzen.', 'Ich habe Halsschmerzen und Kopfschmerzen.', 'Mir tut der Bauch weh.', 'Ich habe Kopfschmerzen, und mir tut der Rücken weh.',
            'Mir tut der Rücken weh, und ich habe Kopfschmerzen.', 'Mir tut der Kopf weh, und mir tut der Hals weh.'] },
          { t: 'Ich habe seit gestern Kopfschmerzen.', alt: ['Ich habe seit gestern Halsschmerzen.', 'Mir tut seit gestern der Rücken weh.', 'Mir tut seit gestern der Kopf weh.', 'Seit gestern tut mir der Rücken weh.', 'Ich habe seit gestern Bauchschmerzen.', 'Ich bin seit gestern krank. Ich habe Kopfschmerzen.', 'Ich fühle mich seit gestern nicht gut.', 'Ich bin seit gestern krank.'] },
        ],
        // no temperature: no thermometer question; the since said already: not asked for
        next: { 2: 2, 3: 2, 4: 2, 5: 2, 6: 3 },
        model: 'Ich habe Halsschmerzen und Fieber.',
      },
      {
        app: ['Fieber? Wie viel Grad haben Sie?', 'Haben Sie gemessen? Wie viel Grad?'],
        // (the model without "Grad": de25 comes after this scene opens on the travel track)
        task: { en: 'Say how high your temperature is (38 degrees, say).', he: 'אמרו כמה חום יש לכם (נגיד 38 מעלות).' },
        accept: [
          { slot: 'number', t: 'Achtunddreißig Grad.', alt: ['Ich habe achtunddreißig Grad.', 'Achtunddreißig.', 'Achtunddreißig fünf.', 'Achtunddreißig Komma fünf.', 'Ich habe achtunddreißig Grad Fieber.', 'Fast neununddreißig.', 'Ich weiß nicht.', 'Keine Ahnung.', 'Ich weiß es nicht.'] },
        ],
        model: 'Achtunddreißig.',
      },
      {
        app: ['Seit wann haben Sie das?', 'Hm. Und seit wann haben Sie das schon?'],
        task: { en: 'Say since when: for three days — or since yesterday.', he: 'אמרו ממתי: כבר שלושה ימים — או מאתמול.' },
        accept: [
          'de30:seit_drei_tagen',
          { slot: 'number', t: 'Seit zwei Tagen.', alt: ['Schon seit zwei Tagen.', 'Seit vier Tagen.', 'Seit einem Tag.', 'Seit einer Woche.', 'Ich habe das seit drei Tagen.'] },
          'de30:ich_bin_seit_gestern_krank',
          { t: 'Seit gestern.', alt: ['Schon seit gestern.', 'Seit gestern Abend.', 'Seit gestern Morgen.', 'Seit heute Morgen.', 'Seit heute.', 'Ich habe das seit gestern.', 'Seit Montag.', 'Seit Dienstag.', 'Seit Mittwoch.', 'Seit Donnerstag.', 'Seit Freitag.', 'Seit Samstag.', 'Seit Sonntag.'] },
        ],
        model: 'Seit drei Tagen.',
      },
      {
        // fast, with words the learner has not met (Rezept, täglich)
        app: ['Gut. Ich schreibe Ihnen ein Rezept. Nehmen Sie die Tabletten dreimal täglich, nach dem Essen, und trinken Sie viel Tee.', 'Also, Sie bekommen ein Rezept: die Tabletten dreimal am Tag nach dem Essen. Und viel trinken, ja?'],
        task: { en: 'That was fast, with a word you did not know. Ask her to say it again, slowly — or ask what the word means.', he: 'זה היה מהר, ועם מילה שלא הכרתם. בקשו שתגיד את זה שוב, לאט — או שאלו מה פירוש המילה.' },
        repair: true,
        accept: [
          { t: 'Können Sie das bitte wiederholen?', alt: ['Entschuldigung, noch einmal, bitte.', 'Wie bitte? Langsamer, bitte.', 'Entschuldigung, ich verstehe nicht.', 'Noch einmal, bitte. Langsamer, bitte.', 'Wie bitte? Noch einmal, bitte.', 'Entschuldigung, können Sie das bitte wiederholen?', 'Entschuldigung, können Sie bitte langsamer sprechen?'] },
          'de07:was_bedeutet_das',
          { t: 'Was bedeutet Rezept?', alt: ['Entschuldigung, was bedeutet Rezept?', 'Was ist ein Rezept?', 'Rezept? Was bedeutet das?', 'Entschuldigung, was bedeutet das?', 'Was heißt Rezept?', 'Wie bitte? Was bedeutet das?'] },
        ],
        model: 'Können Sie bitte langsamer sprechen?',
      },
      {
        // (answers "Was bedeutet Rezept?" as well as a request to say it again)
        app: ['Das Rezept ist für die Tabletten. Also: dreimal am Tag, nach dem Essen.', 'Das Rezept ist für die Tabletten: dreimal am Tag eine Tablette, nach dem Essen.'],
        task: { en: 'Ask whether you have to stay in bed — or whether you can work tomorrow.', he: 'שאלו אם אתם צריכים להישאר במיטה — או אם אתם יכולים לעבוד מחר.' },
        accept: [
          { t: 'Muss ich im Bett bleiben?', alt: ['Muss ich auch im Bett bleiben?', 'Und muss ich im Bett bleiben?', 'Danke. Muss ich im Bett bleiben?', 'Muss ich zu Hause bleiben?', 'Muss ich jetzt im Bett bleiben?', 'Okay. Muss ich im Bett bleiben?', 'Muss ich im Bett bleiben, oder kann ich morgen arbeiten?'] },
          { t: 'Kann ich morgen arbeiten?', alt: ['Kann ich arbeiten?', 'Darf ich morgen arbeiten?', 'Und kann ich morgen arbeiten?', 'Ich muss morgen arbeiten. Geht das?', 'Kann ich morgen zur Arbeit gehen?', 'Kann ich morgen zur Arbeit fahren?'] },
        ],
        model: 'Muss ich im Bett bleiben?',
      },
      {
        app: ['Bleiben Sie bitte bis Freitag zu Hause. Gute Besserung!', 'Zwei, drei Tage bleiben Sie bitte im Bett. Gute Besserung!'],
        task: { en: 'Thank the doctor and say goodbye.', he: 'הודו לרופאה ואמרו להתראות.' },
        accept: [
          { t: 'Vielen Dank! Auf Wiedersehen!', alt: ['Danke schön! Auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Danke, auf Wiedersehen!', 'Danke! Auf Wiedersehen!', 'Danke schön, auf Wiedersehen!',
            'Vielen Dank, Frau Doktor. Auf Wiedersehen!', 'Vielen Dank für Ihre Hilfe! Auf Wiedersehen!', 'Danke schön! Tschüss!', 'Vielen Dank! Tschüss!', 'Danke, Frau Doktor. Tschüss!',
            'Vielen Dank für Ihre Hilfe!', 'Okay, vielen Dank.', 'Danke, tschüss!', 'Vielen Dank, Frau Doktor!'] },
          'de16:auf_wiedersehen',
          'de01:vielen_dank',
          'de01:danke',
          'de01:tschuess',
        ],
        model: 'Vielen Dank! Auf Wiedersehen!',
      },
    ],
  },
  {
    id: 'de-termin',
    unlock: ['de19', 'de31'],
    title: { en: 'Booking a haircut by phone', he: 'לקבוע תור במספרה בטלפון' },
    role: { en: 'You phone a hairdresser in Cologne to book an appointment. They speak formally (Sie).', he: 'אתם מתקשרים למספרה בקלן כדי לקבוע תור. מדברים איתכם בלשון רשמית (Sie).' },
    turns: [
      {
        app: ['Friseursalon Schmidt, guten Tag!', 'Salon Schmidt, guten Tag! Was kann ich für Sie tun?'],
        task: { en: 'Greet them and say you would like an appointment.', he: 'ברכו לשלום ואמרו שאתם רוצים לקבוע תור.' },
        accept: [
          'de31:ich_haette_gern_einen_termin',
          { t: 'Guten Tag, ich hätte gern einen Termin.', alt: ['Hallo, ich hätte gern einen Termin.', 'Guten Tag, ich möchte einen Termin.', 'Guten Tag, ich möchte einen Termin machen.', 'Guten Tag, ich würde gern einen Termin machen.', 'Guten Tag, hier ist Dani. Ich hätte gern einen Termin.', 'Hallo, hier ist Dani. Ich möchte einen Termin.', 'Ich brauche einen Termin.', 'Guten Tag, haben Sie diese Woche einen Termin frei?', 'Guten Tag, ich möchte gern einen Termin.', 'Guten Tag, ich möchte einen Termin vereinbaren.', 'Hallo, ich möchte einen Termin machen.', 'Guten Tag, ich brauche einen Termin.', 'Guten Tag, mein Name ist Dani. Ich hätte gern einen Termin.'] },
        ],
        model: 'Guten Tag, ich hätte gern einen Termin.',
      },
      {
        app: ['Gern. Wann passt es Ihnen?', 'Gerne. Wann hätten Sie denn Zeit?'],
        task: { en: 'Suggest a day — Tuesday, say. (They are open Monday to Saturday.)', he: 'הציעו יום — נגיד יום שלישי. (המספרה פתוחה משני עד שבת.)' },
        accept: [
          'de31:waere_dienstag_moeglich',
          { t: 'Am Dienstag, wenn das geht.', alt: WEEKDAYS.flatMap(proposeDay).filter((s) => s !== 'Am Dienstag, wenn das geht.') },
          'de31:haetten_sie_am_mittwoch_zeit',
          'de19:am_montag_um_acht',
          'de19:haben_sie_am_montag_um_zehn_zeit',
          'de19:am_freitag_oder_am_samstag',
          { slot: 'time', t: 'Am Dienstag um zehn?', alt: proposeDayTime.filter((s) => s !== 'Am Dienstag um zehn?') },
          { t: 'Morgen, wenn das geht.', alt: ['Morgen?', 'Morgen.', 'Geht es morgen?', 'Geht morgen?', 'Haben Sie morgen Zeit?', 'Hätten Sie morgen Zeit?', 'Wäre morgen möglich?', 'Haben Sie morgen einen Termin frei?'] },
        ],
        model: 'Wäre Dienstag möglich?',
      },
      {
        app: ['Moment … da hätte ich um zehn Uhr etwas frei. Würde Ihnen das passen?', 'Moment, bitte … ja, um zehn Uhr geht es. Passt Ihnen das?'],
        task: { en: 'Say yes, that suits you — or say you cannot at ten, and suggest a later time.', he: 'אמרו שכן, זה מתאים לכם — או אמרו שבעשר אתם לא יכולים, והציעו שעה מאוחרת יותר.' },
        accept: [
          'de19:ja_das_geht',
          'de31:das_waere_super',
          { t: 'Ja, das passt gut.', alt: ['Ja, zehn Uhr passt.', 'Ja, um zehn passt mir gut.', 'Ja, das passt mir gut.', 'Ja, super.', 'Ja, perfekt.', 'Zehn Uhr ist super.', 'Ja, gerne.', 'Ja, das passt mir.', 'Ja, um zehn passt.', 'Das passt gut.', 'Ja, zehn Uhr geht.', 'Ja, das ist gut.',
            'Ja, um zehn passt es.', 'Ja, um zehn Uhr passt es.', 'Ja, um zehn Uhr passt es mir.', 'Ja, zehn Uhr ist gut.', 'Ja, um zehn ist gut.', 'Ja, um zehn Uhr ist gut.', 'Zehn Uhr passt gut.', 'Ja, zehn Uhr passt gut.'] },
          { slot: 'time', t: 'Um zehn kann ich leider nicht. Geht es um vier?', alt: [...laterTime, 'Um zehn geht es leider nicht, aber um vier.', 'Um zehn kann ich leider nicht, aber um vier.'].filter((x) => x !== 'Um zehn kann ich leider nicht. Geht es um vier?') },
        ],
        // yes: on to the name; another time: they look again first
        next: { 0: 4, 1: 4, 2: 4 },
        model: 'Ja, das passt gut.',
      },
      {
        app: ['Moment … ja, das geht auch.', 'Einen Moment … ja, das geht.'],
        task: { en: 'Say that would be great.', he: 'אמרו שזה יהיה מצוין.' },
        accept: [
          'de31:das_waere_super',
          { t: 'Super, danke!', alt: ['Das ist super, danke.', 'Super!', 'Perfekt, danke!', 'Prima, danke!', 'Toll, vielen Dank!', 'Sehr gut, danke.', 'Prima!', 'Sehr gut!', 'Das ist super!', 'Super, vielen Dank!', 'Danke, super!', 'Gut, danke.', 'Perfekt!', 'Toll!', 'Toll, danke!', 'Perfekt, vielen Dank!'] },
        ],
        model: 'Das wäre super!',
      },
      {
        app: ['Gut. Wie ist Ihr Name, bitte?', 'Prima. Und Ihr Name, bitte?'],
        task: { en: 'Give your name.', he: 'אמרו את השם שלכם.' },
        accept: [
          { slot: 'name', t: 'Mein Name ist Dani.', alt: ['Ich heiße Dani.', 'Ich bin Dani.', 'Dani.', 'Auf den Namen Dani, bitte.', 'Der Name ist Dani.'] },
        ],
        model: 'Mein Name ist Dani.',
      },
      {
        // fast, with words the learner has not met (absagen, spätestens, vorher)
        app: ['Alles klar, Sie stehen drin. Und bitte: Wenn Sie nicht kommen können, sagen Sie spätestens einen Tag vorher ab, ja?', 'Wunderbar, ist eingetragen. Ach, und wenn Sie doch nicht können, rufen Sie bitte spätestens einen Tag vorher an.'],
        task: { en: 'You did not catch that. Ask them to repeat it.', he: 'לא קלטתם את זה. בקשו שיחזרו על זה.' },
        repair: true,
        accept: [
          'de31:wuerden_sie_das_bitte_wiederholen',
          { t: 'Entschuldigung, das habe ich nicht verstanden.', alt: ['Wie bitte? Noch einmal, bitte.', 'Entschuldigung, können Sie das bitte wiederholen?', 'Könnten Sie das bitte wiederholen?', 'Könnten Sie bitte langsamer sprechen?', 'Wie bitte? Langsamer, bitte.', 'Können Sie das bitte wiederholen?', 'Entschuldigung, wie bitte?', 'Entschuldigung, noch einmal, bitte.', 'Entschuldigung, würden Sie das bitte wiederholen?'] },
        ],
        model: 'Würden Sie das bitte wiederholen?',
      },
      {
        app: ['Wenn Sie nicht kommen können, rufen Sie bitte einen Tag vorher an.', 'Wenn Sie nicht können, rufen Sie bitte vorher an.'],
        task: { en: 'Say of course, no problem — thank them and say goodbye.', he: 'אמרו שכמובן, אין בעיה — הודו ואמרו להתראות.' },
        accept: [
          { t: 'Ja, kein Problem. Vielen Dank! Auf Wiederhören!', alt: [...bye(['Ja, kein Problem.', 'Kein Problem.', 'Okay, kein Problem.', 'Alles klar.', 'Ja, natürlich.', 'Natürlich.', 'Ja, klar.', 'Klar.',
            'Klar, kein Problem.', 'Okay.', 'Ja, das mache ich.', 'Natürlich, kein Problem.']).filter((x) => x !== 'Ja, kein Problem. Vielen Dank! Auf Wiederhören!')] },
          'de14:kein_problem',
          'de14:alles_klar',
          // (the thanks and the goodbye alone: on the phone they say "understood" as well)
          { t: 'Vielen Dank! Auf Wiederhören!', alt: ['Danke! Auf Wiederhören!', 'Danke schön! Auf Wiederhören!', 'Danke schön, auf Wiederhören!', 'Vielen Dank, auf Wiederhören!',
            'Danke, auf Wiederhören!', 'Danke! Auf Wiedersehen!', 'Danke schön, auf Wiedersehen!', 'Vielen Dank, auf Wiedersehen!', 'Danke, auf Wiedersehen!',
            'Danke, tschüss!', 'Danke schön, tschüss!', 'Vielen Dank, tschüss!', 'Danke! Tschüss!', 'Danke schön! Tschüss!', 'Vielen Dank! Tschüss!'] },
          'de31:auf_wiederhoeren',
          'de16:auf_wiedersehen',
          'de01:tschuess',
        ],
        model: 'Ja, kein Problem. Vielen Dank! Auf Wiederhören!',
      },
    ],
  },
  {
    id: 'de-wohnung',
    unlock: ['de16', 'de24'],
    title: { en: 'Viewing a flat', he: 'לראות דירה' },
    role: { en: 'You are viewing a flat to rent in Frankfurt. The landlord speaks formally (Sie).', he: 'אתם באים לראות דירה להשכרה בפרנקפורט. בעל הדירה מדבר בלשון רשמית (Sie).' },
    turns: [
      {
        app: ['Guten Tag! Sie kommen wegen der Wohnung? Kommen Sie rein!', 'Hallo! Sie sind wegen der Wohnung hier, oder? Kommen Sie doch rein!'],
        task: { en: 'Say hello, and ask how many rooms the flat has.', he: 'אמרו שלום, ושאלו כמה חדרים יש בדירה.' },
        accept: [
          'de24:wie_viele_zimmer_hat_die_wohnung',
          { t: 'Guten Tag! Wie viele Zimmer hat die Wohnung?', alt: ['Hallo! Wie viele Zimmer hat die Wohnung?', 'Ja, guten Tag! Wie viele Zimmer hat die Wohnung?', 'Danke! Wie viele Zimmer hat die Wohnung?', 'Guten Tag. Wie viele Zimmer sind das?', 'Hallo, ich bin Dani. Wie viele Zimmer hat die Wohnung?', 'Wie viele Zimmer gibt es?', 'Guten Tag! Wie viele Zimmer hat sie?', 'Guten Tag. Wie viele Zimmer gibt es?', 'Hallo, wie viele Zimmer gibt es?', 'Guten Tag, ich bin Dani. Wie viele Zimmer hat die Wohnung?'] },
        ],
        model: 'Guten Tag! Wie viele Zimmer hat die Wohnung?',
      },
      {
        app: ['Zwei Zimmer, eine Küche und ein Bad. Und schauen Sie mal: Die Küche ist sehr hell.', 'Drei Zimmer, Küche und Bad. Schauen Sie, die Zimmer sind schön groß.'],
        task: { en: 'Ask whether the flat has a balcony.', he: 'שאלו אם יש בדירה מרפסת.' },
        accept: [
          'de24:hat_die_wohnung_einen_balkon',
          { t: 'Schön! Hat die Wohnung einen Balkon?', alt: [...lead(['Hat die Wohnung einen Balkon?', 'Hat die Wohnung auch einen Balkon?', 'Gibt es einen Balkon?', 'Gibt es auch einen Balkon?', 'Gibt es hier einen Balkon?', 'Hat sie einen Balkon?']),
            'Und einen Balkon?', 'Schön. Und einen Balkon?'].filter((x) => x !== 'Schön! Hat die Wohnung einen Balkon?') },
        ],
        model: 'Hat die Wohnung einen Balkon?',
      },
      {
        app: ['Ja, einen kleinen Balkon, hier hinten.', 'Ja, hier, schauen Sie: der Balkon.'],
        task: { en: 'Ask how much the rent is.', he: 'שאלו כמה שכר הדירה.' },
        accept: [
          'de24:wie_hoch_ist_die_miete',
          { t: 'Schön. Wie hoch ist die Miete?', alt: [...lead(['Wie hoch ist die Miete?', 'Was kostet die Miete?', 'Wie viel kostet die Miete?', 'Was kostet die Wohnung?', 'Wie viel kostet die Wohnung?']),
            'Und die Miete?', 'Schön. Und die Miete?'].filter((x) => x !== 'Schön. Wie hoch ist die Miete?') },
        ],
        model: 'Wie hoch ist die Miete?',
      },
      {
        // fast, with words the learner has not met (kalt, Nebenkosten, ungefähr)
        app: ['Die Miete ist achthundertfünfzig kalt, plus Nebenkosten, also ungefähr tausend Euro warm.', 'Neunhundertfünfzig warm, mit Heizung und Wasser, und drei Monatsmieten Kaution.'],
        task: { en: 'You did not get the number. Ask them to say it again.', he: 'לא קלטתם את המספר. בקשו שיגיד אותו שוב.' },
        repair: true,
        accept: [
          { t: 'Entschuldigung, wie viel?', alt: ['Wie bitte? Wie viel?', 'Wie viel, bitte?', 'Entschuldigung, wie hoch ist die Miete?', 'Wie bitte? Wie hoch ist die Miete?', 'Noch einmal, bitte. Wie viel?', 'Entschuldigung, noch einmal, bitte.', 'Wie bitte? Noch einmal, bitte.', 'Wie viel?', 'Entschuldigung, wie bitte?', 'Können Sie das bitte wiederholen?'] },
        ],
        model: 'Entschuldigung, wie viel?',
      },
      {
        app: ['Tausend Euro, mit allem.', 'Neunhundertfünfzig Euro, mit allem.'],
        task: { en: 'Say the rent is too high for you — or, if it is fine, ask from when the flat is free.', he: 'אמרו ששכר הדירה גבוה מדי בשבילכם — או, אם זה בסדר, שאלו ממתי הדירה פנויה.' },
        accept: [
          'de24:die_miete_ist_zu_hoch',
          { t: 'Das ist zu viel für mich.', alt: ['Hm, die Miete ist zu hoch.', 'Die Miete ist sehr hoch.', 'Das ist teuer.', 'Das ist zu teuer.', 'Das ist mir zu teuer.', 'Oh, das ist viel.', 'Puh, das ist zu viel.', 'Das ist zu hoch.', 'Das ist zu viel.', 'Die Miete ist zu hoch für mich.', 'Oh, die Miete ist zu hoch.', 'Das ist zu teuer für mich.'] },
          'de24:ab_wann_ist_die_wohnung_frei',
          { t: 'Gut. Ab wann ist die Wohnung frei?', alt: [...lead(FREE_FROM), ...lead(FREE_FROM, ['Das geht. ', 'Das ist okay. ', 'Das ist gut. ', 'Okay, das geht. '])].filter((x) => x !== 'Gut. Ab wann ist die Wohnung frei?') },
        ],
        // fine: straight to the date
        next: { 2: 6, 3: 6 },
        model: 'Die Miete ist zu hoch.',
      },
      {
        app: ['Zu hoch? Für Frankfurt ist das normal.', 'Na ja, das ist normal hier.'],
        task: { en: 'Ask from when the flat is free, anyway.', he: 'שאלו בכל זאת ממתי הדירה פנויה.' },
        accept: [
          'de24:ab_wann_ist_die_wohnung_frei',
          { t: 'Okay. Und ab wann ist die Wohnung frei?', alt: lead(FREE_FROM).filter((x) => x !== 'Okay. Und ab wann ist die Wohnung frei?') },
        ],
        model: 'Und ab wann ist die Wohnung frei?',
      },
      {
        app: ['Ab dem ersten Mai.', 'Ab sofort. Sie ist leer.'],
        task: { en: 'Thank them, and say you will call them tomorrow.', he: 'הודו, ואמרו שתתקשרו אליו מחר.' },
        accept: [
          'de28:ich_rufe_sie_morgen_an',
          { t: 'Danke! Ich rufe Sie morgen an.', alt: ['Gut, danke. Ich rufe Sie morgen an.', 'Super. Ich rufe Sie morgen an.', 'Okay, ich rufe Sie morgen an.', 'Vielen Dank. Ich rufe morgen an.', 'Danke. Ich rufe Sie morgen an. Auf Wiedersehen!', 'Gut, ich rufe Sie morgen an. Tschüss!', 'Danke schön. Morgen rufe ich Sie an.', 'Vielen Dank. Ich rufe Sie morgen an. Tschüss!', 'Danke. Ich rufe morgen an.', 'Okay, danke. Ich rufe Sie morgen an.', 'Super, danke. Ich rufe Sie morgen an.',
            'Vielen Dank. Ich rufe Sie morgen an. Auf Wiedersehen!', 'Danke schön. Ich rufe Sie morgen an. Auf Wiedersehen!', 'Danke! Ich rufe Sie morgen an. Auf Wiedersehen!'] },
        ],
        model: 'Danke! Ich rufe Sie morgen an.',
      },
    ],
  },
  {
    id: 'de-einladung',
    unlock: ['de34', 'de37', 'de39'],
    title: { en: 'Inviting a friend', he: 'להזמין חבר' },
    role: { en: 'You phone a friend in Berlin to make plans for the weekend. You say du to each other.', he: 'אתם מתקשרים לחבר בברלין כדי לתכנן משהו לסוף השבוע. אתם מדברים בגוף שני לא רשמי (du).' },
    turns: [
      {
        app: ['Hallo? Ach, du bist es! Na, was gibt’s?', 'Hallo! Schön, dass du anrufst. Was gibt’s?'],
        task: { en: 'Ask whether they fancy going to the cinema on Saturday — or just meeting up on Saturday.', he: 'שאלו אם בא לו ללכת לקולנוע בשבת — או סתם להיפגש בשבת.' },
        // (not "Hast du Lust, ins Kino zu gehen?" with no day: the friend answers "Am Samstag? …")
        accept: [
          { t: 'Hast du Lust, am Samstag ins Kino zu gehen?', alt: ['Hast du am Samstag Lust, ins Kino zu gehen?', 'Hallo! Hast du Lust, am Samstag ins Kino zu gehen?', 'Hast du am Samstag Zeit? Wollen wir ins Kino gehen?', 'Wollen wir am Samstag ins Kino gehen?', 'Hast du Lust auf Kino am Samstag?', 'Hättest du Lust, am Samstag ins Kino zu gehen?', 'Lass uns am Samstag ins Kino gehen!', 'Kommst du am Samstag mit ins Kino?', 'Hallo! Hast du am Samstag Lust, ins Kino zu gehen?', 'Hast du Lust, am Samstag mit mir ins Kino zu gehen?', 'Hättest du am Samstag Lust, ins Kino zu gehen?', 'Hast du am Samstag Lust auf Kino?', 'Wollen wir am Samstag ins Kino?',
            'Wollen wir am Samstag zusammen ins Kino gehen?', 'Hast du am Samstag Lust, mit mir ins Kino zu gehen?', 'Gehen wir am Samstag ins Kino?', 'Kommst du am Samstag mit ins Kino?'] },
          'de39:wollen_wir_uns_am_samstag_treffen',
          { t: 'Hast du am Samstag Zeit?', alt: ['Hallo! Hast du am Samstag Zeit?', 'Sag mal, hast du am Samstag Zeit?', 'Was machst du am Samstag?', 'Hast du Lust, dich am Samstag mit mir zu treffen?', 'Wollen wir uns Samstag treffen?', 'Hallo! Wollen wir uns am Samstag treffen?', 'Hast du Samstag Zeit?'] },
        ],
        model: 'Hast du Lust, am Samstag ins Kino zu gehen?',
      },
      {
        app: ['Am Samstag? Da kann ich leider nicht, da muss ich arbeiten.', 'Samstag geht leider nicht. Da bin ich bei meinen Eltern.'],
        task: { en: 'Say what a pity — and suggest Sunday instead.', he: 'אמרו שחבל — והציעו יום ראשון במקום.' },
        accept: [
          { t: 'Schade! Und am Sonntag?', alt: [...new Set([...SUNDAY, 'Schade. Und am Sonntag, hast du da Zeit?', 'Und am Sonntag, hast du da Zeit?'])].filter((x) => x !== 'Schade! Und am Sonntag?') },
        ],
        model: 'Schade! Hast du am Sonntag Zeit?',
      },
      {
        app: ['Sonntag geht! Gehen wir ins Kino?', 'Sonntag passt gut. Wollen wir ins Kino gehen?'],
        task: { en: 'Say good idea — or suggest going for a coffee instead.', he: 'אמרו שזה רעיון טוב — או הציעו ללכת לשתות קפה במקום.' },
        accept: [
          'de39:gute_idee',
          { t: 'Ja, gerne!', alt: ['Ja, gern!', 'Gerne!', 'Gern!', 'Ja, klar!', 'Klar!', 'Ja, super!', 'Super!', 'Okay!', 'Ja, okay!', 'Ja, Kino!', 'Klar, Kino!', 'Ja, Kino ist super.', 'Ja, gehen wir ins Kino!', 'Ja, lass uns ins Kino gehen!', 'Genau, Kino.', 'Ja, das ist eine gute Idee.', 'Ja, gerne. Kino.'] },
          'de39:lass_uns_einen_kaffee_trinken_gehen',
          { t: 'Lass uns lieber einen Kaffee trinken gehen!', alt: ['Lass uns lieber einen Kaffee trinken!', 'Wollen wir lieber einen Kaffee trinken gehen?', 'Wollen wir lieber einen Kaffee trinken?', 'Lieber einen Kaffee?', 'Hm, lieber einen Kaffee?', 'Nein, lieber einen Kaffee.', 'Ich trinke lieber einen Kaffee.', 'Ich trinke lieber Kaffee.', 'Lieber Kaffee.', 'Ich habe keine Lust auf Kino. Lass uns einen Kaffee trinken gehen!', 'Ich habe keine Lust auf Kino. Lass uns lieber einen Kaffee trinken!'] },
        ],
        // a coffee instead: the friend asks for a time and a place
        next: { 2: 4, 3: 4 },
        model: 'Gute Idee!',
      },
      {
        app: ['Gut! Der Film fängt um acht an. Wo treffen wir uns?', 'Super! Der Film ist um acht. Wo treffen wir uns?'],
        task: { en: 'Suggest where to meet: in front of the cinema.', he: 'הציעו איפה להיפגש: מול הקולנוע.' },
        accept: [
          { t: 'Vor dem Kino?', alt: ['Wir treffen uns vor dem Kino.', 'Treffen wir uns vor dem Kino?', 'Vor dem Kino, okay?', 'Wollen wir uns vor dem Kino treffen?', 'Um halb acht vor dem Kino?', 'Ich warte vor dem Kino.', 'Am Kino?', 'Vor dem Kino, um halb acht.', 'Vorm Kino?', 'Vorm Kino.'] },
          'de34:ich_warte_vor_dem_kino',
        ],
        next: { 0: 5, 1: 5 },
        model: 'Treffen wir uns vor dem Kino?',
      },
      {
        app: ['Kaffee? Gute Idee! Wann und wo?', 'Okay, lieber Kaffee. Wann und wo treffen wir uns?'],
        task: { en: 'Suggest a time and a place: at four, at the station, say.', he: 'הציעו שעה ומקום: נגיד בארבע, בתחנת הרכבת.' },
        accept: [
          { slot: 'time', t: 'Um vier am Bahnhof?', alt: ['Wir treffen uns um vier am Bahnhof.', 'Treffen wir uns um vier am Bahnhof?', 'Um vier vor dem Bahnhof?', 'Am Bahnhof, um vier?', 'Um vier vor dem Kino?', 'Um drei im Café am Bahnhof?', 'Um vier Uhr am Bahnhof, okay?', 'Um vier Uhr am Bahnhof.', 'Um vier im Café?',
            'Um halb vier am Bahnhof?', 'Um Viertel nach vier am Bahnhof?', 'Treffen wir uns um halb vier am Bahnhof?', 'Wir treffen uns um vier vor dem Kino.', 'Um halb vier vor dem Kino?',
            'Wollen wir uns um vier am Bahnhof treffen?', 'Wir können uns um vier am Bahnhof treffen.', 'Am Bahnhof, um halb vier?'] },
        ],
        model: 'Um vier am Bahnhof?',
      },
      {
        // fast, with words the learner has not met (vorher, Flughafen)
        app: ['Okay, aber vielleicht komme ich ein bisschen später, ich muss vorher noch meine Schwester vom Flughafen abholen.', 'Alles klar. Aber ich bin wahrscheinlich ein paar Minuten zu spät, mein Bus fährt erst um Viertel vor.'],
        task: { en: 'You did not catch that. Ask your friend to say it again.', he: 'לא קלטתם. בקשו מהחבר שיגיד את זה שוב.' },
        repair: true,
        accept: [
          'de12:kannst_du_das_noch_einmal_sagen',
          { t: 'Wie bitte? Noch einmal, bitte.', alt: ['Was? Noch einmal, bitte.', 'Sorry, das habe ich nicht verstanden.', 'Wie bitte? Langsamer, bitte.', 'Was hast du gesagt?', 'Kannst du das wiederholen?', 'Kannst du bitte langsamer sprechen?', 'Kannst du das bitte noch einmal sagen?', 'Sorry, was hast du gesagt?', 'Wie bitte? Was hast du gesagt?'] },
        ],
        model: 'Kannst du das noch einmal sagen?',
      },
      {
        app: ['Ich komme vielleicht ein bisschen später.', 'Ich komme vielleicht ein paar Minuten zu spät.'],
        task: { en: 'Say no problem — you are looking forward to it — and see you on Sunday.', he: 'אמרו שאין בעיה — אתם מחכים לזה — ונתראה ביום ראשון.' },
        accept: [
          { t: 'Kein Problem! Ich freue mich. Bis Sonntag!', alt: ['Kein Problem. Bis Sonntag!', 'Kein Problem, ich warte. Bis Sonntag!', 'Kein Problem! Ich freue mich.', 'Alles klar, kein Problem. Bis Sonntag!', 'Okay, kein Problem. Ich freue mich schon!', 'Kein Problem. Sag Bescheid, wenn du da bist!', 'Kein Problem. Ich freue mich auf Sonntag!', 'Kein Problem! Bis dann!', 'Kein Problem. Ich freue mich schon. Bis Sonntag!', 'Okay, kein Problem. Bis Sonntag!', 'Alles klar! Ich freue mich. Bis Sonntag!', 'Ich freue mich! Bis Sonntag!'] },
          'de14:kein_problem',
          'de19:bis_sonntag',
        ],
        model: 'Kein Problem! Ich freue mich. Bis Sonntag!',
      },
    ],
  },
];
