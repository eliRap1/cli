// Graded library: short texts heard (and read) for meaning, each opened once its words are known.
// Schema in data/FORMAT.md ("Library"). Filled by the content package for this language.
//
// Russian is a reading course: these are read, timed and re-read (js/reading.js, the #/reading screen).
// Level 1 (ruL001–ruL020): decodable texts of 20–60 words that use only the letters taught by their unit
// and the words taught so far (the validator checks both). ruL001–ruL006 are the seed; the content package
// writes the rest of levels 1–3 after them (ROADMAP C.7).
export default [
  {
    id: 'ruL001',
    after: 'ru03',
    level: 1,
    kind: 'dialogue',
    title: { en: "Who's there?", he: 'מי שם?' },
    lines: [
      { who: 'Дима', t: 'Мама, кто там?', st: 'Ма́ма, кто там?', en: "Mom, who's there?", he: 'אמא, מי שם?' },
      { who: 'Мама', t: 'Там папа.', st: 'Там па́па.', en: "It's Dad.", he: 'זה אבא.' },
      { who: 'Дима', t: 'Папа? Нет, там кот!', st: 'Па́па? Нет, там кот!', en: "Dad? No, it's the cat!", he: 'אבא? לא, זה החתול!' },
      { who: 'Мама', t: 'Кот? Мой кот?', st: 'Кот? Мой кот?', en: 'The cat? My cat?', he: 'החתול? החתול שלי?' },
      { who: 'Дима', t: 'Вот кот!', st: 'Вот кот!', en: "Here's the cat!", he: 'הנה החתול!' },
      { who: 'Мама', t: 'Так. Кот, вот дом.', st: 'Так. Кот, вот дом.', en: 'Right. Cat, here is home.', he: 'טוב. חתול, הנה הבית.' },
      { who: 'Дима', t: 'Мама, кот — мой!', st: 'Ма́ма, кот — мой!', en: "Mom, the cat's mine!", he: 'אמא, החתול הוא שלי!' },
    ],
    questions: [
      { q: { en: 'Who does Mom think is at the door?', he: 'מי אמא חושבת שעומד בדלת?' }, options: [{ en: 'Dad', he: 'אבא' }, { en: 'Dima', he: 'דימה' }, { en: 'Grandma', he: 'סבתא' }], answer: 0, lines: [1] },
      { q: { en: 'Who is really there?', he: 'מי באמת שם?' }, options: [{ en: 'Dad', he: 'אבא' }, { en: 'Mom', he: 'אמא' }, { en: 'the cat', he: 'החתול' }], answer: 2, lines: [2, 4] },
      { q: { en: 'Whose cat does Dima say it is?', he: 'של מי החתול, לפי דימה?' }, options: [{ en: 'his', he: 'שלו' }, { en: "Dad's", he: 'של אבא' }, { en: "Grandma's", he: 'של סבתא' }], answer: 0, lines: [6] },
    ],
  },
  {
    id: 'ruL002',
    after: 'ru05',
    level: 1,
    kind: 'dialogue',
    title: { en: 'Tea at Grandma’s', he: 'תה אצל סבתא' },
    lines: [
      { who: 'Бабушка', t: 'Миша, вот чай.', st: 'Ми́ша, вот чай.', en: "Misha, here's some tea.", he: 'מישה, הנה תה.' },
      { who: 'Миша', t: 'Чай? Бабушка, я люблю кофе!', st: 'Чай? Ба́бушка, я люблю́ ко́фе!', en: 'Tea? Grandma, I love coffee!', he: 'תה? סבתא, אני אוהב קפה!' },
      { who: 'Бабушка', t: 'Кофе — нет. Вот борщ, вот рыба.', st: 'Ко́фе — нет. Вот борщ, вот ры́ба.', en: "No coffee. Here's borscht, here's fish.", he: 'קפה — אין. הנה בורשט, הנה דג.' },
      { who: 'Миша', t: 'Борщ? Я люблю борщ!', st: 'Борщ? Я люблю́ борщ!', en: 'Borscht? I love borscht!', he: 'בורשט? אני אוהב בורשט!' },
      { who: 'Бабушка', t: 'Вот так, Миша.', st: 'Вот так, Ми́ша.', en: "That's more like it, Misha.", he: 'ככה, מישה.' },
    ],
    questions: [
      { q: { en: 'What does Misha say he loves at first?', he: 'מה מישה אומר בהתחלה שהוא אוהב?' }, options: [{ en: 'tea', he: 'תה' }, { en: 'coffee', he: 'קפה' }, { en: 'fish', he: 'דג' }], answer: 1, lines: [1] },
      { q: { en: 'What does Grandma have for him?', he: 'מה יש לסבתא בשבילו?' }, options: [{ en: 'coffee and sugar', he: 'קפה וסוכר' }, { en: 'borscht and fish', he: 'בורשט ודג' }, { en: 'juice and an apple', he: 'מיץ ותפוח' }], answer: 1, lines: [2] },
      { q: { en: 'What does Misha think of borscht?', he: 'מה מישה חושב על בורשט?' }, options: [{ en: 'He loves it.', he: 'הוא אוהב אותו.' }, { en: "He doesn't want it.", he: 'הוא לא רוצה אותו.' }, { en: "He's never had it.", he: 'הוא אף פעם לא אכל אותו.' }], answer: 0, lines: [3] },
    ],
  },
  {
    id: 'ruL003',
    after: 'ru06',
    level: 1,
    kind: 'monologue',
    title: { en: 'Evening', he: 'ערב' },
    lines: [
      { t: 'Вечер. Я иду домой.', st: 'Ве́чер. Я иду́ домо́й.', en: "It's evening. I'm going home.", he: 'ערב. אני הולך הביתה.' },
      { t: 'Вот подъезд, вот мой дом.', st: 'Вот подъе́зд, вот мой дом.', en: "Here's the entrance, here's my home.", he: 'הנה הכניסה, הנה הבית שלי.' },
      { t: 'Там бабушка, мама, папа, брат, кот.', st: 'Там ба́бушка, ма́ма, па́па, брат, кот.', en: "Grandma, Mom, Dad, my brother and the cat are there.", he: 'שם סבתא, אמא, אבא, אח שלי והחתול.' },
      { t: 'Мы пьём чай.', st: 'Мы пьём чай.', en: "We're drinking tea.", he: 'אנחנו שותים תה.' },
      { t: 'Брат съел яблоко.', st: 'Брат съел я́блоко.', en: 'My brother ate an apple.', he: 'אח שלי אכל תפוח.' },
      { t: 'Я люблю вечер.', st: 'Я люблю́ ве́чер.', en: 'I love the evening.', he: 'אני אוהב את הערב.' },
    ],
    questions: [
      { q: { en: 'Where is the speaker going?', he: 'לאן הדובר הולך?' }, options: [{ en: 'home', he: 'הביתה' }, { en: 'to school', he: 'לבית הספר' }, { en: 'to a shop', he: 'לחנות' }], answer: 0, lines: [0] },
      { q: { en: 'What do they drink?', he: 'מה הם שותים?' }, options: [{ en: 'coffee', he: 'קפה' }, { en: 'juice', he: 'מיץ' }, { en: 'tea', he: 'תה' }], answer: 2, lines: [3] },
      { q: { en: 'What did the brother eat?', he: 'מה האח אכל?' }, options: [{ en: 'an apple', he: 'תפוח' }, { en: 'fish', he: 'דג' }, { en: 'borscht', he: 'בורשט' }], answer: 0, lines: [4] },
    ],
  },
  {
    id: 'ruL004',
    after: 'ru06',
    level: 1,
    kind: 'dialogue',
    title: { en: 'Who ate the borscht?', he: 'מי אכל את הבורשט?' },
    lines: [
      { who: 'Мама', t: 'Кто съел борщ?', st: 'Кто съел борщ?', en: 'Who ate the borscht?', he: 'מי אכל את הבורשט?' },
      { who: 'Папа', t: 'Я? Нет!', st: 'Я? Нет!', en: 'Me? No!', he: 'אני? לא!' },
      { who: 'Коля', t: 'Нет, нет!', st: 'Нет, нет!', en: 'No, no!', he: 'לא, לא!' },
      { who: 'Бабушка', t: 'Кто? Мальчик?', st: 'Кто? Ма́льчик?', en: 'Who? The boy?', he: 'מי? הילד?' },
      { who: 'Миша', t: 'Мальчик? Нет! Кот!', st: 'Ма́льчик? Нет! Кот!', en: 'The boy? No! The cat!', he: 'הילד? לא! החתול!' },
      { who: 'Мама', t: 'Кот? Кот съел борщ?', st: 'Кот? Кот съел борщ?', en: 'The cat? The cat ate the borscht?', he: 'החתול? החתול אכל את הבורשט?' },
      { who: 'Миша', t: 'Так… Я съел борщ. Я люблю борщ!', st: 'Так… Я съел борщ. Я люблю́ борщ!', en: 'Well… I ate the borscht. I love borscht!', he: 'נו… אני אכלתי את הבורשט. אני אוהב בורשט!' },
    ],
    questions: [
      { q: { en: 'What is gone?', he: 'מה נעלם?' }, options: [{ en: 'the fish', he: 'הדג' }, { en: 'the borscht', he: 'הבורשט' }, { en: 'the tea', he: 'התה' }], answer: 1, lines: [0] },
      { q: { en: 'Who does Misha blame first?', he: 'את מי מישה מאשים קודם?' }, options: [{ en: 'the cat', he: 'את החתול' }, { en: 'Kolya', he: 'את קוליה' }, { en: 'Dad', he: 'את אבא' }], answer: 0, lines: [4] },
      { q: { en: 'Who really ate it?', he: 'מי באמת אכל אותו?' }, options: [{ en: 'Grandma', he: 'סבתא' }, { en: 'the cat', he: 'החתול' }, { en: 'Misha', he: 'מישה' }], answer: 2, lines: [6] },
    ],
  },
  {
    id: 'ruL005',
    after: 'ru07',
    level: 1,
    kind: 'dialogue',
    title: { en: 'At the shop', he: 'בחנות' },
    lines: [
      { who: 'Миша', t: 'Сколько стоит молоко?', st: 'Ско́лько сто́ит молоко́?', en: 'How much is the milk?', he: 'כמה עולה החלב?' },
      { who: 'Вера', t: 'Молоко? Сто.', st: 'Молоко́? Сто.', en: 'The milk? A hundred.', he: 'החלב? מאה.' },
      { who: 'Миша', t: 'Сколько стоит вода?', st: 'Ско́лько сто́ит вода́?', en: 'How much is the water?', he: 'כמה עולים המים?' },
      { who: 'Вера', t: 'Вода — сорок.', st: 'Вода́ — со́рок.', en: 'The water is forty.', he: 'המים — ארבעים.' },
      { who: 'Миша', t: 'Хорошо. Молоко, вода. Вот деньги.', st: 'Хорошо́. Молоко́, вода́. Вот де́ньги.', en: "OK. Milk, water. Here's the money.", he: 'טוב. חלב, מים. הנה הכסף.' },
      { who: 'Вера', t: 'Спасибо! До свидания!', st: 'Спаси́бо! До свида́ния!', en: 'Thank you! Goodbye!', he: 'תודה! להתראות!' },
      { who: 'Миша', t: 'Спасибо, до свидания!', st: 'Спаси́бо, до свида́ния!', en: 'Thanks, goodbye!', he: 'תודה, להתראות!' },
    ],
    questions: [
      { q: { en: 'How much is the milk?', he: 'כמה עולה החלב?' }, options: [{ en: 'forty', he: 'ארבעים' }, { en: 'a hundred', he: 'מאה' }, { en: 'five', he: 'חמש' }], answer: 1, lines: [1] },
      { q: { en: 'How much is the water?', he: 'כמה עולים המים?' }, options: [{ en: 'forty', he: 'ארבעים' }, { en: 'a hundred', he: 'מאה' }, { en: 'ten', he: 'עשר' }], answer: 0, lines: [3] },
      { q: { en: 'What does Misha buy?', he: 'מה מישה קונה?' }, options: [{ en: 'milk and water', he: 'חלב ומים' }, { en: 'milk and juice', he: 'חלב ומיץ' }, { en: 'water only', he: 'רק מים' }], answer: 0, lines: [4] },
    ],
  },
  {
    id: 'ruL006',
    after: 'ru08',
    level: 1,
    kind: 'message',
    title: { en: 'Messages from Anya', he: 'הודעות מאניה' },
    lines: [
      { who: 'Аня', t: 'Миша, доброе утро! Я буду дома около восьми.', st: 'Ми́ша, до́брое у́тро! Я бу́ду до́ма о́коло восьми́.', en: "Misha, good morning! I'll be home around eight.", he: 'מישה, בוקר טוב! אהיה בבית בסביבות שמונה.' },
      { who: 'Миша', t: 'Хорошо.', st: 'Хорошо́.', en: 'OK.', he: 'טוב.' },
      { who: 'Аня', t: 'Мама дома?', st: 'Ма́ма до́ма?', en: 'Is Mom home?', he: 'אמא בבית?' },
      { who: 'Миша', t: 'Нет. Я ей позвоню.', st: 'Нет. Я ей позвоню́.', en: "No. I'll call her.", he: 'לא. אני אתקשר אליה.' },
      { who: 'Миша', t: 'Мне холодно.', st: 'Мне хо́лодно.', en: "I'm cold.", he: 'קר לי.' },
      { who: 'Аня', t: 'Закрой окно!', st: 'Закро́й окно́!', en: 'Close the window!', he: 'תסגור את החלון!' },
      { who: 'Миша', t: 'Спасибо, Аня!', st: 'Спаси́бо, А́ня!', en: 'Thanks, Anya!', he: 'תודה, אניה!' },
    ],
    questions: [
      { q: { en: 'When will Anya be home?', he: 'מתי אניה תהיה בבית?' }, options: [{ en: 'around eight', he: 'בסביבות שמונה' }, { en: 'at ten', he: 'בעשר' }, { en: 'around four', he: 'בסביבות ארבע' }], answer: 0, lines: [0] },
      { q: { en: 'Who will call Mom?', he: 'מי יתקשר לאמא?' }, options: [{ en: 'Anya', he: 'אניה' }, { en: 'Misha', he: 'מישה' }, { en: 'Grandma', he: 'סבתא' }], answer: 1, lines: [3] },
      { q: { en: 'Why should Misha close the window?', he: 'למה מישה צריך לסגור את החלון?' }, options: [{ en: "He's cold.", he: 'קר לו.' }, { en: "He's hot.", he: 'חם לו.' }, { en: 'The cat is outside.', he: 'החתול בחוץ.' }], answer: 0, lines: [4, 5] },
    ],
  },
];
