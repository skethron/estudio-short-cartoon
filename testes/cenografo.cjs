// Cenógrafo (src/cenografo.ts): receitas de cenário feitas pela IA viram mundos novos, sempre com as peças e o traço do motor.
// Confere o catálogo, os fiscais (nome inventado, fora dos limites, cor neon, sobreposição, corredor do personagem), o registro/persistência,
// e a etapa de IA com uma resposta simulada. Gera folhas de imagens em testes/cenografo-saida/.   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/cenografo.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'cenografo-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
fs.mkdirSync(SAIDA, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, camera = 'longe') => ({ dur: 2, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera, placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } });
// receitas escritas à mão, no formato que a IA devolve (para ver o que o motor consegue fazer com o catálogo)
const FEIRA = { nome: 'Feira de rua', base: 'dia', chao: { cor: '#b8b0a0', tex: 'cobble' }, morros: '#7a9a58', nuvens: true, elementos: [
  { nome: 'barracas', usa: 'barraca', x: -5, z: -5, qtd: 3, passo: 3.4, escala: 1.1 }, { nome: 'postes', usa: 'poste_antigo', x: -7, z: -3.4, qtd: 4, passo: 4.6 },
  { nome: 'prédios ao fundo', usa: 'predio', args: [2], x: -10, z: -17, qtd: 4, passo: 6 }, { nome: 'caixotes', usa: 'caixote', x: -3, z: -3.4, qtd: 3, passo: 4.4 },
  { nome: 'fonte', pecas: [{ m: 'cyl', p: [0, .25, 0], s: [1.8, .5, 1.8], c: '#c9c3b8', tex: 'stone' }, { m: 'cyl', p: [0, .55, 0], s: [1.3, .1, 1.3], c: '#4aa8e0', tex: 'water' }, { m: 'cyl', p: [0, 1, 0], s: [.25, 1.2, .25], c: '#c9c3b8', tex: 'stone' }], x: 6, z: -7 }] };
const BIBLIO = { nome: 'Biblioteca', base: 'interior', fundoBase: true, chao: { cor: '#8a5a32', tex: 'planks' }, morros: false, nuvens: false, elementos: [
  { nome: 'estantes', pecas: [{ m: 'box', p: [0, 1.1, 0], s: [2.2, 2.2, .45], c: '#7a4a2e', tex: 'planks' }, { m: 'box', p: [0, 1.1, .02], s: [2, .05, .46], c: '#a5703f' }, { m: 'box', p: [0, .6, .02], s: [2, .05, .46], c: '#a5703f' }, { m: 'box', p: [0, 1.6, .02], s: [2, .05, .46], c: '#a5703f' },
    { m: 'box', p: [-.6, .85, .25], s: [.3, .4, .1], c: '#d6403a' }, { m: 'box', p: [-.2, .85, .25], s: [.3, .4, .1], c: '#2f6fd6' }, { m: 'box', p: [.3, .85, .25], s: [.3, .4, .1], c: '#3f9a5b' }, { m: 'box', p: [.7, 1.35, .25], s: [.3, .4, .1], c: '#e0b23c' }], x: -2.3, z: -2.2, qtd: 3, passo: 2.3 },
  { nome: 'mesa de leitura', usa: 'mesa', x: 1.9, z: -1.2 }, { nome: 'globo', pecas: [{ m: 'cyl', p: [0, .5, 0], s: [.1, 1, .1], c: '#5a3a2a' }, { m: 'sph', p: [0, 1.2, 0], s: [.7, .7, .7], c: '#4a8ac8' }], x: -1.9, z: -1.1 }] };
const ESTACAO = { nome: 'Estação de trem', base: 'tarde', chao: { cor: '#9a948a', tex: 'stone' }, morros: '#8a7a58', nuvens: true, elementos: [
  { nome: 'plataforma', pecas: [{ m: 'box', p: [0, .15, 0], s: [14, .3, 3], c: '#b8b2a8', tex: 'stone' }], x: 0, z: -7 }, { nome: 'trilhos', pecas: [{ m: 'box', p: [0, .02, 0], s: [20, .04, .12], c: '#5a5f68' }, { m: 'box', p: [0, .02, .9], s: [20, .04, .12], c: '#5a5f68' }], x: 0, z: -11 },
  { nome: 'bancos', usa: 'banco', x: -5, z: -6.8, qtd: 3, passo: 4.6 }, { nome: 'postes', usa: 'poste_antigo', x: -6, z: -8.4, qtd: 3, passo: 6 }, { nome: 'relógio', pecas: [{ m: 'cyl', p: [0, 1.6, 0], s: [.12, 3.2, .12], c: '#2f2b3d' }, { m: 'cyl', p: [0, 3.3, 0], s: [.9, .12, .9], c: '#f4f1ea' }], x: 5, z: -8 },
  { nome: 'prédios', usa: 'predio', args: [1], x: -9, z: -20, qtd: 4, passo: 6.5 }] };
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.CENOGRAFO, null, { timeout: 120000 }); await pg.evaluate(() => CENOGRAFO.carregou);
  // ---- catálogo: cada peça nomeada tem de montar de verdade ----
  const cat = await pg.evaluate(() => Object.keys(CENOGRAFO.CAT).map(k => { try { const L = CENOGRAFO.CAT[k].faz(0, []); const ok = Array.isArray(L) && L.length > 0 && L.every(o => o.p.every(isFinite) && o.s.every(isFinite)); const m = CENOGRAFO.monta({ id: 'x', nome: 'x', base: 'dia', chao: { cor: '#888888', tex: 'grass' }, morros: null, nuvens: false, fundoBase: false, elementos: [{ nome: k, usa: k, args: [], x: 6, z: -6, rot: 0, esc: 1, qtd: 1, passo: 2, eixo: 'x' }] }); return { k, ok, n: L.length, inst: m.inst.length }; } catch (e) { return { k, ok: false, erro: e.message }; } }));
  t(`catálogo: as ${cat.length} peças montam sem erro`, () => { const ruins = cat.filter(c => !c.ok || c.inst !== 1); assert.equal(ruins.length, 0, JSON.stringify(ruins.slice(0, 3))); });
  // ---- fiscais ----
  const V = await pg.evaluate(() => { const v = j => CENOGRAFO.valida(j, MUNDOS);
    const el = (o = {}) => ({ nome: 'a', usa: 'poste', x: 6, z: -6, ...o });
    return { vazio: v({}), semNome: v({ elementos: [] }), inventado: v({ nome: 'T', elementos: [el({ usa: 'nave_alien' }), el()] }), fora: v({ nome: 'T', elementos: [el({ x: 99, z: -500 })] }), neon: CENOGRAFO.cor('#00ff00', '#000000'), baseRuim: v({ nome: 'T', base: 'marte-azul', elementos: [el()] }),
      muitos: v({ nome: 'T', elementos: Array.from({ length: 12 }, (_, i) => el({ nome: 'e' + i, x: -12 + i, qtd: 12 })) }), semPeca: v({ nome: 'T', elementos: [{ nome: 'x', pecas: [{ m: 'nave', p: [0, 0, 0], s: [1, 1, 1] }] }] }),
      repetido: CENOGRAFO.monta(v({ nome: 'T', elementos: [el({ usa: 'barraca', x: 6, z: -6 }), el({ nome: 'b', usa: 'barraca', x: 6, z: -6 })] }).rec).inst.length,
      corredor: CENOGRAFO.monta(v({ nome: 'T', elementos: [el({ usa: 'barraca', x: 0, z: 0 })] }).rec).inst.map(i => ({ x: i.x, z: i.z })) }; });
  t('receita vazia ou sem nome é recusada', () => { assert.equal(V.vazio.rec, null); assert.equal(V.semNome.rec, null); });
  t('nome fora do catálogo é descartado e avisado', () => { assert.equal(V.inventado.rec.elementos.length, 1); assert.ok(V.inventado.problemas.some(p => /nave_alien/.test(p))); });
  t('posição fora dos limites é trazida para dentro', () => { const e = V.fora.rec.elementos[0]; assert.ok(Math.abs(e.x) <= 14 && e.z >= -34 && e.z <= 4); assert.ok(V.fora.problemas.length); });
  t('cor neon vira cor de desenho', () => assert.notEqual(V.neon, '#00ff00'));
  t('cenário-base que não existe vira "dia"', () => assert.equal(V.baseRuim.rec.base, 'dia'));
  t('passou de 60 objetos: o resto é descartado', () => assert.ok(V.muitos.rec.elementos.reduce((s, e) => s + e.qtd, 0) <= 60));
  t('peça com forma inválida é descartada', () => assert.equal(V.semPeca.rec.elementos.length, 0));
  t('duas barracas no mesmo lugar: sobra uma', () => assert.equal(V.repetido, 1));
  t('objeto no corredor do personagem é empurrado para fora ou retirado', () => assert.ok(V.corredor.length === 0 || Math.abs(V.corredor[0].x) > 1.5 || V.corredor[0].z < -1.8 || V.corredor[0].z > 2.8, JSON.stringify(V.corredor)));
  // ---- registro de verdade + folhas de imagem ----
  const R = await pg.evaluate(async rec => { const out = {}; for (const [k, r] of Object.entries(rec)) { const x = await CENOGRAFO.registra(r); out[k] = x; } return out; }, { FEIRA, BIBLIO, ESTACAO });
  t('as 3 receitas viram mundos novos', () => { for (const k of ['FEIRA', 'BIBLIO', 'ESTACAO']) assert.ok(R[k].id, k + ' ' + JSON.stringify(R[k].problemas)); });
  for (const [k, id] of [['FEIRA', R.FEIRA.id], ['BIBLIO', R.BIBLIO.id], ['ESTACAO', R.ESTACAO.id]]) { if (!id) continue;
    const tira = await pg.evaluate(async id => { monta([C(id, 'longe'), C(id, 'media'), C(id, 'perto')].map((c, i) => ({ ...c, mundo: id, fala: '' }))); const B = document.createElement('canvas'); B.width = 270 * 3; B.height = 480; const bx = B.getContext('2d'); for (let i = 0; i < 3; i++) { renderFrame(N[i] + 20); bx.drawImage(out, 270 * i, 0, 270, 480); } return B.toDataURL('image/jpeg', .88);
      function C(fala, camera) { return { dur: 2, fala, mundo: id, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera, placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } }; } }, id);
    fs.writeFileSync(path.join(SAIDA, k.toLowerCase() + '.jpg'), Buffer.from(tira.split(',')[1], 'base64')); }
  // ---- persistência: recarregar a página e o cenário continua lá ----
  await pg.reload(); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.CENOGRAFO, null, { timeout: 120000 }); await pg.evaluate(() => CENOGRAFO.carregou);
  const P = await pg.evaluate(id => ({ env: !!ENVS[id], mundo: !!MUNDOS[id], rec: !!CENOGRAFO.CENARIOS[id] }), R.FEIRA.id);
  t('depois de recarregar a página o cenário continua guardado', () => assert.deepEqual(P, { env: true, mundo: true, rec: true }));
  // ---- etapa de IA com resposta simulada: dois locais, um existente e um novo; a direção de arte não troca o cenário criado ----
  await pg.evaluate(async () => { await CENOGRAFO.apaga('feira_de_rua'); localStorage.setItem('estudio-v1', JSON.stringify([['Ele saiu de casa.', 'rua'], ['Foi andando pela calçada.', 'rua'], ['Chegou na feira cheia de barracas.', 'dia'], ['Comprou frutas na barraca.', 'dia'], ['Voltou para casa feliz.', 'rua']].map(([fala, mundo]) => ({ dur: 2, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] } })))); });
  await pg.reload(); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.CENOGRAFO, null, { timeout: 120000 }); await pg.evaluate(() => CENOGRAFO.carregou);
  const I = await pg.evaluate(async rec => { window.PROBLEMAS_IA = []; const resp = { locais: [{ nome: 'rua do bairro', cenas: [1, 2, 5], usar: 'rua' }, { nome: 'feira', cenas: [3, 4], usar: null, receita: rec }] };
    await window.cenografar(async () => ({ text: JSON.stringify(resp) }), () => {});
    return { mundos: CENAS.map(c => c.mundo), custom: CENAS.map(c => !!c._custom), env: !!ENVS['feira_de_rua'], problemas: window.PROBLEMAS_IA }; }, FEIRA);
  t('cenógrafo: cenas 1, 2 e 5 usam "rua"; 3 e 4 usam o cenário novo', () => { assert.deepEqual(I.mundos, ['rua', 'rua', 'feira_de_rua', 'feira_de_rua', 'rua'], JSON.stringify(I)); assert.deepEqual(I.custom, [false, false, true, true, false]); assert.ok(I.env); });
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo. Folhas em testes/cenografo-saida/'); process.exit(falhas ? 1 : 0);
})();
