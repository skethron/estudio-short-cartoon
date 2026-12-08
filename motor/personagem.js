"use strict";
// character.js — personagem 2D desenhado em vetor (espaço 600x1000, pés em y=975, cabeça em 300,285)
// Estilo medido nas referências: contorno preto pesado, brilho de borda, riscos de textura no cabelo e na roupa.
const INK = '#0d0a0c';
// nome: [olhos, [altura da sobrancelha, inclinação esq, inclinação dir], boca]
const FACE = { neutro: ['oval', [0, 0, 0], 'reta'], sono: ['traco', [0, 0, 0], 'torta'], contente: ['arco', [-8, -4, -4], 'sorriso'],
    sereno: ['meia', [-8, -2, -2], 'sorriso'], pensativo: ['oval', [-8, 8, -14], 'torta'], sorriso: ['oval', [-6, -4, -4], 'sorriso'],
    convencido: ['meia', [-4, 0, -18], 'canto'], desconfiado: ['meia', [0, 10, -10], 'torta'], bravo: ['meia', [10, 18, 18], 'triste'],
    triste: ['oval', [-4, -18, -18], 'triste'], surpresa: ['oval', [-20, -4, -4], 'o'], susto: ['redondo', [-22, -6, -6], 'ondulada'],
    euforia: ['redondo', [-18, -6, -6], 'dentes'], falso: ['arco', [-16, -8, -8], 'grade'], piscadela: ['pisca', [-6, 0, 0], 'canto'],
    riso: ['arco', [-14, -8, -8], 'aberta'], tonto: ['espiral', [-10, 8, -8], 'ondulada'], grito: ['redondo', [8, 20, 20], 'aberta'] };
// troca de expressão: olhos achatam, viram traço e reabrem (como nas referências), com antecipação e mola na cabeça
function faceAt(keys, f) {
    let i = 0;
    while (i + 1 < keys.length && f >= keys[i + 1][0] - 2)
        i++;
    const [k, name] = keys[i], d = f - k;
    let face = name, lid = 1, squash = 0;
    if (i && d <= 2) {
        if (d < 0)
            face = keys[i - 1][1];
        lid = [.5, .1, .1, .45, .82][d + 2] ?? 1;
    }
    else {
        const p = (f + 37 + keys.length * 29) % 83;
        if (p < 4)
            lid = [.45, .08, .08, .45][p];
    }
    if (i && d >= -3 && d < 18)
        squash = d < 0 ? -.012 * (d + 4) : .065 * Math.exp(-d / 4.5) * Math.cos(d * .95);
    return { face, lid, squash, bocaDe: i && d >= 0 && d < 3 ? keys[i - 1][1] : null };
}
const GRAO = (() => {
    const g = document.createElement('canvas');
    g.width = g.height = 96;
    const x = g.getContext('2d');
    let s = 11;
    const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) {
        x.fillStyle = r() > .5 ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)';
        x.fillRect(r() * 96, r() * 96, 2 + r() * 2, 2);
    }
    return g;
})();
function line(c, pts, w, col = INK) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach((p) => c.lineTo(...p)); c.stroke(); }
function curva(c, a, q, b, w, col = INK) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...q, ...b); c.stroke(); }
function blob(c, fill, fn, w = 16) { c.beginPath(); fn(); c.fillStyle = fill; c.fill(); if (w) {
    c.lineWidth = w;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
} }
function dot(c, x, y, r, col = INK) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
const poly = (c, col, p, w = 10) => blob(c, col, () => { c.moveTo(...p[0]); p.slice(1).forEach((q) => c.lineTo(...q)); c.closePath(); }, w);
// textura de tecido dentro do caminho atual
function tecido(c, tipo, x0, y0, x1, y1) {
    c.save();
    c.clip();
    c.lineCap = 'butt';
    if (tipo === 'listras')
        for (let y = y0 + 14; y < y1; y += 24) {
            line(c, [[x0, y], [x1, y + 3]], 5, 'rgba(0,0,0,.16)');
            line(c, [[x0, y + 7], [x1, y + 10]], 3, 'rgba(255,255,255,.14)');
        }
    if (tipo === 'xadrez') {
        for (let y = y0 + 20; y < y1; y += 38)
            line(c, [[x0, y], [x1, y]], 6, 'rgba(0,0,0,.15)');
        for (let x = x0 + 20; x < x1; x += 38)
            line(c, [[x, y0], [x, y1]], 6, 'rgba(255,255,255,.13)');
    }
    if (tipo === 'linho')
        for (let i = 0; i < 90; i++) {
            const x = x0 + (i * 47) % (x1 - x0), y = y0 + (i * 83) % (y1 - y0);
            line(c, [[x, y], [x + (i % 2 ? 10 : 3), y + (i % 2 ? 2 : 11)]], 3, i % 3 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.2)');
        }
    c.globalAlpha = .1;
    c.fillStyle = c.createPattern(GRAO, 'repeat');
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.globalAlpha = 1;
    const s = c.createLinearGradient(x0, 0, x1, 0);
    s.addColorStop(0, 'rgba(255,245,230,.22)');
    s.addColorStop(.42, 'rgba(255,255,255,0)');
    s.addColorStop(1, 'rgba(25,0,35,.42)');
    c.fillStyle = s;
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.restore();
}
function mao(c, x, y, lado, col) { dot(c, x, y, 25, col); dot(c, x - lado * 17, y - 15, 12, col); dot(c, x - 7, y - 9, 5, 'rgba(255,255,255,.18)'); }
function braco(c, sx, h, col) { const lado = sx < 300 ? -1 : 1, m = [(sx + h[0]) / 2 + lado * 46, (530 + h[1]) / 2 + 26]; curva(c, [sx, 532], m, h, 25, col); mao(c, h[0], h[1], lado, col); }
function elos(c, a, b) {
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30)), sag = 40;
    for (let i = 0; i <= n; i++) {
        const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * sag;
        c.save();
        c.translate(x, Math.min(y, 985));
        c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? .9 : 0));
        c.beginPath();
        c.ellipse(0, 0, 21, i % 2 ? 9 : 13, 0, 0, 7);
        c.lineWidth = 13;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 6;
        c.strokeStyle = '#9aa0a8';
        c.stroke();
        c.restore();
    }
}
// o = {color, skin, dress, toga, pattern:'listras'|'xadrez'|'linho', style:'curto'|'coque'|'topete'|'cacheado'|'careca'|'longo', hair,
//  hat:'chef'|'pileo'|'palha'|'bone'|'cartola'|'coroa'|'touca'|'louro'|'elmo', hatColor, hatOff, detail:['avental','faixa','gravata','lenco','botoes'],
//  glasses, mustache, beard, sandalia, corrente:true|[x,y], face, lid, squash, tilt, turn, back, look:[x,y], armL, armR,
//  hold(ctx,x,y), walk(fase), limp, sit, t(quadro, para respirar), talk(quadro), fill, fillColor, blush, sweat, tears, steam, zzz, core}
let drawChar = function (c, o) {
    c.save();
    const w = o.walk, br = o.t == null ? 0 : Math.sin(o.t * Math.PI * 2 / 73), br2 = o.t == null ? 0 : Math.sin((o.t - 7) * Math.PI * 2 / 73);
    const manca = o.limp && w != null ? Math.pow(Math.max(0, Math.sin(w)), 2) : 0;
    const KB = o.sitK != null, K = KB ? Math.max(0, Math.min(1, o.sitK)) : 0, A = o.walkAmp ?? 1, bob = KB ? -(o.sitFundo ?? 40) * K : o.sit ? -(typeof o.sit === 'number' ? o.sit : 30) : w == null ? 0 : (7 - 7 * Math.cos(2 * w) - manca * 30) * A, lado = (o.turn || 0) > 0 ? 1 : -1, calc = o.sandalia ? '#c28a5c' : INK;
    // pernas e pés
    const pes = [[262, 1], [338, -1]].map(([x, d]) => {
        if (KB)
            return [(x - 6) + ((x + d * -34 - 6) - (x - 6)) * K, 964 + (962 - 964) * K];
        if (o.sit)
            return [x + (o.turn ? lado * 86 : d * -34) - 6, 962];
        if (w == null)
            return [x - 6, 964];
        const p = w + (d < 0 ? Math.PI : 0), amp = o.limp && d < 0 ? 20 : 42;
        return [x - 6 + Math.sin(p) * amp * A, 964 - Math.max(0, Math.cos(p)) * (o.limp && d < 0 ? 10 : 34) * A];
    });
    if (o.corrente) {
        const a = Array.isArray(o.corrente) ? o.corrente : [525, 978];
        elos(c, [pes[1][0] + 6, pes[1][1] - 26], a);
        dot(c, a[0], a[1], 22, '#5b6068');
    }
    if (!o.semPernas)
        [262, 338].forEach((x, i) => {
            const f = pes[i], j = KB ? [((x + f[0]) / 2) + ((x + (i ? 1 : -1) * 96) - ((x + f[0]) / 2)) * K, (845 - bob) + ((712 - bob - 34) - (845 - bob)) * K] : o.sit ? [x + (o.turn ? lado * 112 : (i ? 1 : -1) * 96), 712 - bob - 34] : [(x + f[0]) / 2 + (w == null ? 0 : 14 * A), 845 - bob];
            curva(c, [x, 712 - bob], j, [f[0], f[1] - 6], 27);
            c.fillStyle = INK;
            c.beginPath();
            c.ellipse(f[0] - 9, f[1], 37, 19, 0, 0, 7);
            c.fill();
            if (o.sandalia) {
                c.fillStyle = calc;
                c.beginPath();
                c.ellipse(f[0] - 9, f[1] - 4, 29, 11, 0, 0, 7);
                c.fill();
                line(c, [[f[0] - 26, f[1] - 6], [f[0] + 8, f[1] - 8]], 6, '#6b3f22');
            }
            else {
                c.fillStyle = 'rgba(255,255,255,.2)';
                c.beginPath();
                c.ellipse(f[0] - 18, f[1] - 8, 14, 4, -.2, 0, 7);
                c.fill();
            }
        });
    if (o.corrente) {
        const f = pes[1];
        poly(c, '#7e848d', [[f[0] - 14, f[1] - 52], [f[0] + 24, f[1] - 52], [f[0] + 26, f[1] - 18], [f[0] - 16, f[1] - 18]], 9);
    }
    // tronco e cabeça sobem juntos; a respiração é sutil
    c.translate(0, -bob);
    if (o.limp && w != null) {
        c.translate(300, 720);
        c.rotate(manca * .07 * A);
        c.translate(-300, -720);
    }
    if (br) {
        c.translate(300, 720);
        c.scale(1 - br * .002, 1 + br * .0045);
        c.translate(-300, -720);
    }
    const sk = o.skin || '#fdf4ea', t = (o.turn || 0) * 46, hair = o.hair || '#5a3624', style = o.style || 'curto', armL = o.armL || POSE.repouso[0], armR = o.armR || POSE.repouso[1];
    if (o.mochila && !o.back) {
        blob(c, '#c9ced6', () => c.roundRect(150, 462, 300, 290, [60, 60, 40, 40]), 13);
        blob(c, '#8a93a0', () => c.roundRect(176, 560, 248, 70, 16), 8);
        for (const x of [200, 400])
            line(c, [[x, 470], [x, 430]], 12, INK);
        dot(c, 300, 500, 12, '#d6403a');
    }
    if (o.mochila && o.back) {
        blob(c, '#c9ced6', () => c.roundRect(176, 470, 248, 270, [50, 50, 36, 36]), 13);
        blob(c, '#8a93a0', () => c.roundRect(198, 560, 204, 64, 14), 8);
        dot(c, 300, 510, 14, '#d6403a');
        for (const x of [222, 378])
            line(c, [[x, 640], [x, 720]], 10, '#5a5f68');
    }
    braco(c, 226, armL, '#2c2330');
    // corpo
    const db = KB ? 872 + (768 - 872) * K : o.sit ? 768 : 872, corpo = () => {
        if (o.dress) {
            c.moveTo(236, 484);
            c.quadraticCurveTo(300, 438, 364, 484);
            c.quadraticCurveTo(392, 660, 426, db);
            c.quadraticCurveTo(300, db + 28, 174, db);
            c.quadraticCurveTo(208, 660, 236, 484);
            c.closePath();
        }
        else
            c.roundRect(200, 452, 200, 308, [100, 100, 76, 76]);
    };
    blob(c, o.color || '#2f6fb0', corpo, 0);
    tecido(c, o.pattern, 160, 440, 440, 900);
    c.beginPath();
    corpo();
    c.lineWidth = 17;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
    if (o.dress) {
        curva(c, [262, 640], [252, 760], [236, db - 6], 7, 'rgba(0,0,0,.28)');
        curva(c, [342, 652], [352, 760], [372, db - 10], 7, 'rgba(0,0,0,.28)');
    }
    curva(c, [o.dress ? 372 : 378, 500], [o.dress ? 392 : 396, 620], [o.dress ? 402 : 382, 720], 8, 'rgba(255,232,205,.55)');
    const D = o.back ? [] : o.detail || [];
    if (o.traje && !o.back) {
        blob(c, '#2b3a55', () => c.roundRect(244, 520, 112, 84, 14), 9);
        for (const [x, y, cl] of [[270, 545, '#d6403a'], [300, 545, '#3fd07a'], [330, 545, '#ffd23a'], [270, 575, '#7fd0ff'], [330, 575, '#fff']])
            dot(c, x, y, 9, cl);
        line(c, [[204, 690], [396, 690]], 14, '#8a93a0');
        blob(c, '#2f6fd6', () => c.roundRect(208, 486, 46, 30, 6), 7);
        line(c, [[214, 494], [248, 494]], 9, '#d6403a');
        for (const x of [222, 378])
            line(c, [[x, 452], [x, 492]], 10, '#8a93a0');
    }
    if (o.toga) {
        const col = typeof o.toga === 'string' ? o.toga : '#e9dfc8';
        blob(c, col, () => {
            c.moveTo(352, 462);
            c.quadraticCurveTo(402, 486, 392, 540);
            c.quadraticCurveTo(320, 640, 236, 742);
            c.lineTo(198, 668);
            c.quadraticCurveTo(272, 560, 352, 462);
        }, 11);
        for (const k of [0, 28, 56])
            curva(c, [360 - k * .5, 500 + k], [300 - k * .6, 590 + k * .7], [222, 690 + k * .55], 6, 'rgba(0,0,0,.22)');
    }
    if (D.includes('avental')) {
        poly(c, '#fff6e6', [[244, 572], [356, 572], [382, 792], [218, 792]]);
        line(c, [[262, 650], [338, 650]], 7, 'rgba(0,0,0,.25)');
    }
    if (D.includes('faixa')) {
        poly(c, '#e6ab35', [[204, 640], [396, 640], [398, 684], [202, 684]]);
        line(c, [[214, 662], [388, 662]], 5, 'rgba(0,0,0,.22)');
    }
    if (D.includes('gravata'))
        poly(c, '#c93a3a', [[284, 468], [316, 468], [332, 604], [300, 642], [268, 604]]);
    if (D.includes('lenco'))
        poly(c, '#d6403a', [[236, 466], [364, 466], [300, 548]]);
    if (D.includes('botoes')) {
        line(c, [[282, 490], [282, 738]], 5, 'rgba(0,0,0,.3)');
        line(c, [[318, 490], [318, 738]], 5, 'rgba(0,0,0,.3)');
        for (const y of [520, 572, 624, 676, 724]) {
            dot(c, 300, y, 13);
            dot(c, 300, y, 8, '#f6e0a8');
        }
    }
    braco(c, 374, armR, INK);
    if (o.hold)
        o.hold(c, ...armR);
    // cabeça
    const sq = o.squash || 0;
    c.translate(300, 470 - br2 * 1.6);
    c.rotate(o.tilt || 0);
    c.scale(1 + sq, 1 - sq);
    c.translate(-300, -470);
    const cab = () => c.ellipse(300, 285, 200, 190, 0, 0, 7);
    if (style === 'coque')
        blob(c, hair, () => c.arc(300 - t, 92, 68, 0, 7));
    if (style === 'longo')
        blob(c, hair, () => c.roundRect(98 - t * .3, 170, 404, 330, [180, 180, 90, 90]));
    blob(c, o.back ? hair : sk, cab, 0);
    c.save();
    c.beginPath();
    cab();
    c.clip();
    if (o.fill) {
        const y = 478 - 392 * o.fill;
        c.fillStyle = o.fillColor || '#e0524a';
        c.beginPath();
        c.moveTo(80, 500);
        for (let x = 80; x <= 520; x += 16)
            c.lineTo(x, y + Math.sin(x / 33 + o.fill * 20) * 10);
        c.lineTo(520, 500);
        c.fill();
        for (let i = 0; i < 7; i++)
            dot(c, 140 + i * 52, Math.max(y + 30, 420 - ((o.fill * 300 + i * 71) % 260)), 6 + i % 3 * 3, 'rgba(255,255,255,.35)');
    }
    if (!o.back && style !== 'careca') {
        const franja = () => { c.moveTo(60, 340); c.lineTo(60, 40); c.lineTo(540, 40); c.lineTo(540, 306); c.quadraticCurveTo(478, 150, 345 + t, 168); c.quadraticCurveTo(168 + t, 148, 60, 340); };
        blob(c, hair, franja, 13);
        for (const [a, q, b] of [[[135, 215], [190, 135], [300 + t, 122]], [[175, 245], [205, 175], [270 + t, 152]], [[372 + t, 150], [430, 150], [480, 225]]])
            curva(c, a, q, b, 8, 'rgba(0,0,0,.3)');
        curva(c, [170, 142], [240, 96], [322, 100], 9, 'rgba(255,235,210,.13)');
    }
    if (o.back)
        for (const x of [200, 262, 330, 398])
            curva(c, [x, 130], [x - 26, 260], [x + 6, 420], 8, 'rgba(0,0,0,.25)');
    const luz = c.createRadialGradient(232, 205, 20, 300, 290, 268);
    luz.addColorStop(0, 'rgba(255,255,255,.34)');
    luz.addColorStop(.5, 'rgba(255,255,255,0)');
    luz.addColorStop(1, 'rgba(110,55,60,.34)');
    c.fillStyle = luz;
    c.fillRect(60, 40, 480, 480);
    c.beginPath();
    c.arc(300, 284, 172, .07 * Math.PI, .36 * Math.PI);
    c.lineWidth = 11;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,196,140,.6)';
    c.stroke();
    c.restore();
    c.beginPath();
    cab();
    c.lineWidth = 18;
    c.strokeStyle = INK;
    c.stroke();
    if (style === 'topete')
        blob(c, hair, () => { c.moveTo(125 + t, 205); c.quadraticCurveTo(135 + t, 72, 285 + t, 82); c.quadraticCurveTo(392 + t, 6, 458 + t, 68); c.quadraticCurveTo(504 + t, 134, 428 + t, 150); c.quadraticCurveTo(300 + t, 124, 125 + t, 205); }, 14);
    if (style === 'cacheado')
        for (let a = 0; a < 8; a++) {
            const g = Math.PI * (1.06 + a * .126), x = 300 + 190 * Math.cos(g), y = 285 + 180 * Math.sin(g);
            blob(c, hair, () => c.arc(x, y, 45, 0, 7), 12);
            curva(c, [x - 18, y + 4], [x - 4, y - 24], [x + 18, y - 6], 6, 'rgba(255,235,210,.28)');
        }
    if (style === 'careca' && !o.back)
        for (const [x, d] of [[112, 1], [488, -1]])
            for (let i = 0; i < 3; i++)
                curva(c, [x, 262 + i * 30], [x + d * 20, 250 + i * 30], [x + d * 40, 266 + i * 30], 12, o.hair || '#d9d4cc');
    if (!o.back) {
        const [olho, sob, boca] = FACE[o.face || 'neutro'], lid = o.lid ?? 1, [lx, ly] = o.look || (o.face === 'pensativo' ? [6, -9] : [0, 0]);
        [232 + t, 368 + t].forEach((x, i) => {
            const y = 300, incl = sob[1 + i];
            curva(c, [x - 34, y - 62 + sob[0] + (i ? incl : 0)], [x, y - 74 + sob[0] + incl / 2], [x + 34, y - 62 + sob[0] + (i ? 0 : incl)], 16);
            if (olho === 'arco' && lid >= .2) {
                c.beginPath();
                c.arc(x, y + 14, 28, Math.PI * 1.1, Math.PI * 1.9);
                c.lineWidth = 15;
                c.strokeStyle = INK;
                c.stroke();
            }
            else if (olho === 'traco' || (olho === 'pisca' && !i) || lid < .2)
                line(c, [[x - 28, y], [x + 28, y]], 15);
            else if (olho === 'redondo') {
                blob(c, '#fff', () => c.ellipse(x, y, 43, 43 * lid, 0, 0, 7), 12);
                dot(c, x + lx, y + ly, 11 * Math.max(.4, lid));
            }
            else if (olho === 'espiral') {
                c.beginPath();
                for (let a = 0; a < 14; a += .3)
                    c.lineTo(x + Math.cos(a) * a * 2.7, y + Math.sin(a) * a * 2.7);
                c.lineWidth = 8;
                c.strokeStyle = INK;
                c.stroke();
            }
            else {
                const m = olho === 'meia';
                c.fillStyle = INK;
                c.beginPath();
                c.ellipse(x + lx, y + (m ? 7 : 0) + ly, 19, (m ? 18 : 28) * lid, 0, 0, 7);
                c.fill();
                if (lid > .6)
                    dot(c, x - 6 + lx, y - (m ? -1 : 10) + ly, 5.5, '#fff');
                if (m)
                    line(c, [[x - 31, y - 11], [x + 31, y - 11]], 12);
            }
        });
        const mx = 300 + t, my = o.mustache || o.beard ? 407 : 388;
        if (o.beard) {
            blob(c, o.beard, () => {
                c.moveTo(118 + t * .5, 330);
                c.quadraticCurveTo(150 + t, 392, mx - 70, 376);
                c.quadraticCurveTo(mx, 358, mx + 70, 376);
                c.quadraticCurveTo(450 + t, 392, 482 + t * .5, 330);
                c.quadraticCurveTo(490, 432, 420, 478);
                c.quadraticCurveTo(396, 530, 338, 522);
                c.quadraticCurveTo(300, 560, 262, 522);
                c.quadraticCurveTo(204, 530, 180, 478);
                c.quadraticCurveTo(110, 432, 118 + t * .5, 330);
            }, 15);
            for (let i = 0; i < 11; i++) {
                const x = 178 + i * 24 + t * .5;
                curva(c, [x, 446 + (i % 3) * 10], [x + 9, 470 + (i % 2) * 12], [x - 2, 500 - Math.abs(5 - i) * 6], 6, 'rgba(0,0,0,.24)');
            }
            c.fillStyle = '#f3d9cf';
            c.beginPath();
            c.ellipse(mx, my + 2, 50, 27, 0, 0, 7);
            c.fill();
            for (const d of [-1, 1])
                blob(c, o.beard, () => { c.moveTo(mx, my - 40); c.quadraticCurveTo(mx + d * 44, my - 50, mx + d * 72, my - 8); c.quadraticCurveTo(mx + d * 36, my - 26, mx, my - 22); c.closePath(); }, 9);
        }
        const aberta = (wd, h, col) => blob(c, col, () => { c.moveTo(mx - wd, my - 8); c.lineTo(mx + wd, my - 8); c.quadraticCurveTo(mx, my + h * 2, mx - wd, my - 8); }, 12);
        const arco = (y, a, b) => { c.beginPath(); c.arc(mx, y, 45, a * Math.PI, b * Math.PI); c.strokeStyle = INK; c.lineWidth = 13; c.lineCap = 'round'; c.stroke(); };
        const B = { reta: () => line(c, [[mx - 25, my], [mx + 25, my]], 13), torta: () => line(c, [[mx - 22, my + 6], [mx + 22, my - 6]], 13),
            sorriso: () => arco(my - 25, .25, .75), triste: () => arco(my + 40, 1.28, 1.72), canto: () => curva(c, [mx - 30, my + 3], [mx + 12, my + 18], [mx + 40, my - 14], 13),
            ondulada: () => line(c, [[mx - 40, my + 8], [mx - 20, my - 8], [mx, my + 8], [mx + 20, my - 8], [mx + 40, my + 8]], 12),
            o: () => blob(c, '#5a1a2a', () => c.ellipse(mx, my + 4, 24, 30, 0, 0, 7), 12),
            dentes: () => { aberta(60, 32, '#fff'); line(c, [[mx - 42, my + 6], [mx + 42, my + 6]], 5); },
            aberta: () => { aberta(56, 46, '#5a1a2a'); c.fillStyle = '#e0647a'; c.beginPath(); c.ellipse(mx, my + 27, 26, 13, 0, 0, 7); c.fill(); },
            grade: () => { blob(c, '#fff', () => c.roundRect(mx - 55, my - 26, 110, 52, 16), 12); line(c, [[mx - 50, my], [mx + 50, my]], 6); for (const d of [-25, 0, 25])
                line(c, [[mx + d, my - 22], [mx + d, my + 22]], 6); } };
        B[o.talk != null ? ['aberta', 'reta', 'dentes', 'o'][Math.floor(o.talk / 3) % 4] : o.bocaDe ? FACE[o.bocaDe][2] : boca]();
        if (o.blush)
            for (const d of [-128, 128]) {
                c.fillStyle = 'rgba(255,90,122,.34)';
                c.beginPath();
                c.ellipse(mx + d, 366, 37, 23, 0, 0, 7);
                c.fill();
                for (let i = -1; i < 2; i++)
                    line(c, [[mx + d + i * 15 - 4, 374], [mx + d + i * 15 + 6, 360]], 5, 'rgba(200,50,80,.5)');
            }
        if (o.mustache) {
            blob(c, o.mustache, () => { c.moveTo(mx, 352); c.quadraticCurveTo(mx + 72, 328, mx + 86, 386); c.quadraticCurveTo(mx + 32, 362, mx, 376); c.quadraticCurveTo(mx - 32, 362, mx - 86, 386); c.quadraticCurveTo(mx - 72, 328, mx, 352); }, 11);
            for (let i = -3; i <= 3; i++)
                line(c, [[mx + i * 17, 350 + Math.abs(i) * 3], [mx + i * 19, 368 + Math.abs(i) * 3]], 4, 'rgba(255,255,255,.3)');
        }
        if (o.glasses) {
            for (const x of [232 + t, 368 + t]) {
                c.beginPath();
                c.arc(x, 302, 57, 0, 7);
                c.fillStyle = 'rgba(210,240,255,.16)';
                c.fill();
                c.strokeStyle = INK;
                c.lineWidth = 13;
                c.stroke();
                curva(c, [x - 36, 286], [x - 26, 262], [x - 2, 258], 7, 'rgba(255,255,255,.7)');
            }
            line(c, [[289 + t, 298], [311 + t, 298]], 12);
        }
        if (o.tears != null)
            for (const x of [220 + t, 380 + t])
                blob(c, '#9fd8ff', () => c.ellipse(x, 342 + o.tears * 6 % 80, 13, 21, 0, 0, 7), 7);
        if (o.sweat) {
            const y = (o.t || 0) % 24 * 1.6;
            blob(c, '#bfe6ff', () => { c.moveTo(452, 158 + y); c.quadraticCurveTo(504, 236 + y, 456, 243 + y); c.quadraticCurveTo(410, 236 + y, 452, 158 + y); }, 9);
            dot(c, 442, 218 + y, 7, '#fff');
        }
    }
    // chapéu (hatOff 0..1 = salta girando)
    if (o.hat) {
        c.save();
        const h = o.hatOff || 0, col = o.hatColor;
        c.translate(300 + h * 140, 120 - Math.sin(h * Math.PI) * 150 - h * 130);
        c.rotate(h * 2.6);
        c.translate(-300, -120);
        const H = o.hat;
        if (H === 'chef') {
            for (const [x, y, r] of [[235, 60, 60], [365, 60, 60], [300, 35, 70]])
                blob(c, col || '#fff', () => c.arc(x, y, r, 0, 7));
            blob(c, col || '#fff', () => c.roundRect(192, 70, 216, 80, 14));
            for (const x of [240, 300, 360])
                line(c, [[x, 86], [x, 132]], 6, 'rgba(0,0,0,.18)');
        }
        if (H === 'palha') {
            const aba = () => c.ellipse(300, 138, 228, 42, 0, 0, 7);
            blob(c, col || '#e6c25e', aba);
            blob(c, col || '#e6c25e', () => c.ellipse(300, 132, 130, 100, 0, Math.PI, 0));
            for (let x = 110; x < 500; x += 26)
                line(c, [[x, 140], [x + 16, 160]], 4, 'rgba(120,70,0,.35)');
            for (let x = 195; x < 420; x += 26)
                line(c, [[x, 60], [x + 14, 104]], 4, 'rgba(120,70,0,.35)');
            line(c, [[176, 112], [424, 112]], 24, '#8a2f2f');
        }
        if (H === 'bone') {
            blob(c, col || '#35558c', () => c.ellipse(300, 150, 174, 90, 0, Math.PI, 0));
            blob(c, col || '#35558c', () => c.roundRect(150, 135, 366, 35, 17));
            for (const x of [215, 258, 300, 342, 385])
                curva(c, [x, 76], [x + 8, 104], [x + 4, 134], 6, 'rgba(255,255,255,.35)');
        }
        if (H === 'cartola') {
            blob(c, col || '#26242c', () => c.roundRect(195, 2, 210, 143, 12));
            line(c, [[202, 108], [398, 108]], 24, '#7a2530');
            blob(c, col || '#26242c', () => c.roundRect(130, 125, 340, 35, 17));
            line(c, [[220, 22], [220, 88]], 9, 'rgba(255,255,255,.2)');
        }
        if (H === 'coroa') {
            poly(c, col || '#f2c14e', [[175, 152], [162, 40], [235, 96], [300, 18], [365, 96], [438, 40], [425, 152]], 13);
            for (const x of [225, 300, 375])
                dot(c, x, 124, 13, '#c93a3a');
        }
        if (H === 'touca') {
            blob(c, col || '#d65a6a', () => { c.moveTo(130, 165); c.quadraticCurveTo(250, -20, 420, 70); c.quadraticCurveTo(500, 110, 530, 220); c.quadraticCurveTo(440, 150, 470, 170); c.quadraticCurveTo(300, 110, 130, 165); });
            blob(c, '#fff', () => c.arc(532, 232, 34, 0, 7));
        }
        if (H === 'pileo') {
            blob(c, col || '#b5453a', () => { c.moveTo(138, 178); c.bezierCurveTo(140, 60, 210, 22, 300, 22); c.bezierCurveTo(390, 22, 460, 60, 462, 178); c.quadraticCurveTo(300, 112, 138, 178); }, 15);
            curva(c, [158, 150], [300, 96], [442, 150], 10, 'rgba(0,0,0,.28)');
            curva(c, [190, 92], [226, 48], [286, 42], 11, 'rgba(255,225,200,.45)');
        }
        if (H === 'louro')
            for (const d of [-1, 1])
                for (let i = 0; i < 7; i++) {
                    const g = -Math.PI / 2 + d * (1.28 - i * .17), x = 300 + 196 * Math.cos(g), y = 288 + 184 * Math.sin(g);
                    c.save();
                    c.translate(x, y);
                    c.rotate(g + d * (i % 2 ? .5 : 1.25));
                    blob(c, col || '#7c9a3a', () => c.ellipse(0, 0, 40, 17, 0, 0, 7), 9);
                    line(c, [[-26, 0], [26, 0]], 4, 'rgba(255,255,220,.45)');
                    c.restore();
                }
        if (H === 'elmo') {
            blob(c, '#b5322f', () => { c.moveTo(190, 70); c.quadraticCurveTo(300, -70, 430, 50); c.quadraticCurveTo(330, 30, 300, 92); c.closePath(); }, 13);
            for (let i = 0; i < 6; i++)
                line(c, [[232 + i * 30, 56 - i * 3], [250 + i * 30, 18 + i * 6]], 5, 'rgba(255,255,255,.3)');
            blob(c, col || '#b8914a', () => { c.moveTo(112, 232); c.quadraticCurveTo(120, 66, 300, 70); c.quadraticCurveTo(480, 66, 488, 232); c.quadraticCurveTo(300, 150, 112, 232); }, 15);
            line(c, [[130, 200], [470, 200]], 9, 'rgba(0,0,0,.3)');
            curva(c, [165, 170], [200, 104], [285, 94], 11, 'rgba(255,245,200,.55)');
            for (const x of [118, 482])
                blob(c, col || '#b8914a', () => c.roundRect(x - 24, 226, 48, 96, 20), 12);
        }
        c.restore();
    }
    if (o.capMoto) {
        const cl = typeof o.capMoto === 'string' ? o.capMoto : '#d6402e', mol = () => c.ellipse(300, 288, 236, 232, 0, 0, 7);
        c.save();
        if (o.back) {
            blob(c, cl, () => c.ellipse(300, 286, 214, 208, 0, 0, 7), 16);
            c.beginPath();
            c.ellipse(300, 286, 214, 208, 0, Math.PI * 1.1, Math.PI * 1.45);
            c.lineWidth = 14;
            c.lineCap = 'round';
            c.strokeStyle = 'rgba(255,255,255,.65)';
            c.stroke();
            line(c, [[300, 60], [300, 330]], 26, 'rgba(255,255,255,.9)');
            line(c, [[300, 60], [300, 330]], 8, INK);
        }
        else {
            c.beginPath();
            mol();
            c.moveTo(465, 312);
            c.ellipse(300, 312, 165, 162, 0, 0, Math.PI * 2, true);
            c.fillStyle = cl;
            c.fill('evenodd');
            c.lineJoin = 'round';
            c.lineWidth = 16;
            c.strokeStyle = INK;
            c.beginPath();
            mol();
            c.stroke();
            c.beginPath();
            c.ellipse(300, 312, 165, 162, 0, 0, 7);
            c.stroke();
            poly(c, 'rgba(255,255,255,.92)', [[250, 52], [350, 52], [366, 176], [234, 176]], 0);
            line(c, [[300, 52], [300, 176]], 10, INK);
            poly(c, '#2a2a30', [[120, 196], [480, 196], [516, 226], [84, 226]], 11);
            line(c, [[160, 206], [300, 203]], 6, 'rgba(255,255,255,.4)');
            c.beginPath();
            c.ellipse(300, 288, 236, 232, 0, Math.PI * 1.07, Math.PI * 1.3);
            c.lineWidth = 14;
            c.lineCap = 'round';
            c.strokeStyle = 'rgba(255,255,255,.6)';
            c.stroke();
            curva(c, [96, 420], [300, 560], [504, 420], 10, '#2a2a30');
            blob(c, '#cfd3da', () => c.roundRect(278, 520, 44, 34, 8), 8);
        }
        c.restore();
    }
    if (o.capacete && !o.back) {
        c.save();
        const hc = () => c.ellipse(300, 288, 238, 228, 0, 0, 7);
        c.beginPath();
        hc();
        c.fillStyle = 'rgba(190,232,255,.2)';
        c.fill();
        c.lineWidth = 22;
        c.strokeStyle = INK;
        c.stroke();
        c.beginPath();
        hc();
        c.lineWidth = 9;
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.stroke();
        c.beginPath();
        c.ellipse(300, 288, 238, 228, 0, Math.PI * 1.08, Math.PI * 1.42);
        c.lineWidth = 16;
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.stroke();
        c.beginPath();
        c.ellipse(300, 288, 238, 228, 0, Math.PI * .12, Math.PI * .3);
        c.lineWidth = 12;
        c.strokeStyle = 'rgba(160,215,255,.55)';
        c.stroke();
        blob(c, '#e9eef5', () => c.ellipse(300, 484, 150, 34, 0, 0, 7), 13);
        line(c, [[190, 484], [410, 484]], 6, 'rgba(0,0,0,.18)');
        c.restore();
    }
    if (o.steam != null)
        for (const [x, d] of [[95, -1], [505, 1]])
            for (let k = 0; k < 3; k++) {
                const p = (o.steam / 18 + k / 3) % 1;
                c.globalAlpha = 1 - p;
                blob(c, '#fff', () => c.arc(x + d * p * 60, 220 - p * 190, 22 + p * 30, 0, 7), 9);
                c.globalAlpha = 1;
            }
    if (o.zzz != null)
        for (let k = 0; k < 3; k++) {
            const p = (o.zzz / 45 + k / 3) % 1;
            c.globalAlpha = 1 - p;
            c.font = `900 ${50 + p * 70}px Arial`;
            c.lineWidth = 13;
            c.strokeStyle = INK;
            c.strokeText('Z', 430 + p * 130, 120 - p * 270);
            c.fillStyle = '#fff';
            c.fillText('Z', 430 + p * 130, 120 - p * 270);
            c.globalAlpha = 1;
        }
    c.restore();
    if (o.core) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        const r = c.createRadialGradient(300, 596, 6, 300, 596, 170);
        r.addColorStop(0, `rgba(255,226,130,${.7 * o.core})`);
        r.addColorStop(1, 'rgba(255,180,60,0)');
        c.fillStyle = r;
        c.beginPath();
        c.arc(300, 596, 170, 0, 7);
        c.fill();
        c.restore();
    }
};
