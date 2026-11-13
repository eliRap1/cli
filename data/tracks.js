// Teaching orders for a goal the learner chose (ROADMAP B25; data/FORMAT.md "tracks"). Owned by the goal
// package (W1-K), so that a track can be set without editing the course files that other packages are filling.
//
// { courseId: { goal: [unitId, …] } } — the units to teach first, in this order; every unit left out follows
// in the course's usual order (engine unitOrder, which reads cs.track). Unit ids only, each once; they must
// exist (tests/kit.test.mjs checks it). A `tracks` field in the course file itself wins for the same goal:
// the content package knows its units best.
//
// Travel: getting by on a trip — greeting and saying who you are, ordering, numbers and prices, asking again
// when you did not understand, finding the way, shopping, transport, and saying what hurts. Kept to roughly a
// dozen units (150–200 items), so that it is reachable in weeks rather than months at 10–15 minutes a day.
// A unit pulled forward still uses some words of the units it skips; the explanations and first meetings
// carry them (judgement). Within a track the units keep the course's order (only the Spanish list, the
// roadmap's, moves one unit forward): a unit put before the one that teaches its words gains nothing. Goals without a track here (family and friends, work, reading and writing) keep the
// course order, which already starts with talking about yourself and the people around you.
export default {
  // ROADMAP B25, as listed there (es59: loss, theft and emergencies).
  es: { travel: ['es01', 'es02', 'es04', 'es06', 'es61', 'es07', 'es08', 'es15', 'es20', 'es29', 'es34', 'es46', 'es59'] },
  // Hello, who I am, ordering and having, numbers and prices, being understood, asking the way, help with
  // understanding, the bakery and the market, "is there a…?", getting around, "can I pay by card?", and a doctor.
  fr: { travel: ['fr01', 'fr02', 'fr04', 'fr05', 'fr06', 'fr07', 'fr08', 'fr09', 'fr20', 'fr21', 'fr22', 'fr23', 'fr24'] },
  // As French, plus the polite Lei used with strangers (it09) and a table for two (it14).
  it: { travel: ['it01', 'it02', 'it04', 'it05', 'it06', 'it07', 'it08', 'it09', 'it10', 'it14', 'it21', 'it22', 'it23', 'it24', 'it25'] },
  // Brazil: ordering politely (pt10), "tem…?" (pt20), "can I…?" (pt21), the market, getting around, a doctor.
  pt: { travel: ['pt01', 'pt02', 'pt04', 'pt06', 'pt07', 'pt08', 'pt09', 'pt10', 'pt20', 'pt21', 'pt22', 'pt23', 'pt24'] },
  // "Can I pay?" (de12), the hotel desk, trains (ab-, an-, umsteigen), the bakery and the market, directions,
  // getting around (de23: mit dem Bus, zum Arzt, vom Bahnhof, and the seit + dative that de30 uses), the doctor
  // (de30), and clothes shopping (de38: sizes, trying on, "too expensive").
  de: { travel: ['de01', 'de02', 'de04', 'de05', 'de06', 'de07', 'de09', 'de12', 'de16', 'de20', 'de21', 'de22', 'de23', 'de30', 'de38'] },
};
