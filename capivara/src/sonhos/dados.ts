/** Os sonhos dela: o que cada um precisa para abrir, o céu, a música, e o que fica guardado. */
/** Melhor resultado (1 a 3 estrelas) de cada sonho que ela já teve. */
export type EstadoSonhos = Record<string, number>;
export const lerSonhos = (q: unknown): EstadoSonhos => {
  const r: EstadoSonhos = {};
  if (q && typeof q === 'object' && !Array.isArray(q)) for (const [k, v] of Object.entries(q).slice(0, 60)) if (/^[a-z]{2,14}$/.test(k) && (v === 1 || v === 2 || v === 3)) r[k] = v;
  return r;
};
