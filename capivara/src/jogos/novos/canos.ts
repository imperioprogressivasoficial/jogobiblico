/** Água para a florzinha: gire os canos até a água achar o caminho. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { NO_QUADRO, QUADRO, Rodada, amigoNoQuadro, inteiro, liso, mistura, quadro, um, v3, vistaQuadro } from './base';

/** As quatro saídas: 0 cima, 1 direita, 2 baixo, 3 esquerda. */
const VAI = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const SECO = 0xb9c4cc, MOLHADO = 0x3d9ff0;
const FORMAS = { reto: [0, 2], curva: [0, 1], te: [0, 1, 3] };
type Forma = keyof typeof FORMAS;
const geos = new Map<Forma, THREE.BufferGeometry[]>();
/** O cano de cada forma, com as bocas mais grossas, num quadradinho de lado 1. */
function pecas(f: Forma): THREE.BufferGeometry[] {
  let g = geos.get(f);
  if (!g) {
    g = FORMAS[f].map((s) => new THREE.CylinderGeometry(0.17, 0.17, 0.5, 16).translate(0, 0.25, 0).rotateZ((-s * Math.PI) / 2));
    g.push(...FORMAS[f].map((s) => new THREE.CylinderGeometry(0.225, 0.225, 0.13, 18).translate(0, 0.43, 0).rotateZ((-s * Math.PI) / 2)), new THREE.SphereGeometry(f === 'reto' ? 0.17 : 0.19, 16, 12));
    geos.set(f, g);
  }
  return g;
}
interface Cano { f: Forma; r: number; certo: number | null; o: THREE.Group; partes: THREE.Mesh[]; agua: boolean }

class Canos extends Rodada {
  private readonly cols: number;
  private readonly lins: number;
  private canos: Cano[][] = [];
  private rota: [number, number][] = [];
  private fonte!: THREE.Group;
  private flor!: THREE.Group;
  private pecasDaVez: THREE.Object3D[] = [];
  constructor(p: Palco) {
    super(p, NO_QUADRO, amigoNoQuadro(p.fase + 1), 0.82);
    const { nivel: n, fase: f } = p;
    this.cols = [3, 4, 5][n];
    this.lins = [3, 4, 4][n] - (n === 0 && f < 3 ? 1 : 0);
    this.total = [3, 3, 4][n] + Math.floor(f / 6);
    this.tolera = [3, 8];
    p.meta(0, this.total);
    quadro(this, 0xa8703c, (x, l, a) => { x.fillStyle = '#8a5f3f'; x.fillRect(0, 0, l, a); for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(255,230,190,.07)' : 'rgba(50,25,10,.08)'; x.beginPath(); x.arc((i * 71) % l, (i * 47) % a, 2 + (i % 4), 0, 7); x.fill(); } x.fillStyle = '#5da343'; x.fillRect(0, 0, l, 14); });
    p.fala('j_canos');
    this.nova();
  }
  vista() { return vistaQuadro(); }
  private get lado(): number { return Math.min(2.55 / this.cols, 2.3 / this.lins); }
  private em(c: number, l: number): THREE.Vector3 { const p = this.lado; return v3((c - (this.cols - 1) / 2) * p, QUADRO.y - 0.04 - (l - (this.lins - 1) / 2) * p, QUADRO.z + 0.08); }
  private nova(): void {
    for (const c of this.canos.flat()) this.some(c.o);
    for (const o of this.pecasDaVez.splice(0)) this.some(o);
    const { cols, lins } = this;
    // a água entra por cima e sai por baixo; o caminho é um passeio sorteado sem se cruzar
    let rota: [number, number][] = [];
    const minimo = lins + [0, 1, 3][this.nivel];
    for (let vez = 0; vez < 400; vez++) {
      const x = inteiro(0, cols - 1); rota = [[x, 0]];
      const viu = new Set([`${x},0`]);
      for (;;) {
        const [c, l] = rota[rota.length - 1];
        if (l === lins - 1 && rota.length >= minimo && Math.random() < 0.6) break;
        const op = [[c + 1, l], [c - 1, l], [c, l + 1], [c, l - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < lins && !viu.has(`${a},${b}`));
        if (!op.length) { if (l !== lins - 1 || rota.length < minimo) rota = []; break; }
        const q = um(op) as [number, number]; viu.add(q.join()); rota.push(q);
      }
      if (rota.length) break;
    }
    if (!rota.length) rota = Array.from({ length: lins }, (_, l): [number, number] => [0, l]);
    this.rota = rota;
    this.canos = Array.from({ length: cols }, (_, c) => Array.from({ length: lins }, (_, l) => {
      const i = rota.findIndex(([a, b]) => a === c && b === l);
      let f: Forma = um(['reto', 'curva', 'curva'] as Forma[]), certo: number | null = null;
      if (i >= 0) {
        const lados = [i ? this.para(rota[i], rota[i - 1]) : 0, i < rota.length - 1 ? this.para(rota[i], rota[i + 1]) : 2];
        f = Math.abs(lados[0] - lados[1]) === 2 ? 'reto' : 'curva';
        if (this.nivel === 2 && f === 'curva' && Math.random() < 0.25) f = 'te';
        certo = [0, 1, 2, 3].find((r) => lados.every((s) => FORMAS[f].some((q) => (q + r) % 4 === s)))!;
      }
      const o = this.poe(new THREE.Group()); o.position.copy(this.em(c, l));
      const chapa = new THREE.Mesh(CHAPA, liso(0xe9d3ac)); chapa.position.z = -0.12; o.add(chapa);
      const gira = new THREE.Group(); o.add(gira);
      const partes = pecas(f).map((g) => { const m = new THREE.Mesh(g, liso(SECO)); m.castShadow = true; gira.add(m); return m; });
      this.cresceAte(o, this.lado, 0.05 + (c + l) * 0.05);
      let r = inteiro(0, 3);
      // no caminho certo, nenhuma peça começa pronta demais: pelo menos uma boa parte vem virada
      if (certo !== null && Math.random() < 0.8) while (this.serve(f, r, certo)) r = inteiro(0, 3);
      gira.rotation.z = (-r * Math.PI) / 2;
      return { f, r, certo, o, partes, agua: false };
    }));
    if (rota.every(([c, l]) => this.serve(this.canos[c][l].f, this.canos[c][l].r, this.canos[c][l].certo!))) { const q = this.canos[rota[0][0]][rota[0][1]]; q.r = (q.certo! + 1) % 4; q.o.children[1].rotation.z = (-q.r * Math.PI) / 2; }
    const ini = this.em(...rota[0]), fim = this.em(...rota[rota.length - 1]), p = this.lado;
    this.fonte = this.obra((o) => { o.cor(0xd9483f, 0.4).aro(0.11, 0.035, 0, 0.36, 0.06).cor(0xc9d0d6, 0.3).tubo(0.09, 0.09, 0.36, 0, 0, 0).tubo(0.13, 0.13, 0.07, 0, 0, 0); }, ini.x, ini.y + p * 0.5, ini.z);
    this.flor = this.obra((o) => { o.cor(0x4f9a3f, 0.8).tubo(0.03, 0.03, 0.2, 0, -0.02, 0).bola(0.09, 0.1, 0.06, 0, 1, 0.4, 0.5, 0, 0, 0.5).bola(0.09, -0.1, 0.06, 0, 1, 0.4, 0.5, 0, 0, -0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.cor(0xf08aac, 0.7).bola(0.085, Math.cos(a) * 0.11, 0.28 + Math.sin(a) * 0.11, 0.02, 1, 1, 0.5); } o.cor(0xf9cf4a, 0.7).bola(0.08, 0, 0.28, 0.06, 1, 1, 0.6); }, fim.x, fim.y - p * 0.5 - 0.42, fim.z + 0.05);
    this.flor.scale.setScalar(0.95); this.flor.rotation.z = 0.5;
    this.pecasDaVez = [this.fonte, this.flor];
    this.preso = 0.6;
    this.agua();
  }
  private cresceAte(o: THREE.Object3D, ate: number, atraso: number): void { this.cresce(o, atraso, 0.35, ate); }
  private para(a: [number, number], b: [number, number]): number { return VAI.findIndex(([x, y]) => a[0] + x === b[0] && a[1] - y === b[1]); }
  private serve(f: Forma, r: number, certo: number): boolean { return r === certo || (f === 'reto' && (r - certo) % 2 === 0); }
  private abre(q: Cano, s: number): boolean { return FORMAS[q.f].some((x) => (x + q.r) % 4 === s); }
  /** Molha tudo que está ligado na torneira. Devolve se chegou na flor. */
  private agua(): boolean {
    const viu = new Set<Cano>();
    const [c0, l0] = this.rota[0], [c1, l1] = this.rota[this.rota.length - 1];
    const fila: [number, number][] = this.abre(this.canos[c0][l0], 0) ? [[c0, l0]] : [];
    if (fila.length) viu.add(this.canos[c0][l0]);
    while (fila.length) {
      const [c, l] = fila.shift()!;
      VAI.forEach(([x, y], s) => { const q = this.canos[c + x]?.[l - y]; if (q && !viu.has(q) && this.abre(this.canos[c][l], s) && this.abre(q, (s + 2) % 4)) { viu.add(q); fila.push([c + x, l - y]); } });
    }
    for (const q of this.canos.flat()) { const a = viu.has(q); if (a !== q.agua) { q.agua = a; q.partes.forEach((m) => { m.material = liso(a ? MOLHADO : SECO); }); } }
    const fim = this.canos[c1][l1];
    return viu.has(fim) && this.abre(fim, 2);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const l = this.canos.flatMap((x, c) => x.map((q, y) => ({ q, p: this.em(c, y) })));
    const a = this.perto(d, l, (x) => x.p, 40 + (4 - this.cols) * 8);
    if (!a) return;
    const { q } = a;
    // girar uma peça que já estava no lugar, com a água passando, conta como engano
    if (q.certo !== null && q.agua && this.serve(q.f, q.r, q.certo)) this.erros += 0.5;
    q.r = (q.r + 1) % 4;
    const g = q.o.children[1], de = g.rotation.z;
    this.anima(0.16, (k) => { g.rotation.z = de - (Math.PI / 2) * k; }, () => { g.rotation.z = (-q.r * Math.PI) / 2; });
    this.m.som.fx('tique', 0.3, 0.9);
    this.preso = 0.17;
    const antes = l.filter((x) => x.q.agua).length;
    const chegou = this.agua();
    if (l.filter((x) => x.q.agua).length > antes) { this.m.som.fx('agua2', 0.2, 1.3); this.p.ganha(2, a.p.clone().add(v3(0, 0.2, 0.2)), '#bfe6ff'); }
    if (!chegou) return;
    this.preso = 9;
    this.m.som.fx('agua3', 0.35, 1.1);
    this.rota.forEach(([c, y], i) => this.depois(i * 0.07, () => { const o = this.canos[c][y].o; const s = o.scale.x; this.anima(0.25, (k) => o.scale.setScalar(s * (1 + Math.sin(k * Math.PI) * 0.12)), () => o.scale.setScalar(s)); }));
    const espera = this.rota.length * 0.07 + 0.1;
    this.anima(0.6, (k) => { this.flor.rotation.z = 0.5 * (1 - k); this.flor.scale.setScalar(0.95 + 0.5 * k); }, undefined, espera);
    this.depois(espera + 0.2, () => { this.acertou(this.flor.position.clone().add(v3(0, 0.6, 0.3)), 15); this.m.coracoes(3); if (!this.acabando) this.depois(1.1, () => { this.preso = 0; this.nova(); }); });
  };
  protected roda(): void { this.p.olhar.set(0.25, 0.45); if (this.flor && this.preso <= 0) this.flor.rotation.z = 0.5 + Math.sin(this.t * 2) * 0.06; }
  gesto() { for (const [c, l] of this.rota) { const q = this.canos[c][l]; if (!this.serve(q.f, q.r, q.certo!)) return { de: this.em(c, l) }; } return null; }
}
const CHAPA = new THREE.BoxGeometry(0.95, 0.95, 0.06);
void mistura;
export const canos: Jogo = { id: 'canos', tipo: 'pensar', abre: 9, nome: 'Água para a florzinha', foco: 60, icone: 'j_canos', cria: (p) => new Canos(p), objeto: () => { const o = new Obra(); o.cor(0x4f9fd8, 0.35).barra([-0.5, 0.75, 0], [0, 0.75, 0], 0.13).barra([0, 0.75, 0], [0, 0.32, 0], 0.13).bola(0.135, 0, 0.75, 0).tubo(0.18, 0.18, 0.12, 0, 0.26, 0).tubo(0.18, 0.18, 0.12, -0.44, 0.75, 0, 0, 0, Math.PI / 2).cor(0x7cc8ff, 0.15).bola(0.09, 0, 0.1, 0, 0.9, 1.3, 0.9); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.cor(0xf08aac, 0.7).bola(0.1, 0.42 + Math.cos(a) * 0.13, 0.36 + Math.sin(a) * 0.13, 0.05, 1, 1, 0.5); } o.cor(0xf9cf4a, 0.7).bola(0.09, 0.42, 0.36, 0.1, 1, 1, 0.6).cor(0x4f9a3f, 0.8).tubo(0.03, 0.03, 0.26, 0.42, 0, 0.03); return o.fecha(); } };
