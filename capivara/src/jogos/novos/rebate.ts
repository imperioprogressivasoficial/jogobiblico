/** Tábua e bolinha: mexa a tábua para a bolinha não cair e derrube todos os blocos. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, NO_QUADRO, QUADRO, Rodada, amigoNoQuadro, degrade, quadro, sorteio, v3, vistaQuadro } from './base';

/** Desenhos de blocos, de cima para baixo. */
const DESENHOS = [['11111', '11111'], ['.111.', '11111', '.111.'], ['1.1.1', '.1.1.', '1.1.1'], ['11.11', '11111', '.111.', '..1..'], ['1...1', '11.11', '11111'], ['..1..', '.111.', '11111', '..1..'], ['11111', '1...1', '11111'], ['.1.1.', '11111', '.111.', '..1..'], ['1.1.1', '11111', '1.1.1'], ['..1..', '11111', '..1..', '..1..'], ['11111', '.111.', '11111'], ['1.1.1', '1.1.1', '11111', '11111']];
const W = 1.52, Z = QUADRO.z + 0.14, BAIXO = QUADRO.y - 1.28, CIMA = QUADRO.y + 1.42, R = 0.095;
interface Bloco { o: THREE.Object3D; x: number; y: number; vida: number }

class Rebate extends Rodada {
  private readonly tabua: THREE.Group;
  private readonly meia: number;
  private readonly bola: THREE.Mesh;
  private readonly v = v3();
  private blocos: Bloco[] = [];
  private querX = 0;
  private colada = 0.9;
  private readonly rapidez: number;
  constructor(p: Palco) {
    super(p, NO_QUADRO, amigoNoQuadro(p.fase), 0.82);
    const { nivel: n, fase: f } = p;
    this.meia = [0.46, 0.36, 0.29][n] - f * 0.004;
    this.rapidez = [1.75, 2.3, 2.85][n] + f * 0.04;
    this.tolera = [1, 3];
    quadro(this, 0x4f8fd4, degrade('#9fdcf5', '#d8f3fb'));
    const t = new Obra(); t.cor(0xd9894a, 0.7, 'madeira').cubo(this.meia * 2, 0.13, 0.16, 0, -0.065, 0, 0, 0, 0, 0.05).cor(CORES6[0], 0.5); for (const s of [-1, 1]) t.cubo(0.09, 0.15, 0.18, s * (this.meia - 0.04), -0.075, 0, 0, 0, 0, 0.04);
    this.tabua = this.poe(t.fecha(), 0, BAIXO, Z);
    this.bola = this.poe(new THREE.Mesh(new THREE.SphereGeometry(R, 22, 16), new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.3 })), 0, BAIXO + 0.16, Z);
    const d = DESENHOS[(f * 5 + n * 3) % DESENHOS.length];
    const lin = n === 2 ? [...d, '11111'].slice(0, 5) : d;
    lin.forEach((l, j) => [...l].forEach((q, i) => {
      if (q !== '1') return;
      const dura = n === 2 && j === 0;
      const [x, y] = [(i - 2) * 0.62, CIMA - 0.32 - j * 0.3];
      const o = new Obra(); o.cor(dura ? 0x9aa6ad : CORES6[(j + f) % 6], 0.4).cubo(0.56, 0.24, 0.16, 0, -0.12, 0, 0, 0, 0, 0.06).cor(0xffffff, 0.4).bola(0.03, -0.2, 0.06, 0.08, 1.6, 0.8, 0.4);
      const b = this.poe(o.fecha(), x, y, Z); this.cresce(b, 0.05 + (i + j) * 0.04);
      this.blocos.push({ o: b, x, y, vida: dura ? 2 : 1 });
    }));
    this.total = this.blocos.length;
    p.meta(0, this.total);
    p.fala('j_rebate');
    this.preso = 0;
  }
  vista() { return vistaQuadro(); }
  protected toca = (tipo: string, d: Dedo): void => { if (tipo === 'sobe') return; const q = this.noPlano(d, Z, v3(0, 0, 1)); if (q) this.querX = THREE.MathUtils.clamp(q.x, -W + this.meia, W - this.meia); };
  private solta(): void { const a = sorteio(-0.45, 0.45); this.v.set(Math.sin(a), Math.cos(a), 0).multiplyScalar(this.rapidez); this.m.som.fx('pop1', 0.25, 1); }
  protected roda(dt: number): void {
    const { bola: { position: b }, v } = this;
    const t = this.tabua.position;
    t.x += (this.querX - t.x) * (1 - Math.exp(-dt * 22));
    this.p.olhar.set(THREE.MathUtils.clamp(0.25 + b.x * 0.2, -0.5, 0.7), 0.4);
    if (this.acabando) { b.y += dt * 0.6; return; }
    if (this.colada > 0) { this.colada -= dt; b.set(t.x, BAIXO + 0.065 + R + 0.01, Z); if (this.colada <= 0) this.solta(); return; }
    // anda em passinhos, para nunca atravessar um bloco
    const n = Math.ceil((this.rapidez * dt) / 0.04);
    for (let i = 0; i < n; i++) {
      b.addScaledVector(v, dt / n);
      if (Math.abs(b.x) > W - R) { b.x = Math.sign(b.x) * (W - R); v.x = -Math.sign(b.x) * Math.abs(v.x); this.m.som.fx('toc', 0.12, 1.6); }
      if (b.y > CIMA - R) { b.y = CIMA - R; v.y = -Math.abs(v.y); this.m.som.fx('toc', 0.12, 1.6); }
      if (v.y < 0 && b.y < BAIXO + 0.065 + R && b.y > BAIXO - 0.08 && Math.abs(b.x - t.x) < this.meia + R * 0.8) {
        // onde bate na tábua muda a direção: assim a criança consegue mirar
        const a = THREE.MathUtils.clamp((b.x - t.x) / this.meia, -1, 1) * 0.95;
        v.set(Math.sin(a), Math.cos(a), 0).multiplyScalar(this.rapidez * (1 + Math.min(0.2, this.feito * 0.01)));
        b.y = BAIXO + 0.065 + R;
        this.parada = 0; this.m.som.fx('mole2', 0.22, 1.2);
        this.anima(0.15, (k) => { t.y = BAIXO - Math.sin(k * Math.PI) * 0.05; });
      }
      const q = this.blocos.find((x) => Math.abs(b.x - x.x) < 0.28 + R && Math.abs(b.y - x.y) < 0.12 + R);
      if (q) {
        const [px, py] = [0.28 + R - Math.abs(b.x - q.x), 0.12 + R - Math.abs(b.y - q.y)];
        if (px < py) { v.x = Math.sign(b.x - q.x || 1) * Math.abs(v.x); b.x += Math.sign(b.x - q.x) * px; } else { v.y = Math.sign(b.y - q.y || -1) * Math.abs(v.y); b.y += Math.sign(b.y - q.y) * py; }
        this.quebra(q);
        if (this.acabando) return;
      }
      if (b.y < BAIXO - 0.32) { this.errou(this.tabua); this.colada = 0.9; return; }
    }
    // nunca fica indo e voltando deitada
    if (Math.abs(v.y) < this.rapidez * 0.25) v.y = Math.sign(v.y || 1) * this.rapidez * 0.3;
  }
  private quebra(q: Bloco): void {
    if (--q.vida > 0) { this.treme(q.o); this.m.som.fx('toc', 0.3, 0.8); return; }
    this.blocos.splice(this.blocos.indexOf(q), 1);
    this.m.som.fx('plof', 0.25, 1.3);
    this.some(q.o, 0, 0.18);
    this.acertou(v3(q.x, q.y + 0.2, Z + 0.2), 5);
  }
  piloto(): void { const b = this.bola.position; const q = this.blocos.length ? this.blocos.reduce((a, c) => (c.y < a.y ? c : a)) : null; const mira = q ? THREE.MathUtils.clamp((q.x - b.x) * 0.35, -0.6, 0.6) * this.meia : 0; this.querX = THREE.MathUtils.clamp(b.x - mira + Math.sin(this.t * 3.1) * this.meia * 0.35, -W + this.meia, W - this.meia); }
  gesto() { const b = this.bola.position; return this.p.primeira && this.feito < 2 ? { de: v3(this.tabua.position.x, BAIXO, Z), ate: v3(b.x, BAIXO, Z) } : null; }
}
export const rebate: Jogo = { id: 'rebate', tipo: 'agilidade', abre: 10, nome: 'Tábua e bolinha', foco: 60, icone: 'j_rebate', cria: (p) => new Rebate(p), objeto: () => { const o = new Obra(); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) o.cor(CORES6[(i + j * 2) % 6], 0.4).cubo(0.34, 0.16, 0.16, (i - 1) * 0.38, 0.72 + j * 0.2, 0, 0, 0, 0, 0.05); o.cor(0xffd23f, 0.3).bola(0.12, 0.1, 0.4, 0).cor(0xd9894a, 0.7, 'madeira').cubo(0.8, 0.14, 0.2, -0.05, 0, 0, 0, 0, 0, 0.05).cor(CORES6[0], 0.5).cubo(0.12, 0.16, 0.22, -0.42, -0.01, 0, 0, 0, 0, 0.05).cubo(0.12, 0.16, 0.22, 0.32, -0.01, 0, 0, 0, 0, 0.05); return o.fecha(); } };
