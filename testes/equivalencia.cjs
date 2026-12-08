// Prova de que uma mudança de código (por exemplo a conversão para TypeScript) não alterou nenhum quadro: renderiza as mesmas cenas com os arquivos
// antigos (pasta ANTES) e os atuais e compara os pixels. Uso: ANTES=/pasta/com/motor-antigo NODE_PATH=$(npm root -g) node testes/equivalencia.cjs
// A pasta ANTES tem os arquivos antigos com o mesmo nome (direcao.js, fisica.js, pecas-extra.js, criaturas.js).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', ANTES = process.env.ANTES;
if (!ANTES) { console.log('defina ANTES=pasta com os arquivos antigos'); process.exit(2); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, itens = [], extra = {}) => ({ dur: 2.5, fala, mundo, p1: 'cidadao', p2: '', rosto: 'surpresa', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens }, ...extra });
const I = (nome, onde = 'perto', extra = {}) => ({ nome, tamanho: 0, onde, ...extra });
const CENAS_T = [
  C('Ele pulou de alegria.', 'parque'), C('A sombra dele tomou a forma dele.', 'rua', [I('sombra do personagem')]), C('Ele se olhou no espelho.', 'casa'), C('Seu clone apareceu.', 'rua'), C('O fantasma dele flutuava.', 'casa'),
  C('O avião cruzou o céu.', 'rua', [I('avião', 'alto')]), C('O avião decolou.', 'campo', [I('avião', 'fundo')]), C('O helicóptero foi embora.', 'cidade', [I('helicóptero', 'alto')]), C('O avião veio em direção à câmera.', 'campo', [I('avião', 'alto')]),
  C('O pássaro voou.', 'parque', [I('pássaro', 'alto')]), C('Três pombos voaram.', 'rua', [I('pombo', 'alto', { qtd: 3 })]), C('A pedra caiu.', 'campo', [I('pedra')]), C('O piano desabou.', 'interior', [], { obj: 'piano' }),
  C('O ônibus chegou.', 'rua', [I('ônibus', 'fundo')]), C('O carro passou.', 'rua', [I('carro', 'fundo')]), C('A moto foi embora.', 'rua', [I('moto', 'fundo')]), C('Ele viu um polvo e uma baleia.', 'mar', [I('polvo'), I('baleia', 'fundo')]),
  C('A bola e o balão.', 'rua', [I('bola'), I('balão', 'direita')]), C('A lua apareceu.', 'noite', [I('lua', 'alto')]), C('Ele abriu a porta.', 'frente_casa'), C('Ele sentou no banco.', 'parque', [], { vis: { postura: 'sentado', itens: [] } }),
  C('O gato e o cachorro.', 'casa', [I('gato', 'esquerda'), I('cachorro', 'direita')]), C('A menina se viu no espelho.', 'casa', [], { p2: 'menina' }), C('Ele estudou com o caderno e o livro.', 'interior', [I('caderno'), I('livro')], { vis: { postura: 'sentado', itens: [I('caderno'), I('livro')] } }),
  C('Uma multidão aplaudiu.', 'rua'), C('Ele encolheu até o tamanho de uma formiga.', 'campo'), C('O robô pintou a cidade.', 'cidade', [I('robô')]), C('O barco navegou.', 'mar', [I('barco', 'fundo')]),
];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const roda = async velho => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 900, height: 1200 } });
    await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
    await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
    await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
    if (velho) await ctx.route(/\.js(\?|$)/, r => { const n = r.request().url().split('?')[0].split('/').pop(); const f = path.join(ANTES, n); if (r.request().url().startsWith('http://localhost') && fs.existsSync(f)) r.fulfill({ body: fs.readFileSync(f), contentType: 'text/javascript' }); else r.fallback(); });
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
    await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), CENAS_T);
    await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(600);
    const h = await pg.evaluate(() => { const o = [], A = document.createElement('canvas'); A.width = 90; A.height = 160; const ax = A.getContext('2d', { willReadFrequently: true });
      for (let i = 0; i < CENAS.length; i++) for (const k of [.15, .5, .9]) { const f = Math.round(k * (N[i + 1] - N[i] - 1)); try { renderFrame(N[i] + f); ax.drawImage(out, 0, 0, 90, 160); const d = ax.getImageData(0, 0, 90, 160).data; let h = 0; for (let p = 0; p < d.length; p++) h = (h * 31 + d[p]) >>> 0; o.push(h); } catch (e) { o.push('erro:' + e.message); } } return o; });
    await b.close(); return { h, erros };
  };
  const a = await roda(true), n = await roda(false); let dif = 0; const ruins = [];
  a.h.forEach((x, i) => { if (x !== n.h[i]) { dif++; ruins.push(`cena ${Math.floor(i / 3) + 1} quadro ${i % 3}: ${CENAS_T[Math.floor(i / 3)].fala}`); } });
  console.log(`${a.h.length} quadros comparados (antes × depois): ${dif ? dif + ' diferentes' : 'todos idênticos'}`); ruins.slice(0, 12).forEach(r => console.log('  - ' + r));
  if (a.erros.length || n.erros.length) console.log('erros de script (antes / depois):', [...new Set(a.erros)].slice(0, 2), [...new Set(n.erros)].slice(0, 2));
  srv.close(); process.exit(dif ? 1 : 0);
})();
