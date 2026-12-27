/** As coisas das brigas: de pé no chão, no meio, com 25 a 60 cm. */
import * as THREE from 'three';
import { coisa } from '../palco';
import { Obra } from '../festas/obra';
import { PERDIDAS } from '../povo/coisas';
import { bambole, bloco, bola, cavalinho, foguete, pipa, trem, ursinho, xilofone } from '../shopping/pecas';

type O = Obra;
export const monta = (f: (o: O) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const { PI, sin, cos } = Math;
const [MAD, CREME, VERM, AZUL, AMAR, VERDE, ROSA, ROXO] = [0xb98450, 0xfff4e2, 0xe2574c, 0x4f9fdc, 0xf6c445, 0x6fae4e, 0xf29ab6, 0x9a7fd6];

const escorrega = (o: O) => {
  for (const [x, z] of [[-0.34, -0.1], [-0.34, 0.1], [-0.12, -0.1], [-0.12, 0.1]]) o.cor(VERM, 0.5).barra([x, 0, z], [-0.23 + (x + 0.23) * 0.6, 0.62, z], 0.02);
  for (let i = 0; i < 4; i++) o.cor(AMAR, 0.5).barra([-0.33 + i * 0.018, 0.12 + i * 0.13, -0.1], [-0.33 + i * 0.018, 0.12 + i * 0.13, 0.1], 0.016);
  o.cor(AZUL, 0.4).cubo(0.28, 0.03, 0.25, -0.2, 0.6, 0, 0, 0, 0, 0.012).fio([[-0.06, 0.62, 0], [0.1, 0.46, 0], [0.28, 0.2, 0], [0.42, 0.09, 0], [0.56, 0.07, 0]], 0.028, 18);
  for (const l of [1, -1]) o.cor(AZUL, 0.4).fio([[-0.06, 0.66, 0.1 * l], [0.1, 0.5, 0.1 * l], [0.28, 0.24, 0.1 * l], [0.42, 0.13, 0.1 * l], [0.56, 0.11, 0.1 * l]], 0.024, 18).cor(AMAR, 0.5).fio([[-0.32, 0.62, 0.11 * l], [-0.3, 0.82, 0.11 * l], [-0.12, 0.82, 0.11 * l], [-0.06, 0.64, 0.11 * l]], 0.014, 14);
  for (let i = 0; i < 9; i++) { const k = i / 8, x = -0.04 + k * 0.58, y = k < 0.8 ? 0.62 - 0.53 * sin((k / 0.8) * PI * 0.5) : 0.08; o.cor(0x7cc0ee, 0.35).cubo(0.085, 0.02, 0.19, x, y, 0, 0, 0, k < 0.8 ? -0.8 * cos((k / 0.8) * PI * 0.5) : 0, 0.008); }
};
const cerca = (o: O, c = 0xffffff) => { for (let i = 0; i < 7; i++) o.cor(c, 0.75, 'madeira').cubo(0.13, 0.56, 0.05, -0.6 + i * 0.2, 0, 0, 0, 0, 0, 0.02).cubo(0.092, 0.092, 0.05, -0.6 + i * 0.2, 0.51, 0, 0, 0, PI / 4, 0.02); for (const y of [0.14, 0.38]) o.cor(c, 0.75, 'madeira').cubo(1.42, 0.07, 0.035, 0, y, -0.035, 0, 0, 0, 0.012); };
const barco = (o: O, c = 0xffffff) => {
  const casco = new THREE.Shape(); casco.moveTo(-0.62, 0.26); casco.quadraticCurveTo(-0.5, 0, -0.28, 0); casco.lineTo(0.34, 0); casco.quadraticCurveTo(0.58, 0.02, 0.7, 0.3); casco.closePath();
  o.cor(c, 0.6).forma(casco, 0.36, 0, 0.02, 0, 0, 0, 0, 1, 0.04);
};
const barcoResto = (o: O) => { o.cor(MAD, 0.8, 'madeira').barra([0, 0.24, 0], [0, 1.1, 0], 0.024); const v = new THREE.Shape(); v.moveTo(0, 0); v.lineTo(0.44, 0); v.quadraticCurveTo(0.3, 0.34, 0, 0.68); v.closePath(); o.cor(CREME, 0.9, 'pano').forma(v, 0.012, 0.04, 0.38, 0, 0, 0, 0, 1, 0.006); v.closePath(); o.cor(0xf7e3bd, 0.9, 'pano').forma(v, 0.012, -0.04, 0.38, 0, 0, PI, 0, 0.72, 0.006).cor(VERM, 0.6).cubo(0.2, 0.1, 0.012, 0.1, 1.02, 0, 0, 0, 0, 0.005); };
const parede = (o: O, c = 0xffffff) => { o.cor(c, 0.9, 'pano').cubo(1.36, 0.92, 0.09, 0, 0, 0, 0, 0, 0, 0.02); };
const paredeResto = (o: O) => { o.cor(0xf3e6cf, 0.7).cubo(1.42, 0.09, 0.12, 0, 0, 0.012, 0, 0, 0, 0.012).cor(MAD, 0.8, 'madeira').cubo(1.44, 0.06, 0.13, 0, 0.9, 0, 0, 0, 0, 0.015).cor(0xfffaf0, 0.6).cubo(0.4, 0.4, 0.02, 0.32, 0.34, 0.05, 0, 0, 0, 0.01).cor(0x9fd6ee, 0.25).cubo(0.32, 0.32, 0.02, 0.32, 0.38, 0.056, 0, 0, 0, 0.008).cor(0xfffaf0, 0.6).cubo(0.03, 0.34, 0.02, 0.32, 0.37, 0.066, 0, 0, 0, 0.005).cubo(0.34, 0.03, 0.02, 0.32, 0.525, 0.066, 0, 0, 0, 0.005); };
const balao = (o: O, c = 0xffffff) => { o.cor(c, 0.3).bola(0.4, 0, 1.0, 0, 1, 1.12, 1, 0, 0, 0, 28).tubo(0.02, 0.05, 0.06, 0, 0.51, 0, 0, 0, 0, 12); };
const balaoResto = (o: O) => { o.cor(0xfff6e6, 0.9).fio([[0, 0.52, 0], [0.05, 0.36, 0.01], [-0.03, 0.18, 0], [0, 0.03, 0]], 0.008, 14).cor(MAD, 0.8, 'pedra').bola(0.09, 0, 0.05, 0, 1.2, 0.7, 1, 0, 0, 0, 12); };

const FAZ: Record<string, (o: O, i: number) => void> = {
  bombom: (o, i) => { const c = [VERM, AZUL, AMAR, VERDE, ROSA, ROXO][i % 6]; o.cor(c, 0.25).bola(0.1, 0, 0.1, 0, 1, 0.92, 1, 0, 0, 0, 18).cor(0xffffff, 0.35).aro(0.099, 0.012, 0, 0.1, 0, PI / 2, 0, 0, 6.283, 24); for (const l of [1, -1]) o.cor(c, 0.3).tubo(0.07, 0.012, 0.09, 0.09 * l, 0.1, 0, 0, 0, -PI / 2 * l, 10); },
  figurinha: (o, i) => { const c = [AZUL, VERM, VERDE, ROXO, AMAR, ROSA][i % 6]; o.em(0, 0.13, 0, () => { o.cor(0xffffff, 0.6).cubo(0.2, 0.26, 0.014, 0, -0.13, 0, 0, 0, 0, 0.006).cor(c, 0.5).cubo(0.165, 0.2, 0.01, 0, -0.085, 0.007, 0, 0, 0, 0.004).cor(0xfff1a8, 0.4); estrela(o, 0.066, 0, 0.018, 0.016); }, 0, 1, -0.25); },
  biscoito: (o) => { o.em(0, 0.115, 0, () => { o.cor(0xd99a4e, 0.85, 'pedra').tubo(0.115, 0.115, 0.045, 0, -0.022, 0, 0, 0, 0, 22).cor(0x5a3322, 0.6); for (const [x, z] of [[0.04, 0.05], [-0.05, 0.03], [0.02, -0.06], [-0.04, -0.05], [0.075, -0.01]]) o.bola(0.02, x, 0.026, z, 1, 0.7, 1, 0, 0, 0, 7); }, 0, 1, PI / 2 - 0.25); },
  concha: (o, i) => o.em(0, 0, 0, () => PERDIDAS.concha(o, i), 0, 1.15),
  botao: (o) => o.em(0, 0, 0, () => PERDIDAS.botao(o, 0), 0, 1.5),
  bone: (o) => o.cor(0x6f9c62, 0.85, 'pano').torno([[0.185, 0.03], [0.19, 0.04], [0.165, 0.18], [0.09, 0.25], [0.001, 0.26]], 0, 0, 0, 26).cor(0xf3d47c, 0.85, 'pano').bola(0.022, 0, 0.262, 0).bola(0.2, 0, 0.045, 0.15, 0.82, 0.1, 0.95, 0.1, 0, 0, 20),
  oculos: (o) => { o.em(0, 0.13, 0, () => { o.cor(0xb0553f, 0.35); for (const l of [1, -1]) o.aro(0.105, 0.02, 0.125 * l, 0, 0, 0, 0, 0, 6.283, 26).barra([0.23 * l, 0.02, 0], [0.25 * l, 0, -0.24], 0.013); o.barra([-0.03, 0.02, 0], [0.03, 0.02, 0], 0.014).cor(0xd8eef6, 0.1); for (const l of [1, -1]) o.tubo(0.1, 0.1, 0.006, 0.125 * l, 0, -0.003, PI / 2, 0, 0, 24); }); },
  apito: (o) => { o.em(0, 0.1, 0, () => o.cor(VERM, 0.3).tubo(0.095, 0.095, 0.11, 0, 0, -0.055, PI / 2, 0, 0, 22).cubo(0.17, 0.075, 0.11, 0.12, 0.02, 0, 0, 0, 0, 0.012).cor(0x3a1f1a, 0.8).cubo(0.03, 0.02, 0.085, 0.06, 0.09, 0, 0, 0, 0, 0.004).cor(AMAR, 0.6).aro(0.04, 0.01, -0.12, 0.05, 0, 0, 0, 0, 6.283, 14).fio([[-0.14, 0.04, 0], [-0.26, -0.04, 0.06], [-0.2, -0.09, 0.18], [0, -0.09, 0.2], [0.14, -0.09, 0.14]], 0.01, 20)); },
  chave: (o) => { o.em(0, 0.12, 0, () => o.cor(0xf0b93a, 0.3).aro(0.075, 0.024, -0.13, 0, 0, 0, 0, 0, 6.283, 22).barra([-0.05, 0, 0], [0.22, 0, 0], 0.022).cubo(0.035, 0.08, 0.028, 0.15, -0.09, 0, 0, 0, 0, 0.006).cubo(0.035, 0.06, 0.028, 0.205, -0.07, 0, 0, 0, 0, 0.006), 0, 1, 0, 0.5); },
  bengala: (o) => { o.cor(0x8a5a35, 0.6, 'madeira').barra([0, 0, 0], [0, 0.6, 0], 0.028, 0.024).fio([[0, 0.58, 0], [0, 0.72, 0], [0.07, 0.79, 0], [0.15, 0.74, 0], [0.16, 0.66, 0]], 0.026, 18).cor(0x3a2a24, 0.8).tubo(0.032, 0.034, 0.05, 0, 0, 0, 0, 0, 0, 12); },
  livro: (o) => { o.em(0, 0.2, 0, () => { for (const l of [1, -1]) o.em(0.115 * l, 0, 0, () => o.cor(0xc65a4d, 0.75, 'pano').cubo(0.24, 0.32, 0.018, 0, -0.16, -0.016, 0, 0, 0, 0.006).cor(0xfffaf0, 0.9).cubo(0.215, 0.29, 0.022, 0, -0.145, 0.004, 0, 0, 0, 0.004).cor(l > 0 ? AZUL : AMAR, 0.7).cubo(0.13, 0.11, 0.004, 0, 0.0, 0.017, 0, 0, 0, 0.001).cor(0xc9b79a, 0.9).cubo(0.15, 0.012, 0.004, 0, -0.05, 0.017).cubo(0.15, 0.012, 0.004, 0, -0.085, 0.017), -0.35 * l); }, 0, 1, -0.3); },
  domino: (o) => { for (const [i, [x, r]] of ([[-0.24, 0], [0, 0], [0.24, 0]] as const).entries()) o.em(x, 0.17, 0, () => { o.cor(0xfffaf0, 0.35).cubo(0.17, 0.33, 0.055, 0, -0.165, 0, 0, 0, 0, 0.02).cor(0x4a3730, 0.7).cubo(0.13, 0.008, 0.004, 0, 0, 0.028); for (const [a, b] of [[[0, 0.08]], [[-0.035, 0.05], [0.035, 0.11]], [[-0.035, 0.045], [0, 0.08], [0.035, 0.115]]][i]) o.bola(0.016, a, b, 0.029, 1, 1, 0.3, 0, 0, 0, 8).bola(0.016, a, -b, 0.029, 1, 1, 0.3, 0, 0, 0, 8); }, r); },
  coroa: (o) => { o.cor(0xf4bf3a, 0.3).tubo(0.2, 0.18, 0.12, 0, 0, 0, 0, 0, 0, 30).aro(0.19, 0.02, 0, 0.02, 0, PI / 2, 0, 0, 6.283, 30); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; o.cor(0xf4bf3a, 0.3).em(cos(a) * 0.185, 0.1, sin(a) * 0.185, () => o.tubo(0.001, 0.06, 0.15, 0, 0, 0, 0, 0, 0, 8)).cor([VERM, AZUL, VERDE][i % 3], 0.25).bola(0.028, cos(a) * 0.2, 0.27, sin(a) * 0.2, 1, 1, 1, 0, 0, 0, 10); } },
  janela: (o) => { o.cor(0xe98c86, 0.6).cubo(1.0, 0.62, 0.1, 0, 0.1, 0, 0, 0, 0, 0.05).cor(0xfff4e2, 0.6).cubo(0.94, 0.12, 0.11, 0, 0.14, 0, 0, 0, 0, 0.03).cor(0x9fd6ee, 0.2); for (const x of [-0.27, 0.27]) o.cubo(0.38, 0.27, 0.02, x, 0.36, 0.05, 0, 0, 0, 0.03); o.cor(0x3a3230, 0.7); for (const x of [-0.3, 0.3]) o.tubo(0.12, 0.12, 0.09, x, 0.12, 0, PI / 2, 0, 0, 20); o.cor(0xf3e6cf, 0.4); for (const x of [-0.3, 0.3]) o.tubo(0.05, 0.05, 0.1, x, 0.12, 0, PI / 2, 0, 0, 14); },
  cata: (o) => { o.cor(CREME, 0.7).barra([0, 0, 0], [0, 0.5, 0], 0.016); for (let i = 0; i < 4; i++) o.em(0, 0.52, 0.03, () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.2, 0.0); s.quadraticCurveTo(0.17, 0.15, 0.02, 0.19); s.closePath(); o.cor([VERM, AMAR, AZUL, VERDE][i], 0.6).forma(s, 0.012, 0, 0, 0, 0, 0, 0, 1, 0.006); }, 0, 1, 0, (i * PI) / 2); o.cor(CREME, 0.4).bola(0.032, 0, 0.52, 0.05, 1, 1, 0.6, 0, 0, 0, 12); },
  escorrega,
  bloco: (o, i) => o.em(0, 0, 0, () => bloco(o, i), 0, 1),
  bola: (o) => bola(o, 0.14),
  bolona: (o) => bola(o, 0.25),
  folha: (o, i) => { const c = [0xd9823a, 0xc9563b, 0xe0a93e][i % 3]; const s = new THREE.Shape(); s.moveTo(0, -0.13); s.quadraticCurveTo(0.13, -0.02, 0, 0.15); s.quadraticCurveTo(-0.13, -0.02, 0, -0.13); o.em(0, 0.12, 0, () => o.cor(c, 0.8).forma(s, 0.012, 0, 0, 0, 0, 0, 0, 1, 0.006).cor(0x8a4a2a, 0.8).barra([0, -0.18, 0.01], [0, 0.1, 0.012], 0.008), 0, 1, -0.5, (i % 3) * 0.5 - 0.5); },
  flor: (o, i) => { const c = [ROSA, 0xfff0f4, AMAR][i % 3]; o.cor(VERDE, 0.8).barra([0, 0, 0], [0, 0.2, 0], 0.012); o.em(0, 0.22, 0.01, () => { o.cor(c, 0.75); for (let k = 0; k < 6; k++) o.bola(0.045, cos((k / 6) * 2 * PI) * 0.06, sin((k / 6) * 2 * PI) * 0.06, 0, 1, 1, 0.45, 0, 0, 0, 10); o.cor(c === AMAR ? 0xa9683a : AMAR, 0.8).bola(0.038, 0, 0, 0.012, 1, 1, 0.6, 0, 0, 0, 10); }, 0, 1, -0.3); },
  garrafa: (o, i) => { const c = [0x9fd8f0, 0xb5e6c4, 0xf3c5d4][i % 3]; o.em(0, 0.075, 0, () => o.cor(c, 0.15).torno([[0.001, 0], [0.07, 0], [0.072, 0.17], [0.03, 0.24], [0.03, 0.28], [0.001, 0.28]], 0, 0, 0, 18).cor(AZUL, 0.4).tubo(0.036, 0.036, 0.04, 0, 0.27, 0, 0, 0, 0, 14).cor(CREME, 0.6).tubo(0.0735, 0.0735, 0.07, 0, 0.06, 0, 0, 0, 0, 18), 0, 1, 0, -1.25); },
  papel: (o, i) => { o.cor([0xffffff, 0xfff0cf, 0xeaf2fb][i % 3], 0.95, 'pedra').bola(0.1, 0, 0.09, 0, 1, 0.9, 1, i, i * 2, 0, 9).bola(0.07, 0.05, 0.12, 0.03, 1, 0.8, 1, 1, i, 0, 7).bola(0.07, -0.05, 0.07, 0.04, 1, 0.9, 1, 2, i, 1, 7); },
  lapis: (o, i) => { const c = [VERM, AZUL, VERDE, AMAR][i % 4]; o.em(-0.16, 0.035, 0, () => o.cor(c, 0.5).tubo(0.032, 0.032, 0.24, 0, 0, 0, 0, 0, 0, 6).cor(0xf0cf9e, 0.8, 'madeira').tubo(0.011, 0.032, 0.06, 0, 0.24, 0, 0, 0, 0, 6).cor(c, 0.5).tubo(0.001, 0.011, 0.024, 0, 0.3, 0, 0, 0, 0, 6).cor(ROSA, 0.8).tubo(0.033, 0.033, 0.03, 0, -0.03, 0, 0, 0, 0, 10), 0, 1.05, 0, -PI / 2); },
  borracha: (o, i) => { o.cor([ROSA, AZUL, VERDE][i % 3], 0.85).cubo(0.2, 0.09, 0.12, 0, 0, 0, 0, 0, 0, 0.025).cor(0xffffff, 0.9).cubo(0.09, 0.096, 0.126, 0.06, -0.002, 0, 0, 0, 0, 0.025); },
  caixa: (o) => { o.cor(0xd8a868, 0.9, 'pano').cubo(0.78, 0.62, 0.62, 0, 0, 0, 0, 0, 0, 0.03).cor(0xf0d9a8, 0.6).cubo(0.13, 0.63, 0.63, 0, 0, 0, 0, 0, 0, 0.02).cor(VERM, 0.6).cubo(0.24, 0.14, 0.02, 0.22, 0.2, 0.31, 0, 0, 0, 0.01); },
  carroca: (o) => { o.cor(MAD, 0.8, 'madeira').cubo(0.92, 0.09, 0.5, 0, 0.26, 0, 0, 0, 0, 0.02); for (const [x, z, w, d] of [[0, 0.24, 0.92, 0.05], [0, -0.24, 0.92, 0.05], [0.44, 0, 0.05, 0.5], [-0.44, 0, 0.05, 0.5]]) o.cor(0xd09a5e, 0.8, 'madeira').cubo(w, 0.24, d, x, 0.33, z, 0, 0, 0, 0.015); for (const l of [1, -1]) { o.cor(VERM, 0.5).aro(0.2, 0.035, 0, 0.23, 0.31 * l, 0, 0, 0, 6.283, 26); for (let k = 0; k < 3; k++) o.barra([cos((k * PI) / 3) * 0.19, 0.23 + sin((k * PI) / 3) * 0.19, 0.31 * l], [-cos((k * PI) / 3) * 0.19, 0.23 - sin((k * PI) / 3) * 0.19, 0.31 * l], 0.018); } o.cor(0xf2993a, 0.6, 'pedra'); for (let i = 0; i < 9; i++) o.bola(0.11, -0.32 + (i % 5) * 0.16, 0.5 + (i > 4 ? 0.11 : 0), i > 4 ? 0.02 : 0.08 * ((i % 2) * 2 - 1), 1, 0.96, 1, 0, 0, 0, 14); },
  chapeu: (o) => o.cor(0xe9c676, 0.95, 'palha').torno([[0.15, 0.045], [0.135, 0.15], [0.1, 0.195], [0.001, 0.2]], 0, 0, 0, 30).torno([[0.13, 0.035], [0.29, 0.02], [0.3, 0.03], [0.13, 0.07]], 0, 0, 0, 30).cor(0xe8705f, 0.8, 'pano').tubo(0.146, 0.155, 0.045, 0, 0.055, 0, 0, 0, 0, 30),
  caderno: (o) => o.cor(AZUL, 0.7).cubo(0.24, 0.3, 0.03, 0, 0, 0),
};
function estrela(o: O, r: number, x: number, y: number, z: number): void { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.48 : r; if (i) s.lineTo(cos(a) * q, sin(a) * q); else s.moveTo(cos(a) * q, sin(a) * q); } s.closePath(); o.forma(s, 0.006, x, y, z, 0, 0, 0, 1, 0.004); }

/** Comida e natureza já existem prontas: nome do modelo e o tamanho. */
const PRONTO: Record<string, [string, number]> = { morango: ['c_morango', 0.2], cenoura: ['c_cenoura', 0.3], laranja: ['c_laranja', 0.24], maca: ['c_maca', 0.24], pao: ['c_pao', 0.32], queijo: ['c_queijo', 0.28], pedra: ['n_rock_a', 0.95] };
const BRINQ: Record<string, [(o: O) => void, number]> = { pipa: [(o) => o.em(0, 0.62, 0, () => pipa(o), 0, 1), 0.85], cavalo: [cavalinho, 0.85], xilofone: [(o) => o.em(0, 0.2, 0, () => xilofone(o), 0, 1, 0.9), 0.9], trem: [(o) => trem(o, 0), 0.95], foguete: [foguete, 0.8], bambole: [(o) => o.em(0, 0.45, 0, () => bambole(o)), 0.8], urso: [ursinho, 0.8] };
/** Uma coisa pronta para o palco. `i` muda a cor quando há várias iguais. */
export function faz(nome: string, i = 0): THREE.Group {
  if (PRONTO[nome]) return coisa(...PRONTO[nome], i * 1.3);
  const b = BRINQ[nome], g = new THREE.Group(), m = monta(b ? b[0] : (o) => FAZ[nome](o, i));
  if (b) m.scale.setScalar(b[1]);
  g.add(m);
  return g;
}

/* ---------- o que se corta no meio: [metade da esquerda, metade da direita] ---------- */
const fatia = (o: O, l: number, r: number, h: number, y: number) => o.geo(new THREE.CylinderGeometry(r, r, h, 24, 1, false, l > 0 ? 0 : PI, PI), new THREE.Matrix4().makeTranslation(0, y + h / 2, 0));
const corte = (o: O, l: number, w: number, h: number, y: number) => o.geo(new THREE.PlaneGeometry(w, h), new THREE.Matrix4().makeRotationY((-PI / 2) * l).setPosition(0, y + h / 2, 0));
const MEIAS: Record<string, (o: O, l: 1 | -1) => void> = {
  chocolate: (o, l) => o.em(0, 0.3, 0, () => {
    o.cor(0x6b3a22, 0.45).cubo(0.31, 0.5, 0.06, 0.158 * l, -0.25, 0, 0, 0, 0, 0.015);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) o.cor(0x7d4629, 0.4).cubo(0.125, 0.125, 0.05, (0.083 + i * 0.15) * l, -0.225 + j * 0.16, 0.035, 0, 0, 0, 0.02);
    o.cor(VERM, 0.4).cubo(0.318, 0.17, 0.085, 0.158 * l, -0.29, 0, 0, 0, 0, 0.012).cor(0xe9edf2, 0.25).cubo(0.316, 0.03, 0.08, 0.158 * l, -0.12, 0, 0, 0, 0, 0.006);
  }, 0, 1, -0.22),
  bolo: (o, l) => { o.cor(0xf0c07a, 0.9, 'pedra'); fatia(o, l, 0.4, 0.3, 0.03); o.cor(0xf6d39a, 0.95, 'pedra'); corte(o, l, 0.8, 0.3, 0.03); o.cor(0xf29ab6, 0.6); fatia(o, l, 0.415, 0.09, 0.28); corte(o, l, 0.83, 0.05, 0.16); for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * PI - PI / 2; o.cor(0xffffff, 0.6).bola(0.055, cos(a) * 0.32 * l, 0.39, sin(a) * 0.32, 1, 0.8, 1, 0, 0, 0, 10).cor(VERM, 0.35).bola(0.04, cos(a) * 0.32 * l, 0.44, sin(a) * 0.32, 1, 1, 1, 0, 0, 0, 10); } o.cor(0xffffff, 0.4); fatia(o, l, 0.5, 0.025, 0); },
  pizza: (o, l) => o.em(0, 0.36, 0, () => { o.cor(0xd9964a, 0.9, 'pedra'); fatia(o, l, 0.44, 0.045, -0.02); o.cor(0xf7cf62, 0.6); fatia(o, l, 0.385, 0.03, 0.012); for (const [r, a] of [[0.2, 0.5], [0.28, -0.4], [0.27, 1.1], [0.12, -0.9], [0.29, 0.1]]) o.cor(0xcf4a38, 0.55).tubo(0.055, 0.055, 0.014, cos(a) * r * l, 0.04, sin(a) * r, 0, 0, 0, 14); for (const [r, a] of [[0.3, 0.75], [0.17, -0.2], [0.22, 1.35], [0.3, -0.85]]) o.cor(VERDE, 0.7).bola(0.026, cos(a) * r * l, 0.048, sin(a) * r, 1.4, 0.5, 0.8, 0, a, 0, 7); }, 0, 1, PI / 2 - 0.3),
  melancia: (o, l) => o.em(0, 0.38, 0, () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.5 * l, 0); s.absarc(0, 0, 0.5, l > 0 ? 0 : PI, l > 0 ? -PI / 2 : PI * 1.5, l > 0); s.closePath(); o.cor(0x3f8f45, 0.6).forma(s, 0.15, 0, 0, 0, 0, 0, 0, 1, 0); o.cor(0xe9f3c8, 0.7).forma(s, 0.16, 0, 0.0, 0, 0, 0, 0, 0.92, 0); o.cor(0xec4f56, 0.5, 'pedra').forma(s, 0.17, 0, 0.0, 0, 0, 0, 0, 0.86, 0); o.cor(0x33211c, 0.5); for (const [r, a] of [[0.2, -0.4], [0.3, -0.8], [0.18, -1.15], [0.34, -0.28], [0.33, -1.25]]) for (const z of [1, -1]) o.bola(0.02, cos(a) * r * l, sin(a) * r, 0.087 * z, 0.75, 1.2, 0.4, 0, 0, 0, 7); }),
  sanduiche: (o, l) => { const t = (y: number, h: number, c: number, r = 0.4, asp = 0.9) => o.cor(c, asp, 'pedra').cubo(r, h, 0.5, (r / 2 + 0.003) * l, y, 0, 0, 0, 0, 0.02); t(0, 0.09, 0xe0ac66); t(0.09, 0.035, 0x7fbf55, 0.425); t(0.125, 0.045, 0xf7cb52, 0.41, 0.6); t(0.17, 0.045, 0xe2574c, 0.385, 0.5); t(0.215, 0.03, 0xf3a9a2, 0.41); t(0.245, 0.1, 0xe6b571); },
};
export const metades = (nome: string): [THREE.Group, THREE.Group] => [monta((o) => MEIAS[nome](o, -1)), monta((o) => MEIAS[nome](o, 1))];

/* ---------- o que quebrou: cada peça com o seu lugar [x, y] ---------- */
export interface Peca3 { faz: (o: O) => void; x: number; y: number; z?: number; /** Peças com o mesmo nome servem uma no lugar da outra. */ tipo: string }
const tijolo = (c: number, w: number, h: number, x: number, y: number, tipo: string): Peca3 => ({ tipo, x, y, faz: (o) => o.cor(c, 0.6).cubo(w, h, 0.26, 0, 0, 0, 0, 0, 0, 0.03).cor(0xfff4e2, 0.6).cubo(w * 0.62, h * 0.5, 0.012, 0, h * 0.25, 0.13, 0, 0, 0, 0.005) });
const roda = (x: number, y: number, r = 0.13): Peca3 => ({ tipo: 'roda', x, y, z: 0.1, faz: (o) => o.em(0, r, 0, () => o.cor(0x3a3230, 0.8).tubo(r, r, 0.1, 0, 0, -0.05, PI / 2, 0, 0, 22).cor(AMAR, 0.4).tubo(r * 0.55, r * 0.55, 0.11, 0, 0, -0.055, PI / 2, 0, 0, 16)) });
export const QUEBRA: Record<string, Peca3[]> = {
  torre: [tijolo(AZUL, 0.62, 0.24, 0, 0, 'a'), tijolo(VERDE, 0.5, 0.24, 0, 0.24, 'b'), tijolo(AMAR, 0.38, 0.24, 0, 0.48, 'c'), tijolo(VERM, 0.26, 0.24, 0, 0.72, 'd'), { tipo: 'e', x: 0, y: 0.96, faz: (o) => o.cor(ROXO, 0.5).tubo(0.01, 0.17, 0.28, 0, 0, 0, 0, 0, 0, 22).cor(AMAR, 0.4).bola(0.04, 0, 0.29, 0) }],
  castelo: [{ tipo: 'a', x: 0, y: 0, faz: (o) => { o.cor(0xe9cf9a, 1, 'pedra').cubo(0.92, 0.3, 0.4, 0, 0, 0, 0, 0, 0, 0.03).cor(0x9a6b3f, 0.9).cubo(0.2, 0.2, 0.02, 0, 0, 0.2, 0, 0, 0, 0.01); } }, ...[-0.32, 0.32].map((x): Peca3 => ({ tipo: 'b', x, y: 0.3, faz: (o) => { o.cor(0xe3c68c, 1, 'pedra').tubo(0.13, 0.15, 0.3, 0, 0, 0, 0, 0, 0, 18); for (let i = 0; i < 6; i++) o.cubo(0.06, 0.07, 0.06, cos((i / 6) * 2 * PI) * 0.11, 0.3, sin((i / 6) * 2 * PI) * 0.11, 0, -(i / 6) * 2 * PI, 0, 0.01); } })), { tipo: 'c', x: 0, y: 0.3, faz: (o) => o.cor(0xefd8a6, 1, 'pedra').tubo(0.17, 0.2, 0.36, 0, 0, 0, 0, 0, 0, 20).tubo(0.005, 0.2, 0.22, 0, 0.36, 0, 0, 0, 0, 20) }, { tipo: 'd', x: 0, y: 0.84, faz: (o) => o.cor(MAD, 0.8).barra([0, 0, 0], [0, 0.32, 0], 0.012).cor(VERM, 0.6).cubo(0.2, 0.12, 0.012, 0.1, 0.18, 0, 0, 0, 0, 0.005) }],
  robo: [{ tipo: 'a', x: 0, y: 0, faz: (o) => { o.cor(0x5b6b7c, 0.5).cubo(0.5, 0.14, 0.34, 0, 0, 0, 0, 0, 0, 0.05); for (const x of [-0.16, 0, 0.16]) o.cor(0xc9d3dc, 0.4).tubo(0.05, 0.05, 0.36, x, 0.07, -0.18, PI / 2, 0, 0, 14); } }, { tipo: 'b', x: 0, y: 0.14, faz: (o) => { o.cor(0x7cc0ee, 0.4).cubo(0.46, 0.42, 0.3, 0, 0, 0, 0, 0, 0, 0.05).cor(CREME, 0.5).cubo(0.28, 0.2, 0.02, 0, 0.12, 0.15, 0, 0, 0, 0.01); for (const [i, c] of [VERM, AMAR, VERDE].entries()) o.cor(c, 0.3).bola(0.032, -0.08 + i * 0.08, 0.22, 0.165, 1, 1, 0.5, 0, 0, 0, 10); } }, ...[-0.33, 0.33].map((x): Peca3 => ({ tipo: 'c', x, y: 0.2, faz: (o) => o.cor(0xc9d3dc, 0.4).bola(0.07, 0, 0.28, 0).barra([0, 0.28, 0], [0, 0.08, 0.02], 0.035).cor(AMAR, 0.4).bola(0.07, 0, 0.06, 0.02, 1, 0.9, 1) })), { tipo: 'd', x: 0, y: 0.56, faz: (o) => { o.cor(0x9ad0f2, 0.4).cubo(0.4, 0.3, 0.28, 0, 0.02, 0, 0, 0, 0, 0.06); for (const l of [1, -1]) o.cor(0xffffff, 0.3).bola(0.062, 0.09 * l, 0.19, 0.13, 1, 1, 0.5, 0, 0, 0, 14).cor(0x2b1712, 0.2).bola(0.032, 0.09 * l, 0.19, 0.158, 1, 1, 0.5, 0, 0, 0, 10); o.cor(VERM, 0.5).fio([[-0.07, 0.1, 0.145], [0, 0.075, 0.15], [0.07, 0.1, 0.145]], 0.012, 10).cor(0xc9d3dc, 0.4).barra([0, 0.32, 0], [0, 0.42, 0], 0.012).cor(VERM, 0.3).bola(0.035, 0, 0.44, 0); } }],
  casinha: [{ tipo: 'a', x: 0, y: 0, faz: (o) => o.cor(0xf7d98c, 0.8).cubo(0.78, 0.5, 0.4, 0, 0, 0, 0, 0, 0, 0.03) }, { tipo: 'b', x: -0.16, y: 0, z: 0.21, faz: (o) => o.cor(0xb5653f, 0.7, 'madeira').cubo(0.2, 0.34, 0.04, 0, 0, 0, 0, 0, 0, 0.02).cor(AMAR, 0.4).bola(0.02, 0.06, 0.17, 0.03) }, { tipo: 'c', x: 0.19, y: 0.16, z: 0.21, faz: (o) => o.cor(0xffffff, 0.6).cubo(0.22, 0.22, 0.03, 0, 0, 0, 0, 0, 0, 0.02).cor(0x9fd6ee, 0.25).cubo(0.16, 0.16, 0.04, 0, 0.03, 0, 0, 0, 0, 0.01) }, { tipo: 'd', x: 0, y: 0.5, faz: (o) => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.4); s.closePath(); o.cor(VERM, 0.7, 'pano').forma(s, 0.46, 0, 0, 0, 0, 0, 0, 1, 0.02); } }, { tipo: 'e', x: 0.24, y: 0.68, faz: (o) => o.cor(0xc9744f, 0.9, 'pedra').cubo(0.12, 0.28, 0.12, 0, 0, 0, 0, 0, 0, 0.015).cor(CREME, 0.8).cubo(0.16, 0.05, 0.16, 0, 0.27, 0, 0, 0, 0, 0.015) }],
  carrinho: [{ tipo: 'a', x: 0, y: 0.12, faz: (o) => o.cor(VERM, 0.35).cubo(1.0, 0.24, 0.42, 0, 0, 0, 0, 0, 0, 0.08).cor(AMAR, 0.3).bola(0.05, 0.49, 0.13, 0.12, 0.5, 1, 1).bola(0.05, 0.49, 0.13, -0.12, 0.5, 1, 1).cor(0xfff4e2, 0.5).cubo(0.9, 0.04, 0.43, 0, 0.1, 0, 0, 0, 0, 0.01) }, roda(-0.29, 0, 0.14), roda(0.29, 0, 0.14), { tipo: 'c', x: -0.06, y: 0.36, faz: (o) => o.cor(0xe98079, 0.35).cubo(0.5, 0.24, 0.36, 0, 0, 0, 0, 0, 0, 0.09).cor(0xbfe4f5, 0.2).cubo(0.18, 0.14, 0.37, 0.12, 0.05, 0, 0, 0, 0, 0.03).cubo(0.18, 0.14, 0.37, -0.12, 0.05, 0, 0, 0, 0, 0.03) }, { tipo: 'd', x: -0.06, y: 0.6, faz: (o) => o.cor(AZUL, 0.4).tubo(0.05, 0.07, 0.09, 0, 0, 0, 0, 0, 0, 16).cor(0xffe27a, 0.3, 'liso', 0.5).bola(0.055, 0, 0.1, 0, 1, 0.9, 1) }],
};
/** O que se pinta: a parte branca (que ganha cor) e o resto. */
export const PINTA: Record<string, [(o: O) => void, ((o: O) => void) | null]> = { cerca: [cerca, null], barco: [barco, barcoResto], parede: [parede, paredeResto], balao: [balao, balaoResto] };
export const COR: Record<string, number> = { azul: 0x2f7fe0, amarelo: 0xffd21f, verde: 0x3fae49, vermelho: 0xe23b35, laranja: 0xff8a1f, branco: 0xffffff, rosa: 0xff8fb8, roxo: 0x8a4fd0 };
/** Balde de tinta com a cor à mostra. */
export function balde(cor: number, r = 0.2): THREE.Group {
  const g = new THREE.Group();
  g.add(monta((o) => { o.cor(0xd3dbe2, 0.35).torno([[0.001, 0], [r * 0.8, 0], [r, r * 1.5], [r * 1.07, r * 1.52], [r * 0.95, r * 1.5], [r * 0.78, 0.03]], 0, 0, 0, 26).aro(r * 1.02, 0.012, 0, r * 1.5, 0, 0, 0, 0, PI, 20); }));
  const tinta = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 28), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.25 }));
  tinta.rotation.x = -PI / 2; tinta.position.y = r * 1.38; tinta.receiveShadow = true;
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.88, r * 0.7, 26, 1, true), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.4 }));
  faixa.position.y = r * 0.8;
  g.add(tinta, faixa);
  g.userData.tinta = [tinta, faixa];
  return g;
}
/** Tapete de piquenique, para mudar o lugar. */
export const toalha = (c: number): THREE.Group => monta((o) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) o.cor((i + j) % 2 ? c : 0xfffaf0, 0.95, 'pano').cubo(0.36, 0.012, 0.36, -0.9 + i * 0.36, 0, -0.54 + j * 0.36, 0, 0, 0, 0.004); });
/** Bandeirinhas ao fundo. */
export const bandeirinhas = (): THREE.Group => monta((o) => { const p: [number, number, number][] = []; for (let i = 0; i <= 10; i++) { const x = -2.4 + i * 0.48; p.push([x, 2.35 - 0.3 * sin((i / 10) * PI), -1.9]); } o.cor(0xfff4e2, 0.8).fio(p, 0.012, 30); for (let i = 0; i < 10; i++) { const [x, y, z] = p[i]; const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.26, 0); s.lineTo(0.13, -0.28); s.closePath(); o.cor([VERM, AMAR, AZUL, VERDE, ROSA][i % 5], 0.8, 'pano').forma(s, 0.008, x + 0.1, y - 0.01, z, 0, 0, 0, 1, 0); } for (const x of [-2.4, 2.4]) o.cor(MAD, 0.8, 'madeira').barra([x, 0, -1.9], [x, 2.4, -1.9], 0.035); });
