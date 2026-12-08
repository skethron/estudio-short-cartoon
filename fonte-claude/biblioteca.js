"use strict";
// ===== Biblioteca visual + Obras salvas + Cérebro coordenador + Temas em alta do dia =====
(() => {
    const N = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const LS = (k, v) => { try {
        if (v === undefined)
            return JSON.parse(localStorage.getItem(k) || 'null');
        localStorage.setItem(k, JSON.stringify(v));
    }
    catch (e) {
        return null;
    } };
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const CAMPOS = ['dur', 'fala', 'mundo', 'p1', 'p2', 'rosto', 'pose', 'camera', 'placa', 'parado', 'mov', 'obj'];
    const limpa = (l) => l.map((c) => Object.fromEntries(CAMPOS.map(k => [k, c[k] === undefined ? (k === 'parado' ? false : '') : c[k]])));
    const ANIMAIS = new Set(['pombo', 'cachorro', 'gato', 'vaca', 'boi', 'cavalo', 'porco']);
    const tipoChar = (k, ch) => ANIMAIS.has(k) || ch.vivo || ch.bicho2d ? 'Animais' : ch.navega ? 'Barcos e navios' : (ch.move || ch.voa) ? 'Veículos' : 'Personagens';
    let MANIFEST = { pecas: [] };
    // ---------- estilo ----------
    const st = document.createElement('style');
    st.textContent = `.bib-abas,.cer-bt{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.bib-abas button.on{outline:2px solid #d27c44}
.bib-vrow{margin:12px 0 4px;color:#2a2430}.bib-vlinha{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}.bib-vlinha figure{margin:0;background:#1d1a24;border-radius:8px;padding:3px;text-align:center}.bib-vlinha canvas{width:100%;height:auto;border-radius:6px;display:block}.bib-vlinha figcaption{font-size:11px;color:#cfc8bc;padding:2px 0}.bib-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.bib-card{color:#f3eee6;background:#1d1a24;border:1px solid #3a3446;border-radius:8px;padding:4px;text-align:center;cursor:default;font-size:12px;position:relative}
.bib-card.sel{outline:2px solid #d27c44}.bib-card img{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:6px;background:#2a2633;display:block}.bib-card span{display:block;margin-top:3px;line-height:1.15}
.bib-card .fav{position:absolute;top:6px;right:8px;font-size:18px;color:#ffd23b;text-shadow:0 0 3px #000}
.bib-acao{background:#26222f;border:1px solid #3a3446;border-radius:8px;padding:8px;margin-top:8px}.bib-acao .linha{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.cer-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.cer-chip{color:#f3eee6;padding:4px 9px;border-radius:99px;font-size:12px;background:#2a2633;border:1px solid #3a3446}.cer-chip.ok{background:#1f4a2c;border-color:#3f9a5a}.cer-chip.fazendo{background:#5a4a1a;border-color:#d2a84a}.cer-chip.erro{background:#5a1f1f;border-color:#d25a5a}.cer-lista button{font-size:12px;padding:2px 8px;margin-left:4px}.cer-chip.aviso{background:#4a3a1a;border-color:#c98a3a}
.cer-lista{margin:6px 0;padding:6px 10px;list-style:none;font-size:13px;background:#1d1a24;color:#f3eee6;border-radius:8px}.cer-lista:empty{display:none}.cer-lista li{padding:3px 0}.cer-lista .erro{color:#ff8a7a}.cer-lista .aviso{color:#ffd28a}.cer-lista .ok{color:#8fe0a0}
.bib-obra{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #3a3446;font-size:13px}`;
    document.head.appendChild(st);
    // ============================================================
    // CÉREBRO: lê o roteiro, aponta problemas, corrige o que dá para corrigir sozinho
    // e pede ao Claude o que depende de texto. Tudo com desfazer.
    // ============================================================
    const MUNDO_KW = [
        [/\b(tempestade|furacao|tormenta)/, 'tempestade'], [/\b(navio|barco|marinheir|naufrag|oceano|ondas?|veleiro|galeao|\bmar\b)/, 'mar'], [/\b(praia|areia|guarda-sol|biquini|surf)/, 'praia'], [/\b(porto|cais|farol|docas?)/, 'porto'],
        [/\b(transito|semaforo|engarrafamento|faixa de pedestre)/, 'transito'], [/\b(cidade|predio|arranha|avenida|metropole)/, 'cidade'], [/\b(bairro|vizinh)/, 'bairro'], [/\b(estrada|rodovia|pista)/, 'estrada'],
        [/\b(floresta|mata|selva|bosque)/, 'floresta'], [/\b(neve|gelo|nevando|inverno)/, 'neve'], [/\b(chuva|chovendo|temporal)/, 'chuva'], [/\b(ventania|vendaval)/, 'ventania'], [/\b(deserto|cacto|duna)/, 'deserto'],
        [/\b(parque|praca)/, 'parque'], [/\b(banco|cofre|cedulas?|dinheiro)/, 'banco'], [/\b(tesouro|bau)/, 'tesouro'], [/\b(fazenda|celeiro|trator|galinheiro)/, 'fazenda'], [/\b(mercado|supermercado|prateleira)/, 'mercado'],
        [/\b(madrugada|meia-noite|a noite|a lua)/, 'noite'], [/\b(por do sol|entardecer)/, 'tarde'], [/\b(cozinha|sala de estar|quarto|sofa|dentro de casa)/, 'casa']
    ];
    const CHAR_KW = [
        [/\b(pirata)/, 'pirata'], [/\b(xerife)/, 'xerife'], [/\b(pistoleiro)/, 'pistoleiro'], [/\b(detetive)/, 'detetive'], [/\b(policial|policia)/, 'policial'], [/\b(soldado)/, 'soldado'], [/\b(cavaleiro)/, 'cavaleiro'], [/\b(banqueiro)/, 'banqueiro'],
        [/\b(motoqueiro|motoboy)/, 'motoqueiro'], [/\b(moto|motocicleta)\b/, 'moto_esportiva'], [/\b(carro)\b/, 'carro_sedan'], [/\b(ambulancia)/, 'ambulancia'], [/\b(taxi)/, 'taxi'], [/\b(aviao)/, 'aviao_comercial'], [/\b(helicoptero)/, 'helicoptero_resgate'],
        [/\b(navio de cruzeiro)/, 'navio_cruzeiro'], [/\b(navio|cargueiro)/, 'navio_carga'], [/\b(veleiro)/, 'veleiro'], [/\b(lancha)/, 'lancha'], [/\b(galeao)/, 'galeao_pirata'], [/\b(barco)/, 'barco_pesca'],
        [/\b(marinheiro)/, 'marinheiro'], [/\b(capitao)/, 'capitao'], [/\b(pescador)/, 'pescador'], [/\b(salva-vidas)/, 'salva_vidas'], [/\b(ciclista|bicicleta)/, 'bicicleta'],
        [/\b(cachorro)/, 'cachorro'], [/\b(gato)\b/, 'gato'], [/\b(vaca)/, 'vaca'], [/\b(boi)\b/, 'boi'], [/\b(cavalo)/, 'cavalo'], [/\b(porco)/, 'porco'], [/\b(pombo)/, 'pombo'], [/\b(bebe)\b/, 'bebe'],
        [/\b(medico)/, 'medico'], [/\b(enfermeira)/, 'enfermeira'], [/\b(professor)/, 'professor'], [/\b(padeiro)/, 'padeiro'], [/\b(bombeiro)/, 'bombeiro'], [/\b(carteiro)/, 'carteiro'], [/\b(garcom)/, 'garcom'], [/\b(mecanico)/, 'mecanico'], [/\b(rei)\b/, 'rei']
    ];
    const ROSTO_KW = [[/\b(medo|susto|assustad|fantasma|socorro)/, 'assustado'], [/\b(raiva|furios|bravo)/, 'bravo'], [/\b(apaixon|amor)\b/, 'apaixonado'], [/\b(triste|chorou|saudade)/, 'triste'], [/\b(sono|dormir|cansad)/, 'sonolento'], [/\b(engracad|gargalh|piada|rir)/, 'rindo'],
        [/\b(de repente|do nada|inacreditavel|explod)/, 'chocado'], [/\?\s*$/, 'curioso'], [/!\s*$/, 'chocado']];
    const MOV_KW = [[/\b(corre|correu|correndo|fugiu|fugir)/, 'correr'], [/\b(chega|chegou|aproxim)/, 'chega'], [/\b(sumiu|vai embora|partiu|foge)/, 'foge'], [/\b(anda|andou|caminha|caminhou)/, 'andar']];
    const CAM_ROT = ['perto', 'longe', 'lado', 'baixa', 'panorama', 'zoom_rapido', 'tras', 'alta'];
    const CAM_IMPACTO = /\b(bateu|explod|caiu|trombada|estourou|tremeu|de repente|do nada)/;
    const primeiro = (lst, txt) => { for (const [re, k] of lst)
        if (re.test(txt))
            return k; return null; };
    const existe = (obj, k) => k && Object.prototype.hasOwnProperty.call(obj, k);
    const palavras = (s) => (String(s || '').trim().match(/\S+/g) || []).length;
    const soma = (L) => L.reduce((s, c) => s + (+c.dur || 0), 0);
    const clone = (o) => JSON.parse(JSON.stringify(o));
    // Cada correção devolve a lista de mudanças feitas, em texto.
    const CORRECOES = {
        duracao(L) {
            const ch = [];
            L.forEach((c, i) => { const d = +c.dur; const n = isFinite(d) ? Math.min(1.5, Math.max(1, d)) : 1.2; if (n !== d) {
                c.dur = +n.toFixed(1);
                ch.push(`Cena ${i + 1}: duração ${String(d).replace('.', ',')} → ${c.dur} s`);
            } });
            let t = soma(L), g = 0;
            while (t < 58.2 && g++ < 600) {
                const c = L[g % L.length];
                if (c.dur < 1.5) {
                    c.dur = +(c.dur + .1).toFixed(1);
                    t += .1;
                }
                else if (L.every((x) => x.dur >= 1.5))
                    break;
            }
            g = 0;
            while (t > 61.8 && g++ < 600) {
                const c = L[g % L.length];
                if (c.dur > 1) {
                    c.dur = +(c.dur - .1).toFixed(1);
                    t -= .1;
                }
                else if (L.every((x) => x.dur <= 1))
                    break;
            }
            if (g > 0 || ch.length)
                ch.push(`Soma ajustada para ${soma(L).toFixed(1).replace('.', ',')} s`);
            return ch;
        },
        itens(L) {
            const ch = [];
            L.forEach((c, i) => {
                if (!existe(MUNDOS, c.mundo)) {
                    ch.push(`Cena ${i + 1}: cenário "${c.mundo}" → dia`);
                    c.mundo = 'dia';
                }
                if (!existe(CHARS, c.p1)) {
                    ch.push(`Cena ${i + 1}: personagem "${c.p1}" → cidadao`);
                    c.p1 = 'cidadao';
                }
                if (c.p2 && !existe(CHARS, c.p2)) {
                    ch.push(`Cena ${i + 1}: 2º personagem removido`);
                    c.p2 = '';
                }
                if (!existe(CAMS, c.camera)) {
                    ch.push(`Cena ${i + 1}: câmera "${c.camera}" → perto`);
                    c.camera = 'perto';
                }
                if (!existe(ROSTOS, c.rosto)) {
                    c.rosto = 'neutro';
                    ch.push(`Cena ${i + 1}: expressão → neutro`);
                }
                if (!existe(POSES, c.pose)) {
                    c.pose = 'repouso';
                    ch.push(`Cena ${i + 1}: gesto → repouso`);
                }
            });
            return ch;
        },
        camera(L) {
            const ch = [];
            let r = 0;
            L.forEach((c, i) => {
                const f = N(c.fala);
                if (CAM_IMPACTO.test(f) && ['perto', 'longe', 'lado'].includes(c.camera) && existe(CAMS, 'tremor')) {
                    c.camera = 'tremor';
                    ch.push(`Cena ${i + 1}: câmera → tremor (impacto)`);
                    return;
                }
                if (i >= 2 && c.camera === L[i - 1].camera && c.camera === L[i - 2].camera) {
                    let n, g = 0;
                    do {
                        n = CAM_ROT[(r++) % CAM_ROT.length];
                    } while ((n === c.camera || !existe(CAMS, n)) && g++ < 12);
                    if (n !== c.camera) {
                        ch.push(`Cena ${i + 1}: câmera ${c.camera} → ${n}`);
                        c.camera = n;
                    }
                }
            });
            return ch;
        },
        mundo(L) {
            const ch = [];
            let atual = null;
            L.forEach((c, i) => {
                const f = N((L[i - 1] ? L[i - 1].fala + ' ' : '') + c.fala);
                const k = primeiro(MUNDO_KW, N(c.fala)) || (primeiro(MUNDO_KW, f) && null);
                if (c.mundo !== 'dia') {
                    atual = c.mundo;
                    return;
                }
                if (k && existe(MUNDOS, k))
                    atual = k;
                if (atual && existe(MUNDOS, atual) && atual !== 'dia') {
                    c.mundo = atual;
                    ch.push(`Cena ${i + 1}: cenário → ${atual}`);
                }
            });
            return ch;
        },
        expressao(L) { const ch = []; L.forEach((c, i) => { if ((c.rosto === 'neutro' || !c.rosto) && c.fala) {
            const k = primeiro(ROSTO_KW, c.fala + ' ' + N(c.fala));
            if (k && existe(ROSTOS, k)) {
                c.rosto = k;
                ch.push(`Cena ${i + 1}: expressão → ${k}`);
            }
        } }); return ch; },
        movimento(L) { const ch = []; L.forEach((c, i) => { const chr = CHARS[c.p1] || {}; if (!c.mov && c.p1 === 'pombo' && /\b(voa|voou|voando|voar|decolou|levantou voo)/.test(N(c.fala)) && existe(MOVS, 'voa')) {
            c.mov = 'voa';
            ch.push(`Cena ${i + 1}: pombo voando`);
            return;
        } if (!c.mov && !chr.move && !chr.voa && !chr.navega && !c.parado && c.fala) {
            const k = primeiro(MOV_KW, N(c.fala));
            if (k && existe(MOVS, k)) {
                c.mov = k;
                ch.push(`Cena ${i + 1}: movimento → ${k}`);
            }
        } }); return ch; },
        elenco(L) {
            const ch = [];
            if (!L.every((c) => c.p1 === 'cidadao'))
                return ch;
            const cont = {};
            L.forEach((c) => { const k = primeiro(CHAR_KW, N(c.fala)); if (k && existe(CHARS, k))
                cont[k] = (cont[k] || 0) + 1; });
            const top = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
            if (top && top[1] >= 3) {
                L.forEach((c) => c.p1 = top[0]);
                ch.push(`Personagem principal em todas as cenas → ${top[0]} (citado ${top[1]} vezes)`);
            }
            return ch;
        }
    };
    const ROTULOS = { itens: 'Itens inexistentes', duracao: 'Tempos', camera: 'Variar câmeras', mundo: 'Cenários pelo texto', expressao: 'Expressões pelo texto', movimento: 'Movimentos pelo texto', elenco: 'Personagem principal' };
    const ORDEM = ['itens', 'duracao', 'elenco', 'mundo', 'expressao', 'movimento', 'camera'];
    function simula(nome) { const c = clone(lista); return CORRECOES[nome](c).length; }
    function diagnostico() {
        const o = [], add = (n, t, fix, claude) => o.push({ n, t, fix, claude }), L = lista || [];
        if (!L.length || !L.some(c => c.fala)) {
            add('erro', 'Não há roteiro. Crie as cenas com IA ou cole um roteiro.');
            return o;
        }
        const tot = soma(L), pal = L.reduce((s, c) => s + palavras(c.fala), 0);
        add(L.length >= 42 && L.length <= 48 ? 'ok' : 'aviso', `${L.length} cenas (meta: 42 a 48)`, null, L.length < 42 || L.length > 48 ? `Reescreva o roteiro com 42 a 48 cenas (hoje tem ${L.length}), sem mudar a história.` : null);
        add(tot >= 58 && tot <= 62 ? 'ok' : 'aviso', `Duração ${tot.toFixed(1).replace('.', ',')} s (meta: 58 a 62 s)`, tot < 58 || tot > 62 ? 'duracao' : null);
        add(pal >= 170 && pal <= 185 ? 'ok' : 'aviso', `${pal} palavras (meta: 170 a 185)`, null, pal < 170 || pal > 185 ? `Ajuste as falas para ${pal < 170 ? 'chegar perto de 178' : 'caber em 178'} palavras no total (hoje tem ${pal}), mantendo a história e frases completas.` : null);
        const longas = L.map((c, i) => [i + 1, palavras(c.fala)]).filter(x => x[1] > 5);
        if (longas.length)
            add('aviso', `Fala com mais de 5 palavras nas cenas ${longas.slice(0, 6).map(x => x[0]).join(', ')}`, null, `Divida as falas com mais de 5 palavras (cenas ${longas.map(x => x[0]).join(', ')}) em cenas seguidas, mantendo o total de 170 a 185 palavras.`);
        const des = [];
        L.forEach((c, i) => { if (!existe(MUNDOS, c.mundo))
            des.push(`${i + 1}:${c.mundo}`); if (!existe(CHARS, c.p1))
            des.push(`${i + 1}:${c.p1}`); if (c.p2 && !existe(CHARS, c.p2))
            des.push(`${i + 1}:${c.p2}`); if (!existe(CAMS, c.camera))
            des.push(`${i + 1}:${c.camera}`); });
        if (des.length)
            add('erro', `Itens que não existem: ${des.slice(0, 4).join(', ')}`, 'itens');
        let rep = 0;
        for (let i = 2; i < L.length; i++)
            if (L[i].camera === L[i - 1].camera && L[i].camera === L[i - 2].camera)
                rep++;
        if (rep)
            add('aviso', `Mesma câmera 3 vezes seguidas em ${rep} trecho${rep > 1 ? 's' : ''}`, 'camera');
        const g = N(L[0].fala);
        if (/neste video|nesse video|oi gente|ola pessoal/.test(g))
            add('aviso', 'O gancho começa com "neste vídeo"', null, 'Reescreva a primeira cena como um gancho forte: afirmação absurda ou fala em segunda pessoa, sem "neste vídeo".');
        const fimQ = L.slice(-5).filter(c => /\?/.test(c.fala || '')).length;
        if (fimQ > 1)
            add('aviso', `Há ${fimQ} perguntas no fecho: deve haver uma só, na última cena`, null, 'Reescreva as últimas 4 cenas para fechar a história retomando o gancho e terminar com UMA única pergunta na última cena, ligada ao dilema central da história e fácil de responder (por exemplo, escolher entre duas opções ou o que a pessoa faria no lugar do personagem). Nas outras cenas finais, nenhuma interrogação.');
        const fim = String(L[L.length - 1].fala || '');
        if (!/\?\s*$/.test(fim))
            add('aviso', 'O fecho não termina em pergunta', null, 'Reescreva as últimas cenas para fechar a história e terminar com UMA única pergunta, ligada ao dilema central da história e fácil de responder, para os comentários.');
        const mudaM = L.filter(c => c.mundo === 'dia').length, tem = ORDEM.filter(k => ['mundo', 'expressao', 'movimento', 'elenco'].includes(k) && simula(k) > 0);
        tem.forEach(k => add('aviso', `${ROTULOS[k]}: o cérebro vê ${simula(k)} ponto${simula(k) > 1 ? 's' : ''} a melhorar`, k));
        const nar = typeof audBuf !== 'undefined' && audBuf && typeof piperSig !== 'undefined' && piperSig === sigFalas();
        add(nar ? 'ok' : 'aviso', nar ? 'Narração pronta e atualizada' : 'Narração ainda não gerada para este texto (ela vem antes do vídeo)');
        return o;
    }
    // ---------- painel ----------
    const cer = document.createElement('section');
    cer.className = 'painel';
    cer.id = 'cerebro';
    cer.innerHTML = `<label>Cérebro do estúdio</label><p class="peq">Revisa o roteiro e corrige o que dá para corrigir. O que depende de texto, ele pede ao Claude. Tudo pode ser desfeito.</p>
  <div class="cer-chips" id="cerChips"></div><p id="cerDia" class="peq"></p>
  <div class="cer-bt"><button id="cerRevisa" class="prim">Revisar e corrigir</button><button id="cerClaude">Corrigir tudo com o Claude</button><button id="cerDesfaz" hidden>Desfazer</button><button id="cerVisual">Revisar as imagens</button></div>
  <p class="peq">O coordenador olha um quadro de cada cena (como no storyboard), confere se a imagem tem nexo com a fala e corrige o que estiver sem sentido, sobrando, deformado ou faltando.</p>
  <ul class="cer-lista" id="cerCoord" hidden></ul>
  <ul class="cer-lista" id="cerLista"></ul><p id="cerMsg" class="peq" role="status"></p>
  <div class="bib-acao"><b>Rodar tudo</b><p class="peq">Corrige, gera a narração antes do vídeo e monta a prévia. O MP4 só sai se você marcar abaixo.</p><label class="peq" style="display:block"><input type="checkbox" id="cerExp"> Baixar o MP4 ao final</label><div class="cer-bt"><button id="cerTudo" class="prim">Rodar tudo</button></div></div>`;
    const alvo = $('#tema').closest('section');
    alvo.after(cer);
    const msg = (t, c = 'peq') => { $('#cerMsg').textContent = t; $('#cerMsg').className = c; };
    let fase = '', backup = null;
    const CHIPS = ['Roteiro', 'Revisão', 'Imagens', 'Narração', 'Prévia', 'Vídeo'];
    function chips() {
        try {
            const L = lista || [], roteiro = L.some(c => c.fala), d = roteiro ? diagnostico() : [], erros = d.filter(x => x.n === 'erro').length, avisos = d.filter(x => x.n === 'aviso').length;
            const nar = typeof audBuf !== 'undefined' && audBuf && piperSig === sigFalas(), prev = !$('#previa').hidden;
            const est = { Roteiro: roteiro ? 'ok' : '', Revisão: !roteiro ? '' : erros ? 'erro' : avisos ? 'aviso' : 'ok', Imagens: fase === 'Imagens' ? 'fazendo' : window.COORDENADOR ? 'ok' : '', Narração: fase === 'Narração' ? 'fazendo' : nar ? 'ok' : '', Prévia: fase === 'Prévia' ? 'fazendo' : prev ? 'ok' : '', Vídeo: fase === 'Vídeo' ? 'fazendo' : '' };
            $('#cerChips').innerHTML = CHIPS.map(k => `<span class="cer-chip ${est[k]}">${est[k] === 'ok' ? '✓ ' : est[k] === 'fazendo' ? '… ' : est[k] === 'aviso' || est[k] === 'erro' ? '! ' : ''}${k}</span>`).join('');
        }
        catch (e) { }
    }
    function mostraDiag() {
        const d = diagnostico();
        const U = $('#cerLista');
        U.innerHTML = d.map((x, i) => `<li class="${x.n}">${x.n === 'ok' ? '✓' : x.n === 'erro' ? '✕' : '!'} ${esc(x.t)}${x.fix ? ` <button data-fix="${x.fix}">Corrigir</button>` : ''}${x.claude ? ` <button data-cl="${i}">Pedir ao Claude</button>` : ''}</li>`).join('');
        U.onclick = (e) => { const b = e.target.closest('button'); if (!b)
            return; if (b.dataset.fix)
            aplica([b.dataset.fix]); if (b.dataset.cl)
            pedeClaude(d[+b.dataset.cl].claude); };
        chips();
        return d;
    }
    function aplica(nomes) {
        if (!lista || !lista.length) {
            msg('Crie ou cole um roteiro primeiro.', 'peq erro');
            return [];
        }
        const antes = clone(lista), ch = [];
        nomes.forEach((n) => ch.push(...CORRECOES[n](lista)));
        if (!ch.length) {
            msg('Nada a corrigir nesse item.', 'peq');
            mostraDiag();
            return ch;
        }
        backup = antes;
        $('#cerDesfaz').hidden = false;
        anterior = antes;
        $('#desfaz').hidden = false;
        if ($('#narrAuto') && $('#narrAuto').checked && ch.some(x => /expressão/.test(x) || /duração/.test(x))) {
            piperAtivo = true;
            piperSig = '';
        }
        lista_html();
        atualiza();
        if (typeof agendaPiperAuto === 'function')
            agendaPiperAuto();
        mostraDiag();
        msg(`Cérebro mudou ${ch.length} ponto${ch.length > 1 ? 's' : ''}: ${ch.slice(0, 5).join('; ')}${ch.length > 5 ? '...' : ''}`, 'peq ok');
        return ch;
    }
    $('#cerRevisa').onclick = () => {
        if (!lista || !lista.some(c => c.fala)) {
            mostraDiag();
            msg('Crie ou cole um roteiro primeiro.', 'peq erro');
            return;
        }
        const ch = aplica(ORDEM), d = mostraDiag(), resto = d.filter(x => x.claude);
        msg((ch.length ? `Corrigi ${ch.length} ponto${ch.length > 1 ? 's' : ''} sozinho. ` : 'Nada a corrigir sozinho. ') + (resto.length ? `Faltam ${resto.length} item${resto.length > 1 ? 's' : ''} que dependem de texto: toque em Corrigir tudo com o Claude.` : 'O roteiro está dentro das metas.'), resto.length ? 'peq' : 'peq ok');
    };
    $('#cerClaude').onclick = () => { const d = diagnostico().filter(x => x.claude); if (!d.length) {
        msg('Não há nada que dependa de texto. O roteiro está nas metas.', 'peq ok');
        return;
    } pedeClaude(d.map((x, i) => `${i + 1}) ${x.claude}`).join(' ')); };
    $('#cerDesfaz').onclick = () => { if (!backup)
        return; novaLista(backup); backup = null; $('#cerDesfaz').hidden = true; mostraDiag(); msg('Mudanças do cérebro desfeitas.', 'peq ok'); };
    let claudeOcupado = false;
    async function pedeClaude(txt) {
        if (claudeOcupado) {
            msg('O Claude ainda está trabalhando no pedido anterior.', 'peq');
            return false;
        }
        if (typeof gerando !== 'undefined' && gerando) {
            msg('O Claude está escrevendo as cenas em outra seção. Espere terminar.', 'peq erro');
            return;
        }
        if (!lista || !lista.length) {
            msg('Crie ou cole um roteiro primeiro.', 'peq erro');
            return;
        }
        let sample = window.usaSample ? await window.usaSample() : null;
        if (!sample) {
            msg('Pedir ao Claude só funciona dentro do Claude. Neste navegador use o botão Corrigir ou a seção Usar o ChatGPT.', 'peq erro');
            return;
        }
        claudeOcupado = true;
        gerando = true;
        document.querySelectorAll('#cerebro button').forEach(x => x.disabled = true);
        msg('Claude está lendo o roteiro e aplicando a correção. Pode levar até 1 minuto...', 'peq');
        const P = `Você edita o roteiro de um Short em desenho animado vertical de 60 segundos, em português do Brasil. Abaixo está o roteiro atual, uma cena por linha, no formato:
duração | fala | cenário | personagem | segundo personagem | expressão | gesto | câmera | placa | tempo parado (sim ou vazio) | movimento | objeto

Valores permitidos:
cenário: ${Object.keys(MUNDOS).join(', ')}
personagem e segundo personagem (use a chave, que vem antes do parêntese): ${lstChars()}
expressão: ${Object.keys(ROSTOS).join(', ')}
gesto: ${Object.keys(POSES).join(', ')}
câmera: ${typeof window.camCtx === 'function' ? window.camCtx() : Object.keys(CAMS).join(', ')}
movimento (opcional): ${Object.keys(MOVS).filter(Boolean).join(', ')}
objeto (opcional, último campo): uma palavra com o objeto da cena (bola, bolo, mochila...)

ROTEIRO ATUAL:
${linhasAtuais()}

CORREÇÕES PEDIDAS: ${txt}

Aplique as correções e mantenha todo o resto como está. Continue sendo uma história contínua e coerente. Cada cena dura de 1,0 a 1,5 s e a soma deve ficar entre 58 e 62 s. Fala com no máximo 5 palavras por cena e narração total de 170 a 185 palavras, com pontuação onde a voz deve pausar. O fecho tem UMA única pergunta, na última cena. Responda SOMENTE com as linhas de TODAS as cenas no mesmo formato, sem comentários e sem texto antes ou depois.`;
        try {
            const r = await sample(P, { modelTier: 'default', cache: false, nivel: 'forte', dificil: true, etapa: 'cerebro' });
            const { novas } = parseLinhas(r.text || '', true);
            if (novas.length < 20) {
                msg(`O Claude respondeu com só ${novas.length} cenas, então não mudei nada. Toque em Pedir ao Claude de novo.`, 'peq erro');
                return;
            }
            const antes = clone(lista), iguais = JSON.stringify(limpa(antes)) === JSON.stringify(limpa(novas));
            if (iguais) {
                msg('O Claude devolveu o mesmo roteiro, sem mudanças. Tente de novo.', 'peq erro');
                return;
            }
            backup = antes;
            anterior = antes;
            $('#desfaz').hidden = false;
            $('#cerDesfaz').hidden = false;
            ajustaTempo(novas);
            if ($('#narrAuto') && $('#narrAuto').checked) {
                piperAtivo = true;
                piperSig = '';
            }
            novaLista(novas);
            if (typeof agendaPiperAuto === 'function')
                agendaPiperAuto();
            const q = novas.filter((c, i) => i >= novas.length - 5 && /\?/.test(c.fala || '')).length;
            mostraDiag();
            msg(`Correção aplicada: ${novas.length} cenas (antes ${antes.length}).${q === 1 ? ' Fecho com uma pergunta só.' : ''} Veja a prévia. Se não gostou, toque em Desfazer.`, 'peq ok');
            return true;
        }
        catch (e) {
            const c = e && e.code;
            msg(c === 'not_granted' ? 'Você não permitiu que a página use o Claude.' : c === 'rate_limited' ? 'Muitos pedidos seguidos. Espere um pouco e tente de novo.' : 'Não foi possível agora (' + (c || (e && e.message) || 'erro') + ').', 'peq erro');
        }
        finally {
            claudeOcupado = false;
            gerando = false;
            document.querySelectorAll('#cerebro button').forEach(x => x.disabled = false);
        }
    }
    const sleep2 = (f, ms, lim) => new Promise(res => { const t0 = Date.now(); const iv = setInterval(() => { let ok = false; try {
        ok = f();
    }
    catch (e) { } if (ok || Date.now() - t0 > lim) {
        clearInterval(iv);
        res(ok);
    } }, ms); });
    let rodando = false;
    $('#cerTudo').onclick = async () => {
        if (rodando)
            return;
        rodando = true;
        const b = $('#cerTudo');
        b.disabled = true;
        try {
            if (!lista.some(c => c.fala)) {
                msg('Crie ou cole um roteiro primeiro.', 'peq erro');
                return;
            }
            fase = 'Revisão';
            chips();
            const ch = aplica(ORDEM);
            const erro = diagnostico().find(x => x.n === 'erro' && x.fix);
            if (erro) {
                msg('Ainda há erro: ' + erro.t, 'peq erro');
                return;
            }
            if (typeof gerando !== 'undefined' && gerando) {
                msg('O Claude ainda está escrevendo. Espere terminar e toque de novo.', 'peq erro');
                return;
            }
            fase = 'Narração';
            chips();
            msg(`${ch.length} ajuste${ch.length === 1 ? '' : 's'}. Gerando a narração antes do vídeo...`);
            piperSig = '';
            piperAtivo = true;
            await geraPiper(false);
            await sleep2(() => !piperOcupado, 800, 12 * 60000);
            if (!(audBuf && piperSig === sigFalas())) {
                msg('A narração não ficou pronta. Veja a mensagem em "Áudio do vídeo" e toque em Rodar tudo de novo.', 'peq erro');
                return;
            }
            fase = 'Prévia';
            chips();
            msg('Narração pronta. Montando a prévia em cima dela...');
            await sleep2(() => !$('#previa').hidden || (typeof exportando !== 'undefined' && !exportando && !tocando && !narrPend()), 1000, 90000);
            if ($('#cerExp').checked) {
                fase = 'Vídeo';
                chips();
                msg('Exportando o MP4. Pode levar vários minutos; mantenha esta tela aberta.');
                $('#exp').click();
                await sleep2(() => typeof exportando !== 'undefined' && !exportando, 2000, 15 * 60000);
                msg('Vídeo exportado. Veja em Baixar MP4.', 'peq ok');
            }
            else
                msg('Pronto: narração e prévia feitas. Toque em Baixar MP4 quando quiser.', 'peq ok');
        }
        catch (e) {
            console.error(e);
            msg('O cérebro parou: ' + (e && e.message || e), 'peq erro');
        }
        finally {
            fase = '';
            rodando = false;
            b.disabled = false;
            chips();
        }
    };
    // ---------- ligação com o coordenador (revisão das imagens) ----------
    function relatorio(rel) {
        const U = $('#cerCoord');
        if (!rel) {
            U.hidden = true;
            U.innerHTML = '';
            chips();
            return;
        }
        if (rel.pulado) {
            U.innerHTML = `<li class="erro">⚠ O coordenador NÃO rodou: ${esc(rel.pulado)}. Conecte uma IA que veja imagens (Gemini, por exemplo).</li>`;
            U.hidden = false;
            chips();
            return;
        }
        const L = [`<li class="${rel.fiel === false ? 'aviso' : 'ok'}">${rel.fiel === false ? '!' : '✓'} ${rel.fiel === false ? 'História refeita: ' + esc(rel.motivo || 'não atendia ao pedido') : 'A história atende ao pedido'}</li>`,
            `<li class="ok">✓ Imagens revisadas: ${rel.corrigidas ? rel.corrigidas + ' cena' + (rel.corrigidas > 1 ? 's corrigidas' : ' corrigida') : 'nada fora do lugar'}</li>`,
            ...(rel.sem || []).slice(0, 12).map((t) => `<li class="erro">⚠ Sem solução no estúdio — ${esc(t)}</li>`),
            ...(rel.notas || []).slice(0, 12).map((t) => `<li class="aviso">! ${esc(t)}</li>`)];
        U.innerHTML = L.join('');
        U.hidden = false;
        chips();
    }
    $('#cerVisual').onclick = async () => {
        if (!lista || !lista.some(c => c.fala)) {
            msg('Crie ou cole um roteiro primeiro.', 'peq erro');
            return;
        }
        if (typeof window.coordenar !== 'function') {
            msg('O coordenador ainda não carregou.', 'peq erro');
            return;
        }
        let sample = window.usaSample ? await window.usaSample() : null;
        if (!sample) {
            msg('A revisão das imagens usa o Claude e só funciona dentro do Claude.', 'peq erro');
            return;
        }
        const b = $('#cerVisual');
        b.disabled = true;
        fase = 'Imagens';
        chips();
        backup = clone(lista);
        $('#cerDesfaz').hidden = false;
        try {
            const rel = await window.coordenar(sample, $('#tema').value.trim(), (t) => msg(t, 'peq'));
            relatorio(rel);
            mostraDiag();
            if (rel)
                msg(rel.corrigidas ? `Coordenador corrigiu ${rel.corrigidas} cena${rel.corrigidas > 1 ? 's' : ''}. Se não gostou, toque em Desfazer.` : 'Coordenador: as imagens estão de acordo com as falas.', 'peq ok');
        }
        catch (e) {
            console.error(e);
            msg('O coordenador parou: ' + (e && e.message || e), 'peq erro');
        }
        finally {
            fase = '';
            b.disabled = false;
            chips();
        }
    };
    // revisão do roteiro pelo cérebro, usada no fluxo "Criar vídeo": regras primeiro, depois o que depende de texto (pelo Claude)
    async function revisaRoteiro(comClaude, aviso = () => { }) {
        if (!lista || !lista.some(c => c.fala))
            return { regras: 0, texto: false };
        aviso('Cérebro: revisando o roteiro...');
        const ch = aplica(ORDEM);
        const tx = diagnostico().filter(x => x.claude);
        let texto = false;
        if (tx.length && comClaude) {
            aviso(`Cérebro: pedindo ao Claude ${tx.length} ajuste${tx.length > 1 ? 's' : ''} no texto...`);
            texto = !!(await pedeClaude(tx.map((x, i) => `${i + 1}) ${x.claude}`).join(' ')));
            if (texto)
                aplica(ORDEM);
        }
        mostraDiag();
        return { regras: ch.length, texto, pendentes: diagnostico().filter(x => x.n !== 'ok').map(x => x.t) };
    }
    setInterval(chips, 3000);
    chips();
    $('#gera').addEventListener('click', () => { const m = LS('ssc_mem') || { temas: [] }; const t = $('#tema').value.trim(); if (t) {
        m.temas = [t, ...m.temas.filter((x) => x !== t)].slice(0, 30);
        LS('ssc_mem', m);
    } });
    window.CEREBRO = { diagnostico, aplica, CORRECOES, N, ORDEM, revisaRoteiro, relatorio, pedeClaude };
    // ============================================================
    // TEMAS EM ALTA DO DIA (temas.json, atualizado todo dia por uma tarefa agendada)
    // ============================================================
    fetch('temas.json?v=' + Date.now()).then(r => r.ok ? r.json() : null).then(j => {
        if (!j || !j.temas || !j.temas.length)
            return;
        const br = j.temas.filter((t) => t.r === 'BR').map((t) => t.t), mu = j.temas.filter((t) => t.r !== 'BR').map((t) => t.t);
        const dados = {};
        const data = (j.atualizado || '').split('-').reverse().join('/');
        if (br.length)
            dados['Em alta no Brasil'] = br;
        if (mu.length)
            dados['Em alta no mundo'] = mu;
        const resto = Object.fromEntries(Object.entries(TEMAS).filter(([k]) => !/^Em alta|^🔥|^🌎/.test(k)));
        for (const k of Object.keys(TEMAS))
            delete TEMAS[k];
        Object.assign(TEMAS, dados, resto);
        $('#catTemas').innerHTML = '';
        Object.keys(TEMAS).forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.dataset.c = c; b.onclick = () => mostraTemas(c); $('#catTemas').appendChild(b); });
        const porTema = Object.fromEntries(j.temas.map((t) => [limpaTema(t.t), t]));
        const orig = mostraTemas;
        mostraTemas = function (c) { orig(c); [...$('#listaTemas').children].forEach(b => { const t = porTema[b.textContent]; if (t) {
            b.title = t.m;
            const ob = b.onclick;
            b.onclick = (e) => { ob(e); $('#msgia').textContent = `Tema em alta (${(t.p || []).join(', ')}): ${t.m}`; };
        } }); };
        mostraTemas(Object.keys(TEMAS)[0]);
        $('#sorteiaTema').onclick = () => { const todos = Object.values(TEMAS).flat(); $('#tema').value = limpaTema(todos[Math.floor(Math.random() * todos.length)]); $('#msgia').textContent = 'Tema sorteado. Toque em Criar vídeo.'; $('#msgia').className = 'peq ok'; window.scrollTo({ top: 0, behavior: 'smooth' }); };
        // sugestão do dia no cérebro: o primeiro tema ainda não usado
        const usados = new Set(((LS('ssc_mem') || {}).temas) || []);
        const cand = j.temas.map((t) => limpaTema(t.t)).filter((t) => !usados.has(t));
        const hoje = cand[(new Date().getDate()) % Math.max(1, cand.length)] || limpaTema(j.temas[0].t);
        $('#cerDia').innerHTML = `Tema do dia sugerido (${esc(data)}): <b>${esc(hoje)}</b> <button id="cerUsaDia" class="peq">Usar</button>`;
        $('#cerUsaDia').onclick = () => { $('#tema').value = hoje; msg('Tema do dia colocado no campo. Toque em Criar cenas com IA.'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    }).catch(() => { });
    // ============================================================
    // BIBLIOTECA VISUAL
    // ============================================================
    const bib = document.createElement('section');
    bib.className = 'painel';
    bib.id = 'biblioteca';
    bib.innerHTML = `<label>Biblioteca visual</label><p class="peq">Tudo o que o estúdio já sabe desenhar: personagens, veículos, cenários e peças. É só para consulta; o gerador de vídeo escolhe e usa tudo isso sozinho.</p>
  <input id="bibBusca" placeholder="Buscar: pirata, moto, praia, prédio..." style="width:100%"><div class="bib-abas" id="bibAbas"></div><div id="bibCorpo"></div>`;
    $('#catTemas').closest('section').after(bib);
    const ABAS = ['Personagens', 'Animais', 'Veículos', 'Barcos e navios', 'Vistas dos veículos', 'Cenários', 'Peças do cenário', 'Criados pela IA', 'Câmeras e gestos'];
    let aba = 'Personagens', sel = null;
    const fav = () => LS('ssc_fav') || [];
    const toggleFav = (id) => { const f = fav(); const i = f.indexOf(id); i >= 0 ? f.splice(i, 1) : f.push(id); LS('ssc_fav', f); };
    const nomeMundo = (k) => MUNDOS[k];
    const thumb = (id) => `lib/${id}.jpg`;
    function itens() {
        const q = N($('#bibBusca').value), f = new Set(fav()), out = [];
        const ok = (nome, extra) => !q || N(nome + ' ' + (extra || '')).includes(q);
        for (const [k, ch] of Object.entries(CHARS)) {
            const t = tipoChar(k, ch);
            out.push({ id: 'c-' + k, tipo: t, kind: 'char', key: k, nome: ch.nome, ok: ok(ch.nome, k) });
        }
        for (const k of Object.keys(MUNDOS))
            out.push({ id: 'm-' + k, tipo: 'Cenários', kind: 'mundo', key: k, nome: MUNDOS[k], ok: ok(MUNDOS[k], k) });
        for (const p of (MANIFEST.pecas || []))
            out.push({ id: 'p-' + p.id, tipo: 'Peças do cenário', kind: 'peca', key: p.id, nome: p.nome, ok: ok(p.nome, p.grupo), grupo: p.grupo });
        return out.filter(x => x.ok).map(x => ({ ...x, fav: f.has(x.id) }));
    }
    function desenhaBib() {
        document.querySelectorAll('#bibAbas button').forEach(b => b.classList.toggle('on', b.dataset.a === aba));
        const C = $('#bibCorpo');
        C.innerHTML = '';
        if (aba === 'Criados pela IA')
            return criados(C);
        if (aba === 'Obras salvas')
            return obras(C);
        if (aba === 'Cenas salvas')
            return cenas(C);
        if (aba === 'Câmeras e gestos')
            return camGestos(C);
        if (aba === 'Vistas dos veículos')
            return vistasVeic(C);
        let its = itens();
        its = aba === '★ Favoritos' ? its.filter(x => x.fav) : its.filter(x => x.tipo === aba);
        if (!its.length) {
            C.innerHTML = '<p class="peq">Nada por aqui ainda.</p>';
            return;
        }
        const g = document.createElement('div');
        g.className = 'bib-grade';
        its.forEach(x => { const d = document.createElement('div'); d.className = 'bib-card' + (sel && sel.id === x.id ? ' sel' : ''); d.innerHTML = `<img loading="lazy" src="${thumb(x.id)}" alt="" onerror="this.style.opacity=.25"><span>${esc(x.nome)}</span>`; g.appendChild(d); });
        C.appendChild(g);
    }
    function mostraAcao(x, semRolar) {
        let a = $('#bibAcao');
        if (a)
            a.remove();
        a = document.createElement('div');
        a.className = 'bib-acao';
        a.id = 'bibAcao';
        const c = lista[atual] || {};
        let h = `<b>${esc(x.nome)}</b> <span class="peq">(cena ${atual + 1} selecionada)</span><div class="linha">`;
        if (x.kind === 'char')
            h += `<button data-a="p1">Usar como personagem 1</button><button data-a="p2">Usar como personagem 2</button>`;
        else if (x.kind === 'mundo')
            h += `<button data-a="mundo">Usar como cenário desta cena</button><button data-a="mundoTodas">Usar em todas as cenas</button>`;
        else
            h += `<span class="peq">${esc(x.grupo || '')}: peça de referência do cenário (aparece nos cenários prontos). Para pedir uma peça específica, cite o nome dela em uma conversa comigo.</span>`;
        h += `<button data-a="fav">${x.fav ? '★ Tirar dos favoritos' : '☆ Favoritar'}</button></div>`;
        a.innerHTML = h;
        $('#bibCorpo').appendChild(a);
        a.onclick = (e) => {
            const b = e.target.closest('button');
            if (!b)
                return;
            const k = b.dataset.a, cc = lista[atual];
            if (k === 'fav') {
                toggleFav(x.id);
                sel = { ...x, fav: !x.fav };
                desenhaBib();
                return;
            }
            if (!cc)
                return;
            if (k === 'p1')
                cc.p1 = x.key;
            if (k === 'p2')
                cc.p2 = x.key;
            if (k === 'mundo')
                cc.mundo = x.key;
            if (k === 'mundoTodas')
                lista.forEach(s => s.mundo = x.key);
            lista_html();
            atualiza();
            const r = LS('ssc_rec') || [];
            LS('ssc_rec', [x.id, ...r.filter((i) => i !== x.id)].slice(0, 20));
            a.querySelector('b').insertAdjacentHTML('afterend', ' <span class="peq ok">✓ aplicado</span>');
        };
        if (!semRolar)
            a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    // objetos que o Claude criou para os vídeos (guardados neste aparelho): desenhados na hora, só para ver
    async function criados(C) {
        if (!window.DIRECAO) {
            C.innerHTML = '<p class="peq">Ainda carregando.</p>';
            return;
        }
        await DIRECAO.carregou;
        const L = Object.values(DIRECAO.RECEITAS).sort((a, b) => b.quando - a.quando);
        C.innerHTML = L.length ? '<p class="peq">Objetos (3D) e seres vivos (2D) que o estúdio criou sozinho quando um roteiro pediu algo que ainda não existia. Eles ficam guardados neste aparelho e são reaproveitados nos próximos vídeos.</p>' : '<p class="peq">Nenhum ainda. Quando um roteiro citar algo que o estúdio não tem, ele cria e guarda aqui.</p>';
        const g = document.createElement('div');
        g.className = 'bib-grade';
        C.appendChild(g);
        for (const r of L) {
            const d = document.createElement('div');
            d.className = 'bib-card';
            const cv = document.createElement('canvas');
            cv.width = 180;
            cv.height = 320;
            cv.style.cssText = 'width:100%;height:auto;border-radius:6px;display:block';
            const sp = document.createElement('span');
            sp.textContent = r.nome;
            d.append(cv, sp);
            g.appendChild(d);
            if (r.doisD) {
                const g2 = cv.getContext('2d');
                g2.fillStyle = '#e8f0e0';
                g2.fillRect(0, 0, 180, 320);
                g2.save();
                g2.translate(0, 40);
                g2.scale(.3, .3);
                DIRECAO.desenha2D(g2, r, { t: 7 });
                g2.restore();
                sp.textContent = r.nome + ' (2D)';
                await new Promise(ok => setTimeout(ok, 0));
                continue;
            }
            try {
                const b = DIRECAO.resolve(r.nome), pecas = r.pecas.map((o) => ({ ...o, p: [o.p[0] * 1.2, o.p[1] * 1.2, o.p[2] * 1.2], s: o.s.map((v) => v * 1.2), ink: .02 }));
                renderScene({ f: 30, hand: 0, sky: CEUS.dia, sun: '#b8a070', amb: '#9a94a0', fogDist: 80, back: [...hills('#7a9a58', -30)], near: [ground('#7aa04e', 'grass', 24), ...pecas], rim: { c: '#fff2c0', lado: 1 }, dof: 0, cam: { pos: [.5, 1.1, 2.6], at: [0, .55, 0], fov: 40 } });
                cv.getContext('2d').drawImage(out, 0, 0, 180, 320);
            }
            catch (e) { }
            await new Promise(ok => setTimeout(ok, 0));
        }
    }
    function vistasVeic(C) {
        const E = window.VISTAS_ESPEC || {}, NOMES = { dir: 'Direita', esq: 'Esquerda', frente: 'Frente', tras: 'Trás', cima: 'De cima', baixo: 'De baixo' };
        C.innerHTML = '<p class="peq">Todas as vistas de cada veículo. O estúdio escolhe sozinho: vindo ou indo pela rua usa frente ou trás; ao passar para a esquerda usa a vista esquerda; câmera alta usa a vista de cima; câmera baixa em voo usa a vista de baixo.</p>';
        Object.keys(E).forEach(k => {
            const ch = CHARS[k];
            if (!ch)
                return;
            const row = document.createElement('div');
            row.className = 'bib-vrow';
            row.innerHTML = `<b>${esc(ch.nome || k)}</b><div class="bib-vlinha"></div>`;
            const L = row.querySelector('.bib-vlinha');
            ['dir', 'esq', 'frente', 'tras', 'cima', 'baixo'].forEach(v => { const f = document.createElement('figure'); const cv = document.createElement('canvas'); cv.width = 180; cv.height = 150; const c = cv.getContext('2d'); c.fillStyle = '#cfe6f5'; c.fillRect(0, 0, 180, 150); c.save(); c.scale(.3, .3); c.translate(0, -500); try {
                ch.draw(c, { ...ch.o, t: 20, vista: v });
            }
            catch (e) { } c.restore(); f.appendChild(cv); const g = document.createElement('figcaption'); g.textContent = NOMES[v]; f.appendChild(g); L.appendChild(f); });
            C.appendChild(row);
        });
    }
    function camGestos(C) {
        const li = (t, o) => `<p class="peq"><b>${t}</b></p><div class="bib-abas">${Object.entries(o).map(([k, v]) => `<span class="cer-chip">${esc(v)}</span>`).join('')}</div>`;
        C.innerHTML = li('Câmeras', CAMS).replace('<div class="bib-abas">', '<div class="bib-abas" data-t="camera">') + li('Gestos', POSES).replace('<div class="bib-abas">', '<div class="bib-abas" data-t="pose">') + li('Movimentos', MOVS).replace('<div class="bib-abas">', '<div class="bib-abas" data-t="mov">') + li('Expressões', ROSTOS).replace('<div class="bib-abas">', '<div class="bib-abas" data-t="rosto">');
    }
    // ---- obras salvas ----
    const lerObras = () => LS('ssc_obras') || [];
    const gravaObras = (o) => LS('ssc_obras', o);
    function obras(C) {
        C.innerHTML = `<div class="linha" style="display:flex;gap:6px;flex-wrap:wrap"><input id="obraNome" placeholder="Nome da obra" style="flex:1;min-width:140px"><button id="obraSalva" class="prim">Salvar obra atual</button></div><div id="obraLista"></div>
    <div class="bib-abas"><button id="obraImp">Importar arquivo</button><input type="file" id="obraArq" accept=".json,application/json" hidden></div><p class="peq" id="obraMsg"></p>`;
        const L = $('#obraLista');
        const o = lerObras();
        L.innerHTML = o.length ? o.map((x) => `<div class="bib-obra" data-id="${x.id}"><span><b>${esc(x.nome)}</b><br><span class="peq">${x.lista.length} cenas · ${new Date(x.quando).toLocaleDateString('pt-BR')}${x.tema ? ' · ' + esc(x.tema.slice(0, 40)) : ''}</span></span><span><button data-a="abre">Abrir</button><button data-a="dup">Duplicar</button><button data-a="exp">Baixar</button><button data-a="del">Apagar</button></span></div>`).join('') : '<p class="peq">Nenhuma obra salva ainda.</p>';
        $('#obraNome').value = ($('#tema').value || '').slice(0, 40);
        $('#obraSalva').onclick = () => { const nome = $('#obraNome').value.trim() || 'Obra ' + (o.length + 1); const n = lerObras(); n.unshift({ id: 'o' + Date.now(), nome, quando: Date.now(), tema: $('#tema').value, lista: limpa(lista) }); gravaObras(n); obras(C); $('#obraMsg').textContent = 'Obra salva neste aparelho.'; };
        L.onclick = (e) => {
            const b = e.target.closest('button');
            if (!b)
                return;
            const id = b.closest('.bib-obra').dataset.id, n = lerObras(), x = n.find((i) => i.id === id);
            if (!x)
                return;
            if (b.dataset.a === 'abre') {
                $('#tema').value = x.tema || '';
                novaLista(JSON.parse(JSON.stringify(x.lista)));
                $('#obraMsg').textContent = 'Obra aberta. A narração será refeita.';
            }
            if (b.dataset.a === 'dup') {
                n.unshift({ ...x, id: 'o' + Date.now(), nome: x.nome + ' (cópia)', quando: Date.now() });
                gravaObras(n);
                obras(C);
            }
            if (b.dataset.a === 'del') {
                gravaObras(n.filter((i) => i.id !== id));
                obras(C);
            }
            if (b.dataset.a === 'exp') {
                const u = URL.createObjectURL(new Blob([JSON.stringify(x, null, 1)], { type: 'application/json' }));
                const a = document.createElement('a');
                a.href = u;
                a.download = (x.nome.replace(/[^\p{L}\p{N} ._-]/gu, '') || 'obra') + '.json';
                a.click();
                setTimeout(() => URL.revokeObjectURL(u), 3000);
            }
        };
        $('#obraImp').onclick = () => $('#obraArq').click();
        $('#obraArq').onchange = async (e) => { try {
            const x = JSON.parse(await e.target.files[0].text());
            if (!x.lista || !x.lista.length)
                throw 0;
            const n = lerObras();
            n.unshift({ ...x, id: 'o' + Date.now(), quando: Date.now() });
            gravaObras(n);
            obras(C);
        }
        catch (er) {
            $('#obraMsg').textContent = 'Arquivo inválido.';
        } };
    }
    function cenas(C) {
        const s = LS('ssc_cenas') || [];
        C.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap"><input id="cenaNome" placeholder="Nome da cena" style="flex:1;min-width:140px"><button id="cenaSalva" class="prim">Salvar a cena selecionada</button></div><div id="cenaLista">${s.length ? s.map((x) => `<div class="bib-obra" data-id="${x.id}"><span><b>${esc(x.nome)}</b><br><span class="peq">${esc(x.c.mundo)} · ${esc(x.c.p1)}${x.c.p2 ? ' + ' + esc(x.c.p2) : ''} · ${esc(x.c.camera)}</span></span><span><button data-a="ins">Inserir no fim</button><button data-a="del">Apagar</button></span></div>`).join('') : '<p class="peq">Nenhuma cena salva ainda. Salve cenas que ficaram boas para reaproveitar em outros vídeos.</p>'}</div>`;
        $('#cenaSalva').onclick = () => { const c = lista[atual]; if (!c)
            return; const n = LS('ssc_cenas') || []; n.unshift({ id: 'c' + Date.now(), nome: $('#cenaNome').value.trim() || `Cena ${atual + 1}: ${(c.fala || '').slice(0, 24)}`, c: limpa([c])[0] }); LS('ssc_cenas', n.slice(0, 80)); cenas(C); };
        $('#cenaLista').onclick = (e) => {
            const b = e.target.closest('button');
            if (!b)
                return;
            const id = b.closest('.bib-obra').dataset.id, n = LS('ssc_cenas') || [], x = n.find((i) => i.id === id);
            if (!x)
                return;
            if (b.dataset.a === 'ins') {
                lista.push({ ...x.c });
                atual = lista.length - 1;
                lista_html();
                atualiza();
            }
            if (b.dataset.a === 'del') {
                LS('ssc_cenas', n.filter((i) => i.id !== id));
                cenas(C);
            }
        };
    }
    $('#bibAbas').innerHTML = ABAS.map(a => `<button data-a="${a}">${a}</button>`).join('');
    $('#bibAbas').onclick = (e) => { const b = e.target.closest('button'); if (!b)
        return; aba = b.dataset.a; sel = null; desenhaBib(); };
    $('#bibBusca').oninput = () => { if (!['Obras salvas', 'Cenas salvas', 'Câmeras e gestos'].includes(aba))
        desenhaBib(); };
    fetch('lib/manifest.json').then(r => r.ok ? r.json() : null).then(j => { if (j)
        MANIFEST = j; desenhaBib(); }).catch(() => desenhaBib());
    desenhaBib();
    // Pergunta final automática em todo roteiro: exatamente uma, na última cena.
    (function () {
        const orig = window.novaLista, FALL = 'E você, o que faria?';
        window.novaLista = function (l) {
            try {
                if (Array.isArray(l) && l.length >= 20) {
                    const n = l.length, ult = l[n - 1];
                    for (let i = Math.max(0, n - 6); i < n - 1; i++)
                        if (/\?/.test(l[i].fala || ''))
                            l[i].fala = l[i].fala.replace(/\?/g, '.');
                    if (ult && !/\?/.test(ult.fala || '')) {
                        const tem = (ult.fala || '').trim();
                        ult.fala = tem && tem.split(/\s+/).length <= 3 ? tem.replace(/[.!…]+$/, '') + '. ' + FALL : FALL;
                        ult._auto = 1;
                        if (window.claude && window.claude.use) {
                            window.__pergPend = true;
                            setTimeout(() => { window.__pergPend = false; }, 25000);
                        }
                        setTimeout(() => melhora(l), 50);
                    }
                }
            }
            catch (e) { }
            return orig.apply(this, arguments);
        };
        async function melhora(l) {
            try {
                let sample = window.usaSample ? await window.usaSample() : null;
                if (!sample)
                    return;
                const hist = l.slice(0, -1).map((c) => c.fala).filter(Boolean).join(' ');
                const r = await sample(`Roteiro de um Short em desenho animado, em português do Brasil:\n${hist}\n\nEscreva UMA única pergunta final para os comentários, de no máximo 7 palavras, ligada ao tema e à história, que faça o público querer responder (por exemplo: "E aí, o que você faria?" ou "Você continuaria sendo um pombo?"). Responda só a pergunta, terminando em ?`, { modelTier: 'default', cache: false, nivel: 'leve', etapa: 'pergunta' });
                const q = String(r.text || '').trim().split('\n')[0].replace(/^["“]|["”]$/g, '');
                if (!/\?$/.test(q) || (q.match(/\?/g) || []).length !== 1 || q.split(/\s+/).length > 9)
                    return;
                const u = l[l.length - 1];
                if (lista === l && u._auto) {
                    u.fala = q;
                    delete u._auto;
                    lista_html();
                    atualiza();
                    if (typeof agendaPiperAuto === 'function')
                        agendaPiperAuto();
                }
            }
            catch (e) { }
            finally {
                window.__pergPend = false;
            }
        }
    })();
    // Narração nunca fica esperando à toa: se o texto mudou e nada está gerando, agenda a geração.
    (function () {
        const g0 = window.geraPiper;
        if (typeof g0 === 'function')
            window.geraPiper = function (auto) { if (window.__pergPend) {
                setTimeout(() => window.geraPiper(auto), 400);
                return;
            } return g0.apply(this, arguments); };
        setInterval(() => {
            try {
                if (window.__pergPend || typeof piperAtivo === 'undefined' || !piperAtivo || piperOcupado || gerando || exportando)
                    return;
                if (sigFalas() !== piperSig)
                    agendaPiperAuto();
            }
            catch (e) { }
        }, 1500);
    })();
    // Último vídeo exportado fica guardado no aparelho para baixar de novo
    (function () {
        const DB = 'ssc_video', ST = 'v';
        const abre = () => new Promise((ok, no) => { try {
            const r = indexedDB.open(DB, 1);
            r.onupgradeneeded = () => r.result.createObjectStore(ST);
            r.onsuccess = () => ok(r.result);
            r.onerror = () => no(r.error);
        }
        catch (e) {
            no(e);
        } });
        const grava = async (b) => { try {
            const d = await abre();
            d.transaction(ST, 'readwrite').objectStore(ST).put(b, 'ultimo');
        }
        catch (e) { } };
        const le = async () => { try {
            const d = await abre();
            return await new Promise(ok => { const q = d.transaction(ST).objectStore(ST).get('ultimo'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); });
        }
        catch (e) {
            return null;
        } };
        const btn = document.createElement('button');
        btn.id = 'baixaUltimo';
        btn.textContent = 'Baixar último vídeo';
        btn.hidden = true;
        btn.style.marginLeft = '8px';
        const ref = $('#exp');
        if (ref && ref.parentNode)
            ref.parentNode.insertBefore(btn, ref.nextSibling);
        const msgv = (t, c) => { const m = $('#msgprev') || $('#msgaud'); if (m) {
            m.textContent = t;
            m.className = c || 'peq';
        } };
        window.guardaUltimoMP4 = async (b) => { window.__ultimoMP4 = b; btn.hidden = false; await grava(b); };
        le().then(b => { if (b) {
            window.__ultimoMP4 = window.__ultimoMP4 || b;
            btn.hidden = false;
        } });
        const bt2 = document.createElement('button');
        bt2.id = 'compartilhaUltimo';
        bt2.textContent = 'Salvar pelo celular';
        bt2.hidden = true;
        bt2.style.marginLeft = '8px';
        btn.parentNode.insertBefore(bt2, btn.nextSibling);
        const mostra2 = () => { bt2.hidden = btn.hidden; };
        new MutationObserver(mostra2).observe(btn, { attributes: true, attributeFilter: ['hidden'] });
        mostra2();
        bt2.onclick = async () => {
            const b = window.__ultimoMP4 || await le();
            if (!b) {
                msgv('Ainda não há vídeo exportado neste aparelho.', 'peq erro');
                return;
            }
            const arq = new File([b], 'short-cartoon.mp4', { type: 'video/mp4' });
            try {
                if (navigator.canShare && navigator.canShare({ files: [arq] })) {
                    await navigator.share({ files: [arq], title: 'Short Cartoon' });
                    msgv('Escolha Salvar em Arquivos ou o app para onde quer enviar o vídeo.', 'peq ok');
                    return;
                }
                msgv('Este aparelho não permite compartilhar arquivo daqui. Use Baixar último vídeo ou segure o vídeo na prévia.', 'peq erro');
            }
            catch (e) {
                msgv(e && e.name === 'AbortError' ? 'Compartilhamento cancelado.' : 'O aparelho bloqueou o compartilhamento (' + (e && (e.name || e.message) || 'erro') + '). Use Baixar último vídeo ou segure o vídeo na prévia.', 'peq erro');
            }
            const v = $('#previa');
            if (v) {
                v.src = URL.createObjectURL(b);
                v.hidden = false;
                v.controls = true;
            }
        };
        btn.onclick = async () => {
            const b = window.__ultimoMP4 || await le();
            if (!b) {
                msgv('Ainda não há vídeo exportado neste aparelho.', 'peq erro');
                return;
            }
            let dl = null;
            try {
                dl = window.claude && window.claude.use ? await claude.use('downloads') : null;
            }
            catch (e) { }
            if (dl) {
                try {
                    await dl.save({ filename: 'short-cartoon.mp4', data: b });
                    msgv('Vídeo salvo: ' + (b.size / 1048576).toFixed(1).replace('.', ',') + ' MB. Confirme o salvamento.', 'peq ok');
                    return;
                }
                catch (e) {
                    if (e && e.code === 'declined') {
                        msgv('Você não confirmou o salvamento. Toque de novo para tentar.', 'peq erro');
                        return;
                    }
                }
            }
            const v = $('#previa');
            if (v) {
                if (v.src && v.src.startsWith('blob:'))
                    URL.revokeObjectURL(v.src);
                v.src = URL.createObjectURL(b);
                v.hidden = false;
            }
            const a = document.createElement('a');
            a.href = URL.createObjectURL(b);
            a.download = 'short-cartoon.mp4';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => a.remove(), 1000);
            msgv('Se o download não começou, segure o vídeo na prévia abaixo e escolha baixar, ou abra a página no navegador.', 'peq');
        };
    })();
})();
