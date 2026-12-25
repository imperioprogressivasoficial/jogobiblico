/**
 * Qualidade automática: começa no nível certo para o aparelho e lembra o que funcionou,
 * para o celular fraco não engasgar de novo no começo de toda partida.
 */
export type Quality = 'alta' | 'media' | 'baixa';

const KEY = 'davidrunner.qualidade';
const LEVELS: Quality[] = ['baixa', 'media', 'alta'];
/** Depois disto tenta um nível acima: a queda pode ter sido só um dia de bateria fraca. */
const VALID_DAYS = 7;

type Box = Pick<Storage, 'getItem' | 'setItem'>;
const box = (): Box | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** Primeiro palpite, pela memória e pelo processador (quando o navegador conta). */
export function guessQuality(nav: { deviceMemory?: number; hardwareConcurrency?: number }): Quality {
  const mem = nav.deviceMemory ?? 8;
  if (mem <= 1) return 'baixa';
  if (mem <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return 'media';
  return 'alta';
}

export function startQuality(nav: { deviceMemory?: number; hardwareConcurrency?: number }, now = Date.now(), store: Box | null = box()): Quality {
  try {
    const saved = JSON.parse(store?.getItem(KEY) ?? 'null') as { q?: Quality; em?: number } | null;
    const i = LEVELS.indexOf(saved?.q as Quality);
    if (i >= 0) {
      const old = now - (saved!.em ?? 0) > VALID_DAYS * 864e5;
      return LEVELS[old ? Math.min(LEVELS.length - 1, i + 1) : i];
    }
  } catch {
    // registro estragado: usa o palpite
  }
  return guessQuality(nav);
}

/** O jogo precisou baixar: da próxima vez já começa aqui. */
export function rememberQuality(q: Quality, now = Date.now(), store: Box | null = box()): void {
  try {
    store?.setItem(KEY, JSON.stringify({ q, em: now }));
  } catch {
    // sem espaço: só não lembra
  }
}

export const lowerQuality = (q: Quality): Quality => LEVELS[Math.max(0, LEVELS.indexOf(q) - 1)];
