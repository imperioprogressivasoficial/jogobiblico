import { CHARACTERS } from '../../data/characters';
import { STAGES, stageUnlocked } from '../../data/stages';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { Portrait } from '../art/Portrait';
import { Icon } from '../art/icons';
import { TopBar } from '../components/common';
import { UIManager, useProgress } from '../UIManager';

/** Fases dos heróis: cada um vive a sua história, com um final marcante. */
export function StagesScreen() {
  useProgress();
  const done = progression.data.stagesCleared;
  return (
    <div className="screen list-screen" data-testid="stages-screen">
      <TopBar title="A aventura de Davi" />
      <div className="scroll-area">
        <div className="stages-list">
          {/* por enquanto só a aventura de Davi; os outros heróis vêm depois */}
          {STAGES.filter((s) => s.journey === 'davi').map((s) => {
            const hero = CHARACTERS.find((c) => c.id === s.heroId);
            const cleared = done.includes(s.id);
            const locked = !s.soon && !stageUnlocked(s, done);
            return (
              <button
                key={s.id}
                type="button"
                className={`stage-card ${s.soon || locked ? 'soon' : ''} ${cleared ? 'cleared' : ''}`}
                data-testid={`stage-${s.id}`}
                disabled={s.soon || locked}
                onClick={() => {
                  audio.play('buy');
                  UIManager.startStage(s);
                }}
              >
                <Portrait charId={s.heroId} size={64} className="stage-face" />
                <span className="stage-text">
                  <strong>{s.title}</strong>
                  <small>
                    {s.journey ? `Fase ${s.order} · ` : `${hero?.name} · `}
                    {s.reference}
                  </small>
                </span>
                <span className="stage-state">
                  {s.soon ? 'Em breve' : locked ? <Icon name="lock" size={22} /> : cleared ? <Icon name="check" size={22} /> : <Icon name="play" size={22} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
