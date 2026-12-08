// CRÍTICO AUTOMÁTICO: confere, em CENAS DE VERDADE (não em folha isolada), se o que a fala pediu aparece de forma visível e com sentido.
// Para cada item/veículo/bicho da cena mede: (1) quanto dele está à vista (não escondido atrás do personagem), (2) se não é minúsculo, (3) se está dentro do quadro.
// Foi feito depois de a moto vir pelo meio da rua, escondida atrás do personagem: o desenho estava certo, a COMPOSIÇÃO não.   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/critico.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const I = (nome, onde = 'perto', extra = {}) => ({ nome, tamanho: 0, onde, ...extra });
const C = (fala, mundo, itens = [], extra = {}) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens }, ...extra });
// o que cada cena PROMETE mostrar: o que tem de estar à vista (seres/veículos que são "atores")
const CASOS = [
  { id: 'moto vem', cena: C('A moto veio em direção à câmera.', 'rua', [I('moto', 'fundo')]) }, { id: 'moto vai', cena: C('A moto foi embora pela rua.', 'rua', [I('moto', 'fundo')]) },
  { id: 'carro vem', cena: C('O carro veio pela rua.', 'rua', [I('carro', 'fundo')]) }, { id: 'carro vai', cena: C('O carro foi embora.', 'rua', [I('carro', 'fundo')]) },
  { id: 'ônibus chega', cena: C('O ônibus chegou.', 'rua', [I('ônibus', 'fundo')]) }, { id: 'bicicleta', cena: C('A bicicleta passou.', 'rua', [I('bicicleta', 'fundo')]) },
  { id: 'gato', cena: C('O gato olhou para ele.', 'casa', [I('gato', 'esquerda')]) }, { id: 'cachorro', cena: C('O cachorro latiu.', 'parque', [I('cachorro', 'direita')]) },
  { id: 'pássaro', cena: C('O pássaro cantou.', 'parque', [I('pássaro', 'alto')]) }, { id: 'avião', cena: C('O avião cruzou o céu.', 'campo', [I('avião', 'alto')]) },
  { id: 'subir na moto', cena: C('Ele subiu na moto.', 'rua') }, { id: 'entrar no carro', cena: C('Ele entrou no carro.', 'rua') },
];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  let falhas = 0; const linhas = [];
  for (const caso of CASOS) {
    const r = await pg.evaluate(async cena => {
      monta([JSON.parse(JSON.stringify(cena))]); const n = N[1] - N[0], orig = cenaDe, A = document.createElement('canvas'); A.width = 135; A.height = 240; const ax = A.getContext('2d', { willReadFrequently: true });
      const px = f => { renderFrame(f); ax.drawImage(out, 0, 0, 135, 240); return ax.getImageData(0, 0, 135, 240).data; };
      const dif = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 45) d++; return d; };
      const com = (filtro, f) => { window.__F = filtro; cenaDe = (s, ff, nn) => { const r = orig(s, ff, nn); if (r && r.actors && window.__F) r.actors = r.actors.filter(window.__F); return r; }; const d = px(f); cenaDe = orig; window.__F = null; return d; };
      const saida = [];
      for (const k of [.3, .5, .7, .9]) { const f = Math.round(k * (n - 1)), todos = px(f);
        const sem = [], ator = (cenaDe(CENAS[0], f, n).actors || []);
        // alvos: todo ator que NÃO é o personagem principal (o primeiro) nem sombra
        for (let i = 1; i < ator.length; i++) { const so = dif(com((a, j) => j === 0 || j === i ? j === i : false, f), com(() => false, f)), semIt = dif(todos, com((a, j) => j !== i, f)), vis = so ? semIt / so : 1;
          const h = ator[i].h, box = so / (135 * 240); sem.push({ i, vis: Math.min(1, vis), area: box, h }); }
        // personagem principal: onde está (centro) no quadro
        const meu = dif(com((a, j) => j === 0, f), com(() => false, f));
        saida.push({ k, itens: sem, principal: meu / (135 * 240) }); }
      return saida; }, caso.cena);
    const itens = r.flatMap(x => x.itens.map(y => ({ k: x.k, ...y })));
    const veic = itens.filter(x => x.area > 0.0004);   // ignora o que mal existe no quadro
    const pior = veic.length ? Math.min(...veic.filter(x => x.k >= .5).map(x => x.vis), 1) : 1, visivel = veic.length ? veic.filter(x => x.k >= .5).every(x => x.vis >= .55) : true;
    const temAlvo = itens.some(x => x.k >= .5 && x.area > 0.0004);
    const esperaAtor = !/^(subir|entrar)/.test(caso.id);
    const ok = (!esperaAtor || temAlvo) && visivel; if (!ok) falhas++;
    linhas.push(`${ok ? '✓' : '✗'} ${caso.id.padEnd(15)} ${esperaAtor ? (temAlvo ? 'à vista: ' + Math.round(pior * 100) + '% do que aparece (mínimo 55%)' : 'NADA do pedido apareceu na cena') : 'cena sem ator extra (animação do próprio personagem)'}`);
  }
  console.log(linhas.join('\n')); console.log(erros.length ? 'erros de script: ' + erros.slice(0, 2).join(' | ') : ''); if (erros.length) falhas++;
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} problema(s) de composição` : '\ntudo à vista'); process.exit(falhas ? 1 : 0);
})();
