// Suíte de testes visuais do Estúdio Short Cartoon.
// Desenha cenas reais no motor e confere REGRAS DE SENTIDO nos pixels (a sombra tem o formato do personagem, o espelho não está vazio...).
// Uso:  NODE_PATH=$(npm root -g) NM=/caminho/node_modules node testes/visual.cjs [filtro]
//   NM = pasta node_modules que tenha three@0.187, gsap e mp4-muxer (a rede pode bloquear o CDN). Saída: testes/saida/*.jpg + resumo.json
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const FILTRO = process.argv[2] || '';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });

// cenas de teste (uma por regra de sentido)
const C = (fala, mundo, vis, extra) => ({ dur: 2.2, fala, mundo, p1: 'cidadao', p2: '', rosto: 'surpresa', pose: 'repouso', camera: 'perto', placa: '', parado: false, mov: '', obj: '', vis, ...extra });
const V = (itens = []) => ({ postura: 'em_pe', itens });
const CASOS = [
  { id: 'sombra-personagem', cena: C('A sombra dele tomou a forma dele.', 'rua', V([{ nome: 'sombra do personagem', tamanho: 0, onde: 'perto' }])), regra: 'derivada', modo: 'sombra', ref: 'heroi' },
  { id: 'sombra-gato', cena: C('A sombra do gato cresceu na parede.', 'casa', V([{ nome: 'gato', tamanho: 0, onde: 'esquerda' }])), regra: 'derivada', modo: 'sombra', ref: 'gato' },
  { id: 'clone', cena: C('Seu clone apareceu ao lado dele.', 'rua', V()), regra: 'derivada', modo: 'clone', ref: 'heroi' },
  { id: 'estatua-ao-lado', cena: C('Ele viu a estátua dele na praça.', 'parque', V()), regra: 'derivada', modo: 'estatua', ref: 'heroi' },
  { id: 'fantasma', cena: C('O fantasma dele flutuava no corredor.', 'casa', V()), regra: 'derivada', modo: 'fantasma', ref: 'heroi' },
  { id: 'virou-estatua', cena: C('De repente ele virou estátua.', 'parque', V()), regra: 'virou', modo: 'estatua' },
  { id: 'espelho', cena: C('Ele se olhou no espelho.', 'casa', V()), regra: 'espelho' },
  { id: 'espelho-menina', cena: C('A menina se viu no espelho.', 'casa', V(), { p1: 'cidadao', p2: 'menina' }), regra: 'espelho' },
  { id: 'sombra-arvore', cena: C('Ele ficou na sombra da árvore.', 'parque', V()), regra: 'sem-derivada' },   // "sombra da árvore" NÃO é sombra do personagem
  { id: 'cena-comum', cena: C('Ele caminhou pela rua.', 'rua', V()), regra: 'sem-derivada' },
];

// roda dentro da página: devolve medidas de um desenho 2D (600x1000)
const MEDE = `(() => {
  window.__medida = (draw) => {
    const c = Object.assign(document.createElement('canvas'), { width: 600, height: 1000 }), x = c.getContext('2d'); draw(x);
    const d = x.getImageData(0, 0, 600, 1000).data; let x0 = 600, x1 = -1, y0 = 1000, y1 = -1, n = 0, lum = 0, sat = 0, al = 0;
    for (let y = 0; y < 1000; y++) for (let xx = 0; xx < 600; xx++) { const i = (y * 600 + xx) * 4, a = d[i + 3]; if (a < 40) continue; n++; al += a; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); lum += .3 * r + .59 * g + .11 * b; sat += mx ? (mx - mn) / mx : 0; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!n) return { vazio: true };
    const W = 40, H = 80, mask = new Uint8Array(W * H), bw = x1 - x0 + 1, bh = y1 - y0 + 1;   // máscara normalizada pela caixa: compara forma, não posição
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const sx = Math.min(599, x0 + Math.floor((i + .5) * bw / W)), sy = Math.min(999, y0 + Math.floor((j + .5) * bh / H)); mask[j * W + i] = d[(sy * 600 + sx) * 4 + 3] > 40 ? 1 : 0; }
    return { n, lum: lum / n, sat: sat / n, alfa: al / n, larg: bw, alt: bh, prop: bh / bw, topo: y0, base: y1, esq: x0, dir: x1, mask: Array.from(mask) };
  };
})()`;

const iou = (a, b, espelha) => { let i = 0, u = 0; for (let y = 0; y < 80; y++) for (let x = 0; x < 40; x++) { const p = a[y * 40 + x], q = b[y * 40 + (espelha ? 39 - x : x)]; if (p && q) i++; if (p || q) u++; } return u ? i / u : 0; };

(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block' });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  const casos = CASOS.filter(c => c.id.includes(FILTRO));
  await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), casos.map(c => c.cena));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(800);
  await pg.evaluate(MEDE);
  const res = [];
  for (let i = 0; i < casos.length; i++) {
    const k = casos[i], falhas = [], info = {};
    // 1) imagem do quadro inteiro (para olhar) em dois instantes
    for (const df of [10, 40]) { await pg.evaluate(([i, df]) => renderFrame(N[i] + df), [i, df]); const d = await pg.evaluate(() => out.toDataURL('image/jpeg', .85)); fs.writeFileSync(path.join(SAIDA, `${k.id}-${df}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
    // 2) atores da cena resolvida: mede cada desenho 2D
    const m = await pg.evaluate(([i, ref]) => {
      const s = CENAS[i], n = N[i + 1] - N[i], r = cenaDe(s, 50, n), pinta = a => c => (a.draw ? a.draw(c) : drawChar(c, a.o));
      const atores = r.actors.map(a => window.__medida(pinta(a)));
      let refm = null; if (ref === 'gato') refm = window.__medida(c => (typeof CHARS.gato.draw === 'function' ? CHARS.gato.draw : desenhaPombo)(c, { ...(CHARS.gato.o || {}), t: 50 }));
      return { atores, refm };
    }, [i, k.ref]).catch(e => ({ erro: String(e) }));
    if (m.erro) { falhas.push('motor não conseguiu montar a cena: ' + m.erro.slice(0, 160)); }
    else {
      const [h, ...extra] = m.atores; info.nAtores = m.atores.length; const ref = k.ref === 'gato' ? m.refm : h;
      if (k.regra === 'derivada') {
        const d = extra[extra.length - 1];
        if (!d || d.vazio) falhas.push('a forma derivada não apareceu (nenhum ator extra desenhado)');
        else {
          const forma = iou(d.mask, ref.mask); info.formaIoU = +forma.toFixed(2); info.lum = Math.round(d.lum); info.sat = +d.sat.toFixed(2); info.prop = +d.prop.toFixed(2);
          if (forma < .7) falhas.push(`o formato não bate com o do ${k.ref === 'gato' ? 'gato' : 'personagem'} (semelhança ${forma.toFixed(2)}, mínimo 0,70) — parece outra coisa, como uma poça`);
          if (k.modo === 'sombra') { if (d.lum > 70) falhas.push(`a sombra não é escura (luminosidade ${Math.round(d.lum)}, máximo 70)`); if (k.ref === 'heroi' && d.prop < 1.4) falhas.push(`a sombra está achatada (proporção ${d.prop.toFixed(2)}, mínimo 1,4)`); }
          if (k.modo === 'clone') { if (Math.abs(d.lum - h.lum) > .25 * h.lum) falhas.push('o clone tem cores diferentes do original'); if (d.sat < .6 * h.sat) falhas.push('o clone perdeu a cor'); }
          if (k.modo === 'estatua') { if (d.sat > .6 * h.sat) falhas.push(`a estátua não ficou cinza (saturação ${d.sat.toFixed(2)} contra ${h.sat.toFixed(2)} do original)`); }
          if (k.modo === 'fantasma') { if (d.lum < h.lum) falhas.push('o fantasma não ficou mais claro que o original'); if (d.alfa > 235) falhas.push('o fantasma está opaco'); }
        }
      }
      if (k.regra === 'virou') { info.satHeroi = +h.sat.toFixed(2); const ctrl = await pg.evaluate(() => { const s = { ...CENAS[0], fala: 'Ele caminhou.' }; const r = cenaDe(s, 50, 66); return window.__medida(c => (r.actors[0].draw ? r.actors[0].draw(c) : drawChar(c, r.actors[0].o))).sat; }); if (h.sat > .6 * ctrl) falhas.push(`o personagem deveria virar estátua (cinza), mas continua colorido (saturação ${h.sat.toFixed(2)} contra ${ctrl.toFixed(2)})`); }
      if (k.regra === 'espelho') {
        const e = extra[extra.length - 1]; if (!e || e.vazio) falhas.push('o espelho não foi desenhado');
        else { info.espelho = { larg: e.larg, alt: e.alt, topo: e.topo }; const tinta = await pg.evaluate(([i]) => { const r = cenaDe(CENAS[i], 50, N[i + 1] - N[i]), a = r.actors[r.actors.length - 1], c = Object.assign(document.createElement('canvas'), { width: 600, height: 1000 }), x = c.getContext('2d'); a.draw(x); const d = x.getImageData(0, 0, 600, 1000).data; let esc = 0, tot = 0, y0 = 1000, y1 = -1; for (let y = 0; y < 1000; y++) for (let xx = 0; xx < 600; xx++) { const j = (y * 600 + xx) * 4; if (d[j + 3] < 40) continue; tot++; if (.3 * d[j] + .59 * d[j + 1] + .11 * d[j + 2] < 90) { esc++; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { esc, tot, y0, y1 }; }, [i]); info.tinta = tinta; if (tinta.esc < .03 * tinta.tot) falhas.push(`o espelho está vazio: só ${(100 * tinta.esc / tinta.tot).toFixed(1)}% de traço do personagem dentro do vidro`); if (e.topo < 3) falhas.push('o espelho está cortado no topo'); }
      }
      if (k.regra === 'sem-derivada' && m.atores.length > 2) falhas.push(`apareceu um ator extra sem ninguém pedir (${m.atores.length} atores)`);
    }
    res.push({ id: k.id, regra: k.regra, ok: !falhas.length, falhas, info });
    console.log((falhas.length ? '✗ ' : '✓ ') + k.id + (falhas.length ? '\n    - ' + falhas.join('\n    - ') : '') + '   ' + JSON.stringify(info).slice(0, 140));
  }
  if (erros.length) console.log('erros de script na página:', [...new Set(erros)].slice(0, 5));
  fs.writeFileSync(path.join(SAIDA, 'resumo.json'), JSON.stringify({ quando: new Date().toISOString(), resultados: res, erros }, null, 1));
  const ruins = res.filter(r => !r.ok).length; console.log(`\n${res.length - ruins}/${res.length} regras de sentido ok. Imagens em testes/saida/`);
  await b.close(); srv.close(); process.exit(ruins || erros.length ? 1 : 0);
})();
