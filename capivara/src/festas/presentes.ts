/** Presentes que abrem: a criança toca, a tampa voa e sai uma surpresa. Cada um abre uma vez por dia. */
import * as THREE from 'three';
import { COMIDAS } from '../dados';
import type { Lugar } from '../cenarios';
import { Obra, solta3D, type Solto } from './obra';
import { presente, tampaDe } from './natal';

export interface Dono {
  /** Já abriu hoje? */
  aberto(id: string): boolean;
  /** Marca como aberto; devolve falso se já estava. */
  abre(id: string): boolean;
  moedas(n: number): void;
  comida(id: string): void;
  /** Mostra a surpresa saindo da caixa. */
  mostra(p: THREE.Vector3, o: { foto: string; texto: string }): void;
  faisca(p: THREE.Vector3): void;
  todos(): void;
}
interface Caixa { id: string; n: number; s: Solto; g: THREE.Group; aberta: boolean; t: number; tampa: THREE.Object3D | null; y0: number; livre: number }

const GOSTOSAS = COMIDAS.filter((c) => c.preco > 0);
const curva = (k: number) => 1 - (1 - k) ** 3;

export class Presentes {
  private caixas = new Map<Lugar, Caixa[]>();
  private t = 0;
  constructor(private d: Dono, private parado: boolean) {}

  /** Quantos presentes existem em cada lugar enfeitado (para contar "3 de 16"). */
  total = 0;

  monta(festa: string, l: Lugar, soltos: Solto[], pai: THREE.Object3D, primeiro: number): void {
    this.caixas.set(l, soltos.map((s, i) => {
      const g = new THREE.Group();
      s.m.decompose(g.position, g.quaternion, g.scale);
      pai.add(g);
      const c: Caixa = { id: `${festa}_${l}_${i}`, n: primeiro + i, s, g, aberta: false, t: -1, tampa: null, y0: g.position.y, livre: this.enterrada(s, soltos) };
      this.veste(c, false);
      return c;
    }));
  }
  /** Caixa com outra em cima: a tampa sai para o outro lado. */
  private enterrada(s: Solto, todos: Solto[]): number {
    const [a, b] = [new THREE.Vector3().setFromMatrixPosition(s.m), new THREE.Vector3()];
    return todos.some((o) => o !== s && b.setFromMatrixPosition(o.m).y > a.y + 0.1 && Math.hypot(b.x - a.x, b.z - a.z) < 0.3) ? 1 : 0;
  }
  limpa(): void { this.caixas.clear(); }

  /** Desenha a caixa fechada, ou aberta com a tampa encostada do lado. */
  private veste(c: Caixa, aberta: boolean): void {
    for (const f of [...c.g.children]) solta3D(f);
    c.aberta = aberta;
    c.t = -1;
    c.tampa = null;
    c.g.position.y = c.y0;
    const { w, h, d, cor, fita } = c.s;
    const o = new Obra();
    if (!aberta) { presente(o, 0, 0, 0, w, h, d, 0, cor, fita); c.g.add(o.fecha()); return; }
    const [q, e, a] = [Math.min(w, d) * 0.17, 0.022, h * 0.86];
    o.cor(cor, 0.62).cubo(w, a, e, 0, 0, d / 2 - e / 2, 0, 0, 0, 0.008).cubo(w, a, e, 0, 0, -d / 2 + e / 2, 0, 0, 0, 0.008);
    o.cubo(e, a, d - e, w / 2 - e / 2, 0, 0, 0, 0, 0, 0.008).cubo(e, a, d - e, -w / 2 + e / 2, 0, 0, 0, 0, 0, 0.008);
    o.cor(new THREE.Color(cor).multiplyScalar(0.45), 0.9).cubo(w - e, h * 0.5, d - e, 0, 0, 0, 0, 0, 0, 0.006);
    o.cor(fita, 0.42).cubo(q, a + 0.004, d + 0.02, 0, 0, 0, 0, 0, 0, 0.006).cubo(w + 0.02, a + 0.004, q, 0, 0, 0, 0, 0, 0, 0.006);
    // papel de seda amassado, transbordando
    for (let i = 0; i < 16; i++) { const k = i * 2.4, r = Math.sqrt(i / 16) * 0.42; o.cor(fita, 0.8, 'pano').varia(0.14).bola(Math.min(w, d) * 0.17, Math.cos(k) * r * w, h * (0.8 + o.s(-0.03, 0.12)), Math.sin(k) * r * d, 1.2, 0.8, 1, o.s(0, 3), o.s(0, 3), 0, 7); }
    c.g.add(o.fecha());
    const t = new Obra();
    tampaDe(t, w, h, d, cor, fita);
    c.tampa = t.fecha();
    c.g.add(c.tampa);
    this.poeTampa(c, 1);
  }
  /** 0 = em cima da caixa, 1 = encostada no chão, do lado. */
  private poeTampa(c: Caixa, k: number): void {
    const { w, h, d } = c.s;
    const lado = c.livre || c.g.position.x > 0.3 ? -1 : 1;
    const q = curva(k);
    c.tampa!.position.set(lado * q * (w * 0.5 + h * 0.3), THREE.MathUtils.lerp(h * 0.8, w * 0.36, q * q) + Math.sin(k * Math.PI) * 0.75, q * d * 0.3);
    c.tampa!.rotation.set(0, 0, -lado * (q * 1.15 + Math.sin(k * Math.PI) * 1.4));
  }

  /** Chegou no lugar: mostra o que já foi aberto por esta criança. */
  chega(l: Lugar): void { for (const c of this.caixas.get(l) ?? []) { const a = this.d.aberto(c.id); if (a !== c.aberta || c.t >= 0) this.veste(c, a); } }

  passo(dt: number, l: Lugar): void {
    this.t += dt;
    const lista = this.caixas.get(l);
    if (!lista) return;
    const fechadas = lista.filter((c) => !c.aberta);
    // um de cada vez dá uns pulinhos, chamando a criança
    const vez = fechadas[Math.floor(this.t / 1.7) % Math.max(1, fechadas.length)];
    const k = (this.t % 1.7) / 0.7;
    for (const c of fechadas) {
      const y = c === vez && k < 1 && !this.parado && !c.livre ? Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) : 0;
      c.g.position.y = c.y0 + y * 0.13;
    }
    for (const c of lista) {
      if (c.t < 0) continue;
      c.t = Math.min(1, c.t + dt / 0.85);
      this.poeTampa(c, c.t);
      // a caixa dá um apertãozinho quando a tampa salta
      const a = 1 - Math.sin(Math.min(1, c.t * 2.4) * Math.PI) * 0.1;
      c.g.children[0].scale.set(2 - a, a, 2 - a);
      if (c.t >= 1) { c.t = -1; c.g.children[0].scale.setScalar(1); }
    }
  }

  /** O presente fechado que está debaixo do dedo (com folga, dedo de criança é apressado). */
  acha(raio: THREE.Ray, l: Lugar): Caixa | null {
    const [v, r, i] = [new THREE.Vector3(), new THREE.Ray(), new THREE.Matrix4()];
    let melhor: Caixa | null = null, perto = Infinity;
    for (const c of this.caixas.get(l) ?? []) {
      if (c.aberta) continue;
      const { w, h, d } = c.s;
      const f = l === 'vila' ? 0.12 : 0.06;
      c.g.updateWorldMatrix(true, false);
      r.copy(raio).applyMatrix4(i.copy(c.g.matrixWorld).invert());
      const p = r.intersectBox(new THREE.Box3(new THREE.Vector3(-w / 2 - f, 0, -d / 2 - f), new THREE.Vector3(w / 2 + f, h * 1.35 + f, d / 2 + f)), v);
      if (!p) continue;
      const q = p.applyMatrix4(c.g.matrixWorld).distanceTo(raio.origin);
      if (q < perto) { perto = q; melhor = c; }
    }
    return melhor;
  }
  abre(c: Caixa): void {
    if (!this.d.abre(c.id)) return;
    this.veste(c, true);
    c.t = 0;
    this.poeTampa(c, 0);
    const p = c.g.getWorldPosition(new THREE.Vector3());
    p.y += c.s.h;
    for (let i = 0; i < 14; i++) this.d.faisca(p);
    const abertos = [...this.caixas.values()].flat().filter((x) => this.d.aberto(x.id)).length;
    const conta = ` ${abertos} de ${this.total}`;
    if (c.n % 2) { const f = GOSTOSAS[(c.n * 5 + 2) % GOSTOSAS.length]; this.d.comida(f.id); this.d.mostra(p, { foto: f.id, texto: `${f.nome}! ${conta}` }); }
    else { const n = [5, 8, 6, 10][(c.n / 2) % 4]; this.d.moedas(n); this.d.mostra(p, { foto: '', texto: `${n} moedas! ${conta}` }); }
    if (abertos >= this.total) this.d.todos();
  }
  /** Só para os testes. */
  lista(l: Lugar): Caixa[] { return this.caixas.get(l) ?? []; }
}
