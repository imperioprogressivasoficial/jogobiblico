/** Carteiro mirim: leve cada carta para a casa do número certo. Algumas casas perderam a plaquinha! */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, etiqueta, inteiro, mistura, v3 } from './base';

function casa(cor: number, teto: number): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.85).cubo(0.92, 0.72, 0.6, 0, 0, 0, 0, 0, 0, 0.03);
  const t = new THREE.Shape(); t.moveTo(-0.6, 0); t.lineTo(0.6, 0); t.lineTo(0, 0.46); t.closePath();
  o.cor(teto, 0.8).forma(t, 0.72, 0, 0.7, 0, 0, 0, 0, 1, 0.03).cor(0x8a5630, 0.8, 'madeira').cubo(0.26, 0.42, 0.04, -0.2, 0, 0.3, 0, 0, 0, 0.02).cor(0xf4c440, 0.4).bola(0.022, -0.11, 0.2, 0.335);
  o.cor(0xbfe6f2, 0.2).cubo(0.24, 0.22, 0.03, 0.22, 0.2, 0.3, 0, 0, 0, 0.015).cor(0xffffff, 0.8).cubo(0.26, 0.025, 0.045, 0.22, 0.3, 0.3).cubo(0.025, 0.24, 0.045, 0.22, 0.19, 0.3).cor(0xfffaf0, 0.7).tubo(0.2, 0.2, 0.03, 0, 0.9, 0.385, Math.PI / 2, 0, 0, 30);
  return o.fecha();
}
function carta(cor: number): THREE.Group { const o = new Obra(); o.cor(0xfffaf0, 0.9).cubo(0.78, 0.52, 0.04, 0, 0, 0, 0, 0, 0, 0.018).cor(cor, 0.6).barra([-0.37, 0.5, 0.025], [0, 0.27, 0.03], 0.012).barra([0.37, 0.5, 0.025], [0, 0.27, 0.03], 0.012).bola(0.055, 0, 0.27, 0.03, 1, 1, 0.4); return o.fecha(); }
interface Casa { o: THREE.Group; p: THREE.Vector3; n: number; e: THREE.Object3D & { userData: { muda(t: string): void } }; sumiu: boolean; tem: boolean }

class Correio extends Rodada {
  private casas: Casa[] = [];
  private carta: THREE.Group | null = null;
  private quer = 0;
  private fila: number[] = [];
  private pega = false;
  private readonly lugar = v3(0, 0.28, 1.5);
  constructor(p: Palco) {
    super(p, [-1.0, 0.75, 0.5], [[VIZINHOS[(p.fase + 3) % 4], 1.3, 0.55, -0.5, 0.7]], 0.82);
    const { nivel: n, fase: f } = p;
    this.total = [8, 10, 12][n] + Math.floor(f / 2);
    p.meta(0, this.total);
    this.obra((o) => {
      o.cor(0xcbb693, 1, 'pedra').cubo(3.9, 0.02, 0.62, 0, 0.005, -0.62, 0, 0, 0, 0.008).cubo(3.9, 0.02, 0.62, 0, 0.005, -2.2, 0, 0, 0, 0.008);
      o.cor(0xb67c48, 0.8, 'madeira').tubo(0.42, 0.46, 0.24, this.lugar.x, 0, this.lugar.z, 0, 0, 0, 30).cor(0xeabb80, 0.7, 'madeira').tubo(0.44, 0.44, 0.05, this.lugar.x, 0.23, this.lugar.z, 0, 0, 0, 30);
      for (const [x, z] of [[-1.75, -0.4], [1.75, -0.4], [-1.75, -2.0], [1.75, -2.0]]) { o.cor(0x4f9a3f, 0.95); for (let i = 0; i < 5; i++) o.varia(0.08).bola(0.13, x + Math.cos(i * 1.3) * 0.12, 0.12, z + Math.sin(i * 1.3) * 0.1); }
    });
    p.fala('j_correio');
    this.rua();
  }
  vista() { return { alvo: v3(0, 0.55, -0.45), l: 3.75, a: 4.9, de: v3(0, 0.85, 1) }; }
  /** Uma rua nova: seis casas numa sequência; as que perderam a placa a criança descobre pelas vizinhas. */
  private rua(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const c of this.casas.splice(0)) this.some(c.o);
    const passo = n === 0 ? 1 : n === 1 ? (f < 6 ? [1, 2][inteiro(0, 1)] : [2, 3][inteiro(0, 1)]) : [2, 3, 5, 10][inteiro(0, 3)];
    const ini = n === 0 ? inteiro(1, f < 4 ? 3 : 12) : n === 1 ? inteiro(1, 20) : passo * inteiro(1, 6);
    const some = new Set(n === 0 ? [] : mistura([1, 2, 3, 4]).slice(0, n === 1 ? 1 + (f > 5 ? 1 : 0) : 2 + (f > 6 ? 1 : 0)));
    const cores = mistura([0xf5dfae, 0xf7c4cf, 0xbfe0f2, 0xcfe8b8, 0xe0cdf2, 0xfbd9a6]), tetos = mistura(CORES6);
    for (let i = 0; i < 6; i++) {
      const p = v3(((i % 3) - 1) * 1.16, 0, i < 3 ? -2.7 : -1.12);
      const o = this.poe(casa(cores[i], tetos[i]), p.x, p.y, p.z);
      const e = etiqueta(some.has(i) ? '?' : String(ini + i * passo), 0.34, 0.28); e.position.set(0, 0.9, 0.425); o.add(e);
      this.cresce(o, i * 0.07);
      this.casas.push({ o, p, n: ini + i * passo, e: e as never, sumiu: some.has(i), tem: false });
    }
    // as casas sem placa sempre recebem carta
    const l = mistura(this.casas.map((_, i) => i)).sort((a, b) => Number(some.has(b)) - Number(some.has(a)));
    this.fila = mistura(l.slice(0, 4)).map((i) => this.casas[i].n);
    this.preso = 0.6;
    this.proxima(0.4);
  }
  private proxima(espera = 0): void {
    if (!this.fila.length) { this.preso = 9; this.depois(0.5, () => { this.preso = 0; this.rua(); }); return; }
    this.quer = this.fila.pop()!;
    const c = this.poe(carta(CORES6[inteiro(0, 5)]), this.lugar.x, this.lugar.y, this.lugar.z);
    const conta = this.nivel === 2 && this.quer > 3 && Math.random() < 0.6;
    const a = inteiro(1, Math.max(1, Math.min(9, this.quer - 1)));
    const e = etiqueta(conta ? `${this.quer - a}+${a}` : String(this.quer), 0.6, 0.26); e.position.set(0, 0.13, 0.03); c.add(e);
    c.scale.setScalar(1.05);
    this.cresce(c, espera, 0.3, 1.1);
    this.carta = c;
    this.pega = false;
  }
  private porta(c: Casa): THREE.Vector3 { return v3(c.p.x, 0.42, c.p.z + 0.4); }
  protected toca = (tipo: string, d: Dedo): void => {
    const c = this.carta;
    if (!c) return;
    if (tipo === 'desce') {
      const [x, y] = this.p.tela(this.lugar.clone().setY(0.5));
      this.pega = Math.hypot(x - d.x, y - d.y) < 80;
      if (this.pega) { this.m.som.fx('papel', 0.3, 1.2); return; }
      const h = this.perto(d, this.casas, (q) => this.porta(q), 58); if (h) this.entrega(h);
      return;
    }
    if (!this.pega) return;
    if (tipo === 'anda') { const q = this.junto(d, v3(0, 0.7, 0)); c.position.set(q.x, q.y - 0.2, q.z); return; }
    this.pega = false;
    const h = this.perto(d, this.casas, (q) => this.porta(q), 74);
    if (h) this.entrega(h); else this.leva(c, this.lugar, 0.3, 0.2);
  };
  private entrega(h: Casa): void {
    const c = this.carta!;
    if (h.n !== this.quer) { this.errou(h.o); this.leva(c, this.lugar, 0.35, 0.3); this.preso = 0.35; return; }
    this.carta = null;
    this.alcance = 1;
    this.preso = 0.35;
    this.leva(c, this.porta(h), 0.28, 0.3, () => { this.some(c, 0, 0.16); this.m.som.sino(1175); this.pula(h.o, 0.1, 0.4); if (h.sumiu) { h.sumiu = false; h.e.userData.muda(String(h.n)); } this.m.solta('coracao', v3(h.p.x, 1.3, h.p.z + 0.3), 0.13, v3(0, 0.7, 0), 1, 0); });
    this.anima(0.28, (k) => c.scale.setScalar(1.1 - 0.55 * k));
    this.acertou(v3(h.p.x, 1.45, h.p.z + 0.3));
    if (!this.acabando) this.depois(0.4, () => this.proxima());
  }
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); if (this.carta && !this.pega) this.carta.rotation.z = Math.sin(this.t * 3) * 0.04; this.p.olhar.set(0.3, 0.1); }
  gesto() { const h = this.carta && this.casas.find((q) => q.n === this.quer); return h ? { de: this.lugar.clone().setY(0.5), ate: this.porta(h) } : null; }
}
export const correio: Jogo = { id: 'correio', tipo: 'numeros', abre: 6, nome: 'Carteiro mirim', foco: 55, icone: 'j_correio', cria: (p) => new Correio(p), objeto: () => { const g = carta(0xe2574b); g.rotation.z = 0.12; const h = new THREE.Group(); h.add(g); return h; } };
