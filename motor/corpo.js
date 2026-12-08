"use strict";
// corpo.ts — movimentos do corpo do personagem principal, pela fala: sentar e levantar da cadeira, deitar no chão ou na cama,
// levantar da cama, voar, nadar; e o ASTRONAUTA (personagem com traje, capacete e mochila).
// Tudo é função do quadro f (nada depende do quadro anterior) e o desenho continua sendo o do "jovem": o corpo é o mesmo drawChar,
// só que sentado/deitado/inclinado por interpolação contínua (sitK) e transformação, para a transição aparecer de verdade.
(() => {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const E = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); }; // suaviza começo e fim
    const clamp = (x) => Math.max(0, Math.min(1, x));
    // ---------- astronauta: personagem novo (traje branco, capacete de vidro, mochila de oxigênio) ----------
    if (typeof CHARS !== 'undefined' && !CHARS.astronauta) {
        CHARS.astronauta = { nome: 'Astronauta', o: { color: '#f2f4f8', style: 'curto', hair: '#5a3624', traje: true, mochila: true, capacete: true, detail: [] }, escala: 1 };
    }
    // ---------- o que a fala pede ----------
    const VERBOS = [
        ['nadar', /\b(nad(a|ou|ando|ar|aram|ava)|mergulh(a|ou|ando|ar))\b/],
        ['voar', /\b(voa|voou|voando|voar|voavam)\b/],
        ['flutuar', /\b(flutu(a|ou|ando|ar|aram)|levit(a|ou|ando|ar)|pairou|pairando)\b/],
        ['levantar', /\b(levant(a|ou|ando|ar|aram)|ficou de pe|ergueu-se|saiu da cama)\b/],
        ['deitar', /\b(deit(a|ou|ando|ar|aram)|se deitou|estatelou)\b/],
        ['sentar', /\b(sent(a|ou|ando|ar|aram)|se sentou)\b/],
        ['agachar', /\b(agach(a|ou|ando|ar|aram)|se abaix(ou|a|ando|ar)|ficou de cocoras|de cocoras)\b/],
        ['moto_sobe', /\b(subiu|sobe|subindo|montou|monta|montando)\b[^.!?]{0,15}\b(moto|motocicleta|scooter|bicicleta|bike)/],
        ['moto_desce', /\b(desceu|desce|descendo|apeou)\b[^.!?]{0,15}\b(moto|motocicleta|scooter|bicicleta|bike)/],
        ['carro_entra', /\b(entrou|entra|entrando|embarcou|subiu)\b[^.!?]{0,15}\b(carro|taxi|automovel|viatura|ambulancia)/],
        ['carro_sai', /\b(saiu|sai|saindo|desceu)\b[^.!?]{0,15}\b(do|de|da) (carro|taxi|automovel|viatura|ambulancia)/],
        ['porta_abre', /\babr(iu|ir|indo|e|iram)\b[^.!?]{0,20}\bporta/],
        ['porta_fecha', /\bfech(ou|ar|ando|a|aram)\b[^.!?]{0,20}\bporta/],
        ['porta_entra', /\b(entr(ou|ar|ando|aram)|atravess(ou|ando|ar)|pass(ou|ando|ar) pela)\b[^.!?]{0,25}\bporta/],
        ['porta_sai', /\bsai(u|r|ndo)\b[^.!?]{0,25}\bporta/]
    ];
    const NAO_VOA = /\b(aviao|helicoptero|passaro|passarinho|pombo|aguia|gaviao|borboleta|abelha|mosca|morcego|drone|foguete|nave|balao|pipa|papagaio|andorinha|ave|aves|coruja|urubu|mosquito)\b/;
    const NAO_NADA = /\b(peixe|peixes|baleia|golfinho|tubarao|pato|patos|cisne|tartaruga|polvo|foca|sapo|jacare|lula|orca|raia|sereia|pinguim|marlim|enguia)\b/;
    const CADEIRA = /\b(cadeira|poltrona|banquinho|carteira|sofa|escrivaninha|mesa)\b/, CAMA = /\b(cama|sofa|rede|colchao|beliche)\b/, CHAO = /\b(chao|grama|areia|piso|tapete|calcada|asfalto|terra)\b/;
    // o verbo que aparece primeiro na fala decide; quem faz a ação tem de ser o personagem (não um bicho nem um veículo)
    function movimentoDe(fala) {
        const t = norm(fala);
        let melhor = null;
        for (const [k, re] of VERBOS) {
            const m = re.exec(t);
            if (!m)
                continue;
            const antes = t.slice(0, m.index).split(/[.!?;]/).pop() || '';
            if (k === 'voar' && NAO_VOA.test(antes + ' ' + (t.slice(m.index).split(/[.!?;]/)[0] || '').replace(/\b(sobre|por cima|acima)\b.*$/, '')))
                continue;
            if (k === 'nadar' && NAO_NADA.test(antes))
                continue;
            if (!melhor || m.index < melhor.i)
                melhor = { k, i: m.index };
        }
        if (!melhor)
            return null;
        const dorme = /\b(dorm|sono|cochil|ronc)/.test(t);
        switch (melhor.k) {
            case 'nadar': return { tipo: 'nadar' };
            case 'agachar': return { tipo: 'agacha' };
            case 'moto_sobe':
            case 'moto_desce':
            case 'carro_entra':
            case 'carro_sai':
            case 'porta_abre':
            case 'porta_fecha':
            case 'porta_entra':
            case 'porta_sai': return { tipo: melhor.k };
            case 'voar': return { tipo: 'voar' };
            case 'flutuar': return { tipo: 'flutua' };
            case 'sentar': return CADEIRA.test(t) ? { tipo: 'senta_cadeira' } : null; // banco/chão: já é a postura "sentado" da direção de arte
            case 'levantar': {
                const dep = t.slice(melhor.i).split(/[.!?;]/)[0].split(/\be\b/)[0]; // só o que vem depois do verbo, até o próximo "e"
                return CAMA.test(dep) ? { tipo: 'levanta_cama' } : /\b(cadeira|poltrona|sofa|mesa|escrivaninha|carteira)\b/.test(dep) ? { tipo: 'levanta_cadeira' } : CHAO.test(dep) ? { tipo: 'levanta_chao' } : null;
            }
            case 'deitar': return CAMA.test(t) ? { tipo: 'deita_cama', dorme } : { tipo: 'deita_chao', dorme };
        }
        return null;
    }
    // ---------- peças 3D: a cadeira (atrás do personagem sentado) ----------
    const cadeira3D = (x, z, sc) => {
        const P = (p, s, c) => ({ p: [x + p[0] * sc, p[1] * sc, z + p[2] * sc], s: [s[0] * sc, s[1] * sc, s[2] * sc], c, tex: 'planks' });
        return [P([0, .46, 0], [.5, .06, .5], '#a5703f'), ...[-.21, .21].flatMap(dx => [-.21, .21].map(dz => P([dx, .22, dz], [.05, .44, .05], '#7a4a2e'))), P([0, .8, -.23], [.5, .6, .05], '#a5703f')];
    };
    // ---------- a porta de verdade: batente + folha que gira na dobradiça (k = 0 fechada, 1 aberta) ----------
    const porta3D = (x, z, k, sc) => {
        const P = (p, s, c, m) => ({ p: [x + p[0] * sc, p[1] * sc, z + p[2] * sc], s: [s[0] * sc, s[1] * sc, s[2] * sc], c, ...m }), th = k * 1.55, w = .8;
        return [P([0, 1.0, -.02], [w + .1, 2.0, .02], '#1a1320', { ink: 0 }), P([-.45, 1.05, 0], [.08, 2.1, .1], '#e8dcc0'), P([.45, 1.05, 0], [.08, 2.1, .1], '#e8dcc0'), P([0, 2.12, 0], [1, .08, .1], '#e8dcc0'),
            { p: [x + (-.4 + Math.cos(th) * w / 2) * sc, 1.0 * sc, z + Math.sin(th) * w / 2 * sc], s: [w * sc, 2.0 * sc, .05 * sc], c: '#7a4a2e', tex: 'planks', ry: -th },
            { p: [x + (-.4 + Math.cos(th) * w * .86) * sc, 1.0 * sc, z + (Math.sin(th) * w * .86 + .04) * sc], s: [.07 * sc, .07 * sc, .07 * sc], c: '#e0b23c', m: 'sph', ink: 0 }];
    };
    const ID_MOTO = (t) => /scooter/.test(t) ? 'moto_scooter' : /bicicleta|bike/.test(t) ? 'bicicleta' : 'moto_esportiva';
    const ID_CARRO = (t) => /taxi/.test(t) ? 'taxi' : /viatura/.test(t) ? 'viatura' : /ambulancia/.test(t) ? 'ambulancia' : 'carro_hatch';
    // o diretor (ou o "tudo que a fala diz aparece") já pôs uma cadeira/porta/cama parada: tira, porque aqui ela é animada
    const tiraGrupos = (r, re) => { const G = r._grupos || []; const fora = new Set(); G.forEach((g, i) => { if (re.test(g.nm)) {
        fora.add(i);
        g.w = 0;
        g.d = 0;
    } }); if (fora.size && r.near)
        r.near = r.near.filter((o) => !(o._g != null && fora.has(o._g))); if (re.test('cama'))
        r._cama = undefined; };
    // o adesivo/emoji que a fala chamou (a 🚪 da fala "entrou pela porta", a 🪑 da cadeira...) sai: aqui o objeto é de verdade e animado
    const tiraAdesivo = (r, re) => { r.actors = r.actors.filter((a, i) => i === 0 || !(a._obj && re.test(a._obj))); };
    const SEM_VEIC = (r) => { r.actors = r.actors.filter((a) => !a._veic); };
    // faz o personagem desaparecer aos poucos (entrou no carro / passou pela porta) ou aparecer (saiu)
    const comAlfa = (a0, o, al) => { const d0 = a0.draw; a0.draw = (c) => { c.save(); c.globalAlpha = clamp(al); if (d0)
        d0(c);
    else
        drawChar(c, o); c.restore(); }; };
    // ---------- as poses ----------
    const girar = (c, ang, py, dy = 0) => { c.translate(300, py + dy); c.rotate(ang); c.translate(-300, -py); };
    function aplica(mov, s, f, n, r, prevVoando) {
        const a0 = r.actors[0], o0 = a0.o, p = clamp(f / Math.max(1, n * .72)), x0 = a0.p[0], z0 = a0.p[2], dir = x0 > .3 ? -1 : 1, h = a0.h, sc = h / 1.65;
        const ps = POSE;
        if (mov.tipo === 'senta_cadeira' || mov.tipo === 'levanta_cadeira') {
            tiraGrupos(r, /cadeira|poltrona|banquinho|carteira/);
            tiraAdesivo(r, /cadeira|poltrona|banco|sofa/);
            const K = E(mov.tipo === 'senta_cadeira' ? p : 1 - p);
            a0.o = { ...o0, sitK: K, sitFundo: 40, walk: undefined, armL: ps.repouso[0], armR: ps.repouso[1] };
            a0.draw = undefined;
            {
                const gs = (r._grupos || (r._grupos = [])), gid = gs.length;
                gs.push({ nm: 'cadeira', cx: x0, cz: z0 - .2 * sc, w: .5 * sc, d: .5 * sc, y0: 0, h: .86 * sc, ceu: false });
                (r.near || (r.near = [])).push(...cadeira3D(x0, z0 - .2 * sc, sc).map(o => ({ ...o, _g: gid })));
            }
        }
        else if (mov.tipo === 'deita_cama' || mov.tipo === 'deita_chao' || mov.tipo === 'levanta_cama' || mov.tipo === 'levanta_chao') {
            const cama = mov.tipo.endsWith('cama'), deita = mov.tipo.startsWith('deita'), L = E(deita ? p : 1 - p);
            tiraAdesivo(r, /cama|sofa/);
            if (!cama)
                tiraGrupos(r, /^cama$/); // deitar no chão: a cama que o "deitou" chamou não tem de aparecer
            const a = E(clamp(L / .3)), b = E(clamp((L - .3) / .7)), K = a * (1 - b), fundo = cama ? 40 : 110;
            const rosto = mov.dorme && b > .85 ? { face: 'sono', zzz: f, lid: .1 } : {};
            const o = { ...o0, ...rosto, sitK: K, sitFundo: fundo, walk: undefined, armL: mist(ps.repouso[0], [200, 760], b), armR: mist(ps.repouso[1], [400, 760], b) };
            if (cama && r._cama) {
                a0.p = [x0 + (r._cama[0] - x0) * b, .5 * b, z0 + (r._cama[1] - z0) * b];
            }
            a0.o = o;
            a0.draw = (c) => { c.save(); girar(c, -Math.PI / 2 * b, 540, 235 * b); drawChar(c, o); c.restore(); };
        }
        else if (mov.tipo === 'voar') {
            // VOAR (estilo Superman): agacha, dá o impulso, deita no ar com um braço esticado à frente e segue RETO, em linha, no controle
            const ja = prevVoando, imp = ja ? 1 : E(clamp((f - n * .2) / (n * .2))), agacha = ja ? 0 : E(clamp(f / (n * .16))) * (1 - E(clamp((f - n * .18) / (n * .06)))), cruza = clamp((f - n * (ja ? 0 : .38)) / Math.max(1, n * (ja ? 1 : .62)));
            const super_ = /super|capa|heroi/.test(norm(s.fala)), alt = imp * 1.0 + Math.sin(f / 16) * .02 * imp, ang = dir * Math.PI / 2 * (.97 * imp) - dir * .1 * imp; // inclina um pouco para cima, como quem sobe
            const flut = Math.sin(f * .7) * 7;
            const o = { ...o0, sitK: agacha > .01 ? agacha * .75 : undefined, sitFundo: 110, semPernas: imp > .05, walk: undefined, face: imp > .5 ? 'determinado' : o0.face, look: [dir * 12 * imp, -6 * imp], turn: dir * .5 * imp, tilt: -dir * (Math.PI / 2) * .8 * imp,
                armL: mist(ps.repouso[0], [255, 760], imp), armR: mist(ps.repouso[1], [300, -30], imp) }; // um punho à frente (para cima no corpo deitado), o outro colado ao lado
            a0.p = [x0 + dir * (-.7 + 1.4 * cruza), alt, z0];
            a0.o = o;
            a0.draw = (c) => {
                c.save();
                girar(c, ang, 540);
                if (super_ && imp > .2) {
                    const w = Math.sin(f / 2.2) * 30;
                    c.beginPath();
                    c.moveTo(236, 478);
                    c.lineTo(364, 478);
                    c.bezierCurveTo(430 + w, 640, 380 + w * 1.5, 820, 360 + w * 2, 960);
                    c.lineTo(250 + w * 2, 980);
                    c.bezierCurveTo(220 + w * 1.2, 820, 170 + w, 640, 236, 478);
                    c.closePath();
                    c.fillStyle = '#d6403a';
                    c.fill();
                    c.lineWidth = 15;
                    c.strokeStyle = INK;
                    c.lineJoin = 'round';
                    c.stroke();
                    line(c, [[300, 520], [296 + w, 900]], 6, 'rgba(255,255,255,.3)');
                }
                if (imp > .05)
                    for (const s2 of [-1, 1]) {
                        const P = [[300 + s2 * 14, 760], [300 + s2 * 12 + flut * s2 * .3, 860], [300 + s2 * 10 + flut * s2 * .6, 950]];
                        line(c, P, 34, 'rgba(255,255,255,.4)');
                        line(c, P, 27, INK);
                        c.fillStyle = INK;
                        c.beginPath();
                        c.ellipse(300 + s2 * 10 + flut * s2 * .6 - 6, 962, 38, 16, 0, 0, 7);
                        c.fill();
                    } // pernas retas e juntas, pés para trás
                drawChar(c, o);
                c.restore();
                if (imp > .5)
                    for (let i = 0; i < 6; i++) {
                        const y = 260 + i * 80 + ((f * 9 + i * 53) % 36), x1 = 300 - dir * (170 + ((f * 27 + i * 61) % 140));
                        line(c, [[x1, y], [x1 - dir * 150, y]], 9, 'rgba(255,255,255,.8)');
                    }
            };
        }
        else if (mov.tipo === 'flutua') {
            // FLUTUAR (como no espaço): sobe devagar, sem rumo, de pé, balançando de leve, braços soltos e pernas relaxadas — sem controle
            const u = E(clamp(f / Math.max(1, n * .4))), bal = Math.sin(f / 21);
            const o = { ...o0, sitK: .22 * u, sitFundo: 0, walk: undefined, tilt: (o0.tilt || 0) + bal * .07 * u, face: u > .5 ? 'surpresa' : o0.face, armL: mist(ps.repouso[0], [110, 600 + Math.sin(f / 17) * 26], u), armR: mist(ps.repouso[1], [490, 610 + Math.sin(f / 13) * 26], u) };
            a0.p = [x0 + Math.sin(f / 37) * .12 * u, u * (.55 + Math.sin(f / 19) * .1 + f / n * .45), z0];
            a0.o = o;
            a0.draw = (c) => { c.save(); girar(c, bal * .1 * u, 540); drawChar(c, o); c.restore(); };
        }
        else if (mov.tipo === 'agacha') {
            const K = E(clamp(p / .5));
            a0.o = { ...o0, sitK: K, sitFundo: 150, walk: undefined, armL: mist(ps.repouso[0], ps.frente[0], K), armR: mist(ps.repouso[1], ps.frente[1], K) };
            a0.draw = undefined;
        }
        else if (mov.tipo.startsWith('porta_')) {
            tiraGrupos(r, /^porta/);
            tiraAdesivo(r, /porta/);
            const t = mov.tipo, dx = x0 > .3 ? -1 : 1, px = x0 + dx * 1.05 * sc, pz = z0 - .75 * sc;
            const abre = t === 'porta_abre' ? E(clamp((p - .15) / .5)) : t === 'porta_fecha' ? 1 - E(clamp((p - .2) / .5)) : E(clamp(p / .3));
            const gs = (r._grupos || (r._grupos = [])), gid = gs.length;
            gs.push({ nm: 'porta', cx: px, cz: pz, w: 1, d: .3, y0: 0, h: 2.1 * sc, ceu: false });
            (r.near || (r.near = [])).push(...porta3D(px, pz, abre, sc).map(o => ({ ...o, _g: gid })));
            if (t === 'porta_abre' || t === 'porta_fecha') {
                a0.o = { ...o0, armR: abre > .02 && abre < .98 ? ps.aponta[1] : o0.armR };
                a0.draw = undefined;
            }
            else {
                const k = t === 'porta_entra' ? E(clamp((p - .3) / .55)) : 1 - E(clamp((p - .2) / .55)), o = { ...o0, walk: k > 0 && k < 1 ? k * 9 : undefined, walkAmp: 1.1 };
                a0.p = [x0 + (px - x0) * k, a0.p[1], z0 + (pz + .12 - z0) * k];
                a0.o = o;
                a0.draw = undefined;
                comAlfa(a0, o, 1 - Math.max(0, (k - .7) / .3));
            }
        }
        else if (mov.tipo === 'moto_sobe' || mov.tipo === 'moto_desce' || mov.tipo === 'carro_entra' || mov.tipo === 'carro_sai') {
            const moto = mov.tipo.startsWith('moto'), sobe = mov.tipo === 'moto_sobe' || mov.tipo === 'carro_entra', L = sobe ? p : 1 - p, lado = x0 > .3 ? -1 : 1, T = norm(s.fala);
            const id = moto ? ID_MOTO(T) : ID_CARRO(T), ch = CHARS[id], hv = moto ? 3.5 : 3.8, vx = x0 + lado * .45, vz = z0 - .15, xi = x0 - lado * 1.0;
            SEM_VEIC(r);
            tiraAdesivo(r, /moto|carro|bicicleta|taxi|onibus|automovel|viatura|ambulancia/);
            let piloto = 0, portaK = 0, motoA = 0, cx = xi, cy = 0, al = 1, K = 0;
            if (moto) {
                const seatX = vx + lado * (226 - 300) / 1000 * hv, seatY = (975 - 728) / 1000 * hv;
                const ap = E(clamp(L / .35)), sobeK = E(clamp((L - .35) / .3)), hand = E(clamp((L - .6) / .2));
                cx = xi + (vx - lado * .5 - xi) * ap + (seatX - (vx - lado * .5)) * sobeK;
                cy = (seatY * sobeK) + Math.sin(sobeK * Math.PI) * .25;
                K = .55 * sobeK;
                al = 1 - hand;
                piloto = hand;
            }
            else {
                const doorX = vx + (298 - 300) / 1000 * hv, ap = E(clamp(L / .3));
                cx = xi + (doorX - xi) * ap;
                portaK = E(clamp((L - .3) / .15)) * (1 - E(clamp((L - .75) / .2)));
                al = 1 - E(clamp((L - .45) / .2));
                motoA = E(clamp((L - .5) / .2));
            }
            const oC = { ...o0, walk: L > 0 && L < .35 ? L * 18 : undefined, walkAmp: .9, sitK: K || undefined, sitFundo: 40 };
            a0.p = [cx, cy, z0 + (moto ? 0 : .35)];
            a0.o = oC;
            a0.draw = undefined;
            if (al < 1)
                comAlfa(a0, oC, al);
            const o = { t: 0, portaK, motoA, semMotorista: false, ...(ch && ch.o), piloto: { ...o0, sitK: undefined, sit: undefined, walk: undefined, armL: undefined, armR: undefined, t: undefined, tilt: undefined } };
            r.actors.push(Object.assign(ator(o, [vx, 0, vz], hv, { draw: (c) => { window.__PILOTO_A = moto ? piloto : null; try {
                    ch.draw(c, { ...o });
                }
                finally {
                    window.__PILOTO_A = null;
                } }, flip: lado < 0 }), { gray: r.gray || 0 }));
            if (r.actors.length > 2) {
                const v = r.actors.pop();
                r.actors.splice(1, 0, v);
            }
        }
        else if (mov.tipo === 'nadar') {
            const u = E(clamp(f / Math.max(1, n * .2))), viaja = clamp(f / Math.max(1, n - 1)), fase = f * .36;
            const o = { ...o0, sitK: undefined, walk: f * .8, walkAmp: .55, face: 'contente', tilt: -.25 * dir * u, armL: mist(ps.repouso[0], [214, 600 + 250 * Math.cos(fase)], u), armR: mist(ps.repouso[1], [386, 600 + 250 * Math.cos(fase + Math.PI)], u) };
            a0.p = [x0 + dir * (viaja * 1.0 - .5), 0, z0];
            a0.o = o;
            a0.draw = (c) => {
                c.save();
                girar(c, dir * Math.PI / 2 * u, 540, 112 * u);
                drawChar(c, o);
                c.restore();
                if (u > .3) {
                    const y0 = 668;
                    c.save();
                    const g = c.createRadialGradient(300, y0 + 40, 10, 300, y0 + 40, 470);
                    g.addColorStop(0, 'rgba(74,168,224,.62)');
                    g.addColorStop(.6, 'rgba(74,168,224,.38)');
                    g.addColorStop(1, 'rgba(74,168,224,0)');
                    c.globalAlpha = u;
                    c.fillStyle = g;
                    c.beginPath();
                    c.ellipse(300, y0 + 40, 470, 120, 0, 0, 7);
                    c.fill();
                    const lg = c.createLinearGradient(-170, 0, 770, 0);
                    lg.addColorStop(0, 'rgba(10,6,16,0)');
                    lg.addColorStop(.25, 'rgba(10,6,16,1)');
                    lg.addColorStop(.75, 'rgba(10,6,16,1)');
                    lg.addColorStop(1, 'rgba(10,6,16,0)');
                    c.lineWidth = 9;
                    c.strokeStyle = lg;
                    c.beginPath();
                    for (let x = -170; x <= 770; x += 20) {
                        const y = y0 + Math.sin(x / 38 + f / 4) * 9;
                        x === -170 ? c.moveTo(x, y) : c.lineTo(x, y);
                    }
                    c.stroke();
                    for (let i = 0; i < 6; i++) {
                        const q = ((f * 5 + i * 47) % 140) / 140, bx = 300 - dir * (170 + i * 36 + q * 90), by = y0 - 6 - q * 38;
                        c.globalAlpha = (1 - q) * u;
                        c.fillStyle = '#fff';
                        c.beginPath();
                        c.arc(bx, by, 9 + (i % 3) * 5, 0, 7);
                        c.fill();
                    }
                    c.restore();
                }
            };
        }
    }
    // ---------- o astronauta flutuando no espaço: gira devagar, em vez de ficar em pé ----------
    function flutuaAstronauta(s, f, r) {
        const a0 = r.actors[0];
        if (!a0 || !a0.o || !a0.o.capacete || !/^(espaco|sistema_solar)$/.test(s.mundo))
            return;
        const o = { ...a0.o, walk: undefined, armL: [140, 560 + 30 * Math.sin(f / 17)], armR: [460, 600 + 30 * Math.sin(f / 13)] };
        a0.o = o;
        a0.draw = (c) => { c.save(); girar(c, Math.sin(f / 52) * .42, 540); drawChar(c, o); c.restore(); };
    }
    // pulo: agacha antes de sair do chão, abre pernas e braços no ar e amortece ao cair (o salto em si — y(t) — vem do fisica.ts)
    function pulo(s, f, n, r) {
        if (!window.FIS || !r._salto || !FIS.PULO.test(norm(s.fala || '')) || r.gray)
            return;
        const a0 = r.actors[0];
        if (!a0 || !a0.o)
            return;
        const g = FIS.gDe(s.mundo), T = FIS.salto.duracao(.55, g) * FIS.FPS, f0 = Math.round(n * .22);
        let K = 0, fundo = 110;
        if (f < f0)
            K = .7 * E(clamp((f - (f0 - 8)) / 8));
        else if (f < f0 + T) {
            K = .38;
            fundo = 0;
        }
        else
            K = .7 * (1 - E(clamp((f - (f0 + T)) / 8)));
        if (K > 0) {
            a0.o = { ...a0.o, sitK: K, sitFundo: fundo };
            if (f < f0)
                a0.o = { ...a0.o, armL: mist(a0.o.armL || POSE.repouso[0], POSE.frente[0], K), armR: mist(a0.o.armR || POSE.repouso[1], POSE.frente[1], K) };
        }
    }
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r.actors || !r.actors.length)
            return r;
        const a0 = r.actors[0];
        if (!a0 || !a0.o || (CHARS[s.p1] || {}).draw || r.gray)
            return r;
        let mov = movimentoDe(s.fala);
        if (mov && mov.tipo.startsWith('porta_') && s.mundo === 'frente_casa')
            mov = null; // na fachada a porta é do direcao.ts
        if (mov) {
            const i = CENAS.indexOf(s), ant = i > 0 ? movimentoDe(CENAS[i - 1].fala) : null;
            aplica(mov, s, f, n, r, !!ant && ant.tipo === mov.tipo && mov.tipo === 'voar');
        }
        else {
            flutuaAstronauta(s, f, r);
            pulo(s, f, n, r);
        }
        return r;
    };
    window.CORPO = { movimentoDe };
})();
