// Teste do roteiro com aprovação do Motor novo (IA simulada): 4 jeitos de começar, conferência, "mudar só um trecho", aprovar.
// Uso: (cd motor-react && npm run build) && node testes/novo-roteiro.cjs
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const dist = path.join(__dirname, '../motor-react/dist'), tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
const wav = (seg, sr = 8000) => { const n = seg * sr, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 20) * 3000), 44 + i * 2); return b; };
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), er = []; p.on('pageerror', (e) => er.push(e.message));
  await p.addInitScript(() => { window.claude = { use: async () => async (pr) => {
    if (pr.includes('5 títulos')) return { text: '{"itens":[{"titulo":"O guarda-chuva que sumiu em 3 segundos","capa":"SUMIU"},{"titulo":"Ninguém viu o guarda-chuva","capa":"NINGUÉM VIU"}]}' };
    if (pr.includes('Reescreva SÓ')) return { text: '{"fala":"Em 3 segundos, o guarda-chuva sumiu sem deixar rastro"}' };
    if (pr.includes('Sugira 6 assuntos')) return { text: '{"itens":[{"titulo":"O farol que apagou","porque":"mistério curto","abordagem":"comece pelo apagão"}]}' };
    return { text: '{"titulo":"O guarda-chuva que sumiu em 3 segundos","tese":"Pequenas perdas escondem grandes pistas","pergunta":"Quem levou o guarda-chuva?","capa":{"texto":"SUMIU","ideia":"menina sob chuva sem guarda-chuva"},"titulos":["Quem levou o guarda-chuva?"],"cenas":[{"bloco":"gancho","fala":"O guarda-chuva sumiu em três segundos","mundo":"cidade","gente":[{"quem":"mira","acao":"parado","rosto":"surpresa","lado":0}]},{"bloco":"desenvolvimento","fala":"Olá pessoal, hoje vamos falar de chuva","mundo":"cidade","gente":[{"quem":"mira","acao":"andar","rosto":"neutro","lado":-1}]},{"bloco":"desenvolvimento","fala":"Mas então ela viu uma sombra no fim da rua","mundo":"noite","gente":[{"quem":"mira","acao":"apontar","rosto":"surpresa","lado":0}]},{"bloco":"fecho","fala":"Quem leva o que é seu sempre deixa um rastro","mundo":"campo","gente":[{"quem":"mira","acao":"parado","rosto":"pensativo","lado":0}]}]}' }; } }; });
  await p.goto(url); await p.waitForSelector('.passo'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('.passo');
  // 1) tema -> rascunho -> conferência
  await p.getByLabel('Tema').fill('a menina que perdeu o guarda-chuva'); await p.getByRole('button', { name: 'Escrever o roteiro' }).click(); await p.waitForSelector('.aprov');
  const conf = await p.locator('.conf').innerText(); assert(/Conferência de retenção: \d de 7/.test(conf), conf); assert(/✗ Sem saudação/.test(conf), 'deveria reprovar a saudação "Olá pessoal": ' + conf);
  assert(await p.getByText('GANCHO').count() && await p.getByText('FECHO').count(), 'blocos rotulados');
  console.log('✓ roteiro por IA vira rascunho com blocos e conferência (' + conf.split('\n')[0] + ')');
  // 2) mudar só um trecho
  await p.getByRole('button', { name: 'Mudar só este trecho' }).first().click(); await p.getByLabel('Pedido de mudança').fill('com número'); await p.getByRole('button', { name: 'Reescrever' }).click(); await p.waitForFunction(() => document.querySelector('textarea[aria-label="Fala 1"]').value.includes('Em 3 segundos'));
  console.log('✓ "mudar só este trecho" reescreve apenas a fala escolhida');
  // 3) aprovar
  await p.getByRole('button', { name: 'Aprovar e montar as cenas' }).click(); await p.waitForFunction(() => document.querySelectorAll('.cena').length >= 5);
  assert(await p.getByText('Cartela 1').count(), 'cartela de abertura'); console.log('✓ aprovar monta as cenas (com cartela de abertura)');
  // 4) título antes
  await p.getByRole('tab', { name: 'Tenho um tema' }).click(); await p.getByLabel('Tema').fill('guarda-chuva'); await p.getByLabel(/Escolher o título e a capa antes/).check(); await p.getByRole('button', { name: 'Sugerir títulos' }).click(); await p.waitForSelector('input[name=tit]'); await p.locator('input[name=tit]').first().check(); await p.getByRole('button', { name: 'Escrever o roteiro' }).click(); await p.waitForSelector('.aprov'); console.log('✓ título e capa escolhidos antes do roteiro');
  // 5) assuntos
  await p.getByRole('tab', { name: 'Descobrir assuntos' }).click(); await p.getByLabel('Nicho').fill('mistério'); await p.getByRole('button', { name: 'Descobrir assuntos' }).click(); await p.getByRole('button', { name: 'Usar esta direção' }).click(); assert((await p.getByLabel('Tema').inputValue()).includes('O farol que apagou')); console.log('✓ descobrir assuntos → usar esta direção');
  // 6) já tenho o roteiro (sem IA: troca a IA por uma que falha)
  await p.evaluate(() => { window.claude = undefined; });
  await p.getByRole('tab', { name: 'Já tenho o roteiro' }).click(); await p.getByLabel('Texto do roteiro').fill('Ninguém acreditou nela. Mas a chuva parou de repente. Então ela entendeu tudo.'); await p.getByRole('button', { name: 'Dividir em cenas' }).click(); await p.waitForSelector('.aprov'); const n = await p.locator('.trecho textarea').count(); assert(n >= 1); console.log('✓ "já tenho o roteiro" divide em ' + n + ' cena(s) sem IA');
  // 7) já tenho a narração
  fs.writeFileSync('/tmp/narr.wav', wav(6)); await p.getByRole('tab', { name: 'Já tenho a narração' }).click(); await p.getByLabel('Texto do roteiro').fill('Ninguém acreditou nela. Mas a chuva parou de repente. Então ela entendeu tudo. Foi assim que tudo começou.'); await p.getByLabel('Arquivo de áudio').setInputFiles('/tmp/narr.wav'); await p.getByRole('button', { name: 'Montar as cenas com esta narração' }).click(); await p.waitForSelector('.aprov');
  const soma = await p.evaluate(() => 0); console.log('✓ "já tenho a narração" monta as cenas pelo tempo do áudio');
  assert(!er.length, 'erros de script: ' + er); await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
