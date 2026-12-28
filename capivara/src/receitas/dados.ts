/** O caderno de receitas: o que ela cozinha em casa quando fica adulta, passo a passo, e quem já veio almoçar. Sem 3D. */
import type { Estado } from '../dados';
import { COMIDAS, nivel } from '../dados';

export type Vaso = 'tigela' | 'panela' | 'liqui' | 'frigideira';
/** Cada passo é um gesto diferente. */
export type Passo =
  | { f: 'corta'; l: [string, string] } | { f: 'quebra'; n: number } | { f: 'mede'; id: string; n: number; em: Vaso } | { f: 'poe'; l: string[]; em: Vaso } | { f: 'mexe'; em: Vaso } | { f: 'bate' }
  | { f: 'abre' } | { f: 'sal'; em: Vaso } | { f: 'vira'; n: number } | { f: 'cozinha' } | { f: 'assa' } | { f: 'cobre'; id: string; n: number };
export interface Receita { id: string; nome: string; nivel: number; /** O que sai da despensa; o resto (farinha, leite, sal) já mora na cozinha. */ usa: string[]; passos: Passo[] }
/** O que se mede: o nome na frase e a cor na vasilha. */
export const MEDE: Record<string, [de: string, cor: number]> = { farinha: ['farinha', 0xf6ead2], leite: ['leite', 0xfdf6ea], goma: ['goma', 0xffffff], flocos: ['flocos de milho', 0xf5cf4a], polvilho: ['polvilho', 0xfffaf0], arroz: ['arroz', 0xfbf7ec], acucar: ['açúcar', 0xffffff] };

export const RECEITAS: Receita[] = [
  { id: 'frutas', nome: 'Salada de frutas', nivel: 10, usa: ['morango', 'banana', 'uva'], passos: [{ f: 'corta', l: ['morango', 'banana'] }, { f: 'poe', l: ['uva'], em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'cobre', id: 'kiwi', n: 5 }] },
  { id: 'vitamina', nome: 'Vitamina', nivel: 10, usa: ['banana', 'morango'], passos: [{ f: 'mede', id: 'leite', n: 2, em: 'liqui' }, { f: 'poe', l: ['banana', 'morango'], em: 'liqui' }, { f: 'bate' }] },
  { id: 'panqueca', nome: 'Panquecas', nivel: 11, usa: ['ovo', 'morango'], passos: [{ f: 'quebra', n: 2 }, { f: 'mede', id: 'farinha', n: 3, em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'vira', n: 3 }, { f: 'cobre', id: 'morango', n: 5 }] },
  { id: 'omelete', nome: 'Omelete', nivel: 13, usa: ['ovo', 'queijo'], passos: [{ f: 'quebra', n: 3 }, { f: 'sal', em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'vira', n: 1 }, { f: 'cobre', id: 'salsinha', n: 6 }] },
  { id: 'sopa', nome: 'Sopa de legumes', nivel: 15, usa: ['cenoura', 'milho'], passos: [{ f: 'corta', l: ['cenoura', 'milho'] }, { f: 'mexe', em: 'panela' }, { f: 'sal', em: 'panela' }, { f: 'cozinha' }, { f: 'cobre', id: 'salsinha', n: 6 }] },
  { id: 'tapioca', nome: 'Tapioca', nivel: 17, usa: ['queijo'], passos: [{ f: 'mede', id: 'goma', n: 2, em: 'frigideira' }, { f: 'vira', n: 1 }, { f: 'cobre', id: 'coco', n: 7 }] },
  { id: 'cuscuz', nome: 'Cuscuz', nivel: 20, usa: ['queijo'], passos: [{ f: 'mede', id: 'flocos', n: 3, em: 'tigela' }, { f: 'sal', em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'cozinha' }, { f: 'cobre', id: 'queijo', n: 5 }] },
  { id: 'macarrao', nome: 'Macarronada', nivel: 24, usa: ['queijo'], passos: [{ f: 'poe', l: ['macarrao', 'tomate'], em: 'panela' }, { f: 'sal', em: 'panela' }, { f: 'cozinha' }, { f: 'mexe', em: 'panela' }, { f: 'cobre', id: 'queijo', n: 7 }] },
  { id: 'paoqueijo', nome: 'Pão de queijo', nivel: 28, usa: ['queijo', 'ovo'], passos: [{ f: 'mede', id: 'polvilho', n: 4, em: 'tigela' }, { f: 'quebra', n: 1 }, { f: 'poe', l: ['queijo'], em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'assa' }] },
  { id: 'pizza', nome: 'Pizza', nivel: 33, usa: ['queijo'], passos: [{ f: 'abre' }, { f: 'cobre', id: 'queijo', n: 7 }, { f: 'cobre', id: 'tomate', n: 6 }, { f: 'assa' }, { f: 'cobre', id: 'folha', n: 4 }] },
  { id: 'bolo', nome: 'Bolo de cenoura', nivel: 40, usa: ['cenoura', 'ovo'], passos: [{ f: 'quebra', n: 3 }, { f: 'mede', id: 'farinha', n: 3, em: 'tigela' }, { f: 'mede', id: 'acucar', n: 2, em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'assa' }, { f: 'cobre', id: 'granulado', n: 8 }] },
  { id: 'almoco', nome: 'Arroz, feijão e salada', nivel: 48, usa: ['alface', 'cenoura'], passos: [{ f: 'mede', id: 'arroz', n: 2, em: 'panela' }, { f: 'sal', em: 'panela' }, { f: 'cozinha' }, { f: 'corta', l: ['alface', 'cenoura'] }, { f: 'cobre', id: 'tomate', n: 4 }] },
  { id: 'canjica', nome: 'Canjica', nivel: 55, usa: ['milho'], passos: [{ f: 'poe', l: ['milho', 'coco'], em: 'panela' }, { f: 'mede', id: 'leite', n: 3, em: 'panela' }, { f: 'mexe', em: 'panela' }, { f: 'cozinha' }, { f: 'cobre', id: 'canela', n: 7 }] },
  { id: 'torta', nome: 'Torta de maçã', nivel: 62, usa: ['maca', 'maca'], passos: [{ f: 'abre' }, { f: 'corta', l: ['maca', 'maca'] }, { f: 'mede', id: 'acucar', n: 2, em: 'tigela' }, { f: 'mexe', em: 'tigela' }, { f: 'assa' }, { f: 'cobre', id: 'morango', n: 5 }] },
];
/** Com que se enfeita cada prato, na ordem. */
export const enfeitesDe = (id: string): string[] => RECEITAS.find((r) => r.id === id)!.passos.flatMap((p) => (p.f === 'cobre' && !(id === 'pizza' && p.id === 'queijo') ? [p.id] : []));
/** O que se lê em cima em cada passo. */
export const DIZ = (p: Passo): string => ({
  corta: () => 'Corte em rodelas', quebra: () => { const n = (p as { n: number }).n; return n > 1 ? `Quebre ${n} ovos` : 'Quebre 1 ovo'; }, mede: () => { const q = p as { id: string; n: number }; return `${q.n} xícaras de ${MEDE[q.id][0]}`; },
  poe: () => 'Ponha na vasilha', mexe: () => 'Mexa bem', bate: () => 'Bata tudo', abre: () => 'Abra a massa', sal: () => '3 pitadas de sal', vira: () => { const n = (p as { n: number }).n; return n > 1 ? `Vire as ${n} no ponto` : 'Vire no ponto'; }, cozinha: () => 'Deixe cozinhar', assa: () => 'Asse no ponto', cobre: () => 'Enfeite do seu jeito',
})[p.f]();

/* ---------- o que fica guardado ---------- */
/** Estrelas de cada receita, quantas vezes cozinhou e os últimos convidados. */
export interface EstadoReceitas { e: Record<string, number>; n: number; quem: string[]; /** As receitas de que ela já descobriu o maior fã. */ fas: string[] }
export const receitasNovas = (): EstadoReceitas => ({ e: {}, n: 0, quem: [], fas: [] });
export function lerReceitas(v: unknown): EstadoReceitas {
  const s = (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<string, unknown>, q = (s.e && typeof s.e === 'object' ? s.e : {}) as Record<string, unknown>, r = receitasNovas();
  for (const x of RECEITAS) { const n = Object.hasOwn(q, x.id) ? q[x.id] : 0; if (Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 3) r.e[x.id] = n as number; }
  r.n = Number.isFinite(s.n) && (s.n as number) > 0 ? Math.floor(s.n as number) : 0;
  r.quem = Array.isArray(s.quem) ? s.quem.filter((x): x is string => VISITAS.some((v) => v[0] === x)).slice(-12) : [];
  r.fas = Array.isArray(s.fas) ? RECEITAS.map((x) => x.id).filter((x) => (s.fas as unknown[]).includes(x)) : [];
  return r;
}
export const ADULTA = 10;
export const cozinheira = (e: Estado): boolean => nivel(e.xp) >= ADULTA;
export const abertas = (e: Estado): Receita[] => RECEITAS.filter((r) => nivel(e.xp) >= r.nivel);
const preco = (id: string): number => COMIDAS.find((c) => c.id === id)?.preco ?? 0;
/** O que falta na despensa e quanto custa mandar buscar. */
export function falta(e: Estado, r: Receita): { l: string[]; custa: number } {
  const tem: Record<string, number> = {}, l: string[] = [];
  for (const id of r.usa) { tem[id] = (tem[id] ?? e.despensa[id as keyof typeof e.despensa] ?? 0) - 1; if (tem[id] < 0) l.push(id); }
  return { l, custa: l.reduce((a, id) => a + preco(id), 0) };
}
/** Tira da despensa (e do bolso, o que faltava). Falso se não dá para pagar. */
export function separa(e: Estado, r: Receita): boolean {
  const { l, custa } = falta(e, r);
  if (custa > e.moedas) return false;
  const d = e.despensa as Record<string, number>, compra = [...l];
  e.moedas -= custa;
  for (const id of r.usa) { const i = compra.indexOf(id); if (i >= 0) compra.splice(i, 1); else d[id] = Math.max(0, (d[id] ?? 0) - 1); }
  return true;
}

/* ---------- quem vem comer ---------- */
/** De quem cada receita é o prato preferido: a criança descobre servindo. */
export const FA: Record<string, string> = { frutas: 'bambu', vitamina: 'tuca', panqueca: 'bia', omelete: 'duda', sopa: 'calma', tapioca: 'rubi', cuscuz: 'tonico', macarrao: 'leoncio', paoqueijo: 'luli', pizza: 'teo', bolo: 'coelho', almoco: 'bento', canjica: 'nuvem', torta: 'jumento' };
/** Visitas: os amigos de casa e os vizinhos, do nível em que ela conhece cada um. */
export const VISITAS: [id: string, nome: string, nivel: number][] = [['ovelha', 'Lãzinha', 1], ['coelho', 'Pulinho', 3], ['leao', 'Judá', 5], ['jumento', 'Tobias', 8], ['teo', 'Téo', 1], ['bambu', 'Seu Bambu', 1], ['nuvem', 'Dona Nuvem', 2], ['bia', 'Bia', 3], ['tonico', 'Seu Tonico', 4], ['calma', 'Dona Calma', 6], ['luli', 'Luli', 7], ['bento', 'Vô Bento', 8], ['rubi', 'Rubi', 9], ['leoncio', 'Professor Leôncio', 10], ['tuca', 'Dona Tuca', 11], ['duda', 'Duda', 12]];
export const nomeDe = (id: string): string => VISITAS.find((v) => v[0] === id)?.[1] ?? '';
/** Quem ainda não veio, ou veio há mais tempo, vem agora. O fã da receita aparece mais. */
export function convida(e: Estado, r: Receita, acaso = Math.random): string {
  const nv = nivel(e.xp), s = e.receitas, l = VISITAS.filter((v) => nv >= v[2]).map((v) => v[0]), fa = FA[r.id];
  const novos = l.filter((q) => !s.quem.includes(q)), de = novos.length ? novos : l.filter((q) => q !== s.quem.at(-1)), v = l.includes(fa) && s.quem.at(-1) !== fa && acaso() < (s.fas.includes(r.id) ? 0.25 : 0.5) ? fa : de[Math.floor(acaso() * de.length)];
  s.quem = [...s.quem.filter((x) => x !== v), v].slice(-Math.min(12, l.length - 1)); return v;
}
/** A receita do dia vale o dobro: muda todo dia, só entre as que ela já sabe. */
export function doDiaDeHoje(e: Estado, dia = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5)): string { const l = abertas(e); return l.length ? l[(dia * 5 + 3) % l.length].id : ''; }
export const capricho = (estrelas: number): number => 4 + estrelas * 3;
