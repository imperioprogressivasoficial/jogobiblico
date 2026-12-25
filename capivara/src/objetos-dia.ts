/** Os objetos 3D do dia da capibara que viram figura nas telas: o cofrinho de vidro e o baú. */
import * as THREE from 'three';
import { coracao, estrela, Obra } from './festas/obra';
import { mamadeira, papinha, PAPINHAS } from './mamadeira';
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
/** Fatia de um anel, do ângulo `a` ao `b` (0 é o alto, no sentido do relógio). */
const fatia = (r: number, R: number, a: number, b: number): THREE.Shape => { const s = new THREE.Shape(), q = Math.PI / 2; s.absarc(0, 0, R, q - a, q - b, true); s.absarc(0, 0, r, q - b, q - a, false); s.closePath(); return s; };
/** O despertador do dia da capibara: manhã amarela, escola azul, tarde laranja e noite roxa. O ponteiro vem por cima (relogio.ts). */
export function despertador(): THREE.Group {
  const o = new Obra(), VERMELHO = 0xe5483d, CREME = 0xfff6df, q = Math.PI / 2;
  // caixa redonda, aro e pezinhos
  o.cor(VERMELHO, 0.35).torno([[0, -0.15], [0.38, -0.15], [0.47, -0.1], [0.5, 0], [0.49, 0.09], [0.46, 0.13]], 0, 0, 0, 44, 1, q);
  o.cor(VERMELHO, 0.32).aro(0.455, 0.05, 0, 0, 0.13, 0, 0, 0, Math.PI * 2, 48);
  for (const l of [-1, 1]) {
    o.cor(VERMELHO, 0.35).capsula(0.055, 0.13, l * 0.32, -0.45, 0.02, 0, 0, l * 0.55);
    // campainhas
    o.em(l * 0.3, 0.47, 0, (p) => { p.cor(OURO, 0.24).torno([[0, 0.17], [0.09, 0.155], [0.17, 0.09], [0.2, 0], [0.205, -0.02], [0.185, -0.02]], 0, 0, 0, 30); p.cor(0xffe07a, 0.3).bola(0.035, 0, 0.18, 0); }, 0, 1, 0, -l * 0.55);
  }
  o.cor(OURO, 0.3).aro(0.13, 0.025, 0, 0.6, 0, 0, 0, 0, Math.PI, 22).cor(0x7a4020, 0.5).capsula(0.03, 0.1, 0, 0.55, 0);
  // mostrador
  o.cor(CREME, 0.6).tubo(0.43, 0.43, 0.02, 0, 0, 0.12, q, 0, 0, 48);
  [0xffcf3f, 0x3fa6e6, 0xff8a3d, 0x5a4fb0].forEach((c, i) => o.cor(c, 0.5).forma(fatia(0.16, 0.415, i * q + 0.03, (i + 1) * q - 0.03), 0.02, 0, 0, 0.145, 0, 0, 0, 1, 0.004));
  // o desenho de cada parte: sol, livro, bola e lua
  const em = (i: number, f: (p: Obra) => void) => { const a = (i + 0.5) * q; o.em(Math.sin(a) * 0.295, Math.cos(a) * 0.295, 0.162, f); };
  em(0, (p) => p.cor(0xffffff, 0.5).forma(estrela(8, 0.62), 0.02, 0, 0, 0, 0, 0, 0, 0.1, 0.004).cor(0xffa21f, 0.4).tubo(0.045, 0.045, 0.02, 0, 0, 0.004, q, 0, 0, 20));
  em(1, (p) => { for (const l of [-1, 1]) p.cor(0xffffff, 0.6).cubo(0.085, 0.115, 0.02, l * 0.045, -0.06, 0.005, 0, l * 0.25, 0, 0.008).cor(0x9fc4dd, 0.8).cubo(0.055, 0.012, 0.012, l * 0.045, 0.012, 0.014, 0, l * 0.25, 0, 0.002).cubo(0.055, 0.012, 0.012, l * 0.045, -0.02, 0.014, 0, l * 0.25, 0, 0.002); });
  em(2, (p) => { p.cor(0xffffff, 0.4).bola(0.078, 0, 0, 0, 1, 1, 0.35, 0, 0, 0, 22); p.cor(0xe5483d, 0.4).forma(fatia(0.0001, 0.07, 0, 1.1), 0.012, 0, 0, 0.022, 0, 0, 0, 1, 0.002).forma(fatia(0.0001, 0.07, 3.14, 4.24), 0.012, 0, 0, 0.022, 0, 0, 0, 1, 0.002); });
  em(3, (p) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.09, 0.9, 5.4, false); s.absarc(0.05, 0.01, 0.075, 5.0, 1.35, true); s.closePath(); p.cor(0xfff0b0, 0.4).forma(s, 0.02, -0.01, 0, 0, 0, 0, 0, 1, 0.003).forma(estrela(5, 0.45), 0.018, 0.06, 0.035, 0, 0, 0, 0, 0.034, 0.002); });
  return o.fecha();
}
/** As figuras: nome, objeto, quanto ele vira de lado e quanto olha de cima (testes/fotos.cjs grava). */
export const retratosDia = (): [string, THREE.Object3D, number, number?][] => [['d_relogio', despertador(), 0, 0], ['d_cofre', cofrinho(), 0], ['d_bau', bau(false), -0.5], ['d_bau2', bau(true), -0.5], ['d_escola', escolaFora(), -0.35], ['d_mama', mamadeira(), 0.3, 0.12], ['d_mama_laco', mamadeira(true), 0.12, 0.12], ...PAPINHAS.map((p): [string, THREE.Object3D, number, number] => [`d_papa_${p}`, papinha(p), 0, 0.62])];
