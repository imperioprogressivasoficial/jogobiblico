/** Sonhos de voar: ela vai sempre em frente e a criança leva com o dedo para qualquer lado. Bater só dá um tranquinho. */
import * as THREE from 'three';
import { coracao, economia, estrela, Obra, solta3D } from '../festas/obra';
import type { Dedo, Palco } from '../jogos/nucleo';
import { etiqueta, macio, mistura, um } from '../jogos/novos/base';
import { FILHOTES } from './bichinhos';
import { Sonho, sorteio, v3 } from './base';

type Lugar3 = 'heroi' | 'planetas' | 'fundo';
interface Tema3 { v: [number, number, number]; musica: string; passo: number; /** O cenário que passa (três pedaços diferentes). */ trecho(o: Obra, i: number): void; obst: ((o: Obra) => void)[]; raio: number; total: [number, number, number]; chao: number }
const nuvem = (o: Obra, x: number, y: number, z: number, t: number, cor = 0xffffff, luz = 0.1) => { o.cor(cor, 1, 'pano', luz); for (const [a, b, r] of [[0, 0, 0.42], [-0.46, -0.06, 0.3], [0.47, -0.05, 0.32], [-0.2, 0.2, 0.3], [0.24, 0.17, 0.27]]) o.bola(r * t, x + a * t, y + b * t, z, 1.1, 0.72, 0.8, 0, 0, 0, 12); };

/* ---------- a cidade vista de cima, no fim da tarde ---------- */
const PREDIO = [0xc9836b, 0x8f7fb8, 0xd9a873, 0x7f9cc4, 0xb8738c, 0x9c8f7c];
function predio(o: Obra, x: number, z: number, w: number, h: number, d: number, k: number): void {
  o.cor(PREDIO[k % 6], 0.9, 'pedra', 0.05).cubo(w, h, d, x, -3, z, 0, 0, 0, 0.05).cor(0xf0dcc4, 0.85, 'pedra', 0.05).cubo(w + 0.12, 0.13, d + 0.12, x, h - 3.02, z, 0, 0, 0, 0.03);
  if (k % 3 === 0) { o.cor(0x7a5a42, 0.9, 'madeira').tubo(0.3, 0.3, 0.5, x - w * 0.15, h - 2.9, z, 0, 0, 0, 14).cor(0x8a4a3a, 0.8).tubo(0.02, 0.36, 0.24, x - w * 0.15, h - 2.4, z, 0, 0, 0, 14); } else if (k % 3 === 1) { o.cor(0x5f9a4c, 0.95, 'palha'); for (const [a, b] of [[-0.25, 0.2], [0.2, -0.1], [0.05, 0.3]]) o.bola(0.24, x + a * w, h - 2.8, z + b * d, 1.2, 0.9, 1, 0, 0, 0, 10); } else o.cor(0xe9e4da, 0.6).cubo(0.4, 0.26, 0.34, x, h - 2.9, z, 0, 0.4, 0, 0.03);
  // janelas acesas na frente e do lado da rua
  const lado = x > 0 ? -1 : 1, nx = Math.max(2, Math.round(w / 0.62)), nz = Math.max(2, Math.round(d / 0.7)), ny = Math.floor((h - 0.5) / 0.72);
  for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++) { const on = (i * 7 + j * 5 + k * 3) % 5 > 1; o.cor(on ? 0xffd27a : 0x4a4a72, 0.4, 'liso', on ? 0.55 : 0).cubo(0.26, 0.36, 0.05, x + ((i + 0.5) / nx - 0.5) * w * 0.86, -2.6 + j * 0.72, z + d / 2, 0, 0, 0, 0.01); } for (let i = 0; i < nz; i++) { const on = (i * 3 + j * 7 + k) % 5 > 1; o.cor(on ? 0xffd27a : 0x4a4a72, 0.4, 'liso', on ? 0.55 : 0).cubo(0.05, 0.36, 0.28, x + lado * (w / 2), -2.6 + j * 0.72, z + ((i + 0.5) / nz - 0.5) * d * 0.86, 0, 0, 0, 0.01); } }
}
/* ---------- o fundo do mar ---------- */
function coral(o: Obra, x: number, z: number, t: number, cor: number, tipo: number): void {
  o.cor(cor, 0.85, 'pedra', 0.06);
  if (tipo === 0) for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 0.1 + (i % 3) * 0.12; o.barra([x, -2.3, z], [x + Math.cos(a) * r * 2.2 * t, -2.3 + (0.7 + (i % 3) * 0.28) * t, z + Math.sin(a) * r * 1.4 * t], 0.09 * t, 0.05 * t, 8).bola(0.075 * t, x + Math.cos(a) * r * 2.2 * t, -2.3 + (0.7 + (i % 3) * 0.28) * t, z + Math.sin(a) * r * 1.4 * t, 1, 1, 1, 0, 0, 0, 8); }
  else if (tipo === 1) { for (let i = 0; i < 5; i++) o.tubo(0.13 * t, 0.09 * t, (0.5 + (i % 3) * 0.3) * t, x + (i - 2) * 0.2 * t, -2.35, z + (i % 2) * 0.18 * t, 0, 0, 0, 12).aro(0.12 * t, 0.03 * t, x + (i - 2) * 0.2 * t, -2.35 + (0.5 + (i % 3) * 0.3) * t, z + (i % 2) * 0.18 * t, Math.PI / 2, 0, 0, 6.283, 14); }
  else o.bola(0.42 * t, x, -2.2, z, 1.2, 0.8, 1, 0, 0, 0, 16).bola(0.28 * t, x + 0.42 * t, -2.25, z + 0.15 * t, 1.1, 0.8, 1, 0, 0, 0, 12);
}
const alga = (o: Obra, x: number, z: number, h: number, cor: number) => { for (let i = 0; i < 4; i++) o.cor(cor, 0.85, 'liso', 0.04, 0, 0.5).fio([[x + i * 0.12, -2.45, z], [x + i * 0.12 + 0.1, -2.45 + h * 0.4, z], [x + i * 0.12 - 0.08, -2.45 + h * 0.72, z], [x + i * 0.12 + 0.05, -2.45 + h * (0.9 + (i % 2) * 0.15), z]], 0.035, 12); };
const peixe = (o: Obra, cor: number, faixa: number, x = 0, y = 0, z = 0, t = 1) => o.em(x, y, z, () => { o.cor(cor, 0.5, 'liso', 0.05).bola(0.2, 0, 0, 0, 1.35, 0.85, 0.5, 0, 0, 0, 16).cor(faixa, 0.5, 'liso', 0.05).bola(0.075, -0.32, 0.06, 0, 1, 1.3, 0.35, 0, 0, 0.7, 10).bola(0.075, -0.32, -0.06, 0, 1, 1.3, 0.35, 0, 0, -0.7, 10).bola(0.08, 0, 0.17, 0, 1.3, 0.8, 0.25, 0, 0, 0, 10).aro(0.17, 0.018, 0.02, 0, 0, 0, Math.PI / 2, 0, 6.283, 16).cor(0xffffff, 0.3).bola(0.045, 0.17, 0.04, 0.075, 1, 1, 0.6, 0, 0, 0, 8).cor(0x2b2422, 0.2).bola(0.024, 0.185, 0.04, 0.1, 1, 1, 0.6, 0, 0, 0, 8); }, 0, t);
/** O que alguém jogou no mar e ela recolhe. */
const LIXO: ((o: Obra) => void)[] = [
  (o) => o.cor(0x9fd6c4, 0.15, 'liso', 0.12).torno([[0.001, -0.3], [0.13, -0.3], [0.15, -0.26], [0.14, 0.05], [0.13, 0.12], [0.055, 0.24], [0.055, 0.3], [0.001, 0.3]], 0, 0, 0, 20).cor(0xe2574b, 0.5).tubo(0.065, 0.065, 0.07, 0, 0.29, 0, 0, 0, 0, 14).cor(0xf4ead0, 0.6).tubo(0.152, 0.152, 0.16, 0, -0.18, 0, 0, 0, 0, 20),
  (o) => o.cor(0xd3574a, 0.25).tubo(0.16, 0.16, 0.4, 0, -0.2, 0, 0, 0, 0, 22).cor(0xc9ced6, 0.2).tubo(0.13, 0.16, 0.04, 0, 0.2, 0, 0, 0, 0, 22).tubo(0.16, 0.13, 0.04, 0, -0.24, 0, 0, 0, 0, 22).cor(0xfff4e2, 0.4).aro(0.162, 0.02, 0, 0, 0, Math.PI / 2, 0, 0, 6.283, 22),
  (o) => o.cor(0xf6f3ee, 0.6, 'pano', 0.08).bola(0.25, 0, -0.06, 0, 1, 1.05, 0.7, 0, 0, 0, 14).bola(0.12, -0.12, 0.17, 0, 0.6, 1.5, 0.4, 0, 0, 0.3, 10).bola(0.12, 0.12, 0.17, 0, 0.6, 1.5, 0.4, 0, 0, -0.3, 10).cor(0x5aa9d6, 0.6).forma(coracao(), 0.01, 0, -0.07, 0.17, 0, 0, 0, 0.09, 0.004),
  (o) => o.cor(0x3a3d4c, 0.8).aro(0.2, 0.09, 0, 0, 0, 0.3, 0.4, 0, 6.283, 24).cor(0x565a6c, 0.8).aro(0.2, 0.05, 0.02, 0, 0.05, 0.3, 0.4, 0, 6.283, 24),
];
/* ---------- os planetas, do Sol para fora ---------- */
export const PLANETAS = ['Mercúrio', 'Vênus', 'Terra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno'];
function planetao(o: Obra, i: number): void {
  const esfera = (c: number, luz = 0.12, tipo: 'pedra' | 'liso' = 'pedra') => o.cor(c, 0.85, tipo, luz).bola(1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 32);
  const faixa = (y: number, r: number, c: number) => { const q = Math.sqrt(1 - y * y); o.cor(c, 0.9, 'pedra', 0.12).aro(q * 0.97, r, 0, y, 0, Math.PI / 2, 0, 0, 6.283, 40, 1, 1, 0.6); };
  const mancha = (c: number, l: number[][]) => { o.cor(c, 0.9, 'pedra', 0.12); for (const [a, b, r, e] of l) { const x = Math.sin(a) * Math.cos(b), y = Math.sin(b), z = Math.cos(a) * Math.cos(b); o.bola(r, x * 0.94, y * 0.94, z * 0.94, e ?? 1.2, 0.9, 0.35, -b, a, 0, 14); } };
  if (i === 0) { esfera(0xb3aaa0); mancha(0x8f867c, [[0.4, 0.5, 0.2], [-0.5, 0.1, 0.27], [0.2, -0.5, 0.2], [0.9, -0.1, 0.17], [-0.9, -0.5, 0.16]]); }
  if (i === 1) { esfera(0xecc87c); for (const [y, r, c] of [[0.5, 0.12, 0xf7dfa6], [0, 0.15, 0xdcae5c], [-0.45, 0.12, 0xf7dfa6]]) faixa(y, r, c); }
  if (i === 2) { esfera(0x4f97cf, 0.14, 'liso'); mancha(0x6fb35a, [[-0.35, 0.35, 0.36, 1.1], [-0.15, -0.3, 0.28, 0.8], [0.75, 0.2, 0.34, 0.9], [1.1, -0.4, 0.22]]); mancha(0xffffff, [[0.2, 0.68, 0.2, 2], [-0.8, -0.1, 0.17, 1.9], [0.35, -0.55, 0.2, 2]]); }
  if (i === 3) { esfera(0xd06a48); mancha(0xb1523a, [[0.3, 0.2, 0.3, 1.5], [-0.6, -0.2, 0.26], [0.6, -0.5, 0.2]]); o.cor(0xffffff, 0.9, 'pedra', 0.15).bola(0.36, 0, 0.93, 0, 1, 0.25, 1, 0, 0, 0, 16); }
  if (i === 4) { esfera(0xe2bd94); for (const [y, r, c] of [[0.6, 0.09, 0xc48d64], [0.3, 0.13, 0xf3dfc2], [-0.05, 0.13, 0xc9946a], [-0.4, 0.12, 0xf0d6b0], [-0.68, 0.08, 0xc48d64]]) faixa(y, r, c); mancha(0xc4553f, [[0.4, -0.22, 0.2, 1.5]]); }
  if (i === 5) { esfera(0xeed39a); for (const [y, r, c] of [[0.4, 0.1, 0xdcb873], [-0.1, 0.12, 0xf8e6bd], [-0.5, 0.1, 0xdcb873]]) faixa(y, r, c); for (const [r, t, c] of [[1.42, 0.1, 0xd9b988], [1.68, 0.08, 0xf0dcb4]]) o.cor(c, 0.8, 'pano', 0.14).em(0, 0, 0, () => o.aro(r, t, 0, 0, 0, Math.PI / 2, 0, 0, 6.283, 60, 1, 1, 0.16), 0, 1, 0.32, 0.22); }
  if (i === 6) { esfera(0x9fdbe0); faixa(0.3, 0.12, 0xc3edec); faixa(-0.3, 0.1, 0x86c9d2); o.cor(0xe3f6f5, 0.8, 'pano', 0.16).em(0, 0, 0, () => o.aro(1.4, 0.035, 0, 0, 0, Math.PI / 2, 0, 0, 6.283, 50), 0, 1, 0, 1.25); }
  if (i === 7) { esfera(0x4469c9); faixa(0.35, 0.12, 0x5f86de); faixa(-0.25, 0.1, 0x3757b0); mancha(0xe8f0ff, [[0.3, 0.05, 0.13, 2.4], [-0.5, -0.45, 0.1, 2.4]]); }
}
const TEMAS: Record<Lugar3, Tema3> = {
  heroi: {
    v: [6.4, 7.6, 8.8], musica: 'jogo', passo: 13, raio: 0.52, total: [7, 12, 15], chao: -3,
    trecho(o, i) {
      o.cor(0x55507c, 1, 'pedra').cubo(4.6, 0.1, 13.05, 0, -3.1, 0, 0, 0, 0, 0).cor(0xf4d78a, 0.7, 'liso', 0.2); for (let k = 0; k < 5; k++) o.cubo(0.12, 0.02, 1.1, 0, -2.995, -5.2 + k * 2.6, 0, 0, 0, 0);
      o.cor(0x8d86a8, 1, 'pedra'); for (const l of [-1, 1]) o.cubo(6.6, 0.16, 13.05, l * 5.5, -3.1, 0, 0, 0, 0, 0);
      const h = [[2.6, 3.7, 2.1, 4.2], [3.4, 2.2, 4.4, 2.8], [2.3, 4.0, 2.9, 3.5]][i % 3];
      for (const l of [-1, 1]) for (let k = 0; k < 2; k++) { const q = (k + (l > 0 ? 2 : 0) + i) % 4; predio(o, l * 4.05, -3.2 + k * 6.4, 2.2, h[q], 4.6, i * 4 + q); predio(o, l * 6.9, -3.2 + k * 6.4, 2.4, h[(q + 1) % 4] + 1.3, 5, i * 3 + q + 1); }
      for (const l of [-1, 1]) for (const z of [-4.6, 1.8]) { o.cor(0x4b4668, 0.6).tubo(0.035, 0.05, 1.5, l * 2.55, -3, z, 0, 0, 0, 8).cor(0xffe2a0, 0.4, 'liso', 0.8).bola(0.13, l * 2.55, -1.42, z, 1, 1, 1, 0, 0, 0, 12).halo(l * 2.55, -1.42, z, 0xffd98a, 1.6, 0, 0.4); }
      nuvem(o, i % 2 ? 4.2 : -4.4, 4.6, -2, 1.3, 0xf6c9b8, 0.12);
    },
    obst: [(o) => { nuvem(o, 0, 0, 0, 1.05, 0x8581a6, 0.02); o.cor(0xffd23f, 0.4, 'liso', 0.6).forma(new THREE.Shape([[0.05, 0], [-0.13, -0.26], [-0.01, -0.26], [-0.09, -0.52], [0.16, -0.2], [0.03, -0.2], [0.13, 0]].map(([x, y]) => new THREE.Vector2(x, y))), 0.05, 0, -0.2, 0.1, 0, 0, 0, 1, 0.012, 2); for (const l of [-1, 1]) o.cor(0x3a3557, 0.5).bola(0.045, 0.13 * l, 0.02, 0.37, 1, 1.3, 0.5, 0, 0, 0, 10); o.fio([[-0.08, -0.1, 0.36], [0, -0.07, 0.38], [0.08, -0.1, 0.36]], 0.014, 8); }],
  },
  planetas: {
    v: [6.2, 7.6, 9], musica: 'jogo', passo: 13, raio: 0.5, total: [8, 8, 8], chao: -9,
    trecho(o, i) { for (let k = 0; k < 7; k++) { const a = k * 2.4 + i, r = 3.4 + ((k * 37 + i * 11) % 10) * 0.42; o.cor([0x8f86a5, 0xa79ab8, 0x776d94][k % 3], 1, 'pedra', 0.05).bola(0.16 + (k % 4) * 0.1, Math.cos(a) * r, 1.6 + Math.sin(a) * r, -6 + k * 1.8, 1.2, 0.9, 1, k, k, 0, 9); } for (let k = 0; k < 5; k++) { const a = k * 1.9 + i * 0.7; o.cor(0xf4ead0, 0.7, 'pano', 0.45).forma(estrela(5, 0.52), 0.1, Math.cos(a) * 4.2, 1.6 + Math.sin(a) * 4, -5 + k * 2.4, 0, 0, a, 0.16, 0.02, 6); } },
    obst: [(o) => o.cor(0x8f86a5, 1, 'pedra', 0.04).bola(0.38, 0, 0, 0, 1.12, 0.95, 1, 0, 0, 0, 18).bola(0.25, 0.2, 0.15, 0.08).bola(0.22, -0.22, -0.1, 0.12).cor(0x6d6484, 1, 'pedra').bola(0.1, 0.08, -0.06, 0.34, 1, 1, 0.4).bola(0.07, -0.2, 0.18, 0.28, 1, 1, 0.4), (o) => o.cor(0xb59a84, 1, 'pedra', 0.04).bola(0.34, 0, 0, 0, 1, 1.15, 1, 0, 0, 0, 18).bola(0.22, -0.18, 0.2, 0.05).cor(0x8a705c, 1, 'pedra').bola(0.09, 0.1, 0.1, 0.3, 1, 1, 0.4).bola(0.08, -0.08, -0.16, 0.3, 1, 1, 0.4)],
  },
  fundo: {
    v: [4.6, 5.6, 6.6], musica: 'praia', passo: 13, raio: 0.46, total: [8, 10, 12], chao: -2.4,
    trecho(o, i) {
      o.cor(0xd9c494, 1, 'pedra').cubo(22, 0.3, 13.05, 0, -2.75, 0, 0, 0, 0, 0); for (let k = 0; k < 7; k++) o.bola(1.2 + (k % 3) * 0.5, -7 + k * 2.4, -2.95, -5 + ((k * 5 + i * 3) % 11), 1.5, 0.42, 1.1, 0, k, 0, 14);
      const c = [0xe8806e, 0xf0a860, 0xc27fb8, 0xe77a9c, 0x7fb8a8];
      for (let k = 0; k < 7; k++) { const l = k % 2 ? 1 : -1; coral(o, l * (2.3 + ((k * 13 + i * 5) % 7) * 0.45), -5.6 + k * 1.85, 0.85 + (k % 3) * 0.3, c[(k + i) % 5], (k + i) % 3); }
      for (let k = 0; k < 6; k++) { const l = k % 2 ? -1 : 1; alga(o, l * (1.9 + ((k * 7 + i * 3) % 6) * 0.6), -5 + k * 2.1, 1.3 + (k % 3) * 0.6, [0x4c9a5e, 0x6fb35a, 0x3d8a72][k % 3]); }
      for (let k = 0; k < 5; k++) { const l = k % 2 ? 1 : -1; peixe(o, [0xf4a83c, 0x5aa0dd, 0xf07f95][(k + i) % 3], 0xfff4e2, l * (3 + (k % 3) * 0.9), 0.4 + k * 0.75, -5 + k * 2.3, l > 0 ? 1.1 : 0.9); }
      o.cor(0xe2675a, 0.8, 'pedra', 0.05).forma(estrela(5, 0.5), 0.1, i % 2 ? 1.2 : -1.1, -2.46, 1.5, -1.45, 0, i, 0.28, 0.05, 6);
    },
    obst: [(o) => { o.cor(0xd79ae0, 0.35, 'liso', 0.18).geo(new THREE.SphereGeometry(0.36, 24, 12, 0, 6.2832, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1, 0.95, 1)).cor(0xf0c4f2, 0.4, 'liso', 0.2).aro(0.33, 0.045, 0, 0.0, 0, Math.PI / 2, 0, 0, 6.283, 26); for (let k = 0; k < 7; k++) { const a = k * 0.9; o.cor(k % 2 ? 0xe7b4ec : 0xc98ad4, 0.5, 'liso', 0.14, 0, 0.7).fio([[Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22], [Math.cos(a) * 0.26, -0.22, Math.sin(a) * 0.22], [Math.cos(a) * 0.17, -0.44, Math.sin(a) * 0.2], [Math.cos(a) * 0.24, -0.62 - (k % 3) * 0.08, Math.sin(a) * 0.2]], 0.024, 12); } for (const l of [-1, 1]) o.cor(0x4a2f55, 0.3).bola(0.035, 0.1 * l, 0.14, 0.325, 1, 1.2, 0.5, 0, 0, 0, 8); o.fio([[-0.05, 0.07, 0.345], [0, 0.05, 0.355], [0.05, 0.07, 0.345]], 0.01, 8); }],
  },
};

interface Vem { o: THREE.Object3D; x: number; y: number; z: number; tipo: 'coisa' | 'estrela' | 'pedra'; i: number; certa: boolean; foi: boolean; raio: number; giro: number }
const LADO = 1.32, BAIXO = 0.25, ALTO = 3.0, LONGE = -46;

export class Voa extends Sonho {
  private readonly t3: Tema3;
  private readonly v: number;
  private readonly trechos: THREE.Group[] = [];
  private vem: Vem[] = [];
  private prox = -16; private vez = 0; private andou = 0;
  private x = 0; private y = 1.4; private qx = 0; private qy = 1.6; private vx = 0; private vy = 0;
  private readonly lado: number;
  private tranco = 0; private escudo = 0; private pegou = 0; private final = 0;
  private readonly moldes: { e: THREE.Group; p: THREE.Group[]; c: THREE.Group[] };
  private readonly capa: THREE.Mesh | null = null;
  private readonly nave: THREE.Group | null = null;
  private fogo: THREE.Mesh | null = null;
  private salvos: { o: THREE.Object3D; t: number; x: number }[] = [];
  private raios: THREE.Mesh[] = [];
  constructor(p: Palco, readonly tema: Lugar3) {
    super(p, 0.62);
    const t = (this.t3 = TEMAS[tema]), n = p.nivel;
    this.lado = tema === 'planetas' ? 1.12 : LADO; this.v = t.v[n] + p.fase * 0.06; this.total = t.total[n]; this.tolera = [2, 6]; p.meta(0, this.total);
    const faz = (f: (o: Obra) => void) => { const o = new Obra(); if (economia.leve) o.poupa = 0.6; f(o); return o.fecha(); };
    const N = Math.ceil(62 / t.passo); const base = [0, 1, 2].map((i) => faz((o) => t.trecho(o, i)));
    for (let i = 0; i < N; i++) { const g = i < 3 ? base[i] : base[i % 3].clone(); g.position.z = 6 - i * t.passo; g.traverse((q) => { q.castShadow = false; }); this.mundo.add(g); this.trechos.push(g); }
    this.moldes = {
      e: faz((o) => o.cor(0xffd23f, 0.35, 'liso', 0.5).forma(estrela(), 0.09, 0, 0, 0, 0, 0, 0, 0.17, 0.03)),
      p: t.obst.map((f) => faz(f)),
      c: tema === 'heroi' ? mistura([0, 1, 2, 3, 4, 5]).slice(0, 4).map((i) => faz((o) => { o.em(0, -0.42, 0, FILHOTES[i]); })) : tema === 'fundo' ? LIXO.map((f) => faz(f)) : PLANETAS.map((_, i) => faz((o) => planetao(o, i))),
    };
    if (tema === 'heroi') { this.capa = this.fazCapa(); this.g.add(this.capa); }
    if (tema === 'planetas') { this.nave = faz((o) => {
      o.cor(0xf2ede2, 0.4).capsula(0.34, 0.75, 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 0.8).cor(0xd9826b, 0.45).bola(0.29, 0, 0, -0.62, 1, 0.8, 1.25, 0, 0, 0, 20).cor(0x79b0b8, 0.45); for (const l of [-1, 1]) o.cubo(0.58, 0.06, 0.42, l * 0.5, -0.08, 0.22, 0, l * -0.45, l * 0.12, 0.03).cor(0xe4bb69, 0.4).capsula(0.07, 0.34, l * 0.76, -0.02, 0.32, Math.PI / 2).cor(0x79b0b8, 0.45);
      o.cor(0xd9826b, 0.45).cubo(0.07, 0.42, 0.34, 0, 0.16, 0.56, -0.35, 0, 0, 0.03).cor(0xe4bb69, 0.4).aro(0.33, 0.035, 0, 0, 0.42, 0, 0, 0, 6.283, 30, 1, 0.98, 1).aro(0.34, 0.035, 0, 0, -0.34, 0, 0, 0, 6.283, 30, 1, 0.8, 1); for (const l of [-1, 1]) o.cor(0xf4ead0, 0.6).forma(estrela(), 0.02, l * 0.62, -0.02, 0.22, -Math.PI / 2, 0, 0, 0.11, 0.01);
      o.cor(0x5d6480, 0.6).aro(0.29, 0.06, 0, 0.2, 0.05, Math.PI / 2, 0, 0, 6.283, 28).cor(0x8d8fa3, 0.4).tubo(0.2, 0.28, 0.2, 0, 0, 0.8, Math.PI / 2, 0, 0, 20); }); this.g.add(this.nave);
      this.fogo = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.7, 14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffb03a, toneMapped: false, transparent: true, opacity: 0.92 })); this.g.add(this.fogo); }
    if (tema === 'fundo') { // máscara de mergulho e a luz do sol entrando na água
      const o = new Obra(); o.cor(0x2f9fc0, 0.4).tubo(0.13, 0.13, 0.42, 0, 0, 0, 0, 0, 0, 16).bola(0.13, 0, 0.42, 0).bola(0.13, 0, 0, 0).cor(0x4a4a5c, 0.5).tubo(0.04, 0.04, 0.1, 0, 0.52, 0, 0, 0, 0, 10).cor(0xf4ead0, 0.6).aro(0.135, 0.02, 0, 0.12, 0, Math.PI / 2, 0, 0, 6.283, 18).aro(0.135, 0.02, 0, 0.32, 0, Math.PI / 2, 0, 0, 6.283, 18); this.veste(8, o.fecha(), 0, 0.62, -0.52);
      for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 11), new THREE.MeshBasicMaterial({ color: 0xcdf3ff, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); r.position.set(-3 + i * 2.1, 3, -7 - i * 2.5); r.rotation.z = 0.32; this.g.add(r); this.raios.push(r); }
    }
    this.ela.pose = (q) => this.corpo(q);
    this.m.sol.position.set(2.4, 7, 6); this.m.sol.target.position.set(0, 1, 0); this.m.sol.target.updateMatrixWorld();
    p.fala(`so_${tema}`); this.pista();
  }
  vista() { return { alvo: v3(0, 1.75, -1), l: 3.7, a: 6.3, de: v3(0, this.tema === 'fundo' ? 0.3 : this.tema === 'heroi' ? 0.36 : 0.24, 1) }; }
  private pista(): void {
    const k = this.feito;
    if (this.tema !== 'planetas') return;
    if (k >= 8) { this.pede(''); return; }
    this.pede(this.nivel === 2 && k ? `<b>Depois de ${PLANETAS[k - 1]}</b><i class="vez">?</i>` : `<i class="vez">${k + 1}</i><b>${PLANETAS[k]}</b>`);
  }
  /** Pano da capa: preso no pescoço, ondula com a velocidade. */
  private fazCapa(): THREE.Mesh {
    const g = new THREE.PlaneGeometry(1, 1, 8, 10), c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d')!; x.fillStyle = '#d8433c'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#f7c948'; x.fillRect(0, 116, 128, 12); x.beginPath(); x.moveTo(64, 82); x.bezierCurveTo(20, 52, 40, 26, 64, 46); x.bezierCurveTo(88, 26, 108, 52, 64, 82); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; return m;
  }
  private ondula(): void {
    const m = this.capa!, pos = m.geometry.attributes.position, c = this.ela.c;
    // do pescoço até os pés, sempre por fora das costas, com a barra solta batendo no vento
    c.raiz.updateMatrixWorld(true); const q = v3();
    for (let j = 0; j <= 10; j++) for (let i = 0; i <= 8; i++) {
      const u = i / 8 - 0.5, w = j / 10, larga = 0.6 + Math.sin(Math.min(1, w * 1.5) * Math.PI / 2) * 0.62, bate = (Math.sin(this.t * 9 - w * 5.5 + u * 2.2) * 0.5 + 0.5) * 0.2 * w * w;
      q.set(-u * larga + this.vx * 0.05 * w * w, 1.2 - w * 1.18, -(0.4 + Math.sin(Math.min(1, w * 1.25) * Math.PI / 2) * 0.33 + bate) + u * u * 0.55).multiplyScalar(c.tamanho);
      c.raiz.localToWorld(q); this.g.worldToLocal(q); pos.setXYZ(j * 9 + i, q.x, q.y, q.z);
    }
    pos.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  protected toca = (tipo: string, d: Dedo): void => { if (tipo === 'sobe') return; const q = this.noPlano(d, 0, v3(0, 0, 1)); if (q) { this.qx = THREE.MathUtils.clamp(q.x, -this.lado, this.lado); this.qy = THREE.MathUtils.clamp(q.y + 0.15, BAIXO, ALTO); } };
  private poeVem(o: THREE.Object3D, x: number, y: number, z: number, q: Partial<Vem>): Vem { o.position.set(x, y, z); this.g.add(o); const r: Vem = { o, x, y, z, tipo: 'estrela', i: 0, certa: true, foi: false, raio: 0.5, giro: Math.random() * 6, ...q }; this.vem.push(r); return r; }
  private coisa(x: number, y: number, z: number, i: number, certa: boolean): void {
    if (this.tema === 'heroi') { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), new THREE.MeshStandardMaterial({ color: 0xd6efff, transparent: true, opacity: 0.24, roughness: 0.05, depthWrite: false })); g.add(this.moldes.c[i % this.moldes.c.length].clone(), b); this.poeVem(g, x, y, z, { tipo: 'coisa', i, raio: 0.72 }); return; }
    if (this.tema === 'fundo') { const g = this.moldes.c[i % this.moldes.c.length].clone(); this.poeVem(g, x, y, z, { tipo: 'coisa', i, raio: 0.62 }); return; }
    const g = new THREE.Group(), s = [0.5, 0.58, 0.6, 0.54, 0.86, 0.66, 0.68, 0.68][i], b = this.moldes.c[i].clone(); b.scale.setScalar(s); g.add(b);
    const n = etiqueta(PLANETAS[i], 1.7, 0.42, '#ffffff'); n.position.set(0, s + 0.34, 0.1); n.renderOrder = 4; g.add(n);
    this.poeVem(g, x, y, z, { tipo: 'coisa', i, certa, raio: 0.8 });
  }
  /** O planeta pedido e, para os maiores, outro ao lado para escolher. Só vem um par por vez. */
  private planetas(z: number): void {
    const c = this.feito, n = this.nivel, l = Math.random() < 0.5 ? 1 : -1, y = sorteio(1.1, 2.1);
    for (const q of this.vem.slice()) if (q.tipo !== 'coisa' && Math.abs(q.z - z) < 5) { this.vem.splice(this.vem.indexOf(q), 1); q.o.removeFromParent(); }
    this.coisa(n ? l * 0.95 : sorteio(-0.8, 0.8), y, z, c, true);
    if (n) this.coisa(-l * 0.95, y, z, um([0, 1, 2, 3, 4, 5, 6, 7].filter((q) => q !== c && Math.abs(q - c) < 4)), false);
  }
  /** Mais uma leva lá na frente. */
  private leva3(z: number): void {
    const { nivel: n, tema } = this, k = this.vez++, casas = mistura([-1.05, 0, 1.05].flatMap((x) => [0.75, 1.7, 2.65].map((y) => [x, y] as [number, number])));
    if (k % 2 === 0) {
      // o que ela veio buscar (nos planetas maiores, dois para escolher)
      if (tema !== 'planetas') { const [x, y] = casas[0]; this.coisa(x, y, z, k / 2, true); if (n && k % 4 === 0) { const [a, b] = casas[1]; this.coisa(a, b, z - 3, k / 2 + 1, true); } }
      return;
    }
    if (tema === 'planetas' && this.vem.some((v) => v.tipo === 'coisa' && Math.abs(v.z - z) < 6)) return;
    const q = [1, 2, 3][n] + (k % 4 === 3 && n ? 1 : 0), [tx, ty] = casas[8];
    for (let i = 0; i < q; i++) { const [x, y] = casas[i]; this.poeVem(this.moldes.p[(k + i) % this.moldes.p.length].clone(), x, y, z - i * 1.4, { tipo: 'pedra', raio: this.t3.raio }); }
    for (let i = 0; i < 4; i++) this.poeVem(this.moldes.e.clone(), tx, ty, z + 1.5 - i * 1.15, { tipo: 'estrela', raio: 0.55 });
  }
  private corpo(q: Parameters<NonNullable<Sonho['ela']['pose']>>[0]): void {
    if (this.final > 0.5) return;
    const { tema, t } = this, r = this.tranco > 0 ? Math.sin(this.tranco * 26) * 0.2 : 0;
    q.cala(1);
    if (tema === 'planetas') { for (const l of [1, -1] as const) { q.braco(l, 0.5, 0.95); } q.gira('cabeca', -0.05, r, 0); return; }
    if (tema === 'heroi') { for (const l of [1, -1] as const) q.braco(l, 2.5, 0.35 + (l > 0 ? 0.1 : -0.05)); q.gira('cabeca', -0.62, r, 0); q.gira('peE', 0.55 + Math.sin(t * 5) * 0.1, 0, 0); q.gira('peD', 0.55 - Math.sin(t * 5) * 0.1, 0, 0); return; }
    const b = Math.sin(t * 3.4), k = Math.sin(t * 8);
    for (const l of [1, -1] as const) q.braco(l, 1.5 + b * 0.85, 0.5 - b * 0.35); q.gira('cabeca', -0.55, r, 0); q.gira('peE', 0.45 + k * 0.45, 0, 0); q.gira('peD', 0.45 - k * 0.45, 0, 0); q.gira('corpo', 0, 0, b * 0.05);
  }
  private pega(q: Vem): void {
    q.foi = true; const p = q.o.position.clone();
    if (q.tipo === 'estrela') { this.some(q.o, 0, 0.16); this.p.ganha(2, p.clone().add(v3(0, 0.25, 0)), '#ffe27a'); this.m.som.sino(784 + (this.pegou++ % 5) * 88); return; }
    if (q.tipo === 'pedra') { if (this.escudo > 0) { q.foi = false; return; } this.escudo = 1.3; this.tranco = 0.5; this.erros++; this.seguidos = 0; this.m.som.fx('boing', 0.3, 0.8); this.faisca(p, 5, 0.8); return; }
    if (!q.certa) { this.errou(q.o); return; }
    this.anima(0.01, () => {});
    if (this.tema === 'heroi') { const b = q.o.children[1]; b?.removeFromParent(); this.m.som.fx('ploc', 0.35, 1.2); const l = Math.sign(q.x || 1), ha = (d: number) => this.salvos.some((v) => v.t < 1.5 && Math.sign(v.x) === d); this.salvos.push({ o: q.o, t: 0, x: (ha(l) && !ha(-l) ? -l : l) * (ha(l) && ha(-l) ? 2.3 : 1.45) }); this.vem.splice(this.vem.indexOf(q), 1); const c = new Obra(); c.cor(0xf0705c, 0.4, 'liso', 0.2).forma(coracao(), 0.12, 0, 1.15, 0, 0, 0, 0, 0.34, 0.05).cor(0xfff4e2, 0.6).barra([0, 0.35, 0], [0, 0.95, 0], 0.012); q.o.add(c.fecha()); }
    else this.some(q.o, 0, 0.26);
    this.faisca(p, 10, 1.1);
    if (this.feito + 1 >= this.total) { this.acertou(p, 20, false); this.feito++; this.p.meta(this.feito, this.total); this.termina(); } else this.acertou(p);
    this.pista();
    if (this.tema === 'planetas') this.p.letreiro(PLANETAS[q.i] + '!', p.add(v3(0, 0.5, 0)), '#fff3c4');
  }
  /** Missão cumprida: ela dá uma cambalhota, vira para a criança e comemora. */
  private termina(): void { this.final = 0.001; for (const q of this.vem) if (!q.foi) this.some(q.o); this.vem = []; this.pede(''); this.p.fala(`so_${this.tema}_f`); this.vence(1.5); }
  protected roda(dt: number): void {
    const { ela, t3 } = this, k = this.final ? Math.min(1, (this.final += dt) / 1.5) : 0, v = this.v * (1 - 0.6 * k);
    this.tranco = Math.max(0, this.tranco - dt); this.escudo = Math.max(0, this.escudo - dt);
    const [ax, ay] = [this.x, this.y], q1 = 1 - Math.exp(-dt * 6.5);
    this.x += ((k ? 0 : this.qx) - this.x) * q1; this.y += ((k ? 1.15 : this.qy) - this.y) * q1;
    this.vx += ((this.x - ax) / Math.max(dt, 0.001) - this.vx) * (1 - Math.exp(-dt * 9)); this.vy += ((this.y - ay) / Math.max(dt, 0.001) - this.vy) * (1 - Math.exp(-dt * 9));
    this.andou += v * dt; this.prox += v * dt;
    for (const g of this.trechos) { g.position.z += v * dt; if (g.position.z > 6 + t3.passo) g.position.z -= this.trechos.length * t3.passo; }
    if (this.tema === 'planetas' && !this.final && !this.vem.some((q) => q.tipo === 'coisa' && q.certa && !q.foi && q.z < 1)) this.planetas(this.feito ? -30 : -20);
    if (!this.final) while (this.prox > LONGE) { this.leva3(this.prox); this.prox -= [15, 13.5, 12][this.nivel]; if (this.prox < LONGE - 20) break; }
    // o corpo: deitada no ar, com a cabeça para a frente; no fim vira e fica de pé
    const s = ela.c.raiz.scale.y * ela.c.tamanho, deita = this.tema === 'planetas' ? 0.12 : 1.02, m = macio(k), balanco = Math.sin(this.t * 2.2) * 0.04;
    ela.angulo = Math.PI * (1 - m); ela.c.raiz.rotation.y = ela.angulo; ela.c.raiz.rotation.x = deita * (1 - m) - this.vy * 0.05 * (1 - m) + (k > 0 && k < 1 && this.tema !== 'planetas' ? -Math.sin(k * Math.PI) * 0.4 : 0); ela.c.raiz.rotation.z = (this.vx * 0.13 + (this.tranco > 0 ? Math.sin(this.tranco * 24) * 0.16 : 0)) * (1 - m);
    const meio = 0.95 * s, r = ela.c.raiz.rotation.x; ela.p.set(this.x, this.y + balanco - Math.cos(r) * meio, 0.05 + Math.sin(r) * meio * (1 - m)); ela.chao = ela.p.y;
    if (this.nave) { ela.p.y = this.y + balanco - 0.52 * s + 0.12 + m * 0.3; ela.p.z = 0.05; this.nave.position.set(this.x, this.y + balanco, 0); this.nave.rotation.set(-this.vy * -0.06, Math.PI * 0 , -this.vx * 0.16); this.fogo!.position.set(this.x, this.y + balanco, 1.2); this.fogo!.scale.set(1, 1, (0.8 + Math.sin(this.t * 38) * 0.22) * (1 - k * 0.7)); }
    if (this.capa) this.ondula();
    for (const [i, q] of this.raios.entries()) (q.material as THREE.MeshBasicMaterial).opacity = 0.06 + Math.sin(this.t * 0.8 + i * 1.7) * 0.035;
    if (this.tema === 'fundo' && Math.random() < dt * 5) this.m.solta('agua', v3(this.x + sorteio(-0.2, 0.2), this.y + 0.35, 0.1), sorteio(0.03, 0.06), v3(sorteio(-0.2, 0.2), 0.9, 0.6), 0.9, -0.8);
    this.p.olhar.set(0, 0.1);
    for (const q of this.vem.slice()) {
      q.z += v * dt; const vivo = q.tipo === 'pedra' ? 0.25 : 0.1, y = q.y + Math.sin(this.t * 1.7 + q.giro) * vivo * 0.4;
      if (!q.foi || q.tipo === 'pedra') q.o.position.set(q.x, y, q.z);
      if (q.tipo === 'estrela') q.o.rotation.y = Math.sin(this.t * 3 + q.giro) * 0.8; else if (q.tipo === 'pedra') { if (this.tema === 'planetas') q.o.rotation.set(this.t * 0.6 + q.giro, this.t * 0.8, 0); } else if (this.tema === 'planetas') q.o.children[0].rotation.y = this.t * 0.5; else if (this.tema === 'fundo') q.o.rotation.set(Math.sin(this.t + q.giro) * 0.4, this.t * 0.7, Math.sin(this.t * 1.3 + q.giro) * 0.4); else q.o.rotation.z = Math.sin(this.t * 1.6 + q.giro) * 0.12;
      if (!q.foi && !this.final && q.z > -0.55 && q.z < 0.75 && Math.hypot(q.x - this.x, (y - this.y) * 0.92) < q.raio) this.pega(q);
      if (q.tipo !== 'estrela' && q.z > 0.9) q.o.scale.setScalar(Math.max(0.01, 1 - (q.z - 0.9) / 1.6));
      if (q.tipo === 'coisa' && !q.foi) { if (this.tema === 'planetas') q.o.children[1].visible = q.z < -1.5; }
      if (q.z > 5) { this.vem.splice(this.vem.indexOf(q), 1); q.o.removeFromParent(); }
    }
    // o filhote salvo sobe com o balão de coração, dando tchau
    for (const q of this.salvos.slice()) { q.t += dt; q.o.position.x += (q.x - q.o.position.x) * dt * 2.6; q.o.position.y += dt * (0.7 + q.t * 2.4); q.o.position.z += (-1.7 - q.o.position.z) * dt * 4; q.o.rotation.z = Math.sin(q.t * 7) * 0.16; if (q.t > 2.1) { this.salvos.splice(this.salvos.indexOf(q), 1); q.o.removeFromParent(); } }
  }
  piloto(): void {
    const l = this.vem.filter((q) => !q.foi && q.tipo !== 'pedra' && q.certa && q.z < 0.3 && q.z > -13).sort((a, b) => b.z - a.z)[0]; if (l) { this.qx = l.x; this.qy = l.y; }
    for (const q of this.vem) if (q.tipo === 'pedra' && !q.foi && q.z > -5 && q.z < 0.6 && Math.hypot(q.x - this.qx, q.y - this.qy) < q.raio + 0.15) { this.qy = THREE.MathUtils.clamp(q.y + (this.y > q.y ? 1 : -1) * 0.85, BAIXO, ALTO); this.qx = THREE.MathUtils.clamp(this.qx + (this.x > q.x ? 0.3 : -0.3), -this.lado, this.lado); }
  }
  gesto() { const q = this.vem.find((x) => !x.foi && x.tipo === 'coisa' && x.certa && x.z < -3); return q ? { de: v3(this.x, this.y - 0.15, 0.2), ate: v3(q.x + 0.01, q.y - 0.15, 0.2) } : null; }
  acaba(): void { solta3D(this.moldes.e); this.moldes.p.forEach(solta3D); this.moldes.c.forEach(solta3D); if (this.capa) { const mt = this.capa.material as THREE.MeshStandardMaterial; mt.map?.dispose(); mt.dispose(); } this.ela.c.raiz.rotation.set(0, 0, 0); super.acaba(); }
}
