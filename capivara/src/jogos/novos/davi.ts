/** A funda de Davi: a funda gira e a mira passeia; toque na hora certa para a pedrinha acertar o alvo. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mistura, sorteio, v3 } from './base';

interface Alvo { o: THREE.Group; a: number; r: number; anda: number; f: number; caiu: boolean }
const MAO = v3(0, 0.75, 1.4), LEQUE = 0.56;

function alvo(): THREE.Group {
  const o = new Obra();
  o.cor(0x9a6b42, 0.8, 'madeira').cubo(0.07, 0.62, 0.06, 0, 0, -0.05).cubo(0.5, 0.06, 0.3, 0, 0, -0.05, 0, 0, 0, 0.02);
  [[0.36, 0xfffaf0], [0.3, 0xe2574b], [0.2, 0xfffaf0], [0.1, 0xe2574b]].forEach(([r, c], i) => o.cor(c, 0.6).tubo(r, r, 0.05, 0, 0.82, -0.02 + i * 0.012, Math.PI / 2, 0, 0, 34));
  o.cor(0xb57d43, 0.8, 'palha').aro(0.36, 0.035, 0, 0.82, 0.005);
  return o.fecha();
}
class Davi extends Rodada {
  private alvos: Alvo[] = [];
  private readonly seta: THREE.Group;
  private readonly funda: THREE.Group;
  private mira = 0;
  private relogio = 0;
  private readonly rapidez: number;
  private readonly molde = alvo();
  private voa = false;
  constructor(p: Palco) {
    super(p, [0, 1.4, Math.PI], [[VIZINHOS[p.fase % 4], 1.38, 1.15, -0.8, 0.62]], 0.72);
    const { nivel: n, fase: f } = p;
    this.total = [8, 10, 12][n] + Math.floor(f / 3);
    this.tolera = [2, 6];
    this.rapidez = [0.95, 1.35, 1.75][n] + f * 0.03;
    p.meta(0, this.total);
    // o vale: capim, pedras e o riacho das cinco pedrinhas
    this.obra((o) => {
      o.cor(0x5fb4e0, 0.2).cubo(5.4, 0.015, 0.42, 0, 0.004, 0.35, 0, 0.06, 0, 0.006).cor(0xb9ae9f, 1, 'pedra'); for (let i = 0; i < 18; i++) o.varia(0.08).bola(0.1 + (i % 3) * 0.03, -2.5 + i * 0.3, 0.03, (i % 2 ? 0.12 : 0.6) + Math.sin(i * 2.3) * 0.05, 1.2, 0.6, 1);
      o.cor(0xa79a88, 1, 'pedra'); for (const [x, z, s] of [[-1.9, -2.6, 0.5], [1.95, -2.7, 0.6], [-2.1, -1.2, 0.35], [2.1, -1.3, 0.32]]) o.varia(0.05).bola(s, x, s * 0.4, z, 1.1, 0.8, 0.9);
    });
    const s = new Obra(); s.cor(0xffd23f, 0.4, 'liso', 0.6); for (let i = 0; i < 7; i++) s.bola(0.075 - i * 0.004, 0, 0, -0.7 - i * 0.27, 1, 0.5, 1);
    this.seta = this.poe(s.fecha(), MAO.x, 0.22, MAO.z);
    // a argola que passeia na altura dos alvos: é nela que a criança olha para tocar na hora certa
    const m = new Obra(); m.cor(0xffd23f, 0.4, 'liso', 0.7).aro(0.27, 0.035, 0, 0.72, -3.1).barra([-0.4, 0.72, -3.1], [-0.2, 0.72, -3.1], 0.028).barra([0.4, 0.72, -3.1], [0.2, 0.72, -3.1], 0.028).barra([0, 1.12, -3.1], [0, 0.92, -3.1], 0.028).barra([0, 0.32, -3.1], [0, 0.52, -3.1], 0.028); this.seta.add(m.fecha());
    const k = new Obra(); k.cor(0x7a4f2c, 0.9).barra([0, 0, 0], [0.42, 0.03, 0], 0.012).barra([0, 0, 0.02], [0.42, 0.03, 0.05], 0.012).cor(0x9a6b42, 0.9).bola(0.08, 0.46, 0.02, 0.02, 1.2, 0.6, 1).cor(0xc9c3b8, 0.8, 'pedra').bola(0.06, 0.46, 0.05, 0.02);
    this.funda = this.poe(k.fecha(), 0, 1.5, 1.15);
    p.fala('j_davi');
    this.arma();
  }
  vista() { return { alvo: v3(0, 0.85, -0.15), l: 3.8, a: 4.6, de: v3(0, 0.95, 1) }; }
  private arma(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.alvos.splice(0)) if (!q.caiu) this.some(q.o);
    const k = Math.min([2, 3, 3][n] + (f > 6 ? 1 : 0), this.total - this.feito);
    const lug = mistura([-0.42, -0.21, 0, 0.21, 0.42]).slice(0, k);
    for (const a of lug) { const o = this.poe(this.molde.clone()); const s = [1, 0.88, 0.74][n]; this.cresce(o, 0.05, 0.4, s); this.alvos.push({ o, a, r: sorteio(2.7, 3.7), anda: n === 2 ? sorteio(0.04, 0.08) : n === 1 && f > 5 ? 0.06 : 0, f: Math.random() * 6, caiu: false }); }
    this.poeAlvos();
    this.preso = 0.4;
  }
  private poeAlvos(): void { for (const q of this.alvos) if (!q.caiu) { const a = q.a + Math.sin(this.t * 1.1 + q.f) * q.anda; q.o.position.set(MAO.x + Math.sin(a) * q.r, 0, MAO.z - Math.cos(a) * q.r); q.o.rotation.y = -a * 0.6; } }
  protected posa(q: Parameters<NonNullable<Rodada['ela']['pose']>>[0]): void { q.braco(1, 2.5, 0.5, 0); q.mao(1, 0.3, 0); }
  protected toca = (tipo: string): void => {
    if (tipo !== 'desce' || this.voa) return;
    this.voa = true; this.preso = 9;
    const a = this.mira;
    this.m.som.fx('vupt3', 0.35, 1.1);
    const pedra = this.obra((o) => o.cor(0xb9b2a5, 0.9, 'pedra').bola(0.075, 0, 0, 0, 1.1, 0.9, 1), MAO.x, 1.6, MAO.z - 0.2);
    // o primeiro alvo na direção da pedra
    const folga = (q: Alvo) => Math.abs(Math.atan2(q.o.position.x - MAO.x, MAO.z - q.o.position.z) - a) * q.r;
    const q = this.alvos.filter((x) => !x.caiu && folga(x) < [0.42, 0.36, 0.31][this.nivel]).sort((x, y) => x.r - y.r)[0];
    const r = q ? q.r : 4.8, fim = v3(MAO.x + Math.sin(a) * r, q ? 0.82 * q.o.scale.x : 0.1, MAO.z - Math.cos(a) * r), de = pedra.position.clone();
    this.anima(0.13 + r * 0.055, (k) => { pedra.position.lerpVectors(de, fim, k); pedra.position.y += Math.sin(k * Math.PI) * 0.22; pedra.rotation.x -= 0.4; }, () => {
      if (q) {
        q.caiu = true;
        this.m.som.fx('toc', 0.5, 0.8);
        this.acertou(q.o.position.clone().add(v3(0, 1.25, 0.2)), folga(q) < 0.12 ? 20 : 10);
        this.anima(0.5, (k) => { q.o.rotation.x = -1.45 * k * k; }, () => this.some(q.o, 0.25));
        this.anima(0.4, (k) => { pedra.position.set(fim.x + k * 0.3, Math.max(0.06, fim.y - k * k * 1.2), fim.z + k * 0.4); }, () => pedra.removeFromParent());
      } else { this.m.som.fx('mato1', 0.35, 1); pedra.removeFromParent(); this.errou(); }
      if (this.acabando) return;
      this.depois(0.3, () => { this.voa = false; this.preso = 0; if (this.alvos.every((x) => x.caiu)) { this.preso = 9; this.depois(0.5, () => this.arma()); } });
    });
  };
  protected roda(dt: number): void {
    if (!this.voa) this.relogio += dt * this.rapidez;
    this.mira = Math.sin(this.relogio) * LEQUE;
    this.seta.rotation.y = -this.mira;
    this.seta.visible = !this.acabando;
    this.ela.angulo = Math.PI - this.mira * 0.8;
    this.ela.c.raiz.updateMatrixWorld(true); this.ela.c.pontoMao(1, this.funda.position).y += 0.04;
    this.funda.rotation.y = -this.t * 13;
    this.funda.children[0].visible = !this.voa;
    this.poeAlvos();
    this.p.olhar.set(0, 0.1);
  }
  gesto() { const q = this.alvos.find((x) => !x.caiu && Math.abs(Math.atan2(x.o.position.x - MAO.x, MAO.z - x.o.position.z) - this.mira) * x.r < 0.1); return q && !this.voa ? { de: q.o.position.clone().setY(0.8) } : null; }
}
export const davi: Jogo = { id: 'davi', tipo: 'agilidade', abre: 10, nome: 'A funda de Davi', foco: 45, icone: 'j_davi', cria: (p) => new Davi(p), objeto: () => { const g = alvo(); const o = new Obra(); o.cor(0xb9b2a5, 0.9, 'pedra'); for (const [x, z] of [[0.36, 0.2], [0.5, 0.05], [0.26, 0.32]]) o.varia(0.05).bola(0.08, x, 0.06, z, 1.2, 0.8, 1); g.add(o.fecha()); return g; } };
