import * as THREE from 'three';
import { MAX_SPEED, START_SPEED } from './config';

export type CameraMode = 'follow' | 'menu' | 'showcase' | 'crash' | 'title' | 'onboarding';

const FOLLOW_OFFSET = new THREE.Vector3(0, 2.75, 4.6);
const FOLLOW_LOOK = new THREE.Vector3(0, 0.95, -8);
const MENU_POS = new THREE.Vector3(2.2, 2.2, -5.7);
const MENU_LOOK = new THREE.Vector3(-0.5, 1.8, 0);
const SHOWCASE_POS = new THREE.Vector3(0.6, 1.4, -5.3);
const SHOWCASE_LOOK = new THREE.Vector3(0.1, 0.45, 0);

/** Duração (s) das transições entre modos. */
const TRANSITION: Record<CameraMode, number> = { follow: 1.05, menu: 1.1, showcase: 0.9, crash: 0.45, title: 1.4, onboarding: 1.15 };

/**
 * Tomadas da apresentação (modo 'onboarding'), uma por tela, sempre em volta do herói:
 * az = giro em volta dele a partir da frente (graus), el = altura do olhar da câmera (graus; negativo = de baixo),
 * cy = altura do centro do enquadramento, h/w = altura e largura (m) que precisam caber na área livre da tela.
 */
const ONBOARD_SHOTS = [
  { az: 26, el: 5, cy: 0.86, h: 2.1, w: 1.5 }, // "Este é o Davi": retrato de corpo inteiro
  { az: 44, el: 4, cy: 1.02, h: 2.75, w: 2.5 }, // corre, pula e desliza: mais de lado e mais aberto
  { az: -24, el: -5, cy: 0.92, h: 2.25, w: 1.9 }, // "vence gigantes": de baixo, contra o céu
  { az: 14, el: 5, cy: 0.86, h: 2.05, w: 1.5 }, // nome
  { az: -16, el: 5, cy: 0.86, h: 2.05, w: 1.5 }, // idade
  { az: 4, el: 3, cy: 0.9, h: 2.2, w: 1.7 }, // tudo pronto: de frente, comemorando
] as const;
/** Abertura extra (graus) na velocidade máxima. */
const SPEED_FOV = 8;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Câmera em terceira pessoa: transições em arco (com aceleração suave) entre
 * menu, vitrine e corrida, FOV que abre com a velocidade, balanço leve da
 * corrida, impacto amortecido na aterrissagem e tremor nas colisões.
 */
export class CameraController {
  readonly camera: THREE.PerspectiveCamera;
  mode: CameraMode = 'menu';
  private pos = new THREE.Vector3().copy(MENU_POS);
  private look = new THREE.Vector3().copy(MENU_LOOK);
  private shake = 0;
  private aspect = 1;
  // transição em arco
  private trans = 1;
  private transDur = 1;
  private fromPos = new THREE.Vector3();
  private fromLook = new THREE.Vector3();
  // FOV
  private fov = 60;
  private baseFov = 60;
  private speedK = 0;
  /** Poder ligado (0..1): a lente abre um pouco mais, dando sensação de velocidade. */
  boost = 0;
  // balanço e aterrissagem
  private landOffset = 0;
  private landVel = 0;
  private prevPy = 0;
  private fallSpeed = 0;
  // vetores reaproveitados (nada de alocação por quadro)
  private tp = new THREE.Vector3();
  private tl = new THREE.Vector3();
  private pivot = new THREE.Vector3();
  private tmp = new THREE.Vector3();
  // molas da câmera (seguimento com inércia, como um operador de verdade)
  private posVel = new THREE.Vector3();
  private lookVel = new THREE.Vector3();
  private bank = 0;
  private time = 0;
  private shakeSeed = Math.random() * 100;
  // apresentação (onboarding): tomada atual e a área livre da tela (0..1) onde o herói deve aparecer
  private obShot = 0;
  private obFrame = { x0: 0, y0: 0.14, x1: 1, y1: 0.58 };
  /** Filme da abertura: a cena escolhe a posição da câmera a cada quadro. */
  private filming = false;
  private right = new THREE.Vector3();
  private up = new THREE.Vector3();

  constructor() {
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 900);
    this.camera.position.copy(this.pos);
  }

  resize(w: number, h: number): void {
    this.aspect = w / h;
    this.camera.aspect = this.aspect;
    this.baseFov = this.fovFor(this.mode);
    if (this.trans >= 1) this.fov = this.runFov();
    this.applyFov();
  }

  /** FOV vertical do modo: em retrato abre para que as três pistas caibam na tela. */
  private fovFor(mode: CameraMode): number {
    const run = mode === 'follow' || mode === 'crash';
    const hHalf = THREE.MathUtils.degToRad(run ? 31 : 24);
    const v = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hHalf) / this.aspect));
    // apresentação: lente mais fechada (retrato do herói, sem distorcer o corpo)
    if (mode === 'onboarding' || mode === 'title') return THREE.MathUtils.clamp(v, 36, mode === 'title' ? 46 : 50);
    return THREE.MathUtils.clamp(v, run ? 58 : 45, run ? 82 : 72);
  }

  /** FOV alvo: o do modo + abertura pela velocidade (limitada para não distorcer em retrato). */
  private runFov(): number {
    return Math.min(this.baseFov + this.speedK * SPEED_FOV + this.boost * 6, Math.max(this.baseFov, 90));
  }

  private applyFov(): void {
    if (Math.abs(this.camera.fov - this.fov) < 0.01 && this.camera.aspect === this.aspect) return;
    this.camera.fov = this.fov;
    this.camera.updateProjectionMatrix();
  }

  setMode(mode: CameraMode, instant = false): void {
    const changed = mode !== this.mode;
    this.mode = mode;
    this.baseFov = this.fovFor(mode);
    if (instant) {
      this.targets(0, 0);
      this.pos.copy(this.tp);
      this.look.copy(this.tl);
      this.posVel.set(0, 0, 0);
      this.lookVel.set(0, 0, 0);
      this.fov = this.baseFov;
      this.trans = 1;
      this.applyFov();
      return;
    }
    if (!changed && this.trans >= 1 && mode !== 'follow') return;
    this.fromPos.copy(this.pos);
    this.fromLook.copy(this.look);
    this.transDur = TRANSITION[mode];
    this.trans = 0;
  }

  /** Apresentação: troca a tomada (uma por tela), com a mesma transição em arco dos modos. */
  setOnboardingShot(i: number): void {
    const shot = THREE.MathUtils.clamp(Math.floor(i), 0, ONBOARD_SHOTS.length - 1);
    if (shot === this.obShot) return;
    this.obShot = shot;
    if (this.mode !== 'onboarding') return;
    this.fromPos.copy(this.pos);
    this.fromLook.copy(this.look);
    this.transDur = TRANSITION.onboarding;
    this.trans = 0;
  }

  /**
   * Apresentação: área livre da tela (frações 0..1, a partir do canto de cima à esquerda) onde o
   * herói deve aparecer — o resto está coberto pelo painel de texto e botões (ou pelo teclado).
   */
  setOnboardingFrame(x0: number, y0: number, x1: number, y1: number): void {
    const c = THREE.MathUtils.clamp;
    const f = this.obFrame;
    f.x0 = c(x0, 0, 0.8);
    f.y0 = c(y0, 0, 0.8);
    f.x1 = c(x1, f.x0 + 0.2, 1);
    f.y1 = c(y1, f.y0 + 0.2, 1);
  }

  /** Abertura: câmera exatamente aqui neste quadro. */
  film(pos: THREE.Vector3, look: THREE.Vector3, fov: number): void {
    this.filming = true;
    this.pos.copy(pos);
    this.look.copy(look);
    this.fov = fov;
  }

  /** Fim da abertura: vai suavemente para a tomada do modo atual, ou corta (filme pulado no meio). */
  endFilm(cut: boolean): void {
    if (!this.filming) return;
    this.filming = false;
    this.posVel.set(0, 0, 0);
    this.lookVel.set(0, 0, 0);
    this.fromPos.copy(this.pos);
    this.fromLook.copy(this.look);
    this.transDur = cut ? 0.01 : 1.3;
    this.trans = 0;
  }

  /** Avança o tempo da câmera sem renderizar (usado pela simulação acelerada). */
  advance(seconds: number, px: number, py: number): void {
    if (seconds <= 0) return;
    this.trans = Math.min(1, this.trans + seconds / this.transDur);
    if (this.trans >= 1) {
      this.targets(px, py);
      this.pos.copy(this.tp);
      this.look.copy(this.tl);
      this.posVel.set(0, 0, 0);
      this.lookVel.set(0, 0, 0);
      this.fov = this.runFov();
      this.prevPy = py;
    }
  }

  addShake(amount: number): void {
    this.shake = Math.max(this.shake, amount);
  }

  /** Calcula posição e ponto de mira ideais do modo atual em `tp` / `tl`. */
  private targets(px: number, py: number): void {
    const p = this.tp;
    const l = this.tl;
    switch (this.mode) {
      case 'follow': {
        const portrait = this.aspect < 1;
        p.set(px * 0.72, FOLLOW_OFFSET.y + py * 0.35 + (portrait ? 0.3 : 0), FOLLOW_OFFSET.z + (portrait ? 0.3 : 0));
        l.set(px * 0.85, FOLLOW_LOOK.y + py * 0.5, FOLLOW_LOOK.z);
        break;
      }
      case 'crash':
        p.set(px * 0.6 + 2.2, 3.0, 5.2);
        l.set(px, 0.6, -1);
        break;
      case 'showcase':
        p.copy(SHOWCASE_POS);
        l.copy(SHOWCASE_LOOK);
        if (this.aspect < 0.8) {
          p.set(0.4, 1.5, -6.2);
          l.set(0.05, 0.25, 0);
        }
        break;
      case 'title': {
        // abertura: câmera de cinema girando devagar em volta do Davi
        const a = Math.sin(this.time * 0.22) * 0.32;
        const r = this.aspect < 0.8 ? 4.4 : 5;
        p.set(Math.sin(a) * r, 1.05 + Math.sin(this.time * 0.31) * 0.12, -Math.cos(a) * r);
        l.set(0, this.aspect < 0.8 ? 1.18 : 0.95, 0);
        break;
      }
      case 'onboarding': {
        // apresentação: o herói cabe inteiro na área livre da tela, acima do painel de texto
        const s = ONBOARD_SHOTS[this.obShot];
        const f = this.obFrame;
        const half = Math.tan(THREE.MathUtils.degToRad(this.baseFov) / 2);
        const d = THREE.MathUtils.clamp(Math.max(s.h / (2 * half * (f.y1 - f.y0)), s.w / (2 * half * this.aspect * (f.x1 - f.x0))), 2.6, 14);
        const az = THREE.MathUtils.degToRad(s.az) + Math.sin(this.time * 0.21) * 0.035;
        const el = THREE.MathUtils.degToRad(s.el);
        p.set(px + Math.sin(az) * Math.cos(el) * d, Math.max(0.3, s.cy + Math.sin(el) * d), -Math.cos(az) * Math.cos(el) * d);
        // a mira sai do centro do herói o bastante para ele aparecer no meio da área livre
        l.set(px, s.cy, 0).sub(p).normalize();
        this.right.set(-l.z, 0, l.x).normalize();
        this.up.crossVectors(this.right, l);
        const tx = (f.x0 + f.x1 - 1) * half * this.aspect;
        const ty = (1 - f.y0 - f.y1) * half;
        l.addScaledVector(this.right, -tx).addScaledVector(this.up, -ty).normalize().multiplyScalar(d).add(p);
        break;
      }
      case 'menu':
      default:
        p.copy(MENU_POS);
        l.copy(MENU_LOOK);
        if (this.aspect < 0.8) {
          p.set(0.5, 1.25, -2.8);
          l.set(0, 0.66, 0);
        }
    }
  }

  /**
   * @param px, py posição do jogador
   * @param speed velocidade atual (0 fora da corrida)
   */
  update(dt: number, px: number, py: number, speed = 0): void {
    this.targets(px, py);
    const running = this.mode === 'follow';

    // velocidade → FOV e intensidade do balanço
    const sk = running ? THREE.MathUtils.clamp((speed - START_SPEED * 0.5) / (MAX_SPEED - START_SPEED * 0.5), 0, 1) : 0;
    this.speedK += (sk - this.speedK) * (1 - Math.exp(-dt * 2.5));

    if (this.filming) {
      this.trans = 1;
    } else if (this.trans < 1) {
      // arco em volta do herói: interpola ângulo, raio e altura com aceleração suave
      this.trans = Math.min(1, this.trans + dt / this.transDur);
      const e = easeInOut(this.trans);
      this.pivot.set(px, 1, 0);
      const fx = this.fromPos.x - this.pivot.x;
      const fz = this.fromPos.z - this.pivot.z;
      const tx = this.tp.x - this.pivot.x;
      const tz = this.tp.z - this.pivot.z;
      const a0 = Math.atan2(fx, fz);
      let da = Math.atan2(tx, tz) - a0;
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      // no meio do arco a câmera se aproxima do herói e sobe: passa por cima da
      // rua sem atravessar as casas laterais (que começam a ~5 m do centro)
      const mid = Math.sin(Math.PI * e) * Math.min(1, Math.abs(da) / 2);
      const r = THREE.MathUtils.lerp(Math.hypot(fx, fz), Math.hypot(tx, tz), e) * (1 - 0.4 * mid);
      const a = a0 + da * e;
      const lift = mid * 1.7;
      this.pos.set(this.pivot.x + Math.sin(a) * r, THREE.MathUtils.lerp(this.fromPos.y, this.tp.y, e) + lift, this.pivot.z + Math.cos(a) * r);
      this.look.lerpVectors(this.fromLook, this.tl, e);
      this.fov = THREE.MathUtils.lerp(this.fov, this.runFov(), 1 - Math.exp(-dt * 5));
    } else {
      // molas criticamente amortecidas: a câmera acelera e freia suave, sem "trilho"
      // (o eixo X anda um pouco atrás do herói e o Y mais devagar, como num carrinho de filmagem)
      const wx = running ? 6.5 : 3.2;
      const wy = running ? 4.2 : 3.2;
      const wz = running ? 5 : 3.2;
      spring(this.pos, this.posVel, this.tp, wx, wy, wz, dt);
      spring(this.look, this.lookVel, this.tl, running ? 8 : 3.6, running ? 5.5 : 3.6, running ? 6 : 3.6, dt);
      this.fov += (this.runFov() - this.fov) * (1 - Math.exp(-dt * 3));
    }
    this.applyFov();

    // aterrissagem: mola amortecida acionada pela velocidade de queda
    if (dt > 0) {
      const vy = (py - this.prevPy) / dt;
      if (py > 0.02) this.fallSpeed = Math.max(0, -vy);
      if (running && this.prevPy > 0.02 && py <= 0.02) {
        this.landVel -= Math.min(1, this.fallSpeed / 22) * 2.6;
      }
      this.prevPy = py;
    }
    this.landVel += (-140 * this.landOffset - 16 * this.landVel) * dt;
    this.landOffset += this.landVel * dt;
    this.landOffset = THREE.MathUtils.clamp(this.landOffset, -0.35, 0.2);

    // inclinação leve na troca de pista (a câmera "acompanha a curva"), sem balanço artificial
    this.time += dt;
    const bankTarget = running ? THREE.MathUtils.clamp(-this.posVel.x * 0.014, -0.035, 0.035) : 0;
    this.bank += (bankTarget - this.bank) * (1 - Math.exp(-dt * 7));
    // respiração bem sutil e irregular (soma de senos lentos) fora da corrida
    const drift = running ? 0 : (Math.sin(this.time * 0.43) + Math.sin(this.time * 0.71 + 1.3) * 0.6) * 0.012;

    const cam = this.camera;
    cam.position.copy(this.pos);
    cam.position.y += this.landOffset + drift;
    this.tmp.copy(this.look);
    this.tmp.y += this.landOffset * 0.6;
    if (this.shake > 0) {
      // tremor suave (ruído por senos, não aleatório a cada quadro), mais forte no começo
      this.shake = Math.max(0, this.shake - dt * 2.2);
      const tr = this.shake * this.shake * 0.3;
      const t = this.time * 31 + this.shakeSeed;
      cam.position.x += (Math.sin(t) + Math.sin(t * 1.73 + 2) * 0.5) * tr;
      cam.position.y += (Math.sin(t * 1.31 + 4) + Math.sin(t * 2.11) * 0.5) * tr;
    }
    cam.lookAt(this.tmp);
    if (this.bank !== 0) cam.rotateZ(this.bank);
  }
}

/** Mola criticamente amortecida por eixo (semi-implícita, estável em 30 fps). */
function spring(cur: THREE.Vector3, vel: THREE.Vector3, target: THREE.Vector3, wx: number, wy: number, wz: number, dt: number): void {
  const h = Math.min(dt, 1 / 20);
  vel.x += (wx * wx * (target.x - cur.x) - 2 * wx * vel.x) * h;
  vel.y += (wy * wy * (target.y - cur.y) - 2 * wy * vel.y) * h;
  vel.z += (wz * wz * (target.z - cur.z) - 2 * wz * vel.z) * h;
  cur.x += vel.x * h;
  cur.y += vel.y * h;
  cur.z += vel.z * h;
}
