import { useEffect, useRef, useState } from 'react';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { UIManager } from '../UIManager';
import logoUrl from '../../assets/logo-universo.webp?url';

/** Gestos do Davi enquanto espera o toque em JOGAR: [animação, segundos]. */
const WAITING: [string, number][] = [['yes', 2.5], ['idle2', 5], ['fold_arms', 2.5], ['idle2', 5]];

/** Abertura: carrega, passa o filme do Davi (um toque pula) e mostra o logo com o botão JOGAR. */
export function SplashScreen() {
  const [phase, setPhase] = useState<'loading' | 'film' | 'title'>('loading');
  const [progress, setProgress] = useState(0);
  const start = useRef(0);

  useEffect(() => {
    let raf = 0;
    // onde o aparelho deixa, a abertura já toca com música; senão, ela entra no primeiro toque
    audio.unlock();
    audio.music.preload('golias', 'lobby');
    start.current = performance.now();
    const tick = () => {
      const t = Math.min(1, (performance.now() - start.current) / 900);
      const engine = UIManager.engine;
      if (t < 1 || !engine?.player.heroReady) {
        setProgress(Math.min(t, 0.85));
        raf = requestAnimationFrame(tick);
        return;
      }
      audio.playMusic('golias');
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        engine.showMenu('title');
        setPhase('title');
        return;
      }
      engine.playOpening((e) => {
        if (e === 'hit') {
          audio.play('smash');
          setPhase('title');
        } else audio.play(e === 'throw' ? 'lane' : e);
      });
      setPhase('film');
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // celular muito lento: o filme nunca segura a criança por mais de 8 s
  useEffect(() => {
    if (phase !== 'film') return;
    const timer = window.setTimeout(() => {
      UIManager.engine?.endOpening();
      setPhase('title');
    }, 8000);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'title') return;
    let i = 0;
    let timer = 0;
    const act = () => {
      const [clip, seconds] = WAITING[i++ % WAITING.length];
      UIManager.engine?.player.playClip(clip);
      timer = window.setTimeout(act, seconds * 1000);
    };
    timer = window.setTimeout(act, 700);
    return () => clearTimeout(timer);
  }, [phase]);

  const tap = () => {
    if (phase === 'loading') return;
    audio.unlock();
    if (phase === 'film') {
      UIManager.engine?.endOpening();
      setPhase('title');
      return;
    }
    audio.play('ui');
    UIManager.showMenuScene();
    // primeira abertura: apresentação e cadastro
    UIManager.go(progression.data.profile ? 'menu' : 'onboarding', true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') tap();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={`screen splash abertura ab-${phase}`} onClick={tap} data-testid="splash">
      <div className="ab-load" aria-hidden={phase !== 'loading'}>
        <span className="ab-star" />
        <div className="ab-bar">
          <span style={{ width: `${progress * 100}%` }} />
        </div>
        <p>Preparando a aventura…</p>
      </div>
      {phase === 'title' && (
        <>
          <div className="ab-shade" aria-hidden="true" />
          <div className="ab-flash" aria-hidden="true" />
          <img className="ab-logo" src={logoUrl} alt="Universo da Fé — A aventura de Davi" />
          <button type="button" className="btn btn-gold btn-xl ab-play" data-testid="tap-to-start">
            JOGAR
          </button>
        </>
      )}
    </div>
  );
}
