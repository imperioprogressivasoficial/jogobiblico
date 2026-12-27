/** O que dá para plantar e o que fica guardado da horta. Cada passagem de fase pede água; o tempo é o do relógio do jogo (segundos brincando). */
export type Cultura = 'alface' | 'cenoura' | 'girassol' | 'milho' | 'morango' | 'melancia';
export interface Planta { id: Cultura; nome: string; /** Preço da semente. */ preco: number; /** Quantos vêm na colheita. */ rende: number; /** Segundos de cada fase. */ fase: number; nivel: number }
export const PLANTAS: Planta[] = [
  { id: 'alface', nome: 'Alface', preco: 0, rende: 3, fase: 40, nivel: 1 },
  { id: 'cenoura', nome: 'Cenoura', preco: 4, rende: 3, fase: 55, nivel: 1 },
  { id: 'girassol', nome: 'Girassol', preco: 5, rende: 5, fase: 60, nivel: 2 },
  { id: 'milho', nome: 'Milho', preco: 6, rende: 3, fase: 80, nivel: 4 },
  { id: 'morango', nome: 'Morango', preco: 9, rende: 4, fase: 100, nivel: 6 },
  { id: 'melancia', nome: 'Melancia', preco: 12, rende: 3, fase: 130, nivel: 9 },
];
export const planta = (id: string): Planta | undefined => PLANTAS.find((p) => p.id === id);
/** Em que nível cada canteiro abre. */
export const ABRE = [1, 1, 1, 4, 7, 10];
export interface Canteiro { p: Cultura | ''; f: number; /** Hora do jogo em que passa de fase; 0: está com sede. */ r: number; /** Tem uma lagartinha comendo a folha. */ l: boolean }
export interface EstadoHorta { c: Canteiro[]; sementes: number; galinhas: number; ovos: number[]; aves: string[]; colheu: Record<string, number>; pulo: number }
export const hortaNova = (): EstadoHorta => ({ c: ABRE.map(() => ({ p: '', f: 0, r: 0, l: false })), sementes: 3, galinhas: 1, ovos: [0], aves: [], colheu: {}, pulo: 0 });
/** O que vem do disco pode ser antigo ou estar estragado. */
export function lerHorta(x: unknown): EstadoHorta {
  const n = hortaNova(), h = x as Partial<EstadoHorta> | null;
  if (!h || typeof h !== 'object') return n;
  const num = (v: unknown, max: number, pad = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : pad);
  if (Array.isArray(h.c)) n.c = n.c.map((v, i) => { const c = h.c![i] as Partial<Canteiro> | undefined; return c && typeof c === 'object' && planta(String(c.p)) ? { p: c.p as Cultura, f: num(c.f, 3), r: num(c.r, 1e9), l: c.l === true } : v; });
  n.sementes = num(h.sementes, 99, 3); n.galinhas = Math.max(1, num(h.galinhas, 3, 1)); n.pulo = num(h.pulo, 99);
  n.ovos = Array.from({ length: n.galinhas }, (_, i) => num(Array.isArray(h.ovos) ? h.ovos[i] : 0, 1e6));
  if (Array.isArray(h.aves)) n.aves = [...new Set(h.aves.filter((v): v is string => typeof v === 'string'))].slice(0, 30);
  if (h.colheu && typeof h.colheu === 'object') for (const p of PLANTAS) { const q = num((h.colheu as Record<string, unknown>)[p.id], 1e6); if (q) n.colheu[p.id] = q; }
  return n;
}
type Dia = { rel: { d: number; t: number } };
/** Que horas são no jogo, contadas em segundos brincando desde o primeiro dia. */
export const relogioHorta = (e: Dia): number => e.rel.d * 1140 + e.rel.t + 1;
/** Tem alguma coisa pedindo cuidado lá? Para a plaquinha do quintal avisar. */
export const chamaHorta = (e: Dia & { horta: EstadoHorta }, nivel: number): boolean => { const t = relogioHorta(e); if (e.horta.c.every((c) => !c.p)) return true; return e.horta.c.some((c, i) => nivel >= ABRE[i] && c.p && (c.f === 3 || !c.r || t >= c.r)) || e.horta.ovos.some((d) => e.rel.d > d); };
