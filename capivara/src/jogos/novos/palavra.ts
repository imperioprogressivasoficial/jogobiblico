/** Escreva a palavra: as letras estão misturadas na mesa, e a criança toca nelas na ordem para escrever o nome da figura. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, cubinho, etiqueta, mesona, mistura, v3 } from './base';
import { coisa, usaveis } from './objetos';
import { ALFABETO, PALAVRAS, simples, type Palavra } from './palavras';

interface Letra { c: string; o: THREE.Group; casa: THREE.Vector3; posta: boolean }
class Escreve extends Rodada {
  private saco: Palavra[] = [];
  private agora!: Palavra;
  private postas = 0;
  private figura: THREE.Group | null = null;
  private letras: Letra[] = [];
  private buracos: THREE.Object3D[] = [];
  private lado = 0.4;
  constructor(p: Palco) {
    super(p, [-0.95, -1.8, 0.35], [[VIZINHOS[(p.fase + 1) % 4], 1.05, -1.85, -0.35, 0.76]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [3, 4, 4][n] + Math.floor(f / 4);
    this.tolera = [[1, 5], [1, 5], [1, 4]][n] as [number, number];
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.5, 2.9, 0.5); o.cor(0xa8703c, 0.8, 'madeira').tubo(0.46, 0.52, 0.1, 0, 0.5, -1.05, 0, 0, 0, 34); });
    p.fala('j_palavra');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.08, -0.2), l: 3.55, a: 4.3, de: v3(0, 0.85, 1) }; }
  private vaga(i: number): THREE.Vector3 { return v3((i - (this.agora.nome.length - 1) / 2) * this.lado * 1.08, 0.5, -0.34); }
  private nova(): void {
    if (this.figura) this.some(this.figura);
    for (const q of this.letras.splice(0)) this.some(q.o);
    for (const b of this.buracos.splice(0)) this.some(b);
    const { nivel: n } = this;
    const f = this.p.fase;
    if (!this.saco.length) { const [a, b] = n === 0 ? [3, f < 5 ? 4 : 5] : n === 1 ? [5, f < 6 ? 5 : 6] : [6, f < 5 ? 7 : 8]; this.saco = mistura(simples(PALAVRAS).filter((q) => q.nome.length >= a && q.nome.length <= b && usaveis([q.id]).length)); }
    this.agora = this.saco.pop()!;
    const w = this.agora.nome.split('');
    this.postas = 0;
    this.lado = Math.min(0.52, 3.2 / (w.length * 1.08));
    this.figura = this.poe(coisa(this.agora.id, 0.78), 0, 0.6, -1.05);
    this.cresce(this.figura, 0.05, 0.45);
    w.forEach((c, i) => {
      const o = new Obra();
      o.cor(0xfff3d8, 0.9).cubo(this.lado, 0.04, this.lado, 0, 0, 0, 0, 0, 0, 0.015).cor(0xc79a63, 0.8, 'madeira').cubo(this.lado * 0.8, 0.045, this.lado * 0.8, 0, 0, 0, 0, 0, 0, 0.012);
      const g = o.fecha();
      // no fácil a letra aparece clarinha no lugar dela
      if (n === 0) { const e = etiqueta(c, this.lado * 0.7, this.lado * 0.7, '#fff3d8'); e.rotation.x = -Math.PI / 2; e.position.y = 0.05; g.add(e); }
      const q = this.vaga(i);
      this.poe(g, q.x, q.y, q.z);
      this.cresce(g, 0.15 + i * 0.05);
      this.buracos.push(g);
    });
    const sobra = n === 2 ? 1 + Math.floor(f / 5) : n === 1 && f > 6 ? 1 : 0;
    const todas = mistura([...w, ...mistura(ALFABETO.filter((c) => !w.includes(c))).slice(0, sobra)]);
    if (todas.join('') === w.join('')) todas.reverse();
    const cols = Math.ceil(todas.length / (todas.length > 5 ? 2 : 1));
    const passo = Math.min(0.66, 3.15 / cols);
    todas.forEach((c, i) => {
      const [x, l] = [i % cols, Math.floor(i / cols)];
      const na = l ? todas.length - cols : cols;
      const casa = v3((x - (na - 1) / 2) * passo, 0.5, (todas.length > 5 ? 0.47 : 0.8) + l * 0.72);
      const o = this.poe(cubinho(c, CORES6[i % 6], Math.min(todas.length > 5 ? 0.43 : 0.5, passo * 0.8)), casa.x, casa.y, casa.z);
      o.rotation.x = -0.3;
      this.cresce(o, 0.3 + i * 0.05);
      this.letras.push({ c, o, casa, posta: false });
    });
    this.preso = 0.75;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.letras.filter((x) => !x.posta), (x) => x.casa.clone().setY(0.74), 56);
    if (!q) return;
    if (q.c !== this.agora.nome[this.postas]) { this.errou(q.o); return; }
    q.posta = true;
    const i = this.postas++;
    const fim = this.postas === this.agora.nome.length;
    if (fim) this.preso = 9;
    this.alcance = 1;
    const s = (this.lado * 0.98) / (q.o.userData.lado ?? Math.min(0.5, q.o.scale.x * 0.5));
    const ate = this.vaga(i).add(v3(0, 0.04, 0));
    this.m.som.sino([523, 587, 659, 698, 784, 880, 988, 1047][i % 8]);
    this.leva(q.o, ate, 0.28, 0.4, () => { this.m.som.fx('toc', 0.35, 1.2); if (fim) this.pronta(); });
    const de = q.o.scale.x;
    this.anima(0.28, (k) => q.o.scale.setScalar(de + (Math.min(1.1, s) - de) * k));
  };
  private pronta(): void {
    this.acertou(v3(0, 1.4, -0.3), 15);
    this.letras.filter((q) => q.posta).sort((a, b) => a.o.position.x - b.o.position.x).forEach((q, i) => this.depois(i * 0.08, () => { this.pula(q.o, 0.25, 0.45); }));
    this.anima(0.8, (k) => { this.figura!.rotation.y = k * Math.PI * 2; });
    if (!this.acabando) this.depois(1.5, () => { this.preso = 0; this.nova(); });
  }
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); if (this.figura && this.preso <= 0) this.figura.rotation.y = Math.sin(this.t * 1.3) * 0.35; this.p.olhar.set(0.35, -0.4); }
  gesto() { const q = this.letras.find((x) => !x.posta && x.c === this.agora.nome[this.postas]); return q ? { de: q.casa.clone().setY(0.74) } : null; }
}
export const palavra: Jogo = { id: 'palavra', tipo: 'letras', abre: 5, nome: 'Escreva a palavra', foco: 40, icone: 'j_palavra', cria: (p) => new Escreve(p), objeto: () => { const g = new THREE.Group(); ['L', 'U', 'A'].forEach((c, i) => { const o = cubinho(c, CORES6[i + 2], 0.46); o.position.set((i - 1) * 0.5, 0, i === 1 ? 0.1 : 0); o.rotation.y = (i - 1) * -0.2; g.add(o); }); const l = coisa('lua', 0.6); l.position.set(0, 0.5, -0.1); g.add(l); return g; } };
