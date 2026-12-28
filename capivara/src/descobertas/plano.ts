/** O que já foi achado e o que está escondido hoje. Todo dia tem um punhado novo, cada um num lugar e de um jeito diferente. */
import type { Lugar } from '../cenarios';
import { CAPS, COLECOES, colecao, type Cap, type Ficha } from './lista';

export interface Escondida { c: string; i: number; l: Lugar; j: string }
export interface Caderno { /** Coleção → quais números dela já foram achados (um bit para cada). */ c: Record<string, number>; dia: string; hoje: Escondida[]; /** Quantas estavam escondidas hoje cedo. */ n: number }
export const cadernoNovo = (): Caderno => ({ c: {}, dia: '', hoje: [], n: 0 });
export const NO_CHAO = ['ovo', 'monte', 'caixa', 'folhas', 'concha', 'vaso', 'pedra', 'caracol', 'saco', 'bau', 'cogumelo'] as const;
export const NO_AR = ['balao', 'bolha', 'nuvem', 'paraquedas', 'aviao', 'estrela'] as const;
const JEITOS: string[] = [...NO_CHAO, ...NO_AR];

const bits = (n: number): number => { let q = 0; for (let x = n >>> 0; x; x &= x - 1) q++; return q; };
export const achadas = (d: Caderno, id: string): number => bits(d.c[id] ?? 0);
export const tem = (d: Caderno, id: string, i: number): boolean => !!((d.c[id] ?? 0) & (1 << i));
export const total = (d: Caderno): number => COLECOES.reduce((a, f) => a + achadas(d, f.id), 0);
export const completa = (d: Caderno, f: Ficha): boolean => achadas(d, f.id) >= f.n;
export const abertos = (d: Caderno, q = total(d)): Cap[] => CAPS.filter((c) => q >= c.abre);

const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
/** Lê do salvo só o que faz sentido. */
export function lerCaderno(v: unknown, lugares: readonly string[]): Caderno {
  const o = objeto(v), c: Record<string, number> = {}, g = objeto(o.c);
  for (const f of COLECOES) { const q = Number(g[f.id]); if (Number.isInteger(q) && q > 0) c[f.id] = q & (2 ** f.n - 1); }
  const hoje = (Array.isArray(o.hoje) ? o.hoje : []).map(objeto).filter((h) => { const f = colecao(String(h.c)); return !!f && Number.isInteger(h.i) && (h.i as number) >= 0 && (h.i as number) < f.n && lugares.includes(String(h.l)) && JEITOS.includes(String(h.j)); }).slice(0, 14) as unknown as Escondida[];
  return { c, dia: typeof o.dia === 'string' ? o.dia.slice(0, 12) : '', hoje: hoje.map(({ c: a, i, l, j }) => ({ c: a, i, l, j })), n: Math.min(14, Math.max(0, Math.floor(Number(o.n) || 0))) };
}
const embaralha = <T>(l: readonly T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; } return r; };
const CASA: Lugar[] = ['quintal', 'cozinha', 'quarto', 'banho'];
/** Esconde o punhado do dia. `aberto`: os lugares aonde ela já pode ir. */
export function planeja(d: Caderno, dia: string, aberto: readonly Lugar[]): void {
  if (d.dia === dia) return;
  const q = total(d), caps = abertos(d, q), n = q ? Math.min(10, 7 + Math.floor(q / 25)) : 6;
  const casa = embaralha(CASA.filter((l) => aberto.includes(l))), rua = embaralha(aberto.filter((l) => !CASA.includes(l)));
  // perto de casa sempre tem algumas; o resto espalha pelos lugares da cidade
  const vez: Lugar[] = [...casa.slice(0, 4), ...rua.slice(0, 6), ...embaralha([...casa, ...rua])].slice(0, 30), jeitos = embaralha(JEITOS), saiu: Record<string, number> = {}, hoje: Escondida[] = [];
  for (const l of vez) {
    if (hoje.length >= n) break;
    if (hoje.filter((h) => h.l === l).length > 1) continue;
    const serve = (cs: Cap[]) => cs.flatMap((c) => c.l).filter((f) => !completa(d, f) && (saiu[f.id] ?? 0) < 2 && achadas(d, f.id) + (saiu[f.id] ?? 0) < f.n);
    let fs = serve(caps.filter((c) => c.onde.includes(l))); if (!fs.length) fs = serve(caps); if (!fs.length) break;
    // a coleção que já começou aparece mais: dá gosto de completar
    const f = embaralha(fs.flatMap((x) => (achadas(d, x.id) ? [x, x] : [x])))[0], livres = Array.from({ length: f.n }, (_, i) => i).filter((i) => !tem(d, f.id, i) && !hoje.some((h) => h.c === f.id && h.i === i));
    hoje.push({ c: f.id, i: livres[Math.floor(Math.random() * livres.length)], l, j: jeitos[hoje.length % jeitos.length] }); saiu[f.id] = (saiu[f.id] ?? 0) + 1;
  }
  d.dia = dia; d.hoje = hoje; d.n = hoje.length;
}
/** Guardou no caderno. Devolve se a coleção ficou completa agora. */
export function guarda(d: Caderno, h: Escondida): boolean {
  const f = colecao(h.c)!, antes = completa(d, f);
  d.c[h.c] = (d.c[h.c] ?? 0) | (1 << h.i); d.hoje = d.hoje.filter((x) => x !== h && !(x.c === h.c && x.i === h.i));
  return !antes && completa(d, f);
}
