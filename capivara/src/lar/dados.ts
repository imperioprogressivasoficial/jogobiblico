/** Onde ela mora: oito casas, cada uma num lugar diferente e com três melhorias. Sem nada de 3D aqui. */
import type { Casa, NomeComodo } from '../dados';

export type Lar = 'cidade' | 'campo' | 'praia' | 'floresta' | 'neve' | 'castelo' | 'mar' | 'lua';
export type Grau = 0 | 1 | 2 | 3;
export interface Moradia {
  id: Lar; nome: string; /** Nível em que abre. */ nivel: number; preco: number; oque: string;
  /** Papel e piso com que ela já vem. */ veste: Partial<Record<NomeComodo, [papel: string, piso: string]>>; cores: [parede: string, telhado: string];
  /** O nome da terceira melhoria, que só esta casa tem. */ especial: string;
  verso: [texto: string, ref: string];
}
export const MORADIAS: Moradia[] = [
  { id: 'cidade', nome: 'Casinha da cidade', nivel: 1, preco: 0, oque: 'Pertinho dos amigos', veste: {}, cores: ['amarela', 'vermelho'], especial: 'Balão', verso: ['Eu e a minha casa serviremos ao Senhor.', 'Josué 24:15'] },
  { id: 'campo', nome: 'Sítio', nivel: 6, preco: 600, oque: 'Cheirinho de mato e de pão', veste: { cozinha: ['xadrez', 'tijolo'], banho: ['t_menta', 'lajota'], quarto: ['flores', 'mel'] }, cores: ['amarela', 'vermelho'], especial: 'Moinho de vento', verso: ['As colinas se vestem de alegria.', 'Salmos 65:12'] },
  { id: 'praia', nome: 'Casa na praia', nivel: 10, preco: 1100, oque: 'O mar na janela do quarto', veste: { cozinha: ['lambri', 'tabua'], banho: ['escamas', 'seixos'], quarto: ['t_ceu', 'tabua'] }, cores: ['branca', 'turquesa'], especial: 'Farolzinho', verso: ['O mar é dele, e ele o fez.', 'Salmos 95:5'] },
  { id: 'floresta', nome: 'Casa na árvore', nivel: 15, preco: 1800, oque: 'Lá no alto, com os passarinhos', veste: { cozinha: ['folhas', 'mel'], banho: ['t_mato', 'grama'], quarto: ['chale', 'chocolate'] }, cores: ['verde', 'marrom'], especial: 'Mirante', verso: ['As aves do céu cantam entre os ramos.', 'Salmos 104:12'] },
  { id: 'neve', nome: 'Chalé da neve', nivel: 21, preco: 2600, oque: 'Frio lá fora, quentinho dentro', veste: { cozinha: ['chale', 'chocolate'], banho: ['tijolobranco', 'cinza'], quarto: ['lambri', 'carpeteazul'] }, cores: ['laranja', 'marrom'], especial: 'Bonecão de neve', verso: ['Ele dá a neve como lã.', 'Salmos 147:16'] },
  { id: 'castelo', nome: 'Castelo', nivel: 30, preco: 4200, oque: 'Torres altas e bandeiras', veste: { cozinha: ['pedra', 'dama'], banho: ['almofada', 'marmore'], quarto: ['almofada', 'carpeterosa'] }, cores: ['lilas', 'roxo'], especial: 'Torre grande', verso: ['O nome do Senhor é uma torre forte.', 'Provérbios 18:10'] },
  { id: 'mar', nome: 'Casa no fundo do mar', nivel: 40, preco: 6000, oque: 'Os peixes dão bom dia', veste: { cozinha: ['escamas', 'seixos'], banho: ['metro', 'ladrilho'], quarto: ['t_azul', 'granilite'] }, cores: ['rosa', 'turquesa'], especial: 'Submarino', verso: ['Eis o mar, grande e vasto.', 'Salmos 104:25'] },
  { id: 'lua', nome: 'Casa na lua', nivel: 50, preco: 8500, oque: 'Dá para ver a Terra inteira', veste: { cozinha: ['t_lilas', 'cinza'], banho: ['nuvens', 'marmore'], quarto: ['estrelas', 'carpeteazul'] }, cores: ['branca', 'azul'], especial: 'Foguete', verso: ['A lua e as estrelas, que o Senhor estabeleceu.', 'Salmos 8:3'] },
];
export const LARES = MORADIAS.map((x) => x.id);
export const moradia = (id: string | undefined): Moradia => MORADIAS.find((x) => x.id === id) ?? MORADIAS[0];

/* ---------- as três melhorias ---------- */
export interface Melhoria { nome: string; foto: string; nivel: number; preco: number }
const dez = (n: number): number => Math.round(n / 10) * 10;
/** A melhoria `n` (1 a 3) desta casa. */
export function melhoria(m: Moradia, n: 1 | 2 | 3): Melhoria {
  const base = m.preco || 420;
  return { nome: ['Flores', 'Luzinhas', m.especial][n - 1], foto: `./lar/m_${n === 3 ? m.id : ['flores', 'luzes'][n - 1]}.webp`, nivel: m.nivel + (m.id === 'cidade' ? [2, 5, 9] : [0, 2, 5])[n - 1], preco: dez(base * [0.25, 0.4, 0.6][n - 1]) };
}
/** Casa melhor descansa mais: as barrinhas gastam mais devagar. */
export const conforto = (c: Casa): number => 1 - 0.04 * (c.grau ?? 0);

/* ---------- o que ela já tem ---------- */
/** As outras casas dela, guardadas do jeitinho que ela deixou. A de agora mora em `e.casa`. */
export type EstadoLar = Partial<Record<Lar, Casa>>;
interface E { casa: Casa; lar: EstadoLar; moedas: number }
export const mora = (c: Casa): Lar => c.lar ?? 'cidade';
export const dela = (e: E, id: Lar): boolean => mora(e.casa) === id || !!e.lar[id];
export const grauDe = (e: E, id: Lar): Grau => ((mora(e.casa) === id ? e.casa.grau : e.lar[id]?.grau) ?? 0) as Grau;
export const quantas = (e: E): number => LARES.filter((x) => dela(e, x)).length;
/** A casa novinha, com o papel e o piso que combinam com o lugar. */
export function nova(id: Lar, tenho: string[] = []): Casa {
  const m = moradia(id), usa = Object.values(m.veste).flat();
  return { modelo: 'casinha', parede: m.cores[0], telhado: m.cores[1], lar: id, grau: 0, tenho: [...new Set([...tenho, ...usa])], comodos: Object.fromEntries(Object.entries(m.veste).map(([k, [parede, piso]]) => [k, { parede, piso }])) };
}
/** Muda de casa: guarda a de agora e abre a outra. Papel e piso comprados vão junto. */
export function muda(e: E, id: Lar): void {
  const de = mora(e.casa); if (de === id) return;
  const vai = e.lar[id] ?? nova(id), tenho = [...new Set([...(e.casa.tenho ?? []), ...(vai.tenho ?? [])])];
  e.lar[de] = e.casa; delete e.lar[id]; e.casa = { ...vai, lar: id, tenho };
}
export function compra(e: E, id: Lar): boolean { const m = moradia(id); if (dela(e, id) || e.moedas < m.preco) return false; e.moedas -= m.preco; e.lar[id] = nova(id); return true; }
export function melhora(e: E): boolean { const g = (e.casa.grau ?? 0) + 1; if (g > 3) return false; const q = melhoria(moradia(e.casa.lar), g as 1 | 2 | 3); if (e.moedas < q.preco) return false; e.moedas -= q.preco; e.casa.grau = g as Grau; return true; }

export function lerLar(v: unknown, le: (x: unknown) => Casa): EstadoLar {
  const r: EstadoLar = {}; if (!v || typeof v !== 'object' || Array.isArray(v)) return r;
  for (const id of LARES) { const x = (v as Record<string, unknown>)[id]; if (x && typeof x === 'object') r[id] = { ...le(x), lar: id }; }
  return r;
}
