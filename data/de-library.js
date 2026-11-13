// Graded library: short texts heard (and read) for meaning, each opened once its words are known.
// Schema in data/FORMAT.md ("Library"). Filled by the content package for this language.
//
// Thirty texts over de03–de40, about one per unit, each a different everyday situation and genre: chats and
// messages, voicemails, a price board, notices, a radio forecast, short monologues and stories. Each passes the
// coverage gate at its unit (at least 95% of its words known: tools/validate.mjs, js/listen.js coverage())
// without counting the texts before it, and glosses the few words it has that are not taught yet. Recurring
// people are the course's (Tomer, Anna, Lukas, Julia, Max, Frau Weber, Frau Roth); a few new ones appear only
// here (Lena, Tom, Noa, Sara, Jonas, Paolo, Frau Lang, Herr Brandt). The texts at de12, de20, de30 and de40
// give the checkpoints something not heard before (three questions each, as every text has).
export default [
  {
    "id": "deL001",
    "after": "de03",
    "level": 1,
    "kind": "dialogue",
    "title": {
      "en": "Good morning?",
      "he": "בוקר טוב?"
    },
    "lines": [
      {
        "who": "Lena",
        "t": "Guten Morgen, Tom! Wie geht’s?",
        "en": "Good morning, Tom! How are you?",
        "he": "בוקר טוב, טום! מה שלומך?"
      },
      {
        "who": "Tom",
        "t": "Guten Morgen, Lena. Es geht … Ich bin sehr müde. Und dir?",
        "en": "Good morning, Lena. So-so… I’m very tired. And you?",
        "he": "בוקר טוב, לנה. ככה ככה… אני עייף מאוד. ומה איתך?"
      },
      {
        "who": "Lena",
        "t": "Mir geht’s gut, danke. Ich bin nicht müde.",
        "en": "I’m fine, thanks. I’m not tired.",
        "he": "אני בסדר, תודה. אני לא עייפה."
      },
      {
        "who": "Tom",
        "t": "Wer ist das?",
        "en": "Who’s that?",
        "he": "מי זאת?"
      },
      {
        "who": "Lena",
        "t": "Das ist Anna. Sie ist aus Berlin.",
        "en": "That’s Anna. She’s from Berlin.",
        "he": "זאת אנה. היא מברלין."
      },
      {
        "who": "Anna",
        "t": "Hallo! Ich bin Anna. Und du? Wie heißt du?",
        "en": "Hi! I’m Anna. And you? What’s your name?",
        "he": "היי! אני אנה. ואתה? איך קוראים לך?"
      },
      {
        "who": "Tom",
        "t": "Ich heiße Tom. Freut mich!",
        "en": "My name’s Tom. Nice to meet you!",
        "he": "קוראים לי טום. נעים מאוד!"
      },
      {
        "who": "Anna",
        "t": "Freut mich auch! Woher kommst du, Tom?",
        "en": "Nice to meet you too! Where are you from, Tom?",
        "he": "גם לי נעים! מאיפה אתה, טום?"
      },
      {
        "who": "Tom",
        "t": "Ich komme aus Israel.",
        "en": "I’m from Israel.",
        "he": "אני מישראל."
      },
      {
        "who": "Anna",
        "t": "Aus Israel? Und Lena? Ist sie auch aus Israel?",
        "en": "From Israel? And Lena? Is she from Israel too?",
        "he": "מישראל? ולנה? גם היא מישראל?"
      },
      {
        "who": "Lena",
        "t": "Nein, nein. Ich bin aus Deutschland.",
        "en": "No, no. I’m from Germany.",
        "he": "לא, לא. אני מגרמניה."
      },
      {
        "who": "Tom",
        "t": "Und ich bin sehr, sehr müde … Gute Nacht!",
        "en": "And I’m very, very tired… Good night!",
        "he": "ואני עייף מאוד, מאוד… לילה טוב!"
      },
      {
        "who": "Anna",
        "t": "Gute Nacht? Tom, es ist Morgen!",
        "en": "Good night? Tom, it’s morning!",
        "he": "לילה טוב? טום, עכשיו בוקר!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "How is Tom this morning?",
          "he": "איך מרגיש טום הבוקר?"
        },
        "options": [
          {
            "en": "Very well",
            "he": "טוב מאוד"
          },
          {
            "en": "Very tired",
            "he": "עייף מאוד"
          },
          {
            "en": "Hungry",
            "he": "רעב"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Where is Anna from?",
          "he": "מאיפה אנה?"
        },
        "options": [
          {
            "en": "Berlin",
            "he": "מברלין"
          },
          {
            "en": "Israel",
            "he": "מישראל"
          },
          {
            "en": "Tel Aviv",
            "he": "מתל אביב"
          }
        ],
        "answer": 0,
        "lines": [
          4
        ]
      },
      {
        "q": {
          "en": "Where is Lena from?",
          "he": "מאיפה לנה?"
        },
        "options": [
          {
            "en": "Israel",
            "he": "מישראל"
          },
          {
            "en": "She doesn’t say",
            "he": "היא לא אומרת"
          },
          {
            "en": "Germany",
            "he": "מגרמניה"
          }
        ],
        "answer": 2,
        "lines": [
          10
        ]
      }
    ]
  },
  {
    "id": "deL002",
    "after": "de05",
    "level": 1,
    "kind": "message",
    "title": {
      "en": "Hungry, but no money",
      "he": "רעבים, אבל בלי כסף"
    },
    "lines": [
      {
        "who": "Lukas",
        "t": "Hallo Tomer! Wie geht’s? Hast du Zeit?",
        "en": "Hi Tomer! How’s it going? Do you have time?",
        "he": "היי תומר! מה נשמע? יש לך זמן?"
      },
      {
        "who": "Tomer",
        "t": "Hallo Lukas! Ja, ich habe Zeit. Was möchtest du?",
        "en": "Hi Lukas! Yes, I have time. What would you like?",
        "he": "היי לוקאס! כן, יש לי זמן. מה אתה רוצה?"
      },
      {
        "who": "Lukas",
        "t": "Ich habe Hunger. Möchtest du auch eine Pizza?",
        "en": "I’m hungry. Would you like a pizza too?",
        "he": "אני רעב. גם אתה רוצה פיצה?"
      },
      {
        "who": "Tomer",
        "t": "Ja! Ich habe auch Hunger. Und Durst!",
        "en": "Yes! I’m hungry too. And thirsty!",
        "he": "כן! גם אני רעב. וצמא!"
      },
      {
        "who": "Lukas",
        "t": "Gut! Ich habe eine Frage …",
        "en": "Good! I have a question…",
        "he": "יופי! יש לי שאלה…"
      },
      {
        "who": "Tomer",
        "t": "Ja?",
        "en": "Yes?",
        "he": "כן?"
      },
      {
        "who": "Lukas",
        "t": "Hast du Geld? Ich habe kein Geld.",
        "en": "Do you have any money? I don’t have any.",
        "he": "יש לך כסף? אין לי כסף."
      },
      {
        "who": "Tomer",
        "t": "Lukas! Ich habe auch kein Geld!",
        "en": "Lukas! I don’t have any money either!",
        "he": "לוקאס! גם לי אין כסף!"
      },
      {
        "who": "Lukas",
        "t": "Kein Geld? Wir haben Wasser! Möchtest du ein Wasser?",
        "en": "No money? We have water! Would you like a water?",
        "he": "אין כסף? יש לנו מים! אתה רוצה מים?"
      },
      {
        "who": "Tomer",
        "t": "Wasser? Nein, danke!",
        "en": "Water? No, thanks!",
        "he": "מים? לא, תודה!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "What does Lukas want?",
          "he": "מה לוקאס רוצה?"
        },
        "options": [
          {
            "en": "A beer",
            "he": "בירה"
          },
          {
            "en": "A coffee",
            "he": "קפה"
          },
          {
            "en": "A pizza",
            "he": "פיצה"
          }
        ],
        "answer": 2,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "What is the problem?",
          "he": "מה הבעיה?"
        },
        "options": [
          {
            "en": "Neither of them has money",
            "he": "לאף אחד מהם אין כסף"
          },
          {
            "en": "Tomer has no time",
            "he": "לתומר אין זמן"
          },
          {
            "en": "There is no water",
            "he": "אין מים"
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
          "en": "What does Lukas offer in the end?",
          "he": "מה לוקאס מציע בסוף?"
        },
        "options": [
          {
            "en": "Pizza",
            "he": "פיצה"
          },
          {
            "en": "Water",
            "he": "מים"
          },
          {
            "en": "Beer",
            "he": "בירה"
          }
        ],
        "answer": 1,
        "lines": [
          8
        ]
      }
    ]
  },
  {
    "id": "deL003",
    "after": "de06",
    "level": 1,
    "kind": "menu",
    "title": {
      "en": "The price board",
      "he": "לוח המחירים"
    },
    "lines": [
      {
        "who": "Paolo",
        "t": "Pizza: acht Euro. Bier: drei Euro. Wasser: zwei Euro. Kaffee: zwei Euro fünfzig.",
        "en": "Pizza: eight euros. Beer: three euros. Water: two euros. Coffee: two euros fifty.",
        "he": "פיצה: שמונה יורו. בירה: שלושה יורו. מים: שני יורו. קפה: שני יורו וחמישים."
      },
      {
        "who": "Anna",
        "t": "Hallo! Eine Pizza und zwei Bier, bitte.",
        "en": "Hi! A pizza and two beers, please.",
        "he": "היי! פיצה אחת ושתי בירות, בבקשה."
      },
      {
        "who": "Paolo",
        "t": "Eine Pizza, zwei Bier. Möchtest du auch einen Kaffee?",
        "en": "One pizza, two beers. Would you like a coffee too?",
        "he": "פיצה אחת, שתי בירות. רוצה גם קפה?"
      },
      {
        "who": "Anna",
        "t": "Nein, danke. Wie viel kostet das?",
        "en": "No, thanks. How much is that?",
        "he": "לא, תודה. כמה זה עולה?"
      },
      {
        "who": "Paolo",
        "t": "Das macht vierzehn Euro.",
        "en": "That’s fourteen euros.",
        "he": "זה ארבעה־עשר יורו."
      },
      {
        "who": "Anna",
        "t": "Vierzehn Euro? Ich habe zwölf Euro …",
        "en": "Fourteen euros? I have twelve euros…",
        "he": "ארבעה־עשר יורו? יש לי שנים־עשר יורו…"
      },
      {
        "who": "Paolo",
        "t": "Eine Pizza und ein Bier? Das macht elf Euro.",
        "en": "A pizza and one beer? That’s eleven euros.",
        "he": "פיצה ובירה אחת? זה אחד־עשר יורו."
      },
      {
        "who": "Anna",
        "t": "Ja, bitte! Danke!",
        "en": "Yes, please! Thanks!",
        "he": "כן, בבקשה! תודה!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "How much is a coffee?",
          "he": "כמה עולה קפה?"
        },
        "options": [
          {
            "en": "€2.50",
            "he": "2.50 יורו"
          },
          {
            "en": "€2",
            "he": "2 יורו"
          },
          {
            "en": "€3",
            "he": "3 יורו"
          }
        ],
        "answer": 0,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "How much money does Anna have?",
          "he": "כמה כסף יש לאנה?"
        },
        "options": [
          {
            "en": "€14",
            "he": "14 יורו"
          },
          {
            "en": "€12",
            "he": "12 יורו"
          },
          {
            "en": "€11",
            "he": "11 יורו"
          }
        ],
        "answer": 1,
        "lines": [
          5
        ]
      },
      {
        "q": {
          "en": "What does Anna get in the end?",
          "he": "מה אנה מקבלת בסוף?"
        },
        "options": [
          {
            "en": "A pizza and two beers",
            "he": "פיצה ושתי בירות"
          },
          {
            "en": "Only a pizza",
            "he": "רק פיצה"
          },
          {
            "en": "A pizza and one beer",
            "he": "פיצה ובירה אחת"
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
  {
    "id": "deL004",
    "after": "de07",
    "level": 1,
    "kind": "monologue",
    "title": {
      "en": "Noa’s first German class",
      "he": "השיעור הראשון של נועה בגרמנית"
    },
    "lines": [
      {
        "who": "Noa",
        "t": "Hallo! Ich heiße Noa, und ich komme aus Israel.",
        "en": "Hello! My name’s Noa, and I’m from Israel.",
        "he": "שלום! קוראים לי נועה, ואני מישראל."
      },
      {
        "who": "Noa",
        "t": "Ich lerne Deutsch. Ich spreche ein bisschen Deutsch, nicht so gut.",
        "en": "I’m learning German. I speak a little German, not very well.",
        "he": "אני לומדת גרמנית. אני מדברת קצת גרמנית, לא כל כך טוב."
      },
      {
        "who": "Noa",
        "t": "Das ist Tom. Er ist auch aus Israel. Tom versteht kein Deutsch.",
        "en": "This is Tom. He’s from Israel too. Tom doesn’t understand any German.",
        "he": "זה טום. גם הוא מישראל. טום לא מבין גרמנית בכלל."
      },
      {
        "who": "Noa",
        "t": "Tom, verstehst du das? Nein? Sprichst du Englisch? Ja? Gut!",
        "en": "Tom, do you understand that? No? Do you speak English? Yes? Good!",
        "he": "טום, אתה מבין את זה? לא? אתה מדבר אנגלית? כן? יופי!"
      },
      {
        "who": "Noa",
        "t": "Und ich? Ich verstehe nicht alles. Langsamer, bitte! Noch einmal, bitte!",
        "en": "And me? I don’t understand everything. More slowly, please! Once more, please!",
        "he": "ואני? אני לא מבינה הכול. לאט יותר, בבקשה! עוד פעם, בבקשה!"
      },
      {
        "who": "Noa",
        "t": "Was bedeutet das? Wie sagt man das auf Deutsch?",
        "en": "What does that mean? How do you say that in German?",
        "he": "מה זה אומר? איך אומרים את זה בגרמנית?"
      },
      {
        "who": "Noa",
        "t": "Ich bin ein bisschen müde, aber es geht. Danke, und tschüss!",
        "en": "I’m a little tired, but it’s OK. Thanks, and bye!",
        "he": "אני קצת עייפה, אבל זה בסדר. תודה, וביי!"
      }
    ],
    "gloss": {
      "aber": {
        "en": "but",
        "he": "אבל"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Where is Noa from?",
          "he": "מאיפה נועה?"
        },
        "options": [
          {
            "en": "Germany",
            "he": "מגרמניה"
          },
          {
            "en": "Israel",
            "he": "מישראל"
          },
          {
            "en": "England",
            "he": "מאנגליה"
          }
        ],
        "answer": 1,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "How well does Noa speak German?",
          "he": "כמה טוב נועה מדברת גרמנית?"
        },
        "options": [
          {
            "en": "A little",
            "he": "קצת"
          },
          {
            "en": "Very well",
            "he": "טוב מאוד"
          },
          {
            "en": "Not at all",
            "he": "בכלל לא"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Which language does Tom speak?",
          "he": "איזו שפה טום מדבר?"
        },
        "options": [
          {
            "en": "German",
            "he": "גרמנית"
          },
          {
            "en": "French",
            "he": "צרפתית"
          },
          {
            "en": "English",
            "he": "אנגלית"
          }
        ],
        "answer": 2,
        "lines": [
          2,
          3
        ]
      }
    ]
  },
  {
    "id": "deL005",
    "after": "de08",
    "level": 1,
    "kind": "voicemail",
    "title": {
      "en": "A voicemail from Anna",
      "he": "הודעה קולית מאנה"
    },
    "lines": [
      {
        "who": "Anna",
        "t": "Hallo Tomer, ich bin’s, Anna. Wie geht’s?",
        "en": "Hi Tomer, it’s me, Anna. How’s it going?",
        "he": "היי תומר, זאת אני, אנה. מה נשמע?"
      },
      {
        "who": "Anna",
        "t": "Ich habe eine Frage: Was machst du heute?",
        "en": "I have a question: what are you doing today?",
        "he": "יש לי שאלה: מה אתה עושה היום?"
      },
      {
        "who": "Anna",
        "t": "Ich arbeite heute, und jetzt bin ich sehr müde.",
        "en": "I’m working today, and now I’m very tired.",
        "he": "אני עובדת היום, ועכשיו אני עייפה מאוד."
      },
      {
        "who": "Anna",
        "t": "Heute komme ich nicht. Entschuldigung!",
        "en": "I’m not coming today. Sorry!",
        "he": "היום אני לא באה. סליחה!"
      },
      {
        "who": "Anna",
        "t": "Vielleicht komme ich morgen. Hast du morgen Zeit?",
        "en": "Maybe I’ll come tomorrow. Do you have time tomorrow?",
        "he": "אולי אבוא מחר. יש לך זמן מחר?"
      },
      {
        "who": "Anna",
        "t": "Morgen arbeite ich nicht, und morgen habe ich Zeit. Tschüss!",
        "en": "Tomorrow I’m not working, and tomorrow I have time. Bye!",
        "he": "מחר אני לא עובדת, ומחר יש לי זמן. ביי!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "Is Anna coming today?",
          "he": "אנה באה היום?"
        },
        "options": [
          {
            "en": "Yes",
            "he": "כן"
          },
          {
            "en": "No",
            "he": "לא"
          },
          {
            "en": "Maybe",
            "he": "אולי"
          }
        ],
        "answer": 1,
        "lines": [
          3
        ]
      },
      {
        "q": {
          "en": "Why not?",
          "he": "למה לא?"
        },
        "options": [
          {
            "en": "She is working and very tired",
            "he": "היא עובדת ועייפה מאוד"
          },
          {
            "en": "She is ill",
            "he": "היא חולה"
          },
          {
            "en": "She has no money",
            "he": "אין לה כסף"
          }
        ],
        "answer": 0,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "What does she suggest?",
          "he": "מה היא מציעה?"
        },
        "options": [
          {
            "en": "Tonight",
            "he": "הערב"
          },
          {
            "en": "Next week",
            "he": "בשבוע הבא"
          },
          {
            "en": "Tomorrow",
            "he": "מחר"
          }
        ],
        "answer": 2,
        "lines": [
          4,
          5
        ]
      }
    ]
  },
  {
    "id": "deL006",
    "after": "de12",
    "level": 2,
    "kind": "voicemail",
    "title": {
      "en": "Can you help me?",
      "he": "אתה יכול לעזור לי?"
    },
    "lines": [
      {
        "who": "Lukas",
        "t": "Hallo Tomer, ich bin’s, Lukas. Wie geht’s dir?",
        "en": "Hi Tomer, it’s me, Lukas. How are you?",
        "he": "היי תומר, זה אני, לוקאס. מה שלומך?"
      },
      {
        "who": "Lukas",
        "t": "Ich habe eine Frage: Kannst du mir morgen helfen? Um zehn Uhr?",
        "en": "I have a question: can you help me tomorrow? At ten o’clock?",
        "he": "יש לי שאלה: אתה יכול לעזור לי מחר? בעשר?"
      },
      {
        "who": "Lukas",
        "t": "Anna kann morgen nicht kommen. Sie muss arbeiten.",
        "en": "Anna can’t come tomorrow. She has to work.",
        "he": "אנה לא יכולה לבוא מחר. היא צריכה לעבוד."
      },
      {
        "who": "Lukas",
        "t": "Und ich muss heute arbeiten, und jetzt bin ich sehr müde.",
        "en": "And I have to work today, and now I’m very tired.",
        "he": "ואני צריך לעבוד היום, ועכשיו אני עייף מאוד."
      },
      {
        "who": "Lukas",
        "t": "Musst du morgen arbeiten? Vielleicht hast du um zehn Zeit.",
        "en": "Do you have to work tomorrow? Maybe you’re free at ten.",
        "he": "אתה צריך לעבוד מחר? אולי יש לך זמן בעשר."
      },
      {
        "who": "Lukas",
        "t": "Ich habe Kaffee, und dann können wir etwas essen. Pizza!",
        "en": "I have coffee, and then we can eat something. Pizza!",
        "he": "יש לי קפה, ואחר כך אפשר לאכול משהו. פיצה!"
      },
      {
        "who": "Lukas",
        "t": "Ich muss jetzt gehen. Tschüss, Tomer!",
        "en": "I have to go now. Bye, Tomer!",
        "he": "אני צריך ללכת עכשיו. ביי, תומר!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "What does Lukas ask Tomer?",
          "he": "מה לוקאס מבקש מתומר?"
        },
        "options": [
          {
            "en": "To lend him money",
            "he": "להלוות לו כסף"
          },
          {
            "en": "To help him tomorrow",
            "he": "לעזור לו מחר"
          },
          {
            "en": "To buy a pizza",
            "he": "לקנות פיצה"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "At what time?",
          "he": "באיזו שעה?"
        },
        "options": [
          {
            "en": "At ten",
            "he": "בעשר"
          },
          {
            "en": "At eight",
            "he": "בשמונה"
          },
          {
            "en": "At half past seven",
            "he": "בשבע וחצי"
          }
        ],
        "answer": 0,
        "lines": [
          1,
          4
        ]
      },
      {
        "q": {
          "en": "Why can’t Anna come?",
          "he": "למה אנה לא יכולה לבוא?"
        },
        "options": [
          {
            "en": "She is in Israel",
            "he": "היא בישראל"
          },
          {
            "en": "She is tired",
            "he": "היא עייפה"
          },
          {
            "en": "She has to work",
            "he": "היא צריכה לעבוד"
          }
        ],
        "answer": 2,
        "lines": [
          2
        ]
      }
    ]
  },
  {
    "id": "deL007",
    "after": "de14",
    "level": 2,
    "kind": "dialogue",
    "title": {
      "en": "So, what are we doing?",
      "he": "אז מה עושים?"
    },
    "lines": [
      {
        "who": "Anna",
        "t": "Also, was machen wir heute?",
        "en": "So, what are we doing today?",
        "he": "אז מה עושים היום?"
      },
      {
        "who": "Lukas",
        "t": "Keine Ahnung. Eigentlich habe ich keine Zeit.",
        "en": "No idea. Actually, I don’t have time.",
        "he": "אין לי מושג. בעצם אין לי זמן."
      },
      {
        "who": "Anna",
        "t": "Echt? Du musst heute arbeiten?",
        "en": "Really? You have to work today?",
        "he": "באמת? אתה צריך לעבוד היום?"
      },
      {
        "who": "Lukas",
        "t": "Genau. Ich muss heute arbeiten.",
        "en": "Exactly. I have to work today.",
        "he": "בדיוק. אני צריך לעבוד היום."
      },
      {
        "who": "Anna",
        "t": "Und morgen? Hast du morgen Zeit?",
        "en": "And tomorrow? Do you have time tomorrow?",
        "he": "ומחר? יש לך זמן מחר?"
      },
      {
        "who": "Lukas",
        "t": "Na ja … ich weiß nicht.",
        "en": "Well… I don’t know.",
        "he": "נו… אני לא יודע."
      },
      {
        "who": "Anna",
        "t": "Tomer kommt morgen. Er möchte eine Pizza essen.",
        "en": "Tomer is coming tomorrow. He’d like to eat a pizza.",
        "he": "תומר בא מחר. הוא רוצה לאכול פיצה."
      },
      {
        "who": "Lukas",
        "t": "Ach so! Tomer kommt? Dann habe ich morgen Zeit!",
        "en": "Oh, I see! Tomer’s coming? Then I have time tomorrow!",
        "he": "אה, הבנתי! תומר בא? אז מחר יש לי זמן!"
      },
      {
        "who": "Anna",
        "t": "Lukas! Du hast doch keine Zeit!",
        "en": "Lukas! But you don’t have time!",
        "he": "לוקאס! אבל אין לך זמן!"
      },
      {
        "who": "Lukas",
        "t": "Doch, doch! Morgen habe ich Zeit. Kein Problem!",
        "en": "Oh yes I do! Tomorrow I have time. No problem!",
        "he": "דווקא כן! מחר יש לי זמן. אין בעיה!"
      },
      {
        "who": "Anna",
        "t": "Alles klar!",
        "en": "All right!",
        "he": "בסדר גמור!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "Why doesn’t Lukas have time today?",
          "he": "למה אין ללוקאס זמן היום?"
        },
        "options": [
          {
            "en": "He has to work",
            "he": "הוא צריך לעבוד"
          },
          {
            "en": "He is ill",
            "he": "הוא חולה"
          },
          {
            "en": "He has no money",
            "he": "אין לו כסף"
          }
        ],
        "answer": 0,
        "lines": [
          3
        ]
      },
      {
        "q": {
          "en": "Who is coming tomorrow?",
          "he": "מי בא מחר?"
        },
        "options": [
          {
            "en": "Anna’s mother",
            "he": "אמא של אנה"
          },
          {
            "en": "Lukas’s brother",
            "he": "האח של לוקאס"
          },
          {
            "en": "Tomer",
            "he": "תומר"
          }
        ],
        "answer": 2,
        "lines": [
          6
        ]
      },
      {
        "q": {
          "en": "What does Lukas decide?",
          "he": "מה לוקאס מחליט?"
        },
        "options": [
          {
            "en": "He will come today",
            "he": "הוא יבוא היום"
          },
          {
            "en": "He has time tomorrow after all",
            "he": "בכל זאת יש לו זמן מחר"
          },
          {
            "en": "He has no time this week",
            "he": "אין לו זמן השבוע"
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
  {
    "id": "deL008",
    "after": "de10",
    "level": 2,
    "kind": "monologue",
    "title": {
      "en": "What Sara likes",
      "he": "מה שרה אוהבת"
    },
    "lines": [
      {
        "who": "Sara",
        "t": "Hallo! Ich bin Sara, und ich komme aus Berlin.",
        "en": "Hi! I’m Sara, and I’m from Berlin.",
        "he": "היי! אני שרה, ואני מברלין."
      },
      {
        "who": "Sara",
        "t": "Was ich gern mache? Ich höre gern Musik, und ich lerne gern Englisch.",
        "en": "What do I like doing? I like listening to music, and I like learning English.",
        "he": "מה אני אוהבת לעשות? אני אוהבת לשמוע מוזיקה, ואני אוהבת ללמוד אנגלית."
      },
      {
        "who": "Sara",
        "t": "Ich mag Kaffee, sehr! Bier mag ich nicht.",
        "en": "I like coffee, a lot! I don’t like beer.",
        "he": "אני אוהבת קפה, מאוד! בירה אני לא אוהבת."
      },
      {
        "who": "Sara",
        "t": "Ich arbeite nicht gern – aber wer arbeitet gern?",
        "en": "I don’t like working – but who does?",
        "he": "אני לא אוהבת לעבוד – אבל מי כן אוהב?"
      },
      {
        "who": "Sara",
        "t": "Und Berlin? Berlin gefällt mir sehr!",
        "en": "And Berlin? I like Berlin a lot!",
        "he": "וברלין? ברלין מוצאת חן בעיניי מאוד!"
      },
      {
        "who": "Sara",
        "t": "Das ist mein Lieblingsfilm. Der Film ist aus Berlin, und die Musik gefällt mir.",
        "en": "This is my favourite film. The film is from Berlin, and I like the music.",
        "he": "זה הסרט האהוב עליי. הסרט מברלין, והמוזיקה מוצאת חן בעיניי."
      },
      {
        "who": "Sara",
        "t": "Und du? Was machst du gern? Magst du Musik?",
        "en": "And you? What do you like doing? Do you like music?",
        "he": "ואתם? מה אתם אוהבים לעשות? אתם אוהבים מוזיקה?"
      }
    ],
    "gloss": {
      "mache": {
        "en": "(I) do",
        "he": "(אני) עושה"
      }
    },
    "questions": [
      {
        "q": {
          "en": "What does Sara like doing?",
          "he": "מה שרה אוהבת לעשות?"
        },
        "options": [
          {
            "en": "Working",
            "he": "לעבוד"
          },
          {
            "en": "Listening to music",
            "he": "לשמוע מוזיקה"
          },
          {
            "en": "Cooking",
            "he": "לבשל"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "What doesn’t she like?",
          "he": "מה היא לא אוהבת?"
        },
        "options": [
          {
            "en": "Beer",
            "he": "בירה"
          },
          {
            "en": "Coffee",
            "he": "קפה"
          },
          {
            "en": "Berlin",
            "he": "את ברלין"
          }
        ],
        "answer": 0,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "What does she think of Berlin?",
          "he": "מה היא חושבת על ברלין?"
        },
        "options": [
          {
            "en": "She doesn’t know it",
            "he": "היא לא מכירה אותה"
          },
          {
            "en": "Not much",
            "he": "לא משהו"
          },
          {
            "en": "She likes it a lot",
            "he": "היא מאוד אוהבת אותה"
          }
        ],
        "answer": 2,
        "lines": [
          4
        ]
      }
    ]
  },
  {
    "id": "deL009",
    "after": "de15",
    "level": 2,
    "kind": "message",
    "title": {
      "en": "How was your weekend?",
      "he": "איך היה סוף השבוע?"
    },
    "lines": [
      {
        "who": "Lukas",
        "t": "Hallo Anna! Wie war dein Wochenende?",
        "en": "Hi Anna! How was your weekend?",
        "he": "היי אנה! איך היה סוף השבוע שלך?"
      },
      {
        "who": "Anna",
        "t": "Na ja … Ich war zu Hause. Ich habe gearbeitet.",
        "en": "Well… I was at home. I worked.",
        "he": "נו… הייתי בבית. עבדתי."
      },
      {
        "who": "Lukas",
        "t": "Echt? Das ist nicht so gut.",
        "en": "Really? That’s not so good.",
        "he": "באמת? זה לא כל כך טוב."
      },
      {
        "who": "Anna",
        "t": "Und du? Was hast du gemacht?",
        "en": "And you? What did you do?",
        "he": "ואתה? מה עשית?"
      },
      {
        "who": "Lukas",
        "t": "Wir sind nach Hamburg gefahren. Es war super!",
        "en": "We went to Hamburg. It was great!",
        "he": "נסענו להמבורג. היה סופר!"
      },
      {
        "who": "Lukas",
        "t": "Und gestern habe ich einen Film gesehen. Ich finde den Film sehr gut.",
        "en": "And yesterday I watched a film. I think the film is very good.",
        "he": "ואתמול ראיתי סרט. אני חושב שהסרט טוב מאוד."
      },
      {
        "who": "Anna",
        "t": "Ich hatte keine Zeit. Jetzt bin ich müde.",
        "en": "I didn’t have time. Now I’m tired.",
        "he": "לא היה לי זמן. עכשיו אני עייפה."
      },
      {
        "who": "Lukas",
        "t": "Hast du morgen Zeit? Wir können eine Pizza essen.",
        "en": "Are you free tomorrow? We can have a pizza.",
        "he": "יש לך זמן מחר? אפשר לאכול פיצה."
      },
      {
        "who": "Anna",
        "t": "Ich glaube schon. Morgen arbeite ich nicht!",
        "en": "I think so. Tomorrow I’m not working!",
        "he": "נראה לי שכן. מחר אני לא עובדת!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "What did Anna do at the weekend?",
          "he": "מה אנה עשתה בסוף השבוע?"
        },
        "options": [
          {
            "en": "She worked at home",
            "he": "עבדה בבית"
          },
          {
            "en": "She went to Hamburg",
            "he": "נסעה להמבורג"
          },
          {
            "en": "She watched a film",
            "he": "ראתה סרט"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Where did Lukas go?",
          "he": "לאן לוקאס נסע?"
        },
        "options": [
          {
            "en": "To Berlin",
            "he": "לברלין"
          },
          {
            "en": "To Hamburg",
            "he": "להמבורג"
          },
          {
            "en": "To Tel Aviv",
            "he": "לתל אביב"
          }
        ],
        "answer": 1,
        "lines": [
          4
        ]
      },
      {
        "q": {
          "en": "What does Lukas suggest?",
          "he": "מה לוקאס מציע?"
        },
        "options": [
          {
            "en": "Watching a film tonight",
            "he": "לראות סרט הערב"
          },
          {
            "en": "Going to Hamburg",
            "he": "לנסוע להמבורג"
          },
          {
            "en": "Having a pizza tomorrow",
            "he": "לאכול פיצה מחר"
          }
        ],
        "answer": 2,
        "lines": [
          7
        ]
      }
    ]
  },
  {
    "id": "deL010",
    "after": "de11",
    "level": 2,
    "kind": "dialogue",
    "title": {
      "en": "The photo on the phone",
      "he": "התמונה בטלפון"
    },
    "lines": [
      {
        "who": "Anna",
        "t": "Wer ist das? Ist das deine Familie?",
        "en": "Who’s that? Is that your family?",
        "he": "מי זה? זאת המשפחה שלך?"
      },
      {
        "who": "Tomer",
        "t": "Ja. Das ist meine Mutter, und das ist mein Vater.",
        "en": "Yes. That’s my mother, and that’s my father.",
        "he": "כן. זאת אמא שלי, וזה אבא שלי."
      },
      {
        "who": "Anna",
        "t": "Spricht dein Vater Deutsch?",
        "en": "Does your father speak German?",
        "he": "אבא שלך מדבר גרמנית?"
      },
      {
        "who": "Tomer",
        "t": "Ja, ein bisschen. Meine Mutter versteht kein Deutsch.",
        "en": "Yes, a little. My mother doesn’t understand any German.",
        "he": "כן, קצת. אמא שלי לא מבינה גרמנית בכלל."
      },
      {
        "who": "Anna",
        "t": "Und wer ist das? Ist das dein Bruder?",
        "en": "And who’s that? Is that your brother?",
        "he": "ומי זה? זה אח שלך?"
      },
      {
        "who": "Tomer",
        "t": "Ja, das ist mein Bruder Ido, und das ist meine Schwester Noa.",
        "en": "Yes, that’s my brother Ido, and that’s my sister Noa.",
        "he": "כן, זה אחי עידו, וזאת אחותי נועה."
      },
      {
        "who": "Anna",
        "t": "Dein Bruder ist nett! Hat er eine Freundin?",
        "en": "Your brother is nice! Does he have a girlfriend?",
        "he": "אח שלך נחמד! יש לו חברה?"
      },
      {
        "who": "Tomer",
        "t": "Anna! Ja, er hat eine Freundin. Sie heißt Maya.",
        "en": "Anna! Yes, he has a girlfriend. Her name is Maya.",
        "he": "אנה! כן, יש לו חברה. קוראים לה מאיה."
      },
      {
        "who": "Anna",
        "t": "Ach so …",
        "en": "Oh, I see…",
        "he": "אה, הבנתי…"
      },
      {
        "who": "Tomer",
        "t": "Meine Familie ist in Israel. Und meine Familie in Berlin? Das bist du, Anna!",
        "en": "My family is in Israel. And my family in Berlin? That’s you, Anna!",
        "he": "המשפחה שלי בישראל. והמשפחה שלי בברלין? זאת את, אנה!"
      }
    ],
    "questions": [
      {
        "q": {
          "en": "Who speaks a little German?",
          "he": "מי מדבר קצת גרמנית?"
        },
        "options": [
          {
            "en": "Tomer’s mother",
            "he": "אמא של תומר"
          },
          {
            "en": "Tomer’s father",
            "he": "אבא של תומר"
          },
          {
            "en": "Tomer’s sister",
            "he": "אחותו של תומר"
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
          "en": "What is Tomer’s sister called?",
          "he": "איך קוראים לאחותו של תומר?"
        },
        "options": [
          {
            "en": "Noa",
            "he": "נועה"
          },
          {
            "en": "Maya",
            "he": "מאיה"
          },
          {
            "en": "Anna",
            "he": "אנה"
          }
        ],
        "answer": 0,
        "lines": [
          5
        ]
      },
      {
        "q": {
          "en": "Where is Tomer’s family?",
          "he": "איפה המשפחה של תומר?"
        },
        "options": [
          {
            "en": "In Berlin",
            "he": "בברלין"
          },
          {
            "en": "In Hamburg",
            "he": "בהמבורג"
          },
          {
            "en": "In Israel",
            "he": "בישראל"
          }
        ],
        "answer": 2,
        "lines": [
          9
        ]
      }
    ]
  },
  {
    "id": "deL011",
    "after": "de16",
    "level": 3,
    "kind": "dialogue",
    "title": {
      "en": "Breakfast at the hotel",
      "he": "ארוחת בוקר במלון"
    },
    "lines": [
      {
        "who": "Frau Lang",
        "t": "Guten Morgen! Ist hier noch frei?",
        "en": "Good morning! Is this seat free?",
        "he": "בוקר טוב! המקום הזה פנוי?"
      },
      {
        "who": "Tomer",
        "t": "Guten Morgen! Ja, bitte.",
        "en": "Good morning! Yes, please.",
        "he": "בוקר טוב! כן, בבקשה."
      },
      {
        "who": "Frau Lang",
        "t": "Danke. Das Frühstück hier ist sehr gut, nicht?",
        "en": "Thank you. The breakfast here is very good, isn’t it?",
        "he": "תודה. ארוחת הבוקר כאן טובה מאוד, נכון?"
      },
      {
        "who": "Tomer",
        "t": "Ja, sehr gut! Und der Kaffee ist super.",
        "en": "Yes, very good! And the coffee is great.",
        "he": "כן, טובה מאוד! והקפה מעולה."
      },
      {
        "who": "Frau Lang",
        "t": "Woher kommen Sie?",
        "en": "Where are you from?",
        "he": "מאיפה אתה?"
      },
      {
        "who": "Tomer",
        "t": "Ich komme aus Israel. Und Sie?",
        "en": "I’m from Israel. And you?",
        "he": "אני מישראל. ואת?"
      },
      {
        "who": "Frau Lang",
        "t": "Ich bin aus Köln. Ich bin für zwei Nächte in Berlin. Gefällt Ihnen Berlin?",
        "en": "I’m from Cologne. I’m in Berlin for two nights. Do you like Berlin?",
        "he": "אני מקלן. אני בברלין לשני לילות. ברלין מוצאת חן בעיניך?"
      },
      {
        "who": "Tomer",
        "t": "Ja, sehr! Ich lerne Deutsch, und Berlin ist super.",
        "en": "Yes, a lot! I’m learning German, and Berlin is great.",
        "he": "כן, מאוד! אני לומד גרמנית, וברלין מעולה."
      },
      {
        "who": "Frau Lang",
        "t": "Sie sprechen sehr gut Deutsch!",
        "en": "You speak very good German!",
        "he": "אתה מדבר גרמנית טוב מאוד!"
      },
      {
        "who": "Tomer",
        "t": "Danke, das ist sehr nett! Wie geht es Ihnen hier?",
        "en": "Thank you, that’s very kind! How are you finding it here?",
        "he": "תודה, זה נחמד מאוד! ואיך לך כאן?"
      },
      {
        "who": "Frau Lang",
        "t": "Gut, danke. Aber ich bin ein bisschen müde: Das Zimmer ist nicht sehr ruhig.",
        "en": "Fine, thanks. But I’m a bit tired: the room isn’t very quiet.",
        "he": "טוב, תודה. אבל אני קצת עייפה: החדר לא כל כך שקט."
      }
    ],
    "gloss": {
      "aber": {
        "en": "but",
        "he": "אבל"
      },
      "ruhig": {
        "en": "quiet",
        "he": "שקט"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Where are they talking?",
          "he": "איפה הם מדברים?"
        },
        "options": [
          {
            "en": "On a train",
            "he": "ברכבת"
          },
          {
            "en": "At breakfast in a hotel",
            "he": "בארוחת בוקר במלון"
          },
          {
            "en": "In a shop",
            "he": "בחנות"
          }
        ],
        "answer": 1,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "Where is Frau Lang from?",
          "he": "מאיפה גברת לאנג?"
        },
        "options": [
          {
            "en": "Cologne",
            "he": "מקלן"
          },
          {
            "en": "Berlin",
            "he": "מברלין"
          },
          {
            "en": "Israel",
            "he": "מישראל"
          }
        ],
        "answer": 0,
        "lines": [
          6
        ]
      },
      {
        "q": {
          "en": "Why is she a bit tired?",
          "he": "למה היא קצת עייפה?"
        },
        "options": [
          {
            "en": "The breakfast was early",
            "he": "ארוחת הבוקר הייתה מוקדם"
          },
          {
            "en": "She worked all night",
            "he": "היא עבדה כל הלילה"
          },
          {
            "en": "Her room isn’t quiet",
            "he": "החדר שלה לא שקט"
          }
        ],
        "answer": 2,
        "lines": [
          10
        ]
      }
    ]
  },
  {
    "id": "deL015",
    "after": "de20",
    "level": 3,
    "kind": "notice",
    "title": {
      "en": "Announcements at the station",
      "he": "הודעות בתחנת הרכבת"
    },
    "lines": [
      {
        "t": "Der Zug nach Köln hat heute Verspätung. Er fährt um acht Uhr zwanzig ab.",
        "en": "The train to Cologne is late today. It leaves at eight twenty.",
        "he": "הרכבת לקלן מאחרת היום. היא יוצאת בשמונה ועשרים."
      },
      {
        "t": "Der Zug aus Hamburg kommt um neun Uhr an.",
        "en": "The train from Hamburg arrives at nine o’clock.",
        "he": "הרכבת מהמבורג מגיעה בתשע."
      },
      {
        "t": "Sie fahren nach Bonn? Bitte steigen Sie in Köln um.",
        "en": "Are you going to Bonn? Please change in Cologne.",
        "he": "אתם נוסעים לבון? בבקשה להחליף רכבת בקלן."
      },
      {
        "who": "Julia",
        "t": "Tomer, der Zug hat Verspätung!",
        "en": "Tomer, the train is late!",
        "he": "תומר, הרכבת מאחרת!"
      },
      {
        "who": "Tomer",
        "t": "Schon wieder? Wann fährt er ab?",
        "en": "Again? When does it leave?",
        "he": "שוב? מתי היא יוצאת?"
      },
      {
        "who": "Julia",
        "t": "Um acht Uhr zwanzig. Und wir müssen in Köln umsteigen.",
        "en": "At eight twenty. And we have to change in Cologne.",
        "he": "בשמונה ועשרים. ואנחנו צריכים להחליף רכבת בקלן."
      },
      {
        "who": "Tomer",
        "t": "Dann haben wir noch Zeit. Möchtest du einen Kaffee?",
        "en": "Then we still have time. Would you like a coffee?",
        "he": "אז יש לנו עוד זמן. רוצה קפה?"
      },
      {
        "who": "Julia",
        "t": "Ja, gern! Ich muss heute früh aufstehen, und jetzt bin ich müde.",
        "en": "Yes, please! I had to get up early today, and now I’m tired.",
        "he": "כן, בשמחה! הייתי צריכה לקום מוקדם היום, ועכשיו אני עייפה."
      }
    ],
    "gloss": {
      "wieder": {
        "en": "again",
        "he": "שוב"
      }
    },
    "questions": [
      {
        "q": {
          "en": "When does the train to Cologne leave today?",
          "he": "מתי יוצאת היום הרכבת לקלן?"
        },
        "options": [
          {
            "en": "At eight",
            "he": "בשמונה"
          },
          {
            "en": "At nine",
            "he": "בתשע"
          },
          {
            "en": "At eight twenty",
            "he": "בשמונה ועשרים"
          }
        ],
        "answer": 2,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "When does the train from Hamburg arrive?",
          "he": "מתי מגיעה הרכבת מהמבורג?"
        },
        "options": [
          {
            "en": "At nine",
            "he": "בתשע"
          },
          {
            "en": "At eight twenty",
            "he": "בשמונה ועשרים"
          },
          {
            "en": "At ten",
            "he": "בעשר"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Where are Tomer and Julia going?",
          "he": "לאן תומר וג׳וליה נוסעים?"
        },
        "options": [
          {
            "en": "To Hamburg",
            "he": "להמבורג"
          },
          {
            "en": "To Bonn, changing in Cologne",
            "he": "לבון, עם החלפה בקלן"
          },
          {
            "en": "To Berlin",
            "he": "לברלין"
          }
        ],
        "answer": 1,
        "lines": [
          2,
          5
        ]
      }
    ]
  },
  {
    "id": "deL016",
    "after": "de21",
    "level": 3,
    "kind": "menu",
    "title": {
      "en": "Prices at the bakery",
      "he": "מחירים במאפייה"
    },
    "lines": [
      {
        "who": "Frau Berger",
        "t": "Guten Morgen! Was darf es sein? Hier sind die Preise:",
        "en": "Good morning! What would you like? Here are the prices:",
        "he": "בוקר טוב! מה תרצו? הנה המחירים:"
      },
      {
        "who": "Frau Berger",
        "t": "Sechs Brötchen: zwei Euro vierzig. Ein Stück Kuchen: zwei Euro achtzig.",
        "en": "Six rolls: two euros forty. A piece of cake: two euros eighty.",
        "he": "שש לחמניות: שני יורו וארבעים. פרוסת עוגה: שני יורו ושמונים."
      },
      {
        "who": "Frau Berger",
        "t": "Ein Brot: drei Euro fünfzig. Ein Kaffee: zwei Euro.",
        "en": "A loaf of bread: three euros fifty. A coffee: two euros.",
        "he": "כיכר לחם: שלושה יורו וחמישים. קפה: שני יורו."
      },
      {
        "who": "Frau Berger",
        "t": "Eine Flasche Wasser kostet ein Euro zwanzig.",
        "en": "A bottle of water costs one euro twenty.",
        "he": "בקבוק מים עולה יורו ועשרים."
      },
      {
        "who": "Frau Berger",
        "t": "Und am Samstag gibt es hier einen Markt: ein Kilo Tomaten, zwei Euro!",
        "en": "And on Saturdays there’s a market here: a kilo of tomatoes, two euros!",
        "he": "ובשבת יש כאן שוק: קילו עגבניות, שני יורו!"
      },
      {
        "who": "Frau Berger",
        "t": "Keine Brötchen mehr? Kein Problem: Es gibt noch Kuchen!",
        "en": "No rolls left? No problem: there’s still cake!",
        "he": "לא נשארו לחמניות? אין בעיה: יש עוד עוגה!"
      },
      {
        "who": "Frau Berger",
        "t": "Aber bitte: Mit Karte zahlen geht hier nicht.",
        "en": "But please note: you can’t pay by card here.",
        "he": "אבל שימו לב: כאן אי אפשר לשלם בכרטיס."
      }
    ],
    "gloss": {
      "Preise": {
        "en": "prices",
        "he": "מחירים"
      },
      "Brot": {
        "en": "bread, a loaf",
        "he": "לחם, כיכר לחם"
      }
    },
    "questions": [
      {
        "q": {
          "en": "How much are six rolls?",
          "he": "כמה עולות שש לחמניות?"
        },
        "options": [
          {
            "en": "€2.80",
            "he": "2.80 יורו"
          },
          {
            "en": "€3.50",
            "he": "3.50 יורו"
          },
          {
            "en": "€2.40",
            "he": "2.40 יורו"
          }
        ],
        "answer": 2,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "What can’t you do here?",
          "he": "מה אי אפשר לעשות כאן?"
        },
        "options": [
          {
            "en": "Pay by card",
            "he": "לשלם בכרטיס"
          },
          {
            "en": "Buy coffee",
            "he": "לקנות קפה"
          },
          {
            "en": "Buy water",
            "he": "לקנות מים"
          }
        ],
        "answer": 0,
        "lines": [
          6
        ]
      },
      {
        "q": {
          "en": "When is there a market?",
          "he": "מתי יש שוק?"
        },
        "options": [
          {
            "en": "Every day",
            "he": "כל יום"
          },
          {
            "en": "On Saturdays",
            "he": "בשבת"
          },
          {
            "en": "On Sundays",
            "he": "ביום ראשון"
          }
        ],
        "answer": 1,
        "lines": [
          4
        ]
      }
    ]
  },
  {
    "id": "deL018",
    "after": "de23",
    "level": 3,
    "kind": "message",
    "title": {
      "en": "A message from a language partner",
      "he": "הודעה משותף ללימוד שפה"
    },
    "lines": [
      {
        "who": "Jonas",
        "t": "Hallo Noa! Ich bin Jonas, dein Tandempartner.",
        "en": "Hi Noa! I’m Jonas, your language-exchange partner.",
        "he": "היי נועה! אני יונס, השותף שלך ללימוד שפה."
      },
      {
        "who": "Jonas",
        "t": "Ich wohne seit zwei Jahren in Berlin, mit meiner Schwester zusammen.",
        "en": "I’ve been living in Berlin for two years, with my sister.",
        "he": "אני גר בברלין כבר שנתיים, יחד עם אחותי."
      },
      {
        "who": "Jonas",
        "t": "Und ich lerne seit einem Jahr Hebräisch, ein bisschen!",
        "en": "And I’ve been learning Hebrew for a year, a little!",
        "he": "ואני לומד עברית כבר שנה, קצת!"
      },
      {
        "who": "Jonas",
        "t": "Wo wohnst du? Und wie kommst du zur Arbeit?",
        "en": "Where do you live? And how do you get to work?",
        "he": "איפה את גרה? ואיך את מגיעה לעבודה?"
      },
      {
        "who": "Jonas",
        "t": "Ich fahre mit dem Fahrrad zur Arbeit. Nach der Arbeit habe ich Zeit.",
        "en": "I cycle to work. After work I have time.",
        "he": "אני נוסע לעבודה באופניים. אחרי העבודה יש לי זמן."
      },
      {
        "who": "Jonas",
        "t": "Am Samstag bin ich bei meinen Eltern, aber am Sonntag habe ich Zeit.",
        "en": "On Saturday I’m at my parents’, but on Sunday I’m free.",
        "he": "בשבת אני אצל ההורים שלי, אבל ביום ראשון יש לי זמן."
      },
      {
        "who": "Jonas",
        "t": "Komm doch zu mir! Wir sprechen eine Stunde Deutsch und eine Stunde Hebräisch.",
        "en": "Come over to my place! We’ll speak German for an hour and Hebrew for an hour.",
        "he": "בואי אליי! נדבר שעה גרמנית ושעה עברית."
      },
      {
        "who": "Jonas",
        "t": "Ruf mich an, wenn du Zeit hast! Jonas",
        "en": "Call me when you have time! Jonas",
        "he": "תתקשרי אליי כשיש לך זמן! יונס"
      }
    ],
    "gloss": {
      "Tandempartner": {
        "en": "language-exchange partner",
        "he": "שותף ללימוד שפה"
      },
      "Hebräisch": {
        "en": "Hebrew",
        "he": "עברית"
      },
      "Stunde": {
        "en": "hour",
        "he": "שעה"
      }
    },
    "questions": [
      {
        "q": {
          "en": "How long has Jonas lived in Berlin?",
          "he": "כמה זמן יונס גר בברלין?"
        },
        "options": [
          {
            "en": "One year",
            "he": "שנה"
          },
          {
            "en": "Two years",
            "he": "שנתיים"
          },
          {
            "en": "Since Saturday",
            "he": "משבת"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "How does he get to work?",
          "he": "איך הוא מגיע לעבודה?"
        },
        "options": [
          {
            "en": "By bike",
            "he": "באופניים"
          },
          {
            "en": "By bus",
            "he": "באוטובוס"
          },
          {
            "en": "By underground",
            "he": "ברכבת התחתית"
          }
        ],
        "answer": 0,
        "lines": [
          4
        ]
      },
      {
        "q": {
          "en": "When is he free at the weekend?",
          "he": "מתי יש לו זמן בסוף השבוע?"
        },
        "options": [
          {
            "en": "On Saturday",
            "he": "בשבת"
          },
          {
            "en": "Not at all",
            "he": "בכלל לא"
          },
          {
            "en": "On Sunday",
            "he": "ביום ראשון"
          }
        ],
        "answer": 2,
        "lines": [
          5
        ]
      }
    ]
  },
  {
    "id": "deL020",
    "after": "de25",
    "level": 4,
    "kind": "monologue",
    "title": {
      "en": "The weather on the radio",
      "he": "מזג האוויר ברדיו"
    },
    "lines": [
      {
        "who": "Radio",
        "t": "Und jetzt das Wetter.",
        "en": "And now the weather.",
        "he": "ועכשיו מזג האוויר."
      },
      {
        "who": "Radio",
        "t": "Heute ist es kalt in Berlin, aber die Sonne scheint. Es sind fünf Grad.",
        "en": "It’s cold in Berlin today, but the sun is shining. It’s five degrees.",
        "he": "היום קר בברלין, אבל השמש זורחת. חמש מעלות."
      },
      {
        "who": "Radio",
        "t": "Morgen regnet es den ganzen Tag, und am Abend schneit es vielleicht.",
        "en": "Tomorrow it will rain all day, and in the evening it may snow.",
        "he": "מחר ירד גשם כל היום, ובערב אולי ירד שלג."
      },
      {
        "who": "Radio",
        "t": "In München sind es zehn Grad, und die Sonne scheint.",
        "en": "In Munich it’s ten degrees, and the sun is shining.",
        "he": "במינכן עשר מעלות, והשמש זורחת."
      },
      {
        "who": "Radio",
        "t": "Am Wochenende ist es in Berlin schön warm: fünfzehn Grad!",
        "en": "At the weekend it will be nice and warm in Berlin: fifteen degrees!",
        "he": "בסוף השבוע יהיה נעים וחם בברלין: חמש־עשרה מעלות!"
      },
      {
        "who": "Radio",
        "t": "Der Frühling kommt! Im April ist Berlin sehr schön.",
        "en": "Spring is coming! Berlin is very beautiful in April.",
        "he": "האביב מגיע! באפריל ברלין יפה מאוד."
      },
      {
        "who": "Radio",
        "t": "Also: Morgen bleiben Sie zu Hause, und am Wochenende gehen Sie raus!",
        "en": "So: tomorrow, stay at home, and at the weekend, go out!",
        "he": "אז: מחר תישארו בבית, ובסוף השבוע צאו החוצה!"
      }
    ],
    "gloss": {
      "bleiben": {
        "en": "stay",
        "he": "להישאר"
      },
      "raus": {
        "en": "out",
        "he": "החוצה"
      }
    },
    "questions": [
      {
        "q": {
          "en": "What is the weather like in Berlin today?",
          "he": "מה מזג האוויר בברלין היום?"
        },
        "options": [
          {
            "en": "Cold, but sunny",
            "he": "קר, אבל שמשי"
          },
          {
            "en": "Rain all day",
            "he": "גשם כל היום"
          },
          {
            "en": "Snow",
            "he": "שלג"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "And tomorrow?",
          "he": "ומחר?"
        },
        "options": [
          {
            "en": "Warm and sunny",
            "he": "חם ושמשי"
          },
          {
            "en": "Rain all day, perhaps snow in the evening",
            "he": "גשם כל היום, ואולי שלג בערב"
          },
          {
            "en": "Fifteen degrees",
            "he": "חמש־עשרה מעלות"
          }
        ],
        "answer": 1,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "What will the weekend be like?",
          "he": "איך יהיה בסוף השבוע?"
        },
        "options": [
          {
            "en": "Cold",
            "he": "קר"
          },
          {
            "en": "Snowy",
            "he": "שלג"
          },
          {
            "en": "Nice and warm",
            "he": "נעים וחם"
          }
        ],
        "answer": 2,
        "lines": [
          4
        ]
      }
    ]
  },
  {
    "id": "deL021",
    "after": "de26",
    "level": 4,
    "kind": "voicemail",
    "title": {
      "en": "Julia’s busy day",
      "he": "היום העמוס של ג׳וליה"
    },
    "lines": [
      {
        "who": "Julia",
        "t": "Hallo Tomer, ich bin’s. Hast du meine Nachricht bekommen?",
        "en": "Hi Tomer, it’s me. Did you get my message?",
        "he": "היי תומר, זאת אני. קיבלת את ההודעה שלי?"
      },
      {
        "who": "Julia",
        "t": "Heute habe ich so viel gemacht! Ich habe eingekauft, und ich habe die Wohnung aufgeräumt.",
        "en": "I’ve done so much today! I’ve done the shopping, and I’ve tidied the flat.",
        "he": "עשיתי היום כל כך הרבה! עשיתי קניות, וסידרתי את הדירה."
      },
      {
        "who": "Julia",
        "t": "Dann habe ich mit meiner Mutter telefoniert. Sie möchte dich am Sonntag sehen.",
        "en": "Then I talked to my mother on the phone. She’d like to see you on Sunday.",
        "he": "אחר כך דיברתי עם אמא שלי בטלפון. היא רוצה לראות אותך ביום ראשון."
      },
      {
        "who": "Julia",
        "t": "Und ich habe einen Tisch reserviert: am Freitag um acht, im Café Luna.",
        "en": "And I’ve booked a table: on Friday at eight, at Café Luna.",
        "he": "והזמנתי שולחן: ביום שישי בשמונה, בבית הקפה לונה."
      },
      {
        "who": "Julia",
        "t": "Ach, und ich habe meinen Schlüssel vergessen. Ich glaube, er ist bei dir.",
        "en": "Oh, and I forgot my key. I think it’s at your place.",
        "he": "אה, ושכחתי את המפתח שלי. נראה לי שהוא אצלך."
      },
      {
        "who": "Julia",
        "t": "Ruf mich an, wenn du Zeit hast! Tschüss!",
        "en": "Call me when you have time! Bye!",
        "he": "תתקשר אליי כשיש לך זמן! ביי!"
      }
    ],
    "gloss": {
      "sehen": {
        "en": "see",
        "he": "לראות"
      }
    },
    "questions": [
      {
        "q": {
          "en": "What did Julia do today?",
          "he": "מה ג׳וליה עשתה היום?"
        },
        "options": [
          {
            "en": "Shopping and tidying the flat",
            "he": "קניות וסידור הדירה"
          },
          {
            "en": "She worked all day",
            "he": "עבדה כל היום"
          },
          {
            "en": "She went to the cinema",
            "he": "הלכה לקולנוע"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "What has she booked?",
          "he": "מה היא הזמינה?"
        },
        "options": [
          {
            "en": "A hotel room",
            "he": "חדר במלון"
          },
          {
            "en": "A table for Friday at eight",
            "he": "שולחן ליום שישי בשמונה"
          },
          {
            "en": "A doctor’s appointment",
            "he": "תור לרופא"
          }
        ],
        "answer": 1,
        "lines": [
          3
        ]
      },
      {
        "q": {
          "en": "What did she forget?",
          "he": "מה היא שכחה?"
        },
        "options": [
          {
            "en": "Her phone",
            "he": "את הטלפון"
          },
          {
            "en": "The shopping",
            "he": "את הקניות"
          },
          {
            "en": "Her key",
            "he": "את המפתח"
          }
        ],
        "answer": 2,
        "lines": [
          4
        ]
      }
    ]
  },
  {
    "id": "deL022",
    "after": "de27",
    "level": 4,
    "kind": "story",
    "title": {
      "en": "A weekend in Hamburg",
      "he": "סוף שבוע בהמבורג"
    },
    "lines": [
      {
        "t": "Am Freitag ist Noa nach Hamburg geflogen. Ihre Freundin Mia wohnt in Hamburg.",
        "en": "On Friday Noa flew to Hamburg. Her friend Mia lives in Hamburg.",
        "he": "ביום שישי נועה טסה להמבורג. החברה שלה מיה גרה בהמבורג."
      },
      {
        "t": "Am Samstag sind die zwei früh aufgestanden und sind spazieren gegangen.",
        "en": "On Saturday the two of them got up early and went for a walk.",
        "he": "בשבת שתיהן קמו מוקדם ויצאו לטיול רגלי."
      },
      {
        "t": "Am Abend sind sie essen gegangen, und dann sind sie ins Kino gegangen.",
        "en": "In the evening they went out to eat, and then they went to the cinema.",
        "he": "בערב הן יצאו לאכול, ואחר כך הלכו לקולנוע."
      },
      {
        "t": "Der Film war sehr lang, und Noa ist im Kino eingeschlafen!",
        "en": "The film was very long, and Noa fell asleep in the cinema!",
        "he": "הסרט היה ארוך מאוד, ונועה נרדמה בקולנוע!"
      },
      {
        "t": "Am Sonntag sind sie an den See gefahren. Es war kalt, aber sehr schön.",
        "en": "On Sunday they went to the lake. It was cold, but very beautiful.",
        "he": "ביום ראשון הן נסעו לאגם. היה קר, אבל יפה מאוד."
      },
      {
        "t": "Noa ist spät nach Hause gekommen. Am Abend hat Mia angerufen: „Bist du gut nach Hause gekommen?“",
        "en": "Noa got home late. In the evening Mia called: \"Did you get home OK?\"",
        "he": "נועה הגיעה הביתה מאוחר. בערב מיה התקשרה: \"הגעת הביתה בשלום?\""
      },
      {
        "t": "„Ja! Es war ein super Wochenende. Danke, Mia!“",
        "en": "\"Yes! It was a great weekend. Thanks, Mia!\"",
        "he": "\"כן! זה היה סוף שבוע מעולה. תודה, מיה!\""
      }
    ],
    "gloss": {
      "lang": {
        "en": "long",
        "he": "ארוך"
      }
    },
    "questions": [
      {
        "q": {
          "en": "How did Noa travel to Hamburg?",
          "he": "איך נועה נסעה להמבורג?"
        },
        "options": [
          {
            "en": "By train",
            "he": "ברכבת"
          },
          {
            "en": "By plane",
            "he": "במטוס"
          },
          {
            "en": "By car",
            "he": "במכונית"
          }
        ],
        "answer": 1,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "What happened at the cinema?",
          "he": "מה קרה בקולנוע?"
        },
        "options": [
          {
            "en": "Noa fell asleep",
            "he": "נועה נרדמה"
          },
          {
            "en": "Noa cried",
            "he": "נועה בכתה"
          },
          {
            "en": "There were no tickets",
            "he": "לא היו כרטיסים"
          }
        ],
        "answer": 0,
        "lines": [
          3
        ]
      },
      {
        "q": {
          "en": "What did they do on Sunday?",
          "he": "מה הן עשו ביום ראשון?"
        },
        "options": [
          {
            "en": "They stayed at home",
            "he": "נשארו בבית"
          },
          {
            "en": "They went shopping",
            "he": "הלכו לקניות"
          },
          {
            "en": "They went to the lake",
            "he": "נסעו לאגם"
          }
        ],
        "answer": 2,
        "lines": [
          4
        ]
      }
    ]
  },
  {
    "id": "deL024",
    "after": "de30",
    "level": 4,
    "kind": "voicemail",
    "title": {
      "en": "Off sick",
      "he": "מודיע על מחלה"
    },
    "lines": [
      {
        "who": "Max",
        "t": "Guten Morgen, Herr Schulte, hier ist Max Roth.",
        "en": "Good morning, Mr Schulte, this is Max Roth.",
        "he": "בוקר טוב, אדון שולטה, מדבר מקס רות."
      },
      {
        "who": "Max",
        "t": "Ich kann heute nicht zur Arbeit kommen. Ich bin seit gestern krank.",
        "en": "I can’t come to work today. I’ve been ill since yesterday.",
        "he": "אני לא יכול לבוא היום לעבודה. אני חולה מאתמול."
      },
      {
        "who": "Max",
        "t": "Ich habe Fieber und Kopfschmerzen, und mir tut der Rücken weh.",
        "en": "I have a temperature and a headache, and my back hurts.",
        "he": "יש לי חום וכאב ראש, והגב כואב לי."
      },
      {
        "who": "Max",
        "t": "Heute Morgen war ich beim Arzt. Ich muss bis Freitag im Bett bleiben.",
        "en": "This morning I went to the doctor. I have to stay in bed until Friday.",
        "he": "הבוקר הייתי אצל הרופא. אני צריך להישאר במיטה עד יום שישי."
      },
      {
        "who": "Max",
        "t": "Am Montag komme ich, hoffe ich.",
        "en": "I’ll be in on Monday, I hope.",
        "he": "ביום שני אני אבוא, אני מקווה."
      },
      {
        "who": "Max",
        "t": "Sie können mich anrufen: null eins sieben drei, achtundvierzig, zweiundsechzig, neunzig.",
        "en": "You can call me: 0173 48 62 90.",
        "he": "אפשר להתקשר אליי: 0173 48 62 90."
      },
      {
        "who": "Max",
        "t": "Vielen Dank, und tschüss!",
        "en": "Many thanks, and bye!",
        "he": "תודה רבה, וביי!"
      }
    ],
    "gloss": {
      "beim": {
        "en": "at the (beim Arzt: at the doctor’s)",
        "he": "אצל (beim Arzt: אצל הרופא)"
      },
      "hoffe": {
        "en": "(I) hope",
        "he": "(אני) מקווה"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Why can’t Max come to work?",
          "he": "למה מקס לא יכול לבוא לעבודה?"
        },
        "options": [
          {
            "en": "He is ill",
            "he": "הוא חולה"
          },
          {
            "en": "His train is late",
            "he": "הרכבת שלו מאחרת"
          },
          {
            "en": "His child is ill",
            "he": "הילד שלו חולה"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Since when?",
          "he": "ממתי?"
        },
        "options": [
          {
            "en": "For a week",
            "he": "כבר שבוע"
          },
          {
            "en": "Since yesterday",
            "he": "מאתמול"
          },
          {
            "en": "Since this morning",
            "he": "מהבוקר"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Until when must he stay in bed?",
          "he": "עד מתי הוא צריך להישאר במיטה?"
        },
        "options": [
          {
            "en": "Until Monday",
            "he": "עד יום שני"
          },
          {
            "en": "Until Wednesday",
            "he": "עד יום רביעי"
          },
          {
            "en": "Until Friday",
            "he": "עד יום שישי"
          }
        ],
        "answer": 2,
        "lines": [
          3
        ]
      }
    ]
  },
  {
    "id": "deL025",
    "after": "de31",
    "level": 4,
    "kind": "voicemail",
    "title": {
      "en": "A voicemail from the landlady",
      "he": "הודעה קולית מבעלת הבית"
    },
    "lines": [
      {
        "who": "Frau Weber",
        "t": "Guten Tag, Herr Ben-David, hier ist Frau Weber, Ihre Vermieterin.",
        "en": "Hello, Mr Ben-David, this is Frau Weber, your landlady.",
        "he": "שלום, אדון בן־דוד, מדברת גברת ובר, בעלת הדירה שלך."
      },
      {
        "who": "Frau Weber",
        "t": "Es gibt ein Problem mit der Heizung im Haus.",
        "en": "There’s a problem with the heating in the building.",
        "he": "יש בעיה עם ההסקה בבניין."
      },
      {
        "who": "Frau Weber",
        "t": "Ein Mann muss in Ihre Wohnung kommen. Hätten Sie am Mittwoch Zeit? Wäre zehn Uhr möglich?",
        "en": "A man has to come into your flat. Would you have time on Wednesday? Would ten o’clock be possible?",
        "he": "מישהו צריך להיכנס לדירה שלך. יהיה לך זמן ביום רביעי? עשר בבוקר אפשרי?"
      },
      {
        "who": "Frau Weber",
        "t": "Wenn nicht: Würde Ihnen Donnerstag um acht passen?",
        "en": "If not: would Thursday at eight suit you?",
        "he": "אם לא: יום חמישי בשמונה יתאים לך?"
      },
      {
        "who": "Frau Weber",
        "t": "Könnten Sie mich bitte zurückrufen? Meine Nummer ist null drei null, fünfundvierzig, achtzehn, sechzig.",
        "en": "Could you call me back, please? My number is 030 45 18 60.",
        "he": "תוכל בבקשה לחזור אליי? המספר שלי 030 45 18 60."
      },
      {
        "who": "Frau Weber",
        "t": "Vielen Dank, und einen schönen Tag noch!",
        "en": "Many thanks, and have a nice day!",
        "he": "תודה רבה, ויום נעים!"
      }
    ],
    "gloss": {
      "Vermieterin": {
        "en": "landlady",
        "he": "בעלת הדירה"
      },
      "Heizung": {
        "en": "heating",
        "he": "הסקה, חימום"
      },
      "Mann": {
        "en": "man",
        "he": "איש"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Who is calling?",
          "he": "מי מתקשרת?"
        },
        "options": [
          {
            "en": "A neighbour",
            "he": "שכנה"
          },
          {
            "en": "The doctor’s practice",
            "he": "מרפאת הרופא"
          },
          {
            "en": "The landlady",
            "he": "בעלת הדירה"
          }
        ],
        "answer": 2,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "What is the problem?",
          "he": "מה הבעיה?"
        },
        "options": [
          {
            "en": "The heating",
            "he": "ההסקה"
          },
          {
            "en": "The rent",
            "he": "שכר הדירה"
          },
          {
            "en": "The keys",
            "he": "המפתחות"
          }
        ],
        "answer": 0,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "What does she want him to do?",
          "he": "מה היא רוצה שהוא יעשה?"
        },
        "options": [
          {
            "en": "Pay the rent",
            "he": "לשלם את שכר הדירה"
          },
          {
            "en": "Call her back about Wednesday or Thursday",
            "he": "לחזור אליה לגבי רביעי או חמישי"
          },
          {
            "en": "Come to her flat",
            "he": "לבוא לדירה שלה"
          }
        ],
        "answer": 1,
        "lines": [
          2,
          3,
          4
        ]
      }
    ]
  },
  {
    "id": "deL027",
    "after": "de34",
    "level": 5,
    "kind": "message",
    "title": {
      "en": "A note on the fridge",
      "he": "פתק על המקרר"
    },
    "lines": [
      {
        "who": "Julia",
        "t": "Hallo Tomer! Ich bin bis Sonntag bei meinen Eltern in Potsdam.",
        "en": "Hi Tomer! I’m at my parents’ in Potsdam until Sunday.",
        "he": "היי תומר! אני אצל ההורים שלי בפוטסדאם עד יום ראשון."
      },
      {
        "who": "Julia",
        "t": "Die Schlüssel für den Keller sind in der Küche, auf dem Tisch.",
        "en": "The keys for the cellar are in the kitchen, on the table.",
        "he": "המפתחות למרתף במטבח, על השולחן."
      },
      {
        "who": "Julia",
        "t": "Die Milch steht im Kühlschrank, und es gibt noch Kuchen.",
        "en": "The milk is in the fridge, and there’s still some cake.",
        "he": "החלב במקרר, ויש עוד עוגה."
      },
      {
        "who": "Julia",
        "t": "Und bitte: Stell die Milch immer in den Kühlschrank!",
        "en": "And please: always put the milk in the fridge!",
        "he": "ובבקשה: תמיד תחזיר את החלב למקרר!"
      },
      {
        "who": "Julia",
        "t": "Dein Handy liegt in der Küche, neben dem Kaffee. Ich weiß, du suchst es!",
        "en": "Your phone is in the kitchen, next to the coffee. I know you’re looking for it!",
        "he": "הטלפון שלך במטבח, ליד הקפה. אני יודעת שאתה מחפש אותו!"
      },
      {
        "who": "Julia",
        "t": "Am Samstag kommt Max. Er wartet um vier vor dem Haus.",
        "en": "Max is coming on Saturday. He’ll wait in front of the building at four.",
        "he": "ביום שבת מקס בא. הוא יחכה בארבע מול הבניין."
      },
      {
        "who": "Julia",
        "t": "Bis Sonntag! Julia",
        "en": "See you on Sunday! Julia",
        "he": "נתראה ביום ראשון! ג׳וליה"
      }
    ],
    "gloss": {
      "Keller": {
        "en": "cellar",
        "he": "מרתף"
      },
      "Haus": {
        "en": "house, building",
        "he": "בית, בניין"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Where is Julia?",
          "he": "איפה ג׳וליה?"
        },
        "options": [
          {
            "en": "At work",
            "he": "בעבודה"
          },
          {
            "en": "At her parents’ in Potsdam",
            "he": "אצל ההורים שלה בפוטסדאם"
          },
          {
            "en": "At Max’s",
            "he": "אצל מקס"
          }
        ],
        "answer": 1,
        "lines": [
          0
        ]
      },
      {
        "q": {
          "en": "Where is Tomer’s phone?",
          "he": "איפה הטלפון של תומר?"
        },
        "options": [
          {
            "en": "In the kitchen, next to the coffee",
            "he": "במטבח, ליד הקפה"
          },
          {
            "en": "In the fridge",
            "he": "במקרר"
          },
          {
            "en": "In her bag",
            "he": "בתיק שלה"
          }
        ],
        "answer": 0,
        "lines": [
          4
        ]
      },
      {
        "q": {
          "en": "What happens on Saturday?",
          "he": "מה קורה בשבת?"
        },
        "options": [
          {
            "en": "Julia comes back",
            "he": "ג׳וליה חוזרת"
          },
          {
            "en": "There is a party",
            "he": "יש מסיבה"
          },
          {
            "en": "Max comes and waits outside at four",
            "he": "מקס בא ומחכה בחוץ בארבע"
          }
        ],
        "answer": 2,
        "lines": [
          5
        ]
      }
    ]
  },
  {
    "id": "deL028",
    "after": "de36",
    "level": 5,
    "kind": "story",
    "title": {
      "en": "A bad day",
      "he": "יום רע"
    },
    "lines": [
      {
        "t": "Gestern war für Lukas kein guter Tag.",
        "en": "Yesterday was not a good day for Lukas.",
        "he": "אתמול לא היה יום טוב בשביל לוקאס."
      },
      {
        "t": "Er konnte die ganze Nacht nicht schlafen, und am Morgen war er sehr müde.",
        "en": "He couldn’t sleep all night, and in the morning he was very tired.",
        "he": "הוא לא הצליח לישון כל הלילה, ובבוקר הוא היה עייף מאוד."
      },
      {
        "t": "Dann gab es ein Problem mit dem Bus. Er musste lange warten, und er ist zu spät zur Arbeit gekommen.",
        "en": "Then there was a problem with the bus. He had to wait a long time, and he got to work late.",
        "he": "אחר כך הייתה בעיה עם האוטובוס. הוא היה צריך לחכות הרבה זמן, והוא הגיע מאוחר לעבודה."
      },
      {
        "t": "Im Büro waren so viele Leute, und er hatte keine Zeit zum Essen.",
        "en": "There were so many people at the office, and he had no time to eat.",
        "he": "במשרד היו כל כך הרבה אנשים, ולא היה לו זמן לאכול."
      },
      {
        "t": "Am Abend wollte er mit Anna ins Kino gehen. Aber es gab keine Karten mehr!",
        "en": "In the evening he wanted to go to the cinema with Anna. But there were no tickets left!",
        "he": "בערב הוא רצה ללכת לקולנוע עם אנה. אבל לא נשארו כרטיסים!"
      },
      {
        "t": "Also sind sie nach Hause gegangen, und Lukas hat eine Pizza bestellt.",
        "en": "So they went home, and Lukas ordered a pizza.",
        "he": "אז הם הלכו הביתה, ולוקאס הזמין פיצה."
      },
      {
        "t": "Die Pizza war kalt. Aber Anna war da, und das war schön.",
        "en": "The pizza was cold. But Anna was there, and that was nice.",
        "he": "הפיצה הייתה קרה. אבל אנה הייתה שם, וזה היה נחמד."
      }
    ],
    "gloss": {
      "guter": {
        "en": "good",
        "he": "טוב"
      }
    },
    "questions": [
      {
        "q": {
          "en": "Why was Lukas tired?",
          "he": "למה לוקאס היה עייף?"
        },
        "options": [
          {
            "en": "He worked late",
            "he": "הוא עבד עד מאוחר"
          },
          {
            "en": "He was ill",
            "he": "הוא היה חולה"
          },
          {
            "en": "He couldn’t sleep all night",
            "he": "הוא לא הצליח לישון כל הלילה"
          }
        ],
        "answer": 2,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "What went wrong in the evening?",
          "he": "מה השתבש בערב?"
        },
        "options": [
          {
            "en": "There were no cinema tickets left",
            "he": "לא נשארו כרטיסים לקולנוע"
          },
          {
            "en": "Anna didn’t come",
            "he": "אנה לא באה"
          },
          {
            "en": "The cinema was closed",
            "he": "הקולנוע היה סגור"
          }
        ],
        "answer": 0,
        "lines": [
          4
        ]
      },
      {
        "q": {
          "en": "What was the pizza like?",
          "he": "איך הייתה הפיצה?"
        },
        "options": [
          {
            "en": "Very good",
            "he": "טובה מאוד"
          },
          {
            "en": "Cold",
            "he": "קרה"
          },
          {
            "en": "Too expensive",
            "he": "יקרה מדי"
          }
        ],
        "answer": 1,
        "lines": [
          6
        ]
      }
    ]
  },
  {
    "id": "deL029",
    "after": "de38",
    "level": 5,
    "kind": "notice",
    "title": {
      "en": "An announcement in a clothes shop",
      "he": "הודעה בחנות בגדים"
    },
    "lines": [
      {
        "t": "Guten Tag, und willkommen bei Mode Becker!",
        "en": "Hello, and welcome to Mode Becker!",
        "he": "שלום, וברוכים הבאים למודה בקר!"
      },
      {
        "t": "Der Winter kommt! Heute haben wir warme Jacken und warme Pullover.",
        "en": "Winter is coming! Today we have warm jackets and warm jumpers.",
        "he": "החורף מגיע! היום יש לנו מעילים חמים וסוודרים חמים."
      },
      {
        "t": "Eine warme Jacke kostet heute nur neunundsiebzig Euro.",
        "en": "A warm jacket costs only seventy-nine euros today.",
        "he": "מעיל חם עולה היום רק שבעים ותשעה יורו."
      },
      {
        "t": "Die schwarzen Jacken gibt es in Größe S, M und L.",
        "en": "The black jackets come in sizes S, M and L.",
        "he": "המעילים השחורים יש במידות S, M ו־L."
      },
      {
        "t": "Sie brauchen neue Schuhe? Die gibt es hier rechts.",
        "en": "You need new shoes? They’re here on the right.",
        "he": "צריכים נעליים חדשות? הן כאן מימין."
      },
      {
        "t": "Möchten Sie etwas anprobieren? Kein Problem!",
        "en": "Would you like to try something on? No problem!",
        "he": "רוצים למדוד משהו? אין בעיה!"
      },
      {
        "t": "Haben Sie eine Frage? Wir helfen Ihnen gern. Vielen Dank!",
        "en": "Do you have a question? We’re happy to help. Thank you!",
        "he": "יש לכם שאלה? נשמח לעזור. תודה רבה!"
      }
    ],
    "gloss": {
      "willkommen": {
        "en": "welcome",
        "he": "ברוכים הבאים"
      }
    },
    "questions": [
      {
        "q": {
          "en": "What does the shop have today?",
          "he": "מה יש היום בחנות?"
        },
        "options": [
          {
            "en": "Summer dresses",
            "he": "שמלות קיץ"
          },
          {
            "en": "Only shoes",
            "he": "רק נעליים"
          },
          {
            "en": "Warm jackets and jumpers",
            "he": "מעילים וסוודרים חמים"
          }
        ],
        "answer": 2,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "How much is a warm jacket today?",
          "he": "כמה עולה היום מעיל חם?"
        },
        "options": [
          {
            "en": "€79",
            "he": "79 יורו"
          },
          {
            "en": "€97",
            "he": "97 יורו"
          },
          {
            "en": "€49",
            "he": "49 יורו"
          }
        ],
        "answer": 0,
        "lines": [
          2
        ]
      },
      {
        "q": {
          "en": "Which sizes do the black jackets come in?",
          "he": "באילו מידות יש את המעילים השחורים?"
        },
        "options": [
          {
            "en": "Only M",
            "he": "רק M"
          },
          {
            "en": "S, M and L",
            "he": "S, M ו־L"
          },
          {
            "en": "XL",
            "he": "רק XL"
          }
        ],
        "answer": 1,
        "lines": [
          3
        ]
      }
    ]
  },
  {
    "id": "deL030",
    "after": "de40",
    "level": 5,
    "kind": "dialogue",
    "title": {
      "en": "Go on, tell me!",
      "he": "נו, ספרי!"
    },
    "lines": [
      {
        "who": "Anna",
        "t": "Und? Wie war’s gestern mit Jonas? Erzähl mal!",
        "en": "So? How was it with Jonas yesterday? Go on, tell me!",
        "he": "נו? איך היה אתמול עם יונס? ספרי!"
      },
      {
        "who": "Lena",
        "t": "Es war ein toller Abend! Zuerst sind wir essen gegangen. Die Pizza war super.",
        "en": "It was a great evening! First we went out to eat. The pizza was great.",
        "he": "זה היה ערב מעולה! קודם יצאנו לאכול. הפיצה הייתה מעולה."
      },
      {
        "who": "Anna",
        "t": "Und dann?",
        "en": "And then?",
        "he": "ואז?"
      },
      {
        "who": "Lena",
        "t": "Danach sind wir noch in eine Bar gegangen. Jonas ist sehr nett, und er hört gern Musik, wie ich.",
        "en": "After that we went on to a bar. Jonas is very nice, and he likes listening to music, like me.",
        "he": "אחר כך הלכנו גם לבר. יונס נחמד מאוד, והוא אוהב לשמוע מוזיקה, כמוני."
      },
      {
        "who": "Anna",
        "t": "Was ist dann passiert?",
        "en": "What happened then?",
        "he": "מה קרה אז?"
      },
      {
        "who": "Lena",
        "t": "Um eins wollten wir nach Hause fahren, aber es gab keine U-Bahn mehr.",
        "en": "At one we wanted to go home, but there were no more underground trains.",
        "he": "באחת רצינו לנסוע הביתה, אבל כבר לא הייתה רכבת תחתית."
      },
      {
        "who": "Lena",
        "t": "Am Ende haben wir ein Taxi genommen.",
        "en": "In the end we took a taxi.",
        "he": "בסוף לקחנו מונית."
      },
      {
        "who": "Anna",
        "t": "Und heute?",
        "en": "And today?",
        "he": "והיום?"
      },
      {
        "who": "Lena",
        "t": "Am Morgen habe ich lange geschlafen. Und heute Abend sehen wir uns!",
        "en": "In the morning I slept late. And this evening we’re seeing each other!",
        "he": "בבוקר ישנתי עד מאוחר. והערב אנחנו נפגשים!"
      },
      {
        "who": "Anna",
        "t": "Wie schön! Ich freue mich für dich.",
        "en": "How lovely! I’m happy for you.",
        "he": "איזה יופי! אני שמחה בשבילך."
      }
    ],
    "gloss": {
      "wie": {
        "en": "like (wie ich: like me)",
        "he": "כמו (wie ich: כמוני)"
      }
    },
    "questions": [
      {
        "q": {
          "en": "What did Lena and Jonas do first?",
          "he": "מה לנה ויונס עשו קודם?"
        },
        "options": [
          {
            "en": "They went to a bar",
            "he": "הלכו לבר"
          },
          {
            "en": "They went out to eat",
            "he": "יצאו לאכול"
          },
          {
            "en": "They went for a walk",
            "he": "יצאו לטיול"
          }
        ],
        "answer": 1,
        "lines": [
          1
        ]
      },
      {
        "q": {
          "en": "Why did they take a taxi?",
          "he": "למה הם לקחו מונית?"
        },
        "options": [
          {
            "en": "There were no more underground trains",
            "he": "כבר לא הייתה רכבת תחתית"
          },
          {
            "en": "It was raining",
            "he": "ירד גשם"
          },
          {
            "en": "Lena was tired",
            "he": "לנה הייתה עייפה"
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
          "en": "When are they meeting again?",
          "he": "מתי הם נפגשים שוב?"
        },
        "options": [
          {
            "en": "Tomorrow",
            "he": "מחר"
          },
          {
            "en": "Next week",
            "he": "בשבוע הבא"
          },
          {
            "en": "This evening",
            "he": "הערב"
          }
        ],
        "answer": 2,
        "lines": [
          8
        ]
      }
    ]
  }
];
