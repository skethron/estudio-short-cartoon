// Integração: a direção de arte (IA simulada) inventa coisas; o estúdio tem de ficar só com o que a fala pede.   NODE_PATH=$(npm root -g) node testes/direcao-conforme.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } });
const CENAS_T = [C('Ele sentou no banco da praça.', 'parque'), C('Depois tomou um café na cozinha.', 'casa'), C('Ele terminou o trabalho da escola.', 'casa'), C('Começou a chover forte.', 'rua')];
// o que a IA "alucinou": baleia que ninguém citou, sombra solta (poça), neve e lua sem motivo, trecho inventado
const RESP = [
  { cena: 1, mundo: 'parque', escala: 1, postura: 'sentado', efeito: '', itens: [{ nome: 'banco', trecho: 'sentou no banco', onde: 'embaixo' }, { nome: 'baleia', trecho: 'a baleia nadava', onde: 'perto' }] },
  { cena: 2, mundo: 'lua', escala: 1, postura: 'em_pe', efeito: 'neve', itens: [{ nome: 'sombra', onde: 'perto' }, { nome: 'xícara', trecho: 'tomou um café', onde: 'perto' }] },
  { cena: 3, mundo: 'casa', escala: 1, postura: 'sentado', efeito: '', itens: [{ nome: 'caderno', onde: 'perto' }] },
  { cena: 4, mundo: 'chuva', escala: 1, postura: 'em_pe', efeito: 'chuva', itens: [] },
];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), CENAS_T);
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  const r = await pg.evaluate(async resp => { window.PROBLEMAS_IA = []; const sample = async () => ({ text: JSON.stringify(resp) }); await window.dirigir(sample, () => {});
    return { cenas: CENAS.map(c => ({ mundo: c.mundo, itens: ((c.vis || {}).itens || []).map(x => x.nome), efeito: (c.vis || {}).efeito || '' })), problemas: window.PROBLEMAS_IA }; }, RESP);
  await b.close(); srv.close();
  let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + e.message.split('\n')[0]); } };
  t('baleia que a fala não cita foi retirada, banco ficou', () => assert.deepEqual(r.cenas[0].itens, ['banco']));
  t('cenário lua sem motivo não foi aplicado', () => assert.equal(r.cenas[1].mundo, 'casa'));
  t('efeito neve sem motivo foi retirado', () => assert.equal(r.cenas[1].efeito, ''));
  t('"sombra" solta sem motivo foi retirada; xícara (café) ficou', () => assert.deepEqual(r.cenas[1].itens, ['xícara']));
  t('caderno (trabalho da escola) ficou', () => assert.deepEqual(r.cenas[2].itens, ['caderno']));
  t('chuva com fala de chover e cenário chuva ficou', () => { assert.equal(r.cenas[3].mundo, 'chuva'); assert.equal(r.cenas[3].efeito, 'chuva'); });
  t('cada retirada virou linha no relatório', () => assert.ok(r.problemas.filter(p => p.startsWith('conformidade')).length >= 4, JSON.stringify(r.problemas)));
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.join(' | ')));
  console.log(falhas ? `\n${falhas} falha(s)` : '\ntodas as conferências passam'); process.exit(falhas ? 1 : 0);
})();
