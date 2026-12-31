// The filters of the comparison tool. Every one reads the amount in 100 g.
import { GROUPS, type Food } from './specs.ts';
type Option = [value: string, label: string, fits: (c: Food) => boolean];
export interface Filter { key: string; label: string; any: string; options: Option[]; }
const between = (key: string, lo: number, hi = Infinity) => (c: Food) => { const v = c.n[key]; return v != null && v >= lo && v < hi; };
export const FILTERS: Filter[] = [
  { key: 'type', label: 'Type', any: 'Any type', options: GROUPS.map((g): Option => [g, g, (c) => c.group === g]) },
  { key: 'calories', label: 'Calories', any: 'Any amount', options: [['0', 'Under 50', between('kcal', 0, 50)], ['50', '50 to 149', between('kcal', 50, 149.5)], ['150', '150 to 299', between('kcal', 149.5, 299.5)], ['300', '300 and up', between('kcal', 299.5)]] },
  { key: 'protein', label: 'Protein', any: 'Any amount', options: [['20', '20 g and up', between('protein', 20)], ['10', '10 to 19.9 g', between('protein', 10, 20)], ['3', '3 to 9.9 g', between('protein', 3, 10)], ['0', 'Under 3 g', between('protein', 0, 3)]] },
  { key: 'carbs', label: 'Carbs', any: 'Any amount', options: [['0', 'Under 5 g', between('carbs', 0, 5)], ['5', '5 to 19.9 g', between('carbs', 5, 20)], ['20', '20 g and up', between('carbs', 20)]] },
  { key: 'fiber', label: 'Fiber', any: 'Any amount', options: [['5', '5 g and up', between('fiber', 5)], ['2', '2 to 4.9 g', between('fiber', 2, 5)], ['0', 'Under 2 g', between('fiber', 0, 2)]] },
  { key: 'fat', label: 'Fat', any: 'Any amount', options: [['0', 'Under 1 g', between('fat', 0, 1)], ['1', '1 to 9.9 g', between('fat', 1, 10)], ['10', '10 g and up', between('fat', 10)]] },
];
export type Chosen = Record<string, string>;
/** The foods that fit every filter in use. An empty value means any. */
export const matches = (foods: Food[], chosen: Chosen) => foods.filter((c) => FILTERS.every((f) => { const o = chosen[f.key] && f.options.find(([v]) => v === chosen[f.key]); return !o || o[2](c); }));
/** How many foods each option of a filter would leave, with the other filters as they are. */
export const counts = (foods: Food[], chosen: Chosen, f: Filter) => { const rest = matches(foods, { ...chosen, [f.key]: '' }); return f.options.map(([, , fits]) => rest.filter(fits).length); };
const most = (key: string) => (a: Food, b: Food) => (b.n[key] ?? -1) - (a.n[key] ?? -1);
export const SORTS: [string, string, (a: Food, b: Food) => number][] = [['name', 'Name', (a, b) => a.name.localeCompare(b.name)], ['kcal', 'Fewest calories', (a, b) => (a.n.kcal ?? 1e9) - (b.n.kcal ?? 1e9)], ['protein', 'Most protein', most('protein')], ['fiber', 'Most fiber', most('fiber')], ['potassium', 'Most potassium', most('potassium')]];
