// The daily routine (docs/daily.md): two foods, one news story, one guide and one correction. Used by the writer and by .github/workflows/daily.yml.
//   today              the job of this run and what came out today
//   next               the page to correct
//   food               the next food of the queue, with its numbers and those of its rival
//   usda <words>       the records of the USDA database with these words, or with this number
//   read <url> [words] the text of a source exactly as the checker sees it, around the words
//   drawing            checks daily/drawing.svg and shows it beside the others in daily/drawing.png
//   check              prints OK or every problem of the files in daily/ (exit 1)
//   register           puts them into the site and writes daily/log.json
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { opinions } from './opinion.mjs';
import { check as checkAbout, texts as abouts } from './check-about.mjs';
import { COLORS, drawing, sheet } from './drawing.mjs';
import { official, open, plain, usdaUrl } from './sources.mjs';

const root = new URL('..', import.meta.url).pathname, at = (f) => root + f;
const json = (f) => JSON.parse(readFileSync(at(f), 'utf8')), save = (f, v) => writeFileSync(at(f), JSON.stringify(v, null, 1) + '\n');
const NY = (o) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York', ...o }).format(process.env.NOW ? new Date(process.env.NOW) : new Date());
export const PLAN = [['06', 'food'], ['07', 'food'], ['08', 'news'], ['09', 'guide'], ['10', 'fix']];
const SR = json('data/sr-legacy.json');
/** The Daily Values of the site: { sodium: 2300 }. */
export const DV = Object.fromEntries([...readFileSync(at('src/lib/specs.ts'), 'utf8').matchAll(/key: '(\w+)'.*?dv: ([\d.]+)/g)].map((m) => [m[1], +m[2]]));
/** A record of the USDA database: { fdc, description, n, portions: [[amount, name, grams]] }. */
export const record = (id) => { const r = SR.foods[id]; return r && { fdc: +id, description: r[0], n: Object.fromEntries(SR.keys.map((k, i) => [k, r[1][i]])), portions: r[2] }; };
/** The record of a food of the queue as the site keeps it. Every number comes from the USDA file, none from the writer. */
export const build = (q) => { const r = record(q.fdc); return { id: q.id, name: q.name, many: q.many, group: q.group, state: q.state, serving: q.serving, portions: q.portions, fdc: q.fdc, usda: r.description, n: r.n, words: q.words, notes: [], photo: `/food/${q.id}.svg` }; };
/** The first food of the queue that is not on the site. */
export const nextFood = (queue, foods) => queue.find((q) => !foods.some((c) => c.id === q.id)) ?? null;
/** The ways to write one amount: 13.81 -> 13.81, 13.8, 14 */
const ways = (v) => (v == null ? [] : [v, +v.toFixed(2), +(v + 1e-9).toFixed(1), Math.round(v + 1e-9)].map(String));
const UNIT = Object.fromEntries([...readFileSync(at('src/lib/specs.ts'), 'utf8').matchAll(/key: '(\w+)'.*?unit: '(\w*)'/g)].map((m) => [m[1], m[2]])); UNIT.kcal = 'calories';
/** What can be said of a food of the site: in 100 g, in its portions, as a share of the Daily Value and for each 100 calories. Each number is kept with its unit ("422 mg") and alone. */
export function values(c) {
  const all = new Set(), add = (v, unit) => ways(v).forEach((x) => all.add(x).add(`${x} ${unit}`));
  for (const g of [100, c.serving.g, ...c.portions.map((p) => p.g)]) { add(g, 'g'); for (const [k, v] of Object.entries(c.n)) if (v != null) { add(v * g / 100, UNIT[k]); if (DV[k]) add(Math.round(v * g / DV[k]), '%'); } }
  for (const k of ['protein', 'fiber']) if (c.n.kcal && c.n[k] != null) add(c.n[k] / c.n.kcal * 100, 'g');
  return all;
}
/** The foods that a text names, by name or by id: "a banana", "sweet potatoes". */
export const named = (t, foods) => foods.filter((c) => [c.name, c.id.replace(/-/g, ' '), c.name.replace(/ cheese$/, '')].some((n) => new RegExp(`(?<![a-z])${n.toLowerCase().replace(/s$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(e?s)?(?![a-z])`).test(t.toLowerCase())));
/** The numbers of a text that no quote proves and that are not of the foods it names, in the unit it gives. */
export function unproven(text, foods, known) {
  const own = foods.map(values), t = plain(nameless(text, foods)).replace(/(\d),(?=\d{3}(?!\d))/g, '$1'), out = [];
  for (const [, n, u] of t.matchAll(/(?<![\d.])(\d+(?:\.\d+)?)(?:\s?(%|g\b|mg\b|mcg\b|calories\b))?/g)) { const k = String(+n); if (known.has(k) || free(k) || k === '100' || own.some((v) => v.has(u ? `${k} ${u}` : k))) continue; out.push(u ? `${k} ${u}` : k); }
  return [...new Set(out)];
}

/** The numbers written in a text, without thousands separators: "$30,920 and 1.5L" -> 30920, 1.5 */
export const numbers = (s) => [...plain(s).replace(/(\d),(?=\d{3}(?!\d))/g, '$1').matchAll(/\d+(?:\.\d+)?/g)].map(([n]) => String(+n));
/** A text without the names of the foods and nutrients that carry numbers of their own: 2% milk, 80% lean ground beef, vitamin B12. */
export const nameless = (t, foods) => foods.map((c) => c.name).filter((n) => /\d/.test(n)).reduce((s, n) => s.replaceAll(n, ' ').replaceAll(n.toLowerCase(), ' '), t).replace(/\bB(1|2|3|6|12)\b/g, ' ');
const words = (s) => plain(s).toLowerCase().match(/[a-z0-9$%.']+/g) ?? [];
const runs = (s, n) => { const w = words(s); return new Set(w.slice(0, Math.max(0, w.length - n + 1)).map((_, i) => w.slice(i, i + n).join(' '))); };
const prose = (md) => md.replace(/^---.*?\n---\n/s, '').replace(/\]\([^)]*\)/g, ']').replace(/[#|*[\]>-]/g, ' ');
const pairText = (p) => p.text.flat().join('\n');
const slugOf = (p) => `${p.a}-vs-${p.b}`;
const articles = () => ['news', 'guides'].flatMap((k) => readdirSync(at(`src/content/${k}`)).filter((f) => f.endsWith('.md')).map((f) => { const md = readFileSync(at(`src/content/${k}/${f}`), 'utf8'); return { kind: k, slug: f.slice(0, -3), path: `/${k}/${f.slice(0, -3)}/`, md, head: parse(md.split(/^---$/m)[1]) }; }));
const FILES = ['food.json', 'news.json', 'news.md', 'guide.json', 'guide.md', 'fix.json', 'fix.md', 'about.md', 'drawing.svg', 'drawing.png'];

/** What came out today and the job of this run. */
export function plan(log, date = NY({ dateStyle: 'short' }), hour = NY({ hour: '2-digit' }).slice(0, 2)) {
  const done = log.filter((x) => x.date === date), left = PLAN.map(([h, kind]) => ({ h, kind }));
  for (const x of done) { const i = left.findIndex((s) => s.kind === x.kind); if (i >= 0) left.splice(i, 1); }
  const mine = PLAN.find(([h]) => h === hour);
  if (mine) return { done, job: left.some((s) => s.h === hour) || (mine[1] === 'food' && left.some((s) => s.kind === 'food')) ? mine[1] : null };
  return { done, job: left[0]?.kind ?? null }; // the last run of the day makes up for one that failed
}
/** The page to correct: two foods for each article, the ones never checked first. */
export function nextFix(log, foods, reads) {
  const fixes = log.filter((x) => x.kind === 'fix'), last = (p) => log.filter((x) => x.path === p).at(-1)?.date ?? '';
  const list = fixes.length % 3 === 2 ? reads.map((a) => ({ path: a.path, last: last(a.path) || a.head.date })) : foods.map((c) => ({ path: `/foods/${c.id}/`, last: last(`/foods/${c.id}/`) }));
  return list.sort((a, b) => a.last.localeCompare(b.last))[0].path;
}

/** Opens every source again and looks for each quote in it. A record of the USDA is read from data/sr-legacy.json. Returns the numbers that are proven. */
async function prove(proof, bad) {
  const proven = new Map(), texts = [], good = [];
  if (!Array.isArray(proof) || !proof.length) { bad.push('no proof'); return { proven, texts, good }; }
  await Promise.all(proof.map(async (p, i) => {
    if (p.usda) {
      const r = record(p.usda); if (!r) return bad.push(`proof ${i + 1}: the USDA has no record ${p.usda}. Find it with: usda <words>`);
      if (p.quote || (p.url && p.url !== usdaUrl(p.usda))) return bad.push(`proof ${i + 1}: a USDA proof has only usda, fields and g`);
      p.url = usdaUrl(p.usda); const g = p.g ?? 100;
      if (g !== 100 && !r.portions.some(([a, , w]) => Math.abs(w - g) < 0.01 || Math.abs(w / a - g) < 0.01)) return bad.push(`proof ${i + 1}: no portion of ${r.description} weighs ${g} g`);
      if (!p.fields?.length) return bad.push(`proof ${i + 1}: fields, such as ["kcal", "water"]`);
      good.push(p); ways(g).forEach((x) => proven.set(x, [p]));
      for (const k of p.fields) { if (r.n[k] == null) { bad.push(`proof ${i + 1}: ${r.description} has no ${k}`); continue; } for (const x of [...ways(r.n[k] * g / 100), ...(DV[k] ? [String(Math.round(r.n[k] * g / DV[k]))] : [])]) proven.set(x, [p]); }
      return;
    }
    const q = plain(p.quote ?? '');
    if (q.length < 8 || q.length > 400) return bad.push(`proof ${i + 1}: the quote needs 8 to 400 characters`);
    let page; try { page = await open(p.url); } catch (e) { return bad.push(`proof ${i + 1}: ${p.url} did not open (${e.message}). Use another source`); }
    texts.push(page);
    if (!page.text.toLowerCase().includes(q.toLowerCase())) return bad.push(`proof ${i + 1}: this is not in ${p.url}: "${q.slice(0, 120)}"`);
    good.push(p);
    for (const n of numbers(q)) (proven.get(n) ?? proven.set(n, []).get(n)).push(p);
  }));
  return { proven, texts, good };
}
/** Sums that the text may use: "36445 - 34540 = 1905", with both numbers proven. */
function sums(list, known, bad, extra = new Set()) {
  const has = (x) => known.has(x) || extra.has(x);
  for (const s of list ?? []) {
    const m = String(s).match(/^([\d.]+) ([-+*/]) ([\d.]+) = ([\d.]+)$/); if (!m) { bad.push(`math: write "a - b = c", not "${s}"`); continue; }
    const [, a, o, b, c] = m, r = { '-': a - b, '+': +a + +b, '*': a * b, '/': a / b }[o], places = (c.split('.')[1] ?? '').length;
    if (!has(String(+a)) || !(has(String(+b)) || (['*', '/'].includes(o) && ([100, 1000].includes(+b) || (Number.isInteger(+b) && +b <= 16))))) bad.push(`math: a number of "${s}" is not proven`);
    else if (Math.abs(r - c) > 0.5 / 10 ** places + 1e-9) bad.push(`math: "${s}" is wrong`); else known.add(String(+c));
  }
}
const free = (n) => /^20(2[4-9]|3\d)$/.test(n) || (Number.isInteger(+n) && +n <= 10); // years and small counts
const missing = (text, known) => [...new Set(numbers(text))].filter((n) => !known.has(n) && !free(n));

const STOCK = /\b(delve|game[- ]changer|in today's|look no further|when it comes to|it's worth noting|in conclusion|whether you're|elevate your|navigate the|unlock the (?:power|potential|full|future)|seamless|cutting-edge|boasts|testament to|bustling|ever-evolving|buckle up)\b/i;
function style(name, text, bad) {
  if (/[—–]/.test(text)) bad.push(`${name}: no long dashes`);
  const m = text.match(STOCK); if (m) bad.push(`${name}: stock phrase "${m[0]}"`);
  if (/\b(as an ai|language model|i cannot|lorem)\b/i.test(text) || /\b(TODO|TEST)\b/.test(text)) bad.push(`${name}: text that does not belong on the site`);
}
const MIN_WORDS = 900;
/** Signs of a text that does not read like a person talking to another. */
export function natural(body, bad) {
  const parts = body.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^(#|\||[-*] |\d+\. )/.test(p)), sentences = parts.flatMap((p) => prose(p).split(/(?<=[.?!])\s+(?=[A-Z"$])/)).filter((s) => words(s).length);
  for (const p of parts) if (words(prose(p)).length > 85) bad.push(`tone: paragraph of ${words(prose(p)).length} words, split it: "${p.slice(0, 60)}"`);
  for (const s of sentences) if (words(s).length > 38) bad.push(`tone: sentence of ${words(s).length} words: "${s.slice(0, 80)}"`);
  sentences.forEach((s, i) => { const w = words(s)[0]; if (i > 1 && w === words(sentences[i - 1])[0] && w === words(sentences[i - 2])[0]) bad.push(`tone: three sentences in a row start with "${w}": "${s.slice(0, 60)}"`); });
  const bullets = (body.match(/^\s*([-*]|\d+\.) .*$/gm) ?? []).join(' '); if (words(bullets).length > words(prose(body)).length * 0.35) bad.push('tone: too much in lists, write it as text');
  const heads = [...body.matchAll(/^## (.*)$/gm)].map(([, h]) => h); if (heads.some((h) => /^(introduction|overview|conclusion|summary|final thoughts|key takeaways|the bottom line)$/i.test(h.trim()))) bad.push('tone: a heading must say what its section answers');
}
/** No sentence of ours twice, and nothing copied from a source. */
function original(name, text, others, texts, bad) {
  const mine = runs(text, 9);
  for (const o of others) { const hit = [...runs(o.text, 9)].find((r) => mine.has(r)); if (hit) bad.push(`${name}: also in ${o.name}: "${hit}"`); }
  const long = runs(text, 11);
  for (const { text: t } of texts) { const hit = [...runs(t, 11)].find((r) => long.has(r) && (r.match(/[a-z]{3,}/g) ?? []).length > 6); if (hit) bad.push(`${name}: copied from a source: "${hit}"`); }
}


function checkPair(p, S, foods, bad, others, texts = []) {
  const name = `pair ${slugOf(p)}`, a = foods.find((c) => c.id === p.a), b = foods.find((c) => c.id === p.b);
  if (!a || !b || a === b) return bad.push(`${name}: unknown food`);
  if (Object.keys(p).some((k) => !['a', 'b', 'text'].includes(k)) || !Array.isArray(p.text) || p.text.length < 2 || p.text.length > 4 || p.text.some((x) => x.length !== 2 || x.some((t) => typeof t !== 'string') || x[0].length > 60 || /[<>]|\]\(/.test(x.join('')))) return bad.push(`${name}: only a, b and text, with 2 to 4 sections of ["Heading", "Text"], in plain text`);
  const t = pairText(p), known = new Set();
  for (const k of SR.keys) if (a.n[k] != null && b.n[k] != null) ways(Math.abs(a.n[k] - b.n[k])).forEach((x) => known.add(x));
  for (const n of unproven(t, [a, b], known)) bad.push(`${name}: ${n} is not in the records of the two foods`);
  if (words(t).length < 70) bad.push(`${name}: ${words(t).length} words, at least 70`);
  for (const o of new Set(opinions(t))) bad.push(`${name}: opinion: "${o}"`);
  style(name, t, bad); original(name, t, others, texts, bad);
}
const DATES = (d) => { const x = new Date(`${d}T12:00:00Z`), f = (o) => x.toLocaleDateString('en-US', { timeZone: 'UTC', ...o }), y = d.slice(0, 4), day = +d.slice(8); return [d, `${f({ month: 'long' })} ${day}, ${y}`, `${f({ month: 'short' })} ${day}, ${y}`, `${f({ month: 'short' })}. ${day}, ${y}`, `${day} ${f({ month: 'long' })} ${y}`, `${+d.slice(5, 7)}/${day}/${y}`, `${d.slice(5, 7)}/${d.slice(8)}/${y}`, d.replaceAll('-', '')]; };
async function checkArticle(kind, d, md, S, bad, old) {
  const m = md.match(/^---\n(.*?)\n---\n(.+)$/s); if (!m) { bad.push('article: no front matter'); return { facts: 0 }; }
  let head; try { head = parse(m[1]); } catch (e) { bad.push(`front matter: ${e.message}`); return { facts: 0 }; }
  const { proven, texts } = await prove(d.proof, bad), known = new Set(proven.keys()), body = m[2];
  if (!old) {
    if (!/^[a-z0-9]+(-[a-z0-9]+){2,9}$/.test(d.slug ?? '')) bad.push('slug: 3 to 10 words');
    if (S.reads.some((a) => a.slug === d.slug)) bad.push('slug: this article exists');
    const key = (s) => new Set(words(s).filter((w) => w.length > 3)), t = key(head.title ?? '');
    for (const a of S.reads) { const o = key(a.head.title), same = [...t].filter((w) => o.has(w)).length; if (same / Math.min(t.size, o.size) > 0.7) bad.push(`title: too close to ${a.path}`); }
  }
  if (!(head.title?.length <= 60) || !(head.description?.length >= 90 && head.description.length <= 155)) bad.push('title up to 60 characters, description 90 to 155');
  if (!(head.short?.length >= 2 && head.short.length <= 4)) bad.push('short: 2 to 4 lines');
  for (const id of head.foods ?? []) if (!S.foods.some((x) => x.id === id)) bad.push(`foods: unknown ${id}`);
  if (!head.foods?.length) bad.push('foods: at least one, and the first gives the drawing');
  for (const k of Object.keys(head)) if (!['title', 'description', 'date', 'updated', 'order', 'foods', 'caption', 'types', 'short', 'sources'].includes(k)) bad.push(`front matter: unknown ${k}`);
  Object.values(DV).forEach((v) => known.add(String(v)));
  if (/^# |<[a-z]/im.test(body)) bad.push('body: Markdown only, without the title and without HTML');
  const all = [head.title, head.description, ...(head.short ?? []), prose(md)].join('\n');
  // A number of a food can be used where the text names that food: in its row of a table, or in its section.
  const about = S.foods.filter((c) => head.foods?.includes(c.id) || body.includes(`](/foods/${c.id}/)`));
  sums(d.math, known, bad, new Set(about.flatMap((c) => [...values(c)])));
  const say = (t, foods, where) => unproven(t, foods, known).forEach((n) => bad.push(`${n} (${where}) is in no quote and is not of a food named there`));
  say([head.title, head.description, ...(head.short ?? [])].join('\n'), about, 'title, description or short');
  for (const part of body.split(/^(?=## )/m)) {
    const title = part.match(/^## (.*)/)?.[1] ?? 'opening', rows = part.split('\n').filter((l) => l.startsWith('|')), text = prose(part.split('\n').filter((l) => !l.startsWith('|')).join('\n'));
    say(text, named(text, S.foods), `section "${title}"`); for (const l of rows) say(prose(l), named(prose(l), S.foods), `table of "${title}"`);
  }
  const src = (head.sources ?? []).map((s) => s.url), quoted = new Set(d.proof?.map((p) => p.url));
  for (const u of src) if (!quoted.has(u)) bad.push(`sources: no proof comes from ${u}`);
  for (const u of quoted) if (!src.includes(u)) bad.push(`sources: ${u} is used but not listed`);
  const law = src.filter((u) => /\/CFR-|ecfr\.gov/.test(u)).length, usda = src.filter((u) => u.includes('fdc.nal.usda.gov/food-details/')).length;
  if (src.length > 5 && src.length - law - usda + Math.min(law, 1) + Math.min(usda, 1) > 5) bad.push('sources: the page shows at most 5. USDA records count as one line and sections of the federal code as another: use fewer other pages');
  const hosts = new Set(src.map((u) => new URL(u).hostname.split('.').slice(-2).join('.')));
  if (!d.proof?.some((p) => p.quote && official(p.url)) && hosts.size < 2) bad.push('sources: a page of the US government, or two different sites');
  for (const o of new Set(opinions(all.replace(/excellent source/gi, 'source')))) // the words of the law for 20% of a Daily Value
    bad.push(`opinion: "${o}"`);
  const n = words(prose(body)).length, floor = old ? Math.min(MIN_WORDS, words(prose(old.md)).length * 0.9) : MIN_WORDS, h2 = (body.match(/^## /gm) ?? []).length, links = (body.match(/\]\(\//g) ?? []).length;
  if (n < floor) bad.push(`body: ${n} words, and it needs ${Math.ceil(floor)}. Add facts that help the reader, never padding`);
  if (!old && h2 < 4) bad.push(`body: ${h2} headings, and it needs 4`);
  if (!old) natural(body, bad);
  if (links < 2) bad.push('body: at least 2 links to our pages');
  if (/\]\(\/[^)]*[^/)]\)/.test(body.replace(/\]\(\/compare\/\?[^)]*\)/g, ']'))) bad.push('body: internal links end with a slash');
  if (kind === 'news' && !old) {
    const age = (Date.parse(NY({ dateStyle: 'short' })) - Date.parse(d.happened)) / 864e5;
    if (!(age >= 0 && age <= 21)) bad.push('happened: the day of the news, up to 21 days ago');
    else if (!texts.some((p) => DATES(d.happened).some((x) => p.text.includes(x) || p.raw.includes(x)))) bad.push(`happened: no source shows the date ${d.happened}`);
  }
  style('article', all, bad);
  const text = (t) => prose(t.replace(/^\|.*$/gm, '')); // rows of a table repeat names and portions
  original('article', text(md), [...S.reads.filter((a) => a.path !== old?.path).map((a) => ({ name: a.path, text: text(a.md) })), ...S.pairs.map((p) => ({ name: slugOf(p), text: pairText(p) }))], texts, bad);
  return { head, facts: d.proof?.length ?? 0 };
}

const have = (f) => existsSync(at(`daily/${f}`));
const putAbout = (list) => list.forEach((x) => writeFileSync(at(`src/content/about/${x.id}.md`), x.md));
const saidOf = (md) => parse(md?.match(/^---\n(.*?)\n---\n/s)?.[1] ?? '')?.said ?? [];
/** The texts of the food pages after this job. Returns the ones that are new or edited. */
function aboutAfter(d, foods, bad, proven, fresh) {
  const now = abouts(), next = now.map((x) => ({ ...x }));
  if (fresh) { if (!have('about.md')) bad.push('about: daily/about.md is missing'); else next.push({ id: fresh, md: readFileSync(at('daily/about.md'), 'utf8') }); }
  for (const e of d.about ?? []) {
    const x = next.find((y) => y.id === e.id), n = x && e.old ? x.md.split(e.old).length - 1 : 0;
    if (n !== 1) bad.push(`about: the "old" words must be in the text of ${e.id} exactly once, and they are there ${n} times`); else x.md = x.md.replace(e.old, () => e.new);
  }
  for (const b of checkAbout(next, foods)) bad.push(`about: ${b}`);
  const edited = next.filter((x) => x.md !== now.find((y) => y.id === x.id)?.md);
  for (const x of edited) {
    // "said" lets a text use a number that is in no record. From the robot it needs a quote.
    const old = saidOf(now.find((y) => y.id === x.id)?.md); for (const v of saidOf(x.md)) if (!old.includes(v) && !proven.has(String(+v))) bad.push(`about: ${x.id}: ${v} is in "said" but in no quote`);
    if (/<[a-z]|\]\(http/i.test(x.md)) bad.push(`about: ${x.id}: plain Markdown only, without HTML or links to other sites`);
    style(`about ${x.id}`, x.md.replace(/^---\n.*?\n---\n/s, ''), bad);
  }
  return edited;
}
/** Checks what is in daily/. Returns the job, ready to be put into the site. */
async function check() {
  const S = { foods: json('src/data/foods.json'), pairs: json('src/data/pairs.json'), queue: json('data/queue.json'), reads: articles(), log: json('daily/log.json') }, bad = [];
  const kinds = ['food', 'news', 'guide', 'fix'].filter((k) => have(`${k}.json`)); let job = {};
  if (kinds.length !== 1) return { bad: [`daily/ must hold exactly one job, and it holds: ${kinds.join(', ') || 'nothing'}`] };
  const kind = kinds[0]; let d; try { d = json(`daily/${kind}.json`); } catch (e) { return { bad: [`daily/${kind}.json: ${e.message}`] }; }
  const prior = S.pairs.map((p) => ({ name: slugOf(p), text: pairText(p) }));
  if (kind === 'food') {
    const q = nextFood(S.queue, S.foods); if (!q) return { bad: ['food: the queue is over'] };
    if (d.id !== q.id) return { bad: [`food: the next one of the queue is ${q.id}`] };
    for (const k of Object.keys(d)) if (!['id', 'tint', 'pairs', 'proof'].includes(k)) bad.push(`food: unknown ${k}. The numbers come from the USDA file`);
    const c = build(q), foods = [...S.foods, c], { proven, texts, good } = await prove(d.proof, bad);
    if (!good.some((p) => p.quote && official(p.url))) bad.push('proof: at least one quote from a page of the US government about this food, for what the text says besides its numbers');
    if (!d.pairs?.length || d.pairs.length > 2) bad.push('pairs: one or two comparisons with foods of the site');
    for (const p of d.pairs ?? []) {
      if (![p.a, p.b].includes(c.id)) bad.push('pairs: the new food must be in it');
      if (S.pairs.some((x) => [x.a, x.b].sort().join() === [p.a, p.b].sort().join())) bad.push(`pairs: ${slugOf(p)} exists`);
      checkPair(p, S, foods, bad, prior, texts);
    }
    if (d.pairs?.length === 2) original('pairs', pairText(d.pairs[0]), [{ name: 'the other pair', text: pairText(d.pairs[1]) }], [], bad);
    const svg = have('drawing.svg') ? readFileSync(at('daily/drawing.svg'), 'utf8').trim() + '\n' : ''; if (!svg) bad.push('drawing: daily/drawing.svg is missing'); else bad.push(...await drawing(svg, d.tint));
    const about = aboutAfter(d, foods, bad, proven, c.id);
    for (const x of about) original('about', prose(x.md), [], texts, bad);
    const facts = Object.values(c.n).filter((v) => v != null).length + good.length;
    job = { kind, facts, path: `/foods/${c.id}/`, title: c.name, proof: [...d.proof ?? [], { url: usdaUrl(c.fdc) }], changed: true, new: true, what: [`Comparado com ${(d.pairs ?? []).map((p) => S.foods.find((x) => x.id === (p.a === c.id ? p.b : p.a))?.name).join(' e ')}`], images: [c.id, ...(d.pairs ?? []).map(slugOf)],
      put() {
        const u = json('data/usda.json'), r = record(c.fdc), tints = readFileSync(at('src/lib/tints.ts'), 'utf8');
        u[c.fdc] = { description: r.description, n: Object.fromEntries(Object.entries(r.n).filter(([, v]) => v != null)), portions: r.portions.map(([a, , w]) => w / a) }; save('data/usda.json', u);
        save('src/data/foods.json', foods); save('src/data/pairs.json', [...S.pairs, ...d.pairs]); putAbout(about);
        writeFileSync(at(`public/food/${c.id}.svg`), svg); writeFileSync(at('src/lib/tints.ts'), tints.replace(/\n};\s*$/, `\n  '${c.id}': ${d.tint},\n};\n`));
      } };
  } else if (kind !== 'fix') {
    if (!have(`${kind}.md`)) return { bad: [`no daily/${kind}.md`] };
    const md = readFileSync(at(`daily/${kind}.md`), 'utf8'), dir = kind === 'news' ? 'news' : 'guides', { head, facts } = await checkArticle(kind, d, md, S, bad);
    job = { kind, facts, path: `/${dir}/${d.slug}/`, title: head?.title, proof: d.proof, changed: true, new: true, what: [], images: [`${dir}-${d.slug}`],
      put() { const day = NY({ dateStyle: 'short' }); writeFileSync(at(`src/content/${dir}/${d.slug}.md`), md.replace(/^---\n(.*?)\n---\n/s, (_, h) => `---\n${h.split('\n').filter((l) => !/^(date|updated|order):/.test(l)).join('\n')}\ndate: "${day}"\n---\n`)); } };
  } else {
    const want = nextFix(S.log, S.foods, S.reads);
    if (d.path !== want) return { bad: [`fix: the page of today is ${want}`] };
    if (!Array.isArray(d.what) || (!d.what.length && d.changed)) bad.push('what: one short line in Portuguese for each correction');
    const food = S.foods.find((c) => `/foods/${c.id}/` === d.path);
    if (food) {
      if (d.set) bad.push('fix: the numbers of a food come from the USDA file and are compared with it in every build. There is no "set"');
      const { proven, texts, good } = await prove(d.proof, bad); if (good.filter((p) => p.quote).length < 2) bad.push('proof: at least two quotes for what the page says besides its numbers');
      // The record itself, number by number, against the USDA file.
      const r = record(food.fdc), wrong = SR.keys.filter((k) => (food.n[k] ?? null) !== r.n[k] && !(food.n[k] != null && r.n[k] != null && Math.abs(food.n[k] - r.n[k]) <= 0.0051 * Math.max(1, r.n[k]))); if (wrong.length) bad.push(`fix: the record differs from the USDA in ${wrong.join(', ')}. Say it in the report`);
      const pairs = S.pairs.map((p) => d.pairs?.find((x) => slugOf(x) === slugOf(p)) ?? p);
      for (const p of d.pairs ?? []) { if (!S.pairs.some((x) => slugOf(x) === slugOf(p)) || ![p.a, p.b].includes(food.id)) bad.push(`pairs: ${slugOf(p)} is not a comparison of this food`); else checkPair(p, S, S.foods, bad, prior.filter((o) => o.name !== slugOf(p)), texts); }
      const about = aboutAfter(d, S.foods, bad, proven), changed = about.length > 0 || JSON.stringify(pairs) !== JSON.stringify(S.pairs);
      if (Boolean(d.changed) !== changed) bad.push(`fix: "changed" says ${d.changed}, but the texts ${changed ? 'changed' : 'are the same'}`);
      job = { kind, facts: SR.keys.filter((k) => food.n[k] != null).length + good.length, path: d.path, title: food.name, proof: [...d.proof ?? [], { url: usdaUrl(food.fdc) }], changed, what: d.what ?? [], images: [], put() { if (!changed) return; save('src/data/pairs.json', pairs); putAbout(about); } };
    } else {
      const a = S.reads.find((x) => x.path === d.path), md = have('fix.md') ? readFileSync(at('daily/fix.md'), 'utf8') : a.md, changed = prose(md).trim() !== prose(a.md).trim() || JSON.stringify(parse(md.split(/^---$/m)[1])?.short) !== JSON.stringify(a.head.short);
      const { head, facts } = await checkArticle(a.kind === 'news' ? 'news' : 'guide', d, md, S, bad, a);
      if (Boolean(d.changed) !== changed) bad.push(`fix: "changed" says ${d.changed}, but the text ${changed ? 'changed' : 'is the same'}`);
      job = { kind, facts, path: d.path, title: head?.title, proof: d.proof, changed, what: d.what ?? [], images: head?.title !== a.head.title ? [`${a.kind}-${a.slug}`] : [],
        put() { if (!changed) return; const day = NY({ dateStyle: 'short' }), keep = a.md.match(/^(date|order):.*$/gm); writeFileSync(at(`src/content/${a.kind}/${a.slug}.md`), md.replace(/^---\n(.*?)\n---\n/s, (_, h) => `---\n${h.split('\n').filter((l) => !/^(date|updated|order):/.test(l)).join('\n')}\n${keep.join('\n')}\n${day > a.head.date ? `updated: "${day}"\n` : ''}---\n`)); } };
    }
  }
  return { bad: [...new Set(bad)], job, log: S.log };
}

/** A record in one line for the writer. */
const row = (r) => `${r.fdc} ${r.description}\n    100 g: ${Object.entries(r.n).filter(([, v]) => v != null).map(([k, v]) => `${k} ${v}`).join(', ')}\n    portions: ${r.portions.map(([a, n, w]) => `${a} ${n} = ${w} g`).join('; ') || 'none'}`;
const [cmd, ...args] = process.argv[1]?.endsWith('daily.mjs') ? process.argv.slice(2) : [];
if (cmd === 'today') { const p = plan(json('daily/log.json')); console.log(`New York: ${NY({ dateStyle: 'short', timeStyle: 'short' })}`); p.done.forEach((x) => console.log(`done: ${x.kind} ${x.path}`)); console.log(p.job ? `JOB OF THIS RUN: ${p.job}` : 'NOTHING TO DO: this run is already covered'); }
else if (cmd === 'next') console.log(nextFix(json('daily/log.json'), json('src/data/foods.json'), articles()));
else if (cmd === 'food') {
  const foods = json('src/data/foods.json'), q = nextFood(json('data/queue.json'), foods); if (!q) console.log('THE QUEUE IS OVER');
  else { const c = build(q), show = (x) => { console.log(`${x.id} (${x.name}, ${x.group}, ${x.state}), 100 g:`); for (const k of SR.keys) if (x.n[k] != null) console.log(`  ${k} ${x.n[k]}${DV[k] ? ` = ${Math.round(x.n[k] / DV[k] * 100)}% of the Daily Value` : ''}`); console.log(`  portions: ${[x.serving, ...x.portions].map((p) => `${p.label} = ${p.g} g`).join('; ')}`); };
    console.log(`NEXT FOOD: ${q.id}\nUSDA record ${q.fdc}: ${c.usda}`); show(c); const v = foods.find((x) => x.id === q.rival); console.log(v ? '\nSUGGESTED RIVAL' : `\nThe suggested rival, ${q.rival}, is not on the site yet: choose another one of the same type`); if (v) show(v);
    console.log(`\nSame type on the site: ${foods.filter((x) => x.group === q.group).map((x) => x.id).join(', ')}\nTints: ${Object.keys(COLORS).join(', ')}`); }
}
else if (cmd === 'usda') { const q = args.join(' ').toLowerCase().split(/\s+/), hit = record(args[0]) ? [args[0]] : Object.keys(SR.foods).filter((i) => q.every((w) => SR.foods[i][0].toLowerCase().includes(w))).sort((a, b) => SR.foods[a][0].length - SR.foods[b][0].length); console.log(`${hit.length} records${hit.length > 12 ? ', the 12 with the shortest names' : ''}`); hit.slice(0, 12).forEach((i) => console.log(row(record(i)))); }
else if (cmd === 'read') { const { text } = await open(args[0]); console.log(`${text.length} characters`); if (args.length < 2) console.log(text.slice(0, 6000)); for (const w of args.slice(1)) { let i = -1, n = 0; while ((i = text.toLowerCase().indexOf(w.toLowerCase(), i + 1)) >= 0 && n++ < 6) console.log(`[${w}] ...${text.slice(Math.max(0, i - 160), i + 240)}...`); if (!n) console.log(`[${w}] not in the text of the page`); } }
else if (cmd === 'drawing') {
  const d = json('daily/food.json'), svg = readFileSync(at('daily/drawing.svg'), 'utf8').trim(), bad = await drawing(svg, d.tint), foods = json('src/data/foods.json'), q = nextFood(json('data/queue.json'), foods), same = foods.filter((c) => c.group === q.group).map((c) => c.id);
  if (bad.length) console.log(bad.join('\n')); if (COLORS[d.tint]) { writeFileSync(at('daily/drawing.png'), await sheet(svg, d.tint, [q.rival, ...same.filter((x) => x !== q.rival)].filter((id) => foods.some((c) => c.id === id)))); console.log('Now look at daily/drawing.png: yours is the large one, drawings of the site are below it'); }
  if (bad.length) process.exit(1);
}
else if (cmd === 'check' || cmd === 'register') {
  const { bad, job, log } = await check();
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  if (cmd === 'check') console.log(`OK: ${job.kind} ${job.path}, ${job.facts} facts confirmed at the source`);
  else {
    job.put(); const now = new Date();
    save('daily/log.json', [...log, { t: now.toISOString(), date: NY({ dateStyle: 'short' }), kind: job.kind, path: job.path, title: job.title, new: Boolean(job.new), changed: job.changed, facts: job.facts, what: job.what, sources: [...new Set(job.proof.map((p) => p.url))] }]);
    FILES.forEach((f) => rmSync(at(`daily/${f}`), { force: true })); writeFileSync(at('daily/images.txt'), job.images.join('\n')); console.log(job.path);
  }
}
