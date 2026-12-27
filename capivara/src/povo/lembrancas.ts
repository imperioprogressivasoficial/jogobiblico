/** O que cada história deixa na rua para sempre. O chão fica em y = 0, a frente é +z e um morador tem mais ou menos 1 de altura. */
import * as THREE from 'three';
import { Obra, coracao, estrela, laco } from '../festas/obra';

const CREME = 0xfbf1dd, OURO = 0xe5b04a, CORAL = 0xe0685a, AZUL = 0x4f86b8, VERDE = 0x7fae5f, MENTA = 0x8fcbb8, ROSA = 0xf0a9bd, LILAS = 0xb79ad8, PAU = 0xa9743f, ESCURO = 0x4a3a34, FERRO = 0x5b6872;
type O = Obra;
type P3 = [number, number, number];
/** Florzinha de cinco pétalas, virada para cima. */
const flor = (o: O, x: number, y: number, z: number, c: number, r = 0.05): O => { o.cor(c, 0.75); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; o.bola(r, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 1, 0.5, 1, 0, 0, 0, 8); } return o.cor(0xf7d668, 0.7).bola(r * 0.7, x, y + r * 0.3, z, 1, 0.7, 1, 0, 0, 0, 8); };
const roda = (o: O, r: number, x: number, y: number, z: number, c: number, ry = Math.PI / 2, t = 0.03): O => { o.cor(0x3a3f45, 0.85).aro(r, t, x, y, z, 0, ry, 0, 6.283, 22); return o.cor(c, 0.45).em(x, y, z, () => { o.bola(t * 1.5, 0, 0, 0, 1, 1, 1, 0, 0, 0, 10); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4, [u, v] = [Math.cos(a) * r, Math.sin(a) * r]; o.barra([-u, -v, 0], [u, v, 0], 0.008, 0.008, 6); } }, ry); };
/** Carrinho de rua: caixa, duas rodas, puxador e toldo listrado. */
function carrinho(o: O, caixa: number, listra: number): void {
  o.cor(caixa, 0.55).cubo(0.62, 0.36, 0.4, 0, 0.2, 0, 0, 0, 0, 0.05).cor(CREME, 0.6).cubo(0.68, 0.05, 0.46, 0, 0.55, 0, 0, 0, 0, 0.02);
  for (const l of [-1, 1]) roda(o, 0.15, 0.36 * l, 0.17, 0.02, OURO, Math.PI / 2, 0.028);
  o.cor(PAU, 0.6, 'madeira').barra([0.3, 0.46, -0.12], [0.56, 0.54, -0.12], 0.018).barra([0.3, 0.46, 0.12], [0.56, 0.54, 0.12], 0.018).barra([0.56, 0.54, -0.14], [0.56, 0.54, 0.14], 0.022);
  for (const [x, z] of [[-0.27, -0.17], [0.27, -0.17], [-0.27, 0.17], [0.27, 0.17]]) o.cor(CREME, 0.5).barra([x, 0.58, z], [x, 1.04, z], 0.015);
  for (let i = 0; i < 6; i++) { const x = -0.33 + (i + 0.5) * 0.11, c = i % 2 ? CREME : listra; o.cor(c, 0.8, 'pano').cubo(0.112, 0.03, 0.34, x, 1.08, 0.13, 0.42, 0, 0, 0.008).cubo(0.112, 0.03, 0.34, x, 1.08, -0.13, -0.42, 0, 0, 0.008).bola(0.054, x, 1.0, 0.3, 1, 0.9, 0.35, 0, 0, 0, 8); }
}
const cartinha = (o: O, x: number, y: number, z: number, rx: number, ry: number, t = 1): O => o.em(x, y, z, () => o.cor(CREME, 0.85).cubo(0.16, 0.11, 0.012, 0, 0, 0, 0, 0, 0, 0.004).cor(0xe6cfa6, 0.85).barra([-0.075, 0.105, 0.008], [0, 0.05, 0.008], 0.004, 0.004, 5).barra([0.075, 0.105, 0.008], [0, 0.05, 0.008], 0.004, 0.004, 5).cor(CORAL, 0.6).forma(coracao(), 0.006, 0, 0.05, 0.012, 0, 0, 0, 0.018, 0.002), ry, t, rx);

export interface Lembranca {
  /** Lugar no bairro dele [x, z, giro]. */ onde: P3;
  /** O nome para a lista de amigos. */ nome: string;
  tam: number;
  /** Cresce com os dias de verdade: tamanho no dia zero e quantos dias até ficar inteira. */ cresce?: [number, number];
  faz: (o: O) => void;
}
export const LEMBRANCAS: Record<string, Lembranca> = {
  rubi: { onde: [-1.4, 1.55, 0.25], nome: 'O vestido de estrelas', tam: 0.8, faz: (o) => {
    o.cor(PAU, 0.6, 'madeira').tubo(0.17, 0.2, 0.05).tubo(0.022, 0.022, 0.4, 0, 0.04).cor(OURO, 0.4).bola(0.045, 0, 1.06, 0);
    o.cor(0x3f4f8f, 0.7, 'pano').torno([[0.001, 0.98], [0.07, 0.97], [0.1, 0.9], [0.145, 0.82], [0.12, 0.66], [0.16, 0.56], [0.26, 0.38], [0.34, 0.24], [0.3, 0.235], [0.001, 0.3]], 0, 0, 0, 26);
    for (const l of [-1, 1]) o.bola(0.075, 0.15 * l, 0.85, 0, 1, 0.85, 1, 0, 0, 0, 12);
    o.cor(0xf0a9bd, 0.7, 'pano').aro(0.126, 0.018, 0, 0.665, 0, Math.PI / 2, 0, 0, 6.283, 22); laco(o, 0, 0.67, 0.14, 0.09, ROSA);
    for (let i = 0; i < 13; i++) { const a = -1.5 + (i % 5) * 0.72 + (i / 5) * 0.21, y = 0.34 + Math.floor(i / 5) * 0.11, r = 0.285 - (y - 0.34) * 0.52; o.cor(0xffe08a, 0.4, 'liso', 0.45, i / 13).forma(estrela(), 0.012, Math.sin(a) * r, y, Math.cos(a) * r, -0.25, a, 0, 0.034, 0.004); }
  } },
  nuvem: { onde: [-2.35, 1.62, 0.25], nome: 'A colcha da mamãe', tam: 0.82, faz: (o) => {
    for (const l of [-1, 1]) o.cor(PAU, 0.65, 'madeira').barra([0.46 * l, 0, 0.14], [0.46 * l, 0.72, 0], 0.024).barra([0.46 * l, 0, -0.14], [0.46 * l, 0.72, 0], 0.024);
    o.barra([-0.52, 0.72, 0], [0.52, 0.72, 0], 0.026);
    const c = [0xf2b8a8, 0x9ad0c0, 0xf4d58a, 0xb9a3dc, 0xa8cbe8, 0xf6c3d2];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -0.34 + i * 0.136; o.cor(c[(i * 2 + j * 3) % 6], 0.95, 'pano').cubo(0.133, 0.134, 0.022, x, 0.6 - j * 0.132, 0.045 + j * 0.018, 0.13, 0, 0, 0.01); if ((i + j) % 3 === 0) flor(o, x, 0.665 - j * 0.132, 0.075 + j * 0.018, CREME, 0.018); }
    o.cor(CREME, 0.95, 'pano').cubo(0.84, 0.05, 0.05, 0, 0.71, 0.01, 0, 0, 0, 0.02).cor(CORAL, 0.6).forma(coracao(), 0.02, 0, 0.47, 0.1, -0.13, 0, 0, 0.065, 0.008);
  } },
  nino: { onde: [-0.64, -2.75, 0.2], nome: 'A caixa de correio', tam: 0.85, faz: (o) => {
    o.cor(PAU, 0.65, 'madeira').cubo(0.08, 0.56, 0.08, 0, 0, 0, 0, 0, 0, 0.015);
    o.cor(CORAL, 0.45).cubo(0.3, 0.16, 0.42, 0, 0.55, 0, 0, 0, 0, 0.02).em(0, 0.71, 0, () => o.geo(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI), new THREE.Matrix4().makeScale(1, -1, 1).multiply(new THREE.Matrix4().makeScale(1, -1, 1))));
    o.cor(CREME, 0.5).cubo(0.24, 0.13, 0.02, 0, 0.58, 0.212, 0, 0, 0, 0.008).cor(CORAL, 0.5).forma(coracao(), 0.012, 0, 0.65, 0.23, 0, 0, 0, 0.036, 0.004);
    o.cor(OURO, 0.4).barra([0.17, 0.62, 0.02], [0.17, 0.92, 0.02], 0.014).cubo(0.02, 0.09, 0.13, 0.17, 0.85, 0.08, 0, 0, 0, 0.006);
    cartinha(o, -0.02, 0.86, 0.06, -0.2, 0.15); cartinha(o, 0.06, 0.88, -0.03, -0.1, -0.3); cartinha(o, 0.2, 0.012, 0.22, -1.5, 0.5); for (const [x, z, c] of [[-0.14, 0.1, ROSA], [0.14, -0.06, 0xf7d668], [-0.1, -0.12, LILAS]] as P3[]) flor(o, x, 0.07, z, c, 0.035);
  } },
  bambu: { onde: [1.42, 1.62, -0.1], nome: 'A mesa de todos', tam: 0.75, faz: (o) => {
    for (const [x, z] of [[-0.36, -0.16], [0.36, -0.16], [-0.36, 0.16], [0.36, 0.16]]) o.cor(PAU, 0.65, 'madeira').barra([x, 0, z], [x * 0.92, 0.42, z * 0.9], 0.028);
    o.cor(CREME, 0.9, 'pano').cubo(0.92, 0.04, 0.52, 0, 0.42, 0, 0, 0, 0, 0.018); for (let i = 0; i < 8; i++) o.cor(i % 2 ? CREME : VERDE, 0.9, 'pano').cubo(0.114, 0.13, 0.02, -0.4 + i * 0.114, 0.31, 0.262, 0, 0, 0, 0.008);
    for (const [x, l] of [[-0.26, [0xf2993a, 0xf2993a, 0xf5b04f, 0xf2993a, 0xf2993a]], [0.03, [0xd9483b, 0x8fb84e, 0xd9483b, 0xd9483b, 0x8fb84e]], [0.31, [0xf6d35b, 0xf6d35b, 0xf2c84a, 0xf6d35b, 0xf6d35b]]] as [number, number[]][]) { o.cor(0xc99a5e, 0.95, 'palha').torno([[0.001, 0.46], [0.1, 0.46], [0.135, 0.54], [0.12, 0.54], [0.09, 0.48]], x, 0, 0, 18); l.forEach((c, i) => o.cor(c, 0.55).bola(0.052, x + Math.cos(i * 1.57) * 0.055 * +(i < 4), 0.555 + 0.06 * +(i > 3), Math.sin(i * 1.57) * 0.055 * +(i < 4), 1, 0.95, 1, 0, 0, 0, 12)); }
    o.cor(PAU, 0.6, 'madeira').barra([-0.3, 0.5, -0.24], [-0.3, 0.98, -0.24], 0.018).barra([0.3, 0.5, -0.24], [0.3, 0.98, -0.24], 0.018).cor(CREME, 0.7).cubo(0.74, 0.2, 0.03, 0, 0.88, -0.24, 0, 0, 0, 0.014).cor(CORAL, 0.6).forma(coracao(), 0.02, 0, 0.98, -0.215, 0, 0, 0, 0.055, 0.006); for (const l of [-1, 1]) o.cor(VERDE, 0.7).bola(0.05, 0.17 * l, 0.98, -0.22, 1.5, 0.6, 0.3, 0, 0, 0.5 * l, 10);
  } },
  calma: { onde: [-0.7, -4.1, 0.25], nome: 'O banquinho do céu', tam: 0.85, faz: (o) => {
    for (const l of [-1, 1]) o.cor(PAU, 0.7, 'madeira').barra([0.36 * l, 0, 0.12], [0.36 * l, 0.28, 0.12], 0.03).barra([0.36 * l, 0, -0.12], [0.36 * l, 0.62, -0.17], 0.03);
    for (let i = 0; i < 3; i++) o.cor(ROSA, 0.6, 'madeira').cubo(0.86, 0.035, 0.09, 0, 0.28, -0.1 + i * 0.1, 0, 0, 0, 0.012); for (let i = 0; i < 2; i++) o.cubo(0.86, 0.1, 0.03, 0, 0.39 + i * 0.13, -0.15 - i * 0.015, -0.1, 0, 0, 0.012);
    o.cor(CREME, 0.5).forma(coracao(), 0.014, 0, 0.51, -0.125, -0.1, 0, 0, 0.05, 0.005).cor(0x9ad0c0, 0.95, 'pano').cubo(0.2, 0.17, 0.08, 0.27, 0.32, -0.06, -0.3, 0, 0, 0.035);
    for (const [x, z, c] of [[-0.52, 0.02, ROSA], [-0.46, 0.14, 0xf7e08c], [0.52, 0.05, LILAS], [0.47, 0.16, CREME], [-0.56, -0.1, LILAS], [0.55, -0.1, ROSA]] as P3[]) { o.cor(VERDE, 0.8).barra([x, 0, z], [x, 0.13, z], 0.009, 0.009, 5).bola(0.03, x + 0.03, 0.06, z, 1.4, 0.4, 0.8, 0, 0, 0.5, 7); flor(o, x, 0.15, z, c, 0.036); }
  } },
  lili: { onde: [1.15, -3.72, -0.2], nome: 'A casinha de livros', tam: 0.95, faz: (o) => {
    o.cor(PAU, 0.65, 'madeira').cubo(0.09, 0.42, 0.09, 0, 0, 0, 0, 0, 0, 0.015).cor(MENTA, 0.6, 'madeira').cubo(0.5, 0.42, 0.03, 0, 0.42, -0.13, 0, 0, 0, 0.012).cubo(0.03, 0.42, 0.28, -0.235, 0.42, 0, 0, 0, 0, 0.012).cubo(0.03, 0.42, 0.28, 0.235, 0.42, 0, 0, 0, 0, 0.012).cubo(0.52, 0.035, 0.3, 0, 0.41, 0, 0, 0, 0, 0.012).cubo(0.46, 0.022, 0.26, 0, 0.63, 0, 0, 0, 0, 0.006);
    for (const l of [-1, 1]) o.cor(CORAL, 0.7, 'madeira').cubo(0.38, 0.035, 0.38, 0.15 * l, 0.89, 0, 0, 0, -0.62 * l, 0.012); o.cor(CREME, 0.6).bola(0.06, 0, 0.91, 0.13, 1, 1, 0.3).cor(OURO, 0.4).forma(estrela(), 0.012, 0, 0.91, 0.155, 0, 0, 0, 0.034, 0.003);
    const c = [CORAL, 0xf4d58a, AZUL, LILAS, VERDE, ROSA, 0xf2993a, MENTA]; for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const h = 0.13 + ((i * 7 + j * 3) % 4) * 0.012; o.cor(c[(i + j * 3) % 8], 0.75, 'pano').cubo(0.045, h, 0.16, -0.185 + i * 0.052, 0.444 + j * 0.208, 0.03, 0, 0, i === 7 ? 0.16 : 0, 0.006); }
  } },
  bento: { onde: [-1.62, 1.5, 0.2], nome: 'A lanterna do farol', tam: 0.95, faz: (o) => {
    o.cor(0x9aa0a4, 0.95, 'pedra').tubo(0.15, 0.19, 0.1).cor(CREME, 0.6).torno([[0.13, 0.1], [0.085, 0.72], [0.1, 0.74]], 0, 0, 0, 20); for (let i = 0; i < 2; i++) o.cor(CORAL, 0.55).torno([[0.124 - i * 0.021, 0.2 + i * 0.26], [0.113 - i * 0.021, 0.34 + i * 0.26]].map(([a, b]) => [a + 0.004, b] as [number, number]), 0, 0, 0, 20);
    o.cor(FERRO, 0.5).tubo(0.14, 0.14, 0.03, 0, 0.73).cor(0xffe39a, 0.2, 'liso', 1.1, 0.4).tubo(0.075, 0.075, 0.15, 0, 0.77); for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; o.cor(FERRO, 0.5).barra([Math.cos(a) * 0.1, 0.75, Math.sin(a) * 0.1], [Math.cos(a) * 0.1, 0.94, Math.sin(a) * 0.1], 0.009, 0.009, 5); }
    o.cor(CORAL, 0.5).torno([[0.15, 0.93], [0.13, 0.96], [0.04, 1.06], [0.001, 1.08]], 0, 0, 0, 20).cor(OURO, 0.4).bola(0.028, 0, 1.1, 0); o.halo(0, 0.85, 0, 0xffdf90, 1.1, 0.3, 0.55);
  } },
  tonico: { onde: [2.55, 1.55, 0.3], nome: 'A nossa árvore', tam: 1.25, cresce: [0.42, 14], faz: (o) => {
    o.cor(0x7a5233, 0.95).torno([[0.24, 0], [0.22, 0.025], [0.001, 0.05]], 0, 0, 0, 16).cor(0x8a5f3c, 0.9, 'madeira').barra([0, 0, 0], [0.02, 0.5, 0], 0.06, 0.04).barra([0.02, 0.38, 0], [0.16, 0.58, 0.04], 0.03, 0.02).barra([0.02, 0.4, 0], [-0.14, 0.6, -0.02], 0.028, 0.018);
    for (const [x, y, z, r, c] of [[0, 0.78, 0, 0.25, 0x6fae52], [0.18, 0.68, 0.05, 0.17, 0x7fbb5e], [-0.18, 0.7, -0.02, 0.18, 0x66a34c], [0.03, 0.95, -0.02, 0.17, 0x86c266], [0.02, 0.7, 0.16, 0.16, 0x7ab559]]) o.cor(c, 0.9).bola(r, x, y, z, 1, 0.86, 1, 0, 0, 0, 14);
    for (const [x, y, z] of [[0.12, 0.72, 0.21], [-0.13, 0.8, 0.18], [0.22, 0.82, 0.08], [-0.22, 0.64, 0.12], [0.02, 0.98, 0.13]] as P3[]) o.cor(CORAL, 0.45).bola(0.032, x, y, z, 1, 1, 1, 0, 0, 0, 10);
    o.cor(PAU, 0.6, 'madeira').barra([0.34, 0, 0.2], [0.34, 0.3, 0.2], 0.018).cor(CREME, 0.7).cubo(0.26, 0.15, 0.025, 0.34, 0.24, 0.215, 0, -0.1, 0, 0.012).cor(CORAL, 0.6).forma(coracao(), 0.01, 0.34, 0.32, 0.235, 0, -0.1, 0, 0.04, 0.004);
  } },
  leoncio: { onde: [1.45, 1.66, 0], nome: 'O troféu da gentileza', tam: 0.75, faz: (o) => {
    o.cor(0xe9e2d6, 0.8, 'pedra').cubo(0.4, 0.09, 0.34, 0, 0, 0, 0, 0, 0, 0.02).cubo(0.32, 0.26, 0.26, 0, 0.09, 0, 0, 0, 0, 0.025).cor(CORAL, 0.6).forma(coracao(), 0.014, 0, 0.22, 0.137, 0, 0, 0, 0.06, 0.006);
    o.cor(OURO, 0.28).torno([[0.11, 0.35], [0.1, 0.38], [0.035, 0.42], [0.03, 0.5], [0.09, 0.55], [0.155, 0.66], [0.17, 0.82], [0.15, 0.82], [0.13, 0.68], [0.001, 0.6]], 0, 0, 0, 24); for (const l of [-1, 1]) o.aro(0.075, 0.018, 0.17 * l, 0.71, 0, 0, 0, l > 0 ? -1.57 : 1.57, Math.PI, 14);
    o.cor(0xfff0c0, 0.4, 'liso', 0.3).forma(estrela(), 0.018, 0, 0.71, 0.165, -0.12, 0, 0, 0.065, 0.006); laco(o, 0, 0.45, 0.06, 0.08, CORAL);
  } },
  bia: { onde: [0, -1.0, 0], nome: 'O arco de balões', tam: 1, faz: (o) => {
    const c = [0xf29c98, 0x9acbe8, 0xf6d47e, 0xaed8a4, 0xc7abe0, 0xf6bcd0]; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI, [x, y] = [Math.cos(a) * 0.56, Math.sin(a) * 0.98]; for (let k = 0; k < 2; k++) o.cor(c[(i + k * 3) % 6], 0.3).bola(0.07 + ((i * 5 + k) % 3) * 0.012, x + (k ? 0.03 : -0.03), Math.max(0.08, y + 0.05 * +!!k), k ? 0.055 : -0.05, 1, 1.12, 1, 0, 0, 0, 12); }
    laco(o, 0, 1.0, 0.13, 0.13, 0xffffff);
  } },
  teo: { onde: [-2.6, 1.6, 0.35], nome: 'A bicicleta do Téo', tam: 0.8, faz: (o) => {
    for (const x of [-0.27, 0.27]) roda(o, 0.18, x, 0.2, 0, OURO, 0, 0.026); for (const l of [-1, 1]) roda(o, 0.075, -0.25, 0.09, 0.13 * l, CREME, 0, 0.018);
    o.cor(0x4f9bc9, 0.4).barra([-0.27, 0.2, 0], [0.02, 0.22, 0], 0.02).barra([0.02, 0.22, 0], [-0.1, 0.46, 0], 0.02).barra([-0.27, 0.2, 0], [-0.1, 0.42, 0], 0.017).barra([0.02, 0.22, 0], [0.2, 0.46, 0], 0.022).barra([-0.08, 0.42, 0], [0.2, 0.46, 0], 0.02).barra([0.27, 0.2, 0], [0.18, 0.58, 0], 0.021);
    o.cor(ESCURO, 0.7).bola(0.075, -0.11, 0.49, 0, 1.4, 0.45, 0.95).cor(0xb8c0c6, 0.35).barra([0.18, 0.58, -0.15], [0.18, 0.58, 0.15], 0.014).cor(CORAL, 0.7).barra([0.17, 0.58, -0.17], [0.17, 0.58, -0.1], 0.021).barra([0.17, 0.58, 0.1], [0.17, 0.58, 0.17], 0.021);
    o.cor(0xc99a5e, 0.95, 'palha').torno([[0.001, 0.44], [0.07, 0.44], [0.095, 0.55], [0.08, 0.55]], 0.31, 0, 0, 14); flor(o, 0.3, 0.575, 0.03, ROSA, 0.035); flor(o, 0.34, 0.58, -0.04, 0xf7e08c, 0.03); o.cor(CORAL, 0.6).fio([[-0.27, 0.36, 0], [-0.31, 0.7, 0], [-0.33, 0.95, 0]], 0.007, 8).forma(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-0.2, -0.06), new THREE.Vector2(0, -0.13)]), 0.01, -0.33, 0.95, 0, 0, 0, 0, 1, 0.002);
  } },
  tuca: { onde: [1.5, 1.66, 0], nome: 'O ninho da praia', tam: 0.85, faz: (o) => {
    o.cor(0xeed3a0, 0.98, 'pedra').torno([[0.4, 0], [0.34, 0.05], [0.2, 0.11], [0.1, 0.09], [0.001, 0.07]], 0, 0, 0, 24); for (const [x, z, q] of [[0, 0, 0.3], [0.09, 0.04, -0.2], [-0.08, 0.05, 0.1], [0.02, -0.08, 0.4]]) o.cor(0xfdf6e8, 0.6).bola(0.055, x, 0.13, z, 1, 1.15, 1, q, 0, q, 12);
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; o.em(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.36, () => { o.cor([0xf6c6bd, 0xfbe5cf, 0xe9b6cf, 0xf3d5a4][i % 4], 0.55); for (let k = 0; k < 5; k++) { const b = -0.75 + k * 0.375; o.bola(0.032, Math.sin(b) * 0.055, 0.06 + Math.cos(b) * 0.06, 0, 0.8, 2, 0.6, 0, 0, -b, 8); } }, a); }
    o.em(0.16, 0.12, 0.13, () => { o.cor(0x7fae6f, 0.6).bola(0.06, 0, 0, 0, 1, 0.65, 1.1).cor(0x9fca86, 0.6).bola(0.032, 0, 0.012, 0.075).cor(0x2b2420, 0.2).bola(0.007, 0.013, 0.024, 0.103).bola(0.007, -0.013, 0.024, 0.103).cor(0x9fca86, 0.6).bola(0.026, 0.06, -0.012, 0.035, 1.3, 0.4, 0.7).bola(0.026, -0.06, -0.012, 0.035, 1.3, 0.4, 0.7); }, 0.5);
    o.cor(PAU, 0.6, 'madeira').barra([-0.36, 0, -0.26], [-0.36, 0.42, -0.26], 0.02).cor(CREME, 0.7).cubo(0.3, 0.18, 0.025, -0.36, 0.34, -0.245, 0, 0.12, 0, 0.012).cor(VERDE, 0.6).bola(0.05, -0.36, 0.43, -0.225, 1.1, 0.7, 0.25).cor(0x9fca86, 0.6).bola(0.024, -0.295, 0.435, -0.225, 1, 1, 0.3);
  } },
  duda: { onde: [-2.6, 1.22, 0.3], nome: 'A boia da coragem', tam: 0.95, faz: (o) => {
    o.cor(CREME, 0.7, 'madeira').barra([0, 0, 0], [0, 0.95, 0], 0.035).cor(PAU, 0.7, 'madeira').cubo(0.46, 0.11, 0.035, 0, 0.8, 0.02, 0, 0, 0.04, 0.014).cor(CORAL, 0.6).forma(coracao(), 0.012, 0, 0.86, 0.045, 0, 0, 0, 0.036, 0.004);
    for (let i = 0; i < 8; i++) o.cor(i % 2 ? CREME : CORAL, 0.45).aro(0.17, 0.05, 0, 0.5, 0.08, 0, 0, (i * Math.PI) / 4, Math.PI / 4 + 0.01, 7); o.cor(0xe8d9bd, 0.9).fio(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 6.283; return [Math.cos(a) * 0.235, 0.5 + Math.sin(a) * 0.235, 0.09] as P3; }), 0.008, 32).fio([[0, 0.72, 0.06], [0.03, 0.7, 0.09], [0, 0.66, 0.1]], 0.01, 6);
    o.cor(0xf5d06a, 0.8, 'pano').forma(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.24, -0.08), new THREE.Vector2(0, -0.16)]), 0.012, 0.03, 1.02, 0, 0, 0, 0, 1, 0.003).cor(CREME, 0.6).barra([0.02, 0.9, 0], [0.02, 1.05, 0], 0.012);
  } },
  luli: { onde: [2.5, 1.62, -0.25], nome: 'O carrinho de sorvete', tam: 0.82, faz: (o) => {
    carrinho(o, 0x9ad8cc, ROSA); for (const [x, c] of [[-0.18, 0xf4a9bb], [0, 0xfdf3dc], [0.18, 0x9b6a48]]) o.cor(c, 0.55).bola(0.085, x, 0.61, 0, 1, 0.75, 1, 0, 0, 0, 12);
    o.em(0, 0.38, 0.215, () => { o.cor(0xd9a05c, 0.85, 'palha').tubo(0.055, 0.006, 0.15, 0, -0.12, 0, 0, 0, 0, 10).cor(0xf4a9bb, 0.6).bola(0.062, 0, 0.055, 0, 1, 0.95, 0.6, 0, 0, 0, 12).cor(CORAL, 0.4).bola(0.02, 0.01, 0.12, 0.01); });
  } },
  zeca: { onde: [-2.5, 1.6, 0.25], nome: 'O carrinho de pipoca', tam: 0.82, faz: (o) => {
    carrinho(o, CORAL, CORAL); o.cor(0xdff1f6, 0.1, 'liso', 0.05).cubo(0.5, 0.05, 0.32, 0, 0.58, 0, 0, 0, 0, 0.01); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + (i / 26) * 0.19; o.cor(i % 4 ? 0xfff4d8 : 0xf7dd9a, 0.85).bola(0.042, Math.cos(a) * r * 1.15, 0.65 + (1 - i / 26) * 0.12, Math.sin(a) * r * 0.72, 1, 0.9, 1, a, 0, a, 7); }
    o.cor(CREME, 0.6).bola(0.12, 0, 0.38, 0.205, 1.3, 0.9, 0.12).cor(OURO, 0.4).forma(estrela(), 0.012, 0, 0.38, 0.226, 0, 0, 0, 0.07, 0.004);
  } },
  flora: { onde: [-1.55, 3.5, 0], nome: 'O coração de flores', tam: 1, faz: (o) => {
    o.cor(0x6b4a30, 0.98).em(0, 0.02, 0, () => o.forma(coracao(), 0.05, 0, 0, 0, -Math.PI / 2, 0, 0, 0.32, 0.02)); const f = coracao().getSpacedPoints(26), c = [CORAL, 0xf4869a, 0xf6bcd0, CREME];
    for (const [q, i0] of [[0.31, 0], [0.2, 1], [0.09, 2]]) f.forEach((p, i) => { if (i % (i0 + 1) || i === f.length - 1) return; flor(o, p.x * q, 0.1 + 0.025 * i0, -p.y * q, c[i0], 0.034); o.cor(VERDE, 0.85).bola(0.03, p.x * q, 0.065, -p.y * q, 1.3, 0.7, 1.3, 0, 0, 0, 6); }); flor(o, 0, 0.17, -0.02, 0xfff4e4, 0.045);
  } },
  rui: { onde: [2.45, 3.5, -0.5], nome: 'O carrinho de pedal', tam: 0.85, faz: (o) => {
    o.cor(CORAL, 0.35).geo(new THREE.CapsuleGeometry(0.17, 0.42, 6, 18).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, 0.22, 0.02)).cubo(0.3, 0.12, 0.2, 0, 0.26, -0.2, 0, 0, 0, 0.04).cor(0x3a3030, 0.9).bola(0.125, 0, 0.36, -0.03, 1, 0.3, 1.15).cor(CREME, 0.7).cubo(0.22, 0.17, 0.05, 0, 0.32, -0.2, -0.15, 0, 0, 0.022);
    for (const [x, z] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]]) roda(o, 0.085, x, 0.11, z, CREME, Math.PI / 2, 0.034); o.cor(ESCURO, 0.6).aro(0.055, 0.012, 0, 0.42, 0.1, 0.5, 0, 0, 6.283, 16).barra([0, 0.34, 0.16], [0, 0.42, 0.1], 0.012);
    for (const l of [-1, 1]) o.cor(0xfff0b8, 0.25, 'liso', 0.35).bola(0.04, 0.085 * l, 0.27, 0.36, 1, 1, 0.6); o.cor(OURO, 0.35).bola(0.13, 0, 0.17, 0.37, 1, 0.3, 0.3).cor(CREME, 0.6).bola(0.075, 0.165, 0.24, 0, 0.12, 1, 1).bola(0.075, -0.165, 0.24, 0, 0.12, 1, 1).cor(AZUL, 0.5).forma(estrela(), 0.01, 0.178, 0.24, 0, 0, Math.PI / 2, 0, 0.05, 0.003).forma(estrela(), 0.01, -0.178, 0.24, 0, 0, Math.PI / 2, 0, 0.05, 0.003);
  } },
  iris: { onde: [-1.5, 1.52, 0.2], nome: 'O cata-vento das estrelas', tam: 0.9, faz: (o) => {
    o.cor(0x9aa0a4, 0.95, 'pedra').tubo(0.12, 0.16, 0.07).cor(CREME, 0.6).barra([0, 0.05, 0], [0, 0.86, 0], 0.03, 0.022); for (let i = 0; i < 4; i++) o.cor(CORAL, 0.6).aro(0.03, 0.009, 0, 0.18 + i * 0.16, 0, Math.PI / 2, 0, 0, 6.283, 12);
    for (let i = 0; i < 8; i++) o.em(0, 0.88, 0.06, () => { const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.1, 0.12), new THREE.Vector2(0.02, 0.27)]); o.cor([CORAL, 0xf6d47e, 0x7cc0e4, CREME][i % 4], 0.5).forma(s, 0.012, 0, 0, 0, 0, 0.18, 0, 1, 0.004); }, 0, 1, 0, (i * Math.PI) / 4);
    o.cor(0xffe08a, 0.35, 'liso', 0.4).forma(estrela(), 0.03, 0, 0.88, 0.09, 0, 0, 0, 0.065, 0.008); for (const [x, y, t] of [[-0.24, 0.42, 0.045], [0.26, 0.5, 0.05], [0.2, 0.24, 0.035]]) { o.cor(PAU, 0.6).barra([x, 0, 0.02], [x, y, 0.02], 0.008, 0.008, 5); o.cor(0xffe08a, 0.35, 'liso', 0.4).forma(estrela(), 0.015, x, y + 0.03, 0.02, 0, 0, 0.2, t, 0.005); }
  } },
  cosmo: { onde: [2.1, 1.62, 0.35], nome: 'O telescópio da amizade', tam: 0.95, faz: (o) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; o.cor(PAU, 0.6, 'madeira').barra([Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24], [0, 0.52, 0], 0.02); } o.cor(OURO, 0.35).bola(0.05, 0, 0.53, 0);
    o.em(0, 0.6, 0, () => { o.cor(0x4a5aa0, 0.4).tubo(0.085, 0.07, 0.5, 0, -0.18, 0).cor(OURO, 0.3).tubo(0.098, 0.098, 0.05, 0, 0.3, 0).tubo(0.075, 0.075, 0.03, 0, -0.02, 0).cor(0xbfe6f4, 0.1, 'liso', 0.2).bola(0.08, 0, 0.345, 0, 1, 0.25, 1).cor(ESCURO, 0.5).tubo(0.04, 0.045, 0.12, 0, -0.3, 0); for (const [x, y] of [[0.03, 0.12], [-0.03, 0.22], [0.02, -0.1]]) o.cor(0xffe08a, 0.4, 'liso', 0.3).forma(estrela(), 0.008, x, y, 0.082, 0, 0, 0, 0.02, 0.002); }, 0, 1, -0.75, -0.25);
    o.cor(PAU, 0.6, 'madeira').cubo(0.2, 0.14, 0.16, -0.3, 0, 0.06, 0, 0.3, 0, 0.02);
  } },
  vera: { onde: [-0.98, -0.85, 0.4], nome: 'A placa dos lugares', tam: 0.95, faz: (o) => {
    o.cor(PAU, 0.65, 'madeira').barra([0, 0, 0], [0, 1.05, 0], 0.035).cor(0x9aa0a4, 0.95, 'pedra').bola(0.09, 0.05, 0.03, 0.04, 1.2, 0.7, 1).bola(0.075, -0.07, 0.025, 0.03, 1.1, 0.7, 1);
    [[CORAL, 1, 0.86, 0.1], [0xf6d47e, -1, 0.7, -0.12], [MENTA, 1, 0.54, -0.06], [0x9acbe8, -1, 0.38, 0.09]].forEach(([c, l, y, r], i) => { const s = new THREE.Shape([[-0.08, 0], [0.24, 0], [0.33, 0.06], [0.24, 0.12], [-0.08, 0.12]].map(([a, b]) => new THREE.Vector2(a * l, b))); o.cor(c, 0.65, 'madeira').forma(s, 0.03, 0, y, 0.04, 0, r, 0, 1, 0.008).cor(CREME, 0.6); if (i === 0) o.forma(coracao(), 0.01, 0.1 * l, y + 0.065, 0.064, 0, r, 0, 0.034, 0.003); else for (let k = 0; k < 3; k++) o.cubo(0.05, 0.018, 0.01, (0.02 + k * 0.075) * l, y + 0.052, 0.062, 0, r, 0, 0.004); });
    o.cor(0xe6c37c, 0.95, 'palha').torno([[0.17, 1.03], [0.09, 1.06], [0.085, 1.13], [0.05, 1.16], [0.001, 1.165]], 0, 0, 0, 18).cor(CORAL, 0.8, 'pano').torno([[0.094, 1.06], [0.091, 1.09]], 0, 0, 0, 18);
  } },
};
/** Monta a lembrança. `dias` é há quanto tempo de verdade ela existe. */
export function lembranca(id: string, dias = 99): THREE.Group {
  const q = LEMBRANCAS[id], o = new Obra(); o.poupa *= 0.75; q.faz(o);
  const g = o.fecha(); g.scale.setScalar(q.tam * (q.cresce ? q.cresce[0] + (1 - q.cresce[0]) * Math.min(1, dias / q.cresce[1]) : 1)); g.rotation.y = q.onde[2]; g.name = `lembranca_${id}`;
  return g;
}

/* ---------- o balãozinho de quem quer contar uma coisa ---------- */
const CORES = [0, 0xf0627a, 0x5aa9e0, 0xf2a03c, 0xf2c23c];
/** Coração (quer conversar), gota (está triste), exclamação (precisa de ajuda) e estrela (deu certo). */
export function recado(o: O, c: number): void {
  o.cor(0xfffaf0, 0.9, 'liso', 0.22).em(0, 0.3, 0, () => o.bola(0.3, 0, 0, 0, 1.1, 0.95, 0.24, 0, 0, 0, 26).bola(0.055, -0.1, -0.32, 0, 1, 1, 0.5).bola(0.035, -0.15, -0.42, 0, 1, 1, 0.5));
  o.cor(CORES[c], 0.4, 'liso', 0.25); const y = 0.3, z = 0.09;
  if (c === 1) o.forma(coracao(), 0.05, 0, y + 0.01, z, 0, 0, 0, 0.17, 0.02);
  else if (c === 2) o.bola(0.115, 0, y - 0.04, z, 1, 1, 0.5).geo(new THREE.ConeGeometry(0.098, 0.2, 18), new THREE.Matrix4().compose(new THREE.Vector3(0, y + 0.1, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 0.5)));
  else if (c === 3) o.capsula(0.045, 0.14, 0, y + 0.06, z).bola(0.05, 0, y - 0.13, z);
  else o.forma(estrela(5, 0.5), 0.05, 0, y, z, 0, 0, 0, 0.17, 0.02);
}
