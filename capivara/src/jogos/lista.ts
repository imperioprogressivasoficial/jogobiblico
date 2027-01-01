/** Os joguinhos, na ordem em que aparecem na tela de escolher. Para acrescentar um: crie `src/jogos/<nome>.ts` com um `Jogo`, ponha a foto em `public/jogos/<id>.webp` e junte aqui. */
import { amarelinha } from './amarelinha';
import { chamines } from './chamines';
import { corda } from './corda';
import { corrida } from './corrida';
import { encaixa } from './encaixa';
import { kart } from './kart';
import { laranjas } from './laranjas';
import type { Jogo } from './nucleo';
import { abc } from './novos/abc';
import { abelha } from './novos/abelha';
import { arcaDeNoe } from './novos/arca';
import { argola } from './novos/argola';
import { diferente } from './novos/diferente';
import { espelho } from './novos/espelho';
import { ovelha } from './novos/ovelha';
import { palavra } from './novos/palavra';
import { sapo } from './novos/sapo';
import { sorvete } from './novos/sorvete';
import { tinta } from './novos/tinta';
import { trem } from './novos/trem';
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
import { ordem } from './novos/ordem';
import { vogais } from './novos/vogais';
import { estrelas } from './novos/estrelas';
import { jardim } from './novos/jardim';
import { vagalume } from './novos/vagalume';
import { mana } from './novos/mana';
import { banda } from './novos/banda';
import { coposJogo } from './novos/copos';
import { gol } from './novos/gol';
import { pizza } from './novos/pizza';
import { correio } from './novos/correio';
import { reparte } from './novos/reparte';
import { relogio } from './novos/relogio';
import { mm } from './novos/mm';
import { escondido } from './novos/escondido';
import { liga } from './novos/liga';
import { domino } from './novos/domino';
import { bolo } from './novos/bolo';
import { basquete } from './novos/basquete';
import { sopa } from './novos/sopa';
import { canos } from './novos/canos';
import { latas } from './novos/latas';
import { muro } from './novos/muro';
import { rebate } from './novos/rebate';
import { davi } from './novos/davi';
import { caixotes } from './novos/caixotes';
import { nave } from './novos/nave';
import { bolhas } from './novos/bolhas';
import { varetas } from './varetas';
import { JOGOS_DELE } from '../principe/jogos/lista';

export const JOGOS: Jogo[] = [encaixa, chamines, corrida, kart, laranjas, corda, amarelinha, varetas,
  baloes, sombras, toupeiras, pesca, separa, labirinto, torre, balanca, sequencia, boliche,
  ovelha, abc, diferente, sorvete, trem, tinta, arcaDeNoe, sapo, palavra, espelho, abelha, argola,
  vagalume, estrelas, vogais, jardim, ordem, mana, banda, coposJogo, reparte, pizza, gol, correio, relogio,
  mm, escondido, liga, domino, bolo, basquete, sopa, canos, latas, muro, rebate, davi, caixotes, nave, bolhas,
  ...JOGOS_DELE];
