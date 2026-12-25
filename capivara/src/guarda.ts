/** O porteiro do jogo salvo: o que veio do aparelho pode estar estragado ou mexido. Só passa o que tem o jeito certo. */

const FIGURA = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
const PROIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
/** Tira o que não presta, em qualquer profundidade: números que não são números, textos com marcas de página, listas sem fim. */
export function peneira(v: unknown, fundo = 0): unknown {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  if (typeof v === 'string') return v.startsWith('data:') ? (v.length < 600_000 && FIGURA.test(v) ? v : '') : v.slice(0, 200).replace(/[<>"`&\\]/g, '');
  if (!v || typeof v !== 'object' || fundo > 8) return undefined;
  if (Array.isArray(v)) return v.slice(0, 4000).map((x) => peneira(x, fundo + 1)).filter((x) => x !== undefined);
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(v).slice(0, 2000)) {
    if (PROIBIDAS.has(k) || k.length > 60 || /[<>"'`&\\]/.test(k)) continue;
    const x = peneira((v as Record<string, unknown>)[k], fundo + 1);
    if (x !== undefined) o[k] = x;
  }
  return o;
}
const tipo = (v: unknown) => (Array.isArray(v) ? 'lista' : typeof v);
/** Fica com os campos do mesmo tipo que os do estado novo; o resto volta ao começo. */
export function arruma<T extends object>(padrao: T, veio: unknown): Partial<T> {
  const s = peneira(veio) as Record<string, unknown> | undefined;
  if (!s || Array.isArray(s) || typeof s !== 'object') return {};
  const r: Record<string, unknown> = {};
  for (const k of Object.keys(padrao)) if (k in s && tipo(s[k]) === tipo((padrao as Record<string, unknown>)[k])) r[k] = s[k];
  return r as Partial<T>;
}
export const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const palavras = (l: readonly unknown[]): string[] => [...new Set(l.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 60))];
/** Boas escolhas da educação positiva: [boas, todas] de cada conselho. */
export function lerEscolhas(v: Record<string, unknown>): Record<string, [number, number]> {
  const r: Record<string, [number, number]> = {};
  for (const [k, x] of Object.entries(v).slice(0, 40)) {
    if (!/^[a-z]{2,12}$/.test(k) || !Array.isArray(x) || x.length !== 2 || !x.every((n) => typeof n === 'number' && n >= 0)) continue;
    const t = Math.floor(Math.min(1e6, x[1]));
    if (t) r[k] = [Math.min(t, Math.floor(x[0])), t];
  }
  return r;
}
