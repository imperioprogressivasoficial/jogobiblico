/** Todos os sonhos. Para criar outro: uma linha aqui, o mundo dele num motor, as falas `so_<id>` e `so_<id>_f` e a foto em public/sonhos. */
import type { Palco, Partida } from '../jogos/nucleo';
import { Sobe } from './sobe';

export interface FichaSonho { id: string; nome: string; /** Nível em que ele pode aparecer. */ abre: number; ceu: string[]; estrelas?: number; /** Quanto do céu cabe na tela de cada vez. */ parte?: number; nevoa: [cor: number, perto: number, longe: number]; musica: string; cria(p: Palco): Partida }
const sobe = (id: 'escada' | 'feijao' | 'lua') => (p: Palco) => new Sobe(p, id);
export const SONHOS: FichaSonho[] = [
  { id: 'escada', nome: 'A escada do céu', abre: 1, ceu: ['#332a63', '#4d3f8c', '#8566b0', '#d99cb4', '#f8cfa0', '#fff0c8'], estrelas: 120, parte: 0.42, nevoa: [0xd9b0c0, 24, 60], musica: 'igreja', cria: sobe('escada') },
  { id: 'feijao', nome: 'O pé de feijão', abre: 1, ceu: ['#d5eff2', '#a9dcee', '#86c6e8', '#79b4e2', '#a5cdf0', '#f6ead6'], parte: 0.5, nevoa: [0xbfe2f0, 24, 60], musica: 'quintal', cria: sobe('feijao') },
  { id: 'lua', nome: 'Viagem para a lua', abre: 2, ceu: ['#2f4f8c', '#26306e', '#1d2158', '#1a1b4a', '#251f58', '#3a2c70'], estrelas: 190, parte: 0.5, nevoa: [0x26306e, 26, 70], musica: 'quarto', cria: sobe('lua') },
];
