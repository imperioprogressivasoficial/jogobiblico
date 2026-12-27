/** Os joguinhos, na ordem em que aparecem na tela de escolher. Para acrescentar um: crie `src/jogos/<nome>.ts` com um `Jogo`, ponha a foto em `public/jogos/<id>.webp` e junte aqui. */
import { amarelinha } from './amarelinha';
import { chamines } from './chamines';
import { corda } from './corda';
import { corrida } from './corrida';
import { encaixa } from './encaixa';
import { kart } from './kart';
import { laranjas } from './laranjas';
import type { Jogo } from './nucleo';
import { balanca } from './novos/balanca';
import { baloes } from './novos/baloes';
import { boliche } from './novos/boliche';
import { labirinto } from './novos/labirinto';
import { pesca } from './novos/pesca';
import { separa } from './novos/separa';
import { sequencia } from './novos/sequencia';
import { sombras } from './novos/sombras';
import { torre } from './novos/torre';
import { toupeiras } from './novos/toupeiras';
import { varetas } from './varetas';

export const JOGOS: Jogo[] = [encaixa, chamines, corrida, kart, laranjas, corda, amarelinha, varetas,
  baloes, sombras, toupeiras, pesca, separa, labirinto, torre, balanca, sequencia, boliche];
