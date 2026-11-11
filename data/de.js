// German course — from zero, for a Hebrew native / fluent English speaker.
// Format: see data/FORMAT.md. Validate with: node tools/validate.mjs de
export default {
  id: 'de',
  name: { en: 'German', he: 'גרמנית' },
  native: 'Deutsch',
  lang: 'de-DE',
  keys: ['ä', 'ö', 'ü', 'ß'],
  script: false,
  keyboard: null,
  blurb: {
    en: 'Many words will feel familiar from English (and Yiddish); the grammar — genders, cases, word order — takes longer than Spanish.',
    he: 'הרבה מילים יישמעו מוכרות מאנגלית (ומיידיש); הדקדוק — מין, יחסות וסדר מילים — דורש יותר זמן מאשר בספרדית.',
  },
  defaultProfile: { listen: 0, read: 0, speak: 0, write: 0 },
  // Items so close in meaning that offering one as a wrong answer for another would be unfair.
  similar: [
    ['de14:keine_ahnung', 'de14:ich_weiss_nicht'],
    ['de14:ach_so', 'de14:alles_klar'],
    ['de14:genau', 'de14:stimmt'],
    ['de10:das_gefaellt_mir', 'de15:ich_finde_das_gut'],
  ],
  // Teaching order (ids never change, so progress is kept): conversation glue (de14) right after
  // can / must (de12), and the past (de15) after likes (it uses der Film and fahren).
  order: ['de01', 'de02', 'de03', 'de04', 'de05', 'de06', 'de07', 'de08', 'de09', 'de12', 'de14', 'de10', 'de15', 'de11', 'de13'],
  // Questions and what really answers them, for the "answer it" step (heard question, spoken answer):
  // item ids, and short answers people really give ({ t, en, he }), built only from words taught by the
  // question's unit. A yes / no in front and "und dir? / danke" after are added by the app.
  replies: {
    'de02:wie_heisst_du': ['de02:ich_heisse_dana', 'de02:ich_bin_dana', { t: 'Dani.', en: 'Dani.', he: 'דני.' }],
    'de02:und_du': ['de02:ich_heisse_dana', 'de02:ich_bin_dana', 'de02:ich_komme_aus_israel', { t: 'Dani.', en: 'Dani.', he: 'דני.' }],
    'de02:woher_kommst_du': ['de02:ich_komme_aus_israel', { t: 'Aus Israel.', en: 'From Israel.', he: 'מישראל.' }],
    'de02:bist_du_aus_deutschland': ['de02:ich_komme_aus_israel', { t: 'Aus Israel.', en: 'From Israel.', he: 'מישראל.' }, { t: 'Ich bin aus Deutschland.', en: "I'm from Germany.", he: 'אני מגרמניה.', alt: ['Ich komme aus Deutschland.', 'Aus Deutschland.'] }],
    'de02:wer_ist_das': ['de02:das_ist_tom', 'de11:das_ist_meine_mutter', 'de14:keine_ahnung', 'de14:ich_weiss_nicht'],
    'de03:wie_gehts': ['de03:mir_gehts_gut', 'de03:sehr_gut_danke', 'de03:gut', 'de03:nicht_so_gut', 'de03:es_geht', 'de03:ich_bin_muede', { t: 'Sehr gut.', en: 'Very well.', he: 'טוב מאוד.' }, { t: 'Alles gut.', en: 'All good.', he: 'הכול טוב.' }, { t: 'Danke, gut.', en: 'Fine, thanks.', he: 'טוב, תודה.', alt: ['Gut, danke.'] }],
    'de03:und_dir': ['de03:mir_gehts_gut', 'de03:sehr_gut_danke', 'de03:gut', 'de03:nicht_so_gut', 'de03:es_geht', 'de03:ich_bin_muede', { t: 'Sehr gut.', en: 'Very well.', he: 'טוב מאוד.' }, { t: 'Alles gut.', en: 'All good.', he: 'הכול טוב.' }],
    'de03:alles_gut': ['de03:gut', 'de03:mir_gehts_gut', 'de03:es_geht', 'de03:nicht_so_gut', 'de03:ich_bin_muede', { t: 'Alles gut.', en: 'All good.', he: 'הכול טוב.' }, 'de14:alles_klar'],
    'de03:bist_du_muede': ['de03:ich_bin_muede', 'de03:ich_bin_nicht_muede', 'de03:mir_gehts_gut', 'de08:jetzt_bin_ich_muede', { t: 'Ja, sehr.', en: 'Yes, very.', he: 'כן, מאוד.' }],
    'de04:moechtest_du_ein_bier': ['de01:nein_danke', { t: 'Ja, bitte.', en: 'Yes, please.', he: 'כן, בבקשה.', alt: ['Ja, gern.', 'Ja, gerne.'] }, { t: 'Ich möchte ein Bier.', en: "I'd like a beer.", he: 'הייתי רוצה בירה.' }, 'de04:ich_moechte_ein_wasser', 'de04:ich_will_ein_bier', 'de01:danke'],
    'de04:was_moechtest_du': ['de04:ich_moechte_ein_wasser', 'de04:einen_kaffee_bitte', 'de04:ich_moechte_eine_pizza', 'de04:ich_will_ein_bier', 'de06:zwei_bier_bitte', 'de13:ich_nehme_einen_tee', 'de12:ich_moechte_etwas_essen', { t: 'Ein Wasser, bitte.', en: 'A water, please.', he: 'מים, בבקשה.' }, { t: 'Ein Bier, bitte.', en: 'A beer, please.', he: 'בירה, בבקשה.' }, { t: 'Eine Pizza, bitte.', en: 'A pizza, please.', he: 'פיצה, בבקשה.' }],
    'de04:willst_du_auch_eine_pizza': ['de04:ich_moechte_eine_pizza', { t: 'Ja, bitte.', en: 'Yes, please.', he: 'כן, בבקשה.' }, 'de01:nein_danke', 'de05:ich_habe_hunger', 'de13:ich_habe_keinen_hunger', 'de01:danke'],
    'de05:hast_du_hunger': ['de05:ich_habe_hunger', 'de13:ich_habe_keinen_hunger', 'de12:ich_moechte_etwas_essen', { t: 'Ja, sehr.', en: 'Yes, very.', he: 'כן, מאוד.' }, { t: 'Nicht so sehr.', en: 'Not so much.', he: 'לא כל כך.' }],
    'de05:hast_du_zeit': ['de05:ich_habe_keine_zeit', 'de08:morgen_habe_ich_zeit', 'de06:ich_habe_um_zehn_zeit', 'de14:eigentlich_habe_ich_keine_zeit', { t: 'Ich habe Zeit.', en: 'I have time.', he: 'יש לי זמן.', alt: ['Ich hab Zeit.'] }],
    'de06:wie_viel_kostet_das': ['de06:das_kostet_fuenf_euro', 'de06:das_macht', { t: 'Fünf Euro.', en: 'Five euros.', he: 'חמישה אירו.' }, { t: 'Zwölf Euro fünfzig.', en: '€12.50.', he: 'שנים־עשר אירו וחמישים.' }],
    'de06:wie_spaet_ist_es': ['de06:es_ist_drei_uhr', 'de06:es_ist_halb_acht', 'de14:ich_weiss_nicht', { t: 'Drei Uhr.', en: "Three o'clock.", he: 'שלוש.' }, { t: 'Halb acht.', en: 'Half past seven.', he: 'שבע וחצי.' }],
    'de07:verstehst_du_das': ['de07:ich_verstehe_nicht', 'de14:alles_klar', { t: 'Ich verstehe das.', en: 'I understand it.', he: 'אני מבין/ה את זה.', alt: ['Ich verstehe.'] }, { t: 'Ich verstehe das nicht.', en: "I don't understand it.", he: 'אני לא מבין/ה את זה.' }, { t: 'Ein bisschen.', en: 'A little.', he: 'קצת.' }],
    'de07:sprichst_du_englisch': [{ t: 'Ich spreche Englisch.', en: 'I speak English.', he: 'אני מדבר/ת אנגלית.' }, { t: 'Ein bisschen.', en: 'A little.', he: 'קצת.' }, { t: 'Ich spreche kein Englisch.', en: "I don't speak English.", he: 'אני לא מדבר/ת אנגלית.' }, 'de01:ja', 'de01:nein'],
    'de07:sprechen_sie_englisch': [{ t: 'Ich spreche Englisch.', en: 'I speak English.', he: 'אני מדבר/ת אנגלית.' }, { t: 'Ein bisschen.', en: 'A little.', he: 'קצת.' }, { t: 'Ich spreche kein Englisch.', en: "I don't speak English.", he: 'אני לא מדבר/ת אנגלית.' }, 'de01:ja', 'de01:nein'],
    'de07:wie_sagt_man_das_auf_deutsch': ['de14:ich_weiss_nicht', 'de14:keine_ahnung'],
    'de07:was_bedeutet_das': ['de14:ich_weiss_nicht', 'de14:keine_ahnung'],
    'de08:arbeitest_du_morgen': ['de12:ich_muss_morgen_arbeiten', 'de08:morgen_habe_ich_zeit', { t: 'Ich arbeite morgen.', en: "I'm working tomorrow.", he: 'אני עובד/ת מחר.', alt: ['Morgen arbeite ich.'] }, { t: 'Ich arbeite morgen nicht.', en: "I'm not working tomorrow.", he: 'אני לא עובד/ת מחר.', alt: ['Morgen arbeite ich nicht.'] }],
    'de08:was_machst_du_heute': ['de08:ich_arbeite_heute', 'de08:heute_arbeite_ich', 'de09:ich_fahre_nach_berlin', 'de09:ich_fahre_jetzt_zur_arbeit', 'de09:ich_gehe_nach_hause', 'de14:keine_ahnung'],
    'de08:was_machen_wir_jetzt': ['de14:keine_ahnung', 'de14:ich_weiss_nicht', 'de12:wir_muessen_nach_hause_gehen', 'de13:wir_nehmen_ein_taxi'],
    'de09:wo_ist_die_toilette': ['de09:links', 'de09:rechts', 'de09:geradeaus', 'de09:geradeaus_und_dann_rechts', 'de14:ich_weiss_nicht', { t: 'Geradeaus und dann links.', en: 'Straight ahead and then left.', he: 'ישר ואז שמאלה.' }],
    'de09:entschuldigung_wo_ist_der_bahnhof': ['de09:geradeaus_und_dann_rechts', 'de09:links', 'de09:rechts', 'de09:geradeaus', 'de14:ich_weiss_nicht', { t: 'Geradeaus und dann links.', en: 'Straight ahead and then left.', he: 'ישר ואז שמאלה.' }],
    'de09:wohin_gehst_du': ['de09:ich_gehe_nach_hause', 'de09:ich_fahre_nach_berlin', 'de09:ich_fahre_jetzt_zur_arbeit', { t: 'Nach Hause.', en: 'Home.', he: 'הביתה.' }, { t: 'Zum Bahnhof.', en: 'To the train station.', he: 'לתחנת הרכבת.' }, { t: 'Zur Arbeit.', en: 'To work.', he: 'לעבודה.' }],
    'de12:kannst_du_morgen_kommen': ['de12:ich_kann_nicht', 'de12:ich_muss_morgen_arbeiten', 'de08:vielleicht_komme_ich_morgen', 'de15:ich_glaube_schon', 'de14:kein_problem', { t: 'Ich kann morgen kommen.', en: 'I can come tomorrow.', he: 'אני יכול/ה לבוא מחר.', alt: ['Morgen kann ich kommen.'] }],
    'de12:kannst_du_mir_helfen': ['de14:kein_problem', 'de12:ich_kann_nicht', 'de13:einen_moment_bitte', 'de14:alles_klar', { t: 'Ich kann dir helfen.', en: 'I can help you.', he: 'אני יכול/ה לעזור לך.' }],
    'de12:musst_du_heute_arbeiten': ['de08:ich_arbeite_heute', 'de08:heute_arbeite_ich', { t: 'Ich muss heute arbeiten.', en: 'I have to work today.', he: 'אני צריך/ה לעבוד היום.', alt: ['Heute muss ich arbeiten.'] }, { t: 'Ich muss heute nicht arbeiten.', en: "I don't have to work today.", he: 'אני לא צריך/ה לעבוד היום.', alt: ['Heute muss ich nicht arbeiten.'] }, { t: 'Heute habe ich Zeit.', en: 'Today I have time.', he: 'היום יש לי זמן.', alt: ['Ich habe heute Zeit.'] }],
    'de12:koennen_sie_bitte_langsamer_sprechen': ['de14:kein_problem', 'de14:alles_klar'],
    'de12:kannst_du_das_noch_einmal_sagen': ['de14:kein_problem', 'de14:alles_klar'],
    'de12:kann_ich_bitte_zahlen': ['de06:das_macht', 'de13:einen_moment_bitte', 'de14:kein_problem'],
    'de14:echt': ['de14:genau', 'de14:stimmt', { t: 'Ja, echt.', en: 'Yes, really.', he: 'כן, באמת.', alt: ['Ja, wirklich.'] }],
    'de14:also_was_machen_wir_heute': ['de14:keine_ahnung', 'de14:ich_weiss_nicht', 'de14:eigentlich_habe_ich_keine_zeit', 'de08:ich_arbeite_heute'],
    'de10:magst_du_bier': ['de10:ich_mag_kaffee', { t: 'Ich mag Bier.', en: 'I like beer.', he: 'אני אוהב/ת בירה.' }, { t: 'Ich mag kein Bier.', en: "I don't like beer.", he: 'אני לא אוהב/ת בירה.' }, { t: 'Ja, sehr.', en: 'Yes, very much.', he: 'כן, מאוד.' }],
    'de10:was_machst_du_gern': ['de10:ich_hoere_gern_musik', 'de10:ich_lerne_gern_deutsch'],
    'de10:gefaellt_dir_berlin': ['de10:das_gefaellt_mir', { t: 'Berlin gefällt mir.', en: 'I like Berlin.', he: 'ברלין מוצאת חן בעיניי.', alt: ['Mir gefällt Berlin.'] }, { t: 'Das gefällt mir nicht.', en: "I don't like it.", he: 'זה לא מוצא חן בעיניי.', alt: ['Berlin gefällt mir nicht.', 'Mir gefällt Berlin nicht.'] }, { t: 'Ja, sehr.', en: 'Yes, very much.', he: 'כן, מאוד.' }],
    'de15:was_hast_du_gemacht': ['de15:ich_habe_gearbeitet', 'de15:film_gesehen', 'de15:ich_war_zu_hause', 'de15:nach_berlin_gefahren'],
    'de15:wie_war_wochenende': ['de15:es_war_super', 'de03:gut', 'de03:nicht_so_gut', { t: 'Es war gut.', en: 'It was good.', he: 'היה טוב.' }, { t: 'Es war nicht so gut.', en: "It wasn't so good.", he: 'היה לא כל כך טוב.' }, { t: 'Super.', en: 'Great.', he: 'מעולה.', alt: ['Toll.'] }],
    'de11:ist_das_dein_bruder': ['de11:das_ist_meine_mutter', { t: 'Das ist mein Bruder.', en: "That's my brother.", he: 'זה אח שלי.' }, { t: 'Das ist mein Vater.', en: "That's my father.", he: 'זה אבא שלי.' }],
    'de11:sind_das_deine_kinder': [{ t: 'Das sind meine Kinder.', en: 'Those are my children.', he: 'אלה הילדים שלי.' }, { t: 'Ich habe keine Kinder.', en: "I don't have any children.", he: 'אין לי ילדים.' }, 'de01:ja', 'de01:nein'],
    'de13:hast_du_einen_freund': [{ t: 'Ich habe einen Freund.', en: 'I have a boyfriend.', he: 'יש לי חבר.' }, { t: 'Ich habe keinen Freund.', en: "I don't have a boyfriend.", he: 'אין לי חבר.' }, { t: 'Ich habe eine Freundin.', en: 'I have a girlfriend.', he: 'יש לי חברה.' }, 'de01:ja', 'de01:nein'],
    'de13:kennst_du_den_film': ['de10:das_ist_mein_lieblingsfilm', { t: 'Ich habe den Film gesehen.', en: "I've seen the film.", he: 'ראיתי את הסרט.', alt: ['Den habe ich gesehen.', 'Ich hab den Film gesehen.'] }, { t: 'Ich habe den Film nicht gesehen.', en: "I haven't seen the film.", he: 'לא ראיתי את הסרט.', alt: ['Den habe ich nicht gesehen.', 'Ich hab den Film nicht gesehen.'] }, { t: 'Der Film ist super.', en: 'The film is great.', he: 'הסרט מעולה.' }, 'de01:ja', 'de01:nein'],
  },
  units: [
    // ───────────────────────────────────────────── 01
    {
      id: 'de01',
      title: { en: 'Hello & essentials', he: 'שלום ומילות יסוד' },
      pattern: {
        en: 'German is spelled the way it sounds — a few rules and you can read anything.\n[[j]] = y ([[ja]]), [[w]] = v, [[v]] = f ([[vielen]] = "FEE-len"), [[ei]] = "eye" ([[nein]]), [[ie]] = long "ee".\n[[ch]] after a, o, u is Hebrew ח ([[Nacht]]); after other sounds it is a soft hiss, like the h in "huge" ([[ich]] = I).\n[[ü]] = say "ee" with rounded lips ([[Tschüss]]). A final [[e]] is always pronounced: [[Danke]] = "DAN-keh".\nAt the end of a word b, d, g sound like p, t, k: [[Tag]] = "tak".',
        he: 'גרמנית נכתבת כמו שהיא נשמעת — כמה כללים ואפשר לקרוא הכול.\n[[j]] = י ([[ja]]), [[w]] = ו (v), [[v]] נשמעת f ([[vielen]] = "פילן"), [[ei]] = "איי" ([[nein]] = "ניין"), [[ie]] = "אי" ארוכה.\n[[ch]] אחרי a, o, u היא ח ([[Nacht]]); אחרי שאר הצלילים זו לחישה רכה, כמו ה־h במילה huge באנגלית ([[ich]] = אני).\n[[ü]] = אומרים "אי" בשפתיים מעוגלות ([[Tschüss]]). [[e]] בסוף מילה תמיד נשמעת: [[Danke]] = "דאנקה".\nבסוף מילה b, d, g נשמעות כמו p, t, k: [[Tag]] = "טאק".',
      },
      items: [
        ['hallo', 'Hallo', 'Hello', 'שלום', { n: { en: 'Works at any time of day, with anyone. Stress the first syllable: "HA-lo".', he: 'מתאים לכל שעה ולכל אדם. הטעם בהברה הראשונה (HA-lo).' } }],
        ['guten_morgen', 'Guten Morgen', 'Good morning', 'בוקר טוב', { n: { en: '[[g]] is always hard, as in "go". Yiddish: גוט מארגן.', he: '[[g]] היא תמיד ג רגילה. ביידיש: גוט מארגן.' } }],
        ['guten_tag', 'Guten Tag', 'Good day (formal hello)', 'יום טוב (ברכת שלום רשמית)', { n: { en: 'Final [[g]] sounds like k: "tak". In the evening say [[Guten Abend]].', he: '[[g]] בסוף מילה נשמעת כמו k: "טאק". בערב אומרים [[Guten Abend]].' } }],
        ['gute_nacht', 'Gute Nacht', 'Good night', 'לילה טוב', { n: { en: '[[ch]] after a = Hebrew ח. It is [[Gute]], not [[Guten]], because [[Nacht]] is feminine — more on that soon.', he: '[[ch]] אחרי a = ח. אומרים [[Gute]] ולא [[Guten]] כי [[Nacht]] ממין נקבה — על זה בקרוב.' } }],
        ['tschuess', 'Tschüss', 'Bye', 'ביי', { alt: ['Tschüs'], n: { en: '[[tsch]] = "ch" as in "chips". The everyday goodbye; the formal one is [[Auf Wiedersehen]].', he: "[[tsch]] = צ' כמו בצ'יפס. ברכת הפרידה היומיומית; הרשמית היא [[Auf Wiedersehen]]." } }],
        ['danke', 'Danke', 'Thank you', 'תודה', { n: { en: 'A cousin of English "thanks". Pronounce the final e: "DAN-keh".', he: 'קרובת משפחה של thanks באנגלית. ה־e בסוף נשמעת: "דאנקה".' } }],
        ['vielen_dank', 'Vielen Dank', 'Thank you very much', 'תודה רבה', { alt: ['Danke schön', 'Dankeschön', 'Danke sehr'], n: { en: '[[v]] = f and [[ie]] = long "ee": "FEE-len dank". Literally "many thanks".', he: '[[v]] נשמעת f ו־[[ie]] = "אי" ארוכה: "פילן דאנק". מילולית: "תודות רבות".' } }],
        ['bitte', 'Bitte', "Please / You're welcome", 'בבקשה', { n: { en: 'Just like Hebrew בבקשה: it is both "please" and the reply to "thank you".', he: 'בדיוק כמו "בבקשה" בעברית: גם כשמבקשים וגם כתשובה ל"תודה".' } }],
        ['ja', 'Ja', 'Yes', 'כן', { n: { en: '[[j]] = y: "yah".', he: '[[j]] = י: "יא".' } }],
        ['nein', 'Nein', 'No', 'לא (תשובה שלילית)', { n: { en: '[[ei]] = "eye": sounds like English "nine".', he: '[[ei]] = "איי": "ניין".' } }],
        ['nein_danke', 'Nein, danke.', 'No, thank you.', 'לא, תודה.'],
        ['entschuldigung', 'Entschuldigung', 'Excuse me / Sorry', 'סליחה', { alt: ['Verzeihung'], n: { en: 'Long but essential. Stress SHUL: "ent-SHUL-di-gung". [[sch]] = "sh". Final [[ng]] is one sound, as in "sing" — no k.', he: 'ארוכה אבל חיונית. הטעם על "שול": "אנט-שול-די-גונג". [[sch]] = ש. [[ng]] בסוף = צליל אחד כמו ב־sing, בלי k.' } }],
      ],
    },

    // ───────────────────────────────────────────── 02
    {
      id: 'de02',
      title: { en: 'Who am I?', he: 'מי אני?' },
      pattern: {
        en: '[[sein]] = to be: [[ich bin]] = I am, [[du bist]] = you are, [[er ist]] / [[sie ist]] = he / she is.\nRegular verbs show who is acting by their ending: [[ich komme]], [[du kommst]].\nTo ask, put the verb before the subject — there is no "do": [[Bist du…?]], [[Kommst du…?]] A question word goes in front: [[Woher kommst du?]]\n[[du]] is for friends, family and people your age; the formal "you" comes later.',
        he: '[[sein]] = להיות. בעברית אומרים "אני דני", בגרמנית חייבים פועל: [[ich bin]] = אני, [[du bist]] = אתה/את, [[er ist]] / [[sie ist]] = הוא / היא.\nבפעלים רגילים הסיומת מגלה מי עושה: [[ich komme]], [[du kommst]].\nבשאלה הפועל בא לפני הנושא: [[Bist du…?]], [[Kommst du…?]] מילת שאלה באה בהתחלה: [[Woher kommst du?]]\n[[du]] = פנייה לחברים, למשפחה ולבני גילך; הפנייה הרשמית תגיע בהמשך.',
      },
      items: [
        ['ich_bin_dana', 'Ich bin Dani.', "I'm Dani.", 'אני דני.', { c: 'bin', n: { en: '[[ich]]: soft [[ch]] — a hissed "h" as in "huge". Not "ik", not "ish".', he: '[[ich]]: ה־[[ch]] רכה — לחישה כמו h במילה huge. לא "איק" ולא "איש".' } }],
        ['wie_heisst_du', 'Wie heißt du?', "What's your name? (informal)", 'איך קוראים לך?', { alt: ['Wie ist dein Name?'], c: 'heißt', n: { en: 'Literally "How are you called?" [[ß]] = ss. [[wie]] = "vee".', he: 'מילולית: "איך אתה נקרא?". [[ß]] = ss. [[wie]] = "וי".' } }],
        ['ich_heisse_dana', 'Ich heiße Dani.', 'My name is Dani.', 'קוראים לי דני.', { c: 'heiße', alt: ['Mein Name ist Dani.'] }],
        ['und_du', 'Und du?', 'And you? (informal)', 'ואתה?', { n: { en: '[[und]] = and. Final [[d]] sounds like t: "unt".', he: '[[und]] = ו־. [[d]] בסוף מילה נשמעת כמו t: "אונט".' } }],
        ['freut_mich', 'Freut mich!', 'Nice to meet you!', 'נעים מאוד!', { alt: ['Freut mich sehr!', 'Schön, dich kennenzulernen!'], n: { en: 'Literally "(it) pleases me". [[eu]] = "oy": "froyt".', he: 'מילולית: "משמח אותי". [[eu]] = "אוי": "פרויט".' } }],
        ['woher_kommst_du', 'Woher kommst du?', 'Where are you from? (informal)', 'מאיפה אתה?', { c: 'kommst', alt: ['Woher bist du?', 'Wo kommst du her?'], n: { en: '[[woher]] = where from; [[wo]] = where. [[w]] = v: "vo-HEYR".', he: '[[woher]] = מאיפה; [[wo]] = איפה. [[w]] = v.' } }],
        ['ich_komme_aus_israel', 'Ich komme aus Israel.', "I'm from Israel. (I come from…)", 'אני מישראל. (אני בא/ה מ…)', { c: 'komme', alt: ['Ich bin aus Israel.'], n: { en: '[[aus]] = from, out of. [[Israel]] has three syllables: "IS-ra-el".', he: '[[aus]] = מ־, מתוך. [[Israel]] בשלוש הברות: "איס-רא-אל".' } }],
        ['bist_du_aus_deutschland', 'Bist du aus Deutschland?', 'Are you from Germany? (informal)', 'אתה מגרמניה?', { c: 'Bist', alt: ['Kommst du aus Deutschland?'], n: { en: '[[eu]] = "oy" and final [[d]] = t: "DOYCH-lant".', he: '[[eu]] = "אוי" ו־[[d]] בסוף = t: "דויטש-לאנט".' } }],
        ['wer_ist_das', 'Wer ist das?', 'Who is that?', 'מי זה?', { c: 'Wer', n: { en: 'False friend: [[wer]] = who, not "where". Where = [[wo]].', he: 'זהירות: [[wer]] = מי, לא where. איפה = [[wo]].' } }],
        ['das_ist_tom', 'Das ist Tom.', 'This is Tom.', 'זה תום.', { c: 'ist' }],
        ['er_ist_aus_berlin', 'Er ist aus Berlin.', "He's from Berlin.", 'הוא מברלין.', { c: 'ist', alt: ['Er kommt aus Berlin.'], n: { en: '[[Berlin]] is stressed at the end: "ber-LEEN".', he: 'ב־[[Berlin]] הטעם בסוף: "בר-לין".' } }],
        ['sie_ist_auch_aus_israel', 'Sie ist auch aus Israel.', "She's from Israel too.", 'גם היא מישראל.', { c: 'auch', alt: ['Sie kommt auch aus Israel.'], n: { en: '[[auch]] = also, too: "owch" with Hebrew ח. [[sie]] = "zee".', he: '[[auch]] = גם: "אאוח". [[sie]] נשמעת "זי".' } }],
      ],
    },

    // ───────────────────────────────────────────── 03
    {
      id: 'de03',
      title: { en: 'How are you?', he: 'מה נשמע?' },
      pattern: {
        en: "[[Wie geht's?]] is short for [[Wie geht es dir?]] — literally \"How goes it for you?\"\nAnswer with [[mir]] (to me), ask back with [[dir]] (to you): [[Mir geht's gut. Und dir?]]\nFeelings use [[sein]]: [[Ich bin müde]].\nFor \"not\", put [[nicht]] after the verb: [[Ich bin nicht müde]].",
        he: "[[Wie geht's?]] הוא קיצור של [[Wie geht es dir?]] — מילולית \"איך הולך לך?\"\nעונים עם [[mir]] (לי) ושואלים בחזרה עם [[dir]] (לך): [[Mir geht's gut. Und dir?]]\nתחושות אומרים עם [[sein]]: [[Ich bin müde]].\nלשלילה שמים [[nicht]] אחרי הפועל: [[Ich bin nicht müde]].",
      },
      items: [
        ['wie_gehts', "Wie geht's?", "How are you? / How's it going? (informal)", 'מה נשמע?', { c: 'Wie', alt: ['Wie geht es?', 'Wie gehts?', 'Wie geht es dir?', "Wie geht's dir?"], n: { en: 'Friendly and informal. To a stranger: [[Wie geht es Ihnen?]]', he: 'ידידותי ולא רשמי. לאדם זר: [[Wie geht es Ihnen?]]' } }],
        ['gut', 'gut', 'good / well', 'טוב', { n: { en: 'Long u: "goot". The same word as Yiddish גוט.', he: 'u ארוכה: "גוט". אותה מילה כמו ביידיש.' } }],
        ['mir_gehts_gut', "Mir geht's gut.", "I'm doing well.", 'שלומי טוב.', { c: 'Mir', alt: ['Mir geht es gut.', 'Mir gehts gut.', 'Es geht mir gut.'], n: { en: 'Not [[Ich bin gut]] — that means "I am good (at something)".', he: 'לא [[Ich bin gut]] — זה אומר "אני טוב (במשהו)".' } }],
        ['und_dir', 'Und dir?', 'And you? (asking back "how are you?", informal)', 'ואתה? (שואלים בחזרה "מה שלומך?")', { c: 'dir', n: { en: '[[dir]], not [[du]], because the full question is [[Wie geht es dir?]]', he: '[[dir]] ולא [[du]], כי השאלה המלאה היא [[Wie geht es dir?]] — כמו "ולך?".' } }],
        ['sehr_gut_danke', 'Sehr gut, danke.', 'Very well, thanks.', 'טוב מאוד, תודה.', { c: 'Sehr', alt: ['Danke, sehr gut.'], n: { en: '[[s]] before a vowel = z: "zeyr".', he: '[[s]] לפני תנועה נשמעת כמו ז.' } }],
        ['nicht_so_gut', 'Nicht so gut.', 'Not so good.', 'לא כל כך טוב.', { c: 'Nicht', n: { en: '[[nicht]] = not, with the soft [[ch]] of [[ich]]. [[so]] = "zo".', he: '[[nicht]] = לא, עם ה־[[ch]] הרכה של [[ich]]. [[so]] נשמעת "זו".' } }],
        ['es_geht', 'Es geht.', "So-so. / It's okay.", 'ככה ככה.', { alt: ['Geht so.'], n: { en: 'Literally "it goes". A shrug in two words.', he: 'מילולית: "זה הולך". משיכת כתפיים בשתי מילים.' } }],
        ['alles_gut', 'Alles gut?', 'Everything OK?', 'הכול בסדר?', { alt: ['Alles okay?', 'Alles in Ordnung?'], n: { en: 'Very common, as a question and as an answer: [[Alles gut!]] = all good.', he: 'נפוץ מאוד, גם כשאלה וגם כתשובה: [[Alles gut!]] = הכול טוב.' } }],
        ['muede', 'müde', 'tired', 'עייף', { n: { en: '[[ü]]: say "ee" and round your lips. Final e is pronounced.', he: '[[ü]]: אומרים "אי" ומעגלים את השפתיים. ה־e בסוף נשמעת.' } }],
        ['ich_bin_muede', 'Ich bin müde.', "I'm tired.", 'אני עייף/ה.', { c: 'bin' }],
        ['bist_du_muede', 'Bist du müde?', 'Are you tired? (informal)', 'אתה עייף?', { c: 'Bist' }],
        ['ich_bin_nicht_muede', 'Ich bin nicht müde.', "I'm not tired.", 'אני לא עייף/ה.', { c: 'nicht' }],
      ],
    },

    // ───────────────────────────────────────────── 04
    {
      id: 'de04',
      title: { en: "I'd like…", he: 'הייתי רוצה…' },
      pattern: {
        en: 'Every noun has a gender — learn it with its article: [[der]] (masculine), [[die]] (feminine), [[das]] (neuter). Nouns are written with a capital letter.\n"a" = [[ein]] for der/das words, [[eine]] for die words: [[ein Wasser]], [[eine Pizza]].\n[[ich möchte]] = I\'d like (polite), [[du möchtest]], [[er möchte]]. [[ich will]] = I want (direct), [[du willst]].\nCareful: [[will]] means "want", not English "will".',
        he: 'לכל שם עצם יש מין, ולומדים אותו יחד עם התווית: [[der]] (זכר), [[die]] (נקבה), [[das]] (סתמי). המין לא תמיד כמו בעברית. שמות עצם נכתבים באות גדולה.\n"a" באנגלית = [[ein]] למילות der/das, [[eine]] למילות die: [[ein Wasser]], [[eine Pizza]].\n[[ich möchte]] = הייתי רוצה (מנומס), [[du möchtest]], [[er möchte]]. [[ich will]] = אני רוצה (ישיר), [[du willst]].\nזהירות: [[will]] = רוצה, לא will באנגלית.',
      },
      items: [
        ['der_kaffee', 'der Kaffee', 'the coffee', 'הקפה', { n: { en: 'Masculine. Germans stress the first syllable: "KA-feh".', he: 'זכר. בגרמניה הטעם בהברה הראשונה (KA-fe), לא בסוף כמו בעברית.' } }],
        ['das_wasser', 'das Wasser', 'the water', 'המים', { n: { en: 'Neuter. [[w]] = v: "VA-ser". Yiddish וואסער.', he: 'סתמי. [[w]] = v: "ואסר". ביידיש: וואסער.' } }],
        ['ich_moechte_ein_wasser', 'Ich möchte ein Wasser.', "I'd like a water.", 'הייתי רוצה מים.', { c: 'möchte', alt: ['Ich hätte gern ein Wasser.', 'Ich möchte Wasser.'], n: { en: '[[ö]]: say "e" with rounded lips. [[möchte]] has the soft [[ch]].', he: '[[ö]]: אומרים e (כמו ב"אבן") בשפתיים מעוגלות. ב־[[möchte]] ה־[[ch]] רכה.' } }],
        ['einen_kaffee_bitte', 'Einen Kaffee, bitte.', 'A coffee, please.', 'קפה אחד, בבקשה.', { c: 'Einen', n: { en: 'With der-words, [[ein]] becomes [[einen]] for the thing you order or have. More on this later.', he: 'במילות der, [[ein]] הופך ל־[[einen]] כשזה הדבר שמזמינים או שיש לך. עוד על זה בהמשך.' } }],
        ['moechtest_du_ein_bier', 'Möchtest du ein Bier?', 'Would you like a beer? (informal)', 'היית רוצה בירה?', { c: 'Möchtest', n: { en: '[[das Bier]] — neuter. [[ie]] = long "ee": it sounds just like English "beer".', he: '[[das Bier]] — סתמי. [[ie]] = "אי" ארוכה: "ביר".' } }],
        ['er_moechte_auch_ein_bier', 'Er möchte auch ein Bier.', "He'd like a beer too.", 'גם הוא היה רוצה בירה.', { c: 'möchte', n: { en: 'Same form for [[ich]] and [[er]]: [[ich möchte]], [[er möchte]] (most verbs add -t for [[er]]).', he: 'אותה צורה ל־[[ich]] ול־[[er]]: [[ich möchte]], [[er möchte]] (ברוב הפעלים [[er]] מקבל -t).' } }],
        ['ich_moechte_eine_pizza', 'Ich möchte eine Pizza.', "I'd like a pizza.", 'הייתי רוצה פיצה.', { alt: ['Ich hätte gern eine Pizza.'], c: 'eine', n: { en: '[[die Pizza]] — feminine, so [[eine]]. [[zz]] = ts, exactly as in Hebrew פיצה.', he: '[[die Pizza]] — נקבה, ולכן [[eine]]. [[zz]] = צ, בדיוק כמו "פיצה".' } }],
        ['was_moechtest_du', 'Was möchtest du?', 'What would you like? (informal)', 'מה היית רוצה?', { c: 'möchtest', n: { en: '[[was]] = what (not English "was"). [[w]] = v: "vas". Yiddish וואס.', he: '[[was]] = מה (לא was באנגלית). נשמעת "ואס", כמו ביידיש.' } }],
        ['die_rechnung', 'die Rechnung', 'the bill (in a restaurant)', 'החשבון (במסעדה)', { n: { en: 'Feminine, like every noun ending in [[-ung]]. Soft [[ch]].', he: 'נקבה, כמו כל שם עצם בסיומת [[-ung]]. ה־[[ch]] רכה.' } }],
        ['die_rechnung_bitte', 'Die Rechnung, bitte.', 'The bill, please.', 'את החשבון, בבקשה.', { c: 'Die' }],
        ['ich_will_ein_bier', 'Ich will ein Bier.', 'I want a beer.', 'אני רוצה בירה.', { c: 'will', n: { en: '[[will]] = want, not English "will". Quite direct — to order politely use [[möchte]].', he: '[[will]] = רוצה, לא will באנגלית. די ישיר — כדי להזמין בנימוס אומרים [[möchte]].' } }],
        ['willst_du_auch_eine_pizza', 'Willst du auch eine Pizza?', 'Do you want a pizza too? (informal)', 'גם אתה רוצה פיצה?', { c: 'Willst' }],
      ],
    },

    // ───────────────────────────────────────────── 05
    {
      id: 'de05',
      title: { en: 'I have, I don\'t have', he: 'יש לי, אין לי' },
      pattern: {
        en: '[[haben]] = to have: [[ich habe]], [[du hast]], [[er hat]] / [[sie hat]], [[wir haben]].\nGerman "has" hunger and thirst: [[Ich habe Hunger]] = I\'m hungry.\n"No / not any" before a noun is [[kein]] (das words) or [[keine]] (die words): [[kein Geld]], [[keine Zeit]].\nder words take [[keinen]] after [[haben]]: [[keinen Hunger]], [[keinen Durst]] — more on that later.',
        he: '[[haben]] = "יש ל…": [[ich habe]] = יש לי, [[du hast]] = יש לך, [[er hat]] / [[sie hat]] = יש לו / לה, [[wir haben]] = יש לנו.\nבגרמנית "יש" רעב וצמא: [[Ich habe Hunger]] = אני רעב (מילולית: יש לי רעב).\n"אין" לפני שם עצם = [[kein]] (מילות das) או [[keine]] (מילות die): [[kein Geld]] = אין כסף, [[keine Zeit]] = אין זמן.\nבמילות der אומרים [[keinen]] אחרי [[haben]]: [[keinen Hunger]], [[keinen Durst]] — על זה בהמשך.',
      },
      items: [
        ['ich_habe_hunger', 'Ich habe Hunger.', "I'm hungry.", 'אני רעב/ה.', { c: 'habe', alt: ['Ich hab Hunger.', 'Ich bin hungrig.'], n: { en: 'Literally "I have hunger". In speech often shortened: [[Ich hab Hunger]].', he: 'מילולית: "יש לי רעב". בדיבור מקצרים: [[Ich hab Hunger]].' } }],
        ['hast_du_hunger', 'Hast du Hunger?', 'Are you hungry? (informal)', 'אתה רעב?', { c: 'Hast', alt: ['Bist du hungrig?'] }],
        ['er_hat_hunger', 'Er hat Hunger.', "He's hungry.", 'הוא רעב.', { c: 'hat', alt: ['Er ist hungrig.'] }],
        ['ich_habe_durst', 'Ich habe Durst.', "I'm thirsty.", 'אני צמא/ה.', { c: 'Durst', alt: ['Ich hab Durst.', 'Ich bin durstig.'], n: { en: '[[der Durst]] — a cousin of English "thirst".', he: '[[der Durst]] — קרובה של thirst באנגלית.' } }],
        ['die_zeit', 'die Zeit', 'the time', 'הזמן', { n: { en: '[[z]] = ts (Hebrew צ) and [[ei]] = "eye": "tsait". Yiddish צייט.', he: '[[z]] = צ ו־[[ei]] = "איי": "צייט", כמו ביידיש.' } }],
        ['hast_du_zeit', 'Hast du Zeit?', 'Do you have time? (informal)', 'יש לך זמן?', { c: 'Hast' }],
        ['ich_habe_keine_zeit', 'Ich habe keine Zeit.', "I don't have time.", 'אין לי זמן.', { alt: ['Ich hab keine Zeit.'], c: 'keine', n: { en: '[[kein]] = "not a / no". Think k + [[ein]]. [[die Zeit]] → [[keine]].', he: '[[kein]] = "אין / אף". תחשבו: [[k + ein]]. [[die Zeit]], ולכן [[keine]].' } }],
        ['sie_hat_keine_zeit', 'Sie hat keine Zeit.', "She doesn't have time.", 'אין לה זמן.', { c: 'hat' }],
        ['wir_haben_zeit', 'Wir haben Zeit.', 'We have time.', 'יש לנו זמן.', { c: 'haben', n: { en: '[[wir]] = we: "veer". The wir-form is almost always the dictionary form.', he: '[[wir]] = אנחנו: "ויר". צורת wir כמעט תמיד זהה לצורת המילון.' } }],
        ['das_geld', 'das Geld', 'the money', 'הכסף', { n: { en: 'Final [[d]] = t: "gelt". Yiddish געלט — as in Hanukkah gelt.', he: '[[d]] בסוף = t: "גלט". ביידיש געלט — כמו "חנוכה געלט".' } }],
        ['ich_habe_kein_geld', 'Ich habe kein Geld.', "I don't have any money.", 'אין לי כסף.', { alt: ['Ich hab kein Geld.'], c: 'kein' }],
        ['ich_habe_eine_frage', 'Ich habe eine Frage.', 'I have a question.', 'יש לי שאלה.', { alt: ['Ich hab eine Frage.'], c: 'habe', n: { en: '[[die Frage]] — feminine, so [[eine]]. Long a: "FRAA-geh".', he: '[[die Frage]] — נקבה, ולכן [[eine]]. a ארוכה: "פראגה".' } }],
      ],
    },

    // ───────────────────────────────────────────── 06
    {
      id: 'de06',
      title: { en: 'Numbers, prices, time', he: 'מספרים, מחירים, שעה' },
      pattern: {
        en: 'Learn 1–12 as a chant: [[eins, zwei, drei…]] The tens: [[zwanzig, dreißig, vierzig, fünfzig]], all in [[-zig]] except [[dreißig]].\nFrom 21 the ones come first, "one-and-twenty": [[einundzwanzig]], [[fünfundzwanzig]].\nPrices: [[Das kostet fünf Euro]]. [[Euro]] takes no -s after a number, and the cents follow it: [[zwölf Euro fünfzig]] = €12.50.\nTime: [[Es ist drei Uhr]] = it\'s three o\'clock, [[um drei]] = at three.\nTrap: [[halb acht]] is halfway to eight = 7:30.',
        he: 'את 1–12 כדאי ללמוד כמו דקלום: [[eins, zwei, drei…]] העשרות: [[zwanzig, dreißig, vierzig, fünfzig]], כולן בסיומת [[-zig]] חוץ מ־[[dreißig]].\nמ־21 היחידות באות קודם, "אחד ועשרים": [[einundzwanzig]], [[fünfundzwanzig]].\nמחירים: [[Das kostet fünf Euro]]. [[Euro]] לא מקבל צורת רבים אחרי מספר, והסנטים באים אחריו: [[zwölf Euro fünfzig]] = 12.50 אירו.\nשעה: [[Es ist drei Uhr]] = השעה שלוש, [[um drei]] = בשלוש.\nמלכודת: [[halb acht]] = חצי הדרך לשמונה, כלומר 7:30.',
      },
      items: [
        ['eins_zwei_drei', 'eins, zwei, drei', 'one, two, three', 'אחת, שתיים, שלוש', { k: 'w', c: 'zwei', n: { en: '[[z]] = ts, [[w]] = v, [[ei]] = "eye": "ains, tsvai, drai".', he: '[[z]] = צ, [[w]] = v, [[ei]] = "איי": "איינס, צוויי, דריי".' } }],
        ['vier_fuenf_sechs', 'vier, fünf, sechs', 'four, five, six', 'ארבע, חמש, שש', { k: 'w', c: 'fünf', n: { en: '[[v]] = f: "feer". [[chs]] = ks: [[sechs]] = "zeks".', he: '[[v]] = f: "פיר". [[chs]] = ks: [[sechs]] = "זקס".' } }],
        ['sieben_acht_neun', 'sieben, acht, neun', 'seven, eight, nine', 'שבע, שמונה, תשע', { k: 'w', c: 'acht', n: { en: '[[sieben]] = "ZEE-ben". [[acht]] has Hebrew ח. [[eu]] = "oy": "noyn".', he: '[[sieben]] = "זיבן". ב־[[acht]] יש ח. [[eu]] = "אוי": "נוין".' } }],
        ['zehn_elf_zwoelf', 'zehn, elf, zwölf', 'ten, eleven, twelve', 'עשר, אחת־עשרה, שתים־עשרה', { k: 'w', c: 'zwölf', n: { en: '[[h]] after a vowel is silent and makes it long: [[zehn]] = "tseyn".', he: '[[h]] אחרי תנועה לא נשמעת, רק מאריכה אותה: ב־[[zehn]] אין צליל h.' } }],
        ['zwanzig_fuenfzig', 'zwanzig, dreißig, vierzig, fünfzig', 'twenty, thirty, forty, fifty', 'עשרים, שלושים, ארבעים, חמישים', { k: 'w', c: 'dreißig', n: { en: '[[-zig]] = -ty, ending in the soft [[ch]] of [[ich]]: "TSVAN-tsich". Only [[dreißig]] is spelled with [[ß]].', he: '[[-zig]] = הסיומת של העשרות, עם ה־[[ch]] הרכה של [[ich]]: "צוואנציך". רק [[dreißig]] נכתבת עם [[ß]].' } }],
        ['wie_viel_kostet_das', 'Wie viel kostet das?', 'How much does that cost?', 'כמה זה עולה?', { c: 'kostet', alt: ['Was kostet das?', 'Wieviel kostet das?'], n: { en: '[[wie viel]] = how much: "vee feel".', he: '[[wie viel]] = כמה: "וי פיל".' } }],
        ['das_kostet_fuenf_euro', 'Das kostet fünf Euro.', 'That costs five euros.', 'זה עולה חמישה אירו.', { c: 'fünf', n: { en: '[[Euro]] = "OY-ro".', he: '[[Euro]] נשמע "אוירו".' } }],
        ['das_macht', 'Das macht zwölf Euro fünfzig.', "That's €12.50. (the total, at the till)", 'זה שנים־עשר אירו וחמישים. (הסכום לתשלום)', { c: 'macht', alt: ['Das sind zwölf Euro fünfzig.', 'Das kostet zwölf Euro fünfzig.'], n: { en: '[[Das macht…]] = "that comes to…", what the cashier says. The cents come after [[Euro]].', he: '[[Das macht…]] = "זה יוצא…", כך אומרים בקופה. הסנטים באים אחרי [[Euro]].' } }],
        ['zwei_bier_bitte', 'Zwei Bier, bitte.', 'Two beers, please.', 'שתי בירות, בבקשה.', { c: 'Zwei', alt: ['Zwei Biere, bitte.'], n: { en: 'When ordering, drinks stay singular: [[zwei Bier]], [[drei Kaffee]].', he: 'כשמזמינים, המשקה נשאר ביחיד: [[zwei Bier]], [[drei Kaffee]].' } }],
        ['wie_spaet_ist_es', 'Wie spät ist es?', 'What time is it?', 'מה השעה?', { c: 'spät', alt: ['Wieviel Uhr ist es?', 'Wie viel Uhr ist es?'], n: { en: 'Literally "How late is it?" [[sp]] at the start of a word = "shp": "shpeyt".', he: 'מילולית: "כמה מאוחר?". [[sp]] בתחילת מילה = "שפ".' } }],
        ['es_ist_drei_uhr', 'Es ist drei Uhr.', "It's three o'clock.", 'השעה שלוש.', { c: 'Uhr', alt: ['Es ist drei.'], n: { en: '[[die Uhr]] = the clock / watch, and also "o\'clock". Long u: "oor".', he: '[[die Uhr]] = שעון, וגם "השעה…". u ארוכה (oor).' } }],
        ['es_ist_halb_acht', 'Es ist halb acht.', "It's half past seven.", 'השעה שבע וחצי.', { c: 'halb', alt: ['Es ist sieben Uhr dreißig.'], n: { en: '[[halb acht]] = halfway to eight = 7:30. Not 8:30!', he: '[[halb acht]] = חצי הדרך לשמונה = 7:30. לא 8:30!' } }],
        ['um_acht_uhr', 'um acht Uhr', "at eight o'clock", 'בשעה שמונה', { k: 'w', c: 'um', alt: ['um acht'], n: { en: '[[um]] + clock time = at.', he: '[[um]] + שעה = ב־.' } }],
        ['ich_habe_um_zehn_zeit', 'Ich habe um zehn Zeit.', 'I have time at ten.', 'יש לי זמן בעשר.', { c: 'um', alt: ['Um zehn Uhr habe ich Zeit.', 'Ich habe um zehn Uhr Zeit.', 'Um zehn habe ich Zeit.'] }],
      ],
    },

    // ───────────────────────────────────────────── 07
    {
      id: 'de07',
      title: { en: 'Understanding each other', he: 'להבין זה את זה' },
      pattern: {
        en: 'Regular verbs: drop [[-en]] and add [[-e]] (ich), [[-st]] (du), [[-t]] (er/sie): [[ich lerne]], [[du lernst]], [[er lernt]].\nThere is no "-ing" form: [[Ich lerne]] = I learn / I am learning.\nFormal "you" is [[Sie]] (capital S) with the [[-en]] form: [[Sprechen Sie Englisch?]] Use it with adult strangers.\n[[sprechen]] changes its vowel: [[du sprichst]], [[er spricht]].',
        he: 'פעלים רגילים: מורידים [[-en]] ומוסיפים [[-e]] ([[ich]]), [[-st]] ([[du]]), [[-t]] ([[er/sie]]): [[ich lerne]], [[du lernst]], [[er lernt]].\nיש רק הווה אחד: [[Ich lerne]] = אני לומד (גם I learn וגם I am learning).\nפנייה רשמית = [[Sie]] (ב־S גדולה) עם צורת [[-en]]: [[Sprechen Sie Englisch?]] כך פונים למבוגרים שלא מכירים. בתרגילים זה מסומן "(רשמי)".\nב־[[sprechen]] התנועה משתנה: [[du sprichst]], [[er spricht]].',
      },
      items: [
        ['ich_verstehe_nicht', 'Ich verstehe nicht.', "I don't understand.", 'אני לא מבין/ה.', { c: 'verstehe', n: { en: '[[v]] = f, and [[st]] after the prefix [[ver-]] = "sht": "fer-SHTEY-eh". Yiddish פארשטיין.', he: '[[v]] = f, ו־[[st]] אחרי התחילית [[ver-]] = "שט". ביידיש: פארשטיין.' } }],
        ['verstehst_du_das', 'Verstehst du das?', 'Do you understand that? (informal)', 'אתה מבין את זה?', { c: 'Verstehst' }],
        ['deutsch', 'Deutsch', 'German (the language)', 'גרמנית', { n: { en: '[[eu]] = "oy", [[tsch]] = "ch": "doych". Yiddish דייטש.', he: '[[eu]] = "אוי", [[tsch]] = צ\': "דויטש". ביידיש: דייטש.' } }],
        ['ich_lerne_deutsch', 'Ich lerne Deutsch.', "I'm learning German.", 'אני לומד/ת גרמנית.', { c: 'lerne' }],
        ['sprichst_du_englisch', 'Sprichst du Englisch?', 'Do you speak English? (informal)', 'אתה מדבר אנגלית?', { c: 'Sprichst', n: { en: '[[sp]] = "shp". [[sprechen]] swaps e for i with du and er: [[du sprichst]].', he: '[[sp]] = "שפ". ב־[[sprechen]] ה־e הופכת ל־i עם du ו־er: [[du sprichst]].' } }],
        ['sprechen_sie_englisch', 'Sprechen Sie Englisch?', 'Do you speak English? (formal)', 'אתה מדבר אנגלית? (רשמי)', { c: 'Sprechen', n: { en: '[[Sie]] with a capital S = formal you — the same for one person or several.', he: '[[Sie]] ב־S גדולה = פנייה רשמית — אותה צורה לאדם אחד או לכמה.' } }],
        ['ich_spreche_ein_bisschen_deutsch', 'Ich spreche ein bisschen Deutsch.', 'I speak a little German.', 'אני מדבר/ת קצת גרמנית.', { c: 'spreche', alt: ['Ich spreche ein wenig Deutsch.', 'Ich spreche etwas Deutsch.'], n: { en: '[[ein bisschen]] = a little bit (literally "a little bite"). Soft [[ch]]: "BIS-chen".', he: '[[ein bisschen]] = קצת (מילולית: "ביס קטן"). ה־[[ch]] רכה.' } }],
        ['er_versteht_kein_deutsch', 'Er versteht kein Deutsch.', "He doesn't understand any German.", 'הוא לא מבין גרמנית.', { c: 'versteht', n: { en: 'With languages German says [[kein Deutsch]] — "no German".', he: 'עם שפות אומרים [[kein Deutsch]] — מילולית "אין גרמנית".' } }],
        ['noch_einmal_bitte', 'Noch einmal, bitte.', 'Once more, please.', 'עוד פעם, בבקשה.', { c: 'einmal', alt: ['Bitte noch mal.', 'Bitte nochmal.', 'Nochmal, bitte.', 'Noch mal, bitte.', 'Bitte noch einmal.'], n: { en: '[[noch]] = still / more (Hebrew ח). [[einmal]] = one time. Spoken: [[nochmal]].', he: '[[noch]] = עוד (עם ח). [[einmal]] = פעם אחת. בדיבור: [[nochmal]].' } }],
        ['langsamer_bitte', 'Langsamer, bitte.', 'More slowly, please.', 'יותר לאט, בבקשה.', { c: 'Langsamer', alt: ['Bitte langsamer.', 'Etwas langsamer, bitte.'], n: { en: '[[langsam]] = slow(ly); [[-er]] = more, like English "slower". "LANG-za-mer".', he: '[[langsam]] = לאט; [[-er]] = יותר, כמו slower באנגלית.' } }],
        ['wie_sagt_man_das_auf_deutsch', 'Wie sagt man das auf Deutsch?', 'How do you say that in German?', 'איך אומרים את זה בגרמנית?', { alt: ['Wie heißt das auf Deutsch?'], c: 'sagt', n: { en: '[[man]] = "one / people" (not "man") and takes the er-form. [[sagt]] = "zakt".', he: '[[man]] = "אומרים/עושים" סתמי (לא man באנגלית), עם צורת er. [[sagt]] = "זאקט".' } }],
        ['was_bedeutet_das', 'Was bedeutet das?', 'What does that mean?', 'מה זה אומר?', { c: 'bedeutet', alt: ['Was heißt das?'], n: { en: 'Stems ending in t add [[-et]] so you can hear it: [[bedeutet]], [[kostet]].', he: 'כשהשורש מסתיים ב־t מוסיפים [[-et]] כדי שישמעו: [[bedeutet]], [[kostet]].' } }],
      ],
    },

    // ───────────────────────────────────────────── 08
    {
      id: 'de08',
      title: { en: 'Today, tomorrow, now', he: 'היום, מחר, עכשיו' },
      pattern: {
        en: 'In a German statement the verb is always the second element.\nStart with something else (today, now, maybe) and the subject moves behind the verb: [[Ich arbeite heute]], but [[Heute arbeite ich]].\nQuestion words take the first slot too: [[Was machst du?]] In yes/no questions the verb comes first.\nGerman uses the present for plans: [[Morgen komme ich]] = I\'ll come tomorrow.',
        he: 'במשפט חיווי בגרמנית הפועל תמיד במקום השני.\nאם פותחים במשהו אחר (היום, עכשיו, אולי), הנושא עובר אל אחרי הפועל: [[Ich arbeite heute]], אבל [[Heute arbeite ich]]. לא כמו בעברית "היום אני עובד"!\nגם מילת שאלה תופסת את המקום הראשון: [[Was machst du?]] בשאלות כן/לא הפועל ראשון.\nלתוכניות לעתיד משתמשים בהווה: [[Morgen komme ich]] = אבוא מחר.',
      },
      items: [
        ['heute', 'heute', 'today', 'היום', { n: { en: '[[eu]] = "oy": "HOY-teh". Yiddish היינט.', he: '[[eu]] = "אוי": "הויטה". ביידיש: היינט.' } }],
        ['ich_arbeite_heute', 'Ich arbeite heute.', "I'm working today.", 'אני עובד/ת היום.', { c: 'arbeite', alt: ['Heute arbeite ich.'], n: { en: '[[arbeiten]] = to work: "AR-bai-ten". Yiddish ארבעטן.', he: '[[arbeiten]] = לעבוד: "ארבייטן". ביידיש: ארבעטן.' } }],
        ['heute_arbeite_ich', 'Heute arbeite ich.', 'Today I\'m working. ("today" first)', 'היום אני עובד/ת. ("היום" בהתחלה)', { c: 'arbeite', n: { en: 'Same meaning, but [[heute]] is in first place, so [[ich]] moves behind the verb.', he: 'אותה משמעות, אבל [[heute]] במקום הראשון, ולכן [[ich]] עובר אל אחרי הפועל.' } }],
        ['morgen', 'morgen', 'tomorrow', 'מחר', { n: { en: 'Small m = tomorrow; [[der Morgen]] = the morning.', he: 'ב־m קטנה = מחר; [[der Morgen]] = הבוקר.' } }],
        ['morgen_habe_ich_zeit', 'Morgen habe ich Zeit.', 'Tomorrow I have time.', 'מחר יש לי זמן.', { c: 'habe', alt: ['Ich habe morgen Zeit.'] }],
        ['arbeitest_du_morgen', 'Arbeitest du morgen?', 'Are you working tomorrow? (informal)', 'אתה עובד מחר?', { c: 'Arbeitest', n: { en: 'The stem ends in t, so an e is slipped in: [[du arbeitest]], [[er arbeitet]].', he: 'השורש מסתיים ב־t, ולכן מוסיפים e: [[du arbeitest]], [[er arbeitet]].' } }],
        ['jetzt', 'jetzt', 'now', 'עכשיו', { n: { en: '[[j]] = y, [[tz]] = ts: "yetst".', he: '[[j]] = י, [[tz]] = צ: "יצט".' } }],
        ['jetzt_bin_ich_muede', 'Jetzt bin ich müde.', "Now I'm tired.", 'עכשיו אני עייף/ה.', { c: 'bin', alt: ['Ich bin jetzt müde.'] }],
        ['was_machst_du_heute', 'Was machst du heute?', 'What are you doing today? (informal)', 'מה אתה עושה היום?', { c: 'machst', n: { en: '[[machen]] = to do / to make, with Hebrew ח: "MA-chen". Yiddish מאכן.', he: '[[machen]] = לעשות, עם ח: "מאחן". ביידיש: מאכן.' } }],
        ['was_machen_wir_jetzt', 'Was machen wir jetzt?', 'What do we do now?', 'מה אנחנו עושים עכשיו?', { c: 'machen', alt: ['Was machen wir nun?'] }],
        ['heute_kommt_sie_nicht', 'Heute kommt sie nicht.', "Today she isn't coming.", 'היום היא לא באה.', { c: 'kommt', alt: ['Sie kommt heute nicht.'] }],
        ['vielleicht_komme_ich_morgen', 'Vielleicht komme ich morgen.', "Maybe I'll come tomorrow.", 'אולי אבוא מחר.', { c: 'komme', alt: ['Morgen komme ich vielleicht.', 'Ich komme vielleicht morgen.'], n: { en: '[[vielleicht]] = maybe: "fi-LAICHT" ([[v]] = f, soft [[ch]]).', he: '[[vielleicht]] = אולי: [[v]] = f, [[ei]] = "איי", ו־[[ch]] רכה.' } }],
      ],
    },

    // ───────────────────────────────────────────── 09
    {
      id: 'de09',
      title: { en: 'Going places', he: 'הולכים ונוסעים' },
      pattern: {
        en: '[[gehen]] = go on foot, [[fahren]] = go by car, bus, train or bike — the same split as Hebrew הולך / נוסע. [[fahren]] changes: [[du fährst]], [[er fährt]].\n[[wo]] = where, [[wohin]] = where to.\n"To": [[nach]] + cities and most countries ([[nach Berlin]]) and in [[nach Hause]] (home); [[zu]] + places and people.\n[[zu]] merges with the article: [[zum]] (der/das words), [[zur]] (die words): [[zum Bahnhof]], [[zur Arbeit]].',
        he: '[[gehen]] = ללכת ברגל, [[fahren]] = לנסוע — בדיוק כמו הולך / נוסע בעברית. [[fahren]] משתנה: [[du fährst]], [[er fährt]].\n[[wo]] = איפה, [[wohin]] = לאן.\n"ל־": [[nach]] לפני ערים ורוב המדינות ([[nach Berlin]]) ובביטוי [[nach Hause]] (הביתה); [[zu]] לפני מקומות ואנשים.\n[[zu]] מתמזגת עם התווית: [[zum]] (מילות der/das), [[zur]] (מילות die): [[zum Bahnhof]], [[zur Arbeit]].',
      },
      items: [
        ['wo_ist_die_toilette', 'Wo ist die Toilette?', 'Where is the toilet?', 'איפה השירותים?', { c: 'Wo', alt: ['Wo sind die Toiletten?', 'Wo ist das WC?'], n: { en: '[[wo]] = where: "vo". [[Toilette]] keeps its French oi: "twa-LE-teh".', he: '[[wo]] = איפה (vo). ב־[[Toilette]] ה־oi צרפתי: "טואלטה".' } }],
        ['der_bahnhof', 'der Bahnhof', 'the train station', 'תחנת הרכבת', { n: { en: '[[Bahn]] (railway) + [[Hof]] (yard). The h after a is silent: "BAAN-hohf".', he: '[[Bahn]] (רכבת) + [[Hof]] (חצר). ה־h שאחרי ה־a לא נשמעת: "באן-הוף".' } }],
        ['entschuldigung_wo_ist_der_bahnhof', 'Entschuldigung, wo ist der Bahnhof?', 'Excuse me, where is the train station?', 'סליחה, איפה תחנת הרכבת?', { alt: ['Entschuldigen Sie, wo ist der Bahnhof?'], c: 'Bahnhof' }],
        ['links', 'links', 'left / on the left', 'שמאלה / משמאל', { n: { en: 'One word for "left", "to the left" and "on the left".', he: 'מילה אחת גם ל"שמאלה" וגם ל"משמאל".' } }],
        ['rechts', 'rechts', 'right / on the right', 'ימינה / מימין', { n: { en: 'Soft [[ch]]. Only the direction — "correct" is [[richtig]].', he: '[[ch]] רכה. רק הכיוון — "נכון" זה [[richtig]].' } }],
        ['geradeaus', 'geradeaus', 'straight ahead', 'ישר', { n: { en: '[[gerade]] (straight) + [[aus]] (out). Stress the end: "ge-raa-de-OWS".', he: '[[gerade]] (ישר) + [[aus]] (החוצה). הטעם בסוף: "גראדה-אאוס".' } }],
        ['geradeaus_und_dann_rechts', 'Geradeaus und dann rechts.', 'Straight ahead and then right.', 'ישר ואז ימינה.', { c: 'dann', n: { en: '[[dann]] = then, after that.', he: '[[dann]] = אז, אחר כך.' } }],
        ['ich_gehe_nach_hause', 'Ich gehe nach Hause.', "I'm going home. (on foot)", 'אני הולך/ת הביתה.', { c: 'gehe', n: { en: '[[nach Hause]] = (to) home, with Hebrew ח in [[nach]]. [[das Haus]] — Yiddish הויז.', he: '[[nach Hause]] = הביתה, עם ח ב־[[nach]]. [[das Haus]] = בית, ביידיש הויז.' } }],
        ['wohin_gehst_du', 'Wohin gehst du?', 'Where are you going? (on foot — informal)', 'לאן אתה הולך?', { c: 'Wohin', alt: ['Wo gehst du hin?'], n: { en: '[[wo]] = איפה, [[wohin]] = לאן, [[woher]] = מאיפה — the same three-way split as Hebrew.', he: '[[wo]] = איפה, [[wohin]] = לאן, [[woher]] = מאיפה — אותה חלוקה כמו בעברית.' } }],
        ['ich_fahre_nach_berlin', 'Ich fahre nach Berlin.', "I'm going to Berlin. (by car/train)", 'אני נוסע/ת לברלין.', { c: 'fahre', n: { en: 'Use [[fahren]] whenever wheels are involved. Silent h: "FAA-reh".', he: 'כשיש גלגלים — [[fahren]]. ה־h לא נשמעת: "פארה".' } }],
        ['er_faehrt_zum_bahnhof', 'Er fährt zum Bahnhof.', "He's going to the train station. (by vehicle)", 'הוא נוסע לתחנת הרכבת.', { c: 'zum', n: { en: 'a → ä with du and er: [[du fährst]], [[er fährt]]. [[zum]] = zu + dem.', he: 'a הופכת ל־ä עם du ו־er: [[du fährst]], [[er fährt]]. [[zum]] = zu + dem.' } }],
        ['ich_fahre_jetzt_zur_arbeit', 'Ich fahre jetzt zur Arbeit.', "I'm going to work now. (by vehicle)", 'אני נוסע/ת עכשיו לעבודה.', { c: 'zur', alt: ['Jetzt fahre ich zur Arbeit.'], n: { en: '[[die Arbeit]] = work, the job. die-word, so [[zur]] (zu + der).', he: '[[die Arbeit]] = העבודה. מילת die, ולכן [[zur]] (zu + der).' } }],
        ['das_taxi', 'das Taxi', 'the taxi', 'המונית', { n: { en: 'Neuter. Stress the first syllable: "TAK-si".', he: 'סתמי. הטעם בהברה הראשונה: "טאקסי".' } }],
      ],
    },

    // ───────────────────────────────────────────── 10
    {
      id: 'de10',
      title: { en: 'What I like', he: 'מה אני אוהב' },
      pattern: {
        en: 'Like doing something: verb + [[gern]] — [[Ich lerne gern Deutsch]] (literally "I learn gladly"). Don\'t like: [[nicht gern]].\nLike a thing or a person: [[mögen]] — [[ich mag]], [[du magst]], [[er mag]].\n[[Das gefällt mir]] = "that pleases me" — built just like Hebrew זה מוצא חן בעיניי.\n[[Lieblings-]] + noun = favourite: [[Lieblingsfilm]].',
        he: 'אוהבים לעשות משהו: פועל + [[gern]] — [[Ich lerne gern Deutsch]] (מילולית: "אני לומד ברצון"). לא אוהבים: [[nicht gern]].\nאוהבים דבר או אדם: [[mögen]] — [[ich mag]], [[du magst]], [[er mag]].\n[[Das gefällt mir]] בנוי בדיוק כמו "זה מוצא חן בעיניי".\n[[Lieblings-]] + שם עצם = האהוב עליי: [[Lieblingsfilm]].',
      },
      items: [
        ['ich_mag_kaffee', 'Ich mag Kaffee.', 'I like coffee.', 'אני אוהב/ת קפה.', { c: 'mag', n: { en: 'Final [[g]] = k: "maak". No article when you like something in general.', he: '[[g]] בסוף = k: "מאק". כשאוהבים משהו באופן כללי — בלי תווית.' } }],
        ['magst_du_bier', 'Magst du Bier?', 'Do you like beer? (informal)', 'אתה אוהב בירה?', { c: 'Magst' }],
        ['er_mag_kein_bier', 'Er mag kein Bier.', "He doesn't like beer.", 'הוא לא אוהב בירה.', { c: 'mag', n: { en: '[[er mag]] — no -t, just like [[ich mag]].', he: '[[er mag]] — בלי -t, בדיוק כמו [[ich mag]].' } }],
        ['die_musik', 'die Musik', 'the music', 'המוזיקה', { n: { en: 'Stress the end, and [[s]] = z: "mu-ZEEK".', he: 'הטעם בסוף, ו־[[s]] = ז: "מוזיק".' } }],
        ['ich_hoere_gern_musik', 'Ich höre gern Musik.', 'I like listening to music.', 'אני אוהב/ת לשמוע מוזיקה.', { c: 'gern', alt: ['Ich höre gerne Musik.'], n: { en: '[[hören]] = to hear, to listen. [[gern]] and [[gerne]] are the same word.', he: '[[hören]] = לשמוע (כמו hear). [[gern]] ו־[[gerne]] הן אותה מילה.' } }],
        ['ich_lerne_gern_deutsch', 'Ich lerne gern Deutsch.', 'I like learning German.', 'אני אוהב/ת ללמוד גרמנית.', { c: 'gern', alt: ['Ich lerne gerne Deutsch.'] }],
        ['was_machst_du_gern', 'Was machst du gern?', 'What do you like doing? (informal)', 'מה אתה אוהב לעשות?', { c: 'gern', alt: ['Was machst du gerne?'] }],
        ['ich_arbeite_nicht_gern', 'Ich arbeite nicht gern.', "I don't like working.", 'אני לא אוהב/ת לעבוד.', { c: 'nicht', alt: ['Ich arbeite nicht gerne.'] }],
        ['das_gefaellt_mir', 'Das gefällt mir.', 'I like that. (it appeals to me)', 'זה מוצא חן בעיניי.', { alt: ['Mir gefällt das.'], c: 'gefällt', n: { en: '[[ä]] = "e" as in "bed": "ge-FELT". For things you see, hear or experience.', he: '[[ä]] נשמעת כמו e: "גה-פלט". לדברים שרואים, שומעים או חווים.' } }],
        ['gefaellt_dir_berlin', 'Gefällt dir Berlin?', 'Do you like Berlin? (does it appeal to you — informal)', 'ברלין מוצאת חן בעיניך?', { c: 'dir', alt: ['Magst du Berlin?'] }],
        ['der_film', 'der Film', 'the film / the movie', 'הסרט', { n: { en: 'Masculine. Plural: [[die Filme]].', he: 'זכר. ברבים: [[die Filme]].' } }],
        ['das_ist_mein_lieblingsfilm', 'Das ist mein Lieblingsfilm.', "That's my favourite film.", 'זה הסרט האהוב עליי.', { c: 'Lieblingsfilm', n: { en: '[[mein]] = my. [[Lieblings-]] sticks onto any noun: [[Lieblingsmusik]], [[Lieblingsbier]]. "LEEP-lings".', he: '[[mein]] = שלי. [[Lieblings-]] נדבקת לכל שם עצם: [[Lieblingsmusik]], [[Lieblingsbier]].' } }],
      ],
    },

    // ───────────────────────────────────────────── 11
    {
      id: 'de11',
      title: { en: 'Family & people', he: 'משפחה ואנשים' },
      pattern: {
        en: '[[mein]] = my, [[dein]] = your (informal). They take the same endings as [[ein]].\nNo ending for der/das words: [[mein Vater]], [[dein Bruder]].\n[[-e]] for die words and all plurals: [[meine Mutter]], [[deine Schwester]], [[meine Kinder]].\nUnlike Hebrew (האח שלי), the possessive comes before the noun and replaces the article.',
        he: '[[mein]] = שלי, [[dein]] = שלך. הסיומות שלהן כמו של [[ein]].\nבלי סיומת למילות der/das: [[mein Vater]], [[dein Bruder]].\nעם [[-e]] למילות die ולכל צורות הרבים: [[meine Mutter]], [[deine Schwester]], [[meine Kinder]].\nשלא כמו בעברית ("האח שלי"), מילת השייכות באה לפני שם העצם ובמקום התווית: [[mein Bruder]].',
      },
      items: [
        ['das_ist_meine_mutter', 'Das ist meine Mutter.', 'This is my mother.', 'זאת אמא שלי.', { c: 'meine', n: { en: '[[die Mutter]] → [[meine]]. Short u: "MU-ter". Yiddish מוטער.', he: '[[die Mutter]] ולכן [[meine]]. u קצרה: "מוטר". ביידיש: מוטער.' } }],
        ['mein_vater_spricht_deutsch', 'Mein Vater spricht Deutsch.', 'My father speaks German.', 'אבא שלי מדבר גרמנית.', { c: 'Mein', n: { en: '[[der Vater]] → [[mein]]. [[v]] = f: "FAA-ter". Yiddish פאטער.', he: '[[der Vater]] ולכן [[mein]]. [[v]] = f: "פאטר". ביידיש: פאטער.' } }],
        ['der_bruder', 'der Bruder', 'the brother', 'האח', { n: { en: 'Long u: "BROO-der". Yiddish ברודער.', he: 'u ארוכה: "ברודר". ביידיש: ברודער.' } }],
        ['ist_das_dein_bruder', 'Ist das dein Bruder?', 'Is that your brother? (informal)', 'זה אח שלך?', { c: 'dein' }],
        ['dein_bruder_ist_nett', 'Dein Bruder ist nett.', 'Your brother is nice. (informal)', 'אח שלך נחמד.', { c: 'Dein', n: { en: '[[nett]] = nice, kind. Not English "neat" or "net".', he: '[[nett]] = נחמד. לא neat ולא net באנגלית.' } }],
        ['die_schwester', 'die Schwester', 'the sister', 'האחות', { n: { en: '[[sch]] = sh, [[w]] = v: "SHVES-ter". Yiddish שוועסטער.', he: '[[sch]] = ש, [[w]] = v: "שווסטר". ביידיש: שוועסטער.' } }],
        ['wie_heisst_deine_schwester', 'Wie heißt deine Schwester?', "What's your sister's name? (informal)", 'איך קוראים לאחות שלך?', { c: 'deine' }],
        ['der_freund', 'der Freund', 'the friend (male) / the boyfriend', 'החבר', { n: { en: 'As with Hebrew חבר: [[mein Freund]] usually means "my boyfriend". "froynt".', he: 'כמו "חבר" בעברית: [[mein Freund]] הוא בדרך כלל בן זוג. נשמע "פרוינט".' } }],
        ['meine_freundin_heisst_anna', 'Meine Freundin heißt Anna.', "My girlfriend's name is Anna.", 'לחברה שלי קוראים אנה.', { c: 'Meine', n: { en: '[[-in]] makes it female: [[der Freund]] → [[die Freundin]], so [[meine]].', he: '[[-in]] = צורת נקבה: [[der Freund]] הופך ל־[[die Freundin]], ולכן [[meine]].' } }],
        ['die_familie', 'die Familie', 'the family', 'המשפחה', { n: { en: 'Stress MEE and pronounce the end: "fa-MEE-li-eh".', he: 'הטעם על "מי" והסוף נשמע: "פא-מי-לי-ה".' } }],
        ['meine_familie_ist_in_israel', 'Meine Familie ist in Israel.', 'My family is in Israel.', 'המשפחה שלי בישראל.', { c: 'Meine' }],
        ['sind_das_deine_kinder', 'Sind das deine Kinder?', 'Are those your children? (informal)', 'אלה הילדים שלך?', { c: 'deine', n: { en: '[[das Kind]] → [[die Kinder]] (as in Kindergarten). Plural, so [[deine]]. [[sind]] = are.', he: '[[das Kind]], ברבים [[die Kinder]] (כמו Kindergarten = גן ילדים). רבים, ולכן [[deine]]. [[sind]] = צורת הרבים של [[ist]].' } }],
      ],
    },

    // ───────────────────────────────────────────── 12
    {
      id: 'de12',
      title: { en: 'Can & must', he: 'יכול וצריך' },
      pattern: {
        en: '[[können]] = can: [[ich kann]], [[du kannst]], [[er kann]], [[wir können]].\n[[müssen]] = must, have to: [[ich muss]], [[du musst]], [[er muss]], [[wir müssen]].\nThe second verb goes to the very END, in the dictionary form: [[Ich kann heute nicht kommen]].\nEverything else sits between the two verbs, like a bracket. Same with [[möchte]] and [[will]]: [[Ich möchte etwas essen]].',
        he: '[[können]] = יכול: [[ich kann]], [[du kannst]], [[er kann]], [[wir können]].\n[[müssen]] = צריך, חייב: [[ich muss]], [[du musst]], [[er muss]], [[wir müssen]].\nהפועל השני הולך לסוף המשפט, בצורת המילון: [[Ich kann heute nicht kommen]].\nכל השאר נכנס בין שני הפעלים, כמו בסוגריים. כך גם עם [[möchte]] ו־[[will]]: [[Ich möchte etwas essen]].',
      },
      items: [
        ['ich_kann_nicht', 'Ich kann nicht.', "I can't.", 'אני לא יכול/ה.', { c: 'kann' }],
        ['kannst_du_morgen_kommen', 'Kannst du morgen kommen?', 'Can you come tomorrow? (informal)', 'אתה יכול לבוא מחר?', { c: 'kommen' }],
        ['sie_kann_heute_nicht_kommen', 'Sie kann heute nicht kommen.', "She can't come today.", 'היא לא יכולה לבוא היום.', { c: 'kann', alt: ['Heute kann sie nicht kommen.'], n: { en: '[[sie kann]] — no -t, same as [[ich kann]].', he: '[[sie kann]] — בלי [[-t]], כמו [[ich kann]].' } }],
        ['kannst_du_mir_helfen', 'Kannst du mir helfen?', 'Can you help me? (informal)', 'אתה יכול לעזור לי?', { c: 'helfen', n: { en: '[[helfen]] = to help. It takes [[mir]], like Hebrew לעזור לי.', he: '[[helfen]] = לעזור. בא עם [[mir]] — כמו "לעזור לי" בעברית.' } }],
        ['ich_muss_morgen_arbeiten', 'Ich muss morgen arbeiten.', 'I have to work tomorrow.', 'אני צריך/ה לעבוד מחר.', { c: 'arbeiten', alt: ['Morgen muss ich arbeiten.'] }],
        ['musst_du_heute_arbeiten', 'Musst du heute arbeiten?', 'Do you have to work today? (informal)', 'אתה צריך לעבוד היום?', { c: 'Musst' }],
        ['ich_muss_jetzt_gehen', 'Ich muss jetzt gehen.', 'I have to go now.', 'אני צריך/ה ללכת עכשיו.', { c: 'muss', alt: ['Ich muss jetzt los.', 'Jetzt muss ich gehen.'], n: { en: '[[ich muss]] — no ending, same as [[er muss]]. Short u.', he: '[[ich muss]] — בלי סיומת, כמו [[er muss]]. u קצרה.' } }],
        ['wir_muessen_nach_hause_gehen', 'Wir müssen nach Hause gehen.', 'We have to go home.', 'אנחנו צריכים ללכת הביתה.', { c: 'müssen', alt: ['Wir müssen nach Hause.'] }],
        ['koennen_sie_bitte_langsamer_sprechen', 'Können Sie bitte langsamer sprechen?', 'Can you speak more slowly, please? (formal)', 'אתה יכול לדבר יותר לאט, בבקשה? (רשמי)', { c: 'sprechen', alt: ['Können Sie langsamer sprechen, bitte?', 'Könnten Sie bitte langsamer sprechen?'] }],
        ['kannst_du_das_noch_einmal_sagen', 'Kannst du das noch einmal sagen?', 'Can you say that once more? (informal)', 'אתה יכול להגיד את זה עוד פעם?', { c: 'sagen', alt: ['Kannst du das nochmal sagen?', 'Kannst du das noch mal sagen?'] }],
        ['kann_ich_bitte_zahlen', 'Kann ich bitte zahlen?', 'Can I pay, please?', 'אפשר לשלם, בבקשה?', { c: 'zahlen', alt: ['Kann ich bezahlen, bitte?', 'Kann ich zahlen, bitte?', 'Kann ich bitte bezahlen?'], n: { en: '[[zahlen]] = to pay: "TSAA-len". This is how you ask for the bill.', he: '[[zahlen]] = לשלם: "צאלן". כך מבקשים חשבון.' } }],
        ['ich_moechte_etwas_essen', 'Ich möchte etwas essen.', "I'd like to eat something.", 'הייתי רוצה לאכול משהו.', { c: 'essen', n: { en: '[[etwas]] = something. [[essen]] = to eat — Yiddish עסן.', he: '[[etwas]] = משהו. [[essen]] = לאכול — ביידיש עסן.' } }],
      ],
    },

    // ───────────────────────────────────────────── 13
    {
      id: 'de13',
      title: { en: 'A brother, the bus: einen / den', he: 'אח, האוטובוס: einen / den' },
      pattern: {
        en: 'The thing you have, take, need or know is the direct object. Hebrew marks it with את; German uses the accusative.\nOnly der-words change: [[der]] → [[den]], [[ein]] → [[einen]], [[kein]] → [[keinen]], [[mein]] → [[meinen]].\n[[die]] and [[das]] words stay exactly the same: [[Ich habe eine Schwester]], [[Wir nehmen ein Taxi]].\n[[nehmen]] = to take: [[ich nehme]], [[du nimmst]], [[er nimmt]].',
        he: 'הדבר שיש לך, שלוקחים, שצריכים או שמכירים הוא המושא הישיר. בעברית מסמנים אותו ב"את"; בגרמנית — ביחסת האקוזטיב.\nרק מילות der משתנות: [[der]] הופך ל־[[den]], [[ein]] ל־[[einen]], [[kein]] ל־[[keinen]], [[mein]] ל־[[meinen]].\nמילות [[die]] ו־[[das]] נשארות בדיוק אותו דבר: [[Ich habe eine Schwester]], [[Wir nehmen ein Taxi]].\n[[nehmen]] = לקחת: [[ich nehme]], [[du nimmst]], [[er nimmt]].',
      },
      items: [
        ['ich_habe_einen_bruder', 'Ich habe einen Bruder.', 'I have a brother.', 'יש לי אח.', { c: 'einen', n: { en: '[[der Bruder]] → [[einen Bruder]] after [[haben]].', he: '[[der Bruder]] הופך ל־[[einen Bruder]] אחרי [[haben]].' } }],
        ['ich_habe_eine_schwester', 'Ich habe eine Schwester.', 'I have a sister.', 'יש לי אחות.', { c: 'eine', n: { en: '[[die Schwester]]: [[eine]] stays [[eine]]. Only masculine changes.', he: '[[die Schwester]]: [[eine]] נשארת [[eine]]. רק הזכר משתנה.' } }],
        ['hast_du_einen_freund', 'Hast du einen Freund?', 'Do you have a boyfriend? (informal)', 'יש לך חבר?', { c: 'einen' }],
        ['ich_habe_keinen_hunger', 'Ich habe keinen Hunger.', "I'm not hungry.", 'אני לא רעב/ה.', { c: 'keinen', alt: ['Ich bin nicht hungrig.', 'Ich hab keinen Hunger.'], n: { en: '[[der Hunger]] → [[keinen Hunger]]. Same for thirst: [[keinen Durst]].', he: '[[der Hunger]] ולכן [[keinen Hunger]]. כך גם בצמא: [[keinen Durst]].' } }],
        ['ich_nehme_einen_tee', 'Ich nehme einen Tee.', "I'll have a tea. (ordering)", 'אני אקח תה.', { alt: ['Ich nehme Tee.'], c: 'einen', n: { en: '[[der Tee]] = "tey". When ordering, Germans "take": [[ich nehme…]]', he: '[[der Tee]] — עם e ארוכה (tey). כשמזמינים אומרים "אני לוקח": [[ich nehme…]]' } }],
        ['der_bus', 'der Bus', 'the bus', 'האוטובוס', { n: { en: 'Short u, as in English "put". Plural: [[die Busse]].', he: 'u קצרה, כמו ב־put באנגלית. ברבים: [[die Busse]].' } }],
        ['ich_nehme_den_bus', 'Ich nehme den Bus.', "I'm taking the bus.", 'אני לוקח/ת את האוטובוס.', { c: 'den', n: { en: '[[der Bus]] → [[den Bus]]. [[den]] often matches Hebrew את ה־.', he: '[[der Bus]] הופך ל־[[den Bus]]. [[den]] מתאים בדרך כלל ל"את ה־".' } }],
        ['wir_nehmen_ein_taxi', 'Wir nehmen ein Taxi.', "We're taking a taxi.", 'אנחנו לוקחים מונית.', { c: 'ein', n: { en: '[[das Taxi]] — neuter, so [[ein]] does not change.', he: '[[das Taxi]] — סתמי, ולכן [[ein]] לא משתנה.' } }],
        ['ich_brauche_einen_kaffee', 'Ich brauche einen Kaffee.', 'I need a coffee.', 'אני צריך/ה קפה.', { alt: ['Ich brauche Kaffee.'], c: 'einen', n: { en: '[[brauchen]] = to need. [[au]] = "ow", then Hebrew ח: "BROW-chen".', he: '[[brauchen]] = להיות צריך (משהו). [[au]] = "אאו" ואחריה ח: "בראוחן".' } }],
        ['kennst_du_den_film', 'Kennst du den Film?', 'Do you know the film? (informal)', 'אתה מכיר את הסרט?', { c: 'den', n: { en: '[[kennen]] = להכיר (people, places, films). Knowing a fact (לדעת) is [[wissen]].', he: '[[kennen]] = להכיר (אנשים, מקומות, סרטים). לדעת עובדה = [[wissen]].' } }],
        ['ich_verstehe_den_film_nicht', 'Ich verstehe den Film nicht.', "I don't understand the film.", 'אני לא מבין/ה את הסרט.', { c: 'den', n: { en: 'Here [[nicht]] comes after the object: [[den Film nicht]].', he: 'כאן [[nicht]] באה אחרי המושא: [[den Film nicht]].' } }],
        ['einen_moment_bitte', 'Einen Moment, bitte.', 'One moment, please.', 'רגע אחד, בבקשה.', { c: 'Einen', alt: ['Moment, bitte.', 'Einen Augenblick, bitte.'], n: { en: '[[der Moment]], stressed at the end: "mo-MENT". Hence [[einen]].', he: '[[der Moment]], הטעם בסוף: "מומנט". מכאן [[einen]].' } }],
      ],
    },

    // ───────────────────────────────────────────── 14
    {
      id: 'de14',
      title: { en: 'Conversation glue', he: 'מילות דבק לשיחה' },
      pattern: {
        en: 'Spoken German is full of small words that carry tone rather than content. You will hear them in every show and every chat.\n[[also]] = "so / well" — never "also" (that is [[auch]]).\n[[doch]] = "yes" when you contradict a negative: [[Du kommst nicht? — Doch!]]\n[[eigentlich]] = actually; [[na ja]] = "well…" when you only half agree.',
        he: 'גרמנית מדוברת מלאה במילים קטנות שמעבירות טון ולא תוכן. שומעים אותן בכל סדרה ובכל שיחה.\n[[also]] = "אז / טוב" — לא also באנגלית (זה [[auch]]).\n[[doch]] = "דווקא כן", כשסותרים משפט שלילי: [[Du kommst nicht? — Doch!]]\n[[eigentlich]] = בעצם; [[na ja]] = "נו, טוב…", כשמסכימים רק חצי.',
      },
      items: [
        ['genau', 'Genau!', 'Exactly!', 'בדיוק!', { n: { en: 'The everyday way to agree. [[au]] = "ow": "ge-NOW".', he: 'הדרך היומיומית להסכים. [[au]] = "אאו": "גנאו".' } }],
        ['stimmt', 'Stimmt!', "That's right! / True!", 'נכון!', { alt: ['Das stimmt!', 'Richtig!'], n: { en: '[[st]] at the start = "sht": "shtimt". Short for [[Das stimmt]].', he: '[[st]] בתחילת מילה = "שט": "שטימט". קיצור של [[Das stimmt]].' } }],
        ['echt', 'Echt?', 'Really? (casual)', 'באמת?', { alt: ['Wirklich?', 'Echt jetzt?'], n: { en: 'Literally "genuine". Soft [[ch]]. The neutral word is [[wirklich]].', he: 'מילולית: "אמיתי". [[ch]] רכה. המילה הניטרלית היא [[wirklich]].' } }],
        ['ach_so', 'Ach so!', 'Oh, I see!', 'אה, הבנתי!', { alt: ['Achso!'], n: { en: 'What you say when the penny drops. Hebrew ח, and [[so]] = "zo".', he: 'מה שאומרים כשהאסימון נופל. עם ח, ו־[[so]] נשמעת "זו".' } }],
        ['alles_klar', 'Alles klar!', 'All right! / Got it!', 'הכול ברור!', { n: { en: 'Literally "all clear". Also a greeting among friends: [[Alles klar?]]', he: 'כך מאשרים שהבנתם או שסיכמתם משהו. בין חברים זו גם שאלת "מה נשמע?": [[Alles klar?]]' } }],
        ['kein_problem', 'Kein Problem.', 'No problem.', 'אין בעיה.', { n: { en: '[[das Problem]] — stress the end: "pro-BLEYM".', he: '[[das Problem]] — הטעם בסוף: "פרו-בלם".' } }],
        ['keine_ahnung', 'Keine Ahnung.', 'No idea.', 'אין לי מושג.', { alt: ['Ich habe keine Ahnung.'], c: 'Ahnung', n: { en: 'Short for [[Ich habe keine Ahnung]]. Silent h: "AA-nung".', he: 'קיצור של [[Ich habe keine Ahnung]]. ה־h לא נשמעת: "אנונג".' } }],
        ['ich_weiss_nicht', 'Ich weiß nicht.', "I don't know.", 'אני לא יודע/ת.', { c: 'weiß', alt: ['Weiß nicht.', 'Ich weiß es nicht.', 'Weiß ich nicht.', 'Das weiß ich nicht.'], n: { en: '[[wissen]] = to know a fact; irregular: [[ich weiß]] = "vais". Spoken: [[Weiß nicht]].', he: '[[wissen]] = לדעת; חריג: [[ich weiß]] = "וייס". בדיבור: [[Weiß nicht]].' } }],
        ['na_ja', 'Na ja…', 'Well… (hesitating, only half agreeing)', 'נו, טוב… (בהיסוס)', { alt: ['Naja'], n: { en: 'Often written [[naja]]. Signals doubt or a "yes, but".', he: 'נכתב גם [[naja]]. מסמן ספק או "כן, אבל".' } }],
        ['doch', 'Doch!', 'Yes, I do! / Oh yes! (contradicting a "no")', 'דווקא כן!', { n: { en: 'Only after a negative: [[Du hast keine Zeit? — Doch!]] Hebrew ח.', he: 'רק אחרי שלילה: [[Du hast keine Zeit? — Doch!]] עם ח.' } }],
        ['also_was_machen_wir_heute', 'Also, was machen wir heute?', 'So, what are we doing today?', 'אז מה אנחנו עושים היום?', { c: 'Also', n: { en: '[[also]] = so / well: "AL-zo". False friend — "also, too" is [[auch]].', he: '[[also]] = אז / טוב: "אלזו". לא also באנגלית — "גם" זה [[auch]].' } }],
        ['eigentlich_habe_ich_keine_zeit', 'Eigentlich habe ich keine Zeit.', "Actually, I don't have time.", 'בעצם אין לי זמן.', { c: 'Eigentlich', alt: ['Ich habe eigentlich keine Zeit.'], n: { en: '"AI-gent-lich", soft [[ch]]. Verb second again: [[Eigentlich habe ich…]]', he: '"אייגנטליך" עם [[ch]] רכה. שוב הפועל שני: [[Eigentlich habe ich…]]' } }],
      ],
    },

    // ───────────────────────────────────────────── 15 (taught after de10: see `order`)
    {
      id: 'de15',
      title: { en: 'Yesterday', he: 'אתמול' },
      pattern: {
        en: 'Past: [[haben]] / [[sein]] + a participle at the end: [[gemacht]], [[gearbeitet]] (ge…t), [[gesehen]], [[gefahren]] (ge…en).\nMovement ([[fahren]], [[gehen]]) takes [[sein]]: [[Wir sind nach Berlin gefahren]].\n[[war]] / [[hatte]] are used instead of the Perfekt of sein / haben: [[Es war super]], [[Ich hatte keine Zeit]].\nYour opinion: [[Ich finde das gut]] = I think that\'s good; [[Ich glaube schon]] = I think so.',
        he: 'עבר: [[haben]] / [[sein]] + צורת עבר (Partizip) בסוף המשפט: [[gemacht]], [[gearbeitet]] (ge…t), [[gesehen]], [[gefahren]] (ge…en).\nתנועה ממקום למקום ([[fahren]], [[gehen]]) באה עם [[sein]]: [[Wir sind nach Berlin gefahren]].\nבעבר של sein ו־haben אומרים [[war]] ו־[[hatte]]: [[Es war super]] = היה מעולה, [[Ich hatte keine Zeit]] = לא היה לי זמן.\nלהגיד דעה: [[Ich finde das gut]] = אני חושב/ת שזה טוב; [[Ich glaube schon]] = אני חושב/ת שכן.',
      },
      items: [
        ['gestern', 'gestern', 'yesterday', 'אתמול', { n: { en: 'Here [[st]] is a plain "st": "GES-tern". It is "sht" only at the start of a word or after a prefix: [[Stimmt]], [[verstehe]].', he: 'כאן [[st]] נשמעת st רגילה: "גסטרן". "שט" רק בתחילת מילה או אחרי תחילית: [[Stimmt]], [[verstehe]].' } }],
        ['ich_war_zu_hause', 'Ich war gestern zu Hause.', 'I was at home yesterday.', 'הייתי בבית אתמול.', { c: 'war', alt: ['Gestern war ich zu Hause.', 'Ich war gestern zuhause.', 'Gestern war ich zuhause.'], n: { en: '[[war]] = was. [[zu Hause]] = at home; [[nach Hause]] = (going) home.', he: '[[war]] = הייתי / היה. [[zu Hause]] = בבית; [[nach Hause]] = הביתה.' } }],
        ['was_hast_du_gemacht', 'Was hast du gestern gemacht?', 'What did you do yesterday? (informal)', 'מה עשית אתמול?', { c: 'gemacht', n: { en: '[[hast]] in second place, [[gemacht]] at the very end: the same bracket as [[Kannst du morgen kommen?]]', he: '[[hast]] במקום השני ו־[[gemacht]] בסוף: אותם "סוגריים" כמו ב־[[Kannst du morgen kommen?]]' } }],
        ['ich_habe_gearbeitet', 'Ich habe gearbeitet.', 'I worked.', 'עבדתי.', { c: 'gearbeitet', alt: ['Ich hab gearbeitet.'], n: { en: 'Regular verbs: ge- + stem + -t. A stem ending in t adds -et: [[gearbeitet]].', he: 'פעלים רגילים: ge + שורש + t. שורש שמסתיים ב־t מקבל et: [[gearbeitet]].' } }],
        ['film_gesehen', 'Ich habe einen Film gesehen.', 'I watched a film.', 'ראיתי סרט.', { c: 'gesehen', alt: ['Ich hab einen Film gesehen.'], n: { en: 'Irregular verbs end in -en: [[sehen]] → [[gesehen]]. [[der Film]] → [[einen Film]].', he: 'פעלים חריגים מסתיימים ב־en: [[sehen]] → [[gesehen]]. [[der Film]] הופך ל־[[einen Film]].' } }],
        ['nach_berlin_gefahren', 'Wir sind nach Berlin gefahren.', 'We went to Berlin. (by car/train)', 'נסענו לברלין.', { c: 'sind', n: { en: 'Going from A to B takes [[sein]], not [[haben]]: [[wir sind gefahren]], [[ich bin gegangen]].', he: 'תנועה ממקום למקום באה עם [[sein]] ולא עם [[haben]]: [[wir sind gefahren]], [[ich bin gegangen]].' } }],
        ['wie_war_wochenende', 'Wie war dein Wochenende?', 'How was your weekend? (informal)', 'איך היה סוף השבוע שלך?', { c: 'war', n: { en: '[[das Wochenende]] = [[Woche]] (week) + [[Ende]] (end). [[dein]] = your, like [[mein]] = my.', he: '[[das Wochenende]] = [[Woche]] (שבוע) + [[Ende]] (סוף). [[dein]] = שלך, כמו [[mein]] = שלי.' } }],
        ['es_war_super', 'Es war super.', 'It was great.', 'היה מעולה.', { c: 'war', alt: ['Es war toll.'], n: { en: 'For "was", speech uses [[war]], not a Perfekt. [[super]] = "ZOO-per".', he: 'בעבר של "להיות" אומרים [[war]] ולא Perfekt. [[super]] נשמע "זופר".' } }],
        ['keine_zeit_gehabt', 'Ich hatte keine Zeit.', "I didn't have time.", 'לא היה לי זמן.', { c: 'hatte', alt: ['Ich habe keine Zeit gehabt.', 'Ich hab keine Zeit gehabt.'], n: { en: '[[hatte]] = had. Speech prefers it to [[habe… gehabt]].', he: '[[hatte]] = היה לי. בדיבור מעדיפים אותו על פני [[habe… gehabt]].' } }],
        ['ich_finde_das_gut', 'Ich finde das gut.', 'I think that is good.', 'אני חושב/ת שזה טוב.', { c: 'finde', alt: ['Das finde ich gut.'], n: { en: '[[finden]] = to find. [[Ich finde…]] gives your opinion: [[Ich finde das nicht gut]].', he: '[[finden]] = למצוא. [[Ich finde…]] = כך אומרים דעה: [[Ich finde das nicht gut]] = אני לא חושב/ת שזה טוב.' } }],
        ['ich_glaube_schon', 'Ich glaube schon.', 'I think so.', 'אני חושב/ת שכן.', { c: 'glaube', alt: ['Ich denke schon.', 'Ich glaube ja.'], n: { en: '[[glauben]] = to believe, to think. "I don\'t think so" = [[Ich glaube nicht]].', he: '[[glauben]] = להאמין, לחשוב. "לא נראה לי" = [[Ich glaube nicht]].' } }],
      ],
    },
  ],
};
