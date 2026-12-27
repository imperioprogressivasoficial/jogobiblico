/** Sonhos de correr: três caminhos, desvia para os lados e pula. O mundo é que anda; ela fica perto da criança. Tropeçar só atrasa um pouquinho. */
import * as THREE from 'three';
import { economia, estrela, Obra, solta3D } from '../festas/obra';
import { flor } from '../festas/pecas';
import type { Dedo, Palco } from '../jogos/nucleo';
import { etiqueta, inteiro, macio, mistura, um } from '../jogos/novos/base';
import { arca, arcoiris, nuvem, ovelhinha } from '../mundos/arca';
import { peixe } from '../mundos/mar';
import { boneco, iglu, monte, pinguim, pinheiro } from '../mundos/neve';
import { coqueiro } from '../praia/pecas';
import { FILHOTES } from './bichinhos';
import { Sonho, sorteio, v3 } from './base';

type Lugar4 = 'mar' | 'vento' | 'gelo' | 'arcoiris';
interface Pergunta { mostra: string; certa: string; outras: string[] }
interface Tema4 {
  v: [number, number, number]; total: [number, number, number];
  /** Senta em cima de quê (ou corre com as próprias pernas). */ monta?: (o: Obra) => void;
  trecho(o: Obra, i: number): void; baixo: ((o: Obra) => void)[]; alto: ((o: Obra) => void)[]; mola(o: Obra): void; fim(o: Obra): void;
}
const RAIA = 1.06, PASSO = 13, LONGE = -48, CHAO = -0.02;
const ARCO: [string, number][] = [['Vermelho', 0xe2574b], ['Laranja', 0xf39a3c], ['Amarelo', 0xf6d046], ['Verde', 0x64b85a], ['Azul', 0x4f9fdc], ['Anil', 0x4a5fc0], ['Violeta', 0x9a68c8]];
const PALAVRAS: string[][] = [['PAZ', 'AMOR', 'NEVE', 'VIDA', 'AMIGO'], ['FAMÍLIA', 'ALEGRIA', 'ESTRELA', 'CORAGEM', 'BONDADE'], ['GRATIDÃO', 'PERDOAR', 'PACIÊNCIA', 'ESPERANÇA', 'CRIAÇÃO']];
const SEM: Record<string, string> = { Í: 'I', Ã: 'A', Ê: 'E', Ç: 'C' };
const pedra = (o: Obra, cor: number) => o.cor(cor, 1, 'pedra').bola(0.32, 0, 0.12, 0, 1.15, 0.85, 0.9, 0, 0, 0, 16).bola(0.2, 0.28, 0.07, 0.1, 1.1, 0.8, 1).bola(0.18, -0.29, 0.06, 0.08, 1.1, 0.8, 1);
const tronco = (o: Obra, cor = 0x8a5f3c, topo = 0xe0bd8a) => { o.cor(cor, 0.95, 'madeira').tubo(0.21, 0.21, 0.94, 0.47, 0.2, 0, 0, 0, Math.PI / 2, 18); for (const l of [-1, 1]) o.cor(topo, 0.9, 'madeira').tubo(0.17, 0.17, 0.02, l * 0.475 + (l > 0 ? 0.01 : 0.01), 0.2, 0, 0, 0, Math.PI / 2, 18).cor(cor, 0.9, 'madeira').aro(0.09, 0.012, l * 0.49, 0.2, 0, 0, Math.PI / 2, 0, 6.283, 16); };
const mola4 = (o: Obra, cor: number, aro: number) => { o.cor(0x8f97aa, 0.35).tubo(0.1, 0.1, 0.05, 0, 0, 0); for (let i = 0; i < 4; i++) o.aro(0.2, 0.03, 0, 0.06 + i * 0.05, 0, Math.PI / 2 + 0.12, 0, i, 6.283, 20); o.cor(cor, 0.5).tubo(0.4, 0.4, 0.08, 0, 0.26, 0, 0, 0, 0, 28).cor(aro, 0.4, 'liso', 0.2).aro(0.38, 0.045, 0, 0.34, 0, Math.PI / 2, 0, 0, 6.283, 30).forma(estrela(), 0.03, 0, 0.36, 0, -Math.PI / 2, 0, 0, 0.2, 0.01).halo(0, 0.4, 0, aro, 1, 0, 0.25); };
const placaFim = (o: Obra, cor: number, luz: number) => { for (const l of [-1, 1]) { o.cor(cor, 0.6).tubo(0.09, 0.11, 2.5, l * 1.85, 0, 0, 0, 0, 0, 16).cor(luz, 0.4, 'liso', 0.4).bola(0.16, l * 1.85, 2.56, 0); } };
const TEMAS: Record<Lugar4, Tema4> = {
  /* o caminho no meio do mar */
  mar: {
    v: [6, 7.4, 8.8], total: [9, 20, 26],
    trecho(o, i) {
      o.cor(0xd8bd86, 1, 'pedra').cubo(5.6, 0.2, PASSO + 0.05, 0, -0.22, 0, 0, 0, 0, 0).cor(0xcbae76, 1, 'pedra'); for (let k = 0; k < 8; k++) o.bola(0.5 + (k % 3) * 0.2, (k % 2 ? 1 : -1) * (1.9 + (k % 3) * 0.2), -0.1, -5.6 + k * 1.6, 1.2, 0.34, 1.4, 0, k, 0, 12);
      o.cor(0xb5e3ea, 0.12, 'liso', 0.05); for (const [x, z, r] of [[-0.6, -3, 0.42], [0.8, 2.4, 0.36]]) o.bola(r, x * (i % 2 ? 1 : -1), -0.115, z, 1.5, 0.03, 0.9, 0, 0, 0, 18);
      for (let k = 0; k < 4; k++) { const l = k % 2 ? 1 : -1, x = l * (1.75 + (k % 3) * 0.2), z = -5 + k * 3.1 + i * 0.4; if ((k + i) % 3 === 0) o.cor(0xe8705c, 0.85, 'pedra').forma(estrela(5, 0.5), 0.07, x, -0.08, z, -1.4, 0, k, 0.2, 0.04, 6); else if ((k + i) % 3 === 1) { o.cor([0xf2c9b4, 0xf6e2c0][k % 2], 0.6).bola(0.15, x, -0.05, z, 1.2, 0.55, 1, 0, 0, 0, 14).cor(0xd99c86, 0.7); for (let j = -2; j < 3; j++) o.barra([x, 0.02, z + 0.12], [x + j * 0.06, 0.0, z - 0.1], 0.01, 0.008, 5); } else for (let j = 0; j < 4; j++) o.cor(0x5aa06a, 0.8, 'liso', 0, 0, 0.5).fio([[x + j * 0.06, -0.12, z], [x + j * 0.09 - 0.05, 0.12, z], [x + j * 0.08 + 0.05, 0.3 + j * 0.05, z]], 0.02, 8); }
      // espuma na base e em cima das paredes de água
      o.cor(0xffffff, 0.9, 'pano', 0.12); for (const l of [-1, 1]) for (let k = 0; k < 13; k++) { const z = -6.3 + k; o.bola(0.2 + ((k * 7 + i) % 4) * 0.05, l * 2.62, -0.06, z, 1, 0.55, 1.6, 0, 0, 0, 9).bola(0.3 + ((k * 5 + i * 3) % 5) * 0.07, l * (3.15 + ((k * 3) % 4) * 0.09), 4.35 + Math.sin(k * 1.1) * 0.16, z, 1, 0.8, 1.6, 0, 0, 0, 10); }
      // peixes olhando de dentro da água
      for (let k = 0; k < 4; k++) { const l = k % 2 ? 1 : -1; o.em(l * 2.66, 0.9 + ((k * 7 + i * 5) % 5) * 0.52, -4.8 + k * 3.1, () => peixe(o, [0xf4a13c, 0x6fb7e8, 0xf28aa0, 0xf6d35a][(k + i) % 4], 0xfff4e2, 0.12), l > 0 ? -Math.PI / 2 : Math.PI / 2, 0.8); }
    },
    baixo: [(o) => pedra(o, 0xa59a8c), (o) => tronco(o, 0x9c7a55)],
    alto: [(o) => { o.cor(0x9b9187, 1, 'pedra').bola(0.42, 0, 0.42, 0, 1, 1.5, 0.8, 0, 0, 0, 18).bola(0.3, 0.2, 0.2, 0.15).bola(0.27, -0.25, 0.14, 0.14).cor(0x7fae95, 0.9, 'palha').bola(0.2, 0.05, 0.98, 0.05, 1.4, 0.4, 1, 0, 0, 0, 10); }, (o) => { o.cor(0xe67f6c, 0.85, 'pedra', 0.05); for (let k = 0; k < 6; k++) { const a = k * 1.05; o.barra([0, 0, 0], [Math.cos(a) * 0.34, 0.75 + (k % 3) * 0.25, Math.sin(a) * 0.2], 0.12, 0.07, 9).bola(0.1, Math.cos(a) * 0.34, 0.75 + (k % 3) * 0.25, Math.sin(a) * 0.2, 1, 1, 1, 0, 0, 0, 9); } }],
    mola: (o) => mola4(o, 0x5cb6c9, 0xffd23f),
    fim(o) { o.cor(0xe6cf98, 1, 'pedra').bola(5, 0, -4.72, -4.6, 1.3, 1, 0.9, 0, 0, 0, 44); coqueiro(o, -2.0, -2.2, 3.1, 0.6, 0.3); coqueiro(o, 2.1, -2.6, 3.4, 2.4, 0.28); for (const [x, z, t] of [[-1.35, -1.4, 1.05], [1.35, -1.4, 1.1], [-0.6, -2.1, 0.95], [0.7, -2.1, 1]]) ovelhinha(o, x, 0.02, z, t); o.halo(0, 2.6, -6.5, 0xffe6a8, 9, 0, 0.6); },
  },
  /* o vale do vento: um caminho no alto, rápido, com moinhos e balões */
  vento: {
    v: [7, 9, 10.8], total: [6, 8, 10],
    trecho(o, i) {
      o.cor(0xf0d7a4, 1, 'pedra').cubo(3.7, 0.24, PASSO + 0.05, 0, -0.26, 0, 0, 0, 0, 0).cor(0xe3c284, 1, 'pedra'); for (let k = 0; k < 6; k++) o.cubo(3.68, 0.012, 0.16, 0, -0.024, -5.4 + k * 2.16, 0, 0, 0, 0);
      o.cor(0x7dbf5c, 1, 'palha').varia(0.05); for (const l of [-1, 1]) { o.cubo(3.4, 0.5, PASSO + 0.05, l * 3.55, -0.54, 0, 0, 0, 0, 0); for (let k = 0; k < 7; k++) o.bola(0.42, l * 2.0, -0.12, -5.6 + k * 1.86, 0.62, 0.34, 1.7, 0, 0, 0, 10).bola(1.1 + (k % 3) * 0.35, l * (4.4 + (k % 2) * 0.7), -0.35, -5.6 + k * 1.86, 1.2, 0.55 + (k % 3) * 0.16, 1.2, 0, k, 0, 14); }
      const c = [0xf27f8f, 0xf6c445, 0xa678d8, 0xffffff]; for (let k = 0; k < 8; k++) { const l = k % 2 ? 1 : -1, x = l * (2.25 + ((k * 5 + i) % 4) * 0.28), z = -5.4 + k * 1.5; o.cor(0x5f9a4c, 0.9).tubo(0.022, 0.026, 0.42, x, -0.1, z, 0, 0, 0, 7); flor(o, x, 0.36, z + 0.02, 0.17, c[(k + i) % 4]); }
      const l = i % 2 ? 1 : -1; // moinho de um lado, balão do outro
      if (i !== 1) o.em(l * 4.5, 0, -1.5, () => { o.cor(0xf6ead2, 0.9, 'pedra').tubo(0.42, 0.72, 2.6, 0, 0, 0, 0, 0, 0, 22).cor(0xd9705c, 0.8, 'palha').tubo(0.02, 0.62, 0.75, 0, 2.58, 0, 0, 0, 0, 22).cor(0x8a5f3c, 0.9, 'madeira').cubo(0.42, 0.72, 0.1, 0, 0, 0.68, 0, 0, 0, 0.04).bola(0.13, 0, 2.35, 0.62); for (let k = 0; k < 4; k++) o.em(0, 2.35, 0.7, () => { o.cor(0x8a5f3c, 0.9, 'madeira').cubo(0.06, 1.5, 0.05, 0, 0, 0, 0, 0, 0, 0.01).cor(0xfff4e2, 0.95, 'pano', 0.05).cubo(0.36, 1.12, 0.03, 0.2, 0.34, 0, 0, 0, 0, 0.01); }, 0, 1, 0, k * Math.PI / 2 + 0.4); }, -l * 0.5);
      else for (const [x, y, z, a, b] of [[-4.4, 3.6, -2, 0xe8705c, 0xfff1d6], [4.8, 4.4, 2, 0x5aa9d6, 0xffe08a]]) o.em(x, y, z, () => { for (let k = 0; k < 8; k++) o.cor(k % 2 ? a : b, 0.7, 'pano', 0.05).geo(new THREE.SphereGeometry(0.8, 6, 20, k * Math.PI / 4, Math.PI / 4 + 0.01), new THREE.Matrix4().makeScale(1, 1.12, 1)); o.cor(0xb98350, 0.95, 'palha').cubo(0.36, 0.28, 0.36, 0, -1.55, 0, 0, 0, 0, 0.05).cor(0x7a5a42, 0.9); for (const q of [-1, 1]) for (const w of [-1, 1]) o.barra([q * 0.16, -1.28, w * 0.16], [q * 0.42, -0.72, w * 0.42], 0.012, 0.012, 5); });
      for (const x of [-7.5, 7.8]) nuvem(o, x, 2.6 + i * 0.7, -3 + i * 2, 3);
    },
    baixo: [(o) => tronco(o), (o) => { for (const [x, c] of [[-0.26, 0xe2574b], [0.24, 0xf0973c]] as [number, number][]) o.cor(0xfff1d6, 0.8).tubo(0.09, 0.12, 0.24, x, 0, 0, 0, 0, 0, 14).cor(c, 0.6).geo(new THREE.SphereGeometry(0.24, 20, 10, 0, 6.2832, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1, 0.8, 1).setPosition(x, 0.2, 0)).cor(0xffffff, 0.7).bola(0.05, x + 0.08, 0.36, 0.1, 1, 0.5, 1).bola(0.04, x - 0.1, 0.33, 0.1, 1, 0.5, 1); }],
    alto: [(o) => { o.cor(0xc58a55, 0.95, 'madeira'); for (const y of [0.28, 0.72]) o.cubo(0.96, 0.18, 0.09, 0, y, 0, 0, 0, 0, 0.03); for (const l of [-1, 1]) o.cor(0xa06b3e, 0.95, 'madeira').cubo(0.13, 1.12, 0.13, l * 0.38, 0, 0, 0, 0, 0, 0.04); }, (o) => { o.cor(0xe3b75c, 1, 'palha').varia(0.05).tubo(0.44, 0.44, 0.86, 0.43, 0.44, 0, 0, 0, Math.PI / 2, 26).cor(0xc9983f, 1, 'palha'); for (const l of [-1, 1]) { o.aro(0.28, 0.03, l * 0.44, 0.44, 0, 0, Math.PI / 2, 0, 6.283, 22).aro(0.14, 0.03, l * 0.44, 0.44, 0, 0, Math.PI / 2, 0, 6.283, 18); } }],
    mola: (o) => mola4(o, 0xe8604f, 0xffd23f),
    fim(o) { placaFim(o, 0xf6ead2, 0xffd23f); for (let k = 0; k < 9; k++) { const a = k / 8, x = -1.85 + a * 3.7, y = 2.5 + Math.sin(a * Math.PI) * 0.5; o.cor([0xe2574b, 0xf6c445, 0x5aa9d6, 0x74bd5a][k % 4], 0.7, 'pano', 0.06).bola(0.24, x, y, 0, 1, 1.1, 1, 0, 0, 0, 16); } o.cor(0x7dbf5c, 1, 'palha').bola(5, 0, -5.05, -6.2, 1.5, 1.1, 1, 0, 0, 0, 40); for (const [x, k] of [[-1.35, 0], [1.35, 2], [-2.1, 5], [2.1, 4]]) o.em(x, -0.02, -0.7 - Math.abs(x) * 0.2, () => FILHOTES[k](o), -x * 0.15, 0.95); },
  },
  /* trenó na neve, de noite, com a luz colorida no céu */
  gelo: {
    v: [6.4, 8, 9.4], total: [4, 7, 8],
    monta(o) { o.cor(0xd0604f, 0.5).cubo(0.78, 0.07, 1.1, 0, 0.17, -0.02, 0, 0, 0, 0.03).cor(0xf6e2b8, 0.6); for (const x of [-0.2, 0.2]) o.cubo(0.12, 0.012, 1.06, x, 0.24, -0.02, 0, 0, 0, 0.004); for (const l of [-1, 1]) o.cor(0x8a5f3c, 0.8, 'madeira').fio([[l * 0.34, 0.03, 0.56], [l * 0.34, 0.02, -0.35], [l * 0.34, 0.09, -0.66], [l * 0.34, 0.33, -0.78], [l * 0.34, 0.42, -0.62]], 0.035, 22).barra([l * 0.34, 0.03, 0.32], [l * 0.34, 0.18, 0.32], 0.03).barra([l * 0.34, 0.03, -0.3], [l * 0.34, 0.18, -0.3], 0.03); o.cor(0x8a5f3c, 0.8, 'madeira').barra([-0.34, 0.42, -0.62], [0.34, 0.42, -0.62], 0.03); },
    trecho(o, i) {
      o.cor(0xeaf2fb, 1, 'pedra', 0.05).cubo(4, 0.2, PASSO + 0.05, 0, -0.22, 0, 0, 0, 0, 0).cor(0xd3e3f4, 0.6, 'liso', 0.03); for (const x of [-0.53, 0.53]) o.cubo(0.05, 0.012, PASSO + 0.05, x, -0.023, 0, 0, 0, 0, 0);
      o.cor(0xf6faff, 1, 'pedra', 0.06); for (const l of [-1, 1]) { o.cubo(4.2, 0.5, PASSO + 0.05, l * 4.05, -0.42, 0, 0, 0, 0, 0); for (let k = 0; k < 7; k++) o.bola(0.62 + (k % 3) * 0.16, l * 2.3, -0.12, -5.6 + k * 1.86, 0.85, 0.5, 1.7, 0, 0, 0, 12).bola(1.4 + (k % 3) * 0.4, l * (5 + (k % 2) * 0.8), -0.2, -5.6 + k * 1.86, 1.2, 0.5, 1.2, 0, k, 0, 14); }
      for (let k = 0; k < 6; k++) { const l = k % 2 ? 1 : -1; o.em(l * (3.0 + ((k * 7 + i * 3) % 5) * 0.55), 0.05, -5.4 + k * 2.1, () => pinheiro(o), k, 0.95 + ((k + i) % 3) * 0.32); }
      const l = i % 2 ? 1 : -1; if (i === 0) o.em(l * 2.85, 0.02, 1.5, () => boneco(o), -l * 0.7, 0.62); if (i === 1) { o.em(l * 3.4, 0, -1.5, () => iglu(o), -l * 0.9, 1.05); o.em(l * 2.5, 0.02, 0.4, () => pinguim(o), -l * 0.6, 0.6); } if (i === 2) for (const z of [-3, 3]) { o.cor(0x6c5a4a, 0.8, 'madeira').tubo(0.04, 0.05, 1.3, l * 2.35, -0.05, z, 0, 0, 0, 8).cor(0xffdf9a, 0.4, 'liso', 0.8).bola(0.14, l * 2.35, 1.36, z).halo(l * 2.35, 1.36, z, 0xffd98a, 2, 0, 0.45); }
    },
    baixo: [(o) => { monte(o, 0, 0, 0.36, 0.75); monte(o, 0.24, 0.1, 0.22, 0.8); o.cor(0x9fb6cf, 1, 'pedra').bola(0.14, -0.1, 0.24, 0.12, 1.1, 0.7, 1); }, (o) => { tronco(o, 0x86634a, 0xdcbf96); o.cor(0xf6faff, 1, 'pedra', 0.06).bola(0.4, 0, 0.39, 0, 1.05, 0.2, 0.42, 0, 0, 0, 14); }],
    alto: [(o) => { o.em(0, 0, 0, () => pinheiro(o), 0, 0.92); }, (o) => { o.cor(0xa9d6ee, 0.15, 'liso', 0.12); for (const [x, h, r] of [[0, 1.25, 0.2], [-0.27, 0.8, 0.16], [0.27, 0.92, 0.17], [0.1, 0.55, 0.15]]) o.geo(new THREE.ConeGeometry(r, h, 6), new THREE.Matrix4().makeRotationZ(-x * 0.4).setPosition(x, h / 2, x === 0.1 ? 0.2 : 0)); monte(o, 0, 0.12, 0.34, 0.5); }],
    mola: (o) => { o.cor(0xf6faff, 1, 'pedra', 0.08).geo(new THREE.BoxGeometry(0.9, 0.09, 0.95), new THREE.Matrix4().makeRotationX(0.42).setPosition(0, 0.18, 0)).cor(0x7cc4ea, 0.4, 'liso', 0.2); for (const z of [-0.2, 0.12]) o.geo(new THREE.BoxGeometry(0.6, 0.012, 0.1), new THREE.Matrix4().makeRotationX(0.42).setPosition(0, 0.235 - z * 0.45, z)); o.halo(0, 0.4, 0, 0xffd23f, 0.9, 0, 0.25); },
    fim(o) { o.cor(0xf6faff, 1, 'pedra', 0.06).bola(5, 0, -5.02, -5.5, 1.5, 1.05, 1, 0, 0, 0, 40); o.em(0, 0, -2.6, () => iglu(o), 0, 1.35); for (const [x, t] of [[-1.4, 0.78], [1.4, 0.74], [-2.05, 0.6], [2.0, 0.62]]) o.em(x, -0.02, -0.9, () => pinguim(o), -x * 0.2, t); for (const l of [-1, 1]) o.em(l * 2.6, 0, -2.2, () => pinheiro(o), 0, 1.5); for (let k = 0; k < 11; k++) { const a = k / 10, x = -1.9 + a * 3.8, y = 2.5 - Math.sin(a * Math.PI) * 0.35; o.cor([0xffd27a, 0xf28a7a, 0x9adcf0][k % 3], 0.4, 'liso', 0.7).bola(0.075, x, y, -1, 1, 1.2, 1, 0, 0, 0, 9).halo(x, y, -0.95, [0xffd27a, 0xf28a7a, 0x9adcf0][k % 3], 0.6, k, 0.4); } },
  },
  /* escorregador de arco-íris, depois do dilúvio */
  arcoiris: {
    v: [6.2, 7.8, 9.2], total: [7, 7, 7],
    monta(o) { nuvem(o, 0, 0.0, 0, 1.5); o.cor(0xfdfaf4, 1, 'pano', 0.12).bola(0.42, 0, 0.12, 0.02, 1.1, 0.5, 1.25, 0, 0, 0, 18).bola(0.24, -0.32, 0.12, 0.2).bola(0.24, 0.32, 0.12, 0.2).bola(0.24, 0.02, 0.14, -0.42); },
    trecho(o, i) {
      ARCO.forEach(([, c], k) => o.cor(c, 0.45, 'liso', 0.1).cubo(0.545, 0.16, PASSO + 0.05, (k - 3) * 0.54, -0.18 + (k === 0 || k === 6 ? 0.05 : 0), 0, 0, 0, 0, 0));
      for (const l of [-1, 1]) { o.cor(0xffffff, 0.4, 'liso', 0.25).cubo(0.12, 0.2, PASSO + 0.05, l * 1.96, -0.14, 0, 0, 0, 0, 0); for (let k = 0; k < 4; k++) nuvem(o, l * (2.7 + ((k * 5 + i) % 4) * 0.7), -0.5 - (k % 2) * 0.5, -5.2 + k * 3.3, 2.1 + (k % 3) * 0.7); }
      for (let k = 0; k < 4; k++) { const l = k % 2 ? 1 : -1; o.cor(0xffe9a0, 0.5, 'liso', 0.5).forma(estrela(), 0.06, l * (2.6 + ((k * 3 + i) % 3) * 0.6), 1.4 + ((k * 7 + i * 2) % 5) * 0.55, -5 + k * 3, 0, 0, k, 0.14, 0.02, 4); }
      if (i === 1) for (const l of [-1, 1]) o.em(l * 3.4, 2.5 + l * 0.5, l * 2, () => { o.cor(0xffffff, 0.9, 'pano', 0.12).bola(0.2, 0, 0, 0, 1, 0.85, 1.5, 0, 0, 0, 14).bola(0.13, 0, 0.12, 0.26).cor(0xf0a030, 0.5).geo(new THREE.ConeGeometry(0.03, 0.09, 8), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.11, 0.41)).cor(0xf4f4fb, 0.9, 'pano', 0.12); for (const q of [-1, 1]) o.bola(0.2, q * 0.3, 0.1, -0.03, 1.5, 0.18, 0.8, 0, 0, q * 0.45, 12); o.cor(0x6aa84f, 0.8).barra([0, 0.09, 0.4], [0.16, 0.05, 0.44], 0.012).bola(0.05, 0.1, 0.09, 0.43, 1.4, 0.4, 0.8).bola(0.05, 0.17, 0.03, 0.44, 1.4, 0.4, 0.8); });
    },
    baixo: [(o) => { o.cor(0x9f9cc0, 1, 'pano').bola(0.28, 0, 0.16, 0, 1.2, 0.72, 0.9, 0, 0, 0, 14).bola(0.2, 0.3, 0.12, 0, 1, 0.8, 1).bola(0.2, -0.3, 0.12, 0, 1, 0.8, 1); for (const l of [-1, 1]) o.cor(0x3f3a5c, 0.5).bola(0.03, 0.09 * l, 0.2, 0.245, 1, 1.3, 0.5, 0, 0, 0, 8); }],
    alto: [(o) => { o.cor(0x8f8bb6, 1, 'pano'); for (const [x, y, r] of [[0, 0.85, 0.36], [0.34, 0.76, 0.26], [-0.34, 0.76, 0.26], [0.12, 1.08, 0.25]]) o.bola(r, x, y, 0, 1.05, 0.85, 0.8, 0, 0, 0, 14); for (let k = 0; k < 7; k++) o.cor(0x86c6ee, 0.25, 'liso', 0.15).bola(0.045, -0.36 + k * 0.12, 0.18 + ((k * 3) % 4) * 0.12, 0, 1, 1.7, 1, 0, 0, 0, 8); for (const l of [-1, 1]) o.cor(0x3f3a5c, 0.5).bola(0.04, 0.12 * l, 0.88, 0.285, 1, 1.3, 0.5, 0, 0, 0, 8); }],
    mola: (o) => mola4(o, 0xffffff, 0xffd23f),
    fim(o) { o.cor(0xfdfaf4, 1, 'pano', 0.1).bola(1, 0, -0.42, -2, 3, 0.45, 2.1, 0, 0, 0, 34); for (let k = 0; k < 9; k++) o.bola(0.5, -2.8 + k * 0.7, -0.42, -0.25 - Math.abs(k - 4) * 0.12, 1.1, 0.62, 0.9, 0, 0, 0, 16); o.em(0, 0, -2.2, () => arca(o), 0, 1.25); o.em(0, 0.2, -4.2, () => arcoiris(o), 0, 2.5); },
  },
};

interface Coisa { o: THREE.Object3D; r: number; z: number; h: number; tipo: 'certa' | 'errada' | 'livre' | 'estrela' | 'baixo' | 'alto' | 'mola'; foi: boolean; i: number; fila?: Fila }
interface Fila { q: Pergunta; feita: boolean }

export class Corre extends Sonho {
  perninhas = 0;
  private readonly t4: Tema4;
  private readonly v: number;
  private readonly trechos: THREE.Group[] = [];
  private vem: Coisa[] = [];
  private prox = -20; private vez = 0;
  private raia = 0; private x = 0; private y = 0; private vy = 0; private noChao = true;
  private tropeco = 0; private livre = 0; private pegou = 0; private turbo = 0; private final = 0; private anda = 0;
  private desce: { x: number; y: number; usado: boolean } | null = null;
  private readonly moldes: { e: THREE.Group; b: THREE.Group[]; a: THREE.Group[]; m: THREE.Group; c: THREE.Group };
  private readonly palavra: string;
  private montaria: THREE.Group | null = null;
  private chegada: THREE.Group | null = null;
  private agua: THREE.MeshStandardMaterial | null = null;
  private salvas: { o: THREE.Object3D; t: number; l: number }[] = [];
  private luz: THREE.Mesh | null = null;
  constructor(p: Palco, readonly tema: Lugar4) {
    super(p, 0.58);
    const t = (this.t4 = TEMAS[tema]), n = p.nivel;
    this.palavra = um(PALAVRAS[n]); this.v = t.v[n] + p.fase * 0.07; this.total = tema === 'gelo' ? this.palavra.length : t.total[n]; this.tolera = [2, 6]; p.meta(0, this.total);
    const faz = (f: (o: Obra) => void) => { const o = new Obra(); if (economia.leve) o.poupa = 0.6; f(o); return o.fecha(); };
    const N = Math.ceil(62 / PASSO), base = [0, 1, 2].map((i) => faz((o) => t.trecho(o, i)));
    for (let i = 0; i < N; i++) { const g = i < 3 ? base[i] : base[i % 3].clone(); g.position.z = 5 - i * PASSO; g.traverse((q) => { q.castShadow = false; }); this.mundo.add(g); this.trechos.push(g); }
    this.moldes = {
      e: faz((o) => o.cor(0xffd23f, 0.35, 'liso', 0.5).forma(estrela(), 0.09, 0, 0, 0, 0, 0, 0, 0.16, 0.03)), b: t.baixo.map(faz), a: t.alto.map(faz), m: faz(t.mola),
      c: faz((o) => { if (tema === 'mar') ovelhinha(o, 0, 0, 0, 1.15); else if (tema === 'arcoiris') o.cor(0xffffff, 0.3, 'liso', 0.35).aro(0.36, 0.05, 0, 0, 0, 0, 0, 0, 6.283, 30); else o.cor(0xfffaf0, 0.6, 'liso', 0.12).tubo(0.38, 0.38, 0.1, 0, 0, -0.05, Math.PI / 2, 0, 0, 36).cor(tema === 'gelo' ? 0x4f9fdc : 0xe8604f, 0.45, 'liso', 0.12).aro(0.39, 0.055, 0, 0, 0, 0, 0, 0, 6.283, 36); }),
    };
    if (t.monta) { this.montaria = faz(t.monta); this.g.add(this.montaria); this.m.capi.assento.y = 0.06; }
    if (tema === 'mar') this.paredes();
    if (tema === 'gelo') this.aurora();
    this.ela.pose = (q) => this.corpo(q);
    this.m.sol.position.set(2.2, 7.5, 5); this.m.sol.target.position.set(0, 0.5, -0.5); this.m.sol.target.updateMatrixWorld();
    p.fala(`so_${tema}`); this.pista();
  }
  vista() { return { alvo: v3(0, 1.45, -1.3), l: 3.75, a: 6, de: v3(0, 0.175, 1) }; }

  /* ---------- o mundo ---------- */
  /** As duas paredes de água: a pintura corre junto com o chão e a água nunca fecha o caminho. */
  private paredes(): void {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d')!, g = x.createLinearGradient(0, 256, 0, 0);
    [[0, '#1f6fa0'], [0.35, '#2f8dba'], [0.75, '#56b4d3'], [1, '#c9f0f4']].forEach(([a, b]) => g.addColorStop(a as number, b as string)); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 46; i++) { const a = (i * 53) % 256, h = 40 + ((i * 37) % 120), y = (i * 71) % 256; x.strokeStyle = `rgba(225,250,255,${0.1 + (i % 4) * 0.05})`; x.lineWidth = 2 + (i % 3) * 2; for (const d of [-256, 0, 256]) { x.beginPath(); x.moveTo(a + d, y - h / 2); x.bezierCurveTo(a + d + 16, y - h / 5, a + d - 16, y + h / 5, a + d + 6, y + h / 2); x.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(15, 1); this.agua = new THREE.MeshStandardMaterial({ map: t, roughness: 0.22, metalness: 0, side: THREE.DoubleSide });
    for (const l of [-1, 1]) { const p = new THREE.PlaneGeometry(66, 4.6, 66, 8), q = p.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getX(i), h = (q.getY(i) + 2.3) / 4.6; q.setXYZ(i, l * (2.72 + h * h * 0.62 + Math.sin(z * 0.9 + h * 2) * 0.05), h * 4.5 - 0.15, z - 26); } p.computeVertexNormals(); this.g.add(new THREE.Mesh(p, this.agua)); }
  }
  /** Luz colorida dançando no céu da neve. */
  private aurora(): void {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d')!; for (let i = 0; i < 128; i++) { const a = i / 127, g = x.createLinearGradient(0, 128, 0, 0), y = 0.35 + Math.sin(a * 9) * 0.12; g.addColorStop(0, 'rgba(90,240,190,0)'); g.addColorStop(y, `rgba(110,250,200,${0.5 * Math.sin(a * Math.PI)})`); g.addColorStop(Math.min(1, y + 0.4), `rgba(150,120,240,${0.32 * Math.sin(a * Math.PI)})`); g.addColorStop(1, 'rgba(150,120,240,0)'); x.fillStyle = g; x.fillRect(i * 2, 0, 2, 128); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 14), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.position.set(0, 7.5, -50); m.renderOrder = -1; this.g.add(m); this.luz = m;
  }
  /* ---------- perguntas ---------- */
  private pergunta(): Pergunta {
    const n = this.nivel, k = this.feito;
    if (this.tema === 'gelo') { const l = this.palavra[k], falsas = 'ABCDEGIJLMNOPRSTUV'.split('').filter((c) => c !== l && c !== SEM[l]); return { mostra: this.palavra.split('').map((c, i) => `<i class="${i < k ? 'ja' : i === k ? 'vez' : ''}">${i < k || (i === k && n < 2) ? c : i === k ? '?' : ''}</i>`).join(''), certa: l, outras: mistura(falsas).slice(0, 2) }; }
    if (this.tema === 'arcoiris') { const o = mistura([0, 1, 2, 3, 4, 5, 6].filter((q) => Math.abs(q - k) > (n < 2 ? 1 : 0))); return { mostra: ARCO.map(([, c], i) => `<i class="cor${i === k ? ' vez' : ''}" style="background:${i < k || (i === k && n < 2) ? '#' + c.toString(16).padStart(6, '0') : ''}">${i === k && n === 2 ? '?' : ''}</i>`).join('') + (n < 2 ? '' : ''), certa: String(k), outras: o.slice(0, 2).map(String) }; }
    let a: number, b: number, r: number, t: string;
    if (n === 0) { r = inteiro(1, 5); t = `<b class="bolas">${'<u></u>'.repeat(r)}</b>`; }
    else if (n === 1) { if (Math.random() < 0.6) { a = inteiro(2, 9); b = inteiro(1, 9); r = a + b; t = `<b>${a} + ${b} = ?</b>`; } else { a = inteiro(5, 12); b = inteiro(1, a - 1); r = a - b; t = `<b>${a} − ${b} = ?</b>`; } }
    else if (Math.random() < 0.65) { a = inteiro(2, 9); b = inteiro(2, 9); r = a * b; t = `<b>${a} × ${b} = ?</b>`; } else { b = inteiro(2, 9); r = inteiro(2, 9); t = `<b>${b * r} ÷ ${b} = ?</b>`; }
    const f = new Set<number>(); while (f.size < 2) { const d = r + um(n === 2 ? [-10, -2, -1, 1, 2, 10, 3] : [-2, -1, 1, 2]); if (d > 0 && d !== r) f.add(d); }
    return { mostra: t, certa: String(r), outras: [...f].map(String) };
  }
  private pista(): void { if (this.tema === 'mar') return; const f = this.vem.find((q) => q.fila && !q.fila.feita)?.fila; this.pede(f && !this.final ? f.q.mostra : ''); }
  private poeCoisa(o: THREE.Object3D, r: number, z: number, h: number, q: Partial<Coisa>): Coisa { o.position.set(r * RAIA, h, z); this.g.add(o); const c: Coisa = { o, r, z, h, tipo: 'estrela', foi: false, i: Math.random() * 6, ...q }; this.vem.push(c); return c; }
  private portal(z: number): void {
    const q = this.pergunta(), fila: Fila = { q, feita: false }, l = mistura([-1, 0, 1]), op = [q.certa, ...q.outras].slice(0, this.nivel === 0 ? 2 : 3);
    op.forEach((t, i) => {
      const g = new THREE.Group(); g.add(this.moldes.c.clone());
      if (this.tema === 'arcoiris') { const e = new Obra(); e.cor(ARCO[+t][1], 0.25, 'liso', 0.22).bola(0.31, 0, 0, 0, 1, 1, 1, 0, 0, 0, 26); const b = e.fecha(); b.userData.meu = true; g.add(b); }
      else { const n = etiqueta(t, 0.62, 0.52, '#4a2a18'); n.position.z = 0.09; g.add(n); }
      g.scale.setScalar(1.22); this.poeCoisa(g, l[i], z, 0.78, { tipo: i ? 'errada' : 'certa', fila });
    });
    this.pista();
  }
  private leva4(z: number): void {
    const { nivel: n, tema, moldes: m } = this, k = this.vez++, l = mistura([-1, 0, 1]);
    if (k % 2 === 0) {
      if (tema === 'mar') { this.poeCoisa(m.c.clone(), l[0], z, 0, { tipo: 'livre' }); if (n) this.poeCoisa(m.c.clone(), l[1], z - 5, 0, { tipo: 'livre' }); }
      else if (!this.vem.some((q) => q.fila && !q.fila.feita)) this.portal(z);
      else for (let i = 0; i < 4; i++) this.poeCoisa(m.e.clone(), l[0], z - i * 1.1, 0.5, {});
      return;
    }
    if (k % 6 === 3) { // trampolim: estrelas bem no alto
      this.poeCoisa(m.m.clone(), l[0], z, 0, { tipo: 'mola' }); const T = 1.02, v = this.v; for (let i = 1; i < 6; i++) { const t = (i / 6) * T; this.poeCoisa(m.e.clone(), l[0], z - t * v, 0.45 + 11 * t - 11 * t * t, {}); }
      if (n) this.poeCoisa(um(m.a).clone(), l[1], z, 0, { tipo: 'alto' }); return;
    }
    const baixo = (r: number) => { this.poeCoisa(um(m.b).clone(), r, z, 0, { tipo: 'baixo' }); for (const [d, h] of [[1.4, 0.95], [0, 1.45], [-1.4, 0.95]]) this.poeCoisa(m.e.clone(), r, z + d, h, {}); }, alto = (r: number) => this.poeCoisa(um(m.a).clone(), r, z, 0, { tipo: 'alto' });
    if (n === 0) { if (k % 4 === 1) baixo(l[0]); else alto(l[0]); return; }
    baixo(l[0]); alto(l[1]); if (n === 2 && k % 4 === 1) alto(l[2]);
  }

  /* ---------- a criança ---------- */
  private salta(v = 7.3): void { if (!this.noChao && v < 9) return; this.vy = v; this.noChao = false; this.m.som.fx('pulo', 0.3, v > 9 ? 1.25 : 1); }
  private muda(l: number): void { const r = THREE.MathUtils.clamp(this.raia + l, -1, 1); if (r !== this.raia) { this.raia = r; this.m.som.fx('vento', 0.12, 1.5); } }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') { this.desce = { x: d.x, y: d.y, usado: false }; return; }
    const o = this.desce; if (!o) return;
    const dx = d.x - o.x, dy = d.y - o.y;
    if (tipo === 'anda') {
      if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) { this.muda(Math.sign(dx)); this.desce = { x: d.x, y: d.y, usado: true }; }
      else if (dy < -30 && -dy > Math.abs(dx)) { this.salta(); this.desce = { x: d.x, y: d.y, usado: true }; }
      return;
    }
    if (!o.usado && Math.hypot(dx, dy) < 22) { const m = this.m.medida.l / 2; if (Math.abs(d.x - m) > this.m.medida.l * 0.19) this.muda(Math.sign(d.x - m)); else this.salta(); }
    this.desce = null;
  };

  /* ---------- a cada instante ---------- */
  private corpo(q: Parameters<NonNullable<Sonho['ela']['pose']>>[0]): void {
    if (this.final > 1.4) return;
    const r = this.tropeco > 0 ? Math.sin(this.tropeco * 26) * 0.22 : 0;
    if (this.montaria) { if (!this.noChao) for (const l of [1, -1] as const) q.braco(l, 2.2, 0.3); q.gira('cabeca', -0.08, r, 0); return; }
    if (!this.noChao) { q.cala(1); for (const l of [1, -1] as const) q.braco(l, 1.9, 0.35); q.gira('peE', 0.5, 0, 0); q.gira('peD', -0.3, 0, 0); }
    q.gira('cabeca', -0.12, r, 0); q.gira('peito', 0.1, 0, 0);
  }
  private topa(q: Coisa): void {
    const p = q.o.position.clone().setY(Math.max(0.5, q.h));
    if (q.tipo === 'estrela') { q.foi = true; this.some(q.o, 0, 0.14); this.p.ganha(2, p.add(v3(0, 0.3, 0)), '#ffe27a'); this.m.som.sino(784 + (this.pegou++ % 5) * 88); return; }
    if (q.tipo === 'mola') { q.foi = true; this.salta(11); this.faisca(p, 6, 0.9); this.anima(0.3, (k) => q.o.scale.set(1, 1 - Math.sin(k * Math.PI) * 0.5, 1)); return; }
    if (q.tipo === 'baixo' || q.tipo === 'alto') {
      // tropeçou: a coisa sai do caminho com um puf e ela segue mais devagar
      q.foi = true; if (this.livre > 0) { this.some(q.o, 0, 0.12); return; }
      this.livre = 1.4; this.tropeco = 0.7; this.erros++; this.seguidos = 0; this.m.som.fx('boing', 0.3, 0.85); for (let i = 0; i < 8; i++) this.m.solta('espuma', p.clone(), sorteio(0.08, 0.16), v3(sorteio(-1.4, 1.4), sorteio(0.4, 1.6), sorteio(-0.6, 0.8)), 0.6, 1); this.some(q.o, 0, 0.14); return;
    }
    if (q.fila) q.fila.feita = true;
    if (q.tipo === 'errada') { q.foi = true; this.errou(q.o); for (const v of this.vem) if (v.fila === q.fila && v !== q) this.some(v.o, 0.25); return; }
    q.foi = true; this.turbo = 1.3; this.faisca(p, 10, 1.1);
    if (q.tipo === 'livre') { this.vem.splice(this.vem.indexOf(q), 1); this.salvas.push({ o: q.o, t: 0, l: this.salvas.length % 2 ? 1 : -1 }); }
    else { for (const v of this.vem) if (v.fila === q.fila) this.some(v.o, v === q ? 0 : 0.1, 0.24); }
    const acaba = this.feito + 1 >= this.total; this.acertou(p, 14, !acaba);
    if (acaba) { this.feito++; this.p.meta(this.feito, this.total); this.termina(); }
    if (this.tema === 'arcoiris') this.p.letreiro(ARCO[+q.fila!.q.certa][0] + '!', p.add(v3(0, 0.6, 0)), '#fff3c4');
  }
  private termina(): void {
    this.final = 0.001; for (const q of this.vem) if (!q.foi) this.some(q.o); this.vem = []; this.pede('');
    const o = new Obra(); if (economia.leve) o.poupa = 0.6; this.t4.fim(o); this.chegada = o.fecha(); this.chegada.position.z = -24; this.g.add(this.chegada);
    this.p.fala(`so_${this.tema}_f`); this.vence(2.2);
  }
  passo(dt: number): number { super.passo(dt); return this.anda; }
  protected roda(dt: number): void {
    const { ela } = this; this.tropeco = Math.max(0, this.tropeco - dt); this.livre = Math.max(0, this.livre - dt); this.turbo = Math.max(0, this.turbo - dt);
    // velocidade: um embalo quando acerta, mais devagar quando tropeça, e freia até a chegada
    let dz: number;
    if (this.final) { const D = 22.4, T = 2.3, a = Math.min(1, this.final / T); this.final += dt; const b = Math.min(1, this.final / T), s = (k: number) => 1 - (1 - k) ** 2; dz = (s(b) - s(a)) * D; }
    else dz = this.v * (this.tropeco > 0 ? 0.45 : 1 + Math.min(1, this.turbo * 2) * 0.22) * dt;
    this.prox += dz;
    for (const g of this.trechos) { g.position.z += dz; if (g.position.z > 5 + PASSO) g.position.z -= this.trechos.length * PASSO; }
    if (this.chegada) this.chegada.position.z += dz;
    if (this.agua?.map) this.agua.map.offset.x -= dz * (15 / 66);
    if (this.luz) { this.luz.position.x = Math.sin(this.t * 0.2) * 3; (this.luz.material as THREE.MeshBasicMaterial).opacity = 0.8 + Math.sin(this.t * 0.9) * 0.2; }
    if (!this.final) while (this.prox > LONGE) { this.leva4(this.prox); this.prox -= [13, 11.5, 10.5][this.nivel]; if (this.prox < LONGE - 20) break; }
    // ela
    if (this.final > 0.6) this.raia = 0;
    const x0 = this.x; this.x += (this.raia * RAIA - this.x) * (1 - Math.exp(-dt * 11)); const vx = (this.x - x0) / Math.max(0.001, dt);
    if (!this.noChao) { this.vy -= 22 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; this.noChao = true; this.ela.c.freia(2.4); this.m.som.fx('passo', 0.22, 0.9); } }
    if (this.nivel === 0 && this.noChao && !this.final) { const b = this.vem.find((q) => !q.foi && q.tipo === 'baixo' && q.r === this.raia && q.z < 0 && q.z > -this.v * 0.3); if (b) this.salta(); } // os menores pulam sozinhos
    const vira = this.final ? macio(THREE.MathUtils.clamp((this.final - 1.5) / 0.7, 0, 1)) : 0, sobe = this.montaria ? 0.13 : 0;
    ela.angulo = Math.PI * (1 - vira); ela.c.raiz.rotation.y = ela.angulo; ela.c.raiz.rotation.z = THREE.MathUtils.clamp(vx * 0.045, -0.24, 0.24) * (1 - vira); ela.c.raiz.rotation.x = this.montaria ? 0 : (0.12 + (this.noChao ? 0 : -this.vy * 0.018)) * (1 - vira);
    ela.p.set(this.x, this.y + CHAO + sobe, 0); ela.chao = ela.p.y;
    if (this.montaria) { this.montaria.position.set(this.x, this.y + CHAO, 0); this.montaria.rotation.set(this.noChao ? 0 : this.vy * 0.03, Math.PI * 0 - vx * 0.03, ela.c.raiz.rotation.z * -1 * (ela.angulo > 1.5 ? 1 : 0)); if (this.noChao && !this.final && Math.random() < dt * 14) this.m.solta('espuma', v3(this.x + sorteio(-0.35, 0.35), 0.05, 0.6), sorteio(0.05, 0.1), v3(sorteio(-0.7, 0.7), sorteio(0.4, 1), 1.6), 0.45, 1.6); }
    else if (this.noChao && !this.final && Math.random() < dt * 7) this.m.solta('espuma', v3(this.x + sorteio(-0.2, 0.2), 0.03, 0.25), sorteio(0.04, 0.08), v3(sorteio(-0.4, 0.4), sorteio(0.2, 0.6), 1.4), 0.4, 0.8);
    this.anda = this.montaria || !this.noChao ? 0 : this.final ? Math.max(0, 1 - this.final / 2) : 1; this.perninhas = this.anda > 0.05 ? 1.7 + this.anda * 1.9 : 0;
    this.p.olhar.set(0, 0.05);
    // o que vem pela frente
    for (const q of this.vem.slice()) {
      q.z += dz; if (!q.foi || q.tipo === 'mola') { q.o.position.z = q.z; if (q.tipo === 'estrela') { q.o.rotation.y = Math.sin(this.t * 3 + q.i) * 0.8; } else if (q.fila) q.o.position.y = q.h + Math.sin(this.t * 2.4 + q.i) * 0.05; else if (q.tipo === 'livre') q.o.position.y = Math.abs(Math.sin(this.t * 5 + q.i)) * 0.1; }
      if (!q.foi && !this.final && q.z > -0.42 && q.z < 0.42) {
        const dx = Math.abs(q.r * RAIA - this.x), dy = q.tipo === 'estrela' ? Math.abs(this.y + 0.5 - q.h) : 0, alto = q.tipo === 'baixo' ? 0.36 : q.tipo === 'alto' ? 1.5 : q.tipo === 'mola' ? 0.4 : 99;
        if (dx < (q.tipo === 'estrela' ? 0.5 : 0.52) && dy < 0.62 && this.y < alto) this.topa(q);
      }
      if (q.fila && !q.fila.feita && q.z > 0.6) { q.fila.feita = true; this.pista(); }
      if (q.z > 0.8 && (!q.foi || q.tipo === 'mola')) q.o.scale.setScalar(Math.max(0.01, 1 - (q.z - 0.8) / 1.5));
      if (q.z > 3.4) { this.vem.splice(this.vem.indexOf(q), 1); q.o.removeFromParent(); }
    }
    if (this.vem.length && this.tema !== 'mar') this.pista();
    // a ovelhinha achada sai correndo na frente, pela beirada
    for (const s of this.salvas.slice()) { s.t += dt; const k = Math.min(1, s.t / 0.5); s.o.position.x += (s.l * 1.85 - s.o.position.x) * (1 - Math.exp(-dt * 7)); s.o.position.z -= dt * (this.final ? 2 : 1 + s.t * 5); s.o.position.y = Math.sin(k * Math.PI) * 0.8 + Math.abs(Math.sin(s.t * 11)) * 0.14 * k; s.o.rotation.y = Math.PI * macio(k); if (s.t > 3.4 || this.final > 0.5) { this.salvas.splice(this.salvas.indexOf(s), 1); this.some(s.o); } }
  }
  piloto(): void {
    if (this.final) return; const perto = (q: Coisa) => !q.foi && q.z < 0.4 && q.z > -this.v * 1.15;
    const alvo = this.vem.filter((q) => perto(q) && (q.tipo === 'certa' || q.tipo === 'livre' || q.tipo === 'mola')).sort((a, b) => b.z - a.z)[0] ?? this.vem.filter((q) => perto(q) && q.tipo === 'estrela').sort((a, b) => b.z - a.z)[0];
    const ruim = (r: number) => this.vem.some((q) => perto(q) && q.r === r && (q.tipo === 'alto' || q.tipo === 'errada') && (!alvo || q.z >= alvo.z - 1.2));
    let r = alvo ? alvo.r : this.raia; if (ruim(r)) r = [-1, 0, 1].filter((x) => !ruim(x)).sort((a, b) => Math.abs(a - this.raia) - Math.abs(b - this.raia))[0] ?? r;
    if (r !== this.raia) this.raia += Math.sign(r - this.raia);
    if (this.vem.some((q) => !q.foi && q.tipo === 'baixo' && q.r === this.raia && q.z < 0 && q.z > -this.v * 0.3)) this.salta();
  }
  gesto() {
    const q = this.vem.find((x) => !x.foi && (x.tipo === 'certa' || x.tipo === 'livre') && x.z < -2 && x.z > -24); if (!q || q.r === this.raia) return null;
    const l = Math.sign(q.r - this.raia); return { de: v3(this.x, 0.5, 0.3), ate: v3(this.x + l * 0.95, 0.5, 0.3) };
  }
  acaba(): void {
    const { e, b, a, m, c } = this.moldes; [e, ...b, ...a, m, c].forEach(solta3D); this.m.capi.assento.set(0, 0, 0);
    for (const q of [this.agua, this.luz?.material as THREE.MeshBasicMaterial | undefined]) { q?.map?.dispose(); q?.dispose(); }
    this.ela.c.raiz.rotation.set(0, 0, 0); super.acaba();
  }
}
