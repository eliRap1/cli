// Number words, for two purposes.
// 1. Checking answers: speech recognisers often write a spoken number as digits ("tengo 30 años"), and the
//    answer checker compares words. numberWords(30, 'es') → ['treinta']: every spelling a recogniser's digits
//    may stand for (gender, usage, other cases in Russian), hyphens written as spaces as the checker sees them.
// 2. Saying numbers the way people do, for the numbers drill: cardinal(n, lang) for 0–9,999, and the
//    formatters time, price, date and phone (below), each returning its readings, the usual one first.

const T = {
  es: {
    ones: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce',
      'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno',
      'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'],
    tens: [, , , 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'],
    join: (t, o) => `${t} y ${o}`,
    also: { 1: ['un', 'una'], 21: ['veintiún', 'veintiuna'] },
    hundred: ['cien'], thousand: ['mil'],
  },
  pt: {
    ones: ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze',
      'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'],
    tens: [, , 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'],
    join: (t, o) => `${t} e ${o}`,
    also: { 1: ['uma'], 2: ['duas'], 14: ['quatorze'], 16: ['dezasseis'], 17: ['dezassete'], 19: ['dezanove'] },
    hundred: ['cem'], thousand: ['mil'],
  },
  it: {
    ones: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici',
      'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'],
    tens: [, , 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta'],
    // ventuno, ventotto (the tens lose their vowel), ventitré (accent on the last syllable)
    join: (t, o, n) => (n === 1 || n === 8 ? t.slice(0, -1) : t) + (n === 3 ? 'tré' : o),
    also: { 1: ['un', 'una'] },
    hundred: ['cento'], thousand: ['mille'],
  },
  fr: {
    ones: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze',
      'treize', 'quatorze', 'quinze', 'seize', 'dix sept', 'dix huit', 'dix neuf'],
    tens: [, , 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre vingt', 'quatre vingt'],
    also: { 1: ['une'], 80: ['quatre vingts'] },
    hundred: ['cent'], thousand: ['mille'],
  },
  de: {
    ones: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
      'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'],
    tens: [, , 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'],
    join: (t, o, n) => `${n === 1 ? 'ein' : o}und${t}`,
    also: { 1: ['ein', 'eine'] },
    hundred: ['hundert', 'einhundert'], thousand: ['tausend', 'eintausend'],
  },
  ru: {
    ones: ['ноль', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать',
      'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'],
    tens: [, , 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'],
    join: (t, o) => `${t} ${o}`,
    also: { 1: ['одна', 'одно'], 2: ['две'] },
    hundred: ['сто'], thousand: ['тысяча'],
  },
};

function french(n, L) {
  const t = Math.floor(n / 10), o = n % 10;
  const tens = L.tens[t];
  if (t === 7 || t === 9) {
    // soixante-dix, soixante et onze, quatre-vingt-dix, quatre-vingt-onze
    const teen = L.ones[10 + o];
    return t === 7 && o === 1 ? `${tens} et ${teen}` : `${tens} ${teen}`;
  }
  if (!o) return tens;
  return o === 1 && t !== 8 ? `${tens} et un` : `${tens} ${L.ones[o]}`;
}

// Russian numerals change with case ("около восьми", "до девяти", "с пятью"): the other forms of a
// number, for when a recogniser writes a digit that the sentence says in another case.
const RU_CASES = {
  1: ['одного', 'одному', 'одним', 'одном', 'одной', 'одну', 'одни', 'одних'],
  2: ['двух', 'двум', 'двумя'], 3: ['трёх', 'трех', 'трём', 'трем', 'тремя'], 4: ['четырёх', 'четырех', 'четырём', 'четырем', 'четырьмя'],
  40: ['сорока'], 90: ['девяноста'], 100: ['ста'],
};
function ruCases(n, base) {
  if (RU_CASES[n]) return RU_CASES[n];
  // пять → пяти, пятью; восемь → восьми, восемью / восьмью; двадцать → двадцати, двадцатью
  if (/ь$/.test(base)) {
    if (base === 'восемь') return ['восьми', 'восемью', 'восьмью'];
    const stem = base.slice(0, -1);
    return [stem + 'и', stem + 'ью'];
  }
  return [];
}

export function numberWords(n, lang = '') {
  const id = lang.slice(0, 2);
  const L = T[id];
  if (!L || !Number.isInteger(n) || n < 0) return [];
  if (n === 100) return L.hundred;
  if (n === 1000) return L.thousand;
  // (above 100: the written number with its usual variants, hyphens as spaces)
  if (n > 100) return n <= MAX ? spellings(n, id).map((w) => w.replace(/-/g, ' ')) : [];
  const out = [];
  if (n < L.ones.length) out.push(L.ones[n]);
  else if (id === 'fr') out.push(french(n, L));
  else {
    const t = Math.floor(n / 10), o = n % 10;
    out.push(o ? L.join(L.tens[t], L.ones[o], o) : L.tens[t]);
  }
  out.push(...(L.also[n] || []));
  if (id === 'ru') {
    // A compound (двадцать пять) declines both parts: около двадцати пяти.
    const t = Math.floor(n / 10) * 10, o = n % 10;
    if (n > 20 && o && n < 100) {
      const tc = ruCases(t, L.tens[t / 10]), oc = ruCases(o, L.ones[o]);
      tc.forEach((x, k) => out.push(`${x} ${oc[Math.min(k, oc.length - 1)] || L.ones[o]}`));
    } else out.push(...ruCases(n, out[0]));
  }
  return out;
}

// ── Saying numbers ───────────────────────────────────────────────────────────
// The written form a native speaker would write and a voice should say: French with its hyphens
// (soixante-dix, quatre-vingt-onze), Italian and German as one word (ventotto, vierunddreißig).
// Masculine (the counting form) unless a formatter needs another: "una" for Spanish hours, "одна" for копейка.
const MAX = 9999;
const ONES = {
  es: T.es.ones, pt: T.pt.ones, it: T.it.ones, de: T.de.ones, ru: T.ru.ones,
  fr: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize',
    'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'],
};
const HUNDREDS = {
  es: [, 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'],
  pt: [, 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'],
  ru: [, 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'],
};
const FR_TENS = [, , 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

const SAY = {
  es(n) {
    if (n < 30) return ONES.es[n];
    if (n < 100) return T.es.tens[Math.floor(n / 10)] + (n % 10 ? ` y ${ONES.es[n % 10]}` : '');
    if (n === 100) return 'cien';
    if (n < 1000) return HUNDREDS.es[Math.floor(n / 100)] + (n % 100 ? ` ${SAY.es(n % 100)}` : '');
    const k = Math.floor(n / 1000), r = n % 1000;
    return (k === 1 ? 'mil' : `${SAY.es(k)} mil`) + (r ? ` ${SAY.es(r)}` : '');
  },
  pt(n) {
    if (n < 20) return ONES.pt[n];
    if (n < 100) return T.pt.tens[Math.floor(n / 10)] + (n % 10 ? ` e ${ONES.pt[n % 10]}` : '');
    if (n === 100) return 'cem';
    if (n < 1000) return HUNDREDS.pt[Math.floor(n / 100)] + (n % 100 ? ` e ${SAY.pt(n % 100)}` : '');
    const k = Math.floor(n / 1000), r = n % 1000;
    const head = k === 1 ? 'mil' : `${SAY.pt(k)} mil`;
    // "e" after mil only before a number under 100 or a round hundred: mil e cem, mil e vinte, but
    // mil duzentos e cinquenta.
    return r ? `${head}${r < 100 || r % 100 === 0 ? ' e ' : ' '}${SAY.pt(r)}` : head;
  },
  it(n) {
    if (n < 20) return ONES.it[n];
    // (a final tre carries an accent in every compound: ventitré, centotré, milletré)
    const tre = (w) => w.replace(/tre$/, 'tré');
    if (n < 100) {
      const t = T.it.tens[Math.floor(n / 10)], o = n % 10;
      // ventuno, ventotto: the tens lose their vowel before uno and otto
      return o ? tre((o === 1 || o === 8 ? t.slice(0, -1) : t) + ONES.it[o]) : t;
    }
    if (n < 1000) {
      const h = Math.floor(n / 100), r = n % 100;
      const head = h === 1 ? 'cento' : `${ONES.it[h]}cento`;
      if (!r) return head;
      const tail = SAY.it(r);
      // centotto, centottanta (cento loses its o before otto and ottanta)
      return tre((/^ott/.test(tail) ? head.slice(0, -1) : head) + tail);
    }
    const k = Math.floor(n / 1000), r = n % 1000;
    const head = k === 1 ? 'mille' : `${SAY.it(k)}mila`;
    return r ? tre(head + SAY.it(r)) : head;
  },
  fr(n) {
    if (n < 20) return ONES.fr[n];
    if (n < 100) {
      const t = Math.floor(n / 10), o = n % 10;
      // soixante-dix, soixante et onze, quatre-vingts, quatre-vingt-un, quatre-vingt-onze
      if (t === 7) return o === 1 ? 'soixante et onze' : `soixante-${ONES.fr[10 + o]}`;
      if (t === 8) return o ? `quatre-vingt-${ONES.fr[o]}` : 'quatre-vingts';
      if (t === 9) return `quatre-vingt-${ONES.fr[10 + o]}`;
      return FR_TENS[t] + (o === 1 ? ' et un' : o ? `-${ONES.fr[o]}` : '');
    }
    if (n < 1000) {
      const h = Math.floor(n / 100), r = n % 100;
      // deux cents, but deux cent un: cent takes an s only when multiplied and last
      const head = h === 1 ? 'cent' : `${ONES.fr[h]} cent`;
      return r ? `${head} ${SAY.fr(r)}` : head + (h > 1 ? 's' : '');
    }
    const k = Math.floor(n / 1000), r = n % 1000;
    return (k === 1 ? 'mille' : `${SAY.fr(k)} mille`) + (r ? ` ${SAY.fr(r)}` : '');
  },
  de(n) {
    if (n < 20) return ONES.de[n];
    if (n < 100) {
      const t = T.de.tens[Math.floor(n / 10)], o = n % 10;
      return o ? `${o === 1 ? 'ein' : ONES.de[o]}und${t}` : t;
    }
    // (one word: hundertzwanzig, zweitausendvierunddreißig; a final 1 is eins: hunderteins)
    const unit = (k) => (k === 1 ? '' : ONES.de[k]);
    if (n < 1000) return `${unit(Math.floor(n / 100))}hundert${n % 100 ? SAY.de(n % 100) : ''}`;
    const k = Math.floor(n / 1000), r = n % 1000;
    return `${unit(k)}tausend${r ? SAY.de(r) : ''}`;
  },
  ru(n) {
    if (n < 20) return ONES.ru[n];
    if (n < 100) return T.ru.tens[Math.floor(n / 10)] + (n % 10 ? ` ${ONES.ru[n % 10]}` : '');
    if (n < 1000) return HUNDREDS.ru[Math.floor(n / 100)] + (n % 100 ? ` ${SAY.ru(n % 100)}` : '');
    const k = Math.floor(n / 1000), r = n % 1000;
    // тысяча is a feminine noun: одна тысяча → тысяча, две тысячи, пять тысяч
    const head = k === 1 ? 'тысяча' : `${ruFem(SAY.ru(k))} ${ruPick(k, ['тысяча', 'тысячи', 'тысяч'])}`;
    return r ? `${head} ${SAY.ru(r)}` : head;
  },
};

// The number in words (0–9,999), or '' for a language or number this does not cover.
export function cardinal(n, lang = '') {
  const say = SAY[String(lang).slice(0, 2)];
  return say && Number.isInteger(n) && n >= 0 && n <= MAX ? say(n) : '';
}

// Other correct spellings of the same number, for checking answers: the usual form first.
function spellings(n, id) {
  const main = SAY[id](n), out = [main];
  if (id === 'de') {
    if (n >= 100 && n < 200) out.push('ein' + main);
    if (n >= 1000 && n < 2000) out.push('ein' + main);
  }
  if (id === 'it') out.push(main.replace(/centott/g, 'centoott'), main.replace(/centouno$/, 'centuno'));
  if (id === 'fr') out.push(main.replace(/quatre-vingts$/, 'quatre-vingt'));
  if (id === 'es') out.push(esFem(main));
  if (id === 'pt') out.push(ptFem(main), main.replace(/\bcatorze\b/, 'quatorze'));
  if (id === 'ru') out.push(ruFem(main));
  return [...new Set(out)];
}

// Gender and number forms the formatters need.
// Spanish before a noun: veintiún euros, treinta y un euros; feminine: la una, las veintiuna, doscientas.
const esNoun = (w) => w.replace(/veintiuno$/, 'veintiún').replace(/(^|\s)uno$/, '$1un');
const esFem = (w) => w.replace(/veintiuno$/, 'veintiuna').replace(/(^|\s)uno$/, '$1una').replace(/ientos\b/g, 'ientas');
// Portuguese feminine: uma, duas, vinte e duas, duzentas (horas are feminine: duas e meia).
const ptFem = (w) => w.replace(/(^|\s)um$/, '$1uma').replace(/(^|\s)dois$/, '$1duas').replace(/entos\b/g, 'entas');
// French feminine: une heure, vingt et une heures.
const frFem = (w) => w.replace(/(^|[\s-])un$/, '$1une');
// Russian feminine of a final один / два: одна копейка, две минуты, двадцать две тысячи.
const ruFem = (w) => w.replace(/(^|\s)один$/, '$1одна').replace(/(^|\s)два$/, '$1две');
// Russian noun after a number: 1, 21 → one; 2–4, 22–24 → few; 0, 5–20, 25–30 → many.
const ruPick = (n, [one, few, many]) => {
  const d = n % 10, dd = n % 100;
  if (d === 1 && dd !== 11) return one;
  return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many;
};

// ── Clock times ──────────────────────────────────────────────────────────────
// time(h, m, lang): h 0–23, m 0–59. The everyday reading first (12-hour clock: "las dos y media" is
// 2:30 and 14:30 alike), then the plain reading of the digits as timetables say it ("las catorce
// treinta", "quatorze heures trente", "vierzehn Uhr dreißig").
const ORD_GEN_RU = [, 'первого', 'второго', 'третьего', 'четвёртого', 'пятого', 'шестого', 'седьмого', 'восьмого', 'девятого', 'десятого', 'одиннадцатого', 'двенадцатого'];
const GEN_RU = { 5: 'пяти', 10: 'десяти', 15: 'четверти', 20: 'двадцати', 25: 'двадцати пяти' };
const TIME = {
  es(h, m) {
    const h12 = h % 12 || 12, next = (h12 % 12) + 1;
    const at = (x) => (x === 1 ? 'la una' : `las ${esFem(SAY.es(x))}`);
    let say;
    if (m === 0) say = [at(h12), `${at(h12)} en punto`];
    else if (m === 15) say = [`${at(h12)} y cuarto`];
    else if (m === 30) say = [`${at(h12)} y media`];
    else if (m === 45) say = [`${at(next)} menos cuarto`, `${at(h12)} y cuarenta y cinco`];
    else if (m > 30 && m % 5 === 0) say = [`${at(next)} menos ${SAY.es(60 - m)}`, `${at(h12)} y ${SAY.es(m)}`];
    else say = [`${at(h12)} y ${m === 1 ? 'un minuto' : SAY.es(m)}`];
    if (h === 12 && m === 0) say.push('mediodía');
    if (h === 0 && m === 0) say.push('medianoche');
    // (the hours of the 24-hour clock are feminine as well: las veintiuna horas)
    const at24 = h === 1 ? 'la una' : `las ${esFem(SAY.es(h))}`;
    const plain = m === 0 ? (h === 1 ? 'la una en punto' : `${at24} horas`) : `${at24} ${m < 10 ? 'cero ' : ''}${SAY.es(m)}`;
    return [...say, plain];
  },
  pt(h, m) {
    // (Brazil: duas e meia, quinze para as três, meio-dia e meia; horas are feminine)
    const name = (x) => (x === 12 ? 'meio-dia' : x === 0 || x === 24 ? 'meia-noite' : ptFem(SAY.pt(x % 12 || 12)));
    const to = (x) => (x === 12 ? 'o meio-dia' : x === 0 || x === 24 ? 'a meia-noite' : x % 12 === 1 ? 'a uma' : `as ${name(x)}`);
    const now = name(h), next = (h + 1) % 24;
    const whole = h === 12 || h === 0 ? now : h % 12 === 1 ? 'uma hora' : `${now} horas`;
    let say;
    if (m === 0) say = h === 12 || h === 0 ? [now] : [whole, `${now} em ponto`];
    else if (m === 30) say = [`${now} e meia`];
    else if (m === 15) say = [`${now} e quinze`, `${now} e um quarto`];
    else if (m > 30 && m % 5 === 0) say = [`${SAY.pt(60 - m)} para ${to(next)}`, `${now} e ${SAY.pt(m)}`];
    else say = [`${now} e ${SAY.pt(m)}`];
    const hh = ptFem(SAY.pt(h));
    const plain = m === 0 ? (h === 1 ? 'uma hora' : h === 0 ? 'zero hora' : `${hh} horas`) : `${hh} e ${SAY.pt(m)}`;
    return [...say, plain];
  },
  it(h, m) {
    const name = (x) => (x === 12 ? 'mezzogiorno' : x === 0 || x === 24 ? 'mezzanotte' : x % 12 === 1 ? "l'una" : `le ${SAY.it(x % 12)}`);
    const now = name(h), next = name((h + 1) % 24);
    let say;
    if (m === 0) say = [now];
    else if (m === 30) say = [`${now} e mezza`, `${now} e mezzo`];
    else if (m === 15) say = [`${now} e un quarto`, `${now} e quarto`];
    else if (m === 45) say = [`${next} meno un quarto`, `${now} e tre quarti`, `${now} e quarantacinque`];
    else if (m >= 40 && m % 5 === 0) say = [`${next} meno ${SAY.it(60 - m)}`, `${now} e ${SAY.it(m)}`];
    else say = [`${now} e ${SAY.it(m)}`];
    const hh = h === 1 ? "l'una" : `le ${SAY.it(h)}`;
    return [...say, m === 0 ? hh : `${hh} e ${SAY.it(m)}`];
  },
  fr(h, m) {
    // une heure, deux heures; midi, minuit; et demie after heure(s), et demi after midi / minuit
    const hr = (x) => (x === 1 ? 'une heure' : `${frFem(SAY.fr(x))} heures`);
    // (minutes are feminine too: deux heures vingt et une, treize heures une)
    const min = (x) => frFem(SAY.fr(x));
    const name = (x) => (x === 12 ? 'midi' : x === 0 || x === 24 ? 'minuit' : hr(x % 12));
    const now = name(h), next = name((h + 1) % 24);
    let say;
    if (m === 0) say = [now];
    else if (m === 15) say = [`${now} et quart`];
    else if (m === 30) say = [`${now} et ${h === 12 || h === 0 ? 'demi' : 'demie'}`];
    else if (m === 45) say = [`${next} moins le quart`, `${next} moins quart`];
    else if (m > 30 && m % 5 === 0) say = [`${next} moins ${SAY.fr(60 - m)}`, `${now} ${min(m)}`];
    else say = [`${now} ${min(m)}`];
    const hh = h === 0 ? 'zéro heure' : hr(h);
    return [...say, m === 0 ? hh : `${hh} ${min(m)}`];
  },
  de(h, m) {
    // Alone the number is eins (halb eins, Viertel nach eins); before Uhr it is ein (ein Uhr).
    const h12 = h % 12 || 12, next = (h12 % 12) + 1;
    const word = (x) => SAY.de(x);
    const uhr = (x) => `${x === 1 ? 'ein' : word(x)} Uhr`;
    let say;
    if (m === 0) say = [uhr(h12)];
    else if (m === 15) say = [`Viertel nach ${word(h12)}`];
    else if (m === 30) say = [`halb ${word(next)}`];
    else if (m === 45) say = [`Viertel vor ${word(next)}`];
    else if (m === 25) say = [`fünf vor halb ${word(next)}`, `fünfundzwanzig nach ${word(h12)}`];
    else if (m === 35) say = [`fünf nach halb ${word(next)}`, `fünfundzwanzig vor ${word(next)}`];
    else if (m < 30 && m % 5 === 0) say = [`${word(m)} nach ${word(h12)}`];
    else if (m > 30 && m % 5 === 0) say = [`${word(60 - m)} vor ${word(next)}`];
    else say = [`${uhr(h12)} ${word(m)}`];
    if (h === 0 && m === 0) say.push('Mitternacht');
    return [...say, m === 0 ? uhr(h) : `${uhr(h)} ${word(m)}`];
  },
  ru(h, m) {
    // половина третьего (2:30), четверть третьего, десять минут третьего, без пяти три, без четверти час
    const h12 = h % 12 || 12, next = (h12 % 12) + 1;
    const hourName = (x) => (x === 1 ? 'час' : SAY.ru(x));
    const hours = (x) => (x === 1 ? 'час' : `${SAY.ru(x)} ${ruPick(x, ['час', 'часа', 'часов'])}`);
    const mins = (x) => `${ruFem(SAY.ru(x))} ${ruPick(x, ['минута', 'минуты', 'минут'])}`;
    let say;
    if (m === 0) say = h === 12 ? ['полдень', hours(12)] : h === 0 ? ['полночь', hours(12)] : [hours(h12)];
    else if (m === 30) say = [`половина ${ORD_GEN_RU[next]}`, `пол${ORD_GEN_RU[next]}`];
    else if (m === 15) say = [`четверть ${ORD_GEN_RU[next]}`];
    else if (m < 30) say = [`${mins(m)} ${ORD_GEN_RU[next]}`];
    else if (m % 5 === 0) say = [`без ${GEN_RU[60 - m]} ${hourName(next)}`];
    else say = [`${hours(h12)} ${mins(m)}`];
    // (01:15 is час пятнадцать, not один пятнадцать)
    const hh = h === 1 ? 'час' : SAY.ru(h);
    const plain = m === 0 ? `${SAY.ru(h)} ${ruPick(h, ['час', 'часа', 'часов'])}` : `${hh} ${m < 10 ? 'ноль ' : ''}${SAY.ru(m)}`;
    return [...say, plain];
  },
};
export function time(h, m, lang = '') {
  const f = TIME[String(lang).slice(0, 2)];
  if (!f || !Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return [];
  return [...new Set(f(h, m))];
}

// ── Prices ───────────────────────────────────────────────────────────────────
// price(units, cents, lang): what a cashier says for 3,50. Euros, except reais in Brazilian Portuguese and
// roubles in Russian; { currency: 'eur' } asks for euros there too. The fullest reading first, then the
// short ones people use at the till ("tres cincuenta", "drei fünfzig", "три пятьдесят").
const PRICE = {
  es(e, c) {
    const eur = (x) => `${esNoun(SAY.es(x))} ${x === 1 ? 'euro' : 'euros'}`;
    if (!c) return [eur(e)];
    const cts = `${esNoun(SAY.es(c))} ${c === 1 ? 'céntimo' : 'céntimos'}`;
    if (!e) return [cts];
    const short = `${c < 10 ? 'cero ' : ''}${SAY.es(c)}`;
    return [`${eur(e)} con ${SAY.es(c)}`, `${SAY.es(e)} ${short}`, `${SAY.es(e)} con ${SAY.es(c)}`, `${eur(e)} ${SAY.es(c)}`, `${eur(e)} con ${cts}`];
  },
  fr(e, c) {
    const eur = (x) => `${SAY.fr(x)} ${x === 1 ? 'euro' : 'euros'}`;
    if (!c) return [eur(e)];
    const cts = `${SAY.fr(c)} ${c === 1 ? 'centime' : 'centimes'}`;
    if (!e) return [cts];
    return [`${eur(e)} ${SAY.fr(c)}`, `${eur(e)} et ${cts}`];
  },
  it(e, c) {
    // (euro does not change in the plural: tre euro)
    const eur = (x) => `${x === 1 ? 'un' : SAY.it(x)} euro`;
    if (!c) return [eur(e)];
    const cts = c === 1 ? 'un centesimo' : `${SAY.it(c)} centesimi`;
    if (!e) return [cts];
    return [`${eur(e)} e ${SAY.it(c)}`, `${SAY.it(e)} e ${SAY.it(c)}`, `${eur(e)} e ${cts}`];
  },
  de(e, c) {
    // (a final eins becomes ein before a noun: ein Euro, hundertein Euro)
    const eur = (x) => `${SAY.de(x).replace(/eins$/, 'ein')} Euro`;
    if (!c) return [eur(e)];
    const cts = `${SAY.de(c).replace(/eins$/, 'ein')} Cent`;
    if (!e) return [cts];
    return [`${eur(e)} ${SAY.de(c)}`, `${SAY.de(e)} ${SAY.de(c)}`, `${eur(e)} und ${cts}`];
  },
  pt(e, c, cur) {
    const [one, many, cOne, cMany] = cur === 'eur' ? ['euro', 'euros', 'cêntimo', 'cêntimos'] : ['real', 'reais', 'centavo', 'centavos'];
    const unit = (x) => `${SAY.pt(x)} ${x === 1 ? one : many}`;
    if (!c) return [unit(e)];
    const cts = `${SAY.pt(c)} ${c === 1 ? cOne : cMany}`;
    if (!e) return [cts];
    return [`${unit(e)} e ${cts}`, `${unit(e)} e ${SAY.pt(c)}`, `${SAY.pt(e)} e ${SAY.pt(c)}`];
  },
  ru(e, c, cur) {
    // три рубля пятьдесят копеек; копейка is feminine: одна копейка, две копейки
    const unit = (x) => (cur === 'eur' ? `${SAY.ru(x)} евро` : `${SAY.ru(x)} ${ruPick(x, ['рубль', 'рубля', 'рублей'])}`);
    if (!c) return [unit(e)];
    const cts = cur === 'eur' ? `${SAY.ru(c)} ${ruPick(c, ['цент', 'цента', 'центов'])}` : `${ruFem(SAY.ru(c))} ${ruPick(c, ['копейка', 'копейки', 'копеек'])}`;
    if (!e) return [cts];
    return [`${unit(e)} ${cts}`, `${SAY.ru(e)} ${SAY.ru(c)}`];
  },
};
export function price(units, cents = 0, lang = '', { currency = '' } = {}) {
  const f = PRICE[String(lang).slice(0, 2)];
  if (!f || !Number.isInteger(units) || !Number.isInteger(cents) || units < 0 || units > MAX || cents < 0 || cents > 99 || (!units && !cents)) return [];
  return [...new Set(f(units, cents, currency))];
}

// ── Dates ────────────────────────────────────────────────────────────────────
// date(day, month, lang): month 1–12. el tres de mayo, le premier mai, il primo maggio / l'otto maggio,
// três de maio / primeiro de maio, der dritte Mai, третье мая.
const MONTHS = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  // (the month after a day is in the genitive: третье мая)
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};
// German ordinals: erste, zweite, dritte, siebte, achte, then -te up to 19 and -ste from 20.
const deOrdinal = (d) => ({ 1: 'erste', 3: 'dritte', 7: 'siebte', 8: 'achte' }[d] || SAY.de(d) + (d < 20 ? 'te' : 'ste'));
const RU_ORD = [, 'первое', 'второе', 'третье', 'четвёртое', 'пятое', 'шестое', 'седьмое', 'восьмое', 'девятое', 'десятое', 'одиннадцатое',
  'двенадцатое', 'тринадцатое', 'четырнадцатое', 'пятнадцатое', 'шестнадцатое', 'семнадцатое', 'восемнадцатое', 'девятнадцатое', 'двадцатое'];
const ruOrdinal = (d) => (d <= 20 ? RU_ORD[d] : d === 30 ? 'тридцатое' : `${T.ru.tens[Math.floor(d / 10)]} ${RU_ORD[d % 10]}`);
const DATE = {
  es: (d, mo) => (d === 1 ? [`el uno de ${mo}`, `el primero de ${mo}`] : [`el ${SAY.es(d)} de ${mo}`]),
  pt: (d, mo) => (d === 1 ? [`primeiro de ${mo}`, `dia primeiro de ${mo}`] : [`${SAY.pt(d)} de ${mo}`, `dia ${SAY.pt(d)} de ${mo}`]),
  // (l'otto, l'undici: the article elides before a vowel)
  it: (d, mo) => [d === 1 ? `il primo ${mo}` : d === 8 || d === 11 ? `l'${SAY.it(d)} ${mo}` : `il ${SAY.it(d)} ${mo}`],
  // (no elision in French before huit and onze: le huit mai, le onze novembre)
  fr: (d, mo) => [d === 1 ? `le premier ${mo}` : `le ${SAY.fr(d)} ${mo}`],
  de: (d, mo) => [`der ${deOrdinal(d)} ${mo}`, `am ${deOrdinal(d)}n ${mo}`],
  ru: (d, mo) => [`${ruOrdinal(d)} ${mo}`],
};
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function date(day, month, lang = '') {
  const id = String(lang).slice(0, 2);
  if (!DATE[id] || !Number.isInteger(day) || !Number.isInteger(month) || month < 1 || month > 12 || day < 1 || day > DAYS_IN[month - 1]) return [];
  return DATE[id](day, MONTHS[id][month - 1]);
}

// ── Phone numbers ────────────────────────────────────────────────────────────
// phone(digits, lang): read the way locals read them out. France: in pairs (zéro six, douze, trente-quatre…).
// Spain: a 9-digit number as 3-2-2-2 (seiscientos doce, treinta y cuatro…). Russia: the last four digits
// in two pairs, the rest in threes (девятьсот двенадцать, триста сорок пять, шестьдесят семь…). Italy,
// Brazil and Germany: digit by digit — in Brazil 6 is "meia" (half a dozen), in Germany 2 is often "zwo" on
// the phone. A group that starts with 0 is read digit by digit up to its first other digit (zéro six, ноль пять).
// Groups are joined by ", " so that a voice pauses between them.
const ZERO = { es: 'cero', fr: 'zéro', ru: 'ноль', de: 'null', it: 'zero', pt: 'zero' };
function groups(ds, sizes) {
  const out = [];
  let at = 0;
  for (const n of sizes) { out.push(ds.slice(at, at + n)); at += n; }
  return out.filter(Boolean);
}
function readGroup(g, id) {
  const lead = g.match(/^0*/)[0].length;
  if (lead === g.length) return Array(g.length).fill(ZERO[id]).join(' ');
  return [...Array(lead).fill(ZERO[id]), SAY[id](Number(g.slice(lead)))].join(' ');
}
const pairs = (ds) => groups(ds, [ds.length % 2, ...Array(Math.ceil(ds.length / 2)).fill(2)]);
const oneByOne = (ds, id, swap = {}) => [...ds].map((d) => swap[d] || ONES[id][+d]).join(' ');
const PHONE = {
  fr: (ds) => [pairs(ds).map((g) => readGroup(g, 'fr')).join(', '), oneByOne(ds, 'fr')],
  es: (ds) => [(ds.length === 9 ? groups(ds, [3, 2, 2, 2]) : pairs(ds)).map((g) => readGroup(g, 'es')).join(', '), oneByOne(ds, 'es')],
  ru: (ds) => {
    const head = ds.length > 4 ? ds.slice(0, -4) : '';
    // (the head in threes from the right, so that 8 912 … keeps its 8 alone)
    const threes = [];
    for (let end = head.length; end > 0; end -= 3) threes.unshift(head.slice(Math.max(0, end - 3), end));
    const g = [...threes, ...groups(ds.slice(head.length), [2, 2])];
    return [g.map((x) => readGroup(x, 'ru')).join(', '), oneByOne(ds, 'ru')];
  },
  it: (ds) => [oneByOne(ds, 'it'), pairs(ds).map((g) => readGroup(g, 'it')).join(', ')],
  pt: (ds) => [oneByOne(ds, 'pt', { 6: 'meia' }), oneByOne(ds, 'pt')],
  de: (ds) => [oneByOne(ds, 'de'), oneByOne(ds, 'de', { 2: 'zwo' }), pairs(ds).map((g) => readGroup(g, 'de')).join(', ')],
};
export function phone(digits, lang = '') {
  const f = PHONE[String(lang).slice(0, 2)];
  const ds = String(digits ?? '').replace(/\D/g, '');
  if (!f || !ds) return [];
  return [...new Set(f(ds))];
}

// The same, bound to one language: formatters('fr').time(14, 30).
export function formatters(lang) {
  return {
    cardinal: (n) => cardinal(n, lang), time: (h, m) => time(h, m, lang), price: (e, c, o) => price(e, c, lang, o),
    date: (d, m) => date(d, m, lang), phone: (ds) => phone(ds, lang),
  };
}
