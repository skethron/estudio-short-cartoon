// Áudio do vídeo: monta a trilha (voz + música + efeitos) com uma voz de teste e mede com o ffmpeg (EBU R128). O Estúdio promete -14 LUFS
// e pico máximo de -1,5 dB; o vídeo "Lia e o piano" chegou a -11,2 LUFS (3 dB acima), o que distorce em celular.
//   NODE_PATH=$(npm root -g) NM=<node_modules> node testes/audio.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert'), { spawnSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'aud-'));
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (dur, fala, mundo) => ({ dur, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'perto', placa: '', parado: false, mov: '', obj: '' });
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0, null, { timeout: 120000 });
  for (const [nome, forte] of [['voz normal', .45], ['voz alta (pico forte)', .95]]) {
    const wav = await pg.evaluate(async forte => { monta([C0(8, 'Teste de voz', 'dia'), C0(8, 'Outra fala', 'noite'), C0(8, 'Mais uma', 'interior')]);
      const sr = 24000, dur = QUADROS / 30, ctx = new OfflineAudioContext(1, Math.round(dur * sr), sr), buf = ctx.createBuffer(1, Math.round(dur * sr), sr), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const t = i / sr, env = Math.max(0, Math.sin(t * 2 * Math.PI * 3.1)) ** 2 * (Math.sin(t * 2 * Math.PI * .4) > -.3 ? 1 : 0); d[i] = env * forte * (Math.sin(2 * Math.PI * 140 * t) + .6 * Math.sin(2 * Math.PI * 420 * t) + .4 * Math.sin(2 * Math.PI * 1300 * t)) * .45; }
      const m = await montaTrilha({ dur, cenas: CENAS, N, voz: buf, musica: true, efeitos: true }), w = paraWav(m), u = new Uint8Array(w instanceof Blob ? await w.arrayBuffer() : w); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
      function C0(dur, fala, mundo) { return { dur, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'perto', placa: '', parado: false, mov: '', obj: '' }; } }, forte);
    const f = path.join(TMP, 'm.wav'); fs.writeFileSync(f, Buffer.from(wav, 'base64'));
    const o = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']), txt = String(o.stderr), I = +(txt.match(/I:\s+(-?[\d.]+) LUFS/g) || []).pop().match(/-?[\d.]+/)[0], P = +(txt.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).pop().match(/-?[\d.]+/)[0];
    t(`${nome}: volume ${I} LUFS (alvo -14, aceita de -15,5 a -12,5)`, () => assert.ok(I > -15.5 && I < -12.5));
    t(`${nome}: pico ${P} dBFS (máximo -1,0)`, () => assert.ok(P <= -1.0));
  }
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log(falhas ? `\n${falhas} falha(s)` : '\ntudo certo.'); process.exit(falhas ? 1 : 0);
})();
