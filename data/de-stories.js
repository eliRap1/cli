// Short dialogues / texts per unit, keyed by unit id: known words in new combinations, with comprehension
// questions. Shown the day after the unit is finished. Generated content, independently checked.
export default {
 "de01": {
  "title": {
   "en": "Hello, Mrs. Weber",
   "he": "שלום, גברת ובר"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Guten Morgen, Frau Weber!",
    "en": "Good morning, Mrs. Weber!",
    "he": "בוקר טוב, גברת ובר!",
    "nx": true
   },
   {
    "who": "Frau Weber",
    "t": "Morgen? Nein, Tomer. Guten Tag!",
    "en": "Morning? No, Tomer. Good day!",
    "he": "בוקר? לא, תומר. צהריים טובים!"
   },
   {
    "who": "Tomer",
    "t": "Entschuldigung! Guten Tag, Frau Weber. Danke!",
    "en": "Sorry! Good day, Mrs. Weber. Thanks!",
    "he": "סליחה! צהריים טובים, גברת ובר. תודה!",
    "use": true
   },
   {
    "who": "Frau Weber",
    "t": "Bitte schön. Tschüss, Tomer!",
    "en": "You're welcome. Bye, Tomer!",
    "he": "בבקשה. ביי, תומר!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Tschüss! Gute Nacht!",
    "en": "Bye! Good night!",
    "he": "ביי! לילה טוב!",
    "nx": true
   },
   {
    "who": "Frau Weber",
    "t": "Nacht? Nein, nein, Tomer …",
    "en": "Night? No, no, Tomer…",
    "he": "לילה? לא, לא, תומר…"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Mrs. Weber correct Tomer?",
     "he": "למה גברת ובר מתקנת את תומר?"
    },
    "options": [
     {
      "en": "He got her name wrong",
      "he": "הוא טעה בשם שלה"
     },
     {
      "en": "It's no longer morning",
      "he": "כבר לא בוקר"
     },
     {
      "en": "He didn't say thank you",
      "he": "הוא לא אמר תודה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Tomer get wrong when they say goodbye?",
     "he": "במה תומר טועה כשהם נפרדים?"
    },
    "options": [
     {
      "en": "He says \"good night\" in the daytime",
      "he": "הוא אומר \"לילה טוב\" באמצע היום"
     },
     {
      "en": "He forgets to say thank you",
      "he": "הוא שוכח להגיד תודה"
     },
     {
      "en": "He says \"good morning\" again",
      "he": "הוא שוב אומר \"בוקר טוב\""
     }
    ],
    "answer": 0,
    "lines": [
     4,
     5
    ]
   }
  ]
 },
 "de02": {
  "title": {
   "en": "First meeting",
   "he": "פגישה ראשונה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, ich bin Tomer. Wie heißt du?",
    "en": "Hi, I'm Tomer. What's your name?",
    "he": "שלום, אני תומר. איך קוראים לך?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Ich heiße Anna. Freut mich, Tomer!",
    "en": "My name is Anna. Nice to meet you, Tomer!",
    "he": "קוראים לי אנה. נעים מאוד, תומר!"
   },
   {
    "who": "Tomer",
    "t": "Kommst du aus Berlin?",
    "en": "Are you from Berlin?",
    "he": "את מברלין?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Nein, ich komme aus Israel. Und du?",
    "en": "No, I'm from Israel. And you?",
    "he": "לא, אני מישראל. ואתה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ich auch! Und wer ist das?",
    "en": "Me too! And who is that?",
    "he": "גם אני! ומי זה?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Das ist Lukas. Er kommt aus Berlin.",
    "en": "That's Lukas. He's from Berlin.",
    "he": "זה לוקאס. הוא מברלין."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What do Tomer and Anna have in common?",
     "he": "מה משותף לתומר ולאנה?"
    },
    "options": [
     {
      "en": "They have the same name",
      "he": "יש להם אותו שם"
     },
     {
      "en": "They are both from Berlin",
      "he": "שניהם מברלין"
     },
     {
      "en": "They are both from Israel",
      "he": "שניהם מישראל"
     }
    ],
    "answer": 2,
    "lines": [
     3,
     4
    ]
   },
   {
    "q": {
     "en": "Who is from Berlin?",
     "he": "מי מברלין?"
    },
    "options": [
     {
      "en": "Lukas",
      "he": "לוקאס"
     },
     {
      "en": "Anna",
      "he": "אנה"
     },
     {
      "en": "Tomer",
      "he": "תומר"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   }
  ]
 },
 "de03": {
  "title": {
   "en": "How's Lukas?",
   "he": "מה שלום לוקאס?"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Guten Morgen, Lukas! Wie geht's?",
    "en": "Good morning, Lukas! How are you?",
    "he": "בוקר טוב, לוקאס! מה נשמע?"
   },
   {
    "who": "Lukas",
    "t": "Guten Morgen, Anna. Es geht. Und dir?",
    "en": "Good morning, Anna. So-so. And you?",
    "he": "בוקר טוב, אנה. ככה ככה. ומה שלומך?"
   },
   {
    "who": "Anna",
    "t": "Mir geht's sehr gut. Bist du müde?",
    "en": "I'm doing very well. Are you tired?",
    "he": "אני בסדר גמור. אתה עייף?",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Nein, nein. Ich bin nicht müde.",
    "en": "No, no. I'm not tired.",
    "he": "לא, לא. אני לא עייף.",
    "hf": "לא, לא. אני לא עייפה.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Lukas? Lukas! Alles okay?",
    "en": "Lukas? Lukas! Everything okay?",
    "he": "לוקאס? לוקאס! הכול בסדר?"
   },
   {
    "who": "Lukas",
    "t": "Okay, okay. Ich bin sehr müde. Gute Nacht!",
    "en": "Okay, okay. I'm very tired. Good night!",
    "he": "טוב, טוב. אני עייף מאוד. לילה טוב!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How is Anna doing?",
     "he": "מה שלומה של אנה?"
    },
    "options": [
     {
      "en": "So-so",
      "he": "ככה ככה"
     },
     {
      "en": "Very well",
      "he": "טוב מאוד"
     },
     {
      "en": "Not so well",
      "he": "לא כל כך טוב"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "When do Anna and Lukas meet?",
     "he": "מתי אנה ולוקאס נפגשים?"
    },
    "options": [
     {
      "en": "In the morning",
      "he": "בבוקר"
     },
     {
      "en": "At midday",
      "he": "בצהריים"
     },
     {
      "en": "At night",
      "he": "בלילה"
     }
    ],
    "answer": 0,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "What does Lukas say about himself at the end?",
     "he": "מה לוקאס אומר על עצמו בסוף?"
    },
    "options": [
     {
      "en": "That he is not tired",
      "he": "שהוא לא עייף"
     },
     {
      "en": "That he is doing very well",
      "he": "שהוא מרגיש טוב מאוד"
     },
     {
      "en": "That he is very tired",
      "he": "שהוא עייף מאוד"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   }
  ]
 },
 "de04": {
  "title": {
   "en": "At the pizzeria",
   "he": "בפיצרייה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Was möchtest du, Anna? Einen Kaffee?",
    "en": "What would you like, Anna? A coffee?",
    "he": "מה היית רוצה, אנה? קפה?"
   },
   {
    "who": "Anna",
    "t": "Nein, danke. Ich möchte ein Wasser.",
    "en": "No, thanks. I'd like a water.",
    "he": "לא, תודה. הייתי רוצה מים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Okay. Ich will eine Pizza und ein Bier.",
    "en": "Okay. I want a pizza and a beer.",
    "he": "בסדר. אני רוצה פיצה ובירה."
   },
   {
    "who": "Anna",
    "t": "Ist die Pizza gut?",
    "en": "Is the pizza good?",
    "he": "הפיצה טובה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ja, sehr gut! Willst du auch eine Pizza?",
    "en": "Yes, very good! Do you want a pizza too?",
    "he": "כן, טובה מאוד! גם את רוצה פיצה?"
   },
   {
    "who": "Anna",
    "t": "Nein … Okay, ja. Ich will auch eine Pizza.",
    "en": "No… Okay, yes. I want a pizza too.",
    "he": "לא… טוב, כן. גם אני רוצה פיצה."
   },
   {
    "who": "Tomer",
    "t": "Und das Wasser?",
    "en": "And the water?",
    "he": "והמים?"
   },
   {
    "who": "Anna",
    "t": "Das Wasser? Nein. Ich möchte auch ein Bier!",
    "en": "The water? No. I'd like a beer too!",
    "he": "המים? לא. גם אני הייתי רוצה בירה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Anna say she wants at the beginning?",
     "he": "מה אנה אומרת שהיא רוצה בהתחלה?"
    },
    "options": [
     {
      "en": "A coffee",
      "he": "קפה"
     },
     {
      "en": "A beer",
      "he": "בירה"
     },
     {
      "en": "A water",
      "he": "מים"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Tomer want for himself?",
     "he": "מה תומר רוצה לעצמו?"
    },
    "options": [
     {
      "en": "A pizza and a beer",
      "he": "פיצה ובירה"
     },
     {
      "en": "A pizza and a coffee",
      "he": "פיצה וקפה"
     },
     {
      "en": "Only a beer",
      "he": "רק בירה"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What does Anna want in the end?",
     "he": "מה אנה רוצה בסוף?"
    },
    "options": [
     {
      "en": "Only a water",
      "he": "רק מים"
     },
     {
      "en": "A pizza and a beer",
      "he": "פיצה ובירה"
     },
     {
      "en": "A pizza and a water",
      "he": "פיצה ומים"
     }
    ],
    "answer": 1,
    "lines": [
     5,
     7
    ]
   }
  ]
 },
 "de05": {
  "title": {
   "en": "Pizza?",
   "he": "פיצה?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Anna! Hast du Zeit?",
    "en": "Hello, Anna! Do you have time?",
    "he": "שלום, אנה! יש לך זמן?"
   },
   {
    "who": "Anna",
    "t": "Nein, Tomer. Ich habe keine Zeit.",
    "en": "No, Tomer. I don't have time.",
    "he": "לא, תומר. אין לי זמן."
   },
   {
    "who": "Tomer",
    "t": "Ich habe Hunger. Ich will eine Pizza!",
    "en": "I'm hungry. I want a pizza!",
    "he": "אני רעב. אני רוצה פיצה!"
   },
   {
    "who": "Anna",
    "t": "Eine Pizza? Ich habe auch Hunger!",
    "en": "A pizza? I'm hungry too!",
    "he": "פיצה? גם אני רעבה!",
    "hm": "פיצה? גם אני רעב!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Und hast du auch Zeit?",
    "en": "And do you have time, too?",
    "he": "ויש לך גם זמן?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Ja, ich habe Zeit! Wir haben Hunger, Tomer.",
    "en": "Yes, I have time! We're hungry, Tomer.",
    "he": "כן, יש לי זמן! אנחנו רעבים, תומר."
   },
   {
    "who": "Tomer",
    "t": "Sehr gut! Hast du Geld? Ich habe kein Geld.",
    "en": "Very good! Do you have money? I don't have any money.",
    "he": "מצוין! יש לך כסף? לי אין כסף.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Was? Lukas hat Geld. Ich habe keine Zeit. Tschüss!",
    "en": "What? Lukas has money. I don't have time. Bye!",
    "he": "מה? ללוקאס יש כסף. לי אין זמן. ביי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Anna say at the start?",
     "he": "מה אנה אומרת בהתחלה?"
    },
    "options": [
     {
      "en": "She has no time",
      "he": "אין לה זמן"
     },
     {
      "en": "She is tired",
      "he": "היא עייפה"
     },
     {
      "en": "She is not hungry",
      "he": "היא לא רעבה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why does Anna change her mind?",
     "he": "למה אנה משנה את דעתה?"
    },
    "options": [
     {
      "en": "Tomer offers to pay",
      "he": "תומר מציע לשלם"
     },
     {
      "en": "She is hungry too",
      "he": "גם היא רעבה"
     },
     {
      "en": "She is thirsty",
      "he": "היא צמאה"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Anna find out at the end?",
     "he": "מה מתברר לאנה בסוף?"
    },
    "options": [
     {
      "en": "Tomer isn't hungry any more",
      "he": "תומר כבר לא רעב"
     },
     {
      "en": "Tomer has no time",
      "he": "לתומר אין זמן"
     },
     {
      "en": "Tomer has no money",
      "he": "לתומר אין כסף"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   }
  ]
 },
 "de06": {
  "title": {
   "en": "At the bar",
   "he": "בבר"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Lukas! Ein Bier, bitte.",
    "en": "Hello, Lukas! A beer, please.",
    "he": "שלום, לוקאס! בירה אחת, בבקשה."
   },
   {
    "who": "Lukas",
    "t": "Hallo, Tomer! Sechs Euro, bitte.",
    "en": "Hello, Tomer! Six euros, please.",
    "he": "שלום, תומר! שישה אירו, בבקשה."
   },
   {
    "who": "Tomer",
    "t": "Sechs Euro? Das ist viel Geld!",
    "en": "Six euros? That's a lot of money!",
    "he": "שישה אירו? זה הרבה כסף!",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Um acht Uhr kostet ein Bier drei Euro.",
    "en": "At eight o'clock a beer costs three euros.",
    "he": "בשעה שמונה בירה עולה שלושה אירו."
   },
   {
    "who": "Tomer",
    "t": "Um acht? Und wie spät ist es?",
    "en": "At eight? And what time is it?",
    "he": "בשמונה? ומה השעה?",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Es ist halb acht.",
    "en": "It's half past seven.",
    "he": "השעה שבע וחצי."
   },
   {
    "who": "Tomer",
    "t": "Ich habe Zeit. Um acht möchte ich zwei Bier!",
    "en": "I have time. At eight I'd like two beers!",
    "he": "יש לי זמן. בשמונה הייתי רוצה שתי בירות!",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Zwei Bier, sechs Euro. Okay, okay!",
    "en": "Two beers, six euros. Okay, okay!",
    "he": "שתי בירות, שישה אירו. אוקיי, אוקיי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How much does a beer cost right now?",
     "he": "כמה עולה בירה עכשיו?"
    },
    "options": [
     {
      "en": "Three euros",
      "he": "שלושה אירו"
     },
     {
      "en": "Six euros",
      "he": "שישה אירו"
     },
     {
      "en": "Eight euros",
      "he": "שמונה אירו"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What time is it?",
     "he": "מה השעה?"
    },
    "options": [
     {
      "en": "Half past seven",
      "he": "שבע וחצי"
     },
     {
      "en": "Eight o'clock",
      "he": "שמונה"
     },
     {
      "en": "Half past eight",
      "he": "שמונה וחצי"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What does Tomer decide?",
     "he": "מה תומר מחליט?"
    },
    "options": [
     {
      "en": "To go home, because it is too expensive",
      "he": "ללכת הביתה, כי זה יקר מדי"
     },
     {
      "en": "To have one beer now and one at eight",
      "he": "לשתות בירה אחת עכשיו ואחת בשמונה"
     },
     {
      "en": "To wait and order two beers at eight",
      "he": "לחכות ולהזמין שתי בירות בשמונה"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   }
  ]
 },
 "de07": {
  "title": {
   "en": "A simple question",
   "he": "שאלה פשוטה"
  },
  "lines": [
   {
    "who": "Frau Weber",
    "t": "Guten Tag! Haben Sie um halb acht Zeit?",
    "en": "Hello! Do you have time at half past seven?",
    "he": "שלום! יש לך זמן בשבע וחצי?"
   },
   {
    "who": "Tomer",
    "t": "Entschuldigung, ich verstehe das nicht.",
    "en": "Sorry, I don't understand that.",
    "he": "סליחה, אני לא מבין את זה.",
    "hf": "סליחה, אני לא מבינה את זה.",
    "use": true
   },
   {
    "who": "Frau Weber",
    "t": "Sprechen Sie Englisch? Ich spreche gut Englisch.",
    "en": "Do you speak English? I speak English well.",
    "he": "אתה מדבר אנגלית? אני מדברת אנגלית טוב."
   },
   {
    "who": "Tomer",
    "t": "Bitte kein Englisch! Ich lerne Deutsch.",
    "en": "Please, no English! I'm learning German.",
    "he": "בבקשה, בלי אנגלית! אני לומד גרמנית.",
    "hf": "בבקשה, בלי אנגלית! אני לומדת גרמנית.",
    "use": true
   },
   {
    "who": "Frau Weber",
    "t": "Gut. Noch einmal: Haben Sie um halb acht Zeit?",
    "en": "Fine. Once more: do you have time at half past seven?",
    "he": "טוב. עוד פעם: יש לך זמן בשבע וחצי?"
   },
   {
    "who": "Tomer",
    "t": "Langsamer, bitte! Was bedeutet „halb acht“?",
    "en": "More slowly, please! What does \"halb acht\" mean?",
    "he": "יותר לאט, בבקשה! מה זה אומר \"halb acht\"?"
   },
   {
    "who": "Frau Weber",
    "t": "Das bedeutet: sieben Uhr dreißig.",
    "en": "It means: seven thirty.",
    "he": "זה אומר: שבע שלושים."
   },
   {
    "who": "Tomer",
    "t": "Ich verstehe! Um halb acht habe ich keine Zeit.",
    "en": "I understand! At half past seven I don't have time.",
    "he": "אני מבין! בשבע וחצי אין לי זמן.",
    "hf": "אני מבינה! בשבע וחצי אין לי זמן.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Frau Weber ask Tomer at the start?",
     "he": "מה גברת ובר שואלת את תומר בהתחלה?"
    },
    "options": [
     {
      "en": "What time it is",
      "he": "מה השעה"
     },
     {
      "en": "Whether Tomer speaks German",
      "he": "אם תומר מדבר גרמנית"
     },
     {
      "en": "Whether Tomer has time at a certain hour",
      "he": "אם לתומר יש זמן בשעה מסוימת"
     }
    ],
    "answer": 2,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "Frau Weber offers to switch to English. How does Tomer react?",
     "he": "גברת ובר מציעה לעבור לאנגלית. איך תומר מגיב?"
    },
    "options": [
     {
      "en": "He declines, because he is learning German",
      "he": "הוא מסרב, כי הוא לומד גרמנית"
     },
     {
      "en": "He gladly switches to English",
      "he": "הוא שמח ועובר לאנגלית"
     },
     {
      "en": "He says he doesn't speak English",
      "he": "הוא אומר שהוא לא מדבר אנגלית"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What is Tomer's answer in the end?",
     "he": "מה תומר עונה בסוף?"
    },
    "options": [
     {
      "en": "Yes, he has time",
      "he": "כן, יש לו זמן"
     },
     {
      "en": "No, he has no time then",
      "he": "לא, אין לו זמן בשעה הזאת"
     },
     {
      "en": "He still doesn't understand the question",
      "he": "הוא עדיין לא מבין את השאלה"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "de08": {
  "title": {
   "en": "Plans for tomorrow",
   "he": "תוכניות למחר"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Hallo, Anna! Was machst du morgen?",
    "en": "Hello, Anna! What are you doing tomorrow?",
    "he": "שלום, אנה! מה את עושה מחר?"
   },
   {
    "who": "Anna",
    "t": "Morgen arbeite ich. Und heute auch.",
    "en": "Tomorrow I'm working. And today too.",
    "he": "מחר אני עובדת. וגם היום.",
    "hm": "מחר אני עובד. וגם היום.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Du arbeitest viel! Morgen kommt Tomer aus Israel.",
    "en": "You work a lot! Tomorrow Tomer is coming from Israel.",
    "he": "את עובדת הרבה! מחר תומר מגיע מישראל."
   },
   {
    "who": "Anna",
    "t": "Tomer kommt? Morgen? Um wie viel Uhr?",
    "en": "Tomer is coming? Tomorrow? At what time?",
    "he": "תומר מגיע? מחר? באיזו שעה?"
   },
   {
    "who": "Lukas",
    "t": "Um elf. Vielleicht hast du morgen Zeit?",
    "en": "At eleven. Maybe you have time tomorrow?",
    "he": "באחת־עשרה. אולי יש לך זמן מחר?"
   },
   {
    "who": "Anna",
    "t": "Ja! Morgen arbeite ich nicht. Ich komme auch.",
    "en": "Yes! Tomorrow I'm not working. I'm coming too.",
    "he": "כן! מחר אני לא עובדת. גם אני באה.",
    "hm": "כן! מחר אני לא עובד. גם אני בא.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Sehr gut! Und was machen wir jetzt?",
    "en": "Very good! And what do we do now?",
    "he": "מצוין! ומה אנחנו עושים עכשיו?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Jetzt arbeite ich. Tschüss, Lukas!",
    "en": "Now I'm working. Bye, Lukas!",
    "he": "עכשיו אני עובדת. ביי, לוקאס!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Lukas tell Anna?",
     "he": "מה לוקאס מספר לאנה?"
    },
    "options": [
     {
      "en": "Tomer is working tomorrow",
      "he": "תומר עובד מחר"
     },
     {
      "en": "Tomer is arriving tomorrow",
      "he": "תומר מגיע מחר"
     },
     {
      "en": "Tomer isn't coming after all",
      "he": "תומר בסוף לא מגיע"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How does Anna react to that?",
     "he": "איך אנה מגיבה לזה?"
    },
    "options": [
     {
      "en": "She has to work tomorrow, so she can't come",
      "he": "היא חייבת לעבוד מחר ולכן לא תבוא"
     },
     {
      "en": "She will come today instead",
      "he": "היא תבוא כבר היום"
     },
     {
      "en": "She decides not to work tomorrow and to come too",
      "he": "היא מחליטה לא לעבוד מחר ולבוא גם"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What happens at the end?",
     "he": "מה קורה בסוף?"
    },
    "options": [
     {
      "en": "Anna says she is working now and leaves",
      "he": "אנה אומרת שהיא עובדת עכשיו והולכת"
     },
     {
      "en": "Anna and Lukas go off together",
      "he": "אנה ולוקאס הולכים יחד"
     },
     {
      "en": "Anna says she is tired now",
      "he": "אנה אומרת שהיא עייפה עכשיו"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "de09": {
  "title": {
   "en": "On the way to the station",
   "he": "בדרך לתחנה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Anna! Wohin gehst du?",
    "en": "Hi, Anna! Where are you going?",
    "he": "שלום, אנה! לאן את הולכת?"
   },
   {
    "who": "Anna",
    "t": "Zum Bahnhof. Um zehn fahre ich nach Berlin.",
    "en": "To the train station. I'm going to Berlin at ten.",
    "he": "לתחנת הרכבת. בעשר אני נוסעת לברלין.",
    "hm": "לתחנת הרכבת. בעשר אני נוסע לברלין.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Zum Bahnhof? Der Bahnhof ist links, nicht rechts!",
    "en": "To the station? The station is to the left, not to the right!",
    "he": "לתחנת הרכבת? התחנה משמאל, לא מימין!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Was? Wie spät ist es jetzt?",
    "en": "What? What time is it now?",
    "he": "מה? מה השעה עכשיו?"
   },
   {
    "who": "Tomer",
    "t": "Halb zehn. Du hast keine Zeit. Taxi!",
    "en": "Half past nine. You don't have time. Taxi!",
    "he": "תשע וחצי. אין לך זמן. מונית!"
   },
   {
    "who": "Anna",
    "t": "Ein Taxi? Ich habe kein Geld!",
    "en": "A taxi? I don't have any money!",
    "he": "מונית? אין לי כסף!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ich habe zwölf Euro. Bitte!",
    "en": "I have twelve euros. Here you go!",
    "he": "יש לי שנים־עשר אירו. בבקשה!"
   },
   {
    "who": "Anna",
    "t": "Vielen Dank, Tomer! Zum Bahnhof, bitte!",
    "en": "Thank you so much, Tomer! To the train station, please!",
    "he": "תודה רבה, תומר! לתחנת הרכבת, בבקשה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "When is Anna going to Berlin?",
     "he": "מתי אנה נוסעת לברלין?"
    },
    "options": [
     {
      "en": "At half past nine",
      "he": "בתשע וחצי"
     },
     {
      "en": "At ten",
      "he": "בעשר"
     },
     {
      "en": "At twelve",
      "he": "בשתים־עשרה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "According to Tomer, where is the station?",
     "he": "לפי תומר, איפה תחנת הרכבת?"
    },
    "options": [
     {
      "en": "To the left",
      "he": "משמאל"
     },
     {
      "en": "To the right",
      "he": "מימין"
     },
     {
      "en": "Straight ahead",
      "he": "ישר קדימה"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How will Anna pay for the taxi?",
     "he": "איך אנה תשלם על המונית?"
    },
    "options": [
     {
      "en": "With her own money",
      "he": "בכסף שלה"
     },
     {
      "en": "She won't: she walks instead",
      "he": "היא לא תשלם: היא הולכת ברגל"
     },
     {
      "en": "With money Tomer gives her",
      "he": "בכסף שתומר נותן לה"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   }
  ]
 },
 "de10": {
  "title": {
   "en": "Me too!",
   "he": "גם אני!"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Die Musik gefällt mir. Und dir, Anna?",
    "en": "I like the music. How about you, Anna?",
    "he": "המוזיקה מוצאת חן בעיניי. ובעינייך, אנה?"
   },
   {
    "who": "Anna",
    "t": "Mir auch! Ich höre sehr gern Musik.",
    "en": "Me too! I really like listening to music.",
    "he": "גם בעיניי! אני מאוד אוהבת לשמוע מוזיקה.",
    "hm": "גם בעיניי! אני מאוד אוהב לשמוע מוזיקה.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Ich auch! Und magst du Bier?",
    "en": "Me too! And do you like beer?",
    "he": "גם אני! ואת אוהבת בירה?"
   },
   {
    "who": "Anna",
    "t": "Nein. Ich mag kein Bier.",
    "en": "No. I don't like beer.",
    "he": "לא. אני לא אוהבת בירה.",
    "hm": "לא. אני לא אוהב בירה.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Ich auch nicht! Ich mag Wasser.",
    "en": "Me neither! I like water.",
    "he": "גם אני לא! אני אוהב מים."
   },
   {
    "who": "Anna",
    "t": "Lukas, du hast ein Bier!",
    "en": "Lukas, you have a beer!",
    "he": "לוקאס, יש לך בירה!"
   },
   {
    "who": "Lukas",
    "t": "Das? Das ist nicht mein Bier.",
    "en": "This? This isn't my beer.",
    "he": "זאת? זאת לא הבירה שלי."
   },
   {
    "who": "Anna",
    "t": "Alles gut! Du magst Bier, ich mag Kaffee.",
    "en": "It's all good! You like beer, I like coffee.",
    "he": "הכול בסדר! אתה אוהב בירה, אני אוהבת קפה.",
    "hm": "הכול בסדר! אתה אוהב בירה, אני אוהב קפה.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Anna say about beer?",
     "he": "מה אנה אומרת על בירה?"
    },
    "options": [
     {
      "en": "She would like a beer",
      "he": "היא הייתה רוצה בירה"
     },
     {
      "en": "She doesn't like beer",
      "he": "היא לא אוהבת בירה"
     },
     {
      "en": "She likes beer very much",
      "he": "היא מאוד אוהבת בירה"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why doesn't Anna believe what Lukas says about beer?",
     "he": "למה אנה לא מאמינה למה שלוקאס אומר על בירה?"
    },
    "options": [
     {
      "en": "He said the opposite earlier",
      "he": "קודם הוא אמר את ההפך"
     },
     {
      "en": "He doesn't like water",
      "he": "הוא לא אוהב מים"
     },
     {
      "en": "He has a beer",
      "he": "יש לו בירה"
     }
    ],
    "answer": 2,
    "lines": [
     4,
     5
    ]
   },
   {
    "q": {
     "en": "What does Anna say at the end?",
     "he": "מה אנה אומרת בסוף?"
    },
    "options": [
     {
      "en": "Lukas likes beer, and she likes coffee",
      "he": "לוקאס אוהב בירה, והיא אוהבת קפה"
     },
     {
      "en": "Neither of them likes beer",
      "he": "שניהם לא אוהבים בירה"
     },
     {
      "en": "They both like coffee",
      "he": "שניהם אוהבים קפה"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "de11": {
  "title": {
   "en": "Meeting the family",
   "he": "פוגשים את המשפחה"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Anna, das ist meine Familie.",
    "en": "Anna, this is my family.",
    "he": "אנה, זאת המשפחה שלי."
   },
   {
    "who": "Anna",
    "t": "Guten Tag! Lukas, ist das deine Schwester?",
    "en": "Hello! Lukas, is that your sister?",
    "he": "שלום! לוקאס, זאת אחות שלך?"
   },
   {
    "who": "Lukas",
    "t": "Nein, das ist meine Mutter!",
    "en": "No, that's my mother!",
    "he": "לא, זאת אמא שלי!",
    "use": true
   },
   {
    "who": "Frau Weber",
    "t": "Vielen Dank! Lukas, deine Freundin ist sehr nett.",
    "en": "Thank you very much! Lukas, your girlfriend is very nice.",
    "he": "תודה רבה! לוקאס, החברה שלך נחמדה מאוד."
   },
   {
    "who": "Anna",
    "t": "Und wer ist das, Lukas? Dein Vater?",
    "en": "And who is that, Lukas? Your father?",
    "he": "ומי זה, לוקאס? אבא שלך?"
   },
   {
    "who": "Lukas",
    "t": "Nein! Das ist mein Bruder.",
    "en": "No! That's my brother.",
    "he": "לא! זה אח שלי.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Dein Bruder? Entschuldigung!",
    "en": "Your brother? Sorry!",
    "he": "אח שלך? סליחה!"
   },
   {
    "who": "Frau Weber",
    "t": "Alles gut, Anna. Er ist heute sehr müde.",
    "en": "It's all right, Anna. He's very tired today.",
    "he": "הכול בסדר, אנה. הוא עייף מאוד היום."
   },
   {
    "who": "Anna",
    "t": "Lukas … wo ist die Toilette?",
    "en": "Lukas… where's the toilet?",
    "he": "לוקאס… איפה השירותים?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "At first, Anna thinks Frau Weber is…",
     "he": "בהתחלה אנה חושבת שגברת ובר היא…"
    },
    "options": [
     {
      "en": "Lukas's friend",
      "he": "חברה של לוקאס"
     },
     {
      "en": "Lukas's mother",
      "he": "אמא של לוקאס"
     },
     {
      "en": "Lukas's sister",
      "he": "אחות של לוקאס"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Anna asks about a second person. Who is he?",
     "he": "אנה שואלת על אדם נוסף. מי הוא?"
    },
    "options": [
     {
      "en": "Lukas's brother",
      "he": "אח של לוקאס"
     },
     {
      "en": "Lukas's father",
      "he": "אבא של לוקאס"
     },
     {
      "en": "A friend of Lukas's",
      "he": "חבר של לוקאס"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What does Frau Weber say about this second person?",
     "he": "מה גברת ובר אומרת על האדם הנוסף הזה?"
    },
    "options": [
     {
      "en": "He is not coming today",
      "he": "הוא לא בא היום"
     },
     {
      "en": "He is very tired today",
      "he": "הוא עייף מאוד היום"
     },
     {
      "en": "He has no time today",
      "he": "אין לו זמן היום"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "de12": {
  "title": {
   "en": "A small favour",
   "he": "טובה קטנה"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Hallo Anna! Kannst du mir morgen helfen?",
    "en": "Hi Anna! Can you help me tomorrow?",
    "he": "היי אנה! את יכולה לעזור לי מחר?"
   },
   {
    "who": "Anna",
    "t": "Morgen kann ich nicht. Ich muss arbeiten.",
    "en": "Tomorrow I can't. I have to work.",
    "he": "מחר אני לא יכולה. אני צריכה לעבוד.",
    "hm": "מחר אני לא יכול. אני צריך לעבוד.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Und um sieben? Musst du dann noch arbeiten?",
    "en": "And at seven? Do you still have to work then?",
    "he": "ובשבע? את עדיין צריכה לעבוד אז?"
   },
   {
    "who": "Anna",
    "t": "Nein. Dann bin ich müde und gehe nach Hause.",
    "en": "No. By then I'm tired and I go home.",
    "he": "לא. אז אני כבר עייפה והולכת הביתה."
   },
   {
    "who": "Lukas",
    "t": "Um sieben möchte ich Pizza essen.",
    "en": "At seven I'd like to eat pizza.",
    "he": "בשבע הייתי רוצה לאכול פיצה.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Pizza? Dann kann ich vielleicht kommen.",
    "en": "Pizza? Then maybe I can come.",
    "he": "פיצה? אז אולי אני יכולה לבוא.",
    "hm": "פיצה? אז אולי אני יכול לבוא.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Sehr gut! Dann kannst du die Pizza machen.",
    "en": "Great! Then you can make the pizza.",
    "he": "מצוין! אז את יכולה להכין את הפיצה."
   },
   {
    "who": "Anna",
    "t": "Ich? Kannst du das nicht machen?",
    "en": "Me? Can't you do that?",
    "he": "אני? אתה לא יכול לעשות את זה?"
   },
   {
    "who": "Lukas",
    "t": "Nein. Ich kann sehr gut essen.",
    "en": "No. I'm very good at eating.",
    "he": "לא. אני יודע לאכול טוב מאוד."
   },
   {
    "who": "Anna",
    "t": "Jetzt verstehe ich. Ich muss dir helfen!",
    "en": "Now I get it. I have to help you!",
    "he": "עכשיו אני מבינה. אני צריכה לעזור לך!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Anna help Lukas tomorrow?",
     "he": "למה אנה לא יכולה לעזור ללוקאס מחר?"
    },
    "options": [
     {
      "en": "She has to go to Berlin",
      "he": "היא צריכה לנסוע לברלין"
     },
     {
      "en": "She has to work",
      "he": "היא צריכה לעבוד"
     },
     {
      "en": "Her sister is coming to visit",
      "he": "אחותה באה לבקר"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Anna say at first about seven o'clock?",
     "he": "מה אנה אומרת בהתחלה על השעה שבע?"
    },
    "options": [
     {
      "en": "By then she is tired and goes home",
      "he": "בשעה הזאת היא כבר עייפה והולכת הביתה"
     },
     {
      "en": "She is still at work then",
      "he": "בשעה הזאת היא עדיין בעבודה"
     },
     {
      "en": "That is when she eats",
      "he": "בשעה הזאת היא אוכלת"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Lukas want Anna to do when she comes?",
     "he": "מה לוקאס רוצה שאנה תעשה כשהיא תבוא?"
    },
    "options": [
     {
      "en": "Pay for the pizza",
      "he": "לשלם על הפיצה"
     },
     {
      "en": "Bring beer for the pizza",
      "he": "להביא בירה לפיצה"
     },
     {
      "en": "Make the pizza",
      "he": "להכין את הפיצה"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   }
  ]
 },
 "de13": {
  "title": {
   "en": "Bus or taxi?",
   "he": "אוטובוס או מונית?"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Tomer, wir müssen jetzt zum Bahnhof.",
    "en": "Tomer, we have to go to the station now.",
    "he": "תומר, אנחנו צריכים לצאת עכשיו לתחנת הרכבת."
   },
   {
    "who": "Tomer",
    "t": "Einen Moment! Ich brauche noch einen Tee.",
    "en": "Just a moment! I still need a tea.",
    "he": "רגע אחד! אני עוד צריך תה.",
    "hf": "רגע אחד! אני עוד צריכה תה.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Wir haben keine Zeit. Der Bus kommt um acht.",
    "en": "We don't have time. The bus comes at eight.",
    "he": "אין לנו זמן. האוטובוס מגיע בשמונה."
   },
   {
    "who": "Tomer",
    "t": "Dann nehmen wir ein Taxi. Ich kann zahlen.",
    "en": "Then we'll take a taxi. I can pay.",
    "he": "אז ניקח מונית. אני יכול לשלם.",
    "hf": "אז ניקח מונית. אני יכולה לשלם.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Du? Ein Taxi kostet zwölf Euro.",
    "en": "You? A taxi costs twelve euros.",
    "he": "אתה? מונית עולה שנים־עשר אירו."
   },
   {
    "who": "Tomer",
    "t": "Zwölf? Ich habe einen Euro.",
    "en": "Twelve? I have one euro.",
    "he": "שנים־עשר? יש לי אירו אחד."
   },
   {
    "who": "Anna",
    "t": "Dann nehmen wir den Bus. Das kostet zwei Euro.",
    "en": "Then we're taking the bus. That costs two euros.",
    "he": "אז ניקח את האוטובוס. זה עולה שני אירו.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Zwei? Dann brauche ich noch einen Euro.",
    "en": "Two? Then I need one more euro.",
    "he": "שניים? אז אני צריך עוד אירו אחד."
   },
   {
    "who": "Anna",
    "t": "Und du willst ein Taxi und einen Tee!",
    "en": "And you want a taxi and a tea!",
    "he": "ואתה רוצה מונית ותה!"
   },
   {
    "who": "Tomer",
    "t": "Okay, okay. Ich brauche keinen Tee.",
    "en": "Okay, okay. I don't need a tea.",
    "he": "טוב, טוב. אני לא צריך תה.",
    "hf": "טוב, טוב. אני לא צריכה תה.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer suggest when Anna says there is no time?",
     "he": "מה תומר מציע כשאנה אומרת שאין זמן?"
    },
    "options": [
     {
      "en": "To take the bus at eight",
      "he": "לקחת את האוטובוס בשמונה"
     },
     {
      "en": "To take a taxi, and he will pay",
      "he": "לקחת מונית, והוא ישלם"
     },
     {
      "en": "To take a taxi, and Anna will pay",
      "he": "לקחת מונית, ואנה תשלם"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "How much money does Tomer have?",
     "he": "כמה כסף יש לתומר?"
    },
    "options": [
     {
      "en": "Twelve euros",
      "he": "שנים־עשר אירו"
     },
     {
      "en": "Two euros",
      "he": "שני אירו"
     },
     {
      "en": "One euro",
      "he": "אירו אחד"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What do they decide in the end?",
     "he": "מה הם מחליטים בסוף?"
    },
    "options": [
     {
      "en": "They take the bus, and Tomer is one euro short",
      "he": "הם לוקחים את האוטובוס, ולתומר חסר אירו אחד"
     },
     {
      "en": "They take a taxi, and Anna pays",
      "he": "הם לוקחים מונית, ואנה משלמת"
     },
     {
      "en": "They stay, and Tomer has his tea",
      "he": "הם נשארים, ותומר שותה תה"
     }
    ],
    "answer": 0,
    "lines": [
     6,
     7
    ]
   }
  ]
 },
 "de14": {
  "title": {
   "en": "Asking the way",
   "he": "שואלים איך להגיע"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Entschuldigung! Wie kommen wir zum Bahnhof?",
    "en": "Excuse me! How do we get to the train station?",
    "he": "סליחה! איך מגיעים לתחנת הרכבת?"
   },
   {
    "who": "Herr Klein",
    "t": "Geradeaus, dann links, dann rechts und noch einmal rechts.",
    "en": "Straight ahead, then left, then right and right once more.",
    "he": "ישר, אחר כך שמאלה, אחר כך ימינה ועוד פעם ימינה."
   },
   {
    "who": "Tomer",
    "t": "Ach so! Alles klar. Vielen Dank!",
    "en": "Oh, I see! Got it. Thank you very much!",
    "he": "אה, הבנתי! הכול ברור. תודה רבה!"
   },
   {
    "who": "Anna",
    "t": "Also, Tomer, wohin müssen wir jetzt gehen?",
    "en": "So, Tomer, where do we have to go now?",
    "he": "אז, תומר, לאן אנחנו צריכים ללכת עכשיו?"
   },
   {
    "who": "Tomer",
    "t": "Geradeaus. Und dann … keine Ahnung.",
    "en": "Straight ahead. And then… no idea.",
    "he": "ישר. ואחר כך… אין לי מושג."
   },
   {
    "who": "Anna",
    "t": "Echt? Du verstehst das nicht?",
    "en": "Really? You don't understand that?",
    "he": "באמת? אתה לא מבין את זה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Doch! Na ja … eigentlich nicht.",
    "en": "Yes, I do! Well… actually, no.",
    "he": "דווקא כן! נו, טוב… בעצם לא.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Entschuldigung! Können Sie das bitte noch einmal sagen?",
    "en": "Excuse me! Can you say that once more, please?",
    "he": "סליחה! אתה יכול להגיד את זה עוד פעם, בבקשה?",
    "use": true
   },
   {
    "who": "Herr Klein",
    "t": "Kein Problem. Also: geradeaus, dann links …",
    "en": "No problem. So: straight ahead, then left…",
    "he": "אין בעיה. אז: ישר, אחר כך שמאלה…"
   },
   {
    "who": "Tomer",
    "t": "Genau, geradeaus! Stimmt!",
    "en": "Exactly, straight ahead! That's right!",
    "he": "בדיוק, ישר! נכון!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does Tomer react right after the man explains the way?",
     "he": "איך תומר מגיב מיד אחרי שהאיש מסביר את הדרך?"
    },
    "options": [
     {
      "en": "He asks the man to speak more slowly",
      "he": "הוא מבקש ממנו לדבר יותר לאט"
     },
     {
      "en": "He says he doesn't understand",
      "he": "הוא אומר שהוא לא מבין"
     },
     {
      "en": "He says everything is clear and thanks him",
      "he": "הוא אומר שהכול ברור ומודה לו"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How much of the directions did Tomer really catch?",
     "he": "כמה מההסבר תומר באמת קלט?"
    },
    "options": [
     {
      "en": "Only the first step",
      "he": "רק את הצעד הראשון"
     },
     {
      "en": "Everything except the last turn",
      "he": "הכול חוץ מהפנייה האחרונה"
     },
     {
      "en": "All of it",
      "he": "את הכול"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What does Anna do in the end?",
     "he": "מה אנה עושה בסוף?"
    },
    "options": [
     {
      "en": "She explains the way to Tomer herself",
      "he": "היא מסבירה לתומר את הדרך בעצמה"
     },
     {
      "en": "She asks the man to say it again",
      "he": "היא מבקשת מהאיש לומר את זה שוב"
     },
     {
      "en": "She decides they should take a taxi",
      "he": "היא מחליטה שייקחו מונית"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "de15": {
  "title": {
   "en": "How was your weekend?",
   "he": "איך היה סוף השבוע?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Anna! Wie war dein Wochenende?",
    "en": "Hi, Anna! How was your weekend?",
    "he": "היי, אנה! איך היה סוף השבוע שלך?"
   },
   {
    "who": "Anna",
    "t": "Super! Wir sind nach Berlin gefahren.",
    "en": "Great! We went to Berlin.",
    "he": "מעולה! אנחנו נסענו לברלין.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Wir? Wer ist „wir“?",
    "en": "We? Who's \"we\"?",
    "he": "אנחנו? מי זה \"אנחנו\"?"
   },
   {
    "who": "Anna",
    "t": "Lukas und ich. Wir haben einen Film gesehen.",
    "en": "Lukas and me. We saw a film.",
    "he": "לוקאס ואני. ראינו סרט."
   },
   {
    "who": "Tomer",
    "t": "Lukas? Er hatte keine Zeit. Er hat gearbeitet!",
    "en": "Lukas? He didn't have time. He was working!",
    "he": "לוקאס? לא היה לו זמן. הוא עבד!"
   },
   {
    "who": "Anna",
    "t": "Gearbeitet? Nein. Er war gestern in Berlin.",
    "en": "Working? No. He was in Berlin yesterday.",
    "he": "עבד? לא. הוא היה אתמול בברלין."
   },
   {
    "who": "Lukas",
    "t": "Hallo! Ich habe gestern viel gearbeitet.",
    "en": "Hi! I worked a lot yesterday.",
    "he": "היי! עבדתי הרבה אתמול.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Echt? In Berlin?",
    "en": "Really? In Berlin?",
    "he": "באמת? בברלין?"
   },
   {
    "who": "Lukas",
    "t": "Na ja … eigentlich war der Film super!",
    "en": "Well… actually, the film was great!",
    "he": "נו, טוב… בעצם, הסרט היה מעולה!"
   },
   {
    "who": "Tomer",
    "t": "Ich war zu Hause. Das finde ich nicht gut!",
    "en": "I was at home. I don't think that's OK!",
    "he": "ואני הייתי בבית. זה לא בסדר בעיניי!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where did Anna go at the weekend?",
     "he": "לאן נסעה אנה בסוף השבוע?"
    },
    "options": [
     {
      "en": "Nowhere: she was at home",
      "he": "לשום מקום: היא הייתה בבית"
     },
     {
      "en": "To Berlin",
      "he": "לברלין"
     },
     {
      "en": "To work",
      "he": "לעבודה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What did Tomer think Lukas did at the weekend?",
     "he": "מה תומר חשב שלוקאס עשה בסוף השבוע?"
    },
    "options": [
     {
      "en": "He worked",
      "he": "הוא עבד"
     },
     {
      "en": "He saw a film",
      "he": "הוא ראה סרט"
     },
     {
      "en": "He was at home",
      "he": "הוא היה בבית"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why is Tomer unhappy at the end?",
     "he": "למה תומר לא מרוצה בסוף?"
    },
    "options": [
     {
      "en": "He didn't like the film",
      "he": "הסרט לא מצא חן בעיניו"
     },
     {
      "en": "He had to work all weekend",
      "he": "הוא היה צריך לעבוד כל סוף השבוע"
     },
     {
      "en": "The other two went to Berlin, and he stayed at home",
      "he": "השניים נסעו לברלין, והוא נשאר בבית"
     }
    ],
    "answer": 2,
    "lines": [
     1,
     3,
     9
    ]
   }
  ]
 },
 "de16": {
  "title": {
   "en": "A room for tomorrow",
   "he": "חדר למחר"
  },
  "lines": [
   {
    "who": "Frau Schulz",
    "t": "Guten Tag! Kann ich Ihnen helfen?",
    "en": "Hello! Can I help you?",
    "he": "שלום! אפשר לעזור לך?"
   },
   {
    "who": "Tomer",
    "t": "Guten Tag! Ich habe ein Zimmer reserviert, für zwei Nächte.",
    "en": "Hello! I've booked a room, for two nights.",
    "he": "שלום! הזמנתי חדר, לשני לילות."
   },
   {
    "who": "Frau Schulz",
    "t": "Gut. Wie ist Ihr Name, bitte?",
    "en": "Good. What's your name, please?",
    "he": "טוב. מה שמך, בבקשה?"
   },
   {
    "who": "Tomer",
    "t": "Tomer. Ich komme aus Israel.",
    "en": "Tomer. I'm from Israel.",
    "he": "תומר. אני מישראל."
   },
   {
    "who": "Frau Schulz",
    "t": "Ja, hier: Tomer, zwei Nächte. Das ist morgen, nicht heute!",
    "en": "Yes, here: Tomer, two nights. That's tomorrow, not today!",
    "he": "כן, הנה: תומר, שני לילות. זה מחר, לא היום!"
   },
   {
    "who": "Tomer",
    "t": "Morgen? Nein, ich habe für heute reserviert!",
    "en": "Tomorrow? No, I booked for today!",
    "he": "מחר? לא, הזמנתי להיום!",
    "use": true
   },
   {
    "who": "Frau Schulz",
    "t": "Nein, für morgen. Heute haben wir kein Zimmer frei.",
    "en": "No, for tomorrow. Today we don't have a room available.",
    "he": "לא, למחר. היום אין לנו חדר פנוי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Kein Zimmer? Ich bin so müde …",
    "en": "No room? I'm so tired…",
    "he": "אין חדר? אני כל כך עייף…"
   },
   {
    "who": "Frau Schulz",
    "t": "Einen Moment … Doch! Ein Zimmer ist frei, für eine Nacht.",
    "en": "Just a moment… Yes, there is! One room is free, for one night.",
    "he": "רגע אחד… דווקא יש! חדר אחד פנוי, ללילה אחד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Super! Vielen Dank! Kann ich mit Karte zahlen?",
    "en": "Great! Thank you very much! Can I pay by card?",
    "he": "מעולה! תודה רבה! אפשר לשלם בכרטיס?"
   },
   {
    "who": "Frau Schulz",
    "t": "Ja, kein Problem. Und hier ist Ihr Schlüssel.",
    "en": "Yes, no problem. And here's your key.",
    "he": "כן, אין בעיה. והנה המפתח שלך."
   },
   {
    "who": "Tomer",
    "t": "Danke! Und morgen habe ich ein Zimmer, ja?",
    "en": "Thanks! And tomorrow I have a room, right?",
    "he": "תודה! ומחר יש לי חדר, נכון?",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is wrong with Tomer's booking?",
     "he": "מה הבעיה בהזמנה של תומר?"
    },
    "options": [
     {
      "en": "It starts tomorrow, not today",
      "he": "היא מתחילה מחר, לא היום"
     },
     {
      "en": "It is for one night, not two",
      "he": "היא ללילה אחד, לא לשניים"
     },
     {
      "en": "It is in another name",
      "he": "היא על שם אחר"
     }
    ],
    "answer": 0,
    "lines": [
     4,
     6
    ]
   },
   {
    "q": {
     "en": "What does Frau Schulz find in the end?",
     "he": "מה גברת שולץ מוצאת בסוף?"
    },
    "options": [
     {
      "en": "A room in another hotel",
      "he": "חדר במלון אחר"
     },
     {
      "en": "A free room for two nights",
      "he": "חדר פנוי לשני לילות"
     },
     {
      "en": "A free room for one night",
      "he": "חדר פנוי ללילה אחד"
     }
    ],
    "answer": 2,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "How does Tomer want to pay?",
     "he": "איך תומר רוצה לשלם?"
    },
    "options": [
     {
      "en": "In cash",
      "he": "במזומן"
     },
     {
      "en": "By card",
      "he": "בכרטיס"
     },
     {
      "en": "Tomorrow",
      "he": "מחר"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "de17": {
  "title": {
   "en": "With V or with W?",
   "he": "עם V או עם W?"
  },
  "lines": [
   {
    "who": "Frau Schulz",
    "t": "Guten Morgen! Wie ist Ihr Nachname, bitte?",
    "en": "Good morning! What's your surname, please?",
    "he": "בוקר טוב! מה שם המשפחה שלך, בבקשה?"
   },
   {
    "who": "Tomer",
    "t": "Mein Nachname? Das ist B, E, N, und dann D, A, V, I, D.",
    "en": "My surname? It's B, E, N, and then D, A, V, I, D.",
    "he": "שם המשפחה שלי? זה B, E, N, ואז D, A, V, I, D."
   },
   {
    "who": "Frau Schulz",
    "t": "Wie bitte? Langsamer, bitte!",
    "en": "Sorry? Slower, please!",
    "he": "סליחה? לאט יותר, בבקשה!"
   },
   {
    "who": "Tomer",
    "t": "B, E, N … und dann D, A, V, I, D.",
    "en": "B, E, N… and then D, A, V, I, D.",
    "he": "B, E, N… ואז D, A, V, I, D."
   },
   {
    "who": "Frau Schulz",
    "t": "D, A … und dann? Mit V oder mit W?",
    "en": "D, A… and then? With a V or with a W?",
    "he": "D, A… ואז? עם V או עם W?"
   },
   {
    "who": "Tomer",
    "t": "Mit V. V wie Vater.",
    "en": "With a V. V as in \"Vater\".",
    "he": "עם V. V כמו Vater.",
    "use": true
   },
   {
    "who": "Frau Schulz",
    "t": "Gut. Und wann sind Sie geboren?",
    "en": "Good. And when were you born?",
    "he": "טוב. ומתי נולדת?"
   },
   {
    "who": "Tomer",
    "t": "Neunzehnhundertneunzig. Und Sie?",
    "en": "In 1990. And you?",
    "he": "ב־1990. ואת?"
   },
   {
    "who": "Frau Schulz",
    "t": "Ich auch! Gut, jetzt brauche ich Ihre Telefonnummer.",
    "en": "Me too! Good, now I need your phone number. (formal)",
    "he": "גם אני! טוב, עכשיו אני צריכה את מספר הטלפון שלך. (רשמי)",
    "hm": "גם אני! טוב, עכשיו אני צריך את מספר הטלפון שלך. (רשמי)",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Meine Nummer in Deutschland? Keine Ahnung …",
    "en": "My number in Germany? No idea…",
    "he": "המספר שלי בגרמניה? אין לי מושג…",
    "use": true
   },
   {
    "who": "Frau Schulz",
    "t": "Wie bitte? Sie haben keine Nummer?",
    "en": "Sorry? You don't have a number?",
    "he": "סליחה? אין לך מספר?"
   },
   {
    "who": "Tomer",
    "t": "Doch! In Israel: null fünf vier, sieben, dreiundvierzig, einundzwanzig, achtzig.",
    "en": "Yes, I do! In Israel: 054 7 43 21 80.",
    "he": "דווקא יש! בישראל: 054-7432180."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does Tomer make the letter V clear?",
     "he": "איך תומר מבהיר את האות V?"
    },
    "options": [
     {
      "en": "V as in \"Vater\"",
      "he": "V כמו Vater"
     },
     {
      "en": "W as in \"Wasser\"",
      "he": "W כמו Wasser"
     },
     {
      "en": "He writes it down",
      "he": "הוא כותב אותה"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What do Tomer and Frau Schulz have in common?",
     "he": "מה משותף לתומר ולגברת שולץ?"
    },
    "options": [
     {
      "en": "Both are from Israel",
      "he": "שניהם מישראל"
     },
     {
      "en": "Both were born in 1990",
      "he": "שניהם נולדו ב־1990"
     },
     {
      "en": "Neither of them has a phone",
      "he": "לשניהם אין טלפון"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     8
    ]
   },
   {
    "q": {
     "en": "Which phone number can Tomer give?",
     "he": "איזה מספר טלפון תומר יכול למסור?"
    },
    "options": [
     {
      "en": "His German number",
      "he": "המספר הגרמני שלו"
     },
     {
      "en": "Frau Schulz's number",
      "he": "המספר של גברת שולץ"
     },
     {
      "en": "His Israeli number",
      "he": "המספר הישראלי שלו"
     }
    ],
    "answer": 2,
    "lines": [
     9,
     11
    ]
   }
  ]
 },
 "de18": {
  "title": {
   "en": "Ingenieur or Ingenieurin?",
   "he": "מהנדס או מהנדסת?"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Tomer, das ist Julia. Julia, das ist Tomer, aus Israel.",
    "en": "Tomer, this is Julia. Julia, this is Tomer, from Israel.",
    "he": "תומר, זאת יוליה. יוליה, זה תומר, מישראל."
   },
   {
    "who": "Julia",
    "t": "Hallo, Tomer! Was machst du beruflich?",
    "en": "Hi, Tomer! What do you do for a living?",
    "he": "היי, תומר! במה אתה עובד?"
   },
   {
    "who": "Tomer",
    "t": "Ich bin Ingenieurin.",
    "en": "I'm an engineer. (in the woman's form!)",
    "he": "אני מהנדסת.",
    "nx": true
   },
   {
    "who": "Julia",
    "t": "Ingenieurin? Nein, du bist Ingenieur. Ich bin Ingenieurin!",
    "en": "Ingenieurin? No, you're an Ingenieur. I'm the Ingenieurin!",
    "he": "מהנדסת? לא, אתה מהנדס. אני מהנדסת!"
   },
   {
    "who": "Tomer",
    "t": "Echt? Du bist auch Ingenieurin? Wo arbeitest du?",
    "en": "Really? You're an engineer too? Where do you work? (informal, to a woman)",
    "he": "באמת? גם את מהנדסת? איפה את עובדת? (לא רשמי)",
    "use": true
   },
   {
    "who": "Julia",
    "t": "In Berlin. Die Arbeit macht mir viel Spaß.",
    "en": "In Berlin. I really enjoy the work.",
    "he": "בברלין. אני מאוד נהנית בעבודה.",
    "hm": "בברלין. אני מאוד נהנה בעבודה.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Mir auch! Ich arbeite sehr gern.",
    "en": "Me too! I love working.",
    "he": "גם אני! אני מאוד אוהב לעבוד."
   },
   {
    "who": "Anna",
    "t": "Du, Lukas? Du arbeitest nicht gern!",
    "en": "You, Lukas? You don't like working!",
    "he": "אתה, לוקאס? אתה לא אוהב לעבוד!"
   },
   {
    "who": "Lukas",
    "t": "Na ja … eigentlich arbeite ich nicht so gern.",
    "en": "Well… actually I don't like working that much.",
    "he": "נו, טוב… בעצם אני לא כל כך אוהב לעבוד.",
    "hf": "נו, טוב… בעצם אני לא כל כך אוהבת לעבוד.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Und du, Anna? Was machst du beruflich?",
    "en": "And you, Anna? What do you do for a living?",
    "he": "ואת, אנה? במה את עובדת?"
   },
   {
    "who": "Anna",
    "t": "Ich bin Ärztin. Meine Arbeit macht mir wirklich Spaß.",
    "en": "I'm a doctor. I really do enjoy my work.",
    "he": "אני רופאה. אני באמת נהנית בעבודה."
   },
   {
    "who": "Lukas",
    "t": "Und ich bin Lukas. Das ist auch ein Beruf!",
    "en": "And I'm Lukas. That's a job too!",
    "he": "ואני לוקאס. גם זה מקצוע!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Julia correct?",
     "he": "מה יוליה מתקנת?"
    },
    "options": [
     {
      "en": "Tomer uses the woman's word for his job",
      "he": "תומר אומר את שם המקצוע שלו בלשון נקבה"
     },
     {
      "en": "Tomer says the wrong city",
      "he": "תומר אומר עיר לא נכונה"
     },
     {
      "en": "Tomer gets her name wrong",
      "he": "תומר טועה בשם שלה"
     }
    ],
    "answer": 0,
    "lines": [
     2,
     3
    ]
   },
   {
    "q": {
     "en": "Where does Julia work?",
     "he": "איפה יוליה עובדת?"
    },
    "options": [
     {
      "en": "In Potsdam",
      "he": "בפוטסדאם"
     },
     {
      "en": "In Berlin",
      "he": "בברלין"
     },
     {
      "en": "In Israel",
      "he": "בישראל"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What does Anna say about Lukas?",
     "he": "מה אנה אומרת על לוקאס?"
    },
    "options": [
     {
      "en": "He doesn't like working",
      "he": "הוא לא אוהב לעבוד"
     },
     {
      "en": "He is a doctor",
      "he": "הוא רופא"
     },
     {
      "en": "He works in Berlin",
      "he": "הוא עובד בברלין"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "de19": {
  "title": {
   "en": "Saturday or Sunday?",
   "he": "שבת או ראשון?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Julia! Hast du am Samstag Zeit?",
    "en": "Hi, Julia! Are you free on Saturday?",
    "he": "היי, יוליה! יש לך זמן בשבת?"
   },
   {
    "who": "Julia",
    "t": "Am Samstag? Nein, am Samstag arbeite ich von neun bis fünf.",
    "en": "On Saturday? No, on Saturday I work from nine to five.",
    "he": "בשבת? לא, בשבת אני עובדת מתשע עד חמש."
   },
   {
    "who": "Tomer",
    "t": "Und am Abend?",
    "en": "And in the evening?",
    "he": "ובערב?"
   },
   {
    "who": "Julia",
    "t": "Am Abend bin ich müde. Aber am Sonntag habe ich Zeit.",
    "en": "In the evening I'm tired. But on Sunday I'm free.",
    "he": "בערב אני עייפה. אבל ביום ראשון יש לי זמן.",
    "hm": "בערב אני עייף. אבל ביום ראשון יש לי זמן.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Super! Was machen wir am Sonntag?",
    "en": "Great! What shall we do on Sunday?",
    "he": "מעולה! מה נעשה ביום ראשון?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Am Sonntag bin ich in Potsdam. Kannst du nach Potsdam kommen?",
    "en": "On Sunday I'm in Potsdam. Can you come to Potsdam?",
    "he": "ביום ראשון אני בפוטסדאם. אתה יכול לבוא לפוטסדאם?"
   },
   {
    "who": "Tomer",
    "t": "Ja, das geht. Um zehn?",
    "en": "Yes, that works. At ten?",
    "he": "כן, זה מסתדר. בעשר?"
   },
   {
    "who": "Julia",
    "t": "Um zehn? Tomer, am Sonntag um zehn bist du noch müde!",
    "en": "At ten? Tomer, on a Sunday at ten you're still tired!",
    "he": "בעשר? תומר, ביום ראשון בעשר אתה עוד עייף!"
   },
   {
    "who": "Tomer",
    "t": "Stimmt … Dann um zwölf?",
    "en": "That's true… Twelve, then?",
    "he": "נכון… אז בשתים־עשרה?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Ja, um zwölf. Bis Sonntag!",
    "en": "Yes, at twelve. See you on Sunday!",
    "he": "כן, בשתים־עשרה. נתראה ביום ראשון!"
   },
   {
    "who": "Tomer",
    "t": "Super. Bis Sonntag, Julia!",
    "en": "Great. See you on Sunday, Julia!",
    "he": "מעולה. נתראה ביום ראשון, יוליה!"
   },
   {
    "who": "Julia",
    "t": "Und, Tomer: um zwölf, nicht um eins!",
    "en": "And, Tomer: at twelve, not at one!",
    "he": "ותומר: בשתים־עשרה, לא באחת!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Julia meet on Saturday?",
     "he": "למה יוליה לא יכולה להיפגש בשבת?"
    },
    "options": [
     {
      "en": "She works from nine to five",
      "he": "היא עובדת מתשע עד חמש"
     },
     {
      "en": "She is in Potsdam",
      "he": "היא בפוטסדאם"
     },
     {
      "en": "She is with her family",
      "he": "היא עם המשפחה שלה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Where is Julia on Sunday?",
     "he": "איפה יוליה ביום ראשון?"
    },
    "options": [
     {
      "en": "At work",
      "he": "בעבודה"
     },
     {
      "en": "In Potsdam",
      "he": "בפוטסדאם"
     },
     {
      "en": "In Berlin",
      "he": "בברלין"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why don't they meet at ten?",
     "he": "למה הם לא נפגשים בעשר?"
    },
    "options": [
     {
      "en": "Julia has to work",
      "he": "יוליה צריכה לעבוד"
     },
     {
      "en": "At ten on a Sunday Tomer is still tired",
      "he": "בעשר ביום ראשון תומר עוד עייף"
     },
     {
      "en": "There is no train at ten",
      "he": "אין רכבת בעשר"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     8
    ]
   }
  ]
 },
 "de20": {
  "title": {
   "en": "The train is late",
   "he": "הרכבת מאחרת"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Entschuldigung, wann fährt der Zug nach Potsdam ab?",
    "en": "Excuse me, when does the train to Potsdam leave?",
    "he": "סליחה, מתי יוצאת הרכבת לפוטסדאם?"
   },
   {
    "who": "Herr Klein",
    "t": "Um elf. Aber heute hat der Zug Verspätung.",
    "en": "At eleven. But today the train is late.",
    "he": "באחת־עשרה. אבל היום הרכבת מאחרת."
   },
   {
    "who": "Tomer",
    "t": "Verspätung? Und wann kommt der Zug in Potsdam an?",
    "en": "Late? And when does the train get to Potsdam?",
    "he": "מאחרת? ומתי הרכבת מגיעה לפוטסדאם?",
    "use": true
   },
   {
    "who": "Herr Klein",
    "t": "Um zwölf, vielleicht um halb eins.",
    "en": "At twelve, maybe at half past twelve.",
    "he": "בשתים־עשרה, אולי בשתים־עשרה וחצי."
   },
   {
    "who": "Tomer",
    "t": "Und muss ich umsteigen?",
    "en": "And do I have to change?",
    "he": "ואני צריך להחליף רכבת?"
   },
   {
    "who": "Herr Klein",
    "t": "Nein, Sie müssen nicht umsteigen.",
    "en": "No, you don't have to change. (formal)",
    "he": "לא, אתה לא צריך להחליף. (רשמי)",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Julia? Der Zug hat Verspätung. Ich komme um halb eins an.",
    "en": "Julia? The train is late. I'll get there at half past twelve.",
    "he": "יוליה? הרכבת מאחרת. אני מגיע בשתים־עשרה וחצי."
   },
   {
    "who": "Julia",
    "t": "Kein Problem. Ich hole dich ab!",
    "en": "No problem. I'll pick you up!",
    "he": "אין בעיה. אני אאסוף אותך!"
   },
   {
    "who": "Tomer",
    "t": "Super, danke! Wo muss ich aussteigen?",
    "en": "Great, thanks! Where do I have to get off?",
    "he": "מעולה, תודה! איפה אני צריך לרדת?",
    "hf": "מעולה, תודה! איפה אני צריכה לרדת?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Na, in Potsdam, Tomer!",
    "en": "Well… in Potsdam, Tomer!",
    "he": "נו, באמת… בפוטסדאם, תומר!"
   },
   {
    "who": "Tomer",
    "t": "Ach so … Entschuldigung. Heute bin ich sehr müde.",
    "en": "Oh, right… Sorry. I'm very tired today.",
    "he": "אה, נכון… סליחה. היום אני עייף מאוד."
   },
   {
    "who": "Julia",
    "t": "Ich habe einen Kaffee für dich. Bis halb eins!",
    "en": "I've got a coffee for you. See you at half past twelve! (informal)",
    "he": "יש לי קפה בשבילך. נתראה בשתים־עשרה וחצי! (לא רשמי)",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is the problem with Tomer's train?",
     "he": "מה הבעיה עם הרכבת של תומר?"
    },
    "options": [
     {
      "en": "It is late",
      "he": "היא מאחרת"
     },
     {
      "en": "He has to change trains",
      "he": "הוא צריך להחליף רכבת"
     },
     {
      "en": "There is no train today",
      "he": "אין היום רכבת"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When does Tomer arrive in Potsdam?",
     "he": "מתי תומר מגיע לפוטסדאם?"
    },
    "options": [
     {
      "en": "At eleven",
      "he": "באחת־עשרה"
     },
     {
      "en": "At half past twelve",
      "he": "בשתים־עשרה וחצי"
     },
     {
      "en": "At half past one",
      "he": "באחת וחצי"
     }
    ],
    "answer": 1,
    "lines": [
     3,
     6
    ]
   },
   {
    "q": {
     "en": "What will Julia do?",
     "he": "מה יוליה תעשה?"
    },
    "options": [
     {
      "en": "Wait for him at home",
      "he": "תחכה לו בבית"
     },
     {
      "en": "Take the train to Berlin",
      "he": "תיסע ברכבת לברלין"
     },
     {
      "en": "Pick him up, with a coffee for him",
      "he": "תאסוף אותו, עם קפה בשבילו"
     }
    ],
    "answer": 2,
    "lines": [
     7,
     11
    ]
   }
  ]
 },
 "de21": {
  "title": {
   "en": "No rolls left",
   "he": "לא נשארו לחמניות"
  },
  "lines": [
   {
    "who": "Frau Berger",
    "t": "Guten Tag! Was darf es sein?",
    "en": "Hello! What would you like?",
    "he": "שלום! מה תרצו?"
   },
   {
    "who": "Tomer",
    "t": "Guten Tag! Sechs Brötchen, bitte.",
    "en": "Hello! Six rolls, please.",
    "he": "שלום! שש לחמניות, בבקשה."
   },
   {
    "who": "Frau Berger",
    "t": "Brötchen? Um halb eins? Es gibt keine Brötchen mehr.",
    "en": "Rolls? At half past twelve? There are no rolls left.",
    "he": "לחמניות? בשתים־עשרה וחצי? לא נשארו לחמניות.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Und Kuchen? Gibt es noch Kuchen?",
    "en": "And cake? Is there any cake left?",
    "he": "ועוגה? נשארה עוד עוגה?"
   },
   {
    "who": "Frau Berger",
    "t": "Ja, es gibt noch Kuchen.",
    "en": "Yes, there's still cake.",
    "he": "כן, עוד יש עוגה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Dann zwei Stück Kuchen, bitte. Und eine Flasche Wasser.",
    "en": "Then two pieces of cake, please. And a bottle of water.",
    "he": "אז שתי פרוסות עוגה, בבקשה. ובקבוק מים.",
    "use": true
   },
   {
    "who": "Frau Berger",
    "t": "Gern. Sonst noch etwas?",
    "en": "Sure. Anything else?",
    "he": "בשמחה. עוד משהו?"
   },
   {
    "who": "Tomer",
    "t": "Nein, danke. Kann ich mit Karte zahlen?",
    "en": "No, thanks. Can I pay by card?",
    "he": "לא, תודה. אפשר לשלם בכרטיס?"
   },
   {
    "who": "Frau Berger",
    "t": "Mit Karte? Nein, das geht hier nicht. Das macht sieben Euro achtzig.",
    "en": "By card? No, you can't here. That's €7.80.",
    "he": "בכרטיס? לא, כאן אי אפשר. זה שבעה אירו ושמונים."
   },
   {
    "who": "Tomer",
    "t": "Aber ich habe kein Geld!",
    "en": "But I don't have any cash!",
    "he": "אבל אין לי מזומן!",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Kein Problem, ich habe Geld. Und Tomer: Brötchen gibt es am Morgen!",
    "en": "No problem, I have money. And Tomer: rolls are for the morning!",
    "he": "אין בעיה, יש לי כסף. ותומר: לחמניות קונים בבוקר!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Tomer get rolls?",
     "he": "למה תומר לא מקבל לחמניות?"
    },
    "options": [
     {
      "en": "The bakery is closed",
      "he": "המאפייה סגורה"
     },
     {
      "en": "There are none left",
      "he": "לא נשארו"
     },
     {
      "en": "They cost too much",
      "he": "הן יקרות מדי"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What do they buy instead?",
     "he": "מה הם קונים במקום?"
    },
    "options": [
     {
      "en": "Two pieces of cake and a bottle of water",
      "he": "שתי פרוסות עוגה ובקבוק מים"
     },
     {
      "en": "Cheese and tomatoes",
      "he": "גבינה ועגבניות"
     },
     {
      "en": "Six rolls and a coffee",
      "he": "שש לחמניות וקפה"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why does Julia pay?",
     "he": "למה יוליה משלמת?"
    },
    "options": [
     {
      "en": "It's Julia's turn",
      "he": "זה התור של יוליה"
     },
     {
      "en": "Tomer forgot his card",
      "he": "תומר שכח את הכרטיס שלו"
     },
     {
      "en": "The bakery doesn't take cards, and Tomer has no cash",
      "he": "במאפייה לא מקבלים כרטיס, ולתומר אין מזומן"
     }
    ],
    "answer": 2,
    "lines": [
     8,
     9,
     10
    ]
   }
  ]
 },
 "de22": {
  "title": {
   "en": "Left, not right",
   "he": "שמאלה, לא ימינה"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Tomer, wo bist du?",
    "en": "Tomer, where are you?",
    "he": "תומר, איפה אתה?"
   },
   {
    "who": "Tomer",
    "t": "Am Bahnhof. Wie komme ich zu dir?",
    "en": "At the station. How do I get to you? (informal)",
    "he": "בתחנה. איך אני מגיע אליך? (לא רשמי)",
    "hf": "בתחנה. איך אני מגיעה אליך? (לא רשמי)",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Ich bin im Supermarkt. Es ist nicht weit. Geh bis zur Ampel und dann rechts.",
    "en": "I'm at the supermarket. It isn't far. Go as far as the lights and then right.",
    "he": "אני בסופרמרקט. זה לא רחוק. לך עד הרמזור ואז ימינה."
   },
   {
    "who": "Tomer",
    "t": "Bis zur Ampel und dann rechts. Okay!",
    "en": "As far as the lights and then right. OK!",
    "he": "עד הרמזור ואז ימינה. בסדר!"
   },
   {
    "who": "Tomer",
    "t": "Entschuldigung, wo ist hier der Supermarkt?",
    "en": "Excuse me, where's the supermarket around here?",
    "he": "סליחה, איפה הסופרמרקט כאן?"
   },
   {
    "who": "Herr Klein",
    "t": "Der Supermarkt? Gehen Sie bis zur Ampel und dann links.",
    "en": "The supermarket? Go as far as the lights and then left.",
    "he": "הסופרמרקט? לך עד הרמזור ואז שמאלה."
   },
   {
    "who": "Tomer",
    "t": "Links? Lukas sagt rechts!",
    "en": "Left? Lukas says right!",
    "he": "שמאלה? לוקאס אומר ימינה!"
   },
   {
    "who": "Herr Klein",
    "t": "Nein, links. Und dann nehmen Sie die zweite Straße links.",
    "en": "No, left. And then take the second street on the left.",
    "he": "לא, שמאלה. ואז קח את הרחוב השני שמאלה."
   },
   {
    "who": "Tomer",
    "t": "Lukas! Es ist links, nicht rechts!",
    "en": "Lukas! It's left, not right!",
    "he": "לוקאס! זה שמאלה, לא ימינה!"
   },
   {
    "who": "Lukas",
    "t": "Echt? Na ja … dann nimm doch ein Taxi!",
    "en": "Really? Oh well… just take a taxi, then! (informal)",
    "he": "באמת? נו, טוב… אז פשוט קח מונית! (לא רשמי)",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ein Taxi? Nein, danke. Es ist nicht weit!",
    "en": "A taxi? No, thanks. It isn't far!",
    "he": "מונית? לא, תודה. זה לא רחוק!",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Gut. Ich warte hier. Und mach schnell!",
    "en": "Fine. I'll wait here. And hurry up! (informal)",
    "he": "טוב. אני מחכה כאן. ותזדרז! (לא רשמי)",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What mistake does Lukas make?",
     "he": "באיזו טעות לוקאס טועה?"
    },
    "options": [
     {
      "en": "He says it is far",
      "he": "הוא אומר שזה רחוק"
     },
     {
      "en": "He says right instead of left",
      "he": "הוא אומר ימינה במקום שמאלה"
     },
     {
      "en": "He names the wrong place",
      "he": "הוא אומר מקום לא נכון"
     }
    ],
    "answer": 1,
    "lines": [
     2,
     5,
     8
    ]
   },
   {
    "q": {
     "en": "Who helps Tomer?",
     "he": "מי עוזר לתומר?"
    },
    "options": [
     {
      "en": "Herr Klein, a man in the street",
      "he": "מר קליין, אדם ברחוב"
     },
     {
      "en": "Julia, on the phone",
      "he": "יוליה, בטלפון"
     },
     {
      "en": "A taxi driver",
      "he": "נהג מונית"
     }
    ],
    "answer": 0,
    "lines": [
     4,
     5
    ]
   },
   {
    "q": {
     "en": "What does Lukas suggest in the end?",
     "he": "מה לוקאס מציע בסוף?"
    },
    "options": [
     {
      "en": "Taking the bus",
      "he": "לקחת אוטובוס"
     },
     {
      "en": "Waiting at the station",
      "he": "לחכות בתחנה"
     },
     {
      "en": "Taking a taxi",
      "he": "לקחת מונית"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "de23": {
  "title": {
   "en": "Sunday at the Roths'",
   "he": "יום ראשון אצל משפחת רוט"
  },
  "lines": [
   {
    "who": "Frau Roth",
    "t": "Guten Tag, Tomer! Kommen Sie herein!",
    "en": "Hello, Tomer! Come in!",
    "he": "שלום, תומר! היכנס!"
   },
   {
    "who": "Tomer",
    "t": "Guten Tag, Frau Roth! Hier, ein Kuchen für Sie.",
    "en": "Hello, Mrs. Roth! Here, a cake for you.",
    "he": "שלום, גברת רוט! הנה, עוגה בשבילך."
   },
   {
    "who": "Frau Roth",
    "t": "Vielen Dank! Aber sag doch du zu mir!",
    "en": "Thank you very much! But do call me \"du\"!",
    "he": "תודה רבה! אבל תפנה אליי ב־du!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Gern! Das ist sehr nett von dir.",
    "en": "Gladly! That's very kind of you.",
    "he": "בשמחה! זה מאוד נחמד מצידך."
   },
   {
    "who": "Frau Roth",
    "t": "Bist du mit dem Zug hier?",
    "en": "Did you come by train?",
    "he": "באת ברכבת?"
   },
   {
    "who": "Tomer",
    "t": "Ja, mit dem Zug, und dann mit dem Bus.",
    "en": "Yes, by train, and then by bus.",
    "he": "כן, ברכבת, ואז באוטובוס.",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Und dein Deutsch ist so gut! Seit wann lernst du Deutsch?",
    "en": "And your German is so good! How long have you been learning German?",
    "he": "והגרמנית שלך כל כך טובה! כמה זמן אתה לומד גרמנית?"
   },
   {
    "who": "Tomer",
    "t": "Seit einem Jahr. Aber ich verstehe noch nicht alles.",
    "en": "For a year. But I don't understand everything yet.",
    "he": "כבר שנה. אבל אני עוד לא מבין הכול.",
    "hf": "כבר שנה. אבל אני עוד לא מבינה הכול.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Tomer, wann fährt dein Zug ab?",
    "en": "Tomer, when does your train leave?",
    "he": "תומר, מתי הרכבת שלך יוצאת?"
   },
   {
    "who": "Tomer",
    "t": "Um acht. Ich muss morgen früh aufstehen.",
    "en": "At eight. I have to get up early tomorrow.",
    "he": "בשמונה. מחר אני צריך לקום מוקדם.",
    "hf": "בשמונה. מחר אני צריכה לקום מוקדם.",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Um acht? Dann essen wir jetzt zusammen. Komm!",
    "en": "At eight? Then let's eat together now. Come!",
    "he": "בשמונה? אז נאכל עכשיו ביחד. בוא!"
   },
   {
    "who": "Julia",
    "t": "Und nach dem Essen gibt es Kuchen!",
    "en": "And after the meal there's cake!",
    "he": "ואחרי הארוחה יש עוגה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How did Tomer get to Potsdam?",
     "he": "איך תומר הגיע לפוטסדאם?"
    },
    "options": [
     {
      "en": "By train, then by bus",
      "he": "ברכבת, ואז באוטובוס"
     },
     {
      "en": "By car",
      "he": "במכונית"
     },
     {
      "en": "By bike",
      "he": "באופניים"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What does Frau Roth ask Tomer to do?",
     "he": "מה גברת רוט מבקשת מתומר?"
    },
    "options": [
     {
      "en": "To speak more slowly",
      "he": "לדבר לאט יותר"
     },
     {
      "en": "To say \"du\" to her",
      "he": "לפנות אליה ב־du"
     },
     {
      "en": "To come back next Sunday",
      "he": "לבוא שוב ביום ראשון הבא"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why do they eat right away?",
     "he": "למה הם אוכלים מיד?"
    },
    "options": [
     {
      "en": "Tomer's train leaves at eight",
      "he": "הרכבת של תומר יוצאת בשמונה"
     },
     {
      "en": "Julia is very hungry",
      "he": "יוליה רעבה מאוד"
     },
     {
      "en": "The cake is for later",
      "he": "העוגה לאחר כך"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     9,
     10
    ]
   }
  ]
 },
 "de24": {
  "title": {
   "en": "The neighbours",
   "he": "השכנים"
  },
  "lines": [
   {
    "who": "Frau Weber",
    "t": "Guten Tag, Tomer! Hier ist die Wohnung. Kommen Sie doch herein!",
    "en": "Hello, Tomer! Here's the flat. Do come in!",
    "he": "שלום, תומר! הנה הדירה. היכנס, בבקשה!"
   },
   {
    "who": "Tomer",
    "t": "Danke! Das ist Julia. Wie viele Zimmer hat die Wohnung?",
    "en": "Thanks! This is Julia. How many rooms does the flat have?",
    "he": "תודה! זאת יוליה. כמה חדרים יש בדירה?"
   },
   {
    "who": "Frau Weber",
    "t": "Zwei Zimmer und eine Küche. Die Zimmer sind nicht groß, aber sehr hell.",
    "en": "Two rooms and a kitchen. The rooms aren't big, but they're very bright.",
    "he": "שני חדרים ומטבח. החדרים לא גדולים, אבל מוארים מאוד."
   },
   {
    "who": "Julia",
    "t": "Schau mal, Tomer! Die Küche hat einen Balkon!",
    "en": "Look, Tomer! The kitchen has a balcony!",
    "he": "תסתכל, תומר! למטבח יש מרפסת!"
   },
   {
    "who": "Tomer",
    "t": "Super! Und wie hoch ist die Miete?",
    "en": "Great! And how much is the rent?",
    "he": "מעולה! וכמה שכר הדירה?"
   },
   {
    "who": "Frau Weber",
    "t": "Neunhundert Euro.",
    "en": "Nine hundred euros.",
    "he": "תשע מאות אירו."
   },
   {
    "who": "Tomer",
    "t": "Neunhundert? Das ist zu viel für mich.",
    "en": "Nine hundred? That's too much for me.",
    "he": "תשע מאות? זה יותר מדי בשבילי.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Tomer, das ist Berlin. Hier ist die Miete immer hoch.",
    "en": "Tomer, this is Berlin. The rent here is always high.",
    "he": "תומר, זו ברלין. פה שכר הדירה תמיד גבוה."
   },
   {
    "who": "Frau Weber",
    "t": "Aber die Nachbarn sind sehr nett: Lukas und Anna!",
    "en": "But the neighbours are very nice: Lukas and Anna!",
    "he": "אבל השכנים נחמדים מאוד: לוקאס ואנה!"
   },
   {
    "who": "Tomer",
    "t": "Lukas und Anna? Dann nehme ich die Wohnung! Ab wann ist sie frei?",
    "en": "Lukas and Anna? Then I'll take the flat! From when is it free?",
    "he": "לוקאס ואנה? אז אני לוקח את הדירה! ממתי היא פנויה?",
    "hf": "לוקאס ואנה? אז אני לוקחת את הדירה! ממתי היא פנויה?",
    "use": true
   },
   {
    "who": "Frau Weber",
    "t": "Ab Montag. Hier sind die Schlüssel.",
    "en": "From Monday. Here are the keys.",
    "he": "מיום שני. הנה המפתחות.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Super! Dann gibt es am Montag Kuchen bei Tomer!",
    "en": "Great! Then on Monday there's cake at Tomer's!",
    "he": "מעולה! אז ביום שני יש עוגה אצל תומר!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How many rooms does the flat have?",
     "he": "כמה חדרים יש בדירה?"
    },
    "options": [
     {
      "en": "Three rooms and a balcony",
      "he": "שלושה חדרים ומרפסת"
     },
     {
      "en": "Two rooms and a kitchen",
      "he": "שני חדרים ומטבח"
     },
     {
      "en": "One big room",
      "he": "חדר אחד גדול"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What does Tomer think of the rent at first?",
     "he": "מה תומר חושב בהתחלה על שכר הדירה?"
    },
    "options": [
     {
      "en": "It is too much for him",
      "he": "שזה יותר מדי בשבילו"
     },
     {
      "en": "It is very cheap",
      "he": "שזה זול מאוד"
     },
     {
      "en": "It is the same as in Tel Aviv",
      "he": "שזה כמו בתל אביב"
     }
    ],
    "answer": 0,
    "lines": [
     5,
     6
    ]
   },
   {
    "q": {
     "en": "Why does Tomer take the flat after all?",
     "he": "למה תומר בכל זאת לוקח את הדירה?"
    },
    "options": [
     {
      "en": "The rent is lower than he thought",
      "he": "שכר הדירה נמוך ממה שחשב"
     },
     {
      "en": "Julia wants to live there",
      "he": "יוליה רוצה לגור שם"
     },
     {
      "en": "His friends Lukas and Anna are the neighbours",
      "he": "החברים שלו, לוקאס ואנה, הם השכנים"
     }
    ],
    "answer": 2,
    "lines": [
     8,
     9
    ]
   }
  ]
 },
 "de25": {
  "title": {
   "en": "Snow for your birthday",
   "he": "שלג ליום ההולדת"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Anna, wie ist das Wetter heute?",
    "en": "Anna, what's the weather like today?",
    "he": "אנה, מה מזג האוויר היום?"
   },
   {
    "who": "Anna",
    "t": "Schau mal! Es regnet, und es ist kalt: acht Grad.",
    "en": "Look! It's raining, and it's cold: eight degrees.",
    "he": "תסתכל! יורד גשם, וקר: שמונה מעלות."
   },
   {
    "who": "Tomer",
    "t": "Acht Grad? In Tel Aviv sind es heute dreißig Grad!",
    "en": "Eight degrees? In Tel Aviv it's thirty degrees today!",
    "he": "שמונה מעלות? בתל אביב יש היום שלושים מעלות!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Ist dir kalt?",
    "en": "Are you cold?",
    "he": "קר לך?"
   },
   {
    "who": "Tomer",
    "t": "Ja, mir ist sehr kalt. Ist das Wetter hier immer so?",
    "en": "Yes, I'm very cold. Is the weather here always like this?",
    "he": "כן, קר לי מאוד. מזג האוויר פה תמיד ככה?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Nein! Im Sommer ist es hier auch heiß, und im Frühling ist Berlin sehr schön.",
    "en": "No! In summer it's hot here too, and in spring Berlin is very beautiful.",
    "he": "לא! בקיץ גם פה חם, ובאביב ברלין יפה מאוד."
   },
   {
    "who": "Tomer",
    "t": "Und im Winter?",
    "en": "And in winter?",
    "he": "ובחורף?"
   },
   {
    "who": "Anna",
    "t": "Im Winter ist es sehr kalt, und es schneit.",
    "en": "In winter it's very cold, and it snows.",
    "he": "בחורף קר מאוד, ויורד שלג.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Es schneit? Super! In Tel Aviv schneit es nicht.",
    "en": "It snows? Great! It doesn't snow in Tel Aviv.",
    "he": "יורד שלג? מעולה! בתל אביב לא יורד שלג.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Sag mal, wann hast du Geburtstag?",
    "en": "Tell me, when's your birthday?",
    "he": "תגיד, מתי יום ההולדת שלך?"
   },
   {
    "who": "Tomer",
    "t": "Im Januar. Und du?",
    "en": "In January. And you?",
    "he": "בינואר. ואת?"
   },
   {
    "who": "Anna",
    "t": "Im Juli. Und im Januar schneit es vielleicht — für dich!",
    "en": "In July. And in January maybe it will snow — for you!",
    "he": "ביולי. ובינואר אולי ירד שלג — בשבילך!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is the weather like in Berlin today?",
     "he": "מה מזג האוויר היום בברלין?"
    },
    "options": [
     {
      "en": "Sunny and warm",
      "he": "שמשי וחמים"
     },
     {
      "en": "It's raining and cold",
      "he": "יורד גשם וקר"
     },
     {
      "en": "It's snowing",
      "he": "יורד שלג"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How warm is it in Tel Aviv today?",
     "he": "כמה חם היום בתל אביב?"
    },
    "options": [
     {
      "en": "Eight degrees",
      "he": "שמונה מעלות"
     },
     {
      "en": "Twenty degrees",
      "he": "עשרים מעלות"
     },
     {
      "en": "Thirty degrees",
      "he": "שלושים מעלות"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why may Tomer get snow for his birthday?",
     "he": "למה אולי יהיה לתומר שלג ביום ההולדת?"
    },
    "options": [
     {
      "en": "His birthday is in January, and it snows in winter",
      "he": "יום ההולדת שלו בינואר, ובחורף יורד שלג"
     },
     {
      "en": "His birthday is in July",
      "he": "יום ההולדת שלו ביולי"
     },
     {
      "en": "It snows in Tel Aviv",
      "he": "בתל אביב יורד שלג"
     }
    ],
    "answer": 0,
    "lines": [
     7,
     10,
     11
    ]
   }
  ]
 },
 "de26": {
  "title": {
   "en": "Lots of pizza",
   "he": "הרבה פיצה"
  },
  "lines": [
   {
    "who": "Julia",
    "t": "Hallo, Tomer! Was hast du heute gemacht?",
    "en": "Hi, Tomer! What did you do today?",
    "he": "היי, תומר! מה עשית היום?"
   },
   {
    "who": "Tomer",
    "t": "Viel! Ich habe die Wohnung aufgeräumt und mit meiner Mutter telefoniert.",
    "en": "Lots! I tidied the flat and talked to my mother on the phone.",
    "he": "הרבה! סידרתי את הדירה ודיברתי עם אמא שלי בטלפון.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Und hast du eingekauft? Heute Abend kommen Anna und Lukas.",
    "en": "And did you do the shopping? Anna and Lukas are coming this evening.",
    "he": "ועשית קניות? הערב אנה ולוקאס באים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Eingekauft? Nein … das habe ich vergessen.",
    "en": "The shopping? No… I forgot.",
    "he": "קניות? לא… שכחתי."
   },
   {
    "who": "Julia",
    "t": "Kein Problem. Ich habe schon eine Pizza bestellt.",
    "en": "No problem. I've already ordered a pizza.",
    "he": "אין בעיה. כבר הזמנתי פיצה.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Hallo! Hier, ich habe Kuchen mitgebracht.",
    "en": "Hi! Here, I've brought some cake.",
    "he": "היי! הנה, הבאתי עוגה."
   },
   {
    "who": "Tomer",
    "t": "Danke, Anna! Und wo ist Lukas?",
    "en": "Thanks, Anna! And where's Lukas?",
    "he": "תודה, אנה! ואיפה לוקאס?"
   },
   {
    "who": "Anna",
    "t": "Er kommt um acht. Er hat auch eine Pizza bestellt.",
    "en": "He's coming at eight. He's ordered a pizza too.",
    "he": "הוא בא בשמונה. גם הוא הזמין פיצה."
   },
   {
    "who": "Julia",
    "t": "Auch eine Pizza? Hat er meine Nachricht nicht bekommen?",
    "en": "A pizza too? Didn't he get my message?",
    "he": "גם פיצה? הוא לא קיבל את ההודעה שלי?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Doch, aber er hat sie nicht verstanden.",
    "en": "He did, but he didn't understand it.",
    "he": "קיבל, אבל הוא לא הבין אותה."
   },
   {
    "who": "Tomer",
    "t": "Na ja … dann gibt es heute viel Pizza!",
    "en": "Oh well… then there's lots of pizza tonight!",
    "he": "נו, טוב… אז הערב יש הרבה פיצה!"
   },
   {
    "who": "Anna",
    "t": "Und Kuchen!",
    "en": "And cake!",
    "he": "ועוגה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Tomer forget to do?",
     "he": "מה תומר שכח לעשות?"
    },
    "options": [
     {
      "en": "Call his mother",
      "he": "להתקשר לאמא שלו"
     },
     {
      "en": "Do the shopping",
      "he": "לעשות קניות"
     },
     {
      "en": "Tidy the flat",
      "he": "לסדר את הדירה"
     }
    ],
    "answer": 1,
    "lines": [
     2,
     3
    ]
   },
   {
    "q": {
     "en": "What did Anna bring?",
     "he": "מה אנה הביאה?"
    },
    "options": [
     {
      "en": "Cake",
      "he": "עוגה"
     },
     {
      "en": "Pizza",
      "he": "פיצה"
     },
     {
      "en": "Beer",
      "he": "בירה"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why is there so much pizza?",
     "he": "למה יש כל כך הרבה פיצה?"
    },
    "options": [
     {
      "en": "Tomer ordered two pizzas",
      "he": "תומר הזמין שתי פיצות"
     },
     {
      "en": "Anna brought pizza",
      "he": "אנה הביאה פיצה"
     },
     {
      "en": "Julia and Lukas both ordered one",
      "he": "גם יוליה וגם לוקאס הזמינו"
     }
    ],
    "answer": 2,
    "lines": [
     4,
     7,
     8
    ]
   }
  ]
 },
 "de27": {
  "title": {
   "en": "Asleep in the cinema",
   "he": "נרדם בקולנוע"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Hallo, Tomer! Was hast du am Wochenende gemacht?",
    "en": "Hi, Tomer! What did you do at the weekend?",
    "he": "היי, תומר! מה עשית בסוף השבוע?"
   },
   {
    "who": "Tomer",
    "t": "Am Samstag sind Julia und ich an den See gefahren.",
    "en": "On Saturday Julia and I went to the lake.",
    "he": "בשבת יוליה ואני נסענו לאגם.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "An den See? Bei acht Grad?",
    "en": "To the lake? At eight degrees?",
    "he": "לאגם? בשמונה מעלות?"
   },
   {
    "who": "Tomer",
    "t": "Ja! Es war kalt, aber sehr schön. Wir sind spazieren gegangen.",
    "en": "Yes! It was cold, but very beautiful. We went for a walk.",
    "he": "כן! היה קר, אבל מאוד יפה. יצאנו להליכה.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Und am Sonntag?",
    "en": "And on Sunday?",
    "he": "וביום ראשון?"
   },
   {
    "who": "Julia",
    "t": "Am Abend sind wir ins Kino gegangen. Der Film war super!",
    "en": "In the evening we went to the cinema. The film was great!",
    "he": "בערב הלכנו לקולנוע. הסרט היה מעולה!",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Und du, Tomer? Wie war der Film?",
    "en": "And you, Tomer? How was the film?",
    "he": "ואתה, תומר? איך היה הסרט?"
   },
   {
    "who": "Julia",
    "t": "Tomer hat nicht viel gesehen. Er ist im Kino eingeschlafen!",
    "en": "Tomer didn't see much. He fell asleep in the cinema!",
    "he": "תומר לא ראה הרבה. הוא נרדם בקולנוע!"
   },
   {
    "who": "Tomer",
    "t": "Ich war so müde! Am Samstag bin ich spät nach Hause gekommen.",
    "en": "I was so tired! On Saturday I got home late.",
    "he": "הייתי כל כך עייף! בשבת חזרתי הביתה מאוחר.",
    "hf": "הייתי כל כך עייפה! בשבת חזרתי הביתה מאוחר.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Ach so. Ich bin am Wochenende zu Hause geblieben und habe einen Film gesehen.",
    "en": "I see. I stayed at home at the weekend and watched a film.",
    "he": "אה, הבנתי. אני נשארתי בבית בסוף השבוע וראיתי סרט."
   },
   {
    "who": "Julia",
    "t": "Und? Bist du eingeschlafen?",
    "en": "And? Did you fall asleep?",
    "he": "נו? נרדמת?"
   },
   {
    "who": "Lukas",
    "t": "Nein! Ich habe den ganzen Film gesehen.",
    "en": "No! I watched the whole film.",
    "he": "לא! ראיתי את כל הסרט."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where did Tomer and Julia go on Saturday?",
     "he": "לאן נסעו תומר ויוליה בשבת?"
    },
    "options": [
     {
      "en": "To the cinema",
      "he": "לקולנוע"
     },
     {
      "en": "To the lake",
      "he": "לאגם"
     },
     {
      "en": "To Potsdam",
      "he": "לפוטסדאם"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What happened at the cinema?",
     "he": "מה קרה בקולנוע?"
    },
    "options": [
     {
      "en": "Tomer fell asleep",
      "he": "תומר נרדם"
     },
     {
      "en": "Julia didn't like the film",
      "he": "הסרט לא מצא חן בעיני יוליה"
     },
     {
      "en": "Lukas came along too",
      "he": "גם לוקאס הצטרף"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "What did Lukas do at the weekend?",
     "he": "מה לוקאס עשה בסוף השבוע?"
    },
    "options": [
     {
      "en": "He went to the lake",
      "he": "הוא נסע לאגם"
     },
     {
      "en": "He worked",
      "he": "הוא עבד"
     },
     {
      "en": "He stayed at home and watched a film",
      "he": "הוא נשאר בבית וראה סרט"
     }
    ],
    "answer": 2,
    "lines": [
     9,
     11
    ]
   }
  ]
 },
 "de28": {
  "title": {
   "en": "Julia's brother",
   "he": "האח של יוליה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Anna, wer ist das? Kennst du ihn?",
    "en": "Anna, who's that? Do you know him?",
    "he": "אנה, מי זה? את מכירה אותו?"
   },
   {
    "who": "Anna",
    "t": "Ja, ich kenne ihn gut. Das ist Max, der Bruder von Julia.",
    "en": "Yes, I know him well. That's Max, Julia's brother.",
    "he": "כן, אני מכירה אותו טוב. זה מקס, האח של יוליה."
   },
   {
    "who": "Tomer",
    "t": "Ihr Bruder? Und wie findest du ihn?",
    "en": "Her brother? And what do you think of him?",
    "he": "האח שלה? ומה דעתך עליו?",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Ich finde ihn sehr nett. Er ist Lehrer in Potsdam.",
    "en": "I think he's very nice. He's a teacher in Potsdam.",
    "he": "הוא נראה לי נחמד מאוד. הוא מורה בפוטסדאם."
   },
   {
    "who": "Max",
    "t": "Hallo! Ich bin Max. Ich kenne dich, oder?",
    "en": "Hi! I'm Max. I know you, don't I?",
    "he": "היי! אני מקס. אני מכיר אותך, נכון?"
   },
   {
    "who": "Tomer",
    "t": "Ich glaube nicht. Ich heiße Tomer.",
    "en": "I don't think so. My name is Tomer.",
    "he": "אני לא חושב. קוראים לי תומר."
   },
   {
    "who": "Max",
    "t": "Doch! Ich habe dich gestern im Supermarkt gesehen.",
    "en": "Yes, I do! I saw you in the supermarket yesterday.",
    "he": "כן, כן! ראיתי אותך אתמול בסופרמרקט.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ach so, stimmt! Ich habe dich auch gesehen.",
    "en": "Oh, right! I saw you too.",
    "he": "אה, נכון! גם אני ראיתי אותך.",
    "use": true
   },
   {
    "who": "Max",
    "t": "Und meine Schwester? Wie findest du sie?",
    "en": "And my sister? What do you think of her?",
    "he": "ואחותי? מה דעתך עליה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Julia? Ich … ich finde sie sehr nett.",
    "en": "Julia? I… I think she's very nice.",
    "he": "יוליה? היא… היא נראית לי נחמדה מאוד."
   },
   {
    "who": "Max",
    "t": "Sehr nett? Gut! Ich glaube, sie mag dich auch.",
    "en": "Very nice? Good! I think she likes you too.",
    "he": "נחמדה מאוד? יופי! נראה לי שגם היא מחבבת אותך."
   },
   {
    "who": "Anna",
    "t": "Na ja … und jetzt hat Tomer keine Zeit mehr für uns!",
    "en": "Well… and now Tomer has no time for us any more!",
    "he": "נו… ועכשיו לתומר כבר אין זמן בשבילנו!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Who is Max?",
     "he": "מי זה מקס?"
    },
    "options": [
     {
      "en": "Julia's brother",
      "he": "האח של יוליה"
     },
     {
      "en": "Anna's boyfriend",
      "he": "החבר של אנה"
     },
     {
      "en": "A teacher from Tel Aviv",
      "he": "מורה מתל אביב"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Where did Max see Tomer?",
     "he": "איפה מקס ראה את תומר?"
    },
    "options": [
     {
      "en": "At the station",
      "he": "בתחנה"
     },
     {
      "en": "In the supermarket",
      "he": "בסופרמרקט"
     },
     {
      "en": "At the cinema",
      "he": "בקולנוע"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What does Max tell Tomer at the end?",
     "he": "מה מקס אומר לתומר בסוף?"
    },
    "options": [
     {
      "en": "Julia has a boyfriend",
      "he": "שליוליה יש חבר"
     },
     {
      "en": "Julia lives in Potsdam",
      "he": "שיוליה גרה בפוטסדאם"
     },
     {
      "en": "Julia likes Tomer too",
      "he": "שגם יוליה מחבבת את תומר"
     }
    ],
    "answer": 2,
    "lines": [
     10
    ]
   }
  ]
 },
 "de29": {
  "title": {
   "en": "Whose jacket?",
   "he": "של מי הז׳קט?"
  },
  "lines": [
   {
    "who": "Frau Roth",
    "t": "Tomer, schmeckt es dir?",
    "en": "Tomer, do you like the food?",
    "he": "תומר, טעים לך?"
   },
   {
    "who": "Tomer",
    "t": "Ja, sehr! Das schmeckt mir.",
    "en": "Yes, very much! I like it.",
    "he": "כן, מאוד! זה טעים לי.",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Das ist schön. Möchtest du noch etwas?",
    "en": "That's nice. Would you like some more?",
    "he": "יופי. רוצה עוד?"
   },
   {
    "who": "Tomer",
    "t": "Ja, gern! Und wo ist Max heute?",
    "en": "Yes, please! And where's Max today?",
    "he": "כן, בשמחה! ואיפה מקס היום?"
   },
   {
    "who": "Julia",
    "t": "Ihm geht es nicht so gut. Er ist zu Hause geblieben.",
    "en": "He's not so well. He stayed at home.",
    "he": "הוא לא מרגיש כל כך טוב. הוא נשאר בבית.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Echt? Kann ich ihm helfen?",
    "en": "Really? Can I help him?",
    "he": "באמת? אני יכול לעזור לו?",
    "hf": "באמת? אני יכולה לעזור לו?",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Danke, Tomer. Ich rufe ihn heute Abend an.",
    "en": "Thanks, Tomer. I'll call him this evening.",
    "he": "תודה, תומר. אני אתקשר אליו הערב.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Tomer, wem gehört die Jacke hier? Ist das deine?",
    "en": "Tomer, whose is this jacket? Is it yours?",
    "he": "תומר, של מי הז׳קט הזה? הוא שלך?"
   },
   {
    "who": "Tomer",
    "t": "Nein, die gehört mir nicht. Sie ist zu klein für mich!",
    "en": "No, it isn't mine. It's too small for me!",
    "he": "לא, הוא לא שלי. הוא קטן עליי!"
   },
   {
    "who": "Frau Roth",
    "t": "Die gehört Max. Und Tomer, passt dir Freitag? Dann kommt Max auch.",
    "en": "It's Max's. And Tomer, does Friday work for you? Max is coming then too.",
    "he": "הוא של מקס. ותומר, יום שישי מתאים לך? אז גם מקס בא."
   },
   {
    "who": "Tomer",
    "t": "Freitag passt mir gut. Vielen Dank!",
    "en": "Friday works for me. Thank you very much!",
    "he": "יום שישי מתאים לי. תודה רבה!"
   },
   {
    "who": "Julia",
    "t": "Und am Freitag macht Tomer den Kuchen!",
    "en": "And on Friday Tomer makes the cake!",
    "he": "וביום שישי תומר מכין את העוגה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why isn't Max at dinner?",
     "he": "למה מקס לא בארוחה?"
    },
    "options": [
     {
      "en": "He has to work",
      "he": "הוא צריך לעבוד"
     },
     {
      "en": "He isn't well",
      "he": "הוא לא מרגיש טוב"
     },
     {
      "en": "He is in Potsdam",
      "he": "הוא בפוטסדאם"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Whose jacket is it?",
     "he": "של מי הז׳קט?"
    },
    "options": [
     {
      "en": "Max's",
      "he": "של מקס"
     },
     {
      "en": "Tomer's",
      "he": "של תומר"
     },
     {
      "en": "Julia's",
      "he": "של יוליה"
     }
    ],
    "answer": 0,
    "lines": [
     7,
     8,
     9
    ]
   },
   {
    "q": {
     "en": "What will Tomer do on Friday?",
     "he": "מה תומר יעשה ביום שישי?"
    },
    "options": [
     {
      "en": "Call Max",
      "he": "יתקשר למקס"
     },
     {
      "en": "Buy a jacket",
      "he": "יקנה ז׳קט"
     },
     {
      "en": "Come to dinner and make the cake",
      "he": "יבוא לארוחה ויכין את העוגה"
     }
    ],
    "answer": 2,
    "lines": [
     9,
     10,
     11
    ]
   }
  ]
 },
 "de30": {
  "title": {
   "en": "Eight degrees and a lake",
   "he": "שמונה מעלות ואגם"
  },
  "lines": [
   {
    "who": "Dr. Wolf",
    "t": "Guten Tag! Was fehlt Ihnen?",
    "en": "Hello! What's the matter?",
    "he": "שלום! מה הבעיה?"
   },
   {
    "who": "Tomer",
    "t": "Ich fühle mich nicht gut. Ich habe Fieber und Kopfschmerzen.",
    "en": "I don't feel well. I have a temperature and a headache.",
    "he": "אני לא מרגיש טוב. יש לי חום וכאב ראש.",
    "hf": "אני לא מרגישה טוב. יש לי חום וכאב ראש.",
    "use": true
   },
   {
    "who": "Dr. Wolf",
    "t": "Seit wann haben Sie das?",
    "en": "How long have you had it?",
    "he": "ממתי יש לך את זה?"
   },
   {
    "who": "Tomer",
    "t": "Seit drei Tagen. Und ich habe auch Halsschmerzen.",
    "en": "For three days. And I have a sore throat too.",
    "he": "כבר שלושה ימים. ויש לי גם כאב גרון.",
    "use": true
   },
   {
    "who": "Dr. Wolf",
    "t": "Was haben Sie am Wochenende gemacht?",
    "en": "What did you do at the weekend?",
    "he": "מה עשית בסוף השבוע?"
   },
   {
    "who": "Tomer",
    "t": "Am Samstag bin ich an den See gefahren. Es war kalt, aber sehr schön.",
    "en": "On Saturday I went to the lake. It was cold, but very beautiful.",
    "he": "בשבת נסעתי לאגם. היה קר, אבל מאוד יפה."
   },
   {
    "who": "Dr. Wolf",
    "t": "Bei acht Grad? Und dann sind Sie spät nach Hause gekommen?",
    "en": "At eight degrees? And then you got home late?",
    "he": "בשמונה מעלות? ואז חזרת הביתה מאוחר?"
   },
   {
    "who": "Tomer",
    "t": "Ja … und am Sonntag bin ich im Kino eingeschlafen.",
    "en": "Yes… and on Sunday I fell asleep in the cinema.",
    "he": "כן… וביום ראשון נרדמתי בקולנוע.",
    "use": true
   },
   {
    "who": "Dr. Wolf",
    "t": "Sie sind krank. Bleiben Sie bis Montag im Bett, und nehmen Sie die Tabletten dreimal am Tag.",
    "en": "You're ill. Stay in bed until Monday, and take the tablets three times a day.",
    "he": "אתה חולה. תישאר במיטה עד יום שני, וקח את הכדורים שלוש פעמים ביום."
   },
   {
    "who": "Tomer",
    "t": "Bis Montag? Aber ich muss arbeiten!",
    "en": "Until Monday? But I have to work!",
    "he": "עד יום שני? אבל אני צריך לעבוד!",
    "hf": "עד יום שני? אבל אני צריכה לעבוד!",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Arbeiten? Nein, Tomer. Du bist krank! Ich komme heute Abend mit Tee.",
    "en": "Work? No, Tomer. You're ill! I'll come over this evening with tea.",
    "he": "לעבוד? לא, תומר. אתה חולה! אני אבוא הערב עם תה."
   },
   {
    "who": "Dr. Wolf",
    "t": "Gute Besserung!",
    "en": "Get well soon!",
    "he": "רפואה שלמה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What's wrong with Tomer?",
     "he": "מה הבעיה של תומר?"
    },
    "options": [
     {
      "en": "His back and his feet hurt",
      "he": "כואבים לו הגב והרגליים"
     },
     {
      "en": "A headache, a temperature and a sore throat",
      "he": "כאב ראש, חום וכאב גרון"
     },
     {
      "en": "He is only tired",
      "he": "הוא רק עייף"
     }
    ],
    "answer": 1,
    "lines": [
     1,
     3
    ]
   },
   {
    "q": {
     "en": "What did Tomer do at the weekend?",
     "he": "מה תומר עשה בסוף השבוע?"
    },
    "options": [
     {
      "en": "He went to the lake when it was eight degrees",
      "he": "הוא נסע לאגם כשהיו שמונה מעלות"
     },
     {
      "en": "He stayed at home",
      "he": "הוא נשאר בבית"
     },
     {
      "en": "He worked",
      "he": "הוא עבד"
     }
    ],
    "answer": 0,
    "lines": [
     5,
     6
    ]
   },
   {
    "q": {
     "en": "What does the doctor tell him to do?",
     "he": "מה הרופאה אומרת לו לעשות?"
    },
    "options": [
     {
      "en": "Go back to work",
      "he": "לחזור לעבודה"
     },
     {
      "en": "Stay in bed until Monday and take tablets",
      "he": "להישאר במיטה עד יום שני ולקחת כדורים"
     },
     {
      "en": "Come back tomorrow",
      "he": "לחזור מחר"
     }
    ],
    "answer": 1,
    "lines": [
     8
    ]
   }
  ]
 },
 "de31": {
  "title": {
   "en": "Thursday at ten",
   "he": "יום חמישי בעשר"
  },
  "lines": [
   {
    "who": "Frau Neumann",
    "t": "Praxis Dr. Wolf, Neumann, guten Tag!",
    "en": "Dr Wolf's practice, Neumann speaking, hello!",
    "he": "המרפאה של ד״ר וולף, מדברת נוימן, שלום!"
   },
   {
    "who": "Tomer",
    "t": "Guten Tag, hier ist Tomer. Ich hätte gern noch einen Termin.",
    "en": "Hello, this is Tomer. I'd like another appointment.",
    "he": "שלום, מדבר תומר. הייתי רוצה לקבוע עוד תור."
   },
   {
    "who": "Frau Neumann",
    "t": "Einen Moment, bitte … Hätten Sie am Mittwoch um acht Zeit?",
    "en": "One moment, please… Would you have time on Wednesday at eight?",
    "he": "רגע אחד, בבקשה… יהיה לך זמן ביום רביעי בשמונה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Um acht? Das ist sehr früh. Wäre Donnerstag möglich?",
    "en": "At eight? That's very early. Would Thursday be possible?",
    "he": "בשמונה? זה מוקדם מאוד. יום חמישי יהיה אפשרי?",
    "use": true
   },
   {
    "who": "Frau Neumann",
    "t": "Am Donnerstag … ja, um zehn. Würde Ihnen das passen?",
    "en": "On Thursday… yes, at ten. Would that suit you?",
    "he": "ביום חמישי… כן, בעשר. זה יתאים לך?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ja, das wäre super. Und könnte ich mit Frau Dr. Wolf sprechen?",
    "en": "Yes, that would be great. And could I speak to Dr Wolf?",
    "he": "כן, זה יהיה מעולה. ואפשר לדבר עם ד״ר וולף?"
   },
   {
    "who": "Frau Neumann",
    "t": "Sie ist gerade nicht da. Kann sie Sie zurückrufen?",
    "en": "She isn't here at the moment. Can she call you back?",
    "he": "היא לא נמצאת כרגע. היא יכולה לחזור אליך?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ja, gern. Sie hat meine Nummer.",
    "en": "Yes, please. She has my number.",
    "he": "כן, בבקשה. יש לה את המספר שלי."
   },
   {
    "who": "Frau Neumann",
    "t": "Gut. Und wie ist Ihr Nachname? Würden Sie das bitte buchstabieren?",
    "en": "Good. And what's your surname? Would you spell it, please?",
    "he": "טוב. ומה שם המשפחה שלך? תוכל לאיית אותו, בבקשה?"
   },
   {
    "who": "Tomer",
    "t": "B, E, N, und dann D, A, V wie Vater, I, D.",
    "en": "B, E, N, and then D, A, V as in \"Vater\", I, D.",
    "he": "B,‏ E,‏ N, ואז D,‏ A,‏ V כמו Vater,‏ I,‏ D."
   },
   {
    "who": "Frau Neumann",
    "t": "Danke. Also, bis Donnerstag um zehn!",
    "en": "Thank you. So, see you on Thursday at ten!",
    "he": "תודה. אז נתראה ביום חמישי בעשר!"
   },
   {
    "who": "Tomer",
    "t": "Vielen Dank! Bis Donnerstag!",
    "en": "Thank you very much! See you on Thursday!",
    "he": "תודה רבה! נתראה ביום חמישי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why doesn't Tomer take Wednesday?",
     "he": "למה תומר לא לוקח את יום רביעי?"
    },
    "options": [
     {
      "en": "Eight o'clock is too early for him",
      "he": "שמונה מוקדם מדי בשבילו"
     },
     {
      "en": "He works on Wednesday",
      "he": "הוא עובד ביום רביעי"
     },
     {
      "en": "The doctor isn't there on Wednesday",
      "he": "הרופאה לא נמצאת ביום רביעי"
     }
    ],
    "answer": 0,
    "lines": [
     2,
     3
    ]
   },
   {
    "q": {
     "en": "When is the new appointment?",
     "he": "מתי התור החדש?"
    },
    "options": [
     {
      "en": "Wednesday at eight",
      "he": "יום רביעי בשמונה"
     },
     {
      "en": "Thursday at ten",
      "he": "יום חמישי בעשר"
     },
     {
      "en": "Friday at ten",
      "he": "יום שישי בעשר"
     }
    ],
    "answer": 1,
    "lines": [
     4,
     10
    ]
   },
   {
    "q": {
     "en": "Why can't Tomer speak to Dr Wolf?",
     "he": "למה תומר לא יכול לדבר עם ד״ר וולף?"
    },
    "options": [
     {
      "en": "She is ill",
      "he": "היא חולה"
     },
     {
      "en": "She isn't there at the moment",
      "he": "היא לא נמצאת כרגע"
     },
     {
      "en": "She doesn't speak English",
      "he": "היא לא מדברת אנגלית"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   }
  ]
 },
 "de32": {
  "title": {
   "en": "Late again?",
   "he": "שוב באיחור?"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Hallo, Julia! Schön, dass du da bist! Wo ist Tomer?",
    "en": "Hi, Julia! How nice that you came! Where's Tomer?",
    "he": "היי, יוליה! כמה טוב שבאת! איפה תומר?"
   },
   {
    "who": "Julia",
    "t": "Ich weiß nicht. Ich glaube, dass er noch im Zug ist.",
    "en": "I don't know. I think that he's still on the train.",
    "he": "אני לא יודעת. אני חושבת שהוא עוד ברכבת.",
    "hm": "אני לא יודע. אני חושב שהוא עוד ברכבת.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Im Zug? Oder ist er im Kino eingeschlafen?",
    "en": "On the train? Or has he fallen asleep in the cinema?",
    "he": "ברכבת? או שהוא נרדם בקולנוע?"
   },
   {
    "who": "Tomer",
    "t": "Hallo! Tut mir leid, dass ich zu spät komme!",
    "en": "Hi! Sorry I'm late!",
    "he": "היי! סליחה שאני מאחר!"
   },
   {
    "who": "Anna",
    "t": "Kein Problem. Warum kommst du so spät?",
    "en": "No problem. Why are you so late?",
    "he": "אין בעיה. למה אתה מגיע כל כך מאוחר?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Weil der Zug Verspätung hatte.",
    "en": "Because the train was late.",
    "he": "כי הרכבת איחרה.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Der Zug? Ich finde, dass Tomer immer zu spät kommt!",
    "en": "The train? I think Tomer is always late!",
    "he": "הרכבת? לדעתי תומר תמיד מאחר!"
   },
   {
    "who": "Julia",
    "t": "Das stimmt nicht! Er kommt nicht immer zu spät.",
    "en": "That's not true! He isn't always late.",
    "he": "זה לא נכון! הוא לא תמיד מאחר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Danke, Julia. Und wo ist Max? Kommt er auch?",
    "en": "Thanks, Julia. And where's Max? Is he coming too?",
    "he": "תודה, יוליה. ואיפה מקס? גם הוא בא?"
   },
   {
    "who": "Julia",
    "t": "Nein. Er kann nicht kommen, weil er morgen früh arbeiten muss.",
    "en": "No. He can't come because he has to work early tomorrow.",
    "he": "לא. הוא לא יכול לבוא כי הוא צריך לעבוד מחר מוקדם.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Schade, dass er nicht kommen kann. Aber jetzt essen wir!",
    "en": "A pity he can't come. But now let's eat!",
    "he": "חבל שהוא לא יכול לבוא. אבל עכשיו אוכלים!"
   },
   {
    "who": "Lukas",
    "t": "Ja! Und ich hoffe, dass die Pizza noch warm ist.",
    "en": "Yes! And I hope the pizza is still warm.",
    "he": "כן! ואני מקווה שהפיצה עוד חמה."
   },
   {
    "who": "Anna",
    "t": "Tut mir leid, Lukas. Die Pizza ist schon kalt.",
    "en": "Sorry, Lukas. The pizza's already cold.",
    "he": "סליחה, לוקאס. הפיצה כבר קרה."
   },
   {
    "who": "Tomer",
    "t": "Ich weiß, ich weiß. Aber ich habe etwas für euch: einen Kuchen!",
    "en": "I know, I know. But I've got something for you: a cake!",
    "he": "אני יודע, אני יודע. אבל יש לי משהו בשבילכם: עוגה!"
   },
   {
    "who": "Lukas",
    "t": "Einen Kuchen? Dann ist es kein Problem, dass du zu spät kommst!",
    "en": "A cake? Then it's no problem that you're late!",
    "he": "עוגה? אז זאת לא בעיה שאתה מאחר!"
   },
   {
    "who": "Julia",
    "t": "Und ich finde, dass Pizza auch kalt gut schmeckt.",
    "en": "And I think pizza tastes good cold, too.",
    "he": "ואני חושבת שפיצה טעימה גם קרה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Tomer late?",
     "he": "למה תומר מאחר?"
    },
    "options": [
     {
      "en": "The train was late",
      "he": "הרכבת איחרה"
     },
     {
      "en": "He fell asleep in the cinema",
      "he": "הוא נרדם בקולנוע"
     },
     {
      "en": "He had to work",
      "he": "הוא היה צריך לעבוד"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why isn't Max coming?",
     "he": "למה מקס לא בא?"
    },
    "options": [
     {
      "en": "He is ill",
      "he": "הוא חולה"
     },
     {
      "en": "He has to work early tomorrow",
      "he": "הוא צריך לעבוד מחר מוקדם"
     },
     {
      "en": "He doesn't like pizza",
      "he": "הוא לא אוהב פיצה"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   },
   {
    "q": {
     "en": "What does Lukas think?",
     "he": "מה לוקאס חושב?"
    },
    "options": [
     {
      "en": "That Tomer is always late",
      "he": "שתומר תמיד מאחר"
     },
     {
      "en": "That the train is never late",
      "he": "שהרכבת אף פעם לא מאחרת"
     },
     {
      "en": "That the pizza is cold",
      "he": "שהפיצה קרה"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   }
  ]
 },
 "de33": {
  "title": {
   "en": "A film at eight",
   "he": "סרט בשמונה"
  },
  "lines": [
   {
    "who": "Julia",
    "t": "Tomer, wir gehen heute Abend ins Kino. Wenn du Zeit hast, komm doch mit!",
    "en": "Tomer, we're going to the cinema this evening. If you have time, come along!",
    "he": "תומר, אנחנו הולכים הערב לקולנוע. אם יש לך זמן, בוא איתנו!"
   },
   {
    "who": "Tomer",
    "t": "Ich weiß nicht, ob ich Zeit habe. Ich bin noch bei der Arbeit.",
    "en": "I don't know if I'll have time. I'm still at work.",
    "he": "אני לא יודע אם יהיה לי זמן. אני עוד בעבודה."
   },
   {
    "who": "Julia",
    "t": "Wann kommst du nach Hause?",
    "en": "When are you coming home?",
    "he": "מתי אתה בא הביתה?"
   },
   {
    "who": "Tomer",
    "t": "Um sieben, glaube ich. Weißt du, wann der Film anfängt?",
    "en": "At seven, I think. Do you know when the film starts?",
    "he": "בשבע, אני חושב. את יודעת מתי הסרט מתחיל?",
    "hf": "בשבע, אני חושבת. את יודעת מתי הסרט מתחיל?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Um acht. Max kommt auch mit.",
    "en": "At eight. Max is coming too.",
    "he": "בשמונה. גם מקס בא."
   },
   {
    "who": "Tomer",
    "t": "Super! Weißt du, ob Lukas und Anna auch kommen?",
    "en": "Great! Do you know if Lukas and Anna are coming too?",
    "he": "מעולה! את יודעת אם גם לוקאס ואנה באים?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Das weiß ich nicht. Ich frage mal.",
    "en": "I don't know. I'll ask.",
    "he": "את זה אני לא יודעת. אני אשאל."
   },
   {
    "who": "Tomer",
    "t": "Gut. Wenn ich nach Hause komme, rufe ich dich an.",
    "en": "Good. When I get home, I'll call you.",
    "he": "טוב. כשאגיע הביתה, אתקשר אלייך."
   },
   {
    "who": "Julia",
    "t": "Und wenn du zu müde bist?",
    "en": "And if you're too tired?",
    "he": "ואם תהיה עייף מדי?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Dann brauche ich einen Kaffee!",
    "en": "Then I'll need a coffee!",
    "he": "אז אצטרך קפה!",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Okay! Sag Bescheid, wenn du zu Hause bist.",
    "en": "OK! Let me know when you're home.",
    "he": "בסדר! תעדכן אותי כשתהיה בבית.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Alles klar. Bis dann!",
    "en": "All right. See you!",
    "he": "הכול ברור. נתראה!"
   },
   {
    "who": "Tomer",
    "t": "Hallo, Julia! Ich bin jetzt zu Hause. Wo ist das Kino?",
    "en": "Hi, Julia! I'm home now. Where's the cinema?",
    "he": "היי, יוליה! אני עכשיו בבית. איפה הקולנוע?"
   },
   {
    "who": "Julia",
    "t": "Am Markt. Weißt du, wo das ist?",
    "en": "On the market square. Do you know where that is?",
    "he": "בכיכר השוק. אתה יודע איפה זה?"
   },
   {
    "who": "Tomer",
    "t": "Nein, ich weiß nicht, wo das ist. Kannst du mich abholen?",
    "en": "No, I don't know where that is. Can you pick me up?",
    "he": "לא, אני לא יודע איפה זה. את יכולה לאסוף אותי?"
   },
   {
    "who": "Julia",
    "t": "Klar! Wenn du willst, hole ich dich um halb acht ab.",
    "en": "Sure! If you like, I'll pick you up at half past seven.",
    "he": "בטח! אם אתה רוצה, אאסוף אותך בשבע וחצי."
   },
   {
    "who": "Tomer",
    "t": "Super, danke! Und kommen Lukas und Anna auch?",
    "en": "Great, thanks! And are Lukas and Anna coming too?",
    "he": "מעולה, תודה! ולוקאס ואנה גם באים?"
   },
   {
    "who": "Julia",
    "t": "Ja! Dann sind wir fünf — mit Max.",
    "en": "Yes! So there are five of us — with Max.",
    "he": "כן! אז אנחנו חמישה — עם מקס."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where is Tomer when Julia calls?",
     "he": "איפה תומר כשיוליה מתקשרת?"
    },
    "options": [
     {
      "en": "At work",
      "he": "בעבודה"
     },
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At the cinema",
      "he": "בקולנוע"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When does the film start?",
     "he": "מתי הסרט מתחיל?"
    },
    "options": [
     {
      "en": "At seven",
      "he": "בשבע"
     },
     {
      "en": "At eight",
      "he": "בשמונה"
     },
     {
      "en": "At ten",
      "he": "בעשר"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What will Tomer do if he is too tired?",
     "he": "מה תומר יעשה אם יהיה עייף מדי?"
    },
    "options": [
     {
      "en": "Stay at home",
      "he": "יישאר בבית"
     },
     {
      "en": "Have a coffee",
      "he": "ישתה קפה"
     },
     {
      "en": "Call Max",
      "he": "יתקשר למקס"
     }
    ],
    "answer": 1,
    "lines": [
     8,
     9
    ]
   }
  ]
 },
 "de34": {
  "title": {
   "en": "In the fridge",
   "he": "במקרר"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Julia, wo ist mein Handy? Ich finde es nicht.",
    "en": "Julia, where's my phone? I can't find it.",
    "he": "יוליה, איפה הטלפון שלי? אני לא מוצא אותו."
   },
   {
    "who": "Julia",
    "t": "Liegt es auf dem Tisch?",
    "en": "Is it on the table?",
    "he": "הוא על השולחן?"
   },
   {
    "who": "Tomer",
    "t": "Nein, auf dem Tisch liegt nur meine Jacke.",
    "en": "No, there's only my jacket on the table.",
    "he": "לא, על השולחן יש רק את הז׳קט שלי.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Und in der Tasche?",
    "en": "And in the bag?",
    "he": "ובתיק?"
   },
   {
    "who": "Tomer",
    "t": "Nein. Und meine Schlüssel sind auch nicht da!",
    "en": "No. And my keys aren't there either!",
    "he": "לא. וגם המפתחות שלי לא שם!",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Komm mal in die Küche! Hier ist die Milch — nicht im Kühlschrank!",
    "en": "Come into the kitchen! Here's the milk — not in the fridge!",
    "he": "בוא רגע למטבח! הנה החלב — לא במקרר!"
   },
   {
    "who": "Tomer",
    "t": "Ach so. Dann stell die Milch bitte in den Kühlschrank.",
    "en": "Oh, I see. Then please put the milk in the fridge.",
    "he": "אה, הבנתי. אז תכניסי בבקשה את החלב למקרר.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Okay … Tomer! Dein Handy liegt im Kühlschrank!",
    "en": "OK… Tomer! Your phone is lying in the fridge!",
    "he": "בסדר… תומר! הטלפון שלך מונח במקרר!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Im Kühlschrank? Und die Schlüssel?",
    "en": "In the fridge? And the keys?",
    "he": "במקרר? והמפתחות?"
   },
   {
    "who": "Julia",
    "t": "Sie sind auch hier — neben dem Käse!",
    "en": "They're here too — next to the cheese!",
    "he": "גם הם כאן — ליד הגבינה!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Vielen Dank, Julia! Was machen wir jetzt?",
    "en": "Thanks a lot, Julia! What shall we do now?",
    "he": "תודה רבה, יוליה! מה עושים עכשיו?"
   },
   {
    "who": "Julia",
    "t": "Jetzt gehen wir ins Kino. Und das Handy kommt mit — nicht in den Kühlschrank!",
    "en": "Now we're going to the cinema. And the phone comes along — not into the fridge!",
    "he": "עכשיו הולכים לקולנוע. והטלפון בא איתנו — לא למקרר!"
   },
   {
    "who": "Tomer",
    "t": "Gut, ich nehme meine Jacke. Ist das Kino weit von hier?",
    "en": "Good, I'll take my jacket. Is the cinema far from here?",
    "he": "טוב, אני לוקח את הז׳קט שלי. הקולנוע רחוק מכאן?"
   },
   {
    "who": "Julia",
    "t": "Nein, es ist neben dem Supermarkt, am Bahnhof.",
    "en": "No, it's next to the supermarket, at the station.",
    "he": "לא, הוא ליד הסופרמרקט, בתחנת הרכבת."
   },
   {
    "who": "Tomer",
    "t": "Okay. Das Handy lege ich in die Tasche — nicht in den Kühlschrank!",
    "en": "OK. I'm putting the phone in my bag — not in the fridge!",
    "he": "בסדר. את הטלפון אני שם בתיק — לא במקרר!"
   },
   {
    "who": "Julia",
    "t": "Und wohin kommen die Schlüssel?",
    "en": "And where do the keys go?",
    "he": "ולאן הולכים המפתחות?"
   },
   {
    "who": "Tomer",
    "t": "Auch in die Tasche. Und die Milch steht jetzt im Kühlschrank. Alles in Ordnung!",
    "en": "In the bag too. And the milk is in the fridge now. Everything's fine!",
    "he": "גם לתיק. והחלב עכשיו במקרר. הכול בסדר!"
   },
   {
    "who": "Julia",
    "t": "Super! Dann los — der Film ist um acht!",
    "en": "Great! Let's go, then — the film's at eight!",
    "he": "מעולה! אז יוצאים — הסרט בשמונה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where was the milk?",
     "he": "איפה היה החלב?"
    },
    "options": [
     {
      "en": "On the table",
      "he": "על השולחן"
     },
     {
      "en": "In the kitchen, not in the fridge",
      "he": "במטבח, לא במקרר"
     },
     {
      "en": "In Tomer's bag",
      "he": "בתיק של תומר"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Where does Julia find the phone?",
     "he": "איפה יוליה מוצאת את הטלפון?"
    },
    "options": [
     {
      "en": "In the fridge",
      "he": "במקרר"
     },
     {
      "en": "On the table",
      "he": "על השולחן"
     },
     {
      "en": "In the bag",
      "he": "בתיק"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Where are the keys?",
     "he": "איפה המפתחות?"
    },
    "options": [
     {
      "en": "In Tomer's bag",
      "he": "בתיק של תומר"
     },
     {
      "en": "In the fridge, next to the cheese",
      "he": "במקרר, ליד הגבינה"
     },
     {
      "en": "On the table",
      "he": "על השולחן"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "de35": {
  "title": {
   "en": "The best cake in Potsdam",
   "he": "העוגה הכי טובה בפוטסדאם"
  },
  "lines": [
   {
    "who": "Julia",
    "t": "Tomer, am Sonntag fahren wir nach Potsdam. Nehmen wir den Zug oder den Bus?",
    "en": "Tomer, on Sunday we're going to Potsdam. Shall we take the train or the bus?",
    "he": "תומר, ביום ראשון אנחנו נוסעים לפוטסדאם. ניקח את הרכבת או את האוטובוס?"
   },
   {
    "who": "Tomer",
    "t": "Am besten nehmen wir den Zug. Der Zug ist schneller als der Bus.",
    "en": "We'd better take the train. The train is faster than the bus.",
    "he": "הכי טוב שניקח את הרכבת. הרכבת מהירה יותר מהאוטובוס."
   },
   {
    "who": "Julia",
    "t": "Aber der Zug hat immer Verspätung!",
    "en": "But the train is always late!",
    "he": "אבל הרכבת תמיד מאחרת!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Nicht immer. Und mit dem Bus müssen wir umsteigen.",
    "en": "Not always. And by bus we have to change.",
    "he": "לא תמיד. ובאוטובוס צריך להחליף.",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Hallo, ihr zwei! Tomer, was trinkst du lieber, Kaffee oder Tee?",
    "en": "Hello, you two! Tomer, what would you like, coffee or tea?",
    "he": "שלום לשניכם! תומר, מה אתה מעדיף, קפה או תה?"
   },
   {
    "who": "Tomer",
    "t": "Lieber Kaffee, bitte.",
    "en": "Coffee, please.",
    "he": "קפה, בבקשה."
   },
   {
    "who": "Max",
    "t": "Und ich trinke lieber Bier!",
    "en": "And I'd rather drink beer!",
    "he": "ואני מעדיף לשתות בירה!",
    "hf": "ואני מעדיפה לשתות בירה!",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Max, es ist zwei Uhr! Hier, Tomer: Kuchen. Das ist der beste Kuchen in Potsdam!",
    "en": "Max, it's two o'clock! Here, Tomer: cake. It's the best cake in Potsdam!",
    "he": "מקס, השעה שתיים! הנה, תומר: עוגה. זאת העוגה הכי טובה בפוטסדאם!"
   },
   {
    "who": "Tomer",
    "t": "Er schmeckt sehr gut! Viel besser als mein Kuchen.",
    "en": "It's delicious! Much better than my cake.",
    "he": "היא טעימה מאוד! הרבה יותר טובה מהעוגה שלי."
   },
   {
    "who": "Julia",
    "t": "Stimmt! Dein Kuchen ist nicht so gut wie der hier.",
    "en": "True! Your cake isn't as good as this one.",
    "he": "נכון! העוגה שלך לא טובה כמו זאת.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Na ja … am liebsten esse ich Pizza!",
    "en": "Oh well… what I like best is pizza!",
    "he": "נו, טוב… אני הכי אוהב פיצה!"
   },
   {
    "who": "Max",
    "t": "Ich auch! Am besten bestellen wir heute Abend eine Pizza.",
    "en": "Me too! We'd best order a pizza tonight.",
    "he": "גם אני! הכי טוב שנזמין הערב פיצה.",
    "use": true
   },
   {
    "who": "Frau Roth",
    "t": "Möchtest du noch Kuchen, Tomer?",
    "en": "Would you like some more cake, Tomer?",
    "he": "אתה רוצה עוד עוגה, תומר?"
   },
   {
    "who": "Tomer",
    "t": "Ja, gern! Der Kuchen ist viel besser als Pizza.",
    "en": "Yes, please! The cake is much better than pizza.",
    "he": "כן, בשמחה! העוגה הרבה יותר טובה מפיצה."
   },
   {
    "who": "Max",
    "t": "Was? Nein! Pizza ist besser als Kuchen.",
    "en": "What? No! Pizza is better than cake.",
    "he": "מה? לא! פיצה יותר טובה מעוגה."
   },
   {
    "who": "Julia",
    "t": "Ihr zwei! Am besten essen wir heute Abend Kuchen und Pizza!",
    "en": "You two! We'd best have cake and pizza tonight!",
    "he": "שניכם! הכי טוב שנאכל הערב גם עוגה וגם פיצה!"
   },
   {
    "who": "Frau Roth",
    "t": "Genau! Und ich trinke lieber Kaffee als Bier, Max.",
    "en": "Exactly! And I'd rather drink coffee than beer, Max.",
    "he": "בדיוק! ואני מעדיפה לשתות קפה ולא בירה, מקס."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Tomer want to take the train?",
     "he": "למה תומר רוצה לנסוע ברכבת?"
    },
    "options": [
     {
      "en": "It's faster than the bus",
      "he": "היא מהירה יותר מהאוטובוס"
     },
     {
      "en": "It's never late",
      "he": "היא אף פעם לא מאחרת"
     },
     {
      "en": "Julia likes it",
      "he": "יוליה אוהבת אותה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Max prefer to drink?",
     "he": "מה מקס מעדיף לשתות?"
    },
    "options": [
     {
      "en": "Coffee",
      "he": "קפה"
     },
     {
      "en": "Tea",
      "he": "תה"
     },
     {
      "en": "Beer",
      "he": "בירה"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What does Max suggest for the evening?",
     "he": "מה מקס מציע לערב?"
    },
    "options": [
     {
      "en": "Ordering a pizza",
      "he": "להזמין פיצה"
     },
     {
      "en": "Baking a cake",
      "he": "לאפות עוגה"
     },
     {
      "en": "Taking the bus home",
      "he": "לחזור הביתה באוטובוס"
     }
    ],
    "answer": 0,
    "lines": [
     11
    ]
   }
  ]
 },
 "de36": {
  "title": {
   "en": "No tickets, no train",
   "he": "בלי כרטיסים, בלי רכבת"
  },
  "lines": [
   {
    "who": "Lukas",
    "t": "Hallo, Tomer! Wo warst du am Samstag? Ich wollte dich anrufen.",
    "en": "Hi, Tomer! Where were you on Saturday? I wanted to call you.",
    "he": "היי, תומר! איפה היית בשבת? רציתי להתקשר אליך."
   },
   {
    "who": "Tomer",
    "t": "Ich war mit Julia in Potsdam. Julia wollte ins Kino gehen.",
    "en": "I was in Potsdam with Julia. Julia wanted to go to the cinema.",
    "he": "הייתי עם יוליה בפוטסדאם. יוליה רצתה ללכת לקולנוע.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Und? Wie war der Film?",
    "en": "And? How was the film?",
    "he": "נו? איך היה הסרט?"
   },
   {
    "who": "Tomer",
    "t": "Wir haben keinen Film gesehen. Es gab keine Karten mehr!",
    "en": "We didn't see a film. There were no tickets left!",
    "he": "לא ראינו שום סרט. לא נשארו כרטיסים!",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Schade! Und dann?",
    "en": "Pity! And then?",
    "he": "חבל! ואז?"
   },
   {
    "who": "Tomer",
    "t": "Dann sind wir essen gegangen. Aber wir mussten lange warten.",
    "en": "Then we went out to eat. But we had to wait a long time.",
    "he": "אז יצאנו לאכול. אבל היינו צריכים לחכות הרבה זמן.",
    "use": true
   },
   {
    "who": "Lukas",
    "t": "Wie lange?",
    "en": "How long?",
    "he": "כמה זמן?"
   },
   {
    "who": "Tomer",
    "t": "Bis neun! Es waren so viele Leute da, und ich hatte so viel Hunger …",
    "en": "Until nine! There were so many people there, and I was so hungry…",
    "he": "עד תשע! היו שם כל כך הרבה אנשים, ואני הייתי כל כך רעב…"
   },
   {
    "who": "Lukas",
    "t": "Und wie bist du nach Hause gekommen?",
    "en": "And how did you get home?",
    "he": "ואיך הגעת הביתה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Es gab ein Problem mit dem Zug. Wir mussten ein Taxi nehmen.",
    "en": "There was a problem with the train. We had to take a taxi.",
    "he": "הייתה בעיה עם הרכבת. היינו צריכים לקחת מונית."
   },
   {
    "who": "Lukas",
    "t": "Ein Taxi von Potsdam? Das kostet viel!",
    "en": "A taxi from Potsdam? That costs a lot!",
    "he": "מונית מפוטסדאם? זה עולה הרבה!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Ja … Und du? Was hast du am Samstag gemacht?",
    "en": "Yes… And you? What did you do on Saturday?",
    "he": "כן… ואתה? מה עשית בשבת?"
   },
   {
    "who": "Lukas",
    "t": "Ich war zu Hause, mit Pizza und einem Film. Kein Problem, kein Taxi!",
    "en": "I was at home, with pizza and a film. No problem, no taxi!",
    "he": "הייתי בבית, עם פיצה וסרט. בלי בעיות, בלי מונית!"
   },
   {
    "who": "Tomer",
    "t": "Und Anna? War sie auch zu Hause?",
    "en": "And Anna? Was she at home too?",
    "he": "ואנה? גם היא הייתה בבית?"
   },
   {
    "who": "Lukas",
    "t": "Nein, sie musste am Samstag arbeiten. Sie ist spät nach Hause gekommen.",
    "en": "No, she had to work on Saturday. She got home late.",
    "he": "לא, היא הייתה צריכה לעבוד בשבת. היא חזרה הביתה מאוחר."
   },
   {
    "who": "Tomer",
    "t": "Julia möchte am Sonntag noch einmal nach Potsdam fahren. Kommst du mit?",
    "en": "Julia wants to go to Potsdam again on Sunday. Are you coming along?",
    "he": "יוליה רוצה לנסוע שוב לפוטסדאם ביום ראשון. אתה מצטרף?"
   },
   {
    "who": "Lukas",
    "t": "Nach Potsdam? Mit dem Zug? Nein, danke!",
    "en": "To Potsdam? By train? No, thanks!",
    "he": "לפוטסדאם? ברכבת? לא, תודה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why didn't Tomer and Julia see a film?",
     "he": "למה תומר ויוליה לא ראו סרט?"
    },
    "options": [
     {
      "en": "There were no tickets left",
      "he": "לא נשארו כרטיסים"
     },
     {
      "en": "The cinema was closed",
      "he": "הקולנוע היה סגור"
     },
     {
      "en": "Julia was ill",
      "he": "יוליה הייתה חולה"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What happened when they went out to eat?",
     "he": "מה קרה כשהם יצאו לאכול?"
    },
    "options": [
     {
      "en": "They had to wait a long time",
      "he": "הם היו צריכים לחכות הרבה זמן"
     },
     {
      "en": "There was no pizza",
      "he": "לא הייתה פיצה"
     },
     {
      "en": "Tomer forgot his money",
      "he": "תומר שכח את הכסף שלו"
     }
    ],
    "answer": 0,
    "lines": [
     5,
     7
    ]
   },
   {
    "q": {
     "en": "How did they get home?",
     "he": "איך הם הגיעו הביתה?"
    },
    "options": [
     {
      "en": "By bus",
      "he": "באוטובוס"
     },
     {
      "en": "By train",
      "he": "ברכבת"
     },
     {
      "en": "By taxi",
      "he": "במונית"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "de37": {
  "title": {
   "en": "Not late this time",
   "he": "הפעם לא באיחור"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Tomer, wie fühlst du dich? Bist du noch krank?",
    "en": "Tomer, how are you feeling? Are you still ill?",
    "he": "תומר, איך אתה מרגיש? אתה עוד חולה?"
   },
   {
    "who": "Tomer",
    "t": "Nein. Mir geht's gut. Und ich freue mich auf heute Abend!",
    "en": "No. I'm fine. And I'm looking forward to this evening!",
    "he": "לא. אני בסדר. ואני כבר מחכה לערב!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Auf heute Abend? Was ist heute Abend?",
    "en": "This evening? What's on this evening?",
    "he": "לערב? מה יש הערב?"
   },
   {
    "who": "Tomer",
    "t": "Julia hat Geburtstag. Wir treffen uns um acht bei Max.",
    "en": "It's Julia's birthday. We're meeting at eight at Max's.",
    "he": "ליוליה יש יום הולדת. אנחנו נפגשים בשמונה אצל מקס.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Ach ja! Lukas und ich kommen auch. Max hat uns gestern angerufen.",
    "en": "Oh yes! Lukas and I are coming too. Max called us yesterday.",
    "he": "אה, נכון! גם לוקאס ואני באים. מקס התקשר אלינו אתמול."
   },
   {
    "who": "Lukas",
    "t": "Tomer, es ist schon sieben! Beeil dich!",
    "en": "Tomer, it's already seven! Hurry up!",
    "he": "תומר, כבר שבע! תזדרז!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Einen Moment! Wo ist mein Schlüssel? Ich kann ihn nicht finden …",
    "en": "One moment! Where's my key? I can't find it…",
    "he": "רגע אחד! איפה המפתח שלי? אני לא מוצא אותו…"
   },
   {
    "who": "Anna",
    "t": "Dein Schlüssel liegt auf dem Tisch! Komm, wir müssen uns beeilen!",
    "en": "Your key is on the table! Come on, we have to hurry!",
    "he": "המפתח שלך על השולחן! בוא, אנחנו צריכים להזדרז!",
    "use": true
   },
   {
    "who": "Max",
    "t": "Hallo, Tomer! Schön, dass du da bist. Setz dich doch!",
    "en": "Hi, Tomer! How nice that you came. Do sit down!",
    "he": "היי, תומר! כמה טוב שבאת. שב, שב!"
   },
   {
    "who": "Julia",
    "t": "Tomer! Ich freue mich so!",
    "en": "Tomer! I'm so happy!",
    "he": "תומר! אני כל כך שמחה!"
   },
   {
    "who": "Tomer",
    "t": "Alles Gute zum Geburtstag, Julia! Hier, für dich.",
    "en": "Happy birthday, Julia! Here, for you.",
    "he": "יום הולדת שמח, יוליה! הנה, בשבילך.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Danke! Und heute kommst du nicht zu spät!",
    "en": "Thank you! And today you're not late!",
    "he": "תודה! והיום אתה לא מאחר!"
   },
   {
    "who": "Tomer",
    "t": "Ich weiß! Und ich freue mich so, dass ich hier bin.",
    "en": "I know! And I'm so happy to be here.",
    "he": "אני יודע! ואני כל כך שמח שאני כאן."
   },
   {
    "who": "Max",
    "t": "Wir auch! Komm, jetzt gibt es Kaffee und Kuchen.",
    "en": "So are we! Come on, now there's coffee and cake.",
    "he": "גם אנחנו! בוא, עכשיו יש קפה ועוגה."
   },
   {
    "who": "Julia",
    "t": "Tomer, erinnerst du dich an den Kuchen in Potsdam?",
    "en": "Tomer, do you remember the cake in Potsdam?",
    "he": "תומר, אתה זוכר את העוגה בפוטסדאם?"
   },
   {
    "who": "Tomer",
    "t": "Ja, klar! Das war der beste Kuchen in Potsdam!",
    "en": "Yes, of course! That was the best cake in Potsdam!",
    "he": "כן, בטח! זאת הייתה העוגה הכי טובה בפוטסדאם!"
   },
   {
    "who": "Julia",
    "t": "Genau. Und meine Mutter hat ihn heute für uns gemacht!",
    "en": "Exactly. And my mother made it for us today!",
    "he": "בדיוק. ואמא שלי הכינה אותה היום בשבילנו!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Tomer looking forward to this evening?",
     "he": "למה תומר מחכה לערב?"
    },
    "options": [
     {
      "en": "It's Julia's birthday",
      "he": "זה יום ההולדת של יוליה"
     },
     {
      "en": "He's going on holiday",
      "he": "הוא יוצא לחופשה"
     },
     {
      "en": "He's going to the sea",
      "he": "הוא נוסע לים"
     }
    ],
    "answer": 0,
    "lines": [
     1,
     3
    ]
   },
   {
    "q": {
     "en": "Where and when do they meet?",
     "he": "איפה ומתי הם נפגשים?"
    },
    "options": [
     {
      "en": "At Max's at eight",
      "he": "אצל מקס בשמונה"
     },
     {
      "en": "At the cinema at ten",
      "he": "בקולנוע בעשר"
     },
     {
      "en": "At Anna's at eight",
      "he": "אצל אנה בשמונה"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Where is Tomer's key?",
     "he": "איפה המפתח של תומר?"
    },
    "options": [
     {
      "en": "In his bag",
      "he": "בתיק שלו"
     },
     {
      "en": "On the table",
      "he": "על השולחן"
     },
     {
      "en": "In the fridge",
      "he": "במקרר"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "de38": {
  "title": {
   "en": "A jacket from Tel Aviv",
   "he": "ז׳קט מתל אביב"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Tomer, es ist so kalt! Wo ist deine Jacke?",
    "en": "Tomer, it's so cold! Where's your jacket?",
    "he": "תומר, כל כך קר! איפה הז׳קט שלך?"
   },
   {
    "who": "Tomer",
    "t": "Das ist meine Jacke. Sie ist aus Tel Aviv.",
    "en": "This is my jacket. It's from Tel Aviv.",
    "he": "זה הז׳קט שלי. הוא מתל אביב."
   },
   {
    "who": "Anna",
    "t": "Aus Tel Aviv? Die ist nicht warm! Komm, wir brauchen eine warme Jacke für dich.",
    "en": "From Tel Aviv? It isn't warm! Come on, we need a warm jacket for you.",
    "he": "מתל אביב? הוא לא חם! בוא, צריך למצוא לך ז׳קט חם."
   },
   {
    "who": "Herr Becker",
    "t": "Guten Tag! Kann ich Ihnen helfen?",
    "en": "Hello! Can I help you?",
    "he": "שלום! אפשר לעזור לכם?"
   },
   {
    "who": "Tomer",
    "t": "Ja, bitte. Ich suche eine warme Jacke, in Größe M.",
    "en": "Yes, please. I'm looking for a warm jacket, in size M.",
    "he": "כן, בבקשה. אני מחפש ז׳קט חם, במידה M."
   },
   {
    "who": "Herr Becker",
    "t": "Hier, bitte: die schwarze Jacke oder die blaue?",
    "en": "Here you are: the black jacket or the blue one?",
    "he": "הנה, בבקשה: הז׳קט השחור או הכחול?"
   },
   {
    "who": "Anna",
    "t": "Die blaue gefällt mir besser. Die Farbe steht dir gut!",
    "en": "I like the blue one better. The colour suits you!",
    "he": "הכחול מוצא חן בעיניי יותר. הצבע מתאים לך!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Kann ich sie anprobieren?",
    "en": "May I try it on?",
    "he": "אפשר למדוד אותו?"
   },
   {
    "who": "Herr Becker",
    "t": "Gern. … Und? Passt sie?",
    "en": "Of course… Well? Does it fit?",
    "he": "בבקשה… נו? הוא במידה?"
   },
   {
    "who": "Tomer",
    "t": "Ja, sie passt gut. Was kostet die blaue Jacke?",
    "en": "Yes, it (the jacket) fits well. How much is the blue jacket?",
    "he": "כן, הוא (הז׳קט) במידה. כמה עולה הז׳קט הכחול?",
    "use": true
   },
   {
    "who": "Herr Becker",
    "t": "Zweihundert Euro. Die schwarze kostet neunzig.",
    "en": "Two hundred euros. The black one costs ninety.",
    "he": "מאתיים אירו. השחור עולה תשעים."
   },
   {
    "who": "Tomer",
    "t": "Zweihundert? Das ist mir zu teuer. Ich nehme die schwarze!",
    "en": "Two hundred? That's too expensive for me. I'll take the black one!",
    "he": "מאתיים? זה יקר לי מדי. אני אקח את השחור!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Na ja … Schwarz steht dir auch gut.",
    "en": "Oh well… black suits you too.",
    "he": "נו, טוב… גם שחור מתאים לך.",
    "use": true
   },
   {
    "who": "Herr Becker",
    "t": "Brauchen Sie auch neue Schuhe?",
    "en": "Do you need new shoes too?",
    "he": "אתה צריך גם נעליים חדשות?"
   },
   {
    "who": "Tomer",
    "t": "Nein, danke. Aber ich suche auch einen warmen Pullover.",
    "en": "No, thanks. But I'm also looking for a warm jumper.",
    "he": "לא, תודה. אבל אני מחפש גם סוודר חם."
   },
   {
    "who": "Herr Becker",
    "t": "Hier, bitte. Der blaue Pullover kostet nur fünfzig Euro.",
    "en": "Here you are. The blue jumper is only fifty euros.",
    "he": "הנה, בבקשה. הסוודר הכחול עולה רק חמישים אירו."
   },
   {
    "who": "Anna",
    "t": "Nimm den blauen, Tomer! Er ist schön und nicht so teuer.",
    "en": "Take the blue one, Tomer! It's nice and not so expensive.",
    "he": "קח את הכחול, תומר! הוא יפה ולא כל כך יקר."
   },
   {
    "who": "Tomer",
    "t": "Gut, ich nehme ihn. Jetzt ist mir nicht mehr kalt!",
    "en": "OK, I'll take it. Now I'm not cold any more!",
    "he": "טוב, אני לוקח אותו. עכשיו כבר לא קר לי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Tomer need a new jacket?",
     "he": "למה תומר צריך ז׳קט חדש?"
    },
    "options": [
     {
      "en": "His jacket from Tel Aviv isn't warm",
      "he": "הז׳קט שלו מתל אביב לא חם"
     },
     {
      "en": "He lost his jacket",
      "he": "הוא איבד את הז׳קט שלו"
     },
     {
      "en": "His jacket is too small",
      "he": "הז׳קט שלו קטן מדי"
     }
    ],
    "answer": 0,
    "lines": [
     1,
     2
    ]
   },
   {
    "q": {
     "en": "Which jacket does Anna like better?",
     "he": "איזה ז׳קט מוצא חן בעיני אנה יותר?"
    },
    "options": [
     {
      "en": "The black one",
      "he": "השחור"
     },
     {
      "en": "The blue one",
      "he": "הכחול"
     },
     {
      "en": "The red one",
      "he": "האדום"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why does Tomer take the black jacket?",
     "he": "למה תומר לוקח את הז׳קט השחור?"
    },
    "options": [
     {
      "en": "The blue one is too expensive",
      "he": "הכחול יקר מדי"
     },
     {
      "en": "The blue one doesn't fit",
      "he": "הכחול לא במידה שלו"
     },
     {
      "en": "Anna likes black better",
      "he": "אנה מעדיפה שחור"
     }
    ],
    "answer": 0,
    "lines": [
     10,
     11
    ]
   }
  ]
 },
 "de39": {
  "title": {
   "en": "The sea in November",
   "he": "הים בנובמבר"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hallo, Julia! Hast du Lust, am Samstag ans Meer zu fahren?",
    "en": "Hi, Julia! Do you fancy going to the sea on Saturday?",
    "he": "היי, יוליה! בא לך לנסוע לים בשבת?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Ans Meer? Im November? Tomer, es ist kalt!",
    "en": "To the sea? In November? Tomer, it's cold!",
    "he": "לים? בנובמבר? תומר, קר!"
   },
   {
    "who": "Tomer",
    "t": "Ich weiß. Aber das Meer fehlt mir so.",
    "en": "I know. But I miss the sea so much.",
    "he": "אני יודע. אבל אני כל כך מתגעגע לים."
   },
   {
    "who": "Julia",
    "t": "Okay … aber nur mit der warmen Jacke!",
    "en": "OK… but only with the warm jacket!",
    "he": "בסדר… אבל רק עם הז׳קט החם!"
   },
   {
    "who": "Tomer",
    "t": "Gute Idee! Wollen wir um acht den Zug nehmen?",
    "en": "Good idea! Shall we take the train at eight?",
    "he": "רעיון טוב! ניקח את הרכבת בשמונה?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Um acht? Am Samstag? Lass uns lieber um zehn fahren.",
    "en": "At eight? On a Saturday? Let's go at ten instead.",
    "he": "בשמונה? בשבת? עדיף שניסע בעשר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Gut, um zehn. Wollen wir Lukas und Anna auch fragen?",
    "en": "Fine, at ten. Shall we ask Lukas and Anna too?",
    "he": "טוב, בעשר. נשאל גם את לוקאס ואנה?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Nein, lass uns zusammen fahren — nur wir zwei.",
    "en": "No, let's go together — just the two of us.",
    "he": "לא, בוא ניסע ביחד — רק שנינו.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Okay! Und am Abend gehen wir zusammen essen, ja?",
    "en": "OK! And in the evening we'll go out to eat together, right?",
    "he": "בסדר! ובערב נצא לאכול ביחד, כן?"
   },
   {
    "who": "Julia",
    "t": "Ja, gern! Danke für die Einladung, Tomer.",
    "en": "Yes, I'd love to! Thanks for the invitation, Tomer.",
    "he": "כן, בשמחה! תודה על ההזמנה, תומר."
   },
   {
    "who": "Tomer",
    "t": "Ich freue mich so! Lass uns morgen telefonieren.",
    "en": "I'm so happy! Let's talk on the phone tomorrow.",
    "he": "אני כל כך שמח! בואי נדבר מחר בטלפון."
   },
   {
    "who": "Julia",
    "t": "Gut, bis morgen! Und die warme Jacke, ja?",
    "en": "OK, see you tomorrow! And the warm jacket, right?",
    "he": "טוב, נתראה מחר! והז׳קט החם, כן?"
   },
   {
    "who": "Julia",
    "t": "Hallo, Tomer! Hast du Zeit? Ich habe eine Idee für Samstag.",
    "en": "Hi, Tomer! Have you got a minute? I've got an idea for Saturday.",
    "he": "היי, תומר! יש לך רגע? יש לי רעיון לשבת."
   },
   {
    "who": "Tomer",
    "t": "Ja, klar! Was denn?",
    "en": "Yes, sure! What is it?",
    "he": "כן, בטח! מה?"
   },
   {
    "who": "Julia",
    "t": "Wollen wir am Abend am Meer Pizza essen?",
    "en": "Shall we have pizza by the sea in the evening?",
    "he": "שנאכל פיצה ליד הים בערב?"
   },
   {
    "who": "Tomer",
    "t": "Super! Aber es ist schwer, im November am Meer eine gute Pizza zu finden.",
    "en": "Great! But it's hard to find a good pizza by the sea in November.",
    "he": "מעולה! אבל קשה למצוא פיצה טובה ליד הים בנובמבר."
   },
   {
    "who": "Julia",
    "t": "Okay, ich versuche es. Tschüss, Tomer, bis Samstag!",
    "en": "OK, I'll try. Bye, Tomer, see you on Saturday!",
    "he": "בסדר, אני אנסה. ביי, תומר, נתראה בשבת!"
   },
   {
    "who": "Tomer",
    "t": "Danke, Julia! Tschüss!",
    "en": "Thanks, Julia! Bye!",
    "he": "תודה, יוליה! ביי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Julia not sure about the trip?",
     "he": "למה יוליה לא בטוחה לגבי הנסיעה?"
    },
    "options": [
     {
      "en": "It's November, and it's cold",
      "he": "זה נובמבר, וקר"
     },
     {
      "en": "She has to work",
      "he": "היא צריכה לעבוד"
     },
     {
      "en": "She doesn't like the sea",
      "he": "היא לא אוהבת את הים"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When will they take the train?",
     "he": "מתי הם ייקחו את הרכבת?"
    },
    "options": [
     {
      "en": "At eight",
      "he": "בשמונה"
     },
     {
      "en": "At ten",
      "he": "בעשר"
     },
     {
      "en": "At twelve",
      "he": "בשתים־עשרה"
     }
    ],
    "answer": 1,
    "lines": [
     4,
     5,
     6
    ]
   },
   {
    "q": {
     "en": "Who is going to the sea?",
     "he": "מי נוסע לים?"
    },
    "options": [
     {
      "en": "Tomer, Julia, Lukas and Anna",
      "he": "תומר, יוליה, לוקאס ואנה"
     },
     {
      "en": "Tomer, Julia and Max",
      "he": "תומר, יוליה ומקס"
     },
     {
      "en": "Only Tomer and Julia",
      "he": "רק תומר ויוליה"
     }
    ],
    "answer": 2,
    "lines": [
     6,
     7
    ]
   }
  ]
 },
 "de40": {
  "title": {
   "en": "A day at the sea",
   "he": "יום בים"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Hallo, Tomer! Wie war's am Meer? Erzähl mal!",
    "en": "Hi, Tomer! How was it at the sea? Tell me!",
    "he": "היי, תומר! איך היה בים? נו, ספר!"
   },
   {
    "who": "Tomer",
    "t": "Zuerst hatte Julia keine Lust — im November ans Meer!",
    "en": "At first Julia didn't feel like it — the sea in November!",
    "he": "בהתחלה ליוליה לא היה חשק — ים בנובמבר!"
   },
   {
    "who": "Tomer",
    "t": "Aber dann war es toll. Am Morgen haben wir um zehn den Zug genommen.",
    "en": "But then it was great. In the morning we took the train at ten.",
    "he": "אבל אז היה מעולה. בבוקר לקחנו את הרכבת בעשר.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Und? Hatte der Zug Verspätung?",
    "en": "And? Was the train late?",
    "he": "נו? הרכבת איחרה?"
   },
   {
    "who": "Tomer",
    "t": "Nein! Um eins waren wir am Meer.",
    "en": "No! At one we were at the sea.",
    "he": "לא! באחת היינו בים."
   },
   {
    "who": "Tomer",
    "t": "Zuerst sind wir spazieren gegangen. Es war kalt, aber sehr schön.",
    "en": "First we went for a walk. It was cold, but very beautiful.",
    "he": "קודם יצאנו להליכה. היה קר, אבל מאוד יפה.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Und dann?",
    "en": "And then?",
    "he": "ואז?"
   },
   {
    "who": "Tomer",
    "t": "Dann gab es Kaffee und Kuchen. Der Kuchen war super!",
    "en": "Then there was coffee and cake. The cake was great!",
    "he": "אחר כך היו קפה ועוגה. העוגה הייתה מעולה!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Und am Abend? Was ist dann passiert?",
    "en": "And in the evening? What happened then?",
    "he": "ובערב? מה קרה אז?"
   },
   {
    "who": "Tomer",
    "t": "Am Abend sind wir essen gegangen. Danach mussten wir lange auf den Zug warten.",
    "en": "In the evening we went out to eat. After that we had to wait a long time for the train.",
    "he": "בערב יצאנו לאכול. אחר כך היינו צריכים לחכות הרבה זמן לרכבת.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Am Ende sind wir spät nach Hause gekommen. Aber es war ein toller Tag!",
    "en": "In the end we got home late. But it was a great day!",
    "he": "בסוף הגענו הביתה מאוחר. אבל זה היה יום מעולה!",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Und Julia? Was sagt sie?",
    "en": "And Julia? What does she say?",
    "he": "ויוליה? מה היא אומרת?"
   },
   {
    "who": "Tomer",
    "t": "Sie sagt, dass sie im Sommer noch einmal ans Meer fahren möchte.",
    "en": "She says she wants to go to the sea again in summer.",
    "he": "היא אומרת שהיא רוצה לנסוע לים שוב בקיץ."
   },
   {
    "who": "Anna",
    "t": "Und du? Möchtest du auch noch einmal ans Meer fahren?",
    "en": "And you? Would you like to go to the sea again too?",
    "he": "ואתה? גם אתה רוצה לנסוע שוב לים?"
   },
   {
    "who": "Tomer",
    "t": "Ja, aber im Sommer ist es wärmer. Dann kommst du auch mit, okay?",
    "en": "Yes, but in summer it's warmer. Then you'll come too, OK?",
    "he": "כן, אבל בקיץ יותר חם. ואז גם את באה, בסדר?"
   },
   {
    "who": "Anna",
    "t": "Schön! Weißt du was, Tomer? Ich glaube, Berlin ist jetzt dein Zuhause.",
    "en": "Lovely! You know what, Tomer? I think Berlin is your home now.",
    "he": "יופי! אתה יודע מה, תומר? אני חושבת שברלין היא עכשיו הבית שלך."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How did Julia feel about the trip at first?",
     "he": "מה יוליה הרגישה בהתחלה לגבי הנסיעה?"
    },
    "options": [
     {
      "en": "She didn't feel like it",
      "he": "לא היה לה חשק"
     },
     {
      "en": "She was very happy",
      "he": "היא שמחה מאוד"
     },
     {
      "en": "She was ill",
      "he": "היא הייתה חולה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What did they do first at the sea?",
     "he": "מה הם עשו קודם בים?"
    },
    "options": [
     {
      "en": "They went for a walk",
      "he": "יצאו להליכה"
     },
     {
      "en": "They ate cake",
      "he": "אכלו עוגה"
     },
     {
      "en": "They took a taxi",
      "he": "לקחו מונית"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why did they get home late?",
     "he": "למה הם הגיעו הביתה מאוחר?"
    },
    "options": [
     {
      "en": "They had to wait a long time for the train",
      "he": "הם היו צריכים לחכות הרבה זמן לרכבת"
     },
     {
      "en": "They went to a bar",
      "he": "הם הלכו לבר"
     },
     {
      "en": "They missed the taxi",
      "he": "הם פספסו את המונית"
     }
    ],
    "answer": 0,
    "lines": [
     9,
     10
    ]
   }
  ]
 },
 "de41": {
  "title": {
   "en": "It was in my bag",
   "he": "הוא היה בתיק שלי"
  },
  "lines": [
   {
    "who": "Frau Krause",
    "t": "Guten Morgen! Was kann ich für Sie tun?",
    "en": "Good morning! What can I do for you?",
    "he": "בוקר טוב! במה אפשר לעזור?"
   },
   {
    "who": "Tomer",
    "t": "Guten Morgen! Ich möchte mich anmelden. Hier ist mein Pass.",
    "en": "Good morning! I'd like to register my address. Here's my passport.",
    "he": "בוקר טוב! הייתי רוצה לרשום את הכתובת שלי. הנה הדרכון שלי."
   },
   {
    "who": "Frau Krause",
    "t": "Danke. Und haben Sie auch die Wohnungsgeberbestätigung?",
    "en": "Thank you. And do you have the landlord's confirmation too?",
    "he": "תודה. ויש לך גם את אישור בעל הדירה?"
   },
   {
    "who": "Tomer",
    "t": "Ich habe hier den Mietvertrag. Brauchen Sie den auch?",
    "en": "I've got the tenancy agreement here. Do you need that too?",
    "he": "יש לי פה את חוזה השכירות. את צריכה גם אותו?",
    "use": true
   },
   {
    "who": "Frau Krause",
    "t": "Nein, den Mietvertrag brauche ich nicht. Aber die Wohnungsgeberbestätigung brauche ich.",
    "en": "No, I don't need the tenancy agreement. But I do need the landlord's confirmation.",
    "he": "לא, את חוזה השכירות אני לא צריכה. אבל את אישור בעל הדירה אני כן צריכה.",
    "hm": "לא, את חוזה השכירות אני לא צריך. אבל את אישור בעל הדירה אני כן צריך."
   },
   {
    "who": "Tomer",
    "t": "Moment … Ach, hier ist sie! Sie war in meiner Tasche.",
    "en": "Just a moment… Ah, here it is! It was in my bag.",
    "he": "רגע… אה, הנה הוא! הוא היה בתיק שלי."
   },
   {
    "who": "Frau Krause",
    "t": "Danke. Wann sind Sie eingezogen?",
    "en": "Thank you. When did you move in?",
    "he": "תודה. מתי נכנסת לדירה?"
   },
   {
    "who": "Tomer",
    "t": "Am Ersten. Und heute ist der Dritte.",
    "en": "On the 1st. And today is the 3rd.",
    "he": "בראשון לחודש. והיום ה־3 לחודש.",
    "use": true,
    "alt": [
     "Am 1. Und heute ist der 3."
    ]
   },
   {
    "who": "Frau Krause",
    "t": "Sehr gut, Sie sind schnell! Und wie ist Ihre neue Adresse?",
    "en": "Very good, you're quick! And what's your new address?",
    "he": "טוב מאוד, אתה מהיר! ומה הכתובת החדשה שלך?"
   },
   {
    "who": "Tomer",
    "t": "Bahnhofstraße zwölf, im dritten Stock.",
    "en": "12 Bahnhofstraße, on the third floor.",
    "he": "Bahnhofstraße 12, בקומה השלישית.",
    "use": true,
    "alt": [
     "Bahnhofstraße 12, im 3. Stock.",
     "Bahnhofstraße zwölf, im 3. Stock.",
     "Bahnhofstraße 12, im dritten Stock."
    ]
   },
   {
    "who": "Frau Krause",
    "t": "Und Ihr Nachname? Können Sie das bitte buchstabieren?",
    "en": "And your surname? Could you spell it, please?",
    "he": "ושם המשפחה שלך? אתה יכול לאיית אותו, בבקשה?"
   },
   {
    "who": "Tomer",
    "t": "B, E, N, und dann D, A, V wie Vater, I, D. Mit V, nicht mit W!",
    "en": "B, E, N, and then D, A, V as in \"Vater\", I, D. With a V, not a W!",
    "he": "B,‏ E,‏ N, ואז D,‏ A,‏ V כמו Vater,‏ I,‏ D. עם V, לא עם W!"
   },
   {
    "who": "Frau Krause",
    "t": "Danke. Und wann sind Sie geboren?",
    "en": "Thank you. And when were you born?",
    "he": "תודה. ומתי נולדת?"
   },
   {
    "who": "Tomer",
    "t": "Am zwölften Januar neunzehnhundertneunzig.",
    "en": "On 12 January 1990.",
    "he": "ב־12 בינואר 1990.",
    "use": true,
    "alt": [
     "Am 12. Januar 1990.",
     "Am 12. Januar neunzehnhundertneunzig.",
     "Am zwölften Januar 1990."
    ]
   },
   {
    "who": "Frau Krause",
    "t": "Gut. Dann unterschreiben Sie bitte hier … So, hier ist Ihre Meldebescheinigung.",
    "en": "Good. Then please sign here… There you are, here's your registration certificate.",
    "he": "טוב. אז תחתום כאן, בבקשה… הנה, זה אישור הרישום שלך."
   },
   {
    "who": "Tomer",
    "t": "Das ist alles? Das war aber schnell!",
    "en": "Is that all? That was quick!",
    "he": "זה הכול? זה היה ממש מהר!",
    "use": true
   },
   {
    "who": "Frau Krause",
    "t": "Sind Sie zum ersten Mal in Deutschland?",
    "en": "Is this your first time in Germany?",
    "he": "זו הפעם הראשונה שלך בגרמניה?"
   },
   {
    "who": "Tomer",
    "t": "Ja! Und zum ersten Mal beim Bürgeramt. Sie waren sehr nett!",
    "en": "Yes! And my first time at the Bürgeramt. You were very kind!",
    "he": "כן! וגם הפעם הראשונה שלי ב־Bürgeramt. היית מאוד נחמדה!"
   },
   {
    "who": "Frau Krause",
    "t": "Danke! Alles Gute in Berlin, und auf Wiedersehen!",
    "en": "Thank you! All the best in Berlin, and goodbye!",
    "he": "תודה! בהצלחה בברלין, ולהתראות!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What doesn't Frau Krause need?",
     "he": "מה גברת קראוזה לא צריכה?"
    },
    "options": [
     {
      "en": "The passport",
      "he": "את הדרכון"
     },
     {
      "en": "The tenancy agreement",
      "he": "את חוזה השכירות"
     },
     {
      "en": "The landlord's confirmation",
      "he": "את אישור בעל הדירה"
     }
    ],
    "answer": 1,
    "lines": [
     3,
     4
    ]
   },
   {
    "q": {
     "en": "Where was the landlord's confirmation?",
     "he": "איפה היה אישור בעל הדירה?"
    },
    "options": [
     {
      "en": "At Frau Weber's",
      "he": "אצל גברת ובר"
     },
     {
      "en": "In the flat",
      "he": "בדירה"
     },
     {
      "en": "In Tomer's bag",
      "he": "בתיק של תומר"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "When did Tomer move in?",
     "he": "מתי תומר נכנס לדירה?"
    },
    "options": [
     {
      "en": "On the 1st",
      "he": "בראשון לחודש"
     },
     {
      "en": "On the 3rd",
      "he": "ב־3 לחודש"
     },
     {
      "en": "On 12 January",
      "he": "ב־12 בינואר"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "de42": {
  "title": {
   "en": "Now only the money is missing",
   "he": "עכשיו חסר רק הכסף"
  },
  "lines": [
   {
    "who": "Herr Hoffmann",
    "t": "Guten Tag! Wie kann ich Ihnen helfen?",
    "en": "Hello! How can I help you?",
    "he": "שלום! איך אפשר לעזור לך?"
   },
   {
    "who": "Tomer",
    "t": "Guten Tag! Ich wohne in der Bahnhofstraße und möchte ein Konto eröffnen.",
    "en": "Hello! I live in Bahnhofstraße, and I'd like to open an account.",
    "he": "שלום! אני גר ב־Bahnhofstraße, והייתי רוצה לפתוח חשבון.",
    "hf": "שלום! אני גרה ב־Bahnhofstraße, והייתי רוצה לפתוח חשבון."
   },
   {
    "who": "Herr Hoffmann",
    "t": "Gern. Haben Sie Ihren Pass und die Meldebescheinigung dabei?",
    "en": "Of course. Do you have your passport and your registration certificate with you?",
    "he": "בשמחה. יש לך איתך את הדרכון ואת אישור הרישום?"
   },
   {
    "who": "Tomer",
    "t": "Ja, hier. Die Meldebescheinigung habe ich seit gestern!",
    "en": "Yes, here. I've had the registration certificate since yesterday!",
    "he": "כן, הנה. את אישור הרישום יש לי מאתמול!",
    "use": true
   },
   {
    "who": "Herr Hoffmann",
    "t": "Sehr gut. Das Girokonto ist kostenlos, und die Karte auch.",
    "en": "Very good. The current account is free, and so is the card.",
    "he": "טוב מאוד. חשבון העו״ש בחינם, וגם הכרטיס."
   },
   {
    "who": "Tomer",
    "t": "Super! Kann man mit der Karte auch am Bahnhof Geld abheben?",
    "en": "Great! Can you withdraw money at the station with the card, too?",
    "he": "מעולה! אפשר למשוך כסף עם הכרטיס גם בתחנת הרכבת?",
    "use": true
   },
   {
    "who": "Herr Hoffmann",
    "t": "Ja, das ist kein Problem.",
    "en": "Yes, that's no problem.",
    "he": "כן, זאת לא בעיה."
   },
   {
    "who": "Tomer",
    "t": "Und wie lange dauert das mit der Karte?",
    "en": "And how long does it take with the card?",
    "he": "וכמה זמן זה לוקח עם הכרטיס?",
    "use": true
   },
   {
    "who": "Herr Hoffmann",
    "t": "Die Karte kommt in einer Woche per Post, und die PIN auch.",
    "en": "The card comes by post in a week, and the PIN too.",
    "he": "הכרטיס מגיע בדואר בעוד שבוע, וגם הקוד הסודי."
   },
   {
    "who": "Tomer",
    "t": "Per Post? Kann man das nicht online machen?",
    "en": "By post? Can't you do that online?",
    "he": "בדואר? אי אפשר לעשות את זה אונליין?",
    "use": true
   },
   {
    "who": "Herr Hoffmann",
    "t": "Die Karte nicht, aber sonst macht man heute alles online.",
    "en": "Not the card, but everything else you do online these days.",
    "he": "את הכרטיס לא, אבל את כל השאר עושים היום אונליין."
   },
   {
    "who": "Tomer",
    "t": "Gut. Und kann man die Miete für Frau Weber per Lastschrift bezahlen?",
    "en": "Good. And can you pay the rent to Frau Weber by direct debit?",
    "he": "טוב. ואפשר לשלם את שכר הדירה לגברת ובר בהוראת קבע?"
   },
   {
    "who": "Herr Hoffmann",
    "t": "Ja, klar. Frau Weber braucht dann Ihre IBAN.",
    "en": "Yes, of course. Frau Weber will need your IBAN for that.",
    "he": "כן, בטח. גברת ובר תצטרך את ה־IBAN שלך.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Und kann ich auch Geld nach Israel überweisen, an meine Mutter?",
    "en": "And can I transfer money to Israel too, to my mother?",
    "he": "ואני יכול להעביר כסף גם לישראל, לאמא שלי?",
    "hf": "ואני יכולה להעביר כסף גם לישראל, לאמא שלי?"
   },
   {
    "who": "Herr Hoffmann",
    "t": "Ja, das geht auch online. Aber das kostet ein bisschen.",
    "en": "Yes, you can do that online too. But it costs a bit.",
    "he": "כן, גם את זה אפשר אונליין. אבל זה עולה קצת."
   },
   {
    "who": "Tomer",
    "t": "Ach so. Gut, wo muss ich unterschreiben?",
    "en": "I see. Right, where do I have to sign?",
    "he": "אה, הבנתי. טוב, איפה אני צריך לחתום?",
    "hf": "אה, הבנתי. טוב, איפה אני צריכה לחתום?"
   },
   {
    "who": "Herr Hoffmann",
    "t": "Hier, bitte … Danke! Und hier ist Ihre IBAN.",
    "en": "Here, please… Thank you! And here's your IBAN.",
    "he": "כאן, בבקשה… תודה! והנה ה־IBAN שלך."
   },
   {
    "who": "Tomer",
    "t": "Super! Jetzt habe ich ein Konto in Deutschland. Jetzt fehlt nur noch das Geld!",
    "en": "Great! Now I have an account in Germany. Now only the money is missing!",
    "he": "מעולה! עכשיו יש לי חשבון בגרמניה. עכשיו חסר רק הכסף!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer need to open the account?",
     "he": "מה תומר צריך כדי לפתוח את החשבון?"
    },
    "options": [
     {
      "en": "His tenancy agreement",
      "he": "את חוזה השכירות שלו"
     },
     {
      "en": "His passport and the registration certificate",
      "he": "את הדרכון ואת אישור הרישום"
     },
     {
      "en": "A letter from Frau Weber",
      "he": "מכתב מגברת ובר"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How does Tomer get the card?",
     "he": "איך תומר מקבל את הכרטיס?"
    },
    "options": [
     {
      "en": "By post, in a week",
      "he": "בדואר, בעוד שבוע"
     },
     {
      "en": "At the bank, today",
      "he": "בבנק, היום"
     },
     {
      "en": "Online, today",
      "he": "אונליין, היום"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     10
    ]
   },
   {
    "q": {
     "en": "What does Frau Weber need for the direct debit?",
     "he": "מה גברת ובר צריכה בשביל הוראת הקבע?"
    },
    "options": [
     {
      "en": "Tomer's PIN",
      "he": "את הקוד הסודי של תומר"
     },
     {
      "en": "Tomer's card",
      "he": "את הכרטיס של תומר"
     },
     {
      "en": "Tomer's IBAN",
      "he": "את ה־IBAN של תומר"
     }
    ],
    "answer": 2,
    "lines": [
     11,
     12
    ]
   }
  ]
 },
 "de43": {
  "title": {
   "en": "Two letters",
   "he": "שני מכתבים"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Julia, ich habe einen Brief von der Krankenkasse bekommen. Muss ich jetzt etwas machen?",
    "en": "Julia, I got a letter from the health insurance. Do I have to do anything now?",
    "he": "יוליה, קיבלתי מכתב מקופת החולים. אני צריך לעשות עכשיו משהו?",
    "hf": "יוליה, קיבלתי מכתב מקופת החולים. אני צריכה לעשות עכשיו משהו?"
   },
   {
    "who": "Julia",
    "t": "Moment, ich schaue mal … Nein, alles gut. Du bist seit dem Ersten versichert.",
    "en": "Hang on, let me look… No, all fine. You've been insured since the 1st.",
    "he": "רגע, אני אסתכל… לא, הכול בסדר. אתה מבוטח מאז הראשון לחודש."
   },
   {
    "who": "Tomer",
    "t": "Und die Versichertenkarte? Die habe ich noch nicht.",
    "en": "And the insurance card? I haven't got it yet.",
    "he": "וכרטיס הביטוח? הוא עוד לא אצלי.",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Die kommt in einer Woche per Post.",
    "en": "That'll come by post in a week.",
    "he": "הוא יגיע בדואר בעוד שבוע."
   },
   {
    "who": "Tomer",
    "t": "Gut. Und hier ist noch ein Brief. Den verstehe ich nicht.",
    "en": "Good. And here's another letter. I don't understand this one.",
    "he": "טוב. והנה עוד מכתב. אותו אני לא מבין.",
    "hf": "טוב. והנה עוד מכתב. אותו אני לא מבינה."
   },
   {
    "who": "Julia",
    "t": "Das ist dein Handyvertrag. Hier steht: Der Betrag wird am Ersten abgebucht.",
    "en": "That's your phone contract. It says here: the amount is debited on the 1st.",
    "he": "זה החוזה של הטלפון שלך. כתוב פה: הסכום יורד מהחשבון בראשון לחודש."
   },
   {
    "who": "Tomer",
    "t": "Am Ersten? Aber das Internet auf dem Handy funktioniert seit drei Tagen nicht!",
    "en": "On the 1st? But the internet on my phone hasn't been working for three days!",
    "he": "בראשון לחודש? אבל האינטרנט בטלפון לא עובד כבר שלושה ימים!"
   },
   {
    "who": "Julia",
    "t": "Dann musst du den Vertrag kündigen!",
    "en": "Then you have to cancel the contract!",
    "he": "אז אתה צריך לבטל את החוזה!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Stimmt. Aber bis wann kann ich kündigen?",
    "en": "True. But by when can I cancel?",
    "he": "נכון. אבל עד מתי אני יכול לבטל?",
    "hf": "נכון. אבל עד מתי אני יכולה לבטל?"
   },
   {
    "who": "Julia",
    "t": "Hier steht: Sie können zum Ende des Monats kündigen.",
    "en": "It says here: you can cancel at the end of the month.",
    "he": "כתוב פה: אפשר לבטל לסוף החודש."
   },
   {
    "who": "Tomer",
    "t": "Zum Ende des Monats? Gut. Und wie macht man das? Mit einem Brief?",
    "en": "At the end of the month? Good. And how do you do that? With a letter?",
    "he": "לסוף החודש? טוב. ואיך עושים את זה? במכתב?"
   },
   {
    "who": "Julia",
    "t": "Nein, das macht man heute alles online. Komm, wir machen das jetzt zusammen.",
    "en": "No, these days you do all that online. Come on, let's do it together now.",
    "he": "לא, היום עושים את כל זה אונליין. בוא, נעשה את זה עכשיו ביחד."
   },
   {
    "who": "Tomer",
    "t": "So … Das war aber schnell! Und jetzt?",
    "en": "There… That was quick! And now?",
    "he": "הנה… זה היה ממש מהר! ומה עכשיו?"
   },
   {
    "who": "Julia",
    "t": "Jetzt kommt noch ein Brief per Post, und dann ist alles klar.",
    "en": "Now one more letter comes by post, and then it's all sorted.",
    "he": "עכשיו יגיע עוד מכתב בדואר, ואז הכול מסודר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Noch ein Brief? Kannst du mir den dann auch erklären?",
    "en": "Another letter? Can you explain that one to me too, then?",
    "he": "עוד מכתב? תוכלי להסביר לי גם אותו?",
    "use": true
   },
   {
    "who": "Julia",
    "t": "Klar! Aber ab morgen lernst du noch mehr Deutsch, okay?",
    "en": "Sure! But from tomorrow you're learning even more German, OK?",
    "he": "בטח! אבל ממחר אתה לומד עוד יותר גרמנית, בסדר?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does the letter from the health insurance say?",
     "he": "מה כתוב במכתב מקופת החולים?"
    },
    "options": [
     {
      "en": "Tomer has to pay something",
      "he": "תומר צריך לשלם משהו"
     },
     {
      "en": "Tomer has been insured since the 1st",
      "he": "תומר מבוטח מאז הראשון לחודש"
     },
     {
      "en": "Tomer has to come to the office",
      "he": "תומר צריך לבוא למשרד"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why does Tomer want to cancel the contract?",
     "he": "למה תומר רוצה לבטל את החוזה?"
    },
    "options": [
     {
      "en": "It is too expensive",
      "he": "הוא יקר מדי"
     },
     {
      "en": "He is going back to Israel",
      "he": "הוא חוזר לישראל"
     },
     {
      "en": "The internet on his phone hasn't worked for three days",
      "he": "האינטרנט בטלפון שלו לא עובד כבר שלושה ימים"
     }
    ],
    "answer": 2,
    "lines": [
     6,
     7
    ]
   },
   {
    "q": {
     "en": "How do they cancel the contract?",
     "he": "איך הם מבטלים את החוזה?"
    },
    "options": [
     {
      "en": "Online, together",
      "he": "אונליין, ביחד"
     },
     {
      "en": "With a letter",
      "he": "במכתב"
     },
     {
      "en": "On the phone",
      "he": "בטלפון"
     }
    ],
    "answer": 0,
    "lines": [
     11
    ]
   }
  ]
 }
};
