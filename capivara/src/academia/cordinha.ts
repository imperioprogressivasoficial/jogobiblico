/** Pular corda sozinha: cada toque é um pulo. Quem toca de novo na hora em que a corda vem emenda um pulo no outro, cada vez mais rápido. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { Corda } from '../jogos/corda';
import type { Mundo, Vista } from '../parque/base';
import { Mola, suave, type Passageiro } from '../parque/pose';
import { cabo, enrolada } from './pecas';
import { Treino } from './treino';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const VOLTA = Math.PI * 2;
/** Parada, a barriga da corda descansa atrás dos calcanhares. */
const DESCANSO = 0.62;
/** Segundos de uma volta: devagarinho e no maior embalo. */
const [LENTA, RAPIDA] = [1.15, 0.68];
/** Onde a corda guardada fica no galpão. */
const CANTO = V(1.02, 0, 0.62);
const [A, B] = [V(), V()];
const peca = (f: (o: Obra) => void) => { const o = new Obra(); f(o); return o.fecha(); };

export class Cordinha extends Treino {
  readonly id = 'corda' as const;
  protected ritmo = false;
  private corda = new Corda(0.036);
  private cabos = [peca((o) => cabo(o, 0, 0, 0)), peca((o) => cabo(o, 0, 0, 0))];
  private guardada = peca(enrolada);
  /** Quanto da volta já foi (0 a 1); -1 parada. */
  private r = -1;
  private dura = LENTA;
  private contou = false;
  private zuniu = false;
  /** Tocou antes de a volta acabar: já emenda na próxima. */
  private emenda = false;
  private pegou = 0;
  private corpo = new Mola(0, 14, 0.5);
  private balanca = 0;
  constructor(m: Mundo) {
    super(m);
    this.guardada.position.copy(CANTO);
    this.guardada.rotation.y = 0.5;
    this.grupo.add(this.corda.malha, ...this.cabos, this.guardada);
    this.mostra(false);
  }
  private mostra(sim: boolean): void { this.guardada.visible = !sim; this.corda.malha.visible = sim; for (const c of this.cabos) c.visible = sim; }
  protected chao(): [number, number, number] { return [0, 0, 0]; }
  protected lugar(): null { return null; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(V(0, 1.42, 0)), vira: this.grupo.rotation.y + 0.3, inclina: 0.1, largo: 3.3 * this.tam, alto: 3.25 * this.tam }; }
  /** Boa hora: parada, ou quando a corda já passou debaixo dos pés e vem subindo atrás. */
  hora(): number { return !this.ativo || this.emenda ? 0 : this.r < 0 ? 1 : suave(0.5, 0.62, this.r); }
  impulso(): void {
    if (!this.ativo) return;
    const q = this.hora();
    this.toca(q);
    if (this.r < 0) { this.dura = LENTA; this.gira(); } else if (q > 0.3 && !this.emenda) { this.emenda = true; this.dura = Math.max(RAPIDA, this.dura - 0.05); }
  }
  private gira(): void { this.r = 0; this.contou = this.zuniu = this.emenda = false; }
  protected async sobe(p: Passageiro): Promise<void> {
    // abaixa, pega os cabos e a corda desce para trás dela
    p.monta = 1;
    await this.m.faz(0.85, (k) => { const q = suave(0, 0.45, k); p.segura = [q, q]; this.pegou = k; });
    this.pegou = 1;
    p.segura = [1, 1];
  }
  protected async desce(p: Passageiro): Promise<void> {
    for (let i = 0; i < 24 && this.r >= 0 && this.p === p; i++) await this.m.faz(0.06);
    await this.m.faz(0.7, (k) => { this.pegou = 1 - k; const q = 1 - suave(0.6, 1, k); p.segura = [q, q]; });
    this.pegou = 0;
    p.monta = 0;
  }
  larga(): void { super.larga(); this.r = -1; this.pegou = 0; this.emenda = false; this.mostra(false); }

  protected mexe(dt: number, p: Passageiro): void {
    const c = p.c;
    const s = c.tamanho;
    if (this.r >= 0) {
      this.r += dt / this.dura;
      if (this.r > 0.3 && !this.zuniu) { this.zuniu = true; this.m.som.fx('vupt', 0.2, 1.05 + 0.4 * (1 - this.dura)); }
      if (this.r > 0.5 && !this.contou) { this.contou = true; this.m.conta(); }
      if (this.r >= 1) { if (this.emenda && this.ativo) { const sobra = this.r - 1; this.gira(); this.r = sobra; } else this.r = -1; }
    }
    const r = this.r;
    // no meio da volta a corda passa debaixo dos pés
    const emendada = r >= 0 && (this.emenda || r < 0.5);
    const calmo = r < 0 ? 0 : 1;
    const ar = r >= 0 ? Math.max(0, 1 - ((r - 0.5) / 0.235) ** 2) : 0;
    const alto = 0.42 * ar;
    const dobra = r < 0 ? 0 : r < 0.26 ? -0.1 * suave(0.04, 0.24, r) : r < 0.5 ? 0.07 : r < 0.72 ? 0.02 : r < 0.86 ? -0.09 : emendada ? -0.05 : 0;
    const pega = Math.sin(Math.PI * Math.min(1, this.pegou));
    const e = this.corpo.passo(dobra - 0.17 * pega, dt);
    const corpo = c.osso(0);
    corpo.scale.set(corpo.scale.x * (1 - e * 0.55), corpo.scale.y * (1 + e), corpo.scale.z * (1 - e * 0.55));
    // as mãos ficam baixinhas, ao lado da barriga, e o pulso roda com a corda
    const ang = DESCANSO + this.giro(r) * VOLTA;
    this.balanca += (calmo - this.balanca) * (1 - Math.exp(-dt * 9));
    const gordo = Math.max(0, c.peso);
    const chega = suave(0.42, 0.95, this.pegou);
    p.noPeito = true;
    p.cotovelo.set(0.7, -0.5, -0.5);
    for (const i of [0, 1]) p.pega[i].set(
      mix(0.7, 0.86 + 0.08 * gordo, chega) * (i ? -1 : 1),
      mix(0.02, 0.26, chega) - Math.cos(ang) * 0.07 * this.balanca,
      mix(0.42, 0.22 + 0.05 * gordo, chega) - Math.sin(ang) * 0.08 * this.balanca);
    p.peito.passo(0.3 * pega + (ar > 0 ? 0.05 : 0), dt);
    p.cabeca.passo(-0.16 * pega - 0.07 * ar, dt);
    p.riso.passo(ar > 0.1 ? 0.85 : r >= 0 ? 0.45 : 0.08, dt);
    p.aplica(dt);
    corpo.position.y += (alto + Math.max(0, e) * 0.6) * s;
    // no ar os pés ficam para trás um tiquinho, com a ponta para baixo
    for (const i of [0, 1] as const) { const pe = c.osso(6 + i); pe.position.y -= Math.max(0, e) * 0.6; pe.position.z -= 0.07 * ar; pe.rotation.x += 0.55 * ar; }
    const vy = ar > 0 ? -(r - 0.5) * 4 : 0;
    c.osso(2).rotation.z += -vy * 0.22; c.osso(3).rotation.z += vy * 0.22;

    const naMao = this.pegou > 0.42;
    this.mostra(naMao);
    if (naMao) this.fio(p, ang, suave(0.42, 0.9, this.pegou));
  }
  /** Sai devagar, corre por cima da cabeça e passa firme no chão; sem emenda, encosta de novo atrás dos pés. */
  private giro(r: number): number {
    if (r < 0) return 0;
    const meio = 1 - DESCANSO / VOLTA; // aqui a corda está bem embaixo dos pés
    return r < 0.5 ? meio * mix((r * 2) ** 1.5, r * 2, 0.45) : meio + (1 - meio) * suave(0, 1, (r - 0.5) * 2) ** (this.emenda ? 0.8 : 1);
  }
  /** O fio em U: cada ponta sai de uma mão, abre para não encostar no corpo e a barriga dá a volta. */
  private fio(p: Passageiro, ang: number, chega: number): void {
    const { pts } = this.corda;
    const inv = this.grupo;
    inv.worldToLocal(p.palma(0, A)); inv.worldToLocal(p.palma(1, B));
    const y = (A.y + B.y) / 2;
    const [co, se] = [Math.cos(ang), Math.sin(ang)];
    // embaixo raspa o chão; em cima passa livre por cima da cabeça e das orelhas
    const raio = (co > 0 ? mix(1.02, y - 0.05, co ** 1.5) : mix(1.02, 3.02 - y, (-co) ** 1.2)) * chega;
    const n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const d = Math.sin(u * Math.PI);
      const w = Math.cos(u * Math.PI);
      const q = pts[i].lerpVectors(A, B, u);
      const lado = Math.sign(w) * Math.abs(w) ** 0.5;
      q.x = (A.x + B.x) / 2 + ((A.x - B.x) / 2 + 0.16 * d * chega) * lado;
      const f = raio * d ** 0.62;
      q.y += -co * f; q.z += -se * f;
      q.y = Math.max(0.045, q.y);
    }
    this.corda.veste();
    for (const i of [0, 1] as const) {
      const c = this.cabos[i];
      const l = i ? -1 : 1;
      c.position.copy(i ? B : A);
      // o cabo aponta para onde a corda sai da mão
      const k = i ? n - 2 : 2;
      c.quaternion.setFromUnitVectors(V(0, 1, 0), pts[k].clone().sub(i ? B : A).normalize());
      c.position.x += 0.02 * l;
    }
  }
}
