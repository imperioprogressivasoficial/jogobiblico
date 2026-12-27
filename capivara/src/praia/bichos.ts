/** Os bichos que aparecem na praia quando ninguém está brincando: dois por visita, um da areia e um do mar. Tocar faz graça e ela conta uma curiosidade. */
import * as THREE from 'three';
import type { Obra } from '../festas/obra';
import { saco } from '../variar';
import type { Mesa } from './jogo';
import { mar } from './lugar';
import { areiaEm } from './mar';
import { faz, peixao } from './pecas';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, macio = (k: number) => k * k * (3 - 2 * k), corta = (k: number) => Math.min(1, Math.max(0, k));
export const DA_AREIA = ['siri', 'gaivota', 'estrela', 'tartaruga'] as const;
export const DO_MAR = ['golfinho', 'baleia', 'polvo', 'cavalo'] as const;
export type BichoMar = (typeof DA_AREIA)[number] | (typeof DO_MAR)[number];
/** Onde a turma não pisa: a faixa de areia na frente dos pés, e o mar por cima das cabeças. */
const FRENTE = 3.05;

/* ---------- modelos ---------- */
const olho = (o: Obra, x: number, y: number, z: number, r: number, l = 1): Obra => o.cor(0xffffff, 0.22).bola(r, x, y, z, 1, 1.08, 0.72, 0, 0, 0, 16).cor(0x241c1a, 0.12).bola(r * 0.62, x + l * r * 0.08, y, z + r * 0.5, 1, 1.1, 0.6, 0, 0, 0, 14).cor(0xffffff, 0.2).bola(r * 0.2, x + l * r * 0.08 + r * 0.18, y + r * 0.28, z + r * 0.86, 1, 1, 0.6, 0, 0, 0, 8);
const peca = (pai: THREE.Object3D, f: (o: Obra) => void, x = 0, y = 0, z = 0): THREE.Group => { const g = faz(f); g.position.set(x, y, z); pai.add(g); return g; };

export function siri() {
  const g = new THREE.Group(), c = 0xe2694c, e = 0xc4503a;
  const corpo = peca(g, (o) => {
    o.cor(c, 0.45).bola(0.2, 0, 0, 0, 1.3, 0.74, 0.92, 0, 0, 0, 26).cor(0xf6c9a6, 0.6).bola(0.17, 0, -0.045, 0.045, 1.15, 0.56, 0.86, 0, 0, 0, 20);
    for (const l of [-1, 1]) { o.cor(e, 0.5).tubo(0.018, 0.022, 0.12, l * 0.085, 0.19, 0.06); olho(o, l * 0.085, 0.265, 0.06, 0.055, l); o.cor(0xf2a08e, 0.7).bola(0.034, l * 0.155, 0.005, 0.155, 1.1, 0.7, 0.4, 0, l * 0.5, 0, 12); }
    o.cor(0x6d2a20, 0.6).fio([[-0.06, 0.015, 0.185], [0, -0.022, 0.196], [0.06, 0.015, 0.185]], 0.009, 10);
    for (const [x, z] of [[-0.1, -0.03], [0.02, -0.06], [0.12, 0]]) o.cor(0xf0957a, 0.5).bola(0.026, x, 0.135, z, 1.2, 0.4, 1, 0, 0, 0, 10);
  }, 0, 0.2);
  const patas = [-1, 1].flatMap((l) => [0, 1, 2].map((i) => { const p = peca(g, (o) => { o.cor(e, 0.5).fio([[0, 0, 0], [l * 0.13, 0.05, 0], [l * 0.2, -0.13, 0.01]], 0.022, 10); }, l * 0.17, 0.15, 0.05 - i * 0.09); p.rotation.y = l * (0.25 - i * 0.3); return p; }));
  const garras = [-1, 1].map((l) => peca(g, (o) => {
    o.cor(e, 0.5).fio([[0, 0, 0], [l * 0.1, 0.02, 0.05], [l * 0.13, 0.12, 0.08]], 0.028, 10).cor(c, 0.42).bola(0.078, l * 0.135, 0.19, 0.08, 0.85, 1.05, 0.62, 0, 0, l * -0.3, 16);
    for (const [a, b] of [[-1, 0.3], [1, -0.5]]) o.bola(0.038, l * 0.135 + a * 0.036, 0.275, 0.08, 0.72, 1.7, 0.7, 0, 0, b, 12);
  }, l * 0.2, 0.2, 0.08));
  return { g, corpo, patas, garras };
}
export function gaivota() {
  const g = new THREE.Group();
  peca(g, (o) => {
    o.cor(0xffffff, 0.75).bola(0.15, 0, 0.27, -0.03, 0.95, 0.92, 1.45, 0.22, 0, 0, 24).bola(0.105, 0, 0.46, 0.13, 1, 1.04, 1, 0, 0, 0, 22).bola(0.085, 0, 0.37, 0.09, 1, 1.3, 1, 0.4, 0, 0, 16);
    o.cor(0x8fa3b3, 0.8).bola(0.07, 0, 0.27, -0.27, 0.9, 0.4, 1.5, 0.3, 0, 0, 12).cor(0xf2a63a, 0.45).tubo(0.004, 0.04, 0.13, 0, 0.445, 0.275, PI / 2, 0, 0, 14).cor(0xd9673a, 0.5).bola(0.015, 0, 0.43, 0.315, 1, 1, 1, 0, 0, 0, 8);
    for (const l of [-1, 1]) { olho(o, l * 0.06, 0.485, 0.205, 0.032, l); o.cor(0xf3b9ab, 0.8).bola(0.022, l * 0.085, 0.44, 0.185, 1, 0.7, 0.4, 0, l * 0.6, 0, 10); o.cor(0xf2a63a, 0.6).barra([l * 0.055, 0.16, -0.01], [l * 0.055, 0.015, 0], 0.011, 0.011).bola(0.032, l * 0.055, 0.01, 0.03, 0.9, 0.25, 1.4, 0, 0, 0, 10); }
  });
  const asas = [-1, 1].map((l) => peca(g, (o) => { o.cor(0xa9bac7, 0.75).bola(0.15, l * 0.13, -0.02, -0.05, 1.25, 0.2, 0.78, 0, 0, 0, 18).cor(0x8fa3b3, 0.75).bola(0.11, l * 0.3, -0.02, -0.09, 1.2, 0.18, 0.6, 0, l * 0.35, 0, 14).cor(0x3d4650, 0.7).bola(0.05, l * 0.42, -0.02, -0.13, 1.3, 0.22, 0.6, 0, l * 0.5, 0, 10); }, l * 0.1, 0.33, -0.02));
  return { g, asas };
}
function estrela(): THREE.Group {
  return faz((o) => {
    const s = new THREE.Shape();
    for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 1.2566, b = a + 0.6283, p = (r: number, k: number): [number, number] => [Math.cos(k) * r, Math.sin(k) * r]; if (!i) s.moveTo(...p(0.13, a - 0.6283)); s.bezierCurveTo(...p(0.22, a - 0.42), ...p(0.36, a - 0.2), ...p(0.36, a)); s.bezierCurveTo(...p(0.36, a + 0.2), ...p(0.22, a + 0.42), ...p(0.13, b)); }
    s.closePath();
    o.cor(0xf0a04e, 0.6).forma(s, 0.05, 0, 0.32, 0, 0, 0, 0, 1, 0.05, 12);
    for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 1.2566; for (const r of [0.2, 0.28]) o.cor(0xffd28f, 0.6).bola(0.026 - r * 0.03, Math.cos(a) * r, 0.32 + Math.sin(a) * r, 0.075, 1, 1, 0.5, 0, 0, 0, 10); }
    for (const l of [-1, 1]) { olho(o, l * 0.06, 0.355, 0.072, 0.036, l); o.cor(0xe9785a, 0.7).bola(0.026, l * 0.115, 0.305, 0.075, 1, 0.7, 0.4, 0, 0, 0, 10); }
    o.cor(0x7d3a22, 0.6).fio([[-0.04, 0.3, 0.082], [0, 0.278, 0.086], [0.04, 0.3, 0.082]], 0.008, 10);
  });
}
function tartaruguinha() {
  const g = new THREE.Group();
  peca(g, (o) => {
    o.cor(0x5f8f56, 0.55).bola(0.15, 0, 0.1, 0, 1, 0.66, 1.15, 0, 0, 0, 22).cor(0xe6d59a, 0.6).bola(0.145, 0, 0.065, 0, 1, 0.42, 1.12, 0, 0, 0, 18);
    for (const [x, z, r] of [[0, 0, 0.06], [-0.075, 0.075, 0.04], [0.075, 0.075, 0.04], [-0.075, -0.075, 0.04], [0.075, -0.075, 0.04]]) o.cor(0x7fb06a, 0.5).bola(r, x, 0.175 - Math.hypot(x, z) * 0.34, z, 1, 0.4, 1, 0, 0, 0, 10);
    o.cor(0xb7dc8c, 0.55).bola(0.1, 0, 0.165, 0.2, 1, 0.98, 1, 0, 0, 0, 20);
    for (const l of [-1, 1]) { olho(o, l * 0.056, 0.2, 0.258, 0.038, l); o.cor(0xf0a08e, 0.7).bola(0.02, l * 0.076, 0.145, 0.262, 1, 0.7, 0.5, 0, 0, 0, 8); }
  });
  const nada = [[-1, 0.1], [1, 0.1], [-1, -0.12], [1, -0.12]].map(([l, z]) => peca(g, (o) => { const r = z > 0 ? 0.075 : 0.05; o.cor(0x8fbf6d, 0.55).bola(r, l * r * 1.1, 0, -0.01, 1.5, 0.28, 0.72, 0, l * 0.45, 0, 14); }, l * 0.11, 0.055, z));
  return { g, nada };
}
export function golfinho(o: Obra, az = 0x6f9fc0, esc = 0x5b88a8): void {
  const corpo = new THREE.SphereGeometry(1, 32, 20), p = corpo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), f = x > 0 ? 1 - 0.18 * x : 1 - 0.68 * (-x) ** 1.4; p.setXYZ(i, x * 0.95, p.getY(i) * 0.33 * f + (x < 0 ? 0.13 * x * x : 0) - 0.05 * x * x, p.getZ(i) * 0.29 * f); }
  corpo.computeVertexNormals();
  o.cor(az, 0.3).geo(corpo, new THREE.Matrix4()).cor(0xeef4f6, 0.4).geo(corpo.clone().scale(0.93, 0.8, 0.92), new THREE.Matrix4().makeTranslation(0.05, -0.062, 0));
  o.cor(az, 0.3).bola(0.12, 0.93, -0.055, 0, 1.6, 0.62, 0.8, 0, 0, -0.12, 18).cor(0xeef4f6, 0.4).bola(0.105, 0.94, -0.095, 0, 1.55, 0.45, 0.78, 0, 0, -0.12, 16);
  const d = new THREE.Shape(); d.moveTo(-0.2, 0); d.quadraticCurveTo(-0.16, 0.2, -0.3, 0.32); d.quadraticCurveTo(0.08, 0.26, 0.2, 0); d.closePath();
  o.cor(esc, 0.35).forma(d, 0.03, 0.0, 0.27, 0, 0, 0, 0, 1, 0.022, 10);
  const r = new THREE.Shape(); r.moveTo(0.06, 0); r.quadraticCurveTo(-0.1, 0.12, -0.24, 0.32); r.quadraticCurveTo(-0.26, 0.1, -0.16, 0); r.quadraticCurveTo(-0.26, -0.1, -0.24, -0.32); r.quadraticCurveTo(-0.1, -0.12, 0.06, 0); r.closePath();
  o.forma(r, 0.03, -0.93, 0.1, 0, PI / 2, 0, 0, 1, 0.02, 10);
  for (const s of [-1, 1]) {
    o.cor(esc, 0.35).bola(0.11, 0.26, -0.24, 0.24 * s, 0.62, 1.5, 0.28, s * -0.55, 0, 0.5, 14);
    o.cor(0xffffff, 0.22).bola(0.058, 0.68, 0.045, 0.2 * s, 1, 1.05, 0.6, 0, 0.3 * s, 0, 14).cor(0x241c1a, 0.12).bola(0.038, 0.695, 0.045, 0.225 * s, 1, 1.1, 0.5, 0, 0.3 * s, 0, 12).cor(0xffffff, 0.2).bola(0.012, 0.71, 0.065, 0.243 * s, 1, 1, 0.5, 0, 0, 0, 8);
    o.cor(0xefa596, 0.7).bola(0.036, 0.6, -0.045, 0.232 * s, 1, 0.7, 0.3, 0, 0.2 * s, 0, 10).cor(0x34566c, 0.6).fio([[1.08, -0.075, 0.05 * s], [0.9, -0.082, 0.1 * s], [0.74, -0.055, 0.19 * s]], 0.01, 12);
  }
}
function polvo() {
  const g = new THREE.Group(), cor = 0xb58ad0, e = 0x9a6fb8;
  const cabeca = peca(g, (o) => {
    o.cor(cor, 0.4).bola(0.36, 0, 0.42, -0.02, 1, 1.12, 0.95, 0, 0, 0, 28).bola(0.3, 0, 0.12, 0, 1.12, 0.8, 1, 0, 0, 0, 22);
    for (const [x, y, r] of [[-0.18, 0.68, 0.05], [0.12, 0.74, 0.04], [0.24, 0.58, 0.035]]) o.cor(0xcfaee3, 0.45).bola(r, x, y, 0.2 - Math.abs(x) * 0.3, 1.2, 0.8, 0.4, 0, 0, 0, 10);
    for (const l of [-1, 1]) { o.cor(0xf09bb4, 0.7).bola(0.055, l * 0.25, 0.19, 0.27, 1, 0.65, 0.4, 0, l * 0.5, 0, 12); }
    o.cor(0x5b3a72, 0.6).fio([[-0.07, 0.2, 0.32], [0, 0.15, 0.335], [0.07, 0.2, 0.32]], 0.014, 12);
  });
  // os olhos ficam à parte: a cor do corpo muda, a deles não
  const olhos = peca(cabeca, (o) => { for (const l of [-1, 1]) olho(o, l * 0.135, 0.33, 0.3, 0.095, l); }); olhos.traverse((o) => { o.userData.fixo = true; });
  const bracos = [-1, 1].flatMap((l) => [0, 1].map((i) => peca(g, (o) => {
    const pts = Array.from({ length: 7 }, (_, k) => [l * (0.1 + k * 0.075), Math.sin(k * 0.62) * 0.3 + k * 0.035, 0.02 * k] as [number, number, number]);
    pts.forEach(([x, y, z], k) => o.cor(k % 2 ? cor : e, 0.45).bola(0.092 - k * 0.008, x, y, z, 1.15, 1, 1, 0, 0, 0, 12));
    for (const k of [2, 3, 4, 5]) o.cor(0xf3d3e6, 0.5).bola(0.024, pts[k][0], pts[k][1] - 0.02, pts[k][2] + 0.075, 1, 1, 0.5, 0, 0, 0, 8);
  }, l * 0.2, i ? 0.02 : 0.1, i ? -0.14 : 0.1)));
  return { g, cabeca, bracos };
}
function cavalo(o: Obra): void {
  const cor = 0xf2b84a, e = 0xde8f36;
  // o corpo é uma vírgula: do pescoço à ponta enrolada do rabo
  for (let i = 0; i < 26; i++) { const k = i / 25, a = k < 0.55 ? 0 : (k - 0.55) * 10.5, x = k < 0.55 ? Math.sin(k * 5.2) * 0.13 : 0.03 + Math.sin(a) * 0.15 * (1.35 - k), y = k < 0.55 ? 0.78 - k * 1.0 : 0.09 - (1 - Math.cos(a)) * 0.12 * (1.3 - k); o.cor(i % 2 ? cor : 0xf7cc74, 0.45).bola(0.155 * (1 - (k * 1.25 - 0.32) ** 2 * 0.95) * (1 - k * 0.38) + 0.012, x, y, 0, 1, 0.62, 0.9, 0, 0, 0, 14); }
  o.cor(cor, 0.45).bola(0.15, 0.06, 0.9, 0, 1.08, 0.96, 0.9, 0, 0, 0, 20).barra([0.12, 0.875, 0], [0.33, 0.84, 0], 0.062, 0.042).bola(0.056, 0.335, 0.84, 0, 0.7, 1.1, 1, 0, 0, 0, 12);
  for (let i = 0; i < 4; i++) o.cor(e, 0.5).bola(0.042, -0.04 - i * 0.045, 1.05 - i * 0.1, 0, 0.9, 1.25, 0.5, 0, 0, 0.6 + i * 0.35, 10);
  o.cor(0xffe1a0, 0.45).bola(0.12, -0.14, 0.5, 0, 0.75, 1.1, 0.16, 0, 0, 0.3, 14);
  for (const s of [-1, 1]) { o.cor(0xffffff, 0.22).bola(0.055, 0.1, 0.925, 0.115 * s, 1, 1.05, 0.55, 0, 0.35 * s, 0, 14).cor(0x241c1a, 0.12).bola(0.035, 0.115, 0.925, 0.138 * s, 1, 1.1, 0.5, 0, 0.35 * s, 0, 12).cor(0xffffff, 0.2).bola(0.011, 0.13, 0.943, 0.152 * s, 1, 1, 0.5, 0, 0, 0, 8).cor(0xf08d74, 0.7).bola(0.03, 0.145, 0.845, 0.1 * s, 1, 0.7, 0.4, 0, 0.3 * s, 0, 10); }
}

/* ---------- o jeito de cada um ---------- */
interface Visita { id: BichoMar; g: THREE.Object3D; /** Onde o dedo acerta. */ alvo(): THREE.Vector3; raio: number; passo(dt: number, t: number): void; toca(): void }
type Cria = (m: Mesa, espirra: (p: THREE.Vector3, n: number, f?: number) => void) => Visita;
/** Gira para um rumo, sem pulo. */
const vira = (o: THREE.Object3D, alvo: number, dt: number, forca = 7) => { o.rotation.y += Math.atan2(Math.sin(alvo - o.rotation.y), Math.cos(alvo - o.rotation.y)) * (1 - Math.exp(-dt * forca)); };

const NASCE: Record<BichoMar, Cria> = {
  siri: (m) => {
    const { g, corpo, patas, garras } = siri();
    let [x, dir, para, some] = [1.35, -1, 0.6, -1], festa = 0;
    g.scale.setScalar(0.92);
    return {
      id: 'siri', g, raio: 0.36, alvo: () => g.position.clone().setY(g.position.y + 0.2),
      toca: () => { if (some >= 0) return; some = 0; m.som.fx('pare1', 0.8, 1.2); },
      passo: (dt, t) => {
        let fundo = 0;
        if (some >= 0) { // enfia na areia e sai em outro canto, de garras para cima
          const antes = some; some += dt / 1.7; fundo = Math.sin(corta(some) * PI) ** 0.6 * 0.62;
          if (antes < 0.5 && some >= 0.5) { x = x > 0.2 ? -1.35 : 1.3; dir = -Math.sign(x); }
          if (some >= 1) { some = -1; festa = 1.8; para = 1.8; m.som.fx('pop1', 0.5, 1.3); }
        } else if (para > 0) para -= dt;
        else { x += dir * dt * 0.62; if (Math.abs(x) > 1.4) { dir = -Math.sign(x); para = 0.9; } else if (Math.random() < dt * 0.22) para = 0.5 + Math.random(); }
        festa = Math.max(0, festa - dt);
        const anda = some < 0 && para <= 0 ? 1 : 0;
        g.position.set(x, areiaEm(x, FRENTE) - fundo, FRENTE);
        corpo.position.y = 0.2 + Math.abs(Math.sin(t * 13)) * 0.022 * anda + Math.abs(Math.sin(t * 9)) * 0.05 * (festa > 0 ? 1 : 0);
        patas.forEach((p, i) => { p.rotation.z = Math.sin(t * 15 + i * 2.1) * 0.32 * anda; });
        garras.forEach((q, i) => { const l = i ? 1 : -1; q.rotation.z = THREE.MathUtils.lerp(q.rotation.z, festa > 0 ? l * (0.15 + Math.sin(t * 13 + i * 2) * 0.3) : l * (-0.35 + Math.sin(t * 2.4 + i) * 0.12), 1 - Math.exp(-dt * 12)); q.position.y = 0.2 + (festa > 0 ? 0.07 : 0); });
      },
    };
  },
  gaivota: (m) => {
    const { g, asas } = gaivota();
    // chega voando, pousa, anda e bica; com um toque dá a volta no céu e pousa em outro canto
    let [voo, x, anda, bica] = [0, 0.35, 0, 0], de = v3(3.6, 4.6, -3), alvoX = x;
    const chao = (k: number) => v3(k, areiaEm(k, FRENTE), FRENTE);
    return {
      id: 'gaivota', g, raio: 0.4, alvo: () => g.position.clone().setY(g.position.y + 0.3),
      toca: () => { if (voo < 1) return; de = g.position.clone(); x = alvoX = x > 0 ? -1.2 : 0.95; voo = 0.0001; m.som.fx('mato1', 0.5, 1.3); m.som.faz('gaivota', 0.8); },
      passo: (dt, t) => {
        if (voo < 1) {
          const longe = de.z > 1; // saiu daqui mesmo: faz a volta
          voo = Math.min(1, voo + dt / (longe ? 4.2 : 2.6));
          const k = macio(voo), fim = chao(x), antes = g.position.clone();
          if (longe) { const a = voo * PI * 2, sobe = Math.sin(corta(voo) * PI); g.position.set(THREE.MathUtils.lerp(de.x, fim.x, k) + Math.sin(a) * 1.3 * sobe, THREE.MathUtils.lerp(de.y, fim.y, k) + sobe * 3.7, THREE.MathUtils.lerp(de.z, fim.z, k) - sobe * 4.4); }
          else g.position.lerpVectors(de, fim, k).y += Math.sin(k * PI) * 0.25;
          const d = g.position.clone().sub(antes);
          if (d.lengthSq() > 1e-7) vira(g, voo > 0.86 ? 0.2 : Math.atan2(d.x, d.z), dt, 6);
          g.rotation.x = voo > 0.9 ? 0 : 0.12;
          const bate = voo > 0.35 && voo < 0.6 ? 5 : 13;
          asas.forEach((q, i) => { const l = i ? 1 : -1; q.rotation.set(0, 0, l * (0.12 + Math.sin(t * bate) * 0.62)); q.scale.set(1.5, 1, 1.2); });
          if (voo >= 1) { m.som.faz('pouso'); g.rotation.x = 0; }
          return;
        }
        asas.forEach((q, i) => { const l = i ? 1 : -1; q.rotation.x += (0.15 - q.rotation.x) * (1 - Math.exp(-dt * 9)); q.rotation.y += (l * 1.25 - q.rotation.y) * (1 - Math.exp(-dt * 9)); q.rotation.z += (l * -0.55 - q.rotation.z) * (1 - Math.exp(-dt * 9)); q.scale.lerp(v3(0.82, 1, 1), 1 - Math.exp(-dt * 9)); });
        bica = Math.max(0, bica - dt);
        if (Math.abs(alvoX - x) > 0.02) { const d = Math.sign(alvoX - x); x += d * dt * 0.42; anda += dt; vira(g, d * 1.35, dt); } else { vira(g, 0.15, dt, 4); if (Math.random() < dt * 0.4) { if (Math.random() < 0.5) alvoX = THREE.MathUtils.clamp(x + (Math.random() - 0.5) * 1.3, -1.35, 1.1); else bica = 0.7; } }
        const p = chao(x);
        g.position.set(p.x, p.y + Math.abs(Math.sin(anda * 11)) * 0.022 * (Math.abs(alvoX - x) > 0.02 ? 1 : 0), p.z);
        g.rotation.x = bica > 0 ? Math.abs(Math.sin(bica * 9)) * 0.5 : 0;
      },
    };
  },
  estrela: (m) => {
    const g = new THREE.Group(), s = estrela(); g.add(s); s.position.y = -0.32; const roda = new THREE.Group(); roda.add(s); roda.position.y = 0.36; g.add(roda);
    let [x, gira] = [-1.25, -1], de = x, para = x;
    return {
      id: 'estrela', g, raio: 0.4, alvo: () => g.position.clone().setY(g.position.y + 0.35),
      toca: () => { if (gira >= 0) return; gira = 0; de = x; para = x < 0 ? 1.05 : -1.25; [523, 659, 784].forEach((f, i) => setTimeout(() => m.som.sino(f), i * 130)); },
      passo: (dt, t) => {
        if (gira >= 0) { gira = Math.min(1, gira + dt / 1.5); const k = macio(gira); x = THREE.MathUtils.lerp(de, para, k); roda.rotation.z = -(x - de) / 0.36; if (gira >= 1) { gira = -1; roda.rotation.z = 0; m.solta('brilho', g.position.clone().setY(0.8), 0.07, v3(0.2, 0.9, 0.2), 1); } }
        else { roda.rotation.z = Math.sin(t * 1.7) * 0.09; }
        g.position.set(x, areiaEm(x, FRENTE) + (gira >= 0 ? Math.abs(Math.sin(gira * PI * 3)) * 0.09 : 0), FRENTE);
        roda.scale.set(1, 1 + Math.sin(t * 2.6) * 0.02, 1);
      },
    };
  },
  tartaruga: (m, espirra) => {
    // três filhotes correm da areia para o mar, passando no meio dos amigos
    const g = new THREE.Group(), fila = [0, 1, 2].map((i) => { const t = tartaruguinha(); t.g.scale.setScalar(1.3); g.add(t.g); return { ...t, k: -i * 0.115, corre: 0, foi: false }; });
    const trilho = new THREE.CatmullRomCurve3([v3(1.5, 0, 3.15), v3(0.75, 0, 3.05), v3(0.16, 0, 2.5), v3(0.12, 0, 1.2), v3(0.0, 0, -0.6), v3(-0.25, 0, -3.4)]);
    let espera = 0;
    const meio = v3();
    return {
      id: 'tartaruga', g, raio: 0.34, alvo: () => { let d = fila.find((q) => !q.foi) ?? fila[0]; for (const q of fila) if (!q.foi && Math.abs(q.k - 0.2) < Math.abs(d.k - 0.2)) d = q; return meio.copy(d.g.position).setY(d.g.position.y + 0.12).clone(); },
      toca: () => { for (const q of fila) if (!q.foi) q.corre = 1.3; m.som.cuic(); m.solta('coracao', meio.clone().setY(meio.y + 0.3), 0.08, v3(0, 0.8, 0.1), 1.2); },
      passo: (dt, t) => {
        if (fila.every((q) => q.foi)) { espera += dt; if (espera > 9) { espera = 0; fila.forEach((q, i) => { q.foi = false; q.k = -i * 0.115; }); } }
        for (const [i, q] of fila.entries()) {
          if (q.foi) { q.g.visible = false; continue; }
          q.corre = Math.max(0, q.corre - dt); q.k += dt * (0.045 + (q.corre > 0 ? 0.075 : 0));
          q.g.visible = q.k > 0;
          if (q.k <= 0) continue;
          const p = trilho.getPoint(Math.min(1, q.k)), d = trilho.getTangent(Math.min(1, q.k)), f = q.corre > 0 ? 17 : 10;
          q.g.position.set(p.x, Math.max(areiaEm(p.x, p.z), p.z < -2.4 ? mar.nivel(p.x, p.z) - 0.05 : -9) + (q.corre > 0 ? Math.abs(Math.sin(t * 12 + i)) * 0.05 : 0), p.z);
          q.g.rotation.set(0, Math.atan2(d.x, d.z) + Math.sin(t * f + i) * 0.1, 0);
          q.nada.forEach((n, j) => { n.rotation.y = Math.sin(t * f + (j === 0 || j === 3 ? 0 : PI) + i) * 0.55; });
          if (q.k >= 0.95) { q.foi = true; espirra(q.g.position, 7, 0.6); m.som.fx('agua1', 0.35, 1.3); }
        }
      },
    };
  },
  golfinho: (m, espirra) => {
    const g = new THREE.Group(), f = faz(golfinho); f.scale.setScalar(1.7); g.add(f);
    const Z = -15, LADO = 2.1;
    let [x, dir, pulo, espera, giros] = [-LADO, 1, -1, 1.2, 0];
    return {
      id: 'golfinho', g, raio: 1.7, alvo: () => f.position.clone(),
      toca: () => { if (pulo < 0) espera = 0; giros = 1; m.som.fx('cuic2', 0.6, 1.5); },
      passo: (dt, t) => {
        const agua = mar.nivel(x, Z);
        if (pulo < 0) { // vai nadando com o lombo de fora
          espera -= dt; x = -dir * LADO + dir * Math.sin(t * 0.8) * 0.25;
          f.position.set(x, agua - 0.1 + Math.sin(t * 2.3) * 0.09, Z); f.rotation.set(0, dir > 0 ? 0.25 : PI - 0.25, Math.sin(t * 2.3 + 1) * 0.1);
          if (espera <= 0) { pulo = 0; espirra(v3(x, agua + 0.1, Z), 12, 1.5); m.som.fx('agua2', 0.35, 1.1); }
          return;
        }
        const antes = pulo; pulo = Math.min(1, pulo + dt / 1.35); x = THREE.MathUtils.lerp(-dir, dir, pulo) * LADO;
        const s = 2.9, y = s * 4 * pulo * (1 - pulo);
        f.position.set(x, agua - 0.35 + y, Z);
        f.rotation.set(giros ? pulo * PI * 2 * dir : 0, dir > 0 ? 0.25 : PI - 0.25, Math.atan2(s * 4 * (1 - 2 * pulo), 2.9) * 0.95);
        if (antes < 0.93 && pulo >= 0.93) { espirra(v3(x, agua + 0.1, Z), 16, 1.7); m.som.mergulho(); }
        if (pulo >= 1) { pulo = -1; giros = 0; espera = 2.2 + Math.random() * 2; dir = -dir; }
      },
    };
  },
  baleia: (m) => {
    const g = new THREE.Group(), b = faz(peixao); b.scale.setScalar(1.75); g.add(b);
    const X = -1.6, Z = -17;
    let [jato, espera, festa] = [0, 2.2, 0], pinga = 0;
    return {
      id: 'baleia', g, raio: 2.0, alvo: () => b.position.clone().setY(b.position.y + 0.8),
      toca: () => { jato = 1.7; festa = 2.2; espera = 6; m.som.fx('sopro', 0.7, 0.8); m.som.fx('rom1', 0.6, 0.6); },
      passo: (dt, t) => {
        const agua = mar.nivel(X, Z);
        espera -= dt; jato = Math.max(0, jato - dt); festa = Math.max(0, festa - dt);
        if (espera <= 0) { espera = 5 + Math.random() * 3; jato = 1.1; m.som.fx('sopro', 0.3, 0.8); }
        b.position.set(X + Math.sin(t * 0.16) * 1.1, agua + 0.25 + Math.sin(t * 0.9) * 0.16 + Math.sin(corta(festa / 2.2) * PI) * 0.75, Z);
        b.rotation.set(0, Math.cos(t * 0.16) > 0 ? -0.35 : -0.35, Math.sin(t * 0.9 + 0.8) * 0.05 + Math.sin(corta(festa / 2.2) * PI) * 0.22);
        pinga += dt;
        if (jato > 0 && pinga > 0.03) { pinga = 0; const p = b.localToWorld(v3(0.35, 1.05, 0)); for (let i = 0; i < 2; i++) m.solta('agua', p.clone(), 0.09 + Math.random() * 0.07, v3((Math.random() - 0.5) * 1.5, 4.4 + Math.random() * 1.4, (Math.random() - 0.5) * 0.9), 1.5, 5.4); }
      },
    };
  },
  polvo: (m, espirra) => {
    const { g, cabeca, bracos } = polvo(), Z = -14, LADO = 1.55;
    let [x, mergulha, oi] = [LADO, -1, 0], cores = 0;
    g.scale.setScalar(2.3);
    return {
      id: 'polvo', g, raio: 1.4, alvo: () => g.position.clone().setY(g.position.y + 0.95),
      toca: () => { if (mergulha >= 0) return; mergulha = 0; m.som.fx('pop2', 0.5, 0.8); espirra(g.position.clone().setY(0.1), 9, 1); },
      passo: (dt, t) => {
        let fundo = 0;
        if (mergulha >= 0) { // some na água e volta do outro lado, de outra cor
          const antes = mergulha; mergulha += dt / 2.1; fundo = Math.sin(corta(mergulha) * PI) ** 0.55 * 2.9;
          if (antes < 0.5 && mergulha >= 0.5) { x = -x; cores = (cores + 1) % 4; g.traverse((o) => { const c = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if ((o as THREE.Mesh).isMesh && !o.userData.fixo && c) { const q = (o.userData.cor ??= c.clone()) as THREE.MeshStandardMaterial; q.color.fromArray([[1, 1, 1], [1.7, 1.05, 0.6], [0.6, 1.9, 0.75], [1.7, 1.9, 0.35]][cores]); (o as THREE.Mesh).material = q; } }); }
          if (antes < 0.8 && mergulha >= 0.8) { espirra(v3(x, 0.1, Z), 11, 1.1); m.som.fx('agua1', 0.4, 1.1); }
          if (mergulha >= 1) { mergulha = -1; oi = 2; }
        }
        oi = Math.max(0, oi - dt);
        g.position.set(x, mar.nivel(x, Z) - 0.12 - fundo + Math.sin(t * 1.5) * 0.07, Z);
        g.rotation.z = Math.sin(t * 1.1) * 0.06; cabeca.scale.set(1 + Math.sin(t * 2.2) * 0.02, 1 - Math.sin(t * 2.2) * 0.025, 1);
        bracos.forEach((b, i) => { const l = i < 2 ? -1 : 1; b.rotation.z = l * (0.15 + Math.sin(t * (oi > 0 ? 8 : 2.1) + i * 1.4) * (oi > 0 ? 0.42 : 0.24)); });
      },
    };
  },
  cavalo: (m, espirra) => {
    const g = new THREE.Group(), c = faz(cavalo); g.add(c);
    const Z = -14;
    let [x, salto] = [-0.9, -1];
    c.scale.setScalar(2.2);
    return {
      id: 'cavalo', g, raio: 1.35, alvo: () => c.position.clone().setY(c.position.y + 1.35),
      toca: () => { if (salto >= 0) return; salto = 0; m.som.fx('bolhas', 0.4, 1.1); m.som.sino(880); for (let i = 0; i < 9; i++) m.solta('bolha', c.position.clone().add(v3((Math.random() - 0.5) * 0.6, 0.2, 0.2)), 0.05 + Math.random() * 0.05, v3((Math.random() - 0.5) * 0.7, 0.8 + Math.random(), 0.2), 1.8, -0.2); },
      passo: (dt, t) => {
        let alto = 0;
        if (salto >= 0) { const antes = salto; salto = Math.min(1, salto + dt / 1.3); alto = Math.sin(salto * PI) * 1.7; c.rotation.y = 0.35 + macio(salto) * PI * 4; if (antes < 0.94 && salto >= 0.94) { espirra(v3(x, 0.1, Z), 10, 1); m.som.fx('agua1', 0.4, 1.2); } if (salto >= 1) { salto = -1; c.rotation.y = 0.35; } }
        else { x = -0.9 + Math.sin(t * 0.3) * 0.8; c.rotation.y = 0.35 + Math.sin(t * 0.8) * 0.2; }
        c.position.set(x, mar.nivel(x, Z) - 0.5 + Math.abs(Math.sin(t * 1.6)) * 0.3 + alto, Z); c.rotation.z = Math.sin(t * 1.6) * 0.09;
      },
    };
  },
};

/** Quem está pedindo ajuda lá no mar. */
function naufrago() {
  const g = new THREE.Group();
  peca(g, (o) => {
    o.cor(0xa9713f, 0.9, 'madeira').cubo(1.5, 0.12, 0.5, 0, 0, 0, 0, 0, 0, 0.03).cor(0x7d4f2b, 0.9, 'madeira').cubo(0.1, 0.14, 0.54, -0.5, 0.01, 0, 0, 0, 0, 0.02).cubo(0.1, 0.14, 0.54, 0.5, 0.01, 0, 0, 0, 0, 0.02);
    o.cor(0xf0b04f, 0.85, 'pano').bola(0.26, 0, 0.26, 0, 1, 1.05, 0.85, 0, 0, 0, 20);
    for (let i = 0; i < 13; i++) { const a = i * 0.4833; o.cor(i % 2 ? 0xb5562a : 0xc4652f, 0.9, 'pano').bola(0.14, Math.cos(a) * 0.29, 0.74 + Math.sin(a) * 0.28, -0.05, 1, 1, 0.8, 0, 0, 0, 12); }
    o.cor(0xf2b75c, 0.85, 'pano').bola(0.29, 0, 0.74, 0.02, 1, 0.95, 0.85, 0, 0, 0, 22).cor(0xfff0d2, 0.85).bola(0.12, 0, 0.665, 0.23, 1.15, 0.8, 0.6, 0, 0, 0, 16).cor(0x6d3a22, 0.5).bola(0.04, 0, 0.715, 0.31, 1.3, 0.8, 0.6, 0, 0, 0, 10).cor(0x4a2418, 0.6).bola(0.045, 0, 0.62, 0.29, 0.9, 1.1, 0.4, 0, 0, 0, 12);
    for (const l of [-1, 1]) olho(o, l * 0.11, 0.8, 0.25, 0.052, l);
    o.cor(0xe9d9b6, 0.95, 'pano').torno([[0.31, -0.02], [0.3, 0.08], [0.2, 0.17], [0, 0.2]], 0, 0.9, 0, 20).cor(0x4a7fb5, 0.9, 'pano').aro(0.312, 0.028, 0, 0.91, 0, PI / 2);
  });
  const bracos = [-1, 1].map((l) => peca(g, (o) => { o.cor(0xf0b04f, 0.85, 'pano').barra([0, 0, 0], [l * 0.1, 0.42, 0], 0.07, 0.06).bola(0.08, l * 0.11, 0.46, 0, 1, 1, 1, 0, 0, 0, 12); }, l * 0.22, 0.38, 0.02));
  const aviso = peca(g, (o) => { o.cor(0xffffff, 0.5, 'liso', 0.25).bola(0.3, 0, 0, 0, 1, 1, 0.35, 0, 0, 0, 24).cor(0xe5533d, 0.45, 'liso', 0.25).barra([0, 0.16, 0.12], [0, -0.03, 0.12], 0.05, 0.034).bola(0.045, 0, -0.14, 0.11, 1, 1, 0.7, 0, 0, 0, 12); }, 0, 1.75, 0);
  return { g, bracos, aviso };
}

export class Bichos {
  readonly grupo = new THREE.Group();
  aqui: Visita[] = [];
  private jonas: ReturnType<typeof naufrago> | null = null;
  private falou = 0;
  private desde = 0;
  private chamou = false;
  private espirra = (p: THREE.Vector3, n: number, f = 1): void => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, k = f * (0.5 + Math.random() * 0.8); this.m.solta('agua', p.clone(), (0.025 + Math.random() * 0.035) * (0.7 + f * 0.4), v3(Math.cos(a) * 0.8 * k, (1.2 + Math.random() * 1.2) * k, Math.sin(a) * 0.5 * k), 0.8 + f * 0.2, 5); } };
  constructor(private m: Mesa, private resgata: () => void) { this.grupo.name = 'bichos'; }
  /** Chegou na praia. `quem` escolhe (os testes usam); sem nada, sai um da areia e um do mar, sem repetir. */
  chega(quem?: BichoMar[], jonas = this.pedeAjuda()): void {
    this.sai();
    const l = quem ?? [saco('praia_areia', DA_AREIA), saco('praia_mar', DO_MAR)];
    this.aqui = l.map((id) => NASCE[id](this.m, this.espirra));
    for (const a of this.aqui) this.grupo.add(a.g);
    if (jonas) { this.jonas = naufrago(); this.jonas.g.scale.setScalar(1.5); this.grupo.add(this.jonas.g); }
    this.falou = 0; this.desde = 0; this.chamou = false;
  }
  /** Uma vez por dia, no máximo: quase sempre até a primeira vez, e de vez em quando depois. */
  private pedeAjuda(): boolean { return !this.m.fezHoje('praia_salva') && Math.random() < (this.m.conhece('jonas') ? 0.3 : 0.6); }
  sai(): void {
    for (const o of [...this.grupo.children]) { o.removeFromParent(); o.traverse((x) => { const q = x as THREE.Mesh; q.geometry?.dispose(); (x.userData.cor as THREE.Material | undefined)?.dispose(); }); }
    this.aqui = []; this.jonas = null;
  }
  get temJonas(): boolean { return !!this.jonas; }
  onde(id: BichoMar | 'jonas'): THREE.Vector3 | null { return id === 'jonas' ? this.jonas?.g.position.clone().setY(1.1) ?? null : this.aqui.find((a) => a.id === id)?.alvo() ?? null; }
  /** O toque era em algum deles? */
  toca(raio: THREE.Ray): boolean {
    if (!this.grupo.visible) return false;
    if (this.jonas && raio.distanceToPoint(this.onde('jonas')!) < 1.5) { this.resgata(); return true; }
    const a = this.aqui.map((x) => ({ x, d: raio.distanceToPoint(x.alvo()) / x.raio })).filter((x) => x.d < 1).sort((p, q) => p.d - q.d)[0]?.x;
    if (!a) return false;
    a.toca();
    this.m.alegra(0.8);
    // a curiosidade vem uma vez por visita; o segundo bicho lembra que a gente só olha
    const novo = this.m.umaVez(`mar_${a.id}`);
    if (novo) this.m.tesouro(1, 1);
    if (!(this.falou & (a === this.aqui[0] ? 1 : 2))) { this.falou |= a === this.aqui[0] ? 1 : 2; void this.m.fala(`mar_${a.id}`); }
    else if (!(this.falou & 4)) { this.falou |= 4; void this.m.fala('mar_olhar'); }
    return true;
  }
  passo(dt: number, t: number, livre: boolean): void {
    if (this.grupo.visible !== livre) this.grupo.visible = livre;
    if (!livre) return;
    for (const a of this.aqui) a.passo(dt, t);
    const j = this.jonas;
    if (!j) return;
    this.desde += dt;
    const [x, z] = [1.35 + Math.sin(t * 0.4) * 0.3, -13];
    j.g.position.set(x, mar.nivel(x, z) + 0.06, z); j.g.rotation.set(0, -0.15 + Math.sin(t * 0.7) * 0.12, Math.sin(t * 1.3) * 0.09);
    j.bracos.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (0.1 + Math.sin(t * 8 + i * 1.5) * 0.45); });
    j.aviso.scale.setScalar(1 + Math.sin(t * 5) * 0.1); j.aviso.position.y = 1.75 + Math.abs(Math.sin(t * 2.5)) * 0.12;
    if (!this.chamou && this.desde > 4.2) { this.chamou = true; void this.m.fala('salva_socorro'); }
  }
}
/** Os retratos (figurinha do álbum). */
export const jonasNoMar = (): THREE.Group => { const j = naufrago(); j.aviso.visible = false; j.bracos.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.35; }); return j.g; };
