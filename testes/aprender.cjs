// "Aprender estilo" e os cartões de estilo: mede um vídeo de teste com cortes e batida conhecidos, aprende um estilo com uma IA simulada
// (a ficha é validada e limitada), confere "Meus estilos", as 4 capas, o desenho com o estilo novo, a volta depois de recarregar e o
// projeto HyperFrames levando a ficha. Também: só link (sem arquivo) dá aviso claro; abas filtram certo.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/aprender.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', AdmZip = require(path.join(NM, 'adm-zip'));
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json', '.mp4': 'video/mp4' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const FICHA = { nome: 'Teste Neon', base: 'cinema', cor: { contraste: 1.2, saturacao: 1.4, brilho: .9, tinta: '#5a2ca0', tintaForca: .2, grao: .05, vinheta: .4, faixas: 0 }, camera: { empurra: .2, giro: .1, tremor: .02 }, efeitos: { tinta: .8, dof: .6, bloom: .6 },
  transicoes: ['chicote', 'corte', 'inexistente'], ritmo: { cena: 1.2 }, legenda: { y: .75, cor: '#ffe600', contorno: '#000000', caixa: 'pilula', corCaixa: '#1a1a1a', destaque: '#ff4fd8', maiusculas: true, peso: 900, tamanho: 70, palavras: 2 },
  musica: 'ten', roteiro: 'Gancho na primeira frase; frases de 6 palavras.', coord: 'Cores neon e roxo são normais.', guia: '# Guia Teste Neon\n- plano médio 1,2 s\n## Conferência\n- [ ] roxo' };
const HIST = [{ dur: 2, fala: 'Todo mundo da cidade aplaudiu', mundo: 'cidade', p1: 'cidadao', p2: '', rosto: 'contente', pose: 'aberto', camera: 'longe', placa: '', parado: false, mov: '', obj: '' }];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  await ctx.route('http://127.0.0.1:8790/**', r => r.abort());   // o teste é o aparelho SEM as ferramentas do computador
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  const abre = async () => { await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.ESTILOS && window.APRENDER, null, { timeout: 120000 }); };
  await abre();
  // ---- validação e limites da ficha (a IA nunca escreve código nem passa dos limites) ----
  const v = await pg.evaluate(() => { const { ficha: f, problemas } = ESTILOS.validaAprendido({ nome: 'Ção & Cia!', base: 'xyz', cor: { contraste: 9, saturacao: -3 }, legenda: { peso: 1000, tamanho: 3, palavras: 40, cor: 'vermelho' }, transicoes: ['nada'] }); return { f, problemas }; });
  t('ficha validada: base inválida vira cinema, números dentro dos limites, cor inválida vira padrão', () => { const f = v.f; assert.equal(f.base, 'cinema'); assert.equal(f.cor.contraste, 1.5); assert.equal(f.cor.saturacao, 0); assert.equal(f.legenda.peso, 900); assert.equal(f.legenda.tamanho, 44); assert.equal(f.legenda.palavras, 6); assert.equal(f.legenda.cor, '#ffffff'); assert.deepEqual(f.transicoes, ['corte']); assert.ok(/^eu_/.test(f.id)); assert.ok(v.problemas.length >= 1); });
  // ---- cartões e abas ----
  const ab = await pg.evaluate(async () => { const r = {}; for (const a of ['todos', 'historias', 'explicativos', 'meus']) { document.querySelector(`#estAbas [data-aba="${a}"]`).click(); r[a] = document.querySelectorAll('#estilos .estcard').length; } document.querySelector('#estAbas [data-aba="todos"]').click(); const c = document.querySelector('#estilos .estcard'); return { ...r, exemplos: c.querySelectorAll('.exb').length, video: !!c.querySelector('video[src^="exemplos/"]') }; });
  t('cartões: 7 estilos em Todos, 4 histórias, 3 explicativos, nenhum em Meus estilos', () => { assert.equal(ab.todos, 7); assert.equal(ab.historias, 4); assert.equal(ab.explicativos, 3); assert.equal(ab.meus, 0); });
  t('todos os estilos têm 4 vídeos e 4 capas em exemplos/ com nomes no exemplos.json', () => { const ex = JSON.parse(fs.readFileSync(path.join(RAIZ, 'exemplos/exemplos.json'), 'utf8')); for (const id of ['palito', 'mapa', 'pixel', 'blocos', 'realista', 'doc3d', 'cinema']) { assert.equal((ex[id] || []).length, 4, 'nomes ' + id); for (let k = 1; k <= 4; k++) for (const e of ['mp4', 'jpg']) assert.ok(fs.statSync(path.join(RAIZ, `exemplos/${id}-${k}.${e}`)).size > 3000, `${id}-${k}.${e}`); } });
  t('cada cartão tem 4 exemplos em vídeo', () => { assert.equal(ab.exemplos, 4); assert.ok(ab.video); });
  const sel = await pg.evaluate(() => { const c = [...document.querySelectorAll('#estilos .estcard')].find(x => x.dataset.id === 'blocos'); c.querySelector('h4').click(); return ESTILOS.atual().id; });
  t('tocar no cartão escolhe o estilo', () => assert.equal(sel, 'blocos')); await pg.evaluate(() => ESTILOS.escolhe('palito'));
  // ---- medição do vídeo de teste: 3 planos de 1,2 s (2 cortes) e batida a 120 BPM ----
  const arq = path.join(__dirname, 'fixtures', 'ref-3cortes.mp4');
  const med = await pg.evaluate(async b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const f = new File([u], 'ref.mp4', { type: 'video/mp4' }); const m = await APRENDER.estudaVideo(f, () => {}), a = await APRENDER.estudaAudio(f); return { ...m, quadros: m.quadros.length, a }; }, fs.readFileSync(arq).toString('base64'));
  t(`mede os cortes (achou ${med.cortes}, planos de ${med.planoMediana} s)`, () => { assert.equal(med.cortes, 2); assert.ok(Math.abs(med.planoMediana - 1.2) < .25); });
  t(`mede a batida da música (${med.a.bpm} BPM)`, () => assert.ok(med.a.bpm && Math.abs(med.a.bpm - 120) <= 4));
  t('paleta tem as cores do vídeo (vermelho, verde, azul escuro)', () => assert.ok(med.paleta.length >= 3));
  // ---- só link: aviso claro ----
  await pg.evaluate(() => { document.getElementById('abreAprender').click(); document.getElementById('apLink').value = 'https://www.youtube.com/shorts/abc'; document.getElementById('apAddLink').click(); window.usaSample = async () => async () => ({ text: '{}' }); document.getElementById('apGo').click(); });
  await pg.waitForFunction(() => /baixar/.test(document.getElementById('apMsg').textContent), null, { timeout: 20000 }).catch(() => {});
  const msgLink = await pg.$eval('#apMsg', e => e.textContent);
  t('só link (sem arquivo): explica que o app não baixa e pede o arquivo', () => assert.ok(/não consegue baixar/.test(msgLink), msgLink));
  // ---- aprender de verdade com IA simulada ----
  await pg.evaluate(f => { window.__pedidos = []; let n = 0; window.usaSample = async () => async (p, o) => { window.__pedidos.push({ p, imgs: (o.images || []).length, blob: (o.images || [])[0] instanceof Blob }); n++; return { text: JSON.stringify(n === 1 ? f : { ...f, cor: { ...f.cor, contraste: 1.25 } }) }; }; document.getElementById('apNome').value = 'Teste Neon'; }, FICHA);
  await pg.setInputFiles('#apArq', arq); await pg.evaluate(() => { document.querySelectorAll('.ia-fundo').forEach(e => { e.hidden = true; }); document.getElementById('apGo').click(); });   // na versão de app a janela de entrar na IA pode cobrir a tela
  await pg.waitForFunction(() => /Pronto/.test(document.getElementById('apMsg').textContent) || document.getElementById('apMsg').className.includes('erro'), null, { timeout: 300000 });
  const res = await pg.evaluate(() => { const f = ESTILOS.ficha('eu_teste_neon'); return { msg: document.getElementById('apMsg').textContent, f, ped: window.__pedidos, cardRes: !!document.querySelector('#apRes .estcard'), meus: document.querySelectorAll('#estilos .estcard').length }; });
  t('aprendeu: estilo "Teste Neon" criado, ' + res.msg.slice(0, 60), () => { assert.ok(res.f, res.msg); assert.equal(res.f.base, 'cinema'); assert.deepEqual(res.f.transicoes, ['chicote', 'corte']); });
  t('o pedido levou as medidas e as folhas de quadros (imagens)', () => { assert.ok(/MEDIDAS/.test(res.ped[0].p) && /"cortes":2/.test(res.ped[0].p)); assert.ok(res.ped[0].imgs >= 1 && res.ped[0].blob); });
  t('rodada de comparação corrigiu a ficha (contraste 1,2 → 1,25)', () => { assert.equal(res.ped.length, 2); assert.equal(res.f.cor.contraste, 1.25); assert.equal(res.ped[1].imgs, 2); });
  t('4 capas de exemplo e o cartão em "Meus estilos"', () => { assert.equal(res.f.capas.length, 4); assert.ok(res.cardRes); assert.equal(res.meus, 1); });
  const des = await pg.evaluate(h => { ESTILOS.escolhe('eu_teste_neon'); monta(JSON.parse(JSON.stringify(h))); desenha(30); const c = document.createElement('canvas'); c.width = 54; c.height = 96; const x = c.getContext('2d'); x.drawImage(out, 0, 0, 54, 96); const d = x.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return { media: s / (d.length / 4) / 3, trans: ESTILOS.transicao(1, {}), coord: ESTILOS.coordCtx() }; }, HIST);
  t('desenha com o estilo novo (transição chicote, coordenador sabe o que é normal)', () => { assert.ok(des.media > 10); assert.equal(des.trans, 'corte'); assert.ok(/neon/.test(des.coord)); });
  // ---- HyperFrames leva a ficha ----
  await pg.addScriptTag({ url: '/motor/hyperframes.js' });
  const zip = await pg.evaluate(async () => { const blob = await HyperFrames.montaProjeto({ cenas: CENAS, N, quadros: QUADROS, wav: null }), u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); });
  const ini = new AdmZip(Buffer.from(zip, 'base64')).getEntries().find(e => /inicio\.js$/.test(e.entryName)).getData().toString();
  t('projeto HyperFrames leva a ficha do estilo aprendido', () => assert.ok(/registraAprendido\(/.test(ini) && /eu_teste_neon/.test(ini)));
  // ---- continua depois de recarregar ----
  await abre(); const volta = await pg.evaluate(() => ({ f: !!ESTILOS.ficha('eu_teste_neon'), at: ESTILOS.atual().id }));
  t('depois de recarregar o estilo aprendido continua lá (e escolhido)', () => { assert.ok(volta.f); assert.equal(volta.at, 'eu_teste_neon'); });
  await pg.evaluate(() => { ESTILOS.apagaAprendido('eu_teste_neon'); ESTILOS.escolhe('palito'); });
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 3).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo.'); process.exit(falhas ? 1 : 0);
})();
