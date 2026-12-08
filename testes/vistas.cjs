// Matriz de vistas dos veículos: cada veículo nos 4 ângulos (lado direito, lado esquerdo, frente, traseira) + confere o básico nos pixels.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/vistas.cjs     Saída: testes/vistas-saida/folha-*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'vistas-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const VISTAS = ['dir', 'esq', 'frente', 'tras'];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 900, height: 1200 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.addInitScript(() => localStorage.setItem('estudio-v1', JSON.stringify([{ dur: 2, fala: 'x', mundo: 'rua', p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } }])));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(500);
  const r = await pg.evaluate(VISTAS => {
    const ids = Object.keys(CHARS).filter(id => (CHARS[id].move || CHARS[id].voa || CHARS[id].navega) && !CHARS[id].vivo && id !== 'pombo'), out = [];
    for (const id of ids) { const ch = CHARS[id], cel = [];
      for (const v of VISTAS) {
        const c = Object.assign(document.createElement('canvas'), { width: 600, height: 1000 }), x = c.getContext('2d'); let erro = null;
        try { const o = { ...(ch.o || {}), t: 20, vista: v }; if (v === 'frente') o.dirz = 1; if (v === 'tras') o.dirz = -1; (typeof ch.draw === 'function' ? ch.draw : desenhaPombo)(x, o); } catch (e) { erro = String(e.message || e).slice(0, 80); }
        const d = x.getImageData(0, 0, 600, 1000).data; let n = 0, x0 = 600, x1 = -1, y0 = 1000, y1 = -1, sig = 0;
        for (let p = 0; p < d.length; p += 4) if (d[p + 3] > 40) { n++; sig += d[p] * 3 + d[p + 1] * 5 + d[p + 2] * 7; const q = p / 4, xx = q % 600, yy = (q / 600) | 0; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
        const t = document.createElement('canvas'); t.width = 150; t.height = 250; const tx = t.getContext('2d'); tx.fillStyle = '#cfe3f2'; tx.fillRect(0, 0, 150, 250); tx.drawImage(c, 0, 0, 150, 250);
        cel.push({ v, erro, n, sig, larg: x1 - x0 + 1, alt: y1 - y0 + 1, topo: y0, base: y1, esq: x0, dir: x1, img: t.toDataURL('image/jpeg', .75) }); }
      out.push({ id, nome: ch.nome, cel }); }
    return out; }, VISTAS);
  const rel = []; let falhas = 0;
  for (const it of r) { const p = []; const [dir, esq, fr, tr] = it.cel;
    for (const c of it.cel) { if (c.erro) p.push(`${c.v}: erro ${c.erro}`); else if (c.n < 3000) p.push(`${c.v}: quase vazio`); else if (c.topo < 2) p.push(`${c.v}: cortado no topo`); }
    if (!p.length) { const igual = (a, b) => Math.abs(a.larg - b.larg) < 6 && Math.abs(a.alt - b.alt) < 6 && Math.abs(a.n - b.n) < .03 * a.n;
      if (igual(fr, dir)) p.push('frente é igual à lateral (mesma silhueta)'); if (igual(tr, dir)) p.push('traseira é igual à lateral'); if (fr.sig === tr.sig) p.push('frente e traseira idênticas (mesmos pixels)'); if (Math.abs(esq.n - dir.n) > .08 * dir.n) p.push('lado esquerdo difere do direito em tamanho'); }
    rel.push({ id: it.id, problemas: p }); if (p.length) falhas++; console.log((p.length ? '✗ ' : '✓ ') + it.id + (p.length ? '  ' + p.join('; ') : '')); }
  // folhas de contato: uma linha por veículo, 4 colunas
  const porFolha = 8;
  for (let k = 0; k < r.length; k += porFolha) { const parte = r.slice(k, k + porFolha);
    const url = await pg.evaluate(async ([parte, rel]) => { const W = 150, H = 250, L = 22, c = document.createElement('canvas'); c.width = W * 4; c.height = (H + L) * parte.length; const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
      await Promise.all(parte.flatMap((it, j) => it.cel.map((cl, i) => new Promise(ok => { const im = new Image(); im.onload = () => { x.drawImage(im, i * W, j * (H + L) + L); ok(); }; im.src = cl.img; }))));
      parte.forEach((it, j) => { const ruim = rel.find(q => q.id === it.id).problemas.length; x.fillStyle = ruim ? '#ff7a6d' : '#fff'; x.font = 'bold 13px sans-serif'; x.fillText(it.id + ' — direita | esquerda | frente | traseira' + (ruim ? '  ✗ ' + rel.find(q => q.id === it.id).problemas.join('; ').slice(0, 60) : ''), 6, j * (H + L) + 15); });
      return c.toDataURL('image/jpeg', .8); }, [parte, rel]);
    fs.writeFileSync(path.join(SAIDA, `folha-${String(k / porFolha + 1).padStart(2, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64')); }
  fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(rel, null, 1));
  if (erros.length) console.log('erros de script:', [...new Set(erros)].slice(0, 4));
  console.log(`\n${r.length - falhas}/${r.length} veículos com as 4 vistas ok. Folhas em testes/vistas-saida/`);
  await b.close(); srv.close(); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
