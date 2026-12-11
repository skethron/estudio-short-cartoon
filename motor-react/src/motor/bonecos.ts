// DOIS ESTILOS COM PERSONAGEM DESENHADO DO ZERO (sem o esqueleto de traço do anidoodle): a pose vem do mesmo esqueleto
// (articulações projetadas), mas a figura é feita de formas próprias de cada estilo.
//  - MANGUEIRA (anos 1930, huashu 33_rubberhose): cabeça enorme, olhos de torta, nariz-bolinha, braços e pernas de mangueira
//    sem cotovelo, luvas brancas de 4 dedos, sapatos ovais; traço de uma pressão só que ferve a cada 2 quadros; tudo em cinzas, filme riscado.
//  - HARING (anos 1980): figura sem rosto, traço grosso preto, cor chapada única, membros de tubo, linhas de movimento radiais, fundo vibrante.
import type { Ctx } from '../vendor/anidoodle/core';
import { camera, project, type V3 } from '../vendor/anidoodle/character/math3';
import { rigFor } from '../vendor/anidoodle/character/human/figure';
import { MIRA_SPEC } from '../vendor/anidoodle/characters/mira';
import { THEO_SPEC } from '../vendor/anidoodle/characters/theo';
import { poseDe, type Cena } from './historia';
import { W, H, type Mundo } from './pintura';

export const BONECOS = [
  { id: 'mangueira', nome: 'Desenho de mangueira (anos 1930)', nota: 'cabeça enorme, olhos de torta, braços de mangueira, luvas brancas, filme riscado em cinza' },
  { id: 'haring', nome: 'Haring (anos 1980)', nota: 'figura sem rosto, traço grosso preto, cor chapada, linhas de movimento, fundo vibrante' },
];
const R = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
type P2 = [number, number];
type Fig = { j: Record<string, P2>; head: number; quem: 'mira' | 'theo'; falando: boolean; acao: string; sentado: boolean };

function figuras(c: Cena, lf: number, n: number): Fig[] {
  const lens = 4130, cy = 1207;
  return c.gente.map((p) => { const { pose, anda } = poseDe(p, lf, n, true), x0 = p.acao === 'andar' ? anda : 0, cx = p.acao === 'andar' ? (p.lado > 0 ? W - 220 : 220) + anda * 210 : W / 2 + p.lado * (c.gente.length > 1 ? 250 : 0);
    const cam = camera([x0, 0.95, 5.4], [x0, 0.88, 0], lens, Math.max(170, Math.min(W - 170, cx)), cy), rig = rigFor(p.quem === 'mira' ? MIRA_SPEC : THEO_SPEC, pose), j: Record<string, P2> = {};
    for (const [k, v] of Object.entries(rig.joints)) { const q = project(cam, v as V3); j[k] = [q.x, q.y]; }
    const hd = Math.hypot(j.crown[0] - j.head[0], j.crown[1] - j.head[1]);
    return { j, head: hd, quem: p.quem, falando: true, acao: p.acao, sentado: p.acao === 'sentar' };
  });
}
const arco = (a: P2, b: P2, dobra: number): P2 => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [(a[0] + b[0]) / 2 - dy / l * dobra, (a[1] + b[1]) / 2 + dx / l * dobra]; };

// ================= MANGUEIRA =================
const INK = '#16130f', PAPEL = '#efe7d2';
function mangueira(c: Ctx, cena: Cena, mundo: Mundo, lf: number, n: number) {
  const f2 = Math.floor(lf / 2), t = lf / 30, wob = (i: number, a = 3) => (R(f2 * 13 + i, 5) - .5) * a * 2;   // o traço ferve de 2 em 2 quadros
  const noite = mundo === 'noite', bg = noite ? '#bdb5a0' : PAPEL; c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = noite ? '#a79f89' : '#e3dac2'; for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 42, 1180);   // papel de parede de listras
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7;
  const hz = 1180; c.fillStyle = '#cdc3a8'; c.fillRect(0, hz, W, H - hz); c.beginPath(); c.moveTo(0, hz); c.lineTo(W, hz); c.stroke(); c.strokeStyle = '#8a816c'; c.lineWidth = 4; for (let y = hz + 90; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 7;
  const sol = (x: number, y: number) => { c.fillStyle = '#fbf7ec'; c.beginPath(); c.arc(x, y, 90, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 30, y - 12, 8, 16, 0, 0, 7); c.fill(); } c.beginPath(); c.arc(x, y + 20, 30, .2, Math.PI - .2); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + t; c.beginPath(); c.moveTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110); c.lineTo(x + Math.cos(a) * 150, y + Math.sin(a) * 150); c.stroke(); } };
  if (mundo === 'campo' || mundo === 'praia') { sol(W - 200, 330); c.fillStyle = '#d9d0b8'; c.beginPath(); c.moveTo(0, hz); c.bezierCurveTo(200, hz - 220, 420, hz - 220, 620, hz - 60); c.bezierCurveTo(780, hz - 200, 940, hz - 160, W, hz - 20); c.lineTo(W, hz); c.fill(); c.stroke(); }
  else if (mundo === 'cidade' || mundo === 'noite') { [[40, 480], [300, 360], [560, 520], [800, 400]].forEach(([x, h], i) => { c.fillStyle = i % 2 ? '#d9d0b8' : '#cfc6ac'; c.fillRect(x, hz - h, 210, h); c.strokeRect(x, hz - h, 210, h); c.fillStyle = '#fbf7ec'; for (let y = hz - h + 40; y < hz - 60; y += 90) for (const dx of [36, 120]) { c.fillRect(x + dx, y, 54, 56); c.strokeRect(x + dx, y, 54, 56); } }); if (noite) sol(180, 260); }
  else { c.fillStyle = '#fbf7ec'; c.fillRect(W - 360, 280, 280, 360); c.strokeRect(W - 360, 280, 280, 360); c.beginPath(); c.moveTo(W - 220, 280); c.lineTo(W - 220, 640); c.moveTo(W - 360, 460); c.lineTo(W - 80, 460); c.stroke(); }
  for (const fg of figuras(cena, lf, n)) {
    const sq = 1 + .035 * Math.sin(t * Math.PI * 4), cx0 = fg.j.pelvis[0], base = Math.max(fg.j.ankleL[1], fg.j.ankleR[1]);   // bate no ritmo: aperta e estica em volta dos pés
    c.save(); c.translate(cx0, base); c.scale(1 / sq, sq); c.translate(-cx0, -base);
    const hose = (a: P2, b: P2, w: number, dobra: number, cor = INK) => { const m = arco(a, b, dobra); c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); c.moveTo(a[0] + wob(1, 2), a[1] + wob(2, 2)); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.stroke(); void cor; };
    const luva = (p: P2, a: number) => { c.save(); c.translate(p[0], p[1]); c.rotate(a); c.fillStyle = '#fbf7ec'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 32, 28, 0, 0, 7); c.fill(); c.stroke(); for (const [dx, dy] of [[-22, -22], [-6, -34], [12, -32], [26, -20]]) { c.beginPath(); c.ellipse(dx, dy, 12, 10, 0, 0, 7); c.fill(); c.stroke(); } c.restore(); };
    for (const s of ['L', 'R']) { const hp = fg.j['hip' + s], an = fg.j['ankle' + s]; hose(hp, an, 38, s === 'L' ? 22 : -22); c.fillStyle = INK; c.beginPath(); c.ellipse(an[0] + 22, an[1] + 8, 62, 30, 0, 0, 7); c.fill(); c.fillStyle = '#fbf7ec'; c.beginPath(); c.ellipse(an[0] + 36, an[1] - 4, 14, 7, -.3, 0, 7); c.fill(); }
    const pe = fg.j.pelvis, ch = fg.j.chest, nk = fg.j.neck; c.fillStyle = fg.quem === 'mira' ? '#a9a291' : '#8d8776'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse((pe[0] + ch[0]) / 2, (pe[1] + ch[1]) / 2 - 10, 138, Math.abs(pe[1] - ch[1]) / 2 + 120, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#5e574b'; c.beginPath(); c.ellipse(pe[0], pe[1] + 30, 110, 62, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fbf7ec'; for (const d of [-1, 1]) { c.beginPath(); c.arc(pe[0] + d * 38, pe[1] + 24, 11, 0, 7); c.fill(); c.stroke(); }
    for (const s of ['L', 'R']) { const sh = fg.j['shoulder' + s], wr = fg.j['wrist' + s]; hose(sh, wr, 26, s === 'L' ? -30 : 30); luva(wr, Math.atan2(wr[1] - sh[1], wr[0] - sh[0]) + 1.57); }
    const hr = fg.head * 1.05, hx = fg.j.head[0] + 6, hy = nk[1] - hr * .55; c.fillStyle = '#fbf7ec'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse(hx, hy, hr, hr * .96, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; if (fg.quem === 'mira') { c.beginPath(); c.ellipse(hx, hy - hr * .35, hr * 1.02, hr * .7, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(hx - hr * .95, hy + hr * .1, hr * .25, hr * .5, .3, 0, 7); c.ellipse(hx + hr * .95, hy + hr * .1, hr * .25, hr * .5, -.3, 0, 7); c.fill(); } else { c.beginPath(); c.moveTo(hx - hr * .9, hy - hr * .3); c.quadraticCurveTo(hx, hy - hr * 1.6, hx + hr * .9, hy - hr * .3); c.quadraticCurveTo(hx, hy - hr * .6, hx - hr * .9, hy - hr * .3); c.fill(); }
    for (const d of [-1, 1]) { const ex = hx + d * hr * .36, ey = hy - hr * .02; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(ex, ey, hr * .22, hr * .34, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.moveTo(ex, ey + 6); c.ellipse(ex, ey + 6, hr * .13, hr * .22, 0, -2.2, 3.6); c.closePath(); c.fill(); }   // pupila de torta cortada
    c.fillStyle = INK; c.beginPath(); c.ellipse(hx, hy + hr * .3, hr * .13, hr * .1, 0, 0, 7); c.fill(); const boca = Math.abs(Math.sin(lf * .8)) * .9; c.beginPath(); c.moveTo(hx - hr * .5, hy + hr * .52); c.quadraticCurveTo(hx, hy + hr * (.6 + boca), hx + hr * .5, hy + hr * .52); c.quadraticCurveTo(hx, hy + hr * .5, hx - hr * .5, hy + hr * .52); c.fill();
    if (fg.sentado) { c.fillStyle = '#a39a84'; c.fillRect(pe[0] - 120, pe[1] + 70, 240, 26); c.strokeRect(pe[0] - 120, pe[1] + 70, 240, 26); }
    c.restore();
  }
  // acabamento de filme: cinza quente, grão, poeira, riscos, piscar da lâmpada, janela arredondada
  const im = c.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = g * .96; d[i + 1] = g * .9; d[i + 2] = g * .78; } c.putImageData(im, 0, 0);
  c.fillStyle = `rgba(255,250,235,${.04 + R(f2, 3) * .05})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = R(f2 * 5 + i, 8) < .6 ? 'rgba(20,16,12,.55)' : 'rgba(255,250,235,.6)'; c.fillRect(R(f2 * 5 + i, 1) * W, R(f2 * 5 + i, 2) * H, 2 + R(i, 4) * 5, 2 + R(i, 5) * 5); }
  if (R(Math.floor(f2 / 6), 6) < .5) { c.fillStyle = 'rgba(255,250,235,.3)'; c.fillRect(R(Math.floor(f2 / 6), 7) * W, 0, 3, H); }
  const v = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0d0b09'; c.beginPath(); c.rect(0, 0, W, H); c.roundRect(34, 50, W - 68, H - 100, 90); c.fill('evenodd');
}

// ================= HARING =================
const FUNDO: Record<Mundo, string> = { campo: '#ffe600', cidade: '#1ea7ff', praia: '#ff5fa8', interior: '#ff8a00', noite: '#6a1bff' };
function haring(c: Ctx, cena: Cena, mundo: Mundo, lf: number, n: number) {
  const t = lf / 30, bg = FUNDO[mundo]; c.fillStyle = bg; c.fillRect(0, 0, W, H); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#111'; c.lineWidth = 10; const alt = ['#ffffff', '#111', '#ff2a2a', '#00c853'];
  for (let x = -40; x < W + 80; x += 90) { const y = 1790 + (Math.floor(x / 90) % 2) * 50; c.fillStyle = alt[Math.floor(x / 90) % 4]; c.beginPath(); c.moveTo(x, 1920); c.lineTo(x + 45, y); c.lineTo(x + 90, 1920); c.closePath(); c.fill(); c.stroke(); }   // faixa em zigue-zague
  const coracao = (x: number, y: number, s: number, cor: string) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 40); c.bezierCurveTo(-90, -30, -50, -90, 0, -40); c.bezierCurveTo(50, -90, 90, -30, 0, 40); c.fillStyle = cor; c.fill(); c.lineWidth = 10 / s; c.stroke(); c.restore(); };
  coracao(180, 330 + Math.sin(t * 4) * 14, 1.6, '#ff2a2a'); coracao(W - 190, 520 + Math.cos(t * 4) * 14, 1.2, '#fff');
  const cao = (x: number, y: number) => { c.save(); c.translate(x, y); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 100, 60, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(70, -30); c.lineTo(150, -90); c.lineTo(160, -30); c.lineTo(110, 10); c.fill(); c.stroke(); for (const d of [-60, 50]) { c.fillRect(d, 50, 22, 60); c.strokeRect(d, 50, 22, 60); } c.restore(); };
  if (mundo !== 'interior') cao(W - 250, 1560); else coracao(W - 260, 1500, 1.4, '#fff');
  const cores = ['#ff2a2a', '#1146ff', '#00c853', '#ff5fa8'];
  figuras(cena, lf, n).forEach((fg, i) => {
    const cor = cores[(i + (fg.quem === 'theo' ? 1 : 0)) % 4], quica = Math.abs(Math.sin(t * Math.PI * 3)) * 18, sq = 1 + .05 * Math.sin(t * Math.PI * 6);
    const cx0 = fg.j.pelvis[0], base = Math.max(fg.j.ankleL[1], fg.j.ankleR[1]); c.save(); c.translate(cx0, base - quica); c.scale(1 / sq, sq); c.translate(-cx0, -base);
    const tubo = (pts: P2[], w: number) => { c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = '#111'; c.lineWidth = w + 22; c.stroke(); c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); };
    for (const s of ['L', 'R']) tubo([fg.j['hip' + s], fg.j['knee' + s], fg.j['ankle' + s], [fg.j['ball' + s][0] + 30, fg.j['ball' + s][1]]], 46);
    const pe = fg.j.pelvis, ch = fg.j.chest, nk = fg.j.neck; tubo([pe, ch, nk], 150);
    for (const s of ['L', 'R']) tubo([fg.j['shoulder' + s], fg.j['elbow' + s], fg.j['wrist' + s]], 40);
    const hr = fg.head * 1.05, hx = fg.j.head[0], hy = nk[1] - hr * .9; c.fillStyle = cor; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.ellipse(hx, hy, hr * .95, hr * 1.1, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 9; for (let k = 0; k < 9; k++) { const a = -2.6 + k * .33 + Math.sin(t * 6 + k) * .05; c.beginPath(); c.moveTo(hx + Math.cos(a) * (hr * 1.4), hy + Math.sin(a) * (hr * 1.5)); c.lineTo(hx + Math.cos(a) * (hr * 1.4 + 46), hy + Math.sin(a) * (hr * 1.5 + 46)); c.stroke(); }   // linhas de brilho em volta da cabeça
    for (const s of ['L', 'R']) { const w = fg.j['wrist' + s]; for (let k = 0; k < 3; k++) { const a = -1 + k * 1; c.beginPath(); c.moveTo(w[0] + Math.cos(a) * 52, w[1] + Math.sin(a) * 52 - 20); c.lineTo(w[0] + Math.cos(a) * 92, w[1] + Math.sin(a) * 92 - 20); c.stroke(); } }
    if (fg.sentado) { c.fillStyle = '#111'; c.fillRect(pe[0] - 110, pe[1] + 70, 220, 24); }
    c.restore();
  });
}
export function quadroBoneco(c: Ctx, estilo: string, cena: Cena, mundo: Mundo, lf: number, n: number) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); if (estilo === 'haring') haring(c, cena, mundo, lf, n); else mangueira(c, cena, mundo, lf, n); c.restore(); }
