// Interface strings for the numbers drill (W1-N, ROADMAP B7).
// { key: [English, Hebrew] }, merged into t() by js/i18n.js. Every key needs both languages (the tests
// check it), and must not already exist elsewhere. Hebrew: natural Israeli Hebrew, gender-neutral where
// possible (plural imperatives, infinitives on buttons).
// Number ranges (0–20, 0–100) are not in these strings: the view isolates them left-to-right, since in a
// Hebrew line "0–20" would otherwise read "20–0".
export default {
  numTitle: ['Numbers', 'מספרים'],
  numLead: ['Prices, clock times, dates and phone numbers, made up fresh every round and said the way people say them.', 'מחירים, שעות, תאריכים ומספרי טלפון — חדשים בכל סבב, ונאמרים כמו שאנשים באמת אומרים אותם.'],
  numLeadWrite: ['Number words, made up fresh every round: you see the digits and write them in words. The spelling is the point.', 'מילות מספר, חדשות בכל סבב: רואים ספרות וכותבים אותן במילים. הכתיב הוא העיקר.'],
  numHow: ['A round is 20 numbers. 18 or more right moves you on to the next level. Your answer times are there to watch them drop, not as a score.', 'סבב הוא 20 מספרים. 18 נכונות או יותר מעבירות לשלב הבא. זמני התשובה מוצגים כדי לראות אותם יורדים, לא כציון.'],
  numNoneOpen: ['Numbers open after unit {n}: {title}.', 'המספרים ייפתחו אחרי יחידה {n}: {title}.'],
  numNoneHere: ['This course has no number levels yet.', 'בקורס הזה עוד אין שלבי מספרים.'],

  // levels (the ranges themselves are digits, set by the view)
  numLv_price: ['Prices', 'מחירים'],
  numLv_time: ['Clock times', 'שעות'],
  numLv_date: ['Dates', 'תאריכים'],
  numLv_phone: ['Phone numbers', 'מספרי טלפון'],
  numNext: ['Next up', 'הבא בתור'],
  numPassed: ['Passed', 'הושלם'],
  numNever: ['Not practised yet', 'עוד לא תורגל'],
  numLast: ['Last round: {ok} of {n} right · typical answer {s} · {when}', 'סבב אחרון: {ok} מתוך {n} נכונות · זמן תשובה אופייני {s} · {when}'],
  numLastNoTime: ['Last round: {ok} of {n} right · {when}', 'סבב אחרון: {ok} מתוך {n} נכונות · {when}'],
  numToday: ['today', 'היום'],
  numAgo1: ['yesterday', 'אתמול'],
  numAgo2: ['2 days ago', 'לפני יומיים'],
  numAgoN: ['{n} days ago', 'לפני {n} ימים'],
  numOpensWith: ['Opens after unit {n}: {title}', 'ייפתח אחרי יחידה {n}: {title}'],
  numNotYet: ['Not in this course yet', 'עוד לא בקורס הזה'],

  // directions
  numDirHear: ['Listen, key the digits', 'להקשיב ולהקליד ספרות'],
  numDirRead: ['Read the digits, say them', 'לקרוא ספרות ולומר אותן'],
  numDirWrite: ['Write the digits in words', 'לכתוב את הספרות במילים'],
  numDirHearK: ['Listening', 'הקשבה'],
  numDirReadK: ['Reading aloud', 'קריאה בקול'],
  numDirWriteK: ['Writing', 'כתיבה'],

  // a trial
  numTrialOf: ['{i} of {n}', '{i} מתוך {n}'],
  numHearQ: ['Key in the number you hear', 'הקלידו את המספר שאתם שומעים'],
  numReadQ: ['Say it, or type it in words', 'אמרו את זה, או כתבו במילים'],
  numReadQType: ['Write it in words', 'כתבו את זה במילים'],
  numOK: ['OK', 'אישור'],
  numReplay: ['Hear it again', 'להשמיע שוב'],
  numTyped: ['Typed so far', 'מה שהוקלד'],
  numSep: ['Separator {c}', 'מפריד {c}'],
  numRight: ['Right', 'נכון'],
  numWas: ['It was', 'זה היה'],
  numInWords: ['In words', 'במילים'],
  numYours: ['You', 'אתם'],
  numSlip: ['Right, but mind the spelling:', 'נכון, אבל שימו לב לכתיב:'],
  numDigitsNo: ['In words, please, not digits.', 'במילים, לא בספרות.'],
  numHeard: ['Heard: {t}', 'נשמע: {t}'],
  numMicTap: ['Tap and say it', 'הקישו ואמרו'],
  numMicFail: ['The microphone did not work. Type it instead.', 'המיקרופון לא עבד. אפשר להקליד במקום.'],
  numMicNothing: ['Nothing was heard. Try again, or type it.', 'לא נשמע כלום. נסו שוב, או הקלידו.'],
  numNoVoice: ['This device has no voice for the language, so the words are shown instead.', 'אין במכשיר קול לשפה הזאת, ולכן המילים מוצגות במקום.'],
  numSoundOff: ['Sound is off, so the rest of the round is reading.', 'הקול כבוי, אז המשך הסבב בקריאה.'],
  numSecs: ['{s} s', '{s} שנ׳'],
  numNextBtn: ['Next', 'הבא'],
  numSkip: ['Stop the round', 'לעצור את הסבב'],
  numVoiceOther: ['Another voice, a little faster', 'קול אחר, קצת מהר יותר'],

  // the end of a round
  numScore: ['{ok} of {n} right', '{ok} מתוך {n} נכונות'],
  numTypical: ['Typical answer time: {s}', 'זמן תשובה אופייני: {s}'],
  numBefore: ['last round: {s}', 'בסבב הקודם: {s}'],
  numUpNext: ['90% or more: on to the next level.', '90% ומעלה: עוברים לשלב הבא.'],
  numUpAll: ['90% or more. Every level open to you is passed now; they come back now and then, to stay quick.', '90% ומעלה. כל השלבים הפתוחים הושלמו; הם יחזרו מדי פעם, כדי להישאר מהירים.'],
  numKept: ['90% or more again.', 'שוב 90% ומעלה.'],
  numPassAt: ['{k} of {n} right moves you on. Another round whenever you like.', '{k} מתוך {n} נכונות מעבירות הלאה. סבב נוסף מתי שתרצו.'],
  numShort: ['Only a full round of {n} counts for moving on.', 'רק סבב מלא של {n} נחשב למעבר שלב.'],
  numMissed: ['Worth another look', 'כדאי להסתכל שוב'],
  numAgain: ['Another round', 'סבב נוסף'],
  numNextLevel: ['Next level', 'לשלב הבא'],
  numAllLevels: ['All levels', 'כל השלבים'],

  // the Home tile
  numDrillNext: ['{level} · next', '{level} · הבא'],
  numDrillAll: ['All passed · keep them quick', 'הכול הושלם · לשמור על מהירות'],
  numDrillOpens: ['After unit {n}', 'אחרי יחידה {n}'],
};
