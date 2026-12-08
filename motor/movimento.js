"use strict";
// motion.js — movimento: curvas de um "editor de curvas" (cubic-bezier), mola, quadros-chave e poses
function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (u) => ((ax * u + bx) * u + cx) * u, Y = (u) => ((ay * u + by) * u + cy) * u;
    return (t) => { if (t <= 0)
        return 0; if (t >= 1)
        return 1; let a = 0, b = 1, u = t; for (let i = 0; i < 24; i++) {
        const x = X(u);
        if (Math.abs(x - t) < 1e-5)
            break;
        if (x < t)
            a = u;
        else
            b = u;
        u = (a + b) / 2;
    } return Y(u); };
}
// nome: pontos de controle [x1,y1,x2,y2] (o mesmo formato de cubic-bezier de qualquer editor)
const CURVAS = { linear: [0, 0, 1, 1], suave: [.37, 0, .63, 1], saida: [.22, 1, .36, 1], entrada: [.64, 0, .78, 0], forte: [.76, 0, .24, 1],
    passa: [.34, 1.56, .64, 1], antecipa: [.36, 0, .66, -.56], antepassa: [.68, -.6, .32, 1.6], gesto: [.3, 0, .1, 1],
    // medidas nos vídeos de inspiração (ver biblioteca/movimentos):
    camera: [.24, .14, .76, 1], ref_rapido: [.6, .08, .44, 1.08], ref_gesto: [.37, -.14, .56, 1.08], ref_longo: [.15, -.05, .92, 1.1] };
const CURVA = {};
for (const k in CURVAS)
    CURVA[k] = bezier(...CURVAS[k]);
const lim = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t));
const mist = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mist(v, b[i], k)) : a + (b - a) * k;
// mola subamortecida: vai de 0 a 1, passa um pouco e assenta (s = segundos)
const mola = (s, freq = 2.4, amort = .42) => {
    if (s <= 0)
        return 0;
    const w = 2 * Math.PI * freq, wd = w * Math.sqrt(1 - amort * amort);
    return 1 - Math.exp(-amort * w * s) * (Math.cos(wd * s) + amort * w / wd * Math.sin(wd * s));
};
// anim(f, [[quadro, valor, curvaDaChegada], ...]) — valor: número ou lista; 'mola' também vale como curva
function anim(f, keys) {
    if (f <= keys[0][0])
        return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
        const [t, v, c = 'suave'] = keys[i], [t0, v0] = keys[i - 1];
        if (c === 'mola' && f >= t0 && (i === keys.length - 1 || f < keys[i + 1][0]))
            return mist(v0, v, mola((f - t0) / 30));
        if (f <= t)
            return mist(v0, v, (CURVA[c] || CURVA.suave)((f - t0) / (t - t0)));
    }
    return keys[keys.length - 1][1];
}
// caminho contínuo por vários pontos, sem parar em cada um (para câmera e travessias); segue andando antes e depois
function caminho(f, keys) {
    const n = keys.length;
    if (n < 2)
        return keys[0][1];
    const tg = (i) => {
        const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)], k = (i === 0 || i === n - 1) ? .55 : 1, d = (x, y) => (y - x) / (b[0] - a[0]) * k;
        return Array.isArray(a[1]) ? a[1].map((x, j) => d(x, b[1][j])) : d(a[1], b[1]);
    };
    const lin = (i, dt) => { const m = tg(i), v = keys[i][1]; return Array.isArray(v) ? v.map((x, j) => x + m[j] * dt * .6) : v + m * dt * .6; };
    if (f <= keys[0][0])
        return lin(0, f - keys[0][0]);
    if (f >= keys[n - 1][0])
        return lin(n - 1, f - keys[n - 1][0]);
    let i = 0;
    while (f > keys[i + 1][0])
        i++;
    const [t0, p0] = keys[i], [t1, p1] = keys[i + 1], h = t1 - t0, s = (f - t0) / h, s2 = s * s, s3 = s2 * s, m0 = tg(i), m1 = tg(i + 1);
    const H = (a, b, c, d) => (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * h * c + (-2 * s3 + 3 * s2) * b + (s3 - s2) * h * d;
    return Array.isArray(p0) ? p0.map((a, j) => H(a, p1[j], m0[j], m1[j])) : H(p0, p1, m0, m1);
}
// ruído suave determinístico em [-1,1] (flutuação, câmera na mão)
function ruido(f, semente = 0, periodo = 45) {
    const h = (i) => { const v = Math.sin(i * 127.1 + semente * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
    const x = f / periodo, i = Math.floor(x), k = x - i, s = k * k * (3 - 2 * k);
    return h(i) + (h(i + 1) - h(i)) * s;
}
// tremor de impacto que se apaga
const tremor = (f, ini, dur = 14, forca = .07) => (f < ini || f > ini + dur) ? 0 : Math.sin((f - ini) * 2.3) * forca * Math.pow(1 - (f - ini) / dur, 2);
// poses das mãos [esquerda, direita] em unidades do personagem (ombros em y=530)
const POSE = { repouso: [[172, 722], [428, 722]], cintura: [[222, 668], [378, 668]], aponta: [[172, 722], [548, 500]], apontaE: [[52, 500], [428, 722]],
    maos_alto: [[56, 318], [544, 318]], aberto: [[80, 590], [520, 590]], explica: [[172, 722], [505, 585]], queixo: [[172, 722], [336, 478]],
    peito: [[172, 722], [318, 560]], frente: [[240, 612], [360, 612]], costas: [[262, 705], [338, 705]], segura: [[192, 650], [425, 598]],
    abraca: [[330, 590], [270, 610]], acena: [[172, 722], [500, 330]], encolhe: [[210, 560], [390, 560]], estende: [[172, 722], [540, 640]] };
// troca de pose com arco e pequena passada: pose(f, [[0,'repouso'],[30,'aponta']]) -> {armL, armR}
function pose(f, keys, dur = 13) {
    let i = 0;
    while (i + 1 < keys.length && f >= keys[i + 1][0])
        i++;
    const P = (n) => typeof n === 'string' ? POSE[n] : n, to = P(keys[i][1]);
    if (!i)
        return { armL: to[0], armR: to[1] };
    const from = P(keys[i - 1][1]), k = CURVA.ref_gesto(lim((f - keys[i][0]) / dur)), arc = Math.sin(Math.PI * lim((f - keys[i][0]) / dur));
    const move = (a, b, lado) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k + lado * arc * d * .18, a[1] + (b[1] - a[1]) * k]; };
    return { armL: move(from[0], to[0], -1), armR: move(from[1], to[1], 1) };
}
// ---- ajudantes de cena: câmera, impacto, personagem vivo e caminhada ----
// câmera: percurso ampliado (ritmo dos vídeos de inspiração) + deriva lateral contínua + abalo de impacto
const amplia = (keys, k) => { const m = keys[0][1].map((_, j) => keys.reduce((s, x) => s + x[1][j], 0) / keys.length); return keys.map(([t, v]) => [t, v.map((x, j) => m[j] + (x - m[j]) * k)]); };
const camP = (f, pos, at, fov = 40) => {
    const p = caminho(f, amplia(pos, 1.28)), dir = Math.round(pos[0][1][2] * 10) % 2 ? 1 : -1, d = dir * (f - 45) * .0019 * Math.min(1, pos[0][1][2] / 5);
    return { pos: [p[0] + d, p[1], p[2]], at: caminho(f, at), fov };
};
const abalo = (c, f, ini, forca) => { const dx = tremor(f, ini, 18, forca), dy = tremor(f, ini + 1, 17, forca * .8); return { pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]], at: [c.at[0] + dx, c.at[1] + dy, c.at[2]], fov: c.fov }; };
// todo personagem vivo: cabeça balança de leve enquanto está em cena
const ator = (o, p, h, more) => ({ o: o.t == null ? o : { ...o, tilt: (o.tilt || 0) + ruido(o.t, Math.round(p[0] * 97 + h * 31), 21) * .045 }, p, h, ...more });
const andando = (f, a, b, p0, p1, h) => { const r = lim((f - a) / (b - a)), k = mist(r, CURVA.suave(r), .6), p = mist(p0, p1, k), d = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) * k, amp = lim(Math.min(f - a, b - f) / 10); return { p, walk: amp > 0 ? d / (h * .17) * Math.PI : null, amp }; };
