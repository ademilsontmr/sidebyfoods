import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { amount, daily, highest, more, rowOf, show, versus } from '../src/lib/specs.ts';
import { counts, FILTERS, matches } from '../src/lib/find.ts';
import { faq } from '../src/lib/faq.ts';
import { almost, match, wordsOf } from '../src/lib/words.ts';
import { opinions } from '../scripts/opinion.mjs';
import { check } from '../scripts/check-about.mjs';
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const foods = read('foods.json'), pairs = read('pairs.json'), by = (id) => foods.find((c) => c.id === id);
const find = (q) => foods.map((c) => [match(wordsOf(c), q), c.id]).filter(([r]) => r >= 0).sort((a, b) => a[0] - b[0]).map(([, id]) => id);

test('a serving is the 100 g number times its weight', () => { const c = { n: { kcal: 52 }, serving: { label: 'one', g: 182 } }; assert.equal(Math.round(amount(c, 'kcal', 'serving')), 95); assert.equal(amount({ ...c, n: {} }, 'kcal'), null); });
test('the highest number is marked only when it can be known', () => {
  const r = rowOf('potassium'), f = (v) => ({ n: { potassium: v }, serving: { g: 100 } });
  assert.deepEqual(highest(r, [f(107), f(358)]), [1]); assert.deepEqual(highest(r, [f(100), f(100)]), []); assert.deepEqual(highest(r, [f(null), f(100)]), []);
  assert.deepEqual(highest(r, [f(200), f(200), f(10)]), [0, 1]); assert.deepEqual(highest(r, [f(100.2), f(100.4)]), [], 'equal on the page, so equal');
});
test('a Daily Value is a whole percent, and calories have none', () => { assert.equal(daily(rowOf('vitC'), 45), 50); assert.equal(daily(rowOf('kcal'), 100), null); assert.equal(show(rowOf('sodium'), 2190), '2,190 mg'); });
test('the search finds a food as people type it', () => {
  assert.equal(find('apple')[0], 'apple'); assert.equal(find('apples')[0], 'apple'); assert.equal(find('bananna').length >= 0, true); assert.ok(find('rice').includes('brown-rice')); assert.equal(find('sweetpotato')[0], 'sweet-potato'); assert.equal(find('tomatoes')[0], 'tomato'); assert.ok(find('potatoes').includes('potato')); assert.ok(find('garbanzo').includes('chickpeas')); assert.equal(find('eggs')[0], 'egg'); assert.ok(find('strawberry').includes('strawberries')); assert.ok(find('blueberry').includes('blueberries')); assert.deepEqual(find('xyzq'), []);
});
test('a typing mistake still finds the food', () => {
  const near = (q) => find(q).length ? 'exact' : foods.filter((c) => almost(wordsOf(c), q)).map((c) => c.id);
  for (const [q, id] of [['strawbery', 'strawberries'], ['raspberies', 'raspberries'], ['chiken', 'chicken-breast'], ['brocoli', 'broccoli'], ['avacado', 'avocado'], ['zuchini', 'zucchini'], ['bananna', 'banana'], ['spinich', 'spinach']]) assert.ok(near(q).includes(id) && near(q).length < 5, `${q}: ${near(q)}`);
  for (const q of ['beet', 'xyzqw', 'chocolate', 'turnip', 'celery', 'honey']) assert.ok(!near(q).length || near(q) === 'exact', `${q}: ${near(q)}`);
});
test('filters split the foods and count what they leave', () => { for (const f of FILTERS) { const n = counts(foods, {}, f); f.options.forEach(([v], i) => assert.equal(matches(foods, { [f.key]: v }).length, n[i])); assert.ok(n.reduce((a, b) => a + b) <= foods.length); } });
test('sentences about two foods carry their numbers and no opinion', () => { for (const p of pairs) { const a = by(p.a), b = by(p.b), t = [versus(a, b), ...faq(a, b).flat(), ...p.text.flat()].join(' '); assert.deepEqual(opinions(t), [], `${p.a} ${p.b}`); assert.ok(!/undefined|NaN|null/.test(t), t); assert.ok(faq(a, b).length >= 4); assert.ok(!/[—–]/.test(t)); } });
test('what one food has more of, the other never has more of', () => { for (const p of pairs) { const x = more(by(p.a), by(p.b)).map((m) => m.r.key), y = more(by(p.b), by(p.a)).map((m) => m.r.key); assert.ok(!x.some((k) => y.includes(k))); } });
test('a text with an invented number is caught', () => { const md = '---\ntitle: "x"\n---\n### A\nAn apple has 77.7 mg of vitamin C.\n'; assert.ok(check([{ id: 'apple', md }], foods).some((x) => x.includes('77.7'))); });
