/** Os bichinhos e as coisas do cenário vivo: cada um aparece, faz a sua graça e vai embora. */
import * as THREE from 'three';
import { coracao, estrela, type Obra } from '../festas/obra';
import { faz } from '../fe/pecas';

const { sin, cos, PI } = Math;
const PRETO = 0x2a1a14, ROSA = 0xffa79a, OURO = 0xffcf3a;
const olho = (o: Obra, x: number, y: number, z: number, r: number): void => { o.cor(PRETO, 0.15).bola(r, x, y, z, 0.85, 1.15, 0.6, 0, 0, 0, 12).cor(0xffffff, 0.2).bola(r * 0.36, x + r * 0.26, y + r * 0.45, z + r * 0.42, 1, 1, 0.6, 0, 0, 0, 8); };
const riso = (o: Obra, x: number, y: number, z: number, l: number, e = 0.008): void => { o.cor(PRETO, 0.5).fio([[x - l, y, z - l * 0.25], [x - l * 0.5, y - l * 0.5, z], [x + l * 0.5, y - l * 0.5, z], [x + l, y, z - l * 0.25]], e, 12); };
const bochechas = (o: Obra, x: number, y: number, z: number, r: number): void => { o.cor(ROSA, 0.8); for (const l of [-1, 1]) o.bola(r, x * l, y, z, 1, 0.65, 0.4, 0, 0.5 * l, 0, 10); };

/** Sapinho sentado, olhando para +z. Uns 0,4 de altura. */
export const sapo = (): THREE.Group => faz((o) => {
  o.cor(0x6fb84a, 0.5).bola(0.17, 0, 0.14, 0, 1.12, 0.82, 1.02, 0, 0, 0, 24).cor(0xe9f2b8, 0.6).bola(0.135, 0, 0.115, 0.058, 1, 0.8, 0.95, 0, 0, 0, 20);
  for (const l of [-1, 1]) {
    o.cor(0x6fb84a, 0.5).bola(0.066, 0.092 * l, 0.28, 0.065, 1, 1, 1, 0, 0, 0, 16).cor(0xffffff, 0.25).bola(0.05, 0.096 * l, 0.288, 0.092, 1, 1, 0.8, 0, 0, 0, 14); olho(o, 0.097 * l, 0.29, 0.128, 0.03);
    o.cor(0x5da33c, 0.55).bola(0.1, 0.155 * l, 0.085, -0.03, 0.72, 0.85, 1.25, 0, 0.35 * l, 0, 16).bola(0.05, 0.19 * l, 0.022, 0.1, 1, 0.42, 1.5, 0, 0.5 * l, 0, 12).bola(0.034, 0.088 * l, 0.02, 0.17, 1, 0.5, 1.5, 0, 0.3 * l, 0, 10);
  }
  riso(o, 0, 0.19, 0.172, 0.085, 0.009); bochechas(o, 0.118, 0.178, 0.135, 0.024);
});
/** Joaninha de `n` bolinhas: a criança conta. Olha para +z, uns 0,3 de comprido; vista de cima. */
export function joaninha(n: number): { g: THREE.Group; asas: THREE.Object3D[] } {
  const g = faz((o) => {
    o.cor(PRETO, 0.4).bola(0.13, 0, 0.09, 0, 1, 0.6, 1.1, 0, 0, 0, 18).bola(0.08, 0, 0.105, 0.15, 1.1, 0.95, 0.9, 0, 0, 0, 16);
    for (const l of [-1, 1]) { o.cor(0xffffff, 0.3).bola(0.027, 0.036 * l, 0.135, 0.205, 1, 1.1, 0.6, 0, 0, 0, 12).cor(PRETO, 0.2).bola(0.014, 0.036 * l, 0.136, 0.219, 1, 1.1, 0.6, 0, 0, 0, 8).cor(PRETO, 0.5).fio([[0.03 * l, 0.17, 0.17], [0.05 * l, 0.23, 0.2], [0.085 * l, 0.245, 0.225]], 0.006, 10).bola(0.013, 0.085 * l, 0.245, 0.225, 1, 1, 1, 0, 0, 0, 8); for (let i = 0; i < 3; i++) o.barra([0.1 * l, 0.06, -0.07 + i * 0.075], [0.17 * l, 0, -0.09 + i * 0.09], 0.009, 0.007, 6); }
  });
  const asas = [-1, 1].map((l) => { const a = faz((o) => {
    o.cor(0xe5382e, 0.3).em(0, 0, 0, (q) => q.bola(0.155, 0.012 * l, 0, 0, 0.95, 0.78, 1.12, 0, 0, 0.12 * l, 22));
    for (let i = 0; i < n; i++) if ((i % 2 ? 1 : -1) === l) { const k = Math.floor(i / 2), z = 0.085 - k * 0.082, x = (0.062 + (k % 2) * 0.012) * l; o.cor(PRETO, 0.4).bola(0.027, x, 0.104 - z * z * 2.2, z, 1, 0.35, 1, 0, 0, 0, 12); }
  }); a.position.y = 0.09; g.add(a); return a; });
  return { g, asas };
}
/** Passarinho gordinho. Os pés ficam no zero; olha para +z. */
export function passaro(cor = 0x5aa9e0, barriga = 0xfff0d2): { g: THREE.Group; bate(t: number, v?: number): void; fecha(): void } {
  const g = faz((o) => {
    o.cor(cor, 0.8).bola(0.15, 0, 0.18, 0, 0.95, 0.95, 1.12, 0, 0, 0, 22).bola(0.105, 0, 0.315, 0.07, 1, 0.98, 1, 0, 0, 0, 20).cor(barriga, 0.85).bola(0.115, 0, 0.15, 0.062, 0.95, 0.95, 0.9, 0, 0, 0, 18).bola(0.05, 0, 0.29, 0.135, 1.2, 0.9, 0.7, 0, 0, 0, 14);
    o.cor(0xf0a24a, 0.45).tubo(0.002, 0.024, 0.06, 0, 0.312, 0.165, PI / 2, 0, 0, 10); for (const l of [-1, 1]) { olho(o, 0.05 * l, 0.345, 0.15, 0.021); o.cor(0xf0a24a, 0.6).barra([0.05 * l, 0.06, 0.02], [0.05 * l, 0.006, 0.03], 0.009, 0.008, 6).bola(0.02, 0.05 * l, 0.008, 0.045, 1, 0.4, 1.4, 0, 0, 0, 8); }
    for (let i = -1; i <= 1; i++) o.cor(cor, 0.85).varia(0.12).bola(0.04, i * 0.03, 0.17, -0.2, 0.8, 0.35, 2.1, 0.25, i * -0.2, 0, 10);
    o.cor(cor, 0.85).bola(0.025, 0, 0.42, 0.05, 0.6, 1.6, 0.7, -0.5, 0, 0, 8).bola(0.02, 0.018, 0.41, 0.03, 0.6, 1.5, 0.7, -0.6, 0, -0.3, 8);
  });
  const asas = [-1, 1].map((l) => { const a = faz((o) => { for (let i = 0; i < 4; i++) o.cor(cor, 0.85).varia(0.14).bola(0.07, 0.07 * l + i * 0.045 * l, -0.01 * i, -0.02 * i, 1.1, 0.24, 1.35 - i * 0.16, 0, (0.15 + i * 0.13) * l, 0, 12); }); a.position.set(0.11 * l, 0.22, 0.02); g.add(a); return a; });
  const fecha = (): void => asas.forEach((a, i) => { a.rotation.set(0, 0, (i ? -1 : 1) * 1.25); a.scale.setScalar(0.72); });
  fecha();
  return { g, fecha, bate: (t, v = 26) => asas.forEach((a, i) => { a.scale.setScalar(1); a.rotation.z = (i ? 1 : -1) * (0.25 + sin(t * v) * 0.8); }) };
}
/** Toupeirinha de óculos: a parte de cima, para sair do buraco. */
export const toupeira = (): THREE.Group => faz((o) => {
  o.cor(0x6d5648, 0.95).bola(0.2, 0, 0.16, 0, 1, 1.35, 0.95, 0, 0, 0, 24).cor(0xe8c9ae, 0.9).bola(0.12, 0, 0.2, 0.12, 1, 0.8, 0.8, 0, 0, 0, 18).cor(0xf08c94, 0.4).bola(0.042, 0, 0.24, 0.215, 1.2, 0.9, 0.8, 0, 0, 0, 14);
  for (const l of [-1, 1]) { olho(o, 0.075 * l, 0.31, 0.158, 0.021); o.cor(OURO, 0.35).aro(0.044, 0.007, 0.075 * l, 0.31, 0.168).cor(0xf0b9a6, 0.8).bola(0.065, 0.2 * l, 0.1, 0.12, 0.7, 1, 0.55, 0.4, 0, 0.4 * l, 14); for (let i = 0; i < 3; i++) o.cor(0xfff3dc, 0.5).bola(0.014, 0.2 * l + (i - 1) * 0.03, 0.16, 0.155, 0.7, 1.7, 0.7, 0.3, 0, 0, 8); }
  o.cor(OURO, 0.35).barra([-0.032, 0.31, 0.172], [0.032, 0.31, 0.172], 0.006, 0.006, 6); riso(o, 0, 0.17, 0.215, 0.045, 0.007);
});
/** Montinho de terra com o buraco no meio. */
export const buraco = (): THREE.Group => faz((o) => { o.cor(0x3a2416, 1).tubo(0.21, 0.21, 0.012, 0, 0.004, 0, 0, 0, 0, 26); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; o.cor(o.um([0x8a5c3a, 0x7a4f30, 0x9a6a44]), 1, 'pedra').bola(0.062 + (i % 3) * 0.012, cos(a) * 0.245, 0.018, sin(a) * 0.245, 1, 0.75, 1, 0, a, 0, 10); } });
/** Formiguinha que carrega uma folha, uma migalha ou (a forte) um haltere. Anda para +z. */
export const formiga = (leva: 'folha' | 'migalha' | 'peso' | '' = ''): THREE.Group => faz((o) => {
  o.cor(0x8a3f22, 0.4).bola(0.062, 0, 0.075, -0.1, 0.9, 0.85, 1.25, 0, 0, 0, 16).bola(0.036, 0, 0.075, 0, 1, 0.9, 1.1, 0, 0, 0, 12).bola(0.054, 0, 0.095, 0.085, 1.05, 1, 1, 0, 0, 0, 16);
  for (const l of [-1, 1]) { olho(o, 0.026 * l, 0.108, 0.13, 0.015); o.cor(0x8a3f22, 0.5).fio([[0.02 * l, 0.14, 0.1], [0.04 * l, 0.185, 0.125], [0.066 * l, 0.19, 0.155]], 0.005, 8); for (let i = -1; i <= 1; i++) o.barra([0.028 * l, 0.07, i * 0.03], [0.095 * l, 0, i * 0.065], 0.007, 0.005, 6); }
  if (leva === 'folha') o.cor(0x6fae4a, 0.7).em(0, 0.24, 0, (q) => q.bola(0.12, 0, 0, 0, 0.75, 0.09, 1.3, 0.25, 0, 0.2, 16)).cor(0x4d8f3c, 0.8).barra([0, 0.13, 0], [0, 0.235, 0], 0.006, 0.006, 6);
  if (leva === 'migalha') o.cor(0xe6b468, 0.95, 'pedra').bola(0.07, 0, 0.2, 0, 1.1, 0.85, 1, 0.2, 0.4, 0, 12);
  if (leva === 'peso') { o.cor(0x8d96a0, 0.3).barra([-0.2, 0.27, 0], [0.2, 0.27, 0], 0.014, 0.014, 10).cor(0x8a3f22, 0.5); for (const l of [-1, 1]) o.barra([0.03 * l, 0.09, 0.02], [0.08 * l, 0.265, 0], 0.008, 0.007, 6).cor(0xe5453c, 0.35).tubo(0.085, 0.085, 0.06, 0.17 * l, 0.27, 0, 0, 0, PI / 2, 22).cor(0x8a3f22, 0.5); }
});
/** Minhoquinha em pé, saindo de algum lugar. */
export const minhoca = (oculos = false): THREE.Group => faz((o) => {
  for (let i = 0; i < 9; i++) o.cor(i % 2 ? 0xf2a08e : 0xe98d7c, 0.6).bola(0.05 + (i === 8 ? 0.012 : 0), sin(i * 0.5) * 0.03, 0.03 + i * 0.044, 0, 1, 0.85, 1, 0, 0, 0, 16);
  const x = sin(4) * 0.03, y = 0.395; for (const l of [-1, 1]) { olho(o, x + 0.026 * l, y, 0.052, 0.016); if (oculos) o.cor(0x4684c8, 0.35).aro(0.03, 0.006, x + 0.028 * l, y, 0.066); }
  riso(o, x, y - 0.03, 0.058, 0.02, 0.005);
});
/** Abelhinha gorducha. */
export function abelha(): { g: THREE.Group; bate(t: number): void } {
  const g = faz((o) => { for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0x4a2f20 : 0xffc93c, 0.6).bola(0.098 - Math.abs(i - 1.4) * 0.012, 0, 0, 0.07 - i * 0.055, 1, 1, 0.5, 0, 0, 0, 18); o.cor(0xffc93c, 0.6).bola(0.082, 0, 0.02, 0.13, 1, 1, 0.9, 0, 0, 0, 18); for (const l of [-1, 1]) { olho(o, 0.034 * l, 0.035, 0.195, 0.017); o.cor(0x4a2f20, 0.5).fio([[0.02 * l, 0.09, 0.15], [0.04 * l, 0.14, 0.18], [0.06 * l, 0.145, 0.2]], 0.005, 8); } riso(o, 0, 0.002, 0.2, 0.022, 0.005); });
  const asas = [-1, 1].map((l) => { const a = faz((o) => o.cor(0xeaf6fb, 0.25, 'liso', 0.15).bola(0.075, 0.07 * l, 0.015, -0.02, 1.1, 0.12, 0.75, 0, 0.3 * l, 0, 14)); a.position.y = 0.08; g.add(a); return a; });
  return { g, bate: (t) => asas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.5 + sin(t * 40) * 0.45); }) };
}
/** Caranguejo de pinça levantada. */
export function caranguejo(): { g: THREE.Group; anda(t: number): void } {
  const g = faz((o) => { o.cor(0xe8604c, 0.45).bola(0.17, 0, 0.13, 0, 1.25, 0.72, 0.92, 0, 0, 0, 24).cor(0xffd9b8, 0.6).bola(0.13, 0, 0.1, 0.05, 1.2, 0.6, 0.85, 0, 0, 0, 18); for (const l of [-1, 1]) { o.cor(0xe8604c, 0.45).barra([0.06 * l, 0.22, 0.07], [0.075 * l, 0.31, 0.09], 0.013, 0.012, 8).cor(0xffffff, 0.25).bola(0.042, 0.077 * l, 0.33, 0.095, 1, 1, 1, 0, 0, 0, 14); olho(o, 0.078 * l, 0.332, 0.128, 0.024); } riso(o, 0, 0.145, 0.165, 0.05, 0.007); bochechas(o, 0.11, 0.135, 0.132, 0.022); });
  const pernas = [-1, 1].flatMap((l) => [0, 1, 2].map((i) => { const p = faz((o) => o.cor(0xd0523f, 0.5).barra([0, 0, 0], [0.09 * l, 0.03, 0], 0.016, 0.014, 8).barra([0.09 * l, 0.03, 0], [0.13 * l, -0.1, 0], 0.014, 0.006, 8)); p.position.set(0.17 * l, 0.1, -0.06 + i * 0.055); g.add(p); return p; }));
  const garras = [-1, 1].map((l) => { const p = faz((o) => { o.cor(0xe8604c, 0.45).barra([0, 0, 0], [0.1 * l, 0.06, 0.05], 0.02, 0.018, 8).bola(0.062, 0.14 * l, 0.12, 0.06, 0.85, 1.15, 0.7, 0, 0, -0.3 * l, 16).bola(0.028, 0.17 * l, 0.2, 0.06, 0.7, 1.7, 0.7, 0, 0, 0.4 * l, 10).bola(0.024, 0.105 * l, 0.195, 0.06, 0.7, 1.6, 0.7, 0, 0, -0.5 * l, 10); }); p.position.set(0.16 * l, 0.14, 0.06); g.add(p); return p; });
  return { g, anda: (t) => { pernas.forEach((p, i) => { p.rotation.z = sin(t * 16 + i * 1.7) * 0.3; }); garras.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * (0.15 + sin(t * 7 + i) * 0.22); }); } };
}
/** Golfinho saltando; anda para +x. */
export const golfinho = (): THREE.Group => faz((o) => {
  const corpo = (r: number, dy: number): THREE.BufferGeometry => { const g = new THREE.LatheGeometry([[0.001, -1.15], [0.05, -1.05], [0.09, -0.9], [0.19, -0.5], [0.275, -0.1], [0.29, 0.2], [0.25, 0.52], [0.17, 0.74], [0.085, 0.86], [0.06, 1.02], [0.001, 1.08]].map(([a, b]) => new THREE.Vector2(a * r, b)), 26); g.rotateZ(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - (p.getX(i) - 0.15) ** 2 * 0.34 + dy); g.computeVertexNormals(); return g; };
  o.cor(0x5f93bd, 0.35).geo(corpo(1, 0), new THREE.Matrix4()).cor(0xeaf4f8, 0.4).geo(corpo(0.9, -0.055), new THREE.Matrix4().makeScale(0.93, 1, 0.88));
  o.cor(0x5f93bd, 0.35).bola(0.2, -0.12, 0.31, 0, 0.62, 1.1, 0.16, 0, 0, 0.75, 14);
  for (const l of [-1, 1]) { o.cor(0x4f81aa, 0.4).bola(0.19, 0.22, -0.2, 0.27 * l, 0.5, 1.05, 0.16, 0.8 * l, 0, 0.6, 12).bola(0.19, -1.24, -0.62, 0.13 * l, 0.8, 0.16, 1.05, 0, 0.6 * l, 0.75, 12); o.cor(PRETO, 0.2).bola(0.032, 0.68, -0.04, 0.178 * l, 1, 1.1, 0.5, 0, 0, 0, 12).cor(0xffffff, 0.2).bola(0.011, 0.69, -0.026, 0.192 * l, 1, 1, 0.6, 0, 0, 0, 8).cor(PRETO, 0.5).fio([[1.0, -0.265, 0.045 * l], [0.88, -0.235, 0.078 * l], [0.78, -0.2, 0.125 * l], [0.72, -0.16, 0.152 * l]], 0.007, 10); }
});
/** Nota musical colorida, com carinha. */
export const nota = (cor: number, dupla = false): THREE.Group => faz((o) => {
  const uma = (x: number): void => { o.cor(cor, 0.4, 'liso', 0.12).bola(0.085, x, 0, 0, 1.2, 0.88, 0.7, 0, 0, 0.35, 18).barra([x + 0.088, 0.02, 0], [x + 0.088, 0.38, 0], 0.017, 0.017, 10); };
  uma(0); if (dupla) { uma(0.27); o.cor(cor, 0.4, 'liso', 0.12).cubo(0.3, 0.06, 0.035, 0.223, 0.35, 0, 0, 0, 0.05, 0.012); } else o.fio([[0.088, 0.38, 0], [0.15, 0.32, 0], [0.2, 0.22, 0], [0.175, 0.14, 0]], 0.019, 14);
  olho(o, -0.03, 0.012, 0.056, 0.012); olho(o, 0.03, 0.03, 0.056, 0.012);
});
/** Livro que abre: `abre(0..1)`. A capa olha para +z. */
export function livro(cor = 0x4684c8, sinal: 'cruz' | 'estrela' = 'estrela'): { g: THREE.Group; abre(k: number): void } {
  const g = new THREE.Group();
  const lados = [-1, 1].map((l) => { const a = faz((o) => {
    o.cor(cor, 0.6, 'pano').cubo(0.36, 0.5, 0.03, 0.18 * l, -0.25, -0.02, 0, 0, 0, 0.012).cor(0xfff8e8, 0.9).cubo(0.33, 0.46, 0.035, 0.172 * l, -0.23, 0.012, 0, 0, 0, 0.008).cor(0xb9ab92, 0.9); for (let i = 0; i < 6; i++) o.cubo(0.22 - (i % 3) * 0.03, 0.012, 0.003, 0.17 * l, 0.14 - i * 0.06, 0.031, 0, 0, 0, 0.001);
    if (l > 0) { if (sinal === 'cruz') o.cor(OURO, 0.35).cubo(0.03, 0.2, 0.01, 0.18, -0.1, -0.042, 0, 0, 0, 0.004).cubo(0.13, 0.03, 0.01, 0.18, 0.02, -0.042, 0, 0, 0, 0.004); else o.cor(OURO, 0.35).forma(estrela(), 0.02, 0.18, 0, -0.045, 0, 0, 0, 0.11, 0.004); }
  }); g.add(a); return a; });
  const abre = (k: number): void => { lados[0].rotation.y = PI * 0.5 * (1 - k) * 0.99 + 0.2 * k; lados[1].rotation.y = -(PI * 0.5 * (1 - k) * 0.99 + 0.2 * k); };
  abre(0); return { g, abre };
}
/** Aviãozinho de papel, voa para +z. */
export const aviao = (cor = 0xffffff): THREE.Group => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9, side: THREE.DoubleSide, flatShading: true }), b = new THREE.BufferGeometry(); const P = [[0, 0, 0.4], [-0.26, 0.05, -0.24], [-0.03, 0.02, -0.24], [0, -0.12, -0.24], [0.03, 0.02, -0.24], [0.26, 0.05, -0.24]]; const T = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]]; b.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap((t) => t.flatMap((i) => P[i])), 3)); b.computeVertexNormals(); const o = new THREE.Mesh(b, m); o.castShadow = true; g.add(o); return g; };
/** Maçã com furinho do lado, para o bichinho espiar. */
export const maca = (): THREE.Group => faz((o) => { o.cor(0xe0382e, 0.35).torno([[0.02, 0.05], [0.09, 0.015], [0.17, 0.06], [0.2, 0.16], [0.185, 0.26], [0.12, 0.315], [0.05, 0.3], [0.012, 0.265]], 0, 0, 0, 30).cor(0x6b4326, 0.9).fio([[0, 0.27, 0], [0.012, 0.34, 0], [0.04, 0.39, 0]], 0.012, 10).cor(0x6fae4a, 0.6).bola(0.06, 0.1, 0.375, 0, 1.3, 0.25, 0.75, 0, 0, 0.35, 12).cor(0x5a2a1a, 0.9).bola(0.05, 0, 0.19, 0.185, 1, 1, 0.2, 0, 0, 0, 16); });
/** Caixinha de leite com carinha feliz. */
export const leite = (): THREE.Group => faz((o) => { o.cor(0xffffff, 0.6).cubo(0.24, 0.32, 0.2, 0, 0, 0, 0, 0, 0, 0.012).cor(0x5aa9e0, 0.6).cubo(0.244, 0.11, 0.204, 0, 0.01, 0, 0, 0, 0, 0.012).cor(0xffffff, 0.6).em(0, 0.32, 0, (q) => { const s = new THREE.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0, 0.11); s.closePath(); q.forma(s, 0.23, 0, 0, 0, 0, PI / 2, 0, 1, 0.004); }).cubo(0.24, 0.06, 0.018, 0, 0.41, 0, 0, 0, 0, 0.005).cor(0xe5453c, 0.5).tubo(0.03, 0.03, 0.035, 0, 0.36, 0.062, 0.9, 0, 0, 14); olho(o, -0.05, 0.22, 0.102, 0.02); olho(o, 0.05, 0.22, 0.102, 0.02); riso(o, 0, 0.185, 0.103, 0.03, 0.006); bochechas(o, 0.088, 0.185, 0.1, 0.018); });
export const pipoca = (i: number): THREE.Group => faz((o) => { for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; o.cor(k ? 0xfff6dc : 0xf2c55a, 0.95, 'pedra').bola(0.045, cos(a) * 0.038, 0.045 + sin(a * 1.7) * 0.02, sin(a) * 0.038, 1, 0.95, 1, 0, 0, 0, 10); } });
/** Picolé mordidinho. */
export const picole = (cor = 0xf07ba0): THREE.Group => faz((o) => { o.cor(0xdcb27a, 0.8, 'madeira').cubo(0.05, 0.17, 0.02, 0, 0, 0, 0, 0, 0, 0.008).cor(cor, 0.4).cubo(0.2, 0.17, 0.09, 0, 0.13, 0, 0, 0, 0, 0.035).cor(0xfff3dc, 0.4).cubo(0.2, 0.17, 0.09, 0, 0.26, 0, 0, 0, 0, 0.045); olho(o, -0.04, 0.31, 0.048, 0.014); olho(o, 0.04, 0.31, 0.048, 0.014); riso(o, 0, 0.28, 0.05, 0.022, 0.005); });
/** Casca de banana, para ir à lixeira. */
export const casca = (): THREE.Group => faz((o) => { o.cor(0xffd84a, 0.55); for (let i = 0; i < 4; i++) { const a = i * (PI / 2) + 0.4; o.fio([[0, 0.12, 0], [cos(a) * 0.09, 0.11, sin(a) * 0.09], [cos(a) * 0.17, 0.045, sin(a) * 0.17], [cos(a) * 0.24, 0.018, sin(a) * 0.24]], 0.028, 14); } o.cor(0x8a6a2a, 0.8).bola(0.026, 0, 0.15, 0, 1, 1.4, 1, 0, 0, 0, 10); });
/** Lixeirinha com tampa que abre e carinha. */
export function lixeira(): { g: THREE.Group; tampa: THREE.Object3D } { const g = faz((o) => { o.cor(0x4fa7a0, 0.45).tubo(0.17, 0.14, 0.34, 0, 0, 0, 0, 0, 0, 30).cor(0x3b8a84, 0.5).aro(0.17, 0.016, 0, 0.335, 0, PI / 2); olho(o, -0.05, 0.2, 0.152, 0.024); olho(o, 0.05, 0.2, 0.152, 0.024); riso(o, 0, 0.145, 0.153, 0.035, 0.007); }); const tampa = faz((o) => o.cor(0x3b8a84, 0.45).tubo(0.175, 0.185, 0.035, 0, 0, 0.18, 0, 0, 0, 30).bola(0.03, 0, 0.045, 0.18, 1.2, 0.8, 1.2, 0, 0, 0, 12)); tampa.position.set(0, 0.345, -0.18); g.add(tampa); return { g, tampa }; }
/** Botão de roupa de quatro furos, deitado. */
export const botao = (cor: number): THREE.Group => faz((o) => { o.cor(cor, 0.35).torno([[0.001, 0], [0.11, 0], [0.12, 0.012], [0.115, 0.03], [0.085, 0.03], [0.07, 0.012], [0.001, 0.012]], 0, 0, 0, 26).cor(0x5a3a4a, 0.8); for (const [x, z] of [[-0.028, -0.028], [0.028, -0.028], [-0.028, 0.028], [0.028, 0.028]]) o.tubo(0.013, 0.013, 0.003, x, 0.012, z, 0, 0, 0, 10); });
export const carretel = (cor: number): THREE.Group => faz((o) => { o.cor(0xdcb27a, 0.7, 'madeira').tubo(0.085, 0.085, 0.03, 0, 0, 0, 0, 0, 0, 22).tubo(0.085, 0.085, 0.03, 0, 0.19, 0, 0, 0, 0, 22).cor(cor, 0.8, 'pano').tubo(0.066, 0.066, 0.16, 0, 0.03, 0, 0, 0, 0, 22); for (let i = 0; i < 7; i++) o.aro(0.066, 0.008, 0, 0.045 + i * 0.022, 0, PI / 2, 0, 0, PI * 2, 18); olho(o, -0.024, 0.13, 0.07, 0.013); olho(o, 0.024, 0.13, 0.07, 0.013); });
/** Sino dourado preso na corda; o balanço é em volta do alto. */
export const sino = (): THREE.Group => faz((o) => { o.cor(0xb98a5a, 0.95, 'palha').barra([0, 3, 0], [0, 0, 0], 0.022, 0.022, 10).cor(OURO, 0.28).torno([[0.001, -0.1], [0.18, -0.36], [0.26, -0.475], [0.29, -0.47], [0.27, -0.43], [0.2, -0.32], [0.18, -0.16], [0.13, -0.04], [0.001, 0]], 0, 0, 0, 36).cor(0xe0a92e, 0.3).aro(0.215, 0.014, 0, -0.34, 0, PI / 2).cor(0x9a6a2a, 0.4).bola(0.055, 0, -0.5, 0, 1, 1, 1, 0, 0, 0, 14).cor(0xe5453c, 0.7, 'pano'); for (const l of [-1, 1]) o.bola(0.075, 0.09 * l, 0.03, 0.03, 1.2, 0.75, 0.5, 0, 0, 0.35 * l, 14); o.bola(0.035, 0, 0.03, 0.05, 1, 1, 1, 0, 0, 0, 10); });
/** Cogumelo de carinha: só para olhar. */
export const cogumelo = (cor = 0xe5453c): THREE.Group => faz((o) => { o.cor(0xfff0d8, 0.8).torno([[0.001, 0], [0.09, 0.01], [0.075, 0.1], [0.07, 0.2], [0.001, 0.22]], 0, 0, 0, 22).cor(cor, 0.45).torno([[0.001, 0.19], [0.19, 0.17], [0.205, 0.2], [0.17, 0.31], [0.09, 0.385], [0.001, 0.4]], 0, 0, 0, 30).cor(0xffffff, 0.6); for (const [a, h, r] of [[0.3, 0.32, 0.034], [1.9, 0.3, 0.028], [3.2, 0.335, 0.03], [4.6, 0.3, 0.034], [5.5, 0.25, 0.022], [1.1, 0.24, 0.022]]) { const q = Math.sqrt(Math.max(0, 1 - ((h - 0.19) / 0.215) ** 2)) * 0.205; o.bola(r, sin(a) * q, h, cos(a) * q, 1, 0.9, 1, 0, 0, 0, 10); } olho(o, -0.03, 0.12, 0.072, 0.014); olho(o, 0.03, 0.12, 0.072, 0.014); riso(o, 0, 0.088, 0.078, 0.02, 0.005); });
/** Nuvem fofa com carinha, ou no jeito de um bicho. */
export type Jeito = 'nuvem' | 'coelho' | 'coracao' | 'peixe' | 'patinho';
const FOFO: Record<Jeito, [number, number, number][]> = {
  nuvem: [[-0.75, 0, 0.42], [-0.3, 0.22, 0.52], [0.25, 0.28, 0.56], [0.72, 0.02, 0.44], [0.1, -0.08, 0.5], [-0.4, -0.08, 0.42]],
  coelho: [[0, -0.45, 0.5], [-0.28, -0.4, 0.4], [0.28, -0.4, 0.4], [0, 0.18, 0.4], [-0.2, 0.62, 0.17], [-0.24, 0.85, 0.16], [-0.27, 1.05, 0.13], [0.2, 0.62, 0.17], [0.24, 0.85, 0.16], [0.27, 1.05, 0.13], [0.56, -0.55, 0.18]],
  coracao: [[-0.42, 0.38, 0.38], [0.42, 0.38, 0.38], [-0.18, 0.25, 0.36], [0.18, 0.25, 0.36], [-0.32, 0.02, 0.36], [0.32, 0.02, 0.36], [0, -0.05, 0.42], [-0.16, -0.32, 0.3], [0.16, -0.32, 0.3], [0, -0.55, 0.2]],
  peixe: [[-0.5, 0, 0.34], [-0.15, 0.06, 0.46], [0.25, 0.04, 0.42], [0.58, 0, 0.26], [0.85, 0.24, 0.2], [0.85, -0.24, 0.2], [-0.05, 0.5, 0.18]],
  patinho: [[0, -0.3, 0.46], [0.4, -0.25, 0.4], [-0.3, -0.35, 0.36], [0.72, -0.08, 0.22], [-0.42, 0.28, 0.33], [-0.78, 0.22, 0.13], [-0.35, 0, 0.26]],
};
export const nuvem = (j: Jeito, cor = 0xffffff): THREE.Group => faz((o) => {
  o.cor(cor, 1, 'liso', 0.32); for (const [x, y, r] of FOFO[j]) o.bola(r, x, y, 0, 1, 0.98, 0.72, 0, 0, 0, 22);
  const [x, y, z] = ({ nuvem: [0.02, 0.08, 0.4], coelho: [0, 0.2, 0.28], coracao: [0, 0.16, 0.29], peixe: [-0.55, 0.06, 0.24], patinho: [-0.46, 0.32, 0.23] } as Record<Jeito, [number, number, number]>)[j];
  for (const l of [-1, 1]) olho(o, x + 0.13 * l, y + 0.04, z, 0.042); riso(o, x, y - 0.06, z + 0.01, 0.075, 0.014); bochechas(o, 0, y - 0.05, z, 0.001); o.cor(ROSA, 0.8, 'liso', 0.2); for (const l of [-1, 1]) o.bola(0.055, x + 0.24 * l, y - 0.05, z - 0.02, 1, 0.6, 0.4, 0, 0, 0, 10);
});
/** Balão de ar quente, com cestinho. */
export const balaoQuente = (cores = [0xe8604c, 0xffd45c, 0x5aa9e0]): THREE.Group => faz((o) => { const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; o.cor(cores[i % 3], 0.6, 'pano', 0.06).bola(0.5, cos(a) * 0.17, 0.9, sin(a) * 0.17, 0.86, 1.14, 0.86, 0, 0, 0, 14); } o.cor(cores[0], 0.6, 'pano').tubo(0.24, 0.13, 0.22, 0, 0.32, 0, 0, 0, 0, 20).cor(0xc99a5a, 0.95, 'palha').cubo(0.24, 0.17, 0.2, 0, -0.08, 0, 0, 0, 0, 0.03).cor(0x8a5a30, 0.9).aro(0.12, 0.018, 0, 0.09, 0, PI / 2); for (const [x, z] of [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.08], [0.1, 0.08]]) o.barra([x, 0.09, z], [x * 1.2, 0.33, z * 1.2], 0.007, 0.007, 6); });
/** Patinho de borracha. */
export const patinho = (): THREE.Group => faz((o) => { o.cor(0xffd23c, 0.3).bola(0.15, 0, 0.12, 0, 0.95, 0.78, 1.2, 0, 0, 0, 24).bola(0.105, 0, 0.29, 0.07, 1, 0.98, 1, 0, 0, 0, 22).bola(0.05, 0, 0.19, -0.18, 1, 0.8, 1.3, -0.6, 0, 0, 12).cor(0xf08a2c, 0.35).bola(0.05, 0, 0.27, 0.175, 1.15, 0.42, 1, 0, 0, 0, 14); for (const l of [-1, 1]) { o.cor(0xf5bf2a, 0.35).bola(0.085, 0.135 * l, 0.14, -0.02, 0.35, 0.65, 1.1, 0.2, 0, 0, 14); olho(o, 0.045 * l, 0.325, 0.152, 0.019); } });
export const sabonete = (): THREE.Group => faz((o) => { o.cor(0xf7a8c0, 0.3).cubo(0.3, 0.11, 0.2, 0, 0, 0, 0, 0, 0, 0.05).cor(0xf48aa8, 0.35).em(0, 0.112, 0, (q) => q.forma(coracao(), 0.008, 0, 0, 0, -PI / 2, 0, 0, 0.055, 0.003)); olho(o, -0.05, 0.065, 0.098, 0.016); olho(o, 0.05, 0.065, 0.098, 0.016); riso(o, 0, 0.045, 0.101, 0.022, 0.005); });
/** Panela com carinha, para a banda da cozinha. */
export const panela = (cor: number): THREE.Group => faz((o) => { o.cor(cor, 0.35).tubo(0.17, 0.15, 0.19, 0, 0, 0, 0, 0, 0, 30).cor(0xe9e4d8, 0.35).torno([[0.172, 0], [0.1, 0.03], [0.001, 0.045]], 0, 0.195, 0, 30).cor(PRETO, 0.4).bola(0.028, 0, 0.255, 0, 1, 0.9, 1, 0, 0, 0, 12); for (const l of [-1, 1]) o.cor(PRETO, 0.4).fio([[0.16 * l, 0.12, 0.04], [0.225 * l, 0.125, 0.03], [0.225 * l, 0.125, -0.03], [0.16 * l, 0.12, -0.04]], 0.014, 12); olho(o, -0.055, 0.12, 0.156, 0.02); olho(o, 0.055, 0.12, 0.156, 0.02); riso(o, 0, 0.08, 0.158, 0.03, 0.006); });
/** Tênis de cadarço, anda para +z. */
export const tenis = (cor = 0xe5453c): THREE.Group => faz((o) => {
  o.cor(0xffffff, 0.6).bola(0.09, 0, 0.022, 0.085, 0.92, 0.36, 1.2, 0, 0, 0, 18).cubo(0.145, 0.045, 0.2, 0, 0, -0.035, 0, 0, 0, 0.02).bola(0.078, 0, 0.022, -0.125, 0.95, 0.36, 0.9, 0, 0, 0, 16);
  o.cor(cor, 0.7, 'pano').bola(0.078, 0, 0.066, 0.075, 0.9, 0.78, 1.2, 0, 0, 0, 18).bola(0.084, 0, 0.088, -0.01, 0.86, 0.86, 1.15, 0, 0, 0, 18).bola(0.078, 0, 0.115, -0.1, 0.9, 1.08, 0.95, 0, 0, 0, 18).cor(0x4a2f20, 0.95).bola(0.05, 0, 0.182, -0.095, 1.05, 0.22, 1.05, -0.12, 0, 0, 16).cor(0xffffff, 0.75).bola(0.06, 0, 0.05, 0.135, 0.98, 0.66, 0.7, 0, 0, 0, 14);
  for (let i = 0; i < 3; i++) o.barra([-0.042, 0.128 + i * 0.012, 0.068 - i * 0.034], [0.042, 0.128 + i * 0.012, 0.056 - i * 0.034], 0.009, 0.009, 6);
  for (const l of [-1, 1]) o.bola(0.024, 0.034 * l, 0.172, -0.022, 1.5, 0.7, 0.8, 0, 0, 0.4 * l, 8).cor(0xffd45c, 0.5).forma(estrela(), 0.012, 0.074 * l, 0.1, -0.05, 0, (PI / 2) * l, 0, 0.032, 0.002).cor(0xffffff, 0.75);
});
/** Pirulito em espiral. */
export const pirulito = (cor: number): THREE.Group => faz((o) => { o.cor(0xfff3dc, 0.6).barra([0, 0, 0], [0, 0.26, 0], 0.011, 0.011, 8).cor(cor, 0.25).bola(0.105, 0, 0.35, 0, 1, 1, 0.42, 0, 0, 0, 24).cor(0xffffff, 0.3); for (const l of [-1, 1]) o.fio(Array.from({ length: 16 }, (_, i): [number, number, number] => { const a = i * 0.62, r = 0.012 + i * 0.0048; return [cos(a) * r, 0.35 + sin(a) * r, 0.046 * l * Math.sqrt(1 - (r / 0.105) ** 2)]; }), 0.007, 40); });
export const estrelinha = (cor = OURO, t = 0.16): THREE.Group => faz((o) => { o.cor(cor, 0.4, 'liso', 0.22).forma(estrela(), 0.05, 0, 0, 0, 0, 0, 0, t, 0.02); olho(o, -0.032, 0.012, 0.058, 0.012); olho(o, 0.032, 0.012, 0.058, 0.012); riso(o, 0, -0.012, 0.06, 0.02, 0.005); });
export const coracaozao = (cor = 0xf0506e): THREE.Group => faz((o) => { o.cor(cor, 0.4, 'liso', 0.14).forma(coracao(), 0.1, 0, 0, 0, 0, 0, 0, 0.2, 0.04); olho(o, -0.055, 0.03, 0.115, 0.022); olho(o, 0.055, 0.03, 0.115, 0.022); riso(o, 0, -0.01, 0.12, 0.034, 0.007); });
/** As três formas do consultório. */
export const forma = (q: 'circulo' | 'quadrado' | 'triangulo'): THREE.Group => faz((o) => { const s = new THREE.Shape(); if (q === 'triangulo') { s.moveTo(-0.2, -0.16); s.lineTo(0.2, -0.16); s.lineTo(0, 0.2); s.closePath(); } else if (q === 'quadrado') { s.moveTo(-0.17, -0.17); s.lineTo(0.17, -0.17); s.lineTo(0.17, 0.17); s.lineTo(-0.17, 0.17); s.closePath(); } else s.absarc(0, 0, 0.19, 0, PI * 2, false); o.cor({ circulo: 0x5aa9e0, quadrado: 0xffc93c, triangulo: 0x6fb84a }[q], 0.45, 'liso', 0.08).forma(s, 0.09, 0, 0, 0, 0, 0, 0, 1, 0.025); olho(o, -0.05, 0.01, 0.112, 0.018); olho(o, 0.05, 0.01, 0.112, 0.018); riso(o, 0, -0.03, 0.115, 0.028, 0.006); });
/** Uma pérola na concha que abre. */
export function ostra(): { g: THREE.Group; abre(k: number): void } { const meia = (y: number): THREE.Group => faz((o) => { for (let i = -4; i <= 4; i++) o.cor(i % 2 ? 0xe59a83 : 0xf2b8a2, 0.5).bola(0.062, sin(i * 0.36) * 0.17, y, 0.02 + cos(i * 0.36) * 0.17, 0.75, 0.42, 2.0, 0, i * 0.36, 0, 12); o.bola(0.13, 0, y, 0.1, 1.35, 0.3, 1.1, 0, 0, 0, 18); }); const g = new THREE.Group(), baixo = meia(0.03), cima = meia(0.0); cima.position.y = 0.085; const p = faz((o) => o.cor(0xfdf6ee, 0.12, 'liso', 0.12).bola(0.06, 0, 0.12, 0.14, 1, 1, 1, 0, 0, 0, 20)); g.add(baixo, cima, p); return { g, abre: (k) => { cima.rotation.x = -k * 1.1; p.visible = k > 0.05; } }; }
/** Fita métrica que dança feito cobrinha; `mexe(t)`. */
export function fita(): { g: THREE.Group; mexe(t: number): void } { const g = new THREE.Group(), elos = Array.from({ length: 22 }, (_, i) => { const e = faz((o) => { o.cor(0xffd45c, 0.6, 'pano').cubo(0.066, 0.1, 0.012, 0, 0, 0, 0, 0, 0, 0.003).cor(0x5a3a24, 0.8).cubo(0.006, i % 5 ? 0.03 : 0.055, 0.014, 0, 0.068 - (i % 5 ? 0 : 0.025), 0.001, 0, 0, 0, 0.001); if (i === 21) { olho(o, 0.0, 0.06, 0.012, 0.016); } }); g.add(e); return e; }); return { g, mexe: (t) => elos.forEach((e, i) => { e.position.set((i - 10.5) * 0.06, 0.1 + sin(t * 5 - i * 0.55) * 0.09 * (0.3 + i / 24), 0); e.rotation.z = cos(t * 5 - i * 0.55) * -0.7 * (0.3 + i / 24); }) }; }
/** Flor de haste que nasce do chão. */
export const florzinha = (cor: number, alto = 0.36): THREE.Group => faz((o) => { o.cor(0x5fa148, 0.8).fio([[0, 0, 0], [0.012, alto * 0.5, 0], [0, alto, 0]], 0.014, 12); for (const l of [-1, 1]) o.bola(0.055, 0.055 * l, alto * 0.42, 0, 1.3, 0.3, 0.7, 0, 0, 0.5 * l, 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.cor(cor, 0.6).bola(0.052, cos(a) * 0.072, alto + sin(a) * 0.072, 0, 1, 1, 0.45, 0, 0, 0, 12); } o.cor(0xffcf3a, 0.6).bola(0.045, 0, alto, 0.018, 1, 1, 0.6, 0, 0, 0, 14); olho(o, -0.015, alto + 0.008, 0.046, 0.008); olho(o, 0.015, alto + 0.008, 0.046, 0.008); });
/** Cuco: a casinha com a portinha; o passarinho sai. */
const FRONTAO = new THREE.Shape([new THREE.Vector2(-0.24, 0.3), new THREE.Vector2(0.24, 0.3), new THREE.Vector2(0.24, 0.355), new THREE.Vector2(0, 0.565), new THREE.Vector2(-0.24, 0.355)]);
export const casinhaDoCuco = (): THREE.Group => faz((o) => { o.cor(0xa9744a, 0.85, 'madeira').cubo(0.5, 0.46, 0.16, 0, -0.1, 0, 0, 0, 0, 0.02).forma(FRONTAO, 0.15, 0, 0, 0, 0, 0, 0, 1, 0.004).cor(0xe5453c, 0.6, 'madeira'); for (const l of [-1, 1]) o.cubo(0.42, 0.06, 0.24, 0.17 * l, 0.42, 0, 0, 0, -0.72 * l, 0.015); o.cor(0xfff3dc, 0.6).tubo(0.15, 0.15, 0.02, 0, 0.05, 0.08, PI / 2, 0, 0, 30).cor(PRETO, 0.4).barra([0, 0.05, 0.105], [0, 0.15, 0.105], 0.009, 0.009, 6).barra([0, 0.05, 0.105], [0.06, 0.09, 0.105], 0.009, 0.009, 6).cor(0x3a2416, 1).tubo(0.075, 0.075, 0.012, 0, 0.29, 0.08, PI / 2, 0, 0, 24); for (const l of [-1, 1]) o.cor(0x9a6a2a, 0.6).barra([0.1 * l, -0.1, 0.03], [0.1 * l, -0.34 - 0.06 * l, 0.03], 0.006, 0.006, 6).bola(0.035, 0.1 * l, -0.37 - 0.06 * l, 0.03, 0.8, 1.7, 0.8, 0, 0, 0, 12); });

/** Placa plana com desenho de giz ou papel. */
export function quadro(l: number, a: number, desenha: (c: CanvasRenderingContext2D, w: number, h: number) => void, px = 220): { g: THREE.Mesh; refaz(k: number): void } {
  const cv = document.createElement('canvas'); cv.width = Math.round(l * px); cv.height = Math.round(a * px); const c = cv.getContext('2d')!;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  g.userData.solta = () => t.dispose();
  return { g, refaz: (k) => { c.clearRect(0, 0, cv.width, cv.height); c.save(); c.beginPath(); c.rect(0, 0, cv.width * k, cv.height); c.clip(); desenha(c, cv.width, cv.height); c.restore(); t.needsUpdate = true; } };
}
