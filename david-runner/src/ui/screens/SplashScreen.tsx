import { useEffect, useState } from 'react';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { UIManager } from '../UIManager';
import logoUrl from '../../assets/logo-universo.webp?url';

export function SplashScreen() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const start = performance.now();
    const tick = () => {
      if (!alive) return;
      const t = Math.min(1, (performance.now() - start) / 1600);
      setProgress(UIManager.engine?.player.heroReady ? t : Math.min(t, 0.85));
      if (t >= 1 && UIManager.engine && UIManager.engine.player.heroReady) setReady(true);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {
      alive = false;
    };
  }, []);

  // cena 3D ao vivo atrás da abertura: Davi animado e câmera de cinema
  useEffect(() => {
    if (ready) UIManager.engine?.showMenu('title');
  }, [ready]);

  const enter = () => {
    if (!ready) return;
    audio.unlock();
    audio.play('ui');
    UIManager.showMenuScene();
    // primeira abertura: cadastro da conta
    UIManager.go(progression.data.profile ? 'menu' : 'onboarding', true);
  };

  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') enter();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={`screen splash intro ${ready ? 'play live' : ''}`} onClick={enter} data-testid="splash">
      <div className="intro-sky" aria-hidden="true" />
      <div className="intro-clouds" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="intro-flash" aria-hidden="true" />
      <div className="intro-sparks" aria-hidden="true">
        {SPARKS.map((p, i) => (
          <span key={i} style={{ left: `${p.x}%`, animationDelay: `${p.d}s`, animationDuration: `${p.t}s`, width: p.s, height: p.s }} />
        ))}
      </div>
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-logo">
        <img className="intro-logo-img" src={logoUrl} alt="Universo da Fé — A aventura de Davi" />
      </div>
      <div className="splash-bottom intro-bottom">
        {!ready ? (
          <>
            <div className="loading-bar">
              <div className="loading-fill" style={{ width: `${progress * 100}%` }} />
            </div>
            <p className="loading-text">Preparando a jornada…</p>
          </>
        ) : (
          <button type="button" className="btn btn-gold btn-xl tap-to-start" data-testid="tap-to-start">
            JOGAR
          </button>
        )}
      </div>
    </div>
  );
}

/** Faíscas douradas subindo (posição, atraso, duração e tamanho fixos para não mudar a cada render). */
const SPARKS = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 37) % 100,
  d: (i * 0.53) % 6,
  t: 5 + ((i * 7) % 6),
  s: 3 + ((i * 5) % 6),
}));
