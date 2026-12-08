// Folha de contato das criaturas 2D da biblioteca (cada uma sozinha, em tamanho grande) para conferir o desenho.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'criaturas-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
(async () => {
  await new Promise(r => srv.listen(0, r)); fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block' });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.addInitScript(() => localStorage.setItem('estudio-v1', JSON.stringify([{ dur: 2, fala: 'x', mundo: 'rua', p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } }])));
  await pg.goto('http://localhost:' + srv.address().port + '/index.html'); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(800);
  await pg.evaluate(ids => { window.__ids = ids; }, (process.env.IDS || '').split(',').filter(Boolean));
  const url = await pg.evaluate(() => { const IDS = (window.__ids || []), L = [...IDS.map(id => ({ nome: CHARS[id].nome, char: CHARS[id] })), ...Object.values(DIRECAO.RECEITAS).filter(r => r.base)], cols = 5, W = 240, H = 300, lin = Math.ceil(L.length / cols), c = document.createElement('canvas'); c.width = W * cols; c.height = H * lin; const x = c.getContext('2d'); x.fillStyle = '#cfe3f2'; x.fillRect(0, 0, c.width, c.height);
    L.forEach((r, i) => { x.save(); x.translate((i % cols) * W, Math.floor(i / cols) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); x.scale(W / 640, W / 640 * 1.0); x.translate(20, 20); x.scale(1, 1); x.save(); x.translate(0, -300); if (r.char) { if (typeof r.char.draw === 'function') r.char.draw(x, { t: 20, face: 'neutro' }); else if (r.char.draw) desenhaPombo(x, { t: 20, face: 'neutro' }); else drawChar(x, { ...(r.char.o || {}), t: 20 }); } else DIRECAO.desenha2D(x, r, { t: 20, face: 'neutro' }); x.restore(); x.restore(); x.fillStyle = '#000'; x.font = 'bold 15px sans-serif'; x.fillText(r.nome, (i % cols) * W + 8, Math.floor(i / cols) * H + 18); });
    return c.toDataURL('image/jpeg', .85); });
  fs.writeFileSync(path.join(SAIDA, 'criaturas.jpg'), Buffer.from(url.split(',')[1], 'base64')); console.log('erros', erros.slice(0, 3)); await b.close(); srv.close();
})();
