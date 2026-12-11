// ELENCO: personagens NOVOS. Cada ator escolhe um corpo-base (Mira: menina/moça; Theo: adulto) e ganha cores próprias
// (pele, cabelo, roupa, calça, sapato). As cores entram na paleta de cada estilo (mãos, pintura, Haring e Zelva).
// Limite honesto: o corpo-base ainda é um dos dois; duas pessoas do mesmo corpo na mesma cena usam o visual da primeira.
import { ia } from './roteiro';

export type Look = { pele: string; cabelo: string; roupa: string; calca: string; sapato: string };
export type Ator = { id: string; nome: string; base: 'mira' | 'theo'; look: Look };
export const PADRAO: Record<'mira' | 'theo', Look> = {
  mira: { pele: '#ffd8b8', cabelo: '#8a4127', roupa: '#ffd21f', calca: '#2f3f86', sapato: '#10a99a' },
  theo: { pele: '#e9b996', cabelo: '#4a3a33', roupa: '#d9dfe6', calca: '#5e7fa8', sapato: '#f2efe8' },
};
export const MODELOS: { nome: string; base: 'mira' | 'theo'; look: Look }[] = [
  { nome: 'Menina de vestido rosa', base: 'mira', look: { pele: '#f2c9a5', cabelo: '#2b1a12', roupa: '#ff7fb0', calca: '#8a5cd6', sapato: '#ffffff' } },
  { nome: 'Vovó de cabelo branco', base: 'mira', look: { pele: '#e7bf9f', cabelo: '#e9e9ee', roupa: '#7d4fb0', calca: '#4a3b6b', sapato: '#6b4a3a' } },
  { nome: 'Moça de pele negra e jaqueta vermelha', base: 'mira', look: { pele: '#8a5a3c', cabelo: '#1a1210', roupa: '#d92b2b', calca: '#23304f', sapato: '#f2f2f2' } },
  { nome: 'Garoto de moletom verde', base: 'theo', look: { pele: '#f0c4a0', cabelo: '#c9822b', roupa: '#2f9e5b', calca: '#3b4a6b', sapato: '#ffffff' } },
  { nome: 'Vovô de camisa xadrez', base: 'theo', look: { pele: '#e3b894', cabelo: '#d8d8dc', roupa: '#b5533c', calca: '#5b5b66', sapato: '#3a2a22' } },
  { nome: 'Homem de pele negra e terno azul', base: 'theo', look: { pele: '#6f4529', cabelo: '#15100d', roupa: '#274a8a', calca: '#1d2a4a', sapato: '#111111' } },
];
const MAPA = {
  mira: { pele: ['skin', 'nail'], cabelo: ['hair'], roupa: ['coat'], calca: ['tights'], sapato: ['boots'] },
  theo: { pele: ['skin', 'nail'], cabelo: ['hair', 'hairLine'], roupa: ['shirt'], calca: ['shorts'], sapato: ['shoe'] },
} as const;
const hex = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const sombra = (c: string, k = .78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const troca = (v: any, c: string): any => typeof v === 'string' ? c : Array.isArray(v) ? [c, typeof v[1] === 'string' ? sombra(c) : v[1], ...v.slice(2)] : v && typeof v === 'object' && 'base' in v ? { ...v, base: c, shade: sombra(c) } : v;
/** devolve a paleta com as cores do ator; `pref` é "t:" quando as chaves do Theo vêm com prefixo (mãos do anidoodle) */
export function recolore(pal: any, quem: 'mira' | 'theo', look: Look | undefined, pref = ''): any {
  if (!look || !pal) return pal;
  const raiz = pal.roles ? { ...pal.roles } : { ...pal };
  for (const [campo, papeis] of Object.entries(MAPA[quem])) { const c = (look as any)[campo]; if (!hex(c)) continue; for (const p of papeis) { const k = pref + p; if (raiz[k] !== undefined && !(raiz[k]?.inks)) raiz[k] = troca(raiz[k], c); } }
  return pal.roles ? { ...pal, roles: raiz } : raiz;
}
export const lookDe = (elenco: Ator[] | undefined, id: string | undefined) => elenco?.find((a) => a.id === id)?.look;
export const descLook = (a: { nome: string; base: string; look: Look }) => `${a.nome}: ${a.base === 'theo' ? 'adult man' : 'young woman'}, skin ${a.look.pele}, hair ${a.look.cabelo}, top ${a.look.roupa}, trousers ${a.look.calca}, shoes ${a.look.sapato}`;

// a IA cria o personagem a partir de uma descrição em português
export async function criaAtorIA(desc: string): Promise<Omit<Ator, 'id'>> {
  const s = await ia(); if (!s) throw new Error('Nenhuma IA conectada. Use os modelos prontos ou ajuste as cores à mão.');
  const r = await s(`Crie um personagem de desenho animado a partir desta descrição: "${desc}".
Escolha o corpo-base: "mira" (menina, moça, mulher ou criança) ou "theo" (homem adulto, garoto ou idoso). Responda SÓ com JSON, cores em #rrggbb:
{"nome":"nome curto","base":"mira","pele":"#...","cabelo":"#...","roupa":"#...","calca":"#...","sapato":"#..."}`, { modelTier: 'default', cache: false, nivel: 'leve', etapa: 'ator' });
  const t = r.text || '', i = t.indexOf('{'), j = t.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('A IA não devolveu o personagem no formato pedido.');
  const o = JSON.parse(t.slice(i, j + 1)), base: 'mira' | 'theo' = o.base === 'theo' ? 'theo' : 'mira', pd = PADRAO[base];
  const c = (k: keyof Look) => hex(o[k]) ? o[k] : pd[k];
  return { nome: String(o.nome || 'Novo personagem').slice(0, 24), base, look: { pele: c('pele'), cabelo: c('cabelo'), roupa: c('roupa'), calca: c('calca'), sapato: c('sapato') } };
}
