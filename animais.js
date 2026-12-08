"use strict";
// animais.ts — bichos grandes no MESMO traço do personagem jovem: cabeça redonda e grande de frente, olhos pretos ovais com brilho, boca de risquinho,
// corpo simples e perninhas pretas grossas com sapatinho oval. Cada espécie é só uma tabela de medidas e enfeites; o desenho é um só.
// Espaço 600x1000, chão em y=975, corpo de lado virado para a direita, cabeça virada para quem assiste.
(() => {
    const ESP = {
        cachorro: { nome: 'Cachorro', escala: 1, alvo: ['h', 0.62], cor: '#c9904f', claro: '#f2dcb4', esc: '#7a4a24', Lb: 230, Db: 115, perna: 95, R: 84, ore: 'caida', focinho: 'patch', nariz: '#1b1b1f', rabo: 'curvo', extra: [] },
        gato: { nome: 'Gato', escala: .95, alvo: ['h', 0.42], cor: '#9a9aa6', claro: '#e6e6ee', esc: '#e0788e', Lb: 200, Db: 100, perna: 88, R: 80, ore: 'ponta', focinho: 'patch', nariz: '#e0788e', rabo: 'longo', marca: 'listras', marcaCor: '#6a6a78', extra: ['bigode', 'listrasTesta'] },
        cavalo: { nome: 'Cavalo', escala: 1.28, alvo: ['h', 2.0], cor: '#a0612e', claro: '#c58a56', esc: '#2c1a10', Lb: 280, Db: 140, perna: 190, R: 60, hh: 1.35, pesc: 110, ore: 'ponta', focinho: 'longo', nariz: '#2a1a1a', rabo: 'crina', extra: ['crina'] },
        zebra: { nome: 'Zebra', escala: 1.4, alvo: ['h', 1.8], cor: '#f4f1ea', claro: '#4a4a52', esc: '#1b1b1f', Lb: 270, Db: 135, perna: 180, R: 58, hh: 1.35, pesc: 110, ore: 'ponta', focinho: 'longo', nariz: '#1b1b1f', rabo: 'crina', marca: 'listras', marcaCor: '#1b1b1f', extra: ['crina', 'listrasTesta'] },
        vaca: { nome: 'Vaca', escala: 1.25, alvo: ['h', 1.5], cor: '#f4f1ea', claro: '#f0a8b0', esc: '#2a2428', Lb: 270, Db: 150, perna: 105, R: 88, ore: 'lado', focinho: 'vaca', nariz: '#c4667a', rabo: 'peludo', marca: 'manchas', marcaCor: '#2a2428', extra: ['teta', 'chifre'] },
        boi: { nome: 'Boi', escala: 1.3, alvo: ['h', 1.65], cor: '#7a5238', claro: '#c9a07a', esc: '#4a2f1e', Lb: 280, Db: 160, perna: 108, R: 90, ore: 'lado', focinho: 'vaca', nariz: '#2a1a1a', rabo: 'peludo', extra: ['chifreG', 'giba'] },
        porco: { nome: 'Porco', escala: 1.05, alvo: ['h', 0.95], cor: '#f2a6b4', claro: '#e88a9c', esc: '#d4808f', Lb: 235, Db: 135, perna: 62, R: 88, ore: 'caida', focinho: 'disco', nariz: '#8a3a4a', rabo: 'cacho', extra: [] },
        leao: { nome: 'Leão', escala: 1.3, alvo: ['h', 1.3], cor: '#d9a441', claro: '#f4e0b0', esc: '#8a4a1e', Lb: 250, Db: 120, perna: 105, R: 70, ore: 'redonda', focinho: 'patch', nariz: '#5a2a1a', rabo: 'tufo', extra: ['juba', 'bigode'] },
        urso: { nome: 'Urso', escala: 1.55, alvo: ['h', 1.35], cor: '#8a5a32', claro: '#d9b27a', esc: '#e0a898', Lb: 255, Db: 165, perna: 85, R: 86, ore: 'redonda', focinho: 'patch', nariz: '#1a0f08', rabo: 'toco', extra: [] },
        elefante: { nome: 'Elefante', escala: 1.9, alvo: ['h', 3.0], cor: '#9aa3b2', claro: '#aab3c0', esc: '#c9a0a8', Lb: 290, Db: 180, perna: 115, R: 92, ore: 'grande', focinho: 'nenhum', nariz: '#7a8494', rabo: 'curvo', extra: ['tromba'] },
        girafa: { nome: 'Girafa', escala: 2.2, alvo: ['h', 4.8], cor: '#f2c14e', claro: '#f6d98a', esc: '#8a5a32', Lb: 200, Db: 100, perna: 235, R: 52, pesc: 250, ore: 'lado', focinho: 'longo', nariz: '#6a3a1a', rabo: 'curvo', marca: 'girafa', marcaCor: '#b8651e', extra: ['ossicone'] },
        raposa: { nome: 'Raposa', escala: .8, alvo: ['h', 0.6], cor: '#e07a2a', claro: '#fff4e0', esc: '#2a1f1a', Lb: 200, Db: 85, perna: 82, R: 74, ore: 'alta', focinho: 'patch', nariz: '#1b1b1f', rabo: 'volumoso', extra: ['bochecha'] },
        lobo: { nome: 'Lobo', escala: 1.15, alvo: ['h', 0.95], cor: '#8d939e', claro: '#d9dde4', esc: '#4a4f5a', Lb: 240, Db: 105, perna: 120, R: 72, ore: 'alta', focinho: 'patch', nariz: '#1b1b1f', rabo: 'volumoso', extra: ['bochecha'] },
        ovelha: { nome: 'Ovelha', escala: 1, alvo: ['h', 0.95], cor: '#f4f1ea', claro: '#3a3440', esc: '#3a3440', Lb: 220, Db: 140, perna: 72, R: 62, ore: 'lado', focinho: 'nenhum', nariz: '#1b1b1f', rabo: 'toco', extra: ['la'] },
    };
    // mede o desenho (caixa dos pixels) e devolve a escala que faz o bicho ter o tamanho real: 1000 px do desenho = 1,65 m × escala
    const mede = (draw, tipo, metros) => { const cv = document.createElement('canvas'); cv.width = 150; cv.height = 250; const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(.25, .25); draw(x, { t: 0 }); const d = x.getImageData(0, 0, 150, 250).data; let x0 = 150, x1 = -1, y0 = 250, y1 = -1; for (let i = 0; i < d.length; i += 4)
        if (d[i + 3] > 40) {
            const q = i / 4, xx = q % 150, yy = (q / 150) | 0;
            if (xx < x0)
                x0 = xx;
            if (xx > x1)
                x1 = xx;
            if (yy < y0)
                y0 = yy;
            if (yy > y1)
                y1 = yy;
        } const px = (tipo === 'w' ? x1 - x0 + 1 : y1 - y0 + 1) * 4; return px > 8 ? +(metros / (px / 1000 * 1.65)).toFixed(3) : 1; };
    const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return `#${[f(n >> 16 & 255), f(n >> 8 & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('')}`; };
    const olhoBoneco = (c, x, y, R, fa, lid) => {
        const rx = R * .125, ry = R * .18;
        if (['sono', 'dormindo', 'cansado', 'aliviado'].includes(fa) || lid < .3) {
            line(c, [[x - rx * 1.4, y], [x + rx * 1.4, y + 3]], 9, INK);
            return;
        }
        if (['contente', 'riso', 'sorriso', 'gargalhada', 'empolgado', 'apaixonado'].includes(fa)) {
            c.strokeStyle = INK;
            c.lineWidth = 9;
            c.lineCap = 'round';
            c.beginPath();
            c.arc(x, y + 6, rx * 1.4, 3.4, 6.1);
            c.stroke();
            return;
        }
        const big = ['susto', 'surpresa', 'euforia', 'grito', 'chocado'].includes(fa) ? 1.25 : 1;
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(x, y, rx * big, ry * big * lid, 0, 0, 7);
        c.fill();
        dot(c, x - rx * .35, y - ry * .45, Math.max(3, rx * .3), '#fff');
        if (['bravo', 'desconfiado', 'furioso'].includes(fa))
            line(c, [[x - rx * 2, y - ry * 1.9], [x + rx * 2, y - ry * 1.3]], 8, INK);
    };
    function desenha(c, o, id) {
        const E = ESP[id], t = o.t || 0, W = o.walk != null, wk = o.walk || 0, wa = W ? Math.min(1.6, o.walkAmp || 1) : 0, fa = o.face || 'neutro', lid = o.lid ?? 1;
        const bob = Math.sin(t * .14) * 3 - (W ? Math.abs(Math.sin(wk)) * 9 * wa : 0), cx = 270;
        const yB = 975 - E.perna + bob, yT = yB - E.Db, x0 = cx - E.Lb / 2, x1 = cx + E.Lb / 2, cy = (yB + yT) / 2; // corpo: barriga, costas, trás, frente
        c.save();
        // ---- pernas: bastões pretos grossos com sapatinho oval (como as do jovem) ----
        const perna = (hx, fase, longe) => {
            const sw = W ? Math.sin(wk + fase) * .42 * wa : 0, lev = W ? Math.max(0, Math.cos(wk + fase)) * 16 * wa : 0, hip = [hx, yB - E.Db * .25], pe = rot([hx + 2, 975 - 10], hip, sw);
            curva(c, hip, [hx + (pe[0] - hx) * .4, (hip[1] + pe[1]) / 2], [pe[0], pe[1] - lev], longe ? 24 : 27, longe ? '#2a2a32' : INK);
            c.fillStyle = longe ? '#2a2a32' : INK;
            c.beginPath();
            c.ellipse(pe[0] + 8, pe[1] - lev + 6, 33, 15, 0, 0, 7);
            c.fill();
        };
        const rot = (p, o2, a) => { const dx = p[0] - o2[0], dy = p[1] - o2[1], cs = Math.cos(a), sn = Math.sin(a); return [o2[0] + dx * cs - dy * sn, o2[1] + dx * sn + dy * cs]; };
        perna(x0 + .2 * E.Lb, Math.PI, true);
        perna(x1 - .2 * E.Lb, 0, true);
        // ---- rabo ----
        const rb = [x0 + (E.rabo === 'volumoso' ? 40 : 6), yT + E.Db * .3 + (E.rabo === 'volumoso' ? 14 : 0)];
        const trail = (pts, w, cor) => { curva(c, pts[0], pts[1], pts[2], w + 10, INK); curva(c, pts[0], pts[1], pts[2], w, cor); };
        const sw2 = Math.sin(t * .35) * 12;
        if (E.rabo === 'curvo')
            trail([rb, [rb[0] - 60, rb[1] - 20 + sw2 * .3], [rb[0] - 56, rb[1] - 80]], 14, E.cor);
        if (E.rabo === 'longo')
            trail([rb, [rb[0] - 90, rb[1] + 20], [rb[0] - 70 + sw2, rb[1] - 110]], 15, E.cor);
        if (E.rabo === 'tufo') {
            trail([rb, [rb[0] - 56, rb[1] + 50], [rb[0] - 50, rb[1] + 110]], 13, E.cor);
            blob(c, E.esc, () => c.ellipse(rb[0] - 50, rb[1] + 128, 20, 34, 0, 0, 7), 12);
        }
        if (E.rabo === 'peludo') {
            trail([rb, [rb[0] - 28, rb[1] + 60], [rb[0] - 30, rb[1] + 130]], 13, E.cor);
            blob(c, '#2a2428', () => c.ellipse(rb[0] - 30, rb[1] + 148, 19, 34, 0, 0, 7), 12);
        }
        if (E.rabo === 'toco')
            blob(c, E.cor, () => c.ellipse(rb[0] - 2, rb[1] - 4, 24, 22, 0, 0, 7), 12);
        if (E.rabo === 'cacho') {
            c.beginPath();
            for (let a = 0; a < 12; a += .3)
                c.lineTo(rb[0] - 4 - Math.cos(a) * a * 3.6, rb[1] - 6 + Math.sin(a) * a * 3.6);
            c.lineWidth = 17;
            c.strokeStyle = INK;
            c.lineCap = 'round';
            c.stroke();
            c.lineWidth = 8;
            c.strokeStyle = E.cor;
            c.stroke();
        }
        if (E.rabo === 'volumoso') {
            blob(c, E.cor, () => c.ellipse(rb[0] - 22, rb[1] - 10, 64, 28, -.4, 0, 7), 13);
            blob(c, '#ffffff', () => c.ellipse(rb[0] - 66, rb[1] - 32, 24, 20, -.4, 0, 7), 11);
        }
        if (E.rabo === 'crina')
            blob(c, E.esc, () => { c.moveTo(rb[0] + 8, rb[1] - 10); c.bezierCurveTo(rb[0] - 56, rb[1] + 4, rb[0] - 84, rb[1] + 90, rb[0] - 54, rb[1] + 170); c.bezierCurveTo(rb[0] - 40, rb[1] + 100, rb[0] - 10, rb[1] + 52, rb[0] + 14, rb[1] + 30); c.closePath(); }, 12);
        // ---- pescoço longo (girafa) e pescoço do cavalo/zebra ----
        const R = E.R * 1.32, rh = R * (E.hh || 1);
        const pesc = E.pesc || 0, hx = x1 - E.Lb * .02 + (pesc > 150 ? 12 : E.R * .3), hy = (pesc ? yT - pesc * .8 - E.R * 1.32 * (E.hh || 1) * .35 : yT - E.R * .45) + (pesc ? 0 : 0);
        if (pesc) { // pescoço: traço grosso de ponta redonda (sem quinas), do ombro até a cabeça
            const w0 = pesc > 150 ? 62 : 88, ox = x1 - E.Lb * .12, oy = yT + E.Db * .42, ex = hx, ey = hy + rh * .45, mx = (ox + ex) / 2 + (pesc > 150 ? -6 : 10), my = (oy + ey) / 2;
            if (E.extra && E.extra.includes('crina'))
                for (let i = 0; i < 6; i++) {
                    const k = i / 5;
                    blob(c, E.esc, () => c.arc(ox + (ex - ox) * k - w0 * .5 - 6, oy + (ey - oy) * k - 4, 17 - k * 4, 0, 7), 11);
                }
            curva(c, [ox, oy], [mx, my], [ex, ey], w0 + 13, INK);
            curva(c, [ox, oy], [mx, my], [ex, ey], w0, E.cor);
            if (E.marca === 'girafa')
                for (const k of [.3, .5, .72]) {
                    const qx = (1 - k) * (1 - k) * ox + 2 * k * (1 - k) * mx + k * k * ex, qy = (1 - k) * (1 - k) * oy + 2 * k * (1 - k) * my + k * k * ey;
                    blob(c, E.marcaCor, () => c.ellipse(qx + (k > .5 ? 6 : -6), qy, 15, 19, .3, 0, 7), 0);
                }
        }
        // ---- corpo ----
        const corpo = () => c.ellipse(cx, cy, E.Lb / 2, E.Db / 2, 0, 0, 7);
        if (E.extra && E.extra.includes('la'))
            for (let i = 0; i < 14; i++) {
                const a = i / 14 * Math.PI * 2;
                blob(c, E.cor, () => c.arc(cx + Math.cos(a) * E.Lb * .42, cy + Math.sin(a) * E.Db * .46, E.Db * .3, 0, 7), 12);
            }
        if (E.extra && E.extra.includes('giba'))
            blob(c, E.cor, () => c.ellipse(x1 - E.Lb * .25, yT + 6, 60, 46, .2, 0, 7), 13);
        blob(c, E.cor, corpo, 13);
        c.save();
        c.beginPath();
        corpo();
        c.clip();
        const mc = E.marcaCor || '#2a2428';
        if (E.marca === 'manchas')
            for (const [px, py, rx, ry, a] of [[x0 + .25 * E.Lb, yT + .3 * E.Db, 46, 36, .3], [x0 + .62 * E.Lb, yT + .62 * E.Db, 40, 50, -.2], [x1 - .1 * E.Lb, yT + .3 * E.Db, 24, 30, .4]])
                blob(c, mc, () => c.ellipse(px, py, rx, ry, a, 0, 7), 0);
        if (E.marca === 'listras')
            for (let i = 0; i < (id === 'zebra' ? 9 : 5); i++) {
                const px = x0 + .1 * E.Lb + i * E.Lb * (id === 'zebra' ? .1 : .18);
                curva(c, [px, yT - 4], [px + 10, cy], [px - 2, yB + 4], id === 'zebra' ? 13 : 9, mc);
            }
        if (E.marca === 'girafa')
            for (const [px, py, r] of [[x0 + .22 * E.Lb, yT + .3 * E.Db, 20], [x0 + .52 * E.Lb, yT + .28 * E.Db, 24], [x0 + .74 * E.Lb, yT + .6 * E.Db, 18], [x0 + .36 * E.Lb, yB - .22 * E.Db, 22]])
                blob(c, mc, () => c.ellipse(px, py, r, r * .85, .3, 0, 7), 0);
        c.restore();
        c.beginPath();
        corpo();
        c.lineWidth = 13;
        c.strokeStyle = INK;
        c.lineJoin = 'round';
        c.stroke();
        if (E.extra && E.extra.includes('teta')) {
            blob(c, '#f0a8b0', () => c.ellipse(x0 + .3 * E.Lb, yB + 8, 40, 22, 0, 0, 7), 11);
        }
        perna(x0 + .12 * E.Lb, 0, false);
        perna(x1 - .1 * E.Lb, Math.PI, false); // pernas de perto, por cima do corpo
        // ---- cabeça de frente (como o jovem) ----
        const aberta = ['riso', 'grito', 'euforia', 'surpresa', 'gargalhada', 'chocado', 'furioso'].includes(fa);
        if (E.extra && E.extra.includes('juba')) {
            blob(c, '#8a4a1e', () => c.arc(hx, hy, R * 1.5, 0, 7), 14);
            for (let i = 0; i < 12; i++) {
                const a = i / 12 * Math.PI * 2;
                blob(c, '#8a4a1e', () => c.arc(hx + Math.cos(a) * R * 1.45, hy + Math.sin(a) * R * 1.45, R * .3, 0, 7), 0);
            }
        }
        if (E.ore === 'grande')
            for (const d of [-1, 1]) {
                blob(c, E.cor, () => c.ellipse(hx + d * R * 1.05, hy + R * .05, R * .55, R * .9, d * .15, 0, 7), 14);
                blob(c, E.esc, () => c.ellipse(hx + d * R * 1.05, hy + R * .08, R * .32, R * .62, d * .15, 0, 7), 0);
            }
        if (E.extra && (E.extra.includes('chifre') || E.extra.includes('chifreG'))) {
            const g = E.extra.includes('chifreG');
            for (const d of [-1, 1]) {
                const bx = hx + d * R * .6, by = hy - rh * .7;
                c.beginPath();
                c.moveTo(bx, by);
                c.quadraticCurveTo(bx + d * (g ? 80 : 30), by - (g ? 10 : 30), bx + d * (g ? 62 : 36), by - (g ? 90 : 62));
                c.lineWidth = g ? 24 : 20;
                c.lineCap = 'round';
                c.strokeStyle = INK;
                c.stroke();
                c.lineWidth = g ? 11 : 9;
                c.strokeStyle = '#f1e6c8';
                c.stroke();
            }
        }
        const orelha = () => {
            if (E.ore === 'ponta' || E.ore === 'alta')
                for (const d of [-1, 1]) {
                    const h = E.ore === 'alta' ? 1.1 : .8, ox = hx + d * R * .55;
                    blob(c, E.cor, () => { c.moveTo(ox - d * R * .3, hy - rh * .55); c.lineTo(ox + d * R * .12, hy - rh * (1 + h * .55)); c.lineTo(ox + d * R * .34, hy - rh * .4); c.closePath(); }, 13);
                    blob(c, E.ore === 'alta' ? E.esc : E.esc, () => { c.moveTo(ox - d * R * .14, hy - rh * .62); c.lineTo(ox + d * R * .12, hy - rh * (.95 + h * .45)); c.lineTo(ox + d * R * .22, hy - rh * .5); c.closePath(); }, 0);
                }
            if (E.ore === 'redonda')
                for (const d of [-1, 1]) {
                    blob(c, E.cor, () => c.arc(hx + d * R * .68, hy - rh * .72, R * .3, 0, 7), 12);
                    blob(c, E.ore === 'redonda' && id === 'urso' ? E.esc : '#8a4a1e', () => c.arc(hx + d * R * .68, hy - rh * .72, R * .15, 0, 7), 0);
                }
            if (E.ore === 'caida')
                for (const d of [-1, 1])
                    blob(c, E.esc, () => { c.moveTo(hx + d * R * .5, hy - rh * .7); c.quadraticCurveTo(hx + d * R * 1.22, hy - rh * .5, hx + d * R * 1.02, hy + rh * .5); c.quadraticCurveTo(hx + d * R * .62, hy + rh * .1, hx + d * R * .62, hy - rh * .55); c.closePath(); }, 13);
            if (E.ore === 'lado')
                for (const d of [-1, 1])
                    blob(c, id === 'vaca' ? '#2a2428' : E.esc, () => c.ellipse(hx + d * R * 1.0, hy - rh * .4, R * .45, R * .2, d * -.4, 0, 7), 12);
        };
        orelha();
        if (E.extra && E.extra.includes('ossicone'))
            for (const d of [-1, 1]) {
                const ox = hx + d * R * .4;
                line(c, [[ox, hy - rh * .85], [ox, hy - rh * 1.5]], 14, INK);
                line(c, [[ox, hy - rh * .85], [ox, hy - rh * 1.5]], 6, E.cor);
                dot(c, ox, hy - rh * 1.58, 13, E.esc);
            }
        blob(c, E.cor, () => c.ellipse(hx, hy, R, rh, 0, 0, 7), 13); // a cabeça
        if (E.marca === 'manchas')
            blob(c, mc, () => c.ellipse(hx - R * .45, hy - rh * .4, R * .32, rh * .38, .4, 0, 7), 0);
        if (E.extra && E.extra.includes('crina'))
            for (const d of [-1, 0, 1])
                blob(c, E.esc, () => c.ellipse(hx + d * R * .3, hy - rh * .9, R * .2, R * .16, 0, 0, 7), 11);
        if (E.extra && E.extra.includes('listrasTesta'))
            for (const d of [-1, 0, 1])
                curva(c, [hx + d * R * .28, hy - rh * .95], [hx + d * R * .3, hy - rh * .72], [hx + d * R * .22, hy - rh * .5], id === 'zebra' ? 11 : 8, id === 'zebra' ? '#1b1b1f' : E.marcaCor);
        if (E.extra && E.extra.includes('bochecha'))
            for (const d of [-1, 1])
                blob(c, '#ffffff', () => { c.moveTo(hx + d * R * .95, hy + rh * .1); c.lineTo(hx + d * R * .2, hy + rh * .35); c.lineTo(hx + d * R * .7, hy + rh * .82); c.closePath(); }, 0);
        if (E.extra && E.extra.includes('la')) {
            for (let i = 0; i < 7; i++) {
                const a = Math.PI + i / 6 * Math.PI;
                blob(c, E.cor, () => c.arc(hx + Math.cos(a) * R * .75, hy - rh * .25 + Math.sin(a) * R * .4, R * .3, 0, 7), 11);
            }
            blob(c, E.claro, () => c.ellipse(hx, hy + rh * .22, R * .62, rh * .62, 0, 0, 7), 12);
        }
        // focinho
        const fy = hy + rh * .34;
        if (E.focinho === 'patch') {
            blob(c, E.claro, () => c.ellipse(hx, fy, R * .52, rh * .4, 0, 0, 7), 12);
            blob(c, E.nariz, () => c.ellipse(hx, fy - rh * .2, R * .15, rh * .1, 0, 0, 7), 6);
        }
        if (E.focinho === 'disco') {
            blob(c, E.claro, () => c.ellipse(hx, fy + 4, R * .55, rh * .38, 0, 0, 7), 12);
            for (const d of [-1, 1])
                blob(c, E.nariz, () => c.ellipse(hx + d * R * .17, fy + 2, R * .09, rh * .13, 0, 0, 7), 0);
        }
        if (E.focinho === 'vaca') {
            blob(c, E.claro, () => c.ellipse(hx, fy + 8, R * .62, rh * .4, 0, 0, 7), 12);
            for (const d of [-1, 1])
                blob(c, E.nariz, () => c.ellipse(hx + d * R * .2, fy + 6, R * .09, rh * .1, 0, 0, 7), 0);
        }
        if (E.focinho === 'longo') {
            blob(c, E.claro, () => c.ellipse(hx, hy + rh * .55, R * .62, rh * .34, 0, 0, 7), 12);
            for (const d of [-1, 1])
                blob(c, E.nariz, () => c.ellipse(hx + d * R * .2, hy + rh * .55, R * .08, rh * .07, 0, 0, 7), 0);
        }
        // tromba (elefante): sai do meio do rosto e cai, curvando para a frente
        if (E.extra && E.extra.includes('tromba')) {
            curva(c, [hx, hy + rh * .1], [hx + R * .1, hy + rh * 1.1], [hx + R * .65, hy + rh * 1.55], R * .62 + 12, INK);
            curva(c, [hx, hy + rh * .1], [hx + R * .1, hy + rh * 1.1], [hx + R * .65, hy + rh * 1.55], R * .62, E.cor);
            for (const k of [.45, .7, .95])
                line(c, [[hx - R * .22 + k * R * .3, hy + rh * (.1 + k * 1.1)], [hx + R * .2 + k * R * .3, hy + rh * (.12 + k * 1.1)]], 5, E.esc === '#c9a0a8' ? '#7a8494' : E.esc);
        }
        // olhos (pretos, ovais, com brilho), boca de risquinho, bigodes
        olhoBoneco(c, hx - R * .36, hy - rh * .12, R, fa, lid);
        olhoBoneco(c, hx + R * .36, hy - rh * .12, R, fa, lid);
        const my = E.focinho === 'longo' ? hy + rh * .72 : E.focinho === 'nenhum' && !(E.extra && E.extra.includes('la')) ? hy + rh * .5 : fy + rh * .16;
        if (aberta)
            blob(c, '#5a1a2a', () => c.ellipse(hx, my + 4, R * .16, rh * .12, 0, 0, 7), 8);
        else if (['contente', 'sorriso', 'riso'].includes(fa))
            curva(c, [hx - R * .18, my - 2], [hx, my + 14], [hx + R * .18, my - 2], 8, INK);
        else if (!(E.extra && E.extra.includes('tromba')))
            line(c, [[hx - R * .13, my], [hx + R * .13, my]], 9, INK);
        if (E.extra && E.extra.includes('bigode'))
            for (const d of [-1, 1])
                for (const dy of [-6, 8])
                    line(c, [[hx + d * R * .4, fy + dy], [hx + d * R * .95, fy + dy + d * 10]], 4, 'rgba(255,255,255,.9)');
        c.restore();
    }
    for (const id of Object.keys(ESP)) {
        const E = ESP[id], dr = (c, o) => desenha(c, o || {}, id);
        CHARS[id] = { ...(CHARS[id] || {}), nome: E.nome, escala: mede(dr, E.alvo[0], E.alvo[1]), vivo: true, draw: dr, o: {} };
    }
    window.ANIMAIS_QUAD = Object.keys(ESP);
    window.ANIMAIS_UTIL = { olhoBoneco, shade, mede };
})();
