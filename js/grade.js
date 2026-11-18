// Answer checking for typed and spoken responses.

import { numberWords } from './numbers.js';
import { withPunct } from './punct.js';

const PUNCT = /[¿¡?!.,;:"«»„“”‚()[\]…—–\-/\u2063]/g;
const APOS = /['’‘`´]/g;

function lower(s, lang) {
  let out = String(s ?? '');
  // Russian display forms carry stress marks; elsewhere a combining acute is a real accent (si + ́ = sí).
  if (lang.startsWith('ru')) out = out.replace(/́/g, '');
  out = out.normalize('NFC').toLowerCase();
  if (lang.startsWith('ru')) out = out.replace(/ё/g, 'е');
  // German "gern" and "gerne" are the same word.
  if (lang.startsWith('de')) out = out.replace(/\bgerne\b/g, 'gern');
  return out;
}
const tidy = (s) => s.replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();

// The same few thousand answers of a course are written out in these forms again for every answer checked (a
// scene's turn lists hundreds, each heard in several readings): each form is made once and kept. (Pure functions
// of their text and language; the store is emptied when it grows large.)
const MEMO_MAX = 40000;
function memo(fn) {
  const byLang = new Map();
  return (s, lang = '') => {
    if (typeof s !== 'string' || typeof lang !== 'string') return fn(s, lang);
    // (keyed by the text itself, one store per language: a text met again is the same string, its hash known)
    let kept = byLang.get(lang);
    if (!kept) byLang.set(lang, (kept = new Map()));
    let v = kept.get(s);
    if (v === undefined) {
      if (kept.size >= MEMO_MAX) kept.clear();
      kept.set(s, (v = fn(s, lang)));
    }
    return v;
  };
}

// Apostrophes vanish: "m'appelle" = "mappelle". Used for exact matches, where a missing apostrophe
// is forgiven, and for looking a single word up.
export const normalize = memo((s, lang = '') => tidy(lower(s, lang).replace(APOS, '')));

// Apostrophes separate words: "m'appelle" = "m appelle", "dov'è" = "dov è". Used for every looser
// comparison, so an elided word can never fuse with its neighbour into what looks like one long word
// with a small slip in it ("dove" for "dov'è" has lost its verb; "t'appelle" is another pronoun).
export const words = memo((s, lang = '') => tidy(lower(s, lang).replace(APOS, ' ')));

// Looser form used to detect "right word, missing accent".
export const fold = memo((s, lang = '') => {
  if (lang.startsWith('de')) {
    return s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  if (lang.startsWith('ru')) return s;
  // œ and æ are o+e and a+e joined, not letters of their own: "soeur" is "sœur" typed on a keyboard that has no œ.
  return s.replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae').replace(/Æ/g, 'AE')
    .replace(/ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'ñ');
});

// Optimal string alignment distance (Levenshtein + adjacent transposition).
// cap: only a distance below it is wanted — the work stops as soon as the distance cannot be below it, and some
// number ≥ cap comes back (the smallest value of a row never falls from one row to the next, and the distance is
// at least it). The closest of many answers is found so without measuring the far ones in full.
export function distance(a, b, cap = Infinity) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  if (Math.abs(m - n) >= cap) return Math.abs(m - n);
  let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let low = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < low) low = v;
    }
    if (low >= cap) return low;
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

// Subject pronouns the verb already expresses. A target that contains one may be answered without it
// ("¿Y tú quién eres?" → "¿Y quién eres?") — but only where it really is the subject of a verb that
// follows: at the head of its clause (after at most a linking word), with at least two more words after
// it. So "Marta y yo vamos", "¿Y tú, Luis?", "Yo tampoco" and "con noi" keep their pronoun.
const PRONOUNS = { es: ['yo', 'tú', 'nosotros', 'nosotras'], it: ['io', 'tu', 'noi'], pt: ['eu', 'nós', 'você'], ru: ['я', 'ты', 'мы', 'вы'] };
// Brazilians drop "você" before a verb even when only the verb is left ("Entende?", "Quer água?").
const SHORT_DROP = { pt: ['você'] };
const LINKS = { es: ['y', 'e', 'o', 'pero'], it: ['e', 'o', 'ma'], pt: ['e', 'ou', 'mas'], ru: ['и', 'а', 'но'] };

// The other direction: a subject pronoun the target leaves out but the learner added ("¿Tú quieres
// agua?" for "¿Quieres agua?") is right too — as long as it is the person the prompt asks about, so
// "yo vamos" for "we are going" is still wrong.
const ADDED = {
  es: { I: ['yo'], you: ['tú', 'usted'], we: ['nosotros', 'nosotras'] },
  it: { I: ['io'], you: ['tu', 'lei'], we: ['noi'] },
  pt: { I: ['eu'], you: ['você', 'tu'], we: ['nós'] },
  ru: { I: ['я'], you: ['ты', 'вы'], we: ['мы'] },
};
// Whether an added pronoun can be the subject here: of the register the prompt asks for (not usted for
// "(informal)"), not before "me gusta" (yo me gusta is wrong: a mí me gusta), and agreeing with the verb
// that follows it (not "usted tienes", "вы делаешь").
const FORMAL_YOU = { es: ['usted'], it: ['lei'], ru: ['вы'], pt: [] };
const INFORMAL_YOU = { es: ['tú'], it: ['tu'], ru: ['ты'], pt: ['tu'] };
const SKIP = {
  es: ['no', 'me', 'te', 'se', 'nos', 'os', 'lo', 'la', 'los', 'las', 'le', 'les', 'ya', 'también', 'tampoco', 'nunca', 'siempre', 'ahora', 'aquí', 'hoy', 'todavía', 'aún'],
  it: ['non', 'mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'ne', 'gli', 'già', 'anche', 'mai', 'sempre', 'ora', 'adesso', 'qui', 'oggi'],
  pt: ['não', 'me', 'te', 'se', 'nos', 'o', 'a', 'os', 'as', 'lhe', 'já', 'também', 'nunca', 'sempre', 'agora', 'aqui', 'hoje'],
  ru: ['не', 'уже', 'тоже', 'никогда', 'всегда', 'сейчас', 'здесь', 'сегодня', 'очень', 'меня', 'тебя', 'его', 'её', 'нас', 'вас', 'их', 'мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им'],
};
const DATIVE_VERB = { es: /^(gust|encant|apetec|duel|interes|import|parec|qued|falt|molest|fascin|preocup|sobr)/, it: /^(piac|serv|manc|interess|sembr|dispiac)/ };
const DATIVE = { es: ['me', 'te', 'le', 'nos', 'os', 'les'], it: ['mi', 'ti', 'le', 'ci', 'vi', 'gli'] };
const AGREES = {
  es: { yo: (v) => !/(s|n)$/.test(v) || /^(soy|voy|doy|estoy)$/.test(v), 'tú': (v) => /(s|ste)$/.test(v), usted: (v) => !/(s|ste)$/.test(v), nosotros: (v) => /mos$/.test(v), nosotras: (v) => /mos$/.test(v) },
  it: { io: (v) => /([oò]|ei|ai|vo)$/.test(v), tu: (v) => /i$/.test(v), lei: (v) => /[aeè]$/.test(v), noi: (v) => /mo$/.test(v) },
  pt: { eu: (v) => /(o|ou|i|ei)$/.test(v), 'você': (v) => /([aeá]|ou|eu|iu)$/.test(v), 'nós': (v) => /mos$/.test(v), tu: (v) => /(s|ste)$/.test(v) },
  ru: { 'я': (v) => /(у|ю|л|ла|лся|лась)$/.test(v), 'ты': (v) => /(шь|шься|л|ла|лся|лась)$/.test(v), 'вы': (v) => /(те|тесь|ли|лись)$/.test(v), 'мы': (v) => /(м|мся|ли|лись)$/.test(v) },
};
// A person the answer already names (Russian): an added «я» before "У меня нет денег." or "Ночью я работаю." gives
// the sentence no subject it lacked — "Я у меня нет денег.", "Я я люблю кофе." are wrong.
const SAME_PERSON = { ru: { 'я': ['я', 'меня', 'мне', 'мной'], 'ты': ['ты', 'тебя', 'тебе', 'тобой'], 'мы': ['мы', 'нас', 'нам', 'нами'], 'вы': ['вы', 'вас', 'вам', 'вами'] } };
function pronounFits(w, k, p, prompt, lang) {
  const id = lang.slice(0, 2);
  const same = SAME_PERSON[id]?.[p];
  if (same && w.some((x, j) => j !== k && same.includes(x))) return false;
  const informal = /\binformal\b/i.test(prompt), group = /\b(to a group|plural|you all)\b/i.test(prompt);
  const formal = /\bformal\b/i.test(prompt.replace(/\binformal\b/gi, ''));
  if (informal && (FORMAL_YOU[id] || []).includes(p) && !(id === 'ru' && group)) return false;
  if ((formal || group) && (INFORMAL_YOU[id] || []).includes(p)) return false;
  if (group && id === 'es' && p === 'usted') return false;
  let j = k + 1;
  if (['no', 'non', 'não', 'не'].includes(w[j])) j++;
  if (DATIVE[id] && DATIVE[id].includes(w[j]) && DATIVE_VERB[id].test(w[j + 1] || '')) return false;
  const skip = SKIP[id] || [];
  while (j < w.length && skip.includes(w[j])) j++;
  const verb = w[j];
  const agrees = AGREES[id]?.[p];
  return !verb || !agrees || agrees(verb);
}

function addedPronouns(prompt, lang) {
  const table = ADDED[lang.slice(0, 2)];
  if (!table || !prompt) return [];
  const p = String(prompt);
  return [
    ...(/\bI\b|\bI['’]/.test(p) ? table.I : []),
    ...(/\byour?\b/i.test(p) ? table.you : []),
    ...(/\bwe\b/i.test(p) ? table.we : []),
  ];
}

// Every way of leaving out one or more droppable pronouns, as word strings. (Made once per answer: memo.)
const pronounVariants = memo((target, lang) => pronounVariantsOf(target, lang));
function pronounVariantsOf(target, lang) {
  const id = lang.slice(0, 2);
  const set = PRONOUNS[id];
  if (!set) return [];
  const clauses = String(target).split(/[.?!…,;:—–]+/).map((c) => words(c, lang)).filter(Boolean).map((c) => c.split(' '));
  const spots = [];
  clauses.forEach((w, ci) => {
    const k = set.includes(w[0]) ? 0 : LINKS[id].includes(w[0]) && set.includes(w[1]) ? 1 : -1;
    const min = (SHORT_DROP[id] || []).includes(w[k]) ? 1 : 2;
    if (k >= 0 && w.length - k - 1 >= min && spots.length < 4) spots.push([ci, k]);
  });
  const out = [];
  for (let mask = 1; mask < 1 << spots.length; mask++) {
    const drop = new Set(spots.filter((_, i) => mask & (1 << i)).map(([ci, k]) => `${ci}:${k}`));
    out.push(clauses.map((w, ci) => w.filter((_, k) => !drop.has(`${ci}:${k}`)).join(' ')).join(' '));
  }
  return out;
}

// Everything but the base letters: used to spot "right letters, wrong marks" (n for ñ, c for ç).
const bare = (w) => w.normalize('NFD').replace(/[̀-ͯ]/g, '');
const marksMatter = (lang) => lang.startsWith('de') || lang.startsWith('ru'); // schon ≠ schön, и ≠ й

function commonSuffix(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

const isVowel = (ch) => !!ch && /[aeiouyáéíóúàèìòùâêîôûäëïöüãõåæœаеиоуыэюя]/.test(ch);

// Keys that sit next to each other (QWERTY, with the QWERTZ position of z/y and the Spanish ñ).
const NEAR = (() => {
  const rows = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
  const near = new Set();
  const pair = (a, b) => { if (a && b) { near.add(a + b); near.add(b + a); } };
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    pair(ch, row[c + 1]);
    if (rows[r + 1]) { pair(ch, rows[r + 1][c - 1]); pair(ch, rows[r + 1][c]); }
  }));
  for (const ch of 'tugh') pair('z', ch);
  for (const ch of 'asx') pair('y', ch);
  return near;
})();

// Is typed word `a` one finger slip away from target word `b` — and a slip that cannot be grammar?
// Grammar lives in vowels and endings (habla/hablo, fahrt/fährt, puedo/pudo, sprecht/spricht, nehmen/
// nahmen) and in first letters (meine/seine/deine), so the rule is narrow on purpose:
//   · the first letter is right;
//   · two neighbouring letters swapped, anywhere after it (Bueons, Buenso), unless both are vowels
//     (schreiben/schrieben are both words);
//   · the last letter typed twice (Buenoss);
//   · otherwise the last two letters are right, and: a consonant too many or too few (posible/possible),
//     a doubled letter (necesiito), or a vowel too many or too few where it cannot make or break a
//     diphthong (pelicla for pelicula, but not pudo for puedo);
//   · or a consonant replaced by a neighbouring key (trabaho for trabajo) — never a changed vowel.
// Whatever the slip, a typed word that is itself a word of the language is never one (checkTyped).
function fingerSlip(a, b) {
  if (a === b) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === 0) return false;
  if (a.length === b.length && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return !(isVowel(a[i]) && isVowel(a[i + 1]));
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  if (long.length === short.length + 1 && long === short + short[short.length - 1]) return true;
  if (commonSuffix(a, b) < 2) return false;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return !isVowel(a[i]) && !isVowel(b[i]) && NEAR.has(a[i] + b[i]);
    return false;
  }
  if (long.length - short.length !== 1 || long.slice(i + 1) !== short.slice(i)) return false;
  // A consonant, or any letter typed twice (necesiito), is a slip; a single vowel only where it has no
  // vowel next to it.
  if (!isVowel(long[i]) || long[i] === long[i - 1] || long[i] === long[i + 1]) return true;
  return !isVowel(long[i - 1]) && !isVowel(long[i + 1]);
}

// Slips that are sounds, not fingers: in Italian a single or double consonant (vorei for vorrei) and a
// missing or extra h after c or g (ciamo for chiamo) are heard differently, and in Portuguese r / rr,
// s / ss and lh / nh / l / n are. Never a typo there — wrong, with the reason. a: typed, b: target
// (both lower case and folded). Returns a SOUND_NOTES key or ''.
const CONSONANT = /^[bcdfghjklmnpqrstvwxz]$/;
function soundSlip(a, b, lang) {
  const id = lang.slice(0, 2);
  if (id !== 'it' && id !== 'pt') return '';
  if (Math.abs(a.length - b.length) === 1) {
    const [long, short] = a.length > b.length ? [a, b] : [b, a];
    let i = 0;
    while (i < short.length && long[i] === short[i]) i++;
    if (long.slice(i + 1) !== short.slice(i)) return '';
    const x = long[i];
    // (the letter added or left out, and whether it doubles its neighbour where a double consonant is
    // heard: after a vowel, before a vowel — or, in Italian, before l or r (doppio, sopra), and a cc or gg
    // before the h of chi, che, ghi, ghe (occhiali, vecchio): the double is heard there as in pala / palla,
    // whether or not the word with one letter is a word too. Elsewhere, "Grrazie" or "Buonngiorno", a doubled
    // letter is a finger slip.)
    const at = long[i - 1] === x ? i - 1 : i;
    const after = long[at + 2] || '';
    const doubled = CONSONANT.test(x) && long[at + 1] === x && isVowel(long[at - 1])
      && (isVowel(after) || (id === 'it' && (/^[lr]$/.test(after) || (after === 'h' && /^[cg]$/.test(x)))));
    if (id === 'it') {
      // (but not z: between vowels it is always said long, written once or twice — grazie, pizza —
      // so "grazzie" sounds right and is a spelling slip, below)
      if (doubled && x !== 'z') return 'it-double';
      if (x === 'h' && /[cg]/.test(long[i - 1] || '') && /[eiéèì]/.test(long[i + 1] || '')) return 'it-ch';
    } else {
      if (doubled && x === 'r') return 'pt-rr';
      if (doubled && x === 's') return 'pt-ss';
      if (x === 'h' && /[ln]/.test(long[i - 1] || '') && isVowel(long[i + 1])) return 'pt-lh';
    }
    return '';
  }
  // Portuguese lh for nh (or the other way round): one letter changed, the h after it kept.
  if (id === 'pt' && a.length === b.length) {
    const k = [...a].findIndex((ch, j) => ch !== b[j]);
    if (k >= 0 && a.slice(k + 1) === b.slice(k + 1) && /^[ln]$/.test(a[k]) && /^[ln]$/.test(b[k]) && a[k + 1] === 'h') return 'pt-lh';
  }
  return '';
}
// What the learner is told about such a slip, in the interface language. [[…]] marks the target language.
export const SOUND_NOTES = {
  'it-double': { en: 'In Italian a double consonant is a different sound: hold it a little longer ([[vorrei]], [[caffè]]).', he: 'באיטלקית עיצור כפול הוא צליל אחר: מחזיקים אותו קצת יותר זמן ([[vorrei]], [[caffè]]).' },
  'it-ch': { en: 'Before e and i, [[ch]] and [[gh]] sound like k and g ([[chiamo]], [[spaghetti]]); without the h they sound like ch and j ([[ciao]], [[gelato]]).', he: 'לפני e ו-i, הצירופים [[ch]] ו-[[gh]] נשמעים כמו ק ו-ג ([[chiamo]], [[spaghetti]]); בלי ה-h הם נשמעים כמו צ׳ ו-ג׳ ([[ciao]], [[gelato]]).' },
  'pt-rr': { en: 'In Portuguese [[r]] between vowels is a light tap ([[caro]]) and [[rr]] a throaty sound ([[carro]]): two different words.', he: 'בפורטוגזית [[r]] בין תנועות היא נקישה קלה ([[caro]]), ו-[[rr]] היא צליל גרוני ([[carro]]): אלה שתי מילים שונות.' },
  'pt-ss': { en: 'In Portuguese [[s]] between vowels sounds like z ([[casa]]); [[ss]] keeps the s sound ([[passa]]).', he: 'בפורטוגזית [[s]] בין תנועות נשמעת כמו ז ([[casa]]); [[ss]] נשמעת כמו ס ([[passa]]).' },
  'pt-lh': { en: 'In Portuguese [[lh]] (like the lli in million) and [[nh]] (like the ny in canyon) are one sound each, written with two letters: [[filho]], [[vinho]].', he: 'בפורטוגזית [[lh]] (כמו לְי) ו-[[nh]] (כמו נְי) הם צליל אחד שנכתב בשתי אותיות: [[filho]], [[vinho]].' },
};

// ── Real words that are not slips ────────────────────────────────────────────
// Each base letter of a word with the marks on it (NFD): "lève" → [l,''], [e,'̀'], [v,''], [e,''].
const marked = (w) => [...w.normalize('NFD')].reduce((out, ch) => {
  if (/[̀-ͯ]/.test(ch) && out.length) out[out.length - 1][1] += ch;
  else out.push([ch, '']);
  return out;
}, []);
// Does `a` carry a mark that `b` lacks or has differently, on the same letters (levé for lève: é where lève
// has e)? A mark only left out (a for à, ou for où) is not one: that is the missing-accent warning.
function addsMark(a, b) {
  const x = marked(a), y = marked(b);
  if (x.length !== y.length || x.some(([ch], i) => ch !== y[i][0])) return false;
  return x.some(([, m], i) => m && m !== y[i][1]);
}
// Marks that are an older or optional spelling of the same word, not another word: the Spanish demonstrative
// pronouns and sólo, still written with the accent by many and allowed by the RAE. Typed for este / solo they
// stay the accent warning.
const SAME_WORD_MARKED = { es: new Set(['éste', 'ésta', 'éstos', 'éstas', 'ése', 'ésa', 'ésos', 'ésas', 'aquél', 'aquélla', 'aquéllos', 'aquéllas', 'sólo']) };
// The typed and target words, word by word, where a typed word differs from the target's only by a mark
// it added and is itself a word of the language: { typed, target } or null.
function markedOther(typedForms, targetForms, lang, lexicon) {
  if (!lexicon) return null;
  const same = SAME_WORD_MARKED[lang.slice(0, 2)];
  for (const typed of typedForms) {
    const uw = typed.split(' ');
    for (const form of targetForms) {
      const tw = form.split(' ');
      if (tw.length !== uw.length || fold(form, lang) !== fold(typed, lang)) continue;
      const k = uw.findIndex((w, j) => w !== tw[j] && addsMark(w, tw[j]) && lexicon.has(w) && !same?.has(w));
      if (k >= 0) return { typed: uw[k], target: tw[k] };
    }
  }
  return null;
}
const otherWordNote = (a, b) => ({ code: 'other-word', en: `[[${a}]] is another word: here it is [[${b}]].`, he: `[[${a}]] היא מילה אחרת: כאן צריך [[${b}]].` });

// Words that end an elision (French m', t', l', qu'; Italian dov', c'): in a target, the pieces before an
// apostrophe. "m'habile" typed for "m'habille" is m' + a real word (habile), not a slip of the finger.
const elided = (t, lang) => [...String(t).matchAll(/(\p{L}+)['’‘`´]/gu)].map((m) => normalize(m[1], lang));

// A verb taught as irregular, given the regular ending of its class: "prendez" for "prenez" (prendre),
// "teno" for "tengo" (tener), "mangons" for "mangeons". Narrow on purpose, so that it never names a verb for
// a slip that is not one: only the verbs listed here, which the courses teach as irregular, each with the
// stems its irregular forms are built on (pren- and prenn- for prendre). It is that, and nothing else, when
//   · the typed word is no word of the language, and is the infinitive's stem plus a regular ending of its
//     class (the present and the imperative), and
//   · the target is a word of the language: one of the verb's irregular stems plus that same ending.
const IRREGULAR = {
  fr: {
    prendre: 'pren prenn', comprendre: 'compren comprenn', apprendre: 'appren apprenn', surprendre: 'surpren surprenn',
    venir: 'vien vienn', revenir: 'revien revienn', devenir: 'devien devienn', tenir: 'tien tienn', obtenir: 'obtien obtienn',
    appeler: 'appell', rappeler: 'rappell', jeter: 'jett', acheter: 'achèt', lever: 'lèv', enlever: 'enlèv', préférer: 'préfèr',
    espérer: 'espèr', répéter: 'répèt', manger: 'mange', nager: 'nage', voyager: 'voyage', changer: 'change', partager: 'partage',
    commencer: 'commenç', envoyer: 'envoi', nettoyer: 'nettoi',
  },
  es: {
    tener: 'teng tien', obtener: 'obteng obtien', mantener: 'manteng mantien', querer: 'quier', poder: 'pued', volver: 'vuelv',
    dormir: 'duerm', pedir: 'pid', servir: 'sirv', repetir: 'repit', seguir: 'sig sigu', sentir: 'sient', preferir: 'prefier',
    pensar: 'piens', empezar: 'empiez', cerrar: 'cierr', entender: 'entiend', perder: 'pierd', encontrar: 'encuentr', contar: 'cuent',
    costar: 'cuest', recordar: 'recuerd', jugar: 'jueg', venir: 'veng vien', hacer: 'hag', poner: 'pong', salir: 'salg',
    conocer: 'conozc', traer: 'traig',
  },
  it: { venire: 'veng vien', tenere: 'teng tien', volere: 'vogli vuo vuol', potere: 'poss puo', rimanere: 'rimang', salire: 'salg' },
  pt: { fazer: 'faç', dizer: 'dig', trazer: 'trag', poder: 'poss', ouvir: 'ouç', pedir: 'peç', perder: 'perc', medir: 'meç' },
};
const ENDINGS = {
  fr: { er: 'e es ons ez ent', ir: 'is it issons issez issent ons ez ent', re: 's ons ez ent' },
  es: { ar: 'o as a amos áis an', er: 'o es e emos éis en', ir: 'o es e imos ís en' },
  it: { are: 'o i a iamo ate ano', ere: 'o i e iamo ete ono', ire: 'o i e iamo ite ono' },
  pt: { ar: 'o as a amos am', er: 'o es e emos em', ir: 'o es e imos em' },
};
// [verb, regular stem, regular endings, irregular stems], per language
const IRREGULAR_STEMS = Object.fromEntries(Object.entries(IRREGULAR).map(([id, verbs]) => [id, Object.entries(verbs).map(([verb, stems]) => {
  const cls = Object.keys(ENDINGS[id]).find((x) => verb.endsWith(x));
  return [verb, verb.slice(0, -cls.length), ENDINGS[id][cls].split(' '), stems.split(' ')];
})]));
export function regularised(a, b, lang, lexicon) {
  const verbs = IRREGULAR_STEMS[lang.slice(0, 2)];
  if (!verbs || !lexicon || a === b || lexicon.has(a) || !lexicon.has(b)) return null;
  for (const [verb, stem, endings, stems] of verbs) {
    if (!a.startsWith(stem)) continue;
    const end = a.slice(stem.length);
    if (endings.includes(end) && stems.some((x) => b === x + end)) return { typed: a, target: b, verb };
  }
  return null;
}
const irregularNote = ({ typed, target, verb }) => ({
  code: 'irregular',
  en: `[[${verb}]] does not follow the regular pattern here: [[${target}]], not [[${typed}]].`,
  he: `הפועל [[${verb}]] יוצא דופן כאן: [[${target}]], לא [[${typed}]].`,
});

// Spellings that sound the same, per language (on folded text).
const SOUNDS = {
  es: (s) => s.replace(/(^|[^c])h/g, '$1').replace(/v/g, 'b').replace(/ll/g, 'y'),
  // Italian z between vowels is always long, whether written z (grazie, azione) or zz (pizza).
  it: (s) => s.replace(/([aeiou])zz?(?=[aeiou])/g, '$1zz'),
};
// …but not where what was typed is another everyday word that sounds the same: "a pasado" for "ha
// pasado", "e estado" for "he estado", "echo" for "hecho", "ay" for "hay", "bienes" for "vienes" are a
// different word, not a spelling. (Rare words that happen to match, like "asta" in "asta luego", are
// still spelling.)
const OTHER_WORD = {
  es: new Set(['a', 'ha', 'e', 'he', 'as', 'has', 'an', 'han', 'emos', 'hemos', 'ay', 'hay', 'ahí', 'echo', 'hecho', 'echa', 'hecha', 'echas', 'hechas',
    'vienes', 'bienes', 'tuvo', 'tubo', 'vaca', 'baca', 'bello', 'vello', 'botar', 'votar', 'haya', 'halla', 'aya', 'cayó', 'calló', 'cayo', 'callo',
    'abría', 'habría', 'hora', 'ora', 'onda', 'honda']),
};

// Accent-insensitive view of a lexicon, built once per (set, language).
const foldedCache = new WeakMap();
function foldedLexicon(lexicon, lang) {
  let byLang = foldedCache.get(lexicon);
  if (!byLang) foldedCache.set(lexicon, (byLang = new Map()));
  const id = lang.slice(0, 2);
  if (!byLang.has(id)) byLang.set(id, new Set([...lexicon].map((w) => fold(w, lang))));
  return byLang.get(id);
}

// result: 'ok' | 'accent' (only diacritics differ) | 'typo' (one finger slip that cannot be grammar) |
//         'spelling' (sounds exactly right, spelled as heard: asta luego) | 'wrong'
// typos: false = no slip is forgiven (speech; literacy courses, where spelling is the skill).
// pronouns: false = the subject pronoun may not be left out (dictation: write what was said).
// The courses use "Dani" as the learner's name in sentences like "Me llamo Dani." Learners say their own
// name, so any name typed in that place is right: the target is also tried with each typed word that is
// not a word of the course standing in for "Dani".
export const STAND_IN = 'Dani';
// Given names and places a learner from Israel may say, also where the same letters are a word of the
// course (Tal, Bar, Or, Tom, Ana; Tel Aviv, España): a name or place, not a slip.
const GIVEN = new Set(['tal', 'bar', 'or', 'tom', 'dan', 'mia', 'ella', 'ana', 'anna', 'maya', 'noa', 'shira', 'yael', 'roni', 'eden', 'adam', 'hugo', 'marco',
  'rosa', 'paz', 'sol', 'luz', 'alma', 'dor', 'gal', 'lior', 'amit', 'omer', 'itay', 'ido', 'yoni', 'ben', 'lea', 'lia', 'dana', 'nir', 'ron', 'guy', 'liv',
  'lee', 'shai', 'chen', 'hen', 'neta', 'yuval', 'ariel', 'daniel', 'david', 'sara', 'sarah', 'rina', 'hila', 'ofir', 'matan', 'noam', 'tamar', 'michal',
  'avi', 'eli', 'yossi', 'moshe', 'rachel', 'leah', 'miriam', 'ruth', 'rut', 'ori', 'eyal', 'assaf', 'gil', 'yoav', 'ayala', 'inbar', 'keren', 'liat',
  'maor', 'nadav', 'oren', 'rotem', 'shani', 'stav', 'tali', 'tomer', 'uri', 'yarden', 'ziv', 'luis', 'marta', 'pedro', 'giulia', 'léa', 'lukas', 'dani', 'reut', 'aviv',
  // (places that are given names too — "Je m'appelle Israël.", "Me llamo Eilat.", "Ich heiße Roma." — but never with
  // their "from": "Je suis d'Israël.", "Soy de Eilat.")
  'israel', 'israël', 'israele', 'eilat', 'netanya', 'haifa', 'haïfa', 'sheva', 'roma', 'rom', 'paris', 'france']);
const PLACES = new Set(['israel', 'israël', 'israele', 'tel', 'aviv', 'tel-aviv', 'jerusalén', 'jerusalem', 'jérusalem', 'gerusalemme', 'jerusalém',
  'haifa', 'haïfa', 'ramat', 'gan', 'beer', 'sheva', 'eilat', 'netanya', 'herzliya', 'ashdod', 'holon', 'rehovot', 'raanana', 'modiin', 'nazareth', 'akko',
  'españa', 'spanien', 'espagne', 'spagna', 'espanha', 'madrid', 'barcelona', 'berlin', 'roma', 'rom', 'rome', 'brasil', 'brasilien', 'brésil', 'brasile',
  'francia', 'frankreich', 'france', 'frança', 'londres', 'london', 'londra', 'paris', 'parís', 'argentina', 'méxico', 'deutschland', 'alemania', 'italia', 'italien']);
// Is this word (lower case) one of those common names and places? (js/courses.js namesOf: never a gap word)
export const knownName = (w) => GIVEN.has(w) || PLACES.has(w);
// …one of those places (a word of one: tel, aviv)? (js/scenes.js: a place of two words is never cut in two)
export const knownPlace = (w) => PLACES.has(w);
// A word that may stand for a name or a place: one of those, or not a word of the course at all.
const nameish = (w, lexicon, lang) => {
  const n = normalize(w, lang);
  return GIVEN.has(n) || PLACES.has(n) || PLACES.has(w.toLowerCase()) || !(lexicon && lexicon.has(n));
};
// A place said with its "from" is no name: "Je suis d'Israël.", "Soy de Israel.", "Sono di Tel Aviv.", "Ich bin aus
// Israel." answer where one is from, never what one is called. A word glued to an elided word (d'Israël, l'ami) is never
// a name; nor is a place (PLACES, or a listed place of SLOT_NAMES) right after one of these words — unless the listed
// answer has that word before its name itself ("A nombre de Dani.", "Au nom de Dani.": "A nombre de Aviv.") — nor a
// place that is no given name (Tel Aviv, Madrid — Aviv alone is a name, and so are Israel, Eilat and Haifa).
const FROM = { es: ['de', 'desde'], fr: ['de', 'du', 'des'], it: ['di', 'da', 'dal', 'dalla', 'dallo', 'dall', 'dai', 'dagli', 'dalle'], pt: ['de', 'do', 'da', 'dos', 'das'], de: ['aus', 'von', 'vom'] };
// (an elided word glued to the next: French d' l' j' m' qu', Italian d' l' — one letter, or qu, and an apostrophe)
const ELIDED_HEAD = /^(\p{L}|qu)['’](?=\p{L})/iu;
const isPlace = (w, lang) => PLACES.has(normalize(w, lang)) || PLACES.has(String(w).toLowerCase()) || (SLOT_NAMES.has(w) && !GIVEN.has(normalize(w, lang)));
const placeOnly = (w, lang) => isPlace(w, lang) && !GIVEN.has(normalize(w, lang));
const afterFrom = (prev, lang) => !!prev && (FROM[lang.slice(0, 2)] || []).includes(normalize(prev, lang));
// Does a listed answer have such a word right before its name (head: the text before the name)?
const fromBefore = (head, lang) => new RegExp(`(^|[\\s'’])(${[...(FROM[lang.slice(0, 2)] || []), 'd'].join('|')})(\\s+|['’])$`, 'iu').test(head);
function withOwnName(list, input, lang, lexicon) {
  const has = new RegExp(`\\b${STAND_IN}\\b`, 'i'); // no g flag: .test() must not keep state
  const re = new RegExp(`\\b${STAND_IN}\\b`, 'gi');
  if (!list.some((t) => has.test(t))) return list;
  // A name: not a word of the course, or a common given name (Tal, Bar, Or are words too), with an
  // apostrophe or hyphen inside if need be (Re'ut); a first name with a surname as well (Noa Cohen). Not a word glued
  // to an elided "d'" (d'Israël), nor a place that is no given name (Madrid). (A place after its "from" could only stand
  // where the listed answer has the "from" before its name: "A nombre de Aviv.")
  const toks = String(input).split(/[\s.,!?¿¡;:]+/).filter(Boolean);
  const ok = (w) => w.length >= 2 && /^\p{L}+(['’-]\p{L}+)*$/u.test(w) && !ELIDED_HEAD.test(w) && !placeOnly(w, lang)
    && (GIVEN.has(normalize(w, lang)) || !(lexicon && lexicon.has(normalize(w, lang))));
  const names = [...new Set([...toks.filter(ok), ...toks.slice(1).map((w, i) => (ok(toks[i]) && ok(w) ? `${toks[i]} ${w}` : null)).filter(Boolean)])].slice(0, 6);
  // (shown as a name: "Me llamo Noa", whatever the case it was typed in)
  const cap = (n) => n[0].toLocaleUpperCase(lang || undefined) + n.slice(1);
  // (French "de" before the name as before a place: "Au nom d'Aviv", "Au nom de Noa" — placeAfter)
  const put = (t, n) => {
    const at = t.search(has);
    return placeAfter(t.slice(0, at), cap(n), lang).map((x) => x + t.slice(at + STAND_IN.length).replace(re, cap(n)));
  };
  return [...list, ...list.flatMap((t) => (has.test(t) ? names.flatMap((n) => put(t, n)) : []))];
}

// Answering a heard question about yourself: the names and places in the listed answers ("Soy de
// Israel.", "Se llama Luis.", "Vivo en Tel Aviv.") stand for the learner's own, as Dani does. Only these
// names and places are slots — not any capitalised word (every German noun has a capital). A slot may be
// filled by one to three words of the answer that are not words of the course (Haifa, Yoav, Ramat Gan),
// but not by a misspelling of the slot's own word (Isreal).
const SLOT_NAMES = new Set(['Dani', 'Israel', 'Israël', 'Israele', 'Tel', 'Aviv', 'Luis', 'Marta', 'Ana', 'Tom', 'Anna', 'Lukas',
  'Hugo', 'Léa', 'Giulia', 'Marco', 'Pedro', 'España', 'Madrid', 'Barcelona', 'Deutschland', 'Berlin', 'Paris', 'Roma', 'Brasil']);
// …of which these are people (a slot that takes a name, never a place: withSlots).
const PERSON_SLOTS = new Set(['Dani', 'Luis', 'Marta', 'Ana', 'Tom', 'Anna', 'Lukas', 'Hugo', 'Léa', 'Giulia', 'Marco', 'Pedro']);
// One edit apart (a letter changed, added or dropped).
function lev1(a, b) {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
function near(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  if (Math.abs(a.length - b.length) > 2) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length] <= 2;
}
// The slot of a listed answer: its first run of capitals that is one of the listed names or places (not "Soy"
// after "No,"), which may follow an elided "d'" (d'Israël). Only where no run is all names are capitalised words
// that open a run and are no slot name left out of it — the "Di" of "Di Tel Aviv.", the "Aus" of "Aus Israel." —
// so that the place alone is the slot; a run all of names comes first, wherever it is: in "Aus Israel? Ich komme
// aus Berlin." the learner's own place is Berlin, the other one is the place just heard. → { slot, head, tail }
// (the text before and after it) or null. (no lookbehind: older Safari cannot parse it)
export function slotIn(t) {
  t = String(t);
  const isName = (w) => SLOT_NAMES.has(w.replace(/[^\p{L}]/gu, ''));
  const runs = [...t.matchAll(/(^|\s|['’])(\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,2})/gu)].map((x) => {
    const ws = [...x[2].matchAll(/\S+/g)];
    const a = ws.findIndex((w) => isName(w[0]));
    return a < 0 || !ws.slice(a).every((w) => isName(w[0])) ? null : { x, ws, a };
  }).filter(Boolean);
  const run = runs.find((r) => r.a === 0) || runs[0];
  if (!run) return null;
  const { x, ws, a } = run;
  const from = x.index + x[1].length + ws[a].index;
  const to = x.index + x[0].length;
  return { slot: t.slice(from, to), head: t.slice(0, from), tail: t.slice(to) };
}
// The places that stand for the learner's own, as Dani stands for their name: outside a slot group only these are
// the learner's to change (js/scenes.js) — a scene's own city ("Ich fahre nach Berlin.") is not. The first of them
// in an answer is its slot, wherever it stands ("Me llamo Dani. Soy de Tel Aviv.": Dani is the learner's name).
const OWN_PLACE = /(^|[\s'’])(Tel Aviv|Israel|Israël|Israele)(?![\p{L}])/u;
function ownPlaceIn(t) {
  const m = OWN_PLACE.exec(t);
  if (!m) return null;
  const from = m.index + m[1].length, to = from + m[2].length;
  return { slot: t.slice(from, to), head: t.slice(0, from), tail: t.slice(to) };
}
// ownOnly: only the stand-in places are slots (ownPlaceIn), not every name and place of slotIn.
// French "de" before the learner's own place, as it is written there: d' before a vowel (d'Israël, d'Eilat), de before
// a consonant (de Berlin), either before an h (de Haïfa, d'Haïfa). head ends with the listed answer's "d'" or "de ";
// → the text with the place in, in each form that is right.
const VOWEL_START = /^[aeiouyàâäéèêëîïôöûüœæ]/iu;
function placeAfter(head, r, lang) {
  const m = lang.startsWith('fr') ? /(^|[\s'’])([dD])(['’]|e\s+)$/u.exec(head) : null;
  if (!m) return [head + r];
  const base = head.slice(0, m.index + m[1].length), d = m[2], apo = m[3].length === 1 ? m[3] : "'";
  const elided = base + d + apo + r, full = base + d + 'e ' + r;
  return VOWEL_START.test(r) ? [elided] : /^h/iu.test(r) ? [elided, full] : [full];
}
function withSlots(list, input, lang, lexicon, ownOnly = false) {
  if (ownOnly && !list.some((t) => OWN_PLACE.test(t))) return list;
  // (each word typed with the word before it; a word glued to an elided word — "d'Eilat" — is the place, Eilat,
  // after its "d'")
  const typed = String(input).split(/[\s.,!?¿¡;:]+/).filter(Boolean).map((w) => {
    const m = ELIDED_HEAD.exec(w);
    return m ? { w: w.slice(m[0].length), glued: m[0] } : { w, glued: '' };
  });
  const answerWords = new Set(list.flatMap((t) => words(t, lang).split(' ')).filter((w) => w.length >= 3));
  const fits = (w) => w.length >= 2 && /^\p{L}+(['’-]\p{L}+)*$/u.test(w) && nameish(w, lexicon, lang);
  const known = (w) => GIVEN.has(normalize(w, lang)) || PLACES.has(normalize(w, lang)) || PLACES.has(w.toLowerCase());
  const runs = [];
  for (let i = 0; i < typed.length; i++) {
    for (let n = 1; n <= 3 && i + n <= typed.length; n++) {
      const run = typed.slice(i, i + n);
      // (an elided word opens a run, never stands inside one)
      if (run.slice(1).some((x) => x.glued)) break;
      const ws = run.map((x) => x.w);
      if (!ws.every(fits)) break;
      // (a misspelling of a word of these answers — "Soy de aqu" — is not a place of one's own)
      if (!ws.every(known) && ws.some((w) => [...answerWords].some((a) => near(normalize(w, lang), a)))) break;
      // (a place alone fills a place, never a name; so does a place said with its "from" — d'Israël, de Haifa, aus
      // Israel — but where the listed answer has the "from" before its name: "A nombre de Aviv.")
      const place = ws.some((w) => placeOnly(w, lang));
      const from = !!run[0].glued || (ws.some((w) => isPlace(w, lang)) && afterFrom(typed[i - 1]?.w, lang));
      runs.push({ r: ws.map((w) => w[0].toLocaleUpperCase(lang || undefined) + w.slice(1)).join(' '), place, from });
    }
  }
  if (!runs.length) return list;
  const out = [];
  for (const t of list) {
    const m = ownOnly ? ownPlaceIn(t) : slotIn(t);
    if (!m) continue;
    const { slot, head, tail } = m;
    const person = PERSON_SLOTS.has(slot);
    for (const { r, place, from } of runs.slice(0, 6)) {
      if (near(r, slot) || (person && (place || (from && !fromBefore(head, lang))))) continue;
      // (French: "d'Israël" but "de Berlin", and "de Haïfa" or "d'Haïfa" — placeAfter)
      for (const x of placeAfter(head, r, lang)) out.push(x + tail);
    }
  }
  return out.length ? [...list, ...out] : list;
}

// prompt: the English meaning the learner answered, used to allow an added subject pronoun of that person.
// anyNumber: a number in an answer may be any number ("Tengo 34 años" answers "¿Cuántos años tienes?"
// as well as the course's "Tengo treinta años"): every number, in words or digits, counts as the same.
const numberSets = {};
const ARTICLE_ONE = { es: ['un', 'una'], it: ['un', 'una', 'uno'], fr: ['un', 'une'], de: ['ein', 'eine'], pt: ['um', 'uma'] };
// Italian elides a ten before a vowel — "quarant'anni", "vent'anni", "ventun anni" — and the ten left (as words()
// leaves it: "quarant anni") is a number too: "Ho quarant'anni" answers "Quanti anni hai?" as "Ho 40 anni" does.
const ELIDED_TENS = { it: ['vent', 'trent', 'quarant', 'cinquant', 'sessant', 'settant', 'ottant', 'novant'].flatMap((t) => [t, t + 'un']).concat('cent') };
// The "and" inside a number ("treinta y cuatro", "vingt et un"): never a number of its own. ("J'ai un frère et une sœur":
// the et there joins two things, and stays a word.)
const NUMBER_AND = new Set(['y', 'e', 'et', 'und', 'и', 'i']);
// The words that are (part of) a number, per language: as words(…) writes them.
function numberSet(lang) {
  const id = lang.slice(0, 2);
  // (not the articles that are also "one" — un, una, ein, une, um: "una café" must stay wrong)
  const article = ARTICLE_ONE[id] || [];
  return (numberSets[id] ||= new Set([...Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat(), ...(ELIDED_TENS[id] || [])]
    .flatMap((w) => normalize(w, lang).split(' ')).filter((w) => (w.length > 1 || /\d/.test(w)) && !article.includes(w) && !NUMBER_AND.has(w))));
}
// The words of a text with where each stands in it: words(…) cuts a text at spaces, punctuation and apostrophes.
const WORD_RE = /[^\s¿¡?!.,;:"«»„“”‚()[\]…—–\-/\u2063'’‘`´]+/gu;
// A text with its numbers each made one '#' (every number counts as the same: anyNumber), as words(…) writes it, and
// where each of those numbers stands in the text: { masked, runs: [[from, to]] }, a run for each '#' in order.
//   · "treinta y cuatro", "vingt et un", "treinta y un" are one number;
//   · …and so is a run of numbers of any length: a phone number said in pairs, in threes or digit by digit ("cero
//     seis, cuarenta y dos, quince…") is the same answer however many words it takes — "one" too, between two numbers
//     ("zéro six un deux…": no article there).
const numberRuns = memo((s, lang) => numberRunsOf(s, lang));
function numberRunsOf(s, lang) {
  const id = lang.slice(0, 2);
  const article = new Set(ARTICLE_ONE[id] || []);
  const set = numberSet(lang);
  // each word as words(…) writes it ('' for a piece it drops), with its place
  const toks = [];
  for (const m of String(s).matchAll(WORD_RE)) {
    for (const w of words(m[0], lang).split(' ')) if (w) toks.push({ w, from: m.index, to: m.index + m[0].length, n: /^\d+$/.test(w) || set.has(w) });
  }
  // ("one" between two numbers is one of them)
  for (let i = 1; i + 1 < toks.length; i++) if (toks[i - 1].n && !toks[i].n && article.has(toks[i].w) && toks[i + 1].n) toks[i].n = true;
  // (a number, its "and", and "one": vingt et un)
  for (let i = 0; i + 2 < toks.length; i++) {
    if (toks[i].n && NUMBER_AND.has(toks[i + 1].w) && !toks[i + 2].n && article.has(toks[i + 2].w)) { toks[i + 2].n = true; i += 2; }
  }
  const out = [], runs = [];
  for (let i = 0; i < toks.length; i++) {
    if (!toks[i].n) { out.push(toks[i].w); continue; }
    let j = i;
    // (numbers in a row, with an "and" between two of them or none, are one)
    while (true) {
      if (j + 1 < toks.length && toks[j + 1].n) j += 1;
      else if (j + 2 < toks.length && NUMBER_AND.has(toks[j + 1].w) && toks[j + 2].n) j += 2;
      else break;
    }
    out.push('#');
    runs.push([toks[i].from, toks[j].to]);
    i = j;
  }
  return { masked: out.join(' '), runs };
}
export const maskNumbers = (s, lang) => numberRuns(s, lang).masked;
// A listed answer taken with its numbers free (anyNumber), written with the learner's own numbers in it: what is shown
// as the answer written right is the learner's sentence ("Trois kilos de tomates, s'il vous plaît."), not the answer
// with its own number in, nor its masked form. A number keeps the capital its place in the answer has.
export function withNumbersOf(target, input, lang = '') {
  const t = numberRuns(String(target), lang), u = numberRuns(String(input), lang);
  if (!t.runs.length || t.runs.length !== u.runs.length) return target;
  let out = String(target);
  for (let k = t.runs.length - 1; k >= 0; k--) {
    const [a, b] = t.runs[k], [c, d] = u.runs[k];
    let said = String(input).slice(c, d);
    if (/^\p{Lu}/u.test(out.slice(a, b)) && /^\p{Ll}/u.test(said)) said = said[0].toLocaleUpperCase(lang || undefined) + said.slice(1);
    out = out.slice(0, a) + said + out.slice(b);
  }
  return out;
}

// ── Right answers with a little more ─────────────────────────────────────────
// People add a polite word at the edge of what they say ("Quiero un café, por favor", "Scusi, dov'è il
// bagno?", "Très bien, merci."): the answer is still right. Narrow on purpose: only these words, only at the
// start or the end, around an answer that is otherwise exactly right (accents aside) and at least two words
// long — "Bueno" with "pues" before it is not "Bueno". Yes / no only before the answer, and a yes never
// before a negated one. A warmer thanks ("Muchas gracias", "Grazie mille") is right for a plain one.
const POLITE = {
  es: ['por favor', 'gracias', 'muchas gracias', 'perdona', 'perdone', 'oye', 'oiga', 'pues', 'bueno'],
  fr: ["s'il vous plaît", "s'il te plaît", 'merci', 'merci beaucoup', 'excusez-moi', 'pardon'],
  it: ['per favore', 'grazie', 'grazie mille', 'scusi', 'scusa'],
  pt: ['por favor', 'obrigado', 'obrigada', 'muito obrigado', 'muito obrigada', 'desculpa', 'desculpe'],
  de: ['bitte', 'danke', 'danke schön', 'vielen Dank'],
};
// A greeting or an "OK" before the answer, never after it ("Hola, quiero un café", "Okay, ich komme mit",
// "Bom dia, um café"): forgiven as those are.
// (Perdón is the first "excuse me" the Spanish course teaches, with Disculpa / Disculpe: "Perdón, ¿dónde está el
// baño?" is the question asked politely.)
const POLITE_FRONT = {
  es: ['hola', 'buenas', 'buenos días', 'buenas tardes', 'buenas noches', 'vale', 'de acuerdo', 'perdón', 'disculpa', 'disculpe'],
  de: ['entschuldigung', 'entschuldigen Sie', 'hallo', 'guten Tag', 'okay', 'ok'],
  fr: ['bonjour', 'bonsoir', 'salut', "d'accord"],
  it: ['buongiorno', 'buonasera', 'salve', 'ciao', 'va bene'],
  pt: ['oi', 'olá', 'bom dia', 'boa tarde', 'boa noite', 'tá', 'beleza'],
};
// …of which these are also words of a sentence that would change it: there only with a pause after them, a comma or
// a stop — and so never heard, a recogniser writes none. "Tá" always ("Tá muito cansado": he is very tired); "vale"
// only before an amount ("Vale diez euros": it costs ten euros; "Vale mucho"), so "vale quiero un café" heard is
// still forgiven; "de acuerdo" / "d'accord" before "con" / "avec" ("De acuerdo con mi madre": as my mother says).
// (Buenas and beleza change no answer after them: "Buenas ideas" for "Ideas" is one word, never taken.)
const FRONT_PAUSE = { es: [['vale', 'amount'], ['de acuerdo', ['con']]], fr: [["d'accord", ['avec']]], pt: [['tá', 'always']] };
const AMOUNT = { es: ['un', 'una', 'uno', 'mucho', 'mucha', 'muchos', 'muchas', 'poco', 'poca', 'pocos', 'pocas', 'nada', 'tanto', 'demasiado'] };
// A number or an amount (folded word of words(…)): "diez", "10", "veintiún", "mucho".
function amount(w, lang) {
  if (!w) return false;
  if (/^\d/.test(w)) return true;
  const id = lang.slice(0, 2);
  const set = (amountSets[id] ||= new Set([...Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat(), ...(AMOUNT[id] || [])]
    .flatMap((x) => words(x, lang).split(' ')).map((x) => fold(x, lang))));
  return set.has(w);
}
const amountSets = {};
const POLITE_LEAD = { fr: ['oui', 'non'], de: ['ja', 'nein'] };
const WARMER = {
  es: [['muchas gracias', 'gracias'], ['muchísimas gracias', 'gracias']], fr: [['merci beaucoup', 'merci']],
  it: [['grazie mille', 'grazie'], ['grazie tante', 'grazie']], pt: [['muito obrigado', 'obrigado'], ['muito obrigada', 'obrigada']],
  de: [['danke schön', 'danke'], ['danke sehr', 'danke'], ['vielen Dank', 'danke']],
};
// Does this answer open with a word of POLITE_FRONT of the same kind as one put in front of it (front: the words
// put there)? A greeting or an "OK" before a greeting or an "OK" ("Hola, buenos días" for "Buenos días") is another
// greeting, said wrong; so is an "excuse me" before one ("Perdón, perdón, ¿cuánto?"). A greeting before an "excuse
// me" is not: "Hola, perdón, ¿la playa?" for "Perdón, ¿la playa?".
function greets(answer, lang, front = []) {
  const key = (f) => fold(words(f, lang), lang);
  const w = ` ${key(answer)} `;
  const opens = (POLITE_FRONT[lang.slice(0, 2)] || []).find((f) => w.startsWith(` ${key(f)} `));
  if (!opens) return false;
  const sorry = (f) => POLITE_KINDS.sorry.some((x) => key(x) === key(f));
  return front.some((f) => sorry(f) === sorry(opens));
}
// For each word of words(input), whether a pause — a comma, a stop, a dash — follows it in what was typed.
function pausesAfter(input, lang) {
  const out = [];
  for (const m of lower(input, lang).replace(APOS, ' ').matchAll(/[^\s¿¡?!.,;:"«»„“”‚()[\]…—–\-/\u2063]+|[,;:.!?…—–]/g)) {
    if (/^[,;:.!?…—–]$/.test(m[0])) { if (out.length) out[out.length - 1] = true; } else out.push(false);
  }
  return out;
}
// The answer without its polite edges: [{ core, extra, single }] — single: the core may be one word.
function politeCores(input, lang) {
  const id = lang.slice(0, 2);
  if (!POLITE[id]) return [];
  const key = (x) => fold(x, lang);
  const raw = words(input, lang).split(' ').filter(Boolean), toks = raw.map(key);
  const pause = pausesAfter(input, lang);
  const out = [];
  for (const [warm, plain] of WARMER[id] || []) if (toks.join(' ') === key(words(warm, lang))) out.push({ core: plain, extra: warm, single: true, plain, front: [] });
  // Each phrase both with its apostrophe as a break and without it (s il vous plait, sil vous plait),
  // kept with its written form for the note.
  const forms = (list) => list.flatMap((p) => [key(words(p, lang)), key(normalize(p, lang))].map((k) => ({ w: k.split(' '), p })));
  const phrases = forms(POLITE[id]);
  const noWords = new Set((YES_NO[id] || []).filter((y, i) => i > 0 && y !== 'si' && y !== 'doch').map(key));
  const needsPause = new Map((FRONT_PAUSE[id] || []).flatMap(([w, when]) => [key(words(w, lang)), key(normalize(w, lang))].map((k) => [k, when])));
  const pauseNeeded = (lead, next) => {
    const when = needsPause.get(lead);
    return when === 'always' || (when === 'amount' ? amount(next, lang) : Array.isArray(when) && when.includes(next));
  };
  const leads = [...phrases, ...forms(POLITE_FRONT[id] || []), ...(POLITE_LEAD[id] || []).map((p) => ({ w: [p], p }))];
  const longest = (list) => list.reduce((x, y) => (y.w.length > x.w.length ? y : x), { w: [], p: '' });
  const at = (from) => longest(leads.filter(({ w }) => w.every((x, k) => toks[from + k] === x)));
  const back = (to) => longest(phrases.filter(({ w }) => w.length <= to && w.every((x, k) => toks[to - w.length + k] === x)));
  // (a lead that needs a pause after it, and a "no" that needs one unless the answer after it is negated)
  const starts = [{ n: 0, said: [], pause: true, no: true }], ends = [{ n: toks.length, said: [] }];
  for (let k = 0; k < 2; k++) {
    const s = starts[k], m = at(s.n);
    if (!m.w.length) break;
    const end = s.n + m.w.length, paused = !!pause[end - 1], one = m.w.join(' ');
    starts.push({ n: end, said: [...s.said, m.p], pause: s.pause && (paused || !pauseNeeded(one, toks[end])), no: s.no && (paused || !noWords.has(one)) });
  }
  for (let k = 0; k < 2; k++) {
    const m = back(ends[k].n);
    if (!m.w.length) break;
    ends.push({ n: ends[k].n - m.w.length, said: [m.p, ...ends[k].said] });
  }
  const yes = (YES_NO[id] || []).filter((y, i) => i === 0 || y === 'si' || y === 'doch'), lead = new Set(YES_NO[id] || []);
  for (const { n: a, said: pre, pause: paused, no } of starts) for (const { n: b, said: post } of ends) {
    if ((!a && b === toks.length) || b - a < 1 || !paused) continue;
    const core = raw.slice(a, b);
    // (no yes before a negated answer, and no yes / no before an answer that is one: "Non, oui")
    const before = toks.slice(0, a);
    const negated = !!NEGATED[id]?.test(core.join(' '));
    if (before.some((w) => lead.has(w)) && (lead.has(toks[a]) || (before.some((w) => yes.includes(w)) && negated))) continue;
    // (a "no" before an answer that is not negated, without a pause after it, makes another sentence: spoken,
    // "Nein ich habe Zeit" may be heard either way — see answerForms)
    if (!no && !negated) continue;
    out.push({ core: core.join(' '), extra: [...pre, ...post].join(', '), single: false, front: pre.filter((x) => (POLITE_FRONT[id] || []).includes(x)) });
  }
  return out;
}

// What each of those words does: thanks, an apology or an "excuse me", a greeting, a "please", an "OK".
const POLITE_KINDS = {
  thanks: ['gracias', 'muchas gracias', 'merci', 'merci beaucoup', 'grazie', 'grazie mille', 'obrigado', 'obrigada', 'muito obrigado', 'muito obrigada',
    'danke', 'danke schön', 'vielen Dank'],
  sorry: ['perdón', 'perdona', 'perdone', 'disculpa', 'disculpe', 'oye', 'oiga', 'excusez-moi', 'pardon', 'scusi', 'scusa', 'desculpa', 'desculpe',
    'entschuldigung', 'entschuldigen Sie'],
  hello: ['hola', 'buenas', 'buenos días', 'buenas tardes', 'buenas noches', 'hallo', 'guten Tag', 'bonjour', 'bonsoir', 'salut', 'buongiorno', 'buonasera',
    'salve', 'ciao', 'oi', 'olá', 'bom dia', 'boa tarde', 'boa noite'],
  please: ['por favor', "s'il vous plaît", "s'il te plaît", 'per favore', 'bitte'],
  ok: ['vale', 'de acuerdo', 'bueno', 'pues', 'okay', 'ok', "d'accord", 'va bene', 'tá', 'beleza'],
};

// The other way round: a listed answer said without its polite word ("Y un vaso de agua, por favor." said as "Y un
// vaso de agua"). A word of POLITE at either edge, or of POLITE_FRONT in front, set off from the rest by a comma or a
// stop, comes off with its comma; what is left keeps two words at least ("Agua, por favor." stays). → every such
// shorter form (the front off, the end off, both), in that order; [] when there is none. (js/scenes.js: a scene's
// listed answers; a learner may leave the "please" out.)
// keep: the kinds of POLITE_KINDS that stay — what the turn asks for ("Thank them and say goodbye": its thanks is
// the answer, not an extra).
export function politeBare(text, lang = '', { keep = [] } = {}) {
  const id = lang.slice(0, 2);
  if (!POLITE[id] && !POLITE_FRONT[id]) return [];
  const key = (x) => fold(words(x, lang), lang);
  const kept = new Set(keep.flatMap((k) => POLITE_KINDS[k] || []).flatMap((p) => [key(p), fold(normalize(p, lang), lang)]));
  const both = (list) => new Set(list.flatMap((p) => [key(p), fold(normalize(p, lang), lang)]).filter((x) => !kept.has(x)));
  const backs = both(POLITE[id] || []);
  const fronts = both([...(POLITE[id] || []), ...(POLITE_FRONT[id] || [])]);
  const enough = (t) => words(t, lang).split(' ').filter(Boolean).length >= 2;
  // (the new first word takes the capital, after any opening ¿ ¡ « of its own; an opening ¡ or ¿ of the piece taken
  // off goes to the rest when the rest still closes with its ! or ?)
  const capital = (t) => t.replace(/^([^\p{L}]*)(\p{L})/u, (m, pre, ch) => pre + ch.toLocaleUpperCase(lang || undefined));
  const front = (t) => {
    const m = /^([¡¿«"„“]*)([^,.!?;:…¡¿]+?)\s*([,.!?;:…]+)\s*/u.exec(t);
    if (!m || !fronts.has(key(m[2]))) return null;
    let rest = t.slice(m[0].length).trim();
    if (!rest || !enough(rest)) return null;
    const open = m[1].replace(/[«"„“]/g, '');
    if (open && !/^[¡¿]/.test(rest) && (open.includes('¡') ? /!\s*$/ : /\?\s*$/).test(rest)) rest = open.slice(-1) + rest;
    return capital(rest);
  };
  const back = (t) => {
    const m = /\s*[,;.!?…]+\s*([^,;.!?…¡¿«»"„“]+?)\s*([.!?…]*)\s*$/u.exec(t);
    if (!m || !backs.has(key(m[1]))) return null;
    const rest = t.slice(0, m.index).trim();
    if (!rest || !enough(rest)) return null;
    return /[.!?…]$/.test(rest) ? rest : rest + (m[2] || '.');
  };
  const src = String(text ?? '').trim();
  const seen = new Set([src]);
  let round = [src];
  for (let k = 0; k < 2 && round.length; k++) {
    const next = [];
    for (const t of round) for (const x of [front(t), back(t)]) if (x && !seen.has(x)) { seen.add(x); next.push(x); }
    round = next;
  }
  return [...seen].slice(1);
}

// polite: a polite word at the edge of an otherwise exactly right answer is fine (above): 'ok' (or 'accent'),
// with a note. Off where the exact words were given (pronouns: false — dictation, reading aloud): there a
// word that was not said is a mistake.
// digits: a number typed as digits ("Ça coûte 5 euros.") counts, as 'spelling' — the answer reads right, the
// word is still to learn: the session then shows the word against the digit and rates it below a clean
// answer — with a nudge to learn to write the word. Not in a literacy course (typos: false), where writing
// the word is the skill, and not where the words were given (pronouns: false — dictation): there the
// number word was what was said.
// A right answer may carry note: { code: 'polite' | 'digits', en, he } and a wrong one why: { code, en, he }
// (a sound slip, see soundSlip) — one line to show under the verdict. [[…]] marks the target language.
// punct: in the literacy course, { course, unit } of the item (typed answers only, never speech): its commas
// and capitals are checked too (js/punct.js) — a warning before unit 16, a wrong answer from there on.
export function checkTyped(input, targets, opts = {}) {
  if (opts.punct) {
    const r = checkTyped(input, targets, { ...opts, punct: null });
    // (the answers that are the same words as the one it was taken for — "Спасибо Вам за все!" and "Спасибо вам за
    // все!" — are each asked about their marks: the one written as it was typed is the one meant)
    const lang = opts.lang || '';
    const alike = r.result === 'wrong' || typeof r.best !== 'string' ? []
      : targets.filter((t) => typeof t === 'string' && t !== r.best && normalize(t, lang) === normalize(r.best, lang));
    return yoNote(withPunct(r, input, opts.punct, alike), input, opts.punct, lang);
  }
  targets = pausedLeads(input, targets);
  const r = grade(input, targets, opts);
  if (r.result !== 'wrong') return r;
  const { lang = '', pronouns = true, typos = true, anyNumber = false } = opts;
  const { polite = pronouns, digits = typos && pronouns } = opts;
  const inner = { ...opts, polite: false, digits: false };
  if (digits && !anyNumber && /\d/.test(String(input))) {
    for (const text of spelledOut(String(input), lang).slice(1)) {
      const d = grade(text, targets, inner);
      if (d.result === 'wrong') continue;
      const typed = new Set(words(input, lang).split(' ').map((w) => fold(w, lang)));
      const learn = words(d.best, lang).split(' ').filter((w) => w && !typed.has(fold(w, lang))).join(' ');
      return { ...d, result: 'spelling', input: r.input, note: { code: 'digits', en: `Right. Learn to write it in words too: [[${learn}]].`, he: `נכון. כדאי ללמוד לכתוב את זה גם במילים: [[${learn}]].` } };
    }
  }
  if (polite) {
    for (const { core, extra, single, plain, front } of politeCores(input, lang)) {
      const p = grade(core, targets, inner);
      if ((p.result !== 'ok' && p.result !== 'accent') || (!single && words(p.best, lang).split(' ').length < 2)) continue;
      // (a greeting is no extra where the answer opens with a greeting or an "OK" itself: "Hola, buenos días" for
      // "Buenos días" is another greeting, said wrong — greets)
      if (front.length && greets(p.best, lang, front)) continue;
      const note = plain ? { en: `Right — [[${extra}]] is a warmer [[${plain}]].`, he: `נכון — [[${extra}]] זה [[${plain}]] חם יותר.` }
        : { en: `Right — and adding [[${extra}]] is fine.`, he: `נכון — וגם התוספת [[${extra}]] בסדר.` };
      return { ...p, input: r.input, note: { code: 'polite', extra, ...note } };
    }
  }
  return r;
}

// The literacy course writes ё until unit 33, where real print begins and drops it (ещё → еще). A word typed with е
// for that ё is right — print does the same — and is said so, with the word as the course writes it, so that the
// letter is not lost ("Right — print often writes е; this word has ё: жёлтый"). From unit 33 on there is no note.
// punct: { course, unit } as checkTyped takes it.
export function yoNote(r, input, punct, lang = '') {
  if (!r || r.result === 'wrong' || r.note || !punct?.course || !String(lang || punct.course.lang || '').startsWith('ru')) return r;
  const at = (id) => punct.course.unitById?.[id]?.index ?? -1;
  const here = at(punct.unit), from = at('ru33');
  if (here < 0 || (from >= 0 && here >= from)) return r;
  const typed = new Set((String(input).toLowerCase().match(/\p{L}+/gu) || []));
  for (const raw of String(r.best || '').match(/[\p{L}́]+/gu) || []) {
    const w = raw.replace(/́/g, '');
    const low = w.toLowerCase();
    if (!low.includes('ё') || typed.has(low) || !typed.has(low.replace(/ё/g, 'е'))) continue;
    return { ...r, note: { code: 'yo', en: `Right — print often writes е; this word has ё: [[${w}]].`, he: `נכון — בדפוס כותבים לא פעם е; במילה הזאת יש ё: [[${w}]].` } };
  }
  return r;
}

// Elided words that are just as right written out in full, per language: [the elided word as words(…) leaves
// it, its full form, the words it elides before]. Italian dov'è / dove è, com'è / come è, cos'è / cosa è,
// quand'è / quando è, quant'è / quanto è, anch'io / anche io, mezz'ora / mezza ora — either way round. Only
// these: c'è is never "ci è", l'acqua never "la acqua", un'amica not "una amica"; and French has none, its full
// forms are wrong (je ai, le ami, si il).
const ELISION = {
  it: [['dov', 'dove', 'è era eri ero erano eravamo eravate'], ['com', 'come', 'è era eri ero erano eravamo eravate'],
    ['cos', 'cosa', 'è era hai ha'], ['quand', 'quando', 'è era'], ['quant', 'quanto', 'è era'], ['anch', 'anche', 'io'], ['mezz', 'mezza', 'ora']],
};
const ELISION_OF = Object.fromEntries(Object.entries(ELISION).map(([id, list]) => [id, list.flatMap(([short, full, before]) => {
  const next = new Set(before.split(' ').map((w) => w.normalize('NFC')));
  return [[short, full, next], [full, short, next]];
})]));
// A text of words(…) with each such elision written the other way (every one at once, and each alone). (Made once
// per text: memo.)
const elisionForms = memo((s, lang) => elisionFormsOf(s, lang));
function elisionFormsOf(s, lang) {
  const pairs = ELISION_OF[lang.slice(0, 2)];
  if (!pairs) return [];
  const w = s.split(' ');
  const sites = [];
  w.forEach((x, k) => {
    const p = pairs.find(([from, , next]) => x === from && next.has(w[k + 1]));
    if (p && sites.length < 3) sites.push([k, p[1]]);
  });
  if (!sites.length) return [];
  const out = new Set();
  for (let mask = 1; mask < 1 << sites.length; mask++) {
    out.add(w.map((x, k) => sites.find(([j], i) => j === k && mask & (1 << i))?.[1] ?? x).join(' '));
  }
  return [...out];
}

// A result whose best is found on first reading (then kept as a plain value, which may be written over).
function lazyBest(r, find) {
  const keep = (o, v) => Object.defineProperty(o, 'best', { value: v, enumerable: true, configurable: true, writable: true });
  return Object.defineProperty(r, 'best', { enumerable: true, configurable: true, get() { const v = find(); keep(this, v); return v; }, set(v) { keep(this, v); } });
}

// ownName: the stand-in name (Dani) may be the learner's own — only in sentences about the learner, not
// in a conversation line where Dani is a character, and not in dictation, where it is what was said.
// slots: the names and places of the answers stand for the learner's own (withSlots) — true: all of them (a scene's
// slot group); 'own': only the stand-in places, Israel and Tel Aviv (a scene's other groups).
// hyphens: a hyphen inside a Russian word is spelling (кто-то, что-нибудь, по-русски), taught as a rule:
// typed without it ("кто то", "ктото") the word is wrong. Not for speech, where the recogniser spells.
function grade(input, targets, { lang = '', strict = false, lexicon = null, typos = true, pronouns = true, prompt = '', anyNumber = false, ownName = true, slots = false, hyphens = false } = {}) {
  // (names and places first: number masking lowercases the answers, and a slot is found by its capital)
  if (slots) targets = withSlots(targets.filter(Boolean), input, lang, lexicon, slots === 'own');
  const said = input;
  if (anyNumber) input = maskNumbers(input, lang);
  // The answers as they are shown (written right: the learner's own name in, and with a number free, the learner's
  // own numbers — withNumbersOf), and as they are compared (masked, with a number free).
  const written = ownName ? withOwnName(targets.filter(Boolean), input, lang, lexicon) : targets.filter(Boolean);
  const shown = anyNumber ? written.map((t) => maskNumbers(t, lang)) : written;
  const display = anyNumber ? (i) => withNumbersOf(written[i], said, lang) : (i) => shown[i];
  const keepHyphens = hyphens && lang.startsWith('ru');
  if (keepHyphens) input = joinHyphens(input);
  const u = normalize(input, lang);
  const us = words(input, lang);
  // What was typed, and the same with one added subject pronoun of the prompt's person left out.
  const extra = pronouns ? addedPronouns(prompt, lang) : [];
  // (only where the pronoun can be the subject: see pronounFits)
  const typedForms = [us, ...extra.flatMap((p) => {
    const w = us.split(' ');
    return w.map((x, k) => (fold(x, lang) === fold(p, lang) && w.length > 2 && pronounFits(w, k, p, prompt, lang) ? w.filter((_, j) => j !== k).join(' ') : null)).filter(Boolean);
  })];
  const added = typedForms.slice(1);
  const list = keepHyphens ? shown.map(joinHyphens) : shown;
  const exactForms = list.map((t) => normalize(t, lang));
  const spaced = list.map((t) => words(t, lang));
  // (a wrong answer is shown with the closest of the answers, by letters — measured only once someone asks for it:
  // a scene's turn grades many answers wrong on the way to one that is right, and never shows those)
  let near = -1;
  const nearest = () => {
    if (near < 0) {
      let bestDist = Infinity;
      near = 0;
      spaced.forEach((t, i) => {
        const d = distance(us, t, bestDist);
        if (d < bestDist) { bestDist = d; near = i; }
      });
    }
    return display(near);
  };
  const out = (result, i) => (i === undefined ? lazyBest({ result, input: u }, nearest) : { result, best: display(i), input: u });
  if (!us) return out('wrong');

  const exact = spaced.findIndex((t, i) => t === us || exactForms[i] === u);
  if (exact >= 0) return out('ok', exact);

  // Each target with its acceptable shorter forms, and each of those with an elision written out in full or
  // the other way round (dov'è / dove è: ELISION) — not in a dictation, where what was said is to be written
  // (pronouns: false with typos: a recogniser, typos: false, writes either).
  const elide = pronouns || !typos;
  const forms = list.map((t, i) => {
    const own = [spaced[i], ...(pronouns ? pronounVariants(t, lang) : [])];
    return elide ? [...new Set([...own, ...own.flatMap((x) => elisionForms(x, lang))])] : own;
  });
  // What was typed against the target with its own pronouns left out, or — with a pronoun added — against
  // the whole target: never both at once, which would turn "мы" into "ты".
  const optional = forms.findIndex((f, i) => f.includes(us) || added.includes(spaced[i]));
  if (optional >= 0) return out('ok', optional);

  const german = lang.startsWith('de'); // ae/oe/ue/ss are legitimate spellings, strict or not
  const typedFolded = typedForms.map((x) => fold(x, lang));
  // Accents compared with the apostrophes taken out too ("sil vous plait" for "s'il vous plaît"):
  // leaving out both is no worse than leaving out either.
  // Not where the elided word itself carries the accent (dov'è, c'è): there "dove" has lost the verb.
  const glueOk = list.map((t) => !/['’‘`´][^\x00-\x7F]/.test(t.normalize('NFC')));
  const fu = fold(u, lang);
  const folded = forms.findIndex((f, i) => f.some((t) => fold(t, lang) === typedFolded[0]) || typedFolded.slice(1).includes(fold(spaced[i], lang)) || (glueOk[i] && fold(exactForms[i], lang) === fu));
  if (folded >= 0) {
    // A mark added that makes another real word ("Je me levé" for "Je me lève", "Ça marché" for "Ça marche",
    // "Je t'invité"): a different form of the verb, not a missing accent. Wrong, and said so.
    const other = german ? null : markedOther(typedForms, forms[folded], lang, lexicon);
    if (other) return { ...out('wrong', folded), why: otherWordNote(other.typed, other.target) };
    return out(german ? 'ok' : strict ? 'wrong' : 'accent', folded);
  }

  const loose = !strict || german;
  const same = loose ? (a, b) => fold(a, lang) === fold(b, lang) : (a, b) => a === b;
  const known = (a) => !!lexicon && (lexicon.has(a) || (loose && foldedLexicon(lexicon, lang).has(fold(a, lang))));
  // Word by word, both with the apostrophes as word breaks and with them taken out.
  const pairs = [];
  let why = null, slip = null;
  for (let i = 0; i < forms.length; i++) {
    for (const form of forms[i]) pairs.push([i, form, us, false]);
    if (exactForms[i] !== spaced[i] && glueOk[i]) pairs.push([i, exactForms[i], u, true]);
  }
  // (with the apostrophes taken out, "mhabile" is m' + habile, a real word: the elided piece comes off first)
  const heads = list.map((t) => elided(t, lang));
  const knownGlued = (a, i) => heads[i].some((x) => a.length > x.length + 1 && a.startsWith(x) && known(a.slice(x.length)));
  for (const [i, form, typed, glued] of pairs) {
    const uw = typed.split(' ');
    {
      const tw = form.split(' ');
      if (tw.length !== uw.length) continue;
      const diff = tw.map((w, k) => k).filter((k) => !same(tw[k], uw[k]));
      if (diff.length !== 1) continue;
      const a = uw[diff[0]], b = tw[diff[0]];
      // n for ñ and the like: the right word with a mark missing, not a typo.
      if (!marksMatter(lang) && bare(a) === bare(b)) return out(strict ? 'wrong' : 'accent', i);
      if (!typos) continue;
      // A slip counts as a typo only in a long enough word, when it is the kind of slip a finger makes
      // (see fingerSlip) and what was typed is not itself a word of the language.
      const fa = loose ? fold(a, lang) : a, fb = loose ? fold(b, lang) : b;
      // (b for v in Spanish sits next to it on the keyboard, but sounds the same: a spelling slip, below)
      const heard = SOUNDS[lang.slice(0, 2)];
      // (nor a gerund for a participle, "ocupando" for "ocupado": grammar, one letter apart)
      const gerund = /^(es|pt|it)/.test(lang) && [[fa, fb], [fb, fa]].some(([x, y]) => x.endsWith('ndo') && y === x.slice(0, -3) + 'do');
      // (a sound the language tells apart is not a slip of the finger: vorei, ciamo, caro for carro)
      const sound = soundSlip(fa, fb, lang);
      if (sound) { why ||= { code: sound, ...SOUND_NOTES[sound], at: i }; continue; }
      // (nor a verb taught as irregular, given its regular ending: prendez for prenez)
      const reg = regularised(a, b, lang, lexicon);
      if (reg) { why ||= { ...irregularNote(reg), at: i }; continue; }
      if (fb.length >= 5 && fingerSlip(fa, fb) && !known(a) && !(glued && knownGlued(a, i)) && !gerund && !(heard && heard(fa) === heard(fb))) return out('typo', i);
      // (any other one-letter slip in a word of the course, the rest right — "fromaje" for "fromage": no typo, and so
      // wrong, but a near miss, with the word written right — NEAR_MISS)
      if (!slip && !glued && b.length >= 3 && !gerund && !known(a) && known(b) && distance(fa, fb, 2) === 1) slip = { i, a, b };
    }
  }
  // Spelled the way it sounds (Spanish: a silent h left out, b for v, y for ll): the learner knows the
  // phrase; only the spelling is off. Counted, with the spelling shown. Not with strict accents.
  const sounds = SOUNDS[lang.slice(0, 2)];
  if (sounds && !strict && typos) {
    const fus = fold(us, lang), su = sounds(fus);
    const other = OTHER_WORD[lang.slice(0, 2)] || new Set();
    // (each word that differs must not be another word: compared word by word)
    const heardRight = (t) => {
      const ft = fold(t, lang);
      if (sounds(ft) !== su) return false;
      const tw = ft.split(' '), uw = fus.split(' ');
      return tw.length !== uw.length || !uw.some((w, k) => w !== tw[k] && other.has(w));
    };
    const hit = forms.findIndex((f) => f.some(heardRight));
    if (hit >= 0) return out('spelling', hit);
  }
  // French "de Israël" for "d'Israël", "je ai" for "j'ai" (or "d'Paris" for "de Paris"): the answer, but for its
  // elision. Wrong, and a near miss: the answer written right, and why (NEAR_MISS).
  const el = lang.startsWith('fr') ? elisionSlip(us, forms, lang) : null;
  if (el) {
    const r = out('wrong', el.at);
    return { ...r, why: elisionNote(el, piece(said, el.typed, lang) || el.typed.join(el.keep ? "'" : ' '), piece(r.best, el.right, lang) || el.right.join(el.keep ? ' ' : "'")) };
  }
  if (why) return { ...out('wrong', why.at), why: { code: why.code, en: why.en, he: why.he } };
  if (slip) {
    const r = out('wrong', slip.i);
    return { ...r, why: oneLetterNote(piece(said, [slip.a], lang) || slip.a, piece(r.best, [slip.b], lang) || slip.b) };
  }
  return out('wrong');
}

// ── Near misses ──────────────────────────────────────────────────────────────
// A wrong answer that is a listed answer but for one small thing, said with why (a `why` of one of these codes) and
// the answer written right (best): a French elision ("de Israël" for "d'Israël"), or one letter off in a word of the
// course that is no finger slip ("fromaje" for "fromage"). Not counted as right — a scene shows it as a near miss
// (js/scenes.js gradeTurn: near), the session as a wrong answer with the line why.
export const NEAR_MISS = new Set(['elision', 'one-letter']);
// The French words that lose their vowel before a vowel or a silent h, and what they become (as words(…) writes them).
const ELIDES_FR = new Map(Object.entries({ de: 'd', le: 'l', la: 'l', je: 'j', me: 'm', te: 't', se: 's', ne: 'n', que: 'qu', ce: 'c' }));
const UNELIDES_FR = new Map(Object.entries({ d: ['de'], l: ['le', 'la'], j: ['je'], m: ['me'], t: ['te'], s: ['se'], n: ['ne'], qu: ['que'], c: ['ce'] }));
const VOWEL_OR_H = /^[aeiouyàâäéèêëîïôöûüœæh]/u, CONSONANT_START = /^[bcçdfgjklmnpqrstvwxz]/u;
// What was typed (words(…)) is a listed answer once its elisions are made right: each word that should lose its vowel
// before a vowel or an h made to lose it (si before il: s'il), or the other way — an elided word before a consonant
// written in full. → { at, typed: [word, next], right: [elided word, next] (or the full ones), keep } or null.
function elisionSlip(us, forms, lang) {
  const w = us.split(' ');
  const tries = [];
  const fwd = w.map((x, k) => ((ELIDES_FR.has(x) && VOWEL_OR_H.test(w[k + 1] || '')) || (x === 'si' && /^ils?$/.test(w[k + 1] || '')) ? (ELIDES_FR.get(x) || 's') : x));
  if (fwd.some((x, k) => x !== w[k])) tries.push([fwd, false]);
  for (const pick of [0, 1]) {
    const back = w.map((x, k) => (UNELIDES_FR.has(x) && CONSONANT_START.test(w[k + 1] || '') ? UNELIDES_FR.get(x)[Math.min(pick, UNELIDES_FR.get(x).length - 1)] : x));
    if (back.some((x, k) => x !== w[k])) tries.push([back, true]);
  }
  for (const [fixed, keep] of tries) {
    const f = fold(fixed.join(' '), lang);
    const at = forms.findIndex((list) => list.some((t) => fold(t, lang) === f));
    if (at < 0) continue;
    const k = fixed.findIndex((x, j) => x !== w[j]);
    return { at, keep, word: keep ? fixed[k] : w[k], typed: [w[k], w[k + 1]], right: [fixed[k], w[k + 1]] };
  }
  return null;
}
// The words of a text, each with where it stands (WORD_RE).
const wordsAt = (s, lang) => [...String(s ?? '').matchAll(WORD_RE)].map((m) => ({ k: fold(words(m[0], lang), lang), from: m.index, to: m.index + m[0].length }));
// The piece of a text that is these words (as words(…) writes them, accents aside), as it is written there: "Israël"
// for israel, "d'Israël" for [d, israël]. '' if it is not there.
function piece(text, ws, lang) {
  const keys = ws.map((x) => fold(x, lang)), at = wordsAt(text, lang);
  for (let i = 0; i + keys.length <= at.length; i++) {
    if (keys.every((x, j) => at[i + j].k === x)) return String(text).slice(at[i].from, at[i + keys.length - 1].to);
  }
  return '';
}
function elisionNote({ word, keep }, typed, right) {
  return keep
    ? { code: 'elision', en: `In French [[${word}]] keeps its vowel before a consonant: [[${right}]], not [[${typed}]].`, he: `בצרפתית המילה [[${word}]] שומרת על התנועה שלה לפני עיצור: [[${right}]], לא [[${typed}]].` }
    : { code: 'elision', en: `In French [[${word}]] drops its vowel before a vowel or a silent h: [[${right}]], not [[${typed}]].`, he: `בצרפתית המילה [[${word}]] מאבדת את התנועה שלה לפני תנועה או h אילמת: [[${right}]], לא [[${typed}]].` };
}
const oneLetterNote = (typed, right) => ({ code: 'one-letter', en: `Almost — one letter is off: [[${right}]], not [[${typed}]].`, he: `כמעט — הבדל של אות אחת: [[${right}]], לא [[${typed}]].` });

// A hyphen between two letters becomes a non-breaking hyphen, which the comparison keeps as a letter.
const joinHyphens = (s) => String(s).replace(/(\p{L})[-‐‑](?=\p{L})/gu, '$1\u2011');

// Splits a line into the pieces that are compared one by one: words, and the halves of hyphenated or
// elided words ("Excusez-" + "moi,", "m'" + "appelle"). glue = no space before this piece.
function pieces(s) {
  const out = [];
  for (const chunk of String(s).trim().split(/\s+/).filter(Boolean)) {
    const parts = chunk.match(/[^'’‘`´\-–—]*['’‘`´\-–—]+|[^'’‘`´\-–—]+/g) || [chunk];
    parts.forEach((w, k) => out.push({ w, glue: k > 0 }));
  }
  return out;
}

// Letter-level comparison of one typed word with the word it should have been: which letters of each
// differ. Returns null when the two are too far apart to be "the same word, misspelled".
export function letterDiff(typed, target, lang = '', { strict = false } = {}) {
  const ch = (c) => {
    const n = normalize(c, lang);
    return strict && !lang.startsWith('de') ? n : fold(n, lang);
  };
  const a = [...String(typed)], b = [...String(target)];
  const ka = a.map(ch), kb = b.map(ch);
  const sa = ka.join(''), sb = kb.join('');
  if (!sa || !sb || distance(sa, sb) > Math.max(1, Math.floor(Math.max(sa.length, sb.length) / 3))) return null;
  const m = a.length, n = b.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
    L[i][j] = ka[i] && ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const aOk = ka.map((k) => !k), bOk = kb.map((k) => !k); // punctuation is never "wrong"
  // …but an elision's apostrophe is a letter's place: "d'" for "de" (and "de" for "d'") has it to put right
  const apo = (x) => /['’‘`´]$/.test(x.join(''));
  if (apo(b) && !apo(a)) bOk[n - 1] = false;
  if (apo(a) && !apo(b)) aOk[m - 1] = false;
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (ka[i] && ka[i] === kb[j]) { aOk[i] = bOk[j] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  // Join neighbouring letters with the same state, so "рест[а]ран" renders as three spans, not eight.
  const runs = (chars, ok) => chars.reduce((out, c, k) => {
    const last = out[out.length - 1];
    if (last && last.ok === ok[k]) last.t += c; else out.push({ t: c, ok: ok[k] });
    return out;
  }, []);
  return { typed: runs(a, aOk), target: runs(b, bOk) };
}

// Word-level diff (longest common subsequence) for showing what was missed. A wrong word that is the
// right word misspelled also gets a letter-level comparison (letters), so the slip itself is shown.
// strict: accents count (so a missing accent is highlighted when it was the reason for "wrong").
export function diffWords(input, target, lang = '', { strict = false } = {}) {
  const key = strict && !lang.startsWith('de') ? (w) => normalize(w, lang) : (w) => fold(normalize(w, lang), lang);
  const shown = pieces(target), typed = pieces(input);
  const tw = shown.map((p) => key(p.w)), uw = typed.map((p) => key(p.w));
  const m = tw.length, n = uw.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      L[i][j] = tw[i] && tw[i] === uw[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const tOk = new Array(m).fill(false), uOk = new Array(n).fill(false);
  const anchors = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (tw[i] && tw[i] === uw[j]) { tOk[i] = uOk[j] = true; anchors.push([i, j]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  // A piece that is only punctuation is never right or wrong.
  const out = {
    target: shown.map((p, k) => ({ ...p, ok: tOk[k] || !tw[k] })),
    input: typed.map((p, k) => ({ ...p, ok: uOk[k] || !uw[k] })),
    matched: L[0][0],
    total: tw.filter(Boolean).length,
  };
  // Between two matched words, the k-th wrong typed word stands for the k-th missed target word.
  anchors.push([m, n]);
  let pi = -1, pj = -1;
  for (const [ai, aj] of anchors) {
    const ts = out.target.slice(pi + 1, ai).filter((p) => !p.ok);
    const us = out.input.slice(pj + 1, aj).filter((p) => !p.ok);
    if (ts.length === us.length) {
      ts.forEach((t, k) => {
        const d = letterDiff(us[k].w, t.w, lang, { strict });
        if (d) { us[k].letters = d.typed; t.letters = d.target; t.typed = us[k].w; }
      });
    }
    pi = ai; pj = aj;
  }
  return out;
}

// A recogniser may write a spoken number as digits and a currency as a sign. Returns the transcript
// with them spelled out, in every plausible spelling (a few at most).
const CURRENCY = { es: ['euros', 'euro'], pt: ['euros', 'euro'], fr: ['euros', 'euro'], it: ['euro'], de: ['euro'], ru: ['евро'] };
// How a clock time is said: h:mm → the phrases people use, with the numbers still as digits.
const CLOCK = {
  es: (h, m, n) => (m === 0 ? [`${h}`, `${h} en punto`] : m === 15 ? [`${h} y cuarto`] : m === 30 ? [`${h} y media`]
    : m === 45 ? [`${n} menos cuarto`, `${h} y ${m}`] : [`${h} y ${m}`]),
  de: (h, m, n) => (m === 0 ? [`${h} Uhr`, `${h}`] : m === 30 ? [`halb ${n}`, `${h} Uhr ${m}`] : m === 15 ? [`Viertel nach ${h}`, `${h} Uhr ${m}`]
    : m === 45 ? [`Viertel vor ${n}`, `${h} Uhr ${m}`] : [`${h} Uhr ${m}`]),
  fr: (h, m, n) => { const hr = (x) => `${x} ${x === 1 ? 'heure' : 'heures'}`; return m === 0 ? [hr(h)] : m === 30 ? [`${hr(h)} et demie`, `${hr(h)} ${m}`]
    : m === 15 ? [`${hr(h)} et quart`, `${hr(h)} ${m}`] : m === 45 ? [`${hr(n)} moins le quart`, `${hr(h)} ${m}`] : [`${hr(h)} ${m}`]; },
  it: (h, m, n) => (m === 0 ? [`${h}`] : m === 30 ? [`${h} e mezza`, `${h} e ${m}`] : m === 15 ? [`${h} e un quarto`, `${h} e ${m}`]
    : m === 45 ? [`${n} meno un quarto`, `${h} e ${m}`] : [`${h} e ${m}`]),
  pt: (h, m) => (m === 0 ? [`${h} horas`, `${h}`] : m === 30 ? [`${h} e meia`, `${h} e ${m}`] : [`${h} e ${m}`]),
};
// The texts a transcript may stand for once times, prices with cents and R$ are said as words.
function readings(said, id) {
  let out = [said];
  const each = (re, fn) => {
    out = out.flatMap((t) => { const m = re.exec(t); return m ? fn(m).map((x) => t.slice(0, m.index) + x + t.slice(m.index + m[0].length)) : [t]; });
  };
  const clock = CLOCK[id];
  if (clock) {
    each(/\b(\d{1,2})[:.](\d{2})\b(\s*(?:h|Uhr)\b)?/, (m) => {
      const h = Number(m[1]), min = Number(m[2]);
      // "3.50" may also be a price: keep the digits as another reading.
      return h <= 24 && min < 60 ? [...clock(h, min, h === 12 ? 1 : (h % 24) + 1), m[0]] : [m[0]];
    });
  }
  const cur = (CURRENCY[id] || ['euros'])[0];
  each(/\b(\d+)[.,](\d{2})\s*(€|euros?\b|Euro\b)?/i, (m) => {
    const a = m[1], b = m[2].replace(/^0/, '');
    const forms = [`${a} ${cur} ${b}`, `${a} ${b}`];
    if (id === 'es') forms.push(`${a} con ${b}`, `${a} ${cur} con ${b}`);
    if (id === 'it' || id === 'pt') forms.push(`${a} ${cur} e ${b}`);
    return forms;
  });
  if (id === 'pt') each(/R\$\s*(\d+)/, (m) => [`${m[1]} ${m[1] === '1' ? 'real' : 'reais'}`]);
  return out;
}
function spelledOut(said, lang) {
  if (!/[\d€]/.test(said)) return [said];
  const id = lang.slice(0, 2);
  const all = [said];
  for (const reading of readings(String(said), id)) {
    let text = reading.replace(/€/g, ' € ');
    if (id === 'fr') text = text.replace(/(\d+)\s*h\b/g, (m, n) => `${n} ${n === '1' ? 'heure' : 'heures'}`);
    let variants = [[]];
    for (const tok of text.split(/\s+/).filter(Boolean)) {
      const digits = /^(\d{1,4})[.,;:!?]*$/.exec(tok);
      const options = tok === '€' ? CURRENCY[id] || [tok] : digits ? numberWords(Number(digits[1]), lang) : [tok];
      const use = options.length ? options : [tok];
      variants = variants.flatMap((v) => use.map((o) => [...v, o])).slice(0, 24);
    }
    all.push(...variants.map((v) => v.join(' ')));
  }
  return [...new Set(all)].slice(0, 64);
}

// Speech recognisers return real words without reliable accents or punctuation, so a spoken answer
// passes when every word matches once accents are ignored — and not otherwise: "mi padre" is not
// "mi madre". The learner can still overrule a recogniser that misheard.
export function checkSpoken(transcripts, targets, lang = '', lexicon = null, { pronouns = true, prompt = '', anyNumber = false, ownName = true, slots = false } = {}) {
  for (const said of transcripts) {
    for (const text of spelledOut(said, lang)) {
      const r = checkTyped(text, targets, { lang, lexicon, typos: false, pronouns, prompt, anyNumber, ownName, slots });
      if (r.result === 'ok' || r.result === 'accent') return { ok: true, heard: said };
    }
  }
  return { ok: false, heard: transcripts[0] || '' };
}

// ── Answering a heard question ───────────────────────────────────────────────
// People put a yes or no in front of an answer and "and you?" or "thanks" after it. Every listed answer
// is also right with those around it ("Sí, tengo tiempo.", "Bien, gracias, ¿y tú?").
const YES_NO = {
  es: ['sí', 'no'], fr: ['oui', 'non', 'si'], de: ['ja', 'nein', 'doch'], it: ['sì', 'no'], pt: ['sim', 'não'], ru: ['да', 'нет'],
};
// The words of a language that say no (as an answer: "No, gracias"), as words(…) writes them.
export const noWords = (lang = '') => (YES_NO[lang.slice(0, 2)] || []).filter((y, i) => i > 0 && y !== 'si' && y !== 'doch');
// …and yes.
export const yesWords = (lang = '') => (YES_NO[lang.slice(0, 2)] || []).filter((y, i) => i === 0 || y === 'si' || y === 'doch');
const BACK = {
  es: ['y tú', 'gracias', 'gracias y tú'], fr: ['et toi', 'et vous', 'merci', 'merci et toi', 'merci et vous'],
  de: ['und du', 'und dir', 'danke', 'danke und dir', 'danke und du'], it: ['e tu', 'grazie', 'grazie e tu'],
  pt: ['e você', 'obrigado', 'obrigada', 'obrigado e você', 'obrigada e você'], ru: ['а ты', 'спасибо', 'спасибо а ты'],
};
// A "yes" does not go before a negated answer ("Sí, no tengo hambre"), a "no" not before agreement
// ("No, claro"), and neither before an answer that already starts with one ("No, sí, por favor").
const NEGATED = {
  es: /(^|\s)(no|nunca|nada|tampoco)(?!\p{L})/u, it: /(^|\s)(no|non|mai|niente)(?!\p{L})/u, pt: /(^|\s)(não|nunca|nada)(?!\p{L})/u,
  ru: /(^|\s)(не|нет|никогда|ничего)(?!\p{L})/u, de: /(^|\s)(nicht|kein\p{L}*|nein|nie|nichts)(?!\p{L})/u, fr: /(^|\s)((ne|pas|non|jamais|rien)(?!\p{L})|n['’])/u,
};
const AGREEING = {
  es: ['claro', 'vale', 'por supuesto', 'perfecto', 'genial', 'bueno', 'de acuerdo'], fr: ['bien sûr', 'd’accord', "d'accord", 'volontiers', 'avec plaisir'],
  de: ['klar', 'gern', 'gerne', 'natürlich', 'okay', 'genau'], it: ['certo', 'volentieri', 'va bene', 'perfetto', 'certamente'],
  pt: ['claro', 'com certeza', 'perfeito', 'beleza'], ru: ['конечно', 'хорошо', 'давай', 'ладно', 'с удовольствием'],
};
// A "no" before an answer that is not negated is right only as an answer word, with its comma: "No, me gusta
// mucho." Without it the same words say the opposite ("No me gusta mucho" for "Me gusta mucho", "No me lo llevo",
// "Não gosto"), so a recogniser's transcript, which has no comma, never counts. Such a form is marked with this
// invisible separator after its comma; checkTyped keeps it only when what was typed (or heard) has the pause there.
export const PAUSE_MARK = '\u2063';
// Thanks and please, per language: "No, gracias" refuses what "Gracias" accepts.
const THANKS = { es: 'gracias muchas por favor', fr: 'merci beaucoup s il vous te plaît', it: 'grazie mille tante per favore', pt: 'obrigado obrigada muito por favor',
  de: 'danke schön sehr vielen dank bitte', ru: 'спасибо большое пожалуйста' };
const THANKS_SET = Object.fromEntries(Object.entries(THANKS).map(([id, list]) => [id, new Set(list.split(' '))]));
export function answerForms(answers, lang = '') {
  const id = lang.slice(0, 2);
  const yesNo = YES_NO[id] || [], tail = BACK[id] || [];
  const out = new Set();
  // (thanks or please first: "No, gracias…" refuses what "Gracias…" accepts)
  const thanksFirst = (x) => !!THANKS_SET[id]?.has(words(x, lang).split(' ')[0]);
  for (const a of answers) {
    const core = a.replace(/[.!?¡¿…]+\s*$/u, '').replace(/^[¡¿]/u, '');
    out.add(a);
    const plain = core.toLocaleLowerCase();
    const first = core.split(/\s+/)[0].replace(/[^\p{L}]/gu, '');
    // (an answer that is a yes or a no, "No." or "Sí, por favor", already has its lead; "No tengo hambre" does not)
    const opens = yesNo.includes(first.toLocaleLowerCase()) && (!/\s/.test(core.trim()) || /^\p{L}+\s*,/u.test(core));
    const yes = yesNo.filter((y, i) => i === 0 || y === 'si' || y === 'doch'), no = yesNo.filter((y) => !yes.includes(y));
    const agreeing = (AGREEING[id] || []).some((w) => plain === w || plain.startsWith(`${w} `) || plain.startsWith(`${w},`));
    const negated = !!NEGATED[id]?.test(plain);
    const leads = opens ? [] : negated ? no : agreeing || thanksFirst(plain) ? yes : yesNo;
    // (after "No," the answer's first word is no longer capitalised — unless it is a name)
    const low = SLOT_NAMES.has(first) ? core : core[0].toLocaleLowerCase() + core.slice(1);
    const lead = (y) => `${y},${no.includes(y) && !negated ? PAUSE_MARK : ''} ${low}`;
    for (const y of leads) out.add(lead(y));
    for (const b of tail) {
      out.add(`${core}, ${b}`);
      for (const y of leads) out.add(`${lead(y)}, ${b}`);
    }
  }
  return [...out];
}
// A form answerForms made, written as a sentence — for the answer shown written right (js/scenes.js gradeTurn): such a
// form has no end mark, so the one of the answer it was made from goes back on ("Oui, tu viens avec moi ?" for "Tu
// viens avec moi ?", and a Spanish ¿ or ¡ it opened with: "Sí, ¡claro que sí!"), and an "and you?" after it is a
// question ("Estoy bien, ¿y tú?", "Ça va, et toi ?", "Bien, gracias, ¿y tú?"), a thanks after it ends as the answer
// did ("Estoy bien, gracias."). answers: the listed answers the forms were made from — the one with the most words in
// common is the source (a name or a number in the form may be the learner's own). A form that ends with a mark of its
// own, or is no such form, is returned as it is.
const BACK_SHOWN = {
  es: { 'y tú': '¿y tú?', 'gracias y tú': 'gracias, ¿y tú?' }, fr: { 'et toi': 'et toi ?', 'et vous': 'et vous ?', 'merci et toi': 'merci, et toi ?', 'merci et vous': 'merci, et vous ?' },
  de: { 'und du': 'und du?', 'und dir': 'und dir?', 'danke und dir': 'danke, und dir?', 'danke und du': 'danke, und du?' }, it: { 'e tu': 'e tu?', 'grazie e tu': 'grazie, e tu?' },
  pt: { 'e você': 'e você?', 'obrigado e você': 'obrigado, e você?', 'obrigada e você': 'obrigada, e você?' }, ru: { 'а ты': 'а ты?', 'спасибо а ты': 'спасибо, а ты?' },
};
export function markForm(form, answers = [], lang = '') {
  if (typeof form !== 'string' || !form.trim()) return form;
  let text = form.split(PAUSE_MARK).join('').trim();
  if (/[.!?…»"”)]$/u.test(text)) return form;
  const id = lang.slice(0, 2);
  const low = (s) => s.toLocaleLowerCase();
  // the tail ("y tú", "gracias"), longest first
  let tail = '';
  for (const b of [...(BACK[id] || [])].sort((x, y) => y.length - x.length)) {
    if (low(text).endsWith(`, ${b}`)) { tail = b; text = text.slice(0, text.length - b.length - 2).trimEnd(); break; }
  }
  const bare = (a) => a.trim().replace(/[.!?¡¿…]+\s*$/u, '').replace(/^[¡¿]/u, '').trim();
  const firstLow = (x) => (x ? x[0].toLocaleLowerCase() + x.slice(1) : x);
  const strings = answers.filter((a) => typeof a === 'string' && a.trim());
  const listed = (x) => strings.find((a) => bare(a) === x || firstLow(bare(a)) === x) || null;
  // the yes or no in front — unless the whole text is a listed answer that starts with its own ("Sí, vale. ¿Dónde
  // estáis?": no lead was put before it, and its "Sí," is not taken off)
  let yn = new RegExp(`^(${(YES_NO[id] || []).join('|')}),\\s+`, 'iu').exec(text);
  const whole = yn ? listed(text) : null;
  if (whole) yn = null;
  if (!yn && !tail && !whole) return form;
  const lead = yn ? yn[0] : '';
  const body = yn ? text.slice(lead.length) : text;
  // (the answer it was made from: the one the form was made of, as answerForms makes it — else, where a name or a
  // number in it is the learner's own, the most words in common with the body, the first listed on a tie)
  let src = whole || listed(body);
  if (!src) {
    const have = new Set(words(body, lang).split(' '));
    let most = 0;
    for (const a of strings) {
      const n = words(a, lang).split(' ').filter((w) => w && have.has(w)).length;
      if (n > most) { most = n; src = a; }
    }
  }
  if (!src) return form;
  const end = /\s*[.!?…]+\s*$/u.exec(src)?.[0].trimEnd() || '';
  const open = /^[¡¿]/u.exec(src.trim())?.[0] || '';
  // (a body that already has its own opening mark keeps it: "nada más, gracias. ¿Me cobras")
  const opened = open && !/^[¡¿]/u.test(body) ? open + body : body;
  // (a Spanish ¿ or ¡ still open at the end is closed by its own mark — never by a full stop)
  const close = (x) => {
    const m = /[¡¿][^¡¿!?]*$/u.exec(x);
    return m ? x.replace(/\s*[.…]+$/u, '') + (m[0][0] === '¿' ? '?' : '!') : x;
  };
  if (!tail) return close(lead + opened + end);
  const shown = BACK_SHOWN[id]?.[tail];
  // an "and you?": a question after the answer, the answer closed where it opened with a mark of its own
  if (shown) return `${lead}${close(opened)}, ${shown}`;
  // a thanks: the answer's own end (a full stop where it had none)
  return close(`${lead}${opened}, ${tail}${end || '.'}`);
}

// The forms marked with PAUSE_MARK, kept (unmarked) where what was said has a pause right after that "no" — its
// first "no", wherever a greeting or a thanks put it ("Hola, no, me gusta mucho") — and left out where it has none
// ("No me gusta mucho", "Hola, no me gusta mucho": a comma after the greeting is not one after the "no").
function pausedLeads(input, targets) {
  if (!targets.some((t) => typeof t === 'string' && t.includes(PAUSE_MARK))) return targets;
  // (accents aside: "Nao, gosto muito" typed without its tilde is still a "não" with its pause)
  const bare = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const said = bare(input);
  const pausedAfter = (no) => {
    const m = new RegExp(`(?:^|[^\\p{L}])${no}(?!\\p{L})([\\s"»”’)]*[,;:.!?…—–])?`, 'u').exec(said);
    return !!(m && m[1]);
  };
  const keep = (t) => {
    const at = t.indexOf(PAUSE_MARK);
    if (at < 0) return true;
    const no = bare(t.slice(0, at)).replace(/[^\p{L}]+/gu, ' ').trim().split(' ').pop();
    return !!no && pausedAfter(no);
  };
  return targets.filter((t) => typeof t !== 'string' || keep(t)).map((t) => (typeof t === 'string' ? t.split(PAUSE_MARK).join('') : t));
}

// Is every word of what was said or typed a real word of the language (the course's words and the forms
// it knows)? Then the recogniser did not mishear and the answer is the learner's own: it cannot be
// checked automatically, so the learner compares it with the listed answers instead of being marked wrong.
export function allKnown(text, lexicon, lang = '') {
  if (!lexicon || !String(text).trim()) return false;
  // A name or a place of the learner's own (Haifa, Yoav) is not a word of the course: one such word is
  // fine among at least two real ones.
  // (but not a misspelling: an unknown word one letter from a word of the course, "aqu" for "aquí")
  const slip = (w) => !GIVEN.has(w) && !PLACES.has(w) && w.length >= 3 && [...foldedLexicon(lexicon, lang)].some((x) => Math.abs(x.length - w.length) <= 1 && lev1(fold(w, lang), x));
  return spelledOut(String(text), lang).some((s) => {
    const list = words(s, lang).split(' ').filter(Boolean);
    const unknown = list.filter((w) => !(lexicon.has(w) || lexicon.has(fold(w, lang))));
    return list.length > 0 && (unknown.length === 0 || (unknown.length === 1 && list.length >= 3 && !slip(unknown[0])));
  });
}

// The words that fill a gap: the gap word itself; the whole word when the gap is half of an elided or
// hyphenated one (Je m'____ → m'appelle); and the word at that place in an accepted alternative that is
// the same sentence except there (Estoy ocupado / Estoy ocupada) — never from a reworded alternative,
// whose word at that place fits nothing ("Ich bin hungrig" gives no "bin" for "Ich ____ Hunger").
export function gapAnswers(item, gap, lang = '') {
  const n = (w) => normalize(w, lang);
  const strip = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const g = n(gap);
  const tw = item.t.split(/\s+/).map(strip);
  const whole = tw.find((w) => /['’-]/.test(w) && w.split(/['’-]/).some((part) => n(part) === g));
  const k = tw.findIndex((w) => n(w) === g);
  const same = k < 0 ? [] : (item.alt || []).map((a) => a.split(/\s+/).map(strip))
    .filter((aw) => aw.length === tw.length && aw.every((w, i) => i === k || n(w) === n(tw[i]))).map((aw) => aw[k]);
  return [gap, whole, ...same].filter(Boolean);
}

// "To be" and "to have" (and Italian stare), which learners swap: "Estoy hambre" for "Tengo hambre",
// "Sou cansada" for "Estou cansada", "Je suis faim" for "J'ai faim", "Sono fame" for "Ho fame".
const BE_HAVE = {
  es: { ser: 'soy eres es somos sois son', estar: 'estoy estás está estamos estáis están', tener: 'tengo tienes tiene tenemos tenéis tienen' },
  pt: { ser: 'sou és é somos são', estar: 'estou está estás estamos estão tô tá', ter: 'tenho tem tens temos têm' },
  fr: { être: 'suis es est sommes êtes sont', avoir: 'ai as a avons avez ont' },
  it: { essere: 'sono sei è siamo siete', avere: 'ho hai ha abbiamo avete hanno', stare: 'sto stai sta stiamo state stanno' },
  de: { sein: 'bin bist ist sind seid', haben: 'habe hab hast hat haben habt' },
};
// form → its verb, per language
const BE_HAVE_OF = Object.fromEntries(Object.entries(BE_HAVE).map(([id, verbs]) => [id, new Map(Object.entries(verbs).flatMap(([v, forms]) => forms.split(' ').map((x) => [x, v])))]));
const SUBJECTS = { fr: ['je', 'j', 'tu', 'il', 'elle', 'on', 'nous', 'vous'], de: ['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr'], es: ['usted'], it: ['lei'], ru: ['он', 'она'] };

// Question words: a question that asks for a thing, a place or a time ("¿Qué quieres?") is answered with
// just that ("Un café"), while one that asks yes or no ("¿Tienes hambre?") needs its verb ("Tengo hambre").
const WH = {
  es: /(^|[^\p{L}])(qu[eé]|cu[aá]l(es)?|d[oó]nde|ad[oó]nde|cu[aá]ndo|c[oó]mo|qui[eé]n(es)?|cu[aá]nt[oa]s?)(?!\p{L})/iu,
  fr: /(^|[^\p{L}])(que|qu|quoi|où|quand|comment|qui|combien|quel(le)?s?|pourquoi)(?!\p{L})/iu,
  it: /(^|[^\p{L}])(che|cosa|dove|quando|come|com|chi|quant[oaie]|qual(e|i)?|perch[eé])(?!\p{L})/iu,
  pt: /(^|[^\p{L}])(que|qu[eê]|onde|aonde|quando|como|quem|quant[oa]s?|qua(l|is)|por que)(?!\p{L})/iu,
  de: /(^|[^\p{L}])(was|wo|woher|wohin|wann|wie|wer|wen|wem|welche[rsnm]?|warum)(?!\p{L})/iu,
  ru: /(^|[^\p{L}])(что|где|куда|откуда|когда|как|кто|сколько|какой|какая|какое|какие|почему|зачем)(?!\p{L})/iu,
};

// Negations with a fixed place. Before the verb (es no, it non, pt não, ru не, fr ne): "Tengo no hambre"
// for "No tengo hambre" is wrong. After it, never between the subject and the verb (de nicht, fr pas):
// "Ich nicht bin müde", "Je ne pas suis".
const NEG_BEFORE = { es: ['no'], it: ['non'], pt: ['não'], ru: ['не'], fr: ['ne', 'n'] };
const NEG_AFTER = { de: ['nicht'], fr: ['pas'] };
// "To have" with a bare noun is the idiom learners carry over as "to be" (tener hambre, avoir faim, avere
// fame, ter fome, Hunger haben): its noun alone is no answer ("No hambre"). Words that do make a short
// answer on their own after a dropped "have" — a number, an article, none, much, a little ("Sí, dos",
// "Nein, keine", "Sí, mucho") — never count as that noun.
const HAVE = { es: 'tener', pt: 'ter', fr: 'avoir', it: 'avere', de: 'haben' };
const ON_THEIR_OWN = {
  es: 'un una uno unos unas el la los las mucho mucha muchos muchas poco poca pocos pocas bastante algo nada ninguno ninguna demasiado',
  pt: 'um uma uns umas o a os as muito muita muitos muitas pouco pouca poucos poucas bastante algum alguma nada nenhum nenhuma demais',
  fr: 'un une des le la les l beaucoup peu assez trop rien',
  it: 'un uno una le la il lo i gli l molto molta molti molte poco poca pochi poche abbastanza troppo niente nulla qualche',
  de: 'ein eine einen der die das den viel viele wenig wenige etwas nichts genug',
};
const ON_THEIR_OWN_SET = Object.fromEntries(Object.entries(ON_THEIR_OWN).map(([id, list]) => [id, new Set(list.split(' '))]));

// The persons of "to be" and "to have" (BE_HAVE), as a bit each: I, you, he / she, we, you all, they. A form
// that serves two persons has both (Italian sono: I and they; German sind: we and they); a/b: two forms of one
// person (Brazilian tô = estou). "-": no such form taught.
const PERSONS = {
  es: ['soy eres es somos sois son', 'estoy estás está estamos estáis están', 'tengo tienes tiene tenemos tenéis tienen'],
  pt: ['sou és é somos - são', 'estou/tô estás está/tá estamos - estão', 'tenho tens tem temos - têm'],
  fr: ['suis es est sommes êtes sont', 'ai as a avons avez ont'],
  it: ['sono sei è siamo siete sono', 'ho hai ha abbiamo avete hanno', 'sto stai sta stiamo state stanno'],
  de: ['bin bist ist sind seid sind', 'habe/hab hast hat haben habt haben'],
};
const PERSONS_OF = Object.fromEntries(Object.entries(PERSONS).map(([id, verbs]) => {
  const m = new Map();
  for (const v of verbs) v.split(' ').forEach((slot, p) => slot.split('/').filter((x) => x !== '-').forEach((x) => m.set(x, (m.get(x) || 0) | (1 << p))));
  return [id, m];
}));
// Subject pronouns, per language (a gente: its gente).
const SUBJ = {
  es: 'yo tú él ella usted nosotros nosotras vosotros ellos ellas ustedes', pt: 'eu tu você ele ela gente nós vocês eles elas',
  it: 'io tu lui lei noi voi loro', fr: 'je j tu il elle on nous vous ils elles', de: 'ich du er sie es wir ihr',
};
const SUBJ_SET = Object.fromEntries(Object.entries(SUBJ).map(([id, list]) => [id, new Set(list.split(' '))]));
const NEGATION = new Set(['no', 'não', 'non', 'ne', 'n', 'nicht']);
// Does a subject pronoun stand right before the k-th word (a negation or an object pronoun may come between)?
function subjectBefore(w, k, id) {
  let j = k - 1;
  while (j >= 0 && (NEGATION.has(w[j]) || (SKIP[id] || []).includes(w[j]))) j--;
  return j >= 0 && !!SUBJ_SET[id]?.has(w[j]);
}
// Is the k-th word of a listed answer a verb, so that an -o / -a ending on it is a person, not a gender?
// After a subject ("Eu gosto", "Io abito"), or opening its clause with more to come ("Moro em Tel Aviv",
// "Quiero un café", "Não gosto de futebol") — unless it is a word that describes the speaker: a participle or
// an adjective of the -ado / -ido kind ("Obrigado pela ajuda", "Encantado de conocerte"), or one of the
// adjectives below ("Lista para salir", "Solteira, sem filhos", "Contenta di essere qui"). After "to be" it
// describes (Estou cansada), and alone it is a word about the speaker (Obrigada). (No course lists its verbs
// or adjectives; words such as claro, certo, sério, todo stay out of the list: "Claro que sí" does not agree.)
const SPEAKER_ADJ = {
  es: 'listo nuevo soltero viudo contento tranquilo seguro enfermo sano despierto lleno harto nervioso orgulloso muerto',
  pt: 'pronto novo solteiro viuvo sozinho tranquilo seguro cheio nervoso orgulhoso morto',
  it: 'pronto nuovo vedovo contento tranquillo sicuro libero pieno stanco nervoso orgoglioso morto',
};
const SPEAKER_ADJ_SET = Object.fromEntries(Object.entries(SPEAKER_ADJ).map(([id, list]) => [id, new Set(list.split(' '))]));
function verbAt(w, k, id, f = (x) => x) {
  if (!['es', 'pt', 'it'].includes(id)) return false;
  if (subjectBefore(w, k, id)) return true;
  const opens = k === 0 || [...(YES_NO[id] || []), 'não', 'no', 'non'].includes(w[k - 1]);
  // (the adjective's masculine singular: lista → listo, solteiras → solteiro)
  const base = f(w[k]).replace(/as?$|os$/, 'o');
  return opens && k < w.length - 1 && !/([aiu]d|[aiu]t)[oa]s?$/.test(w[k]) && !SPEAKER_ADJ_SET[id].has(base);
}
// Small words that hold two words together and are never dropped from an answer (a preposition).
// Not Portuguese a / o, which are articles too ("Ela é minha irmã" is as right as "a minha irmã"), and not
// "with" ("tres euros cincuenta" for "tres euros con cincuenta", "caffè latte" are said).
const DROPPED = { es: ['de', 'a', 'en'], pt: ['de', 'em'], it: ['di', 'a', 'in', 'da'], fr: ['de', 'd', 'à', 'en'] };
// Portuguese gostar (folded). The word after it is its object with the "de" dropped only when it is plainly
// one: an infinitive ("Gosto dançar"), an article ("Gosto o futebol"), or the noun that the question or a
// listed answer puts after "de" ("Eu gosto cerveja" to "Você gosta de cerveja?"). Any other word may start
// an answer of the learner's own: "Gosto às vezes", "Não gosto nem um pouco", "Gosto sempre".
const GOSTAR = /^gost(o|a|as|amos|am|ei|ou|aram|ava|avam|aria|ariam|ando)$/;
const ARTICLE_PT = new Set(['o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas']);
// (an article that opens a phrase of amount or time, not a thing liked: "um pouco", "um monte", "as vezes"
// typed without the accent of às, "a beça")
const AMOUNT_PT = new Set(['pouco', 'pouquinho', 'monte', 'montao', 'bocado', 'tanto', 'vezes', 'beca']);
// (words in -ar / -er / -ir that are no infinitive)
const NOT_INFINITIVE_PT = new Set(['devagar', 'qualquer', 'quaisquer', 'lugar', 'mulher', 'talher', 'colher', 'familiar', 'particular', 'popular', 'regular']);
// (an adverb that may stand between gostar and what is liked: "Gosto muito dançar")
const ADVERB_PT = new Set(['muito', 'mais', 'menos', 'bastante', 'tanto', 'demais']);
// (and the short infinitives: "Gosto ver filmes", "Gosto ir à praia" — not pôr, which folds to the preposition por)
const SHORT_INFINITIVE_PT = new Set(['ver', 'ler', 'ter', 'dar', 'ir', 'rir', 'vir']);
const isInfinitivePt = (x) => SHORT_INFINITIVE_PT.has(x) || (x.length >= 4 && /[aei]r$/.test(x) && !NOT_INFINITIVE_PT.has(x));
// The nouns put after gostar's "de" (de, do, da, dos, das) in the given texts' words: [[…words]].
function likedNouns(texts, f) {
  const out = new Set();
  for (const w of texts) {
    w.forEach((x, k) => {
      if (!GOSTAR.test(f(x))) return;
      // (an adverb may come between: "Gosto muito da praia")
      for (let j = k + 1; j <= k + 2 && j < w.length - 1; j++) {
        if (/^d(e|o|a|os|as)$/.test(f(w[j]))) { out.add(f(w[j + 1])); break; }
      }
    });
  }
  return out;
}
// The listed answer closest to what was said, by letters.
function closest(said, targets, norm) {
  let best = targets[0] || null, d = Infinity;
  for (const t of targets) { const x = distance(norm(t), said, d); if (x < d) { d = x; best = t; } }
  return best;
}
// A listed answer's words, and the same with its first run of names and places (Tel Aviv) taken as one to
// three words of the learner's own (SLOT).
const SLOT = '\u0002';
function slotted(ws, isSlot) {
  const a = ws.findIndex((x) => isSlot(x));
  if (a < 0) return [ws];
  let b = a;
  while (b + 1 < ws.length && isSlot(ws[b + 1])) b++;
  const out = [ws];
  for (let n = 1; n <= 3; n++) if (n !== b - a + 1) out.push([...ws.slice(0, a), ...Array(n).fill(SLOT), ...ws.slice(b + 1)]);
  return out;
}

// A heard question answered with a listed answer that has one or two words wrong only in their ending
// or article ("Quiero una café", "Tengo dos hijo", "Ich heißt Noa"), or with the question itself said
// back: wrong, compared with that answer — not an answer of the learner's own to grade themselves.
// A change of gender (cansado / cansada) is not a near miss: it can be right for the speaker.
// Three more, where the learner reaches for a listed answer and misses it:
//   · "to be" for "to have" or the other way round, the rest as listed ("Estoy hambre", "No soy hambre");
//   · a listed answer with its negation moved out of its place ("Tengo no hambre", "Ich nicht bin
//     müde"). Any other order is the learner's own: Romance adverbs move freely ("No puedo mañana" for
//     "Mañana no puedo", "È venerdì oggi"), and so does Brazilian não ("Sei não");
//   · to a yes / no question, a listed "have" idiom answered with its noun alone ("No hambre", "Hambre
//     sí", "Nein, Hunger"). Not to a question word ("Hambre" can answer "¿Qué tienes?"), and not any other
//     short answer: dropping the verb is how people answer ("Sí, dos hijos", "No, de Israel", "Ja, ein
//     Bier", "Nein, keine Zeit", "Sí, un poco") — those are the learner's own.
// Returns the listed answer to compare with, or null.
export function nearMiss(input, targets, lang = '', { question = '', anyNumber = true } = {}) {
  const norm = (s) => (anyNumber ? maskNumbers(s, lang) : words(s, lang));
  const u = norm(input).split(' ').filter(Boolean);
  if (!u.length) return null;
  const q = norm(question).split(' ').filter(Boolean);
  if (q.length && (u.join(' ') === q.join(' ') || u.join(' ') === q.slice(1).join(' '))) return targets[0] || null;
  // A yes or no put before a listed answer it contradicts ("Sí, no tengo hambre", "No, sí, por favor"):
  // the answer without it is listed, with it is not — wrong, compared with that answer.
  // (Not a no before an answer that is not negated: "No me gusta mucho" for "Me gusta mucho" is an answer of the
  // learner's own — or, heard without its comma, either; see answerForms.)
  const yn = YES_NO[lang.slice(0, 2)] || [];
  if (u.length > 1 && yn.includes(u[0])) {
    const rest = u.slice(1).join(' ');
    const no = !yn.slice(0, 1).includes(u[0]) && !['si', 'doch'].includes(u[0]);
    const t = targets.find((x) => norm(x) === rest);
    if (t && !(no && !NEGATED[lang.slice(0, 2)]?.test(rest) && !yn.includes(u[1]))) return t;
  }
  const f = (w) => fold(w, lang);
  const id = lang.slice(0, 2);
  const genderSwap = (a, b) => [[a, b], [b, a]].some(([x, y]) => (x.length >= 3 && /o$/.test(x) && y === x.slice(0, -1) + 'a')
    || (/os$/.test(x) && y === x.slice(0, -2) + 'as') || (id === 'fr' && x.length >= 3 && y === x + 'e'));
  const stem = (a, b) => {
    let p = 0;
    while (p < a.length && p < b.length && a[p] === b[p]) p++;
    return p >= 3 || (p >= 2 && Math.max(a.length, b.length) <= 4);
  };
  // (a listed name or place is the learner's own to fill: not a difference)
  const slot = (x) => x === SLOT || SLOT_NAMES.has(x.charAt(0).toUpperCase() + x.slice(1));
  // Each listed answer as words, also with each run of its names and places (Tel Aviv) standing for one to
  // three words of the learner's own (Haifa, Ramat Gan): "Mora em Haifa" is compared with "Moro em Tel Aviv".
  // (a word in such a run must look like a name or a place — capitalised, or a place people say — since
  // "Sou daqui" for "Sou de Israel" is an answer of its own, not a dropped "de")
  const listedWords = targets.flatMap((t) => slotted(norm(t).split(' ').filter(Boolean), slot).map((w) => ({ t, w })));
  const caps = new Set(String(input).split(/[\s.,!?¿¡;:]+/).slice(1).filter((x) => /^\p{Lu}/u.test(x)).map((x) => words(x, lang)));
  const placeLike = (x) => caps.has(x) || GIVEN.has(x) || PLACES.has(x);
  // An answer that is listed is no near miss (the grader takes it before this is asked).
  if (listedWords.some(({ w }) => w.length === u.length && w.every((x, k) => f(x) === f(u[k])))) return null;
  for (const { t, w } of listedWords) {
    if (w.length !== u.length || w.some((x, k) => x === SLOT && !placeLike(u[k]))) continue;
    const diff = w.map((x, k) => k).filter((k) => f(w[k]) !== f(u[k]) && !slot(w[k]));
    if (!diff.length || diff.length > 2) continue;
    // (an -o / -a ending is a gender only where the word describes someone — "Estou cansada" — not on a
    // verb, where it is another person: "Eu gosta", "Mora em Haifa" for "Moro em…"; a sound the language
    // tells apart is a near miss wherever it falls: "Porta gli ochiali", "Ho una pala" for "…palla")
    if (diff.every((k) => (stem(f(u[k]), f(w[k])) && !(genderSwap(f(u[k]), f(w[k])) && !verbAt(w, k, id, f))) || !!soundSlip(f(u[k]), f(w[k]), lang))) return t;
  }
  // A small word of a listed answer left out: "Preciso ajuda" for "Preciso de ajuda", "Gosto dançar" for
  // "Gosto de dançar", "Moro Haifa" — never a shorter answer of the learner's own, which drops a verb or a
  // whole phrase, not the preposition that holds two words together.
  const preps = new Set((DROPPED[id] || []).map(f));
  for (const { t, w } of listedWords) {
    if (w.length !== u.length + 1) continue;
    const same = (x, y) => f(x) === f(y ?? '') || (slot(x) && !!y && placeLike(y));
    const k = w.findIndex((x, j) => !same(x, u[j]));
    if (k > 0 && k < w.length - 1 && preps.has(f(w[k])) && w.slice(k + 1).every((x, j) => same(x, u[k + j]))) return t;
  }
  // Portuguese "gostar de" always keeps its de, before a noun and before a verb ("Gosto dançar", "Eu gosto
  // cerveja"), even when no listed answer has the words: compared with the listed answer closest to it (one
  // that has the word after "de", when there is one).
  if (id === 'pt') {
    // (the input's words, with a comma or a stop kept as §: "Gosto, claro" pauses after the verb)
    const ws = norm(String(input).replace(/[,;:.!?…]/g, ' § ')).split(' ').filter(Boolean);
    const liked = likedNouns([q, ...listedWords.map(({ w }) => w)], f);
    // The word gostar's "de" was dropped before, if any (one adverb may come between: "Gosto muito dançar").
    const objectAt = (j) => {
      let k = j + 1;
      if (ADVERB_PT.has(f(ws[k] || '')) && ws[k + 1] && ws[k + 1] !== '§') k++;
      const x = ws[k], y = ws[k + 1];
      if (!x || x === '§') return null;
      // (an article as typed, accent and all: "às vezes" is no article)
      if (ARTICLE_PT.has(x)) return y && AMOUNT_PT.has(f(y)) ? null : y && y !== '§' ? f(y) : x;
      return isInfinitivePt(f(x)) || liked.has(f(x)) ? f(x) : null;
    };
    const j = ws.findIndex((x, k) => GOSTAR.test(f(x)) && objectAt(k));
    if (j >= 0) {
      // (compared with a listed answer that says it with "de", when one does: "Não gosto de futebol")
      const obj = objectAt(j);
      const withDe = targets.filter((t) => norm(t).split(' ').some((x, k, w) => f(x) === obj && /^d(e|o|a|os|as)$/.test(f(w[k - 1] || ''))));
      return closest(u.join(' '), withDe.length ? withDe : targets, norm);
    }
    // …and "a gente" takes the verb of ele / ela, never of nós ("A gente somos de Israel").
    const g = u.findIndex((x, j) => f(x) === 'gente' && j > 0 && f(u[j - 1]) === 'a');
    if (g > 0) {
      let j = g + 1;
      while (j < u.length && (SKIP.pt.includes(u[j]) || u[j] === 'não')) j++;
      if (u[j] && /mos$/.test(f(u[j]))) return closest(u.join(' '), targets, norm);
    }
  }
  const listed = targets.map((t) => ({ t, w: norm(t).split(' ').filter(Boolean) }));
  // To be for to have: the same answer once both are one verb (j' counts as je), with another of the
  // verbs in its place — not another form of the same one (tô for estou is right).
  const verbOf = BE_HAVE_OF[id];
  if (verbOf) {
    const key = (ws) => ws.map((w) => (verbOf.has(w) ? '\u0001' : id === 'fr' && w === 'j' ? 'je' : f(w))).join(' ');
    const which = (ws) => ws.filter((w) => verbOf.has(w)).map((w) => verbOf.get(w)).join(' ');
    const said = key(u);
    const hit = listed.find(({ w }) => key(w) === said && which(w) !== which(u));
    if (hit) return hit.t;
    // The same verb in another person, with the listed answer's own subject kept ("A gente somos" for "A
    // gente é", "Eu é", "Io sei"): the verb no longer agrees. (Without a subject it may be the learner's
    // own: "Somos de Israel" for a couple.)
    const persons = PERSONS_OF[id];
    for (const { t, w } of listed) {
      if (w.length !== u.length) continue;
      const diff = w.map((x, k) => k).filter((k) => f(w[k]) !== f(u[k]));
      if (diff.length !== 1) continue;
      const k = diff[0], a = persons.get(u[k]), b = persons.get(w[k]);
      if (!a || !b || verbOf.get(u[k]) !== verbOf.get(w[k]) || (a & b)) continue;
      if (subjectBefore(w, k, id)) return t;
    }
  }
  const said = u.map(f), saidKey = said.join(' ');
  const subject = new Set([...(PRONOUNS[id] || []), ...(SUBJECTS[id] || [])].map(f));
  // A negation out of its place: the listed answer with the negation and its neighbour swapped.
  const before = new Set((NEG_BEFORE[id] || []).map(f)), after = new Set((NEG_AFTER[id] || []).map(f));
  if (before.size || after.size) {
    for (const t of targets) {
      // (a comma or a stop after a word is kept as §: the no of "No, gracias" is an answer, not a
      // negation, and "Gracias, no" is fine)
      const ws = [], pause = new Set();
      for (const x of norm(String(t).replace(/[,;:.!?…]/g, ' § ')).split(' ').filter(Boolean)) {
        if (x !== '§') ws.push(f(x));
        else if (ws.length) pause.add(ws.length - 1);
      }
      if (ws.length !== said.length) continue;
      const swapped = (k) => [...ws.slice(0, k), ws[k + 1], ws[k], ...ws.slice(k + 2)].join(' ');
      for (let k = 0; k + 1 < ws.length; k++) {
        // before the verb: moved after it, with more to come (Brazilian "Sei não" for "Não sei" is right)
        if (before.has(ws[k]) && !pause.has(k) && k + 2 < ws.length && swapped(k) === saidKey) return t;
        // after the verb: moved in front of it, between the subject (or ne) and the verb
        if (after.has(ws[k + 1]) && k > 0 && (subject.has(ws[k - 1]) || before.has(ws[k - 1])) && swapped(k) === saidKey) return t;
      }
    }
  }
  // To a yes / no question, a "have" idiom answered with its noun alone. The noun is the one word said
  // besides yes, no, thanks and a subject; the listed answer has it right after its "have", and nothing
  // else of it was left out.
  const yesNo = question && !(WH[id] && WH[id].test(question));
  if (!yesNo || !verbOf || !HAVE[id]) return null;
  const filler = new Set([...(YES_NO[id] || []), ...(BACK[id] || []).flatMap((b) => b.split(' ')), ...(POLITE[id] || []).flatMap((p) => words(p, lang).split(' '))].map(f));
  const content = said.filter((x) => !filler.has(x) && !subject.has(x));
  const noun = content[0];
  if (content.length !== 1 || !/^\p{L}{2,}$/u.test(noun) || ON_THEIR_OWN_SET[id]?.has(noun) || /^kein/.test(noun)) return null;
  const have = new Set([...verbOf].filter(([, v]) => v === HAVE[id]).map(([x]) => f(x)));
  const count = (ws) => ws.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const mine = count(said);
  for (const { t, w } of listed) {
    const ws = w.map(f), theirs = count(ws);
    if ([...mine].some(([x, n]) => (theirs.get(x) || 0) < n)) continue;
    // (the listed answer's words that were not said: its "have", and perhaps a subject or a yes / no)
    const unsaid = new Map(mine);
    const left = ws.filter((x) => !(unsaid.get(x) > 0 && unsaid.set(x, unsaid.get(x) - 1)));
    const verbs = left.filter((x) => have.has(x));
    if (verbs.length !== 1 || !left.every((x) => have.has(x) || filler.has(x) || subject.has(x))) continue;
    if (ws[ws.indexOf(verbs[0]) + 1] === noun) return t;
  }
  return null;
}

// ── A sieve before the full check ────────────────────────────────────────────
// A scene's turn may list a few thousand answers (each with its other wordings, its yes / no and "and you?" forms,
// js/scenes.js), and checking each in full takes too long on a phone for an answer that is plainly none of them.
// The sieve keeps the answers that share enough words with what was said: all but two of the words an answer
// requires. A word the full check lets differ or go is not required: a one-letter word (an elided d', l'), a
// number, a subject pronoun that may be dropped, the stand-in name and the names and places that stand for the
// learner's own, a word for "one" that is also an article (un, una: a number's, in a phone number). Both sides are
// compared without accents, with a sound spelling (Spanish h, b / v, ll / y; Italian z) and an Italian elision
// written out (dov'è / dove è) made the same, what was said in every reading of its digits (spelledOut), and a
// word typed without its apostrophe ("mappelle") holding the words it glues. Of the words left, the full check
// lets one differ at most (a slip, a missing accent): the sieve lets two. So it is never stricter than
// checkTyped or checkSpoken — what either would take passes it (tests/fix-grader.test.mjs).
const sieves = {};
function sieveOf(lang) {
  const id = lang.slice(0, 2);
  if (sieves[id]) return sieves[id];
  const f = (w) => fold(w, lang);
  const optional = new Set([
    ...Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat().flatMap((w) => words(w, lang).split(' ')),
    ...(PRONOUNS[id] || []), STAND_IN, ...SLOT_NAMES, ...(ARTICLE_ONE[id] || []),
  ].map((w) => f(words(w, lang))).filter(Boolean));
  const elide = new Map((ELISION[id] || []).map(([short, full]) => [f(short), f(full)]));
  const sounds = SOUNDS[id] || ((x) => x);
  return (sieves[id] = { f, optional, elide, sounds });
}
const sieveKey = (w, sv) => { const x = sv.f(w); return sv.sounds(sv.elide.get(x) || x); };
// The words an answer requires, as the sieve compares them.
export function sieveKeys(text, lang = '') {
  const sv = sieveOf(lang);
  return words(text, lang).split(' ').filter((w) => w && w.length > 1 && !/^\d+$/.test(w) && !sv.optional.has(sv.f(w))).map((w) => sieveKey(w, sv));
}
// What was said or typed (one text or a recogniser's guesses), as the sieve compares it: { has, glued }.
export function sieveInput(said, lang = '') {
  const sv = sieveOf(lang);
  const has = new Set(), glued = [];
  for (const s of (Array.isArray(said) ? said : [said]).map((x) => String(x ?? ''))) {
    for (const text of spelledOut(s, lang)) {
      for (const w of words(text, lang).split(' ')) if (w) has.add(sieveKey(w, sv));
      for (const w of normalize(text, lang).split(' ')) if (w) { const k = sieveKey(w, sv); has.add(k); glued.push(k); }
    }
  }
  return { has, glued };
}
// Does an answer with these keys (sieveKeys) pass for what was said (sieveInput)? slack: words that may be missing.
export function sievePasses(keys, said, slack = 2) {
  if (keys.length <= slack) return true;
  let miss = 0;
  for (const k of keys) {
    if (said.has.has(k) || said.glued.some((g) => g.length > k.length && g.includes(k))) continue;
    if (++miss > slack) return false;
  }
  return true;
}
