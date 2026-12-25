/** Alguém passando no céu em cada festa: estrela no Ano Novo, pombinha na Páscoa, passarinhos nas Mães, balão no São João e nas Crianças, aviãozinho nos Pais. No Natal quem passa é o Papai Noel. */
import * as THREE from 'three';
import { balaoCesto } from './conjuntos';
import { Obra, coracao, estrela, laco, pisca, solta3D } from './obra';
import { bandeirinha, coracaozinho, folha, varal, type P3 } from './pecas';
import type { Festa } from './temas';

/** Um pouquinho de luz própria, para não sumir no céu da noite. */
const L = 0.14;
export type Mexe = (t: number, contente: number) => void;
export interface Peca { mexe?: Mexe; /** meia largura e meia altura */ l: number; a: number; dur: number; balanca: number }

export const peca = (f: (o: Obra) => void) => { const o = new Obra(); f(o); const g = o.fecha(); g.traverse((m) => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; }); return g; };

/** Passarinho de lado, voando para a direita. Devolve o bater das asas. */
export function ave(pai: THREE.Group, x: number, y: number, t: number, cor: number, barriga: number, bico: number, enfeite?: (o: Obra) => void): Mexe {
  const g = new THREE.Group();
  g.position.set(x, y, 0);
  g.scale.setScalar(t);
  g.add(peca((o) => {
    o.cor(cor, 0.85, 'pano', L).bola(0.34, 0, 0, 0, 1.45, 0.92, 0.9, 0, 0, 0.12, 28).bola(0.25, 0.46, 0.27, 0, 1.02, 1, 0.98, 0, 0, 0, 24).barra([0.2, 0.06, 0], [0.42, 0.22, 0], 0.27, 0.23, 20);
    o.cor(barriga, 0.9, 'pano', L).bola(0.29, 0.08, -0.07, 0, 1.4, 0.86, 0.86, 0, 0, 0.14, 24);
    // rabinho em leque
    for (let i = -2; i <= 2; i++) o.cor(cor, 0.85, 'pano', L).varia(0.05).bola(0.3, -0.66, 0.03 + Math.abs(i) * 0.008, i * 0.075, 1.15, 0.12, 0.3, 0, i * 0.2, -0.1, 14);
    o.cor(bico, 0.5, 'liso', L).em(0.68, 0.25, 0, () => o.tubo(0.004, 0.062, 0.17, 0, 0, 0, 0, 0, 0, 12), 0, 1, 0, -Math.PI / 2 - 0.12);
    for (const l of [1, -1]) {
      o.cor(0x1b0f0c, 0.12).bola(0.044, 0.57, 0.33, 0.185 * l, 0.8, 1.15, 0.7).cor(0xffffff, 0.3, 'liso', 0.7).bola(0.015, 0.592, 0.352, 0.21 * l);
      o.cor(0xf4a3a0, 0.9, 'pano', L).bola(0.055, 0.55, 0.225, 0.2 * l, 1.1, 0.7, 0.4);
    }
    enfeite?.(o);
  }));
  const asas = [1, -1].map((l) => {
    const p = new THREE.Group();
    p.position.set(0.02, 0.17, 0.2 * l);
    // penas compridas, uma por cima da outra
    p.add(peca((o) => {
      o.cor(cor, 0.85, 'pano', L).bola(0.27, 0.02, 0, 0.17 * l, 1.05, 0.2, 1.1);
      for (let i = 0; i < 6; i++) o.varia(0.05).bola(0.34, 0.1 - i * 0.085, -0.01 - i * 0.004, (0.62 - i * 0.075) * l, 0.34, 0.09, 1.25, 0, -0.16 * l - i * 0.17 * l, 0, 12);
    }));
    g.add(p);
    return p;
  });
  pai.add(g);
  const f = x * 2;
  return (q, c) => { const b = Math.sin(q * (7 + c * 4) + f); asas.forEach((p, i) => { p.rotation.x = (i ? 1 : -1) * (0.22 + b * 0.72); }); g.position.y = y - b * 0.045 * t; };
}

const MONTA: Record<Exclude<Festa, 'natal'>, (g: THREE.Group) => Peca> = {
  // a estrela do ano que chega, com o rastro dourado
  anonovo: (g) => {
    const s = new THREE.Group();
    s.position.x = 1.5;
    s.add(peca((o) => {
      o.cor(0xf2b233, 0.3, 'liso', 0.16).forma(estrela(5, 0.52), 0.24, 0, 0, 0, 0, 0, 0, 0.62, 0.14, 4).cor(0xffe7a6, 0.35, 'liso', 0.2).forma(estrela(5, 0.52), 0.3, 0, 0, 0, 0, 0, 0, 0.3, 0.1, 4);
      o.halo(0, 0, -0.3, 0xffd870, 2.3, 0, 0.3);
    }));
    g.add(s, peca((o) => {
      [0xffc83c, 0xfff0c0, 0x9fc0ff].forEach((c, i) => { const d = (i - 1) * 0.2; o.cor(c, 0.4, 'pano', 0.12).fio([[1.2, d, 0], [0.5, d * 1.3 + 0.08, 0], [-0.3, d * 1.5 - 0.05, 0.05], [-1.1, d * 1.8 + 0.07, 0], [-1.9 + i * 0.2, d * 2 - 0.04, 0]], 0.04 - i * 0.006, 40); });
      for (let i = 0; i < 22; i++) { const q = i / 21, a = i * 2.4; o.halo(1.1 - q * 3.6, Math.sin(a) * (0.12 + q * 0.5), Math.cos(a) * 0.25, [0xffdf8a, 0xffffff, 0xbcd2ff][i % 3], (0.5 - q * 0.3) * (0.5 + o.s(0, 0.7)), 0.05 + o.s(0, 0.9), 0.4 * (1 - q * 0.6)); }
      for (let i = 0; i < 7; i++) o.cor(i % 2 ? 0xf2b233 : 0xfff0c0, 0.3, 'liso', 0.18).forma(estrela(5, 0.5), 0.2, 0.55 - i * 0.44, Math.sin(i * 2.1) * (0.2 + i * 0.05), 0.12, 0, 0, i, 0.11, 0.08, 3);
    }));
    return { l: 2.3, a: 0.75, dur: 7, balanca: 0.03, mexe: (t, c) => { s.rotation.z = Math.sin(t * 1.4) * 0.22; s.scale.setScalar(1 + Math.sin(t * 3) * 0.035 + (c > 0 ? 0.16 : 0)); } };
  },
  // a pombinha da paz, com o raminho de oliveira
  pascoa: (g) => {
    const bate = ave(g, 0, 0, 1, 0xfffaf0, 0xffffff, 0xf0a052, (o) => {
      o.cor(0x7a5a34, 0.8).fio([[0.8, 0.22, 0], [0.92, 0.14, 0.02], [1.04, 0.0, 0.03], [1.08, -0.16, 0.03]], 0.014, 14);
      for (const [x, y, r] of [[0.86, 0.18, -1.9], [0.93, 0.13, 0.2], [0.98, 0.07, -2.2], [1.04, 0.0, 0.1], [1.06, -0.08, -2.4], [1.08, -0.15, -3]] as const) folha(o, x, y, 0.03, 0.21, r);
    });
    g.add(peca((o) => { for (let i = 0; i < 14; i++) { const q = i / 13; o.halo(-0.9 - q * 1.5, Math.sin(i * 2.4) * (0.1 + q * 0.2), 0, 0xfff3c4, 0.42 - q * 0.25, 0.05 + o.s(0, 0.9), 0.4 * (1 - q * 0.7)); } }));
    return { l: 1.15, a: 0.8, dur: 8, balanca: 0.09, mexe: bate };
  },
  // dois passarinhos carregando um varal de corações
  maes: (g) => {
    const m = [ave(g, 1.35, 0.35, 0.82, 0x7fb8e6, 0xfff4e4, 0xf0a052), ave(g, -1.35, 0.35, 0.82, 0xf59ab0, 0xfff4e4, 0xf0a052)];
    const pontas: P3[] = [[-1.25, 0.08, 0.1], [0, -0.32, 0.12], [1.25, 0.08, 0.1]];
    g.add(peca((o) => { varal(o, pontas, 0.02, 7, 0xb8536b, (i) => coracaozinho(o, 0, -0.17, 0, i === 3 ? 0.24 : 0.17, [0xe25b78, 0xfff1ea, 0xf49ab0][i % 3])); for (const x of [-1.25, 1.25]) laco(o, x, 0.09, 0.14, 0.12, 0xe25b78); }));
    return { l: 2.0, a: 0.7, dur: 9, balanca: 0.05, mexe: (t, c) => m.forEach((f) => f(t, c)) };
  },
  saojoao: (g) => {
    g.add(peca((o) => o.em(0, -1.22, 0, () => {
      balaoCesto(o, 1, [0xd9483b, 0xf6c23c, 0xe07a2c, 0xfff0cf, 0x3f7fc0, 0xf6c23c]);
      o.halo(0, 0.75, 0.3, 0xffb14d, 1.7, 0.3, 0.55).aquece(0, 0.9, 0, 1.1, 0.34);
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) o.em(l * (0.22 + i * 0.09), 0.3 - i * 0.02, 0.24, () => bandeirinha(o, [0xd9483b, 0xf6c23c, 0x3f7fc0][i], 0.09));
      pisca(o, [[-0.68, 1.62, 0.2], [0, 1.45, 0.7], [0.68, 1.62, 0.2]], 0.06, 9, [0xffd77a, 0xff9a5a], 0.035, 0x8a5a2e, 0.9);
    })));
    return { l: 0.8, a: 1.25, dur: 13, balanca: 0.1 };
  },
  // aviãozinho com a faixa de corações
  pais: (g) => {
    const h = new THREE.Group();
    h.position.set(1.98, 0, 0);
    h.add(peca((o) => { o.cor(0xf3c04a, 0.35, 'liso', L).bola(0.1, 0.03, 0, 0, 1.3, 1, 1); o.cor(0x8a5a2e, 0.6, 'madeira', L); for (const s of [0, Math.PI]) o.em(0, 0, 0, () => o.bola(0.3, 0, 0.3, 0, 0.13, 1, 0.3), 0, 1, s); }));
    g.add(h, peca((o) => {
      const [A, C, O] = [0xd9483b, 0xfff1d6, 0x3f78b8];
      o.cor(A, 0.4, 'liso', L).em(0.9, 0, 0, () => o.torno([[0.001, -1.35], [0.09, -1.32], [0.2, -0.7], [0.32, 0.1], [0.36, 0.55], [0.33, 0.9], [0.24, 1.02], [0.001, 1.04]], 0, 0, 0, 28), 0, 1, 0, -Math.PI / 2);
      o.cor(C, 0.45, 'liso', L).em(1.55, 0, 0, () => o.aro(0.345, 0.035, 0, 0, 0, 0, Math.PI / 2));
      o.cor(O, 0.45, 'liso', L).cubo(0.62, 0.07, 2.3, 1.12, -0.1, 0, 0, 0, 0, 0.03).cor(C, 0.45, 'liso', L).cubo(0.63, 0.075, 0.3, 1.12, -0.102, 0.92, 0, 0, 0, 0.03).cubo(0.63, 0.075, 0.3, 1.12, -0.102, -0.92, 0, 0, 0, 0.03);
      o.cor(O, 0.45, 'liso', L).cubo(0.34, 0.05, 0.95, -0.26, 0.06, 0, 0, 0, 0, 0.02).em(-0.3, 0.05, 0, () => o.cubo(0.34, 0.46, 0.06, 0, 0, 0, 0, 0, 0.32, 0.03));
      o.cor(0xbfe3f5, 0.12, 'liso', 0.2).bola(0.24, 1.05, 0.3, 0, 1.15, 0.85, 0.85, 0, 0, 0, 22).cor(C, 0.45, 'liso', L).aro(0.235, 0.03, 1.05, 0.29, 0, Math.PI / 2, 0, 0, Math.PI * 2, 28, 1.15, 0.9, 1);
      coracaozinho(o, 0.5, 0.0, 0.3, 0.13, C, 0, -0.14);
      for (const l of [1, -1]) o.cor(0x5a3a22, 0.7).barra([1.3, -0.3, 0.2 * l], [1.34, -0.5, 0.26 * l], 0.022).bola(0.11, 1.34, -0.54, 0.27 * l, 1, 1, 0.55);
      // a faixa
      varal(o, [[-0.45, 0.0, 0], [-1.3, -0.04, 0], [-2.3, 0.02, 0]], 0.05, 6, 0x8a6a48, (i) => (i % 2 ? coracaozinho(o, 0, -0.15, 0, 0.15, [A, O, 0xe39a3c][(i >> 1) % 3]) : bandeirinha(o, [C, 0x8fbde6, 0xf3c777][(i >> 1) % 3], 0.2, false)));
    }));
    return { l: 2.35, a: 0.65, dur: 8.5, balanca: 0.07, mexe: (t) => { h.rotation.x = t * 17; } };
  },
  criancas: (g) => {
    g.add(peca((o) => o.em(0, -1.22, 0, () => { balaoCesto(o, 1); for (const l of [-1, 1]) laco(o, l * 0.12, 0.34, 0.25, 0.12, 0xf6c23c); o.cor(0xe8574a, 0.5, 'liso', 0.05).forma(coracao(), 0.05, 0, 0.14, 0.21, 0, 0, 0, 0.09, 0.02, 6); })));
    return { l: 0.8, a: 1.25, dur: 13, balanca: 0.1 };
  },
};

export class Passante {
  readonly g = new THREE.Group();
  /** De 0 a 1 enquanto passa; -1 parado. */
  private k = -1;
  private t = 0;
  private contente = 0;
  private alto = 0.5;
  private tam = 1;
  private p: Peca;
  constructor(festa: Exclude<Festa, 'natal'> | ((g: THREE.Group) => Peca), private faisca: (p: THREE.Vector3) => void) {
    this.p = (typeof festa === 'function' ? festa : MONTA[festa])(this.g);
    this.g.visible = false;
    this.g.name = 'passante';
  }
  get passando(): boolean { return this.k >= 0; }
  sai(alto: number, tam = 1): void { this.k = 0; this.alto = alto; this.tam = tam; this.contente = 0; }
  para(): void { this.k = -1; this.g.visible = false; }
  solta(): void { solta3D(this.g); }
  toca(raio: THREE.Ray): boolean {
    if (!this.passando) return false;
    const { position: c, scale: { x: r } } = this.g;
    const d = raio.closestPointToPoint(c, new THREE.Vector3()).sub(c);
    if (Math.abs(d.y) > (this.p.a + 0.25) * r || Math.hypot(d.x, d.z) > (this.p.l + 0.25) * r) return false;
    this.contente = 2.4;
    return true;
  }
  passo(dt: number, cam: THREE.PerspectiveCamera): void {
    if (this.k < 0) return;
    const { g, p } = this;
    // quando a criança toca, ele dá uma paradinha para agradecer
    this.contente = Math.max(0, this.contente - dt);
    this.t += dt;
    this.k += (dt / p.dur) * (this.contente ? 0.45 : 1);
    if (this.k >= 1) { this.para(); return; }
    const D = 6.4, meia = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * D, largo = meia * cam.aspect;
    const s = Math.min(0.62, (largo * 0.82) / p.l, (meia * 0.24) / p.a) * this.tam;
    const u = this.k * 2 - 1;
    g.position.set((0.62 * u + 0.38 * u ** 3) * (largo + (p.l + 0.3) * s), meia * (this.alto + 0.05 * u) + Math.sin(this.t * 1.5) * p.balanca + (this.contente ? Math.abs(Math.sin(this.t * 7)) * 0.08 : 0), -D).applyMatrix4(cam.matrixWorld);
    g.scale.setScalar(s);
    g.rotation.set(0, 0.2, Math.sin(this.t * 1.5 + 0.8) * 0.05);
    p.mexe?.(this.t, this.contente ? 1 : 0);
    g.visible = true;
    if (Math.random() < dt * 3) this.faisca(g.position.clone().add(new THREE.Vector3(-p.l * s * (0.7 + Math.random() * 0.4), 0, 0.1)));
  }
}
