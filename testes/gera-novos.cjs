// Gera as miniaturas (4 por estilo) dos estilos do motor novo (React, pasta novo/) para o cartão "Estilo do vídeo" do estúdio:
//   exemplos/novos/<id>-<k>.jpg e exemplos/novos.json.   NODE_PATH=$(npm root -g) node testes/gera-novos.cjs   (SO=id1,id2 filtra)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), DEST = path.join(RAIZ, 'exemplos', 'novos'); fs.mkdirSync(DEST, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff': 'font/woff', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(fs.readFileSync(f)); });
const HIST = [
  { dur: 3, fala: 'Mira saiu cedo para o campo', mundo: 'campo', gente: [{ quem: 'mira', acao: 'andar', rosto: 'contente', lado: -1 }] },
  { dur: 3, fala: 'Lá encontrou o Theo sentado', mundo: 'campo', gente: [{ quem: 'mira', acao: 'acenar', rosto: 'riso', lado: -1 }, { quem: 'theo', acao: 'sentar', rosto: 'surpresa', lado: 1 }] },
  { dur: 3, fala: 'Na cidade, a noite caiu', mundo: 'noite', gente: [{ quem: 'theo', acao: 'parado', rosto: 'pensativo', lado: 0 }] },
  { dur: 3, fala: 'E os dois voltaram juntos', mundo: 'cidade', gente: [{ quem: 'mira', acao: 'parado', rosto: 'contente', lado: -1 }, { quem: 'theo', acao: 'acenar', rosto: 'contente', lado: 1 }] }];
(async () => { await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), pg = await b.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto('http://localhost:' + srv.address().port + '/novo/'); await pg.waitForFunction(() => window.__MOTOR); await pg.evaluate(() => Promise.all([__MOTOR.carregaPintor(), __MOTOR.carregaFontes('./huashu/lib/fonts/')])); await pg.waitForTimeout(1000);
  const meta = await pg.evaluate(() => ({ tec: __MOTOR.TECNICAS, car: __MOTOR.CARTELAS.map(c => ({ id: c.id, nome: c.nome, nota: c.nota })), maos: __MOTOR.MAOS, bon: __MOTOR.BONECOS }));
  const itens = [{ g: 'Mãos do anidoodle (traço e forma próprios)', l: meta.maos.map(m => ({ id: 'mao:' + m.id, nome: m.nome, nota: m.nota })) },
    { g: 'Personagem desenhado do zero', l: meta.bon.map(m => ({ id: 'boneco:' + m.id, nome: m.nome, nota: m.nota })) },
    { g: 'Pintura do huashu-art-motion (16 técnicas)', l: meta.tec.map(t => ({ id: t.id, nome: t.nome, nota: 'o pintor do huashu pinta o cenário e os personagens pincelada por pincelada' })) },
    { g: 'Cartelas do mg-styles-15 (abertura, título, capítulo)', l: meta.car.map(c => ({ id: 'cartela:' + c.id, nome: c.nome, nota: c.nota })) }];
  const so = process.env.SO ? process.env.SO.split(',') : null, saida = [];
  for (const grp of itens) { const lg = []; for (const it of grp.l) { const imgs = [];
    if (!so || so.includes(it.id)) { const r = await pg.evaluate(async ([id, hist]) => { const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'), p = document.createElement('canvas'); p.width = 270; p.height = 480; const pg = p.getContext('2d'), out = [];
        for (let k = 0; k < 4; k++) { if (id.startsWith('cartela:')) __MOTOR.desenhaCartela(g, id.slice(8), .7 + k * .7, 'Mira e o campo', 'Uma história curta'); else { const h = { estilo: id, cenas: hist }; __MOTOR.quadroHistoria(g, h, 45 + k * 90); } pg.drawImage(c, 0, 0, 270, 480); out.push(p.toDataURL('image/jpeg', .8)); } return out; }, [it.id, HIST]);
      const faixa = await pg.evaluate(async (ds) => { const ims = await Promise.all(ds.map(d => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = d; }))); const c = document.createElement('canvas'); c.width = 270 * 4; c.height = 480; const g = c.getContext('2d'); ims.forEach((i, k) => g.drawImage(i, k * 270, 0)); return c.toDataURL('image/jpeg', .8); }, r);   // uma faixa com os 4 quadros (o artefato aceita no máximo 512 arquivos)
      const nome = it.id.replace(/[:]/g, '-') + '.jpg'; fs.writeFileSync(path.join(DEST, nome), Buffer.from(faixa.split(',')[1], 'base64')); imgs.push('exemplos/novos/' + nome); console.log(it.id); }
    else imgs.push('exemplos/novos/' + it.id.replace(/[:]/g, '-') + '.jpg');
    lg.push({ ...it, estilo: it.id, imgs }); } saida.push({ grupo: grp.g, itens: lg }); }
  const jf = path.join(RAIZ, 'exemplos', 'novos.json'); fs.writeFileSync(jf, JSON.stringify({ grupos: saida }, null, 1)); console.log('erros', JSON.stringify(erros.slice(0, 3))); await b.close(); srv.close(); })();
