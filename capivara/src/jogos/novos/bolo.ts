/** Bolo de festa: monte o bolo igual ao da figura, camada por camada. */
import * as THREE from 'three';
import { Obra, coracao, estrela } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, mesona, mistura, v3 } from './base';

const MASSAS = [0x8a5230, 0xf0c56e, 0xf29db4, 0xa7d48a, 0xb79be0], COBRE = [0xfffaf0, 0xf28aa8, 0x5a3420, 0x8fd0ee, 0xf7d45a];
const RAIO = [0.62, 0.48, 0.35], ALTO = 0.26;
/** Escorrido de cobertura em volta da camada. */
function cobertura(o: Obra, cor: number, r: number): void {
  o.cor(cor, 0.35).tubo(r + 0.02, r + 0.02, 0.06, 0, 0, 0, 0, 0, 0, 40).aro(r, 0.035, 0, 0.03, 0, Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; o.capsula(0.042, 0.06 + (i % 3) * 0.045, Math.cos(a) * (r + 0.012), -0.03 - (i % 3) * 0.02, Math.sin(a) * (r + 0.012)); }
}
const TOPOS: ((o: Obra) => void)[] = [
  (o) => { o.cor(0xd9303f, 0.25).bola(0.13, 0, 0.12, 0).cor(0x4f9a3f, 0.7).fio([[0, 0.22, 0], [0.03, 0.33, 0], [0.09, 0.4, 0]], 0.012, 8); },
  (o) => { o.cor(0xf4c440, 0.4).forma(estrela(), 0.07, 0, 0.22, 0, 0, 0, 0, 0.2, 0.025).tubo(0.015, 0.015, 0.1, 0, -0.02, 0); },
  (o) => { o.cor(0xe2574b, 0.35).forma(coracao(), 0.09, 0, 0.2, 0, 0, 0, 0, 0.34, 0.04, 14); },
  (o) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.cor(0xf5a3c0, 0.6).bola(0.09, Math.cos(a) * 0.11, 0.05, Math.sin(a) * 0.11, 1, 0.55, 1); } o.cor(0xf9cf4a, 0.6).bola(0.075, 0, 0.09, 0, 1, 0.7, 1); },
  (o) => { o.cor(0x7cc8ee, 0.5).tubo(0.045, 0.045, 0.3, 0, 0, 0).cor(0xffffff, 0.5).aro(0.046, 0.012, 0, 0.09, 0, 1.3).aro(0.046, 0.012, 0, 0.2, 0, 1.3).cor(0xffb02e, 0.4, 'liso', 0.8).bola(0.045, 0, 0.38, 0, 0.8, 1.6, 0.8); }];
interface Parte { tipo: 'massa' | 'cobre' | 'topo'; v: number; andar: number }

class Bolo extends Rodada {
  private receita: Parte[] = [];
  private vez = 0;
  private opcoes: { v: number; o: THREE.Group; p: THREE.Vector3 }[] = [];
  private meu = this.poe(new THREE.Group(), 0.72, 0.6, -0.25);
  private modelo = this.poe(new THREE.Group(), -0.85, 0.72, -0.5);
  constructor(p: Palco) {
    super(p, [0.42, -1.85, 0.05], [[VIZINHOS[(p.fase + 3) % 4], 1.55, -2.0, -0.25, 0.74]], 0.92);
    const { nivel: n, fase: f } = p;
    this.total = [3, 3, 4][n] + Math.floor(f / 6);
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => {
      mesona(o, 3.6, 2.8, 0.5); o.cor(0xfbe3ea, 0.9, 'pano').cubo(3.5, 0.015, 2.7, 0, 0.495, 0, 0, 0, 0, 0.006);
      // o prato dela e a moldura do bolo de exemplo
      o.cor(0xffffff, 0.35).torno([[0, 0], [0.3, 0], [0.2, 0.06], [0.72, 0.09], [0.74, 0.11], [0, 0.1]], 0.72, 0.5, -0.25, 40);
      o.cor(0xa8703c, 0.8, 'madeira').cubo(1.5, 1.56, 0.08, -0.85, 0.5, -0.98, 0, 0, 0, 0.06).cor(0xfff8e4, 0.9).cubo(1.36, 1.42, 0.03, -0.85, 0.57, -0.935, 0, 0, 0, 0.012).cor(0xe9b8c6, 0.6).tubo(0.6, 0.64, 0.05, -0.85, 0.66, -0.5, 0, 0, 0, 36).cor(0xa8703c, 0.8, 'madeira').cubo(1.5, 0.16, 0.95, -0.85, 0.5, -0.5, 0, 0, 0, 0.04);
    });
    p.fala('j_bolo');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.28, -0.2), l: 3.6, a: 4.3, de: v3(0, 0.62, 1) }; }
  private forma(q: Parte): THREE.Group {
    const o = new Obra();
    const r = RAIO[q.andar];
    if (q.tipo === 'massa') { o.cor(MASSAS[q.v], 0.9).tubo(r, r, ALTO, 0, 0, 0, 0, 0, 0, 40).cor(0xfffaf0, 0.6).tubo(r + 0.004, r + 0.004, 0.035, 0, ALTO * 0.45, 0, 0, 0, 0, 40); } else if (q.tipo === 'cobre') cobertura(o, COBRE[q.v], r); else if (q.v < 5) TOPOS[q.v](o);
    return o.fecha();
  }
  /** A altura em que cada parte assenta. */
  private alto(q: Parte): number { return q.andar * (ALTO + 0.05) + (q.tipo === 'massa' ? 0 : q.tipo === 'cobre' ? ALTO : ALTO + 0.05); }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    this.meu.clear(); this.modelo.clear(); this.meu.rotation.y = 0;
    const andares = Math.min(3, [1, 2, 2][n] + (f > 5 ? 1 : 0));
    this.receita = [];
    let a = -1, b = -1;
    for (let i = 0; i < andares; i++) { let v = a; while (v === a) v = inteiro(0, 4); a = v; let c = b; while (c === b) c = inteiro(0, 4); b = c; this.receita.push({ tipo: 'massa', v: a, andar: i }, { tipo: 'cobre', v: b, andar: i }); }
    this.receita.push({ tipo: 'topo', v: inteiro(0, 4), andar: andares - 1 });
    for (const q of this.receita) { const o = this.forma(q); o.position.y = this.alto(q); this.modelo.add(o); }
    this.modelo.scale.setScalar(0.001); this.anima(0.4, (k) => this.modelo.scale.setScalar(0.001 + k * 0.86));
    this.vez = 0;
    this.escolhas(0.3);
    this.preso = 0.6;
  }
  private escolhas(espera = 0): void {
    for (const q of this.opcoes.splice(0)) this.some(q.o, 0, 0.15);
    const q = this.receita[this.vez], k = [3, 4, 5][this.nivel];
    const vs = mistura([q.v, ...mistura([0, 1, 2, 3, 4].filter((x) => x !== q.v)).slice(0, k - 1)]);
    vs.forEach((v, i) => {
      const p = v3((i - (k - 1) / 2) * (3.35 / k), 0.51, 0.92), o = this.poe(new THREE.Group(), p.x, p.y, p.z);
      const b = new Obra(); b.cor(0xffffff, 0.35).torno([[0, 0], [0.24, 0], [0.33, 0.04], [0.33, 0.055], [0, 0.03]], 0, 0, 0, 30);
      if (q.tipo === 'massa') b.cor(MASSAS[v], 0.9).tubo(0.23, 0.23, 0.17, 0, 0.04, 0, 0, 0, 0, 30).cor(0xfffaf0, 0.6).tubo(0.233, 0.233, 0.03, 0, 0.11, 0, 0, 0, 0, 30);
      else if (q.tipo === 'cobre') b.cor(0xd9dfe3, 0.3).torno([[0, 0.03], [0.17, 0.03], [0.25, 0.2], [0.26, 0.21], [0.22, 0.2], [0, 0.17]], 0, 0, 0, 28).cor(COBRE[v], 0.3).bola(0.2, 0, 0.17, 0, 1, 0.55, 1).bola(0.12, 0.02, 0.25, 0, 1, 0.6, 1).bola(0.05, 0.03, 0.32, 0);
      o.add(b.fecha());
      if (q.tipo === 'topo') { const t = new Obra(); TOPOS[v](t); const g = t.fecha(); g.position.y = 0.05; g.scale.setScalar(1.05); o.add(g); }
      this.cresce(o, espera + i * 0.05, 0.3);
      this.opcoes.push({ v, o, p });
    });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const x = this.perto(d, this.opcoes, (q) => q.p.clone().setY(0.66), 56);
    if (!x) return;
    const q = this.receita[this.vez];
    if (x.v !== q.v) { this.errou(x.o); return; }
    this.preso = 9;
    this.alcance = 1;
    const o = this.forma(q), y = this.alto(q);
    this.meu.add(o);
    o.position.set(x.p.x - this.meu.position.x, 0.2, x.p.z - this.meu.position.z); o.scale.setScalar(0.4);
    this.anima(0.42, (k) => o.scale.setScalar(0.4 + 0.6 * k));
    this.leva(o, v3(0, y, 0), 0.42, 0.75, () => { this.m.som.fx(q.tipo === 'cobre' ? 'mole1' : 'mole2', 0.3, 1.1); this.anima(0.25, (k) => this.meu.scale.set(1 + Math.sin(k * Math.PI) * 0.05, 1 - Math.sin(k * Math.PI) * 0.07, 1 + Math.sin(k * Math.PI) * 0.05)); });
    this.p.ganha(4, v3(0.72, 1.5 + y * 0.5, 0), '#ffe27a');
    if (++this.vez < this.receita.length) { this.depois(0.4, () => { this.escolhas(); this.preso = 0.25; }); return; }
    for (const k of this.opcoes.splice(0)) this.some(k.o, 0.2, 0.2);
    this.depois(0.6, () => {
      this.acertou(v3(0.72, 2.0, 0), 15);
      this.anima(1.1, (k) => { this.meu.rotation.y = k * Math.PI * 2; });
      this.turma[0].c.agir('comemora'); this.m.coracoes(3);
      if (!this.acabando) this.depois(1.35, () => { this.anima(0.2, (k) => this.meu.scale.setScalar(Math.max(0.001, 1 - k)), () => { this.meu.scale.setScalar(1); this.preso = 0; this.nova(); }); });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.1, -0.4); }
  gesto() { const q = this.receita[this.vez], x = q && this.opcoes.find((k) => k.v === q.v); return x ? { de: x.p.clone().setY(0.66) } : null; }
}
export const bolo: Jogo = { id: 'bolo', tipo: 'faz', abre: 8, nome: 'Bolo de festa', foco: 40, icone: 'j_bolo', cria: (p) => new Bolo(p), objeto: () => { const o = new Obra(); o.cor(0xffffff, 0.35).torno([[0, 0], [0.3, 0], [0.2, 0.05], [0.72, 0.08], [0.74, 0.1], [0, 0.09]], 0, 0, 0, 40); [[0, 2, 0], [1, 1, 1]].forEach(([i, m, c]) => { const r = RAIO[i], y = 0.1 + i * 0.31; o.cor(MASSAS[m], 0.9).tubo(r, r, ALTO, 0, y, 0, 0, 0, 0, 40); o.cor(COBRE[c], 0.35).tubo(r + 0.02, r + 0.02, 0.06, 0, y + ALTO, 0, 0, 0, 0, 40); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.2832; o.capsula(0.042, 0.06 + (k % 3) * 0.045, Math.cos(a) * (r + 0.012), y + ALTO - 0.03 - (k % 3) * 0.02, Math.sin(a) * (r + 0.012)); } }); const g = o.fecha(); const t = new Obra(); TOPOS[0](t); const h = t.fecha(); h.position.y = 0.74; const w = new THREE.Group(); w.add(g, h); return w; } };
