/** Dominó dos amigos: encontre na mão a peça que combina com a ponta da fila. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, etiqueta, inteiro, mesona, mistura, v3 } from './base';

const L = 0.92, W = 0.46, H = 0.11, FILA = 1.16, MAO = 1.12;
const PONTOS: [number, number][][] = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
/** Uma peça deitada ao longo do x: `a` na esquerda e `b` na direita. Com `conta`, o lado mostra o número escrito. */
function peca(a: number, b: number, conta: [string, string] | null = null): THREE.Group {
  const o = new Obra();
  o.cor(0xfffaf0, 0.35).cubo(L, H, W, 0, 0, 0, 0, 0, 0, 0.045).cor(0xb79a78, 0.6).cubo(0.016, 0.012, W * 0.8, 0, H - 0.004, 0);
  [a, b].forEach((n, i) => { if (conta?.[i]) return; o.cor(n ? CORES6[(n * 5) % 6] : 0xffffff, 0.4); for (const [x, z] of PONTOS[n]) o.bola(0.048, (i ? 1 : -1) * L * 0.25 + z * 0.12, H + 0.002, x * 0.12, 1, 0.35, 1); });
  const g = o.fecha();
  conta?.forEach((t, i) => { if (!t) return; const e = etiqueta(t, 0.42, 0.36, '#4a2a18'); e.rotation.x = -Math.PI / 2; e.position.set((i ? 1 : -1) * L * 0.25, H + 0.006, 0); g.add(e); (g.userData.textos ??= []).push(e); });
  return g;
}
interface Mao { a: number; b: number; o: THREE.Group; casa: THREE.Vector3 }

class Domino extends Rodada {
  private readonly fila = this.poe(new THREE.Group(), 0, 0.51, -0.5);
  private ponta = 1;
  private x = 0;
  private quer = 0;
  private mao: Mao[] = [];
  private readonly max: number;
  private readonly quantas: number;
  constructor(p: Palco) {
    super(p, [-0.95, -1.75, 0.3], [[VIZINHOS[p.fase % 4], 1.05, -1.8, -0.3, 0.8]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [8, 10, 12][n] + Math.floor(f / 3);
    this.max = [f < 5 ? 3 : 4, 6, 6][n];
    this.quantas = [3, 4, 4][n];
    this.tolera = [1, 5];
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.6, 2.85, 0.5); o.cor(0x4f9a6a, 0.95, 'pano').cubo(3.45, 0.02, 0.92, 0, 0.493, -0.5, 0, 0, 0, 0.01); });
    const a = inteiro(1, this.max); this.ponta = inteiro(1, this.max);
    const o = this.nova1(a, this.ponta, true); this.fila.scale.setScalar(FILA); this.fila.add(o); this.x = L + 0.03;
    p.fala('j_domino');
    this.compra();
    this.preso = 0.5;
  }
  vista() { return { alvo: v3(0, 1.2, -0.2), l: 3.6, a: 4.1, de: v3(0, 1.1, 1) }; }
  /** No difícil, um lado vem com a conta escrita em vez das bolinhas. */
  private nova1(a: number, b: number, primeira = false): THREE.Group {
    if (this.nivel < 2) return peca(a, b);
    const conta = (n: number) => { if (n < 2 || Math.random() < 0.3) return String(n); const k = inteiro(1, n - 1); return Math.random() < 0.6 ? `${n - k}+${k}` : `${n + k}−${k}`; };
    return peca(a, b, primeira ? ['', conta(b)] : ['', conta(b)]);
  }
  /** A mão tem sempre uma peça que serve, e só uma. */
  private compra(): void {
    for (const q of this.mao.splice(0)) this.some(q.o);
    const k = this.quantas, e = this.ponta;
    const outros = mistura(Array.from({ length: this.max }, (_, i) => i + 1).filter((x) => x !== e));
    const pecas: [number, number][] = [[e, inteiro(1, this.max)]];
    for (let i = 0; pecas.length < k; i++) { const a = outros[i % outros.length]; let b = outros[(i * 2 + 1) % outros.length]; if (this.nivel === 0 && b === a) b = outros[(i + 1) % outros.length]; pecas.push([a, b]); }
    mistura(pecas).forEach(([a, b], i) => {
      const casa = v3((i - (k - 1) / 2) * (3.3 / k), 0.51, 0.7);
      const o = this.poe(this.nova1(a, b), casa.x, casa.y, casa.z);
      // na mão ficam em pé (de cima para baixo), como num dominó de verdade: o lado que encaixa é o de cima
      o.rotation.y = -Math.PI / 2; o.rotation.order = 'YXZ'; o.userData.textos?.forEach((e: THREE.Object3D) => { e.rotation.z = Math.PI / 2; });
      this.cresce(o, 0.1 + i * 0.06, 0.38, MAO);
      this.mao.push({ a, b, o, casa });
    });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.mao, (x) => x.casa.clone().setY(0.6), 62);
    if (!q) return;
    if (q.a !== this.ponta) { this.errou(q.o); return; }
    this.mao.splice(this.mao.indexOf(q), 1);
    this.preso = 9;
    this.alcance = 1;
    this.fila.attach(q.o);
    this.fila.updateMatrixWorld();
    const de = q.o.rotation.y, ate = v3(this.x, 0, 0);
    const k0 = q.o.scale.x; this.anima(0.36, (e) => { q.o.rotation.y = de * (1 - e); q.o.scale.setScalar(k0 + (1 - k0) * e); q.o.userData.textos?.forEach((x: THREE.Object3D) => { x.rotation.z = (Math.PI / 2) * (1 - e); }); });
    this.leva(q.o, ate, 0.36, 0.35, () => { q.o.rotation.set(0, 0, 0); this.m.som.fx('toc', 0.45, 1.1); this.acertou(v3(0.3, 1.1, -0.3)); });
    this.x += L + 0.03;
    this.ponta = q.b;
    this.quer = -(this.x - L - 0.03) * FILA + 0.62;
    this.depois(0.7, () => { if (this.acabando) return; const v = this.fila.children[0]; if (v && this.fila.children.length > 5) v.removeFromParent(); this.compra(); this.preso = 0.25; });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); const f = this.fila.position; f.x += (this.quer - f.x) * (1 - Math.exp(-dt * 6)); for (const o of this.fila.children) o.visible = f.x + o.position.x * FILA > -1.32; this.p.olhar.set(0.35, -0.45); }
  gesto() { const q = this.mao.find((x) => x.a === this.ponta); return q ? { de: q.casa.clone().setY(0.6) } : null; }
}
export const domino: Jogo = { id: 'domino', tipo: 'numeros', abre: 8, nome: 'Dominó dos amigos', foco: 40, icone: 'j_domino', cria: (p) => new Domino(p), objeto: () => { const g = new THREE.Group(); const a = peca(3, 5), b = peca(5, 2); a.position.set(-0.2, 0, -0.2); a.rotation.y = 0.35; b.position.set(0.22, 0.02, 0.32); b.rotation.y = -0.5; g.add(a, b); g.rotation.x = 0.7; const h = new THREE.Group(); h.add(g); return h; } };
