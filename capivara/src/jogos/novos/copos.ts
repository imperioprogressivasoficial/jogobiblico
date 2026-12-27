/** Onde está a bolinha?: ela some embaixo de um copo, os copos trocam de lugar, e a criança acompanha com os olhos. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, inteiro, macio, mesona, v3 } from './base';
import { coisa, usaveis } from './objetos';

function copo(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.4).torno([[0.36, 0], [0.38, 0.03], [0.26, 0.62], [0.24, 0.65], [0, 0.66]], 0, 0, 0, 32).cor(0xffffff, 0.5).torno([[0.352, 0.14], [0.329, 0.26]], 0, 0, 0, 32);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832; o.cor(0xf4c440, 0.5).bola(0.035, Math.cos(a) * 0.305, 0.4, Math.sin(a) * 0.305); }
  return o.fecha();
}
class Copos extends Rodada {
  private copos: { o: THREE.Group; lugar: number }[] = [];
  private certo = 0;
  private bola!: THREE.Group;
  private readonly n: number;
  constructor(p: Palco) {
    super(p, [-0.9, -1.75, 0.3], [[VIZINHOS[(p.fase + 2) % 4], 1.0, -1.8, -0.3, 0.8]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [5, 6, 7][n] + Math.floor(f / 4);
    this.tolera = [1, 3];
    this.n = n === 2 && f > 3 ? 4 : 3;
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.6, 2.3, 0.5); o.cor(0x7a52b0, 0.95, 'pano').cubo(3.3, 0.02, 1.9, 0, 0.495, 0.1, 0, 0, 0, 0.01).cor(0xf4c440, 0.8, 'pano'); for (let i = 0; i < 17; i++) o.bola(0.05, -1.6 + i * 0.2, 0.49, 1.05, 1, 0.8, 0.7); });
    const m = copo(CORES6[p.fase % 2 ? 0 : 1]);
    for (let i = 0; i < this.n; i++) { const o = this.poe(m.clone(), this.x(i), 0.52, 0.15); this.cresce(o, i * 0.08); this.copos.push({ o, lugar: i }); }
    p.fala('j_copos');
    this.preso = 9;
    this.depois(0.7, () => this.nova());
  }
  vista() { return { alvo: v3(0, 1.0, -0.25), l: 3.65, a: 4.1, de: v3(0, 0.62, 1) }; }
  private x(i: number): number { return (i - (this.n - 1) / 2) * (this.n === 4 ? 0.88 : 1.1); }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    this.preso = 9;
    this.certo = inteiro(0, this.n - 1);
    const c = this.copos[this.certo];
    const ids = usaveis(['bola', 'joaninha', 'estrela', 'morango', 'patinho', 'concha', 'coracao']);
    this.bola = this.poe(coisa(ids[(this.feito + f) % ids.length], 0.36), c.o.position.x, 0.52, 0.15);
    const y = 0.52;
    this.levanta(c.o, 0.95);
    const trocas = [2, 4, 6][n] + Math.floor((this.feito + f) / 3);
    const ritmo = Math.max(0.2, [0.62, 0.46, 0.34][n] - f * 0.012 - this.feito * 0.008);
    let t = 1.15;
    for (let i = 0; i < trocas; i++) {
      this.depois(t, () => {
        const a = inteiro(0, this.n - 1); let b = inteiro(0, this.n - 1); while (b === a) b = inteiro(0, this.n - 1);
        const [p, q] = [this.copos.find((k) => k.lugar === a)!, this.copos.find((k) => k.lugar === b)!];
        [p.lugar, q.lugar] = [b, a];
        const [xa, xb] = [this.x(a), this.x(b)];
        this.m.som.fx('swish', 0.16, 1.2);
        this.anima(ritmo * 0.92, (k) => { const e = macio(k), s = Math.sin(k * Math.PI) * 0.42; p.o.position.set(xa + (xb - xa) * e, y, 0.15 + s); q.o.position.set(xb + (xa - xb) * e, y, 0.15 - s); this.bola.position.x = c.o.position.x; this.bola.position.z = c.o.position.z; });
      });
      t += ritmo;
    }
    this.depois(0.95, () => { this.bola.visible = false; });
    this.depois(t + 0.1, () => { this.preso = 0; });
  }
  private levanta(o: THREE.Group, dur: number, fim?: () => void): void { this.m.som.fx('mole1', 0.25, 1.1); this.anima(dur, (k) => { const s = Math.min(1, Math.sin(k * Math.PI) * 1.7); o.position.y = 0.52 + s * 0.62; o.rotation.x = -s * 0.5; }, () => { o.position.y = 0.52; o.rotation.x = 0; this.m.som.fx('toc', 0.3, 1); fim?.(); }); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const c = this.perto(d, this.copos, (x) => x.o.position.clone().setY(0.82), 66);
    if (!c) return;
    this.preso = 9;
    this.alcance = 1;
    const certo = c === this.copos[this.certo];
    this.bola.visible = true;
    this.bola.position.set(this.copos[this.certo].o.position.x, 0.52, 0.15);
    if (certo) { this.levanta(c.o, 1.3); this.depois(0.3, () => { this.acertou(v3(c.o.position.x, 1.7, 0.1), 12); this.pula(this.bola, 0.35, 0.7); }); } else { this.bola.visible = false; this.levanta(c.o, 0.8); this.depois(0.3, () => this.errou()); this.depois(0.95, () => { this.bola.visible = true; this.levanta(this.copos[this.certo].o, 1.1); }); }
    this.depois(certo ? 1.4 : 2.2, () => { this.some(this.bola, 0, 0.15); if (!this.acabando) this.depois(0.2, () => this.nova()); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.3 + Math.sin(this.t * 2) * 0.15, -0.45); }
  gesto() { return { de: this.copos[this.certo].o.position.clone().setY(0.82) }; }
}
export const coposJogo: Jogo = { id: 'copos', tipo: 'pensar', abre: 5, nome: 'Onde está a bolinha?', foco: 40, icone: 'j_copos', cria: (p) => new Copos(p), objeto: () => { const g = new THREE.Group(); [-0.36, 0.36].forEach((x) => { const c = copo(CORES6[0]); c.scale.setScalar(0.8); c.position.set(x, 0, -0.1); g.add(c); }); const b = coisa('bola', 0.34); b.position.set(0, 0, 0.35); g.add(b); return g; } };
