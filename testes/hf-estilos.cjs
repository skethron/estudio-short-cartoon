// HyperFrames com os estilos: para cada estilo monta o projeto HyperFrames (motor/hyperframes.js), grava o vídeo com o
// `hyperframes render` e compara quadros do vídeo com os mesmos quadros desenhados pelo próprio Estúdio. Confere também que o
// estilo vai junto (ESTILO_ID, estilos.js, mapa-dados.js) e que, fora do palito, a legenda não sai em dobro (HTML + motor).
//   NODE_PATH=$(npm root -g) NM=<node_modules com three, gsap, adm-zip e hyperframes> node testes/hf-estilos.cjs   (SO=id filtra)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert'), { execFileSync } = require('child_process');
const RAIZ = path.resolve(__dirname, '..'), NM = process.env.NM || '/tmp/claude-0/s/388681024550/scratchpad/hf/node_modules', AdmZip = require(path.join(NM, 'adm-zip'));
const SAIDA = path.join(__dirname, 'hf-estilos-saida'), TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'hfest-')); fs.mkdirSync(SAIDA, { recursive: true });
let falhas = 0; const t = (n, fn) => { try { fn(); console.log('✓ ' + n); } catch (e) { falhas++; console.log('✗ ' + n + '\n    ' + String(e.message).split('\n')[0]); } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const C = (dur, fala, mundo, extra = {}) => ({ dur, fala, mundo, p1: 'cidadao', p2: '', rosto: 'neutro', pose: 'repouso', camera: 'perto', placa: '', parado: false, mov: '', obj: '', vis: { postura: 'em_pe', itens: [] }, ...extra });
const HIST = [C(1.2, 'Nessa cidade todo mundo corre', 'cidade'), C(1.2, 'Ele abriu a porta de casa', 'frente_casa', { placa: 'SÃO PAULO, 1998' })];
const MAPA = [C(1.2, 'Em 1500 Portugal olha o mar', 'dia', { placa: 'Portugal · 1500' }), C(1.2, 'São 7 mil quilômetros', 'dia', { placa: 'Portugal > Brasil' })];
const IDS = (process.env.SO || 'palito,cinema,blocos,doc3d,mapa').split(',');
const HF = path.join(NM, '.bin', 'hyperframes');
(async () => {
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' }));
  await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' }));
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && QUADROS > 0 && window.ESTILOS, null, { timeout: 120000 });
  await pg.addScriptTag({ url: '/motor/hyperframes.js' });
  for (const id of IDS) {
    const r = await pg.evaluate(async ([id, cenas]) => { ESTILOS.escolhe(id); monta(JSON.parse(JSON.stringify(cenas)));
      const qs = [Math.round(N[1] * .6), N[1] + Math.round((N[2] - N[1]) * .6)], nativo = qs.map(f => { desenha(f); return out.toDataURL('image/png'); });
      const blob = await window.HyperFrames.montaProjeto({ cenas: CENAS, N, quadros: QUADROS, wav: null }), u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
      ESTILOS.escolhe('palito'); return { zip: btoa(s), qs, nativo, quadros: QUADROS }; }, [id, id === 'mapa' ? MAPA : HIST]);
    const dir = path.join(TMP, id); new AdmZip(Buffer.from(r.zip, 'base64')).extractAllTo(dir, true); const proj = path.join(dir, 'short-cartoon');
    const ini = fs.readFileSync(path.join(proj, 'assets', 'inicio.js'), 'utf8'), leg = fs.readFileSync(path.join(proj, 'compositions', 'legendas.html'), 'utf8');
    t(`${id}: o estilo vai no projeto (ESTILO_ID e arquivos dos estilos)`, () => { assert.ok(ini.includes(`window.ESTILO_ID = "${id}"`)); for (const f of ['estilos.js', 'mapa-dados.js']) assert.ok(fs.existsSync(path.join(proj, 'assets', 'motor', f)), f); });
    t(`${id}: legenda sai uma vez só`, () => { const html = (leg.match(/class="grupo"/g) || []).length; if (id === 'palito') { assert.ok(html > 0, 'palito usa a legenda em HTML'); assert.ok(/SEM_LEGENDA = true/.test(ini)); } else { assert.equal(html, 0, 'sem legenda HTML'); assert.ok(/SEM_LEGENDA = false/.test(ini)); } });
    // sem internet: three e gsap locais
    const v = path.join(proj, 'assets', 'vendor'); fs.mkdirSync(v, { recursive: true }); for (const f of ['three/build/three.module.js', 'three/build/three.core.js', 'gsap/dist/gsap.min.js']) fs.copyFileSync(path.join(NM, f), path.join(v, path.basename(f)));
    let h = fs.readFileSync(path.join(proj, 'index.html'), 'utf8'); h = h.replace('https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js', 'assets/vendor/gsap.min.js').replace(/<link[^>]*fonts\.googleapis[^>]*>/, '').replace('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js', './assets/vendor/three.module.js'); fs.writeFileSync(path.join(proj, 'index.html'), h);
    const mp4 = path.join(SAIDA, id + '.mp4'); let ok = true;
    try { execFileSync(HF, ['render', proj, '-o', mp4, '--workers', '1', '--quality', 'delivery'], { cwd: TMP, stdio: 'pipe', timeout: 15 * 60 * 1000 }); } catch (e) { ok = false; console.log(String(e.stderr || e.message).slice(-600)); }
    t(`${id}: o HyperFrames gravou o vídeo`, () => assert.ok(ok && fs.existsSync(mp4) && fs.statSync(mp4).size > 20000));
    if (!ok) continue;
    const difs = r.qs.map((f, k) => { const a = path.join(TMP, `${id}-n${k}.png`), bq = path.join(TMP, `${id}-h${k}.png`); fs.writeFileSync(a, Buffer.from(r.nativo[k].split(',')[1], 'base64'));
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-vf', `select=eq(n\\,${f})`, '-frames:v', '1', bq]);
      const st = execFileSync('ffmpeg', ['-loglevel', 'info', '-i', a, '-i', bq, '-filter_complex', '[0]scale=270:480,format=gray[x];[1]scale=270:480,format=gray[y];[x][y]blend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], { stdio: 'pipe' }).toString() || '';
      return st; });
    const medias = r.qs.map((f, k) => { const a = path.join(TMP, `${id}-n${k}.png`), bq = path.join(TMP, `${id}-h${k}.png`); const o = require('child_process').spawnSync('ffmpeg', ['-i', a, '-i', bq, '-filter_complex', '[0]scale=270:480,format=gray[x];[1]scale=270:480,format=gray[y];[x][y]blend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-']); const m = String(o.stderr).match(/YAVG=([\d.]+)/); return m ? +m[1] : 999; });
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(TMP, `${id}-n0.png`), '-i', path.join(TMP, `${id}-h0.png`), '-filter_complex', '[0]scale=270:480[x];[1]scale=270:480[y];[x][y]hstack', path.join(SAIDA, id + '-estudio-x-hf.jpg')]);
    t(`${id}: quadro do HyperFrames igual ao do Estúdio (diferença média ${medias.map(x => x.toFixed(1)).join(' e ')} de 255)`, () => assert.ok(medias.every(x => x < 12)));
  }
  t('nenhum erro de script', () => assert.equal(erros.length, 0, erros.slice(0, 2).join(' | ')));
  await b.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); console.log(falhas ? `\n${falhas} falha(s)` : `\ntudo certo. Vídeos e comparações em testes/hf-estilos-saida/`); process.exit(falhas ? 1 : 0);
})();
