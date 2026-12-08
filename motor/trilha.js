"use strict";
// ===== Trilha: música e efeitos sintetizados no navegador =====
const SR = 48000;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ruidoBuf(ctx) { const b = ctx.createBuffer(1, SR * 2, SR), d = b.getChannelData(0), r = rng(7); for (let i = 0; i < d.length; i++)
    d[i] = r() * 2 - 1; return b; }
function nota(ctx, dest, tipo, f, t, dur, vol, o = {}) {
    if (dur < .03)
        return;
    const os = ctx.createOscillator(), g = ctx.createGain(), a = o.a ?? .01;
    os.type = tipo;
    os.frequency.setValueAtTime(f, t);
    if (o.f2)
        os.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dur, a + .02));
    if (o.lp) {
        const l = ctx.createBiquadFilter();
        l.type = 'lowpass';
        l.frequency.value = o.lp;
        os.connect(l);
        l.connect(g);
    }
    else
        os.connect(g);
    g.connect(dest);
    os.start(t);
    os.stop(t + dur + .05);
}
function sopro(ctx, dest, nb, t, dur, vol, tipo, f1, f2, q, att) {
    const s = ctx.createBufferSource();
    s.buffer = nb;
    s.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = tipo;
    fl.frequency.setValueAtTime(f1, t);
    if (f2)
        fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    fl.Q.value = q || 1;
    const g = ctx.createGain(), a = Math.min(att ?? .01, dur * .9);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl);
    fl.connect(g);
    g.connect(dest);
    s.start(t, 0);
    s.stop(t + dur + .05);
}
const ESC = { leve: [0, 2, 4, 7, 9], mis: [0, 3, 5, 7, 10], ten: [0, 3, 5, 6, 7, 10] }, PROG = [0, -4, 3, -2];
function musica(ctx, dest, segs) {
    const nb = ruidoBuf(ctx), r = rng(11);
    for (const { m, t0, t1 } of segs) {
        const bpm = m === 'ten' ? 126 : m === 'mis' ? 78 : 110, bt = 60 / bpm;
        let k = 0;
        for (let t = t0; t < t1 - .05; t += bt, k++) {
            const bar = Math.floor(k / 4), pr = PROG[bar % 4], root = 55 * Math.pow(2, pr / 12), room = t1 - t;
            if (m === 'leve') {
                nota(ctx, dest, 'triangle', root * (k % 4 === 2 ? 1.5 : 1), t, Math.min(bt * .9, room), .5, { lp: 700 });
                if (k % 2 === 0)
                    nota(ctx, dest, 'sine', 110, t, Math.min(.16, room), .3, { f2: 45 });
                const sc = ESC.leve[Math.floor(r() * 5)];
                nota(ctx, dest, 'triangle', 440 * Math.pow(2, (sc + pr) / 12), t + bt / 2, Math.min(.24, room - bt / 2), .2, { lp: 2500 });
                sopro(ctx, dest, nb, t + bt / 2, .04, .05, 'highpass', 7000, 0, 1, .002);
            }
            else if (m === 'mis') {
                if (k % 4 === 0) {
                    nota(ctx, dest, 'sine', root, t, Math.min(bt * 3.6, room), .5, { a: .25 });
                    nota(ctx, dest, 'sine', root * 1.5, t, Math.min(bt * 3.2, room), .18, { a: .4 });
                }
                if (k % 2 === 1 && r() < .55) {
                    const sc = ESC.mis[Math.floor(r() * 5)], f = 880 * Math.pow(2, (sc + pr) / 12);
                    nota(ctx, dest, 'sine', f, t, Math.min(1.2, room), .11);
                    nota(ctx, dest, 'sine', f * 2.76, t, Math.min(.7, room), .04);
                }
            }
            else {
                nota(ctx, dest, 'sawtooth', root * (k % 4 === 3 ? Math.pow(2, 1 / 12) : 1), t, Math.min(bt * .5, room), .35, { lp: 420 });
                nota(ctx, dest, 'sine', 120, t, Math.min(.18, room), .45, { f2: 42 });
                sopro(ctx, dest, nb, t + bt / 2, .05, .06, 'highpass', 6500, 0, 1, .002);
                if (k % 4 === 0)
                    nota(ctx, dest, 'triangle', root * 4, t + bt / 2, Math.min(.2, room - bt / 2), .12, { lp: 1800 });
            }
        }
    }
}
function efeito(ctx, dest, nb, k, t) {
    if (k === 'whoosh')
        sopro(ctx, dest, nb, t, .5, .6, 'bandpass', 400, 3200, 1.2, .2);
    else if (k === 'thud') {
        nota(ctx, dest, 'sine', 130, t, .3, 1, { f2: 42, a: .003 });
        sopro(ctx, dest, nb, t, .05, .3, 'lowpass', 900, 0, 1, .002);
    }
    else if (k === 'boom') {
        nota(ctx, dest, 'sine', 75, t, 1.1, 1, { f2: 28, a: .005 });
        sopro(ctx, dest, nb, t, .6, .5, 'lowpass', 500, 80, 1, .005);
    }
    else if (k === 'ding') {
        nota(ctx, dest, 'sine', 1318, t, .8, .6, { a: .004 });
        nota(ctx, dest, 'sine', 1976, t, .5, .25, { a: .004 });
    }
    else if (k === 'bell') {
        nota(ctx, dest, 'sine', 880, t, 1.3, .6, { a: .004 });
        nota(ctx, dest, 'sine', 2376, t, .9, .25, { a: .004 });
        nota(ctx, dest, 'sine', 1320, t, 1, .2, { a: .004 });
    }
    else if (k === 'pop')
        nota(ctx, dest, 'sine', 300, t, .12, .9, { f2: 950, a: .003 });
    else if (k === 'tick')
        sopro(ctx, dest, nb, t, .035, .7, 'bandpass', 3200, 0, 2, .002);
    else if (k === 'riser')
        sopro(ctx, dest, nb, t, .9, .5, 'bandpass', 300, 4200, 2, .8);
}
function paraMoods(cenas) {
    const fixo = window.ESTILOS && window.ESTILOS.musica();
    if (fixo)
        return cenas.map(() => fixo);
    const raw = cenas.map((s) => s.parado || s.mundo === 'noite' ? 'mis' : ['susto', 'bravo', 'surpresa'].includes(s.rosto) ? 'ten' : 'leve');
    return raw.map((m, i) => { const w = [raw[i - 1], m, raw[i + 1]].filter(Boolean), c = {}; w.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1] || (a[0] === m ? -1 : 1))[0][0]; });
}
function eventos(cenas, N) {
    const ev = [];
    let ult = -9;
    const add = (t, k) => { if (t - ult < .8)
        return; ev.push({ t, k }); ult = t; };
    cenas.forEach((s, i) => {
        const t = N[i] / 30, p = cenas[i - 1];
        if (s.parado && !(p && p.parado)) {
            ev.push({ t: Math.max(0, t - .7), k: 'riser' });
            ev.push({ t, k: 'boom' });
            ult = t;
        }
        else if (!s.parado && p && p.parado)
            add(t, 'whoosh');
        else if (s.placa)
            add(t, 'ding');
        else if (s.rosto === 'susto' || s.rosto === 'surpresa')
            add(t, 'pop');
        else if (s.rosto === 'bravo')
            add(t, 'thud');
        else if (s.rosto === 'euforia')
            add(t, 'bell');
        else if (i % 3 === 1 && s.camera !== 'fixo' && !s.parado)
            add(t, 'whoosh');
    });
    return ev;
}
function janelasRms(a, rel) {
    const h = 960, n = Math.floor(a.length / h), r = [];
    for (let i = 0; i < n; i++) {
        let s = 0;
        for (let k = 0; k < h; k++) {
            const v = a[i * h + k];
            s += v * v;
        }
        r.push(s / h);
    }
    const ord = [...r].sort((x, y) => x - y), p = ord[Math.floor(n * .95)] || 0, lim = Math.max(1e-8, p * rel), u = r.filter(x => x >= lim);
    return u.length ? Math.sqrt(u.reduce((s, x) => s + x, 0) / u.length) : 0;
}
const pico = (a) => { let p = 0; for (let i = 0; i < a.length; i += 3)
    p = Math.max(p, Math.abs(a[i])); return p; };
async function montaTrilha(o) {
    const total = Math.round(o.dur * SR);
    if (total < SR)
        return null;
    const novo = () => new OfflineAudioContext(1, total, SR);
    let voz = null, mus = null, sfx = null;
    if (o.voz) {
        const c = novo(), s = c.createBufferSource();
        s.buffer = o.voz;
        s.connect(c.destination);
        s.start(0);
        voz = (await c.startRendering()).getChannelData(0).slice();
        const p = pico(voz);
        if (p > 0) {
            const g = .85 / p;
            for (let i = 0; i < voz.length; i++)
                voz[i] *= g;
        }
    }
    if (o.musica && o.cenas.length) {
        const c = novo(), bus = c.createGain();
        bus.connect(c.destination);
        const md = paraMoods(o.cenas), segs = [];
        o.cenas.forEach((s, i) => { const t0 = o.N[i] / 30, t1 = o.N[i + 1] / 30, u = segs[segs.length - 1]; if (u && u.m === md[i])
            u.t1 = t1;
        else
            segs.push({ m: md[i], t0, t1 }); });
        musica(c, bus, segs);
        bus.gain.setValueAtTime(1, 0);
        const vi = viradaDe(o.cenas);
        if (vi > 0) {
            const tv = o.N[vi] / 30, fim = Math.min(o.dur - .2, tv + Math.max(1.3, (o.N[vi + 1] - o.N[vi]) / 30));
            bus.gain.setValueAtTime(1, Math.max(0, tv - .12));
            bus.gain.linearRampToValueAtTime(.0001, tv);
            bus.gain.setValueAtTime(.0001, fim);
            bus.gain.linearRampToValueAtTime(1, fim + .6);
        }
        let i = 0;
        while (i < o.cenas.length) {
            if (o.cenas[i].parado) {
                let j = i;
                while (j + 1 < o.cenas.length && o.cenas[j + 1].parado)
                    j++;
                const a = o.N[i] / 30, b = o.N[j + 1] / 30;
                bus.gain.setValueAtTime(1, Math.max(0, a - .01));
                bus.gain.linearRampToValueAtTime(.0001, a + .12);
                bus.gain.setValueAtTime(.0001, Math.max(a + .13, b - .05));
                bus.gain.linearRampToValueAtTime(1, b + .15);
                i = j + 1;
            }
            else
                i++;
        }
        mus = (await c.startRendering()).getChannelData(0).slice();
    }
    if (o.efeitos && o.cenas.length) {
        const c = novo(), nb = ruidoBuf(c), bus = c.createGain();
        bus.connect(c.destination);
        for (const e of eventos(o.cenas, o.N))
            efeito(c, bus, nb, e.k, e.t);
        sfx = (await c.startRendering()).getChannelData(0).slice();
    }
    const alvoM = voz ? janelasRms(voz, .08) * Math.pow(10, -17 / 20) : .1, alvoS = voz ? .85 * Math.pow(10, -6 / 20) : .5, out = new Float32Array(total);
    if (voz)
        out.set(voz);
    if (mus) {
        const r = janelasRms(mus, .05), g = r > 0 ? alvoM / r : 0;
        for (let i = 0; i < total; i++)
            out[i] += mus[i] * g;
    }
    if (sfx) {
        const p = pico(sfx), g = p > 0 ? alvoS / p : 0;
        for (let i = 0; i < total; i++)
            out[i] += sfx[i] * g;
    }
    loudnorm(out, SR, -14, -1.5);
    return out;
}
function paraWav(m) {
    const n = m.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    w(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, SR, true);
    v.setUint32(28, SR * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    w(36, 'data');
    v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++)
        v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, m[i])) * 32767, true);
    return new Blob([b], { type: 'audio/wav' });
}
// virada da história: a cena entre 35% e 85% do vídeo que começa com "só que", "de repente", "até que"... (senão, a 1ª surpresa nesse trecho)
function viradaDe(cenas) {
    if (!cenas || cenas.length < 6)
        return -1;
    const n = cenas.length, a = Math.floor(n * .35), b = Math.ceil(n * .85), t = (c) => String(c.fala || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    for (let i = a; i < b; i++)
        if (/^(so que|de repente|ate que|mas ai|mas entao|porem|mas de repente|foi quando|eis que)\b/.test(t(cenas[i])))
            return i;
    for (let i = a; i < b; i++)
        if (['susto', 'surpresa', 'chocado'].includes(cenas[i].rosto))
            return i;
    return -1;
}
// volume no padrão das redes: loudness integrada (ITU BS.1770, ponderação K, portas -70 LUFS e -10 LU) levada a alvo LUFS,
// com limitador de pico (olha 5 ms à frente, solta em 80 ms) para nunca passar de teto dBFS
function lufs(x, sr) {
    const n = x.length;
    const bq = (b0, b1, b2, a1, a2) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return (v) => { const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; }; };
    const f1 = bq(1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585), f2 = bq(1, -2, 1, -1.99004745483398, .99007225036621);
    const blo = Math.round(sr * .4), pas = Math.round(sr * .1), sq = new Float64Array(Math.floor(n / pas) + 1);
    for (let i = 0; i < n; i++) {
        const v = f2(f1(x[i]));
        sq[Math.floor(i / pas)] += v * v;
    }
    const L = [];
    for (let k = 0; k + 4 <= sq.length; k++) {
        const z = (sq[k] + sq[k + 1] + sq[k + 2] + sq[k + 3]) / blo;
        if (z > 0)
            L.push(z);
    }
    const lu = (z) => -.691 + 10 * Math.log10(z), g1 = L.filter(z => lu(z) > -70);
    if (!g1.length)
        return -99;
    const rel = lu(g1.reduce((a, b) => a + b, 0) / g1.length) - 10, g2 = g1.filter(z => lu(z) > rel);
    return lu(g2.reduce((a, b) => a + b, 0) / Math.max(1, g2.length));
}
function limita(x, sr, ganho, lim) {
    const n = x.length, la = Math.round(sr * .005), rel = Math.exp(-1 / (sr * .08)), req = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        const a = Math.abs(x[i] * ganho);
        req[i] = a > lim ? lim / a : 1;
    }
    const q = new Int32Array(n);
    let g = 1, h = 0, t = 0, pj = -1;
    for (let i = 0; i < n; i++) {
        const j = i + la < n ? i + la : n - 1;
        if (j > pj) {
            while (t > h && req[q[t - 1]] >= req[j])
                t--;
            q[t++] = j;
            pj = j;
        }
        while (q[h] < i)
            h++;
        const m = req[q[h]];
        g = m < g ? m : m + (g - m) * rel;
        x[i] = Math.max(-lim, Math.min(lim, x[i] * ganho * g));
    }
}
// volume no padrão das redes: loudness integrada (ITU BS.1770: ponderação K, portas -70 LUFS e -10 LU) levada ao alvo,
// com limitador de pico (olha 5 ms à frente, solta em 80 ms); mede de novo depois do limitador e corrige (até 6 passadas)
function loudnorm(x, sr, alvo, teto) {
    if (x.length < sr)
        return;
    const lim = Math.pow(10, teto / 20);
    for (let k = 0; k < 6; k++) {
        const I = lufs(x, sr);
        if (I < -90 || Math.abs(I - alvo) < .3)
            break;
        limita(x, sr, Math.pow(10, (alvo - I) / 20), lim);
    }
}
