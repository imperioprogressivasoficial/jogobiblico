/** O papagaio toca uma musiquinha nos quatro tambores e ela repete igual. A cada rodada, uma nota a mais. */
import * as THREE from 'three';
import { Passageiro } from '../../parque/pose';
import { areiaEm } from '../mar';
import { faz } from '../pecas';
import type { Mesa, Regras, Vista } from '../jogo';
import { Etapa } from './etapa';
import { papagaio, tambor, v3, type Desenho } from './nau';

const TAMBORES: [number, Desenho, number, number, number][] = [[0xe5533d, 'sol', 392, -0.93, 0.62], [0xf0b02e, 'estrela', 494, -0.33, 0.88], [0x4fae5e, 'peixe', 587, 0.33, 0.88], [0x4f86d8, 'coracao', 784, 0.93, 0.62]];
const RODADAS = [3, 4, 5, 6, 7];

export class Papagaio extends Etapa {
  readonly id = 'pi_papagaio' as const;
  toque = '';
  readonly total = RODADAS.length;
  private louro = papagaio();
  private tambores = TAMBORES.map(([c, d]) => faz((o) => tambor(o, c, d)));
  private luzes: THREE.Mesh[];
  private brilho = TAMBORES.map(() => 0);
  private contas: THREE.Mesh[];
  private apagada = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.6 });
  private acesa = new THREE.MeshStandardMaterial({ color: 0xffc62e, roughness: 0.35, emissive: 0xffa200, emissiveIntensity: 0.35 });
  private quem: Passageiro | null = null;
  private seq: number[] = [];
  private vezDela = false;
  private quantos = 0;
  private n = 0;
  private canta = 0;
  private bate = 0;

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    this.luzes = TAMBORES.map(() => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.265, 28), new THREE.MeshBasicMaterial({ color: 0xfffbe0, transparent: true, opacity: 0, depthWrite: false })); l.rotation.x = -Math.PI / 2; return l; });
    const g = new THREE.SphereGeometry(0.052, 14, 10);
    this.contas = Array.from({ length: 7 }, () => new THREE.Mesh(g, this.apagada));
    this.grupo.add(this.louro.g, ...this.tambores, ...this.luzes, ...this.contas);
  }
  comeca(): void {
    const { capi } = this.m;
    this.inicio(3, 'q_pi_vida');
    Object.assign(this, { seq: [], vezDela: false, quantos: 0, n: 0, canta: 0, bate: 0 });
    this.tambores.forEach((d, i) => { const [, , , x, z] = TAMBORES[i]; d.position.set(x, areiaEm(x, z), z); this.luzes[i].position.set(x, areiaEm(x, z) + 0.455, z); });
    capi.raiz.position.set(-0.52, areiaEm(-0.52, -0.35), -0.35); capi.raiz.rotation.set(0, 0.2, 0);
    this.quem = new Passageiro(capi);
    this.louro.g.position.set(0.68, 1.05 + areiaEm(0.68, -0.3), -0.3); this.louro.g.rotation.y = -0.22;
    void this.rodada(true);
  }
  private async rodada(nova: boolean): Promise<void> {
    this.vezDela = false;
    if (nova) { const s: number[] = []; while (s.length < RODADAS[this.n]) { const q = Math.floor(Math.random() * 4); if (s.length > 1 && s.at(-1) === q && s.at(-2) === q) continue; s.push(q); } this.seq = s; }
    this.quantos = 0;
    this.arrumaContas();
    if (!(await this.anima(this.n || !nova ? 0.9 : 2.6))) return;
    const passo = Math.max(0.42, 0.66 - this.n * 0.05);
    for (const q of this.seq) { this.toque_(q); this.canta = 0.3; if (!(await this.anima(passo))) return; }
    if (!(await this.anima(0.15))) return;
    this.vezDela = true;
    if (!this.n && nova) void this.m.fala('pi_vez');
  }
  private arrumaContas(): void { const n = this.seq.length; this.contas.forEach((c, i) => { c.visible = i < n; c.material = i < this.quantos ? this.acesa : this.apagada; c.position.set(0.68 + (i - (n - 1) / 2) * 0.145, 2.36, -0.2); c.scale.setScalar(1); }); }
  private toque_(q: number): void { this.brilho[q] = 1; this.m.som.sino(TAMBORES[q][2]); this.m.som.fx('toc', 0.4, 0.8 + q * 0.14); }
  toca(p?: { x: number; y: number }): void {
    if (!p || !this.vezDela) return;
    const l = this.tambores.map((d, i) => { const q = this.naTela(d.position.clone().setY(d.position.y + 0.28)); return { i, d: Math.hypot(q.x - p.x, (q.y - p.y) * 0.8) }; }).sort((a, b) => a.d - b.d)[0];
    if (l.d > innerWidth * 0.17) return;
    void this.responde(l.i);
  }
  /** O teste e o teclado também usam. */
  async responde(q: number): Promise<void> {
    if (!this.vezDela) return;
    this.toque_(q); this.bate = 1;
    if (this.seq[this.quantos] === q) {
      this.quantos++; this.arrumaContas();
      if (this.quantos < this.seq.length) return;
      this.vezDela = false; this.n++;
      this.m.som.pegou(); this.r.conta(); this.m.brilhos(5); this.m.capi.agir('palmas');
      if (!(await this.anima(0.9))) return;
      if (this.n >= RODADAS.length) this.r.acaba(); else void this.rodada(true);
      return;
    }
    this.vezDela = false; this.m.som.nao();
    if (!this.gasta()) { if (await this.anima(0.7)) this.r.perde(); return; }
    void this.m.fala('pi_ouve');
    if (await this.anima(1.1)) void this.rodada(false);
  }
  vista(): Vista { const s = this.m.capi.tamanho; return { alvo: v3(0, 1.0 + 0.12 * s, 0.1), vira: 0, inclina: 0.3, largo: 2.9, alto: 2.75 }; }
  passo(dt: number, t: number): void {
    const { quem: q, louro: L } = this;
    if (!q) return;
    this.canta = Math.max(0, this.canta - dt); this.bate = Math.max(0, this.bate - dt * 3);
    const c = Math.min(1, this.canta * 5);
    L.corpo.position.y = Math.abs(Math.sin(t * 2.2)) * 0.015 + c * 0.05; L.corpo.rotation.z = Math.sin(t * 1.4) * 0.04; L.cabeca.rotation.set(-c * 0.3, Math.sin(t * 0.8) * 0.25 * (1 - c), Math.sin(t * 1.1) * 0.08); L.bico.position.y = -c * 0.035;
    L.asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.08 + c * 0.75 + Math.abs(Math.sin(t * 1.3)) * 0.05); });
    this.tambores.forEach((d, i) => { this.brilho[i] = Math.max(0, this.brilho[i] - dt * 2.6); const b = this.brilho[i]; d.scale.set(1 + b * 0.12, 1 - b * 0.12, 1 + b * 0.12); (this.luzes[i].material as THREE.MeshBasicMaterial).opacity = b * 0.85; this.luzes[i].scale.setScalar(1 + b * 0.5); this.luzes[i].position.y = this.tambores[i].position.y + 0.455 + b * 0.02; });
    if (this.vezDela) this.contas.forEach((x, i) => { x.scale.setScalar(i === this.quantos ? 1.25 + Math.sin(t * 8) * 0.18 : 1); });
    q.ergue[0].passo(this.bate * 0.5, dt); q.ergue[1].passo(this.bate * 0.5, dt); q.riso.passo(this.vezDela ? 0.3 : 0, dt); q.aplica(dt);
  }
}
