// Interface strings of the practice engine's round-2 steps (W1-E, ROADMAP B3, B8, B9, B10, B12, B24): what
// people say to you (heard and recalled), the words lane, the contrast card before a much-missed item, the
// spoken retry that names the slip, transformation drills, the learner's own sentences and the message to
// answer in writing. { key: [English, Hebrew] }, merged into t() by js/i18n.js. Hebrew: natural
// Israeli Hebrew, gender-neutral (plural imperatives).
export default {
  // a new item that is only understood, never said (k: 'r'), and a word of the words lane
  newHeard: ['New: something people say to you', 'חדש: משהו שאומרים לכם'],
  newWord: ['New word', 'מילה חדשה'],
  hearOnly: ['You will hear this, not say it: understanding it is enough.', 'את זה תשמעו, לא תגידו: מספיק להבין.'],
  whatWordMean: ['What does the new word mean?', 'מה פירוש המילה החדשה?'],
  // heard, recalled, then compared (listen-recall; read-recall uses the title too)
  hearRecallHint: ['Listen, say to yourself what it means, then check.', 'הקשיבו, אמרו לעצמכם מה זה אומר, ואז בדקו.'],
  recallTitle: ['Did you understand it?', 'הבנתם?'],
  // the contrast card before an item missed four times or more
  contrastEyebrow: ['Missed several times', 'פספסתם את זה כמה פעמים'],
  contrastTitle: ['Look at the difference', 'שימו לב להבדל'],
  lastTime: ['Last time:', 'בפעם הקודמת:'],
  rightAnswer: ['Right:', 'נכון:'],
  contrastQuestion: ['The question:', 'השאלה:'],
  contrastNone: ['Last time it did not come. Read it once more.', 'בפעם הקודמת זה לא עלה. קראו את זה שוב.'],
  contrastSoon: ['It comes back to practise in a moment.', 'עוד רגע זה יחזור לתרגול.'],
  // a spoken first try that was real words and close: the retry says what to look at
  retryVerb: ['Heard: "{heard}". Close, but "{w}" is the wrong verb here ({pair}). Try once more.', 'נשמע: "{heard}". קרוב, אבל "{w}" הוא לא הפועל המתאים כאן ({pair}). נסו שוב.'],
  retryEnding: ['Heard: "{heard}". Close: check the ending of "{w}". Try once more.', 'נשמע: "{heard}". קרוב: בדקו את הסיומת של "{w}". נסו שוב.'],
  retryWord: ['Heard: "{heard}". Close: one word is off, "{w}". Try once more.', 'נשמע: "{heard}". קרוב: מילה אחת לא נכונה, "{w}". נסו שוב.'],
  // transformation drills (B12): a sentence to change as the cue asks
  drillEyebrow: ['Pattern practice · {title}', 'תרגול הכלל · {title}'],
  drillWrite: ['Change the sentence and write it', 'שנו את המשפט וכתבו אותו'],
  drillSay: ['Change the sentence and say it', 'שנו את המשפט ואמרו אותו'],
  drillFrom: ['Started from:', 'המשפט המקורי:'],
  drillSame: ['That is the sentence you started from: change it as asked.', 'זה המשפט שהתחלתם ממנו: צריך לשנות אותו כמו שהתבקש.'],
  drillSameRetry: ['Heard: "{heard}". That is the sentence you started from: change it as asked, and try once more.', 'נשמע: "{heard}". זה המשפט שהתחלתם ממנו: שנו אותו כמו שהתבקש ונסו שוב.'],
  // the learner's own sentences (B8): added by the learner, checked by nobody
  ownItem: ['Yours, not checked', 'שלכם, לא נבדק'],
  ownNote: ['You added this sentence yourself: nobody has checked it.', 'את המשפט הזה הוספתם בעצמכם: אף אחד לא בדק אותו.'],
  // "Dani" in a sentence, once the learner gave their name (About me)
  ownNameIs: ['Dani stands for you: say {name} (any name is accepted).', 'דני הוא בשבילכם: אמרו {name} (כל שם יתקבל).'],
  // a message to answer in writing (B10)
  replyEyebrow: ['A message from {who}', 'הודעה מאת {who}'],
  replyMeaning: ['What does it say?', 'מה כתוב בהודעה?'],
  replyTask: ['Your task', 'המשימה'],
  replyLabel: ['Your answer to the message', 'התשובה שלכם להודעה'],
  replyPlaceholder: ['Write your answer…', 'כתבו את התשובה…'],
  replyCompare: ['Compare with examples', 'השוו לדוגמאות'],
  replyYours: ['You wrote:', 'כתבתם:'],
  replyModels: ['Answers that would fit:', 'תשובות שהיו מתאימות:'],
  replyHint: ['The app cannot check a free answer. Does yours do what was asked, in words you know? Say honestly.', 'האפליקציה לא יכולה לבדוק תשובה חופשית. האם התשובה שלכם עושה את מה שהתבקש, במילים שאתם מכירים? ענו בכנות.'],
  replyEmpty: ['Nothing written this time. You could have answered:', 'הפעם לא נכתב כלום. אפשר היה לענות:'],
  replyTutor: ['Ask the tutor about my answer', 'לשאול את המורה על התשובה שלי'],
  // the spelling course: a message answered, checked word by word against the closest example (RU-3)
  replyClosest: ['Closest example, word by word:', 'הדוגמה הקרובה ביותר, מילה במילה:'],
  replyCheckWords: ['Check the spelling:', 'בדקו את הכתיב:'],
  // the spelling course: the words of a model answer in another order (RU-2); {model} is the model, in the language
  orderNote: ['Right. The model answer has the words in another order: {model}', 'נכון. בתשובה לדוגמה סדר המילים אחר: {model}'],
};
