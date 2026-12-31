import raw from '../data/foods.json';
import pairsRaw from '../data/pairs.json';
import { GROUPS, name, served, type Food } from './specs.ts';
export { GROUPS };
export const foods = raw as unknown as Food[];
/** Whether pages talk about servings. A food whose USDA record lists no portion shows 100 g in their place. */
export const SERVINGS = foods.some(served);
export const byId = (id: string) => { const c = foods.find((x) => x.id === id); if (!c) throw new Error(`Unknown food: ${id}`); return c; };
/** A comparison: two foods, and what the numbers do not say, such as how each one is measured. */
export interface Pair { a: string; b: string; text: [string, string][]; }
// Pages show the first ones first.
export const pairs = pairsRaw as unknown as Pair[];
export const slug = (p: Pick<Pair, 'a' | 'b'>) => `${p.a}-vs-${p.b}`;
export const title = (p: Pick<Pair, 'a' | 'b'>) => `${name(byId(p.a))} vs ${name(byId(p.b))}`;
export interface Type { path: string; name: string; short: string; group: string; one: string; icon: string; title: string; intro: string; }
export const TYPES: Type[] = [
  { path: '/fruits/', name: 'Fruits', short: 'Fruits', group: 'Fruits', one: 'fruit', icon: 'fruit', title: 'Compare Fruits: Calories, Sugar, Fiber and Vitamins', intro: 'Raw fruit, measured without the parts that are thrown away, such as the peel of a banana.' },
  { path: '/vegetables/', name: 'Vegetables', short: 'Vegetables', group: 'Vegetables', one: 'vegetable', icon: 'vegetable', title: 'Compare Vegetables: Calories, Carbs, Fiber and Vitamins', intro: 'Mostly raw vegetables, plus potato and sweet potato baked, the way they are eaten.' },
  { path: '/grains/', name: 'Grains and bread', short: 'Grains', group: 'Grains', one: 'grain food', icon: 'grain', title: 'Compare Rice, Pasta, Oats and Bread: Nutrition Facts', intro: 'Rice, pasta, quinoa and oats are measured cooked, with the water they take in. Bread is measured as sold.' },
  { path: '/meat-and-fish/', name: 'Meat and fish', short: 'Meat & fish', group: 'Meat and fish', one: 'meat or fish', icon: 'meat', title: 'Compare Meat and Fish: Protein, Fat and Calories', intro: 'Cooked meat, poultry and seafood, without breading. The cut and the cooking are named on each one.' },
  { path: '/dairy-and-eggs/', name: 'Dairy and eggs', short: 'Dairy', group: 'Dairy and eggs', one: 'dairy food or egg', icon: 'dairy', title: 'Compare Milk, Yogurt, Cheese and Eggs: Nutrition Facts', intro: 'Milk, yogurt, cheese and egg. Yogurt here is plain, with no sugar or fruit added.' },
  { path: '/beans-and-nuts/', name: 'Beans and nuts', short: 'Beans & nuts', group: 'Beans and nuts', one: 'bean or nut', icon: 'nut', title: 'Compare Beans, Nuts and Tofu: Protein, Fiber and Fat', intro: 'Beans, chickpeas and lentils are measured boiled. Nuts are measured dry, so 100 g of them holds far less water.' },
  { path: '/fats-and-oils/', name: 'Fats and oils', short: 'Oils', group: 'Fats and oils', one: 'fat or oil', icon: 'oil', title: 'Compare Butter, Margarine and Oils: Fat and Calories', intro: 'What goes on bread and into the pan. A usual serving is one tablespoon, much less than 100 g.' },
];
export const typeOf = (c: Food) => TYPES.find((t) => t.group === c.group)!;
/** Keeps names with a hyphen on one line where it matters. */
export const unbroken = (t: string) => t.replace(/[\w]+-[\w]+/g, '<span class="nw">$&</span>');
/** The pairs that take turns at the top of the home page: written comparisons. */
export const HERO = pairs.map((p) => [byId(p.a), byId(p.b)] as [Food, Food]).slice(0, 12);
