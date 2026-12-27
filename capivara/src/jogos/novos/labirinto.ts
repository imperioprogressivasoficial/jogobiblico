/** Labirinto do patinho: a criança passa o dedo pelo caminho e o patinho vai atrás, até achar a mamãe. Quem pega as três flores ganha as três estrelas. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { chao } from '../terreiro';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mistura, sorteio, v3 } from './base';
import { coisa } from './objetos';

export function pato(cor: number, mae = false): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.75, 'pano').bola(0.3, 0, 0.3, -0.04, 0.88, 0.8, 1.15, 0, 0, 0, 22).bola(0.13, 0, 0.42, -0.36, 0.7, 0.7, 1.2, 0.7).bola(0.21, 0, 0.68, 0.16, 1, 1, 1, 0, 0, 0, 20);
  for (const s of [-1, 1]) { o.bola(0.17, s * 0.24, 0.34, -0.06, 0.34, 0.75, 1.15, 0.2); o.cor(0x2b2422, 0.2).bola(0.032, s * 0.1, 0.74, 0.32); o.cor(0xffffff, 0.2).bola(0.011, s * 0.1 + 0.01, 0.752, 0.348); o.cor(0xf08a2c, 0.6).bola(0.075, s * 0.12, 0.03, 0.06, 1, 0.35, 1.5); o.cor(cor, 0.75, 'pano'); }
  o.cor(0xf08a2c, 0.5).bola(0.1, 0, 0.65, 0.36, 1.1, 0.38, 1.1);
  if (mae) { o.cor(0xe3638c, 0.7, 'pano').bola(0.08, 0.09, 0.9, 0.1, 1.1, 0.75, 0.5, 0, 0, 0.5).bola(0.08, -0.05, 0.92, 0.1, 1.1, 0.75, 0.5, 0, 0, -0.5).bola(0.035, 0.02, 0.9, 0.14); }
  return o.fecha();
}
type Casa = [number, number];
class Labirinto extends Rodada {
  readonly c: number;
  readonly l: number;
  /** Para onde dá para ir de cada casa: bits 1 norte, 2 leste, 4 sul, 8 oeste. */
  private readonly abre: number[];
  private readonly lado: number;
  readonly eu: Casa;
  readonly fim: Casa;
  readonly flores: { casa: Casa; o: THREE.Group; pega: boolean }[] = [];
  private fila: Casa[] = [];
  private passoT = 1;
  private de: THREE.Vector3;
  private readonly pato = pato(0xf6cf4a);
  private readonly mae = pato(0xfdf6e6, true);
  private guia = false;
  constructor(p: Palco) {
    super(p, [-0.95, -2.75, 0.35], [[VIZINHOS[(p.fase + 1) % 4], 1.0, -2.8, -0.35, 0.72]], 0.9);
    const { nivel: n, fase: f } = p;
    this.c = [4, 5, 7][n] + (f > 5 ? 1 : 0);
    this.l = [5, 7, 9][n] + (f > 5 ? 1 : 0) + (f > 9 ? 1 : 0);
    this.lado = Math.min(3.5 / this.c, 4.5 / this.l);
    this.tolera = [0, 1];
    this.total = 4;
    p.meta(0, 4);
    // labirinto perfeito: um caminho só entre duas casas; nos mais fáceis, algumas passagens a mais
    this.abre = Array(this.c * this.l).fill(0);
    const visto = new Set([0]);
    const pilha: Casa[] = [[0, 0]];
    const D: [number, number, number, number][] = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
    while (pilha.length) {
      const [x, y] = pilha[pilha.length - 1];
      const ir = mistura(D).find(([a, b]) => x + a >= 0 && x + a < this.c && y + b >= 0 && y + b < this.l && !visto.has((y + b) * this.c + x + a));
      if (!ir) { pilha.pop(); continue; }
      const [a, b, bit, volta] = ir;
      this.abre[y * this.c + x] |= bit; this.abre[(y + b) * this.c + x + a] |= volta;
      visto.add((y + b) * this.c + x + a);
      pilha.push([x + a, y + b]);
    }
    for (let i = 0; i < [4, 3, 2][n]; i++) { const x = Math.floor(Math.random() * (this.c - 1)), y = Math.floor(Math.random() * this.l); this.abre[y * this.c + x] |= 2; this.abre[y * this.c + x + 1] |= 8; }
    this.eu = [Math.floor(this.c / 2), this.l - 1];
    this.fim = [Math.random() < 0.5 ? 0 : this.c - 1, 0];
    const pontas = mistura(this.abre.map((b, i): [Casa, number] => [[i % this.c, Math.floor(i / this.c)], [1, 2, 4, 8].filter((q) => b & q).length]).filter(([k]) => !this.igual(k, this.fim) && this.rota(this.eu, k).length > 0)).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([k]) => k);
    this.monta();
    for (const casa of pontas) { const o = this.poe(coisa('flor', this.lado * 0.62), 0, 0.02, 0); o.position.copy(this.em(casa)); o.rotation.x = -0.85; this.flores.push({ casa, o, pega: false }); }
    this.pato.scale.setScalar(this.lado * 0.86); this.mae.scale.setScalar(this.lado * 1.0);
    this.de = this.em(this.eu);
    this.pato.position.copy(this.de);
    this.pato.rotation.y = Math.PI;
    this.g.add(this.pato, this.mae);
    this.mae.position.copy(this.em(this.fim));
    this.mae.rotation.y = this.fim[0] ? -0.4 : 0.4;
    p.fala('j_labirinto');
  }
  private igual(a: Casa, b: Casa): boolean { return a[0] === b[0] && a[1] === b[1]; }
  em([x, y]: Casa): THREE.Vector3 { return v3((x - (this.c - 1) / 2) * this.lado, 0.03, (y - (this.l - 1) / 2) * this.lado + 0.35); }
  vista() { return { alvo: v3(0, 0.1, -0.35), l: 3.95, a: 5.9, de: v3(0, 1.55, 1) }; }
  private monta(): void {
    const s = this.lado;
    const terra = new THREE.Mesh(new THREE.PlaneGeometry(this.c * s + 0.1, this.l * s + 0.1), chao(0xd9b27c, 'terra'));
    terra.rotation.x = -Math.PI / 2; terra.receiveShadow = true;
    this.poe(terra, 0, 0.012, 0.35);
    // cercas vivas: paredes de arbusto, com florzinhas
    const e = 0.16 * s + 0.05, h = 0.26 + 0.1 * s;
    this.obra((o) => {
      const muro = (x: number, z: number, comp: number, deitado: boolean) => {
        o.cor(0x4f9440, 1, 'pedra').varia(0.07).cubo(deitado ? comp : e, h, deitado ? e : comp, x, 0, z, 0, 0, 0, Math.min(0.09, e * 0.42));
        // folhagem fofa por cima, para não parecer um tijolo verde
        for (let i = 0, k = Math.max(1, Math.round(comp / 0.24)); i < k; i++) { const u = ((i + 0.5) / k - 0.5) * (comp - 0.08); o.cor(o.um([0x4f9440, 0x5ba348, 0x468a3a]), 1, 'pedra').bola(e * o.s(0.52, 0.64), x + (deitado ? u : o.s(-0.02, 0.02)), h * 0.86, z + (deitado ? o.s(-0.02, 0.02) : u), 1.15, 0.7, 1.15, 0, 0, 0, 9); }
        if (o.s() < 0.42) o.cor(o.um([0xf6e08a, 0xf3a9c4, 0xffffff]), 0.8).bola(0.045, x + o.s(-0.3, 0.3) * (deitado ? comp : 0.2), h + 0.06, z + o.s(-0.3, 0.3) * (deitado ? 0.2 : comp), 1, 0.5, 1);
      };
      const [x0, z0] = [(-this.c / 2) * s, (-this.l / 2) * s];
      // junta paredes vizinhas numa só, para o jogo ficar leve
      for (let y = 0; y <= this.l; y++) { let a = -1; for (let x = 0; x <= this.c; x++) { const tem = x < this.c && (y === 0 || y === this.l || !(this.abre[y * this.c + x] & 1)); if (tem && a < 0) a = x; if (!tem && a >= 0) { muro(x0 + ((a + x) / 2) * s, z0 + y * s, (x - a) * s + e, true); a = -1; } } }
      for (let x = 0; x <= this.c; x++) { let a = -1; for (let y = 0; y <= this.l; y++) { const tem = y < this.l && (x === 0 || x === this.c || !(this.abre[y * this.c + x] & 8)); if (tem && a < 0) a = y; if (!tem && a >= 0) { muro(x0 + x * s, z0 + ((a + y) / 2) * s, (y - a) * s + e, false); a = -1; } } }
    }, 0, 0, 0.35);
  }
  /** Caminho mais curto de uma casa até outra, sem passar pela mamãe (chegar nela acaba o jogo). */
  rota(a: Casa, b: Casa): Casa[] {
    const [c, i0, i1, mae] = [this.c, a[1] * this.c + a[0], b[1] * this.c + b[0], this.fim[1] * this.c + this.fim[0]];
    const veio = new Map([[i0, -1]]);
    const f = [i0];
    while (f.length && !veio.has(i1)) { const i = f.shift()!; for (const [bit, d] of [[1, -c], [2, 1], [4, c], [8, -1]]) if (this.abre[i] & bit && !veio.has(i + d) && (i + d !== mae || mae === i1)) { veio.set(i + d, i); f.push(i + d); } }
    const r: Casa[] = [];
    if (!veio.has(i1)) return r;
    for (let i = i1; i !== i0; i = veio.get(i)!) r.unshift([i % c, Math.floor(i / c)]);
    return r;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'sobe') { this.guia = false; return; }
    if (tipo === 'desce') this.guia = true;
    if (!this.guia) return;
    const q = this.noPlano(d, 0.05);
    if (!q) return;
    const x = Math.round(q.x / this.lado + (this.c - 1) / 2), y = Math.round((q.z - 0.35) / this.lado + (this.l - 1) / 2);
    if (x < 0 || y < 0 || x >= this.c || y >= this.l) return;
    const ponta = this.fila[this.fila.length - 1] ?? this.eu;
    if (this.igual(ponta, [x, y])) return;
    // o dedo pode cortar um cantinho, mas não atravessar o labirinto
    const r = this.rota(this.eu, [x, y]);
    if (!r.length) return;
    if (r.length <= 4 || this.rota(ponta, [x, y]).length <= 3) this.fila = r;
    this.parada = 0;
  };
  private chegou(): void {
    const f = this.flores.find((q) => !q.pega && this.igual(q.casa, this.eu));
    if (f) { f.pega = true; this.acertou(f.o.position.clone().setY(0.6), 15); this.leva(f.o, v3((this.flores.filter((q) => q.pega).length - 2) * 0.5, 0.5, -2.15), 0.6, 0.8); }
    if (this.igual(this.eu, this.fim)) {
      this.fila = [];
      this.erros = this.flores.filter((q) => !q.pega).length;
      this.feito = 3;
      this.m.som.fx('pop2', 0.3, 1.6);
      this.acertou(this.mae.position.clone().setY(0.8), 30);
      this.p.fala('j_mae');
      const [a, b] = [this.pato.position.clone(), this.mae.position.clone()];
      const l = Math.min(this.lado * 0.36, 0.3);
      this.anima(0.5, (k) => { this.pato.position.set(a.x + (this.fim[0] ? -l : l) * k, a.y + Math.sin(k * Math.PI * 2) ** 2 * 0.12, a.z + l * 0.7 * k); this.mae.position.x = b.x + (this.fim[0] ? l : -l) * 0.5 * k; }, () => { for (let i = 0; i < 7; i++) this.m.solta('coracao', b.clone().setY(0.6), 0.1, v3(sorteio(-0.5, 0.5), sorteio(0.7, 1.4), 0), 1, -0.1); });
    }
  }
  protected roda(dt: number): void {
    if (!this.acabando) {
      const antes = this.passoT;
      this.passoT += dt * (4.6 + this.fila.length * 0.5) * (0.62 / this.lado) ** 0.5;
      if (antes < 1 && this.passoT >= 1) this.chegou();
      if (this.passoT >= 1 && this.fila.length) {
        const vai = this.fila.shift()!;
        this.de = this.em(this.eu);
        [this.eu[0], this.eu[1]] = vai;
        this.passoT = 0;
        this.m.som.fx('mole1', 0.16, sorteio(1.7, 2));
      }
      const k = Math.min(1, this.passoT);
      const ate = this.em(this.eu);
      const [dx, dz] = [ate.x - this.de.x, ate.z - this.de.z];
      this.pato.position.lerpVectors(this.de, ate, k);
      this.pato.position.y = 0.03 + Math.abs(Math.sin(k * Math.PI)) * 0.07;
      if (Math.hypot(dx, dz) > 0.01 && k < 1) { const a = Math.atan2(dx, dz); let e = a - this.pato.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.pato.rotation.y += e * Math.min(1, dt * 16); this.pato.rotation.z = Math.sin(k * Math.PI * 2) * 0.12; } else this.pato.rotation.z *= 0.8;
    }
    this.mae.position.y = 0.03 + Math.abs(Math.sin(this.t * 2.6)) * 0.035;
    for (const f of this.flores) if (!f.pega) f.o.rotation.z = Math.sin(this.t * 2.4 + f.casa[0]) * 0.22;
    this.p.olhar.set(THREE.MathUtils.clamp(this.pato.position.x * 0.4, -0.6, 0.6), -0.6);
  }
  gesto() {
    const quer = this.flores.filter((q) => !q.pega).map((q) => this.rota(this.eu, q.casa)).filter((r) => r.length).sort((a, b) => a.length - b.length)[0] ?? this.rota(this.eu, this.fim);
    if (!quer.length || this.fila.length) return null;
    // até a primeira curva
    let i = 0;
    while (i + 1 < quer.length && (quer[i + 1][0] === this.eu[0] || quer[i + 1][1] === this.eu[1])) i++;
    return { de: this.pato.position.clone().setY(0.2), ate: this.em(quer[Math.min(i, 3)]).setY(0.05) };
  }
}
export const labirinto: Jogo = { id: 'labirinto', tipo: 'pensar', abre: 3, nome: 'O patinho perdido', foco: 45, icone: 'j_labirinto', cria: (p) => new Labirinto(p), objeto: () => pato(0xf6cf4a) };
