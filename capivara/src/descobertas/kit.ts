/** Ferramentas para modelar as descobertas. As coleções (colecoes/*.ts) chegam depois, em arquivos separados: elas não importam nada do jogo, recebem tudo daqui. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';

export type P2 = [number, number];
/** [nome, curiosidade, …o que o modelo da coleção precisa saber]. */
export type Item = [nome: string, fato: string, ...resto: any[]];
/** Monta o item `p` (sem o nome e a curiosidade) com mais ou menos um metro, de frente para nós. */
export interface Colecao { l: Item[]; f(k: Kit, p: any[], i: number): void }
export type Capitulo = Record<string, Colecao>;

export class Kit {
  constructor(readonly o: Obra) {}
  /** Contorno fechado: reto, ou macio passando pelos pontos. */
  pts(p: P2[], macio = true): THREE.Shape {
    const s = new THREE.Shape();
    if (macio) s.setFromPoints(new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(p.length * 4).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y)));
    else s.setFromPoints(p.map(([x, y]) => new THREE.Vector2(x, y)));
    return s;
  }
  estrela(n = 5, R = 0.5, r = 0.22, gira = 0): THREE.Shape { return this.pts(Array.from({ length: n * 2 }, (_, i): P2 => { const a = Math.PI / 2 + gira + (i * Math.PI) / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }), false); }
  disco(r: number, ry = r): THREE.Shape { return new THREE.Shape().absellipse(0, 0, r, ry, 0, Math.PI * 2, false, 0) as THREE.Shape; }
  /** Folha ou pétala em pé, com a base em (0, 0). */
  fuso(l: number, h: number, meio = 0.5): THREE.Shape { return this.pts([[0, 0], [l * 0.42, h * meio * 0.55], [l / 2, h * meio], [l * 0.32, h * (0.5 + meio / 2)], [0, h], [-l * 0.32, h * (0.5 + meio / 2)], [-l / 2, h * meio], [-l * 0.42, h * meio * 0.55]]); }
  coracao(t = 0.5): THREE.Shape { const s = new THREE.Shape(); s.moveTo(0, -t * 0.85); s.bezierCurveTo(-t * 1.5, 0.1 * t, -t * 0.95, t * 1.05, 0, t * 0.45); s.bezierCurveTo(t * 0.95, t * 1.05, t * 1.5, 0.1 * t, 0, -t * 0.85); return s; }
  ret(w: number, h: number): THREE.Shape { return this.pts([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], false); }
  olho(x: number, y: number, z: number, r = 0.05): this { this.o.cor(0x1d1512, 0.2).bola(r, x, y, z).cor(0xffffff, 0.3, 'liso', 0.5).bola(r * 0.36, x + r * 0.3 * (Math.sign(x) || 1) * -1, y + r * 0.42, z + r * 0.72); return this; }
  /** Dois olhos, um de cada lado. */
  olhos(x: number, y: number, z: number, r = 0.05): this { return this.olho(x, y, z, r).olho(-x, y, z, r); }
  /** Bola de faixas deitadas (planetas, bolas): as cores vão de baixo para cima. */
  faixas(r: number, cores: number[], asp = 0.8, sy = 1, x = 0, y = 0, z = 0, rx = 0, rz = 0): this {
    const n = cores.length, m = Math.max(2, Math.ceil(16 / n));
    cores.forEach((c, i) => { const p: P2[] = []; for (let j = 0; j <= m; j++) { const a = ((i + j / m) / n) * Math.PI; p.push([Math.max(0.0001, Math.sin(a) * r), -Math.cos(a) * r * sy]); } this.o.cor(c, asp).torno(p, x, y, z, 30, 1, rx, 0, rz); });
    return this;
  }
  /** Um disco de frente para nós (medalha, prato em pé, plaquinha). */
  placa(r: number, cor: number, z = 0, esp = 0.08, asp = 0.7): this { this.o.cor(cor, asp).tubo(r, r, esp, 0, 0, z - esp / 2, Math.PI / 2, 0, 0, 40); return this; }
  mistura(a: number, b: number, k: number): number { return new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(); }
  claro(c: number, k = 0.35): number { return this.mistura(c, 0xffffff, k); }
  escuro(c: number, k = 0.3): number { return this.mistura(c, 0x1b1010, k); }
}
/** Monta um item já do tamanho certo: cabe numa bola de raio 1/2, com o meio em (0, 0, 0). */
export function monta(c: Colecao, i: number): THREE.Group {
  const o = new Obra(); c.f(new Kit(o), c.l[i].slice(2), i);
  const g = o.fecha(), b = new THREE.Box3().setFromObject(g), t = b.getSize(new THREE.Vector3()), m = b.getCenter(new THREE.Vector3()), k = 1 / Math.max(t.x, t.y, t.z * 0.8);
  g.position.copy(m).multiplyScalar(-k); g.scale.setScalar(k);
  return new THREE.Group().add(g);
}
