/** Os utensílios, os enfeites e os catorze pratos prontos do caderno de receitas. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import type { Vasilha } from '../negocio/pecas';

type O = Obra;
const { cos, sin, PI, sqrt } = Math, q = PI / 2;
const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const C = { louca: 0xfff6e8, azul: 0x5aa9c9, madeira: 0xc98d52, escura: 0x8a5a30, dourado: 0xe9b04e, queijo: 0xf8d35a, tomate: 0xd9483b, folha: 0x5c9a3f };
/** Espalha de um jeito que parece à mão, mas dá sempre igual. */
const espalha = (n: number, r: number, f: (x: number, z: number, i: number) => void): void => { for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * sqrt((i + 0.35) / n); f(cos(a) * d, sin(a) * d, i); } };

/* ---------- utensílios ---------- */
export function frigideira(): Vasilha {
  const g = new THREE.Group(), massa = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 40).translate(0, 0.018, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }));
  massa.receiveShadow = massa.castShadow = true; massa.visible = false; massa.position.y = 0.14;
  g.add(monta((o) => {
    o.cor(0x5b6166, 0.5).cubo(0.8, 0.09, 0.56, 0, 0, 0, 0, 0, 0, 0.03); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; o.cor(0x4fb3f0, 0.4, 'liso', 0.9, 0.1 + i * 0.07).bola(0.022, cos(a) * 0.19, 0.1, sin(a) * 0.19, 1, 1.5, 1, 0, 0, 0, 8); }
    o.cor(0x3f4549, 0.42).torno([[0.001, 0.115], [0.29, 0.115], [0.345, 0.195], [0.352, 0.2], [0.335, 0.2], [0.285, 0.137], [0.001, 0.135]], 0, 0, 0, 44).cor(0x9aa4aa, 0.3).cubo(0.08, 0.03, 0.05, 0.365, 0.165, 0.02).cor(0xe8705a, 0.45).capsula(0.03, 0.26, 0.56, 0.185, 0.02, 0, 0, q);
  }), massa);
  return { g, massa, boca: new THREE.Vector3(0, 0.2, 0), raio: 0.3, fundo: 0.14, alto: 1 };
}
export const espatula = (): THREE.Group => monta((o) => o.cor(0x3f4549, 0.4).cubo(0.2, 0.012, 0.2, 0, 0, 0, 0, 0, 0, 0.02).cor(0xc08a4e, 0.7, 'madeira').barra([0, 0.01, 0.1], [0, 0.16, 0.5], 0.018, 0.024));
export const rolo = (): THREE.Group => monta((o) => { o.cor(0xd9a565, 0.7, 'madeira').tubo(0.075, 0.075, 0.58, -0.29, 0.075, 0, 0, 0, -q, 26).cor(0xe8705a, 0.5); for (const l of [-1, 1]) o.capsula(0.03, 0.1, l * 0.37, 0.075, 0, 0, 0, q); });
export const saleiro = (): THREE.Group => monta((o) => { o.cor(0xe9f5fa, 0.2).torno([[0.001, 0], [0.075, 0], [0.085, 0.02], [0.062, 0.17], [0.001, 0.17]], 0, 0, 0, 24).cor(0xc9d1d6, 0.3).torno([[0.001, 0.17], [0.068, 0.17], [0.066, 0.21], [0.03, 0.235], [0.001, 0.238]], 0, 0, 0, 24).cor(0xffffff, 0.9).tubo(0.06, 0.07, 0.08, 0, 0.015, 0, 0, 0, 0, 20); });
export const xicara = (cor: number): THREE.Group => monta((o) => o.cor(C.azul, 0.35).torno([[0.001, 0], [0.09, 0], [0.12, 0.03], [0.13, 0.17], [0.121, 0.17], [0.11, 0.03], [0.001, 0.02]], 0, 0, 0, 30).aro(0.05, 0.014, 0.15, 0.09, 0).cor(cor, 0.9).tubo(0.118, 0.1, 0.12, 0, 0.03, 0, 0, 0, 0, 28).bola(0.115, 0, 0.15, 0, 1, 0.28, 1));
/** O ovo inteiro e, depois de quebrado, as duas casquinhas com a gema. */
export const ovo = (): THREE.Group => monta((o) => o.cor(0xf3d3ae, 0.5).bola(0.085, 0, 0.1, 0, 1, 1.25, 1));
export const casca = (l: number): THREE.Group => monta((o) => { o.cor(0xf3d3ae, 0.5).geo(new THREE.SphereGeometry(0.085, 22, 12, 0, 2 * PI, 0, q), new THREE.Matrix4().makeRotationZ(l > 0 ? -q : q)).cor(0xfffaf0, 0.6).geo(new THREE.SphereGeometry(0.078, 22, 12, 0, 2 * PI, 0, q).scale(-1, 1, 1), new THREE.Matrix4().makeRotationZ(l > 0 ? -q : q)); });
export const gema = (): THREE.Group => monta((o) => o.cor(0xfdf6e6, 0.25).bola(0.085, 0, 0.02, 0, 1, 0.3, 1).cor(0xf9b52e, 0.25).bola(0.048, 0, 0.045, 0, 1, 0.75, 1));
/** Um saco ou uma jarra do que se mede. */
export const saco = (id: string, cor: number): THREE.Group => monta((o) => (id === 'leite'
  ? o.cor(0xe9f5fa, 0.15).torno([[0.001, 0], [0.13, 0], [0.16, 0.05], [0.13, 0.28], [0.15, 0.34], [0.14, 0.34], [0.12, 0.28], [0.145, 0.05], [0.001, 0.02]], 0, 0, 0, 30).cor(cor, 0.4).torno([[0.001, 0.02], [0.12, 0.02], [0.142, 0.06], [0.122, 0.25], [0.001, 0.25]], 0, 0, 0, 30).cor(0xe9f5fa, 0.15).aro(0.08, 0.018, 0.17, 0.18, 0)
  : o.cor(0xe9cfa0, 0.95, 'pano').torno([[0.001, 0], [0.15, 0], [0.19, 0.08], [0.175, 0.26], [0.19, 0.32], [0.17, 0.32], [0.15, 0.26], [0.001, 0.25]], 0, 0, 0, 26).cor(cor, 0.95).bola(0.15, 0, 0.25, 0, 1, 0.42, 1).cor(0xe8705a, 0.8, 'pano').aro(0.178, 0.014, 0, 0.26, 0, q)));
export const tampaPanela = (): THREE.Group => monta((o) => o.cor(0xd9483f, 0.32).torno([[0.001, 0.07], [0.12, 0.062], [0.27, 0.025], [0.318, 0], [0.3, -0.004], [0.001, 0.04]], 0, 0, 0, 40).cor(0x33383b, 0.5).bola(0.045, 0, 0.1, 0));

/* ---------- enfeites ---------- */
const ENFEITE: Record<string, (o: O) => void> = {
  morango: (o) => o.cor(0xe03a48, 0.4).bola(0.048, 0, 0.025, 0, 0.9, 0.62, 1.1).cor(0xf9b9b4, 0.5).bola(0.026, 0, 0.05, 0, 0.8, 0.25, 1.1).cor(C.folha, 0.8).bola(0.02, 0, 0.032, -0.05, 1.2, 0.5, 0.6),
  kiwi: (o) => { o.cor(0x8a6a3c, 0.8).tubo(0.052, 0.052, 0.02, 0, 0, 0, 0, 0, 0, 20).cor(0x9ccb52, 0.4).tubo(0.046, 0.046, 0.023, 0, 0, 0, 0, 0, 0, 20).cor(0xf4f3cf, 0.6).tubo(0.016, 0.016, 0.026, 0, 0, 0, 0, 0, 0, 12).cor(0x2f2a20, 0.5); for (let i = 0; i < 7; i++) o.bola(0.005, cos(i * 0.9) * 0.026, 0.024, sin(i * 0.9) * 0.026, 1, 1, 1, 0, 0, 0, 5); },
  salsinha: (o) => { o.cor(0x4f9440, 0.8); for (const [x, z] of [[0, 0.018], [0.02, -0.01], [-0.02, -0.01]]) o.bola(0.017, x, 0.012, z, 1, 0.45, 1, 0, 0, 0, 8); },
  coco: (o) => o.cor(0xffffff, 0.8).capsula(0.009, 0.06, 0, 0.012, 0, 0, 0.4, q).capsula(0.008, 0.045, 0.012, 0.018, 0.022, 0, 1.6, q).capsula(0.008, 0.04, -0.014, 0.016, -0.014, 0, -0.7, q),
  queijo: (o) => o.cor(C.queijo, 0.5).cubo(0.062, 0.036, 0.05, 0, 0, 0, 0, 0.5, 0, 0.012).cubo(0.045, 0.03, 0.04, 0.045, 0, 0.025, 0, -0.4, 0, 0.01),
  tomate: (o) => { o.cor(0xd0392e, 0.4).tubo(0.058, 0.058, 0.018, 0, 0, 0, 0, 0, 0, 22).cor(0xf07a5c, 0.45).tubo(0.048, 0.048, 0.021, 0, 0, 0, 0, 0, 0, 20).cor(0xf9c06a, 0.5); for (let i = 0; i < 6; i++) o.bola(0.008, cos(i * 1.05) * 0.028, 0.021, sin(i * 1.05) * 0.028, 1, 0.5, 1.6, 0, 0, 0, 6); },
  folha: (o) => { for (const a of [0.3, 2.2, 4.3]) o.cor(0x4f9440, 0.7).bola(0.04, cos(a) * 0.035, 0.014, sin(a) * 0.035, 1.3, 0.22, 0.75, 0, -a, 0.12, 12); },
  granulado: (o) => { const c = [0xf29ab6, 0xffd23f, 0x59b7f0, 0x8fd05a]; for (let i = 0; i < 4; i++) o.cor(c[i], 0.4).capsula(0.009, 0.03, cos(i * 1.7) * 0.03, 0.01, sin(i * 1.7) * 0.03, 0, i * 1.1, q); },
  canela: (o) => { o.cor(0x9a5a2c, 0.9); for (let i = 0; i < 9; i++) o.bola(0.009, cos(i * 2.4) * 0.016 * sqrt(i), 0.004, sin(i * 2.4) * 0.016 * sqrt(i), 1, 0.5, 1, 0, 0, 0, 6); },
};
export const enfeite = (id: string): THREE.Group => monta(ENFEITE[id] ?? ENFEITE.morango);

/* ---------- pratos ---------- */
const pires = (o: O, r = 0.42): void => { o.cor(C.louca, 0.28).torno([[0.001, 0], [r * 0.6, 0], [r * 0.68, 0.012], [r, 0.05], [r, 0.058], [r * 0.7, 0.026], [0.001, 0.02]], 0, 0, 0, 46).cor(C.azul, 0.35).aro(r * 0.94, 0.006, 0, 0.052, 0, q); };
const cumbuca = (o: O, r = 0.36): void => { o.cor(C.louca, 0.28).torno([[0.001, 0], [r * 0.45, 0], [r * 0.5, 0.02], [r * 0.9, 0.1], [r, 0.2], [r, 0.208], [r * 0.94, 0.2], [r * 0.84, 0.11], [0.001, 0.05]], 0, 0, 0, 46).cor(C.azul, 0.35).aro(r * 0.965, 0.008, 0, 0.16, 0, q); };
export interface Prato { /** A louça, a tábua ou a forma. */ louca(o: O, cru: boolean): void; faz(o: O, cru: boolean): void; /** Até onde vai o enfeite. */ raio: number; /** A altura da comida a `r` do meio. */ alto(r: number): number; /** A cor da garfada. */ cor: number; /** Líquido: só baixa. */ baixa?: boolean }
const liso = (y: number) => () => y;
export const PRATOS: Record<string, Prato> = {
  frutas: { raio: 0.25, alto: (r) => 0.24 - r * 0.16, cor: 0xe03a48, louca: (o) => void o.cor(0xdff1f7, 0.12).torno([[0.001, 0], [0.16, 0], [0.18, 0.02], [0.32, 0.11], [0.37, 0.23], [0.36, 0.236], [0.31, 0.12], [0.001, 0.03]], 0, 0, 0, 46), faz: (o) => { espalha(30, 0.29, (x, z, i) => { const c = [0xe03a48, 0xfbecb4, 0x7d3f9a, 0xf9a653, 0xf58a93][i % 5], y = 0.19 - (x * x + z * z) * 0.7; if (i % 5 === 2) o.cor(c, 0.35).bola(0.045, x, y, z); else o.cor(c, 0.45).cubo(0.075, 0.06, 0.07, x, y - 0.03, z, 0.3 * sin(i), i, 0.2 * cos(i), 0.018); }); } },
  vitamina: { raio: 0.1, alto: liso(0.42), cor: 0xf4a3b4, baixa: true, louca: (o) => { for (const l of [-1, 1]) o.em(l * 0.17, 0, l * -0.02, () => { o.cor(0xe3f2f8, 0.15).tubo(0.095, 0.095, 0.018, 0, 0, 0, 0, 0, 0, 30).aro(0.126, 0.007, 0, 0.39, 0, PI / 2).cor(0xffffff, 0.5).barra([0.03, 0.12, 0], [0.09, 0.58, -0.02], 0.013).cor(0xe2574c, 0.5); for (let i = 0; i < 5; i++) o.tubo(0.0142, 0.0142, 0.03, 0.045 + i * 0.011, 0.24 + i * 0.078, -0.005 - i * 0.003, 0, 0, -0.13); }); }, faz: (o) => { for (const l of [-1, 1]) o.em(l * 0.17, 0, l * -0.02, () => o.cor(0xf4a3b4, 0.35).torno([[0.001, 0.02], [0.085, 0.02], [0.112, 0.34], [0.001, 0.35]], 0, 0, 0, 30).cor(0xffe3ea, 0.5).bola(0.1, 0, 0.35, 0, 1, 0.3, 1).cor(0xe03a48, 0.4).bola(0.045, -0.09, 0.41, 0.03, 0.9, 1.1, 0.9)); } },
  panqueca: { raio: 0.2, alto: liso(0.225), cor: 0xe6a64f, louca: (o) => pires(o), faz: (o) => { for (let i = 0; i < 4; i++) o.cor(i % 2 ? 0xe6a64f : 0xdf9a44, 0.75).tubo(0.27 - i * 0.008, 0.27 - i * 0.008, 0.044, sin(i * 2) * 0.012, 0.024 + i * 0.047, cos(i * 2) * 0.012, 0, 0, 0, 40).cor(0xf9dc9a, 0.8).aro(0.268 - i * 0.008, 0.014, sin(i * 2) * 0.012, 0.046 + i * 0.047, cos(i * 2) * 0.012, q); o.cor(0xd98a1e, 0.12).bola(0.2, 0, 0.212, 0, 1, 0.09, 0.95); for (const [a, h] of [[0.4, 0.13], [1.5, 0.09], [2.7, 0.15], [4.4, 0.1]]) o.capsula(0.026, h, cos(a) * 0.262, 0.2 - h / 2 - 0.02, sin(a) * 0.262); } },
  omelete: { raio: 0.2, alto: (r) => 0.115 - r * 0.12, cor: 0xf6c945, louca: (o) => pires(o), faz: (o) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.31, 0, PI, false); s.closePath(); o.cor(0xf6c945, 0.6).forma(s, 0.07, 0, 0.03, 0.12, -q, 0, 0, 1, 0.022).cor(0xe9a83a, 0.7).bola(0.29, 0, 0.09, 0.09, 1, 0.09, 0.3).cor(C.queijo, 0.4).capsula(0.03, 0.4, 0, 0.055, 0.135, 0, 0, q).cor(0xfae08a, 0.5); espalha(9, 0.2, (x, z) => o.bola(0.035, x, 0.115, z * 0.6 - 0.03, 1, 0.3, 1, 0, 0, 0, 10)); } },
  sopa: { raio: 0.24, alto: liso(0.158), cor: 0xf09a3c, louca: (o) => cumbuca(o), faz: (o) => { o.cor(0xf09a3c, 0.3).tubo(0.325, 0.3, 0.06, 0, 0.1, 0, 0, 0, 0, 44); espalha(13, 0.26, (x, z, i) => { if (i % 2) o.cor(0xf08a35, 0.5).tubo(0.042, 0.042, 0.02, x, 0.15, z, 0.15, 0, 0.1, 18).cor(0xf9a653, 0.5).tubo(0.024, 0.024, 0.022, x, 0.152, z, 0.15, 0, 0.1, 14); else o.cor(0xf9df7d, 0.5).bola(0.018, x, 0.162, z).bola(0.017, x + 0.03, 0.16, z + 0.02); }); } },
  tapioca: { raio: 0.2, alto: (r) => 0.1 - r * 0.08, cor: 0xfffdf6, louca: (o) => pires(o), faz: (o) => { const s = new THREE.Shape(); s.absarc(0, 0, 0.32, 0, PI, false); s.closePath(); o.cor(0xfffdf6, 0.95).forma(s, 0.022, 0, 0.03, 0.13, -q, 0, 0, 1, 0.012).cor(C.queijo, 0.45).forma(s, 0.02, 0, 0.055, 0.125, -q, 0, 0, 0.95, 0.008).cor(0xfffdf6, 0.95).forma(s, 0.022, 0, 0.08, 0.115, -q, 0, 0, 0.99, 0.012); espalha(8, 0.22, (x, z) => o.cor(0xf0dcb4, 0.95).bola(0.024, x, 0.106, z * 0.55 - 0.03, 1, 0.2, 1, 0, 0, 0, 8)); } },
  cuscuz: { raio: 0.17, alto: (r) => 0.27 - r * r * 3.4, cor: 0xf3c53c, louca: (o) => pires(o), faz: (o) => { o.cor(0xf3c53c, 0.95, 'palha').torno([[0.001, 0.02], [0.25, 0.02], [0.245, 0.09], [0.21, 0.18], [0.15, 0.245], [0.07, 0.268], [0.001, 0.272]], 0, 0, 0, 40); espalha(64, 0.23, (x, z, i) => o.cor(i % 3 ? 0xffe98f : 0xdba122, 0.95).bola(0.013, x, 0.274 - (x * x + z * z) * 3.3, z, 1, 0.8, 1, 0, 0, 0, 6)); o.cor(0xfff0a8, 0.3).cubo(0.09, 0.045, 0.08, 0.31, 0.03, 0.12, 0, 0.5, 0, 0.012); } },
  macarrao: { raio: 0.2, alto: (r) => 0.2 - r * 0.28, cor: 0xe8853f, louca: (o) => pires(o, 0.44), faz: (o) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 0.05 + (i % 6) * 0.034; o.cor(i % 3 ? 0xf6d885 : 0xefc766, 0.6).aro(0.115 + (i % 4) * 0.022, 0.014, cos(a) * d, 0.045 + (1 - d / 0.24) * 0.075, sin(a) * d, q + sin(i) * 0.28, cos(i * 1.7) * 0.28, 0, PI * 2, 22); } o.cor(C.tomate, 0.35).bola(0.17, 0, 0.14, 0, 1, 0.36, 0.95).bola(0.09, 0.13, 0.11, 0.06, 1, 0.4, 1).bola(0.08, -0.12, 0.115, -0.05, 1, 0.4, 1).cor(0xf07a5c, 0.4); espalha(7, 0.14, (x, z) => o.bola(0.026, x, 0.197 - (x * x + z * z) * 1.6, z)); } },
  paoqueijo: { raio: 0.2, alto: liso(0.14), cor: 0xefbe62, louca: (o, cru) => void (cru ? o.cor(0x9aa4aa, 0.3).cubo(0.78, 0.02, 0.52, 0, 0, 0, 0, 0, 0, 0.01).cubo(0.78, 0.04, 0.02, 0, 0, 0.25).cubo(0.78, 0.04, 0.02, 0, 0, -0.25) : o.cor(0xb98440, 1, 'palha').torno([[0.001, 0], [0.29, 0], [0.37, 0.1], [0.385, 0.11], [0.35, 0.11], [0.27, 0.03], [0.001, 0.02]], 0, 0, 0, 40)), faz: (o, cru) => { const l = cru ? [[-0.26, -0.12], [0, -0.12], [0.26, -0.12], [-0.26, 0.13], [0, 0.13], [0.26, 0.13]] : [[0, 0], [0.2, 0.02], [-0.19, 0.05], [0.07, 0.19], [-0.1, -0.18], [0.13, -0.17], [-0.12, 0.2], [0.06, 0.05]]; l.forEach(([x, z], i) => { const y = cru ? 0.07 : i === 7 ? 0.2 : 0.1; o.cor(cru ? 0xfdf3d6 : 0xefbe62, 0.75).bola(cru ? 0.08 : 0.105, x, y, z, 1, 0.82, 1); if (!cru) o.cor(0xd9953c, 0.8).bola(0.062, x + 0.015, y + 0.055, z, 1, 0.42, 1).cor(0xfae3a4, 0.8).bola(0.02, x - 0.05, y + 0.05, z + 0.045); }); } },
  pizza: { raio: 0.29, alto: liso(0.066), cor: 0xf2b84a, louca: (o) => void o.cor(C.madeira, 0.75, 'madeira').tubo(0.45, 0.45, 0.025, 0, 0, 0, 0, 0, 0, 46).cubo(0.24, 0.025, 0.13, 0.5, 0, 0, 0, 0, 0, 0.012), faz: (o, cru) => { o.cor(cru ? 0xf6e6c4 : 0xe3a552, 0.85).tubo(0.38, 0.39, 0.03, 0, 0.026, 0, 0, 0, 0, 46).aro(0.365, 0.034, 0, 0.055, 0, q, 0, 0, PI * 2, 46).cor(C.tomate, 0.45).tubo(0.335, 0.335, 0.012, 0, 0.052, 0, 0, 0, 0, 44); if (!cru) { o.cor(0xb9742e, 0.9); for (let i = 0; i < 11; i++) o.bola(0.026, cos(i * 0.62) * 0.372, 0.082, sin(i * 0.62) * 0.372, 1, 0.3, 1, 0, 0, 0, 8); o.cor(0xf9d978, 0.35); espalha(14, 0.29, (x, z, i) => o.bola(0.062 + (i % 3) * 0.012, x, 0.062, z, 1, 0.16, 0.85)); } } },
  bolo: { raio: 0.25, alto: liso(0.33), cor: 0xeb9a3c, louca: (o, cru) => void (cru ? o.cor(0x9aa4aa, 0.3).torno([[0.001, 0], [0.3, 0], [0.335, 0.17], [0.345, 0.17], [0.31, -0.006], [0.001, -0.006]], 0, 0.006, 0, 44) : o.cor(0xfff4e4, 0.3).torno([[0.001, 0], [0.16, 0], [0.13, 0.03], [0.05, 0.06], [0.05, 0.075], [0.4, 0.085], [0.405, 0.095], [0.001, 0.1]], 0, 0, 0, 46)), faz: (o, cru) => { if (cru) { o.cor(0xf6b04e, 0.5).tubo(0.325, 0.3, 0.12, 0, 0.02, 0, 0, 0, 0, 44); return; } o.cor(0xeb9a3c, 0.85).tubo(0.31, 0.315, 0.19, 0, 0.1, 0, 0, 0, 0, 46).cor(0x5a2f1c, 0.22).tubo(0.318, 0.322, 0.04, 0, 0.285, 0, 0, 0, 0, 46); for (let i = 0; i < 15; i++) { const a = i * 0.42, h = 0.05 + (i * 7 % 5) * 0.022; o.capsula(0.026, h, cos(a) * 0.312, 0.29 - h / 2, sin(a) * 0.312); } } },
  almoco: { raio: 0.13, alto: liso(0.105), cor: 0xfffdf4, louca: (o) => pires(o, 0.46), faz: (o) => { espalha(60, 0.15, (x, z, i) => o.cor(i % 4 ? 0xfffdf4 : 0xf4ecd8, 0.8).bola(0.02, x - 0.17, 0.12 - (x * x + z * z) * 3, z - 0.06, 1.7, 0.8, 0.8, 0, i, 0, 7)); o.cor(0xfffdf4, 0.8).bola(0.15, -0.17, 0.04, -0.06, 1, 0.45, 1).cor(0x6b3a22, 0.3).bola(0.15, 0.17, 0.035, -0.08, 1.05, 0.3, 0.95); espalha(22, 0.13, (x, z, i) => o.cor(i % 3 ? 0x7d4526 : 0x97572f, 0.35).bola(0.024, x + 0.17, 0.08, z - 0.08, 1.3, 0.8, 0.9, 0, i, 0, 9)); for (let i = 0; i < 9; i++) o.cor([0x8cc862, 0x6fae4e, 0xa6d676][i % 3], 0.7).bola(0.085, (i - 4) * 0.055, 0.055 + (i % 2) * 0.02, 0.2 + sin(i * 2) * 0.03, 1, 0.28, 0.75, 0.25 * cos(i), i, 0.2 * sin(i), 12); for (let i = 0; i < 5; i++) o.cor(0xf08a35, 0.5).tubo(0.034, 0.034, 0.014, (i - 2) * 0.09, 0.092, 0.16 + (i % 2) * 0.05, 0.2, 0, 0.1, 16); } },
  canjica: { raio: 0.24, alto: liso(0.156), cor: 0xfdf4e2, louca: (o) => cumbuca(o), faz: (o) => { o.cor(0xfdf4e2, 0.35).tubo(0.325, 0.3, 0.055, 0, 0.1, 0, 0, 0, 0, 44); espalha(26, 0.28, (x, z, i) => o.cor(i % 3 ? 0xfff9ec : 0xf6e3b8, 0.55).bola(0.027, x, 0.152, z, 1.15, 0.75, 0.9, 0, i, 0, 9)); } },
  torta: { raio: 0.24, alto: liso(0.135), cor: 0xe2a552, louca: (o) => void o.cor(0x9aa4aa, 0.35).torno([[0.001, 0], [0.3, 0], [0.385, 0.085], [0.395, 0.085], [0.31, -0.008], [0.001, -0.008]], 0, 0.008, 0, 46), faz: (o, cru) => { const c = cru ? 0xf6e2ba : 0xe0a24a; o.cor(c, 0.85).torno([[0.001, 0.015], [0.29, 0.015], [0.37, 0.085], [0.36, 0.1], [0.001, 0.1]], 0, 0, 0, 46).cor(0xe2a552, 0.3).tubo(0.335, 0.335, 0.02, 0, 0.09, 0, 0, 0, 0, 44).cor(c, 0.85); for (let i = -2; i <= 2; i++) { const w = 2 * sqrt(0.335 * 0.335 - (i * 0.125) ** 2); o.cubo(w, 0.018, 0.055, 0, 0.108, i * 0.125, 0, 0, 0, 0.008).cubo(0.055, 0.018, w, i * 0.125, 0.12, 0, 0, 0, 0, 0.008); } for (let i = 0; i < 26; i++) o.bola(0.036, cos(i * 0.2417) * 0.352, 0.105, sin(i * 0.2417) * 0.352, 1, 0.75, 1, 0, 0, 0, 10); } },
};
/** O prato em duas partes: a louça fica, a comida (com os enfeites dentro) vai acabando. */
export function prato(id: string, cru = false): { g: THREE.Group; louca: THREE.Group; comida: THREE.Group } {
  const g = new THREE.Group(), louca = monta((o) => PRATOS[id].louca(o, cru)), comida = new THREE.Group();
  comida.add(monta((o) => PRATOS[id].faz(o, cru))); g.add(louca, comida);
  if (id === 'vitamina') for (const l of [-1, 1]) { const v = new THREE.Mesh(new THREE.LatheGeometry([[0.095, 0.004], [0.128, 0.39]].map(([a, b]) => new THREE.Vector2(a, b)), 32), new THREE.MeshStandardMaterial({ color: 0xdff4fb, roughness: 0.08, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })); v.position.set(l * 0.17, 0, l * -0.02); v.renderOrder = 2; louca.add(v); } // copo de vidro de verdade
  return { g, louca, comida };
}
/** O prato com os enfeites no lugar, para a foto do caderno. */
export function pronto(id: string, cobre: string[]): THREE.Group {
  const { g, comida } = prato(id), p = PRATOS[id];
  cobre.forEach((x, k) => espalha(k ? 4 : 6, p.raio * 0.92, (a, b, i) => { const c = enfeite(x), t = k * 1.3, px = a * cos(t) - b * sin(t), pz = a * sin(t) + b * cos(t); c.position.set(px, p.alto(Math.hypot(px, pz)), pz); c.rotation.y = i * 1.7; comida.add(c); }));
  return g;
}

/* ---------- na vasilha ---------- */
/** O que não vem da despensa e se põe inteiro na panela. */
const INTEIRO: Record<string, (o: O) => void> = {
  macarrao: (o) => { o.cor(0xf3d27c, 0.6); for (let i = 0; i < 22; i++) o.barra([cos(i * 2.4) * 0.014 * sqrt(i), 0.005, sin(i * 2.4) * 0.014 * sqrt(i)], [cos(i * 2.4) * 0.018 * sqrt(i), 0.42, sin(i * 2.4) * 0.018 * sqrt(i)], 0.007); o.cor(0xd9654f, 0.7, 'pano').tubo(0.08, 0.08, 0.06, 0, 0.17, 0, 0, 0, 0, 20); },
  tomate: (o) => { for (const [x, z, k] of [[-0.07, 0, 1], [0.09, 0.04, 0.9]]) { o.cor(C.tomate, 0.3).bola(0.1 * k, x, 0.09 * k, z, 1.05, 0.88, 1.05).cor(C.folha, 0.7); for (let i = 0; i < 5; i++) o.bola(0.024, x + cos(i * 1.26) * 0.026, 0.176 * k, z + sin(i * 1.26) * 0.026, 1.3, 0.3, 0.6, 0, -i * 1.26, 0, 8); } },
};
export const inteiro = (id: string): THREE.Group | null => (INTEIRO[id] ? monta(INTEIRO[id]) : null);
export const COR_NOVA: Record<string, [number, number]> = { macarrao: [0xf3d27c, 0xf6dc94], tomate: [C.tomate, 0xe2604a] };
/** Pedacinhos que boiam ou enchem a vasilha. */
export const pedacos = (id: string, cor: number, n: number, r: number, vez: number): THREE.Group => monta((o) => {
  espalha(n, r, (a, b, i) => {
    const t = vez * 1.1, x = a * cos(t) - b * sin(t), z = a * sin(t) + b * cos(t), y = sin(i * 5 + vez) * 0.012;
    if (id === 'macarrao') { o.cor(cor, 0.55).aro(0.07 + (i % 3) * 0.014, 0.0095, x * 0.7, y + 0.01, z * 0.7, q + sin(i) * 0.25, cos(i) * 0.25, 0, PI * 2, 20); return; }
    if (id === 'uva' || id === 'milho') { o.cor(cor, 0.35).bola(id === 'uva' ? 0.04 : 0.02, x, y + 0.012, z, 1, 1, 1, 0, 0, 0, 12); return; }
    if (id === 'alface') { o.cor(cor, 0.7).bola(0.055, x, y + 0.01, z, 1.2, 0.25, 0.8, sin(i) * 0.3, i, 0, 10); return; }
    if (id === 'coco') { o.cor(cor, 0.8).capsula(0.009, 0.05, x, y + 0.012, z, 0, i, q); return; }
    o.cor(cor, 0.45).cubo(0.062, 0.05, 0.058, x, y - 0.018, z, 0.25 * sin(i), i, 0.2 * cos(i), 0.015);
  });
});

/* ---------- figuras ---------- */
/** O caderno, com um garfo e uma colher na capa. */
const caderno = (): THREE.Group => monta((o) => {
  o.cor(0xd9654f, 0.75, 'pano').cubo(0.62, 0.8, 0.09, 0, 0, 0, 0, 0, 0, 0.03).cor(0xfff6e2, 0.9).cubo(0.56, 0.75, 0.1, 0.05, 0.025, 0, 0, 0, 0, 0.012).cor(0xd9654f, 0.75, 'pano').cubo(0.62, 0.8, 0.03, 0, 0, 0.055, 0, 0, 0, 0.012).cor(0xfff1cf, 0.8).tubo(0.2, 0.2, 0.014, 0.02, 0.42, 0.067, q, 0, 0, 40);
  o.cor(0x8a5a30, 0.6).capsula(0.016, 0.2, -0.045, 0.39, 0.09).bola(0.045, -0.045, 0.51, 0.09, 0.8, 1.15, 0.35).capsula(0.016, 0.2, 0.085, 0.39, 0.09); for (const x of [-0.028, 0, 0.028]) o.capsula(0.008, 0.07, 0.085 + x, 0.53, 0.09); o.capsula(0.012, 0.04, 0.085, 0.495, 0.09, 0, 0, q);
  o.cor(C.dourado, 0.4); for (let i = 0; i < 5; i++) o.aro(0.05, 0.013, -0.31, 0.12 + i * 0.14, 0, q); o.cor(0x5aa9c9, 0.8, 'pano').cubo(0.05, 0.2, 0.012, 0.18, -0.09, 0);
});
export const FOTOS_RECEITAS = [...Object.keys(PRATOS).map((x) => `rc_${x}`), 'rc_caderno'];
export const retratosReceitas = (enfeites: (id: string) => string[], so?: string[]): [string, THREE.Object3D, number, number][] => FOTOS_RECEITAS.filter((x) => !so || so.includes(x)).map((x) => { const id = x.slice(3); return id === 'caderno' ? [x, caderno(), -0.42, 0.12] : [x, pronto(id, enfeites(id)), 0.35, ['vitamina', 'bolo', 'cuscuz'].includes(id) ? 0.4 : 0.72]; });
