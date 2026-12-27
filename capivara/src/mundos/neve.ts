/** Neve: boneco de neve, pinheiros nevados, pinguim e flocos de feltro. */
import * as THREE from 'three';
import type { Obra } from '../festas/obra';
import { varal, type Conjunto } from '../festas/pecas';
import { olhinho } from './arca';

export const NEVE = 0xf4f8fc;
const [CACHECOL, AZUL, CREME, FOLHA] = [0xc9696a, 0x86a9cc, 0xf3e8d3, 0x5c8f78];
/** Floco de raio 1, de feltro. */
export function floco(o: Obra, cor = 0xf7fbff, luz = 0.12): void {
  o.cor(cor, 0.9, 'pano', luz); for (let i = 0; i < 6; i++) o.em(0, 0, 0, () => { o.barra([0, 0, 0], [0, 0.94, 0], 0.075, 0.06, 7).bola(0.085, 0, 0.96, 0, 1, 1, 1, 0, 0, 0, 8); for (const [y, h] of [[0.42, 0.24], [0.68, 0.2]]) for (const l of [1, -1]) o.barra([0, y, 0], [l * h * 0.8, y + h * 0.75, 0], 0.055, 0.045, 6).bola(0.05, l * h * 0.8, y + h * 0.75, 0, 1, 1, 1, 0, 0, 0, 6); }, 0, 1, 0, (i * Math.PI) / 3); o.bola(0.15, 0, 0, 0.02, 1, 1, 0.8, 0, 0, 0, 12);
}
export const monte = (o: Obra, x: number, z: number, r: number, h = 0.28, y = 0): void => { o.cor(NEVE, 1, 'pedra', 0.06).bola(r, x, y - r * 0.05, z, 1.35, h, 0.95, 0, x * 1.7, 0, 22); };
function cachecol(o: Obra, y: number, r: number, cor: number): void {
  o.cor(cor, 0.95, 'pano').aro(r, r * 0.27, 0, y, 0.0, Math.PI / 2, 0, 0, 6.283, 30, 1, 1, 0.85).em(r * 0.55, y - 0.02, r * 0.85, () => { o.cor(cor, 0.95, 'pano').cubo(r * 0.55, r * 1.35, 0.06, 0, -r * 1.35, 0, -0.16, 0, 0.12, 0.03); for (let i = 0; i < 3; i++) o.cor(CREME, 0.95, 'pano').cubo(r * 0.56, 0.035, 0.064, 0.02 + i * 0.015, -r * (0.45 + i * 0.32), 0.02 + i * 0.012, -0.16, 0, 0.12, 0.012); });
}
/** Boneco de neve, 2 de altura. */
export function boneco(o: Obra): void {
  o.cor(NEVE, 0.95, 'pedra', 0.06).bola(0.56, 0, 0.46, 0, 1, 0.92, 0.95, 0, 0, 0, 30).bola(0.41, 0, 1.08, 0, 1, 0.94, 0.95, 0, 0, 0, 28).bola(0.33, 0, 1.6, 0, 1, 0.96, 0.96, 0, 0, 0, 28);
  cachecol(o, 1.36, 0.27, CACHECOL);
  for (const [y, z] of [[1.2, 0.375], [1.02, 0.385], [0.68, 0.49]]) o.cor(0x4c5364, 0.4).bola(0.042, 0, y, z, 1, 1, 0.6, 0, 0, 0, 12);
  o.cor(0xdf9450, 0.7).em(0, 1.58, 0.29, () => o.torno([[0.055, 0], [0.045, 0.06], [0.014, 0.26], [0.001, 0.275]], 0, 0, 0, 14), 0, 1, 1.62);
  for (const l of [1, -1]) { olhinho(o, 0.12 * l, 1.68, 0.285, 0.042); o.cor(0xe9b4ae, 0.95, 'pano').bola(0.055, 0.2 * l, 1.55, 0.25, 1, 0.65, 0.4, 0, 0, 0, 10); o.cor(0x7a563a, 0.9, 'madeira').fio([[0.36 * l, 1.12, 0.02], [0.62 * l, 1.24, 0.08], [0.86 * l, 1.46, 0.1]], 0.026, 12).barra([0.72 * l, 1.33, 0.09], [0.88 * l, 1.3, 0.14], 0.018, 0.014, 6).cor(AZUL, 0.95, 'pano').bola(0.1, 0.89 * l, 1.5, 0.1, 0.9, 1.15, 0.75, 0, 0, -0.4 * l, 14).bola(0.045, 0.82 * l, 1.5, 0.14, 1, 1.3, 0.9, 0, 0, 0.7 * l, 8); }
  o.cor(0x4c5364, 0.6); for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.31; o.bola(0.019, Math.sin(a) * 0.17, 1.51 - Math.cos(a) * 0.055, 0.318, 1, 1, 0.6, 0, 0, 0, 7); }
  // gorro de lã
  o.cor(AZUL, 0.95, 'pano').torno([[0.33, 0], [0.32, 0.12], [0.25, 0.27], [0.13, 0.37], [0.001, 0.4]], 0, 1.76, -0.02, 26, 1, -0.1).cor(CREME, 0.95, 'pano').aro(0.32, 0.055, 0, 1.78, -0.02, Math.PI / 2 - 0.1, 0, 0, 6.283, 30, 1, 1, 1.2).bola(0.085, 0, 2.17, -0.06, 1, 1, 1, 0, 0, 0, 12);
}
/** Pinguim de pano, 1,2 de altura. */
export function pinguim(o: Obra): void {
  const A = 0x5a6b8c;
  o.cor(A, 0.95, 'pano').bola(0.4, 0, 0.5, 0, 0.95, 1.16, 0.88, 0, 0, 0, 26).bola(0.29, 0, 1.0, 0, 1, 0.95, 0.95, 0, 0, 0, 24).cor(0xf6f1e6, 0.95, 'pano').bola(0.33, 0, 0.45, 0.2, 0.82, 1.06, 0.7, 0, 0, 0, 26);
  for (const l of [1, -1]) { o.cor(0xf6f1e6, 0.95, 'pano').bola(0.15, 0.1 * l, 1.0, 0.185, 0.88, 1.08, 0.82, 0, 0, 0, 20); olhinho(o, 0.1 * l, 1.05, 0.3, 0.036); o.cor(0xe9b0a6, 0.95, 'pano').bola(0.04, 0.165 * l, 0.94, 0.272, 1, 0.65, 0.4, 0, 0, 0, 8).cor(A, 0.95, 'pano').bola(0.24, 0.4 * l, 0.52, 0.02, 0.26, 1, 0.55, 0, 0, 0.42 * l, 14).cor(0xe5a85e, 0.8, 'pano').bola(0.13, 0.16 * l, 0.05, 0.2, 0.95, 0.38, 1.3, 0, 0.2 * l, 0, 14); }
  o.cor(0xe5a85e, 0.7).bola(0.062, 0, 0.965, 0.3, 1.1, 0.62, 1.1, 0, 0, 0, 12); cachecol(o, 0.79, 0.24, CACHECOL);
}
export function pinheiro(o: Obra, h = 2): void {
  o.em(0, 0, 0, () => { o.cor(0x7a563a, 0.9, 'madeira').tubo(0.08, 0.11, 0.4, 0, 0, 0, 0, 0, 0, 12); for (let i = 0; i < 4; i++) { const r = 0.62 - i * 0.135, y = 0.3 + i * 0.4; o.cor(FOLHA, 0.95, 'palha').varia(0.06).torno([[0.001, 0.05], [r * 0.7, -0.02], [r, -0.05], [r * 0.92, 0.04], [r * 0.38, 0.38], [0.001, 0.58]], 0, y, 0, 24).cor(NEVE, 1, 'pedra', 0.06).torno([[r * 0.9, 0.065], [r * 0.86, 0.1], [r * 0.36, 0.42], [0.001, 0.62]], 0, y, 0, 24); for (let k = 0; k < 9; k++) { const a = k * 0.698 + i; o.bola(0.075 - i * 0.009, Math.cos(a) * r * 0.9, y + 0.05, Math.sin(a) * r * 0.9, 1.2, 0.7, 1, 0, 0, 0, 8); } } }, 0, h / 2.1);
}
export function iglu(o: Obra): void {
  o.cor(0xe9f1f8, 0.95, 'pedra', 0.05).geo(new THREE.SphereGeometry(0.85, 36, 14, 0, 6.283, 0, Math.PI / 2), new THREE.Matrix4()); for (let i = 1; i < 5; i++) { const a = i * 0.29; o.cor(0xc6d7e6, 0.95).aro(0.855 * Math.cos(a), 0.012, 0, 0.855 * Math.sin(a), 0, Math.PI / 2, 0, 0, 6.283, 48); for (let k = 0; k < 12; k++) { const b = (k + (i % 2) * 0.5) * 0.5236, c = a - 0.145; o.bola(0.02, Math.cos(b) * 0.855 * Math.cos(c), 0.855 * Math.sin(c), Math.sin(b) * 0.855 * Math.cos(c), 0.6, 5.6, 0.6, Math.sin(b) * -c * 0.9, 0, Math.cos(b) * c * 0.9, 6); } }
  o.cor(0xdde8f2, 0.95, 'pedra', 0.05).aro(0.34, 0.1, 0, 0.02, 0.98, 0, 0, 0, Math.PI, 26, 1, 1.15, 2).cor(0x6e8bab, 1).tubo(0.33, 0.33, 0.03, 0, 0.02, 0.9, Math.PI / 2, 0, 0, 26); monte(o, 0.75, 0.6, 0.34); monte(o, -0.8, 0.55, 0.36);
}
function globo(o: Obra): void {
  o.cor(0xa9713f, 0.7, 'madeira').torno([[0.001, 0], [0.24, 0], [0.25, 0.06], [0.2, 0.13], [0.2, 0.16], [0.001, 0.16]], 0, 0, 0, 26); o.cor(NEVE, 1, 'pedra', 0.08).bola(0.2, 0, 0.17, 0, 1, 0.24, 1, 0, 0, 0, 18); o.em(-0.05, 0.19, 0, () => boneco(o), 0, 0.125); o.em(0.09, 0.19, -0.03, () => pinheiro(o, 2), 0, 0.13); o.cor(0xe7c078, 0.35).aro(0.2, 0.014, 0, 0.17, 0, Math.PI / 2, 0, 0, 6.283, 28).cor(0xffffff, 0.08, 'liso', 0.4).em(0, 0.33, 0, () => { o.aro(0.215, 0.004, 0, 0, 0, 0, 0, 0.6, 1.1, 14).aro(0.215, 0.004, 0, 0, 0, 0.5, 0.4, 2.1, 0.5, 10); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.035; o.bola(0.007, Math.cos(a) * r, -0.05 + (i % 5) * 0.045, Math.sin(a) * r + 0.03, 1, 1, 1, 0, 0, 0, 5); } });
}
export const conjuntoNeve: Conjunto = {
  varal: (o, g, b, n, t) => varal(o, g, b, Math.max(5, Math.round(n * 0.62)), CREME, (i) => { if (i % 2) o.em(0, -0.17 * t, 0, () => floco(o), 0, 0.14 * t); else { const c = [CACHECOL, AZUL, 0x7fae95][(i >> 1) % 3]; o.cor(c, 0.95, 'pano').bola(0.085 * t, 0, -0.15 * t, 0, 0.95, 1.2, 0.5, 0, 0, 0, 14).bola(0.04 * t, 0.085 * t, -0.13 * t, 0, 0.8, 1.35, 0.6, 0, 0, -0.55, 9).cor(CREME, 0.95, 'pano').cubo(0.135 * t, 0.045 * t, 0.075 * t, 0, -0.075 * t, 0, 0, 0, 0, 0.015); } }),
  parede: (o) => { o.em(0, 0, 0.02, () => floco(o, 0xf7fbff, 0.16), 0, 0.98); },
  mesa: (o) => globo(o),
  chao: (o) => { o.em(0, 0, 0, () => pinguim(o), 0.2, 1.05); monte(o, 0, 0, 0.42, 0.13); },
  cena: (o) => o.em(0, 0.06, -1.8, () => { monte(o, 0, 0, 1.25, 0.24, -0.1); o.em(-0.15, 0.04, 0, () => iglu(o), 0.15, 1.08); o.em(1.4, -0.14, 0.05, () => pinheiro(o, 2.2)); o.em(-1.5, -0.16, -0.05, () => pinheiro(o, 1.8)); o.em(0.85, -0.06, 0.8, () => pinguim(o), -0.35, 0.66); }, 0, 1.12),
  canto: (o) => { o.em(0, 0, 0, () => boneco(o), 0.15, 1.1); monte(o, 0, 0, 0.75, 0.18); o.em(0.85, 0, -0.5, () => pinheiro(o, 2.3)); },
  praca: (o) => { monte(o, 0, 0, 0.72, 0.2, 0.02); o.em(0, 0.1, 0, () => boneco(o), 0, 0.92); o.em(-0.58, 0.05, 0.2, () => pinguim(o), 0.4, 0.42); },
  papel: [[AZUL, CREME]],
};
