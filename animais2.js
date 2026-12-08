"use strict";
// animais2.ts — os outros bichos (do mar, aves, répteis, roedores, fantasia) no traço do personagem jovem: formas redondas e simples com contorno preto,
// olhos pretos ovais com brilho, boca de risquinho e perninhas pretas grossas com sapatinho oval. Sem quinas: tudo de ponta redonda.
// Espaço 600x1000, chão em y=975, de lado e virado para a direita. O tamanho real de cada um (alvo) define a escala automaticamente.
(() => {
    const U = window.ANIMAIS_UTIL, OL = (c, x, y, R, o) => U.olhoBoneco(c, x, y, R, (o && o.face) || 'neutro', (o && o.lid) ?? 1);
    const E = (c, x, y, rx, ry, cor, rot = 0, lw = 13) => blob(c, cor, () => c.ellipse(x, y, rx, ry, rot, 0, 7), lw);
    const Cc = (c, x, y, r, cor, lw = 13) => blob(c, cor, () => c.arc(x, y, r, 0, 7), lw);
    const T = (c, a, q, b, w, cor) => { curva(c, a, q, b, w + 12, INK); curva(c, a, q, b, w, cor); }; // traço grosso de ponta redonda com contorno
    const boca = (c, x, y, w, o) => { const f = (o && o.face) || 'neutro'; if (['contente', 'sorriso', 'riso'].includes(f))
        curva(c, [x - w, y], [x, y + w * .7], [x + w, y], 8, INK);
    else
        line(c, [[x - w, y], [x + w, y]], 9, INK); };
    const pe = (c, x, yTop, w = 26, cor = INK, longe = false) => { const k = longe ? '#2a2a32' : cor; curva(c, [x, yTop], [x + 3, (yTop + 970) / 2], [x + 2, 962], w, k); c.fillStyle = k; c.beginPath(); c.ellipse(x + 8, 968, w * 1.2, w * .5, 0, 0, 7); c.fill(); };
    const R2 = (c, x, y, w, h, cor, r = 30) => blob(c, cor, () => c.roundRect(x, y, w, h, r), 13);
    const D = {
        polvo: { nome: 'Polvo', alvo: ['h', .8], draw: (c, o) => {
                const t = o.t || 0;
                for (const [x, ex, ey, k] of [[205, 105, 940, 0], [240, 180, 960, 1], [275, 255, 965, 2], [325, 345, 965, 3], [360, 425, 960, 4], [395, 500, 935, 5]])
                    T(c, [x, 640], [x + (ex - x) * .3 + Math.sin(t * .1 + k) * 14, 800], [ex, ey], 42, '#b05ad6');
                Cc(c, 300, 540, 160, '#b05ad6');
                for (const [x, y, r] of [[230, 470, 14], [330, 450, 18], [375, 520, 11]])
                    Cc(c, x, y, r, '#d99bf0', 0);
                OL(c, 252, 560, 160, o);
                OL(c, 348, 560, 160, o);
                boca(c, 300, 628, 24, o);
            } },
        baleia: { nome: 'Baleia', alvo: ['w', 7], draw: (c, o) => {
                E(c, 70, 700, 56, 30, '#34578a', -.7);
                E(c, 70, 850, 56, 30, '#34578a', .7);
                E(c, 120, 775, 90, 48, '#34578a');
                E(c, 290, 780, 250, 140, '#4a73ad');
                c.save();
                c.beginPath();
                c.ellipse(290, 780, 250, 140, 0, 0, 7);
                c.clip();
                E(c, 320, 900, 270, 80, '#d9e6f4', 0, 0);
                c.restore();
                c.beginPath();
                c.ellipse(290, 780, 250, 140, 0, 0, 7);
                c.lineWidth = 13;
                c.strokeStyle = INK;
                c.stroke();
                E(c, 330, 880, 70, 28, '#34578a', .5);
                OL(c, 470, 745, 150, o);
                curva(c, [560, 800], [500, 835], [410, 815], 9, INK);
                for (const [x, y] of [[400, 630], [440, 610], [480, 630]])
                    line(c, [[x, y + 30], [x, y]], 12, '#9fd8ff');
            } },
        tubarao: { nome: 'Tubarão', alvo: ['w', 3.4], draw: (c, o) => {
                E(c, 55, 690, 40, 62, '#5a7898', .5);
                E(c, 55, 840, 40, 62, '#5a7898', -.5);
                E(c, 330, 690, 52, 80, '#5a7898', .15);
                E(c, 300, 770, 255, 92, '#6b86a8');
                c.save();
                c.beginPath();
                c.ellipse(300, 770, 255, 92, 0, 0, 7);
                c.clip();
                E(c, 330, 860, 270, 60, '#e8eef6', 0, 0);
                c.restore();
                c.beginPath();
                c.ellipse(300, 770, 255, 92, 0, 0, 7);
                c.lineWidth = 13;
                c.strokeStyle = INK;
                c.stroke();
                E(c, 350, 850, 56, 24, '#5a7898', .6);
                OL(c, 480, 748, 120, o);
                line(c, [[430, 790], [545, 790]], 9, INK);
                for (const x of [455, 490, 525])
                    blob(c, '#fff', () => { c.moveTo(x - 9, 790); c.lineTo(x, 806); c.lineTo(x + 9, 790); c.closePath(); }, 5);
                for (const x of [378, 395, 412])
                    line(c, [[x, 745], [x - 8, 790]], 5, '#3f5a7a');
            } },
        golfinho: { nome: 'Golfinho', alvo: ['w', 2.3], draw: (c, o) => {
                E(c, 65, 690, 42, 24, '#4f7fb8', -.6);
                E(c, 65, 790, 42, 24, '#4f7fb8', .6);
                E(c, 110, 740, 70, 36, '#4f7fb8', -.1);
                E(c, 290, 680, 36, 62, '#4f7fb8', .2);
                E(c, 300, 745, 235, 84, '#6a9ad6', -.06);
                E(c, 548, 768, 64, 24, '#6a9ad6', .08);
                c.save();
                c.beginPath();
                c.ellipse(300, 745, 235, 84, -.06, 0, 7);
                c.clip();
                E(c, 330, 820, 250, 50, '#e8f0fa', 0, 0);
                c.restore();
                E(c, 350, 820, 60, 22, '#4f7fb8', .6);
                OL(c, 470, 722, 120, o);
                line(c, [[500, 776], [585, 778]], 8, INK);
            } },
        caranguejo: { nome: 'Caranguejo', alvo: ['w', .35], draw: (c, o) => {
                for (const d of [-1, 1]) {
                    for (const k of [0, 1, 2])
                        line(c, [[300 + d * 130, 840 + k * 18], [300 + d * (190 + k * 10), 920 + k * 12], [300 + d * (210 + k * 8), 972]], 18, INK);
                    T(c, [300 + d * 150, 790], [300 + d * 200, 740], [300 + d * 195, 670], 28, '#e0452e');
                    Cc(c, 300 + d * 195, 640, 52, '#e0452e');
                    line(c, [[300 + d * 195, 640], [300 + d * 195 + d * 8, 596]], 10, INK);
                }
                E(c, 300, 805, 195, 110, '#e0452e');
                for (const d of [-1, 1]) {
                    line(c, [[300 + d * 40, 720], [300 + d * 44, 670]], 12, INK);
                }
                OL(c, 262, 668, 100, o);
                OL(c, 338, 668, 100, o);
                boca(c, 300, 840, 30, o);
            } },
        'agua-viva': { nome: 'Água-viva', alvo: ['h', .5], draw: (c, o) => {
                const t = o.t || 0;
                for (const [x, k] of [[190, 0], [245, 1], [300, 2], [355, 3], [410, 4]])
                    T(c, [x, 480], [x + Math.sin(t * .12 + k) * 26, 620], [x + Math.sin(t * .12 + k + 1.4) * 22, 790], 20, '#e88ad6');
                blob(c, '#f4a6e8', () => { c.moveTo(120, 480); c.bezierCurveTo(110, 250, 490, 250, 480, 480); c.bezierCurveTo(430, 440, 370, 520, 300, 470); c.bezierCurveTo(230, 520, 170, 440, 120, 480); c.closePath(); }, 13);
                E(c, 230, 340, 60, 30, '#fbd0f4', -.3, 0);
                OL(c, 250, 420, 150, o);
                OL(c, 350, 420, 150, o);
                boca(c, 300, 460, 20, o);
            } },
        'estrela-do-mar': { nome: 'Estrela-do-mar', alvo: ['w', .35], draw: (c, o) => {
                const pts = [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 100 : 215; return [300 + Math.cos(a) * k, 850 + Math.sin(a) * k * .82]; });
                c.beginPath();
                pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
                c.closePath();
                c.fillStyle = '#f08a2a';
                c.fill();
                c.lineWidth = 30;
                c.lineJoin = 'round';
                c.strokeStyle = '#f08a2a';
                c.stroke();
                c.lineWidth = 13 + 30;
                c.strokeStyle = INK;
                c.globalCompositeOperation = 'destination-over';
                c.stroke();
                c.globalCompositeOperation = 'source-over';
                for (const [x, y] of [[300, 740], [225, 820], [375, 820], [180, 800], [420, 800]])
                    Cc(c, x, y, 11, '#ffd08a', 0);
                OL(c, 268, 850, 130, o);
                OL(c, 332, 850, 130, o);
                boca(c, 300, 905, 22, o);
            } },
        coruja: { nome: 'Coruja', alvo: ['h', .45], draw: (c, o) => {
                pe(c, 262, 930, 20, '#f2a22e');
                pe(c, 340, 930, 20, '#f2a22e');
                E(c, 300, 780, 135, 185, '#9a6a3a');
                E(c, 300, 820, 90, 135, '#e8d3a8', 0, 0);
                for (const d of [-1, 1])
                    E(c, 300 + d * 135, 770, 40, 125, '#7a4a22', d * .12);
                E(c, 205, 480, 28, 52, '#7a4a22', -.3);
                E(c, 395, 480, 28, 52, '#7a4a22', .3);
                Cc(c, 300, 560, 125, '#9a6a3a');
                Cc(c, 245, 560, 52, '#fff3d0');
                Cc(c, 355, 560, 52, '#fff3d0');
                OL(c, 245, 560, 110, o);
                OL(c, 355, 560, 110, o);
                blob(c, '#f2a22e', () => { c.moveTo(285, 600); c.quadraticCurveTo(300, 640, 315, 600); c.quadraticCurveTo(300, 590, 285, 600); }, 9);
            } },
        pinguim: { nome: 'Pinguim', alvo: ['h', .9], draw: (c, o) => {
                for (const x of [250, 350]) {
                    E(c, x, 962, 38, 14, '#f2a22e', 0, 11);
                }
                for (const d of [-1, 1])
                    E(c, 300 + d * 128, 740, 34, 108, '#2a2d3a', d * .2);
                E(c, 300, 780, 128, 190, '#2a2d3a');
                E(c, 305, 800, 90, 150, '#ffffff', 0, 0);
                Cc(c, 300, 560, 108, '#2a2d3a');
                E(c, 312, 585, 74, 62, '#ffffff', 0, 0);
                OL(c, 280, 575, 100, o);
                OL(c, 345, 575, 100, o);
                blob(c, '#f2a22e', () => { c.moveTo(290, 618); c.quadraticCurveTo(320, 650, 350, 618); c.quadraticCurveTo(320, 606, 290, 618); }, 9);
            } },
        macaco: { nome: 'Macaco', alvo: ['h', .9], draw: (c, o) => {
                T(c, [215, 830], [110, 880], [100, 740], 24, '#8a5a32');
                pe(c, 255, 880, 26, INK, true);
                pe(c, 335, 880, 26);
                E(c, 300, 760, 92, 140, '#8a5a32');
                E(c, 305, 790, 58, 96, '#e8c9a0', 0, 0);
                curva(c, [225, 700], [150, 780], [160, 860], 26, INK);
                Cc(c, 160, 872, 20, INK, 0);
                curva(c, [375, 700], [450, 780], [440, 860], 26, INK);
                Cc(c, 440, 872, 20, INK, 0);
                Cc(c, 205, 560, 36, '#8a5a32');
                Cc(c, 205, 560, 20, '#e8c9a0', 0);
                Cc(c, 395, 560, 36, '#8a5a32');
                Cc(c, 395, 560, 20, '#e8c9a0', 0);
                Cc(c, 300, 560, 108, '#8a5a32');
                E(c, 300, 590, 74, 60, '#e8c9a0', 0, 12);
                OL(c, 262, 560, 100, o);
                OL(c, 338, 560, 100, o);
                boca(c, 300, 618, 20, o);
            } },
        jacare: { nome: 'Jacaré', alvo: ['w', 3.2], draw: (c, o) => {
                T(c, [120, 895], [50, 890], [25, 830], 56, '#4f9a3a');
                pe(c, 170, 930, 32, INK, true);
                pe(c, 300, 930, 32, INK, true);
                E(c, 235, 890, 215, 64, '#4f9a3a');
                E(c, 250, 928, 175, 26, '#cfe6a0', 0, 0);
                for (const x of [150, 205, 260, 315])
                    Cc(c, x, 836, 15, '#3a7a2a', 11);
                pe(c, 130, 935, 34);
                pe(c, 330, 935, 34);
                E(c, 440, 850, 120, 96, '#4f9a3a');
                for (const x of [395, 485])
                    Cc(c, x, 768, 34, '#4f9a3a');
                OL(c, 395, 768, 110, o);
                OL(c, 485, 768, 110, o);
                E(c, 440, 895, 92, 50, '#8fd68f', 0, 12);
                for (const x of [415, 465])
                    Cc(c, x, 880, 6, '#1b2a48', 0);
                if (((o && o.face) || 'neutro') === 'neutro') {
                    line(c, [[370, 920], [510, 920]], 9, INK);
                    for (const x of [395, 440, 485])
                        blob(c, '#fff', () => { c.moveTo(x - 7, 920); c.lineTo(x, 936); c.lineTo(x + 7, 920); c.closePath(); }, 4);
                }
                else
                    boca(c, 440, 920, 60, o);
            } },
        dragao: { nome: 'Dragão', alvo: ['h', 1.6], draw: (c, o) => {
                E(c, 200, 590, 56, 96, '#8a5ac9', -.5);
                E(c, 150, 690, 46, 80, '#8a5ac9', -.9);
                T(c, [190, 840], [80, 910], [40, 800], 44, '#4fb06a');
                Cc(c, 36, 780, 24, '#f2c14e', 11);
                for (const y of [640, 690, 740])
                    Cc(c, 185 - (y - 640) * .12, y, 13, '#f2c14e', 9);
                pe(c, 245, 905, 30, INK, true);
                pe(c, 350, 905, 30);
                E(c, 300, 760, 125, 160, '#4fb06a');
                E(c, 312, 800, 80, 112, '#f2e19a', 0, 0);
                curva(c, [215, 720], [160, 790], [170, 850], 24, INK);
                Cc(c, 170, 860, 18, INK, 0);
                curva(c, [385, 720], [440, 790], [430, 850], 24, INK);
                Cc(c, 430, 860, 18, INK, 0);
                for (const d of [-1, 1])
                    E(c, 300 + d * 78, 400, 20, 46, '#f2c14e', d * .35, 11);
                Cc(c, 300, 520, 128, '#4fb06a');
                E(c, 300, 585, 72, 50, '#8fd68f', 0, 12);
                for (const d of [-1, 1])
                    Cc(c, 300 + d * 24, 580, 6, '#1b2a48', 0);
                OL(c, 255, 505, 128, o);
                OL(c, 345, 505, 128, o);
                if (((o && o.face) || 'neutro') === 'neutro') {
                    line(c, [[262, 620], [338, 620]], 9, INK);
                    for (const x of [275, 325])
                        blob(c, '#fff', () => { c.moveTo(x - 6, 620); c.lineTo(x, 634); c.lineTo(x + 6, 620); c.closePath(); }, 4);
                }
                else
                    boca(c, 300, 622, 38, o);
            } },
        monstro: { nome: 'Monstro', alvo: ['h', 2.2], draw: (c, o) => {
                curva(c, [140, 720], [60, 790], [60, 880], 34, INK);
                Cc(c, 58, 890, 24, INK, 0);
                curva(c, [460, 720], [540, 790], [540, 880], 34, INK);
                Cc(c, 542, 890, 24, INK, 0);
                pe(c, 230, 920, 34);
                pe(c, 370, 920, 34);
                E(c, 300, 740, 195, 225, '#7a5ac9');
                for (const d of [-1, 1])
                    E(c, 300 + d * 100, 530, 30, 60, '#f2c14e', d * .5, 12);
                for (const [x, y, r] of [[180, 690, 16], [430, 680, 20], [165, 800, 12]])
                    Cc(c, x, y, r, '#a98af0', 0);
                OL(c, 300, 640, 250, o);
                blob(c, '#3a1030', () => c.ellipse(300, 780, 80, 46, 0, 0, 7), 11);
                for (const x of [250, 285, 320, 355])
                    blob(c, '#fff', () => { c.moveTo(x - 10, 745); c.quadraticCurveTo(x, 776, x + 10, 745); c.closePath(); }, 4);
            } },
        robo: { nome: 'Robô', alvo: ['h', 1.7], draw: (c, o) => {
                pe(c, 250, 880, 28);
                pe(c, 350, 880, 28);
                curva(c, [205, 650], [140, 740], [150, 830], 26, INK);
                Cc(c, 150, 840, 20, INK, 0);
                curva(c, [395, 650], [460, 740], [450, 830], 26, INK);
                Cc(c, 450, 840, 20, INK, 0);
                R2(c, 205, 600, 190, 280, '#aab4c0', 36);
                R2(c, 235, 630, 130, 90, '#cfd6e0', 22);
                Cc(c, 262, 800, 20, '#d6403a', 11);
                Cc(c, 338, 800, 20, '#3fe08a', 11);
                line(c, [[300, 460], [300, 395]], 12, INK);
                Cc(c, 300, 385, 22, '#d6403a', 11);
                R2(c, 215, 460, 170, 140, '#cfd6e0', 40);
                E(c, 205, 535, 14, 32, '#8a93a4', 0, 11);
                E(c, 395, 535, 14, 32, '#8a93a4', 0, 11);
                OL(c, 262, 525, 130, o);
                OL(c, 338, 525, 130, o);
                boca(c, 300, 575, 22, o);
            } },
        'vaga-lume': { nome: 'Vaga-lume', alvo: ['w', .04], extra: { voa: true }, draw: (c, o) => { for (const x of [250, 310, 360])
                curva(c, [x, 760], [x - 4, 800], [x - 8, 830], 9, INK); E(c, 190, 720, 100, 76, '#ffe66a'); Cc(c, 190, 720, 66, '#fff7b0', 0); E(c, 320, 710, 92, 68, '#4a3a2c'); E(c, 295, 620, 70, 34, '#cfe3f2', -.6); E(c, 345, 616, 64, 28, '#cfe3f2', -.9); Cc(c, 420, 690, 56, '#4a3a2c'); line(c, [[440, 640], [480, 590]], 8, INK); line(c, [[425, 638], [450, 584]], 8, INK); OL(c, 424, 688, 90, o); boca(c, 430, 725, 12, o); } },
        coelho: { nome: 'Coelho', alvo: ['h', .55], draw: (c, o) => {
                Cc(c, 140, 850, 36, '#ffffff');
                pe(c, 215, 910, 30, INK, true);
                E(c, 245, 835, 130, 98, '#f2f0f0');
                pe(c, 205, 905, 30);
                pe(c, 320, 905, 28);
                E(c, 350, 395, 34, 112, '#f2f0f0', .14);
                E(c, 350, 400, 16, 82, '#f0a8b0', .14, 0);
                E(c, 438, 395, 34, 112, '#f2f0f0', -.14);
                E(c, 438, 400, 16, 82, '#f0a8b0', -.14, 0);
                Cc(c, 394, 640, 118, '#f2f0f0');
                OL(c, 354, 626, 118, o);
                OL(c, 434, 626, 118, o);
                E(c, 394, 676, 16, 12, '#f0a8b0', 0, 8);
                line(c, [[394, 688], [394, 706]], 7, INK);
                curva(c, [372, 708], [394, 722], [416, 708], 7, INK);
                blob(c, '#fff', () => c.roundRect(384, 714, 11, 18, 3), 5);
                blob(c, '#fff', () => c.roundRect(396, 714, 11, 18, 3), 5);
                for (const d of [-1, 1])
                    for (const dy of [0, 14])
                        line(c, [[394 + d * 40, 690 + dy], [394 + d * 96, 684 + dy * 1.6]], 4, 'rgba(60,60,60,.7)');
            } },
        rato: { nome: 'Rato', alvo: ['h', .16], draw: (c, o) => { T(c, [160, 880], [70, 900], [60, 820], 12, '#e0a8b0'); pe(c, 230, 920, 22, INK, true); pe(c, 310, 920, 22); E(c, 260, 860, 120, 68, '#9a9aa6'); Cc(c, 375, 790, 22, '#f0a8b0', 12); Cc(c, 440, 800, 24, '#f0a8b0', 12); Cc(c, 400, 830, 78, '#9a9aa6'); E(c, 470, 850, 46, 30, '#b8b8c4', .1, 12); Cc(c, 512, 846, 9, '#f0a8b0', 6); OL(c, 410, 815, 90, o); boca(c, 450, 880, 12, o); } },
        sapo: { nome: 'Sapo', alvo: ['h', .15], draw: (c, o) => { pe(c, 210, 900, 30, '#3f8a4a', true); pe(c, 380, 900, 30, '#3f8a4a'); E(c, 290, 870, 160, 100, '#4fa85a'); E(c, 300, 900, 110, 60, '#cfe6a0', 0, 0); for (const x of [250, 350])
                Cc(c, x, 770, 50, '#4fa85a'); OL(c, 250, 770, 90, o); OL(c, 350, 770, 90, o); curva(c, [200, 850], [300, 905], [400, 850], 10, INK); } },
        tartaruga: { nome: 'Tartaruga', alvo: ['w', .9], draw: (c, o) => {
                T(c, [130, 900], [90, 920], [70, 900], 22, '#7aa86a');
                for (const x of [190, 360])
                    pe(c, x, 925, 34, INK, true);
                for (const x of [230, 400])
                    pe(c, x, 930, 36);
                Cc(c, 470, 850, 62, '#7aa86a');
                OL(c, 478, 842, 80, o);
                boca(c, 492, 880, 14, o);
                blob(c, '#4f8a4a', () => { c.moveTo(105, 930); c.bezierCurveTo(105, 640, 470, 640, 470, 930); c.closePath(); }, 14);
                for (const [x, y] of [[200, 800], [290, 770], [380, 800], [245, 870], [335, 870]])
                    blob(c, '#6fae5c', () => { c.moveTo(x - 36, y); c.lineTo(x - 18, y - 28); c.lineTo(x + 18, y - 28); c.lineTo(x + 36, y); c.lineTo(x + 18, y + 28); c.lineTo(x - 18, y + 28); c.closePath(); }, 8);
            } },
        galinha: { nome: 'Galinha', alvo: ['h', .55], draw: (c, o) => {
                for (const [x, y, r] of [[100, 770, 40], [130, 735, 44], [160, 780, 40]])
                    E(c, x, y, r * .5, r, '#e8e4dc', -.5, 12);
                pe(c, 280, 900, 22, INK, true);
                pe(c, 340, 900, 22);
                E(c, 290, 800, 135, 110, '#f6f2ea');
                E(c, 260, 810, 70, 50, '#e8e2d4', .3, 11);
                pe(c, 300, 905, 24);
                for (const [x, y] of [[372, 560], [398, 548], [424, 560]])
                    Cc(c, x, y, 18, '#d6403a', 11);
                Cc(c, 395, 625, 74, '#f6f2ea');
                blob(c, '#d6403a', () => c.ellipse(430, 690, 14, 26, 0, 0, 7), 9);
                blob(c, '#f2a22e', () => { c.moveTo(450, 628); c.quadraticCurveTo(500, 650, 450, 672); c.quadraticCurveTo(468, 650, 450, 628); }, 9);
                OL(c, 405, 610, 90, o);
            } },
        pato: { nome: 'Pato', alvo: ['h', .55], draw: (c, o) => { pe(c, 250, 900, 22, '#f2a22e', true); E(c, 290, 810, 140, 92, '#f2d03a'); E(c, 250, 810, 70, 44, '#e0b82a', .3, 11); T(c, [150, 780], [110, 740], [105, 700], 20, '#f2d03a'); pe(c, 330, 890, 24, '#f2a22e'); Cc(c, 395, 650, 70, '#f2d03a'); blob(c, '#f2a22e', () => c.ellipse(468, 680, 46, 17, .08, 0, 7), 10); OL(c, 400, 635, 90, o); boca(c, 440, 700, 8, o); } },
    };
    const ID = { 'agua-viva': 'agua_viva', 'estrela-do-mar': 'estrela_do_mar', 'vaga-lume': 'vaga_lume' };
    for (const k of Object.keys(D)) {
        const d = D[k], id = ID[k] || k;
        CHARS[id] = { ...(CHARS[id] || {}), nome: d.nome, escala: U.mede(d.draw, d.alvo[0], d.alvo[1]), vivo: true, bicho2d: true, ...(['polvo', 'baleia', 'tubarao', 'golfinho', 'caranguejo', 'agua-viva', 'estrela-do-mar'].includes(k) ? { nada: true } : {}), ...(d.extra || {}), draw: d.draw, o: {} };
    }
    window.ANIMAIS_OUTROS = Object.keys(D).map(k => ID[k] || k);
})();
