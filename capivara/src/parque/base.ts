/** O que todo brinquedo do parquinho tem: chegar andando, subir com um pulinho, brincar e descer. */
import * as THREE from 'three';
import { Caminho, embaloDe, Virada } from '../caminho';
import type { Capivara } from '../capivara';
import type { Som } from '../som';
import type { Brinquedo, NomeBrinquedo } from './contrato';
import { ONDE } from './pecas';
import { Passageiro } from './pose';

export interface Mundo {
  som: Som;
  cam: THREE.Camera;
  /** Faz algo por um tempo, de 0 a 1; se trocar de lugar, para. */
  faz(dur: number, f?: (k: number, t: number) => void): Promise<void>;
  /** Mais uma balançada (ou volta, ou descida) inteira. */
  conta(): void;
}
/** O que a câmera mostra: meio do brinquedo, de que lado olha, e quanto cabe na tela. */
export interface Vista { alvo: THREE.Vector3; vira: number; inclina: number; largo: number; alto: number }

export abstract class Base implements Brinquedo {
  abstract readonly id: NomeBrinquedo;
  readonly grupo = new THREE.Group();
  /** As duas pontas: 0 é a capibara deste celular, 1 é o amigo. */
  gente: Passageiro[] = [];
  /** As duas já estão no lugar. */
  ativo = false;
  /** O amigo é outra criança: ele não se mexe sozinho. */
  dupla = false;
  /** Diferença para o outro celular, que vai sumindo aos poucos. */
  protected erro: number[] = [];
  protected t = 0;
  protected gosto = 0;

  constructor(protected m: Mundo, id: NomeBrinquedo) {
    const [x, z, g] = ONDE[id];
    this.grupo.position.set(x, 0, z);
    this.grupo.rotation.y = g;
  }
  abstract impulso(lado: 0 | 1): void;
  abstract passo(dt: number): void;
  abstract estado(): number[];
  abstract vista(): Vista;
  /** De 0 a 1: agora é a hora boa de tocar. */
  abstract hora(): number;
  /** Onde cada uma pisa antes de subir [x, z, giro], no espaço do brinquedo. */
  protected abstract chao(i: 0 | 1): [number, number, number];
  /** Encaixe do brinquedo no corpo de quem vai sentar. */
  protected ajusta(): void { /* cada um tem o seu */ }

  /** O brinquedo tem o tamanho de quem brinca. */
  mede(tam: number): void { this.grupo.scale.setScalar(tam); this.grupo.updateMatrixWorld(true); }
  get tam(): number { return this.grupo.scale.x; }
  protected relativo(i: number): number { return this.gente[i].tam / this.tam; }

  poe(s: number[]): void { const a = this.estado(); this.erro = s.map((v, i) => v - (a[i] ?? 0)); }
  /** Quanto do erro entra neste quadro. */
  protected puxa(i: number, dt: number, v = 7): number { const e = this.erro[i]; if (!e) return 0; const q = e * (1 - Math.exp(-dt * v)); this.erro[i] = e - q; return q; }

  async senta(a: Capivara, b: Capivara): Promise<void> {
    this.gente = [new Passageiro(a), new Passageiro(b)];
    this.ativo = false;
    this.erro = [];
    this.mede(this.dupla ? (this.gente[0].tam + this.gente[1].tam) / 2 : this.gente[0].tam);
    this.ajusta();
    await Promise.all(([0, 1] as const).map(async (i) => { await this.anda(i, ...this.chao(i)); await this.sobe(i); }));
    this.ativo = true;
  }
  async sai(): Promise<void> {
    if (!this.gente.length) return;
    this.ativo = false;
    await this.sossega();
    await Promise.all(([0, 1] as const).map((i) => this.desce(i)));
    this.larga();
  }
  /** Espera o brinquedo quase parar antes de descer. */
  protected sossega(): Promise<void> { return this.m.faz(0.5); }
  larga(): void { this.gente.forEach((g) => g.livra()); this.gente = []; this.ativo = false; }

  private mundo(x: number, z: number): THREE.Vector3 { return this.grupo.localToWorld(new THREE.Vector3(x, 0, z)); }
  /** Vai andando até um ponto do brinquedo, passando por outros se precisar; no fim vira para `giro`. */
  protected async anda(i: 0 | 1, x: number, z: number, giro: number, meio: [number, number][] = []): Promise<void> {
    const g = this.gente[i];
    const r = g.c.raiz;
    const pts = [...meio, [x, z] as [number, number]].map(([a, b]) => this.mundo(a, b));
    const v = 2.5 * (0.45 + 0.55 * g.tam);
    const c = new Caminho(r.position.clone().setY(0), pts, v, embaloDe(r.rotation.y, r.position, pts[0]));
    const gira = new Virada();
    let antes = 0;
    if (c.longo > 0.05) await this.m.faz(c.dura, (_, t) => {
      const [lado, vel] = c.em(t, r.position);
      r.rotation.y = gira.passo(r.rotation.y, lado, t - antes, 17);
      antes = t;
      g.anda = Math.min(1, vel / 0.5);
    });
    g.anda = 0;
    const de = r.rotation.y;
    const falta = curva(giro + this.grupo.rotation.y - de);
    if (Math.abs(falta) > 0.1) await this.m.faz(0.16 + Math.abs(falta) * 0.1, (k) => { r.rotation.y = de + falta * k * k * (3 - 2 * k); g.anda = 0.6 * (1 - k); });
    g.anda = 0;
  }
  protected async sobe(i: 0 | 1): Promise<void> {
    const g = this.gente[i];
    g.marca();
    g.salto = 0.6 * (1 - g.tam); // pequenininha pula mais alto, por cima da alça
    g.c.pular();
    this.m.som.pulo();
    await this.m.faz(0.57, (_, t) => { g.monta = Math.max(0.0001, Math.min(1, (t - 0.12) / 0.45)); g.senta = Math.min(1, Math.max(0, (t - 0.24) / 0.3)); });
    g.monta = 1;
    await this.m.faz(0.28, (k) => { this.segurar(i, k * k * (3 - 2 * k)); });
    this.segurar(i, 1);
  }
  protected segurar(i: number, q: number): void { this.gente[i].segura = [q, q]; }
  protected async desce(i: 0 | 1): Promise<void> {
    const g = this.gente[i];
    const [x, z, ry] = this.chao(i);
    const p = this.mundo(x, z);
    await this.m.faz(0.2, (k) => this.segurar(i, 1 - k));
    g.marca(p.x, 0, p.z, ry + this.grupo.rotation.y);
    g.c.pular();
    this.m.som.pulo();
    await this.m.faz(0.57, (_, t) => { g.monta = Math.max(0.0001, 1 - Math.min(1, Math.max(0, (t - 0.12) / 0.45))); g.senta = 1 - Math.min(1, Math.max(0, (t - 0.1) / 0.3)); });
    g.monta = 0;
    g.senta = 0;
    g.c.raiz.position.copy(p);
    g.c.raiz.rotation.set(0, ry + this.grupo.rotation.y, 0);
  }
  /** O amigo dança e olha em volta; roda depois das poses normais. */
  protected poses(dt: number): void { for (const g of this.gente) g.aplica(dt); }
}
/** Menor giro entre dois ângulos. */
export const curva = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * A hora do embalo, igual na gangorra e no balanço: `x` é a posição (-1 no ponto de empurrar, 1 do outro lado)
 * e `v` a velocidade na mesma medida. Devolve quanto vale o toque e se já passou do ponto.
 */
export function noTempo(x: number, v: number): { q: number; passou: boolean } {
  const a = Math.atan2(v, -x);
  const d = Math.abs(a);
  const q = d < 0.75 ? 1 : d > 1.7 ? 0 : 1 - (d - 0.75) / 0.95;
  return { q: q * q * (3 - 2 * q), passou: a >= 0 };
}
