import { useEffect, useRef, useState } from 'react';
import type { StageStop } from '../../data/stages';
import { audio } from '../../game/AudioManager';
import { Btn } from './common';
import { CAST } from '../../data/cast';
import { speak, stopSpeaking } from '../narrator';

/**
 * Parada da fase: o herói para de correr e conversa com alguém da história.
 * As falas aparecem uma de cada vez (com voz); às vezes há uma escolha que ensina a lição.
 */
export function DialogueStop({ stop, onDone }: { stop: StageStop; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const onChoice = i >= stop.lines.length;

  useEffect(() => {
    if (!onChoice) speak(`${stop.speaker}: ${stop.lines[i]}`);
    else if (stop.choice && picked === null) speak(stop.choice.question);
    return () => stopSpeaking();
  }, [i, onChoice, picked, stop]);

  const next = () => {
    audio.play('ui');
    if (i < stop.lines.length - 1 || (i === stop.lines.length - 1 && stop.choice)) setI(i + 1);
    else onDone();
  };

  return (
    <div className="overlay stop-overlay" data-testid="stage-stop">
      {stop.cast && <img className="stop-cast" src={CAST[stop.cast]} alt="" />}
      <div className="panel stop-panel">
        <div className="stop-who">
          <span className="stop-face" style={{ background: stop.color }}>
            {stop.speaker.charAt(0)}
          </span>
          <strong>{stop.speaker}</strong>
        </div>
        {!onChoice ? (
          <>
            <p className="stop-line">{stop.lines[i]}</p>
            <Btn variant="green" onClick={next} testId="stop-next">
              Continuar ▶
            </Btn>
          </>
        ) : stop.choice && picked === null ? (
          <>
            <p className="stop-line stop-q">{stop.choice.question}</p>
            <div className="stop-options">
              {stop.choice.options.map((o, k) => (
                <button
                  key={o}
                  type="button"
                  className="stop-option"
                  data-testid={`stop-opt-${k}`}
                  onClick={() => {
                    const ok = k === stop.choice!.answer;
                    audio.play(ok ? 'victory' : 'oops');
                    setPicked(k);
                    speak(ok ? stop.choice!.right : stop.choice!.wrong);
                  }}
                >
                  {o}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className={`stop-line ${picked === stop.choice?.answer ? 'stop-right' : 'stop-wrong'}`}>
              {picked === stop.choice?.answer ? stop.choice?.right : stop.choice?.wrong}
            </p>
            <Btn variant="green" onClick={onDone} testId="stop-go">
              Voltar a correr ▶
            </Btn>
          </>
        )}
      </div>
    </div>
  );
}

/** A melodia que nasce quando a criança acerta as cordas (notas em lá maior, calma). */
const MELODY = [69, 73, 76, 81, 78, 76, 73, 69];
const NOTES = MELODY.length;

/** Final "harpa": as cordas acendem e a criança toca a que brilha (1 Samuel 16:23). */
export function HarpGame({ onDone }: { onDone: (hits: number) => void }) {
  const [n, setN] = useState(0);
  const [lit, setLit] = useState(() => Math.floor(Math.random() * 4));
  const hits = useRef(0);
  const [flash, setFlash] = useState<null | 'ok' | 'miss'>(null);

  useEffect(() => {
    speak('Toque na corda que brilhar para acalmar o rei!');
  }, []);
  useEffect(() => {
    if (n >= NOTES) {
      const t = window.setTimeout(() => onDone(hits.current), 1300);
      return () => window.clearTimeout(t);
    }
    // se demorar, a nota passa
    const t = window.setTimeout(() => advance(false), 1700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  function advance(ok: boolean) {
    if (n >= NOTES) return;
    if (ok) hits.current++;
    setFlash(ok ? 'ok' : 'miss');
    setN((v) => v + 1);
    setLit((l) => (l + 1 + Math.floor(Math.random() * 3)) % 4);
  }

  return (
    <div className="overlay harp-overlay" data-testid="harp-game">
      <div className="panel center harp-panel">
        <h2 className="sign-title">Toque a harpa</h2>
        <p className="muted">Toque a corda que brilhar · {Math.min(n, NOTES)}/{NOTES}</p>
        <div className={`harp ${flash ?? ''}`} key={n}>
          {[0, 1, 2, 3].map((k) => (
            <button
              key={k}
              type="button"
              aria-label={`Corda ${k + 1}`}
              data-testid={`harp-${k}`}
              className={`harp-string ${k === lit && n < NOTES ? 'lit' : ''}`}
              onClick={() => {
                const ok = k === lit;
                if (ok) audio.harp(MELODY[Math.min(n, NOTES - 1)]);
                else audio.play('oops');
                advance(ok);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
