/** Relevos maiores dos quadros. */
import type { Obra } from '../festas/obra';
import { coracaozinho, flor } from '../festas/pecas';

export function arcoIris(o: Obra): void {
  [0xe06a62, 0xf0a04e, 0xf4d160, 0x7fbf74, 0x64a9dc, 0x9a86cf].forEach((c, i) => o.cor(c, 0.7, 'pano').aro(0.31 - i * 0.035, 0.0185, 0, -0.12, 0.05, 0, 0, 0, Math.PI, 30));
  for (const l of [-1, 1]) for (const [x, y, r] of [[0, 0, 0.085], [-0.08, -0.02, 0.062], [0.08, -0.02, 0.062], [0.02, 0.055, 0.06]]) o.cor(0xffffff, 0.95).bola(r, 0.225 * l + x, -0.16 + y, 0.075, 1, 1, 0.75, 0, 0, 0, 14);
}
export function cruzQuadro(o: Obra): void {
  o.cor(0x9a6234, 0.8, 'madeira').cubo(0.09, 0.56, 0.07, 0, -0.27, 0.05, 0, 0, 0, 0.02).cubo(0.34, 0.09, 0.07, 0, 0.06, 0.052, 0, 0, 0, 0.02);
  coracaozinho(o, 0, 0.105, 0.105, 0.055, 0xe0607a);
  for (const [x, y, r, c] of [[-0.17, -0.25, 0.07, 0xf4a3b5], [-0.05, -0.28, 0.065, 0xffffff], [0.07, -0.26, 0.07, 0xf4c95e], [0.19, -0.27, 0.06, 0xb7a3df]]) flor(o, x, y, 0.09, r, c);
}
