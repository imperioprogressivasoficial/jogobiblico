import { useEffect, useState } from 'react';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { UIManager } from '../UIManager';
import { CAST } from '../../data/cast';

export function SplashScreen() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  // a cena de abertura só começa com as artes já carregadas (senão ela roda "vazia")
  const [artReady, setArtReady] = useState(false);
  useEffect(() => {
    let left = 2;
    const done = () => {
      left -= 1;
      if (left <= 0) setArtReady(true);
    };
    for (const src of [CAST.davi, CAST.golias]) {
      const img = new Image();
      img.onload = done;
      img.onerror = done;
      img.src = src;
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const start = performance.now();
    const tick = () => {
      if (!alive) return;
      const t = Math.min(1, (performance.now() - start) / 1600);
      setProgress(UIManager.engine ? t : Math.min(t, 0.85));
      if (t >= 1 && UIManager.engine) setReady(true);
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {
      alive = false;
    };
  }, []);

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
    <div className={`screen splash intro ${ready && artReady ? 'play' : ''}`} onClick={enter} data-testid="splash">
      <div className="intro-bg" aria-hidden="true" />
      <div className="intro-rays" aria-hidden="true" />
      <div className="intro-flash" aria-hidden="true" />
      <div className="intro-golias" aria-hidden="true">
        <img src={CAST.golias} alt="" />
      </div>
      <div className="intro-davi" aria-hidden="true">
        <img src={CAST.davi} alt="" />
      </div>
      <div className="intro-sparks" aria-hidden="true">
        {SPARKS.map((p, i) => (
          <span key={i} style={{ left: `${p.x}%`, animationDelay: `${p.d}s`, animationDuration: `${p.t}s`, width: p.s, height: p.s }} />
        ))}
      </div>
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-logo">
        <TitleLogo />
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
        <p className="splash-credit">Império Progressivas · v1.0</p>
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

/** Título em letras 3D (face dourada + extrusão), no clima de abertura de jogo. */
function TitleLogo() {
  const T = ({ text, cls }: { text: string; cls: string }) => (
    <span className={`t3d ${cls}`}>
      <span className="t3d-back">{text}</span>
      <span className="t3d-front">{text}</span>
    </span>
  );
  return (
    <div className="title3d" aria-label="Universo da Fé — A aventura de Davi">
      <T text="UNIVERSO" cls="t3d-big" />
      <T text="DA FÉ" cls="t3d-gold" />
      <div className="title3d-ribbon">A AVENTURA DE DAVI</div>
    </div>
  );
}
