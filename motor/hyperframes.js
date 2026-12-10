// hyperframes.js — exporta o vídeo atual como projeto HyperFrames (.zip): o mesmo motor three.js desenha cada quadro
// no evento hf-seek, as legendas viram HTML animado com GSAP (editáveis no app do HyperFrames) e o áudio vai junto.
(function () {
  // o motor, na mesma ordem em que o index.html carrega (sem trilha, voz, IA, interface e biblioteca: só o que desenha o quadro)
  const MOTOR = ['motor/movimento.js', 'motor/motor3d.js', 'motor/personagem.js', 'motor/pecas.js', 'motor/estudio.js',
    'elenco.js', 'bichos.js', 'animais.js', 'animais2.js', 'motor/rostos.js', 'veiculos.js', 'mundo3d.js', 'mundo-espaco.js', 'mar.js', 'objetos.js', 'vistas.js',
    'motor/pecas-extra.js', 'motor/acoes.js', 'motor/direcao.js', 'motor/fisica.js', 'motor/cenas-extra.js', 'motor/corpo.js', 'motor/espaco.js', 'cenografo.js', 'motor/mapa-dados.js', 'motor/estilos.js'];
  const CDN = { three: 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js', gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js',
    fonte: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@800&display=block' };
  const HF_VER = '0.10.15';
  // ---------- zip simples (sem compressão) ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(arqs) {
    const enc = new TextEncoder(), partes = [], central = []; let off = 0;
    for (const [nome, dado] of arqs) {
      const n = enc.encode(nome), d = typeof dado === 'string' ? enc.encode(dado) : new Uint8Array(dado), c = crc32(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      partes.push(h.buffer, n, d);
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
      central.push(e.buffer, n); off += 30 + n.length + d.length;
    }
    const tam = central.reduce((s, p) => s + (p.byteLength ?? p.length), 0), fim = new DataView(new ArrayBuffer(22));
    fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, arqs.length, true); fim.setUint16(10, arqs.length, true); fim.setUint32(12, tam, true); fim.setUint32(16, off, true);
    return new Blob([...partes, ...central, fim.buffer], { type: 'application/zip' });
  }
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const seg = q => (Math.round(q / 30 * 1000) / 1000);
  // ---------- legendas: os mesmos grupos de até 3 palavras do vídeo, cada palavra acende na sua vez ----------
  function gruposLegenda(cenas, N) {
    const out = [], m = document.createElement('canvas').getContext('2d'); m.font = '800 80px Montserrat, Arial, sans-serif';
    cenas.forEach((s, i) => {
      if (!s.fala || !s.fala.trim()) return;
      const w = s.fala.trim().split(/\s+/), n = N[i + 1] - N[i], g = []; let b = [];
      for (const p of w) { if (b.length >= 3 || (b.length && (b.join(' ') + ' ' + p).length > 18)) { g.push(b); b = []; } b.push(p); } if (b.length) g.push(b);
      g.forEach((pal, k) => {
        const ini = N[i] + Math.round(k * n / g.length), fim = N[i] + Math.round((k + 1) * n / g.length), larg = m.measureText(pal.join(' ')).width;
        out.push({ ini: seg(ini), fim: seg(fim), pal, fonte: Math.max(44, Math.floor(80 * Math.min(1, 620 / Math.max(1, larg)))) });
      });
    });
    return out;
  }
  function htmlLegendas(grupos, D) {
    const corpo = grupos.map((g, i) => `      <div id="g${i}" class="grupo" style="font-size:${g.fonte}px">${g.pal.map((p, k) => `<span id="g${i}p${k}" class="p">${esc(p)}</span>`).join(' ')}</div>`).join('\n');
    const tw = grupos.map((g, i) => {
      const d = g.fim - g.ini, L = [`  tl.set("#g${i}", { visibility: "visible", opacity: 1 }, ${g.ini});`, `  tl.fromTo("#g${i}", { scale: 0.86 }, { scale: 1, duration: 0.2, ease: "back.out(3)" }, ${g.ini});`];
      g.pal.forEach((_, k) => {
        const a = +(g.ini + d * k / g.pal.length).toFixed(3), wd = d / g.pal.length, b = +(a + wd).toFixed(3), q = +(wd / 7).toFixed(3);
        L.push(`  tl.set("#g${i}p${k}", { color: "#ffd23a" }, ${a});`, `  tl.to("#g${i}p${k}", { scale: 1.2, y: -6, rotation: -1.7, duration: ${q}, ease: "sine.out" }, ${a});`,
          `  tl.to("#g${i}p${k}", { scale: 1, y: 0, rotation: 0, duration: ${q}, ease: "sine.in" }, ${+(a + q).toFixed(3)});`, `  tl.set("#g${i}p${k}", { color: "#ffffff" }, ${b});`);
      });
      L.push(`  tl.set("#g${i}", { opacity: 0, visibility: "hidden" }, ${g.fim});`); return L.join('\n');
    }).join('\n');
    return `<template id="legendas-template">
  <div id="root" data-composition-id="legendas" data-width="1080" data-height="1920" data-timeline-role="captions" data-caption-root="true">
    <style>
      #root { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; }
      #root .grupo { position: absolute; left: 120px; top: 1060px; width: 660px; text-align: center; visibility: hidden; opacity: 0;
        font-family: Montserrat, "Arial Black", Arial, sans-serif; font-weight: 800; line-height: 1.15; color: #fff; overflow: visible; }
      #root .p { display: inline-block; margin: 0 .1em; -webkit-text-stroke: 18px #000; paint-order: stroke fill; }
    </style>
${corpo}
    <script>
  const tl = gsap.timeline({ paused: true });
${tw}
  tl.set({}, {}, ${D});
  window.__timelines["legendas"] = tl;
    </script>
  </div>
</template>
`;
  }
  // roda depois do motor: monta as cenas e desenha cada quadro a partir do tempo do HyperFrames
  const INICIO = `// Início: o motor desenha o quadro a partir do tempo (evento hf-seek); nada depende do quadro anterior.
window.SEM_LEGENDA = true;
// objetos que a IA criou (receitas) vão junto: sem eles o motor não saberia desenhar os itens novos
DIRECAO.carregou.then(() => { Object.assign(DIRECAO.RECEITAS, window.RECEITAS_HF || {}); Object.values(window.CENARIOS_HF || {}).forEach(r => CENOGRAFO.instala(r)); iniciaCenas(); });
function iniciaCenas() {
monta(window.CENAS_HF);
const desenhaEm = t => renderFrame(Math.max(0, Math.min(QUADROS - 1, Math.floor(t * 30 + 1e-6))));
window.addEventListener("hf-seek", e => desenhaEm(e.detail.time));
document.fonts.load("800 80px Montserrat").then(() => { desenhaEm(window.__tempoHF || 0); window.__motorPronto(); }, () => window.__motorPronto());
}
`;
  function htmlRaiz(D, comAudio, motor) {
    const lista = [...motor.map(p => 'assets/motor/' + p.split('/').pop()), 'assets/receitas.js', 'assets/cenarios.js', 'assets/cenas.js', 'assets/inicio.js'];
    return `<!doctype html>
<html lang="pt-BR" data-resolution="portrait">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=1080, height=1920" />
  <title>Short cartoon</title>
  <script src="${CDN.gsap}"></script>
  <link rel="stylesheet" href="${CDN.fonte}" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
    #root { position: relative; width: 1080px; height: 1920px; }
    #cenario, #legendas { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
    #palco { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; display: block; }
  </style>
</head>
<body>
  <div id="root" data-composition-id="main" data-start="0" data-duration="${D}" data-width="1080" data-height="1920">
    <!-- Cenário 3D (three.js) e personagens: desenhados quadro a quadro pelo motor do Estúdio, a partir do tempo -->
    <div id="cenario" class="clip" data-composition-id="cenario" data-start="0" data-duration="${D}" data-track-index="0" data-track-kind="graphics" data-width="1080" data-height="1920">
      <canvas id="palco" width="1080" height="1920"></canvas>
    </div>
    <!-- Legendas palavra por palavra (HTML + GSAP) -->
    <div id="legendas" class="clip" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="${D}" data-track-index="1" data-track-kind="captions" data-width="1080" data-height="1920"></div>
${comAudio ? `    <!-- Narração, música e efeitos já mixados pelo Estúdio -->
    <audio id="trilha" data-start="0" data-duration="${D}" data-track-index="2" data-volume="1" src="assets/trilha.wav"></audio>
` : ''}  </div>
  <script>
    window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
    window.__hf.buildReady.motor = new Promise(r => { window.__motorPronto = r; });
    window.addEventListener("hf-seek", e => { window.__tempoHF = e.detail.time; });
    const tlCena = gsap.timeline({ paused: true });
    tlCena.set({}, {}, ${D});
    window.__timelines["cenario"] = tlCena;
    const tl = gsap.timeline({ paused: true });
    tl.set({}, {}, ${D});
    window.__timelines["main"] = tl;
  </script>
  <script type="module">
    // three.js r187 (MIT); depois o motor do Estúdio, na ordem
    import * as T from "${CDN.three}";
    window.THREE = T;
    for (const src of ${JSON.stringify(lista)}) {
      const e = document.createElement("script"); e.src = src; e.async = false; document.body.appendChild(e);
    }
  </script>
</body>
</html>
`;
  }
  const LEIA = D => `PROJETO HYPERFRAMES — Short cartoon (${D.toFixed(1).replace('.', ',')} s, 1080x1920, 30 qps)

Este projeto foi exportado pelo Estúdio Short Cartoon. O cenário 3D é desenhado com three.js
pelo mesmo motor do Estúdio, quadro a quadro, a partir do tempo do vídeo (evento hf-seek).
As legendas são HTML animado com GSAP, em compositions/legendas.html, e podem ser editadas.

Para ver e editar:   npx hyperframes@${HF_VER} preview
Para gravar o MP4:   npx hyperframes@${HF_VER} render -o short.mp4

Precisa de Node.js 22 ou mais novo, do FFmpeg e de internet (three.js, GSAP e a fonte vêm da CDN).
Arquivos:
  index.html                 composição principal (cenário, legendas e áudio)
  compositions/legendas.html legendas palavra por palavra
  assets/cenas.js            as cenas do vídeo (roteiro, personagens, câmera...)
  assets/receitas.js         objetos que a IA criou para este vídeo
  assets/motor/              motor do Estúdio (personagens + cenários; o three.js r187 vem da CDN jsDelivr)
  assets/trilha.wav          narração, música e efeitos já mixados (se houver)
`;
  async function baixa(p) { const r = await fetch(p); if (!r.ok) throw new Error('não consegui ler ' + p); return new Uint8Array(await r.arrayBuffer()); }
  // monta o zip a partir do vídeo atual. o = { cenas, N, quadros, wav (Blob|null) }
  async function montaProjeto(o, aviso = () => { }) {
    const D = +(o.quadros / 30).toFixed(3), arqs = [];
    const limpa = o.cenas.map(c => Object.fromEntries(Object.entries(c).filter(([k]) => !k.startsWith('_'))));
    let i = 0;
    for (const p of MOTOR) { aviso(`Juntando o motor (${++i} de ${MOTOR.length})...`); arqs.push(['assets/motor/' + p.split('/').pop(), await baixa(p)]); }
    // estilo do vídeo vai junto; fora do palito a legenda é a do próprio estilo (desenhada pelo motor), não a de HTML
    const est = window.ESTILO_ID || 'palito', legHtml = est === 'palito';
    const ficha = window.ESTILOS && ESTILOS.ficha ? ESTILOS.ficha(est) : null;   // estilo aprendido: a ficha vai junto (o projeto não tem o armazenamento do aparelho)
    arqs.push(['assets/inicio.js', (ficha ? `ESTILOS.registraAprendido(${JSON.stringify(ficha)}, { salvar: false });\n` : '') + `window.ESTILO_ID = ${JSON.stringify(est)};\n` + (legHtml ? INICIO : INICIO.replace('window.SEM_LEGENDA = true;', 'window.SEM_LEGENDA = false;'))]);
    arqs.push(['assets/cenarios.js', '// Cenários criados pelo cenógrafo neste vídeo\nwindow.CENARIOS_HF = ' + JSON.stringify((window.CENOGRAFO && window.CENOGRAFO.CENARIOS) || {}) + ';\n']);
    arqs.push(['assets/receitas.js', '// Objetos criados pela IA neste vídeo\nwindow.RECEITAS_HF = ' + JSON.stringify((window.DIRECAO && window.DIRECAO.RECEITAS) || {}) + ';\n']);
    arqs.push(['assets/cenas.js', '// Cenas exportadas pelo Estúdio Short Cartoon\nwindow.CENAS_HF = ' + JSON.stringify(limpa, null, 1) + ';\n']);
    if (o.wav) arqs.push(['assets/trilha.wav', await o.wav.arrayBuffer()]);
    arqs.push(['compositions/legendas.html', htmlLegendas(legHtml ? gruposLegenda(o.cenas, o.N) : [], D)]);
    arqs.push(['index.html', htmlRaiz(D, !!o.wav, MOTOR)]);
    arqs.push(['hyperframes.json', JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' } }, null, 2)]);
    arqs.push(['package.json', JSON.stringify({ name: 'short-cartoon', private: true, type: 'module', scripts: { dev: `npx --yes hyperframes@${HF_VER} preview`, check: `npx --yes hyperframes@${HF_VER} check`, render: `npx --yes hyperframes@${HF_VER} render -o short.mp4` } }, null, 2)]);
    arqs.push(['meta.json', JSON.stringify({ id: 'short-cartoon', name: 'Short cartoon' }, null, 2)]);
    arqs.push(['LEIA-ME.txt', LEIA(D)]);
    return zip(arqs.map(([n, d]) => ['short-cartoon/' + n, d]));
  }
  window.HyperFrames = { montaProjeto, gruposLegenda };
})();
