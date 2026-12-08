"use strict";
// conformidade.ts — o "fiscal" do roteiro técnico. Roda SEM IA, depois que a direção de arte (e o coordenador) decidiram o que aparece em cada cena,
// e só deixa passar o que tem apoio no que a FALA diz: um item sem apoio, um cenário dramático sem motivo, um efeito de clima que ninguém citou
// ou uma "sombra" que não é a silhueta do personagem (a poça escura) são retirados. Cada retirada vira uma linha de relatório.
// Regra de ouro: na dúvida, o estúdio mostra MENOS, nunca algo que a história não pediu.
(() => {
    const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const SEM_PESO = new Set(['de', 'da', 'do', 'das', 'dos', 'com', 'sem', 'para', 'por', 'uma', 'uns', 'umas', 'que', 'seu', 'sua', 'ele', 'ela',
        'gigante', 'gigantes', 'enorme', 'enormes', 'grande', 'grandes', 'pequeno', 'pequena', 'pequenos', 'pequenas', 'minusculo', 'minuscula', 'alto', 'alta', 'velho', 'velha', 'novo', 'nova']);
    // "cadernos" e "caderno" têm a mesma raiz; "passarinho" e "passaro" também
    const raiz = (w) => w.replace(/(es|s)$/, '').slice(0, 5);
    const palavras = (s) => norm(s).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !SEM_PESO.has(w));
    const raizes = (textos) => { const r = new Set(); for (const t of textos)
        for (const w of palavras(t))
            r.add(raiz(w)); return r; };
    // pistas que a fala dá para itens cujo NOME não aparece nela (a história "implica" o objeto)
    const PISTAS = [
        [/\b(espelho|reflexo)\b/, /espelh|reflex|se olh|se vi|se enxerg/],
        [/\bsombra d[oae]\b/, /sombr/],
        [/\b(clone|gemeo|gemea)\b/, /clon|gemeo|gemea|dobro|copia|igual a/],
        [/\bestatua\b/, /estatu|pedra|congel|imovel|paralis/],
        [/\bfantasma\b/, /fantasm|assombr|espirit|alma penada/],
        [/\b(caderno|livro|lapis|mochila|prova|lousa|quadro negro)\b/, /escola|estud|aula|prova|licao|dever|professor|ler\b|leu\b|livro|nota\b|nota /],
        [/\b(carro|onibus|moto|bicicleta|bike|caminhao|taxi)\b/, /dirig|transit|rua\b|estrada|viaj|buzin|motorista|ponto de onibus|carona|atropel|trafego/],
        [/\b(mesa|cadeira|sofa|cama|banco|travesseiro)\b/, /sent|deit|dorm|descans|cochil|acord/],
        [/\b(computador|notebook|teclado|mouse|tela)\b/, /computador|internet|digit|tela|trabalh|jogo|online|e-mail|email|site/],
        [/\b(panela|fogao|prato|talher|geladeira)\b/, /cozinh|comida|fome|jantar|almoc|cafe|receita|janta/],
    ];
    // nomes que viram "mancha" ou "poça" escura em vez da silhueta do personagem
    const MANCHA = /\b(poca|mancha|borrao|nodoa)\b/;
    const SOMBRA_SOLTA = /\bsombra\b(?!\s+d[oae]\b)/;
    // cenários dramáticos: só entram se a fala (ou a cena anterior) deu o motivo
    const MUNDO_PISTA = {
        lua: /lua\b|lunar|astronaut/, marte: /marte|marcian|planeta vermelho/, espaco: /espaco|astronaut|foguete|nave\b|orbita|galaxia|estrela|planeta|gravidade|ovni|disco voador/,
        sistema_solar: /sistema solar|planeta|jupiter|saturno|netuno|urano|venus|mercurio|orbita/, neve: /nev[eao]|gelo|gelad|inverno|esqui|frio\b|congel/,
        deserto: /desert|areia|duna|camelo|oasis|sede\b|calor/, tempestade: /tempest|temporal|trovao|raio\b|furacao|naufrag|onda gigante|naufrag/,
        chuva: /chuv|chov|temporal|guarda-chuva|garoa|molh|poca\b|goteira/, ventania: /vento|ventan|furacao|tornado|rajada|ventou/,
    };
    // efeitos de clima/atmosfera: idem
    const EFEITO_PISTA = {
        chuva: /chuv|chov|temporal|garoa|molh|tempest|goteira/, gotas_gigantes: /gota|chuv|chov|encolh|formig|miniatur|minusc/, neve: /nev[eao]|gelo|gelad|inverno|frio\b/,
        vento: /vento|ventan|sopr|rajada|tempest|furacao|voando|voou/, folhas: /folha|outono|vento|ventan|arvore|parque|floresta/,
        brasas: /fogo|brasa|fogueira|churrasc|lareira|queim|incend|chama|vulcao|lava/, estrelas: /estrel|noite|ceu\b|espaco|galaxia|universo|madrugada|lua\b/,
        vagalumes: /vagalume|noite|escur|lanterna|madrugada|floresta/, poeira: /poeir|deserto|terra\b|estrada|correu|corrida|cheg|arrast|demol|desab|caiu/,
    };
    const falasAte = (L, i, antes, depois = 0) => { const o = []; for (let k = Math.max(0, i - antes); k <= Math.min(L.length - 1, i + depois); k++)
        o.push(norm(L[k].fala)); return o; };
    // o item tem apoio no que a fala diz? (nome na fala, trecho citado que existe de verdade, ou pista conhecida) — considera esta cena e as 3 anteriores (a história continua)
    function temApoio(it, falas) {
        const todo = falas.join(' | '), nome = norm(it.nome), trecho = norm(it.trecho || '').trim();
        if (trecho.length >= 4 && todo.includes(trecho))
            return true;
        const r = raizes(falas), mine = palavras(nome);
        if (mine.length && mine.some(w => r.has(raiz(w))))
            return true;
        for (const [nomeRe, falaRe] of PISTAS)
            if (nomeRe.test(nome) && falaRe.test(todo))
                return true;
        return false;
    }
    // confere a cena i: tira itens sem apoio e o efeito sem motivo; devolve o que tirou
    function cena(L, i) {
        const c = L[i], out = { removidos: [], problemas: [] };
        if (!c || !c.vis)
            return out;
        const v = c.vis, n = i + 1, falas = falasAte(L, i, 3);
        if (v.itens && v.itens.length) {
            const fica = [];
            for (const it of v.itens) {
                const nm = norm(it.nome);
                if (MANCHA.test(nm) && !/poca|lama|agua|chuv|molh/.test(falas.join(' '))) {
                    out.removidos.push(it.nome);
                    out.problemas.push(`conformidade, cena ${n}: tirei "${it.nome}" (uma mancha ou poça que a fala não cita)`);
                    continue;
                }
                if (SOMBRA_SOLTA.test(nm)) {
                    // "sombra" solta viraria uma poça escura: se a fala fala de sombra, vira a silhueta do personagem; senão sai
                    if (/sombr/.test(falas.join(' '))) {
                        if (!fica.some(x => norm(x.nome).startsWith('sombra do')))
                            fica.push({ ...it, nome: 'sombra do personagem' });
                        out.problemas.push(`conformidade, cena ${n}: "${it.nome}" virou "sombra do personagem" (a sombra tem de ser a silhueta dele)`);
                    }
                    else {
                        out.removidos.push(it.nome);
                        out.problemas.push(`conformidade, cena ${n}: tirei "${it.nome}" (a fala não fala de sombra; a sombra do personagem já vem do sol)`);
                    }
                    continue;
                }
                if (!temApoio(it, falas)) {
                    out.removidos.push(it.nome);
                    out.problemas.push(`conformidade, cena ${n}: tirei "${it.nome}" (nada na fala pede isso)`);
                    continue;
                }
                fica.push(it);
            }
            v.itens = fica;
        }
        if (v.efeito && !efeitoOk(v.efeito, c.mundo, falas)) {
            out.problemas.push(`conformidade, cena ${n}: tirei o efeito "${v.efeito}" (a fala não fala disso)`);
            v.efeito = '';
        }
        return out;
    }
    function efeitoOk(efeito, mundo, falas) {
        const re = EFEITO_PISTA[efeito];
        if (!re)
            return false; // efeito desconhecido nunca passa
        return re.test(falas.join(' ')) || mundoCombina(efeito, mundo);
    }
    // o cenário já carrega o clima (chuva em "chuva", neve em "neve"...)
    function mundoCombina(efeito, mundo) {
        const par = { chuva: ['chuva', 'tempestade'], neve: ['neve'], vento: ['ventania', 'tempestade'], estrelas: ['noite', 'espaco', 'sistema_solar', 'lua', 'marte', 'mar_noite'], vagalumes: ['noite', 'floresta'], poeira: ['deserto', 'terra', 'estrada'], folhas: ['parque', 'floresta'] };
        return (par[efeito] || []).includes(mundo);
    }
    // o cenário novo (decidido pela IA) tem motivo? Cenário comum sempre passa; dramático (lua, neve, tempestade...) só com pista na fala ou se a cena anterior já era assim
    function mundoOk(novo, atual, L, i) {
        const re = MUNDO_PISTA[novo];
        if (!re || novo === atual)
            return true;
        if (i > 0 && L[i - 1].mundo === novo)
            return true;
        return re.test(falasAte(L, i, 2, 1).join(' '));
    }
    function todas(L) {
        const out = { removidos: [], problemas: [] };
        for (let i = 0; i < L.length; i++) {
            const r = cena(L, i);
            out.removidos.push(...r.removidos);
            out.problemas.push(...r.problemas);
        }
        return out;
    }
    window.CONFORME = { cena, todas, mundoOk, temApoio, efeitoOk };
})();
