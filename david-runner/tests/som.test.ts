import { describe, expect, it } from 'vitest';
import { softLimit } from '../src/game/AudioManager';

describe('teto do som', () => {
  const curva = softLimit();
  const sai = (x: number) => curva[Math.round(((x / 2 + 1) / 2) * (curva.length - 1))];

  it('som normal passa igual', () => {
    for (const x of [-0.7, -0.25, 0, 0.25, 0.5, 0.7]) expect(sai(x)).toBeCloseTo(x, 2);
  });

  it('pico alto nunca estoura e não vira ao contrário', () => {
    for (const x of [1, 1.07, 1.5, 2]) {
      expect(sai(x)).toBeLessThan(0.98);
      expect(sai(-x)).toBeGreaterThan(-0.98);
    }
    for (let i = 1; i < curva.length; i++) expect(curva[i]).toBeGreaterThanOrEqual(curva[i - 1]);
  });
});
