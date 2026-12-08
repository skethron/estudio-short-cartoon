// Testes de física e voo: confere a matemática (gravidade, quique, tombo, salto) e o movimento nas cenas reais; gera tiras de quadros para olhar.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/fisica.cjs      Saída: testes/fisica-saida/*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.join(__dirname, 'fisica-saida'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (fala, mundo, itens = [], extra = {}) => ({ dur: 3, fala, mundo, p1: 'cidadao', p2: '', rosto: 'surpresa', pose: 'repouso', camera: 'media', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens }, ...extra });
const CASOS = [
  { id: 'aviao-cruza', cena: C('O avião cruzou o céu.', 'rua', [{ nome: 'avião', tamanho: 0, onde: 'alto' }]) },
  { id: 'aviao-decola', cena: C('O avião decolou da pista.', 'campo', [{ nome: 'avião', tamanho: 0, onde: 'fundo' }]) },
  { id: 'aviao-pousa', cena: C('O avião pousou na pista.', 'campo', [{ nome: 'avião', tamanho: 0, onde: 'fundo' }]) },
  { id: 'aviao-vem', cena: C('O avião veio em direção à câmera.', 'campo', [{ nome: 'avião', tamanho: 0, onde: 'alto' }]) },
  { id: 'heli-some', cena: C('O helicóptero foi embora.', 'cidade', [{ nome: 'helicóptero', tamanho: 0, onde: 'alto' }]) },
  { id: 'aviao-pedido', cena: C('O avião passou.', 'campo', [{ nome: 'avião', tamanho: 0, onde: 'alto', vista: 'frente' }]) },
  { id: 'helicoptero', cena: C('O helicóptero passou voando.', 'cidade', [{ nome: 'helicóptero', tamanho: 0, onde: 'alto' }]) },
  { id: 'passaro-voa', cena: C('O pássaro voou pelo céu azul.', 'parque', [{ nome: 'pássaro', tamanho: 0, onde: 'alto' }]) },
  { id: 'passaros-bando', cena: C('Três pássaros voaram juntos.', 'campo', [{ nome: 'pássaro', tamanho: 0, onde: 'alto', qtd: 3 }]) },
  { id: 'pombo-voa', cena: C('O pombo voou para longe.', 'rua', [{ nome: 'pombo', tamanho: 0, onde: 'alto' }]) },
  { id: 'passaro-parado', cena: C('O pássaro cantou parado no galho.', 'parque', [{ nome: 'pássaro', tamanho: 0, onde: 'perto' }]) },
  { id: 'queda-pedra', cena: C('A pedra caiu do céu.', 'campo', [{ nome: 'pedra', tamanho: 0, onde: 'perto' }]) },
  { id: 'queda-caderno', cena: C('Ele derrubou o caderno.', 'interior', [{ nome: 'caderno', tamanho: 0, onde: 'perto' }]) },
  { id: 'pulo', cena: C('Ele pulou de alegria.', 'parque', []) },
  { id: 'desaba', cena: C('O piano desabou no palco.', 'interior', [], { obj: 'piano' }) },
  { id: 'escada-sobe', cena: C('Ele subiu a escada devagar.', 'interior', []) },
  { id: 'escada-desce', cena: C('Ele desceu a escada correndo.', 'interior', []) },
  { id: 'elevador-entra', cena: C('Ele entrou no elevador.', 'interior', []) },
  { id: 'elevador-sai', cena: C('Ele saiu do elevador.', 'interior', []) },
  { id: 'foguete', cena: C('O foguete decolou.', 'campo', [{ nome: 'foguete', tamanho: 0, onde: 'fundo' }]) },
  { id: 'nave', cena: C('A nave espacial pousou.', 'lua', [{ nome: 'nave espacial', tamanho: 0, onde: 'fundo' }]) },
  { id: 'pulo-lua', cena: C('Ele pulou na Lua.', 'lua', []) },
  { id: 'flutua', cena: C('Ele flutuava no espaço.', 'espaco', []) },
  { id: 'sistema-solar', cena: C('O Sol e os planetas giram.', 'sistema_solar', []) },
  { id: 'onibus-chega', cena: C('O ônibus chegou ao ponto.', 'rua', [{ nome: 'ônibus', tamanho: 0, onde: 'fundo' }]) },
];
const FR = [0, .17, .34, .51, .68, .85];
if (process.env.SO) for (let i = CASOS.length - 1; i >= 0; i--) if (!process.env.SO.split(',').includes(CASOS[i].id)) CASOS.splice(i, 1);
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 900, height: 1200 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && erros.push(m.text()));
  await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), CASOS.map(c => c.cena));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 }); await pg.waitForTimeout(600);
  let falhas = 0; const ok = (nome, cond, det = '') => { console.log((cond ? '✓ ' : '✗ ') + nome + (det ? '  ' + det : '')); if (!cond) falhas++; };
  // ---------- 1) matemática ----------
  const M = await pg.evaluate(() => { const F = window.FIS, o = {};
    o.t2 = F.tempoDeQueda(2); const q = F.queda(2, .3); o.y03 = q.y; let ap = 0; for (let t = .6; t < 1.3; t += .002) ap = Math.max(ap, F.queda(2, t).y); o.apice = ap;
    o.pico = F.salto(F.salto.duracao(.55) / 2, .55); o.Tsalto = F.salto.duracao(.55);
    o.tombo = [.3, .6, .9].map(t => F.tombo(1.2, t)); o.tomboCurto = F.tombo(.6, .6); o.tomboLongo = F.tombo(2.4, .6);
    o.chega = [0, .5, 1].map(F.chega); o.arranca = [0, .5, 1].map(F.arranca); return o; });
  ok('queda livre: t = √(2h/g)', Math.abs(M.t2 - Math.sqrt(2 * 2 / 9.81)) < 1e-9, `2 m em ${M.t2.toFixed(3)} s`);
  ok('queda livre: y(0,3 s) = 2 − ½·g·t²', Math.abs(M.y03 - (2 - .5 * 9.81 * .09)) < 1e-6, `y=${M.y03.toFixed(3)} m`);
  ok('quique: sobe até e²·h (0,38² × 2 m)', Math.abs(M.apice - 2 * .38 * .38) < .01, `${M.apice.toFixed(3)} m`);
  ok('salto de 0,55 m: pico certo e voo de ~0,67 s', Math.abs(M.pico - .55) < .005 && Math.abs(M.Tsalto - .67) < .01, `pico ${M.pico.toFixed(3)} m, ${M.Tsalto.toFixed(3)} s`);
  ok('tombo acelera (θ cresce cada vez mais rápido)', (M.tombo[1] - M.tombo[0]) < (M.tombo[2] - M.tombo[1]) + .001 && M.tombo[2] > M.tombo[0], M.tombo.map(x => x.toFixed(2)).join(' → ') + ' rad');
  ok('objeto mais alto tomba mais devagar', M.tomboLongo < M.tomboCurto, `0,6 m: ${M.tomboCurto.toFixed(2)} rad; 2,4 m: ${M.tomboLongo.toFixed(2)} rad em 0,6 s`);
  ok('veículo: frenagem constante e arrancada constante', M.chega[1] === .75 && M.arranca[1] === .25, `chega(0,5)=${M.chega[1]} arranca(0,5)=${M.arranca[1]}`);
  // ---------- 2) cenas: posições dos atores em vários instantes + tira de quadros ----------
  const dados = {};
  for (let i = 0; i < CASOS.length; i++) {
    const k = CASOS[i], cels = [], pos = [];
    for (const fr of FR) {
      const info = await pg.evaluate(([i, fr]) => { const s = CENAS[i], n = N[i + 1] - N[i], f = Math.round(fr * (n - 1)); const r = cenaDe(s, f, n), hfim = cenaDe(s, n - 1, n).actors[0].h, hini = cenaDe(s, 0, n).actors[0].h; renderFrame(N[i] + f);
        return { n, f, hfim, hini, atores: r.actors.map(a => ({ p: a.p, h: a.h })), quedas: r._quedas || [], near: (r.near || []).length ? { ymax: Math.max(...r.near.map(o => o.p[1] + (o.s ? o.s[1] / 2 : 0))), ymin: Math.min(...r.near.map(o => o.p[1] - (o.s ? o.s[1] / 2 : 0))), rz: Math.max(...r.near.map(o => Math.abs(o.rz || 0))) } : null }; }, [i, fr]);
      const img = await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = 180; c.height = 320; c.getContext('2d').drawImage(out, 0, 0, 180, 320); return c.toDataURL('image/jpeg', .8); });
      cels.push(img); pos.push(info);
    }
    dados[k.id] = pos;
    const url = await pg.evaluate(async ([cels, tit]) => { const c = document.createElement('canvas'); c.width = 180 * cels.length; c.height = 346; const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif'; x.fillText(tit, 6, 17);
      await Promise.all(cels.map((s, j) => new Promise(ok => { const im = new Image(); im.onload = () => { x.drawImage(im, j * 180, 26); ok(); }; im.src = s; }))); return c.toDataURL('image/jpeg', .8); }, [cels, k.id + ' — ' + k.cena.fala]);
    fs.writeFileSync(path.join(SAIDA, k.id + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
  }
  if (!process.env.SO) {
  const P = (id, j, a = 1) => { const L = dados[id][j].atores, q = a === -1 ? L[L.length - 1] : L[a]; return q ? q.p : null; }, subindo = (v) => v.every((x, i) => i === 0 || x >= v[i - 1] - 1e-6);
  const seq = (id, a, e) => dados[id].map((d, j) => P(id, j, a) ? P(id, j, a)[e] : NaN);
  { const x = seq('aviao-cruza', -1, 0); ok('avião cruza o céu (x muda de um lado ao outro) e fica no alto', Math.abs(x[5] - x[0]) > 3 && seq('aviao-cruza', -1, 1).every(y => y > 1.5), `x ${x[0].toFixed(1)} → ${x[5].toFixed(1)}, y≈${seq('aviao-cruza', -1, 1)[2].toFixed(1)} m`); }
  { const y = seq('aviao-decola', -1, 1), x = seq('aviao-decola', -1, 0); ok('decolagem: roda no chão, acelera e sobe', y[0] < .05 && y[5] > y[2] && subindo(y) && x[5] - x[3] > x[3] - x[1], `y: ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const y = seq('aviao-pousa', -1, 1); ok('pouso: desce até o chão', y[0] > y[5] && y[5] < .6, `y: ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const z = seq('aviao-vem', -1, 2); ok('avião vindo de frente: aproxima-se da câmera em profundidade', z[5] - z[0] > 8, `z: ${z.map(v => v.toFixed(0)).join(' ')}`); }
  { const z = seq('heli-some', -1, 2); ok('helicóptero indo embora: afasta-se da câmera', z[0] - z[5] > 8, `z: ${z.map(v => v.toFixed(0)).join(' ')}`); }
  { const z = seq('aviao-pedido', -1, 2); ok('item com vista "frente" vem na direção da câmera mesmo sem a fala dizer', z[5] - z[0] > 8, `z: ${z.map(v => v.toFixed(0)).join(' ')}`); }
  { const x = seq('helicoptero', -1, 0); ok('helicóptero paira e acelera (deslocamento cresce)', Math.abs(x[5] - x[0]) > .8, `x ${x[0].toFixed(1)} → ${x[5].toFixed(1)}`); }
  { const x = seq('passaro-voa', -1, 0), y = seq('passaro-voa', -1, 1); ok('pássaro voa: atravessa o quadro e fica no alto', Math.abs(x[5] - x[0]) > 1.5 && y.every(v => v > .8), `x ${x[0].toFixed(1)} → ${x[5].toFixed(1)}, y ${Math.min(...y).toFixed(1)}–${Math.max(...y).toFixed(1)}`); }
  { ok('bando: três aves em alturas e posições diferentes', dados['passaros-bando'][2].atores.length >= 4 && new Set(dados['passaros-bando'][2].atores.slice(1).map(a => a.p[1].toFixed(2))).size >= 3); }
  { const x = seq('pombo-voa', -1, 0); ok('pombo voa', Math.abs(x[5] - x[0]) > 1.5, `x ${x[0].toFixed(1)} → ${x[5].toFixed(1)}`); }
  { const x = seq('passaro-parado', -1, 0), y = seq('passaro-parado', -1, 1); ok('pássaro cantando "parado" continua no chão, sem voar', Math.abs(x[5] - x[0]) < .05 && y.every(v => v < .3), `y máx ${Math.max(...y).toFixed(2)}`); }
  for (const id of ['queda-pedra', 'queda-caderno']) { const n = dados[id].map(d => d.quedas[0] ? d.quedas[0].y : null), t = dados[id].map(d => d.quedas[0] ? d.quedas[0].t : 0); ok(`${id}: começa no alto, acelera caindo e termina no chão`, n[0] !== null && n[0] > 1.5 && n[5] < .4 && n[2] < n[1], `y: ${n.map(v => v == null ? '–' : v.toFixed(2)).join(' ')}`); }
  { const y = seq('pulo', 0, 1); ok('pulo: sai do chão, sobe até ~0,5 m e volta', Math.max(...y) > .3 && Math.max(...y) < .7 && y[5] < .05, `y: ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const r = dados['desaba'].map(d => d.near ? d.near.rz : 0); ok('piano desaba: ângulo cresce até deitar', r[5] > .6 && r[5] >= r[3] && r[0] < .6, `rz: ${r.map(v => v.toFixed(2)).join(' ')}`); }
  { const x = seq('escada-sobe', 0, 0), y = seq('escada-sobe', 0, 1); ok('escada: sobe degrau a degrau, da esquerda para a direita', x[5] > x[0] + 1.5 && y[5] > y[0] + 1 && subindo(y), `x ${x[0].toFixed(1)}→${x[5].toFixed(1)}, y ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const x = seq('escada-desce', 0, 0), y = seq('escada-desce', 0, 1); ok('escada: desce (y diminui, x volta)', x[5] < x[0] - 1.5 && y[0] > y[5] + 1, `y ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const x = seq('elevador-entra', 0, 0), z = seq('elevador-entra', 0, 2), hf = dados['elevador-entra'][0].hfim; ok('elevador: anda até a porta, entra e some quando a porta fecha', x[3] > x[0] + 1 && z[4] < z[0] - 1.5 && hf < .01, `x ${x.map(v => v.toFixed(1)).join(' ')} z ${z.map(v => v.toFixed(1)).join(' ')} h no último quadro ${hf.toFixed(3)}`); }
  { const z = seq('elevador-sai', 0, 2), hi = dados['elevador-sai'][0].hini; ok('elevador: ao sair ele aparece lá de dentro e vem para fora', z[0] < z[5] - 1.5 && hi < .01, `z ${z.map(v => v.toFixed(1)).join(' ')}`); }
  { const y = dados['foguete'].map(d => d.near ? d.near.ymax : 0); ok('foguete: parado no começo e sobe acelerando (y = ½·a·t²)', y[5] > y[0] + 4 && (y[5] - y[4]) > (y[2] - y[1]), `ymax ${y.map(v => v.toFixed(1)).join(' ')}`); }
  { const y = seq('pulo-lua', 0, 1); ok('pulo na Lua (g = 1,62): sobe bem mais alto que na Terra', Math.max(...y) > 1.5, `pico ${Math.max(...y).toFixed(2)} m (Terra: 0,55 m)`); }
  { const y = seq('flutua', 0, 1); ok('no espaço (sem gravidade) o personagem flutua acima do chão', y.every(v => v > .3), `y ${y.map(v => v.toFixed(2)).join(' ')}`); }
  { const z = seq('onibus-chega', 1, 2); ok('ônibus chega frenando (passos cada vez menores)', z.length === 6 && (z[1] - z[0]) > (z[5] - z[4]), `z: ${z.map(v => v.toFixed(1)).join(' ')}`); }
  }
  if (erros.length) { console.log('erros de script:', [...new Set(erros)].slice(0, 5)); falhas++; }
  console.log(`\n${falhas ? falhas + ' falha(s)' : 'tudo certo'}. Tiras em testes/fisica-saida/`);
  await b.close(); srv.close(); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
