/** Fundo do mar: corais, algas, concha com pérola, baleia e peixinhos, em tons de aquarela. */
import * as THREE from 'three';
import { estrela, type Obra } from '../festas/obra';
import { varal, type Conjunto, type P3 } from '../festas/pecas';
import { olhinho } from './arca';

const [ROSA, PESSEGO, LILAS, ALGA, ALGA2, AREIA] = [0xdc9a9b, 0xe9b38d, 0xb29cc9, 0x6fa389, 0x5b9484, 0xe6d3a8];
/** Alga que balança com a água. */
function alga(o: Obra, x: number, z: number, h: number, cor = ALGA, n = 3): void {
  for (let i = 0; i < n; i++) { const a = i * 2.2 + x * 3, dx = Math.cos(a) * 0.12, dz = Math.sin(a) * 0.08, q = h * (1 - i * 0.2); o.cor(cor, 0.8, 'liso', 0.05, 0, 0.9).varia(0.1); const g = new THREE.PlaneGeometry(0.13, q, 2, 9), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = (p.getY(k) + q / 2) / q; p.setXYZ(k, p.getX(k) * (0.55 + Math.sin(v * 2.6) * 0.7) * (1 - v * 0.55) + Math.sin(v * 5 + a) * 0.07 * v, v * q, Math.abs(p.getX(k)) * 0.5 + Math.cos(v * 4 + a) * 0.05 * v); } g.computeVertexNormals(); const m = new THREE.Matrix4().makeRotationY(a).setPosition(x + dx, 0, z + dz); const v = g.clone(); { const i = v.index!; for (let k = 0; k < i.count; k += 3) { const t = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, t); } v.computeVertexNormals(); } o.geo(g, m).geo(v, m); }
}
export function coral(o: Obra, x: number, z: number, t: number, cor: number, tipo: number): void {
  o.em(x, 0, z, () => {
    o.cor(cor, 0.85, 'pedra', 0.05);
    if (tipo === 0) { const ramo = (a: P3, ang: number, h: number, r: number, n: number): void => { const b: P3 = [a[0] + Math.sin(ang) * h, a[1] + Math.cos(ang) * h, a[2] + Math.sin(ang * 3) * 0.05]; o.barra(a, b, r, r * 0.8, 9).bola(r * 0.8, ...b, 1, 1, 1, 0, 0, 0, 9); if (n) { ramo(b, ang - 0.42, h * 0.76, r * 0.78, n - 1); ramo(b, ang + 0.5, h * 0.7, r * 0.78, n - 1); } }; ramo([0, 0, 0], -0.12, 0.3, 0.075, 3); ramo([0.1, 0, 0.04], 0.55, 0.22, 0.06, 2); }
    if (tipo === 1) for (let i = 0; i < 6; i++) { const a = i * 2.4, r = i ? 0.16 : 0, h = 0.62 - i * 0.075; o.varia(0.06).torno([[0.001, 0], [0.075, 0], [0.095, h * 0.8], [0.11, h], [0.075, h], [0.055, h * 0.85], [0.001, h * 0.8]], Math.cos(a) * r, 0, Math.sin(a) * r, 16, 1, Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); }
    if (tipo === 2) { o.bola(0.32, 0, 0.12, 0, 1, 0.82, 1, 0, 0, 0, 24); for (let i = 0; i < 5; i++) o.varia(0.05).aro(0.3 * Math.cos(-0.9 + i * 0.4), 0.022, 0, 0.13 + 0.27 * Math.sin(-0.1 + i * 0.36), 0, Math.PI / 2, 0, 0, 6.283, 30); }
  }, x * 2, t);
}
const pedra = (o: Obra, x: number, z: number, t: number, y = 0): void => { o.cor(0x8e98a5, 0.95, 'pedra').varia(0.06).bola(0.4 * t, x, y + 0.14 * t, z, 1.2, 0.72, 0.95, 0, x, 0, 14); };
export const estrelaMar = (o: Obra, x: number, y: number, z: number, r: number, rx = 0, rz = 0, cor = PESSEGO): void => { o.cor(cor, 0.9, 'pedra', 0.05).forma(estrela(5, 0.46), 0.18, x, y, z, rx, 0, rz, r, 0.16, 4); for (let i = 0; i < 5; i++) { const a = rz + Math.PI / 2 + (i / 5) * 6.283; for (const q of [0.25, 0.5]) o.cor(0xf6dcc0, 0.9).bola(r * 0.06, x + Math.cos(a) * r * q, y + (rx ? 0.16 * r : Math.sin(a) * r * q), z + (rx ? -Math.sin(a) * r * q : 0.26 * r), 1, 1, 1, 0, 0, 0, 6); } };
/** Vieira com a pérola, raio 0,5 mais ou menos. */
function concha(o: Obra, perola = true): void {
  const casca = (ry: number, cor: number, clara: number) => o.em(0, 0.1, -0.18, () => { for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27; o.cor(i % 2 ? cor : clara, 0.5, 'liso', 0.05).em(0, 0, 0, () => o.bola(0.3, 0, 0.3, 0, 0.32, 1.1 - Math.abs(i - 4) * 0.05, 0.2, 0, 0, 0, 14), 0, 1, 0, -a); } o.cor(cor, 0.5).bola(0.09, 0, 0.03, 0, 2, 0.8, 0.9, 0, 0, 0, 12); }, 0, 1, ry);
  casca(1.42, 0xd9a3b4, 0xefc9ce); casca(-0.32, 0xd9a3b4, 0xefc9ce);
  if (perola) o.cor(0xfbf5ec, 0.12, 'liso', 0.15).bola(0.13, 0, 0.24, 0.12, 1, 1, 1, 0, 0, 0, 20).halo(0, 0.24, 0.2, 0xfff3dc, 0.6, 0.3, 0.3);
}
/** Baleia de pano sorrindo, 2 de comprimento, olhando para +x. */
export function baleia(o: Obra, luz = 0): void {
  const [A, B] = [0x86abc8, 0xeef1ec];
  const corpo = new THREE.SphereGeometry(0.62, 36, 24), p = corpo.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), q = THREE.MathUtils.smoothstep(-x, -0.1, 0.62); p.setXYZ(k, x * (x < 0 ? 1.75 : 1.2), p.getY(k) * (1 - q * 0.62) + q * 0.16, p.getZ(k) * (1 - q * 0.55)); } corpo.computeVertexNormals();
  o.cor(A, 0.9, 'pano', luz).geo(corpo, new THREE.Matrix4().makeTranslation(0, 0.6, 0));
  o.cor(B, 0.9, 'pano', luz).bola(0.55, 0.12, 0.45, 0, 1.18, 0.78, 0.97, 0, 0, 0, 28); for (let i = 0; i < 5; i++) o.cor(0xd3dcdf, 0.9, 'pano', luz).fio([[0.66 - i * 0.02, 0.28 - i * 0.045 + 0.05, 0.4 - i * 0.05], [0.3, 0.2 - i * 0.045 + 0.08, 0.5 - i * 0.055], [-0.14, 0.22 - i * 0.03 + 0.06, 0.46 - i * 0.06]], 0.008, 12);
  for (const l of [1, -1]) { o.cor(A, 0.9, 'pano', luz).bola(0.3, -1.22, 0.92, 0.2 * l, 0.75, 0.22, 1.05, 0, -0.55 * l, 0.5, 16).bola(0.26, 0.16, 0.28, 0.6 * l, 0.62, 0.2, 1.1, 0.5 * l, 0.4 * l, 0, 14); olhinho(o, 0.56, 0.68, 0.45 * l, 0.05); o.cor(0xe8aeb0, 0.95, 'pano', luz).bola(0.06, 0.56, 0.53, 0.475 * l, 1.1, 0.7, 0.4, 0, 0.5 * l, 0, 10).cor(0x4c6b85, 0.8).fio([[0.74, 0.5, 0.2 * l], [0.64, 0.45, 0.36 * l], [0.5, 0.45, 0.47 * l], [0.42, 0.51, 0.52 * l]], 0.013, 14); }
  o.cor(A, 0.9, 'pano', luz).barra([-0.9, 0.72, 0], [-1.18, 0.92, 0], 0.17, 0.09, 14);
}
/** Peixinho de pano, 0,5 de comprimento, olhando para +x. */
export function peixe(o: Obra, cor: number, faixa: number, luz = 0.08): void {
  o.cor(cor, 0.8, 'pano', luz).bola(0.2, 0, 0, 0, 1.25, 0.92, 0.5, 0, 0, 0, 18).cor(faixa, 0.8, 'pano', luz).aro(0.165, 0.03, 0.05, 0, 0, 0, Math.PI / 2, 0, 6.283, 20, 0.62, 1.04, 1.1).aro(0.13, 0.026, -0.12, 0, 0, 0, Math.PI / 2, 0, 6.283, 18, 0.6, 1, 1);
  const c = new THREE.Shape(); c.moveTo(0, 0); c.quadraticCurveTo(-0.1, 0.2, -0.24, 0.17); c.quadraticCurveTo(-0.17, 0, -0.24, -0.17); c.quadraticCurveTo(-0.1, -0.2, 0, 0); o.cor(faixa, 0.8, 'pano', luz).forma(c, 0.02, -0.21, 0, 0, 0, 0, 0, 1, 0.012, 6);
  o.bola(0.1, -0.02, 0.17, 0, 1.2, 0.7, 0.16, 0, 0, -0.35, 10).bola(0.07, 0.0, -0.16, 0, 1.1, 0.7, 0.16, 0, 0, 0.5, 10); for (const l of [1, -1]) olhinho(o, 0.155, 0.04, 0.078 * l, 0.027);
}
const recife = (o: Obra, t: number): void => { o.em(0, 0, 0, () => { pedra(o, -0.4, -0.02, 0.8); pedra(o, 0.42, -0.12, 0.95); pedra(o, 0.0, 0.2, 0.55); o.em(-0.42, 0.24, 0.02, () => coral(o, 0, 0, 1.05, ROSA, 0)); o.em(0.46, 0.3, -0.06, () => coral(o, 0, 0, 1.0, LILAS, 1)); coral(o, 0.04, 0.42, 0.72, PESSEGO, 2); coral(o, -0.78, 0.26, 0.55, PESSEGO, 1); coral(o, 0.8, 0.3, 0.5, ROSA, 0); alga(o, 0.08, -0.3, 1.5); alga(o, -0.8, -0.14, 1.1, ALGA2); }, 0, t); };
export const conjuntoMar: Conjunto = {
  varal: (o, g, b, n, t) => varal(o, g, b, Math.max(5, Math.round(n * 0.62)), 0xe9dcc0, (i) => { const y = -0.16 * t - (i % 3) * 0.05; o.cor(0xe9dcc0, 0.8).barra([0, 0, 0], [0, y + 0.06, 0], 0.005, 0.005, 5); if (i % 3 === 0) estrelaMar(o, 0, y - 0.02, 0, 0.12 * t, 0, 0.2); else if (i % 3 === 1) o.em(0, y, 0, () => peixe(o, [0xe3a083, 0x7fb1c4, 0xd6b36f][i % 4 % 3], 0xf6ead4), i % 2 ? 0 : Math.PI, 0.52 * t); else o.em(0, y - 0.16 * t, 0, () => concha(o, false), 0, 0.26 * t, 0.32); }),
  parede: (o) => { o.cor(0xc99a5b, 0.35).aro(0.92, 0.12, 0, 0, 0.05, 0, 0, 0, 6.283, 48).cor(0xdcb67c, 0.35).aro(0.8, 0.045, 0, 0, 0.12, 0, 0, 0, 6.283, 44).cor(0x7fbccb, 0.25, 'liso', 0.18).tubo(0.82, 0.82, 0.03, 0, 0, 0, Math.PI / 2, 0, 0, 40); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.2; o.cor(0xe7cb95, 0.3).bola(0.05, Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.17, 1, 1, 0.7, 0, 0, 0, 10); } o.em(0.12, 0.12, 0.16, () => peixe(o, 0xe3a083, 0xf6ead4), 0, 1.5); o.em(-0.32, -0.3, 0.12, () => peixe(o, 0xd6b36f, 0xf6ead4), Math.PI, 0.9); for (const [x, y, r] of [[0.56, 0.32, 0.05], [0.5, 0.48, 0.035], [-0.5, 0.36, 0.045]]) o.cor(0xe3f5f8, 0.1, 'liso', 0.3).bola(r, x, y, 0.12, 1, 1, 0.6, 0, 0, 0, 10); },
  mesa: (o) => o.em(0, 0, 0, () => concha(o), 0.1, 0.62),
  chao: (o) => { recife(o, 1); estrelaMar(o, 0.02, 0.05, 0.72, 0.17, -Math.PI / 2, 0.4); },
  cena: (o) => { recife(o, 1.25); o.em(-1.2, 0, 0.35, () => { coral(o, 0, 0, 1.1, PESSEGO, 1); alga(o, -0.4, -0.2, 1.3); pedra(o, -0.3, 0.2, 0.9); }); o.em(1.25, 0, 0.3, () => { coral(o, 0, 0, 1.15, ROSA, 0); alga(o, 0.45, -0.2, 1.4, ALGA2); pedra(o, 0.3, 0.1, 0.8); }); o.em(0.05, 0.12, 0.92, () => concha(o), 0, 1.05); o.em(-0.75, 1.5, 0.3, () => peixe(o, 0xe3a083, 0xf6ead4), 0.2, 1.1); o.em(0.95, 1.85, 0.2, () => peixe(o, 0x7fb1c4, 0xf6ead4), 2.9, 0.95); },
  canto: (o) => { recife(o, 1.05); alga(o, 0.7, -0.4, 2.2, ALGA2); alga(o, -0.35, -0.5, 1.9); estrelaMar(o, 0.1, 0.06, 0.78, 0.2, -Math.PI / 2, 0.2); },
  praca: (o) => { o.cor(AREIA, 1, 'pedra').bola(0.76, 0, 0.02, 0, 1, 0.3, 1, 0, 0, 0, 30); for (const [x, z, t, c, k] of [[-0.55, 0.32, 0.5, ROSA, 0], [0.55, 0.34, 0.5, LILAS, 1], [0.0, 0.62, 0.42, PESSEGO, 2]] as const) o.em(0, 0.12, 0, () => coral(o, x, z, t, c, k)); o.em(0.08, 0.42, 0, () => baleia(o), -0.5, 0.86); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.2; o.cor(0xcfe9f2, 0.15, 'liso', 0.15).fio([[0.18, 1.45, 0.02], [0.18 + a * 0.35, 1.72 - Math.abs(a) * 0.1, 0.02], [0.18 + a * 0.75, 1.66 - Math.abs(a) * 0.25, 0.02]], 0.016, 8).bola(0.03, 0.18 + a * 0.78, 1.62 - Math.abs(a) * 0.26, 0.02, 1, 1.2, 1, 0, 0, 0, 8); } },
  papel: [[0x7fb1c4, AREIA]],
};
