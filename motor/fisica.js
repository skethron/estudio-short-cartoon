"use strict";
// fisica.js — a animação obedece à física: gravidade (9,81 m/s²), quedas com quique, tombo de objetos altos (haste articulada),
// salto do personagem (parábola), inércia dos veículos (aceleração e frenagem constantes) e voo (avião, helicóptero, aves).
// Tudo é função pura do quadro (f), então o mesmo quadro sempre sai igual (o vídeo é gerado quadro a quadro).
(() => {
    const G = 9.81, FPS = 30, PI = Math.PI;
    // gravidade de cada mundo (m/s²): na Lua o salto sobe 6x mais e dura 6x mais; em Marte 2,6x
    const GRAV = { lua: 1.62, marte: 3.71, espaco: 0, sistema_solar: 0 };
    const gDe = (mundo) => (mundo && mundo in GRAV ? GRAV[mundo] : G);
    const lim = (t, a = 0, b = 1) => Math.max(a, Math.min(b, t)), suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    // ---- queda livre com quiques: y(t) = y0 + v0·t − g·t²/2; a cada choque a velocidade vira −e·v ----
    function queda(y0, t, o = {}) {
        const g = o.g || G, e = o.e ?? .38;
        let y = y0, vy = o.vy0 || 0, tt = Math.max(0, t), n = 0;
        for (;;) {
            const tc = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * y))) / g; // tempo até o chão
            if (tt < tc)
                return { y: Math.max(0, y + vy * tt - g * tt * tt / 2), vy: vy - g * tt, quiques: n, parado: false, tPrimeiro: n ? 0 : tc };
            const vimp = vy - g * tc;
            tt -= tc;
            y = 0;
            vy = -vimp * e;
            n++;
            if (vy < .35 || n >= 8)
                return { y: 0, vy: 0, quiques: n, parado: true };
        }
    }
    const tempoDeQueda = (h, g = G) => Math.sqrt(2 * Math.max(0, h) / g); // t = √(2h/g)
    // ---- objeto que cai girando: gira com velocidade angular constante no ar e assenta "deitado" (múltiplo de 90°) ----
    function giro(y0, t, w0 = 2.6, e = .38, g = G) {
        const Tq = tempoDeQueda(y0, g), alvo = Math.round(w0 * Tq / (PI / 2)) * (PI / 2), k = lim(t / (Tq + .22));
        return alvo * (k < 1 ? k * (2 - k) * .35 + k * .65 : 1);
    }
    // gira uma lista de peças em torno do ponto (cx, cy) no plano da câmera (eixo z)
    const giraZ = (L, a, cx, cy) => L.map((o) => { const dx = o.p[0] - cx, dy = o.p[1] - cy, c = Math.cos(a), s = Math.sin(a); return { ...o, p: [cx + dx * c - dy * s, cy + dx * s + dy * c, o.p[2]], rz: (o.rz || 0) + a }; });
    // ---- tombo de um objeto alto (torre, poste, árvore): haste presa no pé, θ'' = (3g/2L)·senθ; bate no chão e quica pouco ----
    function tombo(L, t, th0 = .1, g = G) {
        const k = 1.5 * g / Math.max(.2, L), dt = 1 / 480;
        let th = th0, w = 0, bateu = false;
        for (let s = 0; s < t; s += dt) {
            w += k * Math.sin(th) * dt;
            th += w * dt;
            if (th >= PI / 2 - .03) {
                th = PI / 2 - .03;
                if (!bateu) {
                    bateu = true;
                    w = -w * .22;
                }
                else
                    w = 0;
            }
        }
        return th;
    }
    // ---- salto: v0 = √(2·g·h), voo T = 2·v0/g ----
    // a velocidade de saída é a de um salto de h metros na Terra; a altura e a duração dependem da gravidade do mundo (Lua: 6x mais alto e mais longo)
    const salto = Object.assign((t, h = .55, g = G) => { const v0 = Math.sqrt(2 * G * h), T = 2 * v0 / g; return t > 0 && t < T ? v0 * t - g * t * t / 2 : 0; }, { duracao: (h = .55, g = G) => 2 * Math.sqrt(2 * G * h) / g });
    // ---- inércia de veículo de rua: chega frenando com desaceleração constante (s = d·(1−(1−k)²)), arranca com aceleração constante (s = d·k²) ----
    const chega = (k) => 1 - (1 - lim(k)) ** 2, arranca = (k) => lim(k) ** 2;
    // ---- voo ----
    const TIPO_AERO = (id) => /^(aviao_|helicoptero_)/.test(id || '');
    const PARADO = /\b(pousad\w*|empoleir\w*|dormi\w*|ninho|galho|cantou|cantando|cantar|parad\w*|comeu|bicou|bicando|sentad\w*|estacionad\w*|hangar|no chao|na pista parad\w*)\b/;
    const DECOLA = /\b(decol\w*|levantou voo|levantou o voo|subiu aos ceus|partiu do aeroporto)\b/, POUSA = /\b(aterris\w*|pousou|pouso|pousando|desceu na pista|chegou ao aeroporto)\b/;
    // trajetória por integração simples (dt = 1/48 s). Devolve posição relativa (x lateral, y altura, z profundidade), direção (±1) e arfagem (rad).
    function trilhaDecolagem(ts) {
        const a = 3.0, tr = 1.5, dt = 1 / 48;
        let x = 0, y = 0, v = 0, pitch = 0;
        for (let s = 0; s < ts; s += dt) {
            if (s < tr)
                v += a * dt;
            else
                v += .6 * dt;
            pitch = s < tr + .25 ? 0 : .30 * suave((s - tr - .25) / 1.1);
            x += v * Math.cos(pitch) * dt;
            y += v * Math.sin(pitch) * dt;
        }
        return { x, y, pitch };
    }
    const base_z = () => 0;
    function voo(info, fl, f, n, p0, hc, i = 0, bz = 0, vista = '') {
        const s = f / FPS, T = Math.max(.5, n / FPS), kf = lim(f / Math.max(1, n - 1));
        const aero = TIPO_AERO(info.id), heli = /^helicoptero_/.test(info.id || ''), ave = !aero && !info.inseto;
        const dir = (/\b(esquerda|para a esquerda)\b/.test(fl) && !/da esquerda/.test(fl)) ? -1 : (i % 2 ? -1 : 1);
        const largura = aero ? 3.2 : info.inseto ? 1 : 2.2;
        const ang = (aero || heli) ? angulo(fl, vista) : 'lado';
        if ((aero || heli) && ang !== 'lado' && !DECOLA.test(fl) && !POUSA.test(fl))
            return vooProfundo(ang, f, n, i, heli);
        if (aero && !heli) {
            const dec = DECOLA.test(fl), pou = POUSA.test(fl) && !dec;
            if (dec || pou) { // decola ou pousa: o pouso é a decolagem vista de trás no tempo
                const TT = 4.2, ts = (pou ? (1 - kf) : kf) * TT, r = trilhaDecolagem(ts), r1 = trilhaDecolagem(TT), esc = largura * 2 / Math.max(1, r1.x);
                return { x: -largura + r.x * esc, y: r.y * esc * 1.1, z: -7, dir: 1, pitch: r.pitch, voo: true, gear: r.y < .05, esc: .5 };
            }
            const k = kf, ond = Math.sin(2 * PI * s / 3.6 + i) * .06; // cruzeiro: velocidade constante, leve ondulação (fugóide)
            const dy = Math.cos(2 * PI * s / 3.6 + i) * .06 * 2 * PI / 3.6;
            return { x: dir * (-largura + 2 * largura * k), y: 3.3 + i * .5 + ond, z: -7 - i * .9, dir, pitch: Math.atan2(dy, 2 * largura / T) * 3, voo: true, esc: .5 };
        }
        if (heli) { // helicóptero: paira, acelera inclinando o nariz para baixo, depois cruza
            const a = 2.4, vmax = 3.2, tt = s, v = Math.min(a * tt, vmax), x = tt < vmax / a ? .5 * a * tt * tt : .5 * vmax * vmax / a + vmax * (tt - vmax / a);
            return { x: dir * (-largura * .8 + x), y: 2.8 + i * .5 + Math.sin(2 * PI * s / 2.2) * .04, z: -5 - i * .8, dir, pitch: -.14 * (v / vmax), voo: true, esc: .55 };
        }
        // ave: cruza o quadro em linha levemente ondulada (sobe na batida, perde altura ao planar), arfagem pela inclinação da trajetória; "pousou" = desce até o chão no fim
        const vx = dir * (largura * 1.4) / T, ph = i * 1.7, pou = POUSA.test(fl), ya = 2.0 + (i % 3) * .3, kd = pou ? suave((kf - .5) / .5) : 0;
        const x = dir * (-largura * .7 + largura * 1.4 * (pou ? 1 - (1 - kf) ** 2 : kf)) + (i * .35) * dir, y = (ya + Math.sin(2 * PI * s * .55 + ph) * .16 + Math.sin(2 * PI * s * 3.6 + ph) * .02) * (1 - kd);
        const dy = Math.cos(2 * PI * s * .55 + ph) * .16 * 2 * PI * .55 - (pou ? 1.6 * (kd > 0 && kd < 1 ? 1 : 0) : 0);
        return { x, y, z: -1.0 - (i % 3) * .5, dir, pitch: lim(Math.atan2(dy, Math.abs(vx)), -.5, .5), voo: kd < .98, bate: true, esc: info.inseto ? 3.6 : info.id === 'pombo' ? .3 : 3.2 };
    }
    // de que ângulo o veículo aparece: pedido explícito do item ("vista") ou o que a fala diz (vindo, indo embora, de lado)
    const ANG_FRENTE = /\b(de frente|vindo em direcao|vindo na direcao|veio em direcao|em direcao (a|à) camera|em direcao a nos|em nossa direcao|se aproxim\w*|aproximando|aproximou|chegando|de encontro|mergulh\w* em direcao)\b/, ANG_TRAS = /\b(de costas|de tras|a traseira|pela traseira|se afast\w*|afastando|indo embora|foi embora|partiu|sumiu (no|na|ao)|se distanci\w*)\b/, ANG_LADO = /\b(de lado|lateral|de perfil|em perfil|cruz\w*|passou voando|atravess\w*)\b/;
    const angulo = (fl, vista) => { const v = norm(vista || ''); if (v === 'frente' || v === 'tras' || v === 'lado')
        return v; if (ANG_LADO.test(fl) && !ANG_FRENTE.test(fl))
        return 'lado'; if (ANG_FRENTE.test(fl))
        return 'frente'; if (ANG_TRAS.test(fl))
        return 'tras'; return 'lado'; };
    // aeronave vindo para a câmera (frente) ou indo embora (traseira): anda em profundidade, o tamanho muda pela perspectiva; o ângulo é o do desenho (vistas.js)
    function vooProfundo(ang, f, n, i, heli) {
        const kf = lim(f / Math.max(1, n - 1)), s = f / FPS, e = ang === 'frente' ? 1 - (1 - kf) ** 1.6 : kf ** 1.6; // chega frenando / sai ganhando velocidade
        const z = ang === 'frente' ? -26 + 22 * e : -4 - 22 * e;
        return { x: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 1.1 + Math.sin(s * 1.3 + i) * .08, y: (heli ? 2.5 : 3.1) + i * .4 + Math.sin(2 * PI * s / 3.4 + i) * .05, z, dir: 1, pitch: 0, voo: true, esc: heli ? .55 : .5, vista: ang };
    }
    const pousado = (fl) => PARADO.test(fl) && !DECOLA.test(fl);
    window.FIS = { G, FPS, gDe, angulo, queda, tempoDeQueda, giro, giraZ, tombo, salto, chega, arranca, voo, pousado, PARADO, DECOLA, POUSA, suave, lim,
        FALL: /\b(caiu|cairam|cai|caindo|despencou|derrubou|derrubaram|soltou|largou|escapou|escorregou|jogou|atirou|lancou|tropecou em)\b/,
        PESADO: /\b(casa|predio|arvore|poste|muro|ponte|montanha|torre|castelo|mesa|cama|sofa|piano|geladeira|fogao|porta|banco|onibus|carro|aviao|navio|barco|helicoptero|caminhao|trem)\b/,
        POUSA3D: /\b(pous\w*|aterris\w*|desceu|descendo|chegou ao solo)\b/,
        DECOLA3D: /\b(decol\w*|lanc\w*|dispar\w*|subiu|subindo|partiu|ligou os motores)\b/,
        PULO: /\b(pul(ou|a|ando|aram|am)|salt(ou|a|ando|aram|am))\b/ };
    // ---- cenário: o personagem principal pula com gravidade real (wrapper mais externo da cadeia) ----
    const _c = cenaDe;
    cenaDe = function (s, f, n) {
        const r = _c(s, f, n);
        if (!r || !r.actors || !r.actors[0] || !s)
            return r;
        const fl = norm(s.fala || '');
        const g = gDe(s.mundo);
        if (g === 0 && r.actors[0].o) { // sem gravidade: o personagem flutua, balançando devagar
            const a = r.actors[0];
            a.p = [a.p[0], (a.p[1] || 0) + .55 + Math.sin(f / 16) * .09, a.p[2] + Math.sin(f / 23) * .04];
            a.o = { ...a.o, tilt: (a.o.tilt || 0) + Math.sin(f / 21) * .06, armL: [100, 640], armR: [500, 640] };
        }
        else if (FIS.PULO.test(fl) && !/\b(pulou (a|o) (cerca|muro|poca)|coracao pulou)\b/.test(fl) && r.actors[0].o && !r._salto) {
            r._salto = 1;
            const a = r.actors[0], T = salto.duracao(.55, g), f0 = Math.round(n * .22), t = (f - f0) / FPS, extra = salto(t, .55, g);
            a.p = [a.p[0], (a.p[1] || 0) + extra, a.p[2]];
            if (t > 0 && t < T)
                a.o = { ...a.o, armL: [56, 318], armR: [544, 318] };
        }
        return r;
    };
})();
