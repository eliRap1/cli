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
// items): six to nine weeks at 20 minutes a day, sixteen to twenty-three weeks at 10 (the kit's forward run of the
// engine, November 2026); the trip estimate on Home says what a date needs.
//
// Moving there (live, German and French: offered only where a course has the track, js/kit.js goalsFor): settling
// in — forms and appointments, where you live, work, the shops, the doctor, the phone, the neighbours. Built the
// same way: the units for living there, picked by their titles and targets, and every unit their words need (js/kit.js
// unitNeeds, the measure "Learn this unit next" uses), in the course's order. Both courses put those situations in
// their second half, so the track is most of the course's first three quarters (29 units, 387–388 items before the
// units written for it: about forty weeks at 10 minutes a day, sixteen to seventeen at 20, by the same forward run,
// where the travel tracks of these two courses took 26–29 and 11). Each now ends with three units written for moving
// there — de41-de43 (Anmeldung, bank account, insurance and contracts: 32 units, 432 items) and fr41-fr43 (renting a
// flat, bank account, mairie and préfecture: 34 units, 462 items): what it leaves for later is the weather, the weekend, the invitations, trains and
// restaurants. Goals without a track here (family and friends, work, reading and writing) keep the course order,
// which already starts with talking about yourself and the people around you.
export default {
  // ROADMAP B25's list (es61: the bar, moved forward; es59: loss, theft and emergencies), with the units whose words
  // its units use and whose scenes a trip needs: es03 (qué, muy bien, está), es05 (tengo, necesito), es12 (puedo,
  // tarjeta), es22, es30, es43 and es47 (making an appointment). 20 units, 284 items. Nine of the sixteen scenes open
  // on it, each once every unit it waits for is taught: the café, the way, the neighbourhood, the restaurant, the
  // bar, the hotel, the pharmacy, the appointment and the police (tests/kit.test.mjs). Not yet: the train (es25,
  // es27), the taxi (es28, es48), the phone call (es24) and the shop (es51), which would take six more units.
  es: { travel: ['es01', 'es02', 'es03', 'es04', 'es05', 'es06', 'es61', 'es07', 'es08', 'es12', 'es15', 'es20', 'es22', 'es29', 'es30', 'es34', 'es43', 'es46', 'es47', 'es59'] },
  // Hello, who I am, how are you and the greetings and thanks (fr31: Excusez-moi, Désolé, Bonne journée),
  // ordering and having, numbers and prices, being understood, asking the way, help with understanding, the
  // numbers to 100 (fr10), questions (fr12), days and times (fr14), "is there a…?", the bakery and the market,
  // "can I pay by card?", getting around, a doctor; then what staff say and paying (fr32), the train (fr33), the
  // hotel (fr34), the phone (fr35) and an emergency (fr36). (The market and restaurant scenes open on it: they ask
  // nothing of fr16, fr17 or fr19, which it skips.)
  fr: {
    travel: ['fr01', 'fr02', 'fr03', 'fr31', 'fr04', 'fr05', 'fr06', 'fr07', 'fr08', 'fr09', 'fr10', 'fr12', 'fr14', 'fr20', 'fr21', 'fr22', 'fr23', 'fr24', 'fr32', 'fr33', 'fr34', 'fr35', 'fr36'],
    // Moving there: where you live (fr07, fr12), spelling a name and a phone number for the forms (fr09, fr10), days
    // and times for appointments (fr14), "do you like it here?" (fr15: every newcomer is asked; lunch with the
    // in-laws, fr-famille, opens with it), the pharmacy, the shops and paying (fr20–fr22), getting around (fr23),
    // the doctor (fr24), the neighbours (fr31's Bonne journée, fr26's invitations), your day and your work (fr27:
    // tu or vous, "on se tutoie ?"), what isn't working and what is missing (fr34: the wifi, the keys) and the phone
    // (fr35); with the units their words need (kit.js unitNeeds: the past of fr17 and fr19, fr25's le / la, fr16's
    // conversation words). At the end, the flat, the bank and the offices (fr41–fr43: the rent, the deposit and the
    // lease; the account, the RIB and the card; appointments, forms and dates), with the two units their words need
    // that the rest of the track does not hold: a lost passport and the police (fr36) and polite requests (fr39: bien
    // sûr, vous pourriez…). 34 units, 462 items. Nine of the eleven scenes open on it — not the restaurant (fr32) or
    // the police station (fr30, fr36: it waits for fr30's story-telling past too).
    live: ['fr01', 'fr02', 'fr03', 'fr31', 'fr04', 'fr05', 'fr06', 'fr07', 'fr08', 'fr09', 'fr10', 'fr11', 'fr12', 'fr13', 'fr14', 'fr15', 'fr16', 'fr17', 'fr19', 'fr20', 'fr21', 'fr22', 'fr23', 'fr24', 'fr25', 'fr26', 'fr27', 'fr34', 'fr35', 'fr36', 'fr39', 'fr41', 'fr42', 'fr43'],
  },
  // As French, plus the polite Lei used with strangers (it09) and a table for two (it14); what you like (it16:
  // "Le piace l'Italia?", the question every visitor is asked — and the piace and ballare of it17's conversation),
  // conversation glue and what happened yesterday (it17, it18: Davvero? Ma dai!, Ieri ho…; the texts of it16–it18
  // open on the track, and it36 tells what went wrong in it18's past tense: Ho perso il passaporto); the greetings
  // pack (it31: Salve, Buona giornata, Permesso?), and at the end the bar (it32), trains and strikes (it33), the
  // hotel (it34), the phone (it35) and something gone wrong (it36).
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
  de: {
    travel: ['de01', 'de02', 'de03', 'de04', 'de05', 'de06', 'de07', 'de08', 'de09', 'de12', 'de14', 'de13', 'de16', 'de17', 'de19', 'de20', 'de21', 'de22', 'de23', 'de30', 'de38'],
    // Moving there: the form (de17: name, year of birth, phone number, spelling), work and working hours (de18,
    // de19), the market and the bakery (de21), the way and polite instructions with Sie (de22), where you live and
    // since when (de23), the flat and the landlord (de24), errands (de26), the shop assistant, the flat and offering
    // help (de29), the doctor (de30), an appointment by phone (de31), asking an official politely (de33: Wissen Sie,
    // wo…? Können Sie mir sagen…?) and where things are at home (de34); with the units their words need (kit.js
    // unitNeeds: de15's past, de20's trains, de11's family words) and de13's einen / den, as on the travel track.
    // Then the three units written for this goal: registering at the Bürgeramt (de41: dates and floors), opening a
    // bank account (de42: Kann man…?) and insurance, contracts and letters (de43: seit / ab / bis) — each needs only
    // units before it on the track (kit.js unitNeeds). Not the weather, the weekend or the invitations (de25, de27,
    // de37, de39): they follow. Nine of the ten scenes open on it — all but the invitation (de34, de37, de39).
    live: ['de01', 'de02', 'de03', 'de04', 'de05', 'de06', 'de07', 'de08', 'de09', 'de12', 'de14', 'de15', 'de11', 'de13', 'de16', 'de17', 'de18', 'de19', 'de20', 'de21', 'de22', 'de23', 'de24', 'de26', 'de29', 'de30', 'de31', 'de33', 'de34',
      'de41', 'de42', 'de43'],
  },
};
