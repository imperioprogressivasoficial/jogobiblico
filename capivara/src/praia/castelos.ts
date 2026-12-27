/** Os modelos do castelo de areia. Cada um tem quatro partes (uma para cada balde virado), um acabamento que aparece no meio e seis lugares de enfeite. */
import * as THREE from 'three';
import type { Obra } from '../festas/obra';
import { AREIA, BALDE, torre } from './pecas';

export type P4 = [number, number, number, number];
export interface Modelo {
  id: string; nome: string;
  /** Onde o balde vira em cada parte: [x, y, z, tamanho]. */
  baldes: P4[];
  /** A parte que aparece debaixo do balde, com o zero no lugar dele. */
  parte(o: Obra, i: number): void;
  /** Aparece depois da segunda parte, com o zero no meio do castelo. */
  muro(o: Obra): void;
  lugares: P4[];
}
const ESCURA = 0xa57c49, FUNDA = 0x9b7342;
const areia = (o: Obra) => o.cor(AREIA, 1, 'pedra');
const { r1, alto: H } = BALDE;

/** Muro com ameias e portão, do castelo clássico. */
function murinho(o: Obra): void {
  areia(o).cubo(0.72, 0.2, 0.15, 0, 0.05, 0.3, 0, 0, 0, 0.03);
  for (let i = 0; i < 5; i++) o.varia(0.03).cubo(0.09, 0.07, 0.15, -0.28 + i * 0.14, 0.24, 0.3, 0, 0, 0, 0.012);
  o.cor(FUNDA, 1, 'pedra').cubo(0.17, 0.13, 0.03, 0, 0.06, 0.375, 0, 0, 0, 0.012).tubo(0.085, 0.085, 0.03, 0, 0.19, 0.375, Math.PI / 2, 0, 0, 20);
  for (const s of [-1, 1]) areia(o).cubo(0.13, 0.17, 0.42, 0.42 * s, 0.05, 0.04, 0, 0.75 * s, 0, 0.03);
}
/** Torre com telhado de casquinha. */
function pontuda(o: Obra, s: number): void {
  torre(o, s, false);
  areia(o).varia(0.04).torno([[(r1 + 0.1) * s, (H - 0.02) * s], [(r1 + 0.085) * s, (H + 0.02) * s], [0.03 * s, (H + 0.46) * s], [0.001, (H + 0.47) * s]], 0, 0, 0, 28);
  for (let i = 1; i < 4; i++) o.cor(ESCURA, 1, 'pedra').aro((r1 + 0.09 - i * 0.05) * s, 0.008 * s, 0, (H + 0.01 + i * 0.103) * s, 0, Math.PI / 2, 0, 0, Math.PI * 2, 26);
}
const olho = (o: Obra, x: number, y: number, z: number, r = 0.03) => o.cor(0x2b2220, 0.35).bola(r, x, y, z, 1, 1.1, 0.7, 0, 0, 0, 12).cor(0xffffff, 0.3).bola(r * 0.3, x + r * 0.25, y + r * 0.4, z + r * 0.62, 1, 1, 0.6, 0, 0, 0, 8);
const sorriso = (o: Obra, x: number, y: number, z: number, l: number) => o.cor(0x7d5730, 1).fio([[x - l, y + l * 0.35, z - l * 0.25], [x - l * 0.5, y, z], [x, y - l * 0.12, z + l * 0.06], [x + l * 0.5, y, z], [x + l, y + l * 0.35, z - l * 0.25]], 0.011, 16);

export const MODELOS: Modelo[] = [
  {
    id: 'classico', nome: 'Castelo',
    baldes: [[-0.55, 0.05, 0.2, 1], [0.55, 0.05, 0.2, 1], [0, 0.1, -0.1, 1.18], [0, 0.1 + H * 1.18, -0.1, 0.76]],
    parte(o, i) { torre(o, this.baldes[i][3], i !== 2); },
    muro: murinho,
    lugares: [[0, 0.87, -0.1, 0.72], [-0.55, 0.46, 0.2, 0.8], [0.55, 0.46, 0.2, 0.8], [0, 0.29, 0.32, 0.8], [-0.27, 0.11, 0.58, 0.95], [0.27, 0.11, 0.58, 0.95]],
  },
  {
    id: 'torres', nome: 'Torres altas',
    baldes: [[-0.58, 0.05, 0.16, 0.86], [0.58, 0.05, 0.16, 0.86], [0, 0.09, -0.12, 1.16], [0, 0.05, 0.42, 0.62]],
    parte(o, i) {
      const s = this.baldes[i][3];
      if (i < 3) { pontuda(o, s); return; }
      // a casinha da frente, com a porta grande
      torre(o, s, false); areia(o).bola((r1 + 0.05) * s, 0, H * s, 0, 1, 0.8, 1, 0, 0, 0, 20);
    },
    muro(o) {
      for (const s of [-1, 1]) { areia(o).cubo(0.5, 0.19, 0.13, 0.33 * s, 0.05, 0.3, 0, 0.35 * s, 0, 0.03); for (let i = 0; i < 3; i++) o.varia(0.03).cubo(0.08, 0.06, 0.13, (0.19 + i * 0.135) * s, 0.23, 0.35 - i * 0.05, 0, 0.35 * s, 0, 0.012); }
      o.cor(0xc9a468, 1, 'pedra').cubo(0.2, 0.03, 0.3, 0, 0.03, 0.72, 0.1, 0, 0, 0.012);
    },
    lugares: [[0, 1.08, -0.12, 0.6], [-0.58, 0.8, 0.16, 0.56], [0.58, 0.8, 0.16, 0.56], [0, 0.4, 0.42, 0.6], [-0.36, 0.11, 0.6, 0.9], [0.36, 0.11, 0.6, 0.9]],
  },
  {
    id: 'piramide', nome: 'Pirâmide',
    baldes: [[0, 0.04, 0.02, 1.5], [0, 0.24, 0.02, 1.25], [0, 0.44, 0.02, 1], [0, 0.64, 0.02, 0.8]],
    parte(o, i) {
      if (i === 3) { areia(o).geo(new THREE.ConeGeometry(0.29, 0.34, 4, 1).rotateY(Math.PI / 4), new THREE.Matrix4().makeTranslation(0, 0.17, 0)); return; }
      const l = 1.36 - i * 0.4;
      areia(o).cubo(l, 0.2, l * 0.84, 0, 0, 0, 0, 0, 0, 0.022);
      // risquinhos das pedras
      for (let k = 0; k < 6 - i * 1.5; k++) o.cor(0xc39b5f, 1, 'pedra').cubo(0.012, 0.09, 0.012, -l / 2 + 0.12 + k * ((l - 0.24) / (5 - i * 1.5)), k % 2 ? 0.005 : 0.1, l * 0.42, 0, 0, 0, 0.004);
      o.cubo(l - 0.05, 0.01, 0.012, 0, 0.096, l * 0.42, 0, 0, 0, 0.004);
    },
    muro(o) { // a porta e a escadinha
      o.cor(FUNDA, 1, 'pedra').cubo(0.18, 0.17, 0.05, 0, 0.05, 0.585, 0, 0, 0, 0.02);
      for (const s of [-1, 1]) areia(o).cubo(0.07, 0.22, 0.1, 0.13 * s, 0.04, 0.6, 0, 0, 0, 0.018);
      areia(o).cubo(0.36, 0.07, 0.12, 0, 0.25, 0.6, 0, 0, 0, 0.018);
      for (let i = 0; i < 2; i++) areia(o).cubo(0.3, 0.05, 0.1, 0, 0.02 - i * 0.012, 0.68 + i * 0.09, 0, 0, 0, 0.015);
    },
    lugares: [[0, 0.98, 0.02, 0.6], [-0.38, 0.44, 0.3, 0.7], [0.38, 0.44, 0.3, 0.7], [0, 0.44, 0.36, 0.7], [-0.44, 0.11, 0.62, 0.9], [0.44, 0.11, 0.62, 0.9]],
  },
  {
    id: 'tartaruga', nome: 'Tartaruga',
    baldes: [[0, 0.06, -0.02, 1.4], [0, 0.05, 0.55, 0.8], [-0.52, 0.04, 0.32, 0.7], [0.52, 0.04, 0.32, 0.7]],
    parte(o, i) {
      if (i === 0) { // o casco, com as placas desenhadas
        areia(o).bola(0.52, 0, 0.03, 0, 1.06, 0.92, 0.94, 0, 0, 0, 30).cor(0xc8a062, 1, 'pedra').aro(0.52, 0.055, 0, 0.05, 0, Math.PI / 2, 0, 0, Math.PI * 2, 36, 1.06, 0.94);
        const placa = (a: number, b: number, r: number) => { const y = Math.sin(b), q = Math.cos(b); o.cor(0xb98d4f, 1, 'pedra').geo(new THREE.CylinderGeometry(r, r * 1.08, 0.03, 6), new THREE.Matrix4().compose(new THREE.Vector3(Math.sin(a) * q * 0.552, 0.03 + y * 0.48, Math.cos(a) * q * 0.49), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * q, y * 1.1, Math.cos(a) * q).normalize()), new THREE.Vector3(1, 1, 1))); };
        placa(0, Math.PI / 2, 0.15); for (let k = 0; k < 6; k++) placa((k / 6) * 6.283 + 0.52, 0.72, 0.125);
      } else if (i === 1) { // a cabeça
        areia(o).bola(0.2, 0, 0.17, 0.1, 1, 0.95, 1.05, 0, 0, 0, 24).capsula(0.11, 0.2, 0, 0.1, -0.08, 1.1);
        for (const s of [-1, 1]) olho(o, 0.085 * s, 0.22, 0.285, 0.032);
        sorriso(o, 0, 0.12, 0.31, 0.075);
      } else { // nadadeira da frente e a patinha de trás
        const s = i === 2 ? -1 : 1;
        areia(o).bola(0.24, 0.1 * s, 0.05, 0.1, 1.25, 0.32, 0.6, 0, -0.6 * s, 0, 18).bola(0.15, 0.02 * s, 0.04, -0.66, 1, 0.42, 0.85, 0, 0.6 * s, 0, 14);
        for (let k = 0; k < 3; k++) o.cor(0xc39b5f, 1, 'pedra').bola(0.03, (0.06 + k * 0.09) * s, 0.12 - k * 0.012, 0.09 + k * 0.05, 1, 0.4, 1, 0, 0, 0, 8);
      }
    },
    muro(o) { areia(o); for (let k = 0; k < 3; k++) o.varia(0.03).bola(0.075, -0.72 + k * 0.1, 0.05 + (k === 1 ? 0.05 : 0), 0.66 + (k % 2) * 0.05, 1, 1.12, 1, 0, 0, 0, 14); o.cor(0xc39b5f, 1, 'pedra').aro(0.14, 0.035, -0.62, 0.03, 0.68, Math.PI / 2, 0, 0, Math.PI * 2, 20, 1.2, 1); }, // o ninho com os ovinhos
    lugares: [[0, 0.56, -0.02, 0.72], [-0.33, 0.4, 0.22, 0.6], [0.33, 0.4, 0.22, 0.6], [0.72, 0.09, 0.62, 0.85], [-0.28, 0.1, 0.8, 0.8], [0.3, 0.1, 0.84, 0.8]],
  },
  {
    id: 'peixao', nome: 'Peixão',
    baldes: [[0.16, 0.05, 0.06, 1.45], [-0.62, 0.05, -0.02, 0.86], [0.12, 0.04, 0.5, 0.62], [0.24, 0.56, 0.02, 0.5]],
    parte(o, i) {
      if (i === 0) { // o corpo, a boca grande e o olho
        areia(o).bola(0.52, 0.04, 0.12, 0, 1.12, 0.9, 0.84, 0, 0, 0, 30).cor(0xe6cb97, 1, 'pedra').bola(0.5, 0.09, 0.02, 0.05, 1.06, 0.66, 0.84, 0, 0, 0, 26);
        olho(o, 0.3, 0.32, 0.36, 0.05); olho(o, -0.02, 0.33, 0.41, 0.05);
        o.cor(0x7d5730, 1).fio([[-0.2, 0.17, 0.42], [0.05, 0.08, 0.475], [0.3, 0.1, 0.42], [0.46, 0.2, 0.28]], 0.014, 20);
        for (let k = 0; k < 4; k++) o.cor(0xc9a468, 1, 'pedra').fio([[-0.1 + k * 0.13, 0.03, 0.46 - k * 0.02], [-0.08 + k * 0.13, -0.06, 0.45 - k * 0.02]], 0.009, 6);
      } else if (i === 1) { // o rabo levantado
        areia(o).capsula(0.17, 0.34, 0.2, 0.13, 0.02, 0, 0, 1.15).capsula(0.11, 0.24, -0.02, 0.3, 0, 0, 0, 0.35);
        for (const s of [-1, 1]) areia(o).bola(0.2, -0.08 + 0.15 * s, 0.53, 0, 1, 0.42, 0.42, 0, 0, 0.55 * s, 16);
      } else if (i === 2) { // as nadadeiras
        areia(o).bola(0.2, -0.18, 0.07, 0.03, 1.2, 0.4, 0.8, 0, 0.5, 0.25, 16).bola(0.2, 0.3, 0.07, -0.04, 1.2, 0.4, 0.8, 0, -0.5, -0.25, 16);
      } else { // o esguicho
        for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283; o.cor(0x8ccfe0, 0.25).fio([[0, 0, 0], [Math.cos(a) * 0.05, 0.2, Math.sin(a) * 0.05], [Math.cos(a) * 0.17, 0.27, Math.sin(a) * 0.17], [Math.cos(a) * 0.23, 0.16, Math.sin(a) * 0.23]], 0.02, 14).bola(0.03, Math.cos(a) * 0.23, 0.13, Math.sin(a) * 0.23, 1, 1.2, 1, 0, 0, 0, 10); }
      }
    },
    muro(o) { for (let k = 0; k < 7; k++) o.cor(0xcfa765, 1, 'pedra').aro(0.12, 0.028, -0.72 + k * 0.24, 0.01, 0.62 + (k % 2) * 0.04, 0, 0, 0, Math.PI, 14); }, // as ondinhas
    lugares: [[-0.72, 0.62, -0.02, 0.5], [-0.42, 0.3, 0.2, 0.6], [0.62, 0.34, 0.2, 0.6], [0.74, 0.1, 0.5, 0.85], [-0.5, 0.1, 0.7, 0.85], [0.1, 0.1, 0.84, 0.85]],
  },
  {
    id: 'arca', nome: 'Arca de Noé',
    baldes: [[0, 0.04, 0.02, 1.4], [0, 0.42, 0, 1.05], [0, 0.72, 0, 0.8], [-0.46, 0.4, 0.06, 0.55]],
    parte(o, i) {
      if (i === 0) { // o casco do barco, com as tábuas riscadas
        const f = new THREE.Shape(); f.moveTo(-0.52, 0); f.lineTo(0.52, 0); f.quadraticCurveTo(0.72, 0.16, 0.84, 0.44); f.quadraticCurveTo(0.6, 0.37, 0, 0.37); f.quadraticCurveTo(-0.6, 0.37, -0.84, 0.44); f.quadraticCurveTo(-0.72, 0.16, -0.52, 0); f.closePath();
        areia(o).forma(f, 0.52, 0, 0, 0, 0, 0, 0, 1, 0.05, 14);
        for (let k = 0; k < 3; k++) o.cor(0xb58a4d, 1, 'pedra').cubo(1.12 + k * 0.17, 0.012, 0.012, 0, 0.08 + k * 0.1, 0.312, 0, 0, 0, 0.004);
        for (const x of [-0.36, -0.12, 0.12, 0.36]) o.cor(FUNDA, 1, 'pedra').tubo(0.045, 0.045, 0.02, x, 0.23, 0.31, Math.PI / 2, 0, 0, 16);
      } else if (i === 1) { // a casinha
        areia(o).cubo(0.74, 0.3, 0.4, 0, 0, 0, 0, 0, 0, 0.025).cor(FUNDA, 1, 'pedra').cubo(0.13, 0.19, 0.03, 0.02, 0, 0.195, 0, 0, 0, 0.02);
        for (const x of [-0.24, 0.26]) o.cubo(0.11, 0.1, 0.03, x, 0.12, 0.195, 0, 0, 0, 0.015);
      } else if (i === 2) { // o telhado
        const t = new THREE.Shape(); t.moveTo(-0.3, 0); t.lineTo(0.3, 0); t.lineTo(0, 0.26); t.closePath();
        areia(o).forma(t, 0.84, 0, 0, 0, 0, Math.PI / 2, 0, 1, 0.02, 4);
        for (let k = 0; k < 6; k++) o.cor(0xc39b5f, 1, 'pedra').cubo(0.012, 0.34, 0.012, -0.36 + k * 0.145, 0.0, 0.305, -0.86, 0, 0, 0.004);
      } else { // a girafa e o elefante espiando
        areia(o).capsula(0.05, 0.36, 0, 0.2, 0, 0, 0, 0.12).bola(0.085, -0.06, 0.44, 0.03, 1.2, 0.85, 0.85, 0, 0.5, 0, 14);
        for (const s of [-1, 1]) o.barra([-0.03 + 0.03 * s, 0.5, 0], [-0.03 + 0.04 * s, 0.58, 0], 0.011, 0.016, 7);
        olho(o, -0.05, 0.46, 0.1, 0.017);
        areia(o).bola(0.13, 0.9, 0.14, 0.05, 1, 0.95, 0.9, 0, 0, 0, 18).bola(0.1, 0.77, 0.16, 0.02, 0.9, 1.1, 0.3, 0, 0.4, 0, 14).bola(0.1, 1.03, 0.16, 0.02, 0.9, 1.1, 0.3, 0, -0.4, 0, 14).fio([[0.9, 0.12, 0.16], [0.9, 0.03, 0.24], [0.92, -0.05, 0.27], [0.97, -0.08, 0.3]], 0.03, 12);
        olho(o, 0.85, 0.19, 0.155, 0.017); olho(o, 0.96, 0.19, 0.155, 0.017);
      }
    },
    muro(o) { for (let k = 0; k < 8; k++) o.cor(0xcfa765, 1, 'pedra').aro(0.12, 0.028, -0.84 + k * 0.24, 0.01, 0.5 + (k % 2) * 0.05, 0, 0, 0, Math.PI, 14); },
    lugares: [[0, 0.96, 0, 0.6], [-0.74, 0.44, 0.02, 0.6], [0.74, 0.44, 0.02, 0.6], [-0.2, 0.1, 0.74, 0.85], [-0.62, 0.1, 0.66, 0.85], [0.42, 0.1, 0.72, 0.85]],
  },
];
/** O castelo pronto, sem enfeite: para a foto do botão. */
export function pronto(o: Obra, m: Modelo): void {
  areia(o).bola(1, 0, -0.03, 0.16, 1.02, 0.16, 0.66, 0, 0, 0, 30);
  m.baldes.forEach(([x, y, z], i) => o.em(x, y, z, () => m.parte(o, i)));
  m.muro(o);
}
