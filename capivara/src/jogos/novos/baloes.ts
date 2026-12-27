/** Estoura-balões: sobem balões de várias cores, e só valem os da cor que ela pedir. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mistura, sorteio, um, v3 } from './base';

const CORES = [{ id: 'verm', c: 0xdc4a3f }, { id: 'azul', c: 0x3f86cc }, { id: 'amar', c: 0xf4c237 }, { id: 'verde', c: 0x55ab48 }, { id: 'roxo', c: 0x8d5fc7 }, { id: 'rosa', c: 0xee86ae }];
export function balao(c: number): THREE.Group {
  const o = new Obra();
  o.cor(c, 0.22).torno([[0, -0.44], [0.05, -0.43], [0.2, -0.3], [0.33, -0.08], [0.36, 0.1], [0.3, 0.28], [0.17, 0.39], [0, 0.42]], 0, 0, 0, 26).tubo(0.02, 0.06, 0.07, 0, -0.5, 0);
  o.cor(0xffffff, 0.2, 'liso', 0.25).bola(0.06, -0.15, 0.2, 0.25, 0.8, 1.5, 0.5, 0, 0, -0.5);
  o.cor(0xf6efe0, 0.9).fio([[0, -0.5, 0], [0.04, -0.72, 0], [-0.03, -0.94, 0], [0.02, -1.14, 0]], 0.009, 14);
  return o.fecha();
}
interface Balao { o: THREE.Group; cor: number; x: number; v: number; f: number; some: boolean }

class Baloes extends Rodada {
  private readonly moldes = CORES.map((q) => balao(q.c));
  private readonly usa: number[];
  readonly baloes: Balao[] = [];
  alvo = 0;
  private proximo = 0.4;
  private ate = 5;
  private mostra: THREE.Object3D | null = null;
  constructor(p: Palco) {
    super(p, [-0.95, -1.1, 0.25], [[VIZINHOS[p.fase % 4], 1.05, -1.2, -0.25, 0.85]], 1.05);
    const { nivel: n, fase: f } = p;
    this.usa = mistura([0, 1, 2, 3, 4, 5]).slice(0, Math.min(6, [2, 3, 4][n] + Math.floor(f / [5, 4, 5][n])));
    this.total = [8, 13, 18][n] + f;
    p.meta(0, this.total);
    this.obra((o) => { o.cor(0xb67c48, 0.8, 'madeira').cubo(0.12, 0.62, 0.1, 0, 0, 0).cubo(0.8, 0.1, 0.5, 0, 0, 0, 0, 0, 0, 0.04); o.cor(0xfff3d8, 0.9).tubo(0.4, 0.4, 0.06, 0, 1.05, -0.03, Math.PI / 2, 0, 0, 32); o.cor(0xa8703c, 0.8, 'madeira').aro(0.42, 0.05, 0, 1.05, 0.0); }, 0.03, 0, -0.95);
    p.fala('j_balao');
    this.pede(um(this.usa), 1.2);
  }
  vista() { return { alvo: v3(0, 2.25, 0), l: 3.7, a: 6.1, de: v3(0, 0.1, 1) }; }
  private pede(cor: number, _espera = 0): void {
    this.alvo = cor;
    this.ate = this.feito + [5, 5, 4][this.nivel];
    if (this.mostra) this.some(this.mostra);
    const b = this.mostra = this.poe(this.moldes[cor].clone(), 0.03, 1.06, -0.86);
    this.cresce(b, 0.1, 0.4, 0.66);
    this.p.fala(`j_b_${CORES[cor].id}`);
  }
  private solta(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    const quer = this.baloes.some((b) => b.cor === this.alvo && b.o.position.y < 2.4);
    const cor = !quer || Math.random() < 0.4 ? this.alvo : um(this.usa);
    let x = 0;
    for (let i = 0; i < 12; i++) { x = sorteio(-1.45, 1.45); if (!this.baloes.some((b) => Math.abs(b.o.position.x - x) < 0.72 && b.o.position.y < 1.5)) break; }
    const o = this.poe(this.moldes[cor].clone(), x, 0.62, sorteio(-0.15, 0.3));
    // enche na hora, como se alguém soprasse
    this.cresce(o, 0, 0.45);
    this.m.som.fx('sopro', 0.08, 1.7);
    this.baloes.push({ o, cor, x, v: [0.62, 0.88, 1.12][n] + f * 0.022 + sorteio(-0.08, 0.12), f: Math.random() * 6, some: false });
    this.proximo = [0.95, 0.72, 0.56][n] - f * 0.012;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const b = this.perto(d, this.baloes.filter((q) => !q.some), (q) => q.o.position, 62);
    if (!b) return;
    if (b.cor !== this.alvo) { b.v *= 1.25; this.errou(); this.anima(0.4, (k) => b.o.scale.set(1 + Math.sin(k * 12) * 0.14 * (1 - k), 1 - Math.sin(k * 12) * 0.14 * (1 - k), 1)); return; }
    this.estoura(b);
    this.acertou(b.o.position);
    if (this.feito >= this.ate && !this.acabando) this.pede(um(this.usa.filter((c) => c !== this.alvo)));
  };
  private estoura(b: Balao): void {
    b.some = true;
    this.m.som.fx(um(['pop1', 'pop2', 'pop3']), 0.5, sorteio(0.9, 1.2));
    this.anima(0.09, (k) => b.o.scale.setScalar(1 + k * 0.28), () => { b.o.removeFromParent(); this.baloes.splice(this.baloes.indexOf(b), 1); });
    this.bracoE = 1;
    for (let i = 0; i < 5; i++) this.m.solta('coracao', b.o.position.clone(), 0.06, v3(sorteio(-1, 1), sorteio(0.2, 1.4), 0.3), 0.5, 3);
  }
  protected roda(dt: number): void {
    this.bracoE *= Math.exp(-dt * 5);
    if ((this.proximo -= dt) <= 0 && !this.acabando) this.solta();
    for (const b of this.baloes.slice()) {
      b.o.position.y += b.v * dt * (this.acabando ? 1.6 : 1);
      b.o.position.x = b.x + Math.sin(this.t * 1.3 + b.f) * 0.09;
      b.o.rotation.z = Math.sin(this.t * 1.3 + b.f + 1) * 0.07;
      if (b.o.position.y > 5.9 && !b.some) { b.o.removeFromParent(); this.baloes.splice(this.baloes.indexOf(b), 1); }
    }
    this.p.olhar.set(0.35, 0.55);
  }
  gesto() { const b = this.baloes.filter((q) => q.cor === this.alvo && !q.some && q.o.position.y > 0.75 && q.o.position.y < 3.9).sort((a, c) => c.o.position.y - a.o.position.y)[0]; return b ? { de: b.o.position } : null; }
}
export const baloes: Jogo = { id: 'baloes', tipo: 'agilidade', abre: 1, nome: 'Estoura-balões', foco: 40, icone: 'j_baloes', cria: (p) => new Baloes(p), objeto: () => balao(0xdc4a3f) };
