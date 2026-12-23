/**
 * Fogo do Céu — poder especial ativado com dois toques na tela.
 * Davi invocou o Senhor, que respondeu com fogo do céu (1 Crônicas 21:26).
 * O id continua `chariot` (era a Carruagem de Fogo) para não perder o que já foi salvo.
 */
export const CHARIOT = {
  name: 'Fogo do Céu',
  icon: '🔥',
  reference: '1 Crônicas 21:26',
  /** Cargas com que todo jogador começa. */
  startCharges: 3,
  /** Preço de uma carga na loja. */
  chargeCost: 250,
  /** Limite de cargas guardadas. */
  maxCharges: 99,
  /** Duração (s) sem melhorias e ganho por nível de melhoria. */
  baseDuration: 8,
  perLevel: 1.2,
  /** Preço de cada nível de melhoria de duração (5 níveis: 8 s → 14 s). */
  upgradeCosts: [600, 1200, 2200, 3600, 5500],
  /** Multiplicador de velocidade enquanto ativa. */
  speedMultiplier: 1.5,
  /** Proteção extra (s) depois que o poder acaba, enquanto desacelera. */
  tailProtection: 1.5,
} as const;

export function chariotDuration(level: number): number {
  return Math.round((CHARIOT.baseDuration + CHARIOT.perLevel * level) * 10) / 10;
}

/** Escalas de velocidade de cada dificuldade (o motor usa 1 = Normal por padrão). */
export const DIFFICULTY = {
  crianca: { label: 'Criança', speedScale: 0.82, rampScale: 1.4 },
  normal: { label: 'Normal', speedScale: 1, rampScale: 1 },
} as const;

export type Difficulty = keyof typeof DIFFICULTY;
