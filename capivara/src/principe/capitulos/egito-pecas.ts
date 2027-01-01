/** As peças do capítulo 5: as paredes da pirâmide, a tocha, a porta de pedra, os desenhos do segredo, o tesouro, a múmia de faixas e o escuro com buracos de luz. */
import * as THREE from 'three';
import { economia, estrela, Obra as Base } from '../../festas/obra';

const { PI, sin, cos } = Math;
/** Aqui os blocos são medidos pelo meio, e não pela base. */
class Obra extends Base { override cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { const q = new THREE.Vector3(0, -h / 2, 0).applyEuler(new THREE.Euler(rx, ry, rz)); return super.cubo(w, h, d, x + q.x, y + q.y, z + q.z, rx, ry, rz, r); } }
/** O lado de uma casa do labirinto e a altura da parede. */
export const C = 0.94, ALTO = 0.5;
export const DESENHOS = ['sol', 'gato', 'piramide', 'palmeira', 'jarro', 'estrela', 'peixe'] as const;
export type Desenho = (typeof DESENHOS)[number];
const AREIA = 0xd8b47c, AREIA2 = 0xe9cd9a, BARRO = 0xb9854f, AZUL = 0x3f9fb0, OURO = 0xf0b83a, TERRA = 0xc4603c;
const semSombra = <T extends THREE.Object3D>(g: T): T => { g.traverse((m) => { m.castShadow = false; }); return g; };
const monta = (f: (o: Obra) => unknown): THREE.Group => { const o = new Obra(); f(o); return semSombra(o.fecha()); };
const tri = (p: [number, number][]): THREE.Shape => { const s = new THREE.Shape(); p.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); }); s.closePath(); return s; };

/** Um desenho em relevo, virado para nós, com uns 0,8 de largura. */
function risca(o: Obra, e: Desenho): void {
  if (e === 'sol') { o.cor(OURO, 0.4).tubo(0.21, 0.21, 0.07, 0, 0, 0, PI / 2, 0, 0, 30); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; o.capsula(0.032, 0.1, sin(a) * 0.32, cos(a) * 0.32, 0.03, 0, 0, -a); } o.cor(0xffd978, 0.4).tubo(0.14, 0.14, 0.02, 0, 0, 0.068, PI / 2, 0, 0, 26); }
  else if (e === 'gato') {
    o.cor(0x4d3b66, 0.6).bola(0.2, 0, -0.17, 0.02, 1, 1.15, 0.4).bola(0.165, 0, 0.16, 0.05, 1.08, 0.95, 0.45).forma(tri([[-0.17, 0.2], [-0.15, 0.4], [-0.03, 0.29]]), 0.05, 0, 0, 0.05).forma(tri([[0.17, 0.2], [0.15, 0.4], [0.03, 0.29]]), 0.05, 0, 0, 0.05).fio([[0.17, -0.3, 0.03], [0.34, -0.26, 0.03], [0.34, -0.06, 0.03], [0.27, 0.02, 0.03]], 0.035, 20);
    o.cor(0xffe27a, 0.3).bola(0.036, -0.065, 0.18, 0.12, 1, 1.25, 0.5).bola(0.036, 0.065, 0.18, 0.12, 1, 1.25, 0.5).cor(0xf3a6bd, 0.5).bola(0.02, 0, 0.11, 0.13, 1.3, 0.8, 0.6);
  } else if (e === 'piramide') o.cor(0xf1cf83, 0.7).forma(tri([[-0.38, -0.28], [0.08, -0.28], [0, 0.34]]), 0.07, 0, 0, 0.03).cor(0xcf9647, 0.7).forma(tri([[0.08, -0.28], [0.38, -0.2], [0, 0.34]]), 0.07, 0, 0, 0.03).cor(OURO, 0.3).forma(tri([[-0.075, 0.2], [0.085, 0.2], [0, 0.36]]), 0.1, 0, 0, 0.04, 0, 0, 0, 1, 0.01);
  else if (e === 'palmeira') { o.cor(0xa8713f, 0.85).fio([[-0.06, -0.36, 0.03], [-0.02, -0.1, 0.03], [0.03, 0.12, 0.03]], 0.042, 18); for (const [a, l] of [[-1.5, 0.3], [-0.75, 0.32], [0, 0.26], [0.75, 0.32], [1.5, 0.3]]) o.cor(a ? 0x4f9e4a : 0x6bb75a, 0.7).bola(0.15, 0.03 + sin(a) * l * 0.55, 0.16 + cos(a) * l * 0.5 - Math.abs(a) * 0.03, 0.04, 0.42, 1.15, 0.3, 0, 0, -a * 1.1); o.cor(0x8a5a33, 0.6).bola(0.042, -0.02, 0.1, 0.1).bola(0.042, 0.08, 0.1, 0.1); }
  else if (e === 'jarro') o.cor(TERRA, 0.6).bola(0.23, 0, -0.1, 0.02, 1, 1.05, 0.42).cubo(0.15, 0.16, 0.13, 0, 0.17, 0.03, 0, 0, 0, 0.04).cubo(0.25, 0.06, 0.16, 0, 0.27, 0.03, 0, 0, 0, 0.025).aro(0.085, 0.026, -0.17, 0.12, 0.03, 0, 0, 0.6, PI * 1.3, 18).aro(0.085, 0.026, 0.17, 0.12, 0.03, 0, 0, -1.3, PI * 1.3, 18).cor(0xffe2a0, 0.5).capsula(0.02, 0.26, 0, -0.02, 0.11, 0, 0, PI / 2).cor(AZUL, 0.5).capsula(0.02, 0.24, 0, -0.14, 0.115, 0, 0, PI / 2);
  else if (e === 'estrela') o.cor(0x6f6fd0, 0.4).forma(estrela(), 0.06, 0, 0, 0.03, 0, 0, 0, 0.34, 0.04).cor(0xffffff, 0.3).bola(0.05, 0, 0, 0.09, 1, 1, 0.4);
  else o.cor(0xf0863c, 0.5).bola(0.22, -0.05, 0, 0.02, 1.25, 0.72, 0.34).forma(tri([[0.16, 0], [0.38, 0.19], [0.38, -0.19]]), 0.05, 0, 0, 0.03).cor(0xffd27a, 0.5).bola(0.09, 0.02, -0.02, 0.07, 0.5, 1.1, 0.3).cor(0xffffff, 0.3).bola(0.05, -0.2, 0.04, 0.08, 1, 1, 0.5).cor(0x2c2233, 0.3).bola(0.026, -0.21, 0.04, 0.105, 1, 1, 0.5);
}
export const desenho = (e: Desenho): THREE.Group => monta((o) => risca(o, e));

/** Um bloco da parede; se dá para ver a frente dele, leva a faixa pintada. */
function bloco(o: Obra, x: number, z: number, frente: boolean, k: number): void {
  o.cor(k % 3 ? 0xd2aa6e : 0xc89e62, 0.95, 'pedra').varia(0.07).cubo(C, ALTO, C, x, ALTO / 2, z, 0, 0, 0, 0.03).cor(0xf0d9a8, 0.95, 'pedra').varia(0.05).cubo(C * 0.9, 0.05, C * 0.9, x, ALTO + 0.005, z, 0, 0, 0, 0.02);
  if (!frente) return; const f = z + C / 2; o.cor(0x6e4a2c, 1, 'liso').cubo(C, 0.012, 0.11, x, 0.006, f + 0.05, 0, 0, 0, 0.001);
  o.cor(AZUL, 0.7).cubo(C * 0.99, 0.045, 0.02, x, ALTO - 0.1, f + 0.005, 0, 0, 0, 0.005).cor(TERRA, 0.7).cubo(C * 0.99, 0.03, 0.02, x, ALTO - 0.155, f + 0.005, 0, 0, 0, 0.005);
  if (k % 2 === 0) o.em(x, ALTO * 0.36, f - 0.005, (q) => risca(q, DESENHOS[(k * 5 + 3) % 7]), 0, 0.3); else o.cor(BARRO, 0.95, 'pedra').cubo(C * 0.9, 0.018, 0.012, x, ALTO * 0.4, f, 0, 0, 0, 0.004).cubo(0.018, ALTO * 0.3, 0.012, x + (k % 4 - 1.5) * 0.12, ALTO * 0.24, f, 0, 0, 0, 0.004);
}
/** Um pedaço do labirinto: as fileiras `de` até `ate` do mapa, com chão e paredes. */
export function pedacoDe(livre: boolean[][], de: number, ate: number, oca: (i: number, j: number) => boolean): THREE.Group {
  const o = new Obra(), W = livre[0].length; o.quina = Math.max(o.quina, economia.leve ? 0.04 : 0.021);
  const n = ate - de + 1; o.cor(0xa77c4b, 0.98, 'pedra').cubo(W * C + 8, 0.1, n * C, 0, -0.055, -((de + ate) / 2) * C, 0, 0, 0, 0.001);
  for (let j = de; j <= ate; j++) for (let i = 0; i < W; i++) {
    const x = (i - (W - 1) / 2) * C, z = -j * C, k = i * 7 + j * 13; if (oca(i, j)) { if ((i + j) % 2) o.cor(0xb48a57, 0.98, 'pedra').cubo(C * 0.96, 0.012, C * 0.96, x, 0.0, z, 0, 0, 0, 0.001); continue; }
    bloco(o, x, z, j > 0 && oca(i, j - 1), k);
  }
  // por fora do labirinto, mais pedra: a câmera nunca vê o fim
  for (const s of [-1, 1]) o.cor(AREIA, 0.95, 'pedra').cubo(3, ALTO, n * C, s * ((W * C) / 2 + 1.5), ALTO / 2, -((de + ate) / 2) * C, 0, 0, 0, 0.001);
  return semSombra(o.fecha());
}
export const tocha = (): THREE.Group => monta((o) => { o.cor(BARRO, 0.95, 'pedra').tubo(0.15, 0.2, 0.07, 0, 0, 0, 0, 0, 0, 8).tubo(0.085, 0.11, 0.3, 0, 0.06, 0, 0, 0, 0, 8).cor(0xc98a3c, 0.35).torno([[0.001, 0.35], [0.1, 0.35], [0.2, 0.44], [0.215, 0.5], [0.18, 0.5], [0.001, 0.44]], 0, 0, 0, 22).aro(0.2, 0.018, 0, 0.5, 0, PI / 2, 0, 0, PI * 2, 24).cor(0x3a2a2a, 1).bola(0.06, 0.06, 0.47, 0.03).bola(0.06, -0.06, 0.47, 0.02).bola(0.06, 0, 0.47, -0.06); });
const gota = (r: number, h: number): [number, number][] => [[0.001, 0], [r * 0.75, h * 0.07], [r, h * 0.24], [r * 0.82, h * 0.45], [r * 0.42, h * 0.7], [r * 0.14, h * 0.9], [0.001, h]];
export const chama = (): THREE.Group => monta((o) => { o.cor(0xff6a10, 0.7, 'liso', 0.5).torno(gota(0.135, 0.5), 0, 0, 0, 16).em(0.09, -0.01, 0.03, (q) => q.torno(gota(0.075, 0.3), 0, 0, 0, 12), 0, 1, 0, -0.25).em(-0.09, -0.01, 0.02, (q) => q.torno(gota(0.075, 0.34), 0, 0, 0, 12), 0, 1, 0, 0.25).cor(0xffb414, 0.7, 'liso', 0.6).torno(gota(0.095, 0.34), 0, 0.01, 0.07, 14).cor(0xffec9a, 0.7, 'liso', 0.7).torno(gota(0.055, 0.19), 0, 0.02, 0.13, 12).halo(0, 0.2, 0.05, 0xffa43a, 1.3, 0.3, 0.4); });
/** A lajota do chão com um desenho: pisar nela é responder. */
export const lajota = (e: Desenho): THREE.Group => monta((o) => { o.cor(0xe7cf9f, 0.9, 'pedra').cubo(C * 0.88, 0.07, C * 0.88, 0, 0.03, 0, 0, 0, 0, 0.02).cor(OURO, 0.4).aro(0.36, 0.022, 0, 0.068, 0, PI / 2, 0, 0, PI * 2, 30).em(0, 0.06, 0, (q) => risca(q, e), 0, 0.72, -PI / 2); });
/** O quadro do segredo: a fileira de desenhos com um faltando. Devolve o lugar que falta. */
export function quadro(l: (Desenho | null)[]): { g: THREE.Group; falta: THREE.Vector3; passo: number } {
  const u = 0.52, w = l.length * u, x = (i: number): number => (i - (l.length - 1) / 2) * u, vazio = l.indexOf(null);
  const g = monta((o) => {
    o.cor(0x6a4a6e, 0.8).cubo(w + 0.3, 0.72, 0.1, 0, 0, -0.06, 0, 0, 0, 0.04).cor(OURO, 0.35).cubo(w + 0.34, 0.05, 0.14, 0, 0.36, -0.05, 0, 0, 0, 0.02).cubo(w + 0.34, 0.05, 0.14, 0, -0.36, -0.05, 0, 0, 0, 0.02).cubo(0.05, 0.74, 0.14, -(w + 0.3) / 2, 0, -0.05, 0, 0, 0, 0.02).cubo(0.05, 0.74, 0.14, (w + 0.3) / 2, 0, -0.05, 0, 0, 0, 0.02);
    l.forEach((e, i) => { o.cor(e ? 0xf3dfb4 : 0xffffff, 0.9).cubo(u * 0.9, 0.56, 0.05, x(i), 0, -0.015, 0, 0, 0, 0.03); if (e) o.em(x(i), 0, 0.01, (q) => risca(q, e), 0, 0.56); else o.cor(TERRA, 0.5).fio([[x(i) - 0.085, 0.09, 0.03], [x(i) - 0.05, 0.16, 0.03], [x(i) + 0.04, 0.165, 0.03], [x(i) + 0.085, 0.09, 0.03], [x(i) + 0.02, 0.01, 0.03], [x(i), -0.07, 0.03]], 0.026, 26).bola(0.033, x(i), -0.155, 0.03, 1, 1, 0.6); });
  });
  return { g, falta: new THREE.Vector3(x(vazio), 0, 0.03), passo: u };
}
export const porta = (): THREE.Group => monta((o) => { o.cor(0xb88a55, 0.95, 'pedra').cubo(C * 0.98, ALTO + 0.1, 0.34, 0, (ALTO + 0.1) / 2, 0, 0, 0, 0, 0.03).cor(AZUL, 0.6).cubo(C * 0.86, 0.05, 0.02, 0, 0.1, 0.175, 0, 0, 0, 0.005).cubo(C * 0.86, 0.05, 0.02, 0, ALTO - 0.02, 0.175, 0, 0, 0, 0.005).em(0, ALTO * 0.55, 0.16, (q) => risca(q, 'sol'), 0, 0.5); });
/** A sala do tesouro: arcas, vasos, moedas e o pedestal da joia no fundo. */
export const tesouro = (): THREE.Group => monta((o) => {
  o.cor(0x8f2f3f, 0.9, 'pano').cubo(C * 1.5, 0.014, C * 3.6, 0, 0.012, 0.5, 0, 0, 0, 0.001).cor(OURO, 0.5).cubo(0.05, 0.016, C * 3.6, -C * 0.7, 0.013, 0.5, 0, 0, 0, 0.001).cubo(0.05, 0.016, C * 3.6, C * 0.7, 0.013, 0.5, 0, 0, 0, 0.001);
  o.cor(AREIA2, 0.9, 'pedra').tubo(0.46, 0.52, 0.1, 0, 0, -C * 1.05, 0, 0, 0, 8).tubo(0.34, 0.38, 0.1, 0, 0.1, -C * 1.05, 0, 0, 0, 8).cor(OURO, 0.3).tubo(0.16, 0.22, 0.3, 0, 0.2, -C * 1.05, 0, 0, 0, 22).aro(0.17, 0.03, 0, 0.51, -C * 1.05, PI / 2, 0, 0, PI * 2, 26);
  for (const s of [-1, 1]) {
    o.cor(0x9a5b32, 0.7, 'madeira').cubo(0.6, 0.3, 0.42, s * C * 1.75, 0.15, -C * 1.05, 0, -s * 0.25, 0, 0.03).cubo(0.6, 0.34, 0.07, s * C * 1.75, 0.45, -C * 1.05 - 0.22, -0.35, -s * 0.25, 0, 0.03).cor(OURO, 0.3).cubo(0.1, 0.13, 0.03, s * C * 1.75 - s * 0.05, 0.22, -C * 1.05 + 0.22, 0, -s * 0.25, 0, 0.01);
    for (let i = 0; i < (economia.leve ? 10 : 20); i++) o.cor(i % 3 ? 0xf5c542 : 0xffdf7e, 0.25).tubo(0.07, 0.07, 0.018, s * C * 1.75 + o.s(-0.2, 0.2), 0.3 + o.s(0, 0.07), -C * 1.05 + o.s(-0.11, 0.11), o.s(-0.4, 0.4), 0, o.s(-0.4, 0.4), 14);
    for (let i = 0; i < 7; i++) o.cor(0xf5c542, 0.25).tubo(0.07, 0.07, 0.018, s * (C * 1.5 + o.s(-0.2, 0.3)), 0.01, -C * 0.45 + o.s(-0.2, 0.25), 0, 0, 0, 14);
    o.em(s * C * 2.02, 0.28, C * 0.3, (q) => q.cor(TERRA, 0.6).torno([[0.001, -0.27], [0.12, -0.27], [0.22, -0.06], [0.2, 0.08], [0.09, 0.17], [0.13, 0.24], [0.1, 0.24], [0.06, 0.17]], 0, 0, 0, 22).cor(AZUL, 0.5).aro(0.215, 0.02, 0, -0.02, 0, PI / 2, 0, 0, PI * 2, 26).cor(0xffe2a0, 0.5).aro(0.19, 0.016, 0, 0.08, 0, PI / 2, 0, 0, PI * 2, 26));
  }
});
export const joiaAzul = (): THREE.Group => monta((o) => { o.cor(0x4f8fd4, 0.15, 'liso', 0.55).bola(0.13, 0, 0, 0, 1, 1.15, 0.7, 0, 0, 0, 20).cor(0xffffff, 0.2, 'liso', 0.8).bola(0.03, -0.045, 0.06, 0.08, 1, 1, 0.5).cor(0xe7a92f, 0.3).aro(0.13, 0.02, 0, 0, 0, 0, 0, 0, PI * 2, 26, 1, 1.15, 1).halo(0, 0, 0.05, 0x7ab8ff, 1.2, 0.3, 0.6); });
export const lanterna = (): THREE.Group => monta((o) => { o.cor(0x5a4636, 0.5).tubo(0.07, 0.08, 0.025, 0, -0.1, 0, 0, 0, 0, 14).tubo(0.03, 0.075, 0.05, 0, 0.065, 0, 0, 0, 0, 14).aro(0.045, 0.008, 0, 0.14, 0, 0, 0, 0, PI * 2, 16); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + 0.4; o.barra([cos(a) * 0.062, -0.08, sin(a) * 0.062], [cos(a) * 0.058, 0.07, sin(a) * 0.058], 0.007, 0.007, 5); } o.cor(0xffe08a, 0.4, 'liso', 1).bola(0.052, 0, -0.01, 0, 1, 1.25, 1, 0, 0, 0, 14).halo(0, 0, 0, 0xffcf7a, 0.75, 0.2, 0.55); });

/** A múmia de faixas, mais atrapalhada que assustadora: os óculos azuis entregam quem é. */
export function mumia(): { g: THREE.Group; corpo: THREE.Group; bracos: THREE.Object3D[]; pes: THREE.Object3D[]; rabo: THREE.Object3D } {
  const P = 0xf1e7d2, P2 = 0xd9cbb0, g = new THREE.Group(), corpo = new THREE.Group();
  corpo.add(monta((o) => {
    o.cor(P, 0.95, 'pano').bola(0.27, 0, 0.42, 0, 1, 1.12, 0.86, 0, 0, 0, 22).bola(0.27, 0, 0.9, 0.01, 1.08, 0.98, 0.98, 0, 0, 0, 24);
    for (let i = 0; i < 6; i++) { const y = 0.24 + i * 0.075, r = 0.272 * Math.sqrt(Math.max(0.1, 1 - ((y - 0.42) / 0.302) ** 2)); o.cor(i % 2 ? P2 : 0xfaf3e3, 0.95, 'pano').aro(r, 0.02, 0, y, 0, PI / 2 + (i % 2 ? 0.16 : -0.12), 0, 0, PI * 2, 26, 1, 0.87, 1); }
    for (const [y, t] of [[0.72, 0.1], [0.79, -0.14], [1.0, 0.16], [1.07, -0.1], [1.12, 0.12]]) { const r = 0.285 * Math.sqrt(Math.max(0.08, 1 - ((y - 0.9) / 0.265) ** 2)); o.cor(t > 0 ? P2 : 0xfaf3e3, 0.95, 'pano').aro(r, 0.02, 0, y, 0.01, PI / 2 + t, 0, 0, PI * 2, 26, 1, 0.94, 1); }
    // os óculos do Crisinhe aparecendo no meio da faixa, e um tufo de cabelo
    o.cor(0x241b33, 0.5).cubo(0.45, 0.15, 0.1, 0, 0.91, 0.235, 0, 0, 0, 0.05).cor(0x3f6fe0, 0.15, 'liso', 0.35).cubo(0.19, 0.105, 0.06, -0.105, 0.912, 0.272, 0, -0.12, 0, 0.04).cubo(0.19, 0.105, 0.06, 0.105, 0.912, 0.272, 0, 0.12, 0, 0.04).cor(0xffffff, 0.3, 'liso', 0.5).bola(0.018, -0.15, 0.94, 0.3, 1.5, 1, 0.5).bola(0.018, 0.06, 0.94, 0.305, 1.5, 1, 0.5);
    o.cor(0x1d1720, 0.8).bola(0.06, 0.05, 1.145, 0.14, 1.1, 0.7, 1).bola(0.05, -0.03, 1.15, 0.16, 1.1, 0.7, 1).bola(0.04, 0.1, 1.12, 0.17).cor(0xfaf3e3, 0.95, 'pano').aro(0.1, 0.02, 0, 1.15, -0.03, PI / 2 - 0.1, 0, 0, PI * 2, 20).cor(0xb5615a, 0.6).fio([[-0.05, 0.775, 0.262], [0, 0.755, 0.272], [0.05, 0.775, 0.262]], 0.012, 12);
  }));
  const membro = (f: (o: Obra) => unknown, x: number, y: number, z: number): THREE.Object3D => { const a = monta(f); a.position.set(x, y, z); corpo.add(a); return a; };
  const bracos = [-1, 1].map((s) => membro((o) => { o.cor(P, 0.95, 'pano').capsula(0.07, 0.2, 0, 0, 0.15, PI / 2).cor(P2, 0.95, 'pano'); for (const z of [0.06, 0.14, 0.22]) o.aro(0.072, 0.012, 0, 0, z, 0, 0.2 * s, 0, PI * 2, 16); o.cor(0xcb9468, 0.7).bola(0.062, 0, 0, 0.3, 1, 0.8, 1.1); }, s * 0.24, 0.56, 0.04));
  const pes = [-1, 1].map((s) => { const a = monta((o) => o.cor(P, 0.95, 'pano').capsula(0.085, 0.1, 0, 0.13, 0).cor(0x4a2f6b, 0.6).bola(0.1, 0, 0.055, 0.035, 0.9, 0.6, 1.3)); a.position.set(s * 0.115, 0, 0); g.add(a); return a; });
  const rabo = membro((o) => o.cor(P, 0.95, 'pano').cubo(0.09, 0.012, 0.5, 0, 0, -0.25, 0.12, 0, 0, 0.004).cubo(0.09, 0.012, 0.3, 0.02, -0.03, -0.6, 0.02, 0.2, 0, 0.004), 0.1, 0.3, -0.2);
  g.add(corpo); return { g, corpo, bracos, pes, rabo };
}
/** As pegadas do faro: quatro dedinhos e a almofada, de luz, que aparecem uma por uma. */
export function pegada(): THREE.Mesh {
  const partes: THREE.BufferGeometry[] = [], roda = (r: number, x: number, y: number, k = 1): void => { const g = new THREE.CircleGeometry(r, 18); g.scale(1, k, 1); g.translate(x, y, 0); partes.push(g); };
  roda(0.085, 0, -0.04, 0.85); roda(0.036, -0.1, 0.05, 1.3); roda(0.036, -0.036, 0.105, 1.3); roda(0.036, 0.036, 0.105, 1.3); roda(0.036, 0.1, 0.05, 1.3);
  const n = partes.reduce((a, q) => a + q.attributes.position.count, 0), pos = new Float32Array(n * 3), ind: number[] = []; let v = 0; for (const q of partes) { pos.set(q.attributes.position.array as Float32Array, v * 3); for (let i = 0; i < q.index!.count; i++) ind.push(q.index!.getX(i) + v); v += q.attributes.position.count; q.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ind); g.rotateX(-PI / 2); g.scale(1.25, 1, 1.25);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); m.renderOrder = 31; m.visible = false; return m;
}
/** Sombrinha redonda embaixo de quem anda (aqui dentro não há sol). */
export function sombrinha(r: number): THREE.Mesh { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x4a2a16, transparent: true, opacity: 0.3, depthWrite: false })); m.renderOrder = 1; return m; }

/** Quantas luzes cabem no escuro ao mesmo tempo. */
export const LUZES = 8;
/** O escuro: um véu por cima de tudo, com um buraco redondo e quente em cada luz. `luz` = (x, z, raio, força). */
export function escuro(): { o: THREE.Mesh; luz: THREE.Vector4[]; forca: { value: number } } {
  const luz = Array.from({ length: LUZES }, () => new THREE.Vector4(0, 0, 0, 0)), forca = { value: 0.95 };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { luz: { value: luz }, forca },
    vertexShader: 'varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `varying vec3 w; uniform vec4 luz[${LUZES}]; uniform float forca;
      void main(){ vec3 d = w - cameraPosition; vec2 q = (cameraPosition + d * ((0.22 - cameraPosition.y) / d.y)).xz; float a = 1.0;
        for (int i = 0; i < ${LUZES}; i++) { float r = luz[i].z; if (r > 0.01) a *= mix(1.0, smoothstep(r * 0.4, r, distance(q, luz[i].xy)), luz[i].w); }
        gl_FragColor = vec4(mix(vec3(0.42, 0.2, 0.1), vec3(0.075, 0.055, 0.17), smoothstep(0.0, 0.75, a)), max(a * forca, 0.95 * smoothstep(3.7, 5.2, abs(q.x)))); }`,
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(18, 24).rotateX(-PI / 2), mat); o.position.y = 1.1; o.renderOrder = 30; o.frustumCulled = false; return { o, luz, forca };
}

/** Lá fora, para as cenas: areia, três pirâmides, palmeiras e uma esfinge com cara de capibara. A ponta da maior acende e apaga. */
export function deserto(): { g: THREE.Group; ponta: THREE.Object3D } {
  const g = monta((o) => {
    o.cor(0xeecb8d, 0.98).cubo(26, 0.06, 22, 0, -0.022, 0, 0, 0, 0, 0.01).cor(0xe5bd7a, 0.98); for (const [x, z, r] of [[-4.6, -5, 2.4], [4.9, -5.4, 2.8]]) o.bola(r, x, -r * 0.1, z, 1.5, 0.3, 0.8, 0, 0, 0, 26); o.cor(0xf0d3a0, 1, 'liso').bola(7, -6.5, -1.9, -10.6, 1.35, 0.72, 0.3, 0, 0, 0, 40).cor(0xf5ddb2, 1, 'liso').bola(7, 5.6, -2, -11.4, 1.5, 0.84, 0.3, 0, 0, 0, 40).cor(0xf8e6c4, 1, 'liso').bola(8, -1, -2.2, -12.4, 1.7, 0.86, 0.25, 0, 0, 0, 40);
    const pir = (x: number, z: number, t: number, cor: number, ry: number): unknown => o.em(x, 0, z, (q) => { q.cor(cor, 0.95, 'pedra').geo(new THREE.ConeGeometry(1, 1.15, 4, 1).rotateY(PI / 4).toNonIndexed() as THREE.BufferGeometry, new THREE.Matrix4().makeTranslation(0, 0.57, 0)); for (let i = 1; i < 6; i++) { const k = 1 - i / 6.4; q.cor(0xb98a52, 0.95, 'pedra').cubo(1.43 * k, 0.014, 1.43 * k, 0, 1.15 * (1 - k), 0, 0, 0, 0, 0.002); } }, ry, t);
    pir(0.35, -5.2, 3.5, 0xe2b673, 0.12); pir(-3.5, -6.6, 2.1, 0xd6a866, -0.1); pir(3.9, -6.9, 2.5, 0xdcb06c, 0.3);
    // a entrada, com degraus
    o.em(0.12, 0, -2.62, (q) => q.cor(0xcf9f60, 0.95, 'pedra').cubo(1.5, 0.12, 0.5, 0, 0.06, 0.25, 0, 0, 0, 0.02).cubo(0.3, 1.15, 0.5, -0.55, 0.6, 0, 0, 0, 0, 0.03).cubo(0.3, 1.15, 0.5, 0.55, 0.6, 0, 0, 0, 0, 0.03).cubo(1.6, 0.26, 0.56, 0, 1.3, 0, 0, 0, 0, 0.03).cor(0x2b1d33, 1).cubo(0.82, 1.08, 0.3, 0, 0.6, -0.06, 0, 0, 0, 0.01).cor(AZUL, 0.6).cubo(1.5, 0.05, 0.02, 0, 1.24, 0.285, 0, 0, 0, 0.004).em(0, 1.33, 0.27, (r) => risca(r, 'sol'), 0, 0.3), 0.12);
    const palma = (x: number, z: number, t: number): unknown => o.em(x, 0, z, (q) => { q.cor(0xa8713f, 0.9).fio([[0, 0, 0], [0.06, 0.6, 0], [0.02, 1.2, 0], [0.12, 1.7, 0]], 0.085, 22); for (let i = 0; i < 7; i++) { const a = i * 0.9, c = cos(a), s = sin(a); q.cor(i % 2 ? 0x4f9e4a : 0x6bb75a, 0.8).em(0.12 + c * 0.36, 1.72, s * 0.36, (r) => r.bola(0.4, 0, 0, 0, 1, 0.1, 0.3, 0, 0, -0.35, 14), -a); } q.cor(0x8a5a33, 0.6).bola(0.075, 0.18, 1.6, 0.08).bola(0.075, 0.04, 1.6, 0.09); }, 0, t);
    palma(-1.75, -1.9, 1.2); palma(-2.5, -1.3, 0.95); palma(2.75, -2.1, 1.3); palma(3.5, -1.2, 0.9);
    // a esfinge capibara
    o.em(1.5, 0, -2.5, (q) => q.cor(0xd9ab68, 0.95, 'pedra').cubo(0.95, 0.5, 1.9, 0, 0.3, -0.5, 0, 0, 0, 0.16).cubo(0.26, 0.2, 0.9, -0.3, 0.11, 0.75, 0, 0, 0, 0.08).cubo(0.26, 0.2, 0.9, 0.3, 0.11, 0.75, 0, 0, 0, 0.08).cubo(0.74, 0.66, 0.7, 0, 0.9, 0.32, 0, 0, 0, 0.2).cubo(0.5, 0.4, 0.4, 0, 0.8, 0.72, 0, 0, 0, 0.16).bola(0.1, -0.26, 1.26, 0.2, 1, 1, 0.6).bola(0.1, 0.26, 1.26, 0.2, 1, 1, 0.6).cor(0x5a3a2a, 0.9).bola(0.04, -0.09, 0.9, 0.92, 1, 0.8, 0.5).bola(0.04, 0.09, 0.9, 0.92, 1, 0.8, 0.5).bola(0.065, -0.24, 1.04, 0.66, 0.8, 1, 0.5).bola(0.065, 0.24, 1.04, 0.66, 0.8, 1, 0.5).cor(0xffffff, 0.4).bola(0.02, -0.225, 1.07, 0.69).bola(0.02, 0.255, 1.07, 0.69).cor(AZUL, 0.7, 'pano').cubo(0.16, 0.8, 0.6, -0.44, 0.88, 0.2, 0, 0, -0.12, 0.06).cubo(0.16, 0.8, 0.6, 0.44, 0.88, 0.2, 0, 0, 0.12, 0.06).cubo(0.84, 0.14, 0.66, 0, 1.24, 0.22, 0, 0, 0, 0.06).cor(OURO, 0.4).cubo(0.165, 0.07, 0.62, -0.445, 0.75, 0.2, 0, 0, -0.12, 0.02).cubo(0.165, 0.07, 0.62, 0.445, 0.75, 0.2, 0, 0, 0.12, 0.02).cubo(0.85, 0.05, 0.67, 0, 1.2, 0.22, 0, 0, 0, 0.02), -0.3, 1.12);
  });
  const ponta = monta((o) => o.cor(0xffe08a, 0.3, 'liso', 0.9).geo(new THREE.ConeGeometry(0.2, 0.24, 4).rotateY(PI / 4).toNonIndexed() as THREE.BufferGeometry, new THREE.Matrix4().makeTranslation(0, 0.12, 0)).halo(0, 0.1, 0.1, 0xffd76a, 2.2, 0.3, 0.6)); ponta.scale.setScalar(3.5); ponta.position.set(0.35, 1.15 * 3.5 * 0.82, -5.2); ponta.rotation.y = 0.12; g.add(ponta); return { g, ponta };
}
