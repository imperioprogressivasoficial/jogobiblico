/** Como cada planta é em cada fase: 0 semente, 1 broto, 2 crescida, 3 no ponto. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import type { Cultura } from './dados';

const V = 0x5a9a3c, VC = 0x86bf4e, VE = 0x3f7a34;
/** Folha comprida, com a pontinha caída. */
function folha(o: Obra, x: number, y: number, z: number, a: number, comp: number, larg: number, abre: number, cor: number, bal = 0.5): void {
  o.cor(cor, 0.75, 'liso', 0, x * 3, bal).varia(0.09);
  o.em(x, y, z, () => o.bola(comp / 2, 0, comp * 0.47, 0, larg / comp, 1, 0.09, 0, 0, 0, 10), a, 1, abre);
}
const monte = (o: Obra, x: number, z: number, r = 0.13) => o.cor(0x5d3b26, 1, 'pedra').varia(0.08).bola(r, x, 0.02, z, 1, 0.5, 0.9, 0, 0, 0, 12);
function alface(o: Obra, x: number, f: number): void {
  const t = f === 1 ? 0.36 : f === 2 ? 0.7 : 1;
  o.em(x, 0.05, 0, () => { for (const [n, r, ab, c] of [[8, 0.14, 1.05, 0x6fae45], [7, 0.1, 0.72, 0x8cc656], [5, 0.05, 0.36, 0xb5dd77]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r * 9; folha(o, Math.sin(a) * r, 0, Math.cos(a) * r, a, 0.27, 0.23, ab, c, 0.15); } }, x * 5, t);
}
function cenoura(o: Obra, x: number, f: number): void {
  if (f === 3) o.cor(0xf08a35, 0.6).torno([[0.001, 0], [0.075, 0], [0.088, 0.05], [0.06, 0.09], [0.001, 0.1]], x, 0.03, 0, 14);
  const n = f === 1 ? 3 : f === 2 ? 6 : 9, h = f === 1 ? 0.16 : f === 2 ? 0.3 : 0.42;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + x, b = 0.22 + (i % 3) * 0.16;
    o.em(x, 0.1, 0, () => { o.cor(V, 0.85, 'liso', 0, a, 0.6).varia(0.1).barra([0, 0, 0], [0, h, 0], 0.012, 0.007, 5); for (let k = 0; k < 4; k++) for (const l of [-1, 1]) o.bola(0.05, l * 0.045, h * (0.45 + k * 0.17), 0, 0.95, 0.5, 0.25, 0, 0, l * 0.6, 7); }, a, 1, b);
  }
}
function girassol(o: Obra, x: number, f: number): void {
  const h = f === 1 ? 0.2 : f === 2 ? 0.52 : 0.8, i0 = Math.round(x * 10);
  o.cor(V, 0.8, 'liso', 0, x, 0.35).barra([x, 0, 0], [x, h, 0.02], 0.026, 0.02, 8);
  for (let i = 0; i < (f === 1 ? 2 : f === 2 ? 4 : 5); i++) folha(o, x, 0.08 + (h * i) / 6.5, 0, i * 2.6 + i0, f === 1 ? 0.15 : 0.25, f === 1 ? 0.08 : 0.15, 1.05, i % 2 ? V : VC, 0.35);
  if (f === 2) o.cor(VC, 0.8, 'liso', 0, x, 0.35).bola(0.085, x, h + 0.03, 0.03, 1, 1, 0.9).cor(0xf6c33c, 0.8, 'liso', 0, x, 0.35).bola(0.05, x, h + 0.08, 0.06);
  if (f === 3) o.em(x, h + 0.03, 0.06, () => {
    for (const [n, r, c, z] of [[14, 0.17, 0xf3b32c, 0], [14, 0.145, 0xffcf4d, 0.02]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + z * 11; o.cor(c, 0.75, 'pano', 0.06, x, 0.35).bola(0.085, Math.cos(a) * r, Math.sin(a) * r, z, 1, 0.42, 0.22, 0, 0, a, 8); }
    o.cor(0x6b3f22, 0.95, 'pedra', 0, x, 0.35).bola(0.115, 0, 0, 0.035, 1, 1, 0.4).cor(0x8c5a30, 0.95, 'pedra', 0, x, 0.35).aro(0.085, 0.018, 0, 0, 0.066);
  }, 0, 1, 0.18);
}
function milho(o: Obra, x: number, f: number): void {
  const h = f === 1 ? 0.18 : f === 2 ? 0.55 : 0.82;
  o.cor(0x7fae45, 0.8, 'liso', 0, x, 0.3).barra([x, 0, 0], [x, h, 0], 0.03, 0.018, 8);
  for (let i = 0; i < (f === 1 ? 3 : f === 2 ? 5 : 7); i++) folha(o, x, 0.05 + (h * i) / 9, 0, i * 2.45 + x, f === 1 ? 0.2 : 0.46, f === 1 ? 0.06 : 0.095, 0.62 + (i % 2) * 0.22, i % 2 ? V : VC, 0.45);
  if (f === 3) {
    for (const [l, y] of [[-1, 0.46], [1, 0.6]] as const) o.em(x + l * 0.05, y, 0.07, () => { o.cor(0xffce3f, 0.55); for (let k = 0; k < 6; k++) o.aro(0.034 - k * 0.0025, 0.021, 0, 0.05 + k * 0.034, 0, Math.PI / 2, 0, 0, 6.283, 12); o.bola(0.036, 0, 0.14, 0, 1, 3, 1); for (const a of [0.2, 2.3, 4.4]) folha(o, Math.sin(a) * 0.02, -0.03, Math.cos(a) * 0.02, a, 0.22, 0.11, 0.22, 0xa9cc62, 0.2); }, 0, 1, 0.12, -l * 0.42);
    for (let i = 0; i < 5; i++) o.cor(0xe6c274, 0.9, 'liso', 0, x, 0.5).barra([x, h - 0.02, 0], [x + Math.sin(i * 1.3) * 0.09, h + 0.17, Math.cos(i * 1.3) * 0.07], 0.01, 0.006, 5);
  }
}
function morango(o: Obra, x: number, f: number): void {
  const n = f === 1 ? 3 : f === 2 ? 7 : 9, h = f === 1 ? 0.12 : 0.2;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + x * 3, r = f === 1 ? 0.04 : 0.13; o.cor(V, 0.8, 'liso', 0, a, 0.25).barra([x, 0.04, 0], [x + Math.sin(a) * r, h, Math.cos(a) * r], 0.009, 0.007, 5); for (const b of [-0.85, 0, 0.85]) o.cor(i % 2 ? VE : V, 0.8, 'liso', 0, a, 0.25).varia(0.07).em(x + Math.sin(a) * r, h, Math.cos(a) * r, () => o.bola(0.062, 0, 0.05, 0, 0.82, 1, 0.2, 0, 0, 0, 9), a + b, 1, 1.12); }
  if (f === 2) for (const a of [0.3, 2.6]) { const [u, w] = [x + Math.sin(a) * 0.12, 0.05 + Math.cos(a) * 0.12]; for (let k = 0; k < 5; k++) o.cor(0xfffaf0, 0.8).bola(0.024, u + Math.cos(k * 1.257) * 0.028, 0.27, w + Math.sin(k * 1.257) * 0.028, 1, 0.4, 1, 0, 0, 0, 7); o.cor(0xf6c33c, 0.8).bola(0.016, u, 0.28, w); }
  if (f === 3) for (const [dx, y, z] of [[-0.12, 0.1, 0.17], [0.06, 0.075, 0.2], [0.15, 0.13, 0.12], [-0.02, 0.19, 0.17]]) { o.cor(0xe5342f, 0.42).torno([[0.001, -0.062], [0.026, -0.042], [0.046, 0], [0.042, 0.026], [0.001, 0.036]], x + dx, y, z, 12); for (let k = 0; k < 7; k++) { const a = k * 2.4; o.cor(0xffdf8a, 0.7).bola(0.0055, x + dx + Math.cos(a) * 0.04, y - 0.03 + (k % 3) * 0.02, z + Math.abs(Math.sin(a)) * 0.04, 1, 1.3, 1, 0, 0, 0, 5); } for (let k = 0; k < 5; k++) o.cor(VE, 0.8).bola(0.022, x + dx + Math.cos(k * 1.26) * 0.022, y + 0.036, z + Math.sin(k * 1.26) * 0.022, 1, 0.25, 0.6, 0, -k * 1.26, 0, 6); }
}
function melancia(o: Obra, x: number, f: number, i: number): void {
  const n = f === 1 ? 3 : f === 2 ? 7 : 8;
  if (f > 1) o.cor(V, 0.85).fio([[x - 0.3, 0.05, 0.1], [x - 0.12, 0.09, -0.06], [x + 0.08, 0.06, 0.06], [x + 0.3, 0.09, -0.08]], 0.014, 18);
  for (let k = 0; k < n; k++) { const u = f === 1 ? 0.05 : 0.31, a = k * 2.4 + i, [px, pz] = [x + Math.cos(a) * u * (0.45 + (k % 3) * 0.28), Math.sin(a) * 0.17 - 0.03], h = f === 1 ? 0.1 : 0.12 + (k % 2) * 0.05; for (const [b, t] of [[-0.75, 0.85], [0, 1], [0.75, 0.85]]) o.cor(k % 2 ? VE : V, 0.85, 'liso', 0, a, 0.2).varia(0.08).em(px, h, pz, () => o.bola(0.085 * t, 0, 0.065, 0, 0.62, 1, 0.18, 0, 0, 0, 9), a + b, f === 1 ? 0.7 : 1, 1.25); }
  if (f === 2) o.cor(0xf6c33c, 0.8); if (f === 2) for (let k = 0; k < 5; k++) o.bola(0.03, x + 0.05 + Math.cos(k * 1.257) * 0.035, 0.2, 0.12 + Math.sin(k * 1.257) * 0.035, 1, 0.4, 1, 0, 0, 0, 7);
  if (f === 3) { const [px, r] = [x + 0.02, 0.17]; o.cor(0x7dbb4a, 0.38).bola(r, px, r * 0.92, 0.12, 1.22, 1, 1, 0, 0, 0, 22); for (let k = 0; k < 7; k++) o.cor(0x2f6b34, 0.38).aro(r * 1.0, 0.017, px, r * 0.92, 0.12, (k / 7) * Math.PI, 0, 0, 6.283, 26, 1.22, 1, 1); o.cor(0x8a6a35, 0.9).fio([[px + r * 1.2, r, 0.12], [px + r * 1.4, r * 1.25, 0.1], [px + r * 1.45, r * 1.05, 0.04]], 0.012, 8); }
}
/** O canteiro inteiro, com as mudas da mesma planta; `uma`: só um pezinho, sem terra, para o saquinho de sementes. */
export function mudas(id: Cultura, f: number, uma = false): THREE.Group {
  const o = new Obra(), xs = uma ? [0] : id === 'melancia' ? [-0.27, 0.29] : [-0.36, 0, 0.36];
  xs.forEach((x, i) => {
    if (!uma) monte(o, x, 0, id === 'melancia' ? 0.17 : 0.13);
    if (!f) { o.cor(0xe9cf9a, 0.8).bola(0.02, x - 0.03, 0.09, 0.05, 1, 0.6, 0.8).bola(0.02, x + 0.035, 0.088, 0.03, 0.8, 0.6, 1); return; }
    o.em(0, 0.04, (i % 2) * 0.06 - 0.03, () => ({ alface, cenoura, girassol, milho, morango, melancia: (q: Obra, a: number, b: number) => melancia(q, a, b, i) })[id](o, x, f));
  });
  return o.fecha();
}
export function lagarta(): THREE.Group {
  const o = new Obra();
  for (let i = 0; i < 6; i++) o.cor(i % 2 ? 0x9ed14f : 0xc3e36f, 0.6).bola(0.056 - i * 0.003, -0.07 * i, 0.055 + Math.sin(i * 1.4) * 0.014, 0, 1, 1, 1, 0, 0, 0, 12);
  o.cor(0xf2c14a, 0.6).bola(0.07, 0.075, 0.085, 0, 1, 1, 1, 0, 0, 0, 14);
  for (const l of [-1, 1]) o.cor(0x2a1a12, 0.25).bola(0.016, 0.115, 0.105, 0.034 * l).cor(0xffffff, 0.2, 'liso', 0.6).bola(0.006, 0.127, 0.112, 0.036 * l).cor(0x6b3f22, 0.7).barra([0.08, 0.14, 0.02 * l], [0.1, 0.2, 0.045 * l], 0.006).bola(0.013, 0.1, 0.205, 0.045 * l).cor(0xf08a7a, 0.7).bola(0.014, 0.115, 0.075, 0.05 * l, 0.5, 1, 1);
  return o.fecha();
}
/** Borboleta com as asas soltas, para bater. */
export function borboleta(cor = 0xf28bb0): { g: THREE.Group; bate(t: number): void } {
  const g = new THREE.Group(), o = new Obra();
  o.cor(0x4a2f22, 0.7).capsula(0.02, 0.12, 0, 0, 0, Math.PI / 2).bola(0.028, 0, 0.005, 0.09).fio([[0, 0.01, 0.1], [0.03, 0.05, 0.14], [0.05, 0.07, 0.16]], 0.004, 6).fio([[0, 0.01, 0.1], [-0.03, 0.05, 0.14], [-0.05, 0.07, 0.16]], 0.004, 6);
  g.add(o.fecha());
  const asas = [-1, 1].map((l) => { const a = new Obra(); a.cor(cor, 0.7, 'pano', 0.1).bola(0.11, 0.11 * l, 0, 0.045, 1, 0.06, 0.85, 0, 0.5 * l, 0, 14).cor(cor, 0.7, 'pano', 0.1).varia(0.2).bola(0.08, 0.085 * l, 0, -0.07, 1, 0.07, 0.9, 0, 0, 0, 12).cor(0xfff3cf, 0.7, 'pano', 0.1).bola(0.032, 0.14 * l, 0.006, 0.055, 1, 0.15, 1); const x = a.fecha(); g.add(x); return x; });
  return { g, bate: (t) => { const q = 0.35 + Math.sin(t * 15) * 0.85; asas[0].rotation.z = -q; asas[1].rotation.z = q; } };
}
