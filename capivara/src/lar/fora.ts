/** As casas por fora: uma para cada lugar onde ela pode morar, e o que cada melhoria põe em volta. A frente olha para z+, a porta fica no meio. */
import * as THREE from 'three';
import { PAREDES, TELHADOS, type Casa } from '../dados';
import { copa, janela, portinha } from '../casas/modelos';
import { tomJanela, tomPorta } from '../casinha/fora';
import { flor, folha } from '../festas/pecas';
import { Obra, estrela } from '../festas/obra';
import { boneco } from '../mundos/neve';
import { coral, estrelaMar } from '../mundos/mar';
import { foguete } from '../mundos/espaco';
import { mora, type Lar } from './dados';

type O = Obra;
const { sin, cos, PI, abs } = Math;
const BRANCO = 0xfff6e6, TABUA = 0xc58d55, OURO = 0xe8b94a, PEDRA = 0xc9bfb2;
const tom = (h: string): number => parseInt(h.slice(1), 16);
interface Cores { p: number; t: number; porta: number; vidro: string }
const cores = (c: Casa): Cores => ({ p: tom((PAREDES.find((x) => x.id === c.parede) ?? PAREDES[0]).tom), t: tom((TELHADOS.find((x) => x.id === c.telhado) ?? TELHADOS[0]).tom), porta: tom(tomPorta(c) ?? '#b5623a'), vidro: tomJanela(c) ?? '' });
/** Uma água de telhado com fileiras de telhas, bem mais leve que a da obra. */
function telhas(o: O, larg: number, dy: number, dz: number, y: number, z: number, cor: number, linhas: number): void {
  const longo = Math.hypot(dy, dz), rx = Math.atan2(dy, -dz) - PI / 2, col = Math.round(larg / 0.19), r = larg / col / 2.1, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0));
  o.cor(cor, 0.85).cubo(larg, longo, 0.06, 0, y, z, rx, 0, 0, 0.01);
  for (let l = 0; l < linhas; l++) for (let i = 0; i < col; i++) { const k = (l + 0.42) / linhas; o.cor(cor, 0.75).varia(0.09).geo(new THREE.CapsuleGeometry(r, (longo / linhas) * 0.66, 1, 7), new THREE.Matrix4().compose(new THREE.Vector3(-larg / 2 + ((i + 0.5) * larg) / col, y + dy * k + 0.022, z + dz * k + 0.026), q, new THREE.Vector3(1, 1, 0.42))); }
}
/** O telhado de duas águas, com a cumeeira de frente para trás. */
const aguas = (o: O, fundo: number, dy: number, dz: number, y: number, z: number, cor: number, linhas: number): void => { for (const l of [-1, 1]) o.em(0, 0, 0, (q) => telhas(q, fundo, dy, dz, y, z, cor, linhas), (l * PI) / 2); };
const tri = (w: number, h: number): THREE.Shape => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath(); return s; };
/** O chão em volta da casa. */
const chao = (o: O, cor: number, r = 1.42): void => { o.cor(cor, 1, 'pedra').tubo(r, r + 0.05, 0.03, 0, 0, 0.12, 0, 0, 0, 38); };

/* ---------- cada casa ---------- */
const CASAS: Record<Exclude<Lar, 'cidade'>, (o: O, k: Cores) => void> = {
  campo: (o, k) => {
    chao(o, 0xd9bd86); o.cor(TABUA, 0.85, 'madeira').cubo(2.16, 0.1, 1.98, 0, 0, 0.12, 0, 0, 0, 0.02);
    o.cor(k.p, 0.9, 'madeira').cubo(1.6, 0.86, 1.2, 0, 0.08, -0.12, 0, 0, 0, 0.02); for (let i = 1; i < 6; i++) o.varia(0.05).cubo(1.63, 0.02, 1.23, 0, 0.08 + i * 0.14, -0.12, 0, 0, 0, 0.004);
    for (const l of [-1, 1]) o.cor(BRANCO, 0.75, 'madeira').cubo(0.09, 0.88, 0.09, 0.78 * l, 0.08, 0.46, 0, 0, 0, 0.02);
    // telhado dobrado de celeiro
    const s = new THREE.Shape(); s.moveTo(-0.8, 0); s.lineTo(0.8, 0); s.lineTo(0.66, 0.46); s.lineTo(0, 0.8); s.lineTo(-0.66, 0.46); s.closePath(); o.cor(k.p, 0.9, 'madeira').forma(s, 1.16, 0, 0.92, -0.12, 0, 0, 0, 1, 0.01, 2);
    o.em(0, 0, -0.12, () => { aguas(o, 1.46, 0.5, -0.24, 0.88, 0.96, k.t, 3); aguas(o, 1.46, 0.36, -0.74, 1.38, 0.73, k.t, 4); o.cor(k.t, 0.8).varia(0.02).barra([0, 1.77, -0.75], [0, 1.77, 0.75], 0.05, 0.05, 12); });
    o.cor(BRANCO, 0.7, 'madeira').cubo(0.36, 0.4, 0.05, 0, 1.12, 0.46, 0, 0, 0, 0.02).cor(0x6a4426, 0.95).cubo(0.28, 0.32, 0.05, 0, 1.15, 0.475, 0, 0, 0, 0.01).cor(0xe6bd55, 1, 'palha').bola(0.13, 0, 1.18, 0.47, 1, 0.5, 0.5, 0, 0, 0, 12);
    // varanda
    for (const x of [-1, -0.42, 0.42, 1]) o.cor(BRANCO, 0.75, 'madeira').tubo(0.034, 0.042, 0.8, x, 0.09, 0.98, 0, 0, 0, 12);
    telhas(o, 2.24, 0.2, -0.62, 0.86, 1.08, k.t, 3); for (const l of [-1, 1]) { o.cor(BRANCO, 0.75, 'madeira').barra([1 * l, 0.36, 0.98], [0.42 * l, 0.36, 0.98], 0.02, 0.02, 8); for (let i = 0; i < 4; i++) o.tubo(0.014, 0.014, 0.28, (0.53 + i * 0.12) * l, 0.09, 0.98, 0, 0, 0, 7); }
    portinha(o, 0, 0.09, 0.47, 0.38, 0.6, k.porta); janela(o, -0.55, 0.38, 0.47, 0.28, 0.3); janela(o, 0.55, 0.38, 0.47, 0.28, 0.3);
    o.cor(0xb86b4a, 0.95, 'pedra').cubo(0.24, 0.7, 0.24, 0.5, 1.3, -0.4, 0, 0, 0, 0.03).cor(0x9a563a, 0.95, 'pedra').cubo(0.3, 0.07, 0.3, 0.5, 1.98, -0.4, 0, 0, 0, 0.02).cor(TABUA, 0.85, 'madeira').cubo(0.62, 0.05, 0.24, 0, 0, 1.2, 0, 0, 0, 0.02);
  },
  praia: (o, k) => {
    chao(o, 0xf0d9a4); for (const x of [-0.9, 0, 0.9]) for (const z of [-0.6, 0.95]) o.cor(0xb98450, 0.9, 'madeira').tubo(0.06, 0.07, 0.2, x, 0, z, 0, 0, 0, 10);
    for (let i = 0; i < 11; i++) o.cor(TABUA, 0.85, 'madeira').varia(0.07).cubo(0.2, 0.06, 1.8, -1.05 + i * 0.21, 0.13, 0.16, 0, 0, 0, 0.012);
    for (let i = 0; i < 9; i++) o.cor(k.p, 0.9, 'madeira').varia(0.035).cubo(0.176, 0.86, 1.2, -0.7 + i * 0.175, 0.18, -0.1, 0, 0, 0, 0.014);
    // telhado de palha em quatro águas, com franja e a ponta na cor escolhida
    o.cor(0xdcb266, 1, 'palha').tubo(0.3, 1.36, 0.72, 0, 0.98, -0.02, 0, PI / 4, 0, 4); for (let f = 0; f < 4; f++) o.em(0, 0, -0.02, () => { for (let i = 0; i < 13; i++) o.cor(o.um([0xe6c078, 0xcfa253, 0xf0cf8c]), 1, 'palha').barra([-0.92 + i * 0.153, 1.05, 0.93], [-0.94 + i * 0.157, 0.88 + o.s(0, 0.05), 0.99], 0.035, 0.012, 6); }, (f * PI) / 2);
    o.cor(k.t, 0.85, 'madeira').tubo(0.14, 0.42, 0.24, 0, 1.6, -0.02, 0, PI / 4, 0, 4).tubo(0.001, 0.16, 0.2, 0, 1.83, -0.02, 0, PI / 4, 0, 4);
    portinha(o, 0, 0.18, 0.5, 0.38, 0.6, k.porta); for (const l of [-1, 1]) { janela(o, 0.5 * l, 0.46, 0.5, 0.26, 0.28); for (const d of [-1, 1]) o.cor(k.t, 0.8, 'madeira').cubo(0.09, 0.32, 0.03, 0.5 * l + 0.19 * d, 0.44, 0.52, 0, 0, 0, 0.012); }
    // prancha e boia na parede
    o.em(0.92, 0.17, 0.62, () => o.cor(0xffd45c, 0.4).bola(0.5, 0, 0.5, 0, 0.3, 1, 0.07, 0, 0, 0, 20).cor(0xf06f5c, 0.4).bola(0.44, 0, 0.5, 0.012, 0.08, 1, 0.07, 0, 0, 0, 12), 0, 0.95, -0.1, -0.1);
    o.cor(0xffffff, 0.5).aro(0.13, 0.042, 0, 1.0, 0.6, 0, 0, 0, PI * 2, 24); for (let i = 0; i < 4; i++) o.cor(0xe0533f, 0.5).aro(0.13, 0.046, 0, 1.0, 0.6, 0, 0, (i * PI) / 2, 0.55, 8);
    for (const l of [-1, 1]) { for (let i = 0; i < 3; i++) o.cor(BRANCO, 0.8, 'madeira').tubo(0.03, 0.034, 0.34, (0.42 + i * 0.32) * l, 0.19, 1.0, 0, 0, 0, 9); o.cor(0xe6cf9c, 0.95, 'palha').fio([[0.42 * l, 0.5, 1.0], [0.58 * l, 0.42, 1.0], [0.74 * l, 0.5, 1.0], [0.9 * l, 0.42, 1.0], [1.06 * l, 0.5, 1.0]], 0.015, 14); }
    o.cor(TABUA, 0.85, 'madeira').cubo(0.62, 0.07, 0.28, 0, 0, 1.2, 0, 0, 0, 0.02);
    coqueiro(o, 1.02, -0.72, 2.25, 0.16);
  },
  floresta: (o, k) => {
    chao(o, 0x6f9a48); o.cor(0x8a5a36, 0.95, 'madeira').torno([[0.78, 0], [0.62, 0.14], [0.54, 0.4], [0.5, 0.75], [0.54, 1.08], [0.001, 1.08]], 0, 0, 0, 26);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.55; if (abs(sin(a / 2)) < 0.2) continue; o.cor(0x7c4f2e, 0.95, 'madeira').varia(0.06).barra([sin(a) * 0.5, 0.3, cos(a) * 0.5], [sin(a) * 0.95, 0, cos(a) * 0.95], 0.12, 0.05, 10); }
    for (let i = 0; i < 12; i++) { const a = 0.6 + (i / 12) * (PI * 2 - 1.2); o.cor(0x7c4f2e, 0.95, 'madeira').barra([sin(a) * 0.53, 0.15, cos(a) * 0.53], [sin(a) * 0.51, 0.95, cos(a) * 0.51], 0.03, 0.024, 6); }
    for (const l of [-1, 1]) o.cor(0x7c4f2e, 0.95, 'madeira').barra([0.42 * l, 0.62, 0.2], [0.86 * l, 1.1, 0.42], 0.08, 0.07, 10);
    portinha(o, 0, 0.02, 0.56, 0.36, 0.6, k.porta); o.cor(BRANCO, 0.7, 'madeira').aro(0.09, 0.022, 0, 0.84, 0.53, 0, 0, 0, PI * 2, 20).cor(0x8fd4f2, 0.25).bola(0.085, 0, 0.84, 0.51, 1, 1, 0.3, 0, 0, 0, 16);
    for (let i = 0; i < 11; i++) o.cor(TABUA, 0.85, 'madeira').varia(0.08).cubo(0.19, 0.07, 1.62, -0.98 + i * 0.196, 1.08, 0.08, 0, 0, 0, 0.015);
    for (let i = 0; i < 8; i++) o.cor(0xb98450, 0.85, 'madeira').tubo(0.024, 0.026, 0.3, -0.98 + i * 0.28, 1.14, 0.86, 0, 0, 0, 8); o.barra([-1, 1.43, 0.86], [1, 1.43, 0.86], 0.028, 0.028, 8);
    o.em(0, 0.14, 0, () => {
      o.cor(k.p, 0.88, 'madeira').cubo(1.3, 0.74, 1.1, 0, 1.0, -0.06, 0, 0, 0, 0.03).forma(tri(0.65, 0.58), 1.04, 0, 1.74, -0.06, 0, 0, 0, 1, 0.01, 2);
      for (let i = 1; i < 6; i++) o.varia(0.04).cubo(1.32, 0.018, 1.12, 0, 1.0 + i * 0.12, -0.06, 0, 0, 0, 0.004);
      o.em(0, 0, -0.06, () => { aguas(o, 1.38, 0.76, -0.84, 1.62, 0.84, k.t, 5); o.cor(k.t, 0.8).varia(0.02).barra([0, 2.39, -0.72], [0, 2.39, 0.72], 0.05, 0.05, 12); });
      janela(o, -0.36, 1.24, 0.5, 0.28, 0.3); janela(o, 0.36, 1.24, 0.5, 0.28, 0.3); o.cor(0xffd45c, 0.4, 'liso', 0.3).forma(estrela(5, 0.5), 0.03, 0, 1.96, 0.49, 0, 0, 0, 0.11, 0.01, 3); copa(o);
    });
    for (const [x, z, t, c] of [[-0.98, 0.72, 1, 0xd9483b], [-1.18, 0.5, 0.7, 0xe8a23c], [1.05, 0.66, 0.85, 0xd9483b]]) o.em(x, 0.02, z, () => { o.cor(0xfaf0dc, 0.8).tubo(0.045, 0.06, 0.15, 0, 0, 0, 0, 0, 0, 12).cor(c, 0.6).torno([[0.001, 0.27], [0.09, 0.24], [0.14, 0.15], [0.12, 0.13], [0.001, 0.14]], 0, 0, 0, 20).cor(0xffffff, 0.7); for (let i = 0; i < 4; i++) o.bola(0.018, sin(i * 1.7) * 0.08, 0.235, cos(i * 1.7) * 0.08, 1, 0.5, 1, 0, 0, 0, 7); }, 0, t);
  },
  neve: (o, k) => {
    o.cor(0xf4f8fc, 1, 'pedra', 0.05).tubo(1.44, 1.52, 0.06, 0, 0, 0.12, 0, 0, 0, 38);
    // tronquinhos deitados
    for (let i = 0; i < 6; i++) { o.cor(k.p, 0.92, 'madeira').varia(0.05).barra([-0.8, 0.12 + i * 0.125, 0.55], [0.8, 0.12 + i * 0.125, 0.55], 0.07, 0.07, 10); for (const l of [-1, 1]) o.barra([0.72 * l, 0.12 + i * 0.125, -0.7], [0.72 * l, 0.12 + i * 0.125, 0.66], 0.07, 0.07, 10); }
    o.cor(k.p, 0.92, 'madeira').cubo(1.4, 0.76, 1.1, 0, 0.04, -0.05, 0, 0, 0, 0.02).forma(tri(0.8, 1.2), 1.12, 0, 0.78, -0.02, 0, 0, 0, 1, 0.01, 2);
    aguas(o, 1.6, 1.5, -1.02, 0.5, 1.02, k.t, 8);
    // a neve que ficou no telhado, com a beirada ondulada
    for (const l of [-1, 1]) o.em(0, 0, 0, () => { const rx = Math.atan2(1.5, 1.02) - PI / 2; o.cor(0xf7fbff, 1, 'pedra', 0.08).cubo(1.66, 1.22, 0.11, 0, 1.0, 0.75, rx, 0, 0, 0.05); for (let i = 0; i < 8; i++) o.bola(0.13, -0.72 + i * 0.206, 0.98 - (i % 3) * 0.05, 0.77 + (i % 3) * 0.03, 1, 1, 0.62, rx, 0, 0, 12); }, (l * PI) / 2);
    o.cor(0xf7fbff, 1, 'pedra', 0.08).barra([0, 2.07, -0.82], [0, 2.07, 0.82], 0.1, 0.1, 12);
    for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9; o.cor(BRANCO, 0.75, 'madeira').bola(0.06, l * (1.02 - 1.0 * q), 0.5 + 1.48 * q, 0.84, 1, 1, 0.4, 0, 0, 0, 12); }
    portinha(o, 0, 0.05, 0.62, 0.38, 0.62, k.porta); janela(o, -0.5, 0.3, 0.62, 0.24, 0.28); janela(o, 0.5, 0.3, 0.62, 0.24, 0.28);
    o.cor(BRANCO, 0.7, 'madeira').aro(0.17, 0.03, 0, 1.24, 0.58, 0, 0, 0, PI * 2, 26).cor(0xffe0a0, 0.3, 'liso', 0.35).tubo(0.16, 0.16, 0.03, 0, 1.24, 0.56, PI / 2, 0, 0, 26).cor(BRANCO, 0.7).cubo(0.022, 0.32, 0.02, 0, 1.08, 0.6).cubo(0.32, 0.022, 0.02, 0, 1.229, 0.6);
    o.cor(PEDRA, 0.95, 'pedra').cubo(0.26, 0.7, 0.26, 0.5, 1.3, -0.35, 0, 0, 0, 0.03).cor(0xf7fbff, 1, 'pedra', 0.08).bola(0.19, 0.5, 2.02, -0.35, 1, 0.42, 1, 0, 0, 0, 14); [[0.52, 2.2, 0.08], [0.6, 2.36, 0.11], [0.74, 2.54, 0.14]].forEach(([x, y, r]) => o.cor(0xe6ebf2, 1, 'liso', 0.2).bola(r, x, y, -0.35, 1.1, 0.85, 0.8, 0, 0, 0, 14));
    o.cor(PEDRA, 0.95, 'pedra').cubo(0.6, 0.07, 0.34, 0, 0.04, 0.88, 0, 0, 0, 0.03);
  },
  castelo: (o, k) => {
    chao(o, 0xb9b4c4, 1.46); const torre = (x: number, z: number, r: number, h: number, bico: number): void => { o.cor(k.p, 0.95, 'pedra').tubo(r, r * 1.1, h, x, 0, z, 0, 0, 0, 24).cor(BRANCO, 0.85, 'pedra').tubo(r * 1.18, r * 1.05, 0.12, x, h - 0.04, z, 0, 0, 0, 24); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; o.cubo(0.1, 0.12, 0.08, x + sin(a) * r * 1.08, h + 0.06, z + cos(a) * r * 1.08, 0, a, 0, 0.015); } o.cor(k.t, 0.8).torno([[r * 1.12, 0], [r * 0.62, bico * 0.42], [r * 0.2, bico * 0.86], [0.001, bico]], x, h + 0.1, z, 24); for (let i = 1; i < 4; i++) o.varia(0.08).aro(r * (1.06 - i * 0.24), 0.018, x, h + 0.1 + bico * i * 0.15, z, PI / 2, 0, 0, PI * 2, 24); o.cor(OURO, 0.35).tubo(0.012, 0.012, 0.32, x, h + bico + 0.06, z, 0, 0, 0, 7).bola(0.03, x, h + bico + 0.39, z); o.cor(k.t, 0.9, 'pano', 0.06, 0, 0.5).forma(tri(0.09, 0.24), 0.02, x + 0.01, h + bico + 0.27, z, 0, 0, -PI / 2, 1, 0); };
    torre(-0.62, -0.5, 0.3, 1.95, 0.72); torre(0.62, -0.5, 0.3, 1.95, 0.72);
    o.cor(k.p, 0.95, 'pedra').cubo(1.4, 1.3, 1.1, 0, 0, -0.1, 0, 0, 0, 0.02); for (let l = 0; l < 6; l++) for (let i = 0; i < 6; i++) o.varia(0.07).cubo(0.2, 0.16, 0.03, -0.57 + i * 0.23 + (l % 2) * 0.1, 0.06 + l * 0.2, 0.455, 0, 0, 0, 0.012);
    for (let i = 0; i < 6; i++) o.cor(BRANCO, 0.85, 'pedra').cubo(0.15, 0.18, 0.16, -0.6 + i * 0.24, 1.28, 0.38, 0, 0, 0, 0.02);
    torre(-0.86, 0.36, 0.33, 1.42, 0.78); torre(0.86, 0.36, 0.33, 1.42, 0.78);
    // portão, bandeiras compridas e janelinhas
    o.cor(BRANCO, 0.85, 'pedra').aro(0.27, 0.055, 0, 0.42, 0.48, 0, 0, 0, PI, 20); for (const l of [-1, 1]) o.cubo(0.11, 0.44, 0.1, 0.27 * l, 0, 0.48, 0, 0, 0, 0.02);
    const a = new THREE.Shape(); a.moveTo(-0.23, 0); a.lineTo(0.23, 0); a.lineTo(0.23, 0.42); a.absarc(0, 0.42, 0.23, 0, PI, false); a.closePath(); o.cor(k.porta, 0.85, 'madeira').forma(a, 0.05, 0, 0, 0.48, 0, 0, 0, 1, 0.008, 14); for (const y of [0.14, 0.4]) o.cor(0x6d6a78, 0.4).cubo(0.4, 0.035, 0.03, 0, y, 0.515, 0, 0, 0, 0.01); o.cor(OURO, 0.3).bola(0.03, 0.13, 0.3, 0.53);
    for (const l of [-1, 1]) { o.cor(k.t, 0.9, 'pano', 0.04).cubo(0.17, 0.42, 0.02, 0.45 * l, 0.78, 0.48, 0, 0, 0, 0.004).forma(tri(0.085, 0.09), 0.02, 0.45 * l, 0.785, 0.48, PI, 0, 0, 1, 0); o.cor(OURO, 0.4, 'liso', 0.15).forma(estrela(5, 0.5), 0.02, 0.45 * l, 1.0, 0.5, 0, 0, 0, 0.06, 0.006, 3); for (const y of [0.55, 0.98]) o.cor(0x8fd4f2, 0.25).bola(0.075, 0.86 * l, y, 0.68, 0.7, 1.3, 0.3, 0, 0, 0, 14).cor(BRANCO, 0.8).aro(0.08, 0.018, 0.86 * l, y, 0.695, 0, 0, 0, PI * 2, 18, 0.75, 1.35); }
    o.cor(0x8fd4f2, 0.25).bola(0.13, 0, 0.98, 0.47, 1, 1, 0.3, 0, 0, 0, 18).cor(BRANCO, 0.8).aro(0.14, 0.026, 0, 0.98, 0.49, 0, 0, 0, PI * 2, 24); o.cor(PEDRA, 0.95, 'pedra').cubo(0.62, 0.06, 0.42, 0, 0, 0.78, 0, 0, 0, 0.03);
  },
  mar: (o, k) => {
    chao(o, 0xf0dcae, 1.46); // um casco grande de concha: corpo redondo e a ponta enrolada em cima
    o.cor(k.p, 0.6).bola(0.98, 0, 0.62, 0, 1, 0.84, 0.82, 0, 0, 0, 34); for (let i = -4; i <= 4; i++) o.cor(k.p, 0.5).varia(0.09).em(0, 0.62, 0, () => o.aro(0.985, 0.045, 0, 0, 0, 0, PI / 2, 0, PI, 30, 0.84, 0.86, 1), i * 0.34);
    [[0, 1.3, 0.62, 0.17], [0.1, 1.58, 0.47, 0.15], [0.06, 1.83, 0.33, 0.13], [-0.02, 2.04, 0.2, 0.1]].forEach(([x, y, r, t], i) => o.cor(k.t, 0.5).varia(0.06).bola(r * 0.96, x, y, 0, 1, 0.5, 0.95, 0, 0, 0.16 - i * 0.05, 26).cor(BRANCO, 0.55).aro(r * 0.96, t * 0.34, x, y - 0.02, 0, PI / 2 + 0.16, 0.1, 0, PI * 2, 30)); o.cor(k.t, 0.5).torno([[0.13, 0], [0.07, 0.14], [0.001, 0.3]], -0.02, 2.08, 0, 16, 1, 0, 0, 0.16);
    o.cor(OURO, 0.35).aro(0.28, 0.05, 0, 0.36, 0.83, -0.08, 0, 0, PI * 2, 30).cor(k.porta, 0.75, 'madeira').tubo(0.26, 0.26, 0.06, 0, 0.36, 0.8, PI / 2 - 0.08, 0, 0, 30).cor(BRANCO, 0.4).bola(0.035, 0.15, 0.34, 0.89).cor(0x8fd4f2, 0.2, 'liso', 0.15).bola(0.08, 0, 0.45, 0.86, 1, 1, 0.3, 0, 0, 0, 14);
    for (const l of [-1, 1]) o.em(0, 0, 0, () => { o.cor(OURO, 0.35).aro(0.15, 0.035, 0, 0.72, 0.88, -0.14, 0, 0, PI * 2, 24).cor(0xa8e0f2, 0.15, 'liso', 0.18).bola(0.145, 0, 0.72, 0.86, 1, 1, 0.3, 0, 0, 0, 18); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.cor(0xb98a2e, 0.35).bola(0.014, sin(a) * 0.15, 0.72 + cos(a) * 0.15, 0.915, 1, 1, 1, 0, 0, 0, 6); } }, 0.68 * l);
    coral(o, -1.16, 0.55, 0.62, 0xf08a7a, 0); coral(o, 1.18, 0.42, 0.66, 0xf4b45e, 1); coral(o, 1.0, 0.92, 0.42, 0xb58be0, 2); estrelaMar(o, -0.36, 1.08, 0.72, 0.1, -0.5, 0.2); estrelaMar(o, -0.86, 0.05, 1.02, 0.12, -PI / 2, 0.4);
    o.cor(PEDRA, 0.95, 'pedra').bola(0.36, 0, 0, 1.0, 1, 0.16, 0.62, 0, 0, 0, 20); for (let i = 0; i < 6; i++) o.cor(0xe6fafd, 0.1, 'liso', 0.3).bola(0.035 + (i % 3) * 0.018, 0.1 + sin(i * 2.1) * 0.1, 2.5 + i * 0.13, 0, 1, 1, 1, 0, 0, 0, 10);
  },
  lua: (o, k) => {
    chao(o, 0xc4c0d2, 1.48); for (const [x, z, r] of [[-1.1, 0.78, 0.16], [1.15, 0.6, 0.2], [0.72, 1.18, 0.1]]) o.cor(0xaaa5bb, 1, 'pedra').aro(r, 0.045, x, 0.03, z, PI / 2, 0, 0, PI * 2, 24);
    o.cor(k.t, 0.5).tubo(1.0, 1.06, 0.16, 0, 0.02, -0.1, 0, 0, 0, 36).cor(k.p, 0.45).bola(0.98, 0, 0.18, -0.1, 1, 0.94, 0.94, 0, 0, 0, 36);
    for (let i = 0; i < 5; i++) o.cor(0xb9bccb, 0.4).em(0, 0.18, -0.1, () => o.aro(0.985, 0.014, 0, 0, 0, 0, 0, 0, PI, 34, 1, 0.945, 1), (i * PI) / 5 + 0.3); for (const y of [0.42, 0.78]) { const r = Math.sqrt(1 - (y / 0.93) ** 2) * 0.985; o.aro(r, 0.014, 0, 0.18 + y, -0.1, PI / 2, 0, 0, PI * 2, 40, 1, 0.95); }
    // a cúpula de vidro de ver a Terra
    o.cor(k.t, 0.45).aro(0.42, 0.06, 0, 1.0, -0.1, PI / 2, 0, 0, PI * 2, 30).cor(0xa8e0f2, 0.12, 'liso', 0.2).bola(0.4, 0, 1.0, -0.1, 1, 0.95, 1, 0, 0, 0, 26).cor(0xffffff, 0.15, 'liso', 0.4).bola(0.07, -0.16, 1.24, 0.12, 0.7, 1.4, 0.5, 0, 0, -0.5, 10);
    // túnel da porta
    o.cor(k.p, 0.45).tubo(0.4, 0.4, 0.62, 0, 0.36, 0.42, PI / 2, 0, 0, 30).cor(k.t, 0.45).aro(0.4, 0.05, 0, 0.36, 1.03, 0, 0, 0, PI * 2, 32).aro(0.41, 0.03, 0, 0.36, 0.8, 0, 0, 0, PI * 2, 32).cor(k.porta, 0.5).tubo(0.33, 0.33, 0.05, 0, 0.36, 1.0, PI / 2, 0, 0, 30).cor(0xa8e0f2, 0.15, 'liso', 0.2).bola(0.11, 0, 0.48, 1.05, 1, 1, 0.3, 0, 0, 0, 16).cor(OURO, 0.35).aro(0.11, 0.022, 0, 0.48, 1.06, 0, 0, 0, PI * 2, 20).bola(0.035, 0.18, 0.32, 1.07);
    for (const l of [-1, 1]) o.em(0, 0, -0.1, () => { o.cor(k.t, 0.45).aro(0.17, 0.035, 0, 0.6, 0.88, -0.45, 0, 0, PI * 2, 26).cor(0xffe6a8, 0.2, 'liso', 0.45).bola(0.16, 0, 0.6, 0.865, 1, 1, 0.28, -0.45, 0, 0, 18); }, 0.82 * l);
    o.cor(0xd8dbe6, 0.35).barra([0.74, 0.6, -0.5], [0.9, 1.5, -0.56], 0.022, 0.018, 8).em(0.9, 1.52, -0.52, () => o.cor(0xf4f1ea, 0.4).torno([[0.001, 0], [0.12, 0.02], [0.22, 0.08], [0.28, 0.17], [0.26, 0.17], [0.2, 0.1], [0.001, 0.03]], 0, 0, 0, 24).cor(0xd8dbe6, 0.35).barra([0, 0.02, 0], [0, 0.22, 0], 0.01, 0.01, 6).cor(0xe0533f, 0.4, 'liso', 0.4).bola(0.03, 0, 0.23, 0), 0, 1, 0.9, 0.2);
  },
};
export function coqueiro(o: O, x: number, z: number, h: number, pende = 0.12): void {
  o.em(x, 0, z, () => {
    const n = 8; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; o.cor(i % 2 ? 0xa9784a : 0x9a6a3e, 0.95, 'madeira').barra([pende * h * a * a, h * a, 0], [pende * h * b * b, h * b, 0], 0.095 - a * 0.035, 0.085 - a * 0.035, 10); }
    const [X, Y] = [pende * h, h];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.3, g = new THREE.PlaneGeometry(0.34, 1.05, 4, 9), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const v = (p.getY(q) + 0.525) / 1.05, u = p.getX(q) / 0.17, l = 0.17 * sin(PI * (0.12 + v * 0.86)) * (1 - 0.24 * ((q >> 0) % 2)); p.setXYZ(q, u * l, 0.24 * sin(v * 2.2) - v * v * 0.5 - abs(u) * 0.07, v * 0.98); } g.computeVertexNormals(); const G = g.toNonIndexed(), f = G.clone(); const idx = f.attributes.position; for (let q = 0; q < idx.count; q += 3) { const t = [idx.getX(q), idx.getY(q), idx.getZ(q)]; idx.setXYZ(q, idx.getX(q + 2), idx.getY(q + 2), idx.getZ(q + 2)); idx.setXYZ(q + 2, t[0], t[1], t[2]); } f.computeVertexNormals(); const m = new THREE.Matrix4().makeRotationY(a).setPosition(X, Y, 0); o.cor([0x4d9a3c, 0x62ad48, 0x3f8a36][i % 3], 0.8, 'liso', 0, i, 0.5).geo(G, m).geo(f, m); }
    for (const [a, r] of [[0.4, 0.075], [2.2, 0.08], [4.1, 0.072]]) o.cor(0x7a5232, 0.8).bola(r, X + sin(a) * 0.1, Y - 0.08, cos(a) * 0.1, 1, 1.1, 1, 0, 0, 0, 12);
  });
}

/* ---------- as melhorias ---------- */
const FLORES: Record<Lar, number[]> = { cidade: [0xf06f8f, 0xffffff, 0xf4cf66], campo: [0xf6c23c, 0xe8663f, 0xffffff], praia: [0xff7f6a, 0xffd45c, 0xff9ec4], floresta: [0xffffff, 0x9a7cc9, 0xf4cf66], neve: [0xd9483b, 0xffffff, 0xd9483b], castelo: [0xe8708f, 0xc58be0, 0xffffff], mar: [0xff9ec4, 0xf4b45e, 0xb58be0], lua: [0xffe08a, 0x9ad8ff, 0xf0b8ff] };
/** Um canteiro de flores do jeito do lugar, com `w` de largura. */
export function canteiro(o: O, lar: Lar, w = 0.52, n = 5): void {
  const c = FLORES[lar], luz = lar === 'lua' ? 0.35 : 0;
  o.cor(lar === 'neve' || lar === 'castelo' ? PEDRA : lar === 'lua' ? 0xd8dbe6 : lar === 'mar' ? 0xe9c9a0 : 0xb0713f, 0.88, lar === 'castelo' || lar === 'mar' ? 'pedra' : 'madeira').cubo(w, 0.15, 0.2, 0, 0, 0, 0, 0, 0, 0.025).cor(lar === 'lua' ? 0xaaa5bb : 0x6a4426, 1, 'pedra').cubo(w - 0.05, 0.02, 0.15, 0, 0.142, 0, 0, 0, 0, 0.006);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n), h = 0.27 + (i % 2) * 0.07; if (lar === 'neve') { o.cor(0x3f7f5a, 0.9).torno([[0.075, 0], [0.05, 0.07], [0.062, 0.07], [0.034, 0.14], [0.044, 0.14], [0.001, 0.24]], x, 0.14, 0, 12).cor(0xffffff, 1, 'liso', 0.1).bola(0.03, x, 0.37, 0, 1, 0.6, 1, 0, 0, 0, 8).cor(c[i % 3], 0.4).bola(0.02, x + 0.03, 0.24, 0.05).bola(0.02, x - 0.035, 0.19, 0.055); continue; }
    o.cor(0x5a9a4c, 0.85).barra([x, 0.14, 0], [x, h, 0.01], 0.01, 0.008, 6); folha(o, x, 0.17, 0.02, 0.09, i % 2 ? 0.9 : -0.9);
    if (luz) { o.cor(c[i % 3], 0.5, 'liso', luz).forma(estrela(5, 0.5), 0.03, x, h + 0.02, 0.02, -0.2, 0, 0, 0.065, 0.01, 3).halo(x, h + 0.02, 0.05, c[i % 3], 0.3, i, 0.35); } else flor(o, x, h, 0.02, 0.05, c[i % 3], c[i % 3] === 0xf4cf66 || c[i % 3] === 0xf6c23c ? 0xa8642c : 0xf6cf57, 6, -0.3); }
}
const LAMPADAS = [0xffd45c, 0xff8a7a, 0x8fd4f2, 0xa6e08a, 0xe0a4f0];
/** Um fio de lâmpadas de um ponto a outro. */
export function fioDeLuz(o: O, a: [number, number, number], b: [number, number, number], n: number, barriga = 0.14, r = 0.034, acesas = n): void {
  const em = (k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sin(k * PI) * barriga, a[2] + (b[2] - a[2]) * k];
  o.cor(0x5a4a42, 0.7).fio(Array.from({ length: 9 }, (_, i) => em(i / 8)), r * 0.24, 16);
  for (let i = 0; i < n; i++) { const [x, y, z] = em((i + 0.5) / n), c = LAMPADAS[i % 5], on = i < acesas; o.cor(0x5a4a42, 0.6).tubo(r * 0.4, r * 0.4, r * 0.6, x, y - r * 0.8, z, 0, 0, 0, 7).cor(c, 0.3, 'liso', on ? 0.75 : 0).bola(r, x, y - r * 1.8, z, 1, 1.25, 1, 0, 0, 0, 10); if (on) o.halo(x, y - r * 1.8, z, c, r * 8, i * 0.7, 0.42); }
}
const BEIRAL: Record<Lar, [y: number, z: number, w: number]> = { cidade: [1.12, 0.92, 1.02], campo: [0.92, 1.12, 1.06], praia: [0.94, 1.02, 0.98], floresta: [1.4, 0.92, 0.98], neve: [1.0, 0.86, 0.68], castelo: [1.22, 0.62, 0.52], mar: [1.22, 0.86, 0.72], lua: [0.98, 0.98, 0.76] };
/** A coisa grande que só esta casa ganha: fica atrás, do lado esquerdo. O que gira se chama "gira"; o que boia, "boia". */
export const ESPECIAL: Record<Lar, () => THREE.Group> = {
  cidade: () => { const g = new THREE.Group(), b = nomeia(monta((o) => { const f = [0xe0675f, 0xffd45c, 0x5a9bd6, 0xfff6e6]; for (let i = 0; i < 12; i++) { const s = new THREE.SphereGeometry(0.62, 4, 18, (i / 12) * PI * 2, PI / 6 + 0.01); o.cor(f[i % 4], 0.6, 'pano').geo(s, new THREE.Matrix4().makeScale(1, 1.12, 1).setPosition(0, 2.55, 0)); } o.cor(0xb98450, 0.95, 'palha').cubo(0.32, 0.24, 0.32, 0, 1.36, 0, 0, 0, 0, 0.05).cor(0x8a5a34, 0.9).cubo(0.36, 0.05, 0.36, 0, 1.58, 0, 0, 0, 0, 0.02).cor(0xe6cf9c, 0.95); for (const x of [-1, 1]) for (const z of [-1, 1]) o.barra([0.15 * x, 1.6, 0.15 * z], [0.3 * x, 2.08, 0.3 * z], 0.01, 0.01, 6); }), 'boia'); g.add(b); return g; },
  campo: () => { const g = monta((o) => { o.cor(0xf4e6cc, 0.95, 'pedra').tubo(0.27, 0.42, 1.95, 0, 0, 0, 0, 0, 0, 22); for (let i = 0; i < 14; i++) { const a = i * 2.4; o.cor(0xd9c5a2, 0.95, 'pedra').bola(0.06, sin(a) * (0.41 - i * 0.009), 0.15 + i * 0.12, cos(a) * (0.41 - i * 0.009), 1.3, 0.7, 0.3, 0, a, 0, 9); } o.cor(0xc0563c, 0.85).torno([[0.36, 0], [0.24, 0.24], [0.001, 0.46]], 0, 1.93, 0, 22).cor(0x8a5a34, 0.85, 'madeira').tubo(0.05, 0.05, 0.3, 0, 1.78, 0.18, PI / 2, 0, 0, 10); portinha(o, 0, 0, 0.38, 0.22, 0.4, 0x8a5a34); janela(o, 0, 1.05, 0.34, 0.15, 0.17); }); const p = nomeia(monta((o) => { o.cor(0x8a5a34, 0.85, 'madeira').bola(0.08, 0, 0, 0, 1, 1, 0.7); for (let i = 0; i < 4; i++) o.em(0, 0, 0, () => { o.cor(0x9a6a3c, 0.9, 'madeira').barra([0, 0, 0], [0, 0.76, 0], 0.024, 0.018, 8).cor(0xfffaf0, 0.95, 'pano').cubo(0.22, 0.5, 0.014, 0.11, 0.22, -0.005, 0, 0, 0, 0.004).cor(0xc9a06c, 0.9, 'madeira'); for (let q = 0; q < 5; q++) o.cubo(0.24, 0.018, 0.022, 0.11, 0.23 + q * 0.115, 0.004, 0, 0, 0, 0.004); }, 0, 1, 0, (i * PI) / 2); }), 'gira'); p.position.set(0, 1.83, 0.5); g.add(p); return g; },
  praia: () => { const g = monta((o) => { o.cor(0xfffaf2, 0.8).tubo(0.24, 0.38, 1.9, 0, 0, 0, 0, 0, 0, 26); [0.3, 0.95, 1.55].forEach((y) => { const r = (q: number) => 0.38 - (q / 1.9) * 0.14 + 0.006; o.cor(0xe0533f, 0.8).tubo(r(y + 0.28), r(y), 0.28, 0, y, 0, 0, 0, 0, 26); }); o.cor(0x5a5f73, 0.6).tubo(0.36, 0.3, 0.07, 0, 1.9, 0, 0, 0, 0, 24).cor(0xffe9a0, 0.2, 'liso', 0.7).tubo(0.17, 0.17, 0.3, 0, 1.97, 0, 0, 0, 0, 18).halo(0, 2.12, 0.1, 0xffe39a, 1.5, 0, 0.5).cor(0xe0533f, 0.7).torno([[0.27, 0], [0.16, 0.16], [0.001, 0.27]], 0, 2.26, 0, 22).cor(OURO, 0.35).bola(0.035, 0, 2.55, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; o.cor(0x5a5f73, 0.6).tubo(0.01, 0.01, 0.16, sin(a) * 0.33, 1.96, cos(a) * 0.33, 0, 0, 0, 6); } o.aro(0.33, 0.012, 0, 2.12, 0, PI / 2, 0, 0, PI * 2, 24); portinha(o, 0, 0, 0.35, 0.2, 0.36, 0x3c6fd1); }); return g; },
  floresta: () => monta((o) => { o.cor(0x8a5a36, 0.95, 'madeira').torno([[0.3, 0], [0.2, 0.2], [0.16, 0.8], [0.17, 1.7]], 0, 0, 0, 16); for (let i = 0; i < 5; i++) o.cor(TABUA, 0.85, 'madeira').varia(0.08).cubo(0.19, 0.06, 0.94, -0.39 + i * 0.195, 1.62, 0, 0, 0, 0, 0.014); for (let i = 0; i < 12; i++) { const s = Math.floor(i / 3), q = (i % 3) / 3 - 0.5; const [x, z] = [[q, 0.5], [0.5, -q], [-q, -0.5], [-0.5, q]][s]; o.cor(0xb98450, 0.85, 'madeira').tubo(0.02, 0.022, 0.28, x * 0.94, 1.66, z * 0.9, 0, 0, 0, 7); } for (const z of [-0.45, 0.45]) o.barra([-0.47, 1.93, z], [0.47, 1.93, z], 0.02, 0.02, 7); for (const x of [-0.47, 0.47]) o.barra([x, 1.93, -0.45], [x, 1.93, 0.45], 0.02, 0.02, 7); for (const l of [-1, 1]) for (const f of [-1, 1]) o.barra([0.42 * l, 1.66, 0.4 * f], [0.42 * l, 2.4, 0.4 * f], 0.022, 0.022, 7); o.cor(0xe0675f, 0.85).torno([[0.72, 0], [0.4, 0.26], [0.001, 0.5]], 0, 2.36, 0, 22).cor(OURO, 0.35).bola(0.04, 0, 2.88, 0).cor(0x5a5f73, 0.4).barra([0.05, 1.98, 0.46], [0.16, 2.06, 0.68], 0.035, 0.05, 10); for (let i = 0; i < 10; i++) o.cor(0xb98450, 0.85, 'madeira').barra([-0.09, 0.12 + i * 0.155, 0.24], [0.09, 0.12 + i * 0.155, 0.24], 0.016, 0.016, 6); for (const l of [-1, 1]) o.cor(0xe6cf9c, 0.95).barra([0.1 * l, 0, 0.24], [0.1 * l, 1.66, 0.24], 0.012, 0.012, 6); }),
  neve: () => monta((o) => o.em(0, 0, 0, () => boneco(o), 0.12, 1.62)),
  castelo: () => monta((o) => { o.cor(0xd9d2e4, 0.95, 'pedra').tubo(0.4, 0.48, 2.7, 0, 0, 0, 0, 0, 0, 26); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.15 + i * 0.095, r = 0.48 - (y / 2.7) * 0.08; o.cor(0xc3bbd2, 0.95, 'pedra').cubo(0.17, 0.09, 0.03, sin(a) * r, y, cos(a) * r, 0, a, 0, 0.012); } o.cor(BRANCO, 0.85, 'pedra').tubo(0.5, 0.42, 0.16, 0, 2.66, 0, 0, 0, 0, 26); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; o.cubo(0.14, 0.15, 0.1, sin(a) * 0.46, 2.8, cos(a) * 0.46, 0, a, 0, 0.018); } o.cor(0xe0675f, 0.8).torno([[0.46, 0], [0.24, 0.42], [0.08, 0.84], [0.001, 1.0]], 0, 2.84, 0, 26).cor(OURO, 0.35).tubo(0.014, 0.014, 0.4, 0, 3.8, 0, 0, 0, 0, 7).cor(0xffd45c, 0.8, 'pano', 0.1, 0, 0.6).forma(tri(0.12, 0.34), 0.02, 0.01, 4.05, 0, 0, 0, -PI / 2, 1, 0); for (const y of [0.9, 1.7, 2.3]) o.cor(0xffe6a8, 0.25, 'liso', 0.4).bola(0.09, 0, y, 0.44, 0.75, 1.4, 0.3, 0, 0, 0, 14).cor(BRANCO, 0.8).aro(0.095, 0.02, 0, y, 0.46, 0, 0, 0, PI * 2, 18, 0.8, 1.45); }),
  mar: () => { const g = new THREE.Group(), b = nomeia(monta((o) => o.em(0, 1.95, 0, () => submarino(o), 0.35, 0.95)), 'boia'); g.add(b); return g; },
  lua: () => monta((o) => { o.cor(0xaaa5bb, 1, 'pedra').tubo(0.52, 0.56, 0.05, 0, 0, 0, 0, 0, 0, 28); o.em(0, 0.03, 0, () => foguete(o, false), 0.1, 1.08); }),
};
/** Submarino amarelo olhando para x+, 1,4 de comprimento, com o meio em y = 0. */
export function submarino(o: O): void {
  o.cor(0xffc93c, 0.45).capsula(0.34, 0.62, 0, 0, 0, 0, 0, PI / 2).cor(0xe0533f, 0.45).aro(0.345, 0.025, 0.2, 0, 0, 0, PI / 2, 0, PI * 2, 28).aro(0.345, 0.025, -0.2, 0, 0, 0, PI / 2, 0, PI * 2, 28).cor(0xffc93c, 0.45).tubo(0.17, 0.2, 0.26, 0.02, 0.28, 0, 0, 0, 0, 20).cor(0xe0533f, 0.45).tubo(0.19, 0.19, 0.04, 0.02, 0.53, 0, 0, 0, 0, 20).cor(0xb9bccb, 0.35).fio([[0.02, 0.55, 0], [0.02, 0.76, 0], [0.05, 0.82, 0], [0.16, 0.82, 0]], 0.026, 12);
  for (const x of [-0.3, 0, 0.3]) o.cor(OURO, 0.35).aro(0.1, 0.024, x, 0.02, 0.325, 0, 0, 0, PI * 2, 20).cor(0xa8e0f2, 0.15, 'liso', 0.25).bola(0.095, x, 0.02, 0.315, 1, 1, 0.3, 0, 0, 0, 14);
  o.cor(0xb9bccb, 0.35).tubo(0.05, 0.05, 0.16, -0.66, 0, 0, 0, 0, PI / 2, 10); for (let i = 0; i < 3; i++) o.em(-0.78, 0, 0, () => o.cor(0xe0533f, 0.45).bola(0.12, 0, 0.13, 0, 0.2, 1, 0.45, 0, 0.5, 0, 12), 0, 1, (i * PI * 2) / 3); for (const l of [-1, 1]) o.cor(0xe0533f, 0.45).cubo(0.22, 0.03, 0.2, -0.44, -0.02, 0.38 * l, 0, 0, 0, 0.012);
}
const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const nomeia = (g: THREE.Group, nome: string): THREE.Group => { g.name = nome; return g; };
/** O lugar da coisa grande, atrás da casa. */
export const ATRAS: Record<Lar, [number, number, number, number]> = { cidade: [-1.12, 0, -0.7, 1], campo: [-1.42, 0, -0.9, 1.14], praia: [-1.2, 0, -0.8, 1.02], floresta: [-1.42, 0, -0.55, 0.98], neve: [-1.3, 0, -0.75, 1], castelo: [-1.22, 0, -0.95, 0.94], mar: [-0.95, 0, -0.5, 1], lua: [-1.36, 0, -0.75, 1] };

/** Flores, luzinhas e a coisa grande, conforme o que a casa já ganhou. */
export function melhorias(lar: Lar, n: number): THREE.Group {
  const g = n > 0 ? monta((o) => {
    for (const l of [-1, 1]) o.em((lar === 'castelo' ? 0.52 : 0.64) * l, 0.03, lar === 'campo' ? 1.24 : 1.2, () => canteiro(o, lar));
    if (n < 2) return;
    const [y, z, w] = BEIRAL[lar]; fioDeLuz(o, [-w, y, z], [w, y, z], lar === 'castelo' ? 6 : 9, 0.12);
    for (const l of [-1, 1]) o.em(1.12 * l, 0.02, 1.02, () => { o.cor(0x4a4550, 0.5).tubo(0.022, 0.03, 0.62, 0, 0, 0, 0, 0, 0, 10).tubo(0.06, 0.05, 0.04, 0, 0, 0, 0, 0, 0, 12).cor(0xffe39a, 0.2, 'liso', 0.8).bola(0.075, 0, 0.69, 0, 1, 1.1, 1, 0, 0, 0, 14).cor(0x4a4550, 0.5).torno([[0.1, 0], [0.05, 0.06], [0.001, 0.1]], 0, 0.75, 0, 14).halo(0, 0.69, 0.05, 0xffe39a, 0.8, l, 0.45); });
  }) : new THREE.Group();
  if (n > 2) { const e = ESPECIAL[lar](), [x, y, z, t] = ATRAS[lar]; e.position.set(x, y, z); e.scale.setScalar(t); g.add(e); }
  g.name = 'melhorias'; return g;
}
/** A casa de um lugar novo, sem as melhorias. */
export function casaDoLugar(c: Casa): THREE.Group { const lar = mora(c); return lar === 'cidade' ? new THREE.Group() : monta((o) => CASAS[lar](o, cores(c))); }
/** O que se mexe na casa: as pás do moinho giram, o balão e o submarino boiam. */
export function vive(g: THREE.Object3D, t: number): void { g.traverse((x) => { if (x.name === 'gira') x.rotation.z = -t * 0.7; else if (x.name === 'boia') { x.position.y = sin(t * 0.8) * 0.07; x.rotation.y = sin(t * 0.35) * 0.18; } }); }
