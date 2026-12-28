/** Todos os sonhos. Para criar outro: uma linha aqui, o mundo dele num motor, as falas `so_<id>` e `so_<id>_f` e a foto em public/sonhos. */
import type { Palco, Partida } from '../jogos/nucleo';
import { Corre } from './corre';
import { Salta } from './salta';
import { Sobe } from './sobe';
import { Voa } from './voa';

export interface FichaSonho { id: string; nome: string; /** Nível em que ele pode aparecer. */ abre: number; ceu: string[]; estrelas?: number; /** Quanto do céu cabe na tela de cada vez. */ parte?: number; nevoa: [cor: number, perto: number, longe: number]; musica: string; cria(p: Palco): Partida }
const sobe = (id: 'escada' | 'feijao' | 'lua') => (p: Palco) => new Sobe(p, id);
const voa = (id: 'heroi' | 'planetas' | 'fundo') => (p: Palco) => new Voa(p, id);
const corre = (id: 'mar' | 'vento' | 'gelo' | 'arcoiris') => (p: Palco) => new Corre(p, id);
const salta = (id: 'blocos' | 'celeiro') => (p: Palco) => new Salta(p, id);
export const SONHOS: FichaSonho[] = [
  { id: 'escada', nome: 'A escada do céu', abre: 1, ceu: ['#332a63', '#4d3f8c', '#8566b0', '#d99cb4', '#f8cfa0', '#fff0c8'], estrelas: 120, parte: 0.42, nevoa: [0xd9b0c0, 24, 60], musica: 'igreja', cria: sobe('escada') },
  { id: 'feijao', nome: 'O pé de feijão', abre: 1, ceu: ['#d5eff2', '#a9dcee', '#86c6e8', '#79b4e2', '#a5cdf0', '#f6ead6'], parte: 0.5, nevoa: [0xbfe2f0, 24, 60], musica: 'quintal', cria: sobe('feijao') },
  { id: 'lua', nome: 'Viagem para a lua', abre: 2, ceu: ['#2f4f8c', '#26306e', '#1d2158', '#1a1b4a', '#251f58', '#3a2c70'], estrelas: 190, parte: 0.5, nevoa: [0x26306e, 26, 70], musica: 'quarto', cria: sobe('lua') },
  { id: 'heroi', nome: 'Capa de herói', abre: 1, ceu: ['#8a6a9c', '#c98a92', '#f0b08a', '#f3c79a', '#a98fc4', '#5f6cb0'], nevoa: [0xc99aa8, 24, 56], musica: 'jogo', cria: voa('heroi') },
  { id: 'planetas', nome: 'Passeio dos planetas', abre: 3, ceu: ['#241d55', '#2f2668', '#3d2f7c', '#2b2768', '#1d1c4e', '#171540'], estrelas: 200, nevoa: [0x2b2768, 30, 64], musica: 'jogo', cria: voa('planetas') },
  { id: 'fundo', nome: 'Amiga do mar', abre: 2, ceu: ['#2a86a6', '#3f9fbc', '#4bacc7', '#4bacc7', '#4bacc7', '#a8e2ea'], nevoa: [0x4bacc7, 13, 42], musica: 'praia', cria: voa('fundo') },
  { id: 'vento', nome: 'Corrida do vento', abre: 1, ceu: ['#e4f3ec', '#cfeef4', '#a3daf2', '#7cc3ee', '#69b1e6', '#5ea4de'], nevoa: [0xcfeef4, 24, 58], musica: 'jogo', cria: corre('vento') },
  { id: 'mar', nome: 'O caminho no mar', abre: 1, ceu: ['#c8e4e8', '#f3dcb0', '#f8d29a', '#f2b98c', '#b79ac0', '#7f86c4'], nevoa: [0xf3dcb0, 22, 56], musica: 'igreja', cria: corre('mar') },
  { id: 'gelo', nome: 'Trenó na neve', abre: 2, ceu: ['#7f9fd0', '#6d8cc6', '#4a65a8', '#33498c', '#263672', '#1e2a5e'], estrelas: 170, nevoa: [0x7f9fd0, 24, 58], musica: 'jogo', cria: corre('gelo') },
  { id: 'arcoiris', nome: 'Escorregador de arco-íris', abre: 2, ceu: ['#f7eed8', '#e6eef6', '#bfe0f6', '#9acdf2', '#83bcec', '#78aee4'], nevoa: [0xe6eef6, 24, 58], musica: 'jogo', cria: corre('arcoiris') },
  { id: 'blocos', nome: 'Mundo dos blocos', abre: 1, ceu: ['#d9f0ee', '#bfe5f2', '#9fd4ef', '#86c3ea', '#7ab6e4', '#9cc9ef'], parte: 0.6, nevoa: [0xbfe5f2, 16, 40], musica: 'jogo', cria: salta('blocos') },
  { id: 'celeiro', nome: 'Os celeiros de José', abre: 3, ceu: ['#fbeccb', '#f8dcae', '#f3cfa6', '#e3c3b4', '#b9b7cf', '#8f9fce'], parte: 0.6, nevoa: [0xf6dcb4, 16, 40], musica: 'igreja', cria: salta('celeiro') },
];
