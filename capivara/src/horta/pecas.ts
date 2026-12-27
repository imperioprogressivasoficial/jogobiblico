/** Tudo que é de madeira, lata e pena na horta: canteiros, cerca, galinheiro, comedouro, pula-pula, regador, cesta e plaquinhas. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { AVES, passaro } from './aves';
import { PLANTAS } from './dados';
import { lagarta, mudas } from './plantas';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const T = { tabua: 0xc98d52, clara: 0xdca568, escura: 0x8a5a30, creme: 0xfff1d6, coral: 0xe8705a, verde: 0x4f8f6a, azul: 0x5aa9c9, mostarda: 0xf0b63e, terra: 0x6b4630, lata: 0x7fb8c4 };
/** Onde fica cada coisa no chão da horta. */
export const CANTEIROS: [number, number][] = [[-1.32, 1.15], [0, 1.15], [1.32, 1.15], [-1.32, 2.44], [0, 2.44], [1.32, 2.44]];
export const GALINHEIRO = v3(-2.0, 0, -2.9), PULA = v3(1.75, 0, -3.5), COMEDOURO = v3(1.5, 0, -0.2), ELA_Z = -0.35;
export const ALTO_COMEDOURO = 1.05, LONA = 0.52, NINHOS: [number, number][] = [[-2.02, -1.42], [-1.5, -1.58], [-0.98, -1.42]];

/** Canteiro de tábuas com a terra dentro; o trancado vem com capim e plaquinha. */
export function canteiro(o: Obra, x: number, z: number): void {
  o.em(x, 0, z, () => {
    for (const l of [-1, 1]) o.cor(T.tabua, 0.85, 'madeira').varia(0.06).cubo(1.2, 0.2, 0.06, 0, 0, 0.38 * l, 0, 0, 0, 0.02).cor(T.clara, 0.85, 'madeira').varia(0.06).cubo(0.06, 0.2, 0.74, 0.58 * l, 0, 0, 0, 0, 0, 0.02);
    for (const a of [-1, 1]) for (const b of [-1, 1]) o.cor(T.escura, 0.85, 'madeira').cubo(0.09, 0.25, 0.09, 0.58 * a, 0, 0.38 * b, 0, 0, 0, 0.02);
    o.cor(T.terra, 1, 'pedra').cubo(1.12, 0.14, 0.7, 0, 0, 0, 0, 0, 0, 0.03);
    for (let i = 0; i < 26; i++) o.cor(o.um([0x5a3825, 0x7a5238, 0x634029]), 1, 'pedra').bola(o.s(0.022, 0.05), o.s(-0.52, 0.52), 0.14, o.s(-0.31, 0.31), 1.2, 0.6, 1, 0, 0, 0, 7);
  });
}
/** A terra molhada, que aparece por cima. */
export const molhado = (): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.66).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a2214, roughness: 0.55, transparent: true, opacity: 0, depthWrite: false })); m.position.y = 0.166; m.receiveShadow = true; return m; };
export function mato(): THREE.Group {
  const o = new Obra();
  for (let i = 0; i < 34; i++) { const [x, z, h] = [o.s(-0.52, 0.52), o.s(-0.3, 0.3), o.s(0.12, 0.3)]; o.cor(o.um([0x5f9a3a, 0x79b348, 0x4d8534]), 0.9, 'liso', 0, x, 0.6).barra([x, 0.12, z], [x + o.s(-0.07, 0.07), 0.14 + h, z + o.s(-0.05, 0.05)], 0.016, 0.004, 5); }
  o.cor(T.escura, 0.85, 'madeira').cubo(0.07, 0.62, 0.06, 0, 0.05, 0.12, 0, 0, 0, 0.02).cor(T.creme, 0.8, 'madeira').cubo(0.52, 0.34, 0.06, 0, 0.42, 0.15, 0, 0, 0, 0.05).cor(T.escura, 0.8, 'madeira').cubo(0.58, 0.4, 0.04, 0, 0.39, 0.125, 0, 0, 0, 0.06);
  // cadeadinho
  o.cor(0xf0b63e, 0.4).cubo(0.17, 0.13, 0.05, 0, 0.47, 0.19, 0, 0, 0, 0.03).cor(0x9aa4ad, 0.35).aro(0.052, 0.014, 0, 0.6, 0.19, 0, 0, 0, Math.PI).cor(0x5a3a1c, 0.6).bola(0.02, 0, 0.54, 0.216, 1, 1, 0.4);
  return o.fecha();
}
function cerca(o: Obra, x0: number, x1: number, z: number): void {
  const n = Math.round((x1 - x0) / 0.4);
  for (let i = 0; i <= n; i++) { const x = x0 + (i / n) * (x1 - x0), h = 0.92 + (i % 2) * 0.05; o.cor(T.creme, 0.85, 'madeira').varia(0.04).cubo(0.24, h, 0.055, x, 0, z, 0, 0, 0, 0.02).em(x, h, z, () => o.tubo(0.001, 0.17, 0.13, 0, -0.01, 0, 0, Math.PI / 4, 0, 4), 0, 1); }
  for (const y of [0.24, 0.66]) o.cor(0xe6d2ac, 0.85, 'madeira').cubo(x1 - x0 + 0.3, 0.08, 0.05, (x0 + x1) / 2, y, z - 0.05, 0, 0, 0, 0.02);
}
function galinheiro(o: Obra): void {
  o.em(GALINHEIRO.x, 0, GALINHEIRO.z, () => {
    for (const a of [-0.62, 0.62]) for (const b of [-0.4, 0.4]) o.cor(T.escura, 0.85, 'madeira').cubo(0.1, 0.42, 0.1, a, 0, b);
    o.cor(T.coral, 0.85, 'madeira').cubo(1.5, 1.0, 1.0, 0, 0.42, 0, 0, 0, 0, 0.05);
    for (let i = -3; i <= 3; i++) o.cor(0xd45f4b, 0.85, 'madeira').cubo(0.015, 0.94, 0.02, i * 0.21, 0.45, 0.5, 0, 0, 0, 0.004);
    for (const l of [-1, 1]) o.cor(T.creme, 0.8, 'madeira').cubo(0.09, 1.02, 0.09, 0.73 * l, 0.42, 0.48, 0, 0, 0, 0.02);
    // telhado de duas águas
    for (const l of [-1, 1]) o.em(0.46 * l, 1.66, 0, () => { o.cor(T.verde, 0.8, 'madeira').cubo(1.16, 0.09, 1.34, 0, 0, 0, 0, 0, 0, 0.03); for (let k = -2; k <= 2; k++) o.cor(0x437c5b, 0.8, 'madeira').cubo(0.03, 0.03, 1.36, k * 0.22, 0.085, 0, 0, 0, 0, 0.01); }, 0, 1, 0, -0.56 * l);
    const fr = new THREE.Shape(); fr.moveTo(-0.75, 0); fr.lineTo(0.75, 0); fr.lineTo(0, 0.5); o.cor(T.coral, 0.85, 'madeira').forma(fr, 0.94, 0, 1.4, 0, 0, 0, 0, 1, 0.01);
    // porta redondinha, janelinha de coração e a rampa
    o.cor(0x3f2418, 1).tubo(0.25, 0.25, 0.04, 0, 0.78, 0.49, Math.PI / 2, 0, 0, 26).cubo(0.5, 0.36, 0.04, 0, 0.44, 0.51, 0, 0, 0, 0.01).cor(T.creme, 0.8, 'madeira').aro(0.265, 0.035, 0, 0.78, 0.52, 0, 0, 0, Math.PI, 24).cubo(0.07, 0.36, 0.06, -0.265, 0.44, 0.52).cubo(0.07, 0.36, 0.06, 0.265, 0.44, 0.52);
    const c = new THREE.Shape(); c.moveTo(0, -0.1); c.bezierCurveTo(-0.17, 0.02, -0.1, 0.15, 0, 0.07); c.bezierCurveTo(0.1, 0.15, 0.17, 0.02, 0, -0.1); o.cor(T.mostarda, 0.6).forma(c, 0.03, 0, 1.58, 0.49, 0, 0, 0, 1.2, 0.012);
    o.em(0, 0.42, 0.52, () => { o.cor(T.clara, 0.85, 'madeira').cubo(0.4, 0.05, 0.62, 0, -0.03, 0.3, 0, 0, 0, 0.015); for (let k = 0; k < 4; k++) o.cor(T.escura, 0.85, 'madeira').cubo(0.4, 0.03, 0.04, 0, 0.018, 0.1 + k * 0.14, 0, 0, 0, 0.01); }, 0, 1, 0.68);
  }, 0.18, 0.95);
}
/** Os ninhos de palha, na frente do galinheiro. */
function ninhos(o: Obra): void {
  for (const [x, z] of NINHOS) {
    o.cor(T.clara, 0.85, 'madeira').tubo(0.21, 0.17, 0.13, x, 0, z, 0, 0, 0, 18).cor(0xe8c56a, 0.95, 'palha').bola(0.15, x, 0.11, z, 1, 0.25, 1);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; o.cor(o.um([0xf0cf72, 0xe2b957, 0xf7dd92]), 0.95, 'palha').barra([x + Math.cos(a) * 0.12, 0.12, z + Math.sin(a) * 0.12], [x + Math.cos(a + 0.7) * 0.22, 0.16 + (i % 3) * 0.02, z + Math.sin(a + 0.7) * 0.22], 0.016, 0.01, 5); }
  }
}
/** Onde o ovinho da galinha `i` aparece. */
export const ninho = (i: number): THREE.Vector3 => v3(NINHOS[i][0], 0.13, NINHOS[i][1]);
/** Separado do cenário: some enquanto ela pula, para não ficar na frente. */
export function comedouro(): THREE.Group {
  const o = new Obra();
  o.em(0, 0, 0, () => {
    o.cor(T.escura, 0.85, 'madeira').tubo(0.045, 0.06, ALTO_COMEDOURO - 0.02, 0, 0, 0, 0, 0, 0, 12);
    for (const l of [-1, 1]) o.barra([0, ALTO_COMEDOURO - 0.32, 0], [0.24 * l, ALTO_COMEDOURO - 0.03, 0], 0.024);
    o.cor(T.clara, 0.85, 'madeira').cubo(0.78, 0.05, 0.56, 0, ALTO_COMEDOURO - 0.05, 0, 0, 0, 0, 0.02);
    for (const l of [-1, 1]) o.cor(T.tabua, 0.85, 'madeira').cubo(0.8, 0.09, 0.035, 0, ALTO_COMEDOURO - 0.03, 0.28 * l, 0, 0, 0, 0.012).cubo(0.035, 0.09, 0.56, 0.39 * l, ALTO_COMEDOURO - 0.03, 0, 0, 0, 0, 0.012);
    for (const l of [-1, 1]) o.cor(T.escura, 0.85, 'madeira').cubo(0.045, 0.62, 0.045, 0.35 * l, ALTO_COMEDOURO, -0.22);
    for (const l of [-1, 1]) o.em(0, ALTO_COMEDOURO + 0.72, -0.05 + 0.17 * l, () => o.cor(T.azul, 0.8, 'madeira').cubo(0.98, 0.05, 0.46, 0, 0, 0, 0, 0, 0, 0.02), 0, 1, 0.62 * l);
  });
  const g = o.fecha(); g.position.copy(COMEDOURO); return g;
}
export function graos(): THREE.Group {
  const o = new Obra();
  for (let i = 0; i < 46; i++) o.cor(o.um([0x4a3426, 0xe9d3a4, 0x6b4c34, 0xf0b63e]), 0.8).bola(0.017, o.s(-0.3, 0.3), 0.012 + o.s(0, 0.012), o.s(-0.19, 0.2), 1, 0.6, 1.6, 0, o.s(0, 3), 0, 6);
  const g = o.fecha(); g.position.set(COMEDOURO.x, ALTO_COMEDOURO, COMEDOURO.z); return g;
}
function pulapula(o: Obra): void {
  o.em(PULA.x, 0, PULA.z, () => {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.26; o.cor(0x9aa7b2, 0.4).barra([Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02], [Math.cos(a) * 1.02, LONA - 0.02, Math.sin(a) * 1.02], 0.038).cor(T.escura, 0.6).bola(0.055, Math.cos(a) * 1.02, 0.02, Math.sin(a) * 1.02, 1, 0.6, 1); }
    for (let i = 0; i < 16; i++) o.cor([T.coral, T.mostarda, T.azul, 0x7cc06a][i % 4], 0.75, 'pano').aro(1.05, 0.1, 0, LONA, 0, Math.PI / 2, 0, (i / 16) * 6.283, 6.283 / 16 + 0.01, 5);
  });
}
/** A lona fica separada para afundar com ela. */
export function lona(): THREE.Mesh {
  const g = new THREE.CircleGeometry(0.98, 48, 0, Math.PI * 2).toNonIndexed(), r = new THREE.RingGeometry(0.001, 0.98, 40, 7);
  g.dispose();
  const m = new THREE.Mesh(r.rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x39434f, roughness: 0.85, side: THREE.DoubleSide }));
  m.position.set(PULA.x, LONA + 0.01, PULA.z); m.receiveShadow = true;
  return m;
}
function espantalho(o: Obra): void {
  o.em(-0.1, 0, -4.7, () => {
    o.cor(T.escura, 0.85, 'madeira').barra([0, 0, 0], [0, 1.9, 0], 0.045).barra([-0.72, 1.36, 0], [0.72, 1.36, 0], 0.035);
    o.cor(0x4f86b8, 0.9, 'pano').capsula(0.21, 0.42, 0, 1.12, 0, 0, 0, 0, 1.1, 1, 0.8); for (const l of [-1, 1]) o.capsula(0.09, 0.38, 0.4 * l, 1.36, 0, 0, 0, Math.PI / 2); o.cor(T.coral, 0.9, 'pano').cubo(0.13, 0.13, 0.03, -0.1, 1.12, 0.17, 0, 0, 0.2);
    for (const l of [-1, 1]) for (let i = 0; i < 7; i++) o.cor(0xf0cf72, 0.95, 'palha').barra([0.64 * l, 1.36, 0], [0.86 * l, 1.36 + Math.sin(i * 0.9) * 0.1, Math.cos(i * 0.9) * 0.09], 0.012, 0.008, 5);
    o.cor(0xf0d9a8, 0.9, 'pano').bola(0.23, 0, 1.82, 0, 1, 0.96, 0.95, 0, 0, 0, 20);
    for (const l of [-1, 1]) o.cor(0x2a1a12, 0.3).bola(0.03, 0.08 * l, 1.86, 0.2).cor(0xf2a08e, 0.8).bola(0.04, 0.13 * l, 1.78, 0.175, 1, 0.7, 0.4);
    o.cor(0xf08a35, 0.7).tubo(0.001, 0.035, 0.12, 0, 1.815, 0.21, Math.PI / 2).cor(0x7a3a2a, 0.7).fio([[-0.075, 1.755, 0.195], [0, 1.725, 0.215], [0.075, 1.755, 0.195]], 0.01, 10);
    o.cor(0xdcae58, 0.95, 'palha').torno([[0.44, 0], [0.43, 0.03], [0.22, 0.05], [0.19, 0.24], [0.001, 0.29]], 0, 1.95, 0, 26).cor(T.coral, 0.85, 'pano').aro(0.212, 0.028, 0, 2.03, 0, Math.PI / 2);
  }, 0.12);
}
/** O chão, a cerca e tudo que não se mexe. */
export function quintalzinho(o: Obra): void {
  for (const [x, z] of CANTEIROS) canteiro(o, x, z);
  cerca(o, -7.4, 7.4, -6.2);
  galinheiro(o); ninhos(o); pulapula(o); espantalho(o);
  // caminho de pedras até os canteiros
  for (let i = 0; i < 15; i++) { const [x, z] = [Math.sin(i * 1.9) * 0.34 + (i % 3 - 1) * 0.24, 0.36 - i * 0.36]; o.cor(o.um([0xd9cdb8, 0xc9bca5, 0xe5dac6]), 0.95, 'pedra').varia(0.05).bola(0.19, x, 0.005, z, 1.15, 0.18, 0.9, 0, i, 0, 14); }
}

export function regador(): THREE.Group {
  const o = new Obra();
  o.cor(T.lata, 0.35).tubo(0.17, 0.2, 0.3, 0, 0, 0, 0, 0, 0, 24).cor(0x6aa5b2, 0.35).aro(0.2, 0.018, 0, 0.02, 0, Math.PI / 2).aro(0.17, 0.02, 0, 0.3, 0, Math.PI / 2).cor(T.mostarda, 0.45).aro(0.15, 0.023, 0, 0.33, 0, 0, 0, 0, Math.PI, 20).aro(0.12, 0.023, -0.24, 0.17, 0, 0, 0, Math.PI / 2, Math.PI, 20);
  o.cor(T.lata, 0.35).barra([0.17, 0.08, 0], [0.43, 0.33, 0], 0.045, 0.026, 12).em(0.45, 0.35, 0, () => o.tubo(0.085, 0.03, 0.06, 0, 0, 0, 0, 0, 0, 18).cor(0x4f7f8a, 0.5).tubo(0.078, 0.078, 0.01, 0, 0.058, 0, 0, 0, 0, 18), 0, 1, 0, -0.85);
  o.cor(T.creme, 0.6).bola(0.05, 0, 0.16, 0.183, 1, 1, 0.35).cor(T.coral, 0.6).bola(0.022, 0, 0.16, 0.2, 1, 1, 0.4);
  return o.fecha();
}
export function cesta(): THREE.Group {
  const o = new Obra();
  for (let k = 0; k < 6; k++) { const r = 0.24 + k * 0.018; for (let i = 0; i < 18; i++) { const a = ((i + (k % 2) * 0.5) / 18) * 6.283; o.cor(k % 2 ? 0xc48a48 : 0xdba65c, 0.9, 'palha').bola(0.052, Math.cos(a) * r, 0.04 + k * 0.05, Math.sin(a) * r, 1, 0.55, 0.6, 0, -a + Math.PI / 2, 0, 8); } }
  o.cor(0xb57b3d, 0.9, 'palha').tubo(0.24, 0.22, 0.03, 0, 0, 0, 0, 0, 0, 24).aro(0.35, 0.032, 0, 0.31, 0, Math.PI / 2, 0, 0, 6.283, 30).aro(0.34, 0.026, 0, 0.31, 0, 0, 0, 0, Math.PI, 26);
  return o.fecha();
}
export const ovo = (): THREE.Group => new Obra().cor(0xf3d3ae, 0.5).torno(Array.from({ length: 17 }, (_, i): [number, number] => { const a = (i / 16) * Math.PI, c = -Math.cos(a); return [Math.max(0.001, Math.sin(a) * 0.076 * (1 - c * 0.14)), 0.084 + c * 0.084 + 0.012 * (1 - Math.abs(c)) * -1]; }), 0, 0, 0, 24).fecha();
/** A galinha tem o corpo e a cabeça separados, para ciscar. */
export interface Galinha { g: THREE.Group; cabeca: THREE.Group; corpo: THREE.Group }
export function galinha(i: number): Galinha {
  const [c1, c2] = [[0xfffaf0, 0xf1e4cd], [0xc9793f, 0xa85f2e], [0x5b4a44, 0x40332f]][i % 3], g = new THREE.Group(), corpo = new THREE.Group(), cabeca = new THREE.Group(), o = new Obra(), c = new Obra(), p = new Obra();
  for (const l of [-1, 1]) { p.cor(0xf0a63c, 0.6).barra([0.06 * l, 0.17, 0], [0.065 * l, 0.015, 0.01], 0.014); for (const q of [-0.5, 0, 0.5]) p.barra([0.065 * l, 0.012, 0.01], [0.065 * l + Math.sin(q) * 0.07, 0.01, 0.01 + Math.cos(q) * 0.07], 0.01, 0.007, 5); }
  o.cor(c1, 0.95, 'pano').bola(0.21, 0, 0.31, -0.02, 0.92, 0.92, 1.12, 0, 0, 0, 22).bola(0.14, 0, 0.39, 0.12, 0.9, 1, 0.9, 0, 0, 0, 16);
  for (const [x, a] of [[-0.05, -0.2], [0, 0], [0.05, 0.2]]) o.cor(x ? c2 : c1, 0.95, 'pano').em(x, 0.41, -0.2, () => o.bola(0.085, 0, 0.05, 0, 0.42, 1.25, 0.8), a, 1, -0.55);
  for (const l of [-1, 1]) o.cor(c2, 0.95, 'pano').bola(0.13, 0.18 * l, 0.32, -0.04, 0.28, 0.72, 1.05, 0.25, 0, 0, 14);
  c.cor(c1, 0.95, 'pano').bola(0.095, 0, 0.06, 0, 0.95, 1.1, 0.95, 0, 0, 0, 18).capsula(0.075, 0.08, 0, -0.03, -0.02, 0.25);
  for (const [y, z, r] of [[0.165, 0.045, 0.03], [0.182, 0.005, 0.036], [0.165, -0.035, 0.03]]) c.cor(0xe0392f, 0.6).bola(r, 0, y, z, 0.55, 1.15, 0.9);
  c.cor(0xf2a63a, 0.5).tubo(0.001, 0.027, 0.075, 0, 0.055, 0.08, Math.PI / 2, 0, 0, 10).cor(0xe0392f, 0.6).bola(0.022, 0, 0.002, 0.095, 0.7, 1.5, 0.6);
  for (const l of [-1, 1]) c.cor(0x1a1210, 0.12).bola(0.0175, 0.066 * l, 0.085, 0.06, 0.7, 1, 0.9).cor(0xffffff, 0.2, 'liso', 0.7).bola(0.0055, 0.073 * l, 0.092, 0.07).cor(0xf2a08e, 0.8).bola(0.018, 0.072 * l, 0.045, 0.055, 0.4, 0.8, 1);
  cabeca.position.set(0, 0.5, 0.17); cabeca.add(c.fecha()); corpo.add(o.fecha(), cabeca); g.add(p.fecha(), corpo);
  g.scale.setScalar(1.08);
  return { g, corpo, cabeca };
}
export function estrelaPulo(): THREE.Group {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + Math.PI / 2, r = i % 2 ? 0.1 : 0.21; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  return new Obra().cor(0xffcf3f, 0.4, 'liso', 0.35).forma(s, 0.05, 0, 0, 0, 0, 0, 0, 1, 0.035, 4).fecha();
}
/** Um saquinho de sementes com a planta desenhada em cima. */
function saquinho(id: (typeof PLANTAS)[number]['id']): THREE.Group {
  const o = new Obra(), g = new THREE.Group();
  // sacolinha de pano aberta em cima, com a planta aparecendo
  o.cor(0xf0d9ae, 0.95, 'pano').torno([[0.001, 0], [0.2, 0.004], [0.27, 0.05], [0.295, 0.16], [0.27, 0.29], [0.215, 0.36], [0.235, 0.4], [0.28, 0.44], [0.25, 0.44], [0.2, 0.37], [0.001, 0.36]], 0, 0, 0, 26).cor(T.coral, 0.8, 'pano').aro(0.222, 0.022, 0, 0.365, 0, Math.PI / 2).cor(T.verde, 0.85, 'pano').bola(0.1, 0, 0.18, 0.283, 1, 1, 0.3, -0.1).cor(0xfff1d6, 0.8).bola(0.034, 0, 0.19, 0.309, 0.72, 1.25, 0.4, -0.1);
  const alta = id === 'girassol' || id === 'milho', m = mudas(id, 3, true); m.scale.setScalar(alta ? 0.68 : { alface: 1.35, cenoura: 1.15, morango: 1.35, melancia: 1.15 }[id as 'alface']); m.position.set(0, alta ? 0.3 : id === 'cenoura' ? 0.36 : 0.4, 0);
  g.add(o.fecha(), m); return g;
}
const vira = (g: THREE.Object3D, z: number): THREE.Object3D => { const p = new THREE.Group(); g.rotation.z = z; p.add(g); return p; };
/** As figuras dos botões: [nome, objeto, giro, inclinação]. */
export const retratosHorta = (): [string, THREE.Object3D, number, number][] => [
  ['h_regador', regador(), -0.35, 0.16], ['h_cesta', cesta(), 0.3, 0.4], ['h_galinha', galinha(0).g, 0.55, 0.12], ['h_ovo', vira(ovo(), 0.18), 0, 0.12], ['h_pula', (() => { const g = new Obra(), l = lona(); pulapula(g); const q = new THREE.Group(); q.add(g.fecha(), l); return q; })(), 0.2, 0.42],
  ['h_lagarta', lagarta(), -0.45, 0.2], ['h_horta', (() => { const o = new Obra(), g = new THREE.Group(); canteiro(o, 0, 0); const m = mudas('cenoura', 3); m.position.y = 0.12; g.add(o.fecha(), m); return g; })(), -0.4, 0.42],
  ...PLANTAS.map((p): [string, THREE.Object3D, number, number] => [`h_s_${p.id}`, saquinho(p.id), -0.25, 0.14]),
  ...AVES.map((a): [string, THREE.Object3D, number, number] => [`h_a_${a.id}`, passaro(a).g, 0.62, 0.08]),
];
