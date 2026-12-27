/** Roupas, chapéus e objetos dos moradores, feitos na oficina de enfeites. Medidas do corpo esculpido: a cabeça tem o alto em 1,9 e o rosto virado para +z. */
import type { Pose } from '../movimento';
import type { Obra } from '../festas/obra';
import * as THREE from 'three';
import { coracao, estrela } from '../festas/obra';
import { OSSO, type Peca } from './bicho';

const { cabeca, peito, maoE, maoD } = OSSO;
const PALHA = 0xe6c37c, MADEIRA = 0xb07a48, AGUA = 0xa9dcf0;
type O = Obra;
export const naCabeca = (faz: (o: O) => void): Peca => ({ osso: cabeca, faz });
const noPeito = (faz: (o: O) => void): Peca => ({ osso: peito, faz });

/* ---------- na cabeça ---------- */
/** `desce`: para cabeça sem pelo, o chapéu assenta mais baixo. */
export const chapeuPalha = (fita: number, desce = 0): Peca => naCabeca((o) => o.em(0, 1.8 - desce, -0.02, () => o.cor(PALHA, 0.95, 'palha').torno([[0.36, 0.0], [0.33, 0.06], [0.27, 0.22], [0.16, 0.285], [0.001, 0.29]], 0, 0, 0, 26).torno([[0.001, 0.0], [0.5, -0.015], [0.68, -0.05], [0.7, -0.035], [0.68, -0.02], [0.5, 0.02], [0.33, 0.035]], 0, 0, 0, 26)
  .cor(fita, 0.8, 'pano').torno([[0.35, 0.035], [0.352, 0.05], [0.327, 0.115], [0.31, 0.115]], 0, 0, 0, 26), 0, 1, -0.1));
export const bone = (c: number, aba = c): Peca => naCabeca((o) => o.em(0, 1.7, 0.0, () => { o.cor(c, 0.85, 'pano').torno([[0.49, -0.03], [0.505, 0.0], [0.45, 0.15], [0.32, 0.285], [0.14, 0.352], [0.001, 0.36]], 0, 0, 0, 26).bola(0.04, 0, 0.362, 0, 1, 0.6, 1, 0, 0, 0, 8);
  o.cor(aba, 0.85, 'pano').bola(0.36, 0, 0.01, 0.42, 1, 0.1, 0.95, 0.2, 0, 0, 18); }, 0, 1, -0.16));
export const boina = (c: number): Peca => naCabeca((o) => o.cor(c, 0.95, 'pano').em(0.03, 1.79, 0.0, () => o.bola(0.43, 0, 0.06, 0, 1.05, 0.34, 1, 0, 0, 0, 18).torno([[0.34, -0.06], [0.37, -0.05], [0.36, 0]], 0, 0, 0, 22).tubo(0.012, 0.018, 0.07, 0, 0.19, 0, 0, 0, 0.3, 6), 0, 1, -0.08, -0.14));
export const lencinho = (c: number, bolinha: number): Peca => naCabeca((o) => o.em(0, 1.5, -0.06, () => {
  o.cor(c, 0.9, 'pano').geoMeia(0.56, 0, 0, 0, -0.12); o.cor(bolinha, 0.9);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.18 + (i / 16) * 0.36, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9 - 0.12, y = Math.sqrt(Math.max(0, 0.566 ** 2 - x * x - z * z)); if (z < 0.24) o.bola(0.032, x, y, z, 1, 0.4, 1, 0, 0, 0, 7); }
}));
export const flor = (c: number, x = 0.3, y = 1.8, z = 0.2): Peca => naCabeca((o) => o.em(x, y, z, () => { o.cor(c, 0.75); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; o.bola(0.062, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0, 1, 1, 0.5, 0, 0, 0, 9); } o.cor(0xf5c74a, 0.7).bola(0.052, 0, 0, 0.022, 1, 1, 0.6, 0, 0, 0, 9); }, 0.35, 1, -0.35));
export const faixa = (c: number): Peca => naCabeca((o) => o.cor(c, 0.9, 'pano').em(0, 1.655, 0.02, () => o.aro(0.505, 0.042, 0, 0, 0, Math.PI / 2, 0, 0, Math.PI * 2, 30, 1.02, 0.98, 1.5), 0, 1, -0.16));
/* ---------- no rosto ---------- */
export const oculos = (c: number, r = 0.15): Peca => naCabeca((o) => { o.cor(c, 0.35); for (const l of [1, -1]) o.aro(r, 0.016, 0.262 * l, 1.462, 0.625, 0, 0.32 * l, 0, 6.283, 22).barra([0.4 * l, 1.49, 0.57], [0.585 * l, 1.53, 0.12], 0.013); o.barra([-0.115, 1.49, 0.675], [0.115, 1.49, 0.675], 0.013); });
export const escuros = (c: number): Peca => naCabeca((o) => { for (const l of [1, -1]) o.cor(0x2a2730, 0.12).bola(0.15, 0.262 * l, 1.462, 0.625, 1, 0.82, 0.22, 0, 0.32 * l, 0, 16).cor(c, 0.4).aro(0.15, 0.02, 0.262 * l, 1.462, 0.625, 0, 0.32 * l, 0, 6.283, 20, 1, 0.82).barra([0.4 * l, 1.49, 0.57], [0.585 * l, 1.53, 0.12], 0.014); o.barra([-0.115, 1.49, 0.675], [0.115, 1.49, 0.675], 0.016); });
/* ---------- no pescoço e no corpo ---------- */
/** Volta do pescoço, por onde passam fitas e colares. */
const gola = (o: O, r: number, t: number, achata = 0.8): O => o.aro(r, t, 0, 0.985, 0.03, Math.PI / 2 - 0.18, 0, 0, 6.283, 28, 1, achata + 0.12, 1.3);
export const lencoPescoco = (c: number): Peca => noPeito((o) => { gola(o.cor(c, 0.9, 'pano'), 0.46, 0.055); o.bola(0.075, 0, 0.93, 0.47, 1, 0.8, 0.8, 0, 0, 0, 10).tubo(0.09, 0.02, 0.2, -0.07, 0.72, 0.49, 0.15, 0, 0.3, 8).tubo(0.09, 0.02, 0.17, 0.08, 0.75, 0.49, 0.15, 0, -0.35, 8); });
export const apito = (fita: number): Peca => noPeito((o) => { o.cor(fita, 0.8).fio([[-0.36, 0.98, 0.22], [-0.2, 0.86, 0.46], [0, 0.74, 0.53], [0.2, 0.86, 0.46], [0.36, 0.98, 0.22]], 0.014, 18).cor(0xe9edf0, 0.25).bola(0.045, 0, 0.7, 0.55, 1, 1, 0.8, 0, 0, 0, 10).cubo(0.09, 0.035, 0.05, 0.055, 0.7, 0.55); });
export const fitaMetrica = (): Peca => noPeito((o) => { gola(o.cor(0xf3cf5b, 0.7), 0.455, 0.035); for (const l of [1, -1]) { o.cor(0xf3cf5b, 0.7).cubo(0.09, 0.4, 0.014, 0.23 * l, 0.5, 0.475, -0.06, 0.2 * l, 0, 0.005).cor(0x5b4636, 0.8); for (let i = 0; i < 6; i++) o.cubo(i % 2 ? 0.03 : 0.05, 0.008, 0.018, 0.21 * l, 0.53 + i * 0.06, 0.476, 0, 0.2 * l, 0, 0.002); } });
export const gravatinha = (c: number): Peca => noPeito((o) => { o.cor(c, 0.7, 'pano'); for (const l of [1, -1]) o.bola(0.1, 0.105 * l, 0.92, 0.475, 1, 0.72, 0.4, 0, 0.2 * l, 0.25 * l, 10); o.bola(0.045, 0, 0.92, 0.5, 1, 1, 0.8, 0, 0, 0, 8); });
/** Bolsa de lado, com a alça atravessada. */
export const bolsa = (c: number, aba: number): Peca => noPeito((o) => { o.cor(aba, 0.85, 'pano').fio([[-0.42, 1.0, -0.02], [-0.22, 0.86, 0.45], [0.1, 0.62, 0.57], [0.42, 0.42, 0.34], [0.5, 0.36, 0.05]], 0.022, 18).fio([[-0.42, 1.0, -0.02], [-0.2, 0.86, -0.42], [0.18, 0.62, -0.52], [0.46, 0.42, -0.24], [0.5, 0.36, 0.05]], 0.022, 18);
  o.em(0.56, 0.2, 0.06, () => o.cor(c, 0.85, 'pano').cubo(0.36, 0.3, 0.13, 0, 0, 0, 0, 0, 0, 0.05).cor(aba, 0.85, 'pano').cubo(0.38, 0.17, 0.15, 0, 0.15, 0, 0, 0, 0, 0.05).cor(0xf0c35a, 0.4).bola(0.024, 0, 0.18, 0.08, 1, 1, 0.6, 0, 0, 0, 7), Math.PI / 2 - 0.1, 1, 0, -0.06); });

/* ---------- poses de quem segura alguma coisa ---------- */
/** Mãos na frente da barriga, uma mais alta (vassoura, rastelo). */
export const POSE = {
  cabo: (p: Pose) => { p.cala(1); p.braco(1, -0.4, 0.62, 0.95, true); p.mao(1, 0.35, 0.45, true); p.braco(-1, -0.62, 0.5, 0.9, true); p.mao(-1, 0.05, 0.5, true); },
  regador: (p: Pose) => { p.cala(1); p.braco(1, -0.25, 0.85, 0.35, true); p.mao(1, 0.25, 0.25, true); p.braco(-1, -0.66, 0.1, 0.1, true); p.mao(-1, 0.05, 0.2, true); },
  abraca: (p: Pose) => { p.cala(1); for (const l of [1, -1] as const) { p.braco(l, -0.42, 0.75, 0.85, true); p.mao(l, 0.12, 0.42, true); } },
  mostra: (p: Pose) => { p.cala(1); p.braco(1, -0.18, 0.8, 0.55, true); p.mao(1, 0.45, 0.3, true); p.braco(-1, -0.66, 0.1, 0.1, true); p.mao(-1, 0.05, 0.2, true); },
  alto: (p: Pose) => { p.cala(1); p.braco(1, 0.35, 0.35, 0.2, true); p.mao(1, 0.5, 0.1, true); p.braco(-1, -0.66, 0.1, 0.1, true); p.mao(-1, 0.05, 0.2, true); },
  bengala: (p: Pose) => { p.cala(1); p.braco(-1, -0.45, 0.55, 0.15, true); p.mao(-1, 0.05, 0.1, true); p.braco(1, -0.66, 0.05, 0.05, true); p.mao(1, 0.05, 0.2, true); },
} satisfies Record<string, (p: Pose) => void>;
const mao = (osso: number, pose: (p: Pose) => void, faz: (o: O) => void, solta?: [number, number, number]): Peca => ({ osso, pose, faz, solta });

export const vassoura = (): Peca => mao(maoE, POSE.cabo, (o) => { o.cor(MADEIRA, 0.8, 'madeira').barra([0, 0.42, -0.12], [-0.12, -0.5, 0.2], 0.022); o.em(-0.12, -0.5, 0.2, () => { o.cor(0xd9574c, 0.8).tubo(0.05, 0.07, 0.08, 0, -0.04, 0); o.cor(PALHA, 1, 'palha'); for (let i = 0; i < 9; i++) { const x = (i / 8 - 0.5) * 0.3; o.barra([x * 0.35, 0, 0], [x, -0.2, (i % 2) * 0.03], 0.02, 0.026, 6); } }, 0, 1, -0.25); });
export const rastelo = (): Peca => mao(maoE, POSE.cabo, (o) => { o.cor(MADEIRA, 0.8, 'madeira').barra([0, 0.42, -0.12], [-0.12, -0.55, 0.22], 0.022); o.cor(0x5f9a5a, 0.6).cubo(0.34, 0.035, 0.03, -0.12, -0.58, 0.23); for (let i = 0; i < 7; i++) o.barra([-0.27 + i * 0.05, -0.56, 0.23], [-0.27 + i * 0.05, -0.68, 0.3], 0.01, 0.01, 5); });
export const regador = (c: number): Peca[] => [mao(maoE, POSE.regador, (o) => o.em(0, -0.2, 0.06, () => { o.cor(c, 0.45).torno([[0.001, 0], [0.13, 0], [0.14, 0.02], [0.125, 0.2], [0.1, 0.22], [0.09, 0.2]], 0, 0, 0, 16).barra([0, 0.05, 0.1], [0, 0.23, 0.34], 0.03, 0.022).tubo(0.065, 0.03, 0.05, 0, 0.23, 0.33, 0.95, 0, 0, 12).fio([[0, 0.2, -0.1], [0, 0.3, -0.03], [0, 0.24, 0.08]], 0.017, 10); }, 0, 1.15, 0.35)),
  mao(maoE, POSE.regador, (o) => { o.cor(AGUA, 0.1, 'liso', 0.25); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.03; o.fio([[x * 0.6, -0.1, 0.52], [x, -0.12, 0.64], [x * 1.6, -0.34, 0.74], [x * 1.8, -0.62, 0.78]], 0.009, 8); } }, [0, -0.1, 0.52])];
export const caixote = (c: number, coisa: 'pacote' | 'laranjas' | 'roupa'): Peca => mao(maoE, POSE.abraca, (o) => o.em(-0.24, -0.12, 0.17, () => {
  if (coisa === 'pacote') o.cor(c, 0.9).cubo(0.5, 0.36, 0.36, 0, 0, 0, 0, 0, 0, 0.03).cor(0xe9d3a6, 0.8).cubo(0.09, 0.365, 0.365, 0, 0, 0, 0, 0, 0, 0.01).cor(0xe06a5c, 0.8).bola(0.06, 0, 0.375, 0.06, 1, 0.3, 1, 0, 0, 0, 9);
  else { o.cor(c, 0.85, 'madeira'); for (const y of [0, 0.1]) { for (const s of [1, -1]) o.varia(0.05).cubo(0.52, 0.08, 0.022, 0, y, 0.16 * s, 0, 0, 0, 0.008).cubo(0.022, 0.08, 0.32, 0.25 * s, y, 0, 0, 0, 0, 0.008); } o.cubo(0.5, 0.02, 0.32, 0, 0, 0, 0, 0, 0, 0.005);
    for (let i = 0; i < 8; i++) { const x = -0.18 + (i % 4) * 0.12, z = i > 3 ? 0.075 : -0.075; if (coisa === 'laranjas') o.cor(0xf09a35, 0.6).varia(0.06).bola(0.072, x, 0.17 + (i % 3) * 0.012, z, 1, 1, 1, 0, 0, 0, 10); else o.cor([0xf2b8c4, 0xfff4e4, 0xa9d5ea, 0xf3d47c][i % 4], 0.95, 'pano').bola(0.09, x, 0.16, z, 1.1, 0.6, 0.9, 0, i, 0, 9); } }
}));
export const livro = (c: number): Peca => mao(maoE, POSE.abraca, (o) => o.em(-0.24, 0.06, 0.1, () => { for (const l of [1, -1]) o.em(0, 0, 0, () => o.cor(c, 0.7, 'pano').cubo(0.25, 0.022, 0.32, 0.125 * l, 0, 0, 0, 0, 0, 0.008).cor(0xfffaf0, 0.9).cubo(0.235, 0.024, 0.295, 0.12 * l, 0.018, 0, 0, 0, 0, 0.01), 0, 1, 0, 0.2 * l); }, 0, 1.1, -0.75 + 1.25));
export const baloes = (): Peca => mao(maoE, POSE.alto, (o) => { ([[-0.2, 1.05, 0, 0xe58a86], [0.16, 1.2, -0.06, 0x8fc3e4], [0.05, 0.92, 0.14, 0xf3cf74], [0.36, 0.98, 0.02, 0xa9d3a0]] as const).forEach(([x, y, z, c]) => o.cor(0xfff6e6, 0.9).fio([[0, 0, 0], [x * 0.4, y * 0.45, z * 0.4], [x, y - 0.2, z]], 0.006, 8).cor(c, 0.3).bola(0.19, x, y, z, 1, 1.18, 1, 0, 0, 0, 14).tubo(0.004, 0.03, 0.035, x, y - 0.245, z, 0, 0, 0, 8)); });
export const cocoGelado = (): Peca => mao(maoE, POSE.mostra, (o) => o.em(0.0, 0.13, 0.03, () => o.cor(0x7fae55, 0.75).bola(0.145, 0, 0, 0, 1, 1.02, 1, 0, 0, 0, 16).cor(0xfff8ea, 0.8).tubo(0.075, 0.085, 0.03, 0, 0.12, 0, 0, 0, 0, 14).cor(0xe8705f, 0.6).barra([0, 0.1, 0], [0.06, 0.32, 0.02], 0.013).cor(0xf6c14f, 0.7).torno([[0.115, -0.006], [0.12, 0], [0.001, 0.05]], -0.05, 0.27, 0.0, 14)));
export const sorvete = (c: number): Peca => mao(maoE, POSE.mostra, (o) => o.cor(0xd9a05c, 0.85, 'palha').tubo(0.075, 0.008, 0.2, 0, -0.07, 0.03, 0, 0, 0, 12).cor(c, 0.6).bola(0.09, 0, 0.17, 0.03, 1, 0.95, 1, 0, 0, 0, 12).cor(0xfff3e2, 0.6).bola(0.07, 0, 0.27, 0.03, 1, 0.95, 1, 0, 0, 0, 12));
export const balde = (c: number): Peca => mao(maoE, POSE.bengala, (o) => { o.cor(0xfdf6ea, 0.5).aro(0.11, 0.01, 0, -0.1, 0, 0, 0, 0, Math.PI, 14).cor(c, 0.5).torno([[0.001, -0.3], [0.085, -0.3], [0.125, -0.1], [0.135, -0.09], [0.115, -0.1]], 0, 0, 0, 16).cor(0xe9cf9a, 1).bola(0.112, 0, -0.115, 0, 1, 0.35, 1, 0, 0, 0, 12); });
export const bengala = (): Peca => mao(maoD, POSE.bengala, (o) => o.cor(0x8a5a35, 0.6, 'madeira').barra([0, 0.02, 0], [0, -0.6, 0.05], 0.024, 0.02).fio([[0, 0, 0], [0, 0.09, 0.0], [0, 0.11, 0.07], [0, 0.05, 0.11]], 0.024, 10));

/* ---------- o que cai no chão, balõezinhos e canteiros ---------- */
/** Cada coisa perdida, em volta da origem, com uns 20 cm. */
export const PERDIDAS: Record<string, (o: O, i?: number) => void> = {
  laranja: (o) => o.cor(0xf2993a, 0.6, 'pedra').bola(0.1, 0, 0.1, 0, 1, 0.96, 1, 0, 0, 0, 14).cor(0x6fa04e, 0.8).bola(0.05, 0.035, 0.205, 0, 1.2, 0.25, 0.6, 0, 0, 0.35, 8).cor(0x7a5434, 0.9).tubo(0.008, 0.01, 0.03, 0, 0.19, 0, 0, 0, 0, 6),
  botao: (o, i = 0) => o.em(0, 0.11, 0, () => { o.cor([0xe58a9a, 0x7fbfb2, 0xf0c25e, 0x9a86cf][i % 4], 0.35).tubo(0.105, 0.105, 0.03, 0, -0.015, 0, 0, 0, 0, 22).aro(0.095, 0.018, 0, 0.015, 0, Math.PI / 2, 0, 0, 6.283, 22).cor(0x6b4a3c, 0.9); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) o.tubo(0.014, 0.014, 0.008, x * 0.03, 0.013, z * 0.03, 0, 0, 0, 8); }, 0, 1, 1.0),
  concha: (o, i = 0) => o.em(0, 0.02, 0, () => { const c = [0xf6c6bd, 0xfbe5cf, 0xe9b6cf, 0xf3d5a4][i % 4]; for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.3; o.cor(c, 0.45).varia(0.05).capsula(0.024, 0.13, Math.sin(a) * 0.075, 0.1 + Math.cos(a) * 0.035, 0, 0, 0, -a, 1, 1, 0.8); } o.cor(c, 0.45).bola(0.045, 0, 0.03, 0, 1.3, 0.7, 0.7, 0, 0, 0, 10); }, 0.2, 1, -0.45),
  muda: (o, i = 0) => { o.cor(0xc9744f, 0.85).torno([[0.001, 0], [0.06, 0], [0.085, 0.1], [0.095, 0.1], [0.095, 0.125], [0.07, 0.125], [0.001, 0.115]], 0, 0, 0, 16).cor(0x5f9a4c, 0.85).barra([0, 0.11, 0], [0, 0.22, 0], 0.01, 0.008, 6); for (const l of [1, -1]) o.bola(0.045, 0.045 * l, 0.17, 0, 1.2, 0.3, 0.6, 0, 0, 0.5 * l, 8); const c = [0xf2a2b6, 0xf7e08c, 0xfff4f0, 0xb9a3e0][i % 4]; for (let k = 0; k < 5; k++) { const a = k * 1.257; o.cor(c, 0.75).bola(0.032, Math.cos(a) * 0.036, 0.25 + Math.sin(a) * 0.036, 0, 1, 1, 0.6, 0, 0, 0, 8); } o.cor(0xf0b83c, 0.75).bola(0.024, 0, 0.25, 0.014, 1, 1, 0.6, 0, 0, 0, 8); },
};
/** O que se perde nas histórias dos moradores. */
export const DA_HISTORIA: Record<string, (o: O, i?: number) => void> = {
  flor: (o, i = 0) => { o.cor(0x7fae5f, 0.8).barra([0, 0, 0], [0.01, 0.13, 0], 0.012, 0.01, 6).bola(0.035, 0.04, 0.05, 0, 1.4, 0.4, 0.8, 0, 0, 0.5, 8).cor([0xf0869a, 0xf6d05e, 0xb79ad8, 0xf2a06a][i % 4], 0.7); for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; o.bola(0.045, Math.cos(a) * 0.052, 0.17 + Math.sin(a) * 0.052, 0.01, 1, 1, 0.5, 0, 0, 0, 9); } o.cor(0xfff0c0, 0.7).bola(0.036, 0, 0.17, 0.025, 1, 1, 0.7, 0, 0, 0, 10); },
  carta: (o, i = 0) => o.em(0, 0.03, 0, () => { o.cor(0xfdf4e2, 0.85).cubo(0.25, 0.165, 0.018, 0, 0, 0, 0, 0, 0, 0.006).cor(0xdcc498, 0.85).barra([-0.12, 0.158, 0.012], [0, 0.075, 0.012], 0.006, 0.006, 5).barra([0.12, 0.158, 0.012], [0, 0.075, 0.012], 0.006, 0.006, 5).cor([0xe0685a, 0x4f86b8, 0x7fae5f, 0xb079c8][i % 4], 0.6).forma(coracao(), 0.008, 0, 0.078, 0.016, 0, 0, 0, 0.028, 0.003); }, 0.2, 1, -0.35),
  livro: (o, i = 0) => o.em(0, 0.02, 0, () => { const c = [0xe0685a, 0x4f86b8, 0x7fae5f, 0xf0b64a][i % 4]; o.cor(c, 0.65, 'pano').cubo(0.18, 0.23, 0.05, 0, 0, 0, 0, 0, 0, 0.012).cor(0xfdf4e2, 0.9).cubo(0.16, 0.21, 0.052, 0.014, 0.01, 0, 0, 0, 0, 0.004).cor(c, 0.65, 'pano').cubo(0.182, 0.23, 0.012, 0, 0, 0.026, 0, 0, 0, 0.005).cor(0xfff0c0, 0.5).forma(estrela(), 0.006, 0, 0.13, 0.036, 0, 0, 0, 0.042, 0.002); }, 0.25, 1, -0.3),
  bola: (o) => { const c = [0xe0685a, 0xfdf4e2, 0x4f9bc9, 0xf6d05e, 0xfdf4e2, 0x7fae5f]; c.forEach((k, i) => o.cor(k, 0.4).geo(new THREE.SphereGeometry(0.12, 8, 14, (i / 6) * 6.2832, 1.0473), new THREE.Matrix4().makeRotationZ(0.4).setPosition(0, 0.12, 0))); },
  milho: (o, i = 0) => o.em(0, 0.045, 0, () => { o.cor(0xf6cf4f, 0.55).capsula(0.05, 0.14, 0, 0.1, 0); for (let k = 0; k < 24; k++) { const a = k * 2.4, y = 0.02 + (k / 24) * 0.17; o.cor(k % 3 ? 0xf9da6b : 0xefbf3c, 0.5).bola(0.017, Math.cos(a) * 0.046, y, Math.sin(a) * 0.046, 1, 1, 1, 0, 0, 0, 6); } o.cor(0x86b75d, 0.8); for (const l of [-1, 1]) o.bola(0.04, 0.045 * l, 0.02, 0.01, 0.6, 2.2, 0.5, 0, 0, -0.35 * l, 10); }, 0, 1, 0, 0.9 - (i % 3) * 0.5),
  porca: (o, i = 0) => o.em(0, 0.03, 0, () => { const s = new THREE.Shape(), b = new THREE.Path(); for (let k = 0; k <= 6; k++) { const a = (k / 6) * 6.2832; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 0.115, Math.sin(a) * 0.115); } b.absarc(0, 0, 0.055, 0, 6.2832, true); s.holes.push(b); o.cor([0xc9d2d8, 0xe5b04a][i % 2], 0.3).forma(s, 0.06, 0, 0.115, 0, 0, 0, 0, 1, 0.01); }, 0.3, 1, -0.25),
  estrela: (o, i = 0) => o.em(0, 0.13, 0, () => o.cor([0xffd75e, 0xffe48c][i % 2], 0.35, 'liso', 0.45, i / 6).forma(estrela(5, 0.5), 0.05, 0, 0, 0, 0, 0, 0, 0.125, 0.018)),
};
/** Balãozinho em cima da cabeça de quem precisa de ajuda, com a coisa dentro. */
export function pedido(o: O, peca: string): void {
  o.cor(0xfffaf0, 0.9, 'liso', 0.22).em(0, 0.3, 0, () => o.bola(0.3, 0, 0, 0, 1.1, 0.95, 0.24, 0, 0, 0, 26).bola(0.055, -0.1, -0.32, 0, 1, 1, 0.5, 0, 0, 0, 10).bola(0.035, -0.16, -0.41, 0, 1, 1, 0.5, 0, 0, 0, 8));
  o.em(0, 0.13, 0.1, () => PERDIDAS[peca](o), 0, 1.55);
}
/** Canteiro que a Dona Calma rega na porta da igreja. */
export function canteiroIgreja(o: O): void {
  o.cor(0xb98450, 0.85, 'madeira').cubo(0.7, 0.13, 0.26, 0, 0, 0, 0, 0, 0, 0.02).cor(0x74492c, 1, 'pedra').cubo(0.64, 0.02, 0.2, 0, 0.12, 0, 0, 0, 0, 0.008);
  for (let i = 0; i < 6; i++) { const x = -0.27 + i * 0.108, z = i % 2 ? 0.045 : -0.045, h = 0.14 + (i % 3) * 0.03; o.cor(0x5f9a4c, 0.9).barra([x, 0.12, z], [x, 0.12 + h, z], 0.009, 0.007, 5).bola(0.034, x + 0.03, 0.17, z, 1.2, 0.35, 0.7, 0, 0, 0.5, 7); o.cor([0xf2a2b6, 0xfff4f0, 0xf7d774][i % 3], 0.8); for (let k = 0; k < 5; k++) { const a = k * 1.257; o.bola(0.024, x + Math.cos(a) * 0.028, 0.13 + h + Math.sin(a) * 0.028, z, 1, 1, 0.7, 0, 0, 0, 6); } o.cor(0xeeb23a, 0.8).bola(0.018, x, 0.13 + h, z + 0.012, 1, 1, 0.7, 0, 0, 0, 6); }
}
