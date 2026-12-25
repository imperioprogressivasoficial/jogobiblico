/** Os objetos 3D do dia da capibara que viram figura nas telas: o cofrinho de vidro e o baú. */
import * as THREE from 'three';
import { coracao, estrela, Obra } from './festas/obra';
import { escolaFora } from './vila';

const OURO = 0xffc02e;
const vidro = new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: 0.06, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });

function moeda(o: Obra, x: number, y: number, z: number, rx: number, rz: number): void {
  o.em(x, y, z, (q) => { q.cor(OURO, 0.3).tubo(0.13, 0.13, 0.04, 0, 0, 0, 0, 0, 0, 22); q.cor(0xffdc6a, 0.32).tubo(0.095, 0.095, 0.048, 0, -0.004, 0, 0, 0, 0, 20); }, 0, 1, rx, rz);
}
/** Pote de vidro cheio de moedas, com tampa de cofrinho. */
export function cofrinho(): THREE.Group {
  const o = new Obra();
  for (let i = 0; i < 46; i++) {
    const cam = Math.floor(i / 9), r = i % 9 ? 0.26 + o.s(-0.03, 0.06) : 0.03, a = (i % 9) * 0.79 + cam * 0.4;
    moeda(o, Math.cos(a) * r, 0.05 + cam * 0.125 + o.s(0, 0.05), Math.sin(a) * r, o.s(-0.5, 0.5), o.s(-0.5, 0.5));
  }
  // tampa de madeira com a fenda e uma moeda entrando
  o.cor(0xd98a45, 0.6, 'madeira').torno([[0, 0], [0.36, 0], [0.385, 0.03], [0.385, 0.12], [0.35, 0.16], [0, 0.17]], 0, 0.99, 0, 36);
  o.cor(0x4a2512, 0.9).cubo(0.3, 0.02, 0.065, 0, 1.152, 0, 0, 0, 0, 0.008);
  o.em(0, 1.28, 0, (q) => { q.cor(OURO, 0.3).tubo(0.15, 0.15, 0.045, 0, 0, -0.022, Math.PI / 2, 0, 0, 28); q.cor(0xffe07a, 0.32).forma(estrela(5, 0.5), 0.03, 0, 0, 0.012, 0, 0, 0, 0.075, 0.008); });
  // fita e coração
  o.cor(0xf0506a, 0.6, 'pano').aro(0.395, 0.03, 0, 0.88, 0, Math.PI / 2, 0, 0, Math.PI * 2, 40, 1, 1, 1.6);
  o.cor(0xf0506a, 0.45).forma(coracao(), 0.05, 0, 0.5, 0.485, 0, 0, 0, 0.15, 0.02);
  const g = o.fecha();
  const pote = new THREE.Mesh(new THREE.LatheGeometry([[0.001, -0.03], [0.36, -0.03], [0.44, 0.02], [0.47, 0.14], [0.47, 0.66], [0.44, 0.8], [0.38, 0.88], [0.36, 0.99]].map(([a, b]) => new THREE.Vector2(a, b)), 44), vidro);
  pote.renderOrder = 2;
  g.add(pote);
  return g;
}
/** Baú de madeira com as quinas de ouro. */
export function bau(aberto: boolean): THREE.Group {
  const o = new Obra(), [w, d] = [1.1, 0.74];
  o.cor(0xb4652c, 0.7, 'madeira').cubo(w, 0.5, d, 0, 0, 0, 0, 0, 0, 0.05);
  o.cor(OURO, 0.32);
  for (const x of [-0.44, 0.44]) o.cubo(0.13, 0.53, d + 0.05, x, -0.015, 0, 0, 0, 0, 0.03);
  o.cubo(w + 0.05, 0.08, d + 0.05, 0, 0.45, 0, 0, 0, 0, 0.03).cubo(w + 0.05, 0.08, d + 0.05, 0, -0.03, 0, 0, 0, 0, 0.03);
  if (aberto) {
    o.cor(0x5c2f14, 0.9).cubo(w - 0.14, 0.03, d - 0.14, 0, 0.5, 0);
    for (let i = 0; i < 34; i++) { const a = o.s(0, 6.3), r = Math.sqrt(o.s(0, 1)); moeda(o, Math.cos(a) * r * 0.42, 0.5 + (1 - r) * 0.24 + o.s(0, 0.03), Math.sin(a) * r * 0.24, o.s(-0.7, 0.7), o.s(-0.7, 0.7)); }
  }
  const tampa = (q: Obra) => {
    const arco = (r: number, l: number, x: number) => q.geo(new THREE.CylinderGeometry(r, r, l, 30, 1, false, 0, Math.PI), new THREE.Matrix4().makeTranslation(x, 0, d / 2).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)));
    q.cor(0xc47435, 0.68, 'madeira'); arco(d / 2, w, 0);
    q.cor(0x7a4020, 0.8, 'madeira').cubo(w, 0.03, d, 0, -0.02, d / 2, 0, 0, 0, 0.01);
    q.cor(OURO, 0.32); for (const x of [-0.44, 0.44]) { arco(d / 2 + 0.028, 0.13, x); q.cubo(0.13, 0.035, d + 0.05, x, -0.025, d / 2, 0, 0, 0, 0.01); }
  };
  // a tampa é meio cilindro, presa atrás
  o.em(0, aberto ? 0.53 : 0.5, -d / 2, tampa, 0, 1, aberto ? -1.15 : 0);
  o.cor(OURO, 0.3).cubo(0.24, 0.28, 0.08, 0, aberto ? 0.24 : 0.36, d / 2 + 0.02, 0, 0, 0, 0.04);
  o.cor(0x4a2512, 0.8).tubo(0.035, 0.035, 0.03, 0, aberto ? 0.4 : 0.53, d / 2 + 0.055, Math.PI / 2, 0, 0, 14).cubo(0.03, 0.09, 0.03, 0, aberto ? 0.3 : 0.43, d / 2 + 0.05, 0, 0, 0, 0.01);
  return o.fecha();
}
/** As figuras: nome, objeto e quanto ele vira de lado (testes/fotos.cjs grava). */
export const retratosDia = (): [string, THREE.Object3D, number][] => [['d_cofre', cofrinho(), 0], ['d_bau', bau(false), -0.5], ['d_bau2', bau(true), -0.5], ['d_escola', escolaFora(), -0.35]];
