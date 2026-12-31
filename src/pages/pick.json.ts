// The foods for the window that picks one (src/lib/pick.ts). It is downloaded only when someone opens it.
import { foods, GROUPS, pairs } from '../lib/data.ts';
import { apart } from '../lib/specs.ts';
import { wordsOf } from '../lib/words.ts';
/** The foods of the written comparisons, in their order. */
const known = [...new Set(pairs.flatMap((p) => [p.a, p.b]))], place = (id: string) => known.indexOf(id) + 1 || 999;
/** The foods we compare it with in writing, then the ones of its kind with the closest numbers. */
const near = (c: (typeof foods)[number]) => [...new Set([...pairs.filter((p) => p.a === c.id || p.b === c.id).map((p) => (p.a === c.id ? p.b : p.a)), ...foods.filter((x) => x !== c && x.group === c.group).sort((a, b) => apart(a, c) - apart(b, c)).map((x) => x.id)])].slice(0, 8);
export const GET = () => new Response(JSON.stringify({
  groups: GROUPS, popular: known.slice(0, 12),
  foods: [...foods].sort((a, b) => place(a.id) - place(b.id)).map((c) => ({ id: c.id, name: c.name, state: c.state, group: c.group, kcal: c.n.kcal, photo: c.photo, words: wordsOf(c), near: near(c) })),
}), { headers: { 'Content-Type': 'application/json' } });
