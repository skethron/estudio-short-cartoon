"use strict";
// Vistas de todos os veículos: dir (padrão, vira para a direita), esq, frente, tras, cima, baixo.
// Espaço 600x1000, chão em y=975. o.vista escolhe a vista; o.dirz (+1 vem, -1 vai) escolhe frente/trás.
(function () {
    const rr = (c, x, y, w, h, r) => { if (c.roundRect)
        c.roundRect(x, y, w, h, r);
    else
        c.rect(x, y, w, h); };
    const sombra = (c, x, y, rx, ry) => { c.save(); c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.restore(); };
    const luz = (c, fn) => { c.save(); c.globalAlpha = .22; c.fillStyle = '#fff'; c.beginPath(); fn(); c.fill(); c.restore(); };
    const V = {
        carro_hatch: { k: 'carro', cor: '#3a7bd5' }, carro_sedan: { k: 'carro', cor: '#4aa86a' }, carro_esportivo: { k: 'carro', cor: '#d6402e', baixo: 1 },
        ambulancia: { k: 'carro', cor: '#f8f8fa', sirene: 1, cruz: 1, larg: 190 }, viatura: { k: 'carro', cor: '#1f3f7a', sirene: 1 }, taxi: { k: 'carro', cor: '#f2c14e', placa: 1 },
        moto_esportiva: { k: 'moto', cor: '#d6402e' }, moto_scooter: { k: 'moto', cor: '#f2c14e' }, moto_custom: { k: 'moto', cor: '#2a2d35' }, bicicleta: { k: 'moto', cor: '#2f6fd6', bici: 1 },
        helicoptero_resgate: { k: 'heli', cor: '#e8483a' }, helicoptero_policia: { k: 'heli', cor: '#25407a' }, helicoptero_pequeno: { k: 'heli', cor: '#f2c14e', peq: 1 },
        aviao_comercial: { k: 'aviao', cor: '#e8ecf4', acc: '#2f6fb0', mot: 2, env: 1 }, aviao_helice: { k: 'aviao', cor: '#f2c14e', acc: '#d6403a', helice: 1, env: .7 }, aviao_jatinho: { k: 'aviao', cor: '#f4f6fa', acc: '#1f3f7a', tras: 1, env: .8 },
        barco_pesca: { k: 'barco', L: 470, W: 130, cas: '#2f6fb0', dec: '#c9a56a', t: 'pesca' }, veleiro: { k: 'barco', L: 500, W: 100, cas: '#f4f6fa', dec: '#c9a56a', t: 'vela', vela: '#d6403a' },
        lancha: { k: 'barco', L: 440, W: 118, cas: '#e8483a', dec: '#f4f6fa', t: 'lancha' }, navio_carga: { k: 'barco', L: 560, W: 170, cas: '#8a2a2a', dec: '#5a5f68', t: 'carga' },
        onibus: { k: 'onibus', cor: '#f2b632' }, navio_cruzeiro: { k: 'barco', L: 560, W: 150, cas: '#ffffff', dec: '#e8ecf4', t: 'cruzeiro' }, galeao_pirata: { k: 'barco', L: 500, W: 140, cas: '#6a4a2a', dec: '#8a6a4a', t: 'galeao' }
    };
    window.VISTAS = ['dir', 'esq', 'frente', 'tras', 'cima', 'baixo'];
    // ---------- CARROS ----------
    function carroCima(c, o, S, baixo) {
        const t = o.t || 0, L = S.larg || 180, y0 = 862 - L / 2 + 20, cor = baixo ? '#2d3038' : S.cor;
        c.save();
        sombra(c, 300, 968, 270, 16);
        c.translate(0, Math.sin(t * 1.3) * 1.5);
        for (const x of [100, 400]) {
            poly(c, INK, [[x, y0 - 10], [x + 80, y0 - 10], [x + 80, y0 + L + 10], [x, y0 + L + 10]], 6);
            for (let k = 0; k < 6; k++) {
                const xx = x + 8 + ((k * 14 + t * 4) % 66);
                line(c, [[xx, y0 - 6], [xx, y0 + 2]], 3, '#555a66');
                line(c, [[xx, y0 + L - 2], [xx, y0 + L + 6]], 3, '#555a66');
            }
        }
        blob(c, cor, () => rr(c, 40, y0, 520, L, 58), 13);
        if (baixo) {
            blob(c, '#4a4f5c', () => rr(c, 410, y0 + 30, 110, L - 60, 14), 8);
            blob(c, '#3a3d46', () => rr(c, 140, y0 + 36, 120, L - 72, 12), 8);
            line(c, [[420, y0 + L / 2], [130, y0 + L / 2]], 14, '#6a6f7a');
            line(c, [[140, y0 + 8], [140, y0 + L - 8]], 10, '#6a6f7a');
            line(c, [[440, y0 + 8], [440, y0 + L - 8]], 10, '#6a6f7a');
            line(c, [[80, y0 + L - 34], [300, y0 + L - 34]], 10, '#8a8f99');
            blob(c, '#8a8f99', () => c.ellipse(80, y0 + L - 34, 30, 16, 0, 0, 7), 7);
        }
        else {
            blob(c, S.cor, () => rr(c, 205, y0 + 14, 200, L - 28, 34), 9);
            luz(c, () => rr(c, 215, y0 + 20, 180, 40, 20));
            poly(c, '#bfe3ff', [[405, y0 + 16], [458, y0 + 36], [458, y0 + L - 36], [405, y0 + L - 16]], 8);
            poly(c, '#8fb6d4', [[205, y0 + 16], [160, y0 + 34], [160, y0 + L - 34], [205, y0 + L - 16]], 8);
            line(c, [[300, y0 + 22], [300, y0 + L - 22]], 3, 'rgba(0,0,0,.18)');
            poly(c, '#ffe9a0', [[534, y0 + 14], [562, y0 + 22], [562, y0 + 46], [534, y0 + 40]], 6);
            poly(c, '#ffe9a0', [[534, y0 + L - 14], [562, y0 + L - 22], [562, y0 + L - 46], [534, y0 + L - 40]], 6);
            poly(c, '#d6403a', [[38, y0 + 14], [58, y0 + 14], [58, y0 + 44], [38, y0 + 44]], 6);
            poly(c, '#d6403a', [[38, y0 + L - 14], [58, y0 + L - 14], [58, y0 + L - 44], [38, y0 + L - 44]], 6);
            if (S.cruz) {
                poly(c, '#d6403a', [[270, y0 + L / 2 - 8], [340, y0 + L / 2 - 8], [340, y0 + L / 2 + 8], [270, y0 + L / 2 + 8]], 5);
                poly(c, '#d6403a', [[297, y0 + L / 2 - 34], [313, y0 + L / 2 - 34], [313, y0 + L / 2 + 34], [297, y0 + L / 2 + 34]], 5);
            }
            if (S.sirene) {
                const on = Math.floor(t / 5) % 2;
                poly(c, on ? '#ff3b3b' : '#3b6bff', [[268, y0 + 22], [300, y0 + 22], [300, y0 + L - 22], [268, y0 + L - 22]], 6);
                poly(c, on ? '#3b6bff' : '#ff3b3b', [[300, y0 + 22], [332, y0 + 22], [332, y0 + L - 22], [300, y0 + L - 22]], 6);
            }
            if (S.placa)
                poly(c, '#fdfdfd', [[270, y0 + L / 2 - 14], [330, y0 + L / 2 - 14], [330, y0 + L / 2 + 14], [270, y0 + L / 2 + 14]], 5);
        }
        c.restore();
    }
    // ---------- MOTOS E BICICLETA ----------
    function motoCima(c, o, S, baixo) {
        const t = o.t || 0, y = 868;
        c.save();
        sombra(c, 300, 968, 250, 12);
        for (const x of [48, 428]) {
            poly(c, INK, [[x, y - 11], [x + 124, y - 11], [x + 124, y + 11], [x, y + 11]], 6);
            for (let k = 0; k < 7; k++) {
                const xx = x + 6 + ((k * 18 + t * 5) % 112);
                line(c, [[xx, y - 9], [xx, y + 9]], 3, '#555a66');
            }
        }
        line(c, [[170, y], [430, y]], 14, INK);
        line(c, [[170, y], [430, y]], 7, baixo ? '#6a6f7a' : S.cor);
        if (baixo) {
            blob(c, '#3a3d46', () => rr(c, 230, y - 22, 120, 44, 12), 8);
            line(c, [[200, y + 16], [80, y + 16]], 10, '#8a8f99');
        }
        else {
            if (!S.bici)
                blob(c, S.cor, () => c.ellipse(300, y, 82, 28, 0, 0, 7), 9);
            line(c, [[430, y - 52], [430, y + 52]], 9, INK);
            dot(c, 430, y - 52, 9, '#555a66');
            dot(c, 430, y + 52, 9, '#555a66');
            blob(c, '#2f8a5a', () => c.ellipse(285, y, 48, 46, 0, 0, 7), 9);
            line(c, [[320, y - 30], [426, y - 50]], 12, INK);
            line(c, [[320, y - 30], [426, y - 50]], 6, '#2f8a5a');
            line(c, [[320, y + 30], [426, y + 50]], 12, INK);
            line(c, [[320, y + 30], [426, y + 50]], 6, '#2f8a5a');
            blob(c, '#d6403a', () => c.arc(318, y, 25, 0, 7), 9);
            line(c, [[296, y - 12], [296, y + 12]], 4, '#fff');
        }
        c.restore();
    }
    // ---------- HELICÓPTEROS ----------
    function heliCima(c, o, S, baixo) {
        const t = o.t || 0, cy = 880, cor = baixo ? '#6a6f7a' : S.cor, k = S.peq ? .9 : 1;
        c.save();
        c.translate(0, Math.sin(t * .8) * 3);
        poly(c, cor, [[60, cy - 10], [240, cy - 22], [240, cy + 22], [60, cy + 10]], 9);
        poly(c, cor, [[46, cy - 42], [84, cy - 42], [84, cy + 42], [46, cy + 42]], 9);
        for (const yy of [cy - 54, cy + 54]) {
            line(c, [[220, yy], [450, yy]], 11, INK);
            line(c, [[220, yy], [450, yy]], 5, '#8a8f99');
            line(c, [[260, yy], [260, cy + (yy < cy ? -26 : 26)]], 8, INK);
            line(c, [[400, yy], [400, cy + (yy < cy ? -26 : 26)]], 8, INK);
        }
        blob(c, cor, () => c.ellipse(330, cy, 125, 50, 0, 0, 7), 13);
        if (!baixo) {
            blob(c, '#bfe3ff', () => c.ellipse(405, cy, 52, 38, 0, 0, 7), 8);
            line(c, [[240, cy], [350, cy]], 6, 'rgba(255,255,255,.55)');
        }
        else {
            line(c, [[250, cy - 20], [250, cy + 20]], 4, 'rgba(0,0,0,.3)');
            line(c, [[330, cy - 20], [330, cy + 20]], 4, 'rgba(0,0,0,.3)');
        }
        dot(c, 64, cy, 26, 'rgba(255,255,255,.3)');
        const a2 = t * 1.4;
        line(c, [[64 + Math.cos(a2) * 24, cy + Math.sin(a2) * 24], [64 - Math.cos(a2) * 24, cy - Math.sin(a2) * 24]], 5, INK);
        c.save();
        c.globalAlpha = .2;
        dot(c, 330, cy, 262 * k, '#fff');
        c.restore();
        const a = t * .9;
        for (let i = 0; i < 2; i++) {
            const g = a + i * Math.PI, dx = Math.cos(g) * 262 * k, dy = Math.sin(g) * 262 * k;
            line(c, [[330 - dx * .1, cy - dy * .1], [330 + dx, cy + dy]], 14, INK);
            line(c, [[330, cy], [330 + dx, cy + dy]], 7, '#555a66');
        }
        dot(c, 330, cy, 15, INK);
        dot(c, 330, cy, 8, '#8a8f99');
        c.restore();
    }
    function heliFrente(c, o, S, tras) {
        const t = o.t || 0, cor = S.cor;
        c.save();
        sombra(c, 300, 972, 190, 14);
        c.translate(0, Math.sin(t * .8) * 3);
        line(c, [[160, 962], [440, 962]], 13, INK);
        line(c, [[160, 962], [440, 962]], 6, '#8a8f99');
        for (const x of [212, 388]) {
            line(c, [[x, 890], [x - (x < 300 ? 22 : -22), 962]], 10, INK);
            line(c, [[x, 890], [x - (x < 300 ? 22 : -22), 962]], 5, '#8a8f99');
        }
        if (tras) {
            poly(c, cor, [[284, 800], [316, 800], [316, 872], [284, 872]], 8);
            poly(c, cor, [[236, 856], [364, 856], [364, 874], [236, 874]], 8);
            dot(c, 346, 826, 30, 'rgba(255,255,255,.3)');
            const a2 = t * 1.4;
            line(c, [[346 + Math.cos(a2) * 28, 826 + Math.sin(a2) * 28], [346 - Math.cos(a2) * 28, 826 - Math.sin(a2) * 28]], 5, INK);
        }
        blob(c, cor, () => c.ellipse(300, 862, 98, 82, 0, 0, 7), 13);
        if (!tras) {
            blob(c, '#bfe3ff', () => c.ellipse(300, 846, 66, 52, 0, 0, 7), 9);
            line(c, [[300, 796], [300, 898]], 5, 'rgba(0,0,0,.25)');
            dot(c, 232, 900, 8, '#ffe9a0');
            dot(c, 368, 900, 8, '#ffe9a0');
        }
        else {
            line(c, [[220, 862], [380, 862]], 5, 'rgba(0,0,0,.25)');
            poly(c, '#d6403a', [[240, 900], [262, 900], [262, 914], [240, 914]], 5);
            poly(c, '#d6403a', [[338, 900], [360, 900], [360, 914], [338, 914]], 5);
        }
        line(c, [[300, 784], [300, 742]], 14, INK);
        line(c, [[300, 784], [300, 742]], 7, '#555a66');
        c.save();
        c.globalAlpha = .2;
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(300, 738, 272, 12, 0, 0, 7);
        c.fill();
        c.restore();
        const a = t * .9, sx = Math.cos(a) * 270;
        line(c, [[300 - sx, 738], [300 + sx, 738]], 12, INK);
        line(c, [[300 - sx, 738], [300 + sx, 738]], 6, '#555a66');
        dot(c, 300, 738, 11, INK);
        c.restore();
    }
    // ---------- AVIÕES ----------
    function aviaoCima(c, o, S, baixo) {
        const t = o.t || 0, cy = 780, cor = baixo ? '#aab0bc' : S.cor, k = S.env || 1;
        c.save();
        c.translate(0, Math.sin(t * .35) * 2);
        const asa = 190 * k;
        poly(c, cor, [[250, cy - 12], [170, cy - asa], [214, cy - asa], [370, cy - 14]], 11);
        poly(c, cor, [[250, cy + 12], [170, cy + asa], [214, cy + asa], [370, cy + 14]], 11);
        poly(c, cor, [[60, cy - 8], [34, cy - 88], [74, cy - 88], [120, cy - 8]], 9);
        poly(c, cor, [[60, cy + 8], [34, cy + 88], [74, cy + 88], [120, cy + 8]], 9);
        if (S.mot)
            for (const s of [-1, 1])
                for (const f of [.42, .78]) {
                    const yy = cy + s * (asa * f + 8), xx = 250 - (asa * f) * .3;
                    blob(c, baixo ? '#3a3d46' : '#8a8f99', () => c.ellipse(xx + 60, yy, 44, 14, 0, 0, 7), 8);
                }
        blob(c, cor, () => { c.moveTo(34, cy); c.quadraticCurveTo(40, cy - 32, 150, cy - 33); c.lineTo(470, cy - 33); c.quadraticCurveTo(580, cy - 26, 590, cy); c.quadraticCurveTo(580, cy + 26, 470, cy + 33); c.lineTo(150, cy + 33); c.quadraticCurveTo(40, cy + 32, 34, cy); c.closePath(); }, 13);
        if (!baixo) {
            line(c, [[110, cy], [470, cy]], 6, S.acc);
            poly(c, '#6aa8d8', [[500, cy - 18], [548, cy - 10], [548, cy + 10], [500, cy + 18]], 7);
        }
        else {
            line(c, [[260, cy - 24], [260, cy + 24]], 4, 'rgba(0,0,0,.3)');
            line(c, [[400, cy - 24], [400, cy + 24]], 4, 'rgba(0,0,0,.3)');
        }
        if (S.helice) {
            c.save();
            c.globalAlpha = .22;
            dot(c, 592, cy, 72, '#fff');
            c.restore();
            const a = t * 1.3;
            line(c, [[592 + Math.cos(a) * 70, cy + Math.sin(a) * 70], [592 - Math.cos(a) * 70, cy - Math.sin(a) * 70]], 9, INK);
            dot(c, 592, cy, 11, INK);
        }
        c.restore();
    }
    function aviaoFrente(c, o, S, tras) {
        const t = o.t || 0, cor = S.cor, k = S.env || 1;
        c.save();
        sombra(c, 300, 972, 200, 14);
        c.translate(0, Math.sin(t * .35) * 2);
        for (const x of [232, 368]) {
            line(c, [[x, 878], [x, 950]], 9, INK);
            dot(c, x - 14, 954, 20, INK);
            dot(c, x + 14, 954, 20, INK);
        }
        if (!tras) {
            line(c, [[300, 880], [300, 950]], 8, INK);
            dot(c, 300, 956, 17, INK);
        }
        const w = 270 * k;
        poly(c, cor, [[300 - w, 818], [240, 846], [360, 846], [300 + w, 818], [300 + w, 840], [360, 872], [240, 872], [300 - w, 840]], 10);
        if (S.mot && !tras)
            for (const x of [300 - w * .55, 300 + w * .55]) {
                blob(c, '#8a8f99', () => c.ellipse(x, 866, 28, 28, 0, 0, 7), 9);
                dot(c, x, 866, 12, INK);
            }
        if (S.mot && tras)
            for (const x of [300 - w * .55, 300 + w * .55]) {
                blob(c, '#8a8f99', () => c.ellipse(x, 866, 26, 26, 0, 0, 7), 9);
                dot(c, x, 866, 14, '#3a3d46');
            }
        poly(c, cor, [[290, 800], [310, 800], [316, 690], [284, 690]], 9);
        poly(c, cor, [[300 - 96 * k, 694], [300 + 96 * k, 694], [300 + 96 * k, 710], [300 - 96 * k, 710]], 8);
        if (S.tras && tras) {
            for (const x of [250, 350])
                blob(c, '#8a8f99', () => c.ellipse(x, 800, 24, 24, 0, 0, 7), 9);
        }
        blob(c, cor, () => c.ellipse(300, 840, 66, 62, 0, 0, 7), 13);
        line(c, [[240, 846], [360, 846]], 5, S.acc);
        if (!tras) {
            poly(c, '#6aa8d8', [[260, 800], [340, 800], [334, 824], [266, 824]], 7);
        }
        else
            dot(c, 300, 850, 12, '#8a8f99');
        if (S.helice && !tras) {
            c.save();
            c.globalAlpha = .22;
            dot(c, 300, 850, 100, '#fff');
            c.restore();
            const a = t * 1.3;
            line(c, [[300 + Math.cos(a) * 98, 850 + Math.sin(a) * 98], [300 - Math.cos(a) * 98, 850 - Math.sin(a) * 98]], 10, INK);
            dot(c, 300, 850, 12, INK);
        }
        c.restore();
    }
    // ---------- BARCOS ----------
    function cascoPlano(S) { const L = S.L, W = S.W, cx = 300, cy = 870; return () => { c_.moveTo(cx - L / 2, cy - W / 2); c_.lineTo(cx + L / 4, cy - W / 2); c_.quadraticCurveTo(cx + L / 2 + 6, cy - W / 4, cx + L / 2 + 6, cy); c_.quadraticCurveTo(cx + L / 2 + 6, cy + W / 4, cx + L / 4, cy + W / 2); c_.lineTo(cx - L / 2, cy + W / 2); c_.closePath(); }; }
    let c_ = null;
    function barcoCima(c, o, S, baixo) {
        const t = o.t || 0, cy = 870, L = S.L, W = S.W, x0 = 300 - L / 2;
        c_ = c;
        c.save();
        c.translate(0, Math.sin(t * .05) * 4);
        c.save();
        c.globalAlpha = .4;
        c.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.ellipse(300 + L / 2 - i * 4, cy, 36 + i * 22, W / 2 + 22 + i * 14, 0, -1.2, 1.2);
            c.lineWidth = 6;
            c.strokeStyle = '#fff';
            c.stroke();
        }
        c.restore();
        blob(c, baixo ? '#7a2a2a' : S.cas, cascoPlano(S), 13);
        if (baixo) {
            line(c, [[x0 + 20, cy], [300 + L / 2, cy]], 8, '#3a1a1a');
            for (const x of [x0 + 90, x0 + 200, x0 + 310])
                line(c, [[x, cy - W / 2 + 8], [x, cy + W / 2 - 8]], 3, 'rgba(0,0,0,.25)');
            poly(c, '#555a66', [[x0 - 4, cy - 22], [x0 + 26, cy - 22], [x0 + 26, cy + 22], [x0 - 4, cy + 22]], 7);
            dot(c, x0 + 40, cy, 20, '#c9a56a');
            if (S.t === 'vela')
                poly(c, '#555a66', [[300 - 30, cy - 8], [300 + 40, cy - 8], [300 + 40, cy + 8], [300 - 30, cy + 8]], 6);
            c.restore();
            return;
        }
        blob(c, S.dec, () => { c.moveTo(x0 + 16, cy - W / 2 + 12); c.lineTo(300 + L / 4, cy - W / 2 + 12); c.quadraticCurveTo(300 + L / 2 - 24, cy - W / 4, 300 + L / 2 - 24, cy); c.quadraticCurveTo(300 + L / 2 - 24, cy + W / 4, 300 + L / 4, cy + W / 2 - 12); c.lineTo(x0 + 16, cy + W / 2 - 12); c.closePath(); }, 8);
        const T = S.t;
        if (T === 'pesca') {
            poly(c, '#f4f6fa', [[x0 + 40, cy - 34], [x0 + 150, cy - 34], [x0 + 150, cy + 34], [x0 + 40, cy + 34]], 9);
            poly(c, '#bfe3ff', [[x0 + 150, cy - 26], [x0 + 166, cy - 26], [x0 + 166, cy + 26], [x0 + 150, cy + 26]], 6);
            line(c, [[x0 + 260, cy], [x0 + 400, cy - 40]], 8, '#8a6a4a');
            dot(c, x0 + 260, cy, 12, INK);
        }
        if (T === 'vela') {
            line(c, [[x0 + 200, cy], [x0 + 20, cy + 30]], 10, '#8a6a4a');
            blob(c, S.vela, () => { c.moveTo(x0 + 200, cy); c.quadraticCurveTo(x0 + 110, cy + 90, x0 + 22, cy + 32); c.closePath(); }, 7);
            blob(c, '#f4f6fa', () => { c.moveTo(x0 + 200, cy); c.quadraticCurveTo(x0 + 330, cy + 70, x0 + 380, cy + 24); c.closePath(); }, 7);
            dot(c, x0 + 200, cy, 14, '#8a6a4a');
        }
        if (T === 'lancha') {
            poly(c, '#2a2d35', [[x0 + 150, cy - 40], [x0 + 260, cy - 30], [x0 + 260, cy + 30], [x0 + 150, cy + 40]], 8);
            poly(c, '#bfe3ff', [[x0 + 262, cy - 28], [x0 + 300, cy - 20], [x0 + 300, cy + 20], [x0 + 262, cy + 28]], 7);
            poly(c, '#8a8f99', [[x0 - 8, cy - 18], [x0 + 18, cy - 18], [x0 + 18, cy + 18], [x0 - 8, cy + 18]], 7);
        }
        if (T === 'carga') {
            const cor = ['#d6403a', '#2f6fb0', '#e0a82c', '#3a8a5a', '#8a4aa0', '#e0703a'];
            for (let i = 0; i < 6; i++)
                for (let j = 0; j < 3; j++)
                    poly(c, cor[(i * 2 + j * 3) % 6], [[x0 + 120 + i * 52, cy - 62 + j * 42], [x0 + 166 + i * 52, cy - 62 + j * 42], [x0 + 166 + i * 52, cy - 24 + j * 42], [x0 + 120 + i * 52, cy - 24 + j * 42]], 5);
            poly(c, '#f4f6fa', [[x0 + 20, cy - 56], [x0 + 100, cy - 56], [x0 + 100, cy + 56], [x0 + 20, cy + 56]], 9);
        }
        if (T === 'cruzeiro') {
            for (let i = 0; i < 4; i++)
                poly(c, i % 2 ? '#e8ecf4' : '#ffffff', [[x0 + 40 + i * 14, cy - 50 + i * 8], [x0 + 400 - i * 40, cy - 50 + i * 8], [x0 + 400 - i * 40, cy + 50 - i * 8], [x0 + 40 + i * 14, cy + 50 - i * 8]], 8);
            dot(c, x0 + 190, cy, 28, '#d6403a');
            dot(c, x0 + 190, cy, 14, '#2a2d35');
            dot(c, x0 + 300, cy, 22, '#d6403a');
        }
        if (T === 'galeao') {
            for (const [mx, vw] of [[x0 + 150, 56], [x0 + 260, 66], [x0 + 370, 50]]) {
                dot(c, mx, cy, 14, '#6a4a2a');
                line(c, [[mx + 6, cy - vw], [mx + 6, cy + vw]], 14, INK);
                line(c, [[mx + 6, cy - vw], [mx + 6, cy + vw]], 8, '#f4ecd8');
            }
            poly(c, '#5a3a1a', [[x0 + 10, cy - 54], [x0 + 80, cy - 54], [x0 + 80, cy + 54], [x0 + 10, cy + 54]], 9);
        }
        c.restore();
    }
    function barcoFrente(c, o, S, tras) {
        const t = o.t || 0, w = S.W * .95, T = S.t;
        c.save();
        c.translate(300, 916);
        c.scale(1.4, 1.4);
        c.translate(-300, -916 + Math.sin(t * .05) * 4);
        c.save();
        c.globalAlpha = .5;
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(300, 915, w + 30, 18, 0, 0, 7);
        c.fill();
        c.restore();
        const alt = T === 'carga' || T === 'cruzeiro' ? 80 : 60;
        blob(c, S.cas, () => { c.moveTo(300 - w, 850 - alt * .35); c.lineTo(300 + w, 850 - alt * .35); c.lineTo(300 + w * .62, 916); c.lineTo(300 - w * .62, 916); c.closePath(); }, 13);
        if (!tras)
            line(c, [[300, 850 - alt * .35], [300, 916]], 5, 'rgba(0,0,0,.3)');
        else
            poly(c, '#f4f6fa', [[300 - 34, 866], [300 + 34, 866], [300 + 34, 884], [300 - 34, 884]], 5);
        poly(c, S.dec, [[300 - w, 842 - alt * .35], [300 + w, 842 - alt * .35], [300 + w, 856 - alt * .35], [300 - w, 856 - alt * .35]], 8);
        const y0 = 842 - alt * .35;
        if (T === 'pesca') {
            poly(c, '#f4f6fa', [[240, y0 - 90], [360, y0 - 90], [360, y0], [240, y0]], 9);
            poly(c, '#bfe3ff', [[254, y0 - 76], [346, y0 - 76], [346, y0 - 44], [254, y0 - 44]], 7);
            line(c, [[300, y0 - 90], [300, y0 - 230]], 9, INK);
            line(c, [[300, y0 - 90], [300, y0 - 230]], 4, '#8a6a4a');
            line(c, [[300, y0 - 200], [190, y0 - 140]], 6, '#8a6a4a');
        }
        if (T === 'vela') {
            line(c, [[300, y0], [300, y0 - 400]], 10, INK);
            line(c, [[300, y0], [300, y0 - 400]], 5, '#8a6a4a');
            poly(c, '#f4f6fa', [[296, y0 - 380], [304, y0 - 380], [310, y0 - 40], [290, y0 - 40]], 6);
            line(c, [[300, y0 - 8], [300, y0 - 40]], 12, '#8a6a4a');
        }
        if (T === 'lancha') {
            poly(c, '#2a2d35', [[246, y0 - 44], [354, y0 - 44], [366, y0], [234, y0]], 8);
            poly(c, '#bfe3ff', [[258, y0 - 38], [342, y0 - 38], [350, y0 - 8], [250, y0 - 8]], 6);
            if (tras) {
                poly(c, '#8a8f99', [[282, y0 - 10], [318, y0 - 10], [318, y0 + 50], [282, y0 + 50]], 6);
            }
        }
        if (T === 'carga') {
            const cor = ['#d6403a', '#2f6fb0', '#e0a82c', '#3a8a5a', '#8a4aa0', '#e0703a'];
            for (let i = 0; i < 4; i++)
                for (let j = 0; j < 3; j++)
                    poly(c, cor[(i * 2 + j) % 6], [[130 + i * 84, y0 - 40 - j * 44], [214 + i * 84, y0 - 40 - j * 44], [214 + i * 84, y0 - j * 44], [130 + i * 84, y0 - j * 44]], 5);
            if (tras) {
                poly(c, '#f4f6fa', [[224, y0 - 240], [376, y0 - 240], [376, y0 - 140], [224, y0 - 140]], 9);
                for (let i = 0; i < 5; i++)
                    poly(c, '#bfe3ff', [[236 + i * 28, y0 - 228], [258 + i * 28, y0 - 228], [258 + i * 28, y0 - 206], [236 + i * 28, y0 - 206]], 4);
            }
        }
        if (T === 'cruzeiro') {
            for (let i = 0; i < 4; i++) {
                poly(c, i % 2 ? '#e8ecf4' : '#ffffff', [[300 - (w - i * 14), y0 - 40 - i * 40], [300 + (w - i * 14), y0 - 40 - i * 40], [300 + (w - i * 14), y0 - i * 40], [300 - (w - i * 14), y0 - i * 40]], 8);
                for (let j = 0; j < 7; j++)
                    dot(c, 300 - (w - 30) + j * ((w - 30) / 3), y0 - 20 - i * 40, 5, '#2f6fb0');
            }
            poly(c, '#d6403a', [[270, y0 - 240], [330, y0 - 240], [330, y0 - 170], [270, y0 - 170]], 8);
        }
        if (T === 'galeao') {
            for (const [mx, h, ww] of [[300, 360, 200]]) {
                line(c, [[mx, y0], [mx, y0 - h]], 12, INK);
                line(c, [[mx, y0], [mx, y0 - h]], 6, '#6a4a2a');
                for (let i = 0; i < 3; i++) {
                    const yy = y0 - 60 - i * 110, wv = ww - i * 40;
                    poly(c, '#f4ecd8', [[mx - wv / 2, yy - 90], [mx + wv / 2, yy - 90], [mx + wv / 2 + 6, yy], [mx - wv / 2 - 6, yy]], 7);
                }
            }
            if (tras)
                poly(c, '#5a3a1a', [[190, y0 - 80], [410, y0 - 80], [410, y0], [190, y0]], 9);
        }
        c.restore();
    }
    // ---------- DESPACHO ----------
    const base = {};
    const escolhe = (k, o) => o.vista || (o.dirz > 0 ? 'frente' : o.dirz < 0 ? 'tras' : 'dir');
    function desenhaVista(k, S, orig, c, o, v) {
        if (v === 'dir' || !VISTAS.includes(v))
            return orig(c, { ...o, dirz: 0 });
        if (v === 'esq') {
            c.save();
            c.translate(600, 0);
            c.scale(-1, 1);
            orig(c, { ...o, dirz: 0 });
            c.restore();
            return;
        }
        const kk = S.k;
        if (kk === 'onibus')
            return orig(c, { ...o, vista: v });
        if (v === 'frente' || v === 'tras') {
            if (kk === 'carro' || kk === 'moto')
                return orig(c, { ...o, dirz: v === 'frente' ? 1 : -1, cor: S.cor, bici: S.bici });
            if (kk === 'heli')
                return heliFrente(c, o, S, v === 'tras');
            if (kk === 'aviao')
                return aviaoFrente(c, o, S, v === 'tras');
            if (kk === 'barco')
                return barcoFrente(c, o, S, v === 'tras');
        }
        const baixo = v === 'baixo';
        if (kk === 'carro')
            return carroCima(c, o, S, baixo);
        if (kk === 'moto')
            return motoCima(c, o, S, baixo);
        if (kk === 'heli')
            return heliCima(c, o, S, baixo);
        if (kk === 'aviao')
            return aviaoCima(c, o, S, baixo);
        if (kk === 'barco')
            return barcoCima(c, o, S, baixo);
        return orig(c, o);
    }
    for (const k in V) {
        const ch = CHARS[k];
        if (!ch || !ch.draw)
            continue;
        const orig = ch.draw, S = V[k];
        base[k] = orig;
        ch.draw = (c, o) => desenhaVista(k, S, orig, c, o, escolhe(k, o));
    }
    window.VISTAS_BASE = base;
    window.VISTAS_ESPEC = V;
    // vista automática pela câmera: "alta" olha de cima; "baixa" olha o voo por baixo
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r.actors)
            return r;
        const ids = [s.p1, s.p2].filter(Boolean);
        r.actors.forEach((a, i) => { const k = ids[i]; if (!V[k] || (a.o && a.o.vista && a.o.vista !== 'esq'))
            return; const cam = s.camera; let v = null; if (cam === 'alta')
            v = 'cima';
        else if (cam === 'baixa' && CHARS[k].voa)
            v = 'baixo'; if (v) {
            a.o = { ...a.o, vista: v };
            a.h = a.h * .55;
        } });
        return r;
    };
})();
// Transformações (humano vira pombo, pombo volta a ser humano...): fumaça cobre a troca de personagem
(function () {
    const _t = cenaDe, T = 18, ANIM = new Set(['pombo', 'cachorro', 'gato', 'vaca', 'boi', 'cavalo', 'porco']);
    const cls = (k) => !k ? '' : ANIM.has(k) ? 'bicho' : (CHARS[k] && (CHARS[k].move || CHARS[k].voa || CHARS[k].navega)) ? 'veic' : 'gente';
    const KW = /\b(vir(a|ou|am|ando)|transform\w*|torn(a|ou|ou-se)|volt(a|ou)\s+a\s+ser|acord\w*\s+(como|sendo)|metamorf\w*|vira-se|virei|virar)\b/i;
    const troca = (a, b) => !!(a && b && a.p1 && b.p1 && a.p1 !== b.p1 && (cls(a.p1) !== cls(b.p1) || KW.test((a.fala || '') + ' ' + (b.fala || ''))));
    const sm = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function fumaca(alpha, grow, seed) {
        return (c) => {
            c.save();
            c.globalAlpha = Math.max(0, Math.min(1, alpha));
            const cx = 300, cy = 760, N = 11;
            for (let i = 0; i < N; i++) {
                const a = (i / N) * 6.283 + seed, d = (50 + (i % 3) * 30) * (.4 + grow), r = (56 + (i % 4) * 16) * (.4 + grow * .8), x = cx + Math.cos(a) * d * 1.1, y = cy + Math.sin(a) * d * .9 - grow * 70;
                dot(c, x, y, r, INK);
                dot(c, x, y, r - 8, i % 2 ? '#f1f1f6' : '#dcdce6');
            }
            dot(c, cx, cy - grow * 40, 90 * (.5 + grow), INK);
            dot(c, cx, cy - grow * 40, 82 * (.5 + grow), '#f6f6fa');
            c.restore();
        };
    }
    cenaDe = function (s, f, n) {
        const r = _t(s, f, n);
        if (!r || !r.actors || !r.actors.length || typeof CENAS === 'undefined')
            return r;
        const i = CENAS.indexOf(s);
        if (i < 0)
            return r;
        const a0 = r.actors[0], h0 = a0.h, entra = troca(CENAS[i - 1], s), sai = troca(s, CENAS[i + 1]);
        let alpha = 0, grow = 0, esconde = 1;
        if (entra && f < T) {
            alpha = f < 6 ? 1 : 1 - sm(f, 6, T);
            grow = 1 + .15 * sm(f, 6, T);
            esconde = sm(f, 4, 12);
        }
        else if (sai && f >= n - 5) {
            const k = (f - (n - 5)) / 5;
            alpha = sm(k, 0, .8);
            grow = .6 + .4 * k;
        }
        if (entra && f < T)
            a0.h = a0.h * (.02 + .98 * esconde);
        if (alpha > .01)
            r.actors.push(Object.assign(ator({ t: f }, [a0.p[0], a0.p[1], a0.p[2] + .35], h0 * 1.0, { draw: fumaca(alpha, grow, i * 1.7) }), { gray: r.gray || 0 }));
        return r;
    };
})();
