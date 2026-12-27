/** O gira-gira: as duas seguram no volante e cada toque faz rodar mais um pouquinho, sem ficar tonta. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { Base, curva, type Mundo, type Vista } from './base';
import { PEGADA, RODA, rodaDisco, rodaPe } from './pecas';
import { suave } from './pose';

const MAXIMO = 2.5;
const M = new THREE.Matrix4();

export class Roda extends Base {
  readonly id = 'roda' as const;
  private a = 0;
  private v = 0;
  private forca = 0;
  private andou = 0;
  private disco = new THREE.Group();
  private lugares = [new THREE.Object3D(), new THREE.Object3D()];
  private guarda = [0, 0];
  private bracos = [0, 1];
  private calma = 0;

  constructor(m: Mundo) {
    super(m, 'roda');
    const [pe, d] = [new Obra(), new Obra()];
    rodaPe(pe); rodaDisco(d);
    this.disco.add(d.fecha());
    for (const i of [0, 1]) { this.lugares[i].rotation.y = i ? -Math.PI / 2 : Math.PI / 2; this.disco.add(this.lugares[i]); }
    this.grupo.add(pe.fecha(), this.disco);
  }
  protected chao(i: 0 | 1): [number, number, number] { return [i ? 2.05 : -2.05, 0.75, i ? -Math.PI / 2 : Math.PI / 2]; }
  protected ajusta(): void { for (const i of [0, 1]) { const k = this.relativo(i); this.lugares[i].position.set((RODA.alca + (0.6 + (this.gente[i].braco - 1) * 0.75 - 0.14 * Math.max(0, this.gente[i].c.peso)) * k) * (i ? 1 : -1), RODA.alto + 0.13 - 0.1 * k, 0); } }
  estado(): number[] { return [curva(this.a), this.v]; }
  /** No outro celular cada uma está do lado oposto da roda. */
  espelha(s: number[]): number[] { return [curva(s[0] + Math.PI), s[1]]; }
  poe(s: number[]): void { this.erro = [curva(s[0] - this.a), s[1] - this.v]; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(new THREE.Vector3(0, 1.35, 0)), vira: -0.16, inclina: 0.27, largo: 3.9 * this.tam, alto: 3.6 * this.tam }; }
  hora(): number { return this.ativo ? 1 - suave(0.8, 1.9, this.v) : 0; }
  impulso(i: 0 | 1): void {
    if (!this.ativo) return;
    this.guarda[i] = 1;
    this.m.som.fx('sopro', 0.28, 1.1);
    this.forca = Math.min(0.85, this.forca + 0.62 * (1 - suave(MAXIMO * 0.7, MAXIMO, this.v)));
  }
  async senta(...p: Parameters<Base['senta']>): Promise<void> {
    // a roda espera de lado, para as duas subirem sem dar a volta
    this.a = curva(this.a); const de = this.a;
    this.v = this.forca = this.andou = 0;
    await Promise.all([super.senta(...p), this.m.faz(0.8, (k) => { this.a = de * (1 - suave(0, 1, k)); })]);
  }
  protected async sossega(): Promise<void> {
    // para devagarinho, de frente
    const v = Math.max(0.6, this.v);
    let falta = (Math.PI * 2 - (((this.a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)));
    if (falta < v * 0.35) falta += Math.PI * 2;
    const [de, dur] = [this.a, Math.min(2.4, (2 * falta) / v)];
    this.v = this.forca = 0;
    await this.m.faz(dur, (k) => { this.a = de + falta * (1 - (1 - k) ** 2); });
  }
  passo(dt: number): void {
    this.t += dt;
    if (this.ativo && dt > 0) {
      const f = Math.min(this.forca, dt * 1.5);
      this.forca -= f;
      this.v += f - this.v * 0.17 * dt;
      // o amigo também empurra, para nunca parar de vez
      this.calma += dt;
      if (!this.dupla && this.v < 0.75 && this.calma > 1.6) { this.calma = 0; this.forca += 0.4; this.guarda[1] = 1; }
      const da = this.v * dt + this.puxa(0, dt, 4);
      this.v += this.puxa(1, dt, 4);
      this.a += da;
      this.andou += da;
      if (this.andou > Math.PI * 2) { this.andou -= Math.PI * 2; this.bracos = Math.random() < 0.5 ? [0, 1] : [1, 0]; this.m.conta(); }
    }
    this.disco.rotation.y = this.a;
    this.grupo.updateMatrixWorld(true);
    const q = Math.min(1, this.v / MAXIMO);
    this.gente.forEach((p, i) => {
      p.poe(M.copy(this.lugares[i].matrixWorld));
      const s = i ? 1 : -1;
      const w = p.senta;
      this.guarda[i] = Math.max(0, this.guarda[i] - dt * 2.4);
      const f = Math.sin(this.guarda[i] * Math.PI);
      // roda puxa para fora: ela se inclina para trás e as orelhinhas voam
      p.peito.passo(w * (-0.13 * q + 0.14 * f + 0.05), dt);
      p.cabeca.passo(w * (-0.1 * q - 0.06 * f), dt);
      p.lado.passo(w * (0.1 * q + 0.05 * f), dt);
      p.perna[0].passo(-1.12 - 0.1 * q + 0.1 * f, dt);
      p.perna[1].passo(-1.12 - 0.1 * q + 0.1 * f, dt);
      p.riso.passo(w * (q > 0.45 ? 0.9 : 0.2), dt);
      p.paraCamera(this.m.cam.position, w * 0.8, dt);
      for (const m of [0, 1]) {
        p.ergue[m].passo(this.ativo && q > 0.5 && this.bracos[i] === m && Math.sin(this.a * 0.5 + i * 2) > 0.45 ? 0.9 : 0, dt);
        // segura no arco do volante, uma mão de cada lado
        this.disco.localToWorld(p.pega[m].set(Math.cos(0.5) * RODA.alca * s, RODA.alto + 0.1 + PEGADA[1], (m ? 1 : -1) * -s * Math.sin(0.5) * RODA.alca));
      }
    });
    this.poses(dt);
  }
}
