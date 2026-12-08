"use strict";
// ===== Mundo 3D extra: árvores, postes, placas, prédios, casas, ruas, dinheiro, nuvens, vento, câmeras e movimento =====
// Usa as peças do motor (box, ball, cyl, cone, roof, at, ground, path, cloud, hills...). Tudo com contorno preto, cores chapadas.
const R_ = (i, k = 1) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const roofP = (p, s, c, o) => ({ m: 'roof', p, s, c, tex: 'roof', rep: [3, 2], ...o });
const jan = (x, y, z, w = .42, h = .56, c = '#bfe3ff') => [box([x, y, z], [w, h, .05], c, { glow: true }), box([x, y, z + .03], [.05, h, .03], '#5a3a2a'), box([x, y - h / 2 - .03, z + .05], [w + .12, .07, .12], '#8a5a3a')];
// ---------- ÁRVORES (6 tipos) ----------
const sw = (f, a = .05, k = 0) => Math.sin(f / 18 + k) * a;
const arvCarvalho = (f = 0, leaf = '#4f9a52') => {
    const e = tom(leaf, -.18), cl = tom(leaf, .14);
    return [cone([0, .8, 0], [.48, 1.6, .48], '#7a4f33', { tex: 'planks' }), cyl([.25, 1.35, 0], [.1, .7, .1], '#7a4f33', { rz: -.7 }), cyl([-.24, 1.45, .05], [.09, .6, .09], '#7a4f33', { rz: .8 }),
        ball([sw(f), 1.75, 0], [1.75, 1.15, 1.6], e, { tex: 'grass', rep: 3 }), ball([-.6 + sw(f, .08, 2), 2.15, .2], [1.1, .95, 1], leaf, { tex: 'grass', rep: 2 }), ball([.6 + sw(f, .08, 1), 2.2, 0], [1.2, 1, 1.1], leaf, { tex: 'grass', rep: 2 }),
        ball([sw(f, .06, 3), 2.65, .05], [1.25, 1.05, 1.15], leaf, { tex: 'grass', rep: 2 }), ball([-.2 + sw(f, .06, 4), 2.95, .25], [.7, .6, .65], cl, { tex: 'grass', rep: 2 }), ball([.5 + sw(f, .06, 5), 2.7, .3], [.6, .52, .55], cl, { tex: 'grass', rep: 2 })];
};
const arvPinheiro = (f = 0, h = 3.4) => [cyl([0, .25, 0], [.2, .5, .2], '#6b4a32'), ...[0, 1, 2].map(i => cone([sw(f, .03 * i, i), .55 + i * h * .24 + h * .2, 0], [1.5 - i * .38, h * .42, 1.5 - i * .38], i % 2 ? '#2f6a46' : '#3b7d54', { tex: 'grass', rep: 3 }))];
const arvPalmeira = (f = 0) => [...[0, 1, 2, 3, 4].map(i => cyl([i * .05, .3 + i * .5, 0], [.2 - i * .01, .55, .2 - i * .01], i % 2 ? '#a8794a' : '#b98a58', { tex: 'planks', rz: -i * .025 })),
    // folhas: cada uma em 3 gomos que se curvam para baixo, balançando com o vento
    ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => {
        const a = i * .898 + .3, bal = sw(f, .06, i);
        return [0, 1, 2].map(j => {
            const r = .42 + j * .5, y = 2.95 - j * j * .16 + bal * j;
            return ball([.25 + Math.cos(a) * r, y, -Math.sin(a) * r], [.62, .1, .34 - j * .06], (i + j) % 2 ? '#3f9a4a' : '#56b060', { ry: a, rz: -(.05 + j * .42), ink: .025 });
        });
    }),
    ball([.25, 2.78, 0], [.26, .26, .26], '#6b4a32'), ball([.12, 2.68, .12], [.18, .18, .18], '#8a5a32'), ball([.36, 2.7, -.08], [.17, .17, .17], '#7a4a2a')];
const arvCerejeira = (f = 0) => arvCarvalho(f, '#f4a6c0').map((o, i) => i === 0 ? { ...o, c: '#6a4638' } : o);
const arvSeca = () => [cyl([0, .8, 0], [.3, 1.6, .3], '#6a5040', { tex: 'planks' }), cyl([.45, 1.7, 0], [.14, 1.1, .14], '#6a5040', { rz: -.9 }), cyl([-.4, 1.9, 0], [.12, 1, .12], '#6a5040', { rz: .8 }), cyl([.85, 2.15, 0], [.08, .6, .08], '#6a5040', { rz: -.4 }), cyl([-.75, 2.35, 0], [.08, .55, .08], '#6a5040', { rz: .5 })];
const arvArbusto = (f = 0, c = '#4a8a46') => [ball([-.3, .35, 0], [.8, .62, .7], c, { tex: 'grass', rep: 2 }), ball([.3, .4, .05], [.9, .72, .8], c, { tex: 'grass', rep: 2 }), ball([0, .62, -.05], [.6, .5, .55], '#5aa056', { tex: 'grass', rep: 2 })];
const cacto = () => [cyl([0, .8, 0], [.34, 1.6, .34], '#4f9a52'), cyl([.5, 1.0, 0], [.2, .5, .2], '#4f9a52'), cyl([.38, .72, 0], [.2, .2, .2], '#4f9a52', { rz: 1.57 }), cyl([-.5, 1.2, 0], [.2, .6, .2], '#4f9a52'), cyl([-.38, .9, 0], [.2, .22, .2], '#4f9a52', { rz: 1.57 }), ball([0, 1.62, 0], [.34, .22, .34], '#f2a0b8')];
const ARVORES = { carvalho: arvCarvalho, pinheiro: arvPinheiro, palmeira: arvPalmeira, cerejeira: arvCerejeira, seca: arvSeca, arbusto: arvArbusto, ipe: (f) => arvCarvalho(f, '#f2c230'), cacto };
// ---------- POSTES, SEMÁFORO, PLACAS, CONES ----------
const posteLuz = (on = true) => [cyl([0, 1.4, 0], [.12, 2.8, .12], '#2f2b3d'), box([.25, 2.82, 0], [.7, .1, .14], '#2f2b3d'), box([.5, 2.74, 0], [.3, .12, .22], on ? '#ffe7a3' : '#cfc7a0', { glow: on })];
const posteAntigo = () => [cyl([0, .1, 0], [.34, .2, .34], '#2f2b3d'), cyl([0, 1.2, 0], [.1, 2.4, .1], '#2f2b3d'), box([0, 2.48, 0], [.34, .08, .34], '#2f2b3d'), box([0, 2.7, 0], [.3, .36, .3], '#ffe7a3', { glow: true }), cone([0, 2.98, 0], [.44, .2, .44], '#2f2b3d')];
const posteEnergia = () => [cyl([0, 2.1, 0], [.18, 4.2, .18], '#7a5a40', { tex: 'planks' }), box([0, 3.8, 0], [1.6, .1, .12], '#5a4030'), box([0, 3.4, 0], [1.1, .08, .12], '#5a4030'), ...[-.7, 0, .7].map(x => cyl([x, 3.92, 0], [.07, .14, .07], '#e8e8ee')), box([.28, 2.6, .12], [.3, .34, .2], '#8a8f99')];
const semaforo = (f = 0) => { const k = Math.floor(f / 24) % 3; return [cyl([0, 1.3, 0], [.1, 2.6, .1], '#3a3d46'), box([0, 2.55, 0], [.4, 1.05, .3], '#2a2a30'), ...[['#ff3b3b', 2.8], ['#ffd23b', 2.55], ['#3bd65a', 2.3]].map(([c, y], i) => ball([0, y, .17], [.22, .22, .1], i === k ? c : '#4a4a50', { glow: i === k }))]; };
const pl = (fn, h = 2.1) => [cyl([0, h / 2, 0], [.07, h, .07], '#8a8f99'), ...fn(h)];
const octo = (c, w, y) => [box([0, y, .06], [w * .76, w * .76, .05], c), box([0, y, .06], [w * .76, w * .76, .05], c, { rz: Math.PI / 4 })];
const PLACAS = {
    pare: () => pl((h) => [...octo('#d6403a', .72, h), box([0, h, .1], [.52, .12, .03], '#fff')]),
    proibido: () => pl((h) => [ball([0, h, .06], [.72, .72, .05], '#d6403a'), ball([0, h, .09], [.5, .5, .05], '#fff'), box([0, h, .12], [.44, .09, .03], '#d6403a', { rz: -.78 })]),
    atencao: () => pl((h) => [roofP([0, h, .06], [.86, .74, .06], '#d6403a'), roofP([0, h - .04, .09], [.62, .52, .06], '#ffd23b'), box([0, h - .06, .13], [.07, .24, .02], '#1a1a1a'), ball([0, h - .24, .13], [.07, .07, .02], '#1a1a1a')]),
    velocidade: () => pl((h) => [ball([0, h, .06], [.72, .72, .05], '#d6403a'), ball([0, h, .09], [.52, .52, .05], '#fff'), box([-.08, h, .12], [.07, .28, .02], '#1a1a1a'), box([.08, h, .12], [.07, .28, .02], '#1a1a1a')]),
    onibus: () => pl((h) => [box([0, h, .06], [.62, .62, .05], '#2f6fd6'), box([0, h - .06, .1], [.4, .26, .03], '#fff'), box([0, h + .16, .1], [.14, .12, .03], '#fff')]),
    rua: () => pl((h) => [box([0, h, .06], [1.1, .3, .05], '#2f8a5a'), box([0, h, .1], [1, .2, .03], '#2f8a5a', { ink: 0 }), box([.1, h, .12], [.5, .05, .02], '#fff'), roofP([-.3, h, .12], [.14, .12, .02], '#fff', { rz: -1.57 })]),
    pedestre: () => pl((h) => [box([0, h, .06], [.66, .66, .05], '#2f6fd6'), ball([0, h + .17, .1], [.1, .1, .03], '#fff'), box([0, h - .03, .1], [.1, .3, .02], '#fff')])
};
const cone3 = () => [box([0, .02, 0], [.44, .04, .44], '#2a2a30'), cone([0, .3, 0], [.34, .56, .34], '#ff7a1f'), cyl([0, .3, 0], [.22, .1, .22], '#fff', { ink: 0 })];
const barreira = () => [...[0, 1, 2, 3].map(i => box([-.6 + i * .4, .62, 0], [.4, .2, .08], i % 2 ? '#fff' : '#ff7a1f')), box([-.6, .3, 0], [.08, .6, .08], '#8a8f99'), box([.6, .3, 0], [.08, .6, .08], '#8a8f99')];
const hidrante = () => [cyl([0, .3, 0], [.22, .6, .22], '#d6403a'), ball([0, .64, 0], [.26, .18, .26], '#d6403a'), box([.16, .38, 0], [.12, .1, .1], '#a8302a'), box([-.16, .38, 0], [.12, .1, .1], '#a8302a')];
const lixeira = () => [cyl([0, .34, 0], [.38, .68, .38], '#5a6a8a'), cyl([0, .7, 0], [.42, .08, .42], '#4a5a7a'), box([0, .4, .2], [.2, .06, .02], '#fff', { ink: 0 })];
const caixaCorreio = () => [cyl([0, .4, 0], [.06, .8, .06], '#6a5a4a'), box([0, .9, 0], [.5, .34, .34], '#2f6fd6'), cyl([0, 1.07, 0], [.34, .5, .34], '#2f6fd6', { rz: 1.57 })];
const bancoPraca = () => [box([0, .4, 0], [1.2, .08, .38], '#a5703f', { tex: 'planks' }), box([0, .7, -.18], [1.2, .34, .06], '#a5703f', { tex: 'planks' }), ...[-.5, .5].map(x => box([x, .2, 0], [.08, .4, .36], '#2f2b3d'))];
const pontoOnibus = () => [box([0, 1.1, -.4], [1.8, 1.4, .06], '#bfe3ff', { glow: true }), box([0, 2.0, 0], [2, .1, 1], '#2f6fd6'), ...[-.9, .9].map(x => box([x, 1, -.4], [.07, 2, .07], '#8a8f99')), ...bancoPraca().map(o => ({ ...o, p: [o.p[0], o.p[1], o.p[2] - .1] }))];
// ---------- DINHEIRO ----------
const notaV = (x, y, z, ry = 0, c = '#5fb35a') => [box([x, y, z], [.34, .02, .16], c, { ry }), box([x, y + .012, z], [.18, .01, .09], '#8fd88a', { ry, ink: 0 }), ball([x, y + .02, z], [.07, .01, .07], '#e8dfa0', { ink: 0 })];
const pilhaNotas = (n = 6) => [...[...Array(n)].flatMap((_, i) => notaV(Math.sin(i * 3) * .03, .02 + i * .026, Math.cos(i * 2) * .02, Math.sin(i * 5) * .15, i % 2 ? '#5fb35a' : '#6fc46a')), box([0, .02 + n * .013, 0], [.1, n * .026, .17], '#e8dfa0', { ink: .01 })];
const moeda = (x, y, z, c = '#f2c14e') => [cyl([x, y, z], [.2, .035, .2], c), cyl([x, y + .019, z], [.13, .01, .13], c === '#f2c14e' ? '#ffe08a' : '#d99a5a', { ink: 0 })];
const pilhaMoedas = (c = '#f2c14e', n = 5) => [...[...Array(n)].flatMap((_, i) => moeda(Math.sin(i) * .02, .02 + i * .04, 0, c)), ...moeda(.3, .02, .1, c), ...moeda(-.28, .02, .12, c)];
const bau = () => [box([0, .3, 0], [1.1, .6, .7], '#8a5a32', { tex: 'planks', rep: [3, 1] }), cyl([0, .66, 0], [.7, 1.1, .7], '#9a6a3a', { rz: 1.57, tex: 'planks' }), box([0, .3, .36], [1.12, .1, .04], '#e0b23c'), box([0, .4, .37], [.14, .2, .04], '#e0b23c'), ...pilhaMoedas('#f2c14e', 4).map(o => ({ ...o, p: [o.p[0] + .1, o.p[1] + 1, o.p[2] + .2] }))];
const cofre = () => [box([0, .9, 0], [1.4, 1.8, .9], '#4a4e5a'), ball([0, .95, .46], [.9, .9, .1], '#8a8f99'), ball([0, .95, .53], [.3, .3, .06], '#e0b23c'), box([0, .95, .56], [.5, .06, .04], '#2a2a30')];
// ---------- PRÉDIOS (10 tipos) ----------
const PREDIOS = [
    { n: 'Loja de esquina', w: 2.2, a: 3, c: '#e6b8b8', j: '#bfe3ff', t: 'plano', toldo: '#d6403a' },
    { n: 'Prédio de apartamentos', w: 2.4, a: 6, c: '#e8c9a0', j: '#bfe3ff', t: 'caixa' },
    { n: 'Arranha-céu de vidro', w: 2.2, a: 14, c: '#6a8ab0', j: '#bfe8ff', t: 'antena', vidro: 1 },
    { n: 'Prédio antigo de tijolos', w: 2.4, a: 5, c: '#b5603f', j: '#ffe9a0', t: 'inclinado', tex: 'brick' },
    { n: 'Hotel', w: 2.8, a: 7, c: '#c9b8e0', j: '#bfe3ff', t: 'letreiro', toldo: '#6a3fa0' },
    { n: 'Banco', w: 2.8, a: 3, c: '#e8e2d0', j: '#bfe3ff', t: 'frontao', colunas: 1 },
    { n: 'Torre com relógio', w: 1.8, a: 8, c: '#c9a878', j: '#ffe9a0', t: 'relogio' },
    { n: 'Prédio comercial escalonado', w: 2.8, a: 10, c: '#9aa8b8', j: '#bfe3ff', t: 'escalonado' },
    { n: 'Hospital', w: 3, a: 5, c: '#f4f6fa', j: '#bfe3ff', t: 'cruz' },
    { n: 'Prédio com heliponto', w: 2.4, a: 9, c: '#d8d0c0', j: '#bfe3ff', t: 'heliponto' }
];
function predio(k, f = 0) {
    const P = PREDIOS[k % 10], w = P.w, an = .62, H = P.a * an + .6, d = 1.8, out = [];
    out.push(box([0, H / 2, 0], [w, H, d], P.c, { tex: P.tex || 'plaster', rep: [w, P.a] }));
    const cols = Math.max(2, Math.round(w / .62));
    for (let r = 0; r < P.a; r++)
        for (let c = 0; c < cols; c++) {
            if (r === 0 && (c === Math.floor(cols / 2)))
                continue;
            const x = -w / 2 + (c + .5) * w / cols, y = .8 + r * an, on = R_(r * 7 + c, k) > .35;
            out.push(box([x, y, d / 2 + .02], [P.vidro ? w / cols - .08 : .3, P.vidro ? an - .1 : .34, .04], on ? P.j : '#7a8aa0', { glow: on, ink: .012 }));
        }
    out.push(box([0, .5, d / 2 + .03], [.5, 1, .06], '#7a4a2e', { tex: 'planks' }));
    if (P.toldo)
        out.push(box([0, 1.12, d / 2 + .3], [w, .1, .6], P.toldo, { rz: .0 }), box([0, 1.0, d / 2 + .56], [w, .22, .05], '#fff'));
    if (P.colunas)
        for (const x of [-1.1, -.55, .55, 1.1])
            out.push(cyl([x, .8, d / 2 + .3], [.16, 1.6, .16], '#f4f0e0'));
    const top = H;
    switch (P.t) {
        case 'plano':
            out.push(box([0, top + .08, 0], [w + .1, .16, d + .1], '#8a8f99'));
            break;
        case 'caixa':
            out.push(box([0, top + .08, 0], [w + .1, .16, d + .1], '#8a8f99'), cyl([-.5, top + .6, 0], [.6, .9, .6], '#a5703f', { tex: 'planks' }), cone([-.5, top + 1.2, 0], [.7, .3, .7], '#6a4a32'));
            break;
        case 'antena':
            out.push(box([0, top + .08, 0], [w, .16, d], '#8a8f99'), cyl([0, top + 1, 0], [.06, 2, .06], '#8a8f99'), ball([0, top + 2.05, 0], [.14, .14, .14], '#ff3b3b', { glow: Math.floor(f / 15) % 2 === 0 }));
            break;
        case 'inclinado':
            out.push(roofP([0, top + .5, 0], [w + .3, 1, d + .2], '#7a3a2a'), box([.7, top + 1, 0], [.3, .9, .3], '#8a5a42', { tex: 'brick' }));
            break;
        case 'letreiro':
            out.push(box([0, top + .08, 0], [w, .16, d], '#8a8f99'), box([0, top + .55, .3], [w * .8, .7, .1], '#ffd23b', { glow: true }), box([0, top + .55, .36], [w * .6, .12, .03], '#d6403a'));
            break;
        case 'frontao':
            out.push(roofP([0, top + .45, d / 2 - .1], [w + .3, .9, .3], '#e8e2d0', { tex: null }), box([0, top + .08, 0], [w, .16, d], '#c9c2b0'));
            break;
        case 'relogio':
            out.push(cone([0, top + 1, 0], [w, 2, w], '#7a3a2a'), box([0, top - .8, d / 2 + .03], [.9, .9, .1], '#fff'), box([0, top - .68, d / 2 + .09], [.06, .4, .03], '#1a1a1a'), box([.14, top - .8, d / 2 + .09], [.28, .06, .03], '#1a1a1a', { rz: -.4 }));
            break;
        case 'escalonado':
            out.push(box([0, top + .8, 0], [w * .7, 1.6, d * .7], P.c), box([0, top + 2, 0], [w * .4, 1, d * .4], P.c), cyl([0, top + 3.1, 0], [.06, 1.2, .06], '#8a8f99'));
            break;
        case 'cruz':
            out.push(box([0, top + .08, 0], [w, .16, d], '#8a8f99'), box([0, top + .7, d / 2 - .1], [.8, .24, .1], '#d6403a'), box([0, top + .7, d / 2 - .1], [.24, .8, .1], '#d6403a'));
            break;
        case 'heliponto':
            out.push(box([0, top + .08, 0], [w, .16, d], '#8a8f99'), cyl([0, top + .2, 0], [1.4, .06, 1.4], '#3a3d46'), box([-.2, top + .25, 0], [.1, .5, .04], '#fff', { ink: 0 }), box([.2, top + .25, 0], [.1, .5, .04], '#fff', { ink: 0 }), box([0, top + .25, 0], [.4, .1, .04], '#fff', { ink: 0 }));
            break;
    }
    return out;
}
// ---------- CASAS (20 tipos) ----------
// [parede, telhado, andares, forma, varanda, chaminé, garagem, porta, janela-moldura, textura]
const CASAS = [
    ['#e8c9a0', '#b5453a', 1, 'duas', 0, 1, 0, '#7a4a2e', 'brick'], ['#c9d8e8', '#6a7a9a', 1, 'duas', 1, 0, 0, '#d6403a', 'plaster'],
    ['#e6b8b8', '#8a3a3a', 2, 'duas', 0, 1, 0, '#4a3a2a', 'plaster'], ['#d8e8c0', '#5a8a4a', 1, 'plana', 0, 0, 1, '#2f6fd6', 'plaster'],
    ['#f4f0e0', '#b5453a', 2, 'duas', 1, 1, 1, '#6a3a22', 'plaster'], ['#b5603f', '#4a3a3a', 1, 'duas', 0, 1, 0, '#2f2b3d', 'brick'],
    ['#fdf0b0', '#d6803a', 1, 'quatro', 0, 0, 0, '#2f8a5a', 'plaster'], ['#a8c8a0', '#6a4a32', 2, 'plana', 1, 0, 0, '#7a4a2e', 'plaster'],
    ['#dcdcec', '#3a4a7a', 1, 'duas', 1, 0, 1, '#d6403a', 'plaster'], ['#8a6a4a', '#5a3a2a', 1, 'chale', 1, 1, 0, '#3a2a20', 'planks'],
    ['#f2d0d8', '#9a4a6a', 2, 'torre', 0, 0, 0, '#7a4a2e', 'plaster'], ['#c9b89a', '#7a5a3a', 1, 'duas', 0, 1, 1, '#4a6a3a', 'stone'],
    ['#ffffff', '#2f6fd6', 2, 'plana', 0, 0, 1, '#2f2b3d', 'plaster'], ['#e0a878', '#8a3a2a', 1, 'quatro', 1, 1, 0, '#6a3a22', 'brick'],
    ['#9ab8d8', '#4a5a7a', 2, 'duas', 1, 0, 0, '#fff', 'plaster'], ['#d8c8f0', '#6a4a9a', 1, 'chale', 0, 0, 0, '#2f8a5a', 'plaster'],
    ['#f0e0c0', '#a8452a', 1, 'duas', 1, 1, 1, '#6a3a22', 'stone'], ['#7a8a9a', '#3a3d46', 2, 'plana', 0, 0, 1, '#d6403a', 'plaster'],
    ['#ffd0a0', '#c9602a', 2, 'torre', 1, 1, 0, '#2f6fd6', 'brick'], ['#b8d8c8', '#2f6a5a', 1, 'quatro', 1, 0, 1, '#7a4a2e', 'plaster']
];
function casaTipo(n, f = 0) {
    const [wall, roof, an, forma, varanda, chamine, garagem, porta, tex] = CASAS[n % 20], w = 2.2 + (n % 3) * .25, H = 1.2 * an + .1, d = 1.6, out = [];
    out.push(box([0, H / 2 + .1, 0], [w, H, d], wall, { tex, rep: [w * 1.3, H * 1.6] }), box([0, .05, 0], [w + .1, .1, d + .1], '#9a948a', { tex: 'stone' }));
    if (forma === 'duas')
        out.push(roofP([0, H + .1 + .6, 0], [w + .4, 1.2, d + .3], roof));
    else if (forma === 'quatro')
        out.push(cone([0, H + .1 + .55, 0], [w * 1.25, 1.1, d * 1.5], roof, { tex: 'roof', rep: [4, 2] }));
    else if (forma === 'chale')
        out.push(roofP([0, H + .1 + .95, 0], [w + .5, 1.9, d + .4], roof));
    else if (forma === 'plana')
        out.push(box([0, H + .17, 0], [w + .2, .14, d + .2], roof), box([0, H + .32, d / 2 + .05], [w + .2, .16, .08], wall));
    else if (forma === 'torre')
        out.push(roofP([0, H + .1 + .5, 0], [w + .3, 1, d + .2], roof), cyl([-w / 2 + .1, H / 2 + .5, d / 2 - .1], [.8, H + 1, .8], wall, { tex }), cone([-w / 2 + .1, H + 1.3, d / 2 - .1], [1, .9, 1], roof, { tex: 'roof', rep: [3, 1] }));
    out.push(box([.3 * (n % 2 ? 1 : -1), .75, d / 2 + .03], [.5, 1.3, .06], porta, { tex: 'planks' }), ball([.3 * (n % 2 ? 1 : -1) + .15, .72, d / 2 + .08], [.06, .06, .04], '#e0b23c', { ink: 0 }));
    for (let a = 0; a < an; a++)
        for (const x of (n % 2 ? [-.7, .75] : [-.75, .7])) {
            if (a === 0 && Math.abs(x - .3 * (n % 2 ? 1 : -1)) < .5)
                continue;
            out.push(...jan(x, 1.55 + a * 1.2 - (a ? 0 : 0), d / 2 + .02, .44, .56));
        }
    if (an > 1)
        out.push(...jan(n % 2 ? .3 : -.3, 1.55, d / 2 + .02, .44, .56));
    if (chamine)
        out.push(box([w / 2 - .4, H + 1.1, -.2], [.3, .9, .3], '#8a5a42', { tex: 'brick' }));
    if (varanda)
        out.push(box([0, .22, d / 2 + .45], [w, .12, .8], '#a5703f', { tex: 'planks' }), ...[-w / 2 + .1, w / 2 - .1].map(x => box([x, .9, d / 2 + .8], [.1, 1.4, .1], '#f4f0e0')), box([0, 1.62, d / 2 + .5], [w, .1, .9], roof));
    if (garagem)
        out.push(box([w / 2 + .6, .6, 0], [1.1, 1.1, d - .2], wall, { tex }), roofP([w / 2 + .6, 1.4, 0], [1.3, .5, d], roof), box([w / 2 + .6, .5, d / 2 - .06], [.9, .9, .05], '#cfd3da', { tex: 'planks', rep: [3, 1] }));
    return out;
}
// ---------- RUAS ----------
const ruaConcreto = (f = 0, vel = 0, larg = 3.6) => {
    const o = [box([0, .006, -12], [larg, .02, 44], '#7e828c', { tex: 'stone', rep: [larg * 3, 80], ink: 0 }), box([-larg / 2 - .6, .05, -12], [1.2, .1, 44], '#c9c6bc', { tex: 'stone', rep: [3, 80], ink: 0 }), box([larg / 2 + .6, .05, -12], [1.2, .1, 44], '#c9c6bc', { tex: 'stone', rep: [3, 80], ink: 0 })];
    const per = 1.6, off = (f * vel) % per;
    for (let z = 4; z > -34; z -= per)
        o.push(box([0, .02, z + off], [.14, .01, .8], '#ffd23b', { ink: 0 }));
    return o;
};
const ruaTerra = (f = 0, larg = 4) => [box([0, .006, -12], [larg, .02, 44], '#a87a4a', { tex: 'stone', rep: [larg * 4, 90], ink: 0 }), ...[-.7, .7].map(x => box([x, .02, -12], [.45, .01, 44], '#8a6038', { ink: 0 })), box([0, .02, -12], [.5, .01, 44], '#b88a58', { ink: 0 }),
    ...[...Array(14)].flatMap((_, i) => [ball([(R_(i, 3) - .5) * larg * 1.2, .06, 2 - i * 2.4], [.18 + R_(i, 5) * .2, .12, .16], '#8a7a6a', { tex: 'stone' }), ...(i % 3 === 0 ? [ball([(R_(i, 8) > .5 ? 1 : -1) * (larg / 2 + .3), .12, 1 - i * 2.4], [.4, .3, .3], '#7a9a4a', { tex: 'grass' })] : [])])];
const calcada = (lado = 1, larga = false) => [box([lado * 2.9, .06, -12], [1.4, .12, 44], '#c9c6bc', { tex: 'stone', rep: [4, 80], ink: 0 }), ...(larga ? [box([lado * 6.9, .055, -12], [6.6, .11, 44], '#b9b5ab', { tex: 'stone', rep: [12, 80], ink: 0 })] : [])];
const fileira = (fn, x, z0, passo, n, ry = 0, f = 0) => [...Array(n)].flatMap((_, i) => at(fn(f, i), x, z0 - i * passo, ry));
// ---------- NUVENS ----------
const nuvemGorda = (x, y, z, c = '#ffffff') => cloud(x, y, z, c);
const nuvemLonga = (x, y, z, c = '#ffffff') => [ball([x, y - .3, z], [6.4, .8, 1.3], tom(c, -.1), { ink: .05, sombra: false, brilho: .55 }), ...[[-2.4, 0, 1.4], [-1.2, .15, 1.9], [0, .2, 2.2], [1.3, .15, 1.8], [2.5, 0, 1.3]].map(([a, b, s]) => ball([x + a, y + b, z], [s, s * .62, s * .45], c, { ink: .05, sombra: false, brilho: .55 }))];
const nuvemChuva = (x, y, z) => [ball([x, y - .6, z], [7, 1.4, 2], '#5e6676', { ink: .05, sombra: false, brilho: .55 }), ...[[0, 0, 2.8], [1.6, -.2, 2.2], [-1.6, -.25, 2], [.5, .5, 2]].map(([a, b, s]) => ball([x + a, y + b, z], [s, s * .66, s * .45], '#7c8493', { ink: .05, sombra: false, brilho: .55 }))];
// ---------- MUNDOS NOVOS ----------
const CT = { dia: CEUS.dia, tarde: CEUS.tarde, noite: CEUS.noite, chuva: ['#5a6272', '#aab0ba'], neve: ['#9aa8bc', '#e8eef6'], deserto: ['#4e9ae0', '#fff0c0'], praia: ['#3a98e6', '#d8f4ff'] };
const predRua = (f, lado, ini, n, passo, off = 0) => [...Array(n)].flatMap((_, i) => at(predio(i * 3 + off + (lado > 0 ? 1 : 0), f), lado * (3.1 + (i % 2) * .4), ini - i * passo, lado > 0 ? -Math.PI / 2 : Math.PI / 2));
const casaRua = (f, lado, ini, n, passo, off = 0) => [...Array(n)].flatMap((_, i) => at(casaTipo(off + i * 3 + (lado > 0 ? 1 : 0), f), lado * 4.6, ini - i * passo, lado > 0 ? -Math.PI / 2 : Math.PI / 2));
Object.assign(MUNDOS, { cidade: 'Cidade (prédios)', bairro: 'Bairro (casas)', estrada: 'Estrada', terra: 'Estrada de terra', floresta: 'Floresta', neve: 'Neve', chuva: 'Chuva na cidade', ventania: 'Ventania', deserto: 'Deserto', praia: 'Praia', parque: 'Parque', transito: 'Trânsito (placas e cones)', banco: 'Banco (dinheiro)', tesouro: 'Tesouro (moedas e baú)', centro: 'Centro movimentado' });
// ---------- FRENTE DE CASA: fachada com porta de verdade que abre (window._PORTA de 0 = fechada a 1 = aberta) ----------
function fachadaCasa(f, abre = 0) {
    const W = 6.4, H = 2.9, zf = -2.3, dw = 1.0, dh = 2.1, hx = -dw / 2, o = [];
    const lw = W / 2 - dw / 2, pa = { tex: 'plaster', rep: [2.4, 2.4], ink: 0 }; // parede com o vão da porta (para a porta abrir de verdade)
    o.push(box([-(W / 2 + dw / 2) / 2, (dh + .1) / 2, zf - .4], [lw, dh + .1, .8], '#f0dcc0', pa), box([(W / 2 + dw / 2) / 2, (dh + .1) / 2, zf - .4], [lw, dh + .1, .8], '#f0dcc0', pa), box([0, (H + dh + .1) / 2, zf - .4], [W, H - dh - .1, .8], '#f0dcc0', { ...pa, rep: [5, 1] }));
    o.push(box([-(W / 2 + dw / 2) / 2, .08, zf - .4], [lw + .07, .16, .84], '#9a948a', { tex: 'stone' }), box([(W / 2 + dw / 2) / 2, .08, zf - .4], [lw + .07, .16, .84], '#9a948a', { tex: 'stone' }));
    // dentro da casa: sala com luz quente, quadro e abajur (aparece pela porta aberta)
    o.push(box([0, 1.3, zf - 2.2], [3, 2.6, .1], '#f2c58a', { ink: 0 }), box([0, .02, zf - 1.4], [3, .04, 1.8], '#a5703f', { tex: 'planks', ink: 0 }), box([0, 2.62, zf - 1.4], [3, .04, 1.8], '#fff1d6', { ink: 0 }), box([-1.2, 1.3, zf - 1.4], [.06, 2.6, 1.8], '#e8b878', { ink: 0 }), box([1.2, 1.3, zf - 1.4], [.06, 2.6, 1.8], '#e8b878', { ink: 0 }), box([-.25, 1.55, zf - 2.14], [.5, .38, .03], '#5a8ac8'), ball([.42, 1.25, zf - 1.95], [.3, .26, .3], '#ffe9a0', { glow: true, ink: 0 }), cyl([.42, .55, zf - 1.95], [.05, 1.1, .05], '#2f2b3d'), box([-.55, .3, zf - 1.8], [.7, .45, .35], '#c0504a'));
    o.push(roofP([0, H + .72, zf - .55], [W + .6, 1.44, 1.5], '#b5453a'), box([0, H + .05, zf + .02], [W + .3, .1, .06], '#fdfdfd'));
    for (const x of [-2.1, 2.1])
        o.push(...jan(x, 1.55, zf + .02, .9, .8), box([x, 1.06, zf + .12], [1.1, .16, .24], '#8a5a3a'), ...at(flowers(4), x, zf + .25));
    // batente, degrau, luz e número
    o.push(box([0, dh + .1, zf + .03], [dw + .3, .14, .1], '#fdfdfd'), box([-dw / 2 - .08, dh / 2 + .05, zf + .03], [.14, dh + .1, .1], '#fdfdfd'), box([dw / 2 + .08, dh / 2 + .05, zf + .03], [.14, dh + .1, .1], '#fdfdfd'));
    o.push(box([0, .08, zf + .35], [dw + .8, .16, .7], '#b8b2a8', { tex: 'stone' }), box([0, .2, zf + .2], [dw + .5, .08, .4], '#c9c3b8', { tex: 'stone' }));
    o.push(box([dw / 2 + .45, 2.05, zf + .1], [.18, .26, .14], '#2f2b3d'), ball([dw / 2 + .45, 1.98, zf + .18], [.12, .12, .1], '#ffe9a0', { glow: true, ink: 0 }), box([-dw / 2 - .45, 1.7, zf + .03], [.3, .2, .03], '#2f2b3d'));
    o.push(box([-1.3, .55, zf + .55], [.5, .02, .7], '#a8452a', { ink: 0 }), box([0, .17, zf + .55], [.8, .03, .45], '#a8452a', { tex: 'planks', ink: 0 })); // capacho
    // lado de dentro (luz quente que aparece quando a porta abre)
    // a porta gira na dobradiça (lado esquerdo) para dentro da casa
    const a = 1.2 * abre, cx = hx + dw / 2 * Math.cos(a), cz = zf - .02 - dw / 2 * Math.sin(a);
    o.push(box([cx, dh / 2 + .02, cz], [dw, dh, .07], '#6a3a22', { tex: 'planks', ry: a }));
    const mx = hx + (dw - .14) * Math.cos(a), mz = zf - .02 - (dw - .14) * Math.sin(a) + .06 * Math.cos(a);
    o.push(ball([mx, 1.02, mz], [.08, .08, .08], '#e0b23c', { ink: 0 }));
    return o;
}
Object.assign(ENVS, {
    frente_casa: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 60, back: [...hills('#8aa85a', -34), ...nuvemGorda(-5 + f / 85, 10, -33), ...nuvemLonga(6, 12, -35),
            ...at(casaTipo(4, f), -7.2, -6), ...at(casaTipo(9, f), 7.4, -6.5), ...at(arvCarvalho(f), -4.4, -3.6), ...at(arvCerejeira(f), 4.6, -3.4), ...fachadaCasa(f, window._PORTA || 0)],
        near: [ground('#7aa04e', 'grass', 24), box([0, .006, 1], [1.3, .02, 6.6], '#c9b89a', { tex: 'stone', rep: [1.3, 6.6], ink: 0 }), ...at(arvArbusto(f), -2.6, -1.4), ...at(arvArbusto(f), 2.7, -1.5), ...at(flowers(8), -1.6, -.9), ...at(flowers(8), 1.7, -1)],
        rim: { c: '#fff2c0', lado: 1 }, particles: ['folhas', f, 6, '#9bc84a'] }),
});
Object.assign(MUNDOS, { frente_casa: 'Frente de casa (porta que abre)' });
Object.assign(ENVS, {
    cidade: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 60, back: [...hills('#8a9aa8', -36), ...nuvemGorda(-6 + f / 80, 11, -34), ...nuvemLonga(7 - f / 120, 13, -36), ...predRua(f, -1, -4, 7, 5.2), ...predRua(f, 1, -6, 7, 5.2, 1), ...at(semaforo(f), 1.95, -3.4), ...at(PLACAS.pare(), -1.95, -2.6), ...at(PLACAS.pedestre(), 1.95, -6), ...at(posteLuz(), -2.1, -4.5), ...at(posteLuz(), 2.2, -8)], near: [ground('#6a6a74', 'stone', 90), ...ruaConcreto(f, 0), ...calcada(-1, true), ...calcada(1, true)], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 16] }),
    centro: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 60, back: [...hills('#8a9aa8', -36), ...nuvemGorda(-3 + f / 90, 12, -34), ...predRua(f, -1, -3, 8, 4.6, 2), ...predRua(f, 1, -4, 8, 4.6, 5), ...at(semaforo(f), -1.95, -3.6), ...at(PLACAS.pare(), 1.95, -3), ...at(PLACAS.pedestre(), -1.95, -6.5), ...at(posteAntigo(), 2.1, -5.5), ...at(hidrante(), 2.0, -1.6), ...at(lixeira(), -2.05, -1.8), ...at(pontoOnibus(), 2.9, -4.6, -Math.PI / 2), ...at(caixaCorreio(), -2.05, -4.6)], near: [ground('#6a6a74', 'stone', 90), ...ruaConcreto(f, .05), ...calcada(-1, true), ...calcada(1, true)], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 16] }),
    bairro: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 60, back: [...hills('#8aa85a', -34), ...nuvemGorda(-5 + f / 85, 10, -33), ...nuvemLonga(6, 12, -35), ...casaRua(f, -1, -2.5, 8, 4.2), ...casaRua(f, 1, -4.5, 8, 4.2, 9), ...at(arvCarvalho(f), -2.6, -3.8), ...at(arvCerejeira(f), 2.7, -3.2), ...at(posteLuz(), 2.4, -6.4), ...at(arvArbusto(f), -2.6, -1.2)], near: [ground('#7aa04e', 'grass', 24), ...ruaConcreto(f, 0, 3.6), ...calcada(-1), ...calcada(1), ...at(flowers(9), -2.2, -.8)], rim: { c: '#fff2c0', lado: 1 }, particles: ['folhas', f, 10, '#9bc84a'] }),
    estrada: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 70, back: [...hills('#7a9a58', -40), ...nuvemLonga(-4 + f / 70, 12, -38), ...nuvemGorda(8, 10, -36), ...fileira(posteEnergia, -2.8, -2, 8, 5), ...at(PLACAS.velocidade(), 2.4, -2), ...at(PLACAS.atencao(), 2.5, -9), ...fileira((ff, i) => arvCarvalho(ff), 5.5, -1, 6, 5, 0, f)], near: [ground('#7aa04e', 'grass', 24), ...ruaConcreto(f, .45, 4.6)], rim: { c: '#fff2c0', lado: 1 }, particles: ['velocidade', f, 8] }),
    terra: (f) => ({ sky: CT.dia, sun: '#c0a070', amb: '#a09490', fogDist: 60, back: [...hills('#9a9a58', -34), ...nuvemGorda(-4 + f / 90, 10, -33), ...at(arvSeca(), -3.2, -3.6), ...at(arvSeca(), 3.6, -6), ...at(arvPinheiro(f), 4.2, -3), ...at(fence(14), -2.9, -1.6), ...at(arvArbusto(f, '#7a9a4a'), 2.8, -1.6)], near: [ground('#9a8a58', 'grass', 22), ...ruaTerra(f)], rim: { c: '#ffd89a', lado: 1 }, particles: ['poeira_veiculo', f, 20] }),
    floresta: (f) => ({ sky: ['#3a6a5a', '#b8d8b0'], sun: '#a8b88a', amb: '#7a9a8a', fog: '#8ab09a', fogDist: 36, back: [...hills('#2f5a3a', -26), ...[...Array(12)].flatMap((_, i) => at(i % 3 ? arvPinheiro(f, 3.6 + R_(i) * 1.6) : arvCarvalho(f, '#3f8a4a'), (i % 2 ? 1 : -1) * (2.4 + R_(i, 2) * 3.6), -2 - i * 1.9))], near: [ground('#4a6a3a', 'grass', 20), box([0, .006, -12], [2.4, .02, 40], '#8a6a44', { tex: 'stone', rep: [10, 90], ink: 0 }), ...at(arvArbusto(f), -1.8, -.8), ...at(flowers(7), 1.7, -.5)], rim: { c: '#e8f0a0', lado: 1 }, particles: ['vagalume', f, 14] }),
    neve: (f) => ({ sky: CT.neve, sun: '#a8b0c0', amb: '#a8b0c4', fog: '#e8eef6', fogDist: 40, back: [...hills('#dce6f0', -30), ...[...Array(10)].flatMap((_, i) => at(arvPinheiro(f, 3.2 + R_(i) * 1.2).map(o => o.c === '#6b4a32' ? o : { ...o, c: i % 2 ? '#e8f0f8' : '#c8d8e4' }), (i % 2 ? 1 : -1) * (2 + R_(i, 2) * 4), -2 - i * 2.2))], near: [ground('#f2f6fb', 'grass', 20), ...at(casaTipo(9).map(o => o.m === 'roof' ? { ...o, c: '#f4f8fc' } : o), 3.2, -4.5, -.5)], rim: { c: '#cfe4ff', lado: 1 }, particles: ['neve', f, 70] }),
    chuva: (f) => ({ sky: CT.chuva, sun: '#7a8290', amb: '#7a8290', fog: '#8a929e', fogDist: 40, lights: [{ p: [2.8, 2.8, -2], c: '#8a7a50' }], back: [...hills('#6a7a8a', -34), ...nuvemChuva(-4, 12, -30), ...nuvemChuva(6, 13, -32), ...predRua(f, -1, -4, 6, 5.2), ...predRua(f, 1, -6, 6, 5.2, 4), ...at(posteLuz(), 2.9, -3), ...at(posteAntigo(), -2.9, -6)], near: [ground('#4a4e58', 'stone', 90), ...ruaConcreto(f, 0), ...calcada(-1, true), ...calcada(1, true)], rim: { c: '#9fb4d8', lado: 1 }, particles: ['chuva', f, 90] }),
    ventania: (f) => ({ sky: ['#5a82b8', '#cfe0f0'], sun: '#b0a890', amb: '#98a0aa', back: [...hills('#7a9a58', -30), ...nuvemLonga(-6 + f / 28, 10, -30), ...nuvemLonga(3 + f / 36, 13, -33), ...nuvemGorda(-8 + f / 40, 8, -34), ...at(arvCarvalho(f * 3, '#4f9a52').map(o => ({ ...o, rz: .12 + Math.sin(f / 9) * .04 })), -3, -5), ...at(arvPinheiro(f * 3), 3.4, -4.6), ...at(arvPalmeira(f * 3), 4.8, -7)], near: [ground('#7a9a4e', 'grass', 20), ...at(flowers(9), -2, -.6).map((o) => ({ ...o, p: [o.p[0] + Math.sin(f / 5) * .03, o.p[1], o.p[2]] }))], rim: { c: '#fff2c0', lado: 1 }, particles: ['vento', f, 40, '#8bc34a'] }),
    deserto: (f) => ({ sky: CT.deserto, sun: '#d8b070', amb: '#b0a08a', fogDist: 60, back: [...hills('#d8b070', -32), ...[-9, 8].map((x, i) => box([x, 2 + i, -26], [8, 4 + i * 2, 5], '#c98a58', { tex: 'stone', rep: [3, 2] })), ...nuvemLonga(-5 + f / 120, 12, -36), ...at(cacto(), -3, -4), ...at(cacto(), 3.2, -7), ...at(rocks('#b9966a'), 2.2, -2.4)], near: [ground('#e6c88a', 'grass', 22), ...at(rocks('#b9966a'), -2.4, -1)], rim: { c: '#ffe4a0', lado: 1 }, particles: ['poeira', f, 18] }),
    praia: (f) => ({ sky: CT.praia, sun: '#e0c888', amb: '#a8a4a0', back: [box([0, .015, -17], [70, .03, 26], '#2f9fd8', { tex: 'water', rep: [28, 10], ink: 0 }), box([0, .02, -4.2], [70, .03, 1.2], '#ffffff', { ink: 0 }), ...nuvemGorda(-4 + f / 90, 11, -34), ...nuvemLonga(7, 13, -36), ...at(arvPalmeira(f), -2.6, -2.4), ...at(arvPalmeira(f), 2.9, -3.6), ...at(rocks('#b9a58a'), 1.8, -1.8)], near: [box([0, -.5, 8], [70, 1, 24], '#f0dca0', { tex: 'grass', rep: 22, ink: 0 })], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 8] }),
    parque: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#7aa85a', -32), ...nuvemGorda(-4 + f / 90, 10, -33), ...nuvemLonga(7, 12, -35), ...at(arvCarvalho(f), -3.4, -5), ...at(arvCerejeira(f), 3.4, -4.4), ...at(arvIpe(f), 5.4, -7.6), ...at(bancoPraca(), -2.2, -2.2), ...at(posteAntigo(), 2.5, -2.4), ...at(lixeira(), -3.1, -2.4), ...sea('#4a9ae0', -12).map(o => ({ ...o, p: [o.p[0], o.p[1], -14] }))], near: [ground('#7aa04e', 'grass', 24), path('#c9b89a', 2.2, 'stone'), ...at(flowers(10), -1.9, -.6), ...at(flowers(8), 1.9, -.9)], rim: { c: '#fff2c0', lado: 1 }, particles: ['folhas', f, 8, '#d99a3c'] }),
    transito: (f) => ({ sky: CT.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#8a9aa8', -34), ...nuvemGorda(-5 + f / 90, 11, -33), ...predRua(f, -1, -5, 5, 5.4), ...predRua(f, 1, -7, 5, 5.4, 6), ...at(semaforo(f), -1.95, -3.4), ...at(PLACAS.pare(), 1.95, -2.8), ...at(PLACAS.proibido(), 1.95, -5), ...at(PLACAS.atencao(), -1.95, -5.6), ...at(PLACAS.velocidade(), 1.95, -7.2), ...at(PLACAS.onibus(), -1.95, -8), ...at(PLACAS.rua(), 1.95, -9.4), ...at(PLACAS.pedestre(), -1.95, -10.2), ...at(cone3(), -1.55, -5.4), ...at(cone3(), -1.55, -6.2), ...at(barreira(), 1.5, -8.6)], near: [ground('#6a6a74', 'stone', 90), ...ruaConcreto(f, 0), ...calcada(-1, true), ...calcada(1, true)], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 10] }),
    banco: (f) => ({ sky: CEUS.quente, sun: '#8a7458', amb: '#a89080', lights: [{ p: [0, 2.8, .8], c: '#c8a860' }], back: [...room('#e8e2d0', '#8a7a6a', 'plaster', 'marble'), ...at(cofre(), 0, -2.6), ...at(column(3.4), -1.9, -1.8), ...at(column(3.4), 1.9, -1.8), ...at(pilhaNotas(9), -1.1, -1.5, .3, 0), ...at(pilhaNotas(7), 1.2, -1.2, -.4, 0), ...at(pilhaMoedas('#f2c14e', 6), 1.9, -.7), ...at(pilhaMoedas('#b87333', 6), -1.9, -.6), ...at(shelf(1.4), 2.7, -2.5, -1.2, 1.2)], near: [], particles: ['poeira', f, 22], rim: { c: '#ffd890', lado: 1 } }),
    tesouro: (f) => ({ sky: ['#1a1030', '#4a3060'], sun: '#8a7458', amb: '#8a7898', lights: [{ p: [-1.5, 2, .5], c: '#ffb050' }, { p: [1.5, 2, .5], c: '#ffb050' }], back: [...room('#4a3a4a', '#6a5a4a', 'stone', 'stone'), ...at(bau(), 0, -1.9), ...at(pilhaMoedas('#f2c14e', 7), -1.2, -1.2), ...at(pilhaMoedas('#b87333', 7), 1.3, -1.1), ...at(pilhaMoedas('#f2c14e', 5), 1.8, -2.2), ...at(torch(), -2.5, -2.6), ...at(torch(), 2.5, -2.6)], near: [], particles: ['brasas', f, 22], rim: { c: '#ffb870', lado: 1 }, glows: [{ p: [0, .8, -1.5], r: 1.5, c: '#ffd070' }] })
});
function arvIpe(f) { return arvCarvalho(f, '#f2c230'); }
// ---------- PARTÍCULAS NOVAS ----------
{
    const _p = particles;
    particles = function (kind, f, n = 90, cor) {
        const rnd = (i, k) => R_(i, k);
        if (kind === 'chuva') {
            x2.save();
            x2.strokeStyle = 'rgba(210,226,255,.55)';
            x2.lineCap = 'round';
            for (let i = 0; i < n; i++) {
                const s = 18 + rnd(i, 3) * 26, x = (rnd(i, 1) * W + f * 9 * 1.1) % W, y = ((rnd(i, 2) * H + f * (46 + s)) % (H + 80)) - 40;
                x2.lineWidth = 3 + rnd(i, 4) * 2;
                x2.beginPath();
                x2.moveTo(x, y);
                x2.lineTo(x - s * .35, y + s * 1.5);
                x2.stroke();
            }
            x2.restore();
            return;
        }
        if (kind === 'vento') {
            x2.save();
            x2.lineCap = 'round';
            for (let i = 0; i < n; i++) {
                const L = 120 + rnd(i, 3) * 260, y = rnd(i, 2) * H, sp = 30 + rnd(i, 4) * 36, x = ((rnd(i, 1) * (W + L) + f * sp) % (W + L * 2)) - L, w = Math.sin(f / 10 + i) * 14;
                if (i % 4 === 0) {
                    x2.save();
                    x2.translate(x, y + w * 2);
                    x2.rotate(f / 6 + i);
                    x2.fillStyle = cor || '#d99a3c';
                    x2.strokeStyle = '#150b10';
                    x2.lineWidth = 3;
                    x2.beginPath();
                    x2.ellipse(0, 0, 18, 8, 0, 0, 7);
                    x2.fill();
                    x2.stroke();
                    x2.restore();
                }
                else {
                    x2.strokeStyle = 'rgba(255,255,255,.6)';
                    x2.lineWidth = 4 + rnd(i, 5) * 3;
                    x2.beginPath();
                    x2.moveTo(x, y);
                    x2.bezierCurveTo(x + L * .3, y - 30 + w, x + L * .6, y + 30 - w, x + L, y);
                    x2.stroke();
                }
            }
            x2.restore();
            return;
        }
        if (kind === 'velocidade') {
            x2.save();
            x2.lineCap = 'round';
            for (let i = 0; i < n; i++) {
                const L = 260 + rnd(i, 3) * 380, y = rnd(i, 2) * H * .9 + H * .06, x = (((rnd(i, 1) * (W + L) - f * (70 + rnd(i, 4) * 60)) % (W + L)) + (W + L)) % (W + L) - L;
                x2.strokeStyle = `rgba(255,255,255,${.22 + rnd(i, 6) * .3})`;
                x2.lineWidth = 4 + rnd(i, 5) * 4;
                x2.beginPath();
                x2.moveTo(x, y);
                x2.lineTo(x + L, y);
                x2.stroke();
            }
            x2.restore();
            return;
        }
        if (kind === 'poeira_veiculo') {
            x2.save();
            for (let i = 0; i < n; i++) {
                const k = ((f * 3 + i * 17) % 100) / 100, x = rnd(i, 1) * W * .9 + 30 - k * 120, y = H * (.56 + rnd(i, 2) * .14) - k * 130, r = 20 + k * 70 * (.5 + rnd(i, 3));
                x2.globalAlpha = (1 - k) * .4;
                x2.fillStyle = '#d8b88a';
                x2.beginPath();
                x2.arc(x, y, r, 0, 7);
                x2.fill();
            }
            x2.restore();
            return;
        }
        if (kind === 'estrelas') {
            x2.save();
            for (let i = 0; i < n; i++) {
                const a = .3 + .7 * Math.abs(Math.sin(f / 20 + i * 2));
                x2.fillStyle = `rgba(255,255,230,${a})`;
                x2.beginPath();
                x2.arc(rnd(i, 1) * W, rnd(i, 2) * H * .45, 2 + rnd(i, 3) * 4, 0, 7);
                x2.fill();
            }
            x2.restore();
            return;
        }
        return _p(kind, f, n, cor);
    };
}
// ---------- CÂMERAS NOVAS ----------
Object.assign(CAMS, { baixa: 'Câmera baixa (herói)', alta: 'Câmera alta (de cima)', giro: 'Giro em volta', tremor: 'Tremor (impacto)', zoom_rapido: 'Zoom rápido', panorama: 'Panorâmica lateral', tras: 'Por cima do ombro', acompanha: 'Acompanha o movimento' });
{
    const _c = camDe;
    camDe = function (tipo, f, n) {
        const h = n || 1;
        if (tipo === 'baixa')
            return cam(f, n, [0, .45, 3.8], [0, .5, 3.2], [0, 1.7, 0]);
        if (tipo === 'alta')
            return cam(f, n, [0, 3.6, 3.6], [0, 3.2, 3.9], [0, .7, 0]);
        if (tipo === 'giro') {
            const a0 = -.9, a1 = .9, k = f / h, a = a0 + (a1 - a0) * CURVA.suave(k);
            return camP(f, [[0, [Math.sin(a) * 4.6, 1.5, Math.cos(a) * 4.6]], [n, [Math.sin(a) * 4.6, 1.5, Math.cos(a) * 4.6]]], [[0, [0, 1.15, 0]], [n, [0, 1.15, 0]]], 40);
        }
        if (tipo === 'tremor') {
            const c = cam(f, n, [0, 1.5, 4.2], [0, 1.5, 3.9]), a = Math.max(0, 1 - f / (h * .75)) * .09;
            return { ...c, pos: [c.pos[0] + ruido(f, 5, 3) * a, c.pos[1] + ruido(f, 6, 3) * a, c.pos[2]], at: [c.at[0] + ruido(f, 7, 3) * a, c.at[1] + ruido(f, 8, 3) * a, c.at[2]] };
        }
        if (tipo === 'zoom_rapido')
            return camP(f, [[0, [0, 1.5, 6.4]], [Math.round(n * .3), [0, 1.45, 2.8]], [n, [0, 1.45, 2.6]]], [[0, [0, 1.2, 0]], [n, [0, 1.3, 0]]], 40);
        if (tipo === 'panorama')
            return camP(f, [[0, [-3.2, 1.7, 5.4]], [n, [3.2, 1.7, 5.4]]], [[0, [-1.5, 1.2, 0]], [n, [1.5, 1.2, 0]]], 42);
        if (tipo === 'tras')
            return cam(f, n, [-1.1, 1.7, 3.2], [-1.0, 1.65, 3.0], [.4, 1.2, -2]);
        if (tipo === 'acompanha')
            return camP(f, [[0, [-1.8, 1.4, 5]], [n, [1.8, 1.4, 5]]], [[0, [-1.8, 1.1, 0]], [n, [1.8, 1.1, 0]]], 40);
        return _c(tipo, f, n);
    };
}
// ---------- MOVIMENTO (andar melhor, correr, passar, chegar, voar) ----------
// tamanho de cada veículo: [largura desejada em unidades do cenário, largura do desenho em milésimos]; o personagem humano tem 1,65 de altura
const TAMV = { onibus: [9, 562], moto_esportiva: [1.9, 500], moto_scooter: [1.6, 440], moto_custom: [2, 500], bicicleta: [1.6, 480], carro_hatch: [2.2, 540], carro_sedan: [2.4, 550], carro_esportivo: [2.4, 560], ambulancia: [2.6, 550], viatura: [2.4, 550], taxi: [2.2, 540],
    aviao_comercial: [3.6, 560], aviao_helice: [2.8, 520], aviao_jatinho: [3.2, 540], helicoptero_resgate: [2.8, 470], helicoptero_policia: [2.8, 470], helicoptero_pequeno: [2.4, 470] };
for (const k in TAMV)
    if (CHARS[k])
        CHARS[k].escala = TAMV[k][0] / (TAMV[k][1] / 1000) / 1.65;
const MOVS = { '': 'Sem movimento', navega: 'Navegando devagar', parado: 'Parado', andar: 'Andando', correr: 'Correndo', passa: 'Passa pela tela (veículo/pessoa)', chega: 'Vem chegando (de longe)', foge: 'Se afasta (para longe)', voa: 'Voando' };
const movDe = (s, ch) => s.mov || (ch && ch.voa ? 'voa' : ch && ch.navega ? 'navega' : ch && ch.move ? 'passa' : '');
{
    const _cd = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _cd(s, f, n), ids = [s.p1, s.p2].filter(Boolean);
        r.actors.forEach((a, i) => {
            const ch = CHARS[ids[i]] || {}, mv = movDe(s, ch), solo = !!ch.move && !ch.voa && !ch.navega;
            if (solo && mv !== 'andar' && mv !== 'correr') { // carro, moto e bicicleta andam NA RUA, subindo ou descendo (nunca de lado)
                const vi = ids.slice(0, i).filter(id => CHARS[id] && CHARS[id].move && !CHARS[id].voa && !CHARS[id].navega).length, b0 = ((s.fala || '').length % 2) ? 1 : -1;
                const dir = mv === 'chega' ? 1 : mv === 'foge' ? -1 : (vi ? -b0 : b0), k2 = lim(f / Math.max(1, n - 1)), e2 = mist(k2, CURVA.suave(k2), .35);
                a.o = { ...a.o, dirz: dir };
                a.p = [ids.filter(id => CHARS[id] && CHARS[id].move && !CHARS[id].voa && !CHARS[id].navega).length > 1 ? (dir > 0 ? -.45 : .45) : 0, a.p[1], mv === 'parado' ? -2.8 : dir > 0 ? -13 + 15 * e2 : 1.6 - 14.6 * e2];
                return;
            }
            if (!mv || mv === 'parado')
                return;
            const k = lim(f / Math.max(1, n - 1)), e = mist(k, CURVA.suave(k), .5), veic = !!ch.move || !!ch.voa, base = a.p.slice();
            const rev = (ch.voa || ch.navega || ch.move) && ((s.fala || '').length + i) % 2 === 1 && ['passa', 'navega', 'voa'].includes(mv), kr = rev ? 1 - k : k, er = rev ? 1 - e : e;
            if (rev)
                a.o = { ...a.o, vista: 'esq' };
            const L = veic ? [-3.6, 3.6] : [-1.5, 1.5];
            if (mv === 'passa')
                a.p = [L[0] + (L[1] - L[0]) * mist(kr, er, .25), base[1] + (ch.voa ? .7 + Math.sin(k * 6.28) * .08 : 0), base[2]];
            else if (mv === 'navega')
                a.p = [-1.5 + 3 * er, base[1] + Math.sin(f / 11) * .03, base[2]];
            else if (mv === 'voa') {
                a.o = { ...a.o, fly: 1 };
                a.p = [(veic ? -3.2 : -1.6) + (veic ? 6.4 : 3.2) * kr, base[1] + (veic ? .8 : .55) + Math.sin(k * 6.28 * 1.5) * .12, base[2] - .4];
            }
            else if (mv === 'chega') {
                if (ids[i] === 'pombo')
                    a.o = { ...a.o, fly: 1 };
                a.p = [base[0], base[1], -9 + (base[2] + 9.2) * e];
            }
            else if (mv === 'foge') {
                if (ids[i] === 'pombo')
                    a.o = { ...a.o, fly: 1 };
                a.p = [base[0], base[1], base[2] - 9 * e];
            }
            else if (mv === 'andar' || mv === 'correr') {
                const rapido = mv === 'correr', span = rapido ? 2.8 : 1.7, x0 = -span / 2, x1 = span / 2, dist = span * e, h = a.h;
                a.p = [x0 + (x1 - x0) * e + base[0] * .4, base[1], base[2]];
                if (!veic) {
                    const amp = rapido ? 1.55 : 1.1, ph = dist / (h * (rapido ? .13 : .17)) * Math.PI + i * 1.3;
                    a.o = { ...a.o, walk: ph, walkAmp: amp, tilt: (a.o.tilt || 0) + (rapido ? .1 : .03) };
                }
            }
        });
        const gv = (id) => CHARS[id] && CHARS[id].move && !CHARS[id].voa && !CHARS[id].navega;
        if (ids.some(gv)) {
            let pi = 0;
            r.actors.forEach((a, i) => { if (!gv(ids[i]) && !(CHARS[ids[i]] || {}).voa) {
                a.p = [pi % 2 ? -2.05 : 2.05, a.p[1], a.p[2] - .6];
                pi++;
            } });
        }
        if ((ids.some(id => CHARS[id] && (CHARS[id].move || CHARS[id].voa || CHARS[id].navega)) || (ids.length > 1 && ids.some(id => CHARS[id] && CHARS[id].camK))) && !['baixa', 'alta', 'giro', 'tremor', 'zoom_rapido', 'panorama', 'tras', 'acompanha'].includes(s.camera)) {
            const kk = Math.max(1, ...ids.map(id => (CHARS[id] && CHARS[id].camK) || 1));
            r.cam = cam(f, n, [0, 1.7 * kk, 7.6 * kk], [0, 1.6 * kk, 7.0 * kk], [0, 1.0, 0]);
        }
        if (r.particles === undefined && r.actors.some((a, i) => { const c = CHARS[ids[i]] || {}; const m = movDe(s, c); return m === 'passa' && c.move && c.voa; }) && !/estrada|terra/.test(s.mundo || ''))
            r.particles = ['velocidade', f, 6];
        return r;
    };
}
// Trânsito de fundo: carros nas faixas (subindo e descendo a rua) e pedestres nas calçadas
{
    const _tr = cenaDe, RUA = /^(cidade|centro|transito|chuva|bairro)$/, CARROS = ['carro_hatch', 'carro_sedan', 'taxi', 'carro_esportivo', 'carro_hatch'], CORES = ['#d6402e', '#f2f2f2', '#3a7bd5', '#4aa86a', '#8a5ad6', '#e8923a'], GENTE = ['cidadao', 'mulher', 'jovem', 'idosa', 'crianca', 'mulher2'];
    cenaDe = function (s, f, n) {
        const r = _tr(s, f, n);
        if (!r || !r.actors || !RUA.test(s.mundo || ''))
            return r;
        // trânsito segue o relógio do vídeo inteiro (não reinicia a cada cena), para a câmera contínua não ver carros pulando
        const gl = typeof FG === 'number' ? FG : f, k = (gl / 30 / 7) % 1, ids = [s.p1, s.p2].filter(Boolean), sd = ((s.mundo || '').length * 13 + 5) | 0;
        const temVeic = ids.some(id => CHARS[id] && CHARS[id].move && !CHARS[id].voa && !CHARS[id].navega);
        const mk = (id, o0, p, hh) => { const ch = CHARS[id]; if (!ch)
            return; const o = { ...ch.o, t: f + sd, face: 'neutro', ...o0 }; let act; act = Object.assign(ator(o, p, hh, ch.draw ? { draw: (c) => ch.draw(c, { ...o, ...((act && act.o) || {}) }) } : undefined), { gray: r.gray || 0 }); r.actors.push(act); };
        const carros = temVeic ? 0 : 2;
        for (let i = 0; i < carros; i++) {
            const id = CARROS[(sd + i * 2) % CARROS.length], dir = i ? -1 : 1, esc = CHARS[id].escala || 1, cor = /hatch|sedan|esportivo/.test(id) ? CORES[(sd + i * 3) % CORES.length] : undefined;
            const z = dir > 0 ? -17 + 8 * k : -7 - 8 * k;
            mk(id, { dirz: dir, ...(cor ? { cor } : {}) }, [dir > 0 ? -.5 : .5, 0, z], 1.65 * esc);
            const ult = r.actors[r.actors.length - 1];
            if (ult)
                ult._transito = 1;
        }
        if (ids.length < 2 || temVeic)
            for (let i = 0; i < 2; i++) {
                const id = GENTE[(sd + i * 5) % GENTE.length], dir = i ? -1 : 1, z = dir > 0 ? -15 + 7 * k : -5 - 7 * k, dist = k * 7;
                mk(id, { walk: dist * 2.2 + i, walkAmp: 1.0 }, [dir > 0 ? 2.75 : -2.8, 0, z], 1.65 * (CHARS[id].escala || 1));
            }
        return r;
    };
}
for (const [k, v] of Object.entries({ vaca: 1.1, boi: 1.13, cavalo: 1.2 }))
    if (CHARS[k])
        CHARS[k].camK = v;
