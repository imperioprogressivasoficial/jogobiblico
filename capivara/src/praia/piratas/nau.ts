/** As peças da missão dos piratas: o navio remendado, o canhão de coco, barris, papagaio, tambores, pedras, bote e o baú. Nada de caveira: a bandeira deles é um peixinho de tapa-olho. */
import * as THREE from 'three';
import type { Obra } from '../../festas/obra';
import type { Peca } from '../../povo/bicho';
import { naCabeca } from '../../povo/coisas';
import { AREIA, concha, faz } from '../pecas';

const PI = Math.PI;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const M1 = 0xa8693a, M2 = 0x7d4f2b, M3 = 0xc98a52, OURO = 0xf6c445, FERRO = 0x55606b;
export const peca = (pai: THREE.Object3D, f: (o: Obra) => void, x = 0, y = 0, z = 0): THREE.Group => { const g = faz(f); g.position.set(x, y, z); pai.add(g); return g; };
const olho = (o: Obra, x: number, y: number, z: number, r: number, l = 1): Obra => o.cor(0xffffff, 0.22).bola(r, x, y, z, 1, 1.08, 0.72, 0, 0, 0, 14).cor(0x241c1a, 0.12).bola(r * 0.62, x + l * r * 0.08, y, z + r * 0.5, 1, 1.1, 0.6, 0, 0, 0, 12).cor(0xffffff, 0.2).bola(r * 0.2, x + l * r * 0.08 + r * 0.18, y + r * 0.28, z + r * 0.86, 1, 1, 0.6, 0, 0, 0, 8);

/** Peixinho de tapa-olho (a marca deles), de frente para +z. */
export function marca(o: Obra, cor = 0xfff3d6, fundo = 0x4a2c5e): void {
  o.cor(cor, 0.7).bola(0.24, 0.05, 0, 0, 1.25, 0.86, 0.2, 0, 0, 0, 22);
  const r = new THREE.Shape(); r.moveTo(-0.18, 0); r.lineTo(-0.44, 0.2); r.quadraticCurveTo(-0.36, 0, -0.44, -0.2); r.closePath();
  o.forma(r, 0.03, 0, 0, -0.015, 0, 0, 0, 1, 0.012, 8).cor(fundo, 0.6).bola(0.062, 0.17, 0.06, 0.04, 1, 1, 0.4, 0, 0, 0, 14).fio([[-0.02, 0.19, 0.03], [0.17, 0.07, 0.055], [0.33, 0.03, 0.03]], 0.012, 10).fio([[0.13, -0.09, 0.045], [0.2, -0.115, 0.045], [0.27, -0.08, 0.035]], 0.012, 8);
}
/** O navio inteiro: comprido em x, uns 5 de largura e 6 de altura. */
export function navio(o: Obra): void {
  const c = new THREE.Shape(); c.moveTo(-2.5, 1.5); c.quadraticCurveTo(-2.5, 0.1, -1.7, -0.35); c.lineTo(1.4, -0.35); c.quadraticCurveTo(2.4, 0.1, 2.9, 1.25); c.quadraticCurveTo(1.6, 0.72, 0, 0.72); c.quadraticCurveTo(-1.2, 0.72, -1.5, 1.5); c.closePath();
  o.cor(M1, 0.8, 'madeira').forma(c, 1.5, 0, 0, 0, 0, 0, 0, 1, 0.12, 16);
  for (const y of [0.05, 0.36]) o.cor(M2, 0.85, 'madeira').fio([[-2.25 + y * 0.3, y + 0.32, 0.9], [0, y + 0.02, 0.93], [2.2 + y * 0.5, y + 0.26, 0.9]], 0.04, 20);
  o.cor(OURO, 0.4).fio([[-2.52, 1.52, 0.84], [-1.5, 1.52, 0.86], [-1.15, 0.86, 0.88], [0, 0.74, 0.88], [1.6, 0.76, 0.88], [2.92, 1.27, 0.84]], 0.05, 40);
  for (const x of [-0.9, 0, 0.9]) o.cor(M2, 0.7, 'madeira').aro(0.15, 0.045, x, 0.22, 0.9).cor(0x33291f, 0.6).bola(0.13, x, 0.22, 0.87, 1, 1, 0.3, 0, 0, 0, 14);
  o.cor(M2, 0.85, 'madeira').barra([2.6, 1.2, 0], [3.7, 1.75, 0], 0.08, 0.04).barra([0.2, 0.7, 0], [0.2, 5.2, 0], 0.09, 0.05).barra([-1.5, 1, 0], [-1.5, 3.9, 0], 0.075, 0.045);
  // velas cheias de vento, com remendos coloridos
  const vela = (x: number, y: number, l: number, a: number, cor: number) => { const s = new THREE.Shape(); s.moveTo(-l * 0.46, a / 2); s.lineTo(l * 0.46, a / 2); s.quadraticCurveTo(l * 0.62, 0, l * 0.54, -a / 2); s.quadraticCurveTo(0, -a / 2 + 0.2, -l * 0.54, -a / 2); s.quadraticCurveTo(-l * 0.4, 0, -l * 0.46, a / 2); o.cor(cor, 0.95, 'pano').forma(s, 0.05, x, y, 0.14, 0, 0, 0, 1, 0.03, 14).cor(M2, 0.85, 'madeira').barra([x - l * 0.54, y + a / 2, 0.1], [x + l * 0.54, y + a / 2, 0.1], 0.045); };
  vela(0.2, 2.65, 2.6, 1.7, 0xfdf0d4); vela(0.2, 4.25, 1.9, 1.1, 0xe5735c); vela(-1.5, 2.9, 1.6, 1.4, 0xe5735c);
  o.cor(0x8ec3a7, 0.95, 'pano').cubo(0.36, 0.34, 0.03, 0.95, 2.95, 0.24, 0, 0, 0.2).cor(0xf2b75c, 0.95, 'pano').cubo(0.32, 0.36, 0.03, -0.62, 2.15, 0.24, 0, 0, -0.15).cubo(0.24, 0.24, 0.03, -1.2, 2.7, 0.24, 0, 0, 0.3);
  o.em(0.18, 2.68, 0.24, () => marca(o, 0x5b3a72, 0xfdf0d4), 0, 1.65);
  const b = new THREE.Shape(); b.moveTo(0, 0.3); b.quadraticCurveTo(0.5, 0.44, 1.0, 0.26); b.lineTo(0.8, 0); b.lineTo(1.0, -0.3); b.quadraticCurveTo(0.5, -0.14, 0, -0.3); b.closePath();
  o.cor(0x5b3a72, 0.95, 'pano').forma(b, 0.03, 0.22, 5.35, 0, 0, 0, 0, 1, 0.012, 8);
  o.em(-2.1, 1.75, 0.3, () => o.cor(OURO, 0.35).tubo(0.1, 0.14, 0.3).cor(0xfff0a8, 0.3, 'liso', 0.6).bola(0.13, 0, 0.3, 0));
}
/** A moeda grande que balança em cima do navio: ali tem prêmio. */
export function moedona(o: Obra): void {
  const e = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.2 : 0.42; if (i) e.lineTo(Math.cos(a) * r, Math.sin(a) * r); else e.moveTo(Math.cos(a) * r, Math.sin(a) * r); } e.closePath();
  o.cor(OURO, 0.32, 'liso', 0.25).tubo(0.82, 0.82, 0.16, 0, 0, -0.08, PI / 2, 0, 0, 36).cor(0xe09a2a, 0.35, 'liso', 0.15).aro(0.78, 0.09, 0, 0, 0.06).cor(0xfff0a8, 0.3, 'liso', 0.4).forma(e, 0.06, 0, 0, 0.06, 0, 0, 0, 1.1, 0.03, 4);
}
export function barril(o: Obra, cor: number = M3): void {
  o.cor(cor, 0.8, 'madeira').torno([[0.001, -0.02], [0.26, 0], [0.33, 0.2], [0.35, 0.36], [0.33, 0.52], [0.26, 0.72], [0.001, 0.72]], 0, 0, 0, 22);
  for (const y of [0.13, 0.59]) o.cor(FERRO, 0.45).aro(0.312, 0.028, 0, y, 0, PI / 2);
  o.em(-0.02, 0.36, 0.365, () => marca(o, 0xfff3d6, 0x4a2c5e), 0, 0.6);
}
export const coquinho = (o: Obra, r = 0.15): Obra => { o.cor(0x7b5232, 0.95, 'pedra').bola(r, 0, 0, 0, 1, 1.02, 1, 0, 0, 0, 18).cor(0x3f2817, 0.8); for (const [x, y] of [[-0.35, 0.3], [0.35, 0.3], [0, -0.15]]) o.bola(r * 0.17, x * r, y * r, r * 0.9, 1, 1, 0.5, 0, 0, 0, 8); return o; };
/** Canhão de bambu em cima de um carrinho; a boca aponta para -z. */
export function canhao(o: Obra): void {
  o.cor(M1, 0.8, 'madeira').cubo(0.56, 0.16, 0.8, 0, 0.24, 0.05, 0, 0, 0, 0.04);
  for (const l of [-1, 1]) for (const z of [-0.2, 0.32]) o.cor(M2, 0.85, 'madeira').tubo(0.17, 0.17, 0.1, l * 0.33 - 0.05, 0.17, z, 0, 0, -PI / 2, 20).cor(OURO, 0.4).bola(0.05, l * 0.39, 0.17, z, 0.6, 1, 1, 0, 0, 0, 10);
  o.cor(0x8fb04f, 0.55).barra([0, 0.42, 0.42], [0, 0.62, -0.66], 0.2, 0.19, 22).cor(0x6f8f3a, 0.6);
  for (const k of [0.04, 0.36, 0.68, 0.97]) o.aro(0.205, 0.03, 0, 0.42 + 0.2 * k, 0.42 - 1.08 * k, 0.18);
  o.cor(0x2f3a1c, 0.7).bola(0.165, 0, 0.625, -0.665, 1, 1, 0.12, 0.18, 0, 0, 18).cor(0x8fb04f, 0.55).bola(0.2, 0, 0.42, 0.44, 1, 1, 0.5, 0, 0, 0, 18);
}
/** O papagaio que toca: corpo, asas e bico soltos para mexer. */
export function papagaio() {
  const g = new THREE.Group(), v = 0x4fae5e;
  peca(g, (o) => { o.cor(M2, 0.85, 'madeira').barra([0, -1.25, 0], [0, -0.05, 0], 0.045, 0.04).barra([-0.34, -0.04, 0], [0.34, -0.04, 0], 0.042).cor(M1, 0.85, 'madeira').tubo(0.24, 0.28, 0.08, 0, -1.27, 0); });
  const corpo = peca(g, (o) => {
    o.cor(v, 0.7).bola(0.25, 0, 0.3, 0, 0.95, 1.18, 0.9, 0.1, 0, 0, 24).cor(0xf6d25a, 0.7).bola(0.19, 0, 0.27, 0.1, 0.9, 1.1, 0.75, 0, 0, 0, 20);
    for (const [x, c] of [[-0.07, 0xe5533d], [0, 0x3f7fc4], [0.07, 0xe5533d]] as const) o.cor(c, 0.7).capsula(0.045, 0.34, x, -0.1, -0.16, 0.4, 0, x * 1.6);
    for (const l of [-1, 1]) o.cor(0xf0a03c, 0.6).bola(0.055, l * 0.09, 0.015, 0.06, 0.8, 0.5, 1.2, 0, 0, 0, 10);
  });
  const cabeca = peca(corpo, (o) => {
    o.cor(0xe5533d, 0.7).bola(0.21, 0, 0.08, 0, 1, 0.98, 0.95, 0, 0, 0, 24).cor(0xfff3e4, 0.7); for (const l of [-1, 1]) { o.bola(0.095, l * 0.1, 0.09, 0.12, 1, 1.1, 0.6, 0, l * 0.4, 0, 16); }
    for (const l of [-1, 1]) olho(o, l * 0.1, 0.11, 0.18, 0.05, l);
    o.cor(0x3b3340, 0.4).bola(0.085, 0, 0.035, 0.215, 0.85, 1, 1, 0.4, 0, 0, 16).bola(0.05, 0, -0.035, 0.245, 0.7, 1, 0.8, 0.5, 0, 0, 12);
    for (const [a, c] of [[-0.3, 0xe5533d], [0, 0xf6d25a], [0.3, 0xe5533d]] as const) o.cor(c, 0.7).capsula(0.032, 0.13, a * 0.28, 0.3, -0.04, -0.35, 0, -a);
  }, 0, 0.6, 0.03);
  const bico = peca(cabeca, (o) => o.cor(0x5a4d5e, 0.4).bola(0.045, 0, -0.06, 0.2, 0.8, 0.6, 1, 0, 0, 0, 12));
  const asas = [-1, 1].map((l) => peca(corpo, (o) => { o.cor(0x3f9a50, 0.7).bola(0.14, l * 0.03, -0.14, 0, 0.4, 1.35, 0.95, 0, 0, 0, 16).cor(0x3f7fc4, 0.7).bola(0.1, l * 0.04, -0.26, -0.03, 0.4, 1.25, 0.85, 0, 0, 0, 14).cor(0xf6d25a, 0.7).bola(0.06, l * 0.05, -0.36, -0.05, 0.4, 1.2, 0.8, 0, 0, 0, 10); }, l * 0.22, 0.44, 0));
  return { g, corpo, cabeca, bico, asas };
}
export type Desenho = 'sol' | 'estrela' | 'peixe' | 'coracao';
/** O desenho na frente do tambor: quem não distingue as cores escolhe pela figura. */
function desenho(o: Obra, d: Desenho): void {
  o.cor(0xfff8e6, 0.5);
  if (d === 'sol') { o.bola(0.085, 0, 0, 0, 1, 1, 0.3, 0, 0, 0, 16); for (let i = 0; i < 8; i++) { const a = i * PI / 4; o.barra([Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0], [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0], 0.016); } return; }
  if (d === 'peixe') { o.bola(0.1, 0.02, 0, 0, 1.2, 0.75, 0.3, 0, 0, 0, 16); const r = new THREE.Shape(); r.moveTo(-0.07, 0); r.lineTo(-0.18, 0.09); r.lineTo(-0.18, -0.09); r.closePath(); o.forma(r, 0.02, 0, 0, 0, 0, 0, 0, 1, 0.008, 4); return; }
  const s = new THREE.Shape();
  if (d === 'estrela') { for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.07 : 0.15; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }
  else { s.moveTo(0, -0.13); s.bezierCurveTo(-0.24, 0.03, -0.12, 0.18, 0, 0.07); s.bezierCurveTo(0.12, 0.18, 0.24, 0.03, 0, -0.13); }
  o.forma(s, 0.02, 0, 0, 0, 0, 0, 0, 1, 0.01, 10);
}
export function tambor(o: Obra, cor: number, d: Desenho): void {
  o.cor(cor, 0.6).torno([[0.001, 0], [0.22, 0], [0.27, 0.12], [0.285, 0.3], [0.28, 0.42]], 0, 0, 0, 26).cor(0xfdf0d8, 0.8, 'pano').tubo(0.29, 0.29, 0.05, 0, 0.42, 0, 0, 0, 0, 28).cor(OURO, 0.4).aro(0.292, 0.022, 0, 0.43, 0, PI / 2).aro(0.235, 0.022, 0, 0.02, 0, PI / 2);
  o.em(0, 0.23, 0.285, () => desenho(o, d), 0, 1, -0.12);
}
export function pedra(o: Obra, s = 1): void {
  o.cor(0x7d8794, 0.95, 'pedra').bola(0.5 * s, 0, 0.12, 0, 1.05, 1.15, 0.9, 0, 0.4, 0.1, 9).cor(0x929caa, 0.95, 'pedra').bola(0.34 * s, 0.32 * s, 0, 0.16, 1, 0.95, 0.9, 0, 1, 0, 8).bola(0.28 * s, -0.36 * s, -0.02, 0.1, 1, 0.9, 1, 0, 2, 0, 8).cor(0x5f9a72, 0.95).bola(0.2 * s, -0.06 * s, 0.58 * s, 0.1, 1.5, 0.35, 1.2, 0, 0, 0, 10);
}
/** Garrafa com um pedaço de mapa dentro. */
export function garrafa(o: Obra): void { o.cor(0x7fcfb4, 0.15, 'liso', 0.12).capsula(0.14, 0.26, 0, 0.2, 0, 0, 0, 0.5).cor(0x9be0c8, 0.15, 'liso', 0.12).barra([-0.1, 0.38, 0], [-0.19, 0.56, 0], 0.065, 0.055).cor(0xb98350, 0.9).barra([-0.18, 0.55, 0], [-0.23, 0.64, 0], 0.055).cor(0xfdf0d4, 0.9, 'pano').capsula(0.075, 0.2, 0.0, 0.2, 0.1, 0, 0, 0.5).cor(0xe5533d, 0.7).aro(0.08, 0.018, 0, 0.2, 0.1, PI / 2 - 0.4, 0.5); }
/** Bote a remo, com a proa para -z. */
export function bote(o: Obra): void {
  const p: [number, number][] = [[-0.62, 0.7], [-0.66, 0], [-0.5, -0.7], [0, -1.15], [0.5, -0.7], [0.66, 0], [0.62, 0.7]];
  const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
  o.cor(M2, 0.85, 'madeira').forma(s, 0.08, 0, -0.18, 0, -PI / 2, 0, 0, 0.9, 0.03, 10);
  for (const [k, y, c] of [[0.93, -0.06, M1], [1, 0.08, M3], [1.05, 0.22, M1]] as const) o.cor(c, 0.8, 'madeira').fio([...p, p[0]].map(([x, z]) => [x * k, y + Math.max(0, -z - 0.6) * 0.16, z * k]), 0.085, 44);
  o.cor(0xe5735c, 0.6).fio([...p, p[0]].map(([x, z]) => [x * 1.07, 0.31 + Math.max(0, -z - 0.6) * 0.16, z * 1.07]), 0.04, 44).cor(M3, 0.8, 'madeira').cubo(1.1, 0.07, 0.3, 0, 0.1, 0.12, 0, 0, 0, 0.03);
}
export const remo = (o: Obra): Obra => o.cor(M3, 0.8, 'madeira').barra([0, 0, 0], [0.95, -0.28, 0], 0.032).bola(0.15, 1.05, -0.31, 0, 1.5, 0.95, 0.22, 0, 0, -0.28, 14);
/** O baú grande: a tampa abre para trás. */
export function bau() {
  const g = new THREE.Group();
  peca(g, (o) => {
    o.cor(M1, 0.8, 'madeira').cubo(1.2, 0.62, 0.8, 0, 0.02, 0, 0, 0, 0, 0.05).cor(OURO, 0.4);
    for (const x of [-0.5, 0.5]) o.cubo(0.12, 0.64, 0.84, x, 0.01, 0, 0, 0, 0, 0.03);
    o.cubo(1.24, 0.08, 0.84, 0, 0.01, 0, 0, 0, 0, 0.03).cor(0x4a2c1a, 0.9).cubo(1.02, 0.04, 0.62, 0, 0.625, 0, 0, 0, 0, 0.02);
  });
  const ouro = peca(g, (o) => { for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.045 * Math.sqrt(i) * 1.25; o.cor(i % 4 ? OURO : 0xffe07a, 0.32, 'liso', 0.22).tubo(0.085, 0.085, 0.03, Math.cos(a) * r * 1.35, 0.63 + (0.24 - r * 0.6) * (0.6 + 0.4 * Math.abs(Math.sin(i))), Math.sin(a) * r * 0.8, Math.sin(i * 1.7) * 0.7, 0, Math.cos(i * 2.3) * 0.7, 16); } o.cor(0xe5533d, 0.15, 'liso', 0.15).bola(0.09, 0.26, 0.86, 0.12, 1, 1, 1, 0, 0, 0, 7).cor(0x4f9ae0, 0.15, 'liso', 0.15).bola(0.08, -0.24, 0.84, 0.16, 1, 1, 1, 0, 0, 0, 7); });
  const tampa = new THREE.Group(); tampa.position.set(0, 0.64, -0.4); g.add(tampa);
  peca(tampa, (o) => {
    const s = new THREE.Shape(); s.moveTo(-0.4, 0); s.lineTo(0.4, 0); s.absarc(0, 0, 0.4, 0, PI, false); s.closePath();
    o.cor(M3, 0.8, 'madeira').forma(s, 1.14, 0, 0, 0.4, 0, PI / 2, 0, 1, 0.03, 16).cor(OURO, 0.4); for (const x of [-0.5, 0.5]) o.forma(s, 0.12, x, 0, 0.4, 0, PI / 2, 0, 1.05, 0.015, 16);
    o.cor(OURO, 0.35).cubo(0.28, 0.3, 0.08, 0, -0.2, 0.84, 0, 0, 0, 0.04).cor(0x4a2c1a, 0.6).bola(0.045, 0, -0.03, 0.885, 1, 1, 0.4, 0, 0, 0, 12).barra([0, -0.04, 0.89], [0, -0.13, 0.89], 0.02);
  });
  return { g, tampa, ouro };
}
/** Buraco na areia, com o montinho em volta. */
export function buraco(o: Obra): void { o.cor(0x9c7440, 1, 'pedra').bola(0.2, 0, -0.005, 0, 1, 0.12, 0.92, 0, 0, 0, 20).cor(AREIA, 1, 'pedra'); for (let i = 0; i < 12; i++) { const a = i * 0.5236; o.bola(0.075, Math.cos(a) * 0.225, 0.01, Math.sin(a) * 0.205, 1.2, 0.6, 1.1, 0, -a, 0, 10); } }
/** Marca de X onde dá para cavar. */
export function xis(o: Obra): void { o.cor(0xeccf95, 1, 'pedra').bola(0.21, 0, 0, 0, 1, 0.26, 0.92, 0, 0, 0, 18).cor(0xc2503a, 0.8).barra([-0.085, 0.06, -0.075], [0.085, 0.06, 0.075], 0.026).barra([0.085, 0.06, -0.075], [-0.085, 0.06, 0.075], 0.026); }
/** Pedaço de mapa. */
export function mapinha(o: Obra): void {
  const s = new THREE.Shape(); s.moveTo(-0.26, -0.18); s.quadraticCurveTo(-0.1, -0.23, 0.04, -0.18); s.lineTo(0.25, -0.2); s.quadraticCurveTo(0.29, 0, 0.24, 0.19); s.lineTo(0.02, 0.17); s.quadraticCurveTo(-0.14, 0.22, -0.27, 0.18); s.quadraticCurveTo(-0.22, 0, -0.26, -0.18);
  o.cor(0xf3dba6, 0.9, 'pano').forma(s, 0.02, 0, 0, 0, 0, 0, 0, 1, 0.012, 10).cor(0x9a6a3a, 0.8); for (let i = 0; i < 4; i++) o.barra([-0.18 + i * 0.09, -0.08 + (i % 2) * 0.05, 0.035], [-0.135 + i * 0.09, -0.05 + (i % 2) * 0.05, 0.035], 0.012);
  o.cor(0xd8432f, 0.7).barra([0.12, 0.04, 0.035], [0.19, 0.11, 0.035], 0.017).barra([0.19, 0.04, 0.035], [0.12, 0.11, 0.035], 0.017);
}
/** As cinco figuras do cadeado. */
export const SEGREDO: [id: string, nome: string, f: (o: Obra) => void][] = [
  ['concha', 'Concha', (o) => { o.em(0, 0, 0, () => concha(o, 'vieira', 0xf08aa0), 0, 1, 1.25); }], ['estrela', 'Estrela', (o) => { o.em(0, 0, 0, () => concha(o, 'estrela', 0xf0913a), 0, 1, 1.25); }], ['coco', 'Coco', (o) => { coquinho(o, 0.2); }],
  ['peixe', 'Peixe', (o) => { o.cor(0x4f9ae0, 0.45).bola(0.22, 0.03, 0, 0, 1.25, 0.85, 0.5, 0, 0, 0, 22).cor(0x3a78bd, 0.5); const r = new THREE.Shape(); r.moveTo(-0.2, 0); r.lineTo(-0.44, 0.19); r.quadraticCurveTo(-0.37, 0, -0.44, -0.19); r.closePath(); o.forma(r, 0.05, 0, 0, -0.025, 0, 0, 0, 1, 0.02, 8).cor(0xffd45c, 0.5).bola(0.09, -0.02, -0.02, 0.09, 0.5, 1.3, 0.4, 0, 0, 0, 12); olho(o, 0.18, 0.05, 0.075, 0.05); }],
  ['ancora', 'Âncora', (o) => o.cor(0x6c5b8c, 0.4).aro(0.07, 0.026, 0, 0.3, 0).barra([0, 0.24, 0], [0, -0.24, 0], 0.034).barra([-0.13, 0.15, 0], [0.13, 0.15, 0], 0.028).fio([[-0.24, -0.06, 0], [-0.17, -0.2, 0], [0, -0.26, 0], [0.17, -0.2, 0], [0.24, -0.06, 0]], 0.036, 20).bola(0.055, -0.245, -0.045, 0, 1, 1.2, 0.8, 0, 0, 0, 10).bola(0.055, 0.245, -0.045, 0, 1, 1.2, 0.8, 0, 0, 0, 10)],
];
/** Roupa dos piratas: chapéu com o peixinho, tapa-olho e lenço listrado. */
export const chapeuPirata = (cor: number, fita: number): Peca => naCabeca((o) => o.em(0, 1.74, -0.02, () => {
  o.cor(cor, 0.9, 'pano').torno([[0.4, -0.03], [0.44, -0.02], [0.42, 0.04], [0.34, 0.22], [0.2, 0.34], [0.001, 0.36]], 0, 0, 0, 26);
  const a = new THREE.Shape(); a.moveTo(-0.66, 0.02); a.quadraticCurveTo(-0.44, 0.36, 0, 0.44); a.quadraticCurveTo(0.44, 0.36, 0.66, 0.02); a.quadraticCurveTo(0.34, -0.1, 0, -0.08); a.quadraticCurveTo(-0.34, -0.1, -0.66, 0.02);
  o.forma(a, 0.07, 0, 0.02, 0.3, -0.2, 0, 0, 1, 0.035, 14).cor(fita, 0.6).fio([[-0.68, 0.04, 0.35], [-0.42, 0.36, 0.33], [0, 0.46, 0.29], [0.42, 0.36, 0.33], [0.68, 0.04, 0.35]], 0.03, 30);
  o.em(-0.02, 0.17, 0.43, () => marca(o, 0xfff3d6, cor), 0, 0.62, -0.2);
}));
export const tapaOlho = (): Peca => naCabeca((o) => o.cor(0x33262b, 0.8).bola(0.155, 0.258, 1.47, 0.6, 1, 0.95, 0.42, 0, 0.32, 0, 18).fio([[0.24, 1.6, 0.58], [-0.1, 1.68, 0.56], [-0.42, 1.62, 0.32]], 0.02, 16).fio([[0.36, 1.45, 0.55], [0.5, 1.42, 0.3]], 0.02, 8));
/** Número que fica no lugar onde ela cavou. */
export function plaquinha(n: number, cor: string): THREE.Sprite {
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d')!;
  x.beginPath(); x.arc(48, 48, 40, 0, 7); x.fillStyle = cor; x.fill(); x.lineWidth = 7; x.strokeStyle = '#4a2c1a'; x.stroke();
  x.font = '58px "Lilita One"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 9; x.lineJoin = 'round'; x.strokeText(String(n), 48, 51); x.fillStyle = '#fff'; x.fillText(String(n), 48, 51);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false })); s.scale.setScalar(0.36); return s;
}
const coracaozinho = (o: Obra): void => { const s = new THREE.Shape(); s.moveTo(0, -0.42); s.bezierCurveTo(-0.76, 0.08, -0.4, 0.6, 0, 0.24); s.bezierCurveTo(0.4, 0.6, 0.76, 0.08, 0, -0.42); o.cor(0xe8433f, 0.35).forma(s, 0.16, 0, 0, -0.08, 0, 0, 0, 1, 0.09, 14).cor(0xffb3a8, 0.3).bola(0.07, -0.2, 0.2, 0.16, 1.3, 0.8, 0.3, 0, 0, 0.6, 12); };
const pazona = (o: Obra): Obra => o.cor(M3, 0.8, 'madeira').barra([0, 0.05, 0], [0, 0.72, 0], 0.045).cor(0xe5735c, 0.5).barra([-0.14, 0.74, 0], [0.14, 0.74, 0], 0.05).cor(0x9aa7b4, 0.35).bola(0.2, 0, -0.12, 0, 0.95, 1.3, 0.28, 0, 0, 0, 20);
/** As fotos do mapa, dos botões, das chances e das figuras do cadeado: [nome, objeto, giro]. */
export function retratosPiratas(): [string, THREE.Object3D, number][] {
  return [
    ['navio', faz((o) => navio(o)), -0.3], ['mapa', faz((o) => mapinha(o)), -0.15], ['vida', faz(coracaozinho), -0.15], ['s_coco', faz((o) => { coquinho(o, 0.4); }), -0.25], ['pa', faz((o) => { pazona(o); }), -0.25],
    ['coco', faz((o) => canhao(o)), 2.5], ['barris', faz((o) => { barril(o); o.em(0.72, 0, -0.35, () => barril(o, 0x7fa8b8), -0.2, 0.92); }), -0.15], ['papagaio', papagaio().corpo, -0.3],
    ['cava', faz((o) => { o.em(0, 0, 0, () => xis(o), 0, 2.2); o.em(0.34, 0.42, 0.08, () => { pazona(o); }, 0, 0.95, 0, -0.35); }), -0.2], ['rema', faz((o) => { bote(o); o.em(0.62, 0.32, 0.1, () => { remo(o); }).em(-0.62, 0.32, 0.1, () => { remo(o); }, PI); }), 2.6],
    ['noite', faz((o) => { pedra(o); o.em(0.05, 1.12, -0.2, () => { o.cor(0x8f9bc4, 0.9).bola(0.3, 0, 0, 0, 1.2, 0.8, 0.8).bola(0.24, -0.34, -0.04, 0, 1, 0.8, 0.8).bola(0.25, 0.36, -0.03, 0, 1, 0.8, 0.8).cor(0x6fb4ee, 0.3); for (const x of [-0.34, -0.05, 0.26]) o.bola(0.05, x, -0.38 - Math.abs(x) * 0.2, 0.06, 0.8, 1.5, 0.8, 0, 0, 0, 10); }); }), -0.2],
    ['bau', (() => { const b = bau(); b.tampa.rotation.x = -1.1; return b.g; })(), -0.4],
    ...SEGREDO.map(([id, , f]): [string, THREE.Object3D, number] => [`f_${id}`, faz(f), id === 'peixe' ? -0.1 : 0]),
  ];
}
