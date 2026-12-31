// The tools every drawing shares. One style: flat colors, a darker tone for the shade, a lighter one for the light, no gradients, no outlines.
export const r1 = (n) => +n.toFixed(1);
/** The same "random" numbers on every run, so a picture only changes when its drawing does. */
export const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const ground = (cx, cy, rx, ry = 13) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0b2d5b" opacity=".13"/>`;
export const line = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
export const fill = (d, color, more = '') => `<path d="${d}" fill="${color}"${more}/>`;
export const clip = (id, d, inside) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`;
export const g = (move, inside) => `<g transform="${move}">${inside}</g>`;
export const oval = (cx, cy, rx, ry = rx) => `M${r1(cx - rx)} ${r1(cy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
let n = 0; const id = () => `k${n++}`; export const restart = () => { n = 0; };
/** A shape lit from the left: the dark tone stays on the right edge. */
export const solid = (d, light, dark, dx = -22, dy = -8, inside = '') => fill(d, dark) + clip(id(), d, fill(d, light, ` transform="translate(${dx} ${dy})"`) + inside);
export const within = (d, inside) => clip(id(), d, inside);
/** A leaf from 0,0 to the right, two tones. */
export const leaf = (len, wide, light = '#4fa553', dark = '#3a8a45') => fill(`M0 0C${r1(len * .25)} ${-wide} ${r1(len * .75)} ${-wide} ${len} 0C${r1(len * .75)} ${wide} ${r1(len * .25)} ${wide} 0 0Z`, light) + fill(`M0 0L${len} 0C${r1(len * .75)} ${wide} ${r1(len * .25)} ${wide} 0 0Z`, dark);
/** A closed soft line through the points. */
export const soft = (p) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p.at(-1), p[0]); return `M${s.map(r1).join(' ')}` + p.map((q, i) => { const e = m(q, p[(i + 1) % p.length]); return `Q${q.map(r1).join(' ')} ${e.map(r1).join(' ')}`; }).join('') + 'Z'; };
/** A bowl with whatever is heaped in it. `flat` fills it only to the rim. */
export const DOME = 'M134 254L132 226C124 130 212 86 300 86C388 86 476 130 468 226L466 254Z', LOW = 'M126 254L122 214C140 176 220 164 300 164C380 164 460 176 478 214L474 254Z';
export const bowl = ([body, shade, band], inside, dome = DOME, heap = '#fff') => ground(300, 360, 120) + `<ellipse cx="300" cy="212" rx="186" ry="34" fill="${shade}"/>` + clip('bowl', dome, fill(dome, heap) + inside)
  + `<path d="M114 212C120 236 200 246 300 246C400 246 480 236 486 212C486 296 420 348 372 354L228 354C180 348 114 296 114 212Z" fill="${body}"/><path d="M486 212C486 296 420 348 372 354L316 354C390 336 434 296 444 234C470 228 484 221 486 212Z" fill="${shade}"/>` + line('M136 262C146 290 164 312 186 326', band, 11);
/** Spots spread evenly over a heap: calls draw(x, y, dice) for each, from the back to the front. */
export const spread = (seed, dx, dy, draw, [x0, x1, y0, y1] = [130, 472, 84, 256], jitter = .8) => { const rnd = dice(seed); let s = '', odd = 0; for (let y = y0; y < y1; y += dy, odd ^= 1) for (let x = x0 + odd * dx / 2; x < x1; x += dx) s += draw(r1(x + (rnd() - .5) * dx * jitter), r1(y + (rnd() - .5) * dy * jitter), rnd); return s; };
/** Rice: each grain is one short round line, so hundreds of them stay small. */
export const bowlOf = (seed, { colors, heap, tones, len, w }) => {
  const parts = tones.map(() => []);
  spread(seed, 19, 12, (x, y, rnd) => { const a = rnd() * Math.PI, k = Math.floor(rnd() * tones.length); parts[k].push(`M${x} ${y}l${r1(Math.cos(a) * len)} ${r1(Math.sin(a) * len)}`); return ''; });
  return bowl(colors, tones.map((t, i) => line(parts[i].join(''), t, w)).join(''), DOME, heap);
};
