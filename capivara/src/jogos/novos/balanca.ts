/** Balança: a criança põe pesinhos do outro lado até os dois ficarem iguais. No fácil conta maçãs; depois soma os números. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { puxa } from '../ator';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, inteiro, mesona, um, v3 } from './base';
import { coisa, usaveis } from './objetos';

const TONS: Record<number, number> = { 1: 0xf0b83a, 2: 0x4f97d6, 5: 0x62b356, 10: 0xd9574b };
const BRACO = 0.98, EIXO = 1.78;
/** Peso de ferro pintado, com o número na frente. */
function peso(n: number): THREE.Group {
  const o = new Obra(), k = 0.8 + Math.sqrt(n) * 0.13;
  o.cor(TONS[n], 0.4).torno([[0, 0], [0.19, 0], [0.21, 0.03], [0.19, 0.3], [0.12, 0.36], [0, 0.36]], 0, 0, 0, 26);
  o.cor(0xe9dcc0, 0.4).aro(0.075, 0.024, 0, 0.41, 0);
  const g = new THREE.Group();
  const c = o.fecha();
  const e = etiqueta(String(n), 0.27, 0.27, '#ffffff');
  e.position.set(0, 0.16, 0.215);
  g.add(c, e);
  g.scale.setScalar(k);
  return g;
}
interface Peso { n: number; o: THREE.Group; sai?: boolean }

class Balanca extends Rodada {
  private readonly trave = new THREE.Group();
  private readonly pratos = [new THREE.Group(), new THREE.Group()];
  private readonly mostra: { n: number; o: THREE.Group; p: THREE.Vector3 }[] = [];
  private readonly postos: Peso[] = [];
  private carga: THREE.Object3D[] = [];
  private alvo = 0;
  private antes = -1;
  private inclina = 0.2;
  private vInclina = 0;
  private readonly conta = etiqueta(' ', 0.9, 0.42, '#ffffff');
  constructor(p: Palco) {
    super(p, [-0.62, -1.75, 0.15], [[VIZINHOS[(p.fase + 2) % 4], 0.95, -1.8, -0.3, 0.76]], 0.98);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 6][n] + Math.floor(f / 4);
    this.tolera = [[1, 4], [1, 3], [0, 3]][n] as [number, number];
    p.meta(0, this.total);
    this.obra((o) => mesona(o, 3.3, 2.1, 0.5), 0, 0, 0.1);
    this.obra((o) => { o.cor(0x9c6a3a, 0.7, 'madeira').torno([[0, 0], [0.46, 0], [0.48, 0.06], [0.2, 0.14], [0.09, 0.24], [0.07, 1.18], [0.1, 1.24], [0, 1.26]], 0, 0.5, 0, 28); o.cor(0xe0aa35, 0.35).bola(0.11, 0, EIXO + 0.02, 0.04); }, 0, 0, -0.45);
    this.poe(this.trave, 0, EIXO, -0.45);
    const t = new Obra();
    t.cor(0xe0aa35, 0.35).capsula(0.05, BRACO * 2, 0, 0, 0, 0, 0, Math.PI / 2).bola(0.075, -BRACO, 0, 0).bola(0.075, BRACO, 0, 0);
    this.trave.add(t.fecha());
    for (const [i, s] of [-1, 1].entries()) {
      const o = new Obra();
      o.cor(0xe9c66a, 0.4); for (const a of [0.5, 2.6, 4.7]) o.barra([0, 0, 0], [Math.cos(a) * 0.5, -0.78, Math.sin(a) * 0.4], 0.012);
      o.cor(i ? 0x5fa9d8 : 0xe88a5e, 0.45).torno([[0, -0.86], [0.42, -0.84], [0.56, -0.76], [0.54, -0.74], [0.4, -0.8], [0, -0.81]], 0, 0, 0, 32);
      this.pratos[i].add(o.fecha());
      this.pratos[i].position.set(s * BRACO, EIXO, -0.45);
      this.g.add(this.pratos[i]);
    }
    const quais = n === 0 ? [1] : f < 3 && n === 1 ? [1, 2] : n === 1 ? [1, 2, 5] : [1, 2, 5, 10];
    quais.forEach((q, i) => {
      const x = (i - (quais.length - 1) / 2) * 0.78;
      const o = n === 0 ? coisa('maca', 0.44) : peso(q);
      this.poe(o, x, 0.5, 0.82);
      this.mostra.push({ n: q, o, p: v3(x, 0.5, 0.82) });
    });
    if (n === 0) this.obra((o) => { o.cor(0xcf9f5f, 1, 'palha').torno([[0, 0], [0.4, 0], [0.5, 0.2], [0.47, 0.22], [0.37, 0.05], [0, 0.05]], 0, 0.5, 0, 28); }, 0, 0, 0.82);
    if (n === 0) { this.mostra[0].o.position.y = 0.62; for (const [x, z] of [[-0.24, 0.02], [0.25, 0.04], [0.02, -0.2]]) this.poe(coisa('maca', 0.36), x, 0.56, 0.82 + z); }
    this.conta.renderOrder = 4;
    for (const a of [this.ela, this.turma[0]]) a.chao = a.p.y = 0.5;
    this.obra((o) => o.cor(0x9c6a3a, 0.8, 'madeira').cubo(2.6, 0.5, 0.6, 0.15, 0, -1.78, 0, 0, 0, 0.05));
    p.fala('j_balanca');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.12, -0.1), l: 3.3, a: 4.3, de: v3(0, 0.5, 1) }; }
  get soma(): number { return this.postos.filter((q) => !q.sai).reduce((a, q) => a + q.n, 0); }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.postos.splice(0)) this.some(q.o);
    for (const o of this.carga.splice(0)) this.some(o);
    let [r, t] = [0, ''];
    do {
      if (n === 0) r = inteiro(1 + Math.floor(f / 4), Math.min(9, 4 + Math.floor(f / 2)));
      else if (n === 1) { r = inteiro(3, Math.min(15, 6 + f)); t = String(r); }
      else { r = inteiro(6, Math.min(29, 12 + f * 2)); const a = inteiro(1, r - 1); t = f % 2 && r < 20 ? `${r + a} − ${a}` : `${a} + ${r - a}`; }
    } while (r === this.antes);
    this.alvo = this.antes = r;
    const prato = this.pratos[0];
    if (n === 0) {
      const id = um(usaveis(['laranja', 'pera', 'morango', 'bolinho', 'estrela', 'bola']));
      for (let i = 0; i < r; i++) { const o = coisa(id, r > 6 ? 0.27 : 0.32); o.position.copy(this.lugar(i, r)); prato.add(o); this.cresce(o, 0.15 + i * 0.09); this.carga.push(o); }
    } else {
      const o = new Obra();
      o.cor(0xb98a55, 1, 'pano').torno([[0, 0], [0.28, 0.01], [0.36, 0.16], [0.33, 0.36], [0.16, 0.5], [0.19, 0.6], [0, 0.58]], 0, 0, 0, 24); o.cor(0xd9483f, 0.8).aro(0.16, 0.03, 0, 0.5, 0, Math.PI / 2);
      const s = o.fecha();
      s.position.y = -0.8;
      this.conta.userData.muda(t);
      this.conta.position.set(0, 0.22, 0.4);
      this.conta.scale.setScalar(0.9);
      s.add(this.conta);
      prato.add(s); this.cresce(s, 0.15); this.carga.push(s);
    }
    this.preso = 0.6;
  }
  private lugar(i: number, n: number): THREE.Vector3 { if (n <= 1) return v3(0, -0.8, 0); const dentro = n > 5 ? 2 : 0; const [q, r, k] = i < n - dentro ? [n - dentro, 0.34, i] : [dentro, 0.1, i - (n - dentro)]; const a = (k / q) * 6.2832 + 0.4; return v3(Math.cos(a) * r, -0.8 + (i >= n - dentro && dentro ? 0.04 : 0), Math.sin(a) * r * 0.8); }
  /** Lugar do pesinho número `i` no prato azul. */
  private vaga(i: number): THREE.Vector3 { const a = i * 2.39996 + 0.6; const r = i === 0 ? 0 : 0.17 + 0.045 * Math.min(5, i); return v3(Math.cos(a) * r, -0.8 + (i > 6 ? 0.18 : 0), Math.sin(a) * r * 0.8); }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.mostra, (x) => x.p.clone().setY(0.72), 58);
    if (q) { this.bota(q); return; }
    const no = this.perto(d, this.postos.filter((x) => !x.sai), (x) => x.o.getWorldPosition(v3()).add(v3(0, 0.12, 0)), 46);
    if (no) this.tira(no);
  };
  private bota(q: { n: number; p: THREE.Vector3; o: THREE.Group }): void {
    if (this.postos.length > 14) return;
    const o = this.nivel === 0 ? coisa('maca', 0.32) : peso(q.n);
    if (this.nivel) o.scale.multiplyScalar(0.86);
    o.position.copy(q.p).setY(0.7);
    this.g.add(o);
    this.pratos[1].attach(o);
    const w: Peso = { n: q.n, o };
    this.postos.push(w);
    this.pula(q.o, 0.08, 0.3);
    this.preso = 0.3;
    this.alcance = 1;
    this.m.som.fx('pop1', 0.2, 1.3);
    this.leva(o, this.vaga(this.postos.length - 1), 0.28, 0.3, () => { this.m.som.fx('toc', 0.4, 1.1); this.vInclina += 0.6; this.confere(); });
  }
  private tira(w: Peso): void {
    w.sai = true;
    this.m.som.fx('mole1', 0.3, 1.2);
    this.g.attach(w.o);
    this.leva(w.o, v3(w.o.position.x * 0.6, 0.5, 0.9), 0.26, 0.2, () => { w.o.removeFromParent(); this.postos.splice(this.postos.indexOf(w), 1); });
    this.depois(0.27, () => this.confere(true));
  }
  private confere(tirou = false): void {
    if (this.preso > 0.6) return;
    if (this.soma > this.alvo && !tirou) { this.errou(); return; }
    if (this.soma !== this.alvo) return;
    this.preso = 2;
    this.depois(0.45, () => { this.acertou(v3(0, EIXO + 0.45, -0.2), 15); if (this.nivel === 0 && this.alvo <= 10) this.p.fala(`num${this.alvo}`); if (!this.acabando) this.depois(1.1, () => { this.preso = 0; this.nova(); }); });
  }
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 4);
    // a trave é uma mola: passa do ponto, volta e assenta
    const quer = THREE.MathUtils.clamp((this.alvo - this.soma) * (this.nivel === 2 ? 0.05 : 0.075), -0.3, 0.3);
    this.vInclina += ((quer - this.inclina) * 46 - this.vInclina * 5.2) * Math.min(dt, 0.033);
    this.inclina += this.vInclina * Math.min(dt, 0.033);
    this.trave.rotation.z = this.inclina;
    for (const [i, s] of [-1, 1].entries()) { const o = this.pratos[i]; o.position.set(s * BRACO * Math.cos(this.inclina), EIXO + s * BRACO * Math.sin(this.inclina), -0.45); o.rotation.z += (-this.vInclina * 0.05 - o.rotation.z) * puxa(dt, 6); }
    this.p.olhar.set(0.1, -0.2);
  }
  gesto() {
    const falta = this.alvo - this.soma;
    if (falta < 0) { const w = this.postos.filter((q) => !q.sai).sort((a, b) => a.n - b.n)[0]; return w ? { de: w.o.getWorldPosition(v3()).add(v3(0, 0.12, 0)) } : null; }
    const q = this.mostra.filter((x) => x.n <= falta).pop();
    return q ? { de: q.p.clone().setY(0.72) } : null;
  }
}
export const balanca: Jogo = { id: 'balanca', tipo: 'numeros', abre: 4, nome: 'Balança igual', foco: 40, icone: 'j_balanca', cria: (p) => new Balanca(p), objeto: () => { const g = new THREE.Group(); const a = peso(5), b = peso(2); a.position.x = -0.16; b.position.set(0.3, 0, 0.16); g.add(a, b); return g; } };
