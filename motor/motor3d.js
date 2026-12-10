"use strict";
// motor3d.js — cenário 3D em three.js (traço de desenho: tons chapados, sombra do sol, contorno preto)
// + personagens 2D em vetor, desenhados direto na tela (contorno sempre nítido).
// A cena é descrita por listas de peças {m:'box'|'cyl'|'cone'|'sph'|'roof', p, s, c, ry, rz, tex, rep, glow, ink, sombra}
const W = 1080, H = 1920, out = document.querySelector('canvas'), x2 = out.getContext('2d');
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const glc = mkc(W, H), tmp = mkc(W, H), AL = mkc(W, H), ax = AL.getContext('2d'), SL = mkc(W, H), sx = SL.getContext('2d');
const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const T3 = THREE;
const R3 = new T3.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
// celular: o sistema pode tirar a GPU do app (tela apagada, pouca memória). O three.js recompõe sozinho quando ela volta; o gravador espera por esta marca em vez de gravar quadros pretos.
glc.addEventListener('webglcontextlost', e => { e.preventDefault(); window.__glPerdido = true; }, false);
glc.addEventListener('webglcontextrestored', () => { window.__glPerdido = false; }, false);
R3.setPixelRatio(1);
R3.setSize(W, H, false);
R3.setClearColor(0x000000, 0);
R3.outputColorSpace = T3.SRGBColorSpace;
R3.toneMapping = T3.NoToneMapping;
R3.shadowMap.enabled = true;
R3.shadowMap.type = T3.PCFShadowMap;
const INK3 = new T3.Color('#150b10');
// ---------- geometrias de base (tamanho 1, centradas) ----------
function roofGeo() {
    const g = new T3.BufferGeometry(), s = .5, v = [], n = [], u = [];
    const tri = (a, b, c, nn, uv) => { for (const [p, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]]]) {
        v.push(...p);
        n.push(...nn);
        u.push(...t);
    } };
    const quad = (a, b, c, d, nn) => { tri(a, b, c, nn, [[0, 1], [1, 1], [1, 0]]); tri(a, c, d, nn, [[0, 1], [1, 0], [0, 0]]); };
    const A = [-s, -s, s], B = [s, -s, s], R = [0, s, s], a = [-s, -s, -s], b = [s, -s, -s], r = [0, s, -s], k = Math.SQRT1_2;
    tri(A, B, R, [0, 0, 1], [[0, 1], [1, 1], [.5, 0]]);
    tri(b, a, r, [0, 0, -1], [[0, 1], [1, 1], [.5, 0]]);
    quad(B, b, r, R, [k, k, 0]);
    quad(a, A, R, r, [-k, k, 0]);
    quad(a, b, B, A, [0, -1, 0]);
    g.setAttribute('position', new T3.Float32BufferAttribute(v, 3));
    g.setAttribute('normal', new T3.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(u, 2));
    return g;
}
// caixa de cantos arredondados (tamanho 1): cada vértice é puxado para a esfera de raio r do canto mais próximo
function caixaRedonda(r = .07, n = 4) {
    const g = new T3.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, v = new T3.Vector3(), c = new T3.Vector3(), m = .5 - r;
    for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i);
        c.set(Math.max(-m, Math.min(m, v.x)), Math.max(-m, Math.min(m, v.y)), Math.max(-m, Math.min(m, v.z)));
        const d = v.sub(c);
        if (d.lengthSq() < 1e-9)
            continue;
        d.normalize();
        N.setXYZ(i, d.x, d.y, d.z);
        P.setXYZ(i, c.x + d.x * r, c.y + d.y * r, c.z + d.z * r);
    }
    P.needsUpdate = N.needsUpdate = true;
    return g;
}
const GEO = { box: caixaRedonda(), cyl: new T3.CylinderGeometry(.5, .5, 1, 32, 1), cone: new T3.CylinderGeometry(.012, .5, 1, 32, 1),
    sph: new T3.SphereGeometry(.5, 32, 20), roof: roofGeo(), card: (() => { const g = new T3.PlaneGeometry(1, 1); g.translate(0, .5, 0); return g; })() };
GEO.boxReta = new T3.BoxGeometry(1, 1, 1);
// versões simples das formas redondas, para peças pequenas ou distantes na tela (menos triângulos, mesma silhueta nessa distância)
GEO.cylLo = new T3.CylinderGeometry(.5, .5, 1, 12, 1);
GEO.coneLo = new T3.CylinderGeometry(.012, .5, 1, 12, 1);
GEO.sphLo = new T3.SphereGeometry(.5, 14, 9);
// ---------- texturas pintadas por código (multiplicam a cor da peça) ----------
function pattern(kind) {
    const c = mkc(256, 256), g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 256);
    let s = 7;
    const R = () => (s = s * 16807 % 2147483647) / 2147483647, L = (a, b, x, y, w = 4, col = 'rgba(0,0,0,.25)') => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); }, E = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }, Q = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, ruido = (n, a) => { for (let i = 0; i < n; i++)
        Q(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 3, `rgba(${R() > .5 ? '0,0,0' : '255,255,255'},${a})`); };
    if (kind === 'planks')
        for (let i = 0; i < 4; i++) {
            const x = i * 64;
            Q(x, 0, 64, 256, `rgba(90,40,0,${R() * .16})`);
            for (let k = 0; k < 7; k++) {
                const a = x + 6 + R() * 52;
                g.strokeStyle = 'rgba(80,35,5,.2)';
                g.lineWidth = 1.5 + R() * 2;
                g.beginPath();
                g.moveTo(a, 0);
                g.bezierCurveTo(a + R() * 10 - 5, 80, a + R() * 10 - 5, 170, a, 256);
                g.stroke();
            }
            const y = R() * 230;
            L(x, y, x + 64, y, 4);
            E(x + 20 + R() * 24, R() * 240, 5, 11, 'rgba(70,30,0,.35)');
            L(x + 1, 0, x + 1, 256, 4, 'rgba(0,0,0,.38)');
            L(x + 5, 0, x + 5, 256, 2, 'rgba(255,255,255,.6)');
        }
    if (kind === 'brick') {
        Q(0, 0, 256, 256, '#e4dbd2');
        for (let j = 0; j < 4; j++)
            for (let i = -1; i < 3; i++) {
                const x = i * 128 + j % 2 * 64 + 4, y = j * 64 + 4;
                Q(x, y, 120, 56, `rgb(${232 + R() * 23},${212 + R() * 30},${200 + R() * 34})`);
                Q(x, y, 120, 6, 'rgba(255,255,255,.7)');
                Q(x, y + 49, 120, 7, 'rgba(0,0,0,.16)');
            }
        ruido(900, .1);
    }
    if (kind === 'tile') {
        for (let j = 0; j < 2; j++)
            for (let i = 0; i < 2; i++) {
                Q(i * 128, j * 128, 128, 128, `rgba(0,60,80,${R() * .09})`);
                Q(i * 128 + 8, j * 128 + 8, 112, 10, 'rgba(255,255,255,.7)');
            }
        for (const i of [0, 128, 256]) {
            L(i, 0, i, 256, 5);
            L(0, i, 256, i, 5);
        }
        ruido(300, .07);
    }
    if (kind === 'cobble') {
        Q(0, 0, 256, 256, '#c9c0b6');
        for (let j = 0; j < 5; j++)
            for (let i = -1; i < 6; i++) {
                const x = i * 51 + j % 2 * 25 + R() * 8, y = j * 51 + 25, rx = 22 + R() * 4, ry = 19 + R() * 4, t = 225 + R() * 30;
                E(x, y + 3, rx, ry, 'rgba(0,0,0,.3)');
                E(x, y, rx, ry, `rgb(${t},${t - 6},${t - 14})`);
                E(x - 5, y - 7, rx * .5, ry * .3, 'rgba(255,255,255,.6)');
            }
        ruido(700, .12);
    }
    if (kind === 'grass') {
        for (let i = 0; i < 26; i++)
            E(R() * 256, R() * 256, 18 + R() * 40, 12 + R() * 26, `rgba(${R() > .5 ? '30,80,0' : '255,255,190'},${.04 + R() * .06})`);
        ruido(800, .08);
        for (let i = 0; i < 900; i++) {
            const x = R() * 256, y = R() * 256, h = 6 + R() * 12;
            L(x, y, x + R() * 8 - 4, y - h, 2.5, R() > .45 ? `rgba(20,70,0,${.15 + R() * .25})` : 'rgba(255,255,200,.75)');
        }
    }
    if (kind === 'stone') {
        for (let j = 0; j < 3; j++) {
            const y = j * 85.3;
            let x = -R() * 70;
            while (x < 256) {
                const w = 76 + R() * 52;
                for (const dx of [0, 256]) {
                    Q(x + dx + 3, y + 3, w - 6, 80, `rgba(90,70,50,${R() * .2})`);
                    Q(x + dx + 3, y + 3, w - 6, 7, 'rgba(255,255,255,.65)');
                    L(x + dx, y, x + dx, y + 85, 5, 'rgba(40,25,15,.45)');
                }
                if (R() > .5)
                    L(x + R() * w, y + 10 + R() * 40, x + R() * w, y + 30 + R() * 40, 2, 'rgba(50,30,20,.45)');
                x += w;
            }
            L(0, y, 256, y, 5, 'rgba(40,25,15,.45)');
        }
        ruido(1500, .13);
    }
    if (kind === 'marble') {
        for (let i = 0; i < 9; i++) {
            let x = R() * 256, y = R() * 256;
            g.strokeStyle = `rgba(90,90,110,${.1 + R() * .2})`;
            g.lineWidth = 1 + R() * 3;
            g.beginPath();
            g.moveTo(x, y);
            for (let k = 0; k < 9; k++) {
                x += R() * 44 - 12;
                y += R() * 34 - 8;
                g.lineTo(x, y);
            }
            g.stroke();
        }
        ruido(500, .06);
        L(0, 1, 256, 1, 3, 'rgba(0,0,0,.2)');
        L(1, 0, 1, 256, 3, 'rgba(0,0,0,.2)');
    }
    if (kind === 'mosaic')
        for (let j = 0; j < 16; j++)
            for (let i = 0; i < 16; i++) {
                const b = i < 2 || i > 13 || j < 2 || j > 13, d = Math.abs(i - 7.5) + Math.abs(j - 7.5), col = b ? ((i + j) % 2 ? '#b5553a' : '#2f5f78') : (d < 4 ? '#c9904a' : '#f2e6cf');
                Q(i * 16 + 1, j * 16 + 1, 14, 14, col);
                Q(i * 16 + 1, j * 16 + 1, 14, 3, 'rgba(255,255,255,.35)');
                if (R() > .7)
                    Q(i * 16 + 1, j * 16 + 1, 14, 14, 'rgba(0,0,0,.1)');
            }
    if (kind === 'plaster') {
        for (let i = 0; i < 60; i++)
            E(R() * 256, R() * 256, 8 + R() * 30, 6 + R() * 20, `rgba(${R() > .5 ? '120,80,40' : '255,255,255'},${.03 + R() * .07})`);
        ruido(2200, .09);
    }
    if (kind === 'straw')
        for (let i = 0; i < 500; i++) {
            const x = R() * 256, y = R() * 256, a = R() * 3.14;
            L(x, y, x + Math.cos(a) * 30, y + Math.sin(a) * 9, 2.5, R() > .5 ? 'rgba(120,80,0,.35)' : 'rgba(255,245,180,.8)');
        }
    if (kind === 'roof')
        for (let j = 0; j < 6; j++)
            for (let i = -1; i < 7; i++) {
                const x = i * 42.7 + j % 2 * 21, y = j * 42.7;
                E(x + 21, y + 30, 22, 17, 'rgba(0,0,0,.25)');
                E(x + 21, y + 25, 20, 16, `rgb(255,${228 + R() * 20},${220 + R() * 20})`);
                E(x + 17, y + 18, 9, 5, 'rgba(255,255,255,.7)');
            }
    if (kind === 'water')
        for (let i = 0; i < 70; i++) {
            const x = R() * 256, y = R() * 256, w = 14 + R() * 34;
            g.strokeStyle = R() > .5 ? 'rgba(255,255,255,.85)' : 'rgba(0,40,90,.3)';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(x, y);
            g.quadraticCurveTo(x + w / 2, y - 7, x + w, y);
            g.stroke();
        }
    return c;
}
const TEXSRC = {}, texDe = (k, rep) => {
    const key = k + '|' + rep;
    if (TEXSRC[key])
        return TEXSRC[key];
    let base = TEXSRC[k];
    if (!base) {
        base = new T3.CanvasTexture(pattern(k));
        base.colorSpace = T3.SRGBColorSpace;
        base.wrapS = base.wrapT = T3.RepeatWrapping;
        base.anisotropy = 4;
        TEXSRC[k] = base;
    }
    const t = base.clone();
    const r = typeof rep === 'number' ? [rep, rep] : rep || [1, 1];
    t.repeat.set(r[0], r[1]);
    t.needsUpdate = true;
    return TEXSRC[key] = t;
};
// ---------- materiais: tons de desenho animado (3 faixas) + luz de borda ----------
const RAMPA = (() => { const d = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]), t = new T3.DataTexture(d, 3, 1); t.minFilter = t.magFilter = T3.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
const BORDA = { c: { value: new T3.Color('#fff2c0') }, k: { value: .22 } };
function toon(cor, map, tex = '') {
    if (window.__PBR) {
        const fosco = /stone|planks|brick|grass|dirt|sand|plaster|wood|bark|cloth|fabric|asphalt|tile|roof|leaf/.test(tex), liso = /metal|glass|chrome|water|marble/.test(tex); // madeira, pedra, tecido: foscos; pintura lisa: acetinada; metal e vidro: polidos
        return new T3.MeshStandardMaterial({ color: cor, map: map || null, roughness: fosco ? .82 : liso ? .18 : .38, metalness: /metal|chrome/.test(tex) ? .85 : 0, envMapIntensity: fosco ? .5 : 1 });
    } // estilo 3D realista: material com brilho, sem degraus de desenho
    const m = new T3.MeshToonMaterial({ color: cor, map: map || null, gradientMap: RAMPA });
    m.onBeforeCompile = (sh) => {
        sh.uniforms.uBorda = BORDA.c;
        sh.uniforms.uBordaK = BORDA.k;
        sh.fragmentShader = 'uniform vec3 uBorda;uniform float uBordaK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float fr=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);outgoingLight+=uBorda*uBordaK*smoothstep(.55,.95,fr)*diffuseColor.rgb;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'toonBorda';
    return m;
}
// 'perto' (peças da lista near): ganham do fundo quando estão no mesmo plano, como no motor antigo, em que o chão de perto cobria o fundo
const MAT = {}, matDe = (o, perto, inst = false) => {
    const tex = o.tex || '', rep = o.rep == null ? '' : String(o.rep), cc = inst ? '#ffffff' : o.c, key = cc + '|' + tex + '|' + rep + '|' + (o.glow ? 1 : 0) + '|' + (o.brilho || 0) + (perto ? '|n' : '') + (window.__PBR ? '|pbr' : '');
    if (MAT[key])
        return MAT[key];
    const map = tex ? texDe(tex, o.rep) : null;
    const m = o.glow ? new T3.MeshBasicMaterial({ color: cc, map }) : toon(cc, map, tex);
    if (o.brilho && !o.glow)
        m.emissive = new T3.Color(o.c).multiplyScalar(o.brilho);
    if (perto) {
        m.polygonOffset = true;
        m.polygonOffsetFactor = -2;
        m.polygonOffsetUnits = -8;
    }
    return MAT[key] = m;
};
const TINTA = new T3.MeshBasicMaterial({ color: INK3, side: T3.BackSide });
// ---------- luzes ----------
const LUZ = new T3.Group(), HEMI = new T3.HemisphereLight(0xffffff, 0x444444, 1), SOL = new T3.DirectionalLight(0xffffff, 1), PONTOS = [0, 1, 2, 3].map(() => new T3.PointLight(0, 0, 5.5, 1.6));
SOL.castShadow = true;
SOL.shadow.mapSize.set(2048, 2048);
Object.assign(SOL.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 60 });
SOL.shadow.bias = -.0006;
SOL.shadow.normalBias = .03;
SOL.shadow.radius = 3;
LUZ.add(HEMI, SOL, SOL.target, ...PONTOS);
const DIR_SOL = new T3.Vector3(.45, .77, .45).normalize();
// ---------- camadas (cada uma com seu conjunto de peças reaproveitadas) ----------
function camada() { const sc = new T3.Scene(), pool = []; sc.fog = new T3.Fog(0, 8, 60); return { sc, pool, n: 0, tot: 0, lotes: new Map() }; }
const CAM = { main: camada(), over: camada(), front: camada() }, CAM3 = new T3.PerspectiveCamera(40, W / H, .1, 200);
function peca(L) {
    let it = L.pool[L.n];
    if (!it) {
        const m = new T3.Mesh(GEO.box, TINTA), h = new T3.Mesh(GEO.box, TINTA);
        m.matrixAutoUpdate = h.matrixAutoUpdate = false;
        h.renderOrder = -1;
        L.sc.add(m, h);
        it = L.pool[L.n] = { m, h };
    }
    L.n++;
    return it;
}
const _e = new T3.Euler(0, 0, 0, 'YZX'), _q = new T3.Quaternion(), _p = new T3.Vector3(), _s = new T3.Vector3();
function poe(mesh, o, k) { _e.set(0, o.ry || 0, o.rz || 0, 'YZX'); _q.setFromEuler(_e); _p.set(o.p[0], o.p[1], o.p[2]); _s.set(o.s[0] + k, o.s[1] + k, o.s[2] + k); mesh.matrix.compose(_p, _q, _s); mesh.matrixWorldNeedsUpdate = true; }
// ---------- LOTES (instancing): peças com a mesma forma e o mesmo material são desenhadas numa chamada só (a cor vem de cada instância) ----------
// Antes cada peça era 2 malhas (peça + contorno): uma cena de cidade fazia mais de 1.000 chamadas por quadro. Agora faz algumas dezenas.
const CORES3 = new Map(), _M = new T3.Matrix4(), FRUSTO = new T3.Frustum(), _PV = new T3.Matrix4(), _ESF = new T3.Sphere();
let LOD_K = 1;
const cor3 = (h) => { let c = CORES3.get(h); if (!c) {
    c = new T3.Color(h);
    CORES3.set(h, c);
} return c; };
function lote(L, key, geo, mat, cast, recv, ordem, comCor) {
    let b = L.lotes.get(key);
    if (!b) {
        b = { n: 0, cap: 0, mesh: null, comCor };
        L.lotes.set(key, b);
    }
    if (b.n >= b.cap) {
        const cap = Math.max(64, b.cap * 2), im = new T3.InstancedMesh(geo, mat, cap), old = b.mesh;
        im.instanceMatrix.setUsage(T3.DynamicDrawUsage);
        if (comCor) {
            im.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
            im.instanceColor.setUsage(T3.DynamicDrawUsage);
        }
        im.frustumCulled = false;
        im.castShadow = cast;
        im.receiveShadow = recv;
        im.renderOrder = ordem;
        im.matrixAutoUpdate = false;
        if (old) {
            im.instanceMatrix.array.set(old.instanceMatrix.array.subarray(0, b.n * 16));
            if (comCor)
                im.instanceColor.array.set(old.instanceColor.array.subarray(0, b.n * 3));
            L.sc.remove(old);
            old.dispose();
        }
        L.sc.add(im);
        b.mesh = im;
        b.cap = cap;
    }
    return b;
}
function poeLote(b, o, k) { const i = b.n++; _e.set(0, o.ry || 0, o.rz || 0, 'YZX'); _q.setFromEuler(_e); _p.set(o.p[0], o.p[1], o.p[2]); _s.set(o.s[0] + k, o.s[1] + k, o.s[2] + k); _M.compose(_p, _q, _s); _M.toArray(b.mesh.instanceMatrix.array, i * 16); return i; }
const LOD_PX = 34, LOD_DE = { cyl: 'cylLo', cone: 'coneLo', sph: 'sphLo', box: 'boxReta' };
function solid(L, o, cam, perto) {
    const [x, y, z] = o.p;
    L.tot++;
    let nome = o.m && GEO[o.m] ? o.m : 'box';
    const fina = Math.min(o.s[0], o.s[1], o.s[2]) < .035;
    if (nome === 'box' && fina)
        nome = 'boxReta';
    const dist = Math.hypot(x - cam.pos[0], y - cam.pos[1], z - cam.pos[2]), pxr = Math.max(o.s[0], o.s[1], o.s[2]) * .5 / Math.max(.2, dist) * LOD_K;
    if (pxr < LOD_PX && LOD_DE[nome])
        nome = LOD_DE[nome]; // pequena ou longe: forma simples
    const g = GEO[nome], k = o.ink ?? Math.min(.085, .0044 * dist), cast = !!(o.sombra ?? (!o.glow && !fina && o.s[1] < 12 && Math.abs(z - cam.at[2]) < 20 && Math.abs(x - cam.at[0]) < 14)), recv = !o.glow;
    if (o.brilho && !o.glow) { // brilho próprio (emissivo por cor): fora do lote
        const it = peca(L);
        it.m.geometry = g;
        it.m.material = matDe(o, perto);
        it.m.visible = true;
        poe(it.m, o, 0);
        it.m.castShadow = cast;
        it.m.receiveShadow = recv;
        if (k > 0) {
            it.h.geometry = g;
            it.h.visible = true;
            poe(it.h, o, k);
        }
        else
            it.h.visible = false;
        it.h.castShadow = false;
        return;
    }
    // peça que não projeta sombra e está fora do quadro: nem entra no lote (o three.js fazia isso sozinho antes; lote não tem esse descarte)
    _ESF.center.set(x, y, z);
    _ESF.radius = .5 * Math.hypot(o.s[0], o.s[1], o.s[2]) + k + .02 + (cast ? 5 : 0);
    if (!FRUSTO.intersectsSphere(_ESF))
        return; // quem projeta sombra fica numa faixa de 5 m em volta do quadro
    const mat = matDe(o, perto, true), b = lote(L, 'P|' + g.uuid + '|' + mat.uuid + '|' + (cast ? 1 : 0) + (recv ? 1 : 0), g, mat, cast, recv, 0, true), i = poeLote(b, o, 0), c = cor3(o.c), ca = b.mesh.instanceColor.array;
    ca[i * 3] = c.r;
    ca[i * 3 + 1] = c.g;
    ca[i * 3 + 2] = c.b;
    if (k > 0) {
        const h = lote(L, 'H|' + g.uuid, g, TINTA, false, false, -1, false);
        poeLote(h, o, k);
    }
}
const signTex = new Map(), signMat = (img) => {
    let m = signTex.get(img);
    if (!m) {
        const t = new T3.CanvasTexture(img);
        t.colorSpace = T3.SRGBColorSpace;
        t.anisotropy = 4;
        m = new T3.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .05, side: T3.DoubleSide });
        signTex.set(img, m);
    }
    return m;
};
function sign(L, s) {
    L.tot++;
    const it = peca(L);
    it.m.geometry = GEO.card;
    it.m.material = signMat(s.img);
    it.m.visible = true;
    it.m.castShadow = false;
    it.m.receiveShadow = false;
    poe(it.m, { p: s.p, s: [s.w, s.h, 1], ry: s.ry || 0 }, 0);
    it.h.visible = false;
}
function fecha(L) {
    for (let i = L.n; i < L.pool.length; i++) {
        L.pool[i].m.visible = false;
        L.pool[i].h.visible = false;
    }
    for (const b of L.lotes.values()) {
        if (!b.mesh)
            continue;
        b.mesh.count = b.n;
        b.mesh.visible = b.n > 0;
        if (b.n) {
            b.mesh.instanceMatrix.needsUpdate = true;
            if (b.comCor)
                b.mesh.instanceColor.needsUpdate = true;
        }
    }
}
// ---------- pós-processamento na GPU: contorno de tinta pela profundidade + desfoque de profundidade (DOF) ----------
// EFEITOS: liga/desliga e intensidade (a cena pode trocar: S.dof, S.tinta)
const EFEITOS = { tinta: .9, dof: .42, raio: 8, bloom: .5 };
const POS = (() => {
    const dt = new T3.DepthTexture(W, H);
    dt.type = T3.UnsignedIntType;
    const rt = new T3.WebGLRenderTarget(W, H, { samples: 4, depthTexture: dt, depthBuffer: true });
    rt.texture.colorSpace = T3.SRGBColorSpace;
    const mat = new T3.ShaderMaterial({ transparent: false, depthTest: false, depthWrite: false,
        uniforms: { cine: { value: 0 }, expo: { value: 1 }, tCor: { value: rt.texture }, tProf: { value: dt }, px: { value: new T3.Vector2(1 / W, 1 / H) }, foco: { value: 5 }, abert: { value: .6 }, raio: { value: 10 }, tinta: { value: .9 }, bloom: { value: .5 }, corTinta: { value: new T3.Color('#150b10') }, near: { value: .1 }, far: { value: 200 } },
        vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `uniform sampler2D tCor,tProf;uniform vec2 px;uniform float cine,expo,foco,abert,raio,tinta,bloom,near,far;uniform vec3 corTinta;varying vec2 vUv;
vec3 aces(vec3 x){x*=expo;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}   // curva de cor de cinema (ACES): realces suaves, sem estourar
float lin(float d){return near*far/(far-d*(far-near));}
float zEm(vec2 u){return lin(texture2D(tProf,u).x);}
float cocDe(float z){return clamp(abs(z-foco)/max(z,.001)*abert,0.,1.);}
void main(){float z=zEm(vUv),coc=cocDe(z),r=coc*raio;vec4 cor=texture2D(tCor,vUv);
 if(r>.6){vec4 soma=cor;float pw=1.;
  for(int i=0;i<28;i++){float fi=float(i)+.5,ang=fi*2.39996,rr=sqrt(fi/28.)*r;vec2 o=vec2(cos(ang),sin(ang))*rr*px;
   float zs=zEm(vUv+o),w=zs<z-.05?cocDe(zs):1.;soma+=texture2D(tCor,vUv+o)*w;pw+=w;}
  cor=soma/pw;}
 // brilho (bloom): só o que passa do branco (luzes acesas, janelas, fogo, sol nas nuvens) espalha um halo suave
 if(bloom>0.){vec3 bl=vec3(0.);for(int i=0;i<16;i++){float fi=float(i)+.5,ang=fi*2.39996,rr=(4.+sqrt(fi/16.)*26.);vec2 o=vec2(cos(ang),sin(ang))*rr*px;
   vec4 c=texture2D(tCor,vUv+o);float l=dot(c.rgb,vec3(.2126,.7152,.0722));bl+=c.rgb*smoothstep(.85,1.25,l);}
  cor.rgb+=bl/16.*bloom*1.6;cor.a=max(cor.a,min(1.,dot(bl/16.*bloom*1.6,vec3(.33))));}
 if(cine>.5&&cor.a>.0001){vec3 c=cor.rgb/cor.a;cor.rgb=aces(c)*cor.a;}
 vec2 d=px*1.5;float zl=zEm(vUv-vec2(d.x,0.)),zr=zEm(vUv+vec2(d.x,0.)),zu=zEm(vUv+vec2(0.,d.y)),zd=zEm(vUv-vec2(0.,d.y));
 float zm=min(z,min(min(zl,zr),min(zu,zd))),e=max(max(abs(zl-z),abs(zr-z)),max(abs(zu-z),abs(zd-z)))/max(zm,.001);
 float ink=smoothstep(.05,.11,e)*tinta*(1.-smoothstep(18.,38.,zm))*(1.-coc*.85);
 cor=cor*(1.-ink)+vec4(corTinta*ink,ink);
 gl_FragColor=vec4(cor.rgb/max(cor.a,.0001),cor.a);
 #include <colorspace_fragment>
 gl_FragColor.rgb*=gl_FragColor.a;
}` });
    const cena = new T3.Scene(), q = new T3.Mesh(new T3.PlaneGeometry(2, 2), mat);
    q.frustumCulled = false;
    cena.add(q);
    return { rt, mat, cena, cam: new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
})();
// matriz câmera·projeção no mesmo formato de antes (coluna por coluna), para projetar pontos 3D na tela
const VPm = new T3.Matrix4();
function camera(c) {
    CAM3.fov = c.fov || 40;
    CAM3.near = c.near || .1;
    PROJ_MIN = Math.min(.05, CAM3.near * .5);
    CAM3.updateProjectionMatrix();
    CAM3.position.set(...c.pos);
    CAM3.up.set(0, 1, 0);
    CAM3.lookAt(c.at[0], c.at[1], c.at[2]);
    CAM3.updateMatrixWorld(true);
    VPm.multiplyMatrices(CAM3.projectionMatrix, CAM3.matrixWorldInverse);
    return Float32Array.from(VPm.elements);
}
let PROJ_MIN = .05;
function project(M, p) { const [x, y, w] = [0, 1, 3].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]); return w > PROJ_MIN ? [(x / w + 1) * W / 2, (1 - y / w) * H / 2, w] : null; }
const lum = (h) => { const [r, g, b] = rgb(h.length > 7 ? h.slice(0, 7) : h); return .3 * r + .59 * g + .11 * b; };
function luzes(S, cam) {
    const amb = new T3.Color(S.amb || '#8a8a96'), sol = new T3.Color(S.sun || '#8c8878');
    HEMI.color.copy(amb).lerp(new T3.Color(S.sky[0]), .18);
    HEMI.groundColor.copy(amb).multiplyScalar(.62);
    HEMI.intensity = Math.PI * 1.2;
    SOL.color.copy(sol);
    SOL.intensity = Math.PI * 1.95;
    const c = [cam.at[0], 0, cam.at[2] - 2];
    SOL.target.position.set(...c);
    SOL.position.set(c[0] + DIR_SOL.x * 24, DIR_SOL.y * 24, c[2] + DIR_SOL.z * 24);
    SOL.shadow.intensity = S.sombraSol ?? .7;
    PONTOS.forEach((P, i) => { const l = (S.lights || [])[i]; if (l) {
        P.position.set(...l.p);
        P.color.set(l.c);
        P.intensity = Math.PI * 2.6;
    }
    else
        P.intensity = 0; });
    const rim = S.rim || { c: '#fff2c0' };
    BORDA.c.value.set(rim.c);
    BORDA.k.value = S.borda3d ?? .26;
}
// ---------- personagem 2D encaixado no ponto 3D ----------
function actorMatrix(VP, cam, a) {
    const feet = project(VP, a.p), top = project(VP, [a.p[0], a.p[1] + a.h, a.p[2]]);
    const fx = cam.at[0] - cam.pos[0], fz = cam.at[2] - cam.pos[2], l = Math.hypot(fx, fz), r = project(VP, [a.p[0] - fz / l * a.h * .5, a.p[1], a.p[2] + fx / l * a.h * .5]);
    if (!feet || !top || !r)
        return null;
    const yx = (feet[0] - top[0]) / 1000, yy = (feet[1] - top[1]) / 1000, s = a.flip ? -1 : 1, xx = (r[0] - feet[0]) / 500 * s, xy = (r[1] - feet[1]) / 500 * s;
    return { T: [xx, xy, yx, yy, feet[0] - xx * 300 - yx * 975, feet[1] - xy * 300 - yy * 975], feet, u: Math.hypot(xx, xy) };
}
// sombra projetada do personagem no chão, na direção oposta ao sol (pés fixos, cabeça deitada no chão)
function sombraMatrix(VP, cam, a, S) {
    if (S.sombraAtor === false || a.shadow === false)
        return null;
    const d = S.solDir || [DIR_SOL.x, DIR_SOL.y, DIR_SOL.z], k = Math.min(1.1, .62 / Math.max(.35, d[1]));
    const [x, y, z] = a.p, P = (u, v) => project(VP, [x + u * a.h, y + .01, z + v * a.h]), f = P(0, 0), r = P(.5, 0), t = P(-d[0] * k, -d[2] * k);
    if (!f || !r || !t)
        return null;
    const xx = (r[0] - f[0]) / 500, xy = (r[1] - f[1]) / 500, yx = (f[0] - t[0]) / 1000, yy = (f[1] - t[1]) / 1000;
    return [xx, xy, yx, yy, f[0] - xx * 300 - yx * 975, f[1] - xy * 300 - yy * 975];
}
const caixa = (T, x0, y0, x1, y1) => {
    const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([u, v]) => [T[0] * u + T[2] * v + T[4], T[1] * u + T[3] * v + T[5]]);
    const a = Math.max(0, Math.floor(Math.min(...q.map(p => p[0])))), b = Math.max(0, Math.floor(Math.min(...q.map(p => p[1])))), c = Math.min(W, Math.ceil(Math.max(...q.map(p => p[0])))), d = Math.min(H, Math.ceil(Math.max(...q.map(p => p[1]))));
    return [a, b, c - a, d - b];
};
function drawActor(VP, cam, a, S) {
    const m = actorMatrix(VP, cam, a);
    if (!m)
        return;
    const T = m.T, pinta = (c) => a.draw ? a.draw(c) : drawChar(c, a.o);
    if (a.shadow !== false) {
        const Ts = sombraMatrix(VP, cam, a, S);
        if (Ts) {
            const [x0, y0, w, h] = caixa(Ts, -200, -470, 800, 1070);
            if (w > 2 && h > 2) {
                sx.setTransform(1, 0, 0, 1, 0, 0);
                sx.globalCompositeOperation = 'source-over';
                sx.clearRect(x0, y0, w, h);
                sx.setTransform(...Ts);
                pinta(sx);
                sx.setTransform(1, 0, 0, 1, 0, 0);
                sx.globalCompositeOperation = 'source-in';
                sx.fillStyle = 'rgb(20,8,30)';
                sx.fillRect(x0, y0, w, h);
                sx.globalCompositeOperation = 'source-over';
                x2.save();
                x2.globalAlpha = (S.sombraAtorK ?? .26) * (1 - (a.gray || 0) * .3);
                x2.filter = 'blur(3px)';
                x2.drawImage(SL, x0, y0, w, h, x0, y0, w, h);
                x2.restore();
            }
        }
        const rx = m.u * 215 * (a.shadowW || 1), g = x2.createRadialGradient(0, 0, 0, 0, 0, 1);
        g.addColorStop(0, 'rgba(14,4,22,.6)');
        g.addColorStop(.55, 'rgba(14,4,22,.34)');
        g.addColorStop(1, 'rgba(14,4,22,0)');
        x2.save();
        x2.translate(m.feet[0], m.feet[1] - m.u * 8);
        x2.scale(rx, rx * .27);
        x2.fillStyle = g;
        x2.beginPath();
        x2.arc(0, 0, 1, 0, 7);
        x2.fill();
        x2.restore();
    }
    const [x0, y0, w, h] = caixa(T, -200, -470, 800, 1070);
    if (w < 2 || h < 2)
        return;
    ax.setTransform(1, 0, 0, 1, 0, 0);
    ax.globalCompositeOperation = 'source-over';
    ax.clearRect(x0, y0, w, h);
    ax.setTransform(...T);
    pinta(ax);
    // a luz do cenário cai só sobre o personagem: tinta geral + luz de borda de um lado
    const px = (u, v) => [T[0] * u + T[2] * v + T[4], T[1] * u + T[3] * v + T[5]];
    ax.setTransform(1, 0, 0, 1, 0, 0);
    ax.globalCompositeOperation = 'source-atop';
    const tint = a.tint ?? S.tint, rim = a.rim ?? S.rim;
    if (tint) {
        ax.fillStyle = tint;
        ax.fillRect(x0, y0, w, h);
    }
    if (rim) {
        const A = px(rim.lado < 0 ? 190 : 410, 500), B = px(rim.lado < 0 ? 80 : 520, 500), g = ax.createLinearGradient(A[0], A[1], B[0], B[1]);
        g.addColorStop(0, rim.c + '00');
        g.addColorStop(1, rim.c + '8c');
        ax.fillStyle = g;
        ax.fillRect(x0, y0, w, h);
    }
    ax.globalCompositeOperation = 'source-over';
    x2.filter = a.gray > 0 ? `grayscale(${a.gray * .92}) brightness(${1 - .1 * a.gray})` : a.blur ? `blur(${a.blur}px)` : 'none';
    x2.drawImage(AL, x0, y0, w, h, x0, y0, w, h);
    x2.filter = 'none';
}
let particles = function (kind, f, n = 90, cor) {
    const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < n; i++) {
        let x = rnd(i, 1) * W, y = rnd(i, 2) * H, s = 2 + rnd(i, 3) * 6, a = .75, c = '255,255,255';
        if (kind === 'neve') {
            y = (y + f * (3 + s)) % H;
            x += Math.sin(f / 18 + i) * 25;
        }
        if (kind === 'poeira') {
            y = ((y - f * (.5 + s * .08)) % H + H) % H;
            x += Math.sin(f / 40 + i) * 30;
            s *= .62;
            a = .22 + .3 * rnd(i, 4);
            c = '255,228,175';
        }
        if (kind === 'vagalume') {
            x += Math.sin(f / 25 + i) * 40;
            y += Math.cos(f / 31 + i * 2) * 30;
            s *= .8;
            a = .2 + .8 * Math.abs(Math.sin(f / 14 + i));
            c = '225,255,120';
        }
        if (kind === 'brasas') {
            y = ((y - f * (2 + s * .5)) % H + H) % H;
            x += Math.sin(f / 12 + i * 3) * 22;
            s *= .55;
            a = .35 + .6 * Math.abs(Math.sin(f / 7 + i));
            c = '255,150,60';
        }
        if (kind === 'folhas') {
            y = (y + f * (2 + s * .4)) % H;
            x = (x + f * 1.6 + Math.sin(f / 16 + i) * 60) % W;
            x2.save();
            x2.translate(x, y);
            x2.rotate(f / 14 + i);
            x2.fillStyle = cor || '#d99a3c';
            x2.strokeStyle = '#150b10';
            x2.lineWidth = 3;
            x2.beginPath();
            x2.ellipse(0, 0, s * 2.6, s * 1.2, 0, 0, 7);
            x2.fill();
            x2.stroke();
            x2.restore();
            continue;
        }
        x2.fillStyle = `rgba(${c},${a})`;
        x2.beginPath();
        x2.arc(x, y, s, 0, 7);
        x2.fill();
    }
};
// céu: degradê + brilho do sol (quando o sol está na frente da câmera) + leve névoa no horizonte
function ceu(S, VP, cam) {
    const g = x2.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, S.sky[0]);
    g.addColorStop(.62, S.sky[1]);
    x2.fillStyle = g;
    x2.fillRect(0, 0, W, H);
    if (S.solCeu === false || lum(S.sky[0]) < .22)
        return;
    const d = S.solDir || [DIR_SOL.x, DIR_SOL.y, DIR_SOL.z], s = project(VP, [cam.pos[0] - d[0] * 90, cam.pos[1] + d[1] * 40, cam.pos[2] - d[2] * 90]);
    const sx0 = s ? s[0] : W * .82, sy0 = s ? Math.min(s[1], H * .18) : H * .1, r = x2.createRadialGradient(sx0, sy0, 0, sx0, sy0, H * .42);
    r.addColorStop(0, 'rgba(255,250,225,.55)');
    r.addColorStop(.25, 'rgba(255,240,200,.18)');
    r.addColorStop(1, 'rgba(255,240,200,0)');
    x2.fillStyle = r;
    x2.fillRect(0, 0, W, H);
}
// cena: {cam:{pos,at,fov}, f, sky:[topo,base], sun, amb, fog, fogDist, lights:[{p,c}] (até 4), back, near, signs, actors, over, front,
//        blur, frontBlur, tint:'rgba()', rim:{c:'#rrggbb',lado:±1}, glows:[{p,r,c}], particles:[tipo,quadro,n], fx(ctx,projetar), vinheta,
//        sombraSol (0..1), sombraAtor (false desliga), solDir:[x,y,z]}
// AMBIENTE DE ESTÚDIO (estilo 3D realista): uma sala gerada em código, com teto claro (softbox), janela quente e contraluz fria,
// convertida pelo PMREM em mapa de reflexo. Material com brilho (MeshStandardMaterial) sem ambiente parece plástico chapado.
let AMBIENTE = null;
function ambiente() {
    if (AMBIENTE)
        return AMBIENTE;
    const pm = new T3.PMREMGenerator(R3), sc = new T3.Scene();
    const sala = new T3.Mesh(new T3.BoxGeometry(30, 14, 30), new T3.MeshBasicMaterial({ color: new T3.Color('#5f5a55'), side: T3.BackSide }));
    sala.position.y = 6;
    sc.add(sala);
    const painel = (p, w, h, cor, k) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(cor).multiplyScalar(k), side: T3.DoubleSide })); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 2, 0); sc.add(m); };
    painel([0, 12.6, 0], 12, 12, '#ffffff', 3.2);
    painel([-14.5, 5, 3], 7, 8, '#ffdcb4', 4.2);
    painel([14.5, 4.5, -6], 5, 7, '#bcd2ff', 2.4);
    painel([0, 3, -14.5], 16, 3, '#ffffff', 1.2);
    AMBIENTE = pm.fromScene(sc, .04).texture;
    pm.dispose();
    return AMBIENTE;
}
function renderScene(S) {
    const f = S.f || 0;
    const pbr = !!window.__PBR;
    R3.toneMapping = pbr ? T3.ACESFilmicToneMapping : T3.NoToneMapping;
    R3.toneMappingExposure = 1;
    // câmera nunca parada: flutuação leve de "câmera na mão"
    const h = S.hand ?? .022, cam = { ...S.cam, at: [S.cam.at[0] + ruido(f, 3, 50) * h, S.cam.at[1] + ruido(f, 9, 60) * h, S.cam.at[2]] }, VP = camera(cam);
    ceu(S, VP, cam);
    luzes(S, cam);
    for (const k in TEXSRC)
        if (k.startsWith('water|'))
            TEXSRC[k].offset.set(f * .0035, Math.sin(f / 40) * .02);
    const fogC = new T3.Color(S.fog || S.sky[1]), fd = S.fogDist || 48;
    // foco na distância do ponto que a câmera olha (onde ficam os personagens); fundo desfoca, perto fica nítido
    const foco = Math.hypot(cam.at[0] - cam.pos[0], cam.at[1] - cam.pos[1], cam.at[2] - cam.pos[2]), tin = S.tinta ?? EFEITOS.tinta, rapido = !!window.MODO_RAPIDO, dof = rapido ? 0 : (S.dof ?? EFEITOS.dof), blm = rapido ? 0 : (S.bloom ?? EFEITOS.bloom); // modo rápido: sem desfoque de fundo e sem brilho (os dois passes mais pesados da imagem)
    const desenhaCamada = (L, listas, blur, comLuz) => {
        L.n = 0;
        L.tot = 0;
        for (const b of L.lotes.values())
            b.n = 0;
        LOD_K = H / 2 / Math.tan((cam.fov || 40) * Math.PI / 360);
        _PV.multiplyMatrices(CAM3.projectionMatrix, CAM3.matrixWorldInverse);
        FRUSTO.setFromProjectionMatrix(_PV);
        L.sc.environment = pbr ? ambiente() : null;
        L.sc.environmentIntensity = .55;
        L.sc.fog.color.copy(fogC);
        L.sc.fog.near = 8;
        L.sc.fog.far = 8 + fd * 1.15;
        if (comLuz)
            L.sc.add(LUZ);
        for (const [lista, perto] of listas)
            for (const o of lista || [])
                o.img ? sign(L, o) : solid(L, o, cam, perto);
        fecha(L);
        R3.setClearColor(0, 0);
        R3.clear();
        if (!L.tot)
            return;
        if (L === CAM.main && (tin > 0 || dof > 0 || blm > 0)) {
            R3.setRenderTarget(POS.rt);
            R3.setClearColor(0, 0);
            R3.clear();
            R3.render(L.sc, CAM3);
            R3.setRenderTarget(null);
            const u = POS.mat.uniforms;
            u.foco.value = foco;
            u.near.value = CAM3.near;
            u.abert.value = dof;
            u.raio.value = EFEITOS.raio;
            u.tinta.value = tin;
            u.bloom.value = blm;
            u.cine.value = pbr ? 1 : 0;
            u.expo.value = 1;
            R3.render(POS.cena, POS.cam);
        }
        else
            R3.render(L.sc, CAM3);
        x2.filter = blur ? `blur(${blur}px)` : 'none';
        x2.drawImage(glc, 0, 0);
        x2.filter = 'none';
    };
    const signs = (S.signs || []);
    if (S.blur) {
        desenhaCamada(CAM.main, [[S.back]], S.blur, true);
        desenhaCamada(CAM.over, [[S.near, 1], [signs]], 0, true);
    }
    else
        desenhaCamada(CAM.main, [[S.back], [S.near, 1], [signs]], 0, true);
    const dist = (a) => Math.hypot(a.p[0] - cam.pos[0], a.p[2] - cam.pos[2]);
    if (S.gray > 0) {
        const t = window.__gt || (window.__gt = Object.assign(document.createElement('canvas'), { width: W, height: H })), tc = t.getContext('2d');
        tc.clearRect(0, 0, W, H);
        tc.drawImage(x2.canvas, 0, 0);
        x2.save();
        x2.globalCompositeOperation = 'copy';
        x2.filter = `grayscale(${S.gray * .92}) brightness(${1 - .1 * S.gray}) contrast(${1 + .05 * S.gray})`;
        x2.drawImage(t, 0, 0);
        x2.restore();
        x2.filter = 'none';
    }
    for (const a of [...(S.actors || [])].sort((p, q) => dist(q) - dist(p)))
        drawActor(VP, cam, a, S);
    if (S.over)
        desenhaCamada(CAM.over, [[S.over]], 0, true);
    if (S.front)
        desenhaCamada(CAM.front, [[S.front]], S.frontBlur ?? 10, true);
    x2.globalCompositeOperation = 'lighter';
    for (const q of S.glows || []) {
        const s = project(VP, q.p);
        if (!s)
            continue;
        const R = q.r * H / 2 / Math.tan((cam.fov || 40) * Math.PI / 360) / s[2];
        const r = x2.createRadialGradient(s[0], s[1], 0, s[0], s[1], R);
        r.addColorStop(0, q.c + 'aa');
        r.addColorStop(.4, q.c + '44');
        r.addColorStop(1, q.c + '00');
        x2.fillStyle = r;
        x2.fillRect(s[0] - R, s[1] - R, 2 * R, 2 * R);
    }
    x2.globalCompositeOperation = 'source-over';
    if (S.fx) {
        x2.save();
        S.fx(x2, (p) => project(VP, p));
        x2.restore();
    }
    if (S.particles)
        particles(...S.particles);
    const v = x2.createRadialGradient(W / 2, H * .45, H * .26, W / 2, H * .5, H * .66);
    v.addColorStop(0, '#0000');
    v.addColorStop(1, S.vinheta || '#10061c80');
    x2.fillStyle = v;
    x2.fillRect(0, 0, W, H);
}
// cenas=[[quadroInicial, f=>cena, transição]]; transição: 'dissolve' (padrão, a mais usada nas referências) | 'zoom' | 'varre' | 'corte' | 'clarao'
function runShots(shots, f, D = 8) {
    let i = 0;
    while (i + 1 < shots.length && f >= shots[i + 1][0])
        i++;
    const paint = (k) => { const s = shots[k][1](f - shots[k][0]); s.f = f; renderScene(s); }, d = f - shots[i][0], tipo = shots[i][2] || 'dissolve', n = tipo === 'corte' ? 0 : tipo === 'clarao' || tipo === 'fusao' ? 5 : tipo === 'zoomseco' ? 6 : tipo === 'chicote' ? 8 : D;
    if (!i || d >= n) {
        paint(i);
        return;
    }
    const k = CURVA.suave((d + 1) / (n + 1)), t = tmp.getContext('2d');
    if (tipo === 'clarao') {
        paint(i);
        const a = k < .4 ? .65 * (k / .4) : .65 * (1 - (k - .4) / .6);
        x2.fillStyle = `rgba(255,250,235,${a})`;
        x2.fillRect(0, 0, W, H);
        return;
    } // luz que acende em 2 quadros e apaga (nunca um branco de uma vez)
    paint(i - 1);
    t.clearRect(0, 0, W, H);
    t.drawImage(out, 0, 0);
    paint(i);
    // chicote: a imagem velha sai e a nova entra borradas no sentido do movimento (3 a 12 quadros nos guias); zoom seco: a nova chega de perto em 6 quadros
    if (tipo === 'chicote' || tipo === 'zoomseco') {
        const T2 = window.__t2 || (window.__t2 = Object.assign(document.createElement('canvas'), { width: W, height: H })), t2 = T2.getContext('2d');
        t2.clearRect(0, 0, W, H);
        t2.drawImage(out, 0, 0);
        x2.save();
        x2.globalCompositeOperation = 'copy';
        x2.fillStyle = '#000';
        x2.fillRect(0, 0, W, H);
        x2.restore();
        x2.save();
        if (tipo === 'chicote') {
            const bl = Math.round(36 * Math.sin(Math.PI * k)) + 2;
            x2.filter = `blur(${bl}px)`;
            x2.globalAlpha = 1 - k;
            x2.drawImage(tmp, -W * .9 * k, 0);
            x2.globalAlpha = k;
            x2.drawImage(T2, W * .9 * (1 - k), 0);
        }
        else {
            const z = 1 + .25 * (1 - k);
            x2.filter = `blur(${Math.round(14 * (1 - k))}px)`;
            x2.translate(W / 2, H * .45);
            x2.scale(z, z);
            x2.translate(-W / 2, -H * .45);
            x2.drawImage(T2, 0, 0);
        }
        x2.restore();
        return;
    }
    if (tipo === 'varre') {
        const y = H * k;
        x2.drawImage(tmp, 0, y, W, H - y, 0, y, W, H - y);
        x2.fillStyle = 'rgba(150,225,255,.85)';
        x2.fillRect(0, y - 7, W, 14);
        return;
    }
    x2.save();
    x2.globalAlpha = 1 - k;
    if (tipo === 'zoom') {
        x2.translate(W / 2, H * .45);
        x2.scale(1 + k * .55, 1 + k * .55);
        x2.translate(-W / 2, -H * .45);
    }
    x2.drawImage(tmp, 0, 0);
    x2.restore();
}
// legenda: branca, pesada, contorno preto, ~70% da altura; entra com um pulinho
function caption(t, idade = 9, prog = null) {
    if (!t)
        return;
    const k = .86 + .14 * CURVA.passa(Math.min(1, (idade + 1) / 6));
    x2.save();
    x2.translate(W / 2, H * .7);
    x2.scale(k, k);
    x2.font = '800 80px Montserrat,"Poppins","Arial Black",Arial,sans-serif';
    x2.textAlign = 'left';
    x2.lineJoin = 'round';
    x2.textBaseline = 'alphabetic';
    const ws = t.split(' '), sp = x2.measureText(' ').width, wd = ws.map((w) => x2.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    if (tot > 980)
        x2.scale(980 / tot, 980 / tot);
    const cur = prog == null ? -1 : Math.min(ws.length - 1, Math.floor(prog * ws.length)), fr = prog == null ? 1 : prog * ws.length - cur;
    let x = -tot / 2;
    ws.forEach((w, i) => {
        const on = i === cur, pp = Math.sin(Math.min(1, fr * 3.5) * Math.PI), pop = on ? 1 + .2 * pp : 1;
        x2.save();
        x2.translate(x + wd[i] / 2, on ? -6 * pp : 0);
        x2.rotate(on ? -.03 * pp : 0);
        x2.scale(pop, pop);
        x2.textAlign = 'center';
        x2.lineWidth = 19;
        x2.strokeStyle = '#000';
        x2.strokeText(w, 0, 0);
        x2.fillStyle = on ? '#ffd23a' : '#fff';
        x2.fillText(w, 0, 0);
        x2.restore();
        x += wd[i] + sp;
    });
    x2.restore();
}
function textCard(text, bg = '#f3e2bd', fg = '#7a1f2b', w = 512, h = 160) {
    const c = mkc(w, h), g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const r = g.createLinearGradient(0, 0, 0, h);
    r.addColorStop(0, '#ffffff55');
    r.addColorStop(1, '#00000030');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
    g.lineWidth = 16;
    g.strokeStyle = '#150b10';
    g.strokeRect(0, 0, w, h);
    g.fillStyle = fg;
    g.font = `800 ${h * .52}px Montserrat,Arial`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4, w * .88);
    return c;
}
