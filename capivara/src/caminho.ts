/** Ir a pé de um lugar a outro: sai com embalo, faz a curva nos cantos e chega freando. */
import * as THREE from 'three';

/** A velocidade deste quadro: ganha embalo aos poucos, e nunca passa do que ainda dá para frear no que falta. */
export const embala = (vel: number, max: number, falta: number, dt: number, puxa = 7, freio = 6): number => Math.min(max, vel + puxa * dt, Math.sqrt(0.03 + 2 * freio * Math.max(0, falta)));

/** Troca cada canto do caminho por uma curva. */
export function redondo(de: THREE.Vector3, pts: THREE.Vector3[], raio = 0.75): THREE.Vector3[] {
  const l: THREE.Vector3[] = [];
  let antes = de;
  pts.forEach((p, i) => {
    const vem = pts[i + 1];
    if (!vem) { l.push(p); return; }
    const [a, b] = [p.distanceTo(antes), p.distanceTo(vem)];
    if (a < 0.05 || b < 0.05) return;
    const r = Math.min(raio, a * 0.45, b * 0.45);
    const [x, y] = [p.clone().lerp(antes, r / a), p.clone().lerp(vem, r / b)];
    for (let k = 0; k <= 8; k++) { const t = k / 8; l.push(x.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(y, t * t)); }
    antes = p;
  });
  return l;
}

/** Vira o corpo para o lado do caminho: a virada também ganha embalo e assenta, não arranca no mesmo quadro. */
export class Virada {
  private w = 0;
  passo(de: number, para: number, dt: number, forte = 13): number {
    const n = Math.max(1, Math.ceil(dt * 60)), h = dt / n;
    for (let i = 0; i < n; i++) { const falta = Math.atan2(Math.sin(para - de), Math.cos(para - de)); this.w = THREE.MathUtils.clamp(this.w + (falta * forte * forte - 2 * forte * this.w) * h, -9, 9); de += this.w * h; }
    return de;
  }
}

/** Quanto demora para ganhar velocidade: quem está de costas para o caminho vira primeiro e anda depois. */
export const embaloDe = (giro: number, de: THREE.Vector3, para: THREE.Vector3): number => { const a = Math.atan2(para.x - de.x, para.z - de.z) - giro; return 0.28 + 0.13 * Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };

/** Um passeio com hora marcada, para quem conta o tempo de 0 até `dura`. */
export class Caminho {
  readonly longo: number;
  readonly dura: number;
  private pts: THREE.Vector3[];
  private ate: number[] = [0];
  private pico: number;
  private a: number;
  constructor(de: THREE.Vector3, pts: THREE.Vector3[], vel: number, embalo = 0.28) {
    this.pts = [de.clone(), ...redondo(de, pts)];
    this.pts.forEach((p, i) => { if (i) this.ate.push(this.ate[i - 1] + p.distanceTo(this.pts[i - 1])); });
    this.longo = this.ate[this.ate.length - 1];
    this.a = vel / embalo;
    this.pico = Math.min(vel, Math.sqrt(this.longo * this.a));
    this.dura = this.longo / this.pico + this.pico / this.a || 0;
  }
  /** Põe em `p` onde ela está em `t` segundos. Devolve para onde vai e a que velocidade. */
  em(t: number, p: THREE.Vector3): [rumo: number, vel: number] {
    const { a, pico, longo, dura, ate, pts } = this;
    const [ta, r] = [pico / a, Math.max(0, dura - t)];
    const s = t < ta ? (a * t * t) / 2 : r < ta ? longo - (a * r * r) / 2 : pico * (t - ta / 2);
    let i = 1;
    while (i < ate.length - 1 && ate[i] < s) i++;
    const [x, y] = [pts[i - 1], pts[i]];
    p.lerpVectors(x, y, THREE.MathUtils.clamp((s - ate[i - 1]) / (ate[i] - ate[i - 1] || 1), 0, 1));
    return [Math.atan2(y.x - x.x, y.z - x.z), Math.min(pico, a * t, a * r)];
  }
}
