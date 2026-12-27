/** Do menor para o maior: os pintinhos numerados vão para trás da galinha na ordem certa. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, inteiro, macio, mistura, sorteio, v3 } from './base';

function pintinho(): THREE.Group {
  const o = new Obra();
  o.cor(0xf9d451, 0.95, 'pano').bola(0.24, 0, 0.27, 0, 1, 0.95, 1.05).bola(0.18, 0, 0.55, 0.1).bola(0.1, -0.22, 0.28, 0, 0.5, 0.8, 1.2).bola(0.1, 0.22, 0.28, 0, 0.5, 0.8, 1.2).bola(0.09, 0, 0.36, -0.25, 0.9, 0.7, 1);
  for (const s of [-1, 1]) o.cor(0x2f2523, 0.2).bola(0.031, s * 0.085, 0.59, 0.25, 1, 1.25, 0.6).cor(0xf5a08a, 0.8).bola(0.032, s * 0.13, 0.52, 0.215, 1.1, 0.7, 0.4).cor(0xef8a35, 0.6).bola(0.055, s * 0.1, 0.02, 0.06, 1, 0.4, 1.4);
  o.cor(0xef8a35, 0.5).torno([[0.05, 0], [0, 0.1]], 0, 0.53, 0.26, 10, 1, Math.PI / 2).fio([[0, 0.72, 0.1], [0.02, 0.8, 0.09], [0.06, 0.82, 0.08]], 0.014, 8);
  return o.fecha();
}
export function galinha(): THREE.Group {
  const o = new Obra();
  o.cor(0xfffaf0, 0.95, 'pano').bola(0.42, 0, 0.46, 0, 0.95, 0.95, 1.15).bola(0.26, 0, 0.95, 0.24).bola(0.24, 0, 0.72, 0.16).bola(0.2, -0.37, 0.48, 0, 0.45, 0.85, 1.3).bola(0.2, 0.37, 0.48, 0, 0.45, 0.85, 1.3);
  for (const [x, a] of [[-0.12, -0.3], [0, 0], [0.12, 0.3]]) o.bola(0.16, x, 0.68, -0.45, 0.5, 1.25, 0.6, -0.5, 0, a);
  o.cor(0xd9483f, 0.6).bola(0.075, 0, 1.22, 0.3).bola(0.08, 0, 1.24, 0.2).bola(0.065, 0, 1.2, 0.1).bola(0.06, 0, 0.8, 0.46, 0.8, 1.3, 0.8);
  o.cor(0xef9a35, 0.5).torno([[0.07, 0], [0, 0.16]], 0, 0.93, 0.46, 12, 1, Math.PI / 2).bola(0.09, -0.15, 0.02, 0.1, 1, 0.4, 1.5).bola(0.09, 0.15, 0.02, 0.1, 1, 0.4, 1.5);
  for (const s of [-1, 1]) o.cor(0x2f2523, 0.2).bola(0.04, s * 0.115, 1.0, 0.445, 1, 1.25, 0.6).cor(0xffffff, 0.2).bola(0.013, s * 0.105, 1.02, 0.468).cor(0xf5a08a, 0.8).bola(0.04, s * 0.17, 0.9, 0.41, 1.1, 0.7, 0.4);
  return o.fecha();
}
interface Pinto { n: number; o: THREE.Group; casa: THREE.Vector3; foi: boolean; f: number }

class Ordem extends Rodada {
  private pintos: Pinto[] = [];
  private readonly mae = this.poe(galinha(), -1.2, 0, -0.95);
  private readonly molde = pintinho();
  private vez = 0;
  private crescente = true;
  private readonly aviso = etiqueta('1 2 3', 1.2, 0.32, '#4a2a18');
  constructor(p: Palco) {
    super(p, [-0.9, -2.5, 0.35], [[VIZINHOS[(p.fase + 1) % 4], 0.95, -2.55, -0.35, 0.78]], 0.94);
    const { nivel: n, fase: f } = p;
    this.total = [3, 3, 4][n] * [f < 4 ? 4 : 5, f < 6 ? 5 : 6, f < 4 ? 6 : 7][n];
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.mae.rotation.y = -0.7;
    this.mae.scale.setScalar(0.92);
    this.obra((o) => { o.cor(0xa8703c, 0.8, 'madeira').cubo(0.09, 0.7, 0.07, 1.2, 0, -1.62).cubo(1.4, 0.44, 0.08, 1.05, 0.55, -1.6, 0, 0, 0, 0.05).cor(0xfff3d8, 0.9).cubo(1.28, 0.34, 0.03, 1.05, 0.6, -1.555, 0, 0, 0, 0.012); });
    this.aviso.position.set(1.05, 0.77, -1.53); this.g.add(this.aviso);
    p.fala('j_ordem');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.92, -0.45), l: 3.6, a: 4.7, de: v3(0, 0.95, 1) }; }
  private fila(i: number): THREE.Vector3 { const q = this.pintos.length; return v3(-0.62 + (i * 2.25) / Math.max(4, q - 1), 0, -0.86 + Math.sin(i * 1.1) * 0.05); }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.pintos.splice(0)) this.some(q.o);
    const quantos = [f < 4 ? 4 : 5, f < 6 ? 5 : 6, f < 4 ? 6 : 7][n];
    let ns: number[];
    if (n === 0) ns = Array.from({ length: quantos }, (_, i) => i + 1 + (f > 6 ? inteiro(0, 1) * 0 + 3 : 0));
    else ns = mistura(Array.from({ length: n === 1 ? 12 + f : f < 6 ? 50 : 99 }, (_, i) => i + 1)).slice(0, quantos);
    // no difícil, às vezes é do maior para o menor: a placa mostra
    this.crescente = !(n === 2 && f > 2 && this.feito && Math.random() < 0.5);
    this.aviso.userData.muda(this.crescente ? '1 › 2 › 3' : '3 › 2 › 1');
    const lugares = mistura(Array.from({ length: quantos }, (_, i) => { const cima = Math.ceil(quantos / 2); const l = i < cima ? 0 : 1; const na = l ? quantos - cima : cima; const k = l ? i - cima : i; return v3((k - (na - 1) / 2) * Math.min(1.05, 3 / na) + sorteio(-0.06, 0.06), 0, 0.22 + l * 0.98 + sorteio(-0.06, 0.06)); }));
    ns.forEach((q, i) => {
      const o = this.poe(new THREE.Group(), lugares[i].x, 0, lugares[i].z);
      o.add(this.molde.clone());
      const chapa = new THREE.Mesh(new THREE.CircleGeometry(0.17, 26), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
      chapa.position.set(0, 0.27, 0.285); chapa.rotation.x = -0.25;
      const e = etiqueta(String(q), 0.3, 0.25); e.position.set(0, 0.275, 0.295); e.rotation.x = -0.25;
      o.add(chapa, e);
      this.cresce(o, 0.08 + i * 0.07);
      this.pintos.push({ n: q, o, casa: lugares[i], foi: false, f: Math.random() * 6 });
    });
    this.vez = 0;
    this.preso = 0.5;
    this.m.som.fx('../../bichos/piu', 0.25, 1.1);
  }
  private proximo(): Pinto | undefined { return this.pintos.filter((q) => !q.foi).sort((a, b) => (this.crescente ? a.n - b.n : b.n - a.n))[0]; }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.pintos.filter((x) => !x.foi), (x) => x.o.position.clone().setY(0.35), 58);
    if (!q) return;
    if (q !== this.proximo()) { this.errou(q.o); return; }
    q.foi = true;
    const de = q.o.position.clone(), ate = this.fila(this.vez++);
    this.m.som.fx('../../bichos/piu', 0.3, 1 + this.vez * 0.06);
    this.acertou(de.clone().setY(1));
    this.anima(0.75, (k) => { const e = macio(k); q.o.position.lerpVectors(de, ate, e); q.o.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * 0.2; q.o.rotation.y = Math.atan2(ate.x - de.x, ate.z - de.z) * (1 - k * k); q.o.scale.setScalar(1 - 0.12 * e); });
    if (this.proximo() || this.acabando) return;
    this.preso = 9;
    this.pula(this.mae, 0.2, 0.6);
    this.depois(0.95, () => this.pintos.forEach((x, i) => this.depois(i * 0.07, () => this.pula(x.o, 0.2, 0.4))));
    this.depois(1.9, () => { this.preso = 0; this.nova(); });
  };
  protected roda(dt: number): void {
    void dt;
    for (const q of this.pintos) if (!q.foi && this.preso <= 0) q.o.children[0].rotation.z = Math.sin(this.t * 3 + q.f) * 0.07;
    this.mae.rotation.z = Math.sin(this.t * 1.8) * 0.02;
    this.p.olhar.set(0.2, -0.45);
  }
  gesto() { const q = this.proximo(); return q ? { de: q.casa.clone().setY(0.35) } : null; }
}
export const ordem: Jogo = { id: 'ordem', tipo: 'numeros', abre: 4, nome: 'A fila dos pintinhos', foco: 40, icone: 'j_ordem', cria: (p) => new Ordem(p), objeto: () => { const g = new THREE.Group(); [1, 2, 3].forEach((n, i) => { const o = pintinho(); o.scale.setScalar(0.72 + i * 0.14); o.position.set((i - 1) * 0.5, 0, i * 0.05); const c = new THREE.Mesh(new THREE.CircleGeometry(0.16, 26), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); c.position.set(0, 0.27, 0.29); const e = etiqueta(String(n), 0.28, 0.24); e.position.set(0, 0.275, 0.3); o.add(c, e); g.add(o); }); return g; } };
