"use strict";
// ===== Veículos, armas, capacetes: tudo no mesmo traço (contorno preto pesado, cores chapadas, brilho) =====
// Espaço 600x1000, chão em y=975, veículo virado para a direita. o.t = quadro (gira rodas e hélices).
const VT = (o) => o.t || 0;
function roda(c, x, y, r, t, aro = '#b8bcc6') {
    dot(c, x, y, r, INK);
    dot(c, x, y, r * .72, '#3a3d46');
    dot(c, x, y, r * .5, aro);
    const a = t * .55;
    for (let i = 0; i < 10; i++) {
        const g = a + i * Math.PI / 5;
        line(c, [[x + Math.cos(g) * r * .76, y + Math.sin(g) * r * .76], [x + Math.cos(g) * r * .93, y + Math.sin(g) * r * .93]], Math.max(4, r * .09), '#171a20');
    }
    for (let i = 0; i < 5; i++) {
        const g = a + i * Math.PI * 2 / 5;
        line(c, [[x, y], [x + Math.cos(g) * r * .46, y + Math.sin(g) * r * .46]], 6, INK);
        line(c, [[x, y], [x + Math.cos(g) * r * .42, y + Math.sin(g) * r * .42]], 2.5, '#ffffff');
    }
    dot(c, x, y, r * .13, INK);
    dot(c, x - r * .3, y - r * .45, r * .08, 'rgba(255,255,255,.35)');
}
function rastro(c, t, x, y, n = 3, comp = 120) {
    c.save();
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const k = ((t * 9 + i * 37) % 100) / 100, yy = y + (i - (n - 1) / 2) * 34 + Math.sin(i * 5) * 8;
        c.globalAlpha = (1 - k) * .75;
        line(c, [[x - k * 150, yy], [x - k * 150 - comp * (.5 + k * .5), yy]], 9, '#ffffff');
    }
    c.restore();
}
function fumaca(c, t, x, y) {
    for (let i = 0; i < 4; i++) {
        const k = ((t * 4 + i * 25) % 100) / 100;
        c.save();
        c.globalAlpha = (1 - k) * .55;
        dot(c, x - k * 80, y - k * 30 - i * 3, 10 + k * 22, '#cfd3da');
        c.restore();
    }
}
function janela(c, pts) { poly(c, '#bfe3ff', pts, 8); line(c, [pts[0], pts[1]], 5, 'rgba(255,255,255,.7)'); }
// piloto/motoqueiro sentado: quadril no assento, tronco inclinado, braço no guidão, pés nas pedaleiras
function piloto(c, o) {
    const AP = window.__PILOTO_A;
    if (AP === 0)
        return; // subindo/descendo da moto: o piloto aparece aos poucos (corpo.ts)
    c.save();
    if (AP != null)
        c.globalAlpha = AP;
    const [hx, hy] = o.hip, [sx, sy] = o.sh, [mx, my] = o.hand, [px, py] = o.peg, [kx, ky] = o.knee, cor = o.jaq || '#2a2f3a', pele = '#fdf4ea', calca = o.calca || '#2a3050';
    const dx = sx - hx, dy = sy - hy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const perna = (ox, w, col) => { curva(c, [hx + ox, hy], [kx + ox, ky], [px + ox * .4, py - 14], w, INK); if (col)
        curva(c, [hx + ox, hy], [kx + ox, ky], [px + ox * .4, py - 14], w - 12, col); };
    // perna de trás (mais escura)
    perna(-14, 26, null);
    c.fillStyle = INK;
    c.beginPath();
    c.ellipse(px - 16, py, 34, 15, -.05, 0, 7);
    c.fill();
    // tronco
    blob(c, cor, () => { c.moveTo(hx + nx * 40, hy + ny * 40); c.quadraticCurveTo((hx + sx) / 2 + nx * 52, (hy + sy) / 2 + ny * 52, sx + nx * 32, sy + ny * 32); c.quadraticCurveTo(sx + dx * .12, sy + dy * .12 - 14, sx - nx * 32, sy - ny * 32); c.quadraticCurveTo((hx + sx) / 2 - nx * 50, (hy + sy) / 2 - ny * 50, hx - nx * 40, hy - ny * 40); c.closePath(); }, 11);
    line(c, [[hx + dx * .2, hy + dy * .2], [sx - dx * .12, sy - dy * .12]], 6, 'rgba(255,255,255,.35)');
    // perna da frente por cima da moto: coxa, joelho, pé na pedaleira
    perna(10, 28, calca);
    c.fillStyle = INK;
    c.beginPath();
    c.ellipse(px, py, 36, 16, -.05, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.ellipse(px - 8, py - 6, 14, 4, -.1, 0, 7);
    c.fill();
    // braço: ombro, cotovelo, mão no guidão
    const ex = (sx + mx) / 2 - 6, ey = (sy + my) / 2 + 22;
    curva(c, [sx - 4, sy + 6], [ex, ey], [mx, my], 24, INK);
    curva(c, [sx - 4, sy + 6], [ex, ey], [mx, my], 13, cor);
    dot(c, mx, my, 15, '#2a2f3a');
    // cabeça e capacete
    const ux = dx / L, uy = dy / L, hxx = sx + ux * 46 + 6, hyy = sy + uy * 46 - 34;
    blob(c, '#fdf4ea', () => c.arc(hxx, hyy, 44, 0, 7), 11);
    dot(c, hxx + 20, hyy - 2, 5, INK);
    curva(c, [hxx + 8, hyy + 20], [hxx + 22, hyy + 28], [hxx + 34, hyy + 18], 5, INK);
    const cap = o.capCor || '#d6402e';
    blob(c, cap, () => { c.moveTo(hxx - 54, hyy + 12); c.bezierCurveTo(hxx - 58, hyy - 72, hxx + 54, hyy - 78, hxx + 56, hyy + 4); c.lineTo(hxx + 22, hyy - 22); c.quadraticCurveTo(hxx - 6, hyy - 10, hxx - 54, hyy + 12); c.closePath(); }, 11);
    line(c, [[hxx - 38, hyy - 40], [hxx + 34, hyy - 50]], 8, 'rgba(255,255,255,.75)');
    curva(c, [hxx - 28, hyy + 20], [hxx - 14, hyy + 52], [hxx + 10, hyy + 46], 6, INK);
    c.restore();
}
// ---------- MOTOS ----------
function motoEsportiva(c, o) {
    if (o.dirz)
        return duasRodasFrontal(c, o);
    const t = VT(o), dy = Math.sin(t * .9) * 3;
    c.save();
    rastro(c, t, 90, 870);
    c.translate(0, dy);
    roda(c, 140, 890, 85, t);
    roda(c, 470, 890, 85, t);
    curva(c, [470, 890], [458, 810], [430, 730], 16, INK);
    curva(c, [470, 890], [458, 810], [430, 730], 8, '#cfd3da');
    poly(c, '#6a6e7a', [[190, 850], [310, 845], [330, 900], [220, 905]], 9);
    poly(c, o.cor || '#d6402e', [[150, 800], [260, 706], [410, 694], [530, 766], [474, 826], [300, 836], [200, 856]], 12);
    poly(c, '#2a2a30', [[170, 770], [290, 742], [316, 778], [196, 800]], 9);
    poly(c, '#bfe3ff', [[420, 700], [470, 650], [500, 740]], 8);
    poly(c, '#ffe9a0', [[500, 760], [534, 766], [520, 796], [492, 790]], 8);
    line(c, [[200, 825], [420, 800]], 7, 'rgba(255,255,255,.8)');
    piloto(c, { hip: [272, 724], sh: [356, 646], hand: [446, 706], peg: [338, 880], knee: [392, 786], jaq: '#2a2f3a', capCor: o.capCor || '#d6402e' });
    c.restore();
}
function motoScooter(c, o) {
    if (o.dirz)
        return duasRodasFrontal(c, o);
    const t = VT(o), dy = Math.sin(t * 1.1) * 3;
    c.save();
    rastro(c, t, 90, 880);
    c.translate(0, dy);
    roda(c, 150, 915, 62, t, '#e8e8ee');
    roda(c, 450, 915, 62, t, '#e8e8ee');
    poly(c, o.cor || '#3fa7c9', [[100, 790], [210, 756], [236, 868], [110, 884]], 11);
    poly(c, '#3a3d46', [[200, 876], [400, 876], [400, 846], [210, 846]], 9);
    poly(c, o.cor || '#3fa7c9', [[428, 708], [476, 700], [492, 886], [412, 886]], 11);
    line(c, [[452, 710], [440, 640]], 12, INK);
    line(c, [[452, 710], [440, 640]], 6, '#cfd3da');
    line(c, [[408, 636], [476, 626]], 12, INK);
    poly(c, '#2a2a30', [[120, 748], [230, 726], [244, 760], [128, 782]], 9);
    poly(c, '#ffe9a0', [[470, 690], [500, 694], [498, 726], [468, 722]], 8);
    poly(c, '#bfe3ff', [[440, 640], [470, 560], [496, 640]], 8);
    piloto(c, { hip: [276, 722], sh: [296, 606], hand: [424, 640], peg: [372, 842], knee: [372, 748], jaq: '#f2c14e', calca: '#3a4a6a', capCor: o.capCor || '#ffffff' });
    c.restore();
}
function motoCustom(c, o) {
    if (o.dirz)
        return duasRodasFrontal(c, o);
    const t = VT(o), dy = Math.sin(t * .7) * 3;
    c.save();
    rastro(c, t, 80, 880);
    c.translate(0, dy);
    roda(c, 110, 895, 80, t, '#e2c46a');
    roda(c, 500, 895, 80, t, '#e2c46a');
    curva(c, [500, 895], [470, 790], [400, 690], 16, INK);
    curva(c, [500, 895], [470, 790], [400, 690], 8, '#e8eaf0');
    poly(c, '#7a7e8a', [[190, 880], [400, 860], [420, 900], [210, 920]], 9);
    poly(c, o.cor || '#2f6fb0', [[250, 740], [400, 700], [430, 770], [330, 800], [250, 790]], 12);
    poly(c, '#2a2a30', [[130, 800], [260, 780], [260, 810], [140, 830]], 9);
    curva(c, [120, 860], [240, 930], [330, 905], 14, INK);
    curva(c, [120, 860], [240, 930], [330, 905], 8, '#e8eaf0');
    line(c, [[400, 700], [430, 600], [380, 560]], 12, INK);
    line(c, [[400, 700], [430, 600], [380, 560]], 6, '#e8eaf0');
    dot(c, 536, 790, 22, '#ffe9a0');
    dot(c, 536, 790, 22, 'rgba(0,0,0,0)');
    piloto(c, { hip: [282, 722], sh: [306, 618], hand: [384, 566], peg: [396, 884], knee: [376, 792], jaq: '#5a3a2a', calca: '#2a3a5a', capCor: o.capCor || '#2a2a30' });
    c.restore();
}
function bicicleta(c, o) {
    if (o.dirz)
        return duasRodasFrontal(c, o);
    // vista de lado: bicicleta de verdade (quadro em diamante, garfo, selim, guidão) e o ciclista pedalando de capacete
    const t = VT(o), ang = t * .45, dy = Math.sin(t * .9) * 1.5, cor = o.cor || '#2f6fd6', R = 112, RT = [150, 862], FR = [452, 862], BB = [296, 872];
    const SEL = [258, 704], CAB = [416, 688], GUI = [440, 640], H = [262, 708];
    c.save();
    c.translate(0, dy);
    const roda = ([x, y]) => {
        c.lineWidth = 22;
        c.strokeStyle = INK;
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        c.stroke();
        c.lineWidth = 9;
        c.strokeStyle = '#4a4e58';
        c.beginPath();
        c.arc(x, y, R - 5, 0, 7);
        c.stroke();
        c.lineWidth = 4;
        c.strokeStyle = '#c9ced8';
        c.beginPath();
        c.arc(x, y, R - 14, 0, 7);
        c.stroke();
        for (let i = 0; i < 8; i++) {
            const g = ang + i * Math.PI / 4;
            line(c, [[x, y], [x + Math.cos(g) * (R - 14), y + Math.sin(g) * (R - 14)]], 3, '#9aa0aa');
        }
        dot(c, x, y, 14, INK);
        dot(c, x, y, 7, '#c9ced8');
    };
    roda(RT);
    roda(FR);
    // pedal de trás (perna de trás) antes do quadro
    const pedal = (k) => { const g = ang + k * Math.PI; return [BB[0] + Math.cos(g) * 52, BB[1] + Math.sin(g) * 52]; };
    const perna = (pe, corCal, corSap) => {
        const L1 = 146, L2 = 146, dx = pe[0] - H[0], dyy = pe[1] - H[1], d = Math.min(L1 + L2 - 2, Math.hypot(dx, dyy)), a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
        const ux = dx / d, uy = dyy / d, joelho = [H[0] + ux * a + uy * h, H[1] + uy * a - ux * h];
        line(c, [H, joelho, pe], 34, INK);
        line(c, [H, joelho, pe], 22, corCal);
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(pe[0] + 10, pe[1] - 4, 34, 16, 0, 0, 7);
        c.fill();
        c.fillStyle = corSap;
        c.beginPath();
        c.ellipse(pe[0] + 8, pe[1] - 6, 26, 9, 0, 0, 7);
        c.fill();
    };
    const p1 = pedal(1);
    line(c, [BB, p1], 10, INK);
    perna(p1, '#22305a', '#3a3d46');
    // quadro
    const tubo = (pts, w = 18) => { line(c, pts, w, INK); line(c, pts, w - 9, cor); };
    tubo([RT, BB]);
    tubo([RT, [SEL[0] + 2, SEL[1] + 14]]);
    tubo([BB, [SEL[0] + 4, SEL[1] + 10]]);
    tubo([[SEL[0] + 10, SEL[1] + 18], CAB]);
    tubo([CAB, BB], 20);
    tubo([CAB, [CAB[0] + 12, CAB[1] + 60], FR], 16);
    line(c, [CAB, GUI], 13, INK);
    line(c, [CAB, GUI], 6, '#8a8f99');
    curva(c, GUI, [GUI[0] + 30, GUI[1] - 6], [GUI[0] + 22, GUI[1] + 34], 14, INK);
    dot(c, GUI[0] + 22, GUI[1] + 34, 9, '#2a2a30');
    poly(c, '#2a2a30', [[SEL[0] - 44, SEL[1] - 6], [SEL[0] + 30, SEL[1] - 10], [SEL[0] + 22, SEL[1] + 8], [SEL[0] - 40, SEL[1] + 10]], 8);
    c.lineWidth = 12;
    c.strokeStyle = INK;
    c.beginPath();
    c.arc(BB[0], BB[1], 30, 0, 7);
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = '#c9ced8';
    c.beginPath();
    c.arc(BB[0], BB[1], 30, 0, 7);
    c.stroke();
    line(c, [[BB[0], BB[1] - 30], [RT[0], RT[1] - 12]], 5, '#3a3d46');
    line(c, [[BB[0], BB[1] + 30], [RT[0], RT[1] + 12]], 5, '#3a3d46');
    // ciclista: o personagem-base sentado, inclinado para o guidão, de capacete
    c.save();
    c.translate(H[0], H[1]);
    c.rotate(.2);
    c.translate(-H[0], -H[1]);
    const ES = .64, TX = H[0] - ES * 300, TY = H[1] - ES * 785; // quadril do personagem (300,785) em cima do selim
    c.save();
    c.translate(TX, TY);
    c.scale(ES, ES);
    drawChar(c, { ...CHARS.ciclista.o, ...o, color: CHARS.ciclista.o.color, sit: 34, turn: 1, semPernas: true, walk: undefined, face: o.face || 'contente',
        armL: [(GUI[0] + 4 - TX) / ES, (GUI[1] + 30 - TY) / ES], armR: [(GUI[0] + 18 - TX) / ES, (GUI[1] + 24 - TY) / ES] });
    c.restore();
    c.restore();
    // perna da frente por cima de tudo
    const p0 = pedal(0);
    line(c, [BB, p0], 10, INK);
    dot(c, BB[0], BB[1], 10, '#8a8f99');
    perna(p0, '#2f3f72', '#2a2a30');
    c.restore();
}
// ---------- CARROS ----------
// ---------- CARRO VISTO DE FRENTE (o.dirz=1, vem na direção da câmera) OU DE TRÁS (o.dirz=-1) ----------
function carroFrontal(c, o, cfg) {
    const t = VT(o), dy = Math.sin(t * 1.3) * 2.4, frente = (o.dirz ?? 0) > 0, cor = cfg.cor;
    const top = Math.min(...cfg.corpo.map((p) => p[1])), alto = top < 640, base = alto ? top : 794;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.ellipse(300, 972, 200, 20, 0, 0, 7);
    c.fill();
    // pneus com ranhuras que descem
    for (const x of [112, 428]) {
        poly(c, INK, [[x, 872], [x + 62, 872], [x + 62, 972], [x, 972]], 6);
        for (let k = 0; k < 5; k++) {
            const y = 874 + ((k * 22 + t * 7) % 96);
            line(c, [[x + 8, y], [x + 54, y]], 4, '#3a3d46');
        }
    }
    c.translate(0, dy);
    poly(c, cor, [[128, 906], [116, 832], [140, 794], [460, 794], [484, 832], [472, 906]], 13);
    if (alto) {
        poly(c, cor, [[128, 800], [128, top + 10], [150, top], [450, top], [472, top + 10], [472, 800]], 13);
    }
    else
        poly(c, cor, [[166, 796], [206, top], [394, top], [434, 796]], 13);
    const jt = alto ? top + 30 : top + 20, jw = alto ? 130 : 0;
    if (alto && !frente) {
        line(c, [[300, jt - 10], [300, 800]], 6, 'rgba(0,0,0,.4)');
        for (const x of [214, 386])
            poly(c, '#bfe3ff', [[x - 30, jt], [x + 30, jt], [x + 30, jt + 70], [x - 30, jt + 70]], 6);
    }
    else
        janela(c, alto ? [[170, jt], [430, jt], [430, 790], [170, 790]] : [[186, 790], [214, jt], [386, jt], [414, 790]]);
    if (frente) {
        poly(c, '#ffe9a0', [[132, 812], [200, 806], [204, 842], [136, 848]], 8);
        poly(c, '#ffe9a0', [[400, 806], [468, 812], [464, 848], [396, 842]], 8);
        poly(c, '#2a2d35', [[222, 822], [378, 822], [372, 864], [228, 864]], 8);
        for (const y of [834, 846, 858])
            line(c, [[232, y], [368, y]], 3, '#555a66');
    }
    else {
        poly(c, '#d6403a', [[132, 812], [214, 812], [214, 846], [136, 846]], 8);
        poly(c, '#d6403a', [[386, 812], [468, 812], [464, 846], [386, 846]], 8);
    }
    poly(c, '#8a8f99', [[112, 884], [488, 884], [490, 908], [110, 908]], 9);
    poly(c, '#fdfdfd', [[262, 868], [338, 868], [338, 896], [262, 896]], 5);
    line(c, [[230, 800], [300, 798]], 5, 'rgba(255,255,255,.5)');
    if (cor === '#f8f8fa') {
        poly(c, '#d6403a', [[270, 816], [330, 816], [330, 826], [270, 826]], 5);
        poly(c, '#d6403a', [[290, 796], [310, 796], [310, 846], [290, 846]], 5);
    }
    if (alto || cor === '#1f3f7a') {
        const on = Math.floor(t / 5) % 2, y0 = alto ? top - 20 : top - 18;
        poly(c, on ? '#ff3b3b' : '#3b6bff', [[230, y0], [296, y0], [296, y0 + 18], [230, y0 + 18]], 6);
        poly(c, on ? '#3b6bff' : '#ff3b3b', [[304, y0], [370, y0], [370, y0 + 18], [304, y0 + 18]], 6);
    }
    if (cor === '#f2c14e')
        poly(c, '#fdfdfd', [[262, top - 22], [338, top - 22], [338, top], [262, top]], 6);
    c.restore();
}
// moto ou bicicleta vista de frente/trás: roda fina, guidão e piloto
function duasRodasFrontal(c, o) {
    const t = VT(o), dy = Math.sin(t * 1.1) * 2, cor = o.cor || '#2f6fd6', bici = !!o.bici, fr = (o.dirz ?? 0) > 0;
    c.save();
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.ellipse(300, 972, 100, 12, 0, 0, 7);
    c.fill();
    c.translate(0, dy);
    if (bici) {
        const pd = Math.sin(t * .5) * 34, fx = fr ? 1 : 1;
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(300, 890, 20, 84, 0, 0, 7);
        c.fill();
        c.fillStyle = '#3a3d46';
        c.beginPath();
        c.ellipse(300, 890, 13, 76, 0, 0, 7);
        c.fill();
        for (let k = 0; k < 5; k++) {
            const y = 826 + ((k * 28 + t * 7) % 128);
            line(c, [[290, y], [310, y]], 3, '#8a8f99');
        }
        dot(c, 300, 890, 9, '#c9ccd4');
        line(c, [[300, 890], [300, 705]], 14, INK);
        line(c, [[300, 890], [300, 705]], 7, '#8a8f99');
        poly(c, cor, [[284, 705], [316, 705], [322, 800], [278, 800]], 7);
        line(c, [[300, 800], [300, 872]], 16, INK);
        line(c, [[300, 800], [300, 872]], 9, cor);
        poly(c, '#2a2a30', [[270, 690], [330, 690], [324, 716], [276, 716]], 6);
        line(c, [[290, 872], [290 - pd, 900]], 6, INK);
        line(c, [[310, 872], [310 + pd, 850]], 6, INK);
        poly(c, '#2a2a30', [[270 - pd, 896], [300 - pd, 896], [300 - pd, 910], [270 - pd, 910]], 4);
        poly(c, '#2a2a30', [[300 + pd, 846], [330 + pd, 846], [330 + pd, 860], [300 + pd, 860]], 4);
    }
    else
        poly(c, INK, [[284, 872], [316, 872], [316, 972], [284, 972]], 6);
    for (let k = 0; k < 4; k++) {
        const y = 876 + ((k * 24 + t * 6) % 88);
        line(c, [[288, y], [312, y]], 3, '#3a3d46');
    }
    line(c, [[300, 880], [300, 700]], 12, INK);
    line(c, [[300, 880], [300, 700]], 6, '#8a8f99');
    if (!bici) {
        blob(c, cor, () => { c.moveTo(250, 780); c.quadraticCurveTo(300, 690, 350, 780); c.lineTo(334, 860); c.lineTo(266, 860); c.closePath(); }, 11);
        poly(c, fr ? '#ffe9a0' : '#d6403a', [[282, 790], [318, 790], [318, 820], [282, 820]], 6);
    }
    if (bici) {
        c.save();
        c.translate(60, 154);
        c.scale(.8, .8);
        drawChar(c, { ...CHARS.ciclista.o, ...o, sit: 34, turn: 0, back: !fr, walk: undefined, armL: [120, 642], armR: [480, 642] });
        c.restore();
        line(c, [[150, 668], [450, 668]], 12, INK);
        line(c, [[150, 668], [450, 668]], 6, '#8a8f99');
        dot(c, 150, 668, 13, '#2a2a30');
        dot(c, 450, 668, 13, '#2a2a30');
        c.restore();
        return;
    }
    poly(c, '#3a3d46', [[250, 600], [350, 600], [340, 740], [260, 740]], 10);
    if (bici) {
        const pd2 = Math.sin(t * .5) * 34;
        for (const s of [-1, 1]) {
            const px = 300 + s * (30 + (s > 0 ? pd2 : -pd2) * .4), py = s > 0 ? 850 - pd2 * .0 : 900;
            line(c, [[300 + s * 36, 744], [px, py - (s > 0 ? 0 : 0)]], 22, INK);
            line(c, [[300 + s * 36, 744], [px, py]], 12, '#2f3a6a');
        }
    }
    else
        for (const s of [-1, 1]) {
            line(c, [[300 + s * 48, 760], [300 + s * 66, 830]], 22, INK);
            line(c, [[300 + s * 48, 760], [300 + s * 66, 830]], 12, '#2f3a6a');
        }
    line(c, [[216, 668], [384, 668]], 10, INK);
    dot(c, 216, 668, 10, '#555a66');
    dot(c, 384, 668, 10, '#555a66');
    for (const s of [-1, 1]) {
        line(c, [[300 + s * 52, 612], [300 + s * 84, 668]], 18, INK);
        line(c, [[300 + s * 52, 612], [300 + s * 84, 668]], 9, '#3a3d46');
    }
    dot(c, 300, 552, 46, '#fdf4ea');
    if (!fr)
        dot(c, 300, 552, 46, '#2a2d35');
    blob(c, '#d6403a', () => c.arc(300, 540, 49, Math.PI, 0), 10);
    if (fr) {
        dot(c, 284, 556, 5, INK);
        dot(c, 316, 556, 5, INK);
        curva(c, [284, 574], [300, 584], [316, 574], 4, INK);
    }
    c.restore();
}
function carroBase(c, o, cfg) {
    if (o.dirz)
        return carroFrontal(c, o, cfg);
    const t = VT(o), dy = Math.sin(t * 1.3) * 2.4;
    c.save();
    rastro(c, t, 20, 880, 3, 150);
    c.translate(0, dy);
    poly(c, cfg.cor, cfg.corpo, 13);
    for (const j of cfg.janelas)
        janela(c, j);
    if (cfg.extra)
        cfg.extra(c, t);
    line(c, cfg.porta, 6, 'rgba(0,0,0,.35)');
    if (o.portaK > 0) {
        const k = o.portaK, P = cfg.porta;
        poly(c, 'rgba(20,16,26,.92)', [...P, [P[P.length - 1][0] - 8, P[P.length - 1][1]], [P[0][0] - 8, P[0][1]]], 6);
        poly(c, cfg.cor, [...P.map((p) => [p[0] - 70 * k, p[1] + 16 * k * (p[1] > 800 ? 1 : .4)]), P[P.length - 1], P[0]], 11);
    } // porta aberta (corpo.ts)
    poly(c, '#ffe9a0', cfg.farol, 8);
    poly(c, '#d6403a', cfg.lanterna, 8);
    poly(c, '#8a8f99', cfg.parachoque, 9);
    for (const x of cfg.rodas)
        roda(c, x, cfg.yr, cfg.r, t, cfg.aro || '#d8dce4');
    if (cfg.motorista && !o.semMotorista) {
        c.save();
        if (o.motoA != null)
            c.globalAlpha = o.motoA;
        dot(c, cfg.motorista[0], cfg.motorista[1], 26, '#fdf4ea');
        dot(c, cfg.motorista[0] + 10, cfg.motorista[1] - 2, 4, INK);
        c.restore();
    }
    c.restore();
}
function carroHatch(c, o) {
    carroBase(c, o, { cor: o.cor || '#3a7bd5', yr: 912, r: 60, rodas: [150, 450],
        corpo: [[40, 880], [38, 780], [126, 748], [200, 650], [400, 646], [470, 750], [560, 782], [562, 880], [500, 880], [500, 872], [400, 872], [400, 880], [200, 880], [200, 872], [100, 872], [100, 880]],
        janelas: [[[214, 662], [290, 660], [290, 744], [150, 744]], [[306, 660], [392, 660], [446, 744], [306, 744]]], porta: [[298, 664], [298, 800]],
        farol: [[522, 780], [560, 786], [556, 812], [520, 808]], lanterna: [[40, 790], [60, 786], [58, 820], [40, 822]], parachoque: [[30, 850], [570, 850], [570, 876], [30, 876]], motorista: [334, 700] });
}
function carroSedan(c, o) {
    carroBase(c, o, { cor: o.cor || '#4aa86a', yr: 912, r: 62, rodas: [150, 460], aro: '#e8e8ee',
        corpo: [[28, 880], [28, 790], [120, 762], [196, 668], [372, 664], [430, 756], [572, 786], [574, 880], [510, 880], [510, 872], [410, 872], [410, 880], [200, 880], [200, 872], [100, 872], [100, 880]],
        janelas: [[[208, 680], [286, 678], [286, 756], [138, 756]], [[300, 678], [366, 678], [412, 756], [300, 756]]], porta: [[292, 680], [292, 812]],
        farol: [[536, 790], [572, 796], [568, 822], [534, 818]], lanterna: [[28, 796], [50, 792], [48, 826], [28, 828]], parachoque: [[20, 852], [580, 852], [580, 878], [20, 878]], motorista: [330, 716] });
}
function carroEsportivo(c, o) {
    carroBase(c, o, { cor: o.cor || '#d6402e', yr: 918, r: 56, rodas: [140, 468], aro: '#f2c14e',
        corpo: [[28, 884], [34, 812], [180, 770], [290, 690], [390, 690], [480, 766], [578, 806], [580, 884], [520, 884], [520, 876], [412, 876], [412, 884], [196, 884], [196, 876], [90, 876], [90, 884]],
        janelas: [[[300, 704], [380, 704], [440, 766], [290, 766]]], porta: [[286, 710], [286, 820]],
        extra: (c) => { line(c, [[60, 840], [540, 826]], 14, 'rgba(255,255,255,.85)'); poly(c, '#2a2a30', [[28, 782], [128, 766], [132, 780], [34, 800]], 8); },
        farol: [[540, 800], [578, 806], [574, 826], [538, 822]], lanterna: [[28, 812], [48, 808], [46, 836], [28, 836]], parachoque: [[22, 860], [584, 860], [584, 882], [22, 882]], motorista: [340, 730] });
}
function ambulancia(c, o) {
    const t = VT(o);
    carroBase(c, o, { cor: '#f8f8fa', yr: 912, r: 62, rodas: [150, 450],
        corpo: [[28, 880], [28, 600], [340, 600], [420, 628], [530, 740], [574, 770], [574, 880], [510, 880], [510, 872], [410, 872], [410, 880], [200, 880], [200, 872], [100, 872], [100, 880]],
        janelas: [[[352, 620], [412, 640], [482, 740], [352, 740]]], porta: [[340, 610], [340, 800]],
        extra: (c, tt) => {
            poly(c, '#d6403a', [[28, 800], [574, 800], [574, 830], [28, 830]], 7);
            const cx = 170, cy = 700;
            poly(c, '#d6403a', [[cx - 18, cy - 62], [cx + 18, cy - 62], [cx + 18, cy - 18], [cx + 62, cy - 18], [cx + 62, cy + 18], [cx + 18, cy + 18], [cx + 18, cy + 62], [cx - 18, cy + 62], [cx - 18, cy + 18], [cx - 62, cy + 18], [cx - 62, cy - 18], [cx - 18, cy - 18]], 8);
            const on = Math.floor(tt / 5) % 2;
            poly(c, on ? '#ff3b3b' : '#3b6bff', [[300, 580], [330, 580], [330, 600], [300, 600]], 7);
            poly(c, on ? '#3b6bff' : '#ff3b3b', [[250, 580], [280, 580], [280, 600], [250, 600]], 7);
            if (on) {
                c.save();
                c.globalAlpha = .35;
                dot(c, 315, 588, 46, '#ff3b3b');
                c.restore();
            }
        },
        farol: [[540, 780], [574, 784], [570, 812], [538, 808]], lanterna: [[28, 700], [48, 696], [46, 740], [28, 742]], parachoque: [[20, 852], [580, 852], [580, 878], [20, 878]], motorista: [440, 690] });
}
function viatura(c, o) {
    carroBase(c, o, { cor: '#1f3f7a', yr: 912, r: 62, rodas: [150, 460], aro: '#e8e8ee',
        corpo: [[28, 880], [28, 790], [120, 762], [196, 668], [372, 664], [430, 756], [572, 786], [574, 880], [510, 880], [510, 872], [410, 872], [410, 880], [200, 880], [200, 872], [100, 872], [100, 880]],
        janelas: [[[208, 680], [286, 678], [286, 756], [138, 756]], [[300, 678], [366, 678], [412, 756], [300, 756]]], porta: [[292, 680], [292, 812]],
        extra: (c, tt) => { poly(c, '#f4f4f8', [[60, 800], [560, 806], [560, 850], [60, 850]], 7); const on = Math.floor(tt / 4) % 2; poly(c, on ? '#ff3b3b' : '#3b6bff', [[250, 640], [300, 640], [300, 664], [250, 664]], 7); poly(c, on ? '#3b6bff' : '#ff3b3b', [[300, 640], [350, 640], [350, 664], [300, 664]], 7); },
        farol: [[536, 790], [572, 796], [568, 822], [534, 818]], lanterna: [[28, 796], [50, 792], [48, 826], [28, 828]], parachoque: [[20, 852], [580, 852], [580, 878], [20, 878]], motorista: [330, 716] });
}
function taxi(c, o) {
    carroBase(c, o, { cor: '#f2c14e', yr: 912, r: 60, rodas: [150, 450],
        corpo: [[40, 880], [38, 780], [126, 748], [200, 650], [400, 646], [470, 750], [560, 782], [562, 880], [500, 880], [500, 872], [400, 872], [400, 880], [200, 880], [200, 872], [100, 872], [100, 880]],
        janelas: [[[214, 662], [290, 660], [290, 744], [150, 744]], [[306, 660], [392, 660], [446, 744], [306, 744]]], porta: [[298, 664], [298, 800]],
        extra: (c) => { for (let i = 0; i < 6; i++)
            poly(c, i % 2 ? '#2a2a30' : '#fff', [[60 + i * 30, 800], [90 + i * 30, 800], [90 + i * 30, 824], [60 + i * 30, 824]], 3); poly(c, '#fff', [[260, 626], [340, 626], [340, 650], [260, 650]], 7); },
        farol: [[522, 780], [560, 786], [556, 812], [520, 808]], lanterna: [[40, 790], [60, 786], [58, 820], [40, 822]], parachoque: [[30, 850], [570, 850], [570, 876], [30, 876]], motorista: [334, 700] });
}
// ---------- ÔNIBUS: 4 ângulos (lado direito, lado esquerdo pelo espelho em vistas.js, frente, trás) e visto de cima ----------
// Escala real: ~9 m de comprido, 2,6 m de largura e 3 m de altura (espaço 600x1000, chão em y=975).
function onibus(c, o) {
    const t = VT(o), dy = Math.sin(t * 1.1) * 1.2, cor = o.cor || '#f2b632', esc = '#c98f1c', faixa = '#d6403a';
    const v = o.vista && o.vista !== 'esq' ? o.vista : (o.dirz ?? 0) > 0 ? 'frente' : (o.dirz ?? 0) < 0 ? 'tras' : 'dir';
    const sombra = (x, rx) => { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, 972, rx, 10, 0, 0, 7); c.fill(); };
    const pneu = (x) => { poly(c, INK, [[x, 930], [x + 26, 930], [x + 26, 974], [x, 974]], 4); line(c, [[x + 4, 940], [x + 22, 940]], 2, '#555a66'); line(c, [[x + 4, 954], [x + 22, 954]], 2, '#555a66'); };
    if (v === 'frente' || v === 'tras') {
        const fr = v === 'frente', L = 220, R = 380;
        c.save();
        sombra(300, 100);
        c.translate(0, dy);
        pneu(222);
        pneu(352);
        if (fr)
            for (const sd of [-1, 1]) {
                const x = sd < 0 ? L : R;
                line(c, [[x, 800], [x + sd * 22, 790], [x + sd * 24, 812]], 5, INK);
                poly(c, '#2a2a30', [[x + sd * 18, 800], [x + sd * 32, 800], [x + sd * 32, 840], [x + sd * 18, 840]], 4);
            }
        blob(c, cor, () => { c.moveTo(L, 950); c.lineTo(L, 786); c.quadraticCurveTo(L, 764, 244, 764); c.lineTo(356, 764); c.quadraticCurveTo(R, 764, R, 786); c.lineTo(R, 950); c.closePath(); }, 9);
        poly(c, esc, [[L + 4, 940], [R - 4, 940], [R - 4, 950], [L + 4, 950]], 0);
        if (fr) {
            poly(c, '#2a2a30', [[236, 772], [364, 772], [364, 792], [236, 792]], 4);
            for (let k = 0; k < 7; k++)
                dot(c, 252 + k * 16, 782, 3, k === 3 ? '#ffd36a' : '#ff9a2a');
            janela(c, [[230, 800], [298, 800], [298, 872], [230, 872]]);
            janela(c, [[302, 800], [370, 800], [370, 872], [302, 872]]);
            line(c, [[300, 798], [300, 874]], 6, INK);
            line(c, [[262, 870], [292, 836]], 3, INK);
            line(c, [[336, 870], [366, 836]], 3, INK);
            poly(c, faixa, [[L, 882], [R, 882], [R, 894], [L, 894]], 4);
            for (const x of [238, 362]) {
                dot(c, x, 912, 11, '#fff7c8');
                dot(c, x, 912, 5, '#fff');
                dot(c, x + (x < 300 ? 22 : -22), 912, 6, '#ffb03a');
            }
            poly(c, '#3a3d46', [[272, 902], [328, 902], [328, 922], [272, 922]], 4);
            for (let k = 0; k < 3; k++)
                line(c, [[276, 907 + k * 6], [324, 907 + k * 6]], 2, '#8a8f99');
            poly(c, '#8a8f99', [[214, 930], [386, 930], [386, 944], [214, 944]], 5);
            poly(c, '#fdfdfd', [[282, 932], [318, 932], [318, 943], [282, 943]], 3);
        }
        else {
            janela(c, [[238, 796], [362, 796], [362, 852], [238, 852]]);
            line(c, [[300, 796], [300, 852]], 4, INK);
            for (let k = 0; k < 5; k++)
                line(c, [[256, 866 + k * 6], [344, 866 + k * 6]], 3, esc);
            poly(c, faixa, [[L, 898], [R, 898], [R, 906], [L, 906]], 0);
            for (const x of [228, 356]) {
                poly(c, '#d6403a', [[x, 862], [x + 16, 862], [x + 16, 902], [x, 902]], 4);
                dot(c, x + 8, 912, 5, '#ffb03a');
            }
            poly(c, '#8a8f99', [[214, 930], [386, 930], [386, 944], [214, 944]], 5);
            poly(c, '#fdfdfd', [[282, 912], [318, 912], [318, 924], [282, 924]], 3);
            if (Math.floor(t / 8) % 3 === 0) {
                c.globalAlpha = .35;
                dot(c, 250, 958, 9, '#9a9aa0');
                dot(c, 236, 962, 6, '#9a9aa0');
                c.globalAlpha = 1;
            }
        }
        c.restore();
        return;
    }
    if (v === 'cima' || v === 'baixo') {
        c.save();
        sombra(300, 290);
        c.translate(0, dy);
        blob(c, v === 'baixo' ? '#2d3038' : cor, () => c.roundRect(20, 812, 566, 150, 26), 9);
        if (v === 'cima') {
            poly(c, '#d8dce4', [[220, 840], [320, 840], [320, 934], [220, 934]], 6);
            for (let k = 0; k < 4; k++)
                line(c, [[232, 852 + k * 22], [308, 852 + k * 22]], 3, '#8a8f99');
            for (const x of [90, 420])
                poly(c, '#7fb8e8', [[x, 856], [x + 60, 856], [x + 60, 918], [x, 918]], 5);
            poly(c, '#bfe3ff', [[556, 826], [584, 840], [584, 934], [556, 948]], 6);
            poly(c, faixa, [[20, 812], [586, 812], [586, 822], [20, 822]], 0);
        }
        else
            for (const x of [104, 446]) {
                poly(c, INK, [[x, 806], [x + 46, 806], [x + 46, 822], [x, 822]], 3);
                poly(c, INK, [[x, 952], [x + 46, 952], [x + 46, 968], [x, 968]], 3);
            }
        c.restore();
        return;
    }
    // de lado (frente para a direita)
    c.save();
    rastro(c, t, 0, 900, 2, 80);
    sombra(300, 290);
    c.translate(0, dy);
    blob(c, cor, () => { c.moveTo(20, 950); c.lineTo(20, 806); c.quadraticCurveTo(20, 780, 46, 780); c.lineTo(552, 780); c.quadraticCurveTo(582, 780, 584, 810); c.lineTo(586, 950); c.closePath(); }, 9);
    poly(c, esc, [[24, 938], [582, 938], [582, 950], [24, 950]], 0);
    poly(c, '#fdfdfd', [[24, 784], [580, 784], [580, 792], [24, 792]], 0);
    for (let i = 0; i < 7; i++) {
        const x = 104 + i * 54;
        janela(c, [[x, 802], [x + 46, 802], [x + 46, 852], [x, 852]]);
        if (i % 2) {
            dot(c, x + 23, 828, 8, '#e8a87c');
            dot(c, x + 23, 818, 8, '#4a3a2a');
        }
    }
    janela(c, [[30, 802], [62, 802], [62, 852], [30, 852]]);
    for (const x of [68, 486]) {
        poly(c, '#7fb8e8', [[x, 800], [x + 30, 800], [x + 30, 942], [x, 942]], 5);
        line(c, [[x + 15, 804], [x + 15, 938]], 3, INK);
    }
    janela(c, [[522, 800], [574, 800], [580, 866], [522, 866]]);
    dot(c, 548, 830, 11, '#fdf4ea');
    dot(c, 548, 820, 10, '#4a3a2a');
    dot(c, 553, 830, 2.5, INK);
    poly(c, faixa, [[20, 870], [586, 870], [586, 884], [20, 884]], 4);
    poly(c, '#2a2a30', [[150, 770], [250, 770], [250, 780], [150, 780]], 3);
    poly(c, '#2a2a30', [[300, 892], [420, 892], [420, 920], [300, 920]], 4);
    for (let k = 0; k < 4; k++)
        dot(c, 314 + k * 30, 906, 4, '#ff9a2a');
    poly(c, '#fff7c8', [[572, 900], [586, 900], [586, 922], [572, 922]], 4);
    poly(c, '#d6403a', [[20, 900], [30, 900], [30, 922], [20, 922]], 4);
    for (const x of [128, 450]) {
        c.fillStyle = INK;
        c.beginPath();
        c.arc(x, 950, 36, Math.PI, 0);
        c.fill();
        roda(c, x, 948, 28, t, '#d8dce4');
    }
    c.restore();
}
// ---------- AVIÕES ----------
function trem(c, t, x, y, r = 34) { if (window.__VOO)
    return; line(c, [[x, y - 70], [x, y - r]], 12, INK); roda(c, x, y - r + 2, r, t, '#cfd3da'); }
// jato de linha / jatinho: proporção real (fuselagem ~7x mais longa que grossa), cone de cauda subindo, deriva alta, estabilizador, asa enflechada,
// turbinas (sob a asa no avião de linha, na traseira no jatinho), janelinhas em fileira e trem de pouso (que some em voo)
function aviaoJato(c, o, cfg) {
    const t = VT(o), bot = 905;
    c.save();
    c.translate(0, Math.sin(t * .35) * 3);
    if (cfg.traseiro) {
        trem(c, t, 330, 975, 20);
        trem(c, t, 505, 975, 17);
    }
    else {
        trem(c, t, 285, 975, 19);
        trem(c, t, 322, 975, 19);
        trem(c, t, 505, 975, 17);
    }
    // estabilizador horizontal (o de trás, mais escuro) e deriva
    poly(c, '#b9c2d2', [[84, 846], [8, 818], [44, 852], [130, 866]], 9);
    poly(c, cfg.acc, cfg.traseiro ? [[44, 842], [22, 690], [96, 690], [170, 824]] : [[44, 842], [22, 700], [94, 700], [190, 822]], 11);
    if (cfg.traseiro)
        poly(c, cfg.cor, [[22, 690], [96, 690], [112, 700], [20, 700]], 8); // estabilizador em T
    // turbinas traseiras do jatinho
    if (cfg.traseiro) {
        blob(c, '#8a93a6', () => c.ellipse(150, 842, 62, 22, -.06, 0, 7), 11);
        blob(c, '#3a3d46', () => c.ellipse(205, 842, 9, 17, 0, 0, 7), 6);
        line(c, [[150, 862], [150, 880]], 12, INK);
    }
    // asa enflechada (vista de baixo-de-lado) e turbina sob a asa
    poly(c, '#cfd8ea', [[392, 880], [232, 952], [286, 960], [440, 894]], 11);
    if (!cfg.traseiro) {
        line(c, [[372, 905], [372, 922]], 10, INK);
        blob(c, '#8a93a6', () => c.ellipse(350, 940, 54, 24, 0, 0, 7), 11);
        blob(c, '#3a3d46', () => c.ellipse(399, 940, 9, 19, 0, 0, 7), 6);
        line(c, [[320, 940], [388, 940]], 4, 'rgba(255,255,255,.45)');
    }
    // fuselagem
    blob(c, cfg.cor, () => { c.moveTo(22, 840); c.lineTo(170, 818); c.bezierCurveTo(260, 812, 420, 812, 478, 816); c.bezierCurveTo(548, 820, 588, 846, 588, 866); c.bezierCurveTo(588, 890, 556, bot, 480, bot); c.lineTo(250, bot); c.bezierCurveTo(150, 898, 70, 872, 22, 846); c.closePath(); }, 12);
    poly(c, cfg.acc, [[70, 874], [560, 880], [556, 890], [74, 884]], 4); // faixa da empresa
    const nJ = cfg.traseiro ? 5 : 11;
    for (let i = 0; i < nJ; i++)
        blob(c, '#8fc8ff', () => c.arc((cfg.traseiro ? 250 : 168) + i * (cfg.traseiro ? 40 : 26), 846, cfg.traseiro ? 8 : 6.5, 0, 7), 4);
    poly(c, '#28446e', [[502, 826], [558, 838], [566, 856], [500, 852]], 7); // vidro da cabine
    line(c, [[444, 825], [444, 893]], 3, 'rgba(0,0,0,.35)'); // porta
    c.restore();
}
function aviaoComercial(c, o) { aviaoJato(c, o, { cor: '#f4f6fa', acc: '#2f6fb0' }); }
function aviaoHelice(c, o) {
    const t = VT(o);
    c.save();
    c.translate(0, Math.sin(t * .6) * 3);
    trem(c, t, 330, 975, 40);
    trem(c, t, 190, 975, 40);
    poly(c, '#f2c14e', [[70, 760], [40, 620], [130, 620], [200, 750]], 11);
    blob(c, '#f2c14e', () => { c.moveTo(60, 790); c.quadraticCurveTo(70, 720, 170, 714); c.lineTo(440, 704); c.quadraticCurveTo(540, 720, 548, 800); c.quadraticCurveTo(540, 860, 430, 862); c.lineTo(150, 850); c.quadraticCurveTo(66, 840, 60, 790); c.closePath(); }, 13);
    poly(c, '#d6403a', [[90, 800], [540, 800], [536, 826], [90, 830]], 6);
    poly(c, '#bfe3ff', [[250, 716], [400, 710], [430, 770], [250, 776]], 9);
    poly(c, '#d6403a', [[170, 640], [450, 626], [470, 660], [180, 676]], 11);
    line(c, [[240, 676], [250, 716]], 10, INK);
    line(c, [[400, 662], [400, 712]], 10, INK);
    const a = t * 1.3; // hélice com efeito de giro
    c.save();
    c.globalAlpha = .28;
    blob(c, '#d8dce4', () => c.ellipse(560, 790, 16, 100, 0, 0, 7), 0);
    c.restore();
    const s = Math.sin(a) * 96;
    line(c, [[560, 790 - s], [560, 790 + s]], 14, INK);
    line(c, [[560, 790 - s], [560, 790 + s]], 7, '#2a2a30');
    dot(c, 560, 790, 14, '#d6403a');
    c.restore();
}
function aviaoJatinho(c, o) { aviaoJato(c, o, { cor: '#ffffff', acc: '#2f8a8a', traseiro: true }); }
// ---------- HELICÓPTEROS ----------
function heliBase(c, o, cfg) {
    const t = VT(o);
    c.save();
    c.translate(0, Math.sin(t * .8) * 4);
    line(c, [[170, 960], [470, 960]], 13, INK);
    line(c, [[190, 960], [190, 900]], 9, INK);
    line(c, [[450, 960], [450, 900]], 9, INK);
    line(c, [[170, 960], [470, 960]], 6, '#8a8f99');
    poly(c, cfg.cor, [[190, 800], [60, 760], [30, 720], [70, 700], [200, 740]], 11);
    const ta = t * 1.5;
    line(c, [[50, 718], [50 + Math.cos(ta) * 12, 718 - Math.sin(ta) * 66]], 10, INK);
    line(c, [[50, 718], [50 - Math.cos(ta) * 12, 718 + Math.sin(ta) * 66]], 10, INK);
    blob(c, cfg.cor, () => c.ellipse(320, 830, 180, 98, 0, 0, 7), 13);
    if (cfg.faixa)
        poly(c, cfg.faixa, [[150, 850], [490, 850], [500, 880], [160, 886]], 6);
    blob(c, '#bfe3ff', () => { c.moveTo(380, 780); c.quadraticCurveTo(470, 770, 498, 840); c.lineTo(380, 850); c.closePath(); }, 10);
    line(c, [[300, 740], [300, 652]], 13, INK);
    line(c, [[300, 740], [300, 652]], 6, '#8a8f99');
    c.save();
    c.globalAlpha = .3;
    blob(c, '#d8dce4', () => c.ellipse(300, 648, 270, 20, 0, 0, 7), 0);
    c.restore();
    const a = t * 1.2, sx = Math.cos(a) * 250;
    line(c, [[300 - sx, 648 + Math.sin(a) * 10], [300 + sx, 648 - Math.sin(a) * 10]], 16, INK);
    line(c, [[300 - sx, 648 + Math.sin(a) * 10], [300 + sx, 648 - Math.sin(a) * 10]], 8, '#3a3d46');
    dot(c, 300, 648, 13, '#d6403a');
    if (cfg.extra)
        cfg.extra(c, t);
    c.restore();
}
function heliResgate(c, o) { heliBase(c, o, { cor: '#e8483a', faixa: '#ffffff', extra: (c, t) => { const cx = 250, cy = 830; poly(c, '#ffffff', [[cx - 10, cy - 34], [cx + 10, cy - 34], [cx + 10, cy - 10], [cx + 34, cy - 10], [cx + 34, cy + 10], [cx + 10, cy + 10], [cx + 10, cy + 34], [cx - 10, cy + 34], [cx - 10, cy + 10], [cx - 34, cy + 10], [cx - 34, cy - 10], [cx - 10, cy - 10]], 6); } }); }
function heliPolicia(c, o) { heliBase(c, o, { cor: '#25407a', faixa: '#f4f4f8', extra: (c, t) => { const on = Math.floor(t / 4) % 2; poly(c, on ? '#ff3b3b' : '#3b6bff', [[286, 728], [314, 728], [314, 744], [286, 744]], 6); if (on) {
        c.save();
        c.globalAlpha = .3;
        dot(c, 300, 736, 36, '#ff3b3b');
        c.restore();
    } } }); }
function heliPequeno(c, o) { heliBase(c, o, { cor: '#f2c14e', faixa: '#d6403a', extra: (c) => { blob(c, 'rgba(191,227,255,.85)', () => c.ellipse(430, 826, 64, 76, 0, 0, 7), 10); } }); }
// ---------- ARMAS, ESPADAS E MUNIÇÃO (na mão do personagem) ----------
const pistola1 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(-.7);
    poly(c, '#6b4a32', [[-8, 0], [18, 0], [22, 46], [-6, 46]], 9);
    poly(c, '#4a4e5a', [[-20, -22], [90, -22], [90, 4], [-20, 4]], 10);
    line(c, [[0, -14], [76, -14]], 5, 'rgba(255,255,255,.4)');
    curva(c, [-2, 4], [-6, 22], [12, 24], 6, INK);
    dot(c, 96, -9, 5, INK);
    c.restore();
};
const pistola2 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(-.6);
    poly(c, '#2a2a30', [[-8, 0], [16, 0], [20, 40], [-4, 40]], 9);
    poly(c, '#9aa0ae', [[-14, -18], [70, -18], [74, 2], [-14, 2]], 10);
    poly(c, '#2a2a30', [[-14, -18], [14, -18], [14, 2], [-14, 2]], 8);
    line(c, [[22, -10], [62, -10]], 4, 'rgba(255,255,255,.5)');
    c.restore();
};
const revolver1 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(-.7);
    poly(c, '#8a5a2c', [[-10, 0], [16, 4], [26, 44], [-2, 40]], 9);
    poly(c, '#7a7e8a', [[-16, -24], [100, -22], [100, -4], [-16, 0]], 10);
    blob(c, '#9aa0ae', () => c.arc(18, -12, 22, 0, 7), 9);
    for (const a of [0, 1.05, 2.1, 3.15, 4.2, 5.25])
        dot(c, 18 + Math.cos(a) * 12, -12 + Math.sin(a) * 12, 4, INK);
    curva(c, [0, 4], [-6, 22], [14, 22], 6, INK);
    c.restore();
};
const revolver2 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(-.75);
    poly(c, '#2a2a30', [[-10, 0], [16, 4], [26, 44], [-2, 40]], 9);
    poly(c, '#4a4e5a', [[-16, -22], [130, -20], [130, -6], [-16, 0]], 10);
    poly(c, '#4a4e5a', [[-16, -26], [60, -26], [60, -20], [-16, -20]], 7);
    blob(c, '#6a6e7a', () => c.ellipse(16, -10, 24, 20, 0, 0, 7), 9);
    for (const a of [0, 1.26, 2.52, 3.78, 5.04])
        dot(c, 16 + Math.cos(a) * 11, -10 + Math.sin(a) * 9, 3.5, INK);
    curva(c, [0, 4], [-6, 22], [14, 22], 6, INK);
    c.restore();
};
const espada1 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(.3);
    poly(c, '#dfe4ec', [[-9, -30], [-9, -190], [0, -214], [9, -190], [9, -30]], 10);
    line(c, [[0, -40], [0, -190]], 4, 'rgba(120,130,150,.6)');
    poly(c, '#e0b23c', [[-42, -30], [42, -30], [42, -16], [-42, -16]], 9);
    line(c, [[0, -16], [0, 30]], 14, INK);
    line(c, [[0, -16], [0, 30]], 8, '#6b3f22');
    dot(c, 0, 36, 12, '#e0b23c');
    c.restore();
};
const espada2 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(.35);
    blob(c, '#dfe4ec', () => { c.moveTo(-8, -26); c.quadraticCurveTo(-40, -110, 0, -190); c.quadraticCurveTo(44, -120, 14, -26); c.closePath(); }, 10);
    curva(c, [-4, -36], [-18, -110], [2, -176], 4, 'rgba(120,130,150,.6)');
    poly(c, '#c98a2c', [[-28, -28], [32, -28], [32, -14], [-28, -14]], 9);
    line(c, [[2, -14], [2, 30]], 14, INK);
    line(c, [[2, -14], [2, 30]], 8, '#3a2a20');
    c.restore();
};
const espada3 = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(.28);
    poly(c, '#dfe4ec', [[-4, -26], [-4, -220], [0, -236], [4, -220], [4, -26]], 8);
    blob(c, '#e0b23c', () => { c.moveTo(-32, -22); c.quadraticCurveTo(0, -50, 32, -22); c.quadraticCurveTo(0, 6, -32, -22); c.closePath(); }, 9);
    line(c, [[0, -4], [0, 32]], 12, INK);
    line(c, [[0, -4], [0, 32]], 6, '#7a2530');
    dot(c, 0, 38, 10, '#e0b23c');
    c.restore();
};
const caixaMunicao = (c, x, y) => {
    c.save();
    c.translate(x, y);
    poly(c, '#3a5a2a', [[-46, -10], [46, -10], [46, 50], [-46, 50]], 10);
    poly(c, '#e0b23c', [[-34, -8], [34, -8], [34, 8], [-34, 8]], 6);
    for (let i = 0; i < 5; i++) {
        const bx = -32 + i * 16;
        poly(c, '#f2c14e', [[bx, -10], [bx + 11, -10], [bx + 11, -34], [bx + 5, -42], [bx, -34]], 5);
    }
    c.restore();
};
const cartuchos = (c, x, y) => { c.save(); c.translate(x, y); for (let i = 0; i < 3; i++) {
    const bx = -34 + i * 26;
    poly(c, '#e0b23c', [[bx, 40], [bx + 20, 40], [bx + 20, -14], [bx, -14]], 8);
    poly(c, '#c98a2c', [[bx, -14], [bx + 20, -14], [bx + 16, -40], [bx + 10, -48], [bx + 4, -40]], 8);
    line(c, [[bx + 4, 34], [bx + 16, 34]], 4, INK);
} c.restore(); };
const notas = (c, x, y) => {
    c.save();
    c.translate(x, y);
    c.rotate(-.2);
    for (let i = 0; i < 3; i++)
        poly(c, i % 2 ? '#7fcf7a' : '#5fb35a', [[-44 + i * 5, -26 - i * 7], [44 + i * 5, -26 - i * 7], [44 + i * 5, 24 - i * 7], [-44 + i * 5, 24 - i * 7]], 8);
    dot(c, 5, -2, 14, 'rgba(255,255,255,.55)');
    poly(c, '#e8dfa0', [[-8, -22], [20, -22], [20, 18], [-8, 18]], 4);
    c.restore();
};
const sacoMoedas = (c, x, y) => {
    c.save();
    c.translate(x, y);
    blob(c, '#8a6a3a', () => { c.moveTo(-20, -30); c.quadraticCurveTo(-60, 30, -34, 60); c.lineTo(34, 60); c.quadraticCurveTo(60, 30, 20, -30); c.closePath(); }, 10);
    line(c, [[-22, -30], [22, -30]], 12, INK);
    line(c, [[-22, -30], [22, -30]], 5, '#e0b23c');
    dot(c, 0, 18, 16, '#f2c14e');
    c.restore();
};
// ---------- CAPACETES (por cima da cabeça do personagem) ----------
const CAPS = {
    capacete_moto: (c, o) => {
        const cor = o.capCor || '#d6402e';
        blob(c, cor, () => { c.moveTo(118, 238); c.bezierCurveTo(112, 20, 488, 20, 482, 238); c.lineTo(440, 200); c.quadraticCurveTo(300, 140, 160, 200); c.closePath(); }, 15);
        line(c, [[300, 42], [300, 150]], 30, 'rgba(255,255,255,.85)');
        line(c, [[160, 80], [250, 50]], 8, 'rgba(255,255,255,.45)');
        blob(c, 'rgba(40,50,80,.85)', () => { c.moveTo(150, 215); c.quadraticCurveTo(300, 150, 450, 215); c.lineTo(440, 250); c.quadraticCurveTo(300, 190, 160, 250); c.closePath(); }, 10);
        line(c, [[170, 220], [190, 400]], 10, INK);
        line(c, [[430, 220], [410, 400]], 10, INK);
    },
    capacete_ciclista: (c, o) => {
        const cor = o.capCor || '#2f6fd6';
        blob(c, cor, () => { c.moveTo(126, 200); c.bezierCurveTo(110, 10, 490, 10, 474, 200); c.quadraticCurveTo(300, 150, 126, 200); c.closePath(); }, 15);
        for (const [x, a] of [[210, -.35], [300, 0], [390, .35]]) {
            c.save();
            c.translate(x, 96);
            c.rotate(a);
            blob(c, '#0d0a0c', () => c.ellipse(0, 0, 18, 42, 0, 0, 7), 0);
            c.restore();
        }
        poly(c, '#ffffff', [[126, 196], [474, 196], [484, 214], [116, 214]], 9);
        line(c, [[160, 210], [190, 380]], 8, '#e8eaf0');
        line(c, [[440, 210], [410, 380]], 8, '#e8eaf0');
    },
    capacete_guerra: (c, o) => {
        const cor = o.capCor || '#8f96a3';
        blob(c, cor, () => { c.moveTo(106, 214); c.bezierCurveTo(100, 20, 500, 20, 494, 214); c.closePath(); }, 15);
        poly(c, '#7a808d', [[80, 200], [520, 200], [540, 232], [60, 232]], 12);
        line(c, [[300, 36], [300, 200]], 14, '#6a707d');
        for (const x of [170, 300, 430])
            dot(c, x, 160, 8, '#d8dce4');
        line(c, [[150, 70], [230, 40]], 8, 'rgba(255,255,255,.5)');
        poly(c, cor, [[96, 232], [150, 232], [160, 360], [112, 350]], 10);
        poly(c, cor, [[504, 232], [450, 232], [440, 360], [488, 350]], 10);
    }
};
{
    const _d = drawChar;
    drawChar = function (c, o) {
        _d(c, o);
        const f = !o.back && CAPS[o.capX];
        if (!f)
            return;
        const br2 = o.t == null ? 0 : Math.sin((o.t - 7) * Math.PI * 2 / 73), sq = o.squash || 0, bob = o.sit ? -(typeof o.sit === 'number' ? o.sit : 30) : 0;
        c.save();
        c.translate(0, -bob);
        c.translate(300, 470 - br2 * 1.6);
        c.rotate(o.tilt || 0);
        c.scale(1 + sq, 1 - sq);
        c.translate(-300, -470);
        f(c, o);
        c.restore();
    };
}
const G = (fn, k = 1.7) => (c, x, y) => { c.save(); c.translate(x, y); c.scale(k, k); fn(c, 0, 0); c.restore(); }; // aumenta o objeto na mão para ler bem em tela pequena
// ---------- ELENCO NOVO ----------
Object.assign(CHARS, {
    moto_esportiva: { nome: 'Moto esportiva', escala: 1.1, move: true, draw: (c, o) => motoEsportiva(c, o), o: {} },
    moto_scooter: { nome: 'Scooter', escala: 1.05, move: true, draw: (c, o) => motoScooter(c, o), o: {} },
    moto_custom: { nome: 'Moto custom', escala: 1.1, move: true, draw: (c, o) => motoCustom(c, o), o: {} },
    bicicleta: { nome: 'Ciclista de bicicleta', escala: 1.0, move: true, draw: (c, o) => bicicleta(c, o), o: {} },
    carro_hatch: { nome: 'Carro compacto', escala: 1.0, move: true, draw: (c, o) => carroHatch(c, o), o: {} },
    carro_sedan: { nome: 'Carro sedã', escala: 1.0, move: true, draw: (c, o) => carroSedan(c, o), o: {} },
    carro_esportivo: { nome: 'Carro esportivo', escala: 1.0, move: true, draw: (c, o) => carroEsportivo(c, o), o: {} },
    ambulancia: { nome: 'Ambulância', escala: 1.1, move: true, draw: (c, o) => ambulancia(c, o), o: {} },
    viatura: { nome: 'Viatura da polícia', escala: 1.0, move: true, draw: (c, o) => viatura(c, o), o: {} },
    taxi: { nome: 'Táxi', escala: 1.0, move: true, draw: (c, o) => taxi(c, o), o: {} },
    aviao_comercial: { nome: 'Avião comercial', escala: 4.1, move: true, voa: true, draw: (c, o) => aviaoComercial(c, o), o: {} },
    aviao_helice: { nome: 'Avião de hélice', escala: 2.6, move: true, voa: true, draw: (c, o) => aviaoHelice(c, o), o: {} },
    aviao_jatinho: { nome: 'Jatinho', escala: 3.4, move: true, voa: true, draw: (c, o) => aviaoJatinho(c, o), o: {} },
    onibus: { nome: 'Ônibus', escala: 9.4, move: true, draw: (c, o) => onibus(c, o), o: {} },
    helicoptero_resgate: { nome: 'Helicóptero de resgate', escala: 3.2, voa: true, draw: (c, o) => heliResgate(c, o), o: {} },
    helicoptero_policia: { nome: 'Helicóptero da polícia', escala: 3.2, voa: true, draw: (c, o) => heliPolicia(c, o), o: {} },
    helicoptero_pequeno: { nome: 'Helicóptero pequeno', escala: 2.6, voa: true, draw: (c, o) => heliPequeno(c, o), o: {} },
    motoqueiro: { nome: 'Motoqueiro (capacete)', o: { color: '#2a2f3a', pattern: 'linho', style: 'curto', hair: '#3a2a20', capX: 'capacete_moto', capCor: '#d6402e', detail: ['botoes'] } },
    ciclista: { nome: 'Ciclista (capacete)', o: { color: '#2f8a5a', pattern: 'listras', style: 'curto', hair: '#4a2c1c', capX: 'capacete_ciclista', capCor: '#2f6fd6' } },
    soldado: { nome: 'Soldado (capacete de guerra)', o: { color: '#5a6a3a', pattern: 'xadrez', style: 'curto', hair: '#3a2a20', capX: 'capacete_guerra', detail: ['botoes'] } },
    cavaleiro: { nome: 'Cavaleiro (espada)', o: { color: '#8a8f99', pattern: 'linho', style: 'curto', hair: '#6a4a30', capX: 'capacete_guerra', capCor: '#aab0ba', hold: G(espada1) } },
    pirata: { nome: 'Pirata (espada curva)', o: { color: '#a8302a', pattern: 'listras', style: 'curto', hair: '#2c1c14', beard: '#2c1c14', hat: 'touca', hatColor: '#222', hold: G(espada2) } },
    espadachim: { nome: 'Espadachim (florete)', o: { color: '#2f6a4a', pattern: 'linho', style: 'topete', hair: '#5a3a20', mustache: '#3a2a20', hold: G(espada3) } },
    policial_pistola: { nome: 'Policial (pistola)', o: { color: '#1f2f5a', style: 'curto', hair: '#2c1c14', hat: 'bone', hatColor: '#1f2f5a', detail: ['botoes'], hold: G(pistola1) } },
    detetive: { nome: 'Detetive (pistola pequena)', o: { color: '#6a5a4a', pattern: 'linho', style: 'curto', hair: '#3a2a20', hat: 'cartola', hatColor: '#4a3a2a', mustache: '#3a2a20', hold: G(pistola2) } },
    xerife: { nome: 'Xerife (revólver)', o: { color: '#8a5a2c', pattern: 'xadrez', style: 'curto', hair: '#4a2c1c', hat: 'palha', hatColor: '#a8783a', mustache: '#4a3020', hold: G(revolver1) } },
    pistoleiro: { nome: 'Pistoleiro (revólver longo)', o: { color: '#2a2a30', pattern: 'linho', style: 'curto', hair: '#2c1c14', hat: 'cartola', hatColor: '#26242c', mustache: '#2c1c14', hold: G(revolver2) } },
    banqueiro: { nome: 'Banqueiro (notas)', o: { color: '#35558c', pattern: 'listras', style: 'curto', hair: '#8a7a6a', glasses: true, detail: ['botoes'], hold: G(notas) } },
    tesoureiro: { nome: 'Tesoureiro (moedas)', o: { color: '#6a3fa0', pattern: 'linho', style: 'careca', hair: '#6a4a30', beard: '#6a4a30', hold: G(sacoMoedas) } },
    armeiro: { nome: 'Armeiro (munição)', o: { color: '#5a4a3a', pattern: 'xadrez', style: 'curto', hair: '#2c1c14', detail: ['avental'], hold: G(caixaMunicao) } }
});
