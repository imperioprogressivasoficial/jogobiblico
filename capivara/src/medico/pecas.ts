/** As coisas do consultório e do tempo: cada uma é uma malha só, feita na oficina de enfeites, e serve na cena e nas figuras dos botões. */
import * as THREE from 'three';
import { coracao, estrela, Obra } from '../festas/obra';
import { guardaChuva } from '../festas/clima';

export const COR = { menta: 0x8fd3c0, creme: 0xfff4de, coral: 0xf07a6a, azul: 0x5fa9dc, noite: 0x4a57a8, mostarda: 0xf2b84b, madeira: 0xc98a52, prata: 0xd6dde4, branco: 0xfffaf0 };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const deitado = Math.PI / 2;

/** A pontinha que encosta no peito. O disco fica virado para +z. */
export function campanula(o: Obra): void {
  o.cor(COR.prata, 0.28).tubo(0.115, 0.115, 0.035, 0, 0, -0.03, deitado, 0, 0, 26).tubo(0.05, 0.08, 0.06, 0, 0, -0.09, deitado, 0, 0, 18);
  o.cor(COR.coral, 0.5).aro(0.112, 0.02, 0, 0, 0.004, 0, 0, 0).cor(0xf6f1e4, 0.6).tubo(0.1, 0.1, 0.012, 0, 0, 0.004, deitado, 0, 0, 24);
}
/** Estetoscópio inteiro, para a figura do botão. */
export const estetoscopio = (): THREE.Group => faz((o) => {
  o.cor(0x37506e, 0.55).fio([[-0.3, 0.62, 0], [-0.27, 0.34, 0.02], [-0.12, 0.1, 0.04], [0, 0.02, 0.05], [0.12, 0.1, 0.04], [0.27, 0.34, 0.02], [0.3, 0.62, 0]], 0.034, 40)
    .fio([[0, 0.02, 0.05], [0.02, -0.16, 0.07], [-0.06, -0.34, 0.06], [-0.27, -0.42, 0.04], [-0.42, -0.28, 0.05], [-0.36, -0.1, 0.09]], 0.034, 40);
  for (const s of [1, -1]) o.cor(COR.prata, 0.3).fio([[0.3 * s, 0.6, 0], [0.29 * s, 0.74, 0], [0.2 * s, 0.86, 0]], 0.026, 14).cor(COR.coral, 0.45).bola(0.055, 0.19 * s, 0.87, 0, 1.1, 0.9, 0.9, 0, 0, 0.6 * s);
  o.em(-0.35, -0.03, 0.1, () => campanula(o), 0.15, 1.75, -0.2);
});
/** Termômetro de vidro. A bolinha fica embaixo; `userData.coluna` cresce em y (0 a 1). */
export function termometro(cheio = 0.62): THREE.Group {
  const g = faz((o) => {
    o.cor(COR.branco, 0.35).capsula(0.075, 0.78, 0, 0.5, -0.02, 0, 0, 0, 1, 1, 0.75).cor(COR.coral, 0.35).bola(0.095, 0, 0.02, 0, 1, 1, 0.9);
    o.cor(0xffe1d8, 0.5).capsula(0.03, 0.66, 0, 0.5, 0.032, 0, 0, 0, 1, 1, 0.6);
    o.cor(0x37506e, 0.7); for (let i = 0; i < 6; i++) o.cubo(i % 2 ? 0.026 : 0.042, 0.011, 0.01, 0.05, 0.3 + i * 0.1, 0.03, 0, 0.5, 0, 0.003);
    o.cor(COR.azul, 0.4).capsula(0.079, 0.06, 0, 0.92, -0.02, 0, 0, 0, 1, 1, 0.8);
  });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 1, 12).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xe8453c, roughness: 0.35, emissive: 0xe8453c, emissiveIntensity: 0.25 }));
  c.position.set(0, 0.06, 0.044); c.scale.y = 0.08 + 0.7 * cheio;
  g.add(c); g.userData.coluna = c;
  return g;
}
/** Quanto a coluna do termômetro sobe (0 a 1). */
export const mede = (t: THREE.Object3D, q: number): void => { (t.userData.coluna as THREE.Mesh).scale.y = 0.08 + 0.7 * q; };
/** O coração que bate quando a criança toca. */
export const coracaozinho = (): THREE.Group => faz((o) => o.cor(0xf2566a, 0.35, 'liso', 0.18).forma(coracao(), 0.16, 0, 0, 0, 0, 0, 0, 0.34, 0.09, 18).cor(0xffb9c2, 0.3, 'liso', 0.25).bola(0.055, -0.14, 0.13, 0.15, 1.5, 0.8, 0.4, 0, 0, 0.7));

/** Caneca com fumacinha. */
export const cha = (): THREE.Group => faz((o) => {
  o.cor(COR.menta, 0.4).torno([[0.001, 0], [0.2, 0], [0.235, 0.03], [0.25, 0.36], [0.235, 0.375], [0.215, 0.36], [0.2, 0.3], [0.001, 0.3]], 0, 0, 0, 34).aro(0.115, 0.034, 0.27, 0.2, 0, 0, 0, 0, Math.PI * 2, 24, 0.9, 1.05);
  o.cor(0xd98a3a, 0.25).tubo(0.212, 0.212, 0.012, 0, 0.315, 0, 0, 0, 0, 30).cor(0xffe07a, 0.5).tubo(0.085, 0.085, 0.022, 0.05, 0.324, 0.05, 0.1, 0, 0, 22);
  o.cor(COR.coral, 0.5).forma(coracao(), 0.02, 0, 0.19, 0.245, 0, 0, 0, 0.09, 0.012);
  o.cor(0xffffff, 0.9, 'liso', 0.35).fio([[-0.07, 0.42, 0], [-0.11, 0.51, 0], [-0.04, 0.6, 0], [-0.08, 0.7, 0]], 0.021, 20).fio([[0.08, 0.44, 0], [0.04, 0.53, 0], [0.11, 0.62, 0], [0.07, 0.73, 0]], 0.021, 20);
});
/** Pote de creme aberto, com a tampa do lado. */
export const creme = (): THREE.Group => faz((o) => {
  o.cor(0x7cc48f, 0.45).torno([[0.001, 0], [0.22, 0], [0.25, 0.03], [0.25, 0.2], [0.22, 0.22], [0.001, 0.22]], 0, 0, 0, 34).cor(COR.branco, 0.5).tubo(0.254, 0.254, 0.1, 0, 0.055, 0, 0, 0, 0, 34);
  o.cor(0xfffdf6, 0.45).torno([[0.21, 0.205], [0.215, 0.235], [0.16, 0.265], [0.09, 0.27], [0.055, 0.31], [0.001, 0.335]], 0, 0, 0, 30).bola(0.03, 0.02, 0.335, 0);
  // folhinha de babosa no rótulo
  for (const [a, h] of [[-0.5, 0.075], [0, 0.095], [0.5, 0.075]]) o.cor(0x4c9d62, 0.6).capsula(0.014, h, Math.sin(a) * 0.035, 0.1, 0.256, 0, 0, -a, 1, 1, 0.5);
  o.em(0.27, 0.0, 0.16, () => o.cor(0x7cc48f, 0.45).torno([[0.001, 0], [0.2, 0], [0.215, 0.02], [0.21, 0.07], [0.001, 0.08]], 0, 0, 0, 30), 0, 0.85, 1.15);
});
/** Tigela de sopa com legumes e colher. */
export const sopa = (): THREE.Group => faz((o) => {
  o.cor(COR.azul, 0.4).torno([[0.001, 0], [0.13, 0], [0.14, 0.03], [0.26, 0.1], [0.33, 0.23], [0.335, 0.26], [0.31, 0.262], [0.29, 0.21], [0.001, 0.2]], 0, 0, 0, 38).cor(COR.branco, 0.45).aro(0.323, 0.015, 0, 0.258, 0, deitado);
  o.cor(0xf0a03c, 0.3).tubo(0.297, 0.297, 0.012, 0, 0.215, 0, 0, 0, 0, 34);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + (i % 4) * 0.052; o.cor([0xf2703a, 0x6fb24c, 0xffe08a][i % 3], 0.55); if (i % 3) o.bola(0.034, Math.cos(a) * r, 0.232, Math.sin(a) * r, 1, 0.8, 1); else o.tubo(0.045, 0.045, 0.02, Math.cos(a) * r, 0.225, Math.sin(a) * r, 0.1, 0, 0.1, 16); }
  o.cor(COR.prata, 0.3).barra([0.12, 0.26, 0.02], [0.42, 0.5, -0.1], 0.016, 0.02).cor(0xffffff, 0.9, 'liso', 0.35).fio([[-0.08, 0.36, 0], [-0.13, 0.45, 0], [-0.05, 0.54, 0], [-0.1, 0.63, 0]], 0.02, 20);
});
/** Travesseiro com uma lua: hora da soneca. */
export const soneca = (): THREE.Group => faz((o) => {
  o.cor(0xe9e4ff, 0.95, 'pano').bola(0.5, 0, 0.13, 0, 1, 0.34, 0.68, 0, 0, 0, 26).cubo(0.8, 0.13, 0.52, 0, 0.065, 0, 0, 0, 0, 0.06); for (const x of [1, -1]) for (const z of [1, -1]) o.bola(0.085, 0.4 * x, 0.12, 0.25 * z, 1.3, 0.8, 1, 0, 0.6 * x * z);
  const l = new THREE.Shape(); l.absarc(0, 0, 0.24, 0.6, 5.2, false); l.absarc(0.1, 0.02, 0.19, 4.75, 1.0, true); l.closePath();
  o.cor(0xffd86a, 0.4, 'liso', 0.15).forma(l, 0.08, -0.04, 0.52, 0, 0, 0, 0, 1, 0.025, 18); for (const [x, y, t] of [[0.27, 0.68, 0.07], [0.36, 0.45, 0.05], [-0.36, 0.72, 0.045]]) o.forma(estrela(5, 0.5), 0.03, x, y, 0.02, 0, 0, 0.2, t, 0.01);
});
/** Cobertor de xadrez dobrado. */
export const cobertor = (): THREE.Group => faz((o) => {
  for (let i = 0; i < 3; i++) { o.cor(COR.coral, 1, 'pano').cubo(0.82, 0.13, 0.6, 0, i * 0.125, 0, 0, 0.03 * i - 0.03, 0, 0.06); }
  o.cor(COR.creme, 1, 'pano'); for (const x of [-0.24, 0.02]) o.cubo(0.08, 0.02, 0.56, x, 0.372, 0, 0, 0.03, 0, 0.008).cubo(0.08, 0.36, 0.02, x, 0.01, 0.303, 0, 0, 0, 0.008);
  o.forma(coracao(), 0.03, 0.27, 0.19, 0.3, 0, 0, 0, 0.09, 0.012);
});
/** Copo com canudo. */
export const copo = (): THREE.Group => {
  const g = faz((o) => o.cor(0x7cc6ee, 0.15).torno([[0.001, 0.02], [0.13, 0.02], [0.165, 0.34], [0.001, 0.34]], 0, 0, 0, 28).cor(COR.coral, 0.4).barra([0.02, 0.06, 0], [0.14, 0.62, 0], 0.016).cor(0xe8f7ff, 0.2, 'liso', 0.1).cubo(0.07, 0.07, 0.07, -0.04, 0.29, 0.05, 0.3, 0.4, 0.2, 0.015));
  const v = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.14, 0], [0.15, 0.02], [0.19, 0.46]].map(([a, b]) => new THREE.Vector2(a, b)), 32), new THREE.MeshStandardMaterial({ color: 0xe9f8ff, roughness: 0.06, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }));
  v.renderOrder = 2; g.add(v);
  return g;
};
/** A maleta do médico. */
export const maleta = (): THREE.Group => faz((o) => {
  o.cor(COR.coral, 0.55).cubo(0.9, 0.62, 0.36, 0, 0, 0, 0, 0, 0, 0.11).cor(0xd9604f, 0.55).cubo(0.915, 0.035, 0.375, 0, 0.36, 0, 0, 0, 0, 0.016).aro(0.17, 0.034, 0, 0.62, 0, 0, 0, 0, Math.PI, 20, 1, 0.95);
  o.cor(COR.branco, 0.5).tubo(0.2, 0.2, 0.03, 0, 0.29, 0.175, deitado, 0, 0, 34).cor(0xf2566a, 0.4).forma(coracao(), 0.04, 0, 0.3, 0.215, 0, 0, 0, 0.13, 0.014).cor(COR.mostarda, 0.35); for (const s of [1, -1]) o.cubo(0.09, 0.09, 0.03, 0.28 * s, 0.33, 0.185, 0, 0, 0, 0.014);
});
/** O adesivo da coragem. */
export const adesivo = (): THREE.Group => faz((o) => {
  o.cor(COR.branco, 0.5).forma(estrela(5, 0.62), 0.03, 0, 0, 0, 0, 0, 0, 0.62, 0.05, 14).cor(0xffc93c, 0.4).forma(estrela(5, 0.62), 0.05, 0, 0, 0.05, 0, 0, 0, 0.52, 0.045, 14);
  for (const s of [1, -1]) o.cor(0x4a2512, 0.4).bola(0.045, 0.12 * s, 0.05, 0.13, 1, 1.25, 0.5).cor(0xf7937e, 0.6).bola(0.05, 0.21 * s, -0.06, 0.12, 1.2, 0.8, 0.35);
  o.cor(0x4a2512, 0.5).aro(0.085, 0.017, 0, -0.03, 0.13, 0, 0, Math.PI, Math.PI, 16);
});

/* ---------- o tempo ---------- */
const nuvem = (o: Obra, cor: number, x = 0, y = 0, z = 0, t = 1): void => { o.em(x, y, z, () => { o.cor(cor, 0.9); for (const [a, b, r] of [[-0.3, 0, 0.2], [-0.1, 0.13, 0.26], [0.17, 0.09, 0.24], [0.36, -0.02, 0.17], [0.05, -0.04, 0.22]]) o.bola(r, a, b, 0, 1, 1, 0.8); o.cubo(0.78, 0.2, 0.3, 0.02, -0.2, 0, 0, 0, 0, 0.1); }, 0, t); };
const sol = (o: Obra, x = 0, y = 0, z = 0, t = 1): void => { o.em(x, y, z, () => { o.cor(0xffc42e, 0.4, 'liso', 0.22).bola(0.3, 0, 0, 0, 1, 1, 0.75, 0, 0, 0, 26); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; o.cor(0xffa92e, 0.45, 'liso', 0.15).capsula(0.048, 0.1, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0, 0, 0, a + deitado); } }, 0, t); };
export const figuraDoTempo: Record<string, () => THREE.Group> = {
  sol: () => faz((o) => sol(o)),
  lua: () => faz((o) => { const l = new THREE.Shape(); l.absarc(0, 0, 0.42, 0.75, 5.5, false); l.absarc(0.2, 0.03, 0.31, 4.95, 1.25, true); l.closePath(); o.cor(0xffe08a, 0.4, 'liso', 0.22).forma(l, 0.16, 0, 0, 0, 0, 0, 0, 1, 0.05, 22); for (const [x, y, t] of [[0.32, 0.16, 0.12], [0.18, -0.2, 0.08]]) o.forma(estrela(5, 0.5), 0.06, x, y, 0.02, 0, 0, 0.2, t, 0.016); }),
  nublado: () => faz((o) => { sol(o, 0.2, 0.22, -0.3, 0.8); nuvem(o, 0xf4f8fb); }),
  chuva: () => faz((o) => { nuvem(o, 0xa9bccb, 0, 0.16); o.cor(0x4aa3e0, 0.25); for (const [x, y] of [[-0.28, -0.26], [0.02, -0.36], [0.3, -0.25]]) o.bola(0.065, x, y, 0, 0.85, 1.35, 0.8).tubo(0.004, 0.045, 0.12, x, y + 0.055, 0, 0, 0, 0, 12); }),
  neve: () => faz((o) => { nuvem(o, 0xdce8f4, 0, 0.16); o.cor(0x8cc4ee, 0.4); for (const [x, y] of [[-0.28, -0.3], [0.03, -0.4], [0.32, -0.28]]) for (let i = 0; i < 3; i++) o.capsula(0.016, 0.16, x, y, 0.02, 0, 0, i * 1.047); }),
};
export const guarda = (): THREE.Group => faz((o) => guardaChuva(o));
/** Para a figura do botão: a copa grande e o cabo curtinho. */
const sombrinha = (): THREE.Group => faz((o) => o.em(0, 0, 0, () => guardaChuva(o), 0, 1, 0, 0.26));
/** Frasco de protetor solar. */
export const protetor = (): THREE.Group => faz((o) => {
  o.cor(0xf5b23c, 0.4).torno([[0.001, 0], [0.19, 0], [0.215, 0.04], [0.215, 0.52], [0.15, 0.62], [0.1, 0.64]], 0, 0, 0, 32, 1).cor(COR.branco, 0.5).torno([[0.218, 0.13], [0.2185, 0.45]], 0, 0, 0, 32).cor(COR.coral, 0.45).tubo(0.1, 0.112, 0.16, 0, 0.63, 0, 0, 0, 0, 22);
  sol(o, 0, 0.29, 0.2, 0.26);
});
/** Gorro com pompom e cachecol. */
export const casaco = (): THREE.Group => faz((o) => {
  o.cor(COR.coral, 1, 'pano').torno([[0.33, 0.06], [0.345, 0.08], [0.33, 0.24], [0.25, 0.4], [0.12, 0.485], [0.001, 0.5]], 0, 0.12, 0, 34).cor(COR.creme, 1, 'pano').aro(0.335, 0.075, 0, 0.19, 0, deitado, 0, 0, 6.283, 34, 1, 1, 1.2).bola(0.13, 0, 0.7, 0);
  o.cor(COR.azul, 1, 'pano').aro(0.33, 0.095, 0, -0.14, 0, deitado, 0, 0, 6.283, 34, 1, 0.8, 1.1).cubo(0.19, 0.42, 0.07, 0.13, -0.62, 0.32, 0.1, 0, 0.08, 0.03).cor(COR.creme, 1, 'pano'); for (const y of [-0.52, -0.36]) o.cubo(0.195, 0.05, 0.078, 0.14 + y * 0.02, y, 0.335 + (y + 0.4) * 0.1, 0.1, 0, 0.08, 0.02);
});

/** As figuras dos botões: [nome, objeto, giro, inclinação]. */
export const retratosMedico = (): [string, THREE.Object3D, number, number][] => [
  ['z_esteto', estetoscopio(), 0.12, 0.05], ['z_termo', vira(termometro(), -0.5), 0, 0.05], ['z_cha', cha(), -0.35, 0.3], ['z_creme', creme(), 0, 0.42], ['z_sopa', sopa(), 0, 0.5], ['z_soneca', soneca(), 0.25, 0.2], ['z_cobertor', cobertor(), 0.45, 0.4], ['z_copo', copo(), 0, 0.2], ['z_maleta', maleta(), -0.35, 0.18], ['z_adesivo', vira(adesivo(), 0.08), 0, 0],
  ...Object.keys(figuraDoTempo).map((k): [string, THREE.Object3D, number, number] => [`w_${k}`, figuraDoTempo[k](), k === 'sol' || k === 'lua' ? 0 : -0.2, 0.05]),
  ['w_guarda', sombrinha(), 0.2, 0.2], ['w_protetor', protetor(), -0.2, 0.14], ['w_casaco', casaco(), -0.2, 0.1],
];
/** A caixa que enche bem a figura do botão: mede a peça já virada para a câmera. */
export function justa(o: THREE.Object3D, rx: number, ry: number, folga = 1.12): THREE.Box3 {
  const g = new THREE.Group(); g.rotation.set(rx, ry, 0); g.add(o); g.updateMatrixWorld(true);
  const c = new THREE.Box3().setFromObject(g, true), t = c.getSize(v3()), r = (Math.max(t.x, t.y) / 2) * folga / Math.sqrt(3), meio = g.worldToLocal(c.getCenter(v3()));
  g.remove(o); o.updateMatrixWorld(true);
  return new THREE.Box3(meio.clone().subScalar(r), meio.clone().addScalar(r));
}
function vira(g: THREE.Object3D, z: number): THREE.Object3D { const p = new THREE.Group(); g.rotation.z = z; p.add(g); return p; }
export const ponto = v3;
