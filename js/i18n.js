// Interface strings: [English, Hebrew]. The core strings are here; each feature package keeps its own in
// js/strings/<pkg>.js (same shape), merged below so that t() serves them all.

import { state } from './store.js';
import listen from './strings/listen.js';
import talk from './strings/talk.js';
import sounds from './strings/sounds.js';
import numbers from './strings/numbers.js';
import kit from './strings/kit.js';
import me from './strings/me.js';
import reading from './strings/reading.js';
import walk from './strings/walk.js';
import fluency from './strings/fluency.js';
import reference from './strings/reference.js';
import progress2 from './strings/progress2.js';
import checkpoint from './strings/checkpoint.js';
import engine from './strings/engine.js';

const S = {
  // navigation
  navHome: ['Today', 'היום'],
  navCourse: ['Course', 'קורס'],
  navProgress: ['Progress', 'התקדמות'],
  navTutor: ['Tutor', 'מורה'],
  navSettings: ['Settings', 'הגדרות'],
  navMain: ['Main', 'ראשי'],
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
  courseSize: ['{units} units · {items} words and phrases', '{units} יחידות · {items} מילים וביטויים'],
  obProfile: ['What can you already do in {lang}?', 'מה אתם כבר יודעים ב{lang}?'],
  obProfileSub: ['Starting from zero? Leave everything on "Not yet".', 'מתחילים מאפס? השאירו הכול על "עדיין לא".'],
  obProfileSubPreset: ['This track assumes you already understand the spoken language. Adjust if that is not you.', 'המסלול הזה מניח שאתם כבר מבינים את השפה המדוברת. שנו אם זה לא המצב.'],
  obFromZero: ['I\'m starting from zero', 'מתחילים מאפס'],
  obFromZeroSub: ['From the very first words.', 'מהמילים הראשונות.'],
  obKnowSome: ['I already know some', 'כבר יודעים קצת'],
  obKnowSomeSub: ['Say what, and the app skips it.', 'סמנו מה, והאפליקציה תדלג על זה.'],
  obProfileHint: ['The app practises what you lack and skips what you already have. You can change this any time in Settings.', 'האפליקציה מתרגלת את מה שחסר לכם ומדלגת על מה שכבר יש. אפשר לשנות בכל רגע בהגדרות.'],
  obMinutes: ['How much time per day?', 'כמה זמן ביום?'],
  obMinutesSub: ['Pick what you will really do every day. Short and daily beats long and rare.', 'בחרו מה שבאמת תעשו כל יום. קצר ויומי עדיף על ארוך ונדיר.'],
  obMinutesHint: ['You can always keep going after the timer ends.', 'תמיד אפשר להמשיך אחרי שהזמן נגמר.'],
  nMin: ['{n} min', '{n} דק׳'],
  obStart: ['Start learning', 'מתחילים'],
  lvl0: ['Not yet', 'עדיין לא'],
  lvl1: ['A bit', 'קצת'],
  lvl2: ['Well', 'טוב'],
  sk_listen: ['Listening', 'הקשבה'],
  sk_read: ['Reading', 'קריאה'],
  sk_speak: ['Speaking', 'דיבור'],
  sk_write: ['Writing', 'כתיבה'],
  skd_listen: ['I understand when people talk', 'להבין כשמדברים'],
  skd_read: ['I can read it', 'לקרוא את הכתוב'],
  skd_speak: ['I can say what I want', 'לומר את מה שרוצים'],
  skd_write: ['I can spell and write it', 'לאיית ולכתוב'],

  // home
  addLang: ['Add a language', 'הוספת שפה'],
  startSession: ['Start today\'s {n} minutes', 'להתחיל את {n} הדקות של היום'],
  startContinue: ['Continue today\'s session', 'להמשיך את התרגול של היום'],
  startExtra: ['Practise a bit more', 'לתרגל עוד קצת'],
  continueTo: ['Continue to {n} minutes', 'להמשיך עד {n} דקות'],
  todayBy: ['Today: {list}', 'היום: {list}'],
  minLang: ['{n} min {lang}', '{n} דק׳ {lang}'],
  slowNew: ['Reviews fill your {min} minutes now, so about one new item a day gets in. With {longer} minutes: about {n} today.', 'החזרות ממלאות עכשיו את {min} הדקות, אז נכנס בערך פריט חדש אחד ביום. עם {longer} דקות: בערך {n} היום.'],
  slowPile: ['Reviews fill your practice time right now, so about one new item a day gets in until the pile shrinks. That is normal after a fast start: the reviews are what keeps the earlier words.', 'החזרות ממלאות עכשיו את זמן התרגול, אז נכנס בערך פריט חדש אחד ביום עד שהערימה תקטן. זה רגיל אחרי התחלה מהירה: החזרות הן מה ששומר את המילים הקודמות.'],
  slowTry: ['{longer} minutes today', '{longer} דקות היום'],
  goalMet: ['Today\'s goal is done. Anything more is a bonus.', 'היעד של היום הושלם. כל השאר בונוס.'],
  allDone: ['Today\'s plan is done. Extra practice is optional.', 'התוכנית של היום הושלמה. תרגול נוסף הוא בונוס, לא חובה.'],
  ofMin: ['of {n} min', 'מתוך {n} דק׳'],
  streak0: ['Start your streak today', 'מתחילים רצף היום'],
  streak1: ['1 day in a row', 'יום אחד ברצף'],
  streakN: ['{n} days in a row', '{n} ימים ברצף'],
  dueNow: ['to review', 'לחזרה'],
  newLeft: ['new items left', 'פריטים חדשים שנותרו'],
  newToday: ['new today', 'חדשים היום'],
  trainOne: ['Train one skill', 'אימון ממוקד'],
  drill_listen: ['Listening', 'הקשבה'],
  drill_read: ['Reading', 'קריאה'],
  drill_readAloud: ['Read aloud', 'קריאה בקול'],
  drill_speak: ['Speaking', 'דיבור'],
  drill_write: ['Writing', 'כתיבה'],
  drill_weak: ['Weak spots', 'נקודות חולשה'],
  nItems: ['{n} ready', '{n} זמינים'],
  drillEmpty: ['Nothing yet', 'אין עדיין'],
  noVoice: ['This device has no {lang} voice installed, so listening exercises will be silent. Install one in your phone\'s text-to-speech settings, or turn sound off in the session.', 'במכשיר הזה לא מותקן קול ב{lang}, ולכן תרגילי ההקשבה יהיו שקטים. התקינו קול בהגדרות הקראת הטקסט של הטלפון, או כבו את הקול בזמן התרגול.'],
  whyTitle: ['Why it works', 'למה זה עובד'],
  howWorks: ['How this app teaches', 'איך האפליקציה מלמדת'],

  // session
  sessionTitle: ['Practice', 'תרגול'],
  sessionProgress: ['Time practised in this session', 'הזמן שתורגל בתרגול הזה'],
  keySpace: ['Space', 'רווח'],
  keyBackspace: ['Delete a letter', 'מחיקת אות'],
  tAudio: ['Sound', 'קול'],
  tMic: ['Microphone', 'מיקרופון'],
  audioOn: ['Sound on', 'הקול פעיל'],
  audioOff: ['Sound off for today — listening exercises become reading', 'הקול כבוי להיום — תרגילי הקשבה יהפכו לקריאה'],
  micOn: ['Speaking exercises on', 'תרגילי דיבור פעילים'],
  micOff: ['Speaking off for today — it comes back tomorrow', 'הדיבור כבוי להיום — הוא יחזור מחר'],
  setAudio: ['Sound', 'קול'],
  setAudioSub: ['Off: listening exercises become reading. Sound turned off during practice stays off for that day only.', 'כבוי: תרגילי ההקשבה הופכים לקריאה. צליל שמכבים באמצע תרגול נשאר כבוי רק לאותו היום.'],
  setMic: ['Speaking exercises', 'תרגילי דיבור'],
  setMicSub: ['Off: you answer in writing instead of aloud.', 'כבוי: עונים בכתב במקום בקול.'],
  homeMicOff: ['Speaking is off for today. Speaking aloud is what makes the words come out in a real conversation.', 'הדיבור כבוי להיום. לדבר בקול זה מה שגורם למילים לצאת בשיחה אמיתית.'],
  homeMicOn: ['Turn it back on', 'להפעיל מחדש'],
  patternAgain: ['Reminder', 'תזכורת'],
  freeTitle: ['Your own answer', 'תשובה משלכם'],
  freeYes: ['It fits', 'מתאים'],
  freeNo: ["It doesn't fit", 'לא מתאים'],
  newPattern: ['New pattern', 'דפוס חדש'],
  gotIt: ['Got it', 'הבנתי'],
  patMore: ['More about this', 'עוד על זה'],
  bankLabel: ['Words to tap into your answer', 'מילים להקשה לתוך התשובה'],
  newItem: ['New', 'חדש'],
  asIn: ['In a word:', 'במילה:'],
  freeAnswer: ['The app cannot check free answers. Compare yours with these and say honestly whether it fits.', 'האפליקציה לא יכולה לבדוק תשובות חופשיות. השוו את שלכם לאלה ואמרו בכנות אם היא מתאימה.'],
  startSooner: ['Right — next time try to start sooner. In a conversation the words need to come quickly.', 'נכון — בפעם הבאה נסו להתחיל מהר יותר. בשיחה המילים צריכות לבוא מהר.'],
  sayAloud: ['Listen, then say it out loud twice.', 'הקשיבו, ואז אמרו בקול פעמיים.'],
  lookLetter: ['Look at the shape and say the sound.', 'הסתכלו על הצורה ואמרו את הצליל.'],
  canReadIt: ['I can already read this', 'את זה כבר קל לי לקרוא'],
  knowIt: ['I already know this', 'זה כבר מוכר לי'],
  again: ['Again — missed earlier', 'שוב — טעיתם בזה קודם'],
  whatHear: ['What does it mean?', 'מה זה אומר?'],
  whatMean: ['What does it mean?', 'מה זה אומר?'],
  whatSound: ['What sound does this letter make?', 'איזה צליל יש לאות הזאת?'],
  whichLetter: ['Which letter is it?', 'איזו אות זו?'],
  typeHear: ['Type what you hear', 'כתבו את מה ששמעתם'],
  fillGap: ['Fill in the missing word', 'השלימו את המילה החסרה'],
  writeIn: ['Write it in {lang}', 'כתבו ב{lang}'],
  sayIn: ['Say it in {lang}', 'אמרו ב{lang}'],
  dontKnow: ['I don\'t know', 'אין לי מושג'],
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
  almostAccent: ['Counted — mind the accent', 'נחשב נכון — שימו לב לסימן שעל האות (אקסנט)'],
  almostTypo: ['Counted — just a typo', 'נחשב נכון — רק שגיאת הקלדה'],
  notQuite: ['Not quite', 'לא בדיוק'],
  hereItIs: ['Here it is', 'הנה התשובה'],
  yourAnswer: ['You:', 'כתבתם:'],
  heard: ['Heard:', 'נשמע:'],
  wasRight: ['My answer was right', 'התשובה שלי הייתה נכונה'],
  explain: ['Explain my mistake', 'הסבר על הטעות'],
  thinking: ['Thinking…', 'חושב…'],
  aiError: ['The tutor couldn\'t answer.', 'המורה לא הצליח לענות.'],
  aiBadKey: ['The API key was rejected. Check it in Settings.', 'מפתח ה-API נדחה. בדקו אותו בהגדרות.'],
  aiOffline: ['No connection — the tutor needs the internet.', 'אין חיבור — המורה צריך אינטרנט.'],
  aiModel: ['This model is not available with your key. Choose another one in Settings.', 'המודל הזה לא זמין עם המפתח שלכם. בחרו מודל אחר בהגדרות.'],
  aiCredit: ['Your Anthropic account has no credit left.', 'בחשבון Anthropic שלכם לא נשאר קרדיט.'],
  aiBusy: ['Too many requests right now, or the account has reached its limit. Try again in a minute.', 'יותר מדי בקשות כרגע, או שהחשבון הגיע למגבלה שלו. נסו שוב בעוד דקה.'],
  aiDown: ['The AI service is having trouble right now. Try again later.', 'שירות הבינה המלאכותית נתקל כרגע בבעיה. נסו שוב מאוחר יותר.'],
  aiRefused: ['The tutor declined that message. Try another one.', 'אי אפשר לענות על ההודעה הזאת. נסו הודעה אחרת.'],
  sessionDone: ['Session complete', 'התרגול הושלם'],
  emptyDaily: ['All caught up. Nothing is due right now.', 'סיימתם הכול. אין כרגע על מה לחזור.'],
  emptyFocus: ['Nothing to drill here yet. Do a daily session first.', 'אין עדיין מה לתרגל כאן. התחילו בתרגול היומי.'],
  sMinutes: ['minutes', 'דקות'],
  sExercises: ['exercises', 'תרגילים'],
  sAccuracy: ['right first time', 'נכון בניסיון ראשון'],
  sNew: ['new items', 'פריטים חדשים'],
  toReview: ['Worth another look', 'כדאי לחזור עליהם'],
  tomorrow: ['Waiting for tomorrow: {n} reviews', 'מחכות למחר: {n} חזרות'],
  keepGoing: ['5 more minutes', 'עוד 5 דקות'],
  nothingMore: ['There is nothing left to practise right now.', 'לא נשאר כרגע מה לתרגל.'],

  // course
  courseLead: ['Each unit teaches one pattern. Open a unit to read it and hear every item.', 'כל יחידה מלמדת דפוס אחד. פתחו יחידה כדי לקרוא עליו ולשמוע כל פריט.'],
  skipUnit: ['I know this unit — skip it', 'היחידה מוכרת לי — לדלג'],
  skipConfirm: ['Mark all of "{title}" as known? You will only see it again in occasional reviews.', 'לסמן את כל היחידה "{title}" כידועה? תראו אותה שוב רק מדי פעם, בחזרות.'],
  skipped: ['Unit marked as known', 'היחידה סומנה כידועה'],
  stNew: ['Not started', 'עוד לא נלמד'],
  stLearning: ['Learning', 'בלמידה'],
  stSolid: ['In long-term memory', 'בזיכרון לטווח ארוך'],

  // progress
  pMet: ['met', 'שפגשתם'],
  ofN: ['of {n}', 'מתוך {n}'],
  pSolid: ['in long-term memory', 'בזיכרון לטווח ארוך'],
  pSolidSub: ['stable for 3+ weeks', 'יציב 3 שבועות ומעלה'],
  pRetention: ['retention', 'שימור'],
  pRetentionSub: ['reviews remembered, 30 days', 'חזרות מוצלחות, 30 יום'],
  pHours: ['hours practised', 'שעות תרגול'],
  pMinutes: ['minutes practised', 'דקות תרגול'],
  pStreak: ['{n}-day streak', 'רצף של {n} ימים'],
  pSkills: ['Skills', 'מיומנויות'],
  pSkillsHint: ['How often you got each kind of exercise right in your last 50 tries. This is practice accuracy, not how you would do in a real conversation.', 'באיזו תדירות צדקתם בכל סוג תרגיל ב-50 הניסיונות האחרונים. זה דיוק בתרגול, לא איך תסתדרו בשיחה אמיתית.'],
  nAttempts: ['{n} attempts', '{n} ניסיונות'],
  notYetPractised: ['not practised yet', 'עוד לא תרגלתם'],
  pActivity: ['Last 12 weeks', '12 השבועות האחרונים'],
  less: ['less', 'פחות'],
  more: ['more', 'יותר'],
  pForecast: ['Reviews coming up', 'חזרות קרובות'],
  pUnits: ['Units', 'יחידות'],
  pUnitsHint: ['Light bar: items you have met. Dark bar: how firmly they are remembered.', 'פס בהיר: פריטים שכבר למדתם. פס כהה: עד כמה הם מבוססים בזיכרון.'],
  pWeak: ['Hardest for you', 'הכי קשה לכם'],

  // tutor
  tutorOff: ['The tutor is an optional AI conversation partner that talks with you using the words you have learned, and corrects your sentences.', 'המורה הוא שותף שיחה אופציונלי מבוסס בינה מלאכותית, שמדבר איתכם במילים שלמדתם ומתקן את המשפטים שלכם.'],
  tutorOffHint: ['It needs your own Anthropic API key and an internet connection. Everything else in the app works without it.', 'הוא דורש מפתח API אישי של Anthropic וחיבור לאינטרנט. כל שאר האפליקציה עובד בלעדיו.'],
  openSettings: ['Add a key in Settings', 'הוספת מפתח בהגדרות'],
  goSettings: ['Open Settings', 'פתיחת ההגדרות'],
  tutorPick: ['Pick a situation to start a conversation.', 'בחרו סיטואציה כדי להתחיל שיחה.'],
  storyPlayPart: ['Play a part', 'לשחק תפקיד'],
  talkTutor: ['Talk with the tutor', 'לשוחח עם המורה'],
  replayStory: ['Replay a conversation', 'לחזור על שיחה'],
  writeBack: ['Write back', 'לכתוב תשובה'],
  writeBackLead: ['A message is there to be answered: write a reply, and the tutor corrects your spelling.', 'הודעה נועדה לתשובה: כתבו תשובה, והמורה יתקן את האיות.'],
  writeBackAll: ['Show the whole message', 'להציג את כל ההודעה'],
  writeBackLess: ['Show less', 'להציג פחות'],
  writeBackTo: ['You are answering:', 'אתם עונים ל:'],
  tutorNew: ['New situation', 'סיטואציה חדשה'],
  tutorPickScript: ['Pick a situation and chat by text message. Every spelling mistake is corrected, with the rule behind it.', 'בחרו סיטואציה וכתבו הודעות. כל שגיאת כתיב מתוקנת, עם הכלל שמאחוריה.'],
  tutorPlaceholder: ['Answer in {lang}…', 'ענו ב{lang}'],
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
  setStrict: ['Strict accents', 'הקפדה על הסימנים שעל האותיות'],
  setStrictSub: ['Count a missing accent mark (á, ñ…) as a mistake', 'סימן חסר על אות (á, ñ…) ייחשב כטעות'],
  setAi: ['AI tutor (optional)', 'מורה מבוסס בינה מלאכותית (אופציונלי)'],
  setAiSub: ['Paste an Anthropic API key to unlock conversation practice and mistake explanations. The key stays on this device and is only sent to Anthropic. Usage is billed to your account.', 'הדביקו מפתח API של Anthropic כדי לפתוח תרגול שיחה והסברי טעויות. המפתח נשמר במכשיר הזה בלבד ונשלח רק ל-Anthropic. השימוש מחויב בחשבון שלכם.'],
  setModel: ['Model', 'מודל'],
  setData: ['Your data', 'הנתונים שלכם'],
  setDataSub: ['Progress is stored only on this device. Export a backup to move it to another phone or keep it safe.', 'ההתקדמות נשמרת במכשיר הזה בלבד. אפשר לייצא גיבוי כדי להעביר אותה לטלפון אחר או לשמור עליה.'],
  export: ['Export backup', 'ייצוא גיבוי'],
  import: ['Import backup', 'ייבוא גיבוי'],
  imported: ['Backup restored', 'הגיבוי שוחזר'],
  importBad: ['That file is not a valid backup.', 'הקובץ אינו גיבוי תקין.'],
  reset: ['Erase everything', 'מחיקת הכול'],
  resetConfirm: ['Erase all progress and settings on this device? This cannot be undone.', 'למחוק את כל ההתקדמות וההגדרות במכשיר הזה? אי אפשר לבטל את הפעולה.'],

  // motivation
  points: ['points', 'נקודות'],
  levelN: ['Level {n}', 'רמה {n}'],
  toNext: ['{n} points to level {m}', 'עוד {n} נקודות לרמה {m}'],
  sPoints: ['points earned', 'נקודות שנצברו'],
  levelUp: ['You reached level {n}', 'הגעתם לרמה {n}'],
  pointsHint: ['Points come from recalling, not tapping: typing or saying a sentence from memory earns the most, and remembering something after a long gap earns a bonus.', 'נקודות מקבלים על שליפה מהזיכרון, לא על הקשות: הקלדה או אמירה של משפט מהזיכרון שווה הכי הרבה, וזכירה אחרי הפסקה ארוכה מזכה בבונוס.'],
  weekTitle: ['Last 7 days', '7 הימים האחרונים'],
  dDone: ['practised', 'תורגל'],
  dRest: ['rest day', 'יום מנוחה'],
  dMissed: ['missed', 'הוחמץ'],
  dToday: ['today', 'היום'],
  restNote: ['One missed day a week counts as a rest day and keeps your streak.', 'יום אחד שמפספסים בשבוע נחשב יום מנוחה ולא שובר את הרצף.'],
  streakSave: ['Practise today to keep your streak going.', 'תרגלו היום כדי לשמור על הרצף.'],
  bestStreak: ['Best streak', 'שיא רצף'],
  totalDays: ['Days practised', 'ימי תרגול'],
  nDays: ['{n} days', '{n} ימים'],
  milestonesTitle: ['Milestones', 'אבני דרך'],
  newMilestone: ['New milestone', 'אבן דרך חדשה'],
  noMilestones: ['Your first milestone arrives after your first session.', 'אבן הדרך הראשונה תגיע אחרי התרגול הראשון.'],
  m_met: ['{n} words and phrases met', 'פגשתם {n} מילים וביטויים'],
  m_solid: ['{n} items in long-term memory', '{n} פריטים בזיכרון לטווח ארוך'],
  m_streak: ['{n}-day streak', 'רצף של {n} ימים'],
  m_days: ['{n} days of practice', '{n} ימי תרגול'],
  m_days1: ['First session done', 'התרגול הראשון הושלם'],
  m_hours: ['{n} hours of practice', '{n} שעות תרגול'],
  m_hours1: ['First full hour of practice', 'שעת תרגול מלאה ראשונה'],
  m_level: ['Level {n}', 'רמה {n}'],
  m_unit: ['Unit {n}: every item met — {title}', 'יחידה {n}: פגשתם את כל הפריטים — {title}'],
  planTitle: ['When will you practise?', 'מתי תתרגלו?'],
  planSub: ['People who tie a new habit to something they already do every day tend to keep it up better than people who rely on remembering.', 'כשמצמידים הרגל חדש למשהו שכבר עושים כל יום, מתמידים בו יותר מאשר כשסומכים על הזיכרון.'],
  cue_coffee: ['After my morning coffee', 'אחרי הקפה של הבוקר'],
  cue_commute: ['On my commute', 'בדרך לעבודה'],
  cue_lunch: ['After lunch', 'אחרי ארוחת הצהריים'],
  cue_evening: ['After dinner', 'אחרי ארוחת הערב'],
  cue_bed: ['Before bed', 'לפני השינה'],
  planTime: ['Reminder time', 'שעת התזכורת'],
  planAdd: ['Add reminder to calendar', 'הוספת תזכורת יומית ליומן'],
  planAdded: ['Open the downloaded file to add the reminder to your calendar.', 'פתחו את הקובץ שירד כדי להוסיף את התזכורת ליומן.'],
  planHome: ['Your plan: {cue}', 'התוכנית שלכם: {cue}'],
  planSet: ['Plan when to practise', 'לתכנן מתי לתרגל'],
  planSkip: ['Not now', 'לא עכשיו'],
  reminderTitle: ['Daber: {n} minutes of {lang}', '{n} דקות של {lang} ב-Daber'],
  setPlan: ['Your practice plan', 'תוכנית התרגול שלכם'],

  // stories
  storyTalk: ['Conversation', 'שיחה'],
  storyText: ['Reading', 'קריאה'],
  storyNew: ['known words, new sentences', 'מילים מוכרות, משפטים חדשים'],
  storyListen: ['Listen to the whole thing. There is no text yet — just follow what happens. Listen as often as you like.', 'הקשיבו עד הסוף. עדיין אין טקסט — רק נסו לעקוב אחרי מה שקורה. אפשר להקשיב כמה פעמים שרוצים.'],
  storyReadHint: ['Read it through. No translation yet.', 'קראו עד הסוף. עדיין בלי תרגום.'],
  storyPlay: ['Play', 'השמעה'],
  storyReadInstead: ['Read it instead', 'לקרוא במקום להקשיב'],
  storyToQuestions: ['To the questions', 'לשאלות'],
  storyQ: ['Question {i} of {n}', 'שאלה {i} מתוך {n}'],
  storyScore: ['{ok} of {n} answers right', '{ok} מתוך {n} תשובות נכונות'],
  storyShadow: ['Now with the text. Tap a line to hear it, then say it after the voice.', 'עכשיו עם הטקסט. הקישו על שורה כדי לשמוע אותה, ואז חזרו עליה בקול.'],
  storyOpen: ['Conversation', 'שיחה'],
  storyOpenText: ['Reading text', 'טקסט לקריאה'],
  noSound: ['No voice available — showing the text instead.', 'אין קול זמין — הטקסט מוצג במקומו.'],
  sStory: ['comprehension questions', 'שאלות הבנה'],

  lastBackup: ['Last backup: {date}', 'גיבוי אחרון: {date}'],
  noBackup: ['No backup saved yet.', 'עוד לא נשמר גיבוי.'],
  backupNudge: ['Your progress lives only on this phone. Save a backup file now and then, so a lost or reset phone does not take it with it.', 'ההתקדמות שלכם שמורה רק בטלפון הזה. שמרו מדי פעם קובץ גיבוי, כדי שטלפון שאבד או אופס לא ייקח אותה איתו.'],
  backupNow: ['Save a backup', 'לשמור גיבוי'],
  unsaved: ['Progress is not being saved on this device (private browsing or storage blocked). Save a backup before you close the app.', 'ההתקדמות לא נשמרת במכשיר הזה (גלישה פרטית או שהאחסון חסום). שמרו גיבוי לפני שסוגרים את האפליקציה.'],
  soundIsOff: ['Sound is off — tap to turn it on', 'הקול כבוי — הקישו כדי להפעיל'],
  plSoundOff: ['Sound is off, so there is nothing to listen to here. You can turn it on in Settings.', 'הקול כבוי, אז אין כאן מה לשמוע. אפשר להפעיל אותו בהגדרות.'],
  comebackLong: ['It has been a while', 'עבר זמן'],
  setVoiceLoading: ['Looking for voices on this device…', 'מחפשים קולות במכשיר…'],
  hideRule: ['Hide the rule', 'להסתיר את הכלל'],
  showMeaning: ['Show the meaning', 'להראות את הפירוש'],
  recallHint: ['Say to yourself what it means, then check.', 'אמרו לעצמכם מה זה אומר, ואז בדקו.'],
  micRefused: ['The microphone is not allowed, so say it aloud and check yourself. You can allow it in the browser settings.', 'אין הרשאה למיקרופון, אז אמרו בקול ובדקו בעצמכם. אפשר לאשר אותו בהגדרות הדפדפן.'],
  micNetwork: ['Speech recognition needs an internet connection. Say it aloud and check yourself.', 'זיהוי הדיבור צריך חיבור לאינטרנט. אמרו בקול ובדקו בעצמכם.'],
  sMinutes1: ['minute', 'דקה'],
  sNew1: ['new item', 'פריט חדש'],
  sExercises1: ['exercise', 'תרגיל'],
  youPicked: ['You picked:', 'בחרתם:'],
  ruleOf: ['Rule · unit {n}', 'הכלל · יחידה {n}'],
  hoursMin: ['{h} h {m} min', '{h} שע׳ {m} דק׳'],
  newChat: ['Start a new conversation? This one will be cleared.', 'להתחיל שיחה חדשה? השיחה הזאת תימחק.'],
  soundOffNow: ['Turn sound off for now', 'לכבות את הקול בינתיים'],
  drillsLater: ['Single-skill drills open after your first session.', 'אימונים ממוקדים ייפתחו אחרי התרגול הראשון.'],
  startShort: ['Start with 3 minutes', 'להתחיל ב-3 דקות'],
  fullSession: ['Do the full {n} minutes', 'לתרגל את כל {n} הדקות'],
  sessionOptions: ['Sound and speaking', 'קול ודיבור'],
  sayAgain: ['Say it again', 'לומר שוב'],
  optsHint: ['Off here means off for today; Settings has the lasting switches.', 'כיבוי כאן הוא להיום בלבד; את ההגדרה הקבועה משנים בהגדרות.'],
  pTime: ['practised', 'תרגול'],
  practiseWeak: ['Practise weak spots', 'לתרגל נקודות חולשה'],
  answerIn: ['Answer in {lang}', 'ענו ב{lang}'],
  showQuestion: ['Show the question', 'להראות את השאלה'],
  couldAnswer: ['You could answer:', 'אפשר לענות:'],
  youWrote: ['You wrote:', 'כתבתם:'],
  youSaid: ['You said:', 'אמרתם:'],
  storyHearAgain: ['Hear the conversation again', 'לשמוע שוב את השיחה'],
  storyAnswerHere: ['the answer is here', 'כאן התשובה'],
  storyRolesLead: ['Now say it yourself: pick a part', 'עכשיו אתם מדברים: בחרו תפקיד'],
  storyBe: ['Be {who}', 'להיות {who}'],
  storyRoleHint: ['You are {who}. The others speak; at your turn you see the meaning — say the line.', 'אתם {who}. האחרים מדברים; כשמגיע תורכם מופיע הפירוש — אמרו את השורה.'],
  storyRoleDone: ['Your lines: {ok} of {n} said right.', 'השורות שלכם: {ok} מתוך {n} נאמרו נכון.'],
  storySayIt: ['Say the line aloud, then check yourself.', 'אמרו את השורה בקול, ואז בדקו בעצמכם.'],
  almostSpelling: ['Counted — it sounds right; check the spelling', 'נחשב נכון — זה נשמע נכון; שימו לב לכתיב'],
  pTooEarly: ['Ask again after your first week: the first days are always faster than the pace that follows.', 'כדאי לבדוק שוב אחרי השבוע הראשון: הימים הראשונים תמיד מהירים מהקצב שאחריהם.'],
  pHonestScript: ['Reading and spelling come faster than a new language: you already know the words. Each spelling unit is one rule; once you have met them all, writing messages is mostly practice.', 'קריאה וכתיב באים מהר יותר משפה חדשה: את המילים אתם כבר מכירים. כל יחידת כתיב היא כלל אחד; אחרי שפגשתם את כולם, כתיבת הודעות היא בעיקר עניין של תרגול.'],
  plNothingScript: ['All the alphabet groups have already been checked or started. To skip a spelling unit you already know, open it on the course map and tap "I know this unit — skip it".', 'כל קבוצות האותיות כבר נבדקו או התחילו. כדי לדלג על יחידת כתיב שאתם כבר יודעים, פתחו אותה במפת הקורס והקישו "היחידה מוכרת לי — לדלג".'],
  sessionAllDone: ["That's everything due today", 'זה כל מה שיש להיום'],
  courseFinished: ['You have met everything in this course so far ({n} units). Nothing more is due today — replay a conversation, talk with the tutor, or watch something in the language.', 'פגשתם את כל מה שיש בקורס בינתיים ({n} יחידות). להיום אין עוד חזרות — אפשר לשמוע שוב שיחה, לדבר עם המורה, או לצפות במשהו בשפה.'],
  fromStory: ['From the conversation “{title}”', 'מתוך השיחה „{title}”'],
  hyphenWord: ['[[{w}]] is written with a hyphen.', 'את [[{w}]] כותבים עם מקף.'],
  courseEndsStarter: ['This starter course ends here. To go on, talk with people and listen to real speech; more units may follow.', 'קורס המבוא הזה נגמר כאן. כדי להמשיך — שיחות עם אנשים והאזנה לדיבור אמיתי; ייתכן שיתווספו יחידות.'],
  starter: ['starter course', 'קורס מבוא'],
  courseEnds: ['This is where the course ends for now.', 'כאן הקורס נגמר בינתיים.'],
  ownName: ['Dani stands for you: use your own name — any name is accepted.', 'דני הוא בשבילכם: השתמשו בשם שלכם — כל שם יתקבל.'],
  recUnused: ['Not practised yet — try it', 'עוד לא תרגלתם — כדאי לנסות'],
  recDrill: ['Weakest', 'הכי חלש'],
  readAloud: ['Read it aloud', 'קראו בקול'],
  showRule: ['Show the rule', 'הצגת הכלל'],
  tomorrow1: ['Waiting for tomorrow: 1 review', 'מחכה למחר: חזרה אחת'],
  kbdSystem: ['Use my own keyboard', 'מעבר למקלדת של הטלפון'],
  kbdApp: ['Use the on-screen keyboard', 'מעבר למקלדת שבמסך'],
  importConfirm: ['Replace everything on this device with the contents of this backup?', 'להחליף את כל מה שבמכשיר הזה בתוכן הגיבוי?'],
  aPlay: ['Play', 'השמעה'],
  aSlow: ['Play slowly', 'השמעה איטית'],
  plTitleRead: ['What can you already read?', 'מה אתם כבר מצליחים לקרוא?'],
  plTitleKnow: ['What do you already know?', 'מה אתם כבר יודעים?'],
  plLeadRead: ['Read each row to yourself, then listen to check. Mark a row "yes" if you read every word in it correctly — slowly is fine, speed comes with practice. Those letters are skipped and you start with the ones you are missing.', 'קראו כל שורה לעצמכם ואז הקשיבו כדי לבדוק. סמנו "כן" בשורה שבה קראתם נכון את כל המילים — גם לאט זה בסדר, המהירות תבוא עם התרגול. על האותיות האלה נדלג, ותתחילו מאלה שחסרות לכם.'],
  plLeadKnow: ['Each row is the hardest part of one unit. Mark the rows you both understand and could say yourself without effort — those units are skipped.', 'כל שורה היא החלק הקשה ביותר של יחידה אחת. סמנו את השורות שאתם גם מבינים וגם יכולים לומר בעצמכם בלי מאמץ — על היחידות האלה נדלג.'],
  plYes: ['Yes', 'כן'],
  plNo: ['Not yet', 'עדיין לא'],
  plNew: ['New letters here: {x}', 'האותיות החדשות כאן: {x}'],
  plHear: ['Listen to check', 'להקשיב כדי לבדוק'],
  plMeaning: ['Show what it means', 'להראות את הפירוש'],
  plFurther: ['Harder units:', 'יחידות מתקדמות יותר:'],
  plSumNone: ['Nothing marked yet: you start from the beginning.', 'עוד לא סימנתם דבר: תתחילו מההתחלה.'],
  plSum1: ['1 unit will be skipped.', 'נדלג על יחידה אחת.'],
  plSum: ['{k} units will be skipped.', 'נדלג על {k} יחידות.'],
  plStart: ['You start with:', 'תתחילו מהיחידה:'],
  plSumAll: ['That is everything this course has so far.', 'זה כל מה שיש בקורס בינתיים.'],
  plSafety: ['Nothing is lost if you were too optimistic: what you skip comes back after a couple of weeks as a quick check, and anything you miss then returns to normal practice.', 'לא קרה כלום אם הייתם אופטימיים מדי: מה שמדלגים עליו חוזר אחרי כשבועיים לבדיקה קצרה, ומה שלא תזכרו אז יחזור לתרגול רגיל.'],
  plApply: ['Skip what I marked', 'לדלג על מה שסימנתי'],
  plDone: ['Units marked as known: {n}', 'יחידות שסומנו כידועות: {n}'],
  plNothing: ['Every unit has already been started, so there is nothing left to check here.', 'כבר התחלתם את כל היחידות, אז לא נשאר כאן מה לבדוק.'],
  courseCheck: ['Already know some of this? Check and skip', 'כבר יודעים חלק מזה? בדיקה ודילוג'],
  allAdded: ['You have already added every language.', 'כבר הוספתם את כל השפות.'],
  // a course is downloaded the first time it is opened (js/courses.js loadCourse), and kept for offline use
  loadingCourse: ['Loading the {lang} course…', 'טוענים את הקורס ב{lang}…'],
  loadFailTitle: ['The {lang} course did not load', 'הקורס ב{lang} לא נטען'],
  loadFailBody: ['A language is downloaded the first time you open it, and works offline after that. Connect to the internet and try again.', 'שפה יורדת בפעם הראשונה שפותחים אותה, ואחר כך היא עובדת גם בלי אינטרנט. התחברו לאינטרנט ונסו שוב.'],
  loadFailOther: ['Or carry on with another of your languages:', 'או המשיכו בשפה אחרת שלכם:'],
  tryAgain: ['Try again', 'לנסות שוב'],

  heardRetry: ['Heard: "{heard}". Try once more.', 'נשמע: "{heard}". נסו שוב.'],
  weekMin: ['{n} of {goal} min in 7 days', '{n} מתוך {goal} דק׳ ב-7 ימים'],
  restLeft: ['One rest day is available this week: missing a day will not break your streak.', 'יום מנוחה אחד זמין השבוע: יום שמפספסים לא ישבור את הרצף.'],
  restUsed: ['Rest day used this week — your streak is intact.', 'יום המנוחה של השבוע נוצל — הרצף נשמר.'],
  comebackTitle: ['Welcome back', 'טוב שחזרתם'],
  comebackBody: ['A gap is normal. Start with three minutes of the most overdue reviews; you can keep going afterwards.', 'הפסקה היא דבר רגיל. התחילו בשלוש דקות של החזרות שהכי התעכבו; אחר כך אפשר להמשיך.'],
  comebackGo: ['3-minute catch-up', 'השלמה של 3 דקות'],
  pOutlook: ['Where this is going', 'לאן זה מתקדם'],
  pPace: ['Lately about {n} new items a day. At this pace the rest of this course takes at least {weeks} weeks — new items slow down as reviews build up.', 'לאחרונה בערך {n} פריטים חדשים ביום. בקצב הזה שאר הקורס ייקח לפחות {weeks} שבועות — פריטים חדשים מאטים כשהחזרות מצטברות.'],
  pHonest: ['Ten minutes a day is about 60 hours a year: enough for real beginner progress, not for fluency. Courses that take adults from zero to everyday conversation (A2) plan about 150–260 hours, so extra minutes and listening outside the app both count.', 'עשר דקות ביום הן בערך 60 שעות בשנה: מספיק להתקדמות אמיתית של מתחילים, לא לשטף. קורסים שמביאים מבוגרים מאפס לשיחה יומיומית (A2) מתכננים בערך 150–260 שעות, ולכן גם דקות נוספות וגם הקשבה מחוץ לאפליקציה נחשבות.'],

  // method
  methodLead: ['No hearts, gems or leagues. The choices here follow well-replicated findings from memory research and second-language research, plus some design judgement of our own; where the evidence is thin, this page says so. This app itself has not been tested in a study.', 'בלי לבבות, יהלומים או ליגות. הבחירות כאן נשענות על ממצאים מבוססים ממחקר על זיכרון ועל לימוד שפה שנייה, וגם על שיקול דעת שלנו; איפה שהראיות חלשות, הדף הזה אומר את זה. האפליקציה עצמה עוד לא נבדקה במחקר.'],
  beyondTitle: ['Beyond the app', 'מעבר לאפליקציה'],
  beyondBody: ['Ten focused minutes a day build a real foundation: the core sentences, the sound of the language, and the habit. On their own they will not make you fluent. Conversation is learned by having conversations: once the first units feel easy, talk with a person every week — a tutor, a language partner or a friend, even for 15 minutes — use the sentences you practised here, and ask them to correct you. Fluency also needs many hours of listening, so add shows, songs or podcasts in the language.', 'עשר דקות ממוקדות ביום בונות בסיס אמיתי: משפטי הליבה, הצליל של השפה וההרגל. לבדן הן לא יביאו אתכם לשטף. לנהל שיחה לומדים מתוך שיחות: כשהיחידות הראשונות מרגישות קלות, דברו עם אדם אחר פעם בשבוע — מורה, שותף לשפה או חבר, אפילו רבע שעה — השתמשו במשפטים שתרגלתם כאן, ובקשו שיתקנו אתכם. שטף דורש גם שעות רבות של הקשבה, אז הוסיפו סדרות, שירים או פודקאסטים בשפה.'],
  beyondBodyScript: ['Ten focused minutes a day build a real foundation: the letters, the spelling of words you already say, and the habit. Reading and writing then grow with use: once the first units feel easy, read something short in Russian every day — messages, song lyrics, subtitles — and write a few lines to someone who will write back.', 'עשר דקות ממוקדות ביום בונות בסיס אמיתי: האותיות, האיות של מילים שאתם כבר אומרים, וההרגל. קריאה וכתיבה מתפתחות אחר כך מתוך שימוש: כשהיחידות הראשונות מרגישות קלות, קראו כל יום משהו קצר ברוסית — הודעות, מילים של שירים, כתוביות — וכתבו כמה שורות למישהו שיענה לכם.'],
};

export const METHOD = [
  {
    title: { en: 'Recall instead of recognise', he: 'לשלוף, לא לזהות' },
    body: {
      en: 'Pulling an answer out of your own memory strengthens it more than re-reading it, and usually more than picking it from a list. Producing the sentence yourself also trains exactly what speaking needs. So most exercises make you type or say the sentence; multiple choice is kept for first meetings, for items you have forgotten, and for a few quick reading checks.',
      he: 'שליפה של תשובה מהזיכרון מחזקת אותה יותר מקריאה חוזרת, ובדרך כלל גם יותר מבחירה מתוך רשימה. כשמייצרים את המשפט בעצמכם מתרגלים גם בדיוק את מה שהדיבור דורש. לכן רוב התרגילים דורשים להקליד או לומר את המשפט; שאלות אמריקאיות נשמרות למפגשים הראשונים, לפריטים ששכחתם ולכמה בדיקות קריאה קצרות.',
    },
  },
  {
    title: { en: 'Review just before you forget', he: 'חזרה רגע לפני ששוכחים' },
    body: {
      en: 'Each item has its own memory estimate (FSRS). It comes back when your chance of remembering it has dropped to about 90% — tomorrow, then after days, weeks and months, and sooner if you miss it. Spacing reviews out like this is one of the best-supported findings in learning research.',
      he: 'לכל פריט יש הערכת זיכרון משלו (FSRS). הוא חוזר כשהסיכוי שתזכרו אותו ירד לכ-90% — מחר, אחר כך אחרי ימים, שבועות וחודשים, ומוקדם יותר אם טעיתם. פיזור חזרות כזה הוא אחד הממצאים המבוססים ביותר בחקר הלמידה.',
    },
  },
  {
    title: { en: 'Sentences, not word lists', he: 'משפטים, לא רשימות מילים' },
    // (ROADMAP §2: in the literacy course the words are known already; what grows is what can be read)
    script: {
      title: { en: 'Words you already say, then sentences and texts', he: 'מילים שאתם כבר אומרים, ואז משפטים וטקסטים' },
      body: {
        en: 'Every word here is one you already say. You first read and spell single words, then whole sentences, then short texts and messages that use only the letters and rules you have met, so that reading grows from words you know to real print.',
        he: 'כל מילה כאן היא מילה שאתם כבר אומרים. קודם קוראים ומאייתים מילים בודדות, אחר כך משפטים שלמים, ואז טקסטים והודעות קצרים שמשתמשים רק באותיות ובכללים שכבר פגשתם, כך שהקריאה מתפתחת ממילים מוכרות לטקסט אמיתי.',
      },
    },
    body: {
      en: 'You learn things you can actually say. Every new sentence adds one or two new words to ones you already know, so vocabulary and grammar arrive together, in context, in the order of how useful they are.',
      he: 'לומדים דברים שאפשר באמת לומר. כל משפט חדש מוסיף מילה או שתיים למה שכבר מוכר, כך שאוצר המילים והדקדוק מגיעים יחד, בהקשר, ולפי מידת השימושיות שלהם.',
    },
  },
  {
    title: { en: 'Ears first', he: 'קודם האוזן' },
    script: {
      title: { en: 'Read first, then spell', he: 'קודם קוראים, אחר כך מאייתים' },
      body: {
        en: 'You already understand the language by ear, so every word here is one you can say. You first learn to read it — the letters, then whole words — and then to spell it from dictation. When a spelling rule explains a mistake, it is shown right there.',
        he: 'את השפה אתם כבר מבינים מהאוזן, ולכן כל מילה כאן היא מילה שאתם יודעים לומר. קודם לומדים לקרוא אותה — את האותיות, ואז מילים שלמות — ואחר כך לאיית אותה מהכתבה. כשכלל כתיב מסביר טעות, הוא מופיע מיד.',
      },
    },
    body: {
      en: 'You hear every item, and many exercises are audio only. Understanding speech usually lags behind reading, for classroom and app learners alike, so it gets its own practice here. Device voices are clearer than real speech, so add real recordings once the first units feel easy.',
      he: 'שומעים כל פריט, ותרגילים רבים הם קוליים בלבד. הבנת דיבור מפגרת בדרך כלל אחרי הקריאה, גם אצל מי שלומד בכיתה וגם אצל מי שלומד באפליקציה, ולכן היא מקבלת כאן תרגול משלה. הקולות של המכשיר ברורים יותר מדיבור אמיתי, אז כשהיחידות הראשונות מרגישות קלות, הוסיפו הקלטות אמיתיות.',
    },
  },
  {
    title: { en: 'Out loud', he: 'בקול רם' },
    script: {
      title: { en: 'Read aloud to check', he: 'קוראים בקול כדי לבדוק' },
      body: {
        en: 'Reading aloud shows whether you really read a word or guessed it from its shape. With the microphone on, reading exercises ask you to read the sentence aloud; the microphone checks that the words were recognised.',
        he: 'קריאה בקול מראה אם באמת קראתם מילה או ניחשתם אותה לפי הצורה. כשהמיקרופון פועל, תרגילי הקריאה מבקשים לקרוא את המשפט בקול; המיקרופון בודק שהמילים זוהו.',
      },
    },
    body: {
      en: 'Speaking needs its own practice: you get better at saying sentences by saying them, not only by hearing and reading them. That is why new items ask you to say them aloud twice and speaking exercises ask for the whole sentence from its meaning. The microphone checks that your words were recognised, not your accent.',
      he: 'דיבור צריך תרגול משלו: משתפרים באמירת משפטים כשאומרים אותם, לא רק כששומעים וקוראים אותם. לכן פריטים חדשים מבקשים מכם לומר אותם בקול פעמיים, ותרגילי הדיבור מבקשים את המשפט כולו מתוך המשמעות שלו. המיקרופון בודק שהמילים שלכם זוהו, לא את המבטא.',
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
      en: 'A missed item comes back a few steps later in the same session, up to three times, and again in the next days. You always see exactly which word was off. Items you keep missing are collected under "Weak spots" for targeted drilling.',
      he: 'פריט שפספסתם חוזר כמה צעדים אחר כך באותו תרגול, עד שלוש פעמים, ושוב בימים הבאים. תמיד רואים בדיוק איזו מילה הייתה שגויה. פריטים שחוזרים וטועים בהם נאספים ב"נקודות חולשה" לתרגול ממוקד.',
    },
  },
  {
    title: { en: 'One pattern at a time, then mixed', he: 'דפוס אחד בכל פעם, ואז ערבוב' },
    body: {
      en: 'Each unit explains one grammar or sound pattern in a few lines and then shows it in varied sentences, so you generalise instead of memorising. Reviews then mix all units, so you must recognise which pattern a sentence needs; mixing grammar practice this way has been found to help long-term retention.',
      he: 'כל יחידה מסבירה בכמה שורות דפוס אחד של דקדוק או הגייה, ואז מציגה אותו במשפטים מגוונים, כדי שתכלילו במקום לשנן. בחזרות כל היחידות מתערבבות, כך שצריך לזהות איזה דפוס המשפט דורש; נמצא שערבוב כזה של תרגול דקדוק עוזר לזכירה לטווח ארוך.',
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
      en: 'Memory is built by returning, not by cramming. Ten minutes every day does more than one long session a week. The session is timed, so you can stop without guilt — and nothing here tries to keep you longer than you planned.',
      he: 'זיכרון נבנה מחזרות, לא מלמידה דחוסה. עשר דקות כל יום עושות יותר מתרגול ארוך אחד בשבוע. התרגול מתוזמן, כך שאפשר לעצור בלי רגשות אשם — ושום דבר כאן לא מנסה להשאיר אתכם יותר ממה שתכננתם.',
    },
  },
];

METHOD.push(
  {
    title: { en: 'A score that measures learning', he: 'ניקוד שמודד למידה' },
    body: {
      en: 'Points and levels help when they tell you the truth about your progress, and harm when they become the goal. Here you earn most for producing a sentence from memory and for remembering after a long gap, a little for an honest failed attempt, and nothing for skipping. There are no lives to lose and no leagues to chase.',
      he: 'נקודות ורמות עוזרות כשהן משקפות באמת את ההתקדמות, ומזיקות כשהן הופכות למטרה. כאן מרוויחים הכי הרבה על משפט ששלפתם מהזיכרון ועל זכירה אחרי הפסקה ארוכה, מעט על ניסיון אמיתי שלא הצליח, וכלום על דילוג. אין "חיים" לאבד ואין ליגות לרדוף אחריהן.',
    },
  },
  {
    title: { en: 'A streak that forgives', he: 'רצף שיודע לסלוח' },
    body: {
      en: 'In experiments, seeing a broken streak made people less likely to keep going, and being able to repair it softened that; missing a single day does not undo a habit. So one missed day a week counts as a rest day, and your total days and best streak can never be lost.',
      he: 'בניסויים, רצף שנשבר הפחית את הסיכוי שאנשים ימשיכו, והאפשרות לתקן אותו ריככה את ההשפעה; ויום אחד שמפספסים לא מבטל הרגל. לכן יום אחד שמפספסים בשבוע נחשב יום מנוחה, וסך ימי התרגול ושיא הרצף לעולם לא הולכים לאיבוד.',
    },
  },
  // What ten minutes a day can honestly do (ROADMAP §2): the hours, set against what courses plan for a level.
  {
    title: { en: 'What 10 minutes can do', he: 'מה אפשר לעשות ב-10 דקות' },
    body: {
      en: 'Ten minutes a day is about 60 hours a year. That builds the core phrases, the sounds and the habit. Courses that take adults to everyday conversation (A2) plan 150–260 hours. Add hands-free listening and one conversation a week and, in our judgement, basic everyday conversation is realistic in 12–18 months.',
      he: 'עשר דקות ביום הן בערך 60 שעות בשנה. זה בונה את ביטויי הליבה, את הצלילים ואת ההרגל. קורסים שמביאים מבוגרים לשיחה יומיומית (A2) מתכננים 150–260 שעות. הוסיפו האזנה תוך כדי הליכה או נסיעה ושיחה אחת בשבוע, ולהערכתנו שיחה יומיומית בסיסית אפשרית בתוך 12–18 חודשים.',
    },
    // German takes longer than the 12–18 months of §2 (FSI: about 900 class hours, against 600–750 for the
    // other four): the German course says so.
    course: {
      de: {
        title: { en: 'What 10 minutes can do', he: 'מה אפשר לעשות ב-10 דקות' },
        body: {
          en: 'Ten minutes a day is about 60 hours a year. That builds the core phrases, the sounds and the habit. Courses that take adults to everyday conversation (A2) plan 150–260 hours. Add hands-free listening and one conversation a week and, in our judgement, basic everyday conversation is realistic in 12–18 months in Spanish, French, Italian or Portuguese. German takes longer: language schools for diplomats plan about a third more hours for it than for those languages.',
          he: 'עשר דקות ביום הן בערך 60 שעות בשנה. זה בונה את ביטויי הליבה, את הצלילים ואת ההרגל. קורסים שמביאים מבוגרים לשיחה יומיומית (A2) מתכננים 150–260 שעות. הוסיפו האזנה תוך כדי הליכה או נסיעה ושיחה אחת בשבוע, ולהערכתנו שיחה יומיומית בסיסית אפשרית בתוך 12–18 חודשים בספרדית, בצרפתית, באיטלקית או בפורטוגזית. גרמנית לוקחת יותר זמן: בתי ספר לשפות של דיפלומטים מתכננים לה בערך שליש יותר שעות מאשר לשפות האלה.',
        },
      },
    },
    script: {
      title: { en: 'What 10 minutes can do', he: 'מה אפשר לעשות ב-10 דקות' },
      body: {
        en: 'You already speak Russian; reading and writing need volume, and 10 minutes a day is enough for that. The letters and the main spelling rules take weeks, not years; after that, every text you read makes the next one easier.',
        he: 'אתם כבר מדברים רוסית; קריאה וכתיבה צריכות כמות, ו-10 דקות ביום מספיקות לזה. האותיות וכללי הכתיב העיקריים לוקחים שבועות, לא שנים; אחר כך כל טקסט שקראתם מקל על הבא.',
      },
    },
  },
);

METHOD.unshift({
  title: { en: 'Deliberate practice', he: 'תרגול מכוון' },
  body: {
    en: 'Practice works better with a clear goal for each session, full attention, immediate feedback, and work a little beyond what is already easy — the idea of "deliberate practice" from expertise research, though how much it explains is debated. Every session here is built that way — it starts from your weakest memories, tells you exactly what was wrong the moment you answer, makes an item harder as soon as you get it right, and points you to the skill where you are weakest.',
    he: 'תרגול עובד טוב יותר כשיש מטרה ברורה לכל תרגול, ריכוז מלא, משוב מיידי ועבודה קצת מעבר למה שכבר קל — הרעיון של "תרגול מכוון" מהמחקר על מומחיות, אם כי עד כמה הוא מסביר הצלחה עדיין שנוי במחלוקת. כל תרגול כאן בנוי כך — הוא מתחיל מהזיכרונות החלשים ביותר שלכם, אומר לכם בדיוק מה היה שגוי ברגע שעניתם, מקשה על פריט ברגע שהצלחתם בו, ומפנה אתכם למיומנות שבה אתם הכי חלשים.',
  },
});

METHOD.splice(4, 0, {
  title: { en: 'New sentences from old words', he: 'משפטים חדשים ממילים מוכרות' },
  // (the reading course: a text read, not a conversation heard — and its lines are written, not said)
  script: {
    title: { en: 'New sentences from words you know', he: 'משפטים חדשים ממילים מוכרות' },
    body: {
      en: 'Reading a list of words is not the same as reading. The day after you finish a unit you get a short text in the words and letters you have met: you read it first, answer questions about it, and over the following days its lines come back as sentences you have to write, although they were never taught as items.',
      he: 'לקרוא רשימת מילים זה לא לקרוא באמת. יום אחרי שסיימתם יחידה תקבלו טקסט קצר במילים ובאותיות שכבר פגשתם: קודם קוראים אותו ועונים על שאלות עליו, ובימים שאחר כך השורות שלו חוזרות כמשפטים שצריך לכתוב, אף שלא נלמדו כפריטים.',
    },
  },
  body: {
    en: 'Knowing a list of sentences is not the same as knowing a language. The day after you finish a unit you get a short conversation made only of words you already know: you listen first, answer questions about what happened, and only then see the text. Over the following days its lines come back as sentences you have to write and say without ever having been taught them.',
    he: 'להכיר רשימת משפטים זה לא לדעת שפה. יום אחרי שסיימתם יחידה תקבלו שיחה קצרה שבנויה רק ממילים שאתם כבר מכירים: קודם מקשיבים, עונים על שאלות על מה שקרה, ורק אז רואים את הטקסט. בימים שאחר כך השורות שלה חוזרות כמשפטים שצריך לכתוב ולומר בלי שמישהו לימד אתכם אותם.',
  },
});

export const TIPS = [
  { en: 'Trying to recall an answer — even when you fail — teaches more than reading it again.', he: 'ניסיון להיזכר בתשובה — גם כשנכשלים — מלמד יותר מקריאה חוזרת שלה.' },
  { spoken: true, en: 'Say every answer out loud. Your mouth needs the practice as much as your memory does.', he: 'אמרו כל תשובה בקול. הפה צריך תרגול בדיוק כמו הזיכרון.' },
  { en: 'Forgetting a little between reviews is the point: relearning at that moment is what makes memory last.', he: 'לשכוח קצת בין חזרות זו המטרה: למידה מחדש ברגע הזה היא מה שגורם לזיכרון להחזיק.' },
  { en: 'Do today\'s minutes even on a bad day. A short session keeps hundreds of reviews from piling up.', he: 'עשו את הדקות של היום גם ביום גרוע. תרגול קצר מונע ממאות חזרות להצטבר.' },
  { en: 'Use the hint only after a real attempt. The struggle before the answer is where learning happens.', he: 'השתמשו ברמז רק אחרי ניסיון אמיתי. המאמץ שלפני התשובה הוא המקום שבו הלמידה מתרחשת.' },
  { spoken: true, en: 'Close your eyes on listening exercises. Understanding without text is the skill real conversations need.', he: 'עצמו עיניים בתרגילי הקשבה. הבנה בלי טקסט היא המיומנות ששיחות אמיתיות דורשות.' },
  { spoken: true, en: 'After the first few units, put on a song or a show in the language. You will start catching words you practised here.', he: 'אחרי היחידות הראשונות, שימו שיר או סדרה בשפה. תתחילו לתפוס מילים שתרגלתם כאן.' },
  { spoken: true, en: 'Once a week, talk with a real person in the language — even 15 minutes with a tutor or a friend. Use the sentences you practised and ask to be corrected.', he: 'פעם בשבוע, דברו בשפה עם אדם אמיתי — אפילו רבע שעה עם מורה או חבר. השתמשו במשפטים שתרגלתם ובקשו שיתקנו אתכם.' },
];

export const SCENARIOS = [
  { en: 'Free small talk, getting to know each other', he: 'שיחת חולין חופשית' },
  { en: 'Ordering at a café', he: 'הזמנה בבית קפה' },
  { en: 'Introducing yourself to someone new', he: 'היכרות עם אנשים חדשים' },
  { en: 'Asking for directions in the street', he: 'שואלים ברחוב איך להגיע' },
  { en: 'Making plans with a friend for the weekend', he: 'תכנון סוף שבוע עם חברים' },
];

// A package's key that is already taken keeps the first meaning (a package never silently changes another
// screen's text) and is listed here, so the tests name it.
export const DUPLICATES = [];
const PACKS = { listen, talk, sounds, numbers, kit, me, reading, walk, fluency, reference, progress2, checkpoint, engine };
for (const [pack, rows] of Object.entries(PACKS)) {
  for (const [key, row] of Object.entries(rows || {})) {
    if (key in S) DUPLICATES.push(`${pack}:${key}`);
    else S[key] = row;
  }
}

export function t(key, vars) {
  const row = S[key];
  if (!row) return key;
  let out = row[state.ui === 'he' ? 1 : 0];
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, v);
  return out;
}

export const KEYS = Object.keys(S);
export const STRINGS = S;
export const STRING_PACKS = Object.keys(PACKS);
