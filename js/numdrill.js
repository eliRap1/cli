// The generated numbers drill (W1-N, ROADMAP B7): levels, trials, answer checks and their record. Pure: no
// DOM, loads in Node.
//
// Why: numbers were a fixed handful of items (es06, es27), so a real café bill (3,50 €), a time on a
// timetable or a phone number said at speed was never trained. Here every trial is generated and said the way
// locals say it (js/numbers.js), in two directions:
//   · hear → digits ('hear'): the words are spoken — never the digits — and the learner keys the digits on a
//     keypad. 14:30, 14.30 and 1430 are the same answer.
//   · digits → words ('read'): the digits are shown and the learner says or types them in words. Any reading a
//     native uses is right (las dos y media, las catorce treinta). The literacy course (Russian) has only this
//     direction, typed and with no typo allowance: spelling number words is its point.
// Levels open with the course units that teach them (OPENS). A round is 20 trials; 90% or more in a full round
// moves the learner up to the next open level. Response times are shown, never turned into a score.
//
// Stored per course, outside FSRS (ROADMAP B7):
//   cs.ext.num[level] = { n, ok, ms, ts, d, up?, k }
//     n, ok: trials and right answers in the latest round; ms: its median response time of right answers;
//     ts: when it ended; d: its direction; up: a full round at 90% or more was done once (the next level is
//     offered from then on, and stays offered); k: rounds done at this level.

import { cardinal, numberWords, time, price, date, phone } from './numbers.js';
import { checkTyped, checkSpoken, words, fold } from './grade.js';
import { unitDone } from './listen.js';
import { dayStart, DAY } from './srs.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';

export const PKG = 'num';
export const LEVELS = ['n20', 'n100', 'big', 'price', 'time', 'date', 'phone'];
export const KIND = { n20: 'int', n100: 'int', big: 'int', price: 'price', time: 'time', date: 'date', phone: 'phone' };
export const DIRS = ['hear', 'read'];
// A round, and the share of it that moves the learner up (ROADMAP B7).
export const TRIALS = 20, PASS = 0.9;
// A passed level comes back as filler only when it was last practised this many days ago.
export const REVIEW_DAYS = 3;

// ── Which unit opens which level ─────────────────────────────────────────────
// Read from each course's units (unit id → what it teaches). A level opens when its unit is finished (every
// item met), and only once the plain numbers its readings use are open too (NEEDS). A unit that is not in the
// course yet (a later unit being written) keeps its level closed until it arrives; a level with no unit here is
// not offered in that course yet. A new course adds a row.
//   es: es06 numbers to 15 and the tens to 50, "tres cincuenta", "las tres y media"; es27 16–100, months and
//       dates; es42 hundreds, thousands, years; es46 the phone (its 3-2-2-2 reading needs the hundreds).
//   de: de06 to 12 and the tens to 50, "zwölf Euro fünfzig", "halb acht"; de17 13–99, hundert, a year, a phone
//       number; de21 zweihundert Gramm; de25 the months (planned: weather, months, seasons).
//   fr: fr06 teaches only 1–10, so 0–20 opens with fr10 (11–100, prices, the phone in pairs); fr14 times.
//   it, pt: the same shape — it11 / pt11 numbers to 100, prices, phone (pt11: meia for six); it15 / pt15 times.
//   ru (literacy, typed words): ru11 the soft sign (пять, семь, двадцать), ru15 double letters (одиннадцать)
//       and so every rule a number word needs; ru26 genitive plural (рублей, копеек, минут, часов);
//       ru45 numbers and dates in text. No phone level: its words are the 0–9,999 ones again, at length.
export const OPENS = {
  es: { n20: 'es06', n100: 'es27', big: 'es42', price: 'es06', time: 'es06', date: 'es27', phone: 'es46' },
  de: { n20: 'de06', n100: 'de17', big: 'de21', price: 'de06', time: 'de06', date: 'de25', phone: 'de17' },
  fr: { n20: 'fr10', n100: 'fr10', price: 'fr10', time: 'fr14', phone: 'fr10' },
  it: { n20: 'it11', n100: 'it11', price: 'it11', time: 'it15', phone: 'it11' },
  pt: { n20: 'pt11', n100: 'pt11', price: 'pt11', time: 'pt15', phone: 'pt11' },
  ru: { n20: 'ru11', n100: 'ru15', big: 'ru15', price: 'ru26', time: 'ru26', date: 'ru45' },
};
// The plain level whose numbers a level's readings use. A phone number is read digit by digit in Italy,
// Brazil and Germany, in pairs in France (00–99), in groups of three in Spain and Russia.
const NEEDS = { n20: null, n100: 'n20', big: 'n100', price: 'n20', time: 'n20', date: 'n100', phone: 'n20' };
const PHONE_NEEDS = { es: 'big', fr: 'n100', ru: 'big' };
const needOf = (course, level) => (level === 'phone' && PHONE_NEEDS[course.id]) || NEEDS[level];

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nat = (x, max = Infinity) => (Number.isFinite(x) && x > 0 ? Math.min(max, Math.floor(x)) : 0);

// The levels a course offers at all, in order (the literacy course has no phone level).
export const levelsFor = (course) => LEVELS.filter((lv) => !(course.script && lv === 'phone'));

// The unit that opens a level in this course, or null (not in the course, or not written yet).
export function unitFor(course, level) {
  const id = OPENS[course?.id]?.[level];
  return (id && course.unitById?.[id]) || null;
}

export function isOpen(course, cs, level, seen = new Set()) {
  if (!levelsFor(course).includes(level) || seen.has(level)) return false;
  const unit = unitFor(course, level);
  if (!unit || !cs || !unitDone(course, cs, unit.id)) return false;
  const need = needOf(course, level);
  return !need || isOpen(course, cs, need, new Set([...seen, level]));
}

// What keeps a level closed: the unit after which it opens — the last, in teaching order, of the unfinished
// units it and the numbers it needs wait for. null when one of them is not in the course (yet), or when the
// level is open.
export function opensAfter(course, cs, level) {
  if (!levelsFor(course).includes(level)) return null;
  const units = [];
  for (let lv = level, k = 0; lv && k < LEVELS.length; lv = needOf(course, lv), k++) units.push(unitFor(course, lv));
  if (units.some((u) => !u)) return null;
  return units.filter((u) => !unitDone(course, cs, u.id)).sort((a, b) => a.index - b.index).pop() || null;
}

// The record of a level: the latest round. null when never practised.
export function recordOf(cs, level) {
  const r = cs?.ext?.[PKG]?.[level];
  return isObj(r) && r.n > 0 ? r : null;
}
export const passed = (cs, level) => recordOf(cs, level)?.up === true;

// Every level of the course with its state, for the screen: { id, kind, unit, open, passed, rec }.
export function levels(course, cs) {
  return levelsFor(course).map((id) => ({ id, kind: KIND[id], unit: unitFor(course, id), open: isOpen(course, cs, id), passed: passed(cs, id), rec: recordOf(cs, id) }));
}

// The level to practise next: the first open one not passed yet ("move up at 90%"). null when every open level
// is passed, or none is open.
export function nextLevel(course, cs) {
  return levelsFor(course).find((lv) => isOpen(course, cs, lv) && !passed(cs, lv)) || null;
}
// Every open level passed: the one practised longest ago, when that was at least `days` days ago.
export function reviewLevel(course, cs, now = Date.now(), { days = REVIEW_DAYS } = {}) {
  const list = levelsFor(course).filter((lv) => isOpen(course, cs, lv) && passed(cs, lv) && (recordOf(cs, lv)?.ts || 0) <= now - days * DAY);
  return list.sort((a, b) => (recordOf(cs, a)?.ts || 0) - (recordOf(cs, b)?.ts || 0))[0] || null;
}

// The largest plain numbers open: what prices and times may use. 'n20' | 'n100' | 'big' | null.
export function plainKnown(course, cs) {
  return ['big', 'n100', 'n20'].find((lv) => isOpen(course, cs, lv)) || null;
}

// Directions on offer: the literacy course reads only; with the sound off there is nothing to hear.
export function dirsFor(course, { audio = true } = {}) {
  return course.script || !audio ? ['read'] : DIRS.slice();
}
// The direction of the next round at a level: hearing first, then the two in turn.
export function nextDir(course, cs, level, { audio = true } = {}) {
  const dirs = dirsFor(course, { audio });
  if (dirs.length === 1) return dirs[0];
  return recordOf(cs, level)?.d === 'hear' ? 'read' : 'hear';
}

// ── Generating a trial ───────────────────────────────────────────────────────
const pick = (list, rng) => list[Math.floor(rng() * list.length) % list.length];
const between = (a, b, rng) => a + Math.floor(rng() * (b - a + 1));
const digitsOf = (k, rng) => Array.from({ length: k }, () => between(0, 9, rng)).join('');

// Cents as prices end in real life. Never 1–9: how natives say "1,05" varies too much to drill one reading.
const CENTS = [0, 0, 10, 20, 25, 30, 40, 45, 50, 50, 60, 70, 75, 80, 90, 95, 99];
// Before 21–99 are taught: the tens the price units teach (es06, de06: veinte… cincuenta, zwanzig… fünfzig).
const EARLY_CENTS = [0, 0, 10, 20, 30, 40, 50, 50];
// Minutes said with numbers up to 20 in every language (y cuarto, menos veinte, Viertel vor, zehn vor…).
const EASY_MINUTES = [0, 0, 5, 10, 15, 15, 20, 30, 30, 40, 45, 45, 50, 55];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// A phone number as it is written in the country, and how its digits are made (mobile numbers mostly).
const PHONES = {
  es: { gen: (rng) => pick(['6', '6', '7', '9'], rng) + digitsOf(8, rng), show: (d) => `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}` },
  fr: { gen: (rng) => '0' + pick(['6', '6', '7', '1', '4', '9'], rng) + digitsOf(8, rng), show: (d) => d.match(/../g).join(' ') },
  it: { gen: (rng) => '3' + between(2, 9, rng) + digitsOf(8, rng), show: (d) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` },
  // (Brazil: a two-digit area code without 0, then 9 and eight digits)
  pt: { gen: (rng) => `${between(1, 9, rng)}${between(1, 9, rng)}9${digitsOf(8, rng)}`, show: (d) => `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` },
  // (as in de17: 0173 48 62 90)
  de: { gen: (rng) => '01' + pick(['5', '6', '7'], rng) + between(0, 9, rng) + digitsOf(6, rng), show: (d) => `${d.slice(0, 4)} ${d.slice(4, 6)} ${d.slice(6, 8)} ${d.slice(8)}` },
  ru: { gen: (rng) => '89' + digitsOf(9, rng), show: (d) => `${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}` },
};

// The value of a trial at a level. known: the plain level open ('n20' | 'n100' | 'big').
export function valueFor(level, course, rng = Math.random, known = 'big') {
  const id = course.id;
  switch (level) {
    case 'n20': return between(0, 20, rng);
    case 'n100': return rng() < 0.8 ? between(21, 99, rng) : between(0, 100, rng);
    case 'big': {
      const n = rng() < 0.45 ? between(100, 999, rng) : between(1000, 9999, rng);
      const r = rng();
      // (round numbers are commoner in life: rents, distances, prices)
      return r < 0.2 ? Math.floor(n / 100) * 100 : r < 0.5 ? Math.floor(n / 10) * 10 : n;
    }
    case 'price': {
      if (known === 'n20') return { e: between(1, 12, rng), c: pick(EARLY_CENTS, rng) };
      const r = rng();
      const e = r < 0.6 ? between(1, 20, rng) : r < 0.92 || known !== 'big' ? between(21, 99, rng) : between(100, 999, rng);
      return { e, c: e >= 100 ? pick([0, 0, 50, 90, 99], rng) : pick(CENTS, rng) };
    }
    case 'time': {
      const h = between(0, 23, rng);
      return { h, m: known === 'n20' || rng() < 0.6 ? pick(EASY_MINUTES, rng) : between(0, 59, rng) };
    }
    case 'date': {
      const m = between(1, 12, rng);
      return { d: between(1, MONTH_DAYS[m - 1], rng), m };
    }
    case 'phone': return (PHONES[id] || PHONES.es).gen(rng);
    default: return 0;
  }
}

// The value written as people write it in that country (shown in the reading direction and after an answer).
const NBSP = ' ';
export function shownOf(kind, value, lang = '') {
  const id = String(lang).slice(0, 2);
  const two = (x) => String(x).padStart(2, '0');
  switch (kind) {
    case 'int': return String(value);
    case 'price': {
      const amount = value.c ? `${value.e},${two(value.c)}` : String(value.e);
      if (id === 'pt') return `R$${NBSP}${value.c ? amount : `${value.e},00`}`;
      return `${amount}${NBSP}${id === 'ru' ? '₽' : '€'}`;
    }
    // (France writes 14 h 30)
    case 'time': return id === 'fr' ? `${value.h}${NBSP}h${value.m ? NBSP + two(value.m) : ''}` : `${value.h}:${two(value.m)}`;
    case 'date': return id === 'de' ? `${two(value.d)}.${two(value.m)}.` : id === 'ru' ? `${two(value.d)}.${two(value.m)}` : `${two(value.d)}/${two(value.m)}`;
    case 'phone': return (PHONES[id] || PHONES.es).show(value);
    default: return String(value);
  }
}

// ── Readings: what is said, and every reading accepted in words ─────────────
// Russian: one, two agree with a feminine noun (одна, две); the counting form is the usual reading of digits.
const ruFem = (w) => w.replace(/(^|\s)один$/, '$1одна').replace(/(^|\s)два$/, '$1две');
// German: 1100 is tausendhundert or tausendeinhundert, and also elfhundert (Duden); 2100 zweitausend(ein)hundert.
function deCardinals(n) {
  const main = cardinal(n, 'de');
  const out = [main, main.replace(/tausendhundert/, 'tausendeinhundert')];
  if (n >= 100 && n < 200) out.push('ein' + main);
  if (n >= 1000 && n < 2000) out.push('ein' + main, 'ein' + out[1]);
  if (n >= 1100 && n < 2000 && Math.floor(n / 100) % 10) out.push(`${cardinal(Math.floor(n / 100), 'de')}hundert${n % 100 ? cardinal(n % 100, 'de') : ''}`);
  return out;
}
export function intReadings(n, lang) {
  const id = String(lang).slice(0, 2);
  const main = cardinal(n, lang);
  if (!main) return [];
  if (id === 'ru') return [...new Set([main, ruFem(main)])];
  if (id === 'de') return [...new Set([...deCardinals(n), ...numberWords(n, lang)])];
  return [...new Set([main, ...numberWords(n, lang)])];
}

// Words people put before a time or a price ("son las dos", "à huit heures", "Das macht drei Euro"): an answer
// with them is right too. Only where they really go: Italian "alle due" takes the place of "le due".
const TIME_LEAD = {
  es: (r) => (r.startsWith('las ') ? ['son ' + r, 'a ' + r] : ['es ' + r, 'a ' + r]),
  fr: (r) => ['il est ' + r, 'à ' + r],
  de: (r) => ['es ist ' + r, 'um ' + r],
  it: (r) => (r.startsWith('le ') ? ['sono ' + r, 'al' + r] : r.startsWith("l'una") ? ['è ' + r, "all'" + r.slice(2)] : ['è ' + r, 'a ' + r]),
  pt: (r) => (/^(uma|meio-dia|meia-noite)\b/.test(r) ? ['é ' + r, (r.startsWith('meio') ? 'ao ' : 'à ') + r] : ['são ' + r, 'às ' + r]),
  ru: () => [],
};
const PRICE_LEAD = {
  es: ['son ', 'cuesta '], fr: ['ça fait ', 'ça coûte ', "c'est "], it: ['sono ', 'costa ', 'fa '],
  de: ['das macht ', 'das kostet ', 'macht '], pt: ['são ', 'custa ', 'é ', 'dá '], ru: [],
};
// A date without its article ("quince de mayo"), German in the accusative of a letter ("den dritten Mai"),
// Russian in the genitive ("первого января": on the first of January).
const DATE_MORE = {
  es: (r) => [r.replace(/^el /, '')], fr: (r) => [r.replace(/^le /, '')], it: (r) => [r.replace(/^(il |l')/, '')],
  de: (r) => (r.startsWith('am ') ? ['den ' + r.slice(3)] : []), pt: () => [],
  ru: (r) => [r.replace(/ое(?= \S+$)/, 'ого').replace(/тье(?= \S+$)/, 'тьего')],
};

// Phone numbers: what numbers.js says, and in German also the dialling code digit by digit and the rest in
// pairs, as de17 teaches ("null eins sieben drei, achtundvierzig, zweiundsechzig, neunzig").
export function phoneReadings(ds, lang) {
  const id = String(lang).slice(0, 2);
  const out = phone(ds, lang);
  if (id === 'de' && ds.length > 4 && (ds.length - 4) % 2 === 0) {
    const tail = phone(ds.slice(4), 'de');
    out.push(`${phone(ds.slice(0, 4), 'de')[0]}, ${tail[tail.length - 1]}`);
  }
  return [...new Set(out)];
}

// Readings of a value: { all, core, say } — all are accepted in words; core are the readings themselves (what
// the answer screen shows, without the lead words); say lists the ones a voice may speak, the everyday one
// first. For a time, plainAt is the index of the 24-hour reading (las catorce treinta).
export function readingsOf(kind, value, lang) {
  const id = String(lang).slice(0, 2);
  switch (kind) {
    case 'int': { const all = intReadings(value, lang); return { all, core: all, say: all.slice(0, 1) }; }
    case 'price': {
      const r = price(value.e, value.c, lang);
      // (at the till: the full reading or the short one — tres cincuenta, drei fünfzig, три пятьдесят. French
      // "et … centimes" is the formal one, so not spoken.)
      const say = id === 'fr' ? r.slice(0, 1) : r.slice(0, 2);
      return { all: [...new Set([...r, ...r.flatMap((x) => (PRICE_LEAD[id] || []).map((l) => l + x))])], core: r, say };
    }
    case 'time': {
      const r = time(value.h, value.m, lang);
      return { all: [...new Set([...r, ...r.flatMap((x) => (TIME_LEAD[id] || (() => []))(x))])], core: r, say: r, plainAt: r.length - 1 };
    }
    case 'date': {
      const r = date(value.d, value.m, lang);
      return { all: [...new Set([...r, ...r.flatMap((x) => (DATE_MORE[id] || (() => []))(x))])].filter(Boolean), core: r, say: r.slice(0, 1) };
    }
    case 'phone': {
      const r = phoneReadings(value, lang);
      // (Spain: grouped or digit by digit; Germany: digit by digit, or the code then pairs once 21–99 are known)
      const say = id === 'es' ? r.slice(0, 2) : id === 'de' ? [r[0], r[r.length - 1]] : r.slice(0, 1);
      return { all: r, core: r, say };
    }
    default: return { all: [], core: [], say: [] };
  }
}

// Noon and midnight said by name: the hour is exact (mediodía is 12:00, never 0:00).
const NAMED_HOUR = /mediod|medianoche|\bmidi\b|minuit|mezzogiorno|mezzanotte|meio-dia|meia-noite|mitternacht|полдень|полночь/i;

// One trial: { level, kind, dir, value, key, shown, say, twelve, answers, core }. say: the words spoken (hear
// direction); twelve: the spoken reading names the hour on the 12-hour clock, so 2:30 and 14:30 both answer
// it; answers: every reading accepted in words; core: the readings to show, the spoken one first.
export function makeTrial(level, course, { rng = Math.random, known = 'big', dir = 'hear' } = {}) {
  const kind = KIND[level];
  const lang = course.lang;
  const value = valueFor(level, course, rng, known);
  const { all, core, say, plainAt } = readingsOf(kind, value, lang);
  let spoken = say[0] || '';
  let twelve = false;
  if (kind === 'time') {
    // The everyday reading mostly; the timetable one (las catorce treinta) once 21–59 are known.
    const usePlain = known !== 'n20' && rng() < 0.3;
    spoken = usePlain ? say[plainAt] : say[0];
    twelve = !(usePlain && value.h > 12) && !NAMED_HOUR.test(spoken);
  } else if (say.length > 1) {
    // German phone pairs only once 21–99 are known
    const usable = kind === 'phone' && course.id === 'de' && known === 'n20' ? say.slice(0, 1) : say;
    spoken = usable[Math.floor(rng() * usable.length) % usable.length];
  }
  const shownFirst = spoken ? [spoken, ...core.filter((x) => x !== spoken)] : core;
  return { level, kind, dir, value, key: keyOf(kind, value), shown: shownOf(kind, value, lang), say: spoken, twelve, answers: all, core: shownFirst };
}

export const keyOf = (kind, v) => (kind === 'price' ? `${v.e},${v.c}` : kind === 'time' ? `${v.h}:${v.m}` : kind === 'date' ? `${v.d}/${v.m}` : String(v));

// A round: n trials of a level, never the same value twice (as far as the level has values).
export function makeRound(level, course, cs, { n = TRIALS, rng = Math.random, dir = 'hear' } = {}) {
  const known = plainKnown(course, cs) || 'n20';
  const out = [], seen = new Set();
  for (let tries = 0; out.length < n && tries < n * 30; tries++) {
    const tr = makeTrial(level, course, { rng, known, dir });
    if (!tr.say && dir === 'hear') continue;
    if (seen.has(tr.key) && tries < n * 20) continue;
    seen.add(tr.key);
    out.push(tr);
  }
  return out;
}

// ── Checking an answer in digits (hear → keypad) ────────────────────────────
const SPACES = /[\s  ]+/g;
// A whole number: 2500, 2.500, 2,500 or 2 500 (a thousands mark only before exactly three digits).
export function parseInt10(s) {
  const t = String(s ?? '').trim().replace(SPACES, ' ');
  if (/^\d{1,6}$/.test(t)) return Number(t);
  if (/^\d{1,3}(?:[., ]\d{3})+$/.test(t)) return Number(t.replace(/\D/g, ''));
  return null;
}
// A price, as typed: 3,50 · 3.50 · 3,5 · 3€50 · 12 · R$ 3,50 — or "350" for 3,50 (see priceMatches).
export function parsePrice(s) {
  let t = String(s ?? '').toLowerCase().replace(SPACES, ' ').trim();
  t = t.replace(/(\d)\s*(?:€|₽|eur)\s*(\d)/, '$1,$2').replace(/r\$|€|₽|euros?|eur|reais|real|руб\.?|коп\.?/g, ' ').trim();
  const m = /^(\d{1,6})(?:\s*[.,]\s*(\d{1,2}))?$/.exec(t);
  if (!m) return null;
  return { e: Number(m[1]), c: m[2] ? (m[2].length === 1 ? Number(m[2]) * 10 : Number(m[2])) : 0, bare: !m[2] };
}
// A clock time: 14:30 · 14.30 · 14,30 · 14h30 · 14 h 30 · 14 30 · 1430 · 230 · 14 · 14h.
export function parseTime(s) {
  const t = String(s ?? '').toLowerCase().replace(/uhr|heures?|horas?|ч\.?/g, ' ').replace(SPACES, ' ').trim();
  let m = /^(\d{1,2}) ?(?:[:.,h]|\s) ?(\d{2})$/.exec(t);
  let h, min;
  if (m) { h = +m[1]; min = +m[2]; }
  else if ((m = /^(\d{1,2}) ?h?$/.exec(t))) { h = +m[1]; min = 0; }
  else if ((m = /^(\d{3,4})$/.exec(t))) { h = Math.floor(+m[1] / 100); min = +m[1] % 100; }
  else return null;
  return h <= 24 && min <= 59 ? { h, m: min } : null;
}
// A date, day first: 15/5 · 15.05. · 15-5 · 15 5 · 1505.
export function parseDate(s) {
  const t = String(s ?? '').trim().replace(SPACES, ' ');
  const m = /^(\d{1,2}) ?[./\- ] ?(\d{1,2})\.?$/.exec(t) || /^(\d{2})(\d{2})$/.exec(t);
  if (!m) return null;
  const d = +m[1], mo = +m[2];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= MONTH_DAYS[mo - 1] + (mo === 2 ? 1 : 0) ? { d, m: mo } : null;
}

const sameHour = (a, b) => a % 24 === b % 24;
// Is a parsed answer the trial's value? A time said on the 12-hour clock (las dos y media) is 2:30 or 14:30.
export function matches(trial, got) {
  if (got == null) return false;
  const v = trial.value;
  switch (trial.kind) {
    case 'int': return got === v;
    case 'price':
      // ("350" for 3,50: the comma left out on the keypad; only when it cannot mean anything else)
      return (got.e === v.e && got.c === v.c) || (!!got.bare && v.c > 0 && got.e >= 100 && Math.floor(got.e / 100) === v.e && got.e % 100 === v.c);
    case 'time': return got.m === v.m && (sameHour(got.h, v.h) || (trial.twelve && got.h % 12 === v.h % 12));
    case 'date': return got.d === v.d && got.m === v.m;
    case 'phone': return got === v;
    default: return false;
  }
}

export function parseFor(kind, input) {
  switch (kind) {
    case 'int': return parseInt10(input);
    case 'price': return parsePrice(input);
    case 'time': return parseTime(input);
    case 'date': return parseDate(input);
    case 'phone': { const d = String(input ?? '').replace(/\D/g, ''); return d || null; }
    default: return null;
  }
}

export const checkDigits = (trial, input) => matches(trial, parseFor(trial.kind, input));

// ── Checking an answer in words (digits → said or typed) ────────────────────
// Phone numbers in words may be grouped any way (zéro six, douze… or zéro six un deux…): the words are read
// back into digits, number by number, and any grouping that gives the number is right.
const dicts = new Map();
function wordDict(lang) {
  const id = String(lang).slice(0, 2);
  if (dicts.has(id)) return dicts.get(id);
  const map = new Map();
  let longest = 1;
  const add = (w, n) => {
    const k = words(w, lang).split(' ').map((x) => fold(x, lang)).join(' ');
    if (!k || map.has(k)) return;
    map.set(k, String(n));
    longest = Math.max(longest, k.split(' ').length);
  };
  for (let n = 0; n < 1000; n++) for (const w of [cardinal(n, lang), ...numberWords(n, lang)]) if (w) add(w, n);
  // (Brazil says meia for six; German phones zwo for two)
  if (id === 'pt') add('meia', 6);
  if (id === 'de') add('zwo', 2);
  const d = { map, longest };
  dicts.set(id, d);
  return d;
}
export function wordsToDigits(text, target, lang) {
  const { map, longest } = wordDict(lang);
  const toks = words(text, lang).split(' ').filter(Boolean).map((x) => fold(x, lang));
  if (!toks.length) return false;
  const memo = new Map();
  const go = (i, j) => {
    if (i === toks.length) return j === target.length;
    const key = i * 1000 + j;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    for (let k = 1; k <= longest && i + k <= toks.length && !ok; k++) {
      const phrase = toks.slice(i, i + k).join(' ');
      const ds = /^\d+$/.test(phrase) ? phrase : map.get(phrase);
      if (ds && target.startsWith(ds, j)) ok = go(i + k, j + ds.length);
    }
    memo.set(key, ok);
    return ok;
  };
  return go(0, 0);
}

// A typed answer in words. { ok, result, best, note? } — result as js/grade.js gives it ('ok', 'accent',
// 'typo', 'spelling', 'wrong'), or 'digits' when the number was typed in digits. Outside the literacy course a
// finger slip or a sound-alike spelling is still right (the point is the number; the spelling is shown);
// in it (script), only the exact spelling is (accents aside).
const COMPOUND = /^(de|it)/; // number words written as one word
export function checkWords(trial, input, course) {
  const lang = course.lang;
  const text = String(input ?? '').trim();
  if (!text) return { ok: false, result: 'wrong', best: trial.answers[0] };
  if (/\d/.test(text)) return { ok: false, result: 'digits', best: trial.answers[0] };
  const script = !!course.script;
  // (the course's words, so that a real word — cuarto for cuatro — is never taken for a slip of the finger)
  const r = checkTyped(text, trial.answers, { lang, lexicon: course.lexicon || null, typos: !script, pronouns: false, polite: false, digits: false });
  const right = ['ok', 'accent'].concat(script ? [] : ['typo', 'spelling']);
  if (right.includes(r.result)) return { ok: true, result: r.result, best: r.best };
  if (trial.kind === 'phone' && wordsToDigits(text, trial.value, lang)) return { ok: true, result: 'ok', best: text };
  // vier und dreißig, trenta tre: the right number, written apart (German and Italian write it as one word)
  if (!script && COMPOUND.test(lang)) {
    const glued = fold(words(text, lang).replace(/ /g, ''), lang);
    const hit = trial.answers.find((a) => fold(words(a, lang).replace(/ /g, ''), lang) === glued);
    if (hit) return { ok: true, result: 'spelling', best: hit };
  }
  return { ok: false, result: r.result === 'spelling' || r.result === 'typo' ? 'wrong' : r.result, best: r.best || trial.answers[0] };
}

// A spoken answer: the recogniser's guesses. Recognisers write numbers as digits ("14:30", "3,50 €",
// "06 12 34 56 78"): those are read back and compared as numbers. Words are checked with checkSpoken against
// every reading. (Not with anyNumber: that option makes every number the same, which is right for "Tengo 34
// años" and wrong for a numbers drill.)
export function checkSaid(trial, transcripts, course) {
  const lang = course.lang;
  const list = (transcripts || []).filter((x) => typeof x === 'string' && x.trim());
  // (said from the digits, any reading is right: a recogniser's "2:30" for "las dos y media" answers 14:30)
  const anyClock = { ...trial, twelve: true };
  for (const said of list) {
    if (!/\d/.test(said)) continue;
    if (matches(anyClock, digitsInSpeech(trial.kind, said))) return { ok: true, heard: said };
    if (trial.kind === 'phone' && wordsToDigits(said, trial.value, lang)) return { ok: true, heard: said };
  }
  const r = checkSpoken(list, trial.answers, lang, null, { pronouns: false });
  if (r.ok) return r;
  if (trial.kind === 'phone' && list.some((x) => wordsToDigits(x, trial.value, lang))) return { ok: true, heard: list.find((x) => wordsToDigits(x, trial.value, lang)) };
  return { ok: false, heard: list[0] || '' };
}
// The number a recogniser wrote in digits, inside whatever words came with it ("son las 14:30", "3,50 €").
// Only a transcript that holds that one number in digits: "las 2 y media" or "25 30" is left to the words
// check, where every word counts (a lone "2" must not pass for 2:30, nor "25 30" for 25).
export function digitsInSpeech(kind, said) {
  const s = String(said);
  const runs = s.match(/\d+(?:[.,:h]\d+)*/g) || [];
  let m;
  switch (kind) {
    case 'int': {
      const one = s.match(/\d{1,3}(?:[., ]\d{3})+(?!\d)|\d+/g) || [];
      return one.length === 1 ? parseInt10(one[0]) : null;
    }
    case 'price':
      if (runs.length === 1) return parsePrice(runs[0]);
      // "3 € 50", "3 euros 50"
      return runs.length === 2 && (m = /^\D*(\d+)\s*(?:€|₽|euros?|euro|reais|real|рубл\S*)\s*(\d{1,2})\b/i.exec(s)) ? parsePrice(`${m[1]},${m[2]}`) : null;
    case 'time': return runs.length === 1 && (m = /(\d{1,2})[:.h](\d{2})/.exec(s)) ? parseTime(`${m[1]}:${m[2]}`) : null;
    case 'date': {
      const d = s.match(/\d+(?:[./-]\d+)*/g) || [];
      return d.length === 1 && (m = /(\d{1,2})[./-](\d{1,2})/.exec(d[0])) ? parseDate(m[0]) : null;
    }
    case 'phone': return /[\p{L}]/u.test(s.replace(/\d/g, '').replace(/[\s()+\-./,]/g, '')) ? null : s.replace(/\D/g, '') || null;
    default: return null;
  }
}

// ── The record ───────────────────────────────────────────────────────────────
export const median = (list) => {
  const xs = (list || []).filter((x) => Number.isFinite(x) && x >= 0).sort((a, b) => a - b);
  if (!xs.length) return 0;
  const k = xs.length >> 1;
  return Math.round(xs.length % 2 ? xs[k] : (xs[k - 1] + xs[k]) / 2);
};
// A round of n trials with ok right moves the learner up: a full round (20) at 90% or more.
export const movesUp = (n, ok) => n >= TRIALS && ok >= PASS * n - 1e-9;

export function numBox(cs) {
  const ext = (cs.ext ||= {});
  if (!isObj(ext[PKG])) ext[PKG] = {};
  return ext[PKG];
}

// Records a round. Returns { rec, prev, up (passed now for the first time), passedRound, xp }.
export function finishRound(cs, level, { n = 0, ok = 0, ms = 0, dir = 'hear' } = {}, now = Date.now()) {
  n = nat(n, 200);
  ok = Math.min(n, nat(ok));
  const prev = recordOf(cs, level);
  if (!n || !LEVELS.includes(level)) return { rec: prev, prev, up: false, passedRound: false, xp: 0 };
  const passedRound = movesUp(n, ok);
  const rec = { n, ok, ms: Number.isFinite(ms) && ms > 0 ? Math.round(Math.min(ms, 600000)) : 0, ts: now, d: DIRS.includes(dir) ? dir : 'hear', k: (prev?.k || 0) + 1 };
  if (prev?.up || passedRound) rec.up = true;
  numBox(cs)[level] = rec;
  // (points as for a sounds round: one, and one more for every five right)
  return { rec, prev, up: passedRound && !prev?.up, passedRound, xp: 1 + Math.floor(ok / 5) };
}

// Repairs cs.ext.num on every load and backup import (js/registry.js): known levels only, numbers in range.
export function cleanNum(raw) {
  if (!isObj(raw)) return undefined;
  const out = {};
  for (const lv of LEVELS) {
    const r = raw[lv];
    if (!isObj(r)) continue;
    const n = nat(r.n, 200);
    if (!n) continue;
    const rec = { n, ok: Math.min(n, nat(r.ok)), ms: nat(r.ms, 600000), ts: Number.isFinite(r.ts) && r.ts > 0 ? r.ts : 0, d: DIRS.includes(r.d) ? r.d : 'hear', k: Math.max(1, nat(r.k, 1e6)) };
    if (r.up === true) rec.up = true;
    out[lv] = rec;
  }
  return out;
}

// A round was done today at some level of this course.
export const doneToday = (cs, now = Date.now()) => LEVELS.some((lv) => (recordOf(cs, lv)?.ts || 0) >= dayStart(now));

// ── The filler slot (js/registry.js) ─────────────────────────────────────────
// About 5 s a trial heard and keyed, 9 s a trial said or typed in words; a phone number takes twice as long.
export function estimateMs(level, dir = 'hear', n = TRIALS) {
  return n * (dir === 'hear' ? 5000 : 9000) * (level === 'phone' ? 2 : 1);
}
export const stepFor = (level, dir, n = TRIALS) => ({ kind: 'numbers', level, dir, n, ms: estimateMs(level, dir, n), maxMs: 2 * estimateMs(level, dir, n) });

// When the day's plan has run out (after connected listening): one round a day, at the level to move up from,
// or — every open level passed — the one practised longest ago (three days or more). Hearing first, then the
// two directions in turn; with the sound off, only reading.
export function fillNumbers(ctx) {
  const { course, cs, now = Date.now(), tog = null } = ctx || {};
  if (!course || !cs || doneToday(cs, now)) return null;
  if ((ctx.steps || []).some((s) => s?.kind === 'numbers')) return null;
  const level = nextLevel(course, cs) || reviewLevel(course, cs, now);
  if (!level) return null;
  return stepFor(level, nextDir(course, cs, level, { audio: !(tog && tog.audio === false) }));
}

export const NUM_SLOT = { priority: 20, maxShare: 0.2, fill: fillNumbers };

// Registers the slot and the sanitizer once (js/views/numbers.js at app start; tests and simulations).
let registered = false;
export function registerNumbers() {
  if (registered) return;
  registered = true;
  registerSlot('numbers', NUM_SLOT);
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanNum);
}
