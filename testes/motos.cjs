// Motos (src/veiculos.ts): desenha cada moto nas 4 vistas, com o personagem de sempre de capacete, e gera uma folha para olhar.   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/motos.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'motos-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
fs.mkdirSync(SAIDA, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  const url = await pg.evaluate(() => { const ids = ['moto_esportiva', 'moto_scooter', 'moto_custom'], vistas = [0, 1, -1], W = 400, H = 560, B = document.createElement('canvas'); B.width = W * 3; B.height = H * ids.length; const bx = B.getContext('2d'); bx.fillStyle = '#c9d6e6'; bx.fillRect(0, 0, B.width, B.height);
    const t = document.createElement('canvas'); t.width = 600; t.height = 1000; const tx = t.getContext('2d');
    ids.forEach((id, r) => vistas.forEach((v, cI) => { tx.clearRect(0, 0, 600, 1000); tx.save(); CHARS[id].draw(tx, { t: 12, dirz: v }); tx.restore(); bx.drawImage(t, 0, 380, 600, 620, cI * W, r * H, W, H); })); return B.toDataURL('image/jpeg', .9); });
  fs.writeFileSync(path.join(SAIDA, 'motos.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  let falhas = 0; const tt = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + e.message.split('\n')[0]); } };
  tt('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo. Folha em testes/motos-saida/motos.jpg'); process.exit(falhas ? 1 : 0);
})();
