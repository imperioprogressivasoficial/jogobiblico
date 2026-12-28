/** Os lugares aonde o avião chega. Cada um tem três coisas de verdade para conhecer: a criança toca, a câmera chega perto e a capibara conta. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import { Obra } from '../festas/obra';
import { desenho, modelo } from '../cenarios';
import { mar } from '../fe/pecas';
import type { Teatro } from '../fe/teatro';
import { golfinho } from '../praia/bichos';
import { coqueiro } from '../praia/pecas';
import { v3 } from '../palco';

/** Uma coisa para conhecer: onde o dedo toca, a câmera de perto e o que se mexe quando ela é tocada. */
export interface Vista { p: THREE.Vector3; r: number; cam: [x: number, y: number, z: number, largo: number, alto: number]; o: THREE.Object3D; mexe?: 'pula' | 'nada' | 'anda' }
export interface Destino { id: string; nome: string; nivel: number; preco: number; ceu: number; chao: number; monta(t: Teatro): Vista[] }

const M = Math.PI, CREME = 0xf7ecd6, AREIA = 0xeacb93, PEDRA = 0xdcc9a4;
const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const olho = (o: Obra, x: number, y: number, z: number, r: number) => o.cor(0xffffff, 0.25).bola(r, x, y, z, 1, 1.05, 0.6, 0, 0, 0, 12).cor(0x241c1a, 0.15).bola(r * 0.64, x, y, z + r * 0.42, 1, 1.05, 0.5, 0, 0, 0, 10);
const chao = (t: Teatro, cor: number, z = 0, mapa?: THREE.Texture) => { const c = new THREE.Mesh(chaoLargo(46), new THREE.MeshStandardMaterial({ color: mapa ? 0xffffff : cor, map: mapa ?? null, roughness: 1 })); c.rotation.x = -M / 2; c.receiveShadow = true; t.poe(c, 0, 0, z); return c; };
const agua = (t: Teatro, z: number, cor: number, ceu: number, y = 0.07) => { const m = mar(60); const mt = m.o.material as THREE.Material; mt.polygonOffset = true; mt.polygonOffsetFactor = -2; mt.polygonOffsetUnits = -20; m.cor.value.setHex(cor); m.ceu.value.setHex(ceu); m.onda.value = 0.045; m.o.position.set(0, y, z - 30); t.poe(m.o, 0, y, z - 30); return m; };
const morro = (o: Obra, x: number, z: number, r: number, alto: number, cor: number) => o.cor(cor, 1).bola(r, x, 0, z, 1, alto / r, 0.8, 0, 0, 0, 30);
const mata = (t: Teatro, l: [string, number, number, number][]) => l.forEach(([n, s, x, z], i) => t.poe(modelo(`n_${n}`, s), x, 0, z, i * 1.9));

/* ---------- Salvador ---------- */
function elevador(o: Obra): void {
  // a cidade alta: encosta verde com casinhas; a torre sobe do chão até a ponte
  o.cor(0x7dad5c, 1).bola(3.2, 3.9, 0, -0.6, 1, 0.98, 0.7, 0, 0, 0, 30).cor(0x8fbc69, 1).bola(1.6, 1.9, 0, 0.1, 1, 0.8, 0.6, 0, 0, 0, 24);
  o.cor(CREME, 0.7).cubo(0.86, 3.9, 0.72, -0.5, 0, 0, 0, 0, 0, 0.04).cubo(0.62, 3.5, 0.62, 0.34, 0, 0, 0, 0, 0, 0.04).cor(0xe3d2b2, 0.8).cubo(1.9, 0.62, 0.95, -0.12, 0, 0, 0, 0, 0, 0.04);
  for (const x of [-0.76, -0.5, -0.24]) o.cor(0xd9c6a2, 0.8).cubo(0.07, 3.2, 0.05, x, 0.62, 0.36, 0, 0, 0, 0.01);
  for (let i = 0; i < 8; i++) o.cor(0x7fb6c9, 0.25, 'liso', 0.1).cubo(0.13, 0.2, 0.03, -0.63, 0.8 + i * 0.38, 0.37).cubo(0.13, 0.2, 0.03, -0.37, 0.8 + i * 0.38, 0.37).cubo(0.3, 0.2, 0.03, 0.34, 0.8 + i * 0.32, 0.32);
  o.cor(CREME, 0.7).cubo(3.0, 0.34, 0.5, 0.95, 3.12, 0, 0, 0, 0, 0.03).cor(0xd9c6a2, 0.8).cubo(3.06, 0.07, 0.58, 0.95, 3.44, 0, 0, 0, 0, 0.02).cubo(1.0, 0.12, 0.84, -0.5, 3.86, 0, 0, 0, 0, 0.03).cubo(0.56, 0.2, 0.5, -0.5, 3.96, 0, 0, 0, 0, 0.03);
  for (let i = 0; i < 9; i++) o.cor(0x7fb6c9, 0.25, 'liso', 0.1).cubo(0.18, 0.15, 0.03, 0.1 + i * 0.27, 3.22, 0.26);
  for (const x of [1.2, 2.2]) o.cor(0xd9c6a2, 0.8).tubo(0.06, 0.08, 1.9, x, 1.3, 0, 0, 0, 0, 12);
  [[2.7, 0xe7a35c], [3.3, 0x7fb3c9], [3.9, 0xd9837a], [4.5, 0xf0d27a]].forEach(([x, c]) => o.cor(c, 0.85).cubo(0.52, 0.62, 0.5, x, 2.7 - Math.abs(x - 3.7) * 0.18, 0.5, 0, 0, 0, 0.03).cor(0xb5613f, 0.9).cubo(0.58, 0.1, 0.56, x, 3.32 - Math.abs(x - 3.7) * 0.18, 0.5, 0.12, 0, 0, 0.02));
}
function pelourinho(o: Obra): void {
  [[0xe6a154, 1.5], [0x6fb0c4, 1.75], [0xdb7f78, 1.45], [0xf1cf6e, 1.68]].forEach(([c, h], i) => {
    const x = -1.17 + i * 0.78, j = 0xfffaf0;
    o.cor(c, 0.9).cubo(0.76, h, 0.7, x, 0, 0, 0, 0, 0, 0.02).cor(j, 0.8).cubo(0.8, 0.09, 0.76, x, h - 0.02, 0, 0, 0, 0, 0.02).cubo(0.05, h, 0.06, x - 0.37, 0, 0.34, 0, 0, 0, 0.01).cor(0xb5613f, 0.95).cubo(0.84, 0.12, 0.84, x, h + 0.05, 0, 0.16, 0, 0, 0.03);
    o.cor(j, 0.8).cubo(0.3, 0.6, 0.04, x, 0, 0.35, 0, 0, 0, 0.02).cor([0x3f7f8f, 0xa65b3a, 0x4f8a62, 0x4a6fa0][i], 0.7).cubo(0.22, 0.54, 0.05, x, 0, 0.36, 0, 0, 0, 0.02);
    for (const l of [-1, 1]) o.cor(j, 0.8).cubo(0.24, 0.38, 0.04, x + 0.18 * l, 0.84, 0.35, 0, 0, 0, 0.05).cor([0x3f7f8f, 0xa65b3a, 0x4f8a62, 0x4a6fa0][i], 0.7).cubo(0.17, 0.31, 0.05, x + 0.18 * l, 0.87, 0.36, 0, 0, 0, 0.04);
    o.cor(0x4a4038, 0.6).cubo(0.62, 0.03, 0.14, x, 0.8, 0.41, 0, 0, 0, 0.01); for (let k = 0; k < 6; k++) o.tubo(0.009, 0.009, 0.13, x - 0.27 + k * 0.108, 0.82, 0.46, 0, 0, 0, 6);
  });
  // bandeirinhas de festa
  for (let i = 0; i < 11; i++) { const x = -1.5 + i * 0.3; o.cor([0xd9654f, 0xf2c14e, 0x5fa8c8, 0x7dad5c][i % 4], 0.9, 'pano', 0.05, i).cubo(0.13, 0.15, 0.01, x, 1.98 - 0.2 * Math.sin((i / 10) * M), 0.62, 0, 0, 0, 0.005); }
}
function berimbau(o: Obra): void {
  const arco: [number, number, number][] = [[-0.1, 0.12, 0], [-0.4, 0.6, 0], [-0.46, 1.1, 0], [-0.28, 1.6, 0], [0.06, 1.96, 0]];
  o.cor(0xa8743f, 0.7, 'madeira').fio(arco, 0.032, 30).cor(0xd9b06a, 0.5).barra([-0.09, 0.14, 0], [0.05, 1.94, 0], 0.008, 0.008, 6);
  o.cor(0xd98c3a, 0.45).bola(0.21, -0.24, 0.48, 0.12, 1, 0.92, 1, 0, 0, 0, 24).cor(0x7a4322, 0.8).tubo(0.13, 0.13, 0.02, -0.24, 0.5, 0.31, M / 2, 0, 0, 22);
  for (const [y, c] of [[0.86, 0xd9654f], [1.0, 0xf2c14e], [1.14, 0x4f8a62]]) o.cor(c, 0.9, 'pano').tubo(0.043, 0.043, 0.07, -0.455, y, 0, 0, 0, 0.02, 12);
  o.cor(0xc99653, 0.9, 'palha').torno([[0.001, 0], [0.11, 0.01], [0.13, 0.06], [0.06, 0.2], [0.03, 0.26], [0.001, 0.27]], 0.3, 0.04, 0.16, 18).cor(0x8a5a34, 0.8, 'madeira').barra([0.16, 0.05, 0.3], [0.62, 0.08, 0.36], 0.016);
  o.cor(0xb98a5c, 0.9, 'madeira').tubo(0.5, 0.56, 0.06, 0.04, 0, 0.06, 0, 0, 0, 30);
}
/* ---------- Amazônia ---------- */
function vitoria(o: Obra): void {
  for (const [x, z, r, a] of [[0, 0, 0.62, 0.3], [-0.78, -0.62, 0.42, 1.4], [0.66, -0.84, 0.46, 2.5]]) o.em(x, 0.05, z, () => { o.cor(0x6fa84a, 0.55).tubo(r, r * 0.96, 0.03, 0, 0, 0, 0, 0, 0, 34).cor(0x8a5a4a, 0.6).torno([[r * 0.97, 0], [r * 1.04, 0.03], [r * 1.05, 0.12], [r * 1.0, 0.125]], 0, 0, 0, 34).cor(0x8fc066, 0.6); for (let i = 0; i < 10; i++) { const k = (i / 10) * M * 2; o.barra([0, 0.034, 0], [Math.cos(k) * r * 0.94, 0.034, Math.sin(k) * r * 0.94], 0.012, 0.006, 6); } }, a);
  o.em(-0.4, 0.1, 0.42, () => { for (const [n, r, y, c] of [[8, 0.2, 0.05, 0xf6d3dd], [7, 0.15, 0.1, 0xfbe6ec], [5, 0.09, 0.14, 0xffffff]]) for (let i = 0; i < n; i++) { const a = (i / n) * M * 2 + n; o.cor(c, 0.6).bola(0.09, Math.cos(a) * r, y, Math.sin(a) * r, 0.55, 1.2, 0.3, 0.5, -a + M / 2, 0, 10); } o.cor(0xf2c14e, 0.6).bola(0.05, 0, 0.16, 0); });
}
function arara(o: Obra): void {
  o.cor(0x7a5636, 1, 'madeira').fio([[0.9, 0, -0.2], [0.82, 1.1, -0.15], [0.6, 1.8, -0.1], [0.2, 2.3, -0.1]], 0.13, 26).fio([[0.78, 1.25, -0.14], [0.2, 1.38, 0.05], [-0.55, 1.34, 0.12]], 0.062, 20);
  for (const [x, y, z, r] of [[0.1, 2.75, -0.3, 0.75], [0.9, 2.95, -0.5, 0.85], [-0.6, 2.6, -0.5, 0.55], [1.5, 2.5, -0.4, 0.6]]) o.cor(o.um([0x5b8f45, 0x4d8240, 0x699c4d]), 1).bola(r, x, y, z, 1.1, 0.8, 0.9, 0, 0, 0, 18);
  o.em(-0.16, 1.44, 0.14, () => {
    o.cor(0xd24b3e, 0.6).bola(0.2, 0, 0.24, 0, 0.95, 1.35, 0.9, 0, 0, 0, 22).bola(0.165, 0, 0.56, 0.03, 1, 1, 1, 0, 0, 0, 22).cor(0xfff3e2, 0.7).bola(0.1, -0.06, 0.55, 0.12, 0.7, 0.8, 0.5, 0, 0, 0, 12).bola(0.1, 0.06, 0.55, 0.12, 0.7, 0.8, 0.5, 0, 0, 0, 12);
    olho(o, -0.07, 0.585, 0.16, 0.036); olho(o, 0.07, 0.585, 0.16, 0.036);
    o.cor(0xf3ead6, 0.45).bola(0.068, 0, 0.53, 0.2, 0.85, 1.05, 0.95, 0.3, 0, 0, 14).cor(0x33292a, 0.5).bola(0.042, 0, 0.465, 0.205, 0.8, 0.8, 0.8, 0, 0, 0, 12);
    for (const l of [-1, 1]) { o.cor(0xd24b3e, 0.6).bola(0.15, 0.17 * l, 0.28, -0.03, 0.5, 1.2, 0.9, 0, 0, 0.16 * l, 14).cor(0xf2c14e, 0.6).bola(0.13, 0.185 * l, 0.16, -0.06, 0.45, 0.95, 0.85, 0, 0, 0.12 * l, 12).cor(0x3f7fb8, 0.6).bola(0.12, 0.175 * l, 0.04, -0.09, 0.42, 1.0, 0.75, 0, 0, 0.08 * l, 12).cor(0x6b5a50, 0.8).bola(0.05, 0.07 * l, -0.02, 0.05, 1, 0.7, 1.3, 0, 0, 0, 8); }
    o.cor(0xd24b3e, 0.6).capsula(0.045, 0.5, -0.04, -0.34, -0.12, 0.1, 0, 0.03).cor(0x3f7fb8, 0.6).capsula(0.04, 0.42, 0.05, -0.28, -0.14, 0.1, 0, -0.03);
  });
}
/* ---------- Rio ---------- */
function corcovado(o: Obra): void {
  morro(o, 0, -0.4, 2.5, 3.0, 0x6fa558); morro(o, -2.4, -0.8, 2.2, 1.7, 0x7fb464); morro(o, 2.3, -0.9, 2.0, 1.4, 0x7fb464);
  // a estátua: braços abertos em cima do morro, simples e com respeito
  o.em(0, 2.88, 0, () => {
    o.cor(0xd9d3c4, 0.8, 'pedra').cubo(0.62, 0.26, 0.54, 0, 0, 0, 0, 0, 0, 0.03).cor(0xefeae0, 0.8, 'pedra').torno([[0.22, 0.24], [0.2, 0.5], [0.15, 1.0], [0.17, 1.24], [0.1, 1.36]], 0, 0, 0, 22);
    o.barra([0, 1.2, 0], [-0.88, 1.2, 0], 0.115, 0.075, 12).barra([0, 1.2, 0], [0.88, 1.2, 0], 0.115, 0.075, 12);
    for (const l of [-1, 1]) o.bola(0.06, 0.93 * l, 1.2, 0, 1.4, 0.9, 0.7).forma((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.66 * l, 0); s.quadraticCurveTo(0.42 * l, -0.26, 0.05 * l, -0.42); s.closePath(); return s; })(), 0.1, 0.13 * l, 1.18, 0, 0, 0, 0, 1, 0.02, 8);
    o.bola(0.115, 0, 1.5, 0.01, 0.9, 1.15, 0.95, 0, 0, 0, 18).cor(0xe2dccf, 0.85, 'pedra').bola(0.12, 0, 1.52, -0.035, 1, 1.15, 0.9, 0, 0, 0, 16);
  });
}
function bondinho(o: Obra): void {
  o.cor(0x8d8278, 1, 'pedra').bola(1.1, 1.5, 0, -0.2, 0.92, 2.5, 0.85, 0, 0, 0, 28).cor(0x7fb464, 1).bola(0.7, 1.5, 2.2, -0.2, 0.9, 0.75, 0.9, 0, 0, 0, 18).bola(1.5, 1.7, 0, 0, 1.1, 0.55, 0.9, 0, 0, 0, 22).cor(0x7fb464, 1).bola(1.2, -1.5, 0, -0.2, 1.1, 0.95, 0.9, 0, 0, 0, 24);
  o.cor(CREME, 0.8).cubo(0.4, 0.26, 0.36, 1.35, 2.66, -0.1, 0, 0, 0, 0.03).cubo(0.4, 0.24, 0.36, -1.35, 1.08, -0.1, 0, 0, 0, 0.03).cor(0x4a4a50, 0.5).fio([[1.3, 2.86, 0.02], [0.1, 1.9, 0.02], [-1.3, 1.28, 0.02]], 0.014, 24);
}
const carrinho = (): THREE.Group => faz((o) => { o.cor(0x4a4a50, 0.5).barra([0, 0, 0], [0, -0.22, 0], 0.016).cor(0xe0ac3f, 0.4).cubo(0.6, 0.12, 0.34, 0, -0.62, 0, 0, 0, 0, 0.05).cubo(0.6, 0.08, 0.34, 0, -0.28, 0, 0, 0, 0, 0.03).cor(0x9fd6ea, 0.12, 'liso', 0.12).cubo(0.56, 0.24, 0.3, 0, -0.51, 0, 0, 0, 0, 0.05); for (const x of [-0.15, 0.15]) o.cor(0xe0ac3f, 0.4).cubo(0.03, 0.24, 0.31, x, -0.51, 0, 0, 0, 0, 0.01); });
/* ---------- Egito ---------- */
function piramides(o: Obra): void {
  for (const [x, z, l] of [[0.3, 0, 2.5], [-2.5, -1.4, 1.9], [2.7, -1.8, 1.7]]) {
    const n = 11, h = l * 0.98;
    for (let i = 0; i < n; i++) { const w = l * (1 - i / n) + 0.1; o.cor(i % 2 ? 0xe2bd7c : 0xdcb471, 0.95, 'pedra').varia(0.03).em(x, (i * h) / n, z, () => o.cubo(w, h / n + 0.01, w, 0, 0, 0, 0, 0, 0, 0.012), 0.5); }
    o.cor(0xf0d9a4, 0.9, 'pedra').em(x, h, z, () => o.tubo(0.001, 0.13, 0.16, 0, 0, 0, 0, M / 4, 0, 4), 0.5);
  }
  o.cor(0x6b4a2c, 1).em(0.3, 0, 0, () => o.cubo(0.3, 0.4, 0.05, 0, 0, 1.3, 0, 0, 0, 0.02), 0.5);
}
function dromedario(o: Obra): void {
  const c = 0xd2a266, e = 0xb88448;
  o.cor(c, 0.95).bola(0.42, 0, 0.98, 0, 1.45, 0.86, 0.86, 0, 0, 0, 26).bola(0.27, 0.02, 1.32, 0, 1, 1.05, 0.8, 0, 0, 0, 20);
  for (const [x, z] of [[-0.4, 0.2], [-0.4, -0.2], [0.4, 0.2], [0.4, -0.2]]) o.cor(c, 0.95).barra([x, 0.9, z], [x, 0.1, z], 0.115, 0.07, 12).cor(e, 0.95).bola(0.095, x + 0.02, 0.06, z, 1.15, 0.62, 1, 0, 0, 0, 12);
  o.cor(c, 0.95).fio([[0.45, 1.0, 0], [0.78, 0.98, 0], [0.92, 1.3, 0], [0.96, 1.62, 0]], 0.13, 22).bola(0.2, 1.02, 1.72, 0, 1.15, 0.95, 0.9, 0, 0, 0, 20).bola(0.15, 1.2, 1.64, 0, 1.1, 0.85, 0.95, 0, 0, 0, 16).cor(e, 0.95).bola(0.1, 0.92, 1.88, 0, 1.2, 0.6, 1, 0, 0, 0, 12);
  for (const l of [-1, 1]) { o.cor(c, 0.95).bola(0.06, 0.92, 1.86, 0.15 * l, 0.8, 1, 1.4, 0, 0, 0, 10).cor(0xffffff, 0.25).bola(0.045, 1.09, 1.79, 0.145 * l, 1, 1.05, 0.6, 0, 0, 0, 12).cor(0x241c1a, 0.15).bola(0.031, 1.1, 1.79, 0.166 * l, 1, 1.05, 0.5, 0, 0, 0, 10).cor(0x7a5230, 0.9).bola(0.015, 1.33, 1.67, 0.05 * l); }
  o.cor(0x7a5230, 0.8).fio([[1.33, 1.59, 0.07], [1.35, 1.57, 0], [1.33, 1.59, -0.07]], 0.01, 8).cor(e, 0.95).fio([[-0.58, 1.05, 0], [-0.7, 0.85, 0], [-0.7, 0.62, 0]], 0.025, 12).bola(0.05, -0.7, 0.58, 0);
  // manta com franjas
  o.cor(0xcf5c4c, 0.95, 'pano').bola(0.37, 0.02, 1.16, 0, 1, 0.92, 1.02, 0, 0, 0, 22).cor(0xf2c14e, 0.95, 'pano').aro(0.365, 0.025, 0.02, 1.1, 0, M / 2, 0, 0, M * 2, 30, 1, 1.02, 1).cor(c, 0.95).bola(0.2, 0.02, 1.42, 0, 1, 1, 0.9); for (let i = 0; i < 10; i++) { const a = (i / 10) * M * 2; o.cor(0xf2c14e, 0.95, 'pano').bola(0.03, 0.02 + Math.cos(a) * 0.38, 1.03, Math.sin(a) * 0.39); }
}
function juncos(o: Obra): void {
  for (const [x, z, h, a] of [[-0.62, -0.2, 1.3, 0.1], [-0.45, -0.32, 1.55, 0.04], [-0.72, 0.05, 1.1, 0.16], [0.6, -0.26, 1.4, -0.08], [0.74, -0.02, 1.15, -0.16], [0.48, -0.4, 1.6, -0.03]]) o.cor(o.um([0x7fa04a, 0x6f9443, 0x8bab55]), 0.95, 'palha', 0, x, 0.35).barra([x, 0, z], [x - a, h, z], 0.022, 0.012, 7).cor(0x8a5a34, 0.95).capsula(0.042, 0.17, x - a, h, z);
  // o cestinho de Moisés, com a mantinha
  o.cor(0xb98548, 1, 'palha').torno([[0.001, 0.02], [0.3, 0.04], [0.4, 0.2], [0.42, 0.33], [0.37, 0.34]], 0, 0, 0.05, 26); for (const y of [0.12, 0.21, 0.3]) o.cor(0xd3a566, 1, 'palha').aro(0.36 + y * 0.18, 0.024, 0, y, 0.05, M / 2, 0, 0, M * 2, 28);
  o.cor(0xfaf3e6, 0.98, 'pano').bola(0.34, 0, 0.3, 0.05, 1, 0.34, 1, 0, 0, 0, 20).cor(0x8fc4d8, 0.98, 'pano').bola(0.3, 0.02, 0.34, 0.12, 1, 0.34, 0.85, 0, 0, 0, 18);
}
/* ---------- Jerusalém ---------- */
function muralha(o: Obra): void {
  const C = [0xe3cfa2, 0xdcc696, 0xe9d8b0];
  for (let y = 0; y < 5; y++) for (let i = 0; i < 13; i++) { const x = -3.6 + i * 0.6 + (y % 2) * 0.3; if (Math.abs(x) < 0.62 && y < 3) continue; o.cor(C[(i * 7 + y * 3) % 3], 0.98, 'pedra').cubo(0.58, 0.38, 0.5, x, y * 0.39, 0, 0, 0, 0, 0.025); }
  for (let i = 0; i < 9; i++) o.cor(C[i % 3], 0.98, 'pedra').cubo(0.42, 0.26, 0.5, -3.4 + i * 0.85, 1.95, 0, 0, 0, 0, 0.025);
  // o portão com arco e as duas torres
  o.cor(0x6b4a2c, 1, 'madeira').cubo(0.92, 1.18, 0.16, 0, 0, -0.06, 0, 0, 0, 0.02).cor(0xc9ae78, 0.98, 'pedra').aro(0.52, 0.09, 0, 0.68, 0.24, 0, 0, 0, M, 22).cubo(0.18, 0.7, 0.2, -0.52, 0, 0.24).cubo(0.18, 0.7, 0.2, 0.52, 0, 0.24);
  for (const l of [-1, 1]) { o.cor(C[1], 0.98, 'pedra').cubo(0.92, 2.55, 0.86, 1.25 * l, 0, 0.05, 0, 0, 0, 0.04); for (const dx of [-0.32, 0, 0.32]) o.cor(C[0], 0.98, 'pedra').cubo(0.22, 0.24, 0.88, 1.25 * l + dx, 2.52, 0.05, 0, 0, 0, 0.02); o.cor(0x5a4530, 1).cubo(0.12, 0.36, 0.05, 1.25 * l, 1.5, 0.48, 0, 0, 0, 0.05); }
  // casinhas claras atrás do muro
  for (const [x, h, w] of [[-2.7, 2.7, 0.9], [-1.9, 3.1, 0.8], [-0.9, 2.9, 0.9], [0, 3.35, 0.95], [0.95, 2.95, 0.8], [1.9, 3.2, 0.9], [2.8, 2.75, 0.9]]) o.cor(C[Math.abs(Math.round(x * 3)) % 3], 0.95, 'pedra').cubo(w, h, 0.8, x, 0, -1.15, 0, 0, 0, 0.03).cor(0xe6d8b8, 0.9).bola(w * 0.32, x, h, -1.15, 1, 0.75, 1, 0, 0, 0, 16).cor(0x5a4530, 1).cubo(0.14, 0.22, 0.04, x, h - 0.45, -0.74, 0, 0, 0, 0.05);
}
function oliveira(o: Obra): void {
  o.cor(0x8d7355, 1, 'madeira').fio([[0.05, 0, 0], [-0.06, 0.4, 0.03], [0.08, 0.8, 0], [-0.02, 1.15, 0]], 0.17, 22).fio([[0.05, 0.75, 0], [0.36, 1.1, 0.05], [0.58, 1.4, 0]], 0.085, 14).fio([[0, 0.8, 0], [-0.34, 1.1, 0.02], [-0.55, 1.35, 0]], 0.085, 14).bola(0.27, 0.03, 0.03, 0, 1.15, 0.5, 1);
  for (const [x, y, z, r] of [[0, 1.65, 0, 0.55], [0.55, 1.5, 0.08, 0.42], [-0.55, 1.46, 0.05, 0.42], [0.25, 1.98, -0.05, 0.4], [-0.28, 1.92, 0, 0.4], [0.05, 1.5, 0.35, 0.36]]) o.cor(o.um([0x93a573, 0x869a68, 0xa0b082]), 1).varia(0.05).bola(r, x, y, z, 1.08, 0.84, 1, 0, 0, 0, 16);
  for (const [x, y, z] of [[0.1, 1.55, 0.7], [-0.25, 1.68, 0.6], [0.35, 1.8, 0.42], [0.62, 1.42, 0.45], [-0.6, 1.4, 0.44], [-0.1, 1.98, 0.4], [0.3, 1.38, 0.62]]) o.cor(0x5a4a78, 0.4).bola(0.052, x, y, z, 0.85, 1.2, 0.85, 0, 0, 0, 10);
}
/* ---------- Antártida ---------- */
function pinguim(o: Obra, x: number, z: number, t: number, ry: number): void {
  o.em(x, 0, z, () => {
    o.cor(0x39424f, 0.7).bola(0.3, 0, 0.42, 0, 0.95, 1.28, 0.88, 0, 0, 0, 24).bola(0.235, 0, 0.86, 0.01, 1, 0.95, 0.95, 0, 0, 0, 22).cor(0xffffff, 0.75).bola(0.265, 0, 0.4, 0.065, 0.86, 1.16, 0.84, 0, 0, 0, 22).bola(0.13, -0.08, 0.85, 0.12, 0.85, 1.05, 0.85, 0, 0, 0, 14).bola(0.13, 0.08, 0.85, 0.12, 0.85, 1.05, 0.85, 0, 0, 0, 14);
    olho(o, -0.085, 0.9, 0.215, 0.042); olho(o, 0.085, 0.9, 0.215, 0.042);
    o.cor(0xf2a63a, 0.5).tubo(0.005, 0.05, 0.12, 0, 0.82, 0.22, M / 2, 0, 0, 14).cor(0xf5bdb0, 0.8).bola(0.034, -0.15, 0.81, 0.17, 1, 0.7, 0.4).bola(0.034, 0.15, 0.81, 0.17, 1, 0.7, 0.4);
    for (const l of [-1, 1]) o.cor(0x39424f, 0.7).bola(0.17, 0.29 * l, 0.44, 0, 0.32, 1.15, 0.7, 0, 0, 0.42 * l, 14).cor(0xf2a63a, 0.6).bola(0.1, 0.12 * l, 0.03, 0.12, 0.85, 0.35, 1.35, 0, 0, 0, 12);
    o.cor(0xd9654f, 0.95, 'pano').aro(0.2, 0.05, 0, 0.67, 0.02, M / 2, 0, 0, M * 2, 24);
  }, ry, t);
}
function baleia(o: Obra): void {
  const g = new THREE.SphereGeometry(1, 36, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), f = x > 0 ? 1 : 1 - 0.78 * (-x) ** 1.5; p.setXYZ(i, x * 1.75, p.getY(i) * 0.62 * f + (x < 0 ? 0.4 * x * x : 0), p.getZ(i) * 0.62 * f); }
  g.computeVertexNormals();
  o.cor(0x5a86a8, 0.45).geo(g, new THREE.Matrix4()).cor(0xd6e4ea, 0.6).geo(g.clone().scale(0.95, 0.76, 0.93), new THREE.Matrix4().makeTranslation(0.05, -0.13, 0));
  for (const l of [-1, 1]) { o.cor(0x5a86a8, 0.45).bola(0.32, -1.86, 0.62, 0.3 * l, 0.75, 0.18, 1.1, 0, 0.5 * l, 0.35, 16).bola(0.34, 0.45, -0.32, 0.6 * l, 0.7, 0.2, 1.1, 0.5 * l, 0.4 * l, 0, 14).cor(0xffffff, 0.25).bola(0.085, 1.3, 0.08, 0.4 * l, 1, 1.05, 0.6, 0, 0.5 * l, 0, 14).cor(0x241c1a, 0.15).bola(0.056, 1.325, 0.08, 0.44 * l, 1, 1.05, 0.5, 0, 0.5 * l, 0, 12).cor(0xf0a99c, 0.8).bola(0.06, 1.2, -0.08, 0.46 * l, 1, 0.7, 0.35, 0, 0.5 * l, 0, 10); }
  o.cor(0x3f6480, 0.6).fio([[1.66, -0.1, 0.18], [1.45, -0.16, 0.36], [1.1, -0.1, 0.5]], 0.018, 12);
  o.cor(0xdff3fb, 0.3, 'liso', 0.15); for (const [a, h] of [[-0.35, 0.8], [0, 1.0], [0.35, 0.8]]) o.fio([[0.55, 0.6, 0], [0.55 + a * 0.5, 0.6 + h * 0.75, 0], [0.55 + a * 1.4, 0.6 + h * 0.6, 0]], 0.035, 12);
}
function iceberg(o: Obra): void {
  const s = (x: number, z: number, r: number, h: number, g: number, c: number) => o.cor(c, 0.35, 'liso', 0.04).em(x, 0, z, () => o.tubo(r * 0.34, r, h, 0, 0, 0, 0, 0, 0, 7), g);
  s(0, 0, 1.35, 2.7, 0.2, 0xe2f3fa); s(-1.25, 0.2, 1.0, 1.6, 0.8, 0xcfe9f4); s(1.2, 0.1, 1.05, 1.95, 1.3, 0xd7eef7); s(0.4, 0.7, 0.8, 1.1, 0.5, 0xeef9fd);
  o.cor(0xffffff, 0.8).bola(0.5, 0, 2.7, 0, 1.05, 0.28, 1, 0, 0, 0, 14).bola(0.38, -1.25, 1.6, 0.2, 1.05, 0.28, 1, 0, 0, 0, 14).bola(0.4, 1.2, 1.95, 0.1, 1.05, 0.28, 1, 0, 0, 0, 14);
}

const V = (o: THREE.Object3D, p: [number, number, number], r: number, cam: Vista['cam'], mexe?: Vista['mexe']): Vista => ({ o, p: v3(...p), r, cam, mexe });
export const DESTINOS: Destino[] = [
  { id: 'salvador', nome: 'Salvador', nivel: 15, preco: 20, ceu: 0x9ed8ee, chao: 0xe9dcc0, monta(t) {
    chao(t, 0xe9dcc0); agua(t, -7.6, 0x3f9dbd, 0x9ed8ee);
    const a = t.poe(faz(elevador), -1.15, 0, -6.4, 0.1), b = t.poe(faz(pelourinho), 1.35, 0, -2.7, -0.3), c = t.poe(faz(berimbau), -1.35, 0, -0.5, 0.25, 0.92);
    t.poe(faz((o) => coqueiro(o, 0, 0, 3.4, 2.7, 0.24)), -3.1, 0, -4.6);
    return [V(a, [-1.1, 2.6, -6.2], 1.5, [-0.3, 2.2, -6.2, 3.9, 5.2]), V(b, [1.35, 0.9, -2.4], 1.05, [1.3, 1.15, -2.5, 3.1, 3.9], 'pula'), V(c, [-1.4, 0.95, -0.4], 0.75, [-1.0, 1.1, -0.3, 2.4, 3.1], 'pula')];
  } },
  { id: 'amazonia', nome: 'Amazônia', nivel: 17, preco: 25, ceu: 0xb4dfd6, chao: 0x6f9f4f, monta(t) {
    chao(t, 0x75a354); agua(t, 0.1, 0x5e8a72, 0xb4dfd6);
    t.poe(faz((o) => { for (const [x, z, r, h] of [[-4, -13, 4, 3], [2, -15, 5, 3.6], [6, -12, 4, 2.6], [-8, -15, 5, 3.4]]) morro(o, x, z, r, h, 0x5f9149); for (let i = 0; i < 26; i++) o.cor(o.um([0x4f8340, 0x5f9149, 0x6da053]), 1).varia(0.05).bola(o.s(0.6, 1.1), -7 + i * 0.56, o.s(0.7, 1.9), -9.6 - o.s(0, 1.6), 1, 0.9, 1, 0, 0, 0, 14); }));
    mata(t, [['tree_a', 0.7, -3.4, -8.0], ['tree_c', 0.7, 3.2, -8.4], ['fern', 0.5, -1.9, 0.9], ['fern', 0.5, 2.1, 0.8], ['plant', 0.45, -2.4, 0.5]]);
    const a = t.poe(faz(arara), 1.35, 0, -1.4, -0.1), b = t.poe(faz(vitoria), -1.1, 0, -0.9), c = t.poe(faz((o) => golfinho(o, 0xe6a3ac, 0xd48b98)), -0.6, 0.55, -4.0, -0.4, 1.05);
    c.rotation.z = 0.3;
    return [V(b, [-1.15, 0.2, -0.8], 0.8, [-1.0, 0.75, -0.9, 2.6, 3.4], 'pula'), V(c, [-0.6, 0.7, -4], 1.0, [-0.6, 1.0, -4, 3.1, 4.0], 'nada'), V(a, [1.2, 1.85, -1.25], 0.8, [1.2, 1.75, -1.25, 2.4, 3.1], 'pula')];
  } },
  { id: 'rio', nome: 'Rio de Janeiro', nivel: 19, preco: 30, ceu: 0xa5dcf0, chao: 0xf1e4c4, monta(t) {
    // o calçadão de ondas pretas e brancas
    const onda = desenho(256, 256, 11, 11, (c) => { c.fillStyle = '#f3efe4'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#4b4a4e'; for (const y of [0, 128]) { c.beginPath(); c.moveTo(0, y + 40); c.bezierCurveTo(64, y - 6, 64, y + 86, 128, y + 40); c.bezierCurveTo(192, y - 6, 192, y + 86, 256, y + 40); c.lineTo(256, y + 92); c.bezierCurveTo(192, y + 138, 192, y + 46, 128, y + 92); c.bezierCurveTo(64, y + 138, 64, y + 46, 0, y + 92); c.fill(); } });
    chao(t, 0xffffff, 0, onda); agua(t, -4.4, 0x3f9dc4, 0xa5dcf0);
    t.poe(faz((o) => { o.cor(0xf3dfae, 1).cubo(40, 0.13, 2.6, 0, 0, -3.3, 0, 0, 0, 0.02); coqueiro(o, 3.5, -4.0, 3.0, 0.3, 0.2); coqueiro(o, -2.7, -2.2, 3.3, 2.8, 0.2); }));
    const a = t.poe(faz(corcovado), -0.9, 0, -10.5), b = t.poe(new THREE.Group(), 1.9, 0, -8.2), c = t.poe(faz((o) => { o.cor(0xf0ad4e, 0.45).bola(0.3, 0, 0.3, 0, 1, 1, 1, 0, 0, 0, 24); for (let i = 0; i < 3; i++) o.cor([0xffffff, 0xd9654f, 0x4a9ab8][i], 0.45).bola(0.302, 0, 0.3, 0, 0.36, 1.004, 1.004, 0, (i * M) / 3, 0, 22); }), -1.3, 0, 0.15);
    b.add(faz(bondinho)); const k = carrinho(); b.add(k);
    let s = 0; t.cada((dt) => { s += dt; const u = 0.5 + 0.42 * Math.sin(s * 0.42); k.position.set(1.3 - 2.6 * u, 2.86 - 1.94 * u + 0.36 * u * u - 0.02, 0.04); k.rotation.z = Math.sin(s * 1.3) * 0.05; });
    return [V(a, [-0.9, 3.9, -10.4], 1.8, [-0.9, 3.4, -10.4, 4.2, 5.4]), V(b, [1.9, 1.9, -8.1], 1.5, [1.9, 1.7, -8.1, 4.2, 4.8]), V(c, [-1.3, 0.3, 0.2], 0.6, [-0.6, 0.6, -0.2, 3.0, 3.8], 'pula')];
  } },
  { id: 'egito', nome: 'Egito', nivel: 21, preco: 35, ceu: 0xf3dcb0, chao: AREIA, monta(t) {
    chao(t, AREIA);
    t.poe(faz((o) => { for (const [x, z, r, h] of [[-6, -14, 6, 1.6], [5, -15, 7, 1.9], [-1, -17, 8, 1.4]]) morro(o, x, z, r, h, 0xe3c085); coqueiro(o, 2.7, -3.6, 2.7, 0.4, 0.2); coqueiro(o, 3.1, -4.4, 2.2, 2.6, 0.2); }));
    // um braço do Nilo passa do lado
    const nilo = agua(t, 0, 0x4f9fb4, 0xf3dcb0); nilo.o.scale.set(0.06, 1, 0.2); nilo.o.position.set(-2.55, 0.07, -1.6); nilo.o.rotation.y = 0.2;
    const a = t.poe(faz(piramides), -0.2, 0, -8.2), b = t.poe(faz(dromedario), 1.0, 0, -2.4, -0.45, 0.95), c = t.poe(faz(juncos), -1.4, 0.02, -0.6, 0.15, 0.95);
    return [V(a, [0, 1.3, -7.6], 1.9, [0, 1.6, -7.8, 5.2, 5.6]), V(b, [1.3, 1.1, -2.4], 0.95, [1.3, 1.15, -2.4, 2.9, 3.6], 'pula'), V(c, [-1.4, 0.55, -0.55], 0.75, [-1.3, 0.85, -0.6, 2.4, 3.1], 'pula')];
  } },
  { id: 'jerusalem', nome: 'Jerusalém', nivel: 23, preco: 40, ceu: 0xf5dfb8, chao: PEDRA, monta(t) {
    chao(t, 0xdfcba3);
    t.poe(faz((o) => { for (const [x, z, r, h] of [[-7, -15, 6, 3], [6, -15, 7, 3.4]]) morro(o, x, z, r, h, 0xb9b07a); o.cor(0xcdb68a, 1, 'pedra').varia(0.04); for (let i = 0; i < 22; i++) o.cor(o.um([0xd2bd92, 0xcab488, 0xd8c59c]), 1, 'pedra').cubo(o.s(0.4, 0.7), 0.03, o.s(0.3, 0.5), (i % 2 ? 0.34 : -0.34) + o.s(-0.1, 0.1), 0, 1.2 - i * 0.34, 0, o.s(-0.15, 0.15), 0, 0.012); }));
    const a = t.poe(faz(muralha), 0, 0, -6.6), b = t.poe(faz(oliveira), 1.5, 0, -2.0, -0.3, 1.05), c = t.poe(new THREE.Group(), -1.3, 0, -1.3);
    void t.p.entra('jumento', -1.3, -1.3, 0.35).then((j) => { j.c.humor = 'feliz'; }).catch(() => 0);
    return [V(a, [0, 1.7, -6.2], 1.7, [0, 1.75, -6.4, 4.6, 5.2]), V(b, [1.5, 1.5, -1.9], 0.85, [1.5, 1.25, -1.9, 2.7, 3.5], 'pula'), V(c, [-1.3, 0.75, -1.1], 0.75, [-1.2, 0.95, -1.2, 2.5, 3.2])];
  } },
  { id: 'antartida', nome: 'Antártida', nivel: 25, preco: 50, ceu: 0xbfe2f0, chao: 0xf2f8fb, monta(t) {
    chao(t, 0xf2f8fb); agua(t, -2.7, 0x4a90b4, 0xbfe2f0);
    t.poe(faz((o) => { for (const [x, z, r, h] of [[-3.4, -2.2, 1.2, 0.5], [3.2, -2.0, 1.4, 0.55], [-3.0, 0.6, 0.9, 0.4]]) o.cor(0xffffff, 0.9).bola(r, x, 0, z, 1.2, h / r, 0.8, 0, 0, 0, 20); for (const [x, z, r] of [[-4.4, -9, 1.1], [4.8, -8, 1.3]]) o.cor(0xe2f3fa, 0.4).tubo(r * 0.5, r, 1.1, x, 0, z, 0, 0, 0, 7); }));
    const a = t.poe(faz((o) => { pinguim(o, 0, 0, 0.95, 0.25); pinguim(o, 0.62, -0.35, 0.7, -0.2); pinguim(o, -0.5, -0.5, 0.6, 0.5); }), -1.35, 0, -0.9), b = t.poe(faz(baleia), 1.3, 0.22, -4.6, -2.6, 0.92), c = t.poe(faz(iceberg), -0.8, 0, -8.8, 0, 1.2);
    return [V(a, [-1.3, 0.6, -0.8], 0.85, [-1.2, 0.85, -0.9, 2.5, 3.2], 'pula'), V(b, [1.2, 0.6, -4.4], 1.3, [1.0, 1.0, -4.5, 3.9, 4.6], 'nada'), V(c, [-0.8, 1.5, -8.2], 1.8, [-0.8, 1.7, -8.6, 4.6, 5.4])];
  } },
];

