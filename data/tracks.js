// Teaching orders for a goal the learner chose (ROADMAP B25; data/FORMAT.md "tracks"). Owned by the goal
// package (W1-K), so that a track can be set without editing the course files that other packages are filling.
//
// { courseId: { goal: [unitId, …] } } — the units to teach first, in this order; every unit left out follows
// in the course's usual order (engine unitOrder, which reads cs.track). Unit ids only, each once; they must
// exist (tests/kit.test.mjs checks it). A `tracks` field in the course file itself wins for the same goal:
// the content package knows its units best.
//
// Travel: getting by on a trip — greeting and saying who you are, ordering, numbers and prices, asking again
// when you did not understand, finding the way, shopping, transport, the hotel, the phone, and saying what
// hurts or what went wrong. Within a track the units keep the course's order (only the Spanish list, the
// roadmap's, moves one unit forward): a unit put before the one that teaches its words gains nothing.
// A track also takes the units its travel units are built on: the one whose words most of them use ("How are
// you?": ça va, sto, estou, mir, nicht), the numbers to a hundred (prices, platforms, phone numbers), days and
// clock times, and a pattern the later units ask with (fr12: est-ce que, qu'est-ce que; de13: einen / den).
// What is left is a word or two that a unit meets in its own sentences (Jacke in de38, a family word such as
// votre or miei), which its first meetings carry: each travel unit knows at least four in five of the words of
// its sentences from earlier units of the track, most of them nine in ten, and nine in ten of the words of its
// conversation (tests/fix-de-data.test.mjs). That makes a travel track of twenty-one to twenty-seven units (275–360
// items): six to nine weeks at 20 minutes a day, four to five and a half months at 10 (the kit's forward run of the
// engine, November 2026); the trip estimate on Home says what a date needs. Goals without a
// track here (family and friends, work, reading and writing) keep the course order, which already starts with
// talking about yourself and the people around you.
export default {
  // ROADMAP B25, as listed there (es61: the bar; es59: loss, theft and emergencies). Kept as the roadmap lists
  // it (tests/kit.test.mjs and tests/kit.e2e.cjs check this list), though it skips es03 (qué, muy bien, está),
  // es05 (tengo, necesito) and es12 (puedo, tarjeta), whose words its units use, and es47 (making an
  // appointment: with es46 it opens the es-cita scene). Inside it only 2 of the 12 scenes open (café, the way):
  // with es03, es05, es12, es22, es30, es43 and es47 added (20 units, 284 items: es01–es06, es61, es07, es08,
  // es12, es15, es20, es22, es29, es30, es34, es43, es46, es47, es59) the hotel, bar, pharmacy, police and
  // appointment scenes open too — a change for the tests' owner to make with the two tests.
  es: { travel: ['es01', 'es02', 'es04', 'es06', 'es61', 'es07', 'es08', 'es15', 'es20', 'es29', 'es34', 'es46', 'es59'] },
  // Hello, who I am, how are you and the greetings and thanks (fr31: Excusez-moi, Désolé, Bonne journée),
  // ordering and having, numbers and prices, being understood, asking the way, help with understanding, the
  // numbers to 100 (fr10), questions (fr12), days and times (fr14), "is there a…?", the bakery and the market,
  // "can I pay by card?", getting around, a doctor; then what staff say and paying (fr32), the train (fr33), the
  // hotel (fr34), the phone (fr35) and an emergency (fr36). (The market and restaurant scenes open on it: they ask
  // nothing of fr16, fr17 or fr19, which it skips.)
  fr: { travel: ['fr01', 'fr02', 'fr03', 'fr31', 'fr04', 'fr05', 'fr06', 'fr07', 'fr08', 'fr09', 'fr10', 'fr12', 'fr14', 'fr20', 'fr21', 'fr22', 'fr23', 'fr24', 'fr32', 'fr33', 'fr34', 'fr35', 'fr36'] },
  // As French, plus the polite Lei used with strangers (it09) and a table for two (it14); what you like (it16: "Le
  // piace l'Italia?", the question every visitor is asked — and the piace and ballare of it17's conversation),
  // conversation glue and what happened yesterday (it17, it18: Davvero? Ma dai!, Ieri ho…; the texts of it16–it18
  // open on the track, and it36 tells what went wrong in it18's past tense: Ho perso il passaporto); the greetings pack (it31: Salve, Buona
  // giornata, Permesso?), and at the end the bar (it32), trains and strikes (it33), the hotel (it34), the phone
  // (it35) and something gone wrong (it36).
  it: { travel: ['it01', 'it02', 'it03', 'it31', 'it04', 'it05', 'it06', 'it07', 'it08', 'it09', 'it10', 'it11', 'it14', 'it15', 'it16', 'it17', 'it18', 'it21', 'it22', 'it23', 'it24', 'it25', 'it32', 'it33', 'it34', 'it35', 'it36'] },
  // Brazil: the greetings pack (pt31: Com licença, Desculpa, Valeu), "tenho / tem" (pt05), ordering politely
  // (pt10), the numbers to 100 (pt11), o senhor / a senhora (pt14), days and times (pt15), Nossa! Sério? and what
  // happened yesterday (pt17, pt18: Que legal!, Ontem eu comi…), "tem…?" (pt20),
  // "can I…?" (pt21), the market, getting around, a doctor; then the till (pt32), bus, metro or Uber (pt33), the
  // hotel (pt34), the phone (pt35) and "stop, thief!" (pt36).
  pt: { travel: ['pt01', 'pt02', 'pt03', 'pt31', 'pt04', 'pt05', 'pt06', 'pt07', 'pt08', 'pt09', 'pt10', 'pt11', 'pt14', 'pt15', 'pt17', 'pt18', 'pt20', 'pt21', 'pt22', 'pt23', 'pt24', 'pt32', 'pt33', 'pt34', 'pt35', 'pt36'] },
  // "Can I pay?" (de12), the conversation glue the scenes answer with (de14: Kein Problem, Alles klar, Ach so),
  // heute / morgen / jetzt (de08), einen / den and "Ich nehme den Bus" (de13), the hotel
  // desk and its form (de16, de17: the numbers to 100, spelling), the days and "von neun bis fünf" (de19),
  // trains (ab-, an-, umsteigen), the bakery and the market, directions, getting around (de23: mit dem Bus, zum
  // Arzt, vom Bahnhof, and the seit + dative that de30 uses), the doctor (de30), and clothes shopping (de38:
  // sizes, trying on, "too expensive"). Not de34 (wo / wohin with the table, the fridge, the kitchen and the
  // office: a unit about the home, which needs the flat and home units before it).
  de: { travel: ['de01', 'de02', 'de03', 'de04', 'de05', 'de06', 'de07', 'de08', 'de09', 'de12', 'de14', 'de13', 'de16', 'de17', 'de19', 'de20', 'de21', 'de22', 'de23', 'de30', 'de38'] },
};
