"use strict";
// cenas-extra.ts — duas animações com cenário de verdade: o personagem SUBINDO/DESCENDO ESCADA (degrau por degrau, com a passada) e ENTRANDO NO ELEVADOR
// (porta de aço que abre deslizando, ele entra, a porta fecha). Tudo em 3D no cenário; só o personagem é 2D. Wrapper mais externo da cadeia cenaDe.
(() => {
    const PI = Math.PI;
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const B = (p, s, c, m) => ({ p, s, c, ...m });
    const Y = (p, s, c, m) => ({ m: 'cyl', p, s, c, ...m });
    const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
    const ESC_SOBE = /\b(sub(iu|iam|indo|ir|e|o)|escal(ou|ando)|galg(ou|ando)) (por |pela |pelas |na |nas |a |as |ate (o )?(topo|alto) d[ae] )?(escadas?|escadaria|degraus)\b|\b(escadas?|escadaria) (acima|para cima)\b/;
    const ESC_DESCE = /\b(desc(eu|eram|endo|er|e|o)) (por |pela |pelas |na |nas |a |as )?(escadas?|escadaria|degraus)\b|\b(escadas?|escadaria) (abaixo|para baixo)\b/;
    const ELEV_ENTRA = /\b(entr(ou|ando|ar|a|aram)|ent(rando)?) (n?o|no|dentro d?o) elevador\b|\belevador (abriu|abre|abrindo|chegou)\b|\b(abriu|abre|abrindo) (a )?porta d?o elevador\b|\bporta d?o elevador (abriu|abre|abrindo)\b/;
    const ELEV_SAI = /\b(sai(u|ndo|r|a|ram)|desc(eu|endo)) d?o elevador\b/;
    window.CENAS_EXTRA = { elevador: (fl) => ELEV_ENTRA.test(fl) || ELEV_SAI.test(fl), escada: (fl) => ESC_SOBE.test(fl) || ESC_DESCE.test(fl) };
    // ---- escada: 9 degraus de 0,2 m de subida e 0,34 m de piso, corrimão inclinado ----
    const NDEG = 9, SUBIDA = .2, PISO = .34;
    const escada = (x0) => {
        const L = [];
        for (let i = 0; i < NDEG; i++)
            L.push(B([x0 + i * PISO, (i + 1) * SUBIDA / 2, 0], [PISO, (i + 1) * SUBIDA, 1.2], i % 2 ? '#b9a98a' : '#c9b89a', { tex: 'stone' }), B([x0 + i * PISO, (i + 1) * SUBIDA + .01, .6], [PISO, .02, .02], '#e8dcc0', { ink: 0 }));
        const ang = Math.atan2(NDEG * SUBIDA, NDEG * PISO), cx = x0 + (NDEG - 1) * PISO / 2, cy = NDEG * SUBIDA / 2 + .95;
        L.push(B([cx, cy, .62], [Math.hypot(NDEG * PISO, NDEG * SUBIDA) * .96, .06, .06], '#7a4a2e', { rz: ang }));
        for (let i = 0; i < NDEG; i += 2)
            L.push(B([x0 + i * PISO, (i + 1) * SUBIDA + .45, .62], [.04, .9, .04], '#7a4a2e'));
        return L;
    };
    // ---- elevador: moldura, cabine por dentro e duas folhas de porta que deslizam (abre: 0 fechada → 1 aberta) ----
    const elevador = (abre) => {
        const dx = .42 + abre * .5;
        return {
            fundo: [B([0, 1.3, -2.7], [1.7, 2.6, .06], '#d9d3c5'), B([0, .02, -1.9], [1.7, .04, 1.6], '#8a8f99'), ...[-.85, .85].map(x => B([x, 1.3, -1.9], [.06, 2.6, 1.6], '#b8b3a8')), B([0, 2.58, -1.9], [1.7, .04, 1.6], '#e8e4da'), B([0, 2.5, -1.9], [.9, .05, .5], '#fff6c8', { glow: true, ink: 0 }),
                B([.78, 1.1, -1.9], [.04, .5, .2], '#5a5f68'), ...[0, 1, 2].map(i => B([.755, .95 + i * .15, -1.9], [.02, .08, .08], i === 1 ? '#3fe08a' : '#d9dde4', { glow: i === 1, ink: 0 })), B([0, .9, -2.66], [1.4, .05, .04], '#a8a498', { ink: 0 })],
            frente: [...[-1.05, 1.05].map(x => B([x, 1.35, .02], [.34, 2.7, .3], '#8a93a6')), B([0, 2.75, .02], [2.44, .36, .3], '#8a93a6'), B([0, 2.76, .2], [.5, .2, .02], '#14221a'), B([0, 2.76, .21], [.12, .1, .01], '#3fe08a', { glow: true, ink: 0 }),
                ...[-1, 1].map(sg => B([sg * dx, 1.25, -.06], [.84, 2.5, .07], '#d4d8df')), ...[-1, 1].map(sg => B([sg * (dx - .36), 1.25, -.01], [.02, 2.3, .01], '#aab2c0', { ink: 0 })), B([1.28, 1.2, .1], [.14, .3, .06], '#3a3d46'), B([1.28, 1.25, .14], [.06, .06, .02], '#ffb02e', { glow: true, ink: 0 })],
        };
    };
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r.actors || !r.actors[0] || !s)
            return r;
        const fl = norm(s.fala || ''), a = r.actors[0], k = lim(f / Math.max(1, n - 1)), z0 = a.p[2];
        if ((s.mundo === 'sistema_solar' || s.mundo === 'espaco') && r.cam)
            r.cam = { ...r.cam, pos: [r.cam.pos[0], r.cam.pos[1] - .2, r.cam.pos[2] + .8], at: [r.cam.at[0], r.cam.at[1] + (s.mundo === 'sistema_solar' ? 3.4 : 1.2), r.cam.at[2] - 6], fov: (r.cam.fov || 40) + 14 };
        // ---------- escada ----------
        const sobe = ESC_SOBE.test(fl), desce = !sobe && ESC_DESCE.test(fl);
        if ((sobe || desce) && a.o && !r._escada) {
            r._escada = 1;
            const x0 = -(NDEG * PISO) / 2 + .1, p = suave(lim((k - .1) / .78)), dir = sobe ? 1 : -1, prog = sobe ? p : 1 - p;
            (r.back || (r.back = [])).push(...at(escada(x0), 0, z0 - .25));
            const s9 = prog * NDEG, i = Math.min(NDEG - 1, Math.floor(s9)), fr = s9 - i;
            const y = (i + suave(fr / .45)) * SUBIDA - (prog >= 1 ? 0 : 0); // o pé sobe rápido para o degrau e fica ali até a próxima passada
            a.p = [x0 + prog * (NDEG - 1) * PISO + PISO * .1, y + .02, z0 - .05];
            const andando = k > .1 && k < .88;
            a.o = { ...a.o, walk: andando ? f * .55 * dir : 0, walkAmp: andando ? 1.25 : 0, tilt: (a.o.tilt || 0) + .06 * dir * (andando ? 1 : 0) };
            if (r.cam)
                r.cam = { ...r.cam, pos: [0, 2.0 + (NDEG * SUBIDA) * .3, r.cam.pos[2] + 2.6], at: [0, 1.0 + NDEG * SUBIDA * .45, z0], fov: 46 };
        }
        // ---------- elevador ----------
        const entra = ELEV_ENTRA.test(fl), sai = !entra && ELEV_SAI.test(fl);
        if ((entra || sai) && a.o && !r._elev) {
            r._elev = 1;
            const abre = entra ? suave((k - .06) / .22) * (1 - suave((k - .8) / .17)) : suave((k - .06) / .22) * (1 - suave((k - .86) / .12));
            const e = elevador(abre), ex = .15;
            (r.back || (r.back = [])).push(...at(e.fundo, ex, z0 - 1.25), ...at(e.frente, ex, z0 - 1.25));
            // percurso: de fora, até a porta, para dentro (ou o caminho inverso ao sair)
            const t = entra ? k : 1 - k, passo = suave((t - .28) / .26), fundo = suave((t - .52) / .24);
            const px = -1.35 + passo * 1.5 + ex, pz = z0 - fundo * 2.4;
            a.p = [px, a.p[1], pz];
            const andando = entra ? (k > .28 && k < .76) : (k > .3 && k < .86);
            a.o = { ...a.o, walk: andando ? f * .5 : 0, walkAmp: andando ? 1.1 : 0 };
            if ((entra && abre < .25 && k > .7) || (sai && abre < .25 && k < .2))
                a.h = .001; // a porta fechada esconde quem está lá dentro
            if (r.cam)
                r.cam = { ...r.cam, pos: [ex, 1.55, r.cam.pos[2] + .8], at: [ex, 1.35, z0 - 1.5] };
        }
        return r;
    };
})();
