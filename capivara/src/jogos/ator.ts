/** Um bicho dentro de um joguinho: anda até um ponto, vira, pula com agachada e queda, tudo com embalo. */
import * as THREE from 'three';
import type { Capivara, Pose } from '../capivara';

export const suave = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
export const puxa = (dt: number, v: number) => 1 - Math.exp(-dt * v);
const volta = (a: number) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

/** Tamanho dela nos joguinhos: a bebê aparece um pouco maior, para ficar fácil de ver. Devolve a escala da raiz. */
export const escalaDela = (c: Capivara, tam = 0.95) => tam / c.tamanho ** 0.62;

/** Meia largura do corpo em cada altura, com ele do tamanho 1. */
const largura = (h: number) => (h <= 0 || h >= 2.05 ? 0 : 0.6 * Math.sqrt(Math.min(1, h * 9, (2.05 - h) * 2)));
/** Tira de dentro do corpo um ponto do que passa perto dele: empurra para (dx, dz), ou para longe do meio. */
export function foraDe(c: Capivara, p: THREE.Vector3, folga: number, dx = 0, dz = 0, vezes = 2): void {
  const q = c.raiz.position, s = c.raiz.scale.x * c.tamanho, l = largura((p.y - q.y) / s);
  if (!l) return;
  const bebe = c.especie === 'capi' ? 1 - c.tamanho : 0; // cabeçuda
  const g = c.raiz.rotation.y, x = p.x - q.x, z = p.z - q.z, focinho = (0.42 + bebe * 0.4) * Math.max(0, (x * Math.sin(g) + z * Math.cos(g)) / (Math.hypot(x, z) || 1)) * Math.max(0, 1 - Math.max(0, Math.abs((p.y - q.y) / s - 1.1) - 0.38) * 2);
  const R = l * s * (1 + Math.max(0, c.peso) * 0.3) * (1 + 0.6 * bebe) * (1 + focinho) + folga, d = x * x + z * z;
  if (d >= R * R) return;
  if (dx || dz) { const b = x * dx + z * dz, t = Math.sqrt(b * b - d + R * R) - b; p.x += dx * t; p.z += dz * t; if (vezes > 1) foraDe(c, p, folga, dx, dz, vezes - 1); } else { const k = R / (Math.sqrt(d) || 1); p.x = q.x + x * k; p.z = q.z + z * k; }
}

export class Ator {
  /** Para onde está virado (0 = de frente para nós). */
  angulo = 0;
  /** Altura do chão embaixo dele. */
  chao = 0;
  pose: ((p: Pose) => void) | null = null;
  /** Tempo do pulo (-1 = no chão). */
  private pulo: { t: number; antes: number; dur: number; alt: number; de: THREE.Vector3; para: THREE.Vector3; braco: number; cai?: () => void } | null = null;
  private rota: { x: number; z: number; vel: number; fim?: () => void } | null = null;
  private anda = 0;
  /** Velocidade de agora: sai com embalo e chega freando. */
  private vel = 0;

  /** `doLaco`: o corpo dela já é atualizado pelo laço do jogo; aqui só dizemos quanto anda. */
  constructor(readonly c: Capivara, escala = 1, private readonly doLaco = false) {
    this.escala = escala;
    c.jeito = (p) => this.posa(p);
  }
  set escala(s: number) { this.c.raiz.scale.setScalar(s); }
  get p(): THREE.Vector3 { return this.c.raiz.position; }
  get noAr(): boolean { return !!this.pulo && this.pulo.t >= this.pulo.antes; }
  get pulando(): boolean { return !!this.pulo; }
  get andando(): boolean { return !!this.rota; }
  poe(x: number, z: number, angulo = 0): this { this.p.set(x, this.chao, z); this.angulo = angulo; this.c.raiz.rotation.set(0, angulo, 0); this.rota = this.pulo = null; return this; }
  vai(x: number, z: number, vel = 1.6, fim?: () => void): void { this.rota = { x, z, vel, fim }; }
  para(): void { this.rota = null; }
  /** Pula (no lugar, ou até `para`). */
  salta(alt: number, dur: number, antes = 0.12, para?: THREE.Vector3, cai?: () => void, braco = 1): void {
    this.rota = null;
    this.pulo = { t: 0, antes, dur, alt, de: this.p.clone().setY(this.chao), para: (para ?? this.p).clone(), braco, cai };
    if (!para) this.pulo.para.y = this.chao;
  }
  private posa(p: Pose): void {
    this.pose?.(p);
    const j = this.pulo;
    if (!j) return;
    if (j.t < j.antes) {
      p.move('qy', -0.16); p.move('estica', -0.1); p.gira('peito', 0.14, 0, 0);
      for (const l of [1, -1] as const) p.braco(l, -0.05 * j.braco, -0.55 * j.braco);
    } else {
      const q = (j.t - j.antes) / j.dur;
      p.move('estica', 0.1 * (1 - 1.5 * q));
      for (const l of [1, -1] as const) { p.braco(l, (1.5 - q) * j.braco, 0.1); p.mao(l, 0.3 * j.braco, 0); }
      const pe = 1 - suave(0.4, 0.75, q);
      p.gira('peE', 0.45 * pe, 0, 0.08 * pe); p.gira('peD', 0.35 * pe, 0, -0.08 * pe);
    }
  }
  passo(dt: number): number {
    const { p, c } = this;
    let anda = 0;
    if (this.rota) {
      const r = this.rota;
      const [dx, dz] = [r.x - p.x, r.z - p.z];
      const d = Math.hypot(dx, dz);
      this.vel = Math.min(this.vel + r.vel * 8 * dt, r.vel * Math.min(1, 0.3 + d * 1.6));
      const passo = Math.min(d, this.vel * dt);
      if (d < 0.02) { this.rota = null; c.freia(0.6); r.fim?.(); } else { p.x += (dx / d) * passo; p.z += (dz / d) * passo; this.angulo = Math.atan2(dx, dz); anda = Math.min(1, this.vel / c.raiz.scale.x / 0.55); }
    }
    if (!this.rota) this.vel = 0;
    if (this.pulo) {
      const j = this.pulo;
      j.t += dt;
      const q = THREE.MathUtils.clamp((j.t - j.antes) / j.dur, 0, 1);
      p.lerpVectors(j.de, j.para, q);
      p.y += 4 * q * (1 - q) * j.alt;
      if (q >= 1) { this.pulo = null; this.chao = j.para.y; c.freia(3.2); j.cai?.(); }
    } else if (!this.rota) p.y += (this.chao - p.y) * puxa(dt, 14);
    c.raiz.rotation.y += volta(this.angulo - c.raiz.rotation.y) * puxa(dt, 9);
    this.anda += (anda - this.anda) * puxa(dt, 12);
    if (!this.doLaco) c.atualizar(dt, this.anda);
    return this.anda;
  }
  /** Devolve o bicho ao jogo normal. */
  larga(): void { this.c.jeito = null; this.pose = null; }
}
