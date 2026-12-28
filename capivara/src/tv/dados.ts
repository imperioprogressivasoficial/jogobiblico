/** O que a TV guarda no jogo da criança. Sem dependências: `dados.ts` importa daqui. */
export interface EstadoTv { /** As histórias que já viu até o fim. */ viu: string[]; /** Dia da conta de hoje e quantas viu nele. */ dia: string; hoje: number; /** Último dia em que ela chamou para ver TV. */ chamou: string; /** Já ganhou o prêmio de ver todas. */ todas: boolean }
/** Olho de criança também descansa: três histórias por dia. */
export const POR_DIA = 3;
export const tvNova = (): EstadoTv => ({ viu: [], dia: '', hoje: 0, chamou: '', todas: false });
export function lerTv(q: unknown): EstadoTv {
  const v = (q && typeof q === 'object' ? q : {}) as Partial<EstadoTv>, dia = (x: unknown) => (typeof x === 'string' ? x.slice(0, 12) : '');
  return { viu: Array.isArray(v.viu) ? [...new Set(v.viu.filter((x): x is string => typeof x === 'string' && /^[a-z]{2,12}$/.test(x)))].slice(0, 60) : [], dia: dia(v.dia), hoje: Number.isInteger(v.hoje) ? Math.max(0, Math.min(POR_DIA, v.hoje!)) : 0, chamou: dia(v.chamou), todas: v.todas === true };
}
