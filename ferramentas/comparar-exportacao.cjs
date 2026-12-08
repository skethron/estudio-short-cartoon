#!/usr/bin/env node
// COMPARAÇÃO JUSTA: grava o MESMO vídeo (12 s, 1080x1920, 30 qps, 8 cenas) de dois jeitos, no MESMO computador, e mostra tempo e qualidade:
//   (A) gravador do próprio Estúdio (WebCodecs, dentro do Chrome)      (B) projeto HyperFrames (npx hyperframes render) com 1 processo e com vários
// Antes de começar mostra a placa de vídeo que o Chrome está usando (se aparecer SwiftShader/Software, a medição é SEM placa de vídeo).
// Preparo (uma vez, na pasta do projeto):  npm i playwright adm-zip      e ter o Node 22+, o FFmpeg no PATH e o Google Chrome instalado.
// Uso:  node ferramentas/comparar-exportacao.cjs            (completo, ~15 a 30 min sem GPU, bem menos com GPU)
//       node ferramentas/comparar-exportacao.cjs --rapido   (só 3 s de vídeo: serve para testar se tudo funciona)
// Opções: --workers=N (processos do HyperFrames; padrão = núcleos)  --canal=chrome|chromium  --janela (abre o Chrome visível)  --saida=pasta
// Avançado: NM=pasta/node_modules (usa three/gsap locais em vez da internet), HF_BIN=caminho do executável do hyperframes.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os'), AdmZip = require('adm-zip');
const arg = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1], flag = n => process.argv.includes('--' + n);
const RAIZ = path.resolve(__dirname, '..'), SAIDA = path.resolve(arg('saida') || path.join(RAIZ, 'comparacao-saida')), NM = process.env.NM || '';
const NUCLEOS = os.cpus().length, WORKERS = +(arg('workers') || NUCLEOS), RAPIDO = flag('rapido'), HF = '0.10.15';
fs.rmSync(SAIDA, { recursive: true, force: true }); fs.mkdirSync(SAIDA, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm', '.webmanifest': 'application/json', '.wav': 'audio/wav' };
const srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
const seg = ms => { const s = ms / 1000; return s >= 60 ? `${Math.floor(s / 60)} min ${(s % 60).toFixed(0)} s` : `${s.toFixed(1)} s`; };
const sh = (cmd, args, op = {}) => cp.spawnSync(cmd, args, { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 1 << 28, ...op });
const rodaTempo = (cmd, args, op = {}) => new Promise(ok => { const t0 = Date.now(), p = cp.spawn(cmd, args, { shell: process.platform === 'win32', ...op }); let o = ''; p.stdout && p.stdout.on('data', d => o += d); p.stderr && p.stderr.on('data', d => o += d); p.on('close', c => ok({ ms: Date.now() - t0, codigo: c, saida: o })); });
const ffprobe = f => { const r = sh('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height,bit_rate:format=duration,size', '-of', 'json', f]); try { return JSON.parse(r.stdout); } catch (e) { return null; } };
(async () => {
  console.log('Conferindo o que é preciso...');
  const ff = sh('ffmpeg', ['-version']); if (ff.status !== 0) { console.log('✗ FFmpeg não encontrado no PATH (instale: https://ffmpeg.org)'); process.exit(2); }
  const cenas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'testes', 'fixtures', 'benchmark.json'), 'utf8')).slice(0, RAPIDO ? 2 : 99), dur = cenas.reduce((s, c) => s + c.dur, 0);
  await new Promise(r => srv.listen(0, r)); const URL = 'http://localhost:' + srv.address().port + '/index.html';
  const canal = arg('canal') || 'chrome'; let b; try { b = await chromium.launch({ channel: canal === 'chromium' ? undefined : canal, headless: !flag('janela'), args: canal === 'chromium' ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] }); } catch (e) { console.log('✗ Não consegui abrir o Chrome (' + e.message.split('\n')[0] + '). Instale o Google Chrome ou use --canal=chromium (npx playwright install chromium).'); process.exit(2); }
  const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 540, height: 960 } });
  if (NM) { await ctx.route('https://cdn.jsdelivr.net/npm/three@0.187.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/three/' + r.request().url().split('three@0.187.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } })); await ctx.route('https://cdn.jsdelivr.net/npm/gsap@3.15.0/**', r => r.fulfill({ body: fs.readFileSync(NM + '/gsap/dist/gsap.min.js'), contentType: 'text/javascript' })); await ctx.route('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/**', r => r.fulfill({ body: fs.readFileSync(NM + '/mp4-muxer/build/mp4-muxer.js'), contentType: 'text/javascript' })); await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' })); }
  const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(e.message));
  await pg.addInitScript(l => localStorage.setItem('estudio-v1', JSON.stringify(l)), cenas.map(c => ({ ...c, fala: '' })));   // sem fala: não gera narração (mede só o desenho + a gravação)
  await pg.goto(URL); await pg.waitForFunction(() => !document.getElementById('carregando') && typeof QUADROS !== 'undefined' && QUADROS > 0, null, { timeout: 180000 });
  const info = await pg.evaluate(() => { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return { gpu: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'desconhecida', ua: navigator.userAgent, h264: typeof VideoEncoder !== 'undefined' }; });
  const semGpu = /swiftshader|software|llvmpipe/i.test(info.gpu), cpu = os.cpus()[0].model.trim();
  console.log(`\nComputador: ${cpu}, ${NUCLEOS} núcleos, ${(os.totalmem() / 2 ** 30).toFixed(0)} GB de RAM, ${os.platform()} ${os.release()}`);
  console.log(`Chrome: ${info.ua.match(/Chrome\/[\d.]+/)}  Placa de vídeo usada pelo Chrome: ${info.gpu}${semGpu ? '   ⚠ SEM placa de vídeo (software): medição pessimista' : ''}`);
  console.log(`Vídeo de teste: ${dur.toFixed(1)} s, ${Math.round(dur * 30)} quadros, 1080x1920\n`);
  // ---- (A) gravador do Estúdio ----
  console.log('(A) Gravando com o gravador do Estúdio...');
  await pg.evaluate(() => { window.__mp4Ok = false; window.__t0 = performance.now(); exportar(true); });
  await pg.waitForFunction(() => window.__mp4Ok === true, null, { timeout: 3 * 3600 * 1000 });
  const A = await pg.evaluate(async () => { const a = window.__ultimoMP4, u = new Uint8Array(await a.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { ms: performance.now() - window.__t0, b64: btoa(s) }; });
  const arqA = path.join(SAIDA, 'estudio.mp4'); fs.writeFileSync(arqA, Buffer.from(A.b64, 'base64')); console.log('    pronto em ' + seg(A.ms));
  // ---- (B) projeto HyperFrames ----
  console.log('(B) Montando o projeto HyperFrames...');
  await pg.addScriptTag({ url: '/motor/hyperframes.js' });
  const zipB64 = await pg.evaluate(async () => { const blob = await window.HyperFrames.montaProjeto({ cenas: CENAS, N, quadros: QUADROS, wav: null }); const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); });
  await b.close(); srv.close();
  const dirB = path.join(SAIDA, 'projeto-hf'); new AdmZip(Buffer.from(zipB64, 'base64')).extractAllTo(dirB, true); const proj = path.join(dirB, 'short-cartoon');
  if (NM) { const v = path.join(proj, 'assets', 'vendor'); fs.mkdirSync(v, { recursive: true }); for (const f of ['three/build/three.module.js', 'three/build/three.core.js', 'gsap/dist/gsap.min.js']) fs.copyFileSync(path.join(NM, f), path.join(v, path.basename(f)));
    let h = fs.readFileSync(path.join(proj, 'index.html'), 'utf8'); h = h.replace('https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js', 'assets/vendor/gsap.min.js').replace(/<link[^>]*fonts\.googleapis[^>]*>/, '').replace('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js', './assets/vendor/three.module.js'); fs.writeFileSync(path.join(proj, 'index.html'), h); }
  const hfCmd = process.env.HF_BIN ? [process.env.HF_BIN, []] : [process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'hyperframes@' + HF]];
  const render = async w => { const out = path.join(SAIDA, `hyperframes-${w}proc.mp4`); console.log(`    HyperFrames com ${w} processo${w > 1 ? 's' : ''}...`); const r = await rodaTempo(hfCmd[0], [...hfCmd[1], 'render', proj, '-o', out, '--workers', String(w), '--quality', 'delivery'], { cwd: SAIDA }); const ok = r.codigo === 0 && fs.existsSync(out); console.log(ok ? '    pronto em ' + seg(r.ms) : '    ✗ falhou (veja abaixo)\n' + r.saida.split('\n').slice(-12).join('\n')); return { w, ms: r.ms, out: ok ? out : null }; };
  console.log('(B) Gravando com o HyperFrames (a primeira vez ele baixa o programa)...');
  const Bs = []; for (const w of [...new Set([1, Math.max(2, Math.min(WORKERS, NUCLEOS))])]) Bs.push(await render(w));
  // ---- qualidade ----
  const lin = []; const pa = ffprobe(arqA);
  const qual = (f) => { const p = ffprobe(f), s = sh('ffmpeg', ['-v', 'info', '-i', arqA, '-i', f, '-lavfi', '[0:v][1:v]scale2ref[a][b];[a][b]ssim', '-f', 'null', '-']), m = /All:([\d.]+)/.exec(s.stderr || ''); return { mb: (fs.statSync(f).size / 1048576).toFixed(1), mbps: p && p.streams[0] && p.streams[0].bit_rate ? (p.streams[0].bit_rate / 1e6).toFixed(1) : '?', ssim: m ? m[1] : '?' }; };
  const qA = { mb: (fs.statSync(arqA).size / 1048576).toFixed(1), mbps: pa && pa.streams[0] && pa.streams[0].bit_rate ? (pa.streams[0].bit_rate / 1e6).toFixed(1) : '?' };
  lin.push(['Gravador do Estúdio', seg(A.ms), (A.ms / 1000 / dur).toFixed(2) + ' s por s de vídeo', qA.mb + ' MB', qA.mbps + ' Mbps', '—']);
  for (const x of Bs) if (x.out) { const q = qual(x.out); lin.push([`HyperFrames (${x.w} proc.)`, seg(x.ms), (x.ms / 1000 / dur).toFixed(2) + ' s por s de vídeo', q.mb + ' MB', q.mbps + ' Mbps', q.ssim + ' (1 = idêntico ao do Estúdio)']); }
  const cab = ['Caminho', 'Tempo', 'Velocidade', 'Arquivo', 'Taxa', 'Semelhança de imagem'], L = [cab, ...lin], w = cab.map((_, i) => Math.max(...L.map(r => String(r[i]).length)));
  const tab = L.map((r, k) => '| ' + r.map((c, i) => String(c).padEnd(w[i])).join(' | ') + ' |' + (k === 0 ? '\n|' + w.map(n => '-'.repeat(n + 2)).join('|') + '|' : '')).join('\n');
  const rel = `# Comparação de exportação\n\nComputador: ${cpu}, ${NUCLEOS} núcleos. Chrome: ${info.gpu}${semGpu ? ' (SEM placa de vídeo)' : ''}. Vídeo: ${dur.toFixed(1)} s.\n\n${tab}\n\n${erros.length ? 'Erros de script: ' + erros.slice(0, 2).join(' | ') + '\n' : ''}`;
  fs.writeFileSync(path.join(SAIDA, 'comparacao.md'), rel); console.log('\n' + tab + '\n\nRelatório e vídeos em: ' + SAIDA);
  const melhor = [{ n: 'Gravador do Estúdio', ms: A.ms }, ...Bs.filter(x => x.out).map(x => ({ n: `HyperFrames (${x.w} proc.)`, ms: x.ms }))].sort((a, b) => a.ms - b.ms)[0]; console.log('Mais rápido neste computador: ' + melhor.n);
  process.exit(0);
})().catch(e => { console.error('Erro:', e.message); process.exit(1); });
