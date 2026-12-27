/** Bolhas que combinam: troque uma bolha com a vizinha; três iguais em fila estouram. Cada cor tem um desenho dentro, para quem não vê bem as cores. */
import * as THREE from 'three';
import { Obra, coracao, estrela } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, NO_QUADRO, QUADRO, Rodada, amigoNoQuadro, degrade, inteiro, quadro, quica, um, v3, vistaQuadro } from './base';

function bolhinha(i: number): THREE.Group {
  const o = new Obra();
  o.cor(CORES6[i], 0.22).bola(0.5, 0, 0, 0, 1, 1, 0.62, 0, 0, 0, 26).cor(0xffffff, 0.2, 'liso', 0.35).bola(0.09, -0.2, 0.24, 0.27, 1.3, 0.8, 0.4, 0, 0, 0.7);
  o.cor(0xffffff, 0.5, 'liso', 0.15);
  if (i === 0) o.forma(coracao(), 0.03, 0, 0, 0.29, 0, 0, 0, 0.42, 0.02, 12); else if (i === 1) o.forma(estrela(), 0.03, 0, 0, 0.29, 0, 0, 0, 0.24, 0.015); else if (i === 2) o.bola(0.16, 0, 0, 0.29, 1, 1, 0.3);
  else if (i === 3) for (const [x, y] of [[0, 0.13], [0.12, -0.05], [-0.12, -0.05]]) o.bola(0.095, x, y, 0.29, 1, 1, 0.3); else if (i === 4) o.aro(0.14, 0.045, 0, 0, 0.3); else o.cubo(0.24, 0.24, 0.05, 0, -0.17, 0.29, 0, 0, Math.PI / 4, 0.02);
  return o.fecha();
}
interface Bolha { c: number; o: THREE.Group }

class Bolhas extends Rodada {
  private readonly n: number;
  private readonly cores: number;
  private g2: (Bolha | null)[][] = [];
  private readonly moldes: THREE.Group[];
  private pega: [number, number] | null = null;
  private combo = 0;
  constructor(p: Palco) {
    super(p, NO_QUADRO, amigoNoQuadro(p.fase + 2), 0.82);
    const { nivel: n, fase: f } = p;
    this.n = [5, 6, 7][n];
    this.cores = [4, 5, 6][n] - (n && f < 3 ? 1 : 0);
    this.total = [24, 42, 60][n] + f * 3;
    this.tolera = [4, 10];
    p.meta(0, this.total);
    quadro(this, 0xc98ab8, degrade('#7a5bb5', '#5a4a9e'));
    this.moldes = Array.from({ length: this.cores }, (_, i) => bolhinha(i));
    this.enche();
    p.fala('j_bolhas');
    this.preso = 0.8;
  }
  vista() { return vistaQuadro(); }
  private get lado(): number { return 2.9 / this.n; }
  private em(c: number, l: number): THREE.Vector3 { const p = this.lado; return v3((c - (this.n - 1) / 2) * p, QUADRO.y + (l - (this.n - 1) / 2) * p, QUADRO.z + 0.12); }
  private cria(c: number, l: number, cor: number, alto = 0): Bolha { const q = this.em(c, l); const o = this.poe(this.moldes[cor].clone(), q.x, q.y + alto, q.z); o.scale.setScalar(this.lado * 0.9); return { c: cor, o }; }
  /** Um tabuleiro sem nada pronto e com pelo menos uma jogada. */
  private enche(): void {
    for (const c of this.g2) for (const b of c) b?.o.removeFromParent();
    let cor: number[][];
    do {
      cor = Array.from({ length: this.n }, () => Array<number>(this.n).fill(0));
      for (let c = 0; c < this.n; c++) for (let l = 0; l < this.n; l++) do cor[c][l] = inteiro(0, this.cores - 1); while ((c > 1 && cor[c - 1][l] === cor[c][l] && cor[c - 2][l] === cor[c][l]) || (l > 1 && cor[c][l - 1] === cor[c][l] && cor[c][l - 2] === cor[c][l]));
    } while (!this.jogada(cor));
    this.g2 = cor.map((x, c) => x.map((q, l) => { const b = this.cria(c, l, q); const s = b.o.scale.x; b.o.scale.setScalar(0.001); this.anima(0.3, (k) => b.o.scale.setScalar(Math.max(0.001, s * quica(k))), undefined, (c + l) * 0.025); return b; }));
  }
  private mapa(): number[][] { return this.g2.map((c) => c.map((b) => b?.c ?? -1)); }
  private filas(m: number[][]): [number, number][] {
    const s = new Set<number>(), n = this.n;
    for (let c = 0; c < n; c++) for (let l = 0; l < n; l++) { const q = m[c][l]; if (q < 0) continue; if (c + 2 < n && m[c + 1][l] === q && m[c + 2][l] === q) [c, c + 1, c + 2].forEach((x) => s.add(x * n + l)); if (l + 2 < n && m[c][l + 1] === q && m[c][l + 2] === q) [l, l + 1, l + 2].forEach((y) => s.add(c * n + y)); }
    return [...s].map((k) => [Math.floor(k / n), k % n]);
  }
  /** Uma troca que dá certo (a que estoura mais), ou null. */
  private jogada(m: number[][]): [[number, number], [number, number]] | null {
    let melhor: [[number, number], [number, number]] | null = null, mais = 0;
    for (let c = 0; c < this.n; c++) for (let l = 0; l < this.n; l++) for (const [x, y] of [[c + 1, l], [c, l + 1]]) {
      if (x >= this.n || y >= this.n || m[c][l] === m[x][y]) continue;
      [m[c][l], m[x][y]] = [m[x][y], m[c][l]];
      const k = this.filas(m).length;
      [m[c][l], m[x][y]] = [m[x][y], m[c][l]];
      if (k > mais) { mais = k; melhor = [[c, l], [x, y]]; }
    }
    return melhor;
  }
  private celula(d: Dedo): [number, number] | null { const q = this.noPlano(d, QUADRO.z + 0.12, v3(0, 0, 1)); if (!q) return null; const c = Math.round(q.x / this.lado + (this.n - 1) / 2), l = Math.round((q.y - QUADRO.y) / this.lado + (this.n - 1) / 2); return c < 0 || l < 0 || c >= this.n || l >= this.n ? null : [c, l]; }
  protected toca = (tipo: string, d: Dedo): void => {
    const q = this.celula(d);
    if (tipo === 'desce') {
      // tocar numa e depois na vizinha também vale
      if (this.pega && q && Math.abs(q[0] - this.pega[0]) + Math.abs(q[1] - this.pega[1]) === 1) { const a = this.pega; this.pega = null; this.troca(a, q); return; }
      this.pega = q; if (q) { this.m.som.fx('bolha', 0.2, 1.3); this.incha(q); }
      return;
    }
    if (tipo !== 'anda' || !this.pega || !q || this.preso > 0) return;
    const [dx, dy] = [q[0] - this.pega[0], q[1] - this.pega[1]];
    if (!dx && !dy) return;
    const a = this.pega; this.pega = null;
    this.troca(a, Math.abs(dx) >= Math.abs(dy) ? [a[0] + Math.sign(dx), a[1]] : [a[0], a[1] + Math.sign(dy)]);
  };
  private incha([c, l]: [number, number]): void { const o = this.g2[c][l]?.o; if (!o) return; const s = this.lado * 0.9; this.anima(0.25, (k) => o.scale.setScalar(s * (1 + Math.sin(k * Math.PI) * 0.16))); }
  private troca(a: [number, number], b: [number, number]): void {
    const { g2 } = this;
    const [p, q] = [g2[a[0]][a[1]], g2[b[0]][b[1]]];
    if (!p || !q) return;
    this.preso = 9;
    const anda = () => { this.leva(p.o, this.em(...b), 0.16, 0); this.leva(q.o, this.em(...a), 0.16, 0); };
    anda();
    this.m.som.fx('swish', 0.15, 1.4);
    [g2[a[0]][a[1]], g2[b[0]][b[1]]] = [q, p];
    this.combo = 0;
    this.depois(0.19, () => {
      if (this.filas(this.mapa()).length) { this.estoura(); return; }
      [g2[a[0]][a[1]], g2[b[0]][b[1]]] = [p, q];
      this.leva(p.o, this.em(...a), 0.16, 0); this.leva(q.o, this.em(...b), 0.16, 0);
      this.errou();
      this.depois(0.2, () => { this.preso = 0; });
    });
  }
  private estoura(): void {
    const l = this.filas(this.mapa());
    if (!l.length) { if (this.acabando) return; if (!this.jogada(this.mapa())) { this.enche(); this.preso = 0.6; } else this.preso = 0; return; }
    this.combo++;
    const meio = v3();
    for (const [c, y] of l) { const b = this.g2[c][y]!; this.g2[c][y] = null; meio.add(b.o.position); const s = b.o.scale.x; this.anima(0.2, (k) => b.o.scale.setScalar(Math.max(0.001, s * (1 + 0.35 * k) * (1 - k * k))), () => b.o.removeFromParent()); this.m.solta('brilho', b.o.position.clone().add(v3(0, 0, 0.2)), 0.07, v3((c - this.n / 2) * 0.2, 0.7, 0.5), 0.6, 2); }
    meio.multiplyScalar(1 / l.length).add(v3(0, 0.25, 0.3));
    l.slice(0, 5).forEach((_, i) => this.depois(i * 0.04, () => this.m.som.fx(um(['pop1', 'pop2', 'pop3']), 0.22, 1 + this.combo * 0.12 + i * 0.05)));
    this.feito = Math.min(this.total - 1, this.feito + l.length - 1);
    this.acertou(meio, l.length * 3);
    if (this.combo > 1) this.p.letreiro(`${this.combo}x`, meio.clone().add(v3(0, 0.35, 0)), '#fff2a8');
    this.depois(0.22, () => {
      // as de cima caem e chegam novas
      let maior = 0;
      for (let c = 0; c < this.n; c++) {
        let vai = 0;
        for (let y = 0; y < this.n; y++) { const b = this.g2[c][y]; if (!b) continue; if (y !== vai) { this.g2[c][vai] = b; this.g2[c][y] = null; maior = Math.max(maior, this.cai(b, c, vai)); } vai++; }
        for (let y = vai, k = 0; y < this.n; y++, k++) { const b = this.cria(c, y, inteiro(0, this.cores - 1), (this.n - vai + 0.6) * this.lado); b.o.visible = false; this.g2[c][y] = b; maior = Math.max(maior, this.cai(b, c, y)); }
      }
      this.depois(maior + 0.05, () => { if (!this.acabando) this.estoura(); });
    });
  }
  private cai(b: Bolha, c: number, l: number): number { const de = b.o.position.y, p = this.em(c, l), t = 0.16 + (de - p.y) * 0.1, topo = QUADRO.y + QUADRO.a / 2; this.anima(t, (k) => { b.o.position.y = de + (p.y - de) * k * k; b.o.visible = b.o.position.y < topo - this.lado * 0.35; }, () => { b.o.position.copy(p); b.o.visible = true; }); return t; }
  protected roda(): void { for (const c of this.g2) for (const b of c) if (b) b.o.rotation.z = Math.sin(this.t * 1.6 + b.c * 2) * 0.07; this.p.olhar.set(0.25, 0.45); }
  gesto() { if (this.pega) this.pega = null; const j = this.jogada(this.mapa()); return j ? { de: this.em(...j[0]), ate: this.em(...j[1]) } : null; }
}
export const bolhas: Jogo = { id: 'bolhas', tipo: 'pensar', abre: 12, nome: 'Bolhas que combinam', foco: 60, icone: 'j_bolhas', cria: (p) => new Bolhas(p), objeto: () => { const g = new THREE.Group(); [[0, -0.3, 0.28], [1, 0.32, 0.3], [2, 0.02, 0.78]].forEach(([i, x, y]) => { const o = bolhinha(i); o.scale.setScalar(0.62); o.position.set(x, y, i * 0.06); g.add(o); }); return g; } };
