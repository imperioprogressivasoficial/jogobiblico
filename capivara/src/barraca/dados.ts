/** A barraquinha dela: o que vende em cada lugar, como cresce e o que fica guardado. Sem 3D, para o começo do jogo não carregar nada a mais. */
import type { Estado } from './../dados';
import { nivel } from './../dados';

export type Onde = 'escola' | 'parque' | 'praia';
export type Produto = 'bolinho' | 'suco' | 'brigadeiro' | 'salada' | 'sanduiche' | 'pipoca' | 'milho' | 'maca' | 'churros' | 'limonada' | 'picole' | 'queijo' | 'coco' | 'acaraje' | 'geladinho';
export interface Ficha { nome: string; varios: string; preco: number; /** Colhido na horta, este ingrediente sai de graça. */ horta?: string[] }
export const PRODUTOS: Record<Produto, Ficha> = {
  bolinho: { nome: 'bolinho', varios: 'bolinhos', preco: 1 }, suco: { nome: 'suco', varios: 'sucos', preco: 1 }, brigadeiro: { nome: 'brigadeiro', varios: 'brigadeiros', preco: 1 },
  salada: { nome: 'salada de frutas', varios: 'saladas de frutas', preco: 2, horta: ['morango', 'melancia'] }, sanduiche: { nome: 'sanduíche', varios: 'sanduíches', preco: 2, horta: ['alface', 'cenoura'] },
  pipoca: { nome: 'pipoca', varios: 'pipocas', preco: 1 }, milho: { nome: 'milho', varios: 'milhos', preco: 1, horta: ['milho'] }, maca: { nome: 'maçã do amor', varios: 'maçãs do amor', preco: 2 }, churros: { nome: 'churros', varios: 'churros', preco: 2 }, limonada: { nome: 'limonada', varios: 'limonadas', preco: 1 },
  picole: { nome: 'picolé', varios: 'picolés', preco: 1 }, geladinho: { nome: 'geladinho', varios: 'geladinhos', preco: 1 }, queijo: { nome: 'queijo coalho', varios: 'queijos', preco: 2 }, coco: { nome: 'água de coco', varios: 'águas de coco', preco: 2 }, acaraje: { nome: 'acarajé', varios: 'acarajés', preco: 3 },
};
/** Do mais simples ao que só aparece com a barraca grande. */
export const VENDE: Record<Onde, Produto[]> = {
  escola: ['bolinho', 'suco', 'salada', 'sanduiche', 'brigadeiro'],
  parque: ['pipoca', 'milho', 'limonada', 'maca', 'churros'],
  praia: ['picole', 'geladinho', 'queijo', 'coco', 'acaraje'],
};
export const LUGAR: Record<Onde, { nome: string; nivel: number }> = { escola: { nome: 'Escola', nivel: 5 }, parque: { nome: 'Parque', nivel: 7 }, praia: { nome: 'Praia', nivel: 9 } };
export const ONDES = Object.keys(LUGAR) as Onde[];
/** Quantos fregueses atendidos fazem a barraca crescer. */
export const CRESCE = [0, 8, 25, 60, 120];
export const TAMANHO = ['Mesinha', 'Barraca', 'Barraca florida', 'Barraca iluminada', 'Carrinho dourado'];
/** Fregueses por venda. */
export const FILA = 5;

export interface EstadoBarraca { /** Fregueses atendidos na vida. */ n: number; /** Moedas ganhas na vida. */ lucro: number; /** Vezes que deu de presente. */ deu: number; dia: string; /** Onde já vendeu hoje. */ hoje: Onde[] }
export const barracaNova = (): EstadoBarraca => ({ n: 0, lucro: 0, deu: 0, dia: '', hoje: [] });
const conta = (v: unknown, max = 99999) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
export function lerBarraca(v: unknown): EstadoBarraca {
  const q = (v && typeof v === 'object' ? v : {}) as Partial<EstadoBarraca>;
  return { n: conta(q.n), lucro: conta(q.lucro), deu: conta(q.deu), dia: typeof q.dia === 'string' ? q.dia.slice(0, 10) : '', hoje: Array.isArray(q.hoje) ? ONDES.filter((o) => (q.hoje as unknown[]).includes(o)) : [] };
}
export const tamanho = (e: Pick<Estado, 'barraca'>): number => CRESCE.filter((x) => e.barraca.n >= x).length - 1;
const dia = () => new Date().toLocaleDateString('pt-BR');
export function deHoje(e: Pick<Estado, 'barraca'>): Onde[] { if (e.barraca.dia !== dia()) { e.barraca.dia = dia(); e.barraca.hoje = []; } return e.barraca.hoje; }
export const abertoEm = (e: Pick<Estado, 'xp'>, o: Onde): boolean => nivel(e.xp) >= LUGAR[o].nivel;
/** Tem lugar aberto onde ela ainda não vendeu hoje? */
export const podeVender = (e: Pick<Estado, 'xp' | 'barraca'>): boolean => ONDES.some((o) => abertoEm(e, o) && !deHoje(e).includes(o));
/** O que está no balcão: começa com dois produtos e ganha um a cada tamanho. */
export const balcao = (o: Onde, t: number): Produto[] => VENDE[o].slice(0, Math.min(5, 2 + t));

/* ---------- o pedido e a conta, do tamanho da criança ---------- */
export type Conta = 'exato' | 'total' | 'troco' | 'monta';
export interface Pedido { itens: [Produto, number][]; total: number; conta: Conta; /** Com quanto o freguês paga. */ pagou: number }
const sorte = (n: number) => Math.floor(Math.random() * n);
/** `idade`: 0 (4 a 6 anos), 1 (7 a 9) ou 2 (10 a 12). `vez`: qual freguês da fila, para começar fácil. */
export function pedido(tem: Produto[], idade: 0 | 1 | 2, t: number, vez: number): Pedido {
  const max = [Math.min(5, 3 + t), Math.min(9, 5 + t), 9][idade];
  for (let i = 0; ; i++) {
    const tipos = Math.min(tem.length, vez === 0 ? 1 : 1 + sorte(Math.min(3, 1 + (t > 0 || idade > 0 ? 1 : 0) + (idade > 0 && t > 1 ? 1 : 0))));
    const l = [...tem].sort(() => Math.random() - 0.5).slice(0, tipos), itens = l.map((p): [Produto, number] => [p, 1 + sorte(vez === 0 ? 2 : tipos > 1 ? 2 : 3)]);
    const total = itens.reduce((a, [p, n]) => a + PRODUTOS[p].preco * n, 0);
    if (total > max && i < 40) continue;
    const c: Conta = idade === 0 ? (t < 1 || vez < 1 ? 'exato' : t > 2 && vez % 2 ? 'troco' : 'total') : idade === 1 ? (vez < 1 ? 'total' : t > 1 && vez % 2 ? 'monta' : vez % 2 || t > 0 ? 'troco' : 'total') : vez < 1 ? 'total' : vez % 2 ? 'monta' : 'troco';
    const nota = [5, 10, 20].find((x) => x > total && (idade < 2 || t < 2 || x >= 10)) ?? 20;
    return { itens, total, conta: c, pagou: c === 'troco' || c === 'monta' ? nota : total };
  }
}
/** Três respostas: a certa e duas que são enganos de verdade (um a mais, um a menos, somou em vez de tirar). */
export function opcoes(certo: number, enganos: number[] = []): number[] {
  const l = [certo];
  for (const x of [...enganos, certo + 1, certo - 1, certo + 2, certo + 3]) if (l.length < 3 && x > 0 && !l.includes(x)) l.push(x);
  return l.sort((a, b) => a - b);
}
