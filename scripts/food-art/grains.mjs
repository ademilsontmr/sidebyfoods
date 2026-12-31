import { bowl, dice, fill, g, ground, leaf, line, LOW, DOME, oval, r1, solid, spread, within } from './kit.mjs';
export const art = {};
art.quinoa = bowl(['#4f9c7c', '#38795e', '#9ad3b9'], spread(3, 21, 16, (x, y, r) => { const k = r(); return g(`translate(${x} ${y})`, fill(oval(0, 0, 10), k < .12 ? '#b5563c' : k < .5 ? '#f0ddae' : '#e3c98c') + line('M-5 3a6 6 0 0 1 10 -5', k < .12 ? '#e0957c' : '#fffaea', 3.5)); }), DOME, '#cfae6c');
art.oatmeal = bowl(['#3f6fb5', '#2c5291', '#93b5e6'], spread(8, 46, 24, (x, y, r) => { const a = r() * 60 - 30; return g(`translate(${x} ${y}) rotate(${r1(a)})`, fill(oval(0, 0, 21, 12), ['#dcb981', '#e8cb98', '#cfa86c'][Math.floor(r() * 3)]) + line('M-11 1L11 -1', '#b98f55', 3.5)); }, [120, 490, 172, 256]), LOW, '#f1dfbd');
{
  // Spaghetti: strands that run around the bowl, and a twirl on top
  const nest = (seed, [deep, dark, mid, light], colors, top) => {
    const rnd = dice(seed), strands = (c, n, w) => line([...Array(n)].map(() => { const y = 110 + rnd() * 130, h = 30 + rnd() * 70, x = 120 + rnd() * 60, z = 420 + rnd() * 60, k = rnd() > .5 ? 1 : -1; return `M${r1(x)} ${r1(y + 40)}C${r1(x + 60)} ${r1(y - h * k)} ${r1(z - 100)} ${r1(y + h * k)} ${r1(z)} ${r1(y + 20)}`; }).join(''), c, w);
    const twirl = [0, 1, 2, 3, 4].map((i) => line(`M${222 + i * 6} ${150 - i * 13}C${240 + i * 5} ${188 - i * 17} ${360 - i * 5} ${188 - i * 17} ${378 - i * 6} ${150 - i * 13}`, i % 2 ? light : mid, 13)).join('');
    return bowl(colors, strands(dark, 16, 10) + strands(mid, 16, 10) + strands(light, 11, 9) + twirl, DOME, deep) + top;
  };
  art.pasta = nest(6, ['#d69a26', '#e2a92f', '#f7c94f', '#ffe08a'], ['#d8433f', '#b02f31', '#f59a94'], g('translate(330 96) rotate(-14)', leaf(66, 22)) + g('translate(330 98) rotate(-160)', leaf(54, 19, '#5cb560', '#3f944a')));
  art['whole-wheat-pasta'] = nest(17, ['#7d4e24', '#94602f', '#b27a42', '#cb9760'], ['#f0b73a', '#cf9320', '#fbe0a0'], g('translate(326 98) rotate(-34)', leaf(60, 20)) + g('translate(322 98) rotate(-150)', leaf(52, 18, '#5cb560', '#3f944a')));
}
{
  const loaf = 'M-104 118L-104 -18C-140 -40 -138 -112 -70 -118C-30 -124 30 -124 70 -118C138 -112 140 -40 104 -18L104 118C104 128 98 134 88 134L-88 134C-98 134 -104 128 -104 118Z', round = 'M-112 116L-112 -20C-128 -80 -70 -126 0 -126C70 -126 128 -80 112 -20L112 116C112 128 106 134 94 134L-94 134C-106 134 -112 128 -112 116Z';
  const cut = (d, crust, dark, crumb, dots, more = '') => fill(d, dark, ' transform="translate(20 -5)"') + fill(d, crust) + `<g transform="translate(0 2) scale(.875 .885)">${fill(d, crumb)}${dots}${more}</g>`;
  const holes = (c, seed, w) => line(spread(seed, 40, 34, (x, y) => `M${x} ${y}l5 1`, [-84, 92, -84, 124]), c, w);
  art['white-bread'] = ground(306, 354, 180) + g('translate(384 210) rotate(9) scale(.94)', cut(loaf, '#cf8f48', '#a96c2f', '#fbeccb', holes('#efd9ab', 3, 8))) + g('translate(236 218) rotate(-3)', cut(loaf, '#dd9f58', '#b5783a', '#fff6e0', holes('#f3e2bb', 5, 8)));
  const seeds = line(spread(11, 58, 44, (x, y) => `M${x} ${y}l4 6`, [-78, 90, -78, 120]), '#7a4a22', 7);
  art['whole-wheat-bread'] = ground(306, 354, 184) + g('translate(384 210) rotate(9) scale(.94)', cut(round, '#8a5526', '#683d18', '#c0905a', holes('#a87643', 3, 8))) + g('translate(234 218) rotate(-3)', cut(round, '#96602e', '#74461e', '#cfa06a', holes('#b98a54', 5, 8), seeds));
}
{
  const disc = (y, l, d, rx = 176, ry = 62) => fill(oval(300, y + 11, rx, ry), d) + fill(oval(300, y, rx, ry), l);
  const spots = (c, seed, box, w = 15) => spread(seed, 62, 30, (x, y, r) => line(`M${x} ${y}l${r1(4 + r() * 14)} ${r1(r() * 4 - 2)}`, c, r1(w * (.6 + r() * .6))), box);
  const top = oval(300, 206, 176, 62), topF = oval(300, 214, 206, 66);
  art['corn-tortilla'] = ground(300, 344, 176) + [282, 263, 244, 225, 206].map((y, i) => disc(y, i % 2 ? '#ffd35c' : '#f7c23c', i % 2 ? '#e0a326' : '#d4951c')).join('') + within(top, spots('#d99a2a', 5, [150, 460, 160, 262])) + g('translate(312 158) rotate(-6)', fill('M-128 34C-120 -40 -50 -92 22 -88C92 -84 140 -34 140 28C60 52 -50 56 -128 34Z', '#e0a326') + fill('M-128 28C-120 -46 -50 -98 22 -94C92 -90 140 -40 140 20C60 44 -50 48 -128 28Z', '#ffdc78') + line('M-70 -8l14 -6M-14 -48l18 0M50 -30l14 4M-20 8l16 0M76 4l14 -2M-60 -40l8 -6', '#dda43a', 12));
  art['flour-tortilla'] = ground(300, 340, 202) + [282, 265, 248, 231, 214].map((y, i) => disc(y, i % 2 ? '#fdf3dd' : '#f7e8c8', i % 2 ? '#dfc697' : '#d6ba86', 206, 66)).join('') + within(topF, spots('#d2a263', 9, [120, 490, 160, 276], 17)) + g('translate(300 176)', fill('M-110 34L18 -94C76 -76 122 -28 128 30C60 58 -40 60 -110 34Z', '#d6ba86') + fill('M-110 28L18 -100C76 -82 122 -34 128 24C60 52 -40 54 -110 28Z', '#fffaf0') + fill('M18 -100C76 -82 122 -34 128 24L112 28C104 -24 66 -66 4 -86Z', '#eddab2') + line('M-40 12l16 2M10 -30l14 4M34 14l18 -2M-12 -10l8 0M58 -20l10 6', '#d2a263', 13));
}
