// Validates course data files: node tools/validate.mjs [es de ru]
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'de', 'ru', 'fr', 'it', 'pt'];
let failed = false;
const strip = (s) => s.toLowerCase().replace(/[¿¡?!.,;:"'«»—–()…]/g, ' ').replace(/\s+/g, ' ').trim();

for (const id of ids) {
  const errs = [];
  let c;
  try {
    c = (await import(pathToFileURL(path.resolve('data', id + '.js')).href)).default;
    // Units in a second file (data/es2.js: es21 onward) belong to the same course, as in js/courses.js.
    if (fs.existsSync(path.resolve('data', id + '2.js'))) {
      const more = (await import(pathToFileURL(path.resolve('data', id + '2.js')).href)).default;
      c = { ...c, units: [...c.units, ...more.units] };
    }
  } catch (e) {
    console.error(`${id}: cannot load: ${e.message}`);
    failed = true;
    continue;
  }
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(c.id === id, 'course id mismatch');
  for (const f of ['name', 'blurb']) need(c[f]?.en && c[f]?.he, `course.${f} needs en+he`);
  need(c.native && c.lang && Array.isArray(c.keys), 'course native/lang/keys');
  const unitIds = new Set(), targets = new Map();
  let n = 0;
  for (const u of c.units || []) {
    need(/^[a-z]{2}\d{2}$/.test(u.id || ''), `unit id "${u.id}" must look like ${id}01`);
    need(!unitIds.has(u.id), `duplicate unit ${u.id}`); unitIds.add(u.id);
    need(u.title?.en && u.title?.he, `${u.id}: title en+he`);
    need(u.pattern?.en && u.pattern?.he, `${u.id}: pattern en+he`);
    const keys = new Set();
    for (const row of u.items || []) {
      n++;
      const [key, t, en, he, x = {}] = row;
      const where = `${u.id}:${key}`;
      need(/^[a-z0-9_]+$/.test(key || ''), `${where}: key must be [a-z0-9_]+`);
      need(!keys.has(key), `${where}: duplicate key`); keys.add(key);
      need(t && en && he, `${where}: needs t, en, he`);
      need(/[֐-׿]/.test(he || ''), `${where}: he must be Hebrew`);
      const nt = strip(t || '');
      if (targets.has(nt)) errs.push(`${where}: target duplicates ${targets.get(nt)} ("${t}")`);
      targets.set(nt, where);
      const extra = Object.keys(x).filter((k) => !['n', 'alt', 'c', 'k', 'say', 'st', 'hom'].includes(k));
      need(!extra.length, `${where}: unknown extra fields ${extra}`);
      if (x.c) need(strip(t).split(' ').includes(strip(x.c)), `${where}: cloze word "${x.c}" not a word of "${t}"`);
      if (x.n) need(x.n.en && x.n.he, `${where}: note needs en+he`);
      if (x.alt) need(Array.isArray(x.alt) && x.alt.every((a) => typeof a === 'string' && a && !/^\s*\[|", "/.test(a)), `${where}: alt must be string[] (no list written as a string)`);
      if (x.hom) need(Array.isArray(x.hom) && x.hom.every((a) => typeof a === 'string' && a), `${where}: hom must be string[]`);
      if (x.k) need(['l', 'w', 's'].includes(x.k), `${where}: k must be l|w|s`);
    }
    need((u.items || []).length >= 6, `${u.id}: at least 6 items`);
  }
  const allIds = new Set((c.units || []).flatMap((u) => u.items.map((r) => `${u.id}:${r[0]}`)));
  for (const g of c.similar || []) for (const x of g) need(allIds.has(x), `similar: unknown item ${x}`);
  for (const [u, x] of Object.entries(c.slips || {})) need(c.units.some((v) => v.id === u) && x.en && x.he, `slips: ${u} needs a real unit and en + he`);
  if (c.order) {
    need(Array.isArray(c.order) && c.order.length === unitIds.size && c.order.every((u) => unitIds.has(u)), 'order must list every unit id exactly once');
    need(new Set(c.order).size === c.order.length, 'order has a duplicate');
  }
  for (const [q, list] of Object.entries(c.replies || {})) {
    need(allIds.has(q), `replies: unknown question ${q}`);
    for (const r of list) {
      if (typeof r === 'string') need(allIds.has(r), `replies: unknown reply ${r} for ${q}`);
      else need(r && r.t && r.en && r.he && /[֐-׿]/.test(r.he), `replies: a short answer for ${q} needs t, en and he`);
    }
    need(list.some((r) => typeof r === 'string'), `replies: ${q} needs at least one item answer`);
  }
  if (errs.length) { failed = true; console.error(`${id}: ${errs.length} problem(s)\n  ` + errs.join('\n  ')); }
  else console.log(`${id}: OK — ${c.units.length} units, ${n} items`);
}
process.exit(failed ? 1 : 0);
