/** Torre de blocos: o bloco balança lá em cima e a criança solta na hora certa. Cada bloco tem um número: a torre conta junto. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { puxa } from '../ator';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, sorteio, v3 } from './base';
import { coisa } from './objetos';

const TONS = [0xe2574b, 0xf0973c, 0xf4c440, 0x62b356, 0x4aa3a0, 0x4f8fd4, 0x8d6bc9, 0xe983ad];
const [L, H, D] = [1.35, 0.5, 0.95];
function bloco(l: number, i: number): THREE.Group {
  const o = new Obra();
  o.cor(TONS[i % 8], 0.55).cubo(l, H - 0.02, D, 0, 0, 0, 0, 0, 0, 0.055);
  if (l > 0.5) { o.cor(0xfff3d8, 0.8).tubo(0.19, 0.19, 0.03, 0, H / 2 - 0.01, D / 2 - 0.01, Math.PI / 2, 0, 0, 28); }
  const g = o.fecha();
  if (l > 0.5) { const e = etiqueta(String(i + 1), 0.36, 0.36); e.position.set(0, H / 2 - 0.01, D / 2 + 0.03); g.add(e); }
  return g;
}
class Torre extends Rodada {
  private topo = { x: 0, l: L, y: 0.34 };
  private cai: { o: THREE.Group; l: number; v: number } | null = null;
  private solto: { o: THREE.Group; l: number } | null = null;
  private alto = 0;
  private fase0 = Math.random() * 6;
  private readonly gancho: THREE.Group;
  private readonly corta: boolean;
  private balanca = 0;
  private readonly pilha: THREE.Group[] = [];
  constructor(p: Palco) {
    super(p, [-1.25, 0.25, 0.55], [[VIZINHOS[p.fase % 4], 1.3, 0.15, -0.55, 0.76]], 0.86);
    const { nivel: n, fase: f } = p;
    this.total = [6, 9, 12][n] + Math.floor(f * [0.7, 0.8, 1][n]);
    this.corta = n > 0;
    this.tolera = [[1, 4], [1, 3], [1, 3]][n] as [number, number];
    p.meta(0, this.total);
    this.obra((o) => { o.cor(0xc9b48c, 1, 'pedra').cubo(2.1, 0.2, 1.4, 0, 0, 0, 0, 0, 0, 0.06); o.cor(0xb67c48, 0.8, 'madeira').cubo(1.7, 0.14, 1.15, 0, 0.2, 0, 0, 0, 0, 0.05); });
    this.gancho = this.obra((o) => { o.cor(0xd9a45a, 0.9, 'palha').barra([-0.4, 0, 0], [0, 0.42, 0], 0.018).barra([0.4, 0, 0], [0, 0.42, 0], 0.018).barra([0, 0.42, 0], [0, 7, 0], 0.022); o.cor(0xe0aa35, 0.4).bola(0.06, 0, 0.42, 0); });
    p.fala('j_torre');
    this.novo();
  }
  vista() { return { alvo: v3(0, 1.75 + this.alto, 0), l: 3.7, a: 5, de: v3(0, 0.2, 1) }; }
  private novo(): void {
    const l = this.topo.l;
    this.solto = { o: this.poe(bloco(l, this.feito)), l };
    this.fase0 = Math.random() < 0.5 ? 0 : Math.PI;
    this.balanca = 0;
  }
  private get onde(): number { return Math.sin(this.balanca + this.fase0 + Math.PI / 2) * [1.05, 1.15, 1.25][this.nivel]; }
  private get altura(): number { return this.topo.y + 1.55; }
  protected toca = (tipo: string, _d: Dedo): void => {
    if (tipo !== 'desce' || !this.solto) return;
    this.cai = { ...this.solto, v: 0 };
    this.solto = null;
    this.m.som.fx('vupt', 0.25, 0.9);
  };
  private alarga(): void { if (this.corta) this.topo.l = Math.min(L, Math.max(0.62, this.topo.l + 0.22)); }
  private chegou(): void {
    const { o, l } = this.cai!;
    const { topo } = this;
    const dx = o.position.x - topo.x;
    const sobra = Math.abs(dx);
    this.cai = null;
    const folga = [0.72, 0.5, 0.42][this.nivel] * l;
    const n = this.feito;
    if (sobra > folga + (this.corta ? l * 0.35 : 0)) {
      // fora da torre: escorrega para o lado, e o próximo vem mais largo, para ela conseguir
      this.errou();
      this.alarga();
      const lado = Math.sign(dx);
      const y = o.position.y;
      this.anima(0.75, (k) => { o.position.set(topo.x + dx + lado * k * 1.1, y + 0.25 * Math.sin(k * 3) - k * k * (y + 0.4), k * 0.4); o.rotation.z = -lado * k * 4; }, () => { this.some(o); this.novo(); });
      return;
    }
    o.position.y = topo.y;
    this.m.som.fx('toc', 0.55, 0.8 + n * 0.02);
    for (let i = 0; i < 5; i++) this.m.solta('migalha', v3(o.position.x + sorteio(-l / 2, l / 2), topo.y + 0.03, D / 2), 0.035, v3(sorteio(-0.6, 0.6), sorteio(0.3, 0.9), 0.3), 0.4, 4);
    let fica = o;
    let vale = 10;
    if (sobra < 0.09) { this.anima(0.16, (k) => { o.position.x = topo.x + dx * (1 - k); }); vale = 20; this.m.brilhos(4); this.p.letreiro('Perfeito!', v3(topo.x, topo.y + 0.9, 0.5), '#fff2a8'); }
    else if (this.corta) {
      // o pedaço que ficou para fora cai
      const nl = l - sobra;
      const x = topo.x + dx / 2;
      if (nl < 0.3) { this.errou(); this.alarga(); this.some(o, 0, 0.3, () => this.novo()); return; }
      fica = this.poe(bloco(nl, n), x, topo.y, 0);
      o.removeFromParent();
      const resto = this.obra((q) => q.cor(TONS[n % 8], 0.55).cubo(sobra, H - 0.02, D, 0, 0, 0, 0, 0, 0, 0.04), x + Math.sign(dx) * l / 2, topo.y, 0);
      const de = resto.position.clone();
      this.anima(0.8, (k) => { resto.position.set(de.x + Math.sign(dx) * k * 0.6, de.y - k * k * (de.y + 1), 0); resto.rotation.z = -Math.sign(dx) * k * 3; }, () => resto.removeFromParent());
      topo.l = nl; topo.x = x;
    } else {
      // no fácil, a torre se ajeita sozinha para não ir andando para o lado
      const [de, nx] = [o.position.x, THREE.MathUtils.clamp(topo.x + dx * 0.5, -0.3, 0.3)];
      this.anima(0.2, (k) => { o.position.x = de + (nx - de) * k; });
      topo.x = nx;
    }
    this.pilha.push(fica);
    topo.y += H - 0.02;
    this.anima(0.3, (k) => { fica.scale.set(1 + 0.06 * Math.sin(k * Math.PI), 1 - 0.1 * Math.sin(k * Math.PI), 1); });
    if (sobra > 0.09) this.seguidos = Math.min(this.seguidos, 2);
    this.acertou(v3(topo.x, topo.y + 0.2, 0.5), vale);
    if (this.feito <= 10 && this.nivel === 0) this.p.fala(`num${this.feito}`);
    if (this.acabando) { const c = this.poe(coisa('estrela', 0.6), topo.x, topo.y, 0); this.cresce(c, 0.1, 0.5); this.anima(3, (k) => { c.rotation.y = k * 9; }); return; }
    // no jeito fácil, a torre alta vai ficando mais larga de novo quando ela acerta bem
    if (this.corta && vale === 20) topo.l = Math.min(L, topo.l + 0.1);
    this.novo();
  }
  protected roda(dt: number): void {
    const { nivel: n } = this;
    const quer = Math.max(0, this.topo.y - 1.15);
    if (Math.abs(quer - this.alto) > 0.002) { this.alto += (quer - this.alto) * puxa(dt, 3.4); this.m.enquadra(); }
    if (this.solto) {
      this.balanca += dt * ([1.25, 1.75, 2.15][n] + this.p.fase * 0.035 + this.feito * 0.025);
      this.solto.o.position.set(this.onde, this.altura, 0);
      this.solto.o.rotation.z = Math.cos(this.balanca + this.fase0 + Math.PI / 2) * -0.05;
      this.gancho.position.set(this.onde, this.altura + H - 0.04, 0);
      this.gancho.visible = true;
    } else { this.gancho.position.y += dt * 2.2; }
    if (this.cai) { this.cai.v += 15 * dt; this.cai.o.position.y -= this.cai.v * dt; this.cai.o.rotation.z *= Math.exp(-dt * 12); if (this.cai.o.position.y <= this.topo.y) this.chegou(); }
    // torre torta balança um tiquinho
    if (this.acabando) this.pilha.forEach((b, i) => { b.rotation.y = Math.sin(this.t * 3 + i * 0.4) * 0.04; });
    this.p.olhar.set(0.5, Math.min(0.9, 0.2 + this.alto * 0.2));
  }
  gesto() { const s = this.solto; return s && Math.abs(this.onde - this.topo.x) < 0.1 ? { de: v3(this.topo.x, this.topo.y + 0.5, 0.4) } : null; }
}
export const torre: Jogo = { id: 'torre', tipo: 'agilidade', abre: 3, nome: 'Torre de blocos', foco: 45, icone: 'j_torre', cria: (p) => new Torre(p), objeto: () => { const g = new THREE.Group(); [[0, 0], [0.12, 1], [-0.06, 2]].forEach(([x, i]) => { const b = bloco(1.1, i); b.position.set(x, i * (H - 0.02), 0); g.add(b); }); return g; } };
