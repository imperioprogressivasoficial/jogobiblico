/** As peças da academia da praça. Medidas no corpo dela adulta (2 de altura); cada aparelho encolhe quando ela é bebê. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { TINTA } from '../parque/pecas';

type P3 = [number, number, number];
const T = TINTA;
const espelha = (f: (l: 1 | -1) => void) => { f(1); f(-1); };

/* ---------- esteira (ela corre para +z) ---------- */
export const ESTEIRA = { alto: 0.2, passo: 0.4, tras: -1.2, frente: 1.02 };
export function esteiraPe(o: Obra): void {
  const { alto, tras, frente } = ESTEIRA;
  const [meio, fundo] = [(tras + frente) / 2, frente - tras];
  o.cor(T.escura, 0.8).cubo(1.5, 0.1, fundo + 0.3, 0, 0.03, meio, 0, 0, 0, 0.04);
  o.cor(0x3b3f45, 0.95, 'pedra').cubo(1.2, 0.08, fundo + 0.2, 0, alto - 0.082, meio, 0, 0, 0, 0.02);
  // beiradas largas, onde ela apoia o pé para subir
  espelha((l) => {
    o.cor(T.turquesa, 0.5).cubo(0.2, 0.17, fundo + 0.42, 0.7 * l, 0.06, meio, 0, 0, 0, 0.05).cor(T.creme, 0.85, 'pano').cubo(0.12, 0.02, fundo + 0.1, 0.7 * l, 0.225, meio, 0, 0, 0, 0.008);
    for (const z of [tras - 0.08, frente + 0.2]) o.cor(T.borracha, 0.95).tubo(0.09, 0.11, 0.07, 0.62 * l, 0, z);
    // coluna e corrimão numa curva só
    o.cor(T.creme, 0.45).fio([[0.72 * l, 0.16, 1.3], [0.75 * l, 0.5, 1.34], [0.78 * l, 0.8, 1.3], [0.8 * l, 0.92, 1.16], [0.8 * l, 0.93, 0.9]], 0.05, 34);
    o.cor(T.coral, 0.8, 'pano').barra([0.8 * l, 0.932, 1.12], [0.8 * l, 0.93, 0.88], 0.068, 0.068, 14).bola(0.068, 0.8 * l, 0.93, 0.88).bola(0.068, 0.8 * l, 0.932, 1.12);
  });
  // frente e fundo escondem a volta da lona
  o.cor(T.coral, 0.5).cubo(1.5, 0.3, 0.46, 0, 0.05, frente + 0.2, 0, 0, 0, 0.12).cor(T.creme, 0.6).cubo(1.02, 0.03, 0.24, 0, 0.34, frente + 0.2, 0, 0, 0, 0.012);
  o.cor(T.coral, 0.5).cubo(1.5, 0.21, 0.52, 0, 0.03, tras - 0.19, 0, 0, 0, 0.09);
  // painel baixinho, com um coração aceso
  o.cor(T.turquesa, 0.5).cubo(1.56, 0.09, 0.17, 0, 0.72, 1.31, -0.3, 0, 0, 0.042).cubo(0.6, 0.3, 0.08, 0, 0.74, 1.34, -0.42, 0, 0, 0.038);
  o.cor(0x24474a, 0.25).cubo(0.48, 0.2, 0.02, 0, 0.79, 1.285, -0.42, 0, 0, 0.008);
  o.cor(0xff7d6b, 0.4, 'liso', 0.55).forma(coracao(), 0.012, 0, 0.895, 1.235, -0.42 + Math.PI, 0, Math.PI, 0.14, 0.02);
}
/** As faixas da lona: a malha anda um passo e volta, e parece correr sem fim. */
export function esteiraLona(o: Obra): void {
  const { alto, passo, tras, frente } = ESTEIRA;
  for (let z = tras; z <= frente + passo + 0.01; z += passo) o.cor(0x6d757d, 0.9, 'pedra').cubo(1.12, 0.006, 0.06, 0, alto - 0.004, z, 0, 0, 0, 0.002);
}
export function coracao(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.28); s.bezierCurveTo(0.05, 0.5, 0.5, 0.62, 0.55, 0.22); s.bezierCurveTo(0.58, -0.1, 0.2, -0.32, 0, -0.55); s.bezierCurveTo(-0.2, -0.32, -0.58, -0.1, -0.55, 0.22); s.bezierCurveTo(-0.5, 0.62, -0.05, 0.5, 0, 0.28);
  return s;
}
function raio(): THREE.Shape { const s = new THREE.Shape(); ([[0.12, 0.62], [-0.38, -0.08], [-0.05, -0.08], [-0.14, -0.62], [0.38, 0.12], [0.05, 0.12]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }

/* ---------- bicicleta (anda para +z) ---------- */
export const BICI = { roda: 0.44, tras: -0.86, frente: 1.18, banco: [0.74, -0.3] as [number, number], eixo: [0.66, 0.3] as [number, number], biela: 0.13, pe: 0.36, punho: [0.6, 1.52, 0.2] as P3 };
export function biciQuadro(o: Obra): void {
  const { roda, tras, frente, banco: [by, bz], eixo: [ey, ez], punho: [px, py, pz] } = BICI;
  o.cor(T.turquesa, 0.4).fio([[0, 1.02, 0.86], [0, 0.72, 0.68], [0, ey - 0.12, ez + 0.05], [0, 0.46, -0.2], [0, roda, tras]], 0.058, 44);
  o.barra([0, 0.48, -0.24], [0, by - 0.06, bz], 0.048, 0.044, 12);
  espelha((l) => o.cor(T.turquesa, 0.4).barra([0.09 * l, roda, tras], [0.05 * l, by - 0.14, bz], 0.026, 0.026, 8).barra([0.09 * l, roda, tras], [0.06 * l, ey - 0.1, ez], 0.026, 0.026, 8));
  // garfo e guidão, com os punhos virados para ela
  espelha((l) => o.cor(T.creme, 0.45).fio([[0.085 * l, roda, frente], [0.085 * l, roda + 0.34, frente - 0.16], [0.03 * l, 1.0, 0.88]], 0.03, 16));
  o.cor(T.turquesa, 0.4).barra([0, 0.92, 0.9], [0, 1.42, 0.7], 0.055, 0.045, 14).cor(T.mostarda, 0.45).bola(0.07, 0, 1.44, 0.69);
  espelha((l) => {
    o.cor(T.creme, 0.4).fio([[0, 1.45, 0.69], [0.24 * l, 1.53, 0.72], [(px - 0.04) * l, 1.55, 0.6], [px * l, py + 0.01, pz + 0.22], [px * l, py, pz - 0.1]], 0.032, 34);
    o.cor(T.coral, 0.85, 'pano').barra([px * l, py + 0.008, pz + 0.14], [px * l, py, pz - 0.12], 0.05, 0.05, 14).bola(0.054, px * l, py, pz - 0.13);
  });
  // sininho e farol
  o.cor(0xf0c04a, 0.25).bola(0.075, 0.3, 1.6, 0.7, 1, 0.75, 1).cor(T.creme, 0.4).bola(0.12, 0, 1.18, 1.02, 1, 1, 0.8).cor(0xfff2c0, 0.2, 'liso', 0.35).bola(0.095, 0, 1.18, 1.075, 1, 1, 0.6);
  // banco macio e para-lamas
  o.cor(T.coral, 0.6, 'pano').geo(new THREE.SphereGeometry(1, 28, 18), new THREE.Matrix4().makeScale(0.4, 0.085, 0.42).setPosition(0, by - 0.015, bz - 0.02));
  for (const [z, a, b] of [[tras, 0.25, 2.5], [frente, 0.7, 1.9]] as const) {
    const pts: P3[] = Array.from({ length: 12 }, (_, i) => { const t = a + (i / 11) * b; return [0, roda + Math.sin(t) * (roda + 0.075), z - Math.cos(t) * (roda + 0.075)]; });
    for (const x of [-0.045, 0, 0.045]) o.cor(T.mostarda, 0.45).fio(pts.map(([, y, c]): P3 => [x, y - Math.abs(x) * 0.35, c]), 0.032, 34);
  }
  o.cor(T.mostarda, 0.45).geo(new THREE.CapsuleGeometry(0.1, 0.95, 4, 14).rotateX(Math.PI / 2 - 0.19), new THREE.Matrix4().makeScale(0.32, 1, 1).setPosition(0.11, (roda + ey) / 2 + 0.01, (tras + ez) / 2 + 0.02));
  // cestinha com flores
  o.em(0, 1.12, 1.34, () => {
    o.cor(0xd9a765, 0.95, 'palha').torno([[0.16, 0], [0.2, 0.01], [0.24, 0.14], [0.27, 0.29], [0.25, 0.29], [0.2, 0.06], [0.01, 0.05]], 0, 0, 0, 26).aro(0.262, 0.028, 0, 0.29, 0, Math.PI / 2, 0, 0, Math.PI * 2, 26);
    for (const y of [0.09, 0.19]) o.cor(0xc08d4d, 0.95, 'palha').aro(0.225 + y * 0.12, 0.014, 0, y, 0, Math.PI / 2, 0, 0, Math.PI * 2, 24);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.055; const [x, z, y] = [Math.cos(a) * r, Math.sin(a) * r, 0.36 + o.s(0, 0.1)]; o.cor(0x5c9a3c, 1).bola(0.075, x, 0.28, z, 1, 0.8, 1, 0, 0, 0, 8); for (let k = 0; k < 5; k++) { const b = (k / 5) * 6.283; o.cor([0xf7f0e4, 0xf2a7b8, 0xf5cf55][i % 3], 0.9).bola(0.034, x + Math.cos(b) * 0.04, y, z + Math.sin(b) * 0.04, 1, 0.6, 1, 0, 0, 0, 7); } o.cor(0xe3a52e, 0.9).bola(0.026, x, y + 0.014, z, 1, 0.7, 1, 0, 0, 0, 7); }
  });
}
export function biciRoda(o: Obra): void {
  const r = BICI.roda;
  o.cor(T.creme, 0.85).aro(r - 0.05, 0.05, 0, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 48).cor(T.borracha, 0.95).aro(r - 0.018, 0.026, 0, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 48).cor(T.ferro, 0.3).aro(r - 0.1, 0.014, 0, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 40);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI; o.cor(0xdfe5e6, 0.35).barra([0.03 * (i % 2 ? 1 : -1), -Math.cos(a) * (r - 0.1), -Math.sin(a) * (r - 0.1)], [0.03 * (i % 2 ? -1 : 1), Math.cos(a) * (r - 0.1), Math.sin(a) * (r - 0.1)], 0.009, 0.009, 5); }
  o.cor(T.coral, 0.5).tubo(0.05, 0.05, 0.17, 0.085, 0, 0, 0, 0, Math.PI / 2, 14);
  // bolinhas nos raios: mostram a roda girando
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.35; o.cor([T.coral, T.mostarda, T.ceu, T.folha][i], 0.5).bola(0.042, 0.03, Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.9, 1, 1, 0, 0, 0, 10); }
}
/** Coroa e bielas; o zero é o eixo. */
export function biciPedivela(o: Obra): void {
  const { biela: b, pe } = BICI;
  o.cor(T.ferro, 0.3).aro(0.12, 0.018, 0.13, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 26).barra([-0.2, 0, 0], [0.2, 0, 0], 0.036, 0.036, 12);
  espelha((l) => o.cor(T.ferro, 0.3).barra([0.2 * l, 0, 0], [0.2 * l, b * l, 0], 0.028, 0.024, 10).barra([0.19 * l, b * l, 0], [(pe + 0.06) * l, b * l, 0], 0.02, 0.02, 8));
}
export function biciPedal(o: Obra): void { o.cor(T.mostarda, 0.7).cubo(0.24, 0.05, 0.2, 0, -0.025, 0, 0, 0, 0, 0.018); for (const z of [-0.06, 0, 0.06]) o.cor(T.borracha, 0.95).cubo(0.2, 0.012, 0.026, 0, 0.022, z, 0, 0, 0, 0.005); }

/* ---------- pesinhos ---------- */
export function pesinho(o: Obra, cor: number = T.coral): void {
  o.cor(T.creme, 0.5).barra([-0.16, 0, 0], [0.16, 0, 0], 0.036, 0.036, 14);
  espelha((l) => o.cor(cor, 0.55).geo(new THREE.CapsuleGeometry(0.085, 0.05, 5, 18).rotateZ(Math.PI / 2), new THREE.Matrix4().makeScale(1, 1.35, 1.35).setPosition(0.2 * l, 0, 0)).cor(T.creme, 0.6).bola(0.05, 0.305 * l, 0, 0, 0.4, 1, 1, 0, 0, 0, 12));
}

/** Cabo de madeira da corda de pular. */
export function cabo(o: Obra, x: number, y: number, z: number, rz = 0): void {
  o.em(x, y, z, () => { o.cor(T.coral, 0.5).barra([0, -0.13, 0], [0, 0.1, 0], 0.05, 0.043, 14).cor(T.creme, 0.6).bola(0.052, 0, -0.14, 0).aro(0.045, 0.014, 0, 0.09, 0, Math.PI / 2); }, 0, 1, 0, rz);
}
/** A corda guardada: em voltas no chão, com os dois cabos por cima. */
export function enrolada(o: Obra): void {
  for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xe2574c : 0xf6e3bd, 0.8).aro(0.3 - (i % 2) * 0.045, 0.034, 0.012 * i, 0.04 + i * 0.05, 0, Math.PI / 2, 0, 0, Math.PI * 2, 40);
  o.em(0, 0.24, 0, () => { cabo(o, -0.1, 0, 0.12, 1.25); cabo(o, 0.12, 0.05, 0.02, -1.2); });
}

/* ---------- em volta ---------- */
/** Filtro de barro, com banquinho e copinhos. */
export function filtro(o: Obra, x: number, z: number, ry = 0): void {
  o.em(x, 0, z, () => {
    o.cor(T.madeira, 0.85, 'madeira').cubo(0.86, 0.07, 0.66, 0, 0.72, 0, 0, 0, 0, 0.03);
    for (const a of [-1, 1]) for (const b of [-1, 1]) o.cor(T.madeira, 0.85, 'madeira').varia(0.06).barra([0.36 * a, 0, 0.26 * b], [0.32 * a, 0.73, 0.23 * b], 0.045, 0.05, 10);
    const barro = 0xc0693f;
    o.cor(barro, 0.95, 'pedra').torno([[0.01, 0], [0.24, 0], [0.27, 0.05], [0.28, 0.4], [0.26, 0.46], [0.3, 0.5], [0.3, 0.54], [0.27, 0.57], [0.28, 0.98], [0.25, 1.04], [0.3, 1.07], [0.29, 1.12], [0.12, 1.19], [0.01, 1.2]], -0.08, 0.79, 0, 34);
    for (const y of [0.22, 0.78]) o.cor(0xeccfa3, 0.95, 'pedra').aro(0.279, 0.012, -0.08, 0.79 + y, 0, Math.PI / 2, 0, 0, Math.PI * 2, 34);
    o.cor(barro, 0.9, 'pedra').bola(0.06, -0.08, 2.02, 0).cor(T.ceu, 0.4).barra([-0.08, 0.95, 0.26], [-0.08, 0.95, 0.42], 0.026, 0.026, 10).barra([-0.08, 0.95, 0.41], [-0.08, 0.87, 0.41], 0.024, 0.02, 10).cubo(0.1, 0.03, 0.03, -0.08, 0.985, 0.37);
    for (const [a, b, c] of [[0.3, 0.1, 0xcfe9ef], [0.31, -0.13, 0xf3dc9f]] as const) o.cor(c, 0.25).torno([[0.01, 0], [0.055, 0], [0.075, 0.16], [0.065, 0.16], [0.05, 0.02], [0.01, 0.02]], a, 0.79, b, 18);
  }, ry);
}
/** Vaso de barro com folhagem de bananeirinha. */
function vaso(o: Obra, x: number, z: number, tam = 1): void {
  o.em(x, 0, z, () => {
    o.cor(0xb9643d, 0.95, 'pedra').torno([[0.01, 0], [0.2, 0], [0.3, 0.4], [0.34, 0.42], [0.34, 0.5], [0.28, 0.5], [0.01, 0.46]], 0, 0, 0, 26);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, h = 0.75 + (i % 4) * 0.2, r = 0.28 + (i % 3) * 0.16;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      o.cor([0x4f9440, 0x67a84b, 0x3f8040][i % 3], 0.75).fio([[0, 0.44, 0], [c * r * 0.4, 0.44 + h * 0.6, s * r * 0.4], [c * r, 0.44 + h * 0.8, s * r]], 0.018, 10);
      o.geo(new THREE.SphereGeometry(1, 14, 10), new THREE.Matrix4().compose(new THREE.Vector3(c * r * 1.05, 0.44 + h * 0.84, s * r * 1.05), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, -0.5)), new THREE.Vector3(0.3, 0.022, 0.13)));
    }
  }, 0, tam);
}
/** Placa de tapete de encaixe, com o canto dos dentinhos. */
function tapete(o: Obra): void {
  const cores = [0x6fb4ae, 0xf0dcb4, 0xe9b75c, 0xf0dcb4];
  for (let i = -3; i <= 2; i++) for (let j = 0; j < 5; j++) o.cor(cores[(((i + 3) % 2) * 2 + (j % 2) * 1 + (i + 3 > 2 ? 2 : 0)) % 4], 0.98, 'pano').varia(0.025).cubo(1.03, 0.05, 1.03, 0.52 + i * 1.04, 0, -1.72 + j * 1.04, 0, 0, 0, 0.018);
  o.cor(T.madeira, 0.85, 'madeira');
  for (const z of [-2.32, 3.04]) o.cubo(6.5, 0.09, 0.12, 0, 0, z, 0, 0, 0, 0.03);
  for (const x of [-3.2, 3.2]) o.cubo(0.12, 0.09, 5.4, x, 0, 0.36, 0, 0, 0, 0.03);
}
/** O galpãozinho aberto: ripas de madeira no fundo, vigas em cima e plantas subindo. */
export function galpao(o: Obra): void {
  tapete(o);
  const alto = 4.35;
  for (const x of [-3.05, 3.05]) for (const z of [-2.25, 1.5]) o.cor(T.creme, 0.9, 'pedra').cubo(0.36, 0.24, 0.36, x, 0, z, 0, 0, 0, 0.05).cor(T.madeira, 0.85, 'madeira').cubo(0.2, alto - 0.2, 0.2, x, 0.2, z, 0, 0, 0, 0.04);
  for (const z of [-2.25, 1.5]) o.cor(T.escura, 0.85, 'madeira').cubo(6.7, 0.22, 0.17, 0, alto - 0.04, z, 0, 0, 0, 0.04);
  for (let i = 0; i < 9; i++) o.cor(T.madeira, 0.85, 'madeira').varia(0.07).cubo(0.13, 0.17, 4.6, -3.04 + i * 0.76, alto + 0.17, -0.38, 0, 0, 0, 0.03);
  // parede de ripas, na altura da cabeça dela
  for (let i = 0; i < 26; i++) o.cor(T.madeira, 0.88, 'madeira').varia(0.09).cubo(0.205, 2.62, 0.07, -2.82 + i * 0.226, 0.1, -2.27, 0, 0, 0, 0.02);
  o.cor(T.creme, 0.8, 'madeira').cubo(5.94, 0.13, 0.15, 0, 2.7, -2.26, 0, 0, 0, 0.04);
  // sol pintado, com um coração no meio
  o.cor(T.mostarda, 0.8).tubo(0.36, 0.36, 0.05, 0, 2.02, -2.23, Math.PI / 2, 0, 0, 36);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.cor(i % 2 ? T.coral : T.mostarda, 0.8).cubo(0.09, 0.2, 0.04, Math.sin(a) * 0.43, 2.02 + Math.cos(a) * 0.43, -2.21, 0, 0, -a, 0.03); }
  o.cor(T.coral, 0.6).forma(coracao(), 0.05, 0, 2.03, -2.16, 0, 0, 0, 0.36, 0.03);
  // prateleira dos pesinhos coloridos
  for (const y of [0.52, 0.98]) o.cor(T.creme, 0.8, 'madeira').cubo(1.9, 0.07, 0.42, 0, y, -2.02, 0, 0, 0, 0.025);
  espelha((l) => o.cor(T.creme, 0.8, 'madeira').cubo(0.09, 1.22, 0.44, 0.96 * l, 0.02, -2.02, 0, 0, 0, 0.03));
  [T.coral, T.mostarda, T.turquesa, T.ceu].forEach((c, i) => o.em(-0.66 + i * 0.44, 1.17, -1.98, () => pesinho(o, c), Math.PI / 2, 0.8));
  [T.folha, T.coral, T.mostarda].forEach((c, i) => o.em(-0.56 + i * 0.56, 0.73, -1.98, () => pesinho(o, c), Math.PI / 2, 1.0));
  o.cor(0xf3e3c8, 0.95, 'pano').cubo(0.7, 0.13, 0.36, -0.44, 0.06, -2.0, 0, 0, 0, 0.05).cor(T.ceu, 0.95, 'pano').cubo(0.66, 0.12, 0.34, -0.44, 0.19, -2.0, 0, 0, 0, 0.05);
  // corda de pular pendurada, bolas de pilates e colchonetes
  o.cor(T.escura, 0.7).barra([-1.72, 2.2, -2.2], [-1.72, 2.2, -2.04], 0.03, 0.03, 8);
  for (const d of [0, 0.09, 0.18]) o.cor(d ? 0xf0dcb4 : T.coral, 0.9, 'palha').fio([[-1.72, 2.22, -2.08 + d * 0.4], [-1.98 - d, 1.72, -2.1], [-1.72, 1.24 - d, -2.08], [-1.46 + d, 1.72, -2.1], [-1.72, 2.22, -2.08 + d * 0.4]], 0.026, 40);
  o.cor(0x7fb7d6, 0.42).bola(0.5, -2.5, 0.54, -1.62, 1, 0.98, 1, 0, 0, 0, 34).cor(0xe59a86, 0.42).bola(0.36, -1.72, 0.4, -1.78, 1, 0.98, 1, 0, 0, 0, 30);
  for (const [i, c] of [T.turquesa, T.mostarda, 0xe59a86].entries()) o.cor(c, 0.95, 'pano').tubo(0.15, 0.15, 1.1, 1.32 + i * 0.31, 0.05, -1.98 + (i % 2) * 0.1, 0.05, 0, 0, 22).cor(T.creme, 0.9).tubo(0.06, 0.06, 0.012, 1.32 + i * 0.31, 1.148, -1.925 + (i % 2) * 0.1, 0.05, 0, 0, 14);
  filtro(o, 2.62, -1.5, -0.45);
  vaso(o, -3.0, 2.35, 1.05); vaso(o, 3.05, 2.5, 0.95);
  // bandeirinhas e primavera florida nas vigas
  for (let i = 0; i < 13; i++) { const k = i / 12, x = -2.95 + k * 5.9, y = alto - 0.12 - Math.sin(k * Math.PI) * 0.42; o.cor([T.coral, T.creme, T.turquesa, T.mostarda][i % 4], 0.95, 'pano', 0, 0, 0.35).forma(bandeira(), 0.008, x, y, 1.42, 0, 0, (k - 0.5) * 0.35, 0.3, 0.004); }
  o.cor(T.creme, 0.9).fio(Array.from({ length: 13 }, (_, i): P3 => [-2.95 + (i / 12) * 5.9, alto - 0.12 - Math.sin((i / 12) * Math.PI) * 0.42, 1.42]), 0.011, 40);
  for (let i = 0; i < 150; i++) {
    const l = i % 2 ? 1 : -1, k = o.s(0, 1);
    const cai = k < 0.35;
    const [x, y, z] = cai ? [l * (3.05 + o.s(-0.2, 0.2)), alto + 0.2 - k * 4.4, 1.5 + o.s(-0.22, 0.24)] : [l * o.s(1.1, 3.4), alto + 0.34 + o.s(-0.1, 0.22), o.s(0.4, 1.95)];
    if (i % 3) o.cor([0x4f8f3c, 0x3f7a35][i % 2], 1).varia(0.1).bola(o.s(0.13, 0.22), x, y, z, 1.2, 0.7, 1, 0, 0, 0, 8);
    else for (let j = 0; j < 4; j++) o.cor(o.um([0xd8578c, 0xe0719f, 0xc74680]), 0.95).varia(0.06).bola(o.s(0.06, 0.09), x + o.s(-0.16, 0.16), y + o.s(0.02, 0.16), z + 0.1 + o.s(-0.1, 0.12), 1, 0.8, 1, 0, 0, 0, 7);
  }
}
function bandeira(): THREE.Shape { const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.lineTo(0.4, 0); s.lineTo(0.4, -1); s.lineTo(0, -0.68); s.lineTo(-0.4, -1); s.closePath(); return s; }

/* ---------- a ciclovia ---------- */
export const TRECHO = 26;
/** Um trecho do caminho; três iguais se revezam e o passeio não acaba. */
export function trecho(o: Obra): void {
  const L = TRECHO;
  o.cor(0xd99a7c, 1, 'pedra').cubo(2.7, 0.03, L, 0, 0, 0, 0, 0, 0, 0.004);
  espelha((l) => o.cor(0xf2ead8, 0.95, 'pedra').cubo(0.16, 0.07, L, 1.42 * l, 0, 0, 0, 0, 0, 0.004));
  for (let i = 0; i < 13; i++) o.cor(0xfaf1dc, 0.95).cubo(0.09, 0.008, 0.95, 0, 0.029, -L / 2 + 1 + i * 2, 0, 0, 0, 0.003);
  // cerquinha do lado de lá
  for (let i = 0; i < 26; i++) o.cor(i % 6 ? T.creme : T.coral, 0.85, 'madeira').geo(new THREE.BoxGeometry(0.11, i % 6 ? 0.72 : 0.92, 0.13), new THREE.Matrix4().setPosition(-3.1, i % 6 ? 0.36 : 0.46, -L / 2 + 0.5 + i));
  for (const y of [0.26, 0.54]) o.cor(0xe4d3b2, 0.85, 'madeira').geo(new THREE.BoxGeometry(0.05, 0.09, L), new THREE.Matrix4().setPosition(-3.1, y, 0));
  for (const z of [-7, 6]) { o.cor(0x3d5a50, 0.55).tubo(0.1, 0.16, 0.24, -2.25, 0, z).tubo(0.045, 0.06, 2.9, -2.25, 0.2, z).cor(0xfff0c4, 0.4, 'liso', 0.35).bola(0.2, -2.25, 3.2, z).cor(0x3d5a50, 0.55).tubo(0.02, 0.17, 0.13, -2.25, 3.36, z); }
  // canteiros de flor na beira
  for (let i = 0; i < 74; i++) { const l = i % 3 ? -1 : 1; const [x, z, h] = [l * o.s(1.75, 2.75), o.s(-L / 2, L / 2), o.s(0.16, 0.34)]; o.cor(0x4f8a35, 1).barra([x, 0, z], [x, h, z], 0.014, 0.01, 4).cor(o.um([0xf2a7b8, 0xf7f0e4, 0xf5cf55, 0xe8806a]), 0.95).bola(0.075, x, h, z, 1, 0.7, 1, 0, 0, 0, 7).cor(0xe3a52e, 0.95).bola(0.03, x, h + 0.045, z, 1, 1, 1, 0, 0, 0, 5); }
}

/* ---------- na cidade e nas fotos ---------- */
export function academiaMini(): THREE.Group {
  const o = new Obra();
  o.cor(0xe9c98f, 1, 'pedra').cubo(1.85, 0.05, 1.5, 0, 0, 0, 0, 0, 0, 0.02).cor(T.turquesa, 0.9, 'pano').cubo(1.62, 0.03, 1.28, 0, 0.04, 0, 0, 0, 0, 0.012);
  for (const x of [-0.82, 0.82]) for (const z of [-0.62, 0.62]) o.cor(T.madeira, 0.85, 'madeira').cubo(0.075, 1.08, 0.075, x, 0.04, z, 0, 0, 0, 0.016);
  for (let i = 0; i < 16; i++) o.cor(T.madeira, 0.88, 'madeira').varia(0.09).cubo(0.092, 0.78, 0.035, -0.73 + i * 0.0973, 0.06, -0.62, 0, 0, 0, 0.01);
  // telhadinho listrado de lona
  for (let i = 0; i < 9; i++) o.cor(i % 2 ? T.creme : T.coral, 0.9, 'pano').cubo(0.222, 0.045, 1.62, -0.888 + i * 0.222, 1.17, 0, 0.17, 0, 0, 0.014).cubo(0.222, 0.14, 0.03, -0.888 + i * 0.222, 0.94, 0.8, 0, 0, 0, 0.012);
  o.em(-0.4, 0.07, 0.02, () => { esteiraPe(o); esteiraLona(o); }, 0.3, 0.32);
  o.em(0.38, 0.07, 0.08, () => bici(o), -0.55, 0.33);
  // pesinho gigante em cima: é a placa da academia
  o.cor(T.escura, 0.8, 'madeira').barra([-0.2, 1.2, 0.72], [-0.2, 1.42, 0.72], 0.022, 0.022, 8).barra([0.2, 1.2, 0.72], [0.2, 1.42, 0.72], 0.022, 0.022, 8);
  o.em(0, 1.5, 0.72, () => pesinho(o, T.mostarda), 0, 1.65);
  return o.fecha();
}
function bici(o: Obra): void {
  biciQuadro(o);
  for (const z of [BICI.tras, BICI.frente]) o.em(0, BICI.roda, z, () => biciRoda(o));
  o.em(0, BICI.eixo[0], BICI.eixo[1], () => { biciPedivela(o); for (const l of [1, -1]) o.em(BICI.pe * l, BICI.biela * l, 0, () => biciPedal(o)); });
}
/** Para a foto dos botões e do raiozinho da energia. */
export function retratosAcademia(): [string, THREE.Object3D, number][] {
  const faz = (f: (o: Obra) => void) => { const o = new Obra(); f(o); return o.fecha(); };
  return [
    ['esteira', faz((o) => { esteiraPe(o); esteiraLona(o); }), 0.75],
    ['bici', faz(bici), 1.05],
    ['peso', faz((o) => o.em(0, 0, 0, () => pesinho(o, T.coral), 0.35, 1, 0, 0.35)), 0.2],
    ['corda', faz((o) => enrolada(o)), 0.35],
    ['sino', faz((o) => o.cor(0xf0c04a, 0.25).torno([[0.01, 0.62], [0.2, 0.58], [0.34, 0.36], [0.4, 0.05], [0.5, -0.12], [0.48, -0.16], [0.36, -0.1], [0.01, -0.08]], 0, 0, 0, 34).bola(0.12, 0, -0.2, 0).cor(T.coral, 0.5).aro(0.11, 0.04, 0, 0.7, 0)), 0.2],
    ['energia', faz((o) => o.cor(0xffc531, 0.45, 'liso', 0.12).forma(raio(), 0.2, 0, 0, 0, 0, 0, -0.12, 1, 0.05)), 0.3],
  ];
}
