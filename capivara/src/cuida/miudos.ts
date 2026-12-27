/** As formigas com a folha-barquinho, os bichinhos da poeira com os pares espalhados, e o espelho embaçado. */
import * as THREE from 'three';
import { Obra, coracao, estrela } from '../festas/obra';

type O = Obra;
const { cos, sin, PI } = Math;
const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const sorte = (i: number) => { const v = sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
const olhos = (o: O, dx: number, y: number, z: number, r: number) => { for (const l of [-1, 1]) o.cor(0x2a2020, 0.15).bola(r, dx * l, y, z, 1, 1.12, 0.6, 0, 0, 0, 14).cor(0xffffff, 0.2, 'liso', 0.3).bola(r * 0.36, dx * l + r * 0.28, y + r * 0.42, z + r * 0.46, 1, 1, 0.6, 0, 0, 0, 8); };
const escura = (c: number, k = 0.74) => new THREE.Color(c).multiplyScalar(k).getHex();

/* ---------- formigas ---------- */
const MIGALHA = [0xe9b878, 0xf2c55a, 0xf3e4d6, 0xc97b4a];
/** De frente para a câmera, com uma migalha nas costas. */
export function formiga(i = 0): THREE.Group {
  const c = [0x9a4a34, 0x8a3f2e, 0xa9583c][i % 3];
  return monta((o) => {
    o.cor(c, 0.45).bola(0.095, 0, 0.11, -0.13, 1, 0.92, 1.15, 0, 0, 0, 20).bola(0.062, 0, 0.115, 0.0, 1, 0.95, 1.05, 0, 0, 0, 16).bola(0.095, 0, 0.165, 0.12, 1.08, 0.96, 0.92, 0, 0, 0, 22);
    olhos(o, 0.04, 0.18, 0.195, 0.024); o.cor(escura(c), 0.6).fio([[-0.026, 0.135, 0.206], [0, 0.122, 0.212], [0.026, 0.135, 0.206]], 0.0065, 10).cor(0xe59c84, 0.8).bola(0.017, -0.07, 0.145, 0.183, 1, 0.7, 0.4).bola(0.017, 0.07, 0.145, 0.183, 1, 0.7, 0.4);
    o.cor(escura(c), 0.6); for (const l of [-1, 1]) { o.fio([[0.03 * l, 0.24, 0.12], [0.06 * l, 0.31, 0.13], [0.095 * l, 0.32, 0.17]], 0.008, 10).bola(0.016, 0.097 * l, 0.322, 0.172, 1, 1, 1, 0, 0, 0, 8); for (const z of [-0.05, 0.0, 0.05]) o.fio([[0.045 * l, 0.1, z], [0.12 * l, 0.12, z * 1.5], [0.155 * l, 0.0, z * 2]], 0.0095, 8); }
    o.cor(MIGALHA[i % 4], 0.9).bola(0.075, 0.012, 0.245, -0.1, 1.1, 0.75, 1, 0.3, i, 0.2, 9).bola(0.03, 0.06, 0.27, -0.07, 1, 0.8, 1, 0, 0, 0, 7);
  });
}
/** Folha que serve de barquinho: dez lugares, em duas filas, e uma vela para a conta. */
export const folha = (): THREE.Group => monta((o) => {
  const s = new THREE.Shape(); s.moveTo(-0.78, 0); s.bezierCurveTo(-0.5, 0.42, 0.35, 0.44, 0.82, 0); s.bezierCurveTo(0.35, -0.44, -0.5, -0.42, -0.78, 0);
  o.cor(0x7fb24f, 0.75).forma(s, 0.02, 0, 0.0, 0, -PI / 2, 0, 0, 1, 0.02).cor(0x5d8f3a, 0.8).fio([[-0.95, 0.09, 0], [-0.74, 0.035, 0], [0, 0.03, 0], [0.76, 0.03, 0]], 0.014, 20); for (let i = 0; i < 5; i++) for (const l of [-1, 1]) o.fio([[-0.5 + i * 0.24, 0.032, 0], [-0.36 + i * 0.24, 0.034, 0.2 * l * (1 - Math.abs(i - 1.8) * 0.16)]], 0.007, 6);
  o.cor(0xb98755, 0.8, 'madeira').barra([0, 0.03, -0.27], [0, 0.66, -0.27], 0.014, 0.012, 10).barra([-0.4, 0.62, -0.262], [0.4, 0.62, -0.262], 0.011, 0.011, 8).cor(0xfff6e4, 0.95, 'pano').cubo(0.76, 0.36, 0.014, 0, 0.255, -0.25, 0, 0, 0, 0.006).cor(0xe0806a, 0.9, 'pano').cubo(0.76, 0.04, 0.018, 0, 0.255, -0.249, 0, 0, 0, 0.006).bola(0.024, 0, 0.67, -0.27);
});
export const LUGAR_FOLHA = Array.from({ length: 10 }, (_, i) => new THREE.Vector3(-0.42 + (i % 5) * 0.22, 0.04, i < 5 ? -0.13 : 0.14));
export const formigueiro = (): THREE.Group => monta((o) => {
  o.cor(0xa9764a, 1, 'pedra').varia(0.06).torno([[0.001, 0.4], [0.1, 0.42], [0.17, 0.36], [0.3, 0.17], [0.46, 0.03], [0.5, 0]], 0, 0, 0, 34).cor(0x4a2f20, 1).bola(0.1, 0, 0.405, 0, 1, 0.22, 1, 0, 0, 0, 20).bola(0.105, 0.0, 0.13, 0.3, 1, 1.05, 0.5, 0.5, 0, 0, 20);
  for (let i = 0; i < 26; i++) { const a = sorte(i) * 6.28, r = 0.36 + sorte(i + 5) * 0.2; o.cor([0xb98555, 0x9a6a42][i % 2], 1).bola(0.018 + sorte(i + 9) * 0.02, cos(a) * r, 0.02, sin(a) * r, 1, 0.8, 1, 0, 0, 0, 7); }
  o.cor(0xe0806a, 0.8).barra([0.02, 0.4, 0], [0.02, 0.68, 0], 0.01, 0.01, 8).em(0.02, 0.6, 0, (q) => q.cor(0xf2c55a, 0.8, 'pano').cubo(0.16, 0.09, 0.012, 0.085, -0.045, 0, 0, 0, 0, 0.005));
});

/* ---------- bichinhos da poeira ---------- */
export interface Fofo { g: THREE.Group; corpo: THREE.Object3D; pula: number }
/** Bolinha fofa de poeira, feito um chumaço de algodão. */
export function poeirinha(i = 0): Fofo {
  const g = new THREE.Group(), c = [0xb9b2c6, 0xa9b6c4, 0xc4b6ae][i % 3];
  const corpo = monta((o) => {
    o.cor(c, 1).bola(0.17, 0, 0.18, 0, 1, 0.95, 0.95, 0, 0, 0, 22);
    // tufinhos redondos, feito algodão, e uns fiapos soltos
    const claro = new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.4).getHex();
    for (let k = 0; k < 70; k++) { const y = 1 - (k / 69) * 1.85, r = Math.sqrt(Math.max(0, 1 - y * y)), a = k * 2.4, d = [cos(a) * r, y, sin(a) * r]; if (d[2] > 0.74 && Math.abs(d[1]) < 0.46 && Math.abs(d[0]) < 0.62) continue; o.cor(k % 3 ? c : claro, 1).bola(0.05 + sorte(k) * 0.018, d[0] * 0.165, 0.185 + d[1] * 0.158, d[2] * 0.155, 1, 1, 1, 0, 0, 0, 12); }
    for (let k = 0; k < 9; k++) { const a = k * 0.72 + 0.3, x = cos(a), y = sin(a); if (y < -0.35) continue; o.cor(claro, 1).fio([[x * 0.19, 0.185 + y * 0.18, -0.02], [x * 0.235, 0.185 + y * 0.225, 0.0], [x * 0.25 + 0.02 * (k % 2 ? 1 : -1), 0.185 + y * 0.255, 0.01]], 0.0055, 8); }
    olhos(o, 0.062, 0.2, 0.145, 0.034); o.cor(0x5a4a5a, 0.6).fio([[-0.03, 0.138, 0.162], [0, 0.122, 0.17], [0.03, 0.138, 0.162]], 0.0075, 10).cor(0xe8a7a0, 0.9).bola(0.022, -0.105, 0.15, 0.132, 1, 0.7, 0.4).bola(0.022, 0.105, 0.15, 0.132, 1, 0.7, 0.4);
    o.cor(escura(c, 0.8), 0.95).bola(0.04, -0.07, 0.025, 0.05, 1.2, 0.6, 1.5, 0, 0, 0, 10).bola(0.04, 0.07, 0.025, 0.05, 1.2, 0.6, 1.5, 0, 0, 0, 10);
  });
  g.add(corpo); return { g, corpo, pula: 0 };
}
export type Tipo = 'meia' | 'luva' | 'chinelo'; export type Pinta = 'lisa' | 'listra' | 'bola' | 'coracao' | 'estrela';
const forma = (t: Tipo): THREE.Shape => {
  const s = new THREE.Shape();
  if (t === 'meia') { s.moveTo(-0.1, 0.27); s.lineTo(0.09, 0.27); s.lineTo(0.09, 0.0); s.quadraticCurveTo(0.1, -0.05, 0.17, -0.075); s.lineTo(0.22, -0.095); s.quadraticCurveTo(0.33, -0.15, 0.26, -0.22); s.quadraticCurveTo(0.22, -0.25, 0.12, -0.245); s.lineTo(-0.02, -0.235); s.quadraticCurveTo(-0.13, -0.22, -0.115, -0.08); s.closePath(); }
  else if (t === 'luva') { s.moveTo(-0.12, -0.24); s.lineTo(0.1, -0.24); s.lineTo(0.12, -0.05); s.quadraticCurveTo(0.23, 0.0, 0.26, 0.09); s.quadraticCurveTo(0.26, 0.17, 0.18, 0.15); s.quadraticCurveTo(0.14, 0.1, 0.115, 0.09); s.quadraticCurveTo(0.13, 0.28, -0.01, 0.28); s.quadraticCurveTo(-0.16, 0.28, -0.15, 0.08); s.closePath(); }
  else { s.moveTo(0, -0.28); s.bezierCurveTo(0.13, -0.28, 0.12, -0.12, 0.115, -0.02); s.bezierCurveTo(0.11, 0.06, 0.18, 0.26, 0.02, 0.28); s.bezierCurveTo(-0.16, 0.28, -0.14, 0.08, -0.12, -0.02); s.bezierCurveTo(-0.11, -0.12, -0.13, -0.28, 0, -0.28); }
  return s;
};
/** Um pé (ou mão) do par, em pé de frente, com a cor e a estampa que a criança procura. */
export const parzinho = (t: Tipo, c: number, c2: number, q: Pinta, espelha: boolean): THREE.Group => {
  const g = monta((o) => {
    o.cor(c, 0.95, t === 'chinelo' ? 'liso' : 'pano').forma(forma(t), 0.05, 0, 0, 0, 0, 0, 0, 1, 0.018); const z = 0.071;
    if (t === 'meia') o.cor(c2, 0.95, 'pano').cubo(0.215, 0.075, 0.088, -0.005, 0.215, 0.025, 0, 0, 0, 0.02).bola(0.07, 0.235, -0.165, 0.028, 1, 0.95, 0.66, 0, 0, 0, 16);
    if (t === 'luva') o.cor(c2, 0.95, 'pano').cubo(0.25, 0.08, 0.092, -0.01, -0.28, 0.025, 0, 0, 0, 0.022);
    if (t === 'chinelo') o.cor(c2, 0.6).fio([[-0.115, -0.03, 0.06], [-0.07, 0.07, 0.12], [0, 0.15, 0.075]], 0.017, 14).fio([[0.11, -0.03, 0.06], [0.07, 0.07, 0.12], [0, 0.15, 0.075]], 0.017, 14);
    const onde: [number, number, number][] = t === 'meia' ? [[-0.005, 0.12, 0.042], [0, 0.0, 0.042], [0.05, -0.13, 0.042]] : t === 'luva' ? [[-0.02, 0.17, 0.042], [-0.02, 0.03, 0.042], [-0.01, -0.12, 0.042]] : [[0, -0.12, 0.036], [0.0, -0.21, 0.03], [-0.005, 0.215, 0.034]];
    o.cor(c2, 0.9);
    if (q === 'listra') for (const [x, y] of onde) o.cubo(t === 'chinelo' ? 0.17 : 0.2, 0.032, 0.012, x, y - 0.016, z - 0.002, 0, 0, 0, 0.004);
    if (q === 'bola') onde.forEach(([x, y, r], i) => { o.bola(r, x - 0.045, y, z, 1, 1, 0.2, 0, 0, 0, 14); if (t !== 'chinelo' || !i) o.bola(r * 0.75, x + 0.05, y - 0.05, z, 1, 1, 0.22, 0, 0, 0, 12); });
    if (q === 'coracao') onde.forEach(([x, y, r]) => o.em(x, y, z - 0.004, (w) => w.forma(coracao(), 0.01, 0, 0, 0, 0, 0, 0, r * 1.35, 0.004)));
    if (q === 'estrela') onde.forEach(([x, y, r]) => o.em(x, y, z - 0.004, (w) => w.forma(estrela(), 0.01, 0, 0, 0, 0, 0, 0, r * 1.35, 0.004)));
  });
  if (!espelha) return g;
  const e = new THREE.Group(); g.rotation.y = 0.42; e.add(g); return e; // o outro pé, um pouquinho virado
};
/** O quartinho do jogo: parede, rodapé, tapete e a cômoda com a gaveta aberta. */
export const quartinho = (): THREE.Group => monta((o) => {
  o.cor(0xc9b8dc, 0.95).cubo(9, 5, 0.1, 0, 0, -1.55, 0, 0, 0, 0.01); for (let i = 0; i < 26; i++) o.cor(0xd8cae7, 0.95).em(-3.6 + (i % 9) * 0.9 + (Math.floor(i / 9) % 2) * 0.45, 1.5 + Math.floor(i / 9) * 0.75, -1.49, (q) => q.forma(estrela(), 0.006, 0, 0, 0, 0, 0, sorte(i) * 0.6, 0.075, 0.003));
  o.cor(0xa8754a, 0.9).cubo(9, 0.06, 8.6, 0, -0.1, 2.4, 0, 0, 0, 0.01); // por baixo das tábuas
  o.cor(0xfaf4ea, 0.8).cubo(9, 0.2, 0.06, 0, 0, -1.48, 0, 0, 0, 0.012); for (let i = 0; i < 13; i++) o.cor([0xc99562, 0xc08b58, 0xd09d6b][i % 3], 0.8, 'madeira').cubo(0.62, 0.1, 8.4, -3.9 + i * 0.64, -0.055, 2.4, 0, 0, 0, 0.008);
  o.cor(0xe9dcc9, 1, 'pano').tubo(1.72, 1.74, 0.03, 0, 0.038, 1.65, 0, 0, 0, 56).cor(0xdf9d8f, 1, 'pano').aro(1.6, 0.03, 0, 0.066, 1.65, PI / 2, 0, 0, PI * 2, 56);
  o.em(0.95, 0.045, -0.98, (q) => { q.cor(0xe6c08c, 0.75, 'madeira').cubo(0.92, 0.86, 0.5, 0, 0.06, 0, 0, 0, 0, 0.03).cor(0xf4dcb4, 0.75, 'madeira').cubo(1.0, 0.06, 0.58, 0, 0.92, 0, 0, 0, 0, 0.02); for (const [y, z] of [[0.12, 0.25], [0.38, 0.25]]) q.cor(0xf2d3a0, 0.75, 'madeira').cubo(0.8, 0.22, 0.03, 0, y, z, 0, 0, 0, 0.01).cor(0xd98a78, 0.4).bola(0.032, 0, y + 0.11, z + 0.03); q.cor(0xf2d3a0, 0.75, 'madeira').cubo(0.8, 0.22, 0.03, 0, 0.64, 0.5, 0, 0, 0, 0.01).cubo(0.78, 0.02, 0.26, 0, 0.64, 0.37, 0, 0, 0, 0.004).cubo(0.02, 0.18, 0.26, -0.39, 0.64, 0.37, 0, 0, 0, 0.004).cubo(0.02, 0.18, 0.26, 0.39, 0.64, 0.37, 0, 0, 0, 0.004).cor(0x8a6242, 0.95).cubo(0.8, 0.22, 0.02, 0, 0.64, 0.251, 0, 0, 0, 0.004).cor(0xd98a78, 0.4).bola(0.032, 0, 0.75, 0.53); for (const x of [-0.36, 0.36]) for (const z of [-0.18, 0.18]) q.cor(0xb98755, 0.8, 'madeira').tubo(0.035, 0.025, 0.07, x, 0, z); });
});
export const GAVETA = new THREE.Vector3(0.95, 0.78, -0.62);

/* ---------- o espelho ---------- */
export const ESPELHO = { l: 1.72, a: 2.16, y: 1.36, z: 0 };
/** A parede do banheiro com o buraco do espelho, a moldura e a prateleira. */
export const parede = (): THREE.Group => monta((o) => {
  const { l, a, y } = ESPELHO, m = 0.1, az = [0x5fb9b4, 0x57b0ab, 0x68c1bc];
  const azulejo = (x0: number, x1: number, y0: number, y1: number) => { const nx = Math.max(1, Math.round((x1 - x0) / 0.42)), ny = Math.max(1, Math.round((y1 - y0) / 0.42)), w = (x1 - x0) / nx, h = (y1 - y0) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) o.cor(az[(i * 3 + j * 5) % 3], 0.25).cubo(w - 0.02, h - 0.02, 0.05, x0 + (i + 0.5) * w, y0 + j * h + 0.01, -0.03, 0, 0, 0, 0.02); };
  o.cor(0xd8ece9, 0.9); for (const [x, w, y0, h] of [[-2.1, 2.4, -1.2, 6], [2.1, 2.4, -1.2, 6]]) o.cubo(w, h, 0.03, x, y0, -0.05); o.cubo(l + 0.2, 1.42, 0.03, 0, -1.2, -0.05).cubo(l + 0.2, 2.4, 0.03, 0, y + a / 2 + 0.05, -0.05);
  azulejo(-3.2, -l / 2 - 0.02, -1.2, 4.4); azulejo(l / 2 + 0.02, 3.2, -1.2, 4.4); azulejo(-l / 2 - 0.02, l / 2 + 0.02, -1.2, y - a / 2); azulejo(-l / 2 - 0.02, l / 2 + 0.02, y + a / 2, 4.4);
  o.cor(0xf6efe2, 0.5).cubo(l + m * 2, m, 0.12, 0, y + a / 2, 0.02, 0, 0, 0, 0.035).cubo(l + m * 2, m, 0.12, 0, y - a / 2 - m, 0.02, 0, 0, 0, 0.035).cubo(m, a + 0.06, 0.12, -l / 2 - m / 2, y - a / 2 - 0.03, 0.02, 0, 0, 0, 0.035).cubo(m, a + 0.06, 0.12, l / 2 + m / 2, y - a / 2 - 0.03, 0.02, 0, 0, 0, 0.035);
  // a prateleira, com as escovas e o sabonete
  o.cor(0xfdfaf3, 0.35).cubo(2.2, 0.06, 0.34, 0, -0.06, 0.2, 0, 0, 0, 0.025).cor(0xf0b9a8, 0.35).torno([[0.001, 0], [0.085, 0], [0.095, 0.2], [0.083, 0.2], [0.075, 0.02], [0.001, 0.02]], -0.66, 0.0, 0.22, 26); for (const [x, c, r] of [[-0.69, 0x5fa7cf, 0.16], [-0.63, 0xf2c55a, -0.2]] as const) o.em(x, 0.03, 0.22, (q) => q.cor(c, 0.4).capsula(0.014, 0.3, 0, 0.18, 0).cor(0xffffff, 0.8).cubo(0.03, 0.07, 0.04, 0, 0.29, 0.02, 0, 0, 0, 0.008), 0, 1, 0, r);
  o.cor(0xf7d7e0, 0.3).cubo(0.26, 0.09, 0.17, 0.62, 0.0, 0.22, 0, 0.2, 0, 0.045).cor(0xffffff, 0.2); for (let i = 0; i < 8; i++) o.bola(0.02 + sorte(i) * 0.02, 0.62 + (sorte(i + 3) - 0.5) * 0.24, 0.1, 0.22 + (sorte(i + 7) - 0.5) * 0.12, 1, 0.8, 1, 0, 0, 0, 10);
});
/** Espelhinho embaçado com uma carinha feita com o dedo: a visita do banheiro e a foto do botão. */
export const espelhinho = (): THREE.Group => monta((o) => {
  o.cor(0xf6efe2, 0.5).cubo(0.62, 0.76, 0.07, 0, 0, 0, 0, 0, 0, 0.05).cor(0xd9e8ea, 0.5).cubo(0.5, 0.64, 0.02, 0, 0.06, 0.035, 0, 0, 0, 0.03).cor(0x6fb6c4, 0.3).bola(0.036, -0.1, 0.46, 0.056, 1, 1.25, 0.2).bola(0.036, 0.1, 0.46, 0.056, 1, 1.25, 0.2).fio([[-0.15, 0.31, 0.056], [-0.08, 0.23, 0.058], [0, 0.205, 0.058], [0.08, 0.23, 0.058], [0.15, 0.31, 0.056]], 0.02, 24);
  o.cor(0xffffff, 0.2).bola(0.022, 0.19, 0.16, 0.056, 0.8, 1.5, 0.3).bola(0.016, -0.19, 0.6, 0.056, 0.8, 1.6, 0.3).bola(0.018, 0.17, 0.58, 0.056, 0.8, 1.4, 0.3);
});
/** O que se vê dentro do espelho: a outra parede do banheiro, clarinha, com janela e toalha. */
export const reflexo = (): THREE.Group => monta((o) => {
  o.cor(0xb7dfdb, 0.9).cubo(6, 5, 0.05, 0, -1.2, -0.1); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) o.cor([0xd6efec, 0xcdeae6, 0xdff4f1][(i * 2 + j * 5) % 3], 0.5).cubo(0.42, 0.42, 0.05, -1.8 + i * 0.45, -0.6 + j * 0.45, -0.04, 0, 0, 0, 0.02);
  o.em(-0.72, 1.72, 0.0, (q) => { q.cor(0xfdfaf3, 0.6).cubo(0.78, 0.9, 0.08, 0, 0, 0, 0, 0, 0, 0.03).cor(0x9fd4f2, 0.4).cubo(0.62, 0.74, 0.03, 0, 0.08, 0.04, 0, 0, 0, 0.02).cor(0xffffff, 0.6).bola(0.09, -0.12, 0.55, 0.06, 1.3, 0.8, 0.2).bola(0.07, 0.0, 0.53, 0.06, 1.2, 0.8, 0.2).cor(0x8dc572, 0.8).cubo(0.62, 0.12, 0.036, 0, 0.08, 0.041, 0, 0, 0, 0.01).bola(0.2, 0.06, 0.18, 0.05, 1, 0.5, 0.08, 0, 0, 0, 20).cor(0xfdfaf3, 0.6).cubo(0.035, 0.74, 0.03, 0, 0.08, 0.07).cubo(0.62, 0.035, 0.03, 0, 0.44, 0.07); });
  o.em(0.86, 1.35, 0.06, (q) => { q.cor(0xe6b25a, 0.35).barra([-0.36, 0.6, 0.04], [0.36, 0.6, 0.04], 0.022, 0.022, 10).cor(0xef9cb4, 1, 'pano').cubo(0.46, 0.66, 0.05, 0, -0.04, 0.05, 0, 0, 0, 0.02).cor(0xfff1f5, 1, 'pano').cubo(0.465, 0.06, 0.056, 0, 0.08, 0.05, 0, 0, 0, 0.02).cubo(0.465, 0.03, 0.056, 0, 0.18, 0.05, 0, 0, 0, 0.012); });
});
