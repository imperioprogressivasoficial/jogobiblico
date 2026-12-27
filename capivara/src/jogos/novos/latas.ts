/** Derruba-latas: toque na lata para jogar a bola. As de cima caem junto quando perdem o apoio. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, sorteio, v3 } from './base';

const R = 0.2, H = 0.42;
function lata(i: number): THREE.Group {
  const o = new Obra();
  o.cor(CORES6[i % 6], 0.35).tubo(R, R, H - 0.05, 0, 0.025, 0, 0, 0, 0, 26).cor(0xd6dde2, 0.25).tubo(R * 0.94, R, 0.03, 0, H - 0.03, 0, 0, 0, 0, 26).tubo(R, R * 0.94, 0.03, 0, 0, 0, 0, 0, 0, 26).cor(0xfffaf0, 0.5).tubo(R + 0.003, R + 0.003, 0.17, 0, 0.12, 0, 0, 0, 0, 26);
  o.cor(CORES6[(i + 2) % 6], 0.5); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.2832; o.bola(0.035, Math.sin(a) * (R + 0.002), 0.205, Math.cos(a) * (R + 0.002), 1, 1.3, 1); }
  return o.fecha();
}
/** Montinhos: em cada andar, onde ficam as latas (em larguras de lata). */
const PILHAS = [[[-0.5, 0.5], [0]], [[-1, 0, 1], [-0.5, 0.5], [0]], [[-1.5, -0.5, 0.5, 1.5], [-1, 0, 1], [-0.5, 0.5]], [[-1, 1], [-1, 1], [0]], [[-1.5, -0.5, 0.5, 1.5], [-1.5, 1.5], [-1.5, 1.5]], [[-1.5, -0.5, 0.5, 1.5], [-1, 0, 1], [-0.5, 0.5], [0]], [[-1, 0, 1], [-1, 0, 1]]];
interface Lata { o: THREE.Group; x: number; andar: number; caiu: boolean }

class Latas extends Rodada {
  private latas: Lata[] = [];
  private readonly prancha: THREE.Group;
  private readonly moldes = [0, 1, 2, 3, 4, 5].map(lata);
  private x = 0;
  private fora = 0;
  private readonly anda: number;
  private joga = 0;
  private readonly y0 = 0.86;
  constructor(p: Palco) {
    super(p, [-1.05, 1.35, 0.6], [[VIZINHOS[(p.fase + 3) % 4], 1.08, 1.3, -0.6, 0.62]], 0.7);
    const { nivel: n, fase: f } = p;
    this.anda = [0, 0.45, 0.75][n] + (n ? f * 0.02 : f > 5 ? 0.3 : 0);
    this.total = [9, 16, 22][n] + f;
    this.tolera = [[3, 8], [4, 10], [6, 14]][n] as [number, number];
    p.meta(0, this.total);
    // a barraca listrada, como nas festas de rua
    this.obra((o) => {
      o.cor(0x8a5a33, 0.8, 'madeira').cubo(0.13, 3.1, 0.13, -1.72, 0, -1.75).cubo(0.13, 3.1, 0.13, 1.72, 0, -1.75).cor(0xf6e7c6, 0.9, 'pano').cubo(3.4, 2.0, 0.05, 0, 0.8, -2.1);
      for (let i = 0; i < 9; i++) { const x = -1.68 + i * 0.42; o.cor(i % 2 ? 0xfffaf0 : 0xe2574b, 0.8, 'pano').cubo(0.42, 0.06, 0.9, x, 2.86, -1.65, 0.5).bola(0.21, x, 2.66, -1.26, 1, 0.75, 0.12); }
      o.cor(0xb57d43, 0.8, 'madeira').cubo(3.5, 0.78, 0.7, 0, 0, -1.55, 0, 0, 0, 0.04); for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfffaf0 : 0x4f8fd4, 0.8, 'pano').cubo(0.44, 0.7, 0.03, -1.54 + i * 0.44, 0.03, -1.19);
    });
    const t = new Obra(); t.cor(0xeabb80, 0.7, 'madeira').cubo(2.0, 0.08, 0.5, 0, 0.78, -1.55, 0, 0, 0, 0.03); this.prancha = this.poe(t.fecha());
    p.fala('j_latas');
    this.monta();
  }
  vista() { return { alvo: v3(0, 1.4, -0.7), l: 3.7, a: 4.3, de: v3(0, 0.22, 1) }; }
  private monta(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.latas.splice(0)) q.o.removeFromParent();
    const op = n === 0 ? [0, 1, 6] : n === 1 ? [1, 3, 6, 2] : [2, 4, 5];
    const d = PILHAS[op[(this.joga + f) % op.length]]; this.joga++;
    let i = 0;
    d.forEach((l, andar) => l.forEach((x) => { const o = this.poe(this.moldes[(i * 5 + andar + f) % 6].clone()); this.latas.push({ o, x: x * (R * 2 + 0.03), andar, caiu: false }); this.cresce(o, 0.05 + i * 0.04, 0.3); i++; }));
    this.preso = 0.5;
  }
  private em(q: Lata): THREE.Vector3 { return v3(this.x + q.x, this.y0 + q.andar * H, -1.55); }
  /** Quem está apoiado em cima desta. */
  private emCima(q: Lata): Lata[] { return this.latas.filter((x) => !x.caiu && x.andar === q.andar + 1 && Math.abs(x.x - q.x) < R * 2 + 0.02); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const m = this.noPlano(d, -1.35, v3(0, 0, 1));
    if (!m || m.y < 0.5 || m.y > 3.2) return;
    this.preso = [0.32, 0.38, 0.42][this.nivel];
    this.ela.c.agir('forca');
    this.m.som.fx('vupt', 0.25, 1);
    const b = this.obra((o) => o.cor(0xffffff, 0.6).bola(0.13, 0, 0, 0).cor(0xe2574b, 0.6).aro(0.128, 0.012, 0, 0, 0, 0.6, 0.5), -0.6, 0.9, 1.5);
    const de = b.position.clone(), t = [0.22, 0.26, 0.28][this.nivel];
    this.anima(t, (k) => { b.position.lerpVectors(de, m, k); b.position.y += Math.sin(k * Math.PI) * 0.25; b.rotation.x = -k * 9; }, () => {
      const q = this.latas.filter((x) => !x.caiu).map((x) => ({ x, e: Math.hypot(m.x - this.x - x.x, (m.y - (this.y0 + x.andar * H + H / 2)) * 0.9) })).filter(({ e }) => e < R + 0.11).sort((a, c) => a.e - c.e)[0]?.x;
      const pos = b.position.clone();
      this.anima(0.6, (k) => b.position.set(pos.x + (q ? 0.3 : 0) * k, pos.y - k * k * 2.2, pos.z + (q ? 0.7 : -0.4) * k), () => b.removeFromParent());
      if (!q) { this.m.som.fx('pano1', 0.3, 0.8); this.errou(); return; }
      this.derruba(q, Math.sign(q.x + this.x - m.x) || 1, 0);
      if (this.acabando) return;
      if (this.latas.every((x) => x.caiu)) { this.preso = 9; this.m.brilhos(5); this.depois(1.1, () => { this.preso = 0; this.monta(); }); }
    });
  };
  private derruba(q: Lata, lado: number, n: number): void {
    q.caiu = true;
    const de = this.em(q), v = v3(lado * sorteio(0.6, 1.5), sorteio(0.7, 1.4), sorteio(0.4, 1.3)), g = sorteio(4, 9) * lado, r = sorteio(-8, 8);
    this.anima(0.95, (k) => { const t = k * 0.95; q.o.position.set(de.x + v.x * t, de.y + v.y * t - 4.6 * t * t, de.z + v.z * t); q.o.rotation.set(r * t, 0, -g * t); }, () => q.o.removeFromParent());
    this.depois(n * 0.05, () => this.m.som.fx('toc', 0.4, 1.5 + Math.random() * 0.4));
    this.acertou(de.clone().add(v3(0, 0.45, 0.3)), n ? 5 : 10);
    // sem apoio embaixo, a de cima cai também
    for (const x of this.emCima(q)) { if (this.acabando && this.feito >= this.total) { x.caiu = true; this.some(x.o, 0.1, 0.3); continue; } const apoio = this.latas.filter((y) => !y.caiu && y.andar === q.andar && Math.abs(x.x - y.x) < R * 2 + 0.02); const firme = apoio.some((y) => Math.abs(y.x - x.x) < 0.05) || (apoio.some((y) => y.x < x.x) && apoio.some((y) => y.x > x.x)); if (!firme) this.derruba(x, lado, n + 1); }
  }
  protected roda(dt: number): void {
    if (this.anda && !this.acabando) this.fora += dt;
    this.x = this.anda ? Math.sin(this.fora * (0.9 + this.anda * 0.5)) * 0.5 * Math.min(1, this.anda * 1.6) : 0;
    this.prancha.position.x = this.x;
    for (const q of this.latas) if (!q.caiu) q.o.position.copy(this.em(q));
    this.p.olhar.set(0.35, 0.1);
  }
  gesto() {
    // mira onde a lata vai estar quando a bola chegar
    const q = this.latas.filter((x) => !x.caiu).sort((a, b) => a.andar - b.andar || this.emCima(b).length - this.emCima(a).length)[0];
    if (!q) return null;
    const t = [0.22, 0.26, 0.28][this.nivel], x = this.anda ? Math.sin((this.fora + t + 0.03) * (0.9 + this.anda * 0.5)) * 0.5 * Math.min(1, this.anda * 1.6) : 0;
    return { de: v3(x + q.x, this.y0 + q.andar * H + H / 2, -1.35) };
  }
}
export const latas: Jogo = { id: 'latas', tipo: 'agilidade', abre: 9, nome: 'Derruba-latas', foco: 45, icone: 'j_latas', cria: (p) => new Latas(p), objeto: () => { const g = new THREE.Group(); [[-0.22, 0, 0], [0.22, 0, 1], [0, H, 2]].forEach(([x, y, i]) => { const o = lata(i); o.position.set(x, y, 0); g.add(o); }); const o = new Obra(); o.cor(0xffffff, 0.6).bola(0.13, 0.5, 0.13, 0.25).cor(0xe2574b, 0.6).aro(0.128, 0.012, 0.5, 0.13, 0.25, 0.6, 0.5); g.add(o.fecha()); return g; } };
