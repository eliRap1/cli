// Short dialogues / texts per unit, keyed by unit id: known words in new combinations, with comprehension
// questions. Shown the day after the unit is finished. Generated content, independently checked.
export default {
 "it01": {
  "title": {
   "en": "Sleepy Dani",
   "he": "דני המנומנם"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Buongiorno, Giulia!",
    "en": "Good morning, Giulia!",
    "he": "בוקר טוב, ג׳וליה!",
    "nx": true
   },
   {
    "who": "Giulia",
    "t": "Buongiorno? No, Dani, buonasera! Pizza?",
    "en": "Good morning? No, Dani, good evening! Pizza?",
    "he": "בוקר טוב? לא, דני, ערב טוב! פיצה?"
   },
   {
    "who": "Dani",
    "t": "No, grazie… Sì, sì, per favore!",
    "en": "No, thanks… Yes, yes, please!",
    "he": "לא, תודה... כן, כן, בבקשה!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Prego, Dani.",
    "en": "Here you go, Dani.",
    "he": "בבקשה, דני."
   },
   {
    "who": "Dani",
    "t": "Grazie, Giulia! Arrivederci… buongiorno!",
    "en": "Thanks, Giulia! Goodbye… good morning!",
    "he": "תודה, ג׳וליה! להתראות... בוקר טוב!",
    "nx": true
   },
   {
    "who": "Giulia",
    "t": "Buonasera, Dani. Buonasera!",
    "en": "Good evening, Dani. Good EVENING!",
    "he": "ערב טוב, דני. ערב טוב!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What time of day is it?",
     "he": "באיזה חלק של היום זה קורה?"
    },
    "options": [
     {
      "en": "In the morning",
      "he": "בבוקר"
     },
     {
      "en": "In the evening",
      "he": "בערב"
     },
     {
      "en": "At lunchtime",
      "he": "בצהריים"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Dani do when Giulia offers him pizza?",
     "he": "מה דני עושה כשג׳וליה מציעה לו פיצה?"
    },
    "options": [
     {
      "en": "He says yes right away",
      "he": "אומר כן מיד"
     },
     {
      "en": "He says no and leaves",
      "he": "אומר לא והולך"
     },
     {
      "en": "He says no, then yes",
      "he": "אומר לא, ואז כן"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   }
  ]
 },
 "it02": {
  "title": {
   "en": "The photo",
   "he": "התמונה"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Giulia, chi è?",
    "en": "Giulia, who's this?",
    "he": "ג׳וליה, מי זה?"
   },
   {
    "who": "Giulia",
    "t": "È Marco. Non è di qui, è di Roma.",
    "en": "That's Marco. He's not from here, he's from Rome.",
    "he": "זה מרקו. הוא לא מכאן, הוא מרומא.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Lei chi è?",
    "en": "Who's she?",
    "he": "מי זאת?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Lei? Dani… sono io!",
    "en": "Her? Dani… it's me!",
    "he": "היא? דני... זאת אני!"
   },
   {
    "who": "Dani",
    "t": "No! Scusa, Giulia, scusa!",
    "en": "No way! Sorry, Giulia, sorry!",
    "he": "לא יכול להיות! סליחה, ג׳וליה, סליחה!"
   },
   {
    "who": "Giulia",
    "t": "Piacere! Mi chiamo Giulia.",
    "en": "Nice to meet you! My name's Giulia.",
    "he": "נעים מאוד! קוראים לי ג׳וליה.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Dani and Giulia are looking at a photo. Who is the woman in it?",
     "he": "דני וג׳וליה מסתכלים על תמונה. מי האישה שבתמונה?"
    },
    "options": [
     {
      "en": "Giulia herself",
      "he": "ג׳וליה עצמה"
     },
     {
      "en": "Marco's sister",
      "he": "אחותו של מרקו"
     },
     {
      "en": "A woman from Rome",
      "he": "אישה מרומא"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Where is Marco from?",
     "he": "מאיפה מרקו?"
    },
    "options": [
     {
      "en": "From here",
      "he": "מכאן"
     },
     {
      "en": "From Tel Aviv",
      "he": "מתל אביב"
     },
     {
      "en": "From Rome",
      "he": "מרומא"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   }
  ]
 },
 "it03": {
  "title": {
   "en": "How are you, really?",
   "he": "מה שלומך, באמת?"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Ciao, Marco! Come stai?",
    "en": "Hi, Marco! How are you?",
    "he": "היי, מרקו! מה שלומך?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Bene, grazie. E tu?",
    "en": "Fine, thanks. And you?",
    "he": "בסדר, תודה. ואת?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Io? Non sto bene. Sono molto stanca.",
    "en": "Me? I'm not well. I'm very tired.",
    "he": "אני? אני לא מרגישה טוב. אני מאוד עייפה.",
    "hm": "אני? אני לא מרגיש טוב. אני מאוד עייף.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Bene, bene! Benissimo!",
    "en": "Good, good! Great!",
    "he": "יופי, יופי! מצוין!"
   },
   {
    "who": "Giulia",
    "t": "Marco! Sto male!",
    "en": "Marco! I feel awful!",
    "he": "מרקו! אני מרגישה רע!"
   },
   {
    "who": "Marco",
    "t": "Scusa, Giulia! Scusa… come stai?",
    "en": "Sorry, Giulia! Sorry… how are you?",
    "he": "סליחה, ג׳וליה! סליחה... מה שלומך?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How is Marco?",
     "he": "מה שלומו של מרקו?"
    },
    "options": [
     {
      "en": "Tired",
      "he": "עייף"
     },
     {
      "en": "Fine",
      "he": "בסדר"
     },
     {
      "en": "So-so",
      "he": "ככה ככה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How is Giulia?",
     "he": "מה שלומה של ג׳וליה?"
    },
    "options": [
     {
      "en": "Well, and happy",
      "he": "טוב, והיא שמחה"
     },
     {
      "en": "Fine, just a bit tired",
      "he": "בסדר, רק קצת עייפה"
     },
     {
      "en": "Not well, and very tired",
      "he": "לא טוב, והיא מאוד עייפה"
     }
    ],
    "answer": 2,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why does Marco apologise at the end?",
     "he": "למה מרקו מתנצל בסוף?"
    },
    "options": [
     {
      "en": "He reacted as if her news were good",
      "he": "הוא הגיב כאילו היא סיפרה משהו טוב"
     },
     {
      "en": "He forgot her name",
      "he": "הוא שכח איך קוראים לה"
     },
     {
      "en": "He arrived late",
      "he": "הוא איחר"
     }
    ],
    "answer": 0,
    "lines": [
     3,
     4
    ]
   }
  ]
 },
 "it04": {
  "title": {
   "en": "At Signora Rossi's",
   "he": "אצל הגברת רוסי"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Giulia, cosa vuoi? Un caffè? Una birra?",
    "en": "Giulia, what do you want? A coffee? A beer?",
    "he": "ג׳וליה, מה את רוצה? קפה? בירה?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "No, grazie. Non voglio niente.",
    "en": "No, thanks. I don't want anything.",
    "he": "לא, תודה. אני לא רוצה כלום."
   },
   {
    "who": "Dani",
    "t": "Buonasera! Vorrei una pizza e una birra, per favore.",
    "en": "Good evening! I'd like a pizza and a beer, please.",
    "he": "ערב טוב! הייתי רוצה פיצה ובירה, בבקשה.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Prego! La pizza e la birra.",
    "en": "Here you are! The pizza and the beer.",
    "he": "בבקשה! הפיצה והבירה."
   },
   {
    "who": "Giulia",
    "t": "Dani… la pizza è buona! Molto buona!",
    "en": "Dani… the pizza is good! Really good!",
    "he": "דני... הפיצה טובה! טובה מאוד!"
   },
   {
    "who": "Dani",
    "t": "Giulia! Non vuoi niente, no?",
    "en": "Giulia! You don't want anything, right?",
    "he": "ג׳וליה! את לא רוצה כלום, נכון?"
   },
   {
    "who": "Giulia",
    "t": "No, niente! Signora Rossi, vorrei un caffè.",
    "en": "No, nothing! Signora Rossi, I'd like a coffee.",
    "he": "לא, כלום! גברת רוסי, הייתי רוצה קפה."
   },
   {
    "who": "Dani",
    "t": "E io vorrei il conto, per favore!",
    "en": "And I'd like the bill, please!",
    "he": "ואני הייתי רוצה את החשבון, בבקשה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani order?",
     "he": "מה דני מזמין?"
    },
    "options": [
     {
      "en": "A pizza and a coffee",
      "he": "פיצה וקפה"
     },
     {
      "en": "A pizza and a beer",
      "he": "פיצה ובירה"
     },
     {
      "en": "Just a beer",
      "he": "רק בירה"
     }
    ],
    "answer": 1,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why is Dani annoyed with Giulia?",
     "he": "למה דני מתעצבן על ג׳וליה?"
    },
    "options": [
     {
      "en": "She ordered a beer",
      "he": "היא הזמינה בירה"
     },
     {
      "en": "She wants to leave",
      "he": "היא רוצה ללכת"
     },
     {
      "en": "She's eating his pizza",
      "he": "היא אוכלת לו את הפיצה"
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
     "en": "What does Giulia order in the end?",
     "he": "מה ג׳וליה מזמינה בסוף?"
    },
    "options": [
     {
      "en": "A coffee",
      "he": "קפה"
     },
     {
      "en": "Nothing",
      "he": "כלום"
     },
     {
      "en": "A beer",
      "he": "בירה"
     }
    ],
    "answer": 0,
    "lines": [
     6
    ]
   }
  ]
 },
 "it05": {
  "title": {
   "en": "Got a minute?",
   "he": "יש לך רגע?"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Ciao, Marco! Hai tempo?",
    "en": "Hi, Marco! Do you have time?",
    "he": "היי, מרקו! יש לך זמן?"
   },
   {
    "who": "Marco",
    "t": "No, scusa. Non ho tempo.",
    "en": "No, sorry. I don't have time.",
    "he": "לא, סליחה. אין לי זמן.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Non hai tempo? Ho una pizza...",
    "en": "You don't have time? I have a pizza...",
    "he": "אין לך זמן? יש לי פיצה..."
   },
   {
    "who": "Marco",
    "t": "Una pizza? Ho fame! Ho tempo, ho tempo!",
    "en": "A pizza? I'm hungry! I have time, I have time!",
    "he": "פיצה? אני רעב! יש לי זמן, יש לי זמן!"
   },
   {
    "who": "Giulia",
    "t": "Bene! Ho un cane... e lui ha fame.",
    "en": "Great! I have a dog... and he's hungry.",
    "he": "יופי! יש לי כלב... והוא רעב.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "E la pizza?",
    "en": "And the pizza?",
    "he": "והפיצה?"
   },
   {
    "who": "Giulia",
    "t": "La pizza è per lui!",
    "en": "The pizza is for him!",
    "he": "הפיצה בשבילו!"
   },
   {
    "who": "Marco",
    "t": "Per lui? Non ho fame... e non ho tempo.",
    "en": "For him? I'm not hungry... and I don't have time.",
    "he": "בשבילו? אני לא רעב... ואין לי זמן.",
    "hf": "בשבילו? אני לא רעבה... ואין לי זמן.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Marco say no at first?",
     "he": "למה מרקו מסרב בהתחלה?"
    },
    "options": [
     {
      "en": "He isn't hungry",
      "he": "הוא לא רעב"
     },
     {
      "en": "He doesn't have time",
      "he": "אין לו זמן"
     },
     {
      "en": "He doesn't like dogs",
      "he": "הוא לא אוהב כלבים"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What makes Marco change his mind?",
     "he": "מה גורם למרקו לשנות את דעתו?"
    },
    "options": [
     {
      "en": "Giulia has a pizza",
      "he": "לג׳וליה יש פיצה"
     },
     {
      "en": "Giulia has a dog",
      "he": "לג׳וליה יש כלב"
     },
     {
      "en": "Giulia has a question",
      "he": "לג׳וליה יש שאלה"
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
     "en": "Who is the pizza for?",
     "he": "בשביל מי הפיצה?"
    },
    "options": [
     {
      "en": "For Marco",
      "he": "בשביל מרקו"
     },
     {
      "en": "For Giulia",
      "he": "בשביל ג׳וליה"
     },
     {
      "en": "For Giulia's dog",
      "he": "בשביל הכלב של ג׳וליה"
     }
    ],
    "answer": 2,
    "lines": [
     4,
     6
    ]
   }
  ]
 },
 "it06": {
  "title": {
   "en": "At the café",
   "he": "בבית הקפה"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Buongiorno! Due caffè e una birra, per favore.",
    "en": "Good morning! Two coffees and a beer, please.",
    "he": "בוקר טוב! פעמיים קפה ובירה, בבקשה.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Una birra? Sono le nove!",
    "en": "A beer? It's nine o'clock!",
    "he": "בירה? השעה תשע!"
   },
   {
    "who": "Dani",
    "t": "Io no. Giulia ha sete.",
    "en": "Not me. Giulia's thirsty.",
    "he": "לא אני. ג׳וליה צמאה."
   },
   {
    "who": "Giulia",
    "t": "Sì, ho sete! Quanto costa?",
    "en": "Yes, I'm thirsty! How much is it?",
    "he": "כן, אני צמאה! כמה זה עולה?",
    "hm": "כן, אני צמא! כמה זה עולה?",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Due caffè e una birra: sono sette euro.",
    "en": "Two coffees and a beer: that's seven euros.",
    "he": "פעמיים קפה ובירה: זה שבעה אירו."
   },
   {
    "who": "Dani",
    "t": "Sette euro? Ho cinque euro... Giulia?",
    "en": "Seven euros? I have five euros... Giulia?",
    "he": "שבעה אירו? יש לי חמישה אירו... ג׳וליה?"
   },
   {
    "who": "Giulia",
    "t": "Io? Io non ho niente.",
    "en": "Me? I don't have anything.",
    "he": "אני? אין לי כלום."
   },
   {
    "who": "Dani",
    "t": "Due caffè, per favore. Niente birra!",
    "en": "Two coffees, please. No beer!",
    "he": "פעמיים קפה, בבקשה. בלי בירה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Signora Rossi surprised?",
     "he": "למה גברת רוסי מופתעת?"
    },
    "options": [
     {
      "en": "Dani says 'good morning' in the evening",
      "he": "דני אומר 'בוקר טוב' בערב"
     },
     {
      "en": "Someone orders a beer at nine in the morning",
      "he": "מישהו מזמין בירה בתשע בבוקר"
     },
     {
      "en": "Dani orders three coffees",
      "he": "דני מזמין שלושה קפה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What's the problem when it's time to pay?",
     "he": "מה הבעיה כשצריך לשלם?"
    },
    "options": [
     {
      "en": "Signora Rossi wants nine euros",
      "he": "גברת רוסי רוצה תשעה אירו"
     },
     {
      "en": "Giulia has five euros, and Dani has nothing",
      "he": "לג׳וליה יש חמישה אירו, ולדני אין כלום"
     },
     {
      "en": "Dani has only five euros, and Giulia has nothing",
      "he": "לדני יש רק חמישה אירו, ולג׳וליה אין כלום"
     }
    ],
    "answer": 2,
    "lines": [
     5,
     6
    ]
   },
   {
    "q": {
     "en": "What do they order in the end?",
     "he": "מה הם מזמינים בסוף?"
    },
    "options": [
     {
      "en": "Two coffees",
      "he": "פעמיים קפה"
     },
     {
      "en": "A coffee and a beer",
      "he": "קפה ובירה"
     },
     {
      "en": "Nothing at all",
      "he": "כלום"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   }
  ]
 },
 "it07": {
  "title": {
   "en": "A good student",
   "he": "תלמיד טוב"
  },
  "lines": [
   {
    "who": "Marco",
    "t": "Dani, parli molto bene italiano!",
    "en": "Dani, you speak Italian very well!",
    "he": "דני, אתה מדבר איטלקית ממש טוב!"
   },
   {
    "who": "Dani",
    "t": "Grazie, Marco. Studio italiano e capisco molto bene.",
    "en": "Thanks, Marco. I'm studying Italian, and I understand very well.",
    "he": "תודה, מרקו. אני לומד איטלקית ואני מבין טוב מאוד.",
    "hf": "תודה, מרקו. אני לומדת איטלקית ואני מבינה טוב מאוד.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Bene! Il conto, Dani: dieci euro.",
    "en": "Great! The bill, Dani: ten euros.",
    "he": "יופי! החשבון, דני: עשרה אירו."
   },
   {
    "who": "Dani",
    "t": "Scusa? Non capisco. Non parlo italiano.",
    "en": "Sorry? I don't understand. I don't speak Italian.",
    "he": "סליחה? אני לא מבין. אני לא מדבר איטלקית.",
    "hf": "סליחה? אני לא מבינה. אני לא מדברת איטלקית.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Non capisci? Più piano: dieci... euro...",
    "en": "You don't understand? More slowly: ten... euros...",
    "he": "אתה לא מבין? יותר לאט: עשרה... אירו..."
   },
   {
    "who": "Dani",
    "t": "Marco... parli inglese?",
    "en": "Marco... do you speak English?",
    "he": "מרקו... אתה מדבר אנגלית?"
   },
   {
    "who": "Marco",
    "t": "Sì. E parlo un po' di ebraico.",
    "en": "Yes. And I speak a little Hebrew.",
    "he": "כן. ואני מדבר קצת עברית.",
    "hf": "כן. ואני מדברת קצת עברית.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Va bene, va bene... dieci euro.",
    "en": "Okay, okay... ten euros.",
    "he": "טוב, טוב... עשרה אירו."
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani say about his Italian at the start?",
     "he": "מה דני אומר בהתחלה על האיטלקית שלו?"
    },
    "options": [
     {
      "en": "He understands very well",
      "he": "הוא מבין טוב מאוד"
     },
     {
      "en": "He understands only a little",
      "he": "הוא מבין רק קצת"
     },
     {
      "en": "He doesn't speak it at all",
      "he": "הוא בכלל לא מדבר איטלקית"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When does Dani suddenly 'stop understanding' Italian?",
     "he": "מתי דני פתאום 'מפסיק להבין' איטלקית?"
    },
    "options": [
     {
      "en": "When Marco praises his Italian",
      "he": "כשמרקו מחמיא לאיטלקית שלו"
     },
     {
      "en": "When Marco says he speaks Hebrew",
      "he": "כשמרקו אומר שהוא מדבר עברית"
     },
     {
      "en": "When Marco gives him the bill",
      "he": "כשמרקו נותן לו את החשבון"
     }
    ],
    "answer": 2,
    "lines": [
     2,
     3
    ]
   },
   {
    "q": {
     "en": "How does it end?",
     "he": "איך זה נגמר?"
    },
    "options": [
     {
      "en": "Marco pays the bill",
      "he": "מרקו משלם את החשבון"
     },
     {
      "en": "Dani agrees to pay ten euros",
      "he": "דני מסכים לשלם עשרה אירו"
     },
     {
      "en": "They switch to Hebrew",
      "he": "הם עוברים לדבר עברית"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "it08": {
  "title": {
   "en": "Which way?",
   "he": "לאיזה כיוון?"
  },
  "lines": [
   {
    "who": "Marco",
    "t": "Ciao, Dani! Dove vai?",
    "en": "Hi, Dani! Where are you going?",
    "he": "היי, דני! לאן אתה הולך?"
   },
   {
    "who": "Dani",
    "t": "Vado alla stazione. Dov'è?",
    "en": "I'm going to the station. Where is it?",
    "he": "אני הולך לתחנת הרכבת. איפה היא?",
    "hf": "אני הולכת לתחנת הרכבת. איפה היא?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "La stazione? A destra e sempre dritto.",
    "en": "The station? Right, then straight ahead.",
    "he": "התחנה? ימינה, ואז ישר."
   },
   {
    "who": "Dani",
    "t": "A destra? Tu sei di qui?",
    "en": "To the right? Are you even from here?",
    "he": "ימינה? אתה בכלל מכאן?"
   },
   {
    "who": "Marco",
    "t": "Io? No, non sono di qui.",
    "en": "Me? No, I'm not from here.",
    "he": "אני? לא, אני לא מכאן."
   },
   {
    "who": "Dani",
    "t": "Buongiorno, signora Rossi! Dov'è la stazione?",
    "en": "Good morning, Mrs Rossi! Where's the station?",
    "he": "בוקר טוב, גברת רוסי! איפה תחנת הרכבת?",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "La stazione? A sinistra e sempre dritto.",
    "en": "The station? Left, then straight ahead.",
    "he": "התחנה? שמאלה, ואז ישר.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "A sinistra, sì, sì! Andiamo, Dani!",
    "en": "Left, yes, yes! Let's go, Dani!",
    "he": "שמאלה, כן, כן! בוא נלך, דני!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani find out about Marco?",
     "he": "מה דני מגלה על מרקו?"
    },
    "options": [
     {
      "en": "He isn't from here",
      "he": "שהוא לא מכאן"
     },
     {
      "en": "He is going home",
      "he": "שהוא הולך הביתה"
     },
     {
      "en": "He doesn't understand Dani",
      "he": "שהוא לא מבין את דני"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "According to Signora Rossi, where is the station?",
     "he": "לפי גברת רוסי, איפה התחנה?"
    },
    "options": [
     {
      "en": "Right, then straight ahead",
      "he": "ימינה, ואז ישר"
     },
     {
      "en": "Straight ahead, then right",
      "he": "ישר, ואז ימינה"
     },
     {
      "en": "Left, then straight ahead",
      "he": "שמאלה, ואז ישר"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What does Marco do at the end?",
     "he": "מה מרקו עושה בסוף?"
    },
    "options": [
     {
      "en": "He insists the station is to the right",
      "he": "מתעקש שהתחנה מימין"
     },
     {
      "en": "He goes with Dani",
      "he": "הולך עם דני"
     },
     {
      "en": "He goes home",
      "he": "הולך הביתה"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   }
  ]
 },
 "it09": {
  "title": {
   "en": "The way to the station",
   "he": "הדרך לתחנה"
  },
  "lines": [
   {
    "who": "Anna",
    "t": "Scusi! Scusi, signore!",
    "en": "Excuse me! Excuse me, sir!",
    "he": "סליחה! סליחה, אדוני!"
   },
   {
    "who": "Dani",
    "t": "Sì? Buongiorno, signora.",
    "en": "Yes? Good morning, madam.",
    "he": "כן? בוקר טוב, גברתי."
   },
   {
    "who": "Anna",
    "t": "Buongiorno. È di qui? Dov'è la stazione?",
    "en": "Good morning. Are you from here? Where's the station? (formal)",
    "he": "בוקר טוב. אתה מכאן? איפה תחנת הרכבת? (רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Non sono di qui, scusi. Parla inglese?",
    "en": "I'm not from here, sorry. Do you speak English? (formal)",
    "he": "אני לא מכאן, סליחה. את מדברת אנגלית? (רשמי)",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Inglese? No. E Lei, di dov'è?",
    "en": "English? No. And you, where are you from? (formal)",
    "he": "אנגלית? לא. ואתה, מאיפה אתה? (רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sono israeliano, di Tel Aviv. Mi chiamo Dani.",
    "en": "I'm Israeli, from Tel Aviv. My name is Dani.",
    "he": "אני ישראלי, מתל אביב. קוראים לי דני.",
    "hf": "אני ישראלית, מתל אביב. קוראים לי דני.",
    "use": true
   },
   {
    "who": "Anna",
    "t": "Piacere, Dani. Io mi chiamo Anna.",
    "en": "Nice to meet you, Dani. My name is Anna.",
    "he": "נעים מאוד, דני. קוראים לי אנה."
   },
   {
    "who": "Dani",
    "t": "Piacere, signora. Marco! Dov'è la stazione?",
    "en": "Nice to meet you, madam. Marco! Where's the station?",
    "he": "נעים מאוד, גברתי. מרקו! איפה התחנה?"
   },
   {
    "who": "Marco",
    "t": "La stazione? È a destra, signora, e sempre dritto.",
    "en": "The station? It's to the right, madam, and then straight on.",
    "he": "התחנה? ימינה, גברתי, ואז ישר."
   },
   {
    "who": "Dani",
    "t": "A destra? No, Marco! È a sinistra!",
    "en": "To the right? No, Marco! It's to the left!",
    "he": "ימינה? לא, מרקו! שמאלה!"
   },
   {
    "who": "Anna",
    "t": "A sinistra. Grazie, è molto gentile. Arrivederci!",
    "en": "To the left. Thank you, that's very kind of you. Goodbye! (formal)",
    "he": "שמאלה. תודה, זה מאוד נחמד מצדך. להתראות! (רשמי)",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does the lady want to know?",
     "he": "מה הגברת רוצה לדעת?"
    },
    "options": [
     {
      "en": "Where the station is",
      "he": "איפה תחנת הרכבת"
     },
     {
      "en": "Where Dani is from",
      "he": "מאיפה דני"
     },
     {
      "en": "Whether Dani speaks English",
      "he": "אם דני מדבר אנגלית"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "Why can't Dani help her at first?",
     "he": "למה דני לא יכול לעזור לה בהתחלה?"
    },
    "options": [
     {
      "en": "He doesn't speak Italian",
      "he": "הוא לא מדבר איטלקית"
     },
     {
      "en": "He isn't from here",
      "he": "הוא לא מכאן"
     },
     {
      "en": "He doesn't have time",
      "he": "אין לו זמן"
     }
    ],
    "answer": 1,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Who knows the way?",
     "he": "מי יודע את הדרך?"
    },
    "options": [
     {
      "en": "Marco: it is to the right",
      "he": "מרקו: ימינה"
     },
     {
      "en": "Anna: it is straight on",
      "he": "אנה: ישר"
     },
     {
      "en": "Dani: it is to the left",
      "he": "דני: שמאלה"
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
 "it10": {
  "title": {
   "en": "Slowly, Marco!",
   "he": "לאט, מרקו!"
  },
  "lines": [
   {
    "who": "Marco",
    "t": "Dani, ciao! Hai tempo? Ho una domanda e vado alla stazione e…",
    "en": "Dani, hi! Got a moment? I have a question and I'm going to the station and…",
    "he": "דני, היי! יש לך זמן? יש לי שאלה ואני הולך לתחנה ו..."
   },
   {
    "who": "Dani",
    "t": "Scusa, Marco, non ho capito. Puoi ripetere?",
    "en": "Sorry, Marco, I didn't get that. Can you repeat it? (informal)",
    "he": "סליחה, מרקו, לא הבנתי. אתה יכול לחזור על זה? (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Hai tempo? Ho una domanda!",
    "en": "Got a moment? I have a question!",
    "he": "יש לך זמן? יש לי שאלה!"
   },
   {
    "who": "Dani",
    "t": "Sì, ho tempo. Puoi parlare più piano?",
    "en": "Yes, I have time. Can you speak more slowly? (informal)",
    "he": "כן, יש לי זמן. אתה יכול לדבר יותר לאט? (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Mi puoi aiutare? Dov'è la stazione?",
    "en": "Can you help me? Where's the station? (informal)",
    "he": "אתה יכול לעזור לי? איפה התחנה? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "La stazione? Marco… non lo so!",
    "en": "The station? Marco… I don't know!",
    "he": "התחנה? מרקו... אני לא יודע!"
   },
   {
    "who": "Giulia",
    "t": "Io lo so! È a sinistra e sempre dritto.",
    "en": "I know! It's to the left and then straight on.",
    "he": "אני יודעת! שמאלה ואז ישר.",
    "hm": "אני יודע! שמאלה ואז ישר.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sempre dritto? Cosa vuol dire?",
    "en": "\"Sempre dritto\"? What does that mean?",
    "he": "\"Sempre dritto\"? מה זה אומר?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Vuol dire… non a destra, non a sinistra!",
    "en": "It means… not to the right, not to the left!",
    "he": "זה אומר... לא ימינה, לא שמאלה!"
   },
   {
    "who": "Marco",
    "t": "Ah, ho capito! A destra!",
    "en": "Oh, I get it! To the right!",
    "he": "אה, הבנתי! ימינה!"
   },
   {
    "who": "Giulia",
    "t": "No, Marco! A sinistra!",
    "en": "No, Marco! To the left!",
    "he": "לא, מרקו! שמאלה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Dani ask Marco to repeat?",
     "he": "למה דני מבקש ממרקו לחזור על מה שאמר?"
    },
    "options": [
     {
      "en": "Marco speaks too fast",
      "he": "מרקו מדבר מהר מדי"
     },
     {
      "en": "Marco speaks Hebrew",
      "he": "מרקו מדבר עברית"
     },
     {
      "en": "Dani doesn't have time",
      "he": "לדני אין זמן"
     }
    ],
    "answer": 0,
    "lines": [
     0,
     1,
     3
    ]
   },
   {
    "q": {
     "en": "What does Marco want to know?",
     "he": "מה מרקו רוצה לדעת?"
    },
    "options": [
     {
      "en": "What time it is",
      "he": "מה השעה"
     },
     {
      "en": "Where the station is",
      "he": "איפה תחנת הרכבת"
     },
     {
      "en": "Where Giulia is",
      "he": "איפה ג׳וליה"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "How does Giulia explain \"sempre dritto\"?",
     "he": "איך ג׳וליה מסבירה מה זה \"sempre dritto\"?"
    },
    "options": [
     {
      "en": "Not right and not left",
      "he": "לא ימינה ולא שמאלה"
     },
     {
      "en": "Always to the left",
      "he": "תמיד שמאלה"
     },
     {
      "en": "Near the station",
      "he": "ליד התחנה"
     }
    ],
    "answer": 0,
    "lines": [
     8
    ]
   }
  ]
 },
 "it11": {
  "title": {
   "en": "A hundred years old?",
   "he": "בת מאה?"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, mi dai il tuo numero?",
    "en": "Dani, can I have your number? (informal)",
    "he": "דני, תיתן לי את המספר שלך? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sì! Ecco il mio numero: tre tre otto, ventidue, quindici, novanta.",
    "en": "Sure! Here's my number: three three eight, twenty-two, fifteen, ninety.",
    "he": "בטח! הנה המספר שלי: שלוש שלוש שמונה, עשרים ושתיים, חמש־עשרה, תשעים."
   },
   {
    "who": "Giulia",
    "t": "Tre tre otto, ventidue… Puoi ripetere?",
    "en": "Three three eight, twenty-two… Can you say that again?",
    "he": "שלוש שלוש שמונה, עשרים ושתיים... אתה יכול לחזור על זה?"
   },
   {
    "who": "Dani",
    "t": "Ventidue, quindici, novanta.",
    "en": "Twenty-two, fifteen, ninety.",
    "he": "עשרים ושתיים, חמש־עשרה, תשעים."
   },
   {
    "who": "Giulia",
    "t": "Grazie! E quanti anni hai, Dani?",
    "en": "Thanks! And how old are you, Dani? (informal)",
    "he": "תודה! ובן כמה אתה, דני? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ho trent'anni. E tu?",
    "en": "I'm thirty. And you? (informal)",
    "he": "אני בן שלושים. ואת? (לא רשמי)",
    "hf": "אני בת שלושים. ואת? (לא רשמי)",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Io ho ventotto anni. E la signora Rossi ha cento anni!",
    "en": "I'm twenty-eight. And Signora Rossi is a hundred!",
    "he": "אני בת עשרים ושמונה. והגברת רוסי בת מאה!"
   },
   {
    "who": "Signora Rossi",
    "t": "Cento anni? No, Giulia… settanta!",
    "en": "A hundred? No, Giulia… seventy!",
    "he": "מאה? לא, ג׳וליה... שבעים!"
   },
   {
    "who": "Dani",
    "t": "Settanta? Sta molto bene, signora!",
    "en": "Seventy? You look very well, signora! (formal)",
    "he": "שבעים? את נראית מצוין, גברתי! (רשמי)",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Grazie, Dani. Lei è molto gentile. E Giulia… il tuo caffè costa cento euro!",
    "en": "Thank you, Dani. You're very kind. And Giulia… your coffee costs a hundred euros!",
    "he": "תודה, דני. אתה מאוד נחמד. וג׳וליה... הקפה שלך עולה מאה אירו!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "How old is Dani?",
     "he": "בן כמה דני?"
    },
    "options": [
     {
      "en": "Thirty",
      "he": "שלושים"
     },
     {
      "en": "Twenty-eight",
      "he": "עשרים ושמונה"
     },
     {
      "en": "Seventy",
      "he": "שבעים"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why does Giulia ask Dani to say it again?",
     "he": "למה ג׳וליה מבקשת מדני לחזור על מה שאמר?"
    },
    "options": [
     {
      "en": "She's writing down his phone number",
      "he": "היא רושמת את מספר הטלפון שלו"
     },
     {
      "en": "She didn't hear his age",
      "he": "היא לא שמעה בן כמה הוא"
     },
     {
      "en": "She didn't hear his name",
      "he": "היא לא שמעה איך קוראים לו"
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
     "en": "Why does Giulia's coffee suddenly cost a hundred euros?",
     "he": "למה הקפה של ג׳וליה עולה פתאום מאה אירו?"
    },
    "options": [
     {
      "en": "Giulia said Signora Rossi is a hundred",
      "he": "ג׳וליה אמרה שהגברת רוסי בת מאה"
     },
     {
      "en": "Giulia doesn't have any money",
      "he": "לג׳וליה אין כסף"
     },
     {
      "en": "The café is very expensive",
      "he": "בית הקפה יקר מאוד"
     }
    ],
    "answer": 0,
    "lines": [
     6,
     9
    ]
   }
  ]
 },
 "it12": {
  "title": {
   "en": "The photo on the phone",
   "he": "התמונה בטלפון"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Dani, chi è?",
    "en": "Dani, who's that?",
    "he": "דני, מי זה?"
   },
   {
    "who": "Dani",
    "t": "È la mia famiglia: mio padre, mia madre e mia sorella.",
    "en": "It's my family: my father, my mother and my sister.",
    "he": "זאת המשפחה שלי: אבא שלי, אמא שלי ואחותי.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "E Lei ha fratelli?",
    "en": "And you (formal), do you have any brothers?",
    "he": "ולך יש אחים? (רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sì, ho due fratelli. Sono a Tel Aviv.",
    "en": "Yes, I have two brothers. They're in Tel Aviv.",
    "he": "כן, יש לי שני אחים. הם בתל אביב."
   },
   {
    "who": "Signora Rossi",
    "t": "E quanti anni ha sua sorella?",
    "en": "And how old is your sister? (formal)",
    "he": "ובת כמה אחותך? (רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ha diciotto anni.",
    "en": "She's eighteen.",
    "he": "היא בת שמונה־עשרה."
   },
   {
    "who": "Signora Rossi",
    "t": "Mio figlio ha trent'anni e non è sposato…",
    "en": "My son is thirty and he isn't married…",
    "he": "הבן שלי בן שלושים והוא לא נשוי...",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Signora! Mia sorella ha diciotto anni!",
    "en": "Signora! My sister is eighteen!",
    "he": "גברתי! אחותי בת שמונה־עשרה!"
   },
   {
    "who": "Signora Rossi",
    "t": "E Lei, Dani? È sposato? Ho una figlia…",
    "en": "And you, Dani? Are you married? I have a daughter…",
    "he": "ואתה, דני? אתה נשוי? יש לי בת..."
   },
   {
    "who": "Dani",
    "t": "Il conto, per favore!",
    "en": "The bill, please!",
    "he": "את החשבון, בבקשה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Who is in Dani's photo?",
     "he": "מי בתמונה של דני?"
    },
    "options": [
     {
      "en": "His father, his mother and his sister",
      "he": "אבא שלו, אמא שלו ואחותו"
     },
     {
      "en": "His two brothers",
      "he": "שני האחים שלו"
     },
     {
      "en": "Giulia and her mother",
      "he": "ג׳וליה ואמא שלה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why does Signora Rossi ask how old Dani's sister is?",
     "he": "למה הגברת רוסי שואלת בת כמה אחותו של דני?"
    },
    "options": [
     {
      "en": "She is looking for a wife for her son",
      "he": "היא מחפשת אישה לבן שלה"
     },
     {
      "en": "Her daughter is the same age",
      "he": "הבת שלה באותו גיל"
     },
     {
      "en": "She needs help at the café",
      "he": "היא צריכה עזרה בבית הקפה"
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
     "en": "Why does Dani suddenly ask for the bill?",
     "he": "למה דני מבקש פתאום את החשבון?"
    },
    "options": [
     {
      "en": "He doesn't have time",
      "he": "אין לו זמן"
     },
     {
      "en": "Now Signora Rossi has her daughter in mind for him",
      "he": "עכשיו הגברת רוסי חושבת עליו בשביל הבת שלה"
     },
     {
      "en": "His sister is calling him",
      "he": "אחותו מתקשרת אליו"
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
 "it13": {
  "title": {
   "en": "Who is Sara?",
   "he": "מי זאת שרה?"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, che cosa fai stasera?",
    "en": "Dani, what are you doing this evening? (informal)",
    "he": "דני, מה אתה עושה הערב? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Stasera vado a Roma.",
    "en": "This evening I'm going to Rome.",
    "he": "הערב אני נוסע לרומא."
   },
   {
    "who": "Giulia",
    "t": "A Roma? Come mai?",
    "en": "To Rome? How come?",
    "he": "לרומא? למה פתאום?"
   },
   {
    "who": "Dani",
    "t": "Perché Marco è a Roma con la sua ragazza.",
    "en": "Because Marco is in Rome with his girlfriend.",
    "he": "כי מרקו ברומא עם החברה שלו.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "La sua ragazza? Chi è? Come si chiama?",
    "en": "His girlfriend? Who is she? What's her name?",
    "he": "החברה שלו? מי היא? איך קוראים לה?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Si chiama Sara.",
    "en": "Her name is Sara.",
    "he": "קוראים לה שרה."
   },
   {
    "who": "Giulia",
    "t": "E quanti anni ha Sara? È di Roma?",
    "en": "And how old is Sara? Is she from Rome?",
    "he": "ובת כמה שרה? היא מרומא?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ha ventitré anni. Non è di Roma, è di qui. Perché?",
    "en": "She's twenty-three. She isn't from Rome, she's from here. Why?",
    "he": "היא בת עשרים ושלוש. היא לא מרומא, היא מכאן. למה?"
   },
   {
    "who": "Giulia",
    "t": "Perché Sara è mia sorella!",
    "en": "Because Sara is my sister!",
    "he": "כי שרה היא אחותי!"
   },
   {
    "who": "Dani",
    "t": "Tua sorella? Vieni a Roma, Giulia?",
    "en": "Your sister? Are you coming to Rome, Giulia?",
    "he": "אחותך? את באה לרומא, ג׳וליה?"
   },
   {
    "who": "Giulia",
    "t": "Sì! Andiamo!",
    "en": "Yes! Let's go!",
    "he": "כן! יאללה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Dani going to Rome?",
     "he": "למה דני נוסע לרומא?"
    },
    "options": [
     {
      "en": "Marco is there with his girlfriend",
      "he": "מרקו שם עם החברה שלו"
     },
     {
      "en": "His sister lives there",
      "he": "אחותו גרה שם"
     },
     {
      "en": "He works there",
      "he": "הוא עובד שם"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What does Dani know about Sara?",
     "he": "מה דני יודע על שרה?"
    },
    "options": [
     {
      "en": "She's 23 and from Rome",
      "he": "היא בת 23 ומרומא"
     },
     {
      "en": "She's 23 and from here",
      "he": "היא בת 23 ומכאן"
     },
     {
      "en": "She's 28 and from here",
      "he": "היא בת 28 ומכאן"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Why is Giulia so curious?",
     "he": "למה ג׳וליה כל כך סקרנית?"
    },
    "options": [
     {
      "en": "Sara is her sister",
      "he": "שרה היא אחותה"
     },
     {
      "en": "She likes Marco",
      "he": "מרקו מוצא חן בעיניה"
     },
     {
      "en": "She wants to live in Rome",
      "he": "היא רוצה לגור ברומא"
     }
    ],
    "answer": 0,
    "lines": [
     8
    ]
   }
  ]
 },
 "it14": {
  "title": {
   "en": "No reservation",
   "he": "אין הזמנה"
  },
  "lines": [
   {
    "who": "Cameriere",
    "t": "Buonasera! Quanti siete?",
    "en": "Good evening! How many of you are there?",
    "he": "ערב טוב! כמה אתם?"
   },
   {
    "who": "Marco",
    "t": "Siamo in quattro. Abbiamo una prenotazione.",
    "en": "There are four of us. We have a reservation.",
    "he": "אנחנו ארבעה. יש לנו הזמנה.",
    "use": true
   },
   {
    "who": "Cameriere",
    "t": "Come si chiama?",
    "en": "What's the name?",
    "he": "על איזה שם?"
   },
   {
    "who": "Marco",
    "t": "Marco. Marco Bianchi.",
    "en": "Marco. Marco Bianchi.",
    "he": "מרקו. מרקו ביאנקי."
   },
   {
    "who": "Cameriere",
    "t": "Marco Bianchi? No, scusi.",
    "en": "Marco Bianchi? No, I'm sorry.",
    "he": "מרקו ביאנקי? לא, סליחה."
   },
   {
    "who": "Giulia",
    "t": "Marco! Non abbiamo una prenotazione?",
    "en": "Marco! Don't we have a reservation?",
    "he": "מרקו! אין לנו הזמנה?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Sì… no… non lo so!",
    "en": "Yes… no… I don't know!",
    "he": "כן... לא... אני לא יודע!"
   },
   {
    "who": "Dani",
    "t": "Scusi, avete un tavolo per quattro?",
    "en": "Excuse me, do you have a table for four? (formal)",
    "he": "סליחה, יש לכם שולחן לארבעה? (רשמי)",
    "use": true
   },
   {
    "who": "Cameriere",
    "t": "Sì, prego. Siete di qui?",
    "en": "Yes, this way. Are you from here?",
    "he": "כן, בבקשה. אתם מכאן?"
   },
   {
    "who": "Sara",
    "t": "Io e Giulia sì. Marco è di Roma, e Dani è israeliano.",
    "en": "Giulia and I are. Marco is from Rome, and Dani is Israeli.",
    "he": "אני וג׳וליה כן. מרקו מרומא, ודני ישראלי.",
    "use": true
   },
   {
    "who": "Cameriere",
    "t": "Israeliano? Parlate ebraico?",
    "en": "Israeli? Do you all speak Hebrew?",
    "he": "ישראלי? אתם מדברים עברית?"
   },
   {
    "who": "Dani",
    "t": "Io sì. Loro capiscono un po'.",
    "en": "I do. They understand a little.",
    "he": "אני כן. הם מבינים קצת.",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is the problem at the door?",
     "he": "מה הבעיה בכניסה?"
    },
    "options": [
     {
      "en": "There is no reservation in Marco's name",
      "he": "אין הזמנה על השם של מרקו"
     },
     {
      "en": "The restaurant is closed",
      "he": "המסעדה סגורה"
     },
     {
      "en": "Marco has the wrong restaurant",
      "he": "מרקו הגיע למסעדה הלא נכונה"
     }
    ],
    "answer": 0,
    "lines": [
     3,
     4,
     5
    ]
   },
   {
    "q": {
     "en": "How does Dani solve it?",
     "he": "איך דני פותר את הבעיה?"
    },
    "options": [
     {
      "en": "He asks for a table for four",
      "he": "הוא מבקש שולחן לארבעה"
     },
     {
      "en": "He books for tomorrow",
      "he": "הוא מזמין למחר"
     },
     {
      "en": "He goes home",
      "he": "הוא הולך הביתה"
     }
    ],
    "answer": 0,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Who speaks Hebrew?",
     "he": "מי מדבר עברית?"
    },
    "options": [
     {
      "en": "Everyone at the table",
      "he": "כל מי שליד השולחן"
     },
     {
      "en": "Only Dani; the others understand a little",
      "he": "רק דני; האחרים מבינים קצת"
     },
     {
      "en": "Nobody",
      "he": "אף אחד"
     }
    ],
    "answer": 1,
    "lines": [
     11
    ]
   }
  ]
 },
 "it15": {
  "title": {
   "en": "Closed on Mondays",
   "he": "סגור בימי שני"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Giulia, che giorno è oggi?",
    "en": "Giulia, what day is it today?",
    "he": "ג׳וליה, איזה יום היום?"
   },
   {
    "who": "Giulia",
    "t": "Oggi è domenica. Perché?",
    "en": "Today is Sunday. Why?",
    "he": "היום יום ראשון. למה?"
   },
   {
    "who": "Dani",
    "t": "Domani vado al museo. Vieni?",
    "en": "Tomorrow I'm going to the museum. Are you coming? (informal)",
    "he": "מחר אני הולך למוזיאון. את באה? (לא רשמי)",
    "hf": "מחר אני הולכת למוזיאון. את באה? (לא רשמי)",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Domani è lunedì, Dani. Il lunedì il museo è chiuso.",
    "en": "Tomorrow is Monday, Dani. On Mondays the museum is closed.",
    "he": "מחר יום שני, דני. בימי שני המוזיאון סגור."
   },
   {
    "who": "Dani",
    "t": "Chiuso? E martedì?",
    "en": "Closed? And Tuesday?",
    "he": "סגור? ומה עם יום שלישי?"
   },
   {
    "who": "Giulia",
    "t": "Martedì non posso. Il martedì lavoro.",
    "en": "I can't on Tuesday. I work on Tuesdays.",
    "he": "ביום שלישי אני לא יכולה. בימי שלישי אני עובדת.",
    "hm": "ביום שלישי אני לא יכול. בימי שלישי אני עובד.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Mercoledì alle tre e mezza va bene?",
    "en": "Is Wednesday at half past three OK?",
    "he": "יום רביעי בשלוש וחצי זה בסדר?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Mercoledì sì. A che ora apre il museo?",
    "en": "Wednesday, yes. What time does the museum open?",
    "he": "ביום רביעי כן. באיזו שעה המוזיאון נפתח?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Non lo so… alle nove?",
    "en": "I don't know… at nine?",
    "he": "אני לא יודע... בתשע?"
   },
   {
    "who": "Giulia",
    "t": "Va bene: mercoledì alle nove meno un quarto, alla stazione.",
    "en": "OK: Wednesday at a quarter to nine, at the station.",
    "he": "סגרנו: ביום רביעי ברבע לתשע, בתחנה.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Alle nove meno un quarto? Va bene… A mercoledì!",
    "en": "At a quarter to nine? OK… See you on Wednesday!",
    "he": "ברבע לתשע? טוב... נתראה ביום רביעי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't they go to the museum tomorrow?",
     "he": "למה הם לא יכולים ללכת למוזיאון מחר?"
    },
    "options": [
     {
      "en": "The museum is closed on Mondays",
      "he": "המוזיאון סגור בימי שני"
     },
     {
      "en": "Giulia is working",
      "he": "ג׳וליה עובדת"
     },
     {
      "en": "Dani is going to Rome",
      "he": "דני נוסע לרומא"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why can't Giulia go on Tuesday?",
     "he": "למה ג׳וליה לא יכולה ביום שלישי?"
    },
    "options": [
     {
      "en": "She works on Tuesdays",
      "he": "היא עובדת בימי שלישי"
     },
     {
      "en": "She is going to the beach",
      "he": "היא הולכת לים"
     },
     {
      "en": "The museum is closed",
      "he": "המוזיאון סגור"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "When and where do they meet?",
     "he": "מתי ואיפה הם נפגשים?"
    },
    "options": [
     {
      "en": "Wednesday at 3:30, at the museum",
      "he": "ביום רביעי בשלוש וחצי, במוזיאון"
     },
     {
      "en": "Wednesday at 8:45, at the station",
      "he": "ביום רביעי ברבע לתשע, בתחנה"
     },
     {
      "en": "Tuesday at 9:00, at the café",
      "he": "ביום שלישי בתשע, בבית הקפה"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   }
  ]
 },
 "it16": {
  "title": {
   "en": "Do you like dogs?",
   "he": "אתה אוהב כלבים?"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, ti piace l'Italia?",
    "en": "Dani, do you like Italy?",
    "he": "דני, אתה אוהב את איטליה?"
   },
   {
    "who": "Dani",
    "t": "Sì, mi piace molto! Mi piace il caffè, mi piace la pizza…",
    "en": "Yes, I like it a lot! I like the coffee, I like the pizza…",
    "he": "כן, מאוד! אני אוהב את הקפה, אני אוהב את הפיצה...",
    "hf": "כן, מאוד! אני אוהבת את הקפה, אני אוהבת את הפיצה...",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "E ti piace ballare?",
    "en": "And do you like dancing?",
    "he": "ואתה אוהב לרקוד?"
   },
   {
    "who": "Dani",
    "t": "No, non mi piace ballare, ma mi piace cucinare.",
    "en": "No, I don't like dancing, but I like cooking.",
    "he": "לא, אני לא אוהב לרקוד, אבל אני אוהב לבשל.",
    "hf": "לא, אני לא אוהבת לרקוד, אבל אני אוהבת לבשל.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Anche a me! E ti piacciono i cani?",
    "en": "Me too! And do you like dogs? (informal)",
    "he": "גם אני! ואתה אוהב כלבים? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "I cani? A me no.",
    "en": "Dogs? Not me.",
    "he": "כלבים? אני לא."
   },
   {
    "who": "Giulia",
    "t": "No? Io ho un cane…",
    "en": "No? I have a dog…",
    "he": "לא? יש לי כלב..."
   },
   {
    "who": "Dani",
    "t": "Un cane? Ah… sì, sì, mi piacciono i cani! Molto!",
    "en": "A dog? Oh… yes, yes, I like dogs! A lot!",
    "he": "כלב? אה... כן, כן, אני אוהב כלבים! מאוד!"
   },
   {
    "who": "Giulia",
    "t": "Bene! Perché lui ha fame… e la tua pizza è qui.",
    "en": "Good! Because he's hungry… and your pizza is right here.",
    "he": "יופי! כי הוא רעב... והפיצה שלך כאן."
   },
   {
    "who": "Dani",
    "t": "La mia pizza! Giulia, non mi piace il tuo cane!",
    "en": "My pizza! Giulia, I don't like your dog! (informal)",
    "he": "הפיצה שלי! ג׳וליה, הכלב שלך לא מוצא חן בעיניי! (לא רשמי)",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani like?",
     "he": "מה דני אוהב?"
    },
    "options": [
     {
      "en": "Coffee, pizza and cooking",
      "he": "קפה, פיצה ובישול"
     },
     {
      "en": "Dancing and dogs",
      "he": "ריקודים וכלבים"
     },
     {
      "en": "Beer and dancing",
      "he": "בירה וריקודים"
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
     "en": "Why does Dani suddenly \"like\" dogs?",
     "he": "למה דני פתאום \"אוהב\" כלבים?"
    },
    "options": [
     {
      "en": "Giulia has a dog",
      "he": "לג׳וליה יש כלב"
     },
     {
      "en": "He has a new dog",
      "he": "יש לו כלב חדש"
     },
     {
      "en": "Marco likes dogs",
      "he": "מרקו אוהב כלבים"
     }
    ],
    "answer": 0,
    "lines": [
     6,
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
      "en": "The dog is after Dani's pizza",
      "he": "הכלב רוצה את הפיצה של דני"
     },
     {
      "en": "Dani cooks for the dog",
      "he": "דני מבשל לכלב"
     },
     {
      "en": "Giulia and Dani go dancing",
      "he": "ג׳וליה ודני הולכים לרקוד"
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
 "it17": {
  "title": {
   "en": "Come on, Dani!",
   "he": "נו, דני!"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Allora, Dani, che facciamo stasera?",
    "en": "So, Dani, what shall we do tonight?",
    "he": "אז, דני, מה עושים הערב?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Beh, non lo so. Magari una pizza?",
    "en": "Well, I don't know. Maybe a pizza?",
    "he": "טוב, אני לא יודע. אולי פיצה?",
    "hf": "טוב, אני לא יודעת. אולי פיצה?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Dai, sempre la pizza! Stasera andiamo a ballare.",
    "en": "Come on, always pizza! Tonight we're going dancing.",
    "he": "נו, כל הזמן פיצה! הערב הולכים לרקוד."
   },
   {
    "who": "Dani",
    "t": "A ballare? Boh… Comunque, domani lavoro.",
    "en": "Dancing? I don't know… Anyway, I'm working tomorrow.",
    "he": "לרקוד? אין לי מושג… בכל מקרה, מחר אני עובד.",
    "hf": "לרקוד? אין לי מושג… בכל מקרה, מחר אני עובדת.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Domani? Ma domani è domenica!",
    "en": "Tomorrow? But tomorrow is Sunday!",
    "he": "מחר? אבל מחר יום ראשון!"
   },
   {
    "who": "Dani",
    "t": "Domenica? Ah… infatti.",
    "en": "Sunday? Oh… right.",
    "he": "יום ראשון? אה… נכון."
   },
   {
    "who": "Giulia",
    "t": "Dai, vieni! Anche Marco e Sara!",
    "en": "Come on, come along! Marco and Sara are coming too!",
    "he": "יאללה, בוא! גם מרקו ושרה באים!"
   },
   {
    "who": "Dani",
    "t": "Marco? Ma dai! A Marco piace ballare?",
    "en": "Marco? No way! Marco likes dancing?",
    "he": "מרקו? לא יכול להיות! מרקו אוהב לרקוד?"
   },
   {
    "who": "Giulia",
    "t": "Sì, davvero. E anche a Sara.",
    "en": "Yes, really. And so does Sara.",
    "he": "כן, באמת. וגם שרה."
   },
   {
    "who": "Dani",
    "t": "Va bene, va bene… vengo. Ma a me non piace ballare!",
    "en": "OK, OK… I'm coming. But I don't like dancing!",
    "he": "טוב, טוב… אני בא. אבל אני לא אוהב לרקוד!",
    "hf": "טוב, טוב… אני באה. אבל אני לא אוהבת לרקוד!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Che bello! Magari stasera ti piace!",
    "en": "Great! Maybe tonight you'll like it!",
    "he": "איזה יופי! אולי הערב זה ימצא חן בעיניך!"
   },
   {
    "who": "Dani",
    "t": "Magari!",
    "en": "I wish!",
    "he": "הלוואי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani suggest first?",
     "he": "מה דני מציע קודם?"
    },
    "options": [
     {
      "en": "Going dancing",
      "he": "ללכת לרקוד"
     },
     {
      "en": "A pizza",
      "he": "פיצה"
     },
     {
      "en": "Staying at home",
      "he": "להישאר בבית"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why doesn't Dani's excuse work?",
     "he": "למה התירוץ של דני לא עובד?"
    },
    "options": [
     {
      "en": "Giulia works tomorrow too",
      "he": "גם ג׳וליה עובדת מחר"
     },
     {
      "en": "Marco is coming",
      "he": "מרקו בא"
     },
     {
      "en": "Tomorrow is Sunday",
      "he": "מחר יום ראשון"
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
     "en": "What does Dani mean by \"Magari!\" at the end?",
     "he": "למה דני מתכוון ב\"Magari!\" בסוף?"
    },
    "options": [
     {
      "en": "He wishes he'll like dancing",
      "he": "הלוואי שהוא יאהב לרקוד"
     },
     {
      "en": "He isn't coming",
      "he": "הוא לא בא"
     },
     {
      "en": "He wants a pizza",
      "he": "הוא רוצה פיצה"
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
 "it18": {
  "title": {
   "en": "Who paid?",
   "he": "מי שילם?"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Buongiorno, Dani! Ha dormito bene?",
    "en": "Good morning, Dani! Did you sleep well? (formal)",
    "he": "בוקר טוב, דני! ישנת טוב? (רשמי)"
   },
   {
    "who": "Dani",
    "t": "No, ho dormito male. Ieri sera abbiamo mangiato una pizza con Marco e Sara.",
    "en": "No, I slept badly. Last night we had a pizza with Marco and Sara.",
    "he": "לא, ישנתי רע. אתמול בערב אכלנו פיצה עם מרקו ושרה.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Che bello!",
    "en": "How lovely!",
    "he": "איזה יופי!"
   },
   {
    "who": "Dani",
    "t": "Sì, ma abbiamo parlato tanto. Sono stanco!",
    "en": "Yes, but we talked a lot. I'm tired!",
    "he": "כן, אבל דיברנו הרבה. אני עייף!",
    "hf": "כן, אבל דיברנו הרבה. אני עייפה!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "E chi ha pagato il conto? Marco?",
    "en": "And who paid the bill? Marco?",
    "he": "ומי שילם את החשבון? מרקו?"
   },
   {
    "who": "Dani",
    "t": "Marco? No, Marco non ha pagato. Ho pagato io!",
    "en": "Marco? No, Marco didn't pay. I paid!",
    "he": "מרקו? לא, מרקו לא שילם. אני שילמתי!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Come sempre! E oggi ha mangiato?",
    "en": "As always! And have you eaten today? (formal)",
    "he": "כמו תמיד! והיום אכלת? (רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "No, non ho mangiato niente. Non ho avuto tempo.",
    "en": "No, I haven't eaten anything. I didn't have time.",
    "he": "לא, לא אכלתי כלום. לא היה לי זמן.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Allora ecco un caffè. Prego!",
    "en": "Then here's a coffee. There you go!",
    "he": "אז הנה קפה. בבקשה!"
   },
   {
    "who": "Dani",
    "t": "Grazie, signora! Quanto costa?",
    "en": "Thank you, signora! How much is it?",
    "he": "תודה, גברתי! כמה זה עולה?"
   },
   {
    "who": "Signora Rossi",
    "t": "Niente, Dani. Oggi ha pagato Marco!",
    "en": "Nothing, Dani. Today Marco has paid!",
    "he": "כלום, דני. היום מרקו שילם!"
   },
   {
    "who": "Dani",
    "t": "Marco? Ma dai!",
    "en": "Marco? No way!",
    "he": "מרקו? לא יכול להיות!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why did Dani sleep badly?",
     "he": "למה דני ישן רע?"
    },
    "options": [
     {
      "en": "He worked all night",
      "he": "הוא עבד כל הלילה"
     },
     {
      "en": "Giulia's dog barked",
      "he": "הכלב של ג׳וליה נבח"
     },
     {
      "en": "They talked a lot last night",
      "he": "הם דיברו הרבה אתמול בערב"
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
     "en": "Who paid for the pizza?",
     "he": "מי שילם על הפיצה?"
    },
    "options": [
     {
      "en": "Dani",
      "he": "דני"
     },
     {
      "en": "Marco",
      "he": "מרקו"
     },
     {
      "en": "Sara",
      "he": "שרה"
     }
    ],
    "answer": 0,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Why doesn't Dani pay for his breakfast?",
     "he": "למה דני לא משלם על ארוחת הבוקר?"
    },
    "options": [
     {
      "en": "Signora Rossi invites him",
      "he": "הגברת רוסי מזמינה אותו"
     },
     {
      "en": "Marco has paid for it",
      "he": "מרקו שילם עליה"
     },
     {
      "en": "He has no money",
      "he": "אין לו כסף"
     }
    ],
    "answer": 1,
    "lines": [
     10
    ]
   }
  ]
 },
 "it19": {
  "title": {
   "en": "Marco in Rome?",
   "he": "מרקו ברומא?"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Ciao, Giulia! Dove sei andata ieri?",
    "en": "Hi, Giulia! Where did you go yesterday? (informal)",
    "he": "היי, ג׳וליה! לאן הלכת אתמול? (לא רשמי)",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Sono andata al mare con Sara. E tu?",
    "en": "I went to the beach with Sara. And you?",
    "he": "הלכתי לים עם שרה. ואתה?"
   },
   {
    "who": "Dani",
    "t": "Io ho lavorato tutto il giorno. Sono stanco!",
    "en": "I worked all day. I'm tired!",
    "he": "אני עבדתי כל היום. אני עייף!",
    "hf": "אני עבדתי כל היום. אני עייפה!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Che peccato! E Marco? Dov'è?",
    "en": "What a shame! And Marco? Where is he?",
    "he": "חבל! ומרקו? איפה הוא?"
   },
   {
    "who": "Dani",
    "t": "Marco? È tornato a Roma stamattina.",
    "en": "Marco? He went back to Rome this morning.",
    "he": "מרקו? הוא חזר לרומא הבוקר.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "A Roma? Ma… Marco è qui!",
    "en": "To Rome? But… Marco is here!",
    "he": "לרומא? אבל… מרקו כאן!"
   },
   {
    "who": "Marco",
    "t": "Ciao, Giulia! Ciao, Dani!",
    "en": "Hi, Giulia! Hi, Dani!",
    "he": "היי, ג׳וליה! היי, דני!"
   },
   {
    "who": "Dani",
    "t": "Marco! Non sei tornato a Roma?",
    "en": "Marco! Didn't you go back to Rome? (informal)",
    "he": "מרקו! לא חזרת לרומא? (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Sono arrivato alla stazione alle nove… e il treno? Alle otto e mezza!",
    "en": "I got to the station at nine… and the train? At half past eight!",
    "he": "הגעתי לתחנה בתשע… והרכבת? בשמונה וחצי!"
   },
   {
    "who": "Giulia",
    "t": "Ma dai! Marco, sempre così!",
    "en": "No way! Marco, you're always like this!",
    "he": "לא יכול להיות! מרקו, תמיד אותו דבר!"
   },
   {
    "who": "Marco",
    "t": "Comunque… sabato andiamo al mare insieme?",
    "en": "Anyway… shall we go to the beach together on Saturday?",
    "he": "בכל מקרה… בשבת נלך ביחד לים?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Al mare? Va bene. Ma il treno è alle otto, Marco!",
    "en": "To the beach? OK. But the train is at eight, Marco!",
    "he": "לים? בסדר. אבל הרכבת בשמונה, מרקו!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where did Giulia go yesterday?",
     "he": "לאן ג׳וליה הלכה אתמול?"
    },
    "options": [
     {
      "en": "To the beach with Sara",
      "he": "לים עם שרה"
     },
     {
      "en": "To Rome with Marco",
      "he": "לרומא עם מרקו"
     },
     {
      "en": "Nowhere: she worked",
      "he": "לשום מקום: היא עבדה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why is Marco still here?",
     "he": "למה מרקו עדיין כאן?"
    },
    "options": [
     {
      "en": "He doesn't like Rome",
      "he": "הוא לא אוהב את רומא"
     },
     {
      "en": "His parents came to see him",
      "he": "ההורים שלו באו לבקר אותו"
     },
     {
      "en": "He got to the station after the train had left",
      "he": "הוא הגיע לתחנה אחרי שהרכבת יצאה"
     }
    ],
    "answer": 2,
    "lines": [
     8
    ]
   },
   {
    "q": {
     "en": "What does Marco suggest?",
     "he": "מה מרקו מציע?"
    },
    "options": [
     {
      "en": "Going to Rome on Saturday",
      "he": "לנסוע לרומא בשבת"
     },
     {
      "en": "Going to the beach together on Saturday",
      "he": "ללכת ביחד לים בשבת"
     },
     {
      "en": "A pizza tonight",
      "he": "פיצה הערב"
     }
    ],
    "answer": 1,
    "lines": [
     10
    ]
   }
  ]
 },
 "it20": {
  "title": {
   "en": "Where are the keys?",
   "he": "איפה המפתחות?"
  },
  "lines": [
   {
    "who": "Sara",
    "t": "Marco, dove hai messo le chiavi?",
    "en": "Marco, where did you put the keys? (informal)",
    "he": "מרקו, איפה שמת את המפתחות? (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Le chiavi? Boh! Non lo so.",
    "en": "The keys? No idea! I don't know.",
    "he": "המפתחות? אין לי מושג! אני לא יודע."
   },
   {
    "who": "Sara",
    "t": "Che cosa hai fatto ieri?",
    "en": "What did you do yesterday?",
    "he": "מה עשית אתמול?"
   },
   {
    "who": "Marco",
    "t": "Ieri ho preso un caffè con Dani.",
    "en": "Yesterday I had a coffee with Dani.",
    "he": "אתמול שתיתי קפה עם דני.",
    "use": true
   },
   {
    "who": "Sara",
    "t": "E la sera?",
    "en": "And in the evening?",
    "he": "ובערב?"
   },
   {
    "who": "Marco",
    "t": "Abbiamo visto un film a casa di Dani.",
    "en": "We watched a film at Dani's place.",
    "he": "ראינו סרט אצל דני.",
    "use": true
   },
   {
    "who": "Sara",
    "t": "Dani, hai visto le chiavi di Marco?",
    "en": "Dani, have you seen Marco's keys? (informal)",
    "he": "דני, ראית את המפתחות של מרקו? (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "Io? No. Ma la signora Rossi mi ha scritto un messaggio.",
    "en": "Me? No. But Signora Rossi has sent me a message.",
    "he": "אני? לא. אבל הגברת רוסי כתבה לי הודעה.",
    "use": true
   },
   {
    "who": "Sara",
    "t": "Un messaggio? Che cosa ha scritto?",
    "en": "A message? What did she write?",
    "he": "הודעה? מה היא כתבה?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ha scritto che le chiavi di Marco sono da lei!",
    "en": "She wrote that Marco's keys are at her place!",
    "he": "היא כתבה שהמפתחות של מרקו אצלה!"
   },
   {
    "who": "Marco",
    "t": "Ah, ho capito! Grazie, Dani. Andiamo!",
    "en": "Oh, I see! Thanks, Dani. Let's go!",
    "he": "אה, הבנתי! תודה, דני. בואו נלך!"
   },
   {
    "who": "Sara",
    "t": "Sì… ma dove hai messo il telefono?",
    "en": "Yes… but where did you put your phone?",
    "he": "כן… אבל איפה שמת את הטלפון?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What did Marco do yesterday evening?",
     "he": "מה מרקו עשה אתמול בערב?"
    },
    "options": [
     {
      "en": "He went to Rome",
      "he": "הוא נסע לרומא"
     },
     {
      "en": "He watched a film at Dani's",
      "he": "הוא ראה סרט אצל דני"
     },
     {
      "en": "He worked",
      "he": "הוא עבד"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "How does Dani know where the keys are?",
     "he": "איך דני יודע איפה המפתחות?"
    },
    "options": [
     {
      "en": "Signora Rossi wrote him a message",
      "he": "הגברת רוסי כתבה לו הודעה"
     },
     {
      "en": "He saw them on the table",
      "he": "הוא ראה אותם על השולחן"
     },
     {
      "en": "Marco told him",
      "he": "מרקו סיפר לו"
     }
    ],
    "answer": 0,
    "lines": [
     7,
     9
    ]
   },
   {
    "q": {
     "en": "What has Marco lost at the end?",
     "he": "מה מרקו איבד בסוף?"
    },
    "options": [
     {
      "en": "His keys, again",
      "he": "שוב את המפתחות"
     },
     {
      "en": "His coffee",
      "he": "את הקפה"
     },
     {
      "en": "His phone",
      "he": "את הטלפון"
     }
    ],
    "answer": 2,
    "lines": [
     11
    ]
   }
  ]
 },
 "it21": {
  "title": {
   "en": "Nothing in the fridge",
   "he": "אין כלום במקרר"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Marco, ho fame. Cosa c'è da mangiare?",
    "en": "Marco, I'm hungry. What is there to eat?",
    "he": "מרקו, אני רעב. מה יש לאכול?",
    "hf": "מרקו, אני רעבה. מה יש לאכול?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Boh… in frigo non c'è niente.",
    "en": "No idea… there's nothing in the fridge.",
    "he": "אין לי מושג… אין כלום במקרר."
   },
   {
    "who": "Dani",
    "t": "Niente? Che peccato! C'è un bar qui vicino?",
    "en": "Nothing? What a shame! Is there a café near here?",
    "he": "כלום? חבל! יש פה בית קפה קרוב?"
   },
   {
    "who": "Marco",
    "t": "Sì, a destra… no, a sinistra. Ma oggi ci sono tanti turisti.",
    "en": "Yes, on the right… no, on the left. But there are lots of tourists today.",
    "he": "כן, ימינה… לא, שמאלה. אבל היום יש המון תיירים.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Non c'è problema. Andiamo!",
    "en": "No problem. Let's go!",
    "he": "אין בעיה. בוא נלך!"
   },
   {
    "who": "Dani",
    "t": "Buonasera! Ci sono posti liberi?",
    "en": "Good evening! Are there any free seats?",
    "he": "ערב טוב! יש מקומות פנויים?"
   },
   {
    "who": "Cameriere",
    "t": "No, scusi. Oggi c'è tanta gente!",
    "en": "No, sorry. There are so many people today! (formal)",
    "he": "לא, סליחה. היום יש המון אנשים! (רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Allora andiamo a casa.",
    "en": "Let's go home, then.",
    "he": "אז בוא נלך הביתה."
   },
   {
    "who": "Giulia",
    "t": "Buonasera! C'è Marco?",
    "en": "Good evening! Is Marco in?",
    "he": "ערב טוב! מרקו נמצא?"
   },
   {
    "who": "Marco",
    "t": "Sì, sono qui! Che cosa c'è?",
    "en": "Yes, I'm here! What's up?",
    "he": "כן, אני כאן! מה קרה?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Niente. Ho una pizza… ma c'è un problema: c'è anche il mio cane!",
    "en": "Nothing. I've got a pizza… but there's a problem: my dog is here too!",
    "he": "כלום. יש לי פיצה… אבל יש בעיה: גם הכלב שלי כאן!"
   },
   {
    "who": "Dani",
    "t": "Il cane? Ma dai! La pizza, Giulia, la pizza!",
    "en": "The dog? No way! The pizza, Giulia, the pizza!",
    "he": "הכלב? לא יכול להיות! הפיצה, ג׳וליה, הפיצה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why do Dani and Marco go out?",
     "he": "למה דני ומרקו יוצאים?"
    },
    "options": [
     {
      "en": "There's no wifi",
      "he": "אין וויי־פיי"
     },
     {
      "en": "It's Marco's birthday",
      "he": "יש למרקו יום הולדת"
     },
     {
      "en": "There's nothing in the fridge",
      "he": "אין כלום במקרר"
     }
    ],
    "answer": 2,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why can't they eat at the café?",
     "he": "למה הם לא יכולים לאכול בבית הקפה?"
    },
    "options": [
     {
      "en": "It's closed",
      "he": "הוא סגור"
     },
     {
      "en": "There are no free seats: too many people",
      "he": "אין מקומות פנויים: יש יותר מדי אנשים"
     },
     {
      "en": "Marco has no money",
      "he": "אין למרקו כסף"
     }
    ],
    "answer": 1,
    "lines": [
     5,
     6
    ]
   },
   {
    "q": {
     "en": "What's the problem with Giulia's pizza?",
     "he": "מה הבעיה עם הפיצה של ג׳וליה?"
    },
    "options": [
     {
      "en": "Her dog is with her",
      "he": "הכלב שלה איתה"
     },
     {
      "en": "It's cold",
      "he": "היא קרה"
     },
     {
      "en": "There's only one",
      "he": "יש רק אחת"
     }
    ],
    "answer": 0,
    "lines": [
     10
    ]
   }
  ]
 },
 "it22": {
  "title": {
   "en": "Can I pay by card?",
   "he": "אפשר לשלם בכרטיס?"
  },
  "lines": [
   {
    "who": "Marco",
    "t": "Signora, il conto, per favore. Posso pagare con la carta?",
    "en": "Signora, the bill, please. Can I pay by card?",
    "he": "גברתי, את החשבון, בבקשה. אפשר לשלם בכרטיס?"
   },
   {
    "who": "Signora Rossi",
    "t": "Con la carta? No, no: qui non si può.",
    "en": "By card? No, no: you can't here.",
    "he": "בכרטיס? לא, לא: פה אי אפשר.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ah… Dani, puoi pagare tu?",
    "en": "Oh… Dani, can you pay? (informal)",
    "he": "אה… דני, אתה יכול לשלם? (לא רשמי)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Io? Ma Marco, ieri ho pagato io!",
    "en": "Me? But Marco, I paid yesterday!",
    "he": "אני? אבל מרקו, אתמול אני שילמתי!"
   },
   {
    "who": "Marco",
    "t": "Scusa, devo andare. Sara è alla stazione!",
    "en": "Sorry, I have to go. Sara is at the station! (informal)",
    "he": "סליחה, אני חייב ללכת. שרה בתחנה! (לא רשמי)",
    "hf": "סליחה, אני חייבת ללכת. שרה בתחנה! (לא רשמי)",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Marco! Puoi aspettare un momento?",
    "en": "Marco! Can you wait a moment? (informal)",
    "he": "מרקו! אתה יכול לחכות רגע? (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Cosa devo fare, signora?",
    "en": "What do I have to do, signora?",
    "he": "מה אני צריך לעשות, גברתי?"
   },
   {
    "who": "Signora Rossi",
    "t": "Devi pagare il conto: due caffè, quattro euro.",
    "en": "You have to pay the bill: two coffees, four euros. (informal)",
    "he": "אתה צריך לשלם את החשבון: שני קפה, ארבעה אירו. (לא רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ma non ho niente!",
    "en": "But I haven't got anything!",
    "he": "אבל אין לי כלום!"
   },
   {
    "who": "Dani",
    "t": "Va bene, va bene… Posso pagare io.",
    "en": "OK, OK… I can pay.",
    "he": "טוב, טוב… אני יכול לשלם."
   },
   {
    "who": "Signora Rossi",
    "t": "Grazie, Dani. E tu, Marco: domani devi venire qui a lavorare!",
    "en": "Thank you, Dani. And you, Marco: tomorrow you have to come here and work!",
    "he": "תודה, דני. ואתה, מרקו: מחר אתה צריך לבוא לכאן ולעבוד!"
   },
   {
    "who": "Marco",
    "t": "Lavorare? Domani non posso venire: devo andare a Roma con Sara!",
    "en": "Work? I can't come tomorrow: I have to go to Rome with Sara!",
    "he": "לעבוד? מחר אני לא יכול לבוא: אני צריך לנסוע לרומא עם שרה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Marco pay?",
     "he": "למה מרקו לא יכול לשלם?"
    },
    "options": [
     {
      "en": "You can't pay by card at the café",
      "he": "אי אפשר לשלם בכרטיס בבית הקפה"
     },
     {
      "en": "He has lost his card",
      "he": "הוא איבד את הכרטיס"
     },
     {
      "en": "The café is closed",
      "he": "בית הקפה סגור"
     }
    ],
    "answer": 0,
    "lines": [
     0,
     1
    ]
   },
   {
    "q": {
     "en": "Who pays in the end?",
     "he": "מי משלם בסוף?"
    },
    "options": [
     {
      "en": "Marco",
      "he": "מרקו"
     },
     {
      "en": "Dani",
      "he": "דני"
     },
     {
      "en": "Sara",
      "he": "שרה"
     }
    ],
    "answer": 1,
    "lines": [
     9
    ]
   },
   {
    "q": {
     "en": "What does Signora Rossi tell Marco to do?",
     "he": "מה הגברת רוסי אומרת למרקו לעשות?"
    },
    "options": [
     {
      "en": "Pay by card tomorrow",
      "he": "לשלם מחר בכרטיס"
     },
     {
      "en": "Go to the station",
      "he": "ללכת לתחנה"
     },
     {
      "en": "Come and work at the café tomorrow",
      "he": "לבוא מחר לעבוד בבית הקפה"
     }
    ],
    "answer": 2,
    "lines": [
     10
    ]
   }
  ]
 },
 "it23": {
  "title": {
   "en": "At the market",
   "he": "בשוק"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Allora, Dani, cosa c'è da mangiare stasera?",
    "en": "So, Dani, what's for dinner tonight?",
    "he": "אז, דני, מה אוכלים הערב?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Pizza! Ma prima prendiamo dei pomodori.",
    "en": "Pizza! But first let's get some tomatoes.",
    "he": "פיצה! אבל קודם ניקח עגבניות.",
    "use": true
   },
   {
    "who": "Fruttivendolo",
    "t": "Buongiorno! Cosa prende?",
    "en": "Good morning! What will you have?",
    "he": "בוקר טוב! מה תיקח?"
   },
   {
    "who": "Dani",
    "t": "Un chilo di pomodori, per favore. E quanto costano le mele?",
    "en": "A kilo of tomatoes, please. And how much are the apples?",
    "he": "קילו עגבניות, בבקשה. וכמה עולים התפוחים?",
    "use": true
   },
   {
    "who": "Fruttivendolo",
    "t": "Due euro al chilo.",
    "en": "Two euros a kilo.",
    "he": "שני אירו לקילו."
   },
   {
    "who": "Dani",
    "t": "Mi dà anche mezzo chilo di mele?",
    "en": "Can I have half a kilo of apples too? (formal)",
    "he": "אפשר גם חצי קילו תפוחים? (רשמי)",
    "use": true
   },
   {
    "who": "Fruttivendolo",
    "t": "Ecco! Altro?",
    "en": "Here you are! Anything else?",
    "he": "בבקשה! עוד משהו?"
   },
   {
    "who": "Dani",
    "t": "Sì, due etti di formaggio.",
    "en": "Yes, two hundred grams of cheese.",
    "he": "כן, מאתיים גרם גבינה."
   },
   {
    "who": "Fruttivendolo",
    "t": "Formaggio? Qui non c'è formaggio, signore!",
    "en": "Cheese? There's no cheese here, sir!",
    "he": "גבינה? אין פה גבינה, אדוני!"
   },
   {
    "who": "Giulia",
    "t": "Dani! Qui c'è la frutta, non il formaggio!",
    "en": "Dani! It's fruit here, not cheese!",
    "he": "דני! פה יש פירות, לא גבינה!"
   },
   {
    "who": "Dani",
    "t": "Ah… infatti. Basta così, grazie!",
    "en": "Oh… right. That's all, thanks!",
    "he": "אה… נכון. זה הכול, תודה!"
   },
   {
    "who": "Giulia",
    "t": "Dai, andiamo. Io prendo il formaggio e una bottiglia di vino rosso. E tu devi cucinare!",
    "en": "Come on, let's go. I'll get the cheese and a bottle of red wine. And you have to cook!",
    "he": "יאללה, בוא. אני אקח את הגבינה ובקבוק יין אדום. ואתה צריך לבשל!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is Dani making tonight?",
     "he": "מה דני מכין הערב?"
    },
    "options": [
     {
      "en": "A fruit salad",
      "he": "סלט פירות"
     },
     {
      "en": "Pizza",
      "he": "פיצה"
     },
     {
      "en": "Nothing: they are going out",
      "he": "כלום: הם יוצאים"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How much are the apples?",
     "he": "כמה עולים התפוחים?"
    },
    "options": [
     {
      "en": "Two euros for half a kilo",
      "he": "שני אירו לחצי קילו"
     },
     {
      "en": "Ten euros",
      "he": "עשרה אירו"
     },
     {
      "en": "Two euros a kilo",
      "he": "שני אירו לקילו"
     }
    ],
    "answer": 2,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why can't Dani buy cheese there?",
     "he": "למה דני לא יכול לקנות שם גבינה?"
    },
    "options": [
     {
      "en": "The greengrocer only sells fruit and vegetables",
      "he": "המוכר מוכר רק פירות וירקות"
     },
     {
      "en": "It is too expensive",
      "he": "זה יקר מדי"
     },
     {
      "en": "Giulia has some at home",
      "he": "לג׳וליה יש בבית"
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
 "it24": {
  "title": {
   "en": "To Rome!",
   "he": "לרומא!"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, il treno parte alle nove! Hai il biglietto?",
    "en": "Dani, the train leaves at nine! Have you got your ticket? (informal)",
    "he": "דני, הרכבת יוצאת בתשע! יש לך כרטיס? (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "No… Scusi! Un biglietto per Roma, per favore.",
    "en": "No… Excuse me! A ticket to Rome, please.",
    "he": "לא… סליחה! כרטיס לרומא, בבקשה."
   },
   {
    "who": "Impiegata",
    "t": "Solo andata o andata e ritorno?",
    "en": "One way or return?",
    "he": "רק הלוך או הלוך ושוב?"
   },
   {
    "who": "Dani",
    "t": "Andata e ritorno. Da che binario parte il treno?",
    "en": "Return. Which platform does the train leave from?",
    "he": "הלוך ושוב. מאיזה רציף יוצאת הרכבת?",
    "use": true
   },
   {
    "who": "Impiegata",
    "t": "Binario tre. Ma oggi il treno è in ritardo.",
    "en": "Platform three. But the train is late today.",
    "he": "רציף שלוש. אבל היום הרכבת מאחרת.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "In ritardo? Meno male!",
    "en": "Late? Thank goodness!",
    "he": "מאחרת? איזה מזל!"
   },
   {
    "who": "Dani",
    "t": "Siamo a Roma! Scusi, signora, per piazza Navona?",
    "en": "We're in Rome! Excuse me, madam, how do we get to Piazza Navona? (formal)",
    "he": "אנחנו ברומא! סליחה, גברתי, איך מגיעים לפיאצה נבונה? (רשמי)",
    "use": true
   },
   {
    "who": "Una signora",
    "t": "Vada sempre dritto, attraversi la piazza e prenda la seconda a sinistra.",
    "en": "Go straight on, cross the square and take the second on the left. (formal)",
    "he": "תמשיך ישר, תחצה את הכיכר ותיקח את השנייה שמאלה. (רשמי)"
   },
   {
    "who": "Giulia",
    "t": "È lontano?",
    "en": "Is it far?",
    "he": "זה רחוק?"
   },
   {
    "who": "Una signora",
    "t": "No, sono cinque minuti a piedi.",
    "en": "No, it's five minutes on foot.",
    "he": "לא, זה חמש דקות ברגל."
   },
   {
    "who": "Giulia",
    "t": "Grazie! Dani, Marco ha scritto: a destra e sempre dritto.",
    "en": "Thank you! Dani, Marco has written: right and straight on.",
    "he": "תודה! דני, מרקו כתב: ימינה ואז ישר."
   },
   {
    "who": "Dani",
    "t": "A destra? Marco… sempre a destra! Andiamo a sinistra!",
    "en": "Right? Marco… always to the right! Let's go left!",
    "he": "ימינה? מרקו… תמיד ימינה! בואי נלך שמאלה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What ticket does Dani buy?",
     "he": "איזה כרטיס דני קונה?"
    },
    "options": [
     {
      "en": "A one-way ticket to Rome",
      "he": "כרטיס הלוך בלבד לרומא"
     },
     {
      "en": "Two tickets",
      "he": "שני כרטיסים"
     },
     {
      "en": "A return ticket to Rome",
      "he": "כרטיס הלוך ושוב לרומא"
     }
    ],
    "answer": 2,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why does Giulia say \"Meno male!\"?",
     "he": "למה ג׳וליה אומרת \"Meno male!\"?"
    },
    "options": [
     {
      "en": "The train is late, so they have time",
      "he": "הרכבת מאחרת, אז יש להם זמן"
     },
     {
      "en": "The train is on time",
      "he": "הרכבת בזמן"
     },
     {
      "en": "Marco is at the station",
      "he": "מרקו בתחנה"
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
     "en": "Whose directions does Dani follow?",
     "he": "לפי ההוראות של מי דני הולך?"
    },
    "options": [
     {
      "en": "Marco's",
      "he": "של מרקו"
     },
     {
      "en": "The lady's",
      "he": "של הגברת"
     },
     {
      "en": "Giulia's",
      "he": "של ג׳וליה"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     10,
     11
    ]
   }
  ]
 },
 "it25": {
  "title": {
   "en": "Marco is ill",
   "he": "מרקו חולה"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Ciao, Marco! Allora, oggi devi lavorare qui!",
    "en": "Hi, Marco! So, today you have to work here! (informal)",
    "he": "היי, מרקו! אז היום אתה צריך לעבוד פה! (לא רשמי)"
   },
   {
    "who": "Marco",
    "t": "Signora, scusi… oggi sto male.",
    "en": "Signora, I'm sorry… I'm ill today. (formal)",
    "he": "גברתי, סליחה… היום אני חולה. (רשמי)",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Che cos'hai?",
    "en": "What's the matter? (informal)",
    "he": "מה יש לך? (לא רשמי)"
   },
   {
    "who": "Marco",
    "t": "Ho mal di testa e mi fa male la gola.",
    "en": "I've got a headache and my throat hurts.",
    "he": "כואב לי הראש וכואב לי הגרון.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Da quando?",
    "en": "Since when?",
    "he": "ממתי?"
   },
   {
    "who": "Marco",
    "t": "Da ieri sera. E ho anche la febbre!",
    "en": "Since last night. And I've got a fever too!",
    "he": "מאתמול בערב. ויש לי גם חום!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ieri sera? Ma ieri sera sei andato a ballare con Sara!",
    "en": "Last night? But last night you went dancing with Sara! (informal)",
    "he": "אתמול בערב? אבל אתמול בערב הלכת לרקוד עם שרה! (לא רשמי)"
   },
   {
    "who": "Marco",
    "t": "Sì… e adesso mi fanno male anche i piedi.",
    "en": "Yes… and now my feet hurt too.",
    "he": "כן… ועכשיו כואבות לי גם כפות הרגליים.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Ma dai, Marco! Ecco un caffè. Stai meglio adesso?",
    "en": "Oh, come on, Marco! Here's a coffee. Are you better now? (informal)",
    "he": "נו באמת, מרקו! הנה קפה. אתה מרגיש יותר טוב עכשיו? (לא רשמי)"
   },
   {
    "who": "Marco",
    "t": "Sì, adesso sto meglio, grazie!",
    "en": "Yes, I'm better now, thanks!",
    "he": "כן, עכשיו אני מרגיש יותר טוב, תודה!"
   },
   {
    "who": "Signora Rossi",
    "t": "Bene! Allora puoi lavorare.",
    "en": "Good! Then you can work. (informal)",
    "he": "יופי! אז אתה יכול לעבוד. (לא רשמי)"
   },
   {
    "who": "Marco",
    "t": "Lavorare? Ah… no, no: mi fa male la testa!",
    "en": "Work? Oh… no, no: my head hurts!",
    "he": "לעבוד? אה… לא, לא: כואב לי הראש!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Marco say is wrong with him?",
     "he": "מה מרקו אומר שיש לו?"
    },
    "options": [
     {
      "en": "A headache, a sore throat and a fever",
      "he": "כאב ראש, כאב גרון וחום"
     },
     {
      "en": "A stomach ache",
      "he": "כאב בטן"
     },
     {
      "en": "Nothing: he is just tired",
      "he": "כלום: הוא רק עייף"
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
     "en": "What did Marco do last night?",
     "he": "מה מרקו עשה אתמול בערב?"
    },
    "options": [
     {
      "en": "He worked at the café",
      "he": "עבד בבית הקפה"
     },
     {
      "en": "He went to the doctor",
      "he": "הלך לרופא"
     },
     {
      "en": "He went dancing with Sara",
      "he": "הלך לרקוד עם שרה"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "When does Marco's headache come back?",
     "he": "מתי כאב הראש של מרקו חוזר?"
    },
    "options": [
     {
      "en": "When Dani arrives",
      "he": "כשדני מגיע"
     },
     {
      "en": "When Signora Rossi says he can work",
      "he": "כשהגברת רוסי אומרת שהוא יכול לעבוד"
     },
     {
      "en": "Before the coffee",
      "he": "לפני הקפה"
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
 "it26": {
  "title": {
   "en": "The jacket",
   "he": "הז׳קט"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, questa giacca è per te!",
    "en": "Dani, this jacket is just right for you! (informal)",
    "he": "דני, הז׳קט הזה בדיוק בשבילך! (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "Sì, mi piace molto. Scusi, posso provarla?",
    "en": "Yes, I really like it. Excuse me, can I try it on? (the jacket; formal)",
    "he": "כן, הוא מאוד מוצא חן בעיניי. סליחה, אפשר למדוד אותו? (את הז׳קט; רשמי)",
    "use": true
   },
   {
    "who": "Commessa",
    "t": "Certo, prego!",
    "en": "Of course, go ahead!",
    "he": "בטח, בבקשה!"
   },
   {
    "who": "Dani",
    "t": "Allora, Giulia? Ti piace?",
    "en": "So, Giulia? Do you like it? (informal)",
    "he": "נו, ג׳וליה? זה מוצא חן בעינייך? (לא רשמי)"
   },
   {
    "who": "Giulia",
    "t": "Sì, ti sta molto bene! Quanto costa?",
    "en": "Yes, it really suits you! How much is it? (informal)",
    "he": "כן, זה מאוד יפה עליך! כמה זה עולה? (לא רשמי)"
   },
   {
    "who": "Commessa",
    "t": "Cento euro.",
    "en": "A hundred euros.",
    "he": "מאה אירו."
   },
   {
    "who": "Dani",
    "t": "Cento euro? Beh… va bene, la prendo!",
    "en": "A hundred euros? Well… OK, I'll take it! (the jacket)",
    "he": "מאה אירו? טוב… בסדר, אני אקח אותו! (את הז׳קט)",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ma dov'è la mia carta? Non la trovo!",
    "en": "But where's my card? I can't find it!",
    "he": "אבל איפה הכרטיס שלי? אני לא מוצא אותו!",
    "hf": "אבל איפה הכרטיס שלי? אני לא מוצאת אותו!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "La carta? Ieri sera Marco ha pagato la pizza con la tua carta!",
    "en": "Your card? Last night Marco paid for the pizza with your card! (informal)",
    "he": "הכרטיס? אתמול בערב מרקו שילם על הפיצה עם הכרטיס שלך! (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "Con la mia carta? Ma dai! Lo chiamo adesso.",
    "en": "With my card? No way! I'll call him now.",
    "he": "עם הכרטיס שלי? לא יכול להיות! אני מתקשר אליו עכשיו.",
    "hf": "עם הכרטיס שלי? לא יכול להיות! אני מתקשרת אליו עכשיו.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ciao, Dani! Sì, ho la tua carta. Ti aspetto al bar!",
    "en": "Hi, Dani! Yes, I've got your card. I'll wait for you at the café! (informal)",
    "he": "היי, דני! כן, הכרטיס שלך אצלי. אני אחכה לך בבית הקפה! (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "Scusi, signora: la prendo domani!",
    "en": "Excuse me, madam: I'll take it tomorrow! (the jacket; formal)",
    "he": "סליחה, גברתי: אני אקח אותו מחר! (את הז׳קט; רשמי)",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani try on?",
     "he": "מה דני מודד?"
    },
    "options": [
     {
      "en": "A jacket",
      "he": "ז׳קט"
     },
     {
      "en": "Shoes",
      "he": "נעליים"
     },
     {
      "en": "A shirt",
      "he": "חולצה"
     }
    ],
    "answer": 0,
    "lines": [
     0,
     1
    ]
   },
   {
    "q": {
     "en": "Why can't Dani pay?",
     "he": "למה דני לא יכול לשלם?"
    },
    "options": [
     {
      "en": "The shop doesn't take cards",
      "he": "החנות לא מקבלת כרטיסים"
     },
     {
      "en": "Marco has his card",
      "he": "הכרטיס שלו אצל מרקו"
     },
     {
      "en": "It's too expensive",
      "he": "זה יקר מדי"
     }
    ],
    "answer": 1,
    "lines": [
     7,
     8,
     10
    ]
   },
   {
    "q": {
     "en": "When will Dani take the jacket?",
     "he": "מתי דני ייקח את הז׳קט?"
    },
    "options": [
     {
      "en": "Right now",
      "he": "עכשיו"
     },
     {
      "en": "Never: Giulia buys it",
      "he": "אף פעם: ג׳וליה קונה אותו"
     },
     {
      "en": "Tomorrow",
      "he": "מחר"
     }
    ],
    "answer": 2,
    "lines": [
     11
    ]
   }
  ]
 },
 "it27": {
  "title": {
   "en": "An invitation",
   "he": "הזמנה"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Giulia, ti va di andare al cinema stasera?",
    "en": "Giulia, do you fancy going to the cinema tonight? (informal)",
    "he": "ג׳וליה, בא לך ללכת לקולנוע הערב? (לא רשמי)",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Stasera? Mi dispiace, non posso: ho già un impegno.",
    "en": "Tonight? I'm sorry, I can't: I've already got plans.",
    "he": "הערב? מצטערת, אני לא יכולה: כבר יש לי תוכניות.",
    "hm": "הערב? מצטער, אני לא יכול: כבר יש לי תוכניות.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Che peccato! Magari domani?",
    "en": "What a shame! Maybe tomorrow?",
    "he": "חבל! אולי מחר?"
   },
   {
    "who": "Giulia",
    "t": "Domani sì, volentieri! A che ora?",
    "en": "Tomorrow, yes, I'd love to! What time?",
    "he": "מחר כן, בשמחה! באיזו שעה?"
   },
   {
    "who": "Dani",
    "t": "Alle otto e mezza?",
    "en": "At half past eight?",
    "he": "בשמונה וחצי?"
   },
   {
    "who": "Giulia",
    "t": "Facciamo alle nove? Domani lavoro tutto il giorno.",
    "en": "Shall we make it nine? Tomorrow I'm working all day.",
    "he": "נקבע לתשע? מחר אני עובדת כל היום.",
    "hm": "נקבע לתשע? מחר אני עובד כל היום.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Va bene. Dove ci vediamo?",
    "en": "OK. Where shall we meet?",
    "he": "בסדר. איפה ניפגש?"
   },
   {
    "who": "Giulia",
    "t": "Davanti al bar della signora Rossi.",
    "en": "In front of Signora Rossi's café.",
    "he": "מול בית הקפה של הגברת רוסי."
   },
   {
    "who": "Signora Rossi",
    "t": "Il cinema? Che bello! Anche a me piace il cinema!",
    "en": "The cinema? How lovely! I like the cinema too!",
    "he": "קולנוע? איזה יופי! גם אני אוהבת קולנוע!",
    "hm": "קולנוע? איזה יופי! גם אני אוהב קולנוע!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Allora… Le va di venire con noi, signora?",
    "en": "Well then… would you like to come with us, signora? (formal)",
    "he": "אז… מתחשק לך לבוא איתנו, גברתי? (רשמי)",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Volentieri! E chiamo anche Marco e Sara!",
    "en": "I'd love to! And I'll call Marco and Sara too!",
    "he": "בשמחה! ואני אתקשר גם למרקו ולשרה!"
   },
   {
    "who": "Dani",
    "t": "Anche Marco e Sara? Beh… perché no?",
    "en": "Marco and Sara too? Well… why not?",
    "he": "גם מרקו ושרה? טוב… למה לא?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Giulia go tonight?",
     "he": "למה ג׳וליה לא יכולה ללכת הערב?"
    },
    "options": [
     {
      "en": "She doesn't like the cinema",
      "he": "היא לא אוהבת קולנוע"
     },
     {
      "en": "She already has plans",
      "he": "כבר יש לה תוכניות"
     },
     {
      "en": "She's ill",
      "he": "היא חולה"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "When and where do they meet?",
     "he": "מתי ואיפה הם נפגשים?"
    },
    "options": [
     {
      "en": "Tonight at eight, at the cinema",
      "he": "הערב בשמונה, בקולנוע"
     },
     {
      "en": "Tomorrow at half past eight, at the station",
      "he": "מחר בשמונה וחצי, בתחנה"
     },
     {
      "en": "Tomorrow at nine, in front of Signora Rossi's café",
      "he": "מחר בתשע, מול בית הקפה של הגברת רוסי"
     }
    ],
    "answer": 2,
    "lines": [
     3,
     5,
     7
    ]
   },
   {
    "q": {
     "en": "Who else is coming to the cinema?",
     "he": "מי עוד בא לקולנוע?"
    },
    "options": [
     {
      "en": "Signora Rossi, Marco and Sara",
      "he": "הגברת רוסי, מרקו ושרה"
     },
     {
      "en": "Nobody",
      "he": "אף אחד"
     },
     {
      "en": "Only Marco",
      "he": "רק מרקו"
     }
    ],
    "answer": 0,
    "lines": [
     9,
     10,
     11
    ]
   }
  ]
 },
 "it28": {
  "title": {
   "en": "Late again",
   "he": "שוב מאחרים"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, dove sei? Il treno parte alle otto!",
    "en": "Dani, where are you? The train leaves at eight! (informal)",
    "he": "דני, איפה אתה? הרכבת יוצאת בשמונה! (לא רשמי)"
   },
   {
    "who": "Dani",
    "t": "Scusa, Giulia! Mi sono svegliato tardi.",
    "en": "Sorry, Giulia! I woke up late. (informal)",
    "he": "סליחה, ג׳וליה! התעוררתי מאוחר. (לא רשמי)",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Tardi? Sono le sette e mezza!",
    "en": "Late? It's half past seven!",
    "he": "מאוחר? השעה שבע וחצי!"
   },
   {
    "who": "Dani",
    "t": "Lo so, lo so! Mi alzo adesso.",
    "en": "I know, I know! I'm getting up now.",
    "he": "אני יודע, אני יודע! אני קם עכשיו.",
    "hf": "אני יודעת, אני יודעת! אני קמה עכשיו.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Adesso? Ma dai! Ci vediamo alla stazione, va bene?",
    "en": "Now? Oh, come on! See you at the station, OK?",
    "he": "עכשיו? נו באמת! ניפגש בתחנה, בסדר?"
   },
   {
    "who": "Dani",
    "t": "Va bene. Mi lavo i denti e vengo!",
    "en": "OK. I'll brush my teeth and come!",
    "he": "בסדר. אני מצחצח שיניים ובא!",
    "hf": "בסדר. אני מצחצחת שיניים ובאה!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ciao, Giulia! Sono qui!",
    "en": "Hi, Giulia! I'm here!",
    "he": "היי, ג׳וליה! אני כאן!"
   },
   {
    "who": "Giulia",
    "t": "Marco? Alla stazione alle sette e mezza? Davvero?",
    "en": "Marco? At the station at half past seven? Really?",
    "he": "מרקו? בתחנה בשבע וחצי? באמת?"
   },
   {
    "who": "Marco",
    "t": "Sì! Oggi mi sono svegliato alle sei. Mi sento benissimo!",
    "en": "Yes! Today I woke up at six. I feel great!",
    "he": "כן! היום התעוררתי בשש. אני מרגיש מצוין!",
    "hf": "כן! היום התעוררתי בשש. אני מרגישה מצוין!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "E Dani si è svegliato tardi!",
    "en": "And Dani woke up late!",
    "he": "ודני התעורר מאוחר!"
   },
   {
    "who": "Dani",
    "t": "Sono qui! E il treno?",
    "en": "I'm here! And the train?",
    "he": "אני כאן! והרכבת?"
   },
   {
    "who": "Marco",
    "t": "Il treno? È in ritardo. Ma Dani… sempre così!",
    "en": "The train? It's late. But Dani… always the same!",
    "he": "הרכבת? היא מאחרת. אבל דני… תמיד אותו דבר!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why is Dani late?",
     "he": "למה דני מאחר?"
    },
    "options": [
     {
      "en": "He woke up late",
      "he": "הוא התעורר מאוחר"
     },
     {
      "en": "He missed the bus",
      "he": "הוא פספס את האוטובוס"
     },
     {
      "en": "He's ill",
      "he": "הוא חולה"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What is surprising about Marco today?",
     "he": "מה מפתיע במרקו היום?"
    },
    "options": [
     {
      "en": "He's lost his keys",
      "he": "הוא איבד את המפתחות"
     },
     {
      "en": "He's ill",
      "he": "הוא חולה"
     },
     {
      "en": "He's early: he woke up at six",
      "he": "הוא הקדים: הוא התעורר בשש"
     }
    ],
    "answer": 2,
    "lines": [
     6,
     7,
     8
    ]
   },
   {
    "q": {
     "en": "What does Marco say about Dani at the end?",
     "he": "מה מרקו אומר על דני בסוף?"
    },
    "options": [
     {
      "en": "He's very early",
      "he": "הוא מוקדם מאוד"
     },
     {
      "en": "He's always like this",
      "he": "הוא תמיד כזה"
     },
     {
      "en": "He's tired",
      "he": "הוא עייף"
     }
    ],
    "answer": 1,
    "lines": [
     11
    ]
   }
  ]
 },
 "it29": {
  "title": {
   "en": "What weather!",
   "he": "איזה מזג אוויר!"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Buongiorno, Dani! Che tempo fa?",
    "en": "Good morning, Dani! What's the weather like?",
    "he": "בוקר טוב, דני! איך מזג האוויר?"
   },
   {
    "who": "Dani",
    "t": "Piove da stamattina e fa freddo!",
    "en": "It's been raining since this morning, and it's cold!",
    "he": "יורד גשם מהבוקר, וקר!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "E a Tel Aviv che tempo fa?",
    "en": "And what's the weather like in Tel Aviv?",
    "he": "ואיך מזג האוויר בתל אביב?"
   },
   {
    "who": "Dani",
    "t": "A Tel Aviv fa più caldo che qui. Oggi c'è il sole!",
    "en": "It's hotter in Tel Aviv than here. Today it's sunny there!",
    "he": "בתל אביב חם יותר מפה. היום יש שם שמש!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Il sole… che bello! Preferisco l'estate all'inverno.",
    "en": "The sun… how lovely! I prefer summer to winter.",
    "he": "שמש… איזה יופי! אני מעדיפה קיץ על חורף."
   },
   {
    "who": "Giulia",
    "t": "Ciao! Che freddo oggi!",
    "en": "Hi! It's so cold today!",
    "he": "היי! איזה קור היום!"
   },
   {
    "who": "Giulia",
    "t": "Dani, a Tel Aviv è meglio, no?",
    "en": "Dani, it's better in Tel Aviv, isn't it?",
    "he": "דני, בתל אביב יותר טוב, לא?"
   },
   {
    "who": "Dani",
    "t": "Il tempo è migliore, sì… ma il caffè qui è migliore!",
    "en": "The weather is better, yes… but the coffee here is better!",
    "he": "מזג האוויר יותר טוב, כן… אבל הקפה כאן יותר טוב!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Grazie, Dani! E Lei parla italiano meglio di Marco!",
    "en": "Thank you, Dani! And you speak Italian better than Marco! (formal)",
    "he": "תודה, דני! ואתה מדבר איטלקית יותר טוב ממרקו! (רשמי)",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Meglio di me? Ma dai! Io sono di Roma!",
    "en": "Better than me? No way! I'm from Rome!",
    "he": "יותר טוב ממני? מה פתאום! אני מרומא!"
   },
   {
    "who": "Giulia",
    "t": "Sì, sì… e a Roma c'è sempre il sole!",
    "en": "Yes, yes… and in Rome it's always sunny!",
    "he": "כן, כן… וברומא תמיד יש שמש!"
   },
   {
    "who": "Marco",
    "t": "Infatti! E la pizza di Roma è migliore!",
    "en": "Exactly! And the pizza in Rome is better!",
    "he": "בדיוק! והפיצה של רומא יותר טובה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What is the weather like at the café today?",
     "he": "מה מזג האוויר היום ליד בית הקפה?"
    },
    "options": [
     {
      "en": "Hot and sunny",
      "he": "חם ושמשי"
     },
     {
      "en": "Rainy and cold",
      "he": "גשום וקר"
     },
     {
      "en": "Cold but sunny",
      "he": "קר אבל שמשי"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "What does Dani say about Tel Aviv?",
     "he": "מה דני אומר על תל אביב?"
    },
    "options": [
     {
      "en": "It's hotter there than here",
      "he": "שם חם יותר מפה"
     },
     {
      "en": "It rains more there",
      "he": "יורד שם יותר גשם"
     },
     {
      "en": "The coffee there is better",
      "he": "הקפה שם יותר טוב"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Why does Marco protest?",
     "he": "למה מרקו מוחה?"
    },
    "options": [
     {
      "en": "Nobody pays for his coffee",
      "he": "אף אחד לא משלם על הקפה שלו"
     },
     {
      "en": "He doesn't like the rain",
      "he": "הוא לא אוהב גשם"
     },
     {
      "en": "Signora Rossi says Dani speaks Italian better than him",
      "he": "הגברת רוסי אומרת שדני מדבר איטלקית יותר טוב ממנו"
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
 "it30": {
  "title": {
   "en": "What a day!",
   "he": "איזה יום!"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Buongiorno, Dani! Allora, com'era la festa di Sara?",
    "en": "Good morning, Dani! So, how was Sara's party?",
    "he": "בוקר טוב, דני! נו, איך הייתה המסיבה של שרה?"
   },
   {
    "who": "Dani",
    "t": "Bella! Ma prima… che giornata!",
    "en": "Great! But before that… what a day!",
    "he": "יפה! אבל לפני זה… איזה יום!"
   },
   {
    "who": "Signora Rossi",
    "t": "Perché? Cos'è successo?",
    "en": "Why? What happened?",
    "he": "למה? מה קרה?"
   },
   {
    "who": "Dani",
    "t": "Faceva caldo e c'era il sole, allora sono andato al mare.",
    "en": "It was hot and sunny, so I went to the beach.",
    "he": "היה חם והייתה שמש, אז הלכתי לים.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Mentre dormivo, è arrivato un cane e ha preso il mio telefono!",
    "en": "While I was asleep, a dog came along and took my phone!",
    "he": "בזמן שישנתי, הגיע כלב ולקח לי את הטלפון!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "Un cane? Ma dai! E poi?",
    "en": "A dog? No way! And then?",
    "he": "כלב? לא יכול להיות! ואז?"
   },
   {
    "who": "Dani",
    "t": "Prima ho chiamato il cane… poi all'improvviso è cominciato a piovere!",
    "en": "First I called the dog… then suddenly it started to rain!",
    "he": "קודם קראתי לכלב… ואז פתאום התחיל לרדת גשם!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Il cane è tornato a casa… con il mio telefono!",
    "en": "The dog went home… with my phone!",
    "he": "הכלב חזר הביתה… עם הטלפון שלי!"
   },
   {
    "who": "Signora Rossi",
    "t": "E la festa?",
    "en": "And the party?",
    "he": "והמסיבה?"
   },
   {
    "who": "Dani",
    "t": "Ho preso il treno, ma era in ritardo. Sono arrivato alle dieci.",
    "en": "I took the train, but it was late. I got there at ten.",
    "he": "לקחתי את הרכבת, אבל היא איחרה. הגעתי בעשר.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "C'era tanta gente… e c'era anche il cane di Giulia!",
    "en": "There were lots of people… and Giulia's dog was there too!",
    "he": "היו המון אנשים… והכלב של ג׳וליה היה שם גם!"
   },
   {
    "who": "Signora Rossi",
    "t": "Il cane di Giulia? Ma… era il cane del mare?",
    "en": "Giulia's dog? But… was it the dog from the beach?",
    "he": "הכלב של ג׳וליה? אבל… זה היה הכלב מהים?"
   },
   {
    "who": "Dani",
    "t": "Sì! E il mio telefono era a casa di Giulia.",
    "en": "Yes! And my phone was at Giulia's place.",
    "he": "כן! והטלפון שלי היה אצל ג׳וליה בבית."
   },
   {
    "who": "Signora Rossi",
    "t": "E Giulia? Cos'ha detto?",
    "en": "And Giulia? What did she say?",
    "he": "וג׳וליה? מה היא אמרה?"
   },
   {
    "who": "Dani",
    "t": "Ha detto: «Scusa, Dani! Al mio cane piace molto il tuo telefono!»",
    "en": "She said: \"Sorry, Dani! My dog really likes your phone!\"",
    "he": "היא אמרה: \"סליחה, דני! הכלב שלי מאוד אוהב את הטלפון שלך!\""
   },
   {
    "who": "Signora Rossi",
    "t": "Davvero? E poi cos'è successo?",
    "en": "Really? And then what happened?",
    "he": "באמת? ואז מה קרה?"
   },
   {
    "who": "Dani",
    "t": "Prima abbiamo mangiato una pizza, poi siamo andati a ballare. Il cane? Ha dormito tutto il tempo!",
    "en": "First we ate a pizza, then we went dancing. The dog? It slept the whole time!",
    "he": "קודם אכלנו פיצה, ואחר כך הלכנו לרקוד. הכלב? הוא ישן כל הזמן!"
   },
   {
    "who": "Dani",
    "t": "Alla fine… è stata una bella giornata!",
    "en": "In the end… it was a lovely day!",
    "he": "בסוף… זה היה יום יפה!",
    "use": true
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What was the weather like at first?",
     "he": "איך היה מזג האוויר בהתחלה?"
    },
    "options": [
     {
      "en": "Hot and sunny",
      "he": "חם ושמשי"
     },
     {
      "en": "Cold and rainy",
      "he": "קר וגשום"
     },
     {
      "en": "Windy",
      "he": "היו רוחות"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "What did the dog do?",
     "he": "מה הכלב עשה?"
    },
    "options": [
     {
      "en": "It ate Dani's pizza",
      "he": "אכל את הפיצה של דני"
     },
     {
      "en": "It took Dani's phone",
      "he": "לקח את הטלפון של דני"
     },
     {
      "en": "It went to the party with Dani",
      "he": "הלך עם דני למסיבה"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Where was the phone in the end?",
     "he": "איפה היה הטלפון בסוף?"
    },
    "options": [
     {
      "en": "At the beach",
      "he": "בים"
     },
     {
      "en": "On the train",
      "he": "ברכבת"
     },
     {
      "en": "At Giulia's place: the dog was hers",
      "he": "אצל ג׳וליה: הכלב היה שלה"
     }
    ],
    "answer": 2,
    "lines": [
     7,
     10,
     11,
     12
    ]
   }
  ]
 },
 "it31": {
  "title": {
   "en": "Good night, Marco!",
   "he": "לילה טוב, מרקו!"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Permesso?",
    "en": "May I come in?",
    "he": "אפשר?"
   },
   {
    "who": "Giulia",
    "t": "Prego, prego! Ciao, Dani!",
    "en": "Come in, come in! Hi, Dani!",
    "he": "בוא, תיכנס! היי, דני!"
   },
   {
    "who": "Dani",
    "t": "Buonasera a tutti! Come va?",
    "en": "Good evening, everyone! How's it going?",
    "he": "ערב טוב לכולם! מה נשמע?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ciao, Dani! Pizza? Buon appetito!",
    "en": "Hi, Dani! Pizza? Enjoy!",
    "he": "היי, דני! פיצה? בתיאבון!"
   },
   {
    "who": "Dani",
    "t": "Sì, grazie mille! Buon appetito a tutti!",
    "en": "Yes, thanks a lot! Enjoy your meal, everyone!",
    "he": "כן, תודה רבה! בתיאבון לכולם!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Grazie, altrettanto!",
    "en": "Thanks, you too!",
    "he": "תודה, גם לך!"
   },
   {
    "who": "Marco",
    "t": "Scusa, Giulia, sono molto stanco. Buonanotte a tutti!",
    "en": "Sorry, Giulia, I'm very tired. Good night, everyone!",
    "he": "סליחה, ג׳וליה, אני מאוד עייף. לילה טוב לכולם!",
    "hf": "סליחה, ג׳וליה, אני מאוד עייפה. לילה טוב לכולם!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Buonanotte, Marco! A presto!",
    "en": "Good night, Marco! See you soon!",
    "he": "לילה טוב, מרקו! נתראה בקרוב!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ciao, Marco! Ci vediamo!",
    "en": "Bye, Marco! See you!",
    "he": "ביי, מרקו! נתראה!"
   },
   {
    "who": "Dani",
    "t": "Giulia… pizza? Per favore?",
    "en": "Giulia… pizza? Please?",
    "he": "ג׳וליה… פיצה? בבקשה?"
   },
   {
    "who": "Giulia",
    "t": "Prego, Dani! Buon appetito!",
    "en": "Here you are, Dani! Enjoy!",
    "he": "בבקשה, דני! בתיאבון!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani say as he comes in?",
     "he": "מה דני אומר כשהוא נכנס?"
    },
    "options": [
     {
      "en": "\"Good night, everyone!\"",
      "he": "\"לילה טוב לכולם!\""
     },
     {
      "en": "\"May I come in? Good evening, everyone!\"",
      "he": "\"אפשר? ערב טוב לכולם!\""
     },
     {
      "en": "\"Have a good trip!\"",
      "he": "\"נסיעה טובה!\""
     }
    ],
    "answer": 1,
    "lines": [
     0,
     2
    ]
   },
   {
    "q": {
     "en": "Why does Marco leave?",
     "he": "למה מרקו הולך?"
    },
    "options": [
     {
      "en": "He doesn't like pizza",
      "he": "הוא לא אוהב פיצה"
     },
     {
      "en": "He's going on a trip",
      "he": "הוא נוסע לטיול"
     },
     {
      "en": "He's very tired",
      "he": "הוא מאוד עייף"
     }
    ],
    "answer": 2,
    "lines": [
     6
    ]
   },
   {
    "q": {
     "en": "What does Dani ask Giulia for at the end?",
     "he": "מה דני מבקש מג׳וליה בסוף?"
    },
    "options": [
     {
      "en": "Pizza",
      "he": "פיצה"
     },
     {
      "en": "A coffee",
      "he": "קפה"
     },
     {
      "en": "A taxi",
      "he": "מונית"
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
 "it32": {
  "title": {
   "en": "Three coffees",
   "he": "שלושה קפה"
  },
  "lines": [
   {
    "who": "Barista",
    "t": "Buongiorno! Prego, mi dica.",
    "en": "Good morning! What can I get you?",
    "he": "בוקר טוב! מה בשבילכם?"
   },
   {
    "who": "Dani",
    "t": "Tre caffè e un cornetto, per favore.",
    "en": "Three coffees and a croissant, please.",
    "he": "שלושה קפה וקרואסון, בבקשה.",
    "use": true
   },
   {
    "who": "Barista",
    "t": "Al banco o al tavolo?",
    "en": "At the counter or at a table?",
    "he": "ליד הדלפק או בשולחן?"
   },
   {
    "who": "Marco",
    "t": "Al tavolo, al tavolo! Sono stanco.",
    "en": "At a table, at a table! I'm tired.",
    "he": "בשולחן, בשולחן! אני עייף."
   },
   {
    "who": "Giulia",
    "t": "Ma no, Marco: al tavolo costa di più!",
    "en": "Oh no, Marco: at a table it costs more!",
    "he": "מה פתאום, מרקו: בשולחן זה עולה יותר!",
    "use": true
   },
   {
    "who": "Barista",
    "t": "Allora, al banco. Avete lo scontrino?",
    "en": "Right, at the counter. Have you got the receipt?",
    "he": "אז ליד הדלפק. יש לכם קבלה?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Lo scontrino? No…",
    "en": "The receipt? No…",
    "he": "קבלה? לא…"
   },
   {
    "who": "Barista",
    "t": "Prima si paga alla cassa.",
    "en": "You pay at the till first.",
    "he": "קודם משלמים בקופה.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Oggi offro io!",
    "en": "Today it's on me!",
    "he": "היום עליי!"
   },
   {
    "who": "Giulia",
    "t": "Davvero? Marco paga? Che bello!",
    "en": "Really? Marco's paying? How lovely!",
    "he": "באמת? מרקו משלם? איזה יופי!"
   },
   {
    "who": "Cassiera",
    "t": "Paga in contanti o con la carta?",
    "en": "Are you paying cash or by card?",
    "he": "במזומן או בכרטיס?"
   },
   {
    "who": "Marco",
    "t": "Con la carta. Ecco… ah, no: è la carta di Dani!",
    "en": "By card. Here… oh, no: it's Dani's card!",
    "he": "בכרטיס. הנה… אה, לא: זה הכרטיס של דני!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "La mia carta? Marco… sempre così!",
    "en": "My card? Marco… always the same!",
    "he": "הכרטיס שלי? מרקו… תמיד אותו דבר!"
   },
   {
    "who": "Giulia",
    "t": "Grazie, Dani! Buon appetito!",
    "en": "Thanks, Dani! Enjoy!",
    "he": "תודה, דני! בתיאבון!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does Giulia want to stand at the counter?",
     "he": "למה ג׳וליה רוצה לעמוד ליד הדלפק?"
    },
    "options": [
     {
      "en": "It costs less than at a table",
      "he": "זה זול יותר מאשר בשולחן"
     },
     {
      "en": "There are no free tables",
      "he": "אין שולחנות פנויים"
     },
     {
      "en": "Marco is tired",
      "he": "מרקו עייף"
     }
    ],
    "answer": 0,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "What do they have to do before the barman serves them?",
     "he": "מה הם צריכים לעשות לפני שהברמן מגיש להם?"
    },
    "options": [
     {
      "en": "Sit at a table",
      "he": "לשבת בשולחן"
     },
     {
      "en": "Pay at the till",
      "he": "לשלם בקופה"
     },
     {
      "en": "Order a croissant",
      "he": "להזמין קרואסון"
     }
    ],
    "answer": 1,
    "lines": [
     5,
     7
    ]
   },
   {
    "q": {
     "en": "Who really pays?",
     "he": "מי משלם באמת?"
    },
    "options": [
     {
      "en": "Marco, with his own card",
      "he": "מרקו, בכרטיס שלו"
     },
     {
      "en": "Giulia",
      "he": "ג׳וליה"
     },
     {
      "en": "Dani: Marco has Dani's card",
      "he": "דני: הכרטיס של דני אצל מרקו"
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
 "it33": {
  "title": {
   "en": "The strike",
   "he": "השביתה"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Dani, Marco: domani c'è sciopero!",
    "en": "Dani, Marco: there's a strike tomorrow!",
    "he": "דני, מרקו: מחר יש שביתה!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sciopero? E il treno per Firenze?",
    "en": "A strike? And the train to Florence?",
    "he": "שביתה? והרכבת לפירנצה?"
   },
   {
    "who": "Giulia",
    "t": "È stato cancellato. Prendiamo l'autobus!",
    "en": "It's been cancelled. Let's take the bus!",
    "he": "היא בוטלה. ניקח אוטובוס!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "L'autobus? E quanto dura il viaggio?",
    "en": "The bus? And how long is the journey?",
    "he": "אוטובוס? וכמה זמן לוקחת הנסיעה?"
   },
   {
    "who": "Giulia",
    "t": "Circa tre ore.",
    "en": "About three hours.",
    "he": "בערך שלוש שעות."
   },
   {
    "who": "Marco",
    "t": "Tre ore? Ma dai!",
    "en": "Three hours? Come on!",
    "he": "שלוש שעות? נו באמת!"
   },
   {
    "who": "Dani",
    "t": "Scusi, dove si compra il biglietto dell'autobus?",
    "en": "Excuse me, where do you buy a bus ticket?",
    "he": "סליחה, איפה קונים כרטיס לאוטובוס?"
   },
   {
    "who": "Una signora",
    "t": "Dal tabaccaio, a destra.",
    "en": "At the tobacconist's, on the right.",
    "he": "אצל מוכר הטבק, מימין."
   },
   {
    "who": "Giulia",
    "t": "Ecco i biglietti. L'autobus parte tra dieci minuti!",
    "en": "Here are the tickets. The bus leaves in ten minutes!",
    "he": "הנה הכרטיסים. האוטובוס יוצא בעוד עשר דקות!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Scusi, è libero questo posto?",
    "en": "Excuse me, is this seat free?",
    "he": "סליחה, המקום הזה פנוי?"
   },
   {
    "who": "Un signore",
    "t": "No, mi dispiace, è occupato.",
    "en": "No, I'm sorry, it's taken.",
    "he": "לא, אני מצטער, הוא תפוס."
   },
   {
    "who": "Controllore",
    "t": "Biglietti, prego! Signore, questo biglietto non è convalidato.",
    "en": "Tickets, please! Sir, this ticket hasn't been validated.",
    "he": "כרטיסים, בבקשה! אדוני, הכרטיס הזה לא תוקף."
   },
   {
    "who": "Marco",
    "t": "Convalidato? Devo convalidare il biglietto?",
    "en": "Validated? Do I have to validate the ticket?",
    "he": "תוקף? אני צריך לתקף את הכרטיס?"
   },
   {
    "who": "Controllore",
    "t": "Sì, signore. Sono cinquanta euro.",
    "en": "Yes, sir. That's fifty euros.",
    "he": "כן, אדוני. זה חמישים אירו.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Cinquanta euro? Dani… hai la tua carta?",
    "en": "Fifty euros? Dani… have you got your card?",
    "he": "חמישים אירו? דני… יש לך את הכרטיס שלך?"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why do they take the bus?",
     "he": "למה הם נוסעים באוטובוס?"
    },
    "options": [
     {
      "en": "Their train has been cancelled: there is a strike",
      "he": "הרכבת שלהם בוטלה: יש שביתה"
     },
     {
      "en": "The bus is cheaper",
      "he": "האוטובוס זול יותר"
     },
     {
      "en": "Marco likes buses",
      "he": "מרקו אוהב אוטובוסים"
     }
    ],
    "answer": 0,
    "lines": [
     0,
     2
    ]
   },
   {
    "q": {
     "en": "How long is the journey by bus?",
     "he": "כמה זמן לוקחת הנסיעה באוטובוס?"
    },
    "options": [
     {
      "en": "About an hour",
      "he": "בערך שעה"
     },
     {
      "en": "About three hours",
      "he": "בערך שלוש שעות"
     },
     {
      "en": "Ten minutes",
      "he": "עשר דקות"
     }
    ],
    "answer": 1,
    "lines": [
     4
    ]
   },
   {
    "q": {
     "en": "Why does Marco have to pay fifty euros?",
     "he": "למה מרקו צריך לשלם חמישים אירו?"
    },
    "options": [
     {
      "en": "He has no ticket",
      "he": "אין לו כרטיס"
     },
     {
      "en": "He sat in a taken seat",
      "he": "הוא ישב במקום תפוס"
     },
     {
      "en": "He didn't validate his ticket",
      "he": "הוא לא תיקף את הכרטיס"
     }
    ],
    "answer": 2,
    "lines": [
     11,
     12,
     13
    ]
   }
  ]
 },
 "it34": {
  "title": {
   "en": "The shower",
   "he": "המקלחת"
  },
  "lines": [
   {
    "who": "Paola",
    "t": "Buonasera! Voi siete Dani, Giulia e Marco?",
    "en": "Good evening! Are you Dani, Giulia and Marco?",
    "he": "ערב טוב! אתם דני, ג׳וליה ומרקו?"
   },
   {
    "who": "Dani",
    "t": "Sì! Abbiamo una prenotazione a nome Levi.",
    "en": "Yes! We have a booking in the name of Levi.",
    "he": "כן! יש לנו הזמנה על שם לוי.",
    "use": true
   },
   {
    "who": "Paola",
    "t": "Benissimo: per tre notti, fino a domenica. Mi dà un documento, per favore?",
    "en": "Very good: for three nights, until Sunday. Could I have some ID, please?",
    "he": "מצוין: לשלושה לילות, עד יום ראשון. אפשר תעודה מזהה, בבקשה?"
   },
   {
    "who": "Dani",
    "t": "Certo, ecco il passaporto.",
    "en": "Of course, here's my passport.",
    "he": "בטח, הנה הדרכון.",
    "use": true
   },
   {
    "who": "Paola",
    "t": "Grazie. La camera è al terzo piano, e la password del wifi è sul tavolo.",
    "en": "Thank you. The room is on the third floor, and the wifi password is on the table.",
    "he": "תודה. החדר בקומה השלישית, והסיסמה של הוויי־פיי על השולחן."
   },
   {
    "who": "Giulia",
    "t": "La colazione è inclusa?",
    "en": "Is breakfast included?",
    "he": "ארוחת הבוקר כלולה?"
   },
   {
    "who": "Paola",
    "t": "Sì, al bar qui vicino, dalle sette alle dieci.",
    "en": "Yes, at the café nearby, from seven to ten.",
    "he": "כן, בבית הקפה פה קרוב, משבע עד עשר."
   },
   {
    "who": "Marco",
    "t": "Giulia! La doccia non funziona!",
    "en": "Giulia! The shower doesn't work!",
    "he": "ג׳וליה! המקלחת לא עובדת!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Davvero? Io ho fatto la doccia alle sette.",
    "en": "Really? I had a shower at seven.",
    "he": "באמת? אני התקלחתי בשבע."
   },
   {
    "who": "Marco",
    "t": "Non c'è acqua calda! E c'è troppo rumore: non ho dormito niente!",
    "en": "There's no hot water! And it's too noisy: I didn't sleep at all!",
    "he": "אין מים חמים! ויש יותר מדי רעש: לא ישנתי בכלל!",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Il rumore? Marco, hai parlato al telefono tutta la notte!",
    "en": "The noise? Marco, you were on the phone all night!",
    "he": "הרעש? מרקו, דיברת בטלפון כל הלילה!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Io? Beh… Scusi, Paola, a che ora dobbiamo lasciare la camera?",
    "en": "Me? Well… Excuse me, Paola, what time do we have to check out?",
    "he": "אני? טוב… סליחה, פאולה, עד איזו שעה אנחנו צריכים לפנות את החדר?"
   },
   {
    "who": "Paola",
    "t": "Domenica alle dieci. E la doccia… adesso funziona!",
    "en": "On Sunday at ten. And the shower… it's working now!",
    "he": "ביום ראשון בעשר. והמקלחת… עכשיו היא עובדת!"
   },
   {
    "who": "Marco",
    "t": "Meno male!",
    "en": "Thank goodness!",
    "he": "איזה מזל!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Paola ask Dani for?",
     "he": "מה פאולה מבקשת מדני?"
    },
    "options": [
     {
      "en": "Some ID: he gives her his passport",
      "he": "תעודה מזהה: הוא נותן לה את הדרכון"
     },
     {
      "en": "The wifi password",
      "he": "את הסיסמה של הוויי־פיי"
     },
     {
      "en": "Money for breakfast",
      "he": "כסף לארוחת הבוקר"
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
     "en": "What is wrong in the morning?",
     "he": "מה לא בסדר בבוקר?"
    },
    "options": [
     {
      "en": "The wifi",
      "he": "הוויי־פיי"
     },
     {
      "en": "There is no hot water in the shower",
      "he": "אין מים חמים במקלחת"
     },
     {
      "en": "Breakfast is late",
      "he": "ארוחת הבוקר מאחרת"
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
     "en": "According to Dani, why didn't Marco sleep?",
     "he": "לפי דני, למה מרקו לא ישן?"
    },
    "options": [
     {
      "en": "The street was noisy",
      "he": "הרחוב היה רועש"
     },
     {
      "en": "He was cold",
      "he": "היה לו קר"
     },
     {
      "en": "He was on the phone all night",
      "he": "הוא דיבר בטלפון כל הלילה"
     }
    ],
    "answer": 2,
    "lines": [
     9,
     10
    ]
   }
  ]
 },
 "it35": {
  "title": {
   "en": "Where are you, Marco?",
   "he": "איפה אתה, מרקו?"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Pronto? Chi parla?",
    "en": "Hello? Who's speaking?",
    "he": "הלו? מי מדבר?"
   },
   {
    "who": "Marco",
    "t": "Dani, sono io, Marco! Mi senti?",
    "en": "Dani, it's me, Marco! Can you hear me?",
    "he": "דני, זה אני, מרקו! אתה שומע אותי?"
   },
   {
    "who": "Dani",
    "t": "Marco? Non ti sento bene. Dove sei?",
    "en": "Marco? I can't hear you well. Where are you?",
    "he": "מרקו? אני לא שומע אותך טוב. איפה אתה?",
    "hf": "מרקו? אני לא שומעת אותך טוב. איפה אתה?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Non lo so! E qui c'è poco campo.",
    "en": "I don't know! And there's hardly any signal here.",
    "he": "אני לא יודע! ואין פה כמעט קליטה.",
    "hf": "אני לא יודעת! ואין פה כמעט קליטה.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Scusa, adesso non posso parlare: sono al museo con Giulia.",
    "en": "Sorry, I can't talk now: I'm at the museum with Giulia.",
    "he": "סליחה, אני לא יכול לדבר עכשיו: אני במוזיאון עם ג׳וליה.",
    "hf": "סליחה, אני לא יכולה לדבר עכשיו: אני במוזיאון עם ג׳וליה.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Ma ho il telefono scarico! Ti chiamo dal telefono di un bar.",
    "en": "But my phone's dead! I'm calling you from a bar's phone.",
    "he": "אבל נגמרה לי הסוללה! אני מתקשר אליך מהטלפון של בר.",
    "hf": "אבל נגמרה לי הסוללה! אני מתקשרת אליך מהטלפון של בר.",
    "use": true,
    "alt": [
     "Ma ho la batteria scarica! Ti chiamo dal telefono di un bar.",
     "Ma il telefono è scarico! Ti chiamo dal telefono di un bar.",
     "Ma ho il cellulare scarico! Ti chiamo dal telefono di un bar."
    ]
   },
   {
    "who": "Dani",
    "t": "Va bene, ti richiamo tra cinque minuti.",
    "en": "OK, I'll call you back in five minutes.",
    "he": "בסדר, אני אחזור אליך בעוד חמש דקות.",
    "use": true
   },
   {
    "who": "Barista",
    "t": "Pronto, Bar Roma!",
    "en": "Hello, Bar Roma!",
    "he": "הלו, בר רומא!"
   },
   {
    "who": "Dani",
    "t": "Buongiorno, scusi… c'è Marco?",
    "en": "Good morning, sorry… is Marco there?",
    "he": "בוקר טוב, סליחה… מרקו נמצא?"
   },
   {
    "who": "Barista",
    "t": "Marco? Un attimo, te lo passo.",
    "en": "Marco? One moment, I'll put him on.",
    "he": "מרקו? רגע, אני מעביר לך אותו."
   },
   {
    "who": "Marco",
    "t": "Dani! Sono al Bar Roma, in una piazza… ma quale piazza? Boh!",
    "en": "Dani! I'm at the Bar Roma, in a square… but which square? No idea!",
    "he": "דני! אני בבר רומא, בכיכר כלשהי… אבל איזו כיכר? אין לי מושג!"
   },
   {
    "who": "Dani",
    "t": "Va bene, Marco. Vengo io.",
    "en": "OK, Marco. I'll come to you.",
    "he": "בסדר, מרקו. אני בא אליך."
   },
   {
    "who": "Giulia",
    "t": "Dani… il Bar Roma? Ma è qui, davanti al museo!",
    "en": "Dani… the Bar Roma? But it's right here, in front of the museum!",
    "he": "דני… בר רומא? אבל הוא כאן, מול המוזיאון!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why can't Dani hear Marco well?",
     "he": "למה דני לא שומע את מרקו טוב?"
    },
    "options": [
     {
      "en": "There is hardly any signal where Marco is",
      "he": "אין כמעט קליטה איפה שמרקו נמצא"
     },
     {
      "en": "Dani is at the museum",
      "he": "דני במוזיאון"
     },
     {
      "en": "Marco is speaking too fast",
      "he": "מרקו מדבר מהר מדי"
     }
    ],
    "answer": 0,
    "lines": [
     3
    ]
   },
   {
    "q": {
     "en": "Whose phone does Marco call from?",
     "he": "מאיזה טלפון מרקו מתקשר?"
    },
    "options": [
     {
      "en": "Giulia's",
      "he": "של ג׳וליה"
     },
     {
      "en": "A bar's: his own phone is dead",
      "he": "של בר: נגמרה לו הסוללה"
     },
     {
      "en": "Signora Rossi's",
      "he": "של הגברת רוסי"
     }
    ],
    "answer": 1,
    "lines": [
     5,
     7
    ]
   },
   {
    "q": {
     "en": "Where is Marco?",
     "he": "איפה מרקו?"
    },
    "options": [
     {
      "en": "At home",
      "he": "בבית"
     },
     {
      "en": "At the station",
      "he": "בתחנת הרכבת"
     },
     {
      "en": "Right in front of the museum",
      "he": "ממש מול המוזיאון"
     }
    ],
    "answer": 2,
    "lines": [
     10,
     12
    ]
   }
  ]
 },
 "it36": {
  "title": {
   "en": "Marco's wallet",
   "he": "הארנק של מרקו"
  },
  "lines": [
   {
    "who": "Marco",
    "t": "Aiuto! Mi hanno rubato il portafoglio!",
    "en": "Help! Someone's stolen my wallet!",
    "he": "הצילו! גנבו לי את הארנק!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Il portafoglio? Dove? Quando?",
    "en": "Your wallet? Where? When?",
    "he": "הארנק? איפה? מתי?"
   },
   {
    "who": "Marco",
    "t": "Sul treno, mentre dormivo.",
    "en": "On the train, while I was asleep.",
    "he": "ברכבת, בזמן שישנתי.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "E il passaporto?",
    "en": "And your passport?",
    "he": "והדרכון?"
   },
   {
    "who": "Marco",
    "t": "Era nel portafoglio! Ho perso tutto!",
    "en": "It was in the wallet! I've lost everything!",
    "he": "הוא היה בארנק! איבדתי הכול!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Allora devi fare una denuncia. Andiamo alla polizia!",
    "en": "Then you have to report it. Let's go to the police!",
    "he": "אז אתה חייב להגיש תלונה. בואו נלך למשטרה!",
    "use": true
   },
   {
    "who": "Poliziotta",
    "t": "Buongiorno. Che cosa è successo?",
    "en": "Good morning. What happened?",
    "he": "בוקר טוב. מה קרה?"
   },
   {
    "who": "Marco",
    "t": "Mi hanno rubato il portafoglio sul treno, con il passaporto.",
    "en": "My wallet was stolen on the train, with my passport.",
    "he": "גנבו לי את הארנק ברכבת, עם הדרכון."
   },
   {
    "who": "Poliziotta",
    "t": "Com'era il portafoglio?",
    "en": "What was the wallet like?",
    "he": "איך נראה הארנק?"
   },
   {
    "who": "Marco",
    "t": "Rosso. Con cento euro.",
    "en": "Red. With a hundred euros in it.",
    "he": "אדום. עם מאה אירו."
   },
   {
    "who": "Poliziotta",
    "t": "Rosso? Un momento… È questo? Era sul treno, al posto dodici.",
    "en": "Red? One moment… Is this it? It was on the train, at seat twelve.",
    "he": "אדום? רגע… זה הוא? הוא היה ברכבת, במקום שתים־עשרה."
   },
   {
    "who": "Marco",
    "t": "Il posto dodici? Ma… era il mio posto!",
    "en": "Seat twelve? But… that was my seat!",
    "he": "מקום שתים־עשרה? אבל… זה היה המקום שלי!"
   },
   {
    "who": "Dani",
    "t": "Marco… non te l'hanno rubato: l'hai perso!",
    "en": "Marco… nobody stole it: you lost it!",
    "he": "מרקו… אף אחד לא גנב לך אותו: איבדת אותו!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Beh… grazie mille, signora!",
    "en": "Well… thank you so much, madam!",
    "he": "טוב… תודה רבה, גברתי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Where does Marco think his wallet was stolen?",
     "he": "איפה מרקו חושב שגנבו לו את הארנק?"
    },
    "options": [
     {
      "en": "On the train, while he was asleep",
      "he": "ברכבת, בזמן שישן"
     },
     {
      "en": "At the police station",
      "he": "בתחנת המשטרה"
     },
     {
      "en": "At the café",
      "he": "בבית הקפה"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What was in the wallet?",
     "he": "מה היה בארנק?"
    },
    "options": [
     {
      "en": "Only his ticket",
      "he": "רק הכרטיס שלו"
     },
     {
      "en": "A hundred euros and his passport",
      "he": "מאה אירו והדרכון שלו"
     },
     {
      "en": "Dani's card",
      "he": "הכרטיס של דני"
     }
    ],
    "answer": 1,
    "lines": [
     4,
     7,
     9
    ]
   },
   {
    "q": {
     "en": "What really happened?",
     "he": "מה קרה באמת?"
    },
    "options": [
     {
      "en": "A lady stole it",
      "he": "גברת גנבה אותו"
     },
     {
      "en": "Giulia took it",
      "he": "ג׳וליה לקחה אותו"
     },
     {
      "en": "He lost it at his own seat",
      "he": "הוא איבד אותו במקום שלו"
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
 "it37": {
  "title": {
   "en": "Which one is Luca?",
   "he": "מי מהם לוקה?"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Giulia, mio figlio Luca arriva alle tre. Puoi andare tu alla stazione?",
    "en": "Giulia, my son Luca arrives at three. Can you go to the station?",
    "he": "ג׳וליה, הבן שלי לוקה מגיע בשלוש. את יכולה ללכת לתחנה?"
   },
   {
    "who": "Giulia",
    "t": "Va bene, signora. Ma com'è Luca? Non lo conosco.",
    "en": "All right, signora. But what's Luca like? I don't know him.",
    "he": "בסדר, גברתי. אבל איך לוקה נראה? אני לא מכירה אותו.",
    "hm": "בסדר, גברתי. אבל איך לוקה נראה? אני לא מכיר אותו.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "È alto e molto simpatico. Ha più o meno trent'anni.",
    "en": "He's tall and very nice. He's about thirty.",
    "he": "הוא גבוה ונחמד מאוד. הוא בערך בן שלושים."
   },
   {
    "who": "Signora Rossi",
    "t": "Ha i capelli neri e porta gli occhiali.",
    "en": "He has black hair and wears glasses.",
    "he": "יש לו שיער שחור והוא מרכיב משקפיים.",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Alto, capelli neri, occhiali… va bene!",
    "en": "Tall, black hair, glasses… fine!",
    "he": "גבוה, שיער שחור, משקפיים… בסדר!"
   },
   {
    "who": "Giulia",
    "t": "Dani, è lui? È alto e porta gli occhiali…",
    "en": "Dani, is that him? He's tall and wears glasses…",
    "he": "דני, זה הוא? הוא גבוה ומרכיב משקפיים…",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Ma ha i capelli biondi! E quello con la giacca blu?",
    "en": "But he has blond hair! What about the one in the blue jacket?",
    "he": "אבל יש לו שיער בלונדיני! ומה עם ההוא עם הז׳קט הכחול?",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Ha i capelli neri e gli occhiali… ma ha la barba!",
    "en": "He has black hair and glasses… but he has a beard!",
    "he": "יש לו שיער שחור ומשקפיים… אבל יש לו זקן!"
   },
   {
    "who": "Dani",
    "t": "La signora Rossi non ha detto niente della barba.",
    "en": "Signora Rossi didn't say anything about a beard.",
    "he": "הגברת רוסי לא אמרה שום דבר על זקן."
   },
   {
    "who": "Luca",
    "t": "Scusi… lei è Giulia? Sono Luca, il figlio della signora Rossi.",
    "en": "Excuse me… are you Giulia? I'm Luca, Signora Rossi's son.",
    "he": "סליחה… את ג׳וליה? אני לוקה, הבן של הגברת רוסי."
   },
   {
    "who": "Giulia",
    "t": "Sì, piacere! Assomigli a tua madre!",
    "en": "Yes, nice to meet you! You look like your mother!",
    "he": "כן, נעים מאוד! אתה דומה לאמא שלך!",
    "use": true
   },
   {
    "who": "Luca",
    "t": "Davvero? Mia madre dice di no!",
    "en": "Really? My mother says I don't!",
    "he": "באמת? אמא שלי אומרת שלא!"
   },
   {
    "who": "Dani",
    "t": "Giulia… sembra molto simpatico.",
    "en": "Giulia… he seems very nice.",
    "he": "ג׳וליה… הוא נראה נחמד מאוד."
   },
   {
    "who": "Giulia",
    "t": "Sì… e ha gli occhi azzurri!",
    "en": "Yes… and he has blue eyes!",
    "he": "כן… ויש לו עיניים כחולות!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Luca look like, according to his mother?",
     "he": "איך לוקה נראה, לפי אמא שלו?"
    },
    "options": [
     {
      "en": "Short, with blond hair",
      "he": "נמוך, עם שיער בלונדיני"
     },
     {
      "en": "Tall, with black hair and glasses",
      "he": "גבוה, עם שיער שחור ומשקפיים"
     },
     {
      "en": "Tall, with a beard and a red jacket",
      "he": "גבוה, עם זקן וז׳קט אדום"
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
     "en": "What didn't Signora Rossi mention?",
     "he": "על מה הגברת רוסי לא סיפרה?"
    },
    "options": [
     {
      "en": "His beard",
      "he": "הזקן שלו"
     },
     {
      "en": "His glasses",
      "he": "המשקפיים שלו"
     },
     {
      "en": "His age",
      "he": "הגיל שלו"
     }
    ],
    "answer": 0,
    "lines": [
     7,
     8
    ]
   },
   {
    "q": {
     "en": "What does Giulia notice at the end?",
     "he": "מה ג׳וליה שמה לב אליו בסוף?"
    },
    "options": [
     {
      "en": "His red jacket",
      "he": "הז׳קט האדום שלו"
     },
     {
      "en": "He looks like his father",
      "he": "הוא דומה לאבא שלו"
     },
     {
      "en": "His blue eyes",
      "he": "העיניים הכחולות שלו"
     }
    ],
    "answer": 2,
    "lines": [
     13
    ]
   }
  ]
 },
 "it38": {
  "title": {
   "en": "A day in Siena",
   "he": "יום בסיינה"
  },
  "lines": [
   {
    "who": "Giulia",
    "t": "Luca, sei mai stato a Siena?",
    "en": "Luca, have you ever been to Siena?",
    "he": "לוקה, היית פעם בסיינה?"
   },
   {
    "who": "Luca",
    "t": "No, non ci sono mai stato. Quanto ci vuole da qui?",
    "en": "No, I've never been there. How long does it take from here?",
    "he": "לא, אף פעם לא הייתי שם. כמה זמן זה לוקח מכאן?",
    "use": true,
    "alt": [
     "No, non ci sono mai stata. Quanto ci vuole da qui?"
    ]
   },
   {
    "who": "Giulia",
    "t": "Ci vuole un'ora in autobus. Ci andiamo domani?",
    "en": "It takes an hour by bus. Shall we go there tomorrow?",
    "he": "זה לוקח שעה באוטובוס. ניסע לשם מחר?",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Sì! Mi sembra una bella idea.",
    "en": "Yes! Sounds like a lovely idea to me.",
    "he": "כן! נשמע לי רעיון יפה."
   },
   {
    "who": "Marco",
    "t": "I biglietti? Ci penso io!",
    "en": "The tickets? I'll take care of it!",
    "he": "הכרטיסים? אני אטפל בזה!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Tu? Non ci credo!",
    "en": "You? I don't believe it!",
    "he": "אתה? אני לא מאמינה!"
   },
   {
    "who": "Fruttivendolo",
    "t": "Buongiorno! Mi dica.",
    "en": "Good morning! What can I get you?",
    "he": "בוקר טוב! מה בשבילך?"
   },
   {
    "who": "Luca",
    "t": "Vorrei delle mele.",
    "en": "I'd like some apples.",
    "he": "הייתי רוצה תפוחים."
   },
   {
    "who": "Fruttivendolo",
    "t": "Quante ne vuole?",
    "en": "How many would you like?",
    "he": "כמה אתה רוצה?"
   },
   {
    "who": "Luca",
    "t": "Ne prendo quattro, grazie.",
    "en": "I'll take four, thanks.",
    "he": "אקח ארבעה, תודה.",
    "use": true
   },
   {
    "who": "Dani",
    "t": "Marco, e i biglietti per il ritorno? Ce li hai?",
    "en": "Marco, what about the tickets home? Have you got them?",
    "he": "מרקו, ומה עם הכרטיסים לחזור? יש לך אותם?",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Per il ritorno? Ah… ne parliamo domani!",
    "en": "For the way back? Ah… let's talk about it tomorrow!",
    "he": "לחזור? אה… נדבר על זה מחר!"
   },
   {
    "who": "Giulia",
    "t": "Marco! Non ne posso più!",
    "en": "Marco! I can't take it any more!",
    "he": "מרקו! נמאס לי!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Has Luca been to Siena before?",
     "he": "לוקה היה פעם בסיינה?"
    },
    "options": [
     {
      "en": "Yes, many times",
      "he": "כן, הרבה פעמים"
     },
     {
      "en": "No, never",
      "he": "לא, אף פעם"
     },
     {
      "en": "Yes, once",
      "he": "כן, פעם אחת"
     }
    ],
    "answer": 1,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "How long does it take by bus?",
     "he": "כמה זמן לוקחת הנסיעה באוטובוס?"
    },
    "options": [
     {
      "en": "An hour",
      "he": "שעה"
     },
     {
      "en": "Three hours",
      "he": "שלוש שעות"
     },
     {
      "en": "Ten minutes",
      "he": "עשר דקות"
     }
    ],
    "answer": 0,
    "lines": [
     2
    ]
   },
   {
    "q": {
     "en": "What has Marco forgotten?",
     "he": "מה מרקו שכח?"
    },
    "options": [
     {
      "en": "The apples",
      "he": "את התפוחים"
     },
     {
      "en": "Luca's ticket",
      "he": "את הכרטיס של לוקה"
     },
     {
      "en": "The tickets home",
      "he": "את הכרטיסים לחזור"
     }
    ],
    "answer": 2,
    "lines": [
     10,
     11
    ]
   }
  ]
 },
 "it39": {
  "title": {
   "en": "A table for four",
   "he": "שולחן לארבעה"
  },
  "lines": [
   {
    "who": "Dani",
    "t": "Scusi, signore, potrebbe farci una foto?",
    "en": "Excuse me, sir, could you take a photo of us?",
    "he": "סליחה, אדוני, תוכל לצלם אותנו?",
    "use": true
   },
   {
    "who": "Un signore",
    "t": "Certo! Ma siete in tre? E il quarto?",
    "en": "Of course! But are there three of you? What about the fourth?",
    "he": "בטח! אבל אתם שלושה? ואיפה הרביעי?"
   },
   {
    "who": "Giulia",
    "t": "Marco! Vieni, la foto!",
    "en": "Marco! Come on, the photo!",
    "he": "מרקו! בוא, התמונה!"
   },
   {
    "who": "Marco",
    "t": "Un attimo! Vengo!",
    "en": "One moment! I'm coming!",
    "he": "רגע! אני בא!"
   },
   {
    "who": "Giulia",
    "t": "Grazie mille, è molto gentile!",
    "en": "Thank you so much, that's very kind of you!",
    "he": "תודה רבה, זה מאוד נחמד מצדך!"
   },
   {
    "who": "Cameriere",
    "t": "Buonasera. Avete prenotato?",
    "en": "Good evening. Have you booked?",
    "he": "ערב טוב. הזמנתם מקום?"
   },
   {
    "who": "Dani",
    "t": "No… sarebbe possibile avere un tavolo per quattro?",
    "en": "No… would it be possible to have a table for four?",
    "he": "לא… אפשר אולי לקבל שולחן לארבעה?",
    "use": true
   },
   {
    "who": "Cameriere",
    "t": "Mi dispiace, stasera non ci sono posti liberi. La prossima volta sarebbe meglio prenotare.",
    "en": "I'm sorry, there are no free tables tonight. Next time it would be better to book.",
    "he": "מצטער, הערב אין מקומות פנויים. בפעם הבאה עדיף להזמין מקום מראש.",
    "hf": "מצטערת, הערב אין מקומות פנויים. בפעם הבאה עדיף להזמין מקום מראש.",
    "use": true,
    "alt": [
     "Mi dispiace, stasera non ci sono posti liberi. La prossima volta sarebbe meglio fare una prenotazione."
    ]
   },
   {
    "who": "Luca",
    "t": "Ma io ho prenotato! A nome Rossi, per quattro.",
    "en": "But I booked! In the name of Rossi, for four.",
    "he": "אבל אני הזמנתי! על שם רוסי, לארבעה."
   },
   {
    "who": "Cameriere",
    "t": "Rossi… sì, va bene. Prego!",
    "en": "Rossi… yes, that's fine. This way!",
    "he": "רוסי… כן, בסדר. בבקשה!"
   },
   {
    "who": "Giulia",
    "t": "Grazie, Luca! Sei molto gentile.",
    "en": "Thank you, Luca! You're very kind.",
    "he": "תודה, לוקה! אתה מאוד נחמד."
   },
   {
    "who": "Marco",
    "t": "Luca, potresti passarmi il sale?",
    "en": "Luca, could you pass me the salt?",
    "he": "לוקה, תוכל להעביר לי את המלח?"
   },
   {
    "who": "Luca",
    "t": "Certo. Ma prima dovresti provare il vino di Siena!",
    "en": "Of course. But first you should try the wine from Siena!",
    "he": "בטח. אבל קודם כדאי לך לטעום את היין של סיינה!",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Il vino? Volentieri! E chi paga?",
    "en": "The wine? Gladly! And who is paying?",
    "he": "יין? בשמחה! ומי משלם?"
   },
   {
    "who": "Luca",
    "t": "Ci penso io!",
    "en": "I'll take care of it!",
    "he": "אני אדאג לזה!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "Why does the man ask \"E il quarto?\"",
     "he": "למה האיש שואל \"E il quarto?\""
    },
    "options": [
     {
      "en": "Marco is not in the photo yet",
      "he": "מרקו עוד לא בתמונה"
     },
     {
      "en": "He wants to take four photos",
      "he": "הוא רוצה לצלם ארבע תמונות"
     },
     {
      "en": "He is counting the tables",
      "he": "הוא סופר את השולחנות"
     }
    ],
    "answer": 0,
    "lines": [
     1,
     2,
     3
    ]
   },
   {
    "q": {
     "en": "Why does the waiter say it would be better to book?",
     "he": "למה המלצר אומר שעדיף להזמין מקום?"
    },
    "options": [
     {
      "en": "The restaurant is closed",
      "he": "המסעדה סגורה"
     },
     {
      "en": "There are no free tables tonight",
      "he": "הערב אין מקומות פנויים"
     },
     {
      "en": "The kitchen is closed",
      "he": "המטבח סגור"
     }
    ],
    "answer": 1,
    "lines": [
     7
    ]
   },
   {
    "q": {
     "en": "Who booked the table?",
     "he": "מי הזמין את השולחן?"
    },
    "options": [
     {
      "en": "Dani",
      "he": "דני"
     },
     {
      "en": "Marco",
      "he": "מרקו"
     },
     {
      "en": "Luca",
      "he": "לוקה"
     }
    ],
    "answer": 2,
    "lines": [
     8
    ]
   }
  ]
 },
 "it40": {
  "title": {
   "en": "Who's paying?",
   "he": "מי משלם?"
  },
  "lines": [
   {
    "who": "Signora Rossi",
    "t": "Allora, com'era Siena?",
    "en": "So, how was Siena?",
    "he": "נו, איך הייתה סיינה?"
   },
   {
    "who": "Dani",
    "t": "Molto bella! Secondo me, è più bella di Firenze.",
    "en": "Really beautiful! In my opinion, it's more beautiful than Florence.",
    "he": "יפה מאוד! לדעתי, היא יפה יותר מפירנצה.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Non sono d'accordo. Firenze è più grande, quindi è più bella!",
    "en": "I don't agree. Florence is bigger, so it's more beautiful!",
    "he": "אני לא מסכים. פירנצה גדולה יותר, אז היא יפה יותר!",
    "hf": "אני לא מסכימה. פירנצה גדולה יותר, אז היא יפה יותר!",
    "use": true
   },
   {
    "who": "Giulia",
    "t": "Ma dai, Marco! Più grande non vuol dire più bella.",
    "en": "Oh, come on, Marco! Bigger doesn't mean more beautiful.",
    "he": "נו באמת, מרקו! גדולה יותר לא אומר יפה יותר.",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "E Roma? Che ne pensi, Marco?",
    "en": "And Rome? What do you think, Marco?",
    "he": "ורומא? מה אתה חושב, מרקו?"
   },
   {
    "who": "Marco",
    "t": "Roma è la più bella, perché io sono di Roma!",
    "en": "Rome is the most beautiful, because I'm from Rome!",
    "he": "רומא הכי יפה, כי אני מרומא!",
    "use": true
   },
   {
    "who": "Signora Rossi",
    "t": "E tu, Giulia, che ne dici?",
    "en": "And you, Giulia, what do you say?",
    "he": "ואת, ג׳וליה, מה את אומרת?"
   },
   {
    "who": "Giulia",
    "t": "Per me… Siena è molto bella. E Luca è molto simpatico.",
    "en": "For me… Siena is very beautiful. And Luca is very nice.",
    "he": "בשבילי… סיינה מאוד יפה. ולוקה מאוד נחמד."
   },
   {
    "who": "Signora Rossi",
    "t": "Davvero? Anche Luca dice che sei molto simpatica.",
    "en": "Really? Luca says you're very nice too.",
    "he": "באמת? גם לוקה אומר שאת מאוד נחמדה.",
    "use": true
   },
   {
    "who": "Marco",
    "t": "Secondo me, Giulia e Luca…",
    "en": "If you ask me, Giulia and Luca…",
    "he": "לדעתי, ג׳וליה ולוקה…"
   },
   {
    "who": "Giulia",
    "t": "Marco! E oggi chi paga il caffè? Tu?",
    "en": "Marco! And who's paying for the coffee today? You?",
    "he": "מרקו! ומי משלם היום על הקפה? אתה?"
   },
   {
    "who": "Marco",
    "t": "Io? Ma… non ho il portafoglio!",
    "en": "Me? But… I haven't got my wallet!",
    "he": "אני? אבל… אין לי את הארנק!"
   },
   {
    "who": "Dani",
    "t": "Credo che abbia la mia carta…",
    "en": "I think he has my card…",
    "he": "נראה לי שהכרטיס שלי אצלו…"
   },
   {
    "who": "Signora Rossi",
    "t": "Va bene, va bene: oggi offro io!",
    "en": "All right, all right: today it's on me!",
    "he": "בסדר, בסדר: היום עליי!"
   },
   {
    "who": "Giulia",
    "t": "Grazie, signora! Lei ha sempre ragione!",
    "en": "Thank you, signora! You're always right!",
    "he": "תודה, גברתי! את תמיד צודקת!"
   }
  ],
  "questions": [
   {
    "q": {
     "en": "What does Dani think of Siena?",
     "he": "מה דני חושב על סיינה?"
    },
    "options": [
     {
      "en": "It's more beautiful than Florence",
      "he": "שהיא יפה יותר מפירנצה"
     },
     {
      "en": "It's too small",
      "he": "שהיא קטנה מדי"
     },
     {
      "en": "It's too expensive",
      "he": "שהיא יקרה מדי"
     }
    ],
    "answer": 0,
    "lines": [
     1
    ]
   },
   {
    "q": {
     "en": "Why does Marco say Rome is the most beautiful?",
     "he": "למה מרקו אומר שרומא הכי יפה?"
    },
    "options": [
     {
      "en": "It has the best pizza",
      "he": "יש בה את הפיצה הכי טובה"
     },
     {
      "en": "He's from Rome",
      "he": "הוא מרומא"
     },
     {
      "en": "It's the biggest",
      "he": "היא הכי גדולה"
     }
    ],
    "answer": 1,
    "lines": [
     5
    ]
   },
   {
    "q": {
     "en": "Who pays for the coffee in the end?",
     "he": "מי משלם על הקפה בסוף?"
    },
    "options": [
     {
      "en": "Marco, with Dani's card",
      "he": "מרקו, בכרטיס של דני"
     },
     {
      "en": "Giulia",
      "he": "ג׳וליה"
     },
     {
      "en": "Signora Rossi",
      "he": "הגברת רוסי"
     }
    ],
    "answer": 2,
    "lines": [
     10,
     11,
     12,
     13
    ]
   }
  ]
 }
};
