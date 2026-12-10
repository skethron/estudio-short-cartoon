// Estilos de vídeo (src/motor/estilos.ts): cada um dos 7 estilos dos guias renderiza a mesma história curta (o de mapa, uma história de mapa).
// Gera uma folha por estilo em testes/estilos-saida/ e confere números medidos dos guias (faixas pretas, brilho, paleta do pixel, papel do mapa).
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/estilos.cjs   (SO=id filtra)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'estilos-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
fs.mkdirSync(SAIDA, { recursive: true });
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (dur, fala, mundo, extra = {}) => ({ dur, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', ...extra });
const HIST = [C(2.4, 'Nessa cidade todo mundo corre para o trabalho', 'cidade', { camera: 'geral' }), C(2.2, 'Ele abriu a porta e entrou em casa', 'frente_casa', { placa: 'SÃO PAULO, 1998' }),
  C(2.2, 'Ela sentou na cadeira e pensou em 3 planos', 'interior', { p1: 'mulher', rosto: 'contente' }), C(2.2, 'No fim a cidade inteira parou', 'cidade', { rosto: 'contente', camera: 'perto' })];
const MAPA = [C(2.2, 'Em 1500 Portugal olha para o mar', 'dia', { placa: 'Portugal · 1500' }), C(2.4, 'As caravelas cruzam o Atlântico até o Brasil', 'dia', { placa: 'Portugal > Brasil' }),
  C(2.2, 'São mais de 7 mil quilômetros', 'dia', { placa: 'Portugal > Brasil' }), C(2.2, 'O Brasil vira colônia', 'dia', { placa: 'Brasil · 1530' })];
const IDS = ['palito', 'cinema', 'blocos', 'pixel', 'doc3d', 'realista', 'mapa'];
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.ESTILOS, null, { timeout: 120000 });
  const lista = await pg.evaluate(() => Object.keys(ESTILOS.lista)); t('os 7 estilos existem', () => assert.deepEqual(IDS.filter(i => !lista.includes(i)), []));
  const chips = await pg.$$eval('#estilos .estcard', bs => bs.length); t('seletor "Estilo do vídeo" com 7 cartões', () => assert.equal(chips, 7));
  const res = {};
  for (const id of IDS) { if (process.env.SO && !process.env.SO.split(',').includes(id)) continue;
    const d = await pg.evaluate(async ([id, cenas]) => {
      ESTILOS.escolhe(id); monta(JSON.parse(JSON.stringify(cenas))); const K = 8, B = document.createElement('canvas'); B.width = 270 * 4; B.height = 480 * 2; const bx = B.getContext('2d'), med = [];
      const pts = []; for (let i = 0; i < 4; i++) { pts.push(N[i] + Math.round((N[i + 1] - N[i]) * .25), N[i] + Math.round((N[i + 1] - N[i]) * .8)); }
      for (let k = 0; k < K; k++) { desenha(pts[k]); bx.drawImage(out, 270 * (k % 4), 480 * Math.floor(k / 4), 270, 480);
        const c = out.getContext('2d'), img = c.getImageData(0, 0, out.width, out.height).data, Wd = out.width, Hd = out.height, lum = (i) => .2126 * img[i] + .7152 * img[i + 1] + .0722 * img[i + 2];
        let s = 0, n = 0; for (let y = Math.floor(Hd * .12); y < Hd * .88; y += 7) for (let x = 0; x < Wd; x += 7) { s += lum((y * Wd + x) * 4); n++; }
        let topo = 0, nt = 0; for (let y = 0; y < Hd * .07; y += 3) for (let x = 0; x < Wd; x += 9) { topo += lum((y * Wd + x) * 4); nt++; }
        const cores = new Set(); for (let y = Math.floor(Hd * .3); y < Hd * .6; y += 3) for (let x = 0; x < Wd; x += 3) { const i = (y * Wd + x) * 4; cores.add(img[i] << 16 | img[i + 1] << 8 | img[i + 2]); }
        let pr = 0, pg2 = 0, pb = 0, np = 0; for (let y = Math.floor(Hd * .9); y < Hd * .97; y += 5) for (let x = 0; x < Wd * .15; x += 5) { const i = (y * Wd + x) * 4; pr += img[i]; pg2 += img[i + 1]; pb += img[i + 2]; np++; }
        med.push({ brilho: s / n, topo: topo / nt, cores: cores.size, canto: [pr / np, pg2 / np, pb / np] }); }
      return { folha: B.toDataURL('image/jpeg', .86), med, trans: CENAS.map((s, i) => s.transicao || ESTILOS.transicao(i, s)), voz: ESTILOS.semVoz(), musica: ESTILOS.musica(), roteiro: ESTILOS.roteiroCtx().length };
    }, [id, id === 'mapa' ? MAPA : HIST]);
    fs.writeFileSync(path.join(SAIDA, id + '.jpg'), Buffer.from(d.folha.split(',')[1], 'base64')); res[id] = d;
    t(`${id}: roteiro próprio para a IA`, () => assert.ok(d.roteiro > 200)); }
  const M = (id, k) => res[id] ? res[id].med.map(x => x[k]) : null, media = a => a.reduce((x, y) => x + y, 0) / a.length;
  if (res.doc3d) { t('doc3d: faixas pretas de cinema em cima', () => assert.ok(Math.max(...M('doc3d', 'topo')) < 6, M('doc3d', 'topo').map(Math.round).join(','))); t('doc3d: imagem escura (brilho médio 15 a 70)', () => { const m = media(M('doc3d', 'brilho')); assert.ok(m > 15 && m < 70, String(m)); }); }
  if (res.pixel) { t('pixel: paleta fixa (poucas cores no meio do quadro)', () => assert.ok(Math.max(...M('pixel', 'cores')) <= 40, M('pixel', 'cores').join(','))); t('pixel: sem narração', () => assert.equal(res.pixel.voz, true)); }
  if (res.palito && res.realista) t('realista é mais rico em cor que o pixel', () => assert.ok(media(M('realista', 'cores')) > 3 * media(M('pixel', 'cores'))));
  if (res.mapa) { t('mapa: fundo de papel creme no canto de baixo', () => res.mapa.med.forEach(x => { const [r, g, bb] = x.canto; assert.ok(r > 170 && g > 155 && bb > 110 && r > bb + 20, x.canto.map(Math.round).join(',')); }));
    t('mapa: sem corte (troca de cena sem chicote/zoom)', () => assert.ok(res.mapa.trans.every(x => x === 'corte'))); }
  if (res.realista) t('realista: troca de assunto no chicote', () => assert.ok(res.realista.trans.slice(1).every(x => x === 'chicote')));
  const cc = await pg.evaluate(() => { const o = {}; for (const id of Object.keys(ESTILOS.lista)) { ESTILOS.escolhe(id); o[id] = ESTILOS.coordCtx(); } ESTILOS.escolhe('palito'); return o; });
  t('coordenador sabe o que é normal em cada estilo (e o palito fica como antes)', () => { assert.equal(cc.palito, ''); for (const id of ['cinema', 'blocos', 'doc3d', 'realista', 'pixel', 'mapa']) assert.ok(cc[id].length > 60, id); assert.ok(/NÃO há personagem/.test(cc.mapa) && /NÃO há personagem/.test(cc.pixel)); });
  const cine = await pg.evaluate(() => { ESTILOS.escolhe('cinema'); const k = document.createElement('canvas'); k.width = 600; k.height = 1000; const c = k.getContext('2d'); drawChar(c, { ...CHARS.cidadao.o, face: 'neutro', t: 1 }); const d = c.getImageData(0, 0, 600, 1000).data; let topo = 1000; for (let y = 0; y < 1000 && topo === 1000; y++) for (let x = 0; x < 600; x += 2) if (d[(y * 600 + x) * 4 + 3] > 0) { topo = y; break; } ESTILOS.escolhe('palito'); return topo; });
  t('cinema tem desenho próprio (corpo alto, cabeça menor que a do palito)', () => assert.ok(cine > 40 && cine < 140, String(cine)));
  const cam = await pg.evaluate(() => { const L = ['zoom_rapido', 'perto', 'perto', 'perto', 'giro', 'giro', 'giro'].map(camera => ({ camera })); const p = fiscalCamera(L); return { cams: L.map(x => x.camera), p: p.length, guia: camCtx() }; });
  t('guia de câmera vai no pedido (escolha pelo sentimento, capa, sem repetir)', () => { assert.ok(/revelação/.test(cam.guia) && /PRIMEIRA cena é a capa/.test(cam.guia) && /mais de 2 cenas seguidas/.test(cam.guia)); });
  t('fiscal de câmera: capa sem zoom rápido, no máximo 2 giros e nada 3 vezes seguidas', () => { assert.equal(cam.cams[0], 'perto'); assert.ok(cam.cams.filter(c => c === 'giro').length <= 2, cam.cams.join()); for (let i = 2; i < cam.cams.length; i++) assert.ok(!(cam.cams[i] === cam.cams[i - 1] && cam.cams[i] === cam.cams[i - 2]), cam.cams.join()); });
  const mex = await pg.evaluate(() => { ESTILOS.escolhe('blocos'); monta([{ dur: 2, fala: 'Nessa cidade todo mundo pula', mundo: 'cidade', p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'longe', placa: '', parado: false, mov: '', obj: '' }]);
    const q = f => { const r = cenaDe(CENAS[0], f, N[1] - N[0]), H = r.actors.filter(a => a && a.o && !a._veic && !a._obj); return { fig: H.filter(a => a.shadow === false).map(a => a.p[1]), mao: (H.find(a => a.shadow !== false) || {}).o?.armR }; };
    const a = q(10), b = q(17); ESTILOS.escolhe('palito'); return { a, b }; });
  t('blocos: figurantes pulam e quem fala gesticula (ninguém parado)', () => { assert.ok(mex.a.fig.length > 3, 'tem multidão'); assert.ok(mex.a.fig.some((y, i) => Math.abs(y - mex.b.fig[i]) > .03), 'figurantes mudam de altura'); assert.ok(JSON.stringify(mex.a.mao) !== JSON.stringify(mex.b.mao), 'o braço de quem fala mexe'); });
  const enq = await pg.evaluate(() => { ESTILOS.escolhe('palito'); const ruins = [];
    for (const cam of Object.keys(CAMS)) for (const mundo of ['cidade', 'interior', 'frente_casa']) for (const p2 of ['', 'mulher']) {
      monta([{ dur: 2, fala: 'Ele olhou para frente', mundo, p1: 'cidadao', p2, rosto: 'neutro', pose: 'repouso', camera: cam, placa: '', parado: false, mov: '', obj: '' }]);
      const n = N[1] - N[0], r = cenaDe(CENAS[0], Math.round(n * .6), n), VP = camera(r.cam), qt = cam === 'zoom_rapido' || (cam === 'tras' && !p2) ? 1 : (p2 ? 2 : 1);
      if (cam === 'tras' && !p2) continue;
      r.actors.slice(0, qt).forEach((a, k) => { const pe = project(VP, a.p), to = project(VP, [a.p[0], a.p[1] + a.h, a.p[2]]); if (!pe || !to) return ruins.push(cam + '/' + mundo + '/' + k + ' atrás da câmera'); const sh = pe[1] - to[1];
        if (pe[0] - .2 * sh < -W * .01 || pe[0] + .2 * sh > W * 1.01 || to[1] < 0) ruins.push(`${cam}/${mundo}/${p2 ? 2 : 1}: ${Math.round((pe[0] - .2 * sh) / W * 100)}%..${Math.round((pe[0] + .2 * sh) / W * 100)}%`); }); }
    const op = []; ['', 'mulher'].forEach(p2 => { monta([{ dur: 2, fala: 'Os dois conversam na porta', mundo: 'cidade', p1: 'cidadao', p2, rosto: 'neutro', pose: 'repouso', camera: 'perto', placa: '', parado: false, mov: '', obj: '' }]); const r = cenaDe(CENAS[0], 20, N[1] - N[0]); if (r.actors.some(a => a._obj === 'porta')) op.push(p2); });
    return { ruins, op }; });
  t('enquadramento: nenhum personagem cortado na borda (12 câmeras, 3 cenários, 1 e 2 personagens)', () => assert.deepEqual(enq.ruins, []));
  t('porta não vira objeto solto de pé no meio da cena', () => assert.deepEqual(enq.op, []));
  // ---- erros do vídeo "Lia e o piano" (analisados e corrigidos): objeto só ouvido, piano repetido, sombra pequena, placa "ANO", placa cortada ----
  const vd = await pg.evaluate(() => { ESTILOS.escolhe('palito'); const V = itens => ({ postura: 'em_pe', itens }), C0 = { dur: 2, rosto: 'surpresa', pose: 'repouso', camera: 'longe', p1: 'menina', p2: '', parado: false, mov: '', obj: '', placa: '' };
    const qt = (c) => { monta([JSON.parse(JSON.stringify({ ...C0, ...c }))]); const n = N[1] - N[0], r = cenaDe(CENAS[0], Math.round(n * .6), n); return r; };
    const o = {};
    o.ouvido = (qt({ fala: 'Lia ouviu piano de madrugada.', mundo: 'noite', vis: V([{ nome: 'piano', tamanho: 0, onde: 'lado', qtd: 1 }]) })._grupos || []).filter(g => /piano/.test(g.nm)).length;
    o.tocou = (qt({ fala: 'Lia sentou no piano e tocou a última nota.', mundo: 'interior', vis: V([{ nome: 'piano', tamanho: 0, onde: 'lado', qtd: 1 }]) })._grupos || []).filter(g => /piano/.test(g.nm)).length;
    const rs = qt({ fala: 'A sombra era maior que ela.', mundo: 'interior', vis: V([{ nome: 'sombra do personagem', tamanho: 0, onde: 'lado', qtd: 1 }]) }); o.sombra = rs.actors.length > 1 ? +(rs.actors[1].h / rs.actors[0].h).toFixed(2) : 0;
    o.placas = [limpaPlaca('ANO CASA 13'), limpaPlaca('ANO 52 a.C.'), limpaPlaca('ANO 1500'), limpaPlaca('São Paulo, 1998'), limpaPlaca('ano século XV')];
    o.fora = []; for (const cam of Object.keys(CAMS)) for (const mundo of ['frente_casa', 'cidade', 'interior']) { const r = qt({ fala: 'Ele olhou.', mundo, camera: cam, p1: 'cidadao', placa: 'CASA NÚMERO TREZE DA RUA DAS FLORES' }), sg = r.signs && r.signs[0]; if (!sg) continue; const VP = camera(r.cam), a = project(VP, [sg.p[0] - sg.w / 2, sg.p[1], sg.p[2]]), b = project(VP, [sg.p[0] + sg.w / 2, sg.p[1], sg.p[2]]); if (!a || !b || a[0] < -2 || b[0] > W + 2) o.fora.push(cam + '/' + mundo + ' ' + (a ? Math.round(a[0]) : '?') + '..' + (b ? Math.round(b[0]) : '?')); }
    return o; });
  t('objeto que só se ouve ("Lia ouviu piano") não aparece ao lado do personagem', () => assert.equal(vd.ouvido, 0));
  t('piano que alguém toca aparece UMA vez (sem segundo piano no mesmo lugar)', () => assert.equal(vd.tocou, 1));
  t('"a sombra era maior que ela": a sombra é maior mesmo', () => assert.ok(vd.sombra >= 1.3, String(vd.sombra)));
  t('placa não começa por "ANO" sem ano (mas "ANO 52 a.C." e "ANO 1500" ficam)', () => assert.deepEqual(vd.placas, ['CASA 13', 'ANO 52 a.C.', 'ANO 1500', 'São Paulo, 1998', 'ano século XV']));
  t('a placa do cenário cabe inteira no quadro em todas as câmeras', () => assert.deepEqual(vd.fora, []));
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); console.log(falhas ? `\n${falhas} falha(s)` : `\ntudo certo. Folhas em testes/estilos-saida/`); process.exit(falhas ? 1 : 0);
})();
