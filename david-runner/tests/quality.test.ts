import { describe, expect, it } from 'vitest';
import { guessQuality, lowerQuality, rememberQuality, startQuality } from '../src/game/quality';

const caixa = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const DIA = 864e5;

describe('qualidade automática', () => {
  it('começa leve em celular fraco e cheia nos outros', () => {
    expect(guessQuality({ deviceMemory: 1, hardwareConcurrency: 4 })).toBe('baixa');
    expect(guessQuality({ deviceMemory: 2, hardwareConcurrency: 8 })).toBe('media');
    expect(guessQuality({ deviceMemory: 4, hardwareConcurrency: 2 })).toBe('media');
    expect(guessQuality({ deviceMemory: 4, hardwareConcurrency: 8 })).toBe('alta');
    expect(guessQuality({})).toBe('alta'); // iPhone não conta a memória
  });

  it('se o jogo precisou baixar, da próxima vez já começa no nível leve', () => {
    const c = caixa();
    rememberQuality(lowerQuality('alta'), 0, c);
    expect(startQuality({}, DIA, c)).toBe('media');
    rememberQuality(lowerQuality('media'), 0, c);
    expect(startQuality({}, DIA, c)).toBe('baixa');
    expect(lowerQuality('baixa')).toBe('baixa');
  });

  it('depois de uma semana tenta um nível acima, um de cada vez', () => {
    const c = caixa();
    rememberQuality('baixa', 0, c);
    expect(startQuality({}, 8 * DIA, c)).toBe('media');
  });

  it('registro estragado ou sem espaço não derruba o jogo', () => {
    const c = caixa();
    c.setItem('davidrunner.qualidade', '{quebrado');
    expect(startQuality({}, 0, c)).toBe('alta');
    c.setItem('davidrunner.qualidade', '{"q":"turbo"}');
    expect(startQuality({}, 0, c)).toBe('alta');
    expect(() => rememberQuality('media', 0, { getItem: () => null, setItem: () => { throw new Error('cheio'); } })).not.toThrow();
    expect(startQuality({}, 0, null)).toBe('alta');
  });
});
