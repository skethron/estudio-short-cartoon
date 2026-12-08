"use strict";
// ===== Mar, praia, porto, barcos, navios e tripulantes (mesmo traço: contorno preto, cores chapadas) =====
// ---------- tripulante pequeno desenhado dentro dos barcos ----------
function tripu(c, x, y, o = {}) {
    const k = o.k || 1, t = o.t || 0, cor = o.cor || '#ffffff', acena = !!o.acena, sw = Math.sin(t * .25) * 12 * k, hy = y - 136 * k;
    line(c, [[x - 9 * k, y - 62 * k], [x - 9 * k, y]], 14 * k, INK);
    line(c, [[x + 9 * k, y - 62 * k], [x + 9 * k, y]], 14 * k, INK);
    blob(c, cor, () => { c.moveTo(x - 21 * k, y - 60 * k); c.lineTo(x - 17 * k, y - 110 * k); c.quadraticCurveTo(x, y - 124 * k, x + 17 * k, y - 110 * k); c.lineTo(x + 21 * k, y - 60 * k); c.closePath(); }, 7 * k);
    if (o.listras)
        for (let i = 0; i < 4; i++)
            line(c, [[x - 19 * k, y - 70 * k - i * 12 * k], [x + 19 * k, y - 70 * k - i * 12 * k]], 4 * k, '#ffffff');
    if (o.colete) {
        poly(c, '#ff7a1f', [[x - 17 * k, y - 108 * k], [x + 17 * k, y - 108 * k], [x + 15 * k, y - 76 * k], [x - 15 * k, y - 76 * k]], 5 * k);
    }
    curva(c, [x - 17 * k, y - 106 * k], [x - 34 * k, y - 90 * k], [x - 30 * k, y - 66 * k], 12 * k, INK);
    if (acena)
        curva(c, [x + 17 * k, y - 106 * k], [x + 36 * k, y - 132 * k + sw], [x + 38 * k, y - 160 * k + sw], 12 * k, INK);
    else
        curva(c, [x + 17 * k, y - 106 * k], [x + 34 * k, y - 90 * k], [x + 30 * k, y - 66 * k], 12 * k, INK);
    blob(c, '#fdf4ea', () => c.arc(x, hy, 22 * k, 0, 7), 7 * k);
    dot(c, x + 8 * k, hy - 2 * k, 2.8 * k, INK);
    dot(c, x - 6 * k, hy - 2 * k, 2.8 * k, INK);
    curva(c, [x - 5 * k, hy + 8 * k], [x + 2 * k, hy + 13 * k], [x + 10 * k, hy + 7 * k], 3 * k, INK);
    if (o.barba)
        blob(c, o.barba, () => { c.moveTo(x - 20 * k, hy + 4 * k); c.quadraticCurveTo(x, hy + 40 * k, x + 20 * k, hy + 4 * k); c.quadraticCurveTo(x, hy + 16 * k, x - 20 * k, hy + 4 * k); }, 5 * k);
    const h = o.chapeu;
    if (h === 'marinheiro') {
        blob(c, '#ffffff', () => { c.moveTo(x - 24 * k, hy - 8 * k); c.quadraticCurveTo(x, hy - 36 * k, x + 24 * k, hy - 8 * k); c.lineTo(x + 20 * k, hy - 14 * k); c.lineTo(x - 20 * k, hy - 14 * k); c.closePath(); }, 6 * k);
        poly(c, '#2f4a8a', [[x - 24 * k, hy - 10 * k], [x + 24 * k, hy - 10 * k], [x + 24 * k, hy - 4 * k], [x - 24 * k, hy - 4 * k]], 4 * k);
    }
    else if (h === 'capitao') {
        blob(c, '#f4f6fa', () => { c.moveTo(x - 24 * k, hy - 6 * k); c.bezierCurveTo(x - 26 * k, hy - 44 * k, x + 26 * k, hy - 44 * k, x + 24 * k, hy - 6 * k); c.closePath(); }, 6 * k);
        poly(c, '#1a1a20', [[x - 26 * k, hy - 8 * k], [x + 30 * k, hy - 8 * k], [x + 32 * k, hy - 1 * k], [x - 22 * k, hy - 1 * k]], 4 * k);
        dot(c, x, hy - 22 * k, 4 * k, '#e0b23c');
    }
    else if (h === 'palha') {
        blob(c, '#d9a84a', () => { c.ellipse(x, hy - 14 * k, 38 * k, 9 * k, 0, 0, 7); }, 5 * k);
        blob(c, '#d9a84a', () => { c.moveTo(x - 20 * k, hy - 16 * k); c.quadraticCurveTo(x, hy - 44 * k, x + 20 * k, hy - 16 * k); c.closePath(); }, 5 * k);
    }
    else if (h === 'pirata') {
        blob(c, '#1a1a20', () => { c.moveTo(x - 30 * k, hy - 8 * k); c.quadraticCurveTo(x, hy - 50 * k, x + 30 * k, hy - 8 * k); c.quadraticCurveTo(x, hy - 20 * k, x - 30 * k, hy - 8 * k); }, 5 * k);
        dot(c, x, hy - 22 * k, 3 * k, '#fff');
    }
    else if (h === 'bone') {
        blob(c, o.hc || '#d6403a', () => { c.moveTo(x - 22 * k, hy - 8 * k); c.quadraticCurveTo(x, hy - 40 * k, x + 22 * k, hy - 8 * k); c.lineTo(x + 34 * k, hy - 6 * k); c.lineTo(x - 22 * k, hy - 4 * k); c.closePath(); }, 5 * k);
    }
}
// o barco balança com as ondas; a água na frente "afunda" o casco
function balanco(c, o, desenho, a = .035, y0 = 900) {
    const t = o.t || 0;
    c.save();
    c.translate(300, y0 + Math.sin(t * .09 + 1) * 9);
    c.rotate(Math.sin(t * .07) * a);
    c.translate(-300, -y0);
    desenho(t);
    c.restore();
}
function aguaFrente(c, t, x0, x1, y = 905, espuma = true) {
    c.save();
    c.beginPath();
    c.ellipse((x0 + x1) / 2, y, (x1 - x0) / 2 + 4, 95, 0, 0, 7);
    c.clip();
    const gd = c.createLinearGradient(0, y - 10, 0, y + 90);
    gd.addColorStop(0, 'rgba(31,120,184,.88)');
    gd.addColorStop(1, 'rgba(31,120,184,0)');
    c.fillStyle = gd;
    c.beginPath();
    c.moveTo(x0, y + Math.sin(t * .12) * 4);
    for (let x = x0; x <= x1; x += 20)
        c.lineTo(x, y + Math.sin(t * .12 + x * .035) * 7 - 4);
    c.lineTo(x1, 1000);
    c.lineTo(x0, 1000);
    c.closePath();
    c.fill();
    if (espuma) {
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.lineCap = 'round';
        c.beginPath();
        for (let x = x0; x <= x1; x += 20) {
            const yy = y + Math.sin(t * .12 + x * .035) * 7 - 4;
            x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
        }
        c.stroke();
        for (let i = 0; i < 6; i++) {
            const xx = x0 + 20 + i * (x1 - x0 - 40) / 5 + Math.sin(t * .2 + i) * 8;
            dot(c, xx, y - 6 + Math.sin(t * .15 + i * 2) * 3, 7, '#ffffff');
        }
    }
    c.restore();
}
// ---------- BARCOS ----------
function barcoPesca(c, o) {
    balanco(c, o, (t) => {
        line(c, [[210, 800], [210, 470]], 12, INK);
        line(c, [[210, 800], [210, 470]], 6, '#8a6a4a');
        line(c, [[210, 520], [60, 650]], 8, INK);
        line(c, [[210, 520], [60, 650]], 4, '#8a6a4a');
        for (let i = 0; i < 5; i++)
            line(c, [[210 - i * 28, 560 + i * 18], [96 + i * 4, 640 + i * 6]], 2.5, 'rgba(40,40,40,.5)');
        poly(c, '#d6403a', [[212, 470], [290, 490], [212, 514]], 6);
        blob(c, '#2f6fb0', () => { c.moveTo(30, 790); c.lineTo(570, 770); c.quadraticCurveTo(548, 900, 470, 922); c.lineTo(110, 922); c.quadraticCurveTo(52, 890, 30, 790); c.closePath(); }, 13);
        poly(c, '#f4f0e0', [[36, 792], [566, 774], [562, 802], [40, 820]], 7);
        poly(c, '#f4f0e0', [[340, 636], [480, 636], [490, 780], [330, 780]], 11);
        poly(c, '#d6403a', [[326, 614], [494, 614], [494, 640], [326, 640]], 9);
        poly(c, '#bfe3ff', [[360, 664], [466, 664], [466, 738], [360, 738]], 8);
        line(c, [[413, 664], [413, 738]], 5, INK);
        tripu(c, 400, 738, { k: .55, cor: '#fff', chapeu: 'capitao' });
        poly(c, '#bfe3ff', [[500, 700], [530, 700], [530, 760], [500, 760]], 0);
        tripu(c, 130, 800, { k: 1.05, cor: '#f2c14e', chapeu: 'palha', acena: true, t, barba: '#8a7a6a' });
        tripu(c, 260, 804, { k: .95, cor: '#2f4a8a', chapeu: 'marinheiro', listras: true, t: t + 20 });
        dot(c, 540, 770, 14, '#ff7a1f');
        dot(c, 520, 776, 11, '#d6403a');
        for (let i = 0; i < 3; i++)
            poly(c, '#8a5a32', [[300 + i * 8, 800 - i * 3], [320 + i * 8, 800 - i * 3], [320 + i * 8, 780 - i * 3], [300 + i * 8, 780 - i * 3]], 4);
    });
    aguaFrente(c, o.t || 0, 10, 590);
}
function veleiro(c, o) {
    balanco(c, o, (t) => {
        const b = Math.sin(t * .05) * 10;
        line(c, [[320, 830], [320, 190]], 12, INK);
        line(c, [[320, 830], [320, 190]], 6, '#8a6a4a');
        poly(c, '#d6403a', [[322, 190], [410, 212], [322, 238]], 6);
        blob(c, '#ffffff', () => { c.moveTo(332, 230); c.quadraticCurveTo(480 + b, 470, 470 + b, 780); c.lineTo(332, 780); c.closePath(); }, 11);
        for (let i = 1; i < 5; i++)
            line(c, [[332, 230 + i * 110], [470 + b * (1 - i / 6), 230 + i * 110 + 30]], 3, 'rgba(120,130,150,.5)');
        blob(c, '#ffd8a8', () => { c.moveTo(308, 270); c.quadraticCurveTo(190 - b, 520, 120, 790); c.lineTo(308, 790); c.closePath(); }, 11);
        line(c, [[470 + b, 784], [330, 784]], 12, INK);
        line(c, [[470 + b, 784], [330, 784]], 6, '#8a6a4a');
        blob(c, '#ffffff', () => { c.moveTo(50, 810); c.lineTo(556, 796); c.quadraticCurveTo(520, 900, 440, 918); c.lineTo(130, 922); c.quadraticCurveTo(70, 890, 50, 810); c.closePath(); }, 13);
        poly(c, '#2f6fb0', [[58, 826], [552, 814], [540, 840], [64, 850]], 6);
        tripu(c, 470, 818, { k: .9, cor: '#ffffff', chapeu: 'capitao', t });
        tripu(c, 150, 812, { k: .85, cor: '#2f4a8a', chapeu: 'marinheiro', listras: true, acena: true, t });
    });
    aguaFrente(c, o.t || 0, 10, 590);
}
function lancha(c, o) {
    const t = o.t || 0;
    c.save();
    for (let i = 0; i < 7; i++) {
        const k = ((t * 5 + i * 14) % 100) / 100;
        c.globalAlpha = (1 - k) * .8;
        dot(c, 40 - k * 150, 880 - k * 70 - Math.sin(i * 3) * 12, 18 + k * 34, '#ffffff');
    }
    c.restore();
    c.save();
    c.translate(300, 900);
    c.rotate(-.05 + Math.sin(t * .2) * .015);
    c.translate(-300, -900 + Math.sin(t * .25) * 5);
    blob(c, '#ffffff', () => { c.moveTo(50, 830); c.lineTo(500, 790); c.quadraticCurveTo(580, 800, 590, 835); c.quadraticCurveTo(520, 900, 440, 918); c.lineTo(110, 922); c.quadraticCurveTo(60, 900, 50, 830); c.closePath(); }, 13);
    poly(c, '#d6403a', [[58, 840], [580, 832], [560, 862], [70, 868]], 7);
    poly(c, '#3a3d46', [[40, 800], [100, 796], [104, 880], [44, 884]], 9);
    poly(c, '#8a8f99', [[56, 880], [90, 880], [96, 940], [60, 940]], 7);
    poly(c, '#2a2a30', [[200, 790], [330, 786], [340, 820], [210, 826]], 9);
    tripu(c, 270, 800, { k: .9, cor: '#f2c14e', chapeu: 'bone', hc: '#2f6fb0', t, acena: true });
    poly(c, 'rgba(191,227,255,.9)', [[330, 800], [394, 700], [430, 706], [410, 806]], 9);
    tripu(c, 360, 806, { k: .85, cor: '#2f4a8a', chapeu: 'marinheiro', listras: true, t });
    c.restore();
    aguaFrente(c, t, 10, 590, 910);
}
// ---------- NAVIOS ----------
function navioCarga(c, o) {
    balanco(c, o, (t) => {
        const cores = ['#d6403a', '#2f6fb0', '#e0a82c', '#3a8a5a', '#8a4aa0', '#e0703a'];
        blob(c, '#8a2a2a', () => { c.moveTo(14, 740); c.lineTo(550, 740); c.quadraticCurveTo(596, 760, 578, 820); c.lineTo(520, 912); c.lineTo(60, 912); c.closePath(); }, 13);
        poly(c, '#1a1a20', [[24, 820], [572, 820], [540, 872], [40, 872]], 8);
        poly(c, '#d6403a', [[40, 872], [540, 872], [524, 900], [56, 900]], 7);
        for (let r = 0; r < 3; r++)
            for (let i = 0; i < 6; i++) {
                const x = 190 + i * 56;
                if (r === 2 && i > 4)
                    continue;
                poly(c, cores[(i + r * 2) % 6], [[x, 740 - r * 52], [x + 52, 740 - r * 52], [x + 52, 740 - (r + 1) * 52 + 2], [x, 740 - (r + 1) * 52 + 2]], 8);
                line(c, [[x + 14, 744 - r * 52 - 6], [x + 14, 740 - (r + 1) * 52 + 8]], 3, 'rgba(0,0,0,.25)');
                line(c, [[x + 28, 744 - r * 52 - 6], [x + 28, 740 - (r + 1) * 52 + 8]], 3, 'rgba(0,0,0,.25)');
            }
        poly(c, '#f4f6fa', [[40, 560], [170, 560], [170, 740], [40, 740]], 11);
        poly(c, '#f4f6fa', [[24, 520], [186, 520], [186, 566], [24, 566]], 10);
        for (let i = 0; i < 4; i++)
            poly(c, '#bfe3ff', [[50 + i * 30, 588], [72 + i * 30, 588], [72 + i * 30, 610], [50 + i * 30, 610]], 5);
        poly(c, '#bfe3ff', [[34, 532], [176, 532], [176, 552], [34, 552]], 5);
        poly(c, '#d6403a', [[74, 430], [128, 430], [134, 520], [68, 520]], 9);
        poly(c, '#1a1a20', [[70, 430], [132, 430], [130, 448], [72, 448]], 6);
        line(c, [[400, 740], [400, 560]], 8, INK);
        poly(c, '#2f6fb0', [[402, 560], [452, 570], [402, 584]], 5);
        tripu(c, 150, 520, { k: .6, cor: '#fff', chapeu: 'capitao', acena: true, t });
        tripu(c, 110, 740, { k: .55, cor: '#ff7a1f', chapeu: 'marinheiro', colete: true, t });
    }, .018);
    aguaFrente(c, o.t || 0, 0, 600, 912);
}
function navioCruzeiro(c, o) {
    balanco(c, o, (t) => {
        blob(c, '#ffffff', () => { c.moveTo(10, 730); c.lineTo(556, 730); c.quadraticCurveTo(600, 750, 584, 820); c.lineTo(520, 912); c.lineTo(50, 912); c.closePath(); }, 13);
        poly(c, '#1f3f7a', [[20, 840], [576, 840], [540, 892], [36, 892]], 8);
        poly(c, '#d6403a', [[34, 892], [542, 892], [524, 906], [48, 906]], 6);
        for (let i = 0; i < 18; i++)
            dot(c, 40 + i * 28, 776, 8, '#bfe3ff'), dot(c, 40 + i * 28, 806, 8, '#bfe3ff');
        for (let d = 0; d < 3; d++) {
            const y = 730 - d * 56, x0 = 40 + d * 24, x1 = 520 - d * 40;
            poly(c, '#f4f6fa', [[x0, y], [x1, y], [x1, y - 54], [x0, y - 54]], 9);
            for (let i = 0; i < 12 - d * 2; i++)
                poly(c, '#7ab8ff', [[x0 + 14 + i * 36, y - 38], [x0 + 32 + i * 36, y - 38], [x0 + 32 + i * 36, y - 16], [x0 + 14 + i * 36, y - 16]], 4);
        }
        poly(c, '#f4f6fa', [[360, 562], [470, 562], [470, 618], [360, 618]], 9);
        poly(c, '#bfe3ff', [[370, 576], [460, 576], [460, 598], [370, 598]], 5);
        poly(c, '#e8b02c', [[170, 470], [240, 470], [246, 574], [164, 574]], 9);
        poly(c, '#1f3f7a', [[166, 470], [244, 470], [244, 494], [166, 494]], 6);
        poly(c, '#e8b02c', [[170, 462], [240, 462], [240, 472], [170, 472]], 6);
        for (let i = 0; i < 5; i++) {
            blob(c, '#ff7a1f', () => c.ellipse(280 + i * 42, 700, 17, 8, 0, 0, 7), 5);
        }
        line(c, [[420, 562], [420, 480]], 7, INK);
        poly(c, '#d6403a', [[422, 480], [468, 490], [422, 502]], 5);
        tripu(c, 100, 676, { k: .55, cor: '#ffb0c0', chapeu: 'palha', acena: true, t });
        tripu(c, 460, 676, { k: .55, cor: '#2f4a8a', chapeu: 'marinheiro', listras: true, t: t + 20 });
        tripu(c, 330, 676, { k: .55, cor: '#f4f6fa', chapeu: 'capitao', t });
    }, .014);
    aguaFrente(c, o.t || 0, 0, 600, 912);
}
function galeao(c, o) {
    balanco(c, o, (t) => {
        const b = Math.sin(t * .06) * 8;
        for (const [mx, h, w] of [[180, 300, 150], [300, 220, 190], [420, 330, 140]]) {
            line(c, [[mx, 790], [mx, h]], 12, INK);
            line(c, [[mx, 790], [mx, h]], 6, '#6a4a32');
            blob(c, '#f2e6c8', () => { c.moveTo(mx - w / 2, h + 40); c.quadraticCurveTo(mx + b, h + 20, mx + w / 2, h + 40); c.lineTo(mx + w / 2 - 6, h + 190); c.quadraticCurveTo(mx + b * 2, h + 220, mx - w / 2 + 6, h + 190); c.closePath(); }, 10);
            line(c, [[mx - w / 2, h + 38], [mx + w / 2, h + 38]], 8, INK);
        }
        poly(c, '#1a1a20', [[300, 150], [380, 170], [300, 200]], 6);
        dot(c, 332, 174, 7, '#fff');
        line(c, [[320, 186], [346, 164]], 3, '#fff');
        line(c, [[320, 164], [346, 186]], 3, '#fff');
        blob(c, '#6a4a32', () => { c.moveTo(20, 760); c.lineTo(90, 700); c.lineTo(120, 760); c.lineTo(500, 776); c.quadraticCurveTo(580, 770, 590, 740); c.quadraticCurveTo(570, 880, 490, 916); c.lineTo(120, 916); c.quadraticCurveTo(40, 880, 20, 760); c.closePath(); }, 13);
        for (let i = 0; i < 5; i++) {
            line(c, [[60 + i * 100, 790], [66 + i * 100, 900]], 4, 'rgba(0,0,0,.3)');
            dot(c, 100 + i * 100, 830, 10, '#1a1a20');
        }
        poly(c, '#e0b23c', [[30, 800], [580, 806], [570, 820], [34, 816]], 5);
        poly(c, '#8a5a32', [[20, 700], [130, 700], [130, 770], [20, 770]], 10);
        tripu(c, 70, 700, { k: .75, cor: '#a8302a', chapeu: 'pirata', barba: '#2c1c14', acena: true, t });
        tripu(c, 360, 790, { k: .8, cor: '#2f4a8a', chapeu: 'pirata', listras: true, t: t + 30 });
        tripu(c, 520, 780, { k: .75, cor: '#e8dfc8', chapeu: 'marinheiro', t: t + 10 });
    }, .03);
    aguaFrente(c, o.t || 0, 0, 600, 912);
}
// ---------- PEQUENOS OBJETOS NA MÃO ----------
const vara = (c, x, y) => { c.save(); c.translate(x, y); c.rotate(-.5); line(c, [[0, 30], [0, -170]], 9, INK); line(c, [[0, 30], [0, -170]], 4, '#8a6a4a'); curva(c, [0, -170], [60, -150], [58, -60], 3, '#fff'); dot(c, 58, -56, 6, '#d6403a'); c.restore(); };
const boia = (c, x, y) => { c.save(); c.translate(x, y); dot(c, 0, 0, 44, INK); dot(c, 0, 0, 38, '#ffffff'); dot(c, 0, 0, 20, INK); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; for (const a of [.8, 3.9]) {
    c.save();
    c.rotate(a);
    poly(c, '#d6403a', [[-8, -40], [8, -40], [8, -22], [-8, -22]], 3);
    c.restore();
} c.restore(); };
Object.assign(CHARS, {
    barco_pesca: { nome: 'Barco de pesca (pescadores)', navega: true, camK: 1.2, draw: (c, o) => barcoPesca(c, o), o: {} },
    veleiro: { nome: 'Veleiro (tripulantes)', navega: true, camK: 1.2, draw: (c, o) => veleiro(c, o), o: {} },
    lancha: { nome: 'Lancha (velocidade)', navega: true, camK: 1.2, draw: (c, o) => lancha(c, o), o: {} },
    navio_carga: { nome: 'Navio cargueiro (marinheiros)', navega: true, camK: 1.55, draw: (c, o) => navioCarga(c, o), o: {} },
    navio_cruzeiro: { nome: 'Navio de cruzeiro', navega: true, camK: 1.55, draw: (c, o) => navioCruzeiro(c, o), o: {} },
    galeao_pirata: { nome: 'Galeão pirata (tripulação)', navega: true, camK: 1.4, draw: (c, o) => galeao(c, o), o: {} },
    marinheiro: { nome: 'Marinheiro', o: { color: '#2f4a8a', pattern: 'listras', style: 'curto', hair: '#4a2c1c', hat: 'bone', hatColor: '#ffffff', detail: ['faixa'] } },
    capitao: { nome: 'Capitão do navio', o: { color: '#f4f6fa', pattern: 'linho', style: 'curto', hair: '#d8d4cc', beard: '#d8d4cc', hat: 'bone', hatColor: '#f4f6fa', detail: ['botoes'] } },
    pescador: { nome: 'Pescador (vara)', o: { color: '#f2c14e', pattern: 'linho', style: 'curto', hair: '#8a7a6a', beard: '#8a7a6a', hat: 'palha', hold: G(vara, 1.1) } },
    tripulante: { nome: 'Tripulante (colete salva-vidas)', o: { color: '#ff7a1f', pattern: 'linho', style: 'curto', hair: '#2c1c14', hat: 'touca', hatColor: '#2a3a5a', detail: ['faixa'] } },
    salva_vidas: { nome: 'Salva-vidas (boia)', o: { color: '#d6403a', pattern: 'linho', style: 'curto', hair: '#2c1c14', glasses: true, hat: 'bone', hatColor: '#ffffff', hold: G(boia, 1.0) } },
    turista_praia: { nome: 'Turista de praia', o: { color: '#ffb0c0', pattern: 'listras', style: 'curto', hair: '#4a2c1c', glasses: true, hat: 'palha' } }
});
// ---------- PEÇAS 3D DO MAR E DA PRAIA ----------
// ondas: fileiras de cristas que andam; as de perto são maiores e mais brancas, as de longe mais finas e azuis
const ondasMar = (f, z0 = -2, n = 16, tom = 0) => [...Array(n)].flatMap((_, i) => {
    const z = z0 - i * (.9 + i * .32), per = 7 + i * .9, sp = .018 * (1 + (i % 3) * .35), len = .8 + i * .34, esp = .1 + i * .028;
    return [...Array(13)].map((__, j) => {
        const x = (((j * per + f * sp * per + i * 3.1) % (per * 13)) + per * 13) % (per * 13) - per * 6.5, up = Math.sin(f / 14 + i + j) * .03;
        return ball([x, .05 + up, z - (j % 2) * .25], [len, .05 + i * .003, esp], i < 4 ? '#e4f6ff' : i < 9 ? '#8ccdee' : '#5ea8d8', { ink: 0 });
    });
});
const brilhoSol = (x = 7) => [{ p: [x, .4, -30], r: 5, c: '#fff2c0' }, { p: [x, .3, -22], r: 3, c: '#ffe9a0' }];
const aguaMar = (cor = '#1f78b8', cor2 = '#2a93d4') => [box([0, -.03, -16], [90, .06, 70], cor, { tex: 'water', rep: [40, 30], ink: 0 }), box([0, -.02, -34], [90, .06, 30], cor2, { ink: 0 })];
const sol = (x = 8, y = 9) => [ball([x, y, -40], [2.2, 2.2, .5], '#fff6c8', { glow: true, ink: 0 }), ball([x, y, -41], [4.2, 4.2, .5], '#fff0b0', { glow: true, ink: 0 })];
const navioDist = (x, z, c = '#8a8f99') => [box([x, .35, z], [3, .7, .8], c), box([x - .6, 1, z], [1, .7, .7], '#f4f6fa'), box([x + .4, .8, z], [.2, .4, .2], '#d6403a')];
const guardaSol = (c1 = '#d6403a', c2 = '#ffffff') => [cyl([0, .95, 0], [.06, 1.9, .06], '#8a6a4a'), cone([0, 2.0, 0], [2.2, .5, 2.2], c1), cone([0, 2.1, 0], [1.4, .34, 1.4], c2, { ink: 0 }), ball([0, 2.28, 0], [.1, .1, .1], '#8a6a4a')];
const toalha = (c = '#2f6fd6') => [box([0, .02, 0], [1.1, .03, .6], c, { ink: .01 }), box([0, .035, 0], [1.1, .01, .12], '#fff', { ink: 0 }), box([0, .035, .2], [1.1, .01, .06], '#fff', { ink: 0 })];
const cadeiraPraia = (c = '#2f6fd6') => [box([0, .3, 0], [.5, .05, .5], c), box([0, .55, -.28], [.5, .6, .05], c, { rz: 0 }), box([-.22, .15, .1], [.04, .3, .04], '#8a8f99'), box([.22, .15, .1], [.04, .3, .04], '#8a8f99')];
const castelo = () => [box([0, .12, 0], [.8, .24, .8], '#e6c88a', { tex: 'grass', rep: 2 }), cyl([0, .38, 0], [.3, .5, .3], '#ecd098'), cone([0, .78, 0], [.34, .36, .34], '#d6403a'), cyl([-.34, .26, .2], [.18, .3, .18], '#ecd098'), cone([-.34, .5, .2], [.2, .24, .2], '#d6403a'), cyl([.34, .26, -.1], [.18, .3, .18], '#ecd098'), cone([.34, .5, -.1], [.2, .24, .2], '#d6403a')];
const bolaPraia = () => [ball([0, .24, 0], [.46, .46, .46], '#ffd23b'), ball([0, .24, 0], [.47, .12, .47], '#d6403a', { ink: 0 }), ball([0, .24, 0], [.12, .47, .47], '#2f6fd6', { ink: 0 })];
const prancha = (c = '#ff7a1f') => [ball([0, .85, 0], [.38, 1.7, .08], c, { rz: .12 }), box([0, .8, .05], [.04, 1.3, .02], '#fff', { rz: .12, ink: 0 })];
const estrela = () => [ball([0, .02, 0], [.22, .04, .22], '#ff8a4a', { ink: .01 })];
const pier = (n = 12) => [...Array(n)].flatMap((_, i) => [box([0, .35, -i * .5], [2.4, .08, .46], i % 2 ? '#a5703f' : '#8a5a32', { tex: 'planks' })]).concat([...Array(Math.ceil(n / 3))].flatMap((_, i) => [cyl([-1.15, .1, -i * 1.5], [.14, .9, .14], '#5a3a22'), cyl([1.15, .1, -i * 1.5], [.14, .9, .14], '#5a3a22')]));
const farol = () => [...[0, 1, 2, 3].map(i => cyl([0, .7 + i * 1.1, 0], [1.2 - i * .12, 1.1, 1.2 - i * .12], i % 2 ? '#d6403a' : '#ffffff')), box([0, 5.0, 0], [1.1, .8, 1.1], '#bfe3ff', { glow: true }), cone([0, 5.7, 0], [1.4, .8, 1.4], '#d6403a'), box([0, 4.55, 0], [1.5, .12, 1.5], '#2a2a30')];
const boiaMar = (f = 0) => [ball([0, .22 + Math.sin(f / 12) * .05, 0], [.5, .5, .5], '#d6403a'), cone([0, .6 + Math.sin(f / 12) * .05, 0], [.3, .5, .3], '#ffffff'), ball([0, .9 + Math.sin(f / 12) * .05, 0], [.1, .1, .1], '#ffd23b', { glow: true })];
const caixotes = () => [...crate(.6), ...at(crate(.5), .7, .1), ...at(crate(.45), .2, -.1, 0, .6)];
const rede = () => [box([0, .6, 0], [1.2, 1.2, .05], '#6a8a6a', { tex: 'grass', rep: 4, ink: .01 }), cyl([-.6, .6, 0], [.05, 1.2, .05], '#8a6a4a'), cyl([.6, .6, 0], [.05, 1.2, .05], '#8a6a4a')];
Object.assign(MUNDOS, { mar: 'Mar aberto', praia: 'Praia', porto: 'Porto (cais e farol)', mar_tarde: 'Mar ao entardecer', mar_noite: 'Mar à noite', tempestade: 'Mar com tempestade' });
const CTM = { mar: ['#2f86e0', '#d4eeff'], tarde: ['#6a5fb0', '#ffb070'], noite: ['#050b30', '#2a3a7a'], tempestade: ['#323a4a', '#8a94a4'] };
Object.assign(ENVS, {
    mar: (f) => ({ sky: CTM.mar, sun: '#d8c890', amb: '#a8b0b8', fogDist: 90, back: [...aguaMar(), ...sol(5, 8), ...ondasMar(f), ...nuvemGorda(-6 + f / 90, 11, -34), ...nuvemLonga(8 - f / 110, 13, -36), ...nuvemGorda(2, 8, -37), ...navioDist(-11, -30), ...navioDist(13, -36, '#6a7a8a'), ...at(boiaMar(f), 3.3, -5), ...at(boiaMar(f + 20), -3.8, -9)], near: [], glows: brilhoSol(9), rim: { c: '#fff2c0', lado: 1 }, particles: ['gaivotas', f, 4] }),
    mar_tarde: (f) => ({ sky: CTM.tarde, sun: '#d89a60', amb: '#a8909a', fogDist: 80, back: [...aguaMar('#2a5f98', '#4a7fb0'), ...sol(0, 3.2).map(o => ({ ...o, c: '#ffd890' })), ...ondasMar(f, -2, 14), ...nuvemLonga(-6 + f / 120, 8, -34, '#ffc8a0'), ...nuvemGorda(8, 6, -36, '#ffb890'), ...navioDist(10, -30, '#4a4a5a')], near: [], glows: [{ p: [0, .3, -30], r: 6, c: '#ffc070' }, { p: [0, .3, -22], r: 3, c: '#ffb050' }], rim: { c: '#ffb070', lado: 1 }, particles: ['gaivotas', f, 3] }),
    mar_noite: (f) => ({ sky: CTM.noite, sun: '#6a7aa8', amb: '#6a78a8', fog: '#1a2650', fogDist: 60, back: [...aguaMar('#0e2a5a', '#1a3a7a'), ball([-7, 11, -40], [2.2, 2.2, .4], '#f4f0d8', { glow: true, ink: 0 }), ...ondasMar(f, -2, 12).map(o => ({ ...o, c: '#3a5a98' })), ...navioDist(10, -26, '#2a2f3a')], near: [], glows: [{ p: [-7, .3, -28], r: 4, c: '#cfd8ff' }], rim: { c: '#9fc4ff', lado: 1 }, particles: ['estrelas', f, 40] }),
    tempestade: (f) => ({ sky: CTM.tempestade, sun: '#7a8290', amb: '#7a8290', fog: '#6a727e', fogDist: 40, back: [...aguaMar('#18405e', '#2a5a7a'), ...ondasMar(f * 2, -1.5, 16).map((o, i) => ({ ...o, p: [o.p[0], o.p[1] + Math.abs(Math.sin(f / 9 + i)) * .12, o.p[2]], s: [o.s[0], o.s[1] * 2.4, o.s[2]] })), ...nuvemChuva(-6, 10, -26), ...nuvemChuva(5, 11, -28), ...nuvemChuva(14, 9, -30)], near: [], rim: { c: '#9fb4d8', lado: 1 }, particles: ['chuva', f, 110] }),
    praia: (f) => ({ sky: CTM.mar, sun: '#e8d098', amb: '#b0aca0', fogDist: 80, back: [...aguaMar('#1f90c8', '#3aa8d8'), box([0, .02, -7.4], [90, .03, 4], '#38c0d0', { ink: 0 }), box([0, .025, -5.6 + Math.sin(f / 26) * .3], [90, .03, .9], '#fff', { ink: 0 }), ...[...Array(7)].flatMap((_, i) => [ball([(((i * 12.7 + f * .02 * 12) % 60) - 30), .06, -6.2 + Math.sin(f / 26 + i) * .3], [3, .12, .5], '#fff', { ink: 0 })]), ...ondasMar(f, -9, 12), ...sol(5, 8), ...nuvemGorda(-6 + f / 90, 11, -34), ...nuvemLonga(8, 13, -36), ...at(arvPalmeira(f), -3, -3.6), ...at(arvPalmeira(f), 3.4, -2.8), ...at(arvPalmeira(f), 5.6, -5), ...at(guardaSol('#d6403a', '#fff'), -2.3, -3.6), ...at(toalha('#2f6fd6'), -2.2, -3.0, .2), ...at(guardaSol('#2f6fd6', '#ffd23b'), 2.7, -4.4), ...at(cadeiraPraia('#ff7a1f'), 2.4, -3.7, -.3), ...at(castelo(), 1.3, -2.4), ...at(bolaPraia(), -1.0, -1.8), ...at(prancha('#ff7a1f'), 3.1, -2.6, .3), ...at(prancha('#2fb0d6'), 3.5, -2.7, -.2), ...at(rocks('#b9a58a'), -3.4, -4.6), ...navioDist(-12, -32, '#6a7a8a')], near: [box([0, -.5, 6], [90, 1, 24], '#f0dca0', { tex: 'grass', rep: 26, ink: 0 }), box([0, .004, -4.6], [90, .01, 1.4], '#d8c08a', { ink: 0 }), ...at(estrela(), -.9, -.9), ...at(estrela(), 1.6, -.6)], glows: brilhoSol(9), rim: { c: '#fff2c0', lado: 1 }, particles: ['gaivotas', f, 3] }),
    porto: (f) => ({ sky: CTM.mar, sun: '#d8c890', amb: '#a8b0b8', fogDist: 80, back: [...aguaMar(), ...ondasMar(f, -3, 12), ...sol(5, 8), ...nuvemGorda(-6 + f / 90, 11, -34), ...nuvemLonga(8, 13, -36), ...at(pier(28), 0, -1.5), ...at(farol(), 6.5, -9), ...at(caixotes(), -1.1, -4), ...at(caixotes(), 1.0, -7), ...at(rede(), -1.2, -2.2), ...[-1.1, 1.1].flatMap((x, i) => [...Array(5)].flatMap((_, j) => at([cyl([0, .5, 0], [.09, .26, .09], '#2a2a30'), ball([0, .66, 0], [.2, .1, .2], '#d6403a')], x, -2 - j * 3))), ...navioDist(-11, -22, '#8a2a2a'), ...at(boiaMar(f), -5, -10)], near: [box([0, -.5, 6], [90, 1, 24], '#a58a62', { tex: 'planks', rep: [90, 30], ink: 0 })], glows: brilhoSol(9), rim: { c: '#fff2c0', lado: 1 }, particles: ['gaivotas', f, 5] })
});
// ---------- GAIVOTAS E BRILHOS ----------
{
    const _p = particles;
    particles = function (kind, f, n = 4, cor) {
        if (kind === 'gaivotas') {
            x2.save();
            x2.lineCap = 'round';
            x2.lineJoin = 'round';
            for (let i = 0; i < n; i++) {
                const x = (((R_(i, 1) * (W + 300) + f * (3 + R_(i, 2) * 3)) % (W + 300)) - 150), y = H * (.12 + R_(i, 3) * .22) + Math.sin(f / 30 + i) * 30, s = 34 + R_(i, 4) * 34, w = Math.sin(f / 5 + i * 2) * s * .5;
                x2.beginPath();
                x2.moveTo(x - s, y + w * .5);
                x2.quadraticCurveTo(x - s * .5, y - s * .35 - w, x, y);
                x2.quadraticCurveTo(x + s * .5, y - s * .35 - w, x + s, y + w * .5);
                x2.strokeStyle = '#150b10';
                x2.lineWidth = 12;
                x2.stroke();
                x2.strokeStyle = '#ffffff';
                x2.lineWidth = 6;
                x2.stroke();
            }
            x2.restore();
            return;
        }
        return _p(kind, f, n, cor);
    };
}
// tamanho dos barcos: [largura desejada, largura do desenho em milésimos]
{
    const T = { barco_pesca: [2.4, 560], veleiro: [2.4, 560], lancha: [2.5, 560], navio_carga: [3.3, 590], navio_cruzeiro: [3.4, 590], galeao_pirata: [3, 570] };
    for (const k in T)
        CHARS[k].escala = T[k][0] / (T[k][1] / 1000) / 1.65;
}
