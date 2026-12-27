/** O que a casa suja deixa à vista, o ratinho que vem atrás das migalhas, as lixeiras e as bactérias do banheiro. */
import * as THREE from 'three';
import { Obra, coracao } from '../festas/obra';
import { LIXEIRAS, type Comodo, type Lixo } from './dados';

type O = Obra;
const { cos, sin, PI } = Math;
const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const sorte = (i: number) => { const v = sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
/** Mancha baixinha e redondinha no chão (ou na parede, com `rx`). */
const poca = (o: O, c: number, r: number, n = 7, alto = 0.05, asp = 0.25) => { o.cor(c, asp).bola(r, 0, 0, 0, 1, alto, 0.78, 0, 0, 0, 22); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + sorte(i) * 0.5, q = r * (0.78 + sorte(i + 9) * 0.35); o.bola(r * (0.24 + sorte(i + 4) * 0.2), cos(a) * q, 0, sin(a) * q * 0.78, 1, alto * 2.4, 0.9, 0, 0, 0, 12); } };
const olhos = (o: O, dx: number, y: number, z: number, r: number) => { for (const l of [-1, 1]) o.cor(0x2a2020, 0.15).bola(r, dx * l, y, z, 1, 1.12, 0.6, 0, 0, 0, 14).cor(0xffffff, 0.2, 'liso', 0.3).bola(r * 0.36, dx * l + r * 0.28, y + r * 0.42, z + r * 0.46, 1, 1, 0.6, 0, 0, 0, 8); };
const camisa = (): THREE.Shape => { const s = new THREE.Shape(); s.moveTo(-0.17, -0.24); s.lineTo(0.17, -0.24); s.lineTo(0.17, 0.06); s.lineTo(0.27, 0.0); s.lineTo(0.34, 0.12); s.lineTo(0.16, 0.24); s.quadraticCurveTo(0, 0.14, -0.16, 0.24); s.lineTo(-0.34, 0.12); s.lineTo(-0.27, 0); s.lineTo(-0.17, 0.06); s.closePath(); return s; };

/** Cada canto que suja: onde fica, como se limpa (`esfrega`: três toques; `guarda`: um toque e voa para o lugar) e a peça. */
export interface Canto { x: number; y: number; z: number; giro?: number; rx?: number; tam?: number; jeito: 'esfrega' | 'guarda'; /** Para onde voa. */ para?: [number, number, number]; faz(): THREE.Object3D }
export const LUGAR: Record<Comodo, Canto[]> = {
  cozinha: [
    { x: -0.86, y: 0.03, z: 1.5, jeito: 'esfrega', faz: () => monta((o) => { for (let i = 0; i < 20; i++) o.cor([0xd99a55, 0xc17f3d, 0xe9b878][i % 3], 0.9).bola(0.022 + sorte(i) * 0.024, (sorte(i + 30) - 0.5) * 0.66, 0.012, (sorte(i + 60) - 0.5) * 0.42, 1, 0.8, 1, 0, 0, 0, 7); o.cor(0xdba05c, 0.9, 'pano').cubo(0.24, 0.05, 0.19, 0.05, 0.0, -0.02, 0, 0.5, 0, 0.03); }) },
    { x: 0.84, y: 0.025, z: 1.2, jeito: 'esfrega', faz: () => monta((o) => { poca(o, 0xfffaf0, 0.32); o.em(0.24, 0.07, -0.13, (q) => q.cor(0xf3f7fa, 0.35).tubo(0.075, 0.062, 0.24, 0, -0.12, 0, 0, 0, 0, 20).cor(0x6fb6d6, 0.4).tubo(0.077, 0.074, 0.05, 0, -0.02, 0, 0, 0, 0, 20), 0.4, 1, 0, PI / 2); }) },
    { x: -1.02, y: 1.42, z: -1.5, jeito: 'guarda', para: [0.62, 1.2, -1.95], faz: () => monta((o) => { for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xa9d6de : 0xfdf6e8, 0.35).torno([[0.001, 0], [0.13, 0], [0.225, 0.035], [0.218, 0.045], [0.001, 0.016]], sorte(i + 3) * 0.04 - 0.02, i * 0.045, 0, 30); o.cor(0xc9543c, 0.5).bola(0.09, 0.03, 0.17, 0, 1.2, 0.22, 0.9).bola(0.04, -0.09, 0.168, 0.05, 1, 0.3, 1).cor(0xc3ccd2, 0.3).barra([-0.18, 0.19, 0.08], [0.17, 0.2, -0.05], 0.011); }) },
    { x: -0.32, y: 0.03, z: 2.05, giro: 0.5, jeito: 'guarda', para: [-2.5, 0.5, 0.2], faz: () => monta((o) => { o.cor(0xf0cf52, 0.6); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; o.fio([[0, 0.13, 0], [cos(a) * 0.08, 0.13, sin(a) * 0.08], [cos(a) * 0.18, 0.06, sin(a) * 0.18], [cos(a) * 0.28, 0.015, sin(a) * 0.28]], 0.034, 14); } o.cor(0x8a6a2e, 0.8).tubo(0.022, 0.03, 0.07, 0, 0.13, 0, 0.2); }) },
    { x: 0.86, y: 1.44, z: -1.34, jeito: 'esfrega', faz: () => monta((o) => { poca(o, 0xcf4f36, 0.17, 6, 0.07); for (let i = 0; i < 5; i++) o.bola(0.02 + sorte(i) * 0.014, 0.2 + sorte(i + 2) * 0.16, 0, (sorte(i + 8) - 0.5) * 0.24, 1, 0.4, 1, 0, 0, 0, 8); }) },
    { x: 0.42, y: 0.03, z: 1.95, giro: -0.4, jeito: 'guarda', para: [-2.5, 0.5, 0.2], faz: () => monta((o) => { o.cor(0xf6e7c0, 0.7).torno([[0.001, 0], [0.085, 0.0], [0.05, 0.06], [0.04, 0.1], [0.05, 0.14], [0.085, 0.2], [0.001, 0.2]], 0, 0, 0, 20).cor(0xb8433a, 0.45).tubo(0.09, 0.086, 0.028, 0, 0, 0, 0, 0, 0, 22).tubo(0.086, 0.09, 0.028, 0, 0.18, 0, 0, 0, 0, 22).cor(0x5c3b22, 0.8).barra([0, 0.2, 0], [0.02, 0.27, 0], 0.01).cor(0x6fa04a, 0.7).bola(0.035, 0.055, 0.25, 0, 1.3, 0.35, 0.8); }) },
  ],
  banho: [
    { x: -0.9, y: 0.02, z: 1.6, jeito: 'esfrega', faz: () => monta((o) => poca(o, 0x8fd2e2, 0.36, 8, 0.04, 0.08)) },
    { x: 0.92, y: 0.03, z: 1.5, giro: -0.5, jeito: 'guarda', para: [-2.0, 0.85, -1.4], faz: () => monta((o) => { o.cor(0xf0a08c, 0.95, 'pano'); for (let i = 0; i < 6; i++) o.capsula(0.062 - (i % 2) * 0.012, 0.42 - sorte(i) * 0.12, (i - 2.5) * 0.088, 0.045 + (i % 2) * 0.04, sin(i * 1.7) * 0.04, PI / 2, 0, (sorte(i + 5) - 0.5) * 0.5); o.cor(0xfff3e4, 0.95, 'pano').cubo(0.5, 0.03, 0.05, 0, 0.09, 0.17, 0, 0.1, 0, 0.012); }) },
    { x: 0.3, y: 0.03, z: 1.95, giro: 0.4, jeito: 'guarda', para: [2.0, 1.5, -1.8], faz: () => monta((o) => { o.cor(0xf3c3d4, 0.3).cubo(0.24, 0.09, 0.15, 0, 0, 0, 0, 0, 0, 0.042).cor(0xffffff, 0.15); for (let i = 0; i < 9; i++) o.bola(0.03 + sorte(i) * 0.03, (sorte(i + 7) - 0.5) * 0.4, 0.03 + sorte(i + 3) * 0.05, (sorte(i + 13) - 0.5) * 0.26, 1, 0.9, 1, 0, 0, 0, 12); }) },
    { x: 1.06, y: 2.36, z: -2.36, rx: PI / 2, jeito: 'esfrega', faz: () => monta((o) => { poca(o, 0xb6cfa0, 0.2, 6, 0.06, 0.5); o.cor(0x9fbf86, 0.5).bola(0.055, -0.27, 0, 0.1, 1, 0.3, 1).bola(0.04, 0.24, 0, -0.16, 1, 0.3, 1); }) },
    { x: -1.08, y: 1.86, z: -2.4, rx: PI / 2, jeito: 'esfrega', faz: () => monta((o) => { poca(o, 0x86a968, 0.24, 7, 0.08, 0.35); for (const [x, l] of [[-0.12, 0.22], [0.02, 0.34], [0.14, 0.18]]) o.cor(0x86a968, 0.35).capsula(0.032, l, x, 0.004, 0.16 + l / 2, PI / 2, 0, 0, 1, 1, 0.5); }) },
    { x: -0.3, y: 0.03, z: 2.1, jeito: 'esfrega', faz: () => monta((o) => { o.cor(0x8fd6cf, 0.3).fio([[-0.16, 0.02, 0.05], [-0.06, 0.03, -0.03], [0.04, 0.02, 0.05], [0.13, 0.03, -0.02]], 0.03, 18).cor(0xffffff, 0.3).fio([[-0.15, 0.045, 0.05], [-0.06, 0.055, -0.03], [0.04, 0.045, 0.05], [0.12, 0.055, -0.02]], 0.014, 18); }) },
  ],
  quarto: [
    { x: -0.92, y: 0.03, z: 1.15, giro: 0.5, rx: 0, jeito: 'guarda', para: [-1.75, 1.6, -2.1], faz: () => monta((o) => o.em(0, 0.02, 0, (q) => q.cor(0x6fb4a4, 0.95, 'pano').forma(camisa(), 0.045, 0, 0, 0, -PI / 2, 0, 0, 1.05, 0.016).cor(0xfff0d4, 0.95, 'pano').forma(coracao(), 0.012, 0, 0.052, 0.02, -PI / 2, 0, 0, 0.11, 0.006))) },
    { x: 0.56, y: 0.03, z: 2.1, giro: 0.7, jeito: 'guarda', para: [-1.75, 1.6, -2.1], faz: () => monta((o) => { for (const [x, z, a] of [[0, 0, 0.3], [0.2, 0.08, -0.7]]) o.em(x, 0, z, (q) => { q.cor(0xf2b75e, 0.95, 'pano').capsula(0.052, 0.12, 0, 0.055, 0, PI / 2).capsula(0.05, 0.08, 0.06, 0.055, 0.1, 0, 0, PI / 2).cor(0xfff5e6, 0.95, 'pano').aro(0.05, 0.016, 0, 0.055, -0.1, 0, 0, 0, PI * 2, 18).cor(0xc96a54, 0.95, 'pano').aro(0.053, 0.012, 0, 0.055, -0.05, 0, 0, 0, PI * 2, 18); }, a); }) },
    { x: -0.42, y: 0.0, z: 1.75, jeito: 'guarda', para: [-1.75, 0.6, -2.0], faz: () => monta((o) => { o.cor(0xe7715c, 0.4).bola(0.17, 0, 0.17, 0, 1, 1, 1, 0, 0, 0, 26); for (const r of [0.4, 0.4 + PI / 2]) o.cor(0xfff3dc, 0.4).aro(0.168, 0.02, 0, 0.17, 0, r, r * 0.6, 0, PI * 2, 34); }) },
    { x: -0.98, y: 0.03, z: 2.05, giro: 0.35, jeito: 'guarda', para: [-1.75, 1.05, -2.1], faz: () => monta((o) => { o.cor(0x4f7fae, 0.7).cubo(0.52, 0.025, 0.36, 0, 0, 0, 0, 0, 0, 0.01).cor(0xfff6e2, 0.9); for (const l of [-1, 1]) o.cubo(0.24, 0.035, 0.33, 0.122 * l, 0.022, 0, 0, 0, 0.08 * l, 0.012); o.cor(0xb9a98a, 0.9); for (const l of [-1, 1]) for (let i = 0; i < 5; i++) o.cubo(0.16 - (i === 4 ? 0.06 : 0), 0.004, 0.012, 0.122 * l, 0.064, -0.1 + i * 0.05, 0, 0, 0.08 * l, 0.001); }) },
    { x: 0.98, y: 0.0, z: 1.55, giro: -0.3, jeito: 'guarda', para: [-1.75, 0.6, -2.0], faz: () => monta((o) => { const b = (c: number, x: number, y: number, z: number, r: number) => o.cor(c, 0.65, 'madeira').cubo(0.15, 0.15, 0.15, x, y, z, 0, r, 0, 0.022); b(0x6fa9cf, -0.12, 0, 0, 0.2); b(0xf0c25a, 0.08, 0, 0.05, -0.3); b(0xe0806a, -0.02, 0.15, 0.02, 0.5); b(0x7fb877, 0.26, 0, -0.08, 0.9); }) },
    { x: 0.42, y: 0.03, z: 1.25, giro: 0.5, jeito: 'guarda', para: [2.3, 1.0, -1.9], faz: () => monta((o) => { o.cor(0xfdf4e6, 0.95, 'pano').cubo(0.62, 0.17, 0.42, 0, 0, 0, 0, 0, 0, 0.082).cor(0x9fc4dd, 0.95, 'pano'); for (const l of [-1, 1]) o.cubo(0.05, 0.176, 0.425, 0.2 * l, -0.003, 0, 0, 0, 0, 0.024); }) },
    { x: 0.06, y: 0.03, z: 2.4, giro: -0.6, jeito: 'guarda', para: [-1.75, 1.05, -2.1], faz: () => monta((o) => { const c = [0xe0806a, 0x6fa9cf, 0xf0c25a, 0x7fb877, 0xb58bc4]; c.forEach((q, i) => { const a = (i - 2) * 0.55; o.em((i - 2) * 0.1, 0.025, sin(i * 2.2) * 0.07, (s) => s.cor(q, 0.5).barra([0, 0, -0.13], [0, 0, 0.1], 0.02, 0.02, 6).cor(0xf0d2a0, 0.8, 'madeira').tubo(0.004, 0.02, 0.045, 0, 0, 0.1, PI / 2, 0, 0, 6), a); }); }) },
  ],
};

/* ---------- o ratinho ---------- */
export interface Rato { g: THREE.Group; corpo: THREE.Object3D; cabeca: THREE.Object3D; orelhas: THREE.Object3D[]; braco: THREE.Object3D[]; rabo: THREE.Object3D }
/** Em pé, de coletinho, olhando para a frente (+z). Um metro de altura; o tamanho vem de fora. */
export function rato(): Rato {
  const g = new THREE.Group(), pelo = 0xb39f92, claro = 0xf3e4d6, rosa = 0xeeb0a8;
  const parte = (pai: THREE.Object3D, x: number, y: number, z: number, f: (o: O) => void) => { const q = monta(f); q.position.set(x, y, z); pai.add(q); return q; };
  const corpo = parte(g, 0, 0.12, 0, (o) => {
    o.cor(pelo, 0.95).bola(0.23, 0, 0.2, 0, 1, 1.12, 0.92, 0, 0, 0, 26).cor(claro, 0.95).bola(0.18, 0, 0.18, 0.07, 0.95, 1.08, 0.85, 0, 0, 0, 22);
    for (const l of [-1, 1]) o.cor(0x5d86a8, 0.9, 'pano').bola(0.235, 0.022 * l, 0.23, -0.004, 0.99, 0.88, 0.95, 0, 0.0, 0.04 * l, 24).cor(rosa, 0.8).bola(0.075, 0.11 * l, -0.07, 0.07, 0.9, 0.5, 1.5, 0, 0.2 * l, 0, 14);
    o.cor(claro, 0.95).bola(0.17, 0, 0.18, 0.098, 0.82, 1.06, 0.82, 0, 0, 0, 22).cor(0xf0c25a, 0.35).bola(0.017, 0, 0.13, 0.236);
  });
  const cabeca = parte(corpo, 0, 0.46, 0.02, (o) => {
    o.cor(pelo, 0.95).bola(0.235, 0, 0.12, 0, 1.06, 0.95, 0.95, 0, 0, 0, 28).cor(claro, 0.95).bola(0.12, 0, 0.045, 0.15, 1.12, 0.8, 0.92, 0, 0, 0, 20).cor(rosa, 0.4).bola(0.037, 0, 0.085, 0.262, 1.15, 0.85, 0.8, 0, 0, 0, 14);
    olhos(o, 0.098, 0.165, 0.176, 0.046);
    o.cor(rosa, 0.9).bola(0.04, -0.17, 0.075, 0.142, 1, 0.65, 0.4, 0, -0.8, 0, 12).bola(0.04, 0.17, 0.075, 0.142, 1, 0.65, 0.4, 0, 0.8, 0, 12);
    o.cor(0xffffff, 0.35).cubo(0.026, 0.036, 0.012, -0.0145, -0.022, 0.238, 0, 0, 0, 0.004).cubo(0.026, 0.036, 0.012, 0.0145, -0.022, 0.238, 0, 0, 0, 0.004);
    o.cor(0x7a665c, 0.8); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) o.barra([0.075 * l, 0.06 - i * 0.02, 0.225], [0.21 * l, 0.1 - i * 0.045, 0.2], 0.0045, 0.002, 5);
    o.cor(pelo, 0.95).bola(0.05, 0.0, 0.345, 0.02, 0.6, 1.1, 0.7, 0, 0, 0.3, 10).bola(0.04, 0.04, 0.335, 0.02, 0.6, 1.1, 0.7, 0, 0, -0.5, 10);
  });
  const orelhas = [-1, 1].map((l) => parte(cabeca, 0.2 * l, 0.29, -0.02, (o) => o.cor(pelo, 0.95).bola(0.13, 0.02 * l, 0.05, 0, 1, 1, 0.32, 0, 0, 0, 22).cor(rosa, 0.95).bola(0.095, 0.02 * l, 0.045, 0.026, 1, 1, 0.24, 0, 0, 0, 20)));
  const braco = [-1, 1].map((l) => parte(corpo, 0.2 * l, 0.32, 0.03, (o) => o.cor(pelo, 0.95).barra([0, 0, 0], [0.07 * l, -0.15, 0.08], 0.05, 0.036, 10).cor(rosa, 0.85).bola(0.042, 0.075 * l, -0.165, 0.09, 1, 1, 1, 0, 0, 0, 12)));
  const rabo = parte(corpo, 0, 0.06, -0.18, (o) => o.cor(rosa, 0.8).fio([[0, 0, 0], [0.05, -0.05, -0.16], [0.2, -0.04, -0.24], [0.33, 0.08, -0.2], [0.36, 0.2, -0.16]], 0.02, 24));
  return { g, corpo, cabeca, orelhas, braco, rabo };
}
/** A cada quadro: respira, mexe as orelhas e o rabo; `anda` balança o corpo, `acena` levanta a mão. */
export function mexeRato(r: Rato, t: number, anda = 0, acena = 0): void {
  r.corpo.position.y = 0.12 + Math.abs(sin(t * 11)) * 0.07 * anda; r.corpo.rotation.z = sin(t * 11) * 0.09 * anda; r.corpo.scale.y = 1 + sin(t * 2.6) * 0.012;
  r.cabeca.rotation.z = sin(t * 1.3) * 0.05; r.cabeca.rotation.x = sin(t * 1.9) * 0.03;
  r.orelhas.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * (Math.max(0, sin(t * 1.1 + i * 2.1) - 0.86) * 1.5 + sin(t * 11) * 0.06 * anda); });
  r.rabo.rotation.y = sin(t * 2.2) * 0.25;
  r.braco[1].rotation.set(-0.2 - acena * 0.3, 0, acena * (2.3 + sin(t * 10) * 0.28)); r.braco[0].rotation.x = -0.15 + sin(t * 11) * 0.4 * anda;
}
/** A toca: uma casinha com porta redonda, na beira do rodapé. */
export const toca = (): THREE.Group => monta((o) => {
  o.cor(0xc98d52, 0.85, 'madeira').tubo(0.36, 0.36, 0.09, 0, 0.36, -0.09, PI / 2, 0, 0, 40).cubo(0.72, 0.36, 0.09, 0, 0, -0.045, 0, 0, 0, 0.01).cor(0x4a2f20, 0.95).tubo(0.27, 0.27, 0.03, 0, 0.35, -0.02, PI / 2, 0, 0, 36).cubo(0.54, 0.35, 0.03, 0, 0, 0.0, 0, 0, 0, 0.004);
  o.cor(0xffdf9a, 0.9, 'liso', 0.45).tubo(0.19, 0.19, 0.01, 0, 0.36, 0.012, PI / 2, 0, 0, 30).cor(0xe0806a, 0.9, 'pano'); for (const l of [-1, 1]) o.capsula(0.035, 0.26, 0.19 * l, 0.44, 0.03, 0, 0, 0.22 * l);
  o.cor(0xf0c25a, 0.4).em(0, 0.8, 0.0, (q) => q.forma(coracao(), 0.03, 0, 0, 0, 0, 0, 0, 0.1, 0.01)).cor(0x7fb877, 0.9, 'pano').cubo(0.62, 0.02, 0.2, 0, 0, 0.14, 0, 0, 0, 0.01);
});
/** Queijo com furinhos e a plaquinha do número na frente. */
export const queijo = (): THREE.Group => monta((o) => {
  const s = new THREE.Shape(); s.moveTo(-0.2, 0); s.lineTo(0.2, 0); s.lineTo(0.2, 0.09); s.lineTo(-0.2, 0.2); s.closePath();
  o.cor(0xf2c55a, 0.55).forma(s, 0.26, 0, 0, -0.13, 0, 0, 0, 1, 0.016).cor(0xdba53c, 0.7); for (const [x, y, r] of [[-0.1, 0.075, 0.032], [0.02, 0.05, 0.022], [0.12, 0.055, 0.02], [-0.03, 0.1, 0.018]]) o.bola(r, x, y, 0.146, 1, 1, 0.24, 0, 0, 0, 12);
});

/* ---------- separar o lixo ---------- */
/** O desenho na frente da lixeira: para quem ainda não lê. */
const marca: Record<Lixo, (o: O) => void> = {
  resto: (o) => o.cor(0xb8433a, 0.5).bola(0.055, 0, 0, 0, 1, 0.95, 0.35).cor(0x7fb877, 0.6).bola(0.024, 0.03, 0.06, 0.005, 1.4, 0.5, 0.4, 0, 0, 0.5),
  papel: (o) => o.cor(0xffffff, 0.9).cubo(0.095, 0.12, 0.012, 0, -0.06, 0, 0, 0, 0, 0.005).cor(0x9fb4c4, 0.9).cubo(0.06, 0.008, 0.014, 0, 0.02, 0.002, 0, 0, 0, 0.002).cubo(0.06, 0.008, 0.014, 0, -0.005, 0.002, 0, 0, 0, 0.002).cubo(0.04, 0.008, 0.014, -0.01, -0.03, 0.002, 0, 0, 0, 0.002),
  plastico: (o) => o.cor(0xdff1f7, 0.25).tubo(0.036, 0.036, 0.08, 0, -0.06, 0, 0, 0, 0, 14).tubo(0.013, 0.034, 0.03, 0, 0.02, 0, 0, 0, 0, 14).cor(0xf0c25a, 0.5).tubo(0.016, 0.016, 0.018, 0, 0.05, 0, 0, 0, 0, 12),
  vidro: (o) => o.cor(0xd6f2dc, 0.12).tubo(0.045, 0.045, 0.085, 0, -0.055, 0, 0, 0, 0, 16).cor(0xf6e6c4, 0.5).tubo(0.047, 0.047, 0.022, 0, 0.032, 0, 0, 0, 0, 16),
  metal: (o) => o.cor(0xdfe5e9, 0.25).tubo(0.042, 0.042, 0.1, 0, -0.05, 0, 0, 0, 0, 18).cor(0xc9543c, 0.4).tubo(0.043, 0.043, 0.045, 0, -0.025, 0, 0, 0, 0, 18),
};
export const lixeira = (q: Lixo): THREE.Group => monta((o) => {
  const c = LIXEIRAS[q].cor, e = new THREE.Color(c).multiplyScalar(0.72).getHex();
  o.cor(c, 0.55).torno([[0.001, 0], [0.17, 0], [0.18, 0.02], [0.22, 0.44], [0.205, 0.44], [0.17, 0.04], [0.001, 0.04]], 0, 0, 0, 34).cor(e, 0.5).aro(0.216, 0.02, 0, 0.44, 0, PI / 2, 0, 0, PI * 2, 34).cor(0x3a2c24, 0.95).tubo(0.19, 0.19, 0.004, 0, 0.36, 0, 0, 0, 0, 30);
  o.cor(0xfff8ea, 0.7).tubo(0.105, 0.105, 0.02, 0, 0.23, 0.186, PI / 2 - 0.09, 0, 0, 28); o.em(0, 0.232, 0.215, (s) => marca[q](s), 0, 0.98, -0.09);
});
export const coisa: Record<string, () => THREE.Object3D> = {
  casca: () => monta((o) => { o.cor(0xf0cf52, 0.6); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; o.fio([[0, 0.15, 0], [cos(a) * 0.07, 0.15, sin(a) * 0.07], [cos(a) * 0.15, 0.06, sin(a) * 0.15], [cos(a) * 0.23, 0.01, sin(a) * 0.23]], 0.032, 14); } o.cor(0x8a6a2e, 0.8).tubo(0.02, 0.028, 0.07, 0, 0.15, 0, 0.2); }),
  maca: () => { const g = LUGAR.cozinha[5].faz() as THREE.Group; g.scale.setScalar(1.15); const f = new THREE.Group(); f.add(g); return f; },
  caixa: () => monta((o) => { o.cor(0xcfa06a, 0.9).cubo(0.3, 0.2, 0.22, 0, 0, 0, 0, 0, 0, 0.012).cor(0xe7c393, 0.9).cubo(0.305, 0.03, 0.05, 0, 0.18, 0, 0, 0, 0, 0.004); for (const l of [-1, 1]) o.cor(0xba8a55, 0.9).cubo(0.29, 0.012, 0.12, 0, 0.2, 0.15 * l, 0.5 * l, 0, 0, 0.004); }),
  bola: () => monta((o) => { for (let i = 0; i < 12; i++) o.cor(i % 3 ? 0xf6f3ec : 0xe3e0d6, 0.95).cubo(0.15, 0.13, 0.14, (sorte(i) - 0.5) * 0.07, 0.03 + (sorte(i + 5) - 0.5) * 0.06, (sorte(i + 9) - 0.5) * 0.07, sorte(i) * 6, sorte(i + 2) * 6, sorte(i + 4) * 6, 0.008); }),
  garrafa: () => monta((o) => o.cor(0xbfe3f0, 0.12).torno([[0.001, 0], [0.075, 0], [0.085, 0.02], [0.078, 0.1], [0.085, 0.18], [0.07, 0.24], [0.028, 0.3], [0.028, 0.335], [0.001, 0.335]], 0, 0, 0, 26).cor(0x4c93bf, 0.5).tubo(0.086, 0.083, 0.07, 0, 0.08, 0, 0, 0, 0, 26).cor(0xe8735c, 0.45).tubo(0.034, 0.034, 0.035, 0, 0.335, 0, 0, 0, 0, 18)),
  copo: () => monta((o) => o.cor(0xf2f6f8, 0.3).torno([[0.001, 0], [0.065, 0], [0.095, 0.2], [0.088, 0.2], [0.058, 0.015], [0.001, 0.015]], 0, 0, 0, 26).cor(0xe8735c, 0.4).aro(0.077, 0.006, 0, 0.09, 0, PI / 2, 0, 0, PI * 2, 26).aro(0.083, 0.006, 0, 0.125, 0, PI / 2, 0, 0, PI * 2, 26).cor(0xf0c25a, 0.4).barra([0.03, 0.02, 0], [-0.07, 0.31, 0], 0.011)),
  pote: () => monta((o) => o.cor(0xcdeed8, 0.08).torno([[0.001, 0], [0.095, 0], [0.105, 0.02], [0.105, 0.17], [0.08, 0.2], [0.001, 0.2]], 0, 0, 0, 28).cor(0xfff4dc, 0.8).cubo(0.13, 0.09, 0.02, 0, 0.05, 0.094, 0, 0, 0, 0.01).cor(0xb5603e, 0.5).bola(0.028, 0, 0.095, 0.106, 1, 1, 0.3).cor(0xe9d6a8, 0.5).tubo(0.085, 0.085, 0.04, 0, 0.2, 0, 0, 0, 0, 24)),
  frasco: () => monta((o) => o.cor(0x8fc79c, 0.08).torno([[0.001, 0], [0.065, 0], [0.072, 0.02], [0.072, 0.17], [0.05, 0.22], [0.026, 0.27], [0.026, 0.33], [0.034, 0.34], [0.001, 0.345]], 0, 0, 0, 26).cor(0xfff4dc, 0.8).tubo(0.0735, 0.0735, 0.07, 0, 0.06, 0, 0, 0, 0, 26)),
  lata: () => monta((o) => o.cor(0xd9dfe3, 0.22).tubo(0.075, 0.075, 0.2, 0, 0, 0, 0, 0, 0, 28).cor(0xc9543c, 0.35).tubo(0.0765, 0.0765, 0.13, 0, 0.035, 0, 0, 0, 0, 28).cor(0xfff4dc, 0.5).bola(0.04, 0, 0.1, 0.066, 1, 1, 0.35).cor(0xaab4ba, 0.25).aro(0.066, 0.008, 0, 0.2, 0, PI / 2, 0, 0, PI * 2, 28).cubo(0.02, 0.008, 0.045, 0, 0.2, 0.01)),
  tampa: () => monta((o) => { o.cor(0xf0c95c, 0.25).tubo(0.115, 0.125, 0.035, 0, 0, 0, 0, 0, 0, 30).cor(0xd9a93a, 0.3); for (let i = 0; i < 18; i++) o.bola(0.012, cos((i / 18) * PI * 2) * 0.122, 0.012, sin((i / 18) * PI * 2) * 0.122, 1, 1.4, 1, 0, 0, 0, 6); }),
};

/* ---------- o mundo das bactérias ---------- */
export interface Germe { g: THREE.Group; corpo: THREE.Object3D; pontas: THREE.Object3D; bom: boolean }
/** Bolotinha com antenas: as sujas são verdes ou roxas e emburradas; as do bem são amarelas, com coração. */
export function germe(bom: boolean, tipo = 0): Germe {
  const g = new THREE.Group(), c = bom ? 0xf3cf6b : [0x8fb866, 0xa98bc0, 0x6fae9a][tipo % 3], e = new THREE.Color(c).multiplyScalar(0.78).getHex();
  const pontas = monta((o) => { const n = [8, 6, 10][tipo % 3]; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; o.cor(e, 0.7).barra([cos(a) * 0.17, sin(a) * 0.17, 0], [cos(a) * 0.255, sin(a) * 0.255, 0], 0.02, 0.014, 7).cor(c, 0.6).bola(0.032, cos(a) * 0.265, sin(a) * 0.265, 0, 1, 1, 1, 0, 0, 0, 10); } });
  const corpo = monta((o) => {
    o.cor(c, 0.55).bola(0.195, 0, 0, 0, tipo === 1 ? 1.12 : 1, tipo === 2 ? 1.12 : 1, 0.9, 0, 0, 0, 26).cor(new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.35).getHex(), 0.4).bola(0.05, -0.085, 0.105, 0.115, 1.3, 0.7, 0.5, 0, 0, 0.6, 12);
    olhos(o, 0.068, 0.03, 0.152, 0.036);
    if (bom) o.cor(0xd9705f, 0.6).fio([[-0.05, -0.045, 0.172], [0, -0.075, 0.175], [0.05, -0.045, 0.172]], 0.0095, 12).em(0, 0.125, 0.135, (q) => q.cor(0xe0705f, 0.5).forma(coracao(), 0.012, 0, 0, 0, -0.5, 0, 0, 0.05, 0.006));
    else { o.cor(0x4b3a4a, 0.6).fio([[-0.045, -0.078, 0.166], [0, -0.055, 0.176], [0.045, -0.078, 0.166]], 0.0095, 12); for (const l of [-1, 1]) o.barra([0.032 * l, 0.078, 0.172], [0.105 * l, 0.108, 0.148], 0.0115, 0.0085, 6); o.cor(e, 0.6).bola(0.03, 0.12, -0.08, 0.115, 1, 1, 0.4).bola(0.022, -0.13, -0.06, 0.115, 1, 1, 0.4); }
  });
  g.add(pontas, corpo);
  return { g, corpo, pontas, bom };
}
/** Bolha de sabão: transparente, com um brilho em cima. */
const vidro = new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.3, roughness: 0.05, clearcoat: 1, depthWrite: false }), brilho = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false });
const esfera = new THREE.SphereGeometry(1, 22, 16), pingo = new THREE.SphereGeometry(1, 10, 8);
export function bolha(r: number): THREE.Group { const g = new THREE.Group(), b = new THREE.Mesh(esfera, vidro), l = new THREE.Mesh(pingo, brilho); l.position.set(-0.45, 0.55, 0.62); l.scale.set(0.16, 0.09, 0.05); l.rotation.z = 0.7; const d = new THREE.Group(); d.add(b, l); d.scale.setScalar(r); g.add(d); g.renderOrder = 3; return g; }
/** O fundo do mundinho: a pele vista de pertinho, com morrinhos macios, e bolhas grandes lá atrás. */
export const fundoGermes = (): THREE.Group => {
  const g = monta((o) => {
    o.cor(0xa9dbe0, 0.95).cubo(16, 14, 0.1, 0, -2, -3.4, 0, 0, 0, 0.01);
    for (let i = 0; i < 26; i++) { const r = 0.14 + sorte(i) * 0.42; o.cor([0xb9e4e6, 0x9ad0d8, 0xc6ebea][i % 3], 0.9).bola(r, (sorte(i + 40) - 0.5) * 9, sorte(i + 70) * 6.4 - 0.6, -3.3 + sorte(i + 7) * 0.4, 1, 1, 0.35, 0, 0, 0, 20); }
    for (let i = 0; i < 15; i++) o.cor([0xf2b9a2, 0xeba98f, 0xf6c8b2][i % 3], 0.95).bola(0.75 + sorte(i) * 0.5, -4.6 + i * 0.66, -0.62 + sorte(i + 3) * 0.12, -1.9 + (i % 3) * 0.75, 1, 0.8, 1, 0, 0, 0, 24);
    o.cor(0xf4c0a8, 0.95).cubo(14, 0.2, 6, 0, -0.24, 0.8, 0, 0, 0, 0.05);
    for (let i = 0; i < 8; i++) o.cor(0xe59c84, 0.95).fio([[-3.6 + i, 0, -0.9 + (i % 2) * 0.4], [-3.5 + i, 0.4, -0.95 + (i % 2) * 0.4], [-3.3 + i + sorte(i) * 0.2, 0.7 + sorte(i + 6) * 0.3, -0.95 + (i % 2) * 0.4]], 0.028, 12);
  });
  g.traverse((o) => { o.castShadow = false; });
  return g;
};
export const esponja = (): THREE.Object3D => monta((o) => { o.cor(0xf3cf62, 0.95, 'pano').cubo(0.34, 0.14, 0.22, 0, 0, 0, 0, 0, 0, 0.045).cor(0x7fb877, 0.95, 'pano').cubo(0.34, 0.05, 0.22, 0, -0.045, 0, 0, 0, 0, 0.022).cor(0xd9ae45, 0.95); for (let i = 0; i < 9; i++) o.bola(0.014 + sorte(i) * 0.01, (sorte(i + 3) - 0.5) * 0.28, 0.137, (sorte(i + 8) - 0.5) * 0.16, 1, 0.3, 1, 0, 0, 0, 7); });

/* ---------- as fotos dos botões ---------- */
export const FOTOS_CUIDA = ['cu_rato', 'cu_germe', 'cu_limpo'];
export const retratosCuida = (so?: string[]): [string, THREE.Object3D, number, number][] => FOTOS_CUIDA.filter((x) => !so || so.includes(x)).map((x) => { if (x === 'cu_limpo') { const g = new THREE.Group(), q = esponja(); g.add(q); for (const [a, b, d, s] of [[-0.12, 0.2, 0.02, 0.07], [0.02, 0.26, 0, 0.05], [0.13, 0.19, 0.03, 0.06]]) { const u = bolha(s); u.position.set(a, b, d); g.add(u); } return [x, g, 0.5, 0.3]; } if (x === 'cu_germe') return [x, germe(false).g, 0.2, 0.05]; const r = rato(); mexeRato(r, 0.4, 0, 1); return [x, r.g, 0.35, 0.05]; });
