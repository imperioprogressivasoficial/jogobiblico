/** Brinquedos e sorvetes de verdade (3D), usados na vitrine, na foto da loja e na casa dela. O zero é o chão, no meio da peça. */
import * as THREE from 'three';
import { Obra, coracao, estrela, laco } from '../festas/obra';
import { TINTA as T } from '../parque/pecas';

const LILAS = 0x9b86cf, ROSA = 0xdf7f9b, BRANCO = 0xfdf6e9, PRETO = 0x2f2a2c;
const CORES = [T.coral, T.mostarda, T.folha, T.ceu, LILAS, ROSA];
const { PI } = Math;
const Mx = () => new THREE.Matrix4();

/* ---------- brinquedos ---------- */
export function bola(o: Obra, r = 0.25): void {
  const c = [T.coral, BRANCO, T.ceu, BRANCO, T.mostarda, BRANCO];
  for (let i = 0; i < 6; i++) o.cor(c[i], 0.4).geo(new THREE.SphereGeometry(r, 7, 20, (i * PI) / 3, PI / 3), Mx().makeRotationZ(0.42).setPosition(0, r, 0));
  for (const l of [-1, 1]) o.cor(BRANCO, 0.4).bola(r * 0.2, -Math.sin(0.42) * r * 0.97 * l, r + Math.cos(0.42) * r * 0.97 * l, 0, 1, 0.3, 1, 0, 0, 0.42);
}
/** O zero é a pontinha de ferro. */
export function piao(o: Obra): void {
  const faixa = (cor: number, pts: [number, number][]) => o.cor(cor, 0.35).torno(pts, 0, 0, 0, 30);
  o.cor(0xb9c0c4, 0.3).tubo(0.022, 0.006, 0.07, 0, 0, 0);
  faixa(T.coral, [[0.022, 0.06], [0.1, 0.12], [0.17, 0.19]]); faixa(BRANCO, [[0.17, 0.19], [0.215, 0.255]]); faixa(T.turquesa, [[0.215, 0.255], [0.232, 0.31], [0.215, 0.36]]);
  faixa(BRANCO, [[0.215, 0.36], [0.17, 0.405]]); faixa(T.mostarda, [[0.17, 0.405], [0.09, 0.44], [0.03, 0.455]]);
  for (let i = 0; i < 6; i++) { const a = (i * PI) / 3; o.cor(T.mostarda, 0.35).bola(0.034, Math.sin(a) * 0.226, 0.31, Math.cos(a) * 0.226, 1, 1, 0.5, 0, a, 0, 8); }
  o.cor(T.madeira, 0.6, 'madeira').tubo(0.026, 0.032, 0.14, 0, 0.45, 0).bola(0.045, 0, 0.6, 0);
}
/** Um bloco de madeira com desenho na frente e em cima; guarda também o lugar de cada um na pilha. */
export const PILHA: [number, number, number, number][] = [[-0.19, 0, 0, 0.12], [0.1, 0, 0.03, -0.1], [0.36, 0, -0.05, 0.3], [-0.06, 0.24, 0, -0.14], [0.24, 0.24, -0.02, 0.16], [0.08, 0.48, 0, 0.06]];
export function bloco(o: Obra, i: number): void {
  const c = CORES[i % 6], t = 0.235;
  o.cor(c, 0.6, 'madeira').cubo(t, t, t, 0, 0, 0, 0, 0, 0, 0.03);
  o.cor(BRANCO, 0.7).cubo(t * 0.76, t * 0.76, 0.012, 0, t * 0.12, t / 2, 0, 0, 0, 0.006).cubo(t * 0.76, 0.012, t * 0.76, 0, t - 0.006, 0, 0, 0, 0, 0.005);
  o.cor(c, 0.6);
  const f = (rx: number, y: number, z: number) => {
    if (i % 3 === 0) o.forma(coracao(), 0.1, 0, y, z, rx, 0, 0, 0.055, 0.02, 8); else if (i % 3 === 1) o.forma(estrela(), 0.1, 0, y, z, rx, 0, 0, 0.068, 0.02); else o.tubo(0.052, 0.052, 0.012, 0, y, z, rx + PI / 2, 0, 0, 20);
  };
  f(0, t / 2, t / 2 + 0.01); f(-PI / 2, t + 0.004, 0);
}
export function ursinho(o: Obra): void {
  const pelo = 0xb27a45, claro = 0xe8cda4;
  o.em(0, 0, 0, () => {
    o.cor(pelo, 1, 'pano').bola(0.2, 0, 0.21, 0, 1, 1.05, 0.88, 0, 0, 0, 22);
    o.bola(0.175, 0, 0.5, 0.02, 1.08, 0.98, 0.95, 0, 0, 0, 22);
    for (const l of [-1, 1]) {
      o.cor(pelo, 1, 'pano').bola(0.062, 0.135 * l, 0.63, 0, 1, 1, 0.7).capsula(0.06, 0.13, 0.215 * l, 0.29, 0.06, -0.5, 0, 0.75 * l).capsula(0.072, 0.11, 0.13 * l, 0.075, 0.15, PI / 2 - 0.1, 0.35 * l, 0);
      o.cor(claro, 1, 'pano').bola(0.038, 0.135 * l, 0.63, 0.028, 1, 1, 0.6).bola(0.05, 0.157 * l, 0.085, 0.262, 1, 1, 0.3, -0.05, 0.35 * l);
      o.cor(PRETO, 0.2).bola(0.022, 0.066 * l, 0.535, 0.172);
    }
    o.cor(claro, 1, 'pano').bola(0.13, 0, 0.2, 0.095, 1, 1.08, 0.7).bola(0.076, 0, 0.46, 0.155, 1.15, 0.85, 0.75);
    o.cor(0x4a3027, 0.4).bola(0.026, 0, 0.49, 0.207, 1.25, 0.85, 0.7);
    o.cor(0x4a3027, 0.8).fio([[-0.035, 0.437, 0.204], [0, 0.424, 0.214], [0.035, 0.437, 0.204]], 0.006, 8);
  }, 0, 1, 0, 0, 0.35);
  laco(o, 0, 0.36, 0.17, 0.1, T.coral, -0.2);
}
const RABO: [number, number, number][] = [[0, 0, 0], [0.06, -0.12, 0.03], [-0.05, -0.26, 0.05], [0.05, -0.4, 0.04], [-0.02, -0.52, 0.06]];
/** O zero é o meio da pipa; o rabo cai para baixo. */
export function pipa(o: Obra): void {
  const q = (pts: [number, number][], cor: number) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); o.cor(cor, 0.85, 'pano').forma(s, 0.008, 0, 0, 0, 0, 0, 0, 1, 0); };
  q([[0, 0.34], [-0.27, 0.08], [0, 0.08]], T.coral); q([[0, 0.34], [0.27, 0.08], [0, 0.08]], T.mostarda); q([[-0.27, 0.08], [0, -0.42], [0, 0.08]], T.ceu); q([[0.27, 0.08], [0, -0.42], [0, 0.08]], T.turquesa);
  o.cor(T.madeira, 0.7).barra([0, 0.35, 0.008], [0, -0.43, 0.008], 0.007).barra([-0.28, 0.08, 0.008], [0.28, 0.08, 0.008], 0.007);
  o.cor(BRANCO, 0.8).fio(RABO.map(([x, y, z]) => [x, y - 0.42, z]), 0.006, 18);
  RABO.slice(1).forEach(([x, y, z], i) => { for (const l of [-1, 1]) o.cor(CORES[(i * 2 + 1) % 6], 0.9, 'pano').bola(0.034, x + 0.033 * l, y - 0.42, z, 1, 0.6, 0.25, 0, 0, 0.45 * l, 8); });
}
/** Aro em pé, com o zero no meio dele. */
export function bambole(o: Obra, r = 0.42): void { for (let i = 0; i < 12; i++) o.cor([ROSA, BRANCO, T.turquesa, BRANCO][i % 4], 0.35).aro(r, 0.026, 0, 0, 0, 0, 0, (i * PI) / 6, PI / 6 + 0.01, 8); }
export function xilofone(o: Obra): void {
  o.cor(T.madeira, 0.65, 'madeira');
  for (const l of [-1, 1]) o.cubo(0.74, 0.06, 0.055, 0, 0.02, 0.115 * l, 0, -0.1 * l, 0, 0.02);
  [T.coral, 0xe58a45, T.mostarda, T.folha, T.turquesa, T.ceu, LILAS].forEach((c, i) => { const x = -0.3 + i * 0.1, f = 0.4 - i * 0.03; o.cor(c, 0.3).cubo(0.078, 0.026, f, x, 0.085, 0, 0, 0, 0, 0.012); for (const l of [-1, 1]) o.cor(0xd9dcdc, 0.3).bola(0.011, x, 0.113, l * (f / 2 - 0.045), 1, 0.7, 1, 0, 0, 0, 7); });
}
export function baqueta(o: Obra): void { o.cor(T.madeira, 0.6, 'madeira').barra([0, 0, 0], [0, 0.3, 0], 0.011).cor(T.coral, 0.45).bola(0.036, 0, 0, 0); }
export const TRILHO = 0.95;
/** Locomotiva e vagões andam para +z; o zero é o trilho. */
export function trem(o: Obra, qual: number): void {
  const roda = (z: number, r: number) => { for (const l of [-1, 1]) o.cor(PRETO, 0.6).tubo(r, r, 0.028, 0.085 * l, r, z, 0, 0, PI / 2 * l, 18).cor(T.mostarda, 0.4).tubo(r * 0.45, r * 0.45, 0.01, 0.112 * l, r, z, 0, 0, PI / 2 * l, 12); };
  if (!qual) {
    o.cor(T.turquesa, 0.45).cubo(0.17, 0.045, 0.42, 0, 0.055, 0, 0, 0, 0, 0.015).tubo(0.075, 0.075, 0.23, 0, 0.175, -0.04, PI / 2, 0, 0, 22);
    o.cor(T.coral, 0.45).cubo(0.18, 0.2, 0.14, 0, 0.1, -0.13, 0, 0, 0, 0.015).cor(T.mostarda, 0.45).cubo(0.22, 0.028, 0.18, 0, 0.3, -0.13, 0, 0, 0, 0.012);
    for (const l of [-1, 1]) o.cor(0xcdeaf3, 0.15).cubo(0.008, 0.075, 0.08, 0.091 * l, 0.2, -0.13);
    o.cor(T.mostarda, 0.35).aro(0.076, 0.012, 0, 0.175, 0.19).cor(BRANCO, 0.5).tubo(0.066, 0.066, 0.012, 0, 0.175, 0.186, PI / 2, 0, 0, 20);
    o.cor(PRETO, 0.5).tubo(0.042, 0.026, 0.1, 0, 0.23, 0.11).bola(0.01, -0.025, 0.19, 0.2).bola(0.01, 0.025, 0.19, 0.2).cor(T.mostarda, 0.35).bola(0.03, 0, 0.25, 0.01, 1, 0.8, 1).cubo(0.17, 0.05, 0.04, 0, 0.04, 0.215, 0.3, 0, 0, 0.012);
    roda(-0.13, 0.055); roda(0.02, 0.042); roda(0.13, 0.042);
  } else {
    o.cor(qual === 1 ? T.mostarda : LILAS, 0.45).cubo(0.18, 0.1, 0.28, 0, 0.06, 0, 0, 0, 0, 0.018).cor(T.escura, 0.8).cubo(0.14, 0.01, 0.24, 0, 0.158, 0);
    for (const [x, z, c] of [[-0.035, -0.07, T.coral], [0.04, -0.01, T.folha], [-0.03, 0.07, T.ceu]] as const) if (qual === 1) o.cor(c, 0.4).bola(0.05, x, 0.19, z, 1, 1, 1, 0, 0, 0, 12); else o.cor(c, 0.5).cubo(0.066, 0.066, 0.066, x, 0.155, z, 0, 0.4 + z * 5, 0, 0.01);
    o.cor(T.escura, 0.6).barra([0, 0.075, 0.13], [0, 0.075, 0.21], 0.01); roda(-0.08, 0.042); roda(0.08, 0.042);
  }
}
export function trilho(o: Obra, r = TRILHO): void {
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; o.cor(0xa8713f, 0.85, 'madeira').cubo(0.24, 0.014, 0.045, Math.sin(a) * r, 0, Math.cos(a) * r, 0, a + 0, 0, 0.005); }
  for (const l of [-1, 1]) o.cor(0x8d979d, 0.35).aro(r + 0.072 * l, 0.011, 0, 0.02, 0, PI / 2, 0, 0, PI * 2, 64);
}
/** Olha para +x; o zero é o chão, no meio do balanço. */
export function cavalinho(o: Obra): void {
  const c = 0xd9a566, crina = 0x8d5a34;
  o.em(0, 0, 0, () => {
    for (const l of [-1, 1]) { const p: [number, number, number][] = []; for (let i = 0; i <= 8; i++) { const a = -0.62 + (i / 8) * 1.24; p.push([Math.sin(a) * 0.72, 0.745 - Math.cos(a) * 0.72, 0.13 * l]); } o.cor(T.coral, 0.5).fio(p, 0.025, 24); }
    for (const x of [-0.24, 0.24]) o.cor(T.coral, 0.5).barra([x, 0.075, -0.13], [x, 0.075, 0.13], 0.018);
    o.cor(c, 0.7, 'madeira').capsula(0.115, 0.26, 0, 0.39, 0, 0, 0, PI / 2, 1, 1, 0.92);
    for (const x of [-1, 1]) for (const l of [-1, 1]) o.barra([0.16 * x, 0.36, 0.06 * l], [0.24 * x, 0.08, 0.12 * l], 0.036, 0.028, 10);
    o.barra([0.15, 0.42, 0], [0.29, 0.68, 0], 0.085, 0.062, 14).capsula(0.062, 0.12, 0.35, 0.68, 0, 0, 0, PI / 2 - 0.45, 1, 1, 0.9);
    for (const l of [-1, 1]) o.cor(c, 0.7, 'madeira').bola(0.03, 0.275, 0.775, 0.036 * l, 0.6, 1.5, 0.6).cor(PRETO, 0.2).bola(0.013, 0.33, 0.715, 0.052 * l).cor(T.madeira, 0.5).barra([0.27, 0.6, 0.05 * l], [0.27, 0.6, 0.15 * l], 0.015);
    o.cor(crina, 0.95, 'palha'); for (let i = 0; i < 7; i++) o.bola(0.05, 0.285 - i * 0.031, 0.765 - i * 0.052, 0, 1, 0.9, 0.7, 0, 0, 0, 8);
    o.fio([[-0.24, 0.42, 0], [-0.34, 0.42, 0.01], [-0.38, 0.3, 0], [-0.36, 0.2, 0.01]], 0.03, 10);
    o.cor(T.turquesa, 0.8, 'pano').bola(0.13, -0.02, 0.45, 0, 1.05, 0.55, 1.02).cor(T.mostarda, 0.6).bola(0.09, -0.02, 0.5, 0, 1, 0.4, 0.9);
  }, 0, 1, 0, 0, 0.3);
}
/** Casinha de bonecas aberta na frente, com dois andares. */
export function casinha(o: Obra): void {
  o.em(0, 0, 0, () => {
    o.cor(BRANCO, 0.7).cubo(0.72, 0.03, 0.34, 0, 0, 0).cubo(0.7, 0.024, 0.3, 0, 0.3, 0).cubo(0.7, 0.024, 0.3, 0, 0.6, 0);
    for (const l of [-1, 1]) o.cor(ROSA, 0.7).cubo(0.026, 0.6, 0.3, 0.34 * l, 0.02, 0);
    o.cor(0xf6d9c4, 0.85).cubo(0.68, 0.28, 0.02, 0, 0.03, -0.145).cor(0xcfe4ea, 0.85).cubo(0.68, 0.28, 0.02, 0, 0.32, -0.145).cor(BRANCO, 0.7).cubo(0.02, 0.28, 0.26, 0.06, 0.32, 0);
    const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0, 0.32); s.closePath();
    o.cor(T.turquesa, 0.65).forma(s, 0.34, 0, 0.62, 0, 0, 0, 0, 1, 0.012).cor(BRANCO, 0.6).tubo(0.07, 0.07, 0.02, 0, 0.72, 0.17, PI / 2, 0, 0, 20).cor(0x8ed0ea, 0.2).tubo(0.05, 0.05, 0.026, 0, 0.72, 0.17, PI / 2, 0, 0, 20);
    // mobília: mesinha, sofá, cama e abajur
    o.cor(T.madeira, 0.7).tubo(0.07, 0.07, 0.014, -0.18, 0.13, 0.02).tubo(0.012, 0.016, 0.1, -0.18, 0.03, 0.02).cor(T.mostarda, 0.8, 'pano').cubo(0.22, 0.06, 0.12, 0.16, 0.03, 0).cubo(0.22, 0.13, 0.04, 0.16, 0.05, -0.06);
    o.cor(BRANCO, 0.8, 'pano').cubo(0.26, 0.06, 0.16, -0.17, 0.325, 0).cor(LILAS, 0.9, 'pano').cubo(0.16, 0.026, 0.165, -0.12, 0.38, 0).cor(0xffe3a0, 0.7, 'liso', 0.5).tubo(0.028, 0.045, 0.05, 0.2, 0.42, 0).cor(T.madeira, 0.6).tubo(0.01, 0.024, 0.1, 0.2, 0.325, 0);
  }, 0, 1, 0, 0, 0.4);
}
export function foguete(o: Obra): void {
  o.cor(BRANCO, 0.4).torno([[0.08, 0.13], [0.125, 0.2], [0.145, 0.34], [0.135, 0.5], [0.1, 0.62]], 0, 0, 0, 28).cor(T.coral, 0.4).torno([[0.1, 0.62], [0.055, 0.72], [0.001, 0.79]], 0, 0, 0, 28).torno([[0.137, 0.24], [0.143, 0.24], [0.147, 0.28], [0.143, 0.285]], 0, 0, 0, 28);
  o.cor(T.mostarda, 0.35).aro(0.055, 0.013, 0, 0.45, 0.135).cor(0x8ed0ea, 0.12).bola(0.052, 0, 0.45, 0.13, 1, 1, 0.35);
  const s = new THREE.Shape(); s.moveTo(0, 0.2); s.lineTo(0.15, 0.04); s.lineTo(0.15, -0.1); s.lineTo(0, -0.01); s.closePath();
  for (let i = 0; i < 3; i++) { const a = PI / 2 + (i * 2 * PI) / 3; o.cor(T.turquesa, 0.45).forma(s, 0.03, Math.cos(a) * 0.1, 0.16, -Math.sin(a) * 0.1, 0, a, 0, 1, 0.008); }
  o.cor(0x8d979d, 0.35).tubo(0.062, 0.085, 0.06, 0, 0.075, 0);
}
/** Pianinho de armário; ela toca de frente para ele (teclas em +z). */
export function piano(o: Obra): void {
  o.em(0, 0, 0, () => {
    o.cor(ROSA, 0.35).cubo(0.8, 0.62, 0.24, 0, 0.04, -0.08, 0, 0, 0, 0.03).cubo(0.8, 0.07, 0.24, 0, 0.3, 0.13, 0, 0, 0, 0.02).cor(BRANCO, 0.5).cubo(0.86, 0.04, 0.3, 0, 0.66, -0.07, 0, 0, 0, 0.015);
    for (const l of [-1, 1]) o.cor(BRANCO, 0.5).tubo(0.028, 0.02, 0.3, 0.35 * l, 0, 0.2).cor(ROSA, 0.35).cubo(0.04, 0.13, 0.22, 0.38 * l, 0.3, 0.13, 0, 0, 0, 0.012);
    o.cor(BRANCO, 0.6).cubo(0.4, 0.2, 0.014, 0, 0.45, 0.05, -0.12, 0, 0, 0.005).cor(T.coral, 0.6).forma(coracao(), 0.1, 0, 0.555, 0.055, -0.12, 0, 0, 0.055, 0.02, 8);
  }, 0, 1, 0, 0, 0.3);
  for (let i = 0; i < 12; i++) o.cor(0xfffcf4, 0.3).cubo(0.055, 0.022, 0.16, -0.33 + i * 0.06, 0.37, 0.155, 0, 0, 0, 0.006);
  for (const i of [0, 1, 3, 4, 5, 7, 8, 10]) o.cor(PRETO, 0.35).cubo(0.03, 0.024, 0.095, -0.3 + i * 0.06, 0.388, 0.125, 0, 0, 0, 0.006);
}
export const banquinho = (o: Obra) => o.cor(BRANCO, 0.5).tubo(0.02, 0.026, 0.2, -0.1, 0, 0.07).tubo(0.02, 0.026, 0.2, 0.1, 0, 0.07).tubo(0.02, 0.026, 0.2, 0, 0, -0.1).cor(ROSA, 0.8, 'pano').tubo(0.17, 0.17, 0.06, 0, 0.2, 0, 0, 0, 0, 24);

/* ---------- sorvetes ---------- */
export const SABORES = [
  { id: 'morango', nome: 'Morango', cor: 0xef8fa3, grao: 0xc2435c }, { id: 'manga', nome: 'Manga', cor: 0xf6b84a, grao: 0xe08d22 }, { id: 'uva', nome: 'Uva', cor: 0x9a78c4, grao: 0x67449a },
  { id: 'limao', nome: 'Limão', cor: 0xc9dd8a, grao: 0x7fa945 }, { id: 'coco', nome: 'Coco', cor: 0xfbf4e4, grao: 0xe6d8bc }, { id: 'melancia', nome: 'Melancia', cor: 0xf0716b, grao: 0x4b2a28 },
];
export const COBERTURAS = [
  { id: 'chocolate', nome: 'Chocolate', cor: 0x5b3320, tipo: 'calda' }, { id: 'caramelo', nome: 'Caramelo', cor: 0xc9802f, tipo: 'calda' }, { id: 'framboesa', nome: 'Framboesa', cor: 0xb62f4c, tipo: 'calda' },
  { id: 'colorido', nome: 'Granulado', cor: 0xe3aa3c, tipo: 'grao' }, { id: 'castanha', nome: 'Castanha', cor: 0xb98046, tipo: 'grao' }, { id: 'cereja', nome: 'Cereja', cor: 0xc7253a, tipo: 'topo' },
];
export const RAIO = 0.2;
/** Casquinha; o zero é a pontinha e a boca fica em `ALTURA`. */
export const ALTURA = 0.46;
export function casquinha(o: Obra): void {
  o.cor(0xd9a05a, 0.9).torno([[0.006, 0], [0.03, 0.02], [0.168, ALTURA - 0.03], [0.186, ALTURA], [0.17, ALTURA + 0.012], [0.12, ALTURA - 0.05]], 0, 0, 0, 30);
  // o xadrez do biscoito
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) {
    const p: [number, number, number][] = [];
    for (let k = 0; k <= 7; k++) { const q = 0.09 + (k / 7) * 0.9, a = (i / 10) * 2 * PI + s * q * 1.25, r = 0.012 + q * 0.16; p.push([Math.sin(a) * r, q * (ALTURA - 0.01), Math.cos(a) * r]); }
    o.cor(0xbd7f3c, 0.9).fio(p, 0.006, 8);
  }
  o.cor(0xe3ad68, 0.9).aro(0.18, 0.016, 0, ALTURA, 0, PI / 2, 0, 0, PI * 2, 30);
}
/** Bola de sorvete com a beiradinha derretida; o zero é o meio dela. */
export function bolaSorvete(o: Obra, cor: number, grao: number, r = RAIO, semente = 1): void {
  const g = new THREE.SphereGeometry(r, 30, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 1 + 0.035 * Math.sin(x * 38 + semente) * Math.sin(y * 33 + semente * 2) + 0.03 * Math.sin(z * 47 + y * 25);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  o.cor(cor, 0.62).geo(g, Mx());
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, q = 1 + 0.22 * Math.sin(i * 4.7 + semente); o.cor(cor, 0.62).bola(r * 0.24, Math.sin(a) * r * 0.93, -r * 0.55, Math.cos(a) * r * 0.93, 1.15, 0.95 * q, 0.95, 0, a, 0, 8); }
  for (let i = 0; i < 16; i++) { const y = 0.95 - (i / 16) * 1.3, a = i * 2.4 + semente, h = Math.sqrt(1 - y * y); o.cor(grao, 0.5).bola(r * 0.05, Math.sin(a) * h * r * 1.01, y * r * 1.01, Math.cos(a) * h * r * 1.01, 1, 1.5, 1, 0, 0, a, 6); }
}
/** O que vai por cima da última bola (o zero é o meio dela). */
export function cobertura(o: Obra, id: string, r = RAIO): void {
  const c = COBERTURAS.find((x) => x.id === id)!;
  if (c.tipo === 'calda') {
    o.cor(c.cor, 0.18).geo(new THREE.SphereGeometry(r * 1.06, 30, 12, 0, PI * 2, 0, PI * 0.36), Mx());
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, f = 0.24 + 0.24 * Math.abs(Math.sin(i * 2.3)); const t = PI * 0.36; o.capsula(r * 0.15, r * f, Math.sin(a) * Math.sin(t + f * 0.42) * r * 1.03, Math.cos(t + f * 0.42) * r * 1.03, Math.cos(a) * Math.sin(t + f * 0.42) * r * 1.03, 0, 0, 0, 1, 1, 1); }
  } else if (c.tipo === 'grao') {
    for (let i = 0; i < 34; i++) { const y = 0.98 - (i / 34) * 0.78, a = i * 2.4, h = Math.sqrt(1 - y * y), q = r * 1.075; o.cor(id === 'castanha' ? [0xb98046, 0xd2a064, 0x94602f][i % 3] : CORES[i % 6], 0.5).capsula(r * 0.036, r * 0.12, Math.sin(a) * h * q, y * q, Math.cos(a) * h * q, i * 1.7, i, i * 2.3); }
  } else o.cor(c.cor, 0.2).bola(r * 0.3, 0, r * 1.22, 0, 1, 0.95, 1).cor(0x6fa84a, 0.6).fio([[0, r * 1.44, 0], [0.01, r * 1.75, 0], [0.045, r * 1.98, 0]], 0.006, 8);
}
/** Um sorvete pronto, para vitrines e fotos. */
export function sorvete(o: Obra, sabores: string[], por: string[] = []): void {
  casquinha(o);
  sabores.forEach((s, i) => { const f = SABORES.find((x) => x.id === s)!; o.em(0, ALTURA + 0.09 + i * RAIO * 1.42, 0, () => { bolaSorvete(o, f.cor, f.grao, RAIO * (1 - i * 0.06), i + 1); if (i === sabores.length - 1) por.forEach((c) => cobertura(o, c, RAIO * (1 - i * 0.06))); }); });
}

/* ---------- fotos dos botões ---------- */
export function camiseta(o: Obra, cor: number): void {
  const s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(-0.2, 0.36); s.lineTo(-0.31, 0.27); s.lineTo(-0.41, 0.42); s.lineTo(-0.16, 0.62); s.quadraticCurveTo(0, 0.52, 0.16, 0.62); s.lineTo(0.41, 0.42); s.lineTo(0.31, 0.27); s.lineTo(0.2, 0.36); s.lineTo(0.2, 0); s.closePath();
  o.cor(cor, 0.9, 'pano').forma(s, 0.12, 0, 0, 0, 0, 0, 0, 1, 0.035).cor(BRANCO, 0.8, 'pano').forma(coracao(), 0.12, 0, 0.27, 0.075, 0, 0, 0, 0.13, 0.03);
}
export function batom(o: Obra): void { o.cor(0xdcae45, 0.3).tubo(0.12, 0.12, 0.3, 0, 0, 0, 0, 0, 0, 28).cor(0xf6dc96, 0.3).tubo(0.095, 0.095, 0.14, 0, 0.3, 0, 0, 0, 0, 28).cor(0xcf4d68, 0.35).tubo(0.078, 0.078, 0.2, 0, 0.44, 0, 0, 0, 0, 28).bola(0.078, 0, 0.64, 0, 1, 1.3, 1); }
/** Monta uma peça avulsa. */
export const monta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** Sabores e coberturas, um de cada. */
export const retratosSorvete = (): [string, THREE.Object3D, number][] => [
  ...SABORES.map((s, i): [string, THREE.Object3D, number] => [`s_${s.id}`, monta((o) => bolaSorvete(o, s.cor, s.grao, RAIO, i + 1)), -0.3]),
  ...COBERTURAS.map((c): [string, THREE.Object3D, number] => [`s_${c.id}`, monta((o) => { bolaSorvete(o, 0xfdf3df, 0xf3e3c4, RAIO, 2); cobertura(o, c.id); }), -0.3]),
];
export function retratosShopping(): [string, THREE.Object3D, number][] {
  return [
    ['s_roupas', monta((o) => camiseta(o, LILAS)), -0.3],
    ['s_beleza', monta((o) => { o.em(-0.2, 0, 0.1, () => batom(o), 0, 1, 0, 0.12); o.cor(0xdcae45, 0.3).aro(0.24, 0.032, 0.18, 0.5, 0).barra([0.18, 0.25, 0], [0.18, -0.02, 0], 0.03).cor(0xdff3f6, 0.05, 'liso', 0.25).tubo(0.23, 0.23, 0.02, 0.18, 0.5, -0.01, PI / 2, 0, 0, 36); }), -0.2],
    ['s_sorvete', monta((o) => sorvete(o, ['morango', 'manga'], ['chocolate', 'cereja'])), -0.3],
    ['s_brinquedo', monta(ursinho), -0.2],
  ];
}
