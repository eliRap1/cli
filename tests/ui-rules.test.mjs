// The explanation of a unit: a line that lists rules is shown as rows (js/ui.js ruleRows), prose stays prose.
//   node --test tests/ui-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ruleRows } from '../js/ui.js';
import { loadAll } from '../js/courses.js';
import { INTRO_GROUP } from '../js/engine.js';

const { COURSES } = await loadAll();

test('a line of rules becomes rows, one rule each, its snippet first', () => {
  const de01 = COURSES.de.units[0].pattern.he.split('\n').map(ruleRows).filter(Boolean);
  assert.equal(de01.length, 1, 'German unit 1: one list of spelling rules');
  assert.ok(de01[0].length >= 4);
  assert.ok(de01[0].every((r) => r.startsWith('[[')));
  assert.ok(!/[.,;]$/.test(de01[0].at(-1)), 'no full stop left on the last row');
  assert.deepEqual(ruleRows('[[soy]] = I am, [[eres]] = you are, [[es]] = he / she / it is.'),
    ['[[soy]] = I am', '[[eres]] = you are', '[[es]] = he / she / it is']);
});

test('prose is left as a paragraph: a sentence with snippets, two rules only, an arrow chain, a long rule with examples', () => {
  assert.equal(ruleRows('[[Buenos días]] אבל [[buenas tardes]], [[buenas noches]]: [[día]] בזכר, [[tarde]] ו־[[noche]] בנקבה.'), null);
  assert.equal(ruleRows('[[tu]] = informal, [[vous]] = formal.'), null);
  assert.equal(ruleRows('[[hablar]] → [[hablo]], [[comer]] → [[como]], [[vivir]] → [[vivo]]'), null);
  assert.equal(ruleRows('[[por]] looks back or around — a reason, thanks, a means, a part of the day: [[por eso]] (so), [[gracias por…]] (thanks for…), [[por teléfono]] (by phone).'), null);
  assert.equal(ruleRows('[[ins]] = in das: [[ins Kino]] = to the cinema, [[im]] = in dem: [[im Kino]]. [[spazieren gehen]] = go for a walk, [[essen gehen]] = go out to eat.'), null);
  assert.equal(ruleRows('Plain text, with a comma, and another.'), null);
});

test('every list of rules in every course: short rows, each led by a snippet', () => {
  let lists = 0;
  for (const c of Object.values(COURSES)) for (const u of c.units) for (const ui of ['en', 'he']) {
    for (const line of (u.pattern?.[ui] || '').split('\n')) {
      const rows = ruleRows(line);
      if (!rows) continue;
      lists++;
      for (const r of rows) assert.ok(r.startsWith('[[') && r.length <= 72, `${u.id} ${ui}: ${r}`);
    }
  }
  assert.ok(lists >= 20, `${lists} lists of rules`);
});

test('new items come in groups of three (INTRO_GROUP)', () => assert.equal(INTRO_GROUP, 3));
