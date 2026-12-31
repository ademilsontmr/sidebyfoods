// Questions and answers of a comparison, written from the numbers of its two foods. A question is left out when a number is missing.
import { served, amount, daily, grams, has, low, name, rowOf, show, type Food } from './specs.ts';
export function faq(a: Food, b: Food): [string, string][] {
  const out: [string, string][] = [], kc = rowOf('kcal');
  const by = (key: string) => { const x = a.n[key], y = b.n[key], r = rowOf(key); return x == null || y == null ? null : { r, even: show(r, x) === show(r, y), hi: x >= y ? a : b, lo: x >= y ? b : a, h: show(r, Math.max(x, y)), l: show(r, Math.min(x, y)), hv: Math.max(x, y), lv: Math.min(x, y) }; };
  const cal = by('kcal');
  if (cal) out.push([`Which has more calories, ${low(a)} or ${low(b)}?`, `${cal.even ? `They have the same in 100 g: ${cal.h}.` : `In 100 g, ${low(cal.hi)} ${has(cal.hi)} ${cal.h} calories and ${low(cal.lo)} ${cal.l}.`}${[a, b].every(served) ? ` By serving, it is ${[a, b].map((c) => `${show(kc, amount(c, 'kcal', 'serving')!)} for ${low(c)} (${c.serving.label}, ${grams(c.serving.g)})`).join(' and ')}.` : ''}`]);
  const p = by('protein');
  if (p && p.hv >= 1) out.push([`Which has more protein, ${low(a)} or ${low(b)}?`, p.even ? `They match, with ${p.h} in 100 g.` : `${name(p.hi)}, with ${p.h} in 100 g. ${name(p.lo)} ${has(p.lo)} ${p.l}. That is ${daily(p.r, p.hv)}% and ${daily(p.r, p.lv)}% of the 50 g Daily Value.`]);
  const s = by('sugar');
  if (s && s.hv >= 1) out.push([`How much sugar ${a.many ? 'do' : 'does'} ${low(a)} and ${low(b)} have?`, s.even ? `The same amount, ${s.h} in 100 g.` : `${name(s.hi)} ${has(s.hi)} ${s.h} in 100 g and ${low(s.lo)} ${has(s.lo)} ${s.l}. The number counts all sugars, including the ones that are naturally in the food.`]);
  const c = by('carbs');
  if (c && c.hv >= 1 && !(s && s.hv >= 1)) out.push([`Which has more carbohydrate, ${low(a)} or ${low(b)}?`, c.even ? `They match, with ${c.h} in 100 g.` : `${name(c.hi)}, with ${c.h} in 100 g, against ${c.l}.`]);
  const f = by('fiber');
  if (f && f.hv >= 0.5) out.push([`Which has more fiber, ${low(a)} or ${low(b)}?`, f.even ? `Neither. Both have ${f.h} in 100 g.` : `${name(f.hi)}: ${f.h} in 100 g, against ${f.l} in ${low(f.lo)}. The Daily Value is 28 g.`]);
  // Fats and oils have little else to ask about, so the kind of fat and its vitamin get their own questions.
  const t = by('fat'), oily = !!t && t.lv >= 50 && [a, b].every((x) => x.group === 'Fats and oils');
  if (t && t.hv >= 2) out.push([`Which has more fat, ${low(a)} or ${low(b)}?`, `${t.even ? `They match, with ${t.h} in 100 g.` : `${name(t.hi)}, with ${t.h} in 100 g. ${name(t.lo)} ${has(t.lo)} ${t.l}.`}${!oily && a.n.sat != null && b.n.sat != null ? ` Of that, ${show(rowOf('sat'), t.hi.n.sat!)} and ${show(rowOf('sat'), t.lo.n.sat!)} are saturated.` : ''}`]);
  const sat = by('sat'), e = by('vitE');
  if (oily && sat) out.push([`Which has more saturated fat, ${low(a)} or ${low(b)}?`, sat.even ? `They match, with ${sat.h} in 100 g.` : `${name(sat.hi)}, with ${sat.h} in 100 g. ${name(sat.lo)} ${has(sat.lo)} ${sat.l}. The Daily Value is 20 g.`]);
  if (oily && e) out.push([`Which has more vitamin E, ${low(a)} or ${low(b)}?`, e.even ? `They match, with ${e.h} in 100 g.` : `${name(e.hi)}, with ${e.h} in 100 g, against ${e.l}. The Daily Value is 15 mg.`]);
  const h = by('chol');
  if (h && h.hv >= 20) out.push([`Which has more cholesterol, ${low(a)} or ${low(b)}?`, h.even ? `They match, with ${h.h} in 100 g.` : `${name(h.hi)}, with ${h.h} in 100 g. ${name(h.lo)} ${has(h.lo)} ${h.lv ? h.l : 'none'}. The Daily Value is 300 mg.`]);
  const k = by('potassium');
  if (k && k.hv >= 100) out.push([`Which has more potassium, ${low(a)} or ${low(b)}?`, k.even ? `They match, with ${k.h} in 100 g.` : `${name(k.hi)}, with ${k.h} in 100 g, against ${k.l}. The Daily Value is 4,700 mg.`]);
  return out;
}
