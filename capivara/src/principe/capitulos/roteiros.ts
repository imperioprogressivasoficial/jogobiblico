/** O que cada capítulo tem de próprio: a cena de antes, o jogo e a cena de depois. Para criar outro: um arquivo aqui do lado, uma linha em `lista.ts` e uma aqui. */
import type { Mesa as MesaJogo, Palco as PalcoJogo, Partida, Fora } from '../../jogos/nucleo';
import type { Nome } from '../../gente/ator';
import type { Palco } from '../../palco';
import type { Missao } from '../dados';
import type { LuluAtor } from '../ator';
import { conserto } from './conserto';
import { egito } from './egito';
import { islandia } from './islandia';
import { novayork } from './novayork';
import { australia } from './australia';
import { casteloDeLata } from './castelo';
import { china } from './china';
import { oficinaDasEstrelas } from './oficina';
import { paris } from './paris';
import { toquio } from './toquio';
import { veneza } from './veneza';

/** A cena montada: o palquinho, o Príncipe e se é a primeira vez. */
export interface Cena { p: Palco; dog: LuluAtor; primeira: boolean }
export interface Roteiro {
  /** Quem mais entra na cena, além dela e do Príncipe. */ elenco?: Nome[];
  musica: string; /** O céu do jogo, feito na hora. */ ceu?(): Fora['ceu']; nevoa?: Fora['nevoa'];
  /** O que precisa chegar antes do jogo. */ prepara?(m: MesaJogo): Promise<unknown>;
  cria(p: PalcoJogo): Partida;
  antes?(c: Cena): Promise<void>; depois?(c: Cena): Promise<void>;
}
export const ROTEIROS: Partial<Record<Missao, Roteiro>> = { conserto, paris, veneza, egito, toquio, islandia, novayork, australia, china, oficina: oficinaDasEstrelas, castelo: casteloDeLata };
