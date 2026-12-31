// The search for a food, shared by the list of all foods and by the window that picks one. "sweetpotato", "Sweet potato" and "potatoes" all find it.
import type { Food } from './specs.ts';
export const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').trim();
/** What can be typed to find a food. The first word is the name in one piece and the second its last word, so "egg" finds the boiled egg first. */
export const wordsOf = (c: Pick<Food, 'name' | 'group' | 'state' | 'words'>) => { const one = plain(c.name).replace(/ /g, ''); return plain(`${one} ${c.name.replace(/,.*/, '').split(' ').at(-1)} ${c.name.replace(/-/g, ' ')} ${c.words} ${c.group} ${c.state}`).replace(/\s+/g, ' '); };
/** How well a food matches: 0 is best, -1 is no match. One or two letters must start a word, or "ri" would find every food with those letters inside. */
export function match(words: string, q: string): number {
  const t = plain(q), n = rank(words, t);
  // "apples" finds the apple, "a cup of rice" the rice and "strawberry" the strawberries.
  const short = t.replace(/\b(a|an|the|of|cup|cups|slice|slices)\b/g, ' ').replace(/\s+/g, ' ').trim().replace(/(\w{3})(?:(?<=o)es|s)$/, '$1');
  const berry = short.replace(/(\w{3})y$/, '$1ie'), m = [short, berry].filter((x) => x && x !== t).map((x) => rank(words, x)).filter((x) => x >= 0).sort()[0] ?? -1;
  const s = m < 0 ? -1 : m < 2 ? 1.5 : 4 + m;
  return n < 0 ? s : s < 0 ? n : Math.min(n, s);
}
function rank(words: string, t: string): number {
  if (!t) return 0;
  const one = t.replace(/ /g, ''), [model, full, ...rest] = words.split(' '), all = ` ${words}`;
  if (model === one || full === one) return 0;
  if (model.startsWith(one) || full.startsWith(one)) return 1;
  if (t.split(/\s+/).every((w) => all.includes(` ${w}`))) return 2;
  // Letters that only meet across two words do not count: they are not a word of the food.
  const part = rest.join(' ');
  return (one.length > 2 && rest.some((_, i) => rest.slice(i).join('').startsWith(one))) || t.split(/\s+/).every((w) => (w.length > 2 ? part.includes(w) : all.includes(` ${w}`))) ? 3 : -1;
}
/** For when nothing matches: "strawbery" and "chiken" are one letter away from a food. Only from five letters on, or "beet" would find the beef. */
export function almost(words: string, q: string): boolean {
  const stem = (w: string) => w.replace(/ies$|y$/, 'ie').replace(/s$/, ''), list = words.split(' ').map(stem), typed = plain(q).split(/\s+/).map(stem);
  return typed.some((w) => w.length > 4) && typed.every((w) => list.some((x) => x === w || (w.length > 4 && x[0] === w[0] && [-1, 0, 1].some((d) => steps(w, x.slice(0, w.length + d)) < (w.length > 8 ? 3 : 2)))));
}
/** How many letters to change, add, take out or swap to turn one word into the other. */
function steps(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); d[0] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + +(a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
