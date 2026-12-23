import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { audio } from '../../game/AudioManager';
import { progression } from '../../state/ProgressionManager';
import { Btn, CoinIcon, RelicIcon } from '../components/common';
import { UIManager } from '../UIManager';
import logoUrl from '../../assets/logo-universo.webp';

/** Presente de boas-vindas ao criar a conta. */
const WELCOME = { coins: 300, talents: 3 };
const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12];

/** O que o Davi faz em cada tela: [animação, segundos, giro do corpo]. A lista repete. */
type Move = [clip: string, seconds: number, turn?: number];
const ACTS: Move[][] = [
  [['yes', 2.5], ['idle2', 2.5], ['talk', 2.9], ['idle2', 1.5]],
  [['sprint', 2, 0.9], ['ninja_jump', 0.95, 0.9], ['sprint', 1.4, 0.9], ['slide', 1.1, 0.9]],
  [['throw', 1.33], ['idle2', 1.2], ['fold_arms', 2.5]],
  [['talk', 2.9], ['idle2', 4]],
  [['idle2', 3], ['yes', 2.5]],
  [['dance', 6]],
];
const INTRO = [
  { title: 'Este é o Davi!', text: 'Um pastor muito corajoso.' },
  { title: 'Corra, pule e deslize!', text: 'Viva as histórias da Bíblia.' },
  { title: 'Vença gigantes!', text: 'Com fé, você consegue.' },
];
const STEP_NAME = 3;
const STEP_AGE = 4;
const STEP_DONE = 5;

/**
 * Primeira abertura: o Davi se apresenta ao vivo em três telas e a criança diz o nome e a idade.
 * Os dados do responsável ficam para o Painel dos Pais. Aberta de novo pelas configurações,
 * mostra só a apresentação e não mexe na conta.
 */
export function OnboardingScreen() {
  const [replay] = useState(() => !!progression.data.profile);
  const [step, setStep] = useState(0);
  const [taps, setTaps] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const typing = step === STEP_NAME;

  const leave = () => {
    UIManager.showMenuScene();
    UIManager.go('menu', true);
  };

  // cena ao vivo atrás da apresentação
  useEffect(() => {
    UIManager.engine?.showMenu('onboarding');
  }, []);

  // cada tela tem a sua tomada de câmera e a sua sequência de animações
  useEffect(() => {
    const e = UIManager.engine;
    if (!e) return;
    e.cameraCtl.setOnboardingShot(step);
    const acts = ACTS[step];
    let i = 0;
    let timer = 0;
    const run = () => {
      const [clip, seconds, turn = 0] = acts[i % acts.length];
      e.heroTurn = turn;
      e.player.playClip(clip);
      i++;
      timer = window.setTimeout(run, seconds * 1000);
    };
    run();
    return () => clearTimeout(timer);
  }, [step]);

  // o Davi aparece sempre na área livre, acima do painel (e acima do teclado do celular)
  useLayoutEffect(() => {
    const el = panel.current;
    const root = el?.parentElement;
    if (!el || !root) return;
    const fit = () => {
      const vv = window.visualViewport;
      const kb = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
      root.style.setProperty('--kb', `${Math.round(kb)}px`);
      const R = root.getBoundingClientRect();
      const P = el.getBoundingClientRect();
      const cam = UIManager.engine?.cameraCtl;
      if (!cam || !R.height) return;
      if (R.width > R.height) cam.setOnboardingFrame(0, 0.06, (P.left - R.left) / R.width, 0.96);
      else cam.setOnboardingFrame(0, 0.13, 1, (P.top - R.top) / R.height);
    };
    fit();
    const obs = new ResizeObserver(fit);
    obs.observe(el);
    obs.observe(root);
    window.visualViewport?.addEventListener('resize', fit);
    return () => {
      obs.disconnect();
      window.visualViewport?.removeEventListener('resize', fit);
    };
  }, [step]);

  // botão voltar do Android: volta uma tela (depois de criar a conta, não volta mais)
  useEffect(() => {
    if (step < 1 || step === STEP_DONE) return;
    return UIManager.pushBackHandler(() => setStep((s) => Math.max(0, s - 1)));
  }, [step]);

  const canNext = step === STEP_NAME ? name.trim().length >= 2 : step === STEP_AGE ? age > 0 : true;

  const next = () => {
    if (!canNext) {
      audio.play('error');
      return;
    }
    audio.play('ui');
    if (step === STEP_DONE || (replay && step === INTRO.length - 1)) {
      leave();
      return;
    }
    if (step === STEP_AGE) {
      progression.createProfile({ childName: name.trim(), age, gender: 'm', avatar: 'davi', parentEmail: '', pin: '', consent: false });
      progression.grantPack('boas-vindas', WELCOME.coins, WELCOME.talents, true);
      audio.play('victory');
    }
    setStep(step + 1);
  };

  const dots = replay ? INTRO.length : STEP_DONE;
  return (
    <div className={`screen apr ${typing ? 'typing' : ''}`} data-testid="onboarding">
      {/* acesso da equipe escondido: tocar 5 vezes no logo (não aparece para o público) */}
      <div className="apr-top">
        <img className="apr-logo" src={logoUrl} alt="Universo da Fé" data-testid="ob-logo" onClick={() => setTaps((t) => t + 1)} />
      </div>
      <div className="apr-shade" aria-hidden="true" />

      <div className="apr-panel" ref={panel}>
        <div className="apr-body" key={step}>
          {step < INTRO.length && (
            <>
              <h1>{INTRO[step].title}</h1>
              <p>{INTRO[step].text}</p>
            </>
          )}
          {step === STEP_NAME && (
            <>
              <h1>Como você se chama?</h1>
              <input
                className="apr-input"
                data-testid="ob-name"
                maxLength={20}
                autoComplete="off"
                autoCapitalize="words"
                enterKeyHint="next"
                aria-label="Seu nome"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && next()}
              />
            </>
          )}
          {step === STEP_AGE && (
            <>
              <h1>Quantos anos você tem?</h1>
              <div className="apr-ages">
                {AGES.map((a) => (
                  <button
                    key={a}
                    type="button"
                    className={age === a ? 'on' : ''}
                    aria-pressed={age === a}
                    data-testid={`ob-age-${a}`}
                    onClick={() => {
                      audio.play('ui');
                      setAge(a);
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </>
          )}
          {step === STEP_DONE && (
            <>
              <h1>Tudo pronto, {name.trim()}!</h1>
              <p>Um presente para você:</p>
              <div className="apr-gift">
                <span>
                  <CoinIcon size={34} /> {WELCOME.coins}
                </span>
                <span>
                  <RelicIcon size={34} /> {WELCOME.talents}
                </span>
              </div>
            </>
          )}
        </div>

        {step === 0 && taps >= 5 && !replay && (
          <button
            type="button"
            className="apr-quick"
            data-testid="ob-quick"
            onClick={() => {
              audio.play('buy');
              progression.quickTestAccount();
              leave();
            }}
          >
            Acesso rápido (equipe) · PIN 1234
          </button>
        )}

        <div className="apr-nav">
          {step > 0 && step < STEP_DONE && (
            <button
              type="button"
              className="apr-back"
              aria-label="Voltar"
              data-testid="ob-back"
              onClick={() => {
                audio.play('uiBack');
                setStep(step - 1);
              }}
            >
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <Btn variant="gold" size="xl" onClick={next} disabled={!canNext} sfx={null} testId="ob-next" className="apr-next">
            {step === STEP_DONE || (replay && step === INTRO.length - 1) ? 'JOGAR' : 'CONTINUAR'}
          </Btn>
        </div>
        {step < dots ? (
          <div className="apr-dots" aria-hidden="true">
            {Array.from({ length: dots }, (_, i) => (
              <span key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />
            ))}
          </div>
        ) : (
          <small className="apr-parents">Pais: a conta fica em Mais → Painel dos Pais</small>
        )}
      </div>
    </div>
  );
}
