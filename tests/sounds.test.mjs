// Hearing the sounds and recording yourself (W1-S, ROADMAP B5, B6): the pair data of every course, the
// per-contrast record and its sanitizer, the schedule (twice a week while learnt, monthly after), the daily
// slot, a round's trials, and record.js's feature detection.   node --test tests/sounds.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

import * as S from '../js/sounds.js';
import * as R from '../js/record.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { Session } from '../js/engine.js';
import { sanitize } from '../js/store.js';
import { STRINGS } from '../js/i18n.js';
import { DAY, dayKey, dayStart } from '../js/srs.js';
import { slots, sanitizer } from '../js/registry.js';

S.registerSounds();
const NOW = new Date('2026-03-10T09:00:00').getTime();
const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const key = (daysAgo) => dayKey(NOW - daysAgo * DAY);
const LANGS = ['es', 'fr', 'de', 'it', 'pt'];
const HEB = /[֐-׿]/;

// ── The data ─────────────────────────────────────────────────────────────────
// Words of the pairs that are neither taught nor in data/forms/<id>.js: each checked by hand in a dictionary
// (meaning given, so a reviewer can check again). Every other word is in the course's lexicon.
const CHECKED = {
  es: 'parra:grapevine pera:pear foro:forum forro:lining coral corral:pen carreta:cart perito:expert perrito:puppy '
    + 'enterrado:buried encerado:waxed encerrado:locked-in jara:rockrose jarra:jug papa:potato publico:I-publish '
    + 'numero:I-number término:term sábana:sheet sabana:savanna ánimo:spirit animo:I-encourage sima:chasm '
    + 'serrar:to-saw maza:mace abrazar:to-hug abrasar:to-scorch roza:brushes losa:slab loza:crockery',
  fr: 'roue:wheel pur:pure nu:naked sourd:deaf mule banc:bench thon:tuna plan rang:row don:gift ai:have fée:fairy '
    + 'blé:wheat dé:die épée:sword irai:will-go irais:would-go aimerai:will-like aimerais:would-like sac:bag sacs '
    + 'soirs:evenings mois:month voit:sees pommes:apples',
  de: 'drucken:to-print drücken:to-press tour spulen:to-spool spülen:to-rinse stuck:stucco ofen:oven öfen:ovens '
    + 'bogen:arch lose:loose hohle:hollow höhle:cave kloster:monastery klöster:monasteries miete:rent hölle:hell '
    + 'kahn:barge wall:rampart saat:seed ratte:rat kirsche:cherry misch:mix! fichte:spruce fischte:fished '
    + 'löcher:holes löscher:extinguisher wicht:wretch wischt:wipes tauchen:to-dive tauschen:to-swap '
    + 'rauschen:to-rustle laschen:tabs',
  it: 'carro:cart fato:fate camino:fireplace eco:echo tuta:overalls copia:copy fata:fairy panne:breakdown '
    + 'mance:tips manche:sleeves panche:benches marce:gears marche:brands ricci:curls spicci:small-change '
    + 'spicchi:segments cina:china china:slope ghiro:dormouse agi:comforts maghi:wizards magi:magi '
    + 'giaccio:I-lie ghiaccio:ice papa:pope parlò:spoke cantò:sang mangiò:ate tornò:returned comprò:bought '
    + 'lavorò:worked guardò:looked capitò:happened faro:lighthouse pero:pear-tree bachi:silkworms',
  pt: 'pau:stick tato:touch manta:blanket cita:cites cinta:belt bomba:bomb boba:silly lombo:loin lobo:wolf '
    + 'tumba:tomb tuba catar:to-pick vó:grandma pê:letter-p sé:see fôrma:baking-tin baia:stall trai:betrays '
    + 'traí:betrayed atrai:attracts atraí:attracted distribui:distributes distribuí:distributed '
    + 'secretaria:office careta:mask carreta:cart coro:choir fera:beast ferra:shoes-a-horse murro:punch carinho:affection '
    + 'foro:forum forro:lining vara:stick varra:sweeps encerado:waxed encerrado:locked-in tora:log torra:toasts',
};
const checked = (id) => new Set(CHECKED[id].split(/\s+/).map((w) => w.split(':')[0].toLowerCase()));
const tokens = (s) => s.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
// Letters apart, ignoring case and spaces: a minimal pair is a small edit, never two unrelated words.
function distance(a, b) {
  a = a.toLowerCase().replace(/\s+/g, ''); b = b.toLowerCase().replace(/\s+/g, '');
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

test('data: every spoken course has its contrasts, well formed; the literacy course has none', () => {
  for (const id of LANGS) {
    const course = COURSES[id];
    const list = course.sounds;
    assert.ok(list.length >= 3 && list.length <= 5, `${id}: 3–5 contrasts (${list.length})`);
    assert.equal(S.contrasts(course).length, list.length, `${id}: every contrast is usable`);
    const ids = new Set();
    for (const c of list) {
      const at = `${id} ${c.id}`;
      assert.match(c.id, /^[a-z0-9-]+$/, `${at}: id`);
      assert.ok(!ids.has(c.id), `${at}: unique id`); ids.add(c.id);
      for (const f of ['label', 'tip']) assert.ok(c[f]?.en?.trim() && HEB.test(c[f]?.he || ''), `${at}: ${f} in English and Hebrew`);
      assert.ok(c.pairs.length >= 10 && c.pairs.length <= 20, `${at}: 10–20 pairs (${c.pairs.length})`);
      assert.ok(course.unitById[c.until], `${at}: until is a unit of the course`);
      assert.ok(c.region === undefined || /^[A-Z]{2}$/.test(c.region), `${at}: region is a country code`);
      const seen = new Set();
      for (const p of c.pairs) {
        assert.ok(Array.isArray(p) && p.length === 2 && p.every((w) => typeof w === 'string' && w.trim() === w && w), `${at}: a pair is two words`);
        assert.notEqual(p[0], p[1], `${at}: ${p} are two different words`);
        assert.notEqual(p[0].toLowerCase(), p[1].toLowerCase(), `${at}: ${p} differ in more than capitals`);
        const k = [...p].sort().join('|');
        assert.ok(!seen.has(k), `${at}: ${p} only once`); seen.add(k);
        assert.ok(distance(p[0], p[1]) <= 4, `${at}: ${p} differ in one sound, not in everything`);
      }
    }
  }
  // `until` by the teaching order (a course's `order` may teach de12 before de10): every contrast is trained
  // over the first units — about the first ten (ROADMAP §2: units 1–10), a few more for a later one.
  for (const id of LANGS) {
    for (const c of COURSES[id].sounds) {
      const at = COURSES[id].unitById[c.until].index;
      assert.ok(at >= 8 && at <= 12, `${id} ${c.id}: until ${c.until} is taught ${at + 1}th — within the first units`);
    }
  }
  const de = Object.fromEntries(COURSES.de.sounds.map((c) => [c.id, COURSES.de.unitById[c.until].index]));
  assert.ok(de['long-short'] >= de['u-ue'] && de['ch-sch'] >= de['o-oe'], 'German: long/short and ch/sch run at least as long as u/ü and o/ö');
  // Portuguese is played in every Portuguese voice, Lisbon's too: no pair may rest on Brazil's final l = u.
  for (const c of COURSES.pt.sounds) for (const p of c.pairs) assert.ok(!p.some((w) => /l$/i.test(w)), `pt ${c.id}: ${p} ends in l`);
  assert.ok(!COURSES.pt.sounds.find((c) => c.id === 'r-rr').pairs.some((p) => p.includes('morra')), 'pt: mora/morra differ in the vowel too');
  assert.deepEqual(COURSES.ru.sounds, [], 'Russian: no contrasts (heritage listeners)');
  assert.deepEqual(S.contrasts(COURSES.ru), []);
  assert.deepEqual(S.contrasts({ ...COURSES.es, script: true }), [], 'never in a literacy course');
});

test('data: both words of every pair are real words — taught, in the forms list, or checked by hand', () => {
  for (const id of LANGS) {
    const course = COURSES[id];
    const ok = checked(id);
    const unknown = [];
    const used = new Set();
    for (const c of course.sounds) for (const p of c.pairs) for (const w of p) for (const tk of tokens(w)) {
      used.add(tk);
      if (!course.lexicon.has(tk) && !ok.has(tk)) unknown.push(`${c.id}: ${tk}`);
    }
    assert.deepEqual(unknown, [], `${id}: words neither known to the course nor checked by hand`);
    // (and the hand-checked list holds no word that the pairs do not use: it stays a true record)
    const stale = [...ok].filter((w) => !used.has(w));
    assert.deepEqual(stale, [], `${id}: hand-checked words no pair uses`);
  }
});

// ── The record and its sanitizer ─────────────────────────────────────────────
test('mastery: 90% or more on two separate days (10 trials or more each); a day under 80% takes it back', () => {
  const d = (k, n, ok) => ({ d: k, n, ok });
  assert.equal(S.masteredOf([]), null);
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19)]), null, 'one day is not enough');
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19), d('2026-03-04', 20, 18)]), '2026-03-04', 'two days at 90%+');
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19), d('2026-03-04', 9, 9)]), null, 'a day of 9 trials does not count');
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19), d('2026-03-03', 20, 17), d('2026-03-05', 20, 18)]), '2026-03-05', '85% neither counts nor resets');
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19), d('2026-03-03', 20, 15), d('2026-03-05', 20, 18)]), null, 'a day under 80% starts over');
  assert.equal(S.masteredOf([d('2026-03-01', 20, 19), d('2026-03-04', 20, 20), d('2026-04-04', 20, 14)]), null, 'a lapse after mastery takes it back');
  assert.equal(S.masteredOf([d('2026-06-01', 20, 17)], '2026-01-01'), '2026-01-01', 'mastery older than every kept day stands');
  assert.equal(S.masteredOf([d('2026-06-01', 20, 12)], '2026-01-01'), null, '…until a lapse');
  assert.equal(S.masteredOf([d('2026-01-01', 20, 12)], '2026-03-01'), null, 'a stored mastery the kept days contradict is not trusted');
});

test('sanitizer: days merged, sorted, consistent; bad entries dropped; mastery read from the days', () => {
  assert.equal(S.cleanSounds(null), undefined);
  assert.equal(S.cleanSounds([1, 2]), undefined);
  const raw = {
    'r-rr': { days: [{ d: '2026-03-04', n: 20, ok: 19 }, { d: '2026-03-01', n: 12, ok: 11 }, { d: '2026-03-01', n: 8, ok: 8 }, { d: 'yesterday', n: 5, ok: 5 }, { d: '2026-03-05', n: -3, ok: 2 }, { d: '2026-03-06', n: 10.7, ok: 99 }, 'x'], mastered: 'soon' },
    stress: { days: 'none', mastered: '2026-01-01' },
    'bad id!': { days: [] },
    nasal: 7,
  };
  const out = S.cleanSounds(raw);
  assert.deepEqual(Object.keys(out).sort(), ['r-rr', 'stress']);
  assert.deepEqual(out['r-rr'].days, [{ d: '2026-03-01', n: 20, ok: 19 }, { d: '2026-03-04', n: 20, ok: 19 }, { d: '2026-03-06', n: 10, ok: 10 }]);
  assert.equal(out['r-rr'].mastered, '2026-03-04', 'mastery comes from the days, not from what was stored');
  assert.deepEqual(out.stress, { days: [], mastered: '2026-01-01' }, 'a mastery with no days left to contradict it stays');
  // Long histories keep the last 60 days; the mastery from before them stands.
  const long = { x: { days: Array.from({ length: 70 }, (_, i) => ({ d: dayKey(NOW - (70 - i) * DAY), n: 20, ok: 17 })), mastered: dayKey(NOW - 200 * DAY) } };
  const kept = S.cleanSounds(long).x;
  assert.equal(kept.days.length, 60);
  assert.equal(kept.mastered, dayKey(NOW - 200 * DAY));
  // Registered, so the store repairs it on load and on backup import.
  assert.equal(sanitizer('sounds'), S.cleanSounds);
  const st = sanitize({ ui: 'en', onboarded: true, course: 'es', courses: { es: { cards: {}, ext: { sounds: raw } } } });
  assert.deepEqual(st.courses.es.ext.sounds, out);
  const st2 = sanitize({ ui: 'en', courses: { es: { cards: {}, ext: { sounds: 'junk' } } } });
  assert.equal(st2.courses.es.ext.sounds, undefined, 'junk is dropped');
  // Days that are not real dates, or lie ahead of the clock (a backup from a phone set wrong), are dropped:
  // sorted last, they would read as the latest round and hold the contrast back for months.
  const odd = S.cleanSounds({
    'r-rr': { days: [{ d: '2026-13-45', n: 20, ok: 20 }, { d: '2026-02-30', n: 20, ok: 20 }, { d: '2026-03-01', n: 20, ok: 15 }, { d: '2027-06-01', n: 20, ok: 20 }, { d: key(-1), n: 10, ok: 9 }] },
    stress: { days: [], mastered: '2099-01-01' },
    nasal: { days: [], mastered: '2026-02-31' },
  }, { now: NOW });
  assert.deepEqual(odd['r-rr'].days, [{ d: '2026-03-01', n: 20, ok: 15 }, { d: key(-1), n: 10, ok: 9 }], 'impossible and future days dropped (tomorrow allowed: a phone across the date line)');
  assert.deepEqual(odd.stress, { days: [] }, 'a mastery dated in the future is not trusted');
  assert.deepEqual(odd.nasal, { days: [] }, 'nor one on a day that does not exist');
  assert.equal(S.realDay('2028-02-29', Date.UTC(2030, 0, 1)), true, 'a leap day is real');
  assert.equal(S.realDay('2027-02-29', Date.UTC(2030, 0, 1)), false);
  assert.equal(S.realDay('0026-01-01', NOW), false);
  assert.equal(S.realDay(20260101, NOW), false);
  // The store passes { scope, courseId } as the second argument: the clock is then today's.
  assert.deepEqual(S.cleanSounds({ x: { days: [{ d: '2999-01-01', n: 20, ok: 20 }] } }, { scope: 'course', courseId: 'es' }), { x: { days: [] } });
  // And a last day after today (the clock moved back since) counts as today, never as months away.
  const ahead = learner(5, { sounds: { 'r-rr': { days: [{ d: key(-1), n: 20, ok: 14 }] } } });
  assert.equal(S.dueOf(es, ahead, rr, NOW).inDays, S.OFTEN_DAYS);
});

// ── The schedule ─────────────────────────────────────────────────────────────
// A Spanish learner who began `units` units (an item of each met), started 20 days ago.
function learner(units = 5, ext = {}) {
  const es = COURSES.es;
  const cs = { started: NOW - 20 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext };
  for (const u of es.units.slice(0, units)) {
    cs.units[u.id] = NOW - 15 * DAY;
    for (const it of u.items) {
      cs.intro[it.id] = NOW - 15 * DAY;
      for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: NOW + 20 * DAY, last: NOW - 10 * DAY, reps: 4, lapses: 0 };
    }
  }
  return cs;
}
const es = COURSES.es;
const rr = es.sounds.find((c) => c.id === 'r-rr');
const zs = es.sounds.find((c) => c.id === 'z-s');
const VOICES = [{ name: 'Lucia', lang: 'es-ES' }, { name: 'Jorge', lang: 'es-ES' }, { name: 'Paulina', lang: 'es-MX' }, { name: 'Anna', lang: 'de-DE' }];

test('schedule: closed before the first unit, about twice a week while in the first units, monthly after or once mastered', () => {
  const until = es.unitById[rr.until].index;
  assert.equal(S.phaseOf(es, learner(0), rr), 'closed');
  assert.equal(S.unitsBegun(es, learner(5)), 5);
  assert.equal(S.phaseOf(es, learner(5), rr), 'often');
  assert.equal(S.phaseOf(es, learner(until + 1), rr), 'often', 'the until unit itself still counts');
  assert.equal(S.phaseOf(es, learner(until + 2), rr), 'monthly', 'past it: monthly');
  const done = learner(5, { sounds: { 'r-rr': { days: [{ d: key(9), n: 20, ok: 19 }, { d: key(6), n: 20, ok: 20 }], mastered: key(6) } } });
  assert.equal(S.phaseOf(es, done, rr), 'monthly', 'mastered: monthly');

  const at = (daysAgo, extra = {}) => learner(5, { sounds: { 'r-rr': { days: [{ d: key(daysAgo), n: 20, ok: 14 }], ...extra } } });
  assert.deepEqual(S.dueOf(es, learner(5), rr, NOW, { voices: VOICES }), { phase: 'often', due: true, inDays: 0, last: null }, 'never practised: due');
  assert.equal(S.dueOf(es, at(0), rr, NOW).due, false);
  assert.equal(S.dueOf(es, at(2), rr, NOW).inDays, 1);
  assert.equal(S.dueOf(es, at(3), rr, NOW).due, true, 'every three days: about twice a week');
  const monthly = (daysAgo) => learner(5, { sounds: { 'r-rr': { days: [{ d: key(daysAgo + 3), n: 20, ok: 19 }, { d: key(daysAgo), n: 20, ok: 19 }], mastered: key(daysAgo) } } });
  assert.equal(S.dueOf(es, monthly(29), rr, NOW).due, false);
  assert.equal(S.dueOf(es, monthly(29), rr, NOW).inDays, 1);
  assert.equal(S.dueOf(es, monthly(30), rr, NOW).due, true, 'a month after');
  assert.equal(S.dueOf(es, learner(0), rr, NOW).due, false, 'closed is never due');
});

test('schedule: two contrasts learnt at a time; the next one comes in when one is heard right, or after a turn', () => {
  const ids = (cs, voices = VOICES) => [...S.openIds(es, cs, voices)];
  const days = (n, ok = 15, from = 30) => Array.from({ length: n }, (_, i) => ({ d: key(from - 3 * i), n: 20, ok }));
  assert.deepEqual(ids(learner(5)), ['r-rr', 'stress'], 'the first two, in the data\'s order');
  assert.deepEqual(ids(learner(0)), [], 'nothing before the first unit');
  // the others wait their turn: not due, and said so
  assert.deepEqual(S.dueOf(es, learner(5), zs, NOW, { voices: VOICES }), { phase: 'waiting', due: false, inDays: Infinity, last: null });
  // one heard right leaves (monthly), and the next comes in
  const one = learner(5, { sounds: { 'r-rr': { days: [{ d: key(9), n: 20, ok: 19 }, { d: key(6), n: 20, ok: 20 }], mastered: key(6) } } });
  assert.deepEqual(ids(one), ['stress', 'z-s']);
  assert.equal(S.dueOf(es, one, rr, NOW, { voices: VOICES }).phase, 'monthly');
  // one that takes long gives way after a turn (TURN_DAYS days) and comes back once the others had theirs
  const slow = learner(5, { sounds: { 'r-rr': { days: days(S.TURN_DAYS) }, stress: { days: days(2) } } });
  assert.deepEqual(ids(slow), ['stress', 'z-s']);
  const round2 = learner(5, { sounds: Object.fromEntries(es.sounds.map((c) => [c.id, { days: days(S.TURN_DAYS) }])) });
  assert.deepEqual(ids(round2), ['r-rr', 'stress'], 'every one had a turn: the first two again');
  // a regional one is open only where a voice of its region can play it (else it would block a place)
  const mx = [{ name: 'Paulina', lang: 'es-MX' }];
  assert.deepEqual(ids(one, mx), ['stress', 'question'], 'z or s needs a voice from Spain');
  assert.deepEqual(ids(one, null), ['stress', 'question'], 'voices not known yet: only what any voice can play');
  assert.deepEqual(ids(one, []), [], 'no voice at all: nothing');
});

test('schedule: the contrast waited for longest first; a regional one only with a voice of its region', () => {
  const cs = learner(5, { sounds: { 'r-rr': { days: [{ d: key(4), n: 20, ok: 15 }] }, stress: { days: [{ d: key(6), n: 20, ok: 15 }] } } });
  assert.deepEqual(S.dueContrasts(es, cs, NOW, { voices: VOICES }).map((c) => c.id), ['stress', 'r-rr'], 'the open two, the oldest first');
  // with the first two heard right, the monthly checks and the next two: never practised first, then the oldest
  const m = (d) => ({ days: [{ d: key(d + 3), n: 20, ok: 19 }, { d: key(d), n: 20, ok: 19 }], mastered: key(d) });
  const later = learner(5, { sounds: { 'r-rr': m(40), stress: m(35) } });
  assert.deepEqual(S.dueContrasts(es, later, NOW, { voices: VOICES }).map((c) => c.id), ['z-s', 'question', 'r-rr', 'stress']);
  const mx = [{ name: 'Paulina', lang: 'es-MX' }];
  assert.deepEqual(S.dueContrasts(es, later, NOW, { voices: mx }).map((c) => c.id), ['question', 'r-rr', 'stress'], 'z or s needs a voice from Spain');
  assert.deepEqual(S.dueContrasts(es, later, NOW).map((c) => c.id), ['question', 'r-rr', 'stress'], 'voices not known yet: only what any voice can play');
  assert.deepEqual(S.dueContrasts(es, later, NOW, { voices: [] }), [], 'no voice at all: nothing');
  assert.deepEqual(S.voicesForContrast(VOICES, 'es-ES', zs).map((v) => v.name), ['Lucia', 'Jorge']);
  assert.deepEqual(S.voicesForContrast(VOICES, 'es-ES', rr).map((v) => v.name).sort(), ['Jorge', 'Lucia', 'Paulina'], 'other contrasts: every Spanish voice');
  assert.equal(S.voicesForContrast(null, 'es-ES', rr), null);
});

test('slot: a round in a daily session — not in other modes, the catch-up, with sound off, on day one, or twice a day', () => {
  const ctx = (over = {}) => ({ course: es, cs: learner(5), now: NOW, mode: 'daily', catchUp: false, tog: { audio: true, mic: true }, budgetMs: 0.2 * 600000, steps: new Array(10).fill({ kind: 'ex' }), voices: VOICES, ...over });
  const step = S.provideSounds(ctx());
  assert.deepEqual(step, { kind: 'pairs', id: 'r-rr', n: 20, ms: 90000, maxMs: 180000, at: 5 });
  assert.equal(S.provideSounds(ctx({ budgetMs: 0.2 * 300000 })).n, 13, 'a 5-minute session: a shorter round');
  assert.equal(S.provideSounds(ctx({ budgetMs: 40000 })), null, 'too short to say anything');
  assert.equal(S.provideSounds(ctx({ mode: 'listen' })), null);
  assert.equal(S.provideSounds(ctx({ catchUp: true })), null);
  assert.equal(S.provideSounds(ctx({ tog: { audio: false } })), null);
  assert.equal(S.provideSounds(ctx({ voices: [] })), null);
  assert.equal(S.provideSounds(ctx({ course: COURSES.ru, cs: learner(0) })), null, 'not in the literacy course');
  assert.equal(S.provideSounds(ctx({ cs: { ...learner(5), started: NOW - 3600000 } })), null, 'not on the first day');
  assert.equal(S.provideSounds(ctx({ cs: learner(0) })), null, 'nothing learnt yet');
  const today = learner(5, { sounds: { stress: { days: [{ d: dayKey(NOW), n: 20, ok: 20 }] } } });
  assert.equal(S.provideSounds(ctx({ cs: today })), null, 'one round a day');
  const yesterday = learner(5, { sounds: { stress: { days: [{ d: key(1), n: 20, ok: 15 }] } } });
  assert.equal(S.provideSounds(ctx({ cs: yesterday })), null, 'and not two days running: every other day at most');
  const before = learner(5, { sounds: { stress: { days: [{ d: key(2), n: 20, ok: 15 }] } } });
  assert.equal(S.provideSounds(ctx({ cs: before })).id, 'r-rr', 'the day after next: the other open one');
  const allDone = learner(5, { sounds: Object.fromEntries(es.sounds.map((c) => [c.id, { days: [{ d: key(2), n: 20, ok: 20 }] }])) });
  assert.equal(S.provideSounds(ctx({ cs: allDone })), null, 'nothing due');
  // registered once, within its share of the session
  const slot = slots().find((s) => s.name === 'sounds');
  assert.ok(slot && slot.maxShare === S.SHARE && slot.modes.join() === 'daily' && !slot.catchUp);
});

test('slot: the engine plans the round in the middle of a daily session, within its share', () => {
  const plan = (cs, opts = {}) => new Session({ course: es, cs, minutes: 10, now: NOW, rng: rngFrom(3), newToday: 99, ...opts });
  const cs = learner(5);
  // (some reviews due, so the plan has a middle)
  Object.values(cs.cards).slice(0, 24).forEach((c) => { c.due = NOW - DAY; });
  const s = plan(cs);
  const k = s.queue.findIndex((st) => st.kind === 'pairs');
  assert.ok(k > 0, 'a pairs step is planned: ' + s.queue.map((st) => st.kind).join(','));
  assert.equal(s.queue[k].id, 'r-rr');
  assert.equal(s.queue[k].slot, 'sounds');
  assert.ok(s.queue[k].ms <= 0.2 * 600000);
  assert.ok(k >= Math.floor(s.queue.length / 4) && k <= Math.ceil((3 * s.queue.length) / 4), `in the middle (${k} of ${s.queue.length})`);
  assert.ok(!plan(learner(5), { mode: 'listen' }).queue.some((st) => st.kind === 'pairs'), 'not in a single-skill drill');
  assert.ok(!plan(learner(5), { minutes: 3, catchUp: true }).queue.some((st) => st.kind === 'pairs'), 'not in the catch-up');
  assert.ok(!plan(learner(5), { tog: { audio: false, mic: true } }).queue.some((st) => st.kind === 'pairs'), 'not with sound off');
});

test('slot: a learner meets about three rounds a week, whatever the accuracy — not one every day', () => {
  // One unit every three days, eight weeks, a 10-minute session a day; right 85% of the time (between the
  // lapse and the mastery thresholds: never mastered) or 95% (mastered in two rounds).
  for (const id of LANGS) {
    for (const acc of [0.85, 0.95]) {
      const course = COURSES[id];
      const start = new Date('2026-03-01T09:00:00').getTime();
      const cs = { started: start, intro: {}, ext: {} };
      const weeks = [0];
      const per = {};
      const voices = [{ name: 'A', lang: course.lang }, { name: 'B', lang: course.lang }];
      for (let d = 0; d < 56; d++) {
        const now = start + d * DAY;
        cs.intro[course.units[Math.min(course.units.length - 1, Math.floor(d / 3))].items[0].id] = now;
        const step = S.provideSounds({ course, cs, now, budgetMs: 120000, voices });
        if (step) { weeks[weeks.length - 1]++; per[step.id] = (per[step.id] || 0) + 1; S.finishPairs(cs, step.id, { n: step.n, ok: Math.round(step.n * acc) }, now); }
        if (d % 7 === 6) weeks.push(0);
      }
      assert.ok(Math.max(...weeks) <= 4, `${id} at ${acc}: at most 4 rounds a week (${weeks})`);
      const trained = course.sounds.filter((c) => !c.region).map((c) => c.id);
      assert.ok(trained.every((c) => per[c] >= 2), `${id} at ${acc}: every contrast gets its rounds (${JSON.stringify(per)})`);
    }
  }
});

// ── A round ──────────────────────────────────────────────────────────────────
test('round: every pair once before any comes again, never twice running; which word and side by chance', () => {
  const rng = rngFrom(11);
  const trials = S.makeTrials(rr, 20, rng);
  assert.equal(trials.length, 20);
  const firstPass = trials.slice(0, rr.pairs.length).map((x) => x.a);
  assert.equal(new Set(firstPass).size, rr.pairs.length, 'all pairs in the first pass');
  for (let i = 1; i < trials.length; i++) assert.notEqual(trials[i].a, trials[i - 1].a, 'never the same pair twice running');
  for (const tr of trials) {
    assert.ok(rr.pairs.some(([a, b]) => a === tr.a && b === tr.b));
    assert.ok(tr.target === 0 || tr.target === 1);
    assert.equal(S.heardWord(tr), tr.target ? tr.b : tr.a);
    assert.equal(S.otherWord(tr), tr.target ? tr.a : tr.b);
  }
  const targets = trials.map((x) => x.target);
  assert.ok(targets.includes(0) && targets.includes(1), 'both words of pairs are heard');
  assert.deepEqual(S.makeTrials(rr, 20, rngFrom(11)), trials, 'the same with the same chance');
  assert.equal(S.makeTrials(rr, 13, rngFrom(2)).length, 13);
  // rates within ±10% of the learner's; a voice other than the last where there is another
  const draw = rngFrom(5);
  const rates = Array.from({ length: 200 }, () => S.trialRate(1, draw));
  assert.ok(rates.every((r) => r >= 0.9 && r <= 1.1) && Math.min(...rates) < 0.93 && Math.max(...rates) > 1.07, 'spread over ±10%');
  assert.ok(Array.from({ length: 50 }, () => S.trialRate(0.8, draw)).every((r) => r >= 0.72 && r <= 0.88), 'around the learner\'s own rate');
  const two = [{ name: 'A' }, { name: 'B' }];
  for (let i = 0; i < 20; i++) assert.equal(S.pickVoice(two, rngFrom(i + 1), 'A').name, 'B');
  assert.equal(S.pickVoice([{ name: 'A' }], Math.random, 'A').name, 'A', 'one voice: that one');
  assert.equal(S.pickVoice([], Math.random), null);
});

test('round: the trials join today\'s entry; mastery on the second good day; points; stats', () => {
  const cs = learner(5);
  const r1 = S.finishPairs(cs, 'r-rr', { n: 20, ok: 19 }, NOW - 4 * DAY);
  assert.equal(r1.mastered, false);
  assert.equal(r1.xp, 4);
  const half = S.finishPairs(cs, 'r-rr', { n: 6, ok: 6 }, NOW - 3600000);
  assert.equal(half.mastered, false);
  const r2 = S.finishPairs(cs, 'r-rr', { n: 14, ok: 12 }, NOW);
  assert.deepEqual(cs.ext.sounds['r-rr'].days, [{ d: key(4), n: 20, ok: 19 }, { d: key(0), n: 20, ok: 18 }], 'one entry per day');
  assert.equal(r2.mastered, true, 'two separate days at 90%');
  assert.equal(cs.ext.sounds['r-rr'].mastered, key(0));
  assert.equal(S.phaseOf(es, cs, rr), 'monthly');
  const lapse = S.finishPairs(cs, 'r-rr', { n: 20, ok: 12 }, NOW + 31 * DAY);
  assert.equal(lapse.lost, true, 'a month later at 60%: back to practice');
  assert.equal(S.phaseOf(es, cs, rr), 'often');
  assert.deepEqual(S.finishPairs(cs, 'stress', { n: 0, ok: 0 }, NOW).xp, 0, 'nothing answered: nothing stored');
  assert.equal(cs.ext.sounds.stress, undefined);
  assert.equal(S.finishPairs(cs, 'stress', { n: 5, ok: 9 }, NOW).rec.days[0].ok, 5, 'never more right than asked');
  const st = S.statsOf(cs, 'r-rr', NOW + 31 * DAY);
  assert.deepEqual([st.n, st.ok, st.last.ok, st.ago, st.month.n, st.mastered], [60, 49, 12, 0, 20, null]);
  assert.equal(S.pct(19, 20), 95);
  assert.equal(S.pct(199, 200), 99, 'never rounded up to 100%');
  assert.equal(S.practisedToday(es, cs, NOW + 31 * DAY), true);
  assert.equal(S.practisedToday(es, cs, NOW + 32 * DAY), false);
});

// ── record.js ────────────────────────────────────────────────────────────────
test('record: feature detection — null without MediaRecorder or getUserMedia; never a fake button', () => {
  assert.equal(R.canRecord(), false, 'Node has no MediaRecorder');
  assert.equal(R.recordButton({ text: 'hola', lang: 'es-ES', rate: 1 }), null);
  assert.equal(R.shadowLines([{ t: 'Hola.' }], 'es-ES'), null);
  const MR = function () {};
  assert.equal(R.canRecord({ MediaRecorder: MR, navigator: { mediaDevices: { getUserMedia() {} } } }), true);
  assert.equal(R.canRecord({ MediaRecorder: MR, navigator: {} }), false, 'no getUserMedia: no recording');
  assert.equal(R.canRecord({ navigator: { mediaDevices: { getUserMedia() {} } } }), false, 'no MediaRecorder: no recording');
  assert.equal(R.canRecord(null), false);
  // the container the browser can record
  const only = (ok) => ({ isTypeSupported: (m) => ok.includes(m) });
  assert.equal(R.pickMime(only(['audio/webm', 'audio/mp4'])), 'audio/webm');
  assert.equal(R.pickMime(only(['audio/mp4'])), 'audio/mp4', 'Safari');
  assert.equal(R.pickMime(function () {}), '', 'cannot ask: the browser chooses');
  assert.equal(R.pickMime(null), '');
  // what the microphone said, as a line to show
  assert.equal(R.micError({ name: 'NotAllowedError' }), 'recNoMic');
  assert.equal(R.micError({ name: 'NotFoundError' }), 'recNoDevice');
  assert.equal(R.micError({ name: 'NotReadableError' }), 'recBusy', 'the recogniser still has it (some Android builds)');
  assert.equal(R.micError(new Error('x')), 'recFailed');
});

test('record: shadowing timings (0.9×, the turn 1.2× the line plus 1 s) and a tip for every spoken course', () => {
  assert.equal(R.SHADOW_RATE, 0.9);
  assert.equal(R.shadowTurnMs(1000), 2200);
  assert.equal(R.shadowTurnMs(2500), 4000);
  const plan = R.shadowPlan([{ t: 'Hola, buenos días.' }, { t: '' }, { t: '¿Qué tal?' }], 'es', 1);
  assert.equal(plan.lines.length, 2, 'empty lines are skipped');
  assert.ok(plan.lines.every((l) => l.turn === R.shadowTurnMs(l.speak)));
  assert.ok(plan.lines[0].speak > R.speechMs('Hola, buenos días.', 'es', 1), 'at 0.9× a line takes longer');
  assert.equal(plan.minutes, 1);
  const story = COURSES.es.units[3].story.lines;
  const m = R.shadowPlan(story, 'es', 1).minutes;
  assert.ok(m >= 1 && m <= 4, `a conversation is about two minutes (${m})`);
  assert.ok(R.takeMaxMs('Hola', 'es') >= 6000 && R.takeMaxMs('x '.repeat(200), 'es') <= 30000, 'a take stops by itself, 6–30 s');
  for (const id of LANGS) {
    const k = R.tipKey(COURSES[id].lang);
    assert.equal(k, 'recTip_' + id);
    assert.ok(STRINGS[k][0].length > 20 && HEB.test(STRINGS[k][1]), `${id}: a tip in English and Hebrew`);
  }
  assert.equal(R.tipKey('ru-RU'), null, 'no pronunciation tip for the literacy course');
  // (content checked: no "pause" before an Italian double — ll and nn are held, not stopped; no ambiguous
  // "not in the throat, like the Hebrew r"; a plain ג for the hard g in Hebrew, ג׳ is the j sound)
  assert.ok(!/pause/.test(STRINGS.recTip_it[0]) && !/pause/.test(COURSES.it.sounds.find((c) => c.id === 'double').tip.en));
  assert.ok(!/throat, like/.test(STRINGS.recTip_es[0]));
  assert.ok(!/ג׳ רגילה/.test(COURSES.it.sounds.find((c) => c.id === 'c-ch').tip.he));
});

test('strings: every key the package uses exists in both languages', async () => {
  const fs = await import('node:fs');
  const src = ['js/views/sounds.js', 'js/record.js'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const used = new Set([...src.matchAll(/\b(?:t|say)\('([A-Za-z0-9_]+)'/g)].map((x) => x[1]));
  for (const k of ['recNoMic', 'recNoDevice', 'recBusy', 'recFailed', 'sndAgo1', 'sndAgo2', 'sndAgoN', 'sndIn1', 'sndIn2', 'sndInN']) used.add(k);
  for (const k of used) assert.ok(STRINGS[k] && STRINGS[k][0] && HEB.test(STRINGS[k][1]), `${k}: English and Hebrew`);
});

test('sounds: the time a round takes fits the roadmap (20 trials ≈ 90 s)', () => {
  assert.equal(S.TRIALS * S.TRIAL_MS, 90000);
  assert.equal(S.trialsFor(Infinity), 20);
  assert.equal(S.trialsFor(9 * S.TRIAL_MS), 0);
  assert.equal(dayStart(NOW) <= NOW, true);
});
