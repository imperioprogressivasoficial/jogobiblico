/** Espaço: foguete, astronauta, telescópio e planetas de pano, com cores calmas de quarto de criança. */
import * as THREE from 'three';
import { estrela, type Obra } from '../festas/obra';
import { varal, type Conjunto, type P3 } from '../festas/pecas';
import { olhinho } from './arca';

const [LOUCA, CORAL, PISCINA, OURO, LILAS] = [0xf2ede2, 0xd9826b, 0x79b0b8, 0xe4bb69, 0xa79ccb];
export const estrelinha = (o: Obra, x: number, y: number, z: number, r: number, cor = OURO, gira = 0): void => { o.cor(cor, 0.7, 'pano', 0.22).forma(estrela(5, 0.52), 0.25, x, y, z, 0, 0, gira, r, 0.12, 3); };
/** Planeta de raio 1; com anel, com faixas ou com crateras. */
export function planeta(o: Obra, tipo: number, luz = 0.1): void {
  const c = [[0xe2b48a, 0xd39c74, 0xf0d2aa], [0x86b3c4, 0x9cc6c9, 0xbcdcd8], [0xb3a4d2, 0x9d8dc0, 0xcabfe2], [0xe6e1d6, 0xcfc8bb, 0xf5f1e8], [0xd89483, 0xc67f70, 0xe9b3a2]][tipo % 5];
  o.cor(c[0], 0.9, 'pedra', luz).bola(1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 32);
  if (tipo === 3) { for (const [x, y, r] of [[-0.35, 0.35, 0.24], [0.3, 0.05, 0.3], [-0.2, -0.42, 0.18], [0.45, 0.55, 0.13], [0.35, -0.55, 0.15], [-0.62, -0.05, 0.13]]) { const z = Math.sqrt(1 - x * x - y * y); o.em(x, y, z, () => o.cor(c[1], 0.95, 'pedra', luz).aro(r, r * 0.16, 0, 0, 0, 0, 0, 0, 6.283, 22).cor(0xdad3c6, 0.95, 'pedra', luz).bola(r * 0.96, 0, 0, -0.02, 1, 1, 0.12, 0, 0, 0, 16), Math.atan2(x, z), 1, -Math.asin(y)); } return; }
  for (const [y, r] of [[0.52, 0.09], [0.12, 0.14], [-0.34, 0.1], [-0.66, 0.07]]) { const q = Math.sqrt(1 - y * y); o.cor(y === 0.12 ? c[2] : c[1], 0.9, 'pedra', luz).aro(q * 0.975, r * 0.6, 0, y, 0, Math.PI / 2, 0, 0, 6.283, 44, 1, 1, 1.5); }
  if (tipo === 0) for (const [r, t, k] of [[1.42, 0.09, 0], [1.66, 0.07, 1]] as const) o.cor(k ? 0xcfae8e : 0xefdcb8, 0.8, 'pano', luz).em(0, 0, 0, () => o.aro(r, t, 0, 0, 0, Math.PI / 2, 0, 0, 6.283, 60, 1, 1, 0.35), 0, 1, 0.32, 0.22);
}
/** Foguete de pé, 2,4 de altura. */
export function foguete(o: Obra, bicho = true): void {
  o.cor(LOUCA, 0.5).torno([[0.001, 0.34], [0.3, 0.34], [0.4, 0.62], [0.45, 1.0], [0.42, 1.42], [0.32, 1.78], [0.3, 1.8]], 0, 0, 0, 32).cor(CORAL, 0.5).torno([[0.31, 1.78], [0.26, 1.94], [0.15, 2.16], [0.05, 2.3], [0.001, 2.34]], 0, 0, 0, 32).cor(OURO, 0.4).bola(0.055, 0, 2.36, 0).cor(CORAL, 0.5).torno([[0.41, 0.6], [0.435, 0.6], [0.45, 0.72], [0.425, 0.73]], 0, 0, 0, 32);
  o.cor(0x8d8fa3, 0.45).torno([[0.2, 0.36], [0.24, 0.22], [0.3, 0.14], [0.27, 0.14], [0.2, 0.22], [0.001, 0.26]], 0, 0, 0, 24);
  const asa = new THREE.Shape(); asa.moveTo(0, 0.55); asa.quadraticCurveTo(0.34, 0.4, 0.4, -0.12); asa.quadraticCurveTo(0.18, 0.08, 0, 0.02); asa.closePath();
  for (let i = 0; i < 4; i++) o.em(0, 0.42, 0, () => o.cor(PISCINA, 0.5).forma(asa, 0.05, 0.36, 0, 0, 0, 0, 0, 1, 0.025, 10), Math.PI / 4 + (i * Math.PI) / 2);
  o.cor(OURO, 0.4).aro(0.2, 0.042, 0, 1.24, 0.42, -0.06, 0, 0, 6.283, 30).cor(0x9cc9d6, 0.12, 'liso', 0.12).bola(0.19, 0, 1.24, 0.4, 1, 1, 0.22, 0, 0, 0, 20);
  if (bicho) { o.cor(0xb98a62, 0.95, 'pano').bola(0.12, 0, 1.21, 0.43, 1, 0.95, 0.5, 0, 0, 0, 14).bola(0.035, -0.09, 1.31, 0.43, 1, 1, 0.6, 0, 0, 0, 8).bola(0.035, 0.09, 1.31, 0.43, 1, 1, 0.6, 0, 0, 0, 8).cor(0x7a5136, 0.95, 'pano').bola(0.062, 0, 1.185, 0.48, 1.2, 0.8, 0.5, 0, 0, 0, 10); for (const l of [1, -1]) olhinho(o, 0.055 * l, 1.24, 0.482, 0.017); }
  for (const y of [0.92, 1.6]) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, r = y > 1 ? 0.372 : 0.452; o.cor(0xcfc8b8, 0.5).bola(0.016, Math.cos(a) * r, y, Math.sin(a) * r, 1, 1, 1, 0, 0, 0, 6); }
}
/** Ursinho astronauta, 1,6 de altura. */
export function astronauta(o: Obra): void {
  o.cor(LOUCA, 0.9, 'pano').bola(0.38, 0, 0.6, 0, 0.95, 1.05, 0.85, 0, 0, 0, 24);
  for (const l of [1, -1]) {
    o.cor(LOUCA, 0.9, 'pano').barra([0.18 * l, 0.12, 0.05], [0.17 * l, 0.42, 0], 0.15, 0.17, 16).cor(CORAL, 0.7, 'pano').bola(0.17, 0.19 * l, 0.08, 0.1, 1, 0.62, 1.3, 0, 0, 0, 14).cor(PISCINA, 0.8, 'pano').aro(0.155, 0.025, 0.185 * l, 0.22, 0.04, Math.PI / 2, 0, 0, 6.283, 20);
    const m: P3 = l > 0 ? [0.62, 1.08, 0.2] : [-0.58, 0.5, 0.2]; o.cor(LOUCA, 0.9, 'pano').barra([0.3 * l, 0.82, 0], m, 0.13, 0.11, 14).bola(0.13, 0.31 * l, 0.82, 0).cor(CORAL, 0.8, 'pano').bola(0.13, m[0] * 1.05, m[1] + (l > 0 ? 0.06 : -0.05), m[2] + 0.03, 1, 1, 1, 0, 0, 0, 14).cor(PISCINA, 0.8, 'pano').bola(0.122, m[0] * 0.96, m[1] - (l > 0 ? 0.05 : -0.05), m[2] - 0.01, 1, 0.5, 1, 0, 0, l > 0 ? -0.8 : 0.8, 12);
  }
  o.cor(0xd8d2c4, 0.8, 'pano').cubo(0.5, 0.56, 0.24, 0, 0.42, -0.36, 0, 0, 0, 0.07).cor(0x6d7597, 0.5).cubo(0.26, 0.17, 0.05, 0, 0.56, 0.3, -0.1, 0, 0, 0.03); [OURO, CORAL, PISCINA].forEach((c, i) => o.cor(c, 0.4, 'liso', 0.2).bola(0.024, -0.07 + i * 0.07, 0.65, 0.335, 1, 1, 0.6, 0, 0, 0, 8));
  // capacete aberto na frente e o ursinho dentro
  o.cor(LOUCA, 0.45).geoMeia(0.43, 0, 1.24, 0).cor(OURO, 0.4).aro(0.33, 0.045, 0, 1.2, 0.27, -0.2, 0, 0, 6.283, 34).cor(PISCINA, 0.6).aro(0.27, 0.045, 0, 0.93, 0, Math.PI / 2, 0, 0, 6.283, 28);
  o.cor(0xb98a62, 0.95, 'pano').bola(0.31, 0, 1.2, 0.05, 1, 0.98, 0.9, 0, 0, 0, 22).cor(0xe8cfa8, 0.95, 'pano').bola(0.13, 0, 1.12, 0.31, 1.2, 0.85, 0.7, 0, 0, 0, 14).cor(0x4d2f22, 0.4).bola(0.042, 0, 1.17, 0.405, 1.25, 0.8, 0.7, 0, 0, 0, 10);
  for (const l of [1, -1]) { olhinho(o, 0.125 * l, 1.26, 0.305, 0.04); o.cor(0xe6a392, 0.95, 'pano').bola(0.045, 0.2 * l, 1.15, 0.265, 1, 0.7, 0.4, 0, 0, 0, 8); }
}
function telescopio(o: Obra): void {
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; o.cor(0xa9713f, 0.8, 'madeira').barra([Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46], [Math.cos(a) * 0.05, 1.05, Math.sin(a) * 0.05], 0.035, 0.04, 10); }
  o.cor(OURO, 0.35).bola(0.09, 0, 1.08, 0).em(0, 1.2, 0, () => { o.cor(PISCINA, 0.45).tubo(0.16, 0.13, 0.8, 0, -0.4, 0, 0, 0, 0, 24).cor(OURO, 0.35).tubo(0.185, 0.185, 0.09, 0, 0.36, 0, 0, 0, 0, 26).tubo(0.145, 0.145, 0.06, 0, -0.1, 0, 0, 0, 0, 24).cor(0x343c63, 0.1).tubo(0.15, 0.15, 0.02, 0, 0.44, 0, 0, 0, 0, 24).cor(LOUCA, 0.45).tubo(0.09, 0.07, 0.3, 0, -0.66, 0, 0, 0, 0, 20).cor(OURO, 0.35).tubo(0.08, 0.1, 0.07, 0, -0.73, 0, 0, 0, 0, 20); }, 0.5, 1, 0.95, 0);
}
const lua = (o: Obra, w: number): void => { o.cor(0xc9c4d6, 1, 'pedra').bola(w, 0, -w * 0.72, 0, 1, 0.8, 0.62, 0, 0, 0, 36); for (const [x, z, r] of [[-0.55, 0.32, 0.17], [0.5, 0.34, 0.13], [0.1, 0.46, 0.1], [-0.2, 0.42, 0.07]]) o.cor(0xb4aec4, 1, 'pedra').aro(r * w, r * w * 0.2, x * w, w * (Math.sqrt(Math.max(0, 1 - x * x - (z / 0.62) ** 2)) * 0.8 - 0.72), z * w, Math.PI / 2 + 0.45, 0, -x * 0.7, 6.283, 22); };
export const conjuntoEspaco: Conjunto = {
  varal: (o, g, b, n, t) => varal(o, g, b, Math.max(5, Math.round(n * 0.6)), 0xe9e3f2, (i) => { o.cor(0xe9e3f2, 0.8).barra([0, 0, 0], [0, -0.1 * t - (i % 3) * 0.04, 0], 0.005, 0.005, 5); const y = -0.2 * t - (i % 3) * 0.04; if (i % 2) o.em(0, y, 0, () => planeta(o, [0, 1, 2, 4][(i >> 1) % 4], 0.16), 0, 0.075 * t); else estrelinha(o, 0, y, 0, 0.12 * t); }),
  parede: (o) => { o.em(-0.08, 0, 0.1, () => planeta(o, 0), 0, 0.56); estrelinha(o, 0.82, 0.62, 0, 0.24, OURO, 0.2); estrelinha(o, -0.82, 0.66, 0, 0.17, 0xf4ead0, -0.2); estrelinha(o, 0.72, -0.66, 0, 0.15, 0xf4ead0, 0.4); o.em(-0.78, -0.62, 0.05, () => planeta(o, 1), 0, 0.2); },
  mesa: (o) => o.em(0, -0.02, 0, () => foguete(o), -0.2, 0.25),
  chao: (o) => { o.em(-0.05, 0, 0, () => telescopio(o), -0.9, 1.08); },
  cena: (o) => { o.em(0, 0.05, 0, () => lua(o, 1.7)); o.em(-0.15, 0.1, 0, () => foguete(o), 0.1, 1.06); o.em(1.05, -0.05, 0.42, () => astronauta(o), -0.35, 0.74); },
  canto: (o) => { o.em(0, 0, 0, () => astronauta(o), 0.15, 1.28); },
  praca: (o) => { o.em(0, 0.42, 0, () => lua(o, 0.62)); o.em(0, 0.3, 0, () => foguete(o), 0.1, 0.92); },
  papel: [[LILAS, OURO]],
};
