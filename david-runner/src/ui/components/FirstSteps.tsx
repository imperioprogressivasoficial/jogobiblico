import { useEffect, useState } from 'react';
import type { GameEngine } from '../../game/GameEngine';
import type { GameAction } from '../../game/InputManager';
import { progression } from '../../state/ProgressionManager';

type Step = { text: string; hand?: 'lado' | 'cima' | 'baixo'; did?: GameAction[]; lasts: number };

const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

const steps = (): Step[] => {
  const p = progression.equippedPower;
  return [
    { hand: 'lado', did: ['left', 'right'], lasts: 7, text: isTouch ? 'Deslize o dedo para o lado' : 'Use ← → para trocar de pista' },
    { hand: 'cima', did: ['jump'], lasts: 6, text: isTouch ? 'Para cima: pular!' : 'Seta ↑ ou Espaço: pular!' },
    { hand: 'baixo', did: ['slide'], lasts: 6, text: isTouch ? 'Para baixo: rolar!' : 'Seta ↓: rolar!' },
    { lasts: 3, text: 'Pegue 📜 pergaminhos para ganhar histórias da Bíblia!' },
    { lasts: 4, text: isTouch ? `${p.icon} Toque duas vezes na tela: ${p.name}!` : `${p.icon} Aperte E: ${p.name}!` },
  ];
};

/**
 * Primeiras corridas: a mãozinha mostra o gesto (quem ainda não lê entende) e só passa para o próximo
 * quando a criança faz o movimento. O tempo só conta com o jogo correndo.
 */
export function FirstSteps({ engine, show }: { engine: GameEngine; show: boolean }) {
  const [list] = useState(steps);
  const [at, setAt] = useState(0);
  const step = list[at];

  useEffect(() => {
    if (!step) return;
    let left = step.lasts;
    const tick = window.setInterval(() => {
      if (engine.mode === 'playing' && (left -= 0.2) <= 0) setAt((k) => k + 1);
    }, 200);
    const off = engine.on('move', (a) => {
      if (step.did?.includes(a)) setAt((k) => k + 1);
    });
    return () => {
      clearInterval(tick);
      off();
    };
  }, [engine, step]);

  if (!step || !show) return null;
  return (
    <div key={at} className="game-hint" data-testid="hint">
      {step.hand && isTouch && (
        <span className={`hint-hand ${step.hand}`} aria-hidden="true">
          👆
        </span>
      )}
      {step.text}
    </div>
  );
}
