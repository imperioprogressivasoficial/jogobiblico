/** Do que a capibara fica dodói, e o que fica guardado sobre a saúde dela. As regras moram em saude.ts. */
import type { Estado } from './dados';

export type Mal = 'sono' | 'chuva' | 'sol' | 'frio' | 'fome' | 'sede';
export const MALES: Mal[] = ['sono', 'chuva', 'sol', 'frio', 'fome', 'sede'];
/** O que se lê do disco pode vir de um jogo antigo ou estragado. */
export function lerSaude(s: unknown): Estado['saude'] {
  const o = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>, n = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(0, Math.floor(x))) : 0);
  return { mal: MALES.includes(o.mal as Mal) ? (o.mal as Mal) : '', dia: n(o.dia, 1e5), creme: n(o.creme, 40), passou: n(o.passou, 1e5), casaco: n(o.casaco, 1e5), curas: n(o.curas, 1e5) };
}
