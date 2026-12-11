// Kokoro no navegador: voz neural Kokoro-82M (q8, Apache-2.0) rodando no aparelho.
// Usa o mesmo motor ONNX (piper/ort.js) e o mesmo fonemizador espeak-ng pt-br (piper/phonemize.*) que o Piper já traz.
// O modelo fica nos arquivos da página (voz/kokoro-modelo.N.txt, em base64) e é guardado no aparelho depois da 1ª vez.
const BASE = new URL('./', import.meta.url).href, PIPER = new URL('../piper/', import.meta.url).href;
let ort = null, sessao = null, info = null, dadosFon = null;
const estilos = {};

// ---------- guarda o modelo no aparelho (IndexedDB), para não baixar de novo ----------
const DB = 'ssc_kokoro', ST = 'm', CHAVE = 'q8-v1';
const abre = () => new Promise((ok, no) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
const leGuardado = async () => { try { const d = await abre(); return await new Promise(ok => { const q = d.transaction(ST).objectStore(ST).get(CHAVE); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } };
const guarda = async (bytes) => { try { const d = await abre(); d.transaction(ST, 'readwrite').objectStore(ST).put(bytes, CHAVE); } catch (e) { } };

const base64 = (txt) => { const b = atob(txt.trim()), v = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) v[i] = b.charCodeAt(i); return v; };
async function baixaModelo(progresso) {
  const n = info.modelo.partes, total = info.modelo.bytes, modelo = new Uint8Array(total); let o = 0;
  for (let i = 0; i < n; i++) {
    progresso(`Baixando a voz Kokoro (${i + 1}/${n})...`);
    const r = await fetch(BASE + `kokoro-modelo.${i}.txt`);
    if (!r.ok) throw new Error('Falha ao baixar a voz Kokoro (' + r.status + ')');
    const p = base64(await r.text()); modelo.set(p, o); o += p.length;
  }
  if (o !== total) throw new Error('O arquivo da voz veio incompleto. Tente de novo.');
  return modelo;
}

let carregado = null;
// ---------- Antônio (pt-BR-AntonioNeural, Microsoft) pelas ferramentas do computador (127.0.0.1:8790, edge-tts) ----------
const LOCAL = 'http://127.0.0.1:8790';
let antonioOk = null;
export const antonioDisponivel = () => antonioOk ??= fetch(LOCAL + '/saude', { signal: AbortSignal.timeout(1500) }).then(r => r.json()).then(j => !!(j && j.ok && j.versoes && j.versoes.edge_tts)).catch(() => false);
// vozes da Microsoft (pt-BR) pelas ferramentas do computador: o Antônio é o padrão; Francisca e Thalita são femininas
const EDGE = { antonio: 'pt-BR-AntonioNeural', 'edge-francisca': 'pt-BR-FranciscaNeural', 'edge-thalita': 'pt-BR-ThalitaMultilingualNeural' };
async function falaAntonio(texto, sr, nome = 'pt-BR-AntonioNeural') {
  const r = await fetch(LOCAL + '/voz', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto, voz: nome }) });
  if (!r.ok) throw new Error('Antônio: ' + ((await r.json().catch(() => ({}))).erro || r.status));
  const buf = await new AudioContext().decodeAudioData(await r.arrayBuffer()), n = Math.round(buf.duration * sr), off = new OfflineAudioContext(1, n, sr), src = off.createBufferSource();
  src.buffer = buf; src.connect(off.destination); src.start(); return (await off.startRendering()).getChannelData(0).slice();
}
const PADRAO = 'kokoro-nicola';   // voz que fica no aparelho (sem internet), a que já vinha como padrão, quando o Antônio não está disponível
export async function carrega(progresso = () => { }, voz = 'antonio') {
  if (!info) info = await (await fetch(BASE + 'kokoro-vozes.json')).json();
  if (EDGE[voz]) { if (await antonioDisponivel()) { progresso('Voz da Microsoft pronta.'); return; } progresso('O Antônio precisa das ferramentas do computador abertas (INICIAR-FERRAMENTAS.bat): usando a voz Nicola, que fica no aparelho.'); voz = PADRAO; }
  if (!carregado) carregado = (async () => {
    progresso('Carregando o motor de voz...');
    ort = await import(PIPER + 'ort.js');
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
    ort.env.wasm.wasmPaths = { mjs: PIPER + 'ort-wasm.js', wasm: PIPER + 'ort-wasm.wasm' };
    info = await (await fetch(BASE + 'kokoro-vozes.json')).json();
    let modelo = await leGuardado();
    if (!modelo || modelo.byteLength !== info.modelo.bytes) { modelo = await baixaModelo(progresso); guarda(modelo); }
    else progresso('Voz Kokoro já está no aparelho.');
    progresso('Iniciando o modelo...');
    sessao = await ort.InferenceSession.create(modelo instanceof Uint8Array ? modelo : new Uint8Array(modelo), { executionProviders: ['wasm'] });
    progresso('Baixando o fonemizador...');
    const r = await fetch(PIPER + 'phonemize-data.txt'); if (!r.ok) throw new Error('Falha ao baixar o fonemizador');
    dadosFon = base64(await r.text()).buffer;
    if (!window.createPiperPhonemize) await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = PIPER + 'phonemize.js'; s.onload = ok; s.onerror = () => erro(new Error('Falha ao carregar o fonemizador')); document.head.appendChild(s); });
  })().catch(e => { carregado = null; throw e; });
  await carregado;
  if (!estilos[voz]) { const v = info.vozes[voz] || info.vozes[PADRAO], b = base64(v.dados); estilos[voz] = new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); }
}

// ---------- texto -> fonemas (espeak-ng pt-br, como no treino do Kokoro) -> números ----------
function fonemasTrecho(texto) {
  return new Promise(async (ok, erro) => {
    let feito = false;
    try {
      const mod = await window.createPiperPhonemize({
        print: (l) => { if (feito) return; try { const j = JSON.parse(l); feito = true; ok(j.phonemes || []); } catch (e) { } },
        printErr: () => { }, getPreloadedPackage: () => dadosFon.slice(0),
        locateFile: (u) => u.endsWith('.wasm') ? PIPER + 'phonemize.wasm' : u.endsWith('.data') ? PIPER + 'phonemize-data.txt' : PIPER + u,
      });
      mod.callMain(['-l', 'pt-br', '--input', JSON.stringify([{ text: texto }]), '--espeak_data', '/espeak-ng-data']);
      setTimeout(() => { if (!feito) erro(new Error('O fonemizador não respondeu.')); }, 4000);
    } catch (e) { erro(e); }
  });
}
// cada trecho entre pontuações vira fonemas; a pontuação volta no lugar (é ela que dá as pausas e a entonação)
async function fonemas(texto) {
  const partes = texto.replace(/\s+/g, ' ').trim().match(/[^.,!?;:…]+|[.,!?;:…]+/g) || [];
  let s = '';
  for (const p of partes) {
    if (/^[.,!?;:…]+$/.test(p)) { s = s.trimEnd() + p + ' '; continue; }
    const t = p.trim(); if (!t) continue;
    const f = await fonemasTrecho(t); s += f.filter(x => x !== '.' && x !== ',' && x !== '?' && x !== '!').join('').trim() + ' ';
  }
  return s.trim();
}
const cache = new Map();
async function fala(texto, voz, velocidade) {
  if (EDGE[voz]) { if (await antonioDisponivel()) { try { return await falaAntonio(texto, info.taxa, EDGE[voz]); } catch (e) { console.warn(e); } } voz = PADRAO; if (!sessao) throw new Error('A voz do Antônio precisa das ferramentas do computador abertas (INICIAR-FERRAMENTAS.bat).'); if (!estilos[voz]) await carrega(() => { }, voz); }
  let ids = cache.get(texto);
  if (!ids) { const f = await fonemas(texto); ids = [...f].map(c => info.vocab[c]).filter(x => x != null).slice(0, 508); cache.set(texto, ids); }
  const est = estilos[voz], i = Math.min(ids.length, 509) * 256;
  const r = await sessao.run({
    input_ids: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0].map(BigInt)), [1, ids.length + 2]),
    style: new ort.Tensor('float32', est.slice(i, i + 256), [1, 256]),
    speed: new ort.Tensor('float32', Float32Array.from([velocidade]), [1]),
  });
  return new Float32Array(r.waveform.data);
}

// ---------- montagem da narração cena a cena (mesma lógica da narração do Piper) ----------
function apara(a, sr) {
  const lim = 0.01; let i = 0, j = a.length - 1;
  while (i < j && Math.abs(a[i]) < lim) i++;
  while (j > i && Math.abs(a[j]) < lim) j--;
  return a.subarray(Math.max(0, i - Math.round(sr * .01)), Math.min(a.length, j + 1 + Math.round(sr * .06)));
}
function suaviza(a, sr) {
  const fi = Math.round(sr * .008), fo = Math.round(sr * .03), o = new Float32Array(a);
  for (let k = 0; k < fi && k < o.length; k++) o[k] *= k / fi;
  for (let k = 0; k < fo && k < o.length; k++) o[o.length - 1 - k] *= k / fo;
  return o;
}
function pausaDe(texto) {
  const t = texto.trim();
  if (/(\.\.\.|…)["”')]*$/.test(t)) return .3;
  if (/[.!?]["”')]*$/.test(t)) return .2;
  if (/[;:]["”')]*$/.test(t)) return .15;
  if (/,["”')]*$/.test(t)) return .08;
  return .03;
}
function corte(a, sr, alvo, min, max) {
  const h = Math.round(sr * .01), lo = Math.max(min, alvo - Math.round(sr * .2)), hi = Math.min(max, alvo + Math.round(sr * .2));
  let melhor = alvo, e0 = Infinity;
  for (let i = lo; i < hi; i += h) {
    let e = 0; for (let k = 0; k < h * 3 && i + k < a.length; k++) e += a[i + k] * a[i + k];
    e += Math.abs(i - alvo) / sr * 1e-4;
    if (e < e0) { e0 = e; melhor = i + h; }
  }
  return melhor;
}
const ANIMADO = ['susto', 'surpresa', 'euforia', 'riso', 'grito', 'bravo', 'chocado', 'furioso', 'gargalhada', 'empolgado', 'maligno', 'nervoso', 'maravilhado', 'apaixonado'];
const CALMO = ['triste', 'sono', 'pensativo', 'desconfiado', 'cansado', 'entediado', 'desapontado', 'chorando', 'sonhador', 'preocupado', 'aliviado', 'dormindo', 'envergonhado', 'timido'];

// cenas: [{fala, dur, rosto}]; opc: {voz, ritmo, expressiva}. Devolve {samples, sampleRate, durs, palavras, total}
export async function narraRoteiro(cenas, opc = {}, progresso = () => { }) {
  const sr = info.taxa, FPS = 30, lead = .05, voz = opc.voz || 'antonio';
  // o seletor de ritmo do Estúdio foi pensado para o Piper (número maior = mais devagar); aqui vira velocidade do Kokoro
  const vel0 = opc.vel || 1;   // velocidade natural do Kokoro (1), igual às amostras aprovadas; o Estúdio só passa até 1,06 quando o vídeo passaria de 62 s
  const txt = i => (cenas[i].fala || '').trim();
  const grupos = []; let atual = null;
  for (let i = 0; i < cenas.length; i++) {
    if (!txt(i)) { if (atual) { grupos.push(atual); atual = null; } grupos.push({ vazia: i }); continue; }
    (atual = atual || { cenas: [] }).cenas.push(i);
    const palavras = atual.cenas.reduce((s, k) => s + txt(k).split(/\s+/).length, 0);
    if (/[.!?…]["”')]*$/.test(txt(i)) || atual.cenas.length >= 4 || palavras >= 16) { grupos.push(atual); atual = null; }
  }
  if (atual) grupos.push(atual);
  const dursS = new Array(cenas.length).fill(0), trechos = [];
  let T = 0, feitos = 0;
  for (const gr of grupos) {
    if (gr.vazia != null) { dursS[gr.vazia] = cenas[gr.vazia].dur; T += cenas[gr.vazia].dur; continue; }
    progresso(`Gerando a narração: frase ${++feitos}...`);
    const ids = gr.cenas, texto = ids.map(txt).join(' '), rosto = cenas[ids[0]].rosto;
    const k = 1;   // sem mexer no ritmo: a voz fica exatamente como nas amostras
    await new Promise(r => setTimeout(r, 0));
    const a = suaviza(apara(await fala(texto, voz, vel0 * k), sr), sr);
    const L = a.length / sr, pesos = ids.map(q => txt(q).replace(/\s/g, '').length), P = pesos.reduce((x, y) => x + y, 0);
    const cortes = [0]; let acum = 0;
    for (let q = 0; q < ids.length - 1; q++) {
      acum += pesos[q];
      const prop = L * (acum / P), min = Math.round(Math.max(cortes[cortes.length - 1] + .4, prop * .7) * sr), max = Math.round(Math.min(L - .35, prop * 1.3) * sr);
      cortes.push(max > min ? corte(a, sr, Math.round(a.length * acum / P), min, max) / sr : acum / P * L);
    }
    cortes.push(L);
    for (let q = 0; q < ids.length; q++) {
      let d = cortes[q + 1] - cortes[q];
      if (q === 0) d += lead;
      if (q === ids.length - 1) d = Math.max(d + pausaDe(txt(ids[q])), cenas[ids[q]].dur);
      dursS[ids[q]] = d;
    }
    trechos.push({ t0: T + lead, a });
    T += dursS.slice(ids[0], ids[ids.length - 1] + 1).reduce((x, y) => x + y, 0);
  }
  const bordas = [0]; let c = 0;
  for (const d of dursS) { c += d; bordas.push(Math.max(bordas[bordas.length - 1] + 1, Math.round(c * FPS))); }
  const durs = dursS.map((_, i) => (bordas[i + 1] - bordas[i]) / FPS);
  const total = Math.round(bordas[bordas.length - 1] / FPS * sr), saida = new Float32Array(total);
  for (const t of trechos) { const o = Math.round(t.t0 * sr), n = Math.min(t.a.length, total - o); for (let q = 0; q < n; q++) saida[o + q] += t.a[q]; }
  const palavras = cenas.reduce((s, x) => s + (x.fala || '').trim().split(/\s+/).filter(Boolean).length, 0);
  return { samples: saida, sampleRate: sr, durs, palavras, total: bordas[bordas.length - 1] / FPS };
}
