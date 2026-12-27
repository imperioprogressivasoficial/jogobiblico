/** Peças das histórias da Bíblia, cada uma numa malha só: arca, pombinha, elmo, funda, pães, peixes, estrela, árvore do fruto. */
import * as THREE from 'three';
import { Obra, estrela, tempo } from '../festas/obra';
import type { P3 } from '../festas/pecas';

export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const M4 = new THREE.Matrix4();
/** Superfície com os lados u e v, já virada para fora. */
function pano3D(o: Obra, nu: number, nv: number, f: (u: number, v: number) => P3, avesso = false): void {
  const p: number[] = [], ix: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...f(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(...(avesso ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  o.geo(g, M4.clone(), true);
}
/** Florzinhas e capim bem na frente da cena: enchem o gramado de baixo sem tapar nada. */
export function jardim(o: Obra): void {
  const lugares: [number, number][] = [[-1.45, 0.1], [-0.95, 0.75], [-1.75, 0.85], [1.5, 0.05], [1.05, 0.7], [1.75, 0.8], [-0.3, 1.05], [0.4, 0.95], [-1.3, 1.35], [1.35, 1.35], [0.02, 1.5]];
  lugares.forEach(([x, z], i) => o.em(x, 0, z, () => {
    for (let k = 0; k < 9; k++) { const a = o.s(0, 6.3), r = o.s(0.01, 0.09), h = o.s(0.1, 0.2); o.cor(o.um([0x5f9a34, 0x71ad3e, 0x4f8a2f]), 0.95, 'palha', 0, 0, 0.5).tubo(0.002, 0.013, h, Math.cos(a) * r, 0, Math.sin(a) * r, Math.sin(a) * 0.4, 0, Math.cos(a) * -0.4, 5); }
    for (let k = 0; k < 2 + (i % 2); k++) {
      const [a, h, c] = [k * 2.3 + i, o.s(0.17, 0.27), [0xfff8ec, 0xf7a8bd, 0xffd45c, 0xb9a2ec][(i + k) % 4]], [fx, fz] = [Math.cos(a) * 0.12, Math.sin(a) * 0.1];
      o.cor(0x5f9a34, 0.9, 'liso', 0, 0, 0.5).tubo(0.008, 0.011, h, fx, 0, fz, 0, 0, 0, 6);
      o.em(fx, h, fz, () => { for (let q = 0; q < 6; q++) o.cor(c, 0.8, 'liso', 0.05, 0, 0.5).bola(0.034, Math.cos(q * 1.047) * 0.042, 0, Math.sin(q * 1.047) * 0.042, 1.25, 0.4, 0.8, 0, -q * 1.047, 0, 8); o.cor(c === 0xffd45c ? 0xe8963a : 0xffc93c, 0.8, 'liso', 0.05, 0, 0.5).bola(0.028, 0, 0.012, 0, 1, 0.7, 1, 0, 0, 0, 10); }, a, 1.15, 0.45);
    }
  }));
}
const MADEIRA = [0xa9713f, 0x9c6536, 0xb47c48];

/** Casco de barco: as pontas sobem, com as tábuas marcadas. `c` comprimento, `a` altura, `w` meia largura. */
export function casco(o: Obra, c: number, a: number, w: number, cor = 0xa56c3b): { borda: (u: number) => number; largo: (u: number) => number } {
  const largo = (u: number) => w * Math.max(0, 1 - Math.abs(u) ** 2.8) ** 0.62;
  const borda = (u: number) => a * (1 + 0.3 * Math.abs(u) ** 2.4);
  const ponto = (u: number, v: number, l: number): P3 => { const k = a * 0.6 * Math.abs(u) ** 3; return [(u * c * (0.82 + 0.18 * v)) / 2, k + (borda(u) - k) * v, l * largo(u) * Math.sin((v * Math.PI) / 2) ** 0.55]; };
  for (const l of [1, -1]) {
    // cada tábua tem um tom
    for (let t = 0; t < 6; t++) { o.cor(cor, 0.9, 'madeira').varia(0.1); pano3D(o, 36, 2, (u, v) => ponto(u * 2 - 1, (t + v) / 6, l), l < 0); }
    for (let t = 1; t < 6; t++) o.cor(0x6d4323, 0.95, 'madeira').fio(Array.from({ length: 21 }, (_, i) => { const [x, y, z] = ponto(i / 10 - 1, t / 6, l); return [x, y, z + l * 0.004] as P3; }), 0.009, 44);
    o.cor(0x7d4f2b, 0.85, 'madeira').fio(Array.from({ length: 21 }, (_, i) => ponto(i / 10 - 1, 1, l)), 0.042, 48);
  }
  // convés
  o.cor(0xc49357, 0.9, 'madeira');
  pano3D(o, 30, 2, (u, v) => { const q = u * 2 - 1; return [(q * c * 0.97) / 2, borda(q) * 0.86, (1 - v * 2) * largo(q) * 0.95]; });
  return { borda, largo };
}
/** A arca de Noé, de lado, com a casinha em cima. A porta fica em outra peça para abrir. */
export const ARCA = { c: 3.5, a: 0.98, w: 0.78, porta: [0, 0.26, 0.76] as P3, conves: 0.86 };
export function arca(o: Obra): void {
  casco(o, ARCA.c, ARCA.a, ARCA.w);
  // vão da porta
  const [px, py, pz] = ARCA.porta;
  o.cor(0x3a2314, 1).cubo(0.6, 0.62, 0.1, px, py, pz - 0.09, 0, 0, 0, 0.02);
  for (const l of [-1, 1]) o.cor(0x7d4f2b, 0.9, 'madeira').cubo(0.08, 0.7, 0.13, px + l * 0.33, py - 0.03, pz - 0.04);
  o.cor(0x7d4f2b, 0.9, 'madeira').cubo(0.78, 0.09, 0.14, px, py + 0.63, pz - 0.04);
  // casinha
  const y = 0.8;
  for (let i = 0; i < 12; i++) o.cor(o.um(MADEIRA), 0.9, 'madeira').varia(0.08).cubo(0.172, 0.6, 0.66, -0.935 + i * 0.17, y, -0.12, 0, 0, 0, 0.012);
  for (const x of [-0.7, -0.23, 0.23, 0.7]) { o.cor(0x3a2314, 1).bola(0.115, x, y + 0.36, 0.2, 1, 1, 0.24, 0, 0, 0, 18); o.cor(0x7d4f2b, 0.85, 'madeira').aro(0.125, 0.024, x, y + 0.36, 0.222); }
  // telhado de tabuinhas, dos dois lados
  for (const l of [1, -1]) for (let f = 0; f < 4; f++) for (let i = 0; i < 13; i++) {
    const k = f / 3.6;
    o.cor(o.um([0xa04c34, 0xb0573c, 0x93452f]), 0.95, 'madeira').varia(0.1).cubo(0.18, 0.035, 0.2, -1.05 + i * 0.175 + (f % 2) * 0.05, y + 0.6 + 0.36 * (1 - k) + f * 0.004, -0.12 + l * (0.07 + k * 0.42), l * 0.72, 0, 0, 0.012);
  }
  o.cor(0x7a3a28, 0.9, 'madeira').capsula(0.045, 2.2, 0, y + 1.02, -0.12, 0, 0, Math.PI / 2);
}
/** A porta que vira rampa (o eixo é na soleira). */
export function rampa(o: Obra): void {
  for (let i = 0; i < 4; i++) o.cor(o.um(MADEIRA), 0.9, 'madeira').varia(0.1).cubo(0.148, 0.045, 0.98, -0.225 + i * 0.15, -0.02, 0.49, 0, 0, 0, 0.012);
  for (let i = 0; i < 5; i++) o.cor(0x7d4f2b, 0.9, 'madeira').cubo(0.6, 0.03, 0.04, 0, 0.02, 0.12 + i * 0.19, 0, 0, 0, 0.01);
}
/** Lenço de quem mora no deserto (origem no alto da cabeça, como os chapéus). */
export const lenco = (cor: number, fita: number) => (o: Obra): void => {
  o.cor(cor, 0.95, 'pano').torno([[0.545, -0.1], [0.55, 0.02], [0.5, 0.19], [0.38, 0.33], [0.2, 0.42], [0, 0.45]], 0, -0.33, -0.08, 32, 1, -0.2).cor(fita, 0.9, 'pano').aro(0.552, 0.032, 0, -0.27, -0.05, Math.PI / 2 - 0.2);
  o.cor(cor, 0.95, 'pano').bola(0.42, 0, -0.55, -0.34, 1.05, 1.0, 0.42, 0.2, 0, 0, 20);
};
/** Barquinho de pesca, com mastro e vela. */
export function barco(o: Obra): void {
  casco(o, 3.3, 0.62, 0.72, 0x9a6335);
  for (const x of [-0.75, 0.75]) o.cor(0xb98850, 0.9, 'madeira').cubo(0.22, 0.05, 1.1, x, 0.58, 0);
  o.cor(0x7d4f2b, 0.9, 'madeira').tubo(0.045, 0.06, 2.5, 0, 0.3, -0.18).barra([-0.95, 2.35, -0.18], [0.95, 2.35, -0.18], 0.035);
}
export function vela(o: Obra): void {
  o.cor(0xf6ead2, 0.95, 'pano');
  const f = (u: number, v: number): P3 => [(u - 0.5) * 1.75, 2.33 - v * 1.35, -0.16 + Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.9) * 0.26];
  pano3D(o, 14, 10, f, true); pano3D(o, 14, 10, (u, v) => { const [x, y, z] = f(u, v); return [x, y, z - 0.012]; });
  for (const v of [0.33, 0.66]) o.cor(0xc9764c, 0.95, 'pano').fio(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = f(i / 8, v); return [x, y, z + 0.012] as P3; }), 0.016, 24);
}

const NUVEM: P3[] = [[0, 0, 0.5], [0.52, -0.08, 0.38], [-0.52, -0.06, 0.4], [0.26, 0.24, 0.36], [-0.24, 0.2, 0.33], [0.9, -0.18, 0.24], [-0.9, -0.17, 0.25]];
export const nuvem = (cor = 0xd3dbe6): THREE.Group => faz((o) => { for (const [x, y, r] of NUVEM) o.cor(cor, 1, 'liso', 0.22).bola(r, x, y, 0, 1, 0.86, 0.75, 0, 0, 0, 22); });

/** Pombinha branca que bate as asas; `ramo` põe a folhinha de oliveira no bico. */
export function pomba(ramo = false, cor = 0xffffff, barriga = 0xffffff): { g: THREE.Group; ramo: THREE.Group; bate(t: number, v: number): void } {
  const g = faz((o) => {
    o.cor(cor, 0.8, 'liso', 0.12).bola(0.17, 0, 0, 0, 0.82, 0.86, 1.35, -0.18, 0, 0, 24).bola(0.105, 0, 0.145, 0.17, 1, 1, 1, 0, 0, 0, 20).cor(barriga, 0.8, 'liso', 0.12).bola(0.1, 0, 0.06, 0.135, 0.9, 1.1, 1, 0, 0, 0, 18);
    for (let i = -2; i <= 2; i++) o.cor(cor === 0xffffff ? 0xf4f1ea : cor, 0.85, 'liso', 0.1).bola(0.05, i * 0.036, 0.0, -0.3, 0.7, 0.3, 2.5, 0.1, i * -0.16, 0, 12);
    o.cor(0xf0a24a, 0.5).tubo(0.002, 0.026, 0.075, 0, 0.13, 0.262, Math.PI / 2 + 0.15, 0, 0, 10);
    for (const l of [-1, 1]) o.cor(0x2a1a14, 0.15).bola(0.017, l * 0.07, 0.17, 0.235, 0.7, 1, 1, 0, 0, 0, 10).cor(0xffc2b8, 0.9).bola(0.02, l * 0.083, 0.13, 0.215, 0.4, 0.7, 1, 0, 0, 0, 8);
  });
  const asa = (l: number) => { const a = faz((o) => { for (let i = 0; i < 6; i++) o.cor(i > 3 && cor === 0xffffff ? 0xeeeae0 : cor, 0.85, 'liso', 0.1).varia(cor === 0xffffff ? 0 : 0.1).bola(0.08, l * (0.1 + i * 0.058), 0, -0.02 - i * 0.022, 1, 0.26, 1.75 - i * 0.12, 0, l * (0.18 + i * 0.12), 0, 14); }); a.position.set(l * 0.09, 0.06, 0.02); g.add(a); return a; };
  const [e, d] = [asa(1), asa(-1)];
  const r = faz((o) => raminho(o));
  r.position.set(0, 0.115, 0.31); r.visible = ramo; g.add(r);
  return { g, ramo: r, bate: (t, v) => { const a = Math.sin(t * v) * 0.75 + 0.15; e.rotation.z = a; d.rotation.z = -a; } };
}
export function raminho(o: Obra, t = 1): void {
  o.em(0, 0, 0, () => {
    o.cor(0x7a5a34, 0.9).fio([[-0.1, 0.01, 0], [0, 0, 0.01], [0.13, 0.03, 0.02]], 0.007, 12);
    for (const [x, y, rz] of [[-0.09, 0.03, 2.4], [0.03, 0.04, 1.0], [0.07, -0.02, -0.7], [0.14, 0.05, 0.5], [-0.03, -0.025, -2.2]]) o.cor(o.um([0x6f9a4c, 0x82ab5a]), 0.7).bola(0.045, x, y, 0.01, 1.1, 0.42, 0.2, 0, 0, rz, 10);
  }, 0, t);
}

/** Elmo de bronze com penacho (origem no alto da cabeça, como os chapéus). */
export function elmo(o: Obra): void {
  o.cor(0xb9803c, 0.38).torno([[0.52, -0.02], [0.53, 0.05], [0.5, 0.18], [0.4, 0.32], [0.21, 0.42], [0, 0.45]], 0, -0.3, -0.06, 34, 1, -0.24);
  o.cor(0x8f5d28, 0.42).aro(0.525, 0.034, 0, -0.29, -0.06, Math.PI / 2 - 0.24);
  for (let i = 0; i < 9; i++) { const a = -0.95 + (i / 8) * 1.9; o.cor(i % 2 ? 0xc6473c : 0xd75a4a, 0.95, 'palha').bola(0.085, 0, -0.3 + Math.cos(a) * 0.54, -0.1 + Math.sin(a) * -0.54, 0.62, 1.5, 0.8, -a, 0, 0, 12); }
}
export function escudo(o: Obra): void {
  o.cor(0xa56c3b, 0.85, 'madeira').bola(0.6, 0, 0, 0, 1, 1, 0.16, 0, 0, 0, 34).cor(0xb9803c, 0.4).aro(0.585, 0.045, 0, 0, 0.02).aro(0.32, 0.025, 0, 0, 0.082).bola(0.13, 0, 0, 0.09, 1, 1, 0.6, 0, 0, 0, 18);
}
/** A funda aberta: duas cordinhas e o couro com a pedra. */
export function funda(o: Obra): void {
  for (const l of [-1, 1]) o.cor(0x8a5a34, 0.9).fio([[0, 0, 0], [0.05 * l, -0.25, 0], [0.075 * l, -0.52, 0]], 0.014, 14);
  o.cor(0x6f4526, 0.9).bola(0.12, 0, -0.57, 0, 1, 0.5, 0.85, 0, 0, 0, 16).cor(0xb9b3a8, 0.7, 'pedra').bola(0.075, 0, -0.53, 0, 1, 0.9, 1, 0, 0, 0, 14);
}
export const pedrinha = (o: Obra, i = 0): void => { o.cor([0xb9b3a8, 0xc7b69b, 0xa7afb5, 0xd0c4b0, 0xb2a294][i % 5], 0.42, 'liso').bola(0.12, 0, 0.07, 0, 1.15, 0.72, 0.95, 0, i, 0, 20); };
/** Bolsinha de pastor. */
export function alforje(o: Obra): void {
  o.cor(0x9a6335, 0.9, 'pano').bola(0.24, 0, 0.2, 0, 1.1, 0.95, 0.55, 0, 0, 0, 22).cor(0x7d4a26, 0.9, 'pano').bola(0.235, 0, 0.27, 0.03, 1.08, 0.6, 0.56, 0, 0, 0, 22).cor(0xe0b45a, 0.4).bola(0.032, 0, 0.17, 0.16, 1, 1, 0.6, 0, 0, 0, 10);
  o.cor(0x7d4a26, 0.9).fio([[-0.2, 0.32, 0], [-0.12, 0.55, 0], [0.12, 0.55, 0], [0.2, 0.32, 0]], 0.018, 20);
}

/** Pãozinho de cevada. */
export function pao(o: Obra, t = 1): void {
  o.em(0, 0, 0, () => {
    o.cor(0xc88a45, 0.75, 'pedra').bola(0.2, 0, 0.095, 0, 1.12, 0.62, 0.95, 0, 0, 0, 24).cor(0xdca660, 0.8, 'pedra').bola(0.185, 0, 0.13, 0, 1.0, 0.56, 0.82, 0, 0, 0, 22);
    for (const x of [-0.085, 0, 0.085]) o.cor(0xf3d6a0, 0.95).capsula(0.012, 0.13, x, 0.222 - Math.abs(x) * 0.25, 0.01, Math.PI / 2, 0, 0.35, 1, 1, 0.55);
  }, 0, t);
}
/** Peixinho assado, deitado. */
export function peixe(o: Obra, t = 1): void {
  o.em(0, 0, 0, () => {
    o.cor(0x7fa0ad, 0.42).bola(0.2, 0, 0.075, 0, 1.35, 0.36, 0.6, 0, 0, 0, 24).cor(0xe9dfc9, 0.5).bola(0.17, -0.01, 0.05, 0.03, 1.35, 0.3, 0.58, 0, 0, 0, 18);
    for (const l of [-1, 1]) o.cor(0x5f8492, 0.5).bola(0.075, -0.31, 0.075, l * 0.055, 1.2, 0.16, 0.6, 0, l * 0.7, 0, 12);
    o.cor(0x5f8492, 0.5).bola(0.06, 0.02, 0.1, -0.12, 1.4, 0.3, 0.6, 0, 0.3, 0, 12).cor(0xffffff, 0.3).bola(0.03, 0.175, 0.125, 0.045, 1, 0.6, 1, 0, 0, 0, 12).cor(0x20140f, 0.15).bola(0.016, 0.185, 0.138, 0.05, 1, 0.7, 1, 0, 0, 0, 10);
    for (let i = 0; i < 4; i++) o.cor(0x5f8492, 0.5).aro(0.055, 0.006, 0.07 - i * 0.075, 0.135 - i * 0.008, 0.02, Math.PI / 2 - 0.15, 0, 0, Math.PI, 10);
  }, 0, t);
}
/** Cestinho já cheio de pedaços de pão. */
export function cestoCheio(o: Obra, t = 1): void {
  o.em(0, 0, 0, () => {
    o.cor(0xc48a48, 0.95, 'palha').torno([[0, 0.01], [0.2, 0.01], [0.22, 0.04], [0.29, 0.26], [0.27, 0.26], [0.2, 0.06], [0, 0.06]], 0, 0, 0, 22).cor(0xa8713a, 0.95, 'palha').aro(0.285, 0.026, 0, 0.26, 0, Math.PI / 2).aro(0.25, 0.012, 0, 0.14, 0, Math.PI / 2);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.14 : 0; o.cor(o.um([0xdca660, 0xc88a45, 0xf0d09a]), 0.8, 'pedra').bola(0.09, Math.cos(a) * r, 0.29 + (i ? 0 : 0.05), Math.sin(a) * r, 1.1, 0.75, 0.95, 0, a, 0, 12); }
  }, 0, t);
}

/** Estrela de Belém, brilhando. */
export function belem(o: Obra, t = 0.3): void {
  o.cor(0xffd45c, 0.3, 'liso', 1).forma(estrela(8, 0.27, 2.1), 0.05, 0, 0, 0, 0, 0, 0, t, 0.016);
  o.halo(0, 0, -0.12, 0xffd070, t * 7.5, 0, 0.5).halo(0, 0, 0.12, 0xfff4cf, t * 1.7, 0, 0.45);
}
/** Céu cheio de estrelinhas que piscam (um desenho só). */
export function estrelinhas(o: Obra, n = 70, x = 9, y0 = 2.2, y1 = 11, z = -13): void { for (let i = 0; i < n; i++) o.halo(o.s(-x, x), o.s(y0, y1), z + o.s(-2, 2), o.um([0xffffff, 0xfff1c4, 0xcfe2ff]), o.s(0.18, 0.5), o.s(0.05, 1), 0.85); }

/** Lagoa ou mar: ondas macias que ficam altas ou calmas. */
export interface Mar { o: THREE.Mesh; onda: { value: number }; ceu: { value: THREE.Color }; cor: { value: THREE.Color }; altura(x: number, z: number): number }
export function mar(lado = 46): Mar {
  const u = { uT: tempo, onda: { value: 0.06 }, ceu: { value: new THREE.Color(0x9fd9f2) }, cor: { value: new THREE.Color(0x3f93bd) }, clara: { value: new THREE.Color(0x7cc3d9) } };
  const g = new THREE.PlaneGeometry(lado, lado, 60, 60);
  g.rotateX(-Math.PI / 2);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true,
    vertexShader: `uniform float uT, onda; varying vec3 vP; varying float vH;
      void main() { vec3 p = position; vec4 w = modelMatrix * vec4(p, 1.);
        vH = sin(w.x * 1.15 + uT * 1.1) * .5 + sin(w.z * 1.7 - uT * .9 + w.x * .6) * .5;
        w.y += vH * onda; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, onda; uniform vec3 ceu, cor, clara; varying vec3 vP; varying float vH;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float r(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main() { vec2 p = vP.xz; float n = r(p * vec2(1.3, 2.6) + vec2(uT * .22, uT * .12)) * .6 + r(p * vec2(3.1, 6.) - uT * .3) * .4;
        vec3 c = mix(cor, clara, smoothstep(.35, .9, n * .7 + vH * .22 + .18));
        c = mix(c, vec3(1.), smoothstep(.74, .8, n) * .4);
        float longe = smoothstep(6., 24., length(vP - cameraPosition) - 6.);
        gl_FragColor = vec4(mix(c, ceu, longe), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  o.receiveShadow = false;
  return { o, onda: u.onda, ceu: u.ceu, cor: u.cor, altura: (x, z) => (Math.sin(x * 1.15 + tempo.value * 1.1) * 0.5 + Math.sin(z * 1.7 - tempo.value * 0.9 + x * 0.6) * 0.5) * u.onda.value };
}
/** Chuva mansinha: risquinhos claros caindo, tudo num desenho só. */
export function chuvinha(n = 190): { o: THREE.LineSegments; forca: { value: number } } {
  const p: number[] = [], f: number[] = [];
  for (let i = 0; i < n; i++) { const [x, z, s] = [(Math.random() - 0.5) * 7, Math.random() * 6 - 4, Math.random()]; p.push(x, 0, z, x, 1, z); f.push(s, s); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('f', new THREE.Float32BufferAttribute(f, 1));
  const forca = { value: 1 };
  const o = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: tempo, forca },
    vertexShader: 'attribute float f; uniform float uT; varying float vF; void main() { vF = f; vec3 p = position; float y = 7. - fract(uT * (.62 + f * .25) + f * 7.) * 7.6; p.x += y * .06; p.y = y + position.y * .26; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform float forca; varying float vF; void main() { if (vF > forca) discard; gl_FragColor = vec4(1., 1., 1., .62); }',
  }));
  o.frustumCulled = false; o.raycast = () => {};
  return { o, forca };
}

/** A árvore do fruto do Espírito. */
const COPAS: [number, number, number, number][] = [[0, 2.1, -0.15, 0.95], [-0.72, 1.75, -0.05, 0.68], [0.74, 1.82, -0.05, 0.68], [-0.42, 2.48, -0.05, 0.62], [0.45, 2.55, -0.08, 0.62], [0, 2.86, -0.1, 0.5]];
/** Até onde a folhagem vem para a frente nesse ponto; sem folha atrás devolve null, e ali não pode nascer fruto. */
export function folhagem(x: number, y: number): number | null {
  let z: number | null = null;
  for (const [cx, cy, cz, r] of COPAS) { const k = 1 - ((x - cx) / r) ** 2 - ((y - cy) / (r * 0.86)) ** 2; if (k > 0) z = Math.max(z ?? -9, cz + r * 0.82 * Math.sqrt(k)); }
  return z;
}
/** Onde cada fruto fica: a criança vê todos, e cada um encosta na folhagem (nenhum solto no ar). */
export const GALHOS: P3[] = ([[-0.98, 1.72], [-0.5, 2.6], [0.52, 2.64], [1.0, 1.8], [0.02, 2.22], [-0.56, 1.42], [0.56, 1.48], [0, 2.98], [-0.04, 1.66]] as const).map(([x, y]) => [x, y, (folhagem(x, y) ?? 0) + 0.07]);
export function arvoreFruto(o: Obra): void {
  o.cor(0x8a5a34, 0.95, 'madeira');
  o.barra([0, 0, 0], [0.03, 0.7, 0], 0.21, 0.15, 14).barra([0.03, 0.66, 0], [-0.6, 1.5, 0.05], 0.12, 0.07).barra([0.03, 0.66, 0], [0.62, 1.55, 0.05], 0.12, 0.07).barra([0.03, 0.66, 0], [0.02, 1.9, 0], 0.13, 0.07);
  for (const [x, z] of [[0.24, 0.12], [-0.24, 0.1], [0.05, 0.26], [-0.1, -0.2]] as const) o.barra([0, 0.16, 0], [x * 1.25, -0.02, z * 1.25], 0.1, 0.045);
  for (const [x, y, z, r] of COPAS) o.cor(o.um([0x5b9a45, 0x67a84e]), 0.95).varia(0.05).bola(r, x, y, z, 1, 0.86, 0.82, 0, 0, 0, 26);
  // folhinhas por cima, para não parecer bola; nenhuma na frente de um fruto
  for (const [x, y, z, r] of COPAS) for (let i = 0; i < 92; i++) {
    const a = o.s(0, 6.283), v = o.s(-0.62, 1), q = Math.sqrt(1 - v * v);
    const n: P3 = [Math.cos(a) * q, v, Math.abs(Math.sin(a)) * q], [fx, fy] = [x + n[0] * r, y + n[1] * r * 0.88];
    if (GALHOS.some(([gx, gy]) => Math.hypot(fx - gx, fy - gy) < 0.21)) continue;
    o.cor(o.um([0x6fb353, 0x82c061, 0x579642, 0x93cb6e]), 0.85).bola(0.085, fx, fy, z + n[2] * r * 0.84, 1, 0.3, 0.62, o.s(-1, 1), a, o.s(-1, 1), 7);
  }
}
/** Cada fruto do Espírito tem a sua fruta: assim ninguém confunde um com o outro. O zero é o meio da fruta. */
const FRUTA: Record<string, (o: Obra) => number> = {
  amor: (o) => { o.cor(0xd8453c, 0.36).bola(0.115, -0.062, 0.02, 0, 1, 1.12, 1, 0, 0, 0.2, 20).bola(0.115, 0.062, 0.02, 0, 1, 1.12, 1, 0, 0, -0.2, 20).bola(0.13, 0, -0.045, 0, 1, 1, 0.95, 0, 0, 0, 20).cor(0xf6b09a, 0.4).bola(0.032, -0.085, 0.065, 0.085, 0.8, 1.4, 0.4, 0, 0, -0.3, 10); return 0.1; },
  alegria: (o) => { o.cor(0xf0a02c, 0.62).varia(0.03).bola(0.165, 0, 0, 0, 1, 0.94, 1, 0, 0, 0, 24).cor(0xdd8a1e, 0.8); for (let i = 0; i < 26; i++) { const a = i * 2.4, v = -0.7 + (i / 26) * 1.4, q = Math.sqrt(1 - v * v); o.bola(0.008, Math.cos(a) * q * 0.163, v * 0.154, Math.sin(a) * q * 0.163, 1, 1, 1, 0, 0, 0, 5); } return 0.14; },
  paz: (o) => { for (const [x, y, z] of [[-0.085, 0.03, 0], [0.085, 0.045, 0.01], [0, -0.07, 0.05]] as const) { o.cor(0x5b86c4, 0.6).varia(0.03).bola(0.1, x, y, z, 1, 0.95, 1, 0, 0, 0, 18).cor(0x3f5f96, 0.8); for (let i = 0; i < 5; i++) { const a = i * 1.257; o.bola(0.016, x + Math.cos(a) * 0.028, y + Math.sin(a) * 0.028, z + 0.094, 1, 1, 0.5, 0, 0, 0, 6); } } return 0.11; },
  paciencia: (o) => { for (const [n, y, r] of [[5, 0.09, 0.1], [6, 0.02, 0.11], [5, -0.055, 0.085], [3, -0.125, 0.05], [1, -0.185, 0]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + y * 9; o.cor(0x8d63bd, 0.38).varia(0.06).bola(0.056, Math.cos(a) * r, y, Math.sin(a) * r + 0.01, 1, 1, 1, 0, 0, 0, 12); } return 0.12; },
  gentileza: (o) => { o.cor(0xf3a08c, 0.85).bola(0.155, 0, 0, 0, 1, 0.98, 1, 0, 0, 0, 22).cor(0xe9738a, 0.85).bola(0.13, 0.045, 0.02, 0.045, 0.95, 0.95, 0.9, 0, 0, 0, 20).cor(0xd86a78, 0.9).fio([[-0.02, 0.145, 0.02], [-0.045, 0.07, 0.135], [-0.045, -0.03, 0.15], [-0.025, -0.12, 0.09]], 0.007, 14); return 0.13; },
  bondade: (o) => { o.cor(0xe8703a, 0.4).torno([[0.001, -0.13], [0.07, -0.12], [0.115, -0.05], [0.125, 0.03], [0.09, 0.12], [0.03, 0.15], [0.001, 0.15]], 0, 0.02, 0, 24).cor(0xf4b04a, 0.45).bola(0.07, -0.04, 0.09, 0.055, 1, 0.8, 0.6, 0, 0, 0.3, 14).cor(0x7c5a3c, 0.6).bola(0.052, 0.025, -0.145, 0.015, 1.3, 0.75, 0.8, 0, 0, 0.35, 14); return 0.15; },
  fe: (o) => { o.cor(0xe9c84e, 0.5).varia(0.02).torno([[0.001, -0.16], [0.07, -0.155], [0.135, -0.09], [0.14, -0.03], [0.095, 0.05], [0.062, 0.11], [0.045, 0.155], [0.001, 0.165]], 0, 0, 0, 26).cor(0xf7e7a0, 0.5).bola(0.03, -0.075, -0.03, 0.1, 0.8, 1.7, 0.4, 0, 0, -0.15, 10); return 0.15; },
  mansidao: (o) => { o.cor(0x8fc06a, 0.4).bola(0.15, 0, 0, 0, 1.05, 0.95, 1.05, 0, 0, 0, 22).cor(0xc6e09a, 0.45).bola(0.035, -0.065, 0.055, 0.115, 0.8, 1.4, 0.4, 0, 0, -0.3, 10).cor(0x6fa04e, 0.6).bola(0.05, 0, 0.128, 0, 1, 0.3, 1, 0, 0, 0, 12); return 0.12; },
  dominio: (o) => { o.cor(0x5d4a94, 0.42).bola(0.135, 0, 0, 0, 1, 1.18, 1, 0, 0, 0, 22).cor(0x9a8acb, 0.5).bola(0.032, -0.055, 0.06, 0.105, 0.8, 1.6, 0.4, 0, 0, -0.2, 10).cor(0x4a3a7c, 0.7).fio([[0.01, 0.155, 0.02], [0.035, 0.08, 0.125], [0.035, -0.04, 0.135], [0.015, -0.14, 0.06]], 0.007, 14); return 0.14; },
};
/** A fruta com cabinho e folha, um pouco maior que as folhas da árvore. */
export const fruto = (id: string): THREE.Group => faz((o) => {
  const y = FRUTA[id](o);
  o.cor(0x6f4526, 0.9).barra([0, y - 0.01, 0], [0.015, y + 0.09, 0], 0.013).cor(0x7cb858, 0.75).bola(0.065, 0.075, y + 0.055, 0.01, 1.15, 0.25, 0.55, 0.3, 0, 0.35, 12);
});
/** Botãozinho de flor onde o fruto ainda vai nascer. */
export const botao = (): THREE.Group => faz((o) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; o.cor(0xffe9ef, 0.8).bola(0.05, Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0, 1, 1, 0.4, 0, 0, 0, 10); } o.cor(0xf2c14a, 0.8).bola(0.034, 0, 0, 0.02, 1, 1, 0.7, 0, 0, 0, 10); });
/** Sicômoro do Zaqueu: tronco com degraus de galho. */
export function figueira(o: Obra): void {
  o.cor(0x94653c, 0.95, 'madeira').barra([0, 0, 0], [0, 2.3, 0], 0.27, 0.18, 14);
  for (const [x, z] of [[0.3, 0.15], [-0.3, 0.12], [0.06, 0.32]] as const) o.barra([0, 0.2, 0], [x * 1.3, -0.02, z * 1.3], 0.12, 0.05);
  for (const [y, l] of [[0.62, 1], [1.15, -1], [1.68, 1]] as const) o.cor(0x94653c, 0.95, 'madeira').barra([0, y - 0.06, 0.05], [l * 0.62, y + 0.12, 0.2], 0.1, 0.065);
  const copas: [number, number, number, number][] = [[0, 3.05, -0.35, 1.0], [-0.85, 2.85, -0.3, 0.72], [0.88, 2.9, -0.3, 0.72], [0, 3.7, -0.35, 0.72]];
  for (const [x, y, z, r] of copas) { o.cor(0x5b9a45, 0.95).bola(r, x, y, z, 1, 0.8, 0.8, 0, 0, 0, 24); for (let i = 0; i < 64; i++) { const a = o.s(0, 6.283), v = o.s(-0.8, 1), q = Math.sqrt(1 - v * v); o.cor(o.um([0x6fb353, 0x82c061, 0x579642]), 0.85).bola(0.12, x + Math.cos(a) * q * r, y + v * r * 0.82, z + Math.abs(Math.sin(a)) * q * r * 0.82, 1, 0.3, 0.7, o.s(-1, 1), a, o.s(-1, 1), 7); } }
}
/** Cajado de pastor. */
export function cajado(o: Obra): void { o.cor(0x8a5a34, 0.9, 'madeira').barra([0, 0, 0], [0, 1.5, 0], 0.045, 0.038).fio([[0, 1.48, 0], [0.01, 1.66, 0], [0.13, 1.76, 0], [0.24, 1.66, 0], [0.22, 1.54, 0]], 0.036, 24); }
/** Parede de água, com peixinhos: uma onda alta e parada, de crista virada para o caminho. `l`: para que lado ela cresce. */
export function muroAgua(o: Obra, l: number, F = 8.6): void {
  const meio = 1.7 - F / 2, s = new THREE.Shape();
  s.moveTo(l * 0.02, 0);
  s.bezierCurveTo(l * 0.36, 0.35, l * 0.52, 1.02, l * 0.2, 1.3);
  s.bezierCurveTo(l * 0.08, 1.42, l * -0.12, 1.36, l * -0.2, 1.16);
  s.bezierCurveTo(l * -0.24, 1.52, l * 0.02, 1.82, l * 0.36, 1.8);
  s.bezierCurveTo(l * 0.84, 1.76, l * 1.02, 0.9, l * 1.2, 0);
  s.closePath();
  o.cor(0x55abd2, 0.2, 'liso', 0.14).varia(0.03).forma(s, F, 0, 0, meio, 0, 0, 0, 1, 0.03, 16);
  // na frente, as linhas que toda onda de desenho tem; por dentro, riscos de luz ao longo da água
  for (const [k, c] of [[0.2, 0x8fd0e8], [0.42, 0x3f93bd], [0.64, 0x8fd0e8]]) o.cor(c, 0.25, 'liso', 0.16).fio([[l * (0.24 + k), 0.06, 1.74], [l * (0.56 + k * 0.5), 0.75, 1.75], [l * (0.46 + k * 0.34), 1.3 + k * 0.12, 1.75], [l * (0.16 + k * 0.3), 1.5 + k * 0.18, 1.74]], 0.022, 18);
  for (let i = 0; i < 12; i++) { const h = 0.2 + (i % 4) * 0.27 + o.s(-0.05, 0.05), x = 0.05 + Math.sin(Math.min(1, h / 1.2) * 2.3) * 0.3, z = 1.2 - Math.floor(i / 4) * Math.min(2.7, (F - 1.7) / 2) + o.s(-0.4, 0.4); o.cor(o.um([0xa9ddf0, 0x8fd0e8, 0xc9ecf7]), 0.2, 'liso', 0.25).fio([[l * x, h, z], [l * (x + 0.01), h + 0.05, z - 0.6], [l * x, h, z - 1.3]], 0.018, 10); }
  for (let i = 0; i < 44; i++) { const z = 1.72 - (i / 43) * F; o.cor(o.um([0xffffff, 0xf2fafc]), 0.7, 'liso', 0.22).bola(0.12 + o.s(0, 0.05), l * (-0.17 + o.s(-0.03, 0.04)), 1.2 + o.s(-0.05, 0.05), z, 1, 0.9, 1.15, 0, 0, 0, 12).bola(0.11 + o.s(0, 0.04), l * (0.02 + o.s(-0.06, 0.06)), 1.66 + o.s(-0.04, 0.05), z, 1.35, 0.75, 1.15, 0, 0, 0, 12); }
  for (let i = 0; i < F / 0.34; i++) o.cor(0xffffff, 0.8, 'liso', 0.15).bola(0.09, l * 0.02, 0.02, 1.7 - i * 0.34, 1.2, 0.4, 1.7, 0, 0, 0, 10);
  for (let i = 0; i < Math.min(6, F - 1); i++) o.em(l * 0.3, 0.42 + (i % 3) * 0.22, 0.9 - i * 1.0, () => { o.cor([0xf0a24a, 0xe88a78, 0xf2cf5a][i % 3], 0.4, 'liso', 0.15).bola(0.12, 0, 0, 0, 0.6, 0.75, 1.25, 0, 0, 0, 14).bola(0.07, 0, 0, -0.17, 0.3, 1.1, 0.8, 0, 0, 0, 10).cor(0x20140f, 0.2).bola(0.02, l * -0.065, 0.025, 0.08, 1, 1, 1, 0, 0, 0, 8); });
}
