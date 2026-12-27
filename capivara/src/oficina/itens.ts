/** O que dá para pôr no veículo, quanto custa e o que cada um já escolheu. Todos os preços da oficina ficam só aqui. */
type Conta = Record<string, unknown>;

export interface Item { id: string; nome: string; /** Em moedas do jogo; 0 é de graça. */ preco: number; /** Cor da pintura ou do aro. */ tom?: string; /** Só cabe em carro, não em bicicleta nem moto. */ carro?: boolean; /** Som da buzina: [gravação, volume, tom, atraso]. */ som?: [string, number, number, number][] }
export type Aba = 'cor' | 'cor2' | 'adesivo' | 'roda' | 'enfeite' | 'buzina';

export const PINTURAS: Item[] = [
  { id: 'vermelho', nome: 'Vermelho', preco: 0, tom: '#e25a48' }, { id: 'amarelo', nome: 'Amarelo', preco: 0, tom: '#f2bd3e' }, { id: 'azul', nome: 'Azul', preco: 0, tom: '#4b86d6' },
  { id: 'verde', nome: 'Verde', preco: 0, tom: '#62ad5c' }, { id: 'rosa', nome: 'Rosa', preco: 0, tom: '#ee86ad' }, { id: 'laranja', nome: 'Laranja', preco: 10, tom: '#f0923a' },
  { id: 'lilas', nome: 'Lilás', preco: 10, tom: '#a184d8' }, { id: 'ceu', nome: 'Céu', preco: 10, tom: '#74c3e4' }, { id: 'creme', nome: 'Creme', preco: 10, tom: '#f3e6cc' },
  { id: 'chocolate', nome: 'Chocolate', preco: 10, tom: '#8a5a3c' }, { id: 'arcoiris', nome: 'Arco-íris', preco: 40 },
];
export const ADESIVOS: Item[] = [
  { id: 'coracao', nome: 'Coração', preco: 0 }, { id: 'estrela', nome: 'Estrela', preco: 0 }, { id: 'flor', nome: 'Flor', preco: 10 }, { id: 'laranja', nome: 'Laranja', preco: 10 },
  { id: 'patinha', nome: 'Patinha', preco: 15 }, { id: 'raio', nome: 'Raio', preco: 15 }, { id: 'bolinhas', nome: 'Bolinhas', preco: 15 }, { id: 'listras', nome: 'Listras', preco: 15 },
];
export const RODAS: Item[] = [
  { id: 'rosa', nome: 'Rosa', preco: 0, tom: '#f08bb0' }, { id: 'azul', nome: 'Azul', preco: 0, tom: '#6db4e6' }, { id: 'dourada', nome: 'Dourada', preco: 20, tom: '#f1b832' },
  { id: 'estrela', nome: 'Estrela', preco: 25, tom: '#5b8fdc' }, { id: 'flor', nome: 'Flor', preco: 25, tom: '#7cc07a' }, { id: 'laranja', nome: 'Laranja', preco: 30, tom: '#f0923a' },
];
export const ENFEITES: Item[] = [
  { id: 'laco', nome: 'Laço', preco: 0 }, { id: 'bandeira', nome: 'Bandeira', preco: 0 }, { id: 'antena', nome: 'Patinho', preco: 20 }, { id: 'flores', nome: 'Flores', preco: 20 },
  { id: 'cilios', nome: 'Cílios', preco: 25 }, { id: 'pisca', nome: 'Luzinhas', preco: 35 }, { id: 'asas', nome: 'Asas', preco: 35 },
  { id: 'malas', nome: 'Malas', preco: 25, carro: true }, { id: 'prancha', nome: 'Prancha', preco: 30, carro: true }, { id: 'aerofolio', nome: 'Aerofólio', preco: 40, carro: true }, { id: 'foguetes', nome: 'Foguetes', preco: 60, carro: true },
];
/** A segunda cor (detalhes) usa as mesmas tintas: quem já tem a lata não paga de novo. */
const DETALHES = PINTURAS.filter((p) => p.tom);
export const BUZINAS: Item[] = [
  { id: 'bibi', nome: 'Bi-bi', preco: 0, som: [['buzina', 0.4, 1.1, 0], ['buzina', 0.4, 1.1, 0.28]] }, { id: 'plim', nome: 'Plim-plim', preco: 0, som: [['sineta', 0.6, 1, 0]] },
  { id: 'guizo', nome: 'Guizo', preco: 10, som: [['guizos', 0.55, 1, 0]] }, { id: 'piu', nome: 'Piu-piu', preco: 10, som: [['../../bichos/piu', 0.5, 1.05, 0], ['../../bichos/piu', 0.45, 1.2, 0.4]] },
  { id: 'miau', nome: 'Miau', preco: 10, som: [['../../bichos/miau', 0.5, 1.1, 0]] }, { id: 'musica', nome: 'Música', preco: 15, som: [['gloc', 0.4, 1, 0], ['gloc', 0.4, 1.26, 0.16], ['gloc', 0.4, 1.5, 0.32], ['gloc', 0.45, 2, 0.48]] },
];
export const ABAS: { id: Aba; nome: string; lista: Item[] }[] = [
  { id: 'cor', nome: 'Cor', lista: PINTURAS }, { id: 'cor2', nome: 'Detalhe', lista: DETALHES }, { id: 'adesivo', nome: 'Adesivo', lista: ADESIVOS }, { id: 'roda', nome: 'Rodas', lista: RODAS }, { id: 'enfeite', nome: 'Enfeites', lista: ENFEITES }, { id: 'buzina', nome: 'Buzina', lista: BUZINAS },
];

/** Como está um veículo; vazio é como veio da loja. */
export interface Deco { cor: string; cor2: string; adesivo: string; roda: string; enfeite: string[]; buzina: string }
/** Guardado em cada perfil: o que já comprou (vale para todos os veículos) e o que cada veículo está usando. */
export interface Oficina { tem: string[]; usa: Record<string, Deco> }
export const lisa = (): Deco => ({ cor: '', cor2: '', adesivo: '', roda: '', enfeite: [], buzina: '' });
export const oficinaNova = (): Oficina => ({ tem: [], usa: {} });
export const chaveDe = (a: Aba, id: string): string => `${a === 'cor2' ? 'cor' : a}_${id}`;
const acha = (a: Aba, id: unknown): Item | undefined => ABAS.find((x) => x.id === a)!.lista.find((i) => i.id === id);
/** É dela: de graça ou já comprado. */
export const eDela = (o: Oficina, a: Aba, i: Item): boolean => !i.preco || o.tem.includes(chaveDe(a, i.id));
export const temDeco = (d?: Deco): d is Deco => !!d && !!(d.cor || d.cor2 || d.adesivo || d.roda || d.enfeite.length);
/** Lê o que estava salvo: o que não existe, veio estragado ou não foi comprado fica de fora. */
export function lerOficina(v: unknown, veiculos: readonly { id: string }[]): Oficina {
  const o = (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Conta, r = oficinaNova();
  if (Array.isArray(o.tem)) r.tem = ABAS.filter((a) => a.id !== 'cor2').flatMap((a) => a.lista.filter((i) => i.preco && (o.tem as unknown[]).includes(chaveDe(a.id, i.id))).map((i) => chaveDe(a.id, i.id)));
  const usa = (o.usa && typeof o.usa === 'object' && !Array.isArray(o.usa) ? o.usa : {}) as Conta;
  for (const { id } of veiculos) {
    const d = usa[id] as Conta | undefined;
    if (!d || typeof d !== 'object' || Array.isArray(d)) continue;
    const um = (a: Aba): string => { const i = acha(a, d[a]); return i && eDela(r, a, i) ? i.id : ''; };
    r.usa[id] = { cor: um('cor'), cor2: um('cor2'), adesivo: um('adesivo'), roda: um('roda'), enfeite: ENFEITES.filter((i) => Array.isArray(d.enfeite) && d.enfeite.includes(i.id) && eDela(r, 'enfeite', i)).map((i) => i.id), buzina: um('buzina') };
  }
  return r;
}
/** A buzina que ela escolheu; sem escolher, a de sempre de cada veículo. */
export const buzinaDe = (o: Oficina, veiculo: string): Item => BUZINAS.find((b) => b.id === o.usa[veiculo]?.buzina) ?? BUZINAS[veiculo === 'bicicleta' ? 1 : 0];
export const toca = (som: { fx(n: string, vol?: number, tom?: number, atraso?: number): void }, b: Item): void => { for (const [n, v, t, a] of b.som ?? []) som.fx(n, v, t, a); };
