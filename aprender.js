"use strict";
// aprender.ts — "APRENDER ESTILO": estuda vídeos de referência no próprio navegador e pede à IA uma FICHA de estilo (motor/estilos: registraAprendido).
// Mede: cortes e duração dos planos, quanto a câmera se mexe, paleta, brilho, contraste, saturação, faixas pretas; no áudio, volume e ritmo (BPM).
// A IA vê folhas de quadros + os números e escolhe valores dentro de limites (nunca escreve código). Depois, uma rodada de comparação corrige a ficha.
// Links de YouTube, TikTok e Instagram não podem ser baixados pelo navegador (os sites bloqueiam): só arquivos são estudados aqui.
(() => {
    const ate = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(() => ok(null), ms))]);
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    async function abreVideo(arq) {
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.src = URL.createObjectURL(arq);
        const ok = await ate(new Promise((res, rej) => { v.onloadeddata = () => res(true); v.onerror = () => rej(new Error('não consegui abrir o vídeo')); }), 15000);
        if (!ok || !isFinite(v.duration) || !v.videoWidth)
            throw new Error('o navegador não abriu este vídeo (use MP4 ou WebM)');
        return v;
    }
    const vaiPara = (v, t) => ate(new Promise(ok => { const f = () => { v.removeEventListener('seeked', f); ok(true); }; v.addEventListener('seeked', f); v.currentTime = Math.max(0, Math.min(t, v.duration - .05)); }), 4000);
    // paleta: k-médias simples nos pixels amostrados (6 cores, da mais presente para a menos)
    function paleta(px, k = 6) {
        if (!px.length)
            return [];
        let cs = Array.from({ length: k }, (_, i) => px[Math.floor(i * px.length / k)].slice());
        for (let it = 0; it < 8; it++) {
            const soma = cs.map(() => [0, 0, 0, 0]);
            for (const p of px) {
                let m = 0, dm = 1e9;
                cs.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (d < dm) {
                    dm = d;
                    m = i;
                } });
                const s = soma[m];
                s[0] += p[0];
                s[1] += p[1];
                s[2] += p[2];
                s[3]++;
            }
            cs = cs.map((c, i) => soma[i][3] ? [soma[i][0] / soma[i][3], soma[i][1] / soma[i][3], soma[i][2] / soma[i][3], soma[i][3]] : c);
        }
        return cs.filter(c => (c[3] || 0) > 0).sort((a, b) => (b[3] || 0) - (a[3] || 0)).map(c => hex(c[0], c[1], c[2]));
    }
    // ---------- vídeo ----------
    async function estudaVideo(arq, prog) {
        const v = await abreVideo(arq), dur = Math.min(v.duration, 60), passo = 1 / 6, n = Math.max(2, Math.floor(dur / passo));
        const mini = mk(36, 64), mx = mini.getContext('2d', { willReadFrequently: true }), ret = v.videoWidth / v.videoHeight;
        const tw = 135, th = Math.round(tw / ret), thumb = mk(tw, th), tx = thumb.getContext('2d');
        let ant = null;
        const difs = [], quadros = [], px = [];
        let sL = 0, sL2 = 0, sS = 0, cnt = 0, topo = 0, nt = 0;
        for (let i = 0; i < n; i++) {
            await vaiPara(v, i * passo);
            mx.drawImage(v, 0, 0, 36, 64);
            const d = mx.getImageData(0, 0, 36, 64).data, g = new Float32Array(36 * 64);
            for (let p = 0, q = 0; p < d.length; p += 4, q++) {
                const r = d[p], gg = d[p + 1], b = d[p + 2], L = .2126 * r + .7152 * gg + .0722 * b, mxx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
                g[q] = L;
                sL += L;
                sL2 += L * L;
                sS += mxx ? (mxx - mn) / mxx : 0;
                cnt++;
                if (q < 36 * 5) {
                    topo += L;
                    nt++;
                }
                if (q % 7 === 0 && i % 3 === 0)
                    px.push([r, gg, b]);
            }
            if (ant) {
                let s = 0;
                for (let q = 0; q < g.length; q++)
                    s += Math.abs(g[q] - ant[q]);
                difs.push(s / g.length);
            }
            ant = g;
            if (i % 3 === 0) {
                tx.drawImage(v, 0, 0, tw, th);
                quadros.push(thumb.toDataURL('image/jpeg', .78));
            }
            if (i % 12 === 0)
                prog('Medindo quadros e cortes', i / n);
        }
        URL.revokeObjectURL(v.src);
        // cortes: salto muito acima da mediana local
        const cortes = [];
        difs.forEach((d, i) => { const viz = difs.slice(Math.max(0, i - 4), i + 5).slice().sort((a, b) => a - b), med = viz[Math.floor(viz.length / 2)] || 0; if (d > 24 && d > med * 2.6 && (!cortes.length || (i + 1) * passo - cortes[cortes.length - 1] > .25))
            cortes.push(+((i + 1) * passo).toFixed(2)); });
        const bordas = [0, ...cortes, dur], planos = bordas.slice(1).map((b, i) => b - bordas[i]).filter(x => x > .1).sort((a, b) => a - b);
        const semCorte = difs.filter((d, i) => !cortes.includes(+((i + 1) * passo).toFixed(2))), mov = semCorte.reduce((a, b) => a + b, 0) / Math.max(1, semCorte.length);
        const mL = sL / cnt;
        return { duracao: +dur.toFixed(1), cortes: cortes.length, planoMedio: +(planos.reduce((a, b) => a + b, 0) / Math.max(1, planos.length)).toFixed(2), planoMediana: +(planos[Math.floor(planos.length / 2)] || dur).toFixed(2),
            movimento: +mov.toFixed(1), brilho: Math.round(mL), contraste: Math.round(Math.sqrt(Math.max(0, sL2 / cnt - mL * mL))), saturacao: +(sS / cnt).toFixed(2),
            faixasPretas: topo / Math.max(1, nt) < 14, paleta: paleta(px), proporcao: +ret.toFixed(3), quadros };
    }
    // ---------- áudio: volume (LUFS) e ritmo (BPM pela autocorrelação da energia) ----------
    async function estudaAudio(arq) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), buf = await ac.decodeAudioData(await arq.arrayBuffer());
            ac.close();
            const sr = buf.sampleRate, n = Math.min(buf.length, sr * 60), x = new Float32Array(n);
            for (let c = 0; c < buf.numberOfChannels; c++) {
                const d = buf.getChannelData(c);
                for (let i = 0; i < n; i++)
                    x[i] += d[i] / buf.numberOfChannels;
            }
            const hop = 512, E = [];
            for (let i = 0; i + 1024 < n; i += hop) {
                let s = 0;
                for (let k = 0; k < 1024; k++)
                    s += x[i + k] * x[i + k];
                E.push(Math.sqrt(s / 1024));
            }
            const on = E.map((e, i) => Math.max(0, e - (E[i - 1] || 0))), fps = sr / hop;
            let best = 0, bpm = 0;
            for (let b = 60; b <= 180; b++) {
                const lag = Math.round(fps * 60 / b);
                let s = 0;
                for (let i = lag; i < on.length; i++)
                    s += on[i] * on[i - lag];
                if (s > best) {
                    best = s;
                    bpm = b;
                }
            }
            const lu = typeof window.lufs === 'function' ? window.lufs(x, sr) : null, pico = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
            return { temSom: pico > .01, bpm: pico > .01 ? bpm : null, lufs: lu != null && isFinite(lu) ? +lu.toFixed(1) : null };
        }
        catch (e) {
            return { temSom: false, bpm: null, lufs: null };
        }
    }
    // ---------- imagem parada ----------
    async function estudaImagem(arq) {
        const img = await createImageBitmap(arq), c = mk(135, Math.round(135 * img.height / img.width)), x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, c.width, c.height);
        const d = x.getImageData(0, 0, c.width, c.height).data, px = [];
        for (let p = 0; p < d.length; p += 4 * 11)
            px.push([d[p], d[p + 1], d[p + 2]]);
        return { quadros: [c.toDataURL('image/jpeg', .8)], paleta: paleta(px) };
    }
    // folha de contato para a IA: até 24 quadros, 6 por linha
    async function folha(quadros) {
        const sel = quadros.length > 24 ? Array.from({ length: 24 }, (_, i) => quadros[Math.floor(i * quadros.length / 24)]) : quadros, cols = 6, w = 135, h = 240, rows = Math.ceil(sel.length / cols), c = mk(cols * w, rows * h), x = c.getContext('2d');
        x.fillStyle = '#000';
        x.fillRect(0, 0, c.width, c.height);
        for (let i = 0; i < sel.length; i++) {
            const im = new Image();
            im.src = sel[i];
            await im.decode().catch(() => null);
            const s = Math.min(w / im.width, h / im.height);
            x.drawImage(im, (i % cols) * w + (w - im.width * s) / 2, Math.floor(i / cols) * h + (h - im.height * s) / 2, im.width * s, im.height * s);
        }
        return await new Promise(ok => c.toBlob(b => ok(b), 'image/jpeg', .82));
    }
    const ESQUEMA = `{"nome":"nome curto","desc":"uma frase dizendo como o vídeo fica","base":"palito|cinema|blocos|pixel|doc3d|realista|mapa","corpo":"palito|cinema|bloco|manequim|render|ps2",
 "cor":{"contraste":0.7-1.5,"saturacao":0-1.8,"brilho":0.5-1.4,"tinta":"#rrggbb ou null (tom puxado na imagem toda)","tintaForca":0-0.4,"grao":0-0.15,"vinheta":0-0.8,"faixas":0-0.12 (faixas pretas de cinema)},
 "camera":{"empurra":0-0.4 (aproxima durante a cena),"giro":0-0.3 (gira em volta),"tremor":0-0.05 (câmera na mão),"baixa":true/false},
 "efeitos":{"tinta":0-1.2 (contorno preto no cenário),"dof":0-1.5 (fundo desfocado),"bloom":0-1 (brilho das luzes)},
 "transicoes":["corte"|"dissolve"|"chicote"|"zoomseco"|"fusao"|"clarao"|"zoom"|"varre"] (1 a 4, na ordem em que se alternam),"ritmo":{"cena":0.6-3 (segundos por plano)},
 "legenda":{"mostrar":true/false,"y":0.55-0.88 (altura do centro da legenda),"cor":"#rrggbb","contorno":"#rrggbb ou null","caixa":"nenhuma|pilula|faixa","corCaixa":"#rrggbb","destaque":"#rrggbb ou null (cor da palavra-chave)","maiusculas":true/false,"peso":500-900,"tamanho":44-90,"palavras":1-6 (palavras por vez)},
 "musica":"leve|mis|ten|null","roteiro":"regras para escrever a história nesse estilo (gancho, tamanho das frases, ordem, tom), em português, até 1200 caracteres",
 "coord":"o que é NORMAL neste estilo e não deve ser marcado como erro pelo revisor","guia":"guia em markdown com os números medidos e uma lista de conferência no fim"}`;
    function pedido(med, aud, o) {
        const partes = [o.visual && 'VISUAL (traço, cores, luz, personagens, cenário)', o.animacao && 'ANIMAÇÃO (câmera, cortes, transições, ritmo)', o.roteiro && 'ROTEIRO (gancho, tamanho das frases, ordem da história, tom)'].filter(Boolean).join(', ');
        return `Você vai estudar vídeos de referência de um estilo de vídeo vertical e devolver UMA ficha de estilo para o motor do Estúdio Short Cartoon.
As imagens são folhas de contato com quadros dos vídeos, em ordem, da esquerda para a direita e de cima para baixo (um quadro a cada 0,5 s).
O QUE APRENDER: ${partes || 'tudo'}. O que não foi pedido, deixe no padrão da base.
MEDIDAS FEITAS NOS VÍDEOS (use estes números, não invente): ${JSON.stringify(med.map(m => ({ ...m, quadros: undefined })))}
ÁUDIO: ${JSON.stringify(aud)}${o.texto ? `\nFALA/ROTEIRO DO VÍDEO (colado pela pessoa): """${String(o.texto).slice(0, 2500)}"""` : ''}
COMO O MOTOR FUNCIONA: cenário e objetos em 3D desenhado (three.js); TODO ser vivo (pessoa, bicho) é desenho 2D, nunca 3D. Você NÃO escreve código: escolhe o estilo BASE mais parecido e ajusta valores dentro dos limites.
BASES: palito (boneco de cabeça branca grande, cenário 3D de desenho), cinema (ilustração 2D caricata, traço de nanquim, luz quente de cinema), blocos (bonecos de bloco), pixel (objeto 3D pixelado, sem personagem e sem narração), doc3d (documentário escuro com manequins cinza), realista (render 3D com brilho; pessoas continuam 2D), mapa (mapa de papel antigo, sem personagem).
Regras: copie o JEITO de fazer, nunca personagens, nomes, marcas ou falas de quem fez o vídeo. Se o vídeo tiver pessoas realistas ou 3D, o estilo continua com pessoas 2D. Para "ritmo.cena", use a duração média dos planos medida. Se houver legenda nos quadros, copie posição, cor, caixa e quantas palavras aparecem por vez.
Responda SOMENTE com o JSON, sem comentários, neste formato (os números são faixas permitidas):
${ESQUEMA}`;
    }
    // fluxo completo: arquivos -> medidas -> IA -> ficha -> (exemplos + comparação) -> ficha corrigida
    // ---- FERRAMENTAS DO COMPUTADOR (ferramentas-locais/servidor_midia.py: librosa, whisperx, ffmpeg, yt-dlp em http://127.0.0.1:8790) ----
    const LOCAL = 'http://127.0.0.1:8790';
    let localOk = null;
    const ferramentas = () => localOk ?? (localOk = fetch(LOCAL + '/saude', { signal: AbortSignal.timeout(1500) }).then(r => r.ok ? r.json() : null).catch(() => null));
    async function baixaLink(url, prog) {
        prog('Baixando ' + url.replace(/^https?:\/\//, '').slice(0, 40) + '…');
        const r = await fetch(LOCAL + '/baixa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) }), j = await r.json();
        if (j.erro)
            throw new Error('Não consegui baixar ' + url + ': ' + j.erro);
        const v = await (await fetch(LOCAL + j.arquivo)).blob();
        return new File([v], (j.titulo || 'video').slice(0, 60) + '.mp4', { type: 'video/mp4' });
    }
    async function transcreveLocal(arq) { const r = await fetch(LOCAL + '/transcreve?ext=.mp4', { method: 'POST', body: arq }), j = await r.json(); if (j.erro)
        throw new Error(j.erro); return String(j.texto || ''); }
    async function aprende(o, prog) {
        const falhas = []; // com as ferramentas do computador abertas, os links viram arquivos (link que falha é pulado)
        if (o.links.length && await ferramentas()) {
            o = { ...o, arquivos: [...o.arquivos] };
            for (const u of o.links.slice(0, 5)) {
                try {
                    o.arquivos.push(await baixaLink(u, prog));
                }
                catch (e) {
                    falhas.push(String(e?.message || e));
                }
            }
        }
        if (!o.arquivos.length)
            throw new Error(o.links.length ? (falhas.length ? falhas[0] + ' Anexe o arquivo do vídeo.' : 'O app não consegue baixar vídeo do YouTube, TikTok ou Instagram (os sites bloqueiam). Abra as ferramentas do computador (INICIAR-FERRAMENTAS.bat) ou baixe o vídeo e anexe o arquivo.') : 'Anexe pelo menos um vídeo ou imagem de referência.');
        if (o.roteiro && !o.texto && await ferramentas()) {
            const v = o.arquivos.find(f => /^video/.test(f.type));
            if (v) {
                try {
                    prog('Escrevendo a fala do vídeo (whisperx)…');
                    o = { ...o, texto: await transcreveLocal(v) };
                }
                catch (e) { /* sem a fala, segue com o resto */ }
            }
        }
        if (!o.sample)
            throw new Error('Aprender estilo precisa de uma IA que veja imagens (Claude dentro do app, ou Gemini/ChatGPT com chave no pacote local).');
        const med = [], aud = [], folhas = [], quadrosRef = [];
        for (let i = 0; i < o.arquivos.length && i < 5; i++) {
            const a = o.arquivos[i];
            prog(`Estudando a referência ${i + 1} de ${Math.min(5, o.arquivos.length)}`, i / o.arquivos.length);
            if (/^image\//.test(a.type)) {
                const m = await estudaImagem(a);
                med.push({ arquivo: i + 1, tipo: 'imagem', paleta: m.paleta });
                quadrosRef.push(...m.quadros);
                continue;
            }
            const m = await estudaVideo(a, (t, k) => prog(`${t} (referência ${i + 1})`, (i + (k || 0)) / o.arquivos.length));
            med.push({ arquivo: i + 1, tipo: 'video', ...m });
            quadrosRef.push(...m.quadros);
            folhas.push(await folha(m.quadros));
            prog('Ouvindo o som', (i + .9) / o.arquivos.length);
            aud.push({ arquivo: i + 1, ...(await estudaAudio(a)) });
        }
        if (!folhas.length)
            folhas.push(await folha(quadrosRef));
        prog('Escrevendo o guia do estilo', .6);
        const r = await o.sample(pedido(med, aud, o), { images: folhas.slice(0, 5), modelTier: 'default', nivel: 'forte', etapa: 'aprender', cache: false });
        let j = o.lerJSON(r && r.text);
        if (!j)
            throw new Error('A IA não devolveu a ficha do estilo. Tente de novo.');
        j.nome = o.nome || j.nome;
        j.referencias = [...o.arquivos.map(f => f.name), ...o.links].slice(0, 8);
        let reg = window.ESTILOS.registraAprendido(j);
        if (!reg.id)
            throw new Error(reg.problemas.join('; '));
        // comparação: 4 quadros do estilo novo ao lado dos quadros da referência; a IA corrige a ficha uma vez
        if (o.capas) {
            prog('Criando o estilo e 4 exemplos', .78);
            let capas = await o.capas(reg.id);
            prog('Comparando com as referências', .88);
            try {
                const nossa = await folha(capas), r2 = await o.sample(`Compare. A primeira imagem são quadros dos vídeos de REFERÊNCIA; a segunda são 4 quadros feitos pelo estúdio com a ficha abaixo. Ajuste a ficha para o resultado ficar mais parecido com a referência (cores, contraste, legenda, câmera, transições). Mude só o que aproxima; mantenha pessoas em 2D. Responda SOMENTE com a ficha completa corrigida, no mesmo formato JSON.\nFICHA ATUAL: ${JSON.stringify({ ...window.ESTILOS.ficha(reg.id), capas: undefined, quando: undefined })}`, { images: [folhas[0], nossa], modelTier: 'default', nivel: 'forte', etapa: 'aprender', cache: false });
                const j2 = o.lerJSON(r2 && r2.text);
                if (j2) {
                    j2.id = reg.id;
                    j2.nome = j.nome;
                    j2.referencias = j.referencias;
                    const r3 = window.ESTILOS.registraAprendido(j2);
                    if (r3.id) {
                        reg = r3;
                        capas = await o.capas(reg.id);
                    }
                }
            }
            catch (e) { /* sem a 2ª rodada a ficha da 1ª fica valendo */ }
            const f = window.ESTILOS.ficha(reg.id);
            window.ESTILOS.registraAprendido({ ...f, capas });
        }
        prog('Pronto', 1);
        return { id: reg.id, ficha: window.ESTILOS.ficha(reg.id), medidas: med, audio: aud, problemas: reg.problemas };
    }
    window.APRENDER = { aprende, ferramentas, estudaVideo, estudaAudio, estudaImagem, folha, paleta, pedido };
})();
