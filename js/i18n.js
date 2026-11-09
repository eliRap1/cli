// Interface strings: [English, Hebrew].

import { state } from './store.js';

const S = {
  // navigation
  navHome: ['Today', 'היום'],
  navCourse: ['Course', 'קורס'],
  navProgress: ['Progress', 'התקדמות'],
  navTutor: ['Tutor', 'מורה'],
  navSettings: ['Settings', 'הגדרות'],
  back: ['Back', 'חזרה'],
  close: ['Close', 'סגירה'],
  cancel: ['Cancel', 'ביטול'],
  continue: ['Continue', 'המשך'],
  done: ['Done', 'סיום'],
  on: ['On', 'פעיל'],
  off: ['Off', 'כבוי'],
  saved: ['Saved', 'נשמר'],
  today: ['Today', 'היום'],

  // onboarding
  obWhich: ['What do you want to learn?', 'מה תרצו ללמוד?'],
  obWhichSub: ['You can add more languages later.', 'אפשר להוסיף שפות נוספות אחר כך.'],
  courseSize: ['{units} units · {items} items', '{units} יחידות · {items} פריטים'],
  obProfile: ['What can you already do in {lang}?', 'מה אתם כבר יודעים ב{lang}?'],
  obProfileSub: ['Starting from zero? Leave everything on "Not yet".', 'מתחילים מאפס? השאירו הכול על "עדיין לא".'],
  obProfileSubPreset: ['This track assumes you already understand the spoken language. Adjust if that is not you.', 'המסלול הזה מניח שאתם כבר מבינים את השפה המדוברת. שנו אם זה לא המצב.'],
  obProfileHint: ['The app practises what you lack and skips what you already have. You can change this any time in Settings.', 'האפליקציה מתרגלת את מה שחסר לכם ומדלגת על מה שכבר יש. אפשר לשנות בכל רגע בהגדרות.'],
  obMinutes: ['How much time per day?', 'כמה זמן ביום?'],
  obMinutesSub: ['Pick what you will really do every day. Short and daily beats long and rare.', 'בחרו מה שבאמת תעשו כל יום. קצר ויומי עדיף על ארוך ונדיר.'],
  obMinutesHint: ['You can always keep going after the timer ends.', 'תמיד אפשר להמשיך אחרי שהזמן נגמר.'],
  nMin: ['{n} min', '{n} דק׳'],
  obStart: ['Start learning', 'מתחילים'],
  lvl0: ['Not yet', 'עדיין לא'],
  lvl1: ['A bit', 'קצת'],
  lvl2: ['Well', 'טוב'],
  sk_listen: ['Listening', 'הבנת הנשמע'],
  sk_read: ['Reading', 'קריאה'],
  sk_speak: ['Speaking', 'דיבור'],
  sk_write: ['Writing', 'כתיבה'],
  skd_listen: ['I understand when people talk', 'אני מבין/ה כשמדברים'],
  skd_read: ['I can read it', 'אני יודע/ת לקרוא'],
  skd_speak: ['I can say what I want', 'אני מצליח/ה לומר מה שאני רוצה'],
  skd_write: ['I can spell and write it', 'אני יודע/ת לאיית ולכתוב'],

  // home
  addLang: ['Add a language', 'הוספת שפה'],
  startSession: ['Start today\'s {n} minutes', 'להתחיל את {n} הדקות של היום'],
  startContinue: ['Continue today\'s session', 'להמשיך את התרגול של היום'],
  startExtra: ['Practise a bit more', 'לתרגל עוד קצת'],
  goalMet: ['Today\'s goal is done. Anything more is a bonus.', 'היעד של היום הושלם. כל השאר בונוס.'],
  ofMin: ['of {n} min', 'מתוך {n} דק׳'],
  streak0: ['Start your streak today', 'מתחילים רצף היום'],
  streak1: ['1 day in a row', 'יום אחד ברצף'],
  streakN: ['{n} days in a row', '{n} ימים ברצף'],
  dueNow: ['to review', 'לחזרה'],
  newLeft: ['new items left', 'פריטים חדשים נותרו'],
  trainOne: ['Train one skill', 'אימון ממוקד'],
  drill_listen: ['Listening', 'הקשבה'],
  drill_read: ['Reading', 'קריאה'],
  drill_speak: ['Speaking', 'דיבור'],
  drill_write: ['Writing', 'כתיבה'],
  drill_weak: ['Weak spots', 'נקודות חולשה'],
  nItems: ['{n} ready', '{n} זמינים'],
  drillEmpty: ['Nothing yet', 'אין עדיין'],
  noVoice: ['This device has no {lang} voice installed, so listening exercises will be silent. Install one in your phone\'s text-to-speech settings, or turn sound off in the session.', 'במכשיר הזה לא מותקן קול ב{lang}, ולכן תרגילי ההקשבה יהיו שקטים. התקינו קול בהגדרות הקראת הטקסט של הטלפון, או כבו את הקול בזמן התרגול.'],
  whyTitle: ['Why it works', 'למה זה עובד'],
  howWorks: ['How this app teaches', 'איך האפליקציה מלמדת'],

  // session
  tAudio: ['Sound', 'קול'],
  tMic: ['Microphone', 'מיקרופון'],
  audioOn: ['Sound on', 'הקול פעיל'],
  audioOff: ['Sound off — listening exercises become reading', 'הקול כבוי — תרגילי הקשבה יהפכו לקריאה'],
  micOn: ['Speaking exercises on', 'תרגילי דיבור פעילים'],
  micOff: ['Speaking exercises off', 'תרגילי דיבור כבויים'],
  newPattern: ['New pattern', 'דפוס חדש'],
  gotIt: ['Got it', 'הבנתי'],
  newItem: ['New', 'חדש'],
  asIn: ['as in', 'כמו ב־'],
  sayAloud: ['Listen, then say it out loud twice.', 'הקשיבו, ואז אמרו בקול פעמיים.'],
  lookLetter: ['Look at the shape and say the sound.', 'הסתכלו על הצורה ואמרו את הצליל.'],
  knowIt: ['I already know this', 'אני כבר יודע/ת את זה'],
  again: ['Once more', 'עוד פעם'],
  whatHear: ['What does it mean?', 'מה זה אומר?'],
  whatMean: ['What does it mean?', 'מה זה אומר?'],
  whatSound: ['What sound does this letter make?', 'איזה צליל יש לאות הזאת?'],
  whichLetter: ['Which letter is it?', 'איזו אות זו?'],
  typeHear: ['Type what you hear', 'כתבו את מה ששמעתם'],
  fillGap: ['Fill in the missing word', 'השלימו את המילה החסרה'],
  writeIn: ['Write it in {lang}', 'כתבו ב{lang}'],
  sayIn: ['Say it in {lang}', 'אמרו ב{lang}'],
  dontKnow: ['I don\'t know', 'לא יודע/ת'],
  hint: ['Hint', 'רמז'],
  check: ['Check', 'בדיקה'],
  tapSpeak: ['Tap and speak', 'הקישו ודברו'],
  listening: ['Listening…', 'מקשיב…'],
  heardNothing: ['Didn\'t catch that — try again.', 'לא שמעתי — נסו שוב.'],
  micError: ['The microphone isn\'t available. Say it out loud and check yourself.', 'המיקרופון לא זמין. אמרו בקול ובדקו את עצמכם.'],
  sayThenCheck: ['Say it out loud, then check yourself.', 'אמרו בקול, ואז בדקו את עצמכם.'],
  showAnswer: ['Show answer', 'הצגת התשובה'],
  compare: ['Did you say this?', 'זה מה שאמרתם?'],
  notYet: ['Not yet', 'עדיין לא'],
  gotItSelf: ['Yes, I had it', 'כן, ידעתי'],
  correct: ['Correct', 'נכון'],
  almostAccent: ['Correct — watch the accent marks', 'נכון — שימו לב לסימני ההטעמה'],
  almostTypo: ['Almost — small typo', 'כמעט — שגיאת הקלדה קטנה'],
  notQuite: ['Not quite', 'לא בדיוק'],
  hereItIs: ['Here it is', 'הנה התשובה'],
  yourAnswer: ['You:', 'אתם:'],
  heard: ['Heard:', 'נשמע:'],
  wasRight: ['My answer was right', 'התשובה שלי הייתה נכונה'],
  explain: ['Explain my mistake', 'הסבר על הטעות'],
  thinking: ['Thinking…', 'חושב…'],
  aiError: ['The tutor couldn\'t answer.', 'המורה לא הצליח לענות.'],
  aiBadKey: ['The API key was rejected. Check it in Settings.', 'מפתח ה-API נדחה. בדקו אותו בהגדרות.'],
  aiRefused: ['The tutor declined that message. Try another one.', 'המורה סירב להודעה הזאת. נסו אחרת.'],
  sessionDone: ['Session complete', 'התרגול הושלם'],
  emptyDaily: ['All caught up. Nothing is due right now.', 'הכול מעודכן. אין כרגע מה לחזור עליו.'],
  emptyFocus: ['Nothing to drill here yet. Do a daily session first.', 'אין עדיין מה לתרגל כאן. התחילו בתרגול היומי.'],
  sMinutes: ['minutes', 'דקות'],
  sExercises: ['exercises', 'תרגילים'],
  sAccuracy: ['right first time', 'נכון בניסיון ראשון'],
  sNew: ['new items', 'פריטים חדשים'],
  toReview: ['Worth another look', 'כדאי לחזור על'],
  tomorrow: ['{n} reviews are scheduled by tomorrow.', '{n} חזרות מתוכננות עד מחר.'],
  keepGoing: ['5 more minutes', 'עוד 5 דקות'],
  nothingMore: ['There is nothing left to practise right now.', 'לא נשאר כרגע מה לתרגל.'],

  // course
  courseLead: ['Each unit teaches one pattern. Open a unit to read it and hear every item.', 'כל יחידה מלמדת דפוס אחד. פתחו יחידה כדי לקרוא עליו ולשמוע כל פריט.'],
  skipUnit: ['I know this unit — skip it', 'אני מכיר/ה את היחידה — לדלג'],
  skipConfirm: ['Mark all of "{title}" as known? You will only see it again in occasional reviews.', 'לסמן את כל "{title}" כידוע? תראו אותה שוב רק בחזרות מדי פעם.'],
  skipped: ['Unit marked as known', 'היחידה סומנה כידועה'],
  stNew: ['Not started', 'לא התחיל'],
  stLearning: ['Learning', 'בלמידה'],
  stSolid: ['In long-term memory', 'בזיכרון לטווח ארוך'],

  // progress
  pMet: ['items met', 'פריטים שנלמדו'],
  ofN: ['of {n}', 'מתוך {n}'],
  pSolid: ['in long-term memory', 'בזיכרון לטווח ארוך'],
  pSolidSub: ['stable for 3+ weeks', 'יציב 3 שבועות ומעלה'],
  pRetention: ['retention', 'שימור'],
  pRetentionSub: ['reviews remembered, 30 days', 'חזרות שנזכרו, 30 יום'],
  pHours: ['hours practised', 'שעות תרגול'],
  pMinutes: ['minutes practised', 'דקות תרגול'],
  pStreak: ['{n}-day streak', 'רצף של {n} ימים'],
  pSkills: ['Skills', 'מיומנויות'],
  pSkillsHint: ['Accuracy over your last 50 attempts in each skill.', 'דיוק ב-50 הניסיונות האחרונים בכל מיומנות.'],
  nAttempts: ['{n} attempts', '{n} ניסיונות'],
  notYetPractised: ['not practised yet', 'עוד לא תורגל'],
  pActivity: ['Last 12 weeks', '12 השבועות האחרונים'],
  less: ['less', 'פחות'],
  more: ['more', 'יותר'],
  pForecast: ['Reviews coming up', 'חזרות קרובות'],
  pUnits: ['Units', 'יחידות'],
  pUnitsHint: ['Light bar: items you have met. Dark bar: how firmly they are remembered.', 'פס בהיר: פריטים שפגשתם. פס כהה: עד כמה הם זכורים היטב.'],
  pWeak: ['Hardest for you', 'הכי קשה לכם'],

  // tutor
  tutorOff: ['The tutor is an optional AI conversation partner that talks with you using the words you have learned, and corrects your sentences.', 'המורה הוא שותף שיחה אופציונלי מבוסס בינה מלאכותית, שמדבר איתכם במילים שלמדתם ומתקן את המשפטים שלכם.'],
  tutorOffHint: ['It needs your own Anthropic API key and an internet connection. Everything else in the app works without it.', 'הוא דורש מפתח API אישי של Anthropic וחיבור לאינטרנט. כל שאר האפליקציה עובד בלעדיו.'],
  openSettings: ['Add a key in Settings', 'הוספת מפתח בהגדרות'],
  tutorPick: ['Pick a situation to start a conversation.', 'בחרו סיטואציה כדי להתחיל שיחה.'],
  tutorPlaceholder: ['Answer in {lang}…', 'ענו ב{lang}…'],
  translation: ['Translation', 'תרגום'],
  send: ['Send', 'שליחה'],

  // settings
  setUi: ['Interface language', 'שפת הממשק'],
  setMinutes: ['Minutes per day', 'דקות ביום'],
  setMinutesSub: ['Your daily goal and session length', 'היעד היומי ואורך התרגול'],
  setTheme: ['Appearance', 'מראה'],
  thAuto: ['Auto', 'אוטומטי'],
  thLight: ['Light', 'בהיר'],
  thDark: ['Dark', 'כהה'],
  setProfile: ['What you can already do in {lang}', 'מה אתם כבר יודעים ב{lang}'],
  setProfileSub: ['Skills marked "Well" are no longer drilled; the others get the practice time.', 'מיומנויות שסומנו "טוב" לא יתורגלו יותר; זמן התרגול עובר לאחרות.'],
  setSound: ['Sound and checking', 'קול ובדיקה'],
  setVoice: ['{lang} voice', 'קול ב{lang}'],
  voiceAuto: ['Best available', 'הטוב ביותר שזמין'],
  setVoiceNone: ['No voice for this language was found on this device.', 'לא נמצא במכשיר קול לשפה הזאת.'],
  setRate: ['Speech speed', 'מהירות דיבור'],
  setStrict: ['Strict accents', 'הקפדה על סימני הטעמה'],
  setStrictSub: ['Count a missing accent mark (á, ñ…) as a mistake', 'סימן הטעמה חסר (á, ñ…) ייחשב כטעות'],
  setAi: ['AI tutor (optional)', 'מורה בינה מלאכותית (אופציונלי)'],
  setAiSub: ['Paste an Anthropic API key to unlock conversation practice and mistake explanations. The key stays on this device and is only sent to Anthropic. Usage is billed to your account.', 'הדביקו מפתח API של Anthropic כדי לפתוח תרגול שיחה והסברי טעויות. המפתח נשמר במכשיר הזה בלבד ונשלח רק ל-Anthropic. השימוש מחויב בחשבון שלכם.'],
  setModel: ['Model', 'מודל'],
  setData: ['Your data', 'הנתונים שלכם'],
  setDataSub: ['Progress is stored only on this device. Export a backup to move it to another phone or keep it safe.', 'ההתקדמות נשמרת במכשיר הזה בלבד. ייצאו גיבוי כדי להעביר לטלפון אחר או לשמור על הנתונים.'],
  export: ['Export backup', 'ייצוא גיבוי'],
  import: ['Import backup', 'ייבוא גיבוי'],
  imported: ['Backup restored', 'הגיבוי שוחזר'],
  importBad: ['That file is not a valid backup.', 'הקובץ אינו גיבוי תקין.'],
  reset: ['Erase everything', 'מחיקת הכול'],
  resetConfirm: ['Erase all progress and settings on this device? This cannot be undone.', 'למחוק את כל ההתקדמות וההגדרות במכשיר הזה? אי אפשר לבטל את הפעולה.'],

  // method
  methodLead: ['No hearts, gems or leagues. Every design choice here comes from research on how adults actually learn languages.', 'בלי לבבות, יהלומים או ליגות. כל החלטה כאן מבוססת על מחקר על האופן שבו מבוגרים באמת לומדים שפות.'],
  beyondTitle: ['Beyond the app', 'מעבר לאפליקציה'],
  beyondBody: ['Ten focused minutes a day build a real foundation: the core sentences, the sound of the language, and the habit. Fluency also needs many hours of listening. Once the first units feel easy, add shows, songs or podcasts in the language — the app gives you the frame, real input fills it in.', 'עשר דקות ממוקדות ביום בונות בסיס אמיתי: משפטי הליבה, הצליל של השפה וההרגל. שטף דורש גם שעות רבות של הקשבה. כשהיחידות הראשונות מרגישות קלות, הוסיפו סדרות, שירים או פודקאסטים בשפה — האפליקציה נותנת את השלד, והחשיפה האמיתית ממלאת אותו.'],
};

export const METHOD = [
  {
    title: { en: 'Recall instead of recognise', he: 'לשלוף, לא לזהות' },
    body: {
      en: 'Pulling an answer out of your own memory strengthens it far more than re-reading it or picking it from a list. So most exercises here make you produce the sentence — type it or say it. Multiple choice is used only for the very first meetings with an item.',
      he: 'שליפה של תשובה מהזיכרון מחזקת אותה הרבה יותר מקריאה חוזרת או מבחירה מתוך רשימה. לכן רוב התרגילים כאן דורשים מכם לייצר את המשפט — להקליד או לומר אותו. בחירה מרובה משמשת רק במפגשים הראשונים עם פריט.',
    },
  },
  {
    title: { en: 'Review just before you forget', he: 'חזרה רגע לפני ששוכחים' },
    body: {
      en: 'Each item has its own memory model (FSRS). It comes back tomorrow, then after a few days, then weeks, then months — and sooner if you miss it. You never choose what to review; the app does, so no time is wasted on what you already know.',
      he: 'לכל פריט יש מודל זיכרון משלו (FSRS). הוא חוזר מחר, אחר כך אחרי כמה ימים, שבועות וחודשים — ומוקדם יותר אם טעיתם. אתם לא בוחרים על מה לחזור; האפליקציה בוחרת, כך שלא מבזבזים זמן על מה שכבר יודעים.',
    },
  },
  {
    title: { en: 'Sentences, not word lists', he: 'משפטים, לא רשימות מילים' },
    body: {
      en: 'You learn things you can actually say. Every new sentence adds one or two new words to ones you already know, so vocabulary and grammar arrive together, in context, in the order of how useful they are.',
      he: 'לומדים דברים שאפשר באמת לומר. כל משפט חדש מוסיף מילה או שתיים למה שכבר מוכר, כך שאוצר המילים והדקדוק מגיעים יחד, בהקשר, ולפי מידת השימושיות שלהם.',
    },
  },
  {
    title: { en: 'Ears first', he: 'קודם האוזן' },
    body: {
      en: 'You hear every item, and many exercises are audio only. Understanding speech is what conversations and shows demand, and it is the skill that reading-based apps leave behind.',
      he: 'שומעים כל פריט, ותרגילים רבים הם קוליים בלבד. הבנת דיבור היא מה ששיחות וסדרות דורשות, וזו המיומנות שאפליקציות מבוססות קריאה מזניחות.',
    },
  },
  {
    title: { en: 'Out loud', he: 'בקול רם' },
    body: {
      en: 'Speaking is a separate skill and it only improves by speaking. Words said aloud are also remembered better than words read silently. That is why new items ask you to repeat them and speaking exercises check you with the microphone.',
      he: 'דיבור הוא מיומנות נפרדת שמשתפרת רק כשמדברים. מילים שנאמרו בקול גם נזכרות טוב יותר ממילים שנקראו בשקט. לכן פריטים חדשים מבקשים מכם לחזור עליהם, ותרגילי הדיבור בודקים אתכם בעזרת המיקרופון.',
    },
  },
  {
    title: { en: 'Hard, but doable', he: 'קשה, אבל אפשרי' },
    body: {
      en: 'Practice works best at the edge of what you can do — right most of the time, with real effort. The session adds new material when you are doing well and slows down when reviews pile up or mistakes increase.',
      he: 'תרגול עובד הכי טוב בקצה היכולת — כשמצליחים ברוב הפעמים, אבל במאמץ אמיתי. התרגול מוסיף חומר חדש כשהולך טוב, ומאט כשחזרות מצטברות או כשהטעויות מתרבות.',
    },
  },
  {
    title: { en: 'Mistakes are the lesson', he: 'הטעויות הן השיעור' },
    body: {
      en: 'A missed item returns a few steps later in the same session, in an easier form, until you get it. You always see exactly which word was off. Items you keep missing are collected under "Weak spots" for targeted drilling.',
      he: 'פריט שפספסתם חוזר כמה צעדים אחר כך באותו תרגול, בצורה קלה יותר, עד שמצליחים. תמיד רואים בדיוק איזו מילה הייתה שגויה. פריטים שחוזרים וטועים בהם נאספים ב"נקודות חולשה" לתרגול ממוקד.',
    },
  },
  {
    title: { en: 'One pattern at a time, then mixed', he: 'דפוס אחד בכל פעם, ואז ערבוב' },
    body: {
      en: 'Each unit explains one grammar or sound pattern in a few lines and then shows it in varied sentences, so you generalise instead of memorising. Reviews then mix all units together, which is harder in the moment and better for long-term memory.',
      he: 'כל יחידה מסבירה בכמה שורות דפוס אחד של דקדוק או הגייה, ואז מציגה אותו במשפטים מגוונים, כדי שתכלילו במקום לשנן. בחזרות כל היחידות מתערבבות — קשה יותר באותו רגע, וטוב יותר לזיכרון לטווח ארוך.',
    },
  },
  {
    title: { en: 'Practise what you lack', he: 'לתרגל את מה שחסר' },
    body: {
      en: 'Tell the app what you can already do in each of the four skills. If you understand a language but cannot write it, you get dictation and spelling instead of vocabulary quizzes. The focus drills train a single skill whenever you want.',
      he: 'ספרו לאפליקציה מה אתם כבר יודעים בכל אחת מארבע המיומנויות. אם אתם מבינים שפה אבל לא יודעים לכתוב בה, תקבלו הכתבות ואיות במקום חידוני מילים. האימונים הממוקדים מתרגלים מיומנות אחת מתי שתרצו.',
    },
  },
  {
    title: { en: 'Small and daily', he: 'מעט, כל יום' },
    body: {
      en: 'Memory is built by returning, not by cramming. Ten minutes every day beats an hour on Sunday. The session is timed, so you can stop without guilt — and nothing here tries to keep you longer than you planned.',
      he: 'זיכרון נבנה מחזרה, לא מדחיסה. עשר דקות כל יום עדיפות על שעה ביום ראשון. התרגול מתוזמן, כך שאפשר לעצור בלי רגשות אשם — ושום דבר כאן לא מנסה להשאיר אתכם יותר ממה שתכננתם.',
    },
  },
];

export const TIPS = [
  { en: 'Trying to recall an answer — even when you fail — teaches more than reading it again.', he: 'ניסיון להיזכר בתשובה — גם כשנכשלים — מלמד יותר מקריאה חוזרת שלה.' },
  { en: 'Say every answer out loud. Your mouth needs the practice as much as your memory does.', he: 'אמרו כל תשובה בקול. הפה צריך תרגול בדיוק כמו הזיכרון.' },
  { en: 'Forgetting a little between reviews is the point: relearning at that moment is what makes memory last.', he: 'לשכוח קצת בין חזרות זו המטרה: למידה מחדש ברגע הזה היא מה שגורם לזיכרון להחזיק.' },
  { en: 'Do today\'s minutes even on a bad day. A short session keeps hundreds of reviews from piling up.', he: 'עשו את הדקות של היום גם ביום גרוע. תרגול קצר מונע ממאות חזרות להצטבר.' },
  { en: 'Use the hint only after a real attempt. The struggle before the answer is where learning happens.', he: 'השתמשו ברמז רק אחרי ניסיון אמיתי. המאמץ שלפני התשובה הוא המקום שבו הלמידה קורית.' },
  { en: 'Close your eyes on listening exercises. Understanding without text is the skill real conversations need.', he: 'עצמו עיניים בתרגילי הקשבה. הבנה בלי טקסט היא המיומנות ששיחות אמיתיות דורשות.' },
  { en: 'After the first few units, put on a song or a show in the language. You will start catching words you practised here.', he: 'אחרי היחידות הראשונות, שימו שיר או סדרה בשפה. תתחילו לתפוס מילים שתרגלתם כאן.' },
];

export const SCENARIOS = [
  { en: 'Free small talk, getting to know each other', he: 'שיחת חולין חופשית' },
  { en: 'Ordering at a café', he: 'הזמנה בבית קפה' },
  { en: 'Introducing yourself to someone new', he: 'היכרות עם מישהו חדש' },
  { en: 'Asking for directions in the street', he: 'בקשת הכוונה ברחוב' },
  { en: 'Making plans with a friend for the weekend', he: 'תכנון סוף שבוע עם חבר' },
];

export function t(key, vars) {
  const row = S[key];
  if (!row) return key;
  let out = row[state.ui === 'he' ? 1 : 0];
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
}

export const KEYS = Object.keys(S);
