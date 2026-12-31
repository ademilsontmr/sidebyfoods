// Stops the build when a food or a comparison holds something that cannot be right.
import { existsSync, readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url)));
const foods = read('src/data/foods.json'), pairs = read('src/data/pairs.json'), usda = read('data/usda.json'), ids = new Set(), bad = [];
const groups = ['Fruits', 'Vegetables', 'Grains', 'Meat and fish', 'Dairy and eggs', 'Beans and nuts', 'Fats and oils'];
for (const c of foods) {
  if (ids.has(c.id)) bad.push(`${c.id}: repeated`); ids.add(c.id);
  for (const k of ['name', 'group', 'state', 'usda', 'fdc']) if (!c[k]) bad.push(`${c.id}: no ${k}`);
  if (!groups.includes(c.group)) bad.push(`${c.id}: unknown type ${c.group}`);
  const u = usda[c.fdc]; if (!u || u.description !== c.usda) { bad.push(`${c.id}: not the USDA record ${c.fdc}`); continue; }
  // No number that is not in the USDA record, and none left out.
  for (const [k, v] of Object.entries(c.n)) if (v !== (u.n[k] ?? null)) bad.push(`${c.id}: ${k} is ${v}, the USDA has ${u.n[k]}`);
  for (const s of [c.serving, ...c.portions]) if (!u.portions.some((g) => Math.abs(g * (s.x ?? 1) - s.g) < 0.06)) bad.push(`${c.id}: no USDA portion weighs ${s.g} g`);
  const { kcal, water, protein, carbs, fat, fiber, sugar, sat } = c.n;
  if (kcal == null || protein == null || fat == null || carbs == null) bad.push(`${c.id}: a main number is missing`);
  if (water + protein + carbs + fat > 103) bad.push(`${c.id}: more than 100 g in 100 g`);
  if (fiber > carbs + 0.1 || sugar > carbs + 0.5 || sat > fat + 0.1) bad.push(`${c.id}: a part is larger than its whole`);
  if (Math.abs(4 * protein + 4 * carbs + 9 * fat - kcal) > Math.max(25, kcal * 0.2)) bad.push(`${c.id}: ${kcal} calories do not fit its protein, carbs and fat`);
  if (c.photo !== `/food/${c.id}.svg` || !existsSync(new URL(`../public${c.photo}`, import.meta.url))) bad.push(`${c.id}: no drawing (node scripts/make-food-art.mjs)`);
}
const seen = new Set();
for (const p of pairs) { for (const k of ['a', 'b']) if (!ids.has(p[k])) bad.push(`pair: unknown ${p[k]}`); const key = [p.a, p.b].sort().join(); if (seen.has(key)) bad.push(`pair repeated: ${key}`); seen.add(key); if (!p.text?.length) bad.push(`${key}: no text`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`data ok: ${foods.length} foods, ${pairs.length} comparisons`);
