import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/* Ferramentas para modelar as roupinhas em 3D, medidas no corpo dela (adulta, parada). */
export type P3 = [number, number, number];
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, sqrt, abs, max, min } = Math;
export const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
export const liso = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Distância (mm) do meio da cabeça (0, 1.42, -.04) até a pele: linhas de -30 a 90 graus de altura, colunas de 0 (frente) a 180 graus. Sem orelha nem topete. */
const CAB = [
  [784, 808, 794, 714, 656, 637, 607, 578, 567, 556, 543, 529, 515, 504, 495, 489, 487],
  [815, 838, 822, 729, 654, 637, 598, 556, 541, 531, 520, 506, 494, 483, 475, 469, 468],
  [803, 825, 803, 689, 625, 611, 569, 532, 521, 513, 503, 490, 479, 469, 460, 456, 454],
  [792, 805, 771, 629, 576, 559, 531, 513, 509, 501, 492, 480, 469, 459, 452, 447, 445],
  [752, 765, 721, 580, 534, 517, 507, 506, 502, 496, 486, 475, 464, 455, 447, 443, 441],
  [641, 649, 596, 540, 513, 502, 501, 501, 498, 491, 482, 472, 462, 453, 445, 441, 439],
  [526, 527, 527, 529, 535, 512, 497, 496, 493, 487, 479, 470, 460, 451, 444, 440, 438],
  [489, 490, 504, 534, 552, 524, 490, 489, 487, 482, 474, 465, 457, 448, 442, 438, 437],
  [472, 473, 484, 497, 501, 492, 482, 481, 479, 476, 467, 460, 452, 445, 439, 436, 435],
  [463, 463, 466, 470, 472, 472, 472, 472, 470, 467, 462, 453, 447, 441, 437, 434, 432],
  [457, 457, 459, 460, 461, 463, 463, 463, 462, 459, 454, 448, 442, 437, 434, 431, 431],
  [451, 451, 452, 453, 454, 454, 454, 457, 456, 453, 448, 443, 438, 434, 431, 429, 429],
  [451, 452, 452, 452, 453, 453, 453, 453, 452, 449, 444, 436, 433, 431, 429, 428, 427],
  [451, 451, 452, 452, 452, 452, 451, 451, 449, 447, 443, 439, 435, 433, 431, 430, 430],
  [451, 451, 451, 451, 451, 451, 450, 449, 448, 445, 443, 439, 437, 435, 433, 432, 432],
  [451, 451, 451, 451, 451, 450, 450, 448, 447, 445, 442, 440, 437, 436, 434, 433, 433],
  [444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444, 444],
];
/** Distância (mm) do eixo do corpo até a pele: linhas de -0.05 a 1.05 de altura. Sem braço nem perna. */
const TRONCO = [
  [115, 116, 117, 121, 126, 145, 134, 138, 141, 169, 139, 216, 211, 129, 126, 124, 123],
  [265, 266, 226, 214, 214, 220, 224, 235, 257, 311, 305, 297, 288, 280, 274, 269, 267],
  [354, 331, 308, 297, 294, 298, 306, 320, 343, 375, 402, 391, 379, 367, 358, 353, 351],
  [419, 396, 379, 370, 368, 372, 382, 397, 418, 445, 474, 460, 445, 432, 421, 414, 413],
  [470, 455, 443, 436, 435, 441, 452, 468, 489, 513, 530, 513, 497, 482, 470, 462, 460],
  [510, 513, 500, 495, 496, 505, 517, 534, 557, 587, 573, 556, 537, 521, 508, 500, 497],
  [540, 543, 552, 546, 551, 564, 576, 595, 617, 622, 607, 589, 569, 552, 538, 529, 527],
  [563, 566, 575, 588, 597, 626, 628, 653, 655, 648, 633, 613, 593, 575, 561, 552, 548],
  [578, 582, 590, 604, 622, 642, 659, 670, 673, 666, 650, 630, 610, 591, 576, 567, 564],
  [587, 590, 599, 614, 632, 652, 669, 681, 683, 677, 661, 641, 620, 601, 587, 577, 574],
  [590, 593, 602, 616, 635, 654, 672, 684, 687, 681, 666, 646, 625, 606, 591, 581, 579],
  [586, 590, 599, 613, 631, 651, 669, 682, 685, 678, 665, 645, 625, 606, 591, 582, 579],
  [578, 582, 590, 605, 623, 643, 661, 673, 677, 672, 659, 640, 620, 601, 587, 578, 574],
  [566, 569, 578, 592, 610, 630, 648, 661, 666, 661, 648, 631, 612, 593, 579, 570, 567],
  [550, 553, 561, 575, 593, 613, 629, 642, 651, 648, 636, 619, 600, 582, 568, 560, 557],
  [530, 534, 542, 556, 574, 593, 607, 620, 633, 630, 620, 603, 585, 568, 555, 546, 544],
  [509, 512, 521, 535, 552, 571, 584, 597, 609, 612, 601, 586, 568, 552, 539, 531, 528],
  [486, 489, 498, 511, 528, 548, 562, 574, 584, 590, 581, 566, 549, 533, 521, 513, 511],
  [461, 465, 473, 486, 503, 523, 540, 554, 564, 566, 557, 544, 528, 513, 501, 493, 490],
  [443, 448, 456, 464, 477, 495, 520, 539, 550, 540, 532, 519, 503, 489, 478, 471, 468],
  [450, 464, 471, 464, 463, 472, 506, 532, 558, 509, 503, 492, 478, 465, 455, 449, 447],
  [579, 628, 616, 513, 472, 470, 499, 526, 504, 488, 483, 472, 462, 451, 443, 438, 435],
  [669, 699, 689, 594, 513, 494, 493, 571, 482, 481, 476, 468, 458, 449, 442, 437, 436],
];
function le(m: number[][], l: number, az: number): number {
  let a = abs(((az * 180) / PI) % 360); if (a > 180) a = 360 - a;
  const c = min(15.999, a / 11.25); const [i, j] = [min(m.length - 2, max(0, Math.floor(l))), Math.floor(c)];
  const [u, v] = [min(1, max(0, l - i)), c - j];
  return mistura(mistura(m[i][j], m[i][j + 1], v), mistura(m[i + 1][j], m[i + 1][j + 1], v), u) / 1000;
}
export const MEIO = v3(0, 1.42, -0.04);
/** Ponto na pele da cabeça: az 0 = frente (positivo para o lado esquerdo dela), el = altura em radianos. */
export function cab(az: number, el: number, fora = 0): THREE.Vector3 {
  const r = le(CAB, ((el * 180) / PI + 30) / 7.5, az) + fora;
  return v3(cos(el) * sin(az) * r, 1.42 + sin(el) * r, -0.04 + cos(el) * cos(az) * r);
}
/** Ponto na pele do tronco. */
export function tor(az: number, y: number, fora = 0): THREE.Vector3 { const r = le(TRONCO, (y + 0.05) / 0.05, az) + fora; return v3(sin(az) * r, y, cos(az) * r); }
/** Para onde a pele do tronco aponta. */
export function torN(az: number, y: number): THREE.Vector3 {
  const [a, b, c, d] = [tor(az + 0.08, y), tor(az - 0.08, y), tor(az, y + 0.04), tor(az, y - 0.04)];
  return c.sub(d).cross(b.sub(a)).negate().normalize();
}
/** Direção do braço esquerdo, do ombro para a pata, e os dois lados dele. */
export const [OMBRO, BRACO, BU, BV] = [v3(0.5, 0.93, 0.12), v3(0.789, -0.495, 0.364), v3(-0.418, 0, 0.908), v3(0.45, 0.869, 0.207)];
export const noBraco = (t: number, a = 0, r = 0) => OMBRO.clone().addScaledVector(BRACO, t).addScaledVector(BU, cos(a) * r).addScaledVector(BV, sin(a) * r);

interface OpSup { fecha?: boolean; ru?: number; rv?: number; vira?: boolean; dupla?: boolean }
/** Superfície de u e v (0 a 1). fecha: dá a volta em u. ru, rv: quantas vezes o tecido se repete. */
export function sup(nu: number, nv: number, f: (u: number, v: number) => THREE.Vector3, o: OpSup = {}): THREE.BufferGeometry {
  const [p, uv, ind]: number[][] = [[], [], []];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = f(o.fecha && i === nu ? 0 : i / nu, j / nv);
    p.push(q.x, q.y, q.z); uv.push((i / nu) * (o.ru ?? 1), (j / nv) * (o.rv ?? 1));
  }
  const w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const [a, b, c, d] = [j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i];
    if (o.vira) ind.push(a, c, b, a, d, c); else ind.push(a, b, c, a, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  g.computeVertexNormals();
  if (o.fecha) { // emenda sem risco
    const n = g.getAttribute('normal');
    for (let j = 0; j <= nv; j++) { const [a, b] = [j * w, j * w + nu]; const m = v3().fromBufferAttribute(n, a).add(v3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z); }
  }
  return g;
}
/** Linha suave que passa pelos pontos; t de 0 a 1 pelo comprimento. */
export function curva(pts: P3[] | THREE.Vector3[], fecha = false, tensao = 0.5): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(pts.map((p) => (p instanceof THREE.Vector3 ? p : v3(...p))), fecha, 'catmullrom', tensao);
}
/** Perfil [raio, altura] girado em volta do eixo y. n: lados; onda: mexe no raio; ex, ez: achata. Pontos repetidos fazem quina. */
export function torno(perfil: [number, number][], o: { n?: number; ex?: number; ez?: number; ru?: number; rv?: number; passo?: number; onda?: (a: number, v: number) => number; cai?: (a: number, r: number) => number } = {}): THREE.BufferGeometry {
  const vai = perfil.reduce((k, p, i) => (i ? k + (p[0] + perfil[i - 1][0]) * (p[1] - perfil[i - 1][1]) : 0), 0) < 0; if (vai) perfil = [...perfil].reverse(); // sempre com o lado de fora para fora
  const partes: [number, number][][] = [[perfil[0]]];
  for (let i = 1; i < perfil.length; i++) { const u = partes[partes.length - 1]; if (perfil[i][0] === perfil[i - 1][0] && perfil[i][1] === perfil[i - 1][1]) partes.push([perfil[i]]); else u.push(perfil[i]); }
  const total = perfil.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - perfil[i - 1][0], p[1] - perfil[i - 1][1]) : 0), 0);
  let v0 = 0;
  return junta(partes.filter((x) => x.length > 1).map((pt) => {
    const c = curva(pt.map(([r, y]) => v3(r, y, 0)));
    const comp = c.getLength(); const nv = max(1, Math.round((pt.length - 1) * (o.passo ?? 4)));
    const l = pt.length === 2 ? [v3(pt[0][0], pt[0][1]), v3(pt[1][0], pt[1][1])] : c.getPoints(nv);
    const N = l.length - 1;
    const g = sup(o.n ?? 40, N, (u, v) => {
      const p = l[Math.round(v * N)]; const a = u * 2 * PI; const r = max(0, p.x) * (1 + (o.onda?.(a, vai ? 1 - v : v) ?? 0));
      return v3(sin(a) * r * (o.ex ?? 1), p.y + (o.cai?.(a, r) ?? 0), cos(a) * r * (o.ez ?? 1));
    }, { fecha: true, ru: o.ru ?? 1, vira: false });
    const uv = g.getAttribute('uv'); const k = (o.rv ?? 1) / total;
    for (let i = 0; i < uv.count; i++) uv.setY(i, v0 * k + uv.getY(i) * comp * k);
    v0 += comp;
    return g;
  }));
}
/** Tubo pela linha, com grossura que pode mudar. */
export function tubo(pts: P3[] | THREE.Vector3[], r: number | ((t: number) => number), o: { fecha?: boolean; n?: number; l?: number; ru?: number; rv?: number; achata?: number } = {}): THREE.BufferGeometry {
  const c = curva(pts, o.fecha); const n = o.n ?? 40;
  const q = c.computeFrenetFrames(n, !!o.fecha);
  const raio = typeof r === 'number' ? () => r : r;
  const g = sup(o.l ?? 12, n, (u, v) => {
    const i = Math.round(v * n); const p = c.getPointAt(o.fecha && i === n ? 0 : v); const a = -u * 2 * PI; const k = raio(v);
    return p.addScaledVector(q.normals[i], cos(a) * k).addScaledVector(q.binormals[i], sin(a) * k * (o.achata ?? 1));
  }, { fecha: true, vira: true, ru: o.ru, rv: o.rv });
  return o.fecha ? g : junta([g, ...[0, 1].map((e) => bola(raio(e), { p: c.getPointAt(e).toArray() as P3, n: 10 }))]);
}
/** Fita chata pela linha: cada ponto diz para onde a face olha. */
export function fita(pts: { p: THREE.Vector3; n: THREE.Vector3 }[], larg: number | ((t: number) => number), esp = 0.02, o: { fecha?: boolean; ru?: number; rv?: number } = {}): THREE.BufferGeometry {
  const m = pts.length; const w = typeof larg === 'number' ? () => larg : larg;
  const lado = pts.map(({ n }, i) => { const [a, b] = [pts[o.fecha ? (i + m - 1) % m : max(0, i - 1)].p, pts[o.fecha ? (i + 1) % m : min(m - 1, i + 1)].p]; return b.clone().sub(a).cross(n).normalize(); });
  const N = o.fecha ? m : m - 1;
  return sup(12, N, (u, v) => {
    const i = Math.round(v * N) % m; const a = u * 2 * PI; const e = (x: number, k: number) => Math.sign(x) * abs(x) ** k;
    const pe = o.fecha ? 1 : min(1, sqrt(max(0, 1 - (2 * v - 1) ** 40)) + 0.02);
    return pts[i].p.clone().addScaledVector(lado[i], e(cos(a), 0.55) * w(v) * 0.5 * pe).addScaledVector(pts[i].n, e(sin(a), 0.8) * esp * 0.5);
  }, { fecha: true, ru: o.ru ?? 1, rv: o.rv ?? 1, vira: true });
}
export function bola(r: number, o: { p?: P3; e?: P3; g?: P3; n?: number } = {}): THREE.BufferGeometry {
  const n = o.n ?? 20;
  return poe(new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))), o);
}
/** Anel (torus) deitado: y para cima. */
export function anel(r: number, g: number, o: { p?: P3; e?: P3; g?: P3; n?: number; arco?: number } = {}): THREE.BufferGeometry { return poe(new THREE.TorusGeometry(r, g, 12, o.n ?? 48, o.arco ?? 2 * PI).rotateX(PI / 2), o); }
export function cilindro(a: number, b: number, h: number, o: { p?: P3; e?: P3; g?: P3; n?: number } = {}): THREE.BufferGeometry { const c = min(a, b, h) * 0.22; return poe(torno([[0, h / 2], [a - c, h / 2], [a - c, h / 2], [a - c * 0.3, h / 2 - c * 0.3], [a, h / 2 - c], [a, h / 2 - c], [b, c - h / 2], [b, c - h / 2], [b - c * 0.3, c * 0.3 - h / 2], [b - c, -h / 2], [b - c, -h / 2], [0, -h / 2]], { n: o.n ?? 28, passo: 2 }), o); }
/** Escala, gira e leva para o lugar. */
export function poe<G extends THREE.BufferGeometry>(g: G, o: { p?: P3; e?: P3; g?: P3 }): G {
  if (o.e) { g.scale(...o.e); if (o.e[0] * o.e[1] * o.e[2] < 0) vira(g); }
  if (o.g) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.g)));
  if (o.p) g.translate(...o.p);
  return g;
}
function vira(g: THREE.BufferGeometry): void { if (!g.getIndex()) g.setIndex(Array.from({ length: g.getAttribute('position').count }, (_, k) => k)); const i = g.getIndex()!; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } }
/** Encosta a peça (feita de frente, virada para z) num ponto, olhando para n. */
export function cola(g: THREE.BufferGeometry, p: THREE.Vector3, n: THREE.Vector3, giro = 0): THREE.BufferGeometry {
  const z = n.clone().normalize(); const x = v3(0, 1, 0).cross(z); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize();
  const y = z.clone().cross(x);
  return g.rotateZ(giro).applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(p));
}
export function junta(l: (THREE.BufferGeometry | null | false | undefined)[]): THREE.BufferGeometry {
  const v = l.filter((g): g is THREE.BufferGeometry => !!g).map((g) => {
    const s = g.index ? g : mergeVertices(g);
    for (const k of Object.keys(s.attributes)) if (!['position', 'normal', 'uv'].includes(k)) s.deleteAttribute(k);
    return s;
  });
  return v.length === 1 ? v[0] : mergeGeometries(v)!;
}
/** Desenho recortado, com grossura e beirada redonda. O meio da grossura fica em z = 0. */
export function chapa(f: THREE.Shape, esp: number, chanfro = esp * 0.4, seg = 14): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(f, { depth: max(0.001, esp - chanfro * 2), bevelSize: chanfro, bevelThickness: chanfro, bevelOffset: -chanfro, bevelSegments: 4, curveSegments: seg });
  return g.translate(0, 0, -(esp - chanfro * 2) / 2);
}
const forma = (f: (s: THREE.Shape) => void) => { const s = new THREE.Shape(); f(s); return s; };
/** Formas chatas, de tamanho 1 (raio). */
export const F = {
  coracao: (r = 1) => forma((s) => { s.moveTo(0, -0.95 * r); s.bezierCurveTo(-0.55 * r, -0.5 * r, -1.05 * r, -0.1 * r, -1.02 * r, 0.36 * r); s.bezierCurveTo(-0.98 * r, 0.96 * r, -0.2 * r, 1.02 * r, 0, 0.48 * r); s.bezierCurveTo(0.2 * r, 1.02 * r, 0.98 * r, 0.96 * r, 1.02 * r, 0.36 * r); s.bezierCurveTo(1.05 * r, -0.1 * r, 0.55 * r, -0.5 * r, 0, -0.95 * r); }),
  estrela: (r = 1, n = 5, d = 0.52) => new THREE.Shape(Array.from({ length: n * 2 }, (_, i) => new THREE.Vector2(sin((i * PI) / n), cos((i * PI) / n)).multiplyScalar(i % 2 ? r * d : r))),
  flor: (r = 1, n = 6) => new THREE.Shape(Array.from({ length: n * 12 }, (_, i) => { const a = (i / (n * 12)) * 2 * PI; const q = r * (0.62 + 0.38 * abs(cos((a * n) / 2)) ** 0.7); return new THREE.Vector2(sin(a) * q, cos(a) * q); })),
  cruz: (r = 1, g = 0.24) => forma((s) => { const [a, b, t] = [g * r, 0.62 * r, 0.32 * r]; s.moveTo(-a, -r); s.lineTo(a, -r); s.lineTo(a, t - a); s.lineTo(b, t - a); s.lineTo(b, t + a); s.lineTo(a, t + a); s.lineTo(a, r); s.lineTo(-a, r); s.lineTo(-a, t + a); s.lineTo(-b, t + a); s.lineTo(-b, t - a); s.lineTo(-a, t - a); s.closePath(); }),
  gota: (r = 1) => forma((s) => { s.moveTo(0, r); s.bezierCurveTo(0.35 * r, 0.3 * r, 0.8 * r, -0.05 * r, 0.7 * r, -0.45 * r); s.bezierCurveTo(0.6 * r, -1.15 * r, -0.6 * r, -1.15 * r, -0.7 * r, -0.45 * r); s.bezierCurveTo(-0.8 * r, -0.05 * r, -0.35 * r, 0.3 * r, 0, r); }),
  folha: (r = 1) => forma((s) => { s.moveTo(0, -r); s.bezierCurveTo(0.75 * r, -0.5 * r, 0.65 * r, 0.45 * r, 0, r); s.bezierCurveTo(-0.65 * r, 0.45 * r, -0.75 * r, -0.5 * r, 0, -r); }),
  caixa: (w: number, h: number, q: number) => forma((s) => { const [x, y] = [w / 2, h / 2]; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); }),
  peixe: (r = 1) => forma((s) => { s.moveTo(-r, 0); s.bezierCurveTo(-0.6 * r, 0.65 * r, 0.2 * r, 0.6 * r, 0.5 * r, 0.1 * r); s.lineTo(r, 0.5 * r); s.quadraticCurveTo(0.8 * r, 0, r, -0.5 * r); s.lineTo(0.5 * r, -0.1 * r); s.bezierCurveTo(0.2 * r, -0.6 * r, -0.6 * r, -0.65 * r, -r, 0); }),
  asa: (r = 1) => forma((s) => { s.moveTo(0, -0.25 * r); s.bezierCurveTo(0.1 * r, 0.7 * r, 0.75 * r, 1.05 * r, 1.05 * r, 0.8 * r); s.bezierCurveTo(1.2 * r, 0.5 * r, 1.0 * r, 0.12 * r, 0.72 * r, 0.02 * r); s.bezierCurveTo(1.0 * r, -0.2 * r, 0.9 * r, -0.72 * r, 0.6 * r, -0.72 * r); s.bezierCurveTo(0.3 * r, -0.72 * r, 0.08 * r, -0.5 * r, 0, -0.25 * r); }),
  redondo: (r = 1) => forma((s) => { s.absarc(0, 0, r, 0, 2 * PI, false); }),
};
/** Laço de fita com dobras, virado para a frente: voltas, nó e pontas. */
export function laco(r = 0.2, o: { pontas?: boolean; gordo?: number; dobras?: number } = {}): { fita: THREE.BufferGeometry; no: THREE.BufferGeometry } {
  const [l, q] = [[] as THREE.BufferGeometry[], o.gordo ?? 1];
  for (const s of [1, -1]) {
    l.push(sup(36, 22, (u, v) => {
      const a = u * 2 * PI; const t = sin(v * PI * 0.5); // v: do nó até a ponta redonda
      const alto = r * (0.16 + 0.5 * sin(min(1, v * 1.06) * PI * 0.62)) * (v > 0.8 ? sqrt(max(0, 1 - ((v - 0.8) / 0.2) ** 2.6)) : 1);
      const fundo = r * q * (0.10 + 0.26 * sin(v * PI * 0.8)) * (v > 0.8 ? sqrt(max(0, 1 - ((v - 0.8) / 0.2) ** 2.2)) : 1);
      const vinco = 1 - 0.34 * (1 - v) * abs(sin(a * (o.dobras ?? 2))) - 0.16 * liso(0.9, 0.2, v) * abs(cos(a)) ** 8;
      const x = r * 1.12 * (0.05 + 0.95 * t);
      return v3(s * x, cos(a) * alto * (1 + 0.1 * v) + v * r * 0.12, sin(a) * fundo * vinco + r * 0.05 * sin(v * PI));
    }, { fecha: true, vira: s < 0, ru: 2, rv: 1 }));
    if (o.pontas) l.push(poe(sup(10, 16, (u, v) => {
      const x = (u - 0.5) * r * (0.22 + 0.34 * v); const bico = v === 1 ? abs(u - 0.5) * r * 0.42 : 0;
      return v3(x + v * r * 0.36, -v * r * 1.12 - bico + 0, (0.10 * sin(v * 5) + 0.05 * cos(u * 6.3)) * r);
    }, { ru: 0.7, rv: 1.4 }), { e: [s, 1, 1], p: [0, -r * 0.06, -r * 0.08] }));
  }
  const no = sup(18, 12, (u, v) => { const a = u * 2 * PI; const b = (v - 0.5) * PI; const k = cos(b) ** 0.6; return v3(cos(a) * k * r * 0.2, sin(b) * r * 0.27, sin(a) * k * r * 0.2 * (1 + 0.1 * cos(a * 6)) + r * 0.08); }, { fecha: true, vira: true, ru: 0.6, rv: 0.6 });
  return { fita: junta(l), no };
}
/** Florzinha com miolo, virada para a frente. */
export function flor(r = 0.1, n = 5): { petalas: THREE.BufferGeometry; miolo: THREE.BufferGeometry } {
  return {
    petalas: junta(Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return poe(bola(r * 0.44, { e: [0.84, 1.12, 0.42], n: 14 }), { g: [-0.32, 0, 0] }).translate(0, r * 0.56, 0).rotateZ(a); })),
    miolo: bola(r * 0.3, { e: [1, 1, 0.7], p: [0, 0, r * 0.12], n: 14 }),
  };
}
/** Casca que veste a cabeça, do alto até a beirada (altura em radianos para cada lado). */
export function touca(borda: (az: number) => number, fora: number | ((az: number, k: number) => number), o: { esp?: number; ru?: number; rv?: number; nu?: number; nv?: number; topo?: number } = {}): THREE.BufferGeometry {
  const e = o.esp ?? 0.03; const f = typeof fora === 'number' ? () => fora : fora; const nv = o.nv ?? 26; const fim = nv - 7;
  return sup(o.nu ?? 64, nv, (u, v) => {
    const az = u * 2 * PI - PI; const j = Math.round(v * nv); const b = borda(az); const t = o.topo ?? PI / 2;
    if (j <= fim) return cab(az, mistura(t, b, (j / fim) ** 0.92), f(az, j / fim));
    const a = ((j - fim) / 5) * PI; // vira a beirada para dentro
    if (j <= fim + 5) return cab(az, b - sin(a) * e * 1.1, f(az, 1) - (e / 2) * (1 - cos(a)));
    return cab(az, b + 0.12 * (j - fim - 5), f(az, 1) - e);
  }, { fecha: true, vira: true, ru: o.ru ?? 10, rv: o.rv ?? 4 });
}
