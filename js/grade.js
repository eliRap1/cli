// Answer checking for typed and spoken responses.

const PUNCT = /[¿¡?!.,;:"«»„“”‚()[\]…—–\-/]/g;
const APOS = /['’‘`´]/g;

export function normalize(s, lang = '') {
  let out = String(s ?? '');
  // Russian display forms carry stress marks; elsewhere a combining acute is a real accent (si + ́ = sí).
  if (lang.startsWith('ru')) out = out.replace(/\u0301/g, '');
  out = out.normalize('NFC').toLowerCase();
  if (lang.startsWith('ru')) out = out.replace(/ё/g, 'е');
  return out.replace(APOS, '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();
}

// Looser form used to detect "right word, missing accent".
export function fold(s, lang = '') {
  if (lang.startsWith('de')) {
    return s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  if (lang.startsWith('ru')) return s;
  return s.replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
}

// Optimal string alignment distance (Levenshtein + adjacent transposition).
export function distance(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

// Subject pronouns the verb already expresses. A target that contains one may be answered without it
// ("¿Y tú quién eres?" → "¿Y quién eres?"), as long as a real sentence remains.
const PRONOUNS = { es: ['yo', 'tú', 'nosotros', 'nosotras'], it: ['io', 'tu', 'noi'], pt: ['eu', 'nós'] };
function withoutPronouns(s, lang) {
  const set = PRONOUNS[lang.slice(0, 2)];
  if (!set) return s;
  const kept = s.split(' ').filter((w) => !set.includes(w));
  return kept.length >= 2 ? kept.join(' ') : s;
}

// Everything but the base letters: used to spot "right letters, wrong marks" (n for ñ, c for ç).
const bare = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const marksMatter = (lang) => lang.startsWith('de') || lang.startsWith('ru'); // schon ≠ schön, и ≠ й

function commonSuffix(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

// result: 'ok' | 'accent' (only diacritics differ) | 'typo' (one slip that cannot be a grammar choice) | 'wrong'
export function checkTyped(input, targets, { lang = '', strict = false, lexicon = null, typos = true } = {}) {
  const u = normalize(input, lang);
  const list = targets.filter(Boolean);
  const norm = list.map((t) => normalize(t, lang));
  let best = 0, bestDist = Infinity;
  norm.forEach((t, i) => {
    const d = distance(u, t);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  const out = (result, i = best) => ({ result, best: list[i], input: u });
  if (!u) return out('wrong');

  const exact = norm.indexOf(u);
  if (exact >= 0) return out('ok', exact);

  const optional = norm.findIndex((t) => withoutPronouns(t, lang) === u);
  if (optional >= 0) return out('ok', optional);

  const fu = fold(u, lang);
  const folded = norm.findIndex((t) => fold(t, lang) === fu || fold(withoutPronouns(t, lang), lang) === fu);
  if (folded >= 0) {
    if (lang.startsWith('de')) return out('ok', folded); // ae/oe/ue/ss are legitimate spellings
    return out(strict ? 'wrong' : 'accent', folded);
  }

  const same = strict ? (a, b) => a === b : (a, b) => fold(a, lang) === fold(b, lang);
  const uw = u.split(' ');
  for (let i = 0; i < norm.length; i++) {
    const tw = norm[i].split(' ');
    if (tw.length !== uw.length) continue;
    const diff = tw.map((w, k) => k).filter((k) => !same(tw[k], uw[k]));
    if (diff.length !== 1) continue;
    const a = uw[diff[0]], b = tw[diff[0]];
    // n for ñ and the like: the right word with a mark missing, not a typo.
    if (!marksMatter(lang) && bare(a) === bare(b)) return out(strict ? 'wrong' : 'accent', i);
    if (!typos) continue;
    // A slip counts as a typo only when it cannot be a grammar decision: a long enough word, one
    // keystroke off, not another word of the language, and not in the ending — the last two letters
    // are where person, gender and number live (habla/hablo, nueva/nuevo, quiere/quiero).
    if (b.length >= 5 && distance(a, b) <= 1 && commonSuffix(a, b) >= 2 && !(lexicon && lexicon.has(a))) return out('typo', i);
  }
  return out('wrong');
}

// Word-level diff (longest common subsequence) for showing what was missed.
export function diffWords(input, target, lang = '') {
  const shown = String(target).split(/\s+/).filter(Boolean);
  const tw = shown.map((w) => fold(normalize(w, lang), lang));
  const typed = String(input).trim().split(/\s+/).filter(Boolean);
  const uw = typed.map((w) => fold(normalize(w, lang), lang));
  const m = tw.length, n = uw.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      L[i][j] = tw[i] && tw[i] === uw[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const tOk = new Array(m).fill(false), uOk = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (tw[i] && tw[i] === uw[j]) { tOk[i] = uOk[j] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return {
    target: shown.map((w, k) => ({ w, ok: tOk[k] || !tw[k] })),
    input: typed.map((w, k) => ({ w, ok: uOk[k] })),
    matched: L[0][0],
    total: tw.filter(Boolean).length,
  };
}

// Speech recognisers return real words without reliable accents or punctuation, so a spoken answer
// passes when every word matches once accents are ignored — and not otherwise: "mi padre" is not
// "mi madre". The learner can still overrule a recogniser that misheard.
export function checkSpoken(transcripts, targets, lang = '', lexicon = null) {
  for (const said of transcripts) {
    const r = checkTyped(said, targets, { lang, lexicon, typos: false });
    if (r.result === 'ok' || r.result === 'accent') return { ok: true, heard: said };
  }
  return { ok: false, heard: transcripts[0] || '' };
}
