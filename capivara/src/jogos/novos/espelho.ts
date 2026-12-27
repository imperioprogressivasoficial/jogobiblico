/** Desenho no espelho: metade do desenho já está pronta; a criança pinta a outra metade igualzinha. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, inteiro, mesona, mistura, v3 } from './base';

/** Metade esquerda dos desenhos, de cima para baixo; a letra é a cor (a coluna da direita encosta no meio). */
const DESENHOS: string[][][] = [
  [['.a', 'aa', '.a'], ['aa', '.a', 'aa'], ['a.', 'aa', '.a'], ['.b', 'bb', 'bb'], ['.a', 'ab', 'aa'], ['b.', 'ba', 'bb'], ['.d', 'dd', '.c'], ['a.', 'ab', 'a.'], ['.c', 'cb', '.d'], ['ca', 'cc', '.a']],
  [['.aa', 'aaa', '.aa', '..a'], ['.cc', 'cac', 'ccc', '.cc'], ['..d', '.dd', 'ddd', '..f'], ['b..', 'bbb', 'bab', '.bb'], ['a.b', 'aab', 'aab', 'a.b'], ['.ff', 'f.f', 'fff', '.f.'], ['..a', '.aa', 'bbb', 'bcb'], ['e.d', 'eed', 'eed', 'e..'], ['.cc', 'bcc', '.cc', '..d'], ['..e', 'eee', '.eb', '.ee']],
  [['..aa', '.aaa', 'aaca', '.aaa', '..aa'], ['.b.a', 'bbba', 'bcba', 'bbba', '.b.a'], ['...a', '..aa', '.bbb', '.bcb', '.bcf'], ['c.bb', 'ccbb', '.dbd', '.bbb', '..bb'], ['.eee', 'ee.e', 'eeee', '.eae', '..ee'], ['a..d', 'aadd', '.add', '..dd', '.d.d'], ['..cc', '.ccc', 'cbcc', 'cccc', '.aac'], ['f...', 'ff.f', 'fbff', 'ffff', '.f.f'], ['.a.a', 'aaaa', 'aaaa', '.aaa', '..aa'], ['..bb', '.bbb', 'bbbb', 'f..f', '..fc']],
];
interface Casa { i: number; j: number; p: THREE.Vector3; cor: number; o: THREE.Object3D | null }

class Espelho extends Rodada {
  private casas: Casa[] = [];
  private cols = 0;
  private lins = 0;
  private lado = 0.5;
  private saco: string[][] = [];
  private fundo: THREE.Group | null = null;
  private moldes = CORES6.map((c) => { const o = new Obra(); o.cor(c, 0.45).cubo(1, 0.24, 1, 0, 0, 0, 0, 0, 0, 0.1); return o.fecha(); });
  constructor(p: Palco) {
    super(p, [-0.9, -2.05, 0.3], [[VIZINHOS[(p.fase + 2) % 4], 0.95, -2.1, -0.35, 0.78]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [3, 3, 3][n] + Math.floor(f / 5);
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => mesona(o, 3.5, 3.0, 0.5));
    p.fala('j_espelho');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.86, -0.25), l: 3.8, a: 4.5, de: v3(0, 1.35, 1) }; }
  private lugar(i: number, j: number): THREE.Vector3 { return v3((i - (this.cols * 2 - 1) / 2) * this.lado + (i < this.cols ? -0.05 : 0.05), 0.56, (j - (this.lins - 1) / 2) * this.lado + 0.02); }
  private nova(): void {
    for (const c of this.casas.splice(0)) if (c.o) this.some(c.o);
    if (this.fundo) this.some(this.fundo);
    if (!this.saco.length) this.saco = mistura(DESENHOS[this.nivel]);
    const d = this.saco.pop()!;
    this.lins = d.length; this.cols = d[0].length;
    this.lado = Math.min(3.1 / (this.cols * 2), 2.7 / this.lins);
    const troca = this.nivel === 0 ? inteiro(0, 5) : 0;
    this.fundo = this.obra((o) => {
      o.cor(0xfff6e2, 0.9).cubo(this.cols * 2 * this.lado + 0.26, 0.05, this.lins * this.lado + 0.16, 0, 0.5, 0.02, 0, 0, 0, 0.02);
      for (let j = 0; j < this.lins; j++) for (let i = 0; i < this.cols * 2; i++) { const p = this.lugar(i, j); o.cor(i < this.cols ? 0xeadab8 : 0xdfeaf2, 0.9).cubo(this.lado * 0.9, 0.012, this.lado * 0.9, p.x, 0.548, p.z, 0, 0, 0, 0.005); }
      o.cor(0x7cc3e8, 0.25).cubo(0.05, 0.16, this.lins * this.lado + 0.2, 0, 0.53, 0.02, 0, 0, 0, 0.02);
    });
    this.cresce(this.fundo, 0, 0.3);
    d.forEach((l, j) => l.split('').forEach((c, i) => {
      if (c === '.') return;
      const cor = ('abcdef'.indexOf(c) + troca) % 6;
      const q = this.bloco(cor, this.lugar(i, j));
      this.cresce(q, 0.25 + (i + j) * 0.05, 0.3, this.lado * 0.86);
      this.casas.push({ i, j, p: this.lugar(i, j), cor, o: q }, { i: this.cols * 2 - 1 - i, j, p: this.lugar(this.cols * 2 - 1 - i, j), cor, o: null });
    }));
    this.preso = 0.7;
    this.m.som.fx('mole1', 0.2, 1.2);
  }
  private bloco(cor: number, p: THREE.Vector3): THREE.Group { const o = this.moldes[cor].clone(); return this.poe(o, p.x, p.y, p.z); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const todas = Array.from({ length: this.lins * this.cols }, (_, k) => ({ i: this.cols + (k % this.cols), j: Math.floor(k / this.cols) }));
    const q = this.perto(d, todas, (c) => this.lugar(c.i, c.j), 48);
    if (!q) return;
    const c = this.casas.find((x) => x.i === q.i && x.j === q.j);
    if (c?.o) return;
    if (!c) { this.errou(this.casas.find((x) => x.o && x.i < this.cols && x.j === q.j)?.o ?? undefined); return; }
    c.o = this.bloco(c.cor, c.p);
    c.o.position.y += 0.7;
    c.o.scale.setScalar(this.lado * 0.86);
    this.alcance = 1;
    this.leva(c.o, c.p, 0.2, 0, () => this.m.som.fx('toc', 0.4, 1.3));
    this.acertou(c.p.clone().add(v3(0, 0.4, 0)), 5, false);
    if (this.casas.some((x) => !x.o)) return;
    this.preso = 9;
    this.depois(0.35, () => {
      this.casas.forEach((x) => this.depois(Math.abs(x.i - this.cols + 0.5) * 0.06, () => x.o && this.pula(x.o, 0.3, 0.5)));
      this.acertou(v3(0, 1.2, 0), 15);
      if (!this.acabando) this.depois(1.35, () => { this.preso = 0; this.nova(); });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.3, -0.5); }
  gesto() { const q = this.casas.find((x) => !x.o); return q ? { de: q.p.clone() } : null; }
}
export const espelho: Jogo = { id: 'espelho', tipo: 'pensar', abre: 6, nome: 'Desenho no espelho', foco: 40, icone: 'j_espelho', cria: (p) => new Espelho(p), objeto: () => { const o = new Obra(); [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 2], [0, 2, 0], [1, 2, 0]].forEach(([x, y, c]) => { for (const s of [-1, 1]) o.cor(CORES6[c], 0.45).cubo(0.24, 0.24, 0.2, s * (0.16 + x * 0.26), y * 0.26, 0, 0, 0, 0, 0.04); }); o.cor(0x7cc3e8, 0.25).cubo(0.03, 0.86, 0.26, 0, -0.03, 0, 0, 0, 0, 0.01); return o.fecha(); } };
