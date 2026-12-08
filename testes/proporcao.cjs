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
  const urls = await pg.evaluate(() => {
    const grupos = [['jovem', 'gato', 'cachorro', 'raposa', 'lobo', 'ovelha', 'porco', 'vaca', 'boi', 'urso', 'leao', 'cavalo', 'zebra', 'elefante', 'girafa'], ['jovem', 'rato', 'sapo', 'coelho', 'galinha', 'pato', 'coruja', 'pinguim', 'macaco', 'tartaruga', 'robo', 'monstro', 'dragao', 'jacare', 'golfinho', 'tubarao', 'baleia', 'polvo', 'caranguejo', 'agua_viva', 'estrela_do_mar', 'vaga_lume']], pxm = 90, W = 2600, H = 560, g = 500;
    const caixa = (ch) => { const cv = document.createElement('canvas'); cv.width = 150; cv.height = 250; const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(.25, .25); if (typeof ch.draw === 'function') ch.draw(x, { t: 0 }); else drawChar(x, { ...(ch.o || {}), t: 0 }); const d = x.getImageData(0, 0, 150, 250).data; let a = 150, b = -1; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { const xx = (i / 4) % 150; if (xx < a) a = xx; if (xx > b) b = xx; } return [a * 4, b * 4]; };
    const out = []; for (const gr of grupos) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#cfe3f2'; x.fillRect(0, 0, W, H); x.fillStyle = '#9bbf7a'; x.fillRect(0, g, W, H - g); for (let m = 0; m <= 5; m++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, g - m * pxm, 14, 2); x.fillStyle = '#333'; x.font = '12px sans-serif'; x.fillText(m + ' m', 18, g - m * pxm + 4); }
      let px = 60; for (const id of gr) { const ch = CHARS[id], k = (ch.escala || 1) * 1.65 / 1000 * pxm, [a, b] = caixa(ch); x.save(); x.translate(px - a * k, g); x.scale(k, k); x.translate(0, -975); if (typeof ch.draw === 'function') ch.draw(x, { t: 0 }); else drawChar(x, { ...(ch.o || {}), t: 0 }); x.restore(); x.fillStyle = '#000'; x.font = 'bold 13px sans-serif'; x.fillText(ch.nome, px, g + 18); px += Math.max(60, (b - a) * k + 26); }
      out.push(c.toDataURL('image/jpeg', .85)); } return out; });
  urls.forEach((u, i) => fs.writeFileSync(path.join(SAIDA, 'proporcao-' + (i + 1) + '.jpg'), Buffer.from(u.split(',')[1], 'base64')));
  console.log('erros', erros.slice(0, 3)); await b.close(); srv.close();
})();
