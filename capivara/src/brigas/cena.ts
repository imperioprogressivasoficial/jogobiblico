/** A mesa de trabalho de uma briga: põe coisas no palco, leva de um lado para outro e deixa a criança arrastar. */
import * as THREE from 'three';
import { v3, type Ator, type Palco } from '../palco';
import type { Briga } from './lista';

export interface Peca { o: THREE.Object3D; /** Onde mora agora: solta em lugar errado, volta para cá. */ casa: THREE.Vector3; presa?: boolean; giro?: number; /** Dono, caixa ou lugar em que está. */ em: number }
const macio = (k: number) => k * k * (3 - 2 * k);
export class Cena {
  readonly coisas: THREE.Object3D[] = [];
  /** O joguinho de agora, a cada quadro. */
  quadro: ((dt: number) => void) | null = null;
  pega = -1;
  private pecas: Peca[] = [];
  private levas: { t: number; seg: number; f: (k: number) => void }[] = [];
  constructor(readonly p: Palco, readonly b: Briga) { p.jogo = (dt) => this.passo(dt); }
  get A(): Ator { return this.p.a(this.b.a); }
  get B(): Ator { return this.p.a(this.b.b); }
  get capi(): Ator { return this.p.a('capi'); }
  get som() { return this.p.m.som; }
  get dois(): Ator[] { return [this.A, this.B]; }

  private passo(dt: number): void {
    for (let i = this.levas.length - 1; i >= 0; i--) { const l = this.levas[i]; l.t += dt; l.f(Math.min(1, l.t / l.seg)); if (l.t >= l.seg) this.levas.splice(i, 1); }
    this.pecas.forEach((q, i) => {
      if (i === this.pega) {
        const d = this.p.noChao(0.5);
        q.o.position.lerp(v3(THREE.MathUtils.clamp(d.x, -1.8, 1.8), 0.4, THREE.MathUtils.clamp(d.z, -0.6, 2.4)), 1 - Math.exp(-dt * 24));
        q.o.rotation.z = Math.sin(this.p.t * 9) * 0.1;
      } else if (!q.presa) { q.o.position.lerp(q.casa, 1 - Math.exp(-dt * 11)); q.o.rotation.z += ((q.giro ?? 0) - q.o.rotation.z) * Math.min(1, dt * 8); }
    });
    this.quadro?.(dt);
  }
  poe<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, tam = 1, giro = 0): T { o.position.set(x, y, z); o.scale.setScalar(tam); o.rotation.y = giro; this.p.grupo.add(o); this.coisas.push(o); this.p.postas.push(o); return o; }
  tira(o: THREE.Object3D): void { o.removeFromParent(); }
  /** Uma animação de 0 a 1. */
  anima(seg: number, f: (k: number) => void): Promise<void> { let fim = false; this.levas.push({ t: 0, seg, f: (k) => { f(k); if (k >= 1) fim = true; } }); return this.p.ate(() => fim); }
  /** Leva a coisa pelo ar, num arco. */
  leva(o: THREE.Object3D, para: THREE.Vector3, seg = 0.5, arco = 0.5, tam = o.scale.x): Promise<void> { const de = o.position.clone(), t0 = o.scale.x; return this.anima(seg, (k) => { const q = macio(k); o.position.lerpVectors(de, para, q); o.position.y += Math.sin(k * Math.PI) * arco; o.scale.setScalar(t0 + (tam - t0) * q); }); }
  async some(o: THREE.Object3D, seg = 0.25): Promise<void> { const t = o.scale.x; await this.anima(seg, (k) => o.scale.setScalar(t * (1.001 - k))); this.tira(o); }
  brota(o: THREE.Object3D, seg = 0.35): void { const t = o.scale.x; o.scale.setScalar(0.01); void this.anima(seg, (k) => o.scale.setScalar(Math.max(0.01, t * (1 + Math.sin(k * Math.PI) * 0.18) * k))).catch(() => 0); }
  /** Quem trabalha em volta de uma coisa grande fica mais longe um do outro. */
  get largo(): boolean { return this.b.jeito === 'arrumar' || this.b.jeito === 'montar' || this.b.jeito === 'tinta'; }
  longe(seg = 0.9, largo = this.largo ? 3.12 : 2.85): void { this.p.camera(0, 1.18, 0, largo, 4.1, seg, 0.19); }
  /** De perto e um pouco de cima, para mexer nas coisas do chão. */
  mesa(seg = 0.9, x = 1.0, z = -0.15): void { this.p.camera(0, 0.92, 0.35, 3.3, 4.1, seg, 0.3); void Promise.all([this.p.anda(this.b.a, -x, z, 0.25), this.p.anda(this.b.b, x, z, -0.25)]).catch(() => 0); }
  /** Onde cabem dois bichos lado a lado sem pisar nas coisas do chão nem ficar atrás delas demais: perto de `z`, um pouco para trás ou na frente. */
  vaga(z = 0.3, meio = 0, largo = 0.95): number {
    const l = this.coisas.filter((o) => o.parent === this.p.grupo && o.visible).map((o) => new THREE.Box3().setFromObject(o)).filter((b) => !b.isEmpty() && b.max.x > meio - largo && b.min.x < meio + largo && b.min.y < 1.2 && b.max.y > 0.05);
    const cabe = (q: number) => l.every((b) => b.min.z > q + 0.4 || b.max.z < q - 0.36);
    for (let k = 0; k <= 0.9; k += 0.05) { if (cabe(z - k)) return z - k; if (k <= 0.7 && cabe(z + k)) return z + k; }
    return z;
  }
  /** Quantos pixels tem um passo (1 m) na altura da mesa. */
  px(z = 0.9): number { return this.p.naTela(v3(1, 0, z)).x - this.p.naTela(v3(0, 0, z)).x; }
  meio(a: Ator): THREE.Vector3 { const r = a.c.raiz; return r.position.clone().add(v3(0, 1.0 * r.scale.y, 0.1)); }
  /** De que lado o dedo está: 0 é o da esquerda. */
  lado(): number { return this.p.dedo.x < this.p.m.medida.l / 2 ? 0 : 1; }
  /** Sinal de "ainda não": um só por vez, sem castigo. */
  quase(fala: 'bg_quase' | 'bg_cedo' | 'bg_frio' | 'bg_naoajuda' = 'bg_quase'): void { this.som.nao(); if (this.p.t - this.avisou > 4) { this.avisou = this.p.t; void this.p.diz('capi', fala, false); } }
  private avisou = -9;
  nota(n: number): void { this.som.sino(440 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(9, n)] / 12)); }

  /** Solta as peças para a criança arrastar. `cai` diz o que acontece onde o dedo larga; `alvo`, o próximo movimento certo. */
  arrasta(pecas: Peca[], cai: (q: Peca, i: number, onde: { x: number; y: number }) => void, alvo: () => [Peca, THREE.Vector3] | null): void {
    this.pecas = pecas;
    const { p } = this;
    p.aoPegar = (d) => {
      const [longe, i] = pecas.map((q, k) => { const c = p.naTela(q.o.position.clone().add(v3(0, 0.14, 0))); return [q.presa ? 1e9 : Math.hypot(c.x - d.x, c.y - d.y), k]; }).sort((x, y) => x[0] - y[0])[0] ?? [1e9, -1];
      if (longe > Math.max(48, this.px() * 0.3)) return;
      this.pega = i; this.som.fx('pop1', 0.3, 1.3);
    };
    p.aoSoltar = () => { if (this.pega < 0) return; const i = this.pega, q = pecas[i]; this.pega = -1; cai(q, i, p.naTela(q.o.position.clone().add(v3(0, 0.12, 0)))); };
    p.certo = () => { const g = alvo(); return g && { de: g[0].o.position.clone().add(v3(0, 0.14, 0)), para: g[1] }; };
    p.parado = 2.4;
  }
  /** Qual destes lugares está debaixo da peça, na tela. */
  perto(onde: { x: number; y: number }, lugares: THREE.Vector3[], folga = 0.72): number { const f = this.px() * folga; const l = lugares.map((v, i) => { const q = this.p.naTela(v); return [Math.hypot(q.x - onde.x, q.y - onde.y), i]; }).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < f ? l[1] : -1; }
  largou(): void { const { p } = this; p.aoPegar = p.aoMover = p.aoSoltar = p.certo = null; p.mao(null); p.dica(''); this.pecas = []; this.pega = -1; this.quadro = null; }
  fecha(): void { this.p.jogo = null; this.largou(); for (const o of this.coisas) o.removeFromParent(); }
}
