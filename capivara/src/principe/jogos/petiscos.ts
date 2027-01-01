/** Conta os petiscos: a criança põe na tigela a quantidade do cartão (nas outras dificuldades, o resultado da continha) e toca nele para comer. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { etiqueta, inteiro, v3 } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, jogoDele } from './base';

const TIGELA = v3(0.62, 0, 0.55), CESTO = v3(-0.72, 0, 0.62);
function biscoito(): THREE.Group {
  const o = new Obra(); o.cor(0xd9924a, 0.8).cubo(0.13, 0.05, 0.055, 0, -0.025, 0, 0, 0, 0, 0.022);
  for (const x of [-1, 1]) for (const z of [-1, 1]) o.bola(0.043, x * 0.067, 0, z * 0.026, 1, 0.66, 1);
  return o.fecha();
}
/** Lugar de cada petisco dentro da tigela: um no meio, depois a roda, depois a pilha de cima. */
const vaga = (i: number): THREE.Vector3 => { const [n, r, y] = i < 1 ? [1, 0, 0] : i < 7 ? [6, 0.19, 0] : i < 8 ? [1, 0, 0.06] : [6, 0.15, 0.065], a = ((i - (i < 7 ? 1 : 8)) / n) * Math.PI * 2 + (i > 7 ? 0.5 : 0); return v3(TIGELA.x + Math.cos(a) * r, 0.1 + y, TIGELA.z + Math.sin(a) * r); };
class Petiscos extends RodadaDele {
  private readonly molde = biscoito();
  private readonly dentro: THREE.Group[] = [];
  private readonly cartao: THREE.Group; private readonly letra: ReturnType<typeof etiqueta>; private readonly visor: ReturnType<typeof etiqueta>;
  private quer = 3; private ultimo = 0; private ocupado = true;
  constructor(p: Palco) {
    super(p, [-1.05, -0.75, 0.45], [TIGELA.x, -0.12, 0], 0.66, [], 0.86);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 5][n] + Math.floor(f / 6);
    this.tolera = [1, 3]; this.jeito = 'senta';
    p.meta(0, this.total);
    this.obra((o) => {
      // tigela com ossinho, e a cesta dos petiscos
      o.cor(0x6fb7e0, 0.35).torno([[0, 0], [0.33, 0], [0.37, 0.03], [0.33, 0.2], [0.29, 0.2], [0.27, 0.07], [0, 0.07]], TIGELA.x, 0, TIGELA.z, 36);
      o.cor(0xffffff, 0.5).capsula(0.022, 0.1, TIGELA.x, 0.1, TIGELA.z + 0.36, 0, 0, Math.PI / 2, 1, 1, 0.5); for (const x of [-1, 1]) for (const y of [-1, 1]) o.bola(0.03, TIGELA.x + x * 0.07, 0.1 + y * 0.02, TIGELA.z + 0.36, 1, 1, 0.5);
      o.cor(0xc98b4e, 0.9, 'madeira').torno([[0, 0], [0.36, 0], [0.42, 0.24], [0.39, 0.25], [0.35, 0.12], [0, 0.12]], CESTO.x, 0, CESTO.z, 30).cor(0xa56c38, 0.9, 'madeira').aro(0.41, 0.028, CESTO.x, 0.245, CESTO.z, Math.PI / 2).aro(0.385, 0.018, CESTO.x, 0.12, CESTO.z, Math.PI / 2);
    });
    for (let i = 0; i < 11; i++) { const b = this.molde.clone(), a = i * 2.4, r = i < 6 ? 0.2 : i < 10 ? 0.1 : 0; this.poe(b, CESTO.x + Math.cos(a) * r, 0.17 + (i < 6 ? 0 : i < 10 ? 0.055 : 0.11), CESTO.z + Math.sin(a) * r); b.rotation.set(0.1 * (i % 3), a * 1.7, 0.08 * (i % 2)); }
    // o cartão do pedido, numa plaquinha de pé atrás
    const c = new Obra(); c.cor(0xa8703c, 0.8, 'madeira').cubo(0.09, 0.75, 0.07, -0.42, 0, -0.04).cubo(0.09, 0.75, 0.07, 0.42, 0, -0.04).cubo(1.4, 0.72, 0.09, 0, 0.62, 0, 0, 0, 0, 0.05).cor(0xfff3d8, 0.9).cubo(1.26, 0.58, 0.03, 0, 0.69, 0.045, 0, 0, 0, 0.012);
    this.cartao = this.poe(c.fecha(), 0.3, 0, -1.15); this.letra = etiqueta(' ', 1.16, 0.52); this.letra.position.set(0, 0.98, 0.08); this.cartao.add(this.letra);
    this.visor = this.poe(etiqueta(' ', 0.72, 0.48, '#ffffff'), TIGELA.x + 0.58, 0.3, TIGELA.z + 0.2); this.visor.visible = n === 0;
    p.fala(n ? 'j_pr_petiscos2' : 'j_pr_petiscos');
    this.pede();
  }
  vista() { return { alvo: v3(0, 1.0, -0.05), l: 3.35, a: 3.5, de: v3(0, 0.62, 1) }; }
  private pede(): void {
    const { nivel: n, fase: f } = this.p; let t = '';
    for (let i = 0; i < 12; i++) {
      if (n === 0) { this.quer = inteiro(1 + Math.floor(f / 5), Math.min(9, 4 + Math.floor(f / 2))); t = String(this.quer); }
      else if (n === 1) { const a = inteiro(1, 3 + Math.floor(f / 3)), b = inteiro(1, 3 + Math.floor(f / 4)); this.quer = a + b; t = `${a} + ${b}`; }
      else if (Math.random() < 0.6) { const a = inteiro(5, 8 + Math.floor(f / 3)), b = inteiro(1, a - 2); this.quer = a - b; t = `${a} - ${b}`; } else { const a = inteiro(2, 5), b = inteiro(2, 5), c = inteiro(1, 3); this.quer = a + b - c; t = `${a} + ${b} - ${c}`; }
      if (this.quer !== this.ultimo && this.quer <= 11) break;
    }
    this.ultimo = this.quer; this.letra.userData.muda(t.replace('-', '−')); this.m.som.fx('papel', 0.25, 1.2);
    this.anima(0.35, (k) => this.cartao.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.07));
    this.ocupado = false; this.preso = 0.15; this.conta();
  }
  private conta(): void { if (this.nivel === 0) this.visor.userData.muda(this.dentro.length ? String(this.dentro.length) : ' '); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || this.ocupado) return;
    const onde = this.perto(d, ['cesto', 'tigela', 'dog'] as const, (x) => (x === 'cesto' ? v3(CESTO.x, 0.2, CESTO.z) : x === 'tigela' ? v3(TIGELA.x, 0.08, TIGELA.z + 0.12) : v3(TIGELA.x, 0.72, this.dog.p.z + 0.1)), 84);
    if (onde === 'cesto') this.poe1(); else if (onde === 'tigela') this.tira1(); else if (onde === 'dog') this.come();
  };
  private poe1(): void {
    if (this.dentro.length >= 12) { this.treme(this.visor); return; }
    const b = this.molde.clone(); this.poe(b, CESTO.x, 0.34, CESTO.z); b.rotation.y = this.dentro.length * 1.3;
    this.leva(b, vaga(this.dentro.length), 0.34, 0.42, () => this.m.som.fx('toc', 0.24, 1.3)); this.dentro.push(b); this.preso = 0.12; this.m.som.fx('mole1', 0.2, 1.3); this.conta();
    this.anima(0.3, (k) => { this.alcance = Math.sin(k * Math.PI) * 0.5; });
    if (this.dentro.length === 1) this.late('chama', true);
  }
  private tira1(): void {
    const b = this.dentro.pop(); if (!b) return;
    this.leva(b, v3(CESTO.x, 0.3, CESTO.z), 0.3, 0.4, () => b.removeFromParent()); this.preso = 0.12; this.m.som.fx('pop1', 0.22, 1.1); this.conta();
  }
  private come(): void {
    if (!this.dentro.length) { this.faz('inclina'); this.late('curto'); return; }
    this.ocupado = true; this.preso = 99;
    if (this.dentro.length !== this.quer) { this.faz('inclina'); this.late('curto'); this.errou(this.cartao); this.depois(0.7, () => { this.ocupado = false; this.preso = 0; }); return; }
    const ultima = this.feito + 1 >= this.total; this.acertou(v3(TIGELA.x, 1.25, 0), 10 + this.quer, !ultima);
    this.jeito = 'pe'; this.lulu.comendo = 1.3;
    this.dentro.splice(0).forEach((b, i) => this.some(b, 0.25 + i * 0.09, 0.16, () => { if (i % 2 === 0) this.m.som.fx('croc1', 0.2, 1.2 + (i % 3) * 0.1); this.m.solta('migalha', v3(TIGELA.x, 0.25, TIGELA.z), 0.03, v3((i % 3) * 0.3 - 0.3, 0.9, 0.4), 0.4, 5); }));
    this.depois(1.45, () => { this.jeito = 'senta'; this.late('feliz'); this.conta(); if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.vence(0.1); return; } this.depois(0.4, () => this.pede()); });
  }
  protected roda(): void { this.lulu.olhar.set(-0.25, -0.35); this.p.olhar.set(0.5, -0.25); }
  gesto() {
    if (this.ocupado) return null; const q = this.dentro.length;
    return { de: q < this.quer ? v3(CESTO.x, 0.2, CESTO.z) : q > this.quer ? v3(TIGELA.x, 0.08, TIGELA.z + 0.12) : v3(TIGELA.x, 0.72, this.dog.p.z + 0.1) };
  }
}
export const petiscosDele = jogoDele('petiscos', 'Conta os petiscos', 6, (p) => new Petiscos(p), 46);
