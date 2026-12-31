// Stops the build when the text of a food page is short, repeats another one, reads like filler, or says a number that no record has.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { opinions } from './opinion.mjs';
const FILE = 'foods.json', LEAD = 25, MIN = 140; // LEAD: words of the sentence under the name, which the page writes from the record
const at = (f) => new URL(`../${f}`, import.meta.url), all = JSON.parse(readFileSync(at(`src/data/${FILE}`)));
const words = (t) => t.toLowerCase().match(/[a-z0-9$][a-z0-9$'’.,-]*/g)?.map((w) => w.replace(/[.,]+$/, '')) ?? [];
const nums = (t) => (t.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const DV = Object.fromEntries([...readFileSync(at('src/lib/specs.ts'), 'utf8').matchAll(/key: '(\w+)'.*?dv: ([\d.]+)/g)].map((m) => [m[1], +m[2]]));
const STOCK = /\b(delve|game[- ]changer|in today's|look no further|when it comes to|it's worth noting|in conclusion|whether you're|elevate your|navigate the|seamless|cutting-edge|boasts|testament to|bustling|ever-evolving|buckle up|we (?:tested|drove|rode)|in our test)\b/i;
export function check(files, items = all) {
  const bad = [], seen = new Map(), shapes = new Map(), heads = new Map(), opens = new Map();
  for (const { id, md } of files) {
    const c = items.find((x) => x.id === id), m = md.match(/^---\n(.*?)\n---\n(.+)$/s), say = (t) => bad.push(`${id}: ${t}`);
    if (!c) { say('no food with this id'); continue; } if (!m) { say('no front matter'); continue; }
    const head = parse(m[1]), body = m[2], text = `${head.title}\n${body.replace(/^#+ /gm, '')}`, n = words(`${text}`).length + LEAD;
    // Each text is as long as its food needs. The minimum only keeps thin pages out.
    if (n < MIN) say(`${n} words of its own, at least ${MIN}`);
    if ((body.match(/^### /gm) ?? []).length < 3) say('at least 3 sections');
    if (/[—–]/.test(text)) say('no long dashes'); const o = [...new Set(opinions(text))]; if (o.length) say(`opinion: ${o.map((x) => `"${x}"`).join(', ')}`);
    const s = text.match(STOCK); if (s) say(`stock phrase "${s[0]}"`);
    // The foods it may talk about: itself and the ones it names, "spinach" or "an avocado" included.
    const low = ` ${text.toLowerCase()} `, named = items.filter((x) => x !== c && (low.includes(x.name.toLowerCase().replace(/s$/, '')) || (/ground-beef/.test(c.id) && /ground-beef/.test(x.id))));
    const known = new Set(); for (const x of [c, ...named]) for (const [k, v] of Object.entries(x.n)) { if (v == null) continue; known.add(v); known.add(+v.toFixed(2)); known.add(+v.toFixed(1)); known.add(Math.round(v)); }
    for (const [k, v] of Object.entries(c.n)) if (v != null && DV[k]) known.add(Math.round((v / DV[k]) * 100));
    // Its own portions: their weight, what they hold and the share of the Daily Value.
    for (const { g } of [c.serving, ...c.portions]) { known.add(g); known.add(Math.round(g)); for (const [k, v] of Object.entries(c.n)) { if (v == null) continue; const x = v * g / 100; known.add(+x.toFixed(2)); known.add(+(x + 1e-9).toFixed(1)); known.add(Math.round(x + 1e-9)); if (DV[k]) known.add(Math.round((x / DV[k]) * 100)); } }
    // What is no nutrient of a record: 100 g itself, a Daily Value, the names of ground beef, dates.
    const plainText = text.replace(/\b100 g\b|\bB\d+\b/g, '').replace(/([\d,.]+) (?:m?c?g )?Daily Value/g, (m, v) => (Object.values(DV).includes(+v.replace(',', '')) ? '' : m)).replace(/Daily Value of ([\d,.]*\d)/g, (m, v) => (Object.values(DV).includes(+v.replace(',', '')) ? '' : m)).replace(/\b(80|90)% lean|\b80\/20|\b90\/10|The 80 and the 20|10% (fat|of the calories)/g, '');
    for (const v of new Set(nums(plainText))) if (!known.has(v) && !(Number.isInteger(v) && v <= 10) && !(head.said ?? []).includes(v)) say(`${v} is in no record it names`);
    // Eight words in a row may appear in one page only. Plain figures can only be said in so many ways.
    const w = words(text), mine = new Set(); for (let i = 0; i + 8 <= w.length; i++) mine.add(w.slice(i, i + 8).join(' '));
    for (const r of mine) if (seen.has(r) && !/\d/.test(r)) { say(`same words as ${seen.get(r)}: "${r}"`); break; } for (const r of mine) seen.set(r, id);
    for (const [, h] of body.matchAll(/^### (.+)$/gm)) { const k = h.toLowerCase(); if (heads.has(k)) say(`heading "${h}" is also in ${heads.get(k)}`); heads.set(k, id); }
    const first = words(body).slice(0, 6).join(' '); if (opens.has(first)) say(`opens like ${opens.get(first)}: "${first}"`); opens.set(first, id);
    // The same sentence with another name and another number in it is still the same sentence.
    let plain = text; for (const n of new Set([c, ...named].flatMap((x) => [x.name, x.name.toLowerCase()]))) plain = plain.replaceAll(n, 'NAME');
    const p = words(plain).map((w) => (/\d/.test(w) ? '#' : w)), shape = []; for (let i = 0; i + 7 <= p.length; i++) { const s = p.slice(i, i + 7); if (s.filter((w) => w === '#').length < 2) shape.push(s.join(' ')); }
    const old = shape.filter((x) => shapes.has(x)); if (old.length > shape.length * 0.06) say(`${old.length} pieces built like other pages, such as "${old[0]}" (${shapes.get(old[0])}), "${old.at(-1)}" (${shapes.get(old.at(-1))})`);
    for (const x of shape) shapes.set(x, id);
    for (const p of body.split(/\n\s*\n/)) if (words(p).length > 95) say(`paragraph too long: "${p.slice(0, 50)}"`);
  }
  return bad;
}
/** The texts of the site: [{ id, md }]. */
export const texts = (dir = at('src/content/about/')) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => ({ id: f.slice(0, -3), md: readFileSync(new URL(f, dir), 'utf8') })) : []);
if (process.argv[1]?.endsWith('check-about.mjs')) {
  const files = texts(), only = process.argv.slice(2), bad = check(files).filter((b) => !only.length || only.includes(b.split(':')[0]));
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`about ok: ${files.length} of ${all.length} foods have their own text`);
}
