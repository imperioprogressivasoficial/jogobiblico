import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BossEvent } from '../src/game/bosses/GoliasBoss';

// o modelo 3D não carrega fora do navegador: aqui só interessa a regra da luta
vi.mock('../src/game/bosses/GoliasModel', () => ({
  GoliasModel: class {
    root = new THREE.Group();
    play() {}
    update() {}
    load() {}
    forehead(v: THREE.Vector3) {
      return v.set(0, 7, -20);
    }
  },
}));
const { GoliasBoss } = await import('../src/game/bosses/GoliasBoss');

const DT = 1 / 60;
afterEach(() => vi.restoreAllMocks());

/** Joga por `seconds`; `lane` escolhe a pista a cada passo (-1 = longe de tudo, não pega pedra). */
function play(boss: InstanceType<typeof GoliasBoss>, seconds: number, lane: (b: InstanceType<typeof GoliasBoss>) => number, until?: BossEvent): BossEvent[] {
  const all: BossEvent[] = [];
  for (let t = 0; t < seconds; t += DT) {
    const ev: BossEvent[] = [];
    boss.update(DT, lane(boss), 0, ev);
    all.push(...ev);
    if (until && ev.includes(until)) break;
  }
  return all;
}

describe('luta com Golias', () => {
  it('continua mandando pedras depois de a criança perder muitas (a fase sempre pode terminar)', () => {
    const boss = new GoliasBoss(new THREE.Scene());
    boss.start('golias');
    expect(play(boss, 90, () => -1)).not.toContain('stone'); // um minuto e meio perdendo todas
    // sempre na pista do meio: ora ou outra as pedras passam por ela
    const ev = play(boss, 180, () => 1, 'ready');
    expect(ev.filter((e) => e === 'stone')).toHaveLength(5);
    expect(boss.phase).toBe('ready');
  });

  it('o riacho também nunca fica sem pedras', () => {
    const boss = new GoliasBoss(new THREE.Scene());
    boss.start('pedras');
    play(boss, 120, () => -1);
    expect(play(boss, 120, () => 1, 'win')).toContain('win');
  });

  it('com as 5 pedras na mão nenhuma lança derruba o Davi antes ou durante o tiro', () => {
    for (let r = 0; r < 12; r++) {
      const boss = new GoliasBoss(new THREE.Scene());
      boss.start('golias');
      play(boss, 240, () => 1, 'ready');
      const depois: BossEvent[] = [];
      for (const lane of [0, 1, 2]) depois.push(...play(boss, 1, () => lane));
      expect(boss.throwStone(0, 0)).toBe(true);
      depois.push(...play(boss, 6, () => 1));
      expect(depois).not.toContain('hit');
      expect(depois.at(-1)).toBe('win');
      expect(boss.active).toBe(false);
    }
  });

  it('não cria geometria nova a cada lança', () => {
    const boss = new GoliasBoss(new THREE.Scene());
    boss.start('golias');
    const novas = vi.spyOn(THREE.BufferGeometry.prototype, 'setIndex');
    play(boss, 60, () => -1);
    expect(novas).not.toHaveBeenCalled();
  });
});
