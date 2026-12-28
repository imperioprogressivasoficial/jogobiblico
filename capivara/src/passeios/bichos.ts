/** Os bichos grandes dos passeios: mansos, gordinhos e de quatro patas. Todos olham para a frente (z+). */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { nasceBicho, olho, quatro, type Corpo } from '../soltos/especies';

export type Manso = 'vaca' | 'porco' | 'cavalo' | 'galinha' | 'pato' | 'elefante' | 'girafa' | 'ovelhinha';
const { sin, PI } = Math;
/** Quanto cresce, da medida de cachorrinho para a do palco. */
const T: Record<Manso, number> = { vaca: 2.35, porco: 2.0, cavalo: 2.3, galinha: 1.75, pato: 1.75, elefante: 2.5, girafa: 2.1, ovelhinha: 1.9 };
const orelhas = (o: Obra, cor: number, dentro: number, x: number, y: number, r: number, cai: number): void => { for (const l of [-1, 1]) o.cor(cor, 0.95).bola(r, x * l, y, -0.01, 1.5, 0.75, 0.45, 0, 0, -cai * l, 12).cor(dentro, 0.9).bola(r * 0.68, x * l, y - 0.002, 0.012, 1.45, 0.65, 0.4, 0, 0, -cai * l, 10); };
const FAZ: Record<Manso, () => Corpo> = {
  vaca: () => {
    const c = quatro(0xfaf5ec, 0xffffff, { corpo: [0.155, 0.15, 0.225], pata: 0.15, cabeca: 0.13, alto: 0.12, frente: 0.23 }, (o) => {
      o.cor(0xfaf5ec, 0.95).bola(0.115, 0, 0.02, 0, 1, 1.02, 0.95, 0, 0, 0, 20).cor(0x5a4238, 0.95).bola(0.06, -0.062, 0.055, 0.055, 1, 1.2, 0.9, 0, 0, 0.3, 14);
      o.cor(0xf3b8ac, 0.8).bola(0.078, 0, -0.045, 0.085, 1.12, 0.78, 0.75, 0, 0, 0, 16).cor(0xb8736a, 0.7); for (const l of [-1, 1]) o.bola(0.011, 0.028 * l, -0.035, 0.14, 1, 1.2, 0.6, 0, 0, 0, 8);
      olho(o, -0.052, 0.035, 0.092, 0.021); olho(o, 0.052, 0.035, 0.092, 0.021); orelhas(o, 0x5a4238, 0xf3b8ac, 0.125, 0.05, 0.036, 0.3);
      o.cor(0xe8d6b0, 0.7); for (const l of [-1, 1]) o.fio([[0.045 * l, 0.115, 0], [0.075 * l, 0.15, 0.005], [0.07 * l, 0.182, 0.012]], 0.014, 8);
    }, (o) => o.cor(0xfaf5ec, 0.95).fio([[0, 0, 0], [0, -0.04, -0.06], [0, -0.14, -0.07]], 0.012, 8).cor(0x5a4238, 0.98).bola(0.028, 0, -0.16, -0.07, 1, 1.4, 1, 0, 0, 0, 8));
    manchas(c.corpo, 0x5a4238, [[-0.12, 0.05, 0.05, 0.075, 1.1], [0.11, 0.07, -0.07, 0.085, 1.2], [-0.09, 0.04, -0.14, 0.055, 1], [0.12, -0.02, 0.1, 0.05, 1]]);
    return c;
  },
  porco: () => quatro(0xf4b4b4, 0xf9cbc8, { corpo: [0.15, 0.14, 0.2], pata: 0.075, cabeca: 0.13, alto: 0.06, frente: 0.19 }, (o) => {
    o.cor(0xf4b4b4, 0.9).bola(0.118, 0, 0, 0, 1.04, 0.98, 0.95, 0, 0, 0, 20).cor(0xec9797, 0.75).tubo(0.05, 0.055, 0.05, 0, -0.02, 0.092, PI / 2, 0, 0, 18).cor(0xa85f62, 0.7); for (const l of [-1, 1]) o.bola(0.012, 0.018 * l, -0.02, 0.142, 1, 1.4, 0.5, 0, 0, 0, 8);
    olho(o, -0.053, 0.035, 0.092, 0.02); olho(o, 0.053, 0.035, 0.092, 0.02);
    for (const l of [-1, 1]) o.cor(0xec9797, 0.9).bola(0.042, 0.07 * l, 0.098, 0.012, 0.8, 1.05, 0.4, 0.5, 0, -0.4 * l, 12);
  }, (o) => o.cor(0xec9797, 0.8).fio([[0, 0, 0], [0.03, 0.02, -0.03], [0, 0.045, -0.05], [-0.028, 0.02, -0.06], [0.01, -0.005, -0.075]], 0.011, 18)),
  cavalo: () => quatro(0xb87a48, 0xcf9560, { corpo: [0.13, 0.135, 0.225], pata: 0.2, cabeca: 0.12, alto: 0.2, frente: 0.2 }, (o) => {
    o.cor(0xb87a48, 0.95).bola(0.09, 0, -0.1, -0.05, 0.85, 1.5, 0.9, 0.45, 0, 0, 16).bola(0.1, 0, 0.01, 0, 0.9, 1.02, 1.02, 0, 0, 0, 18).bola(0.075, 0, -0.045, 0.095, 0.9, 0.92, 1.2, 0.35, 0, 0, 16).cor(0xf2dcc0, 0.9).bola(0.05, 0, -0.07, 0.145, 1.05, 0.9, 0.8, 0, 0, 0, 12).bola(0.026, 0, 0.04, 0.09, 0.7, 1.5, 0.5, 0.2, 0, 0, 10);
    o.cor(0x7a4a34, 0.7); for (const l of [-1, 1]) o.bola(0.009, 0.022 * l, -0.06, 0.182, 1, 1.2, 0.6, 0, 0, 0, 8);
    olho(o, -0.06, 0.02, 0.075, 0.02); olho(o, 0.06, 0.02, 0.075, 0.02);
    for (const l of [-1, 1]) o.cor(0xb87a48, 0.95).bola(0.028, 0.05 * l, 0.115, -0.01, 0.65, 1.6, 0.5, 0, 0, -0.18 * l, 10);
    for (let i = 0; i < 7; i++) o.cor(0x5a3524, 0.98).varia(0.1).bola(0.042, sin(i * 2) * 0.008, 0.115 - i * 0.042, 0.03 - i * 0.03 - (i === 0 ? -0.02 : 0), 0.7, 1.05, 0.9, 0, 0, 0, 10);
  }, (o) => { for (let i = 0; i < 5; i++) o.cor(0x5a3524, 0.98).varia(0.1).bola(0.045 - i * 0.003, 0, -0.01 - i * 0.05, -0.03 - i * 0.012 + (i > 2 ? 0.02 : 0), 0.8, 1.2, 0.8, 0, 0, 0, 10); }),
  elefante: () => quatro(0x9fb0c2, 0xb3c2d0, { corpo: [0.17, 0.165, 0.22], pata: 0.12, cabeca: 0.15, alto: 0.11, frente: 0.2 }, (o) => {
    o.cor(0x9fb0c2, 0.92).bola(0.135, 0, 0, 0, 1, 0.98, 0.95, 0, 0, 0, 20); olho(o, -0.058, 0.02, 0.112, 0.02); olho(o, 0.058, 0.02, 0.112, 0.02);
    for (const l of [-1, 1]) o.cor(0x8fa1b4, 0.92).bola(0.115, 0.185 * l, 0.015, -0.03, 0.95, 1.15, 0.28, 0, -0.35 * l, 0, 18).cor(0xe9b7b5, 0.85).bola(0.085, 0.185 * l, 0.01, -0.008, 0.9, 1.12, 0.24, 0, -0.35 * l, 0, 14);
    o.cor(0x9fb0c2, 0.92).fio([[0, -0.03, 0.11], [0, -0.09, 0.17], [0, -0.165, 0.175], [0, -0.21, 0.2], [0, -0.21, 0.245]], 0.034, 18).cor(0x8497ab, 0.9); for (let i = 0; i < 3; i++) o.aro(0.034, 0.006, 0, -0.1 - i * 0.034, 0.172 + i * 0.003, PI / 2 + 0.15, 0, 0, PI * 2, 14);
  }, (o) => o.cor(0x8fa1b4, 0.95).fio([[0, 0, 0], [0, -0.05, -0.04], [0, -0.12, -0.045]], 0.012, 8).bola(0.02, 0, -0.13, -0.045, 1, 1.3, 1, 0, 0, 0, 8)),
  girafa: () => {
    const c = quatro(0xf2c25c, 0xf9dc94, { corpo: [0.115, 0.12, 0.185], pata: 0.22, cabeca: 0.1, alto: 0.44, frente: 0.19 }, (o) => {
      o.cor(0xf2c25c, 0.95).barra([0, -0.4, -0.09], [0, -0.04, -0.005], 0.062, 0.046, 14).bola(0.078, 0, 0, 0, 0.95, 1, 1, 0, 0, 0, 18).cor(0xf9e2b0, 0.9).bola(0.055, 0, -0.03, 0.075, 1.1, 0.82, 1, 0, 0, 0, 14).cor(0xa06a3a, 0.7); for (const l of [-1, 1]) o.bola(0.008, 0.02 * l, -0.018, 0.126, 1, 1.2, 0.6, 0, 0, 0, 7);
      olho(o, -0.046, 0.018, 0.058, 0.018); olho(o, 0.046, 0.018, 0.058, 0.018); orelhas(o, 0xf2c25c, 0xf3b8ac, 0.085, 0.04, 0.024, 0.1);
      for (const l of [-1, 1]) o.cor(0xb8793f, 0.9).barra([0.026 * l, 0.06, -0.01], [0.032 * l, 0.125, -0.012], 0.009).bola(0.018, 0.032 * l, 0.13, -0.012, 1, 1, 1, 0, 0, 0, 10);
      for (const [x, y, z] of [[0.052, -0.12, -0.02], [-0.054, -0.17, -0.03], [0.055, -0.24, -0.045], [-0.056, -0.3, -0.06], [0.03, -0.17, 0.028], [-0.025, -0.24, 0.01]] as const) o.cor(0xb8793f, 0.95).bola(0.024, x, y, z, 0.6, 1.1, 0.9, 0, 0, 0, 8);
    }, (o) => o.cor(0xf2c25c, 0.95).fio([[0, 0, 0], [0, -0.05, -0.05], [0, -0.15, -0.055]], 0.01, 8).cor(0x8a5630, 0.98).bola(0.02, 0, -0.165, -0.055, 1, 1.4, 1, 0, 0, 0, 8));
    manchas(c.corpo, 0xb8793f, [[-0.09, 0.05, 0.08, 0.042, 1], [0.095, 0.03, 0.02, 0.048, 1], [-0.1, 0.02, -0.05, 0.045, 1.1], [0.085, 0.06, -0.09, 0.04, 1], [0.02, 0.105, -0.02, 0.045, 1], [-0.03, 0.095, 0.07, 0.035, 1]]);
    return c;
  },
  ovelhinha: () => {
    const c = quatro(0xfaf4e8, 0xffffff, { corpo: [0.135, 0.13, 0.17], pata: 0.1, cabeca: 0.1, alto: 0.09, frente: 0.17 }, (o) => {
      o.cor(0x6a5148, 0.92).bola(0.08, 0, 0, 0.01, 0.95, 1.08, 1, 0, 0, 0, 18).cor(0xfaf4e8, 1); for (const [x, y, z] of [[0, 0.085, -0.01], [-0.045, 0.07, -0.01], [0.045, 0.07, -0.01], [0, 0.09, 0.035]] as const) o.bola(0.042, x, y, z, 1, 0.9, 1, 0, 0, 0, 10);
      for (const l of [-1, 1]) o.cor(0xffffff, 0.3).bola(0.021, 0.035 * l, 0.015, 0.078, 1, 1.05, 0.6, 0, 0, 0, 12).cor(0x241c1a, 0.15).bola(0.013, 0.034 * l, 0.014, 0.09, 1, 1.05, 0.5, 0, 0, 0, 8); orelhas(o, 0x6a5148, 0xd99c90, 0.09, 0.03, 0.026, 0.45);
    }, (o) => o.cor(0xfaf4e8, 1).bola(0.045, 0, 0, -0.02, 1, 1, 1, 0, 0, 0, 10));
    manchas(c.corpo, 0xfaf4e8, Array.from({ length: 22 }, (_, i) => { const y = (i + 0.5) / 22, w = i * 2.4, r = Math.sqrt(1 - (y * 2 - 1) ** 2 * 0.8); return [Math.cos(w) * r * 0.105, (y - 0.42) * 0.19, sin(w) * r * 0.14, 0.058, 1]; }), 1);
    return c;
  },
  galinha: () => nasceBicho('galinha'), pato: () => nasceBicho('pato'),
};
function manchas(pai: THREE.Object3D, cor: number, l: number[][], redonda = 0.42): void { const o = new Obra(); for (const [x, y, z, r, e] of l) { const n = Math.hypot(x, y, z * 0.7) || 1; o.cor(cor, 0.97).bola(r, x, y, z, redonda + (1 - redonda) * (1 - Math.abs(x) / n), e, 1, 0, 0, 0, 12); } pai.add(o.fecha()); }

export interface Bichao { g: THREE.Group; c: Corpo; id: Manso; /** Mastiga por uns segundos. */ come(seg?: number): void; pula(): void; passo(dt: number): void; alto: number }
/** Um bicho vivo: respira, abana o rabo e mastiga. */
export function manso(id: Manso): Bichao {
  const c = FAZ[id](), g = new THREE.Group(); g.add(c.g); c.g.scale.multiplyScalar(T[id]); g.traverse((o) => { o.castShadow = true; });
  let t = Math.random() * 9, mast = 0, salto = 9; const y0 = c.cabeca!.position.y, bico = id === 'galinha' || id === 'pato';
  return {
    g, c, id, alto: { vaca: 0.95, porco: 0.66, cavalo: 1.2, galinha: 0.62, pato: 0.6, elefante: 0.98, girafa: 1.75, ovelhinha: 0.7 }[id],
    come(seg = 2) { mast = seg; }, pula() { salto = 0; },
    passo(dt) {
      t += dt; mast = Math.max(0, mast - dt); salto += dt;
      c.corpo.scale.setScalar(1 + sin(t * 2.1) * 0.012); if (c.rabo) c.rabo.rotation.z = sin(t * 2.6) * (sin(t * 0.5) > 0 ? 0.45 : 0.12);
      const m = Math.min(1, mast * 3), h = c.cabeca!; h.rotation.x = (bico ? Math.max(0, sin(t * 9)) * 0.9 : 0.32 + sin(t * 8.5) * 0.07) * m + sin(t * 0.9) * 0.04; h.rotation.y = sin(t * 0.63) * 0.22 * (1 - m); h.position.y = y0 - (bico ? 0.03 : 0.045) * m;
      const s = Math.min(1, salto / 0.75); g.userData.y = Math.abs(sin(s * PI * 2)) * 0.16 * (1 - s); c.g.position.y = g.userData.y; for (const a of c.asas) a.rotation.z = Math.sign(a.position.x) * sin(t * 30) * 0.5 * (1 - s);
    },
  };
}
