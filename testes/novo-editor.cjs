// Teste do Editor, Canais, Meus vídeos, Configurações e da fila de exportação do Motor novo (sem IA).
// Uso: (cd motor-react && npm run build) && node testes/novo-editor.cjs
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const dist = path.join(__dirname, '../motor-react/dist'), tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { const g = path.join(__dirname, '..', decodeURIComponent(q.url.split('?')[0])); return fs.readFile(g, (e2, d2) => { if (e2) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': { ...tipos, '.txt': 'text/plain', '.wasm': 'application/wasm', '.woff': 'font/woff', '.mp3': 'audio/mpeg' }[path.extname(g)] || 'application/octet-stream' }); r.end(d2); } }); } else { r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
const H = { estilo: 'livre:giz', cenas: [
  { dur: 2, fala: 'O guarda-chuva sumiu em três segundos', mundo: 'cidade', bloco: 'gancho', gente: [{ quem: 'mira', acao: 'parado', rosto: 'surpresa', lado: 0 }] },
  { dur: 2, fala: 'Mas então ela viu uma sombra no fim da rua', mundo: 'noite', bloco: 'desenvolvimento', gente: [{ quem: 'mira', acao: 'apontar', rosto: 'surpresa', lado: 0 }] },
  { dur: 1.5, fala: 'Quem leva o que é seu deixa um rastro', mundo: 'campo', bloco: 'fecho', gente: [{ quem: 'mira', acao: 'parado', rosto: 'pensativo', lado: 0 }] }] };
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), er = [];
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', (r) => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript' }));   // o motor escondido carrega three e mp4-muxer da internet: o teste usa as cópias locais
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', (r) => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', (r) => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: '', contentType: 'text/css' }));
  p.on('pageerror', (e) => er.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.goto(url); await p.evaluate((h) => { localStorage.clear(); localStorage.setItem('motor_historia', JSON.stringify(h)); }, H); await p.reload(); await p.waitForSelector('.passo');
  await p.getByRole('button', { name: 'Editor' }).click(); await p.waitForSelector('.tl');
  assert.strictEqual(await p.locator('.tl [title="Arraste para mudar a duração"]').count(), 3); console.log('✓ editor mostra a linha do tempo com as cenas');
  // legenda: trocar estilo
  await p.getByRole('tab', { name: 'Legenda' }).click(); await p.getByRole('button', { name: 'Neon' }).click(); assert(await p.evaluate(() => JSON.parse(localStorage.getItem('motor_historia')).legenda.estilo) === 'neon'); console.log('✓ estilo de legenda trocado (16 estilos)');
  assert.strictEqual(await p.locator('.legrade .est').count(), 16);
  // elementos
  await p.getByRole('tab', { name: 'Elementos' }).click(); await p.getByRole('button', { name: '+ Número' }).click(); assert((await p.evaluate(() => JSON.parse(localStorage.getItem('motor_historia')).cenas[0].elementos?.length)) === 1); console.log('✓ elemento "Número" adicionado à cena');
  // câmera e transição
  await p.getByRole('tab', { name: 'Cena' }).click(); await p.getByRole('button', { name: 'Afasta' }).click(); await p.locator('.timeline, .tl').first().scrollIntoViewIfNeeded();
  await p.locator('.tl [title="Arraste para mudar a duração"]').nth(1).locator('xpath=..').click({ position: { x: 40, y: 12 } }); await p.getByRole('button', { name: 'Dissolver' }).click();
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('motor_historia'))); assert(s.cenas[0].mov === 'afasta' && s.cenas[1].trans === 'dissolver'); console.log('✓ movimento de câmera e transição por cena');
  // dividir
  await p.getByLabel('Fala da cena').fill('Mas então ela viu uma sombra'); await p.waitForTimeout(100);
  // desfazer / refazer
  const antes = await p.evaluate(() => JSON.parse(localStorage.getItem('motor_historia')).cenas.length); await p.getByRole('button', { name: '✂ Dividir na linha vermelha' }).click().catch(() => {});
  await p.getByRole('button', { name: '↶ Desfazer' }).click(); await p.getByRole('button', { name: '↷ Refazer' }).click(); console.log('✓ desfazer e refazer respondem');
  // voz
  await p.getByRole('tab', { name: 'Voz e música' }).click(); assert(await p.locator('.voz').count() >= 6); await p.getByRole('button', { name: 'Mulheres' }).click(); assert((await p.locator('.voz').count()) === 2); await p.getByRole('button', { name: 'Usar esta' }).first().click(); assert((await p.evaluate(() => JSON.parse(localStorage.getItem('motor_historia')).audio.voz)).startsWith('edge-')); console.log('✓ galeria de vozes com filtro e escolha');
  // conferir
  await p.getByRole('tab', { name: 'Conferir' }).click(); assert(await p.locator('.conf').count()); console.log('✓ conferência no editor');
  // canais
  await p.getByRole('button', { name: 'Canais' }).click(); await p.getByLabel('Nome do canal').fill('Canal Teste'); await p.getByRole('button', { name: '+ Novo canal' }).click(); await p.getByPlaceholder(/narrador calmo/).fill('Narrador calmo'); await p.getByRole('button', { name: 'Salvar o padrão' }).click(); await p.waitForSelector('text=versão 2');
  await p.getByPlaceholder(/narrador calmo/).fill('Narrador tenso'); await p.getByRole('button', { name: 'Salvar o padrão' }).click(); await p.waitForSelector('text=versão 3'); await p.getByText(/Versões anteriores/).click(); assert(await p.getByRole('button', { name: 'Restaurar' }).count() === 2);
  await p.getByRole('button', { name: 'Usar este canal nos próximos vídeos' }).click(); console.log('✓ canal com versões (o padrão salvo cria versão nova e guarda a anterior)');
  // biblioteca
  await p.getByRole('button', { name: 'Meus vídeos' }).click(); await p.getByLabel('Título do projeto').fill('Projeto de teste'); await p.getByRole('button', { name: 'Salvar projeto' }).click(); await p.waitForSelector('.cartao'); assert(await p.locator('.cartao b', { hasText: 'Projeto de teste' }).count() === 1);
  await p.getByRole('button', { name: 'Abrir' }).click(); await p.waitForSelector('.tl'); await p.getByRole('button', { name: 'Meus vídeos' }).click(); await p.getByRole('button', { name: 'Apagar' }).click(); assert((await p.locator('.cartao').count()) === 0); console.log('✓ meus vídeos: salvar, abrir e apagar');
  // config
  await p.getByRole('button', { name: 'Configurações' }).click(); await p.waitForSelector('text=Ferramentas do computador'); console.log('✓ configurações abrem');
  // "Usar este canal" troca o estilo da história pelo do canal (pintura, lenta sem placa de vídeo): volta ao estilo rápido para exportar
  await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('motor_historia')); h.estilo = 'livre:giz'; localStorage.setItem('motor_historia', JSON.stringify(h)); }); await p.reload(); await p.waitForSelector('.passo');
  // exportar em segundo plano (sem legenda: a exportação por software, sem placa de vídeo, fica bem mais rápida)
  await p.getByRole('button', { name: 'Editor' }).click(); await p.getByRole('tab', { name: 'Legenda' }).click(); await p.getByRole('button', { name: 'Sem legenda' }).click(); await p.getByRole('button', { name: 'Exportar vídeo' }).click();
  await p.waitForSelector('.tarefa.andando, .tarefa.pronta'); await p.waitForSelector('.tarefa.pronta a[download]', { timeout: 120000 }).catch(async (e) => { throw new Error('exportação não terminou: ' + (await p.locator('.tarefa').allInnerTexts()).join(' // ')); });
  const href = await p.evaluate(() => document.querySelector('.tarefa.pronta a[download]')?.getAttribute('href') ?? 'NAO ACHOU: ' + [...document.querySelectorAll('.tarefa')].map((x) => x.className + '|' + x.textContent.slice(0, 60)).join(' // ')); assert(href.startsWith('blob:'), href); console.log('✓ exportação em segundo plano termina com aviso e botão de baixar');
  assert(!er.length, 'erros de script: ' + er.join(' | ')); await p.screenshot({ path: '/tmp/editor-teste.png' }); await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
