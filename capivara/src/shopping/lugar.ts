/** O shopping por dentro: um salão comprido com quatro lojas e a praça da fonte no meio. O salão corre para o lado, ela fica no meio da tela. */
import * as THREE from 'three';
import { desenho, modelo, type Cenario } from '../cenarios';
import { Obra, coracao } from '../festas/obra';
import { folha, vaso } from '../festas/pecas';
import { placa } from '../vila';
import { LOJA, toldo } from './fachada';
import { SABORES, bloco, bola, foguete, pipa, sorvete, trem, ursinho } from './pecas';

const CREME = 0xfbf1dd, PEDRA = 0xe7d9c0, OURO = 0xdcae45, TURQUESA = 0x3f9d98, CORAL = 0xd9654f, MADEIRA = 0xb67c48, VERDE = 0x5f9a48, BRANCO = 0xfffaf0;
const { PI } = Math;
export type IdParada = 'roupas' | 'beleza' | 'praca' | 'sorvete' | 'brinquedo';
/** Da esquerda para a direita. */
export const PARADAS: { id: IdParada; nome: string }[] = [{ id: 'roupas', nome: 'Roupas' }, { id: 'beleza', nome: 'Beleza' }, { id: 'praca', nome: 'Fonte' }, { id: 'sorvete', nome: 'Sorvetes' }, { id: 'brinquedo', nome: 'Brinquedos' }];
export const PASSO = 4.4;
export const PRACA = 2;
export const xDe = (i: number): number => (i - PRACA) * PASSO;
const FUNDO = -2.7;

export interface Salao extends Cenario { salao: THREE.Group; /** As portas, para o toque. */ portas: THREE.Object3D[]; /** Monta o salão, só na primeira visita: assim o jogo abre depressa. */ enche(): void }

/* ---------- pedaços ---------- */
/** Vaso alto com uma palmeirinha de folhas largas. */
function palmeira(o: Obra, x: number, z: number, tam = 1, giro = 0): void {
  o.em(x, 0, z, () => {
    o.cor(CREME, 0.45).torno([[0.17, 0], [0.24, 0.06], [0.27, 0.34], [0.3, 0.42], [0.25, 0.43], [0.2, 0.36]], 0, 0, 0, 26).cor(OURO, 0.35).aro(0.268, 0.014, 0, 0.3, 0, PI / 2).cor(0x5b4030, 1, 'pedra').tubo(0.24, 0.24, 0.02, 0, 0.37, 0);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, b = 0.35 + (i % 4) * 0.24, l = 0.62 + (i % 3) * 0.12;
      const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.16, l * 0.45, 0, l); s.quadraticCurveTo(-0.16, l * 0.45, 0, 0);
      o.em(0, 0.38, 0, () => { o.cor([VERDE, 0x6fae52, 0x4c8640][i % 3], 0.75, 'pano', 0, 0, 0.25).barra([0, 0, 0], [0, 0.34, 0], 0.012, 0.008, 6).forma(s, 0.012, 0, 0.3, 0, 0.1 + b * 0.3, 0, 0, 1, 0.006, 8); }, a, 1, b, 0);
    }
  }, giro, tam, 0, 0, 0.3);
}
/** Vasinho que cai do andar de cima. */
function pendente(o: Obra, x: number, y: number, z: number, n = 7): void {
  o.cor(0xa8815a, 0.8, 'palha').torno([[0.02, -0.16], [0.13, -0.12], [0.18, 0.02], [0.16, 0.04]], x, y, z, 18);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, f = 0.24 + 0.3 * Math.abs(Math.sin(i * 2.7)); const [dx, dz] = [Math.sin(a) * 0.17, Math.cos(a) * 0.17]; o.cor(0x5a8f45, 0.8).fio([[x + dx * 0.6, y + 0.03, z + dz * 0.6], [x + dx * 1.25, y, z + dz * 1.25], [x + dx * 1.35, y - f, z + dz * 1.35]], 0.008, 7); for (let k = 0; k < 4; k++) folha(o, x + dx * 1.36, y - f * (k + 0.6) / 4, z + dz * 1.36 + 0.01, 0.1, (k % 2 ? 1 : -1) * 1.1); }
}
/** O andar de cima: laje, corrimão dourado e parede clara com arcos. Vale para todas as lojas e a praça. */
function andar(o: Obra, w: number, praca = false): void {
  if (!praca) {
    o.cor(CREME, 0.55).cubo(w, 0.3, 0.75, 0, 3.34, FUNDO - 0.02, 0, 0, 0, 0.03).cor(OURO, 0.35).cubo(w, 0.035, 0.05, 0, 3.36, FUNDO + 0.36).cubo(w, 0.035, 0.05, 0, 3.58, FUNDO + 0.36);
    o.cor(BRANCO, 0.4); for (let i = 0; i < 15; i++) { const x = -w / 2 + (w / 15) * (i + 0.5); o.torno([[0.026, 0], [0.03, 0.06], [0.016, 0.12], [0.034, 0.3], [0.016, 0.46], [0.03, 0.52], [0.026, 0.56]], x, 3.64, FUNDO + 0.24, 8); }
    o.cor(OURO, 0.3).cubo(w, 0.06, 0.12, 0, 4.2, FUNDO + 0.24, 0, 0, 0, 0.025);
    o.cor(0xf6e3c8, 0.9).cubo(w, 3.6, 0.1, 0, 3.6, FUNDO - 1.6);
    for (const x of [-1.1, 1.1]) { const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.lineTo(-0.62, 1.1); s.absarc(0, 1.1, 0.62, PI, 0, true); s.lineTo(0.62, 0); o.cor(0xfff3da, 0.8, 'liso', 0.18).forma(s, 0.03, x, 3.7, FUNDO - 1.52, 0, 0, 0, 1, 0, 14); }
  }
}

/** Uma loja: colunas, vitrines iluminadas, porta aberta, toldo e letreiro. */
function loja(o: Obra, cor: number, recheio: (o: Obra) => void): void {
  const claro = new THREE.Color(cor).lerp(new THREE.Color(0xfff4e2), 0.72).getHex(), escuro = new THREE.Color(cor).multiplyScalar(0.72).getHex();
  o.em(0, 0, 0, () => {
    // caixa da loja: fundo claro, chão e teto
    o.cor(claro, 0.9, 'liso', 0.3).cubo(PASSO - 0.2, 2.75, 0.08, 0, 0, FUNDO - 1.12).cor(0xe9cf9f, 0.6, 'madeira').cubo(PASSO - 0.2, 0.05, 1.1, 0, 0, FUNDO - 0.56).cor(BRANCO, 0.8, 'liso', 0.12).cubo(PASSO - 0.2, 0.06, 1.1, 0, 2.62, FUNDO - 0.56);
    // colunas entre uma loja e outra
    for (const l of [-1, 1]) {
      const x = (PASSO / 2) * l;
      o.cor(PEDRA, 0.5).cubo(0.5, 0.26, 0.42, x, 0, FUNDO + 0.02, 0, 0, 0, 0.04).cor(CREME, 0.45).cubo(0.38, 3.1, 0.32, x, 0.24, FUNDO, 0, 0, 0, 0.05).cor(OURO, 0.35).cubo(0.44, 0.05, 0.38, x, 0.27, FUNDO, 0, 0, 0, 0.02).cubo(0.46, 0.06, 0.4, x, 3.1, FUNDO, 0, 0, 0, 0.02);
      // vitrine: base de madeira, moldura da cor da loja
      const c = 1.29 * l;
      o.cor(escuro, 0.55).cubo(1.32, 0.42, 0.3, c, 0, FUNDO, 0, 0, 0, 0.03).cor(cor, 0.55).cubo(1.16, 0.26, 0.04, c, 0.08, FUNDO + 0.15, 0, 0, 0, 0.02).cor(BRANCO, 0.5).cubo(1.4, 0.06, 0.4, c, 0.42, FUNDO, 0, 0, 0, 0.02);
      for (const q of [-1, 1]) o.cor(cor, 0.5).cubo(0.085, 2.0, 0.12, c + 0.62 * q, 0.46, FUNDO + 0.06, 0, 0, 0, 0.02);
      o.cor(cor, 0.5).cubo(1.32, 0.1, 0.12, c, 2.4, FUNDO + 0.06, 0, 0, 0, 0.02).cor(BRANCO, 0.8, 'pano').cubo(1.2, 0.05, 0.7, c, 0.45, FUNDO - 0.4, 0, 0, 0, 0.02);
      // o brilho do vidro nos cantos
      o.cor(0xffffff, 0.1, 'liso', 0.25).cubo(0.02, 0.5, 0.01, c - 0.42, 1.7, FUNDO + 0.1, 0, 0, -0.5, 0.004).cubo(0.012, 0.32, 0.01, c - 0.34, 1.72, FUNDO + 0.1, 0, 0, -0.5, 0.003);
      // folha da porta, aberta para dentro
      o.cor(OURO, 0.35).cubo(0.05, 2.36, 0.05, 0.6 * l, 0.02, FUNDO - 0.02, 0, 0, 0, 0.02).cubo(0.05, 2.36, 0.05, 0.5 * l, 0.02, FUNDO - 0.62, 0, 0, 0, 0.02).cubo(0.03, 0.06, 0.6, 0.55 * l, 2.3, FUNDO - 0.32, 0, -0.16 * l, 0).cubo(0.03, 0.06, 0.6, 0.55 * l, 0.05, FUNDO - 0.32, 0, -0.16 * l, 0).capsula(0.02, 0.3, 0.47 * l, 1.1, FUNDO - 0.5);
    }
    o.cor(cor, 0.5).cubo(1.3, 0.1, 0.14, 0, 2.4, FUNDO + 0.04, 0, 0, 0, 0.02).cor(cor, 0.6).cubo(PASSO - 0.34, 0.86, 0.16, 0, 2.5, FUNDO - 0.02, 0, 0, 0, 0.03);
    recheio(o);
    for (const x of [-1.29, 1.29]) o.aquece(x, 1.7, FUNDO - 0.45, 1.7, 0.42);
  }, 0, 1, 0, 0, 0.36);
  // tapete, toldo e luminárias da vitrine
  o.cor(cor, 0.95, 'pano').cubo(1.16, 0.025, 0.72, 0, 0, FUNDO + 0.55, 0, 0, 0, 0.012).cor(BRANCO, 0.95, 'pano').cubo(1.0, 0.03, 0.56, 0, 0, FUNDO + 0.55, 0, 0, 0, 0.012).cor(claro, 0.95, 'pano').cubo(0.92, 0.034, 0.48, 0, 0, FUNDO + 0.55, 0, 0, 0, 0.012);
  o.em(0, 2.62, FUNDO + 0.08, () => toldo(o, 3.92, 0.5, cor, 15, 0.62));
  for (const x of [-1.29, 1.29]) for (const q of [-0.3, 0.3]) o.cor(0xffe9b8, 0.6, 'liso', 0.9).bola(0.045, x + q, 2.56, FUNDO - 0.35, 1, 0.6, 1, 0, 0, 0, 8);
  andar(o, PASSO);
}

/* ---------- o que cada vitrine mostra ---------- */
const Z = FUNDO - 0.36;
/** Manequim de costura com vestido rodado. */
function vestido(o: Obra, x: number, cor: number, faixa: number): void {
  o.em(x, 0.5, Z, () => {
    o.cor(MADEIRA, 0.6, 'madeira').tubo(0.02, 0.02, 0.4, 0, 0, 0).tubo(0.15, 0.17, 0.03, 0, 0, 0);
    o.cor(cor, 0.85, 'pano').torno([[0.36, 0.24], [0.355, 0.27], [0.25, 0.55], [0.13, 0.86], [0.15, 1.02], [0.17, 1.14], [0.12, 1.22]], 0, 0, 0, 30);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; o.cor(faixa, 0.85, 'pano').bola(0.055, Math.sin(a) * 0.35, 0.255, Math.cos(a) * 0.35, 1, 0.7, 0.8, 0, a, 0, 8); }
    for (const l of [-1, 1]) o.cor(cor, 0.85, 'pano').bola(0.085, 0.19 * l, 1.12, 0, 1, 0.9, 1);
    o.cor(faixa, 0.7, 'pano').tubo(0.134, 0.14, 0.05, 0, 0.84, 0, 0, 0, 0, 24).bola(0.05, -0.06, 0.87, 0.14, 1.3, 0.8, 0.6).bola(0.05, 0.06, 0.87, 0.14, 1.3, 0.8, 0.6).bola(0.028, 0, 0.87, 0.16).cor(MADEIRA, 0.6, 'madeira').bola(0.05, 0, 1.28, 0, 1, 1.3, 1);
  });
}
function chapeu(o: Obra, x: number, y: number, z: number, cor: number, fita: number, r = 0.24): void { o.cor(cor, 0.95, 'palha').torno([[r, 0], [r * 0.6, 0.03], [r * 0.56, 0.05], [r * 0.52, 0.17], [r * 0.4, 0.2], [0.001, 0.205]], x, y, z, 28).cor(fita, 0.8, 'pano').torno([[r * 0.585, 0.035], [r * 0.565, 0.09]], x, y, z, 26); }
const RECHEIO: Record<Exclude<IdParada, 'praca'>, (o: Obra) => void> = {
  roupas: (o) => {
    vestido(o, -1.29, 0xb7a3df, 0xfdf3dc);
    // cabideiro com roupinhas e chapéus em cima
    o.em(1.29, 0.5, Z, () => {
      for (const l of [-1, 1]) o.cor(OURO, 0.35).barra([0.5 * l, 0, 0], [0.5 * l, 1.28, 0], 0.02);
      o.barra([-0.5, 1.28, 0], [0.5, 1.28, 0], 0.02);
      [CORAL, 0xf0c765, TURQUESA].forEach((c, i) => {
        const x = -0.31 + i * 0.31, s = new THREE.Shape(); s.moveTo(-0.12, 0); s.lineTo(-0.12, 0.3); s.lineTo(-0.2, 0.24); s.lineTo(-0.25, 0.34); s.lineTo(-0.1, 0.46); s.quadraticCurveTo(0, 0.4, 0.1, 0.46); s.lineTo(0.25, 0.34); s.lineTo(0.2, 0.24); s.lineTo(0.12, 0.3); s.lineTo(0.12, 0);
        o.cor(c, 0.9, 'pano').forma(s, 0.05, x, 0.72, 0.02, 0, 0.5, 0, 1.05, 0.02).cor(BRANCO, 0.8).forma(coracao(), 0.05, x + 0.03, 0.9, 0.06, 0, 0.5, 0, 0.055, 0.01).cor(0x8d979d, 0.4).fio([[x, 1.19, 0], [x, 1.26, 0.01], [x + 0.02, 1.31, 0]], 0.008, 6);
      });
      o.cor(MADEIRA, 0.6, 'madeira').cubo(0.94, 0.04, 0.32, 0, 0.12, 0); chapeu(o, -0.24, 0.16, 0.04, 0xe6c98d, CORAL); chapeu(o, 0.26, 0.16, 0.04, 0xf2dcae, TURQUESA, 0.21);
    });
  },
  beleza: (o) => {
    // penteadeira com espelho de luzinhas
    o.em(-1.29, 0.5, Z, () => {
      o.cor(BRANCO, 0.5).cubo(1.0, 0.07, 0.4, 0, 0.34, 0.04); for (const l of [-1, 1]) o.torno([[0.02, 0], [0.035, 0.1], [0.02, 0.2], [0.04, 0.34]], 0.42 * l, 0, 0.1, 12);
      o.cor(OURO, 0.35).tubo(0.45, 0.45, 0.05, 0, 0.94, -0.12, PI / 2, 0, 0, 40).cor(0xd6eef2, 0.06, 'liso', 0.16).tubo(0.38, 0.38, 0.02, 0, 0.94, -0.065, PI / 2, 0, 0, 40);
      for (let i = 0; i < 11; i++) { const a = (i / 11) * 2 * PI; o.cor(0xffefc2, 0.6, 'liso', 1).bola(0.036, Math.sin(a) * 0.415, 0.94 + Math.cos(a) * 0.415, -0.055, 1, 1, 1, 0, 0, 0, 8); }
      for (const [x, c, h] of [[-0.34, 0xd9788f, 0.16], [-0.18, 0x8fc4bd, 0.12], [0.22, 0xe9b65b, 0.14], [0.37, 0xb39ad6, 0.18]] as const) o.cor(c, 0.25).tubo(0.05, 0.055, h, x, 0.41, 0.1).cor(OURO, 0.35).tubo(0.028, 0.028, 0.05, x, 0.41 + h, 0.1);
    });
    // batom gigante, pincel e potinhos
    o.em(1.29, 0.5, Z, () => {
      o.cor(OURO, 0.3).tubo(0.17, 0.17, 0.42, -0.24, 0, 0, 0, 0, 0, 28).cor(0xf3d27e, 0.3).tubo(0.13, 0.13, 0.2, -0.24, 0.42, 0, 0, 0, 0, 28).cor(0xcf4d68, 0.4).tubo(0.105, 0.105, 0.3, -0.24, 0.6, 0, 0, 0, 0, 28).bola(0.105, -0.24, 0.9, 0, 1, 1.25, 1);
      o.cor(BRANCO, 0.5).cubo(0.5, 0.36, 0.36, 0.3, 0, 0, 0, 0, 0, 0.03).cor(0xe9a0b2, 0.5).tubo(0.17, 0.17, 0.11, 0.3, 0.36, 0, 0, 0, 0, 28).cor(OURO, 0.35).tubo(0.175, 0.175, 0.04, 0.3, 0.44, 0, 0, 0, 0, 28);
      o.em(0.33, 0.5, 0.02, () => { o.cor(MADEIRA, 0.5, 'madeira').tubo(0.02, 0.028, 0.4).cor(OURO, 0.3).tubo(0.05, 0.03, 0.12, 0, 0.4, 0).cor(0xf4c7cf, 1, 'palha').torno([[0.05, 0.52], [0.1, 0.66], [0.07, 0.78], [0.001, 0.84]], 0, 0, 0, 18); }, 0, 1, 0, -0.32);
    });
  },
  sorvete: (o) => {
    o.em(-1.29, 0.47, Z, () => { o.cor(BRANCO, 0.5).torno([[0.3, 0], [0.28, 0.05], [0.12, 0.1], [0.1, 0.24], [0.2, 0.3], [0.17, 0.32]], 0, 0, 0, 28); o.em(0, 0.08, 0, () => sorvete(o, ['morango', 'coco', 'limao'], ['colorido', 'cereja']), 0.2, 1.38); });
    // balcão refrigerado com as cubas
    o.em(1.29, 0.5, Z, () => {
      o.cor(BRANCO, 0.4).cubo(1.06, 0.5, 0.5, 0, 0, 0, 0, 0, 0, 0.05).cor(LOJA.sorvete, 0.5).cubo(1.08, 0.08, 0.52, 0, 0.18, 0, 0, 0, 0, 0.02);
      SABORES.forEach((s, i) => { const x = -0.34 + (i % 3) * 0.34, z = i < 3 ? 0.13 : -0.12; o.cor(0xcfd6d8, 0.3).cubo(0.3, 0.05, 0.22, x, 0.5, z, 0.12, 0, 0, 0.02).cor(s.cor, 0.7).bola(0.12, x, 0.54, z, 1.12, 0.62, 0.84).bola(0.07, x + 0.03, 0.61, z - 0.01, 1, 0.7, 1); });
      for (const [i, x] of [-0.34, 0, 0.34].entries()) o.em(x, 0.78, -0.14, () => sorvete(o, [SABORES[(i * 2 + 1) % 6].id]), 0, 0.62);
      o.cor(OURO, 0.35).cubo(1.02, 0.03, 0.12, 0, 0.92, -0.14).barra([-0.49, 0.5, -0.2], [-0.49, 0.94, -0.2], 0.014).barra([0.49, 0.5, -0.2], [0.49, 0.94, -0.2], 0.014);
    });
  },
  brinquedo: (o) => {
    o.em(-1.29, 0.5, Z, () => {
      o.em(-0.18, 0, 0.02, () => ursinho(o), 0.22, 1.15);
      for (const i of [0, 1, 2]) o.em(0.36 + (i - 1) * 0.02, i * 0.236, 0.02, () => bloco(o, i), [0.2, -0.16, 0.34][i]);
      o.em(0.1, 1.42, -0.2, () => pipa(o), 0, 0.85, 0, -0.35);
    });
    o.em(1.29, 0.5, Z, () => {
      o.cor(BRANCO, 0.6).cubo(1.1, 0.04, 0.34, 0, 0.78, -0.12, 0, 0, 0, 0.015); for (const l of [-1, 1]) o.cor(OURO, 0.35).barra([0.5 * l, 0, -0.12], [0.5 * l, 0.78, -0.12], 0.018);
      o.em(-0.28, 0, 0.06, () => bola(o, 0.24), 0.5); o.em(0.26, 0, 0.0, () => foguete(o), 0.3, 0.86);
      o.em(0, 0.82, -0.08, () => { trem(o, 0); o.em(0, 0, -0.38, () => trem(o, 1)); }, PI / 2, 1.15);
    });
  },
};

/* ---------- a praça da fonte ---------- */
export const FONTE = { x: -1.12, z: -1.75, tam: 0.86 };
/** Escada rolante: do chão, à direita, até o andar de cima, à esquerda. */
const ESCADA = { x0: 1.75, x1: -1.85, y1: 3.3, z: -3.45 };
function praca(o: Obra): void {
  o.em(0, 0, 0, () => {
    // fonte de pedra clara com duas bacias
    o.em(FONTE.x, 0, FONTE.z, () => {
      o.cor(PEDRA, 0.55, 'pedra').torno([[1.28, 0], [1.3, 0.1], [1.2, 0.14], [1.2, 0.36], [1.3, 0.42], [1.3, 0.5], [1.12, 0.5], [1.1, 0.3], [0.001, 0.28]], 0, 0, 0, 56);
      o.cor(TURQUESA, 0.35).torno([[1.21, 0.18], [1.215, 0.2], [1.215, 0.3], [1.21, 0.32]], 0, 0, 0, 56);
      o.cor(PEDRA, 0.5, 'pedra').torno([[0.2, 0.28], [0.13, 0.5], [0.12, 0.72], [0.2, 0.84], [0.5, 0.94], [0.56, 1.0], [0.52, 1.02], [0.2, 0.92]], 0, 0, 0, 40);
      o.torno([[0.1, 0.9], [0.06, 1.05], [0.07, 1.2], [0.2, 1.28], [0.24, 1.32], [0.21, 1.34], [0.05, 1.28]], 0, 0, 0, 28).cor(OURO, 0.3).bola(0.075, 0, 1.36, 0);
    }, 0, FONTE.tam);
    // escada rolante: laterais creme, rampa e corrimão
    const { x0, x1, y1, z } = ESCADA, q = Math.atan2(y1, x0 - x1), L = Math.hypot(y1, x1 - x0), [mx, my] = [(x0 + x1) / 2, y1 / 2];
    for (const s of [-1, 1]) {
      o.em(mx, my, z + 0.46 * s, () => {
        o.cor(CREME, 0.4).cubo(L + 0.3, 0.3, 0.08, 0, -0.32, 0, 0, 0, 0, 0.05).cor(OURO, 0.3).cubo(L + 0.3, 0.035, 0.11, 0, -0.03, 0);
        o.cor(CORAL, 0.45).cubo(L + 0.3, 0.075, 0.11, 0, 0.55, 0, 0, 0, 0, 0.034);
        for (const l of [-1, 1]) o.aro(0.285, 0.045, (L / 2 + 0.14) * l, 0.29, 0, 0, 0, (-PI / 2) * l + (l < 0 ? 0 : 0), PI, 16);
        o.cor(OURO, 0.3); for (let i = 0; i < 6; i++) o.tubo(0.014, 0.014, 0.56, -L / 2 + 0.2 + (L - 0.4) * (i / 5), 0, 0, 0, 0, 0, 6);
      }, 0, 1, 0, -q);
    }
    o.em(mx, my, z, () => o.cor(0x8f979b, 0.5).cubo(L + 0.2, 0.12, 0.84, 0, -0.34, 0), 0, 1, 0, -q);
    o.cor(0xb7bdbf, 0.35).cubo(0.8, 0.04, 0.95, x0 + 0.4, 0, z, 0, 0, 0, 0.015);
    // andar de cima ao fundo
    o.cor(CREME, 0.55).cubo(0.8, 0.3, 1.7, -2.0, y1 - 0.12, z - 0.3, 0, 0, 0, 0.03).cubo(PASSO, 0.3, 0.6, 0, y1 - 0.06, z - 1.05, 0, 0, 0, 0.03).cor(OURO, 0.35).cubo(PASSO, 0.035, 0.05, 0, y1 + 0.18, z - 0.74);
    // janelão com colunas brancas (o céu e as árvores ficam atrás)
    for (let i = 0; i <= 4; i++) o.cor(BRANCO, 0.5).cubo(0.1, 6.6, 0.12, -PASSO / 2 + (PASSO / 4) * i, 0, -5.0, 0, 0, 0, 0.02);
    for (const y of [0, 1.7, 3.1, 4.7, 6.3]) o.cor(BRANCO, 0.5).cubo(PASSO + 0.1, y ? 0.09 : 0.34, 0.14, 0, y, -5.0, 0, 0, 0, 0.02);
    // paredes dos lados da praça, com o corredor que vai para o fundo
    for (const l of [-1, 1]) o.cor(0xf6e3c8, 0.85).cubo(0.16, 7, 2.4, (PASSO / 2 + 0.02) * l, 0, -3.95);
  }, 0, 1, 0, 0, 0.3);
  // canteiro redondo com flores em volta da fonte
  for (let i = 0; i < 26; i++) { const a = -0.5 + (i / 25) * (PI + 1), r = 1.24 + 0.06 * Math.sin(i * 3.1); const [x, z] = [FONTE.x + Math.cos(a) * r, FONTE.z - Math.sin(a) * r * 0.85]; if (x < -2.05) continue; o.cor([0x6fae52, VERDE][i % 2], 0.9, 'palha').bola(0.13, x, 0.1, z, 1.1, 0.9, 1, 0, 0, 0, 9).cor([0xe58aa0, 0xf3c659, 0xfdf3e2, 0xb39ad6][i % 4], 0.8).bola(0.05, x + 0.04, 0.22, z + 0.06, 1, 0.8, 1, 0, 0, 0, 8).bola(0.04, x - 0.06, 0.2, z + 0.03, 1, 0.8, 1, 0, 0, 0, 8); }
  palmeira(o, 1.95, -2.3, 1.0, 1);
}

/* ---------- o que se mexe ---------- */
const N_DEGRAU = 15, N_GOTA = 60;
function vivos(g: THREE.Group): (t: number) => void {
  const f = new THREE.Group(); f.position.set(FONTE.x, 0, FONTE.z); f.scale.setScalar(FONTE.tam); g.add(f);
  const { x0, x1, y1, z } = ESCADA;
  const degraus = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.2, 0.8), new THREE.MeshStandardMaterial({ color: 0xa9b1b5, roughness: 0.4, metalness: 0.2 }), N_DEGRAU);
  const agua = new THREE.MeshStandardMaterial({ color: 0x8fd3e6, roughness: 0.06, transparent: true, opacity: 0.82 });
  const tampo = (r: number, y: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), agua); m.rotation.x = -PI / 2; m.position.set(0, y, 0); f.add(m); };
  tampo(1.13, 0.43); tampo(0.5, 0.985); tampo(0.21, 1.325);
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 7, 5), new THREE.MeshStandardMaterial({ color: 0xe4f7fc, roughness: 0.1, transparent: true, opacity: 0.9, emissive: 0xbfeaf5, emissiveIntensity: 0.25 }), N_GOTA);
  // véus de água que caem de uma bacia para a outra
  const veu = new THREE.MeshStandardMaterial({ color: 0xd6f1f8, roughness: 0.08, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  for (const [r, y, r2, y2, k] of [[0.55, 1.0, 0.74, 0.44, 40], [0.235, 1.33, 0.34, 0.99, 26]]) { const p = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return new THREE.Vector2(r + (r2 - r) * Math.sqrt(q), y + (y2 - y) * q ** 1.6); }); const m = new THREE.Mesh(new THREE.LatheGeometry(p, k), veu); f.add(m); }
  // vidro da escada, por onde se veem os degraus
  const q = Math.atan2(y1, x0 - x1), L = Math.hypot(y1, x1 - x0), vidro = new THREE.MeshStandardMaterial({ color: 0xc4e8f2, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.2, 0.55), vidro); m.position.set((x0 + x1) / 2 + Math.sin(q) * 0.28, y1 / 2 + Math.cos(q) * 0.28, z + 0.46 * s); m.rotation.z = -q; g.add(m); }
  for (const m of [degraus, gotas]) m.frustumCulled = false;
  g.add(degraus); f.add(gotas);
  degraus.receiveShadow = true;
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1);
  const anima = (t: number) => {
    for (let i = 0; i < N_DEGRAU; i++) { const k = ((i + t * 0.42) % N_DEGRAU) / N_DEGRAU; degraus.setMatrixAt(i, M.makeTranslation(x0 + (x1 - x0) * k, y1 * k - 0.17, z)); }
    degraus.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < N_GOTA; i++) {
      // jato do meio sobe e abre; os outros caem em arco para a bacia grande
      const centro = i < 20, a = i * 2.4, k = (t * (centro ? 0.95 : 0.8) + i * 0.618) % 1;
      const r = centro ? k * 0.17 : 0.98 - k * 0.42, y = centro ? 1.36 + 2.4 * k * (1 - k) * 0.95 + (k > 0.92 ? -0.02 : 0) : 0.46 + 2.9 * k * (1 - k);
      S.setScalar(centro ? 1.1 - k * 0.5 : 0.85); gotas.setMatrixAt(i, M.compose(V.set(Math.sin(a) * r, y, Math.cos(a) * r), Q, S));
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
  anima(0);
  return anima;
}

/** Piso de mármore claro, liso, com o reflexo das lojas pintado de leve. */
function piso(g: THREE.Group): void {
  const m = desenho(512, 512, 34 / 2.2, 14 / 2.2, (c) => {
    c.fillStyle = '#f7ead2'; c.fillRect(0, 0, 512, 512);
    for (const [x, y, t] of [[0, 0, '#f9eed9'], [256, 0, '#f3e3c8'], [0, 256, '#f3e4cb'], [256, 256, '#f8ecd6']] as const) { c.fillStyle = t; c.fillRect(x + 2, y + 2, 252, 252); }
    // veios bem de leve
    c.strokeStyle = 'rgba(200,170,130,.16)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = (i * 197) % 512, y = (i * 311) % 512; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 40, y + 20, x + 50, y + 70, x + 110, y + 80); c.stroke(); }
    c.strokeStyle = 'rgba(190,155,110,.45)'; c.lineWidth = 2.5; c.strokeRect(0, 0, 256, 256); c.strokeRect(256, 256, 256, 256); c.strokeRect(0, 0, 512, 512);
    c.fillStyle = '#d9b478'; for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512], [256, 256]]) { c.save(); c.translate(x, y); c.rotate(PI / 4); c.fillRect(-24, -24, 48, 48); c.restore(); }
  });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(34, 14), new THREE.MeshStandardMaterial({ map: m, roughness: 0.22, metalness: 0.0 }));
  f.rotation.x = -PI / 2; f.position.set(0, 0, 2); f.receiveShadow = true; g.add(f);
  // reflexo: cada loja deixa a cor dela escorrida no chão
  const brilho = (cores: string[], w: number, d: number, x: number, z: number) => {
    const t = desenho(128, 64, 1, 1, (c) => {
      cores.forEach((k, i) => { c.fillStyle = k; c.fillRect((128 / cores.length) * i, 0, 128 / cores.length + 1, 64); });
      c.globalCompositeOperation = 'destination-in';
      const v = c.createLinearGradient(0, 0, 0, 64); v.addColorStop(0, 'rgba(0,0,0,.62)'); v.addColorStop(0.4, 'rgba(0,0,0,.3)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, 128, 64);
      const h = c.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.1, '#000'); h.addColorStop(0.9, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.fillRect(0, 0, 128, 64);
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.85, depthWrite: false }));
    p.rotation.x = -PI / 2; p.position.set(x, 0.004, z + d / 2); p.renderOrder = 1; g.add(p);
  };
  const h = (c: number, k: number) => `#${new THREE.Color(c).lerp(new THREE.Color(0xfff2dc), k).getHexString()}`;
  PARADAS.forEach(({ id }, i) => { if (id !== 'praca') { const c = LOJA[id]; brilho([h(c, 0.2), h(c, 0.75), h(c, 0.75), h(c, 0.2), '#fff6e0', '#fff6e0', h(c, 0.2), h(c, 0.75), h(c, 0.75), h(c, 0.2)], PASSO - 0.3, 2.1, xDe(i), FUNDO + 0.16); } });
  brilho(['#e8d7b8', '#bfe4ec', '#dff2f5', '#bfe4ec', '#e8d7b8'], 2.4, 1.5, FONTE.x, FONTE.z + 1.05);
}

export function shopping(): Salao {
  const grupo = new THREE.Group(), salao = new THREE.Group();
  grupo.add(salao);
  const portas: THREE.Object3D[] = [];
  let anima: ((t: number) => void) | null = null;
  const enche = () => { if (!anima) anima = montaSalao(salao, portas); };
  return { grupo, ceu: 0xbfe3ef, salao, portas, enche, anima: (t) => { if (salao.visible && Math.abs(salao.position.x) < PASSO * 1.3) anima?.(t); } };
}
function montaSalao(salao: THREE.Group, portas: THREE.Object3D[]): (t: number) => void {
  const nomes = { roupas: 'ROUPAS', beleza: 'BELEZA', sorvete: 'SORVETES', brinquedo: 'BRINQUEDOS' };
  PARADAS.forEach(({ id }, i) => {
    const o = new Obra();
    if (id === 'praca') praca(o); else loja(o, LOJA[id], RECHEIO[id]);
    // plantas: um vaso em frente a cada coluna e outros que caem do andar de cima
    if (id !== 'praca') { palmeira(o, i < PRACA ? -PASSO / 2 : PASSO / 2, FUNDO + 0.52, 0.92, i); for (const x of [-1.72, 1.72]) pendente(o, x, 3.52, FUNDO + 0.5, 6); }
    else for (const l of [1]) o.em(1.5 * l, 0, -1.35, () => { o.cor(MADEIRA, 0.7, 'madeira').cubo(0.82, 0.06, 0.3, 0, 0.32, 0, 0, 0, 0, 0.02).cubo(0.82, 0.18, 0.05, 0, 0.5, -0.15, -0.14, 0, 0, 0.02).cor(OURO, 0.4); for (const q of [-1, 1]) o.cubo(0.05, 0.34, 0.28, 0.32 * q, 0, 0, 0, 0, 0, 0.02); }, -0.3 * l, 0.95, 0, 0, 0.3);
    const g = o.fecha();
    g.position.x = xDe(i);
    if (id !== 'praca') {
      placa(g, nomes[id], id === 'brinquedo' ? 2.7 : 2.3, 0.44, 0, 2.86, FUNDO + 0.11, `#${new THREE.Color(LOJA[id]).multiplyScalar(0.86).getHexString()}`);
      const alvo = new THREE.Mesh(new THREE.BoxGeometry(PASSO - 0.3, 3.3, 0.4), new THREE.MeshBasicMaterial()); alvo.visible = false; alvo.position.set(0, 1.65, FUNDO + 0.2); alvo.userData.loja = id; g.add(alvo); portas.push(alvo);
    }
    salao.add(g);
  });
  // as pontas do salão: parede com jardim, para ninguém ver o vazio
  for (const l of [-1, 1]) {
    const o = new Obra(), x = PASSO * 2.5 + 3;
    o.em(0, 0, 0, () => { o.cor(0xf6e3c8, 0.85).cubo(6, 3.4, 0.2, 0, 0, FUNDO).cor(PEDRA, 0.6).cubo(6, 0.3, 0.3, 0, 0, FUNDO + 0.05); andar(o, 6); for (const q of [-1.9, -0.6, 0.7, 2.0]) o.em(q * l, 0, FUNDO + 0.55, () => vaso(o, 0xb5674a, [0xe58aa0, 0xf3c659, 0xfdf3e2], 8, 0.8)); }, 0, 1, 0, 0, 0.3);
    const g = o.fecha(); g.position.x = x * l; salao.add(g);
  }
  const fonte = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2, 2), new THREE.MeshBasicMaterial()); fonte.visible = false; fonte.position.set(FONTE.x, 1, FONTE.z); fonte.userData.loja = 'fonte'; salao.add(fonte); portas.push(fonte);
  piso(salao);
  // lá fora, pelo janelão
  ([['tree_a', 0.34, 1.75, -9.2], ['tree_c', 0.3, -2.4, -9.6], ['bush_a', 0.6, -1.4, -6.6], ['bush_b', 0.6, 0.5, -6.8], ['bush_a', 0.6, 2.0, -6.6]] as [string, number, number, number][]).forEach(([n, s, x, z], i) => salao.add(modelo(`n_${n}`, s, x, 0, z, i * 1.7)));
  return vivos(salao);
}
