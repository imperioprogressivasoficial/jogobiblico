/** O cenário da praia: areia, mar, céu, coqueiros e as coisas de passar o dia, em poucas malhas. */
import * as THREE from 'three';
import type { Cenario } from '../cenarios';
import { Obra } from '../festas/obra';
import { mata, TINTA as T } from '../parque/pecas';
import { Mar, areiaEm, ceuPraia } from './mar';
import { CONCHAS, balde, barquinho, bola, concha, coqueiro, guardaSol, pazinha, prancha, toalha } from './pecas';

export const CEU = 0xc4e6ee;
/** O mar desta praia: quem mexe nele são as brincadeiras. */
export let mar: Mar;

export function praia(): Cenario {
  const g = new THREE.Group(), o = new Obra();
  mar = new Mar();
  const chao = (x: number, z: number) => areiaEm(x, z);
  // coqueiros emoldurando a vista, dos dois lados
  const palmas = new Obra(); // sem sombra: ela manchava o mar
  for (const [x, z, h, r, c] of [[-5.6, -1.6, 6.2, 0.1, 0.26], [-7.6, 0.6, 5.4, 0.7, 0.2], [6.2, -2.4, 6.8, 3.0, 0.24], [8.2, 0.2, 5.6, 2.5, 0.18]]) coqueiro(palmas, x, z, h, r, c, chao(x, z) - 0.05);
  guardaSol(o, 2.75, -0.55, 1.12, 0.13, T.coral, T.creme, chao(2.75, -0.55), 0.35);
  toalha(o, 2.7, 0.55, -0.32, 1, T.turquesa, T.creme, chao(2.7, 0.5) + 0.014);
  // brinquedos que só aparecem quando ninguém está brincando
  const soltos = new Obra();
  prancha(soltos, -3.35, -0.9, 1.06, 0.3, 0.1, T.creme, T.mostarda, chao(-3.35, -0.9));
  balde(soltos, -1.75, chao(-1.75, 2.5), 2.5, 0.92, T.mostarda, false, true, 0.7);
  pazinha(soltos, -1.3, 0.075, 2.72, -1.3, 0.7, 0.2, 0.92, T.turquesa);
  bola(soltos, 1.75, chao(1.75, 2.35) + 0.25, 2.35);
  // conchinhas e pedrinhas soltas
  for (let i = 0; i < 16; i++) { const x = o.s(-5, 5), z = o.s(-1.4, 5.6); if (Math.hypot(x, z - 0.9) < 2.1 || Math.hypot(Math.abs(x) - 1.6, z - 2.5) < 0.7) continue; o.em(x, chao(x, z) - 0.01, z, () => concha(o, CONCHAS[i % 3]), o.s(0, 6), o.s(0.32, 0.5)); }
  // morros bem longe
  for (const [x, z, a, b] of [[-21, -46, 9, 5.2], [-31, -44, 11, 7.4], [27, -47, 10, 4.2]]) o.cor(0x7fa37c, 1).varia(0.06).bola(1, x, -1.2, z, a, b, 4, 0, 0, 0, 22);
  const barco = new Obra();
  barquinho(barco);
  const b = barco.fecha();
  b.scale.setScalar(1.15);
  const mato: [string, number, number, number][] = [['bush_a', 0.5, -5.2, -0.6], ['bush_b', 0.55, 7.0, -1.2], ['fern', 0.5, -4.6, 0.7], ['fern', 0.55, 5.6, 0.2], ['bush_b', 0.6, -8.8, 1.8], ['grass_b', 0.4, 4.9, 1.6], ['grass_b', 0.42, -4.9, 2.2], ['plant', 0.45, 6.4, 1.9]];
  const plantas = mata(mato, true);
  const [sombra, brinca] = [palmas.fecha(), soltos.fecha()];
  sombra.traverse((x) => { x.castShadow = false; });
  g.userData.soltos = brinca;
  g.add(ceuPraia(), mar.areia(), mar.grupo, o.fecha(), sombra, brinca, b, plantas);
  g.userData.barco = b;
  g.userData.mata = [sombra, plantas];
  return { grupo: g, ceu: CEU };
}
