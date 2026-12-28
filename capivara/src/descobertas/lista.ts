/** O índice do Caderno de descobertas: capítulos e coleções. Os textos e os modelos (colecoes/*.ts) só chegam quando alguém precisa deles. */
import type { Lugar } from '../cenarios';
import type { Capitulo, Colecao } from './kit';

/** [id, nome, quantas] · a ordem e a quantidade ficam guardadas no salvo: só se acrescenta no fim. */
export interface Ficha { id: string; nome: string; /** Uma delas, no meio da frase ("uma borboleta"). */ uma: string; n: number }
export interface Cap { id: string; nome: string; /** Quantas descobertas abrem este capítulo. */ abre: number; cor: string; onde: Lugar[]; l: Ficha[] }
const c = (id: string, nome: string, uma: string, n = 20): Ficha => ({ id, nome, uma, n });
export const CAPS: Cap[] = [
  { id: 'jardim', nome: 'Jardim', abre: 0, cor: '#cfeab4', onde: ['quintal', 'parque', 'horta', 'vila'], l: [c('bor', 'Borboletas', 'uma borboleta'), c('ins', 'Bichinhos', 'um bichinho'), c('flo', 'Flores', 'uma flor'), c('fol', 'Folhas', 'uma folha'), c('cog', 'Cogumelos', 'um cogumelo')] },
  { id: 'mar', nome: 'Mar e rio', abre: 12, cor: '#bfe6f5', onde: ['praia', 'parque', 'banho'], l: [c('con', 'Conchas e amigos da areia', 'uma concha'), c('pei', 'Peixes do mar', 'um peixe do mar'), c('rio', 'Bichos do rio', 'um bicho do rio'), c('bar', 'Barcos', 'um barco'), c('fun', 'Fundo do mar', 'um bicho do fundo do mar')] },
  { id: 'cozinha', nome: 'Cozinha', abre: 0, cor: '#ffdcae', onde: ['cozinha', 'mercado', 'horta', 'shopping'], l: [c('fru', 'Frutas', 'uma fruta'), c('ver', 'Verduras e legumes', 'uma verdura'), c('doc', 'Doces do Brasil', 'um doce'), c('pao', 'Pães do mundo', 'um pão'), c('bah', 'Sabores da Bahia', 'um sabor da Bahia')] },
  { id: 'fe', nome: 'Fé', abre: 0, cor: '#fbe6a2', onde: ['igreja', 'quarto', 'quintal', 'parque'], l: [c('bib', 'Tesouros da Bíblia', 'um tesouro da Bíblia'), c('par', 'Histórias de Jesus', 'uma história de Jesus'), c('pla', 'Plantas da Bíblia', 'uma planta da Bíblia'), c('ani', 'Bichos da Bíblia', 'um bicho da Bíblia'), c('cor', 'Corações do bem', 'um coração do bem')] },
];
export const COLECOES: (Ficha & { cap: Cap })[] = CAPS.flatMap((cap) => cap.l.map((f) => ({ ...f, cap })));
export const TOTAL = COLECOES.reduce((a, f) => a + f.n, 0);
export const colecao = (id: string) => COLECOES.find((f) => f.id === id);

const CHEGA: Record<string, () => Promise<{ default: Capitulo }>> = {
  jardim: () => import('./colecoes/jardim'),
  mar: () => import('./colecoes/mar'),
  cozinha: () => import('./colecoes/cozinha'),
  fe: () => import('./colecoes/fe'),
};
const feitos = new Map<string, Promise<Capitulo>>();
/** As coleções de um capítulo, com textos e modelos. Sem sinal: tenta de novo da próxima vez. */
export function capitulo(id: string): Promise<Capitulo> {
  let p = feitos.get(id);
  if (!p) { p = CHEGA[id]().then((m) => m.default); p.catch(() => feitos.delete(id)); feitos.set(id, p); }
  return p;
}
export const busca = async (id: string): Promise<Colecao> => (await capitulo(colecao(id)!.cap.id))[id];
