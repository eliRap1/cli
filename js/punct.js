// Russian punctuation and capitals in a written answer (W1-R, ROADMAP B10). Pure: no DOM, loads in Node.
//
// The grader compares words and leaves punctuation and case out (js/grade.js PUNCT), which is right for
// every course but one: in the literacy course, writing a message properly is the skill. Unit 16 teaches
// the commas and capitals of everyday messages, so from there on they count:
//   · a comma before что, но, а, когда, если, потому что (Я думаю, что он прав. Я хочу, но не могу.);
//   · a greeting, and a name or a word used to call someone, set off by commas (Привет, как дела? Мама, я дома.);
//   · a capital letter at the start of a sentence, and at the start of a name.
// Units 29 and 30, once the course has them, add the commas around little words (конечно, кстати, во-первых)
// and before a question inside a sentence (Я не знаю, где он); unit 30 also the marks of quoted words: the
// quotation marks («Я дома», — сказал он), and the dash before the words that say who spoke, after a quote or
// in a line of dialogue (— Я сейчас приду, — сказала мама). A capital that opens quoted speech, and the
// capital of a polite Вы to one person (unit 31: Как у Вас дела?), are named as what they are, not as a name.
// A greeting, a name or a little word that opens the sentence may also be closed by a dash, or by a stop with a
// capital after it, instead of the comma ("Привет! Как дела?", "Мама! Ты дома?"; never "Привет. как дела?"); the
// comma before что, но, а, когда, если, потому что, and before a question inside a sentence, stays required.
// The check follows the answer it is compared with: only a comma that answer has is asked for, and only
// these kinds — a comma the learner adds, or one of another kind left out, is never held against them.
// Before unit 16 a slip here is a warning (the answer counts, rated "hard"); from unit 16 on it costs the
// item. Typed answers only: a speech recogniser writes no commas, and checkSpoken never asks.

const CONJ = new Set(['что', 'но', 'а', 'когда', 'если', 'потому']);
// Unit 29: little words set off by commas (вводные слова), and unit 30: words that open a question inside a sentence.
const LITTLE = new Set(['конечно', 'наверное', 'кстати', 'во-первых', 'во-вторых', 'в-третьих', 'например', 'по-моему', 'по-твоему',
  'сожалению', 'счастью', 'значит', 'кажется', 'пожалуй', 'видимо', 'правда', 'вообще-то', 'может', 'наоборот', 'пожалуйста', 'общем', 'кстати']);
// (of the little words, those that can be a reply of their own: "Конечно!", "Наверное.", "Правда?" — not "По-моему",
// "К сожалению", "Кажется" or "Кстати", which lean on what follows them)
const ALONE = new Set(['конечно', 'наверное', 'наоборот', 'правда', 'пожалуйста']);
const QUESTION = new Set(['где', 'куда', 'откуда', 'кто', 'как', 'почему', 'зачем', 'сколько', 'какой', 'какая', 'какое', 'какие', 'чей', 'чья', 'чьё', 'чье', 'ли']);
// Greetings and polite words that open a message and are set off by a comma (Привет, …; Доброе утро, …).
const GREET = new Set(['привет', 'здравствуй', 'здравствуйте', 'пока', 'алло', 'доброе', 'добрый', 'спокойной', 'спасибо', 'извини', 'извините', 'прости', 'простите']);
// Words people call each other by, which take commas like a name (Мама, я дома. Спасибо, бабушка!).
const ADDRESS = new Set(['мама', 'папа', 'мамочка', 'папочка', 'мам', 'пап', 'бабушка', 'дедушка', 'бабуля', 'дедуля', 'ба', 'сынок', 'сын', 'дочка',
  'доченька', 'дочь', 'сестрёнка', 'сестренка', 'братик', 'ребята', 'друзья', 'дорогой', 'дорогая', 'дорогие', 'милый', 'милая', 'солнышко',
  'тётя', 'тетя', 'дядя', 'малыш', 'коллеги', 'внучек', 'внучка', 'внучок', 'внуки', 'родной', 'родная', 'дети', 'девочки', 'мальчики']);

// The polite Вы and Ваш, written with a capital in a letter to one person (unit 31): not a name.
const POLITE = new Set(['вы', 'вас', 'вам', 'вами', 'ваш', 'ваша', 'ваше', 'ваши', 'вашего', 'вашей', 'вашему', 'вашим', 'вашими', 'вашу', 'ваших', 'вашем']);
// Abbreviations whose dot ends no sentence (unit 35: ул. Герцля, д. 5; т. е.; 2026 г.). Not им, под: words that can
// end a sentence.
const ABBR = new Set(['ул', 'д', 'кв', 'г', 'гг', 'т', 'е', 'к', 'п', 'стр', 'пр', 'просп', 'пер', 'пл', 'наб', 'корп', 'эт', 'тел', 'руб', 'коп',
  'см', 'др', 'обл', 'р', 'тыс', 'млн', 'шт', 'кг', 'км', 'мм', 'л', 'ч', 'мин', 'сек', 'с', 'ср']);
// …of which these name a place (street, town, square…): the capital after them is a name (ул. Герцля, г. Хайфа).
const PLACE_ABBR = new Set(['ул', 'г', 'пр', 'просп', 'пер', 'пл', 'наб', 'обл', 'р', 'с']);

const norm = (w) => w.toLowerCase().replace(/́/g, '').replace(/ё/g, 'е').replace(/[‐‑]/g, '-');
const isUpper = (w) => { const ch = w.replace(/^[^\p{L}]+/u, '')[0] || ''; return ch !== ch.toLowerCase(); };

// The words of a text, each with what stands before it: { raw, w, sep, start, quote, abbr } — start: it opens a
// sentence; quote: it opens quoted speech (Папа сказал: «Молодец!»; Он сказал: — Я дома), which starts with a
// capital as a sentence does; abbr: the abbreviation whose dot it follows (ул. Герцля → 'ул'), a dot that may or
// may not end a sentence — so it is no start.
export function tokens(text) {
  const s = String(text ?? '');
  const out = [];
  const re = /[\p{L}\p{M}]+(?:[-‐‑][\p{L}\p{M}]+)*/gu;
  let last = 0, m;
  while ((m = re.exec(s))) {
    const sep = s.slice(last, m.index);
    // (an opening quote mark right before the word, or a colon and a dash: a closing » or " stands after a word)
    const quote = out.length > 0 && (/[«“„]\s*$/.test(sep) || /(^|[\s:])"\s*$/.test(sep) || /:\s*[—–-]\s*$/.test(sep));
    // (a dot alone after a lower-case abbreviation: ул. Герцля, т. е. послезавтра)
    const prev = out[out.length - 1];
    const abbr = prev && /^\.\s*$/.test(sep) && ABBR.has(prev.w) && !isUpper(prev.raw) ? prev.w : '';
    out.push({ raw: m[0], w: norm(m[0]), sep, start: !out.length || (/[.!?…]/.test(sep) && !abbr) || quote, quote, abbr });
    last = m.index + m[0].length;
  }
  return out;
}

// The names of a course: its people (the speakers of its texts), and every word its texts write with a capital
// in mid-sentence. At the start of a sentence every word has a capital, so only these tell a name there
// ("Аня, ты спишь?") from a word ("Слушай, Даня, ты где?" is about Даня, not слушай).
const namesCache = new WeakMap();
export function courseNames(course) {
  if (!course || typeof course !== 'object') return new Set();
  if (namesCache.has(course)) return namesCache.get(course);
  const out = new Set([...(course.people || [])].map(norm));
  const texts = [
    ...(course.items || []).flatMap((it) => [it.t, ...(it.alt || [])]),
    ...(course.units || []).flatMap((u) => (u.story?.lines || []).map((l) => l.t)),
    ...(course.library || []).flatMap((x) => (x.lines || []).map((l) => l.t)),
  ];
  for (const text of texts) for (const x of tokens(text)) if (!x.start && !x.abbr && isUpper(x.raw) && !POLITE.has(x.w)) out.add(x.w);
  namesCache.set(course, out);
  return out;
}

// Word-by-word pairs of two texts (longest common subsequence of their words): [[ti, ui], …].
function align(a, b) {
  const m = a.length, n = b.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = a[i].w === b[j].w ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i].w === b[j].w) { out.push([i, j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return out;
}

// How strict the check is for an item of `unitId`: null (not a literacy course with unit 16, or no unit),
// or { level: 'warn' | 'strict', little, questions } — little / questions: units 29 / 30 reached.
export function punctLevel(course, unitId) {
  if (!course?.script || !String(course.lang || '').startsWith('ru')) return null;
  const at = (id) => course.unitById?.[id]?.index ?? -1;
  const from = at('ru16'), here = at(unitId);
  if (from < 0 || here < 0) return null;
  const reached = (id) => at(id) >= 0 && here >= at(id);
  return { level: here >= from ? 'strict' : 'warn', little: reached('ru29'), questions: reached('ru30') };
}

// What is missing from `input` compared with `target`: a list of { kind, word } in the order they occur,
// kind 'comma' | 'greeting' | 'address' | 'little' | 'capital' | 'name' | 'quote' | 'polite'. Empty: nothing
// missing.
// opts.names: the course's names (courseNames) — to tell a name that opens a sentence ("Аня, ты спишь?") from
// a word.
export function missingMarks(input, target, { little = false, questions = false, names = null } = {}) {
  const t = tokens(target), u = tokens(input);
  if (!t.length || !u.length) return [];
  const out = [];
  const pairs = align(t, u);
  const at = new Map(pairs);
  const placeName = (x) => PLACE_ABBR.has(x.abbr) || !!names?.has?.(x.w);
  const nameLike = (x) => isUpper(x.raw) && !POLITE.has(x.w) && ((!x.start && !x.abbr) || placeName(x));
  const callWord = (x) => ADDRESS.has(x.w) || nameLike(x);
  // The words of the target from k on, up to the next comma or the end of the sentence.
  const segment = (k) => {
    const seg = [t[k]];
    for (let j = k + 1; j < t.length && !/[,.!?…;:—–]/.test(t[j].sep); j++) seg.push(t[j]);
    return seg;
  };
  for (let k = 1; k < t.length; k++) {
    if (!/,/.test(t[k].sep) || !at.has(k)) continue;
    const j = at.get(k);
    if (j === 0 || /,/.test(u[j].sep)) continue;
    // (the comma's left side: from the start of its sentence or the comma before)
    let s = k - 1;
    while (s > 0 && !t[s].start && !/[,;:—–]/.test(t[s].sep)) s--;
    const left = t.slice(s, k), right = segment(k);
    // (the right side ends at a comma or at the end of its sentence: a name used in address may stand there)
    const closed = !t[k + right.length] || /[,.!?…]/.test(t[k + right.length].sep);
    const say = (xs) => xs.map((x) => x.raw).join(' ');
    // (a number right after the comma: the parts of a date or an address — Хайфа, 12 ноября — call no one)
    const parts = /,[^\p{L}]*\d/u.test(t[k].sep);
    let issue = null;
    // In this order: a joining word (что, но…), a little word (unit 29), a name or call word between this
    // comma and the next one (or the end of the sentence) or between the comma before and this one — wherever
    // it stands: "Мама, я дома", "Я дома, мама, не волнуйся", "Спасибо, Аня, всё хорошо" — then a greeting,
    // and a question inside a sentence (unit 30: "Я не знаю, где он", "Спроси, можно ли войти"). So "Кстати,
    // где ключи?" is about кстати, and "Привет, как дела?" about the greeting.
    const lw = little ? [...left.slice(-3), ...right.slice(0, 3)].find((x) => LITTLE.has(x.w)) : null;
    if (CONJ.has(t[k].w)) issue = { kind: 'comma', word: t[k].raw };
    else if (lw) issue = { kind: 'little', word: lw.raw };
    else if (parts) issue = null;
    else if (right.length <= 2 && closed && right.every(callWord)) issue = { kind: 'address', word: say(right), after: true };
    else if (left.length <= 2 && (left[0].start || /,/.test(left[0].sep)) && left.every(callWord)) issue = { kind: 'address', word: say(left) };
    else if (left[0].start && left.length <= 2 && GREET.has(left[0].w)) issue = { kind: 'greeting', word: say(left) };
    else if (questions && (QUESTION.has(t[k].w) || t[k + 1]?.w === 'ли')) issue = { kind: 'comma', word: t[k].raw };
    // (a greeting, a call or a little word that can be said alone (ALONE) and opens the sentence may be closed by a
    // dash, or by a stop with a capital after it, as well as by the comma: "Привет! Как дела?", "Мама! Ты дома?",
    // "Конечно! Я приду!" — never a joining word's comma, never "По-моему. Это отличная идея.", and never the comma
    // before a call that follows the opener: "Спасибо. Бабушка!" cuts the call off from the thanks it belongs to)
    let s0 = k - 1;
    while (s0 > 0 && !t[s0].start) s0--;
    const head = t.slice(s0, k);
    const opener = head.length <= 3 && (head.every((x) => callWord(x) || GREET.has(x.w) || ALONE.has(x.w))
      || (head.length <= 2 && !/,/.test(head[1]?.sep || '') && (GREET.has(head[0].w) || ALONE.has(head[head.length - 1].w))));
    if (issue && issue.kind !== 'comma' && !issue.after && opener && (/[—–]/.test(u[j].sep) || (/[.!?…]/.test(u[j].sep) && isUpper(u[j].raw)))) issue = null;
    if (issue) delete issue.after;
    if (issue && !out.some((x) => x.kind === issue.kind && x.word === issue.word)) out.push(issue);
  }
  // Capitals: the answer starts with one when the target is a sentence (starts with one); every word the
  // target writes with one keeps it — a sentence's first word, the first word of quoted speech, the polite Вы,
  // a name. (A word after "?" or "!" in quoted speech is not capitalised: «Кто там?» — спросил дедушка. Only
  // the target's own capitals are asked for.) After an abbreviation's dot a capital is a name when the
  // abbreviation names a place or the course knows the word as a name (ул. Герцля), else a new sentence
  // (…и т. д. Потом…).
  const kindOf = (x) => (x.quote ? 'quote' : x.start ? 'capital' : POLITE.has(x.w) ? 'polite' : x.abbr && !placeName(x) ? 'capital' : 'name');
  const capital = isUpper(t[0].raw) && !isUpper(u[0].raw) ? { kind: 'capital', word: u[0].raw } : null;
  // (the answer's words before word ui in its sentence are all added ones, none of the target's)
  const takenU = new Set(pairs.map(([, ui]) => ui));
  const addedBefore = (ui) => {
    for (let j = ui - 1; j >= 0; j--) {
      if (takenU.has(j)) return false;
      if (u[j].start) return true;
    }
    return false;
  };
  for (const [ti, ui] of pairs) {
    if (!isUpper(t[ti].raw) || isUpper(u[ui].raw)) continue;
    const kind = kindOf(t[ti]);
    // (a word that opens the target's sentence but not the answer's because words were added before it — "Я жду
    // Вашего ответа." for "Жду Вашего ответа.", a pronoun — takes no capital there; after an abbreviation's dot,
    // or after the answer's own words — two sentences run together, "Я дома мама ушла." — it still does)
    if (kind === 'capital' && t[ti].start && !u[ui].start && !u[ui].abbr && addedBefore(ui)) continue;
    const issue = { kind, word: kind === 'capital' ? u[ui].raw : t[ti].raw };
    if (issue.kind === 'capital' && capital) continue;
    if (!out.some((x) => x.kind === issue.kind)) out.push(issue);
  }
  if (capital) out.push(capital);
  // Unit 30: quoted words in quotation marks — any kind: « », " ", „ “ — and a dash before the words that say who
  // spoke, where the target has one after its quote or opens as a line of dialogue.
  if (questions) {
    const said = String(input ?? ''), want = String(target ?? '').trim();
    // (one line for both: the quotation marks' line shows the dash too)
    if (QUOTES.test(want) && !QUOTES.test(said)) out.push({ kind: 'quotes', word: want });
    else if ((AFTER_QUOTE.test(want) || DIALOGUE.test(want)) && !DASH.test(said)) out.push({ kind: 'dash', word: want });
  }
  return out;
}
const QUOTES = /[«»"„“”]/;
const AFTER_QUOTE = /[«»"„“”][,.!?…]*\s*[—–-]\s/;
const DIALOGUE = /^[—–-]\s/;
const DASH = /(^|[\s,.!?…»"“”])[—–-](\s|$)/;

// The line shown under the verdict, English and Hebrew; [[…]] marks Russian. At most two issues are named.
const LINES = {
  comma: (w) => ({ en: `Put a comma before [[${w}]].`, he: `שמים פסיק לפני [[${w}]].` }),
  greeting: (w) => ({ en: `A greeting is set off by a comma: [[${w},]] …`, he: `ברכה מופרדת בפסיק: [[${w},]] …` }),
  address: (w) => ({ en: `A name, or a word you call someone by, is set off by commas: [[${w}]].`, he: `שם, או מילה שבה פונים למישהו, מופרדים בפסיקים: [[${w}]].` }),
  little: (w) => ({ en: `A little word such as [[${w}]] is set off by commas.`, he: `מילה קטנה כמו [[${w}]] מופרדת בפסיקים.` }),
  capital: (w) => ({ en: `A sentence starts with a capital letter: [[${w[0].toUpperCase() + w.slice(1)}]].`, he: `משפט מתחיל באות גדולה: [[${w[0].toUpperCase() + w.slice(1)}]].` }),
  name: (w) => ({ en: `A name starts with a capital letter: [[${w}]].`, he: `שם מתחיל באות גדולה: [[${w}]].` }),
  quote: (w) => ({ en: `Quoted speech starts with a capital letter: [[${w}]].`, he: `ציטוט של דברים שמישהו אמר מתחיל באות גדולה: [[${w}]].` }),
  polite: (w) => ({ en: `The polite [[Вы]] to one person, as in a letter, is written with a capital: [[${w}]].`, he: `פנייה מנומסת לאדם אחד ב-[[Вы]], כמו במכתב, נכתבת באות גדולה: [[${w}]].` }),
  quotes: (w) => ({ en: `Someone's exact words go in quotation marks: [[${w}]]`, he: `את המילים המדויקות של מישהו כותבים בתוך מירכאות: [[${w}]]` }),
  dash: (w) => ({ en: `A dash comes before the words that say who spoke: [[${w}]]`, he: `לפני המילים שאומרות מי דיבר בא מקף: [[${w}]]` }),
};
export function punctNote(issues) {
  const lines = issues.slice(0, 2).map((x) => LINES[x.kind](x.word));
  return { code: 'punct', kinds: issues.map((x) => x.kind), en: lines.map((l) => l.en).join(' '), he: lines.map((l) => l.he).join(' ') };
}

// For js/grade.js checkTyped: a right answer, checked for its commas and capitals. punct: { course, unit } (or
// what punctLevel returns). Returns the result unchanged, or — with something missing — 'spelling' with a
// note (before unit 16: it counts, rated below a clean answer) or 'wrong' with the reason (from unit 16 on).
// alike: the other answers of the same words as r.best ("Спасибо вам за все!" beside "Спасибо Вам за все!"): the
// answer is checked against each, and the one it misses least is the one meant (its best).
export function withPunct(r, input, punct, alike = []) {
  if (!r || r.result === 'wrong' || !punct) return r;
  const p = punct.course ? punctLevel(punct.course, punct.unit) : punct;
  if (!p || !p.level) return r;
  const names = punct.course ? courseNames(punct.course) : p.names || null;
  const opts = { little: !!p.little, questions: !!p.questions, names };
  let best = r.best, issues = missingMarks(input, r.best, opts);
  for (const t of issues.length ? alike : []) {
    const other = missingMarks(input, t, opts);
    if (other.length < issues.length) { best = t; issues = other; }
    if (!issues.length) break;
  }
  if (best !== r.best) r = { ...r, best };
  if (!issues.length) return r;
  const note = punctNote(issues);
  return p.level === 'strict' ? { ...r, result: 'wrong', why: note, punct: issues } : { ...r, result: r.result === 'ok' ? 'spelling' : r.result, note, punct: issues };
}
