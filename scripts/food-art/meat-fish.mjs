import { dice, fill, g, ground, leaf, line, oval, r1, soft, solid, spread, within } from './kit.mjs';
export const art = {};
const TAU = Math.PI * 2;
const plate = (c = '#ffffff', d = '#c9d6ea', y = 292) => ground(300, y + 54, 200) + fill(oval(300, y + 12, 246, 58), d) + fill(oval(300, y, 246, 58), c) + fill(oval(300, y + 1, 196, 41), '#e6edf8') + fill(oval(300, y + 4, 194, 39), c);
const sprig = (x, y, a, k = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${k})`, line('M0 0L96 0', '#2f7a3f', 5) + [10, 28, 46, 64, 82].map((x) => g(`translate(${x} 0) rotate(-48)`, leaf(26, 7, '#5cb560', '#46a055')) + g(`translate(${x} 0) rotate(48)`, leaf(26, 7, '#46a055', '#3a8a45'))).join('') + g('translate(94 0)', leaf(24, 7)));
{ // Chicken breast: roasted, three slices cut from the thick end
  const breast = 'M0 -58C74 -92 186 -78 226 -18C248 24 214 66 140 74C62 84 -30 78 -56 36C-76 0 -48 -38 0 -58Z';
  const cut = (x, y, k) => g(`translate(${x} ${y}) rotate(-8) scale(${k})`, fill('M12 -56C46 -54 62 -20 56 18C52 46 32 62 6 60C-24 58 -36 26 -30 -10C-26 -38 -10 -58 12 -56Z', '#b56c2a') + fill('M0 -56C34 -54 50 -20 44 18C40 46 20 62 -6 60C-36 58 -48 26 -42 -10C-38 -38 -22 -58 0 -56Z', '#d9913f') + fill('M0 -46C26 -44 40 -16 35 16C31 38 16 52 -6 50C-28 48 -38 22 -33 -8C-29 -32 -18 -48 0 -46Z', '#fff3df') + line('M-14 -20C-6 -14 6 -14 16 -20M-20 4C-8 10 8 10 22 2M-14 28C-4 32 8 32 18 26', '#ecd7b4', 6));
  art['chicken-breast'] = plate() + g('translate(290 214)', solid(breast, '#e5a04c', '#bd7630', -12, -16, line('M40 -80L96 80M96 -92L152 80M150 -84L204 70', '#a35f22', 11) + line('M-4 -44C20 -56 40 -62 62 -64', '#f7cd8d', 10))) + cut(256, 232, .98) + cut(196, 246, .98) + cut(134, 258, .98) + sprig(400, 302, -8, .9);
}
{ // Chicken thigh: no bone, folded and darker than the breast
  const thigh = 'M-112 6C-120 -44 -78 -84 -22 -84C10 -98 66 -90 94 -58C126 -34 130 20 102 48C80 78 26 80 -6 68C-52 84 -106 60 -112 6Z';
  const one = (l, d, s) => solid(thigh, l, d, -8, -16, fill('M-22 -84C22 -60 34 -10 6 68C-20 40 -30 -30 -22 -84Z', d, ' opacity=".45"') + line('M-84 -8C-70 10 -62 30 -64 48M-62 -46C-46 -26 -38 -6 -38 14M40 -58C58 -40 66 -16 62 8M74 -40C90 -22 96 -4 92 16M34 14C42 28 42 40 36 52', d, 7) + line('M-54 -62C-24 -72 -4 -70 6 -62', s, 9)) + line('M-92 -20C-90 -40 -78 -54 -62 -62', '#f3c68f', 10);
  art['chicken-thigh'] = plate('#f3f6fb', '#c3d0e4') + g('translate(386 210) rotate(12) scale(.98)', one('#c47433', '#96511f', '#dc9450')) + g('translate(224 236) rotate(-8) scale(1.16)', one('#d98a41', '#a9622a', '#eeae6c')) + sprig(352, 308, -4, .86);
}
{ // Turkey breast: a fan of slices
  const s = 'M0 -92C54 -92 92 -58 92 -6C92 48 56 84 0 84C-56 84 -92 48 -92 -6C-92 -58 -54 -92 0 -92Z';
  const one = (x, y, a, i) => g(`translate(${x} ${y}) rotate(${a})`, fill(s, '#a86427', ' transform="translate(9 5)"') + fill(s, '#cf8a45') + `<g transform="scale(.9 .89)">${fill(s, i % 2 ? '#f7dcc2' : '#fce7d2')}</g>` + line('M-50 -36C-20 -52 20 -52 50 -34M-62 -4C-24 -18 24 -18 62 -2M-50 30C-20 18 20 18 50 32', i % 2 ? '#e3bd9b' : '#eccbad', 7));
  art['turkey-breast'] = plate() + [[424, 212, 20], [366, 202, 12], [306, 200, 3], [246, 206, -6], [186, 220, -15]].map(([x, y, a], i) => one(x, y, a, i)).join('') + g('translate(414 312) rotate(-12)', leaf(74, 18)) + g('translate(412 314) rotate(-160)', leaf(50, 14, '#5cb560', '#3f944a'));
}
{ // Bacon: wavy strips
  const wave = (y, h, amp = 17) => { const x = [-210, -140, -70, 0, 70, 140, 210], e = (dy) => x.slice(1).map((a, i) => { const p = x[i], s = i % 2 ? 1 : -1; return [`C${p + 24} ${dy + s * amp} ${a - 24} ${dy + s * amp} ${a} ${dy}`, `C${a - 24} ${dy + s * amp} ${p + 24} ${dy + s * amp} ${p} ${dy}`]; }), t = e(y), b = e(y + h); return `M-210 ${y}${t.map((q) => q[0]).join('')}L210 ${y + h}${b.reverse().map((q) => q[1]).join('')}Z`; };
  const strip = fill(wave(-38, 84), '#6e1f1b') + fill(wave(-42, 80), '#b93a30') + fill(wave(-42, 13), '#f0b48c') + fill(wave(-12, 17), '#f7cfa9') + fill(wave(16, 9), '#eaa87f') + line('M-186 -22L-150 -34M-90 -10L-60 -4M20 -34L56 -30M110 -8L140 0M-110 34L-80 28M40 30L70 38', '#8f2821', 6);
  art.bacon = ground(300, 344, 206) + g('translate(312 116) rotate(-7)', strip) + g('translate(294 202) rotate(-3)', strip) + g('translate(304 288) rotate(-6)', strip);
}
{ // Salmon and cod: a fillet, thick on the left and thin on the right. Salmon keeps its skin below
  const top = 'M84 214C96 156 176 120 280 118C382 116 474 138 520 184C532 200 524 214 502 220C420 246 330 268 226 276C146 282 88 262 84 214Z';
  const side = 'M84 214C88 262 146 282 226 276C330 268 420 246 502 220C524 214 532 200 520 184L524 206C530 226 520 238 500 244C420 276 330 312 226 324C140 332 86 306 84 258Z';
  const b = (a, c, d, e) => (t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * c[i] + 3 * (1 - t) * t * t * d[i] + t ** 3 * e[i]), near = b([226, 276], [330, 268], [420, 246], [502, 220]), end = b([84, 214], [88, 262], [146, 282], [226, 276]);
  // Each white line is a V lying on its side, as in the real muscle, and goes on down the cut side.
  const lines = (c, w) => [end(.62), end(.93), near(.17), near(.36), near(.55), near(.74), near(.9)].map(([x, y]) => line(`M${r1(x + 40)} ${r1(y - 172)}C${r1(x + 34)} ${r1(y - 120)} ${r1(x + 62)} ${r1(y - 104)} ${r1(x + 66)} ${r1(y - 84)}C${r1(x + 58)} ${r1(y - 50)} ${r1(x + 14)} ${r1(y - 30)} ${r1(x)} ${r1(y)}L${r1(x - 8)} ${r1(y + 70)}`, c, w)).join('');
  art.salmon = ground(304, 334, 206, 14) + fill(side, '#5d6b7c', ' transform="translate(0 11)"') + fill(side, '#e8683f') + fill(top, '#ff9069') + within(`${top}${side}`, lines('#ffd0b5', 7)) + line('M112 204C124 176 152 156 186 146', '#ffe3d4', 10) + sprig(286, 206, -14, 1.1);
  const wedge = [...Array(8)].map((_, i) => { const a = i / 8 * TAU, b = a + TAU / 8, q = (z, r) => `${r1(Math.cos(z) * r)} ${r1(Math.sin(z) * r)}`; return `M${q((a + b) / 2, 9)}L${q(a + .11, 44)}A44 44 0 0 1 ${q(b - .11, 44)}Z`; }).join('');
  art.cod = ground(304, 326, 206, 14) + fill(side, '#d3ccb8') + fill(top, '#fffdf6') + within(side, line('M84 214C88 262 146 282 226 276C330 268 420 246 502 220C524 214 532 200 520 184', '#e6b566', 12)) + fill(top, '#fffdf6') + within(`${top}${side}`, lines('#ddd4bd', 9)) + within(top, line('M150 168l22 -10M210 236l24 0M250 150l24 -4M330 232l22 -5M356 142l24 2M440 196l20 -6M130 218l16 6M400 214l14 -4', '#edc27a', 9)) + sprig(238, 206, -14, 1.05) + g('translate(448 268)', fill(oval(3, 4, 60), '#d9b21c') + fill(oval(0, 0, 60), '#ffd93b') + fill(oval(0, 0, 53), '#fffbe0') + `<path d="${wedge}" fill="#ffe567" stroke="#ffe567" stroke-width="4" stroke-linejoin="round"/>`);
}
{ // Tuna: an open can
  const flakes = spread(4, 50, 20, (x, y, r) => g(`translate(${x} ${y}) rotate(${r1(r() * 60 - 30)})`, fill('M-30 4C-26 -12 4 -18 28 -8C34 0 24 12 6 13C-12 15 -28 12 -30 4Z', ['#efc4a8', '#e5b093', '#f7d8c2'][Math.floor(r() * 3)]) + line('M-16 2C-4 -4 8 -4 18 -1', '#cf9676', 3.5)), [120, 480, 152, 236]);
  art.tuna = ground(300, 356, 196) + g('translate(392 104) rotate(16)', fill(oval(6, 5, 128, 50), '#8c9bb0') + fill(oval(0, 0, 128, 50), '#dbe3ee') + fill(oval(0, 0, 106, 39), '#c3cedd') + fill(oval(-2, 3, 104, 36), '#e9eef5') + line('M-24 -4C-24 -20 24 -20 24 -4C24 10 -24 10 -24 -4Z', '#8c9bb0', 8))
    + fill('M112 200L112 306C112 336 196 358 300 358C404 358 488 336 488 306L488 200Z', '#2f74d6') + fill('M488 200L488 306C488 330 432 350 356 356C400 330 420 280 420 200Z', '#1f5fbf') + fill('M112 292C112 322 196 344 300 344C404 344 488 322 488 292L488 306C488 336 404 358 300 358C196 358 112 336 112 306Z', '#c3cedd')
    + fill(oval(300, 200, 188, 52), '#c3cedd') + fill(oval(300, 198, 188, 50), '#eef2f8') + fill(oval(300, 200, 172, 42), '#b98466') + within(oval(300, 200, 172, 42), flakes) + g('translate(268 294)', fill('M-86 0C-50 -34 20 -34 60 -4L92 -26C88 -8 88 8 92 26L60 4C20 34 -50 34 -86 0Z', '#eef3fb') + fill(oval(-54, -5, 5), '#1f5fbf') + line('M-34 -16C-28 -6 -28 6 -34 16', '#1f5fbf', 5)) + line('M134 238L134 282', '#7fb0f2', 11);
}
{ // Shrimp: curled, peeled, tail on
  const A0 = -2.95, A1 = 1.75, at = (k, side) => { const a = A0 + (A1 - A0) * k, w = 64 - 42 * k, r = 70 - 6 * k + side * w / 2; return [r1(Math.cos(a) * r), r1(Math.sin(a) * r)]; }, ks = [...Array(13)].map((_, i) => i / 12);
  const body = soft([...ks.map((k) => at(k, 1)), ...[...ks].reverse().map((k) => at(k, -1)), [r1(Math.cos(A0 - .22) * 66), r1(Math.sin(A0 - .22) * 66)]]);
  const one = (l, d, deep) => { const [x, y] = at(.98, 0); return g(`translate(${x} ${y}) rotate(172)`, g('rotate(-30)', leaf(58, 17, '#ee5b43', '#cf3f2d')) + g('rotate(26)', leaf(58, 17, '#ee5b43', '#cf3f2d')) + g('rotate(-2)', leaf(50, 12, '#f47a63', '#e2523c')))
    + fill(body, l) + within(body, line(ks.map((k, i) => `${i ? 'L' : 'M'}${at(k, -1).join(' ')}`).join(''), d, 20) + line([.13, .28, .43, .57, .7, .82].map((k) => { const a = at(k, 1.05), b = at(k + .05, 0), c = at(k, -1.05); return `M${a.join(' ')}Q${b.join(' ')} ${c.join(' ')}`; }).join(''), deep, 6)) + line([.05, .2, .35, .5].map((k) => `M${at(k, .62).join(' ')}L${at(k + .045, .62).join(' ')}`).join(''), '#ffe9df', 9); };
  art.shrimp = ground(302, 346, 196) + g('translate(306 126) rotate(-14) scale(1)', one('#fb9f80', '#ee7f5f', '#e56e4e')) + g('translate(176 238) rotate(-4) scale(1.12)', one('#ffb79c', '#f99577', '#f07f60')) + g('translate(420 236) rotate(8) scale(1.12)', one('#ffb79c', '#f99577', '#f07f60'));
}
{ // Tilapia: a thin fillet with the line down its middle
  const f = 'M70 236C104 170 196 130 306 126C398 122 470 146 528 128C540 126 544 136 538 146C520 180 526 214 506 244C440 292 332 306 232 298C152 292 92 272 70 236Z';
  art.tilapia = ground(304, 322, 214, 14) + fill(f, '#b98a5a', ' transform="translate(2 16)"') + solid(f, '#f8e3c6', '#e6c49a', -6, -12, line('M96 236C200 210 360 220 526 158', '#d9a877', 9) + line('M160 214C172 190 190 172 214 158M228 208C240 182 260 160 286 144M298 206C312 178 334 158 360 142M368 198C382 172 404 156 428 146M170 244C190 262 210 276 236 286M244 238C264 256 286 272 314 282M318 232C338 250 362 264 390 272M392 220C410 236 430 248 454 254', '#e9c69c', 7) + line(spread(3, 78, 44, (x, y) => `M${x} ${y}l20 -5`, [110, 510, 150, 290]), '#cf8b45', 8)) + line('M112 216C134 190 160 172 190 160', '#fff8ea', 10);
}
