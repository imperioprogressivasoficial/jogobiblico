/** Os joguinhos do Príncipe, na ordem em que abrem. Para acrescentar um: um arquivo nesta pasta, a foto em `public/jogos/pr_<id>.webp` e uma linha aqui. */
import type { Jogo } from '../../jogos/nucleo';
import { bolinhaDele } from './bolinha';
import { discoDele } from './disco';
import { ossosDele } from './ossos';
import { petiscosDele } from './petiscos';
import { truquesDele } from './truques';

export const JOGOS_DELE: Jogo[] = [bolinhaDele, discoDele, ossosDele, truquesDele, petiscosDele];
