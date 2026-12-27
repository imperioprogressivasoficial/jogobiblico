/** Empurra caixotes: ela empurra cada caixote até a marca. Dá para empurrar, mas não para puxar! */
import * as THREE from 'three';
import { Obra, estrela } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mistura, v3 } from './base';

const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LAR = 8, MAX = 64;
interface Fase { L: number; A: number; muro: Uint8Array; alvos: number[]; caixas: number[]; eu: number }
const passa = (q: Fase, i: number, d: number): number => { const [x, y] = [(i % LAR) + DIR[d][0], Math.floor(i / LAR) + DIR[d][1]]; if (x < 0 || y < 0 || x >= q.L || y >= q.A) return -1; const j = y * LAR + x; return q.muro[j] ? -1 : j; };
const marcado = new Int32Array(MAX * MAX * MAX);
let vezDaBusca = 0;
/** O menor caminho até todos os caixotes nas marcas (lista de direções), ou null se não tem mais jeito. */
function resolve(q: Fase, eu = q.eu, caixas = q.caixas): number[] | null {
  const dois = caixas.length > 1;
  const chave = (e: number, a: number, b: number) => (a < b || !dois ? e + MAX * (a + MAX * (dois ? b : 0)) : e + MAX * (b + MAX * a));
  const alvo = new Set(q.alvos), pronto = (a: number, b: number) => alvo.has(a) && (!dois || alvo.has(b));
  vezDaBusca++;
  if (vezDaBusca > 2e9 / 8) { marcado.fill(0); vezDaBusca = 1; }
  const [fe, fa, fb, pai, dir]: number[][] = [[eu], [caixas[0]], [caixas[1] ?? 0], [-1], [-1]];
  marcado[chave(eu, fa[0], fb[0])] = vezDaBusca;
  for (let i = 0; i < fe.length; i++) {
    if (pronto(fa[i], fb[i])) { const r: number[] = []; for (let k = i; pai[k] >= 0; k = pai[k]) r.push(dir[k]); return r.reverse(); }
    for (let d = 0; d < 4; d++) {
      const j = passa(q, fe[i], d); if (j < 0) continue;
      let [a, b] = [fa[i], fb[i]];
      if (j === a) { const k = passa(q, a, d); if (k < 0 || (dois && k === b)) continue; a = k; } else if (dois && j === b) { const k = passa(q, b, d); if (k < 0 || k === a) continue; b = k; }
      const c = chave(j, a, b); if (marcado[c] === vezDaBusca) continue; marcado[c] = vezDaBusca;
      fe.push(j); fa.push(a); fb.push(b); pai.push(i); dir.push(d);
    }
  }
  return null;
}
/** Sorteia uma fase que tem jeito e que não é fácil nem difícil demais. */
function cria(L: number, A: number, caixas: number, muros: number, de: number, ate: number): Fase {
  let melhor: Fase | null = null, falta = 1e9;
  for (let vez = 0; vez < 40; vez++) {
    const muro = new Uint8Array(MAX), casas: number[] = [];
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) casas.push(y * LAR + x);
    const l = mistura(casas);
    for (let i = 0; i < muros; i++) muro[l.pop()!] = 1;
    const dentro = (i: number) => i % LAR > 0 && i % LAR < L - 1 && Math.floor(i / LAR) > 0 && Math.floor(i / LAR) < A - 1;
    const cx = l.filter(dentro).slice(0, caixas); if (cx.length < caixas) continue;
    const resto = l.filter((i) => !cx.includes(i)), q: Fase = { L, A, muro, caixas: cx, alvos: resto.slice(0, caixas), eu: resto[caixas] };
    const r = resolve(q); if (!r || r.length < 2) continue;
    const e = r.length < de ? de - r.length : r.length > ate ? r.length - ate : 0;
    if (e < falta) { falta = e; melhor = q; }
    if (!e || (vez > 12 && melhor)) break;
  }
  return melhor ?? { L, A, muro: new Uint8Array(MAX), caixas: [LAR + 1], alvos: [LAR + 2], eu: LAR };
}
function caixote(): THREE.Group {
  const o = new Obra();
  o.cor(0xd39a56, 0.8, 'madeira').cubo(0.78, 0.78, 0.78, 0, 0, 0, 0, 0, 0, 0.05).cor(0xa8703c, 0.8, 'madeira');
  for (const s of [-1, 1]) { for (const y of [0.0, 0.66]) o.cubo(0.86, 0.14, 0.08, 0, y, s * 0.38, 0, 0, 0, 0.02).cubo(0.08, 0.14, 0.86, s * 0.38, y, 0, 0, 0, 0, 0.02); for (const z of [-1, 1]) o.cubo(0.13, 0.8, 0.13, s * 0.37, 0, z * 0.37, 0, 0, 0, 0.02); }
  o.cor(0xe2574b, 0.6).forma(estrela(), 0.03, 0, 0.8, 0, -Math.PI / 2, 0, 0, 0.24, 0.01);
  return o.fecha();
}

class Caixotes extends Rodada {
  private q!: Fase;
  private ini!: Fase;
  private lado = 0.7;
  private caixas: { i: number; o: THREE.Group }[] = [];
  private chao: THREE.Object3D[] = [];
  private marcas: THREE.Object3D[] = [];
  private fila: number[] = [];
  private de: { x: number; y: number } | null = null;
  private andou = false;
  private plano: number[] | null = null;
  private readonly mCaixa = caixote();
  constructor(p: Palco) {
    super(p, [0, 0, 0], [[VIZINHOS[(p.fase + 3) % 4], 0.95, -2.3, -0.3, 0.74]], [0.56, 0.48, 0.42][p.nivel]);
    const { nivel: n, fase: f } = p;
    this.total = [3, 3, 3][n] + Math.floor(f / 5);
    this.tolera = [1, 3];
    p.meta(0, this.total);
    p.fala('j_caixotes');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.85, -0.45), l: 3.7, a: 4.9, de: v3(0, 1.7, 1) }; }
  private em(i: number, y = 0.05): THREE.Vector3 { return v3(((i % LAR) - (this.q.L - 1) / 2) * this.lado, y, (Math.floor(i / LAR) - (this.q.A - 1) / 2) * this.lado); }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase + this.feito;
    this.ini = n === 0 ? cria(4, 4, 1, f > 5 ? 2 : 1, 3 + Math.floor(f / 4), 9 + f) : n === 1 ? cria(5, 5, f < 3 ? 1 : 2, 3, 8 + Math.floor(f / 2), 20 + f) : cria(6, f < 6 ? 5 : 6, 2, 5, 14 + f, 38);
    for (const o of this.chao.splice(0)) this.some(o);
    this.q = { ...this.ini, caixas: this.ini.caixas.slice() };
    const { L, A } = this.q;
    this.lado = Math.min(0.78, 3.3 / L);
    const u = this.lado;
    // o pátio: lajes claras, moitas no lugar dos muros e as marcas dos caixotes
    const chao = this.obra((o) => {
      o.cor(0xa8703c, 0.8, 'madeira').cubo(L * u + 0.2, 0.05, A * u + 0.2, 0, 0, 0, 0, 0, 0, 0.03);
      for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { const p = this.em(y * LAR + x); o.cor((x + y) % 2 ? 0xe6d0a4 : 0xf1dfb9, 0.95, 'pedra').cubo(u * 0.96, 0.03, u * 0.96, p.x, 0.03, p.z, 0, 0, 0, 0.012); }
      this.q.muro.forEach((m, i) => { if (!m) return; const p = this.em(i); o.cor(0x4f9a3f, 0.95); for (const [a, b, r] of [[0, 0, 0.36], [-0.2, 0.14, 0.24], [0.2, 0.16, 0.23], [0.16, -0.16, 0.25], [-0.17, -0.15, 0.24]]) o.varia(0.06).bola(r * u * 1.05, p.x + a * u, 0.05 + r * u * 0.72, p.z + b * u, 1, 0.9, 1); o.cor(0xf5a3c0, 0.6).bola(0.035, p.x + 0.1, 0.05 + u * 0.5, p.z + 0.2 * u).bola(0.035, p.x - 0.14, 0.05 + u * 0.4, p.z + 0.26 * u); });
    });
    this.chao.push(chao);
    this.marcas = this.q.alvos.map((i, k) => { const p = this.em(i); const o = this.obra((b) => b.cor(0xe2574b, 0.6).aro(u * 0.34, 0.03, 0, 0, 0, Math.PI / 2, 0, 0, Math.PI * 2, 34, 1, 1, 0.4).cor(0xf4c440, 0.5, 'liso', 0.25).forma(estrela(), 0.02, 0, 0.005, 0, -Math.PI / 2, 0, 0, u * 0.24, 0.006), p.x, 0.07, p.z); this.cresce(o, 0.2 + k * 0.1); this.chao.push(o); return o; });
    this.caixas = this.q.caixas.map((i, k) => { const p = this.em(i); const o = this.poe(this.mCaixa.clone(), p.x, 0.06, p.z); this.cresce(o, 0.25 + k * 0.1, 0.38, u * 0.98); this.chao.push(o); return { i, o }; });
    const e = this.em(this.q.eu); this.ela.chao = 0.06; this.ela.poe(e.x, e.z, 0);
    this.fila = []; this.plano = null;
    this.preso = 0.6;
  }
  /** Caixote preso no canto não sai mais: a fase volta para o começo, sem bronca. */
  private recomeca(): void {
    this.preso = 9; this.fila = [];
    this.errou();
    this.depois(0.7, () => {
      this.q = { ...this.ini, caixas: this.ini.caixas.slice() };
      this.caixas.forEach((c, k) => { c.i = this.ini.caixas[k]; this.leva(c.o, this.em(c.i, 0.06), 0.45, 0.5); });
      const e = this.em(this.q.eu); this.ela.para(); this.ela.salta(0.35, 0.4, 0.05, v3(e.x, 0.06, e.z));
      this.m.som.fx('vupt', 0.25, 0.9);
      this.plano = null;
      this.depois(0.65, () => { this.preso = 0; });
    });
  }
  private anda(d: number): boolean {
    const q = this.q, j = passa(q, q.eu, d);
    this.ela.angulo = Math.atan2(DIR[d][0], DIR[d][1]);
    if (j < 0) { this.m.som.fx('mato1', 0.2, 1.2); return false; }
    const c = this.caixas.find((x) => x.i === j);
    const p = this.em(j);
    let encaixou = false;
    if (c) {
      const k = passa(q, j, d);
      if (k < 0 || this.caixas.some((x) => x.i === k)) { this.m.som.fx('toc', 0.3, 0.7); this.treme(c.o); return false; }
      c.i = k; q.caixas = this.caixas.map((x) => x.i);
      this.m.som.fx('range1', 0.16, 1.3);
      const de = c.o.position.clone(), ate = this.em(k, 0.06);
      this.anima(0.34, (e) => c.o.position.lerpVectors(de, ate, e));
      this.alcance = 1; this.bracoE = 1;
      encaixou = q.alvos.includes(k);
      if (encaixou) this.depois(0.34, () => { this.m.som.sino(784); this.p.ganha(5, ate.clone().add(v3(0, 0.8, 0)), '#ffe27a'); this.pula(c.o, 0.12); });
    }
    q.eu = j; this.plano = null;
    this.preso = 9;
    this.ela.vai(p.x, p.z, c ? 2.2 : 2.7, () => {
      if (this.caixas.every((x) => q.alvos.includes(x.i))) {
        this.fila = [];
        this.depois(0.25, () => { this.acertou(this.ela.p.clone().add(v3(0, 1.1, 0)), 15); this.ela.angulo = 0; this.ela.c.agir('comemora'); this.m.brilhos(5); if (!this.acabando) this.depois(1.2, () => { this.preso = 0; this.nova(); }); });
        return;
      }
      if (c && !encaixou && this.presa(c.i)) { this.recomeca(); return; }
      this.preso = 0;
      const prox = this.fila.shift(); if (prox !== undefined) this.anda(prox);
    });
    return true;
  }
  /** Caixote num canto, fora da marca. */
  private presa(i: number): boolean { const l = [0, 1, 2, 3].map((d) => passa(this.q, i, d) < 0); return (l[0] || l[1]) && (l[2] || l[3]); }
  /** Caminho até uma casa livre, sem empurrar nada. */
  private caminho(ate: number): number[] | null {
    const cx = new Set(this.caixas.map((x) => x.i)), veio = new Map<number, [number, number]>([[this.q.eu, [-1, -1]]]), l = [this.q.eu];
    while (l.length) { const i = l.shift()!; if (i === ate) { const r: number[] = []; for (let k = i; veio.get(k)![0] >= 0; k = veio.get(k)![0]) r.push(veio.get(k)![1]); return r.reverse(); } for (let d = 0; d < 4; d++) { const j = passa(this.q, i, d); if (j < 0 || cx.has(j) || veio.has(j)) continue; veio.set(j, [i, d]); l.push(j); } }
    return null;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') { this.de = { x: d.x, y: d.y }; this.andou = false; return; }
    if (!this.de || this.preso > 0) { if (tipo === 'sobe') this.de = null; return; }
    const [dx, dy] = [d.x - this.de.x, d.y - this.de.y];
    // deslizar o dedo anda um quadradinho para aquele lado
    if (tipo === 'anda') { if (Math.hypot(dx, dy) > 34) { this.andou = true; this.de = { x: d.x, y: d.y }; this.fila = []; this.anda(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3); } return; }
    this.de = null;
    if (this.andou) return;
    // tocar: no caixote do lado, empurra; numa casa livre, vai até lá
    const casas: number[] = []; for (let y = 0; y < this.q.A; y++) for (let x = 0; x < this.q.L; x++) casas.push(y * LAR + x);
    const alto = (i: number) => (this.caixas.some((c) => c.i === i) ? 0.36 : 0.06);
    const i = this.perto(d, casas, (k) => this.em(k, alto(k)), 46); if (i === null) return;
    const lado = [0, 1, 2, 3].find((k) => passa(this.q, this.q.eu, k) === i);
    if (lado !== undefined) { this.anda(lado); return; }
    const c = this.caminho(i); if (c?.length) { this.fila = c.slice(1); this.anda(c[0]); }
  };
  protected roda(dt: number): void { if (this.preso <= 0) { this.alcance *= Math.exp(-dt * 6); this.bracoE *= Math.exp(-dt * 6); } for (const [k, o] of this.marcas.entries()) o.rotation.y = Math.sin(this.t * 1.5 + k) * 0.2; this.p.olhar.set(0.1, 0); }
  gesto() {
    if (!this.plano?.length) { this.plano = resolve(this.q, this.q.eu, this.q.caixas); if (!this.plano) { this.recomeca(); return null; } }
    const j = passa(this.q, this.q.eu, this.plano[0]); if (j < 0) return null;
    return { de: this.em(j, this.caixas.some((c) => c.i === j) ? 0.36 : 0.06) };
  }
}
export const caixotes: Jogo = { id: 'caixotes', tipo: 'pensar', abre: 11, nome: 'Empurra caixotes', foco: 45, icone: 'j_caixotes', cria: (p) => new Caixotes(p), objeto: () => { const g = caixote(); const h = new THREE.Group(); h.add(g); return h; } };
