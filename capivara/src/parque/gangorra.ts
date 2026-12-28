/** A gangorra: tábua de verdade, com peso, embalo e um quique macio no pneu do chão. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { Base, noTempo, type Mundo, type Vista } from './base';
import { GANGORRA, PEGADA, alca, gangorraPe, gangorraTabua, pneu } from './pecas';
import { suave } from './pose';

/** Rapidez do vai e vem, quanto ele se gasta, e onde a tábua encosta no pneu. */
const [W, GASTA, ENCOSTA] = [3.05, 0.062, 0.335];
/** Um toque na hora certa leva quase até o alto em três balançadas. */
const IMPULSO = 0.62;
const M = new THREE.Matrix4();

export class Gangorra extends Base {
  readonly id = 'gangorra' as const;
  /** Ângulo (positivo levanta o lado 0) e velocidade. */
  private g = 0;
  private v = 0;
  private a = 0;
  private tabua = new THREE.Group();
  private alcas = [new THREE.Group(), new THREE.Group()];
  private lugares = [new THREE.Object3D(), new THREE.Object3D()];
  private pneus = [new THREE.Group(), new THREE.Group()];
  /** Toque guardado até o lado chegar embaixo, e a força que ainda está saindo. */
  private guarda = [0, 0];
  private forca = [0, 0];
  private jaFoi = [false, false];
  private agacha = [0, 0];
  private antes = 0;
  private bracos = [2, 2];

  constructor(m: Mundo) {
    super(m, 'gangorra');
    const pe = new Obra();
    gangorraPe(pe);
    const t = new Obra();
    gangorraTabua(t);
    this.tabua.add(t.fecha());
    this.tabua.position.y = GANGORRA.eixo;
    this.grupo.add(pe.fecha(), this.tabua);
    const [oa, op] = [new Obra(), new Obra()];
    alca(oa); pneu(op);
    const [ma, mp] = [oa.fecha(), op.fecha()];
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      this.alcas[i].add(i ? ma.clone() : ma);
      this.alcas[i].position.set(GANGORRA.alca * s, 0.04, 0);
      this.alcas[i].rotation.y = (-Math.PI / 2) * s;
      this.lugares[i].rotation.y = (-Math.PI / 2) * s;
      this.pneus[i].add(i ? mp.clone() : mp);
      this.pneus[i].position.set(GANGORRA.pneu * s, 0, 0);
      this.tabua.add(this.alcas[i], this.lugares[i]);
      this.grupo.add(this.pneus[i]);
    }
    this.mostra();
  }
  protected chao(i: 0 | 1): [number, number, number] { return [i ? 1.15 : -1.15, 0.95, i ? -Math.PI * 0.62 : Math.PI * 0.62]; }
  protected ajusta(): void {
    for (const i of [0, 1]) {
      this.gente[i].frente = i ? [-0.72, 0.42] : [0.42, -0.72];
      const k = this.relativo(i);
      // braço curtinho senta mais perto da alça
      const longe = 0.6 + (this.gente[i].braco - 1) * 0.5 + 0.2 * Math.max(0, this.gente[i].c.peso);
      this.alcas[i].scale.setScalar(k);
      this.lugares[i].position.set((GANGORRA.alca + longe * k) * (i ? 1 : -1), 0.12 - GANGORRA.banco * k, 0);
    }
  }
  estado(): number[] { return [this.g, this.v]; }
  vista(): Vista { return { alvo: this.grupo.localToWorld(new THREE.Vector3(0, 1.62, 0)), vira: 0, inclina: 0.13, largo: 3.95 * this.tam, alto: 3.5 * this.tam }; }

  /** Peso de um lado contra o outro: a mais gordinha descansa mais embaixo. */
  private get centro(): number {
    if (this.gente.length < 2 || !this.ativo) return 0;
    const p = this.gente.map((g, i) => g.c.peso * 0.8 + (this.relativo(i) - 0.9) * 0.8);
    return Math.max(-0.1, Math.min(0.1, -0.08 * (p[0] - p[1])));
  }
  private get alcance(): number { return Math.hypot(this.g - this.centro, this.v / W); }
  private tempo(i: number): { q: number; passou: boolean } {
    const A = this.alcance;
    if (A < 0.05) return { q: 1, passou: true };
    const s = i ? -1 : 1;
    return noTempo((s * (this.g - this.centro)) / A, (s * this.v) / (A * W));
  }
  hora(): number { return this.ativo && !this.jaFoi[0] && !this.guarda[0] ? this.tempo(0).q : 0; }
  impulso(i: 0 | 1): void {
    if (!this.ativo) return;
    this.agacha[i] = 1;
    this.m.som.faz('balanca');
    const { q, passou } = this.tempo(i);
    const vale = this.jaFoi[i] ? 0.06 : Math.max(0.1, q);
    if (q > 0.5 && !this.jaFoi[i]) this.jaFoi[i] = true;
    // paradas e apertando juntas, as forças se anulariam: a segunda espera a vez dela
    const juntas = this.alcance < 0.05 && this.forca[1 - i] > 0;
    if (!juntas && (passou || q < 0.05)) this.forca[i] += vale * IMPULSO; else this.guarda[i] = Math.max(this.guarda[i], vale);
  }

  passo(dt: number): void {
    this.t += dt;
    if (dt > 0) this.fisica(dt);
    this.g += this.puxa(0, dt);
    this.v += this.puxa(1, dt);
    this.mostra();
    this.gente.forEach((_, i) => this.reage(i, dt));
    this.poses(dt);
  }
  private fisica(dt: number): void {
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    for (let k = 0; k < n; k++) {
      const z = this.ativo ? GASTA : 0.8;
      let a = -(this.g - this.centro) * W * W - 2 * z * W * this.v;
      const fundo = Math.abs(this.g) - ENCOSTA;
      if (fundo > 0) { const s = Math.sign(this.g); a -= s * fundo * 380 + this.v * 7; }
      for (const i of [0, 1]) { const f = Math.min(this.forca[i], h * 2.6); this.forca[i] -= f; a += ((i ? -1 : 1) * f) / h; }
      this.a = a;
      const antes = this.v;
      this.v += a * h;
      this.g += this.v * h;
      if (antes > 0 !== this.v > 0 && this.ativo) this.vira(this.g > this.centro ? 0 : 1);
    }
    const fundo = Math.abs(this.g) - ENCOSTA;
    if (fundo > 0 && this.antes <= 0) { const q = Math.min(1, Math.abs(this.v) / 1.1); this.m.som.fx('cesta', 0.12 + 0.3 * q, 0.62); this.gente[this.g > 0 ? 1 : 0]?.c.freia(0.9 * q); }
    this.antes = fundo;
  }
  /** O lado `alto` chegou lá em cima, e o outro embaixo. */
  private vira(alto: 0 | 1): void {
    const baixo = alto ? 0 : 1;
    const A = this.alcance;
    this.jaFoi[alto] = false;
    this.bracos[alto] = Math.random() < 0.3 ? Math.floor(Math.random() * 2) : 2;
    if (this.guarda[baixo] && A >= 0.05) { this.forca[baixo] += this.guarda[baixo] * IMPULSO; this.guarda[baixo] = 0; this.m.som.pulo(); }
    // o amigo também dá o impulso dele, sozinho
    if (baixo === 1 && !this.dupla) { this.forca[1] += A < 0.16 ? 0.17 : 0.085; this.agacha[1] = 0.8; }
    if (alto === 0 && A > 0.13) { this.m.conta(); if (A > 0.27 && Math.random() < 0.4) this.m.som.cuic(); }
  }

  private reage(i: number, dt: number): void {
    const p = this.gente[i];
    const s = i ? -1 : 1;
    const g = s * this.g;
    const alto = Math.max(-1, Math.min(1, g / 0.36));
    const A = this.ativo ? this.alcance : 0;
    this.agacha[i] = Math.max(0, this.agacha[i] - dt * 3.4);
    const ag = Math.sin(Math.min(1, this.agacha[i] * 1.15) * Math.PI) * (alto < 0.3 ? 1 : 0.4);
    const w = p.senta;
    // a tábua inclina e o corpo se endireita; embaixo ela se junta para empurrar, no alto se estica
    p.peito.passo(w * (-0.5 * g + 0.08 * Math.max(0, -alto) - 0.03 * Math.max(0, alto) + 0.15 * ag + 0.03), dt);
    p.cabeca.passo(w * (-0.3 * g - 0.1 * ag - 0.05 * Math.max(0, alto) + Math.max(-0.12, Math.min(0.12, s * this.a * 0.028))), dt);
    p.lado.passo(w * Math.sin(this.t * 1.3 + i * 2) * 0.03, dt);
    const balanca = Math.sin(this.t * 7 + i) * 0.13 * suave(0.35, 0.9, alto) * suave(0.12, 0.25, A);
    p.perna[0].passo(-1.0 - 0.3 * alto + 0.35 * ag + balanca, dt);
    p.perna[1].passo(-1.0 - 0.3 * alto + 0.35 * ag - balanca, dt);
    const topo = A > 0.17 && (alto > 0.72 || (alto > 0.2 && s * this.v > 0.12));
    for (const m of [0, 1]) p.ergue[m].passo(topo && (this.bracos[i] === 2 || this.bracos[i] === m) ? 1 : 0, dt);
    p.riso.passo(w * (alto > 0.3 && A > 0.16 ? 0.95 : A > 0.1 ? 0.22 : 0), dt);
    // olha para quem está brincando em casa, e de vez em quando para o amigo
    p.paraCamera(this.m.cam.position, w * (alto < -0.55 && A > 0.12 ? 0.62 : 0.86), dt);
  }

  /** Põe a tábua, os pneus e as duas no lugar. */
  private mostra(): void {
    this.tabua.rotation.z = -this.g;
    // o pneu amassa macio quando a tábua encosta
    for (const i of [0, 1]) { const q = Math.max(0, (i ? 1 : -1) * this.g - ENCOSTA + 0.012); this.pneus[i].scale.set(1 + q * 1.6, Math.max(0.55, 1 - q * 5.6), 1 + q * 1.6); }
    this.grupo.updateMatrixWorld(true);
    this.gente.forEach((p, i) => {
      p.poe(M.copy(this.lugares[i].matrixWorld));
      for (const m of [0, 1]) this.alcas[i].localToWorld(p.pega[m].set(PEGADA[0] * (m ? -1 : 1), PEGADA[1], 0));
    });
  }
  protected sossega(): Promise<void> { return this.m.faz(0.75); }
}
