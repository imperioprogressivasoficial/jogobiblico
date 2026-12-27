/** Potes de maná: cada família precisa de uma quantidade; a criança conta, põe no pote e fecha a tampa. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, mola, placa, sorteio, v3 } from './base';

function paozinho(): THREE.Group { const o = new Obra(); o.cor(0xfff4d6, 0.8).bola(0.13, 0, 0.07, 0, 1.15, 0.6, 1).cor(0xf3d9a0, 0.8).bola(0.07, 0.03, 0.125, 0.02, 1.2, 0.35, 1); return o.fecha(); }
function jarro(): THREE.Group {
  const o = new Obra();
  o.cor(0xc9794a, 0.85).torno([[0, 0], [0.26, 0], [0.42, 0.22], [0.44, 0.42], [0.34, 0.66], [0.33, 0.74], [0.38, 0.8], [0.34, 0.82], [0.27, 0.74], [0.27, 0.66], [0.36, 0.42], [0.3, 0.1], [0, 0.06]], 0, 0, 0, 36);
  o.cor(0xf3dcb0, 0.8).aro(0.435, 0.022, 0, 0.36, 0, Math.PI / 2).aro(0.43, 0.022, 0, 0.27, 0, Math.PI / 2); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; o.bola(0.03, Math.cos(a) * 0.437, 0.315, Math.sin(a) * 0.437); }
  return o.fecha();
}
function tampa(): THREE.Group { const o = new Obra(); o.cor(0xa85f38, 0.85).torno([[0, 0.02], [0.38, 0], [0.4, 0.04], [0.3, 0.1], [0, 0.14]], 0, 0, 0, 32).bola(0.08, 0, 0.17, 0); return o.fecha(); }

class Mana extends Rodada {
  private paes: { o: THREE.Group; p: THREE.Vector3; foi: boolean }[] = [];
  private readonly pote = this.poe(jarro(), 0, 0, -0.75);
  private readonly tampa = this.poe(tampa(), 0.95, 0.02, -0.55);
  private readonly quadro = placa(1.25, 0.62, 0.02);
  private readonly conta = placa(0.6, 0.46, 0.02);
  private readonly molde = paozinho();
  private pede = 1;
  private tem = 0;
  private dentro: THREE.Group[] = [];
  private ultima = 0;
  constructor(p: Palco) {
    super(p, [-1.05, -1.75, 0.35], [[VIZINHOS[p.fase % 4], 1.05, -1.8, -0.35, 0.8]], 0.94);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 6][n] + Math.floor(f / 4);
    this.tolera = [1, 3];
    p.meta(0, this.total);
    this.poe(this.quadro, 0, 1.0, -1.35);
    this.obra((o) => { o.cor(0xa8703c, 0.8, 'madeira'); for (const s of [-1, 1]) o.cubo(0.08, 1.1, 0.08, s * 0.42, 0, -1.4, 0, 0, 0, 0.02); });
    this.conta.visible = n === 0; this.poe(this.conta, -0.95, 0, -0.55);
    p.fala('j_mana');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.75, -0.35), l: 3.5, a: 4.5, de: v3(0, 0.85, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.paes.splice(0)) this.some(q.o);
    for (const o of this.dentro.splice(0)) o.removeFromParent();
    const teto = [f < 4 ? 5 : 8, 12, 15][n];
    do this.pede = inteiro(n ? 4 : 1, teto); while (this.pede === this.ultima);
    this.ultima = this.pede;
    const a = inteiro(1, this.pede - 1), b = inteiro(1, 5);
    const jeito = n === 0 ? 0 : n === 1 ? (f > 3 ? inteiro(0, 1) : 0) : inteiro(1, f > 4 ? 3 : 2);
    // difícil: soma, subtração e tabuada pequena
    const vez = [2, 3, 4, 5].filter((q) => this.pede % q === 0 && this.pede / q > 1);
    this.quadro.userData.escreve((jeito === 1 || (jeito === 3 && !vez.length)) && this.pede > 1 ? `${a} + ${this.pede - a}` : jeito === 2 ? `${this.pede + b} − ${b}` : jeito === 3 ? `${vez[0]} × ${this.pede / vez[0]}` : String(this.pede));
    this.pula(this.quadro, 0.1);
    if (n === 0) this.p.fala(`num${this.pede}`);
    this.tem = 0;
    this.conta.userData.escreve('0');
    const quantos = Math.min(18, this.pede + 3 + n);
    const cols = 6;
    for (let i = 0; i < quantos; i++) {
      const l = Math.floor(i / cols), na = Math.min(cols, quantos - l * cols);
      const p = v3(((i % cols) - (na - 1) / 2) * 0.54 + sorteio(-0.05, 0.05), 0.01, 0.22 + l * 0.52 + sorteio(-0.05, 0.05));
      const o = this.poe(this.molde.clone(), p.x, 3 + i * 0.12, p.z);
      o.rotation.y = Math.random() * 6;
      // o maná cai do céu devagar
      this.anima(0.8, (k) => { o.position.y = p.y + (1 - k) * (1 - k) * 2.6; o.rotation.z = Math.sin(k * 9) * 0.3 * (1 - k); }, undefined, i * 0.03);
      this.paes.push({ o, p, foi: false });
    }
    this.tampa.position.set(0.95, 0.02, -0.55); this.tampa.rotation.set(0, 0, 0);
    this.cresce(this.tampa, 0.3);
    this.preso = 1.0;
    this.m.som.fx('estrelas', 0.2, 1.2);
  }
  private bota(q: { o: THREE.Group; p: THREE.Vector3; foi: boolean }): void {
    q.foi = true; this.tem++;
    this.alcance = 1;
    const i = this.tem;
    this.m.som.fx('pop1', 0.25, 0.9 + i * 0.05);
    this.leva(q.o, v3(sorteio(-0.06, 0.06), 0.75, -0.75), 0.34, 0.7, () => { this.m.som.fx('mole2', 0.25, 1.3); q.o.position.set(Math.cos(i * 2.4) * 0.13, 0.32 + Math.min(12, i) * 0.036, -0.75 + Math.sin(i * 2.4) * 0.12); this.dentro.push(q.o); this.conta.userData.escreve(String(i)); if (this.nivel === 0 && i <= 10) this.p.letreiro(String(i), v3(0, 1.1, -0.6), '#fff2a8'); });
    this.preso = 0.1;
  }
  /** Errou a conta: o pote devolve tudo para o chão. */
  private devolve(): void {
    this.errou(this.pote);
    this.preso = 9;
    this.depois(0.4, () => {
      for (const q of this.paes) if (q.foi) { q.foi = false; this.leva(q.o, q.p, 0.4, 0.6); }
      this.dentro = []; this.tem = 0; this.conta.userData.escreve('0');
      this.leva(this.tampa, v3(0.95, 0.02, -0.55), 0.4, 0.4);
      this.depois(0.5, () => { this.preso = 0; });
    });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const [tx, ty] = this.p.tela(this.tampa.position.clone().setY(0.12));
    const [px, py] = this.p.tela(v3(0, 0.5, -0.75));
    const q = this.perto(d, this.paes.filter((x) => !x.foi), (x) => x.p.clone().setY(0.08), 38);
    if (q) { this.bota(q); return; }
    if (Math.hypot(tx - d.x, ty - d.y) > 62 && Math.hypot(px - d.x, py - d.y) > 58) return;
    if (!this.tem) return;
    this.preso = 9;
    this.m.som.fx('mole1', 0.25, 1.2);
    this.leva(this.tampa, v3(0, 0.8, -0.75), 0.35, 0.5, () => {
      this.m.som.fx('toc', 0.45, 0.9);
      if (this.tem !== this.pede) { this.devolve(); return; }
      this.acertou(v3(0, 1.5, -0.6), 15);
      this.anima(0.4, (k) => this.pote.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.1));
      this.turma[0].c.agir('comemora');
      if (!this.acabando) this.depois(1.0, () => { this.preso = 0; this.nova(); });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); if (this.tem === this.pede && this.preso <= 0) this.tampa.rotation.z = Math.sin(this.t * 8) * 0.08; this.p.olhar.set(0.3, -0.4); }
  gesto() { if (this.tem === this.pede) return { de: this.tampa.position.clone().setY(0.12) }; const q = this.paes.find((x) => !x.foi); return q ? { de: q.p.clone().setY(0.08) } : null; }
}
void mola;
export const mana: Jogo = { id: 'mana', tipo: 'numeros', abre: 4, nome: 'Potes de maná', foco: 40, icone: 'j_mana', cria: (p) => new Mana(p), objeto: () => { const g = jarro(); for (let i = 0; i < 6; i++) { const q = paozinho(); q.position.set(Math.cos(i * 2.4) * 0.15, 0.72 + i * 0.03, Math.sin(i * 2.4) * 0.14); q.rotation.y = i; g.add(q); } const e = paozinho(); e.position.set(0.52, 0, 0.3); g.add(e); return g; } };
