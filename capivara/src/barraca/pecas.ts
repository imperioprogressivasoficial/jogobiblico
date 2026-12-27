/** A barraquinha em cinco tamanhos, os produtos, o pote de moedas e o fundo de cada lugar. */
import * as THREE from 'three';
import { desenho } from '../cenarios';
import { Obra, coracao, cordao, economia, estrela, reparte } from '../festas/obra';
import { balancoPe, escorregador, ipe } from '../parque/pecas';
import { TAMANHO, type Onde, type Produto } from './dados';

type O = Obra;
const { sin, cos, PI } = Math;
export const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const C = { tabua: 0xc98d52, clara: 0xe0b077, escura: 0x8a5a30, creme: 0xfff1d6, coral: 0xe8705a, azul: 0x4fa3c7, verde: 0x5c9a5f, mostarda: 0xf0b63e, ouro: 0xf3c23c };
/** Altura do tampo e onde ficam as coisas em cima dele. */
export const TAMPO = 0.74, BALCAO_Z = 0.78;
/** A prateleira da frente, para o quarto e o quinto produto. */
const DEGRAU = 0.36;
export const LARGO = 1.98, MEIO_X = -0.5;
export const SACO = new THREE.Vector3(0.32, TAMPO, BALCAO_Z + 0.06), POTE = new THREE.Vector3(-1.32, TAMPO, BALCAO_Z + 0.04);
/** Lugar de cada bandeja no balcão, para `n` produtos. */
export function vagas(n: number): THREE.Vector3[] {
  const f = Math.min(3, n), a = n - f, l: THREE.Vector3[] = [];
  for (let i = 0; i < f; i++) l.push(new THREE.Vector3(-1.13 + (i + 0.5) * (1.24 / f), TAMPO, BALCAO_Z + 0.1));
  for (let i = 0; i < a; i++) l.push(new THREE.Vector3(MEIO_X + (i - (a - 1) / 2) * 0.47, DEGRAU, BALCAO_Z + 0.5));
  return l;
}

/* ---------- produtos: cada um cabe numa mão (uns 22 cm), com a base no zero ---------- */
const copo = (o: O, liquido: number, canudo: number, extra?: (o: O) => void): void => {
  o.cor(liquido, 0.18).tubo(0.062, 0.048, 0.15, 0, 0.012, 0, 0, 0, 0, 22).cor(0xeaf6fb, 0.1, 'liso', 0.05).aro(0.065, 0.007, 0, 0.17, 0, PI / 2).cor(0xd8edf5, 0.12).tubo(0.052, 0.05, 0.014, 0, 0, 0, 0, 0, 0, 22);
  o.cor(canudo, 0.4).barra([0.012, 0.03, 0], [0.05, 0.25, 0.01], 0.009); extra?.(o);
};
const FAZ: Record<Produto, (o: O) => void> = {
  bolinho: (o) => {
    o.cor(0xe8705a, 0.7, 'pano').torno([[0.001, 0], [0.056, 0], [0.078, 0.085], [0.001, 0.085]]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; o.cor(0xf6a08e, 0.7, 'pano').barra([cos(a) * 0.058, 0.004, sin(a) * 0.058], [cos(a) * 0.079, 0.084, sin(a) * 0.079], 0.0045); }
    o.cor(0xc98546, 0.8).bola(0.082, 0, 0.088, 0, 1, 0.45, 1).cor(0xffe9f0, 0.55).bola(0.076, 0, 0.118, 0, 1, 0.42, 1).bola(0.056, 0, 0.148, 0, 1, 0.5, 1).bola(0.034, 0, 0.176, 0, 1, 0.7, 1);
    o.cor(0xd8283c, 0.25).bola(0.024, 0, 0.206, 0); for (let i = 0; i < 12; i++) { const a = o.s(0, 6.28), r = o.s(0.035, 0.068); o.cor(o.um([0x4fa3c7, 0xf0b63e, 0x5cb36a, 0xe8705a]), 0.5).capsula(0.0045, 0.012, cos(a) * r, 0.152 - r * 0.32, sin(a) * r, o.s(0, 3), 0, o.s(0, 3)); }
  },
  suco: (o) => copo(o, 0xf59a26, 0xe23b4e, (q) => q.cor(0xf6a52c, 0.5).tubo(0.045, 0.045, 0.012, -0.062, 0.15, 0.012, PI / 2, 0, 0, 20).cor(0xffe0a0, 0.6).tubo(0.036, 0.036, 0.0135, -0.062, 0.149, 0.0125, PI / 2, 0, 0, 20)),
  limonada: (o) => copo(o, 0xe9ec9c, 0x3fa65a, (q) => q.cor(0x6fb544, 0.5).tubo(0.043, 0.043, 0.012, -0.062, 0.15, 0.012, PI / 2, 0, 0, 20).cor(0xe6f3b8, 0.6).tubo(0.034, 0.034, 0.0135, -0.062, 0.149, 0.0125, PI / 2, 0, 0, 20).cor(0xf4fbff, 0.1).cubo(0.034, 0.034, 0.034, 0.014, 0.142, 0.014, 0.4, 0.3, 0.2, 0.006)),
  brigadeiro: (o) => {
    o.cor(0xf3c23c, 0.6, 'pano').torno([[0.001, 0], [0.05, 0], [0.078, 0.05], [0.07, 0.05], [0.046, 0.01], [0.001, 0.01]]);
    o.cor(0x5a2f1c, 0.6).bola(0.062, 0, 0.068, 0); const n = economia.leve ? 26 : 60; for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 1.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; o.cor(i % 5 ? 0x3a1c10 : 0x7a4527, 0.5).capsula(0.005, 0.013, cos(a) * r * 0.062, 0.068 + y * 0.062, sin(a) * r * 0.062, a, i, a * 0.7); }
  },
  salada: (o) => {
    o.cor(0xdff1f7, 0.12).torno([[0.001, 0], [0.05, 0], [0.09, 0.075], [0.096, 0.1], [0.088, 0.1], [0.082, 0.078], [0.001, 0.05]]);
    const f: [number, number, number, number][] = [[0xe23b3b, -0.04, 0.03, 0.034], [0xf6a52c, 0.04, 0.034, 0.03], [0x7cba3d, 0.005, -0.045, 0.028], [0x6a3f9a, 0.05, -0.02, 0.024], [0xf7dc6a, -0.045, -0.025, 0.03], [0xe23b3b, 0.012, 0.01, 0.034], [0x6a3f9a, -0.012, 0.055, 0.022]];
    f.forEach(([c, x, z, r], i) => o.cor(c, 0.35).bola(r, x, 0.1 + (i === 5 ? 0.026 : 0), z, 1, 0.86, 1)); o.cor(0x4f9a3f, 0.7).bola(0.02, 0.02, 0.152, 0.0, 1.5, 0.35, 0.8, 0, 0.4, 0.3).bola(0.02, -0.004, 0.15, 0.012, 1.4, 0.35, 0.8, 0, -0.8, 0.2);
    o.cor(0xf5efe4, 0.4).barra([0.05, 0.08, 0.04], [0.125, 0.2, 0.07], 0.008);
  },
  sanduiche: (o) => {
    for (const [y, k] of [[0.0, 1], [0.106, -1]] as const) o.cor(0xe7b46c, 0.85).em(0, y, 0, (q) => q.forma(tri(0.13), 0.038, 0, 0.0, 0, -PI / 2, 0, 0, 1, 0.012).cor(0xfbe6bd, 0.9).forma(tri(0.112), 0.004, 0, k > 0 ? 0.04 : -0.002, 0, -PI / 2, 0, 0, 1, 0.004));
    o.cor(0x79b83f, 0.6); for (let i = 0; i < 9; i++) o.bola(0.03, -0.1 + i * 0.025, 0.046 + 0.004 * (i % 2), 0.062 - Math.abs(i - 4) * 0.002, 1, 0.42, 1); o.cor(0xffd049, 0.5).forma(tri(0.132), 0.012, 0, 0.062, 0.012, -PI / 2, 0, 0, 1, 0.004).cor(0xe2473a, 0.35).tubo(0.036, 0.036, 0.022, -0.052, 0.082, 0.042, 0, 0, 0, 18).tubo(0.036, 0.036, 0.022, 0.05, 0.082, 0.042, 0, 0, 0, 18).tubo(0.036, 0.036, 0.022, -0.001, 0.082, 0.044, 0, 0, 0, 18);
    o.cor(0xc98d52, 0.8).barra([0, 0.14, 0.0], [0, 0.215, 0], 0.006).cor(0x5c9a3f, 0.3).bola(0.017, 0, 0.21, 0);
  },
  pipoca: (o) => {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; o.cor(i % 2 ? 0xe2473a : 0xfff6e6, 0.75, 'pano').em(cos(a) * 0.058, 0, sin(a) * 0.058, (q) => q.cubo(0.047, 0.15, 0.007, 0, 0, 0, 0.12, 0, 0, 0.003), PI / 2 - a); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.07 * Math.sqrt(i / 26); o.cor(o.um([0xfff7dc, 0xffeeb8, 0xfffaf0]), 0.8).bola(o.s(0.02, 0.028), cos(a) * r, 0.155 + (1 - r / 0.08) * 0.055 + o.s(0, 0.01), sin(a) * r, 1, 0.9, 1, 0, 0, 0, 9); }
    for (let i = 0; i < 7; i++) { const a = i * 1.9, r = 0.05; o.cor(0xf3c65a, 0.8).bola(0.011, cos(a) * r, 0.19, sin(a) * r, 1, 1, 1, 0, 0, 0, 7); }
  },
  milho: (o) => o.em(0, 0.115, 0, (q) => {
    q.cor(0xf7cf3f, 0.5).capsula(0.034, 0.1, 0, 0, 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 10; j++) { const a = (j / 10) * 2 * PI + (i % 2) * 0.3, y = -0.068 + i * 0.0168, r = 0.037 * Math.sqrt(1 - ((y / 0.105) ** 2) * 0.7); q.cor(j % 4 ? 0xf9d54b : 0xf0bb2c, 0.4).bola(0.0118, cos(a) * r, y, sin(a) * r, 1, 0.85, 1, 0, 0, 0, 7); }
    for (const l of [-1, 0, 1]) q.cor(l ? 0x7fb84a : 0x94c95c, 0.8, 'pano').bola(0.04, l * 0.034, -0.062, l ? -0.004 : -0.034, 0.55, 1.75, 0.4, 0, 0, l * -0.35); q.cor(0xc98d52, 0.8, 'madeira').barra([0, -0.09, 0], [0, -0.115, 0], 0.012);
  }, 0, 1.02),
  maca: (o) => {
    o.cor(0xe0b077, 0.8, 'madeira').barra([0, 0.0, 0], [0, 0.11, 0], 0.0085); o.cor(0xc4122b, 0.1, 'liso', 0.04).em(0, 0.14, 0, (q) => q.torno(liso([[0.001, -0.062], [0.03, -0.066], [0.062, -0.038], [0.074, 0.006], [0.062, 0.046], [0.03, 0.06], [0.001, 0.046]], 22), 0, 0, 0, 30));
    o.cor(0x8d0c1f, 0.12).tubo(0.05, 0.056, 0.012, 0, 0.066, 0, 0, 0, 0, 24).cor(0xff8a94, 0.1, 'liso', 0.3).bola(0.012, -0.034, 0.168, 0.052, 1.2, 1.8, 0.4, 0, -0.5, 0.4);
  },
  churros: (o) => o.em(0, 0.012, 0, (q) => {
    for (const [x, rz] of [[-0.032, 0.16], [0.032, -0.12]]) q.em(x, 0.0, x * 0.4, (w) => { for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * PI; w.cor(k % 2 ? 0xc9803a : 0xdc9a4f, 0.85, 'pedra').barra([cos(a) * 0.02, 0.0, sin(a) * 0.02], [cos(a + 0.7) * 0.02, 0.2, sin(a + 0.7) * 0.02], 0.0125, 0.0125, 7); } w.cor(0x5a2f1c, 0.35).bola(0.027, 0, 0.196, 0, 1, 0.85, 1).bola(0.012, 0.015, 0.165, 0.018, 0.8, 1.7, 0.7); }, 0, 1, 0, rz);
    q.cor(0xfff6e6, 0.8, 'pano').torno([[0.032, 0], [0.066, 0.1], [0.062, 0.1], [0.028, 0.004]]).cor(0xe2473a, 0.8, 'pano').aro(0.054, 0.005, 0, 0.068, 0, PI / 2);
  }),
  picole: (o) => {
    o.cor(0xe9c58d, 0.8, 'madeira').cubo(0.022, 0.09, 0.009, 0, 0, 0, 0, 0, 0, 0.004); o.cor(0xef4f6b, 0.35).cubo(0.095, 0.15, 0.04, 0, 0.07, 0, 0, 0, 0, 0.02).cor(0xffb347, 0.35).cubo(0.0955, 0.052, 0.0405, 0, 0.112, 0, 0, 0, 0, 0.012).cor(0xfff0c2, 0.35).cubo(0.0955, 0.045, 0.0405, 0, 0.072, 0, 0, 0, 0, 0.012);
    o.cor(0xffffff, 0.2, 'liso', 0.15).capsula(0.005, 0.05, -0.03, 0.17, 0.021); o.cor(0xc93350, 0.4); for (const x of [-0.018, 0.018]) o.capsula(0.0055, 0.08, x, 0.15, 0.0185);
  },
  geladinho: (o) => {
    o.cor(0xb05cc9, 0.16, 'liso', 0.04).capsula(0.036, 0.115, 0, 0.1, 0).cor(0xe3b4f0, 0.12, 'liso', 0.1).capsula(0.007, 0.07, -0.018, 0.115, 0.032); o.cor(0xf3e6fa, 0.2).bola(0.02, 0, 0.19, 0, 1, 0.7, 1).tubo(0.03, 0.006, 0.03, 0, 0.196, 0, 0, 0, 0, 12).cor(0xf0b63e, 0.6).aro(0.012, 0.005, 0, 0.197, 0, PI / 2);
  },
  queijo: (o) => {
    o.cor(0xe0b077, 0.8, 'madeira').barra([0, 0, 0], [0, 0.23, 0], 0.007); o.cor(0xfbe7b4, 0.6).cubo(0.062, 0.145, 0.05, 0, 0.062, 0, 0, 0, 0, 0.011); for (let i = 0; i < 4; i++) o.cor(0xb06a2a, 0.7).cubo(0.064, 0.012, 0.0525, 0, 0.078 + i * 0.032, 0, 0, 0, i % 2 ? 0.08 : -0.08, 0.004);
    for (let i = 0; i < 9; i++) o.cor(0x5c8a3a, 0.8).bola(0.0045, o.s(-0.024, 0.024), o.s(0.075, 0.195), 0.026, 1.6, 0.7, 0.5, 0, 0, o.s(0, 3), 6);
  },
  coco: (o) => {
    o.cor(0x6fae45, 0.6).torno([...liso([[0.001, 0], [0.04, 0.003], [0.08, 0.045], [0.091, 0.095], [0.074, 0.142], [0.05, 0.16]], 18), [0.001, 0.16]], 0, 0, 0, 30).cor(0xfbf5e6, 0.7).tubo(0.05, 0.05, 0.006, 0, 0.158, 0, 0, 0, 0, 24).cor(0xc9e6ee, 0.1).tubo(0.034, 0.034, 0.008, 0, 0.158, 0, 0, 0, 0, 22);
    o.cor(0xe8705a, 0.4).barra([0.006, 0.12, 0], [0.034, 0.225, 0], 0.008).barra([0.034, 0.225, 0], [0.066, 0.238, 0], 0.008).cor(0x8fcb62, 0.6); for (const a of [0.5, 2.4, 4.4]) o.barra([cos(a) * 0.05, 0.012, sin(a) * 0.05], [cos(a) * 0.09, 0.09, sin(a) * 0.09], 0.006);
  },
  acaraje: (o) => {
    o.cor(0xfff6e6, 0.85, 'pano').torno([[0.001, 0], [0.085, 0], [0.105, 0.03], [0.1, 0.032], [0.08, 0.008], [0.001, 0.008]], 0, 0, 0, 12);
    for (const l of [-1, 1]) o.em(0.034 * l, 0.078, 0, (q) => { q.cor(0xa04a1a, 0.9, 'pedra').bola(0.068, 0, 0, 0, 0.72, 0.95, 1.05); for (let i = 0; i < 12; i++) { const a = o.s(0, 6.28), y = o.s(-0.6, 0.8); q.cor(o.um([0xc0662a, 0x86390f]), 0.9).bola(0.012, l * 0.047 * Math.sqrt(1 - y * y) * Math.abs(cos(a)), y * 0.058, sin(a) * 0.066 * Math.sqrt(1 - y * y), 1, 1, 1, 0, 0, 0, 7); } }, 0, 1, 0, l * -0.24);
    o.cor(0xf1c04a, 0.6).bola(0.034, 0, 0.125, 0, 0.9, 0.6, 1.7).cor(0x79a83a, 0.7); for (let i = 0; i < 6; i++) o.bola(0.01, o.s(-0.02, 0.02), 0.146, o.s(-0.045, 0.045), 1, 0.7, 1, 0, 0, 0, 7); o.cor(0xe2473a, 0.5); for (let i = 0; i < 5; i++) o.bola(0.01, o.s(-0.022, 0.022), 0.147, o.s(-0.05, 0.05), 1, 0.8, 1, 0, 0, 0, 7);
    o.cor(0xf58b62, 0.4); for (const z of [-0.026, 0.024]) for (let k = 0; k < 6; k++) { const a = 0.3 + k * 0.48; o.bola(0.0125 - k * 0.0011, cos(a) * 0.022, 0.156 + sin(a) * 0.014, z + sin(a) * 0.004, 1, 1, 1, 0, 0, 0, 9); }
  },
};
/** Alisa o contorno de uma peça de torno. */
const liso = (l: [number, number][], n = 16): [number, number][] => new THREE.CatmullRomCurve3(l.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((p) => [Math.max(0.001, p.x), p.y]);
function tri(t: number): THREE.Shape { const s = new THREE.Shape(); s.moveTo(-t, -t * 0.5); s.lineTo(t, -t * 0.5); s.lineTo(0, t * 0.62); s.closePath(); return s; }
export const produto = (p: Produto): THREE.Group => monta(FAZ[p]);
/** A bandeja com o que tem para vender. Cinco peças em pé, umas atrás das outras. */
export function bandeja(p: Produto, estreita: boolean): THREE.Group {
  return monta((o) => {
    const l = estreita ? 0.385 : 0.46;
    o.cor(C.clara, 0.85, 'madeira').varia(0.04).cubo(l, 0.022, 0.29, 0, 0, 0, 0, 0, 0, 0.01).cor(C.escura, 0.85, 'madeira'); for (const k of [-1, 1]) o.cubo(l, 0.036, 0.014, 0, 0, 0.14 * k, 0, 0, 0, 0.005);
    for (const [x, z] of estreita ? [[-0.092, -0.06], [0.092, -0.06], [0, 0.05]] : [[-0.125, -0.06], [0.125, -0.06], [0, 0.05]]) o.em(x, 0.022, z, FAZ[p], x * 2, estreita ? 1.06 : 1.2);
  });
}

/* ---------- a barraca ---------- */
const FAIXA: Record<Onde, [number, number]> = { escola: [0x4fa3c7, 0xfff1d6], parque: [0xe8705a, 0xfff1d6], praia: [0x36a394, 0xfff1d6] };
/** Toldo listrado com babado. */
function toldo(o: O, [a, b]: [number, number], l: number, y: number, z0: number, z1: number): void {
  const n = 9, w = l / n, fundo = Math.hypot(z1 - z0, 0.42), rx = Math.atan2(0.42, z1 - z0);
  for (let i = 0; i < n; i++) {
    const x = MEIO_X - l / 2 + (i + 0.5) * w; o.cor(i % 2 ? b : a, 0.9, 'pano', 0, 0, 0).cubo(w * 1.002, 0.03, fundo, x, y + 0.19, (z0 + z1) / 2, rx, 0, 0, 0.004);
    o.cor(i % 2 ? b : a, 0.9, 'pano', 0, 0, 0.12).cubo(w * 1.002, 0.1, 0.022, x, y - 0.1, z1 + 0.005, 0, 0, 0, 0.004).tubo(w * 0.5, w * 0.5, 0.022, x, y - 0.1, z1 - 0.006, PI / 2, 0, 0, 18);
  }
}
function vaso(o: O, x: number, z: number, c: number): void {
  o.cor(0xc96f45, 0.9, 'pedra').tubo(0.1, 0.075, 0.15, x, 0, z, 0, 0, 0, 18).tubo(0.112, 0.112, 0.03, x, 0.14, z, 0, 0, 0, 18).cor(0x5a3825, 1, 'pedra').tubo(0.095, 0.095, 0.01, x, 0.162, z, 0, 0, 0, 16);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.075 * (i ? 1 : 0), h = 0.17 + o.s(0.06, 0.15); o.cor(0x5c9a3f, 0.8).barra([x + cos(a) * r * 0.4, 0.16, z + sin(a) * r * 0.4], [x + cos(a) * r, h + 0.06, z + sin(a) * r], 0.007).bola(0.026, x + cos(a) * r * 1.2, 0.22, z + sin(a) * r * 1.2, 1.4, 0.35, 0.8, 0, a, 0); for (let k = 0; k < 5; k++) { const b = k * 1.257; o.cor(i % 2 ? c : 0xfff1d6, 0.7).bola(0.018, x + cos(a) * r + cos(b) * 0.02, h + 0.075, z + sin(a) * r + sin(b) * 0.02, 1, 0.55, 1, 0, 0, 0, 8); } o.cor(0xf0b63e, 0.7).bola(0.013, x + cos(a) * r, h + 0.085, z + sin(a) * r, 1, 0.8, 1, 0, 0, 0, 8); }
}
function roda(o: O, x: number, z: number, r: number): void {
  o.em(x, r, z, (q) => { q.cor(C.escura, 0.7, 'madeira').aro(r, 0.03, 0, 0, 0, 0, 0, 0, 6.283, 32).cor(C.ouro, 0.35).aro(r - 0.036, 0.011, 0, 0, 0.004, 0, 0, 0, 6.283, 32); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; q.cor(C.coral, 0.6).barra([0, 0, 0], [cos(a) * (r - 0.03), sin(a) * (r - 0.03), 0], 0.015); } q.cor(C.ouro, 0.35).bola(0.05, 0, 0, 0.012, 1, 1, 0.6); });
}
/** `t` de 0 (mesinha) a 4 (carrinho dourado). */
export function barraca(t: number, onde: Onde, retrato = false): THREE.Group {
  const g = monta((o) => {
    const l = LARGO, x0 = MEIO_X - l / 2, x1 = MEIO_X + l / 2, zf = BALCAO_Z + 0.32, zt = BALCAO_Z - 0.34, [a, b] = FAIXA[onde];
    if (t === 0) { // uma tábua em cima de dois caixotes
      for (const x of [x0 + 0.34, x1 - 0.34]) for (let k = 0; k < 4; k++) { o.cor(C.tabua, 0.9, 'madeira').varia(0.1).cubo(0.56, 0.145, 0.03, x, 0.03 + k * 0.166, BALCAO_Z + 0.24, 0, 0, 0, 0.008).cubo(0.03, 0.145, 0.46, x - 0.27, 0.03 + k * 0.166, BALCAO_Z, 0, 0, 0, 0.008).cubo(0.03, 0.145, 0.46, x + 0.27, 0.03 + k * 0.166, BALCAO_Z, 0, 0, 0, 0.008); }
      for (const x of [x0 + 0.34, x1 - 0.34]) for (const k of [-1, 1]) o.cor(C.escura, 0.9, 'madeira').cubo(0.05, 0.68, 0.05, x + 0.25 * k, 0.01, BALCAO_Z + 0.235, 0, 0, 0, 0.008);
    } else {
      const n = 11; for (let i = 0; i < n; i++) { const x = x0 + 0.05 + ((i + 0.5) * (l - 0.1)) / n; o.cor(t > 2 ? (i % 2 ? b : 0xf7e3bd) : C.tabua, 0.85, 'madeira').varia(0.05).cubo((l - 0.1) / n - 0.006, 0.66, 0.035, x, t > 3 ? 0.16 : 0.03, zf - 0.09, 0, 0, 0, 0.008); }
      for (const x of [x0 + 0.03, x1 - 0.03]) o.cor(C.tabua, 0.85, 'madeira').cubo(0.035, 0.66, 0.54, x, t > 3 ? 0.16 : 0.03, BALCAO_Z - 0.03, 0, 0, 0, 0.008);
      o.cor(t > 3 ? C.ouro : C.escura, t > 3 ? 0.35 : 0.85, t > 3 ? 'liso' : 'madeira').cubo(l + 0.04, 0.05, 0.05, MEIO_X, t > 3 ? 0.15 : 0.02, zf - 0.075, 0, 0, 0, 0.012);
    }
    // o tampo, com a toalha
    o.cor(C.clara, 0.8, 'madeira').cubo(l + 0.12, 0.05, 0.68, MEIO_X, TAMPO - 0.05, BALCAO_Z, 0, 0, 0, 0.016);
    if (t < 3) { const n = 14, w = (l + 0.13) / n; for (let i = 0; i < n; i++) { const x = x0 - 0.065 + (i + 0.5) * w; o.cor(i % 2 ? a : b, 0.95, 'pano', 0, 0, 0.05).cubo(w, 0.12, 0.014, x, TAMPO - 0.13, BALCAO_Z + 0.348, 0, 0, 0, 0.003).tubo(w / 2, w / 2, 0.014, x, TAMPO - 0.13, BALCAO_Z + 0.341, PI / 2, 0, 0, 14); } o.cor(b, 0.95, 'pano').cubo(l + 0.13, 0.012, 0.36, MEIO_X, TAMPO - 0.009, BALCAO_Z + 0.17, 0, 0, 0, 0.004); }
    else o.cor(C.ouro, 0.35).cubo(l + 0.14, 0.022, 0.03, MEIO_X, TAMPO - 0.036, BALCAO_Z + 0.342, 0, 0, 0, 0.008);
    // a prateleira da frente
    if (t > 1) o.cor(C.tabua, 0.85, 'madeira').cubo(0.98, DEGRAU - 0.05, 0.3, MEIO_X, 0.03, BALCAO_Z + 0.48, 0, 0, 0, 0.014).cor(C.clara, 0.85, 'madeira').cubo(1.04, 0.03, 0.36, MEIO_X, DEGRAU - 0.03, BALCAO_Z + 0.49, 0, 0, 0, 0.008);
    if (t > 0) { // postes e toldo
      const alto = 2.32, zb = zt - 0.46;
      for (const x of [x0 + 0.03, x1 - 0.03]) { o.cor(t > 3 ? C.ouro : t > 2 ? b : C.escura, t > 3 ? 0.35 : 0.8, t > 3 ? 'liso' : 'madeira').tubo(0.034, 0.04, alto - 0.12, x, 0, zf - 0.12, 0, 0, 0, 14).tubo(0.034, 0.04, alto + 0.3, x, 0, zb, 0, 0, 0, 14); if (t > 2) for (let k = 0; k < 7; k++) o.cor(a, 0.7).aro(0.041, 0.013, x, 0.9 + k * 0.19, zf - 0.12, PI / 2 + 0.35, 0, 0, 6.283, 14); }
      toldo(o, FAIXA[onde], l + 0.24, alto, zb - 0.02, zf + 0.1);
    }
    if (t > 1) { vaso(o, x0 + (t > 3 ? -0.04 : 0.16), zf + 0.14, C.coral); vaso(o, x1 - (t > 3 ? -0.02 : 0.16), zf + 0.14, 0xb77fd0); }
    if (t > 2) { const p = cordao([[x0 - 0.02, 2.17, zf + 0.13], [MEIO_X, 2.17, zf + 0.13], [x1 + 0.02, 2.17, zf + 0.13]], 0.07); o.cor(0x5a4632, 0.8).fio(p, 0.007); reparte(p, 11, (q, i) => { const c = [0xffd98a, 0xff9f7a, 0x9fe0ff, 0xc6f0a0][i % 4]; o.cor(0x5a4632, 0.6).tubo(0.012, 0.012, 0.022, q[0], q[1] - 0.024, q[2], 0, 0, 0, 8).cor(c, 0.3, 'liso', 0.95, 0.1 + i * 0.09).bola(0.028, q[0], q[1] - 0.05, q[2]); if (!retrato) o.halo(q[0], q[1] - 0.05, q[2], 0.2, c, 0.1 + i * 0.09, 0.5); }); }
    if (t > 3) { for (const x of [x0 + 0.24, x1 - 0.24]) roda(o, x, zf + 0.02, 0.24); o.cor(C.ouro, 0.3, 'liso', 0.12).forma(estrela(), 0.07, MEIO_X, 2.98, zf - 0.55, 0, 0, 0, 0.17, 0.03).cor(0xe2473a, 0.4).forma(coracao(), 0.05, MEIO_X, 2.97, zf - 0.5, 0, 0, 0, 0.1, 0.02); }
  });
  if (t > 1) { // as bandeirinhas ficam à parte: a sombra delas riscava o rosto da capibara
    const x0 = MEIO_X - LARGO / 2, x1 = MEIO_X + LARGO / 2, zf = BALCAO_Z + 0.32;
    const b = monta((o) => { const p = cordao([[x0 + 0.06, 1.98, zf - 0.08], [MEIO_X, 1.96, zf + 0.02], [x1 - 0.06, 1.98, zf - 0.08]], 0.12); o.cor(0xf5efe4, 0.8).fio(p, 0.006); reparte(p, 13, (q, i) => { const s = new THREE.Shape(); s.moveTo(-0.055, 0); s.lineTo(0.055, 0); s.lineTo(0, -0.12); s.closePath(); o.cor([C.coral, C.mostarda, C.azul, C.verde, 0xb77fd0][i % 5], 0.9, 'pano', 0, 0, 0.4).forma(s, 0.006, q[0], q[1], q[2], 0, 0, 0, 1, 0.001); }); });
    b.traverse((m) => { m.castShadow = false; });
    g.add(b);
  }
  return g;
}
/** A tabuleta com o nome da barraca. */
export function tabuleta(nome: string, t: number): THREE.Group {
  const g = monta((o) => o.cor(t > 3 ? C.ouro : C.escura, t > 3 ? 0.35 : 0.85, t > 3 ? 'liso' : 'madeira').cubo(1.24, 0.34, 0.04, 0, 0, 0, 0, 0, 0, 0.06).cor(C.creme, 0.85, 'madeira').cubo(1.16, 0.27, 0.05, 0, 0.035, 0, 0, 0, 0, 0.05));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.25), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: desenho(672, 150, 1, 1, (c) => { c.clearRect(0, 0, 672, 150); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7a3f1c'; let q = 74; do c.font = `${q}px 'Lilita One', sans-serif`; while (c.measureText(nome).width > 640 && (q -= 4) > 20); c.fillText(nome, 336, 80); }) }));
  m.position.set(0, 0.17, 0.0285); g.add(m);
  return g;
}

/** Saquinho de papel, aberto em cima. */
export const saco = (): THREE.Group => monta((o) => { o.cor(0xd9a86c, 0.95, 'pano'); for (const [x, z, w, d] of [[0, 0.075, 0.23, 0.008], [0, -0.075, 0.23, 0.008], [0.111, 0, 0.008, 0.15], [-0.111, 0, 0.008, 0.15]]) o.cubo(w, 0.24, d, x, 0, z, 0, 0, 0, 0.002); o.cor(0xa87a45, 0.95).cubo(0.215, 0.006, 0.142, 0, 0.004, 0, 0, 0, 0, 0.001).cor(0xe8705a, 0.6).forma(coracao(), 0.006, 0, 0.12, 0.08, 0, 0, 0, 0.055, 0.002); });
/** Pote de vidro das moedas. */
export function pote(): THREE.Group {
  const g = monta((o) => { o.cor(0xe2473a, 0.8, 'pano').aro(0.108, 0.013, 0, 0.215, 0, PI / 2, 0, 0, 6.283, 28).cor(0xbfe0ea, 0.15).tubo(0.1, 0.1, 0.012, 0, 0, 0, 0, 0, 0, 28); });
  const v = new THREE.Mesh(new THREE.LatheGeometry([[0.1, 0.004], [0.125, 0.03], [0.128, 0.17], [0.105, 0.21], [0.112, 0.235]].map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial({ color: 0xd8f0f8, transparent: true, opacity: 0.28, roughness: 0.08, side: THREE.DoubleSide, depthWrite: false }));
  v.renderOrder = 2; g.add(v);
  return g;
}
export const moeda = (): THREE.Group => monta((o) => o.cor(0xf0b429, 0.3, 'liso', 0.08).tubo(0.052, 0.052, 0.016, 0, -0.008, 0, 0, 0, 0, 26).cor(0xffd65a, 0.3, 'liso', 0.1).tubo(0.038, 0.038, 0.0185, 0, -0.00925, 0, 0, 0, 0, 22).cor(0xc98a12, 0.4).em(0, 0, 0, (q) => q.forma(coracao(), 0.02, 0, 0, 0, 0, 0, 0, 0.022, 0.002), 0, 1, PI / 2));
export const carteira = (): THREE.Group => monta((o) => o.cor(0x8a4f2b, 0.8, 'pano').cubo(0.2, 0.13, 0.05, 0, 0, 0, 0, 0, 0, 0.02).cor(0xa8653a, 0.8, 'pano').cubo(0.202, 0.06, 0.054, 0, 0.075, 0, 0, 0, 0, 0.02).cor(C.ouro, 0.3).bola(0.014, 0, 0.078, 0.028).cor(0x7fb86a, 0.8).cubo(0.15, 0.03, 0.02, 0.01, 0.12, 0, 0, 0, 0.05, 0.003));

/* ---------- o fundo de cada lugar ---------- */
export function fundo(onde: Onde): THREE.Group {
  return monta((o) => {
    if (onde === 'escola') o.em(0.2, 0, -6.4, () => {
      const P = 0xf6d98e, B = 0xfff6e6, A = 0x4f8fc4;
      o.cor(P, 0.95, 'pedra').cubo(6.4, 2.5, 1.2, 0, 0, 0, 0, 0, 0, 0.05).cor(B, 0.9).cubo(6.6, 0.14, 1.35, 0, 2.46, 0, 0, 0, 0, 0.04).cor(0xd9705a, 0.95, 'pedra').cubo(6.5, 0.34, 1.26, 0, 0, 0, 0, 0, 0, 0.04);
      const f = new THREE.Shape(); f.moveTo(-1.35, 0); f.lineTo(1.35, 0); f.lineTo(0, 0.95); f.closePath(); o.cor(0xc9543f, 0.9, 'pedra').forma(f, 1.3, 0, 2.58, -0.05, 0, 0, 0, 1, 0.03).cor(B, 0.8).tubo(0.24, 0.24, 0.06, 0, 2.95, 0.62, PI / 2, 0, 0, 28).cor(0x5a4632, 0.6).cubo(0.02, 0.14, 0.02, 0, 2.95, 0.69).cubo(0.1, 0.02, 0.02, 0.05, 2.94, 0.69);
      o.cor(A, 0.7, 'madeira').cubo(0.98, 1.6, 0.08, 0, 0.1, 0.62, 0, 0, 0, 0.04).cor(0x7db7e0, 0.3).cubo(0.34, 0.6, 0.03, -0.24, 0.9, 0.665, 0, 0, 0, 0.03).cubo(0.34, 0.6, 0.03, 0.24, 0.9, 0.665, 0, 0, 0, 0.03).cor(C.ouro, 0.3).bola(0.04, 0.07, 0.8, 0.68);
      for (const x of [-2.35, -1.3, 1.3, 2.35]) o.cor(B, 0.8).cubo(0.82, 0.92, 0.07, x, 0.94, 0.6, 0, 0, 0, 0.03).cor(0x9fd2ea, 0.2).cubo(0.68, 0.78, 0.04, x, 1.01, 0.63, 0, 0, 0, 0.02).cor(B, 0.8).cubo(0.04, 0.78, 0.03, x, 1.01, 0.66).cubo(0.68, 0.04, 0.03, x, 1.38, 0.66).cor(0xc98d52, 0.85, 'madeira').cubo(0.8, 0.14, 0.18, x, 0.78, 0.7, 0, 0, 0, 0.02);
      for (const x of [-2.35, -1.3, 1.3, 2.35]) for (let i = 0; i < 6; i++) o.cor(0x5c9a3f, 0.9).bola(0.08, x - 0.3 + i * 0.12, 0.95, 0.72, 1, 0.8, 1, 0, 0, 0, 8).cor([0xe8705a, 0xf0b63e, 0xfff1d6][i % 3], 0.8).bola(0.045, x - 0.3 + i * 0.12, 1.02, 0.78, 1, 1, 1, 0, 0, 0, 8);
    });
    if (onde === 'parque') { o.em(-2.5, 0, -5.4, () => balancoPe(o), 0.3, 0.86).em(2.7, 0, -5.2, () => escorregador(o), 0.15, 0.95); ipe(o, -4.6, -7.4, 1.25); ipe(o, 4.8, -7.8, 1.2, 0xd98bc0); }
  });
}
/** As figuras dos botões: cada produto e a barraca em cada tamanho. */
export function retratosBarraca(): [string, THREE.Object3D, number, number][] {
  const l = (Object.keys(FAZ) as Produto[]).map((p): [string, THREE.Object3D, number, number] => [`b_${p}`, produto(p), p === 'sanduiche' ? 0.3 : -0.35, 0.28]);
  TAMANHO.forEach((_, t) => {
    const g = barraca(t, 'escola', true);
    vagas(Math.min(5, 2 + t)).forEach((v, i) => { const b = bandeja((['bolinho', 'suco', 'salada', 'sanduiche', 'brigadeiro'] as Produto[])[i], t > 0); b.position.copy(v); g.add(b); });
    l.push([`b_t${t}`, g, -0.42, 0.14]);
  });
  return l;
}
