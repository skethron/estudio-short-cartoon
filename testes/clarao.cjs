// Clarões (skill still-to-film, flash_check): grava quadro a quadro uma história com a transição "clarão" e cortes de cena escura para
// cena clara, mede o brilho médio de TODOS os quadros e confere que nenhum quadro claro sobe de uma vez (guarda de clarão no motor) e que
// não há mais de 3 clarões por segundo (limite usado para quem é sensível a luz piscando).
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/clarao.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (dur, fala, mundo, extra = {}) => ({ dur, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'longe', placa: '', parado: false, mov: '', obj: '', ...extra });
const HIST = [C(1.2, 'A noite está escura', 'noite'), C(1.2, 'De repente tudo fica branco', 'neve', { transicao: 'clarao' }), C(1, 'E volta a escurecer', 'noite', { transicao: 'corte' }),
  C(1, 'E clareia de novo', 'neve', { transicao: 'corte' }), C(1.2, 'Outro clarão', 'praia', { transicao: 'clarao' })];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.ESTILOS, null, { timeout: 120000 });
  const res = {};
  for (const id of ['palito', 'doc3d', 'realista']) {
    res[id] = await pg.evaluate(([id, cenas]) => { ESTILOS.escolhe(id); monta(JSON.parse(JSON.stringify(cenas))); window.__claroesSegurados = 0;
      const k = document.createElement('canvas'); k.width = 36; k.height = 64; const kx = k.getContext('2d', { willReadFrequently: true }), L = [];
      for (let f = 0; f < QUADROS; f++) { desenha(f); kx.drawImage(out, 0, 0, 36, 64); const d = kx.getImageData(0, 0, 36, 64).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; L.push(s / (d.length / 4)); }
      ESTILOS.escolhe('palito'); return { L, seg: window.__claroesSegurados }; }, [id, HIST]);
  }
  for (const [id, r] of Object.entries(res)) {
    const L = r.L, saltos = []; for (let i = 1; i < L.length; i++) if (L[i] > 150 && L[i] - L[i - 1] > 50) saltos.push(i + ':' + Math.round(L[i - 1]) + '→' + Math.round(L[i]));
    t(`${id}: nenhum quadro claro sobe de uma vez (mais de 50 de brilho em 1 quadro)`, () => assert.deepEqual(saltos, []));
    const subidas = []; for (let i = 1; i < L.length; i++) if (L[i] - L[i - 1] > 20 && (i - (subidas[subidas.length - 1] ?? -99)) > 3) subidas.push(i);
    const porSeg = Math.max(0, ...subidas.map(i => subidas.filter(j => j >= i && j < i + 30).length));
    t(`${id}: no máximo 3 clarões por segundo (achou ${porSeg})`, () => assert.ok(porSeg <= 3));
  }
  t('a guarda de clarão age quando a cena estoura (corte escuro → neve)', () => assert.ok(res.palito.seg > 0, String(res.palito.seg)));
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo.'); process.exit(falhas ? 1 : 0);
})();
