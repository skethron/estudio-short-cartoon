// animais.ts — quadrúpedes desenhados a partir da anatomia de verdade (proporção entre tronco, pernas, pescoço e cabeça de cada espécie), no traço do personagem jovem:
// contorno preto, cores chapadas, olho simples, perna com joelho/jarrete e pata ou casco. Cada espécie é só uma tabela de medidas; o desenho é um só.
// Espaço 600x1000, chão em y=975, de lado, virado para a direita. Substitui o desenho antigo (elipse com pernas retas) dos bichos grandes.
(() => {
  type Pt = [number, number];
  type Orelha = 'ponta' | 'caida' | 'redonda' | 'lado' | 'grande' | 'longa' | 'nenhuma';
  interface Esp {
    nome: string; escala: number;
    cor: string; barriga: string; esc: string;                                      // pelo, barriga e extremidades (patas, focinho escuro, ponta da orelha)
    L: number; D: number;                                                           // tronco: comprimento e profundidade
    perna: number; larg: number; casco: boolean;                                    // perna: comprimento, espessura, casco (senão pata)
    pesc: number; pAng: number; pLarg?: number;                                     // pescoço: comprimento, ângulo (rad, para cima) e espessura
    r: number; foc: number; focH: number; incl: number; focCor?: string;            // cabeça: raio do crânio, focinho (comprimento, altura), inclinação do focinho
    ore: Orelha; oreCor: string; oreT?: number;
    rabo: 'fino' | 'longo' | 'tufo' | 'toco' | 'cacho' | 'volumoso' | 'crina' | 'peludo' | 'nenhum'; raboCor?: string;
    marca?: 'manchas' | 'listras' | 'girafa'; marcaCor?: string;
    extra?: ('juba' | 'tromba' | 'presa' | 'chifre' | 'chifreG' | 'giba' | 'teta' | 'bigode' | 'crinaPescoco' | 'ossicone' | 'bochecha' | 'la')[];
    nariz: string; jarrete?: number; dobra?: number;
  }
  const ESP: Record<string, Esp> = {
    cachorro: { nome: 'Cachorro', dobra: 0.45, escala: 1, cor: '#c9904f', barriga: '#f2dcb4', esc: '#8a5a2c', L: 250, D: 120, perna: 135, larg: 30, casco: false, pesc: 62, pAng: .75, r: 58, foc: 62, focH: 38, incl: .28, focCor: '#f2dcb4', ore: 'caida', oreCor: '#7a4a24', rabo: 'fino', nariz: '#2a1a1a', extra: [] },
    gato: { nome: 'Gato', dobra: 0.55, escala: .95, cor: '#9a9aa6', barriga: '#e6e6ee', esc: '#6a6a78', L: 215, D: 100, perna: 120, larg: 24, casco: false, pesc: 52, pAng: .95, r: 54, foc: 30, focH: 26, incl: .18, focCor: '#e6e6ee', ore: 'ponta', oreCor: '#e0788e', rabo: 'longo', marca: 'listras', marcaCor: '#6a6a78', nariz: '#e0788e', extra: ['bigode'] },
    cavalo: { nome: 'Cavalo', dobra: 0.9, escala: 1.28, cor: '#a0612e', barriga: '#b97a44', esc: '#2c1a10', L: 320, D: 150, perna: 285, larg: 34, casco: true, pesc: 175, pAng: 1.0, pLarg: 90, r: 46, foc: 118, focH: 56, incl: .95, focCor: '#b97a44', ore: 'ponta', oreCor: '#5a3014', rabo: 'crina', raboCor: '#2c1a10', nariz: '#2a1a1a', extra: ['crinaPescoco'], jarrete: 1 },
    zebra: { nome: 'Zebra', dobra: 0.9, escala: 1.4, cor: '#f4f1ea', barriga: '#ffffff', esc: '#1b1b1f', L: 290, D: 140, perna: 255, larg: 30, casco: true, pesc: 140, pAng: .95, pLarg: 80, r: 44, foc: 105, focH: 52, incl: .95, focCor: '#3a3a40', ore: 'ponta', oreCor: '#1b1b1f', rabo: 'crina', raboCor: '#1b1b1f', marca: 'listras', marcaCor: '#1b1b1f', nariz: '#1b1b1f', extra: ['crinaPescoco'], jarrete: 1 },
    vaca: { nome: 'Vaca', dobra: 0.35, escala: 1.25, cor: '#f4f1ea', barriga: '#f4f1ea', esc: '#2a1f1a', L: 320, D: 175, perna: 165, larg: 40, casco: true, pesc: 78, pAng: .35, pLarg: 100, r: 60, foc: 62, focH: 62, incl: .5, focCor: '#f0a8b0', ore: 'lado', oreCor: '#2a2428', rabo: 'peludo', marca: 'manchas', marcaCor: '#2a2428', nariz: '#c4667a', extra: ['teta', 'chifre'] },
    boi: { nome: 'Boi', dobra: 0.35, escala: 1.3, cor: '#7a5238', barriga: '#9a6a48', esc: '#2a1f1a', L: 330, D: 185, perna: 170, larg: 44, casco: true, pesc: 76, pAng: .3, pLarg: 110, r: 64, foc: 62, focH: 62, incl: .5, focCor: '#c9a07a', ore: 'lado', oreCor: '#4a2f1e', rabo: 'peludo', nariz: '#2a1a1a', extra: ['chifreG', 'giba'] },
    porco: { nome: 'Porco', dobra: 0.3, escala: 1.05, cor: '#f2a6b4', barriga: '#f8c8d0', esc: '#d4808f', L: 270, D: 150, perna: 85, larg: 34, casco: true, pesc: 30, pAng: .1, pLarg: 120, r: 70, foc: 46, focH: 58, incl: .35, focCor: '#e88a9c', ore: 'caida', oreCor: '#e88a9c', rabo: 'cacho', raboCor: '#d4808f', nariz: '#8a3a4a', extra: [] },
    leao: { nome: 'Leão', dobra: 0.4, escala: 1.3, cor: '#d9a441', barriga: '#f0d79a', esc: '#a9742a', L: 290, D: 140, perna: 170, larg: 42, casco: false, pesc: 70, pAng: .55, pLarg: 100, r: 56, foc: 44, focH: 40, incl: .3, focCor: '#f4e0b0', ore: 'redonda', oreCor: '#8a4a1e', rabo: 'tufo', raboCor: '#8a4a1e', nariz: '#5a2a1a', extra: ['juba', 'bigode'] },
    urso: { nome: 'Urso', dobra: 0.2, escala: 1.55, cor: '#8a5a32', barriga: '#8a5a32', esc: '#4a2f18', L: 290, D: 190, perna: 150, larg: 56, casco: false, pesc: 40, pAng: .3, pLarg: 120, r: 64, foc: 56, focH: 46, incl: .3, focCor: '#d9b27a', ore: 'redonda', oreCor: '#e0a898', rabo: 'toco', nariz: '#1a0f08', extra: [] },
    elefante: { nome: 'Elefante', dobra: 0, escala: 1.9, cor: '#9aa3b2', barriga: '#aab3c0', esc: '#7a8494', L: 350, D: 230, perna: 200, larg: 78, casco: false, pesc: 34, pAng: .1, pLarg: 170, r: 96, foc: 30, focH: 60, incl: .5, focCor: '#9aa3b2', ore: 'grande', oreCor: '#c9a0a8', rabo: 'fino', nariz: '#7a8494', extra: ['tromba', 'presa'] },
    girafa: { nome: 'Girafa', dobra: 0.5, escala: 2.2, cor: '#f2c14e', barriga: '#f6d98a', esc: '#8a5a32', L: 240, D: 120, perna: 340, larg: 24, casco: true, pesc: 330, pAng: 1.27, pLarg: 70, r: 36, foc: 66, focH: 36, incl: .45, focCor: '#f6d98a', ore: 'lado', oreCor: '#d9a02e', rabo: 'fino', marca: 'girafa', marcaCor: '#b8651e', nariz: '#6a3a1a', extra: ['ossicone'], jarrete: 1 },
    raposa: { nome: 'Raposa', escala: .8, cor: '#e07a2a', barriga: '#fff4e0', esc: '#2a1f1a', L: 215, D: 88, perna: 110, larg: 20, casco: false, pesc: 50, pAng: .5, r: 44, foc: 80, focH: 28, incl: .22, focCor: '#fff4e0', ore: 'ponta', oreCor: '#2a1f1a', oreT: 1.3, rabo: 'volumoso', nariz: '#1b1b1f', extra: ['bigode', 'bochecha'] },
    lobo: { nome: 'Lobo', escala: 1.15, cor: '#8d939e', barriga: '#d9dde4', esc: '#4a4f5a', L: 275, D: 115, perna: 185, larg: 27, casco: false, pesc: 70, pAng: .6, r: 52, foc: 88, focH: 34, incl: .25, focCor: '#d9dde4', ore: 'ponta', oreCor: '#5a5f6a', rabo: 'volumoso', raboCor: '#7a808c', nariz: '#1b1b1f', extra: ['bochecha'] },
    ovelha: { nome: 'Ovelha', escala: 1, cor: '#f4f1ea', barriga: '#ece8dc', esc: '#2a2630', L: 240, D: 150, perna: 120, larg: 22, casco: true, pesc: 40, pAng: .55, r: 42, foc: 46, focH: 36, incl: .5, focCor: '#3a3440', ore: 'lado', oreCor: '#3a3440', rabo: 'toco', nariz: '#1b1b1f', extra: ['la'] },
  };

  // ---------- geometria ----------
  const rot = (p: Pt, o: Pt, a: number): Pt => { const dx = p[0] - o[0], dy = p[1] - o[1], c = Math.cos(a), s = Math.sin(a); return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c]; };
  // Catmull-Rom entre pontos (x, y, largura)
  const suaviza = (P: [number, number, number][], n = 6): [number, number, number][] => { const o: [number, number, number][] = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (u: number, v: number, w: number, z: number) => .5 * ((2 * v) + (-u + w) * t + (2 * u - 5 * v + 4 * w - z) * t2 + (-u + 3 * v - 3 * w + z) * t3); o.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1]), f(a[2], b[2], c[2], d[2])]); } } o.push(P[P.length - 1]); return o; };
  // membro/tromba/pescoço: traço com espessura variável, vira um polígono com contorno
  const traco = (c: Ctx, P: [number, number, number][], cor: string, lw = 11, ponta = true) => {
    const S = suaviza(P), Lf: Pt[] = [], Rt: Pt[] = [];
    S.forEach((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m; Lf.push([q[0] + nx * q[2] / 2, q[1] + ny * q[2] / 2]); Rt.push([q[0] - nx * q[2] / 2, q[1] - ny * q[2] / 2]); });
    blob(c, cor, () => { c.moveTo(Lf[0][0], Lf[0][1]); Lf.forEach(q => c.lineTo(q[0], q[1])); if (ponta) { const e = S[S.length - 1]; c.quadraticCurveTo(e[0] + (e[0] - S[S.length - 2][0]) * 1.2, e[1] + (e[1] - S[S.length - 2][1]) * 1.2, Rt[Rt.length - 1][0], Rt[Rt.length - 1][1]); } for (let i = Rt.length - 1; i >= 0; i--) c.lineTo(Rt[i][0], Rt[i][1]); c.closePath(); }, lw);
  };

  function desenha(c: Ctx, o: any, id: string) {
    const E = ESP[id], t = o.t || 0, W = o.walk != null, wk = o.walk || 0, wa = W ? Math.min(1.6, o.walkAmp || 1) : 0, fa = o.face || 'neutro', lid = o.lid ?? 1;
    const bob = Math.sin(t * .14) * 3 - (W ? Math.abs(Math.sin(wk)) * 9 * wa : 0), cx = 285, L = E.L, D = E.D, yB = 975 - E.perna + bob;        // yB: linha da barriga
    const x0 = cx - L / 2, x1 = cx + L / 2, yT = yB - D;                                                                                                // yT: linha das costas
    const ombro: Pt = [x1 - .1 * L, yT + .12 * D];
    const aberta = ['riso', 'grito', 'euforia', 'surpresa', 'gargalhada', 'chocado', 'furioso'].includes(fa);
    c.save();
    // ---- pernas (as de longe mais escuras): joelho e jarrete de verdade ----
    const perna = (hx: number, tras: boolean, longe: boolean, fase: number) => {
      const sw = W ? Math.sin(wk + fase) * .5 * wa : 0, lev = W ? Math.max(0, Math.cos(wk + fase)) * 18 * wa : 0, hip: Pt = [hx, yB - D * .1], len = 975 - hip[1], lg = E.larg, cor = longe ? E.esc === '#2a1f1a' || E.casco ? shade(E.cor, -.16) : shade(E.cor, -.16) : E.cor;
      // pontos da perna (quadril, joelho, jarrete, tornozelo, pata); a de trás dobra para a frente no joelho e para trás no jarrete
      const dz = E.dobra ?? .55, raw: Pt[] = tras ? [hip, [hx + len * .13 * dz, hip[1] + len * .36], [hx - len * .05 * dz, hip[1] + len * .66], [hx - len * .01 * dz, hip[1] + len * .86], [hx + 4, 975 - 6]] : [hip, [hx - len * .01 * dz, hip[1] + len * .34], [hx + len * .02 * dz, hip[1] + len * .62], [hx + len * .01 * dz, hip[1] + len * .86], [hx + 4, 975 - 6]];
      const ws = tras ? [lg * 1.45, lg * 1.1, lg * .9, lg * .76, lg * .72] : [lg * 1.25, lg * 1.0, lg * .86, lg * .78, lg * .74];
      const P = raw.map((q, i) => { const r = i === 0 ? q : rot(q, hip, sw); return [r[0], r[1] - lev * (i / 4), ws[i]] as [number, number, number]; });
      traco(c, P, cor, 11, false);
      const fim = P[P.length - 1];
      if (E.casco) blob(c, E.esc, () => c.roundRect(fim[0] - lg * .42, fim[1] - 6 - lev * 0, lg * .84, 26, 8), 11); else blob(c, longe ? shade(E.esc, -.1) : E.esc, () => c.ellipse(fim[0] + lg * .2, fim[1] + 4, lg * .72, 15, 0, 0, 7), 11);
    };
    perna(x0 + .2 * L, true, true, Math.PI); perna(x1 - .22 * L, false, true, 0);
    // ---- rabo ----
    const rb: Pt = [x0 + .04 * L, yT + .22 * D], rc = E.raboCor || E.cor, sw2 = Math.sin(t * .35) * 14;
    if (E.rabo === 'fino') { traco(c, [[rb[0], rb[1], 14], [rb[0] - 40, rb[1] + 20, 12], [rb[0] - 60, rb[1] + 70 + sw2 * .3, 10]], rc, 9); if (id === 'girafa') blob(c, E.esc, () => c.ellipse(rb[0] - 62, rb[1] + 86 + sw2 * .3, 11, 26, 0, 0, 7), 9); if (id === 'elefante') blob(c, E.esc, () => c.ellipse(rb[0] - 60, rb[1] + 100, 9, 22, 0, 0, 7), 9); }
    if (E.rabo === 'longo') traco(c, [[rb[0], rb[1], 16], [rb[0] - 60, rb[1] + 10, 14], [rb[0] - 90, rb[1] - 50, 12], [rb[0] - 80 + sw2, rb[1] - 130, 12]], rc, 10);
    if (E.rabo === 'tufo') { traco(c, [[rb[0], rb[1], 15], [rb[0] - 50, rb[1] + 40, 13], [rb[0] - 62, rb[1] + 120, 11]], rc, 9); blob(c, E.raboCor || '#8a4a1e', () => c.ellipse(rb[0] - 62, rb[1] + 140, 17, 34, .05, 0, 7), 10); }
    if (E.rabo === 'peludo') { traco(c, [[rb[0], rb[1], 14], [rb[0] - 30, rb[1] + 70, 12], [rb[0] - 34, rb[1] + 150, 10]], rc, 9); blob(c, '#2a2428', () => c.ellipse(rb[0] - 34, rb[1] + 168, 17, 34, 0, 0, 7), 10); }
    if (E.rabo === 'toco') blob(c, rc, () => c.ellipse(rb[0] - 6, rb[1] + 4, 24, 22, 0, 0, 7), 11);
    if (E.rabo === 'cacho') { c.beginPath(); for (let a = 0; a < 12; a += .3) c.lineTo(rb[0] - 4 - Math.cos(a) * a * 3.4, rb[1] - 6 + Math.sin(a) * a * 3.4); c.lineWidth = 14; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 7; c.strokeStyle = E.raboCor || E.esc; c.stroke(); }
    if (E.rabo === 'volumoso') { blob(c, rc, () => { c.moveTo(rb[0] + 8, rb[1] - 8); c.bezierCurveTo(rb[0] - 70, rb[1] - 70, rb[0] - 150, rb[1] - 20, rb[0] - 120, rb[1] + 50); c.bezierCurveTo(rb[0] - 90, rb[1] + 20, rb[0] - 40, rb[1] + 60, rb[0] + 8, rb[1] + 26); c.closePath(); }, 12); blob(c, '#ffffff', () => { c.moveTo(rb[0] - 100, rb[1] - 10); c.bezierCurveTo(rb[0] - 140, rb[1] - 10, rb[0] - 155, rb[1] + 10, rb[0] - 122, rb[1] + 48); c.bezierCurveTo(rb[0] - 112, rb[1] + 30, rb[0] - 100, rb[1] + 10, rb[0] - 100, rb[1] - 10); c.closePath(); }, 0); }
    if (E.rabo === 'crina') blob(c, rc, () => { c.moveTo(rb[0] + 6, rb[1] - 10); c.bezierCurveTo(rb[0] - 50, rb[1] + 10, rb[0] - 80, rb[1] + 100, rb[0] - 50, rb[1] + 200); c.bezierCurveTo(rb[0] - 40, rb[1] + 120, rb[0] - 10, rb[1] + 60, rb[0] + 14, rb[1] + 34); c.closePath(); }, 11);
    // ---- pescoço ----
    const nx = Math.cos(E.pAng), ny = -Math.sin(E.pAng), cab: Pt = [ombro[0] + nx * E.pesc * 1, ombro[1] + ny * E.pesc * 1 + (E.pesc > 150 ? 6 : 0)];
    const base = E.pLarg || D * .6;
    if (E.extra && E.extra.includes('crinaPescoco')) { const dk = E.raboCor || E.esc; blob(c, dk, () => { c.moveTo(ombro[0] - 20, ombro[1] - 30); c.quadraticCurveTo(ombro[0] + nx * E.pesc * .4 - 30, ombro[1] + ny * E.pesc * .5 - 30, cab[0] - 24, cab[1] - E.r * .75); c.lineTo(cab[0] + 4, cab[1] - E.r * .7); c.quadraticCurveTo(ombro[0] + nx * E.pesc * .5 + 6, ombro[1] + ny * E.pesc * .5 - 4, ombro[0] + 8, ombro[1] + 16); c.closePath(); }, 11); }
    traco(c, [[ombro[0] - 8, ombro[1] + 18, base], [ombro[0] + nx * E.pesc * .5, ombro[1] + ny * E.pesc * .5 + 8, base * .72], [cab[0], cab[1], Math.min(base * .6, E.r * 1.35)]], E.cor, 12, false);
    if (E.marca === 'girafa') { c.save(); c.beginPath(); c.moveTo(ombro[0] - 40, ombro[1] + 30); c.lineTo(cab[0] - 34, cab[1]); c.lineTo(cab[0] + 34, cab[1]); c.lineTo(ombro[0] + 30, ombro[1] + 30); c.clip(); for (let i = 0; i < 7; i++) { const k = i / 6, px = ombro[0] + (cab[0] - ombro[0]) * k + (i % 2 ? 12 : -10), py = ombro[1] + (cab[1] - ombro[1]) * k; blob(c, E.marcaCor!, () => c.ellipse(px, py, 18 - k * 5, 24 - k * 7, .3, 0, 7), 0); } c.restore(); }
    // ---- tronco ----
    const corpo = () => { c.moveTo(x0 + .05 * L, yB - D * .12); c.bezierCurveTo(x0 - .05 * L, yB - D * .4, x0 - .03 * L, yT + D * .18, x0 + .12 * L, yT + D * .02); c.bezierCurveTo(x0 + .35 * L, yT - D * .04, x0 + .65 * L, yT - D * .03, x1 - .12 * L, yT + D * .02); c.bezierCurveTo(x1 + .02 * L, yT + D * .1, x1 + .06 * L, yB - D * .4, x1 - .04 * L, yB - D * .08); c.bezierCurveTo(x1 - .2 * L, yB + D * .06, x0 + .3 * L, yB + D * .02, x0 + .05 * L, yB - D * .12); c.closePath(); };
    if (E.extra && E.extra.includes('la')) { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, px = cx + Math.cos(a) * L * .45, py = yB - D * .5 + Math.sin(a) * D * .52; blob(c, E.cor, () => c.arc(px, py, D * .3, 0, 7), 11); } }
    if (E.extra && E.extra.includes('giba')) blob(c, E.cor, () => c.ellipse(x1 - .22 * L, yT + 4, 70, 50, .2, 0, 7), 13);
    blob(c, E.cor, corpo, 14);
    c.save(); c.beginPath(); corpo(); c.clip();
    blob(c, E.barriga, () => c.ellipse(cx + 10, yB + D * .22, L * .5, D * .42, 0, 0, 7), 0);                                    // barriga mais clara
    const mc = E.marcaCor || '#2a2428';
    if (E.marca === 'manchas') for (const [px, py, rx, ry, a] of [[x0 + .22 * L, yT + .3 * D, 50, 40, .3], [x0 + .6 * L, yT + .55 * D, 44, 56, -.2], [x0 + .4 * L, yB - .1 * D, 36, 28, 0], [x1 - .1 * L, yT + .2 * D, 26, 34, .4]] as number[][]) blob(c, mc, () => c.ellipse(px, py, rx, ry, a, 0, 7), 0);
    if (E.marca === 'listras') for (let i = 0; i < (id === 'zebra' ? 11 : 6); i++) { const px = x0 + .06 * L + i * L * (id === 'zebra' ? .085 : .16); traco(c, [[px, yT - 6, id === 'zebra' ? 15 : 9], [px + 12, yT + D * .45, id === 'zebra' ? 11 : 7], [px - 4, yB + 6, id === 'zebra' ? 8 : 5]], mc, 0, true); }
    if (E.marca === 'girafa') for (const [px, py, r] of [[x0 + .2 * L, yT + .3 * D, 22], [x0 + .5 * L, yT + .22 * D, 26], [x0 + .72 * L, yT + .5 * D, 20], [x0 + .35 * L, yB - .2 * D, 24], [x0 + .08 * L, yT + .6 * D, 16], [x0 + .62 * L, yB - .1 * D, 17]] as number[][]) blob(c, mc, () => { c.moveTo(px - r, py - r * .3); c.lineTo(px - r * .3, py - r); c.lineTo(px + r * .8, py - r * .7); c.lineTo(px + r, py + r * .4); c.lineTo(px + r * .2, py + r); c.lineTo(px - r * .8, py + r * .6); c.closePath(); }, 0);
    c.restore();
    c.beginPath(); corpo(); c.lineWidth = 14; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
    if (E.extra && E.extra.includes('teta')) { blob(c, '#f0a8b0', () => c.ellipse(x0 + .3 * L, yB + D * .1, 44, 26, 0, 0, 7), 11); for (const dx of [-12, 14]) blob(c, '#e08a98', () => c.ellipse(x0 + .3 * L + dx, yB + D * .1 + 28, 7, 15, 0, 0, 7), 6); }
    perna(x0 + .12 * L, true, false, 0); perna(x1 - .1 * L, false, false, Math.PI);                                                    // pernas de perto, por cima do tronco
    // ---- cabeça ----
    const H = cab, r = E.r, sa = E.incl, sc: Pt = [H[0] + Math.cos(sa) * (r * .45 + E.foc * .5), H[1] + Math.sin(sa) * (r * .45 + E.foc * .5)];
    if (E.extra && E.extra.includes('juba')) { blob(c, '#8a4a1e', () => c.ellipse(H[0] - 14, H[1] + 8, r + 46, r + 48, 0, 0, 7), 16); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; blob(c, '#8a4a1e', () => c.arc(H[0] - 14 + Math.cos(a) * (r + 46), H[1] + 8 + Math.sin(a) * (r + 48), 19, 0, 7), 0); } }
    if (E.ore === 'grande') { blob(c, E.cor, () => c.ellipse(H[0] - r * .55, H[1] + r * .12, r * .82, r * 1.06, .18, 0, 7), 15); blob(c, E.oreCor, () => c.ellipse(H[0] - r * .55, H[1] + r * .14, r * .5, r * .76, .18, 0, 7), 0); }
    // orelhas de trás
    const oT = E.oreT || 1, topo: Pt = [H[0] - r * .1, H[1] - r * .85];
    if (E.ore === 'ponta') for (const d of [0, 1]) { const ox = topo[0] - 8 + d * r * .6; blob(c, E.cor, () => { c.moveTo(ox - r * .3, topo[1] + r * .25); c.lineTo(ox + d * 6, topo[1] - r * .9 * oT); c.lineTo(ox + r * .3, topo[1] + r * .2); c.closePath(); }, 12); blob(c, E.oreCor, () => { c.moveTo(ox - r * .16, topo[1] + r * .15); c.lineTo(ox + d * 5, topo[1] - r * .62 * oT); c.lineTo(ox + r * .16, topo[1] + r * .13); c.closePath(); }, 0); }
    if (E.ore === 'redonda') for (const d of [0, 1]) { const ox = H[0] - r * .45 + d * r * .85; blob(c, E.cor, () => c.arc(ox, H[1] - r * .8, r * .34, 0, 7), 12); blob(c, E.oreCor, () => c.arc(ox, H[1] - r * .78, r * .18, 0, 7), 0); }
    if (E.extra && E.extra.includes('ossicone')) for (const d of [0, 1]) { const ox = H[0] - r * .1 + d * r * .5; line(c, [[ox, H[1] - r * .8], [ox + 4, H[1] - r * 1.6]], 13, INK); line(c, [[ox, H[1] - r * .8], [ox + 4, H[1] - r * 1.6]], 6, E.cor); dot(c, ox + 4, H[1] - r * 1.68, 12, E.esc); }
    if (E.extra && (E.extra.includes('chifre') || E.extra.includes('chifreG'))) { const g = E.extra.includes('chifreG'); for (const d of [-1, 1]) { const bx = H[0] - 6 + d * r * .35, by = H[1] - r * .82; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + d * (g ? 100 : 34), by - (g ? 22 : 40), bx + d * (g ? 78 : 40), by - (g ? 112 : 72)); c.lineWidth = g ? 24 : 20; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = g ? 11 : 9; c.strokeStyle = '#f1e6c8'; c.stroke(); } }
    blob(c, E.cor, () => c.ellipse(H[0], H[1], r, r * .94, 0, 0, 7), 14);                                                            // crânio
    if (E.marca === 'manchas') blob(c, mc, () => c.ellipse(H[0] - r * .3, H[1] - r * .4, r * .36, r * .42, .4, 0, 7), 0);
    if (E.marca === 'listras' && id === 'zebra') for (let i = 0; i < 4; i++) traco(c, [[H[0] - r * .7 + i * r * .32, H[1] - r * .9, 9], [H[0] - r * .55 + i * r * .32, H[1] + r * .2, 6]], mc, 0, true);
    if (E.marca === 'girafa') for (const [px, py, rr] of [[H[0] - r * .3, H[1] - r * .4, 10], [H[0] + r * .1, H[1] - r * .6, 8]] as number[][]) blob(c, mc, () => c.arc(px, py, rr, 0, 7), 0);
    // focinho
    blob(c, E.focCor || E.cor, () => c.ellipse(sc[0], sc[1], E.foc * .5 + r * .22, E.focH * .5, sa, 0, 7), 13);
    const ponta: Pt = [sc[0] + Math.cos(sa) * (E.foc * .5 + r * .1), sc[1] + Math.sin(sa) * (E.foc * .5 + r * .1)];
    if (E.extra && E.extra.includes('bochecha')) blob(c, '#ffffff', () => { c.moveTo(H[0] + r * .1, H[1] + r * .5); c.lineTo(sc[0] - 8, sc[1] + E.focH * .5); c.lineTo(H[0] - r * .1, H[1] + r * .95); c.closePath(); }, 0);
    if (E.ore === 'caida') blob(c, E.oreCor, () => { c.moveTo(H[0] - r * .62, H[1] - r * .55); c.quadraticCurveTo(H[0] - r * 1.15, H[1] - r * .1, H[0] - r * .92, H[1] + r * .85); c.quadraticCurveTo(H[0] - r * .45, H[1] + r * .45, H[0] - r * .3, H[1] - r * .62); c.closePath(); }, 13);
    if (E.ore === 'lado') blob(c, E.oreCor, () => c.ellipse(H[0] - r * .85, H[1] - r * .35, r * .5, r * .22, id === 'girafa' ? -.25 : -.45, 0, 7), 11);
    // tromba e presas (elefante)
    if (E.extra && E.extra.includes('tromba')) { traco(c, [[ponta[0] - 24, ponta[1] - 24, r * .62], [ponta[0] + 20, ponta[1] + 70, r * .5], [ponta[0] + 24, ponta[1] + 160, r * .4], [ponta[0] - 10, ponta[1] + 230, r * .3]], E.cor, 13, true); for (const yy of [60, 100, 140, 180]) line(c, [[ponta[0] + 4, ponta[1] + yy], [ponta[0] + 34, ponta[1] + yy + 4]], 4, E.esc); }
    if (E.extra && E.extra.includes('presa')) blob(c, '#fff6e0', () => { c.moveTo(ponta[0] - 36, ponta[1] + 6); c.quadraticCurveTo(ponta[0] + 36, ponta[1] + 50, ponta[0] + 70, ponta[1] - 20); c.lineTo(ponta[0] + 56, ponta[1] - 28); c.quadraticCurveTo(ponta[0] + 20, ponta[1] + 16, ponta[0] - 40, ponta[1] - 12); c.closePath(); }, 10);
    // nariz, boca, bigode e olho
    if (!(E.extra && E.extra.includes('tromba'))) { blob(c, E.nariz, () => c.ellipse(ponta[0] - 2, ponta[1] - E.focH * .12, id === 'porco' ? 9 : 12, id === 'cavalo' || id === 'zebra' ? 8 : 10, sa, 0, 7), 7); if (id === 'porco' || id === 'vaca' || id === 'boi') { dot(c, ponta[0] - 24, ponta[1] - 4, 8, E.nariz); } }
    const mx = ponta[0] - E.foc * .4, my = ponta[1] + E.focH * .28;
    if (aberta) blob(c, '#5a1a2a', () => { c.moveTo(mx - 16, my - 8); c.quadraticCurveTo(mx + 8, my + 40, mx + E.foc * .5, my - 6); c.closePath(); }, 9); else curva(c, [mx - 10, my - 2], [mx + E.foc * .22, my + (['contente', 'sorriso', 'riso'].includes(fa) ? 14 : 5)], [ponta[0] - 6, my - 4], 7, INK);
    if (E.extra && E.extra.includes('bigode')) for (const d of [-1, 1]) for (const dy of [-6, 8]) line(c, [[ponta[0] - 16, ponta[1] + dy], [ponta[0] + 56, ponta[1] + dy + d * 14]], 4, 'rgba(255,255,255,.9)');
    olhoBicho(c, H[0] + r * .36, H[1] - r * .12, fa, lid, Math.max(15, Math.min(26, r * .4)));
    c.restore();
  }
  const shade = (hex: string, k: number): string => { const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return `#${[f(n >> 16 & 255), f(n >> 8 & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('')}`; };

  for (const id of Object.keys(ESP)) { const E = ESP[id]; CHARS[id] = { ...(CHARS[id] || {}), nome: E.nome, escala: E.escala, vivo: true, draw: (c: Ctx, o: any) => desenha(c, o || {}, id), o: {} }; }
  window.ANIMAIS_QUAD = Object.keys(ESP);
})();
