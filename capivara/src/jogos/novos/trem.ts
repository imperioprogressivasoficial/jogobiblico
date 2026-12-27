/** Trenzinho dos números: cada vagão leva a quantidade da plaquinha (ou da conta). */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, etiqueta, inteiro, macio, mesona, mistura, v3 } from './base';
import { DOCES, FRUTAS, coisa, usaveis } from './objetos';

function locomotiva(): THREE.Group {
  const o = new Obra();
  o.cor(0xd9483f, 0.4).tubo(0.24, 0.24, 0.66, 0.38, 0.4, 0, 0, 0, -Math.PI / 2, 26).cubo(0.42, 0.62, 0.56, -0.28, 0.16, 0, 0, 0, 0, 0.05).cor(0x3a6fb0, 0.5).cubo(0.56, 0.07, 0.68, -0.28, 0.78, 0, 0, 0, 0, 0.03).cubo(1.2, 0.12, 0.5, 0.02, 0.1, 0, 0, 0, 0, 0.04);
  o.cor(0xbfe6f2, 0.2).cubo(0.24, 0.2, 0.585, -0.28, 0.48, 0, 0, 0, 0, 0.03).cor(0xf2bd34, 0.35).aro(0.245, 0.028, 0.6, 0.4, 0, 0, Math.PI / 2).aro(0.245, 0.028, 0.16, 0.4, 0, 0, Math.PI / 2).bola(0.09, 0.2, 0.68, 0).torno([[0.07, 0], [0.07, 0.16], [0.13, 0.25], [0.1, 0.25], [0.05, 0.1]], 0.46, 0.62, 0, 20).bola(0.07, 0.72, 0.42, 0, 0.6, 1, 1);
  for (const x of [-0.34, 0.08, 0.44]) for (const s of [-1, 1]) o.cor(0x4a3428, 0.6).tubo(0.15, 0.15, 0.07, x, 0.15, s * 0.29 - 0.035, Math.PI / 2, 0, 0, 22).cor(0xf2bd34, 0.4).tubo(0.06, 0.06, 0.09, x, 0.15, s * 0.29 - 0.045, Math.PI / 2, 0, 0, 14);
  return o.fecha();
}
function vagao(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.5).cubo(0.86, 0.1, 0.62, 0, 0.16, 0, 0, 0, 0, 0.03).cubo(0.86, 0.3, 0.06, 0, 0.18, 0.29, 0, 0, 0, 0.025).cubo(0.86, 0.3, 0.06, 0, 0.18, -0.29, 0, 0, 0, 0.025).cubo(0.06, 0.3, 0.6, -0.41, 0.18, 0, 0, 0, 0, 0.025).cubo(0.06, 0.3, 0.6, 0.41, 0.18, 0, 0, 0, 0, 0.025);
  o.cor(0xfff3d8, 0.8).tubo(0.17, 0.17, 0.03, 0, 0.31, 0.33, Math.PI / 2, 0, 0, 26).cor(0x4a3428, 0.6).barra([0.41, 0.2, 0], [0.56, 0.2, 0], 0.03);
  for (const x of [-0.26, 0.26]) for (const s of [-1, 1]) o.cor(0x4a3428, 0.6).tubo(0.12, 0.12, 0.06, x, 0.12, s * 0.27 - 0.03, Math.PI / 2, 0, 0, 20).cor(0xf2bd34, 0.4).tubo(0.045, 0.045, 0.08, x, 0.12, s * 0.27 - 0.04, Math.PI / 2, 0, 0, 12);
  return o.fecha();
}
interface Carga { n: number; o: THREE.Group; casa: THREE.Vector3; pega: boolean }
interface Vagao { n: number; o: THREE.Group; x: number; cheio: boolean }
const TZ = -0.62, ESC = 0.84;

class Trem extends Rodada {
  private readonly trem = this.poe(new THREE.Group(), 0, 0.55, TZ);
  private readonly loco = locomotiva();
  private readonly moldes = CORES6.map(vagao);
  private vagoes: Vagao[] = [];
  private cargas: Carga[] = [];
  private agora: Carga | null = null;
  private readonly quantos: number;
  private fumaca = 0;
  private corre = false;
  constructor(p: Palco) {
    super(p, [-0.95, -2.05, 0.3], [[VIZINHOS[p.fase % 4], 1.0, -2.1, -0.35, 0.78]], 0.96);
    const { nivel: n, fase: f } = p;
    this.quantos = n === 0 && f < 3 ? 2 : 3;
    this.total = this.quantos * (2 + n + Math.floor(f / 5));
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.7, 3.0, 0.5); o.cor(0x8a5a33, 0.9, 'madeira'); for (let i = 0; i < 13; i++) o.cubo(0.09, 0.03, 0.78, -1.74 + i * 0.29, 0.5, TZ, 0, 0, 0, 0.01); o.cor(0xaeb4b8, 0.3); for (const s of [-1, 1]) o.cubo(3.6, 0.03, 0.04, 0, 0.525, TZ + s * 0.27, 0, 0, 0, 0.008); });
    this.trem.scale.setScalar(ESC);
    this.trem.add(this.loco);
    p.fala('j_trem');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.96, -0.25), l: 3.7, a: 4.4, de: v3(0, 0.95, 1) }; }
  private xv(i: number): number { return (this.quantos === 2 ? 0.12 : 0.62) - i * 0.99; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const v of this.vagoes.splice(0)) v.o.removeFromParent();
    const teto = [f < 4 ? 5 : 6, 10, 12][n];
    const ns = mistura(Array.from({ length: teto - (n ? 1 : 0) }, (_, i) => i + (n ? 2 : 1))).slice(0, this.quantos);
    this.loco.position.x = this.xv(0) + 0.96;
    const cores = mistura(this.moldes);
    ns.forEach((q, i) => {
      const o = cores[i].clone();
      o.position.x = this.xv(i);
      const conta = n === 2 || (n === 1 && f > 5 && Math.random() < 0.6);
      const a = inteiro(1, Math.max(1, q - 1));
      const menos = n === 2 && f > 5 && Math.random() < 0.4;
      const b = inteiro(1, 4);
      const e = etiqueta(!conta || q < 2 ? String(q) : menos ? `${q + b}−${b}` : `${a}+${q - a}`, conta ? 0.36 : 0.28, 0.24);
      e.position.set(0, 0.31, 0.372);
      o.add(e);
      this.trem.add(o);
      this.vagoes.push({ n: q, o, x: this.xv(i), cheio: false });
    });
    const id = mistura(usaveis([...FRUTAS, ...DOCES, 'estrela', 'coracao', 'bola']));
    mistura(ns).forEach((q, i) => { const casa = v3((i - (this.quantos - 1) / 2) * 1.16, 0.52, 0.85); const o = this.carga(id[0], q); this.poe(o, casa.x, casa.y, casa.z); this.cresce(o, 0.4 + i * 0.1); this.cargas.push({ n: q, o, casa, pega: false }); });
    this.preso = 1.1;
    this.corre = true;
    this.m.som.fx('sineta', 0.3, 1.1);
    this.anima(1.0, (k) => { this.trem.position.x = -4.6 * (1 - macio(k)); }, () => { this.corre = false; });
  }
  /** Uma bandeja com `n` coisinhas arrumadas em fileiras de até quatro (cinco nas grandes), para contar com calma. */
  private carga(id: string, n: number): THREE.Group {
    const g = new THREE.Group();
    const o = new Obra();
    o.cor(0xc99a5a, 1, 'palha').cubo(1.04, 0.05, 0.86, 0, 0, 0, 0, 0, 0, 0.02).cor(0xb37f41, 1, 'palha').cubo(1.08, 0.11, 0.06, 0, 0, 0.43, 0, 0, 0, 0.025).cubo(1.08, 0.11, 0.06, 0, 0, -0.43, 0, 0, 0, 0.025).cubo(0.06, 0.11, 0.9, 0.52, 0, 0, 0, 0, 0, 0.025).cubo(0.06, 0.11, 0.9, -0.52, 0, 0, 0, 0, 0, 0.025);
    g.add(o.fecha());
    const cols = n <= 3 ? n : n === 4 ? 2 : n <= 9 ? 3 : 4;
    const lins = Math.ceil(n / cols);
    const t = Math.min(0.34, 0.92 / cols, 0.84 / lins);
    for (let i = 0; i < n; i++) { const l = Math.floor(i / cols); const na = l === lins - 1 ? n - l * cols : cols; const c = coisa(id, t); c.position.set(((i % cols) - (na - 1) / 2) * Math.min(0.32, 0.92 / cols), 0.05, (l - (lins - 1) / 2) * Math.min(0.3, 0.78 / lins)); g.add(c); }
    return g;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') { this.agora = this.perto(d, this.cargas, (q) => q.casa.clone().setY(0.62), 74); if (this.agora) this.m.som.fx('mole1', 0.2, 1.5); return; }
    const a = this.agora;
    if (!a) return;
    if (tipo === 'anda') { const q = this.junto(d, v3(0, 1.0, 0.2)); a.o.position.set(q.x, q.y - 0.05, q.z); return; }
    this.agora = null;
    const v = this.perto(d, this.vagoes.filter((q) => !q.cheio), (q) => v3(q.x * ESC, 0.88, TZ), 70);
    if (!v || v.n !== a.n) { if (v) this.errou(v.o); this.leva(a.o, a.casa, 0.32, 0.15); return; }
    v.cheio = true;
    this.cargas.splice(this.cargas.indexOf(a), 1);
    this.alcance = 1;
    this.preso = 0.3;
    if (this.nivel < 2 && a.n < 11) this.p.fala(`num${a.n}`);
    const s = 0.62;
    this.leva(a.o, v3(v.x * ESC, 0.76, TZ), 0.28, 0.35, () => { this.trem.attach(a.o); this.m.som.fx('cesta', 0.45, 1.1); this.pula(v.o, 0.07, 0.3); });
    this.anima(0.28, (k) => a.o.scale.setScalar(1 - (1 - s) * k));
    this.acertou(v3(v.x * ESC, 1.4, TZ));
    if (this.cargas.length || this.acabando) return;
    this.preso = 9;
    this.depois(0.7, () => { this.corre = true; this.m.som.fx('sineta', 0.35, 1.3); this.anima(1.25, (k) => { this.trem.position.x = 5.2 * k * k; }, () => { for (const c of this.trem.children.slice()) if (c !== this.loco) c.removeFromParent(); this.preso = 0; this.nova(); }); });
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    this.fumaca -= dt;
    if (this.fumaca < 0) { this.fumaca = this.corre ? 0.12 : 0.5; const x = this.trem.position.x + (this.loco.position.x + 0.46) * ESC; if (Math.abs(x) < 2.4) this.m.solta('espuma', v3(x, 1.32, TZ), 0.09, v3(this.corre ? -0.4 : 0.1, 0.55, 0), 1, 0); }
    if (this.corre) this.trem.position.y = 0.55 + Math.abs(Math.sin(this.t * 16)) * 0.012;
    this.p.olhar.set(THREE.MathUtils.clamp(0.4 + this.trem.position.x * 0.12, -0.6, 0.6), -0.45);
  }
  gesto() { const a = this.cargas[0]; const v = a && this.vagoes.find((q) => !q.cheio && q.n === a.n); return a && v ? { de: a.casa.clone().setY(0.62), ate: v3(v.x * ESC, 0.88, TZ) } : null; }
}
export const trem: Jogo = { id: 'trem', tipo: 'numeros', abre: 3, nome: 'Trenzinho dos números', foco: 40, icone: 'j_trem', cria: (p) => new Trem(p), objeto: () => { const g = locomotiva(); g.rotation.y = -0.5; const h = new THREE.Group(); h.add(g); return h; } };
