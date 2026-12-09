"use strict";
// acoes.js — a cena mostra o que a fala diz: atividades com objeto (piano, computador, fogão, cama...),
// objetos que aparecem com um pulinho e desabam quando a fala cita, e multidão quando a fala fala de muita gente.
(() => {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const C = (p, s, c, m) => ({ m: 'cyl', p, s, c, ...m }), Bx = (p, s, c, m) => ({ p, s, c, ...m }), Sp = (p, s, c, m) => ({ m: 'sph', p, s, c, ...m });
    // ---------- peças 3D das atividades (base no chão, centro em x=0, frente para a câmera) ----------
    const P3 = {
        piano: () => [Bx([0, .55, 0], [1.4, 1.1, .55], '#2a2230', { tex: 'planks' }), Bx([0, .8, .32], [1.36, .07, .18], '#f4f1ea'),
            ...[...Array(9)].map((_, i) => Bx([-.56 + i * .14, .84, .3], [.05, .05, .1], '#1b1820', { ink: 0 })), Bx([0, 1.12, -.02], [1.44, .06, .6], '#3a3040'),
            ...[-.6, .6].map(x => Bx([x, .2, .3], [.08, .4, .12], '#2a2230')), Bx([.35, 1.3, -.1], [.3, .36, .03], '#f6f0dc')],
        computador: () => [Bx([0, .72, 0], [1.1, .06, .6], '#a5703f', { tex: 'planks' }), ...[-.48, .48].map(x => Bx([x, .35, 0], [.06, .7, .55], '#7a4a2e')),
            Bx([0, 1.12, -.12], [.7, .46, .05], '#26242c'), Bx([0, 1.12, -.09], [.62, .38, .02], '#7fd0ff', { glow: true, ink: 0 }), Bx([0, .86, -.12], [.08, .22, .06], '#26242c'),
            Bx([0, .77, .12], [.5, .03, .16], '#3a3d46'), Sp([.34, .78, .12], [.08, .04, .1], '#3a3d46')],
        fogao: f => [Bx([0, .45, 0], [.9, .9, .6], '#e8e4dc'), Bx([0, .45, .31], [.6, .45, .02], '#2a2630'), ...[-.2, .2].flatMap(x => [C([x, .91, -.05], [.22, .02, .22], '#3a3a40'),
                C([x, .925, -.05], [.16, .01, .16], '#ff7a2a', { glow: Math.sin(f / 3 + x * 9) > -.6, ink: 0 })]), C([-.2, 1.02, -.05], [.3, .16, .3], '#8a8f99'), Bx([.02, 1.05, -.05], [.32, .03, .05], '#5a5f68')],
        cama: () => [Bx([0, .28, 0], [1.9, .3, 1], '#7a4a2e', { tex: 'planks' }), Bx([0, .48, 0], [1.8, .14, .92], '#f4f1ea'), Bx([.35, .56, 0], [1.1, .06, .94], '#5a7ad6'),
            Bx([-.72, .62, 0], [.34, .16, .6], '#ffffff'), Bx([-.95, .6, 0], [.08, .9, 1], '#7a4a2e', { tex: 'planks' })],
        mesa: f => [Bx([0, .74, 0], [1.2, .06, .7], '#a5703f', { tex: 'planks' }), ...[-.5, .5].flatMap(x => [-.25, .25].map(z => Bx([x, .36, z], [.07, .72, .07], '#7a4a2e'))),
            C([0, .78, .05], [.42, .02, .42], '#ffffff'), Sp([0, .83, .05], [.26, .1 + Math.sin(f / 9) * .005, .2], '#e0a050'), C([.4, .84, -.1], [.1, .16, .1], '#bfe3ff')],
        livro: () => [Bx([0, .72, 0], [1, .06, .6], '#a5703f', { tex: 'planks' }), ...[-.42, .42].map(x => Bx([x, .35, 0], [.06, .7, .55], '#7a4a2e')),
            ...[0, 1, 2].map(i => Bx([-.2, .79 + i * .06, 0], [.34, .05, .26], ['#d6403a', '#2f6fd6', '#3f9a5b'][i])), C([.3, .9, -.1], [.04, .3, .04], '#2a2630'), Sp([.3, 1.08, -.1], [.2, .12, .2], '#ffe7a3', { glow: true })],
        pintar: () => [...[[-.28, -.2], [.28, -.2], [0, .25]].map(([x, z]) => Bx([x, .8, z * .5], [.05, 1.6, .05], '#8a5a32', { rz: x * -.25 })),
            Bx([0, 1.1, .05], [.8, .6, .04], '#fffaf0'), Bx([-.12, 1.14, .08], [.3, .2, .01], '#ffd23a', { ink: 0 }), Bx([.14, 1.02, .08], [.26, .18, .01], '#3f8ad6', { ink: 0 }), Bx([0, .78, .06], [.84, .04, .1], '#8a5a32')],
        tv: f => [Bx([0, .3, 0], [1.3, .6, .4], '#6a4a7a'), Bx([0, .7, 0], [1.3, .3, .1], '#6a4a7a'), ...[-.6, .6].map(x => Bx([x, .45, 0], [.14, .4, .42], '#5a3a6a')),
            Bx([0, .25, -1.5], [.8, .5, .3], '#7a4a2e', { tex: 'planks' }), Bx([0, .85, -1.5], [1.1, .66, .06], '#1b1820'), Bx([0, .85, -1.46], [1, .56, .02], Math.floor(f / 8) % 2 ? '#7fd0ff' : '#9fe0b0', { glow: true, ink: 0 })],
        musculacao: () => [Bx([0, .3, 0], [1.2, .1, .36], '#2a2630'), ...[-.45, .45].map(x => Bx([x, .15, 0], [.08, .3, .3], '#5a5f68')), C([0, .9, -.3], [.04, 1.2, .04], '#8a8f99', { rz: Math.PI / 2 }),
            ...[-.6, .6].map(x => C([x, .9, -.3], [.36, .08, .36], '#26242c', { rz: Math.PI / 2 })), ...[-.62, .62].map(x => C([x, .7, -.3], [.06, 1.4, .06], '#5a5f68'))],
        microfone: () => [C([0, .02, 0], [.36, .04, .36], '#26242c'), C([0, .75, 0], [.04, 1.5, .04], '#5a5f68'), Sp([0, 1.55, .02], [.12, .16, .12], '#3a3d46'), Bx([0, 1.45, .02], [.14, .06, .1], '#26242c')],
        plantas: () => [...[[-.3, 0, '#d6803a'], [.15, -.1, '#c9602a'], [.45, .1, '#e0a050']].flatMap(([x, z, c], i) => [C([x, .18, z], [.3, .36, .3], c), Sp([x, .5, z], [.42, .44, .42], ['#4f9a52', '#3f8a4a', '#5aa856'][i], { tex: 'grass' }),
                Sp([x + .08, .74, z + .05], [.12, .12, .12], ['#ff6f91', '#ffd166', '#c77dff'][i])])],
        caixas: () => [Bx([0, .3, 0], [.6, .6, .6], '#c9955a', { tex: 'planks' }), Bx([.1, .82, -.05], [.46, .44, .46], '#b8844a', { tex: 'planks' }), Bx([-.62, .22, .1], [.44, .44, .44], '#c9955a', { tex: 'planks' }),
            Bx([0, .6, .31], [.6, .05, .02], '#e8dcc0', { ink: 0 })],
        escrever: () => [Bx([0, .72, 0], [1, .06, .6], '#a5703f', { tex: 'planks' }), ...[-.42, .42].map(x => Bx([x, .35, 0], [.06, .7, .55], '#7a4a2e')),
            Bx([0, .76, .05], [.4, .01, .3], '#fffaf0'), C([.16, .8, .05], [.025, .3, .025], '#d6403a', { rz: 1.1 })]
    };
    // ---------- objetos 2D na mão (espaço do personagem: mão direita em x,y) ----------
    const NA_MAO = {
        telefone: (c, x, y) => { blob(c, '#26242c', () => c.roundRect(x - 26, y - 70, 52, 96, 12), 9); blob(c, '#7fd0ff', () => c.roundRect(x - 17, y - 60, 34, 70, 6), 0); },
        livro: (c, x, y) => { poly(c, '#2f6fd6', [[x - 70, y - 50], [x + 10, y - 62], [x + 10, y + 36], [x - 70, y + 48]], 10); poly(c, '#d6403a', [[x + 10, y - 62], [x + 90, y - 50], [x + 90, y + 48], [x + 10, y + 36]], 10); line(c, [[x + 10, y - 62], [x + 10, y + 36]], 6); },
        vassoura: (c, x, y) => { line(c, [[x + 40, y - 300], [x - 20, y + 260]], 16, '#8a5a32'); poly(c, '#e8c060', [[x - 80, y + 250], [x + 40, y + 260], [x + 10, y + 380], [x - 120, y + 370]], 10); },
        regador: (c, x, y) => {
            blob(c, '#3f9a5b', () => c.roundRect(x - 50, y - 20, 110, 90, 18), 10);
            line(c, [[x + 55, y + 10], [x + 150, y - 50]], 16, '#3f9a5b');
            curva(c, [x - 40, y - 20], [x + 5, y - 80], [x + 50, y - 20], 12, '#2a6a3a');
            for (let i = 0; i < 4; i++)
                line(c, [[x + 150 + i * 6, y - 40 + i * 8], [x + 165 + i * 8, y + 20 + i * 12]], 5, '#7fd0ff');
        },
        caixa: (c, x, y) => { poly(c, '#c9955a', [[x - 110, y - 120], [x + 30, y - 120], [x + 30, y + 10], [x - 110, y + 10]], 12); line(c, [[x - 110, y - 60], [x + 30, y - 60]], 6, '#8a5a32'); },
        violao: (c, x, y) => {
            blob(c, '#c9772f', () => { c.ellipse(x - 90, y + 30, 75, 62, -.5, 0, 7); }, 11);
            blob(c, '#c9772f', () => c.ellipse(x - 20, y - 30, 52, 44, -.5, 0, 7), 11);
            dot(c, x - 60, y + 8, 18, '#2a1608');
            line(c, [[x - 10, y - 40], [x + 150, y - 160]], 18, '#5a3a22');
        },
        halter: (c, x, y) => { line(c, [[x - 60, y], [x + 60, y]], 12, '#5a5f68'); for (const d of [-60, 60])
            blob(c, '#26242c', () => c.roundRect(x + d - 16, y - 40, 32, 80, 8), 8); },
        pincel: (c, x, y) => { line(c, [[x, y], [x + 70, y - 90]], 10, '#8a5a32'); dot(c, x + 78, y - 100, 14, '#3f8ad6'); },
        microfone: (c, x, y) => { line(c, [[x, y], [x - 10, y - 70]], 18, '#26242c'); dot(c, x - 12, y - 92, 30, '#5a5f68'); }
    };
    const ACOES = [
        [/\b(piano|teclado musical|tocou piano|tocava piano)/, 'piano', 'estende'], [/\b(computador|notebook|programa|digit|internet|e-?mail)/, 'computador', 'frente'],
        [/\b(fogao|cozinh|cozinha|panela|fritou|frit|ferveu|receita)/, 'fogao', 'segura'], [/\b(cama|dorm|deitou|cochil|sono)/, 'cama', 'encolhe'],
        [/\b(comeu|comer|jantar|almoc|cafe da manha|refeicao|mesa)/, 'mesa', 'frente'], [/\b(leu|lendo|ler|livro|estud|biblioteca)/, 'livro', 'segura', 'livro'],
        [/\b(pint|quadro|tela de pintura|artista)/, 'pintar', 'aponta', 'pincel'], [/\b(televisao|tv|assistiu|assistindo|novela|sofa)/, 'tv', 'aponta'],
        [/\b(academia|malh|musculac|halter|treino)/, 'musculacao', 'maos_alto', 'halter'], [/\b(cant|show|microfone|palco)/, 'microfone', 'segura', 'microfone'],
        [/\b(reg(ou|ar|ava|ando) (as |a )?(planta|flor|jardim|horta)|regador|vaso de flor)/, 'plantas', 'estende', 'regador'], [/\b(mudanca|carreg|caixas)/, 'caixas', 'frente', 'caixa'],
        [/\b(escreveu|escrever|carta|caderno|anot)/, 'escrever', 'frente'], [/\b(ligou|telefon|celular|ligacao)/, null, 'estende', 'telefone'],
        [/\b(varr|vassoura|limp(ou|ar|ava|eza))/, null, 'segura', 'vassoura'], [/\b(violao|guitarra)/, null, 'frente', 'violao']
    ];
    const DESABA = /\b(desab|despenc|desmoron|tombou|caiu|cairam|quebrou|ruiu|desabou)/, MULTIDAO = /\b(multid|plateia|torcida|o povo|todo mundo|a cidade inteira|a corte inteira|a turma|a escola inteira|a sala inteira|a vila inteira|a familia inteira|a plateia|o publico|a galera|riram|vaiou|vaiaram|aplaud)/;
    // quem faz a ação é um bicho ("o passarinho cantou")? então o personagem não ganha o objeto da ação
    const doBicho = (t, re) => { const m = t.match(re); if (!m || !window.DIRECAO || !DIRECAO.ehBicho)
        return false; const antes = t.slice(0, m.index).split(/[.!?;]/).pop(); return DIRECAO.ehBicho(antes); };
    // "Lia ouviu piano": o piano é um SOM que vem de longe (da casa ao lado), não um objeto ao lado dela. Só aparece se alguém toca, senta, vê ou olha para ele.
    const OUVIDO_ANTES = /\b(ouv|escut|som d|sons d|barulh\w* d|vinha d|vindo d|vinham d|musica d|ruido d)\w*\s+(\w+\s+){0,2}$/, USO_VISTO = /\b(toc(ou|ava|ando|aram)|sent(ou|ada|ado)|viu|olhou|abriu|aproximou)\b/;
    const soOuvido = (fl, re) => { const m = fl.match(re); if (!m || m.index == null)
        return false; return OUVIDO_ANTES.test(fl.slice(Math.max(0, m.index - 30), m.index)) && !USO_VISTO.test(fl); };
    const acaoDe = (s) => { const t = norm(s.fala) + ' ' + norm(s.obj); for (const [re, peca, gesto, mao] of ACOES)
        if (re.test(t) && !doBicho(norm(s.fala), re) && !soOuvido(norm(s.fala), re))
            return { peca, gesto, mao }; return null; };
    // gira a lista em volta de um pivô no chão (tombar para o lado)
    const tomba = (L, a, px) => L.map((o) => { const dx = o.p[0] - px, dy = o.p[1], c = Math.cos(-a), s = Math.sin(-a); return { ...o, p: [px + dx * c - dy * s, Math.max(.02, dx * s + dy * c), o.p[2]], rz: (o.rz || 0) - a }; });
    const GENTE = ['cidadao', 'mulher', 'jovem', 'idosa', 'idoso', 'mulher2', 'menina', 'crianca', 'garcom', 'professor', 'padeiro', 'chefe'];
    window.ACOES = { acaoDe, P3, NA_MAO, DESABA, MULTIDAO, soOuvido };
    // ---------- tamanho do personagem principal: encolher (formiga), crescer (gigante), voltar ao normal ----------
    const PEQ = /\b(tamanho de (uma |um )?(formiga|inseto|grao|ervilha|moeda|dedo|joaninha|pulga)|encolh|minuscul|pequenininh|virou (uma )?formiga|ficou (bem )?pequen)/, GRANDE = /\b(gigante|cresceu|crescendo|enorme|tamanho de (um |uma )?(predio|arvore|montanha|casa))/, NORMAL = /\b(volt(a|ou|ar|ando) (ao|a ser|pro|para o) (seu )?(normal|tamanho)|tamanho normal|desencolh|voltou ao normal)/;
    const ESC_PEQ = .12, ESC_GRANDE = 2.6;
    function escalas(i) {
        let e = 1, antes = 1;
        for (let k = 0; k <= i && k < CENAS.length; k++) {
            antes = e;
            const t = norm(CENAS[k].fala);
            const ex = +(CENAS[k].escala ?? 0);
            if (ex > 0 && isFinite(ex))
                e = ex;
            else if (NORMAL.test(t))
                e = 1;
            else if (PEQ.test(t))
                e = ESC_PEQ;
            else if (GRANDE.test(t))
                e = ESC_GRANDE;
        }
        return [antes, e];
    }
    window.ACOES.escalas = escalas;
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r.actors || !r.actors.length)
            return r;
        const a = acaoDe(s), t = norm(s.fala), k = lim(f / Math.max(1, n - 1));
        {
            const i = CENAS.indexOf(s), [e0, e1] = i >= 0 ? escalas(i) : [1, 1], at0 = r.actors[0];
            if (at0 && (e0 !== 1 || e1 !== 1)) {
                // na cena da mudança, encolhe/cresce na primeira metade, com um pulinho no fim
                const q = e0 === e1 ? 1 : CURVA.passa(lim(k / .55)), e = Math.max(.02, e0 + (e1 - e0) * q);
                at0.h *= e;
                if (r.actors[1] && s.p2 && e > 1)
                    r.actors[1].p = [r.actors[1].p[0] * (1 + e * .35), r.actors[1].p[1], r.actors[1].p[2] - (e - 1) * .6];
                const [x, , z] = at0.p, h = 1.65 * e, c0 = r.cam;
                if (e < 1) {
                    const m = Math.min(1, (1 - e) / (1 - ESC_PEQ)); // câmera desce ao chão, perto do personagem pequeno
                    const pos = [x + (c0.pos[0] - x) * .1, Math.max(.16, h * 1.5), z + Math.max(.9, h * 7)], at = [x, h * .7, z];
                    r.cam = { ...c0, pos: mist(c0.pos, pos, m), at: mist(c0.at, at, m), fov: (c0.fov || 40) + 6 * m, near: .02 };
                    if (r.actors[1] && s.p2)
                        r.actors[1].p = [x + .55, r.actors[1].p[1], z - .7]; // o outro, do tamanho normal, vira um gigante ao lado
                }
                else if (e > 1) {
                    const m = Math.min(1.6, (e - 1) / (ESC_GRANDE - 1)); // câmera se afasta e sobe para caber o gigante
                    r.cam = { ...c0, pos: [c0.pos[0], c0.pos[1] * (1 + 1.6 * m), c0.pos[2] + (c0.pos[2] - z) * 2.1 * m], at: [c0.at[0], c0.at[1] + h * .42 * m, c0.at[2]] };
                }
            }
        }
        if (a) {
            const ator0 = r.actors[0];
            if (window.OBJETOS && OBJETOS.objetoDe(s) && r.actors.length > ((s.p2 ? 2 : 1)))
                r.actors.pop(); // a atividade substitui o objeto avulso
            if (ator0 && ator0.o && !(CHARS[s.p1] || {}).draw) {
                const g = POSE[a.gesto] || POSE.repouso;
                ator0.o = { ...ator0.o, armR: g[1], ...(a.gesto === 'maos_alto' || a.gesto === 'frente' || a.gesto === 'encolhe' ? { armL: g[0] } : {}) };
                if (a.mao && NA_MAO[a.mao]) {
                    const fn = NA_MAO[a.mao];
                    ator0.o.hold = (c, x, y) => fn(c, x, y);
                }
                if (a.peca === 'cama')
                    ator0.o = { ...ator0.o, zzz: f, face: /dorm|sono|cochil/.test(t) ? 'sono' : ator0.o.face };
            }
            if (a.peca && P3[a.peca] && ator0) {
                const lado = ator0.p[0] > .3 ? -1 : 1;
                if (!s.p2)
                    ator0.p = [ator0.p[0] - lado * .22, ator0.p[1], ator0.p[2]];
                const [x, , z] = ator0.p, px = x + lado * (a.peca === 'cama' || a.peca === 'tv' ? 1.05 : .8), pz = z - .25;
                // aparece com um pulinho no começo da cena
                const e = Math.min(1, mola(f / 30, 2.2, .45)), sc = Math.max(.001, e);
                let L = P3[a.peca](f).map((o) => ({ ...o, p: [o.p[0] * sc, o.p[1] * sc, o.p[2] * sc], s: o.s.map(v => v * sc) }));
                if (DESABA.test(t)) {
                    const hObj = Math.max(.4, ...L.map(o => o.p[1] + (o.s ? o.s[1] / 2 : 0))), q = window.FIS ? Math.min(1.5, FIS.tombo(hObj, Math.max(0, (f - n * .12) / 30), .12, FIS.gDe(s.mundo))) / 1.25 : CURVA.entrada(lim((k - .35) / .45));
                    if (q > 0) {
                        L = tomba(L, -q * 1.25 * lado, -.7 * lado);
                        r.cam = abalo(r.cam, f, Math.round(n * .8), .05);
                    }
                }
                if (a.peca === 'cama')
                    r._cama = [px, pz, .5];
                L = at(L, px, pz, lado > 0 ? -.35 : .35);
                {
                    const m = P3[a.peca](0).reduce((q, o) => ({ x0: Math.min(q.x0, o.p[0] - o.s[0] / 2), x1: Math.max(q.x1, o.p[0] + o.s[0] / 2), z0: Math.min(q.z0, o.p[2] - o.s[2] / 2), z1: Math.max(q.z1, o.p[2] + o.s[2] / 2), h: Math.max(q.h, o.p[1] + o.s[1] / 2) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, h: 0 }), gs = (r._grupos || (r._grupos = [])), gid = gs.length;
                    gs.push({ nm: a.peca, cx: px + (m.x0 + m.x1) / 2, cz: pz + (m.z0 + m.z1) / 2, w: m.x1 - m.x0, d: m.z1 - m.z0, y0: 0, h: m.h, ceu: false, ativ: true });
                    L = L.map(o => ({ ...o, _g: gid }));
                }
                (r.near || (r.near = [])).push(...L);
            }
        }
        // multidão no fundo quando a fala fala de muita gente
        if (MULTIDAO.test(t) && !r.gray) {
            const ri = /\b(riu|riram|rindo|gargalh|deboch|zombou)/.test(t), vaia = /\b(vai(a|ou|aram)|bravo|revolt)/.test(t), face = ri ? 'riso' : vaia ? 'bravo' : /\b(aplaud|comemor|vibr)/.test(t) ? 'euforia' : 'surpresa';
            const disp = GENTE.filter(id => CHARS[id] && !CHARS[id].draw);
            for (let i = 0; i < 12; i++) {
                const id = disp[(i * 5 + (s.fala || '').length) % disp.length], fila = i % 2, x = -2.4 + (i >> 1) * .95 + fila * .45, z = -2.2 - fila * .9, h = 1.5 + ((i * 7) % 4) * .06;
                const ps = POSE[ri || face === 'euforia' ? (i % 3 ? 'aberto' : 'maos_alto') : vaia ? 'aponta' : 'repouso'];
                const o = { ...CHARS[id].o, t: f + i * 13, face, armL: ps[0], armR: ps[1] };
                const pulo = (ri || face === 'euforia') ? Math.abs(Math.sin((f + i * 7) / 5)) * .05 : 0;
                r.actors.push(Object.assign(ator(o, [x, pulo, z], h), { shadow: false, gray: r.gray || 0 }));
            }
        }
        return r;
    };
})();
