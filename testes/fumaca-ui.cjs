// Fumaça da interface: abre a página e aperta cada botão/aba que não gasta IA nem baixa arquivo, anotando qualquer erro de script.
// ANTES=pasta (opcional) com ui.js/biblioteca.js antigos para comparar os erros. Uso: NODE_PATH=$(npm root -g) node testes/fumaca-ui.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', ANTES = process.env.ANTES;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const EVITA = /baixar|mp4|criar v|gerar|exportar|apagar|limpar|excluir|zip|hyperframes|conectar|copiar|compartilh|narrar|voz|ouvir|trilha|ideias|temas|reescrever|dirigir|coordenador|revis/i;
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const roda = async velho => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
    await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
    await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
    await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    if (velho) await ctx.route(/\/(ui|biblioteca)\.js(\?|$)/, r => { const n = r.request().url().split('?')[0].split('/').pop(); const f = path.join(ANTES, n); if (fs.existsSync(f)) r.fulfill({ body: fs.readFileSync(f), contentType: 'text/javascript' }); else r.fallback(); });
    const pg = await ctx.newPage(), erros = new Set(); pg.on('pageerror', e => erros.add(e.message.slice(0, 120)));
    await pg.addInitScript(() => { window.claude = window.claude || { use: async () => async () => { throw new Error('sem IA no teste'); } }; });
    await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(500);
    const rots = await pg.evaluate(() => [...document.querySelectorAll('button, [role=tab], summary')].map((e, i) => ({ i, t: (e.textContent || e.title || e.id || '').trim().slice(0, 40) })).filter(x => x.t));
    let n = 0;
    for (const x of rots) { if (EVITA.test(x.t)) continue; try { await pg.evaluate(i => { const e = [...document.querySelectorAll('button, [role=tab], summary')][i]; if (e && !e.disabled) e.click(); }, x.i); n++; await pg.waitForTimeout(40); } catch (e) { erros.add('clique: ' + e.message.slice(0, 80)); } }
    await pg.waitForTimeout(500); await b.close(); return { n, erros: [...erros] };
  };
  const novo = await roda(false); console.log(`botões apertados: ${novo.n}; erros de script: ${novo.erros.length}`); novo.erros.forEach(e => console.log('  - ' + e));
  let dif = 0; if (ANTES) { const v = await roda(true); const so = novo.erros.filter(e => !v.erros.includes(e)); dif = so.length; console.log(`erros só na versão nova: ${so.length}`); so.forEach(e => console.log('  ! ' + e)); }
  srv.close(); process.exit(dif ? 1 : 0);
})();
