"use strict";
// espaco.ts — REGRA DO ESPAÇO OCUPADO: dois objetos 3D não podem ocupar o mesmo lugar (duas mesas no mesmo ponto, um sofá dentro da cama...).
// Cada objeto colocado na cena é um "grupo" (r._grupos: nome, centro, largura, profundidade, altura da base). Depois que tudo foi colocado, este
// fiscal confere par a par: se dois grupos se sobrepõem no chão (e um não está EM CIMA do outro), o repetido do mesmo tipo some e o diferente
// é empurrado para o lado até achar um vão livre; sem vão, some. Só olha o que é estático (posição de colocação), então não pisca de quadro a quadro.
(() => {
    const FOLGA = .08;
    // área de sobreposição no chão entre dois retângulos (centro, largura, profundidade)
    const inter = (a, b, dx = 0, dz = 0) => {
        const ox = Math.min(a.cx + a.w / 2, b.cx + dx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx + dx - b.w / 2), oz = Math.min(a.cz + a.d / 2, b.cz + dz + b.d / 2) - Math.max(a.cz - a.d / 2, b.cz + dz - b.d / 2);
        return ox > 0 && oz > 0 ? ox * oz : 0;
    };
    // um está em cima do outro (livro na mesa, vaso na estante)? então a base de um fica na altura do topo do outro
    const empilhado = (a, b) => b.y0 >= a.y0 + a.h * .6 || a.y0 >= b.y0 + b.h * .6;
    const ignora = (g) => g.ceu || g.y0 > 3 || g.h < .12 || g.w > 9 || g.d > 9; // céu, chão colorido (grama, poça) e coisas enormes não disputam lugar
    const mesmoTipo = (a, b) => a.nm === b.nm || !!(a.nm && b.nm && (a.nm.includes(b.nm) || b.nm.includes(a.nm)));
    const avisados = new Set();
    // devolve, para cada grupo, o que fazer: manter, deslocar (dx,dz) ou sumir
    function resolve(G) {
        const acao = G.map(() => null), pos = []; // pos: grupos já fixados (com o deslocamento aplicado)
        for (let i = 0; i < G.length; i++) {
            const g = G[i];
            if (ignora(g)) {
                pos.push(g);
                continue;
            }
            const conflita = (dx, dz) => pos.some(k => !ignora(k) && !empilhado(k, g) && inter(k, g, dx, dz) > Math.min(k.w * k.d, g.w * g.d) * .12);
            if (!conflita(0, 0)) {
                pos.push(g);
                continue;
            }
            const igual = pos.some(k => !ignora(k) && !empilhado(k, g) && mesmoTipo(k, g) && inter(k, g) > Math.min(k.w * k.d, g.w * g.d) * .12);
            if (igual) {
                acao[i] = 'some';
                pos.push({ ...g, w: 0, d: 0 });
                continue;
            } // repetido no mesmo lugar: some
            let achou = null;
            const passo = Math.max(.2, g.w * .5);
            for (let s = 1; s <= 12 && !achou; s++)
                for (const sinal of [1, -1]) {
                    const dx = sinal * s * passo;
                    if (!conflita(dx, 0)) {
                        achou = { dx, dz: 0 };
                        break;
                    }
                }
            for (let s = 1; s <= 6 && !achou; s++)
                for (const sinal of [-1, 1]) {
                    const dz = sinal * s * Math.max(.2, g.d * .6);
                    if (!conflita(0, dz)) {
                        achou = { dx: 0, dz };
                        break;
                    }
                }
            if (achou && Math.abs(achou.dx) <= 3.2) {
                acao[i] = achou;
                pos.push({ ...g, cx: g.cx + achou.dx, cz: g.cz + achou.dz });
            }
            else {
                acao[i] = 'some';
                pos.push({ ...g, w: 0, d: 0 });
            }
        }
        // o que está EM CIMA de um objeto acompanha esse objeto: mesa empurrada leva a placa junto; mesa retirada leva junto o que estava nela (nada fica flutuando)
        for (let i = 0; i < G.length; i++) {
            if (acao[i] || G[i].ceu)
                continue;
            const g = G[i];
            const base = G.findIndex((k, j) => j !== i && acao[j] && !ignora(k) && g.y0 >= k.y0 + k.h * .6 && g.y0 <= k.y0 + k.h * 1.15 && inter(k, { ...g, w: Math.max(g.w, .02), d: Math.max(g.d, .02) }) > 0);
            if (base >= 0)
                acao[i] = acao[base];
        }
        return acao;
    }
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r._grupos || r._grupos.length < 2 || !r.near)
            return r;
        const G = r._grupos.map((g) => ({ ...g, w: g.w + FOLGA, d: g.d + FOLGA })), A = resolve(G);
        if (!A.some(Boolean))
            return r;
        const i = CENAS.indexOf(s);
        A.forEach((a, k) => {
            if (!a)
                return;
            const chave = i + ':' + G[k].nm + ':' + (a === 'some' ? 'x' : 'm');
            if (avisados.has(chave))
                return;
            avisados.add(chave);
            if (window.PROBLEMAS_IA)
                window.PROBLEMAS_IA.push(`espaço, cena ${i + 1}: "${G[k].nm}" ${a === 'some' ? 'estava no mesmo lugar de outro objeto e foi retirado' : 'estava em cima de outro objeto e foi empurrado ' + (Math.abs(a.dx) > 0 ? Math.abs(a.dx).toFixed(1) + ' m para o lado' : Math.abs(a.dz).toFixed(1) + ' m para a frente/trás')}`);
        });
        r.near = r.near.flatMap((o) => { const a = o._g == null ? null : A[o._g]; if (!a)
            return [o]; if (a === 'some')
            return []; return [{ ...o, p: [o.p[0] + a.dx, o.p[1], o.p[2] + a.dz] }]; });
        return r;
    };
    window.ESPACO = { resolve };
})();
