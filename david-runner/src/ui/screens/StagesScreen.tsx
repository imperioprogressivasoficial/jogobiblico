import { CAST } from '../../data/cast';
import { STAGES, stageUnlocked } from '../../data/stages';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { TopBar } from '../components/common';
import { UIManager, useProgress } from '../UIManager';

/**
 * Mapa da aventura de Davi: as 7 fases em ordem, ligadas por um caminho.
 * Cada parada mostra o personagem principal daquela parte da história.
 */
export function StagesScreen() {
  useProgress();
  const done = progression.data.stagesCleared;
  // por enquanto só a aventura de Davi; os outros heróis vêm depois
  const list = STAGES.filter((s) => s.journey === 'davi');
  const current = list.find((s) => !done.includes(s.id) && stageUnlocked(s, done));
  return (
    <div className="screen list-screen" data-testid="stages-screen">
      <TopBar title="A aventura de Davi" />
      <div className="scroll-area">
        <div className="journey-map">
          <div className="jm-path" aria-hidden="true" />
          {list.map((s) => {
            const cleared = done.includes(s.id);
            const locked = !stageUnlocked(s, done);
            const isCur = current?.id === s.id;
            return (
              <div key={s.id} className="jm-step">
                <div className="jm-node-wrap">
                  <button
                    type="button"
                    className={`jm-node ${locked ? 'locked' : ''} ${isCur ? 'current' : ''}`}
                    data-testid={`stage-${s.id}`}
                    disabled={locked}
                    aria-label={`Fase ${s.order}: ${s.title}`}
                    onClick={() => {
                      audio.play('buy');
                      UIManager.startStage(s);
                    }}
                  >
                    <img src={CAST[s.cast ?? 'davi']} alt="" />
                  </button>
                  <span className="jm-num">{s.order}</span>
                </div>
                <div className="jm-info">
                  <strong>{s.title}</strong>
                  <small>{s.reference}</small>
                  <span className={`jm-badge ${cleared ? 'done' : isCur ? 'now' : ''}`}>{locked ? '🔒 Bloqueada' : cleared ? '✔ Concluída' : isCur ? '▶ Jogar agora' : 'Jogar de novo'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
