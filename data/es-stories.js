// Short dialogues / texts per unit, keyed by unit id: known words in new combinations, with comprehension
// questions. Shown the day after the unit is finished. Generated content, independently checked.
export default {
 "es01": {
  "title": {
   "en": "Luis wakes up",
   "he": "לואיס מתעורר"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Hola, Marta. Buenos días.",
    "en": "Hi, Marta. Good morning.",
    "he": "שלום, מרתה. בוקר טוב."
   },
   {
    "who": "Marta",
    "t": "¿Buenos días? No, Luis. ¡Buenas tardes!",
    "en": "Good morning? No, Luis. Good afternoon!",
    "he": "בוקר טוב? לא, לואיס. אחר צהריים טובים!"
   },
   {
    "who": "Luis",
    "t": "¿Buenas tardes? Perdón... Gracias, Marta.",
    "en": "Good afternoon? Sorry... Thanks, Marta.",
    "he": "אחר צהריים טובים? סליחה... תודה, מרתה."
   },
   {
    "who": "Marta",
    "t": "De nada. ¡Hasta luego, Luis!",
    "en": "You're welcome. See you later, Luis!",
    "he": "על לא דבר. נתראה אחר כך, לואיס!",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Sí, sí. Adiós, Marta. Buenas noches.",
    "en": "Yes, yes. Goodbye, Marta. Good night.",
    "he": "כן, כן. שלום, מרתה. לילה טוב."
   },
   {
    "who": "Marta",
    "t": "¿Buenas noches? ¡No, Luis, no!",
    "en": "Good night? No, Luis, no!",
    "he": "לילה טוב? לא, לואיס, לא!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What time of day is it really?",
     "he": "באיזה חלק של היום השיחה מתקיימת באמת?"
    },
    "options": [
     {
      "en": "In the morning",
      "he": "בבוקר"
     },
     {
      "en": "In the afternoon",
      "he": "אחר הצהריים"
     },
     {
      "en": "At night",
      "he": "בלילה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Luis say when Marta says goodbye?",
     "he": "מה לואיס אומר כשמרתה נפרדת ממנו?"
    },
    "options": [
     {
      "en": "Good morning",
      "he": "בוקר טוב"
     },
     {
      "en": "Sorry, see you later",
      "he": "סליחה, נתראה אחר כך"
     },
     {
      "en": "Goodbye and good night",
      "he": "שלום ולילה טוב"
     }
    ],
    "answer": 2,
    "lines": [
     4
    ]
   }
  ]
 },
 "es02": {
  "title": {
   "en": "Who is from where?",
   "he": "מי מאיפה?"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Hola, Tomer. ¿De dónde eres?",
    "en": "Hi, Tomer. Where are you from?",
    "he": "שלום, תומר. מאיפה אתה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Soy de Israel. ¿Y tú, Luis?",
    "en": "I'm from Israel. And you, Luis?",
    "he": "אני מישראל. ואתה, לואיס?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Soy de aquí. ¡Mi amiga Marta es de Israel!",
    "en": "I'm from here. My friend Marta is from Israel!",
    "he": "אני מכאן. חברה שלי, מרתה, היא מישראל!"
   },
   {
    "who": "Tomer",
    "t": "¿Sí? ¿Quién es Marta?",
    "en": "Oh yeah? Who is Marta?",
    "he": "כן? מי זאת מרתה?"
   },
   {
    "who": "Luis",
    "t": "Es ella. Marta, tú eres de Israel, ¿no?",
    "en": "That's her. Marta, you're from Israel, aren't you?",
    "he": "זאת היא. מרתה, את מישראל, לא?"
   },
   {
    "who": "Marta",
    "t": "¿Yo? No, Luis. Soy de aquí.",
    "en": "Me? No, Luis. I'm from here.",
    "he": "אני? לא, לואיס. אני מכאן."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Who is from Israel?",
     "he": "מי מישראל?"
    },
    "options": [
     {
      "en": "Tomer and Marta",
      "he": "תומר ומרתה"
     },
     {
      "en": "Only Marta",
      "he": "רק מרתה"
     },
     {
      "en": "Only Tomer",
      "he": "רק תומר"
     }
    ],
    "answer": 2,
    "lines": [
     1,
     5
    ]
   },
   {
    "q": {
     "en": "Who is Marta?",
     "he": "מי זאת מרתה?"
    },
    "options": [
     {
      "en": "A friend of Luis",
      "he": "חברה של לואיס"
     },
     {
      "en": "A friend of Tomer",
      "he": "חברה של תומר"
     },
     {
      "en": "Luis's sister",
      "he": "אחות של לואיס"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   }
  ]
 },
 "es03": {
  "title": {
   "en": "Where are you?",
   "he": "איפה אתה?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Hola, Luis. ¿Dónde estás?",
    "en": "Hi, Luis. Where are you?",
    "he": "שלום, לואיס. איפה אתה?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Estoy en casa. Estoy muy cansado.",
    "en": "I'm at home. I'm very tired.",
    "he": "אני בבית. אני מאוד עייף."
   },
   {
    "who": "Marta",
    "t": "¿Sí? Yo estoy en casa. Tú no estás aquí.",
    "en": "Oh yeah? I'm at home. You're not here.",
    "he": "כן? אני בבית. אתה לא כאן."
   },
   {
    "who": "Luis",
    "t": "Perdón... Estoy en casa de Tomer.",
    "en": "Sorry... I'm at Tomer's place.",
    "he": "סליחה... אני בבית של תומר.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Y estás muy cansado?",
    "en": "And are you very tired?",
    "he": "ואתה מאוד עייף?"
   },
   {
    "who": "Luis",
    "t": "Más o menos.",
    "en": "So-so.",
    "he": "ככה ככה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does Luis say he feels at the start?",
     "he": "איך לואיס אומר שהוא מרגיש בהתחלה?"
    },
    "options": [
     {
      "en": "So-so",
      "he": "ככה ככה"
     },
     {
      "en": "Very tired",
      "he": "מאוד עייף"
     },
     {
      "en": "Very well",
      "he": "טוב מאוד"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why doesn't Marta believe that Luis is at home?",
     "he": "למה מרתה לא מאמינה שלואיס בבית?"
    },
    "options": [
     {
      "en": "She is at home and he is not there",
      "he": "היא בבית והוא לא שם"
     },
     {
      "en": "Tomer told her where he is",
      "he": "תומר סיפר לה איפה הוא"
     },
     {
      "en": "He does not sound tired",
      "he": "הוא לא נשמע עייף"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Where is Luis really?",
     "he": "איפה לואיס נמצא באמת?"
    },
    "options": [
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At home, together with Tomer",
      "he": "בבית, יחד עם תומר"
     },
     {
      "en": "At Tomer's place",
      "he": "בבית של תומר"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   }
  ]
 },
 "es04": {
  "title": {
   "en": "With or without?",
   "he": "עם או בלי?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "¿Qué quieres, Ana? ¿Un café?",
    "en": "What do you want, Ana? A coffee?",
    "he": "מה את רוצה, אנה? קפה?"
   },
   {
    "who": "Ana",
    "t": "Sí, gracias. Con leche y sin azúcar.",
    "en": "Yes, thanks. With milk and without sugar.",
    "he": "כן, תודה. עם חלב ובלי סוכר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Muy bien. Un café sin leche y con azúcar.",
    "en": "Great. A coffee without milk and with sugar.",
    "he": "מצוין. קפה בלי חלב ועם סוכר."
   },
   {
    "who": "Ana",
    "t": "¡No, Tomer! Con leche, por favor. Sin azúcar.",
    "en": "No, Tomer! With milk, please. Without sugar.",
    "he": "לא, תומר! עם חלב, בבקשה. בלי סוכר."
   },
   {
    "who": "Tomer",
    "t": "Perdón. Estoy muy cansado. ¿Y quieres comer?",
    "en": "Sorry. I'm very tired. And do you want to eat?",
    "he": "סליחה. אני מאוד עייף. ואת רוצה לאכול?"
   },
   {
    "who": "Ana",
    "t": "No, no quiero comer nada. ¿Y tú?",
    "en": "No, I don't want to eat anything. And you?",
    "he": "לא, אני לא רוצה לאכול כלום. ואתה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Yo quiero una cerveza. Sin leche y sin azúcar.",
    "en": "I want a beer. Without milk and without sugar.",
    "he": "אני רוצה בירה. בלי חלב ובלי סוכר."
   },
   {
    "who": "Ana",
    "t": "¡Tomer, por favor!",
    "en": "Tomer, please!",
    "he": "תומר, בחייך!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does Ana want her coffee?",
     "he": "איך אנה רוצה את הקפה שלה?"
    },
    "options": [
     {
      "en": "Without milk, with sugar",
      "he": "בלי חלב, עם סוכר"
     },
     {
      "en": "With milk and with sugar",
      "he": "עם חלב ועם סוכר"
     },
     {
      "en": "With milk, without sugar",
      "he": "עם חלב, בלי סוכר"
     }
    ],
    "answer": 2,
    "lines": [
     1,
     3
    ]
   },
   {
    "q": {
     "en": "How does Tomer explain his mistake?",
     "he": "איך תומר מסביר את הטעות שלו?"
    },
    "options": [
     {
      "en": "He is very tired",
      "he": "הוא מאוד עייף"
     },
     {
      "en": "He is not from here",
      "he": "הוא לא מכאן"
     },
     {
      "en": "He wants to eat",
      "he": "הוא רוצה לאכול"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What does Tomer want for himself?",
     "he": "מה תומר רוצה לעצמו?"
    },
    "options": [
     {
      "en": "A coffee without milk",
      "he": "קפה בלי חלב"
     },
     {
      "en": "A beer",
      "he": "בירה"
     },
     {
      "en": "Nothing",
      "he": "כלום"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   }
  ]
 },
 "es05": {
  "title": {
   "en": "A small favour",
   "he": "טובה קטנה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hola, Ana. ¿Tienes tiempo? Necesito ayuda.",
    "en": "Hi, Ana. Do you have time? I need help.",
    "he": "היי, אנה. יש לך זמן? אני צריך עזרה.",
    "hf": "היי, אנה. יש לך זמן? אני צריכה עזרה.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Sí, tengo tiempo. ¿Estás bien?",
    "en": "Yes, I have time. Are you OK?",
    "he": "כן, יש לי זמן. אתה בסדר?"
   },
   {
    "who": "Tomer",
    "t": "No muy bien. Tengo hambre, sed y frío.",
    "en": "Not great. I'm hungry, thirsty and cold.",
    "he": "לא משהו. אני רעב, צמא וקר לי.",
    "hf": "לא משהו. אני רעבה, צמאה וקר לי.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Quieres comer? ¿Quieres un café con leche?",
    "en": "Do you want to eat? Do you want a coffee with milk?",
    "he": "אתה רוצה לאכול? רוצה קפה עם חלב?"
   },
   {
    "who": "Tomer",
    "t": "Sí, por favor. Y… no tengo dinero.",
    "en": "Yes, please. And… I don't have any money.",
    "he": "כן, בבקשה. ו… אין לי כסף."
   },
   {
    "who": "Ana",
    "t": "Perdón, Tomer, no tengo tiempo. Tengo que irme.",
    "en": "Sorry, Tomer, I don't have time. I have to go.",
    "he": "סליחה, תומר, אין לי זמן. אני חייבת ללכת.",
    "hm": "סליחה, תומר, אין לי זמן. אני חייב ללכת.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y mi café?",
    "en": "And my coffee?",
    "he": "והקפה שלי?"
   },
   {
    "who": "Ana",
    "t": "Luis tiene dinero. ¡Hasta luego!",
    "en": "Luis has money. See you later!",
    "he": "ללואיס יש כסף. נתראה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How is Tomer feeling?",
     "he": "איך תומר מרגיש?"
    },
    "options": [
     {
      "en": "Tired, and he wants to go home",
      "he": "עייף, והוא רוצה ללכת הביתה"
     },
     {
      "en": "Hungry, thirsty and cold",
      "he": "רעב, צמא וקר לו"
     },
     {
      "en": "Fine, he just wants to chat",
      "he": "בסדר גמור, הוא רק רוצה לדבר"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What does Tomer add after Ana offers him something?",
     "he": "מה תומר מוסיף אחרי שאנה מציעה לו משהו?"
    },
    "options": [
     {
      "en": "That he has no money",
      "he": "שאין לו כסף"
     },
     {
      "en": "That he has no time",
      "he": "שאין לו זמן"
     },
     {
      "en": "That he doesn't want milk",
      "he": "שהוא לא רוצה חלב"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "How does Ana react to that?",
     "he": "איך אנה מגיבה על זה?"
    },
    "options": [
     {
      "en": "She goes off to get him a coffee",
      "he": "היא הולכת להביא לו קפה"
     },
     {
      "en": "She says she has no money either",
      "he": "היא אומרת שגם לה אין כסף"
     },
     {
      "en": "She suddenly has no time and leaves",
      "he": "פתאום אין לה זמן והיא הולכת"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   }
  ]
 },
 "es06": {
  "title": {
   "en": "Two coffees, one day early",
   "he": "שני קפה, יום אחד מוקדם מדי"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Hola, Marta. Son las ocho. ¿Dónde estás?",
    "en": "Hi, Marta. It's eight o'clock. Where are you?",
    "he": "היי, מרתה. השעה שמונה. איפה את?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Estoy en casa. Y tú, ¿dónde estás?",
    "en": "I'm at home. And you, where are you?",
    "he": "אני בבית. ואתה, איפה אתה?"
   },
   {
    "who": "Luis",
    "t": "Yo estoy aquí, con dos cafés.",
    "en": "I'm here, with two coffees.",
    "he": "אני כאן, עם שתי כוסות קפה."
   },
   {
    "who": "Marta",
    "t": "¿Ahora? ¡No, Luis! Es mañana a las ocho.",
    "en": "Now? No, Luis! It's tomorrow at eight.",
    "he": "עכשיו? לא, לואיס! זה מחר בשמונה."
   },
   {
    "who": "Luis",
    "t": "¿Mañana? ¿No es hoy?",
    "en": "Tomorrow? Isn't it today?",
    "he": "מחר? זה לא היום?"
   },
   {
    "who": "Marta",
    "t": "No, hoy no tengo tiempo. Mañana sí.",
    "en": "No, I don't have time today. Tomorrow I do.",
    "he": "לא, היום אין לי זמן. מחר כן.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Muy bien. Tengo dos cafés y cuatro euros menos.",
    "en": "Great. I have two coffees and four euros less.",
    "he": "יופי. יש לי שתי כוסות קפה וארבעה אירו פחות."
   },
   {
    "who": "Marta",
    "t": "Perdón, Luis. ¡Hasta mañana a las ocho!",
    "en": "Sorry, Luis. See you tomorrow at eight!",
    "he": "סליחה, לואיס. נתראה מחר בשמונה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where is Marta during the conversation?",
     "he": "איפה מרתה בזמן השיחה?"
    },
    "options": [
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At work",
      "he": "בעבודה"
     },
     {
      "en": "On her way to Luis",
      "he": "בדרך אל לואיס"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What went wrong?",
     "he": "מה השתבש?"
    },
    "options": [
     {
      "en": "Luis got the hour wrong",
      "he": "לואיס טעה בשעה"
     },
     {
      "en": "Marta doesn't want to meet him",
      "he": "מרתה לא רוצה לפגוש אותו"
     },
     {
      "en": "Luis came a day early",
      "he": "לואיס הגיע יום אחד מוקדם מדי"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What is Luis left with?",
     "he": "עם מה לואיס נשאר?"
    },
    "options": [
     {
      "en": "No coffee and no money",
      "he": "בלי קפה ובלי כסף"
     },
     {
      "en": "Two coffees and less money",
      "he": "שתי כוסות קפה ופחות כסף"
     },
     {
      "en": "One coffee that Marta will pay for",
      "he": "קפה אחד שמרתה תשלם עליו"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   }
  ]
 },
 "es07": {
  "title": {
   "en": "Do you speak…?",
   "he": "את מדברת…?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Perdón, ¿hablas inglés? Necesito ayuda.",
    "en": "Excuse me, do you speak English? I need help.",
    "he": "סליחה, את מדברת אנגלית? אני צריך עזרה."
   },
   {
    "who": "Yael",
    "t": "¿Cómo? ¿Puedes repetir más despacio?",
    "en": "Sorry? Can you say that again more slowly?",
    "he": "מה? אתה יכול לחזור על זה יותר לאט?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Inglés… ¿Hablas inglés?",
    "en": "English… Do you speak English?",
    "he": "אנגלית… את מדברת אנגלית?"
   },
   {
    "who": "Yael",
    "t": "No, no hablo inglés. Y español, un poco.",
    "en": "No, I don't speak English. And Spanish, a little.",
    "he": "לא, אני לא מדברת אנגלית. וספרדית, קצת.",
    "hm": "לא, אני לא מדבר אנגלית. וספרדית, קצת.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Un poco? ¿No eres de aquí?",
    "en": "A little? Aren't you from here?",
    "he": "קצת? את לא מכאן?"
   },
   {
    "who": "Yael",
    "t": "No, soy de Israel. Estudio español aquí.",
    "en": "No, I'm from Israel. I'm studying Spanish here.",
    "he": "לא, אני מישראל. אני לומדת כאן ספרדית.",
    "hm": "לא, אני מישראל. אני לומד כאן ספרדית.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿De Israel? ¡Yo soy de Israel! ¡Hablo hebreo!",
    "en": "From Israel? I'm from Israel! I speak Hebrew!",
    "he": "מישראל? אני מישראל! אני מדבר עברית!"
   },
   {
    "who": "Yael",
    "t": "¡Muy bien! Perdón… ¿qué significa «ayuda»?",
    "en": "Great! Sorry… what does “ayuda” mean?",
    "he": "מעולה! סליחה… מה הפירוש של \"ayuda\"?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does Yael react when Tomer first speaks to her?",
     "he": "איך יעל מגיבה כשתומר פונה אליה בהתחלה?"
    },
    "options": [
     {
      "en": "She answers him in English",
      "he": "היא עונה לו באנגלית"
     },
     {
      "en": "She says she has no time",
      "he": "היא אומרת שאין לה זמן"
     },
     {
      "en": "She asks him to say it again, more slowly",
      "he": "היא מבקשת שיחזור על זה, יותר לאט"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Yael say about English and Spanish?",
     "he": "מה יעל אומרת על אנגלית ועל ספרדית?"
    },
    "options": [
     {
      "en": "She speaks no English and only a little Spanish",
      "he": "היא לא מדברת אנגלית, ורק קצת ספרדית"
     },
     {
      "en": "She speaks Spanish well and a little English",
      "he": "היא מדברת ספרדית טוב, וקצת אנגלית"
     },
     {
      "en": "She speaks English well but no Spanish",
      "he": "היא מדברת אנגלית טוב, אבל לא ספרדית"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Yael want to know at the very end?",
     "he": "מה יעל רוצה לדעת ממש בסוף?"
    },
    "options": [
     {
      "en": "How to say a certain word in Hebrew",
      "he": "איך אומרים מילה מסוימת בעברית"
     },
     {
      "en": "What a word Tomer used at the start means",
      "he": "מה הפירוש של מילה שתומר אמר בהתחלה"
     },
     {
      "en": "Whether Tomer can repeat his name",
      "he": "אם תומר יכול לחזור על השם שלו"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "es08": {
  "title": {
   "en": "On the way",
   "he": "בדרך"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "Hola, Tomer. ¿Adónde vas?",
    "en": "Hi, Tomer. Where are you going?",
    "he": "היי, תומר. לאן אתה הולך?"
   },
   {
    "who": "Tomer",
    "t": "Voy al trabajo. ¿Y tú?",
    "en": "I'm going to work. And you?",
    "he": "אני הולך לעבודה. ואת?",
    "hf": "אני הולכת לעבודה. ואת?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Marta y yo vamos a la playa.",
    "en": "Marta and I are going to the beach.",
    "he": "מרתה ואני הולכות לים.",
    "hm": "מרתה ואני הולכים לים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿A la playa? ¿Dónde está? ¿Está lejos?",
    "en": "To the beach? Where is it? Is it far?",
    "he": "לים? איפה זה? זה רחוק?"
   },
   {
    "who": "Ana",
    "t": "No, está cerca. Todo recto y a la derecha.",
    "en": "No, it's close. Straight ahead and to the right.",
    "he": "לא, זה קרוב. ישר ואז ימינה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Muy bien. Hoy no voy al trabajo.",
    "en": "Great. I'm not going to work today.",
    "he": "מצוין. היום אני לא הולך לעבודה."
   },
   {
    "who": "Ana",
    "t": "¿Cómo? ¿No vas al trabajo?",
    "en": "What? You're not going to work?",
    "he": "מה? אתה לא הולך לעבודה?"
   },
   {
    "who": "Tomer",
    "t": "Mañana. Hoy voy a la playa. ¡Vamos!",
    "en": "Tomorrow. Today I'm going to the beach. Let's go!",
    "he": "מחר. היום אני הולך לים. יאללה, הולכים!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where is Tomer heading at the start?",
     "he": "לאן תומר הולך בהתחלה?"
    },
    "options": [
     {
      "en": "Home",
      "he": "הביתה"
     },
     {
      "en": "To work",
      "he": "לעבודה"
     },
     {
      "en": "To the beach",
      "he": "לים"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Ana say about the beach?",
     "he": "מה אנה אומרת על הים?"
    },
    "options": [
     {
      "en": "It's far: straight ahead, then left",
      "he": "הוא רחוק: ישר ואז שמאלה"
     },
     {
      "en": "She doesn't know where it is",
      "he": "היא לא יודעת איפה הוא"
     },
     {
      "en": "It's close: straight ahead, then right",
      "he": "הוא קרוב: ישר ואז ימינה"
     }
    ],
    "answer": 2,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What does Tomer decide in the end?",
     "he": "מה תומר מחליט בסוף?"
    },
    "options": [
     {
      "en": "Beach today, work tomorrow",
      "he": "היום ים, מחר עבודה"
     },
     {
      "en": "Work today, beach tomorrow",
      "he": "היום עבודה, מחר ים"
     },
     {
      "en": "To go home, because he is tired",
      "he": "ללכת הביתה, כי הוא עייף"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "es09": {
  "title": {
   "en": "Finding a time",
   "he": "למצוא זמן"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Ana, ¿qué vas a hacer esta noche?",
    "en": "Ana, what are you going to do tonight?",
    "he": "אנה, מה את הולכת לעשות הערב?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Esta noche voy a trabajar.",
    "en": "Tonight I'm going to work.",
    "he": "הערב אני הולכת לעבוד.",
    "hm": "הערב אני הולך לעבוד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y mañana?",
    "en": "And tomorrow?",
    "he": "ומחר?"
   },
   {
    "who": "Ana",
    "t": "Mañana va a venir mi amiga Marta.",
    "en": "Tomorrow my friend Marta is going to come over.",
    "he": "מחר באה אליי חברה שלי, מרתה."
   },
   {
    "who": "Tomer",
    "t": "¿Y el fin de semana?",
    "en": "And on the weekend?",
    "he": "ובסוף השבוע?"
   },
   {
    "who": "Ana",
    "t": "Voy a descansar. ¿Quieres un café? Ahora tengo tiempo.",
    "en": "I'm going to rest. Do you want a coffee? I have time now.",
    "he": "אני הולכת לנוח. רוצה קפה? עכשיו יש לי זמן.",
    "hm": "אני הולך לנוח. רוצה קפה? עכשיו יש לי זמן.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Ahora? No... Ahora tengo que trabajar yo.",
    "en": "Now? No... Now I'm the one who has to work.",
    "he": "עכשיו? לא... עכשיו דווקא אני צריך לעבוד."
   },
   {
    "who": "Ana",
    "t": "¿Y después? ¿Qué vas a hacer después?",
    "en": "And afterwards? What are you going to do afterwards?",
    "he": "ואחרי זה? מה אתה הולך לעשות אחרי זה?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Ana not free tonight?",
     "he": "למה אנה לא פנויה הערב?"
    },
    "options": [
     {
      "en": "She is going to rest",
      "he": "היא הולכת לנוח"
     },
     {
      "en": "She is going to work",
      "he": "היא הולכת לעבוד"
     },
     {
      "en": "A friend is coming over",
      "he": "חברה באה אליה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When does Ana have time for a coffee?",
     "he": "מתי לאנה יש זמן לקפה?"
    },
    "options": [
     {
      "en": "Right now",
      "he": "ממש עכשיו"
     },
     {
      "en": "Tomorrow",
      "he": "מחר"
     },
     {
      "en": "On the weekend",
      "he": "בסוף השבוע"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "How does Tomer react to Ana's offer?",
     "he": "איך תומר מגיב להצעה של אנה?"
    },
    "options": [
     {
      "en": "He says they will go afterwards",
      "he": "הוא אומר שילכו אחרי זה"
     },
     {
      "en": "He says he is tired",
      "he": "הוא אומר שהוא עייף"
     },
     {
      "en": "He says he has to work now",
      "he": "הוא אומר שהוא צריך לעבוד עכשיו"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   }
  ]
 },
 "es10": {
  "title": {
   "en": "What does Luis like?",
   "he": "מה לואיס אוהב?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Esta noche voy a bailar. ¿Quieres venir?",
    "en": "Tonight I'm going dancing. Do you want to come?",
    "he": "הערב אני הולכת לרקוד. רוצה לבוא?",
    "hm": "הערב אני הולך לרקוד. רוצה לבוא?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "No, gracias. No me gusta bailar.",
    "en": "No, thanks. I don't like dancing.",
    "he": "לא, תודה. אני לא אוהב לרקוד.",
    "hf": "לא, תודה. אני לא אוהבת לרקוד.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Y la música? ¿Tampoco te gusta?",
    "en": "And music? You don't like that either?",
    "he": "ומוזיקה? גם אותה אתה לא אוהב?"
   },
   {
    "who": "Luis",
    "t": "La música sí. Me encanta.",
    "en": "Music, yes. I love it.",
    "he": "מוזיקה דווקא כן. אני מת עליה."
   },
   {
    "who": "Marta",
    "t": "¿Y qué más te gusta?",
    "en": "And what else do you like?",
    "he": "ומה עוד אתה אוהב?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Me gustan el café y la cerveza. Y comer.",
    "en": "I like coffee and beer. And eating.",
    "he": "אני אוהב קפה ובירה. ולאכול."
   },
   {
    "who": "Marta",
    "t": "¡A mí también! Vamos a comer, y después...",
    "en": "Me too! Let's go eat, and afterwards...",
    "he": "גם אני! בוא נלך לאכול, ואחרי זה..."
   },
   {
    "who": "Luis",
    "t": "¿Después a bailar? Vamos a ver...",
    "en": "Dancing afterwards? We'll see...",
    "he": "אחרי זה לרקוד? נראה..."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why doesn't Luis want to join Marta tonight?",
     "he": "למה לואיס לא רוצה להצטרף למרתה הערב?"
    },
    "options": [
     {
      "en": "He doesn't like music",
      "he": "הוא לא אוהב מוזיקה"
     },
     {
      "en": "He has to work",
      "he": "הוא צריך לעבוד"
     },
     {
      "en": "He doesn't like dancing",
      "he": "הוא לא אוהב לרקוד"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How does Luis feel about music?",
     "he": "מה לואיס חושב על מוזיקה?"
    },
    "options": [
     {
      "en": "He loves it",
      "he": "הוא מת עליה"
     },
     {
      "en": "He doesn't like it either",
      "he": "גם אותה הוא לא אוהב"
     },
     {
      "en": "So-so",
      "he": "ככה ככה"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Marta suggest they do first?",
     "he": "מה מרתה מציעה לעשות קודם?"
    },
    "options": [
     {
      "en": "Go dancing",
      "he": "ללכת לרקוד"
     },
     {
      "en": "Go and eat",
      "he": "ללכת לאכול"
     },
     {
      "en": "Rest at home",
      "he": "לנוח בבית"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   }
  ]
 },
 "es11": {
  "title": {
   "en": "A family photo",
   "he": "תמונה משפחתית"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Tomer, esta es mi familia.",
    "en": "Tomer, this is my family.",
    "he": "תומר, זאת המשפחה שלי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Quién es ella? ¿Es tu hermana?",
    "en": "Who is she? Is she your sister?",
    "he": "מי זאת? אחות שלך?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¡No! Es mi madre.",
    "en": "No! She's my mother.",
    "he": "לא! זאת אמא שלי."
   },
   {
    "who": "Tomer",
    "t": "¿Tu madre? Perdón. ¿Y él es tu padre?",
    "en": "Your mother? Sorry. And is he your father?",
    "he": "אמא שלך? סליחה. והוא אבא שלך?"
   },
   {
    "who": "Marta",
    "t": "No, Tomer. Él es mi novio.",
    "en": "No, Tomer. He's my boyfriend.",
    "he": "לא, תומר. הוא בן הזוג שלי."
   },
   {
    "who": "Tomer",
    "t": "¿Tu novio? ¿Y dónde está tu padre?",
    "en": "Your boyfriend? So where is your father?",
    "he": "בן הזוג שלך? ואיפה אבא שלך?"
   },
   {
    "who": "Marta",
    "t": "Está en España, con su madre.",
    "en": "He's in Spain, with his mother.",
    "he": "הוא בספרד, עם אמא שלו."
   },
   {
    "who": "Tomer",
    "t": "¿Y ella? ¿Quién es?",
    "en": "And her? Who is she?",
    "he": "והיא? מי זאת?"
   },
   {
    "who": "Marta",
    "t": "Ella sí es mi hermana.",
    "en": "She actually is my sister.",
    "he": "היא כן אחות שלי."
   },
   {
    "who": "Tomer",
    "t": "¿Y tu hermana tiene novio?",
    "en": "And does your sister have a boyfriend?",
    "he": "ולאחות שלך יש בן זוג?",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Who is the first woman Tomer asks about?",
     "he": "מי האישה הראשונה שתומר שואל עליה?"
    },
    "options": [
     {
      "en": "Marta's sister",
      "he": "אחות של מרתה"
     },
     {
      "en": "Marta's friend",
      "he": "חברה של מרתה"
     },
     {
      "en": "Marta's mother",
      "he": "אמא של מרתה"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Who is the man Tomer asks about?",
     "he": "מי הגבר שתומר שואל עליו?"
    },
    "options": [
     {
      "en": "Marta's father",
      "he": "אבא של מרתה"
     },
     {
      "en": "Marta's boyfriend",
      "he": "בן הזוג של מרתה"
     },
     {
      "en": "Marta's brother",
      "he": "אח של מרתה"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What does Tomer want to know at the end?",
     "he": "מה תומר רוצה לדעת בסוף?"
    },
    "options": [
     {
      "en": "Whether Marta's sister has a boyfriend",
      "he": "אם לאחות של מרתה יש בן זוג"
     },
     {
      "en": "Whether Marta has children",
      "he": "אם למרתה יש ילדים"
     },
     {
      "en": "Where Marta's boyfriend is from",
      "he": "מאיפה בן הזוג של מרתה"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es12": {
  "title": {
   "en": "The bill",
   "he": "החשבון"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Perdón, ¿puedo pagar la cuenta con tarjeta?",
    "en": "Excuse me, can I pay the bill by card?",
    "he": "סליחה, אפשר לשלם את החשבון בכרטיס?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Lo siento. Aquí no se puede.",
    "en": "I'm sorry. That's not possible here.",
    "he": "מצטער. כאן אי אפשר."
   },
   {
    "who": "Tomer",
    "t": "Ana, no tengo dinero. ¿Puedes pagar tú?",
    "en": "Ana, I don't have any money. Can you pay?",
    "he": "אנה, אין לי כסף. את יכולה לשלם?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "No puedo. Yo tampoco tengo dinero.",
    "en": "I can't. I don't have any money either.",
    "he": "אני לא יכולה. גם לי אין כסף."
   },
   {
    "who": "Tomer",
    "t": "¿Y qué podemos hacer?",
    "en": "So what can we do?",
    "he": "אז מה אנחנו יכולים לעשות?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Tienes dinero en casa? Puedes ir ahora.",
    "en": "Do you have money at home? You can go now.",
    "he": "יש לך כסף בבית? אתה יכול ללכת עכשיו."
   },
   {
    "who": "Ana",
    "t": "¡Muy bien! ¡Vamos, Tomer!",
    "en": "Great! Let's go, Tomer!",
    "he": "מצוין! בוא נלך, תומר!"
   },
   {
    "who": "Luis",
    "t": "No, tú no puedes ir. Él sí.",
    "en": "No, you can't go. He can.",
    "he": "לא, את לא יכולה ללכת. הוא כן."
   },
   {
    "who": "Ana",
    "t": "Tomer, vas a venir después, ¿no?",
    "en": "Tomer, you're going to come back afterwards, right?",
    "he": "תומר, אתה חוזר אחרי זה, נכון?"
   },
   {
    "who": "Tomer",
    "t": "¡Claro!... Puede ser.",
    "en": "Of course!... Maybe.",
    "he": "ברור!... יכול להיות."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is the problem at the start?",
     "he": "מה הבעיה בהתחלה?"
    },
    "options": [
     {
      "en": "The bill is too high",
      "he": "החשבון גבוה מדי"
     },
     {
      "en": "You can't pay by card there",
      "he": "אי אפשר לשלם שם בכרטיס"
     },
     {
      "en": "Tomer can't find his card",
      "he": "תומר לא מוצא את הכרטיס שלו"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Who is allowed to leave to get money?",
     "he": "למי מותר לצאת להביא כסף?"
    },
    "options": [
     {
      "en": "Both of them",
      "he": "לשניהם"
     },
     {
      "en": "Only Ana",
      "he": "רק לאנה"
     },
     {
      "en": "Only Tomer",
      "he": "רק לתומר"
     }
    ],
    "answer": 2,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "What does Tomer answer when Ana asks whether he will come back?",
     "he": "מה תומר עונה כשאנה שואלת אם הוא יחזור?"
    },
    "options": [
     {
      "en": "Of course... maybe",
      "he": "ברור... יכול להיות"
     },
     {
      "en": "He can't today, sorry",
      "he": "היום הוא לא יכול, מצטער"
     },
     {
      "en": "Tomorrow at eight",
      "he": "מחר בשמונה"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es13": {
  "title": {
   "en": "Where do you eat?",
   "he": "איפה את אוכלת?"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Marta, ¿dónde comes? ¿Aquí, en el trabajo?",
    "en": "Marta, where do you eat? Here, at work?",
    "he": "מרתה, איפה את אוכלת? כאן, בעבודה?"
   },
   {
    "who": "Marta",
    "t": "No, nunca como aquí. Siempre como en casa.",
    "en": "No, I never eat here. I always eat at home.",
    "he": "לא, אני אף פעם לא אוכלת כאן. אני תמיד אוכלת בבית.",
    "hm": "לא, אני אף פעם לא אוכל כאן. אני תמיד אוכל בבית.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿En casa? ¿Vives cerca de aquí?",
    "en": "At home? Do you live near here?",
    "he": "בבית? את גרה קרוב לכאן?"
   },
   {
    "who": "Marta",
    "t": "No, vivo lejos, cerca de la playa.",
    "en": "No, I live far away, near the beach.",
    "he": "לא, אני גרה רחוק, קרוב לים.",
    "hm": "לא, אני גר רחוק, קרוב לים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y vas a casa a comer cada día?",
    "en": "And you go home to eat every day?",
    "he": "ואת נוסעת הביתה לאכול כל יום?"
   },
   {
    "who": "Marta",
    "t": "Sí. Tengo coche.",
    "en": "Yes. I have a car.",
    "he": "כן. יש לי מכונית."
   },
   {
    "who": "Tomer",
    "t": "Mañana voy a la playa. ¿Comemos juntos?",
    "en": "I'm going to the beach tomorrow. Shall we eat together?",
    "he": "מחר אני נוסע לים. נאכל ביחד?"
   },
   {
    "who": "Marta",
    "t": "Lo siento. Siempre como con mi novio.",
    "en": "Sorry. I always eat with my boyfriend.",
    "he": "מצטערת. אני תמיד אוכלת עם בן הזוג שלי."
   },
   {
    "who": "Tomer",
    "t": "Claro… Yo a veces como con mi madre.",
    "en": "Of course… I sometimes eat with my mother.",
    "he": "ברור… אני לפעמים אוכל עם אמא שלי.",
    "hf": "ברור… אני לפעמים אוכלת עם אמא שלי.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where does Marta live?",
     "he": "איפה מרתה גרה?"
    },
    "options": [
     {
      "en": "Right next to work",
      "he": "ממש ליד העבודה"
     },
     {
      "en": "Far away, near the beach",
      "he": "רחוק, קרוב לים"
     },
     {
      "en": "With her mother",
      "he": "עם אמא שלה"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Tomer suggest?",
     "he": "מה תומר מציע?"
    },
    "options": [
     {
      "en": "To eat together tomorrow",
      "he": "לאכול ביחד מחר"
     },
     {
      "en": "To eat together at work every day",
      "he": "לאכול ביחד בעבודה כל יום"
     },
     {
      "en": "To go to the beach together after work",
      "he": "לנסוע ביחד לים אחרי העבודה"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why does Marta say no?",
     "he": "למה מרתה מסרבת?"
    },
    "options": [
     {
      "en": "She has to work tomorrow",
      "he": "היא צריכה לעבוד מחר"
     },
     {
      "en": "She never eats at midday",
      "he": "היא אף פעם לא אוכלת בצהריים"
     },
     {
      "en": "She always eats with her boyfriend",
      "he": "היא תמיד אוכלת עם בן הזוג שלה"
     }
    ],
    "answer": 2,
    "lines": [
     7
    ]
   }
  ]
 },
 "es14": {
  "title": {
   "en": "A weekend at the beach",
   "he": "סוף שבוע בים"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¿Vamos a la playa el fin de semana?",
    "en": "Shall we go to the beach on the weekend?",
    "he": "ניסע לים בסוף השבוע?"
   },
   {
    "who": "Tomer",
    "t": "¡Claro! Aquí hace mucho calor.",
    "en": "Of course! It's very hot here.",
    "he": "ברור! כאן חם מאוד.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Quiero un hotel bonito, cerca de la playa.",
    "en": "I want a nice hotel, near the beach.",
    "he": "אני רוצה מלון יפה, קרוב לים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Allí un hotel bonito es muy caro.",
    "en": "A nice hotel there is very expensive.",
    "he": "שם מלון יפה הוא יקר מאוד.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Y un hotel barato?",
    "en": "And a cheap hotel?",
    "he": "ומלון זול?"
   },
   {
    "who": "Tomer",
    "t": "Un hotel barato es pequeño y muy malo.",
    "en": "A cheap hotel is small and very bad.",
    "he": "מלון זול הוא קטן וגרוע מאוד."
   },
   {
    "who": "Ana",
    "t": "Es fácil: tu coche nuevo es grande.",
    "en": "It's easy: your new car is big.",
    "he": "זה פשוט: המכונית החדשה שלך גדולה."
   },
   {
    "who": "Tomer",
    "t": "Sí, es muy grande. ¿Y qué?",
    "en": "Yes, it's very big. So what?",
    "he": "כן, היא גדולה מאוד. אז מה?"
   },
   {
    "who": "Ana",
    "t": "¡Podemos dormir en el coche!",
    "en": "We can sleep in the car!",
    "he": "אנחנו יכולים לישון במכונית!"
   },
   {
    "who": "Tomer",
    "t": "¿En mi coche nuevo? ¡No! Vamos al hotel caro.",
    "en": "In my new car? No! We're going to the expensive hotel.",
    "he": "במכונית החדשה שלי? לא! הולכים למלון היקר."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer say about a cheap hotel?",
     "he": "מה תומר אומר על מלון זול?"
    },
    "options": [
     {
      "en": "It is far from the beach",
      "he": "הוא רחוק מהים"
     },
     {
      "en": "It is small and very bad",
      "he": "הוא קטן וגרוע מאוד"
     },
     {
      "en": "It is hard to find",
      "he": "קשה למצוא אותו"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What is Ana's idea?",
     "he": "מה הרעיון של אנה?"
    },
    "options": [
     {
      "en": "To drive back home at night",
      "he": "לנסוע חזרה הביתה בלילה"
     },
     {
      "en": "To look for a hotel far from the beach",
      "he": "לחפש מלון רחוק מהים"
     },
     {
      "en": "To sleep in Tomer's car",
      "he": "לישון במכונית של תומר"
     }
    ],
    "answer": 2,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "What does Tomer decide in the end?",
     "he": "מה תומר מחליט בסוף?"
    },
    "options": [
     {
      "en": "To go to the expensive hotel",
      "he": "ללכת למלון היקר"
     },
     {
      "en": "To sleep in the car",
      "he": "לישון במכונית"
     },
     {
      "en": "To go to the cheap hotel",
      "he": "ללכת למלון הזול"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es15": {
  "title": {
   "en": "A table for two",
   "he": "שולחן לשניים"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Buenas noches. ¿Una mesa para dos?",
    "en": "Good evening. A table for two?",
    "he": "ערב טוב. שולחן לשניים?"
   },
   {
    "who": "Tomer",
    "t": "Sí, gracias. ¿Qué recomiendas hoy?",
    "en": "Yes, thanks. What do you recommend today?",
    "he": "כן, תודה. על מה אתה ממליץ היום?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "La carne. A mí me encanta.",
    "en": "The meat. I love it.",
    "he": "הבשר. אני מת עליו."
   },
   {
    "who": "Ana",
    "t": "Lo siento, yo no como carne.",
    "en": "Sorry, I don't eat meat.",
    "he": "מצטערת, אני לא אוכלת בשר.",
    "hm": "מצטער, אני לא אוכל בשר.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿No? ¿Y el pollo? Está muy rico.",
    "en": "No? And the chicken? It's delicious.",
    "he": "לא? והעוף? הוא טעים מאוד."
   },
   {
    "who": "Ana",
    "t": "El pollo también es carne.",
    "en": "Chicken is meat too.",
    "he": "גם עוף זה בשר."
   },
   {
    "who": "Tomer",
    "t": "Para mí, la carne. Y el pollo también.",
    "en": "For me, the meat. And the chicken too.",
    "he": "בשבילי, הבשר. וגם העוף."
   },
   {
    "who": "Ana",
    "t": "Para mí, las verduras. Y pan, por favor.",
    "en": "For me, the vegetables. And bread, please.",
    "he": "בשבילי, הירקות. ולחם, בבקשה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Muy bien. ¿Algo más?",
    "en": "Very good. Anything else?",
    "he": "מצוין. עוד משהו?"
   },
   {
    "who": "Ana",
    "t": "Sí. Otra mesa, por favor.",
    "en": "Yes. A different table, please.",
    "he": "כן. שולחן אחר, בבקשה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why doesn't Ana take the waiter's first suggestion?",
     "he": "למה אנה לא לוקחת את ההמלצה הראשונה של המלצר?"
    },
    "options": [
     {
      "en": "It is too expensive",
      "he": "זה יקר מדי"
     },
     {
      "en": "She isn't hungry",
      "he": "היא לא רעבה"
     },
     {
      "en": "She doesn't eat meat",
      "he": "היא לא אוכלת בשר"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Tomer order?",
     "he": "מה תומר מזמין?"
    },
    "options": [
     {
      "en": "Both the meat and the chicken",
      "he": "גם את הבשר וגם את העוף"
     },
     {
      "en": "Only the vegetables",
      "he": "רק את הירקות"
     },
     {
      "en": "The fish",
      "he": "את הדג"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What does Ana ask for at the end?",
     "he": "מה אנה מבקשת בסוף?"
    },
    "options": [
     {
      "en": "Another beer",
      "he": "עוד בירה"
     },
     {
      "en": "A different table",
      "he": "שולחן אחר"
     },
     {
      "en": "The bill",
      "he": "את החשבון"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "es16": {
  "title": {
   "en": "So many questions",
   "he": "כל כך הרבה שאלות"
  },
  "lines": [
   {
    "who": "Carmen",
    "t": "¿Adónde vas ahora, Tomer?",
    "en": "Where are you going now, Tomer?",
    "he": "לאן אתה הולך עכשיו, תומר?"
   },
   {
    "who": "Tomer",
    "t": "Voy a comer con Ana.",
    "en": "I'm going to eat with Ana.",
    "he": "אני הולך לאכול עם אנה.",
    "hf": "אני הולכת לאכול עם אנה.",
    "use": true
   },
   {
    "who": "Carmen",
    "t": "¿Por qué no comes aquí? Hay pollo.",
    "en": "Why don't you eat here? There's chicken.",
    "he": "למה שלא תאכל כאן? יש עוף.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Hoy no, gracias.",
    "en": "Not today, thanks.",
    "he": "היום לא, תודה."
   },
   {
    "who": "Carmen",
    "t": "¿Y quién es Ana? ¿Cuántos años tiene?",
    "en": "And who is Ana? How old is she?",
    "he": "ומי זאת אנה? בת כמה היא?"
   },
   {
    "who": "Tomer",
    "t": "Es una amiga. ¿Por qué?",
    "en": "She's a friend. Why?",
    "he": "היא חברה. למה?"
   },
   {
    "who": "Carmen",
    "t": "Porque soy tu madre.",
    "en": "Because I'm your mother.",
    "he": "כי אני אמא שלך."
   },
   {
    "who": "Tomer",
    "t": "¡Tengo treinta años! ¿Cuál es el problema?",
    "en": "I'm thirty years old! What's the problem?",
    "he": "אני בן שלושים! מה הבעיה?"
   },
   {
    "who": "Carmen",
    "t": "No hay problema. ¿Cuándo vas a venir a casa?",
    "en": "No problem. When are you going to come home?",
    "he": "אין בעיה. מתי תבוא הביתה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Mañana. ¡Hasta luego!",
    "en": "Tomorrow. See you later!",
    "he": "מחר. נתראה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Carmen suggest to Tomer?",
     "he": "מה כרמן מציעה לתומר?"
    },
    "options": [
     {
      "en": "To eat here, because there is chicken",
      "he": "לאכול כאן, כי יש עוף"
     },
     {
      "en": "To invite Ana over tomorrow",
      "he": "להזמין את אנה מחר"
     },
     {
      "en": "To stay in, because it is going to rain",
      "he": "להישאר בבית, כי הולך לרדת גשם"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How does Carmen explain all her questions?",
     "he": "איך כרמן מסבירה את כל השאלות שלה?"
    },
    "options": [
     {
      "en": "She wants to come too",
      "he": "היא רוצה לבוא גם"
     },
     {
      "en": "She is his mother",
      "he": "היא אמא שלו"
     },
     {
      "en": "She doesn't like Ana",
      "he": "היא לא אוהבת את אנה"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "When does Tomer say he will come home?",
     "he": "מתי תומר אומר שהוא יחזור הביתה?"
    },
    "options": [
     {
      "en": "Tonight at eight",
      "he": "הערב בשמונה"
     },
     {
      "en": "He doesn't know",
      "he": "הוא לא יודע"
     },
     {
      "en": "Tomorrow",
      "he": "מחר"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es17": {
  "title": {
   "en": "After the trip",
   "he": "אחרי הטיול"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¡Hola, Tomer! ¿Qué hiciste la semana pasada?",
    "en": "Hi, Tomer! What did you do last week?",
    "he": "היי, תומר! מה עשית בשבוע שעבר?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Estuve en España con mi novia.",
    "en": "I was in Spain with my girlfriend.",
    "he": "הייתי בספרד עם בת הזוג שלי.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿En España? ¿Y te gustó?",
    "en": "In Spain? And did you like it?",
    "he": "בספרד? ונהנית?"
   },
   {
    "who": "Tomer",
    "t": "Fue increíble. Fui a la playa y comí mucho.",
    "en": "It was incredible. I went to the beach and ate a lot.",
    "he": "היה מדהים. הלכתי לים ואכלתי הרבה.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Y tu español? ¿Ya hablas bien?",
    "en": "And your Spanish? Do you speak it well by now?",
    "he": "והספרדית שלך? אתה כבר מדבר טוב?"
   },
   {
    "who": "Tomer",
    "t": "Claro. Hablé mucho.",
    "en": "Of course. I spoke a lot.",
    "he": "ברור. דיברתי הרבה."
   },
   {
    "who": "Ana",
    "t": "¡Muy bien! ¿Con quién?",
    "en": "Very good! Who with?",
    "he": "יפה מאוד! עם מי?"
   },
   {
    "who": "Tomer",
    "t": "Con mi novia… en hebreo.",
    "en": "With my girlfriend… in Hebrew.",
    "he": "עם בת הזוג שלי… בעברית."
   },
   {
    "who": "Ana",
    "t": "¡Tomer! ¿Y en español, nada?",
    "en": "Tomer! And in Spanish, nothing?",
    "he": "תומר! ובספרדית, כלום?"
   },
   {
    "who": "Tomer",
    "t": "Un poco: «Una cerveza, por favor».",
    "en": "A little: \"A beer, please.\"",
    "he": "קצת: \"בירה אחת, בבקשה\"."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Tomer do on the trip?",
     "he": "מה תומר עשה בטיול?"
    },
    "options": [
     {
      "en": "He went to the beach and ate a lot",
      "he": "הוא הלך לים ואכל הרבה"
     },
     {
      "en": "He went dancing and hardly slept",
      "he": "הוא יצא לרקוד וכמעט לא ישן"
     },
     {
      "en": "He visited his girlfriend's family",
      "he": "הוא ביקר את המשפחה של בת הזוג שלו"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Who did Tomer talk to a lot on the trip, and in which language?",
     "he": "עם מי תומר דיבר הרבה בטיול, ובאיזו שפה?"
    },
    "options": [
     {
      "en": "In Spanish, with people he met there",
      "he": "בספרדית, עם אנשים שפגש שם"
     },
     {
      "en": "In Spanish, with his girlfriend",
      "he": "בספרדית, עם בת הזוג שלו"
     },
     {
      "en": "In Hebrew, with his girlfriend",
      "he": "בעברית, עם בת הזוג שלו"
     }
    ],
    "answer": 2,
    "lines": [
     5,
     7
    ]
   },
   {
    "q": {
     "en": "What did Tomer actually say in Spanish on the trip?",
     "he": "מה תומר אמר בפועל בספרדית בטיול?"
    },
    "options": [
     {
      "en": "Nothing at all",
      "he": "שום דבר"
     },
     {
      "en": "He ordered a beer",
      "he": "הוא הזמין בירה"
     },
     {
      "en": "He asked for the bill",
      "he": "הוא ביקש את החשבון"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "es18": {
  "title": {
   "en": "Movie night",
   "he": "ערב סרט"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "No me gusta esta película. Tengo miedo.",
    "en": "I don't like this movie. I'm scared.",
    "he": "אני לא אוהבת את הסרט הזה. אני מפחדת."
   },
   {
    "who": "Tomer",
    "t": "No te preocupes. Yo estoy aquí.",
    "en": "Don't worry. I'm here.",
    "he": "אל תדאגי. אני כאן.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Tú nunca tienes miedo?",
    "en": "Are you never scared?",
    "he": "אתה אף פעם לא מפחד?"
   },
   {
    "who": "Tomer",
    "t": "¿Yo? Nunca. Es una película, nada más.",
    "en": "Me? Never. It's a movie, nothing more.",
    "he": "אני? אף פעם. זה סרט, לא יותר מזה."
   },
   {
    "who": "Ana",
    "t": "Tienes razón… ¿Tomer? ¿Adónde vas ahora?",
    "en": "You're right… Tomer? Where are you going now?",
    "he": "אתה צודק… תומר? לאן אתה הולך עכשיו?"
   },
   {
    "who": "Tomer",
    "t": "Al baño. No me siento bien.",
    "en": "To the bathroom. I don't feel well.",
    "he": "לשירותים. אני לא מרגיש טוב.",
    "hf": "לשירותים. אני לא מרגישה טוב.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Creo que tú también tienes miedo.",
    "en": "I think you're scared too.",
    "he": "אני חושבת שגם אתה מפחד.",
    "hm": "אני חושב שגם אתה מפחד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Puede ser. ¿Podemos ver otra película?",
    "en": "Maybe. Can we watch another movie?",
    "he": "יכול להיות. אפשר לראות סרט אחר?"
   },
   {
    "who": "Ana",
    "t": "¿Otra? No. Ahora me encanta esta.",
    "en": "Another one? No. Now I love this one.",
    "he": "אחר? לא. עכשיו אני מתה על הסרט הזה."
   },
   {
    "who": "Tomer",
    "t": "¡Qué pena! Me voy a dormir. Buenas noches.",
    "en": "What a pity! I'm going to bed. Good night.",
    "he": "כמה חבל! אני הולך לישון. לילה טוב."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How does the movie make Ana feel at the beginning?",
     "he": "איך הסרט גורם לאנה להרגיש בהתחלה?"
    },
    "options": [
     {
      "en": "It makes her sad",
      "he": "הוא מעציב אותה"
     },
     {
      "en": "It scares her",
      "he": "הוא מפחיד אותה"
     },
     {
      "en": "It makes her tired",
      "he": "הוא מעייף אותה"
     }
    ],
    "answer": 1,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "Why does Ana think Tomer is leaving the room?",
     "he": "למה, לדעת אנה, תומר יוצא מהחדר?"
    },
    "options": [
     {
      "en": "She thinks he is scared too",
      "he": "היא חושבת שגם הוא מפחד"
     },
     {
      "en": "She thinks he is ill",
      "he": "היא חושבת שהוא חולה"
     },
     {
      "en": "She thinks he is bored",
      "he": "היא חושבת שמשעמם לו"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "How does the evening end?",
     "he": "איך הערב נגמר?"
    },
    "options": [
     {
      "en": "They switch to a different movie",
      "he": "הם עוברים לסרט אחר"
     },
     {
      "en": "They both go to sleep",
      "he": "שניהם הולכים לישון"
     },
     {
      "en": "Ana keeps watching and Tomer goes to bed",
      "he": "אנה ממשיכה לצפות ותומר הולך לישון"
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
 "es19": {
  "title": {
   "en": "Tonight?",
   "he": "הערב?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Luis, ¿vas a venir a bailar esta noche?",
    "en": "Luis, are you going to come dancing tonight?",
    "he": "לואיס, אתה בא לרקוד הערב?"
   },
   {
    "who": "Luis",
    "t": "Pues… esta noche no.",
    "en": "Well… not tonight.",
    "he": "אממ… הערב לא.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿No puedes? ¿Qué pasa?",
    "en": "You can't? What's going on?",
    "he": "לא יכול? מה קורה?"
   },
   {
    "who": "Luis",
    "t": "Es que tengo mucho trabajo.",
    "en": "The thing is, I have a lot of work.",
    "he": "העניין הוא שיש לי הרבה עבודה.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Trabajo? ¿El fin de semana?",
    "en": "Work? On the weekend?",
    "he": "עבודה? בסוף השבוע?"
   },
   {
    "who": "Luis",
    "t": "Bueno… también estoy muy cansado.",
    "en": "Well… I'm also very tired.",
    "he": "טוב… אני גם מאוד עייף."
   },
   {
    "who": "Marta",
    "t": "O sea, no quieres venir, ¿verdad?",
    "en": "In other words, you don't want to come, right?",
    "he": "כלומר, אתה לא רוצה לבוא, נכון?"
   },
   {
    "who": "Luis",
    "t": "A ver… es que no sé bailar.",
    "en": "Look… the thing is, I don't know how to dance.",
    "he": "תראי… העניין הוא שאני לא יודע לרקוד."
   },
   {
    "who": "Marta",
    "t": "¿En serio? No pasa nada. Yo tampoco.",
    "en": "Seriously? No worries. Neither do I.",
    "he": "ברצינות? לא נורא. גם אני לא.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Tú tampoco? Vale, entonces voy. ¡Hasta luego!",
    "en": "You neither? OK, then I'm coming. See you later!",
    "he": "גם את לא? אוקיי, אז אני בא. נתראה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Marta want Luis to do tonight?",
     "he": "מה מרתה רוצה שלואיס יעשה הערב?"
    },
    "options": [
     {
      "en": "Help her with her work",
      "he": "לעזור לה בעבודה"
     },
     {
      "en": "Come and eat with her",
      "he": "לבוא לאכול איתה"
     },
     {
      "en": "Come dancing",
      "he": "לבוא לרקוד"
     }
    ],
    "answer": 2,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "After two excuses, what does Luis finally admit?",
     "he": "אחרי שני תירוצים, במה לואיס מודה בסוף?"
    },
    "options": [
     {
      "en": "He doesn't know how to dance",
      "he": "שהוא לא יודע לרקוד"
     },
     {
      "en": "He has a lot of work",
      "he": "שיש לו הרבה עבודה"
     },
     {
      "en": "He is very tired",
      "he": "שהוא עייף מאוד"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Why does Luis agree to come in the end?",
     "he": "למה לואיס מסכים לבוא בסוף?"
    },
    "options": [
     {
      "en": "Marta promises to teach him",
      "he": "מרתה מבטיחה ללמד אותו"
     },
     {
      "en": "Marta can't dance either",
      "he": "גם מרתה לא יודעת לרקוד"
     },
     {
      "en": "Marta says they will go and eat instead",
      "he": "מרתה אומרת שילכו לאכול במקום זה"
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
 "es20": {
  "title": {
   "en": "Lost in town",
   "he": "אבוד בעיר"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Perdón, ¿me puede ayudar? Estoy un poco perdido.",
    "en": "Excuse me, can you help me? I'm a bit lost.",
    "he": "סליחה, תוכלי לעזור לי? קצת הלכתי לאיבוד.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Claro. ¿Adónde va?",
    "en": "Of course. Where are you headed?",
    "he": "בטח. לאן אתה הולך?"
   },
   {
    "who": "Tomer",
    "t": "Al aeropuerto. ¿Dónde está la estación?",
    "en": "To the airport. Where is the station?",
    "he": "לשדה התעופה. איפה התחנה?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Está cerca. Todo recto y después a la derecha.",
    "en": "It's nearby. Straight ahead and then to the right.",
    "he": "היא קרובה. ישר ואחר כך ימינה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Gracias. ¿Y a qué hora sale el tren?",
    "en": "Thanks. And what time does the train leave?",
    "he": "תודה. ובאיזו שעה יוצאת הרכבת?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Creo que sale a las ocho.",
    "en": "I think it leaves at eight.",
    "he": "אני חושבת שהיא יוצאת בשמונה."
   },
   {
    "who": "Tomer",
    "t": "¿A las ocho? ¿Y qué hora es ahora?",
    "en": "At eight? And what time is it now?",
    "he": "בשמונה? ומה השעה עכשיו?"
   },
   {
    "who": "Marta",
    "t": "A ver… Son las ocho. Lo siento.",
    "en": "Let's see… It's eight o'clock. I'm sorry.",
    "he": "בוא נראה… השעה שמונה. אני מצטערת."
   },
   {
    "who": "Tomer",
    "t": "¿En serio? Entonces necesito un taxi.",
    "en": "Seriously? Then I need a taxi.",
    "he": "ברצינות? אז אני צריך מונית."
   },
   {
    "who": "Marta",
    "t": "Hay uno allí. ¡Buen viaje!",
    "en": "There's one over there. Have a good trip!",
    "he": "יש אחת שם. נסיעה טובה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "At the start, where is Tomer going and what is he looking for?",
     "he": "בהתחלה, לאן תומר צריך להגיע ומה הוא מחפש?"
    },
    "options": [
     {
      "en": "He is going to the station and is looking for a taxi",
      "he": "הוא בדרך לתחנה ומחפש מונית"
     },
     {
      "en": "He is going to the airport and is looking for the station",
      "he": "הוא בדרך לשדה התעופה ומחפש את התחנה"
     },
     {
      "en": "He is going to the city centre and is looking for his hotel",
      "he": "הוא בדרך למרכז העיר ומחפש את המלון שלו"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What does Marta say about the station?",
     "he": "מה מרתה אומרת על התחנה?"
    },
    "options": [
     {
      "en": "It is far away, so he should take a taxi",
      "he": "התחנה רחוקה, ולכן כדאי לו לקחת מונית"
     },
     {
      "en": "She does not know where it is",
      "he": "מרתה לא יודעת איפה התחנה"
     },
     {
      "en": "It is close: straight ahead, then right",
      "he": "התחנה קרובה: ישר ואז ימינה"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why does Tomer need a taxi in the end?",
     "he": "למה תומר צריך מונית בסוף?"
    },
    "options": [
     {
      "en": "The train leaves at eight, and it is already eight",
      "he": "הרכבת יוצאת בשמונה, והשעה כבר שמונה"
     },
     {
      "en": "The train does not go to the airport",
      "he": "הרכבת לא מגיעה לשדה התעופה"
     },
     {
      "en": "There are no train tickets left",
      "he": "לא נשארו כרטיסים לרכבת"
     }
    ],
    "answer": 0,
    "lines": [
     5,
     7
    ]
   }
  ]
 },
 "es21": {
  "title": {
   "en": "Wrong day",
   "he": "היום הלא נכון"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Buenas noches. ¿Para cuántos?",
    "en": "Good evening. For how many?",
    "he": "ערב טוב. לכמה אנשים?"
   },
   {
    "who": "Tomer",
    "t": "Somos dos. Tenemos una reserva para las nueve.",
    "en": "There are two of us. We have a reservation for nine.",
    "he": "אנחנו שניים. יש לנו הזמנה לתשע.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿A nombre de quién?",
    "en": "Under what name?",
    "he": "על שם מי?"
   },
   {
    "who": "Tomer",
    "t": "A nombre de Tomer.",
    "en": "Under the name Tomer.",
    "he": "על שם תומר."
   },
   {
    "who": "Luis",
    "t": "A ver… Aquí está: el jueves a las nueve.",
    "en": "Let's see… Here it is: Thursday at nine.",
    "he": "רגע... הנה: ביום חמישי בתשע."
   },
   {
    "who": "Tomer",
    "t": "Sí, hoy. Hoy es jueves, ¿no?",
    "en": "Yes, today. Today is Thursday, isn't it?",
    "he": "כן, היום. היום יום חמישי, לא?"
   },
   {
    "who": "Luis",
    "t": "No, hoy es miércoles. Y hoy no tenemos mesa.",
    "en": "No, today is Wednesday. And today we don't have a table.",
    "he": "לא, היום יום רביעי. והיום אין לנו שולחן."
   },
   {
    "who": "Tomer",
    "t": "¿Miércoles? Pero estamos muy cansados y tenemos hambre.",
    "en": "Wednesday? But we're very tired and we're hungry.",
    "he": "רביעי? אבל אנחנו מאוד עייפים ורעבים.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Lo siento. Mañana sí hay mesa para dos.",
    "en": "I'm sorry. Tomorrow, yes, there's a table for two.",
    "he": "מצטער. מחר כן יש שולחן לשניים."
   },
   {
    "who": "Tomer",
    "t": "Vale. Entonces hoy comemos en casa.",
    "en": "OK. Then we'll eat at home today.",
    "he": "בסדר. אז היום אנחנו אוכלים בבית.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What day is the reservation for?",
     "he": "לאיזה יום ההזמנה?"
    },
    "options": [
     {
      "en": "Wednesday",
      "he": "יום רביעי"
     },
     {
      "en": "Thursday",
      "he": "יום חמישי"
     },
     {
      "en": "Saturday",
      "he": "שבת"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why does Tomer want a table tonight anyway?",
     "he": "למה תומר בכל זאת רוצה שולחן הערב?"
    },
    "options": [
     {
      "en": "It is his birthday",
      "he": "יש לו יום הולדת"
     },
     {
      "en": "They are leaving tomorrow",
      "he": "הם נוסעים מחר"
     },
     {
      "en": "They are very tired and hungry",
      "he": "הם מאוד עייפים ורעבים"
     }
    ],
    "answer": 2,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Where will they eat tonight?",
     "he": "איפה הם יאכלו הערב?"
    },
    "options": [
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At the same restaurant, later",
      "he": "באותה מסעדה, יותר מאוחר"
     },
     {
      "en": "At another restaurant nearby",
      "he": "במסעדה אחרת בקרבת מקום"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es22": {
  "title": {
   "en": "Just two friends",
   "he": "רק שני חברים"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Esta noche van a venir dos amigos.",
    "en": "Two friends are coming tonight.",
    "he": "הערב יבואו שני חברים.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Sí? ¿Y de dónde son?",
    "en": "Really? And where are they from?",
    "he": "באמת? ומאיפה הם?"
   },
   {
    "who": "Luis",
    "t": "Son de Israel, pero viven aquí.",
    "en": "They're from Israel, but they live here.",
    "he": "הם מישראל, אבל הם גרים כאן.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Tienen hijos?",
    "en": "Do they have kids?",
    "he": "יש להם ילדים?"
   },
   {
    "who": "Luis",
    "t": "Sí, tienen tres hijos. Y un perro.",
    "en": "Yes, they have three kids. And a dog.",
    "he": "כן, יש להם שלושה ילדים. וכלב."
   },
   {
    "who": "Ana",
    "t": "¿Tres hijos y un perro? ¿Esta noche?",
    "en": "Three kids and a dog? Tonight?",
    "he": "שלושה ילדים וכלב? הערב?"
   },
   {
    "who": "Luis",
    "t": "Sí. Y sus padres también van a venir.",
    "en": "Yes. And their parents are coming too.",
    "he": "כן. וגם ההורים שלהם יבואו."
   },
   {
    "who": "Ana",
    "t": "¿Sus padres también? Entonces somos nueve.",
    "en": "Their parents too? Then there are nine of us.",
    "he": "גם ההורים שלהם? אז אנחנו תשעה."
   },
   {
    "who": "Luis",
    "t": "Sí, nueve. ¡Va a ser una noche increíble!",
    "en": "Yes, nine. It's going to be an amazing night!",
    "he": "כן, תשעה. יהיה ערב מדהים!"
   },
   {
    "who": "Ana",
    "t": "Pues yo me voy a casa de mis padres.",
    "en": "Well, I'm going to my parents' place.",
    "he": "טוב, אז אני הולכת להורים שלי.",
    "hm": "טוב, אז אני הולך להורים שלי.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where do Luis's two friends live?",
     "he": "איפה גרים שני החברים של לואיס?"
    },
    "options": [
     {
      "en": "In Israel",
      "he": "בישראל"
     },
     {
      "en": "Here, where Luis and Ana live",
      "he": "כאן, איפה שלואיס ואנה גרים"
     },
     {
      "en": "With their parents",
      "he": "אצל ההורים שלהם"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Who else is coming with the two friends?",
     "he": "מי עוד בא עם שני החברים?"
    },
    "options": [
     {
      "en": "Their three kids, their parents and a dog",
      "he": "שלושת הילדים שלהם, ההורים שלהם וכלב"
     },
     {
      "en": "Ana's parents and sisters",
      "he": "ההורים והאחיות של אנה"
     },
     {
      "en": "Two more friends and their kids",
      "he": "עוד שני חברים והילדים שלהם"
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
     "en": "What does Ana decide to do tonight?",
     "he": "מה אנה מחליטה לעשות הערב?"
    },
    "options": [
     {
      "en": "Cook for all nine",
      "he": "לבשל לכל התשעה"
     },
     {
      "en": "Ask the friends to come another day",
      "he": "לבקש מהחברים לבוא ביום אחר"
     },
     {
      "en": "Go to her parents' place",
      "he": "ללכת להורים שלה"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es23": {
  "title": {
   "en": "Early bird",
   "he": "משכימת קום"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Yo me levanto a las diez. ¿Y tú?",
    "en": "I get up at ten. And you?",
    "he": "אני קם בעשר. ואת?",
    "hf": "אני קמה בעשר. ואת?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿A las diez? Yo me levanto a las cinco.",
    "en": "At ten? I get up at five.",
    "he": "בעשר? אני קמה בחמש."
   },
   {
    "who": "Tomer",
    "t": "¿A las cinco? ¿Por qué?",
    "en": "At five? Why?",
    "he": "בחמש? למה?"
   },
   {
    "who": "Marta",
    "t": "Me encanta la playa por la mañana.",
    "en": "I love the beach in the morning.",
    "he": "אני מתה על הים בבוקר."
   },
   {
    "who": "Tomer",
    "t": "¿Y a qué hora te vas a dormir?",
    "en": "And what time do you go to bed?",
    "he": "ובאיזו שעה את הולכת לישון?"
   },
   {
    "who": "Marta",
    "t": "A las nueve y media. ¿Y tú?",
    "en": "At half past nine. And you?",
    "he": "בתשע וחצי. ואתה?"
   },
   {
    "who": "Tomer",
    "t": "Me acuesto a las dos o a las tres.",
    "en": "I go to bed at two or three.",
    "he": "אני הולך לישון בשתיים או בשלוש.",
    "hf": "אני הולכת לישון בשתיים או בשלוש.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Entonces, ¿cuándo nos vemos?",
    "en": "So when shall we meet?",
    "he": "אז מתי ניפגש?"
   },
   {
    "who": "Tomer",
    "t": "¿El domingo? Los domingos te levantas tarde, ¿no?",
    "en": "On Sunday? On Sundays you get up late, right?",
    "he": "ביום ראשון? בימי ראשון את קמה מאוחר, לא?"
   },
   {
    "who": "Marta",
    "t": "Sí, los domingos me levanto tarde: a las siete.",
    "en": "Yes, on Sundays I get up late: at seven.",
    "he": "כן, בימי ראשון אני קמה מאוחר: בשבע.",
    "hm": "כן, בימי ראשון אני קם מאוחר: בשבע.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Marta get up so early?",
     "he": "למה מרתה קמה כל כך מוקדם?"
    },
    "options": [
     {
      "en": "Her work starts very early",
      "he": "העבודה שלה מתחילה מוקדם מאוד"
     },
     {
      "en": "She loves the beach in the morning",
      "he": "היא אוהבת את הים בבוקר"
     },
     {
      "en": "Her kids wake her up",
      "he": "הילדים שלה מעירים אותה"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What time does Marta go to bed?",
     "he": "באיזו שעה מרתה הולכת לישון?"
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
      "en": "At two or three",
      "he": "בשתיים או בשלוש"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "On Sundays Marta gets up \"late\". When is that?",
     "he": "בימי ראשון מרתה קמה \"מאוחר\". מתי זה?"
    },
    "options": [
     {
      "en": "At ten",
      "he": "בעשר"
     },
     {
      "en": "At noon",
      "he": "בצהריים"
     },
     {
      "en": "At seven",
      "he": "בשבע"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es24": {
  "title": {
   "en": "Hard at work",
   "he": "עובד קשה"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "Hola, ¿qué estás haciendo?",
    "en": "Hi, what are you doing?",
    "he": "היי, מה אתה עושה?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Estoy trabajando. Ahora estoy muy ocupado.",
    "en": "I'm working. I'm very busy right now.",
    "he": "אני עובד. אני מאוד עסוק עכשיו.",
    "hf": "אני עובדת. אני מאוד עסוקה עכשיו.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Trabajando? ¿Y qué es eso? ¿Una serie?",
    "en": "Working? And what's that? A series?",
    "he": "עובד? ומה זה? סדרה?"
   },
   {
    "who": "Tomer",
    "t": "Bueno… sí. Estoy aprendiendo español.",
    "en": "Well… yes. I'm learning Spanish.",
    "he": "טוב... כן. אני לומד ספרדית."
   },
   {
    "who": "Ana",
    "t": "¿Con una serie? ¿Qué serie estás viendo?",
    "en": "With a series? Which series are you watching?",
    "he": "עם סדרה? איזו סדרה אתה רואה?"
   },
   {
    "who": "Tomer",
    "t": "Una serie española. Es increíble.",
    "en": "A Spanish series. It's amazing.",
    "he": "סדרה ספרדית. היא מדהימה."
   },
   {
    "who": "Ana",
    "t": "¿Y lo entiendes todo?",
    "en": "And do you understand it all?",
    "he": "ואתה מבין הכול?"
   },
   {
    "who": "Tomer",
    "t": "No, no mucho. Pero me encanta.",
    "en": "No, not much. But I love it.",
    "he": "לא, לא הרבה. אבל אני מת עליה."
   },
   {
    "who": "Ana",
    "t": "Yo también estoy aprendiendo español. ¿Voy a tu casa?",
    "en": "I'm learning Spanish too. Shall I come over?",
    "he": "גם אני לומדת ספרדית. לבוא אליך?",
    "hm": "גם אני לומד ספרדית. לבוא אליך?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡Claro! Y trabajamos juntos.",
    "en": "Sure! And we can work together.",
    "he": "בטח! ונעבוד ביחד."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer say he is doing at first?",
     "he": "מה תומר אומר בהתחלה שהוא עושה?"
    },
    "options": [
     {
      "en": "Watching a series",
      "he": "רואה סדרה"
     },
     {
      "en": "Working",
      "he": "עובד"
     },
     {
      "en": "Talking to a friend",
      "he": "מדבר עם חבר"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How does Tomer explain the series?",
     "he": "איך תומר מסביר את הסדרה?"
    },
    "options": [
     {
      "en": "It is for his work",
      "he": "זה בשביל העבודה שלו"
     },
     {
      "en": "A Spanish friend recommended it",
      "he": "חבר ספרדי המליץ לו עליה"
     },
     {
      "en": "He is learning Spanish with it",
      "he": "הוא לומד איתה ספרדית"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "How does the conversation end?",
     "he": "איך השיחה נגמרת?"
    },
    "options": [
     {
      "en": "Ana is coming over to watch with him",
      "he": "אנה באה אליו לראות איתו"
     },
     {
      "en": "Ana goes back to work",
      "he": "אנה חוזרת לעבוד"
     },
     {
      "en": "Tomer says he will call her later",
      "he": "תומר אומר שיתקשר אליה אחר כך"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     9
    ]
   }
  ]
 },
 "es39": {
  "title": {
   "en": "My treat",
   "he": "על חשבוני"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "¿Te apetece tomar algo después del trabajo?",
    "en": "Do you fancy a drink after work?",
    "he": "בא לך לשתות משהו אחרי העבודה?"
   },
   {
    "who": "Marta",
    "t": "Hoy no me apetece. Estoy muy cansada.",
    "en": "I don't feel like it today. I'm very tired.",
    "he": "היום לא בא לי. אני מאוד עייפה.",
    "hm": "היום לא בא לי. אני מאוד עייף.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Y el jueves? ¿Te viene bien?",
    "en": "And Thursday? Does that work for you?",
    "he": "ומה עם יום חמישי? מתאים לך?"
   },
   {
    "who": "Marta",
    "t": "El jueves salgo del trabajo muy tarde.",
    "en": "On Thursday I leave work very late.",
    "he": "ביום חמישי אני יוצאת מהעבודה מאוד מאוחר."
   },
   {
    "who": "Luis",
    "t": "Si quieres, podríamos ir al cine el sábado.",
    "en": "If you like, we could go to the cinema on Saturday.",
    "he": "אם את רוצה, נוכל ללכת לקולנוע בשבת.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Me gustaría, pero el sábado tengo una fiesta.",
    "en": "I'd like to, but on Saturday I have a party.",
    "he": "הייתי שמחה, אבל בשבת יש לי מסיבה.",
    "hm": "הייתי שמח, אבל בשבת יש לי מסיבה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Vale. ¿Y un café mañana? Te invito.",
    "en": "OK. What about a coffee tomorrow? My treat.",
    "he": "בסדר. ומה עם קפה מחר? אני מזמין.",
    "hf": "בסדר. ומה עם קפה מחר? אני מזמינה.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¡Sí, claro! Mañana me viene muy bien.",
    "en": "Yes, sure! Tomorrow works really well for me.",
    "he": "כן, בטח! מחר מתאים לי מצוין."
   },
   {
    "who": "Luis",
    "t": "¿Y ya no estás cansada?",
    "en": "And you're not tired any more?",
    "he": "ואת כבר לא עייפה?"
   },
   {
    "who": "Marta",
    "t": "Para un café, nunca estoy cansada.",
    "en": "For a coffee, I'm never tired.",
    "he": "בשביל קפה אני אף פעם לא עייפה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why doesn't Marta want to go out today?",
     "he": "למה מרתה לא רוצה לצאת היום?"
    },
    "options": [
     {
      "en": "She is very tired",
      "he": "היא מאוד עייפה"
     },
     {
      "en": "She has a party",
      "he": "יש לה מסיבה"
     },
     {
      "en": "She has to work late",
      "he": "היא צריכה לעבוד עד מאוחר"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why can't Marta go to the cinema on Saturday?",
     "he": "למה מרתה לא יכולה ללכת לקולנוע בשבת?"
    },
    "options": [
     {
      "en": "She leaves work late",
      "he": "היא יוצאת מהעבודה מאוחר"
     },
     {
      "en": "She has a party",
      "he": "יש לה מסיבה"
     },
     {
      "en": "She is going to the beach",
      "he": "היא הולכת לים"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why does Marta suddenly say yes to tomorrow?",
     "he": "למה מרתה פתאום מסכימה למחר?"
    },
    "options": [
     {
      "en": "She is not working tomorrow",
      "he": "היא לא עובדת מחר"
     },
     {
      "en": "Luis suggests the beach instead",
      "he": "לואיס מציע ללכת לים במקום"
     },
     {
      "en": "Luis is paying",
      "he": "לואיס מזמין"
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
 "es25": {
  "title": {
   "en": "Who ate the chicken?",
   "he": "מי אכל את העוף?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "¿Dónde está el pollo? ¿Quién lo comió?",
    "en": "Where is the chicken? Who ate it?",
    "he": "איפה העוף? מי אכל אותו?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Yo no. Anoche salí con unos amigos.",
    "en": "Not me. Last night I went out with some friends.",
    "he": "לא אני. אתמול בלילה יצאתי עם כמה חברים.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Y hasta qué hora?",
    "en": "And until what time?",
    "he": "ועד איזו שעה?"
   },
   {
    "who": "Luis",
    "t": "Llegamos a las tres de la mañana.",
    "en": "We got home at three in the morning.",
    "he": "הגענו בשלוש לפנות בוקר.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Llegamos? ¿Tú y quién más?",
    "en": "We got home? You and who else?",
    "he": "הגענו? אתה ומי עוד?"
   },
   {
    "who": "Luis",
    "t": "Tomer y yo. Él no comió nada allí.",
    "en": "Tomer and me. He didn't eat anything there.",
    "he": "תומר ואני. הוא לא אכל שם כלום."
   },
   {
    "who": "Marta",
    "t": "Entonces Tomer comió el pollo, ¿verdad?",
    "en": "So Tomer ate the chicken, right?",
    "he": "אז תומר אכל את העוף, נכון?"
   },
   {
    "who": "Luis",
    "t": "Creo que sí. Lo comió todo.",
    "en": "I think so. He ate all of it.",
    "he": "אני חושב שכן. הוא אכל את כולו."
   },
   {
    "who": "Marta",
    "t": "¿Todo? ¿Y tú no comiste nada?",
    "en": "All of it? And you didn't eat anything?",
    "he": "את כולו? ואתה לא אכלת כלום?"
   },
   {
    "who": "Luis",
    "t": "Bueno… un poco de pollo, nada más.",
    "en": "Well… a little chicken, that's all.",
    "he": "טוב… קצת עוף, וזהו."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Luis do last night?",
     "he": "מה לואיס עשה אתמול בלילה?"
    },
    "options": [
     {
      "en": "He stayed at home",
      "he": "נשאר בבית"
     },
     {
      "en": "He went out with some friends",
      "he": "יצא עם כמה חברים"
     },
     {
      "en": "He worked late",
      "he": "עבד עד מאוחר"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What time did Luis get home?",
     "he": "באיזו שעה לואיס הגיע הביתה?"
    },
    "options": [
     {
      "en": "At three in the morning",
      "he": "בשלוש לפנות בוקר"
     },
     {
      "en": "At ten at night",
      "he": "בעשר בלילה"
     },
     {
      "en": "At one in the morning",
      "he": "באחת בלילה"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Luis admit at the end?",
     "he": "במה לואיס מודה בסוף?"
    },
    "options": [
     {
      "en": "That he ate all the chicken",
      "he": "שהוא אכל את כל העוף"
     },
     {
      "en": "That Tomer was not with him",
      "he": "שתומר לא היה איתו"
     },
     {
      "en": "That he ate a little of the chicken too",
      "he": "שגם הוא אכל קצת מהעוף"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es26": {
  "title": {
   "en": "A classic chat-up line",
   "he": "משפט פתיחה קלאסי"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Hola. ¿Estudias o trabajas?",
    "en": "Hi. Do you study or work?",
    "he": "שלום. את לומדת או עובדת?"
   },
   {
    "who": "Ana",
    "t": "Por la mañana trabajo y por la tarde estudio.",
    "en": "In the morning I work, and in the afternoon I study.",
    "he": "בבוקר אני עובדת ואחר הצהריים אני לומדת.",
    "hm": "בבוקר אני עובד ואחר הצהריים אני לומד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y qué haces el viernes por la noche?",
    "en": "And what are you doing on Friday night?",
    "he": "ומה את עושה ביום שישי בערב?"
   },
   {
    "who": "Ana",
    "t": "Los viernes por la noche tengo clase de hebreo.",
    "en": "On Friday nights I have a Hebrew class.",
    "he": "בימי שישי בערב יש לי שיעור עברית."
   },
   {
    "who": "Tomer",
    "t": "¿Hebreo? ¿Para qué estudias hebreo?",
    "en": "Hebrew? What are you studying Hebrew for?",
    "he": "עברית? בשביל מה את לומדת עברית?"
   },
   {
    "who": "Ana",
    "t": "Para hablar con mi novio. Es de Israel.",
    "en": "To talk with my boyfriend. He's from Israel.",
    "he": "כדי לדבר עם החבר שלי. הוא מישראל.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Tu novio? Pues yo también soy de Israel.",
    "en": "Your boyfriend? Well, I'm from Israel too.",
    "he": "החבר שלך? טוב, גם אני מישראל."
   },
   {
    "who": "Ana",
    "t": "¡Qué bien! Tengo un examen el lunes. ¿Puedes ayudarme?",
    "en": "Great! I have an exam on Monday. Can you help me?",
    "he": "איזה יופי! יש לי מבחן ביום שני. אתה יכול לעזור לי?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡Claro! ¿El sábado por la noche?",
    "en": "Of course! On Saturday night?",
    "he": "בטח! בשבת בערב?"
   },
   {
    "who": "Ana",
    "t": "El sábado salgo con mi novio. Por teléfono, ¿vale?",
    "en": "On Saturday I'm going out with my boyfriend. By phone, OK?",
    "he": "בשבת אני יוצאת עם החבר שלי. בטלפון, בסדר?",
    "hm": "בשבת אני יוצא עם החבר שלי. בטלפון, בסדר?",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Ana do in the mornings?",
     "he": "מה אנה עושה בבקרים?"
    },
    "options": [
     {
      "en": "She studies",
      "he": "לומדת"
     },
     {
      "en": "She works",
      "he": "עובדת"
     },
     {
      "en": "She has a Hebrew class",
      "he": "יש לה שיעור עברית"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why is Ana learning Hebrew?",
     "he": "למה אנה לומדת עברית?"
    },
    "options": [
     {
      "en": "For her job",
      "he": "בשביל העבודה שלה"
     },
     {
      "en": "To travel to Israel",
      "he": "כדי לטייל בישראל"
     },
     {
      "en": "To talk with her boyfriend",
      "he": "כדי לדבר עם החבר שלה"
     }
    ],
    "answer": 2,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why won't Ana meet Tomer on Saturday night?",
     "he": "למה אנה לא תיפגש עם תומר בשבת בערב?"
    },
    "options": [
     {
      "en": "She's going out with her boyfriend",
      "he": "היא יוצאת עם החבר שלה"
     },
     {
      "en": "She has a Hebrew class",
      "he": "יש לה שיעור עברית"
     },
     {
      "en": "She has an exam",
      "he": "יש לה מבחן"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es27": {
  "title": {
   "en": "A question you don't ask",
   "he": "שאלה שלא שואלים"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¿Con quién estás hablando?",
    "en": "Who are you talking to?",
    "he": "עם מי אתה מדבר?"
   },
   {
    "who": "Luis",
    "t": "Con mi hijo. Hoy es su cumpleaños.",
    "en": "With my son. It's his birthday today.",
    "he": "עם הבן שלי. היום יום ההולדת שלו."
   },
   {
    "who": "Ana",
    "t": "¿Tu hijo? ¿Y cuántos años tiene?",
    "en": "Your son? And how old is he?",
    "he": "הבן שלך? ובן כמה הוא?"
   },
   {
    "who": "Luis",
    "t": "Veintidós. Y yo tengo cuarenta y cuatro.",
    "en": "Twenty-two. And I'm forty-four.",
    "he": "עשרים ושתיים. ואני בן ארבעים וארבע.",
    "hf": "עשרים ושתיים. ואני בת ארבעים וארבע.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Cuarenta y cuatro? ¡No puede ser!",
    "en": "Forty-four? No way!",
    "he": "ארבעים וארבע? לא יכול להיות!"
   },
   {
    "who": "Luis",
    "t": "Gracias. ¿Y cuándo es tu cumpleaños?",
    "en": "Thanks. And when is your birthday?",
    "he": "תודה. ומתי יום ההולדת שלך?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "El veinticuatro de mayo. ¿Por qué?",
    "en": "On the twenty-fourth of May. Why?",
    "he": "בעשרים וארבעה במאי. למה?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Por nada. ¿Y cuántos años tienes?",
    "en": "No reason. And how old are you?",
    "he": "סתם. ובת כמה את?"
   },
   {
    "who": "Ana",
    "t": "Eso no se dice.",
    "en": "That's not something you tell.",
    "he": "את זה לא אומרים."
   },
   {
    "who": "Luis",
    "t": "Vale. Para mí, tienes veinticinco.",
    "en": "OK. To me, you're twenty-five.",
    "he": "בסדר. בעיניי את בת עשרים וחמש."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Whose birthday is it today?",
     "he": "של מי יום ההולדת היום?"
    },
    "options": [
     {
      "en": "Luis's",
      "he": "של לואיס"
     },
     {
      "en": "Ana's",
      "he": "של אנה"
     },
     {
      "en": "Luis's son's",
      "he": "של הבן של לואיס"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How old is Luis?",
     "he": "בן כמה לואיס?"
    },
    "options": [
     {
      "en": "Forty-four",
      "he": "ארבעים וארבע"
     },
     {
      "en": "Twenty-two",
      "he": "עשרים ושתיים"
     },
     {
      "en": "Thirty-four",
      "he": "שלושים וארבע"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Ana answer when Luis asks how old she is?",
     "he": "מה אנה עונה כשלואיס שואל בת כמה היא?"
    },
    "options": [
     {
      "en": "Twenty-five",
      "he": "עשרים וחמש"
     },
     {
      "en": "That's not something you tell",
      "he": "שאת זה לא אומרים"
     },
     {
      "en": "Forty-four, like him",
      "he": "ארבעים וארבע, כמוהו"
     }
    ],
    "answer": 1,
    "lines": [
     8
    ]
   }
  ]
 },
 "es28": {
  "title": {
   "en": "Just a series at home",
   "he": "רק סדרה בבית"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "¿Qué hiciste anoche? No viste mi mensaje.",
    "en": "What did you do last night? You didn't see my message.",
    "he": "מה עשית אתמול בלילה? לא ראית את ההודעה שלי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Nada especial. Vi una serie en casa.",
    "en": "Nothing special. I watched a series at home.",
    "he": "שום דבר מיוחד. ראיתי סדרה בבית.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Sí? ¿Y qué serie viste?",
    "en": "Really? And which series did you watch?",
    "he": "באמת? ואיזו סדרה ראית?"
   },
   {
    "who": "Tomer",
    "t": "A ver… una serie española muy buena.",
    "en": "Let me think… a really good Spanish series.",
    "he": "רגע… סדרה ספרדית טובה מאוד."
   },
   {
    "who": "Marta",
    "t": "Pues Ana te vio en la fiesta de Luis.",
    "en": "Well, Ana saw you at Luis's party.",
    "he": "אבל אנה ראתה אותך במסיבה של לואיס."
   },
   {
    "who": "Tomer",
    "t": "¿Ana? ¿Ana fue a la fiesta?",
    "en": "Ana? Ana went to the party?",
    "he": "אנה? אנה הלכה למסיבה?"
   },
   {
    "who": "Marta",
    "t": "Sí. Y tú también fuiste, ¿verdad?",
    "en": "Yes. And you went too, right?",
    "he": "כן. וגם אתה הלכת, נכון?"
   },
   {
    "who": "Tomer",
    "t": "Bueno… fui un momento, para ver a Luis.",
    "en": "Well… I went for a moment, to see Luis.",
    "he": "טוב… קפצתי לרגע, כדי לראות את לואיס.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Un momento? Te vio allí a las tres.",
    "en": "A moment? She saw you there at three.",
    "he": "לרגע? היא ראתה אותך שם בשלוש."
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. ¿Vamos al cine esta noche?",
    "en": "OK, OK. Shall we go to the cinema tonight?",
    "he": "טוב, טוב. נלך לקולנוע הערב?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer say he did last night?",
     "he": "מה תומר אומר שהוא עשה אתמול בלילה?"
    },
    "options": [
     {
      "en": "He went to Luis's party",
      "he": "הלך למסיבה של לואיס"
     },
     {
      "en": "He watched a series at home",
      "he": "ראה סדרה בבית"
     },
     {
      "en": "He went to the cinema",
      "he": "הלך לקולנוע"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Who saw Tomer at the party?",
     "he": "מי ראה את תומר במסיבה?"
    },
    "options": [
     {
      "en": "Luis",
      "he": "לואיס"
     },
     {
      "en": "Marta",
      "he": "מרתה"
     },
     {
      "en": "Ana",
      "he": "אנה"
     }
    ],
    "answer": 2,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why doesn't Marta believe Tomer was there for only a moment?",
     "he": "למה מרתה לא מאמינה שתומר היה שם רק לרגע?"
    },
    "options": [
     {
      "en": "Ana saw him there at three",
      "he": "אנה ראתה אותו שם בשלוש"
     },
     {
      "en": "Luis sent her a message",
      "he": "לואיס שלח לה הודעה"
     },
     {
      "en": "She saw him there herself",
      "he": "היא עצמה ראתה אותו שם"
     }
    ],
    "answer": 0,
    "lines": [
     8
    ]
   }
  ]
 },
 "es29": {
  "title": {
   "en": "A shirt for Saturday",
   "he": "חולצה ליום שבת"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Necesito una camisa para el sábado.",
    "en": "I need a shirt for Saturday.",
    "he": "אני צריך חולצה ליום שבת.",
    "hf": "אני צריכה חולצה ליום שבת.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Te gusta esta? Es muy bonita.",
    "en": "Do you like this one? It's really nice.",
    "he": "אתה אוהב את זאת? היא מאוד יפה."
   },
   {
    "who": "Tomer",
    "t": "¿Esa? No mucho. Me gusta más esta.",
    "en": "That one? Not much. I like this one better.",
    "he": "ההיא? לא ממש. אני מעדיף את זאת."
   },
   {
    "who": "Ana",
    "t": "¿Esa? Vale. ¿Cuánto cuesta?",
    "en": "That one? OK. How much is it?",
    "he": "ההיא? בסדר. כמה היא עולה?"
   },
   {
    "who": "Tomer",
    "t": "Ochenta euros. Es un poco cara.",
    "en": "Eighty euros. It's a bit expensive.",
    "he": "שמונים אירו. היא קצת יקרה.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Un poco? Esas de allí son más baratas.",
    "en": "A bit? Those over there are cheaper.",
    "he": "קצת? אלה שם זולות יותר."
   },
   {
    "who": "Tomer",
    "t": "Sí, pero esas no me gustan nada.",
    "en": "Yes, but I don't like those at all.",
    "he": "כן, אבל אלה בכלל לא מוצאות חן בעיניי.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Es tu cumpleaños el sábado, ¿no? Te invito.",
    "en": "It's your birthday on Saturday, isn't it? My treat.",
    "he": "יש לך יום הולדת בשבת, לא? אני מזמינה."
   },
   {
    "who": "Tomer",
    "t": "¿En serio? ¡Gracias! ¿Y estos zapatos también?",
    "en": "Really? Thanks! And these shoes too?",
    "he": "ברצינות? תודה! וגם הנעליים האלה?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "No, no. La camisa, y nada más.",
    "en": "No, no. The shirt, and that's it.",
    "he": "לא, לא. החולצה, וזהו."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer think of the first shirt Ana shows him?",
     "he": "מה תומר חושב על החולצה הראשונה שאנה מראה לו?"
    },
    "options": [
     {
      "en": "He loves it",
      "he": "הוא מאוד אוהב אותה"
     },
     {
      "en": "It's too expensive",
      "he": "היא יקרה מדי"
     },
     {
      "en": "He doesn't like it much",
      "he": "היא לא כל כך מוצאת חן בעיניו"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "How much does the shirt Tomer likes cost?",
     "he": "כמה עולה החולצה שתומר אוהב?"
    },
    "options": [
     {
      "en": "Eighteen euros",
      "he": "שמונה־עשר אירו"
     },
     {
      "en": "Eighty euros",
      "he": "שמונים אירו"
     },
     {
      "en": "Ninety euros",
      "he": "תשעים אירו"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why does Ana offer to pay for the shirt?",
     "he": "למה אנה מציעה לשלם על החולצה?"
    },
    "options": [
     {
      "en": "It's Tomer's birthday on Saturday",
      "he": "לתומר יש יום הולדת בשבת"
     },
     {
      "en": "Tomer has no money",
      "he": "אין לתומר כסף"
     },
     {
      "en": "She owes Tomer a favour",
      "he": "היא חייבת לתומר טובה"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "es30": {
  "title": {
   "en": "A question about Ana",
   "he": "שאלה על אנה"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "¿Conoces a Ana, una amiga de Luis?",
    "en": "Do you know Ana, a friend of Luis's?",
    "he": "אתה מכיר את אנה, חברה של לואיס?"
   },
   {
    "who": "Tomer",
    "t": "Sí, la conozco del trabajo. ¿Por qué?",
    "en": "Yes, I know her from work. Why?",
    "he": "כן, אני מכיר אותה מהעבודה. למה?",
    "hf": "כן, אני מכירה אותה מהעבודה. למה?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Mi hermano la vio el sábado en la fiesta.",
    "en": "My brother saw her at the party on Saturday.",
    "he": "אח שלי ראה אותה בשבת במסיבה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y quiere verla otra vez?",
    "en": "And he wants to see her again?",
    "he": "והוא רוצה לראות אותה שוב?"
   },
   {
    "who": "Marta",
    "t": "Sí. ¿Sabes si tiene novio?",
    "en": "Yes. Do you know if she has a boyfriend?",
    "he": "כן. אתה יודע אם יש לה חבר?"
   },
   {
    "who": "Tomer",
    "t": "Pues sí, tiene novio.",
    "en": "Well, yes, she has a boyfriend.",
    "he": "האמת שכן, יש לה חבר."
   },
   {
    "who": "Marta",
    "t": "¡Qué pena! ¿Y tú lo conoces?",
    "en": "What a pity! And do you know him?",
    "he": "כמה חבל! ואתה מכיר אותו?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Sí, lo conozco muy bien.",
    "en": "Yes, I know him very well.",
    "he": "כן, אני מכיר אותו טוב מאוד.",
    "hf": "כן, אני מכירה אותו טוב מאוד.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Y quién es? ¿Lo conozco yo?",
    "en": "And who is he? Do I know him?",
    "he": "ומי הוא? אני מכירה אותו?"
   },
   {
    "who": "Tomer",
    "t": "Sí, muy bien. Soy yo.",
    "en": "Yes, very well. It's me.",
    "he": "כן, טוב מאוד. זה אני."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where does Tomer know Ana from?",
     "he": "מאיפה תומר מכיר את אנה?"
    },
    "options": [
     {
      "en": "From the party on Saturday",
      "he": "מהמסיבה בשבת"
     },
     {
      "en": "From work",
      "he": "מהעבודה"
     },
     {
      "en": "From Luis's family",
      "he": "מהמשפחה של לואיס"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why is Marta asking about Ana?",
     "he": "למה מרתה שואלת על אנה?"
    },
    "options": [
     {
      "en": "Her brother saw Ana and wants to see her again",
      "he": "אח שלה ראה את אנה ורוצה לראות אותה שוב"
     },
     {
      "en": "She needs Ana's help at work",
      "he": "היא צריכה את העזרה של אנה בעבודה"
     },
     {
      "en": "She wants to invite Ana to a party",
      "he": "היא רוצה להזמין את אנה למסיבה"
     }
    ],
    "answer": 0,
    "lines": [
     2,
     3,
     4
    ]
   },
   {
    "q": {
     "en": "Who is Ana's boyfriend?",
     "he": "מי החבר של אנה?"
    },
    "options": [
     {
      "en": "Marta's brother",
      "he": "האח של מרתה"
     },
     {
      "en": "Luis",
      "he": "לואיס"
     },
     {
      "en": "Tomer",
      "he": "תומר"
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
 "es33": {
  "title": {
   "en": "Without me?",
   "he": "בלעדיי?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Esta noche vemos la serie, ¿no?",
    "en": "We're watching the series tonight, right?",
    "he": "הערב אנחנו רואים את הסדרה, לא?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Claro. ¿No la has visto sin mí?",
    "en": "Of course. You haven't watched it without me?",
    "he": "ברור. לא ראית אותה בלעדיי?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¡No, claro que no! ¿Y tú?",
    "en": "No, of course not! And you?",
    "he": "לא, ברור שלא! ואתה?"
   },
   {
    "who": "Luis",
    "t": "Yo tampoco. Esta semana he trabajado mucho.",
    "en": "Me neither. I've worked a lot this week.",
    "he": "גם אני לא. השבוע עבדתי הרבה.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Entonces la vemos juntos a las diez.",
    "en": "Then we'll watch it together at ten.",
    "he": "אז נראה אותה ביחד בעשר."
   },
   {
    "who": "Luis",
    "t": "Vale. ¡Qué pena lo del padre!",
    "en": "OK. What a shame about the father!",
    "he": "בסדר. חבל מה שקרה לאבא!"
   },
   {
    "who": "Marta",
    "t": "¿Qué? ¿Qué ha pasado con el padre?",
    "en": "What? What's happened to the father?",
    "he": "מה? מה קרה לאבא?"
   },
   {
    "who": "Luis",
    "t": "Nada, nada. Yo no he dicho nada.",
    "en": "Nothing, nothing. I haven't said anything.",
    "he": "כלום, כלום. לא אמרתי כלום."
   },
   {
    "who": "Marta",
    "t": "¡La has visto! ¿Cuándo?",
    "en": "You've watched it! When?",
    "he": "ראית אותה! מתי?"
   },
   {
    "who": "Luis",
    "t": "Bueno… esta mañana, en el tren.",
    "en": "Well… this morning, on the train.",
    "he": "טוב… הבוקר, ברכבת."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "When are they going to watch the series together?",
     "he": "מתי הם מתכננים לראות את הסדרה ביחד?"
    },
    "options": [
     {
      "en": "This morning, on the train",
      "he": "הבוקר, ברכבת"
     },
     {
      "en": "On Saturday at ten",
      "he": "בשבת בעשר"
     },
     {
      "en": "Tonight at ten",
      "he": "הערב בעשר"
     }
    ],
    "answer": 2,
    "lines": [
     0,
     4
    ]
   },
   {
    "q": {
     "en": "What reason does Luis give for not having watched it?",
     "he": "איזו סיבה לואיס נותן לכך שהוא לא ראה אותה?"
    },
    "options": [
     {
      "en": "He doesn't like the series",
      "he": "הוא לא אוהב את הסדרה"
     },
     {
      "en": "He's worked a lot this week",
      "he": "הוא עבד הרבה השבוע"
     },
     {
      "en": "He hasn't slept well this week",
      "he": "הוא לא ישן טוב השבוע"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "How does Marta realise that Luis has already watched it?",
     "he": "איך מרתה מבינה שלואיס כבר ראה אותה?"
    },
    "options": [
     {
      "en": "He lets slip something about the father in the series",
      "he": "הוא פולט משהו על האבא בסדרה"
     },
     {
      "en": "He says the series is very good",
      "he": "הוא אומר שהסדרה מאוד טובה"
     },
     {
      "en": "She saw him watching it on the train",
      "he": "היא ראתה אותו צופה בה ברכבת"
     }
    ],
    "answer": 0,
    "lines": [
     5,
     6,
     8
    ]
   }
  ]
 },
 "es31": {
  "title": {
   "en": "A present for Mum",
   "he": "מתנה לאמא"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "El sábado es el cumpleaños de mi madre.",
    "en": "It's my mother's birthday on Saturday.",
    "he": "בשבת יום ההולדת של אמא שלי."
   },
   {
    "who": "Marta",
    "t": "¿Y qué le vas a dar?",
    "en": "And what are you going to give her?",
    "he": "ומה אתה הולך לתת לה?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "No sé. Siempre me dice que no quiere nada.",
    "en": "I don't know. She always tells me she doesn't want anything.",
    "he": "לא יודע. היא תמיד אומרת לי שהיא לא רוצה כלום.",
    "hf": "לא יודעת. היא תמיד אומרת לי שהיא לא רוצה כלום.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Mi madre también. Y luego no le gusta nada.",
    "en": "So does my mother. And then she doesn't like anything.",
    "he": "גם אמא שלי. ואז שום דבר לא מוצא חן בעיניה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Pero esta vez me ha dicho una cosa.",
    "en": "But this time she's told me something.",
    "he": "אבל הפעם היא אמרה לי משהו."
   },
   {
    "who": "Marta",
    "t": "¿Sí? ¿Y qué te ha dicho?",
    "en": "Really? And what has she told you?",
    "he": "באמת? ומה היא אמרה לך?"
   },
   {
    "who": "Luis",
    "t": "Que me quiere ver con novia.",
    "en": "That she wants to see me with a girlfriend.",
    "he": "שהיא רוצה לראות אותי עם חברה."
   },
   {
    "who": "Marta",
    "t": "Pero tú no tienes novia, ¿no?",
    "en": "But you don't have a girlfriend, do you?",
    "he": "אבל אין לך חברה, נכון?"
   },
   {
    "who": "Luis",
    "t": "Todavía no. ¿Qué haces el sábado?",
    "en": "Not yet. What are you doing on Saturday?",
    "he": "עוד לא. מה את עושה בשבת?"
   },
   {
    "who": "Marta",
    "t": "Nada… ¿A qué hora es la fiesta?",
    "en": "Nothing… What time is the party?",
    "he": "כלום… באיזו שעה המסיבה?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Whose birthday is it on Saturday?",
     "he": "של מי יום ההולדת בשבת?"
    },
    "options": [
     {
      "en": "Marta's mother's",
      "he": "של אמא של מרתה"
     },
     {
      "en": "Luis's mother's",
      "he": "של אמא של לואיס"
     },
     {
      "en": "Luis's",
      "he": "של לואיס"
     }
    ],
    "answer": 1,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "What has Luis's mother told him this time?",
     "he": "מה אמא של לואיס אמרה לו הפעם?"
    },
    "options": [
     {
      "en": "That she doesn't want anything",
      "he": "שהיא לא רוצה כלום"
     },
     {
      "en": "That she wants to go out for a meal",
      "he": "שהיא רוצה לצאת לאכול"
     },
     {
      "en": "That she wants to see him with a girlfriend",
      "he": "שהיא רוצה לראות אותו עם חברה"
     }
    ],
    "answer": 2,
    "lines": [
     4,
     6
    ]
   },
   {
    "q": {
     "en": "What does Marta answer when Luis asks about her Saturday?",
     "he": "מה מרתה עונה כשלואיס שואל מה היא עושה בשבת?"
    },
    "options": [
     {
      "en": "She's free, and asks what time the party is",
      "he": "היא פנויה, ושואלת באיזו שעה המסיבה"
     },
     {
      "en": "She has to work",
      "he": "היא צריכה לעבוד"
     },
     {
      "en": "She's going to her mother's",
      "he": "היא הולכת לאמא שלה"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     9
    ]
   }
  ]
 },
 "es35": {
  "title": {
   "en": "Which station?",
   "he": "איזו תחנה?"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Oye, ya estoy en la estación. ¿Dónde estás?",
    "en": "Hey, I'm at the station now. Where are you?",
    "he": "תגידי, אני כבר בתחנה. איפה את?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Aquí, en la estación. Te estoy esperando.",
    "en": "Here, at the station. I'm waiting for you.",
    "he": "כאן, בתחנה. אני מחכה לך."
   },
   {
    "who": "Luis",
    "t": "Pues no te veo. Espera, ¿en qué estación?",
    "en": "Well, I can't see you. Wait, which station?",
    "he": "אבל אני לא רואה אותך. רגע, באיזו תחנה?"
   },
   {
    "who": "Ana",
    "t": "En la de metro, claro. ¿Y tú?",
    "en": "The metro station, of course. And you?",
    "he": "בתחנת המטרו, ברור. ואתה?"
   },
   {
    "who": "Luis",
    "t": "En la de tren. ¿Está lejos?",
    "en": "The train station. Is it far?",
    "he": "בתחנת הרכבת. זה רחוק?"
   },
   {
    "who": "Ana",
    "t": "No, está cerca. Mira, es muy fácil.",
    "en": "No, it's close. Look, it's really easy.",
    "he": "לא, זה קרוב. תראה, זה ממש קל.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Vale, dime. ¿Por dónde voy?",
    "en": "OK, tell me. Which way do I go?",
    "he": "בסדר, תגידי. לאיזה כיוון ללכת?"
   },
   {
    "who": "Ana",
    "t": "Sigue todo recto y después a la izquierda.",
    "en": "Keep going straight and then turn left.",
    "he": "תמשיך ישר ואחר כך שמאלה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Espera, espera… ¿Y por qué no vienes tú?",
    "en": "Wait, wait… Why don't you come here instead?",
    "he": "רגע, רגע… ולמה שלא תבואי את?"
   },
   {
    "who": "Ana",
    "t": "Vale, vale. Espera ahí, ahora voy.",
    "en": "OK, OK. Wait there, I'm coming.",
    "he": "טוב, טוב. חכה שם, אני באה.",
    "hm": "טוב, טוב. חכה שם, אני בא.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Luis see Ana?",
     "he": "למה לואיס לא רואה את אנה?"
    },
    "options": [
     {
      "en": "She hasn't arrived yet",
      "he": "היא עוד לא הגיעה"
     },
     {
      "en": "He's on the wrong train",
      "he": "הוא ברכבת הלא נכונה"
     },
     {
      "en": "They're at two different stations",
      "he": "הם בשתי תחנות שונות"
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
     "en": "Which way does Ana tell Luis to go?",
     "he": "לאן אנה אומרת ללואיס ללכת?"
    },
    "options": [
     {
      "en": "Straight on, then left",
      "he": "ישר, ואחר כך שמאלה"
     },
     {
      "en": "Straight on, then right",
      "he": "ישר, ואחר כך ימינה"
     },
     {
      "en": "Take the metro",
      "he": "לנסוע במטרו"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "How does it end?",
     "he": "איך זה נגמר?"
    },
    "options": [
     {
      "en": "Luis takes a taxi",
      "he": "לואיס לוקח מונית"
     },
     {
      "en": "Ana goes to Luis",
      "he": "אנה הולכת אל לואיס"
     },
     {
      "en": "Luis walks to the metro station",
      "he": "לואיס הולך ברגל לתחנת המטרו"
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
 "es32": {
  "title": {
   "en": "A good excuse",
   "he": "תירוץ טוב"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "¿Qué tal estuvo la fiesta de Marta?",
    "en": "How was Marta's party?",
    "he": "איך הייתה המסיבה של מרתה?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Estuvo muy bien. Vino mucha gente.",
    "en": "It was really good. Lots of people came.",
    "he": "היה ממש טוב. באו הרבה אנשים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Yo no pude ir. Tuve que trabajar.",
    "en": "I couldn't go. I had to work.",
    "he": "אני לא יכולתי לבוא. הייתי צריך לעבוד.",
    "hf": "אני לא יכולתי לבוא. הייתי צריכה לעבוד.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Lo sé. Y Luis tampoco vino.",
    "en": "I know. And Luis didn't come either.",
    "he": "אני יודעת. וגם לואיס לא בא."
   },
   {
    "who": "Tomer",
    "t": "¿No? ¿Y qué le dijo a Marta?",
    "en": "No? And what did he tell Marta?",
    "he": "לא? ומה הוא אמר למרתה?"
   },
   {
    "who": "Ana",
    "t": "Le dijo que tuvo que trabajar.",
    "en": "He told her he had to work.",
    "he": "הוא אמר לה שהוא היה צריך לעבוד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Trabajar? ¡Pero yo lo vi en el cine!",
    "en": "Work? But I saw him at the cinema!",
    "he": "לעבוד? אבל אני ראיתי אותו בקולנוע!"
   },
   {
    "who": "Ana",
    "t": "¿En el cine? ¿Tú también fuiste?",
    "en": "At the cinema? You went too?",
    "he": "בקולנוע? גם אתה הלכת?"
   },
   {
    "who": "Tomer",
    "t": "Bueno… sí. Vimos una película muy buena.",
    "en": "Well… yes. We saw a really good film.",
    "he": "טוב… כן. ראינו סרט ממש טוב."
   },
   {
    "who": "Ana",
    "t": "No le he dicho nada a Marta… todavía.",
    "en": "I haven't told Marta anything… yet.",
    "he": "לא אמרתי למרתה כלום… עדיין."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How was Marta's party?",
     "he": "איך הייתה המסיבה של מרתה?"
    },
    "options": [
     {
      "en": "It didn't happen",
      "he": "היא לא התקיימה"
     },
     {
      "en": "Quiet: hardly anyone came",
      "he": "שקטה: כמעט אף אחד לא בא"
     },
     {
      "en": "Very good: lots of people came",
      "he": "טובה מאוד: באו הרבה אנשים"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What did Luis tell Marta?",
     "he": "מה לואיס אמר למרתה?"
    },
    "options": [
     {
      "en": "That he had to work",
      "he": "שהוא היה צריך לעבוד"
     },
     {
      "en": "That he was going to the cinema",
      "he": "שהוא הולך לקולנוע"
     },
     {
      "en": "That he couldn't sleep",
      "he": "שהוא לא הצליח לישון"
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
     "en": "Who went to the cinema?",
     "he": "מי הלך לקולנוע?"
    },
    "options": [
     {
      "en": "Only Luis",
      "he": "רק לואיס"
     },
     {
      "en": "Luis and Tomer",
      "he": "לואיס ותומר"
     },
     {
      "en": "Ana and Tomer",
      "he": "אנה ותומר"
     }
    ],
    "answer": 1,
    "lines": [
     6,
     7,
     8
    ]
   }
  ]
 },
 "es34": {
  "title": {
   "en": "A sick day?",
   "he": "יום מחלה?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Son las ocho. ¿No vas al trabajo?",
    "en": "It's eight o'clock. Aren't you going to work?",
    "he": "השעה שמונה. אתה לא הולך לעבודה?"
   },
   {
    "who": "Luis",
    "t": "Hoy no puedo ir. Me siento muy mal.",
    "en": "I can't go today. I feel really unwell.",
    "he": "היום אני לא יכול ללכת. אני מרגיש ממש לא טוב.",
    "hf": "היום אני לא יכולה ללכת. אני מרגישה ממש לא טוב.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Qué te pasa? ¿Te duele la cabeza?",
    "en": "What's wrong? Does your head hurt?",
    "he": "מה יש לך? כואב לך הראש?"
   },
   {
    "who": "Luis",
    "t": "Sí, y creo que tengo fiebre.",
    "en": "Yes, and I think I have a fever.",
    "he": "כן, ואני חושב שיש לי חום.",
    "hf": "כן, ואני חושבת שיש לי חום.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Fiebre? A ver… No, no tienes fiebre.",
    "en": "A fever? Let's see… No, you don't have a fever.",
    "he": "חום? בוא נראה… לא, אין לך חום."
   },
   {
    "who": "Luis",
    "t": "Pero me duelen mucho los pies, de verdad.",
    "en": "But my feet really hurt, honestly.",
    "he": "אבל הרגליים ממש כואבות לי, באמת.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Los pies? ¿Qué hiciste anoche?",
    "en": "Your feet? What did you do last night?",
    "he": "הרגליים? מה עשית אתמול בלילה?"
   },
   {
    "who": "Luis",
    "t": "Salí a bailar con Tomer hasta las cuatro.",
    "en": "I went out dancing with Tomer until four.",
    "he": "יצאתי לרקוד עם תומר עד ארבע."
   },
   {
    "who": "Marta",
    "t": "No estás enfermo, estás cansado. ¡A trabajar!",
    "en": "You're not ill, you're tired. Off to work!",
    "he": "אתה לא חולה, אתה עייף. קדימה, לעבודה!"
   },
   {
    "who": "Luis",
    "t": "Vale. Y esta noche vamos a bailar otra vez.",
    "en": "OK. And tonight we're going dancing again.",
    "he": "בסדר. והערב אנחנו הולכים לרקוד שוב."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Marta find when she checks Luis's fever?",
     "he": "מה מרתה מגלה כשהיא בודקת אם ללואיס יש חום?"
    },
    "options": [
     {
      "en": "He has a high fever",
      "he": "יש לו חום גבוה"
     },
     {
      "en": "He doesn't have a fever",
      "he": "אין לו חום"
     },
     {
      "en": "He has a slight fever",
      "he": "יש לו קצת חום"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why do Luis's feet hurt?",
     "he": "למה כואבות ללואיס הרגליים?"
    },
    "options": [
     {
      "en": "He walked to work and back yesterday",
      "he": "הוא הלך ברגל לעבודה ובחזרה אתמול"
     },
     {
      "en": "He was at the beach with Tomer all day",
      "he": "הוא היה בים עם תומר כל היום"
     },
     {
      "en": "He went out dancing with Tomer until four",
      "he": "הוא יצא לרקוד עם תומר עד ארבע"
     }
    ],
    "answer": 2,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "What does Luis plan to do tonight?",
     "he": "מה לואיס מתכנן לעשות הערב?"
    },
    "options": [
     {
      "en": "Go dancing again",
      "he": "ללכת לרקוד שוב"
     },
     {
      "en": "Rest at home",
      "he": "לנוח בבית"
     },
     {
      "en": "Go to the doctor",
      "he": "ללכת לרופא"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   }
  ]
 },
 "es36": {
  "title": {
   "en": "The little dog",
   "he": "הכלב הקטן"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "¿Y dónde vivías antes de venir aquí?",
    "en": "And where did you live before you came here?",
    "he": "ואיפה גרת לפני שבאת לכאן?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "En Valencia. ¿Y tú?",
    "en": "In Valencia. And you?",
    "he": "בוולנסיה. ואתה?"
   },
   {
    "who": "Tomer",
    "t": "¿En serio? Yo también iba allí de pequeño.",
    "en": "Really? I used to go there too as a kid.",
    "he": "ברצינות? גם אני הייתי נוסע לשם כשהייתי קטן.",
    "hf": "ברצינות? גם אני הייתי נוסעת לשם כשהייתי קטנה.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "De pequeña iba a la playa con mi perro.",
    "en": "As a kid, I used to go to the beach with my dog.",
    "he": "כשהייתי קטנה, הייתי הולכת לים עם הכלב שלי.",
    "hm": "כשהייתי קטן, הייתי הולך לים עם הכלב שלי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Era un perro muy pequeño?",
    "en": "Was it a very small dog?",
    "he": "זה היה כלב קטן מאוד?"
   },
   {
    "who": "Ana",
    "t": "Sí. ¿Cómo lo sabes?",
    "en": "Yes. How do you know?",
    "he": "כן. איך אתה יודע?"
   },
   {
    "who": "Tomer",
    "t": "Porque yo tenía mucho miedo de ese perro.",
    "en": "Because I was really scared of that dog.",
    "he": "כי פחדתי מאוד מהכלב הזה.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Miedo? ¡Pero era muy pequeño!",
    "en": "Scared? But it was tiny!",
    "he": "פחדת? אבל הוא היה קטן מאוד!"
   },
   {
    "who": "Tomer",
    "t": "Sí, pero yo también era muy pequeño.",
    "en": "Yes, but I was very small too.",
    "he": "כן, אבל גם אני הייתי קטן מאוד."
   },
   {
    "who": "Ana",
    "t": "Pues ahora tengo un perro muy grande.",
    "en": "Well, now I have a very big dog.",
    "he": "טוב, עכשיו יש לי כלב גדול מאוד."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Ana use to do as a child?",
     "he": "מה אנה הייתה עושה כשהייתה קטנה?"
    },
    "options": [
     {
      "en": "She went to the beach with her dog",
      "he": "היא הלכה לים עם הכלב שלה"
     },
     {
      "en": "She went to the beach with her parents",
      "he": "היא הלכה לים עם ההורים שלה"
     },
     {
      "en": "She played with Tomer's dog",
      "he": "היא שיחקה עם הכלב של תומר"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "How does Tomer explain why he was scared of such a small dog?",
     "he": "איך תומר מסביר למה הוא פחד מכלב כל כך קטן?"
    },
    "options": [
     {
      "en": "The dog was big back then",
      "he": "הכלב היה אז גדול"
     },
     {
      "en": "He was very small too",
      "he": "גם הוא היה קטן מאוד"
     },
     {
      "en": "The dog always ate his food",
      "he": "הכלב תמיד אכל לו את האוכל"
     }
    ],
    "answer": 1,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "What dog does Ana have now?",
     "he": "איזה כלב יש לאנה עכשיו?"
    },
    "options": [
     {
      "en": "She has no dog now",
      "he": "אין לה כלב עכשיו"
     },
     {
      "en": "The same little dog",
      "he": "אותו כלב קטן"
     },
     {
      "en": "A very big dog",
      "he": "כלב גדול מאוד"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es37": {
  "title": {
   "en": "Where is winter better?",
   "he": "איפה החורף טוב יותר?"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "¿Cuándo es mejor ir a Israel?",
    "en": "When is it best to go to Israel?",
    "he": "מתי עדיף לנסוע לישראל?"
   },
   {
    "who": "Ana",
    "t": "En verano no: allí hace más calor que aquí.",
    "en": "Not in summer: it's hotter there than here.",
    "he": "לא בקיץ: שם חם יותר מאשר כאן.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Y en invierno? ¿Llueve mucho?",
    "en": "And in winter? Does it rain a lot?",
    "he": "ובחורף? יורד הרבה גשם?"
   },
   {
    "who": "Ana",
    "t": "Un poco, pero llueve menos que aquí.",
    "en": "A little, but it rains less than here.",
    "he": "קצת, אבל יורד פחות גשם מאשר כאן.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Y el billete es tan caro como en verano?",
    "en": "And is the ticket as expensive as in summer?",
    "he": "והכרטיס יקר כמו בקיץ?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "No, en invierno es mucho más barato.",
    "en": "No, in winter it's much cheaper.",
    "he": "לא, בחורף הוא הרבה יותר זול."
   },
   {
    "who": "Luis",
    "t": "Entonces voy en enero. ¿Vienes tú también?",
    "en": "Then I'll go in January. Are you coming too?",
    "he": "אז אני נוסע בינואר. גם את באה?"
   },
   {
    "who": "Ana",
    "t": "¿Yo? No. Me gusta más el invierno de aquí.",
    "en": "Me? No. I like the winter here better.",
    "he": "אני? לא. אני אוהבת יותר את החורף כאן."
   },
   {
    "who": "Luis",
    "t": "¿En serio? Aquí hace más frío y llueve más.",
    "en": "Really? It's colder here and it rains more.",
    "he": "ברצינות? כאן יותר קר ויורד יותר גשם.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Sí, pero aquí nieva. En Tel Aviv, nunca.",
    "en": "Yes, but here it snows. In Tel Aviv, never.",
    "he": "כן, אבל כאן יורד שלג. בתל אביב אף פעם לא."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Ana say about the rain in Israel in winter?",
     "he": "מה אנה אומרת על הגשם בישראל בחורף?"
    },
    "options": [
     {
      "en": "It rains a little, but less than here",
      "he": "יורד קצת גשם, אבל פחות מאשר כאן"
     },
     {
      "en": "It never rains there",
      "he": "שם אף פעם לא יורד גשם"
     },
     {
      "en": "It rains more there than here",
      "he": "שם יורד יותר גשם מאשר כאן"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "When does Luis decide to go?",
     "he": "מתי לואיס מחליט לנסוע?"
    },
    "options": [
     {
      "en": "In the summer",
      "he": "בקיץ"
     },
     {
      "en": "In the spring",
      "he": "באביב"
     },
     {
      "en": "In January",
      "he": "בינואר"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why doesn't Ana want to go with Luis?",
     "he": "למה אנה לא רוצה לנסוע עם לואיס?"
    },
    "options": [
     {
      "en": "She has to work in January",
      "he": "היא צריכה לעבוד בינואר"
     },
     {
      "en": "She likes the winter here better",
      "he": "היא אוהבת יותר את החורף כאן"
     },
     {
      "en": "She doesn't like the rain in Israel",
      "he": "היא לא אוהבת את הגשם בישראל"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     9
    ]
   }
  ]
 },
 "es38": {
  "title": {
   "en": "Where was the phone?",
   "he": "איפה היה הטלפון?"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "Te llamé tres veces anoche. ¿Qué pasó?",
    "en": "I called you three times last night. What happened?",
    "he": "התקשרתי אליך שלוש פעמים אתמול בלילה. מה קרה?"
   },
   {
    "who": "Tomer",
    "t": "Cuando llegué a casa, no tenía el móvil.",
    "en": "When I got home, I didn't have my phone.",
    "he": "כשהגעתי הביתה, הטלפון לא היה אצלי.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Y dónde estaba? ¿En el metro?",
    "en": "So where was it? On the metro?",
    "he": "אז איפה הוא היה? במטרו?"
   },
   {
    "who": "Tomer",
    "t": "Creo que no. Antes estuve en casa de Luis.",
    "en": "I don't think so. Before that I was at Luis's.",
    "he": "לא נראה לי. לפני זה הייתי אצל לואיס."
   },
   {
    "who": "Ana",
    "t": "¿Y qué hiciste?",
    "en": "And what did you do?",
    "he": "ומה עשית?"
   },
   {
    "who": "Tomer",
    "t": "Eran las doce y ya no había metro.",
    "en": "It was twelve o'clock and there was no metro any more.",
    "he": "השעה הייתה שתים עשרה וכבר לא היה מטרו.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Y entonces?",
    "en": "And then?",
    "he": "ואז?"
   },
   {
    "who": "Tomer",
    "t": "Así que fui a su casa en taxi.",
    "en": "So I went to his place by taxi.",
    "he": "אז נסעתי אליו במונית.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Y el móvil estaba allí?",
    "en": "And was the phone there?",
    "he": "והטלפון היה שם?"
   },
   {
    "who": "Tomer",
    "t": "No. Al final estaba en casa, en el baño.",
    "en": "No. In the end it was at home, in the bathroom.",
    "he": "לא. בסוף הוא היה בבית, בשירותים."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "When did Tomer notice that he didn't have his phone?",
     "he": "מתי תומר שם לב שהטלפון לא אצלו?"
    },
    "options": [
     {
      "en": "On the metro",
      "he": "במטרו"
     },
     {
      "en": "When he was at Luis's place",
      "he": "כשהוא היה אצל לואיס"
     },
     {
      "en": "When he got home",
      "he": "כשהוא הגיע הביתה"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why did Tomer go to Luis's place by taxi?",
     "he": "למה תומר נסע אל לואיס במונית?"
    },
    "options": [
     {
      "en": "There was no metro any more",
      "he": "כבר לא היה מטרו"
     },
     {
      "en": "It was raining hard",
      "he": "ירד גשם חזק"
     },
     {
      "en": "He was very tired",
      "he": "הוא היה עייף מאוד"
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
     "en": "Where was the phone in the end?",
     "he": "איפה היה הטלפון בסוף?"
    },
    "options": [
     {
      "en": "At Luis's place",
      "he": "אצל לואיס"
     },
     {
      "en": "At Tomer's home",
      "he": "בבית של תומר"
     },
     {
      "en": "In the taxi",
      "he": "במונית"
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
 "es40": {
  "title": {
   "en": "Whatever you like",
   "he": "מה שתרצה"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "¿Qué te apetece hacer esta noche?",
    "en": "What do you fancy doing tonight?",
    "he": "מה בא לך לעשות הערב?",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Me da igual. Lo que tú quieras.",
    "en": "I don't mind. Whatever you like.",
    "he": "לא משנה לי. מה שתרצה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Vamos al cine? Hay una película española.",
    "en": "Shall we go to the cinema? There's a Spanish film on.",
    "he": "נלך לקולנוע? יש סרט ספרדי."
   },
   {
    "who": "Marta",
    "t": "¿Al cine? Hoy no me apetece.",
    "en": "The cinema? I don't feel like it today.",
    "he": "לקולנוע? היום לא בא לי."
   },
   {
    "who": "Tomer",
    "t": "Vale. ¿Y si comemos pescado en la playa?",
    "en": "OK. What if we have fish at the beach?",
    "he": "בסדר. ואולי נאכל דג על חוף הים?"
   },
   {
    "who": "Marta",
    "t": "¿Pescado? No, gracias. Ayer comí pescado.",
    "en": "Fish? No, thanks. I had fish yesterday.",
    "he": "דג? לא, תודה. אתמול אכלתי דג."
   },
   {
    "who": "Tomer",
    "t": "Entonces, ¿qué quieres hacer tú?",
    "en": "So what do you want to do?",
    "he": "אז מה את רוצה לעשות?"
   },
   {
    "who": "Marta",
    "t": "No sé… ¿Por qué no vamos al cine?",
    "en": "I don't know… Why don't we go to the cinema?",
    "he": "לא יודעת… למה שלא נלך לקולנוע?",
    "hm": "לא יודע… למה שלא נלך לקולנוע?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Al cine? ¡Pero eso he dicho yo!",
    "en": "The cinema? But that's what I said!",
    "he": "לקולנוע? אבל זה בדיוק מה שאני אמרתי!"
   },
   {
    "who": "Marta",
    "t": "¿Sí? Bueno, como quieras.",
    "en": "Did you? Well, as you like.",
    "he": "באמת? טוב, איך שתרצה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Marta answer when Tomer asks what she fancies doing?",
     "he": "מה מרתה עונה כשתומר שואל מה בא לה לעשות?"
    },
    "options": [
     {
      "en": "She wants to go dancing",
      "he": "היא רוצה ללכת לרקוד"
     },
     {
      "en": "She wants to stay at home",
      "he": "היא רוצה להישאר בבית"
     },
     {
      "en": "She doesn't mind: he can choose",
      "he": "לא משנה לה: שהוא יבחר"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why doesn't Marta want fish?",
     "he": "למה מרתה לא רוצה דג?"
    },
    "options": [
     {
      "en": "She had fish yesterday",
      "he": "היא אכלה דג אתמול"
     },
     {
      "en": "She doesn't eat fish",
      "he": "היא לא אוכלת דג"
     },
     {
      "en": "It's too cold for the beach",
      "he": "קר מדי בשביל חוף הים"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What is funny about Marta's idea at the end?",
     "he": "מה מצחיק ברעיון של מרתה בסוף?"
    },
    "options": [
     {
      "en": "She has already seen the film",
      "he": "היא כבר ראתה את הסרט"
     },
     {
      "en": "It is what Tomer suggested first",
      "he": "זה מה שתומר הציע בהתחלה"
     },
     {
      "en": "The cinema is closed tonight",
      "he": "הקולנוע סגור הערב"
     }
    ],
    "answer": 1,
    "lines": [
     2,
     7,
     8
    ]
   }
  ]
 },
 "es61": {
  "title": {
   "en": "A caña at ten in the morning",
   "he": "בירה בעשר בבוקר"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Hola, buenos días. ¿Qué te pongo?",
    "en": "Hi, good morning. What can I get you?",
    "he": "שלום, בוקר טוב. מה להביא לך?"
   },
   {
    "who": "Tomer",
    "t": "¿Me pones un café con leche, por favor?",
    "en": "Can I have a coffee with milk, please?",
    "he": "אפשר קפה עם חלב, בבקשה?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Para tomar aquí o para llevar?",
    "en": "For here or to take away?",
    "he": "לשבת כאן או לקחת?"
   },
   {
    "who": "Tomer",
    "t": "Para tomar aquí. Y una tapa de tortilla.",
    "en": "For here. And a small plate of tortilla.",
    "he": "לשבת כאן. ומנה קטנה של טורטייה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Muy bien. ¿Y para ti, Ana?",
    "en": "Very good. And for you, Ana?",
    "he": "מצוין. ובשבילך, אנה?"
   },
   {
    "who": "Ana",
    "t": "Para mí, una caña.",
    "en": "A small beer for me.",
    "he": "בשבילי, בירה מהחבית."
   },
   {
    "who": "Luis",
    "t": "¿Una caña? ¿A las diez de la mañana?",
    "en": "A beer? At ten in the morning?",
    "he": "בירה? בעשר בבוקר?"
   },
   {
    "who": "Ana",
    "t": "Sí. Hoy no trabajo.",
    "en": "Yes. I'm not working today.",
    "he": "כן. היום אני לא עובדת."
   },
   {
    "who": "Luis",
    "t": "Vale. ¿Te pongo algo más?",
    "en": "OK. Can I get you anything else?",
    "he": "בסדר. להביא לך עוד משהו?"
   },
   {
    "who": "Ana",
    "t": "Sí, otra caña. Es para Tomer.",
    "en": "Yes, another beer. It's for Tomer.",
    "he": "כן, עוד בירה. היא בשביל תומר."
   },
   {
    "who": "Tomer",
    "t": "¿Para mí? No, no, gracias. ¿Me cobras?",
    "en": "For me? No, no, thanks. Can I pay?",
    "he": "בשבילי? לא, לא, תודה. אפשר לשלם?",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Son seis cincuenta. ¿En efectivo o con tarjeta?",
    "en": "That's six fifty. Cash or card?",
    "he": "זה שש וחמישים. מזומן או אשראי?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer order?",
     "he": "מה תומר מזמין?"
    },
    "options": [
     {
      "en": "A coffee with milk and a small plate of tortilla",
      "he": "קפה עם חלב ומנה קטנה של טורטייה"
     },
     {
      "en": "A small beer",
      "he": "בירה מהחבית"
     },
     {
      "en": "A ham sandwich to take away",
      "he": "סנדוויץ׳ חמון לקחת"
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
     "en": "Why is Luis surprised at Ana's order?",
     "he": "למה לואיס מופתע מההזמנה של אנה?"
    },
    "options": [
     {
      "en": "She never drinks beer",
      "he": "היא אף פעם לא שותה בירה"
     },
     {
      "en": "It's ten in the morning",
      "he": "השעה עשר בבוקר"
     },
     {
      "en": "The bar has no beer",
      "he": "אין בירה בבר"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Who is the second beer for?",
     "he": "בשביל מי הבירה השנייה?"
    },
    "options": [
     {
      "en": "For Luis",
      "he": "בשביל לואיס"
     },
     {
      "en": "For Ana",
      "he": "בשביל אנה"
     },
     {
      "en": "For Tomer",
      "he": "בשביל תומר"
     }
    ],
    "answer": 2,
    "lines": [
     9
    ]
   }
  ]
 },
 "es41": {
  "title": {
   "en": "Long time no see",
   "he": "מזמן לא התראינו"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "¡Ana! ¡Cuánto tiempo sin verte! ¿Qué haces por aquí?",
    "en": "Ana! Long time no see! What are you doing round here?",
    "he": "אנה! מזמן לא התראינו! מה את עושה פה?"
   },
   {
    "who": "Ana",
    "t": "¡Luis! ¡Hola! Mi madre vive aquí cerca, y hoy he comido con ella. Ahora me voy a casa. ¿Y tú?",
    "en": "Luis! Hi! My mum lives near here, and I had lunch with her today. Now I'm going home. And you?",
    "he": "לואיס! היי! אמא שלי גרה כאן קרוב, והיום אכלתי אצלה צהריים. עכשיו אני חוזרת הביתה. ואתה?"
   },
   {
    "who": "Luis",
    "t": "Pues yo vivo aquí cerca desde hace dos meses, con un amigo. ¿Llevas mucho tiempo esperando?",
    "en": "Well, I've been living near here for two months, with a friend. Have you been waiting long?",
    "he": "ואני גר כאן קרוב כבר חודשיים, עם חבר. את מחכה כבר הרבה זמן?"
   },
   {
    "who": "Ana",
    "t": "¡Sí! Llevo media hora esperando.",
    "en": "Yes! I've been waiting for half an hour.",
    "he": "כן! אני מחכה כבר חצי שעה.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¿Media hora? ¡Y lleva toda la semana lloviendo! Yo ya estoy cansado de este tiempo.",
    "en": "Half an hour? And it's been raining all week! I'm already tired of this weather.",
    "he": "חצי שעה? וכל השבוע יורד גשם! כבר נמאס לי ממזג האוויר הזה."
   },
   {
    "who": "Ana",
    "t": "Yo también. ¡Qué semana! Y tú, ¿qué tal estás? ¿Qué tal el trabajo?",
    "en": "Me too. What a week! And you, how are you? How's work?",
    "he": "גם לי. איזה שבוע! ואתה, מה שלומך? מה נשמע בעבודה?"
   },
   {
    "who": "Luis",
    "t": "Muy bien. ¿Y tu novio? ¿Todavía estáis juntos?",
    "en": "Very well. And your boyfriend? Are you two still together?",
    "he": "טוב מאוד. והחבר שלך? אתם עדיין ביחד?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Sí, llevamos tres años juntos. Él vive en Israel y yo aquí, así que hablamos por teléfono todos los días. Y llevo un año estudiando hebreo.",
    "en": "Yes, we've been together for three years. He lives in Israel and I live here, so we talk on the phone every day. And I've been studying Hebrew for a year.",
    "he": "כן, אנחנו ביחד כבר שלוש שנים. הוא גר בישראל ואני כאן, אז אנחנו מדברים בטלפון כל יום. ואני לומדת עברית כבר שנה."
   },
   {
    "who": "Luis",
    "t": "¿Hebreo? ¡Qué bien! ¿Y ya lo hablas? Yo creo que es muy difícil.",
    "en": "Hebrew? Great! And can you speak it yet? I think it's very hard.",
    "he": "עברית? יופי! ואת כבר מדברת? אני חושב שזה מאוד קשה."
   },
   {
    "who": "Ana",
    "t": "Un poco. Es difícil, pero mi novio me ayuda mucho… ¡Mira, ya viene el autobús!",
    "en": "A little. It's hard, but my boyfriend helps me a lot… Look, here comes the bus!",
    "he": "קצת. זה קשה, אבל החבר שלי עוזר לי הרבה… תראה, הנה האוטובוס מגיע!"
   },
   {
    "who": "Luis",
    "t": "Pues yo acabo de llegar.",
    "en": "Well, I've only just got here.",
    "he": "ואני הרגע הגעתי.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¡Y yo llevo media hora aquí! Bueno, ¿quedamos un día para tomar un café?",
    "en": "And I've been here for half an hour! Well, shall we meet up one day for a coffee?",
    "he": "ואני כאן כבר חצי שעה! טוב, ניפגש מתישהו לקפה?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How long has Luis lived nearby?",
     "he": "כמה זמן לואיס גר בסביבה?"
    },
    "options": [
     {
      "en": "For two months",
      "he": "חודשיים"
     },
     {
      "en": "For three years",
      "he": "שלוש שנים"
     },
     {
      "en": "Since January",
      "he": "מינואר"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What has Ana been doing for a year?",
     "he": "מה אנה עושה כבר שנה?"
    },
    "options": [
     {
      "en": "Living with her boyfriend",
      "he": "גרה עם החבר שלה"
     },
     {
      "en": "Studying Hebrew",
      "he": "לומדת עברית"
     },
     {
      "en": "Waiting for the bus",
      "he": "מחכה לאוטובוס"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "What is funny about the bus at the end?",
     "he": "מה מצחיק בעניין האוטובוס בסוף?"
    },
    "options": [
     {
      "en": "It goes the wrong way",
      "he": "הוא נוסע לכיוון הלא נכון"
     },
     {
      "en": "It comes just as Luis arrives, after Ana has waited half an hour",
      "he": "הוא מגיע בדיוק כשלואיס מגיע, אחרי שאנה חיכתה חצי שעה"
     },
     {
      "en": "It is full",
      "he": "הוא מלא"
     }
    ],
    "answer": 1,
    "lines": [
     9,
     10,
     11
    ]
   }
  ]
 },
 "es42": {
  "title": {
   "en": "Three floors, no lift",
   "he": "שלוש קומות, בלי מעלית"
  },
  "lines": [
   {
    "who": "Pilar",
    "t": "Buenos días, soy Pilar. El piso está aquí, en el tercero. Tiene dos habitaciones, un baño y mucho sol.",
    "en": "Good morning, I'm Pilar. The flat is here, on the third floor. It has two bedrooms, a bathroom and lots of sun.",
    "he": "בוקר טוב, אני פילאר. הדירה כאן, בקומה השלישית. יש בה שני חדרי שינה, חדר רחצה והרבה שמש."
   },
   {
    "who": "Tomer",
    "t": "Encantado. ¿En el tercero? ¿Hay ascensor?",
    "en": "Nice to meet you. On the third? Is there a lift?",
    "he": "נעים מאוד. בשלישית? יש מעלית?"
   },
   {
    "who": "Pilar",
    "t": "No, no hay. Pero el piso es muy bonito y grande, y el metro está aquí cerca.",
    "en": "No, there isn't. But the flat is very nice and big, and the metro is close by.",
    "he": "לא, אין. אבל הדירה מאוד יפה וגדולה, והמטרו ממש קרוב."
   },
   {
    "who": "Tomer",
    "t": "Bueno, ¿y cuánto es el alquiler? Busco algo barato, porque ahora no tengo mucho dinero.",
    "en": "Well, and how much is the rent? I'm looking for something cheap, because I haven't got much money right now.",
    "he": "טוב, וכמה שכר הדירה? אני מחפש משהו זול, כי עכשיו אין לי הרבה כסף."
   },
   {
    "who": "Pilar",
    "t": "Ochocientos cincuenta euros al mes. Para Madrid no es caro, de verdad: en el centro son mil euros o más.",
    "en": "850 euros a month. For Madrid that's not expensive, really: in the centre it's a thousand euros or more.",
    "he": "850 אירו לחודש. למדריד זה לא יקר, באמת: במרכז זה אלף אירו ויותר."
   },
   {
    "who": "Tomer",
    "t": "Vale. ¿Están incluidos los gastos?",
    "en": "OK. Are the bills included?",
    "he": "בסדר. החשבונות כלולים?",
    "use": true
   },
   {
    "who": "Pilar",
    "t": "No. Los gastos son unos cien euros más.",
    "en": "No. The bills are about a hundred euros more.",
    "he": "לא. החשבונות הם בערך עוד מאה אירו.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y hay que pagar fianza? Y otra pregunta: ¿cuándo puedo entrar? Necesito un piso para mayo.",
    "en": "And do I have to pay a deposit? And another question: when can I move in? I need a flat for May.",
    "he": "וצריך לשלם פיקדון? ועוד שאלה: מתי אפשר להיכנס? אני צריך דירה למאי."
   },
   {
    "who": "Pilar",
    "t": "Sí, dos meses: mil setecientos euros. Y puedes entrar el uno de mayo, no hay problema.",
    "en": "Yes, two months: 1,700 euros. And you can move in on the first of May, no problem.",
    "he": "כן, חודשיים: 1,700 אירו. ואפשר להיכנס באחד במאי, אין בעיה."
   },
   {
    "who": "Tomer",
    "t": "Es mucho dinero… Pero me gusta mucho.",
    "en": "It's a lot of money… But I really like it.",
    "he": "זה הרבה כסף… אבל היא ממש מוצאת חן בעיניי.",
    "use": true
   },
   {
    "who": "Pilar",
    "t": "Pues vamos a verlo, ¿no? Pero despacio, por favor: yo vivo en el primero.",
    "en": "Well, let's go and see it, shall we? But slowly, please: I live on the first floor.",
    "he": "אז בוא נעלה לראות אותה, לא? אבל לאט, בבקשה: אני גרה בקומה הראשונה."
   },
   {
    "who": "Tomer",
    "t": "¿En el primero? ¡Ahora entiendo por qué! Bueno, vamos.",
    "en": "On the first? Now I understand why! Well, let's go.",
    "he": "בראשונה? עכשיו אני מבין למה! טוב, בואי נעלה."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How much is the rent?",
     "he": "כמה שכר הדירה?"
    },
    "options": [
     {
      "en": "850 euros a month",
      "he": "850 אירו לחודש"
     },
     {
      "en": "1,700 euros a month",
      "he": "1,700 אירו לחודש"
     },
     {
      "en": "100 euros a month",
      "he": "100 אירו לחודש"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What does Pilar say about the bills?",
     "he": "מה פילאר אומרת על החשבונות?"
    },
    "options": [
     {
      "en": "They are included in the rent",
      "he": "הם כלולים בשכר הדירה"
     },
     {
      "en": "They are about 100 euros more",
      "he": "הם בערך עוד 100 אירו"
     },
     {
      "en": "Tomer pays them with the deposit",
      "he": "תומר משלם אותם עם הפיקדון"
     }
    ],
    "answer": 1,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why does Pilar live on the first floor?",
     "he": "למה פילאר גרה בקומה הראשונה?"
    },
    "options": [
     {
      "en": "It is cheaper",
      "he": "זה זול יותר"
     },
     {
      "en": "There is no lift",
      "he": "אין מעלית"
     },
     {
      "en": "Her flat has two bedrooms",
      "he": "בדירה שלה שני חדרי שינה"
     }
    ],
    "answer": 1,
    "lines": [
     1,
     2,
     10,
     11
    ]
   }
  ]
 },
 "es43": {
  "title": {
   "en": "Pick-up at the airport",
   "he": "איסוף משדה התעופה"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Tomer, ¿puedes ir tú al aeropuerto? Mi hermano Javier viene a las seis, y yo tengo una reunión hasta las siete.",
    "en": "Tomer, can you go to the airport? My brother Javier is coming at six, and I have a meeting until seven.",
    "he": "תומר, אתה יכול לנסוע לשדה התעופה? אח שלי חאבייר מגיע בשש, ויש לי פגישה עד שבע."
   },
   {
    "who": "Tomer",
    "t": "Claro, no hay problema. Pero no lo conozco… ¿Cómo es tu hermano?",
    "en": "Sure, no problem. But I don't know him… What does your brother look like?",
    "he": "בטח, אין בעיה. אבל אני לא מכיר אותו… איך אח שלך נראה?"
   },
   {
    "who": "Marta",
    "t": "Es alto y tiene el pelo corto. Lleva gafas.",
    "en": "He's tall and has short hair. He wears glasses.",
    "he": "הוא גבוה ויש לו שיער קצר. הוא מרכיב משקפיים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Hay mucha gente así en un aeropuerto, Marta. ¿Cómo lo reconozco? ¿Lleva algo especial?",
    "en": "There are lots of people like that at an airport, Marta. How will I recognise him? Is he wearing anything special?",
    "he": "יש הרבה אנשים כאלה בשדה תעופה, מרתה. איך אזהה אותו? הוא לובש משהו מיוחד?"
   },
   {
    "who": "Marta",
    "t": "Lleva barba. Se parece mucho a mi padre.",
    "en": "He has a beard. He looks a lot like my father.",
    "he": "יש לו זקן. הוא מאוד דומה לאבא שלי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿A tu padre? ¡Pero yo no conozco a tu padre! Bueno, no pasa nada. Te mando un mensaje desde el aeropuerto, ¿vale?",
    "en": "Your father? But I don't know your father! Well, never mind. I'll send you a message from the airport, OK?",
    "he": "לאבא שלך? אבל אני לא מכיר את אבא שלך! טוב, לא נורא. אשלח לך הודעה משדה התעופה, בסדר?"
   },
   {
    "who": "Javier",
    "t": "Perdona, ¿eres Tomer? Hola, soy Javier, el hermano de Marta.",
    "en": "Excuse me, are you Tomer? Hi, I'm Javier, Marta's brother.",
    "he": "סליחה, אתה תומר? היי, אני חאבייר, האח של מרתה."
   },
   {
    "who": "Tomer",
    "t": "¡Hola, Javier! Sí, soy yo. Mucho gusto. Pero… ¿cómo sabes que soy yo? Aquí hay mucha gente.",
    "en": "Hi, Javier! Yes, it's me. Nice to meet you. But… how do you know it's me? There are lots of people here.",
    "he": "היי חאבייר! כן, זה אני. נעים מאוד. אבל… איך ידעת שזה אני? יש פה המון אנשים."
   },
   {
    "who": "Javier",
    "t": "Marta me dijo cómo eres: bajo, moreno y muy simpático.",
    "en": "Marta told me what you're like: short, dark-haired and very nice.",
    "he": "מרתה תיארה לי אותך: נמוך, כהה שיער ונחמד מאוד."
   },
   {
    "who": "Tomer",
    "t": "¿Bajo? ¡Soy más alto que tú!",
    "en": "Short? I'm taller than you!",
    "he": "נמוך? אני יותר גבוה ממך!",
    "hf": "נמוכה? אני יותר גבוהה ממך!",
    "use": true
   },
   {
    "who": "Javier",
    "t": "Bueno… pero muy simpático, ¿no? Vamos, que estoy muy cansado y tengo mucha hambre.",
    "en": "Well… but very nice, right? Let's go, I'm very tired and really hungry.",
    "he": "טוב… אבל נחמד מאוד, לא? בוא נלך, אני מאוד עייף ורעב."
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. ¿Comemos algo antes de ir a casa? Yo también tengo hambre.",
    "en": "OK, OK. Shall we eat something before we go home? I'm hungry too.",
    "he": "טוב, טוב. נאכל משהו לפני שנוסעים הביתה? גם אני רעב."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Tomer go to the airport?",
     "he": "למה תומר נוסע לשדה התעופה?"
    },
    "options": [
     {
      "en": "To pick up Marta's brother",
      "he": "כדי לאסוף את האח של מרתה"
     },
     {
      "en": "To fly to Israel",
      "he": "כדי לטוס לישראל"
     },
     {
      "en": "To pick up Marta's father",
      "he": "כדי לאסוף את אבא של מרתה"
     }
    ],
    "answer": 0,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "Who does Javier look like?",
     "he": "למי חאבייר דומה?"
    },
    "options": [
     {
      "en": "Marta",
      "he": "למרתה"
     },
     {
      "en": "Tomer",
      "he": "לתומר"
     },
     {
      "en": "Marta's father",
      "he": "לאבא של מרתה"
     }
    ],
    "answer": 2,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What surprises Tomer in Marta's description of him?",
     "he": "מה מפתיע את תומר בתיאור שמרתה נתנה לו?"
    },
    "options": [
     {
      "en": "That he is short",
      "he": "שהוא נמוך"
     },
     {
      "en": "That he wears glasses",
      "he": "שהוא מרכיב משקפיים"
     },
     {
      "en": "That he is very nice",
      "he": "שהוא נחמד מאוד"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     9
    ]
   }
  ]
 },
 "es44": {
  "title": {
   "en": "A party on the beach",
   "he": "מסיבה על החוף"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Tomer, el sábado hago una fiesta en la playa, por mi cumpleaños. ¿Vendrás? Van a venir todos mis amigos.",
    "en": "Tomer, on Saturday I'm having a party on the beach for my birthday. Will you come? All my friends are coming.",
    "he": "תומר, בשבת אני עושה מסיבה על החוף, ליום ההולדת שלי. תבוא? כל החברים שלי יבואו."
   },
   {
    "who": "Tomer",
    "t": "¡Qué bien! Pero no sé si podré ir. El sábado trabajo hasta las nueve, y el domingo también.",
    "en": "Great! But I don't know if I'll be able to go. On Saturday I'm working until nine, and on Sunday too.",
    "he": "איזה כיף! אבל אני לא יודע אם אוכל לבוא. בשבת אני עובד עד תשע, וגם ביום ראשון."
   },
   {
    "who": "Marta",
    "t": "Pero la fiesta es por la noche. Habrá mucha gente, y música… ¡Y también viene mi hermano Javier!",
    "en": "But the party is in the evening. There'll be lots of people, and music… And my brother Javier is coming too!",
    "he": "אבל המסיבה בערב. יהיו הרבה אנשים, ומוזיקה… וגם אח שלי חאבייר בא!"
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. Iré, pero un poco tarde, a las diez o a las once. ¿Te parece bien?",
    "en": "OK, OK. I'll be there, but a bit late, at ten or eleven. Is that all right?",
    "he": "טוב, טוב. אבוא, אבל קצת מאוחר, בעשר או באחת־עשרה. זה בסדר?"
   },
   {
    "who": "Marta",
    "t": "¡Claro! Oye, ¿y sabes si viene Luis?",
    "en": "Of course! Hey, and do you know if Luis is coming?",
    "he": "בטח! תגיד, ואתה יודע אם לואיס בא?"
   },
   {
    "who": "Tomer",
    "t": "Ya te diré. Hoy no lo he visto.",
    "en": "I'll let you know. I haven't seen him today.",
    "he": "אעדכן אותך. היום לא ראיתי אותו.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Dónde estará? Le escribo, pero no me dice nada. Y ayer tampoco me llamó, y siempre me llama.",
    "en": "Where can he be? I write to him, but he doesn't answer. And he didn't call me yesterday either, and he always calls me.",
    "he": "איפה הוא יכול להיות? אני כותבת לו, אבל הוא לא עונה. וגם אתמול הוא לא התקשר, והוא תמיד מתקשר אליי."
   },
   {
    "who": "Tomer",
    "t": "Estará trabajando. Mañana lo llamaré yo.",
    "en": "He's probably working. I'll call him tomorrow.",
    "he": "הוא בטח עובד. מחר אני אתקשר אליו.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Gracias. Oye, ¿y qué tiempo hará el sábado? Tú siempre lo sabes todo.",
    "en": "Thanks. Hey, and what will the weather be like on Saturday? You always know everything.",
    "he": "תודה. תגיד, ואיך יהיה מזג האוויר בשבת? אתה תמיד יודע הכול."
   },
   {
    "who": "Tomer",
    "t": "Mañana hará buen tiempo, y el sábado también, creo.",
    "en": "The weather will be nice tomorrow, and on Saturday too, I think.",
    "he": "מחר יהיה מזג אוויר יפה, וגם בשבת, אני חושב.",
    "hf": "מחר יהיה מזג אוויר יפה, וגם בשבת, אני חושבת.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¡Ojalá! Porque en la playa, si llueve… Bueno, ya veremos. Tengo que irme.",
    "en": "I hope so! Because on the beach, if it rains… Well, we'll see. I have to go.",
    "he": "הלוואי! כי על החוף, אם יורד גשם… טוב, נראה. אני צריכה ללכת."
   },
   {
    "who": "Tomer",
    "t": "Pues si llueve, la fiesta será en tu casa, ¿no? ¡Hasta el sábado!",
    "en": "Well, if it rains, the party will be at your place, right? See you on Saturday!",
    "he": "אז אם יירד גשם, המסיבה תהיה אצלך, לא? נתראה בשבת!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why isn't Tomer sure he can go to the party?",
     "he": "למה תומר לא בטוח שהוא יוכל לבוא למסיבה?"
    },
    "options": [
     {
      "en": "He works on Saturday",
      "he": "הוא עובד בשבת"
     },
     {
      "en": "He doesn't like the beach",
      "he": "הוא לא אוהב את החוף"
     },
     {
      "en": "He is going to another party",
      "he": "הוא הולך למסיבה אחרת"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Where does Tomer guess Luis is?",
     "he": "איפה תומר מנחש שלואיס נמצא?"
    },
    "options": [
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At work",
      "he": "בעבודה"
     },
     {
      "en": "On the beach",
      "he": "על החוף"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Why does Marta care about the weather?",
     "he": "למה למרתה אכפת ממזג האוויר?"
    },
    "options": [
     {
      "en": "The party is on the beach",
      "he": "המסיבה על החוף"
     },
     {
      "en": "She wants to go to the cinema",
      "he": "היא רוצה ללכת לקולנוע"
     },
     {
      "en": "Luis doesn't like the rain",
      "he": "לואיס לא אוהב גשם"
     }
    ],
    "answer": 0,
    "lines": [
     0,
     10
    ]
   }
  ]
 },
 "es45": {
  "title": {
   "en": "Plan B",
   "he": "תוכנית ב׳"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¿Qué vamos a hacer el domingo? Yo no trabajo, y me apetece mucho salir un poco.",
    "en": "What are we going to do on Sunday? I'm not working, and I really feel like going out a bit.",
    "he": "מה נעשה ביום ראשון? אני לא עובדת, ומתחשק לי מאוד לצאת קצת."
   },
   {
    "who": "Marta",
    "t": "¡Fácil! Si hace buen tiempo, iremos a la playa.",
    "en": "Easy! If the weather's nice, we'll go to the beach.",
    "he": "פשוט! אם יהיה מזג אוויר יפה, נלך לים.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Vale, pero ¿y si llueve? Mi madre dice que el domingo va a llover.",
    "en": "OK, but what if it rains? My mum says it's going to rain on Sunday.",
    "he": "בסדר, אבל מה אם ירד גשם? אמא שלי אומרת שביום ראשון ירד גשם."
   },
   {
    "who": "Marta",
    "t": "Si llueve, vamos al cine. Hay una película española muy buena, y hace mucho tiempo que la quiero ver.",
    "en": "If it rains, we'll go to the cinema. There's a really good Spanish film on, and I've wanted to see it for a long time.",
    "he": "אם ירד גשם, נלך לקולנוע. יש סרט ספרדי ממש טוב, ואני כבר הרבה זמן רוצה לראות אותו."
   },
   {
    "who": "Ana",
    "t": "Me parece bien. ¿Y Tomer? ¿Viene con nosotras, o tiene que trabajar?",
    "en": "Sounds good. And Tomer? Is he coming with us, or does he have to work?",
    "he": "נשמע טוב. ותומר? הוא בא איתנו, או שהוא צריך לעבוד?"
   },
   {
    "who": "Marta",
    "t": "No sé. Si tiene tiempo, viene. Pero ya sabes cómo es Tomer: siempre está ocupado con el trabajo.",
    "en": "I don't know. If he has time, he'll come. But you know what Tomer's like: he's always busy with work.",
    "he": "לא יודעת. אם יהיה לו זמן, הוא יבוא. אבל את יודעת איך תומר: הוא תמיד עסוק בעבודה."
   },
   {
    "who": "Ana",
    "t": "Espera, le escribo ahora… Ya está. Dice que si vamos a la playa, no viene.",
    "en": "Wait, I'll text him now… Done. He says that if we go to the beach, he isn't coming.",
    "he": "רגע, אני כותבת לו עכשיו… זהו. הוא אומר שאם נלך לים, הוא לא בא."
   },
   {
    "who": "Marta",
    "t": "¿Por qué no? ¿Qué le pasa? A mí me encanta la playa.",
    "en": "Why not? What's wrong with him? I love the beach.",
    "he": "למה לא? מה הבעיה שלו? אני מתה על הים."
   },
   {
    "who": "Ana",
    "t": "Dice que en la playa hace mucho calor, y que no le gusta nada.",
    "en": "He says it's very hot on the beach, and he doesn't like it at all.",
    "he": "הוא אומר שבים חם מאוד, ושהוא בכלל לא אוהב את זה."
   },
   {
    "who": "Marta",
    "t": "¿Y si vamos al cine?",
    "en": "And what if we go to the cinema?",
    "he": "ואם נלך לקולנוע?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Si vamos al cine, viene. Y dice que si quieres, te lleva en coche. Tiene un coche nuevo.",
    "en": "If we go to the cinema, he'll come. And he says that if you like, he'll drive you there. He's got a new car.",
    "he": "אם נלך לקולנוע, הוא בא. והוא אומר שאם את רוצה, הוא ייקח אותך באוטו. יש לו אוטו חדש."
   },
   {
    "who": "Marta",
    "t": "Entonces prefiero ir al cine.",
    "en": "Then I'd rather go to the cinema.",
    "he": "אז אני מעדיפה ללכת לקולנוע.",
    "hm": "אז אני מעדיף ללכת לקולנוע.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What will they do if it rains?",
     "he": "מה הן יעשו אם ירד גשם?"
    },
    "options": [
     {
      "en": "Stay at home",
      "he": "יישארו בבית"
     },
     {
      "en": "Go to the cinema",
      "he": "ילכו לקולנוע"
     },
     {
      "en": "Go to the beach anyway",
      "he": "ילכו לים בכל זאת"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why won't Tomer go to the beach?",
     "he": "למה תומר לא ילך לים?"
    },
    "options": [
     {
      "en": "He has to work",
      "he": "הוא צריך לעבוד"
     },
     {
      "en": "It's too hot there and he doesn't like it",
      "he": "חם שם מדי והוא לא אוהב את זה"
     },
     {
      "en": "He doesn't have a car",
      "he": "אין לו אוטו"
     }
    ],
    "answer": 1,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "What does Marta decide in the end?",
     "he": "מה מרתה מחליטה בסוף?"
    },
    "options": [
     {
      "en": "She would rather go to the cinema",
      "he": "היא מעדיפה ללכת לקולנוע"
     },
     {
      "en": "She will go to the beach alone",
      "he": "היא תלך לים לבד"
     },
     {
      "en": "She will stay at home",
      "he": "היא תישאר בבית"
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
 "es46": {
  "title": {
   "en": "A message for Marta",
   "he": "הודעה למרתה"
  },
  "lines": [
   {
    "who": "Javier",
    "t": "¿Dígame?",
    "en": "Hello?",
    "he": "הלו?"
   },
   {
    "who": "Tomer",
    "t": "Hola, buenas tardes. ¿Está Marta? La llamo al móvil desde esta mañana, pero no me lo coge.",
    "en": "Hello, good afternoon. Is Marta there? I've been calling her mobile since this morning, but she doesn't pick up.",
    "he": "שלום, אחר צהריים טובים. מרתה נמצאת? אני מתקשר אליה לנייד מהבוקר, אבל היא לא עונה."
   },
   {
    "who": "Javier",
    "t": "¿De parte de quién?",
    "en": "Who's calling?",
    "he": "מי מדבר?"
   },
   {
    "who": "Tomer",
    "t": "De parte de Tomer, un amigo de Marta. ¿Y con quién hablo?",
    "en": "It's Tomer, a friend of Marta's. And who am I speaking to?",
    "he": "מדבר תומר, חבר של מרתה. ועם מי אני מדבר?"
   },
   {
    "who": "Javier",
    "t": "¡Hola, Tomer! Soy Javier, el del aeropuerto. Lo siento, Marta no está: está en el trabajo hasta las ocho, y allí no puede hablar. ¿Quieres dejarle un mensaje?",
    "en": "Hi, Tomer! It's Javier, from the airport. Sorry, Marta isn't in: she's at work until eight, and she can't talk there. Do you want to leave her a message?",
    "he": "היי תומר! זה חאבייר, משדה התעופה. מצטער, מרתה לא נמצאת: היא בעבודה עד שמונה, ושם היא לא יכולה לדבר. אתה רוצה להשאיר לה הודעה?"
   },
   {
    "who": "Tomer",
    "t": "¡Hola, Javier! ¿Qué tal estás? Sí, por favor. ¿Le puedes decir una cosa de mi parte?",
    "en": "Hi, Javier! How are you? Yes, please. Can you tell her something from me?",
    "he": "היי חאבייר! מה שלומך? כן, בבקשה. אתה יכול להגיד לה משהו בשמי?"
   },
   {
    "who": "Javier",
    "t": "Claro. Espera un momento… Vale, ya está. A ver, ¿qué le digo?",
    "en": "Sure. Wait a moment… OK, ready. So, what shall I tell her?",
    "he": "בטח. רגע אחד… טוב, מוכן. נו, מה להגיד לה?"
   },
   {
    "who": "Tomer",
    "t": "El sábado hay una fiesta en casa de Luis.",
    "en": "On Saturday there's a party at Luis's place.",
    "he": "בשבת יש מסיבה אצל לואיס.",
    "use": true
   },
   {
    "who": "Javier",
    "t": "Perdona, se oye fatal. ¿Una fiesta? ¿Cuándo?",
    "en": "Sorry, the line is terrible. A party? When?",
    "he": "סליחה, שומעים ממש גרוע. מסיבה? מתי?",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡El sábado, a las nueve! Y si quieres, ven tú también. Habrá mucha gente y música, y Luis hace una tortilla muy buena.",
    "en": "On Saturday, at nine! And if you like, come too. There'll be lots of people and music, and Luis makes a really good tortilla.",
    "he": "בשבת, בתשע! ואם אתה רוצה, תבוא גם אתה. יהיו הרבה אנשים ומוזיקה, ולואיס עושה טורטייה ממש טובה."
   },
   {
    "who": "Javier",
    "t": "Vale, se lo digo. ¡Gracias por llamar!",
    "en": "OK, I'll tell her. Thanks for calling!",
    "he": "בסדר, אני אגיד לה. תודה שהתקשרת!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡Espera, una cosa más! ¿Javier? ¿Hola?… Nada, se ha cortado. Bueno, luego le mando un mensaje a Marta por WhatsApp. Es más fácil.",
    "en": "Wait, one more thing! Javier? Hello?… Nothing, we got cut off. Well, I'll send Marta a WhatsApp message later. It's easier.",
    "he": "רגע, עוד דבר אחד! חאבייר? הלו?… כלום, השיחה נותקה. טוב, אחר כך אשלח למרתה הודעה בוואטסאפ. זה יותר קל."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Tomer speak to Marta?",
     "he": "למה תומר לא יכול לדבר עם מרתה?"
    },
    "options": [
     {
      "en": "She isn't in",
      "he": "היא לא נמצאת"
     },
     {
      "en": "She is asleep",
      "he": "היא ישנה"
     },
     {
      "en": "Javier doesn't want to put her on",
      "he": "חאבייר לא רוצה להעביר אליה"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What message does Tomer leave?",
     "he": "איזו הודעה תומר משאיר?"
    },
    "options": [
     {
      "en": "That he will call back at nine",
      "he": "שהוא יתקשר שוב בתשע"
     },
     {
      "en": "That there's a party at Luis's place on Saturday",
      "he": "שיש מסיבה אצל לואיס בשבת"
     },
     {
      "en": "That Luis is ill",
      "he": "שלואיס חולה"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     9
    ]
   },
   {
    "q": {
     "en": "How does the call end?",
     "he": "איך השיחה נגמרת?"
    },
    "options": [
     {
      "en": "Javier says goodbye",
      "he": "חאבייר נפרד לשלום"
     },
     {
      "en": "Marta comes home",
      "he": "מרתה חוזרת הביתה"
     },
     {
      "en": "They get cut off",
      "he": "השיחה נותקת"
     }
    ],
    "answer": 2,
    "lines": [
     11
    ]
   }
  ]
 },
 "es47": {
  "title": {
   "en": "Half past eight",
   "he": "שמונה וחצי"
  },
  "lines": [
   {
    "who": "Elena",
    "t": "Centro de salud, buenos días. Le habla Elena. ¿Dígame?",
    "en": "Health centre, good morning. Elena speaking. How can I help?",
    "he": "מרפאה, בוקר טוב. מדברת אלנה. במה אפשר לעזור?"
   },
   {
    "who": "Tomer",
    "t": "Buenos días. Quería pedir cita con el médico.",
    "en": "Good morning. I'd like to make an appointment with the doctor.",
    "he": "בוקר טוב. רציתי לקבוע תור לרופא.",
    "use": true,
    "alt": [
     "Buenos días. Quería pedir hora con el médico."
    ]
   },
   {
    "who": "Elena",
    "t": "Muy bien. A ver… Lo primero que tengo es el jueves a las once. ¿Le viene bien?",
    "en": "Very well. Let me see… The earliest I have is Thursday at eleven. Does that suit you?",
    "he": "בסדר גמור. רגע… התור הכי מוקדם שיש לי הוא ביום חמישי באחת־עשרה. מתאים לך?"
   },
   {
    "who": "Tomer",
    "t": "¿El jueves? ¿No tiene nada antes? Me duele mucho la espalda, y por la noche no puedo dormir.",
    "en": "Thursday? Don't you have anything earlier? My back really hurts, and I can't sleep at night.",
    "he": "ביום חמישי? אין לך משהו מוקדם יותר? הגב מאוד כואב לי, ובלילה אני לא מצליח לישון."
   },
   {
    "who": "Elena",
    "t": "Un momento, por favor… Sí, aquí hay algo: mañana a las ocho y media. ¿Le va bien?",
    "en": "One moment, please… Yes, here's something: tomorrow at half past eight. Does that suit you?",
    "he": "רגע, בבקשה… כן, יש משהו: מחר בשמונה וחצי. מתאים לך?"
   },
   {
    "who": "Tomer",
    "t": "¿A las ocho y media? Es muy temprano para mí… Pero vale, me viene bien. ¡Gracias, Elena!",
    "en": "At half past eight? That's very early for me… But OK, that suits me. Thanks, Elena!",
    "he": "בשמונה וחצי? זה מוקדם מאוד בשבילי… אבל בסדר, זה מתאים לי. תודה, אלנה!"
   },
   {
    "who": "Elena",
    "t": "Buenos días. Un momento, por favor… Ya está. Dígame, ¿tiene cita con el médico?",
    "en": "Good morning. One moment, please… There we are. Yes? Do you have an appointment with the doctor?",
    "he": "בוקר טוב. רגע, בבקשה… הנה. כן? יש לך תור לרופא?"
   },
   {
    "who": "Tomer",
    "t": "Sí, a las ocho y media. Perdone, llego tarde.",
    "en": "Yes, at half past eight. Sorry, I'm late.",
    "he": "כן, בשמונה וחצי. סליחה, אני מאחר.",
    "hf": "כן, בשמונה וחצי. סליחה, אני מאחרת.",
    "use": true
   },
   {
    "who": "Elena",
    "t": "¿Tarde? ¡Son las diez y cuarto!",
    "en": "Late? It's a quarter past ten!",
    "he": "מאחר? השעה עשר ורבע!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Lo siento. Es que no pude dormir: me duele la espalda.",
    "en": "I'm sorry. The thing is, I couldn't sleep: my back hurts.",
    "he": "אני מצטער. העניין הוא שלא הצלחתי לישון: כואב לי הגב.",
    "hf": "אני מצטערת. העניין הוא שלא הצלחתי לישון: כואב לי הגב.",
    "use": true
   },
   {
    "who": "Elena",
    "t": "Vale, no pasa nada. Pero ahora el médico está ocupado con otra cita. A las once tiene un momento para usted.",
    "en": "OK, never mind. But the doctor is busy with another appointment now. At eleven he has a moment for you.",
    "he": "בסדר, לא נורא. אבל הרופא עסוק עכשיו עם תור אחר. באחת־עשרה יש לו רגע בשבילך."
   },
   {
    "who": "Tomer",
    "t": "¿A las once? ¡Como el jueves! Bueno, vale, espero aquí. Y gracias, de verdad.",
    "en": "At eleven? Like Thursday! Well, OK, I'll wait here. And thanks, really.",
    "he": "באחת־עשרה? כמו ביום חמישי! טוב, בסדר, אני מחכה כאן. ותודה, באמת."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Tomer want an earlier appointment?",
     "he": "למה תומר רוצה תור מוקדם יותר?"
    },
    "options": [
     {
      "en": "His back hurts a lot",
      "he": "הגב מאוד כואב לו"
     },
     {
      "en": "He works on Thursday",
      "he": "הוא עובד ביום חמישי"
     },
     {
      "en": "He is going to Israel",
      "he": "הוא נוסע לישראל"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Which appointment does Tomer take?",
     "he": "איזה תור תומר לוקח?"
    },
    "options": [
     {
      "en": "Thursday at eleven",
      "he": "יום חמישי באחת־עשרה"
     },
     {
      "en": "Tomorrow at half past eight",
      "he": "מחר בשמונה וחצי"
     },
     {
      "en": "Tomorrow afternoon",
      "he": "מחר אחר הצהריים"
     }
    ],
    "answer": 1,
    "lines": [
     4,
     5
    ]
   },
   {
    "q": {
     "en": "Why is Tomer so late the next day?",
     "he": "למה תומר מאחר כל כך למחרת?"
    },
    "options": [
     {
      "en": "He took the wrong bus",
      "he": "הוא עלה על האוטובוס הלא נכון"
     },
     {
      "en": "He couldn't sleep because of his back",
      "he": "הוא לא הצליח לישון בגלל הגב"
     },
     {
      "en": "He forgot the appointment",
      "he": "הוא שכח את התור"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "es48": {
  "title": {
   "en": "The man at the traffic lights",
   "he": "האיש ליד הרמזור"
  },
  "lines": [
   {
    "who": "Tomer",
    "t": "Oiga, perdone, ¿tiene un momento? ¿Hay una farmacia por aquí?",
    "en": "Excuse me, have you got a moment? Is there a pharmacy around here?",
    "he": "סליחה, יש לך רגע? יש בית מרקחת כאן בסביבה?"
   },
   {
    "who": "Andrés",
    "t": "Sí, hay una muy cerca. Siga todo recto hasta el semáforo y gire a la izquierda.",
    "en": "Yes, there's one very close. Go straight on to the traffic lights and turn left.",
    "he": "כן, יש אחד ממש קרוב. תמשיך ישר עד הרמזור ותפנה שמאלה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Perdone, ¿puede hablar más despacio? No hablo español muy bien.",
    "en": "Sorry, could you speak more slowly? I don't speak Spanish very well.",
    "he": "סליחה, אתה יכול לדבר יותר לאט? אני לא מדבר ספרדית כל כך טוב."
   },
   {
    "who": "Andrés",
    "t": "Claro. Todo recto hasta el semáforo, y allí a la izquierda. Después cruce la calle y verá la farmacia.",
    "en": "Sure. Straight on to the traffic lights, and there, left. Then cross the street and you'll see the pharmacy.",
    "he": "בטח. ישר עד הרמזור, ושם שמאלה. אחר כך תחצה את הרחוב ותראה את בית המרקחת."
   },
   {
    "who": "Tomer",
    "t": "Vale, gracias. ¿Y está lejos?",
    "en": "OK, thanks. And is it far?",
    "he": "בסדר, תודה. וזה רחוק?"
   },
   {
    "who": "Andrés",
    "t": "No, está muy cerca. No se preocupe.",
    "en": "No, it's very close. Don't worry.",
    "he": "לא, זה ממש קרוב. אל תדאג."
   },
   {
    "who": "Andrés",
    "t": "Buenos días. Pase, pase. Dígame, ¿en qué puedo ayudarle?",
    "en": "Good morning. Come in, come in. Yes, how can I help you?",
    "he": "בוקר טוב. היכנס, היכנס. כן, במה אפשר לעזור?"
   },
   {
    "who": "Tomer",
    "t": "¿Usted? ¿Pero usted no estaba en la calle?",
    "en": "You? But weren't you out in the street?",
    "he": "אתה? אבל לא היית ברחוב?"
   },
   {
    "who": "Andrés",
    "t": "Sí, pero yo trabajo aquí. Siempre vengo por otra calle, y llego antes.",
    "en": "Yes, but I work here. I always come along another street, and I get here sooner.",
    "he": "כן, אבל אני עובד כאן. אני תמיד בא דרך רחוב אחר, ומגיע מהר יותר."
   },
   {
    "who": "Tomer",
    "t": "¡Pues la próxima vez, dígame a mí también por dónde viene!",
    "en": "Well, next time, tell me which way you come too!",
    "he": "אז בפעם הבאה, תגיד גם לי באיזו דרך אתה בא!",
    "use": true
   },
   {
    "who": "Andrés",
    "t": "Vale, vale. Bueno, ¿qué le pasa?",
    "en": "OK, OK. Well, what's the matter?",
    "he": "בסדר, בסדר. טוב, מה קרה לך?"
   },
   {
    "who": "Tomer",
    "t": "Me duele mucho la espalda, y por la noche no puedo dormir.",
    "en": "My back really hurts, and I can't sleep at night.",
    "he": "הגב מאוד כואב לי, ובלילה אני לא מצליח לישון."
   },
   {
    "who": "Andrés",
    "t": "Tome una pastilla cada ocho horas. Y ahora siéntese aquí un momento y descanse.",
    "en": "Take one pill every eight hours. And now sit down here for a moment and rest.",
    "he": "קח כדור אחד כל שמונה שעות. ועכשיו שב כאן רגע ותנוח.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Gracias. ¿Cuánto es?",
    "en": "Thanks. How much is it?",
    "he": "תודה. כמה זה?"
   },
   {
    "who": "Andrés",
    "t": "Son ocho euros. Y si necesita algo, llámeme: ya sabe dónde estoy.",
    "en": "That's eight euros. And if you need anything, call me: you know where I am now.",
    "he": "שמונה יורו. ואם אתה צריך משהו, תתקשר אליי: אתה כבר יודע איפה אני."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where must Tomer turn left?",
     "he": "איפה תומר צריך לפנות שמאלה?"
    },
    "options": [
     {
      "en": "At the pharmacy",
      "he": "בבית המרקחת"
     },
     {
      "en": "At the traffic lights",
      "he": "ברמזור"
     },
     {
      "en": "At the second street",
      "he": "ברחוב השני"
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
     "en": "Who does Tomer find in the pharmacy?",
     "he": "את מי תומר פוגש בבית המרקחת?"
    },
    "options": [
     {
      "en": "The man who showed him the way",
      "he": "את האיש שהראה לו את הדרך"
     },
     {
      "en": "His doctor",
      "he": "את הרופא שלו"
     },
     {
      "en": "Nobody: it is closed",
      "he": "אף אחד: הוא סגור"
     }
    ],
    "answer": 0,
    "lines": [
     6,
     7,
     8
    ]
   },
   {
    "q": {
     "en": "What does Andrés tell Tomer to do?",
     "he": "מה אנדרס אומר לתומר לעשות?"
    },
    "options": [
     {
      "en": "Go back to the doctor",
      "he": "לחזור לרופא"
     },
     {
      "en": "Go to work by another street",
      "he": "ללכת לעבודה ברחוב אחר"
     },
     {
      "en": "Take a pill every eight hours, and rest",
      "he": "לקחת כדור כל שמונה שעות, ולנוח"
     }
    ],
    "answer": 2,
    "lines": [
     12
    ]
   }
  ]
 },
 "es49": {
  "title": {
   "en": "What would you do?",
   "he": "מה היית עושה?"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "Ana, ¿qué te pasa? Hoy estás muy triste, y no has comido nada.",
    "en": "Ana, what's wrong? You're very sad today, and you haven't eaten anything.",
    "he": "אנה, מה קרה? את מאוד עצובה היום, ולא אכלת כלום."
   },
   {
    "who": "Ana",
    "t": "Es que hace cuatro meses que no veo a mi novio. Hablamos todos los días, pero no es lo mismo. No sé qué hacer.",
    "en": "It's just that I haven't seen my boyfriend for four months. We talk every day, but it's not the same. I don't know what to do.",
    "he": "פשוט לא ראיתי את החבר שלי כבר ארבעה חודשים. אנחנו מדברים כל יום, אבל זה לא אותו דבר. אני לא יודעת מה לעשות."
   },
   {
    "who": "Marta",
    "t": "¿Y por qué no vas a Israel a verlo?",
    "en": "So why don't you go to Israel to see him?",
    "he": "אז למה את לא נוסעת לישראל לראות אותו?"
   },
   {
    "who": "Ana",
    "t": "Porque tengo mucho trabajo, y el billete es muy caro. ¿Tú qué harías en mi lugar?",
    "en": "Because I have a lot of work, and the ticket is very expensive. What would you do in my place?",
    "he": "כי יש לי המון עבודה, והכרטיס מאוד יקר. מה את היית עושה במקומי?"
   },
   {
    "who": "Marta",
    "t": "Yo que tú, hablaría con el jefe. Deberías tomarte unas vacaciones.",
    "en": "If I were you, I'd talk to the boss. You should take a holiday.",
    "he": "אם הייתי במקומך, הייתי מדברת עם הבוס. כדאי לך לקחת חופשה.",
    "hm": "אם הייתי במקומך, הייתי מדבר עם הבוס. כדאי לך לקחת חופשה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Sí, pero yo que tú, no iría ahora: en Israel todavía hace mucho calor.",
    "en": "Yes, but if I were you, I wouldn't go now: it's still very hot in Israel.",
    "he": "כן, אבל אם הייתי במקומך, לא הייתי נוסע עכשיו: בישראל עדיין חם מאוד.",
    "hf": "כן, אבל אם הייתי במקומך, לא הייתי נוסעת עכשיו: בישראל עדיין חם מאוד.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¿Entonces cuándo voy?",
    "en": "So when do I go?",
    "he": "אז מתי לנסוע?"
   },
   {
    "who": "Tomer",
    "t": "En primavera. No hace tanto calor, y es mucho mejor.",
    "en": "In spring. It isn't so hot, and it's much better.",
    "he": "באביב. לא כל כך חם, וזה הרבה יותר טוב."
   },
   {
    "who": "Ana",
    "t": "¿En primavera? ¡Pero estamos en septiembre! No puedo esperar tanto.",
    "en": "In spring? But it's September! I can't wait that long.",
    "he": "באביב? אבל עכשיו ספטמבר! אני לא יכולה לחכות כל כך הרבה."
   },
   {
    "who": "Marta",
    "t": "Entonces, ¿por qué no viene él a España?",
    "en": "Then why doesn't he come to Spain?",
    "he": "אז למה שהוא לא יבוא לספרד?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¡Tienes razón! Él tiene vacaciones en octubre. Lo llamo ahora mismo.",
    "en": "You're right! He has holidays in October. I'll call him right now.",
    "he": "את צודקת! יש לו חופש באוקטובר. אני מתקשרת אליו עכשיו."
   },
   {
    "who": "Marta",
    "t": "Y podrías ayudarle a pagar el billete. Es un buen regalo, ¿no?",
    "en": "And you could help him pay for the ticket. It's a nice present, isn't it?",
    "he": "ואת יכולה לעזור לו לשלם על הכרטיס. זאת מתנה טובה, לא?"
   },
   {
    "who": "Tomer",
    "t": "Sería mejor esperar un poco: ahora estará trabajando.",
    "en": "It would be better to wait a bit: he'll be at work now.",
    "he": "עדיף לחכות קצת: הוא בטח בעבודה עכשיו."
   },
   {
    "who": "Ana",
    "t": "¿Esperar más? ¡No, gracias! Llevo cuatro meses esperando.",
    "en": "Wait any longer? No, thanks! I've been waiting for four months.",
    "he": "לחכות עוד? לא, תודה! אני מחכה כבר ארבעה חודשים."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Ana sad?",
     "he": "למה אנה עצובה?"
    },
    "options": [
     {
      "en": "She has lost her job",
      "he": "היא איבדה את העבודה"
     },
     {
      "en": "Her boss is angry with her",
      "he": "הבוס כועס עליה"
     },
     {
      "en": "She hasn't seen her boyfriend for four months",
      "he": "היא לא ראתה את החבר שלה ארבעה חודשים"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why doesn't Tomer want Ana to go now?",
     "he": "למה תומר לא רוצה שאנה תיסע עכשיו?"
    },
    "options": [
     {
      "en": "It's still very hot in Israel",
      "he": "בישראל עדיין חם מאוד"
     },
     {
      "en": "Tickets are cheaper in spring",
      "he": "הכרטיסים זולים יותר באביב"
     },
     {
      "en": "He wants to go with her",
      "he": "הוא רוצה לנסוע איתה"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "What does Ana decide in the end?",
     "he": "מה אנה מחליטה בסוף?"
    },
    "options": [
     {
      "en": "To wait until spring",
      "he": "לחכות עד האביב"
     },
     {
      "en": "To call her boyfriend right now",
      "he": "להתקשר לחבר שלה עכשיו"
     },
     {
      "en": "To talk to her boss tomorrow",
      "he": "לדבר עם הבוס מחר"
     }
    ],
    "answer": 1,
    "lines": [
     9,
     10,
     13
    ]
   }
  ]
 },
 "es50": {
  "title": {
   "en": "Don't be scared",
   "he": "אל תפחד"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "Gracias por venir, Tomer. Mañana me voy a Barcelona por trabajo. Toma, las llaves de mi casa.",
    "en": "Thanks for coming, Tomer. Tomorrow I'm going to Barcelona for work. Here, the keys to my place.",
    "he": "תודה שבאת, תומר. מחר אני נוסעת לברצלונה בענייני עבודה. הנה, המפתחות של הבית שלי."
   },
   {
    "who": "Tomer",
    "t": "Gracias. ¿Y tu perro? ¿Dónde está?",
    "en": "Thanks. And your dog? Where is he?",
    "he": "תודה. והכלב שלך? איפה הוא?"
   },
   {
    "who": "Ana",
    "t": "En el baño. Es que tiene un poco de miedo de la gente.",
    "en": "In the bathroom. He's a bit scared of people, you see.",
    "he": "בשירותים. הוא קצת מפחד מאנשים."
   },
   {
    "who": "Tomer",
    "t": "¿Miedo? ¿De mí? ¡Pero si yo soy muy simpático!",
    "en": "Scared? Of me? But I'm very nice!",
    "he": "מפחד? ממני? אבל אני ממש נחמד!"
   },
   {
    "who": "Ana",
    "t": "Ya lo sé. Bueno, mira: no lo dejes solo todo el día, y no abras la ventana, que hace frío.",
    "en": "I know. Well, look: don't leave him alone all day, and don't open the window, it's cold.",
    "he": "אני יודעת. טוב, תראה: אל תשאיר אותו לבד כל היום, ואל תפתח את החלון, קר.",
    "hm": "אני יודע. טוב, תראה: אל תשאיר אותו לבד כל היום, ואל תפתח את החלון, קר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. No te preocupes.",
    "en": "OK, OK. Don't worry.",
    "he": "בסדר, בסדר. אל תדאגי."
   },
   {
    "who": "Ana",
    "t": "Y por la noche no hagas ruido, que los vecinos se levantan muy temprano.",
    "en": "And don't make any noise at night: the neighbours get up very early.",
    "he": "ובלילה אל תרעיש, כי השכנים קמים מוקדם מאוד.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Algo más?",
    "en": "Anything else?",
    "he": "עוד משהו?"
   },
   {
    "who": "Ana",
    "t": "Sí: no te olvides de las llaves, y no llegues tarde: a las ocho tiene que comer.",
    "en": "Yes: don't forget the keys, and don't be late: he has to eat at eight.",
    "he": "כן: אל תשכח את המפתחות, ואל תאחר: בשמונה הוא צריך לאכול."
   },
   {
    "who": "Tomer",
    "t": "Vale. ¿Puedo ver al perro ahora?",
    "en": "OK. Can I see the dog now?",
    "he": "בסדר. אפשר לראות את הכלב עכשיו?"
   },
   {
    "who": "Ana",
    "t": "Claro. Pero no lo toques todavía: habla con él un poco primero.",
    "en": "Of course. But don't touch him yet: talk to him a bit first.",
    "he": "בטח. אבל אל תיגע בו עדיין: תדבר איתו קצת קודם."
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. ¿Y cómo se llama?",
    "en": "OK, OK. And what's his name?",
    "he": "בסדר, בסדר. ואיך קוראים לו?"
   },
   {
    "who": "Ana",
    "t": "Se llama Pequeño. Mira, ¡aquí está!",
    "en": "He's called Pequeño, \"Tiny\". Look, here he is!",
    "he": "קוראים לו פקניו, \"קטנצ'יק\". תראה, הנה הוא!"
   },
   {
    "who": "Tomer",
    "t": "¡No me digas! ¿Esto es un perro? ¡Es más grande que yo!",
    "en": "No way! This is a dog? He's bigger than me!",
    "he": "מה את אומרת! זה כלב? הוא יותר גדול ממני!"
   },
   {
    "who": "Ana",
    "t": "Sí, pero no tengas miedo: él tiene más miedo que tú.",
    "en": "Yes, but don't be scared: he's more scared than you.",
    "he": "כן, אבל אל תפחד: הוא מפחד יותר ממך.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where is the dog at first?",
     "he": "איפה הכלב בהתחלה?"
    },
    "options": [
     {
      "en": "In the bathroom",
      "he": "בשירותים"
     },
     {
      "en": "At the window",
      "he": "ליד החלון"
     },
     {
      "en": "With the neighbours",
      "he": "אצל השכנים"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why must Tomer not make noise at night?",
     "he": "למה אסור לתומר להרעיש בלילה?"
    },
    "options": [
     {
      "en": "The dog is scared of noise",
      "he": "הכלב מפחד מרעש"
     },
     {
      "en": "Ana is sleeping",
      "he": "אנה ישנה"
     },
     {
      "en": "The neighbours get up very early",
      "he": "השכנים קמים מוקדם מאוד"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What surprises Tomer at the end?",
     "he": "מה מפתיע את תומר בסוף?"
    },
    "options": [
     {
      "en": "The dog is very small",
      "he": "הכלב קטן מאוד"
     },
     {
      "en": "The dog is bigger than him",
      "he": "הכלב יותר גדול ממנו"
     },
     {
      "en": "Ana isn't going to Barcelona",
      "he": "אנה לא נוסעת לברצלונה"
     }
    ],
    "answer": 1,
    "lines": [
     13
    ]
   }
  ]
 },
 "es51": {
  "title": {
   "en": "Room 801",
   "he": "חדר 801"
  },
  "lines": [
   {
    "who": "Javier",
    "t": "Marta, ¿no tienes calor? Creo que el aire acondicionado no funciona.",
    "en": "Marta, aren't you hot? I think the air conditioning doesn't work.",
    "he": "מרתה, לא חם לך? נדמה לי שהמזגן לא עובד."
   },
   {
    "who": "Marta",
    "t": "¿Calor? ¡Sí, mucho! ¿Y la ventana?",
    "en": "Hot? Yes, very! And the window?",
    "he": "חם? כן, מאוד! והחלון?"
   },
   {
    "who": "Javier",
    "t": "La ventana no cierra, y hay mucho ruido en la calle.",
    "en": "The window won't close, and there's a lot of noise in the street.",
    "he": "החלון לא נסגר, ויש המון רעש ברחוב."
   },
   {
    "who": "Marta",
    "t": "¡Y no hay agua caliente en la ducha! Vamos a hablar con el encargado.",
    "en": "And there's no hot water in the shower! Let's go and talk to the manager.",
    "he": "וגם אין מים חמים במקלחת! בוא נלך לדבר עם האחראי.",
    "use": true
   },
   {
    "who": "Rafa",
    "t": "Buenas noches. Dígame, ¿en qué puedo ayudarle?",
    "en": "Good evening. Yes, how can I help you?",
    "he": "ערב טוב. כן, במה אפשר לעזור?"
   },
   {
    "who": "Marta",
    "t": "Perdone, estamos en la habitación ciento doce. El aire acondicionado no funciona, la ventana no cierra y no hay agua caliente.",
    "en": "Excuse me, we're in room 112. The air conditioning doesn't work, the window won't close and there's no hot water.",
    "he": "סליחה, אנחנו בחדר 112. המזגן לא עובד, החלון לא נסגר ואין מים חמים."
   },
   {
    "who": "Rafa",
    "t": "Lo siento mucho, de verdad.",
    "en": "I'm very sorry, really.",
    "he": "אני מאוד מצטער, באמת."
   },
   {
    "who": "Marta",
    "t": "¿Podría cambiarnos de habitación? Con este calor no podemos dormir.",
    "en": "Could you move us to another room? We can't sleep in this heat.",
    "he": "תוכל להעביר אותנו לחדר אחר? בחום הזה אנחנו לא מצליחים לישון.",
    "use": true
   },
   {
    "who": "Rafa",
    "t": "Lo siento, no nos quedan habitaciones. Bueno… un momento. Hay una, la ochocientos uno: es muy grande y tiene aire acondicionado.",
    "en": "Sorry, we have no rooms left. Well… one moment. There's one, 801: it's very big and it has air conditioning.",
    "he": "מצטער, לא נשארו לנו חדרים. רגע… רגע אחד. יש אחד, 801: הוא גדול מאוד ויש בו מזגן."
   },
   {
    "who": "Marta",
    "t": "¡Muy bien! Nos la quedamos.",
    "en": "Very good! We'll take it.",
    "he": "מצוין! אנחנו לוקחים אותו."
   },
   {
    "who": "Rafa",
    "t": "Pero hay un problema: el ascensor no funciona.",
    "en": "But there's a problem: the lift doesn't work.",
    "he": "אבל יש בעיה: המעלית לא עובדת."
   },
   {
    "who": "Javier",
    "t": "¿Sin ascensor? ¿Hasta el piso ocho? Yo prefiero quedarme en la ciento doce.",
    "en": "With no lift? All the way up to the eighth floor? I'd rather stay in 112.",
    "he": "בלי מעלית? עד הקומה השמינית? אני מעדיף להישאר ב־112.",
    "hf": "בלי מעלית? עד הקומה השמינית? אני מעדיפה להישאר ב־112.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Pues yo me voy a la ochocientos uno. ¡Buenas noches, Javier!",
    "en": "Well, I'm going to 801. Good night, Javier!",
    "he": "ואני הולכת ל־801. לילה טוב, חוויאר!"
   },
   {
    "who": "Javier",
    "t": "¡Buenas noches! Y mañana, si te duele la espalda, ¡no me llames!",
    "en": "Good night! And tomorrow, if your back hurts, don't call me!",
    "he": "לילה טוב! ומחר, אם יכאב לך הגב, אל תתקשרי אליי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is wrong with room 112?",
     "he": "מה לא בסדר בחדר 112?"
    },
    "options": [
     {
      "en": "It is dirty and too small",
      "he": "הוא מלוכלך וקטן מדי"
     },
     {
      "en": "The air conditioning, the window and the hot water",
      "he": "המזגן, החלון והמים החמים"
     },
     {
      "en": "The lift and the television",
      "he": "המעלית והטלוויזיה"
     }
    ],
    "answer": 1,
    "lines": [
     0,
     2,
     3,
     5
    ]
   },
   {
    "q": {
     "en": "What does Rafa say at first?",
     "he": "מה ראפה אומר בהתחלה?"
    },
    "options": [
     {
      "en": "The manager will come tomorrow",
      "he": "האחראי יבוא מחר"
     },
     {
      "en": "Room 801 is very small",
      "he": "חדר 801 קטן מאוד"
     },
     {
      "en": "There are no rooms left",
      "he": "לא נשארו חדרים"
     }
    ],
    "answer": 2,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "Why does Javier stay in room 112?",
     "he": "למה חוויאר נשאר בחדר 112?"
    },
    "options": [
     {
      "en": "Room 801 is eight floors up and the lift doesn't work",
      "he": "חדר 801 בקומה השמינית והמעלית לא עובדת"
     },
     {
      "en": "He likes the noise",
      "he": "הוא אוהב את הרעש"
     },
     {
      "en": "Marta wants to be alone",
      "he": "מרתה רוצה להיות לבד"
     }
    ],
    "answer": 0,
    "lines": [
     8,
     10,
     11
    ]
   }
  ]
 },
 "es52": {
  "title": {
   "en": "A favour for Ana",
   "he": "טובה בשביל אנה"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¡Tomer! ¿Tienes un momento? Te tengo que decir una cosa: ¡mi novio, Noam, viene a Madrid el viernes!",
    "en": "Tomer! Have you got a moment? I have to tell you something: my boyfriend, Noam, is coming to Madrid on Friday!",
    "he": "תומר! יש לך רגע? אני חייבת לספר לך משהו: החבר שלי, נועם, בא למדריד ביום שישי!"
   },
   {
    "who": "Tomer",
    "t": "¡Qué bien! ¿Y cuántos días va a estar aquí contigo?",
    "en": "Great! And how many days is he going to be here with you?",
    "he": "איזה יופי! וכמה ימים הוא יהיה כאן איתך?"
   },
   {
    "who": "Ana",
    "t": "Diez días. Pero necesito que me hagas un favor.",
    "en": "Ten days. But I need you to do me a favour.",
    "he": "עשרה ימים. אבל אני צריכה שתעשה לי טובה."
   },
   {
    "who": "Tomer",
    "t": "Claro, dime. ¿Qué quieres que haga?",
    "en": "Sure, tell me. What do you want me to do?",
    "he": "בטח, תגידי. מה את רוצה שאעשה?"
   },
   {
    "who": "Ana",
    "t": "Está en el aeropuerto a las cinco, y yo trabajo hasta las siete. ¿Puedes ir tú?",
    "en": "He'll be at the airport at five, and I work until seven. Can you go?",
    "he": "הוא יהיה בשדה התעופה בחמש, ואני עובדת עד שבע. אתה יכול לנסוע לשם?"
   },
   {
    "who": "Tomer",
    "t": "¿Otra vez al aeropuerto? Bueno, vale. ¿Quieres que lo lleve a tu casa?",
    "en": "The airport again? Well, OK. Do you want me to take him to your place?",
    "he": "שוב לשדה התעופה? טוב, בסדר. את רוצה שאקח אותו אלייך הביתה?"
   },
   {
    "who": "Ana",
    "t": "Sí, por favor. Y el sábado quiero que vengas a cenar con nosotros. Quiero que lo conozcas bien.",
    "en": "Yes, please. And on Saturday I want you to come to dinner with us. I want you to get to know him well.",
    "he": "כן, בבקשה. ובשבת אני רוצה שתבוא לאכול איתנו ארוחת ערב. אני רוצה שתכיר אותו טוב.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡Claro! ¿Quieres que traiga algo?",
    "en": "Sure! Do you want me to bring anything?",
    "he": "בטח! את רוצה שאביא משהו?"
   },
   {
    "who": "Ana",
    "t": "No hace falta que traigas nada. Pero te pido una cosa: no llegues tarde.",
    "en": "You don't need to bring anything. But I'm asking you one thing: don't be late.",
    "he": "אין צורך שתביא שום דבר. אבל אני מבקשת ממך דבר אחד: אל תאחר.",
    "hm": "אין צורך שתביא שום דבר. אבל אני מבקש ממך דבר אחד: אל תאחר.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Yo? ¡Yo nunca llego tarde! Bueno… solo a veces.",
    "en": "Me? I'm never late! Well… only sometimes.",
    "he": "אני? אני אף פעם לא מאחר! טוב… רק לפעמים."
   },
   {
    "who": "Ana",
    "t": "Ya… Y no lo conoces: es alto, moreno y lleva gafas.",
    "en": "Sure… And you don't know him: he's tall, dark-haired and wears glasses.",
    "he": "כן, בטח… ואתה לא מכיר אותו: הוא גבוה, שחום ומרכיב משקפיים."
   },
   {
    "who": "Tomer",
    "t": "¿Alto, moreno y con gafas? ¡Hay mucha gente así en un aeropuerto, Ana!",
    "en": "Tall, dark and with glasses? There are lots of people like that at an airport, Ana!",
    "he": "גבוה, שחום ועם משקפיים? יש המון אנשים כאלה בשדה תעופה, אנה!"
   },
   {
    "who": "Ana",
    "t": "Vale, vale. Le digo que te llame desde el aeropuerto.",
    "en": "OK, OK. I'll tell him to call you from the airport.",
    "he": "בסדר, בסדר. אגיד לו שיתקשר אליך משדה התעופה.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What favour does Ana need?",
     "he": "איזו טובה אנה צריכה?"
    },
    "options": [
     {
      "en": "Tomer has to cook on Saturday",
      "he": "שתומר יבשל בשבת"
     },
     {
      "en": "Tomer has to look after her dog",
      "he": "שתומר ישמור על הכלב שלה"
     },
     {
      "en": "Tomer has to go to the airport for her boyfriend",
      "he": "שתומר ייסע לשדה התעופה בשביל החבר שלה"
     }
    ],
    "answer": 2,
    "lines": [
     2,
     4
    ]
   },
   {
    "q": {
     "en": "What does Ana ask Tomer not to do?",
     "he": "מה אנה מבקשת מתומר לא לעשות?"
    },
    "options": [
     {
      "en": "To go to the airport",
      "he": "לנסוע לשדה התעופה"
     },
     {
      "en": "To be late",
      "he": "לאחר"
     },
     {
      "en": "To call her at work",
      "he": "להתקשר אליה לעבודה"
     }
    ],
    "answer": 1,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "How will Tomer find Ana's boyfriend?",
     "he": "איך תומר ימצא את החבר של אנה?"
    },
    "options": [
     {
      "en": "Noam will call him from the airport",
      "he": "נועם יתקשר אליו משדה התעופה"
     },
     {
      "en": "Noam will wear a blue shirt",
      "he": "נועם ילבש חולצה כחולה"
     },
     {
      "en": "Ana will go with him",
      "he": "אנה תיסע איתו"
     }
    ],
    "answer": 0,
    "lines": [
     10,
     11,
     12
    ]
   }
  ]
 },
 "es53": {
  "title": {
   "en": "The word that would not come",
   "he": "המילה שלא יצאה"
  },
  "lines": [
   {
    "who": "Rosa",
    "t": "Buenas tardes. ¿Qué buscas?",
    "en": "Good afternoon. What are you looking for?",
    "he": "צהריים טובים. מה אתה מחפש?"
   },
   {
    "who": "Tomer",
    "t": "Hola. Busco una cosa, pero no me sale la palabra.",
    "en": "Hi. I'm looking for something, but the word won't come.",
    "he": "שלום. אני מחפש משהו, אבל המילה לא יוצאת לי.",
    "hf": "שלום. אני מחפשת משהו, אבל המילה לא יוצאת לי.",
    "use": true
   },
   {
    "who": "Rosa",
    "t": "No pasa nada. ¿Cómo es? ¿Para qué sirve?",
    "en": "That's all right. What is it like? What is it for?",
    "he": "לא נורא. איך זה נראה? למה זה משמש?"
   },
   {
    "who": "Tomer",
    "t": "Es una cosa que sirve para abrir botellas de vino. Es pequeña…",
    "en": "It's a thing for opening wine bottles. It's small…",
    "he": "זה דבר שמשמש לפתוח בקבוקי יין. הוא קטן…"
   },
   {
    "who": "Rosa",
    "t": "A ver… ¿Es esto lo que buscas?",
    "en": "Let's see… Is this what you're looking for?",
    "he": "בוא נראה… זה מה שאתה מחפש?"
   },
   {
    "who": "Tomer",
    "t": "No, eso es para abrir cerveza. Lo que necesito es algo para el vino.",
    "en": "No, that's for opening beer. What I need is something for wine.",
    "he": "לא, זה לפתוח בירה. מה שאני צריך זה משהו בשביל יין.",
    "hf": "לא, זה לפתוח בירה. מה שאני צריכה זה משהו בשביל יין.",
    "use": true
   },
   {
    "who": "Rosa",
    "t": "¡Ya sé! Mira, aquí hay dos. ¿Cuál quieres?",
    "en": "I know! Look, there are two here. Which one do you want?",
    "he": "הבנתי! תראה, יש כאן שניים. איזה אתה רוצה?"
   },
   {
    "who": "Tomer",
    "t": "Ese no, el que está a la derecha. Es más bonito.",
    "en": "Not that one, the one on the right. It's nicer.",
    "he": "לא את זה, את זה שמימין. הוא יותר יפה."
   },
   {
    "who": "Rosa",
    "t": "Muy bien. ¿Es para una fiesta?",
    "en": "Very good. Is it for a party?",
    "he": "מצוין. זה בשביל מסיבה?"
   },
   {
    "who": "Tomer",
    "t": "Es para cenar en casa de una amiga. Su novio llegó ayer de Israel.",
    "en": "It's for dinner at a friend's place. Her boyfriend arrived from Israel yesterday.",
    "he": "זה בשביל ארוחת ערב אצל חברה. החבר שלה הגיע אתמול מישראל."
   },
   {
    "who": "Rosa",
    "t": "¿Ana? ¿La chica que vive en el segundo, la del perro grande?",
    "en": "Ana? The girl who lives on the second floor, the one with the big dog?",
    "he": "אנה? הבחורה שגרה בקומה השנייה, זאת עם הכלב הגדול?"
   },
   {
    "who": "Tomer",
    "t": "¡Sí! ¿La conoces?",
    "en": "Yes! Do you know her?",
    "he": "כן! את מכירה אותה?"
   },
   {
    "who": "Rosa",
    "t": "¡Claro! Pues lo que necesitas no es esto: Ana ya tiene tres. ¡Lo que nunca tiene es vino!",
    "en": "Of course! Well, what you need isn't this: Ana already has three. What she never has is wine!",
    "he": "ברור! אז מה שאתה צריך זה לא זה: לאנה כבר יש שלושה. מה שאף פעם אין לה זה יין!",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿En serio? Entonces, ¿dónde está el vino?",
    "en": "Really? So where is the wine?",
    "he": "ברצינות? אז איפה היין?"
   },
   {
    "who": "Rosa",
    "t": "Allí, a la izquierda. El que está en la mesa es muy bueno, y no es caro.",
    "en": "Over there, on the left. The one on the table is very good, and it isn't expensive.",
    "he": "שם, משמאל. זה שעל השולחן טוב מאוד, והוא לא יקר."
   },
   {
    "who": "Tomer",
    "t": "Pues me llevo una botella.",
    "en": "Then I'll take a bottle.",
    "he": "אז אני לוקח בקבוק אחד."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is Tomer looking for?",
     "he": "מה תומר מחפש?"
    },
    "options": [
     {
      "en": "Something to open wine bottles",
      "he": "משהו לפתוח בקבוקי יין"
     },
     {
      "en": "A bottle of beer",
      "he": "בקבוק בירה"
     },
     {
      "en": "A present for Rosa",
      "he": "מתנה לרוזה"
     }
    ],
    "answer": 0,
    "lines": [
     3,
     5
    ]
   },
   {
    "q": {
     "en": "What is it for?",
     "he": "בשביל מה הוא צריך את זה?"
    },
    "options": [
     {
      "en": "A party at work",
      "he": "מסיבה בעבודה"
     },
     {
      "en": "A dinner at a friend's place",
      "he": "ארוחת ערב אצל חברה"
     },
     {
      "en": "A trip to Israel",
      "he": "נסיעה לישראל"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   },
   {
    "q": {
     "en": "Why doesn't Tomer need it, says Rosa?",
     "he": "למה, לפי רוזה, תומר לא צריך את זה?"
    },
    "options": [
     {
      "en": "Ana doesn't drink wine",
      "he": "אנה לא שותה יין"
     },
     {
      "en": "The shop has no more",
      "he": "בחנות לא נשארו"
     },
     {
      "en": "Ana already has three",
      "he": "לאנה כבר יש שלושה"
     }
    ],
    "answer": 2,
    "lines": [
     12
    ]
   }
  ]
 },
 "es54": {
  "title": {
   "en": "Dinner at Ana's",
   "he": "ארוחת ערב אצל אנה"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "¡Tomer! ¡Qué bien que hayas venido! Pasa, pasa.",
    "en": "Tomer! I'm so glad you came! Come in, come in.",
    "he": "תומר! איזה כיף שבאת! תיכנס, תיכנס."
   },
   {
    "who": "Tomer",
    "t": "Hola, Ana. Toma, es para ti. Espero que te guste.",
    "en": "Hi, Ana. Here, this is for you. I hope you like it.",
    "he": "היי אנה. הנה, זה בשבילך. מקווה שזה ימצא חן בעינייך.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¡Una botella de vino! ¡Gracias! Me encanta.",
    "en": "A bottle of wine! Thanks! I love it.",
    "he": "בקבוק יין! תודה! אני מתה על זה."
   },
   {
    "who": "Tomer",
    "t": "Me lo dijo Rosa, la de la tienda: lo que nunca tienes es vino.",
    "en": "Rosa from the shop told me: what you never have is wine.",
    "he": "רוזה מהחנות אמרה לי: מה שאף פעם אין לך זה יין."
   },
   {
    "who": "Ana",
    "t": "¡Es verdad! Mira, este es Noam. Bueno, ya lo conoces.",
    "en": "That's true! Look, this is Noam. Well, you already know him.",
    "he": "נכון! תראה, זה נועם. טוב, אתה כבר מכיר אותו."
   },
   {
    "who": "Noam",
    "t": "¡Hola otra vez, Tomer! Me alegro de verte. ¿Qué tal tu espalda?",
    "en": "Hi again, Tomer! It's good to see you. How's your back?",
    "he": "שלום שוב, תומר! כיף לראות אותך. מה שלום הגב שלך?"
   },
   {
    "who": "Tomer",
    "t": "Mucho mejor, gracias. Ya no me duele.",
    "en": "Much better, thanks. It doesn't hurt any more.",
    "he": "הרבה יותר טוב, תודה. כבר לא כואב לי."
   },
   {
    "who": "Noam",
    "t": "Me alegro de que estés mejor.",
    "en": "I'm glad you're better.",
    "he": "אני שמח שאתה מרגיש טוב יותר."
   },
   {
    "who": "Ana",
    "t": "Marta no puede venir: está enferma. ¡Qué pena que no esté aquí!",
    "en": "Marta can't come: she's ill. What a pity she isn't here!",
    "he": "מרתה לא יכולה לבוא: היא חולה. חבל שהיא לא כאן!",
    "use": true
   },
   {
    "who": "Luis",
    "t": "¡Hola a todos! Siento llegar tarde. Es que había mucho tráfico.",
    "en": "Hi, everyone! Sorry I'm late. There was a lot of traffic.",
    "he": "שלום לכולם! סליחה שאני מאחר. היו המון פקקים.",
    "hf": "שלום לכולם! סליחה שאני מאחרת. היו המון פקקים.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Siempre hay mucho tráfico cuando vienes tú, Luis. Bueno, ¿y la tortilla?",
    "en": "There's always a lot of traffic when you come, Luis. Well, and the tortilla?",
    "he": "תמיד יש פקקים כשאתה בא, לואיס. נו, והטורטייה?"
   },
   {
    "who": "Luis",
    "t": "¿La tortilla? Está… en mi casa, en la mesa.",
    "en": "The tortilla? It's… at my place, on the table.",
    "he": "הטורטייה? היא… בבית שלי, על השולחן."
   },
   {
    "who": "Ana",
    "t": "¡Luis! Me molesta que siempre te olvides de todo.",
    "en": "Luis! It annoys me that you always forget everything.",
    "he": "לואיס! מעצבן אותי שאתה תמיד שוכח הכול.",
    "use": true
   },
   {
    "who": "Noam",
    "t": "No pasa nada. ¡Tenemos vino!",
    "en": "Never mind. We've got wine!",
    "he": "לא נורא. יש לנו יין!"
   },
   {
    "who": "Ana",
    "t": "Bueno, pues a la mesa. Espero que os guste: he hecho pollo con verduras.",
    "en": "Well then, to the table. I hope you like it: I've made chicken with vegetables.",
    "he": "טוב, אז לשולחן. אני מקווה שתאהבו: הכנתי עוף עם ירקות."
   },
   {
    "who": "Luis",
    "t": "¡Qué bien! Me alegro de haber venido.",
    "en": "Great! I'm glad I came.",
    "he": "איזה יופי! אני שמח שבאתי."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Tomer bring?",
     "he": "מה תומר מביא?"
    },
    "options": [
     {
      "en": "A tortilla",
      "he": "טורטייה"
     },
     {
      "en": "A bottle of wine",
      "he": "בקבוק יין"
     },
     {
      "en": "Something to open bottles",
      "he": "משהו לפתוח בקבוקים"
     }
    ],
    "answer": 1,
    "lines": [
     1,
     2,
     3
    ]
   },
   {
    "q": {
     "en": "Why isn't Marta at the dinner?",
     "he": "למה מרתה לא בארוחה?"
    },
    "options": [
     {
      "en": "She's ill",
      "he": "היא חולה"
     },
     {
      "en": "She's working",
      "he": "היא עובדת"
     },
     {
      "en": "There was a lot of traffic",
      "he": "היו הרבה פקקים"
     }
    ],
    "answer": 0,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "What has Luis forgotten?",
     "he": "מה לואיס שכח?"
    },
    "options": [
     {
      "en": "The wine",
      "he": "את היין"
     },
     {
      "en": "The keys",
      "he": "את המפתחות"
     },
     {
      "en": "The tortilla",
      "he": "את הטורטייה"
     }
    ],
    "answer": 2,
    "lines": [
     10,
     11,
     12
    ]
   }
  ]
 },
 "es55": {
  "title": {
   "en": "The weekend in Valencia",
   "he": "סוף השבוע בוולנסיה"
  },
  "lines": [
   {
    "who": "Marta",
    "t": "¡Hola, Tomer! ¿Qué tal el fin de semana en Valencia?",
    "en": "Hi, Tomer! How was the weekend in Valencia?",
    "he": "היי תומר! איך היה סוף השבוע בוולנסיה?"
   },
   {
    "who": "Tomer",
    "t": "¡Qué viaje! El sábado, cuando llegamos a la estación, el tren ya había salido.",
    "en": "What a trip! On Saturday, when we got to the station, the train had already left.",
    "he": "איזו נסיעה! בשבת, כשהגענו לתחנה, הרכבת כבר יצאה.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿En serio? ¿Por qué?",
    "en": "Really? Why?",
    "he": "ברצינות? למה?"
   },
   {
    "who": "Tomer",
    "t": "Porque Noam se había dejado el móvil en casa de Ana, y tuvimos que volver.",
    "en": "Because Noam had left his phone at Ana's, and we had to go back.",
    "he": "כי נועם השאיר את הנייד בבית של אנה, והיינו צריכים לחזור.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¿Y entonces?",
    "en": "And then?",
    "he": "ואז?"
   },
   {
    "who": "Tomer",
    "t": "Tuvimos que esperar tres horas en la estación. Llegamos a Valencia a las once de la noche.",
    "en": "We had to wait three hours at the station. We got to Valencia at eleven at night.",
    "he": "היינו צריכים לחכות שלוש שעות בתחנה. הגענו לוולנסיה באחת־עשרה בלילה."
   },
   {
    "who": "Marta",
    "t": "Bueno, pero Valencia es muy bonita, ¿no? ¿Habías estado antes?",
    "en": "Well, but Valencia is very pretty, isn't it? Had you been there before?",
    "he": "טוב, אבל ולנסיה מאוד יפה, לא? היית שם לפני כן?"
   },
   {
    "who": "Tomer",
    "t": "Yo sí, de pequeño. Pero Noam no había estado nunca. Ana había reservado un hotel muy bonito, cerca de la playa.",
    "en": "I had, as a kid. But Noam had never been. Ana had booked a very nice hotel, near the beach.",
    "he": "אני כן, כשהייתי קטן. אבל נועם אף פעם לא היה שם. אנה הזמינה מלון מאוד יפה, ליד הים."
   },
   {
    "who": "Marta",
    "t": "¡Qué bien!",
    "en": "Great!",
    "he": "איזה יופי!"
   },
   {
    "who": "Tomer",
    "t": "Sí, pero cuando llegamos al hotel, ya no había habitaciones: habían cancelado la reserva porque era muy tarde.",
    "en": "Yes, but when we got to the hotel, there were no rooms left: they had cancelled the booking because it was very late.",
    "he": "כן, אבל כשהגענו למלון, כבר לא היו חדרים: ביטלו את ההזמנה כי היה מאוד מאוחר."
   },
   {
    "who": "Marta",
    "t": "¡No me digas! ¿Y qué pasó después?",
    "en": "No way! And what happened next?",
    "he": "מה אתה אומר! ומה קרה אחר כך?"
   },
   {
    "who": "Tomer",
    "t": "Fuimos a casa de una amiga de Ana. Nunca había comido tanto.",
    "en": "We went to a friend of Ana's. I had never eaten so much.",
    "he": "הלכנו לחברה של אנה. אף פעם לא אכלתי כל כך הרבה.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "¡Pues al final fue un buen fin de semana!",
    "en": "Well, in the end it was a good weekend!",
    "he": "אז בסוף זה היה סוף שבוע טוב!"
   },
   {
    "who": "Tomer",
    "t": "Sí… Pero el domingo, cuando llegamos a la estación, ¡el tren ya había salido otra vez!",
    "en": "Yes… But on Sunday, when we got to the station, the train had already left again!",
    "he": "כן… אבל ביום ראשון, כשהגענו לתחנה, הרכבת שוב כבר יצאה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why did they miss the train on Saturday?",
     "he": "למה הם פספסו את הרכבת בשבת?"
    },
    "options": [
     {
      "en": "There was a lot of traffic",
      "he": "היו הרבה פקקים"
     },
     {
      "en": "Tomer got up very late",
      "he": "תומר קם מאוד מאוחר"
     },
     {
      "en": "Noam had left his phone at Ana's",
      "he": "נועם השאיר את הנייד אצל אנה"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why was there no room at the hotel?",
     "he": "למה לא היה חדר במלון?"
    },
    "options": [
     {
      "en": "The booking had been cancelled because they were very late",
      "he": "ביטלו את ההזמנה כי הם הגיעו מאוד מאוחר"
     },
     {
      "en": "Ana had not booked",
      "he": "אנה לא הזמינה"
     },
     {
      "en": "The hotel was closed",
      "he": "המלון היה סגור"
     }
    ],
    "answer": 0,
    "lines": [
     9
    ]
   },
   {
    "q": {
     "en": "What happened on Sunday?",
     "he": "מה קרה ביום ראשון?"
    },
    "options": [
     {
      "en": "They stayed at the beach",
      "he": "הם נשארו בים"
     },
     {
      "en": "They missed the train again",
      "he": "הם שוב פספסו את הרכבת"
     },
     {
      "en": "They slept at a friend of Ana's",
      "he": "הם ישנו אצל חברה של אנה"
     }
    ],
    "answer": 1,
    "lines": [
     13
    ]
   }
  ]
 },
 "es56": {
  "title": {
   "en": "Fifteen days in December",
   "he": "חמישה־עשר יום בדצמבר"
  },
  "lines": [
   {
    "who": "Noam",
    "t": "Bueno, mañana me voy. Ana, ¿por qué no vienes tú a Israel en diciembre?",
    "en": "Well, tomorrow I'm off. Ana, why don't you come to Israel in December?",
    "he": "טוב, מחר אני נוסע. אנה, למה שלא תבואי לישראל בדצמבר?"
   },
   {
    "who": "Ana",
    "t": "¿En diciembre? No creo que pueda: en diciembre tengo mucho trabajo.",
    "en": "In December? I don't think I can: I have a lot of work in December.",
    "he": "בדצמבר? לא נראה לי שאוכל: בדצמבר יש לי המון עבודה."
   },
   {
    "who": "Noam",
    "t": "Solo quince días. ¿Y tú qué opinas, Tomer?",
    "en": "Just fifteen days. And what's your view, Tomer?",
    "he": "רק חמישה־עשר יום. ומה דעתך, תומר?"
   },
   {
    "who": "Tomer",
    "t": "Creo que es una buena idea. En diciembre en Tel Aviv no hace frío, y hace sol.",
    "en": "I think it's a good idea. In December it isn't cold in Tel Aviv, and it's sunny.",
    "he": "אני חושב שזה רעיון טוב. בדצמבר בתל אביב לא קר, ויש שמש.",
    "hf": "אני חושבת שזה רעיון טוב. בדצמבר בתל אביב לא קר, ויש שמש.",
    "use": true
   },
   {
    "who": "Marta",
    "t": "Pues yo no lo veo así. Ana todavía no habla hebreo muy bien.",
    "en": "Well, I don't see it that way. Ana doesn't speak Hebrew very well yet.",
    "he": "ואני לא רואה את זה ככה. אנה עוד לא מדברת עברית כל כך טוב."
   },
   {
    "who": "Ana",
    "t": "¡Oye! Llevo un año estudiando hebreo.",
    "en": "Hey! I've been studying Hebrew for a year.",
    "he": "היי! אני לומדת עברית כבר שנה."
   },
   {
    "who": "Marta",
    "t": "Ya, pero no creo que sea fácil. ¿Y el trabajo? ¿Y el perro?",
    "en": "Sure, but I don't think it'll be easy. And work? And the dog?",
    "he": "כן, אבל לא נראה לי שזה יהיה קל. ומה עם העבודה? ומה עם הכלב?",
    "use": true
   },
   {
    "who": "Noam",
    "t": "Depende de lo que quieras, Ana. ¿Quieres venir o no?",
    "en": "It depends on what you want, Ana. Do you want to come or not?",
    "he": "תלוי מה את רוצה, אנה. את רוצה לבוא או לא?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "Quiero ir, claro. Pero no creo que mi jefe esté de acuerdo.",
    "en": "I want to go, of course. But I don't think my boss will agree.",
    "he": "ברור שאני רוצה לנסוע. אבל לא נראה לי שהבוס שלי יסכים.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Puede que tengas razón, pero podrías hablar con él.",
    "en": "You may be right, but you could talk to him.",
    "he": "יכול להיות שאת צודקת, אבל היית יכולה לדבר איתו.",
    "use": true
   },
   {
    "who": "Noam",
    "t": "¡Eso es! Y Pequeño se puede quedar con Tomer, como cuando fuiste a Barcelona.",
    "en": "That's it! And Pequeño can stay with Tomer, like when you went to Barcelona.",
    "he": "בדיוק! ופקניו יכול להישאר עם תומר, כמו כשנסעת לברצלונה."
   },
   {
    "who": "Tomer",
    "t": "¿Yo? Bueno… tampoco es para tanto. Pequeño ya me conoce.",
    "en": "Me? Well… it's not that big a deal. Pequeño knows me already.",
    "he": "אני? טוב… זה לא כזה נורא. פקניו כבר מכיר אותי."
   },
   {
    "who": "Marta",
    "t": "Pues yo creo que Pequeño no está de acuerdo. ¡Mira qué cara pone!",
    "en": "Well, I think Pequeño doesn't agree. Look at the face he's making!",
    "he": "ואני חושבת שפקניו לא מסכים. תראו איזה פרצוף הוא עושה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Noam suggest?",
     "he": "מה נועם מציע?"
    },
    "options": [
     {
      "en": "That Tomer goes to Israel with him",
      "he": "שתומר ייסע איתו לישראל"
     },
     {
      "en": "That Ana takes a holiday in Barcelona",
      "he": "שאנה תיקח חופשה בברצלונה"
     },
     {
      "en": "That Ana comes to Israel in December",
      "he": "שאנה תבוא לישראל בדצמבר"
     }
    ],
    "answer": 2,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "Why does Marta not think it is a good idea?",
     "he": "למה מרתה חושבת שזה לא רעיון טוב?"
    },
    "options": [
     {
      "en": "Ana doesn't speak Hebrew very well yet",
      "he": "אנה עוד לא מדברת עברית טוב"
     },
     {
      "en": "It's cold in Tel Aviv in December",
      "he": "בתל אביב קר בדצמבר"
     },
     {
      "en": "Ana doesn't have any money",
      "he": "לאנה אין כסף"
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
     "en": "Who would look after the dog?",
     "he": "מי ישמור על הכלב?"
    },
    "options": [
     {
      "en": "Marta",
      "he": "מרתה"
     },
     {
      "en": "Tomer",
      "he": "תומר"
     },
     {
      "en": "Ana's boss",
      "he": "הבוס של אנה"
     }
    ],
    "answer": 1,
    "lines": [
     10,
     11
    ]
   }
  ]
 },
 "es57": {
  "title": {
   "en": "Who said what?",
   "he": "מי אמר מה?"
  },
  "lines": [
   {
    "who": "Luis",
    "t": "Tomer, ¿sabes lo de Ana? Rosa, la de la tienda, me dijo que se iba a Israel para siempre.",
    "en": "Tomer, have you heard about Ana? Rosa from the shop told me she was going to Israel for good.",
    "he": "תומר, שמעת על אנה? רוזה מהחנות אמרה לי שהיא נוסעת לישראל לתמיד."
   },
   {
    "who": "Tomer",
    "t": "¿Qué? ¿Cuándo te lo dijo?",
    "en": "What? When did she tell you?",
    "he": "מה? מתי היא אמרה לך?"
   },
   {
    "who": "Luis",
    "t": "Ayer, en la tienda. Me dijo que Ana estaba muy triste sin Noam.",
    "en": "Yesterday, in the shop. She told me Ana was very sad without Noam.",
    "he": "אתמול, בחנות. היא אמרה לי שאנה מאוד עצובה בלי נועם.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¡No me digas! ¿Y su trabajo? ¿Y Pequeño?",
    "en": "No way! And her job? And Pequeño?",
    "he": "מה אתה אומר! ומה עם העבודה שלה? ומה עם פקניו?"
   },
   {
    "who": "Luis",
    "t": "No lo sé. Pregúntale a ella: mira, ahí viene.",
    "en": "I don't know. Ask her: look, here she comes.",
    "he": "אני לא יודע. תשאל אותה: תראה, הנה היא באה."
   },
   {
    "who": "Ana",
    "t": "Hola, Tomer. Hola, Luis. ¿Qué os pasa?",
    "en": "Hi, Tomer. Hi, Luis. What's up with you two?",
    "he": "היי תומר. היי לואיס. מה קרה לכם?"
   },
   {
    "who": "Tomer",
    "t": "Ana, Luis dice que te vas a Israel para siempre. ¿Es verdad?",
    "en": "Ana, Luis says you're going to Israel for good. Is it true?",
    "he": "אנה, לואיס אומר שאת נוסעת לישראל לתמיד. זה נכון?",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¡No, no! Le dije a Rosa que iba a Israel en diciembre. Solo quince días.",
    "en": "No, no! I told Rosa I was going to Israel in December. Just fifteen days.",
    "he": "לא, לא! אמרתי לרוזה שאני נוסעת לישראל בדצמבר. רק חמישה־עשר יום.",
    "hm": "לא, לא! אמרתי לרוזה שאני נוסע לישראל בדצמבר. רק חמישה־עשר יום.",
    "use": true
   },
   {
    "who": "Luis",
    "t": "Pues yo le pregunté si era verdad, y me dijo que sí.",
    "en": "Well, I asked her if it was true, and she said yes.",
    "he": "אבל אני שאלתי אותה אם זה נכון, והיא אמרה שכן.",
    "use": true
   },
   {
    "who": "Ana",
    "t": "¡Rosa! Ahora mismo voy a hablar con ella.",
    "en": "Rosa! I'm going to talk to her right now.",
    "he": "רוזה! אני הולכת לדבר איתה עכשיו."
   },
   {
    "who": "Ana",
    "t": "Y otra cosa, Tomer: Noam me preguntó si venías tú también.",
    "en": "And another thing, Tomer: Noam asked me if you were coming too.",
    "he": "ועוד דבר, תומר: נועם שאל אותי אם גם אתה בא.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Yo? Dile que no puedo. Si yo me voy, ¿quién se va a quedar con Pequeño?",
    "en": "Me? Tell him I can't. If I go, who's going to stay with Pequeño?",
    "he": "אני? תגידי לו שאני לא יכול. אם אני נוסע, מי יישאר עם פקניו?"
   },
   {
    "who": "Ana",
    "t": "Pues… eso te iba a preguntar yo.",
    "en": "Well… that was what I was going to ask you.",
    "he": "נו… את זה בדיוק התכוונתי לשאול אותך."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Rosa tell Luis?",
     "he": "מה רוזה אמרה ללואיס?"
    },
    "options": [
     {
      "en": "That Ana had a new job",
      "he": "שלאנה יש עבודה חדשה"
     },
     {
      "en": "That Ana was going to Israel for good",
      "he": "שאנה נוסעת לישראל לתמיד"
     },
     {
      "en": "That Noam was coming back to Madrid",
      "he": "שנועם חוזר למדריד"
     }
    ],
    "answer": 1,
    "lines": [
     0
    ]
   },
   {
    "q": {
     "en": "What is Ana really going to do?",
     "he": "מה אנה באמת עומדת לעשות?"
    },
    "options": [
     {
      "en": "Go to live in Israel",
      "he": "לעבור לגור בישראל"
     },
     {
      "en": "Go to Barcelona for work",
      "he": "לנסוע לברצלונה בענייני עבודה"
     },
     {
      "en": "Go to Israel for fifteen days in December",
      "he": "לנסוע לישראל לחמישה־עשר יום בדצמבר"
     }
    ],
    "answer": 2,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "What was Ana going to ask Tomer?",
     "he": "מה אנה התכוונה לשאול את תומר?"
    },
    "options": [
     {
      "en": "To look after Pequeño",
      "he": "לשמור על פקניו"
     },
     {
      "en": "To come to Israel with her",
      "he": "לבוא איתה לישראל"
     },
     {
      "en": "To call Marta",
      "he": "להתקשר למרתה"
     }
    ],
    "answer": 0,
    "lines": [
     11,
     12
    ]
   }
  ]
 },
 "es58": {
  "title": {
   "en": "Fifteen days with Pequeño",
   "he": "חמישה־עשר יום עם פקניו"
  },
  "lines": [
   {
    "who": "Ana",
    "t": "Tomer, mañana me voy muy temprano. Te dejo la llave para que puedas entrar.",
    "en": "Tomer, I'm leaving very early tomorrow. I'll leave you the key so you can get in.",
    "he": "תומר, מחר אני נוסעת מוקדם מאוד. אני משאירה לך את המפתח כדי שתוכל להיכנס."
   },
   {
    "who": "Tomer",
    "t": "Vale. ¿Y cuándo vuelves?",
    "en": "OK. And when are you coming back?",
    "he": "בסדר. ומתי את חוזרת?"
   },
   {
    "who": "Ana",
    "t": "El día veinte. Cuando vuelva, te invito a cenar.",
    "en": "On the twentieth. When I'm back, dinner's on me.",
    "he": "בעשרים בחודש. כשאחזור, אני מזמינה אותך לארוחת ערב.",
    "hm": "בעשרים בחודש. כשאחזור, אני מזמין אותך לארוחת ערב.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Me parece bien. ¿Y qué tengo que hacer con Pequeño?",
    "en": "Sounds good. And what do I have to do with Pequeño?",
    "he": "נשמע טוב. ומה אני צריך לעשות עם פקניו?"
   },
   {
    "who": "Ana",
    "t": "Cuando llegues por la mañana, le das de comer. Después sales con él a la calle.",
    "en": "When you get there in the morning, you feed him. Then you take him out.",
    "he": "כשתגיע בבוקר, תאכיל אותו. אחר כך תצא איתו החוצה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Y por la noche?",
    "en": "And in the evening?",
    "he": "ובערב?"
   },
   {
    "who": "Ana",
    "t": "Igual. Y no te vayas hasta que termine de comer: si no, se pone muy triste.",
    "en": "The same. And don't leave until he's finished eating: otherwise he gets very sad.",
    "he": "אותו דבר. ואל תלך עד שהוא יסיים לאכול: אחרת הוא נעשה מאוד עצוב.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Vale, vale. ¿Algo más?",
    "en": "OK, OK. Anything else?",
    "he": "בסדר, בסדר. עוד משהו?"
   },
   {
    "who": "Ana",
    "t": "Sí: en cuanto llegue a Tel Aviv, te escribo. Y si pasa algo, llámame.",
    "en": "Yes: as soon as I get to Tel Aviv, I'll text you. And if anything happens, call me.",
    "he": "כן: ברגע שאגיע לתל אביב, אכתוב לך. ואם קורה משהו, תתקשר אליי.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Muy bien. Y avísame cuando estés en casa de Noam, para que yo sepa que estás bien.",
    "en": "Fine. And let me know when you're at Noam's, so that I know you're OK.",
    "he": "מצוין. ותודיעי לי כשתהיי אצל נועם, כדי שאדע שאת בסדר."
   },
   {
    "who": "Ana",
    "t": "Gracias, Tomer. Y una cosa más: no pierdas la llave, que no tengo otra.",
    "en": "Thanks, Tomer. And one more thing: don't lose the key, I haven't got another one.",
    "he": "תודה, תומר. ועוד דבר אחד: אל תאבד את המפתח, כי אין לי עוד אחד."
   },
   {
    "who": "Tomer",
    "t": "¿Yo? ¡Claro que no! Ya me conoces.",
    "en": "Me? Of course not! You know me.",
    "he": "אני? ברור שלא! את מכירה אותי."
   },
   {
    "who": "Ana",
    "t": "Sí… por eso te lo digo.",
    "en": "Yes… that's why I'm telling you.",
    "he": "כן… בגלל זה אני אומרת לך."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "When is Ana coming back?",
     "he": "מתי אנה חוזרת?"
    },
    "options": [
     {
      "en": "On the twentieth",
      "he": "בעשרים בחודש"
     },
     {
      "en": "On the fifteenth",
      "he": "בחמישה־עשר בחודש"
     },
     {
      "en": "In January",
      "he": "בינואר"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What must Tomer not do?",
     "he": "מה אסור לתומר לעשות?"
    },
    "options": [
     {
      "en": "Take Pequeño out",
      "he": "להוציא את פקניו החוצה"
     },
     {
      "en": "Call Ana in Tel Aviv",
      "he": "להתקשר לאנה בתל אביב"
     },
     {
      "en": "Leave before Pequeño has finished eating",
      "he": "ללכת לפני שפקניו מסיים לאכול"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why does Ana tell Tomer not to lose the key?",
     "he": "למה אנה אומרת לתומר לא לאבד את המפתח?"
    },
    "options": [
     {
      "en": "Noam needs it",
      "he": "נועם צריך אותו"
     },
     {
      "en": "She hasn't got another one",
      "he": "אין לה עוד אחד"
     },
     {
      "en": "It also opens Marta's flat",
      "he": "הוא פותח גם את הדירה של מרתה"
     }
    ],
    "answer": 1,
    "lines": [
     10
    ]
   }
  ]
 },
 "es59": {
  "title": {
   "en": "A very bad day",
   "he": "יום ממש רע"
  },
  "lines": [
   {
    "who": "Lucía",
    "t": "Buenas tardes. Pase y siéntese, por favor. ¿Qué le ha pasado?",
    "en": "Good afternoon. Come in and sit down, please. What happened to you?",
    "he": "צהריים טובים. היכנס ושב, בבקשה. מה קרה לך?"
   },
   {
    "who": "Tomer",
    "t": "Me han robado la cartera en el metro.",
    "en": "My wallet has been stolen on the metro.",
    "he": "גנבו לי את הארנק במטרו.",
    "use": true
   },
   {
    "who": "Lucía",
    "t": "Lo siento. ¿Y cuándo pasó?",
    "en": "I'm sorry. And when did it happen?",
    "he": "אני מצטערת. ומתי זה קרה?"
   },
   {
    "who": "Tomer",
    "t": "Hace una hora. Había mucha gente, y cuando salí del metro, ya no tenía la cartera.",
    "en": "An hour ago. There were lots of people, and when I got off the metro, I didn't have my wallet any more.",
    "he": "לפני שעה. היו המון אנשים, וכשיצאתי מהמטרו, הארנק כבר לא היה אצלי.",
    "use": true
   },
   {
    "who": "Lucía",
    "t": "¿Y qué tenía en la cartera?",
    "en": "And what did you have in the wallet?",
    "he": "ומה היה לך בארנק?"
   },
   {
    "who": "Tomer",
    "t": "La tarjeta, cincuenta euros… ¡y la llave de una amiga! Y su perro tiene que comer a las ocho.",
    "en": "My card, fifty euros… and a friend's key! And her dog has to eat at eight.",
    "he": "הכרטיס, חמישים אירו… והמפתח של חברה! והכלב שלה צריך לאכול בשמונה."
   },
   {
    "who": "Lucía",
    "t": "No se preocupe. ¿Por qué no llama a su amiga?",
    "en": "Don't worry. Why don't you call your friend?",
    "he": "אל תדאג. למה שלא תתקשר לחברה שלך?"
   },
   {
    "who": "Tomer",
    "t": "No puedo: se me ha roto el móvil. Y mi amiga está en Israel.",
    "en": "I can't: my phone has broken. And my friend is in Israel.",
    "he": "אני לא יכול: נשבר לי הנייד. והחברה שלי בישראל.",
    "hf": "אני לא יכולה: נשבר לי הנייד. והחברה שלי בישראל.",
    "use": true
   },
   {
    "who": "Lucía",
    "t": "¿Y no hay otra llave?",
    "en": "And isn't there another key?",
    "he": "ואין מפתח נוסף?"
   },
   {
    "who": "Tomer",
    "t": "No. Ella me dijo que no tenía otra.",
    "en": "No. She told me she didn't have another one.",
    "he": "לא. היא אמרה לי שאין לה עוד אחד."
   },
   {
    "who": "Rosa",
    "t": "¡Tomer! ¿Qué haces aquí? ¿Estás bien?",
    "en": "Tomer! What are you doing here? Are you OK?",
    "he": "תומר! מה אתה עושה פה? אתה בסדר?"
   },
   {
    "who": "Tomer",
    "t": "Fatal, Rosa. Vengo de la comisaría: me han robado la cartera, se me ha roto el móvil y no puedo entrar en casa de Ana. ¡Y Pequeño no ha comido!",
    "en": "Awful, Rosa. I've just come from the police station: my wallet's been stolen, my phone has broken and I can't get into Ana's place. And Pequeño hasn't eaten!",
    "he": "נורא, רוזה. אני בא עכשיו מתחנת המשטרה: גנבו לי את הארנק, נשבר לי הנייד ואני לא יכול להיכנס לבית של אנה. ופקניו לא אכל!"
   },
   {
    "who": "Rosa",
    "t": "¡No pasa nada! Ana me dio otra llave. Me dijo que era para ti.",
    "en": "Never mind! Ana gave me another key. She told me it was for you.",
    "he": "לא נורא! אנה נתנה לי עוד מפתח. היא אמרה לי שהוא בשבילך.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "¿Para mí? ¿Y por qué no me lo dijo?",
    "en": "For me? So why didn't she tell me?",
    "he": "בשבילי? אז למה היא לא אמרה לי?"
   },
   {
    "who": "Rosa",
    "t": "Porque te conoce, Tomer.",
    "en": "Because she knows you, Tomer.",
    "he": "כי היא מכירה אותך, תומר."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where was Tomer's wallet stolen?",
     "he": "איפה גנבו לתומר את הארנק?"
    },
    "options": [
     {
      "en": "In Rosa's shop",
      "he": "בחנות של רוזה"
     },
     {
      "en": "At the police station",
      "he": "בתחנת המשטרה"
     },
     {
      "en": "On the metro",
      "he": "במטרו"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why can't Tomer call Ana?",
     "he": "למה תומר לא יכול להתקשר לאנה?"
    },
    "options": [
     {
      "en": "He doesn't have her number",
      "he": "אין לו את המספר שלה"
     },
     {
      "en": "His phone has broken",
      "he": "הנייד שלו נשבר"
     },
     {
      "en": "She doesn't answer the phone",
      "he": "היא לא עונה לטלפון"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Who has another key?",
     "he": "למי יש עוד מפתח?"
    },
    "options": [
     {
      "en": "Rosa",
      "he": "לרוזה"
     },
     {
      "en": "Lucía",
      "he": "ללוסיה"
     },
     {
      "en": "Marta",
      "he": "למרתה"
     }
    ],
    "answer": 0,
    "lines": [
     12
    ]
   }
  ]
 },
 "es60": {
  "title": {
   "en": "Two minutes about Madrid",
   "he": "שתי דקות על מדריד"
  },
  "lines": [
   {
    "who": "Sofía",
    "t": "Buenos días, Tomer. Siéntese, por favor. Primera pregunta: ¿qué tal la vida en Madrid? Tiene dos minutos.",
    "en": "Good morning, Tomer. Have a seat, please. First question: how is life in Madrid? You have two minutes.",
    "he": "בוקר טוב, תומר. שב, בבקשה. שאלה ראשונה: איך החיים במדריד? יש לך שתי דקות."
   },
   {
    "who": "Tomer",
    "t": "Bueno, le voy a contar cómo llegué a España.",
    "en": "Well, let me tell you how I came to Spain.",
    "he": "טוב, אספר לך איך הגעתי לספרד."
   },
   {
    "who": "Tomer",
    "t": "Llegué a Madrid hace un año, para trabajar en una empresa pequeña.",
    "en": "I came to Madrid a year ago, to work for a small company.",
    "he": "הגעתי למדריד לפני שנה, כדי לעבוד בחברה קטנה.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Al principio no entendía nada. Hablaba muy poco, así que escuchaba mucho.",
    "en": "At first I didn't understand a thing. I spoke very little, so I listened a lot.",
    "he": "בהתחלה לא הבנתי כלום. דיברתי מעט מאוד, אז הקשבתי הרבה."
   },
   {
    "who": "Tomer",
    "t": "Por un lado, Madrid me gustó mucho desde el primer día: hay mucha vida en la calle.",
    "en": "On the one hand, I liked Madrid a lot from the first day: there is a lot of life in the streets.",
    "he": "מצד אחד, מדריד מצאה חן בעיניי מאוד מהיום הראשון: יש הרבה חיים ברחוב."
   },
   {
    "who": "Tomer",
    "t": "Por otro lado, echo de menos a mi familia y la playa de Tel Aviv.",
    "en": "On the other hand, I miss my family and the beach in Tel Aviv.",
    "he": "מצד שני, אני מתגעגע למשפחה שלי ולים של תל אביב.",
    "hf": "מצד שני, אני מתגעגעת למשפחה שלי ולים של תל אביב.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Además, los pisos aquí son muy caros. Eso es lo malo de Madrid.",
    "en": "What's more, flats here are very expensive. That's the bad thing about Madrid.",
    "he": "חוץ מזה, הדירות כאן מאוד יקרות. זה מה שרע במדריד."
   },
   {
    "who": "Tomer",
    "t": "Sin embargo, tengo muy buenos amigos: Marta, Luis, Ana… y Pequeño, el perro de Ana.",
    "en": "However, I have very good friends: Marta, Luis, Ana… and Pequeño, Ana's dog.",
    "he": "עם זאת, יש לי חברים טובים מאוד: מרתה, לואיס, אנה… ופקניו, הכלב של אנה."
   },
   {
    "who": "Tomer",
    "t": "Lo bueno es que ahora me defiendo, y cada vez hablo mejor.",
    "en": "The good thing is that now I get by, and I speak better and better.",
    "he": "מה שטוב זה שעכשיו אני מסתדר, ואני מדבר יותר ויותר טוב.",
    "hf": "מה שטוב זה שעכשיו אני מסתדרת, ואני מדברת יותר ויותר טוב.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "Pero todavía me cuesta hablar por teléfono.",
    "en": "But I still find it hard to talk on the phone.",
    "he": "אבל עדיין קשה לי לדבר בטלפון.",
    "use": true
   },
   {
    "who": "Tomer",
    "t": "En general, estoy muy contento. Para mí, lo mejor de Madrid es la gente.",
    "en": "All in all, I'm very happy. For me, the best thing about Madrid is the people.",
    "he": "בסך הכול, אני מאוד מרוצה. מבחינתי, הדבר הכי טוב במדריד זה האנשים.",
    "use": true
   },
   {
    "who": "Sofía",
    "t": "Muy bien. ¿Y qué es lo que menos le gusta?",
    "en": "Very good. And what do you like least?",
    "he": "טוב מאוד. ומה הכי פחות מוצא חן בעיניך?"
   },
   {
    "who": "Tomer",
    "t": "Lo que menos me gusta es el metro a las ocho de la mañana. ¡Hay tanta gente!",
    "en": "What I like least is the metro at eight in the morning. There are so many people!",
    "he": "מה שהכי פחות מוצא חן בעיניי זה המטרו בשמונה בבוקר. יש כל כך הרבה אנשים!"
   },
   {
    "who": "Sofía",
    "t": "Muy bien. Su español es muy bueno.",
    "en": "Very good. Your Spanish is very good.",
    "he": "טוב מאוד. הספרדית שלך טובה מאוד."
   },
   {
    "who": "Tomer",
    "t": "¿En serio? Gracias. Pues al principio no entendía nada…",
    "en": "Really? Thanks. Well, at first I didn't understand a thing…",
    "he": "באמת? תודה. כי בהתחלה לא הבנתי כלום…"
   },
   {
    "who": "Sofía",
    "t": "Ya lo sé. Ya me lo ha dicho dos veces.",
    "en": "I know. You've already told me twice.",
    "he": "אני יודעת. כבר אמרת לי את זה פעמיים."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "When did Tomer come to Madrid?",
     "he": "מתי תומר הגיע למדריד?"
    },
    "options": [
     {
      "en": "Two years ago",
      "he": "לפני שנתיים"
     },
     {
      "en": "A year ago",
      "he": "לפני שנה"
     },
     {
      "en": "As a child",
      "he": "כשהיה ילד"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What does Tomer say is the bad thing about Madrid?",
     "he": "מה, לפי תומר, רע במדריד?"
    },
    "options": [
     {
      "en": "Flats are very expensive",
      "he": "הדירות מאוד יקרות"
     },
     {
      "en": "The people",
      "he": "האנשים"
     },
     {
      "en": "There is no beach",
      "he": "אין ים"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "Why does Sofía say \"Ya lo sé\"?",
     "he": "למה סופיה אומרת \"Ya lo sé\"?"
    },
    "options": [
     {
      "en": "She read it in his exam",
      "he": "היא קראה את זה במבחן שלו"
     },
     {
      "en": "She knows Tomer's friends",
      "he": "היא מכירה את החברים של תומר"
     },
     {
      "en": "Tomer has already said it twice",
      "he": "תומר כבר אמר את זה פעמיים"
     }
    ],
    "answer": 2,
    "lines": [
     3,
     14,
     15
    ]
   }
  ]
 }
};
