import { clip, dice, fill, g, ground, leaf, line, oval, r1, soft, solid, spread, within } from './kit.mjs';
export const art = {};
const turn = (a, r, cx = 0, cy = 0) => [r1(cx + Math.cos(a) * r), r1(cy + Math.sin(a) * r)], TAU = Math.PI * 2;
{
  const one = (light, dark) => fill('M-26 -120C-34 8 70 122 258 92C276 88 282 72 270 62C166 64 66 2 20 -122C14 -136 -24 -138 -26 -120Z', light) + fill('M-26 -120C-34 8 70 122 258 92C270 89 278 81 276 72C130 92 22 10 -6 -132C-18 -131 -25 -128 -26 -120Z', dark) + fill('M258 92C276 88 282 72 270 62L262 62C268 72 264 86 252 93Z', '#6e4a22') + line('M34 -70C62 -14 106 26 160 44', '#ffe98f', 10);
  art.banana = ground(300, 332, 170) + g('translate(196 236) rotate(-26)', one('#f6c02c', '#dc9d17')) + g('translate(176 226)', one('#ffd84a', '#f0b429')) + fill('M146 102C142 84 146 68 156 56L192 62C188 78 190 94 200 106C190 122 158 120 146 102Z', '#9a7a2a') + fill('M156 56L192 62L190 72L152 66Z', '#6e4a22');
}
/** A cut citrus fruit. */
const slice = (cx, cy, r) => fill(oval(cx, cy, r), '#f28a1d') + fill(oval(cx, cy, r1(r * .91)), '#fff1d6') + [...Array(9)].map((_, i) => { const a = i / 9 * TAU + .2, b = a + TAU / 9, m = (a + b) / 2, k = r * .81; return `<path d="M${turn(m, r * .13, cx, cy).join(' ')}L${turn(a + .09, k, cx, cy).join(' ')}A${r1(k)} ${r1(k)} 0 0 1 ${turn(b - .09, k, cx, cy).join(' ')}Z" fill="${i % 2 ? '#ffab3d' : '#ffb850'}" stroke="${i % 2 ? '#ffab3d' : '#ffb850'}" stroke-width="5" stroke-linejoin="round"/>`; }).join('');
art.orange = ground(300, 356, 190) + solid(oval(236, 222, 134), '#ff9f2e', '#ea7f12', -26, -12, [[190, 300], [230, 322], [280, 290], [160, 262], [300, 180], [250, 150]].map(([x, y]) => fill(oval(x, y, 4), '#ea7f12')).join('')) + line('M136 190C142 166 158 146 178 134', '#ffc77d', 14) + fill(oval(238, 100, 12, 6), '#5d7a2c') + g('translate(240 98) rotate(-24)', leaf(112, 34)) + slice(412, 266, 92);
{
  const berry = 'M0 -92C62 -124 124 -80 110 -8C98 60 42 122 0 130C-42 122 -98 60 -110 -8C-124 -80 -62 -124 0 -92Z';
  const seeds = spread(5, 44, 30, (x, y) => line(`M${x} ${y}l0 7`, '#ffd98a', 7), [-104, 110, -52, 112], .12);
  const one = (l, d) => solid(berry, l, d, -20, -6, seeds) + g('translate(0 -92)', [-168, -128, -90, -52, -12].map((a) => g(`rotate(${a})`, leaf(a === -90 ? 40 : 82, 22, '#4fa553', '#3a8a45'))).join('') + [22, 90, 158].map((a) => g(`rotate(${a})`, leaf(62, 20, '#5cb560', '#3f944a'))).join('') + line('M0 -4C0 -22 6 -36 16 -46', '#3a8a45', 11));
  art.strawberries = ground(304, 350, 176) + g('translate(406 238) rotate(16) scale(.82)', one('#d93a4c', '#b32439')) + g('translate(232 226) rotate(-8) scale(.98)', one('#f04b5b', '#cf2f44'));
}
{
  const berry = (x, y, r, l = '#5676c4', d = '#3a5499', a = 0) => solid(oval(x, y, r), l, d, -r * .2, -r * .12) + g(`translate(${x + r * .14} ${y - r * .2}) rotate(${a}) scale(${r1(r / 60 * 10) / 10})`, fill('M0 -27L8 -10L26 -8L13 5L17 23L0 14L-17 23L-13 5L-26 -8L-8 -10Z', '#263c75') + fill(oval(0, 1, 9), '#3a5499')) + line(`M${r1(x - r * .7)} ${r1(y + r * .1)}C${r1(x - r * .7)} ${r1(y - r * .2)} ${r1(x - r * .6)} ${r1(y - r * .4)} ${r1(x - r * .45)} ${r1(y - r * .55)}`, '#93abe4', 8);
  art.blueberries = ground(300, 344, 200) + g('translate(330 118) rotate(-32)', leaf(120, 36)) + g('translate(290 116) rotate(206)', leaf(108, 32, '#5cb560', '#3f944a')) + berry(232, 176, 58, '#4a69b5', '#324a8a', 10) + berry(356, 172, 60, '#4a69b5', '#324a8a', 50) + berry(296, 146, 54, '#5676c4', '#3a5499', 30) + berry(160, 278, 62, undefined, undefined, 20) + berry(440, 280, 60, undefined, undefined, 64) + berry(298, 266, 74, '#6485d3', '#4460a9', 0);
}
{
  const b = [[3, 128, 66], [4, 176, 60], [3, 224, 62], [2, 270, 60], [1, 314, 0]], ball = (x, y, k) => solid(oval(x, y, 33), k ? '#a04483' : '#8d3873', k ? '#7b2f63' : '#6c2856', -7, -4) + line(`M${x - 17} ${y - 4}c1 -7 5 -12 10 -15`, '#d18bb9', 7);
  art.grapes = ground(300, 354, 96) + line('M300 116C300 88 306 66 326 48', '#7a5a2e', 13) + g('translate(306 92) rotate(-14)', fill('M0 0C14 -34 40 -58 72 -50C88 -72 126 -62 128 -38C158 -36 164 -4 142 10C146 36 112 48 92 32C64 50 20 34 0 0Z', '#5cb560') + fill('M0 0C50 4 100 2 142 10C146 36 112 48 92 32C64 50 20 34 0 0Z', '#3f944a')) + b.map(([n, y, s], j) => [...Array(n)].map((_, i) => ball(r1(300 + (i - (n - 1) / 2) * s), y + (i % 2 ? 6 : 0), (i + j) % 2)).join('')).join('');
}
{
  const body = 'M300 138C362 138 396 186 396 250C396 318 356 360 300 360C244 360 204 318 204 250C204 186 238 138 300 138Z';
  const net = [...Array(12)].map((_, i) => `M${30 + i * 46} 380C${90 + i * 46} 300 ${150 + i * 46} 220 ${190 + i * 46} 120M${570 - i * 46} 380C${510 - i * 46} 300 ${450 - i * 46} 220 ${410 - i * 46} 120`).join('');
  const blade = (a, len, c) => g(`translate(300 152) rotate(${a})`, fill(`M-17 0C-20 ${-len * .5} -8 ${-len * .8} 0 ${-len}C8 ${-len * .8} 20 ${-len * .5} 17 0Z`, c));
  art.pineapple = ground(300, 360, 108) + [[-58, 96], [58, 96], [-38, 122], [38, 122], [-19, 138], [19, 138]].map(([a, l], i) => blade(a, l, i % 2 ? '#35833f' : '#3f944a')).join('') + blade(0, 144, '#5cb560') + blade(-30, 78, '#6cc36c') + blade(30, 78, '#5cb560') + blade(0, 82, '#7fd07b') + solid(body, '#ffc53d', '#e79a1c', -24, -6, line(net, '#c47a14', 6)) + line('M226 224C230 200 240 182 254 170', '#ffe39a', 11);
}
{
  const whole = 'M120 212C120 132 196 84 276 92C356 100 398 160 380 232C364 300 292 338 222 326C160 316 120 276 120 212Z', half = oval(0, 0, 124, 88);
  art.mango = ground(306, 354, 196) + line('M306 98C308 84 316 74 326 68', '#7a5a2e', 12) + solid(whole, '#ffb02e', '#f08a24', -26, -8, fill('M200 60C300 60 420 120 420 230C420 300 380 330 350 330C380 240 330 140 200 60Z', '#ee6a3c') + fill('M80 200C110 280 160 330 240 350L80 350Z', '#c9bd3e')) + line('M156 196C160 166 178 142 204 128', '#ffd98a', 14) + g('translate(382 268) rotate(-10)', fill(half, '#e58a22') + fill(oval(0, -7, 116, 78), '#ffcf4a') + within(oval(0, -7, 116, 78), line([-84, -42, 0, 42, 84].map((x) => `M${x} -90Q${r1(x * 1.16)} -6 ${x} 80`).join('') + [-46, -8, 30].map((y) => `M-120 ${y}Q0 ${y + 12} 120 ${y}`).join(''), '#eda22a', 7)));
}
{
  const cut = (r) => `M${-r} 0L${r} 0A${r} ${r} 0 0 1 ${-r} 0Z`;
  art.watermelon = ground(300, 354, 130) + g('translate(300 142) rotate(-7)', fill(cut(210), '#2f7d43') + fill('M210 0A210 210 0 0 1 60 201C130 160 170 90 178 0Z', '#246335') + fill(cut(190), '#d8efb4') + fill(cut(174), '#f2505d') + fill('M174 0A174 174 0 0 1 60 163C110 120 136 70 140 0Z', '#dc3a4b') + line('M-126 22C-120 56 -104 84 -84 104', '#ff9aa2', 12) + [[-78, 36], [-26, 46], [30, 40], [84, 34], [-50, 88], [4, 96], [54, 86], [-10, 140], [34, 132]].map(([x, y]) => fill(`M${x} ${y - 12}C${x + 9} ${y} ${x + 7} ${y + 9} ${x} ${y + 9}C${x - 7} ${y + 9} ${x - 9} ${y} ${x} ${y - 12}Z`, '#3b2320')).join(''));
}
art.kiwi = ground(300, 350, 196) + solid(oval(388, 212, 132, 110), '#a87b4c', '#86603a', -20, -8, line(spread(4, 34, 28, (x, y) => `M${x} ${y}l7 4`, [270, 520, 110, 320]), '#8f683f', 5)) + fill(oval(226, 236, 120, 116), '#86603a') + fill(oval(222, 234, 111, 108), '#a5d14a') + fill(oval(222, 234, 92, 89), '#8cc63f') + line([...Array(22)].map((_, i) => `M${turn(i / 22 * TAU, 46, 222, 234).join(' ')}L${turn(i / 22 * TAU, 82, 222, 234).join(' ')}`).join(''), '#b9e069', 5) + fill(oval(222, 234, 34, 30), '#eef5c8') + line([...Array(20)].map((_, i) => `M${turn((i + .5) / 20 * TAU, i % 2 ? 50 : 60, 222, 234).join(' ')}L${turn((i + .5) / 20 * TAU, i % 2 ? 57 : 67, 222, 234).join(' ')}`).join(''), '#2d2a1c', 8);
{
  const pear = 'M0 -128C38 -128 54 -92 66 -48C80 -6 118 18 118 74C118 130 68 158 0 158C-68 158 -118 130 -118 74C-118 18 -80 -6 -66 -48C-54 -92 -38 -128 0 -128Z';
  art.pear = ground(300, 358, 112) + g('translate(300 202)', solid(pear, '#c6d64b', '#a3b532', -26, -4, [[-40, 90], [-10, 120], [30, 100], [-64, 50], [10, 50], [50, 70], [-20, 20], [20, 130]].map(([x, y]) => fill(oval(x, y, 4), '#a3b532')).join('')) + line('M-46 -50C-54 -20 -78 6 -88 34', '#e8f09a', 14) + line('M0 -122C-2 -146 4 -164 16 -178', '#6e4327', 13) + g('translate(8 -148) rotate(-12)', leaf(108, 34)));
}
{
  const body = oval(236, 226, 130, 126);
  art.peach = ground(300, 354, 190) + solid(body, '#ffb26b', '#f0814f', -26, -8, fill('M280 60C420 100 420 330 300 380C330 280 330 160 280 60Z', '#ee6e55') + line('M240 96C196 140 190 250 232 356', '#f0814f', 8)) + line('M134 210C136 184 150 160 170 146', '#ffd9b0', 14) + line('M240 108C240 92 246 80 256 70', '#6e4327', 12) + g('translate(248 94) rotate(-14)', leaf(120, 32)) + fill(oval(412, 262, 94, 92), '#ee7a52') + fill(oval(409, 260, 86, 84), '#ffc879') + fill(oval(409, 260, 50, 48), '#f08a5c') + solid(oval(409, 260, 36, 40), '#a8633c', '#824828', -8, -4) + line('M402 236C396 250 396 268 402 284M420 240C426 254 426 266 420 280', '#824828', 5);
}
