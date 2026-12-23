/**
 * Trilha do jogo: gravações reais em domínio público (CC0), sem grave e no mesmo volume.
 * Origem de cada uma e como foram preparadas: docs/MUSICAS.md.
 */
import type { Screen } from '../ui/UIManager';
import lobby from '../assets/musica/lobby.mp3?url';
import pastor from '../assets/musica/pastor.mp3?url';
import uncao from '../assets/musica/uncao.mp3?url';
import palacio from '../assets/musica/palacio.mp3?url';
import recado from '../assets/musica/recado.mp3?url';
import armadura from '../assets/musica/armadura.mp3?url';
import riacho from '../assets/musica/riacho.mp3?url';
import golias from '../assets/musica/golias.mp3?url';
import historia from '../assets/musica/historia.mp3?url';
import vitoria from '../assets/musica/vitoria.mp3?url';

export interface SongDef {
  url: string;
  /** Trecho que repete sem emenda (s). Sem ele, a música toca uma vez só. */
  loop?: [number, number];
  /** Onde começa a tocar (s). */
  start: number;
}

export const SONGS = {
  lobby: { url: lobby, loop: [0.3, 58.0299], start: 0.3 },
  pastor: { url: pastor, loop: [0.3, 65.118], start: 0.3 },
  uncao: { url: uncao, loop: [0.3, 42.0959], start: 0.3 },
  palacio: { url: palacio, loop: [0.3, 50.2514], start: 0.3 },
  recado: { url: recado, loop: [0.3, 56.6077], start: 0.3 },
  armadura: { url: armadura, loop: [0.3539, 54.64], start: 0.3539 },
  riacho: { url: riacho, loop: [0.3, 70.8], start: 0.3 },
  /** Abertura do jogo e luta com Golias (o começo é a entrada triunfal). */
  golias: { url: golias, loop: [19.6, 79.5999], start: 0 },
  historia: { url: historia, loop: [0.2932, 57.9], start: 0.2932 },
  vitoria: { url: vitoria, start: 0 },
} satisfies Record<string, SongDef>;

export type SongName = keyof typeof SONGS;

/** Cada fase da jornada tem a sua música. */
const STAGE_SONG: Record<string, SongName> = {
  'davi-1-pastor': 'pastor',
  'davi-2-uncao': 'uncao',
  'davi-3-harpa': 'palacio',
  'davi-4-recado': 'recado',
  'davi-5-armadura': 'armadura',
  'davi-6-riacho': 'riacho',
  'davi-golias': 'riacho',
};

/** Corrida livre: a música combina com o mapa. */
const MAP_SONG: Record<string, SongName> = {
  vale: 'pastor',
  jerusalem: 'palacio',
  deserto: 'recado',
  egito: 'armadura',
  babilonia: 'uncao',
};

export const songForRun = (mapId: string, stageId?: string): SongName =>
  (stageId && STAGE_SONG[stageId]) || MAP_SONG[mapId] || 'pastor';

const SCREEN_SONG: Partial<Record<Screen, SongName>> = {
  journey: 'historia',
  'mode-quiz': 'historia',
  'mode-memory': 'historia',
  'mode-verse': 'historia',
  'mode-sling': 'recado',
  'mode-gideon': 'riacho',
};

/** Música de cada tela; na abertura e na corrida quem manda é o próprio jogo. */
export const songForScreen = (s: Screen): SongName | null =>
  s === 'splash' || s === 'game' ? null : (SCREEN_SONG[s] ?? 'lobby');
