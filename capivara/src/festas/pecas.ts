/** Peças que se repetem nas festas (flores, balões, bandeirinhas, bolos) e o jeito de arrumar cada lugar. */
import * as THREE from 'three';
import type { Lugar } from '../cenarios';
import { presente } from './natal';
import { Obra, coracao, cordao, reparte } from './obra';

export type P3 = [number, number, number];
export const FOLHA = [0x4d8f3c, 0x5fa148, 0x3f7f38];
const Shape = THREE.Shape;
const risca = (pts: [number, number][]) => { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

/** Pendura uma peça repetida num cordão. */
export function varal(o: Obra, g: P3[], barriga: number, n: number, cor: number, item: (i: number) => void): void {
  const l = cordao(g, barriga);
  o.cor(cor, 0.8).fio(l, 0.011);
  reparte(l, n, ([x, y, z], i) => o.em(x, y, z, () => item(i), o.s(-0.22, 0.22), 1, 0, o.s(-0.05, 0.05)));
}
const JUNINA = risca([[-0.5, 0], [0.5, 0], [0.5, -1.25], [0, -0.85], [-0.5, -1.25]]);
const PONTA = risca([[-0.5, 0], [0.5, 0], [0, -1.15]]);
export const bandeirinha = (o: Obra, cor: number, t: number, junina = true) => o.cor(cor, 0.95, 'pano', 0.05, 0, 0.5).forma(junina ? JUNINA : PONTA, 0.02, 0, 0, 0, 0, 0, 0, t, 0);

export function flor(o: Obra, x: number, y: number, z: number, r: number, cor: number, miolo = 0xf2b632, petalas = 6, rx = 0, ry = 0): void {
  o.em(x, y, z, () => {
    o.cor(cor, 0.75).varia(0.06);
    for (let i = 0; i < petalas; i++) { const a = (i / petalas) * 6.283; o.bola(0.42, Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.02, 1.12, 0.72, 0.3, 0, -0.25, a, 7); }
    o.cor(miolo, 0.8, 'pedra').bola(0.27, 0, 0, 0.1, 1, 1, 0.6, 0, 0, 0, 7);
  }, ry, r, rx);
}
/** Rosa: um botão enrolado. */
export function rosa(o: Obra, x: number, y: number, z: number, r: number, cor: number): void {
  o.em(x, y, z, () => {
    const c = new THREE.Color(cor);
    o.cor(c.clone().multiplyScalar(0.8), 0.7).bola(0.5, 0, 0, 0, 1, 1, 0.9, 0, 0, 0, 9);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.16 + i * 0.062; o.cor(c.clone().multiplyScalar(0.88 + i * 0.022), 0.7).bola(0.42, Math.cos(a) * q, Math.sin(a) * q, 0.42 - q * 0.62, 0.92, 0.92, 0.34, Math.sin(a) * -0.75, Math.cos(a) * 0.75, 0, 7); }
  }, o.s(-0.2, 0.2), r);
}
export const folha = (o: Obra, x: number, y: number, z: number, t: number, rz: number, ry = 0) => o.cor(o.um(FOLHA), 0.85).varia(0.1).em(x, y, z, () => o.bola(0.5, 0, 0.45, 0, 0.42, 1, 0.12, 0.2, 0, 0, 7), ry, t, 0, rz);
export function arranjo(o: Obra, pts: P3[], r: number, cores: number[], folhas = 2, tipo: 'flor' | 'rosa' = 'flor'): void {
  pts.forEach(([x, y, z], i) => {
    for (let k = 0; k < folhas; k++) folha(o, x, y, z - r * 0.4, r * 2, o.s(0, 6.28), o.s(-0.4, 0.4));
    const c = cores[i % cores.length], q = r * o.s(0.82, 1.15);
    if (tipo === 'rosa') rosa(o, x, y, z + r * 0.2, q * 1.05, c); else flor(o, x, y, z + r * 0.25, q, c, c === 0xf6c944 ? 0xb8742a : 0xf2b632, 6, o.s(-0.25, 0.1), o.s(-0.3, 0.3));
  });
}
/** Coroa de flores para a parede. */
export const coroa = (o: Obra, cores: number[], n = 13, forma?: (a: number) => [number, number], tipo: 'flor' | 'rosa' = 'flor') => arranjo(o, Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; const [x, y] = forma ? forma(a) : [Math.cos(a), Math.sin(a)]; return [x, y, 0.1] as P3; }), 0.27, cores, 3, tipo);
export const noCoracao = (a: number): [number, number] => [0.98 * Math.sin(a) ** 3, 0.062 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.1];

export function vaso(o: Obra, cor: number, cores: number[], n = 9, t = 1, tipo: 'flor' | 'rosa' = 'flor'): void {
  o.em(0, 0, 0, () => {
    o.cor(cor, 0.45).torno([[0.001, 0], [0.17, 0], [0.23, 0.1], [0.245, 0.24], [0.17, 0.4], [0.19, 0.46], [0.165, 0.45], [0.14, 0.38], [0.001, 0.34]], 0, 0, 0, 24);
    const pts: P3[] = [];
    for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.08 + 0.27 * Math.sqrt(i / n), y = 0.98 - q * 0.75 + o.s(-0.05, 0.05); pts.push([Math.cos(a) * q, y, Math.sin(a) * q * 0.8 + 0.05]); o.cor(FOLHA[0], 0.85).barra([0, 0.34, 0], [Math.cos(a) * q, y, Math.sin(a) * q * 0.8], 0.013, 0.011, 5); }
    arranjo(o, pts, 0.125, cores, 3, tipo);
  }, 0, t, 0, 0, 0.45);
}
export function balao(o: Obra, x: number, y: number, z: number, r: number, cor: number, pe: P3 = [x, y - r * 4, z]): void {
  o.cor(0xf5efe2, 0.7).fio([[x, y - r * 1.2, z], [x + (pe[0] - x) * 0.35 + 0.03, y + (pe[1] - y) * 0.55, z + (pe[2] - z) * 0.4], pe], 0.006, 8);
  o.cor(cor, 0.2, 'liso', 0.07, 0, 0).torno([[0.001, -1.16], [0.1, -1.18], [0.05, -1.08], [0.3, -0.96], [0.66, -0.62], [0.92, -0.15], [1, 0.22], [0.92, 0.58], [0.68, 0.86], [0.36, 1], [0.001, 1.05]], x, y, z, 20, r);
}
export function baloes(o: Obra, cores: number[], n = 7, t = 1): void {
  o.em(0, 0, 0, () => { for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.6, q = 0.17 * Math.sqrt(i) * 1.45; balao(o, Math.cos(a) * q, 1.75 + Math.sin(a) * q * 1.05 + (i % 2) * 0.05, Math.sin(a * 1.7) * 0.2, 0.23, cores[i % cores.length], [0, 0.42, 0]); } }, 0, t);
}
export function bolo(o: Obra, massa: number, calda: number, enfeite: (o: Obra) => void, t = 1): void {
  o.em(0, 0, 0, () => {
    o.cor(0xffffff, 0.35).torno([[0.001, 0], [0.22, 0], [0.09, 0.05], [0.07, 0.15], [0.52, 0.19], [0.55, 0.23], [0.001, 0.22]], 0, 0, 0, 32);
    o.cor(massa, 0.8).torno([[0.001, 0.22], [0.42, 0.22], [0.44, 0.26], [0.44, 0.55], [0.4, 0.6], [0.001, 0.6]], 0, 0, 0, 32);
    o.cor(calda, 0.4).torno([[0.445, 0.52], [0.455, 0.56], [0.41, 0.625], [0.001, 0.635]], 0, 0, 0, 32);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; o.capsula(0.045, 0.05 + (i % 3) * 0.05, Math.cos(a) * 0.43, 0.52 - (i % 3) * 0.02, Math.sin(a) * 0.43); }
    enfeite(o);
  }, 0, t, 0, 0, 0.45);
}
export const coracaozinho = (o: Obra, x: number, y: number, z: number, t: number, cor: number, rx = 0, ry = 0, rz = 0) => o.cor(cor, 0.5, 'liso', 0.04).forma(coracao(), 0.34, x, y, z, rx, ry, rz, t, 0.2, 6);
export const vela = (o: Obra, x: number, y: number, z: number, h: number, r = 0.05, cor = 0xfff1d6) => o.cor(cor, 0.5).tubo(r, r * 1.05, h, x, y, z).cor(0xffb23c, 0.4, 'liso', 1.4, 0.3).bola(r * 0.5, x, y + h + r * 0.85, z, 1, 1.9, 1, 0, 0, 0, 8).halo(x, y + h + r, z + 0.05, 0xffb14d, r * 11, 0.3, 0.5);
export { presente };

/** O conjunto de uma festa: cada peça é feita na origem, no tamanho que cabe no seu lugar. */
export interface Conjunto {
  /** cordão de cá para lá (dentro de casa, no quintal e atravessando a rua) */ varal(o: Obra, g: P3[], barriga: number, n: number, t: number): void;
  /** enfeite de parede, raio 1 */ parede(o: Obra): void;
  /** em cima da pia, uns 0,5 de altura */ mesa(o: Obra): void;
  /** de pé no chão, uns 2 de altura */ chao(o: Obra): void;
  /** a cena no alto da colina do quintal, uns 2,6 de largura */ cena(o: Obra): void;
  /** no canto do quintal, uns 2,5 de altura */ canto(o: Obra): void;
  /** o monumento da praça da cidade */ praca(o: Obra): void;
  igreja?(o: Obra): void;
  /** papel e fita dos presentes que abrem */ papel: [number, number][];
}
/** Presentes que a criança abre em cada lugar (na frente, longe dos amigos, para o dedo achar). */
export const PACOTES = { cozinha: 2, quarto: 2, quintal: 2, vila: 2, escola: 2 };
/** Põe o conjunto no espaço que o celular mostra em cada lugar. */
export const arruma = (c: Conjunto) => (o: Obra, l: Lugar): void => {
  const la = (x: number, y: number, z: number, f: (o: Obra) => void, t = 1, ry = 0) => o.em(x, y, z, () => f(o), ry, t);
  const da = (i: number, x: number, y: number, z: number, w: number, h: number, d: number, gira: number) => presente(o, x, y, z, w, h, d, gira, ...c.papel[i % c.papel.length]);
  if (l === 'cozinha') { c.varal(o, [[-1.95, 3.25, -2.5], [-1.2, 2.98, -2.5], [0.5, 2.98, -2.5], [1.6, 3.2, -1.95]], 0.13, 17, 1); la(-1.34, 2.3, -1.4, c.parede, 0.2, 0.12); la(1.24, 1.43, -1.74, c.mesa, 0.95, -0.1); da(0, 1.12, 0, -0.62, 0.42, 0.38, 0.38, -0.35); da(1, 1.0, 0.41, -0.66, 0.28, 0.2, 0.26, 0.3); }
  if (l === 'banho') { c.varal(o, [[-1.9, 3.25, -2.5], [-1.08, 3.0, -2.5], [0.5, 3.0, -2.5], [1.9, 3.25, -2.5]], 0.14, 17, 1); la(1.14, 2.36, -2.46, c.parede, 0.28); la(-1.3, 2.1, -2.46, c.parede, 0.2); }
  if (l === 'quarto') { c.varal(o, [[-0.55, 3.1, -2.5], [0.35, 3.0, -2.5], [1.2, 3.05, -2.5], [2.0, 3.25, -2.5]], 0.14, 14, 1); la(-1.06, 0, -1.2, c.chao, 1, 0.15); la(1.42, 2.2, -2.5, c.parede, 0.27); da(2, 1.1, 0, 0.12, 0.42, 0.34, 0.38, -0.3); da(0, -1.02, 0, -0.1, 0.4, 0.34, 0.36, 0.35); }
  if (l === 'quintal') {
    o.cor(0x3f8f2c, 1).bola(4.6, 0, -2.85, -8.4, 1.25, 1, 0.8, 0, 0, 0, 40);
    da(0, -1.3, 0, 1.75, 0.46, 0.4, 0.42, 0.4); da(1, 1.3, 0, 1.75, 0.46, 0.36, 0.42, -0.35);
    la(0, 1.66, -6.5, c.cena, 1.05); la(1.95, 0, -2.6, c.canto, 1, -0.3);
    c.varal(o, [[-4.4, 3.7, -4.4], [-2.5, 2.9, -3.4], [-0.9, 3.8, -5.4]], 0.28, 13, 1.6);
    c.varal(o, [[0.9, 3.8, -5.4], [2.6, 3.1, -4], [4.6, 3.9, -4.4]], 0.28, 13, 1.6);
  }
  if (l === 'parque') {
    c.varal(o, [[-4.7, 3.1, -8.4], [-2.3, 2.85, -8.6], [0.1, 3.1, -9.0]], 0.3, 13, 2);
    c.varal(o, [[0.1, 3.1, -9.0], [2.6, 2.85, -8.6], [5.0, 3.1, -8.4]], 0.3, 13, 2);
    for (const [x, z] of [[-4.7, -8.24], [0.1, -8.84], [5.0, -8.24]]) la(x, 2.2, z, c.parede, 0.36);
    la(-3.0, 0, -2.6, c.chao, 1.15, 0.2); la(3.1, 0, -2.9, c.canto, 1.05, -0.25);
  }
  if (l === 'praia') c.varal(o, [[-4.5, 4.5, -1.7], [-2.2, 3.4, -2.1], [0, 3.0, -2.3], [2.3, 3.4, -2.4], [4.8, 4.6, -2.4]], 0.2, 21, 1.7);
  if (l === 'vila') {
    o.cor(0xd9cdbb, 0.95, 'pedra').tubo(0.94, 0.98, 0.07, 0, 0, -4.2, 0, 0, 0, 40).cor(0xb8a890, 0.95, 'pedra').tubo(0.78, 0.8, 0.1, 0, 0, -4.2, 0, 0, 0, 40);
    la(0, 0.1, -4.3, c.praca); da(1, -0.36, 0, -2.75, 0.48, 0.4, 0.44, 0.3); da(2, 0.36, 0, -2.6, 0.46, 0.42, 0.42, -0.3);
    for (const [z, y, x] of [[1.15, 1.98, 1.0], [-1.0, 2.08, 1.05]]) c.varal(o, [[-x, y, z], [0, y - 0.08, z + 0.05], [x, y, z]], 0.2, 13, 1.25);
    la(-0.76, 0, 1.38, c.mesa, 0.8, 0.25);
  }
  if (l === 'igreja') { c.varal(o, [[-2.2, 3.5, -2.45], [-1.42, 3.92, -2.45], [-0.6, 3.2, -2.45]], 0.12, 9, 0.9); c.varal(o, [[0.6, 3.2, -2.45], [1.42, 3.92, -2.45], [2.2, 3.5, -2.45]], 0.12, 9, 0.9); (c.igreja ?? ((q: Obra) => { for (const x of [-0.92, 0.92]) q.em(x, 0, -2.2, () => { q.cor(0x8a5a2e, 0.85, 'madeira').tubo(0.17, 0.22, 1.2); q.em(0, 1.2, 0, () => vaso(q, 0xfff4dc, [0xffffff, 0xf6c944, 0xf7a8bd], 10, 0.75)); }); }))(o); }
  if (l === 'escola') { c.varal(o, [[-2.2, 3.62, -2.45], [-0.8, 3.44, -2.45], [0.8, 3.44, -2.45], [2.2, 3.62, -2.45]], 0.14, 19, 1); la(-1.45, 0, -1.8, c.chao, 0.88, 0.3); da(2, -1.22, 0, 1.12, 0.42, 0.36, 0.38, 0.35); da(0, 1.28, 0, 1.08, 0.44, 0.38, 0.4, -0.35); }
  if (l === 'mercado') { c.varal(o, [[-2.2, 3.62, -2.45], [-0.8, 3.44, -2.45], [0.8, 3.44, -2.45], [2.2, 3.62, -2.45]], 0.14, 19, 1); la(0, 2.62, -2.0, c.parede, 0.26); }
};
