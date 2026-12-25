/** As peças da praia: coqueiro, guarda-sol, toalha, baldinho, prancha, quiosque de coco, conchas, boia e castelo. Medidas no corpo dela adulta (2 de altura). */
import * as THREE from 'three';
import { Obra, estrela } from '../festas/obra';
import { TINTA as T } from '../parque/pecas';

type P3 = [number, number, number];
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
/** Forma feita na mão; `dois` desenha os dois lados. */
function malha(p: number[], ix: number[], nm?: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  if (nm) g.setAttribute('normal', new THREE.Float32BufferAttribute(nm, 3)); else g.computeVertexNormals();
  return g;
}
const avesso = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const n = g.clone(), i = n.index!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } n.attributes.normal.array.forEach((_, k, a) => { (a as Float32Array)[k] *= -1; }); return n; };

/* ---------- coqueiro ---------- */
/** Uma folha: a nervura faz um arco e as folhinhas caem dos dois lados. */
function folhona(comp: number, cai: number, r: (a: number, b: number) => number, n = 19): THREE.BufferGeometry {
  const [p, nm, ix]: number[][] = [[], [], []];
  const em = (u: number): P3 => [0, comp * (0.42 * u - cai * u * u), comp * u * (1 - 0.16 * cai * u)];
  for (let i = 0; i < n; i++) {
    const u = 0.1 + (i / (n - 1)) * 0.9, a = em(u), b = em(Math.min(1.02, u + 1.425 / n));
    const l = comp * 0.3 * Math.sin(Math.PI * (0.16 + 0.78 * u)) ** 0.8 * r(0.88, 1.1);
    for (const s of [-1, 1]) {
      const k = p.length / 3, q = r(0.75, 1.15);
      // base larga, meio e pontinha caída
      p.push(...a, ...b, s * l * 0.56, (a[1] + b[1]) / 2 - l * 0.1 * q, b[2] + l * 0.3, s * l * 0.52, (a[1] + b[1]) / 2 - l * 0.08 * q, b[2] + l * 0.16, s * l, a[1] - l * 0.5 * q, b[2] + l * 0.52);
      for (let v = 0; v < 5; v++) nm.push(s * 0.42, 0.86, 0.28);
      const f = s > 0 ? [k, k + 1, k + 2, k, k + 2, k + 3, k + 3, k + 2, k + 4] : [k, k + 2, k + 1, k, k + 3, k + 2, k + 3, k + 4, k + 2];
      ix.push(...f);
      for (let v = 0; v < f.length; v += 3) ix.push(f[v], f[v + 2], f[v + 1]);
    }
  }
  return malha(p, ix, nm);
}
/** `det` menor faz um coqueiro mais simples, para ver de longe. */
export function coqueiro(o: Obra, x: number, z: number, alto: number, ry = 0, curva = 0.2, y = 0, det = 1): void {
  o.em(x, y, z, () => {
    const n = Math.max(5, Math.round(15 * det)), [F, V] = det < 0.4 ? [9, 5] : [13, 7], em = (u: number): P3 => [alto * curva * u * u, alto * u, 0];
    for (let i = 0; i < n; i++) {
      const [a, b] = [em(i / n), em((i + 1) / n)], r = 0.036 * alto * (1.5 - 0.72 * (i / n) + 0.75 * (1 - i / n) ** 7);
      o.cor(i % 2 ? 0xa58763 : 0x967753, 0.95, 'madeira').varia(0.05).barra([a[0], a[1] - 0.02, a[2]], b, r * 0.9, r * 1.06, 11);
    }
    const t = em(1);
    o.cor(0x7c6a3c, 0.95, 'palha').bola(alto * 0.05, t[0], t[1], t[2], 1, 1.2, 1);
    for (const [a, c] of [[0.4, 0x6f8a3a], [2.3, 0x82702f], [3.9, 0x7a9440], [5.3, 0x6f8a3a]]) o.cor(c, 0.6).bola(alto * 0.042, t[0] + Math.cos(a) * alto * 0.05, t[1] - alto * 0.045, t[2] + Math.sin(a) * alto * 0.05, 1, 1.15, 1, 0, 0, 0, 12);
    // duas rodas de folhas: as de baixo mais velhas e caídas, as de cima mais novas
    for (let i = 0; i < F; i++) {
      const novo = i > V, a = (i / (novo ? F - V - 1 : V + 1)) * 6.283 + (novo ? 0.4 : 0) + o.s(-0.12, 0.12);
      o.cor(novo ? 0x6fa043 : o.um([0x5b8c3a, 0x4f8036, 0x669243]), 0.75, 'liso', 0, 0, 0.55).varia(0.08);
      o.geo(folhona(alto * (novo ? 0.44 : 0.52) * o.s(0.92, 1.06), novo ? 0.42 : o.s(0.66, 0.86), (p, q) => o.s(p, q), Math.max(5, Math.round(19 * det))), M(t[0], t[1] + alto * 0.02, t[2], novo ? -0.3 : 0, a, 0));
    }
  }, ry);
}

/* ---------- na areia ---------- */
export function guardaSol(o: Obra, x: number, z: number, tam = 1, inclina = 0.16, c1 = T.coral, c2 = T.creme, y = 0, ry = 0): void {
  o.em(x, y, z, () => {
    o.cor(0xe9dcc3, 0.6, 'madeira').barra([0, -0.1, 0], [0, 2.5, 0], 0.034, 0.03, 10);
    const n = 8, r = 1.42;
    for (let i = 0; i < n; i++) {
      const g = new THREE.SphereGeometry(r, 5, 6, (i / n) * Math.PI * 2, (Math.PI * 2) / n, 0, 1.12);
      // a beirada faz uma barriguinha em cada gomo
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const u = (k % 6) / 5, v = Math.floor(k / 6) / 6; p.setY(k, (p.getY(k) - r) * 0.86 + 0.09 * v ** 4 * Math.sin(u * Math.PI)); }
      g.computeVertexNormals();
      const dentro = avesso(g); // antes de `geo`, que leva a própria forma para o lugar
      o.cor(i % 2 ? c2 : c1, 0.9, 'pano').geo(g, M(0, 2.56, 0)).cor(i % 2 ? 0xd9ccb2 : new THREE.Color(c1).multiplyScalar(0.72), 0.95, 'pano').geo(dentro, M(0, 2.545, 0));
    }
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; o.cor(0xd8cbb0, 0.7).barra([0, 2.1, 0], [Math.sin(a) * 0.72, 2.36, Math.cos(a) * 0.72], 0.012, 0.012, 5); }
    o.cor(T.mostarda, 0.5).bola(0.065, 0, 2.6, 0, 1, 1.2, 1).cor(0xd3b47e, 1, 'pedra').bola(0.3, 0, -0.04, 0, 1, 0.42, 1);
  }, ry, tam, 0, inclina);
}
export function toalha(o: Obra, x: number, z: number, ry = 0, tam = 1, c1 = T.turquesa, c2 = T.creme, y = 0.012): void {
  o.em(x, y, z, () => {
    const n = 9, l = 2.0 / n;
    for (let i = 0; i < n; i++) o.cor(i % 2 ? c2 : i === 4 ? T.coral : c1, 1, 'pano').cubo(1.02, 0.028, l * 1.01, 0, 0.004 * Math.sin(i * 1.7), -1 + l * (i + 0.5), 0, 0, 0, 0.006);
    for (const s of [-1, 1]) for (let i = 0; i < 17; i++) o.cor(c2, 1, 'pano').barra([-0.48 + i * 0.06, 0.014, s], [-0.48 + i * 0.06 + o.s(-0.012, 0.012), 0.008, s * 1.07], 0.009, 0.005, 4);
  }, ry, tam);
}
/** Baldinho com alça; a boca fica no alto e o zero é o fundo. Tem o mesmo tamanho das torres do castelo. */
export const BALDE = { r1: 0.185, r2: 0.25, alto: 0.4 };
export function balde(o: Obra, x = 0, y = 0, z = 0, tam = 1, cor = T.coral, alcaPe = false, cheio = false, ry = 0): void {
  const { r1, r2, alto: h } = BALDE;
  o.em(x, y, z, () => {
    o.cor(cor, 0.42).torno([[0.001, 0], [r1, 0], [r1 + 0.012, 0.02], [r2, h], [r2 + 0.026, h], [r2 + 0.026, h - 0.045], [r2 + 0.004, h - 0.05]], 0, 0, 0, 26);
    o.cor(new THREE.Color(cor).multiplyScalar(0.7), 0.6).torno([[r2 - 0.004, h], [r1 - 0.012, 0.03], [0.001, 0.028]], 0, 0, 0, 26);
    o.cor(T.creme, 0.5).torno([[r1 + 0.036, h * 0.36], [r1 + 0.047, h * 0.58]], 0, 0.003, 0, 26);
    o.cor(T.creme, 0.5); for (const s of [-1, 1]) o.bola(0.03, s * (r2 + 0.024), h - 0.03, 0, 0.7, 1, 1, 0, 0, 0, 10);
    if (alcaPe) o.aro(r2 + 0.02, 0.014, 0, h - 0.03, 0, 0, 0, 0, Math.PI, 18, 1, 0.95); else o.aro(r2 + 0.03, 0.014, 0, h - 0.03, 0, Math.PI * 0.62, 0, 0, Math.PI, 18, 1, 0.95);
    if (cheio) o.cor(0xd9b67c, 1, 'pedra').bola(r2 - 0.012, 0, h - 0.03, 0, 1, 0.34, 1, 0, 0, 0, 18);
  }, ry, tam);
}
export function pazinha(o: Obra, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, tam = 1, cor = T.mostarda): void {
  o.em(x, y, z, () => {
    const f = new THREE.Shape(); f.moveTo(-0.085, 0.1); f.lineTo(0.085, 0.1); f.quadraticCurveTo(0.1, -0.08, 0, -0.15); f.quadraticCurveTo(-0.1, -0.08, -0.085, 0.1);
    o.cor(cor, 0.45).forma(f, 0.012, 0, 0, 0, 0, 0, 0, 1, 0.012, 8).capsula(0.02, 0.3, 0, 0.25, 0.004).aro(0.052, 0.018, 0, 0.45, 0.004, 0, 0, 0, Math.PI * 2, 16);
  }, ry, tam, rx, rz);
}
/** Prancha de surfe em pé: o zero é a rabeta. */
export function prancha(o: Obra, x: number, z: number, tam = 1, ry = 0, rz = 0.1, c1 = T.creme, c2 = T.coral, y = 0): void {
  o.em(x, y, z, () => { pranchaLisa(o, c1, c2).cor(0xd3b47e, 1, 'pedra').bola(0.3, 0, -0.02, 0, 1.2, 0.36, 0.9); }, ry, tam, -0.06, rz);
}
/** Só a prancha, em pé, com a rabeta no zero. */
export function pranchaLisa(o: Obra, c1 = T.creme, c2 = T.mostarda): Obra {
  const lente = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w * 0.42, 0); s.bezierCurveTo(-w * 1.18, h * 0.35, -w * 0.92, h * 0.78, 0, h); s.bezierCurveTo(w * 0.92, h * 0.78, w * 1.18, h * 0.35, w * 0.42, 0); s.closePath(); return s; };
  o.cor(c1, 0.35).forma(lente(0.3, 2.15), 0.03, 0, 0, 0, 0, 0, 0, 1, 0.03, 16);
  o.cor(c2, 0.35).forma(lente(0.115, 1.98), 0.03, 0, 0.07, 0.006, 0, 0, 0, 1, 0.031, 14).cor(T.turquesa, 0.4).cubo(0.545, 0.13, 0.02, 0, 0.66, 0.052, 0, 0, 0, 0.008).cubo(0.52, 0.05, 0.02, 0, 0.86, 0.052, 0, 0, 0, 0.008);
  return o;
}
/** Argola de boia, em pé, listrada: ela passa por dentro. O zero é o meio. */
export function argola(o: Obra, r = 1): void {
  for (let i = 0; i < 10; i++) o.cor(i % 2 ? T.creme : T.coral, 0.45).geo(new THREE.TorusGeometry(r, 0.085 * r, 9, 5, Math.PI / 5 + 0.01), M(0, 0, 0, 0, 0, (i / 10) * 6.2832));
}
/** Uma ondinha com a crista enrolando, para o botão (olha para a frente). */
function ondinha(o: Obra): void {
  const s = new THREE.Shape();
  s.moveTo(-1, 0); s.bezierCurveTo(-0.72, 0.1, -0.5, 0.98, 0.14, 1.02); s.bezierCurveTo(0.56, 1.04, 0.78, 0.76, 0.72, 0.5); s.bezierCurveTo(0.6, 0.72, 0.36, 0.76, 0.2, 0.62); s.bezierCurveTo(-0.06, 0.38, 0.2, 0.06, 1, 0); s.closePath();
  o.cor(0x2f8f96, 0.4).forma(s, 0.42, 0, 0, 0, 0, 0, 0, 1, 0.05, 22);
  const e = (u: number): P3 => { const a = 2.75 - u * 2.95; return [0.16 + Math.cos(a) * 0.6, 0.5 + Math.sin(a) * 0.54, 0]; };
  for (let i = 0; i < 11; i++) { const [x, y] = e(i / 10); o.cor(0xf7fbf6, 0.8).bola(0.11 + 0.05 * (i / 10) + 0.02 * Math.sin(i * 2.4), x, y, 0, 1, 0.92, 2.0, 0, 0, 0, 14); }
}
/** Coco verde com a tampa cortada e o canudo. O zero é o fundo; o canudo sai para o lado dela. */
export function coco(o: Obra, x = 0, y = 0, z = 0, tam = 1, ry = 0): void {
  o.em(x, y, z, () => {
    o.cor(0x6f9a3c, 0.55).torno([[0.001, 0], [0.13, 0.012], [0.225, 0.09], [0.265, 0.21], [0.245, 0.34], [0.185, 0.43], [0.155, 0.45]], 0, 0, 0, 26);
    o.cor(0xf4ecd8, 0.8).torno([[0.158, 0.449], [0.13, 0.468], [0.1, 0.462]], 0, 0, 0, 24).cor(0xe4eedd, 0.3).tubo(0.102, 0.102, 0.012, 0, 0.44, 0, 0, 0, 0, 20);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; o.cor(0x5f8a35, 0.6).barra([Math.cos(a) * 0.236, 0.1, Math.sin(a) * 0.236], [Math.cos(a) * 0.25, 0.31, Math.sin(a) * 0.25], 0.012, 0.008, 5); }
  }, ry, tam);
}
export function quiosque(o: Obra, x: number, z: number, tam = 1, ry = 0): void {
  o.em(x, 0, z, () => {
    o.cor(0xd8b27a, 0.95, 'madeira').cubo(2.3, 0.08, 1.9, 0, 0, 0, 0, 0, 0, 0.03);
    // balcão de ripas, com tampo
    for (let i = 0; i < 9; i++) o.cor(o.um([0xc08a52, 0xb67f49, 0xc99560]), 0.85, 'madeira').cubo(0.205, 0.82, 0.07, -0.86 + i * 0.215, 0.08, 0.62, 0, 0, 0, 0.018);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) o.cor(o.um([0xc08a52, 0xb67f49]), 0.85, 'madeira').cubo(0.07, 0.82, 0.215, 0.95 * s, 0.08, 0.5 - i * 0.23, 0, 0, 0, 0.018);
    o.cor(0xe6c791, 0.7, 'madeira').cubo(2.25, 0.09, 0.5, 0, 0.9, 0.66, 0, 0, 0, 0.03).cubo(0.4, 0.09, 1.3, -0.95, 0.9, 0.05, 0, 0, 0, 0.03).cubo(0.4, 0.09, 1.3, 0.95, 0.9, 0.05, 0, 0, 0, 0.03);
    o.cor(T.turquesa, 0.6).cubo(1.98, 0.13, 0.03, 0, 0.62, 0.665, 0, 0, 0, 0.01);
    for (const a of [-0.98, 0.98]) for (const b of [-0.72, 0.72]) o.cor(0x9c6a3a, 0.9, 'madeira').barra([a, 0, b], [a * 0.98, 2.12, b * 0.98], 0.06, 0.05, 10);
    // telhado de palha em três camadas
    for (let c = 0; c < 3; c++) {
      const [r, y] = [1.86 - c * 0.52, 1.86 + c * 0.32];
      o.cor([0xc9a35c, 0xd3ae66, 0xdcb970][c], 1, 'palha').torno([[r, y - 0.05], [r - 0.05, y + 0.03], [r * 0.45, y + 0.5], [0.02, y + 0.78]], 0, 0, 0, 34).cor(0x8d6d38, 1, 'palha').torno([[0.02, y + 0.6], [r * 0.45, y + 0.36], [r, y - 0.05]], 0, 0, 0, 34);
      for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283 + o.s(-0.05, 0.05), l = o.s(0.1, 0.22); o.cor(o.um([0xc39c54, 0xd9b569, 0xb58e49]), 1, 'palha').barra([Math.cos(a) * (r - 0.06), y + 0.02, Math.sin(a) * (r - 0.06)], [Math.cos(a) * (r + 0.05), y - l, Math.sin(a) * (r + 0.05)], 0.028, 0.012, 5); }
    }
    o.cor(0xb58e49, 1, 'palha').bola(0.13, 0, 3.24, 0, 1, 1.5, 1);
    // cocos no balcão, com canudo, e um cacho no poste
    for (const [cx, cz, s] of [[-0.6, 0.72, 0.62], [-0.2, 0.68, 0.7], [0.62, 0.7, 0.66]]) { coco(o, cx, 0.99, cz, s); o.cor(o.um([T.coral, T.mostarda]), 0.5).barra([cx + 0.02, 1.2, cz], [cx + 0.1, 1.52, cz + 0.03], 0.013, 0.013, 6); }
    for (const [a, b, c] of [[-0.98, 1.72, 0.86], [-0.86, 1.6, 0.88], [-1.06, 1.58, 0.86]]) o.cor(0x7a9440, 0.6).bola(0.13, a, b, c, 1, 1.15, 1, 0, 0, 0, 14);
    o.cor(T.coral, 0.5).cubo(0.34, 0.22, 0.24, 0.2, 0.99, 0.68, 0, 0.2, 0, 0.03).cor(T.creme, 0.6).cubo(0.36, 0.05, 0.26, 0.2, 1.2, 0.68, 0, 0.2, 0, 0.02);
  }, ry, tam);
}
/** Placa de madeira com um sol e uma onda (sem letras, para quem ainda não lê). */
export function placaSol(o: Obra, x: number, z: number, tam = 1, ry = 0): void {
  o.em(x, 0, z, () => {
    for (const s of [-1, 1]) o.cor(0x8f5f35, 0.9, 'madeira').barra([0.42 * s, -0.05, 0], [0.42 * s, 1.5, 0], 0.045, 0.04, 9);
    for (let i = 0; i < 3; i++) o.cor([0xc48c52, 0xbb8249, 0xcb965d][i], 0.85, 'madeira').cubo(1.2, 0.26, 0.07, 0, 0.72 + i * 0.27, 0.03, 0, 0, 0.012 * (i - 1), 0.03);
    o.cor(T.mostarda, 0.5).tubo(0.17, 0.17, 0.03, 0, 1.23, 0.06, Math.PI / 2, 0, 0, 24);
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; o.barra([Math.cos(a) * 0.21, 1.23 + Math.sin(a) * 0.21, 0.08], [Math.cos(a) * 0.28, 1.23 + Math.sin(a) * 0.28, 0.08], 0.017, 0.012, 6); }
    for (const [y, c] of [[0.98, T.turquesa], [0.86, 0x67b7b0]] as const) o.cor(c, 0.5).fio(Array.from({ length: 13 }, (_, i) => [-0.42 + i * 0.07, y + Math.sin(i * 1.57) * 0.035, 0.08] as P3), 0.026, 36);
  }, ry, tam);
}
export function bola(o: Obra, x: number, y: number, z: number, r = 0.27): void {
  const c = [T.coral, T.creme, T.mostarda, T.creme, T.turquesa, T.creme];
  o.em(x, y, z, () => { c.forEach((k, i) => o.cor(k, 0.4).geo(new THREE.SphereGeometry(r, 6, 14, (i / 6) * 6.2832, 1.0472), M())); o.cor(T.creme, 0.4).bola(r * 0.2, 0, r * 0.93, 0, 1, 0.5, 1); }, 0.5, 1, 0.5, 0.4);
}

/* ---------- conchas ---------- */
export const CONCHAS = ['vieira', 'caracol', 'estrela'] as const;
export type Concha = (typeof CONCHAS)[number];
/** Deitada na areia, de frente para quem olha de cima. Perto de 0,3 de tamanho. */
export function concha(o: Obra, tipo: Concha, cor?: number): void {
  if (tipo === 'vieira') {
    const [p, ix]: number[][] = [[], []], [na, nr] = [36, 7];
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
      const u = (i / na) * 2 - 1, v = j / nr, a = u * 1.22, gomo = Math.abs(Math.cos(u * Math.PI * 4.5));
      const r = 0.31 * v * (1 - 0.16 * u * u) * (1 + 0.05 * gomo * v ** 3);
      p.push(Math.sin(a) * r, 0.1 * Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.2)) * (1 - 0.5 * u * u) + 0.02 * gomo * v, -Math.cos(a) * r + 0.13);
      if (i < na && j < nr) { const k = j * (na + 1) + i; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); }
    }
    const c = new THREE.Color(cor ?? 0xe59a83);
    o.cor(c, 0.5).geo(malha(p, ix), M()).cor(c.clone().lerp(new THREE.Color(0xfff2e2), 0.55), 0.5);
    for (const s of [-1, 1]) o.cubo(0.09, 0.03, 0.07, 0.055 * s, 0.02, 0.135, 0, 0.35 * s, 0, 0.014);
    return;
  }
  if (tipo === 'caracol') {
    for (let i = 0; i < 30; i++) { const k = i / 29, a = k * 14, r = 0.115 * (1 - k) ** 0.85 + 0.012; o.cor(i % 6 < 3 ? (cor ?? 0xe7bd84) : 0xf6e6cb, 0.45).bola(r, Math.cos(a) * r * 0.55 - 0.02, 0.1 + Math.sin(a) * r * 0.45, 0.13 - k * 0.34, 1, 1, 0.8, 0, 0, 0, 12); }
    o.cor(0xf3cdb4, 0.4).bola(0.075, 0.05, 0.085, 0.19, 0.75, 1, 0.7);
    return;
  }
  const c = cor ?? 0xdd8a4e;
  o.cor(c, 0.85, 'pedra').forma(estrela(5, 0.5), 0.05, 0, 0.055, 0, -Math.PI / 2, 0, 0, 0.25, 0.11, 8);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; for (const d of [0.05, 0.11, 0.17]) o.cor(0xf3c08c, 0.8).bola(0.017 - d * 0.03, Math.sin(a) * d, 0.092 - d * 0.03, -Math.cos(a) * d, 1, 0.7, 1, 0, 0, 0, 7); }
}
export const CORES_CONCHA: Record<Concha, number[]> = { vieira: [0xe59a83, 0xc88fa3, 0xe8b7a0, 0xd9a35c], caracol: [0xe0ae72, 0xb98a78, 0xd99a80], estrela: [0xdd8a4e, 0xd9705a, 0xd9a441] };

/* ---------- mar ---------- */
/** Boia de gomos, deitada; o meio é o zero. */
export const BOIA = { r: 0.66, t: 0.22 };
export function boia(o: Obra, c1 = T.coral, c2 = T.creme): void {
  for (let i = 0; i < 8; i++) o.cor(i % 2 ? c2 : c1, 0.35).geo(new THREE.TorusGeometry(BOIA.r, BOIA.t, 16, 7, Math.PI / 4 + 0.004), M(0, 0, 0, Math.PI / 2, 0, (i / 8) * Math.PI * 2));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.39; o.cor(0xe9dcc3, 0.8).barra([Math.cos(a) * 0.9, 0.02, Math.sin(a) * 0.9], [Math.cos(a + 1.57) * 0.9, 0.02, Math.sin(a + 1.57) * 0.9], 0.001, 0.001, 3); }
}
export function barquinho(o: Obra): void {
  const f = new THREE.Shape(); f.moveTo(-1, 0.42); f.quadraticCurveTo(-0.8, -0.1, -0.35, -0.12); f.lineTo(0.5, -0.12); f.quadraticCurveTo(0.95, -0.02, 1.15, 0.46); f.quadraticCurveTo(0, 0.24, -1, 0.42);
  o.cor(0xa8693a, 0.8, 'madeira').forma(f, 0.52, 0, 0, 0, 0, 0, 0, 1, 0.07, 14).cor(0xe9d7b4, 0.8, 'madeira').cubo(1.75, 0.05, 0.64, 0.04, 0.27, 0, 0, 0, 0, 0.02);
  o.cor(0x7d4f2b, 0.9, 'madeira').barra([0.05, 0.25, 0], [0.05, 2.3, 0], 0.045, 0.03, 8);
  const v = new THREE.Shape(); v.moveTo(0, 0); v.quadraticCurveTo(0.95, 0.35, 0.06, 1.62); v.closePath();
  const w = new THREE.Shape(); w.moveTo(0, 0); w.quadraticCurveTo(-0.62, 0.3, -0.05, 1.3); w.closePath();
  o.cor(0xf6ead2, 0.95, 'pano').forma(v, 0.02, 0.12, 0.55, 0, 0, -0.25, 0, 1, 0.01, 10).cor(T.coral, 0.9, 'pano').forma(w, 0.02, -0.02, 0.62, 0, 0, 0.2, 0, 1, 0.01, 10);
}
/** Potinho de protetor solar, com um solzinho. */
export function protetor(o: Obra, x = 0, y = 0, z = 0, tam = 1, rx = 0, rz = 0): void {
  o.em(x, y, z, () => {
    o.cor(0xe8a63a, 0.4).torno([[0.001, 0], [0.12, 0], [0.135, 0.03], [0.135, 0.36], [0.09, 0.42], [0.06, 0.43]], 0, 0, 0, 24, 1);
    o.cor(T.creme, 0.5).torno([[0.137, 0.09], [0.1375, 0.29]], 0, 0, 0, 24).cor(T.coral, 0.45).tubo(0.062, 0.068, 0.1, 0, 0.42, 0, 0, 0, 0, 18);
    o.cor(T.coral, 0.45).bola(0.056, 0, 0.19, 0.12, 1, 1, 0.4);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; o.bola(0.015, Math.cos(a) * 0.083, 0.19 + Math.sin(a) * 0.083, 0.133 - Math.abs(Math.cos(a)) * 0.024, 1, 1, 0.6, 0, 0, 0, 8); }
  }, 0, tam, rx, rz);
}

/* ---------- castelo ---------- */
export const AREIA = 0xd9b67c;
/** Uma torre virada do baldinho, com ameias; o zero é a base. */
export function torre(o: Obra, tam = 1, topo = true): void {
  const { r1, r2, alto: h } = BALDE;
  o.cor(AREIA, 1, 'pedra').torno([[r2 + 0.03, 0], [r2 + 0.012, 0.03], [r2, 0.05], [r1 + 0.03, h - 0.06], [r1 + 0.045, h - 0.045], [r1 + 0.045, h], [r1, h + 0.004], [0.001, h + 0.004]], 0, 0, 0, 30, tam);
  if (topo) for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; o.varia(0.03).cubo(0.085 * tam, 0.085 * tam, 0.06 * tam, Math.sin(a) * (r1 + 0.012) * tam, (h - 0.006) * tam, Math.cos(a) * (r1 + 0.012) * tam, 0, a, 0, 0.012); }
  o.cor(0xa57c49, 1, 'pedra').cubo(0.07 * tam, 0.12 * tam, 0.03, 0, 0.17 * tam, (r1 + 0.028) * tam, 0.13, 0, 0, 0.014);
}
export function bandeirinha(o: Obra, cor = T.coral): void {
  const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.24, -0.075); f.lineTo(0, -0.15); f.closePath();
  o.cor(0xe9dcc3, 0.7).barra([0, -0.04, 0], [0, 0.42, 0], 0.013, 0.011, 7).cor(cor, 0.85, 'pano', 0, 0, 0.1).forma(f, 0.008, 0.008, 0.41, 0, 0, 0, 0, 1, 0.004, 4).cor(T.mostarda, 0.4).bola(0.022, 0, 0.43, 0);
}

export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** A entrada da praia que aparece na cidade: guarda-sol, prancha, toalha e baldinho num pedaço de areia. */
export const praiaMini = (): THREE.Group => faz((o) => {
  o.cor(0xe2c591, 1, 'pedra').tubo(1.3, 1.4, 0.05, 0, 0, 0, 0, 0, 0, 40).bola(0.42, 0.75, 0.02, -0.62, 1.3, 0.35, 1).bola(0.34, -0.95, 0.02, 0.1, 1, 0.3, 1.2);
  guardaSol(o, -0.28, -0.42, 0.7, 0.14, T.coral, T.creme, 0.04, 0.3);
  toalha(o, 0.22, 0.5, 0.5, 0.52, T.turquesa, T.creme, 0.055);
  prancha(o, 0.72, -0.55, 0.78, -0.25, -0.12, T.creme, T.coral, 0.1);
  balde(o, -0.62, 0.05, 0.62, 0.62, T.mostarda, false, true, 0.6);
  pazinha(o, -0.32, 0.12, 0.86, -1.2, 0.5, 0.3, 0.6, T.turquesa);
  bola(o, 0.9, 0.2, 0.28, 0.17);
});

/** Um de cada, para a foto dos botões: [nome, peça, giro]. */
export function retratosPraia(): [string, THREE.Object3D, number][] {
  return [
    ['castelo', faz((o) => {
      for (const [x, z] of [[-0.42, 0.2], [0.42, 0.2]]) o.em(x, 0, z, () => torre(o));
      o.em(0, 0.12, -0.12, () => torre(o, 1.35)).cor(AREIA, 1, 'pedra').bola(0.85, 0, 0, 0, 1, 0.16, 0.62);
      o.em(0, 0.66, -0.12, () => bandeirinha(o), 0, 1.25).em(0, 0.14, 0.42, () => concha(o, 'vieira'), 0, 0.72, 1.1);
    }), -0.3],
    ['conchas', faz((o) => { balde(o, 0, 0, -0.1, 1.15, T.turquesa, true, true); o.em(0.05, 0.4, 0.02, () => concha(o, 'vieira'), 0.2, 0.8, 0.5).em(-0.3, 0, 0.3, () => concha(o, 'estrela'), 0.3, 0.9, 0.5).em(0.32, 0, 0.3, () => concha(o, 'caracol'), 0.8, 0.95); }), -0.25],
    ['ondas', faz((o) => boia(o)), 0.2],
    ['surfe', faz((o) => { ondinha(o); o.em(0.34, 0.1, 0.42, () => pranchaLisa(o), 0.5, 0.62, 0, -1.05); }), -0.25],
    ['p_pequena', faz((o) => ondinha(o)), -0.3],
    ['p_media', faz((o) => { ondinha(o); o.em(-0.62, 0, -0.75, () => ondinha(o), 0, 1.35); }), -0.3],
    ['p_grande', faz((o) => { ondinha(o); o.em(-0.62, 0, -0.75, () => ondinha(o), 0, 1.4).em(-1.35, 0, -1.7, () => ondinha(o), 0, 1.95); }), -0.3],
    ['p_colete', faz((o) => {
      for (const l of [-1, 1]) {
        for (let i = 0; i < 5; i++) o.cor(0xf2c14e, 0.75, 'pano').capsula(0.115, 0.34 + 0.03 * i - (i > 3 ? 0.1 : 0), 0.25 * l, 0.1 + i * 0.19, 0, 0, 0, Math.PI / 2, 1, 1, 1.25);
        o.fio([[0.36 * l, 0.84, 0.05], [0.34 * l, 1.08, 0], [0.33 * l, 0.98, -0.18]], 0.085, 14);
        for (const y of [0.28, 0.68]) o.cor(0x2c4470, 0.8).cubo(0.4, 0.075, 0.05, 0.27 * l, y, 0.13, 0, 0.18 * l, 0, 0.02);
      }
      for (const y of [0.265, 0.665]) o.cor(T.coral, 0.45).cubo(0.15, 0.11, 0.06, 0, y, 0.16, 0, 0, 0, 0.025);
    }), -0.25],
    ['p_boias', faz((o) => { for (const [x, y, r] of [[-0.33, 0, 0.35], [0.36, 0.12, -0.3]]) o.em(x, y, 0, () => { o.cor(T.coral, 0.4).aro(0.2, 0.125, 0, 0.1, 0, Math.PI / 2).cor(T.creme, 0.4).aro(0.2, 0.115, 0, 0.29, 0, Math.PI / 2); }, 0, 1, 0.42, r); }), 0],
    ['p_frasco', faz((o) => protetor(o, 0, 0, 0, 1.25)), -0.2],
    ['p_seta', faz((o) => { const s = new THREE.Shape(); s.moveTo(-0.95, 0.26); s.lineTo(0.12, 0.26); s.lineTo(0.12, 0.62); s.lineTo(1, 0); s.lineTo(0.12, -0.62); s.lineTo(0.12, -0.26); s.lineTo(-0.95, -0.26); s.closePath(); o.cor(T.mostarda, 0.5).forma(s, 0.2, 0, 0, 0, 0, 0, 0, 1, 0.07, 6); }), -0.12],
    ['p_concha', faz((o) => o.em(0, 0, 0, () => concha(o, 'vieira'), 0, 1, 0.9)), 0],
    ['p_estrelamar', faz((o) => o.em(0, 0, 0, () => concha(o, 'estrela'), 0, 1, 0.9)), 0],
    ['p_coco', faz((o) => { coco(o); o.cor(T.coral, 0.5).barra([0.02, 0.4, 0], [0.16, 0.76, 0.04], 0.02, 0.02, 8); }), -0.2],
    ['p_bandeira', faz((o) => bandeirinha(o)), -0.2],
    ['protetor', faz((o) => { protetor(o, -0.2, 0, 0, 1.25, 0, 0.06); coco(o, 0.24, 0, 0.06, 0.92); o.cor(T.coral, 0.5).barra([0.26, 0.4, 0.06], [0.4, 0.74, 0.1], 0.018, 0.018, 8); }), -0.2],
  ];
}

/* ---------- a história de Jonas ---------- */
/** Peixão bonzinho, de lado (olha para +x), com barriga clara, bochecha e sorriso. O zero é a linha da água. */
export function peixao(o: Obra): void {
  const az = 0x4f86a3, cl = 0xe9e3d0;
  const corpo = new THREE.SphereGeometry(1, 34, 24), p = corpo.attributes.position;
  // cabeça redonda na frente e o corpo afinando até o rabo
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), f = x > 0 ? 1 : 1 - 0.62 * (-x) ** 1.5; p.setXYZ(i, x * (x > 0 ? 1.15 : 1.75), p.getY(i) * 0.86 * f + (x < 0 ? 0.16 * x * x : 0), p.getZ(i) * 0.84 * f); }
  corpo.computeVertexNormals();
  o.cor(az, 0.45).geo(corpo, M(0, 0.12, 0));
  const barriga = corpo.clone().scale(0.985, 0.8, 0.96);
  o.cor(cl, 0.55).geo(barriga, M(0.035, -0.055, 0));
  for (let i = 0; i < 5; i++) o.cor(0xcfc8b2, 0.6).fio(Array.from({ length: 9 }, (_, k) => { const a = -0.9 + k * 0.225; return [0.75 - i * 0.3, -0.36 - 0.29 * Math.cos(a) + i * 0.02, 0.62 * Math.sin(a)] as P3; }), 0.012, 14);
  for (const s of [-1, 1]) {
    o.cor(0xfdfbf4, 0.25).bola(0.17, 0.72, 0.34, 0.585 * s, 1, 1.08, 0.5, 0, 0.42 * s, 0, 18).cor(0x241c1a, 0.15).bola(0.115, 0.75, 0.34, 0.65 * s, 1, 1.1, 0.5, 0, 0.42 * s, 0, 16).cor(0xffffff, 0.2).bola(0.036, 0.785, 0.4, 0.705 * s, 1, 1, 0.6, 0, 0, 0, 8);
    o.cor(0xe39a8c, 0.8).bola(0.13, 0.6, 0.02, 0.69 * s, 1, 0.72, 0.3, 0, 0.3 * s, 0, 14);
    // sorriso de orelha a orelha
    o.cor(0x2c4a5b, 0.6).fio([[1.13, -0.03, 0.12 * s], [1.0, -0.08, 0.42 * s], [0.82, -0.05, 0.62 * s], [0.71, 0.08, 0.7 * s]], 0.024, 20);
    // nadadeira
    const n = new THREE.Shape(); n.moveTo(0, 0); n.quadraticCurveTo(-0.1, -0.5, -0.62, -0.62); n.quadraticCurveTo(-0.62, -0.18, -0.34, 0.06); n.closePath();
    o.cor(0x3f7390, 0.5).forma(n, 0.04, 0.28, -0.14, 0.74 * s, 0.55 * s, 0.25 * s, 0, 1, 0.03, 10);
  }
  const r = new THREE.Shape(); r.moveTo(0, -0.06); r.quadraticCurveTo(-0.24, 0.1, -0.52, 0.62); r.quadraticCurveTo(-0.62, 0.2, -0.44, 0); r.quadraticCurveTo(-0.62, -0.2, -0.52, -0.5); r.quadraticCurveTo(-0.2, -0.24, 0, -0.06); r.closePath();
  o.cor(0x3f7390, 0.5).forma(r, 0.07, -1.6, 0.34, 0, 0, 0, 0.35, 1.25, 0.035, 12);
  const d = new THREE.Shape(); d.moveTo(-0.34, 0); d.quadraticCurveTo(-0.32, 0.32, -0.5, 0.44); d.quadraticCurveTo(0.06, 0.38, 0.24, 0); d.closePath();
  o.forma(d, 0.05, -0.28, 0.88, 0, 0, 0, -0.06, 1, 0.03, 10);
}
/** Pegadas de quem saiu do mar e seguiu pela areia. */
export function pegadas(o: Obra, n = 6): void { for (let i = 0; i < n; i++) o.cor(0xa98352, 1, 'pedra').bola(0.075, (i % 2 ? 0.11 : -0.11) + i * 0.1, 0, i * 0.3, 0.72, 0.09, 1.25, 0, -0.3, 0, 12); }
