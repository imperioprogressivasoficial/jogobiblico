/** A lataria dos carros da loja: uma casca lisa e redonda, feita de fatias de trás para a frente. Os buracos (banco, caçamba) já saem na própria forma. */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { economia } from '../festas/obra';

type Ponto = [z: number, valor: number];
/** Curva que passa pelos pontos sem dar barriga no caminho. */
function curva(p: Ponto[]): (z: number) => number {
  const n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i])));
  return (z) => {
    if (z <= p[0][0]) return p[0][1];
    if (z >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    while (z > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (z - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
export interface Buraco { de: number; ate: number; /** Meia largura. */ w: number; /** Altura do fundo. */ y: number }
export interface Casco {
  /** De onde até onde vai, em z. */ de: number; ate: number;
  /** Meia largura no meio da porta e lá em cima. */ w: Ponto[]; cima: Ponto[];
  /** Altura de baixo e de cima. */ b: Ponto[]; t: Ponto[];
  /** Quina de baixo e de cima. */ rb: number; rt: number;
  /** O teto do capô é um pouco abaulado. */ coroa: number;
  /** Quanto as pontas são redondas: 2 é bola, 8 é caixa. */ ponta: number; alto?: number;
  buracos: Buraco[];
}
const ARCO = [0, 0.25, 0.5, 0.75, 1].map((k) => (k * Math.PI) / 2);

/** Devolve a lataria e, em separado, a parte de outra cor (`outra` diz quais pedaços são). */
export function casco(c: Casco, outra?: (x: number, y: number, z: number, cima: boolean) => boolean): { um: THREE.BufferGeometry; dois: THREE.BufferGeometry | null; topo(x: number, z: number): number; lado(y: number, z: number): number } {
  const w = curva(c.w), cima = curva(c.cima), b = curva(c.b), t = curva(c.t), meio = (c.de + c.ate) / 2, L = (c.ate - c.de) / 2;
  const fecha = (z: number, e: number) => Math.max(0, 1 - Math.abs((z - meio) / L) ** e) ** (1 / e);
  // mais fatias nas pontas redondas e na beirada dos buracos
  const zs: number[] = [], n = economia.leve ? 14 : 26, pontas = economia.leve ? [0.004, 0.03, 0.09] : [0.002, 0.012, 0.035, 0.075, 0.13];
  for (let i = 0; i <= n; i++) zs.push(meio + L * 0.86 * (-1 + (2 * i) / n));
  for (const p of pontas) zs.push(c.de + L * p, c.ate - L * p);
  const beira = 0.022;
  for (const q of c.buracos) zs.push(q.de, q.de + beira, q.de + beira * 1.6, q.ate - beira * 1.6, q.ate - beira, q.ate);
  zs.sort((p, q) => p - q);
  const fatias = zs.filter((z, i) => i === 0 || z - zs[i - 1] > 1e-4);
  const secao = (z: number): [number, number][] => {
    const f = fecha(z, c.ponta), g = fecha(z, c.alto ?? c.ponta), B = b(z), T = t(z), mY = B + (T - B) * 0.45, y0 = mY + (B - mY) * g, y1 = mY + (T - mY) * g;
    const W = w(z) * f, C = Math.min(cima(z), w(z)) * f, h = y1 - y0, rb = Math.min(c.rb, h * 0.48, W * 0.8), rt = Math.min(c.rt, h * 0.48, C * 0.8);
    const l: [number, number][] = [[0, y0], [Math.max(0, W * 0.55 - rb * 0.55), y0]];
    for (const a of ARCO) l.push([W - rb + Math.sin(a) * rb, y0 + rb - Math.cos(a) * rb]);
    l.push([W + (C - W) * 0.25, y0 + rb + (h - rb - rt) * 0.5]);
    for (const a of ARCO) l.push([C - rt + Math.cos(a) * rt, y1 - rt + Math.sin(a) * rt]);
    const ab = (x: number) => y1 + c.coroa * f * (1 - (x / Math.max(1e-4, C - rt)) ** 2);
    const q = c.buracos.find((q) => z > q.de - 1e-5 && z < q.ate + 1e-5), dentro = q ? Math.min(1, (z - q.de) / beira, (q.ate - z) / beira) : 0;
    const wi = q ? Math.min(q.w, C - rt - 0.004) : (C - rt) * 0.8, fundo = q ? q.y : 0, desce = (y: number) => (q && dentro > 0.99 ? fundo : y);
    l.push([wi + 0.012, ab(wi + 0.012)], [wi, desce(ab(wi) - 0.012 * dentro)], [wi - 0.02 * (q ? 1 : 0.5), desce(ab(wi - 0.02) - 0.02 * dentro)], [wi * 0.5, desce(ab(wi * 0.5))], [0, desce(ab(0))]);
    // a parede do buraco desce reta: a fatia da beirada fica em cima e a seguinte já está no fundo
    return l;
  };
  const S = fatias.map(secao), m = S[0].length, partes: [number[], number[]] = [[], []];
  const poe = (alvo: number[], p: THREE.Vector3Tuple[]) => { for (const q of p) alvo.push(...q); };
  for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k + 1 < m; k++) for (const l of [1, -1]) {
    const P = (a: number, j: number): THREE.Vector3Tuple => [S[a][j][0] * l, S[a][j][1], fatias[a]];
    const [p, q, r, s] = [P(i, k), P(i, k + 1), P(i + 1, k + 1), P(i + 1, k)];
    const cx = Math.abs(p[0] + r[0]) / 2, cy = (p[1] + r[1]) / 2, cz = (p[2] + r[2]) / 2, alvo = partes[outra?.(cx, cy, cz, k >= 13) ? 1 : 0];
    if (l > 0) poe(alvo, [p, q, r, p, r, s]); else poe(alvo, [p, r, q, p, s, r]);
  }
  // as tampas das duas pontas
  for (const [i, s] of [[0, 1], [S.length - 1, -1]] as const) for (let k = 0; k + 1 < m; k++) for (const l of [1, -1]) {
    const z = fatias[i], my = (S[i][0][1] + S[i][m - 1][1]) / 2, A: THREE.Vector3Tuple = [S[i][k][0] * l, S[i][k][1], z], B2: THREE.Vector3Tuple = [S[i][k + 1][0] * l, S[i][k + 1][1], z], C: THREE.Vector3Tuple = [0, my, z];
    poe(partes[0], l * s > 0 ? [A, C, B2] : [A, B2, C]);
  }
  const monta = (v: number[]) => (v.length ? alisa(v) : null);
  const topo = (x: number, z: number) => { const s = secao(z), cr = cima(z) * fecha(z, c.ponta) - c.rt; return s[12][1] + c.coroa * Math.max(0, 1 - (x / Math.max(0.01, cr)) ** 2); };
  const lado = (y: number, z: number) => { const s = secao(z); for (let k = 2; k < 12; k++) if (s[k + 1][1] >= y) { const [a, d] = [s[k], s[k + 1]], q = (y - a[1]) / Math.max(1e-5, d[1] - a[1]); return a[0] + (d[0] - a[0]) * Math.max(0, q); } return s[12][0]; };
  return { um: monta(partes[0])!, dois: monta(partes[1]), topo, lado };
}

const QUINA = Math.cos(0.72);
/** Liga as faces que quase se alinham e deixa a dobra forte bem marcada. Cada ponto repetido vira um só. */
function alisa(v: number[]): THREE.BufferGeometry {
  const n = v.length / 9, faces: THREE.Vector3[] = [], area: THREE.Vector3[] = [], donos = new Map<string, number[]>(), chaves: string[] = [], ficam: number[] = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    a.fromArray(v, i * 9); b.fromArray(v, i * 9 + 3); c.fromArray(v, i * 9 + 6);
    const q = b.clone().sub(a).cross(c.clone().sub(a));
    area.push(q); faces.push(q.clone().normalize());
    for (let k = 0; k < 3; k++) { const h = `${Math.round(v[i * 9 + k * 3] * 5e3)},${Math.round(v[i * 9 + k * 3 + 1] * 5e3)},${Math.round(v[i * 9 + k * 3 + 2] * 5e3)}`; chaves.push(h); if (q.lengthSq() > 1e-14) (donos.get(h) ?? donos.set(h, []).get(h)!).push(i); }
    if (q.lengthSq() > 1e-14) ficam.push(i);
  }
  const pos = new Float32Array(ficam.length * 9), nor = new Float32Array(ficam.length * 9), s = new THREE.Vector3();
  ficam.forEach((i, j) => { for (let k = 0; k < 3; k++) {
    s.set(0, 0, 0);
    for (const o of donos.get(chaves[i * 3 + k])!) if (faces[o].dot(faces[i]) > QUINA) s.add(area[o]);
    s.normalize();
    for (let e = 0; e < 3; e++) { pos[j * 9 + k * 3 + e] = v[i * 9 + k * 3 + e]; nor[j * 9 + k * 3 + e] = s.getComponent(e); }
  } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return mergeVertices(g, 1e-4);
}
/** Junta peças soltas da mesma cor da lataria (para-lama, porta, asinha). */
export const solda = (l: (THREE.BufferGeometry | null | undefined)[]): THREE.BufferGeometry | null => {
  const q = l.filter((g): g is THREE.BufferGeometry => !!g).map((g) => { const r = g.index ? g : mergeVertices(g); for (const k of Object.keys(r.attributes)) if (k !== 'position' && k !== 'normal') r.deleteAttribute(k); return r; });
  return q.length ? mergeGeometries(q) : null;
};
