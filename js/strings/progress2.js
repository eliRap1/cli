// Interface strings for progress and home honesty, pace and accessibility settings (W2-P, ROADMAP B19-B22).
// { key: [English, Hebrew] }, merged into t() by js/i18n.js. Every key needs both languages (the tests
// check it), and must not already exist elsewhere. Hebrew: natural Israeli Hebrew, gender-neutral where
// possible (plural imperatives, infinitives on buttons).
export default {
  // Progress (B19)
  pListenTaught: ['Listening (taught sentences)', 'הקשבה (משפטים שנלמדו)'],
  p2Total: ['hours with the language', 'שעות עם השפה'],
  p2TotalMin: ['minutes with the language', 'דקות עם השפה'],
  p2TotalSub: ['app {app} · outside {out}', 'באפליקציה {app} · בחוץ {out}'],
  p2TimeTitle: ['Where your time goes', 'לאן הולך הזמן'],
  p2TimeSub: ['The last 7 days.', '7 הימים האחרונים.'],
  p2T_connected: ['Conversations and texts heard', 'שיחות וטקסטים ששמעתם'],
  p2T_connectedRead: ['Texts read', 'טקסטים שקראתם'],
  p2T_open: ['Speaking in your own words', 'דיבור במילים שלכם'],
  p2T_practice: ['Reviews and new items', 'חזרות ופריטים חדשים'],
  p2T_talk: ['Real conversations (logged)', 'שיחות אמיתיות (שרשמתם)'],
  p2T_extra: ['Listening outside the app (logged)', 'האזנה מחוץ לאפליקציה (שרשמתם)'],
  p2Week: ['This week: {t} with {lang}. Kept up for a year, that comes to about {y} hours.', 'השבוע: {t} עם {lang}. בקצב הזה לאורך שנה, זה מצטבר לבערך {y} שעות.'],
  p2Bench: ['Courses that take adults from zero to everyday conversation (A2) plan about 150–260 hours. Time outside the app counts too: log it in the talk kit.', 'קורסים שמביאים מבוגרים מאפס לשיחה יומיומית (A2) מתכננים בערך 150–260 שעות. גם זמן מחוץ לאפליקציה נחשב: רשמו אותו בערכת השיחה.'],
  p2BenchScript: ['Reading grows with volume: every text you read counts, in the app or outside it.', 'קריאה מתפתחת מכמות: כל טקסט שקראתם נחשב, באפליקציה או מחוץ לה.'],
  p2LogOutside: ['Log time outside the app', 'לרשום זמן מחוץ לאפליקציה'],
  p2Mistakes: ['My mistakes', 'הטעויות שלי'],
  p2MistakesSub: ['Your recent wrong answers, next to the right ones.', 'התשובות השגויות האחרונות שלכם, ליד התשובות הנכונות.'],

  // Home (B19)
  hmPhrases: ['phrases you can say now', 'ביטויים שאתם יודעים לומר עכשיו'],
  hmPhrasesScript: ['words and phrases you can write now', 'מילים וביטויים שאתם יודעים לכתוב עכשיו'],
  slowWeeks: ['Reviews fill your {min} minutes now, so about one new item a day gets in. With {longer} minutes a day you would reach unit {n}, {unit}, around {soon} instead of {late}. A rough estimate: reviews grow too.', 'החזרות ממלאות עכשיו את {min} הדקות, אז נכנס בערך פריט חדש אחד ביום. עם {longer} דקות ביום תגיעו ליחידה {n}, {unit}, בסביבות {soon} במקום {late}. הערכה גסה: גם החזרות גדלות.'],

  // Settings: pace (B20), text size (B22), languages (B21)
  setPace: ['Pace', 'קצב'],
  paceSteady: ['Steady', 'יציב'],
  paceFaster: ['Faster', 'מהיר יותר'],
  setPaceSteady: ['Reviews come back while you would still remember about 90% of them.', 'חזרות מגיעות כשעוד הייתם זוכרים בערך 90% מהן.'],
  setPaceFaster: ['More new words; you will forget a few more. Reviews come back at about 85%.', 'יותר מילים חדשות; תשכחו קצת יותר. חזרות מגיעות בערך ב-85%.'],
  setText: ['Text size', 'גודל טקסט'],
  setTextSub: ['For the whole app.', 'לכל האפליקציה.'],
  setCourses: ['Your languages', 'השפות שלכם'],
  setCoursesSub: ['Start a language again from the beginning, or remove it from this device. The other languages are not touched.', 'אפשר להתחיל שפה מחדש, או להסיר אותה מהמכשיר. השפות האחרות לא משתנות.'],
  crItems: ['{n} of {of} items met', '{n} מתוך {of} פריטים'],
  crReset: ['Start again', 'להתחיל מחדש'],
  crRemove: ['Remove', 'להסיר'],
  crResetQ: ['Start {lang} again from the first unit? Its items, reviews, conversations and checkpoints are erased. Your skill levels and your goal stay, and so do your practice days and your streak.', 'להתחיל את {lang} מחדש מהיחידה הראשונה? הפריטים, החזרות, השיחות ונקודות הבדיקה יימחקו. רמות המיומנות והמטרה שלכם יישארו, וגם ימי התרגול והרצף.'],
  crRemoveQ: ['Remove {lang} from this device? All its progress is erased, with the time you logged outside the app for it. Your practice days and your streak stay.', 'להסיר את {lang} מהמכשיר? כל ההתקדמות בה תימחק, יחד עם הזמן שרשמתם עבורה מחוץ לאפליקציה. ימי התרגול והרצף יישארו.'],
  crBackupHint: ['This cannot be undone, but a backup file can bring it all back: save one first.', 'אי אפשר לבטל את זה, אבל קובץ גיבוי יכול להחזיר הכול: כדאי לשמור אחד קודם.'],
  crBackupFirst: ['Save a backup first', 'לשמור גיבוי קודם'],
  crBackupSaved: ['Backup saved', 'הגיבוי נשמר'],
  crResetGo: ['Start {lang} again', 'להתחיל את {lang} מחדש'],
  crRemoveGo: ['Remove {lang}', 'להסיר את {lang}'],
  crResetDone: ['{lang} starts again from the first unit.', '{lang} מתחילה מחדש מהיחידה הראשונה.'],
  crRemoveDone: ['{lang} was removed.', '{lang} הוסרה.'],

  // Onboarding: what each daily time can do (§2)
  obMin5: ['keeps what you know', 'שומרות על מה שכבר יודעים'],
  obMin10: ['steady progress', 'התקדמות יציבה'],
  obMin15: ['noticeably faster', 'מהר יותר באופן מורגש'],
  obMin20: ['noticeably faster, if you can keep it up every day', 'מהר יותר באופן מורגש, אם אפשר להתמיד בזה כל יום'],

  // Accessibility (B22)
  a11yExercise: ['Exercise', 'תרגיל'],
};
