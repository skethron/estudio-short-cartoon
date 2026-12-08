// cenografo.ts — CENÓGRAFO: monta o AMBIENTE (o lugar onde o personagem está) a partir de uma "receita de cenário".
// A IA não desenha nada: ela escolhe peças que o motor JÁ sabe construir (árvore, casa, barraca, poste, banco... — o "catálogo") ou compõe
// peças simples (caixa, cilindro, esfera, cone, telhado), e diz onde cada uma fica. Tudo passa por fiscais SEM IA antes de virar cenário:
// só nomes do catálogo, posições dentro dos limites, cores dentro da paleta, nada em cima do outro, e o corredor onde o personagem atua fica livre.
// O traço (tons chapados, contorno preto, sombra do sol) é do motor, então o cenário novo sai no mesmo estilo dos que já existem.
(() => {
  const norm = (s: unknown): string => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const num = (v: unknown, def: number): number => { const n = typeof v === 'number' ? v : typeof v === 'string' ? parseFloat(v.replace(',', '.')) : NaN; return isFinite(n) ? n : def; };
  const lim = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  const slug = (s: string): string => norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 30) || 'cenario';

  // ---------- catálogo: o que o motor já constrói (nome → como chamar). tam = altura típica em metros (para o fiscal e para o prompt) ----------
  interface Item { desc: string; faz: (f: number, a: number[]) => Peca[]; args?: string; sobe?: boolean }
  const g: any = (typeof window !== 'undefined' ? window : {}) as any;
  const CAT: Record<string, Item> = {
    arvore: { desc: 'árvore frondosa (carvalho)', faz: f => arvCarvalho(f) }, pinheiro: { desc: 'pinheiro', faz: f => arvPinheiro(f) }, palmeira: { desc: 'palmeira', faz: f => arvPalmeira(f) },
    cerejeira: { desc: 'cerejeira florida', faz: f => arvCerejeira(f) }, arvore_seca: { desc: 'árvore seca, sem folhas', faz: () => arvSeca() }, arbusto: { desc: 'arbusto baixo', faz: f => arvArbusto(f) },
    flores: { desc: 'canteiro de flores', args: 'qtd 3-12', faz: (_, a) => flowers(lim(Math.round(a[0] || 6), 3, 12)) }, cacto: { desc: 'cacto', faz: () => cacto() },
    cerca: { desc: 'cerca de madeira', args: 'qtd de tábuas 3-14', faz: (_, a) => fence(lim(Math.round(a[0] || 7), 3, 14)) }, pedras: { desc: 'pedras', faz: () => rocks() },
    poste: { desc: 'poste de luz moderno', faz: () => posteLuz() }, poste_antigo: { desc: 'poste de rua antigo', faz: () => posteAntigo() }, poste_energia: { desc: 'poste de energia com fios', faz: () => posteEnergia() },
    semaforo: { desc: 'semáforo', faz: f => semaforo(f) }, cone: { desc: 'cone de trânsito', faz: () => cone3() }, barreira: { desc: 'barreira de obra', faz: () => barreira() }, hidrante: { desc: 'hidrante', faz: () => hidrante() },
    lixeira: { desc: 'lixeira', faz: () => lixeira() }, caixa_correio: { desc: 'caixa de correio', faz: () => caixaCorreio() }, banco: { desc: 'banco de praça', faz: () => bancoPraca() },
    ponto_onibus: { desc: 'ponto de ônibus', faz: () => pontoOnibus() }, bau: { desc: 'baú', faz: () => bau() }, cofre: { desc: 'cofre', faz: () => cofre() },
    predio: { desc: 'prédio', args: 'tipo 0-5', faz: (f, a) => predio(lim(Math.round(a[0] || 0), 0, 5), f) }, casa: { desc: 'casa', args: 'tipo 0-19', faz: (f, a) => casaTipo(lim(Math.round(a[0] || 0), 0, 19), f) },
    barraca: { desc: 'barraca de feira com toldo listrado', args: 'cor opcional (não use)', faz: () => stall() }, mesa: { desc: 'mesa de madeira', faz: () => table('#a5703f', 1.2) }, caixote: { desc: 'caixote de madeira', faz: () => crate(.5) },
    saco: { desc: 'saco de grãos', faz: () => sack() }, banco_madeira: { desc: 'banco comprido de madeira', faz: () => bench() }, jarro: { desc: 'jarro de barro', faz: () => amphora() }, tocha: { desc: 'tocha acesa', faz: f => torch(f) },
    coluna: { desc: 'coluna de pedra', args: 'altura 2-6', faz: (_, a) => column(lim(a[0] || 3.4, 2, 6)) }, templo: { desc: 'templo de colunas', faz: () => temple() }, arco: { desc: 'arco de pedra', faz: () => arch() },
    degraus: { desc: 'degraus de pedra', faz: () => steps() }, busto: { desc: 'busto de pedra', faz: () => bust() }, portao: { desc: 'portão', faz: () => gate() }, trator: { desc: 'trator', faz: () => trator() }, celeiro: { desc: 'celeiro', faz: () => celeiro() },
    plantacao: { desc: 'plantação em fileiras', faz: () => plantacao() }, nuvem: { desc: 'nuvem (no céu)', faz: f => cloud(0, 0, 0), sobe: true }
  };
  const TEXS = ['planks', 'stone', 'brick', 'plaster', 'grass', 'water', 'tile', 'cobble', 'marble', 'mosaic', 'straw', 'roof'];
  const PRIMS = ['box', 'cyl', 'sph', 'cone', 'roof'];
  const CHAOS = ['grass', 'stone', 'cobble', 'planks', 'water', 'tile', 'plaster'];
  const LIM = { x: 14, zMin: -34, zMax: 4, instancias: 60, pecas: 900, perEl: 14, esc: [.3, 3] as [number, number], qtd: 12 };
  const CORREDOR = { cx: 0, cz: .4, w: 3.8, d: 4.6 };   // por onde o personagem anda e atua: nenhum objeto da receita pode ocupar

  // cor "de desenho": aceita #rgb/#rrggbb, tira o que é neon ou preto/branco puro
  function cor(v: unknown, def: string): string {
    let s = String(v || '').trim().toLowerCase(); if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + s.slice(1).split('').map(c => c + c).join(''); if (!/^#[0-9a-f]{6}$/.test(s)) return def;
    const r = parseInt(s.slice(1, 3), 16) / 255, gg = parseInt(s.slice(3, 5), 16) / 255, b = parseInt(s.slice(5, 7), 16) / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)); if (d) { h = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4; h *= 60; if (h < 0) h += 360; }
    sat = Math.min(sat, .78); const L = lim(l, .14, .9), C = (1 - Math.abs(2 * L - 1)) * sat, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = L - C / 2;
    const [r2, g2, b2] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
    return '#' + [r2 + m, g2 + m, b2 + m].map(q => Math.round(lim(q, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
  }

  interface El { nome: string; usa?: string; args: number[]; pecas?: Peca[]; x: number; z: number; rot: number; esc: number; qtd: number; passo: number; eixo: 'x' | 'z' }
  interface Receita { fechado?: boolean; id: string; nome: string; base: string; chao: { cor: string; tex: string }; morros: string | null; nuvens: boolean; fundoBase: boolean; elementos: El[] }
  interface Resultado { rec: Receita | null; problemas: string[] }

  // ---------- validação (JSON da IA → receita limpa) ----------
  function valida(j: any, mundos: Record<string, string> = {}): Resultado {
    const P: string[] = []; if (!j || typeof j !== 'object' || Array.isArray(j)) return { rec: null, problemas: ['a receita de cenário não é um objeto'] };
    const nome = String(j.nome || '').trim().slice(0, 40); if (!nome) return { rec: null, problemas: ['a receita não tem nome'] };
    const id = slug(String(j.id || nome)), baseOk = (b: string) => !!(ENVS as any)[b] && !!mundos[b];
    let base = norm(j.base || ''); if (!baseOk(base)) { P.push(`base "${j.base}" não existe, usei "dia"`); base = 'dia'; }
    const ch = j.chao && typeof j.chao === 'object' ? j.chao : {}, tex = CHAOS.includes(norm(ch.tex)) ? norm(ch.tex) : 'grass';
    if (ch.tex && !CHAOS.includes(norm(ch.tex))) P.push(`chão "${ch.tex}" não existe, usei grama`);
    const fechado = base === 'interior' || !!j.fundoBase;   // sala: a parede do fundo fica em z=-2,6 e só se vê de x=-2,6 a 2,6
    if (fechado && j.fundoBase === undefined) j.fundoBase = true;
    const zMin = fechado ? -2.35 : LIM.zMin, xMax = fechado ? 2.6 : LIM.x, els: El[] = []; let total = 0;
    for (const e of Array.isArray(j.elementos) ? j.elementos : []) {
      if (!e || typeof e !== 'object') { P.push('elemento que não é um objeto'); continue; }
      if (window.DIRECAO && DIRECAO.ehVivo(String(e.nome || '')) && !e.usa) { P.push(`"${e.nome}" é um ser vivo: seres vivos são sempre 2D e vêm da direção de arte, não do cenário (descartado)`); continue; }
      const nm = String(e.nome || e.usa || 'elemento').slice(0, 30), x = lim(num(e.x, 0), -xMax, xMax), z = lim(num(e.z, fechado ? -1.5 : -6), zMin, LIM.zMax);
      if (Math.abs(num(e.x, 0)) > xMax || num(e.z, -6) > LIM.zMax || num(e.z, -6) < zMin) P.push(`"${nm}" estava fora dos limites e foi trazido para dentro`);
      const o: El = { nome: nm, args: (Array.isArray(e.args) ? e.args : []).slice(0, 3).map((v: unknown) => num(v, 0)), x, z, rot: lim(num(e.rot, 0), -7, 7), esc: lim(num(e.escala ?? e.esc, 1), LIM.esc[0], LIM.esc[1]), qtd: lim(Math.round(num(e.qtd, 1)), 1, LIM.qtd), passo: lim(num(e.passo, 2), .3, 12), eixo: e.eixo === 'z' ? 'z' : 'x' };
      if (e.usa) { const u = norm(e.usa); if (!CAT[u]) { P.push(`"${e.usa}" não existe no catálogo: ${nm} descartado`); continue; } o.usa = u; }
      else if (Array.isArray(e.pecas) && e.pecas.length) {
        const ps: Peca[] = [];
        for (const p of e.pecas.slice(0, LIM.perEl)) { if (!p || !Array.isArray(p.p) || !Array.isArray(p.s)) continue; const m = norm(p.m || 'box'); if (!PRIMS.includes(m)) continue;
          const pp = [0, 1, 2].map(i => lim(num(p.p[i], 0), -15, 15)) as Vec3, ss = [0, 1, 2].map(i => lim(num(p.s[i], .5), .02, 20)) as Vec3, t = norm(p.tex || ''), q: Peca = { m: m as Peca['m'], p: pp, s: ss, c: cor(p.c, '#b08a58') };
          if (TEXS.includes(t)) q.tex = t; if (p.ry != null) q.ry = lim(num(p.ry, 0), -7, 7); ps.push(q); }
        if (!ps.length) { P.push(`"${nm}" não tinha peças válidas: descartado`); continue; } o.pecas = ps;
      } else { P.push(`"${nm}" não diz o que usar nem tem peças: descartado`); continue; }
      total += o.qtd; if (total > LIM.instancias) { P.push(`passou de ${LIM.instancias} objetos: o resto foi descartado`); break; }
      els.push(o);
    }
    if (!els.length) P.push('a receita não ficou com nenhum elemento');
    return { rec: { fechado, id, nome, base, chao: { cor: cor(ch.cor, '#8aa85a'), tex }, morros: j.morros === false || j.morros === null ? null : cor(j.morros, '#7a9a58'), nuvens: j.nuvens !== false, fundoBase: !!j.fundoBase, elementos: els }, problemas: P };
  }

  // ---------- montagem: instâncias (com o fiscal de espaço) ----------
  interface Inst { el: El; x: number; z: number; ry: number; w: number; d: number; h: number }
  const medida = (L: Peca[]) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const o of L) { const [x, y, z] = o.p, [a, b, c] = o.s; x0 = Math.min(x0, x - a / 2); x1 = Math.max(x1, x + a / 2); y0 = Math.min(y0, y - b / 2); y1 = Math.max(y1, y + b / 2); z0 = Math.min(z0, z - c / 2); z1 = Math.max(z1, z + c / 2); } return { w: Math.max(.05, x1 - x0), d: Math.max(.05, z1 - z0), h: Math.max(.01, y1 - y0), cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 }; };
  const escala = (L: Peca[], k: number): Peca[] => k === 1 ? L : L.map(o => ({ ...o, p: [o.p[0] * k, o.p[1] * k, o.p[2] * k] as Vec3, s: [o.s[0] * k, o.s[1] * k, o.s[2] * k] as Vec3 }));
  const pecasDe = (el: El, f: number): Peca[] => escala(el.usa ? CAT[el.usa].faz(f, el.args) : (el.pecas as Peca[]).map(p => ({ ...p })), el.esc);

  // espalha as cópias, mede, passa no fiscal de espaço (nada em cima de nada; corredor livre) e devolve só o que ficou
  function monta(rec: Receita): { inst: Inst[]; problemas: string[] } {
    const P: string[] = [], todas: Inst[] = [], cor_ = rec.fechado ? { cx: 0, cz: .6, w: 1.8, d: 3.2 } : CORREDOR, G: any[] = [{ nm: 'corredor', cx: cor_.cx, cz: cor_.cz, w: cor_.w, d: cor_.d, y0: 0, h: 3, ceu: false }];
    for (const el of rec.elementos) {
      let m; try { m = medida(pecasDe(el, 0)); } catch (e) { P.push(`"${el.nome}" não pôde ser montado: ${(e as Error).message}`); continue; }
      for (let i = 0; i < el.qtd; i++) { const x = el.x + (el.eixo === 'x' ? i * el.passo : 0), z = el.z + (el.eixo === 'z' ? -i * el.passo : 0), ry = el.rot;
        todas.push({ el, x: x - m.cx * 0, z, ry, w: m.w, d: m.d, h: m.h }); }
    }
    todas.forEach(t => G.push({ nm: t.el.usa || norm(t.el.nome), cx: t.x, cz: t.z, w: t.w, d: t.d, y0: t.el.usa === 'nuvem' ? 6 : 0, h: t.h, ceu: t.el.usa === 'nuvem' }));
    const A = window.ESPACO ? window.ESPACO.resolve(G.map(q => ({ ...q, w: q.w + .08, d: q.d + .08 }))) : G.map(() => null);
    const fica: Inst[] = [];
    todas.forEach((t, i) => { const a = A[i + 1]; if (a === 'some') { P.push(`"${t.el.nome}" estava em cima de outro objeto ou do corredor do personagem e foi retirado`); return; }
      if (a) { t.x += a.dx; t.z += a.dz; P.push(`"${t.el.nome}" foi empurrado ${Math.abs(a.dx || a.dz).toFixed(1)} m para não ocupar o mesmo lugar`); } fica.push(t); });
    let pecas = 0; const dentro: Inst[] = [];
    for (const t of fica) { const n = pecasDe(t.el, 0).length; if (pecas + n > LIM.pecas) { P.push('limite de peças do cenário atingido: o resto foi retirado'); break; } pecas += n; dentro.push(t); }
    return { inst: dentro, problemas: P };
  }

  // ---------- registro: vira um mundo como os outros (ENVS + MUNDOS), guardado no aparelho ----------
  const CENARIOS: Record<string, Receita> = {}, DB = 'ssc_cenarios', ST = 'c';
  const abre = () => new Promise<IDBDatabase>((ok, no) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
  async function guarda(rec: Receita) { try { const d = await abre(); await new Promise<void>(ok => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).put(rec); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } catch (e) { /* sem IndexedDB: só vale nesta sessão */ } }
  async function apaga(id: string) { delete CENARIOS[id]; delete (ENVS as any)[id]; delete (MUNDOS as any)[id]; try { const d = await abre(); await new Promise<void>(ok => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).delete(id); t.oncomplete = () => ok(); t.onerror = () => ok(); }); } catch (e) { /* nada */ } }

  function instala(rec: Receita): string[] {
    const { inst, problemas } = monta(rec); CENARIOS[rec.id] = rec;
    (ENVS as any)[rec.id] = (f: number) => {
      const b = (ENVS as any)[rec.base] ? (ENVS as any)[rec.base](f) : (ENVS as any).dia(f), back: Peca[] = [], near: Peca[] = [];
      if (rec.fundoBase && b.back) back.push(...b.back); else { if (rec.morros) back.push(...hills(rec.morros, -28)); if (rec.nuvens) back.push(...cloud(-4 + f / 90, 9, -32), ...cloud(5, 11, -34)); }
      for (const t of inst) { const L = at(pecasDe(t.el, f), t.x, t.z, t.ry, t.el.usa === 'nuvem' ? 9 : 0); (t.z < -8 || t.el.usa === 'nuvem' ? back : near).push(...L); }
      return { sky: b.sky, sun: b.sun, amb: b.amb, fog: b.fog, fogDist: b.fogDist, lights: b.lights, rim: b.rim, particles: b.particles, back, near: [ground(rec.chao.cor, rec.chao.tex, 20), ...near] };
    };
    (MUNDOS as any)[rec.id] = rec.nome; return problemas;
  }
  // valida + instala + guarda; devolve o id ou null
  async function registra(j: any): Promise<{ id: string | null; problemas: string[] }> {
    const v = valida(j, MUNDOS as any); if (!v.rec || !v.rec.elementos.length) return { id: null, problemas: v.problemas };
    if ((ENVS as any)[v.rec.id] && !CENARIOS[v.rec.id]) v.rec.id = v.rec.id + '_novo';   // nunca sobrescreve um mundo que veio com o estúdio
    const p = instala(v.rec); await guarda(v.rec); return { id: v.rec.id, problemas: [...v.problemas, ...p] };
  }
  async function carrega() { try { const d = await abre(); const L = await new Promise<Receita[]>(ok => { const q = d.transaction(ST).objectStore(ST).getAll(); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); }); for (const r of L) { try { if (valida(r, MUNDOS as any).rec) instala(r); } catch (e) { /* receita velha: ignora */ } } } catch (e) { /* nada */ } }
  const lista = () => Object.keys(CAT).map(k => `${k} (${CAT[k].desc}${CAT[k].args ? '; ' + CAT[k].args : ''})`);
  g.CENOGRAFO = { valida, monta, instala, registra, apaga, carrega: carrega(), CAT, CENARIOS, lista, LIM, CORREDOR, TEXS, CHAOS, PRIMS, cor };
})();
