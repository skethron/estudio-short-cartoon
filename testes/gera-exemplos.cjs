// Gera os 4 exemplos animados de cada estilo (3 s, 15 quadros/s, 270x480) com o próprio motor: exemplos/<estilo>-<n>.mp4 + .jpg (capa).
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/gera-exemplos.cjs   (SO=estilo filtra)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', DEST = path.join(RAIZ, 'exemplos'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ex-'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json', '.mp4': 'video/mp4' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, extra = {}) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'longe', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] }, ...extra });
const IT = (...n) => ({ postura: 'em_pe', itens: n.map(nome => ({ nome, tamanho: 0, onde: 'lado', qtd: 1 })) });
const HIST = [C('Todo mundo da cidade aplaudiu', 'cidade', { rosto: 'contente', pose: 'aberto' }), C('Ele abriu a porta de casa', 'frente_casa', { camera: 'perto' }),
  C('Ela sentou na cadeira e pensou', 'interior', { p1: 'mulher', rosto: 'pensativo', camera: 'lado' }), C('Ele pulou de alegria no parque', 'parque', { rosto: 'euforia', camera: 'longe' })];
const EXEMPLOS = {
  palito: HIST, cinema: HIST, blocos: HIST,
  doc3d: [C('Ele não consegue dormir', 'noite', { camera: 'longe', rosto: 'pensativo' }), C('Ele abre a porta devagar', 'frente_casa', { camera: 'perto' }), C('Ela espera sentada', 'interior', { p1: 'mulher', camera: 'lado' }), C('O grupo atravessa a rua', 'cidade', { camera: 'longe' })],
  realista: [C('E se a cidade parasse?', 'cidade', { camera: 'longe' }), C('Quanto pesa uma onda?', 'praia', { camera: 'lado' }), C('Quanto tempo dura uma cadeira?', 'interior', { camera: 'perto', vis: IT('cadeira') }), C('E se o parque fosse infinito?', 'parque', { camera: 'longe', rosto: 'chocado' })],
  pixel: [C('COMO FUNCIONA UM TRATOR?', 'campo', { vis: IT('trator'), placa: '8 TONELADAS' }), C('O COFRE TEM 3 TRAVAS', 'banco', { vis: IT('cofre') }), C('A CADEIRA AGUENTA 100 KG', 'interior', { vis: IT('cadeira') }), C('O POSTE ACENDE SOZINHO', 'rua', { vis: IT('poste') })],
  mapa: [C('Em 1500 Portugal olha o mar', 'dia', { placa: 'Portugal · 1500' }), C('São 7 mil quilômetros até o Brasil', 'dia', { placa: 'Portugal > Brasil' }), C('Roma domina a Itália', 'dia', { placa: 'Itália · 27 a.C.' }), C('O Japão fica a 18 mil km', 'dia', { placa: 'Brasil > Japão' })],
};
const ROT = { palito: ['Cidade', 'Porta', 'Sentada', 'Parque'], cinema: ['Cidade', 'Porta', 'Sentada', 'Parque'], blocos: ['Cidade', 'Porta', 'Sentada', 'Parque'], doc3d: ['Insônia', 'Porta', 'Espera', 'Rua'], realista: ['Cidade', 'Praia', 'Objeto', 'Parque'], pixel: ['Trator', 'Cofre', 'Cadeira', 'Poste'], mapa: ['País', 'Rota', 'Data', 'Distância'] };
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.ESTILOS, null, { timeout: 120000 });
  const meta = {};
  for (const [id, cenas] of Object.entries(EXEMPLOS)) { if (process.env.SO && !process.env.SO.split(',').includes(id)) continue; meta[id] = ROT[id];
    for (let k = 0; k < 4; k++) { if (process.env.KS && !process.env.KS.split(',').includes(String(k + 1))) continue; const dir = path.join(TMP, id + k); fs.mkdirSync(dir);
      for (let f0 = 0; f0 < 90; f0 += 30) {
        const L = await pg.evaluate(([id, cena, a, bb]) => { ESTILOS.escolhe(id); monta([JSON.parse(JSON.stringify(cena))]); const c = document.createElement('canvas'); c.width = 270; c.height = 480; const x = c.getContext('2d'), r = [];
          for (let f = a; f < bb; f += 2) { desenha(f); x.drawImage(out, 0, 0, 270, 480); r.push(c.toDataURL('image/jpeg', .9)); } return r; }, [id, cenas[k], f0, f0 + 30]);
        L.forEach((d, j) => fs.writeFileSync(path.join(dir, String(f0 / 2 + j).padStart(3, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'))); }
      const mp4 = path.join(DEST, `${id}-${k + 1}.mp4`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '15', '-i', path.join(dir, '%03d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', '-an', mp4]);
      fs.copyFileSync(path.join(dir, '015.jpg'), path.join(DEST, `${id}-${k + 1}.jpg`));
      console.log(`${id} ${k + 1}: ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB`); } }
  await pg.evaluate(() => ESTILOS.escolhe('palito'));
  const mf = path.join(DEST, 'exemplos.json'), antigo = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {}; fs.writeFileSync(mf, JSON.stringify({ ...antigo, ...meta }, null, 1));
  console.log('erros:', erros.slice(0, 3)); await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log('FIM');
})();
