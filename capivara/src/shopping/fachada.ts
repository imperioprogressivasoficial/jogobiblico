/** O prédio do shopping na cidade: vidro, letreiro, toldos, vasos e a porta que convida. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { vaso } from '../festas/pecas';
import { placa } from '../vila';

/** As cores das quatro lojas, por fora e por dentro. */
export const LOJA = { roupas: 0x9b86cf, beleza: 0xdf7f9b, sorvete: 0x58b39a, brinquedo: 0xe8a33d };
const CREME = 0xfbf1dd, PEDRA = 0xd8cab4, VIDRO = 0x9fd6ea, FUNDO = 0x6fb4cf, OURO = 0xe0ac3f, TURQUESA = 0x3f9d98, CORAL = 0xd9654f;

/** Toldo listrado, inclinado para a rua; o zero é a beirada de cima, no meio. */
export function toldo(o: Obra, w: number, d: number, cor: number, n = 7, queda = 0.5): void {
  const l = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + l * (i + 0.5);
    o.cor(i % 2 ? 0xfff6e6 : cor, 0.9, 'pano').cubo(l, 0.035, d, x, 0, d / 2 * Math.cos(queda), queda, 0, 0, 0.012);
    // a barrinha recortada da frente
    o.bola(l * 0.5, x, -Math.sin(queda) * d + 0.01, d * Math.cos(queda), 1, 0.72, 0.16, 0, 0, 0, 10);
  }
}
/** Vitrine de vidro com moldura e um brilho atravessado. */
function vitrine(o: Obra, w: number, h: number, x: number, y: number, z: number): void {
  o.cor(CREME, 0.6).cubo(w + 0.12, h + 0.12, 0.08, x, y - 0.06, z, 0, 0, 0, 0.02);
  o.cor(FUNDO, 0.22).cubo(w, h, 0.04, x, y, z + 0.035, 0, 0, 0, 0.01);
  o.cor(VIDRO, 0.12, 'liso', 0.1).cubo(w * 0.16, h * 0.82, 0.008, x - w * 0.16, y + h * 0.09, z + 0.056, 0, 0, -0.32, 0.003).cubo(w * 0.07, h * 0.7, 0.008, x + w * 0.05, y + h * 0.15, z + 0.056, 0, 0, -0.32, 0.003);
}

export function shoppingFora(): THREE.Group {
  const o = new Obra();
  o.quina = Math.max(o.quina, 0.03); // visto da rua, o arredondado de menos de 3 cm não aparece
  o.em(0, 0, 0, () => {
    // corpo, faixa de cima e degrau
    o.cor(PEDRA, 0.9, 'pedra').cubo(5.7, 0.1, 2.3, 0, 0, 0.12, 0, 0, 0, 0.03);
    o.cor(0xf3e2c6, 0.9).cubo(5.4, 2.02, 1.7, 0, 0.08, -0.05, 0, 0, 0, 0.06);
    o.cor(TURQUESA, 0.6).cubo(5.56, 0.13, 1.86, 0, 1.12, -0.05, 0, 0, 0, 0.03).cubo(5.56, 0.17, 1.86, 0, 2.06, -0.05, 0, 0, 0, 0.04);
    o.cor(CREME, 0.7).cubo(5.44, 0.07, 1.76, 0, 2.22, -0.05, 0, 0, 0, 0.02);
    // em cima, uma fila de janelas; embaixo, as vitrines de cada loja com o toldo da cor dela
    const cores = [LOJA.roupas, LOJA.beleza, LOJA.sorvete, LOJA.brinquedo];
    [-2.15, -1.33, 1.33, 2.15].forEach((x, i) => {
      vitrine(o, 0.62, 0.62, x, 0.27, 0.82);
      vitrine(o, 0.62, 0.5, x, 1.42, 0.82);
      o.em(x, 1.1, 0.83, () => toldo(o, 0.8, 0.36, cores[i], 5, 0.55));
    });
    for (const x of [-2.6, -1.74, -0.95, 0.95, 1.74, 2.6]) o.cor(CREME, 0.7).cubo(0.13, 2.0, 0.12, x, 0.1, 0.84, 0, 0, 0, 0.03);
  }, 0, 1, 0, 0, 0.32);
  // o que se vê nas vitrines
  o.cor(LOJA.roupas, 0.8, 'pano').cubo(0.24, 0.24, 0.05, -2.15, 0.42, 0.9).cubo(0.4, 0.09, 0.05, -2.15, 0.57, 0.9).cor(0x8d5f3a, 0.7).tubo(0.012, 0.012, 0.14, -2.15, 0.28, 0.9);
  o.cor(LOJA.beleza, 0.3).tubo(0.05, 0.05, 0.16, -1.42, 0.28, 0.9).cor(0xc8405f, 0.4).tubo(0.034, 0.038, 0.1, -1.42, 0.43, 0.9, 0.0).cor(OURO, 0.35).aro(0.11, 0.022, -1.2, 0.5, 0.9).cor(0xe8f7fb, 0.1, 'liso', 0.15).bola(0.1, -1.2, 0.5, 0.895, 1, 1, 0.12);
  o.cor(0xdca25c, 0.9, 'palha').tubo(0.095, 0.012, 0.2, 1.33, 0.29, 0.9).cor(0xf2a7b5, 0.7).bola(0.105, 1.33, 0.54, 0.9).cor(0xfbeecb, 0.7).bola(0.085, 1.33, 0.67, 0.9);
  o.cor(0xb57a45, 1, 'pano').bola(0.12, 2.15, 0.39, 0.9, 1, 1, 0.7).bola(0.095, 2.15, 0.56, 0.91, 1, 0.95, 0.8).bola(0.036, 2.07, 0.64, 0.9).bola(0.036, 2.23, 0.64, 0.9).cor(0xe9cda3, 1, 'pano').bola(0.04, 2.15, 0.54, 0.98, 1.1, 0.8, 0.7);
  // a entrada redonda de vidro, com marquise dourada e portas abertas
  o.em(0, 0.06, 0.72, () => {
    o.cor(CREME, 0.7).tubo(0.92, 0.95, 0.1, 0, 0, 0, 0, 0, 0, 40);
    o.cor(0x79bdd6, 0.15).tubo(0.8, 0.8, 1.98, 0, 0.08, 0, 0, 0, 0, 40);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI; if (Math.abs(a) < 0.3) continue; o.cor(CREME, 0.6).cubo(0.055, 2.0, 0.055, Math.sin(a) * 0.81, 0.08, Math.cos(a) * 0.81, 0, a, 0, 0.015); }
    for (const [a, w] of [[-0.86, 0.1], [0.98, 0.12]]) o.cor(0xcdeef7, 0.1, 'liso', 0.12).cubo(w, 1.3, 0.01, Math.sin(a) * 0.815, 0.6, Math.cos(a) * 0.815, 0, a, 0, 0.004);
    // o vão da porta, com a luz de dentro
    o.cor(0xffe2a8, 0.9, 'liso', 0.55).cubo(0.74, 1.12, 0.1, 0, 0.1, 0.735, 0, 0, 0, 0.02);
    for (const l of [-1, 1]) {
      o.cor(0xd4f0f7, 0.12, 'liso', 0.08).cubo(0.3, 1.1, 0.035, 0.42 * l, 0.1, 0.83, 0, 0.42 * l, 0, 0.01);
      o.cor(OURO, 0.35).cubo(0.035, 1.14, 0.05, 0.555 * l, 0.1, 0.77, 0, 0.42 * l, 0, 0.01).capsula(0.018, 0.26, 0.33 * l, 0.62, 0.9);
    }
    o.cor(OURO, 0.4).cubo(0.86, 0.07, 0.1, 0, 1.22, 0.8, 0, 0, 0, 0.02);
    o.cor(CORAL, 0.95, 'pano').cubo(0.7, 0.03, 0.5, 0, 0.045, 1.13, 0, 0, 0, 0.012);
    o.cor(CREME, 0.6).tubo(1.02, 0.96, 0.12, 0, 1.36, 0, 0, 0, 0, 40).cor(OURO, 0.4).aro(1.0, 0.03, 0, 1.42, 0, Math.PI / 2, 0, 0, Math.PI * 2, 44);
    o.cor(TURQUESA, 0.55).tubo(0.9, 0.98, 0.13, 0, 2.04, 0, 0, 0, 0, 40).cor(CREME, 0.7).torno([[0.88, 0], [0.8, 0.14], [0.52, 0.28], [0.001, 0.34]], 0, 2.16, 0, 40);
    // sacola de compras no alto, para reconhecer de longe
    o.em(0, 2.44, 0, () => {
      o.cor(CORAL, 0.7).cubo(0.4, 0.42, 0.22, 0, 0, 0, 0, 0, 0, 0.03).cor(0xfff6e6, 0.7).bola(0.1, 0, 0.21, 0.105, 1, 1, 0.16);
      for (const z of [-0.08, 0.08]) o.cor(CREME, 0.6).aro(0.1, 0.018, 0, 0.42, z, 0, 0, 0, Math.PI, 14);
    }, -0.18);
  }, 0, 1, 0, 0, 0.2);
  // vasos e bancos na calçada
  for (const l of [-1, 1]) {
    o.em(1.14 * l, 0.1, 1.28, () => vaso(o, 0xb5674a, [0xe58aa0, 0xf6c944, 0xfff3df], 8, 0.62));
    o.cor(0xb67c48, 0.8, 'madeira').cubo(0.62, 0.05, 0.2, 1.95 * l, 0.28, 1.24).cubo(0.62, 0.14, 0.04, 1.95 * l, 0.4, 1.14).cor(0x54606a, 0.5).cubo(0.05, 0.2, 0.18, 1.95 * l - 0.24, 0.09, 1.24).cubo(0.05, 0.2, 0.18, 1.95 * l + 0.24, 0.09, 1.24);
    // bandeirinhas no telhado
    o.cor(0xf4efe4, 0.5).tubo(0.018, 0.018, 0.62, 2.3 * l, 2.28, 0.5).cor(l < 0 ? LOJA.brinquedo : LOJA.beleza, 0.9, 'pano', 0, 0, 0.5).cubo(0.32, 0.18, 0.015, 2.3 * l + 0.17, 2.68, 0.5, 0, 0, 0, 0.005);
  }
  const g = o.fecha();
  placa(g, 'SHOPPING', 1.72, 0.4, 0, 1.55, 1.62, '#d9654f');
  return g;
}

/** O pedaço da cidade em volta do shopping. */
export const verdeDoShopping: [string, number, number, number][] = [['tree_a', 0.44, -3.9, -6.4], ['tree_c', 0.42, 3.8, -6.6], ['pine_a', 0.5, -2.4, -7.8], ['tree_b', 0.46, 2.5, -8.2], ['tree_d', 0.44, 0.2, -8.6], ['bush_a', 0.32, -3.5, -3.6], ['bush_b', 0.32, 3.5, -3.6]];
