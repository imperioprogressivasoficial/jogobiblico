/**
 * Ela não repete sempre a mesma coisa.
 * Cada sorteio é um saquinho: sai um de cada vez, e só depois que todos saíram o saquinho enche de novo (nunca começando pelo último que saiu).
 * O que já saiu fica guardado neste aparelho, então a conversa também muda de um dia para o outro.
 * Uma fala com outras maneiras de dizer tem irmãs em falas.json: `quarto`, `quarto_v2`, `quarto_v3`…
 */
import FALAS from './falas.json';

const GUARDA = 'capivara.falas';
type Saquinho = { r: string[]; u: string };
let sacos: Record<string, Saquinho> = {};
try { const d = JSON.parse(localStorage.getItem(GUARDA) ?? '{}'); if (d && typeof d === 'object' && !Array.isArray(d)) sacos = d; } catch { /* começa de novo */ }

/** Sorteia sem repetir. `nome` diz qual saquinho; `todas` é tudo que cabe nele. */
export function saco<T extends string>(nome: string, todas: readonly T[]): T {
  if (todas.length < 2) return todas[0];
  const s = sacos[nome], u = typeof s?.u === 'string' ? s.u : '';
  let r = (Array.isArray(s?.r) ? s.r.filter((x) => todas.includes(x as T)) : []) as T[];
  if (!r.length) {
    r = [...todas];
    for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; }
    if (r[0] === u) r.push(r.shift()!);
  }
  const x = r.shift()!;
  sacos[nome] = { r, u: x };
  try { localStorage.setItem(GUARDA, JSON.stringify(sacos)); } catch { /* sem espaço: vale só nesta visita */ }
  return x;
}

/** Esta fala já foi gravada? O que ainda não tem voz não entra nos sorteios (nos testes, tudo entra). */
const CALADAS = new Set(/[?&]teste/.test(location.search) ? [] : __MUDAS__);
export const temVoz = (quem: string, id: string): boolean => !CALADAS.has(`${quem}_${id}`) && !(quem === 'capi' && CALADAS.has(`capim_${id}`));
const GRUPO: Record<string, string[]> = {};
for (const k of Object.keys(FALAS.capi)) { const b = k.replace(/_v\d+$/, ''); if (b !== k && temVoz('capi', k)) (GRUPO[b] ??= [b]).push(k); }
/** Os testes conferem a fala pelo texto: com `?teste`, só varia se pedir `&varia`. */
const FIXA = /[?&]teste/.test(location.search) && !/[?&]varia/.test(location.search);
/** Outra maneira de dizer a mesma coisa (quem já vem escolhida, com `_v2`, fica como está). */
export const varia = (id: string): string => (GRUPO[id] && !FIXA ? saco(id, GRUPO[id]) : id);
