// Regra do espaço ocupado (src/motor/espaco.ts): dois objetos 3D não podem ocupar o mesmo lugar.   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/espaco.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const I = (nome, onde = 'perto', extra = {}) => ({ nome, tamanho: 0, onde, ...extra });
const C = (fala, mundo, itens) => ({ dur: 2, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens } });
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  // ---- regra pura ----
  const G = (nm, cx, cz, w = 1, d = 1, y0 = 0, h = 1) => ({ nm, cx, cz, w, d, y0, h, ceu: false });
  const R = await pg.evaluate(() => { const g = (nm, cx, cz, w = 1, d = 1, y0 = 0, h = 1) => ({ nm, cx, cz, w, d, y0, h, ceu: false });
    return { igual: ESPACO.resolve([g('mesa', 0, 0), g('mesa', .1, 0)]), diferente: ESPACO.resolve([g('mesa', 0, 0), g('banco', .2, 0)]), longe: ESPACO.resolve([g('mesa', 0, 0), g('mesa', 3, 0)]),
      emcima: ESPACO.resolve([g('mesa', 0, 0, 1.2, .7, 0, .75), g('livro', 0, 0, .3, .2, .75, .05)]), chao: ESPACO.resolve([g('mesa', 0, 0), g('grama', 0, 0, 3, 3, 0, .05)]), ceu: ESPACO.resolve([g('mesa', 0, 0), { ...g('lua', 0, 0), ceu: true }]) }; });
  t('duas mesas no mesmo lugar: a repetida some', () => { assert.equal(R.igual[0], null); assert.equal(R.igual[1], 'some'); });
  t('objetos diferentes sobrepostos: o segundo é empurrado para o lado', () => { assert.equal(R.diferente[0], null); assert.ok(R.diferente[1] && R.diferente[1] !== 'some' && Math.abs(R.diferente[1].dx) > .4); });
  t('objetos separados ficam onde estão', () => assert.deepEqual(R.longe, [null, null]));
  t('livro em cima da mesa não conta como sobreposição', () => assert.deepEqual(R.emcima, [null, null]));
  t('chão colorido (grama, poça) e céu não disputam lugar', () => { assert.deepEqual(R.chao, [null, null]); assert.deepEqual(R.ceu, [null, null]); });
  // ---- na cena de verdade: o diretor pede duas mesas no mesmo ponto ----
  const out = await pg.evaluate(async cenas => { window.PROBLEMAS_IA = []; monta(cenas); const r = cenaDe(CENAS[0], 10, N[1] - N[0]), mesas = (r.near || []).filter(o => o._g != null);
    const grupos = new Set(mesas.map(o => o._g)), pos = [...grupos].map(g => { const ps = mesas.filter(o => o._g === g).map(o => o.p); return [Math.min(...ps.map(p => p[0])), Math.max(...ps.map(p => p[0]))]; });
    return { grupos: grupos.size, pos, problemas: window.PROBLEMAS_IA.filter(p => /^espaço/.test(p)) }; }, [C('Ele olhou a mesa.', 'interior', [I('mesa', 'perto'), I('mesa', 'perto')])]);
  t('na cena: dois itens "mesa" no mesmo lugar viram uma mesa só', () => assert.equal(out.grupos, 1, JSON.stringify(out)));
  t('a retirada vira linha no relatório', () => assert.ok(out.problemas.length >= 1, JSON.stringify(out.problemas)));
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntodas as conferências passam'); process.exit(falhas ? 1 : 0);
})();
