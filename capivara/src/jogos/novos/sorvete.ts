/** Sorveteria: monta a casquinha igual ao pedido, de baixo para cima. No difícil o pedido some e é preciso lembrar. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mesona, um, v3 } from './base';

const SABORES = [{ id: 'morango', cor: 0xf08aa6, ponto: 0xc9385a }, { id: 'chocolate', cor: 0x7a4a2e, ponto: 0x4a2a18 }, { id: 'creme', cor: 0xfbe7ae, ponto: 0xe2b85a }, { id: 'limao', cor: 0xa8d873, ponto: 0x6ba53c }, { id: 'uva', cor: 0xa983d6, ponto: 0x6d45a8 }, { id: 'ceu', cor: 0x8accec, ponto: 0xffffff }];
const CASCA = 0.5, MX = 0.36, PX = -1.12;
function casquinha(): THREE.Group {
  const o = new Obra();
  o.cor(0xdba35a, 0.9, 'palha').torno([[0, 0], [0.05, 0.02], [0.2, 0.46], [0.235, 0.47], [0.24, 0.53], [0.2, 0.53], [0, 0.42]], 0, 0, 0, 26);
  o.cor(0xb97f3a, 0.9); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.barra([Math.cos(a) * 0.05, 0.03, Math.sin(a) * 0.05], [Math.cos(a + 0.9) * 0.203, 0.45, Math.sin(a + 0.9) * 0.203], 0.009).barra([Math.cos(a) * 0.05, 0.03, Math.sin(a) * 0.05], [Math.cos(a - 0.9) * 0.203, 0.45, Math.sin(a - 0.9) * 0.203], 0.009); }
  return o.fecha();
}
function bola(i: number): THREE.Group {
  const s = SABORES[i];
  const o = new Obra();
  o.cor(s.cor, 0.75).bola(0.25, 0, 0.17, 0, 1, 0.92, 1, 0, 0, 0, 24);
  for (let k = 0; k < 11; k++) { const a = (k / 11) * 6.2832; o.varia(0.05).cor(s.cor, 0.75).bola(o.s(0.055, 0.075), Math.cos(a) * 0.225, 0.05, Math.sin(a) * 0.225, 1, 0.75, 1); }
  o.cor(s.ponto, 0.6); for (let k = 0; k < 9; k++) { const [a, b] = [k * 2.4, 0.25 + (k % 4) * 0.28]; o.bola(0.02, Math.cos(a) * Math.sin(b + 0.2) * 0.245, 0.17 + Math.cos(b + 0.2) * 0.225, Math.sin(a) * Math.sin(b + 0.2) * 0.245, 1.3, 0.8, 1); }
  return o.fecha();
}

class Sorvete extends Rodada {
  private readonly bolas = SABORES.map((_, i) => bola(i));
  private pedido: number[] = [];
  private postas = 0;
  private potes: { s: number; p: THREE.Vector3; o: THREE.Group }[] = [];
  private readonly minha = this.poe(new THREE.Group(), MX, 0.62, -0.25);
  private readonly modelo = this.poe(new THREE.Group(), PX, 0.62, -0.5);
  private readonly pano: THREE.Group;
  private escondido = false;
  private readonly sabores: number;
  constructor(p: Palco) {
    super(p, [1.08, -1.75, -0.4], [[VIZINHOS[p.fase % 4], -0.12, -1.95, 0, 0.8]], 0.92);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 6][n] + Math.floor(f / 4);
    this.tolera = [1, 4];
    this.sabores = Math.min(6, [3, 4, 5][n] + (f > 5 ? 1 : 0));
    p.meta(0, this.total);
    this.obra((o) => {
      mesona(o, 3.5, 2.8, 0.5, 0xf5c9d6); o.cor(0xffffff, 0.6).cubo(3.3, 0.02, 2.6, 0, 0.495, 0, 0, 0, 0, 0.01);
      o.cor(0xa8703c, 0.8, 'madeira').tubo(0.24, 0.27, 0.06, MX, 0.5, -0.25, 0, 0, 0, 28).aro(0.155, 0.025, MX, 0.92, -0.25, Math.PI / 2); for (const a of [0.5, 2.6, 4.7]) o.barra([MX + Math.cos(a) * 0.2, 0.54, -0.25 + Math.sin(a) * 0.2], [MX + Math.cos(a) * 0.16, 0.92, -0.25 + Math.sin(a) * 0.16], 0.018);
      o.cor(0xffffff, 0.5).cubo(0.88, 1.86, 0.05, PX, 0.5, -0.86, -0.08, 0, 0, 0.12).cor(0xe87aa4, 0.6).cubo(0.96, 1.94, 0.04, PX, 0.47, -0.9, -0.08, 0, 0, 0.13).cor(0xe87aa4, 0.6).tubo(0.3, 0.33, 0.12, PX, 0.5, -0.5, 0, 0, 0, 26);
    });
    this.pano = this.obra((o) => { o.cor(0xb48be0, 0.95, 'pano').torno([[0.44, 0], [0.4, 0.5], [0.33, 1.1], [0.2, 1.4], [0, 1.48]], 0, 0, 0, 30).cor(0xf2bd34, 0.5).bola(0.09, 0, 1.52, 0).cor(0xffffff, 0.9, 'pano').aro(0.44, 0.03, 0, 0.03, 0, Math.PI / 2); }, PX, 0.58, -0.5);
    this.pano.visible = false;
    const pote = new Obra();
    pote.cor(0xffffff, 0.35).torno([[0, 0], [0.27, 0], [0.33, 0.24], [0.36, 0.26], [0.33, 0.28], [0.29, 0.24], [0, 0.2]], 0, 0, 0, 28);
    const molde = pote.fecha();
    const cols = this.sabores <= 3 ? 3 : this.sabores === 4 ? 4 : 3;
    for (let i = 0; i < this.sabores; i++) {
      const lin = Math.floor(i / cols), na = Math.min(cols, this.sabores - lin * cols);
      const p2 = v3(((i % cols) - (na - 1) / 2) * (cols === 4 ? 0.82 : 1.0), 0.5, (this.sabores > 4 ? 0.42 : 0.72) + lin * 0.66);
      const g = this.poe(new THREE.Group(), p2.x, p2.y, p2.z);
      const b = this.bolas[i].clone(); b.position.y = 0.13; b.scale.set(1.1, 0.95, 1.1);
      g.add(molde.clone(), b);
      this.potes.push({ s: i, p: p2, o: g });
    }
    p.fala('j_sorvete');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.14, -0.2), l: 3.55, a: 4.2, de: v3(0, 0.7, 1) }; }
  private pilha(g: THREE.Group, i: number, s: number): THREE.Group { const b = this.bolas[s].clone(); b.position.y = CASCA - 0.04 + i * 0.29; g.add(b); return b; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    this.minha.clear(); this.modelo.clear();
    this.minha.position.set(MX, 0.56, -0.25);
    this.minha.scale.setScalar(1);
    this.minha.add(casquinha()); this.modelo.add(casquinha());
    const q = Math.min(4, [2, 3, 3][n] + (f > 4 ? 1 : 0));
    this.pedido = [];
    while (this.pedido.length < q) { const s = um(this.potes).s; if (this.pedido[this.pedido.length - 1] !== s || (n > 0 && Math.random() < 0.25)) this.pedido.push(s); }
    this.pedido.forEach((s, i) => { const b = this.pilha(this.modelo, i, s); this.cresce(b, 0.15 + i * 0.12, 0.3); });
    this.modelo.scale.setScalar(0.92);
    this.postas = 0;
    this.pano.visible = false;
    this.escondido = false;
    this.preso = 0.5;
    this.cresce(this.minha, 0, 0.3);
    // no difícil, o pedido fica coberto depois de um tempinho
    if (n === 2) { this.preso = Math.max(1.6, 3 - f * 0.1); this.depois(this.preso - 0.35, () => this.cobre()); }
  }
  private cobre(): void { this.escondido = true; this.pano.visible = true; this.m.som.fx('pano1', 0.35, 1.2); this.anima(0.3, (k) => { this.pano.position.y = 0.58 + (1 - k) * 1.4; }); }
  private espia(): void { if (!this.escondido) return; this.preso = 1.3; this.m.som.fx('pano1', 0.3, 1.4); this.anima(1.25, (k) => { this.pano.position.y = 0.58 + Math.min(1, Math.sin(k * Math.PI) * 1.8) * 1.5; }, () => { this.pano.position.y = 0.58; }); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    // tocar no pano deixa espiar de novo
    const [x, y] = this.p.tela(v3(PX, 1.2, -0.5));
    if (this.escondido && Math.hypot(x - d.x, y - d.y) < 60) { this.espia(); return; }
    const q = this.perto(d, this.potes, (z) => z.p.clone().setY(0.72), 58);
    if (!q) return;
    if (q.s !== this.pedido[this.postas]) { this.errou(q.o); this.espia(); return; }
    const i = this.postas++;
    const fim = this.postas === this.pedido.length;
    this.preso = fim ? 9 : 0.22;
    this.alcance = 1;
    const b = this.pilha(this.minha, i, q.s);
    const para = b.position.clone();
    b.position.copy(q.p.clone().setY(0.75).sub(this.minha.position));
    this.m.som.fx('mole1', 0.35, 1 + i * 0.12);
    this.leva(b, para, 0.3, 0.35, () => { this.m.som.fx('mole2', 0.35, 1.2); this.pula(this.minha, 0.04, 0.2); });
    this.p.ganha(5, v3(MX + 0.3, 1.1 + i * 0.25, -0.2), '#ffe27a');
    if (!fim) return;
    this.depois(0.4, () => {
      this.acertou(v3(MX, 2.1, -0.25));
      if (this.escondido) this.anima(0.3, (k) => { this.pano.position.y = 0.58 + k * 2.2; }, () => { this.pano.visible = false; });
      const a = this.turma[0];
      this.leva(this.minha, v3(-0.1, 1.0, -1.45), 0.6, 0.5, () => { this.m.som.fx('lambe', 0.4, 1.2); a.c.agir('comemora'); this.some(this.minha.children[0] ? this.troca() : this.minha, 0.3, 0.3); }, 0.45);
      if (!this.acabando) this.depois(1.75, () => { this.preso = 0; this.nova(); });
    });
  };
  /** O sorvete entregue vira uma peça solta, para o próximo começar limpo. */
  private troca(): THREE.Group { const g = this.poe(new THREE.Group(), this.minha.position.x, this.minha.position.y, this.minha.position.z); for (const c of this.minha.children.slice()) g.add(c); return g; }
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.modelo.rotation.y = Math.sin(this.t * 1.1) * 0.25; this.p.olhar.set(-0.35, -0.4); }
  gesto() { const q = this.potes.find((x) => x.s === this.pedido[this.postas]); return q ? { de: q.p.clone().setY(0.72) } : null; }
}
export const sorvete: Jogo = { id: 'sorvete', tipo: 'faz', abre: 2, nome: 'Sorveteria', foco: 40, icone: 'j_sorvete', cria: (p) => new Sorvete(p), objeto: () => { const g = new THREE.Group(); g.add(casquinha()); [0, 2, 1].forEach((s, i) => { const b = bola(s); b.position.y = CASCA - 0.04 + i * 0.29; g.add(b); }); return g; } };
