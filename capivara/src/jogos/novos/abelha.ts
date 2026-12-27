/** O voo da abelhinha: segurar o dedo faz subir, soltar faz descer. Ela pega o pólen e desvia das nuvens de chuva. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, sorteio, v3 } from './base';
import { coisa } from './objetos';

function abelhinha(): { g: THREE.Group; asas: THREE.Group[] } {
  const o = new Obra();
  o.cor(0xf6c233, 0.6, 'pano').bola(0.26, 0, 0, 0, 1.2, 0.95, 0.95, 0, 0, 0, 24);
  for (const x of [-0.13, 0.04]) o.cor(0x4a3428, 0.7, 'pano').geo(new THREE.TorusGeometry(0.236, 0.035, 8, 26).rotateY(Math.PI / 2), new THREE.Matrix4().makeScale(1, 1, 1).setPosition(x, 0, 0));
  o.cor(0xf9d25a, 0.6, 'pano').bola(0.2, 0.28, 0.05, 0, 1, 1, 1, 0, 0, 0, 22);
  for (const s of [-1, 1]) { o.cor(0x2b2422, 0.2).bola(0.036, 0.42, 0.09, s * 0.09, 0.7, 1.3, 1).cor(0xffffff, 0.2).bola(0.012, 0.444, 0.11, s * 0.085).cor(0xf29a7a, 0.8).bola(0.034, 0.42, 0.0, s * 0.13, 0.5, 0.8, 1.1).cor(0x4a3428, 0.6).fio([[0.32, 0.22, s * 0.06], [0.38, 0.34, s * 0.09], [0.45, 0.37, s * 0.1]], 0.011, 10).bola(0.03, 0.46, 0.37, s * 0.1); }
  o.cor(0x4a3428, 0.5).torno([[0.04, 0], [0, 0.09]], -0.3, 0, 0, 10, 1, 0, 0, Math.PI / 2);
  const g = o.fecha();
  const asas = [-1, 1].map((s) => { const a = new Obra(); a.cor(0xeaf7ff, 0.2).bola(0.17, 0, 0.16, 0, 0.62, 1.05, 0.12); const q = a.fecha(); q.position.set(-0.02, 0.2, s * 0.08); q.rotation.x = s * 0.5; g.add(q); return q; });
  g.rotation.y = -0.55;
  const h = new THREE.Group(); h.add(g);
  return { g: h, asas };
}
interface Coisa { o: THREE.Group; x: number; y: number; r: number; tipo: 'flor' | 'nuvem'; f: number; sobe: number }
const CHAO = 0.42, TETO = 3.05;

class Abelha extends Rodada {
  private readonly bicho = abelhinha();
  private y = 1.6;
  private vy = 0;
  private segura = false;
  private readonly coisas: Coisa[] = [];
  private prox = 0.6;
  private readonly molde: Record<string, THREE.Group>;
  private tonta = 0;
  private readonly vel: number;
  private vez = 0;
  private ultimo = 1.6;
  private comecou = false;
  constructor(p: Palco) {
    super(p, [0.15, -4.1, -0.15], [[VIZINHOS[(p.fase + 1) % 4], 1.5, -4.3, -0.4, 0.78]], 0.95);
    const { nivel: n, fase: f } = p;
    this.total = [14, 18, 24][n] + f;
    this.tolera = [2, 6];
    this.vel = [1.3, 1.7, 2.05][n] + f * 0.03;
    p.meta(0, this.total);
    this.poe(this.bicho.g, -0.95, this.y, 0.2);
    this.bicho.g.scale.setScalar(1.05);
    const fl = coisa('flor', 0.46);
    const nu = new Obra();
    for (const [x, y, r] of [[0, 0, 0.27], [0.27, -0.04, 0.2], [-0.27, -0.04, 0.2], [0.12, 0.14, 0.19], [-0.13, 0.12, 0.18]]) nu.cor(0x9aa7b5, 0.95).bola(r, x, y, 0, 1, 0.85, 0.8);
    for (const s of [-1, 1]) nu.cor(0x3a4450, 0.4).bola(0.032, s * 0.09, 0.02, 0.23, 1, 1.3, 0.6);
    nu.cor(0x3a4450, 0.6).fio([[-0.06, -0.08, 0.235], [0, -0.055, 0.24], [0.06, -0.08, 0.235]], 0.012, 10);
    for (const x of [-0.2, 0, 0.2]) nu.cor(0x62b0e8, 0.3).bola(0.035, x, -0.3 - Math.abs(x) * 0.2, 0, 0.8, 1.6, 0.8);
    this.molde = { flor: fl, nuvem: nu.fecha() };
    p.fala('j_abelha');
  }
  vista() { return { alvo: v3(0, 1.8, 0), l: 3.3, a: 3.7, de: v3(0, 0.12, 1) }; }
  protected toca = (tipo: string, d: Dedo): void => { this.segura = tipo !== 'sobe' && d.apertado !== false; if (tipo === 'desce') { this.comecou = true; this.m.som.fx('mosca', 0.12, 1.6); } };
  private nasce(): void {
    const { nivel: n } = this;
    this.vez++;
    // as flores formam um caminho que sobe e desce; a nuvem fica fora dele
    this.ultimo = THREE.MathUtils.clamp(this.ultimo + sorteio(-1, 1) * [0.55, 0.8, 0.95][n], CHAO + 0.35, TETO - 0.4);
    const poe = (tipo: 'flor' | 'nuvem', y: number, x = 2.5): void => { const o = this.poe(this.molde[tipo].clone(), x, y, 0.2); this.coisas.push({ o, x, y, r: tipo === 'flor' ? 0.46 : 0.38, tipo, f: Math.random() * 6, sobe: tipo === 'nuvem' && n === 2 && this.p.fase > 4 ? 0.28 : 0 }); };
    poe('flor', this.ultimo);
    if (this.vez % [4, 3, 2][n] === 0) { const y = this.ultimo > 1.7 ? this.ultimo - sorteio(1.25, 1.5) : this.ultimo + sorteio(1.25, 1.5); poe('nuvem', THREE.MathUtils.clamp(y, CHAO + 0.2, TETO), 2.6); }
  }
  protected roda(dt: number): void {
    const g = this.bicho.g;
    if (!this.p.dedo.apertado && !this.guia) this.segura = false;
    if (this.acabando) this.segura = this.y < 1.8;
    if (this.comecou || this.acabando) this.vy += (this.segura ? 6.4 : -5.4) * dt; else this.vy = Math.sin(this.t * 3) * 0.25;
    this.vy = THREE.MathUtils.clamp(this.vy * Math.exp(-dt * 1.7), -2.1, 2.1);
    this.y += this.vy * dt;
    if (this.y < CHAO) { this.y = CHAO; this.vy = Math.max(0.5, -this.vy * 0.4); }
    if (this.y > TETO) { this.y = TETO; this.vy = Math.min(0, this.vy); }
    this.tonta = Math.max(0, this.tonta - dt);
    g.position.y = this.y;
    g.rotation.z = this.vy * 0.2 + (this.tonta ? Math.sin(this.t * 26) * 0.3 * this.tonta : 0);
    this.bicho.asas.forEach((a, i) => { a.rotation.x = (i ? 1 : -1) * (0.45 + Math.abs(Math.sin(this.t * 34)) * 0.75); });
    if (this.comecou && !this.acabando) { this.prox -= dt * this.vel; if (this.prox <= 0) { this.prox = [1.25, 1.2, 1.15][this.nivel]; this.nasce(); } }
    for (const c of this.coisas.slice()) {
      c.x -= this.vel * dt;
      const y = c.y + Math.sin(this.t * 1.7 + c.f) * (0.04 + c.sobe);
      c.o.position.set(c.x, y - (c.tipo === 'flor' ? 0.25 : 0), 0.2);
      if (c.tipo === 'flor') c.o.rotation.y = this.t * 1.6 + c.f;
      const perto = Math.hypot(c.x - (-0.9), y - this.y) < c.r;
      if (perto && !this.acabando && !(c.tipo === 'nuvem' && this.tonta > 0)) {
        this.coisas.splice(this.coisas.indexOf(c), 1);
        if (c.tipo === 'flor') { this.some(c.o, 0, 0.16); this.acertou(v3(-0.7, this.y + 0.4, 0.2)); this.m.som.fx('pop1', 0.2, 1.4); } else { this.tonta = 1; this.errou(); this.m.som.fx('agua2', 0.3, 1.2); for (let i = 0; i < 8; i++) this.m.solta('agua', v3(c.x, y - 0.2, 0.3), 0.05, v3(sorteio(-0.6, 0.6), sorteio(-0.4, 0.6), 0.2), 0.6, 4); this.some(c.o, 0.1, 0.3); }
        continue;
      }
      if (c.x < -2.7) { c.o.removeFromParent(); this.coisas.splice(this.coisas.indexOf(c), 1); }
    }
    this.p.olhar.set(0.1, THREE.MathUtils.clamp((this.y - 1.4) * 0.4, -0.4, 0.6));
  }
  private guia = false;
  /** Guia certa: sobe se a próxima flor está mais alta, desviando da nuvem. */
  piloto(): void {
    this.guia = true; this.comecou = true;
    const f = this.coisas.filter((c) => c.tipo === 'flor' && c.x > -1.1).sort((a, b) => a.x - b.x)[0];
    const alvo = f ? f.y : this.ultimo;
    this.segura = this.y + this.vy * 0.28 < alvo;
  }
  gesto() { const f = this.coisas.find((c) => c.tipo === 'flor' && c.x > -0.8); return !this.comecou || (f && f.y > this.y + 0.3) ? { de: v3(-0.5, 0.95, 0.4) } : null; }
}
export const abelha: Jogo = { id: 'abelha', tipo: 'agilidade', abre: 6, nome: 'O voo da abelhinha', foco: 40, icone: 'j_abelha', cria: (p) => new Abelha(p), objeto: () => { const g = abelhinha().g; g.position.y = 0.4; const h = new THREE.Group(); h.add(g); return h; } };
