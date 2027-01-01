/** O cantinho do Príncipe no banheiro: o papel, o que ele fez nele, a lixeira de tampa, o pacote e o rolinho que vai para o lixo. */
import * as THREE from 'three';
import { Obra, economia } from '../festas/obra';

const { PI, sin, cos } = Math;
export type Fez = 'xixi' | 'coco';
const monta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const AZUL = 0x6fb6dc, CLARO = 0xfdfbf4, PELE = 0xdff0f8;
/** Uma patinha de quatro dedos, deitada no chão (`y`) ou em pé. */
function patinha(o: Obra, x: number, y: number, z: number, t: number, cor: number, emPe = false): void {
  o.em(x, y, z, () => { const p = (a: number, b: number, r: number, k = 1): void => { o.cor(cor, 0.8).bola(r, a, emPe ? b : 0, emPe ? 0 : -b, 1, emPe ? k : 0.12, emPe ? 0.14 : k, 0, 0, 0, 14); }; p(0, -0.02, 0.06, 0.85); for (const [a, b] of [[-0.075, 0.05], [-0.027, 0.085], [0.027, 0.085], [0.075, 0.05]]) p(a, b, 0.024, 1.2); }, 0, t);
}
/** O papel aberto: almofadinha de gomos com a beirada azul. */
export const papel = (): THREE.Group => monta((o) => {
  o.cor(AZUL, 0.75).cubo(1.02, 0.014, 0.76, 0, 0, 0, 0, 0, 0, 0.006).cor(PELE, 0.9, 'pano').cubo(0.93, 0.024, 0.67, 0, 0.004, 0, 0, 0, 0, 0.012);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) o.cor(CLARO, 0.95, 'pano').bola(0.085, -0.385 + i * 0.154, 0.024, -0.235 + j * 0.157, 1, 0.14, 1, 0, 0, 0, 12);
  patinha(o, 0.36, 0.036, 0.22, 0.9, 0xa9d6ec);
});
/** O que ele fez: a poça amarelinha ou o montinho. */
export const feito = (q: Fez): THREE.Group => monta((o) => {
  if (q === 'xixi') { for (const [x, z, r, a] of [[0, 0, 0.17, 1.25], [0.15, 0.06, 0.1, 1.1], [-0.15, 0.07, 0.09, 1.2], [0.03, -0.12, 0.08, 1.3]]) o.cor(0xf3dc6c, 0.32).bola(r, x, 0.034, z, a, 0.06, 1, 0, 0, 0, 22); o.cor(0xfdf3b4, 0.2).bola(0.05, -0.05, 0.042, -0.04, 1.5, 0.05, 0.8, 0, 0, 0, 12); return; }
  const c = [0x8b5a35, 0x94623b, 0x9c6a42]; let y = 0.05;
  [[0.12, 0.058], [0.085, 0.05], [0.048, 0.042]].forEach(([r, t], i) => { o.cor(c[i], 0.55).aro(r, t, 0, y, 0, PI / 2, 0, 0, PI * 2, 30); y += t * 1.25; }); o.cor(c[0], 0.55).bola(0.1, 0, 0.05, 0, 1, 0.5, 1).cor(c[2], 0.5).tubo(0.002, 0.045, 0.085, 0.006, y - 0.022, 0, 0, 0, -0.35, 16).cor(0xc79a70, 0.35).bola(0.016, -0.085, 0.1, 0.075, 1.5, 0.7, 0.6).bola(0.011, -0.06, 0.155, 0.058, 1.4, 0.7, 0.6);
});
/** Três fumacinhas de cheiro, desenhadas como fitinhas. */
export const cheirinho = (): THREE.Group => monta((o) => { for (const [x, h] of [[-0.11, 0.2], [0, 0.27], [0.11, 0.19]]) o.cor(0xb7c98b, 0.9, 'liso', 0.25).fio(Array.from({ length: 7 }, (_, i) => [x + sin(i * 1.5) * 0.022, (i / 6) * h, 0.02] as [number, number, number]), 0.011, 30); });
/** O papel enrolado, pronto para o lixo. */
export const rolinho = (): THREE.Group => monta((o) => {
  o.cor(CLARO, 0.9, 'pano').tubo(0.105, 0.105, 0.4, -0.2, 0.105, 0, 0, 0, -PI / 2, 22).cor(AZUL, 0.75).tubo(0.11, 0.11, 0.05, -0.2, 0.105, 0, 0, 0, -PI / 2, 22).tubo(0.11, 0.11, 0.05, 0.15, 0.105, 0, 0, 0, -PI / 2, 22).cor(0xf6b94c, 0.6).tubo(0.113, 0.113, 0.07, -0.035, 0.105, 0, 0, 0, -PI / 2, 22);
  for (const s of [-1, 1]) o.cor(PELE, 0.9).aro(0.06, 0.012, s * 0.2, 0.105, 0, 0, PI / 2, 0, PI * 2, 18).aro(0.028, 0.01, s * 0.2, 0.105, 0, 0, PI / 2, 0, PI * 2, 14);
});
/** O papel limpo, dobrado em quatro. */
export const dobrado = (): THREE.Group => monta((o) => { o.cor(AZUL, 0.75).cubo(0.5, 0.022, 0.38, 0, 0, 0, 0, 0, 0, 0.01).cor(CLARO, 0.9, 'pano').cubo(0.46, 0.05, 0.34, 0, 0.018, 0, 0, 0, 0, 0.02).cor(PELE, 0.9, 'pano').cubo(0.45, 0.034, 0.33, 0.004, 0.06, 0, 0, 0, 0, 0.016); patinha(o, 0, 0.098, 0.02, 1.1, 0x8cc7e6); });
/** O pacote aberto, de onde sai o papel limpo. */
export const pacote = (): THREE.Group => monta((o) => {
  o.cor(0xf0973c, 0.7).cubo(0.6, 0.3, 0.44, 0, 0, 0, 0, 0, 0, 0.03).cor(0xfbd59a, 0.8).cubo(0.5, 0.012, 0.35, 0, 0.296, 0, 0, 0, 0, 0.004).cor(0xfff6e4, 0.8).tubo(0.115, 0.115, 0.012, 0, 0.15, 0.218, PI / 2, 0, 0, 28); patinha(o, 0, 0.14, 0.236, 1.15, 0xe2574b, true);
  for (const s of [-1, 1]) o.cor(0xd97f2b, 0.75).cubo(0.012, 0.13, 0.44, s * 0.33, 0.25, 0, 0, 0, s * -1.05, 0.004);
});
/** A lixeira de pedal: o corpo e a tampa, que abre sozinha quando o papel chega perto. */
export function lixeiraDeTampa(): { g: THREE.Group; tampa: THREE.Group } {
  const g = new THREE.Group(), tampa = new THREE.Group();
  g.add(monta((o) => { o.cor(0x62b356, 0.5).torno([[0.001, 0], [0.24, 0], [0.26, 0.03], [0.29, 0.6], [0.265, 0.6], [0.24, 0.05], [0.001, 0.05]], 0, 0, 0, 36).cor(0x3a2c24, 0.95).tubo(0.255, 0.255, 0.004, 0, 0.5, 0, 0, 0, 0, 30).cor(0x8a949c, 0.4).cubo(0.16, 0.025, 0.1, 0, 0.02, 0.3, 0.15, 0, 0, 0.01).cor(0xfff8ea, 0.7).tubo(0.13, 0.13, 0.02, 0, 0.32, 0.262, PI / 2 - 0.05, 0, 0, 28); patinha(o, 0, 0.31, 0.288, 1.2, 0x4b9440, true); }));
  tampa.add(monta((o) => { o.cor(0x4f9e44, 0.45).tubo(0.3, 0.31, 0.045, 0, 0, 0.29, 0, 0, 0, 36).bola(0.29, 0, 0.035, 0.29, 1, 0.24, 1).cor(0x8a949c, 0.4).aro(0.05, 0.014, 0, 0.1, 0.29, 0, 0, 0, PI, 16); })); tampa.position.set(0, 0.605, -0.29); g.add(tampa); return { g, tampa };
}
/** O contorno no chão que mostra onde vai o papel limpo. */
export const marca = (): THREE.Group => monta((o) => { const w = 0.5, h = 0.37; o.cor(0xffffff, 0.8, 'liso', 0.5); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) o.cubo(0.085, 0.008, 0.026, -w + 0.07 + (i * (w * 2 - 0.14)) / 6, 0.002, s * h, 0, 0, 0, 0.003); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) o.cubo(0.026, 0.008, 0.085, s * w, 0.002, -h + 0.07 + (i * (h * 2 - 0.14)) / 4, 0, 0, 0, 0.003); });
/** Uma gotinha que ficou no chão. */
export const gota = (q: Fez, k: number): THREE.Group => monta((o) => { o.cor(q === 'xixi' ? 0xf1d868 : 0xb08560, 0.35).bola(0.1, 0, 0.006, 0, 1.2, 0.07, 1, 0, 0, 0, 20).bola(0.05, 0.1 * cos(k), 0.006, 0.1 * sin(k), 1, 0.08, 1, 0, 0, 0, 14).bola(0.035, -0.11, 0.006, 0.05, 1, 0.08, 1, 0, 0, 0, 12); });
/** O banheiro visto de perto: azulejo, piso quadriculado, toalhas e uma prateleira com plantinha. */
export const banheirinho = (): THREE.Group => monta((o) => {
  o.cor(0xf3ead9, 0.55).cubo(12, 0.05, 7.4, 0, -0.05, 1.4, 0, 0, 0, 0.004);
  const n = economia.leve ? 6 : 8; for (let i = -n; i <= n; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) o.cor(0xbfe0de, 0.5).cubo(0.43, 0.004, 0.43, i * 0.44, 0.0002, -0.98 + j * 0.44, 0, 0, 0, 0.002);
  o.cor(0xfdf0d2, 0.95).cubo(12, 7, 0.1, 0, 0, -1.28, 0, 0, 0, 0.004);
  for (let l = 0; l < 5; l++) for (let i = -9; i <= 9; i++) o.cor((i + l) % 3 ? 0x8fd0cf : 0x7cc3c4, 0.25).cubo(0.3, 0.3, 0.02, i * 0.315, 0.06 + l * 0.315, -1.22, 0, 0, 0, 0.014);
  o.cor(0xffffff, 0.5).cubo(7, 0.07, 0.05, 0, 1.64, -1.21, 0, 0, 0, 0.02);
  // toalhas penduradas
  o.cor(0xb0784a, 0.7, 'madeira').barra([0.1, 2.62, -1.1], [1.3, 2.62, -1.1], 0.026, 0.026, 10); for (const x of [0.1, 1.3]) o.bola(0.045, x, 2.62, -1.1).barra([x, 2.62, -1.1], [x, 2.62, -1.22], 0.02, 0.02, 8);
  for (const [x, c, c2, h] of [[0.42, 0xe2574b, 0xf7c9bf, 0.78], [0.96, 0xf4c440, 0xfbe6a8, 0.66]] as const) o.cor(c, 0.95, 'pano').cubo(0.4, h, 0.07, x, 2.64 - h, -1.1, 0, 0, 0, 0.03).cor(c2, 0.95, 'pano').cubo(0.405, 0.06, 0.076, x, 2.76 - h, -1.1, 0, 0, 0, 0.02);
  // prateleira com a plantinha e o sabonete
  o.cor(0xc98d52, 0.7, 'madeira').cubo(1, 0.05, 0.24, -0.86, 2.36, -1.1, 0, 0, 0, 0.015).cor(0xd9714e, 0.7).torno([[0.001, 0], [0.09, 0], [0.12, 0.17], [0.1, 0.17], [0.001, 0.15]], -1.12, 2.41, -1.08, 22);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; o.cor(i % 2 ? 0x6fae57 : 0x86c069, 0.85).bola(0.085, -1.12 + cos(a) * 0.1, 2.66 + (i % 3) * 0.05, -1.08 + sin(a) * 0.05, 0.6, 1.3, 0.5, 0, 0, -cos(a) * 0.5, 12); }
  o.cor(0xf3a6bd, 0.5).tubo(0.075, 0.075, 0.2, -0.66, 2.41, -1.08, 0, 0, 0, 20).cor(0xffffff, 0.5).tubo(0.02, 0.02, 0.08, -0.66, 2.61, -1.08, 0, 0, 0, 10).cubo(0.09, 0.025, 0.035, -0.64, 2.68, -1.08, 0, 0, 0, 0.01);
});
