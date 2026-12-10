"use strict";
// estilos.ts — ESTILOS DE VÍDEO (um por guia): a pessoa escolhe o estilo antes de gerar e ele muda, de uma vez, o roteiro (pedido para a IA),
// a legenda, a troca de plano, a câmera, a luz e a cor, o desenho dos personagens, o acabamento (grão, vinheta, faixas, pixel) e a trilha.
// Os números vêm dos guias (medidos quadro a quadro nas referências). REGRA DO ESTÚDIO mantida: todo ser vivo é 2D (o boneco de blocos e o
// manequim do documentário são desenhos 2D no visual do guia). Tudo é função do quadro f.
(() => {
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const R = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const T1 = mk(W, H), t1 = T1.getContext('2d');
    // ---------- acabamentos ----------
    const filtro = (f) => { t1.clearRect(0, 0, W, H); t1.drawImage(out, 0, 0); x2.save(); x2.globalCompositeOperation = 'copy'; x2.filter = f; x2.drawImage(T1, 0, 0); x2.restore(); };
    const RUIDO = (() => { const c = mk(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < 256 * 256; i++) {
        const v = Math.floor(R(i, 7) * 255);
        d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
        d.data[i * 4 + 3] = 255;
    } g.putImageData(d, 0, 0); return c; })();
    const grao = (f, a) => { x2.save(); x2.globalAlpha = a; x2.globalCompositeOperation = 'overlay'; const ox = Math.floor(R(f, 3) * 256), oy = Math.floor(R(f, 5) * 256); for (let y = -oy; y < H; y += 256)
        for (let x = -ox; x < W; x += 256)
            x2.drawImage(RUIDO, x, y); x2.restore(); };
    const vinheta = (a) => { const v = x2.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); x2.fillStyle = v; x2.fillRect(0, 0, W, H); };
    const faixas = (fr) => { x2.fillStyle = '#000'; x2.fillRect(0, 0, W, H * fr); x2.fillRect(0, H * (1 - fr), W, H * fr); };
    const tinge = (cor, a, modo = 'soft-light') => { x2.save(); x2.globalAlpha = a; x2.globalCompositeOperation = modo; x2.fillStyle = cor; x2.fillRect(0, 0, W, H); x2.restore(); };
    const sujeira = (f, n, cor) => { x2.save(); x2.fillStyle = cor; for (let i = 0; i < n; i++) {
        const x = R(i, 1) * W, y = R(i, 2) * H, r = 1.2 + R(i, 3) * 2.4;
        x2.globalAlpha = .35 + .4 * R(i + f, 4);
        x2.beginPath();
        x2.arc(x, y, r, 0, 7);
        x2.fill();
    } x2.restore(); };
    // ---------- texto ----------
    const fonte = (peso, px, fam = 'Montserrat,"Poppins","Arial Black",Arial,sans-serif') => `${peso} ${px}px ${fam}`;
    const encaixa = (txt, max) => { const w = x2.measureText(txt).width; return w > max ? max / w : 1; };
    // ---------- câmera: empurra, abaixa e gira um pouco, sem trocar o enquadramento escolhido pela cena ----------
    const empurra = (r, q) => { if (!r.cam)
        return; const c = r.cam, p = c.pos, a = c.at; r.cam = { ...c, pos: [p[0] + (a[0] - p[0]) * q, p[1] + (a[1] - p[1]) * q, p[2] + (a[2] - p[2]) * q] }; };
    const abaixa = (r, k) => { if (!r.cam)
        return; const c = r.cam; r.cam = { ...c, pos: [c.pos[0], Math.max(.45, c.pos[1] * k), c.pos[2]], at: [c.at[0], c.at[1] * (.9 + .1 * k), c.at[2]] }; };
    const orbita = (r, ang) => { if (!r.cam)
        return; const c = r.cam, dx = c.pos[0] - c.at[0], dz = c.pos[2] - c.at[2], co = Math.cos(ang), si = Math.sin(ang); r.cam = { ...c, pos: [c.at[0] + dx * co - dz * si, c.pos[1], c.at[2] + dx * si + dz * co] }; };
    const humanos = (r) => (r.actors || []).filter((a) => a && a.o && !a._veic && !a._obj);
    // ================= PERSONAGENS no visual de cada guia (sempre 2D) =================
    // boneco de BLOCOS: caixas com três tons (frente, lado, topo), cantos levemente arredondados, rosto desenhado na frente da cabeça
    const sombra = (hex, k) => (window.ANIMAIS_UTIL ? window.ANIMAIS_UTIL.shade(hex, k) : hex);
    function bloco(c, x, y, w, h, cor, prof = 22, ang = 0, px = 0, py = 0) {
        c.save();
        c.translate(px, py);
        c.rotate(ang);
        c.translate(-px, -py);
        c.lineJoin = 'round';
        c.lineWidth = 9;
        c.strokeStyle = INK;
        c.fillStyle = sombra(cor, .22);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + prof, y - prof * .7);
        c.lineTo(x + w + prof, y - prof * .7);
        c.lineTo(x + w, y);
        c.closePath();
        c.fill();
        c.stroke(); // topo
        c.fillStyle = sombra(cor, -.28);
        c.beginPath();
        c.moveTo(x + w, y);
        c.lineTo(x + w + prof, y - prof * .7);
        c.lineTo(x + w + prof, y + h - prof * .7);
        c.lineTo(x + w, y + h);
        c.closePath();
        c.fill();
        c.stroke(); // lado
        c.fillStyle = cor;
        c.beginPath();
        c.roundRect(x, y, w, h, Math.min(w, h) * .08);
        c.fill();
        c.stroke(); // frente
        c.fillStyle = 'rgba(255,255,255,.22)';
        c.fillRect(x + 8, y + 8, w * .18, h - 16);
        c.restore();
    }
    function desenhaBloco(c, o) {
        c.save();
        const w = o.walk, K = o.sitK != null ? clamp(o.sitK) : o.sit ? 1 : 0, A = o.walkAmp ?? 1, pulo = w == null ? 0 : Math.abs(Math.sin(w)) * 10 * A;
        const roupa = o.color || '#2f6fb0', pele = o.skin || '#f2c49a', calca = o.calca || sombra(roupa, -.45), cab = o.hair || '#4a2c1c';
        const yT = 425 + K * 150 - pulo, hP = 330 * (1 - .45 * K);
        // pernas giram só no quadril
        for (const [i, x] of [[0, 220], [1, 305]]) {
            const a = w == null ? 0 : Math.sin(w + (i ? Math.PI : 0)) * .45 * A;
            bloco(c, x, 755 + K * 150 - pulo, 78, hP, calca, 18, a, x + 39, 760 - pulo);
        }
        // braços: ângulo pela posição da mão pedida (armL/armR), giram só no ombro
        const braco = (ox, mao, lado) => { const m = mao || [ox + lado * 10, 760]; const ang = Math.atan2(m[0] - ox, m[1] - (yT + 20)) * -1; bloco(c, ox - 35, yT + 8, 70, 300, roupa, 16, ang, ox, yT + 20); };
        braco(160, o.armL, -1);
        bloco(c, 175, yT, 260, 330, roupa, 26);
        if (!o.back) {
            c.fillStyle = sombra(roupa, -.3);
            c.fillRect(290, yT + 40, 30, 120);
        }
        braco(450, o.armR, 1);
        // cabeça (um pouco mais larga que alta), cabelo em bloco
        const hx = 185, hy = yT - 230 - (w == null ? Math.sin((o.t || 0) / 9) * 3 : 0);
        c.save();
        c.translate(305, yT);
        c.rotate(o.tilt || 0);
        c.translate(-305, -yT); // a cabeça inclina no pescoço
        bloco(c, hx, hy, 240, 220, o.back ? cab : pele, 24);
        bloco(c, hx - 6, hy - 34, 252, o.back ? 200 : 62, cab, 24);
        if (!o.back) {
            const face = o.face || 'neutro', lid = o.lid ?? 1, susto = /susto|surpresa|maravilhado/.test(face), riso = /riso|euforia|contente|sorriso/.test(face), bravo = /bravo|furioso/.test(face);
            for (const ex of [hx + 72, hx + 168]) {
                c.fillStyle = INK;
                c.beginPath();
                c.ellipse(ex, hy + 108, 15, (susto ? 26 : 22) * lid, 0, 0, 7);
                c.fill();
                c.fillStyle = '#fff';
                c.beginPath();
                c.arc(ex - 5, hy + 99, 5, 0, 7);
                c.fill();
                c.lineWidth = 10;
                c.strokeStyle = INK;
                c.lineCap = 'round';
                c.beginPath();
                c.moveTo(ex - 22, hy + 70 + (bravo ? (ex < hx + 120 ? -4 : 8) : 0));
                c.lineTo(ex + 22, hy + 70 + (bravo ? (ex < hx + 120 ? 8 : -4) : 0));
                c.stroke();
            }
            c.fillStyle = INK;
            c.beginPath();
            if (susto || o.talk != null && Math.floor(o.talk / 3) % 2)
                c.ellipse(hx + 120, hy + 168, 18, 16, 0, 0, 7);
            else if (riso)
                c.arc(hx + 120, hy + 156, 26, .15 * Math.PI, .85 * Math.PI);
            else
                c.rect(hx + 102, hy + 162, 36, 8);
            c.fill();
        }
        c.restore();
        if (o.hold)
            o.hold(c, ...(o.armR || [460, 760]));
        c.restore();
    }
    // MANEQUIM (documentário 3D): cápsulas cinza-claras foscas, sem rosto, sem roupa; luz de um lado e contraluz do outro
    function capsula(c, a, b, r) { const g = c.createLinearGradient(a[0] - r, 0, a[0] + r * 1.4, 0); g.addColorStop(0, '#e4e7ea'); g.addColorStop(.55, '#b9bdc2'); g.addColorStop(1, '#6d7278'); c.strokeStyle = g; c.lineWidth = r * 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    function oval(c, x, y, rx, ry) { const g = c.createRadialGradient(x - rx * .35, y - ry * .3, rx * .1, x, y, rx * 1.1); g.addColorStop(0, '#eef0f2'); g.addColorStop(.6, '#c2c6cb'); g.addColorStop(1, '#73787e'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
    function desenhaManequim(c, o) {
        c.save();
        const w = o.walk, K = o.sitK != null ? clamp(o.sitK) : o.sit ? 1 : 0, A = o.walkAmp ?? 1, desce = K * 140;
        const quadril = [300, 600 + desce], peito = [300, 440 + desce * .9];
        for (const [i, d] of [[0, -1], [1, 1]]) {
            const fase = w == null ? 0 : Math.sin(w + (i ? Math.PI : 0)) * 46 * A;
            const joelho = [300 + d * 34 + fase * .6 + K * d * 60, 790 + desce * .4 - K * 60], pe = [300 + d * 38 + fase, 960];
            capsula(c, [quadril[0] + d * 34, quadril[1]], joelho, 34);
            capsula(c, joelho, pe, 28);
            oval(c, pe[0] + 14, 966, 40, 15);
        }
        oval(c, 300, quadril[1], 92, 62);
        oval(c, 300, (quadril[1] + peito[1]) / 2, 84, 80);
        oval(c, 300, peito[1], 104, 92); // quadril, barriga e peito se sobrepõem (sem degrau)
        const braco = (ox, mao, d) => { const m = mao ? [mao[0], mao[1] + desce * .5] : [ox + d * 20, 690 + desce]; const cot = [(ox + m[0]) / 2 + d * 26, (peito[1] - 40 + m[1]) / 2 + 20]; capsula(c, [ox, peito[1] - 40], cot, 27); capsula(c, cot, m, 23); oval(c, m[0], m[1], 30, 34); };
        braco(206, o.armL, -1);
        braco(394, o.armR, 1);
        capsula(c, [300, peito[1] - 90], [300, peito[1] - 140], 30);
        oval(c, 300, peito[1] - 225, 84, 104); // pescoço e cabeça oval sem rosto
        if (o.hold)
            o.hold(c, ...(o.armR || [420, 700]));
        c.restore();
    }
    // CARICATURA (cinema 2D): o mesmo personagem com nariz grande, bochecha quente, barba por fazer e rugas — o traço continua o dele
    function caricatura(c, o) {
        if (o.back || o.capacete || o.capMoto)
            return;
        const t = (o.turn || 0) * 46;
        c.save();
        c.translate(300, 470);
        c.rotate(o.tilt || 0);
        c.translate(-300, -470);
        c.fillStyle = 'rgba(232,110,96,.45)';
        for (const d of [-118, 118]) {
            c.beginPath();
            c.ellipse(300 + t + d, 366, 44, 30, 0, 0, 7);
            c.fill();
        }
        for (let i = 0; i < 9; i++) {
            c.fillStyle = 'rgba(255,255,255,.55)';
            c.beginPath();
            c.arc(300 + t - 150 + R(i, 1) * 300, 352 + R(i, 2) * 30, 2.6, 0, 7);
            c.fill();
        }
        c.fillStyle = '#e08066';
        c.strokeStyle = INK;
        c.lineWidth = 7;
        c.beginPath();
        c.ellipse(300 + t, 352, 34, 26, 0, 0, 7);
        c.fill();
        c.stroke();
        c.fillStyle = INK;
        for (const d of [-12, 12]) {
            c.beginPath();
            c.ellipse(300 + t + d, 362, 5, 4, 0, 0, 7);
            c.fill();
        }
        c.strokeStyle = 'rgba(40,25,30,.55)';
        c.lineWidth = 4;
        for (let i = 0; i < 22; i++) {
            const a = Math.PI * (.12 + .76 * i / 21), rx = 300 + t * .5 + Math.cos(a) * 176, ry = 300 + Math.sin(a) * 168;
            c.beginPath();
            c.moveTo(rx, ry);
            c.lineTo(rx + 4, ry + 9);
            c.stroke();
        }
        c.lineWidth = 5;
        c.strokeStyle = 'rgba(60,30,30,.35)';
        for (const y of [176, 196]) {
            c.beginPath();
            c.moveTo(250 + t, y);
            c.quadraticCurveTo(300 + t, y - 8, 350 + t, y);
            c.stroke();
        }
        c.restore();
    }
    // ================= PERSONAGEM DO CINEMA 2D (guia 07): ilustração com traço fino e cor chapada, gente caricata =================
    // Traço preto de espessura igual e fino; cabeça grande (1/3,5 do corpo); mandíbula mais larga que o crânio; olhos pequenos amendoados com
    // pálpebra de cima reta e pesada; nariz grande mais alaranjado com narinas; bochecha quente com pontinhos; barba em tiques, pés de galinha e
    // rugas; sombra chapada de UM lado (sem degradê) e faixa de luz fina por dentro do contorno do outro. Continua 2D (regra do estúdio).
    const TR = '#1c1416', LWC = 5;
    const hexRgb = (h) => { const v = parseInt(h.replace('#', '').padEnd(6, '0').slice(0, 6), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    const mistura = (a, b, k) => { if (!/^#/.test(a))
        return a; const x = hexRgb(a), y = hexRgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
    // uma peça do desenho: cor chapada, sombra chapada fria do lado esquerdo, luz de recorte fina do lado direito e contorno fino
    function parte(c, path, cor, x0, x1, sombraK = .2) {
        c.beginPath();
        path();
        c.fillStyle = cor;
        c.fill();
        c.save();
        c.beginPath();
        path();
        c.clip();
        c.fillStyle = mistura(cor, '#2c2f6e', .34);
        const xs = x0 + (x1 - x0) * sombraK;
        c.beginPath();
        c.moveTo(x0 - 60, -200);
        c.lineTo(xs - 10, -200);
        c.bezierCurveTo(xs + (x1 - x0) * .08, 300, xs + (x1 - x0) * .08, 700, xs - 10, 1400);
        c.lineTo(x0 - 60, 1400);
        c.closePath();
        c.fill();
        c.beginPath();
        c.rect(x1 - (x1 - x0) * .2, -200, 500, 1400);
        c.clip();
        c.beginPath();
        path();
        c.lineWidth = 10;
        c.strokeStyle = 'rgba(255,228,186,.7)';
        c.stroke();
        c.restore();
        c.beginPath();
        path();
        c.lineWidth = LWC;
        c.strokeStyle = TR;
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.stroke();
    }
    const tra = (c, pts, lw = LWC * .8, cor = TR) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3)
        c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else
        pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.stroke(); };
    const semente = (o) => { const s = String(o.color || '') + (o.hair || '') + (o.style || '') + (o.skin || '') + (o.detail || ''); let h = 7; for (let i = 0; i < s.length; i++)
        h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
    // ================= PERSONAGEM DO 3D REALISTA: pintura 2D com volume (cara de filme de animação em 3D, mas é desenho) =================
    // Sem contorno; cada parte tem luz de cima à esquerda, sombra suave embaixo à direita e um brilho de borda; proporção mais adulta
    // (cabeça = 1/5 do corpo), olhos com íris e reflexo, nariz e boca pintados com sombra. Continua 2D (regra do estúdio).
    const clareia = (h, k) => mistura(h, '#ffffff', k), escurece = (h, k) => mistura(h, '#10121c', k);
    function volume(c, path, cor, x0, y0, x1, y1, brilho = .22) {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, clareia(cor, brilho));
        g.addColorStop(.45, cor);
        g.addColorStop(1, escurece(cor, .42));
        c.beginPath();
        path();
        c.fillStyle = g;
        c.fill();
        c.save();
        c.beginPath();
        path();
        c.clip();
        const r = c.createRadialGradient(x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .25, 2, x0 + (x1 - x0) * .3, y0 + (y1 - y0) * .25, Math.hypot(x1 - x0, y1 - y0) * .45);
        r.addColorStop(0, 'rgba(255,255,255,.16)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = r;
        c.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
        c.globalCompositeOperation = 'source-atop';
        c.beginPath();
        path();
        c.lineWidth = 7;
        c.strokeStyle = 'rgba(255,236,214,.22)';
        c.translate(-3, -3);
        c.stroke();
        c.restore();
    }
    function membro(c, pts, r0, r1, cor) {
        const xs = pts.map(p => p[0]), x0 = Math.min(...xs) - r0, x1 = Math.max(...xs) + r0, lw = r0 + r1;
        const linha = (dx) => { c.beginPath(); c.moveTo(pts[0][0] + dx, pts[0][1]); pts.slice(1).forEach(p => c.lineTo(p[0] + dx, p[1])); };
        c.save();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        const g = c.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, clareia(cor, .2));
        g.addColorStop(.5, cor);
        g.addColorStop(1, escurece(cor, .4));
        linha(0);
        c.lineWidth = lw;
        c.strokeStyle = g;
        c.stroke();
        linha(-lw * .2);
        c.lineWidth = lw * .22;
        c.strokeStyle = 'rgba(255,240,220,.13)';
        c.stroke();
        c.restore();
    }
    function desenhaRender(c, o) {
        c.save();
        const w = o.walk, K = o.sitK != null ? clamp(o.sitK) : o.sit ? 1 : 0, A = o.walkAmp ?? 1;
        const fem = !!(o.dress || /longo|coque/.test(o.style || '')), pele = o.skin || '#e9bd98', roupa = o.color || '#3d6fb6', calca = o.calca || mistura(roupa, '#20263a', .6), cab = o.hair || '#4a2c1c';
        const desce = K * 150, bob = w == null ? 0 : (3 - 3 * Math.cos(2 * w)) * A, br = o.t == null ? 0 : Math.sin(o.t * Math.PI * 2 / 80) * 2;
        // sombra de contato no chão
        const gs = c.createRadialGradient(300, 968, 4, 300, 968, 150);
        gs.addColorStop(0, 'rgba(0,0,0,.28)');
        gs.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gs;
        c.beginPath();
        c.ellipse(300, 968, 150, 22, 0, 0, 7);
        c.fill();
        const quad = 610 + desce;
        for (const [i, x] of [[0, 270], [1, 330]]) {
            const fase = w == null ? 0 : Math.sin(w + (i ? Math.PI : 0)), pe = [x + (i ? 4 : -4) + fase * 44 * A, 952 - Math.max(0, -fase) * 24 * A * (w == null ? 0 : 1)];
            const joelho = K > .05 ? [x + (i ? 1 : -1) * 10 + 70 * K, quad + 10] : [(x + pe[0]) / 2 + (w == null ? 0 : 6), 790];
            const pe2 = K > .05 ? [joelho[0] + 6, Math.max(joelho[1] + 130, pe[1] - 10)] : pe;
            if (o.dress && K < .3)
                membro(c, [[x, 760], pe2], 20, 16, pele);
            else
                membro(c, [[x, quad], joelho, pe2], 40, 28, calca);
            volume(c, () => c.ellipse(pe2[0] + 10, pe2[1] + 8, 40, 20, 0, 0, 7), '#3b2f2a', pe2[0] - 30, pe2[1] - 12, pe2[0] + 50, pe2[1] + 28, .3);
        }
        c.translate(0, desce * .9 - bob - br * .4);
        const mao = (h, lado) => {
            const pal = [lado < 0 ? 226 : 374, 532], alvo = h || [lado < 0 ? 196 : 404, 700], v = [alvo[0] - pal[0], alvo[1] - pal[1]], L = Math.hypot(v[0], v[1]) || 1, k = Math.min(1.3, 270 / L);
            return [clamp(300 + lado * 92 + v[0] * k, 40, 560), clamp(410 + v[1] * k, 140, 930)];
        };
        const braco = (lado, m) => {
            const ox = 300 + lado * 92, cot = [(ox + m[0]) / 2 + lado * 16, (410 + m[1]) / 2 + 12];
            membro(c, [[ox, 412], cot, m], 30, 22, roupa);
            volume(c, () => c.ellipse(m[0], m[1] + 10, 21, 25, 0, 0, 7), pele, m[0] - 21, m[1] - 15, m[0] + 21, m[1] + 35, .3);
        };
        const mL = mao(o.armL, -1), mR = mao(o.armR, 1);
        if (/longo/.test(o.style || '') && !o.back)
            volume(c, () => { c.moveTo(214, 200); c.quadraticCurveTo(212, 100, 300, 96); c.quadraticCurveTo(388, 100, 386, 200); c.lineTo(392, 470); c.quadraticCurveTo(300, 492, 208, 470); c.closePath(); }, cab, 208, 96, 392, 492);
        braco(-1, mL);
        const tronco = () => {
            if (o.dress) {
                c.moveTo(222, 396);
                c.quadraticCurveTo(300, 380, 378, 396);
                c.quadraticCurveTo(388, 480, 372, 560);
                c.lineTo(410, 800);
                c.quadraticCurveTo(300, 820, 190, 800);
                c.lineTo(228, 560);
                c.quadraticCurveTo(212, 480, 222, 396);
                c.closePath();
            }
            else {
                c.moveTo(214, 404);
                c.quadraticCurveTo(300, 380, 386, 404);
                c.quadraticCurveTo(396, 520, 378, 636);
                c.quadraticCurveTo(300, 650, 222, 636);
                c.quadraticCurveTo(204, 520, 214, 404);
                c.closePath();
            }
        };
        volume(c, tronco, roupa, 204, 380, 396, 660);
        if (!o.back) {
            c.save();
            c.beginPath();
            tronco();
            c.clip();
            c.fillStyle = 'rgba(0,0,0,.16)';
            c.beginPath();
            c.ellipse(300, 404, 46, 22, 0, 0, 7);
            c.fill();
            c.restore();
        } // sombra do pescoço no peito
        braco(1, mR);
        if (o.hold)
            o.hold(c, mR[0], mR[1]);
        // cabeça
        c.translate(300, 380);
        c.rotate(o.tilt || 0);
        c.translate(-300, -380);
        const t = (o.turn || 0) * 26;
        volume(c, () => c.roundRect(276, 318, 48, 80, 18), escurece(pele, .12), 276, 318, 324, 398);
        const cx = 300 + t * .2, cy = 236, rx = 92, ry = 112;
        const cabeca = () => { c.moveTo(cx - rx, cy - 10); c.bezierCurveTo(cx - rx, cy - ry * 1.05, cx + rx, cy - ry * 1.05, cx + rx, cy - 10); c.bezierCurveTo(cx + rx, cy + ry * .7, cx + 40, cy + ry, cx, cy + ry); c.bezierCurveTo(cx - 40, cy + ry, cx - rx, cy + ry * .7, cx - rx, cy - 10); c.closePath(); };
        if (!o.back)
            for (const d of [-1, 1])
                volume(c, () => c.ellipse(cx + d * (rx + 2) - t * .25, cy + 14, 16, 26, 0, 0, 7), pele, cx + d * rx - 18, cy - 12, cx + d * rx + 18, cy + 40, .2);
        volume(c, cabeca, o.back ? cab : pele, cx - rx, cy - ry, cx + rx, cy + ry, .2);
        if (o.back) {
            c.restore();
            return;
        }
        const sty = o.style || 'curto';
        if (sty !== 'careca')
            volume(c, () => { c.moveTo(cx - rx - 6, cy + 6); c.bezierCurveTo(cx - rx - 12, cy - ry * 1.2, cx + rx + 12, cy - ry * 1.2, cx + rx + 6, cy + 6); c.quadraticCurveTo(cx + rx - 10, cy - 60, cx + 30 + t, cy - 66); c.quadraticCurveTo(cx - 10 + t, cy - 40, cx - 60 + t, cy - 70); c.quadraticCurveTo(cx - rx + 4, cy - 60, cx - rx - 6, cy + 6); c.closePath(); }, cab, cx - rx, cy - ry, cx + rx, cy, .3);
        // rosto
        const face = o.face || 'neutro', lid = o.lid ?? 1, susto = /susto|surpres|maravilh|chocad|medo/.test(face), riso = /riso|euforia|contente|sorriso|gargalhada|empolgad|feliz/.test(face), bravo = /bravo|furios|raiva/.test(face), triste = /triste|chor|preocup|sono/.test(face);
        const ey = cy + 6, fala = o.talk != null && Math.floor(o.talk / 3) % 2;
        for (const d of [-1, 1]) {
            const ex = cx + t + d * 36;
            c.fillStyle = '#f7f3ee';
            c.beginPath();
            c.ellipse(ex, ey, 17, 13 * (susto ? 1.3 : 1) * lid, 0, 0, 7);
            c.fill();
            c.fillStyle = '#5a3d2a';
            c.beginPath();
            c.arc(ex + t * .12, ey + 1, 9.5 * Math.min(1, lid + .3), 0, 7);
            c.fill();
            c.fillStyle = '#120c0a';
            c.beginPath();
            c.arc(ex + t * .12, ey + 1, 4.6, 0, 7);
            c.fill();
            c.fillStyle = 'rgba(255,255,255,.9)';
            c.beginPath();
            c.arc(ex + t * .12 - 3.5, ey - 3, 2.6, 0, 7);
            c.fill();
            c.fillStyle = escurece(pele, .25);
            c.beginPath();
            c.ellipse(ex, ey - 12 * lid, 19, 6, 0, Math.PI, 0);
            c.fill(); // pálpebra
            c.strokeStyle = escurece(cab, .1);
            c.lineWidth = 7;
            c.lineCap = 'round';
            c.beginPath();
            const ty = ey - 30 - (susto ? 8 : 0);
            c.moveTo(ex - 18, ty + (bravo ? -d * 6 : triste ? d * 6 : 0));
            c.quadraticCurveTo(ex, ty - 6, ex + 18, ty + (bravo ? d * 6 : triste ? -d * 6 : 0));
            c.stroke();
        }
        c.fillStyle = 'rgba(80,30,20,.16)';
        c.beginPath();
        c.ellipse(cx + t + 6, ey + 42, 13, 9, 0, 0, 7);
        c.fill(); // sombra do nariz
        c.fillStyle = clareia(pele, .3);
        c.beginPath();
        c.ellipse(cx + t - 3, ey + 30, 5, 9, 0, 0, 7);
        c.fill();
        for (const d of [-1, 1]) {
            c.fillStyle = 'rgba(230,110,100,.18)';
            c.beginPath();
            c.ellipse(cx + t + d * 52, ey + 40, 18, 11, 0, 0, 7);
            c.fill();
        }
        const my = ey + 70;
        c.fillStyle = '#6a2a26';
        if (susto || fala) {
            c.beginPath();
            c.ellipse(cx + t, my, 15, susto ? 16 : 10, 0, 0, 7);
            c.fill();
        }
        else if (riso) {
            c.beginPath();
            c.moveTo(cx + t - 26, my - 6);
            c.quadraticCurveTo(cx + t, my + 22, cx + t + 26, my - 6);
            c.quadraticCurveTo(cx + t, my + 4, cx + t - 26, my - 6);
            c.fill();
        }
        else {
            c.strokeStyle = '#7a3a32';
            c.lineWidth = 5;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(cx + t - 16, my);
            c.quadraticCurveTo(cx + t, my + (triste ? -6 : 3), cx + t + 16, my);
            c.stroke();
        }
        c.restore();
    }
    // ================= PERSONAGEM DO DOCUMENTÁRIO PS2: polígonos chapados (cara de jogo 3D de PlayStation 2, mas desenhado em 2D) =================
    // Cada parte é um prisma de poucos lados: face da luz, face do meio e face da sombra, sem contorno e sem degradê. Rosto de textura
    // simples (olhos e boca em blocos). Continua 2D (regra do estúdio).
    function poli(c, pts, cor) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1))
        c.lineTo(p[0], p[1]); c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = 1.2; c.strokeStyle = cor; c.stroke(); }
    function prisma(c, a, b, ra, rb, cor) {
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, ca = Math.cos(ang), sa = Math.sin(ang), P = (p, r, k) => [p[0] + ca * r * k, p[1] + sa * r * k];
        poli(c, [P(a, ra, -1), P(b, rb, -1), P(b, rb, -.25), P(a, ra, -.25)], clareia(cor, .18));
        poli(c, [P(a, ra, -.25), P(b, rb, -.25), P(b, rb, .45), P(a, ra, .45)], cor);
        poli(c, [P(a, ra, .45), P(b, rb, .45), P(b, rb, 1), P(a, ra, 1)], escurece(cor, .45));
        poli(c, [P(b, rb, -1), P(b, rb, 1), [b[0] + (b[0] - a[0]) * .08, b[1] + (b[1] - a[1]) * .08]], escurece(cor, .2)); // ponta fechada
    }
    function desenhaPS2(c, o) {
        c.save();
        const w = o.walk, K = o.sitK != null ? clamp(o.sitK) : o.sit ? 1 : 0, A = o.walkAmp ?? 1;
        const pele = o.skin || '#c99c7c', roupa = mistura(o.color || '#4a5a7a', '#3a3f4a', .35), calca = o.calca ? mistura(o.calca, '#2a2d36', .3) : '#2e3340', cab = o.hair || '#2a1e18';
        const desce = K * 150, bob = w == null ? 0 : (3 - 3 * Math.cos(2 * w)) * A;
        poli(c, [[190, 972], [410, 972], [370, 952], [230, 952]], 'rgba(0,0,0,.35)'); // sombra chapada (blob de jogo)
        const quad = 610 + desce;
        for (const [i, x] of [[0, 268], [1, 332]]) {
            const fase = w == null ? 0 : Math.sin(w + (i ? Math.PI : 0)), pe = [x + fase * 44 * A, 948 - Math.max(0, -fase) * 22 * A * (w == null ? 0 : 1)];
            const joelho = K > .05 ? [x + 70 * K, quad + 10] : [(x + pe[0]) / 2, 790], pe2 = K > .05 ? [joelho[0] + 4, Math.max(joelho[1] + 130, pe[1] - 10)] : pe;
            prisma(c, [x, quad], joelho, 40, 30, calca);
            prisma(c, joelho, pe2, 30, 24, calca);
            poli(c, [[pe2[0] - 26, pe2[1] - 6], [pe2[0] + 44, pe2[1] - 2], [pe2[0] + 50, pe2[1] + 20], [pe2[0] - 28, pe2[1] + 20]], '#1d1a1a');
            poli(c, [[pe2[0] - 26, pe2[1] - 6], [pe2[0] + 44, pe2[1] - 2], [pe2[0] + 30, pe2[1] - 14], [pe2[0] - 18, pe2[1] - 16]], '#3a3434');
        }
        c.translate(0, desce * .9 - bob);
        const mao = (h, lado) => {
            const pal = [lado < 0 ? 226 : 374, 532], alvo = h || [lado < 0 ? 200 : 400, 700], v = [alvo[0] - pal[0], alvo[1] - pal[1]], L = Math.hypot(v[0], v[1]) || 1, k = Math.min(1.3, 270 / L);
            return [clamp(300 + lado * 96 + v[0] * k, 40, 560), clamp(414 + v[1] * k, 140, 930)];
        };
        const braco = (lado, m) => {
            const ox = 300 + lado * 96, cot = [(ox + m[0]) / 2 + lado * 14, (414 + m[1]) / 2 + 10];
            prisma(c, [ox, 414], cot, 32, 26, roupa);
            prisma(c, cot, m, 26, 20, roupa);
            poli(c, [[m[0] - 18, m[1] - 4], [m[0] + 18, m[1] - 4], [m[0] + 14, m[1] + 30], [m[0] - 14, m[1] + 30]], pele);
            poli(c, [[m[0] + 4, m[1] - 4], [m[0] + 18, m[1] - 4], [m[0] + 14, m[1] + 30], [m[0] + 2, m[1] + 30]], escurece(pele, .35));
        };
        const mL = mao(o.armL, -1), mR = mao(o.armR, 1);
        braco(-1, mL);
        // tronco: 3 faces (peito com luz, meio, lado em sombra) e um cinto
        poli(c, [[204, 400], [262, 386], [256, 640], [218, 632]], clareia(roupa, .16));
        poli(c, [[262, 386], [338, 386], [344, 644], [256, 644]], roupa);
        poli(c, [[338, 386], [396, 400], [382, 632], [344, 644]], escurece(roupa, .45));
        poli(c, [[218, 616], [382, 616], [380, 648], [220, 648]], '#1f1c1c');
        braco(1, mR);
        if (o.hold)
            o.hold(c, mR[0], mR[1]);
        c.translate(300, 380);
        c.rotate(o.tilt || 0);
        c.translate(-300, -380);
        const t = (o.turn || 0) * 22, cx = 300 + t * .3;
        prisma(c, [300, 400], [300, 320], 26, 24, escurece(pele, .1));
        // cabeça: octógono em 3 faces + queixo
        const H8 = [[cx - 78, 150], [cx - 40, 118], [cx + 40, 118], [cx + 78, 150], [cx + 82, 250], [cx + 50, 318], [cx - 50, 318], [cx - 82, 250]];
        if (/longo/.test(o.style || '')) {
            poli(c, [[cx - 90, 150], [cx - 62, 150], [cx - 66, 300], [cx - 80, 420], [cx - 104, 400]], cab);
            poli(c, [[cx + 62, 150], [cx + 90, 150], [cx + 104, 400], [cx + 80, 420], [cx + 66, 300]], escurece(cab, .35));
        }
        if (o.back) {
            poli(c, H8, cab);
            poli(c, [H8[2], H8[3], H8[4], H8[5], [cx + 10, 318], [cx + 10, 118]], escurece(cab, .35));
            c.restore();
            return;
        }
        poli(c, [H8[0], H8[1], [cx - 20 + t, 118], [cx - 22 + t, 318], H8[6], H8[7]], clareia(pele, .12));
        poli(c, [[cx - 20 + t, 118], [cx + 36 + t * .6, 118], [cx + 34 + t * .6, 318], [cx - 22 + t, 318]], pele);
        poli(c, [[cx + 36 + t * .6, 118], H8[2], H8[3], H8[4], H8[5], [cx + 34 + t * .6, 318]], escurece(pele, .4));
        poli(c, [[cx - 50, 318], [cx + 50, 318], [cx + 26, 336], [cx - 26, 336]], escurece(pele, .5));
        // cabelo: tampa de polígonos
        if ((o.style || '') !== 'careca') {
            poli(c, [[cx - 86, 200], [cx - 84, 140], [cx - 44, 104], [cx + 44, 104], [cx + 84, 140], [cx + 86, 200], [cx + 64, 160], [cx - 64, 160]], cab);
            poli(c, [[cx + 10, 104], [cx + 44, 104], [cx + 84, 140], [cx + 86, 200], [cx + 64, 160], [cx + 10, 150]], escurece(cab, .35));
        }
        // rosto de textura simples
        const face = o.face || 'neutro', susto = /susto|surpres|chocad|medo/.test(face), fala = o.talk != null && Math.floor(o.talk / 3) % 2, lid = o.lid ?? 1;
        c.fillStyle = 'rgba(40,20,16,.35)';
        c.fillRect(cx + t - 58, 180, 116, 12); // sombra da sobrancelha
        c.fillStyle = '#1a1210';
        for (const d of [-1, 1])
            c.fillRect(cx + t + d * 30 - 10, 204 - (susto ? 3 : 0), 20, Math.max(3, (susto ? 14 : 9) * lid));
        poli(c, [[cx + t - 4, 214], [cx + t + 10, 262], [cx + t - 8, 266]], escurece(pele, .28));
        c.fillStyle = '#4a2420';
        c.fillRect(cx + t - 20, 286, 40, susto || fala ? 12 : 5);
        c.restore();
    }
    function desenhaCinema(c, o) {
        c.save();
        const w = o.walk, K = o.sitK != null ? clamp(o.sitK) : o.sit ? 1 : 0, A = o.walkAmp ?? 1, sd = semente(o), rs = (k) => R(sd % 997, k);
        const kid = !!o._crianca, fem = !!(o.dress || /longo|coque/.test(o.style || '')), pele = o.skin || '#f1c9a5', roupa = o.color || '#3d6fb6', calca = o.calca || mistura(roupa, '#1c1830', .55), cab = o.hair || '#4a2c1c', D = o.back ? [] : o.detail || [];
        const desce = K * 150, bob = w == null ? 0 : (4 - 4 * Math.cos(2 * w)) * A, br = o.t == null ? 0 : Math.sin(o.t * Math.PI * 2 / 73) * 2;
        // pernas: em pé, andando ou sentado (coxa encurtada para a frente)
        const quad = 650 + desce;
        for (const [i, x] of [[0, 268], [1, 332]]) {
            const fase = w == null ? 0 : Math.sin(w + (i ? Math.PI : 0)), pe = [x + (i ? 6 : -6) + fase * 46 * A, 968 - Math.max(0, -fase) * 26 * A * (w == null ? 0 : 1)], joelho = K > .05 ? [x + (i ? 14 : -14) * K, quad + 48 * (1 - K) + 26] : [(x + pe[0]) / 2 + (w == null ? 0 : 8), 812];
            if (!o.dress || K > .3)
                parte(c, () => { c.moveTo(x - 34, quad - 10); c.lineTo(x + 30, quad - 10); c.lineTo(joelho[0] + 26, joelho[1]); c.lineTo(pe[0] + 22, pe[1] - 30); c.lineTo(pe[0] - 22, pe[1] - 30); c.lineTo(joelho[0] - 28, joelho[1]); c.closePath(); }, calca, x - 40, x + 40);
            else
                parte(c, () => { c.roundRect(pe[0] - 16, 760, 32, pe[1] - 790, 10); }, pele, pe[0] - 16, pe[0] + 16);
            parte(c, () => c.ellipse(pe[0] + 6, pe[1] - 16, 38, 20, 0, 0, 7), '#3a2a22', pe[0] - 32, pe[0] + 44);
        }
        c.translate(0, desce * .92 - bob - br * .4);
        // braços (a mão vem da pose do motor, recalculada para o ombro deste corpo)
        const mao = (ox, h, lado) => {
            const pal = [lado < 0 ? 226 : 374, 532], alvo = h || [lado < 0 ? 172 : 428, 722], v = [alvo[0] - pal[0], alvo[1] - pal[1]], L = Math.hypot(v[0], v[1]) || 1, k = Math.min(1.38, 300 / L);
            return [clamp(ox + v[0] * k, 34, 566), clamp(412 + v[1] * k, 120, 940)];
        }; // a mão fica dentro do desenho
        const shL = fem ? 226 : 212, shR = fem ? 374 : 388, mL = mao(shL, o.armL, -1), mR = mao(shR, o.armR, 1);
        const braco = (ox, m, lado) => {
            const cot = [(ox + m[0]) / 2 + lado * 22, (412 + m[1]) / 2 + 16];
            const tubo = (lw, cor) => { c.beginPath(); c.moveTo(ox, 418); c.quadraticCurveTo(cot[0], cot[1], m[0], m[1] - 6); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
            tubo(46 + 2 * LWC, TR);
            tubo(46, roupa);
            c.save();
            c.translate(-9, 0);
            c.globalAlpha = .9;
            c.beginPath();
            c.moveTo(ox, 424);
            c.quadraticCurveTo(cot[0], cot[1], m[0], m[1] - 6);
            c.lineWidth = 14;
            c.strokeStyle = mistura(roupa, '#2c2f6e', .34);
            c.stroke();
            c.restore();
            parte(c, () => c.ellipse(m[0], m[1] + 6, 22, 25, 0, 0, 7), pele, m[0] - 22, m[0] + 22);
        };
        // cabelo comprido cai ATRÁS do pescoço e dos ombros (o pescoço fica à mostra, desenhado por cima)
        if (/longo/.test(o.style || '') && !o.back)
            parte(c, () => { c.moveTo(184, 210); c.quadraticCurveTo(180, 78, 300, 74); c.quadraticCurveTo(420, 78, 416, 210); c.lineTo(424, 470); c.quadraticCurveTo(300, 500, 176, 470); c.closePath(); }, cab, 176, 424);
        braco(shL, mL, -1);
        // tronco: ombros largos, cintura um pouco mais estreita; vestido abre em saia
        const tronco = () => {
            if (o.dress) {
                c.moveTo(226, 392);
                c.quadraticCurveTo(300, 374, 374, 392);
                c.quadraticCurveTo(388, 470, 372, 540);
                c.lineTo(392, 560);
                c.lineTo(420, 800);
                c.quadraticCurveTo(300, 822, 180, 800);
                c.lineTo(208, 560);
                c.quadraticCurveTo(212, 470, 226, 392);
                c.closePath();
            }
            else {
                c.moveTo(212, 400);
                c.quadraticCurveTo(300, 376, 388, 400);
                c.lineTo(380, 668);
                c.quadraticCurveTo(300, 680, 220, 668);
                c.closePath();
            }
        };
        parte(c, tronco, roupa, 206, 394);
        tra(c, [[300, 430], [300, 660]], 3, 'rgba(28,20,22,.55)');
        tra(c, [[236, 520], [262, 560], [250, 620]], 3, 'rgba(28,20,22,.45)'); // costura e dobra
        if (D.includes('botoes'))
            for (const y of [462, 512, 562, 612]) {
                c.beginPath();
                c.arc(312, y, 7, 0, 7);
                c.fillStyle = '#efe6cf';
                c.fill();
                c.lineWidth = 3;
                c.strokeStyle = TR;
                c.stroke();
            }
        if (D.includes('gravata'))
            parte(c, () => { c.moveTo(290, 398); c.lineTo(310, 398); c.lineTo(320, 520); c.lineTo(300, 548); c.lineTo(280, 520); c.closePath(); }, '#b8343a', 280, 320);
        if (D.includes('avental'))
            parte(c, () => c.roundRect(240, 470, 120, 300, 12), '#f2ead8', 240, 360);
        for (let i = 0; i < 7; i++) {
            c.beginPath();
            c.arc(220 + rs(i) * 160, 430 + rs(i + 9) * 230, 2.2, 0, 7);
            c.fillStyle = 'rgba(255,255,255,.75)';
            c.fill();
        } // pontinhos brancos soltos na roupa
        braco(shR, mR, 1);
        if (o.hold)
            o.hold(c, mR[0], mR[1]);
        // pescoço e cabeça (mandíbula mais larga que o crânio)
        c.translate(300, 230);
        c.rotate(o.tilt || 0);
        c.translate(-300, -230);
        const t = (o.turn || 0) * 30, mand = kid ? .9 : fem ? .82 : 1 + rs(1) * .12;
        parte(c, () => fem ? c.roundRect(280, 330, 40, 72, 12) : c.roundRect(272, 330, 56, 70, 14), mistura(pele, '#8a4a3a', .15), fem ? 280 : 272, fem ? 320 : 328);
        const cabeca = () => { c.moveTo(196, 186); c.quadraticCurveTo(198, 96, 300, 92); c.quadraticCurveTo(402, 96, 404, 186); c.quadraticCurveTo(300 + 128 * mand, 250, 300 + 118 * mand, 318); c.quadraticCurveTo(300 + 96 * mand, 372, 300, 374); c.quadraticCurveTo(300 - 96 * mand, 372, 300 - 118 * mand, 318); c.quadraticCurveTo(300 - 128 * mand, 250, 196, 186); c.closePath(); };
        if (!o.back && !/longo/.test(o.style || ''))
            for (const d of [-1, 1])
                parte(c, () => c.ellipse(300 + d * 124 * mand - t * .3, 236, 20, 32, d * .2, 0, 7), pele, 300 + d * 124 * mand - 22, 300 + d * 124 * mand + 22);
        parte(c, cabeca, o.back ? cab : pele, 300 - 130 * mand, 300 + 130 * mand, .16);
        if (o.back) {
            tra(c, [[240, 150], [230, 260], [246, 340]], 3, 'rgba(28,20,22,.4)');
            tra(c, [[330, 140], [340, 250], [326, 340]], 3, 'rgba(28,20,22,.4)');
            c.restore();
            return;
        }
        // cabelo por cima do crânio
        const sty = o.style || 'curto';
        if (sty !== 'careca')
            parte(c, () => { c.moveTo(192, 214); c.quadraticCurveTo(186, 84, 300, 80); c.quadraticCurveTo(414, 84, 408, 214); c.quadraticCurveTo(398, 150, 360 + t, 140); c.quadraticCurveTo(300 + t, 160, 236 + t, 138); c.quadraticCurveTo(204, 150, 192, 214); c.closePath(); }, cab, 186, 414);
        else {
            tra(c, [[200, 200], [196, 236]], 9, cab);
            tra(c, [[400, 200], [404, 236]], 9, cab);
        }
        if (sty === 'longo')
            for (const d of [-1, 1])
                parte(c, () => { const x0 = 300 + d * 112; c.moveTo(x0 - d * 4, 150); c.quadraticCurveTo(x0 + d * 22, 260, x0 + d * 10, 372); c.quadraticCurveTo(x0 - d * 14, 360, x0 - d * 22, 300); c.quadraticCurveTo(x0 - d * 20, 220, x0 - d * 4, 150); c.closePath(); }, cab, 300 + d * 112 - 24, 300 + d * 112 + 24);
        if (sty === 'coque')
            parte(c, () => c.arc(300, 72, 40, 0, 7), cab, 260, 340);
        if (sty === 'topete')
            parte(c, () => { c.moveTo(230, 130); c.quadraticCurveTo(270, 40, 380, 70); c.quadraticCurveTo(360, 120, 300, 128); c.closePath(); }, cab, 230, 380);
        if (sty === 'cacheado')
            for (let a = 0; a < 7; a++)
                parte(c, () => c.arc(210 + a * 30, 100 + Math.abs(a - 3) * 14, 26, 0, 7), cab, 184 + a * 30, 236 + a * 30);
        // rosto: rugas, olhos, sobrancelhas, nariz, bochecha, boca e barba
        const fc = o.face || 'neutro', has = (re) => re.test(fc);
        const sup = has(/surpres|susto|chocad|maravilh/), bravo = has(/brav|furios|determin|maligno/), triste = has(/trist|chor|preocup|desapont|cansad/), um = has(/pensat|curios|desconf|confus|sarcas|malic/);
        if (!kid && !fem) {
            tra(c, [[252 + t, 160], [300 + t, 154], [348 + t, 160]], 2.5, 'rgba(28,20,22,.45)');
            tra(c, [[264 + t, 176], [300 + t, 171], [336 + t, 176]], 2.5, 'rgba(28,20,22,.35)');
        } // rugas da testa
        const ex = [258 + t, 342 + t], ey = 222, lid = o.lid ?? 1, aberto = Math.max(.15, lid) * (sup ? 1.6 : has(/sono|dorm|cansad|entedi/) ? .55 : 1.25) * (kid ? 1.2 : 1);
        ex.forEach((x, i) => {
            c.save();
            c.beginPath();
            c.moveTo(x - 20, ey);
            c.quadraticCurveTo(x, ey - 13 * aberto, x + 20, ey);
            c.quadraticCurveTo(x, ey + 10 * aberto, x - 20, ey);
            c.closePath();
            c.fillStyle = '#fbf6ee';
            c.fill();
            c.clip();
            const [lx, ly] = o.look || (um ? [5, -3] : [0, 0]);
            c.beginPath();
            c.arc(x + lx * .5 + (i ? -2 : 2), ey + 2 + ly * .3, 9, 0, 7);
            c.fillStyle = TR;
            c.fill();
            c.restore();
            tra(c, [[x - 22, ey - 9 * aberto], [x + 22, ey - 9 * aberto]], fem ? LWC : LWC + 1); // pálpebra de cima reta e pesada
            if (fem) {
                const dx = i ? 1 : -1;
                tra(c, [[x + dx * 20, ey - 9 * aberto], [x + dx * 30, ey - 9 * aberto - 9]], 3.2);
                tra(c, [[x + dx * 12, ey - 9 * aberto - 1], [x + dx * 19, ey - 9 * aberto - 10]], 3);
            } // cílios
            if (!kid && !fem) {
                tra(c, [[x + (i ? 22 : -22), ey + 4], [x + (i ? 32 : -32), ey + 10]], 2, 'rgba(28,20,22,.5)');
                tra(c, [[x + (i ? 22 : -22), ey + 10], [x + (i ? 31 : -31), ey + 18]], 2, 'rgba(28,20,22,.45)');
            } // pés de galinha
            const d = i ? 1 : -1, by = ey - 30 - (sup ? 12 : 0) - (um && i ? 10 : 0), inc = bravo ? 10 : triste ? -10 : 0;
            c.beginPath();
            c.moveTo(x - 24, by + (d < 0 ? 0 : inc));
            if (fem)
                c.quadraticCurveTo(x, by - 10 + inc / 2, x + 24, by + (d < 0 ? inc : 0));
            else
                c.lineTo(x + 24, by + (d < 0 ? inc : 0));
            c.lineWidth = fem ? 4.5 : 9;
            c.strokeStyle = mistura(cab, '#000000', .25);
            c.lineCap = 'round';
            c.stroke();
        });
        // bochecha quente de borda irregular, com pontinhos claros
        for (const x of [236 + t, 364 + t]) {
            c.save();
            c.globalAlpha = .55;
            c.fillStyle = '#e8705e';
            c.beginPath();
            for (let k = 0; k <= 12; k++) {
                const a = k / 12 * Math.PI * 2, rr = 26 + R(sd + k, x) * 6;
                c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, 272 + Math.sin(a) * rr * .8);
            }
            c.fill();
            c.restore();
            for (let k = 0; k < 3; k++) {
                c.beginPath();
                c.arc(x - 8 + k * 9, 266 + (k % 2) * 8, 2, 0, 7);
                c.fillStyle = 'rgba(255,250,240,.8)';
                c.fill();
            }
        }
        // nariz grande, mais alaranjado, com narinas (formato muda de pessoa para pessoa)
        const tn = fem ? 0 : sd % 3, nz = fem ? .68 + rs(3) * .1 : 1 + rs(3) * .3, nx = 300 + t * 1.2, nc = mistura(pele, '#d0623a', .28);
        parte(c, () => { if (tn === 0)
            c.ellipse(nx, 262, 26 * nz, 30 * nz, 0, 0, 7);
        else if (tn === 1) {
            c.moveTo(nx - 8, 214);
            c.quadraticCurveTo(nx + 34 * nz, 250, nx + 22 * nz, 284);
            c.quadraticCurveTo(nx, 296, nx - 24 * nz, 284);
            c.quadraticCurveTo(nx - 28, 250, nx - 8, 214);
            c.closePath();
        }
        else {
            c.moveTo(nx - 6, 216);
            c.lineTo(nx + 30 * nz, 276);
            c.quadraticCurveTo(nx + 8, 296, nx - 26 * nz, 282);
            c.closePath();
        } }, nc, nx - 30, nx + 32);
        for (const d of [-1, 1]) {
            c.beginPath();
            c.ellipse(nx + d * 10, 284, 5, 3.5, 0, 0, 7);
            c.fillStyle = TR;
            c.fill();
        }
        // boca (contida: o humor vem do desenho, não da careta)
        const my = 322, mx = 300 + t, fala = o.talk != null ? Math.abs(Math.sin(o.talk * .9)) : 0;
        if (fala > .15 || has(/riso|gargalh|euforia/)) {
            const a = has(/riso|gargalh|euforia/) ? 1 : fala;
            c.beginPath();
            c.moveTo(mx - 26, my - 2);
            c.quadraticCurveTo(mx, my + 34 * a + 6, mx + 26, my - 2);
            c.closePath();
            c.fillStyle = '#5a1e22';
            c.fill();
            c.lineWidth = LWC;
            c.strokeStyle = TR;
            c.stroke();
        }
        else if (sup) {
            c.beginPath();
            c.ellipse(mx, my + 4, 10, 13, 0, 0, 7);
            c.fillStyle = '#5a1e22';
            c.fill();
            c.lineWidth = LWC;
            c.strokeStyle = TR;
            c.stroke();
        }
        else if (fem && !triste && !bravo) {
            const sorri = has(/sorri|content|alivi|apaix|empolg|sonhad|convenc/), cur = sorri ? 12 : 3;
            c.beginPath();
            c.moveTo(mx - 22, my - 2);
            c.quadraticCurveTo(mx - 8, my - 9, mx, my - 5);
            c.quadraticCurveTo(mx + 8, my - 9, mx + 22, my - 2 - (sorri ? 2 : 0));
            c.quadraticCurveTo(mx, my + cur + 8, mx - 22, my - 2);
            c.closePath();
            c.fillStyle = '#c4545a';
            c.fill();
            c.lineWidth = 3;
            c.strokeStyle = TR;
            c.stroke();
            tra(c, [[mx - 20, my - 1], [mx, my + cur * .6], [mx + 20, my - 2]], 2.6);
        }
        else if (has(/sorri|content|alivi|apaix|empolg|sonhad|convenc/))
            tra(c, [[mx - 26, my - 4], [mx, my + 14], [mx + 26, my - 6]], LWC + 1);
        else if (triste)
            tra(c, [[mx - 24, my + 8], [mx, my - 4], [mx + 24, my + 8]], LWC + 1);
        else if (bravo)
            tra(c, [[mx - 24, my + 4], [mx, my - 2], [mx + 24, my + 4]], LWC + 2);
        else
            tra(c, [[mx - 22, my + 2], [mx + 4, my], [mx + 22, my - 3]], LWC + 1);
        if (!fem && !kid && !o.beard)
            for (let k = 0; k < 26; k++) {
                const a = Math.PI * (.12 + .76 * R(sd + k, 41)), rr = 70 + R(sd + k, 43) * 40, x = 300 + Math.cos(a) * rr * mand * 1.25, y = 266 + Math.sin(a) * rr;
                if (Math.abs(x - mx) < 30 && Math.abs(y - my) < 14)
                    continue;
                tra(c, [[x, y], [x + 2, y + 6]], 2.4, 'rgba(40,30,34,.5)');
            } // barba em tiques
        if (D.includes('oculos') || o.glasses)
            for (const x of ex) {
                c.beginPath();
                c.arc(x, ey, 27, 0, 7);
                c.lineWidth = 4;
                c.strokeStyle = TR;
                c.stroke();
            }
        if (o.beard)
            parte(c, () => { c.moveTo(300 - 118 * mand, 280); c.quadraticCurveTo(300 - 120 * mand, 400, 300, 412); c.quadraticCurveTo(300 + 120 * mand, 400, 300 + 118 * mand, 280); c.quadraticCurveTo(300 + 60, 300, mx + 30, my + 14); c.quadraticCurveTo(mx, my + 26, mx - 30, my + 14); c.quadraticCurveTo(300 - 60, 300, 300 - 118 * mand, 280); c.closePath(); }, o.beard, 300 - 120 * mand, 300 + 120 * mand);
        if (o.mustache || o.beard)
            parte(c, () => { c.moveTo(mx - 36, my - 2); c.quadraticCurveTo(mx - 10, my - 26, mx, my - 14); c.quadraticCurveTo(mx + 10, my - 26, mx + 36, my - 2); c.quadraticCurveTo(mx, my - 8, mx - 36, my - 2); c.closePath(); }, o.mustache || o.beard, mx - 36, mx + 36);
        const hc = o.hatColor || '#2a3350';
        if (o.hat === 'bone') {
            parte(c, () => { c.moveTo(194, 178); c.quadraticCurveTo(196, 70, 300, 68); c.quadraticCurveTo(404, 70, 406, 178); c.closePath(); }, hc, 194, 406);
            parte(c, () => { c.moveTo(200, 172); c.quadraticCurveTo(300, 150, 412, 172); c.quadraticCurveTo(430, 196, 402, 196); c.quadraticCurveTo(300, 180, 196, 194); c.closePath(); }, mistura(hc, '#000000', .2), 196, 430);
        }
        if (o.hat === 'chef') {
            parte(c, () => c.roundRect(212, 104, 176, 74, 10), '#f6f4ef', 212, 388);
            parte(c, () => { c.moveTo(208, 112); c.bezierCurveTo(150, 20, 250, -10, 300, 30); c.bezierCurveTo(350, -10, 450, 20, 392, 112); c.closePath(); }, '#ffffff', 170, 430);
        }
        if (o.hat === 'touca')
            parte(c, () => { c.moveTo(196, 186); c.quadraticCurveTo(196, 66, 300, 64); c.quadraticCurveTo(404, 66, 404, 186); c.closePath(); }, hc, 196, 404);
        if (o.hat === 'elmo') {
            parte(c, () => { c.moveTo(186, 230); c.quadraticCurveTo(184, 60, 300, 56); c.quadraticCurveTo(416, 60, 414, 230); c.lineTo(380, 230); c.lineTo(380, 180); c.lineTo(220, 180); c.lineTo(220, 230); c.closePath(); }, '#b9bec6', 184, 416);
            parte(c, () => c.roundRect(284, 20, 32, 70, 10), '#b8343a', 284, 316);
        }
        if (D.includes('bigode'))
            parte(c, () => { c.moveTo(mx - 34, my - 6); c.quadraticCurveTo(mx, my - 26, mx + 34, my - 6); c.quadraticCurveTo(mx, my - 12, mx - 34, my - 6); c.closePath(); }, mistura(cab, '#000000', .1), mx - 34, mx + 34);
        c.restore();
    }
    try {
        Object.values(CHARS).forEach((ch) => { if (ch && ch.o && ch.escala && ch.escala < .8)
            ch.o._crianca = true; });
    }
    catch (e) { /* elenco ainda não carregou */ }
    // troca o desenho do personagem conforme o estilo (todos os caminhos — animações, motos, deitar — passam por drawChar)
    const _dc = drawChar;
    drawChar = function (c, o) {
        const E = atual();
        if (!E || !E.corpo || E.corpo === 'palito' || o.astronautaFixo)
            return _dc(c, o);
        if (E.corpo === 'bloco')
            return desenhaBloco(c, o);
        if (E.corpo === 'manequim')
            return desenhaManequim(c, o);
        if (E.corpo === 'render' && !o.traje && !o.capacete && !o.capMoto)
            return desenhaRender(c, o);
        if (E.corpo === 'ps2' && !o.traje && !o.capacete && !o.capMoto)
            return desenhaPS2(c, o);
        if (E.corpo === 'cinema' && !o.traje && !o.capacete && !o.capMoto)
            return desenhaCinema(c, o); // astronauta e piloto de capacete ficam no desenho de sempre
        _dc(c, o);
        if (E.corpo === 'caricatura')
            caricatura(c, o);
    };
    // ================= LEGENDAS (medidas dos guias) =================
    function legPalito(t) {
        x2.save();
        x2.font = fonte(800, 74);
        x2.textAlign = 'center';
        x2.textBaseline = 'alphabetic';
        x2.lineJoin = 'round';
        const k = encaixa(t, 980);
        x2.translate(W / 2, H * .716);
        x2.scale(k, k);
        x2.shadowColor = 'rgba(0,0,0,.55)';
        x2.shadowBlur = 14;
        x2.shadowOffsetY = 6;
        x2.lineWidth = 14;
        x2.strokeStyle = '#000';
        x2.strokeText(t, 0, 0);
        x2.shadowColor = 'transparent';
        x2.fillStyle = '#fff';
        x2.fillText(t, 0, 0);
        x2.restore();
    }
    function legCinema(t, idade) {
        x2.save();
        x2.globalAlpha = clamp((idade + 1) / 3);
        x2.font = fonte(800, 64, '"League Spartan",Montserrat,"Poppins",Arial,sans-serif');
        x2.textAlign = 'center';
        x2.textBaseline = 'middle';
        x2.lineJoin = 'round';
        const k = encaixa(t, 960);
        x2.translate(W / 2, H * .81);
        x2.scale(k, k);
        x2.fillStyle = '#000';
        x2.fillText(t, 4, 5);
        x2.lineWidth = 13;
        x2.strokeStyle = '#000';
        x2.strokeText(t, 0, 0);
        x2.fillStyle = '#DFC312';
        x2.fillText(t, 0, 0);
        x2.restore();
    }
    function legBlocos(t) {
        x2.save();
        x2.font = fonte(800, 64);
        x2.textBaseline = 'middle';
        const ws = t.split(' '), sp = x2.measureText(' ').width, wd = ws.map(w => x2.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
        const som = /^[A-ZÁÉÍÓÚÃÕÇ!?]{3,}$/.test(t.replace(/\s/g, '')), chave = som ? -1 : wd.indexOf(Math.max(...wd)), k = Math.min(1, 900 / tot), ph = H * .05;
        x2.translate(W / 2, H * .7);
        x2.scale(k, k);
        x2.fillStyle = 'rgba(8,8,10,.92)';
        x2.beginPath();
        x2.roundRect(-tot / 2 - 34, -ph / 2, tot + 68, ph, 19);
        x2.fill();
        let x = -tot / 2;
        ws.forEach((w, i) => { x2.fillStyle = som || i === chave ? '#F0F229' : '#fff'; x2.fillText(w, x, 3); x += wd[i] + sp; });
        x2.restore();
    }
    function legRealista(t) {
        const s = t.replace(/[.,;:!…"“”]/g, '');
        x2.save();
        x2.font = fonte(700, 66);
        x2.textAlign = 'center';
        x2.textBaseline = 'middle';
        x2.lineJoin = 'round';
        const k = encaixa(s, 960);
        x2.translate(W / 2, H * .78);
        x2.scale(k, k);
        x2.shadowColor = 'rgba(0,0,0,.6)';
        x2.shadowBlur = 16;
        x2.lineWidth = 6;
        x2.strokeStyle = 'rgba(20,20,24,.85)';
        x2.strokeText(s, 0, 0);
        x2.shadowColor = 'transparent';
        x2.fillStyle = '#fff';
        x2.fillText(s, 0, 0);
        x2.restore();
    }
    // ================= PIXEL: alvo pequeno ampliado sem suavizar, paleta fixa e pontilhado de Bayer 4x4 =================
    const PALETA = ['#242842', '#2D3150', '#42485E', '#212740', '#5D6284', '#F2F5F1', '#E2B66F', '#DB7B73', '#B7525E', '#567FDB', '#A77445', '#F3E6C8', '#E2C882', '#9AE8C4', '#0f1020', '#ffffff', '#8a90b0', '#c4c8dc', '#3b6fd6', '#7fd0ff', '#4f9a52', '#8fcf6a', '#f2c14e', '#d6402e', '#7a4a2e', '#c9955a', '#2a2a30', '#5a5f68', '#9aa0aa', '#e8eaf0', '#ff9f2a', '#c77dff', '#6a3a8a', '#1c2544', '#e0b0a0', '#9c5a3c'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
    const PX = mk(360, 640), px = PX.getContext('2d', { willReadFrequently: true });
    function pixeliza() {
        px.imageSmoothingEnabled = true;
        px.drawImage(out, 0, 0, 360, 640);
        const d = px.getImageData(0, 0, 360, 640), a = d.data;
        for (let y = 0; y < 640; y++)
            for (let x = 0; x < 360; x++) {
                const i = (y * 360 + x) * 4, b = BAYER[(y & 3) * 4 + (x & 3)] * 26;
                const r = a[i] + b, g = a[i + 1] + b, bl = a[i + 2] + b;
                let m = 0, md = 1e9;
                for (let k = 0; k < PALETA.length; k++) {
                    const p = PALETA[k], dd = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - bl) ** 2;
                    if (dd < md) {
                        md = dd;
                        m = k;
                    }
                }
                const p = PALETA[m];
                a[i] = p[0];
                a[i + 1] = p[1];
                a[i + 2] = p[2];
            }
        px.putImageData(d, 0, 0);
        x2.save();
        x2.imageSmoothingEnabled = false;
        x2.globalCompositeOperation = 'copy';
        x2.drawImage(PX, 0, 0, W, H);
        x2.restore();
    }
    // faixa creme com moldura dourada e listras vermelho/verde nas pontas; letra serifada escura em MAIÚSCULAS
    function faixa(txt, cy, larg, alt, px2, num) {
        x2.save();
        const x = (W - larg) / 2, y = cy - alt / 2;
        x2.fillStyle = '#E2C882';
        x2.fillRect(x - 10, y - 10, larg + 20, alt + 20);
        x2.fillStyle = '#F3E6C8';
        x2.fillRect(x, y, larg, alt);
        for (const lx of [x, x + larg - 60])
            for (let k = 0; k < 6; k++) {
                x2.fillStyle = k % 2 ? '#4f9a52' : '#B7525E';
                x2.beginPath();
                x2.moveTo(lx + k * 10, y);
                x2.lineTo(lx + k * 10 + 10, y);
                x2.lineTo(lx + k * 10 - 20 + 10, y + alt);
                x2.lineTo(lx + k * 10 - 20, y + alt);
                x2.closePath();
                x2.fill();
            }
        x2.font = `900 ${px2}px "Rockwell","Roboto Slab","Courier New",Georgia,serif`;
        x2.textAlign = 'center';
        x2.textBaseline = 'middle';
        const k = encaixa(txt, larg - 140);
        x2.translate(W / 2, cy);
        x2.scale(k, k);
        x2.fillStyle = '#2a1a1a';
        x2.fillText(txt, 0, 2);
        x2.restore();
        if (num) {
            x2.save();
            x2.fillStyle = '#B7525E';
            x2.beginPath();
            x2.arc(x + 4, y + 4, 34, 0, 7);
            x2.fill();
            x2.font = `900 40px Georgia,serif`;
            x2.fillStyle = '#F3E6C8';
            x2.textAlign = 'center';
            x2.textBaseline = 'middle';
            x2.fillText(String(num), x + 4, y + 6);
            x2.restore();
        }
    }
    function painelTopo(f, i, n) {
        const y = H * .13 - 32;
        x2.save();
        x2.fillStyle = '#5D6284';
        x2.fillRect(40, y, 300, 64);
        x2.fillStyle = '#567FDB';
        x2.fillRect(48, y + 8, 48, 48);
        x2.font = '700 26px "Courier New",monospace';
        x2.fillStyle = '#F2F5F1';
        x2.textBaseline = 'middle';
        x2.fillText(i === 0 ? 'TEMPO REAL' : 'CÂMERA LENTA', 108, y + 33);
        for (let k = 0; k < 7; k++) {
            x2.fillStyle = k < 1 + (i % 7) ? (k === 6 ? '#B7525E' : '#E2B66F') : '#42485E';
            x2.fillRect(380 + k * 44, y + 10, 36, 44);
        }
        x2.fillStyle = '#212740';
        x2.fillRect(720, y, 320, 64);
        x2.fillStyle = '#9AE8C4';
        x2.font = '700 40px "Courier New",monospace';
        x2.textAlign = 'right';
        x2.fillText(String(Math.floor(f / 30 * 7.3) % 1000).padStart(3, '0'), 1020, y + 34);
        x2.textAlign = 'left';
        x2.font = '700 18px monospace';
        x2.fillText('SEÇÃO', 732, y + 18);
        x2.fillText(`${i + 1}/${n}`, 732, y + 46);
        x2.restore();
    }
    // ================= ACABAMENTO DE JOGO PS2 (documentário escuro) =================
    // baixa resolução (288x512) ampliada sem suavizar = serrilhado; cor de 15 bits (5 por canal) com pontilhado ordenado; linhas de vídeo leves
    const P2 = mk(288, 512), p2 = P2.getContext('2d', { willReadFrequently: true });
    function ps2() {
        p2.imageSmoothingEnabled = true;
        p2.drawImage(out, 0, 0, 288, 512);
        const d = p2.getImageData(0, 0, 288, 512), a = d.data, q = 255 / 31;
        for (let y = 0; y < 512; y++)
            for (let x = 0; x < 288; x++) {
                const i = (y * 288 + x) * 4, b = BAYER[(y & 3) * 4 + (x & 3)] * q * 1.6;
                a[i] = Math.round(clamp((a[i] + b) / q, 0, 31)) * q;
                a[i + 1] = Math.round(clamp((a[i + 1] + b) / q, 0, 31)) * q;
                a[i + 2] = Math.round(clamp((a[i + 2] + b) / q, 0, 31)) * q;
            }
        p2.putImageData(d, 0, 0);
        x2.save();
        x2.imageSmoothingEnabled = false;
        x2.globalCompositeOperation = 'copy';
        x2.drawImage(P2, 0, 0, W, H);
        x2.restore();
        x2.save();
        x2.fillStyle = 'rgba(0,0,0,.07)';
        for (let y = 0; y < H; y += 4)
            x2.fillRect(0, y, W, 2);
        x2.restore();
    }
    function etiquetaPS2(txt, idade) {
        if (!txt)
            return;
        const [l1, ...rest] = txt.split(/[,—–-]\s*/), l2 = rest.join(', '), x = W * .07, y = H * .085 + 110, letras = Math.max(0, Math.floor(idade / 1.6));
        x2.save();
        x2.textBaseline = 'alphabetic';
        x2.shadowColor = 'rgba(0,0,0,.9)';
        x2.shadowOffsetX = 3;
        x2.shadowOffsetY = 3;
        x2.shadowBlur = 0;
        x2.fillStyle = '#e8e4d8';
        x2.font = `700 ${Math.round(H * .034)}px "Courier New",Courier,monospace`;
        x2.fillText(l1.toUpperCase().slice(0, letras), x, y);
        if (l2) {
            x2.font = `400 ${Math.round(H * .027)}px "Courier New",Courier,monospace`;
            x2.fillStyle = 'rgba(232,228,216,.85)';
            x2.fillText(l2.slice(0, Math.max(0, letras - l1.length - 2)), x, y + H * .045);
        }
        if (letras < l1.length + l2.length + 2 && Math.floor(idade / 8) % 2 === 0) {
            x2.fillStyle = '#e8e4d8';
            x2.fillRect(x + x2.measureText(l1.toUpperCase().slice(0, letras)).width + 6, y - H * .028, H * .016, H * .03);
        }
        x2.restore();
    }
    function legPS2(t) {
        x2.save();
        x2.font = `600 52px Arial,"Helvetica Neue",sans-serif`;
        x2.textAlign = 'center';
        x2.textBaseline = 'middle';
        const k = encaixa(t, 980);
        x2.translate(W / 2, H * (1 - .085 / 2));
        x2.scale(k, k);
        x2.fillStyle = '#000';
        x2.fillText(t, 3, 3);
        x2.fillStyle = '#f2f2ee';
        x2.fillText(t, 0, 0);
        x2.restore();
    }
    // ================= ETIQUETA DE LUGAR E DATA (documentário 3D) =================
    function etiquetaDoc(txt, idade) {
        if (!txt)
            return;
        const [l1, ...rest] = txt.split(/[,—–-]\s*/), l2 = rest.join(', '), x = W * .06, y = H * .8;
        x2.save();
        x2.font = `italic 800 ${Math.round(H * .04 * 1.3)}px Montserrat,Arial,sans-serif`;
        x2.textBaseline = 'alphabetic';
        const w1 = x2.measureText(l1).width;
        const bloco = idade < 10;
        if (bloco) {
            x2.fillStyle = '#C3173C';
            x2.fillRect(x - 10, y - H * .052, w1 + 20, H * .062);
        }
        else {
            x2.fillStyle = '#C3173C';
            x2.fillRect(x, y + 10, w1, H * .005);
        }
        x2.fillStyle = '#fff';
        x2.fillText(l1, x, y);
        if (l2) {
            const ws = l2.split(' '), vis = Math.max(0, Math.floor((idade - 8) / 3.5));
            x2.font = `600 ${Math.round(H * .04)}px Montserrat,Arial,sans-serif`;
            x2.fillStyle = 'rgba(255,255,255,.85)';
            x2.fillText(ws.slice(0, vis).join(' '), x, y + H * .06);
        }
        x2.restore();
    }
    // brilho médio do quadro (amostra pequena): o documentário escuro escurece mais um cenário de dia, para ficar sempre na faixa medida do guia
    const AM = mk(24, 42), am = AM.getContext('2d', { willReadFrequently: true });
    function brilhoMedio() { am.drawImage(out, 0, 0, 24, 42); const d = am.getImageData(0, 0, 24, 42).data; let s2 = 0; for (let i = 0; i < d.length; i += 4)
        s2 += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; return Math.max(1, s2 / (d.length / 4)); }
    let PAISES = null;
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const APELIDO = { eua: 'estados unidos', usa: 'estados unidos', america: 'estados unidos', inglaterra: 'reino unido', 'gra bretanha': 'reino unido', escocia: 'reino unido', urss: 'russia', 'uniao sovietica': 'russia', persia: 'ira', 'paises baixos': 'holanda', coreia: 'coreia do sul', birmania: 'mianmar', ceilao: 'sri lanka', siao: 'tailandia', 'republica tcheca': 'tchequia', congo: 'rep dem do congo', amazonia: 'brasil' };
    function paises() {
        if (PAISES)
            return PAISES;
        PAISES = (window.MAPA_DADOS || []).map(([pt, en, ps]) => {
            let bb = [0, 0, 0, 0], maior = -1;
            const polys = ps.map((fl) => {
                const a = new Float32Array(fl.length);
                let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
                for (let i = 0; i < fl.length; i += 2) {
                    const x = a[i] = fl[i] / 10, y = a[i + 1] = fl[i + 1] / 10;
                    if (x < x0)
                        x0 = x;
                    if (x > x1)
                        x1 = x;
                    if (y < y0)
                        y0 = y;
                    if (y > y1)
                        y1 = y;
                }
                const ar = (x1 - x0) * (y1 - y0);
                if (ar > maior) {
                    maior = ar;
                    bb = [x0, y0, x1, y1];
                }
                return a;
            });
            return { pt, en, polys, bb, c: [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2], ch: [norm(pt), norm(en)] };
        });
        return PAISES;
    }
    function acha(nome) {
        let n = norm(nome).replace(/^(o|a|os|as|do|da|de|no|na) /, '');
        n = APELIDO[n] || n;
        if (n.length < 3)
            return null;
        const L = paises();
        return L.find(p => p.ch.includes(n)) || L.find(p => p.ch.some(k => k.startsWith(n + ' ') || (n.length >= 5 && k.startsWith(n)))) || null;
    }
    const CACHE_M = new WeakMap();
    function leCena(s) {
        if (!s)
            return { ps: [], linha: false, ano: '', num: '' };
        const v = CACHE_M.get(s);
        if (v)
            return v;
        const pl = String(s.placa || ''), partes = pl.split(/\s*[·|;,]\s*/).filter(Boolean);
        let ano = '', ps = [], linha = false;
        for (const p of partes) {
            if (/\b(\d{3,4}|s[ée]c(ulo)?\.?\s*[ivxlc]+|\d+\s*a\.?\s*c\.?)\b/i.test(p) && !acha(p)) {
                ano = p.toUpperCase();
                continue;
            }
            const nomes = p.split(/\s*(?:>|→|->|\bat[ée]\b|\bpara\b)\s*/i);
            if (nomes.length > 1)
                linha = true;
            nomes.forEach(n => { const a = acha(n); if (a && !ps.includes(a))
                ps.push(a); });
        }
        if (!ps.length) {
            const fz = ' ' + norm(s.fala) + ' ';
            for (const p of paises())
                if (p.ch.some(k => k.length >= 4 && fz.includes(' ' + k + ' '))) {
                    ps.push(p);
                    if (ps.length >= 2)
                        break;
                }
        }
        const UN = { 'quilômetros': 'KM', 'quilometros': 'KM', 'quilômetro': 'KM', 'metros': 'M', 'quilos': 'KG', 'toneladas': 'T' };
        let m = null;
        const re = /(\d[\d.,]*)(\s*(?:%|mil|milh[õo]es|milh[ãa]o|bilh[õo]es))?(\s*(?:de\s+)?(?:km|quil[ôo]metros?|anos|metros|pessoas|quilos|toneladas|dias|horas|navios|soldados|habitantes))?/gi;
        for (const x of String(s.fala || '').matchAll(re)) {
            if (/^\d{3,4}$/.test(x[1]) && !x[2] && !x[3])
                continue;
            m = x;
            break;
        } // ano não vira tarja: ele já está na data do canto
        const r = { ps, linha: linha && ps.length > 1, ano, num: m ? [m[1], (m[2] || '').trim(), (m[3] || '').trim().replace(/^de\s+/i, '')].filter(Boolean).map(w => UN[w.toLowerCase()] || w).join(' ').toUpperCase() : '' };
        CACHE_M.set(s, r);
        return r;
    }
    function vistaDe(i) {
        const c = leCena(CENAS[i]);
        if (!c.ps.length)
            return i > 0 ? vistaDe(i - 1) : { cx: 10, cy: 20, s: W / 300 };
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        c.ps.forEach(p => { x0 = Math.min(x0, p.bb[0]); y0 = Math.min(y0, p.bb[1]); x1 = Math.max(x1, p.bb[2]); y1 = Math.max(y1, p.bb[3]); });
        const cy = (y0 + y1) / 2, co = Math.max(.45, Math.cos(cy * Math.PI / 180)), bw = Math.max(4, x1 - x0) * co, bh = Math.max(4, y1 - y0);
        return { cx: (x0 + x1) / 2, cy, s: clamp(Math.min(W * .62 / bw, H * .36 / bh), W / 330, W / 3.2) };
    }
    const suave = (k) => k * k * (3 - 2 * k);
    function camMapa(f, i) {
        const t = f - N[i], n = N[i + 1] - N[i], B = vistaDe(i), A = i > 0 ? vistaDe(i - 1) : { cx: B.cx, cy: B.cy, s: B.s * .62 };
        const m = Math.round(clamp(n * .55, 30, 54)), k = suave(clamp(t / m)), seg = Math.max(0, t - m) / 30;
        const s = Math.exp(Math.log(A.s) + (Math.log(B.s) - Math.log(A.s)) * k) * (1 + .009 * seg); // empurra e segura: na pausa avança ~0,9%/s
        return { cx: A.cx + (B.cx - A.cx) * k + seg * 1.1 / B.s * 3, cy: A.cy + (B.cy - A.cy) * k, s };
    }
    let PAPEL = null;
    function papel() {
        if (PAPEL)
            return PAPEL;
        const c = mk(W, H), g = c.getContext('2d');
        g.fillStyle = '#EEE1C5';
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 9000; i++) {
            const x = R(i, 11) * W, y = R(i, 12) * H, a = R(i, 13) * Math.PI, l = 3 + R(i, 14) * 9;
            g.strokeStyle = R(i, 15) > .5 ? 'rgba(255,250,235,.35)' : 'rgba(120,100,70,.13)';
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
            g.stroke();
        }
        for (let i = 0; i < 14; i++) {
            const x = R(i, 21) * W, y = R(i, 22) * H, r = 120 + R(i, 23) * 320, gr = g.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, `rgba(160,120,70,${.05 + R(i, 24) * .06})`);
            gr.addColorStop(1, 'rgba(160,120,70,0)');
            g.fillStyle = gr;
            g.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        for (let i = 0; i < 60; i++) {
            g.fillStyle = `rgba(140,80,30,${.12 + R(i, 31) * .2})`;
            g.beginPath();
            g.arc(R(i, 32) * W, R(i, 33) * H, .8 + R(i, 34) * 2.2, 0, 7);
            g.fill();
        }
        [[0, H * .38, W, H * .385], [W * .52, 0, W * .5, H]].forEach(([a, b, c2, d]) => { g.lineWidth = 3; g.strokeStyle = 'rgba(255,252,240,.55)'; g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(90,70,45,.22)'; g.beginPath(); g.moveTo(a + 3, b + 3); g.lineTo(c2 + 3, d + 3); g.stroke(); }); // duas dobras da folha
        const rx = W * .84, ry = H * .86, rr = 62;
        g.save();
        g.translate(rx, ry);
        g.strokeStyle = '#100A0D';
        g.fillStyle = '#100A0D';
        g.lineWidth = 2; // rosa dos ventos
        g.beginPath();
        g.arc(0, 0, rr * .62, 0, 7);
        g.stroke();
        for (let q = 0; q < 4; q++) {
            g.rotate(Math.PI / 2);
            g.beginPath();
            g.moveTo(0, -rr);
            g.lineTo(9, 0);
            g.lineTo(-9, 0);
            g.closePath();
            q % 2 ? g.stroke() : g.fill();
        }
        g.font = '700 26px "Source Serif 4",Georgia,serif';
        g.textAlign = 'center';
        g.fillText('N', 0, -rr - 12);
        g.restore();
        PAPEL = c;
        return c;
    }
    // CARTÃO DE ARQUIVO (guia 02): no lugar da foto de arquivo, um desenho de formas simples em tons de cinza (morros, água, barquinhos), com
    // retícula, grade fina e grão, para parecer impresso. Feito uma vez por cena (mesma semente = mesmo desenho em todo quadro).
    const CARTOES = new Map();
    function cartaoArte(sem) {
        const v = CARTOES.get(sem);
        if (v)
            return v;
        const w = 380, h = 270, c = mk(w, h), g = c.getContext('2d'), rr = (k) => R(sem, k);
        const ceu = g.createLinearGradient(0, 0, 0, h * .55);
        ceu.addColorStop(0, '#d9d9d6');
        ceu.addColorStop(1, '#b9b9b5');
        g.fillStyle = ceu;
        g.fillRect(0, 0, w, h);
        [['#9c9c98', .42], ['#7f7f7b', .52], ['#62625f', .6]].forEach(([cor, y0], j) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 10)
            g.lineTo(x, h * y0 + Math.sin(x / (40 + j * 14) + rr(j) * 6) * (14 + j * 5) + Math.sin(x / 13 + j) * 3); g.lineTo(w, h); g.fill(); });
        g.fillStyle = '#4c4d4c';
        g.fillRect(0, h * .72, w, h * .28);
        g.strokeStyle = 'rgba(230,230,226,.35)';
        g.lineWidth = 2;
        for (let k = 0; k < 9; k++) {
            const y = h * .75 + k * 7;
            g.beginPath();
            g.moveTo(rr(k + 9) * w * .5, y);
            g.lineTo(rr(k + 9) * w * .5 + 40 + rr(k + 19) * 90, y);
            g.stroke();
        }
        for (let b = 0; b < 2; b++) {
            const bx = w * (.25 + .4 * rr(b + 30)), by = h * .8 + b * 14;
            g.fillStyle = '#2b2b2b';
            g.beginPath();
            g.moveTo(bx - 26, by);
            g.lineTo(bx + 26, by);
            g.lineTo(bx + 18, by + 9);
            g.lineTo(bx - 18, by + 9);
            g.fill();
            g.beginPath();
            g.moveTo(bx, by - 2);
            g.lineTo(bx, by - 34);
            g.lineTo(bx + 20, by - 6);
            g.fill();
        }
        const d = g.getImageData(0, 0, w, h);
        for (let p = 0; p < d.data.length; p += 4) {
            const x = (p / 4) % w, y = Math.floor(p / 4 / w), l = d.data[p] / 255, dot = ((x % 5) - 2) ** 2 + ((y % 5) - 2) ** 2 < 6 * (1 - l) ? -34 : 0, n = (R(p, sem) - .5) * 26, v2 = Math.max(0, Math.min(255, d.data[p] + dot + n));
            d.data[p] = d.data[p + 1] = d.data[p + 2] = v2;
        } // retícula e grão
        g.putImageData(d, 0, 0);
        g.strokeStyle = 'rgba(20,20,20,.16)';
        g.lineWidth = 1;
        for (let x = 0; x < w; x += 24) {
            g.beginPath();
            g.moveTo(x, 0);
            g.lineTo(x, h);
            g.stroke();
        }
        for (let y = 0; y < h; y += 24) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(w, y);
            g.stroke();
        }
        CARTOES.set(sem, c);
        return c;
    }
    function cartao(i, t, ce, dx) {
        const arte = cartaoArte(i * 7 + 3), w = arte.width, h = arte.height, cx = W * .34 + dx, cy = H * .73, rot = -.035, bord = 14, nT = 28;
        x2.save();
        x2.translate(cx, cy);
        x2.rotate(rot);
        x2.shadowColor = 'rgba(40,25,10,.34)';
        x2.shadowBlur = 18;
        x2.shadowOffsetX = 9;
        x2.shadowOffsetY = 14;
        x2.fillStyle = '#f3efe6';
        x2.globalAlpha = clamp(t / 6);
        x2.fillRect(-w / 2 - bord, -h / 2 - bord, w + 2 * bord, h + 2 * bord);
        x2.shadowColor = 'transparent';
        x2.globalAlpha = 1;
        const cols = 5, rows = 4, tw = w / cols, th = h / rows; // monta em ladrilhos em 0,95 s (28 quadros), cada ladrilho na sua vez
        for (let q = 0; q < cols * rows; q++) {
            const ordem = R(q, i + 11), a = clamp((t - ordem * nT * .75) / (nT * .25));
            if (a <= 0)
                continue;
            const cx2 = q % cols, cy2 = Math.floor(q / cols);
            x2.globalAlpha = a;
            x2.drawImage(arte, cx2 * tw, cy2 * th, tw, th, -w / 2 + cx2 * tw, -h / 2 + cy2 * th, tw + .5, th + .5);
        }
        x2.globalAlpha = 1;
        if (t > nT) {
            const rot2 = (ce.ps[0] ? ce.ps[0].pt : 'Arquivo').toUpperCase() + (ce.ano ? ' · ' + ce.ano : '');
            x2.font = fonte(800, 34);
            const lw = Math.min(w, x2.measureText(rot2).width + 36); // rótulo chega no fim
            x2.globalAlpha = clamp((t - nT) / 6);
            x2.fillStyle = '#dcdad4';
            x2.fillRect(-lw / 2, h / 2 - h / 3 + 10, lw, 52);
            x2.fillStyle = '#1c1a18';
            x2.textAlign = 'center';
            x2.textBaseline = 'middle';
            x2.fillText(rot2, 0, h / 2 - h / 3 + 37, lw - 20);
        }
        x2.restore();
    }
    function desenhaMapa(f, i) {
        const L = paises();
        if (!L.length)
            return;
        const V = camMapa(f, i), co = Math.max(.45, Math.cos(V.cy * Math.PI / 180)), t = f - N[i], ce = leCena(CENAS[i]);
        const X = (lon) => W / 2 + (lon - V.cx) * V.s * co, Y = (lat) => H * .47 - (lat - V.cy) * V.s;
        const ang = Math.sin(f / 90) * .012; // giro mínimo na pausa: os rótulos escorregam sobre o mapa
        x2.save();
        x2.setTransform(1, 0, 0, 1, 0, 0);
        x2.globalAlpha = 1;
        x2.filter = 'none';
        x2.drawImage(papel(), 0, 0);
        x2.translate(W / 2, H * .47);
        x2.rotate(ang);
        x2.translate(-W / 2, -H * .47);
        // quadriculado de graus: passo que deixa as linhas a mais de 70 px
        const passo = [5, 10, 20, 30].find(p => p * V.s >= 70) || 30;
        x2.strokeStyle = 'rgba(117,107,86,.2)';
        x2.lineWidth = 1.2;
        x2.fillStyle = 'rgba(117,107,86,.5)';
        x2.font = '500 18px "Source Serif 4",Georgia,serif';
        const lon0 = V.cx - W / (V.s * co), lon1 = V.cx + W / (V.s * co), lat0 = V.cy - H / V.s, lat1 = V.cy + H / V.s;
        for (let g = Math.ceil(lon0 / passo) * passo; g <= lon1; g += passo) {
            const x = X(g);
            x2.beginPath();
            x2.moveTo(x, -50);
            x2.lineTo(x, H + 50);
            x2.stroke();
            x2.fillText(Math.abs(g) + '°', x + 5, 40);
        }
        for (let g = Math.ceil(lat0 / passo) * passo; g <= lat1; g += passo) {
            const y = Y(g);
            x2.beginPath();
            x2.moveTo(-50, y);
            x2.lineTo(W + 50, y);
            x2.stroke();
            x2.fillText(Math.abs(g) + '°', 12, y - 6);
        }
        // terra visível
        const vis = (p) => p.polys.some(a => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let k = 0; k < a.length; k += 2) {
            if (a[k] < x0)
                x0 = a[k];
            if (a[k] > x1)
                x1 = a[k];
            if (a[k + 1] < y0)
                y0 = a[k + 1];
            if (a[k + 1] > y1)
                y1 = a[k + 1];
        } return x1 > lon0 && x0 < lon1 && y1 > lat0 && y0 < lat1; });
        const caminho = (p) => { const P = new Path2D(); p.polys.forEach(a => { P.moveTo(X(a[0]), Y(a[1])); for (let k = 2; k < a.length; k += 2)
            P.lineTo(X(a[k]), Y(a[k + 1])); P.closePath(); }); return P; };
        const terra = new Path2D(), cam = [];
        L.forEach(p => { if (p.en === 'Antarctica' && V.cy > -40)
            return; if (!vis(p))
            return; const P = caminho(p); cam.push([p, P]); terra.addPath(P); });
        x2.lineJoin = 'round';
        [[30, .1], [22, .14], [15, .2], [9, .28], [5, .4]].forEach(([w, a]) => { x2.strokeStyle = `rgba(110,140,150,${a})`; x2.lineWidth = w; x2.stroke(terra); }); // linhas d'água
        x2.fillStyle = '#E3D2AE';
        x2.fill(terra);
        // destaque: o primeiro país em azul a lápis (hachura), o de destino em vermelho claro; entram em 10 quadros
        ce.ps.forEach((p, j) => {
            const ent = cam.find(c => c[0] === p);
            if (!ent)
                return;
            const a = clamp((t - 4 - j * 12) / 10);
            if (a <= 0)
                return;
            x2.save();
            x2.clip(ent[1]);
            x2.globalAlpha = a;
            x2.fillStyle = j === 0 ? 'rgba(155,176,172,.55)' : 'rgba(219,119,126,.42)';
            x2.fillRect(0, 0, W, H);
            x2.strokeStyle = j === 0 ? 'rgba(80,110,112,.55)' : 'rgba(170,50,60,.45)';
            x2.lineWidth = 2.2;
            for (let d = -H; d < W + H; d += 11) {
                const jx = (R(d, 41) - .5) * 4;
                x2.beginPath();
                x2.moveTo(d + jx, 0);
                x2.lineTo(d - H * .6 + jx, H);
                x2.stroke();
            }
            x2.restore();
        });
        x2.strokeStyle = '#756B56';
        x2.lineWidth = 1.3;
        x2.setLineDash([10, 5, 2, 5]);
        cam.forEach(([, P]) => x2.stroke(P));
        x2.setLineDash([]); // fronteiras tracejadas a lápis
        x2.strokeStyle = '#100A0D';
        x2.lineWidth = 2.2;
        x2.globalAlpha = .85;
        ce.ps.forEach(p => { const e = cam.find(c => c[0] === p); if (e)
            x2.stroke(e[1]); });
        x2.globalAlpha = 1;
        // nomes fracos dos vizinhos grandes (versalete espaçado)
        x2.font = '600 22px "Source Serif 4",Georgia,serif';
        x2.textAlign = 'center';
        x2.fillStyle = 'rgba(16,10,13,.32)';
        cam.forEach(([p]) => { if (ce.ps.includes(p))
            return; const lx = X(p.c[0]), ly = Y(p.c[1]), larg = (p.bb[2] - p.bb[0]) * V.s * co; if (larg < 160 || lx < 40 || lx > W - 40 || ly < 60 || ly > H - 60)
            return; x2.fillText(p.pt.toUpperCase().split('').join(' '), lx, ly); });
        // linha vermelha de um país ao outro, desenhada em 1,5 a 2 s, com quadradinho nas pontas
        if (ce.linha) {
            const [a, b] = ce.ps, ax = X(a.c[0]), ay = Y(a.c[1]), bx = X(b.c[0]), by = Y(b.c[1]), mx = (ax + bx) / 2, my = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * .22, k = suave(clamp((t - 14) / 52));
            if (k > 0) {
                x2.strokeStyle = '#C4273A';
                x2.lineWidth = 7;
                x2.lineCap = 'round';
                x2.beginPath();
                x2.moveTo(ax, ay);
                const NS = 40;
                for (let q = 1; q <= NS * k; q++) {
                    const u = q / NS, v = 1 - u;
                    x2.lineTo(v * v * ax + 2 * u * v * mx + u * u * bx, v * v * ay + 2 * u * v * my + u * u * by);
                }
                x2.stroke();
                x2.fillStyle = '#100A0D';
                x2.fillRect(ax - 13, ay - 13, 26, 26);
                if (k >= 1)
                    x2.fillRect(bx - 13, by - 13, 26, 26);
            }
        }
        x2.restore();
        // ---- peças levantadas (sem giro, com sombra macia): nome do país, data, tarja ----
        const sombraPeca = (alt) => { x2.shadowColor = 'rgba(40,25,10,.32)'; x2.shadowBlur = 10 + alt * .3; x2.shadowOffsetX = alt * .16; x2.shadowOffsetY = alt * .24; };
        x2.save();
        ce.ps.slice(0, 2).forEach((p, j) => {
            const a = clamp((t - 8 - j * 14) / 8);
            if (a <= 0)
                return;
            const px = X(p.c[0]), py = Y(p.c[1]);
            if (px < 0 || px > W || py < H * .08 || py > H * .85)
                return; // país fora do quadro: o nome não fica boiando no mar
            const txt = p.pt.toUpperCase();
            x2.font = fonte(900, j ? 54 : 74);
            const e = encaixa(txt, W * .82), meia = x2.measureText(txt).width * e / 2 + W * .04;
            const lx = clamp(px, meia, W - meia), ly = ce.linha ? py - 62 : py;
            if (ly < H * .15)
                return;
            x2.globalAlpha = a;
            x2.translate(lx, ly); // com linha, o nome fica acima do ponto (a ponta da linha aparece)
            x2.scale(e * (.9 + .1 * a), e * (.9 + .1 * a));
            sombraPeca(14);
            x2.fillStyle = '#100A0D';
            x2.textAlign = 'center';
            x2.textBaseline = 'middle';
            x2.fillText(txt, 0, 0);
            x2.setTransform(1, 0, 0, 1, 0, 0);
        });
        x2.globalAlpha = 1;
        x2.shadowColor = 'transparent';
        // data no canto de cima à esquerda: quadradinho e o ano datilografado em 10 quadros
        let ano = '';
        for (let j = i; j >= 0 && !ano; j--)
            ano = leCena(CENAS[j]).ano;
        if (ano) {
            const novo = leCena(CENAS[i]).ano === ano, vis2 = novo ? Math.ceil(ano.length * clamp(t / 10)) : ano.length;
            x2.fillStyle = '#100A0D';
            x2.fillRect(W * .08, H * .1 - 26, 30, 30);
            x2.font = fonte(900, 48);
            x2.textAlign = 'left';
            x2.textBaseline = 'alphabetic';
            x2.fillText(ano.slice(0, vis2), W * .08 + 46, H * .1 + 4);
        }
        // tarja amarela com o número falado: entra numa varredura de 15 quadros, girada
        if (ce.num) {
            const k = clamp((t - 10) / 15);
            if (k > 0) {
                x2.translate(W / 2, H * .76);
                x2.rotate(-.12);
                x2.font = fonte(900, 66);
                const txt = ce.num.split('').join(' '), tw = Math.min(W * .86, x2.measureText(txt).width + 70), hh = 112;
                sombraPeca(18);
                x2.fillStyle = '#F6F21A';
                x2.beginPath();
                x2.rect(-tw / 2, -hh / 2, tw * k, hh);
                x2.fill();
                x2.shadowColor = 'transparent';
                x2.save();
                x2.clip();
                x2.fillStyle = '#100A0D';
                x2.textAlign = 'center';
                x2.textBaseline = 'middle';
                x2.fillText(txt, 0, 4, tw - 50);
                x2.restore();
                x2.setTransform(1, 0, 0, 1, 0, 0);
            }
        }
        if (!ce.linha && !ce.num && ce.ps.length && i > 0)
            cartao(i, t - 18, ce, -Math.sin(f / 90) * 26 - (f - N[i]) * .35); // cartão de arquivo: entra depois do nome, desliza sobre o mapa
        x2.restore();
        vinheta(.3);
        grao(f, .026);
        x2.save();
        x2.globalAlpha = .012 * (R(f, 9) * 2 - 1) + .012;
        x2.fillStyle = R(f, 8) > .5 ? '#fff' : '#000';
        x2.fillRect(0, 0, W, H);
        x2.restore();
    }
    // MOVIMENTO DA HISTÓRIA DE BLOCOS (guia 04, seção 7): ninguém fica parado. Figurante pula a cada 14 quadros com os braços acima da cabeça
    // balançando fora de fase; quem está na cena gesticula com um braço, inclina a cabeça e mexe a boca enquanto há fala. Quem anda ou senta
    // segue a animação do motor.
    function agitaBlocos(r, s, f) {
        let k = 0;
        humanos(r).forEach((a, i) => {
            const o = a.o;
            if (!o || o.walk != null || (o.sitK || 0) > .05 || o.sit || o.deita)
                return;
            if (a.shadow === false) {
                const fase = ((f + i * 5) % 14) / 14, bal = Math.sin((f + i * 3) / 4) * 46;
                a.p = [a.p[0], a.p[1] + Math.sin(Math.PI * fase) * .14, a.p[2]];
                a.o = { ...o, armL: [150 + bal, 90 + Math.abs(bal) * .5], armR: [450 - bal, 90 + Math.abs(bal) * .5] };
                return;
            }
            const parado = !o.armR || o.armR[1] > 690, g = Math.sin((f + k * 11) / 7);
            a.o = { ...o, armR: parado ? [478 + g * 26, 560 - Math.abs(g) * 110] : o.armR, tilt: Math.sin((f + k * 17) / 18) * .08, talk: s && s.fala && k === 0 ? f : o.talk };
            k++;
        });
    }
    // ENQUADRAMENTO (correção "boneco cortado na borda"): quem é personagem da cena (p1 e p2) fica inteiro dentro do quadro, com folga.
    // Se alguém sai pela borda, a câmera desliza para o lado; se o grupo não cabe, ela recua até caber. Não muda o desenho nem o tamanho
    // de quem já está dentro. O close de propósito (zoom rápido) e o 'por cima do ombro' com um personagem só ficam como estão.
    function enquadra(r, s) {
        if (!r || !r.cam || !r.actors || !s || typeof camera !== 'function')
            return;
        const close = s.camera === 'zoom_rapido', n = s.p2 && !close ? 2 : 1, A = r.actors.slice(0, n).filter((a) => a && a.o && a.h && !a._veic && !a._obj);
        if (!A.length || (s.camera === 'tras' && !s.p2) || r.actors.some((a) => a && a._veic))
            return; /* com veículo, a direção de arte já compôs (personagem de lado para o veículo aparecer) */
        const folga = close ? .02 : .05; // no close (zoom rápido) só o protagonista precisa caber
        for (let it = 0; it < 4; it++) {
            const VP = camera(r.cam);
            let x0 = 1e9, x1 = -1e9, topo = 1e9;
            for (const a of A) {
                const pe = project(VP, a.p), to = project(VP, [a.p[0], a.p[1] + a.h, a.p[2]]);
                if (!pe || !to)
                    return;
                const sh = pe[1] - to[1], meia = Math.max(.22 * sh, 1);
                x0 = Math.min(x0, pe[0] - meia);
                x1 = Math.max(x1, pe[0] + meia);
                topo = Math.min(topo, to[1] - .02 * sh);
            }
            const L = W * folga, Rr = W * (1 - folga), cabeTopo = topo >= H * .03;
            if (x0 >= L && x1 <= Rr && cabeTopo)
                return;
            const c = r.cam, dir = [c.at[0] - c.pos[0], c.at[1] - c.pos[1], c.at[2] - c.pos[2]], dist = Math.hypot(dir[0], dir[1], dir[2]) || 1;
            const larg = x1 - x0, cabe = larg <= Rr - L && cabeTopo;
            if (cabe) {
                const meio = (x0 + x1) / 2, desl = (meio - W / 2) / W * 2 * dist * Math.tan((c.fov || 40) * Math.PI / 360) * (W / H); // desliza para o lado (no plano da câmera)
                const lx = dir[2] / dist, lz = -dir[0] / dist;
                r.cam = { ...c, pos: [c.pos[0] - lx * desl, c.pos[1], c.pos[2] - lz * desl], at: [c.at[0] - lx * desl, c.at[1], c.at[2] - lz * desl] };
            }
            else {
                const k = Math.max(larg / (Rr - L), cabeTopo ? 1 : 1.12) * 1.04;
                r.cam = { ...c, pos: [c.at[0] - dir[0] * k, c.at[1] - dir[1] * k, c.at[2] - dir[2] * k] };
            } // recua até caber
        }
    }
    // PLACA DENTRO DO QUADRO (erro do vídeo: "ANO CASA 13" saía cortada na borda no plano perto): a placa do cenário é reduzida e deslocada até caber
    // inteira, com margem, e só depois a câmera final é usada.
    function cabePlaca(r) {
        const sg = r && r.signs && r.signs[0];
        if (!sg || !r.cam || typeof camera !== 'function')
            return;
        const marg = W * .04;
        let p = [...sg.p], w = sg.w, h = sg.h;
        for (let it = 0; it < 6; it++) {
            const VP = camera(r.cam), a = project(VP, [p[0] - w / 2, p[1], p[2]]), b = project(VP, [p[0] + w / 2, p[1], p[2]]);
            if (!a || !b)
                break;
            if (a[0] >= marg && b[0] <= W - marg)
                break;
            const larg = b[0] - a[0];
            if (larg > W - 2 * marg) {
                const k = (W - 2 * marg) / larg;
                w *= k;
                h *= k;
                continue;
            }
            const um = project(VP, [p[0] + 1, p[1], p[2]]), ppu = um ? um[0] - (a[0] + b[0]) / 2 : 0;
            if (Math.abs(ppu) < 1)
                break;
            const dpx = a[0] < marg ? marg - a[0] : (W - marg) - b[0];
            p[0] += dpx / ppu;
        }
        r.signs = [{ ...sg, p, w, h }, ...r.signs.slice(1)];
    }
    // ================= OS ESTILOS =================
    const cenaIdx = (f) => { let i = 0; while (i + 1 < N.length - 1 && f >= N[i + 1])
        i++; return i; };
    const ESTILOS = {
        palito: { id: 'palito', nome: 'Palito 2D em cenário 3D', corpo: 'palito', palavras: 3, desc: 'O estilo de sempre: boneco de cabeça branca grande no cenário 3D, câmera de cinema que troca de plano a cada 0,7 a 1,7 s (corte, chicote, zoom seco, fusão curta), legenda branca de 1 a 3 palavras.',
            roteiro: 'ESTILO "palito 2D em cenário 3D": narração rápida em terceira pessoa. Gancho (0 a 2 s): "Ele" faz uma coisa estranha, mostrada em ação, sem nome nem data. Reação (2 a 5 s): alguém duvida, ri ou se assusta. Virada curta ("Sabe por quê?") e então lugar, época e o problema; depois a explicação, com o objeto principal na tela. Frases curtas, uma ideia por frase. Cenas do gancho curtas (0,7 a 1,7 s); a explicação pode ter cenas de até 5 s.',
            transicao: i => i === 0 ? 'corte' : ['corte', 'chicote', 'zoomseco', 'fusao'][i % 4], legenda: t => legPalito(t) },
        cinema: { id: 'cinema', nome: 'História 2D de cinema', corpo: 'cinema', palavras: 4, desc: 'Ilustração 2D com traço fino e cor chapada, gente caricata desenhada à parte (cabeça grande, mandíbula pesada, olhos pequenos, nariz grande, barba em tiques, sombra chapada de um lado), câmera de cinema com viagens rápidas, luz quente contra sombra fria, grão de papel, sem vinheta, legenda amarela.',
            roteiro: 'ESTILO "história 2D de cinema": história REAL, contada no presente, em terceira pessoa, voz calma. A primeira frase é o paradoxo da história ("Ele passou dois anos plantando flores para uma esposa que não enxerga nenhuma"). O ano e o lugar entram numa frase só deles ("É 1803."). Depois, em ordem: quem são, o que queriam, o que deu errado, o que ele fez. Frases curtas (média de 8 palavras), sem piada e sem adjetivo de opinião. Um enquadramento novo a cada 1,5 a 2,5 s. Fatos conferidos.',
            transicao: i => i === 0 ? 'corte' : i % 3 === 1 ? 'chicote' : 'corte', legenda: (t, idade) => legCinema(t, idade),
            cena: (r, s, f, n) => { r.tinta = (r.tinta ?? EFEITOS.tinta) * .7; r.vinheta = 'rgba(0,0,0,0)'; r.borda3d = .4; r.hand = .01; empurra(r, .05 * clamp(f / Math.max(1, n))); },
            pos1: f => { filtro('saturate(1.1) contrast(1.05)'); tinge('#3b4ea8', .12, 'soft-light'); tinge('#ffb36a', .08, 'soft-light'); grao(f, .1); sujeira(f % 2, 60, '#fff'); } },
        blocos: { id: 'blocos', nome: 'História de blocos', corpo: 'bloco', palavras: 3, musica: 'leve', desc: 'Bonecos de bloco (desenhados em 2D) numa cidade de blocos, sol forte com sombra azulada, câmera baixa sempre avançando, cortes secos a cada 0,8 a 2,2 s, legenda em pílula preta com palavra-chave amarela.',
            roteiro: 'ESTILO "história de blocos": um narrador conta, sem rir, a regra absurda de uma cidade, e tudo é mostrado ao pé da letra. Molde: 1) "Nessa cidade, todo mundo ..." (o grupo fazendo a coisa); 2) a exceção ou a confirmação seca em duas palavras ("Menos eu.", "É lei."); 3) uma palavra de som em MAIÚSCULAS numa cena só dela; 4) a prova: a placa da cidade (use o campo placa com o nome da cidade) e exemplos, um por cena; 5) quem quebra a regra; 6) o castigo, que obedece à própria regra, terminando no rosto sério. Frases de 2 a 7 palavras, presente do indicativo, nenhuma piada explicada. Cenas de 0,8 a 2,2 s.',
            transicao: () => 'corte', legenda: t => legBlocos(t),
            cena: (r, s, f, n) => {
                const k = clamp(f / Math.max(1, n));
                abaixa(r, .62);
                empurra(r, .22 * k);
                agitaBlocos(r, s, f);
                r.sun = '#fff0c8';
                r.amb = '#7d93b8';
                r.sombraSol = .85;
                r.vinheta = 'rgba(5,7,15,.6)';
                r.hand = 0;
                r.tinta = (r.tinta ?? EFEITOS.tinta) * .55;
                humanos(r).forEach((a, i) => { if (a.o.walk == null && !a.draw)
                    a.o = { ...a.o, armL: [130, 560 + Math.sin((f + i * 5) / 4) * 40], armR: [470, 560 + Math.cos((f + i * 5) / 4) * 40] }; });
            },
            pos1: f => { filtro('saturate(1.18) contrast(1.06) brightness(.97)'); tinge('#2a4a8a', .1, 'soft-light'); } },
        pixel: { id: 'pixel', nome: 'Explicativo 3D em pixel', corpo: 'palito', palavras: 5, semVoz: true, musica: 'leve', desc: '"Como funciona X?": o objeto em 3D pixelado (paleta fixa e pontilhado), câmera que gira de parada em parada, painel fixo no topo, faixas e etiquetas em MAIÚSCULAS na batida da música. Ninguém fala.',
            roteiro: 'ESTILO "explicativo 3D em pixel" ("Como funciona X?"): NÃO há narração nem personagem: o OBJETO é o protagonista. O campo fala de cada cena é o TEXTO DA FAIXA, em MAIÚSCULAS, de 2 a 5 palavras. Cena 1: o título-pergunta ("COMO FUNCIONA X?") e, no campo placa, um número verdadeiro que impressiona. Cena 2: o objeto funcionando por fora, com uma onomatopeia ("CLIQUE!"). Depois 3 a 5 seções numeradas, cada uma com uma frase curta sobre UMA peça (pergunta ou afirmação: "O QUE FAZ GIRAR?", "DENTRO DO MOTOR"), e o objeto ou a peça como item da cena. Fecho: "TUDO JUNTO". Cenas de 1 a 2,5 s. Todo número verdadeiro.',
            transicao: i => i === 0 ? 'corte' : 'chicote',
            legenda: () => { },
            cena: (r, s, f, n) => {
                r.actors = [];
                r.signs = [];
                r.sky = ['#242842', '#2D3150'];
                r.fog = '#242842';
                r.fogDist = 30;
                r.back = [];
                r.tinta = .4;
                r.dof = 0;
                r.bloom = 0;
                r.hand = 0;
                r.particles = ['estrelas', f, 20];
                r.vinheta = 'rgba(0,0,0,0)';
                // câmera do guia 03: a peça ocupa ~75% da largura (pode passar das bordas só nas paradas de detalhe); cada parada muda BEM de escala,
                // de altura e de ângulo; dentro da parada a câmera quase não se mexe (deriva de poucos graus)
                const g = (r._grupos || [])[0];
                if (g && r.cam) {
                    const idx = Math.max(0, CENAS.indexOf(s)), P = [[1, .38, 0], [.82, .08, 1.9], [1.3, .85, 3.3], [.9, -.04, 4.6], [1.12, .55, .9]][idx % 5], fov = 38;
                    const tg = 2 * Math.tan(fov * Math.PI / 360), larg = Math.max(g.w, g.d || 0, .2), d = Math.max(larg / (.75 * tg * W / H), g.h / (.62 * tg)) * P[0]; // 75% da largura, sem passar de 62% da altura
                    const alvo = [g.cx, g.y0 + g.h * .5, g.cz], ang = P[2] + clamp(f / Math.max(1, n)) * .05;
                    r.cam = { ...r.cam, at: alvo, pos: [alvo[0] + Math.sin(ang) * d, alvo[1] + d * P[1], alvo[2] + Math.cos(ang) * d], fov };
                    r.near = [...(r.near || []), { m: 'cyl', p: [g.cx, g.y0 + .004, g.cz], s: [Math.max(g.w, .2) * 1.35, .008, Math.max(g.d || g.w, .2) * 1.35], c: '#0d1022', ink: 0 }];
                } // sombra 3D no chão: o objeto não flutua no vazio
                r.fx = (c, proj) => {
                    (r._grupos || []).slice(0, 3).forEach((gg, k) => {
                        const p = proj([gg.cx, gg.y0 + gg.h * .6, gg.cz]);
                        if (!p)
                            return;
                        const bx = k % 2 ? 640 : 90, by = 1240 + k * 120;
                        c.strokeStyle = '#F2F5F1';
                        c.lineWidth = 4;
                        c.beginPath();
                        c.moveTo(bx + 160, by + 30);
                        c.lineTo(p[0], p[1]);
                        c.stroke();
                        c.fillStyle = '#F2F5F1';
                        c.fillRect(p[0] - 9, p[1] - 9, 18, 18);
                        c.fillStyle = '#F3E6C8';
                        c.fillRect(bx, by, 330, 60);
                        c.fillStyle = ['#567FDB', '#B7525E', '#E2B66F'][k];
                        c.fillRect(bx, by, 16, 60);
                        c.font = '900 38px Georgia,serif';
                        c.fillStyle = '#2a1a1a';
                        c.textBaseline = 'middle';
                        c.fillText(String(gg.nm).toUpperCase().slice(0, 14), bx + 30, by + 32);
                    });
                };
            },
            pos1: (f, i, k) => {
                const s = CENAS[i];
                painelTopo(f, i, CENAS.length);
                if (!s)
                    return;
                const idade = f - N[i];
                if (i === 0) {
                    faixa(String(s.fala || '').toUpperCase(), H * .225, W * .92, 170, 76);
                    if (s.placa) {
                        x2.save();
                        x2.fillStyle = '#B7525E';
                        x2.fillRect(W * .195, H * .225 + 96, W * .61, 74);
                        x2.font = '900 40px Georgia,serif';
                        x2.fillStyle = '#F3E6C8';
                        x2.textAlign = 'center';
                        x2.textBaseline = 'middle';
                        const kk = encaixa(String(s.placa).toUpperCase(), W * .58);
                        x2.translate(W / 2, H * .225 + 133);
                        x2.scale(kk, kk);
                        x2.fillText(String(s.placa).toUpperCase(), 0, 0);
                        x2.restore();
                    }
                }
                else if (idade >= 3)
                    faixa(String(s.fala || '').toUpperCase(), H * .21, W * .7, 96, 66, i);
                else if (idade >= 2) {
                    x2.save();
                    x2.fillStyle = '#fff';
                    x2.fillRect(W * .15, H * .2 - 50, W * .7, 96);
                    x2.restore();
                }
            },
            pos2: () => pixeliza() },
        doc3d: { id: 'doc3d', nome: 'Documentário escuro (jogo PS2)', corpo: 'ps2', palavras: 3, musica: 'mis', desc: 'Reconstituição séria com cara de cena de jogo 3D de PlayStation 2: imagem em baixa resolução com serrilhado, cor de 15 bits com pontilhado, neblina cinza fechando o fundo, brilho estourado nas luzes, personagens 2D de polígonos chapados, faixas pretas de cutscene, local e data batidos à máquina e legenda branca na faixa de baixo.',
            roteiro: 'ESTILO "documentário escuro de jogo PS2": reconstituição séria de um fato real, contada como a cena de abertura de um jogo, no presente do indicativo, frases curtas e sem adjetivo de enfeite ("Uma casa vira empresa. O grupo cava. O dinheiro sai."). Abre dentro de uma cena, com LUGAR e DATA no campo placa da primeira cena (ex.: "Londres, 1888"). Ordem: lugar e data, quem (em ação), como (detalhe), o momento principal, o resultado com o número mais forte por último. Use pessoas genéricas (sem nome de pessoa real). Cenas de 2 a 6 s, à noite, na neblina ou em interiores escuros. Só fatos com fonte.',
            transicao: (i) => i === 0 ? 'corte' : 'dissolve',
            cena: (r, s, f, n) => {
                const k = clamp(f / Math.max(1, n)), a = r.cam ? r.cam.at : [0, 1, 0];
                r.signs = []; // a placa vira a etiqueta de lugar e data (não aparece duas vezes)
                r.sky = ['#2a2e33', '#14171b'];
                r.fog = '#262a2f';
                r.fogDist = 15;
                r.amb = '#3a3f4a';
                r.sun = '#6a6458';
                r.sombraSol = .75;
                r.bloom = .5;
                r.dof = 0;
                r.tinta = 0;
                r.borda3d = 0;
                r.hand = 0;
                r.vinheta = 'rgba(0,0,0,.55)';
                r.particles = null;
                r.rim = null;
                const quente = [a[0] - 1.3, 2.1, a[2] + .4], fria = [a[0] + 1.8, 2.6, a[2] - 2.2];
                r.lights = [{ p: quente, c: '#FFB060' }, { p: fria, c: '#8fb8d8' }];
                (r.glows || (r.glows = [])).push({ p: quente, r: .55, c: '#FFB060' }, { p: fria, r: .4, c: '#8fb8d8' });
                (r.near || (r.near = [])).push({ m: 'sph', p: quente, s: [.16, .16, .16], c: '#ffd9a0', glow: true }, { m: 'cyl', p: [quente[0], quente[1] / 2, quente[2]], s: [.05, quente[1], .05], c: '#202024' });
                if (r.cam)
                    r.cam = { ...r.cam, fov: 44 };
                empurra(r, .1 * k);
                orbita(r, (k - .5) * .06);
            },
            pos1: (f, i) => { filtro(`contrast(1.12) saturate(.78) sepia(.12) brightness(${(.9 * clamp(70 / brilhoMedio(), .35, 1.1)).toFixed(3)})`); ps2(); faixas(.085); const s = CENAS[i]; if (s && s.placa)
                etiquetaPS2(String(s.placa), f - N[i]); },
            legenda: t => legPS2(t) },
        realista: { id: 'realista', nome: '3D realista (pergunta)', corpo: 'render', palavras: 4, pbr: true, desc: 'Responde uma pergunta ("e se...?", "quanto...?") com cara de render de estúdio: personagens 2D pintados com volume (luz, sombra suave e olhos com reflexo, proporção adulta), materiais com brilho, sem contorno, fundo bem desfocado, câmera que nunca para e troca de assunto num chicote, legenda branca pequena a 78% da altura.',
            roteiro: 'ESTILO "3D realista que responde uma pergunta": UMA pergunta só ("E se você...", "Quanto pesa...", "O que acontece se..."), respondida com imagem. Começa na ação, sem apresentação. Uma ideia por frase, e cada frase tem um objeto na tela que a mostra. O número principal vai no campo placa da cena em que é falado. Narrador calmo e seco, sem pausa: 20 a 22 palavras a cada 8 s. Cenas de 0,7 a 1,5 s, alternando perto e longe. Diga "cerca de" quando for estimativa; todo número com fonte.',
            transicao: i => i === 0 ? 'corte' : 'chicote', legenda: t => legRealista(t),
            cena: (r, s, f, n) => { const k = clamp(f / Math.max(1, n)); r.tinta = 0; r.borda3d = .12; r.dof = 1.1; r.bloom = .2; r.vinheta = 'rgba(0,0,0,.28)'; r.hand = .01; r.sombraSol = .55; orbita(r, (k - .5) * .12); empurra(r, .1 * k); },
            pos1: f => { filtro('contrast(1.16) saturate(1.12)'); grao(f, .04); } },
        mapa: { id: 'mapa', nome: 'Documentário de mapa', corpo: 'palito', palavras: 3, musica: 'mis', desc: 'Mapa de papel antigo visto de cima, sem personagens e sem corte: a câmera chega no país e segura, o país ganha hachura a lápis, uma linha vermelha liga dois lugares, a data aparece no canto e o número falado vem numa tarja amarela.',
            roteiro: 'ESTILO "documentário de mapa": NÃO há personagem na tela, só o mapa (os campos de personagem, expressão e gesto são ignorados). Padrão: 1) onde e quando (país e ano); 2) o ponto de partida; 3) a virada, com uma data; 4) o caminho no mapa (de um país a outro) e um número (distância, área, tempo); 5) o resultado com o número principal. Frases curtas, no presente, UM fato por frase; narração calma (cerca de 150 palavras por minuto); cenas de 1,5 a 2,5 s. O campo placa de TODA cena diz o que o mapa mostra, neste formato: "País" ou "País > Outro país" (desenha a linha vermelha entre eles), e se quiser " · ANO" (ex.: "Portugal > Brasil · 1500"). Use nomes de países atuais em português. Todo número falado aparece escrito na tarja: escreva o número em algarismos na fala (ex.: "7 mil quilômetros") e confira cada número antes de escrever.',
            transicao: () => 'corte', legenda: () => { },
            cena: (r) => { r.actors = []; r.glows = []; r.particles = null; },
            pos1: (f, i) => desenhaMapa(f, i) },
    };
    // o que é NORMAL em cada estilo, para o coordenador não marcar o visual do estilo como erro nem pedir o que o estilo não tem
    const COORD = {
        cinema: 'Os personagens são ilustração 2D de traço fino, com cabeça grande, mandíbula larga, nariz grande, bochecha vermelha, barba em tiques e sombra chapada de um lado: esse é o visual certo, não é deformação. Legenda amarela.',
        blocos: 'Os personagens são bonecos de BLOCO (caixas com rosto simples), desenhados em 2D: esse é o visual certo, não é deformação nem objeto 3D. Legenda em pílula preta.',
        doc3d: 'Visual de jogo 3D de PlayStation 2 de propósito: baixa resolução com serrilhado, pontilhado na cor, neblina cinza, faixas pretas em cima e embaixo, local e data batidos à máquina e legenda branca na faixa de baixo. Os personagens são 2D de polígonos chapados (faces de luz e sombra, rosto simples): esse é o visual certo, não é deformação.',
        realista: 'Materiais com brilho, sem contorno, fundo bem desfocado e grão: esse é o visual certo. Os personagens são 2D pintados com volume (sem contorno, com luz e sombra suave), não o boneco palito.',
        pixel: 'NÃO há personagem nem narração: o OBJETO da explicação é o protagonista. Imagem pixelada com poucas cores, painel fixo no topo e faixas de texto em maiúsculas: esse é o visual certo. Não peça para adicionar personagem; julgue se o objeto certo aparece.',
        mapa: 'NÃO há personagem nem cenário 3D: cada cena é um MAPA de papel antigo visto de cima, com país destacado, linha vermelha, data no canto e tarja amarela com número. Não peça personagem nem objeto; julgue só se o mapa mostra os países e o número que a fala cita (isso vem do campo placa: "País > País · ANO").',
    };
    // ================= ESTILOS APRENDIDOS (botão "Aprender estilo") =================
    // A IA estuda os vídeos de referência e devolve uma FICHA; a ficha nunca vira código: ela só ajusta um estilo base nosso (cor, câmera, transições,
    // legenda, ritmo e roteiro), sempre dentro de limites. Assim um estilo aprendido não quebra o motor nem a regra de ser vivo 2D. O palito não muda.
    const HEX = /^#[0-9a-f]{6}$/i, num = (v, a, b, d) => { const x = Number(v); return isFinite(x) ? clamp(x, a, b) : d; };
    const cor = (v, d) => (typeof v === 'string' && HEX.test(v.trim()) ? v.trim() : d), txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
    const TRANS = ['corte', 'dissolve', 'chicote', 'zoomseco', 'fusao', 'clarao', 'zoom', 'varre'], BASES = ['palito', 'cinema', 'blocos', 'pixel', 'doc3d', 'realista', 'mapa'], CORPOS = ['palito', 'cinema', 'bloco', 'manequim', 'render', 'ps2'];
    function validaAprendido(j) {
        const p = [];
        if (!j || typeof j !== 'object')
            return { ficha: null, problemas: ['a resposta não é uma ficha de estilo'] };
        const base = BASES.includes(j.base) ? j.base : (p.push(`base "${j.base}" não existe; usei "cinema"`), 'cinema');
        const c = j.cor || {}, cm = j.camera || {}, ef = j.efeitos || {}, l = j.legenda || {}, B = ESTILOS[base];
        let tr = (Array.isArray(j.transicoes) ? j.transicoes : []).filter((t) => TRANS.includes(t)).slice(0, 4);
        if (!tr.length)
            tr = ['corte'];
        const ficha = {
            id: /^eu_[a-z0-9_]{2,40}$/.test(j.id || '') ? j.id : 'eu_' + (norm(j.nome || 'estilo').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'estilo'),
            nome: txt(j.nome, 40) || 'Meu estilo', desc: txt(j.desc, 220), base, corpo: CORPOS.includes(j.corpo) ? j.corpo : (B.corpo === 'caricatura' ? 'cinema' : B.corpo || 'palito'),
            cor: { contraste: num(c.contraste, .7, 1.5, 1), saturacao: num(c.saturacao, 0, 1.8, 1), brilho: num(c.brilho, .5, 1.4, 1), tinta: cor(c.tinta, null), tintaForca: num(c.tintaForca, 0, .4, .1), grao: num(c.grao, 0, .15, .03), vinheta: num(c.vinheta, 0, .8, .2), faixas: num(c.faixas, 0, .12, 0) },
            camera: { empurra: num(cm.empurra, 0, .4, .08), giro: num(cm.giro, 0, .3, 0), tremor: num(cm.tremor, 0, .05, .01), baixa: !!cm.baixa },
            efeitos: { tinta: num(ef.tinta, 0, 1.2, .7), dof: num(ef.dof, 0, 1.5, .4), bloom: num(ef.bloom, 0, 1, .3) },
            transicoes: tr, cena: num(j.ritmo && j.ritmo.cena, .6, 3, 1.4),
            legenda: { mostrar: l.mostrar !== false, y: num(l.y, .55, .88, .72), cor: cor(l.cor, '#ffffff'), contorno: cor(l.contorno, '#000000'), caixa: ['nenhuma', 'pilula', 'faixa'].includes(l.caixa) ? l.caixa : 'nenhuma', corCaixa: cor(l.corCaixa, '#0a0a0c'), destaque: cor(l.destaque, null), maiusculas: !!l.maiusculas, peso: Math.round(num(l.peso, 500, 900, 800) / 100) * 100, tamanho: Math.round(num(l.tamanho, 44, 90, 66)), palavras: Math.round(num(l.palavras, 1, 6, 3)) },
            capas: (Array.isArray(j.capas) ? j.capas : []).filter((x) => typeof x === 'string' && /^data:image\/(jpeg|png);base64,/.test(x) && x.length < 90000).slice(0, 4),
            musica: ['leve', 'mis', 'ten'].includes(j.musica) ? j.musica : null, roteiro: txt(j.roteiro, 1400), coord: txt(j.coord, 500), guia: String(j.guia || '').slice(0, 9000), referencias: (Array.isArray(j.referencias) ? j.referencias : []).map((x) => txt(x, 300)).slice(0, 8), quando: Date.now()
        };
        if (!ficha.roteiro)
            p.push('a ficha veio sem regras de roteiro');
        return { ficha, problemas: p };
    }
    function legGenerica(t, idade, L) {
        let s = L.maiusculas ? t.toUpperCase() : t;
        x2.save();
        x2.font = fonte(L.peso, L.tamanho);
        x2.textBaseline = 'middle';
        const ws = s.split(' '), sp = x2.measureText(' ').width, wd = ws.map(w => x2.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
        const k = Math.min(1, 940 / tot) * (.9 + .1 * clamp(idade / 4)), chave = L.destaque ? wd.indexOf(Math.max(...wd)) : -1, h = L.tamanho * 1.45;
        x2.translate(W / 2, H * L.y);
        x2.scale(k, k);
        if (L.caixa === 'pilula') {
            x2.fillStyle = L.corCaixa;
            x2.beginPath();
            x2.roundRect(-tot / 2 - 34, -h / 2, tot + 68, h, h * .35);
            x2.fill();
        }
        if (L.caixa === 'faixa') {
            x2.fillStyle = L.corCaixa;
            x2.fillRect(-W / k, -h / 2, 2 * W / k, h);
        }
        let x = -tot / 2;
        x2.lineJoin = 'round';
        ws.forEach((w, i) => { if (L.contorno && L.caixa === 'nenhuma') {
            x2.lineWidth = L.tamanho * .16;
            x2.strokeStyle = L.contorno;
            x2.strokeText(w, x, 2);
        } x2.fillStyle = i === chave ? L.destaque : L.cor; x2.fillText(w, x, 2); x += wd[i] + sp; });
        x2.restore();
    }
    function criaEstilo(F) {
        const B = ESTILOS[F.base], proprio = F.base !== 'mapa' && F.base !== 'pixel'; // mapa e pixel têm desenho próprio: só a legenda, o ritmo e o roteiro mudam
        return { id: F.id, nome: F.nome, desc: F.desc || ('Aprendido de ' + (F.referencias.length || 'alguns') + ' vídeo(s) de referência.'), palavras: F.legenda.palavras, musica: F.musica || B.musica, semVoz: B.semVoz,
            corpo: proprio ? F.corpo : B.corpo, aprendido: true, base: F.base,
            roteiro: `ESTILO "${F.nome}" (aprendido de vídeos de referência): ${F.roteiro} Cenas de cerca de ${F.cena.toFixed(1)} s.`,
            transicao: (i) => (i === 0 ? 'corte' : F.transicoes[i % F.transicoes.length]),
            cena: (r, s, f, n) => {
                if (B.cena)
                    B.cena(r, s, f, n);
                if (!proprio)
                    return;
                const k = clamp(f / Math.max(1, n));
                r.tinta = F.efeitos.tinta;
                r.dof = F.efeitos.dof;
                r.bloom = F.efeitos.bloom;
                r.hand = F.camera.tremor;
                if (F.camera.baixa)
                    abaixa(r, .7);
                if (F.camera.empurra)
                    empurra(r, F.camera.empurra * k);
                if (F.camera.giro)
                    orbita(r, (k - .5) * F.camera.giro);
            },
            pos1: (f, i, k) => { if (!proprio) {
                if (B.pos1)
                    B.pos1(f, i, k);
                return;
            } const c = F.cor; filtro(`contrast(${c.contraste}) saturate(${c.saturacao}) brightness(${c.brilho})`); if (c.tinta)
                tinge(c.tinta, c.tintaForca); if (c.grao)
                grao(f, c.grao); if (c.vinheta)
                vinheta(c.vinheta); if (c.faixas)
                faixas(c.faixas); },
            pos2: B.pos2, legenda: F.legenda.mostrar ? (t, idade) => legGenerica(t, idade, F.legenda) : () => { } };
    }
    const FICHAS = {};
    function registraAprendido(j, opc = {}) {
        const { ficha, problemas } = validaAprendido(j);
        if (!ficha)
            return { id: null, problemas };
        let id = ficha.id;
        if (BASES.includes(id))
            id = ficha.id = 'eu_' + id;
        FICHAS[id] = ficha;
        ESTILOS[id] = criaEstilo(ficha);
        COORD[id] = (COORD[ficha.base] || '') + (ficha.coord ? ' ' + ficha.coord : '');
        if (opc.salvar !== false)
            try {
                localStorage.setItem('ssc_estilos_aprendidos', JSON.stringify(Object.values(FICHAS)));
            }
            catch (e) {
                problemas.push('não consegui guardar o estilo neste aparelho');
            }
        return { id, problemas };
    }
    function apagaAprendido(id) { if (!FICHAS[id])
        return; delete FICHAS[id]; delete ESTILOS[id]; delete COORD[id]; if (window.ESTILO_ID === id)
        window.ESTILO_ID = 'palito'; try {
        localStorage.setItem('ssc_estilos_aprendidos', JSON.stringify(Object.values(FICHAS)));
    }
    catch (e) { /* nada */ } }
    try {
        for (const j of JSON.parse(localStorage.getItem('ssc_estilos_aprendidos') || '[]'))
            registraAprendido(j, { salvar: false });
    }
    catch (e) { /* nada guardado */ }
    const CATEGORIA = { palito: 'historias', cinema: 'historias', blocos: 'historias', doc3d: 'historias', realista: 'explicativos', pixel: 'explicativos', mapa: 'explicativos' };
    function atual() { return ESTILOS[window.ESTILO_ID] || ESTILOS.palito; }
    // material do 3D realista (sem desenho de contorno, com brilho) e volta ao padrão nos outros
    window.__PBR = false;
    // cena: o estilo ajusta luz, cor, câmera e personagens por último (depois de todas as outras regras)
    const _c = cenaDe;
    cenaDe = function (s, f, n) { const r = _c(s, f, n), E = atual(); window.__PBR = !!E.pbr; if (r && E.cena)
        E.cena(r, s, f, n); if (r && E.id !== 'mapa' && E.id !== 'pixel') {
        enquadra(r, s);
        cabePlaca(r);
    } return r; };
    window.ESTILOS = {
        lista: ESTILOS, atual, pos1(f) { const E = atual(); if (E.pos1) {
            const i = cenaIdx(f);
            E.pos1(f, i, clamp((f - N[i]) / Math.max(1, N[i + 1] - N[i])));
        } }, pos2(f) { const E = atual(); if (E.pos2)
            E.pos2(f); },
        legenda(t, idade, prog, f) { const E = atual(); if (E.legenda) {
            E.legenda(t, idade, prog, f);
            return true;
        } return false; },
        transicao(i, s) { return atual().transicao(i, s); }, palavras: () => atual().palavras, semVoz: () => !!atual().semVoz, musica: () => atual().musica || null,
        roteiroCtx: () => `\n\n${atual().roteiro}`, coordCtx: () => { const t = COORD[atual().id]; return t ? `\n- ESTILO DESTE VÍDEO: "${atual().nome}". ${t}` : ''; }, escolhe(id) { if (ESTILOS[id]) {
            window.ESTILO_ID = id;
            try {
                localStorage.setItem('ssc_estilo', id);
            }
            catch (e) { /* nada */ }
        } },
        desenhaBloco, desenhaManequim, caricatura, desenhaCinema,
        validaAprendido, registraAprendido, apagaAprendido, ficha: (id) => FICHAS[id] || null, aprendidos: () => Object.values(FICHAS), categoria: (id) => CATEGORIA[id] || (FICHAS[id] ? 'meus' : 'historias')
    };
    try {
        const g = localStorage.getItem('ssc_estilo');
        window.ESTILO_ID = g && ESTILOS[g] ? g : 'palito';
    }
    catch (e) {
        window.ESTILO_ID = 'palito';
    }
})();
