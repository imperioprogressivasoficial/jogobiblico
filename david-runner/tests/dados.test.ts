import { describe, expect, it } from 'vitest';
import { STORY } from '../src/data/story';
import { MAPS } from '../src/data/maps';
import { STAGES, nextStage, stageUnlocked } from '../src/data/stages';
import { POWERS } from '../src/data/powers';
import { ACHIEVEMENTS, MISSION_POOL } from '../src/data/progression';
import { MODES } from '../src/data/modes';

const dup = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i);

describe('integridade dos dados', () => {
  it('histórias: ids únicos, números em sequência, mapa existente, quiz válido', () => {
    expect(dup(STORY.map((s) => s.id))).toEqual([]);
    STORY.forEach((s, i) => {
      expect(s.number, s.id).toBe(i + 1);
      expect(MAPS.some((m) => m.id === s.mapId), `${s.id} mapa ${s.mapId}`).toBe(true);
      expect(s.pages.length, s.id).toBeGreaterThan(0);
      expect(s.pages.every((p) => p.trim().length > 0), s.id).toBe(true);
      expect(s.quiz.options.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.quiz.answer, s.id).toBeGreaterThanOrEqual(0);
      expect(s.quiz.answer, s.id).toBeLessThan(s.quiz.options.length);
      expect(new Set(s.quiz.options).size, `${s.id} opções repetidas`).toBe(s.quiz.options.length);
    });
  });
  it('poderes, mapas, conquistas, missões e modos sem ids repetidos', () => {
    expect(dup(POWERS.map((p) => p.id))).toEqual([]);
    expect(dup(MAPS.map((m) => m.id))).toEqual([]);
    expect(dup(ACHIEVEMENTS.map((a) => a.id))).toEqual([]);
    expect(dup(MISSION_POOL.map((m) => m.id))).toEqual([]);
    expect(dup(MODES.map((m) => m.id))).toEqual([]);
  });
  it('poderes desbloqueados por história apontam para uma história que existe', () => {
    for (const p of POWERS) if (p.unlock.type === 'story') expect(STORY.some((s) => s.id === (p.unlock as { storyId: string }).storyId), p.id).toBe(true);
  });
  it('mapas que desbloqueiam por distância dependem de um mapa que existe', () => {
    for (const m of MAPS) if (m.unlock.type === 'distanceIn') expect(MAPS.some((x) => x.id === (m.unlock as { map: string }).map), m.id).toBe(true);
  });
  it('fases de Davi: 7, em ordem, uma abre a outra, mapa existente', () => {
    expect(dup(STAGES.map((s) => s.id))).toEqual([]);
    expect(STAGES.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    STAGES.forEach((s, i) => {
      expect(MAPS.some((m) => m.id === s.mapId), s.id).toBe(true);
      expect(stageUnlocked(s, []), s.id).toBe(i === 0);
      expect(nextStage(s)?.id).toBe(STAGES[i + 1]?.id);
    });
  });
});
