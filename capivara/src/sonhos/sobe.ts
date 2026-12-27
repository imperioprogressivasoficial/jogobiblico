/** Sonhos de subir: ela quica sozinha de degrau em degrau e a criança leva com o dedo. Ninguém cai: uma nuvem segura e joga de volta. */
import * as THREE from 'three';
import { Anjinho, ANJOS, buscaAnjos } from '../anjos';
import { economia, Obra, solta3D } from '../festas/obra';
import type { Dedo, Palco } from '../jogos/nucleo';
import { etiqueta, inteiro, mistura, mola, um } from '../jogos/novos/base';
import { astronauta, estrelinha, foguete, planeta } from '../mundos/espaco';
import { sobeCeu, Sonho, sorteio, v3 } from './base';

type Lugar3 = 'escada' | 'feijao' | 'lua';
/** O que se junta no caminho, e se tem ordem certa. */
export interface Pedido { itens: string[]; ordem: boolean; /** Um errado para pôr ao lado do certo. */ outro(certo: string, i: number): string }
interface Tema3 { g: number; pulo: number; degrau(o: Obra, w: number, tipo: number): void; mola(o: Obra, w: number): void; coisa(o: Obra): void; altoCoisa: number; tinta: string; lado(o: Obra, i: number): void; chao(o: Obra): void; fim(o: Obra): void; pedido(n: 0 | 1 | 2, f: number): Pedido; musica: string }

const LETRAS = 'ABCDEFGHIJLMNOPRSTUV';
const nuvem = (o: Obra, x: number, y: number, z: number, t: number, cor = 0xffffff, luz = 0.12) => { o.cor(cor, 1, 'pano', luz); for (const [a, b, c, r] of [[0, 0, 0, 0.42], [-0.46, -0.06, 0.02, 0.3], [0.47, -0.05, 0, 0.32], [-0.2, 0.2, -0.06, 0.3], [0.24, 0.17, -0.04, 0.27], [-0.8, -0.13, 0, 0.18], [0.82, -0.12, 0, 0.2]]) o.bola(r * t, x + a * t, y + b * t, z + c * t, 1.1, 0.72, 0.8, 0, 0, 0, 14); };
/** Chão de nuvem da chegada: o topo fica em zero e nada sobe na frente dela. */
const patamar = (o: Obra, luz = 0.16) => { o.cor(0xffffff, 1, 'pano', luz).bola(1, 0, -0.3, -0.45, 2.35, 0.3, 1.0, 0, 0, 0, 34); for (const [x, y, z, r] of [[-1.7, -0.36, 0.2, 0.34], [-1.05, -0.42, 0.42, 0.36], [-0.35, -0.46, 0.5, 0.38], [0.4, -0.44, 0.5, 0.36], [1.1, -0.42, 0.4, 0.37], [1.75, -0.35, 0.18, 0.33], [-2.15, -0.3, -0.4, 0.42], [2.2, -0.3, -0.4, 0.42]]) o.bola(r, x, y, z, 1.25, 0.78, 0.8, 0, 0, 0, 16); };
/** Folha do pé de feijão, deitada: a largura inteira é `w`. */
function folhona(o: Obra, w: number, cor: number): void {
  const s = new THREE.Shape(), a = w / 2; s.moveTo(-a, 0); s.bezierCurveTo(-a * 0.7, 0.42, a * 0.3, 0.46, a, 0.02); s.bezierCurveTo(a * 0.3, -0.44, -a * 0.7, -0.4, -a, 0);
  o.cor(cor, 0.8).forma(s, 0.05, 0, -0.06, 0.06, -Math.PI / 2 + 0.1, 0, 0, 1, 0.03, 16).cor(0xa9d873, 0.8).barra([-a * 0.94, -0.012, 0.07], [a * 0.94, -0.012, 0.05], 0.018, 0.012, 7);
  for (const k of [-0.5, -0.1, 0.3]) for (const l of [-1, 1]) o.barra([k * a, -0.012, 0.06], [k * a + 0.16, -0.02, 0.06 + l * 0.24], 0.011, 0.006, 6);
}
const TEMAS: Record<Lugar3, Tema3> = {
  /* a escada de Jacó: degraus de luz, com nuvens nas pontas */
  escada: {
    g: 9.6, pulo: 5.7, altoCoisa: 0.62, tinta: '#9a4a1c', musica: 'igreja',
    degrau(o, w, tipo) {
      o.cor(0xffe7ae, 0.45, 'liso', 0.42).cubo(w, 0.13, 0.56, 0, -0.13, 0, 0, 0, 0, 0.06).cor(0xffc24d, 0.35, 'liso', 0.35).cubo(w + 0.06, 0.05, 0.6, 0, -0.17, 0, 0, 0, 0, 0.025);
      for (const l of [-1, 1]) { o.cor(0xffffff, 1, 'pano', 0.16); for (const [a, b, r] of tipo ? [[0, -0.1, 0.17], [0.16, -0.14, 0.12], [-0.13, -0.15, 0.13]] : [[0, -0.12, 0.15], [-0.14, -0.15, 0.11]]) o.bola(r, l * (w / 2 + a * l * l - 0.02), b, 0.16, 1.15, 0.8, 0.9, 0, 0, 0, 12); }
      o.halo(0, -0.05, 0.1, 0xffe2a0, w * 1.5, 0, 0.3);
    },
    mola(o, w) { nuvem(o, 0, -0.16, 0, w * 0.62, 0xffffff, 0.2); o.cor(0xffd36b, 0.35, 'liso', 0.4).aro(w * 0.36, 0.035, 0, 0.02, 0.05, Math.PI / 2, 0, 0, 6.283, 30).halo(0, 0.05, 0.1, 0xfff0c0, w * 1.6, 0, 0.35); },
    coisa(o) { o.cor(0xffd23f, 0.32, 'liso', 0.55).bola(0.25, 0, 0, 0, 1, 1, 0.5, 0, 0, 0, 26).cor(0xffffff, 0.4, 'liso', 0.5); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.barra([Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0], [Math.cos(a) * (i % 2 ? 0.36 : 0.42), Math.sin(a) * (i % 2 ? 0.36 : 0.42), 0], 0.022, 0.008, 6); } o.halo(0, 0, 0.05, 0xffe9a8, 1.5, 0, 0.5); },
    lado(o, i) {
      for (const l of [-1, 1]) o.cor(0xffd98a, 0.4, 'liso', 0.4).tubo(0.055, 0.055, 7.02, l * 1.25, 0, -1.1, 0, 0, 0, 14).cor(0xffb84a, 0.35, 'liso', 0.3).tubo(0.085, 0.085, 0.12, l * 1.25, 0.2, -1.1, 0, 0, 0, 14).tubo(0.085, 0.085, 0.12, l * 1.25, 3.7, -1.1, 0, 0, 0, 14);
      for (let k = 0; k < 8; k++) o.cor(0xffe9bd, 0.45, 'liso', 0.32).barra([-1.25, 0.4 + k * 0.875, -1.1], [1.25, 0.4 + k * 0.875, -1.1], 0.036, 0.036, 9);
      for (const [x, y, t] of [[-2.3, 1.2, 1.1], [2.35, 3.4, 1.25], [-2.2, 5.6, 0.95]]) nuvem(o, x * (i % 2 ? -1 : 1), y, -1.9, t, 0xf4ecff, 0.08);
    },
    chao(o) {
      o.cor(0xd9a86a, 1, 'pedra').bola(5, 0, -4.98, -0.6, 1.25, 1, 0.7, 0, 0, 0, 44).cor(0xc99556, 1, 'pedra').bola(3.4, -2.6, -3.3, -2.4, 1.2, 1, 0.8, 0, 0, 0, 30).bola(3.2, 2.9, -3.2, -2.6, 1.2, 1, 0.8, 0, 0, 0, 30);
      o.cor(0xb7a892, 0.95, 'pedra').bola(0.26, 0.85, 0.02, 0.1, 1.35, 0.72, 1).bola(0.17, 1.24, -0.03, 0.24, 1.2, 0.8, 1).bola(0.14, -1.25, -0.04, 0.2, 1.2, 0.8, 1);
      for (const [x, z] of [[-1.05, 0.05], [1.45, -0.2]]) for (let k = 0; k < 6; k++) o.cor(0x7f9a57, 0.95, 'palha', 0, 0, 0.6).barra([x, -0.05, z], [x + (k - 2.5) * 0.07, 0.26 + (k % 3) * 0.06, z + 0.04], 0.016, 0.004, 5);
    },
    fim(o) {
      patamar(o, 0.2);
      o.cor(0xffd98a, 0.35, 'liso', 0.45); for (const l of [-1, 1]) o.tubo(0.12, 0.14, 1.75, l * 1.02, -0.1, -0.75, 0, 0, 0, 20).cor(0xfff1cf, 0.4, 'liso', 0.45).bola(0.19, l * 1.02, 1.7, -0.75).cor(0xffd98a, 0.35, 'liso', 0.45);
      o.aro(1.02, 0.11, 0, 1.62, -0.75, 0, 0, 0, Math.PI, 34); for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI; o.cor(0xffffff, 0.5, 'liso', 0.5).bola(0.075, Math.cos(a) * 1.24, 1.62 + Math.sin(a) * 1.24, -0.75, 1, 1, 1, 0, 0, 0, 10); }
      o.halo(0, 1.35, -1.1, 0xfff3c8, 6.5, 0, 0.75).halo(0, 1.35, -1, 0xffffff, 3, 0, 0.6);
    },
    pedido: (n) => ({ itens: mistura(['Amor', 'Alegria', 'Paz', 'Paciência', 'Gentileza', 'Bondade', 'Fé', 'Mansidão', 'Domínio próprio']).slice(0, [6, 8, 9][n]), ordem: false, outro: (c) => c }),
  },
  /* o pé de feijão gigante: folhas e ovos de ouro, contando */
  feijao: {
    g: 9.8, pulo: 5.75, altoCoisa: 0.36, tinta: '#7a3d10', musica: 'quintal',
    degrau(o, w, tipo) { folhona(o, w, [0x4f9f3f, 0x62b04a, 0x3f8f3a][tipo % 3]); o.cor(0x4a8a35, 0.85).fio([[0, -0.1, -0.05], [0.05, -0.22, -0.4], [0, -0.3, -0.85]], 0.04, 12); },
    mola(o, w) { o.cor(0xe8604f, 0.6).geo(new THREE.SphereGeometry(w * 0.5, 26, 12, 0, 6.2832, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1, 0.55, 0.85).setPosition(0, -0.27, 0)).cor(0xfff3dc, 0.8).tubo(0.15, 0.19, 0.4, 0, -0.62, 0, 0, 0, 0, 18).cor(0xfff8ea, 0.7); for (const [x, y, z, r] of [[-0.24, -0.09, 0.26, 0.085], [0.2, -0.12, 0.3, 0.07], [0.02, 0.0, 0.05, 0.08], [0.38, -0.17, 0.1, 0.06], [-0.42, -0.19, 0.12, 0.06]]) o.bola(r, x * w, y * w * 1.0 + 0.01, z * w, 1, 0.6, 1, 0, 0, 0, 12); },
    coisa(o) { o.cor(0xffcb3d, 0.24, 'liso', 0.22).torno([[0.001, -0.3], [0.13, -0.27], [0.23, -0.14], [0.255, 0], [0.22, 0.15], [0.13, 0.28], [0.001, 0.34]], 0, 0, 0, 28).halo(0, 0, 0.1, 0xffe08a, 1.1, 0, 0.32); },
    lado(o, i) {
      const voltas = (y: number, f: number, r: number): [number, number, number] => [Math.sin((y / 7) * 6.2832 + f) * r, y, -1.0 + Math.cos((y / 7) * 6.2832 + f) * r * 0.55];
      for (const [f, r, g] of [[0, 0.24, 0.17], [Math.PI, 0.24, 0.15], [1.6, 0.34, 0.06]] as const) o.cor([0x5fa845, 0x4c9139, 0x86c25a][f ? (f > 2 ? 1 : 2) : 0], 0.85).fio(Array.from({ length: 15 }, (_, k) => voltas(-0.05 + k * 0.5078, f, r)), g, 70);
      for (let k = 0; k < 5; k++) { const y = 0.7 + k * 1.35, l = (k + i) % 2 ? 1 : -1; o.em(l * 0.55, y, -1.0, () => folhona(o, 0.8, [0x6fba55, 0x4f9f3f][k % 2]), l > 0 ? 0.3 : Math.PI - 0.3, 1, 0, l * 0.35); o.cor(0x86c25a, 0.8).fio(Array.from({ length: 14 }, (_, q) => [-l * (0.35 + Math.sin(q * 0.75) * 0.1 * (1 + q * 0.05) + q * 0.022), y + 0.5 + Math.cos(q * 0.75) * 0.1, -0.9] as [number, number, number]), 0.02, 40); }
      for (const [x, y, t] of [[2.3, 1.9, 1.05], [-2.35, 5.2, 1.2]]) nuvem(o, x * (i % 2 ? -1 : 1), y, -2.1, t, 0xffffff, 0.1);
    },
    chao(o) {
      o.cor(0x79b356, 1, 'palha').bola(5, 0, -4.98, -0.6, 1.3, 1, 0.7, 0, 0, 0, 44).cor(0x669f49, 1, 'palha').bola(3.4, -2.8, -3.2, -2.6, 1.2, 1, 0.8, 0, 0, 0, 30).bola(3.2, 2.9, -3.25, -2.8, 1.2, 1, 0.8, 0, 0, 0, 30);
      o.cor(0x8a5a34, 1, 'pedra').bola(0.75, 0, -0.1, -1, 1.2, 0.35, 0.9);
      for (const [x, z, c] of [[-1.2, 0.2, 0xffffff], [1.2, 0.1, 0xffc93d], [-0.8, -0.35, 0xf08fb0], [1.55, -0.3, 0xffffff]] as const) { o.cor(0x4c9139, 0.9).barra([x, -0.1, z], [x, 0.16, z], 0.013, 0.01, 5).cor(c, 0.8); for (let k = 0; k < 6; k++) o.bola(0.05, x + Math.cos(k * 1.047) * 0.06, 0.18 + Math.sin(k * 1.047) * 0.06, z + 0.01, 1, 1, 0.5, 0, 0, 0, 8); o.cor(0xf0a92e, 0.8).bola(0.04, x, 0.18, z + 0.03, 1, 1, 0.6, 0, 0, 0, 8); }
    },
    fim(o) {
      patamar(o, 0.14);
      const torre = (x: number, h: number, r: number, z: number) => { o.cor(0xf0dcc0, 0.9, 'pedra', 0.06).tubo(r, r * 1.06, h, x, -0.2, z, 0, 0, 0, 24).cor(0xe3c9a6, 0.9, 'pedra', 0.05).tubo(r * 1.14, r * 1.14, 0.12, x, h - 0.28, z, 0, 0, 0, 24).cor(0x8d6bc4, 0.6, 'liso', 0.1).tubo(0.012, r * 1.24, r * 1.9, x, h - 0.16, z, 0, 0, 0, 24).cor(0xffc93d, 0.35, 'liso', 0.3).bola(0.06, x, h + r * 1.9 - 0.14, z, 1, 1, 1, 0, 0, 0, 10).cor(0x5b4a86, 0.5).bola(r * 0.32, x, h * 0.62, z + r * 0.86, 1, 1.35, 0.4, 0, 0, 0, 14); };
      torre(-1.15, 1.7, 0.34, -1.15); torre(1.15, 1.7, 0.34, -1.15); torre(0, 2.35, 0.46, -1.5);
      o.cor(0xf5e4cb, 0.9, 'pedra', 0.06).cubo(2.0, 1.1, 0.5, 0, -0.2, -1.15, 0, 0, 0, 0.05).cor(0xe3c9a6, 0.9, 'pedra', 0.05); for (let k = 0; k < 6; k++) o.cubo(0.2, 0.2, 0.52, -0.83 + k * 0.332, 0.9, -1.15, 0, 0, 0, 0.03);
      o.cor(0x8a5a34, 0.8, 'madeira').tubo(0.3, 0.3, 0.06, 0, 0.35, -0.89, Math.PI / 2, 0, 0, 24).cubo(0.6, 0.55, 0.06, 0, -0.2, -0.89, 0, 0, 0, 0.02).cor(0xffc93d, 0.35).bola(0.035, 0.16, 0.22, -0.84);
      o.halo(0, 1.4, -1.8, 0xfff3c8, 5, 0, 0.45);
    },
    pedido(n, f) { const p = [1, um([2, 2, 10]), um([3, 5, 4])][n], q = [8, 9, 10][n], ini = n ? p : f % 2 ? inteiro(1, 6) : 1; const l = Array.from({ length: q }, (_, i) => ini + i * p); return { itens: l.map(String), ordem: true, outro: (c) => { const k = +c, r = um([k + p, k - p, k + 1, k - 1].filter((x) => x > 0 && x !== k)); return String(r); } }; },
  },
  /* a lua: tudo flutua, as letras formam a palavra */
  lua: {
    g: 4.7, pulo: 4.25, altoCoisa: 0.5, tinta: '#6a3a10', musica: 'quarto',
    degrau(o, w, tipo) {
      const c = [0xb9b3d4, 0xa39cc6, 0xcfcae2][tipo % 3]; o.cor(c, 1, 'pedra', 0.05).bola(w / 2, 0, -0.2, 0, 1, 0.38, 0.62, 0, 0, 0, 26).bola(w * 0.27, -w * 0.18, -0.36, 0, 1, 0.8, 0.8).bola(w * 0.22, w * 0.2, -0.33, 0.02, 1, 0.8, 0.8);
      o.cor(0x8d86b3, 1, 'pedra'); for (const [x, z, r] of [[-0.24, 0.2, 0.085], [0.2, 0.22, 0.06], [0.06, 0.29, 0.045]]) o.bola(r, x * w, -0.2 + 0.19 * w * Math.sqrt(Math.max(0, 1 - (2 * x) ** 2 - (z / 0.31) ** 2 * 0.7)) - 0.01, z * w, 1.2, 0.4, 0.9, 0.5, 0, 0, 12);
    },
    mola(o, w) { o.em(0, -0.42 * w, 0, () => planeta(o, 0, 0.16), 0, w * 0.4); },
    coisa(o) { estrelinha(o, 0, 0, 0, 0.36); o.halo(0, 0, 0.1, 0xffe9a8, 1.3, 0, 0.4); },
    lado(o, i) {
      const v = i % 2 ? -1 : 1;
      for (let k = 0; k < 5; k++) estrelinha(o, [-1.9, 1.75, -1.2, 2.1, 0.6][k] * v, 0.7 + k * 1.4, -1.7, 0.08 + (k % 3) * 0.035, [0xf4ead0, 0xffdf7e, 0xe9e3f2][k % 3], k);
      if (i === 0) o.em(-1.75, 2.0, -2.2, () => planeta(o, 1, 0.12), 0, 0.72); else if (i === 1) o.em(1.7, 4.3, -2.2, () => planeta(o, 4, 0.12), 0, 0.6); else o.em(-1.6, 3.1, -2.3, () => planeta(o, 2, 0.12), 0, 0.66);
      if (i === 1) o.em(-1.75, 1.6, -1.5, () => astronauta(o), 0.5, 0.5, 0, 0.35);
    },
    chao(o) { o.cor(0x5a9fc4, 0.7, 'liso', 0.08).bola(5, 0, -4.98, -0.6, 1.3, 1, 0.7, 0, 0, 0, 48).cor(0x79b36a, 1, 'palha', 0.06); for (const [x, y, z, a, b] of [[-0.2, 0.0, 0.1, 1.3, 0.5], [-2.2, -0.42, 0.3, 0.9, 0.5], [2.0, -0.34, 0.2, 1.0, 0.5], [0.9, -0.12, 1.3, 0.8, 0.4]]) o.bola(1, x, y - 0.055, z, a, 0.07, b, 0, 0, -x * 0.16, 18); for (const [x, y] of [[-1.5, 0.32], [1.6, 0.42]]) nuvem(o, x, y, -0.6, 0.6, 0xffffff, 0.12); o.halo(0, -0.6, -0.4, 0x9fd8ff, 9, 0, 0.35); },
    fim(o) {
      o.cor(0xd9d3e6, 1, 'pedra', 0.1).bola(3.4, 0, -3.42, -0.7, 1.15, 1, 0.75, 0, 0, 0, 46).cor(0xb9b1cc, 1, 'pedra', 0.06); for (const [x, z, r] of [[-1.3, 0.3, 0.3], [0.7, 0.75, 0.2], [1.6, -0.1, 0.24], [-0.4, 1.1, 0.16]]) o.bola(r, x, -0.02 - (x / 3.9) ** 2 * 1.7 - ((z + 0.7) / 2.55) ** 2 * 1.7, z, 1.2, 0.22, 0.8, 0.3, 0, -x * 0.25, 16);
      o.em(1.2, -0.25, -1.0, () => foguete(o), -0.2, 0.95).em(-1.25, -0.28, -0.8, () => astronauta(o), 0.4, 0.62).halo(0, 0.4, -1.4, 0xe9e0ff, 6, 0, 0.4);
    },
    pedido(n, f) { const l = [['LUA', 'CÉU', 'SOL', 'LUZ', 'PAZ', 'MAR'], ['TERRA', 'NUVEM', 'NOITE', 'MUNDO', 'AMIGO', 'SONHO'], ['ESTRELA', 'PLANETA', 'FOGUETE', 'COMETA', 'GRATIDÃO', 'CORAGEM']][n]; const w = l[f % l.length]; return { itens: [...w], ordem: true, outro: (c) => um([...LETRAS].filter((x) => x !== c && !w.includes(x))) }; },
  },
};

interface Coisa3 { g: THREE.Group; txt: THREE.Mesh; vale: string; certa: boolean }
interface Degrau { o: THREE.Object3D; x: number; y: number; w: number; mola: boolean; anda: number; fase: number; coisa: Coisa3 | null; afunda: number; fim: boolean }
const LADO = 1.42, H = 7;

export class Sobe extends Sonho {
  readonly pedido: Pedido;
  private readonly t3: Tema3;
  private readonly degraus: Degrau[] = [];
  private readonly moldes: { n: THREE.Group[]; m: THREE.Group; c: THREE.Group };
  private readonly pecas: { g: THREE.Group; i: number }[] = [];
  private readonly rede: THREE.Group;
  private redeT = 9;
  private readonly w: number;
  private x = 0; private y = 0; private vy = 0; private quer = 0; private vx = 0;
  /** Quanto o mundo já desceu. */
  alto = 0;
  private prox = 0; private linhas = 0; private lado = 1;
  private bate = 9; private teto = 1e9; private z = 0.4;
  private chegou = false;
  private anjos: { a: Anjinho; x: number; v: number; y: number }[] = [];
  private morreu = false;
  constructor(p: Palco, readonly tema: Lugar3) {
    super(p, 0.66);
    const t = (this.t3 = TEMAS[tema]), n = p.nivel;
    this.w = [1.16, 1.02, 0.9][n];
    this.pedido = t.pedido(n, p.fase);
    this.total = this.pedido.itens.length; this.tolera = [1, 5];
    p.meta(0, this.total);
    const faz = (f: (o: Obra) => void) => { const o = new Obra(); if (economia.leve) o.poupa = 0.6; f(o); return o.fecha(); };
    this.moldes = { n: [0, 1, 2].map((k) => faz((o) => t.degrau(o, this.w, k))), m: faz((o) => t.mola(o, this.w)), c: faz((o) => t.coisa(o)) };
    for (let i = 0; i < 3; i++) { const g = faz((o) => t.lado(o, i)); g.position.y = i * H - 0.6; g.traverse((q) => { q.castShadow = false; }); this.mundo.add(g); this.pecas.push({ g, i }); }
    const chao = faz((o) => t.chao(o)); this.mundo.add(chao);
    this.rede = faz((o) => nuvem(o, 0, -0.2, 0, 1.25, 0xffffff, 0.16)); this.rede.visible = false; this.g.add(this.rede);
    this.ela.pose = (q) => this.corpo(q);
    this.prox = 1.0;
    for (let i = 0; i < 6; i++) this.linha();
    this.vy = 0; this.bate = 0;
    this.pista();
    p.fala(`so_${tema}`);
    if (tema === 'lua') this.capacete();
    if (tema === 'escada') void buscaAnjos().then(() => { if (this.morreu) return; for (const [i, q] of mistura([0, 1, 2, 3]).slice(0, economia.leve ? 1 : 2).entries()) { const a = new Anjinho(ANJOS[q]); a.raiz.scale.setScalar(0.62); this.mundo.add(a.raiz); this.anjos.push({ a, x: i ? 1.35 : -1.35, v: i ? -0.45 : 0.55, y: i ? 6.5 : 1.8 }); } }).catch(() => 0);
  }
  /** Um aquário de vidro na cabeça, com a gola. */
  private capacete(): void {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.78, 28, 20), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.17, roughness: 0.05, metalness: 0.1, depthWrite: false })); v.renderOrder = 5;
    const o = new Obra(); o.cor(0xf2ede2, 0.4).aro(0.5, 0.075, 0, -0.55, 0, Math.PI / 2, 0, 0, 6.283, 34).cor(0xd9826b, 0.5).aro(0.5, 0.03, 0, -0.47, 0, Math.PI / 2, 0, 0, 6.283, 34);
    const g = new THREE.Group(); g.add(v, o.fecha()); this.veste(1, g, 0, 1.5, 0.06);
  }
  vista() { return { alvo: v3(0, 0.55, 0), l: 3.75, a: 6.5, de: v3(0, 0.1, 1) }; }
  /** Mostra no alto o que pegar agora. */
  private pista(): void {
    const { itens, ordem } = this.pedido, k = this.feito;
    if (!ordem) { this.pede(k ? `<b class="so-virtude">${itens[k - 1]}</b>` : ''); return; }
    if (this.tema === 'lua') { this.pede(itens.map((x, i) => `<i class="${i < k ? 'ja' : i === k ? 'vez' : ''}">${x}</i>`).join('')); return; }
    const de = Math.max(0, Math.min(k - 2, itens.length - 5));
    this.pede(itens.slice(de, de + 5).map((x, i) => `<i class="${i + de < k ? 'ja' : i + de === k ? 'vez' : ''}">${i + de < k ? x : i + de === k ? '?' : ''}</i>`).join(''));
  }
  private novaCoisa(vale: string, certa: boolean): Coisa3 {
    const g = this.moldes.c.clone(), txt = etiqueta(this.pedido.ordem ? vale : ' ', 0.42, 0.42, this.t3.tinta);
    txt.position.set(0, this.tema === 'lua' ? -0.02 : 0, this.tema === 'feijao' ? 0.27 : 0.2); txt.renderOrder = 3; g.add(txt);
    if (!this.pedido.ordem) { const c = new Obra(); c.cor(0xf0705c, 0.4, 'liso', 0.25).bola(0.068, -0.052, 0.035, 0.12, 1, 1, 0.6).bola(0.068, 0.052, 0.035, 0.12, 1, 1, 0.6).geo(new THREE.ConeGeometry(0.106, 0.15, 18), new THREE.Matrix4().makeRotationZ(Math.PI).scale(new THREE.Vector3(1, 1, 0.55)).setPosition(0, -0.063, 0.12)); g.add(c.fecha()); }
    return { g, txt, vale, certa };
  }
  /** Mais uma linha de degraus lá em cima: comum, com o que juntar, ou a chegada. */
  private linha(): void {
    const { t3: t, nivel: n } = this, y = this.prox;
    if (this.chegou) return;
    if (this.feito >= this.total) { this.chegou = true; const o = new Obra(); if (economia.leve) o.poupa = 0.6; t.fim(o); const g = o.fecha(); g.position.y = y; this.mundo.add(g); this.corta(y); this.degraus.push({ o: g, x: 0, y, w: 4.4, mola: false, anda: 0, fase: 0, coisa: null, afunda: 0, fim: true }); return; }
    this.linhas++;
    const poe = (x: number, mola = false, anda = 0): Degrau => { const o = (mola ? this.moldes.m : this.moldes.n[this.linhas % 3]).clone(); o.position.set(x, y, 0); this.mundo.add(o); const d: Degrau = { o, x, y, w: this.w, mola, anda, fase: Math.random() * 6, coisa: null, afunda: 0, fim: false }; this.degraus.push(d); return d; };
    const passo = [1.02, 1.12, 1.2][n] * (t.pulo ** 2 / (2 * t.g) / 1.7);
    if (this.linhas % 3 === 0) {
      // escolha: dois degraus, o certo de um lado e outro do outro
      const certo = this.pedido.itens[Math.min(this.feito, this.total - 1)], l = (this.lado = Math.random() < 0.6 ? -this.lado : this.lado);
      const dois = this.pedido.ordem && (n > 0 || this.feito > 1), a = poe(l * (dois ? 0.86 : sorteio(0.2, 0.9)));
      const c = this.novaCoisa(certo, true); a.coisa = c; c.g.position.set(a.x, y + t.altoCoisa, 0.02); this.mundo.add(c.g);
      if (dois) { const b = poe(-l * 0.86), q = this.novaCoisa(this.pedido.outro(certo, this.feito), false); b.coisa = q; q.g.position.set(b.x, y + t.altoCoisa, 0.02); this.mundo.add(q.g); }
      this.prox += passo * 1.12;
    } else {
      this.lado = -this.lado;
      const mola = this.linhas % 7 === 4, anda = !mola && n > 0 && this.linhas % 5 === 1 ? sorteio(0.5, 0.8) : 0;
      poe(this.lado * sorteio(0.15, LADO - this.w / 2 + 0.05), mola, anda);
      this.prox += passo * (mola ? 1.55 : 1);
    }
  }
  /** O caule (ou a escada) termina na chegada: some o que passaria dela. */
  private corta(y: number): void {
    this.teto = y;
    const l = this.pecas.slice().sort((a, b) => a.g.position.y - b.g.position.y); let ultima: THREE.Object3D | null = null;
    for (const { g } of l) { const k = (y - 0.25 - g.position.y) / H; if (k >= 1) { ultima = g; continue; } if (k > 0.4) { g.scale.y = k; ultima = null; } else { g.visible = false; if (k > 0 && ultima) { ultima.scale.y = 1 + k; ultima = null; } } }
  }
  /** Quem ainda não foi pego passa a valer para o pedido de agora. */
  private renova(): void {
    if (!this.pedido.ordem || this.feito >= this.total) return;
    const certo = this.pedido.itens[this.feito];
    for (const d of this.degraus) if (d.coisa) { const c = d.coisa; c.vale = c.certa ? certo : this.pedido.outro(certo, this.feito); c.txt.userData.muda(c.vale); }
  }
  protected toca = (tipo: string, d: Dedo): void => { if (tipo === 'sobe') return; const q = this.noPlano(d, 0, v3(0, 0, 1)); if (q) this.quer = THREE.MathUtils.clamp(q.x, -LADO, LADO); };
  private corpo(q: Parameters<NonNullable<Sonho['ela']['pose']>>[0]): void {
    const sobe = THREE.MathUtils.clamp(this.vy / this.t3.pulo, -1, 1), b = Math.max(0, 1 - this.bate / 0.16), ar = this.acabando ? 0 : 1;
    if (!ar) return;
    q.move('estica', 0.1 * Math.max(0, sobe) - 0.12 * b); q.move('qy', -0.12 * b);
    for (const l of [1, -1] as const) { q.braco(l, sobe > 0 ? 1.35 * sobe + 0.2 : 0.75 + Math.sin(this.t * 16 + l) * 0.22, 0.12); q.mao(l, 0.25, 0); }
    q.gira('corpo', 0, 0, THREE.MathUtils.clamp(-this.vx * 0.075, -0.28, 0.28)); q.gira('peE', sobe > 0 ? 0.35 * sobe : -0.25, 0, 0.1); q.gira('peD', sobe > 0 ? 0.2 * sobe : -0.35, 0, -0.1);
  }
  private quica(d: Degrau | null): void {
    const { t3: t, m } = this;
    this.bate = 0;
    if (d?.fim) { this.vy = 0; this.y = d.y; this.pede(''); this.ela.angulo = 0; this.faisca(v3(0, this.y - this.alto + 0.6, 0.3), 16, 1.3); this.vence(0.2); this.p.fala(`so_${this.tema}_f`); return; }
    this.vy = t.pulo * (!d ? 1.45 : d.mola ? 1.42 : 1);
    if (d) d.afunda = 1;
    if (d?.mola) { m.som.fx('boing', 0.3, 1.1); this.faisca(v3(this.x, this.y - this.alto, 0.2), 8); } else m.som.fx('mole1', 0.22, 1.05 + Math.random() * 0.25);
    m.solta(this.tema === 'feijao' ? 'migalha' : 'brilho', v3(this.x, this.y - this.alto, 0.3), 0.05, v3(sorteio(-0.6, 0.6), 0.6, 0.3), 0.4, 3);
  }
  private pega(d: Degrau): void {
    const c = d.coisa!; d.coisa = null;
    const onde = v3(d.o.position.x, d.y - this.alto + this.t3.altoCoisa, 0.3);
    if (c.certa) {
      this.anima(0.32, (k) => { c.g.scale.setScalar(Math.max(0.001, (1 + k * 0.6) * (1 - k * k))); c.g.position.y = d.y + this.t3.altoCoisa + k * 0.5; }, () => c.g.removeFromParent());
      const vale = c.vale;
      // o outro da mesma linha some junto
      for (const q of this.degraus) if (q !== d && q.coisa && Math.abs(q.y - d.y) < 0.05) { this.some(q.coisa.g); q.coisa = null; }
      if (this.feito + 1 >= this.total) { this.feito++; this.p.meta(this.feito, this.total); for (const q of this.degraus) if (q.coisa) { this.some(q.coisa.g); q.coisa = null; } this.p.ganha(20, onde, '#ffe27a'); this.m.som.sino(1047); this.faisca(onde, 14, 1.2); this.pista(); return; }
      this.acertou(onde); this.pista(); this.renova();
      if (!this.pedido.ordem) this.p.letreiro(vale, onde.clone().add(v3(0, 0.5, 0)), '#fff3c4');
    } else { this.errou(); this.some(c.g); }
  }
  protected roda(dt: number): void {
    const { t3: t, ela } = this;
    this.bate += dt; this.redeT += dt;
    // leva para o dedo, com embalo
    const antes = this.x; this.x += THREE.MathUtils.clamp((this.quer - this.x) * (1 - Math.exp(-dt * 8.5)), -5.2 * dt, 5.2 * dt);
    this.vx += ((this.x - antes) / Math.max(dt, 0.001) - this.vx) * (1 - Math.exp(-dt * 10));
    if (!this.acabando) {
      const y0 = this.y; this.vy = Math.max(-7.5, this.vy - t.g * dt); this.y += this.vy * dt;
      if (this.vy < 0) {
        const folga = [0.3, 0.2, 0.12][this.nivel];
        for (const d of this.degraus) if (y0 >= d.y - 0.02 && this.y <= d.y && Math.abs(this.x - d.o.position.x) < d.w / 2 + folga) { this.y = d.y; this.quica(d); break; }
        if (this.vy < 0 && this.linhas && this.y <= 0 && this.alto < 0.4) { this.y = 0; this.quica(null); this.vy = t.pulo; }
        // passou do fim da tela: a nuvem segura
        if (this.y - this.alto < -2.75) { this.y = this.alto - 2.75; this.redeT = 0; this.erros++; this.seguidos = 0; this.quica(null); this.m.som.fx('sopro', 0.35, 1.2); }
      }
      for (const d of this.degraus) if (d.coisa && Math.abs(this.x - d.o.position.x) < 0.52 && Math.abs(this.y + 0.42 - (d.y + t.altoCoisa)) < 0.56) this.pega(d);
    }
    const alvo = Math.max(this.alto, this.y + (this.acabando ? 0.55 : 0.35)); this.alto += (alvo - this.alto) * (1 - Math.exp(-dt * (this.acabando ? 3 : 5)));
    this.mundo.position.y = -this.alto;
    ela.p.x = this.acabando ? this.x * Math.max(0, 1 - this.festa) : this.x; ela.chao = ela.p.y = this.y - this.alto; // sobe pela frente dos degraus e só entra na hora de pisar: nunca atravessa um
    const pisa = this.acabando || (this.vy < 0 && this.degraus.some((d) => this.y >= d.y - 0.02 && this.y - d.y < 0.6 && Math.abs(this.x - d.o.position.x) < d.w / 2 + 0.3)) || this.bate < 0.07;
    this.z += ((pisa ? (this.acabando ? 0 : 0.22) : this.teto < this.y + 2.2 ? 1.3 : 0.92) - this.z) * (1 - Math.exp(-dt * (pisa ? 13 : 20))); ela.p.z = this.z;
    if (!this.acabando) ela.angulo = THREE.MathUtils.clamp(this.vx * 0.13, -0.55, 0.55);
    this.p.olhar.set(THREE.MathUtils.clamp((this.quer - this.x) * 0.5, -0.6, 0.6), 0.45);
    sobeCeu(this.m.cena.background as THREE.Texture, this.feito / this.total * 0.8 + Math.min(1, this.alto / 60) * 0.2);
    for (const d of this.degraus.slice()) {
      if (d.anda) d.o.position.x = THREE.MathUtils.clamp(d.x + Math.sin(this.t * 0.9 + d.fase) * d.anda, -1.2, 1.2);
      d.afunda *= Math.exp(-dt * 6); d.o.position.y = d.y - Math.sin(Math.min(1, d.afunda) * 2.6) * 0.09 + (d.fim ? 0 : Math.sin(this.t * 1.3 + d.fase) * 0.012);
      if (d.coisa) { d.coisa.g.position.x = d.o.position.x; d.coisa.g.position.y = d.y + t.altoCoisa + Math.sin(this.t * 2.4 + d.fase) * 0.045; d.coisa.g.rotation.y = Math.sin(this.t * 1.6 + d.fase) * 0.32; }
      if (d.y < this.alto - 4.2) { this.degraus.splice(this.degraus.indexOf(d), 1); d.o.removeFromParent(); d.coisa?.g.removeFromParent(); }
    }
    while (!this.chegou && this.prox < this.alto + 5.6) this.linha();
    for (const q of this.pecas) if (this.teto > 1e8 && q.g.position.y + H < this.alto - 4.2) q.g.position.y += H * 3;
    const r = this.redeT; this.rede.visible = r < 1.1; if (r < 1.1) { this.rede.position.set(this.x, -2.7 - Math.max(0, r - 0.5) * 2.2, 0); this.rede.scale.setScalar(mola(Math.min(1, r / 0.2)) * (1 + Math.sin(Math.min(1, r / 0.3) * 3.14) * 0.12)); }
    for (const q of this.anjos) { q.y += (q.v + (q.v < 0 ? -0.1 : 0.25)) * dt; if (q.y > this.alto + 5.5) q.y = this.alto - 4.6; if (q.y < this.alto - 4.8) q.y = this.alto + 5.3; q.a.raiz.position.set(q.x + Math.sin(this.t * 0.7 + q.x) * 0.16, q.y, -0.75); q.a.raiz.rotation.y = -q.x * 0.35; q.a.passo(dt); }
  }
  /** Os testes: mira o próximo degrau que serve. */
  piloto(): void {
    const teto = this.y + Math.max(0, this.vy) ** 2 / (2 * this.t3.g);
    const l = this.degraus.filter((d) => d.y > this.alto - 2.2 && d.y < teto - 0.05 && !(d.coisa && !d.coisa.certa) && (this.vy > 0 || d.y < this.y)).sort((a, b) => b.y - a.y);
    const c = l.find((d) => d.coisa?.certa && d.y > this.y - 2) ?? l[0]; if (c) this.quer = c.o.position.x;
  }
  gesto() { const d = this.degraus.filter((q) => q.y > this.y + 0.2 && !(q.coisa && !q.coisa.certa)).sort((a, b) => a.y - b.y)[0]; return d ? { de: v3(this.x, this.y - this.alto + 0.4, 0), ate: v3(d.o.position.x || 0.01, this.y - this.alto + 0.4, 0) } : null; }
  acaba(): void { this.morreu = true; for (const q of this.anjos) q.a.dispose(); solta3D(this.moldes.m); solta3D(this.moldes.c); this.moldes.n.forEach(solta3D); super.acaba(); }
}
