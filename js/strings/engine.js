// Interface strings of the practice engine's round-2 steps (W1-E, ROADMAP B3, B9, B24): what people say to
// you (heard and recalled), the words lane, the contrast card before a much-missed item, and the spoken
// retry that names the slip. { key: [English, Hebrew] }, merged into t() by js/i18n.js. Hebrew: natural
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
  contrastNone: ['Last time it did not come. Read it once more.', 'בפעם הקודמת זה לא עלה. קראו את זה שוב.'],
  contrastSoon: ['It comes back to practise in a moment.', 'עוד רגע זה יחזור לתרגול.'],
  // a spoken first try that was real words and close: the retry says what to look at
  retryVerb: ['Heard: "{heard}". Close, but "{w}" is the wrong verb here ({pair}). Try once more.', 'נשמע: "{heard}". קרוב, אבל "{w}" הוא לא הפועל המתאים כאן ({pair}). נסו שוב.'],
  retryEnding: ['Heard: "{heard}". Close: check the ending of "{w}". Try once more.', 'נשמע: "{heard}". קרוב: בדקו את הסיומת של "{w}". נסו שוב.'],
  retryWord: ['Heard: "{heard}". Close: one word is off, "{w}". Try once more.', 'נשמע: "{heard}". קרוב: מילה אחת לא נכונה, "{w}". נסו שוב.'],
};
