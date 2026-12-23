import { CHARIOT } from './chariot';

/**
 * PODERES do Davi, que o jogador equipa (uma por vez) e ativa com dois toques
 * na tela, tecla E ou o botão do HUD. Cada uma tem um efeito diferente.
 */
export type PowerId = 'chariot' | 'funda' | 'harpa';

export interface PowerEffects {
  /** Multiplicador de velocidade enquanto ativo. */
  speedMul: number;
  /** Nada bate no herói enquanto ativo. */
  invincible: boolean;
  /** Obstáculos atravessados explodem (dá pontos). */
  smash: boolean;
  /** Atrai os denários. */
  magnet: boolean;
  /** Denários valem o dobro e a pontuação dobra. */
  doubleCoins: boolean;
  /** Uso instantâneo: lança uma pedra que destrói o obstáculo à frente. */
  stone: boolean;
}

export type PowerUnlock = { type: 'free' } | { type: 'story'; storyId: string; storyTitle: string; coins: number };

export interface PowerDef {
  id: PowerId;
  name: string;
  icon: string;
  reference: string;
  quote: string;
  /** O que faz, em linguagem de criança. */
  description: string;
  /** Cor do HUD/efeitos (hex CSS). */
  color: string;
  /** Cor dos efeitos 3D. */
  glow: number;
  kind: 'timed' | 'instant';
  baseDuration: number;
  perLevel: number;
  upgradeCosts: number[];
  chargeCost: number;
  startCharges: number;
  /** Cargas ganhas ao desbloquear. */
  unlockCharges: number;
  unlock: PowerUnlock;
  effects: PowerEffects;
  /** Nome da carga ("carga", "pedra"). */
  chargeName: [string, string];
}

const NONE: PowerEffects = { speedMul: 1, invincible: false, smash: false, magnet: false, doubleCoins: false, stone: false };

export const POWERS: PowerDef[] = [
  {
    id: 'chariot',
    name: CHARIOT.name,
    icon: CHARIOT.icon,
    reference: CHARIOT.reference,
    quote: 'Davi invocou o Senhor, que lhe respondeu com fogo que veio do céu.',
    description: 'Você corre muito mais rápido, fica invencível e atravessa tudo pelo caminho!',
    color: '#ff8a1e',
    glow: 0xff8a1e,
    kind: 'timed',
    baseDuration: CHARIOT.baseDuration,
    perLevel: CHARIOT.perLevel,
    upgradeCosts: [...CHARIOT.upgradeCosts],
    chargeCost: CHARIOT.chargeCost,
    startCharges: CHARIOT.startCharges,
    unlockCharges: 0,
    unlock: { type: 'free' },
    effects: { ...NONE, speedMul: CHARIOT.speedMultiplier, invincible: true, smash: true, magnet: true },
    chargeName: ['carga', 'cargas'],
  },
  {
    id: 'funda',
    name: 'Funda de Davi',
    icon: '🪨',
    reference: '1 Samuel 17:49',
    quote: 'Davi meteu a mão no alforje, tirou dali uma pedra, atirou-a com a funda e feriu o filisteu na testa.',
    description: 'Cada toque duplo lança uma pedra que destrói o obstáculo à sua frente. Mire bem!',
    color: '#8fa3b8',
    glow: 0xcfd9e6,
    kind: 'instant',
    baseDuration: 0,
    perLevel: 0,
    upgradeCosts: [],
    chargeCost: 60,
    startCharges: 5,
    unlockCharges: 0,
    unlock: { type: 'free' },
    effects: { ...NONE, stone: true },
    chargeName: ['pedra', 'pedras'],
  },
  {
    id: 'harpa',
    name: 'Harpa de Davi',
    icon: '🎵',
    reference: '1 Samuel 16:23',
    quote: 'Davi tomava a harpa e a tocava; então Saul sentia alívio e ficava bom.',
    description: 'A música atrai todos os denários e cada um vale o dobro. Pontuação em dobro também!',
    color: '#facc15',
    glow: 0xfde68a,
    kind: 'timed',
    baseDuration: 10,
    perLevel: 1.5,
    upgradeCosts: [500, 1000, 1800, 3000, 4500],
    chargeCost: 200,
    startCharges: 0,
    unlockCharges: 2,
    unlock: { type: 'story', storyId: 'davi-ungido', storyTitle: 'Davi, o pastor escolhido', coins: 1000 },
    effects: { ...NONE, magnet: true, doubleCoins: true },
    chargeName: ['carga', 'cargas'],
  },
];

export const POWER_IDS = POWERS.map((p) => p.id);
export const MAX_CHARGES = CHARIOT.maxCharges;

export function getPower(id: string): PowerDef {
  return POWERS.find((p) => p.id === id) ?? POWERS[0];
}

export function powerDuration(def: PowerDef, level: number): number {
  return Math.round((def.baseDuration + def.perLevel * level) * 10) / 10;
}
