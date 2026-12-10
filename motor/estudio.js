"use strict";
// ===== Estúdio: cenas a partir de modelos =====
let FG = 0;
const S = (f, a, b) => CURVA.suave(lim((f - a) / (b - a)));
const CEUS = { dia: ['#4e90e6', '#d6ecff'], tarde: ['#6a5fb0', '#ffc08a'], noite: ['#0b1450', '#344a9c'], quente: ['#3a2230', '#8a5440'] };
const cam = (f, n, a, b, at = [0, 1.05, 0]) => camP(f, [[0, a], [n, b]], [[0, at], [n, at]], 40);
const CHARS = {
    legionario: { nome: 'Legionário', o: { color: '#a83a30', pattern: 'listras', style: 'curto', hair: '#4a2c1c', hat: 'elmo', detail: ['faixa'], sandalia: true } },
    general: { nome: 'General', o: { color: '#b5222a', pattern: 'linho', style: 'curto', hair: '#8a7a6a', hat: 'louro', hatColor: '#7aa83a', dress: true, toga: '#f2c14e', sandalia: true } },
    guerreiro: { nome: 'Guerreiro', o: { color: '#5a6a3a', pattern: 'xadrez', style: 'topete', hair: '#c9772f', beard: '#c9772f', detail: ['faixa'] } },
    campones: { nome: 'Camponês', o: { color: '#4a6a7a', pattern: 'xadrez', style: 'curto', hair: '#c9953a', hat: 'palha' } },
    sabio: { nome: 'Sábio', o: { color: '#47688a', pattern: 'linho', style: 'careca', beard: '#bfb7aa', dress: true, toga: '#c9b089', sandalia: true } },
    imperador: { nome: 'Imperador', o: { color: '#5f2a73', dress: true, toga: '#e0b23c', hat: 'louro', hatColor: '#e9c65a', style: 'topete', hair: '#2c1c14', sandalia: true } },
    rei: { nome: 'Rei', o: { color: '#4a3a8a', pattern: 'linho', style: 'curto', hair: '#d8d4cc', hat: 'coroa', detail: ['botoes', 'faixa'] } },
    cidadao: { nome: 'Cidadão', o: { color: '#2f7f8a', pattern: 'linho', style: 'curto', hair: '#2c1c14' } }
};
const ENVS = {
    dia: (f) => ({ sky: CEUS.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#7a9a58', -28), ...cloud(-4 + f / 90, 9, -32), ...cloud(5, 11, -34), ...at(tree(), -3, -8), ...at(tree(), 3, -7)], near: [ground('#a8814f', 'grass', 20)], rim: { c: '#fff2c0', lado: 1 }, particles: ['poeira', f, 24] }),
    noite: (f) => ({ sky: CEUS.noite, sun: '#6a6a98', amb: '#7478a8', fog: '#222a58', back: [...hills('#34486a', -28), ...cloud(-4 + f / 90, 9, -32, '#4a5a8a')], near: [ground('#6a5a46', 'grass', 20)], rim: { c: '#9fc4ff', lado: 1 }, particles: ['brasas', f, 30] }),
    tarde: (f) => ({ sky: CEUS.tarde, sun: '#c89060', amb: '#a08890', back: [...hills('#8a7a58', -28), ...cloud(-3 + f / 80, 10, -33)], near: [ground('#b08a58', 'grass', 20)], rim: { c: '#ffb070', lado: 1 }, particles: ['poeira', f, 24] }),
    interior: (f) => ({ sky: CEUS.quente, sun: '#8a7458', amb: '#a89080', lights: [{ p: [0, 2.8, .8], c: '#b8782c' }], back: [...room('#7a4a5a', '#6a4a3a', 'plaster', 'planks'), ...at(column(3.4), -1.85, -1.8), ...at(column(3.4), 1.85, -1.8)], near: [], particles: ['poeira', f, 34], rim: { c: '#ffc060', lado: 1 } }),
    campo: (f) => ({ sky: CEUS.dia, sun: '#b8a070', amb: '#9a94a0', back: [...hills('#8aa85a', -28), ...cloud(-4 + f / 90, 9, -32)], near: [ground('#8aa85a', 'grass', 20), ...at(fence(14), -2.6, -1.6), ...at(tree(), 3, -4)], rim: { c: '#fff2c0', lado: 1 }, particles: ['folhas', f, 18, '#9bc84a'] })
};
const MUNDOS = { dia: 'Dia', noite: 'Noite', tarde: 'Entardecer', interior: 'Interior', campo: 'Campo' };
const POSES = { repouso: 'Parado', cintura: 'Mãos na cintura', explica: 'Explicando', apontaE: 'Apontando', maos_alto: 'Mãos ao alto', queixo: 'Pensando', aberto: 'Braços abertos', peito: 'Mão no peito', acena: 'Acenando' };
const ROSTOS = { neutro: 'Neutro', sorriso: 'Sorriso', contente: 'Contente', riso: 'Rindo', euforia: 'Eufórico', surpresa: 'Surpreso', susto: 'Assustado', triste: 'Triste', bravo: 'Bravo', sono: 'Sonolento', convencido: 'Convencido', desconfiado: 'Desconfiado', pensativo: 'Pensativo' };
const CAMS = { perto: 'Aproximar', longe: 'Afastar', lado: 'Deslizar', fixo: 'Quase parada' };
const plac = {};
const placa = (t) => plac[t] || (plac[t] = textCard(t, '#e8dcc0', '#4a2a1a', 1024, 220));
function camDe(tipo, f, n) {
    if (tipo === 'longe')
        return cam(f, n, [0, 1.5, 3.6], [.1, 1.6, 5.4]);
    if (tipo === 'lado')
        return cam(f, n, [-.5, 1.5, 4.8], [.5, 1.45, 4.4]);
    if (tipo === 'fixo')
        return cam(f, n, [0, 1.5, 4.9], [0, 1.5, 4.7]);
    return cam(f, n, [0, 1.45, 5.4], [0, 1.4, 3.6], [0, 1.2, 0]);
}
let cenaDe = function (s, f, n) {
    const pr = !!s.parado, fz = pr ? Math.round(n * .5) : f, gr = pr ? (s._ini ? S(f, 0, 8) : 1) : (s._fim ? 1 - S(f, 0, 8) : 0), env = ENVS[s.mundo] || ENVS.dia, e = env(fz), pos = s.p2 ? [[-.55, 0, .2], [.55, 0, 0]] : [[0, 0, 0]];
    const ids = [s.p1, s.p2].filter(Boolean), h = ids.length > 1 ? 1.55 : 1.65;
    const actors = ids.map((id, i) => {
        const ch = CHARS[id], o = { ...ch.o, t: pr ? fz : f + i * 11, face: i ? s.rosto2 || s.rosto : s.rosto, ...EXTRA_ROSTO(i ? s.rosto2 || s.rosto : s.rosto, pr ? fz : f), ...pose(pr ? fz : f, [[0, 'repouso'], [Math.round(n * .35), s.pose]]) }, hh = h * (ch.escala || 1);
        let act;
        act = Object.assign(ator(o, pos[i], hh, ch.draw ? { draw: (c) => (typeof ch.draw === 'function' ? ch.draw : desenhaPombo)(c, { ...o, ...((act && act.o) || {}), ...faceAt([[0, o.face]], 0) }) } : undefined), { gray: i ? gr : 0 });
        return act;
    });
    return { ...e, gray: gr, cam: camDe(s.camera, f, n), actors, signs: limpaPlaca(s.placa) ? [{ img: placa(limpaPlaca(s.placa)), p: [0, 2.35, -1], w: 1.5, h: .33 }] : [] };
};
// o exemplo "ANO 52 a.C." do pedido vazava como "ANO CASA 13": a palavra ANO só fica se vier um ano de verdade depois
function limpaPlaca(t) { t = String(t || '').trim(); const m = t.match(/^ano\s+(.+)$/i); if (m && !/(\d{3,4}|\ba\.?\s?c\.?|\bd\.?\s?c\.?|s[ée]culo)/i.test(m[1]))
    t = m[1].trim(); return t; }
// ===== Linha do tempo =====
let CENAS = [], QUADROS = 0, N = [0];
function monta(cenas) { cenas.forEach((c) => { if (c.p1 === 'ciclista')
    c.p1 = 'bicicleta'; if (c.p2 === 'ciclista')
    c.p2 = 'bicicleta'; }); CENAS = cenas; cenas.forEach((c, i) => { const p = cenas[i - 1]; c._ini = !!c.parado && !(p && p.parado); c._fim = !c.parado && !!(p && p.parado); }); N = [0]; for (const c of cenas)
    N.push(N[N.length - 1] + Math.round(c.dur * 30)); QUADROS = N[N.length - 1]; }
function legendaDe(f) {
    let i = 0;
    while (i + 1 < N.length - 1 && f >= N[i + 1])
        i++;
    const s = CENAS[i];
    if (!s || !s.fala)
        return null;
    const PW = (window.ESTILOS && window.ESTILOS.palavras()) || 3, PC = PW * 6 + 2;
    const w = s.fala.split(/\s+/), n = N[i + 1] - N[i], g = [];
    let b = [];
    for (const p of w) {
        if (b.length >= PW || (b.length && (b.join(' ') + ' ' + p).length > PC)) {
            g.push(b.join(' '));
            b = [];
        }
        b.push(p);
    }
    if (b.length)
        g.push(b.join(' '));
    const raw = (f - N[i]) / n * g.length, k = Math.min(g.length - 1, Math.floor(raw));
    return [N[i] + Math.round(k * n / g.length), g[k], Math.max(0, Math.min(.999, raw - k))];
}
function desenha(f) {
    f = Math.max(0, Math.min(QUADROS - 1, f | 0));
    FG = f;
    const E = window.ESTILOS, shots = CENAS.map((s, i) => [N[i], (ff) => continua(cenaDe(s, ff, N[i + 1] - N[i]), i, ff), s.transicao || (E ? E.transicao(i, s) : 'corte')]);
    runShots(shots, f);
    if (E)
        E.pos1(f);
    const l = window.SEM_LEGENDA ? null : legendaDe(f);
    if (l && !(E && E.legenda(l[1], f - l[0], l[2], f)))
        caption(l[1], f - l[0], l[2]);
    if (E)
        E.pos2(f);
    guardaClarao(f);
}
window.renderFrame = desenha;
// câmera contínua: entre cenas seguidas no mesmo cenário a câmera não corta; sai do enquadramento final da cena anterior
// e desliza até o da cena nova (como uma tomada só). Em cenários diferentes, o corte continua.
let CAMFIM = {}, CAMSIG = '';
function continua(r, i, ff) {
    if (!i || window.CAMERA_CONTINUA === false || !r || !r.cam)
        return r;
    const p = CENAS[i - 1], s = CENAS[i];
    if (p.mundo !== s.mundo || p.parado || s.parado)
        return r;
    const D = 16;
    if (ff >= D)
        return r;
    const sig = N.join(',') + CENAS.map(c => c.camera + c.mundo + c.p1 + c.p2 + (c.mov || '')).join('|');
    if (sig !== CAMSIG) {
        CAMFIM = {};
        CAMSIG = sig;
    }
    const np = N[i] - N[i - 1];
    let pc = CAMFIM[i];
    if (!pc) {
        try {
            pc = CAMFIM[i] = cenaDe(p, np - 1, np).cam;
        }
        catch (e) {
            return r;
        }
    }
    const k = CURVA.suave((ff + 1) / (D + 1));
    r.cam = { ...r.cam, pos: mist(pc.pos, r.cam.pos, k), at: mist(pc.at, r.cam.at, k), fov: mist(pc.fov || 40, r.cam.fov || 40, k) };
    return r;
}
// ===== Pombo: personagem animal desenhado no mesmo traço =====
function desenhaPombo(c, o) {
    const t = o.t || 0, fly = !!o.fly, fl = fly ? Math.sin(t * .8) : 0, b = fly ? fl * -10 : Math.sin(t * .16) * 6, cab = Math.sin(t * .16 + 1) * 10, fa = o.face || 'neutro', lid = o.lid ?? 1;
    c.save();
    if (fly) {
        c.translate(285, 760);
        c.rotate(-.16 + fl * .05);
        c.translate(-285, -760);
    }
    const asa = (ang, cor, sc) => {
        c.save();
        c.translate(315, 665 + b);
        c.rotate(ang);
        c.scale(sc || 1, sc || 1);
        c.translate(-315, -(665 + b));
        blob(c, cor, () => { c.moveTo(150, 660 + b); c.quadraticCurveTo(190, 560 + b, 330, 630 + b); c.quadraticCurveTo(390, 720 + b, 250, 790 + b); c.quadraticCurveTo(150, 780 + b, 150, 660 + b); c.closePath(); }, 14);
        line(c, [[190, 690 + b], [300, 700 + b]], 9, INK);
        line(c, [[185, 730 + b], [285, 745 + b]], 9, INK);
        c.restore();
    };
    if (fly)
        asa(.35 - fl * .8, '#55617c', 1.6);
    // pernas e pés
    if (fly) {
        for (const dx of [-40, 40]) {
            line(c, [[300 + dx, 850], [300 + dx - 30, 905]], 14, INK);
            line(c, [[300 + dx, 850], [300 + dx - 30, 905]], 6, '#e0788e');
        }
    }
    else
        for (const dx of [-55, 45]) {
            line(c, [[300 + dx, 860], [300 + dx, 950]], 16, INK);
            line(c, [[300 + dx, 860], [300 + dx, 950]], 7, '#e0788e');
            for (const k of [-34, 0, 30]) {
                line(c, [[300 + dx, 950], [300 + dx + k, 975]], 14, INK);
                line(c, [[300 + dx, 950], [300 + dx + k, 975]], 6, '#e0788e');
            }
        }
    // cauda
    poly(c, '#6d7893', [[130, 690], [20, 760], [40, 820], [160, 800]], 14);
    line(c, [[60, 775], [150, 760]], 5, 'rgba(0,0,0,.35)');
    // corpo
    blob(c, '#8e9bb6', () => c.ellipse(285, 700 + b, 185, 165, -.18, 0, 7), 16);
    c.save();
    c.beginPath();
    c.ellipse(285, 700 + b, 185, 165, -.18, 0, 7);
    c.clip();
    blob(c, '#b9c3d8', () => c.ellipse(345, 780 + b, 120, 90, -.1, 0, 7), 0);
    for (let i = 0; i < 14; i++)
        line(c, [[120 + i * 26, 640 + b + (i % 3) * 22], [132 + i * 26, 654 + b + (i % 3) * 22]], 4, 'rgba(0,0,0,.18)');
    c.restore();
    asa(fly ? .35 + fl * .8 : Math.sin(t * .16 + .5) * .04, '#6f7b96', fly ? 1.8 : 1);
    // pescoço iridescente e cabeça
    const hx = 385 + cab * .4, hy = 470 + b * .6;
    blob(c, '#7bb59a', () => c.ellipse(350, 585 + b, 105, 95, .5, 0, 7), 14);
    blob(c, '#8ca0c8', () => c.ellipse(350, 590 + b, 70, 60, .5, 0, 7), 0);
    blob(c, '#a3b0cc', () => c.ellipse(hx, hy, 100, 92, 0, 0, 7), 16);
    // bico
    poly(c, '#f0b55a', [[hx + 80, hy - 16], [hx + 170, hy + 14], [hx + 82, hy + 30]], 12);
    blob(c, '#fff', () => c.ellipse(hx + 110, hy + 2, 7, 5, 0, 0, 7), 0);
    const aberto = ['riso', 'grito', 'euforia', 'surpresa'].includes(fa);
    if (aberto) {
        poly(c, '#e89a40', [[hx + 82, hy + 26], [hx + 150, hy + 48], [hx + 84, hy + 52]], 10);
    }
    // olho
    const ex = hx + 30, ey = hy - 18;
    if (fa === 'sono' || lid < .3) {
        line(c, [[ex - 24, ey], [ex + 24, ey + 4]], 9, INK);
    }
    else if (fa === 'contente' || fa === 'riso' || fa === 'sorriso') {
        c.strokeStyle = INK;
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ex, ey + 6, 22, 3.5, 6);
        c.stroke();
    }
    else {
        const r = (fa === 'susto' || fa === 'surpresa' || fa === 'euforia' || fa === 'grito') ? 34 : 26;
        blob(c, '#fff', () => c.ellipse(ex, ey, r, r * lid, 0, 0, 7), 10);
        const sm = r < 30 ? 11 : 7;
        dot(c, ex + 4, ey + 2, sm);
        dot(c, ex + 8, ey - 3, 3, '#fff');
    }
    if (fa === 'bravo' || fa === 'desconfiado')
        line(c, [[ex - 30, ey - 30], [ex + 30, ey - 12]], 10, INK);
    if (fa === 'triste')
        line(c, [[ex - 28, ey - 14], [ex + 28, ey - 34]], 9, INK);
    if (fa === 'pensativo' || fa === 'convencido')
        line(c, [[ex - 28, ey - 34], [ex + 28, ey - 36]], 8, INK);
    c.restore();
}
CHARS.pombo = { nome: 'Pombo', escala: .9, draw: true, voa: true, o: {} };
// GUARDA DE CLARÃO (skill still-to-film, flash_check): um quadro que fica muito mais claro de uma vez (clarão branco, corte de cena escura
// para cena estourada) incomoda e pode fazer mal a quem é sensível a luz piscando. Na sequência (gravação), o brilho médio só pode subir
// LIMITE por quadro quando a imagem fica clara; o resto chega nos quadros seguintes. O mesmo quadro sai sempre igual na gravação.
const GC = { ult: -9, lum: 0, LIMITE: 46, CLARO: 150, cv: null, cx: null };
function brilhoQuadro() {
    if (!GC.cv) {
        GC.cv = document.createElement('canvas');
        GC.cv.width = 24;
        GC.cv.height = 42;
        GC.cx = GC.cv.getContext('2d', { willReadFrequently: true });
    }
    GC.cx.drawImage(out, 0, 0, 24, 42);
    const d = GC.cx.getImageData(0, 0, 24, 42).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4)
        s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
    return s / (d.length / 4);
}
// só perto dos cortes (de 1 quadro antes a 12 depois): é lá que o brilho pode saltar, e ler pixels da tela em TODO quadro trava a placa de vídeo
function pertoDeCorte(f) { for (let i = 0; i < N.length - 1; i++)
    if (f >= N[i] - 1 && f <= N[i] + 12)
        return true; return false; }
function guardaClarao(f) {
    if (!pertoDeCorte(f)) {
        GC.ult = -9;
        return;
    }
    const L = brilhoQuadro();
    let fim = L;
    if (f === GC.ult + 1 && L > GC.CLARO && L - GC.lum > GC.LIMITE) {
        const alvo = GC.lum + GC.LIMITE, a = 1 - alvo / L;
        x2.save();
        x2.globalAlpha = a;
        x2.fillStyle = '#000';
        x2.fillRect(0, 0, W, H);
        x2.restore();
        fim = alvo;
        window.__claroesSegurados = (window.__claroesSegurados || 0) + 1;
    }
    GC.ult = f;
    GC.lum = fim;
}
