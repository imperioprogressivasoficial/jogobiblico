/** Os joguinhos do Príncipe, na ordem em que abrem. Para acrescentar um: um arquivo nesta pasta, a foto em `public/jogos/pr_<id>.webp` e uma linha aqui. */
import type { Jogo } from '../../jogos/nucleo';
import { bolinhaDele } from './bolinha';
import { caboDele } from './cabo';
import { cheiroDele } from './cheiro';
import { discoDele } from './disco';
import { fotoDele } from './foto';
import { ossosDele } from './ossos';
import { pastorDele } from './pastor';
import { petiscosDele } from './petiscos';
import { pistaDele } from './pista';
import { silabasDele } from './silabas';
import { truquesDele } from './truques';

export const JOGOS_DELE: Jogo[] = [bolinhaDele, discoDele, ossosDele, truquesDele, petiscosDele, pistaDele, cheiroDele, caboDele, silabasDele, fotoDele, pastorDele];
