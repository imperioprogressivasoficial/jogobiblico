/**
 * Ela não repete sempre a mesma coisa.
 * Cada sorteio é um saquinho: sai um de cada vez, e só depois que todos saíram o saquinho enche de novo (nunca começando pelo último que saiu).
 * O que já saiu fica guardado neste aparelho, então a conversa também muda de um dia para o outro.
 * Uma fala com outras maneiras de dizer tem irmãs em falas.json: `quarto`, `quarto_v2`, `quarto_v3`…
 */
import FALAS from './falas.json';

const GUARDA = 'capivara.falas';
type Saquinho = { r: string[]; u: string; /** Os últimos que saíram: vão para o fundo quando o saquinho enche de novo. */ h?: string[] };
let sacos: Record<string, Saquinho> = {};
try { const d = JSON.parse(localStorage.getItem(GUARDA) ?? '{}'); if (d && typeof d === 'object' && !Array.isArray(d)) sacos = d; } catch { /* começa de novo */ }

/** Sorteia sem repetir. `nome` diz qual saquinho; `todas` é tudo que cabe nele; `serve` pula o que não combina com a hora (fica para depois). */
export function saco<T extends string>(nome: string, todas: readonly T[], serve?: (x: T) => boolean): T {
  { const l = todas.filter((x) => temVoz('capi', x)); if (l.length) todas = l; } // o que ainda não foi gravado espera a vez
  if (todas.length < 2) return todas[0];
  const s = sacos[nome], u = typeof s?.u === 'string' ? s.u : '';
  let r = (Array.isArray(s?.r) ? s.r.filter((x) => todas.includes(x as T)) : []) as T[];
  if (!r.length || (serve && !r.some(serve))) {
    r = [...todas];
    for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; }
    const h = (Array.isArray(s?.h) ? s.h : [u]).filter((x) => todas.includes(x as T)) as T[]; r = [...r.filter((x) => !h.includes(x)), ...h];
  }
  const x = r.splice(Math.max(0, serve ? r.findIndex(serve) : 0), 1)[0];
  const n = Math.min(10, todas.length >> 1), h = [...(Array.isArray(s?.h) ? s.h : u ? [u] : []).filter((y) => y !== x), x].slice(-Math.max(1, n));
  sacos[nome] = { r, u: x, h };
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

/* ---------- o que já aconteceu ---------- */
const FATOS = 'capivara.novidades', LONGE = 10;
/** Cada acontecimento especial (uma visita, um susto, uma brincadeira dela) e o dia em que veio, na ordem. */
let fatos: [string, string][] = [];
try { const d = JSON.parse(localStorage.getItem(FATOS) ?? '[]'); if (Array.isArray(d)) fatos = d.filter((x) => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string').slice(-160); } catch { /* começa de novo */ }
const diaDeHoje = () => new Date().toDateString();
/** Pode acontecer agora? Só volta depois de outros dez diferentes; e, se for coisa grande (`dia`), nunca duas vezes no mesmo dia. */
export function inedito(id: string, dia = true): boolean {
  let i = fatos.length - 1; while (i >= 0 && fatos[i][0] !== id) i--;
  return i < 0 || ((!dia || fatos[i][1] !== diaDeHoje()) && new Set(fatos.slice(i + 1).map((x) => x[0])).size >= LONGE);
}
export function aconteceu(id: string): void {
  fatos.push([id, diaDeHoje()]); if (fatos.length > 160) fatos.splice(0, fatos.length - 160);
  try { localStorage.setItem(FATOS, JSON.stringify(fatos)); } catch { /* sem espaço: vale só nesta visita */ }
}
/** Escolhe um acontecimento que ainda pode vir; nenhum pode, não vem nada (melhor quieto do que repetido). */
export function novidade<T extends string>(todas: readonly T[], dia = true): T | null {
  const l = todas.filter((x) => inedito(x, dia)); if (!l.length) return null;
  const x = l[Math.floor(Math.random() * l.length)]; aconteceu(x);
  return x;
}

/* ---------- conversa solta ---------- */
const chaves = (re: RegExp) => Object.keys(FALAS.capi).filter((k) => re.test(k));
const PAPOS = chaves(/^papo(\d+|_[a-z]+\d+)$/), CARINHOS = chaves(/^carinho\d+$/), COMEU = chaves(/^comeu\d+$/);
/** Um comentário à toa: assunto geral ou do lugar onde ela está. São dezenas, e nenhum volta antes de todos os outros passarem. */
export const papo = (lugar: string): string => saco('papos', PAPOS, (k) => !k.includes('_') || k.replace(/\d+$/, '') === `papo_${lugar}`);
export const carinho = (): string => saco('carinhos', CARINHOS);
export const comeu = (): string => saco('comeu', COMEU);
/** Tira de uma lista sem repetir tão cedo (lista curtinha é sorteio comum, senão a criança adivinha a próxima). */
export function gira<T>(l: readonly T[]): T {
  if (l.length < 6) return l[Math.floor(Math.random() * l.length)];
  return l[+saco(`g_${l.length}_${JSON.stringify([l[0], l.at(-1)]).slice(0, 40)}`, l.map((_, i) => `${i}`))];
}
