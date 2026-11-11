// Numbers said the way people say them (js/numbers.js), for the numbers drill. node --test tests/numbers.test.mjs
// Every form below was checked by hand against the language's own rules: hyphens and "et" in French, the
// lost vowel and the accent of compounds in Italian, "e" after mil in Portuguese, тысяча's own agreement in
// Russian.
import test from 'node:test';
import assert from 'node:assert/strict';

import { cardinal, time, price, date, phone, numberWords, formatters } from '../js/numbers.js';
import { checkSpoken } from '../js/grade.js';

const each = (lang, table) => { for (const [n, w] of Object.entries(table)) assert.equal(cardinal(Number(n), lang), w, `${lang} ${n}`); };

test('numbers: Spanish', () => {
  each('es', { 0: 'cero', 1: 'uno', 15: 'quince', 16: 'dieciséis', 21: 'veintiuno', 22: 'veintidós', 30: 'treinta', 31: 'treinta y uno', 99: 'noventa y nueve',
    100: 'cien', 101: 'ciento uno', 115: 'ciento quince', 200: 'doscientos', 500: 'quinientos', 700: 'setecientos', 900: 'novecientos', 1000: 'mil', 1001: 'mil uno',
    1984: 'mil novecientos ochenta y cuatro', 2000: 'dos mil', 2024: 'dos mil veinticuatro', 9999: 'nueve mil novecientos noventa y nueve' });
  assert.deepEqual(time(14, 30, 'es'), ['las dos y media', 'las catorce treinta']);
  assert.equal(time(1, 15, 'es')[0], 'la una y cuarto');
  assert.equal(time(2, 45, 'es')[0], 'las tres menos cuarto');
  assert.equal(time(12, 50, 'es')[0], 'la una menos diez');
  assert.equal(time(21, 0, 'es').at(-1), 'las veintiuna horas', 'hours are feminine');
  assert.equal(price(3, 50, 'es')[0], 'tres euros con cincuenta');
  assert.ok(price(3, 50, 'es').includes('tres cincuenta'));
  assert.equal(price(1, 0, 'es')[0], 'un euro');
  assert.equal(price(21, 0, 'es')[0], 'veintiún euros');
  assert.equal(price(0, 50, 'es')[0], 'cincuenta céntimos');
  assert.deepEqual(date(3, 5, 'es'), ['el tres de mayo']);
  assert.deepEqual(date(1, 1, 'es'), ['el uno de enero', 'el primero de enero']);
  assert.equal(phone('612345678', 'es')[0], 'seiscientos doce, treinta y cuatro, cincuenta y seis, setenta y ocho');
});

test('numbers: French — soixante-dix, quatre-vingt-onze, et demie', () => {
  each('fr', { 1: 'un', 17: 'dix-sept', 21: 'vingt et un', 22: 'vingt-deux', 61: 'soixante et un', 70: 'soixante-dix', 71: 'soixante et onze', 77: 'soixante-dix-sept',
    80: 'quatre-vingts', 81: 'quatre-vingt-un', 90: 'quatre-vingt-dix', 91: 'quatre-vingt-onze', 99: 'quatre-vingt-dix-neuf', 100: 'cent', 101: 'cent un',
    180: 'cent quatre-vingts', 200: 'deux cents', 201: 'deux cent un', 1000: 'mille', 2000: 'deux mille', 1200: 'mille deux cents', 1984: 'mille neuf cent quatre-vingt-quatre' });
  assert.deepEqual(time(14, 30, 'fr'), ['deux heures et demie', 'quatorze heures trente']);
  assert.equal(time(1, 0, 'fr')[0], 'une heure');
  assert.equal(time(12, 30, 'fr')[0], 'midi et demi', 'demi after midi');
  assert.equal(time(2, 45, 'fr')[0], 'trois heures moins le quart');
  assert.equal(time(2, 15, 'fr')[0], 'deux heures et quart');
  assert.equal(time(21, 21, 'fr').at(-1), 'vingt et une heures vingt et une', 'heures and minutes are feminine');
  assert.equal(price(3, 50, 'fr')[0], 'trois euros cinquante');
  assert.equal(price(1, 0, 'fr')[0], 'un euro');
  assert.deepEqual(date(1, 5, 'fr'), ['le premier mai']);
  assert.deepEqual(date(8, 8, 'fr'), ['le huit août'], 'no elision before huit');
  assert.equal(phone('0612345678', 'fr')[0], 'zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit');
});

test('numbers: Italian — ventuno, ventotto, ventitré, e mezza', () => {
  each('it', { 1: 'uno', 17: 'diciassette', 21: 'ventuno', 23: 'ventitré', 28: 'ventotto', 31: 'trentuno', 33: 'trentatré', 38: 'trentotto', 81: 'ottantuno',
    100: 'cento', 103: 'centotré', 108: 'centotto', 180: 'centottanta', 200: 'duecento', 1000: 'mille', 1001: 'milleuno', 2000: 'duemila',
    2023: 'duemilaventitré', 1984: 'millenovecentottantaquattro' });
  assert.deepEqual(time(14, 30, 'it').slice(0, 1), ['le due e mezza']);
  assert.equal(time(14, 30, 'it').at(-1), 'le quattordici e trenta');
  assert.equal(time(1, 0, 'it')[0], "l'una");
  assert.equal(time(12, 0, 'it')[0], 'mezzogiorno');
  assert.equal(time(2, 45, 'it')[0], 'le tre meno un quarto');
  assert.equal(time(2, 15, 'it')[0], 'le due e un quarto');
  assert.equal(price(3, 50, 'it')[0], 'tre euro e cinquanta', 'euro does not change in the plural');
  assert.deepEqual(date(8, 3, 'it'), ["l'otto marzo"]);
  assert.deepEqual(date(1, 5, 'it'), ['il primo maggio']);
  assert.deepEqual(date(21, 4, 'it'), ['il ventuno aprile']);
});

test('numbers: German — vierunddreißig, halb drei, Viertel nach', () => {
  each('de', { 1: 'eins', 16: 'sechzehn', 17: 'siebzehn', 21: 'einundzwanzig', 34: 'vierunddreißig', 77: 'siebenundsiebzig', 100: 'hundert', 101: 'hunderteins',
    200: 'zweihundert', 666: 'sechshundertsechsundsechzig', 1000: 'tausend', 2024: 'zweitausendvierundzwanzig' });
  assert.deepEqual(time(14, 30, 'de'), ['halb drei', 'vierzehn Uhr dreißig']);
  assert.equal(time(2, 15, 'de')[0], 'Viertel nach zwei');
  assert.equal(time(2, 45, 'de')[0], 'Viertel vor drei');
  assert.equal(time(1, 0, 'de')[0], 'ein Uhr');
  assert.equal(time(12, 30, 'de')[0], 'halb eins');
  assert.equal(time(2, 25, 'de')[0], 'fünf vor halb drei');
  assert.equal(price(3, 50, 'de')[0], 'drei Euro fünfzig');
  assert.equal(price(1, 0, 'de')[0], 'ein Euro');
  assert.deepEqual(date(3, 10, 'de'), ['der dritte Oktober', 'am dritten Oktober']);
  assert.equal(date(1, 5, 'de')[0], 'der erste Mai');
  assert.equal(date(7, 7, 'de')[0], 'der siebte Juli');
  assert.equal(date(20, 1, 'de')[0], 'der zwanzigste Januar');
  assert.equal(phone('0171', 'de')[0], 'null eins sieben eins');
  assert.ok(phone('22', 'de').includes('zwo zwo'), 'zwo on the phone');
});

test('numbers: Portuguese (Brazil) — e meia, quinze para as três, meia in phone numbers', () => {
  each('pt', { 1: 'um', 14: 'catorze', 16: 'dezesseis', 21: 'vinte e um', 100: 'cem', 101: 'cento e um', 123: 'cento e vinte e três', 200: 'duzentos',
    500: 'quinhentos', 1000: 'mil', 1001: 'mil e um', 1100: 'mil e cem', 1250: 'mil duzentos e cinquenta', 2023: 'dois mil e vinte e três' });
  assert.deepEqual(time(14, 30, 'pt'), ['duas e meia', 'catorze e trinta']);
  assert.equal(time(1, 0, 'pt')[0], 'uma hora');
  assert.equal(time(2, 45, 'pt')[0], 'quinze para as três');
  assert.equal(time(12, 45, 'pt')[0], 'quinze para a uma');
  assert.equal(time(12, 30, 'pt')[0], 'meio-dia e meia');
  assert.equal(time(21, 0, 'pt').at(-1), 'vinte e uma horas', 'horas are feminine');
  assert.equal(price(3, 50, 'pt')[0], 'três reais e cinquenta centavos');
  assert.equal(price(1, 0, 'pt')[0], 'um real');
  assert.equal(price(3, 50, 'pt', { currency: 'eur' })[0], 'três euros e cinquenta cêntimos');
  assert.deepEqual(date(1, 5, 'pt')[0], 'primeiro de maio');
  assert.equal(date(2, 6, 'pt')[0], 'dois de junho');
  assert.equal(phone('996', 'pt')[0], 'nove nove meia');
  assert.equal(phone('996', 'pt')[1], 'nove nove seis');
});

test('numbers: Russian — cardinals without agreement; тысяча, рубль and копейка agree', () => {
  each('ru', { 0: 'ноль', 1: 'один', 2: 'два', 11: 'одиннадцать', 21: 'двадцать один', 40: 'сорок', 90: 'девяносто', 100: 'сто', 200: 'двести', 300: 'триста',
    400: 'четыреста', 500: 'пятьсот', 900: 'девятьсот', 1000: 'тысяча', 2000: 'две тысячи', 4000: 'четыре тысячи', 5000: 'пять тысяч',
    1984: 'тысяча девятьсот восемьдесят четыре', 2024: 'две тысячи двадцать четыре' });
  assert.equal(time(14, 30, 'ru')[0], 'половина третьего');
  assert.equal(time(14, 30, 'ru').at(-1), 'четырнадцать тридцать');
  assert.equal(time(2, 45, 'ru')[0], 'без четверти три');
  assert.equal(time(12, 50, 'ru')[0], 'без десяти час');
  assert.equal(time(2, 10, 'ru')[0], 'десять минут третьего');
  assert.equal(time(16, 22, 'ru')[0], 'двадцать две минуты пятого');
  assert.equal(time(1, 0, 'ru')[0], 'час');
  assert.equal(time(5, 0, 'ru')[0], 'пять часов');
  assert.equal(price(3, 50, 'ru')[0], 'три рубля пятьдесят копеек');
  assert.equal(price(21, 1, 'ru')[0], 'двадцать один рубль одна копейка');
  assert.equal(price(5, 22, 'ru')[0], 'пять рублей двадцать две копейки');
  assert.equal(price(11, 0, 'ru')[0], 'одиннадцать рублей');
  assert.deepEqual(date(3, 5, 'ru'), ['третье мая']);
  assert.deepEqual(date(23, 2, 'ru'), ['двадцать третье февраля']);
  assert.equal(phone('9123456789', 'ru')[0], 'девятьсот двенадцать, триста сорок пять, шестьдесят семь, восемьдесят девять');
});

test('numbers: bad input gives nothing; the formatters bound to a language; recognition still works', () => {
  assert.equal(cardinal(10000, 'es'), '');
  assert.equal(cardinal(-1, 'fr'), '');
  assert.equal(cardinal(1.5, 'de'), '');
  assert.deepEqual(time(24, 0, 'es'), []);
  assert.deepEqual(date(31, 2, 'it'), []);
  assert.deepEqual(price(0, 0, 'fr'), []);
  assert.deepEqual(phone('', 'pt'), []);
  assert.equal(cardinal(5, 'xx'), '');
  const fr = formatters('fr');
  assert.equal(fr.cardinal(91), 'quatre-vingt-onze');
  assert.equal(fr.time(14, 30)[0], 'deux heures et demie');
  // the checker's spellings: 0–100 as before, and now up to 9,999 (hyphens as spaces)
  assert.deepEqual(numberWords(95, 'fr'), ['quatre vingt quinze']);
  assert.deepEqual(numberWords(21, 'de'), ['einundzwanzig']);
  assert.ok(numberWords(180, 'fr').includes('cent quatre vingts'));
  assert.ok(numberWords(1100, 'de').includes('eintausendhundert'));
  assert.ok(checkSpoken(['cuesta 150 euros'], ['Cuesta ciento cincuenta euros.'], 'es-ES').ok, 'a recogniser writes 150');
  assert.ok(checkSpoken(['es kostet 250 Euro'], ['Es kostet zweihundertfünfzig Euro.'], 'de-DE').ok);
});
