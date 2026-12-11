// CARTELAS dos 15 estilos do mg-styles-15 (MIT, Vincentwei1021): abertura, título e capítulo no visual de cada estilo.
// Cada cartela desenha em 1080x1920 uma função do tempo t (s) seguindo as características-assinatura do prompt do estilo
// (prompts/NN-*.md): flat, linha contínua, isométrico, render 3D, cel com linha tremida, colagem, líquido, morph, Bauhaus,
// synthwave/VHS, vidro com aurora, legendas de variedade, sticker explicativo, pixel e HUD.
type C = CanvasRenderingContext2D;
export const W = 1080, H = 1920;
export type Cartela = { id: string; nome: string; nota: string; dur: number; desenha: (c: C, t: number, titulo: string, sub: string) => void };

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), io = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); }, eo = (x: number) => 1 - (1 - cl(x)) ** 3;
const el = (x: number) => { x = cl(x); return x === 0 ? 0 : x === 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI) / 3) + 1; };
const R = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const mk = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const cache: Record<string, HTMLCanvasElement> = {}; const buf = (k: string, w = W, h = H) => cache[k] ??= mk(w, h);
export const FONTES = ['Poppins-800', 'Anton-400', 'Bangers-400', 'LilitaOne-400', 'PressStart2P-400', 'ArchivoBlack-400', 'Righteous-400', 'Exo2-800i', 'Kalam-700', 'RobotoCondensed-var', 'PlayfairDisplay-700i', 'Inter-var'];
let fontesOk: Promise<void> | null = null;
export const carregaFontes = (base = './huashu/lib/fonts/') => fontesOk ??= (async () => { await Promise.all(FONTES.map(async (f) => { try { const ff = new FontFace(f, `url(${base}${f}.woff)`); await ff.load(); document.fonts.add(ff); } catch { /* fonte opcional */ } })); })();
const quebra = (c: C, s: string, max: number) => { const ps = s.split(/\s+/).filter(Boolean), out: string[] = []; let l = ''; for (const p of ps) { const t = l ? l + ' ' + p : p; if (c.measureText(t).width > max && l) { out.push(l); l = p; } else l = t; } if (l) out.push(l); return out; };
// texto em várias linhas centradas; devolve a altura total
function bloco(c: C, s: string, x: number, y: number, size: number, fam: string, max: number, fn: (linha: string, lx: number, ly: number, i: number) => void, lh = 1.12) {
  c.font = `${size}px "${fam}", Impact, Arial Black, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const ls = quebra(c, s, max); ls.forEach((l, i) => fn(l, x, y + (i - (ls.length - 1) / 2) * size * lh, i)); return ls.length * size * lh;
}
const poly = (c: C, p: number[][]) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

// ---- 01 flat vector: blocos de cor, boneco geométrico com membros girando na âncora, sombra longa, entrada elástica ----
const flat: Cartela['desenha'] = (c, t, titulo) => {
  c.fillStyle = '#fff1d0'; c.fillRect(0, 0, W, H); const P = ['#ff5a5f', '#ffd23f', '#3bceac', '#0e7c9b', '#2b2d42'];
  [[160, 420, 190, 0], [880, 300, 130, 1], [820, 1000, 240, 2], [230, 1180, 150, 3]].forEach(([x, y, r, i], k) => { const s = el((t - .15 * k) / .7); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(43,45,66,.18)'; poly(c, [[0, 0], [r * 1.7, r * 1.7], [r * 1.7 + r, r * 1.7], [r, 0]]); c.fill(); c.fillStyle = P[i]; if (k % 2) c.fillRect(-r, -r, r * 2, r * 2); else { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); } c.restore(); });
  const s = el((t - .3) / .8), w = Math.sin(t * 6); c.save(); c.translate(W / 2, 1010); c.scale(s, s);
  c.fillStyle = P[4]; for (const d of [-1, 1]) { c.save(); c.translate(d * 50, 190); c.rotate(d * w * .5); c.fillRect(-26, 0, 52, 200); c.restore(); c.save(); c.translate(d * 120, -60); c.rotate(-d * w * .6 + d * .5); c.fillRect(-24, 0, 48, 190); c.restore(); }
  c.fillStyle = P[0]; c.fillRect(-120, -110, 240, 320); c.fillStyle = P[1]; c.beginPath(); c.arc(0, -200, 110, 0, 7); c.fill(); c.fillStyle = P[4]; for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 40, -210, 14, 0, 7); c.fill(); } c.restore();
  const tt = el((t - .6) / .6); c.save(); c.translate(0, (1 - tt) * 220); c.globalAlpha = cl(tt); bloco(c, titulo, W / 2, 1560, 120, 'Poppins-800', 900, (l, x, y) => { c.fillStyle = P[4]; c.fillText(l, x, y); }); c.restore();
};
// ---- 02 linha contínua: o filme inteiro é UM traço que cresce (dash), muito espaço vazio, texto fino monoespaçado ----
const linha: Cartela['desenha'] = (c, t, titulo, sub) => {
  c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); const N = 420, n = Math.floor(N * io(t / 2.2)); c.strokeStyle = '#111'; c.lineWidth = 3.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  let ult = [0, 0]; for (let i = 0; i <= n; i++) { const u = i / N, x = W / 2 + Math.sin(u * 11) * 360 * (1 - u * .35) + Math.sin(u * 37) * 14, y = 220 + u * 1120 + Math.cos(u * 15) * 70; i ? c.lineTo(x, y) : c.moveTo(x, y); ult = [x, y]; } c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.arc(ult[0], ult[1], 9, 0, 7); c.fill();
  const k = cl((t - 1.4) / 1.2); c.save(); c.globalAlpha = k; bloco(c, titulo.toUpperCase(), W / 2, 1560, 64, 'RobotoCondensed-var', 860, (l, x, y) => { c.fillStyle = '#111'; c.fillText(l.split('').join(' '), x, y); }, 1.3); c.fillStyle = '#111'; c.fillRect(120, 1470, 840 * k, 2);
  if (sub) { c.font = '300 36px "RobotoCondensed-var", "Courier New", monospace'; c.textAlign = 'center'; c.fillText(sub, W / 2, 1760); } c.restore();
};
// ---- 03 isométrico: grade 2:1, prismas de 3 tons que crescem escalonados ----
const iso: Cartela['desenha'] = (c, t, titulo) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#dff0fb'); g.addColorStop(1, '#bfd8ec'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const U = 96, ox = W / 2, oy = 760, P = (x: number, y: number, z = 0) => [ox + (x - y) * U, oy + (x + y) * U / 2 - z];
  c.strokeStyle = 'rgba(40,80,120,.18)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(...(P(i, -5) as [number, number])); c.lineTo(...(P(i, 5) as [number, number])); c.moveTo(...(P(-5, i) as [number, number])); c.lineTo(...(P(5, i) as [number, number])); c.stroke(); }
  const cols = [['#5aa9e6', '#3d86c0', '#2c6591'], ['#ffb347', '#e0922f', '#b8741f'], ['#7bd389', '#59b068', '#3e8a4c'], ['#f08cae', '#d46a90', '#a94d6d']];
  const pr = (x: number, y: number, w: number, d: number, h: number, k: number) => { const [a, b, s] = cols[k % 4]; const A = P(x, y, h), B = P(x + w, y, h), Cc = P(x + w, y + d, h), D = P(x, y + d, h), Bb = P(x + w, y, 0), Cb = P(x + w, y + d, 0), Db = P(x, y + d, 0);
    c.fillStyle = a; poly(c, [A, B, Cc, D]); c.fill(); c.fillStyle = b; poly(c, [D, Cc, Cb, Db]); c.fill(); c.fillStyle = s; poly(c, [Cc, B, Bb, Cb]); c.fill(); };
  const blocos = [[-3, -3, 2, 2, 150], [-1, -3, 1, 1, 90], [0, -2, 2, 1, 230], [-3, 0, 1, 2, 120], [-1, -1, 2, 2, 330], [1, 0, 1, 1, 80], [2, -1, 1, 2, 190], [-2, 2, 2, 1, 110], [0, 2, 1, 1, 260], [2, 2, 1, 1, 150]];
  blocos.map((b, i) => ({ b, i })).sort((p, q) => (p.b[0] + p.b[1]) - (q.b[0] + q.b[1])).forEach(({ b, i }) => { const h = b[4] * el((t - .12 * i) / .9); if (h > 1) pr(b[0], b[1], b[2], b[3], h, i); });
  c.globalAlpha = eo((t - .8) / .6); bloco(c, titulo, W / 2, 1500, 104, 'Righteous-400', 900, (l, x, y) => { c.fillStyle = '#1f3d5c'; c.fillText(l, x, y); }); c.globalAlpha = 1;
};
// ---- 04 render 3D: esferas de cor doce em onda (cloner), sombra suave, profundidade de campo rasa ----
const render3d: Cartela['desenha'] = (c, t, titulo) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe9f1'); g.addColorStop(1, '#e8dcff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const cores = ['#ff9ec7', '#ffd37a', '#9be3c9', '#9cc4ff', '#c9a6ff']; const lin = (j: number) => { c.save(); c.filter = `blur(${Math.abs(j - 4) * 2.2}px)`; for (let i = 0; i < 5; i++) { const x = 140 + i * 200, w = Math.sin(t * 4 - i * .7 - j * .5), r = (72 + 22 * w) * (.75 + j * .05), y = 360 + j * 170 - w * 18, e = el((t - (i + j) * .05) / .7);
    c.fillStyle = 'rgba(120,90,170,.18)'; c.beginPath(); c.ellipse(x + 20, y + r * .95, r * .9 * e, r * .28 * e, 0, 0, 7); c.fill();
    const rg = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * e); rg.addColorStop(0, '#fff'); rg.addColorStop(.25, cores[(i + j) % 5]); rg.addColorStop(1, 'rgba(120,80,160,.55)'); c.fillStyle = rg; c.beginPath(); c.arc(x, y, r * e, 0, 7); c.fill(); } c.restore(); };
  for (let j = 0; j < 7; j++) lin(j);
  c.globalAlpha = eo((t - .7) / .5); bloco(c, titulo, W / 2, 1640, 104, 'LilitaOne-400', 920, (l, x, y) => { c.shadowColor = 'rgba(120,80,170,.45)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#fff'; c.fillText(l, x, y); }); c.globalAlpha = 1; c.shadowColor = 'transparent';
};
// ---- 05 cel: linha que ferve a cada 2 quadros (12/s), papel com fibras, rastro nos movimentos rápidos, faíscas à mão ----
const cel: Cartela['desenha'] = (c, t, titulo) => {
  c.fillStyle = '#f2ead7'; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(120,100,70,${.05 + R(i, 1) * .08})`; c.fillRect(R(i, 2) * W, R(i, 3) * H, 2 + R(i, 4) * 6, 1); }
  const f = Math.floor(t * 12), wob = (x: number, i: number, a = 5) => x + (R(f * 7 + i, 5) - .5) * a * 2;
  const forma = (cx: number, cy: number, r: number, cor: string, k: number, n: number) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, rr = r * (1 + .12 * Math.sin(a * 3 + k)); const x = wob(cx + Math.cos(a) * rr, i + k, 5), y = wob(cy + Math.sin(a) * rr, i + k + 9, 5); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = 7; c.strokeStyle = '#2a2018'; c.stroke(); };
  const y = 700 - 90 * Math.abs(Math.sin(t * 4)); for (let s = 3; s >= 1; s--) { c.globalAlpha = .12; forma(W / 2, y + s * 40, 220, '#ff7a59', s, 22); } c.globalAlpha = 1; forma(W / 2, y, 220, '#ff7a59', 0, 26); forma(W / 2 - 80, y - 40, 40, '#fff', 1, 10); forma(W / 2 + 80, y - 40, 40, '#fff', 2, 10);
  c.strokeStyle = '#2a2018'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + f * .2, r0 = 290 + R(f + i, 6) * 30; c.beginPath(); c.moveTo(wob(W / 2 + Math.cos(a) * r0, i), wob(y + Math.sin(a) * r0, i + 3)); c.lineTo(W / 2 + Math.cos(a) * (r0 + 70), y + Math.sin(a) * (r0 + 70)); c.stroke(); }
  bloco(c, titulo, W / 2, 1500, 140, 'Bangers-400', 900, (l, x, yy) => { for (const ch of [...l].map((q, i) => [q, i] as [string, number])) { } c.save(); c.translate(wob(x, 11, 4), wob(yy, 12, 4)); c.rotate((R(f, 13) - .5) * .04); c.lineWidth = 16; c.strokeStyle = '#2a2018'; c.lineJoin = 'round'; c.strokeText(l, 0, 0); c.fillStyle = '#ffd23f'; c.fillText(l, 0, 0); c.restore(); });
};
// ---- 06 colagem: recortes com borda branca, retícula de meio-tom, jornal, movimento em stop-motion (8/s), letras de resgate ----
const colagem: Cartela['desenha'] = (c, t, titulo) => {
  const q = Math.floor(t * 8); c.fillStyle = '#e8dfc9'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(60,50,40,.35)'; for (let y = 60; y < H; y += 26) for (let x = 40; x < W - 40; x += 18 + R(y + x, 1) * 14) c.fillRect(x, y, 10 + R(x, y) * 14, 8);
  const rec = (x: number, y: number, r: number, cor: string, pts: number[][], i: number) => { c.save(); c.translate(x + (R(q + i, 2) - .5) * 8, y + (R(q + i, 3) - .5) * 8); c.rotate(r + (R(q + i, 4) - .5) * .05); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 8; poly(c, pts); c.fillStyle = '#fff'; c.lineWidth = 16; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.shadowColor = 'transparent'; c.fillStyle = cor; c.fill();
    c.save(); poly(c, pts); c.clip(); c.fillStyle = 'rgba(0,0,0,.28)'; for (let a = -300; a < 300; a += 18) for (let b = -300; b < 300; b += 18) { c.beginPath(); c.arc(a + (b / 18 % 2 ? 9 : 0), b, 3 + 3 * Math.max(0, Math.sin((a + b) / 120)), 0, 7); c.fill(); } c.restore(); c.restore(); };
  const ap = (i: number) => eo((t - i * .15) / .35);
  if (ap(0) > 0) rec(300, 520, -.2, '#e63946', [[-220, -160], [220, -200], [260, 180], [-180, 220]], 0); if (ap(1) > 0) rec(720, 800, .25, '#2a9d8f', [[-60, -240], [240, -60], [120, 240], [-200, 120]], 1); if (ap(2) > 0) rec(420, 1100, .1, '#f4a261', [[-240, -100], [200, -160], [240, 130], [-160, 160]], 2);
  const letras = [...titulo.toUpperCase()]; const cor = ['#e63946', '#1d3557', '#f4a261', '#2a9d8f', '#111'], fam = ['Anton-400', 'ArchivoBlack-400', 'Bangers-400', 'Righteous-400'];
  c.textAlign = 'center'; c.textBaseline = 'middle'; letras.forEach((ch, i) => { if (ch === ' ') return; const linha = Math.floor(i / 9), col = i % 9, a = ap(3 + i * .12); if (a <= 0) return; const x = 120 + col * 100 + (R(q + i, 5) - .5) * 8, y = 1480 + linha * 150 + (R(q + i, 6) - .5) * 8, r = (R(i, 7) - .5) * .3;
    c.save(); c.translate(x, y); c.rotate(r); c.scale(a, a); c.fillStyle = '#fffdf6'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.fillRect(-46, -58, 92, 116); c.shadowColor = 'transparent'; c.font = `${86}px "${fam[i % 4]}", Impact`; c.fillStyle = cor[i % 5]; c.fillText(ch, 0, 4); c.restore(); });
};
// ---- 07 líquido: bolhas que se fundem (metaball), frente ondulada que sobe e revela o título ----
const liquido: Cartela['desenha'] = (c, t, titulo) => {
  const a = buf('liq', W / 2, H / 2), g = a.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, a.width, a.height); g.filter = 'blur(26px)'; g.fillStyle = '#fff';
  const nivel = H / 2 - io(t / 2.2) * (H / 2 + 80); for (let i = 0; i < 26; i++) { const x = (R(i, 1) * .9 + .05) * a.width + Math.sin(t * 2 + i) * 40, y = nivel + 40 + Math.sin(t * 2.4 + i * 1.7) * 60 + (R(i, 2) - .3) * 260 * Math.max(0, .5 - Math.abs(io(t / 2.2) - .5)), r = 36 + R(i, 3) * 46; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let x = 0; x <= a.width; x += 20) { g.beginPath(); g.arc(x, nivel + 80 + Math.sin(x / 70 + t * 3) * 26 + Math.sin(x / 31 - t * 5) * 10, 50, 0, 7); g.fill(); } g.fillRect(0, nivel + 100, a.width, a.height);
  g.filter = 'none'; c.fillStyle = '#10131f'; c.fillRect(0, 0, W, H); const b = buf('liq2', W, H), bc = b.getContext('2d')!; bc.setTransform(1, 0, 0, 1, 0, 0); bc.filter = 'contrast(40)'; bc.drawImage(a, 0, 0, W, H); bc.filter = 'none';
  bc.globalCompositeOperation = 'multiply'; const gr = bc.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#ff3d81'); gr.addColorStop(.5, '#ff9a3d'); gr.addColorStop(1, '#ffd23f'); bc.fillStyle = gr; bc.fillRect(0, 0, W, H); bc.globalCompositeOperation = 'source-over'; c.drawImage(b, 0, 0);
  c.globalCompositeOperation = 'screen'; const hl = c.createLinearGradient(0, nivel * 2, 0, nivel * 2 + 400); hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(0, nivel * 2, W, 400); c.globalCompositeOperation = 'source-over';
  c.globalAlpha = eo((t - 1.4) / .6); bloco(c, titulo, W / 2, 1000, 130, 'ArchivoBlack-400', 860, (l, x, y) => { c.fillStyle = '#10131f'; c.fillText(l, x, y); }); c.globalAlpha = 1;
};
// ---- 08 morph: uma forma vira ícones com o mesmo número de vértices, com aperto e esticada no meio da troca ----
const morphF: Cartela['desenha'] = (c, t, titulo) => {
  c.fillStyle = '#f7f3ff'; c.fillRect(0, 0, W, H); const N = 72, pts = (k: number) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832; let r = 1, x = 0, y = 0;
    if (k === 0) { x = Math.cos(a); y = Math.sin(a); } else if (k === 1) { const s = Math.pow(Math.abs(Math.cos(a)), 6) + Math.pow(Math.abs(Math.sin(a)), 6); r = Math.pow(s, -1 / 6); x = Math.cos(a) * r; y = Math.sin(a) * r; }
    else if (k === 2) { r = .55 + .45 * Math.pow(Math.abs(Math.cos(a * 2.5)), .7); x = Math.cos(a - 1.5708) * r * 1.15; y = Math.sin(a - 1.5708) * r * 1.15; }
    else if (k === 3) { x = 16 * Math.sin(a) ** 3 / 17; y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17 + .05; } else { r = 1 / Math.max(.01, Math.cos(((a + 1.5708) % 2.0944) - 1.0472)) * .5; x = Math.cos(a - 1.5708) * r; y = Math.sin(a - 1.5708) * r + .12; } return [x, y]; });
  const cores = ['#6c5ce7', '#00b894', '#fdcb6e', '#ff6b81', '#0984e3'], nomes = ['círculo', 'quadrado', 'estrela', 'coração', 'triângulo'], T = 1.1, u = t / T, i = Math.floor(u) % 5, j = (i + 1) % 5, f = io((u % 1 - .35) / .5), A = pts(i), B = pts(j);
  const sq = 1 + .25 * Math.sin(f * Math.PI), rot = f * 1.0; c.save(); c.translate(W / 2, 760 - 90 * Math.sin(f * Math.PI)); c.rotate(rot); c.scale(1 / sq * 330, sq * 330); poly(c, A.map((p, k) => [p[0] + (B[k][0] - p[0]) * f, p[1] + (B[k][1] - p[1]) * f])); c.restore();
  const col = (a: string, b: string, k: number) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), m = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * k); return `rgb(${m(16)},${m(8)},${m(0)})`; };
  c.save(); c.translate(W / 2, 760 - 90 * Math.sin(f * Math.PI)); c.rotate(rot); c.scale(1 / sq * 330, sq * 330); poly(c, A.map((p, k) => [p[0] + (B[k][0] - p[0]) * f, p[1] + (B[k][1] - p[1]) * f])); c.fillStyle = col(cores[i], cores[j], f); c.fill(); c.restore();
  c.font = '600 54px "Righteous-400", Arial'; c.textAlign = 'center'; c.fillStyle = '#3b3358'; c.fillText(nomes[f > .5 ? j : i], W / 2, 1180); bloco(c, titulo, W / 2, 1500, 112, 'Poppins-800', 900, (l, x, y) => { c.fillStyle = '#2d2650'; c.fillText(l, x, y); });
};
// ---- 09 Bauhaus: vermelho, amarelo, azul e preto na grade; tudo anda em múltiplos do módulo e gira em passos de 90° na batida ----
const bauhaus: Cartela['desenha'] = (c, t, titulo) => {
  c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H); const M = 180; c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let x = 0; x <= W; x += M) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += M) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const beat = .5, s = Math.floor(t / beat), p = io((t % beat) / (beat * .6)), pos = (k: number, i: number) => { const a = Math.floor(R(s - 1 + k, i) * 6), b = Math.floor(R(s + k, i) * 6); return a + (b - a) * (k ? 0 : 1); };
  const mov = (i: number) => { const ax = Math.floor(R(s - 1, i) * 5) + .5, bx = Math.floor(R(s, i) * 5) + .5, ay = Math.floor(R(s - 1, i + 9) * 7) + 1, by = Math.floor(R(s, i + 9) * 7) + 1; return [(ax + (bx - ax) * p) * M, (ay + (by - ay) * p) * M, (s * 90 + p * 90) * Math.PI / 180]; };
  const forma = (i: number) => { const [x, y, r] = mov(i); c.save(); c.translate(x, y); c.rotate(r * (i % 2 ? 1 : -1)); c.fillStyle = ['#d62828', '#fcbf49', '#1d4e89', '#111'][i]; if (i === 0) { c.beginPath(); c.arc(0, 0, M * .8, 0, 7); c.fill(); } else if (i === 1) c.fillRect(-M * .7, -M * .7, M * 1.4, M * 1.4); else if (i === 2) { poly(c, [[0, -M * .9], [M * .9, M * .7], [-M * .9, M * .7]]); c.fill(); } else c.fillRect(-M * 1.4, -M * .16, M * 2.8, M * .32); c.restore(); };
  for (const i of [3, 1, 2, 0]) forma(i);
  c.save(); c.translate(W - 110, H - 140); c.rotate(-Math.PI / 2); c.textAlign = 'left'; c.font = '900 150px "ArchivoBlack-400", Impact'; c.fillStyle = '#111'; c.fillText(titulo.toUpperCase().slice(0, 14), 0, 0); c.restore(); c.fillStyle = '#d62828'; c.fillRect(70, H - 150, 60, 60);
};
// ---- 10 synthwave/VHS: céu roxo com sol listrado, montanhas de arame, grade em perspectiva, título cromado, RGB separado, varredura ----
const synth: Cartela['desenha'] = (c, t, titulo, sub) => {
  const g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, '#0b0220'); g.addColorStop(.6, '#3a0a5e'); g.addColorStop(1, '#ff3ea5'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) { c.fillStyle = `rgba(255,255,255,${.3 + .6 * R(i, 2) * (.6 + .4 * Math.sin(t * 3 + i))})`; c.fillRect(R(i, 1) * W, R(i, 3) * H * .5, 2.5, 2.5); }
  const hz = H * .62, sx = W / 2, sr = 330 * io(t / .9), sy = hz - 60; c.save(); c.shadowColor = '#ff5fa2'; c.shadowBlur = 70; const sg = c.createLinearGradient(0, sy - sr, 0, sy + sr * .25); sg.addColorStop(0, '#ffe45e'); sg.addColorStop(.5, '#ff8a3d'); sg.addColorStop(1, '#ff2f86'); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, sr, Math.PI, 0); c.fill(); c.restore();
  c.fillStyle = '#3a0a5e'; for (let k = 0; k < 7; k++) c.fillRect(sx - sr, sy - sr * .45 + k * sr * .13 + ((t * 20) % 30) / 30 * sr * .13, sr * 2, 3 + k * 2.4);
  c.fillStyle = '#12051f'; c.strokeStyle = '#ff3ea5'; c.lineWidth = 3; c.shadowColor = '#ff3ea5'; c.shadowBlur = 14; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += W / 10) c.lineTo(x, hz - 70 - R(Math.round(x), 4) * 200); c.lineTo(W, hz); c.closePath(); c.fill(); c.stroke(); c.shadowBlur = 0;
  c.fillStyle = '#12051f'; c.fillRect(0, hz, W, H - hz); c.strokeStyle = '#d12bff'; c.lineWidth = 3; c.shadowColor = '#d12bff'; c.shadowBlur = 12; for (let k = -14; k <= 14; k++) { c.beginPath(); c.moveTo(sx + k * 30, hz); c.lineTo(sx + k * 420, H); c.stroke(); } for (let k = 0; k < 16; k++) { const z = ((k + (t * 1.2) % 1) / 16) ** 2.2, y = hz + (H - hz) * z; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.shadowBlur = 0;
  const e = el((t - .9) / .6); c.save(); c.translate(W / 2, 1150); c.scale(e, e); bloco(c, titulo.toUpperCase(), 0, 0, 120, 'Exo2-800i', 940, (l, x, y) => { const gt = c.createLinearGradient(0, y - 60, 0, y + 60); gt.addColorStop(0, '#e8f4ff'); gt.addColorStop(.45, '#5a7ab8'); gt.addColorStop(.5, '#1a1030'); gt.addColorStop(.62, '#ff9ad8'); gt.addColorStop(1, '#fff'); c.shadowColor = '#ff3ea5'; c.shadowBlur = 30; c.lineWidth = 8; c.strokeStyle = '#ff3ea5'; c.strokeText(l, x, y); c.shadowBlur = 0; c.fillStyle = gt; c.fillText(l, x, y); }); c.restore();
  if (sub) { c.font = '400 44px "Kalam-700", cursive'; c.fillStyle = '#ff9ad8'; c.shadowColor = '#ff3ea5'; c.shadowBlur = 20; c.textAlign = 'center'; c.fillText(sub, W / 2, 1400); c.shadowBlur = 0; }
  const A = buf('vhs'), a = A.getContext('2d')!; a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'copy'; a.drawImage(c.canvas, 0, 0); a.globalCompositeOperation = 'source-over';
  c.globalCompositeOperation = 'screen'; c.globalAlpha = .5; c.drawImage(A, -5, 0); c.globalAlpha = .5; c.drawImage(A, 5, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
  if (t < .8) { c.font = '700 56px "PressStart2P-400", monospace'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('PLAY ▶', 70, 120); }
};
// ---- 12 aurora e vidro: manchas de cor grandes que derivam devagar + cartão de vidro fosco com borda de luz de 1 px ----
const vidro: Cartela['desenha'] = (c, t, titulo, sub) => {
  c.fillStyle = '#0f1226'; c.fillRect(0, 0, W, H); const cores = ['#7b61ff', '#ff6bd6', '#4cc9f0', '#ffb36b'];
  cores.forEach((k, i) => { const x = W / 2 + Math.sin(t * .6 + i * 1.7) * 380, y = H / 2 + Math.cos(t * .5 + i * 2.3) * 620, r = 640; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, k + 'cc'); g.addColorStop(1, k + '00'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  const snap = buf('vidro'), s = snap.getContext('2d')!; s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(c.canvas, 0, 0);
  const e = eo(t / .9), x = 90, y = 700 + (1 - e) * 120, w = W - 180, h = 560; c.save(); c.globalAlpha = e; c.beginPath(); c.roundRect(x, y, w, h, 56); c.clip(); c.filter = 'blur(30px) saturate(1.5)'; c.drawImage(snap, 0, 0); c.filter = 'none'; c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, y, w, h); c.restore();
  c.save(); c.globalAlpha = e; const bg = c.createLinearGradient(x, y, x + w, y + h); bg.addColorStop(0, 'rgba(255,255,255,.9)'); bg.addColorStop(.4, 'rgba(255,255,255,.12)'); bg.addColorStop(1, 'rgba(255,255,255,.5)'); c.strokeStyle = bg; c.lineWidth = 2; c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, h - 2, 56); c.stroke();
  bloco(c, titulo, W / 2, y + h / 2 - (sub ? 40 : 0), 100, 'Poppins-800', w - 120, (l, xx, yy) => { c.fillStyle = '#fff'; c.fillText(l, xx, yy); }); if (sub) { c.font = '500 40px "Inter-var", Arial'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(sub, W / 2, y + h - 90); } c.restore();
};
// ---- 18 legenda de variedade: letra gorda em 3 camadas (cor, borda branca grossa, borda colorida/sombra), pop elástico, enfeites à mão ----
const hanazi: Cartela['desenha'] = (c, t, titulo) => {
  c.fillStyle = '#ffe3ef'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffc2dc'; for (let y = 30; y < H; y += 60) for (let x = (y / 60 % 2) * 30; x < W; x += 60) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  const e = el(t / .6), sp = e * (1 + .04 * Math.sin(t * 10)); c.save(); c.translate(W / 2, 740); c.rotate(-.08); c.scale(sp, sp);
  c.fillStyle = '#ffe14d'; c.strokeStyle = '#ff3d5a'; c.lineWidth = 12; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, r = i % 2 ? 330 : 470; c.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * .85); } c.closePath(); c.fill(); c.stroke(); c.restore();
  const cores = ['#ff3d5a', '#2d6bff', '#00b86b']; c.save(); c.translate(W / 2, 740); c.rotate(-.08); c.scale(sp, sp);
  bloco(c, titulo, 0, 0, 150, 'LilitaOne-400', 760, (l, x, y, i) => { c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 0; c.shadowOffsetY = 12; c.lineWidth = 56; c.strokeStyle = cores[i % 3]; c.strokeText(l, x, y); c.shadowColor = 'transparent'; c.lineWidth = 36; c.strokeStyle = '#fff'; c.strokeText(l, x, y); const g = c.createLinearGradient(0, y - 70, 0, y + 70); g.addColorStop(0, '#ffe14d'); g.addColorStop(1, cores[i % 3]); c.fillStyle = g; c.fillText(l, x, y); }); c.restore();
  c.fillStyle = '#7ad7ff'; for (const [x, y] of [[170, 360], [900, 430]]) { const s2 = el((t - .5) / .4); c.save(); c.translate(x, y + Math.sin(t * 8) * 6); c.scale(s2, s2); c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(30, 0, 0, 30); c.quadraticCurveTo(-30, 0, 0, -40); c.fill(); c.strokeStyle = '#2d6bff'; c.lineWidth = 6; c.stroke(); c.restore(); }
  c.strokeStyle = '#ffb400'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const k = eo((t - .6 - i * .1) / .3); c.beginPath(); c.moveTo(860 + i * 36, 1180 - 40 * k); c.lineTo(870 + i * 36, 1130 - 70 * k); c.stroke(); }
  c.font = '120px "Bangers-400", Impact'; c.fillStyle = '#ff3d5a'; c.textAlign = 'center'; c.save(); c.translate(W / 2, 1350); c.rotate(.06); c.scale(el((t - .7) / .5), el((t - .7) / .5)); c.lineWidth = 22; c.strokeStyle = '#fff'; c.strokeText('!?', 0, 0); c.fillText('!?', 0, 0); c.restore();
};
// ---- 19 sticker explicativo: ícones com borda branca grossa e sombra, gráfico de barras exato, câmera grande que passeia e dá zoom ----
const sticker: Cartela['desenha'] = (c, t, titulo, sub) => {
  c.fillStyle = '#d8e2ec'; c.fillRect(0, 0, W, H); const z = 1 + .12 * io(t / 3), px = -30 * t; c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 + px, -H / 2);
  c.fillStyle = 'rgba(60,90,120,.12)'; for (let y = 0; y < H + 80; y += 60) for (let x = -100; x < W + 200; x += 60) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
  const st = (x: number, y: number, k: number, fn: () => void) => { const e = el((t - k) / .5); c.save(); c.translate(x, y); c.scale(e, e); c.shadowColor = 'rgba(30,50,80,.3)'; c.shadowBlur = 20; c.shadowOffsetY = 12; fn(); c.restore(); };
  st(300, 520, .1, () => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 190, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#ff7a59'; c.beginPath(); c.arc(0, 0, 160, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(-14, -90, 28, 110); c.beginPath(); c.arc(0, 70, 18, 0, 7); c.fill(); });
  st(760, 760, .3, () => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-190, -150, 380, 300, 50); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#1d4e89'; c.beginPath(); c.roundRect(-165, -125, 330, 250, 34); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fill(); c.fillStyle = '#1d4e89'; poly(c, [[-22, -34], [40, 0], [-22, 34]]); c.fill(); });
  const bx = 150, by = 1250, k = [.46, .72, .58, .95]; k.forEach((v, i) => { const a = eo((t - .6 - i * .12) / .6); c.save(); c.shadowColor = 'rgba(30,50,80,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.fillStyle = '#fff'; c.fillRect(bx + i * 200 - 10, by - 460 * v * a - 10, 140, 460 * v * a + 10); c.shadowColor = 'transparent'; c.fillStyle = ['#1d4e89', '#ff7a59', '#3bb28b', '#f2b134'][i]; c.fillRect(bx + i * 200, by - 460 * v * a, 120, 460 * v * a); c.restore(); c.fillStyle = '#26384d'; c.font = '700 40px "RobotoCondensed-var", Arial'; c.textAlign = 'center'; c.fillText(String(Math.round(v * 100 * a)), bx + i * 200 + 60, by + 56); });
  c.restore(); c.fillStyle = '#26384d'; bloco(c, titulo, W / 2, 1560, 96, 'Poppins-800', 920, (l, x, y) => { c.fillStyle = '#26384d'; c.fillText(l, x, y); }); if (sub) { c.font = '500 38px "Inter-var", Arial'; c.fillStyle = '#5b6f86'; c.fillText(sub, W / 2, 1720); }
};
// ---- 20 pixel: 180x320 ampliado sem suavização, paleta limitada, céu pontilhado, herói de 4 quadros a 8/s, varredura de CRT ----
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const pixel: Cartela['desenha'] = (c, t, titulo) => {
  const lw = 180, lh = 320, b = buf('pix', lw, lh), g = b.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const pal = ['#0c1238', '#1f2f7a', '#3b5fd0', '#8fb8ff', '#f8e86a', '#2a8a3a', '#6a3a10', '#ffffff'];
  for (let y = 0; y < 190; y++) for (let x = 0; x < lw; x++) { const v = y / 190 * 3.2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .9; g.fillStyle = pal[Math.max(0, Math.min(3, Math.floor(3 - v + .5 + 0)))]; g.fillRect(x, y, 1, 1); }
  g.fillStyle = pal[7]; for (let i = 0; i < 30; i++) if ((R(i, 1) * 8 + t * 4 | 0) % 4) g.fillRect(Math.floor(R(i, 2) * lw), Math.floor(R(i, 3) * 120), 1, 1);
  g.fillStyle = pal[4]; g.fillRect(140, 30, 14, 14); g.fillRect(138, 32, 18, 10); g.fillStyle = pal[5]; g.fillRect(0, 190, lw, 130); g.fillStyle = pal[6]; for (let x = 0; x < lw; x += 12) g.fillRect(x - ((t * 30) | 0) % 12, 200, 11, 8); g.fillStyle = '#17521f'; for (let x = 0; x < lw; x += 6) g.fillRect(x, 190, 3, 2);
  const f = (t * 8 | 0) % 4, hx = 30 + ((t * 38) | 0) % 130, SPR = ['..hhhh..', '.hhhhhh.', '.hsshss.', '.hhhhhh.', '.rrrrrr.', 'rrrrrrrr', '.rr..rr.', '.bb..bb.'], cm: Record<string, string> = { h: '#6a3a10', s: '#f2c49a', r: '#d6402e', b: '#2d3fb0' };
  SPR.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '.') return; const dy = (yy >= 6 && (f % 2)) ? (xx < 4 ? 1 : -1) : 0; g.fillStyle = cm[ch]; g.fillRect(hx + xx, 170 + yy + dy, 1, 1); }));
  g.fillStyle = pal[4]; for (let i = 0; i < 3; i++) { const cx = 60 + i * 40, cy = 150 - Math.abs(Math.sin(t * 6 + i)) * 4; g.fillRect(cx, cy, 5, 5); g.fillStyle = '#c9a200'; g.fillRect(cx + 4, cy, 1, 5); g.fillStyle = pal[4]; }
  g.font = '9px "PressStart2P-400", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tl = [...titulo.toUpperCase()]; const linhas: string[] = []; let l = ''; for (const w of titulo.toUpperCase().split(' ')) { if ((l + ' ' + w).trim().length > 11) { linhas.push(l); l = w; } else l = (l + ' ' + w).trim(); } linhas.push(l);
  linhas.slice(0, 4).forEach((s, i) => { const y = 244 + i * 16; g.fillStyle = '#000'; g.fillText(s, lw / 2 + 1, y + 1); g.fillStyle = (t * 4 | 0) % 2 && i === 0 ? pal[4] : pal[7]; g.fillText(s, lw / 2, y); }); void tl;
  c.imageSmoothingEnabled = false; c.drawImage(b, 0, 0, W, H); c.imageSmoothingEnabled = true; c.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y + 3, W, 3);
};
// ---- 22 HUD: caixa de mira que trava, cruz, radar com varredura, grade hexagonal, linhas ciano e laranja, texto monoespaçado digitado ----
const hud: Cartela['desenha'] = (c, t, titulo, sub) => {
  c.fillStyle = '#04080c'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,229,255,.12)'; c.lineWidth = 2; for (let r = 0; r < 14; r++) for (let q = 0; q < 8; q++) { const x = q * 150 + (r % 2 ? 75 : 0), y = r * 130 + 100; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472; c.lineTo(x + Math.cos(a) * 75, y + Math.sin(a) * 75); } c.closePath(); c.stroke(); }
  const k = io(t / 1.1), cx = W / 2, cy = 800, s = 380 + (1 - k) * 520, L = 90; c.strokeStyle = '#00e5ff'; c.lineWidth = 6; c.shadowColor = '#00e5ff'; c.shadowBlur = 18;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(cx + sx * s, cy + sy * (s - L)); c.lineTo(cx + sx * s, cy + sy * s); c.lineTo(cx + sx * (s - L), cy + sy * s); c.stroke(); }
  c.lineWidth = 3; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { c.beginPath(); c.moveTo(cx + a * 40, cy + b * 40); c.lineTo(cx + a * 120, cy + b * 120); c.stroke(); } c.beginPath(); c.arc(cx, cy, 190 * k, 0, 7); c.stroke(); c.save(); c.beginPath(); c.arc(cx, cy, 190 * k, 0, 7); c.clip(); const sw = t * 3; const sg = c.createConicGradient(sw, cx, cy); sg.addColorStop(0, 'rgba(0,229,255,.55)'); sg.addColorStop(.2, 'rgba(0,229,255,0)'); sg.addColorStop(1, 'rgba(0,229,255,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H); c.restore();
  c.shadowBlur = 0; c.fillStyle = '#ff8a00'; for (let i = 0; i < 5; i++) { const a = R(i, 1) * 6.28, r = 40 + R(i, 2) * 130, on = ((sw % 6.28) - a + 6.28) % 6.28 < 1.4; if (k > .9 && on) { c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9, 0, 7); c.fill(); } }
  c.font = '500 34px "RobotoCondensed-var", "Courier New", monospace'; c.textAlign = 'left'; c.fillStyle = '#00e5ff'; const linhas = ['SYS//LOCK  OK', 'RNG ' + (4210 + Math.floor(t * 133)) + ' M', 'VEC ' + (Math.sin(t) * 12).toFixed(3), 'ID ' + titulo.toUpperCase().slice(0, 14)]; linhas.forEach((l, i) => c.fillText(l.slice(0, Math.floor(cl((t - .5 - i * .25) / .6) * l.length)), 70, 1330 + i * 50));
  const tt = cl((t - 1.1) / 1); c.font = '700 96px "Exo2-800i", "RobotoCondensed-var", Arial'; c.textAlign = 'center'; c.fillStyle = '#00e5ff'; c.shadowColor = '#00e5ff'; c.shadowBlur = 24; const gl = R(Math.floor(t * 12), 3) > .93 ? 8 : 0; bloco(c, titulo.toUpperCase(), W / 2 + gl, 1620, 96, 'Exo2-800i', 940, (l, x, y) => { c.globalAlpha = tt; c.fillText(l, x, y); c.globalAlpha = 1; }); c.shadowBlur = 0; if (sub) { c.font = '400 36px "RobotoCondensed-var", "Courier New"'; c.fillStyle = '#ff8a00'; c.fillText(sub, W / 2, 1790); }
};

export const CARTELAS: Cartela[] = [
  { id: 'flat', nome: 'Flat vector', nota: 'blocos de cor, boneco geométrico, entrada elástica, sombra longa', dur: 3, desenha: flat },
  { id: 'linha', nome: 'Linha contínua', nota: 'um traço só que cresce, muito vazio, texto fino monoespaçado', dur: 3.5, desenha: linha },
  { id: 'iso', nome: 'Isométrico', nota: 'grade 2:1, prismas de 3 tons que crescem', dur: 3, desenha: iso },
  { id: 'render3d', nome: 'Render 3D doce', nota: 'esferas pastel em onda, sombra suave, foco raso', dur: 3, desenha: render3d },
  { id: 'cel', nome: 'Cel (linha que ferve)', nota: 'linha treme a 12/s, papel com fibra, rastro, faíscas', dur: 3, desenha: cel },
  { id: 'colagem', nome: 'Colagem', nota: 'recortes com borda branca, meio-tom, jornal, stop-motion, letras de resgate', dur: 3, desenha: colagem },
  { id: 'liquido', nome: 'Líquido', nota: 'bolhas que se fundem, frente ondulada, título que emerge', dur: 3, desenha: liquido },
  { id: 'morph', nome: 'Morph', nota: 'uma forma vira outra sem pulo, com aperto e esticada', dur: 4, desenha: morphF },
  { id: 'bauhaus', nome: 'Bauhaus', nota: 'vermelho, amarelo, azul e preto na grade, giros de 90° na batida', dur: 4, desenha: bauhaus },
  { id: 'synthwave', nome: 'Synthwave / VHS', nota: 'sol listrado, grade em perspectiva, título cromado, RGB separado', dur: 3.5, desenha: synth },
  { id: 'vidro', nome: 'Aurora e vidro', nota: 'manchas de cor à deriva e cartão de vidro fosco', dur: 4, desenha: vidro },
  { id: 'hanazi', nome: 'Legenda de variedade', nota: 'letra gorda em 3 camadas, pop elástico, enfeites à mão', dur: 3, desenha: hanazi },
  { id: 'sticker', nome: 'Sticker explicativo', nota: 'ícones com borda branca, gráfico de barras, câmera que passeia', dur: 3.5, desenha: sticker },
  { id: 'pixel', nome: 'Pixel 8-bit', nota: 'pixels grandes, paleta limitada, herói a 8 quadros/s, CRT', dur: 3.5, desenha: pixel },
  { id: 'hud', nome: 'HUD cyberpunk', nota: 'caixa de mira que trava, radar, grade hexagonal, texto digitado', dur: 3.5, desenha: hud },
];
export const desenhaCartela = (c: C, id: string, t: number, titulo: string, sub = '') => { const k = CARTELAS.find((x) => x.id === id); if (!k) return false; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; c.shadowColor = 'transparent'; k.desenha(c, t, titulo || 'Título', sub); c.restore(); return true; };
