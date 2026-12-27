/** Arca de Noé: a arca com os bichinhos, o arco-íris de pano e as nuvens. Tudo na origem, no tamanho que o lugar pede. */
import * as THREE from 'three';
import type { Obra } from '../festas/obra';
import { varal, type Conjunto, type P3 } from '../festas/pecas';

export const ARCO = [0xdb8f88, 0xe8ad80, 0xecd08e, 0xa2c79b, 0x8db6d6, 0xaca0cd];
const [TABUA, TABUA2, ESCURA, CREME, TELHA] = [0xb57c44, 0xa66d3a, 0x7c4f2b, 0xf6e8cd, 0xc0705a];
export const olhinho = (o: Obra, x: number, y: number, z: number, r: number): void => { o.cor(0x1f130f, 0.12).bola(r, x, y, z, 0.9, 1.1, 0.7, 0, 0, 0, 10).cor(0xffffff, 0.3, 'liso', 0.6).bola(r * 0.34, x - r * 0.25, y + r * 0.36, z + r * 0.55, 1, 1, 1, 0, 0, 0, 7); };
export const nuvem = (o: Obra, x: number, y: number, z: number, t: number): void => { o.cor(0xfdfaf4, 1, 'pano', 0.08).em(x, y, z, () => o.bola(0.3, 0, 0.06, 0, 1.1, 0.95, 0.75).bola(0.21, -0.3, -0.03, 0.02, 1, 0.9, 0.8).bola(0.23, 0.31, -0.02, 0.02, 1, 0.9, 0.8).bola(0.18, 0.1, 0.22, 0.02, 1, 1, 0.8).bola(0.16, -0.14, 0.18, 0.04), 0, t); };
/** Arco-íris de pano, raio 1, com uma nuvem em cada ponta. */
export function arcoiris(o: Obra, pontas = true): void {
  ARCO.forEach((c, i) => o.cor(c, 0.95, 'pano', 0.06).aro(1 - i * 0.092, 0.05, 0, 0, 0, 0, 0, 0, Math.PI, 40, 1, 1, 1.25));
  if (pontas) for (const l of [1, -1]) nuvem(o, 0.77 * l, 0.0, 0.08, 0.92);
}
function girafa(o: Obra, corpo = true): void {
  const [A, M] = [0xe6bf7d, 0xb47c49];
  if (corpo) {
    o.cor(A, 0.95, 'pano').bola(0.34, 0, 0.92, 0, 0.9, 0.86, 1.2, 0, 0, 0, 20);
    for (const [x, z] of [[0.17, 0.24], [-0.17, 0.24], [0.17, -0.24], [-0.17, -0.24]]) o.cor(A, 0.95, 'pano').barra([x, 0.08, z], [x, 0.86, z], 0.085, 0.1, 12).cor(M, 0.9, 'pano').tubo(0.092, 0.1, 0.12, x, 0, z, 0, 0, 0, 12);
    o.cor(M, 0.95, 'pano').fio([[0, 1.0, -0.38], [0.02, 0.86, -0.5], [0, 0.66, -0.52]], 0.022, 10).bola(0.05, 0, 0.62, -0.52, 1, 1.3, 1, 0, 0, 0, 8);
    for (const [x, y, z, r] of [[0.3, 0.98, 0.1, 0.09], [0.28, 0.86, -0.16, 0.1], [-0.3, 0.96, 0.02, 0.1], [-0.27, 0.84, 0.2, 0.075], [-0.25, 1.05, -0.2, 0.08], [0.14, 1.18, -0.12, 0.09], [-0.1, 1.2, 0.02, 0.07]]) o.bola(r, x, y, z, Math.abs(x) > 0.2 ? 0.35 : 1, Math.abs(x) > 0.2 ? 1 : 0.35, 1.1, 0, 0, 0, 9);
  }
  // pescoço e cabeça
  o.cor(A, 0.95, 'pano').barra([0, 0.95, 0.2], [0, 1.68, 0.42], 0.15, 0.1, 16).bola(0.17, 0, 1.76, 0.46, 0.95, 0.95, 1, 0, 0, 0, 18).cor(0xf3dcae, 0.95, 'pano').bola(0.125, 0, 1.7, 0.6, 1, 0.8, 1, 0, 0, 0, 16);
  for (const [y, z, x] of [[1.12, 0.32, 0.1], [1.28, 0.4, -0.08], [1.44, 0.42, 0.075], [1.2, 0.2, -0.13], [1.38, 0.28, 0.1], [1.52, 0.36, -0.09]]) o.cor(M, 0.95, 'pano').bola(0.05, x, y, z, 0.7, 1.2, 0.7, 0, 0, 0, 8);
  o.cor(M, 0.95, 'pano').fio([[0, 1.8, 0.3], [0, 1.5, 0.24], [0, 1.2, 0.12], [0, 1.02, 0.04]], 0.034, 14);
  for (const l of [1, -1]) {
    o.cor(A, 0.95, 'pano').bola(0.075, 0.2 * l, 1.82, 0.4, 1.25, 0.6, 0.35, 0, 0, 0.35 * l, 10).barra([0.06 * l, 1.88, 0.4], [0.075 * l, 2.02, 0.38], 0.02, 0.018, 7).cor(M, 0.9).bola(0.036, 0.077 * l, 2.04, 0.38, 1, 1, 1, 0, 0, 0, 8);
    olhinho(o, 0.115 * l, 1.8, 0.58, 0.033); o.cor(0xeaa08f, 0.95, 'pano').bola(0.032, 0.13 * l, 1.72, 0.62, 1, 0.7, 0.5, 0, 0, 0, 8).cor(0x7b5232, 0.8).bola(0.013, 0.045 * l, 1.72, 0.72, 1, 1, 0.6, 0, 0, 0, 6);
  }
}
function elefante(o: Obra, corpo = true): void {
  const [A, R] = [0xa5b3c4, 0xe6bcb8];
  if (corpo) {
    o.cor(A, 0.95, 'pano').bola(0.46, 0, 0.62, -0.1, 1, 0.94, 1.12, 0, 0, 0, 24);
    for (const [x, z] of [[0.25, 0.22], [-0.25, 0.22], [0.25, -0.36], [-0.25, -0.36]]) { o.cor(A, 0.95, 'pano').barra([x, 0, z], [x, 0.45, z], 0.15, 0.17, 14); for (const d of [-0.07, 0, 0.07]) o.cor(0xf1e8da, 0.7).bola(0.035, x + d, 0.04, z + 0.14, 1, 1, 0.5, 0, 0, 0, 7); }
  }
  o.cor(A, 0.95, 'pano').bola(0.34, 0, 0.98, 0.36, 1, 0.98, 0.95, 0, 0, 0, 22).fio([[0, 0.92, 0.62], [0, 0.72, 0.76], [0, 0.5, 0.76], [0.02, 0.4, 0.86], [0.03, 0.47, 0.96]], 0.075, 20).bola(0.078, 0.03, 0.48, 0.965, 1, 1, 1, 0, 0, 0, 10);
  for (const l of [1, -1]) { o.cor(A, 0.95, 'pano').bola(0.29, 0.42 * l, 1.02, 0.24, 0.95, 1.1, 0.24, 0, -0.45 * l, 0.12 * l, 18).cor(R, 0.95, 'pano').bola(0.2, 0.43 * l, 1.01, 0.285, 0.95, 1.1, 0.2, 0, -0.45 * l, 0.12 * l, 16); olhinho(o, 0.13 * l, 1.06, 0.665, 0.036); o.cor(R, 0.95, 'pano').bola(0.045, 0.21 * l, 0.95, 0.63, 1, 0.7, 0.4, 0, 0, 0, 8); }
}
function leaozinho(o: Obra): void {
  o.cor(0xb8703f, 0.95, 'pano'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.bola(0.13, Math.cos(a) * 0.24, 0.3 + Math.sin(a) * 0.24, -0.03, 1, 1, 0.7, 0, 0, 0, 9); }
  o.cor(0xe7b876, 0.95, 'pano').bola(0.24, 0, 0.3, 0.03, 1, 0.96, 0.85, 0, 0, 0, 18).cor(0xf6e2bd, 0.95, 'pano').bola(0.1, 0, 0.23, 0.22, 1.15, 0.8, 0.7, 0, 0, 0, 12).cor(0x6e3b2a, 0.5).bola(0.032, 0, 0.275, 0.285, 1.2, 0.8, 0.7, 0, 0, 0, 8);
  for (const l of [1, -1]) olhinho(o, 0.09 * l, 0.345, 0.225, 0.03);
}
const casco = new THREE.Shape(); casco.moveTo(-1.42, 0.98); casco.quadraticCurveTo(-1.3, 0.12, -0.62, 0.02); casco.lineTo(0.62, 0.02); casco.quadraticCurveTo(1.3, 0.12, 1.42, 0.98); casco.quadraticCurveTo(1.0, 0.74, 0.6, 0.72); casco.lineTo(-0.6, 0.72); casco.quadraticCurveTo(-1.0, 0.74, -1.42, 0.98);
const telhado = new THREE.Shape(); telhado.moveTo(-0.52, 0); telhado.lineTo(0.52, 0); telhado.lineTo(0, 0.42); telhado.closePath();
/** A arca, 2,9 de largura e 2,3 de altura. */
export function arca(o: Obra, bichos = true): void {
  o.cor(TABUA, 0.85, 'madeira').forma(casco, 0.78, 0, 0, 0, 0, 0, 0, 1, 0.07, 18);
  // tábuas e pregos
  for (const [y, w] of [[0.2, 0.98], [0.38, 1.18], [0.56, 1.3]]) o.cor(y === 0.38 ? TABUA2 : ESCURA, 0.9, 'madeira').fio([[-w, y + 0.1, 0.3], [-w * 0.72, y, 0.47], [0, y - 0.02, 0.475], [w * 0.72, y, 0.47], [w, y + 0.1, 0.3]], 0.02, 24);
  o.cor(TABUA2, 0.8, 'madeira').fio([[-1.42, 1.0, 0], [-1.3, 0.92, 0.36], [-0.95, 0.79, 0.46], [0, 0.76, 0.47], [0.95, 0.79, 0.46], [1.3, 0.92, 0.36], [1.42, 1.0, 0]], 0.05, 40).fio([[-1.42, 1.0, 0], [-1.3, 0.92, -0.36], [0, 0.76, -0.47], [1.3, 0.92, -0.36], [1.42, 1.0, 0]], 0.05, 30);
  for (const l of [1, -1]) o.cor(TABUA2, 0.8, 'madeira').barra([1.4 * l, 0.5, 0], [1.47 * l, 1.2, 0], 0.07, 0.05, 12).bola(0.075, 1.475 * l, 1.22, 0);
  // casinha
  o.cor(CREME, 0.9, 'madeira').cubo(1.24, 0.56, 0.62, 0, 0.74, -0.04, 0, 0, 0, 0.03);
  o.em(0, 1.28, -0.04, () => { o.cor(TELHA, 0.9, 'palha').forma(telhado, 1.42, 0, 0, 0, 0, Math.PI / 2, 0, 1, 0.03, 4); for (let i = 0; i < 4; i++) for (const l of [1, -1]) o.cor(i % 2 ? 0xb5654f : 0xcb7e66, 0.9).cubo(1.5, 0.045, 0.13, 0, 0.02 + i * 0.105, l * (0.5 - i * 0.13), l * 0.68, 0, 0, 0.015); o.cor(0xa85b46, 0.9).tubo(0.045, 0.045, 1.52, 0.76, 0.45, 0, 0, 0, Math.PI / 2, 10); });
  const vao = (x: number) => { o.cor(ESCURA, 0.9, 'madeira').cubo(0.36, 0.38, 0.05, x, 0.84, 0.27, 0, 0, 0, 0.03).cor(0x4a3020, 1).cubo(0.28, 0.3, 0.05, x, 0.88, 0.285, 0, 0, 0, 0.02); };
  for (const x of [-0.38, 0.38]) vao(x);
  if (bichos) { o.em(-0.38, 0.84, 0.24, () => leaozinho(o), 0.1, 0.52); o.em(0.38, 0.56, 0.0, () => elefante(o, false), -0.15, 0.46); o.em(-0.98, 0.2, 0.0, () => girafa(o, false), 0.35, 0.92); o.em(-1.16, 0.12, -0.12, () => girafa(o, false), -0.25, 0.82); ovelhinha(o, 0.94, 0.86, 0.12, 0.62); ovelhinha(o, 1.16, 0.92, -0.08, 0.5); }
}
export function ovelhinha(o: Obra, x: number, y: number, z: number, t: number): void {
  o.em(x, y, z, () => { o.cor(0xfaf3e6, 1, 'pano', 0.05); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 * Math.sqrt(i / 9) * 1.6; o.bola(0.13, Math.cos(a) * r, 0.3 + Math.sin(a) * r, -0.04, 1, 1, 0.9, 0, 0, 0, 9); } o.cor(0x8b6a57, 0.95, 'pano').bola(0.13, 0, 0.27, 0.1, 0.9, 1.05, 0.8, 0, 0, 0, 12); for (const l of [1, -1]) { o.cor(0x8b6a57, 0.95, 'pano').bola(0.06, 0.16 * l, 0.31, 0.05, 1.3, 0.55, 0.5, 0, 0, -0.35 * l, 8); olhinho(o, 0.05 * l, 0.3, 0.19, 0.022); } o.cor(0x4d352b, 0.6).bola(0.02, 0, 0.23, 0.205, 1.2, 0.8, 0.7, 0, 0, 0, 7); }, 0, t);
}
const mar = (o: Obra, r: number): void => { for (let i = 0; i < 3; i++) o.cor([0x7fb6cf, 0x94c4d8, 0xb5d8e4][i], 0.35, 'liso', 0.04).aro(r * (1 - i * 0.16), 0.11 - i * 0.02, 0, 0.05 + i * 0.045, 0, Math.PI / 2, 0, 0, 6.283, 44, 1, 0.5, 1); };
export const conjuntoArca: Conjunto = {
  varal: (o: Obra, g: P3[], b, n, t) => varal(o, g, b, Math.max(5, Math.round(n * 0.62)), 0xf3e6cf, (i) => { if (i % 2) o.em(0, -0.2 * t, 0, () => arcoiris(o, false), 0, 0.12 * t); else nuvem(o, 0, -0.13 * t, 0, 0.27 * t); }),
  parede: (o) => o.em(0, -0.4, 0, () => arcoiris(o), 0, 1.06),
  mesa: (o) => o.em(0, 0, 0, () => arca(o, false), -0.25, 0.2),
  chao: (o) => { o.em(0, 0, 0, () => girafa(o), 0.45, 0.92); o.em(0.42, 0, 0.5, () => elefante(o), -0.2, 0.42); },
  cena: (o) => { o.em(0, 0.02, 0, () => arca(o), 0, 0.98); o.em(-2.0, -0.25, -1.8, () => elefante(o), 0.5, 0.72); o.em(1.95, -0.22, -1.8, () => girafa(o), -0.5, 0.62); },
  canto: (o) => { o.em(-0.1, 0, 0, () => girafa(o), 0.3, 1.12); o.em(-0.62, 0, 0.42, () => elefante(o), 0.5, 0.62); ovelhinha(o, 0.36, -0.02, 0.62, 0.95); },
  praca: (o) => { mar(o, 1.02); o.em(0, 0.12, 0, () => arca(o), 0.12, 0.72); },
  papel: [[0x8db6d6, 0xfff4dc]],
};
