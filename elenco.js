"use strict";
// ===== Bichos: quadrúpedes desenhados no mesmo traço do pombo (espaço 600x1000, pés em y=975, de frente para a direita) =====
function olhoBicho(c, ex, ey, fa, lid, r = 24) {
    if (['sono', 'dormindo', 'cansado', 'aliviado'].includes(fa) || lid < .3) {
        line(c, [[ex - r, ey], [ex + r, ey + 4]], 9, INK);
    }
    else if (['contente', 'riso', 'sorriso', 'convencido', 'gargalhada', 'empolgado', 'apaixonado', 'sonhador'].includes(fa)) {
        c.strokeStyle = INK;
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ex, ey + 6, r * .9, 3.5, 6);
        c.stroke();
    }
    else {
        const R = ['susto', 'surpresa', 'euforia', 'grito', 'chocado', 'nervoso', 'maravilhado'].includes(fa) ? r * 1.25 : r;
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(ex, ey, R * .62, R * .86 * lid, 0, 0, 7);
        c.fill();
        dot(c, ex - R * .2, ey - R * .3 * lid, Math.max(3, R * .2), '#fff');
    } // olho do jovem: oval preto com brilho
    if (['bravo', 'desconfiado', 'furioso', 'maligno', 'determinado', 'sarcastico'].includes(fa))
        line(c, [[ex - r - 6, ey - r - 8], [ex + r + 6, ey - r + 10]], 10, INK);
    if (['triste', 'chorando', 'desapontado', 'preocupado'].includes(fa))
        line(c, [[ex - r - 4, ey - r + 6], [ex + r + 4, ey - r - 14]], 9, INK);
    if (fa === 'pensativo')
        line(c, [[ex - r - 4, ey - r - 8], [ex + r + 4, ey - r - 10]], 8, INK);
}
const BICHOS = {
    cachorro: { corpo: '#c9904f', barriga: '#f2dcb4', esc: '#8a5a2c', pesc: false, cab: [455, 575, 88, 80], ore: 'caida', foc: { x: 535, y: 610, rx: 58, ry: 38, cor: '#f2dcb4', nariz: '#2a1a1a' }, rabo: 'fino', orelhaCor: '#7a4a24', lingua: true, altura: 0 },
    gato: { corpo: '#9a9aa6', barriga: '#e6e6ee', esc: '#6a6a78', pesc: false, cab: [450, 580, 82, 74], ore: 'ponta', foc: { x: 520, y: 612, rx: 34, ry: 24, cor: '#e6e6ee', nariz: '#e0788e' }, rabo: 'longo', orelhaCor: '#e0788e', listras: true, bigodes: true, altura: 0 },
    vaca: { corpo: '#f4f1ea', barriga: '#f4f1ea', esc: '#d8d2c4', pesc: false, cab: [455, 600, 82, 92], ore: 'lado', foc: { x: 520, y: 665, rx: 62, ry: 48, cor: '#f0a8b0', nariz: '#c4667a' }, rabo: 'peludo', orelhaCor: '#222', manchas: true, chifre: 'curto', teta: true, altura: 0, corpoRy: 128 },
    boi: { corpo: '#7a5238', barriga: '#9a6a48', esc: '#4a2f1e', pesc: false, cab: [462, 598, 88, 96], ore: 'lado', foc: { x: 530, y: 668, rx: 64, ry: 50, cor: '#c9a07a', nariz: '#2a1a1a' }, rabo: 'peludo', orelhaCor: '#4a2f1e', chifre: 'grande', giba: true, altura: 0, corpoRy: 138 },
    cavalo: { corpo: '#a0612e', barriga: '#b97a44', esc: '#6a3c18', pesc: true, cab: [505, 470, 108, 60], ore: 'ponta', foc: { x: 572, y: 500, rx: 40, ry: 34, cor: '#c58a56', nariz: '#2a1a1a' }, rabo: 'crina', orelhaCor: '#5a3014', crina: '#2c1a10', altura: -45, corpoRy: 112, pernaTopo: 760 },
    leao: { corpo: '#d9a441', barriga: '#f0d79a', esc: '#a9742a', pesc: false, cab: [452, 588, 84, 78], ore: 'redonda', foc: { x: 520, y: 620, rx: 44, ry: 32, cor: '#f4e0b0', nariz: '#5a2a1a' }, rabo: 'tufo', juba: '#8a4a1e', orelhaCor: '#8a4a1e', bigodes: true, altura: 0, corpoRy: 108 },
    urso: { corpo: '#8a5a32', barriga: '#8a5a32', esc: '#5a3a1e', pesc: false, cab: [455, 605, 92, 84], ore: 'redonda', foc: { x: 532, y: 640, rx: 46, ry: 34, cor: '#d9b27a', nariz: '#1a0f08' }, rabo: 'toco', orelhaCor: '#e0a898', altura: 15, corpoRy: 138, pw: 52 },
    elefante: { corpo: '#9aa3b2', barriga: '#aab3c0', esc: '#7a8494', pesc: false, cab: [448, 590, 108, 100], ore: 'orelhao', foc: { x: 545, y: 648, rx: 34, ry: 30, cor: '#9aa3b2', nariz: '#9aa3b2' }, rabo: 'fino', orelhaCor: '#c9a0a8', tromba: true, presa: true, altura: 0, corpoRy: 150, pw: 66 },
    girafa: { corpo: '#f2c14e', barriga: '#f6d98a', esc: '#d9a02e', pesc: false, pescLongo: true, cab: [525, 215, 66, 44], ore: 'ponta', foc: { x: 580, y: 232, rx: 34, ry: 24, cor: '#f6d98a', nariz: '#6a3a1a' }, rabo: 'fino', orelhaCor: '#d9a02e', manchas: true, manchasCor: '#b8651e', ossicone: true, altura: -95, corpoRy: 92, pernaTopo: 690, pw: 28 },
    raposa: { corpo: '#e07a2a', barriga: '#fff4e0', esc: '#3a2a22', pesc: false, cab: [462, 625, 70, 60], ore: 'ponta', foc: { x: 528, y: 652, rx: 46, ry: 22, cor: '#fff4e0', nariz: '#1b1b1f' }, rabo: 'volumoso', orelhaCor: '#3a2a22', bigodes: true, altura: 60, corpoRy: 84, pernaTopo: 800, pw: 24 },
    lobo: { corpo: '#8d939e', barriga: '#d9dde4', esc: '#4a4f5a', pesc: false, cab: [458, 600, 80, 70], ore: 'ponta', foc: { x: 528, y: 635, rx: 50, ry: 26, cor: '#d9dde4', nariz: '#1b1b1f' }, rabo: 'volumoso', orelhaCor: '#5a5f6a', altura: 25, corpoRy: 100, pernaTopo: 780, pw: 30 },
    zebra: { corpo: '#f4f1ea', barriga: '#ffffff', esc: '#2a2a30', pesc: true, cab: [505, 470, 100, 58], ore: 'ponta', foc: { x: 570, y: 500, rx: 38, ry: 32, cor: '#3a3a40', nariz: '#1b1b1f' }, rabo: 'crina', orelhaCor: '#2a2a30', crina: '#1b1b1f', listras: true, listrasCor: 'rgba(25,25,30,.9)', altura: -45, corpoRy: 110, pernaTopo: 760 },
    porco: { corpo: '#f2a6b4', barriga: '#f8c8d0', esc: '#d4808f', pesc: false, cab: [450, 660, 86, 78], ore: 'caida', foc: { x: 520, y: 690, rx: 42, ry: 34, cor: '#e88a9c', nariz: '#8a3a4a' }, rabo: 'cacho', orelhaCor: '#e88a9c', altura: 50, corpoRy: 112 }
};
function desenhaBicho(c, o, tipo) {
    const k = BICHOS[tipo], t = o.t || 0, W = o.walk != null, wk = o.walk || 0, wa = W ? Math.min(1.6, o.walkAmp || 1) : 0, b = Math.sin(t * .14) * 5 - (W ? Math.abs(Math.sin(wk)) * 12 * wa : 0), fa = o.face || 'neutro', lid = o.lid ?? 1, by = 720 + (k.altura || 0), ry = k.corpoRy || 118, [hx0, hy0, hrx, hry] = k.cab;
    const hx = hx0, hy = hy0 + (k.altura || 0) + b * .6, aberta = ['riso', 'grito', 'euforia', 'surpresa', 'gargalhada', 'chocado', 'furioso'].includes(fa), topo = k.pernaTopo || by + 60;
    c.save();
    // rabo
    if (k.rabo === 'fino') {
        curva(c, [85, by - 20], [20, by - 120 + Math.sin(t * .4) * 20], [40, by - 190], 18, INK);
        curva(c, [85, by - 20], [20, by - 120 + Math.sin(t * .4) * 20], [40, by - 190], 8, k.corpo);
    }
    if (k.rabo === 'longo') {
        curva(c, [85, by], [-30, by - 40], [10, by - 230], 20, INK);
        curva(c, [85, by], [-30, by - 40], [10, by - 230], 10, k.corpo);
    }
    if (k.rabo === 'peludo') {
        curva(c, [85, by - 30], [40, by + 60], [50, by + 170], 14, INK);
        blob(c, '#3a2a22', () => c.ellipse(52, by + 185, 22, 36, 0, 0, 7), 11);
    }
    if (k.rabo === 'tufo') {
        curva(c, [85, by], [-20, by - 30], [10, by - 190], 18, INK);
        curva(c, [85, by], [-20, by - 30], [10, by - 190], 8, k.corpo);
        blob(c, k.juba || '#8a4a1e', () => c.ellipse(8, by - 205, 24, 42, .1, 0, 7), 12);
    }
    if (k.rabo === 'toco') {
        blob(c, k.corpo, () => c.ellipse(70, by - 30, 26, 24, 0, 0, 7), 12);
    }
    if (k.rabo === 'volumoso') {
        blob(c, k.corpo, () => c.ellipse(62, by - 40 + b * .5, 112, 38, -.55, 0, 7), 14);
        blob(c, '#ffffff', () => c.ellipse(-8, by - 120 + b * .5, 34, 26, -.55, 0, 7), 11);
    }
    if (k.rabo === 'crina') {
        blob(c, k.crina, () => { c.moveTo(90, by - 40); c.quadraticCurveTo(-30, by + 20, 20, by + 190); c.quadraticCurveTo(60, by + 90, 110, by + 20); c.closePath(); }, 13);
    }
    if (k.rabo === 'cacho') {
        c.beginPath();
        for (let a = 0; a < 14; a += .3)
            c.lineTo(80 - Math.cos(a) * a * 3.2, by - 30 + Math.sin(a) * a * 3.2);
        c.lineWidth = 14;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 6;
        c.strokeStyle = k.esc;
        c.stroke();
    }
    // pernas: as de longe mais escuras
    const perna = (x, esc, fase) => {
        const topoY = topo, w = k.pw || 38, sw = W ? Math.sin(wk + fase) * .5 * wa : 0, lev = W ? Math.max(0, Math.cos(wk + fase)) * 16 * wa : 0;
        c.save();
        c.translate(x, topoY);
        c.rotate(sw);
        c.translate(-x, -topoY - lev);
        blob(c, esc ? k.esc : k.corpo, () => c.roundRect(x - w / 2, topoY, w, 975 - topoY - 14, 16), 14);
        blob(c, tipo === 'cavalo' || tipo === 'vaca' || tipo === 'boi' || tipo === 'porco' ? '#2a1f1a' : k.esc, () => c.roundRect(x - w / 2 - 3, 946, w + 6, 30, 10), 12);
        c.restore();
    };
    perna(205, true, Math.PI);
    perna(360, true, 0);
    perna(140, false, 0);
    perna(420, false, Math.PI);
    // pescoço longo (girafa): da cernelha até a cabeça, mais fino em cima
    if (k.pescLongo) {
        blob(c, k.corpo, () => { c.moveTo(335, by - 80); c.lineTo(395, by - 70); c.quadraticCurveTo(hx + 20, hy + 150, hx + 36, hy + 40); c.lineTo(hx - 36, hy + 30); c.quadraticCurveTo(hx - 40, hy + 170, 335, by - 80); c.closePath(); }, 16);
        for (const [x, y, r] of [[400, by - 230, 16], [432, by - 300, 13], [455, by - 370, 11]])
            blob(c, k.manchasCor, () => c.ellipse(x, y + b * .2, r, r * 1.15, .3, 0, 7), 0);
    }
    // pescoço (cavalo)
    if (k.pesc) {
        blob(c, k.corpo, () => { c.moveTo(330, by - 90); c.quadraticCurveTo(380, by - 250 + b, hx - 30, hy - 40); c.lineTo(hx + 30, hy + 60); c.quadraticCurveTo(410, by - 20, 430, by + 30); c.closePath(); }, 16);
        blob(c, k.crina, () => { c.moveTo(330, by - 100); c.quadraticCurveTo(360, by - 260 + b, hx - 40, hy - 50); c.lineTo(hx - 10, hy - 20); c.quadraticCurveTo(380, by - 200, 350, by - 70); c.closePath(); }, 11);
    }
    // corpo
    blob(c, k.corpo, () => c.ellipse(260, by + b, 205, ry, 0, 0, 7), 16);
    c.save();
    c.beginPath();
    c.ellipse(260, by + b, 205, ry, 0, 0, 7);
    c.clip();
    blob(c, k.barriga, () => c.ellipse(290, by + ry * .78 + b, 170, ry * .5, 0, 0, 7), 0);
    if (k.manchas) {
        for (const [x, y, rx, r2, rot] of [[170, by - 50, 70, 52, .3], [330, by + 10, 58, 70, -.2], [250, by + 60, 44, 34, 0], [90, by + 30, 40, 50, .5]])
            blob(c, k.manchasCor || '#2a2428', () => c.ellipse(x, y + b, rx, r2, rot, 0, 7), 0);
    }
    if (k.listras) {
        for (let i = 0; i < 6; i++)
            curva(c, [110 + i * 50, by - ry + b], [120 + i * 50, by - ry * .4 + b], [100 + i * 50, by + b], k.listrasCor ? 15 : 11, k.listrasCor || 'rgba(60,60,75,.55)');
    }
    const luz = c.createRadialGradient(200, by - 70, 10, 260, by, 230);
    luz.addColorStop(0, 'rgba(255,255,255,.28)');
    luz.addColorStop(1, 'rgba(40,10,10,.28)');
    c.fillStyle = luz;
    c.fillRect(50, by - ry - 20, 440, ry * 2 + 40);
    c.restore();
    c.beginPath();
    c.ellipse(260, by + b, 205, ry, 0, 0, 7);
    c.lineWidth = 16;
    c.strokeStyle = INK;
    c.stroke();
    if (k.giba)
        blob(c, k.corpo, () => c.ellipse(380, by - ry + 14 + b, 80, 52, .2, 0, 7), 14);
    if (k.teta) {
        blob(c, '#f0a8b0', () => c.ellipse(210, by + ry - 6 + b, 50, 34, 0, 0, 7), 11);
        for (const x of [190, 225])
            blob(c, '#e08a98', () => c.ellipse(x, by + ry + 26 + b, 8, 16, 0, 0, 7), 6);
    }
    // orelhas de trás, chifres
    const og = k.orelhaCor;
    if (k.juba) {
        blob(c, k.juba, () => c.ellipse(hx - 12, hy + 6, hrx + 50, hry + 50, 0, 0, 7), 16);
        for (let a = 0; a < 12; a++) {
            const an = a / 12 * Math.PI * 2;
            blob(c, k.juba, () => c.arc(hx - 12 + Math.cos(an) * (hrx + 50), hy + 6 + Math.sin(an) * (hry + 50), 20, 0, 7), 0);
        }
    }
    if (k.ore === 'orelhao') {
        blob(c, k.corpo, () => c.ellipse(hx - 62, hy + 12, 82, 104, .18, 0, 7), 16);
        blob(c, og, () => c.ellipse(hx - 62, hy + 14, 50, 74, .18, 0, 7), 0);
    }
    if (k.ore === 'redonda') {
        for (const d of [0, 1]) {
            const x = hx - 34 + d * 76;
            blob(c, k.corpo, () => c.arc(x, hy - hry + 10, 30, 0, 7), 13);
            blob(c, og, () => c.arc(x, hy - hry + 12, 15, 0, 7), 0);
        }
    }
    if (k.ossicone) {
        for (const d of [0, 1]) {
            const x = hx - 14 + d * 34;
            line(c, [[x, hy - hry + 8], [x + 4, hy - hry - 44]], 12, INK);
            line(c, [[x, hy - hry + 8], [x + 4, hy - hry - 44]], 5, k.corpo);
            dot(c, x + 4, hy - hry - 50, 13, k.esc);
        }
    }
    if (k.ore === 'ponta') {
        const e = tipo === 'cavalo' ? 10 : 0;
        for (const d of [0, 1]) {
            const x = hx - 8 + d * 56 - (tipo === 'cavalo' ? 40 : 0);
            poly(c, k.corpo, [[x - 62, hy - 50], [x - 44 + d * 8, hy - 135 - e], [x, hy - 62]], 12);
            poly(c, og, [[x - 52, hy - 62], [x - 42 + d * 8, hy - 108], [x - 18, hy - 68]], 0);
        }
    }
    if (k.chifre) {
        const g = k.chifre === 'grande';
        for (const d of [-1, 1]) {
            const bx = hx - 6 + d * 22, by2 = hy - hry + 26;
            c.beginPath();
            c.moveTo(bx, by2);
            c.quadraticCurveTo(bx + d * (g ? 95 : 34), by2 - (g ? 24 : 40), bx + d * (g ? 76 : 40), by2 - (g ? 110 : 70));
            c.lineWidth = g ? 24 : 20;
            c.lineCap = 'round';
            c.strokeStyle = INK;
            c.stroke();
            c.lineWidth = g ? 11 : 9;
            c.strokeStyle = '#f1e6c8';
            c.stroke();
        }
    }
    // cabeça
    blob(c, k.corpo, () => c.ellipse(hx, hy, hrx, hry, tipo === 'cavalo' ? .55 : 0, 0, 7), 16);
    if (k.manchas)
        blob(c, k.manchasCor || '#2a2428', () => c.ellipse(hx - 24, hy - 36, 34, 40, .4, 0, 7), 0);
    if (k.ore === 'caida') {
        blob(c, og, () => { c.moveTo(hx - 66, hy - 60); c.quadraticCurveTo(hx - 125, hy - 10, hx - 96, hy + 80); c.quadraticCurveTo(hx - 48, hy + 30, hx - 34, hy - 52); c.closePath(); }, 13);
    }
    if (k.ore === 'lado') {
        blob(c, og, () => c.ellipse(hx - 84, hy - 40, 48, 22, -.4, 0, 7), 12);
    }
    // focinho
    const f = k.foc;
    blob(c, f.cor, () => c.ellipse(f.x, f.y + (tipo === 'cavalo' ? 0 : 0), f.rx, f.ry, tipo === 'cavalo' ? .55 : 0, 0, 7), 14);
    dot(c, f.x + f.rx * (tipo === 'cavalo' ? .45 : .55), f.y - (tipo === 'cavalo' ? 8 : f.ry * .35), tipo === 'boi' || tipo === 'vaca' ? 11 : 12, f.nariz);
    if (tipo === 'vaca' || tipo === 'boi' || tipo === 'porco')
        dot(c, f.x + f.rx * .1, f.y - f.ry * .2, 9, f.nariz);
    if (k.tromba) {
        c.save();
        curva(c, [f.x - 6, f.y - 4], [f.x + 58, f.y + 120], [f.x + 28, f.y + 262], 58, INK);
        curva(c, [f.x - 6, f.y - 4], [f.x + 58, f.y + 120], [f.x + 28, f.y + 262], 38, k.corpo);
        for (const yy of [60, 110, 160])
            line(c, [[f.x + 22 + yy * .1, f.y + yy], [f.x + 44 + yy * .1, f.y + yy + 6]], 4, k.esc);
        c.restore();
    }
    if (k.presa) {
        poly(c, '#fff6e0', [[f.x - 30, f.y + 26], [f.x + 22, f.y + 66], [f.x + 10, f.y + 84], [f.x - 44, f.y + 46]], 10);
    }
    // boca
    const mx = f.x - 6, my = f.y + f.ry * .62;
    if (aberta) {
        blob(c, '#5a1a2a', () => { c.moveTo(mx - f.rx * .5, my - 8); c.quadraticCurveTo(mx, my + 44, mx + f.rx * .6, my - 8); c.closePath(); }, 9);
        if (k.lingua)
            blob(c, '#e0647a', () => c.ellipse(mx + 4, my + 16, 16, 12, 0, 0, 7), 0);
    }
    else if (['triste', 'chorando', 'desapontado'].includes(fa))
        curva(c, [mx - f.rx * .4, my + 10], [mx, my - 10], [mx + f.rx * .5, my + 10], 8, INK);
    else
        curva(c, [mx - f.rx * .4, my - 4], [mx, my + (fa === 'contente' || fa === 'sorriso' || fa === 'riso' ? 16 : 4)], [mx + f.rx * .5, my - 4], 8, INK);
    if (k.bigodes)
        for (const d of [-1, 1])
            for (const dy of [-8, 6])
                line(c, [[f.x + 10, f.y + dy], [f.x + 10 + 70, f.y + dy + d * 14]], 4, 'rgba(255,255,255,.85)');
    // olho
    olhoBicho(c, hx + hrx * .18, hy - hry * .18, fa, lid, tipo === 'cavalo' ? 20 : 24);
    c.restore();
}
// gerador de personagem-bicho: usa o desenho acima
const bicho = (nome, tipo, escala) => ({ nome, escala, draw: (c, o) => desenhaBicho(c, o, tipo), o: {} });
// ===== Elenco ampliado: pessoas do dia a dia, crianças, bebê e bichos =====
const tesoura = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(-.5); for (const d of [-1, 1]) {
    line(c, [[0, 0], [d * 11, -78]], 10, INK);
    line(c, [[0, 0], [d * 11, -78]], 4, '#d8dde4');
    blob(c, 'rgba(0,0,0,0)', () => c.arc(-d * 16, 18, 15, 0, 7), 8);
} c.restore(); };
const faca = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(.5); blob(c, '#d8dde4', () => { c.moveTo(-10, -20); c.lineTo(-10, -110); c.quadraticCurveTo(26, -90, 18, -20); c.closePath(); }, 9); line(c, [[4, -18], [4, 10]], 14, '#6b3f22'); c.restore(); };
const maleta = (c, x, y) => { blob(c, '#6b4a32', () => c.roundRect(x - 45, y - 10, 90, 70, 10), 10); line(c, [[x - 18, y - 10], [x - 18, y - 30], [x + 18, y - 30], [x + 18, y - 10]], 9, INK); };
Object.assign(CHARS, {
    // pessoas do dia a dia
    caixa: { nome: 'Caixa do mercado', o: { color: '#d6403a', pattern: 'linho', style: 'coque', hair: '#3a2418', detail: ['avental'], blush: true } },
    policial: { nome: 'Policial', o: { color: '#24375e', pattern: 'linho', style: 'curto', hair: '#2a1c14', hat: 'bone', hatColor: '#1d2c4d', detail: ['botoes', 'gravata'], mustache: '#3a2a20' } },
    seguranca: { nome: 'Segurança', o: { color: '#17171c', style: 'careca', hair: '#2a2024', glasses: true, detail: ['gravata'], beard: '#2a2024' } },
    acougueiro: { nome: 'Açougueiro', o: { color: '#f4efe6', style: 'careca', hair: '#6a4a30', hat: 'bone', hatColor: '#f4f1ea', detail: ['avental'], mustache: '#4a3020', hold: faca } },
    cabeleireiro: { nome: 'Cabeleireiro', o: { color: '#6a3fa0', pattern: 'listras', style: 'topete', hair: '#e65a9a', detail: ['lenco'], hold: tesoura } },
    cabeleireira: { nome: 'Cabeleireira', o: { color: '#e0507a', pattern: 'linho', style: 'longo', hair: '#d6a02a', dress: true, blush: true, hold: tesoura } },
    mulher: { nome: 'Mulher', o: { color: '#2f8a7a', pattern: 'linho', style: 'longo', hair: '#3a2418', dress: true, blush: true } },
    mulher2: { nome: 'Mulher de óculos', o: { color: '#c9564a', pattern: 'xadrez', style: 'coque', hair: '#8a3a1a', dress: true, glasses: true, blush: true } },
    idosa: { nome: 'Vovó', o: { color: '#8a6aa8', pattern: 'xadrez', style: 'coque', hair: '#d8d4cc', dress: true, glasses: true, blush: true } },
    idoso: { nome: 'Vovô', o: { color: '#5a7a6a', pattern: 'listras', style: 'careca', hair: '#d8d4cc', beard: '#d8d4cc', glasses: true, detail: ['botoes'] } },
    crianca: { nome: 'Menino', escala: .68, o: { color: '#e9b23a', pattern: 'listras', style: 'topete', hair: '#4a2c1c', blush: true } },
    menina: { nome: 'Menina', escala: .68, o: { color: '#d65a9a', pattern: 'linho', style: 'longo', hair: '#b8601c', dress: true, blush: true } },
    bebe: { nome: 'Bebê', escala: .42, o: { color: '#bfe3ff', style: 'careca', hair: '#c9a878', blush: true, hat: 'touca', hatColor: '#f7c6d8' } },
    medico: { nome: 'Médico', o: { color: '#f4f4f8', style: 'curto', hair: '#2a1c14', glasses: true, detail: ['botoes'] } },
    enfermeira: { nome: 'Enfermeira', o: { color: '#f4f4f8', style: 'coque', hair: '#5a3624', dress: true, hat: 'touca', hatColor: '#ffffff', blush: true } },
    professor: { nome: 'Professor', o: { color: '#7a5a3a', pattern: 'xadrez', style: 'curto', hair: '#6a6a6a', glasses: true, detail: ['gravata'], mustache: '#6a6a6a' } },
    padeiro: { nome: 'Padeiro', o: { color: '#f4efe6', style: 'curto', hair: '#5a3624', hat: 'chef', detail: ['avental'], mustache: '#5a3624' } },
    cozinheira: { nome: 'Cozinheira', o: { color: '#ffffff', style: 'coque', hair: '#3a2418', dress: true, hat: 'chef', detail: ['avental'], blush: true } },
    bombeiro: { nome: 'Bombeiro', o: { color: '#c9362a', pattern: 'listras', style: 'curto', hair: '#2a1c14', hat: 'elmo', hatColor: '#e0402f', detail: ['faixa'], mustache: '#3a2a20' } },
    carteiro: { nome: 'Carteiro', o: { color: '#2f6fb0', style: 'curto', hair: '#4a2c1c', hat: 'bone', hatColor: '#1f5fa8', detail: ['botoes'], hold: maleta } },
    taxista: { nome: 'Motorista', o: { color: '#f2c14e', pattern: 'xadrez', style: 'curto', hair: '#2a1c14', hat: 'bone', hatColor: '#e6b23a', mustache: '#2a1c14' } },
    garcom: { nome: 'Garçom', o: { color: '#f4f4f8', style: 'curto', hair: '#2a1c14', detail: ['gravata', 'avental'], mustache: '#2a1c14' } },
    mecanico: { nome: 'Mecânico', o: { color: '#2f5a8a', pattern: 'linho', style: 'curto', hair: '#2a1c14', hat: 'bone', hatColor: '#2a2f3a', detail: ['faixa'], mustache: '#2a1c14' } },
    chefe: { nome: 'Chefe de terno', o: { color: '#2c2c3a', pattern: 'listras', style: 'curto', hair: '#8a7a6a', glasses: true, detail: ['gravata'] } },
    jovem: { nome: 'Jovem', o: { color: '#35558c', pattern: 'linho', style: 'cacheado', hair: '#2a1c14', detail: ['lenco'] } },
    // bichos
    cachorro: { nome: 'Cachorro', escala: 1.0, draw: (c, o) => desenhaBicho(c, o, 'cachorro'), o: {} },
    gato: { nome: 'Gato', escala: 0.95, draw: (c, o) => desenhaBicho(c, o, 'gato'), o: {} },
    vaca: { nome: 'Vaca', escala: 1.25, draw: (c, o) => desenhaBicho(c, o, 'vaca'), o: {} },
    boi: { nome: 'Boi', escala: 1.3, draw: (c, o) => desenhaBicho(c, o, 'boi'), o: {} },
    cavalo: { nome: 'Cavalo', escala: 1.28, draw: (c, o) => desenhaBicho(c, o, 'cavalo'), o: {} },
    porco: { nome: 'Porco', escala: 1.05, draw: (c, o) => desenhaBicho(c, o, 'porco'), o: {} },
    leao: { nome: 'Leão', escala: 1.3, draw: (c, o) => desenhaBicho(c, o, 'leao'), o: {} },
    urso: { nome: 'Urso', escala: 1.55, draw: (c, o) => desenhaBicho(c, o, 'urso'), o: {} },
    elefante: { nome: 'Elefante', escala: 1.9, draw: (c, o) => desenhaBicho(c, o, 'elefante'), o: {} },
    girafa: { nome: 'Girafa', escala: 2.2, draw: (c, o) => desenhaBicho(c, o, 'girafa'), o: {} },
    raposa: { nome: 'Raposa', escala: .8, draw: (c, o) => desenhaBicho(c, o, 'raposa'), o: {} },
    lobo: { nome: 'Lobo', escala: 1.15, draw: (c, o) => desenhaBicho(c, o, 'lobo'), o: {} },
    zebra: { nome: 'Zebra', escala: 1.4, draw: (c, o) => desenhaBicho(c, o, 'zebra'), o: {} }
});
const lstChars = () => Object.entries(CHARS).map(([k, v]) => `${k} (${v.nome})`).join(', ');
// novos cenários
Object.assign(MUNDOS, { rua: 'Rua', mercado: 'Mercado', fazenda: 'Fazenda', casa: 'Casa' });
Object.assign(ENVS, {
    rua: (f) => ({ sky: CEUS.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#8a9aa8', -30), ...cloud(-4 + f / 90, 9, -32), ...street(['#e8c9a0', '#c9d8e8', '#e6b8b8', '#d8e8c0', '#e6d2a8', '#d3c4e0', '#e8c9a0', '#c9e0d0', '#e6b8b8', '#c9d8e8', '#e8d6a0', '#d8e8c0'], '#b5453a', '#bfe3ff'), ...at(lampPost(), -1.9, -4), ...at(lampPost(), 1.9, -6)], near: [ground('#7a7a84', 'cobble', 20), box([-3.7, .012, -12], [4.4, .02, 44], '#7fae5a', { tex: 'grass', rep: [4, 40], ink: 0 }), box([3.7, .012, -12], [4.4, .02, 44], '#7fae5a', { tex: 'grass', rep: [4, 40], ink: 0 }), box([-1.56, .03, -12], [.14, .06, 44], '#d8d0c4', { ink: 0 }), box([1.56, .03, -12], [.14, .06, 44], '#d8d0c4', { ink: 0 }), path('#9a9aa4', 3, 'tile')], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 20] }),
    mercado: (f) => ({ sky: ['#cfd8e0', '#eef2f5'], sun: '#a8a090', amb: '#b0aab0', lights: [{ p: [0, 2.8, .8], c: '#c8b080' }], back: [...room('#e9e2d0', '#b9b2a6', 'tile', 'tile'), ...at(shelf(1.8), -2.3, -2.3, 0, 1.0), ...at(shelf(1.8), -2.3, -2.3, 0, 1.6), ...at(shelf(1.8), 2.3, -2.3, 0, 1.0), ...at(shelf(1.8), 2.3, -2.3, 0, 1.6), ...at(crate(.6), -1.3, -1.6), ...at(sack(), 1.4, -1.5), ...at(stall('#d64b3a'), 0, -2.4)], near: [], rim: { c: '#fff0d0', lado: 1 } }),
    fazenda: (f) => ({ sky: CEUS.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#8aa85a', -28), ...cloud(-4 + f / 90, 9, -32), ...at(celeiro(), -3.2, -8), ...at(trator(), 3, -6, -.5), ...at(plantacao(5, 6), 0, -5)], near: [ground('#8aa85a', 'grass', 20), ...at(fence(14), -2.6, -1.6), ...at(tree(), 3.4, -3.5)], rim: { c: '#fff2c0', lado: 1 }, particles: ['folhas', f, 14, '#9bc84a'] }),
    casa: (f) => ({ sky: CEUS.quente, sun: '#8a7458', amb: '#a89080', lights: [{ p: [0, 2.8, .8], c: '#b8782c' }], back: [...room('#d9c7a8', '#9a6a3a', 'plaster', 'planks'), ...at(table('#a5703f', 1.4), -2, -2), ...at(bench(), 2, -2), ...at(shelf(1.6), 0, -2.5, 0, 1.8)], near: [], particles: ['poeira', f, 26], rim: { c: '#ffc060', lado: 1 } })
});
// ===== Mais expressões faciais (olhos, [altura, inclinação esq., inclinação dir.], boca) =====
Object.assign(FACE, {
    apaixonado: ['redondo', [-14, -8, -8], 'sorriso'], timido: ['oval', [-4, -16, -16], 'torta'], sonhador: ['meia', [-10, -4, -4], 'sorriso'],
    nervoso: ['redondo', [-10, -14, -14], 'ondulada'], cansado: ['meia', [4, 6, 6], 'triste'], enjoado: ['meia', [2, 12, -12], 'ondulada'],
    chocado: ['redondo', [-26, -8, -8], 'aberta'], gargalhada: ['arco', [-20, -10, -10], 'aberta'], malicioso: ['meia', [4, 10, -16], 'canto'],
    maligno: ['meia', [10, 16, 16], 'dentes'], chorando: ['oval', [-4, -20, -20], 'triste'], furioso: ['meia', [12, 22, 22], 'aberta'],
    confuso: ['oval', [-8, 12, -12], 'torta'], curioso: ['oval', [-12, -10, 8], 'o'], preocupado: ['oval', [-6, -18, -18], 'torta'],
    aliviado: ['traco', [-4, -4, -4], 'sorriso'], sarcastico: ['meia', [0, 0, -20], 'torta'], empolgado: ['arco', [-16, -8, -8], 'dentes'],
    sedutor: ['meia', [-6, -4, -14], 'sorriso'], entediado: ['meia', [6, 0, 0], 'reta'], dormindo: ['traco', [0, 0, 0], 'o'],
    determinado: ['meia', [8, 12, 12], 'reta'], envergonhado: ['traco', [-4, -14, -14], 'ondulada'], desapontado: ['oval', [0, -8, -8], 'triste'],
    maravilhado: ['redondo', [-20, -4, -4], 'o']
});
const ROSTOS_NOVOS = { apaixonado: 'Apaixonado', timido: 'Tímido', sonhador: 'Sonhador', nervoso: 'Nervoso (suando)', cansado: 'Cansado', enjoado: 'Enjoado',
    chocado: 'Chocado', gargalhada: 'Gargalhando (chorando de rir)', malicioso: 'Malicioso', maligno: 'Maligno', chorando: 'Chorando', furioso: 'Furioso (soltando vapor)',
    confuso: 'Confuso', curioso: 'Curioso', preocupado: 'Preocupado', aliviado: 'Aliviado', sarcastico: 'Sarcástico', empolgado: 'Empolgado', sedutor: 'Sedutor',
    entediado: 'Entediado', dormindo: 'Dormindo (roncando)', determinado: 'Determinado', envergonhado: 'Envergonhado', desapontado: 'Desapontado', maravilhado: 'Maravilhado' };
// efeitos que acompanham algumas expressões
const EXTRA_ROSTO = (r, f) => ({ apaixonado: { blush: true }, timido: { blush: true }, envergonhado: { blush: true }, nervoso: { sweat: true }, chorando: { tears: f }, gargalhada: { tears: f }, furioso: { steam: f }, dormindo: { zzz: f },
    confuso: { look: [Math.sin(f * .2) * 12, Math.cos(f * .17) * 8] }, preocupado: { look: [0, 11] }, malicioso: { look: [11, 4] }, sarcastico: { look: [-14, -13] }, desconfiado: { look: [17, 0] }, entediado: { look: [-14, 9], lid: .5 }, determinado: { lid: .88 } }[r] || {});
// ===== Detalhes extras por expressão (desenhados sobre o rosto, no espaço da cabeça) =====
const OVERLAYS = {
    // confuso: pontos de interrogação flutuando
    confuso: (c, o, t) => { for (const [x, y, s, r] of [[440, 100, 1, .25], [505, 25, .7, -.2]]) {
        c.save();
        c.translate(x + Math.sin(t / 12) * 6, y + Math.cos(t / 10) * 5);
        c.rotate(r);
        c.font = `900 ${110 * s}px Arial`;
        c.textAlign = 'center';
        c.lineWidth = 15;
        c.strokeStyle = INK;
        c.lineJoin = 'round';
        c.strokeText('?', 0, 0);
        c.fillStyle = '#fff';
        c.fillText('?', 0, 0);
        c.restore();
    } },
    // preocupado: rugas na testa e uma gota de suor pequena
    preocupado: (c, o, t) => {
        for (const dx of [-34, 0, 34])
            curva(c, [300 + dx, 184], [300 + dx + 10, 202], [300 + dx, 222], 8, 'rgba(60,20,20,.5)');
        blob(c, '#bfe6ff', () => { c.moveTo(118, 250); c.quadraticCurveTo(142, 300, 120, 310); c.quadraticCurveTo(96, 300, 118, 250); }, 8);
    },
    // malicioso: sombra roxa sobre os olhos e dentinho de lado
    malicioso: (c, o, t) => {
        c.save();
        c.beginPath();
        c.ellipse(300, 285, 200, 190, 0, 0, 7);
        c.clip();
        const g = c.createLinearGradient(0, 170, 0, 350);
        g.addColorStop(0, 'rgba(40,0,70,0)');
        g.addColorStop(.3, 'rgba(40,0,70,.38)');
        g.addColorStop(.75, 'rgba(40,0,70,.38)');
        g.addColorStop(1, 'rgba(40,0,70,0)');
        c.fillStyle = g;
        c.fillRect(60, 170, 480, 180);
        c.restore();
        poly(c, '#fff', [[335, 392], [352, 392], [343, 414]], 6);
    },
    // sarcástico: covinha no canto da boca e "tsc" no ar
    sarcastico: (c, o, t) => {
        curva(c, [262, 368], [250, 384], [262, 402], 7, 'rgba(60,20,20,.55)');
        curva(c, [340, 366], [352, 380], [342, 398], 7, 'rgba(60,20,20,.55)');
        c.save();
        c.font = '800 54px Arial';
        c.textAlign = 'center';
        c.lineWidth = 11;
        c.strokeStyle = INK;
        c.lineJoin = 'round';
        c.strokeText('tsc', 470, 150);
        c.fillStyle = '#fff';
        c.fillText('tsc', 470, 150);
        c.restore();
    },
    // desconfiado: olheiras de quem não dormiu e olhar de lado
    desconfiado: (c, o, t) => { for (const x of [232, 368]) {
        curva(c, [x - 34, 342], [x, 362], [x + 34, 342], 8, 'rgba(70,40,60,.6)');
        curva(c, [x - 26, 356], [x, 372], [x + 26, 356], 5, 'rgba(70,40,60,.4)');
    } },
    // entediado: bocejo de lado, bolinha de chiclete flutuando
    entediado: (c, o, t) => { const r = 30 + Math.abs(Math.sin(t / 20)) * 34; c.save(); c.translate(335, 400); c.globalAlpha = .9; blob(c, '#ff9ac4', () => c.arc(26, -6, r, 0, 7), 9); c.beginPath(); c.arc(26 - r * .35, -6 - r * .35, r * .18, 0, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.restore(); },
    // determinado: faixa vermelha na testa com as pontas esvoaçando
    determinado: (c, o, t) => {
        const w = Math.sin(t / 6) * 14;
        blob(c, '#d6403a', () => { c.moveTo(498, 190); c.quadraticCurveTo(560, 150 + w, 610, 185 + w * 1.4); c.lineTo(572, 210 + w); c.quadraticCurveTo(540, 190, 498, 222); c.closePath(); }, 9);
        blob(c, '#d6403a', () => { c.moveTo(496, 205); c.quadraticCurveTo(552, 220 - w, 600, 262 - w); c.lineTo(552, 262 - w); c.quadraticCurveTo(528, 236, 486, 236); c.closePath(); }, 9);
        blob(c, '#d6403a', () => { c.moveTo(96, 214); c.lineTo(106, 172); c.quadraticCurveTo(300, 146, 498, 176); c.lineTo(500, 226); c.quadraticCurveTo(300, 196, 96, 244); c.closePath(); }, 11);
        line(c, [[140, 206], [470, 190]], 5, 'rgba(255,255,255,.35)');
    }
};
if (typeof drawChar === 'function') {
    const _desenhaOriginal = drawChar;
    drawChar = function (c, o) {
        _desenhaOriginal(c, o);
        const f = !o.back && OVERLAYS[o.face];
        if (!f)
            return;
        const t = o.t == null ? 0 : o.t, br2 = o.t == null ? 0 : Math.sin((o.t - 7) * Math.PI * 2 / 73), sq = o.squash || 0, bob = o.sit ? -(typeof o.sit === 'number' ? o.sit : 30) : 0;
        c.save();
        c.translate(0, -bob);
        c.translate(300, 470 - br2 * 1.6);
        c.rotate(o.tilt || 0);
        c.scale(1 + sq, 1 - sq);
        c.translate(-300, -470);
        f(c, o, t);
        c.restore();
    };
}
