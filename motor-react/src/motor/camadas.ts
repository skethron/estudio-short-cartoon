// CAMADAS DE FINALIZAÇÃO do Motor novo (estudo da Fábrica de Canais): legendas em 16 estilos, elementos na tela
// (número, título, local, comparação, manchete), movimento de câmera por cena e transições entre cenas.
type C = CanvasRenderingContext2D;
export const W = 1080, H = 1920;

// ---------- legendas ----------
export type LegendaCfg = { estilo: string; fonte: string; tam: number; linhas: 1 | 2; y: number; maiusc: boolean };
export const LEGENDA_PADRAO: LegendaCfg = { estilo: 'padrao', fonte: '', tam: 58, linhas: 1, y: .84, maiusc: false };
export const FONTES_LEGENDA: { id: string; nome: string; fam: string }[] = [
  { id: '', nome: 'A do estilo', fam: '' }, { id: 'anton', nome: 'Anton', fam: 'Anton-400' }, { id: 'poppins', nome: 'Poppins', fam: 'Poppins-800' }, { id: 'bangers', nome: 'Bangers', fam: 'Bangers-400' },
  { id: 'archivo', nome: 'Archivo Black', fam: 'ArchivoBlack-400' }, { id: 'playfair', nome: 'Playfair Display', fam: 'PlayfairDisplay-700i' }, { id: 'inter', nome: 'Inter', fam: 'Inter-var' }, { id: 'lilita', nome: 'Lilita One', fam: 'LilitaOne-400' },
];
type Est = { id: string; nome: string; fam: string; tam: number; cor: string; contorno: number; caixa?: string; modo: 'grupo' | 'palavra' | 'karaoke' | 'destaque' | 'maquina' | 'nenhum'; dest?: string; sombra?: number; brilho?: string; maiusc?: boolean; pop?: boolean; italico?: boolean };
export const ESTILOS_LEGENDA: Est[] = [
  { id: 'padrao', nome: 'Padrão do estúdio', fam: 'Poppins-800', tam: 1, cor: '#fff', contorno: 16, modo: 'grupo' },
  { id: 'documentario', nome: 'Documentário', fam: 'Anton-400', tam: .9, cor: '#fff', contorno: 0, sombra: 14, modo: 'grupo' },
  { id: 'caixa', nome: 'Caixa', fam: 'Poppins-800', tam: .8, cor: '#fff', contorno: 0, caixa: 'rgba(0,0,0,.8)', modo: 'grupo' },
  { id: 'karaoke', nome: 'Karaokê', fam: 'Anton-400', tam: 1, cor: '#fff', contorno: 12, dest: '#ffd21f', modo: 'karaoke' },
  { id: 'destaque', nome: 'Destaque', fam: 'Anton-400', tam: 1, cor: '#fff', contorno: 14, dest: '#ff7a1a', modo: 'destaque' },
  { id: 'impacto', nome: 'Impacto', fam: 'Anton-400', tam: 1.15, cor: '#fff', contorno: 20, maiusc: true, pop: true, modo: 'grupo' },
  { id: 'palavra', nome: 'Palavra a palavra', fam: 'Anton-400', tam: 1.5, cor: '#fff', contorno: 18, maiusc: true, pop: true, modo: 'palavra' },
  { id: 'neon', nome: 'Neon', fam: 'Poppins-800', tam: .95, cor: '#bff', contorno: 0, brilho: '#0ff', maiusc: true, modo: 'grupo' },
  { id: 'cinema', nome: 'Cinema', fam: 'PlayfairDisplay-700i', tam: .85, cor: '#f4efe4', contorno: 0, sombra: 10, modo: 'grupo' },
  { id: 'tarja', nome: 'Tarja', fam: 'Poppins-800', tam: .85, cor: '#111', contorno: 0, caixa: '#ffd21f', modo: 'grupo' },
  { id: 'minima', nome: 'Mínima', fam: 'Inter-var', tam: .6, cor: '#fff', contorno: 0, sombra: 8, modo: 'grupo' },
  { id: 'amarela', nome: 'Amarela', fam: 'Anton-400', tam: 1, cor: '#ffd21f', contorno: 14, modo: 'grupo' },
  { id: 'forte', nome: 'Forte', fam: 'ArchivoBlack-400', tam: 1, cor: '#fff', contorno: 20, maiusc: true, modo: 'grupo' },
  { id: 'maquina', nome: 'Máquina de escrever', fam: 'Courier New', tam: .8, cor: '#e8ffe8', contorno: 0, caixa: 'rgba(0,0,0,.85)', modo: 'maquina' },
  { id: 'jornal', nome: 'Jornal', fam: 'Poppins-800', tam: .85, cor: '#fff', contorno: 0, caixa: '#b3122a', modo: 'grupo' },
  { id: 'sem', nome: 'Sem legenda', fam: '', tam: 1, cor: '#fff', contorno: 0, modo: 'nenhum' },
];
const palavras = (s: string) => s.split(/\s+/).filter(Boolean);
export function desenhaLegenda(c: C, cfg0: LegendaCfg | undefined, fala: string, lf: number, n: number) {
  const cfg = { ...LEGENDA_PADRAO, ...cfg0 }, e = ESTILOS_LEGENDA.find((x) => x.id === cfg.estilo) ?? ESTILOS_LEGENDA[0]; if (e.modo === 'nenhum') return;
  let pal = palavras(fala); if (!pal.length) return; const t = lf / Math.max(1, n), maiusc = cfg.maiusc || e.maiusc; if (maiusc) pal = pal.map((p) => p.toLocaleUpperCase('pt-BR'));
  const grupo = e.modo === 'palavra' ? 1 : e.modo === 'maquina' ? 99 : cfg.linhas === 2 ? 6 : 3, grupos: string[][] = []; for (let i = 0; i < pal.length; i += grupo) grupos.push(pal.slice(i, i + grupo));
  const gi = Math.min(grupos.length - 1, Math.floor(t * grupos.length)), g = grupos[gi], tg = Math.max(0, Math.min(1, t * grupos.length - gi)), lfg = tg * (n / grupos.length);
  let mostra = g; if (e.modo === 'maquina') { const todos = g.join(' '), k = Math.max(1, Math.round(todos.length * Math.min(1, t * 1.15))); mostra = palavras(todos.slice(0, k)); }
  const fam = FONTES_LEGENDA.find((f) => f.id === cfg.fonte)?.fam || e.fam, px = Math.round(cfg.tam * 1.3 * e.tam), fonte = `${e.italico ? 'italic ' : ''}${fam === 'Courier New' ? 'bold ' : ''}${px}px "${fam}", Impact, "Arial Black", Arial, sans-serif`;
  c.save(); c.font = fonte; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const esp = c.measureText(' ').width, max = 960, linhas: { ws: { w: string; x: number; i: number }[]; larg: number }[] = []; let atual: { w: string; x: number; i: number }[] = [], x = 0;
  mostra.forEach((w, i) => { const l = c.measureText(w).width; if (x + l > max && atual.length) { linhas.push({ ws: atual, larg: x - esp }); atual = []; x = 0; } atual.push({ w, x, i }); x += l + esp; }); if (atual.length) linhas.push({ ws: atual, larg: x - esp });
  const lh = px * 1.15, alt = linhas.length * lh, cy = H * cfg.y, cx = W / 2, k = e.pop ? Math.min(1, .82 + lfg / 5 * .18) : 1;
  c.translate(cx, cy); c.scale(k, k);
  if (e.caixa) { const lm = Math.max(...linhas.map((l) => l.larg)), pad = px * .35; c.fillStyle = e.caixa; c.beginPath(); c.roundRect(-lm / 2 - pad, -alt / 2 - pad * .6, lm + pad * 2, alt + pad * 1.2, px * .18); c.fill(); }
  const cur = e.modo === 'karaoke' || e.modo === 'destaque' ? Math.min(mostra.length - 1, Math.floor(tg * mostra.length)) : -1;
  linhas.forEach((l, li) => l.ws.forEach(({ w, x: wx, i }) => { const px0 = -l.larg / 2 + wx, py = -alt / 2 + lh * (li + .5), ativa = e.modo === 'karaoke' ? i <= cur : e.modo === 'destaque' ? i === cur : false;
    if (e.sombra) { c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = e.sombra; c.shadowOffsetY = 3; }
    if (e.brilho) { c.shadowColor = e.brilho; c.shadowBlur = 16; }
    if (e.contorno) { c.strokeStyle = '#111'; c.lineWidth = e.contorno * (px / 76); c.strokeText(w, px0, py); }
    c.fillStyle = ativa && e.dest ? e.dest : e.cor; c.fillText(w, px0, py); c.shadowBlur = 0; c.shadowOffsetY = 0; }));
  c.restore();
}

// ---------- elementos na tela ----------
export type Elemento = { tipo: 'numero' | 'titulo' | 'local' | 'comparacao' | 'manchete'; texto: string; sub?: string; de?: number; ate?: number };
export const TIPOS_ELEMENTO: { id: Elemento['tipo']; nome: string; dica: string; texto: string; sub?: string }[] = [
  { id: 'numero', nome: 'Número', dica: 'um número grande com legenda embaixo', texto: '168,4 mil', sub: 'pontos nesta sexta' },
  { id: 'titulo', nome: 'Título', dica: 'faixa de título com linha vermelha', texto: 'TUDO EXPLODIU', sub: 'Nesta sexta' },
  { id: 'local', nome: 'Local', dica: 'etiqueta de lugar no canto', texto: 'João Pessoa, PB' },
  { id: 'comparacao', nome: 'Comparação', dica: 'dois lados lado a lado', texto: 'Antes', sub: 'Depois' },
  { id: 'manchete', nome: 'Manchete', dica: 'manchete de jornal', texto: 'Mercado fecha em queda', sub: '06/11/2026' },
];
export function desenhaElementos(c: C, els: Elemento[] | undefined, lf: number, n: number) {
  if (!els?.length) return; const seg = lf / 30;
  for (const e of els) { const de = e.de ?? 0, ate = e.ate && e.ate > 0 ? e.ate : n / 30; if (seg < de || seg > ate) continue; const ent = Math.min(1, (seg - de) / .35), sai = Math.min(1, (ate - seg) / .25), a = Math.max(0, Math.min(ent, sai)), ease = 1 - Math.pow(1 - ent, 3);
    c.save(); c.globalAlpha = a; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fit = (txt: string, fam: string, base: number, maxw: number) => { let s = base; c.font = `${s}px "${fam}", Impact, Arial Black, sans-serif`; while (c.measureText(txt).width > maxw && s > 24) { s -= 6; c.font = `${s}px "${fam}", Impact, Arial Black, sans-serif`; } return s; };
    if (e.tipo === 'numero') { const s = fit(e.texto, 'Anton-400', 300, 940), y = H * .36 + (1 - ease) * 40; c.translate(W / 2, y); c.scale(.9 + .1 * ease, .9 + .1 * ease); c.strokeStyle = '#111'; c.lineWidth = s * .09; c.strokeText(e.texto, 0, 0); c.fillStyle = '#fff'; c.fillText(e.texto, 0, 0);
      if (e.sub) { c.font = '64px "Anton-400", Impact, sans-serif'; c.letterSpacing = '4px'; c.strokeStyle = '#111'; c.lineWidth = 12; c.strokeText(e.sub.toLocaleUpperCase('pt-BR'), 0, s * .62); c.fillStyle = '#ffd21f'; c.fillText(e.sub.toLocaleUpperCase('pt-BR'), 0, s * .62); } }
    else if (e.tipo === 'titulo') { const s = fit(e.texto.toLocaleUpperCase('pt-BR'), 'Anton-400', 170, 900), y = H * .3; c.translate(W / 2 + (1 - ease) * -120, y); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(-W / 2, -s * .75, W, s * 1.5 + (e.sub ? 40 : 0)); c.fillStyle = '#f2e6cf'; c.font = `${s}px "Anton-400", Impact, sans-serif`; c.letterSpacing = '6px'; c.fillText(e.texto.toLocaleUpperCase('pt-BR'), 0, 0); c.fillStyle = '#d4222a'; c.fillRect(-W * .36, s * .55, W * .72, 8);
      if (e.sub) { c.font = '38px "Poppins-800", sans-serif'; c.letterSpacing = '8px'; c.fillStyle = 'rgba(244,230,207,.8)'; c.fillText(e.sub.toLocaleUpperCase('pt-BR'), 0, s * .55 + 44); } }
    else if (e.tipo === 'local') { c.font = '44px "Poppins-800", sans-serif'; const w = c.measureText(e.texto).width + 96; c.translate(60 + w / 2 - (1 - ease) * 80, 150); c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.roundRect(-w / 2, -42, w, 84, 42); c.fill(); c.fillStyle = '#ff5a3a'; c.beginPath(); c.arc(-w / 2 + 38, 0, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(e.texto, -w / 2 + 64, 2); }
    else if (e.tipo === 'comparacao') { const y = H * .3 + (1 - ease) * 30; c.translate(W / 2, y); c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.roundRect(-480, -110, 960, 220, 28); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-2, -90, 4, 180); const s = fit(e.texto.length > (e.sub ?? '').length ? e.texto : e.sub ?? '', 'Anton-400', 96, 420);
      c.font = `${s}px "Anton-400", Impact, sans-serif`; c.fillStyle = '#fff'; c.fillText(e.texto, -240, 0); c.fillStyle = '#ffd21f'; c.fillText(e.sub ?? '', 240, 0); c.fillStyle = '#d4222a'; c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '34px "Poppins-800", sans-serif'; c.fillText('VS', 0, 2); }
    else { const s = fit(e.texto, 'PlayfairDisplay-700i', 84, 860); c.translate(W / 2, H * .17 - (1 - ease) * 60); c.rotate(-.03); c.fillStyle = '#f4ecd8'; c.fillRect(-470, -130, 940, 260); c.strokeStyle = '#222'; c.lineWidth = 6; c.strokeRect(-470, -130, 940, 260); c.fillStyle = '#1a1a1a'; c.font = `${s}px "PlayfairDisplay-700i", Georgia, serif`; c.fillText(e.texto, 0, -14);
      c.fillStyle = '#555'; c.font = '34px "Poppins-800", sans-serif'; c.fillText(e.sub ?? '', 0, 84); c.fillStyle = '#222'; c.fillRect(-440, 42, 880, 3); }
    c.restore(); }
}

// ---------- câmera e transições ----------
export type Mov = 'aproxima' | 'afasta' | 'pan-dir' | 'pan-esq' | 'parada';
export const MOVS: { id: Mov; nome: string }[] = [{ id: 'aproxima', nome: 'Aproxima' }, { id: 'afasta', nome: 'Afasta' }, { id: 'pan-dir', nome: 'Panorâmica →' }, { id: 'pan-esq', nome: 'Panorâmica ←' }, { id: 'parada', nome: 'Parada' }];
export const TRANS_LISTA = [{ id: 'corte', nome: 'Corte seco' }, { id: 'dissolver', nome: 'Dissolver' }, { id: 'fusao', nome: 'Fusão desfocada' }, { id: 'clarao', nome: 'Clarão suave' }] as const;
export type Trans = typeof TRANS_LISTA[number]['id'];
export function poeCamera(c: C, tela: CanvasImageSource, mov: Mov | undefined, lf: number, n: number) {
  const u = lf / Math.max(1, n); let z = 1, dx = 0;
  switch (mov ?? 'aproxima') { case 'aproxima': z = 1 + .08 * u; break; case 'afasta': z = 1.08 - .08 * u; break; case 'pan-dir': z = 1.12; dx = -(u - .5) * W * .1; break; case 'pan-esq': z = 1.12; dx = (u - .5) * W * .1; break; default: z = 1; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tela, W * (1 - z) / 2 + dx, H * (1 - z) / 2, W * z, H * z); c.restore();
}
export const FRAMES_TRANS = 12;
/** mistura o fim da cena anterior (prev) com o quadro atual (já desenhado em c) */
export function aplicaTransicao(c: C, prev: CanvasImageSource, trans: Trans, k: number) {   // k: 0 (início) a 1 (fim)
  if (trans === 'corte') return;
  if (trans === 'dissolver' || trans === 'fusao') { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const cur = c.getImageData(0, 0, W, H); c.globalAlpha = 1; if (trans === 'fusao') c.filter = `blur(${Math.round((1 - k) * 18)}px)`; c.drawImage(prev, 0, 0); c.filter = 'none'; const tmp = Object.assign(document.createElement('canvas'), { width: W, height: H }); tmp.getContext('2d')!.putImageData(cur, 0, 0); c.globalAlpha = k; c.drawImage(tmp, 0, 0); c.restore(); }
  else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,255,${(1 - k) * .45})`; c.fillRect(0, 0, W, H); c.restore(); }   // clarão suave: nunca passa de 45% (guarda contra piscar forte)
}
