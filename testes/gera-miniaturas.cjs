// Gera motor-react/public/miniaturas.jpg: uma folha 7x4 com a amostra de cada estilo do passo 2 (180x320 cada).
// Uso: (cd motor-react && npm run build) && node testes/gera-miniaturas.cjs   (depois rode o build de novo)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const dist = path.join(__dirname, '../motor-react/dist'), out = path.join(__dirname, '../motor-react/public/miniaturas.jpg');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 900 } }); p.setDefaultTimeout(600000);
  await p.goto(url); await p.waitForFunction(() => window.__MOTOR); await p.evaluate(async () => { await __MOTOR.carregaPintor(); await __MOTOR.carregaFontes(); });
  const ids = await p.evaluate(() => ['zelva', ...__MOTOR.BONECOS.map((x) => 'boneco:' + x.id), ...__MOTOR.MAOS.map((x) => 'mao:' + x.id), ...__MOTOR.TECNICAS.map((x) => x.id)]);
  const dados = await p.evaluate(async (ids) => {
    const cena = { dur: 3, fala: '', mundo: 'campo', gente: [{ quem: 'mira', acao: 'acenar', rosto: 'riso', lado: -1 }, { quem: 'theo', acao: 'sentar', rosto: 'contente', lado: 1 }] };
    const COLS = 7, CW = 180, CH = 320, folha = Object.assign(document.createElement('canvas'), { width: COLS * CW, height: Math.ceil(ids.length / COLS) * CH }), g = folha.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, folha.width, folha.height);
    const tela = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    for (let k = 0; k < ids.length; k++) { const x = (k % COLS) * CW, y = Math.floor(k / COLS) * CH;
      if (ids[k] === 'zelva') { const im = new Image(); im.src = 'zelva/folha.jpg'; await im.decode(); const s = Math.max(CW / im.width, CH / im.height); g.drawImage(im, x + (CW - im.width * s) / 2, y + (CH - im.height * s) / 2, im.width * s, im.height * s); g.save(); g.beginPath(); g.rect(x, y, CW, CH); g.restore(); continue; }
      const h = { estilo: ids[k], cenas: [{ ...cena }] }; tela.getContext('2d').clearRect(0, 0, 1080, 1920); __MOTOR.quadroHistoria(tela.getContext('2d'), h, 24); g.drawImage(tela, x, y, CW, CH); }
    return { ids, url: folha.toDataURL('image/jpeg', .82) };
  }, ids);
  fs.writeFileSync(out, Buffer.from(dados.url.split(',')[1], 'base64')); console.log('ok', ids.length, 'estilos ->', out, fs.statSync(out).size, 'bytes');
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
