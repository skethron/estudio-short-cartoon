// validacao.ts — tudo que uma IA devolve em JSON passa por aqui antes de tocar no estúdio. O que vier malformado (texto no lugar de número, item sem nome,
// cena que não existe, cenário desconhecido) é descartado ou corrigido, e cada descarte vira uma linha em `problemas` (aparece no relatório).
(() => {
  type Json = unknown;
  const obj = (v: Json): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null);
  const txt = (v: Json, max: number, vazio = ''): string => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, max) : vazio);
  const num = (v: Json): number => { const n = typeof v === 'number' ? v : typeof v === 'string' ? parseFloat(v.replace(',', '.')) : NaN; return isFinite(n) ? n : 0; };
  const lista = (v: Json): unknown[] => (Array.isArray(v) ? v : []);
  const VISTAS = ['frente', 'tras', 'lado'];

  // item de cena: nome, tamanho (múltiplos da altura do personagem), onde, quantidade, arranjo e ângulo do veículo
  function item(v: Json): ItemCena | null {
    const o = obj(v); if (!o) return null; const nome = txt(o.nome, 40).trim(); if (!nome) return null;
    const vista = txt(o.vista, 10);
    return { nome, tamanho: num(o.tamanho) > 0 ? Math.min(40, num(o.tamanho)) : 0, onde: txt(o.onde, 20, 'perto') || 'perto', qtd: Math.max(1, Math.min(12, Math.round(num(o.qtd)) || 1)), arranjo: txt(o.arranjo, 20), ...(txt(o.trecho, 90).trim() ? { trecho: txt(o.trecho, 90).trim() } : {}), ...(VISTAS.includes(vista) ? { vista: vista as ItemCena['vista'] } : {}) };
  }
  const itens = (v: Json, max = 3): ItemCena[] => lista(v).map(item).filter((x): x is ItemCena => !!x).slice(0, max);

  interface DirecaoCena { cena: number; mundo?: string; escala?: number; postura: string; efeito: string; itens: ItemCena[] }
  // direção de arte: um array (ou um objeto com o array dentro) de { cena, mundo, escala, postura, efeito, itens }
  function direcao(j: Json, nCenas: number, mundos: Record<string, string>): { dados: DirecaoCena[]; problemas: string[] } {
    const problemas: string[] = []; let arr = lista(j);
    if (!arr.length) { const o = obj(j); if (o) { const k = Object.keys(o).find(x => Array.isArray(o[x])); if (k) { arr = o[k] as unknown[]; problemas.push(`direção de arte veio dentro de "${k}"`); } } }
    if (!arr.length) return { dados: [], problemas: [...problemas, 'a direção de arte não trouxe nenhuma cena'] };
    const dados: DirecaoCena[] = [], vistos = new Set<number>();
    for (const d of arr) {
      const o = obj(d); if (!o) { problemas.push('entrada da direção de arte que não é um objeto'); continue; }
      const cena = Math.round(num(o.cena)); if (cena < 1 || cena > nCenas) { problemas.push(`direção para a cena ${txt(o.cena, 8) || '?'}, que não existe (1 a ${nCenas})`); continue; }
      if (vistos.has(cena)) { problemas.push(`cena ${cena} apareceu duas vezes: valeu a primeira`); continue; } vistos.add(cena);
      const bruto = lista(o.itens), it = itens(o.itens); if (bruto.length > it.length && bruto.length <= 3) problemas.push(`cena ${cena}: ${bruto.length - it.length} item(ns) sem nome descartado(s)`);
      const mundo = txt(o.mundo, 30), e = num(o.escala);
      dados.push({ cena, ...(mundo && mundos[mundo] ? { mundo } : {}), ...(e > 0 && e < 20 ? { escala: Math.round(e * 100) / 100 } : {}), postura: txt(o.postura, 20), efeito: txt(o.efeito, 30), itens: it });
      if (mundo && !mundos[mundo]) problemas.push(`cena ${cena}: cenário "${mundo}" não existe, mantive o que estava`);
    }
    return { dados, problemas };
  }

  interface CorrecaoCena { cena: number; problema?: string; remover?: string[]; deformado?: string[]; adicionar?: { nome: string; onde: string; tamanho: number }[]; mundo?: string; postura?: string; escala?: number; tirar_p2?: boolean; efeito?: string }
  interface RespostaCoord { fiel?: boolean; motivo?: string; sem_solucao: { cena: number; problema: string }[]; cenas: CorrecaoCena[] }
  const nomes = (v: Json): string[] | undefined => { const a = lista(v).map(x => txt(x, 40).trim()).filter(Boolean); return a.length ? a : undefined; };
  // resposta do coordenador: fiel/motivo, falas sem solução e correções por cena
  function coordenador(j: Json, nCenas: number, mundos: Record<string, string>): { dados: RespostaCoord; problemas: string[] } {
    const problemas: string[] = [], o = obj(j), dados: RespostaCoord = { sem_solucao: [], cenas: [] };
    if (!o) return { dados, problemas: ['a resposta do coordenador não é um objeto'] };
    if (typeof o.fiel === 'boolean') dados.fiel = o.fiel; if (o.motivo) dados.motivo = txt(o.motivo, 300);
    for (const x of lista(o.sem_solucao)) { const s = obj(x); const cena = s ? Math.round(num(s.cena)) : 0; if (!s || cena < 1 || cena > nCenas || !txt(s.problema, 160)) { problemas.push('item de "sem_solucao" inválido'); continue; } dados.sem_solucao.push({ cena, problema: txt(s.problema, 160) }); }
    for (const x of lista(o.cenas)) {
      const c = obj(x); const cena = c ? Math.round(num(c.cena)) : 0; if (!c || cena < 1 || cena > nCenas) { problemas.push(`correção para a cena ${c ? txt(c.cena, 8) : '?'}, que não existe`); continue; }
      const mundo = txt(c.mundo, 30), e = num(c.escala), adic = lista(c.adicionar).map(item).filter((y): y is ItemCena => !!y).slice(0, 2).map(y => ({ nome: y.nome, onde: y.onde, tamanho: y.tamanho }));
      dados.cenas.push({ cena, ...(c.problema ? { problema: txt(c.problema, 160) } : {}), ...(nomes(c.remover) ? { remover: nomes(c.remover) } : {}), ...(nomes(c.deformado) ? { deformado: nomes(c.deformado) } : {}), ...(adic.length ? { adicionar: adic } : {}),
        ...(mundo && mundos[mundo] ? { mundo } : {}), ...(c.postura ? { postura: txt(c.postura, 20) } : {}), ...(e > 0 && e < 20 ? { escala: e } : {}), ...(c.tirar_p2 === true ? { tirar_p2: true } : {}), ...(c.efeito !== undefined ? { efeito: txt(c.efeito, 30) } : {}) });
    }
    return { dados, problemas };
  }
  interface LocalCenas { nome: string; cenas: number[]; usar?: string; receita?: unknown }
  // locais do cenógrafo: grupos de cenas seguidas no mesmo lugar, cada um com um cenário existente ("usar") ou uma receita nova
  function locais(j: Json, nCenas: number, mundos: Record<string, string>): { dados: LocalCenas[]; problemas: string[] } {
    const problemas: string[] = [], o = obj(j); const arr = Array.isArray(j) ? j : o ? lista(o.locais) : []; const dados: LocalCenas[] = [], usadas = new Set<number>();
    if (!arr.length) return { dados, problemas: ['o cenógrafo não trouxe nenhum local'] };
    for (const x of arr) { const l = obj(x); if (!l) { problemas.push('local que não é um objeto'); continue; }
      const cenas = lista(l.cenas).map(v => Math.round(num(v))).filter(n => n >= 1 && n <= nCenas && !usadas.has(n)); if (!cenas.length) { problemas.push(`local "${txt(l.nome, 30) || '?'}" sem cenas válidas`); continue; }
      cenas.forEach(n => usadas.add(n)); const usar = txt(l.usar, 30).trim(), nome = txt(l.nome, 40).trim() || 'local';
      if (usar && mundos[usar]) dados.push({ nome, cenas, usar }); else if (obj(l.receita)) { if (usar) problemas.push(`local "${nome}": cenário "${usar}" não existe; usei a receita`); dados.push({ nome, cenas, receita: l.receita }); }
      else problemas.push(`local "${nome}": sem cenário existente nem receita; ficou como estava`); }
    return { dados, problemas };
  }
  window.VALIDA = { item, itens, direcao, coordenador, locais, num, txt };
})();
