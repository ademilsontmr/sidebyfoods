import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLAN, build, named, natural, nextFix, nextFood, numbers, plan, record, unproven } from '../scripts/daily.mjs';
import { COLORS, drawing } from '../scripts/drawing.mjs';
import { official } from '../scripts/sources.mjs';
import { TINTS } from '../src/lib/tints.ts';
const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url))), foods = read('src/data/foods.json'), queue = read('data/queue.json'), by = (id) => foods.find((c) => c.id === id);

test('each hour has its job, and the last run makes up for one that failed', () => {
  const d = '2027-01-05', x = (kind) => ({ date: d, kind });
  assert.equal(plan([], d, '06').job, 'food'); assert.equal(plan([x('food')], d, '07').job, 'food'); assert.equal(plan([x('food'), x('food')], d, '07').job, null);
  assert.equal(plan([x('food'), x('food'), x('guide'), x('fix')], d, '11').job, 'news'); assert.equal(plan(PLAN.map(([, k]) => x(k)), d, '11').job, null);
});
test('every number of the site is the one of the USDA file', () => {
  for (const c of foods) { const r = record(c.fdc); assert.equal(r.description, c.usda); for (const [k, v] of Object.entries(c.n)) { const u = r.n[k]; assert.ok(v == null ? u == null : Math.abs(v - u) <= 0.0051 * Math.max(1, u), `${c.id} ${k}: ${v}, USDA ${u}`); } }
});
test('every food of the queue can become a page', () => {
  assert.equal(new Set(queue.map((q) => q.id)).size, queue.length);
  for (const q of queue) {
    const c = build(q), r = record(q.fdc), { kcal, protein, carbs, fat, water, fiber, sugar, sat } = c.n; assert.ok(kcal != null && protein != null && carbs != null && fat != null, q.id);
    for (const p of [c.serving, ...c.portions]) assert.ok(r.portions.some(([a, , w]) => Math.abs((w / a) * (p.x ?? 1) - p.g) < 0.06), `${q.id}: ${p.g} g`);
    assert.ok(water + protein + carbs + fat <= 103 && !(fiber > carbs + 0.1) && !(sugar > carbs + 0.5) && !(sat > fat + 0.1), q.id); assert.ok(Math.abs(4 * protein + 4 * carbs + 9 * fat - kcal) <= Math.max(25, kcal * 0.2), q.id);
    assert.ok(foods.some((x) => x.id === q.rival) || queue.some((x) => x.id === q.rival), q.rival);
  }
  assert.equal(nextFood(queue, foods.concat(queue)), null);
});
test('a number belongs to the food that the text names, in its unit', () => {
  const none = new Set(), b = [by('banana')];
  assert.deepEqual(unproven('A banana has 358 mg of potassium in 100 g, and a medium one 422 mg, 9% of the Daily Value.', b, none), []);
  assert.deepEqual(unproven('A banana has 359 mg of potassium.', b, none), ['359 mg']); assert.deepEqual(unproven('A banana has 358 g of it.', b, none), ['358 g']); assert.deepEqual(unproven('It has 2,600 mg.', b, new Set(['2600'])), []);
  assert.deepEqual(named('Bananas and a sweet potato, not eggplant', foods).map((c) => c.id).sort(), ['banana', 'potato', 'sweet-potato']); assert.deepEqual(numbers('1,300 mg and 6.7 g'), ['1300', '6.7']);
});
test('a drawing has only flat shapes and stays inside the picture', async () => {
  const name = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [v, k])), svg = readFileSync(new URL('../public/food/apple.svg', import.meta.url), 'utf8'), tint = name[TINTS.apple];
  assert.deepEqual(await drawing(svg, tint), []);
  for (const [a, b] of [['</svg>', '<script>x</script></svg>'], ['</svg>', '<image href="https://example.com/a.png"/></svg>'], ['<path ', '<path onload="x" '], ['</svg>', '<text x="1" y="1">Apple</text></svg>'], ['</svg>', '<rect x="0" y="0" width="600" height="400" fill="#abcdef"/></svg>']]) assert.ok((await drawing(svg.trim().replace(a, b), tint)).length, b);
});
test('only the US government is official', () => { for (const u of ['https://www.fda.gov/food', 'https://medlineplus.gov/x', 'https://www.ecfr.gov/x']) assert.ok(official(u), u); for (const u of ['https://fda.gov.example.com/', 'https://www.healthline.com/x', 'http://www.fda.gov/']) assert.ok(!official(u), u); });
test('two foods for each article in the corrections, and signs of a stiff text', () => {
  const list = [{ id: 'a' }], reads = [{ path: '/news/x/', head: { date: '2026-12-01' } }], f = { kind: 'fix', path: '/foods/a/', date: '2027-01-01' };
  assert.equal(nextFix([], list, reads), '/foods/a/'); assert.equal(nextFix([f, f], list, reads), '/news/x/'); const bad = []; natural('It is one. It is two. It is three.', bad); assert.equal(bad.length, 1);
});
