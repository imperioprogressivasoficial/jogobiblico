/** O quintal de cada casa: a casinha dela na colina, o que se vê lá longe e o chão do lugar. */
import * as THREE from 'three';
import type { Casa } from '../dados';
import { Obra, solta3D } from '../festas/obra';
import { barquinho } from '../passeios/pecas2';
import { celeiro, cercado, feno } from '../passeios/pecas';
import { casa } from '../vila';
import { casaDoLugar, coqueiro, melhorias, vive } from './fora';
import { mora, type Lar } from './dados';

const { sin, cos, PI } = Math;
const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** A cor do chão. Neve, mar e lua já vêm pintados pelo mundo deles (mundos.ts). */
export const CHAO: Record<Lar, number> = { cidade: 0x57a52c, campo: 0x74a834, praia: 0xe9cb8c, floresta: 0x43892f, neve: 0xe6edf4, castelo: 0x5aa83a, mar: 0xdcc79a, lua: 0x9c98ae };
const COLINA: Record<Lar, number> = { cidade: 0x3f8f2c, campo: 0x5f9a2c, praia: 0xdcb974, floresta: 0x35782a, neve: 0xf2f6fa, castelo: 0x468f30, mar: 0xcdb685, lua: 0x8a86a0 };
/** Neve, fundo do mar e espaço são mundos inteiros, que já existem. */
export const MUNDO_DO_LAR: Partial<Record<Lar, 'neve' | 'mar' | 'espaco'>> = { neve: 'neve', mar: 'mar', lua: 'espaco' };

/** A casa inteira, com o que ela já ganhou. */
export function casaInteira(c: Casa): THREE.Group {
  const lar = mora(c), g = new THREE.Group(); g.add(lar === 'cidade' ? casa(c) : casaDoLugar(c)); if (c.grau) g.add(melhorias(lar, c.grau)); return g;
}
/** O mar da praia: raso clarinho na beira e azul lá no fundo. */
export function agua(largo: number, fundo: number): THREE.Mesh {
  const g = new THREE.PlaneGeometry(largo, fundo, 30, 24).rotateX(-PI / 2), p = g.attributes.position, c: number[] = [], [a, b, d] = [0x8fe0dc, 0x43b6d6, 0x2f86c4].map((x) => new THREE.Color(x)), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = 0.5 - p.getZ(i) / fundo; t.copy(a).lerp(b, Math.min(1, k * 4)).lerp(d, Math.max(0, Math.min(1, k * 1.6 - 0.2))).toArray(c, c.length); if (k < 0.03) p.setZ(i, p.getZ(i) + sin(p.getX(i) * 0.9) * 0.5); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })); m.receiveShadow = true; return m;
}
const espuma = (o: Obra, z: number, x0: number, x1: number, fase: number): void => { const pts: [number, number, number][] = []; for (let i = 0; i <= 14; i++) { const x = x0 + ((x1 - x0) * i) / 14; pts.push([x, 0.05, z + sin(x * 0.9 + fase) * 0.4]); } o.cor(0xffffff, 0.7, 'liso', 0.12).fio(pts, 0.075, 40); };
/** Uma árvore enorme de floresta: o tronco entra por cima da tela. */
const arvorona = (o: Obra, x: number, z: number, r: number, i: number): void => {
  o.em(x, 0, z, () => { o.cor([0x6d4a30, 0x7a5436, 0x624029][i % 3], 0.95, 'madeira').torno([[r * 1.7, 0], [r * 1.15, 0.5], [r, 1.6], [r * 0.86, 5], [r * 0.8, 9]], 0, 0, 0, 14); for (let k = 0; k < 5; k++) { const a = k * 1.26 + i; o.barra([sin(a) * r * 0.9, 0.6, cos(a) * r * 0.9], [sin(a) * r * 2.4, 0, cos(a) * r * 2.4], r * 0.4, r * 0.14, 8); }
    for (let k = 0; k < 7; k++) { const a = k * 2.3 + i; o.cor([0x3a7a34, 0x4c8f3e, 0x2f6a2e][k % 3], 0.95).varia(0.06).bola(1.25 + (k % 3) * 0.3, sin(a) * 1.5, 6.4 + (k % 4) * 0.75, cos(a) * 1.0, 1, 0.8, 1, 0, 0, 0, 12); } });
};
/** Lá longe. Também é o que se vê pela janela dos cômodos. */
export function longe(lar: Lar): THREE.Group {
  const g = new THREE.Group(); g.name = 'longe';
  const poe = (o: THREE.Object3D, x: number, y: number, z: number, t = 1, ry = 0): void => { o.position.set(x, y, z); o.scale.setScalar(t); o.rotation.y = ry; g.add(o); };
  if (lar === 'campo') {
    poe(faz((o) => {
      o.cor(0xe3c052, 1).bola(9, -6.4, -7.2, -22, 1.7, 1, 0.8, 0, 0, 0, 40).cor(0x86b53c, 1).bola(9, 7.6, -7.1, -23, 1.8, 1, 0.8, 0, 0, 0, 40).cor(0xa7c653, 1).bola(12, 0, -10.4, -30, 2.2, 1, 0.7, 0, 0, 0, 40);
      // fileiras do trigo e da horta, seguindo a barriga do morro
      const fila = (cx: number, cy: number, cz: number, cor: number, n: number): void => { for (let i = 0; i < n; i++) { const x = cx - 7 + (i * 14) / (n - 1), pts: [number, number, number][] = []; for (let k = 0; k <= 7; k++) { const z = cz + 7.0 - k * 1.05, u = ((x - cx) / (9 * 1.7)) ** 2 + ((z - cz) / (9 * 0.8)) ** 2; if (u < 0.97) pts.push([x, cy + 9 * Math.sqrt(1 - u) + 0.02, z]); } if (pts.length > 2) o.cor(cor, 1, 'palha').fio(pts, 0.1, 12); } };
      fila(-6.4, -7.2, -22, 0xc99a34, 15); fila(7.6, -7.1, -23, 0x5f9430, 13); feno(o, -3.4, 0, -9.6, 0.4, 1.3); feno(o, 3.9, 0, -8.8, -0.5, 1.2);
    }), 0, 0, 0);
    poe(celeiro(), 4.0, 0.9, -16.5, 1.25, -0.3); for (const l of [-1, 1]) poe(cercado(5), 3.55 * l, 0, -4.6, 1, 0.1 * -l);
  } else if (lar === 'praia') {
    const m = agua(70, 34); m.name = 'marzinho'; poe(m, 0, 0.03, -27); poe(faz((o) => { espuma(o, -10.2, -16, 16, 0); espuma(o, -11.4, -13, 11, 1.7); espuma(o, -13.2, -8, 15, 3.1); o.cor(0x7fae52, 1).bola(2.6, 7.5, -0.7, -36, 2.2, 0.7, 1, 0, 0, 0, 20).cor(0xe0c48a, 1).bola(2.8, 7.5, -1.1, -35.6, 2.3, 0.5, 1, 0, 0, 0, 20); coqueiro(o, 6.6, -34.5, 3.4, 0.2); coqueiro(o, 8.9, -34.8, 2.8, -0.15); }), 0, 0, 0);
    const b = barquinho(0xe0533f, 0xfffaf0, false); b.name = 'boia2'; poe(b, -5, 0.12, -29, 1.15, 0.5); const c = barquinho(0x3c6fd1, 0xffd45c, false); c.name = 'boia2'; poe(c, 3.2, 0.12, -34, 1.1, -0.4);
  } else if (lar === 'floresta') poe(faz((o) => { [[-4.6, -8.4, 0.62], [4.9, -8.0, 0.66], [-2.9, -13.5, 0.6], [3.2, -13, 0.62], [-7.2, -13, 0.8], [7.4, -13.2, 0.85], [-0.6, -18, 0.75], [5.6, -18.5, 0.8], [-5.4, -18.5, 0.78]].forEach(([x, z, r], i) => arvorona(o, x, z, r, i)); o.cor(0x2f6a2e, 1).bola(10, 0, -7.6, -26, 2.6, 1, 0.6, 0, 0, 0, 36); }), 0, 0, 0);
  else if (lar === 'castelo') poe(faz((o) => {
    const bloco = (x0: number, x1: number, z: number, h: number): void => { const w = x1 - x0, x = (x0 + x1) / 2; o.cor(0xb7afc6, 0.95, 'pedra').cubo(w, h, 0.7, x, 0, z, 0, 0, 0, 0.03).cor(0xd6cfe0, 0.95, 'pedra'); for (let i = 0; i < Math.round(w / 0.62); i++) o.cubo(0.36, 0.34, 0.5, x0 + 0.3 + i * 0.62, h, z + 0.1, 0, 0, 0, 0.03); for (let l = 0; l < 4; l++) for (let i = 0; i < Math.floor(w / 0.9); i++) if ((i * 7 + l * 3) % 5 < 2) o.cor(0xa59db6, 0.95, 'pedra').cubo(0.5, 0.24, 0.06, x0 + 0.5 + i * 0.9 + (l % 2) * 0.35, 0.3 + l * 0.6, z + 0.35, 0, 0, 0, 0.03); };
    bloco(-12, -4.4, -13.4, 2.7); bloco(4.4, 12, -13.4, 2.7); bloco(-4.4, 4.4, -14.4, 2.3);
    for (const [x, t] of [[-4.4, 0xd9483b], [4.4, 0x3c6fd1], [-9.4, 0x3c6fd1], [9.4, 0xd9483b]]) { o.cor(0xc4bdd0, 0.95, 'pedra').tubo(0.95, 1.08, 4.2, x, 0, -13.2, 0, 0, 0, 24).cor(0xe4deea, 0.9, 'pedra').tubo(1.12, 1.0, 0.3, x, 4.1, -13.2, 0, 0, 0, 24).cor(t, 0.8).torno([[1.08, 0], [0.6, 0.9], [0.2, 1.8], [0.001, 2.1]], x, 4.4, -13.2, 24).cor(0xe8b94a, 0.35).tubo(0.03, 0.03, 0.7, x, 6.4, -13.2, 0, 0, 0, 7).cor(t, 0.9, 'pano', 0.06, 0, 0.6).cubo(0.6, 0.34, 0.02, x + 0.32, 6.72, -13.2, 0, 0, 0, 0.004).cor(0x5a5470, 0.6).bola(0.2, x, 2.7, -12.2, 0.7, 1.5, 0.3, 0, 0, 0, 14); }
    o.cor(0x468f30, 1).bola(12, -5, -10.2, -30, 2.2, 1, 0.6, 0, 0, 0, 36).cor(0x5aa83a, 1).bola(10, 9, -7.8, -32, 2, 1, 0.6, 0, 0, 0, 36);
  }), 0, 0, 0);
  g.traverse((x) => { x.castShadow = false; x.raycast = () => {}; }); return g;
}

/** Tudo o que muda no quintal quando ela muda de casa. */
export class QuintalDoLar {
  readonly g = new THREE.Group();
  /** A colina com a casinha dela. */
  private perto: THREE.Group | null = null;
  private fundo: THREE.Group | null = null;
  private chao: THREE.MeshStandardMaterial | null = null;
  private saem: THREE.Object3D[] = [];
  private coqueiros: THREE.Object3D[] = [];
  private de = '';
  private t = 0;
  private raio = new THREE.Raycaster();
  constructor(private quintal: THREE.Group) {
    this.g.name = 'lar'; quintal.add(this.g);
    const m = quintal.children.find((x) => (x as THREE.Mesh).geometry?.type === 'RingGeometry') as THREE.Mesh | undefined; this.chao = (m?.material as THREE.MeshStandardMaterial) ?? null;
  }
  /** `veste`: só a casa, quando a cor ou a melhoria mudou. Chame com o mundo (neve, mar, espaço) desmontado. */
  monta(c: Casa): void {
    const lar = mora(c);
    if (lar !== this.de) {
      this.de = lar; if (this.fundo) { this.g.remove(this.fundo); solta3D(this.fundo); } this.fundo = longe(lar); this.g.add(this.fundo); this.chao?.color.set(CHAO[lar] === CHAO.neve || lar === 'mar' || lar === 'lua' ? CHAO.cidade : CHAO[lar]);
      this.saem.forEach((x) => { x.visible = true; }); this.saem = []; this.coqueiros.forEach((x) => { x.removeFromParent(); solta3D(x); }); this.coqueiros = [];
      if (lar === 'praia') for (const x of this.quintal.children) { const n = x.children[0]?.name ?? ''; if (/tree|pine|twisted/.test(n)) { x.children[0].visible = false; this.saem.push(x.children[0]); if (x.position.z > -8.6) { const q = faz((o) => coqueiro(o, 0, 0, 3.7, 0.14)); q.name = 'tree_coco'; q.scale.setScalar(1 / x.scale.x); q.rotation.y = x.position.x < 0 ? -x.rotation.y : PI - x.rotation.y; x.add(q); this.coqueiros.push(q); } } else if (/clover|flower|grass/.test(n)) { x.children[0].visible = false; this.saem.push(x.children[0]); } }
      // no castelo e na floresta as árvores do meio dão lugar ao que está lá atrás
      if (lar === 'castelo' || lar === 'floresta' || lar === 'campo') for (const x of this.quintal.children) if (x.position.z < -9.5 && /tree|pine/.test(x.children[0]?.name ?? '')) { x.children[0].visible = false; this.saem.push(x.children[0]); }
    }
    if (this.perto) { this.g.remove(this.perto); solta3D(this.perto); }
    const p = (this.perto = new THREE.Group()), h = casaInteira(c); p.name = 'colina';
    p.add(faz((o) => o.cor(COLINA[lar], 1).bola(4.6, 0, -2.85, -8.4, 1.25, 1, 0.8, 0, 0, 0, 40).cor(CHAO[lar], 1).tubo(1.62, 2.1, 0.42, 0, 1.24, -6.62, 0, 0, 0, 36)));
    h.position.set(0, 1.66, -6.72); h.scale.setScalar(1.06); p.add(h); this.g.add(p); this.casinha = h;
  }
  private casinha: THREE.Group | null = null;
  /** A festa e os mundos do painel usam a mesma colina: a casinha dá a vez. */
  mostra(sim: boolean): void { if (this.perto) this.perto.visible = sim; }
  get visivel(): boolean { return !!this.perto?.visible; }
  passo(dt: number): void { this.t += dt; if (this.perto?.visible && this.casinha) vive(this.casinha, this.t); this.fundo?.children.forEach((x, i) => { if (x.name === 'boia2') { x.position.y = 0.12 + sin(this.t * 1.1 + i) * 0.05; x.rotation.z = sin(this.t * 0.9 + i) * 0.04; } }); }
  toca(r: THREE.Ray): boolean { if (!this.casinha || !this.perto?.visible) return false; this.raio.ray.copy(r); return this.raio.intersectObject(this.casinha, true).length > 0; }
}
