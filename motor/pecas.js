"use strict";
// props.js — peças de cenário 3D (cada função devolve uma lista de peças). at() posiciona e gira o conjunto.
const at = (list, x, z, ry = 0, y = 0) => list.map((o) => { const k = Math.cos(ry), s = Math.sin(ry), [a, b, d] = o.p; return { ...o, p: [x + a * k + d * s, b + y, z - a * s + d * k], ry: (o.ry || 0) + ry }; });
const box = (p, s, c, m) => ({ p, s, c, ...m }), ball = (p, s, c, m) => ({ m: 'sph', p, s, c, ...m }), cyl = (p, s, c, m) => ({ m: 'cyl', p, s, c, ...m }), cone = (p, s, c, m) => ({ m: 'cone', p, s, c, ...m });
// natureza e rua
const ground = (c, tex = 'grass', rep = 30) => box([0, -.5, -14], [60, 1, 60], c, { tex, rep, ink: 0 });
const path = (c, w = 3, tex = 'cobble') => box([0, .006, -12], [w, .02, 40], c, { tex, rep: [w, 40], ink: 0 });
const houseLado = (win) => [-1, 1].flatMap(sd => [-.4, .4].flatMap(z => [box([sd * 1.11, 1.55, z], [.05, .5, .4], '#ffffff'), box([sd * 1.125, 1.55, z], [.04, .4, .3], '#3f5f82'), box([sd * 1.13, 1.55, z], [.03, .4, .03], '#ffffff')]));
const house = (wall, roofc, win = '#bfe3ff') => [...houseLado(win), box([0, .01, 0], [3.2, .02, 2.6], '#4a4a52', { ink: 0 }), box([0, .17, 0], [2.4, .34, 1.8], '#8a8078', { tex: 'stone', rep: [3, 1] }), box([0, 1.37, 0], [2.2, 2.06, 1.6], wall, { tex: 'brick', rep: [3, 4] }), { m: 'roof', p: [0, 3, 0], s: [2.6, 1.2, 1.9], c: roofc, tex: 'roof', rep: [3, 2] },
    box([0, .14, 1.2], [.9, .28, .5], '#a89e94'), box([0, .9, .82], [.62, 1.2, .07], '#7a4a2e', { tex: 'planks' }), box([0, .9, .87], [.7, 1.28, .03], '#ffffff'), dot2(0.2, .9, .9), ...[-.7, .7].flatMap(x => [box([x, 1.55, .83], [.5, .52, .05], '#ffffff'), box([x, 1.55, .86], [.4, .42, .03], '#3f5f82'), box([x, 1.55, .88], [.04, .42, .02], '#ffffff'), box([x, 1.28, .92], [.62, .08, .16], '#8a5a3a')])];
const dot2 = (x, y, z) => ball([x, y, z], [.08, .08, .08], '#e8c34a');
const street = (cores, roofc, win) => cores.flatMap((c, i) => at(house(c, roofc, win), i % 2 ? 2.9 : -2.9, -4.5 - i * 1.7, i % 2 ? -Math.PI / 2 : Math.PI / 2));
const tom = (h, k) => { const n = parseInt(h.slice(1, 7), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [16, 8, 0].map(b => f(n >> b & 255).toString(16).padStart(2, '0')).join(''); };
const R1 = (i, k = 1) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// árvore redonda: tronco afinando, galhos e copa em vários tufos (embaixo mais escuro, em cima mais claro)
const tree = (leaf = '#4f9a52', sd = 0) => {
    const esc = tom(leaf, -.18), cla = tom(leaf, .14);
    return [cone([0, .75, 0], [.42, 1.5, .42], '#7a4f33', { tex: 'planks' }), cyl([.22, 1.25, 0], [.09, .6, .09], '#7a4f33', { rz: -.7 }), cyl([-.2, 1.35, .05], [.08, .5, .08], '#7a4f33', { rz: .8 }),
        ball([0, 1.55, 0], [1.45, .95, 1.35], esc, { tex: 'grass', rep: 3 }), ball([-.5, 1.85, .15], [.95, .85, .9], leaf, { tex: 'grass', rep: 2 }), ball([.5, 1.9, -.05], [1.05, .9, .95], leaf, { tex: 'grass', rep: 2 }),
        ball([.05, 2.3, .05], [1.05, .95, 1], leaf, { tex: 'grass', rep: 2 }), ball([-.15, 2.55, .2], [.62, .55, .6], cla, { tex: 'grass', rep: 2 }), ball([.4, 2.35, .25], [.5, .45, .5], cla, { tex: 'grass', rep: 2 })];
};
const olive = () => [cyl([0, .45, 0], [.24, .9, .24], '#8a6a4a', { tex: 'planks', rz: .12 }), ...[[0, 1.2, 0, 1.1], [-.45, 1.05, .1, .7], [.45, 1.35, -.1, .75]].map(([x, y, z, s]) => ball([x, y, z], [s, s * .72, s], '#8a9e6a', { tex: 'grass', rep: 3 }))];
const cypress = (h = 3) => [cyl([0, .2, 0], [.14, .4, .14], '#6b4a32'), cone([0, .35 + h / 2, 0], [h * .26, h, h * .26], '#2f5a3a', { tex: 'grass', rep: 4 })];
const lampPost = () => [cyl([0, 1.3, 0], [.12, 2.6, .12], '#2f2b3d'), ball([0, 2.72, 0], [.38, .38, .38], '#ffe7a3', { glow: true })];
const fence = (n = 7) => [...Array(n)].flatMap((_, i) => [box([0, .35, -i * .45], [.1, .7, .14], '#f1e6d0', { tex: 'planks' }), box([0, .48, -i * .45 - .22], [.05, .09, .45], '#e5d6bc')]);
// nuvem fofa: base achatada + tufos por cima, com sombra suave embaixo (iluminada pelo sol, não chapada)
const cloud = (x, y, z, c = '#ffffff') => {
    const sb = tom(c, -.1), s0 = Math.abs(Math.round(x * 7 + z * 3));
    return [ball([x, y - .35, z], [5.4, 1.1, 1.6], sb, { ink: .05, sombra: false, brilho: .55 }),
        ...[[-1.7, 0, 1.7], [-.5, .45, 2.3], [.9, .3, 2.1], [2, -.05, 1.5], [.1, -.1, 2]].map(([a, b, r], i) => ball([x + a, y + b, z + (i % 2) * .15], [r * (.9 + R1(s0 + i) * .2), r * .82, r * .6], c, { ink: .05, sombra: false, brilho: .55 }))];
};
// morros em duas fileiras (a de trás mais clara e azulada) com bosques espalhados
const hills = (c, z = -34) => {
    const lon = tom(c, .22), esc = tom(c, -.2);
    return [...[-18, -6, 6, 18].map((x, i) => ball([x + 3, 0, z - 9], [16, 9 + i % 2 * 3, 7], lon, { ink: 0, tex: 'grass', rep: 8, sombra: false })),
        ...[-15, -7.5, 0, 7.5, 15].map((x, i) => ball([x, 0, z - i % 2 * 3], [11, 7 + i * 7 % 4, 6], i % 2 ? c : tom(c, .06), { ink: 0, tex: 'grass', rep: 8, sombra: false }))];
};
const flowers = (n = 7) => [...Array(n)].flatMap((_, i) => { const x = Math.sin(i * 7.3) * .3, z = Math.cos(i * 4.1) * .55; const cor = ['#ff6f91', '#ffd166', '#c77dff'][i % 3]; return [cyl([x, .1, z], [.025, .2, .025], '#3f7d3a', { ink: 0 }), ball([x + .04, .09, z], [.09, .035, .05], '#4f9a42', { ink: 0 }), ...[0, 1, 2, 3, 4].map(k => ball([x + Math.cos(k * 1.257) * .052, .23 + Math.sin(k * 1.257) * .052, z], [.062, .062, .04], cor)), ball([x, .23, z + .03], [.042, .042, .03], '#fff3a0', { ink: 0 })]; });
const rocks = (c = '#b9a58a') => [ball([0, .12, 0], [.5, .32, .4], c, { tex: 'stone' }), ball([.32, .08, .12], [.28, .2, .26], c, { tex: 'stone' })];
const sea = (c = '#2f7fb8', z = -24) => [box([0, -.02, z], [60, .02, 22], c, { tex: 'water', rep: [24, 10], ink: 0 })];
// objetos
const crate = (s = .5) => [box([0, s / 2, 0], [s, s, s], '#b9783f', { tex: 'planks' }), box([0, s, 0], [s * 1.07, .05, s * 1.07], '#8a5236', { tex: 'planks' })];
const sack = (c = '#e8d8b4') => [ball([0, .28, 0], [.52, .62, .45], c, { tex: 'straw' }), cyl([0, .58, 0], [.13, .14, .13], c), cyl([0, .56, 0], [.18, .05, .18], '#8a5236')];
const bench = (c = '#a5703f', tex = 'planks', h = .47) => [box([0, h - .05, 0], [1.2, .1, .42], c, { tex, rep: [3, 1] }), ...[-.5, .5].map(x => box([x, (h - .07) / 2, 0], [.12, h - .07, .36], c, { tex }))];
const table = (c = '#a5703f', w = 1.1, tex = 'planks') => [box([0, .8, 0], [w, .09, .65], c, { tex, rep: [2, 1] }), ...[-w / 2 + .09, w / 2 - .09].flatMap(x => [-.25, .25].map(z => box([x, .38, z], [.09, .76, .09], '#6b3f2a')))];
const amphora = (c = '#c26b3d', e = 1) => [ball([0, .36 * e, 0], [.46 * e, .66 * e, .46 * e], c, { tex: 'plaster' }), cyl([0, .74 * e, 0], [.17 * e, .22 * e, .17 * e], c), cyl([0, .87 * e, 0], [.27 * e, .06 * e, .27 * e], c),
    ...[-1, 1].map(d => cyl([d * .17 * e, .7 * e, 0], [.045 * e, .28 * e, .045 * e], c, { rz: d * .55 })), cyl([0, .42 * e, 0], [.465 * e, .05 * e, .465 * e], '#3a1e14', { ink: 0 }), cyl([0, .05 * e, 0], [.2 * e, .1 * e, .2 * e], c)];
const coins = (n = 14) => [...Array(n)].map((_, i) => cyl([Math.sin(i * 5.1) * .22, .025 + (i % 4) * .04, Math.cos(i * 3.3) * .16], [.16, .04, .16], '#f2c14e'));
const scrolls = (n = 5) => [...Array(n)].map((_, i) => cyl([(i % 3 - 1) * .17, .07 + Math.floor(i / 3) * .11, 0], [.11, .42, .11], '#ead9b0', { rz: Math.PI / 2 * .04, ry: .1 * i, tex: 'plaster' }));
const shelf = (w = 1.6) => [box([0, 0, 0], [w, .07, .3], '#7a4a2e', { tex: 'planks', rep: [3, 1] }), ...[-w / 2 + .2, 0, w / 2 - .2].map((x, i) => cyl([x, .2, 0], [.16, .32, .16], ['#c26b3d', '#d8b27a', '#8a9e6a'][i]))];
const torch = (f) => [cyl([0, 0, 0], [.08, .55, .08], '#6b3f2a'), cyl([0, .32, 0], [.18, .14, .18], '#4a3a30'), ball([0, .5 + ruido(f, 1, 4) * .02, 0], [.2, .3 + ruido(f, 2, 3) * .05, .2], '#ffb03a', { glow: true }), ball([0, .48, .04], [.1, .17, .1], '#fff1a8', { glow: true, ink: 0 })];
const brazier = (f) => [cyl([0, .35, 0], [.09, .7, .09], '#4a3a30'), cone([0, .74, 0], [.5, .2, .5], '#8a6a3a', { rz: Math.PI }), ...[0, 1, 2].map(i => ball([(i - 1) * .1, .94 + ruido(f, i, 5) * .05, 0], [.17, .3 + ruido(f, i + 4, 4) * .08, .17], ['#ff8a2a', '#ffd23a', '#ff9d2a'][i], { glow: true }))];
const oilLamp = (f) => [ball([0, .06, 0], [.3, .12, .2], '#c26b3d'), ball([.18, .14 + ruido(f, 5, 4) * .01, 0], [.07, .13, .07], '#ffd23a', { glow: true })];
// arquitetura antiga
const column = (h = 3, c = '#e9e2d4') => [box([0, .09, 0], [.62, .18, .62], c, { tex: 'marble' }), cyl([0, h / 2 + .1, 0], [.38, h, .38], c, { tex: 'marble', rep: [3, 3] }), cyl([0, h + .12, 0], [.5, .1, .5], c), box([0, h + .25, 0], [.66, .17, .66], c, { tex: 'marble' })];
const temple = (n = 5, c = '#efe6d2') => {
    const w = n * .9;
    return [box([0, .12, 0], [w + .8, .24, 2], c, { tex: 'stone', rep: [5, 1] }), box([0, .34, -.15], [w + .4, .2, 1.7], c, { tex: 'stone', rep: [5, 1] }),
        ...[...Array(n)].flatMap((_, i) => at(column(2.2, c), -w / 2 + .45 + i * .9, .35, 0, .42)), box([0, 1.7, -.55], [w, 2.5, .3], '#a89a82', { tex: 'stone', rep: [4, 3] }),
        box([0, 3.1, .05], [w + .35, .34, 1.45], c, { tex: 'stone', rep: [5, 1] }), { m: 'roof', p: [0, 3.62, .05], s: [w + .5, .72, 1.5], c: '#c96a4a', tex: 'roof', rep: [6, 2] }];
};
const arch = (w = 1.6, h = 2, c = '#d8c8ac') => [...[-w / 2, w / 2].map(x => box([x, h / 2, 0], [.34, h, .42], c, { tex: 'stone', rep: [1, 3] })), ...[...Array(9)].map((_, i) => { const g = Math.PI * (i / 8); return box([-Math.cos(g) * w / 2, h + Math.sin(g) * w / 2, 0], [.36, .34, .44], c, { tex: 'stone', rz: Math.PI / 2 - g }); })];
const steps = (n = 3, w = 3, c = '#d8c8ac') => [...Array(n)].map((_, i) => box([0, .08 + i * .16, -i * .34], [w, .16, .5], c, { tex: 'stone', rep: [4, 1] }));
const bust = (c = '#e9e2d4') => [box([0, .45, 0], [.4, .9, .4], c, { tex: 'marble' }), box([0, .93, 0], [.5, .07, .5], c), ball([0, 1.04, 0], [.44, .28, .28], c, { tex: 'marble' }), ball([0, 1.3, 0], [.34, .4, .34], c, { tex: 'marble' }),
    ...[...Array(7)].map((_, i) => { const g = Math.PI * (.12 + i * .127); return ball([-Math.cos(g) * .17, 1.34 + Math.sin(g) * .14, .1], [.09, .06, .06], '#c9a227'); })];
const stall = (a = '#c9564a') => [...table('#a5703f', 1.2), ...[-.62, .62].map(x => cyl([x, .85, -.3], [.07, 1.7, .07], '#6b3f2a')), ...[-2, -1, 0, 1, 2].map(i => box([i * .28, 1.78, 0], [.29, .07, .9], i % 2 ? '#f3e2bd' : a)),
    ...[-.34, 0, .34].map((x, i) => ball([x, .95, .05], [.2, .18, .2], ['#d64b3a', '#e8b33a', '#8a9e4a'][i]))];
// salas
const room = (parede, piso, tp = 'tile', tf = 'planks') => [box([0, -.5, 0], [10, 1, 13], piso, { tex: tf, rep: [8, 5], ink: 0 }), box([0, 3, -2.6], [10, 7, .2], parede, { tex: tp, rep: [7, 5], ink: 0 })];
const cell = (parede = '#8a7a68') => [...room(parede, '#7a6a58', 'stone', 'stone'), ...[-2.1, 2.1].map(x => box([x, 3, -.6], [.3, 7, 4.2], parede, { tex: 'stone', rep: [3, 5] }))];
const barWindow = (sky = '#9fd0ff', w = 1, h = .9) => [box([0, 0, -.02], [w + .22, h + .22, .1], '#5a4a3e', { tex: 'stone' }), box([0, 0, .04], [w, h, .02], sky, { glow: true, ink: 0 }),
    ...[-.3, 0, .3].map(x => cyl([x * w, 0, .09], [.07, h, .07], '#2e2a30')), box([0, .04, .1], [w, .06, .05], '#2e2a30')];
// grade que abre girando na dobradiça (abre 0..1)
const gate = (abre = 0, w = 1.5, h = 2.4, c = '#3a353e') => {
    const bars = [...Array(6)].map((_, i) => cyl([i * w / 5, h / 2, 0], [.075, h, .075], c));
    bars.push(box([w / 2, h - .08, 0], [w, .1, .1], c), box([w / 2, .14, 0], [w, .1, .1], c), box([w / 2, h * .55, 0], [w, .07, .07], c), box([w * .82, h * .48, .06], [.18, .22, .07], '#b8914a'));
    return at(bars, -w / 2, 0, -abre * 1.9);
};
const strawBed = () => [box([0, .16, 0], [1.5, .2, .7], '#8a6a4a', { tex: 'planks', rep: [3, 1] }), box([0, .31, 0], [1.42, .13, .64], '#e2c36a', { tex: 'straw', rep: [3, 1] }), ...[-.66, .66].map(x => box([x, .08, 0], [.12, .16, .66], '#6b4a32'))];
// vaso que quebra (t: 0 inteiro; >0 cacos voando)
const vase = (t = 0, c = '#c0643a') => {
    if (!t)
        return [ball([0, .26, 0], [.44, .52, .44], c, { tex: 'plaster' }), cyl([0, .55, 0], [.2, .14, .2], c), cyl([0, .63, 0], [.3, .05, .3], c), cyl([0, .3, 0], [.45, .06, .45], '#f2e0b0', { ink: 0 })];
    const k = Math.min(t, .6);
    return [...Array(14)].map((_, i) => {
        const a = i * 2.4, v = .28 + (i % 4) * .15, y = Math.max(.03, .3 + (1.3 + (i % 3) * .75) * t - 4.2 * t * t), w = .1 + (i % 3) * .045;
        return box([Math.cos(a) * v * k * 1.9, y, Math.sin(a) * v * k * 1.2], [w, w * .72, .035], i % 4 == 3 ? '#f2e0b0' : c, { rz: a + t * (i % 2 ? 8 : -7), ry: a * .5 + t * 3 });
    });
};
// props_temas.js — peças de futebol e de roça, no mesmo traço. Use com at(lista,x,z,giro).
const bola = (r = .16) => [ball([0, r, 0], [r * 2, r * 2, r * 2], '#f7f5ee'), ...[[0, 0], [.62, .5], [-.62, .5], [.55, -.55], [-.55, -.55]].map(([a, b]) => ball([a * r * .8, r + b * r * .8, r * .86], [r * .46, r * .46, r * .2], '#1a1418', { ink: 0 }))];
const trave = (w = 2.6, h = 1.4) => [...[-w / 2, w / 2].map(x => cyl([x, h / 2, 0], [.09, h, .09], '#f4f1ea')), box([0, h, 0], [w + .09, .09, .09], '#f4f1ea'),
    ...[...Array(11)].map((_, i) => box([-w / 2 + i * w / 10, h / 2, -.35], [.012, h, .012], '#cfd6dd', { ink: 0 })), ...[...Array(7)].map((_, i) => box([0, i * h / 6, -.35], [w, .012, .012], '#cfd6dd', { ink: 0 }))];
const arquibancada = (larg = 14, degraus = 5) => [...Array(degraus)].flatMap((_, d) => [box([0, .25 + d * .42, -d * .55], [larg, .5 + 0 * d, .55], d % 2 ? '#6a7590' : '#58627c', { tex: 'stone', rep: [larg, 1] }),
    ...[...Array(Math.floor(larg * 2.6))].map((_, i) => ball([-larg / 2 + .2 + i * .385 + (d % 2) * .18, .66 + d * .42, -d * .55], [.24, .28, .2], ['#e8c39a', '#d64b4b', '#2f6fb0', '#f2c14e', '#e9e4d8', '#3f9a5b'][(i * 5 + d * 3) % 6]))]);
const refletor = (h = 5) => [cyl([0, h / 2, 0], [.14, h, .14], '#4a4a55'), box([0, h + .25, 0], [1, .55, .18], '#3a3a45'), ...[-.3, 0, .3].flatMap(x => [.12, .38].map(y => ball([x, h + y, .11], [.2, .2, .06], '#fff8d8', { glow: true, ink: 0 })))];
const campo = () => [box([0, -.5, -8], [40, 1, 30], '#4f9a42', { tex: 'grass', rep: 30, ink: 0 }), ...[...Array(7)].map((_, i) => box([0, .004, 1.5 - i * 2.4], [20, .008, 1.2], '#5fae4c', { tex: 'grass', rep: [20, 1], ink: 0 })), box([0, .012, -1.6], [7, .006, .07], '#f2f2ea', { ink: 0 })];
const plantacao = (fileiras = 7, n = 14) => [...Array(fileiras)].flatMap((_, i) => {
    const x = (i - (fileiras - 1) / 2) * .85;
    return Math.abs(x) < .55 ? [] : [box([x, .04, -4.5], [.46, .08, 11], '#7a4e2e', { tex: 'grass', rep: [1, 18], ink: 0 }),
        ...[...Array(n)].flatMap((_, j) => { const z = .8 - j * .78, h = .3 + ((i * 3 + j * 5) % 4) * .05; return [cyl([x, h / 2, z], [.035, h, .035], '#4f8a34', { ink: 0 }), ball([x - .09, h * .7, z], [.2, .07, .1], '#6fb84a'), ball([x + .09, h * .9, z], [.2, .07, .1], '#7cc653'), ball([x, h + .03, z], [.08, .15, .08], '#f2c94c')]; })];
});
const celeiro = () => [box([0, .9, 0], [2.4, 1.8, 1.4], '#b5423a', { tex: 'planks', rep: [6, 2] }), cone([0, 2.25, 0], [3, 1, 2.1], '#6e4a3a'), box([0, .55, .72], [.85, 1.1, .04], '#7a2c28', { tex: 'planks', rep: [3, 1] }),
    box([0, .55, .75], [1.25, .06, .02], '#f2e6d0', { rz: .92, ink: 0 }), box([0, .55, .75], [1.25, .06, .02], '#f2e6d0', { rz: -.92, ink: 0 }), box([0, 1.45, .72], [.4, .3, .04], '#ffd98a', { glow: true })];
const trator = (c = '#2f8a4a') => [box([.15, .62, 0], [1.1, .34, .6], c), box([-.22, 1.05, 0], [.55, .55, .55], c), box([-.22, 1.08, .29], [.4, .34, .02], '#bfe3ff'), box([-.22, 1.38, 0], [.7, .08, .68], '#e9b23a'), cyl([.5, 1, .1], [.07, .45, .07], '#3a353e'),
    ...[[-.38, .4, .4], [.52, .27, .54]].flatMap(([x, y, d]) => { const r = d > .5 ? .27 : .4; return [ball([x, r, .36], [r * 2, r * 2, .18], '#2a2630'), ball([x, r, .46], [r, r, .08], '#f2c94c'), ball([x, r, .51], [r * .35, r * .35, .05], '#6a6470', { ink: 0 })]; })];
