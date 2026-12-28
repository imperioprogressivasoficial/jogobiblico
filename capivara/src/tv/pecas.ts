/** O que aparece nas histórias da TV: figurino, casas, muralha, fornalha, trigo, corvo... Cada peça numa malha só. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import { Obra } from '../festas/obra';
import { faz, pomba } from '../fe/pecas';
import { coroa as coroaDaCabeca } from './figurino';

type P3 = [number, number, number];
const M = Math.PI;
export { faz, coroaDaCabeca };
const PEDRA = [0xd9c39a, 0xcfb88d, 0xe2cea8, 0xc7ae82], TABUA = [0xa9713f, 0x9c6536, 0xb47c48];

/* ---------- chão e paredes ---------- */
export function chao(cor: number): THREE.Mesh { const c = new THREE.Mesh(chaoLargo(50), new THREE.MeshStandardMaterial({ color: cor, roughness: 1 })); c.rotation.x = -M / 2; c.receiveShadow = true; return c; }
/** Areia, dunas, pedras e uns matinhos secos. */
export const dunas = (cor = 0xe3c085): THREE.Group => faz((o) => {
  for (const [x, z, r, h] of [[-7, -13, 6.5, 1.9], [5.5, -14, 7.5, 2.4], [-0.5, -18, 9, 2.1], [12, -12, 6, 1.6], [-14, -12, 6, 1.5]]) o.cor(cor, 1).varia(0.05).bola(r, x, 0, z, 1, h / r, 0.7, 0, 0, 0, 34);
  for (const [x, z, t] of [[-3.1, -2.6, 0.34], [3.3, -3.2, 0.42], [-4.4, -5, 0.5], [4.9, -5.4, 0.36], [2.7, -5.8, 0.24]]) o.cor(0xc09a63, 1, 'pedra').varia(0.08).bola(t, x, t * 0.3, z, 1.25, 0.8, 1, 0, x, 0, 14).bola(t * 0.55, x + t, t * 0.2, z + 0.1, 1.1, 0.8, 1, 0, z, 0, 12);
  for (const [x, z] of [[-2.7, -1.9], [3.7, -2.4], [-3.9, -3.8], [2.2, -4.6]]) for (let k = 0; k < 7; k++) { const a = k * 0.9; o.cor(0xa9a05a, 0.95, 'palha', 0, 0, 0.4).tubo(0.003, 0.015, 0.2 + (k % 3) * 0.07, x + Math.cos(a) * 0.06, 0, z + Math.sin(a) * 0.06, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4, 5); }
});
/** Sala por dentro: parede de barro, tapete, janelinha e prateleira de potes. `rica`: palácio com colunas e cortina. */
export const sala = (rica = false, parede = 0xe7c99b): THREE.Group => faz((o) => {
  if (!rica) {
    o.cor(0xc79a68, 0.95, 'pedra').cubo(12, 0.04, 9, 0, -0.03, -1.2, 0, 0, 0, 0.01).cor(parede, 1, 'pedra').cubo(12, 5.4, 0.3, 0, 0, -2.75, 0, 0, 0, 0.02);
    o.cor(0xb98a5a, 0.95, 'madeira').cubo(12, 0.16, 0.1, 0, 0, -2.57, 0, 0, 0, 0.02);
    for (let i = 0; i < 9; i++) o.cor(TABUA[i % 3], 0.9, 'madeira').tubo(0.07, 0.07, 1.2, -4.8 + i * 1.2, 3.0, -2.6, M / 2, 0, 0, 10);
    o.em(-1.95, 1.35, -2.6, () => { o.cor(0x7d5530, 0.9, 'madeira').cubo(0.86, 1.0, 0.1, 0, 0, 0, 0, 0, 0, 0.08).cor(0x9ed4ee, 0.7, 'liso', 0.55).cubo(0.68, 0.82, 0.1, 0, 0.09, 0.02, 0, 0, 0, 0.06).cor(0x7d5530, 0.9, 'madeira').cubo(0.05, 0.84, 0.08, 0, 0.08, 0.06).cubo(0.7, 0.05, 0.08, 0, 0.47, 0.06); });
    o.cor(0x8f5f36, 0.9, 'madeira').cubo(1.5, 0.08, 0.34, 2.15, 1.42, -2.44); for (const [x, c, t] of [[1.7, 0xc96f45, 1], [2.1, 0xe0a75e, 0.8], [2.55, 0xa85a3c, 1.1]] as const) o.em(x, 1.5, -2.42, () => pote(o, c), 0, 0.3 * t);
    o.cor(0xb8553f, 0.95, 'pano').cubo(3.6, 0.03, 2.1, 0, 0.005, -0.2, 0, 0, 0, 0.012).cor(0xf0d9a4, 0.95, 'pano').cubo(3.2, 0.034, 1.7, 0, 0.005, -0.2, 0, 0, 0, 0.012).cor(0x3f7f86, 0.95, 'pano').cubo(2.9, 0.038, 1.4, 0, 0.005, -0.2, 0, 0, 0, 0.012);
    return;
  }
  for (let i = 0; i < 7; i++) for (let k = 0; k < 6; k++) o.cor((i + k) % 2 ? 0xf2e4cb : 0xd9b98c, 0.4, 'pedra').cubo(1.5, 0.05, 1.5, -4.5 + i * 1.5, -0.045, -3 + k * 1.5, 0, 0, 0, 0.012);
  o.cor(0x9c5a6b, 0.95, 'pedra').cubo(13, 6, 0.3, 0, 0, -3.35, 0, 0, 0, 0.02).cor(0xe8c36a, 0.5).cubo(13, 0.14, 0.12, 0, 0.35, -3.18).cubo(13, 0.14, 0.12, 0, 3.55, -3.18);
  for (const x of [-3.7, -2.35, 2.35, 3.7]) { o.cor(0xf5ead3, 0.6, 'pedra').tubo(0.2, 0.24, 3.6, x, 0.2, -2.75, 0, 0, 0, 20).cor(0xe8c36a, 0.45).cubo(0.62, 0.2, 0.62, x, 0, -2.75, 0, 0, 0, 0.04).cubo(0.6, 0.18, 0.6, x, 3.7, -2.75, 0, 0, 0, 0.04); for (let k = 0; k < 8; k++) o.cor(0xe6d6b8, 0.7).tubo(0.026, 0.028, 3.5, x + Math.cos(k * 0.785) * 0.21, 0.25, -2.75 + Math.sin(k * 0.785) * 0.21, 0, 0, 0, 6); }
  for (const l of [-1, 1]) for (let k = 0; k < 7; k++) o.cor(k % 2 ? 0x3f6f9c : 0x4b80b3, 0.9, 'pano').capsula(0.1, 2.6, l * (1.35 + k * 0.1), 2.2, -3.12, 0, 0, l * -0.03 * k);
  o.cor(0xb8433f, 0.95, 'pano').cubo(1.5, 0.03, 7, 0, 0.006, 0.5, 0, 0, 0, 0.012).cor(0xe8c36a, 0.7, 'pano').cubo(1.66, 0.026, 7, 0, 0.005, 0.5, 0, 0, 0, 0.012);
});
export function pote(o: Obra, cor = 0xc96f45): void { o.cor(cor, 0.75).torno([[0.001, 0], [0.24, 0], [0.42, 0.22], [0.46, 0.46], [0.34, 0.74], [0.22, 0.84], [0.22, 0.92], [0.3, 0.98], [0.25, 0.98], [0.17, 0.9], [0.001, 0.86]], 0, 0, 0, 26).cor(0xf0d9a4, 0.8).aro(0.448, 0.018, 0, 0.52, 0, M / 2).aro(0.465, 0.014, 0, 0.42, 0, M / 2); }
/** Casa de barro, por fora. A porta fica aberta. `buraco`: sem um pedaço do telhado. */
export const casa = (cor = 0xe9d2a6, buraco = false): THREE.Group => faz((o) => {
  const L = 2.5, A = 1.75;
  o.cor(cor, 1, 'pedra').cubo(L, A, 0.16, 0, 0, -0.9).cubo(0.16, A, 1.9, -L / 2 + 0.08, 0, 0).cubo(0.16, A, 1.9, L / 2 - 0.08, 0, 0).cubo(0.8, A, 0.16, -0.85, 0, 0.87).cubo(0.8, A, 0.16, 0.85, 0, 0.87).cubo(1, 0.45, 0.16, 0, A - 0.45, 0.87);
  o.cor(0x5b3a22, 1).cubo(0.9, 1.3, 0.05, 0, 0, 0.74, 0, 0, 0, 0.01);
  o.cor(0x8f5f36, 0.9, 'madeira').cubo(0.1, 1.36, 0.22, -0.48, 0, 0.88).cubo(0.1, 1.36, 0.22, 0.48, 0, 0.88).cubo(1.1, 0.1, 0.24, 0, 1.3, 0.88);
  o.cor(0x5b3a22, 1).cubo(0.3, 0.34, 0.05, 0.86, 0.75, 0.94, 0, 0, 0, 0.01).cor(0x8f5f36, 0.9, 'madeira').cubo(0.4, 0.06, 0.12, 0.86, 0.7, 0.97);
  if (buraco) for (const [x, w] of [[-0.9, 0.7], [0.9, 0.7]]) o.cor(0xd8b983, 1, 'pedra').cubo(w, 0.14, 2.06, x, A, 0); else o.cor(0xd8b983, 1, 'pedra').cubo(L + 0.16, 0.14, 2.06, 0, A, 0);
  for (let i = 0; i < 5; i++) o.cor(0x8f5f36, 0.9, 'madeira').tubo(0.05, 0.05, 0.3, -1 + i * 0.5, A - 0.14, 0.92, M / 2, 0, 0, 8);
  o.cor(cor, 1, 'pedra'); for (const [x, z, w, d] of [[0, 0.97, L + 0.16, 0.12], [0, -0.97, L + 0.16, 0.12], [-L / 2 - 0.02, 0, 0.12, 2.0], [L / 2 + 0.02, 0, 0.12, 2.0]]) o.cubo(w, 0.18, d, x, A + 0.13, z);
});
/** Fileira de casinhas ao longe. */
export const cidade = (n = 7): THREE.Group => faz((o) => { for (let i = 0; i < n; i++) { const w = o.s(1.0, 1.7), h = o.s(0.9, 2.1), x = (i - (n - 1) / 2) * 1.5; o.cor(PEDRA[i % 4], 1, 'pedra').cubo(w, h, 1.2, x, 0, o.s(-0.6, 0.6)).cubo(w + 0.12, 0.12, 1.32, x, h, 0).cor(0x5b3a22, 1).cubo(0.24, 0.5, 0.06, x - w * 0.2, 0, 1.18).cubo(0.18, 0.2, 0.06, x + w * 0.2, h * 0.6, 1.18); } });
export const tenda = (cor = 0xc9764c): THREE.Group => faz((o) => {
  const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.lineTo(-0.14, 1.7); s.lineTo(0.14, 1.7); s.lineTo(1.35, 0); s.lineTo(0.42, 0); s.lineTo(0, 1.15); s.lineTo(-0.42, 0); s.closePath();
  o.cor(cor, 0.95, 'pano').forma(s, 0.06, 0, 0, 0.8); for (const l of [-1, 1]) o.cor(cor, 0.95, 'pano').varia(0.05).cubo(0.07, 2.12, 1.9, l * 0.74, -0.03, -0.12, 0, 0, l * 0.616);
  o.cor(0x5b3a22, 1).cubo(1.5, 0.9, 0.05, 0, 0, -0.98); for (const l of [-1, 1]) for (let k = 0; k < 3; k++) o.cor(0xf3e0b8, 0.95, 'pano').cubo(0.074, 0.12, 1.92, l * (1.08 - k * 0.36), 0.35 + k * 0.5, -0.12, 0, 0, l * 0.616);
  o.cor(0x8f5f36, 0.9, 'madeira').barra([0, 0, 0.86], [0, 1.95, 0.86], 0.035);
});
/* ---------- plantas e água ---------- */
export const arvore = (folha = 0x6da544, fruta = 0): THREE.Group => faz((o) => {
  o.cor(0x8a5a34, 0.95, 'madeira').tubo(0.13, 0.22, 1.35, 0, 0, 0, 0, 0, 0, 12).barra([0, 1.0, 0], [-0.5, 1.6, 0.1], 0.08, 0.05).barra([0, 1.05, 0], [0.52, 1.62, 0], 0.08, 0.05);
  for (const [x, y, z, r] of [[0, 2.1, 0, 0.75], [-0.62, 1.8, 0.1, 0.52], [0.64, 1.82, 0.05, 0.54], [0.25, 2.55, -0.1, 0.5], [-0.32, 2.45, 0.1, 0.48]]) o.cor(folha, 0.95, 'palha', 0, 0, 0.12).varia(0.08).bola(r, x, y, z, 1, 0.86, 0.9, 0, 0, 0, 18);
  if (fruta) for (const [x, y, z] of [[-0.5, 1.75, 0.55], [0.1, 2.0, 0.72], [0.6, 1.75, 0.5], [-0.15, 2.55, 0.52], [0.42, 2.4, 0.48]]) o.cor(fruta, 0.45).bola(0.09, x, y, z, 1, 1, 1, 0, 0, 0, 12);
});
/** Moitinha de trigo ou de junco. */
export const moita = (cor = 0xe2b84f, alto = 0.75, n = 9, espiga = true): THREE.Group => faz((o) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.05 + (i / n) * 0.2, h = alto * o.s(0.82, 1.1), [x, z] = [Math.cos(a) * r, Math.sin(a) * r]; o.cor(cor, 0.9, 'palha', 0, 0, 0.7).varia(0.08).tubo(0.008, 0.014, h, x, 0, z, z * 0.5, 0, -x * 0.5, 5); if (espiga) o.cor(cor === 0xe2b84f ? 0xf0cf6a : 0x9a6a3c, 0.85, 'palha', 0, 0, 0.7).varia(0.06).capsula(0.032, 0.13, x + x * h * 0.5, h, z + z * h * 0.5, 0, 0, -x); } });
export const feixe = (o: Obra): void => { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.02 + i * 0.009; o.cor(0xe2b84f, 0.9, 'palha').varia(0.08).barra([Math.cos(a) * r * 1.7, -0.3, Math.sin(a) * r * 1.7], [Math.cos(a) * r * 2.4, 0.36, Math.sin(a) * r * 2.4], 0.011, 0.009, 5).cor(0xf0cf6a, 0.85, 'palha').capsula(0.028, 0.1, Math.cos(a) * r * 2.6, 0.4, Math.sin(a) * r * 2.6); } o.cor(0xb8553f, 0.9, 'pano').aro(0.13, 0.028, 0, 0, 0, M / 2); };
/** Faixa de rio que passa na frente ou atrás. */
export function rio(largo = 1.6, cor = 0x55b3d6): THREE.Group {
  const g = faz((o) => { o.cor(0xd8bd86, 1).cubo(30, 0.05, largo + 0.5, 0, -0.02, 0, 0, 0, 0, 0.02).cor(cor, 0.22, 'liso', 0.08).cubo(30, 0.05, largo, 0, 0.0, 0, 0, 0, 0, 0.02); });
  const brilho = faz((o) => { for (let i = 0; i < 26; i++) o.cor(0xe6f8ff, 0.4, 'liso', 0.3).capsula(0.012, o.s(0.15, 0.4), -13 + i * 1.02, 0.055, o.s(-largo * 0.42, largo * 0.42), 0, 0, M / 2, 1, 1, 0.4); });
  brilho.name = 'brilho'; g.add(brilho); return g;
}
export const muda = (cor = 0x6fae45): THREE.Group => faz((o) => { o.cor(0x5f9a34, 0.9, 'liso', 0, 0, 0.4).tubo(0.014, 0.02, 0.3, 0, 0, 0, 0, 0, 0, 7); for (const l of [-1, 1]) o.cor(cor, 0.85, 'liso', 0, 0, 0.4).bola(0.1, l * 0.1, 0.27, 0, 1.2, 0.3, 0.7, 0, 0, l * 0.5, 12); });
export const espinhos = (o: Obra): void => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05, h = 0.2 + (i % 3) * 0.09, A = [Math.cos(a) * 0.46, 0, Math.sin(a) * 0.24], B = [Math.cos(a + 1.3) * 0.1, h * 1.25, Math.sin(a + 1.3) * 0.1], C = [Math.cos(a + 2.6) * 0.44, 0, Math.sin(a + 2.6) * 0.24];
    o.cor(o.um([0x6f7a3c, 0x7c6b41, 0x5f6e38]), 0.95, 'madeira').fio([A, B, C] as [number, number, number][], 0.02, 16);
    for (let k = 1; k < 7; k++) { const t = k / 7, p = [0, 1, 2].map((j) => (1 - t) * (1 - t) * A[j] + 2 * t * (1 - t) * (B[j] * 1.5 - (A[j] + C[j]) * 0.25) + t * t * C[j]); o.cor(0xa98d5a, 0.8).tubo(0.001, 0.014, 0.075, p[0], p[1] + 0.005, p[2], (k % 3 - 1) * 0.9, 0, (k % 2 ? 1 : -1) * 0.8, 5); }
  }
};
/* ---------- bichinhos ---------- */
export const corvo = (): ReturnType<typeof pomba> => pomba(false, 0x3b3a4c, 0x55546c);
export const passarinho = (n = 0): ReturnType<typeof pomba> => pomba(false, [0x6fa8d8, 0xf0c04e, 0xe0705a][n % 3], [0xe8f2fb, 0xfff3cf, 0xfbe0d4][n % 3]);
/** Bebê enroladinho no pano. */
export const bebe = (pano = 0xf5efe2): THREE.Group => faz((o) => {
  o.cor(pano, 0.95, 'pano').capsula(0.15, 0.24, 0, 0, 0, 0, 0, M / 2, 1, 1, 0.92).cor(0xf6c9a0, 0.8).bola(0.125, 0.3, 0.03, 0, 1, 1, 0.95, 0, 0, 0, 20).cor(pano, 0.95, 'pano').aro(0.12, 0.036, 0.265, 0.02, 0, 0, M / 2 - 0.3, 0, M * 2, 22);
  for (const l of [-1, 1]) o.cor(0x2b1712, 0.6).aro(0.022, 0.006, 0.335 + l * 0.0, 0.06 + l * 0.0, l * 0.05, 0.1, M / 2, 0, M, 10).cor(0xf09a8e, 0.9).bola(0.022, 0.4, 0.015, l * 0.07, 0.5, 0.8, 1, 0, 0, 0, 8);
  for (const k of [-0.1, 0.06]) o.cor(0xd8a35e, 0.9, 'pano').aro(0.156, 0.013, k, 0, 0, 0, M / 2, 0, M * 2, 20);
});
export const cestinho = (o: Obra): void => { for (let k = 0; k < 6; k++) o.cor(k % 2 ? 0xc49357 : 0xb07f45, 0.95, 'palha').aro(0.3 + k * 0.022, 0.034, 0, 0.03 + k * 0.05, 0, M / 2, 0, 0, M * 2, 30, 1.45, 1, 1); o.cor(0x9c6d38, 0.95, 'palha').tubo(0.3, 0.28, 0.04, 0, 0, 0, 0, 0, 0, 24).cor(0xf5efe2, 0.95, 'pano').bola(0.3, 0, 0.13, 0, 1.4, 0.35, 0.95, 0, 0, 0, 20); };
/* ---------- objetos ---------- */
export const tijolo = (o: Obra, i = 0): void => { o.cor([0xc9764c, 0xb8643e, 0xd58a5c][i % 3], 0.95, 'pedra').cubo(0.44, 0.2, 0.26, 0, 0, 0, 0, 0, 0, 0.025); };
export const banana = (o: Obra): void => { o.cor(0xf6d04a, 0.6).fio([[-0.2, 0.12, 0], [-0.1, 0.02, 0], [0.05, 0, 0], [0.2, 0.1, 0]], 0.055, 16).cor(0x7a5a2a, 0.8).bola(0.045, -0.21, 0.13, 0, 1, 1, 1, 0, 0, 0, 8).bola(0.04, 0.21, 0.11, 0, 1, 1, 1, 0, 0, 0, 8); };
export const saco = (cor = 0xd9b277): THREE.Group => faz((o) => { o.cor(cor, 0.95, 'pano').torno([[0.001, 0], [0.24, 0.02], [0.3, 0.2], [0.25, 0.42], [0.11, 0.53], [0.19, 0.64], [0.13, 0.63], [0.001, 0.56]], 0, 0, 0, 22).cor(0x8a5a34, 0.9, 'pano').aro(0.115, 0.024, 0, 0.53, 0, M / 2); });
export const moedas = (o: Obra): void => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * 0.075; o.cor(0xf3c544, 0.3, 'liso', 0.1).tubo(0.075, 0.075, 0.022, Math.cos(a) * r, Math.max(0, 0.2 - r * 0.5) + (i % 3) * 0.012, Math.sin(a) * r, o.s(-0.4, 0.4), 0, o.s(-0.4, 0.4), 16); } };
export const bauOuro = (o: Obra): void => { o.cor(0x9c6536, 0.9, 'madeira').cubo(0.8, 0.42, 0.5, 0, 0, 0).cor(0xe8c36a, 0.4).cubo(0.84, 0.06, 0.54, 0, 0.38, 0).cubo(0.1, 0.44, 0.54, -0.28, 0, 0).cubo(0.1, 0.44, 0.54, 0.28, 0, 0); o.em(0, 0.4, 0, () => moedas(o), 0, 1.05); };
/** Trombeta de chifre. */
export const trombeta = (o: Obra): void => { o.cor(0xe8d3a8, 0.6).fio([[0, 0, 0], [0.02, 0.05, 0.16], [0.04, 0.16, 0.3], [0.05, 0.32, 0.38]], 0.05, 18).cor(0xb98850, 0.7).tubo(0.13, 0.05, 0.16, 0.05, 0.3, 0.38, 0.1, 0, 0, 16).cor(0xe8c36a, 0.4).aro(0.128, 0.016, 0.05, 0.46, 0.4, M / 2 + 0.1); };
export const trono = (o: Obra): void => {
  o.cor(0xe8c36a, 0.4).cubo(1.5, 0.14, 1.2, 0, 0, 0.1).cubo(1.2, 0.14, 1.0, 0, 0.14, 0).cor(0xc99a3e, 0.45).cubo(0.94, 0.3, 0.66, 0, 0.26, 0).cor(0xb8433f, 0.9, 'pano').cubo(0.82, 0.1, 0.6, 0, 0.54, 0.02, 0, 0, 0, 0.05);
  o.cor(0xe8c36a, 0.4).cubo(1.04, 1.66, 0.14, 0, 0.28, -0.36, 0, 0, 0, 0.06).cor(0xb8433f, 0.9, 'pano').cubo(0.78, 1.2, 0.06, 0, 0.62, -0.28, 0, 0, 0, 0.06); for (const l of [-1, 1]) o.cor(0xe8c36a, 0.4).cubo(0.13, 0.36, 0.62, l * 0.5, 0.5, 0, 0, 0, 0, 0.05).bola(0.1, l * 0.48, 1.98, -0.36, 1, 1, 1, 0, 0, 0, 14); o.cor(0x5fa8c8, 0.25).bola(0.11, 0, 1.98, -0.32, 1, 1.2, 0.7, 0, 0, 0, 14);
};
export const cama = (cor = 0x7fa7c9): THREE.Group => faz((o) => { o.cor(0x9c6536, 0.9, 'madeira').cubo(1.0, 0.2, 1.7, 0, 0, 0, 0, 0, 0, 0.03).cor(0xf5efe2, 0.95, 'pano').cubo(0.9, 0.13, 1.6, 0, 0.18, 0, 0, 0, 0, 0.06).cubo(0.6, 0.12, 0.3, 0, 0.29, -0.58, 0.15, 0, 0, 0.06).cor(cor, 0.95, 'pano').cubo(0.96, 0.1, 1.06, 0, 0.26, 0.28, 0, 0, 0, 0.045); });
export const lampada = (o: Obra): void => { o.cor(0xc96f45, 0.7).torno([[0.001, 0], [0.1, 0], [0.17, 0.06], [0.12, 0.13], [0.001, 0.14]], 0, 0, 0, 18).barra([0.1, 0.08, 0], [0.24, 0.12, 0], 0.04, 0.03).cor(0xffb84a, 0.5, 'liso', 1.2, 0.3).bola(0.05, 0.25, 0.2, 0, 0.8, 1.6, 0.8, 0, 0, 0, 10).halo(0.25, 0.22, 0, 0xffc46a, 1.1, 0.3, 0.6); };
export const mesa = (o: Obra): void => { o.cor(0xa9713f, 0.85, 'madeira').cubo(2.6, 0.1, 0.9, 0, 0.56, 0, 0, 0, 0, 0.03).cor(0xf5efe2, 0.95, 'pano').cubo(2.2, 0.03, 0.96, 0, 0.655, 0, 0, 0, 0, 0.012).cubo(2.2, 0.26, 0.02, 0, 0.42, 0.48, 0, 0, 0, 0.01); for (const x of [-1.1, 1.1]) for (const z of [-0.32, 0.32]) o.cor(0x8f5f36, 0.9, 'madeira').cubo(0.1, 0.56, 0.1, x, 0, z); for (const [x, c] of [[-0.8, 0xe8963a], [-0.55, 0xc8443c], [-0.68, 0x8fbf4a]] as const) o.cor(c, 0.5).bola(0.1, x, 0.77, 0.05 + (c % 7) * 0.02, 1, 1, 1, 0, 0, 0, 14); o.cor(0xd9a05c, 0.9).bola(0.17, 0.75, 0.75, 0, 1.5, 0.7, 1, 0, 0, 0, 18); for (const x of [-0.15, 0.2]) o.cor(0xc96f45, 0.7).tubo(0.075, 0.055, 0.16, x, 0.68, 0.12, 0, 0, 0, 14); };
export const estatua = (o: Obra): void => { const c = () => o.cor(0xf0bf3f, 0.25, 'liso', 0.12); c().cubo(1.3, 0.3, 1.1).cubo(1.05, 0.22, 0.9, 0, 0.3, 0).tubo(0.3, 0.42, 1.2, 0, 0.5, 0, 0, 0, 0, 22).bola(0.46, 0, 1.75, 0, 1.1, 1, 0.8, 0, 0, 0, 24).bola(0.34, 0, 2.45, 0, 1, 1.05, 0.95, 0, 0, 0, 24); for (const l of [-1, 1]) c().barra([l * 0.45, 1.95, 0], [l * 0.52, 1.25, 0.18], 0.12, 0.1).cor(0x8a5a1c, 0.5).bola(0.04, l * 0.12, 2.5, 0.31, 1, 1, 0.5, 0, 0, 0, 10); for (let i = 0; i < 5; i++) c().tubo(0.01, 0.07, 0.26, Math.sin((i - 2) * 0.5) * 0.24, 2.7, Math.cos((i - 2) * 0.5) * 0.12, 0, 0, -(i - 2) * 0.12, 8); };
/** Fornalha de tijolo com a boca grande. O fogo é outra peça, para dançar. */
export const fornalha = (): THREE.Group => faz((o) => {
  for (let y = 0; y < 13; y++) for (let i = 0; i < 9; i++) { const x = -1.8 + i * 0.45 + (y % 2) * 0.22, h = y * 0.2 + 0.1; if (Math.abs(x) < 1.28 && h < (Math.abs(x) < 0.7 ? 1.95 : 1.95 - (Math.abs(x) - 0.7) * 0.9)) continue; if (Math.abs(x) > 2.0 - y * 0.04) continue; o.em(x, y * 0.2, 0, () => tijolo(o, i * 5 + y * 3)); }
  o.cor(0x4a241a, 1).cubo(3.4, 2.4, 0.1, 0, 0, -1.35).cor(0x5e2e20, 1, 'pedra').cubo(0.1, 2.3, 1.4, -1.6, 0, -0.65).cubo(0.1, 2.3, 1.4, 1.6, 0, -0.65).cor(0x6b3524, 1, 'pedra').cubo(3.3, 0.04, 1.6, 0, 0, -0.6);
  o.cor(0x9c4f34, 0.95, 'pedra').tubo(0.5, 0.7, 0.9, 0, 2.55, -0.5, 0, 0, 0, 18);
});
export const fogo = (): THREE.Group => faz((o) => { for (let i = 0; i < 13; i++) { const x = -1.2 + i * 0.2, h = o.s(0.35, 0.95); o.cor([0xff7a2e, 0xffa53a, 0xffd052][i % 3], 0.8, 'liso', 0.9, 0.1 + (i % 7) * 0.13, 1.2).torno([[0.001, 0], [0.12, 0.05], [0.13, h * 0.3], [0.06, h * 0.7], [0.001, h]], x, 0, o.s(-0.12, 0.12), 10); } o.halo(0, 0.5, 0.1, 0xff9a3a, 3.2, 0.4, 0.5); });
/** Pedra redonda da porta do túmulo, em pé. */
export const pedrao = (o: Obra): void => { o.cor(0xb9a98a, 1, 'pedra').tubo(0.82, 0.82, 0.3, 0, 0.82, -0.15, M / 2, 0, 0, 30).cor(0xa7977a, 1, 'pedra').aro(0.6, 0.04, 0, 0.82, 0.15).bola(0.12, 0, 0.82, 0.13, 1, 1, 0.5, 0, 0, 0, 12); };
export const tumulo = (): THREE.Group => faz((o) => { for (const [x, y, z, r] of [[0, 0.5, -1.4, 2.0], [-1.7, 0.2, -1.2, 1.3], [1.8, 0.2, -1.2, 1.4], [0.5, 1.7, -1.7, 1.2], [-0.8, 1.6, -1.6, 1.1]]) o.cor(PEDRA[1], 1, 'pedra').varia(0.08).bola(r, x, y, z, 1.05, 0.92, 0.72, 0, x, 0, 22); o.cor(0x3a2a22, 1).bola(0.72, 0, 0.74, 0.02, 1, 1.05, 0.16, 0, 0, 0, 26); for (const [x, z] of [[-1.9, 0.3], [1.95, 0.35], [1.4, 0.55]]) { for (let k = 0; k < 6; k++) { const a = k * 1.05; o.cor([0xffffff, 0xf7a8bd, 0xffd45c][k % 3], 0.8).bola(0.05, x + Math.cos(a) * 0.14, 0.2 + (k % 2) * 0.06, z + Math.sin(a) * 0.1, 1, 0.6, 1, 0, 0, 0, 8).cor(0x5f9a34, 0.9).tubo(0.007, 0.01, 0.2, x + Math.cos(a) * 0.14, 0, z + Math.sin(a) * 0.1, 0, 0, 0, 5); } } });
export const esteira = (o: Obra): void => { o.cor(0xd9b277, 0.95, 'palha').cubo(0.85, 0.07, 1.3, 0, 0, 0, 0, 0, 0, 0.03).cor(0xb8553f, 0.95, 'pano').cubo(0.87, 0.074, 0.14, 0, 0, -0.45, 0, 0, 0, 0.02).cubo(0.87, 0.074, 0.14, 0, 0, 0.45, 0, 0, 0, 0.02); };
/** Luz de Deus: quentinha, sem rosto e sem forma de bicho. */
export const luz = (tam = 1): THREE.Group => faz((o) => { o.halo(0, 0, 0, 0xffe9a6, 3.7 * tam, 0, 0.62).halo(0, 0, 0, 0xffffff, 1.5 * tam, 0, 0.85); for (let i = 0; i < 7; i++) { const a = i * 0.9; o.halo(Math.cos(a) * 0.9 * tam, Math.sin(a) * 0.7 * tam, 0, 0xffe08a, 0.5 * tam, 0.1 + i * 0.13, 0.8); } });
export const brisa = (o: Obra): void => { for (let i = 0; i < 24; i++) o.halo(o.s(-3, 3), o.s(0.4, 3), o.s(-2, 1), 0xffe9a8, o.s(0.12, 0.3), o.s(0.1, 1), 0.9); };
/** Pano do José: listras de todas as cores, preso nas costas e nos ombros. */
export const LISTRAS = [0xd8483f, 0xf2a03d, 0xf6d04a, 0x67ad4a, 0x3f8fc4, 0x8a5fb0];
export const curativo = (o: Obra): void => { o.cor(0xfffaf0, 0.95, 'pano').aro(0.53, 0.075, 0, -0.28, 0.0, M / 2 - 0.16, 0, 0, M * 2, 30, 1, 1, 1); };
export const corda = (o: Obra): void => { o.cor(0xc9a468, 0.95, 'palha').tubo(0.018, 0.018, 1, 0, 0, 0, 0, 0, 0, 7); };
export type Voa = ReturnType<typeof pomba>;
export type { P3 };
/** Rola a pedra redonda no chão: `ang` é o quanto ela já virou, `x` o lugar do meio dela. */
export function rola(p: THREE.Object3D, x: number, ang: number): void { const R = 0.82; p.rotation.z = ang; p.position.x = x + Math.sin(ang) * R; p.position.y = R - Math.cos(ang) * R; }
