// Ponta a ponta: grava um vídeo curto de verdade (WebCodecs + MP4) e confere que o arquivo existe e tem tamanho de vídeo.   NODE_PATH=$(npm root -g) node testes/exporta.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (mundo, dur) => ({ dur, fala: '', mundo, p1: 'cidadao', p2: '', rosto: 'sorriso', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), (process.env.CENAS_JS ? JSON.parse(fs.readFileSync(process.env.CENAS_JS,'utf8').replace(/^[\s\S]*?window\.CENAS_HF = /,'').replace(/;\s*$/,'')).map(c => ({ ...c, fala: '', vis: c.vis || { postura: 'em_pe', itens: [] } })) : [C('parque', 1), C('rua', 1)]));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  const sup = await pg.evaluate(async () => { if (!window.VideoEncoder) return 'sem VideoEncoder'; for (const codec of ['avc1.640033', 'avc1.4d0033', 'avc1.42003e']) { try { const r = await VideoEncoder.isConfigSupported({ codec, width: 1080, height: 1920, bitrate: 7e6, framerate: 30 }); if (r.supported) return 'ok'; } catch (e) {} } return 'sem H.264 neste navegador'; });
  if (sup !== 'ok') { console.log('pulado: ' + sup + ' (o teste de gravação precisa de um Chrome com H.264)'); await b.close(); srv.close(); process.exit(0); }
  const t0 = Date.now(); await pg.evaluate(() => { window.__mp4Ok = false; exportar(true); });
  await pg.waitForFunction(() => window.__mp4Ok === true, null, { timeout: 900000 });
  const r = await pg.evaluate(async () => { const a = window.__ultimoMP4, u = new Uint8Array(await a.arrayBuffer()); return { bytes: a.size, ftyp: String.fromCharCode(...u.slice(4, 8)), quadros: QUADROS }; });
  await b.close(); srv.close();
  const ok = r.ftyp === 'ftyp' && r.bytes > 20000 && !erros.length;
  console.log(`${ok ? '✓' : '✗'} vídeo gravado: ${(r.bytes / 1024).toFixed(0)} KB, ${r.quadros} quadros, em ${((Date.now() - t0) / 1000).toFixed(0)} s${erros.length ? ' | erros: ' + erros.join(' | ') : ''}`);
  process.exit(ok ? 0 : 1);
})();
