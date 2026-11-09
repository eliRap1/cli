// Answer checking for typed and spoken responses.

const PUNCT = /[¿¡?!.,;:"«»„“”‚()[\]…—–\-/]/g;
const APOS = /['’‘`´]/g;

export function normalize(s, lang = '') {
  let out = String(s ?? '').replace(/́/g, '').normalize('NFC').toLowerCase();
  if (lang.startsWith('ru')) out = out.replace(/ё/g, 'е');
  return out.replace(APOS, '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();
}

// Looser form used to detect "right word, missing accent".
export function fold(s, lang = '') {
  if (lang.startsWith('de')) {
    return s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  if (lang.startsWith('ru')) return s;
  return s.replace(/ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'ñ');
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

// result: 'ok' | 'accent' (only diacritics differ) | 'typo' (one slip that isn't another real word) | 'wrong'
export function checkTyped(input, targets, { lang = '', strict = false, lexicon = null } = {}) {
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

  const fu = fold(u, lang);
  const folded = norm.findIndex((t) => fold(t, lang) === fu);
  if (folded >= 0) {
    if (lang.startsWith('de')) return out('ok', folded); // ae/oe/ue/ss are legitimate spellings
    return out(strict ? 'wrong' : 'accent', folded);
  }

  const uw = u.split(' ');
  for (let i = 0; i < norm.length; i++) {
    const tw = norm[i].split(' ');
    if (tw.length !== uw.length) continue;
    const diff = tw.map((w, k) => k).filter((k) => fold(tw[k], lang) !== fold(uw[k], lang));
    if (diff.length !== 1) continue;
    const a = uw[diff[0]], b = tw[diff[0]];
    // A slip only counts as a typo when it doesn't produce another word of the language
    // (hablo for habla is a grammar mistake, not a typo).
    if (b.length >= 4 && distance(a, b) <= 1 && !(lexicon && lexicon.has(a))) return out('typo', i);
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

// Speech recognisers drop accents, punctuation and sometimes a word; be forgiving and let the learner override.
export function checkSpoken(transcripts, targets, lang = '') {
  let score = 0;
  for (const said of transcripts) {
    for (const t of targets) {
      const a = fold(normalize(said, lang), lang), b = fold(normalize(t, lang), lang);
      if (a === b) return { ok: true, score: 1, heard: said };
      const d = diffWords(said, t, lang);
      const s = d.total ? d.matched / Math.max(d.total, d.input.length) : 0;
      const chars = 1 - distance(a, b) / Math.max(a.length, b.length, 1);
      score = Math.max(score, s, chars);
    }
  }
  return { ok: score >= 0.8, score, heard: transcripts[0] || '' };
}
