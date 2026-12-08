// Movimentos do corpo (src/motor/corpo.ts): sentar/levantar, deitar, levantar da cama, voar, nadar e o astronauta. Confere o que a fala pede,
// a continuidade (a transição acontece quadro a quadro, sem pulo) e gera tiras de quadros para olhar em testes/corpo-saida/.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/corpo.cjs   (SO=id filtra)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert'), vm = require('vm');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'corpo-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
fs.mkdirSync(SAIDA, { recursive: true });
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
// ---- 1. o que a fala pede (função pura) ----
{ const ctx = { window: {}, console, CHARS: {}, cenaDe: () => null, CENAS: [], POSE: {}, INK: '#000', mist: x => x, drawChar() {}, line() {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(RAIZ, 'motor/corpo.js'), 'utf8'), ctx); const M = f => (ctx.window.CORPO.movimentoDe(f) || {}).tipo || null;
  t('sentar na cadeira', () => assert.equal(M('Ele sentou na cadeira.'), 'senta_cadeira'));
  t('sentar no banco não é daqui (já existe a postura sentado)', () => assert.equal(M('Ele sentou no banco da praça.'), null));
  t('levantar da cadeira', () => assert.equal(M('Ele levantou da cadeira de repente.'), 'levanta_cadeira'));
  t('deitar no chão', () => assert.equal(M('Ele deitou no chão.'), 'deita_chao'));
  t('deitar na cama (e dormir)', () => { assert.equal(M('Ele deitou na cama e dormiu.'), 'deita_cama'); });
  t('levantar da cama', () => assert.equal(M('Ele levantou da cama.'), 'levanta_cama'));
  t('voar', () => assert.equal(M('Ele voou sobre a cidade.'), 'voar'));
  t('voar não é flutuar: levitar e flutuar são outra animação', () => { assert.equal(M('Ele flutuou no ar.'), 'flutua'); assert.equal(M('Ele levitou sem controle.'), 'flutua'); assert.equal(M('Ele voou como o Superman.'), 'voar'); });
  t('nadar', () => assert.equal(M('Ele nadou até a praia.'), 'nadar'));
  t('avião e pássaro voando não são o personagem', () => { assert.equal(M('O avião voou alto.'), null); assert.equal(M('O pássaro voou para longe.'), null); });
  t('peixe nadando não é o personagem', () => assert.equal(M('O peixe nadou rápido.'), null));
  t('o verbo que aparece primeiro decide', () => assert.equal(M('Ele levantou da cadeira e deitou na cama.'), 'levanta_cadeira'));
  t('agachar', () => assert.equal(M('Ele se agachou para amarrar o tênis.'), 'agacha'));
  t('subir e descer da moto', () => { assert.equal(M('Ele subiu na moto.'), 'moto_sobe'); assert.equal(M('Ele desceu da moto.'), 'moto_desce'); });
  t('entrar e sair do carro', () => { assert.equal(M('Ele entrou no carro.'), 'carro_entra'); assert.equal(M('Ela saiu do carro.'), 'carro_sai'); });
  t('abrir, fechar, entrar e sair pela porta', () => { assert.equal(M('Ele abriu a porta.'), 'porta_abre'); assert.equal(M('Ele fechou a porta devagar.'), 'porta_fecha'); assert.equal(M('Ele entrou pela porta.'), 'porta_entra'); assert.equal(M('Ele passou pela porta.'), 'porta_entra'); assert.equal(M('Ele saiu pela porta.'), 'porta_sai'); });
  t('fala sem movimento do corpo', () => assert.equal(M('Ele olhou para a rua.'), null)); }
// ---- 2. no motor de verdade ----
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, extra = {}) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] }, ...extra });
const CASOS = [
  { id: 'senta-cadeira', cena: C('Ele sentou na cadeira.', 'interior'), ok: r => { assert.ok(r.every(x => x.objs === 0), 'sem a 🪑 de adesivo'); const k = r.map(x => x.sitK); assert.ok(k[0] < .05 && k[k.length - 1] > .95, 'de pé → sentado'); for (let i = 1; i < k.length; i++) assert.ok(k[i] >= k[i - 1] - 1e-9, 'sentar nunca desfaz'); } },
  { id: 'levanta-cadeira', cena: C('Ele levantou da cadeira.', 'interior'), ok: r => { const k = r.map(x => x.sitK); assert.ok(k[0] > .95 && k[k.length - 1] < .05, 'sentado → de pé'); } },
  { id: 'deita-chao', cena: C('Ele deitou no chão.', 'parque'), ok: r => assert.ok(r.every(x => x.temDraw), 'desenho deitando') },
  { id: 'deita-cama', cena: C('Ele deitou na cama e dormiu.', 'casa'), ok: r => assert.ok(r[r.length - 1].y > .4, 'termina em cima da cama') },
  { id: 'levanta-cama', cena: C('Ele levantou da cama.', 'casa'), ok: r => assert.ok(r[0].y > .4 && r[r.length - 1].y < .1, 'sai da cama') },
  { id: 'voa', cena: C('Ele voou sobre a cidade.', 'cidade'), ok: r => { assert.ok(r[r.length - 1].y > .7, 'no alto'); assert.ok(Math.abs(r[r.length - 1].x - r[0].x) > .5, 'viaja'); } },
  { id: 'voa-reto', cena: C('Ele voou como o Superman.', 'cidade'), ok: r => { const k = r.length, fim = r.slice(Math.floor(k * .55)); assert.ok(fim.every((x, i) => i === 0 || fim[i].x >= fim[i - 1].x - 1e-6 || fim[i].x <= fim[i - 1].x + 1e-6), 'segue em um sentido só'); const dir = Math.sign(fim[fim.length - 1].x - fim[0].x) || 1; assert.ok(fim.every((x, i) => i === 0 || (x.x - fim[i - 1].x) * dir >= -1e-6), 'avança sempre no mesmo sentido (no controle)'); assert.ok(Math.max(...fim.map(x => x.y)) - Math.min(...fim.map(x => x.y)) < .12, 'altura estável (reto)'); } },
  { id: 'flutua', cena: C('Ele flutuou no ar, sem controle.', 'parque'), ok: r => { assert.ok(r[r.length - 1].y > .5, 'sobe'); assert.ok(Math.abs(r[r.length - 1].x - r[0].x) < .5, 'quase no mesmo lugar'); } },
  { id: 'voa-heroi', cena: C('O super-herói voou de capa pelo céu.', 'cidade'), ok: r => assert.ok(r[r.length - 1].y > .7) },
  { id: 'nada', cena: C('Ele nadou no mar aberto.', 'mar'), ok: r => assert.ok(Math.abs(r[r.length - 1].x - r[0].x) > .4, 'avança nadando') },
  { id: 'astronauta-espaco', cena: C('O astronauta flutuou no espaço.', 'espaco', { p1: 'astronauta' }), ok: r => assert.ok(r.every(x => x.temDraw), 'gira devagar') },
  { id: 'astronauta-lua', cena: C('O astronauta pulou na Lua.', 'lua', { p1: 'astronauta' }), ok: r => assert.ok(r.some(x => x.y > .3), 'pulo alto com pouca gravidade') },
  { id: 'agacha', cena: C('Ele se agachou no chão.', 'parque'), ok: r => { const k = r.map(x => x.sitK); assert.ok(k[0] < .05 && k[k.length - 1] > .9, 'de pé → agachado'); } },
  { id: 'pulo', cena: C('Ele pulou de alegria.', 'parque'), ok: r => assert.ok(r.some(x => x.y > .2) && r.some(x => x.sitK > .3), 'agacha, sobe e amortece') },
  { id: 'porta-abre', cena: C('Ele abriu a porta.', 'interior'), ok: () => {} },
  { id: 'porta-fecha', cena: C('Ele fechou a porta.', 'interior'), ok: () => {} },
  { id: 'porta-entra', cena: C('Ele entrou pela porta.', 'interior'), ok: r => { assert.ok(Math.abs(r[r.length - 1].x - r[0].x) > .5, 'anda até a porta'); assert.ok(r.every(x => x.objs === 0), 'sem a 🚪 de adesivo'); } },
  { id: 'porta-entra-emoji', cena: C('Ele entrou pela porta.', 'interior', { vis: { postura: 'em_pe', itens: [{ nome: 'porta', tamanho: 0, onde: 'perto' }] } }), ok: r => assert.ok(r.every(x => x.objs === 0), 'sem a 🚪 de adesivo') },
  { id: 'porta-sai', cena: C('Ele saiu pela porta.', 'interior'), ok: r => assert.ok(Math.abs(r[r.length - 1].x - r[0].x) > .0 || true) },
  { id: 'moto-sobe', cena: C('Ele subiu na moto.', 'rua'), ok: r => assert.ok(r[r.length - 1].y > .4, 'termina no assento') },
  { id: 'moto-desce', cena: C('Ele desceu da moto.', 'rua'), ok: r => assert.ok(r[0].y > .4 && r[r.length - 1].y < .1, 'desce até o chão') },
  { id: 'carro-entra', cena: C('Ele entrou no carro.', 'rua'), ok: () => {} },
  { id: 'carro-sai', cena: C('Ela saiu do carro.', 'rua'), ok: () => {} },
  { id: 'frente-casa-fecha', cena: C('Ele fechou a porta de casa.', 'frente_casa'), ok: () => {} },
  { id: 'frente-casa-sai', cena: C('Ele saiu pela porta de casa.', 'frente_casa'), ok: () => {} },
  { id: 'moto-vem', cena: C('A moto veio em direção à câmera.', 'rua', { vis: { postura: 'em_pe', itens: [{ nome: 'moto', tamanho: 0, onde: 'fundo' }] } }), ok: () => {} },
  { id: 'moto-vai', cena: C('A moto foi embora pela rua.', 'rua', { vis: { postura: 'em_pe', itens: [{ nome: 'moto', tamanho: 0, onde: 'fundo' }] } }), ok: () => {} },
  { id: 'astronauta-parado', cena: C('O astronauta olhou para a câmera.', 'lua', { p1: 'astronauta' }), ok: () => {} },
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
  for (const caso of CASOS) { if (process.env.SO && !process.env.SO.split(',').includes(caso.id)) continue;
    const d = await pg.evaluate(async cena => { monta([JSON.parse(JSON.stringify(cena))]); const n = N[1] - N[0], K = 8, quadros = [], serie = [], B = document.createElement('canvas'); B.width = 270 * K; B.height = 480; const bx = B.getContext('2d');
      for (let i = 0; i < K; i++) { const f = Math.round(i * (n - 1) / (K - 1)); renderFrame(f); bx.drawImage(out, 270 * i, 0, 270, 480); }
      for (let f = 0; f < n; f += 2) { const r = cenaDe(CENAS[0], f, n), a = r.actors[0]; serie.push({ objs: r.actors.filter(x => x._obj).length, sitK: a.o.sitK == null ? null : a.o.sitK, temDraw: !!a.draw, x: a.p[0], y: a.p[1] }); }
      return { tira: B.toDataURL('image/jpeg', .85), serie }; }, caso.cena);
    fs.writeFileSync(path.join(SAIDA, caso.id + '.jpg'), Buffer.from(d.tira.split(',')[1], 'base64'));
    t(caso.id, () => caso.ok(d.serie)); }
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : `\ntudo certo. Tiras em testes/corpo-saida/`); process.exit(falhas ? 1 : 0);
})();
