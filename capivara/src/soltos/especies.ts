/** Os bichos soltos do mundo: o caramelo, o gato, a galinha com os pintinhos, o bem-te-vi, o tatu-bola... Peças leves, com as patas e as asas separadas para mexer. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { gaivota, siri } from '../praia/bichos';

export type Especie = 'caramelo' | 'gato' | 'galinha' | 'passaro' | 'borboleta' | 'pato' | 'sapo' | 'tatu' | 'esquilo' | 'jabuti' | 'gaivota' | 'siri' | 'beija';
/** `patas`: balançam em par. `asas`: batem. `rabo`: abana. `bola`: a forma enrolada do tatu. */
export interface Corpo { g: THREE.Group; corpo: THREE.Object3D; cabeca?: THREE.Object3D; patas: THREE.Object3D[]; asas: THREE.Object3D[]; rabo?: THREE.Object3D; bola?: THREE.Object3D; /** Pálpebras: só aparecem quando ele dorme. */ sono?: THREE.Object3D }
const M = Math.PI;
/** Na cidade eles aparecem pequenininhos: menos lados em cada bolinha. */
let detalhe = 1;
const peca = (pai: THREE.Object3D, f: (o: Obra) => void, x = 0, y = 0, z = 0): THREE.Group => { const o = new Obra(); o.poupa *= detalhe; f(o); const g = o.fecha(); g.position.set(x, y, z); pai.add(g); return g; };
export const olho = (o: Obra, x: number, y: number, z: number, r: number) => { o.cor(0x241c1a, 0.15).bola(r, x, y, z, 1, 1.1, 0.6, 0, 0, 0, 10).cor(0xffffff, 0.2).bola(r * 0.34, x + r * 0.25, y + r * 0.4, z + r * 0.45, 1, 1, 0.6, 0, 0, 0, 6); };
/** Olhinhos fechados por cima dos abertos. */
function fecha(c: Corpo, cor: number, x: number, y: number, z: number, r: number): Corpo { c.sono = peca(c.cabeca!, (o) => { for (const l of [-1, 1]) o.cor(cor, 0.95).bola(r * 1.3, x * l, y, z, 1, 1.1, 0.75, 0, 0, 0, 12).cor(0x3b2a22, 0.6).fio([[x * l - r, y, z + r * 0.8], [x * l, y - r * 0.55, z + r * 1.05], [x * l + r, y, z + r * 0.8]], r * 0.16, 8); }); c.sono.visible = false; return c; }
/** Bicho de quatro patas, virado para a frente (+z). */
export function quatro(c: number, claro: number, t: { corpo: [number, number, number]; pata: number; cabeca: number; alto: number; frente: number }, rosto: (o: Obra) => void, rabo: (o: Obra) => void): Corpo {
  const g = new THREE.Group(), [w, h, d] = t.corpo;
  const corpo = peca(g, (o) => { o.cor(c, 0.95).bola(1, 0, 0, 0, w, h, d, 0, 0, 0, 20).cor(claro, 0.95).bola(1, 0, -h * 0.28, d * 0.1, w * 0.86, h * 0.78, d * 0.88, 0, 0, 0, 16); }, 0, t.pata + h * 0.72);
  const cabeca = peca(corpo, rosto, 0, t.alto, t.frente);
  const r = peca(corpo, rabo, 0, h * 0.4, -d * 0.86);
  // cada perna gira no próprio quadril; a ordem deixa as diagonais juntas (0 e 2, 1 e 3)
  const q = t.pata + h * 0.45, patas = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, z]) => peca(g, (o) => o.cor(c, 0.95).barra([0, 0, 0], [0, -q + 0.035, 0], w * 0.36, w * 0.27, 9).bola(w * 0.36, 0, 0, 0, 1, 1, 1, 0, 0, 0, 10).cor(claro, 0.95).bola(w * 0.33, 0, -q + 0.035, 0.015, 1, 0.55, 1.25, 0, 0, 0, 10), x * w * 0.58, q, z * d * 0.58));
  return { g, corpo, cabeca, patas, asas: [], rabo: r };
}
/** Bicho de penas. */
function pena(c: number, barriga: number, bico: number, t: number, extra: (o: Obra) => void, asa = c): Corpo {
  const g = new THREE.Group();
  const corpo = peca(g, (o) => o.cor(c, 0.9).bola(0.15, 0, 0, -0.02, 0.92, 0.94, 1.25, -0.2, 0, 0, 18).bola(0.06, 0, 0.05, -0.2, 0.9, 0.5, 1.6, 0.45, 0, 0, 12).cor(barriga, 0.9).bola(0.128, 0, -0.02, 0.03, 0.92, 0.94, 1.12, -0.2, 0, 0, 16), 0, 0.2);
  const cabeca = peca(corpo, (o) => { o.cor(c, 0.9).bola(0.095, 0, 0, 0, 1, 1, 1, 0, 0, 0, 18).cor(bico, 0.5).tubo(0.002, 0.032, 0.09, 0, -0.012, 0.075, M / 2, 0, 0, 10); olho(o, -0.05, 0.02, 0.075, 0.02); olho(o, 0.05, 0.02, 0.075, 0.02); extra(o); }, 0, 0.19, 0.1);
  const asas = [-1, 1].map((l) => peca(corpo, (o) => o.cor(asa, 0.9).bola(0.11, 0.05 * l, -0.02, -0.05, 0.55, 0.75, 1.25, 0, 0, 0, 14), 0.1 * l, 0.04, 0));
  const patas = [-1, 1].map((l) => peca(g, (o) => o.cor(bico, 0.6).barra([0, 0, 0], [0, -0.075, 0.005], 0.011, 0.011, 6).bola(0.028, 0, -0.078, 0.018, 1, 0.35, 1.5, 0, 0, 0, 8), 0.05 * l, 0.085, 0));
  g.scale.setScalar(t);
  const fora = new THREE.Group(); fora.add(g);
  return { g: fora, corpo, cabeca, patas, asas };
}
const FAZ: Record<Especie, () => Corpo> = {
  caramelo: () => fecha(quatro(0xc98a45, 0xe6bd84, { corpo: [0.13, 0.135, 0.22], pata: 0.16, cabeca: 0.13, alto: 0.16, frente: 0.2 }, (o) => {
    o.cor(0xc98a45, 0.95).bola(0.125, 0, 0, 0, 1, 0.96, 0.98, 0, 0, 0, 20).cor(0xe6bd84, 0.95).bola(0.068, 0, -0.035, 0.1, 1, 0.8, 1.15, 0, 0, 0, 14).cor(0x3b2a22, 0.35).bola(0.026, 0, -0.008, 0.172, 1.25, 0.85, 0.8, 0, 0, 0, 10).cor(0xe58a86, 0.6).bola(0.024, 0, -0.092, 0.135, 1, 1.2, 0.5, 0, 0, 0, 8);
    olho(o, -0.05, 0.03, 0.105, 0.021); olho(o, 0.05, 0.03, 0.105, 0.021);
    for (const l of [-1, 1]) o.cor(0xa56c33, 0.95).bola(0.055, 0.105 * l, 0.055, -0.01, 0.55, 1.25, 0.95, 0, 0, 0.5 * l, 12);
    o.cor(0xd9534a, 0.8, 'pano').aro(0.1, 0.018, 0, -0.105, -0.03, M / 2 - 0.4, 0, 0, M * 2, 20).cor(0xf0c04a, 0.35).bola(0.024, 0, -0.14, 0.07);
  }, (o) => o.cor(0xc98a45, 0.95).fio([[0, 0, 0], [0, 0.09, -0.06], [0, 0.17, -0.03]], 0.026, 10).bola(0.03, 0, 0.175, -0.025)), 0xc98a45, 0.05, 0.03, 0.105, 0.021),
  gato: () => quatro(0xe0a05a, 0xfbeedb, { corpo: [0.105, 0.11, 0.19], pata: 0.13, cabeca: 0.11, alto: 0.13, frente: 0.17 }, (o) => {
    o.cor(0xe0a05a, 0.95).bola(0.115, 0, 0, 0, 1.06, 0.92, 0.92, 0, 0, 0, 20).cor(0xfbeedb, 0.95).bola(0.05, 0, -0.035, 0.088, 1.25, 0.75, 0.8, 0, 0, 0, 12).cor(0xe58a86, 0.5).bola(0.014, 0, -0.012, 0.127, 1.3, 0.9, 0.7, 0, 0, 0, 8);
    olho(o, -0.047, 0.018, 0.094, 0.022); olho(o, 0.047, 0.018, 0.094, 0.022);
    for (const l of [-1, 1]) { o.cor(0xe0a05a, 0.95).tubo(0.002, 0.045, 0.085, 0.065 * l, 0.07, 0, 0, 0, -0.25 * l, 10).cor(0xf3b9ab, 0.9).tubo(0.002, 0.026, 0.055, 0.064 * l, 0.075, 0.016, 0, 0, -0.25 * l, 8); }
    for (const x of [-0.035, 0, 0.035]) o.cor(0xb97a38, 0.95).bola(0.012, x, 0.088, 0.045, 0.8, 0.6, 2.4, 0, 0, 0, 8);
  }, (o) => o.cor(0xe0a05a, 0.95).fio([[0, 0, 0], [0, 0.05, -0.1], [0, 0.18, -0.13], [0.03, 0.26, -0.09]], 0.022, 14).cor(0xfbeedb, 0.95).bola(0.027, 0.03, 0.265, -0.088)),
  esquilo: () => quatro(0xb9713e, 0xf6e2c6, { corpo: [0.075, 0.085, 0.12], pata: 0.075, cabeca: 0.08, alto: 0.1, frente: 0.1 }, (o) => {
    o.cor(0xb9713e, 0.95).bola(0.078, 0, 0, 0, 1, 0.95, 1, 0, 0, 0, 16).cor(0xf6e2c6, 0.95).bola(0.038, 0, -0.025, 0.06, 1.2, 0.8, 0.9, 0, 0, 0, 10).cor(0x3b2a22, 0.4).bola(0.011, 0, -0.008, 0.095);
    olho(o, -0.036, 0.015, 0.064, 0.017); olho(o, 0.036, 0.015, 0.064, 0.017);
    for (const l of [-1, 1]) o.cor(0xb9713e, 0.95).bola(0.024, 0.045 * l, 0.075, 0, 0.7, 1.4, 0.6, 0, 0, -0.2 * l, 8);
  }, (o) => { for (const [y, z, r] of [[0.02, -0.045, 0.05], [0.075, -0.085, 0.07], [0.14, -0.1, 0.084], [0.205, -0.085, 0.086], [0.26, -0.045, 0.072], [0.285, 0.0, 0.05]]) o.cor(0xc9854f, 0.98).bola(r, 0, y, z, 0.85, 1, 1, 0, 0, 0, 12); }),
  tatu: () => {
    const c = quatro(0xb08a6a, 0xe5cba9, { corpo: [0.125, 0.12, 0.19], pata: 0.07, cabeca: 0.08, alto: 0.0, frente: 0.19 }, (o) => {
      o.cor(0xc79f7c, 0.9).bola(0.068, 0, 0, 0, 0.9, 0.85, 1.35, 0.2, 0, 0, 16).bola(0.032, 0, -0.025, 0.09, 0.8, 0.7, 1.2, 0.2, 0, 0, 10).cor(0x3b2a22, 0.4).bola(0.013, 0, -0.03, 0.127);
      olho(o, -0.038, 0.018, 0.052, 0.014); olho(o, 0.038, 0.018, 0.052, 0.014);
      for (const l of [-1, 1]) o.cor(0xb08a6a, 0.9).bola(0.03, 0.042 * l, 0.068, -0.025, 0.6, 1.4, 0.5, 0, 0, -0.2 * l, 8);
    }, (o) => o.cor(0xc79f7c, 0.9).fio([[0, 0, 0], [0, -0.03, -0.09], [0, -0.05, -0.17]], 0.018, 8));
    peca(c.corpo, (o) => { for (let i = 0; i < 6; i++) { const z = -0.13 + i * 0.052, r = Math.sqrt(Math.max(0.05, 1 - (z / 0.2) ** 2)); o.cor(i % 2 ? 0x9b7758 : 0xb9957a, 0.8).aro(0.122 * r, 0.026, 0, 0.012, z, 0, 0, 0, M, 18, 1.05, 1, 1); } });
    c.bola = peca(c.g, (o) => { o.cor(0xb08a6a, 0.85).bola(0.15, 0, 0, 0, 1, 1, 1, 0, 0, 0, 20); for (let i = 0; i < 4; i++) { const x = -0.09 + i * 0.06; o.cor(0x9b7758, 0.85).aro(Math.sqrt(0.0225 - x * x) + 0.004, 0.012, x, 0, 0, 0, M / 2, 0, M * 2, 24); } }, 0, 0.15);
    c.bola.visible = false; return c;
  },
  galinha: () => pena(0xfaf3e6, 0xffffff, 0xf0a63c, 1.05, (o) => { for (const [z, r] of [[0.045, 0.026], [0.01, 0.032], [-0.028, 0.026]]) o.cor(0xd9453c, 0.7).bola(r, 0, 0.1, z, 0.55, 1.1, 1, 0, 0, 0, 8); o.bola(0.022, 0, -0.055, 0.085, 0.7, 1.4, 0.7, 0, 0, 0, 8); }, 0xeadfc9),
  passaro: () => pena(0x8a6a48, 0xf6d04a, 0x3b332e, 0.72, (o) => { o.cor(0xfffaf0, 0.9).aro(0.083, 0.017, 0, 0.042, 0.01, M / 2 - 0.25, 0, 0, M * 2, 18).cor(0x3b332e, 0.9).aro(0.09, 0.016, 0, 0.012, 0.004, M / 2 - 0.12, 0, 0, M * 2, 18).cor(0xf6d04a, 0.9).bola(0.03, 0, 0.09, 0, 0.8, 0.6, 1.3); }, 0x7a5c3e),
  pato: () => fecha(pena(0xffffff, 0xffffff, 0xf2a03a, 1.1, (o) => o.cor(0xf2a03a, 0.5).bola(0.042, 0, -0.02, 0.105, 1.15, 0.4, 1.2, 0, 0, 0, 12), 0xf1ece2), 0xffffff, 0.05, 0.02, 0.075, 0.02),
  beija: () => { const c = pena(0x3f9d6e, 0xe9f5ea, 0x3b332e, 0.52, (o) => o.cor(0x3b332e, 0.5).barra([0, -0.012, 0.08], [0, -0.03, 0.28], 0.011, 0.005, 6).cor(0x2f7fa8, 0.4).bola(0.06, 0, -0.055, 0.045, 1.05, 0.7, 0.9, 0, 0, 0, 12), 0x58b58a); c.patas.forEach((p) => { p.visible = false; }); return c; },
  sapo: () => {
    const g = new THREE.Group();
    const corpo = peca(g, (o) => {
      o.cor(0x6fae4a, 0.45).bola(0.12, 0, 0, -0.01, 1.08, 0.78, 1.08, 0, 0, 0, 20).bola(0.1, 0, 0.055, 0.055, 1.15, 0.72, 0.9, 0, 0, 0, 18).cor(0xeaf2c0, 0.6).bola(0.1, 0, -0.022, 0.035, 1.05, 0.72, 0.98, 0, 0, 0, 16);
      for (const l of [-1, 1]) { o.cor(0x6fae4a, 0.45).bola(0.04, 0.062 * l, 0.125, 0.06, 1, 1, 1, 0, 0, 0, 12); olho(o, 0.066 * l, 0.13, 0.088, 0.025); o.cor(0x5f9b3e, 0.5).bola(0.06, 0.11 * l, -0.045, -0.04, 0.75, 0.7, 1.35, 0, 0.3 * l, 0, 12).bola(0.03, 0.09 * l, -0.075, 0.09, 1.1, 0.5, 1.4, 0, 0, 0, 8); }
      o.cor(0x3f6a2a, 0.6).fio([[-0.065, 0.038, 0.13], [0, 0.026, 0.147], [0.065, 0.038, 0.13]], 0.006, 10);
    }, 0, 0.09);
    return { g, corpo, patas: [], asas: [] };
  },
  jabuti: () => {
    const c = quatro(0x8b8a55, 0xb9b57c, { corpo: [0.12, 0.09, 0.15], pata: 0.065, cabeca: 0.06, alto: 0.02, frente: 0.17 }, (o) => { o.cor(0xa6a565, 0.85).bola(0.052, 0, 0.012, 0.02, 1, 0.95, 1.15, 0, 0, 0, 14).bola(0.032, 0, -0.012, -0.03, 1, 0.9, 1.6); olho(o, -0.03, 0.028, 0.055, 0.013); olho(o, 0.03, 0.028, 0.055, 0.013); }, (o) => o.cor(0xa6a565, 0.85).bola(0.018, 0, -0.03, -0.01, 0.8, 0.8, 1.6));
    peca(c.corpo, (o) => { o.cor(0x7a5434, 0.75).bola(0.165, 0, 0.02, 0, 0.92, 0.82, 1.06, 0, 0, 0, 22).cor(0x5f3f27, 0.8).aro(0.15, 0.02, 0, 0.0, 0, M / 2, 0, 0, M * 2, 26, 1, 1.13, 1); for (const [x, z] of [[0, 0], [-0.075, 0.055], [0.075, 0.055], [-0.075, -0.06], [0.075, -0.06], [0, 0.105], [0, -0.11]]) o.cor(0xd3a052, 0.75).bola(0.032, x, 0.155 - (x * x + z * z) * 5.2, z, 1, 0.35, 1, 0, 0, 0, 8); });
    return c;
  },
  borboleta: () => {
    const g = new THREE.Group(), corpo = peca(g, (o) => { o.cor(0x4a372c, 0.8).capsula(0.014, 0.09, 0, 0, 0, M / 2); for (const l of [-1, 1]) o.fio([[0, 0.01, 0.055], [0.02 * l, 0.045, 0.085]], 0.004, 5).bola(0.008, 0.02 * l, 0.047, 0.087); });
    const cor = [[0xf0924a, 0xffd889], [0x6aa9d8, 0xd6ecfa], [0xd987a8, 0xfbdde8]][Math.floor(Math.random() * 3)];
    const asas = [-1, 1].map((l) => peca(corpo, (o) => o.cor(cor[0], 0.7).bola(0.075, 0.075 * l, 0, 0.035, 1.1, 0.06, 0.85, 0, -0.5 * l, 0, 14).bola(0.055, 0.06 * l, 0, -0.045, 1, 0.06, 1, 0, 0.5 * l, 0, 12).cor(cor[1], 0.7).bola(0.034, 0.085 * l, 0.003, 0.038, 1, 0.09, 0.8, 0, -0.5 * l, 0, 10)));
    return { g, corpo, patas: [], asas };
  },
  gaivota: () => { const q = gaivota(), g = new THREE.Group(); g.add(q.g); return { g, corpo: q.g, patas: [], asas: q.asas }; },
  siri: () => { const q = siri(), g = new THREE.Group(); q.g.scale.setScalar(0.72); g.add(q.g); return { g, corpo: q.g, patas: [], asas: [] }; },
};
export const nasceBicho = (e: Especie, longe = false): Corpo => { detalhe = longe ? 0.5 : 0.8; return FAZ[e](); };
