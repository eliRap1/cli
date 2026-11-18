// Interface strings for about me and goal order (W1-K, ROADMAP B9, B25).
// { key: [English, Hebrew] }, merged into t() by js/i18n.js. Every key needs both languages (the tests
// check it), and must not already exist elsewhere. Hebrew: natural Israeli Hebrew, gender-neutral where
// possible (plural imperatives, infinitives on buttons).
export default {
  // ── About me (#/me) ──
  meTitle: ['About me', 'קצת עליי'],
  meLead: ['Optional. It makes the sentences yours: your name in place of “Dani”, your city, and Hebrew that speaks to you as you are.', 'לא חובה. כך המשפטים נהיים שלכם: השם שלכם במקום „דני”, העיר שלכם, ועברית שפונה אליכם כמו שאתם.'],
  meName: ['Your name', 'השם שלכם'],
  meNameSub: ['Shown instead of “Dani” in sentences about you.', 'מופיע במקום „דני” במשפטים עליכם.'],
  meNameEx: ['In {lang}:', 'ב{lang}:'],
  // a name written in another script than the course's: it goes into the meanings, not into the sentences
  meNameLatin: ['Written in these letters, your name goes into the meanings; {lang} sentences keep “Dani”. Write it in Latin letters to see it there too.', 'כשהשם כתוב באותיות האלה הוא מופיע בתרגומים, והמשפטים ב{lang} נשארים עם „דני”. כתבו אותו באותיות לטיניות כדי לראות אותו גם שם.'],
  meNameCyr: ['Written in these letters, your name goes into the meanings; {lang} sentences keep “Dani”. Write it in Cyrillic letters to see it there too.', 'כשהשם כתוב באותיות האלה הוא מופיע בתרגומים, והמשפטים ב{lang} נשארים עם „דני”. כתבו אותו באותיות קיריליות כדי לראות אותו גם שם.'],
  meGender: ['Talk to me as', 'לפנות אליי בתור'],
  meGender_f: ['A woman', 'אישה'],
  meGender_m: ['A man', 'גבר'],
  meGender_x: ['Rather not say', 'בלי לציין'],
  // (no example of one course on every course, IP-m3: the plain line, or with the course's own pair — genderSub below)
  meGenderSub: ['For the sentences a man and a woman say differently, and for the Hebrew prompts. Without it, you practise both forms.', 'בשביל משפטים שגבר ואישה אומרים אחרת, ובשביל הניסוח בעברית. בלי זה מתרגלים את שתי הצורות.'],
  meGenderSubEx: ['For sentences such as “I’m tired” ({f} or {m}) and for the Hebrew prompts. Without it, you practise both forms.', 'בשביל משפטים כמו „אני עייף/ה” ({f} או {m}) ובשביל הניסוח בעברית. בלי זה מתרגלים את שתי הצורות.'],
  meCity: ['City', 'עיר'],
  meCitySub: ['Any city you say is right in “I live in …”.', 'כל עיר שתגידו נחשבת נכונה במשפט „אני גר/ה ב…”.'],
  meJob: ['Work or studies', 'עבודה או לימודים'],
  meJobSub: ['Where a sentence asks for your job, any common job is right, and so is the one you write here in the course’s language.', 'במשפט ששואל על העיסוק שלכם, כל עיסוק נפוץ נחשב נכון, וגם זה שתכתבו כאן בשפת הקורס.'],
  meAge: ['Age', 'גיל'],
  meAgeSub: ['Any age is right in “I am … years old”.', 'כל גיל נחשב נכון במשפט „אני בן/בת …”.'],
  meFamily: ['Family', 'משפחה'],
  meFamilySub: ['For example: married, two children. Only the AI tutor uses it.', 'למשל: נשואים, שני ילדים. רק המורה בבינה מלאכותית משתמש בזה.'],
  meAi: ['Share with the AI tutor', 'שיתוף עם המורה בבינה מלאכותית'],
  meAiSub: ['Off: nothing about you is sent. On: these details go with your tutor conversations, which only happen with an API key.', 'כבוי: שום דבר עליכם לא נשלח. פעיל: הפרטים האלה נשלחים עם השיחות עם המורה, שקורות רק עם מפתח API.'],
  meAiNoKey: ['No key is set, so nothing is sent either way.', 'לא הוגדר מפתח, אז בכל מקרה שום דבר לא נשלח.'],
  meDevice: ['Kept on this device only, and in your backup file if you save one.', 'נשמר רק במכשיר הזה, ובקובץ הגיבוי אם שומרים אחד.'],
  meClear: ['Clear these details', 'מחיקת הפרטים'],
  meClearConfirm: ['Clear your name and the other details?', 'למחוק את השם ואת שאר הפרטים?'],
  meCleared: ['Cleared', 'נמחק'],
  meSettingsSub: ['Your name, your city, and how sentences talk to you.', 'השם, העיר, ואיך המשפטים פונים אליכם.'],
  meEdit: ['Edit', 'עריכה'],
  meOnb: ['About you (optional)', 'קצת עליכם (לא חובה)'],
  meOnbMore: ['City, work and more: Settings, About me.', 'עיר, עבודה ועוד: בהגדרות, ב„קצת עליי”.'],

  // ── Goal and order (#/goal) ──
  glTitle: ['What for?', 'בשביל מה?'],
  glLead: ['Your goal decides which units come first. Change it any time: nothing you have learned is lost.', 'המטרה קובעת אילו יחידות באות קודם. אפשר לשנות אותה בכל רגע, ושום דבר ממה שלמדתם לא הולך לאיבוד.'],
  glOnb: ['What for? (optional)', 'בשביל מה? (לא חובה)'],
  gl_travel: ['Travel', 'טיול'],
  gl_travelSub: ['Getting by on a trip: ordering, numbers, the way, shopping, help. These units come first.', 'להסתדר בטיול: להזמין, מספרים, הדרך, קניות, עזרה. היחידות האלה באות קודם.'],
  gl_social: ['Family and friends', 'משפחה וחברים'],
  gl_socialSub: ['Talking about yourself and the people around you: that is how the course starts anyway.', 'לדבר על עצמכם ועל האנשים סביבכם: ככה הקורס מתחיל בכל מקרה.'],
  gl_work: ['Work', 'עבודה'],
  gl_workSub: ['Everyday conversation first, since talk at work builds on it: the usual order.', 'קודם שיחה יומיומית, כי עליה נבנית גם שיחה בעבודה: הסדר הרגיל.'],
  gl_read: ['Reading and writing', 'קריאה וכתיבה'],
  gl_readSub: ['Letters, spelling rules, then real texts: the usual order.', 'אותיות, כללי כתיב ואז טקסטים אמיתיים: הסדר הרגיל.'],
  gl_none: ['No particular goal', 'בלי מטרה מסוימת'],
  gl_noneSub: ['The usual order of the course.', 'הסדר הרגיל של הקורס.'],
  glDate: ['Trip date (optional)', 'תאריך הטיול (לא חובה)'],
  glDateClear: ['No date', 'בלי תאריך'],
  glUnits: ['Travel units met: {n} of {of}', 'יחידות טיול שפגשתם: {n} מתוך {of}'],
  glShowUnits: ['Show the units', 'הצגת היחידות'],
  glUnitMet: ['met', 'נפגשה'],
  glWorking: ['Working it out…', 'מחשבים…'],
  glAllMet: ['You have met every travel unit. The rest of the course follows.', 'פגשתם את כל יחידות הטיול. מכאן ממשיכים לשאר הקורס.'],
  glPast: ['Your trip date ({date}) has passed. Set a new date, or choose another goal.', 'תאריך הטיול ({date}) כבר עבר. בחרו תאריך חדש או מטרה אחרת.'],
  glMineDone: ['At {min} minutes a day: all {of} travel units by about {date}, before your trip on {trip}.', 'ב-{min} דקות ביום: כל {of} יחידות הטיול עד {date} בערך, לפני הטיול ב-{trip}.'],
  glMineShort: ['At {min} minutes a day: {n} of {of} travel units by your trip on {trip}.', 'ב-{min} דקות ביום: {n} מתוך {of} יחידות הטיול עד הטיול ב-{trip}.'],
  glNeed: ['{min} minutes a day would cover all {of} by about {date}.', '{min} דקות ביום יספיקו לכל ה-{of} עד {date} בערך.'],
  glNone: ['Even {min} minutes a day reaches only {n} of the {of} travel units by {trip}. The most useful come first, so every day counts.', 'גם {min} דקות ביום מגיעות רק ל-{n} מתוך {of} יחידות הטיול עד {trip}. השימושיות ביותר באות ראשונות, אז כל יום נחשב.'],
  glNoDate: ['At {min} minutes a day: all {of} travel units by about {date}.', 'ב-{min} דקות ביום: כל {of} יחידות הטיול עד {date} בערך.'],
  glNoDateYear: ['At {min} minutes a day: {n} of {of} travel units within a year.', 'ב-{min} דקות ביום: {n} מתוך {of} יחידות הטיול בתוך שנה.'],
  glUse: ['Practise {min} minutes a day', 'לתרגל {min} דקות ביום'],
  glUsed: ['Daily time: {min} minutes. You can change it in Settings.', 'הזמן היומי: {min} דקות. אפשר לשנות בהגדרות.'],
  glRows: ['Each daily time', 'לפי זמן יומי'],
  glRow: ['{min} min a day', '{min} דק׳ ביום'],
  glRowAll: ['all by {date}', 'הכול עד {date}'],
  glRowSome: ['{n} of {of} by the trip', '{n} מתוך {of} עד הטיול'],
  glRowYear: ['{n} of {of} in a year', '{n} מתוך {of} בשנה'],
  glYours: ['your time now', 'הזמן שלכם עכשיו'],
  glHow: ['An estimate, not a promise: the app’s own planning, run forward at your pace (about {pace} exercises a minute) with one session every day. Missed days push it back. Meeting a sentence is only the start: the reviews make it stick.', 'הערכה, לא הבטחה: התכנון של האפליקציה עצמה, מורץ קדימה בקצב שלכם (בערך {pace} תרגילים בדקה) עם תרגול אחד בכל יום. ימים שמפספסים דוחים את זה. מפגש ראשון עם משפט הוא רק ההתחלה: החזרות הן שמקבעות אותו.'],
  glUsual: ['The usual order of the course: nothing moves.', 'הסדר הרגיל של הקורס: שום דבר לא זז.'],
  // (the goal screen while a unit moved to the front ("Learn this unit next") is still to learn: it stays first)
  glUsualNext: ['The usual order of the course, after unit {n}, {title}, which you moved to the front.', 'הסדר הרגיל של הקורס, אחרי יחידה {n}, {title}, שהקדמתם לראש הסדר.'],
  glTrackNext: ['Before the travel units: unit {n}, {title}, which you moved to the front.', 'לפני יחידות הטיול: יחידה {n}, {title}, שהקדמתם לראש הסדר.'],
  glFirst: ['These come first', 'אלה באות קודם'],
  // Home (one line, js/views/home.js) and Settings
  glHomeAsk: ['Learning for a trip? Say so, and the travel units come first.', 'לומדים לקראת טיול? ספרו, ויחידות הטיול יבואו קודם.'],
  glHomeSet: ['Choose a goal', 'בחירת מטרה'],
  glHomeTrip: ['Trip on {trip}', 'טיול ב-{trip}'],
  glYourGoal: ['Your goal', 'המטרה שלכם'],

  // ── Moving there (the goal "live": German and French, data/tracks.js) ──
  gl_live: ['Moving there', 'מעבר לגור שם'],
  gl_liveSub: ['Settling in: forms and appointments, where you live, work, the shops, the doctor, the phone, the neighbours. These units come first.', 'להתמקם במקום חדש: טפסים ותורים, איפה גרים, עבודה, קניות, רופא, טלפון ושכנים. היחידות האלה באות קודם.'],
  // (the goal screen and Home with this goal: in place of the travel lines glUnits, glAllMet, glNoDate, glNoDateYear)
  glUnits_live: ['Units for living there met: {n} of {of}', 'יחידות למגורים שם שפגשתם: {n} מתוך {of}'],
  glAllMet_live: ['You have met every unit for living there. The rest of the course follows.', 'פגשתם את כל היחידות למגורים שם. מכאן ממשיכים לשאר הקורס.'],
  glNoDate_live: ['At {min} minutes a day: all {of} units for living there by about {date}.', 'ב-{min} דקות ביום: כל {of} היחידות למגורים שם עד {date} בערך.'],
  glTrackNext_live: ['Before the units for living there: unit {n}, {title}, which you moved to the front.', 'לפני היחידות למגורים שם: יחידה {n}, {title}, שהקדמתם לראש הסדר.'],
  glNoDateYear_live: ['At {min} minutes a day: {n} of {of} units for living there within a year.', 'ב-{min} דקות ביום: {n} מתוך {of} היחידות למגורים שם בתוך שנה.'],

  // ── "Learn this unit next" (the course map, js/views/course.js; js/kit.js learnNext) ──
  // ({list}: unit numbers as the map shows them, "3-5, 9"; {n} with nx…N: how many)
  nxLearn: ['Learn this unit next', 'להקדים את היחידה הזאת'],
  nxWhy0: ['Its new sentences come first in your next sessions; the rest of your order follows.', 'המשפטים החדשים שלה יבואו ראשונים בתרגולים הבאים, ואחריהם שאר הסדר שלכם.'],
  nxWhy1: ['First unit {list}, which it builds on, then this one: your next new sentences come from them.', 'קודם יחידה {list}, שהיא נשענת עליה, ואחר כך היא: המשפטים החדשים הבאים יבואו מהן.'],
  nxWhyN: ['First the {n} units it builds on ({list}), then this one: your next new sentences come from them.', 'קודם {n} היחידות שהיא נשענת עליהן ({list}), ואחר כך היא: המשפטים החדשים הבאים יבואו מהן.'],
  nxAlready: ['It comes next in your order already.', 'היא כבר הבאה בתור.'],
  nxMoved0: ['Moved to the front of your order: its new sentences come next.', 'הוקדמה לראש הסדר שלכם: המשפטים החדשים שלה באים עכשיו.'],
  nxMoved1: ['Moved to the front of your order, after unit {list}, which it builds on.', 'הוקדמה לראש הסדר שלכם, אחרי יחידה {list}, שהיא נשענת עליה.'],
  nxMovedN: ['Moved to the front of your order, after the {n} units it builds on ({list}).', 'הוקדמה לראש הסדר שלכם, אחרי {n} היחידות שהיא נשענת עליהן ({list}).'],
  nxUndo: ['Put it back', 'להחזיר למקומה'],
  nxDone: ['Unit {n} moved to the front.', 'יחידה {n} הוקדמה.'],
  // (a pick past the most kept, js/kit.js NEXT_MAX: the oldest whose unit is still to learn goes back to its place)
  nxDoneBack: ['Unit {n} moved to the front. Unit {m} is back in its place: at most {max} units you moved stay in front.', 'יחידה {n} הוקדמה. יחידה {m} חזרה למקומה: לכל היותר {max} יחידות שהקדמתם נשארות בראש הסדר.'],
  nxUndone: ['Unit {n} is back in its place.', 'יחידה {n} חזרה למקומה.'],
  nxTag: ['moved forward', 'הוקדמה'],
  nxHead: ['Next up: unit {n}, {title}', 'הבאה בתור: יחידה {n}, {title}'],
  nxHeadSub0: ['You moved it to the front; the rest of your order follows.', 'הקדמתם אותה לראש הסדר, ושאר הסדר שלכם בא אחריה.'],
  nxHeadSub1: ['You moved it to the front, after unit {list}, which it builds on.', 'הקדמתם אותה לראש הסדר, אחרי יחידה {list}, שהיא נשענת עליה.'],
  nxHeadSubN: ['You moved it to the front, after the {n} units it builds on that are still to learn ({list}).', 'הקדמתם אותה לראש הסדר, אחרי {n} היחידות שהיא נשענת עליהן ועוד לא נלמדו ({list}).'],
};

// "I'm tired" as a woman and as a man says it, per course, for the line under "Talk to me as" (meGenderSubEx).
// German has no such pair ("Ich bin müde" either way): it gets the plain line.
export const TIRED = { es: ['cansada', 'cansado'], pt: ['cansada', 'cansado'], it: ['stanca', 'stanco'], fr: ['fatiguée', 'fatigué'], ru: ['устала', 'устал'] };
// The line itself, for a course id: t is js/i18n.js t (passed in: this file is imported by i18n.js).
export const genderSub = (t, courseId) => (TIRED[courseId] ? t('meGenderSubEx', { f: TIRED[courseId][0], m: TIRED[courseId][1] }) : t('meGenderSub'));
