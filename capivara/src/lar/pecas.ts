/** As coisas da mudança: o que vai nas caixas, as caixas, e o caminhão, o submarino e a nave que levam tudo. */
import * as THREE from 'three';
import { estrela, coracao, type Obra } from '../festas/obra';
import { coral, estrelaMar, peixe } from '../mundos/mar';
import { monte, pinheiro } from '../mundos/neve';
import { planeta } from '../mundos/espaco';
import { rochedo } from '../passeios/pecas2';
import { faz } from '../raposa/pecas';
import { CHAO, longe } from './quintal';
import { coqueiro } from './fora';
import type { Lar } from './dados';

const { sin, cos, PI } = Math;
const BRANCO = 0xfffaf2, VIDRO = 0xa8e0f2, OURO = 0xe8b94a;

/* ---------- as coisas dela ---------- */
export type Comodo = 'quarto' | 'cozinha' | 'banho';
export const NOME_COMODO: Record<Comodo, string> = { quarto: 'Quarto', cozinha: 'Cozinha', banho: 'Banheiro' };
const COISAS: Record<string, [Comodo, (o: Obra) => void]> = {
  travesseiro: ['quarto', (o) => { o.cor(0x9fc8ee, 1, 'pano').bola(0.2, 0, 0.09, 0, 1.15, 0.45, 0.8, 0, 0, 0, 22); for (const x of [-0.1, 0, 0.1]) o.cor(0xffffff, 1, 'pano').bola(0.022, x, 0.17, 0.05, 1, 0.5, 1, 0, 0, 0, 8); }],
  urso: ['quarto', (o) => { o.cor(0xc08a55, 1, 'pano').bola(0.12, 0, 0.12, 0, 1, 1.05, 0.9, 0, 0, 0, 18).bola(0.1, 0, 0.29, 0.01, 1, 0.95, 0.92, 0, 0, 0, 18); for (const l of [-1, 1]) o.cor(0xc08a55, 1, 'pano').bola(0.036, 0.075 * l, 0.375, 0).bola(0.045, 0.12 * l, 0.17, 0.05, 0.8, 1.3, 0.8, 0, 0, 0.6 * l).bola(0.05, 0.07 * l, 0.04, 0.1, 0.9, 0.8, 1.2).cor(0x3a2a20, 0.3).bola(0.012, 0.035 * l, 0.31, 0.097); o.cor(0xf0dcbc, 1, 'pano').bola(0.045, 0, 0.265, 0.085, 1, 0.8, 0.7).cor(0x3a2a20, 0.4).bola(0.013, 0, 0.278, 0.115); }],
  livro: ['quarto', (o) => { o.cor(0xd9483b, 0.6).cubo(0.26, 0.03, 0.34, 0, 0, 0, 0, 0, 0, 0.01).cor(0xfff6e2, 0.95).cubo(0.24, 0.07, 0.31, 0.01, 0.03, 0).cor(0xd9483b, 0.6).cubo(0.26, 0.03, 0.34, 0, 0.1, 0, 0, 0, 0, 0.01).cubo(0.03, 0.12, 0.34, -0.125, 0.003, 0, 0, 0, 0, 0.012); o.cor(0xffd45c, 0.4).forma(estrela(5, 0.5), 0.02, 0.01, 0.135, 0, -PI / 2, 0, 0, 0.07, 0.01, 4); }],
  abajur: ['quarto', (o) => o.cor(0xa9744a, 0.8, 'madeira').torno([[0.1, 0], [0.09, 0.03], [0.025, 0.06], [0.03, 0.12], [0.02, 0.2]], 0, 0, 0, 18).cor(0xffe08a, 0.9, 'pano', 0.35).torno([[0.17, 0], [0.1, 0.19]], 0, 0.17, 0, 24).cor(0xfff6d8, 0.9, 'pano', 0.4).tubo(0.1, 0.1, 0.006, 0, 0.36, 0, 0, 0, 0, 20)],
  panela: ['cozinha', (o) => { o.cor(0xe0533f, 0.4).torno([[0.13, 0], [0.16, 0.02], [0.165, 0.17]], 0, 0, 0, 24).cor(0xf0705a, 0.4).torno([[0.17, 0], [0.12, 0.045], [0.001, 0.06]], 0, 0.17, 0, 24).cor(0x3b3540, 0.5).bola(0.032, 0, 0.25, 0); for (const l of [-1, 1]) o.barra([0.16 * l, 0.12, 0], [0.24 * l, 0.12, 0], 0.024, 0.024, 8); }],
  caneca: ['cozinha', (o) => { o.cor(0x5aa9dc, 0.45).tubo(0.11, 0.1, 0.22, 0, 0, 0, 0, 0, 0, 24).cor(0x3d7fae, 0.6).tubo(0.095, 0.095, 0.006, 0, 0.217, 0, 0, 0, 0, 20).cor(0x5aa9dc, 0.45).aro(0.065, 0.018, 0.13, 0.11, 0, 0, 0, -PI / 2, PI, 16); o.cor(0xffffff, 0.6).forma(coracao(), 0.2, 0, 0.11, 0.105, 0, 0, 0, 0.05, 0.05, 6); }],
  bule: ['cozinha', (o) => { o.cor(0xffd45c, 0.4).bola(0.15, 0, 0.14, 0, 1, 0.92, 1, 0, 0, 0, 24).barra([0.11, 0.12, 0], [0.24, 0.23, 0], 0.04, 0.022, 10).aro(0.085, 0.02, -0.15, 0.15, 0, 0, 0, PI / 2, PI, 16).cor(0xf6b93c, 0.4).torno([[0.08, 0], [0.05, 0.03], [0.001, 0.04]], 0, 0.265, 0, 18).bola(0.022, 0, 0.32, 0); }],
  frigideira: ['cozinha', (o) => { o.cor(0x4a4550, 0.45).torno([[0.13, 0], [0.18, 0.05], [0.17, 0.05], [0.12, 0.014], [0.001, 0.014]], -0.04, 0, 0, 24).barra([0.13, 0.04, 0], [0.34, 0.06, 0], 0.022, 0.026, 10).cor(0xffffff, 0.7).bola(0.1, -0.04, 0.02, 0, 1.1, 0.16, 0.9, 0, 0, 0, 18).cor(0xffb52e, 0.4).bola(0.04, -0.03, 0.035, 0, 1, 0.6, 1, 0, 0, 0, 14); }],
  patinho: ['banho', (o) => { o.cor(0xffd23c, 0.45).bola(0.14, 0, 0.11, 0, 1.2, 0.8, 0.95, 0, 0, 0, 22).bola(0.095, 0.08, 0.25, 0, 1, 1, 1, 0, 0, 0, 20).bola(0.05, -0.16, 0.16, 0, 1, 1, 0.8).cor(0xf08a2e, 0.5).bola(0.045, 0.175, 0.24, 0, 1.1, 0.45, 0.9, 0, 0, 0, 12); for (const l of [-1, 1]) o.cor(0x2a2430, 0.3).bola(0.014, 0.135, 0.28, 0.06 * l); }],
  escova: ['banho', (o) => { o.em(0, 0.03, 0, () => { o.cor(0x58b8a8, 0.45).capsula(0.026, 0.4, 0, 0, 0, 0, 0, PI / 2).cor(0xffffff, 0.8).cubo(0.12, 0.07, 0.05, 0.15, 0.02, 0, 0, 0, 0, 0.008).cor(0x9fdcf0, 0.8).cubo(0.04, 0.074, 0.052, 0.15, 0.02, 0, 0, 0, 0, 0.004); }, 0.4, 1.05); }],
  toalha: ['banho', (o) => { for (let i = 0; i < 3; i++) o.cor([0xff9ec4, 0xffc4dc, 0xff9ec4][i], 1, 'pano').cubo(0.34, 0.07, 0.24, 0, i * 0.068, 0, 0, 0, 0, 0.03); }],
  sabonete: ['banho', (o) => { o.cor(0x8fd4f2, 0.4).cubo(0.3, 0.03, 0.2, 0, 0, 0, 0, 0, 0, 0.014).cor(0xc9f0b8, 0.35).cubo(0.22, 0.1, 0.14, 0, 0.03, 0, 0, 0, 0, 0.045); for (const [x, y, z, r] of [[0.07, 0.15, 0.03, 0.035], [-0.03, 0.16, -0.02, 0.028], [0.02, 0.2, 0.01, 0.022]]) o.cor(0xffffff, 0.15).bola(r, x, y, z); }],
};
export const COISAS_DE = (c: Comodo): string[] => Object.keys(COISAS).filter((k) => COISAS[k][0] === c);
export const comodoDe = (k: string): Comodo => COISAS[k][0];
export const objeto = (k: string): THREE.Group => faz(COISAS[k][1]);

/* ---------- caixas ---------- */
const PAPELAO = 0xd6a468, DESENHO: Record<Comodo, (o: Obra) => void> = {
  quarto: (o) => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0.9, PI * 2 - 0.1, false); s.absarc(0.42, 0.22, 0.78, PI * 2 - 0.62, 1.42, true); o.cor(0x4a5fae, 0.8).forma(s, 0.1, 0, 0, 0, 0, 0, 0, 0.12, 0.02, 10); },
  cozinha: (o) => { o.cor(0xe0533f, 0.7).bola(0.1, 0, -0.01, 0, 1.08, 1, 0.16, 0, 0, 0, 20).cor(0x5a9a4c, 0.8).bola(0.045, 0.05, 0.11, 0, 1.3, 0.6, 0.3, 0, 0, 0.6, 10); },
  banho: (o) => { const s = new THREE.Shape(); s.moveTo(0, 1.25); s.bezierCurveTo(0.35, 0.6, 0.85, 0.2, 0.85, -0.3); s.absarc(0, -0.3, 0.85, 0, -PI, true); s.bezierCurveTo(-0.85, 0.2, -0.35, 0.6, 0, 1.25); o.cor(0x3f9fd4, 0.4).forma(s, 0.1, 0, 0, 0, 0, 0, 0, 0.1, 0.02, 10); },
};
/** Uma caixa de papelão aberta. `fecha(k)` baixa as abas e cola a fita. */
export function caixa(l = 0.62, h = 0.4, d = 0.46, de?: Comodo): { g: THREE.Group; fecha(k: number): void; h: number } {
  const g = new THREE.Group(); const p = 0.02;
  g.add(faz((o) => {
    o.cor(PAPELAO, 0.95, 'pano').cubo(l, p, d, 0, 0, 0).cubo(l, h, p, 0, 0, d / 2).cubo(l, h, p, 0, 0, -d / 2).cubo(p, h, d, l / 2, 0, 0).cubo(p, h, d, -l / 2, 0, 0).cor(0xb98a50, 1).cubo(l - 0.05, 0.01, d - 0.05, 0, 0.02, 0);
    if (de) { o.cor(0xfffaf0, 0.95).cubo(0.3, 0.28, 0.008, 0, h / 2 - 0.14, d / 2 + 0.012, 0, 0, 0, 0.003); o.em(0, h / 2, d / 2 + 0.022, () => DESENHO[de](o)); }
  }));
  const abas = [1, -1].map((s) => { const e = new THREE.Group(); e.position.set(0, h, (d / 2) * s); e.add(faz((o) => o.cor(0xe0b27a, 0.95, 'pano').cubo(l, 0.018, d / 2, 0, -0.009, (d / 4) * s))); e.rotation.x = 2.1 * s; g.add(e); return e; });
  const fita = faz((o) => o.cor(0xf4e2b8, 0.5).cubo(l + 0.01, 0.008, 0.08, 0, h + 0.012, 0).cubo(0.008, 0.12, 0.08, l / 2 + 0.014, h - 0.11, 0).cubo(0.008, 0.12, 0.08, -l / 2 - 0.014, h - 0.11, 0)); fita.visible = false; g.add(fita);
  return { g, h, fecha: (k) => { abas.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.x = 2.1 * s * (1 - k) + PI * 0 * s; e.children[0].scale.z = 1; if (k > 0) e.children[0].position.z = 0; e.rotation.x = s * (2.1 + (PI - 2.1) * k); }); fita.visible = k >= 1; } };
}

/* ---------- quem leva ---------- */
export interface Leva { g: THREE.Group; /** Onde cada caixa para, da maior para a menor. */ onde: THREE.Vector3[]; /** Onde ela viaja. */ banco: THREE.Vector3; tam: number; /** Roda, hélice, luz: o que mexe andando. */ anda(t: number, v: number): void }
const cupula = (r: number, y: number, x = 0): THREE.Mesh => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 30, 18, 0, PI * 2, 0, PI * 0.56), new THREE.MeshStandardMaterial({ color: 0xd8f4ff, roughness: 0.06, transparent: true, opacity: 0.24, depthWrite: false })); m.position.set(x, y, 0); m.renderOrder = 4; m.raycast = () => {}; return m; };
export function caminhao(): Leva {
  const g = new THREE.Group(), VERM = 0xe8604c, AZ = 0x3fa9a4;
  g.add(faz((o) => {
    o.cor(0x4a4550, 0.7).cubo(2.36, 0.1, 0.72, 0, 0.27, 0, 0, 0, 0, 0.03);
    // carroceria
    o.cor(0xd9a765, 0.9, 'madeira').cubo(1.44, 0.06, 0.98, -0.46, 0.37, 0, 0, 0, 0, 0.02); for (const s of [-1, 1]) { o.cor(AZ, 0.7).cubo(1.44, 0.1, 0.05, -0.46, 0.45, 0.47 * s, 0, 0, 0, 0.02).cubo(1.44, 0.07, 0.05, -0.46, 0.6, 0.47 * s, 0, 0, 0, 0.02); for (const x of [-1.12, -0.46, 0.2]) o.cor(BRANCO, 0.7).cubo(0.06, 0.32, 0.06, x, 0.38, 0.47 * s, 0, 0, 0, 0.015); }
    o.cor(AZ, 0.7).cubo(0.05, 0.3, 0.98, -1.17, 0.4, 0, 0, 0, 0, 0.02);
    // cabine aberta, para ela aparecer
    o.cor(VERM, 0.4).cubo(0.09, 0.62, 0.94, 0.33, 0.34, 0, 0, 0, 0, 0.04).cubo(0.94, 0.4, 0.06, 0.78, 0.34, 0.45, 0, 0, 0, 0.028).cubo(0.94, 0.4, 0.06, 0.78, 0.34, -0.45, 0, 0, 0, 0.028).cubo(0.34, 0.42, 0.94, 1.1, 0.34, 0, 0, 0, 0, 0.09).cor(0xf6b8a6, 0.5).cubo(0.5, 0.05, 0.02, 0.76, 0.54, 0.482, 0, 0, 0, 0.01);
    o.cor(BRANCO, 0.5); for (const s of [-1, 1]) o.barra([0.96, 0.74, 0.43 * s], [0.86, 1.14, 0.41 * s], 0.026, 0.024, 8); o.barra([0.86, 1.14, -0.41], [0.86, 1.14, 0.41], 0.026, 0.026, 8);
    for (const s of [-1, 1]) o.cor(0xfff2b8, 0.2, 'liso', 0.5).bola(0.075, 1.27, 0.56, 0.3 * s, 0.45, 1, 1, 0, 0, 0, 16).cor(0xd8dbe6, 0.35).aro(0.078, 0.016, 1.275, 0.56, 0.3 * s, 0, PI / 2, 0, PI * 2, 20); o.cor(0xd8dbe6, 0.35).cubo(0.09, 0.1, 0.98, 1.27, 0.26, 0, 0, 0, 0, 0.035).cor(0x7a3428, 0.6).cubo(0.02, 0.09, 0.34, 1.272, 0.48, 0, 0, 0, 0, 0.008);
    o.cor(0x4a3a30, 0.7).em(0.8, 0.8, 0, () => o.aro(0.13, 0.02, 0, 0, 0, 0, 0, 0, PI * 2, 22), PI / 2);
  }));
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshStandardMaterial({ color: 0xc8ecf8, roughness: 0.1, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); vidro.position.set(0.91, 0.94, 0); vidro.rotation.set(0, PI / 2, 0); vidro.rotateX(-0.24); vidro.raycast = () => {}; g.add(vidro);
  const rodas = [[0.92, 0.42], [0.92, -0.42], [-0.72, 0.42], [-0.72, -0.42]].map(([x, z]) => { const r = faz((o) => { o.cor(0x34303a, 0.9).tubo(0.235, 0.235, 0.17, 0, 0, -0.085, PI / 2, 0, 0, 28).cor(0xf4e2b8, 0.5).tubo(0.13, 0.13, 0.19, 0, 0, -0.095, PI / 2, 0, 0, 20).cor(VERM, 0.5); for (let i = 0; i < 5; i++) o.bola(0.026, cos(i * 1.257) * 0.075, sin(i * 1.257) * 0.075, 0.095 * Math.sign(z), 1, 1, 0.5); }); r.position.set(x, 0.235, z); g.add(r); return r; });
  return { g, tam: 0.5, banco: new THREE.Vector3(0.6, 0.3, 0), onde: [[-0.78, 0.43, 0.02], [-0.12, 0.43, 0], [-0.78, 0.86, 0], [-0.14, 0.8, 0]].map((v) => new THREE.Vector3(...(v as [number, number, number]))), anda: (_t, v) => rodas.forEach((r) => { r.rotation.z -= v / 0.235; }) };
}
export function submergivel(): Leva {
  const g = new THREE.Group(), helice = new THREE.Group();
  g.add(faz((o) => {
    o.cor(0xffc93c, 0.4).capsula(0.55, 1.1, 0, 0.72, 0, 0, 0, PI / 2, 1, 1, 0.92).cor(0xe0533f, 0.45); for (const x of [-0.45, 0.45]) o.aro(0.552, 0.035, x, 0.72, 0, 0, PI / 2, 0, PI * 2, 32);
    o.cor(0xe0533f, 0.45).aro(0.44, 0.045, 0.1, 1.17, 0, PI / 2, 0, 0, PI * 2, 32).cubo(0.5, 0.06, 0.3, -0.72, 1.12, 0, 0, 0, 0.25, 0.03); for (const s of [-1, 1]) o.cor(0xe0533f, 0.45).cubo(0.34, 0.05, 0.34, -0.8, 0.62, 0.5 * s, 0, 0.35 * s, 0, 0.03).cor(0x4a4550, 0.6).barra([-0.55, 0.1, 0.32 * s], [0.6, 0.1, 0.32 * s], 0.04, 0.04, 10).barra([-0.35, 0.12, 0.32 * s], [-0.3, 0.34, 0.28 * s], 0.03, 0.03, 8).barra([0.4, 0.12, 0.32 * s], [0.35, 0.34, 0.28 * s], 0.03, 0.03, 8);
    for (const x of [-0.42, 0.02, 0.46]) o.cor(OURO, 0.3).aro(0.15, 0.034, x, 0.66, 0.5, 0, 0, 0, PI * 2, 24).cor(VIDRO, 0.12, 'liso', 0.25).bola(0.14, x, 0.66, 0.475, 1, 1, 0.3, 0, 0, 0, 18);
    o.cor(0xfff2b8, 0.2, 'liso', 0.7).bola(0.12, 1.06, 0.62, 0, 0.6, 1, 1, 0, 0, 0, 18).cor(0xd8dbe6, 0.35).aro(0.125, 0.025, 1.07, 0.62, 0, 0, PI / 2, 0, PI * 2, 22).tubo(0.07, 0.07, 0.16, -1.2, 0.72, 0, 0, 0, PI / 2, 14);
  }), cupula(0.5, 1.22, 0.1));
  helice.add(faz((o) => { for (let i = 0; i < 3; i++) o.em(0, 0, 0, () => o.cor(0xe0533f, 0.45).bola(0.2, 0, 0.22, 0, 0.16, 1, 0.45, 0, 0.6, 0, 14), 0, 1, (i * PI * 2) / 3); })); helice.position.set(-1.26, 0.72, 0); helice.children[0].rotation.y = 0; g.add(helice);
  return { g, tam: 0.44, banco: new THREE.Vector3(0.1, 0.92, 0), onde: Array.from({ length: 4 }, () => new THREE.Vector3(-0.42, 0.95, 0)), anda: (t, v) => { helice.rotation.x += v * 9; g.rotation.z = sin(t * 1.4) * 0.03; } };
}
export function nave(): Leva {
  const g = new THREE.Group(), anel = new THREE.Group();
  g.add(faz((o) => {
    o.cor(0xe9ecf5, 0.3).torno([[0.001, 0.32], [0.34, 0.33], [0.8, 0.48], [1.16, 0.66], [1.2, 0.73], [1.1, 0.8], [0.72, 0.95], [0.5, 1.0]], 0, 0, 0, 44).cor(0x5a78d8, 0.35).torno([[1.17, 0.66], [1.23, 0.73], [1.13, 0.79]], 0, 0, 0, 44).aro(0.52, 0.05, 0, 1.0, 0, PI / 2, 0, 0, PI * 2, 34).cor(0xffd45c, 0.4).torno([[0.36, 0.33], [0.3, 0.24], [0.2, 0.24]], 0, 0, 0, 26);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52; o.cor(0xaeb4c8, 0.4).barra([cos(a) * 0.5, 0.42, sin(a) * 0.5], [cos(a) * 0.8, 0.06, sin(a) * 0.8], 0.035, 0.03, 9).cor(0x5a78d8, 0.4).tubo(0.09, 0.12, 0.06, cos(a) * 0.82, 0, sin(a) * 0.82, 0, 0, 0, 14); }
  }), cupula(0.56, 1.02));
  anel.add(faz((o) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2, c = [0xffd45c, 0xff8a7a, 0x8ff0c8][i % 3]; o.cor(c, 0.2, 'liso', 0.85).bola(0.062, cos(a) * 1.0, 0.86, sin(a) * 1.0, 1, 0.7, 1, 0, 0, 0, 12); } })); g.add(anel);
  return { g, tam: 0.46, banco: new THREE.Vector3(0, 0.76, 0), onde: Array.from({ length: 4 }, () => new THREE.Vector3(-0.3, 0.9, 0.1)), anda: (t, v) => { anel.rotation.y += v * 1.2; g.rotation.z = sin(t * 1.7) * 0.05; } };
}
export const quemLeva = (de: Lar, para: Lar): 'caminhao' | 'submarino' | 'nave' => (de === 'lua' || para === 'lua' ? 'nave' : de === 'mar' || para === 'mar' ? 'submarino' : 'caminhao');

/* ---------- o lugar em volta ---------- */
export const CEU: Record<Lar, [ceu: number, sol: number, tom: number, ar: number]> = { cidade: [0x8fd8f5, 2.5, 0xfff1dc, 0.75], campo: [0x9fdcf5, 2.6, 0xfff1dc, 0.8], praia: [0x86d6f6, 2.7, 0xfff4e2, 0.82], floresta: [0xa9dcd0, 2.3, 0xfff6d8, 0.8], neve: [0xc9def0, 2.2, 0xfdf6ee, 0.9], castelo: [0x9ccdf5, 2.5, 0xfff0dc, 0.8], mar: [0x4fa9c4, 1.9, 0xd8f6ff, 0.95], lua: [0x1e2150, 1.9, 0xf2ecff, 0.75] };
/** O chão e o fundo do lugar onde a casa fica, para as cenas. A cidade usa o campo de sempre. */
export function paragem(lar: Lar): THREE.Group {
  const g = new THREE.Group(), chao = new THREE.Mesh(new THREE.CircleGeometry(38, 44).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: CHAO[lar], roughness: 1 })); chao.receiveShadow = true; g.add(chao);
  if (lar === 'neve') g.add(faz((o) => { for (const [x, z, t] of [[-6, -16, 3], [-1.8, -19, 2.6], [2.6, -18.5, 3], [7, -16, 3.2]]) monte(o, x, z, t, 0.5); for (const [x, z, h] of [[-3.1, -5.2, 2.6], [3.3, -5.6, 2.9], [-5.2, -8.4, 3.2], [5.6, -9, 3.3], [-2.2, -10.5, 2.8], [2.0, -11, 3]]) o.em(x, 0, z, () => pinheiro(o, h)); }));
  else if (lar === 'mar') { g.add(faz((o) => { for (const [x, z, t] of [[-5.5, -13, 2.4], [-2.2, -16, 1.9], [1.6, -16.5, 2.1], [5.4, -13.5, 2.6]]) o.cor(0x6fa6b4, 1, 'pedra').bola(t, x, -0.4, z, 1.5, 0.75, 0.7, 0, x, 0, 22); [[-2.5, -3.6, 1.2, 0xf08a7a, 0], [2.7, -4.2, 1.3, 0xb58be0, 1], [-3.6, -6.5, 1.5, 0xf4b45e, 2], [3.9, -7, 1.6, 0xf08ab0, 0]].forEach(([x, z, t, c, q]) => coral(o, x, z, t, c, q)); estrelaMar(o, -1.9, 0.03, 0.9, 0.14, -PI / 2, 0.4); estrelaMar(o, 2.0, 0.03, -0.6, 0.12, -PI / 2, 1.2, 0xffd45c); })); }
  else if (lar === 'lua') g.add(faz((o) => { for (const [x, z, r] of [[-2.3, -2.4, 0.5], [2.6, -4.6, 0.7], [-3.8, -6.5, 0.9], [1.9, 0.9, 0.24], [-1.9, 1.2, 0.2], [4.6, -8.5, 1.1]]) o.cor(0x8d899f, 1, 'pedra').tubo(r * 0.86, r * 0.86, 0.012, x, 0, z, 0, 0, 0, 26).cor(0xb3aec4, 1, 'pedra').aro(r, r * 0.16, x, 0.01, z, PI / 2, 0, 0, PI * 2, 30); o.em(-2.6, 6.2, -14, () => planeta(o, 0, 0.2), 0.3, 1.1); o.em(2.3, 6.0, -15, () => planeta(o, 1, 0.2), 0, 0.95); for (let i = 0; i < 46; i++) o.halo((sin(i * 12.9) * 0.5) * 22, 2.4 + ((i * 7.7) % 10), -18, 0xfff6d8, 0.22 + (i % 4) * 0.08, i, 0.9); for (const [x, z, t] of [[-6, -14, 2.2], [0.5, -17, 2.6], [6, -15, 2.4]]) o.cor(0x8d899f, 1, 'pedra').bola(t, x, -0.5, z, 1.6, 0.6, 0.8, 0, x, 0, 22); }));
  else g.add(longe(lar)); // cidade: só o chão; campo, praia, floresta e castelo têm fundo próprio
  return g;
}
/** O que passa do lado de fora na viagem. */
export function beira(lar: Lar, i: number): THREE.Group {
  const v = i % 3;
  if (lar === 'praia') return faz((o) => (v < 2 ? coqueiro(o, 0, 0, 2.3 + v * 0.4, 0.12) : o.cor(0xe0c48a, 1).bola(0.5, 0, -0.1, 0, 1.6, 0.5, 1, 0, 0, 0, 16)));
  if (lar === 'neve') return faz((o) => (v < 2 ? pinheiro(o, 2.2 + v * 0.5) : monte(o, 0, 0, 0.7, 0.5)));
  if (lar === 'mar') return faz((o) => (v < 2 ? coral(o, 0, 0, 1.5 + v * 0.3, [0xf08a7a, 0xb58be0, 0xf4b45e][i % 3], i % 3) : o.cor(0x7fb4bf, 1, 'pedra').bola(0.6, 0, -0.1, 0, 1.5, 0.7, 1, 0, 0, 0, 18)));
  if (lar === 'lua') return v < 2 ? rochedo(0.4 + v * 0.15, i) : faz((o) => o.cor(0xb3aec4, 1, 'pedra').aro(0.5, 0.09, 0, 0.01, 0, PI / 2, 0, 0, PI * 2, 26));
  return faz((o) => { if (v === 2) { o.cor(0x4f9a3a, 1); for (const [x, r] of [[-0.3, 0.32], [0.05, 0.42], [0.4, 0.3]]) o.varia(0.05).bola(r, x, r * 0.6, 0, 1, 0.85, 1, 0, 0, 0, 14); return; } const h = 1.2 + v * 0.35; o.cor(0x8a5a36, 0.95, 'madeira').tubo(0.1, 0.15, h, 0, 0, 0, 0, 0, 0, 12); const c = lar === 'floresta' ? 0x2f7a34 : lar === 'castelo' ? 0x5aa83a : 0x57a845; for (const [x, y, z, r] of [[0, 0.35, 0, 0.62], [-0.42, 0.05, 0.1, 0.44], [0.44, 0.1, 0.05, 0.46], [0.05, 0.15, 0.35, 0.42]]) o.cor(c, 1).varia(0.06).bola(r, x, h + y, z, 1, 0.9, 1, 0, 0, 0, 14); });
}
/** Os vizinhos do mar, nadando atrás da casa. */
export const peixinhos = (): THREE.Group => { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const q = faz((o) => o.em(0, 0, 0, () => peixe(o, [0xff9a4c, 0xffd45c, 0xf08ab0][i % 3], 0xffffff), PI, 1.1)); q.position.z = -6.4 - (i % 3) * 0.7; g.add(q); } return g; };
