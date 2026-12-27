/** Pizzaria: o pedido diz quantos de cada recheio; a criança conta e monta a pizza igualzinha. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, inteiro, mesona, mistura, v3 } from './base';

const RECHEIOS: { id: string; faz(o: Obra): void }[] = [
  { id: 'tomate', faz: (o) => { o.cor(0xd9402f, 0.45).tubo(0.13, 0.13, 0.035, 0, 0, 0, 0, 0, 0, 24).cor(0xf28a6a, 0.5); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832; o.bola(0.032, Math.cos(a) * 0.075, 0.036, Math.sin(a) * 0.075, 1.3, 0.25, 1); } } },
  { id: 'queijo', faz: (o) => { const f = new THREE.Shape(); f.moveTo(-0.13, -0.1); f.lineTo(0.14, -0.08); f.lineTo(0, 0.14); f.closePath(); o.cor(0xfbd45a, 0.6).forma(f, 0.05, 0, 0.025, 0, -Math.PI / 2, 0, 0, 1, 0.012).cor(0xe8b23a, 0.7).bola(0.025, 0.02, 0.055, 0, 1, 0.3, 1).bola(0.018, -0.05, 0.055, 0.05, 1, 0.3, 1); } },
  { id: 'cogumelo', faz: (o) => { o.cor(0xf5e6cf, 0.8).bola(0.12, 0, 0.02, -0.03, 1.1, 0.22, 0.75).cubo(0.07, 0.035, 0.13, 0, 0.003, 0.07, 0, 0, 0, 0.015).cor(0xb98c63, 0.8).aro(0.1, 0.012, 0, 0.038, -0.025, Math.PI / 2, 0, 0, Math.PI * 2, 24, 1.1, 0.7, 1); } },
  { id: 'azeitona', faz: (o) => { o.cor(0x55703a, 0.35).aro(0.075, 0.036, 0, 0.035, 0, Math.PI / 2); } },
  { id: 'manjericao', faz: (o) => { o.cor(0x4c9a3c, 0.6).bola(0.13, 0, 0.025, 0, 1, 0.16, 0.55, 0, 0.4).cor(0x7cc35c, 0.6).barra([-0.11, 0.045, 0.04], [0.11, 0.045, -0.04], 0.006); } },
  { id: 'milho', faz: (o) => { o.cor(0xf9cb35, 0.45); for (const [x, z] of [[0, 0], [0.07, 0.03], [-0.06, 0.04], [0.02, -0.07], [-0.05, -0.05]]) o.bola(0.036, x, 0.025, z, 1, 0.9, 1.1); } }];

function massa(): THREE.Group { const o = new Obra(); o.cor(0xe9bd7a, 0.85).torno([[0, 0], [0.8, 0], [0.88, 0.05], [0.86, 0.11], [0.78, 0.12], [0.74, 0.08], [0, 0.08]], 0, 0, 0, 48).cor(0xd24a2c, 0.6).tubo(0.75, 0.75, 0.02, 0, 0.075, 0, 0, 0, 0, 44).cor(0xfbe08c, 0.6); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.06 + (i / 22) * 0.6; o.varia(0.05).bola(0.12, Math.cos(a) * r, 0.085, Math.sin(a) * r, 1.2, 0.12, 1, 0, i); } return o.fecha(); }
interface Item { r: number; n: number; feito: number; e: THREE.Object3D & { userData: { muda(t: string): void } }; conta: string }

class Pizza extends Rodada {
  private readonly moldes = RECHEIOS.map((r) => { const o = new Obra(); r.faz(o); return o.fecha(); });
  private readonly potes: { r: number; p: THREE.Vector3; o: THREE.Group }[] = [];
  private pedido: Item[] = [];
  private quadro = this.poe(new THREE.Group(), 0, 0, 0);
  private pizza = this.poe(new THREE.Group(), 0, 0.53, -0.12);
  private postos = 0;
  private readonly base = massa();
  constructor(p: Palco) {
    super(p, [-1.34, -1.75, 0.45], [[VIZINHOS[p.fase % 4], 1.34, -1.8, -0.45, 0.78]], 0.92);
    const { nivel: n, fase: f } = p;
    this.total = [3, 4, 4][n] + Math.floor(f / 5);
    this.tolera = [1, 4];
    p.meta(0, this.total);
    const q = [3, 4, 5][n] + (n === 1 && f > 6 ? 1 : 0);
    this.obra((o) => {
      mesona(o, 3.6, 2.7, 0.5); o.cor(0xd9574b, 0.9, 'pano'); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) o.cubo(0.5, 0.012, 0.5, -1.5 + i * 0.5, 0.496, -1 + j * 0.5, 0, 0, 0, 0.005);
      o.cor(0xeabb80, 0.8, 'madeira').tubo(0.95, 0.95, 0.03, 0, 0.5, -0.12, 0, 0, 0, 40);
      o.cor(0xa8703c, 0.8, 'madeira').cubo(1.56, 0.92, 0.08, 0, 1.0, -1.45, 0, 0, 0, 0.06).cor(0xfff3d8, 0.9).cubo(1.42, 0.78, 0.03, 0, 1.07, -1.4, 0, 0, 0, 0.012).cor(0xa8703c, 0.8, 'madeira').cubo(0.09, 1.1, 0.07, -0.5, 0, -1.5).cubo(0.09, 1.1, 0.07, 0.5, 0, -1.5);
    });
    const tig = new Obra(); tig.cor(0xffffff, 0.4).torno([[0, 0], [0.2, 0], [0.3, 0.16], [0.32, 0.17], [0.29, 0.18], [0.18, 0.05], [0, 0.05]], 0, 0, 0, 28); const t = tig.fecha();
    const passo = Math.min(0.92, 3.3 / q);
    mistura([0, 1, 2, 3, 4, 5]).slice(0, q).forEach((r, i) => {
      const x = v3((i - (q - 1) / 2) * passo, 0.51, 1.02);
      const g = this.poe(new THREE.Group(), x.x, x.y, x.z); g.scale.setScalar(Math.min(1.12, passo * 1.45)); g.add(t.clone());
      for (let k = 0; k < 5; k++) { const c = this.moldes[r].clone(); c.position.set(Math.cos(k * 2.4) * 0.1, 0.08 + k * 0.025, Math.sin(k * 2.4) * 0.09); c.rotation.set(0.3 * Math.sin(k), k * 1.7, 0.3 * Math.cos(k)); g.add(c); }
      this.potes.push({ r, p: x, o: g });
    });
    p.fala('j_pizza');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.98, -0.25), l: 3.6, a: 4.4, de: v3(0, 0.95, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    this.pizza.clear(); this.pizza.position.set(0, 0.53, -0.12); this.pizza.scale.setScalar(1); this.pizza.rotation.set(0, 0, 0);
    this.pizza.add(this.base.clone()); this.cresce(this.pizza, 0, 0.35);
    this.quadro.clear();
    this.postos = 0;
    const k = Math.min(this.potes.length, n === 0 ? (f < 3 ? 1 : 2) : n === 1 ? (f < 5 ? 2 : 3) : 3);
    const teto = [f < 6 ? 4 : 5, 6, 7][n];
    this.pedido = mistura(this.potes).slice(0, k).map((q, i) => {
      const c = inteiro(n === 0 ? 1 : 2, teto), a = inteiro(1, Math.max(1, c - 1)), b = inteiro(1, 4);
      const conta = n === 2 ? (Math.random() < 0.5 ? `${a}+${c - a}` : `${c + b}−${b}`) : String(c);
      const passo = 1.36 / k, x = (i - (k - 1) / 2) * passo;
      const m = this.moldes[q.r].clone(); m.position.set(x, 1.6, -1.34); m.rotation.x = 1.15; m.scale.setScalar(Math.min(1.6, 1.25)); this.quadro.add(m);
      const e = etiqueta(conta, Math.min(0.5, passo * 0.95), 0.32); e.position.set(x, 1.27, -1.36); this.quadro.add(e);
      return { r: q.r, n: c, feito: 0, e: e as never, conta };
    });
    this.preso = 0.4;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.potes, (x) => x.p.clone().setY(0.66), 56);
    if (!q) return;
    const i = this.pedido.find((x) => x.r === q.r);
    if (!i || i.feito >= i.n) { this.errou(q.o); return; }
    i.feito++;
    this.alcance = 1;
    this.preso = 0.1;
    // cada pedacinho cai num lugar livre, espalhando do meio para fora
    const k = this.postos++, tot = this.pedido.reduce((s, x) => s + x.n, 0), a = k * 2.4 + 0.5, r = 0.1 + 0.52 * Math.sqrt((k + 0.4) / Math.max(4, tot));
    const c = this.moldes[q.r].clone();
    this.pizza.add(c);
    c.position.copy(q.p.clone().setY(0.85).sub(this.pizza.position));
    this.leva(c, v3(Math.cos(a) * r, 0.105, Math.sin(a) * r), 0.3, 0.45, () => this.m.som.fx('mole2', 0.25, 1.1 + (k % 5) * 0.1));
    c.rotation.y = k * 1.3;
    if (this.nivel < 2) this.p.letreiro(String(i.feito), q.p.clone().setY(1.1), '#fff2a8');
    this.m.som.fx('pop1', 0.2, 1 + i.feito * 0.08);
    if (i.feito === i.n) { i.e.userData.muda('✓'); this.p.ganha(5, v3(0, 1.8, -1.2), '#c9f29a'); this.m.som.sino(784); }
    if (this.pedido.some((x) => x.feito < x.n)) return;
    this.preso = 9;
    this.depois(0.45, () => {
      this.acertou(v3(0, 1.4, 0), 15);
      for (let j = 0; j < 6; j++) this.m.solta('espuma', v3((j - 2.5) * 0.2, 0.8, -0.1), 0.07, v3(0, 0.5, 0), 0.9, 0);
      this.turma[0].c.agir('comemora');
      this.anima(0.6, (e) => { this.pizza.rotation.y = e * Math.PI; });
      this.leva(this.pizza, v3(1.0, 1.05, -1.35), 0.6, 0.5, () => this.m.som.fx('croc1', 0.35, 1), 0.7);
      this.anima(0.6, (e) => this.pizza.scale.setScalar(1 - e * 0.65), undefined, 0.7);
      if (!this.acabando) this.depois(1.55, () => { this.preso = 0; this.nova(); });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.45, -0.4); }
  gesto() { const i = this.pedido.find((x) => x.feito < x.n); const q = i && this.potes.find((x) => x.r === i.r); return q ? { de: q.p.clone().setY(0.66) } : null; }
}
export const pizza: Jogo = { id: 'pizza', tipo: 'faz', abre: 5, nome: 'Pizzaria', foco: 40, icone: 'j_pizza', cria: (p) => new Pizza(p), objeto: () => { const g = new THREE.Group(); g.add(massa()); [0, 3, 4, 0, 3, 0, 4, 3, 0].forEach((r, i) => { const o = new Obra(); RECHEIOS[r].faz(o); const q = o.fecha(); const a = i * 2.4, d = 0.1 + 0.52 * Math.sqrt((i + 0.4) / 9); q.position.set(Math.cos(a) * d, 0.105, Math.sin(a) * d); q.scale.setScalar(1.25); g.add(q); }); g.rotation.x = 0.75; const h = new THREE.Group(); h.add(g); return h; } };
