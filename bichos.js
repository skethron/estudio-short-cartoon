"use strict";
// ===== Seres vivos pequenos em 2D, no mesmo traço dos personagens (contorno preto grosso, cores chapadas) =====
// Espaço 600x1000, chão em y=975, de lado e virados para a direita, como os outros bichos. Regra do estúdio:
// cenário e objetos são 3D; tudo o que é vivo (gente, bicho, inseto, peixe, ave) é desenho 2D.
(function () {
    const S = (t, v, a = 1) => Math.sin(t * v) * a;
    const olho = (c, x, y, o, r = 22) => olhoBicho(c, x, y, o.face || 'neutro', o.lid ?? 1, r);
    const perninha = (c, x, y, dx, dy, w = 10) => line(c, [[x, y], [x + dx * .5, y + dy * .45 - 18], [x + dx, y + dy]], w);
    const asa = (c, cx, cy, rx, ry, ang, cor = 'rgba(220,240,255,.75)') => blob(c, cor, () => c.ellipse(cx, cy, rx, ry, ang, 0, 7), 9);
    const D = {
        formiga(c, o) {
            const t = o.t || 0, p = S(t, .9, 14), cor = o.cor || '#3a2014';
            for (const [x, f] of [[250, 0], [300, 2], [345, 4]]) {
                perninha(c, x, 860, -50 + S(t + f, .9, 26), 112, 11);
                perninha(c, x + 8, 860, 46 - S(t + f, .9, 26), 112, 11);
            }
            blob(c, cor, () => c.ellipse(170, 840 + p * .2, 115, 82, -.15, 0, 7), 16);
            blob(c, cor, () => c.ellipse(310, 850, 62, 44, 0, 0, 7), 14);
            blob(c, cor, () => c.ellipse(430, 815 - p * .2, 78, 66, .1, 0, 7), 16);
            line(c, [[465, 760], [500, 680 + p], [560, 660 + p]], 9);
            line(c, [[440, 758], [455, 670 - p], [505, 640 - p]], 9);
            olho(c, 455, 805, o, 18);
            line(c, [[495, 845], [520, 852]], 8);
            blob(c, 'rgba(255,255,255,.25)', () => c.ellipse(150, 805, 50, 22, -.3, 0, 7), 0);
        },
        joaninha(c, o) {
            const t = o.t || 0;
            for (const x of [230, 300, 370])
                perninha(c, x, 900, 26 + S(t + x, .8, 14), 70, 10);
            blob(c, '#1b1820', () => c.ellipse(470, 880, 72, 62, 0, 0, 7), 14);
            line(c, [[500, 830], [530, 770], [565, 760]], 8);
            line(c, [[480, 828], [490, 760], [520, 742]], 8);
            blob(c, o.cor || '#d6403a', () => { c.moveTo(110, 925); c.quadraticCurveTo(120, 690, 300, 690); c.quadraticCurveTo(470, 690, 470, 925); c.closePath(); }, 16);
            line(c, [[300, 694], [300, 922]], 9);
            for (const [x, y, r] of [[200, 820, 30], [235, 735, 22], [380, 790, 32], [360, 880, 20], [170, 895, 16]])
                dot(c, x, y, r, '#1b1820');
            blob(c, 'rgba(255,255,255,.35)', () => c.ellipse(220, 735, 48, 18, -.4, 0, 7), 0);
            olho(c, 500, 870, o, 16);
        },
        abelha(c, o) {
            const t = o.t || 0, bat = Math.abs(S(t, 2.4)), y0 = 700 + S(t, .35, 18);
            asa(c, 270, y0 - 120, 60, 120 * (.35 + bat * .65), -.35);
            asa(c, 330, y0 - 110, 52, 100 * (.35 + bat * .65), .2);
            line(c, [[120, y0 + 10], [70, y0 + 20]], 12);
            blob(c, '#f2b632', () => c.ellipse(260, y0, 170, 112, 0, 0, 7), 16);
            c.save();
            c.beginPath();
            c.ellipse(260, y0, 170, 112, 0, 0, 7);
            c.clip();
            for (const x of [170, 255, 340])
                poly(c, '#1b1820', [[x - 22, y0 - 130], [x + 22, y0 - 130], [x + 22, y0 + 130], [x - 22, y0 + 130]], 0);
            c.restore();
            c.beginPath();
            c.ellipse(260, y0, 170, 112, 0, 0, 7);
            c.lineWidth = 16;
            c.strokeStyle = INK;
            c.stroke();
            blob(c, '#1b1820', () => c.ellipse(450, y0 - 10, 72, 66, 0, 0, 7), 14);
            line(c, [[480, y0 - 70], [500, y0 - 150], [540, y0 - 165]], 8);
            olho(c, 470, y0 - 18, o, 18);
            for (const x of [220, 290, 350])
                perninha(c, x, y0 + 100, 18, 60, 8);
        },
        // borboleta de lado (cabeça à direita), vista um pouco de cima: 4 asas articuladas no tórax.
        // Cada asa gira em volta do corpo; a de perto e a de longe aparecem com escalas diferentes (perspectiva),
        // e as asas de trás batem um pouco atrasadas em relação às da frente.
        borboleta(c, o) {
            const t = o.t || 0, y0 = 650 + S(t, .4, 26), cor = o.cor || '#4a8ae0', esc = o.escura || '#2f5fa8', FI = .44;
            const ang = (d) => .12 + 1.55 * (.5 + .5 * Math.sin(t * 1.6 - d)); // 0 = asa em pé, ~1.67 = aberta
            const asaF = (k, cr, cr2) => {
                c.save();
                c.translate(320, y0 - 14);
                c.scale(1, k);
                blob(c, cr, () => { c.moveTo(-22, 0); c.bezierCurveTo(-60, -120, -40, -250, 40, -290); c.bezierCurveTo(130, -300, 175, -250, 150, -190); c.bezierCurveTo(120, -110, 60, -40, 26, 0); c.closePath(); }, 13);
                blob(c, cr2, () => { c.moveTo(40, -285); c.bezierCurveTo(125, -296, 168, -250, 148, -196); c.bezierCurveTo(120, -230, 80, -250, 40, -285); c.closePath(); }, 0);
                blob(c, '#fff', () => c.ellipse(108, -225, 16, 12, 0, 0, 7), 7);
                blob(c, '#f2b632', () => c.ellipse(30, -150, 30, 40, -.3, 0, 7), 8);
                line(c, [[0, -8], [40, -200]], 4, 'rgba(0,0,0,.35)');
                line(c, [[6, -8], [100, -170]], 4, 'rgba(0,0,0,.35)');
                c.restore();
            };
            const asaT = (k, cr, cr2) => {
                c.save();
                c.translate(270, y0 - 6);
                c.scale(1, k);
                blob(c, cr, () => { c.moveTo(-10, 0); c.bezierCurveTo(-110, -30, -150, -150, -90, -190); c.bezierCurveTo(-30, -215, 40, -150, 34, 0); c.closePath(); }, 13);
                blob(c, cr2, () => c.ellipse(-70, -130, 28, 22, -.5, 0, 7), 8);
                blob(c, '#f2b632', () => c.ellipse(-30, -70, 18, 14, 0, 0, 7), 6);
                c.restore();
            };
            const longe = (d) => Math.cos(ang(d) - FI), perto = (d) => Math.cos(ang(d) + FI);
            // asas de longe (mais escuras), corpo, asas de perto
            asaT(longe(.35), esc, '#1b2a48');
            asaF(longe(0), esc, '#1b2a48');
            for (const [x, d] of [[300, 0], [345, .6], [380, 1.2]])
                line(c, [[x, y0 + 6], [x - 14 + S(t + d, 1.1, 8), y0 + 52], [x - 4, y0 + 74]], 6);
            blob(c, '#2a2430', () => c.ellipse(240, y0 + 6, 96, 26, .06, 0, 7), 12);
            for (const x of [190, 225, 260])
                line(c, [[x, y0 - 12], [x - 4, y0 + 26]], 4, 'rgba(255,255,255,.25)');
            blob(c, '#2a2430', () => c.ellipse(345, y0, 42, 32, 0, 0, 7), 12);
            blob(c, '#2a2430', () => c.ellipse(405, y0 - 6, 32, 30, 0, 0, 7), 11);
            line(c, [[415, y0 - 32], [450, y0 - 110 + S(t, .7, 6)], [480, y0 - 122 + S(t, .7, 6)]], 6);
            line(c, [[400, y0 - 34], [420, y0 - 118 - S(t, .7, 6)], [446, y0 - 140 - S(t, .7, 6)]], 6);
            dot(c, 482, y0 - 123 + S(t, .7, 6), 9);
            dot(c, 448, y0 - 141 - S(t, .7, 6), 9);
            olho(c, 415, y0 - 10, o, 12);
            asaT(perto(.35), cor, '#1b2a48');
            asaF(perto(0), cor, '#1b2a48');
        },
        // ave em voo (lado, virada para a direita): asa articulada em dois segmentos, ciclo "bate, bate, planeia"; na batida para baixo o corpo sobe (reação)
        passaroVoo(c, o) {
            const t = o.t || 0, cor = o.cor || '#f2c84a', asaC = o.asa || '#e0a42a', s = t / 24, hz = 3.6, ciclo = 1.9, u = s % ciclo, bat = 1.25, plana = u < bat ? 0 : Math.min(1, (u - bat) / .12) * (u > ciclo - .12 ? (ciclo - u) / .12 : 1), ph = 2 * Math.PI * hz * s, onda = plana ? Math.sin(ph) * (1 - plana) : Math.sin(ph), th = (1 - plana) * (.95 + 1.25 * onda) + plana * 1.4, bob = -13 * onda * (1 - plana), y0 = 790 + bob;
            const asaSeg = (cor2, esc, atras) => {
                c.save();
                c.translate(262 - (atras ? 18 : 0), y0 - 28);
                c.rotate(th - (atras ? .12 : 0));
                c.scale(esc, esc);
                blob(c, cor2, () => { c.moveTo(0, 0); c.bezierCurveTo(-55, -50, -100, -140, -60, -205); c.lineTo(-20, -190); c.bezierCurveTo(-10, -140, 30, -80, 48, -6); c.closePath(); }, 12); // braço
                c.translate(-58, -200);
                c.rotate(-.35 * (1 - plana) * Math.sin(ph - 1.1) - .12); // mão (segue a batida com atraso)
                blob(c, cor2, () => { c.moveTo(0, 0); c.bezierCurveTo(-30, -40, -50, -95, -22, -135); c.lineTo(8, -118); c.bezierCurveTo(26, -80, 30, -35, 22, 0); c.closePath(); }, 11);
                c.restore();
            };
            asaSeg('#c98a1e', .92, true); // asa de trás, mais escura
            blob(c, cor, () => { c.moveTo(130, y0 - 6); c.lineTo(28, y0 - 40 + bob * .4); c.lineTo(46, y0 + 20 + bob * .4); c.closePath(); }, 14); // cauda
            blob(c, cor, () => c.ellipse(290, y0, 168, 112, -.08 + onda * .04, 0, 7), 16); // corpo
            blob(c, '#fff3c8', () => c.ellipse(350, y0 + 40, 86, 52, -.1, 0, 7), 0); // barriga
            line(c, [[300, y0 + 90], [330, y0 + 122]], 9, '#e0862a');
            line(c, [[336, y0 + 92], [364, y0 + 120]], 9, '#e0862a'); // pés recolhidos
            blob(c, cor, () => c.ellipse(420, y0 - 44, 62, 56, 0, 0, 7), 14); // cabeça
            poly(c, '#e0862a', [[470, y0 - 58], [548, y0 - 36], [470, y0 - 20]], 11); // bico
            olho(c, 440, y0 - 54, o, 18);
            asaSeg(asaC, 1, false);
        },
        passaro(c, o) {
            if (o.voo)
                return this.passaroVoo(c, o);
            const t = o.t || 0, cor = o.cor || '#f2c84a', pul = Math.max(0, S(t, .5, 30)), y0 = 790 - pul;
            line(c, [[285, y0 + 120], [280, 965]], 10, '#e0862a');
            line(c, [[330, y0 + 120], [335, 965]], 10, '#e0862a');
            line(c, [[262, 970], [300, 970]], 9, '#e0862a');
            line(c, [[318, 970], [356, 970]], 9, '#e0862a');
            blob(c, cor, () => { c.moveTo(120, y0 - 30); c.lineTo(30, y0 - 70); c.lineTo(60, y0 + 10); c.closePath(); }, 14);
            blob(c, cor, () => c.ellipse(290, y0, 175, 140, -.1, 0, 7), 16);
            blob(c, o.asa || '#e0a42a', () => c.ellipse(250, y0 + 10, 110, 70, -.3 + S(t, 1.2, .15), 0, 7), 12);
            blob(c, '#fff3c8', () => c.ellipse(370, y0 + 60, 80, 60, 0, 0, 7), 0);
            poly(c, '#e0862a', [[455, y0 - 50], [540, y0 - 30], [455, y0 - 5]], 11);
            olho(c, 400, y0 - 50, o, 22);
        },
        peixe(c, o) {
            const t = o.t || 0, cor = o.cor || '#f08a2a', y0 = 720 + S(t, .3, 20), cau = S(t, .9, 24);
            blob(c, cor, () => { c.moveTo(140, y0); c.lineTo(30, y0 - 110 + cau); c.lineTo(60, y0); c.lineTo(30, y0 + 110 + cau); c.closePath(); }, 14);
            blob(c, cor, () => { c.moveTo(250, y0 - 100); c.quadraticCurveTo(300, y0 - 200, 360, y0 - 110); c.closePath(); }, 12);
            blob(c, cor, () => c.ellipse(310, y0, 200, 120, 0, 0, 7), 16);
            c.save();
            c.beginPath();
            c.ellipse(310, y0, 200, 120, 0, 0, 7);
            c.clip();
            for (const x of [230, 300])
                line(c, [[x, y0 - 120], [x - 20, y0 + 120]], 22, 'rgba(255,255,255,.4)');
            c.restore();
            blob(c, cor, () => c.ellipse(320, y0 + 40, 60, 26, .5 + S(t, 1.1, .2), 0, 7), 10);
            olho(c, 430, y0 - 30, o, 24);
            line(c, [[495, y0 + 22], [470, y0 + 30]], 8);
        },
        minhoca(c, o) {
            const t = o.t || 0, cor = o.cor || '#e8889a', P = [];
            for (let i = 0; i <= 12; i++) {
                const x = 70 + i * 36;
                P.push([x, 925 - Math.max(0, S(t * .8 - i * .55, 1, 50))]);
            }
            line(c, P, 70, INK);
            line(c, P, 50, cor);
            for (let i = 1; i < 12; i += 2)
                line(c, [[P[i][0], P[i][1] - 22], [P[i][0], P[i][1] + 22]], 6, 'rgba(160,60,80,.55)');
            olho(c, P[12][0] - 4, P[12][1] - 8, o, 13);
        },
        aranha(c, o) {
            const t = o.t || 0, cor = o.cor || '#2a2428';
            for (let i = 0; i < 4; i++) {
                const f = S(t + i * 1.7, .9, 18);
                line(c, [[290, 810], [200 - i * 34, 690 + i * 14 + f], [150 - i * 40, 968]], 12);
                line(c, [[300, 815], [360 + i * 40, 690 + i * 14 - f], [400 + i * 48, 968]], 12);
            }
            blob(c, cor, () => c.ellipse(240, 790, 120, 100, 0, 0, 7), 16);
            blob(c, cor, () => c.ellipse(380, 830, 70, 62, 0, 0, 7), 14);
            olho(c, 375, 812, o, 16);
            olho(c, 418, 818, o, 13);
            blob(c, 'rgba(255,255,255,.2)', () => c.ellipse(210, 745, 40, 20, -.3, 0, 7), 0);
        },
        cobra(c, o) {
            const t = o.t || 0, cor = o.cor || '#4aa86a', P = [];
            for (let i = 0; i <= 14; i++) {
                const x = 40 + i * 30;
                P.push([x, 930 - S(t * .7 - i * .6, 1, 26)]);
            }
            line(c, P, 64, INK);
            line(c, P, 44, cor);
            for (let i = 1; i < 14; i += 2)
                dot(c, P[i][0], P[i][1] - 6, 7, '#2e7a4a');
            const [hx, hy] = P[14];
            blob(c, cor, () => c.ellipse(hx + 40, hy - 26, 58, 40, -.2, 0, 7), 14);
            if (Math.sin(t * .6) > 0) {
                line(c, [[hx + 95, hy - 22], [hx + 135, hy - 18]], 6, '#d6403a');
                line(c, [[hx + 135, hy - 18], [hx + 150, hy - 30]], 5, '#d6403a');
                line(c, [[hx + 135, hy - 18], [hx + 150, hy - 8]], 5, '#d6403a');
            }
            olho(c, hx + 50, hy - 44, o, 16);
        },
        rato(c, o) {
            const t = o.t || 0, cor = o.cor || '#a8a8b4';
            line(c, [[110, 900], [40, 860 + S(t, .5, 20)], [20, 760]], 10, '#e0a0a8');
            for (const x of [190, 330])
                blob(c, '#e0a0a8', () => c.ellipse(x, 962, 34, 14, 0, 0, 7), 8);
            blob(c, cor, () => c.ellipse(260, 860, 170, 105, 0, 0, 7), 16);
            blob(c, cor, () => c.ellipse(320, 742, 82, 82, 0, 0, 7), 14);
            blob(c, '#f0b4bc', () => c.ellipse(320, 742, 48, 48, 0, 0, 7), 0);
            blob(c, cor, () => { c.moveTo(360, 780); c.quadraticCurveTo(470, 790, 520, 850); c.quadraticCurveTo(450, 900, 380, 890); c.closePath(); }, 14);
            dot(c, 522, 850, 14, '#e0788e');
            olho(c, 430, 815, o, 18);
            line(c, [[500, 860], [570, 845]], 4);
            line(c, [[500, 868], [570, 875]], 4);
        },
        coelho(c, o) {
            const t = o.t || 0, cor = o.cor || '#f4f2ee', pul = Math.max(0, S(t, .45, 40)), y0 = 830 - pul;
            blob(c, cor, () => c.ellipse(110, y0 + 10, 44, 42, 0, 0, 7), 12);
            blob(c, cor, () => c.ellipse(240, y0 + 20, 150, 125, 0, 0, 7), 16);
            blob(c, cor, () => c.ellipse(180, 945 - pul * .2, 80, 32, 0, 0, 7), 12);
            blob(c, cor, () => c.ellipse(330, 950 - pul * .2, 42, 24, 0, 0, 7), 10);
            for (const [x, a] of [[360, -.25], [405, .1]]) {
                c.save();
                c.translate(x, y0 - 150);
                c.rotate(a + S(t, .3, .06));
                blob(c, cor, () => c.ellipse(0, -120, 34, 120, 0, 0, 7), 13);
                blob(c, '#f0b4bc', () => c.ellipse(0, -115, 16, 88, 0, 0, 7), 0);
                c.restore();
            }
            blob(c, cor, () => c.ellipse(390, y0 - 90, 105, 95, 0, 0, 7), 15);
            dot(c, 488, y0 - 80, 12, '#e0788e');
            olho(c, 425, y0 - 110, o, 20);
            line(c, [[470, y0 - 60], [540, y0 - 72]], 4);
        },
        galinha(c, o) {
            const t = o.t || 0, cor = o.cor || '#fbfaf5', b = Math.max(0, S(t, .6, 16)), y0 = 760;
            line(c, [[270, 870], [265, 965]], 10, '#e0a42a');
            line(c, [[330, 870], [335, 965]], 10, '#e0a42a');
            line(c, [[240, 970], [295, 970]], 9, '#e0a42a');
            line(c, [[310, 970], [365, 970]], 9, '#e0a42a');
            blob(c, cor, () => { c.moveTo(120, y0); c.quadraticCurveTo(60, y0 - 140, 150, y0 - 150); c.quadraticCurveTo(140, y0 - 70, 190, y0 - 40); c.closePath(); }, 13);
            blob(c, cor, () => c.ellipse(280, y0 + 30, 170, 125, 0, 0, 7), 16);
            blob(c, '#ece6da', () => c.ellipse(250, y0 + 30, 100, 62, -.25, 0, 7), 11);
            blob(c, cor, () => c.ellipse(410, y0 - 110 + b, 75, 82, 0, 0, 7), 14);
            blob(c, '#d6403a', () => { c.moveTo(380, y0 - 185 + b); c.arc(400, y0 - 190 + b, 18, 3.2, 0); c.arc(436, y0 - 186 + b, 18, 3.2, .3); c.lineTo(440, y0 - 170 + b); c.closePath(); }, 9);
            poly(c, '#f2b632', [[478, y0 - 115 + b], [535, y0 - 100 + b], [478, y0 - 85 + b]], 10);
            blob(c, '#d6403a', () => c.ellipse(478, y0 - 62 + b, 14, 22, 0, 0, 7), 8);
            olho(c, 432, y0 - 125 + b, o, 18);
        },
        pato(c, o) {
            const t = o.t || 0, cor = o.cor || '#f6f2e6', ba = S(t, .5, .08);
            for (const x of [260, 340]) {
                line(c, [[x, 880], [x, 955]], 10, '#f08a2a');
                blob(c, '#f08a2a', () => { c.moveTo(x - 10, 950); c.lineTo(x + 50, 958); c.lineTo(x + 30, 975); c.lineTo(x - 20, 975); c.closePath(); }, 9);
            }
            blob(c, cor, () => { c.moveTo(80, 760); c.quadraticCurveTo(70, 940, 300, 925); c.quadraticCurveTo(500, 915, 480, 790); c.quadraticCurveTo(300, 830, 80, 760); c.closePath(); }, 16);
            blob(c, '#e6dcc6', () => c.ellipse(260, 830, 110, 50, -.15, 0, 7), 11);
            c.save();
            c.translate(420, 700);
            c.rotate(ba);
            blob(c, cor, () => c.ellipse(0, 0, 80, 78, 0, 0, 7), 14);
            blob(c, '#f2a23a', () => { c.moveTo(58, 0); c.quadraticCurveTo(150, -6, 150, 22); c.quadraticCurveTo(100, 34, 58, 28); c.closePath(); }, 10);
            olho(c, 24, -20, o, 18);
            c.restore();
        },
        sapo(c, o) {
            const t = o.t || 0, cor = o.cor || '#5ab04a', g = 1 + Math.max(0, S(t, .7, .08));
            blob(c, cor, () => c.ellipse(150, 930, 110, 48, -.1, 0, 7), 14);
            blob(c, cor, () => c.ellipse(300, 860, 200, 120 * g, 0, 0, 7), 16);
            blob(c, '#c8e8a8', () => c.ellipse(360, 910, 110, 50, 0, 0, 7), 0);
            for (const x of [300, 420]) {
                blob(c, cor, () => c.ellipse(x, 730, 62, 58, 0, 0, 7), 14);
                olho(c, x + 6, 722, o, 30);
            }
            line(c, [[330, 860], [400, 875], [470, 855]], 9);
            blob(c, cor, () => c.ellipse(440, 950, 70, 28, 0, 0, 7), 12);
            for (const [x, y] of [[180, 820], [240, 790], [210, 870]])
                dot(c, x, y, 12, '#3a8a3a');
        },
        tartaruga(c, o) {
            const t = o.t || 0, cor = o.pele || '#8ac86a', cas = o.cor || '#4a8a3a', ca = S(t, .3, 12);
            for (const x of [170, 260, 350, 420])
                blob(c, cor, () => c.roundRect(x - 26, 880, 52, 90, 20), 12);
            blob(c, cor, () => c.ellipse(500 + ca, 840, 70, 52, 0, 0, 7), 14);
            olho(c, 520 + ca, 826, o, 15);
            line(c, [[545 + ca, 858], [565 + ca, 856]], 7);
            blob(c, cas, () => { c.moveTo(80, 905); c.quadraticCurveTo(90, 660, 290, 660); c.quadraticCurveTo(480, 660, 480, 905); c.closePath(); }, 16);
            for (const [x, y] of [[200, 780], [290, 745], [380, 790], [270, 850], [160, 870], [400, 870]])
                poly(c, '#6aaa4a', [[x - 40, y], [x - 18, y - 36], [x + 18, y - 36], [x + 40, y], [x + 18, y + 36], [x - 18, y + 36]], 8);
            line(c, [[80, 905], [480, 905]], 14);
        },
        caracol(c, o) {
            const t = o.t || 0, cor = o.pele || '#e8c08a', cas = o.cor || '#c06a3a', e = S(t, .4, 8);
            blob(c, cor, () => { c.moveTo(80, 970); c.quadraticCurveTo(90, 900, 250, 900); c.lineTo(420 + e, 880); c.quadraticCurveTo(470 + e, 720, 440 + e, 690); c.lineTo(400 + e, 700); c.quadraticCurveTo(410 + e, 830, 380, 900); c.lineTo(560, 940); c.quadraticCurveTo(560, 975, 520, 975); c.closePath(); }, 14);
            line(c, [[430 + e, 700], [420 + e, 610]], 8);
            line(c, [[450 + e, 705], [480 + e, 615]], 8);
            dot(c, 420 + e, 605, 14);
            dot(c, 482 + e, 610, 14);
            blob(c, cas, () => c.ellipse(240, 790, 160, 150, 0, 0, 7), 16);
            c.beginPath();
            for (let a = 0; a < 15; a += .2) {
                const r = 12 + a * 8.5;
                c.lineTo(250 + Math.cos(a) * r, 795 + Math.sin(a) * r * .92);
            }
            c.lineWidth = 10;
            c.strokeStyle = INK;
            c.stroke();
        }
    };
    // tamanho real (comprimento em metros) e largura do desenho em pixels: a escala sai disso
    const TAM = { formiga: [.012, 500, 'Formiga'], joaninha: [.008, 460, 'Joaninha'], abelha: [.015, 470, 'Abelha', 1], borboleta: [.06, 460, 'Borboleta', 1], passaro: [.14, 510, 'Passarinho', 1],
        peixe: [.25, 520, 'Peixe', 0, 1], minhoca: [.1, 480, 'Minhoca'], aranha: [.03, 500, 'Aranha'], cobra: [1.2, 560, 'Cobra'], rato: [.18, 560, 'Rato'], coelho: [.4, 500, 'Coelho'],
        galinha: [.45, 480, 'Galinha'], pato: [.5, 500, 'Pato'], sapo: [.12, 480, 'Sapo'], tartaruga: [.35, 520, 'Tartaruga'], caracol: [.04, 480, 'Caracol'] };
    for (const k in D) {
        if (!TAM[k])
            continue;
        const [L, px, nome, voa, nada] = TAM[k];
        CHARS[k] = { nome, escala: L * 1000 / px / 1.65, vivo: true, bicho2d: true, ...(voa ? { voa: true } : {}), ...(nada ? { nada: true } : {}), draw: (c, o) => { c.save(); D[k](c, o || {}); c.restore(); }, o: {} };
    }
    for (const k of ['pombo', 'cachorro', 'gato', 'vaca', 'boi', 'cavalo', 'porco', 'leao', 'urso', 'elefante', 'girafa', 'raposa', 'lobo', 'zebra'])
        if (CHARS[k])
            CHARS[k].vivo = true;
    window.BICHOS2D = D;
})();
