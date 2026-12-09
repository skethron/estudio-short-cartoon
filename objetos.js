"use strict";
// ===== Motor de objetos: tudo que o roteiro cita aparece na cena =====
// 1) objetos desenhados à mão (bola, basquete, balão, presente); 2) dicionário de objetos em emoji com contorno;
// 3) qualquer outra palavra vira um objeto genérico com o nome escrito. Campo "objeto" do roteiro, ou detectado na fala.
(() => {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const PHI = (1 + Math.sqrt(5)) / 2;
    const VERT = [[0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI], [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); });
    function bola(c, o) {
        const R = 150, cx = 300, cy = 975 - R, sp = (o.spin || 0), roll = o.roll || .4;
        c.save();
        c.translate(0, o.squash ? R * (1 - o.squash) * .5 : 0);
        dot(c, cx, cy, R + 8, INK);
        dot(c, cx, cy, R, '#fbfbfb');
        c.save();
        c.beginPath();
        c.arc(cx, cy, R, 0, 7);
        c.clip();
        for (const v of VERT) {
            let [x, y, z] = v;
            const ca = Math.cos(sp), sa = Math.sin(sp);
            [x, z] = [x * ca + z * sa, -x * sa + z * ca];
            const cr = Math.cos(roll), sr = Math.sin(roll);
            [x, y] = [x * cr - y * sr, x * sr + y * cr];
            if (z < .05)
                continue;
            const px = cx + x * R * .92, py = cy + y * R * .92, rr = R * .33, ang = Math.atan2(y, x);
            c.save();
            c.translate(px, py);
            c.rotate(ang);
            c.fillStyle = '#23252c';
            c.beginPath();
            c.ellipse(0, 0, rr * z * .8 + rr * .1, rr * .95, 0, 0, 7);
            c.fill();
            c.restore();
        }
        const g = c.createRadialGradient(cx - R * .4, cy - R * .45, 6, cx, cy, R * 1.05);
        g.addColorStop(0, 'rgba(255,255,255,.55)');
        g.addColorStop(.5, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(20,20,40,.35)');
        c.fillStyle = g;
        c.fillRect(cx - R, cy - R, R * 2, R * 2);
        c.restore();
        c.lineWidth = 12;
        c.strokeStyle = INK;
        c.beginPath();
        c.arc(cx, cy, R, 0, 7);
        c.stroke();
        c.restore();
    }
    function basquete(c, o) {
        const R = 150, cx = 300, cy = 975 - R, sp = o.spin || 0;
        dot(c, cx, cy, R + 8, INK);
        dot(c, cx, cy, R, '#e8782a');
        c.save();
        c.beginPath();
        c.arc(cx, cy, R, 0, 7);
        c.clip();
        c.lineWidth = 9;
        c.strokeStyle = '#2a1608';
        const dx = Math.sin(sp) * R * .6;
        c.beginPath();
        c.moveTo(cx + dx, cy - R);
        c.lineTo(cx + dx, cy + R);
        c.moveTo(cx - R, cy);
        c.lineTo(cx + R, cy);
        c.stroke();
        c.beginPath();
        c.arc(cx - R * 1.1 + dx, cy, R * .85, -1.2, 1.2);
        c.stroke();
        c.beginPath();
        c.arc(cx + R * 1.1 + dx, cy, R * .85, Math.PI - 1.2, Math.PI + 1.2);
        c.stroke();
        const g = c.createRadialGradient(cx - R * .4, cy - R * .45, 6, cx, cy, R * 1.05);
        g.addColorStop(0, 'rgba(255,255,255,.4)');
        g.addColorStop(1, 'rgba(40,10,0,.3)');
        c.fillStyle = g;
        c.fillRect(cx - R, cy - R, R * 2, R * 2);
        c.restore();
        c.lineWidth = 12;
        c.strokeStyle = INK;
        c.beginPath();
        c.arc(cx, cy, R, 0, 7);
        c.stroke();
    }
    function balao(c, o) {
        const t = o.t || 0, cx = 300 + Math.sin(t * .1) * 14, cy = 560;
        curva(c, [300, 975], [300 + Math.sin(t * .15) * 50, 860], [cx, cy + 160], 8, INK);
        blob(c, '#e0403a', () => { c.moveTo(cx, cy + 150); c.bezierCurveTo(cx - 190, cy + 50, cx - 130, cy - 190, cx, cy - 190); c.bezierCurveTo(cx + 130, cy - 190, cx + 190, cy + 50, cx, cy + 150); c.closePath(); }, 12);
        poly(c, '#b8302c', [[cx - 18, cy + 148], [cx + 18, cy + 148], [cx, cy + 178]], 8);
        line(c, [[cx - 60, cy - 120], [cx - 100, cy - 20]], 14, 'rgba(255,255,255,.6)');
    }
    function presente(c, o) {
        poly(c, '#d6403a', [[110, 975], [490, 975], [490, 730], [110, 730]], 12);
        poly(c, '#f2c14e', [[268, 975], [332, 975], [332, 730], [268, 730]], 8);
        poly(c, '#e8584a', [[90, 730], [510, 730], [510, 660], [90, 660]], 12);
        poly(c, '#f2c14e', [[268, 730], [332, 730], [332, 660], [268, 660]], 8);
        blob(c, '#f2c14e', () => { c.moveTo(300, 660); c.bezierCurveTo(200, 560, 150, 640, 220, 660); c.bezierCurveTo(150, 700, 260, 680, 300, 660); c.moveTo(300, 660); c.bezierCurveTo(400, 560, 450, 640, 380, 660); c.bezierCurveTo(450, 700, 340, 680, 300, 660); }, 10);
    }
    // ---- genérico: caixa colorida com o nome ----
    function generico(c, o) {
        const nome = String(o.rotulo || '?'), h = [...nome].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);
        const cor = `hsl(${h},62%,62%)`, esc = `hsl(${h},55%,42%)`;
        blob(c, cor, () => c.roundRect(90, 700, 420, 275, 40), 14);
        poly(c, esc, [[90, 700], [510, 700], [510, 740], [90, 740]], 6);
        c.save();
        c.fillStyle = '#1b1620';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        let fs = 120;
        c.font = `900 ${fs}px sans-serif`;
        while (c.measureText(nome).width > 370 && fs > 36) {
            fs -= 6;
            c.font = `900 ${fs}px sans-serif`;
        }
        c.fillText(nome, 300, 860);
        c.restore();
    }
    function emoji(c, o) {
        const e = o.emoji;
        c.save();
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '360px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
        const y = 975 - 200 + (o.sway ? Math.sin((o.t || 0) * .12) * 6 : 0);
        c.shadowColor = INK;
        c.shadowBlur = 0;
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            c.shadowOffsetX = Math.cos(a) * 9;
            c.shadowOffsetY = Math.sin(a) * 9;
            c.fillText(e, 300, y);
        }
        c.shadowColor = 'transparent';
        c.fillText(e, 300, y);
        c.restore();
    }
    const FEITOS = { bola: [bola, .8], basquete: [basquete, .8], balao: [balao, 1.5], presente: [presente, .9] };
    // [regex normalizado, chave, emoji (ou null se feito à mão), tamanho relativo]
    const D = [
        [/\b(basquete)\b/, 'basquete', null, 0], [/\b(bolas?|futebol|pelada|bolinha)\b/, 'bola', null, 0], [/\b(bal(a|ao|oes)\b|baloes)/, 'balao', null, 0], [/\b(presentes?)\b/, 'presente', null, 0],
        [/\b(bolo|bolos)\b/, 'bolo', '🎂', 1], [/\bpizza/, 'pizza', '🍕', 1], [/\b(hamburguer|lanche)\b/, 'hamburguer', '🍔', 1], [/\bsorvete/, 'sorvete', '🍦', 1], [/\b(cafe|cafezinho)\b/, 'cafe', '☕', 1], [/\b(pao|paes)\b/, 'pao', '🍞', 1],
        [/\bmaca\b/, 'maca', '🍎', .8], [/\bbanana/, 'banana', '🍌', .8], [/\bmelancia/, 'melancia', '🍉', 1], [/\bovo(s)?\b/, 'ovo', '🥚', .7], [/\bqueijo/, 'queijo', '🧀', .8], [/\bbolacha|biscoito/, 'biscoito', '🍪', .7],
        [/\b(livro|livros)\b/, 'livro', '📚', 1], [/\bcaderno/, 'caderno', '📓', 1], [/\blapis\b/, 'lapis', '✏️', 1], [/\bmochila/, 'mochila', '🎒', 1.2], [/\bguarda-chuva/, 'guardachuva', '☂️', 1.4], [/\boculos\b/, 'oculos', '👓', .8],
        [/\bchapeu/, 'chapeu', '🎩', 1], [/\bcoroa\b/, 'coroa', '👑', 1], [/\banel\b/, 'anel', '💍', .6], [/\bchave(s)?\b/, 'chave', '🔑', .8], [/\bcadeado/, 'cadeado', '🔒', .8],
        [/\b(celular|telefone|smartphone)\b/, 'celular', '📱', 1], [/\b(computador|notebook|laptop)\b/, 'computador', '💻', 1.2], [/\b(tv|televisao)\b/, 'tv', '📺', 1.4], [/\bcamera\b|\bfoto\b/, 'camera', '📷', 1], [/\brelogio\b|\bdespertador/, 'relogio', '⏰', 1],
        [/\blampada/, 'lampada', '💡', 1], [/\bvela\b/, 'vela', '🕯️', 1], [/\bbomba\b/, 'bomba', '💣', 1], [/\bfoguete\b/, 'foguete', '🚀', 1.6], [/\bestrela\b/, 'estrela', '⭐', 1], [/\bcoracao/, 'coracao', '❤️', 1],
        [/\brosa\b/, 'rosa', '🌹', 1], [/\bflor\b|\bflores\b/, 'flor', '🌸', 1], [/\bfogueira|\bfogo\b/, 'fogo', '🔥', 1.3], [/\braio\b/, 'raio', '⚡', 1.3], [/\bmapa\b/, 'mapa', '🗺️', 1.2], [/\bbandeira/, 'bandeira', '🚩', 1.4],
        [/\btrofeu|\btaca\b/, 'trofeu', '🏆', 1.2], [/\bmedalha/, 'medalha', '🥇', 1], [/\bdado(s)?\b/, 'dado', '🎲', .8], [/\bcartas?\b|\bbaralho/, 'carta', '🃏', 1], [/\bviolao|\bguitarra/, 'violao', '🎸', 1.5], [/\bmicrofone/, 'microfone', '🎤', 1],
        [/\btambor|\bbateria\b/, 'tambor', '🥁', 1.2], [/\bmartelo/, 'martelo', '🔨', 1], [/\btesoura/, 'tesoura', '✂️', .9], [/\bescada\b/, 'escada', '🪜', 2], [/\bbalde\b/, 'balde', '🪣', 1], [/\bvassoura/, 'vassoura', '🧹', 1.6],
        [/\bremedio|\bpilula|\bcomprimido/, 'remedio', '💊', .7], [/\bseringa|\binjecao|\bvacina/, 'seringa', '💉', 1], [/\bdinheiro|\bgrana\b|\bnotas\b/, 'dinheiro', '💵', 1], [/\bmoedas?\b/, 'moeda', '🪙', .8], [/\bdiamante|\bjoia/, 'diamante', '💎', .9],
        [/\bcaixa\b|\bpacote\b|\bencomenda/, 'caixa', '📦', 1.1], [/\bcarta\b|\benvelope/, 'envelope', '✉️', .9], [/\bjornal\b/, 'jornal', '📰', 1], [/\bcama\b/, 'cama', '🛏️', 1.8], [/\bsofa\b/, 'sofa', '🛋️', 1.8],
        [/\bcadeira\b/, 'cadeira', '🪑', 1.4], [/\bporta\b/, 'porta', '🚪', 2.2], [/\bbola de cristal/, 'cristal', '🔮', 1], [/\bcaveira|\besqueleto/, 'caveira', '💀', 1.2], [/\brobo\b/, 'robo', '🤖', 1.6],
        [/\bpneu\b/, 'pneu', '🛞', 1.1],
        [/\btrem\b/, 'trem', '🚆', 2.4], [/\bonibus\b/, 'onibus', '🚌', 2.4], [/\bviolino/, 'violino', '🎻', 1.1], [/\bbarraca|\bacampamento/, 'barraca', '⛺', 2], [/\btelescopio/, 'telescopio', '🔭', 1.4], [/\blupa\b/, 'lupa', '🔍', 1],
        [/\bsabonete|\bsabao/, 'sabonete', '🧼', .8], [/\bfaca\b/, 'faca', '🔪', .9], [/\bgarfo\b|\bcolher\b|\bprato\b|\bpanela/, 'panela', '🍳', 1.1], [/\bgarrafa|\bsuco\b|\bagua\b/, 'garrafa', '🍼', 1], [/\bcerveja|\bchopp/, 'cerveja', '🍺', 1],
        [/\bmusica\b|\bnota musical/, 'musica', '🎵', 1], [/\bfesta\b|\bconfete/, 'festa', '🎉', 1.3], [/\bfogos?\b|\bfogos de artificio/, 'fogos', '🎆', 1.8], [/\bnuvem de chuva/, 'chuvanuvem', '🌧️', 1.5]
    ];
    const BASE = { objetos: [] };
    for (const [re, k, em, sz] of D)
        BASE.objetos.push({ re, k, em, sz });
    const FORA = new Set(['isso', 'aquilo', 'coisa', 'nada', 'algo', 'tudo', 'nenhum', 'nenhuma']);
    function resolve(txt, forcado) {
        const t = norm(txt);
        if (!t)
            return null;
        for (const d of BASE.objetos)
            if (d.re.test(t))
                return { chave: d.k, emoji: d.em, sz: d.sz };
        // palavra que não é um objeto conhecido não vira mais uma caixa com o nome escrito: a direção de arte cria o objeto de verdade
        return null;
    }
    // objeto da cena: coluna "objeto" tem prioridade; senão procura na fala (só dicionário)
    // porta é parte do cenário (a frente da casa já tem a sua; abrir/entrar/sair desenham a porta na parede): nunca vira objeto solto de pé
    const DO_CENARIO = new Set(['porta']);
    function objetoDe(s) { const o = s.obj && String(s.obj).trim() ? resolve(s.obj, true) : resolve(s.fala, false); return o && DO_CENARIO.has(o.chave) ? null : o; }
    window.OBJETOS = { resolve, objetoDe, lista: BASE.objetos, FEITOS };
    const _cena = cenaDe;
    const lerp = (a, b, k) => a + (b - a) * k, clamp01 = (x) => Math.max(0, Math.min(1, x));
    cenaDe = function (s, f, n) {
        const r = _cena(s, f, n), ob = objetoDe(s);
        if (!ob || !r || !r.actors)
            return r;
        if (window.CENAS_EXTRA && (window.CENAS_EXTRA.escada(norm(s.fala)) || window.CENAS_EXTRA.elevador(norm(s.fala))))
            return r; // escada e elevador animados em 3D (cenas-extra) substituem o adesivo
        if (s.vis && s.vis.itens && s.vis.itens.length && !FEITOS[ob.chave])
            return r; // a direção de arte já cuida dos objetos desta cena
        const feito = FEITOS[ob.chave], dois = !!s.p2, txt = norm(s.fala), k = clamp01(f / Math.max(1, n - 1));
        const chuta = ob.chave === 'bola' && /\b(chut|gol\b|golaco|lanc|arremess|joga|jogou|passou a bola|atir|cabecead)/.test(txt);
        let hh = (feito ? feito[1] : (ob.emoji ? ob.sz * .95 : .9 * ob.sz)) * (dois ? .8 : 1), p, o = { t: f, spin: f * .22, roll: .35 + f * .02, rotulo: ob.rotulo, emoji: ob.emoji, sway: true };
        if (ob.chave === 'bola' || ob.chave === 'basquete') {
            if (chuta) {
                const ar = Math.sin(k * Math.PI);
                p = [lerp(dois ? 0 : .4, 1.9, k), ar * 1.1, lerp(.75, -2.0, k)];
                o.spin = f * .55;
                hh *= lerp(1, .8, k);
            }
            else {
                const q = Math.abs(Math.sin(f * .2));
                p = [dois ? 0 : .42, q * .4, dois ? 1.1 : .75];
                o.squash = q < .08 ? .25 : 0;
                o.spin = f * .16;
            }
        }
        else if (ob.chave === 'balao')
            p = [dois ? 0 : .45, .35 + Math.sin(f * .08) * .08, dois ? 1.1 : .75];
        else
            p = [dois ? 0 : .45, Math.abs(Math.sin(f * .09)) * .03, dois ? 1.1 : .75];
        const draw = feito ? ((c) => feito[0](c, o)) : ob.generico ? ((c) => generico(c, o)) : ob.emoji ? ((c) => emoji(c, o)) : null;
        if (!draw)
            return r;
        r.actors.push(Object.assign(ator(o, p, hh, { draw }), { gray: r.gray || 0, _obj: String(ob.chave || '') }));
        return r;
    };
})();
