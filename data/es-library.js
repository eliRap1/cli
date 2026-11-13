// Graded library: short texts heard (and read) for meaning, each opened once its words are known.
// Schema in data/FORMAT.md ("Library").
//
// How these are written:
// - Spain Spanish, everyday genres (a class chat, a voicemail, a bar's board, a station announcement, a flat
//   ad, a weather forecast, a note on the fridge), never the situation of another text, and not the
//   conversation of the unit they follow.
// - At least 95% of the running words are known at `after` (validator); every word that is not is in `gloss`.
//   Names count as known. A text grows with the course: about 40 words early on, up to 150 by es60.
// - Three gist questions where the text is long enough (checkpoints ask up to three); the early ones, which are
//   heard twice in their first round, have two, so that round stays short.
// - Texts at the tenth, twentieth… unit met (es10, es18, es28, es38, es49, es59) give the checkpoints
//   something not heard yet.
export default [
  {
    id: 'esL001',
    after: 'es02',
    level: 1,
    kind: 'message',
    title: { en: 'Hello, class!', he: 'שלום, כיתה!' },
    lines: [
      { who: 'Marta', t: '¡Hola! Me llamo Marta y soy de aquí. ¿Y tú? ¿Cómo te llamas?', en: 'Hi! My name is Marta and I\'m from here. And you? What\'s your name?', he: 'היי! קוראים לי מרתה ואני מכאן. ואת/ה? איך קוראים לך?' },
      { who: 'Tomer', t: 'Hola, Marta. Me llamo Tomer. Soy de Israel.', en: 'Hi, Marta. My name is Tomer. I\'m from Israel.', he: 'היי, מרתה. קוראים לי תומר. אני מישראל.' },
      { who: 'Ana', t: 'Hola, Tomer. Yo soy Ana. Mucho gusto.', en: 'Hi, Tomer. I\'m Ana. Nice to meet you.', he: 'היי, תומר. אני אנה. נעים מאוד.' },
      { who: 'Tomer', t: 'Mucho gusto, Ana. ¿De dónde eres?', en: 'Nice to meet you, Ana. Where are you from?', he: 'נעים מאוד, אנה. מאיפה את?' },
      { who: 'Ana', t: 'No soy de aquí. Soy de Israel, como tú.', en: 'I\'m not from here. I\'m from Israel, like you.', he: 'אני לא מכאן. אני מישראל, כמוך.' },
      { who: 'Luis', t: 'Hola. Soy Luis, amigo de Marta. ¿Hablas inglés, Tomer?', en: 'Hi. I\'m Luis, a friend of Marta\'s. Do you speak English, Tomer?', he: 'היי. אני לואיס, חבר של מרתה. אתה מדבר אנגלית, תומר?' },
    ],
    gloss: { como: { en: 'like (as)', he: 'כמו' } },
    questions: [
      { q: { en: 'Who in the group is from here?', he: 'מי בקבוצה הוא מכאן?' }, options: [{ en: 'Marta', he: 'מרתה' }, { en: 'Ana', he: 'אנה' }, { en: 'Tomer', he: 'תומר' }], answer: 0, lines: [0] },
      { q: { en: 'Where is Ana from?', he: 'מאיפה אנה?' }, options: [{ en: 'From here, like Marta', he: 'מכאן, כמו מרתה' }, { en: 'From Israel, like Tomer', he: 'מישראל, כמו תומר' }, { en: 'She doesn\'t say', he: 'היא לא אומרת' }], answer: 1, lines: [4] },
    ],
  },
  {
    id: 'esL002',
    after: 'es05',
    level: 1,
    kind: 'voicemail',
    title: { en: 'Lunch tomorrow?', he: 'ארוחת צהריים מחר?' },
    lines: [
      { who: 'Marta', t: 'Hola, Ana, soy Marta. ¿Dónde estás? ¿No estás en casa?', en: 'Hi, Ana, it\'s Marta. Where are you? Aren\'t you at home?', he: 'היי, אנה, זאת מרתה. איפה את? את לא בבית?' },
      { who: 'Marta', t: 'Tengo una pregunta: ¿tienes tiempo mañana?', en: 'I have a question: do you have time tomorrow?', he: 'יש לי שאלה: יש לך זמן מחר?' },
      { who: 'Marta', t: 'Luis tiene coche, y yo tengo hambre. ¿Quieres comer?', en: 'Luis has a car, and I\'m hungry. Do you want to eat?', he: 'ללואיס יש מכונית, ואני רעבה. רוצה לאכול?' },
      { who: 'Marta', t: 'No quiero comer en casa. ¿Y tú?', en: 'I don\'t want to eat at home. What about you?', he: 'אני לא רוצה לאכול בבית. ואת?' },
      { who: 'Marta', t: 'Y… no tengo mucho dinero.', en: 'And… I don\'t have much money.', he: 'ו… אין לי הרבה כסף.' },
      { who: 'Marta', t: 'Bueno, tengo que irme. ¡Hasta luego!', en: 'Well, I have to go. See you later!', he: 'טוב, אני חייבת ללכת. להתראות!' },
    ],
    gloss: { mañana: { en: 'tomorrow', he: 'מחר' } },
    questions: [
      { q: { en: 'What does Marta ask Ana?', he: 'מה מרתה שואלת את אנה?' }, options: [{ en: 'Whether she has time tomorrow', he: 'אם יש לה זמן מחר' }, { en: 'Whether she has a car', he: 'אם יש לה מכונית' }, { en: 'Where she is from', he: 'מאיפה היא' }], answer: 0, lines: [1] },
      { q: { en: 'Who has a car?', he: 'למי יש מכונית?' }, options: [{ en: 'Marta', he: 'למרתה' }, { en: 'Luis', he: 'ללואיס' }, { en: 'Ana', he: 'לאנה' }], answer: 1, lines: [2] },
      { q: { en: 'What is Marta short of?', he: 'ממה אין למרתה מספיק?' }, options: [{ en: 'Time', he: 'זמן' }, { en: 'Money', he: 'כסף' }, { en: 'Coffee', he: 'קפה' }], answer: 1, lines: [4] },
    ],
  },
  {
    id: 'esL003',
    after: 'es07',
    level: 1,
    kind: 'dialogue',
    title: { en: 'Small talk on the train', he: 'שיחת חולין ברכבת' },
    lines: [
      { who: 'Carmen', t: 'Perdón, ¿hablas español?', en: 'Excuse me, do you speak Spanish?', he: 'סליחה, אתה מדבר ספרדית?' },
      { who: 'Tomer', t: 'Un poco. No hablo español muy bien.', en: 'A little. I don\'t speak Spanish very well.', he: 'קצת. אני לא מדבר ספרדית טוב במיוחד.' },
      { who: 'Carmen', t: '¡Sí hablas bien! ¿De dónde eres?', en: 'You do speak well! Where are you from?', he: 'אתה כן מדבר טוב! מאיפה אתה?' },
      { who: 'Tomer', t: 'Soy de Israel. Estudio español aquí.', en: 'I\'m from Israel. I\'m studying Spanish here.', he: 'אני מישראל. אני לומד ספרדית כאן.' },
      { who: 'Carmen', t: '¡Qué bien! ¿Y a qué te dedicas?', en: 'Great! And what do you do?', he: 'יופי! ובמה אתה עוסק?' },
      { who: 'Tomer', t: 'Soy ingeniero. Trabajo mucho… ¡y estudio mucho!', en: 'I\'m an engineer. I work a lot… and I study a lot!', he: 'אני מהנדס. אני עובד הרבה… ולומד הרבה!' },
      { who: 'Carmen', t: 'Yo no hablo hebreo. ¿Cómo se dice «hola»?', en: 'I don\'t speak Hebrew. How do you say "hola"?', he: 'אני לא מדברת עברית. איך אומרים "hola"?' },
      { who: 'Tomer', t: 'En hebreo se dice «shalom», y es «hola» y también «adiós».', en: 'In Hebrew you say "shalom", and it means "hello" and also "goodbye".', he: 'בעברית אומרים "שלום", וזה גם "hola" וגם "adiós".' },
    ],
    gloss: { shalom: { en: 'shalom (Hebrew: hello, goodbye)', he: 'שלום' } },
    questions: [
      { q: { en: 'What does Tomer do?', he: 'במה תומר עוסק?' }, options: [{ en: 'He is an engineer', he: 'הוא מהנדס' }, { en: 'He teaches Spanish', he: 'הוא מלמד ספרדית' }, { en: 'He works on the train', he: 'הוא עובד ברכבת' }], answer: 0, lines: [5] },
      { q: { en: 'What does Carmen want to know at the end?', he: 'מה כרמן רוצה לדעת בסוף?' }, options: [{ en: 'How to say "hola" in Hebrew', he: 'איך אומרים "hola" בעברית' }, { en: 'Where Tomer lives', he: 'איפה תומר גר' }, { en: 'Whether Tomer speaks English', he: 'אם תומר מדבר אנגלית' }], answer: 0, lines: [6, 7] },
    ],
  },
  {
    id: 'esL004',
    after: 'es08',
    level: 1,
    kind: 'message',
    title: { en: 'Come to the beach!', he: 'בוא לחוף!' },
    lines: [
      { who: 'Ana', t: 'Tomer, ¿dónde estás? Estoy en la playa con Marta.', en: 'Tomer, where are you? I\'m at the beach with Marta.', he: 'תומר, איפה אתה? אני בחוף עם מרתה.' },
      { who: 'Tomer', t: 'Estoy en casa. ¿Está lejos?', en: 'I\'m at home. Is it far?', he: 'אני בבית. זה רחוק?' },
      { who: 'Ana', t: 'No, está cerca. Todo recto y luego a la derecha.', en: 'No, it\'s close. Straight ahead and then to the right.', he: 'לא, זה קרוב. ישר ואחר כך ימינה.' },
      { who: 'Ana', t: 'Estoy aquí, a la izquierda, con Marta y una cerveza.', en: 'I\'m here, on the left, with Marta and a beer.', he: 'אני כאן, משמאל, עם מרתה ובירה.' },
      { who: 'Tomer', t: '¡Voy! ¿Quieres un café?', en: 'I\'m coming! Do you want a coffee?', he: 'אני בא! רוצה קפה?' },
      { who: 'Ana', t: 'No, gracias. Una pregunta: ¿tienes dinero? ¡No tengo dinero!', en: 'No, thanks. One question: do you have money? I don\'t have any money!', he: 'לא, תודה. שאלה: יש לך כסף? אין לי כסף!' },
    ],
    gloss: {},
    questions: [
      { q: { en: 'Where is Ana?', he: 'איפה אנה?' }, options: [{ en: 'Near Tomer\'s home', he: 'ליד הבית של תומר' }, { en: 'At the beach, on the left', he: 'בחוף, משמאל' }, { en: 'Far away, by car', he: 'רחוק, צריך מכונית' }], answer: 1, lines: [2, 3] },
      { q: { en: 'What does Ana need at the end?', he: 'מה אנה צריכה בסוף?' }, options: [{ en: 'A beer', he: 'בירה' }, { en: 'Money', he: 'כסף' }, { en: 'The way home', he: 'את הדרך הביתה' }], answer: 1, lines: [5] },
    ],
  },
  {
    id: 'esL005',
    after: 'es10',
    level: 1,
    kind: 'monologue',
    title: { en: 'What Luis likes', he: 'מה לואיס אוהב' },
    lines: [
      { who: 'Luis', t: 'Hola, soy Luis. Me gusta la música y me gusta mucho bailar.', en: 'Hi, I\'m Luis. I like music, and I really like dancing.', he: 'היי, אני לואיס. אני אוהב מוזיקה, ואני מאוד אוהב לרקוד.' },
      { who: 'Luis', t: 'Me encanta la playa, y me gustan los perros.', en: 'I love the beach, and I like dogs.', he: 'אני מת על החוף, ואני אוהב כלבים.' },
      { who: 'Luis', t: 'Mi amiga Marta tiene dos perros.', en: 'My friend Marta has two dogs.', he: 'לחברה שלי מרתה יש שני כלבים.' },
      { who: 'Luis', t: 'No me gusta el café. ¿La cerveza? ¡Me encanta!', en: 'I don\'t like coffee. Beer? I love it!', he: 'אני לא אוהב קפה. בירה? אני מת עליה!' },
      { who: 'Luis', t: '¿Y a ti? ¿Qué te gusta?', en: 'What about you? What do you like?', he: 'ואתם? מה אתם אוהבים?' },
    ],
    gloss: {},
    questions: [
      { q: { en: 'What does Luis like doing?', he: 'מה לואיס אוהב לעשות?' }, options: [{ en: 'Dancing', he: 'לרקוד' }, { en: 'Reading', he: 'לקרוא' }, { en: 'Working', he: 'לעבוד' }], answer: 0, lines: [0] },
      { q: { en: 'Who has two dogs?', he: 'למי יש שני כלבים?' }, options: [{ en: 'Luis', he: 'ללואיס' }, { en: 'His friend Marta', he: 'לחברה שלו מרתה' }, { en: 'Nobody: Luis just likes dogs', he: 'לאף אחד: לואיס רק אוהב כלבים' }], answer: 1, lines: [2] },
      { q: { en: 'What does he not like?', he: 'מה הוא לא אוהב?' }, options: [{ en: 'Beer', he: 'בירה' }, { en: 'The beach', he: 'את החוף' }, { en: 'Coffee', he: 'קפה' }], answer: 2, lines: [3] },
    ],
  },
  {
    id: 'esL006',
    after: 'es12',
    level: 1,
    kind: 'notice',
    title: { en: 'At the swimming pool', he: 'בבריכה' },
    lines: [
      { t: 'Hola, buenos días. Aquí se puede comer, pero no en el agua.', en: 'Hello, good morning. You can eat here, but not in the water.', he: 'שלום, בוקר טוב. מותר לאכול כאן, אבל לא במים.' },
      { t: 'No se puede entrar con perros.', en: 'You can\'t come in with dogs.', he: 'אסור להיכנס עם כלבים.' },
      { t: 'Se puede pagar con tarjeta.', en: 'You can pay by card.', he: 'אפשר לשלם בכרטיס.' },
      { t: 'Y hoy, sábado, el café es gratis: un café con leche, cero euros.', en: 'And today, Saturday, coffee is free: a coffee with milk, zero euros.', he: 'והיום, שבת, הקפה בחינם: קפה עם חלב, אפס יורו.' },
      { t: '¿Tiene una pregunta? Aquí, a la derecha. ¡Gracias!', en: 'Do you have a question? Here, on the right. Thank you!', he: 'יש לכם שאלה? כאן, מימין. תודה!' },
    ],
    gloss: { gratis: { en: 'free (no charge)', he: 'בחינם' } },
    questions: [
      { q: { en: 'Where can\'t you eat?', he: 'איפה אסור לאכול?' }, options: [{ en: 'In the water', he: 'במים' }, { en: 'At the entrance', he: 'בכניסה' }, { en: 'Anywhere at the pool', he: 'בשום מקום בבריכה' }], answer: 0, lines: [0] },
      { q: { en: 'What is free today?', he: 'מה בחינם היום?' }, options: [{ en: 'The entrance', he: 'הכניסה' }, { en: 'Water', he: 'מים' }, { en: 'Coffee', he: 'קפה' }], answer: 2, lines: [3] },
      { q: { en: 'Who can\'t come in?', he: 'מי לא יכול להיכנס?' }, options: [{ en: 'Dogs', he: 'כלבים' }, { en: 'Children', he: 'ילדים' }, { en: 'People without a card', he: 'אנשים בלי כרטיס' }], answer: 0, lines: [1] },
    ],
  },
  {
    id: 'esL007',
    after: 'es13',
    level: 1,
    kind: 'monologue',
    title: { en: 'Marta\'s week', he: 'השבוע של מרתה' },
    lines: [
      { who: 'Marta', t: 'Vivo en Madrid, cerca de… ¿la playa? ¡No! Madrid no tiene playa.', en: 'I live in Madrid, near… the beach? No! Madrid has no beach.', he: 'אני גרה במדריד, ליד… החוף? לא! למדריד אין חוף.' },
      { who: 'Marta', t: 'Trabajo mucho. A veces como en el trabajo, pero por la noche siempre como en casa.', en: 'I work a lot. Sometimes I eat at work, but in the evening I always eat at home.', he: 'אני עובדת הרבה. לפעמים אני אוכלת בעבודה, אבל בערב אני תמיד אוכלת בבית.' },
      { who: 'Marta', t: 'Leo mucho y aprendo inglés cada día.', en: 'I read a lot and I learn English every day.', he: 'אני קוראת הרבה ולומדת אנגלית כל יום.' },
      { who: 'Marta', t: 'Nunca bebo café por la noche: no puedo dormir.', en: 'I never drink coffee at night: I can\'t sleep.', he: 'אני אף פעם לא שותה קפה בלילה: אני לא מצליחה לישון.' },
      { who: 'Marta', t: 'Y el sábado… el sábado no trabajo. ¡El sábado, a bailar!', en: 'And on Saturday… on Saturday I don\'t work. On Saturday, dancing!', he: 'ובשבת… בשבת אני לא עובדת. בשבת — לרקוד!' },
    ],
    gloss: {},
    questions: [
      { q: { en: 'Where does Marta always eat in the evening?', he: 'איפה מרתה תמיד אוכלת בערב?' }, options: [{ en: 'At work', he: 'בעבודה' }, { en: 'At home', he: 'בבית' }, { en: 'At the beach', he: 'בחוף' }], answer: 1, lines: [1] },
      { q: { en: 'Why doesn\'t she drink coffee at night?', he: 'למה היא לא שותה קפה בלילה?' }, options: [{ en: 'She doesn\'t like it', he: 'היא לא אוהבת קפה' }, { en: 'She can\'t sleep', he: 'היא לא מצליחה לישון' }, { en: 'She works at night', he: 'היא עובדת בלילה' }], answer: 1, lines: [3] },
      { q: { en: 'What does she do on Saturday?', he: 'מה היא עושה בשבת?' }, options: [{ en: 'She works', he: 'היא עובדת' }, { en: 'She reads', he: 'היא קוראת' }, { en: 'She goes dancing', he: 'היא הולכת לרקוד' }], answer: 2, lines: [4] },
    ],
  },
  {
    id: 'esL008',
    after: 'es61',
    level: 1,
    kind: 'menu',
    title: { en: 'The board at the bar', he: 'הלוח בבר' },
    lines: [
      { who: 'Camarero', t: 'Buenos días. Esto es lo que tenemos hoy.', en: 'Good morning. This is what we have today.', he: 'בוקר טוב. זה מה שיש לנו היום.' },
      { who: 'Camarero', t: 'Café solo, uno veinte. Café con leche, uno cincuenta.', en: 'Espresso, one twenty. Coffee with milk, one fifty.', he: 'אספרסו, אחד עשרים. קפה עם חלב, אחד חמישים.' },
      { who: 'Camarero', t: 'Una caña, dos euros. Agua, uno cincuenta.', en: 'A small beer, two euros. Water, one fifty.', he: 'בירה קטנה, שני יורו. מים, אחד חמישים.' },
      { who: 'Camarero', t: 'Una tapa de tortilla, tres euros. Con la caña, la tapa es gratis.', en: 'A tapa of Spanish omelette, three euros. With a beer, the tapa is free.', he: 'טאפה של טורטייה, שלושה יורו. עם בירה, הטאפה בחינם.' },
      { who: 'Camarero', t: 'Un bocadillo de jamón, cinco euros. Una ración de jamón, doce.', en: 'A ham sandwich, five euros. A plate of ham, twelve.', he: 'כריך עם ג׳מון, חמישה יורו. מנה של ג׳מון, שתים־עשרה.' },
      { who: 'Camarero', t: 'Y por favor, aquí no se puede pagar con tarjeta. ¿Qué te pongo?', en: 'And please note, you can\'t pay by card here. What can I get you?', he: 'ושימו לב, כאן אי אפשר לשלם בכרטיס. מה להביא לך?' },
    ],
    gloss: {},
    questions: [
      { q: { en: 'How much is a coffee with milk?', he: 'כמה עולה קפה עם חלב?' }, options: [{ en: '€1.20', he: '1.20 יורו' }, { en: '€1.50', he: '1.50 יורו' }, { en: '€2', he: '2 יורו' }], answer: 1, lines: [1] },
      { q: { en: 'When is the tapa of tortilla free?', he: 'מתי הטאפה של הטורטייה בחינם?' }, options: [{ en: 'With a coffee', he: 'עם קפה' }, { en: 'With a beer', he: 'עם בירה' }, { en: 'In the morning', he: 'בבוקר' }], answer: 1, lines: [3] },
      { q: { en: 'How can you pay here?', he: 'איך אפשר לשלם כאן?' }, options: [{ en: 'Only in cash', he: 'רק במזומן' }, { en: 'Only by card', he: 'רק בכרטיס' }, { en: 'Cash or card', he: 'במזומן או בכרטיס' }], answer: 0, lines: [5] },
    ],
  },
  {
    id: 'esL009',
    after: 'es18',
    level: 1,
    kind: 'dialogue',
    title: { en: 'Beach or cinema?', he: 'חוף או קולנוע?' },
    lines: [
      { who: 'Ana', t: 'Hace calor. ¿Vamos a la playa esta noche?', en: 'It\'s hot. Shall we go to the beach tonight?', he: 'חם. נלך לחוף הערב?' },
      { who: 'Tomer', t: '¿Esta noche? Creo que no. Va a llover.', en: 'Tonight? I don\'t think so. It\'s going to rain.', he: 'הערב? אני לא חושב. הולך לרדת גשם.' },
      { who: 'Ana', t: '¿En serio? ¡Qué pena! Entonces, ¿una película?', en: 'Really? What a pity! So, a film?', he: 'ברצינות? חבל! אז סרט?' },
      { who: 'Tomer', t: 'Vale. Pero no quiero ver una película de miedo.', en: 'OK. But I don\'t want to watch a scary film.', he: 'בסדר. אבל אני לא רוצה לראות סרט אימה.' },
      { who: 'Ana', t: 'Tienes razón. La semana pasada vi una película de miedo y no dormí.', en: 'You\'re right. Last week I watched a scary film and didn\'t sleep.', he: 'אתה צודק. בשבוע שעבר ראיתי סרט אימה ולא ישנתי.' },
      { who: 'Tomer', t: 'Entonces, vamos a ver una comedia esta noche. ¿Estás de acuerdo?', en: 'So let\'s watch a comedy tonight. Do you agree?', he: 'אז בואי נראה קומדיה הערב. את מסכימה?' },
      { who: 'Ana', t: 'Sí, estoy de acuerdo. No importa cuál.', en: 'Yes, I agree. It doesn\'t matter which.', he: 'כן, אני מסכימה. לא משנה איזו.' },
    ],
    gloss: { comedia: { en: 'comedy', he: 'קומדיה' } },
    questions: [
      { q: { en: 'Why don\'t they go to the beach?', he: 'למה הם לא הולכים לחוף?' }, options: [{ en: 'It\'s going to rain', he: 'הולך לרדת גשם' }, { en: 'It\'s too hot', he: 'חם מדי' }, { en: 'Tomer is tired', he: 'תומר עייף' }], answer: 0, lines: [1] },
      { q: { en: 'What doesn\'t Tomer want?', he: 'מה תומר לא רוצה?' }, options: [{ en: 'A comedy', he: 'קומדיה' }, { en: 'A scary film', he: 'סרט אימה' }, { en: 'To go out', he: 'לצאת' }], answer: 1, lines: [3] },
      { q: { en: 'What do they decide?', he: 'מה הם מחליטים?' }, options: [{ en: 'The beach after all', he: 'בכל זאת חוף' }, { en: 'A scary film', he: 'סרט אימה' }, { en: 'A comedy', he: 'קומדיה' }], answer: 2, lines: [5, 6] },
    ],
  },
  {
    id: 'esL010',
    after: 'es20',
    level: 2,
    kind: 'notice',
    title: { en: 'An announcement at the station', he: 'הודעה בתחנה' },
    lines: [
      { t: 'Buenas tardes. El tren de las cinco y media a Sevilla tiene retraso.', en: 'Good afternoon. The half past five train to Seville is delayed.', he: 'צהריים טובים. הרכבת של חמש וחצי לסביליה מתעכבת.' },
      { t: 'Hoy sale a las seis y cuarto.', en: 'Today it leaves at a quarter past six.', he: 'היום היא יוצאת בשש ורבע.' },
      { t: 'El tren a Málaga sale ahora, a las cinco y media.', en: 'The train to Málaga is leaving now, at half past five.', he: 'הרכבת למלגה יוצאת עכשיו, בחמש וחצי.' },
      { t: '¿Quiere un taxi? Está a la derecha de la estación.', en: 'Do you want a taxi? It\'s to the right of the station.', he: 'רוצים מונית? היא מימין לתחנה.' },
      { t: '¿Tiene una pregunta? Estamos aquí, a la izquierda. ¡Buen viaje!', en: 'Do you have a question? We\'re here, on the left. Have a good trip!', he: 'יש לכם שאלה? אנחנו כאן, משמאל. נסיעה טובה!' },
    ],
    gloss: { retraso: { en: 'delay', he: 'איחור' } },
    questions: [
      { q: { en: 'What time does the train to Seville leave now?', he: 'מתי יוצאת עכשיו הרכבת לסביליה?' }, options: [{ en: 'At half past five', he: 'בחמש וחצי' }, { en: 'At a quarter past six', he: 'בשש ורבע' }, { en: 'At six', he: 'בשש' }], answer: 1, lines: [0, 1] },
      { q: { en: 'Which train leaves at half past five?', he: 'איזו רכבת יוצאת בחמש וחצי?' }, options: [{ en: 'The train to Málaga', he: 'הרכבת למלגה' }, { en: 'The train to Seville', he: 'הרכבת לסביליה' }, { en: 'No train', he: 'אף רכבת' }], answer: 0, lines: [2] },
      { q: { en: 'Where are the taxis?', he: 'איפה המוניות?' }, options: [{ en: 'To the left of the station', he: 'משמאל לתחנה' }, { en: 'To the right of the station', he: 'מימין לתחנה' }, { en: 'Far from the station', he: 'רחוק מהתחנה' }], answer: 1, lines: [3] },
    ],
  },

];
