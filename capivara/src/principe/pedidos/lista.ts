/** Os 33 pedidos do Príncipe: três por lugar, um de cada jeito. Abrem quando o capítulo do lugar termina, um depois do outro; os três prontos dão o carimbo do passaporte e a lembrança. */
import type { PedidoId, Lugar } from '../dados';

export type Letra = 'f' | 'j' | 'g';
export interface PedidoDele { id: PedidoId; onde: Lugar; letra: Letra; nome: string; /** O que aparece embaixo do nome. */ como: string; premio: number }
interface Linha { curto: string; lembranca: string; chapeu: string; f: string; j: string; g: string }
/** Na ordem dos capítulos. */
export const ONDE: Record<Lugar, Linha> = {
  glasgow: { curto: 'Glasgow', lembranca: 'Gaita de fole', chapeu: 'Boina escocesa', f: 'O sininho da vaquinha', j: 'As meias de lã', g: 'Os bezerrinhos perdidos' },
  paris: { curto: 'Paris', lembranca: 'Torre dourada', chapeu: 'Boina de pintor', f: 'O pincel da gatinha', j: 'Os croissants do café', g: 'Os gatinhos passeadores' },
  veneza: { curto: 'Veneza', lembranca: 'Gôndola pequena', chapeu: 'Chapéu de palha', f: 'A máscara da festa', j: 'Os chapéus no vento', g: 'Os patinhos fora da fila' },
  egito: { curto: 'Egito', lembranca: 'Pirâmide de ouro', chapeu: 'Gorro do deserto', f: 'O medalhão na areia', j: 'As tâmaras do deserto', g: 'Os camelinhos perdidos' },
  toquio: { curto: 'Tóquio', lembranca: 'Boneco da sorte', chapeu: 'Faixa da festa', f: 'As baquetas do tambor', j: 'Os leques voadores', g: 'Os guaxinins na feira' },
  islandia: { curto: 'Islândia', lembranca: 'Barco de madeira', chapeu: 'Gorro de lã', f: 'A luva no gelo', j: 'Os peixinhos do almoço', g: 'Os filhotes com frio' },
  novayork: { curto: 'Nova York', lembranca: 'Táxi amarelo', chapeu: 'Boné da estrela', f: 'A bolota esquecida', j: 'As cartas do correio', g: 'Os esquilinhos do terraço' },
  australia: { curto: 'Austrália', lembranca: 'Teatro das velas', chapeu: 'Chapéu de aventura', f: 'O bumerangue que não voltou', j: 'As folhas do lanche', g: 'Os coalinhas perdidos' },
  china: { curto: 'China', lembranca: 'Torre vermelha', chapeu: 'Chapéu de bambu', f: 'A xícara do chá', j: 'As lanterninhas soltas', g: 'Os pandinhas brincalhões' },
  oficina: { curto: 'Estrelas', lembranca: 'Luneta dourada', chapeu: 'Cartola de mágico', f: 'A engrenagem sumida', j: 'As estrelinhas fujonas', g: 'As estrelas com medo' },
  castelo: { curto: 'Castelo', lembranca: 'Chave de corda', chapeu: 'Laço de robô', f: 'O parafuso do robô', j: 'As molas puladoras', g: 'Os robôs nas torres' },
};
export const LUGARES_LISTA = Object.keys(ONDE) as Lugar[];
const COMO: Record<Letra, string> = { f: 'Farejar e achar', j: 'Correr e juntar', g: 'Guiar até em casa' };
/** A ordem muda de lugar para lugar, para não começar sempre igual. */
const ORDEM: Letra[][] = [['f', 'g', 'j'], ['g', 'j', 'f'], ['j', 'f', 'g']];
export const PEDIDOS: readonly PedidoDele[] = LUGARES_LISTA.flatMap((onde, i) => ORDEM[i % 3].map((letra, k) => ({ id: `${onde}_${letra}` as PedidoId, onde, letra, nome: ONDE[onde][letra], como: COMO[letra], premio: 60 + i * 20 + k * 20 })));
export const doLugar = (q: Lugar) => PEDIDOS.filter((x) => x.onde === q);
export const completo = (q: Lugar, feitos: readonly string[]): boolean => doLugar(q).every((x) => feitos.includes(x.id));
/** O quadrinho dentro da tira de figuras do lugar: o que sumiu, o que voou, o filhote, a lembrança, o retrato da mamãe e o chapéu. */
export const FIGURA = { f: 0, j: 1, g: 2, lembranca: 3, mae: 4, chapeu: 5 } as const;
export const figura = (q: Lugar, k: keyof typeof FIGURA, classe = ''): string => `<i class="pd-fig ${classe}" style="background-image:url(./principe/pedidos/${q}.webp);--k:${FIGURA[k]}"></i>`;
