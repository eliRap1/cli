// Number words, for one purpose: speech recognisers often write a spoken number as digits
// ("tengo 30 años"), and the answer checker compares words. numberWords(30, 'es') → ['treinta'].
// Covers 0–100 and 1000; several spellings where gender or usage gives more than one.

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
  if (n > 100) return [];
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
