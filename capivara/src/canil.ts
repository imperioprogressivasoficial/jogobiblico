import { nomeLimpo } from './texto';
/** Os filhotinhos guardados de cada jogador. */
import type { Pet } from './filhote';

export interface Bichinho { tipo: Pet; nome: string; fome: number; banho: number; carinho: number; sono: number; xp: number }
export interface Canil { lista: Bichinho[]; com: number; visto: number; /** Quem sai junto com ela, na ordem da fila. */ junto: Pet[]; /** Só o Príncipe aparece; os outros ficam escondidos, em casa. */ so: boolean }
/** O máximo que passeia junto. */
export const FILA = 3;
/** As vontades nunca passam deste mínimo: ele nunca fica doente. */
export const MINIMO = 15;
const TIPOS: Pet[] = ['cachorrinho', 'gatinho', 'patinho', 'coelhinho', 'ursinho', 'porquinho', 'macaquinho', 'principe'];

export function lerCanil(c: unknown): Canil {
  const o = (c ?? {}) as Partial<Canil>;
  const n = (v: unknown, p: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(MINIMO, v)) : p);
  const lista = (Array.isArray(o.lista) ? o.lista : []).filter((b, i, l) => TIPOS.includes(b?.tipo) && l.findIndex((x) => x?.tipo === b.tipo) === i).map((b) => ({ tipo: b.tipo, nome: nomeLimpo(String(b.nome ?? ''), 12) || 'Fofinho', fome: n(b.fome, 80), banho: n(b.banho, 80), carinho: n(b.carinho, 80), sono: n(b.sono, 80), xp: Math.max(0, Number(b.xp) || 0) }));
  // quem jogava antes já tinha vários: os três primeiros passam a ir junto
  const tem = lista.map((b) => b.tipo), junto = Array.isArray(o.junto) ? [...new Set(o.junto)].filter((t) => tem.includes(t)) : tem;
  // o Príncipe vai sempre, por conta própria: não ocupa lugar na fila
  return { so: o.so === true && tem.includes('principe'), junto: junto.filter((t) => t !== 'principe').slice(0, FILA), lista, com: lista.length ? Math.min(lista.length - 1, Math.max(0, Math.floor(Number(o.com)) || 0)) : -1, visto: Number(o.visto) || 0 };
}
