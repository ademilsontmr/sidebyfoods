// The first six: they set the style for the rest.
import { bowlOf, clip, dice, ground, line, r1, spread } from './kit.mjs';
export const art = {};
{ // Apple
  const body = 'M300 136C272 102 190 98 168 176C148 250 200 356 254 358C276 359 284 349 300 349C316 349 324 359 346 358C400 356 452 250 432 176C410 98 328 102 300 136Z';
  art.apple = ground(300, 358, 118) + `<path d="${body}" fill="#c9283e"/>` + clip('a', body, `<path d="${body}" transform="translate(-30 -10)" fill="#e8465a"/><path d="M230 104h64v60h-64zM210 330a54 28 0 1 0 108 0a54 28 0 1 0 -108 0z" fill="#e8465a"/>`)
    + line('M203 178C193 208 197 240 211 268', '#ff9aa2', 15) + line('M222 296L227 303', '#ff9aa2', 15)
    + '<path d="M258 139C276 158 324 158 342 139C326 131 312 128 300 136C288 128 274 131 258 139Z" fill="#a51c31"/>'
    + line('M300 146C299 116 306 92 322 72', '#6e4327', 13) + '<path d="M312 112C322 64 372 44 424 58C410 104 362 128 312 112Z" fill="#4fa553"/><path d="M312 112C346 96 384 78 424 58C410 104 362 128 312 112Z" fill="#3a8a45"/>';
}
{ // Avocado: a whole one behind, a half in front
  const pear = 'M0 -150C40 -150 56 -108 72 -62C90 -18 116 10 116 58C116 118 64 154 0 154C-64 154 -116 118 -116 58C-116 10 -90 -18 -72 -62C-56 -108 -40 -150 0 -150Z';
  art.avocado = ground(306, 358, 190)
    + `<g transform="translate(396 212) rotate(20) scale(.93)"><path d="${pear}" fill="#25502f"/>${clip('b', pear, `<path d="${pear}" transform="translate(-24 -8)" fill="#34693d"/>`)}${line('M-40 -76C-52 -44 -72 -20 -80 14', '#5b9159', 13)}<path d="M-13 -146L-9 -164L9 -164L13 -146Z" fill="#7a5230"/></g>`
    + `<g transform="translate(226 206) rotate(-10)"><path d="${pear}" fill="#2c5c36"/><path d="${pear}" transform="translate(0 0) scale(.91 .93)" fill="#a9cb5c"/><path d="${pear}" transform="translate(0 1) scale(.8 .85)" fill="#eef0a8"/><circle cx="0" cy="60" r="57" fill="#d9db84"/><circle cx="0" cy="58" r="50" fill="#7c4a2a"/><path d="M-50 58A50 50 0 0 1 34 21A56 56 0 0 0 -28 99A50 50 0 0 1 -50 58Z" fill="#9c6239"/>${line('M-27 40C-22 30 -14 24 -5 22', '#cf9a69', 9)}</g>`;
}
{ // Egg: hard-boiled, one whole and one half, no shell
  const egg = 'M0 -128C54 -128 98 -46 98 22C98 82 56 118 0 118C-56 118 -98 82 -98 22C-98 -46 -54 -128 0 -128Z';
  art.egg = ground(304, 350, 190)
    + `<g transform="translate(398 226) rotate(16)"><path d="${egg}" fill="#d5dfec"/>${clip('d', egg, `<path d="${egg}" transform="translate(-24 -6)" fill="#f3f6fb"/>`)}${line('M-56 -28C-50 -54 -38 -74 -24 -88', '#fff', 13)}</g>`
    + `<g transform="translate(222 222) rotate(-12)"><path d="${egg}" transform="translate(9 7)" fill="#c6d2e3"/><path d="${egg}" fill="#fff"/><circle cx="0" cy="26" r="59" fill="#f0a51e"/><circle cx="-3" cy="23" r="54" fill="#ffc53d"/>${line('M-34 14C-30 0 -20 -9 -7 -13', '#ffe39a', 10)}</g>`;
}
art['white-rice'] = bowlOf(7, { colors: ['#2f74d6', '#1f5fbf', '#7fb0f2'], heap: '#ffffff', tones: ['#e3e9f1', '#d2dbe7', '#f0f3f8'], len: 17, w: 9 });
art['brown-rice'] = bowlOf(12, { colors: ['#d9663f', '#b84d2b', '#f3a283'], heap: '#e2bd87', tones: ['#c99a5c', '#b98548', '#efd3a6'], len: 17, w: 9 });
{ // Ground beef: two broiled patties
  const rnd = dice(21);
  const patty = (cx, cy, k, id, { side = '#52291b', crumb = '#7a4430', face: top = '#8a4e35', dark = '#6d3a27', pale = '#a9694b', bars = '#46210f', shine = '#c98d6c', fat = '' } = {}) => {
    const N = 26, ring = (rx, ry, wob) => [...Array(N)].map((_, i) => { const a = (i / N) * 2 * Math.PI, w = 1 + (rnd() - .5) * wob; return [Math.cos(a) * rx * w, Math.sin(a) * ry * w]; });
    const smooth = (p) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p.at(-1), p[0]); return `M${s.map(r1).join(' ')}` + p.map((q, i) => { const e = m(q, p[(i + 1) % p.length]); return `Q${q.map(r1).join(' ')} ${e.map(r1).join(' ')}`; }).join('') + 'Z'; };
    const p = ring(158, 66, .07), face = smooth(p), dots = [[], []];
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * .88; dots[i % 2].push(`M${r1(Math.cos(a) * 158 * d)} ${r1(Math.sin(a) * 66 * d)}l${r1(6 + rnd() * 12)} ${r1(rnd() * 8 - 4)}`); }
    return `<g transform="translate(${cx} ${cy}) scale(${k})"><g fill="${side}"><path id="${id}s" d="${face}" transform="translate(0 46)"/>${[...Array(11)].map((_, i) => -4 * (i + 1)).map((y) => `<use href="#${id}s" y="${y}"/>`).join('')}</g>${line('M-128 58l10 4M-84 78l14 3M-24 90l16 0M40 88l14 -2M92 74l12 -4M130 54l6 -5', crumb, 9)}<path d="${face}" fill="${top}"/>${clip(id, face, `<g>${line(dots[0].join(''), dark, 11)}${line(dots[1].join(''), pale, 10)}${line('M-150 30L-50 -80M-84 62L46 -80M0 78L130 -66M84 78L170 -20', bars, 13)}${fat && line(spread(cx, 74, 34, (x, y) => `M${x} ${y}l9 2`, [-140, 150, -56, 60]), fat, 8)}</g>`)}${line('M-132 -22C-112 -42 -84 -52 -56 -56', shine, 8)}</g>`;
  };
  art['ground-beef'] = ground(300, 344, 188, 15) + patty(344, 164, .86, 'e', { fat: '#c79274' }) + patty(268, 238, 1, 'f', { fat: '#d3a184' });
  const lean = { side: '#3f1d17', crumb: '#64332a', face: '#73392d', dark: '#592a22', pale: '#8d4d3e', bars: '#32140e', shine: '#b57562' };
  art['lean-ground-beef'] = ground(300, 330, 200, 15) + patty(300, 208, 1.24, 'h', lean);
}
