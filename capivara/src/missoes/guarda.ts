/** Como as missões grandes ficam guardadas no jogo salvo. */
/** De cada nível: quantas etapas ela já venceu; PAGO quando o prêmio já é dela. */
export type EstadoGrandes = Record<string, number>;
export const PAGO = 9;
export const lerGrandes = (q: unknown): EstadoGrandes => {
  const r: EstadoGrandes = {};
  if (q && typeof q === 'object' && !Array.isArray(q)) for (const [k, v] of Object.entries(q)) { const n = Number(k); if (Number.isInteger(n) && n >= 1 && n <= 100 && Number.isInteger(v) && (v as number) >= 0 && (v as number) <= PAGO) r[k] = v as number; }
  return r;
};
