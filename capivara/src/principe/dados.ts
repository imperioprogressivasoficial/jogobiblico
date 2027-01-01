/** O que fica guardado do Príncipe: se já veio morar aqui, a coroa e as missões dele no exterior. */
export interface EstadoPrincipe { /** Já mora com ela. */ veio: boolean; /** Já recuperou a coroa. */ coroa: boolean; /** Missões terminadas. */ feitas: string[]; /** Quantas vezes a coroa escapou: a cada uma, o vento fica mais fraco. */ tentou: number; /** Já viu a nave do Leleco no quintal (na chegada ou na visita). */ nave: boolean; /** O papel dele no banheiro: segundos até a próxima vontade, o que tem nele agora, quantas trocas e se acabou de comer. */ papel: { falta: number; sujo: '' | 'xixi' | 'coco'; vezes: number; comeu: boolean }; /** Os pedidos curtos já atendidos (pedidos/lista.ts). */ pedidos: PedidoId[]; /** O chapéu que ele está usando ('' = a coroa). */ chapeu: '' | Lugar }
export const principeNovo = (): EstadoPrincipe => ({ veio: false, coroa: false, feitas: [], tentou: 0, nave: false, papel: { falta: 80, sujo: '', vezes: 0, comeu: false }, pedidos: [], chapeu: '' });
/** Os capítulos da história dele, na ordem. */
export const MISSOES = ['glasgow', 'conserto', 'paris', 'veneza', 'egito', 'toquio', 'islandia', 'novayork', 'australia', 'china', 'oficina', 'castelo'] as const;
export type Missao = (typeof MISSOES)[number];
/** Os lugares que têm pedidos: todos, menos a nave. */
export type Lugar = Exclude<Missao, 'conserto'>;
export type PedidoId = `${Lugar}_${'f' | 'j' | 'g'}`;
const PEDIDO = new RegExp(`^(${MISSOES.filter((x) => x !== 'conserto').join('|')})_[fjg]$`);

function lerPapel(v: unknown): EstadoPrincipe['papel'] { const o = (v && typeof v === 'object' ? v : {}) as Partial<EstadoPrincipe['papel']>, n = (x: unknown, d: number, max: number) => (Number.isFinite(Number(x)) && x !== null && x !== undefined ? Math.min(max, Math.max(0, Number(x))) : d); return { falta: n(o.falta, 80, 900), sujo: o.sujo === 'xixi' || o.sujo === 'coco' ? o.sujo : '', vezes: Math.floor(n(o.vezes, 0, 99999)), comeu: o.comeu === true }; }
export function lerPrincipe(v: unknown): EstadoPrincipe {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<EstadoPrincipe>;
  const feitas = (Array.isArray(o.feitas) ? o.feitas : []).filter((x, i, l) => (MISSOES as readonly string[]).includes(x) && l.indexOf(x) === i);
  const pedidos = [...new Set((Array.isArray(o.pedidos) ? o.pedidos : []).filter((x): x is PedidoId => typeof x === 'string' && PEDIDO.test(x)))], chapeu = typeof o.chapeu === 'string' && ['f', 'j', 'g'].every((l) => pedidos.includes(`${o.chapeu as Lugar}_${l as 'f'}`)) ? (o.chapeu as Lugar) : '';
  return { veio: o.veio === true, coroa: o.coroa === true || feitas.includes('glasgow'), feitas, tentou: Math.min(9, Math.max(0, Math.floor(Number(o.tentou)) || 0)), nave: o.nave === true, papel: lerPapel(o.papel), pedidos, chapeu };
}
/** Ele na lista dos bichinhos de casa. */
export const ficha = () => ({ tipo: 'principe' as const, nome: 'Príncipe', fome: 70, banho: 80, carinho: 70, sono: 80, xp: 0 });
