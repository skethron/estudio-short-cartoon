"use strict";
// direcao.js — direção de arte: tudo o que a fala diz aparece na cena.
// Cada cena pode ter s.vis = {itens:[{nome, tamanho (m), onde, qtd, arranjo}], efeito} e s.escala (tamanho do personagem).
// Um item vem, nesta ordem: das peças 3D prontas, das receitas que o Claude já criou (guardadas no aparelho),
// do dicionário de objetos desenhados, ou é criado agora pelo Claude (receita 3D de formas simples) e guardado.
(() => {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const Bx = (p, s, c, m) => ({ p, s, c, ...m }), Sp = (p, s, c, m) => ({ m: 'sph', p, s, c, ...m }), Cy = (p, s, c, m) => ({ m: 'cyl', p, s, c, ...m }), Co = (p, s, c, m) => ({ m: 'cone', p, s, c, ...m });
    // medida de uma lista de peças: largura, altura, profundidade e chão
    const caixa = (L) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const o of L) {
        const [x, y, z] = o.p, [a, b, c] = o.s;
        x0 = Math.min(x0, x - a / 2);
        x1 = Math.max(x1, x + a / 2);
        y0 = Math.min(y0, y - b / 2);
        y1 = Math.max(y1, y + b / 2);
        z0 = Math.min(z0, z - c / 2);
        z1 = Math.max(z1, z + c / 2);
    } return { w: x1 - x0, h: y1 - y0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, y0 }; };
    // reescala uma lista para ter altura (ou largura, se for chata) = tam metros, centrada em x/z, base no chão
    const ajusta = (L, tam, porLargura) => {
        const b = caixa(L), ref = porLargura ? Math.max(b.w, b.d) : b.h, k = tam / Math.max(1e-4, ref);
        const ik = Math.min(.07, Math.max(.0008, tam * .035));
        return L.map((o) => ({ ...o, p: [(o.p[0] - b.cx) * k, (o.p[1] - b.y0) * k, (o.p[2] - b.cz) * k], s: o.s.map(v => v * k), ink: o.ink != null ? Math.min(o.ink * k, ik) : ik }));
    };
    // ---------- peças prontas: [regex, criar(f), tamanho natural em metros, chata (medir pela largura)] ----------
    const grama = (f) => [...Array(9)].map((_, i) => Co([(i % 3 - 1) * .09 + Math.sin(i * 3.1) * .03, .5, ((i / 3 | 0) - 1) * .07], [.05, 1, .03], i % 2 ? '#4f9a42' : '#6fb84a', { rz: Math.sin(f / 14 + i) * .08 + (i % 3 - 1) * .12, ink: .006 }));
    const formiga = (f) => {
        const p = Math.sin(f * .9) * .25;
        return [Sp([-.34, .32, 0], [.42, .34, .3], '#2a1810'), Sp([0, .3, 0], [.26, .22, .2], '#3a2214'), Sp([.3, .36, 0], [.3, .28, .26], '#2a1810'),
            ...[-.12, 0, .12].flatMap((x, i) => [-1, 1].map(s => Cy([x + (s > 0 ? p : -p) * .1, .15, s * .2], [.03, .34, .03], '#1a0e08', { rz: s * .3 + (i - 1) * .3, ry: s * .6 }))),
            Cy([.42, .58, .08], [.02, .3, .02], '#1a0e08', { rz: -.6 }), Cy([.42, .58, -.08], [.02, .3, .02], '#1a0e08', { rz: -.6 }), Sp([.38, .4, .1], [.07, .07, .04], '#ffffff', { ink: 0 })];
    };
    const folha = (f) => [Sp([0, .55, 0], [.7, 1, .08], '#4f9a42', { rz: .2 + Math.sin(f / 20) * .05 }), Cy([.02, .55, .04], [.03, .95, .02], '#3a7a30', { rz: .2, ink: 0 }), Cy([0, .05, 0], [.05, .12, .05], '#3a7a30')];
    const agua = (f, cor = '#4aa8e0') => [Cy([0, .01, 0], [1, .02, .7], cor, { tex: 'water', rep: 3, ink: .01 }), Cy([.1, .022, .05], [.5, .005, .3], '#bfe8ff', { ink: 0, glow: true })];
    const gota = (f) => [Sp([0, .4, 0], [.7, .8, .7], '#7fc8ff', { brilho: .4 }), Co([0, .9, 0], [.36, .4, .36], '#7fc8ff', { brilho: .4 }), Sp([-.12, .52, .3], [.14, .2, .06], '#ffffff', { ink: 0, glow: true })];
    const porta = (f) => [Bx([0, .5, 0], [.56, 1, .06], '#7a4a2e', { tex: 'planks' }), Bx([0, .5, -.01], [.68, 1.06, .04], '#f4f0e0'), Sp([.18, .48, .05], [.06, .06, .04], '#e0b23c', { ink: 0 })];
    const cogumelo = (f) => [Cy([0, .3, 0], [.25, .6, .25], '#f4eedd'), Sp([0, .62, 0], [1, .55, 1], '#d6403a'), ...[[-.2, .78, .3], [.22, .74, .28], [0, .86, -.1]].map(p => Sp(p, [.14, .1, .14], '#ffffff', { ink: 0 }))];
    const pedra = (f) => [Sp([0, .3, 0], [1, .62, .8], '#9a948a', { tex: 'stone' }), Sp([.4, .2, .2], [.5, .4, .45], '#8a847a', { tex: 'stone' })];
    const cadeira = (f) => [Bx([0, .46, 0], [.46, .06, .46], '#a5703f', { tex: 'planks' }), ...[-.19, .19].flatMap(x => [-.19, .19].map(z => Bx([x, .22, z], [.05, .44, .05], '#7a4a2e'))),
        Bx([0, .78, -.21], [.46, .6, .05], '#a5703f', { tex: 'planks' })];
    const caderno = (f) => [Bx([0, .025, 0], [1, .05, .72], '#2f6fd6'), Bx([.03, .055, 0], [.9, .02, .66], '#fffaf0', { ink: 0 }), Bx([-.47, .03, 0], [.07, .06, .74], '#d6403a'), Cy([.25, .08, .1], [.03, .5, .03], '#e0b23c', { rz: 1.4 })];
    const escrivaninha = (f) => [Bx([0, .72, 0], [1.1, .06, .6], '#a5703f', { tex: 'planks' }), ...[-.5, .5].flatMap(x => [-.25, .25].map(z => Bx([x, .35, z], [.06, .7, .06], '#7a4a2e'))),
        Bx([.33, .5, 0], [.4, .38, .56], '#8a5a3a', { tex: 'planks' }), Bx([.33, .5, .29], [.3, .06, .02], '#e0b23c', { ink: 0 })];
    const PRONTOS = [
        [/\b(trator)\b/, () => trator(), 1.6], [/\bporta (de|da) casa|fachada|frente da casa\b/, () => casaTipo(2), 4.2],
        [/\b(escrivaninha|mesa de estudo|mesa de trabalho)\b/, escrivaninha, .75], [/\b(cadeira|banquinho)\b/, cadeira, .9], [/\b(caderno|livro|apostila)\b/, caderno, .3, 1], [/\b(celeiro)\b/, () => celeiro(), 2.8],
        [/\b(grama|capim|mato)\b/, grama, .25], [/\bfolha/, folha, .12], [/\b(poca|lago|lagoa|agua parada)\b/, agua, 1.2, 1], [/\b(gota|gotas|pingo)\b/, gota, .006],
        [/\bporta\b/, porta, 2.1], [/\bcogumelo/, cogumelo, .1], [/\b(pedra|rocha|pedregulho)/, pedra, .4],
        [/\b(pinheiro)/, f => arvPinheiro(f), 3.6], [/\b(palmeira|coqueiro)/, f => arvPalmeira(f), 3.4], [/\b(arbusto|moita)/, f => arvArbusto(f), .9], [/\b(arvore|ipe|carvalho)/, f => arvCarvalho(f), 3.4],
        [/\b(flor|flores)\b/, () => flowers(5), .3], [/\b(cacto)/, () => cacto(), 1.7], [/\b(casa)\b/, () => casaTipo(0), 4.2], [/\b(predio|edificio)/, f => predio(1, f), 8],
        [/\b(poste)\b/, () => posteLuz(), 3], [/\bsemaforo/, f => semaforo(f), 2.8], [/\b(placa de pare|pare)\b/, () => PLACAS.pare(), 2.2], [/\b(cone)\b/, () => cone3(), .6],
        [/\b(banco de praca|banco)\b/, () => bancoPraca(), .9], [/\blixeira/, () => lixeira(), .75], [/\bhidrante/, () => hidrante(), .75], [/\b(caixote|caixa de madeira)/, () => crate(.5), .55],
        [/\bbau\b/, () => bau(), 1], [/\bcofre/, () => cofre(), 1.8], [/\bcerca/, () => fence(5), .7], [/\b(nuvem|nuvens)\b/, () => cloud(0, 0, 0), 2, 1]
    ];
    if (window.PRONTOS_EXTRA)
        PRONTOS.push(...window.PRONTOS_EXTRA); // objetos a mais (pecas-extra.js)
    // acoes.js já tem móveis e aparelhos: piano, computador, fogão, cama, mesa, TV...
    const DE_ACOES = { piano: 1.3, computador: 1.4, fogao: 1.1, cama: .9, mesa: .9, tv: 1.2, plantas: .9, caixas: 1.1, microfone: 1.7, musculacao: 1.5, pintar: 1.6 };
    // ---------- receitas criadas pelo Claude (guardadas no aparelho) ----------
    const RECEITAS = {}; // chave normalizada -> {nome, altura, chata, pecas}
    const DB = 'ssc_receitas', ST = 'r';
    const abre = () => new Promise((ok, no) => { try {
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'chave' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
    }
    catch (e) {
        no(e);
    } });
    // receitas 3D de seres vivos que foram guardadas antes (o estúdio nunca faz ser vivo em 3D): descartadas na carga
    async function carrega() { try {
        const d = await abre();
        const L = await new Promise(ok => { const q = d.transaction(ST).objectStore(ST).getAll(); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); });
        for (const r of L) {
            if (!r.doisD && ehVivo(String(r.nome || r.chave))) {
                apaga(r.chave);
                continue;
            }
            RECEITAS[r.chave] = r;
        }
    }
    catch (e) { } return RECEITAS; }
    async function guarda(r) { RECEITAS[r.chave] = r; try {
        const d = await abre();
        await new Promise(ok => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).put(r); t.oncomplete = ok; t.onerror = ok; });
    }
    catch (e) { } }
    async function apaga(chave) { delete RECEITAS[chave]; try {
        const d = await abre();
        await new Promise(ok => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).delete(chave); t.oncomplete = ok; t.onerror = ok; });
    }
    catch (e) { } }
    const carregou = carrega();
    const chaveDe = (nome) => norm(nome).replace(/\b(gigantes?|enormes?|grandes?|pequen[oa]s?|altas?|altos?|minuscul[oa]s?)\b/g, '').replace(/\s+/g, ' ').trim();
    // valida o que o Claude mandou: só formas conhecidas, números finitos e no máximo 60 peças
    const COR = /^#[0-9a-f]{6}$/i, FORMAS = new Set(['box', 'sph', 'cyl', 'cone', 'roof']);
    function validaReceita(nome, j) {
        if (j && Array.isArray(j.formas))
            return valida2D(nome, j);
        if (ehVivo(nome) || (j && (j.vivo === true || /^(sim|true)$/i.test(String(j.vivo)))))
            return null; // ser vivo em 3D é recusado (pela palavra ou porque a própria IA declarou "vivo": true)
        if (!j || !Array.isArray(j.pecas) || !j.pecas.length)
            return null;
        const num = (v) => typeof v === 'number' && isFinite(v) && Math.abs(v) < 100;
        const pecas = j.pecas.slice(0, 60).filter((o) => o && FORMAS.has(o.m || 'box') && Array.isArray(o.p) && Array.isArray(o.s) && o.p.length === 3 && o.s.length === 3 && o.p.every(num) && o.s.every((v) => num(v) && v > 0) && COR.test(o.c || ''))
            .map((o) => ({ m: o.m || 'box', p: o.p, s: o.s, c: o.c, ...(num(o.ry) ? { ry: o.ry } : {}), ...(num(o.rz) ? { rz: o.rz } : {}), ...(o.glow ? { glow: true } : {}) }));
        if (pecas.length < 2)
            return null;
        const alt = num(j.altura) && j.altura > 0 ? j.altura : 1;
        return { chave: chaveDe(nome), nome: String(j.nome || nome).slice(0, 40), altura: alt, chata: !!j.chata, pecas, quando: Date.now() };
    }
    // REGRA DO ESTÚDIO: cenário e objetos são 3D; tudo o que é vivo é desenho 2D no traço dos personagens.
    // Receita 2D criada pela IA: formas no espaço 600x1000 (chão em y=975, de lado, virado para a direita).
    const T2 = new Set(['elipse', 'circulo', 'poli', 'linha']);
    function valida2D(nome, j) {
        if (!j || !Array.isArray(j.formas) || !j.formas.length)
            return null;
        const n = (v) => typeof v === 'number' && isFinite(v) && v > -200 && v < 1200, pt = (q) => Array.isArray(q) && q.length === 2 && q.every(n);
        const formas = j.formas.slice(0, 70).filter((f) => f && T2.has(f.t) && (f.t === 'linha' || COR.test(f.cor || '')) && (f.t === 'elipse' ? [f.x, f.y, f.rx, f.ry].every(n) && f.rx > 0 && f.ry > 0 : f.t === 'circulo' ? [f.x, f.y, f.r].every(n) && f.r > 0 : Array.isArray(f.p) && f.p.length >= 2 && f.p.length <= 40 && f.p.every(pt)))
            .map((f) => ({ t: f.t, cor: COR.test(f.cor || '') ? f.cor : INK, ...(f.t === 'elipse' ? { x: f.x, y: f.y, rx: f.rx, ry: f.ry, rot: n(f.rot) ? f.rot : 0 } : f.t === 'circulo' ? { x: f.x, y: f.y, r: f.r } : { p: f.p, w: n(f.w) ? Math.max(3, Math.min(40, f.w)) : 10 }), ...(f.sem_contorno ? { sc: 1 } : {}) }));
        if (formas.length < 3)
            return null;
        const olhos = (Array.isArray(j.olhos) ? j.olhos : []).filter((o) => Array.isArray(o) && o.length >= 2 && o.slice(0, 3).every(n)).slice(0, 4).map((o) => [o[0], o[1], o[2] > 0 ? Math.min(40, o[2]) : 20]);
        let topo = 975;
        for (const f of formas)
            topo = Math.min(topo, f.t === 'elipse' ? f.y - f.ry : f.t === 'circulo' ? f.y - f.r : Math.min(...f.p.map((q) => q[1])));
        const alt = n(j.altura) && j.altura > 0 ? j.altura : .5;
        return { chave: chaveDe(nome), nome: String(j.nome || nome).slice(0, 40), doisD: true, altura: alt, topo: Math.max(0, Math.min(940, topo)), formas, olhos, voa: !!j.voa, quando: Date.now() };
    }
    function desenha2D(c, r, o) {
        const t = (o && o.t) || 0, b = Math.sin(t * .3) * 6 + (r.voa ? Math.sin(t * .2) * 14 : 0);
        c.save();
        c.translate(0, b);
        for (const f of r.formas) {
            if (f.t === 'linha') {
                line(c, f.p, f.w + 8, INK);
                if (f.cor !== INK)
                    line(c, f.p, f.w, f.cor);
                continue;
            }
            blob(c, f.cor, () => { if (f.t === 'elipse')
                c.ellipse(f.x, f.y, f.rx, f.ry, f.rot || 0, 0, 7);
            else if (f.t === 'circulo')
                c.arc(f.x, f.y, f.r, 0, 7);
            else {
                c.moveTo(f.p[0][0], f.p[0][1]);
                f.p.slice(1).forEach((q) => c.lineTo(q[0], q[1]));
                c.closePath();
            } }, f.sc ? 0 : 14);
        }
        for (const [x, y, rr] of r.olhos || [])
            olhoBicho(c, x, y, (o && o.face) || 'neutro', (o && o.lid) ?? 1, rr);
        c.restore();
    }
    // seres vivos: sempre o desenho 2D do estúdio (nunca peça 3D, nunca emoji)
    const VIVOS = [[/\bformigas?\b/, 'formiga'], [/\bjoaninhas?\b/, 'joaninha'], [/\babelhas?\b/, 'abelha'], [/\bborboletas?\b/, 'borboleta'], [/\b(passarinhos?|passaros?|canario|ave|aves)\b/, 'passaro'],
        [/\b(pombo|pombos|pomba)\b/, 'pombo'], [/\bpeix(e|es|inho)\b/, 'peixe'], [/\bminhocas?\b/, 'minhoca'], [/\baranhas?\b/, 'aranha'], [/\b(cobras?|serpente)\b/, 'cobra'], [/\b(ratos?|ratinho|camundongo)\b/, 'rato'],
        [/\b(coelhos?|coelhinho)\b/, 'coelho'], [/\b(leao|leoa|leoes|leaozinho)\b/, 'leao'], [/\b(urso|ursa|ursos|ursas)\b/, 'urso'], [/\b(elefantes?|elefantinho)\b/, 'elefante'], [/\b(girafas?)\b/, 'girafa'], [/\b(raposas?)\b/, 'raposa'], [/\b(lobos?|loba|lobas)\b/, 'lobo'], [/\b(zebras?)\b/, 'zebra'], [/\b(polvos?)\b/, 'polvo'], [/\b(baleias?)\b/, 'baleia'], [/\b(tubarao|tubaroes)\b/, 'tubarao'], [/\b(golfinhos?)\b/, 'golfinho'], [/\b(caranguejos?|siris?)\b/, 'caranguejo'], [/\b(agua-?vivas?|aguas-?vivas|medusas?)\b/, 'agua_viva'], [/\b(estrelas?-do-mar|estrelas? do mar)\b/, 'estrela_do_mar'], [/\b(corujas?)\b/, 'coruja'], [/\b(pinguins?|pinguim)\b/, 'pinguim'], [/\b(macacos?|macacas?)\b/, 'macaco'], [/\b(jacares?)\b/, 'jacare'], [/\b(dragoes|dragao|dragaozinho|dragozinho)\b/, 'dragao'], [/\b(monstros?|monstrinho)\b/, 'monstro'], [/\b(robos?|robozinho)\b/, 'robo'], [/\b(vaga-?lumes?)\b/, 'vaga_lume'], [/\b(ovelhas?|carneiro|cordeiro)\b/, 'ovelha'], [/\b(galinhas?|galo|pintinho)\b/, 'galinha'], [/\b(patos?|patinho)\b/, 'pato'], [/\b(sapos?|ra|perereca)\b/, 'sapo'], [/\b(tartarugas?|jabuti)\b/, 'tartaruga'],
        [/\b(caracol|caramujo|lesma)\b/, 'caracol'], [/\b(porco|porquinho)\b/, 'porco'], [/\b(boi|touro)\b/, 'boi'],
        [/\b(bebe|nenem)\b/, 'bebe'], [/\b(menina|garota)\b/, 'menina'], [/\b(crianca|criancas|menino|garoto)\b/, 'crianca'], [/\b(idosa|vovozinha)\b/, 'idosa'], [/\b(idoso|vovo|avo)\b/, 'idoso'], [/\b(mulher|moca|senhora)\b/, 'mulher'], [/\b(homem|rapaz|senhor|pessoa|pessoas|gente)\b/, 'cidadao']];
    const VIVO_RE = /\b(bicho|animal|inseto|mosca|mosquito|grilo|gafanhoto|barata|lagarta|vagalume|libelula|cigarra|besouro|cupim|escorpiao|caranguejo|siri|polvo|lula|agua-?viva|estrela-do-mar|tubarao|baleia|golfinho|foca|pinguim|urso|leao|tigre|onca|lobo|raposa|macaco|gorila|elefante|girafa|zebra|hipopotamo|rinoceronte|camelo|canguru|coala|panda|esquilo|hamster|ovelha|cabra|bode|lhama|veado|cervo|jacare|crocodilo|lagarto|camaleao|dinossauro|dragao|coruja|aguia|gaviao|papagaio|arara|tucano|beija-?flor|gaivota|morcego|unicornio|alien|extraterrestre|fantasma|monstro|zumbi|gat[oa]s?|gatinh[oa]s?|cachorr[oa]s?|cachorrinh[oa]s?|cao|caes|cadela|filhotes?|mascotes?|criaturas?|bichinhos?|pets?|burros?|jumento|jegue|cavalos?|egua|potros?|vacas?|bezerros?|javali|rena|alce|bufalo|lontra|castor|ourico|tamandua|preguica|tatu|capivara|puma|pantera|hiena|chimpanze|orangotango|lemure|suricato|pavao|flamingo|avestruz|pelicano|cegonha|garca|falcao|abutre|urubu|andorinha|sabia|peru|ganso|cisne|marreco|morsa|orca|raia|enguia|cavalo-marinho|ostra|lagosta|camarao|sardinha|atum|salmao|piranha|centopeia|pulga|piolho|iguana|salamandra|motoristas?|pilotos?|professor(?:a|es|as)?|alun[oa]s?|ladr(?:ao|oes|ona)|detetives?|medic[oa]s?|enfermeir[oa]s?|juiz|juiza|cozinheir[oa]s?|chefs?|padeir[oa]s?|mecanic[oa]s?|engenheir[oa]s?|fazendeir[oa]s?|agricultor(?:es)?|pescador(?:es)?|marinheir[oa]s?|capita[oe]s?|generais|general|guardas?(?!-?chuva|-?roupa|-?costas)|segurancas?|turistas?|viajantes?|vizinh[oa]s?|amig[oa]s?|colegas?|patroes|patrao|clientes?|vendedor(?:a|es|as)?|garcons?|garconetes?|artistas?|pintor(?:a|es|as)?|escritor(?:a|es|as)?|dancarin[oa]s?|bailarinas?|jogador(?:a|es|as)?|atletas?|cantor(?:a|es|as)?|musicos?|policia(?:l|is)|bombeir[oa]s?|soldados?|reis?|rainhas?|principes?|princesas?|piratas?|cowboys?|astronautas?|ninjas?|palhac[oa]s?|magos?|magicos?|bruxas?|bruxos?|feiticeir[oa]s?|fadas?|vampir[oa]s?|sereias?|anjos?|demonios?|diabos?|tita(?:s|ns)?|ogros?|goblins?|elfos?|elfas?|duendes?|centauros?|minotauros?|fenix|grifos?|hidras?|kraken|yeti|pe-?grande|lobisomens?|mumias?|esqueletos?|espiritos?|genios?|golem|trolls?|orcs?|gnomos?|saci|curupira|boitata|ciclopes?|gargulas?|mamutes?|mastodontes?|t-?rex|tiranossauros?|velociraptors?|pterodactilos?|multidao|multidoes|povo|familia|familias|bando|bandos|turma|plateia|publico|exercito|tropa|equipe|torcida|casal|casais)\b/;
    const ehVivo = (nome) => VIVO_RE.test(norm(nome)) || VIVOS.some(([re]) => re.test(norm(nome)));
    const GENTE_IDS = new Set(['bebe', 'menina', 'crianca', 'idosa', 'idoso', 'mulher', 'cidadao']);
    const ehBicho = (txt) => VIVO_RE.test(norm(txt)) || VIVOS.some(([re, id]) => !GENTE_IDS.has(id) && re.test(norm(txt)));
    // veículos e bichos grandes do estúdio (desenho 2D, em tamanho real ao lado do personagem)
    const VEICULOS = [[/\b(onibus|micro-?onibus|busao)\b/, 'onibus'], [/\b(taxi)\b/, 'taxi'], [/\b(ambulancia)\b/, 'ambulancia'], [/\b(viatura|carro de policia)\b/, 'viatura'], [/\b(carro|automovel)\b/, 'carro_sedan'],
        [/\b(moto|motocicleta)\b/, 'moto_esportiva'], [/\b(bicicleta|bike)\b/, 'bicicleta'], [/\b(aviao)\b/, 'aviao_comercial'], [/\b(helicoptero)\b/, 'helicoptero_resgate'],
        [/\b(barco|canoa)\b/, 'barco_pesca'], [/\b(navio)\b/, 'navio_carga'], [/\b(cavalo)\b/, 'cavalo'], [/\b(vaca)\b/, 'vaca'], [/\b(cachorro|cao|cachorrinho|cadela|filhote de cachorro)\b/, 'cachorro'], [/\b(gato|gata|gatinho|gatinha|filhote de gato)\b/, 'gato']];
    // ---------- resolver um item ----------
    function resolve(nome) {
        const t = norm(nome), k = chaveDe(nome);
        if (/\bespelho/.test(t))
            return { tipo: 'espelho', tam: 1 }; // moldura 3D + reflexo 2D do personagem
        const dm = t.match(/^(?:(?:a|o|um|uma)\s+)?(sombra|silhueta|clone|gemeo|gemea|duplo|sosia|copia|estatua|fantasma|espirito)\b/); // versão derivada de alguém: sombra, clone, estátua, fantasma
        if (dm && !/arvore|predio|casa|nuvem|poste|muro|ponte|montanha|guarda-?sol|chapeu|chao|calcada/.test(t))
            return { tipo: 'derivado', modo: MODO[dm[1]], rest: t.slice(dm[0].length), tam: 1 };
        if (/pelucia|ursinho|de brinquedo|boneco|boneca/.test(t))
            for (const [re, fn, tam, chata, ceu, voa3d] of PRONTOS)
                if (re.test(t))
                    return { tipo: '3d', fn, tam, chata: !!chata, ceu: !!ceu, voa3d: !!voa3d }; // brinquedo é objeto (3D), não bicho
        for (const [re, id] of VIVOS)
            if (re.test(t) && CHARS[id])
                return { tipo: 'char', id, tam: 1.65 * (CHARS[id].escala || 1), vivo: true };
        for (const [re, id] of VEICULOS)
            if (re.test(t) && CHARS[id])
                return { tipo: 'char', id, tam: 1.65 * (CHARS[id].escala || 1) };
        if (/pelucia|ursinho|de brinquedo|boneco|boneca/.test(t))
            for (const [re, fn, tam, chata, ceu, voa3d] of PRONTOS)
                if (re.test(t))
                    return { tipo: '3d', fn, tam, chata: !!chata, ceu: !!ceu, voa3d: !!voa3d }; // brinquedo é objeto (3D), não bicho
        const r2 = RECEITAS[k] || (Object.keys(RECEITAS).filter(key => key && (k.includes(key) || (!RECEITAS[key].base && key.includes(k)))).map(key => RECEITAS[key])[0]);
        if (r2 && r2.doisD)
            return { tipo: 'vivo2d', rec: r2, tam: r2.altura * 1000 / Math.max(60, 975 - r2.topo) };
        if (/pelucia|ursinho|de brinquedo|boneco|boneca/.test(t))
            for (const [re, fn, tam, chata, ceu, voa3d] of PRONTOS)
                if (re.test(t))
                    return { tipo: '3d', fn, tam, chata: !!chata, ceu: !!ceu, voa3d: !!voa3d }; // brinquedo é objeto (3D), não bicho
        if (ehVivo(nome))
            return null; // ser vivo sem desenho ainda: a IA desenha em 2D (nunca vira peça 3D nem emoji)
        if (RECEITAS[k] && !RECEITAS[k].doisD) {
            const r = RECEITAS[k];
            return { tipo: '3d', fn: () => r.pecas, tam: r.altura, chata: r.chata };
        } // receita com o nome exato vence a peça pronta parecida ("placa de petri" não é placa de rua)
        for (const [re, fn, tam, chata, ceu, voa3d] of PRONTOS)
            if (re.test(t))
                return { tipo: '3d', fn, tam, chata: !!chata, ceu: !!ceu, voa3d: !!voa3d };
        if (window.ACOES) {
            const a = ACOES.acaoDe({ fala: nome, obj: '' });
            if (a && a.peca && ACOES.P3[a.peca])
                return { tipo: '3d', fn: ACOES.P3[a.peca], tam: DE_ACOES[a.peca] || 1 };
        }
        if (RECEITAS[k]) {
            const r = RECEITAS[k];
            return { tipo: '3d', fn: () => r.pecas, tam: r.altura, chata: r.chata };
        }
        for (const key of Object.keys(RECEITAS))
            if (key && (k.includes(key) || key.includes(k))) {
                const r = RECEITAS[key];
                return { tipo: '3d', fn: () => r.pecas, tam: r.altura, chata: r.chata };
            }
        if (window.OBJETOS) {
            const o = OBJETOS.resolve(nome, false);
            if (o && o.emoji)
                return { tipo: 'emoji', emoji: o.emoji, tam: .4 * (o.sz || 1) };
        }
        return null;
    }
    const existe = (nome) => !!resolve(nome);
    // ---------- sombra viva e reflexo: copiam o desenho do personagem principal ----------
    const OFF = typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: 600, height: 1000 }) : null;
    const desenhoDe = (ch) => (typeof ch.draw === 'function' ? ch.draw : desenhaPombo);
    const desenhaHeroi = (c, a0, f) => { if (!a0)
        return; if (a0.draw)
        a0.draw(c);
    else
        drawChar(c, { ...a0.o, t: f }); };
    // "versões derivadas": a sombra, o clone, a estátua e o fantasma de alguém são o PRÓPRIO desenho dele, transformado. Vale para qualquer sujeito.
    const MODO = { sombra: 'sombra', silhueta: 'sombra', clone: 'clone', gemeo: 'clone', gemea: 'clone', duplo: 'clone', sosia: 'clone', copia: 'clone', estatua: 'estatua', fantasma: 'fantasma', espirito: 'fantasma' };
    function desenhaDerivado(c, sub, modo, e, f) {
        if (!OFF || !sub)
            return;
        const x = OFF.getContext('2d');
        x.globalCompositeOperation = 'source-over';
        x.clearRect(0, 0, 600, 1000);
        x.save();
        sub.draw(x, f);
        x.restore();
        if (modo === 'sombra') {
            x.globalCompositeOperation = 'source-in';
            x.fillStyle = '#1a1228';
            x.fillRect(0, 0, 600, 1000);
        } // tudo vira silhueta escura
        else if (modo === 'estatua') {
            x.globalCompositeOperation = 'source-atop';
            x.fillStyle = 'rgba(150,157,168,.8)';
            x.fillRect(0, 0, 600, 1000);
        } // cinza de pedra, mantém os traços
        else if (modo === 'fantasma') {
            x.globalCompositeOperation = 'source-atop';
            x.fillStyle = 'rgba(235,245,255,.6)';
            x.fillRect(0, 0, 600, 1000);
        } // esbranquiçado
        x.globalCompositeOperation = 'source-over';
        c.save();
        if (modo === 'sombra') {
            c.translate(300, 975);
            c.rotate(-(1 - e) * 1.5);
            c.scale(1 + .25 * (1 - e), 1);
            c.translate(-300, -975);
            c.globalAlpha = .6 + .35 * e;
        } // deitada no chão, levanta e fica de pé
        else if (modo === 'fantasma') {
            c.translate(0, -30 - Math.sin(f * .12) * 14);
            c.globalAlpha = .62;
        } // flutua, translúcido
        c.drawImage(OFF, 0, 0);
        c.restore();
    }
    // quem é o sujeito: um bicho citado ("sombra do gato"), o segundo personagem, ou o personagem principal
    function sujeitoDe(rest, fl, r, a0, s) {
        const alvo = norm(rest || '');
        if (alvo)
            for (const [re, id] of [...VIVOS, ...VEICULOS.filter(([, i]) => ['gato', 'cachorro', 'cavalo', 'vaca'].includes(i))])
                if (re.test(alvo) && CHARS[id] && CHARS[id].draw) {
                    const ch = CHARS[id];
                    return { draw: (c, f) => (typeof ch.draw === 'function' ? ch.draw : desenhaPombo)(c, { ...(ch.o || {}), t: f }), h: 1.65 * (ch.escala || 1) };
                }
        const a1 = r.actors[1], n2 = s.p2 && CHARS[s.p2] ? norm(CHARS[s.p2].nome || '') : '', n1 = s.p1 && CHARS[s.p1] ? norm(CHARS[s.p1].nome || '') : '';
        if (a1 && n2 && (alvo.includes(n2) || (fl.includes(n2) && !(n1 && fl.includes(n1)))))
            return { draw: (c, f) => desenhaHeroi(c, a1, f), h: a1.h };
        return { draw: (c, f) => desenhaHeroi(c, a0, f), h: a0.h };
    }
    // o próprio personagem vira estátua / fantasma ("virou estátua", "virou fantasma"): troca o desenho dele
    function tingirAtor(a, modo, f) { if (!a || a._tingido)
        return; a._tingido = 1; const d0 = a.draw; a.draw = (c) => desenhaDerivado(c, { draw: (x, ff) => d0 ? d0(x) : drawChar(x, { ...a.o, t: ff }) }, modo, 1, f || 0); }
    // gatilhos: o que a fala cita e o motor sabe mostrar entra na cena mesmo que a direção de arte tenha esquecido
    const SOMBRA_VIVA = /\b(sombra (dele|dela|de si|do (homem|menino|rapaz|cara|garoto|personagem|protagonista)|igual|identica|tomou|ganhou|levantou|se levantou|ergueu|virou|ficou|comecou|estava|seguiu|copiou|criou vida|ganha vida)|(sua|minha|a propria|uma|essa|aquela) sombra\b(?! d[aeo]s? (arvore|predio|casa|nuvem|poste|muro|ponte|montanha)))/;
    const GATILHOS = [[/\bespelho/, 'espelho'], [SOMBRA_VIVA, 'sombra do personagem'],
        [/\b(clone|gemeo|gemea|duplo|sosia|copia (dele|dela|de si|identica))\b/, 'clone do personagem'],
        [/\bestatua (dele|dela|de si|igual)/, 'estatua do personagem'], [/\b(fantasma|espirito|alma) (dele|dela|de si)\b/, 'fantasma do personagem']];
    const DERIV_DE = /\b(sombra|silhueta|clone|gemeo|estatua|fantasma|espirito)\s+d[aeo]s?\s+([a-z]+)/g;
    const INANIMADO = /^(arvore|arvores|predio|casa|nuvem|nuvens|poste|muro|ponte|montanha|chao|calcada|medo|passado|futuro|duvida|tempo|mal|destino|noite|dia|silencio|sol|lua|ceu|mundo|vida|morte|rua|guarda|chapeu|janela|porta|parede|mesa|cadeira|bosque|floresta|mar|rio)$/;
    const VIROU_ESTATUA = /\b(virou|ficou|se transformou em|transformou-se em) (uma |de )?(estatua|pedra)\b/, VIROU_FANTASMA = /\b(virou|ficou|se transformou em|transformou-se em) (um )?fantasma\b/;
    // ---------- montar os itens na cena ----------
    function emojiAtor(emoji, p, h) {
        return ator({}, p, h, { draw: (c) => {
                c.save();
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.font = '600px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
                c.shadowColor = INK;
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4;
                    c.shadowOffsetX = Math.cos(a) * 10;
                    c.shadowOffsetY = Math.sin(a) * 10;
                    c.fillText(emoji, 300, 700);
                }
                c.shadowColor = 'transparent';
                c.fillText(emoji, 300, 700);
                c.restore();
            } });
    }
    function posicoes(it, n, base, hc, larg, sd) {
        const [x, , z] = base, onde = norm(it.onde || 'perto'), R = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233 + sd) * 43758.5453; return v - Math.floor(v); };
        const lado = /esquerd/.test(onde) ? -1 : /direit/.test(onde) ? 1 : (sd % 2 ? 1 : -1), gap = .3 * hc + .55 * larg;
        const dentro = (p) => {
            const c = CAM_MEIO;
            if (!c || !c.pos || /ceu|alto|cima|fundo|atras|longe/.test(onde))
                return p;
            const dz = Math.max(1.2, c.pos[2] - p[2]), hw = Math.tan((c.fov || 40) * Math.PI / 360) * dz * .5625 * .84, mx = Math.max(.05, hw - larg * .65), cx = c.at[0];
            return [cx + Math.max(-mx, Math.min(mx, p[0] - cx)), p[1], p[2]];
        };
        return [...Array(n)].map((_, i) => dentro((() => {
            if (/fila/.test(norm(it.arranjo || '')))
                return [x - lado * (gap + i * larg * 1.6) + lado * n * larg * .3, 0, z - .15 - i * larg * .25];
            if (/ceu|alto|cima/.test(onde))
                return larg < hc * .5 ? [x + (R(i, 1) - .5) * hc * 1.6, hc * (.78 + R(i, 2) * .3), z - .3 - R(i, 3) * .5] // bicho pequeno voando: perto da cabeça, dentro do quadro
                    : [x + (R(i, 1) - .5) * (hc * 3 + larg * 2), hc * 1.6 + larg + R(i, 2) * hc, z - 1 - R(i, 3)];
            if (/fundo|atras|longe/.test(onde))
                return [x + (R(i, 1) - .5) * Math.max(3, larg * 3) * (n > 1 ? 1 : .2), 0, z - Math.max(1.2, larg * 1.5) - R(i, 2) * larg];
            if (/volta|redor|chao|espalh/.test(onde + ' ' + norm(it.arranjo || '')) || n > 2) {
                const a = (i / n) * Math.PI * 2 + R(i, 4), rr = gap * (.9 + R(i, 5) * .7);
                return [x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr * .6 - .1];
            }
            if (/frente/.test(onde))
                return [x + lado * larg * .5, 0, z + Math.min(.6 * hc, .5)];
            if (/embaixo|em baixo|sob|debaixo/.test(onde))
                return [x, 0, z - .06];
            return [x + lado * (gap + i * larg * 1.1), 0, z - .1 - i * .2];
        })()));
    }
    let CAM_MEIO = null;
    const CAMC = new Map();
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        // porta de casa vista de fora = cenário "frente_casa" (fachada com a porta), nunca uma porta solta no meio da rua
        const INTER = /casa|quarto|sala|cozinha|banheiro|escola|escritorio|loja|interior/;
        if (s.vis && s.mundo !== 'frente_casa' && !INTER.test(norm(s.mundo || '')) && (s.vis.itens || []).some((it) => /^portas?( (de|da) (casa|entrada))?$/.test(norm(it.nome || ''))))
            s = { ...s, mundo: 'frente_casa', vis: { ...s.vis, itens: s.vis.itens.filter(it => !/^portas?( (de|da) (casa|entrada))?$|^casa$/.test(norm(it.nome || ''))) } };
        const fc = s.mundo === 'frente_casa', fl = norm(s.fala || ''), kf = lim(f / Math.max(1, (n || 60) - 1));
        const sai = fc && /\b(sai\w*|saiu|sair|saindo) (de dentro|da casa|pela porta|da porta)\b/.test(fl), entra = fc && !sai && /\b(entr\w*|atravess\w*|passou pela porta|passando pela porta)\b/.test(fl), fecha = fc && /\b(fech(ou|ar|ando|a|aram)|trancad\w*|trancou|bate\w*|bateu)\b/.test(fl) && !/\babr(iu|ir|indo|e|iram)\b/.test(fl);
        const abre = fc ? (fecha ? 1 - CURVA.suave(lim((kf - .3) / .4)) : sai ? CURVA.suave(lim(kf / .3)) : CURVA.suave(lim((kf - .22) / .36))) : 0;
        if (fc) {
            window._PORTA = abre;
            if (kf > .12 && kf < .6 && !fecha && (!s.pose || s.pose === 'repouso'))
                s = { ...s, pose: 'apontaE' };
        }
        const r = _c(s, f, n);
        {
            const ch = `${s.fala}|${s.mundo}|${s.camera}|${n}`;
            if (!CAMC.has(ch)) {
                let c0 = null;
                try {
                    const rm = _c(s, Math.round((n || 60) * .5), n);
                    c0 = rm && rm.cam;
                }
                catch (e) { }
                CAMC.set(ch, c0);
                if (CAMC.size > 400)
                    CAMC.delete(CAMC.keys().next().value);
            }
            CAM_MEIO = CAMC.get(ch) || r.cam;
        }
        if (fc && r && r.actors && r.actors[0]) { // ele fica ao lado da porta; se a fala diz que entrou, passa pela porta aberta
            const a = r.actors[0], k2 = entra ? CURVA.suave(lim((kf - .62) / .3)) : sai ? 1 - CURVA.suave(lim((kf - .3) / .45)) : 0, p0 = [.95, 0, -.75], p1 = [0, 0, -2.05];
            a.p = [p0[0] + (p1[0] - p0[0]) * k2, a.p[1], p0[2] + (p1[2] - p0[2]) * k2];
            if (k2 > 0 && k2 < 1)
                a.o = { ...a.o, walk: k2 * 9, walkAmp: 1.1 };
            if (entra || sai) {
                const al = 1 - Math.max(0, (k2 - .7) / .3), o2 = a.o, d0 = a.draw;
                a.draw = (c) => { c.save(); c.globalAlpha = Math.max(0, Math.min(1, al)); if (d0)
                    d0(c);
                else
                    drawChar(c, o2); c.restore(); };
            }
            r.actors.slice(1).forEach((b, i) => { if (!b._transito)
                b.p = [-1.2 - i * .7, b.p[1], -.6]; });
            if (r.cam) {
                const dx = .45 - r.cam.at[0];
                r.cam = { ...r.cam, pos: [r.cam.pos[0] + dx, r.cam.pos[1], r.cam.pos[2]], at: [r.cam.at[0] + dx, r.cam.at[1], r.cam.at[2]] };
            }
        }
        if (!r || !s.vis)
            return r;
        // sentado num parque: o banco fica na grama, ao lado do caminho de pedestres (nunca em cima do caminho)
        if (/sentad/.test(norm(s.vis.postura || '')) && /^(parque|praca|jardim)$/.test(norm(s.mundo || '')) && r.actors && r.actors.length) {
            const dx = 1.85;
            r.actors.forEach((a) => { a.p = [a.p[0] + dx, a.p[1], a.p[2]]; });
            if (r.cam)
                r.cam = { ...r.cam, pos: [r.cam.pos[0] + dx, r.cam.pos[1], r.cam.pos[2]], at: [r.cam.at[0] + dx, r.cam.at[1], r.cam.at[2]] };
        }
        const a0 = r.actors && r.actors[0], base = a0 ? a0.p : [0, 0, 0], hc = a0 ? a0.h : 1.65, sd = (s.fala || '').length;
        let itens = (s.vis.itens || []).slice(0, 8);
        { // (a) a atividade (piano, computador, fogão, TV, musculação) já desenha o próprio móvel: não pôr um segundo igual no mesmo lugar; (b) objeto que só se ouve não aparece
            const fl0 = norm(s.fala || ''), ac = window.ACOES && ACOES.acaoDe(s);
            itens = itens.filter((it) => {
                const nm = norm(it.nome || '');
                if (!nm)
                    return true;
                if (ac && ac.peca && /^(piano|computador|fogao|tv|musculacao)$/.test(ac.peca) && new RegExp('\\b' + ac.peca).test(nm))
                    return false;
                if (window.ACOES && ACOES.soOuvido(fl0, new RegExp('\\b' + nm.split(' ')[0])))
                    return false;
                return true;
            });
        }
        {
            const eMesa = (x) => /^(mesa|escrivaninha|bancada)\b/.test(norm(x.nome || '')) ? 0 : 1;
            itens = itens.map((x, i) => [x, i]).sort((a, b) => eMesa(a[0]) - eMesa(b[0]) || a[1] - b[1]).map((x) => x[0]);
        } // a mesa vem antes do que vai em cima dela
        // material de estudo/trabalho com o personagem sentado vai em cima de uma mesa ao lado dele
        const DE_MESA = /\b(caderno|livro|apostila|lapis|caneta|notebook|laptop|prova|dever|copo|xicara|prato|placa de petri|microscopio|tubo de ensaio|frasco|lupa|vela|lampiao|abajur|garrafa)\b/, SOBRE = /\b(mesa|bancada|balcao|sobre|em cima)\b/;
        if (/sentad/.test(norm(s.vis.postura || '')) && itens.some((x) => DE_MESA.test(norm(x.nome || ''))) && !itens.some((x) => /\bmesa|escrivaninha/.test(norm(x.nome || ''))))
            itens = [{ nome: 'escrivaninha', tamanho: 0, onde: 'lado', qtd: 1, _mesa: 1 }, ...itens];
        {
            const fl2 = norm(s.fala || ''), tem = (re) => itens.some((x) => re.test(norm(x.nome || '')));
            // "sombra / clone / estátua / fantasma de <alguém>": vale para qualquer ser (o gato, ela, o cachorro...), menos coisas sem forma própria
            for (const m of fl2.matchAll(DERIV_DE)) {
                const k = m[1], y = m[2];
                if (INANIMADO.test(y) || tem(new RegExp(k)))
                    continue;
                itens = [...itens, { nome: `${k} do ${y}`, tamanho: 0, onde: 'lado', qtd: 1 }];
            }
            for (const [re, nome] of GATILHOS)
                if (re.test(fl2) && !tem(new RegExp(nome.split(' ')[0].replace(/ã/g, 'a'))))
                    itens = [...itens, { nome, tamanho: 0, onde: 'lado', qtd: 1 }];
            if (a0 && VIROU_ESTATUA.test(fl2))
                tingirAtor(a0, 'estatua', f);
            else if (a0 && VIROU_FANTASMA.test(fl2))
                tingirAtor(a0, 'fantasma', f);
        }
        for (let it of itens) {
            // porta vista do lado de fora é a frente de uma casa, não uma porta solta no meio da rua
            const fora = /^portas?( (de|da) casa)?$/.test(norm(it.nome || '')) && !/casa|quarto|sala|cozinha|banheiro|escola|escritorio|loja/.test(norm(s.mundo || ''));
            if (fora || /^(onibus|taxi|ambulancia|viatura|carro_sedan|moto_esportiva|bicicleta)$/.test((resolve(it.nome) || {}).id || ''))
                r.actors = r.actors.filter((a) => !a._transito); // tira o trânsito de fundo para não atravessar o objeto
            const res = resolve(it.nome);
            if (!res)
                continue;
            // tamanho vem em múltiplos da altura do personagem na cena (1 = da altura dele); sem tamanho, usa o natural em metros
            const tam = Math.max(.003, Math.min(DE_MESA.test(norm(it.nome || '')) ? .4 : 40, +it.tamanho > 0 ? +it.tamanho * hc : res.tam)), qtd = Math.max(1, Math.min(14, Math.round(+(it.qtd ?? 0) || 1)));
            if (res.tipo === 'espelho' && a0) {
                const Hf = 1.1 * hc, Wf = .5 * hc, b = .045 * hc, d = .06, dir = /esquerd/.test(norm(it.onde || '')) ? -1 : /direit/.test(norm(it.onde || '')) ? 1 : (sd % 2 ? 1 : -1), px = base[0] + dir * (.2 * hc + Wf / 2), pz = base[2] - .6;
                if (r.cam && !r._camEsp) {
                    r._camEsp = 1;
                    const dx = (px - base[0]) * .5;
                    r.cam = { ...r.cam, pos: [r.cam.pos[0] + dx, r.cam.pos[1], r.cam.pos[2] + 1.0], at: [r.cam.at[0] + dx, r.cam.at[1], r.cam.at[2]] };
                } // afasta a câmera para caber o personagem e o espelho
                const mad = { tex: 'planks' }, moldura = [Bx([0, b / 2, 0], [Wf + .06, b, d + .12], '#6a3a22', mad), Bx([0, Hf - b / 2, 0], [Wf, b, d], '#a5703f', mad), Bx([-Wf / 2 + b / 2, Hf / 2, 0], [b, Hf, d], '#a5703f', mad), Bx([Wf / 2 - b / 2, Hf / 2, 0], [b, Hf, d], '#a5703f', mad),
                    Bx([0, Hf / 2, -d / 2 + .004], [Wf - 2 * b, Hf - 2 * b, .02], '#cfe6f2', { glow: true, ink: 0 })];
                (r.near || (r.near = [])).push(...at(moldura, px, pz));
                // o reflexo é o próprio personagem (2D), espelhado, desenhado por cima do vidro e cortado pela moldura
                const suj = sujeitoDe(it.nome.replace(/^espelho/i, ''), norm(s.fala || ''), r, a0, s), hA = Hf * 1.1, k = 1000 / hA, gx0 = 300 - (Wf / 2 - b) * k, gx1 = 300 + (Wf / 2 - b) * k, gy0 = 975 - (Hf - b) * k, gy1 = 975 - b * k, gw = gx1 - gx0, gh = gy1 - gy0;
                r.actors.push(Object.assign(ator({ t: f }, [px, 0, pz + d / 2 + .03], hA, { draw: (c) => {
                        c.save();
                        c.beginPath();
                        c.rect(gx0, gy0, gw, gh);
                        c.clip();
                        const g = c.createLinearGradient(gx0, gy0, gx1, gy1);
                        g.addColorStop(0, 'rgba(205,232,248,.92)');
                        g.addColorStop(1, 'rgba(160,200,225,.92)');
                        c.fillStyle = g;
                        c.fillRect(gx0, gy0, gw, gh);
                        const sc = Math.min(gh * .8 / 800, gw * .9 / 340);
                        c.save();
                        c.translate(gx0 + gw / 2, gy1 - gh * .03);
                        c.scale(-sc, sc);
                        c.translate(-300, -975);
                        c.globalAlpha = .93;
                        suj.draw(c, f);
                        c.restore();
                        c.globalAlpha = .28;
                        c.fillStyle = '#fff';
                        c.beginPath();
                        c.moveTo(gx0 + gw * .12, gy0);
                        c.lineTo(gx0 + gw * .32, gy0);
                        c.lineTo(gx0 + gw * .02, gy0 + gh * .5);
                        c.lineTo(gx0, gy0 + gh * .5);
                        c.lineTo(gx0, gy0 + gh * .22);
                        c.closePath();
                        c.fill();
                        c.restore();
                    } }), { gray: r.gray || 0, shadow: false }));
                continue;
            }
            if (res.tipo === 'derivado' && a0) {
                const sub = sujeitoDe(res.rest, norm(s.fala || ''), r, a0, s), dir = /esquerd/.test(norm(it.onde || '')) ? -1 : /direit/.test(norm(it.onde || '')) ? 1 : (sd % 2 ? 1 : -1), p = [base[0] + dir * .62, 0, base[2] + (res.modo === 'clone' ? 0 : 0)];
                const e = CURVA.suave(lim(f / Math.max(1, (n || 60) * .55))); // a sombra levanta do chão na primeira metade da cena
                if (r.cam && !r._camEsp) {
                    r._camEsp = 1;
                    const dx = (p[0] - base[0]) * .5;
                    r.cam = { ...r.cam, pos: [r.cam.pos[0] + dx, r.cam.pos[1], r.cam.pos[2] + .9], at: [r.cam.at[0] + dx, r.cam.at[1], r.cam.at[2]] };
                }
                const flS = norm(s.fala || ''), kS = /\b(maior|gigante|enorme|imens[ao]|gigantesc[ao]|alta|altissima)\b/.test(flS) ? 1.45 : /\b(menor|pequen[ao]|minuscul[ao]|baixinh[ao])\b/.test(flS) ? .7 : 1; // "a sombra era maior que ela": maior de verdade
                r.actors.push(Object.assign(ator({ t: f }, [p[0], 0, p[2] - (res.modo === 'sombra' ? .15 : 0)], sub.h * kS, { draw: (c) => desenhaDerivado(c, sub, res.modo, e, f) }), { gray: r.gray || 0, shadow: res.modo === 'sombra' || res.modo === 'fantasma' ? false : undefined }));
                continue;
            }
            if (res.tipo === 'vivo2d' || (res.tipo === 'char' && !(CHARS[res.id].move && !CHARS[res.id].voa && !CHARS[res.id].navega))) {
                const rid = res.tipo === 'char' ? res.id : '', rrec = (res.tipo === 'vivo2d' ? res.rec : undefined);
                const ch = res.tipo === 'char' ? CHARS[rid] : null, voa = ch ? ch.voa : rrec.voa, h = +it.tamanho > 0 ? tam * (ch ? 1 : 1) : res.tam, larg = h * .6 * .8, nq = Math.min(qtd, 8);
                const flv = norm(s.fala || '') + ' ' + norm(it.onde || ''), emVoo = !!(voa && window.FIS && !FIS.pousado(flv));
                const onde = emVoo && !it.onde ? { ...it, onde: 'alto' } : it;
                posicoes(onde, nq, base, hc, larg, sd).forEach((p, i) => {
                    const o = { ...((ch && ch.o) || {}), t: f + i * 7, face: (s.vis.face || 'neutro') };
                    let pp = [p[0], p[1], p[2]], v = null;
                    const aero = !!(ch && ch.move && ch.voa);
                    if (emVoo) {
                        v = FIS.voo({ id: ch ? rid : null, inseto: /^(abelha|borboleta)$/.test(rid) }, flv, f, n, p, hc, i, 0, it.vista);
                        o.voo = !aero && v.voo;
                        o.fly = v.voo;
                        o.t = f;
                        pp = [base[0] + v.x, v.y, base[2] + v.z];
                        if (v.vista) {
                            o.vista = v.vista;
                            o.dirz = v.vista === 'frente' ? 1 : -1;
                        }
                    }
                    if (!emVoo && ch && ch.navega && window.FIS) {
                        const ag = FIS.angulo(flv, it.vista);
                        if (ag === 'frente' || ag === 'tras') {
                            o.vista = ag;
                            o.dirz = ag === 'frente' ? 1 : -1;
                        }
                    }
                    let dr = !ch ? { draw: (c) => desenha2D(c, rrec, o) } : ch.draw ? { draw: (c) => (typeof ch.draw === 'function' ? ch.draw : desenhaPombo)(c, { ...o }) } : undefined; // gente usa o desenho padrão dos personagens
                    if (v && dr) {
                        const d0 = dr.draw, v2 = v;
                        dr = { draw: c => {
                                c.save();
                                if (v2.dir < 0 && !v2.vista) {
                                    c.translate(600, 0);
                                    c.scale(-1, 1);
                                }
                                if (v2.pitch) {
                                    c.translate(300, 800);
                                    c.rotate(-v2.pitch);
                                    c.translate(-300, -800);
                                }
                                window.__VOO = aero && !v2.gear;
                                try {
                                    d0(c);
                                }
                                finally {
                                    window.__VOO = false;
                                }
                                c.restore();
                            } };
                    }
                    r.actors.push(Object.assign(ator(o, pp, v && v.esc ? h * v.esc : h, dr), { gray: r.gray || 0 }));
                });
                continue;
            }
            if (res.tipo === 'char') {
                const ch = CHARS[res.id], h = res.tam, o = { ...(ch.o || {}), t: f };
                const comp = h * .6, lado = sd % 2 ? 1 : -1;
                // REGRA: veículo de rua sempre no centro da pista, subindo ou descendo a rua (de frente ou de costas para a câmera), nunca atravessa de lado
                if (ch.move && !ch.voa && !ch.navega) {
                    const vai = /\b(passou|passa|passando|foi embora|partiu|partindo|se afast\w*|sumiu|arrancou|saiu)\b/.test(norm(s.fala || '') + ' ' + norm(it.onde || '')), dz = vai ? -1 : 1;
                    const k = lim(f / Math.max(1, (n || 60) * .8 - 1)), arr = /\b(arrancou|partiu|saiu|largou)\b/.test(norm(s.fala || '')), e = window.FIS ? (vai ? (arr ? FIS.arranca(k) : k) : FIS.chega(k)) : 1 - Math.pow(1 - k, 2.4), ld = /esquerd/.test(norm(it.onde || '')) ? -1 : /direit/.test(norm(it.onde || '')) ? 1 : lado;
                    // um veículo sozinho vem pela faixa AO LADO do personagem (nunca atrás dele, onde o corpo do personagem esconderia a moto/carro)
                    const cxP = r.actors[0] && r.actors[0].p ? r.actors[0].p[0] : 0, explicito = /esquerd|direit/.test(norm(it.onde || '')), lateral = 0;
                    // o veículo segue no centro da pista; quem sai do caminho é o PERSONAGEM (vai para um lado do quadro), senão a perspectiva põe o veículo exatamente atrás do corpo dele
                    if (Math.min(qtd, 3) === 1 && r.actors[0] && !r.actors[0]._veic && Math.abs(cxP) < .8) {
                        const lado2 = explicito ? -ld : (cxP >= 0 ? 1 : -1) * -1;
                        r.actors[0].p = [lado2 * 1.3, r.actors[0].p[1], r.actors[0].p[2]];
                        void lado2;
                    }
                    for (let i = 0; i < Math.min(qtd, 3); i++) {
                        const z = (dz > 0 ? base[2] - 22 + (22 - Math.max(2.8, h * .42)) * e : base[2] - 2.8 - 17 * e) - i * 7, oo = { ...o, dirz: dz, t: dz > 0 ? e * 70 : f };
                        r.actors.push(Object.assign(ator(oo, [Math.min(qtd, 3) > 1 ? (i % 2 ? .45 : -.45) * ld : lateral, 0, z], h, ch.draw ? { draw: (c) => desenhoDe(ch)(c, { ...oo }) } : undefined), { gray: r.gray || 0, _veic: true }));
                    }
                    continue;
                }
                for (const [i, p] of posicoes({ ...it, onde: /fundo|atras|longe|direit|esquerd/.test(norm(it.onde || '')) ? it.onde : 'atrás' }, Math.min(qtd, 3), base, hc, comp, sd).entries()) {
                    const pp = [base[0] + lado * (.15 * comp + i * comp * .9) * (/esquerd/.test(norm(it.onde || '')) ? -1 : 1), 0, base[2] - Math.max(1.4, comp * .95) - i * .5];
                    r.actors.push(Object.assign(ator(o, pp, h, ch.draw ? { draw: (c) => desenhoDe(ch)(c, { ...o }) } : undefined), { gray: r.gray || 0 }));
                }
                continue;
            }
            if (res.tipo === 'emoji') {
                for (const p of posicoes(it, qtd, base, hc, tam, sd))
                    r.actors.push(Object.assign(emojiAtor(res.emoji, p, tam), { gray: r.gray || 0 }));
                continue;
            }
            if (res.tipo !== '3d')
                continue; // (espelho ou sombra sem personagem na cena: nada a mostrar)
            if (/elevador/.test(norm(it.nome || '')) && window.CENAS_EXTRA && window.CENAS_EXTRA.elevador(norm(s.fala || '')))
                continue; // o elevador animado (cenas-extra) já está na cena
            const L0 = ajusta(res.fn(f), res.ceu ? Math.min(24, tam * 6) : tam, res.chata), bx = caixa(L0), larg = Math.max(bx.w, .02); // lua, estrela e arco-íris ficam no céu, longe e grandes
            // aparece com um pulinho no começo da cena
            const e = Math.min(1, mola(f / 30, 2.2, .45)), sc = Math.max(.001, e);
            (res.ceu ? [...Array(Math.min(qtd, 6))].map((_, i) => [base[0] + (i % 2 ? -1 : 1) * (1.2 + Math.ceil(i / 2) * 3.2), 4.6 + (i % 3) * 1.2, base[2] - 26 - i]) : posicoes(it, qtd, base, hc, larg, sd)).forEach((p, i) => {
                let L = L0.map(o => ({ ...o, p: [o.p[0] * sc, o.p[1] * sc, o.p[2] * sc], s: o.s.map(v => v * sc) }));
                if (r._mesaP && (DE_MESA.test(norm(it.nome || '')) || SOBRE.test(norm(it.onde || ''))) && tam < .6)
                    p = [r._mesaP[0] + (i - (Math.min(qtd, 6) - 1) / 2) * larg * 1.2, r._mesaP[1], r._mesaP[2]]; // centralizado na mesa (um objeto só fica no meio, não na beirada)
                if (window.FIS && FIS.FALL.test(norm(s.fala || '')) && !FIS.PESADO.test(norm(it.nome || '')) && bx.h < 1.6 && !(it._mesa)) { // cai de verdade: y = y0 − g·t²/2, quica com e = 0,38 e assenta deitado
                    p = [base[0] + Math.sign(p[0] - base[0] || 1) * Math.min(Math.abs(p[0] - base[0]), .6), p[1], p[2]];
                    const t = (f - Math.round((n || 60) * .12) - i * 3) / FIS.FPS, y0 = 2.2 + i * .35, gm = FIS.gDe(s.mundo), q = FIS.queda(y0, t, { g: gm }), a = FIS.giro(y0, t, 2.6, .38, gm);
                    (r._quedas || (r._quedas = [])).push({ t, y: t < 0 ? y0 : q.y, parado: !!q.parado });
                    if (t < 0) {
                        L = L.map(o => ({ ...o, p: [o.p[0], o.p[1] + y0, o.p[2]] }));
                    }
                    else {
                        L = FIS.giraZ(L, a * (i % 2 ? -1 : 1), 0, bx.h / 2).map(o => ({ ...o, p: [o.p[0], o.p[1] + q.y, o.p[2]] }));
                    }
                }
                if (res.voa3d && FIS.POUSA3D.test(norm(s.fala || '')) && !FIS.DECOLA3D.test(norm(s.fala || ''))) { // pouso: desacelera com a mesma aceleração até parar no chão (y = H·(1−k)²), com a chama de freio apagando
                    const k = FIS.lim(f / Math.max(1, (n || 60) * .82)), yy = 8 * (1 - k) ** 2, fl2 = Math.max(0, 1 - k) * .8 + .1, w = bx.w * .22;
                    if (yy > .05) {
                        const kk = bx.h / (/foguete|missil/.test(norm(it.nome || '')) ? 6.85 : 3.2);
                        L = [...L, ...window.CHAMAS[/foguete|missil/.test(norm(it.nome || '')) ? 'foguete' : 'nave'](kk, fl2 * .8, f)];
                    }
                    p = [p[0], p[1] + yy, p[2]];
                    if (r.cam && yy > 1) {
                        const dy = Math.min(yy * .5, 4);
                        r.cam = { ...r.cam, at: [r.cam.at[0], r.cam.at[1] + dy, r.cam.at[2]] };
                    }
                    if (k < .95)
                        r.particles = ['poeira', f, 30];
                }
                if (res.voa3d && FIS.DECOLA3D.test(norm(s.fala || ''))) { // foguete: acelera do repouso (y = a·t²/2, a = 7 m/s²), a chama cresce e a câmera sobe junto
                    const t = Math.max(0, (f - Math.round((n || 60) * .22)) / FIS.FPS), yy = .5 * 7 * t * t, fl = FIS.lim(t * 3);
                    {
                        const kk = bx.h / (/foguete|missil/.test(norm(it.nome || '')) ? 6.85 : 3.2);
                        L = [...L, ...window.CHAMAS[/foguete|missil/.test(norm(it.nome || '')) ? 'foguete' : 'nave'](kk, t > 0 ? .35 + fl * .65 : .12, f)];
                    }
                    p = [p[0], p[1] + yy, p[2]];
                    if (r.cam && yy > 1.5) {
                        const dy = Math.min(yy * .55, 9);
                        r.cam = { ...r.cam, pos: [r.cam.pos[0], r.cam.pos[1] + dy * .7, r.cam.pos[2] + dy * .5], at: [r.cam.at[0], r.cam.at[1] + dy, r.cam.at[2]] };
                    }
                    if (t > 0)
                        r.particles = ['poeira', f, 40];
                }
                L = at(L, p[0], p[2], (i * 1.7 + sd) % 6.28 * (/fila/.test(norm(it.arranjo || '')) ? 0 : .15), p[1]);
                {
                    const gs = (r._grupos || (r._grupos = [])), gid = gs.length;
                    gs.push({ nm: norm(it.nome || ''), cx: p[0], cz: p[2], w: larg, d: Math.max(.05, bx.d), y0: p[1], h: bx.h, ceu: !!res.ceu });
                    L = L.map(o => ({ ...o, _g: gid }));
                }
                if (it._mesa || /^(mesa|escrivaninha|bancada)\b/.test(norm(it.nome || '')))
                    r._mesaP = [p[0] - Math.sign(p[0] - base[0] || 1) * bx.w * .3, bx.h * .99, p[2] + .05];
                (r.near || (r.near = [])).push(...L);
            });
        }
        // postura do personagem principal (vinda da direção de arte): sentado de verdade, deitado/dormindo no chão ou na cama
        const post = norm(s.vis.postura || '');
        if (a0 && a0.o && !(CHARS[s.p1] || {}).draw && post) {
            if (/sentad/.test(post)) {
                a0.o = { ...a0.o, sit: 40 };
                if (!(s.vis.itens || []).some((x) => /embaixo|sob|debaixo/.test(norm(x.onde || ''))))
                    (r.near || (r.near = [])).push(...at(ajusta(bancoPraca(), hc * .36), base[0], base[2] - .12));
            }
            else if (/deitad|dormi/.test(post)) {
                const o = { ...a0.o, ...(/dormi/.test(post) ? { face: 'sono', zzz: f, lid: .1 } : {}), walk: undefined, armL: POSE.repouso[0], armR: POSE.repouso[1] }, desenho = a0.draw;
                if (r._cama)
                    a0.p = [r._cama[0], r._cama[2], r._cama[1]]; // em cima da cama
                a0.o = o;
                a0.draw = (c) => { c.save(); c.translate(300, 790); c.rotate(-Math.PI / 2); c.translate(-300, -540); if (desenho)
                    desenho(c);
                else
                    drawChar(c, o); c.restore(); };
            }
        }
        const ef = norm(s.vis.efeito || '');
        if (ef) {
            if (/gota|gigante/.test(ef) && /chuv|gota/.test(ef))
                r.particles = ['gotas', f, 22];
            else if (/chuv/.test(ef))
                r.particles = ['chuva', f, 90];
            else if (/neve/.test(ef))
                r.particles = ['neve', f, 70];
            else if (/vento|ventania/.test(ef))
                r.particles = ['vento', f, 40];
            else if (/folha/.test(ef))
                r.particles = ['folhas', f, 18];
            else if (/brasa|fogo|fagulha/.test(ef))
                r.particles = ['brasas', f, 30];
            else if (/estrela/.test(ef))
                r.particles = ['estrelas', f, 60];
            else if (/vagalume/.test(ef))
                r.particles = ['vagalume', f, 20];
            else if (/poeira/.test(ef))
                r.particles = ['poeira', f, 30];
        }
        return r;
    };
    // gotas gigantes: gotas grandes e contornadas caindo e estourando no chão
    {
        const _p = particles;
        particles = function (kind, f, n = 20, cor) {
            if (kind !== 'gotas')
                return _p(kind, f, n, cor);
            for (let i = 0; i < n; i++) {
                const R = (k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, s = 26 + R(3) * 34, x = R(1) * W, ciclo = 50 + R(4) * 30, k = ((f + R(2) * ciclo) % ciclo) / ciclo, y = -100 + k * (H * .95);
                x2.save();
                x2.translate(x, y);
                x2.lineWidth = 7;
                x2.strokeStyle = INK;
                x2.fillStyle = 'rgba(150,210,255,.85)';
                x2.beginPath();
                x2.moveTo(0, -s * 1.6);
                x2.quadraticCurveTo(s, 0, 0, s);
                x2.quadraticCurveTo(-s, 0, 0, -s * 1.6);
                x2.fill();
                x2.stroke();
                x2.fillStyle = 'rgba(255,255,255,.8)';
                x2.beginPath();
                x2.ellipse(-s * .3, -s * .1, s * .15, s * .3, -.3, 0, 7);
                x2.fill();
                x2.restore();
            }
        };
    }
    window.DIRECAO = { resolve, existe, ehVivo, ehBicho, desenha2D, validaReceita, guarda, apaga, carrega, carregou, RECEITAS, chaveDe, PRONTOS, catalogo: () => [
            'espelho (mostra o reflexo do personagem)', 'sombra do personagem (silhueta escura igual a ele, que se levanta do chão)', 'clone do personagem (cópia igual)', 'estátua do personagem (ele em cinza de pedra)', 'fantasma do personagem (ele esbranquiçado e flutuando)', 'grama', 'folha', 'poça/lago', 'gota de água', 'porta', 'cogumelo', 'pedra', 'árvore', 'pinheiro', 'palmeira', 'arbusto', 'flores', 'cacto', 'casa', 'prédio', 'poste', 'semáforo', 'placa de pare', 'cone', 'banco de praça', 'lixeira', 'hidrante', 'caixote', 'baú', 'cofre', 'cerca', 'nuvem',
            'piano', 'computador', 'fogão', 'cama', 'mesa', 'televisão', 'plantas', 'caixas de mudança', 'microfone', 'aparelho de musculação', 'cavalete de pintura', ...(window.PRONTOS_NOMES || []), ...Object.values(RECEITAS).map(r => r.nome)
        ] };
})();
