/** Caminhos de cores: ligue cada par de bolinhas da mesma cor sem cruzar os caminhos. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, NO_QUADRO, QUADRO, Rodada, amigoNoQuadro, inteiro, liso, mistura, quadro, v3, vistaQuadro } from './base';

type C = [number, number];
const igual = (a?: C, b?: C) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
const vizinho = (a: C, b: C) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
interface Cor { sol: C[]; feito: C[]; o: THREE.Group; pontas: THREE.Mesh[]; cor: number }

/** Um passeio que passa por todas as casas uma vez (embaralhando um caminho em cobrinha). */
function passeio(n: number): C[] {
  let l: C[] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) l.push([y % 2 ? n - 1 - x : x, y]);
  for (let k = 0; k < n * n * 12; k++) {
    if (Math.random() < 0.5) l.reverse();
    const p = l[0];
    const op = l.map((q, i) => [q, i] as [C, number]).filter(([q, i]) => i > 1 && vizinho(p, q));
    if (!op.length) continue;
    const i = op[Math.floor(Math.random() * op.length)][1];
    l = [...l.slice(0, i).reverse(), ...l.slice(i)];
  }
  return l;
}
class Liga extends Rodada {
  private readonly n: number;
  private readonly quantas: number;
  private cores: Cor[] = [];
  private dela: Cor | null = null;
  constructor(p: Palco) {
    super(p, NO_QUADRO, amigoNoQuadro(p.fase + 3), 0.82);
    const { nivel: n, fase: f } = p;
    this.n = [4, 5, 6][n] - (n && f < 2 ? 1 : 0);
    this.quantas = [2, 4, 5][n] + (f > 4 ? 1 : 0);
    this.total = [3, 3, 4][n] + Math.floor(f / 6);
    this.tolera = [4, 10];
    p.meta(0, this.total);
    const q = this.n;
    quadro(this, 0xa8703c, (x, l, a) => { x.fillStyle = '#f3e3c3'; x.fillRect(0, 0, l, a); const lado = (l * 2.9) / QUADRO.l / q, x0 = (l - lado * q) / 2, y0 = (a - lado * q) / 2; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) { x.fillStyle = (i + j) % 2 ? '#e3cda2' : '#ead8b2'; x.beginPath(); x.roundRect(x0 + i * lado + 1.5, y0 + j * lado + 1.5, lado - 3, lado - 3, 6); x.fill(); } });
    p.fala('j_liga');
    this.nova();
  }
  vista() { return vistaQuadro(); }
  private get lado(): number { return 2.9 / this.n; }
  private em([c, l]: C): THREE.Vector3 { const p = this.lado; return v3((c - (this.n - 1) / 2) * p, QUADRO.y - (l - (this.n - 1) / 2) * p, QUADRO.z + 0.04); }
  private nova(): void {
    for (const c of this.cores.splice(0)) { this.some(c.o); c.pontas.forEach((o) => this.some(o)); }
    // corta um passeio por todas as casas em pedaços: assim sempre existe um jeito
    let l: C[] = [], cortes: number[] = [];
    for (let vez = 0; vez < 60; vez++) {
      l = passeio(this.n);
      const t = l.length, k = this.quantas;
      const tam = Array<number>(k).fill(3); for (let i = 0; i < t - 3 * k; i++) tam[inteiro(0, k - 1)]++;
      cortes = tam;
      let i = 0; if (tam.every((q) => { const a = l[i], b = l[i + q - 1]; i += q; return !vizinho(a, b); })) break;
    }
    const cor = mistura([0, 1, 2, 3, 4, 5]);
    let i = 0;
    const r = this.lado;
    cortes.forEach((q, k) => {
      const sol = l.slice(i, i + q); i += q;
      const c = CORES6[cor[k]];
      const pontas = [sol[0], sol[q - 1]].map((x, z) => { const o = this.poe(new THREE.Mesh(BOLA, liso(c))); o.position.copy(this.em(x)); o.castShadow = true; this.cresce(o, 0.05 + k * 0.06 + z * 0.05, 0.35, r * 0.36); return o; });
      this.cores.push({ sol, feito: [], o: this.poe(new THREE.Group()), pontas, cor: c });
    });
    this.preso = 0.5;
  }
  private celula(d: Dedo): C | null { const q = this.noPlano(d, QUADRO.z + 0.04, v3(0, 0, 1)); if (!q) return null; const c = Math.round(q.x / this.lado + (this.n - 1) / 2), l = Math.round((QUADRO.y - q.y) / this.lado + (this.n - 1) / 2); return c < 0 || l < 0 || c >= this.n || l >= this.n ? null : [c, l]; }
  private ligada(c: Cor): boolean { const f = c.feito, [a, b] = [c.sol[0], c.sol[c.sol.length - 1]]; return f.length > 1 && ((igual(f[0], a) && igual(f[f.length - 1], b)) || (igual(f[0], b) && igual(f[f.length - 1], a))); }
  private desenha(c: Cor): void {
    c.o.clear();
    const r = this.lado * 0.17, m = liso(c.cor);
    c.feito.forEach((q, i) => {
      const p = this.em(q), b = new THREE.Mesh(BOLA, m); b.scale.setScalar(r); b.position.copy(p); c.o.add(b);
      if (!i) return;
      const a = this.em(c.feito[i - 1]), t = new THREE.Mesh(TUBO, m); t.scale.set(r, this.lado, r); t.position.copy(a).add(p).multiplyScalar(0.5); if (Math.abs(a.x - p.x) > 0.01) t.rotation.z = Math.PI / 2; c.o.add(t);
    });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    const q = this.celula(d);
    if (tipo === 'desce') {
      this.dela = null; if (!q) return;
      for (const c of this.cores) {
        if (igual(q, c.sol[0]) || igual(q, c.sol[c.sol.length - 1])) { c.feito = [q]; this.dela = c; } else { const i = c.feito.findIndex((x) => igual(x, q)); if (i >= 0) { c.feito.length = i + 1; this.dela = c; } }
        if (this.dela) { this.desenha(c); this.m.som.fx('pop1', 0.2, 1.1); return; }
      }
      return;
    }
    const c = this.dela;
    if (!c || this.preso > 0) return;
    if (tipo === 'sobe') { this.dela = null; return; }
    if (!q) return;
    // o dedo pode pular casas quando é rápido: anda uma de cada vez até ele
    for (let k = 0; k < 12; k++) {
      const u = c.feito[c.feito.length - 1];
      if (igual(u, q) || this.ligada(c)) break;
      const [dx, dy] = [q[0] - u[0], q[1] - u[1]];
      const v: C = Math.abs(dx) >= Math.abs(dy) ? [u[0] + Math.sign(dx), u[1]] : [u[0], u[1] + Math.sign(dy)];
      const i = c.feito.findIndex((x) => igual(x, v));
      if (i >= 0) { c.feito.length = i + 1; this.desenha(c); continue; }
      const outra = this.cores.find((x) => x !== c && (igual(v, x.sol[0]) || igual(v, x.sol[x.sol.length - 1])));
      if (outra) break;
      // passar por cima de outro caminho corta aquele
      const cruza = this.cores.find((x) => x !== c && x.feito.some((y) => igual(y, v)));
      if (cruza) { cruza.feito.length = cruza.feito.findIndex((y) => igual(y, v)); if (cruza.feito.length === 1) cruza.feito = []; this.desenha(cruza); this.erros += 0.5; this.m.som.fx('mole1', 0.25, 0.9); }
      c.feito.push(v); this.desenha(c);
      this.m.som.fx('tique', 0.16, 1 + c.feito.length * 0.06);
    }
    if (!this.ligada(c)) return;
    this.dela = null;
    this.m.som.sino(784); c.pontas.forEach((o) => { const s = this.lado * 0.36; this.anima(0.35, (k) => o.scale.setScalar(s * (1 + Math.sin(k * Math.PI) * 0.35))); });
    this.p.ganha(4, this.em(c.feito[c.feito.length - 1]).add(v3(0, 0.3, 0.3)), '#ffe27a');
    if (!this.cores.every((x) => this.ligada(x))) return;
    this.preso = 9;
    this.depois(0.3, () => { this.acertou(v3(0, 3.8, QUADRO.z + 0.4), 15); this.turma[0].c.agir('comemora'); if (!this.acabando) this.depois(1.1, () => { this.preso = 0; this.nova(); }); });
  };
  protected roda(): void { this.p.olhar.set(0.25, 0.45); }
  gesto() {
    const certo = (c: Cor) => c.feito.length === c.sol.length && c.feito.every((q, i) => igual(q, c.sol[i]));
    const c = this.cores.find((x) => !certo(x) && x.feito.length > 1 && x.feito.length < x.sol.length && x.feito.every((q, i) => igual(q, x.sol[i]))) ?? this.cores.find((x) => !certo(x));
    if (!c) return null;
    const bom = c.feito.length > 1 && c.feito.length < c.sol.length && c.feito.every((q, i) => igual(q, c.sol[i]));
    // um trecho reto por vez
    const i = bom ? c.feito.length - 1 : 0;
    let j = i + 1; const [dx, dy] = [c.sol[j][0] - c.sol[i][0], c.sol[j][1] - c.sol[i][1]];
    while (j + 1 < c.sol.length && c.sol[j + 1][0] - c.sol[j][0] === dx && c.sol[j + 1][1] - c.sol[j][1] === dy) j++;
    return { de: this.em(c.sol[i]), ate: this.em(c.sol[j]) };
  }
}
const BOLA = new THREE.SphereGeometry(1, 24, 16), TUBO = new THREE.CylinderGeometry(1, 1, 1, 14);
export const liga: Jogo = { id: 'liga', tipo: 'pensar', abre: 8, nome: 'Caminhos de cores', foco: 60, icone: 'j_liga', cria: (p) => new Liga(p), objeto: () => { const o = new Obra(); o.cor(CORES6[0], 0.45).bola(0.17, -0.45, 0.85, 0).bola(0.17, 0.2, 0.42, 0).barra([-0.45, 0.85, 0], [0.2, 0.85, 0], 0.07).barra([0.2, 0.85, 0], [0.2, 0.42, 0], 0.07).bola(0.07, 0.2, 0.85, 0); o.cor(CORES6[1], 0.45).bola(0.17, -0.45, 0.42, 0).bola(0.17, 0.52, 0.85, 0).barra([-0.45, 0.42, 0], [-0.45, 0.05, 0], 0.07).barra([-0.45, 0.05, 0], [0.52, 0.05, 0], 0.07).barra([0.52, 0.05, 0], [0.52, 0.85, 0], 0.07).bola(0.07, -0.45, 0.05, 0).bola(0.07, 0.52, 0.05, 0); return o.fecha(); } };
