/** Primeira letra: aparece uma coisinha e o nome dela com um buraco; a criança escolhe a letra que falta. */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, cubinho, inteiro, mesona, mistura, placa, v3 } from './base';
import { coisa, usaveis } from './objetos';
import { ALFABETO, PALAVRAS, PARECIDAS, base, type Palavra } from './palavras';

class Abc extends Rodada {
  private saco: Palavra[] = [];
  private agora!: Palavra;
  private falta = 0;
  private figura: THREE.Group | null = null;
  private letras: { c: string; o: THREE.Group; p: THREE.Vector3 }[] = [];
  private readonly quadro = placa(2.5, 0.78, 0.02);
  private readonly n: number;
  constructor(p: Palco) {
    super(p, [-0.95, -1.75, 0.35], [[VIZINHOS[p.fase % 4], 1.05, -1.8, -0.35, 0.76]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [6, 8, 10][n] + Math.floor(f / 3);
    this.tolera = [1, 3];
    this.n = Math.min(5, [3, 4, 4][n] + (f > 6 ? 1 : 0));
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.4, 2.7, 0.5); o.cor(0xa8703c, 0.8, 'madeira').tubo(0.14, 0.2, 0.62, 0, 0.5, -0.8, 0, 0, 0, 24).tubo(0.5, 0.46, 0.09, 0, 1.1, -0.8, 0, 0, 0, 34); });
    this.quadro.position.set(0, 0.5, -0.02);
    this.quadro.rotation.x = -0.3;
    this.g.add(this.quadro);
    p.fala(n === 2 || (n === 1 && f > 5) ? 'j_abc2' : 'j_abc');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.12, -0.25), l: 3.45, a: 4.2, de: v3(0, 0.72, 1) }; }
  private nova(): void {
    if (this.figura) this.some(this.figura);
    for (const q of this.letras.splice(0)) this.some(q.o);
    if (!this.saco.length) this.saco = mistura(PALAVRAS.filter((q) => usaveis([q.id]).length && (this.nivel || q.nome.length < 7)));
    this.agora = this.saco.pop()!;
    const w = this.agora.nome;
    // no difícil o buraco pode estar no meio da palavra
    this.falta = this.nivel === 2 || (this.nivel === 1 && this.p.fase > 5) ? inteiro(0, w.length - 1) : 0;
    this.quadro.userData.escreve(w.slice(0, this.falta) + '_' + w.slice(this.falta + 1));
    this.figura = this.poe(coisa(this.agora.id, 0.86), 0, 1.19, -0.8);
    this.cresce(this.figura, 0.05, 0.45);
    const certa = base(w[this.falta]);
    const perto = this.nivel ? PARECIDAS[certa]?.split('') ?? [] : [];
    const outras = [...mistura(perto), ...mistura(ALFABETO)].filter((c, i, l) => c !== certa && l.indexOf(c) === i && !(this.nivel === 0 && PARECIDAS[certa]?.includes(c))).slice(0, this.n - 1);
    const passo = Math.min(0.92, 3.1 / this.n);
    mistura([certa, ...outras]).forEach((c, i) => { const q = v3((i - (this.n - 1) / 2) * passo, 0.5, 0.95); const o = this.poe(cubinho(c, CORES6[(i + this.feito) % 6], Math.min(0.62, passo * 0.84)), q.x, q.y, q.z); o.rotation.x = -0.28; this.cresce(o, 0.25 + i * 0.07); this.letras.push({ c, o, p: q }); });
    this.preso = 0.65;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.letras, (x) => x.p.clone().setY(0.8), 64);
    if (!q) return;
    if (q.c !== base(this.agora.nome[this.falta])) { this.errou(q.o); return; }
    this.preso = 9;
    this.alcance = 1;
    this.m.som.fx('pop1', 0.3, 1.2);
    this.leva(q.o, v3(0, 0.75, 0.1), 0.34, 0.35, () => {
      this.some(q.o, 0, 0.1);
      this.quadro.userData.escreve(this.agora.nome);
      this.acertou(v3(0, 2.1, -0.4));
      this.pula(this.figura!, 0.22, 0.5);
      this.anima(0.7, (k) => { this.figura!.rotation.y = k * Math.PI * 2; });
      if (!this.acabando) this.depois(1.25, () => { this.preso = 0; this.nova(); });
    });
    this.letras.splice(this.letras.indexOf(q), 1);
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); if (this.figura && this.preso <= 0) this.figura.rotation.y = Math.sin(this.t * 1.4) * 0.35; this.p.olhar.set(0.35, -0.35); }
  gesto() { const q = this.letras.find((x) => x.c === base(this.agora.nome[this.falta])); return q ? { de: q.p.clone().setY(0.8) } : null; }
}
export const abc: Jogo = { id: 'abc', tipo: 'letras', abre: 2, nome: 'Que letra falta?', foco: 40, icone: 'j_abc', cria: (p) => new Abc(p), objeto: () => { const g = new THREE.Group(); ['A', 'B', 'C'].forEach((c, i) => { const o = cubinho(c, CORES6[i], 0.5); o.position.set((i - 1) * 0.36 * (i === 1 ? 1 : 0.8), i === 1 ? 0.5 : 0, 0); g.add(o); }); return g; } };
