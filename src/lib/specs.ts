// One definition of every row, shared by the static pages, the interactive tool and the tests.
import { TINTS } from './tints.ts';
export interface Food {
  id: string; name: string; /** "Strawberries have", not "has". */ many: boolean; group: string; /** How it is measured: raw, boiled, roasted. */ state: string;
  serving: { label: string; g: number }; portions: { label: string; g: number }[];
  /** The number and the name of the record in USDA FoodData Central. */ fdc: number; usda: string;
  /** Amounts in 100 g, as the USDA lists them. Null: the USDA lists none. */ n: Record<string, number | null>;
  words: string; notes: string[]; /** Our drawing, from scripts/make-food-art.mjs. */ photo: string;
}
export interface Row { key: string; label: string; short?: string; unit: string; sub?: boolean; /** The FDA Daily Value, when there is one. */ dv?: number; }
export const GROUPS = ['Fruits', 'Vegetables', 'Grains', 'Meat and fish', 'Dairy and eggs', 'Beans and nuts', 'Fats and oils'];
export const name = (c: Pick<Food, 'name'>) => c.name;
export const short = name;
/** The name in the middle of a sentence. */
export const low = (c: Pick<Food, 'name'>) => (/^Greek/.test(c.name) ? c.name : c.name[0].toLowerCase() + c.name.slice(1));
export const has = (c: Pick<Food, 'many'>) => (c.many ? 'have' : 'has');

// Daily Values: the FDA's reference for adults and children of 4 and older, on a diet of 2,000 calories.
export const SECTIONS: { id: string; title: string; rows: Row[] }[] = [
  { id: 'energy', title: 'Calories and water', rows: [
    { key: 'kcal', label: 'Calories', unit: 'kcal' },
    { key: 'water', label: 'Water', unit: 'g' },
  ] },
  { id: 'macros', title: 'Protein, carbs and fat', rows: [
    { key: 'protein', label: 'Protein', unit: 'g', dv: 50 },
    { key: 'carbs', label: 'Carbohydrate', short: 'Carbs', unit: 'g', dv: 275 },
    { key: 'fiber', label: 'Fiber', unit: 'g', dv: 28, sub: true },
    { key: 'sugar', label: 'Total sugars', short: 'Sugars', unit: 'g', sub: true },
    { key: 'fat', label: 'Total fat', short: 'Fat', unit: 'g', dv: 78 },
    { key: 'sat', label: 'Saturated fat', unit: 'g', dv: 20, sub: true },
    { key: 'mono', label: 'Monounsaturated fat', unit: 'g', sub: true },
    { key: 'poly', label: 'Polyunsaturated fat', unit: 'g', sub: true },
    { key: 'chol', label: 'Cholesterol', unit: 'mg', dv: 300 },
  ] },
  { id: 'minerals', title: 'Minerals', rows: [
    { key: 'sodium', label: 'Sodium', unit: 'mg', dv: 2300 },
    { key: 'potassium', label: 'Potassium', unit: 'mg', dv: 4700 },
    { key: 'calcium', label: 'Calcium', unit: 'mg', dv: 1300 },
    { key: 'iron', label: 'Iron', unit: 'mg', dv: 18 },
    { key: 'magnesium', label: 'Magnesium', unit: 'mg', dv: 420 },
    { key: 'phosphorus', label: 'Phosphorus', unit: 'mg', dv: 1250 },
    { key: 'zinc', label: 'Zinc', unit: 'mg', dv: 11 },
  ] },
  { id: 'vitamins', title: 'Vitamins', rows: [
    { key: 'vitA', label: 'Vitamin A', unit: 'mcg', dv: 900 },
    { key: 'vitC', label: 'Vitamin C', unit: 'mg', dv: 90 },
    { key: 'vitD', label: 'Vitamin D', unit: 'mcg', dv: 20 },
    { key: 'vitE', label: 'Vitamin E', unit: 'mg', dv: 15 },
    { key: 'vitK', label: 'Vitamin K', unit: 'mcg', dv: 120 },
    { key: 'b1', label: 'Thiamin (B1)', unit: 'mg', dv: 1.2 },
    { key: 'b2', label: 'Riboflavin (B2)', unit: 'mg', dv: 1.3 },
    { key: 'b3', label: 'Niacin (B3)', unit: 'mg', dv: 16 },
    { key: 'b6', label: 'Vitamin B6', unit: 'mg', dv: 1.7 },
    { key: 'folate', label: 'Folate', unit: 'mcg', dv: 400 },
    { key: 'b12', label: 'Vitamin B12', unit: 'mcg', dv: 2.4 },
  ] },
];
export const ROWS = SECTIONS.flatMap((s) => s.rows);
export const rowOf = (key: string) => ROWS.find((r) => r.key === key)!;
export type Per = '100' | 'serving';
/** The amount of a nutrient in 100 g or in the usual serving. */
export const amount = (c: Pick<Food, 'n' | 'serving'>, key: string, per: Per = '100') => { const v = c.n[key]; return v == null ? null : per === '100' ? v : (v * c.serving.g) / 100; };
export const num = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: v >= 100 ? 0 : v >= 1 ? 1 : 2 });
export const show = (r: Pick<Row, 'unit' | 'key'>, v: number) => (r.key === 'kcal' ? Math.round(v).toLocaleString('en-US') : `${num(v)} ${r.unit}`);
export const text = (r: Row, c: Food, per: Per = '100') => { const v = amount(c, r.key, per); return v == null ? null : show(r, v); };
/** The share of the FDA Daily Value, in percent. */
export const daily = (r: Row, v: number) => (r.dv ? Math.round((v / r.dv) * 100) : null);
export const grams = (g: number) => `${num(g)} g`;

/** Indexes of the foods with the highest number. It is a fact about the number, not a verdict. Nobody has it when all are equal or one is missing. */
export function highest(r: Row, foods: Food[], per: Per = '100'): number[] {
  if (foods.length < 2) return [];
  const v = foods.map((c) => amount(c, r.key, per)); if (v.some((x) => x == null)) return [];
  const seen = v.map((x) => show(r, x!)), top = seen[v.indexOf(Math.max(...(v as number[])))], won = seen.flatMap((x, i) => (x === top ? [i] : []));
  return won.length === foods.length ? [] : won;
}

export const esc = (s: string) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]!);

/** The full address of a drawing, for structured data. */
export const imageUrl = (c: Pick<Food, 'photo'>) => `https://sidebyfoods.com${c.photo}`;
/** The drawing of a food over its own pale color. */
export const photoHtml = (c: Pick<Food, 'id' | 'photo' | 'name'>, eager = false) => `<span class="ph art" style="--tint:${TINTS[c.id]}"><img src="${c.photo}" alt="${esc(name(c))}" width="600" height="400" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
/** A number and its unit stay on the same line. */
export const tight = (s: string) => s.replace(/(\d) (calories|mcg|mg|oz|ml|g)(?![a-z])/g, '$1\u00a0$2');
/** The names bar that stays in view above a long table. */
export const namesHtml = (foods: Food[]) => `<div class="row"><div class="cols c${foods.length}"><span></span>${foods.map((c) => `<span>${photoHtml(c)}<b>${esc(name(c))}</b></span>`).join('')}</div></div>`;

/** Every cell carries both amounts, and the switch above the table shows one of them. */
export function tableHtml(foods: Food[], link = true): string {
  const head = foods.map((c, i) => `<th scope="col" class="c${i}">${foods.length > 1 ? photoHtml(c) : ''}${link ? `<a href="/foods/${c.id}/">${esc(name(c))}</a>` : esc(name(c))}<small>${esc(c.state)}</small><small class="s">${served(c) ? `${esc(c.serving.label)}, ${grams(c.serving.g)}` : '100 g, no portion listed'}</small><small class="g">100 g</small></th>`).join('');
  const body = SECTIONS.map((s) => {
    const rows = s.rows.map((r) => {
      const t = foods.map((c) => text(r, c)); if (t.every((x) => x == null)) return '';
      const cell = (c: Food, i: number) => (['100', 'serving'] as Per[]).map((per) => {
        const v = amount(c, r.key, per), top = highest(r, foods, per).includes(i), dv = v == null ? null : daily(r, v);
        return `<span class="${per === '100' ? 'g' : 's'}${top ? ' hi' : ''}">${v == null ? '<i class="na">Not listed</i>' : show(r, v)}${dv != null && foods.length === 1 ? `<em>${dv}% DV</em>` : ''}${top ? '<i class="sr"> (highest)</i>' : ''}</span>`;
      }).join('');
      const same = foods.length > 1 && t.every((x) => x === t[0]) && foods.every((c) => text(r, c, 'serving') === text(r, foods[0], 'serving'));
      return `<tr${same ? ' class="same"' : ''}><th scope="row"${r.sub ? ' class="sub"' : ''}>${r.label}</th>${foods.map((c, i) => `<td class="c${i}">${cell(c, i)}</td>`).join('')}</tr>`;
    }).join('');
    return rows ? `<tbody id="${s.id}"><tr class="sec"><th colspan="${foods.length + 1}" scope="rowgroup"><span>${s.title}</span></th></tr>${rows}</tbody>` : '';
  }).join('');
  return `<table class="cmp n${foods.length}"><thead><tr><th scope="col"><span class="sr">Nutrient</span></th>${head}</tr></thead>${body}</table>`;
}
/** Whether the USDA record lists the weight of a portion. Without one the serving is written as 100 g. */
export const served = (c: Pick<Food, 'serving'>) => c.serving.g !== 100;
/** The switch between 100 g and a serving. */
export const perHtml = '<div class="per" role="group" aria-label="Amount shown"><button type="button" data-per="100" aria-pressed="true">Per 100 g</button><button type="button" data-per="serving" aria-pressed="false">Per serving</button></div>';

/** The foods with the most, or the least, of one nutrient. Ties included. */
export const lead = (list: Food[], key: string, least = false) => { const v = list.filter((c) => c.n[key] != null), best = Math[least ? 'min' : 'max'](...v.map((c) => c.n[key]!)); return { best, who: v.filter((c) => c.n[key] === best), of: v.length }; };
/** "A, B and C" */
export const and = (l: string[]) => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);

/** Three quick facts for each of two foods, in 100 g, with the higher number marked. */
export function duelFacts(a: Food, b: Food): [string, string] {
  const two = [a, b], rows = (['kcal', 'protein', two.every((c) => (c.n.carbs ?? 0) < 1) ? 'fat' : 'carbs']).map(rowOf);
  return two.map((c, i) => rows.map((r) => { const top = highest(r, two).includes(i); return `<div${top ? ' class="win"' : ''}><dt>${r.short ?? r.label}</dt><dd>${text(r, c) ?? 'Not listed'}${top ? '<span class="sr"> (higher)</span>' : ''}</dd></div>`; }).join('')) as [string, string];
}

/** How far apart two foods are, to suggest the closest ones: by what gives them their calories. */
export const apart = (a: Food, b: Food) => ['protein', 'carbs', 'fat'].reduce((s, k) => s + Math.abs((a.n[k] ?? 0) - (b.n[k] ?? 0)), 0) + Math.abs((a.n.kcal ?? 0) - (b.n.kcal ?? 0)) / 10;

/** The nutrients where one food has clearly more than the other in 100 g, the largest differences first. */
export function more(a: Food, b: Food): { r: Row; a: number; b: number }[] {
  return ROWS.filter((r) => r.dv).flatMap((r) => { const x = amount(a, r.key), y = amount(b, r.key); return x != null && y != null && x > y * 1.15 && daily(r, x)! >= 3 && show(r, x) !== show(r, y) ? [{ r, a: x, b: y, d: (x - y) / r.dv! }] : []; }).sort((x, y) => y.d - x.d);
}
/** "vitamin B6", "thiamin (B1)", "saturated fat": the name in the middle of a sentence. */
export const nutrient = (r: Row) => r.label[0].toLowerCase() + r.label.slice(1);
/** The nutrients people look for come first when two foods differ in many. */
const KNOWN = ['protein', 'fiber', 'fat', 'sat', 'potassium', 'calcium', 'iron', 'vitA', 'vitC', 'vitD', 'vitK', 'sodium', 'chol'];
/** One or two sentences on how two foods differ in calories and in one nutrient, only from their records. */
export function versus(a: Food, b: Food): string {
  const [x, y] = (a.n.kcal ?? 0) >= (b.n.kcal ?? 0) ? [a, b] : [b, a], kc = (c: Food) => show(rowOf('kcal'), c.n.kcal!);
  const first = kc(x) === kc(y) ? `Both have ${kc(x)} calories in 100 g.` : `In 100 g, ${low(x)} ${has(x)} ${kc(x)} calories and ${low(y)} ${kc(y)}.`;
  const parts = [[a, b], [b, a]].flatMap(([p, q]) => { const l = more(p, q).slice(0, 4), m = l.find((x) => KNOWN.includes(x.r.key)) ?? l[0]; return m ? [`${name(p)} ${has(p)} more ${nutrient(m.r)}`] : []; });
  return parts.length ? `${first} ${parts.join('. ')}.` : first;
}
