/** Cada um na sua sombra: a criança leva cada coisinha para o contorno que é dela. */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mesona, mistura, v3 } from './base';
import { FRUTAS, HORTA, OBJETOS, coisa, sombraDe, usaveis } from './objetos';

const FACEIS = ['bola', 'estrela', 'coracao', 'flor', 'chave', 'guardachuva', 'carrinho', 'casinha', 'foguete', 'urso', 'banana', 'cenoura', 'cogumelo', 'sino', 'lua', 'barco', 'peixinho', 'borboleta'];
const TOMBO = -0.78;
interface Peca { id: string; o: THREE.Group; casa: THREE.Vector3; feita: boolean; leva: boolean }
interface Vaga { id: string; o: THREE.Group; cheia: boolean }

class Sombras extends Rodada {
  readonly pecas: Peca[] = [];
  readonly vagas: Vaga[] = [];
  private readonly quadro: THREE.Group;
  private mao: Peca | null = null;
  private readonly rodadas: number;
  private readonly n: number;
  private vez = 0;
  private saco: string[];
  constructor(p: Palco) {
    super(p, [0, -2.05, 0], [[VIZINHOS[(p.fase + 1) % 4], 1.3, -1.9, -0.35, 0.72]], 0.95);
    const { nivel: n, fase: f } = p;
    this.n = Math.min(6, [3, 4, 5][n] + Math.floor(f / 5));
    this.rodadas = [2, 2, 3][n] + (f > 7 ? 1 : 0);
    this.total = this.n * this.rodadas;
    this.saco = mistura(usaveis(n === 0 ? FACEIS : n === 1 ? [...OBJETOS, 'banana', 'cenoura', 'morango', 'uva', 'pera'] : [...OBJETOS, ...FRUTAS, ...HORTA]));
    this.tolera = [[1, 4], [1, 4], [1, 3]][n] as [number, number];
    p.meta(0, this.total);
    this.ela.chao = this.ela.p.y = 0.62;
    this.turma[0].chao = this.turma[0].p.y = 0.5;
    this.obra((o) => { mesona(o, 3.3, 3.1, 0.5); o.cor(0x9c6a3a, 0.8, 'madeira').cubo(0.9, 0.62, 0.5, 0, 0, -2.0, 0, 0, 0, 0.05).cubo(0.6, 0.5, 0.45, 1.3, 0, -1.9, 0, 0, 0, 0.05); });
    this.quadro = this.obra((o) => { o.cor(0xa8703c, 0.8, 'madeira').cubo(3.0, 0.09, 1.72, 0, -0.06, 0, 0, 0, 0, 0.04); o.cor(0xf6e4bf, 0.95).cubo(2.8, 0.05, 1.52, 0, 0.02, 0, 0, 0, 0, 0.02); }, 0, 0.98, -0.72);
    this.quadro.rotation.x = Math.PI / 2 + TOMBO;
    p.fala('j_sombra');
    this.arruma();
  }
  vista() { return { alvo: v3(0, 0.95, -0.35), l: 3.35, a: 4.4, de: v3(0, 0.98, 1) }; }
  private arruma(): void {
    if (this.saco.length < this.n) this.saco = mistura(OBJETOS);
    const ids = this.saco.splice(0, this.n);
    const [cols, tam] = this.n <= 3 ? [3, 0.72] : this.n === 4 ? [2, 0.66] : [3, 0.64];
    const linhas = Math.ceil(this.n / cols);
    const lugar = (i: number, na: number) => { const [c, l] = [i % cols, Math.floor(i / cols)]; const q = Math.min(cols, na - l * cols); return [(c - (q - 1) / 2) * (cols === 2 ? 1.15 : 0.93), l] as const; };
    mistura(ids).forEach((id, i) => {
      const [x, l] = lugar(i, this.n);
      const o = sombraDe(id, linhas > 1 ? tam : tam * 1.25);
      // no quadro, "para cima" é o fundo dele
      const z = (l - (linhas - 1) / 2) * 0.74;
      const a = (linhas > 1 ? tam : tam * 1.25) / 2;
      o.position.set(x, 0.09, z + a);
      o.rotation.x = -Math.PI / 2;
      this.quadro.add(o);
      this.cresce(o, 0.1 + i * 0.07);
      this.vagas.push({ id, o, cheia: false });
    });
    ids.forEach((id, i) => {
      const [x, l] = lugar(i, this.n);
      const casa = v3(x, 0.5, linhas > 1 ? 0.42 + l * 0.62 : 0.72);
      const o = this.poe(coisa(id, linhas > 1 ? 0.52 : 0.62), casa.x, casa.y, casa.z);
      o.rotation.x = -0.45; // de frente para quem olha de cima
      this.cresce(o, 0.35 + i * 0.07);
      this.pecas.push({ id, o, casa, feita: false, leva: false });
    });
    this.preso = 0.7;
    this.m.som.fx('vupt', 0.3, 1.2);
  }
  private meio(q: { o: THREE.Object3D }): THREE.Vector3 { return new THREE.Box3().setFromObject(q.o).getCenter(v3()); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') {
      const q = this.mao = this.perto(d, this.pecas.filter((x) => !x.feita && !x.leva), (x) => x.o.position.clone().setY(0.75), 66);
      if (q) { this.m.som.fx('pop1', 0.25, 1.4); q.leva = true; this.anima(0.16, (k) => q.o.scale.setScalar(1 + 0.16 * k)); }
    }
    const q = this.mao;
    if (!q) return;
    if (tipo !== 'sobe') { const c = this.junto(d, v3(0, 1.2, 0.35)); q.o.position.set(c.x, c.y - 0.16, c.z); return; }
    this.mao = null;
    const v = this.perto(d, this.vagas.filter((x) => !x.cheia), (x) => this.meio(x), 74);
    if (v && v.id === q.id) {
      q.feita = v.cheia = true;
      const [e, r] = [v.o.getWorldPosition(v3()), v.o.getWorldQuaternion(new THREE.Quaternion())];
      const tam = v.o.children[0].scale.x / q.o.children[0].scale.x;
      e.add(v3(0, 0, 0.1).applyQuaternion(r));
      const [de, dq, ds] = [q.o.position.clone(), q.o.quaternion.clone(), q.o.scale.x];
      this.anima(0.22, (k) => { q.o.position.lerpVectors(de, e, k); q.o.quaternion.slerpQuaternions(dq, r, k); q.o.scale.setScalar(ds + (tam - ds) * k); }, () => { v.o.visible = false; this.m.som.fx('toc', 0.4, 1.3); });
      this.acertou(this.meio(v));
      if (!this.acabando && this.vagas.every((x) => x.cheia)) this.troca();
      return;
    }
    if (v) this.errou(v.o);
    else this.m.som.fx('mole1', 0.25, 1.2);
    this.leva(q.o, q.casa, 0.32, 0.15, () => { q.leva = false; });
    this.anima(0.2, (k) => q.o.scale.setScalar(1.16 - 0.16 * k));
  };
  private troca(): void {
    this.vez++;
    this.preso = 1.3;
    this.depois(0.75, () => { for (const x of this.pecas.splice(0)) this.some(x.o); for (const v of this.vagas.splice(0)) v.o.removeFromParent(); this.arruma(); });
  }
  protected roda(): void { const o = this.mao?.o.position; this.p.olhar.set(o ? THREE.MathUtils.clamp(o.x * 0.5, -0.7, 0.7) : 0, this.acabando ? 0.3 : -0.4); }
  gesto() { const q = this.pecas.find((x) => !x.feita && !x.leva); const v = q && this.vagas.find((x) => x.id === q.id); return q && v ? { de: q.o.position.clone().setY(0.75), ate: this.meio(v) } : null; }
}
export const sombras: Jogo = { id: 'sombras', tipo: 'pensar', abre: 1, nome: 'Cada um na sua sombra', foco: 40, icone: 'j_sombras', cria: (p) => new Sombras(p), objeto: () => { const g = new THREE.Group(); const a = sombraDe('estrela', 1); a.position.set(0.16, -0.06, -0.2); g.add(a, coisa('estrela', 0.9)); return g; } };
