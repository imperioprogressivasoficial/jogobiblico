/** As peças de Veneza: a gôndola, as casas coloridas, as pontes com o desenho em cima, as placas que o Crisinhe trocou e o que aparece na água. Tudo inventado, no jeito do jogo. */
import * as THREE from 'three';
import { economia, Obra } from '../../festas/obra';

const { PI, sin, cos } = Math;
/** Meia largura do canal, a calçadinha do lado, o comprimento de um pedaço de rua de água e a distância do meio até cada canal na encruzilhada. */
export const MEIO = 1.35, CALCADA = 0.35, PEDACO = 4, RUMO = 2.6, CRUZA = 12;
export type Emblema = 'pao' | 'sino' | 'mascara' | 'sorvete' | 'peixe' | 'flor';
/** O nome em português e em italiano. */
export const NOMES: Record<Emblema, [string, string]> = { pao: ['Pão', 'pane'], sino: ['Sino', 'campana'], mascara: ['Máscara', 'maschera'], sorvete: ['Sorvete', 'gelato'], peixe: ['Peixe', 'pesce'], flor: ['Flor', 'fiore'] };
const monta = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const semSombra = (g: THREE.Group): THREE.Group => { g.traverse((m) => { m.castShadow = false; }); return g; };

/** Cada desenho, de frente para nós, cabendo num quadrado de lado 1 com o meio em (0, 0). */
function desenha(o: Obra, e: Emblema): void {
  if (e === 'pao') { o.cor(0xd9964a, 0.6).capsula(0.2, 0.5, 0, 0, 0, 0, 0, PI / 2 + 0.35, 1, 1, 0.9); for (const k of [-1, 0, 1]) o.cor(0xf6dba6, 0.7).capsula(0.03, 0.17, k * 0.2, k * 0.073 + 0.02, 0.17, 0, 0, -0.35); }
  else if (e === 'sino') o.cor(0xf0b83a, 0.3).torno([[0.001, -0.26], [0.33, -0.28], [0.34, -0.24], [0.23, -0.1], [0.19, 0.16], [0.13, 0.33], [0.001, 0.36]], 0, 0, 0, 26).aro(0.07, 0.028, 0, 0.4, 0, 0, 0, 0, PI * 2, 18).cor(0xc98a22, 0.35).bola(0.085, 0, -0.33, 0).cor(0xfbe08a, 0.35).aro(0.215, 0.02, 0, -0.04, 0, PI / 2, 0, 0, PI * 2, 26);
  else if (e === 'mascara') { o.cor(0xffffff, 0.45).bola(0.38, 0, 0, 0, 1.1, 0.72, 0.42, 0, 0, 0, 24).cor(0x3a2c3f, 0.7).bola(0.1, -0.17, 0.02, 0.13, 1.25, 0.72, 0.5).bola(0.1, 0.17, 0.02, 0.13, 1.25, 0.72, 0.5).cor(0xe2574b, 0.5).bola(0.06, 0, -0.17, 0.14, 1.5, 0.6, 0.5).cor(0xe7b23a, 0.35).aro(0.13, 0.016, -0.17, 0.02, 0.14, 0, 0, 0, PI * 2, 20, 1.15, 0.8, 1).aro(0.13, 0.016, 0.17, 0.02, 0.14, 0, 0, 0, PI * 2, 20, 1.15, 0.8, 1); [0x8d6bc9, 0xe2574b, 0x4f8fd4].forEach((c, i) => o.cor(c, 0.7).bola(0.07, -0.16 + i * 0.16, 0.36, 0.02, 0.8, 2, 0.5, 0, 0, (1 - i) * 0.35)); }
  else if (e === 'sorvete') o.cor(0xd99a52, 0.7).tubo(0.19, 0.02, 0.44, 0, -0.44, 0, 0, 0, 0, 18).cor(0xf3a6bd, 0.45).bola(0.21, -0.1, 0.07, 0).cor(0xa9dcae, 0.45).bola(0.2, 0.12, 0.09, 0.02).cor(0xfff3d8, 0.45).bola(0.19, 0, 0.27, 0.02).cor(0xe2574b, 0.3).bola(0.055, 0.02, 0.47, 0.04);
  else if (e === 'peixe') { o.cor(0xf0873c, 0.45).bola(0.27, -0.05, 0, 0, 1.25, 0.8, 0.5, 0, 0, 0, 22).tubo(0.24, 0.03, 0.24, 0.49, 0, 0, 0, 0, PI / 2, 3).cor(0xfbc07a, 0.5).bola(0.1, 0, 0.2, 0, 1.6, 0.7, 0.3).cor(0xffffff, 0.4).bola(0.07, -0.24, 0.05, 0.1, 1, 1, 0.5).cor(0x2f2622, 0.3).bola(0.036, -0.25, 0.05, 0.135, 1, 1, 0.5); for (const k of [0, 1]) o.cor(0xffe9cf, 0.5).aro(0.13, 0.018, 0.02 + k * 0.14, 0, 0.1, 0, 0, -PI / 2, PI, 14, 1, 1, 1); }
  else { for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.cor(i % 2 ? 0xf08aa8 : 0xee739a, 0.6).bola(0.17, cos(a) * 0.23, sin(a) * 0.23, 0, 1, 1, 0.45, 0, 0, 0, 16); } o.cor(0xf4c440, 0.5).bola(0.14, 0, 0, 0.06, 1, 1, 0.7); }
}
export const emblema = (e: Emblema): THREE.Group => semSombra(monta((o) => desenha(o, e)));
/** O desenho num prato branco: no balão de quem pede e em cima da ponte. */
export const prato = (e: Emblema, cor = 0xe2574b): THREE.Group => semSombra(monta((o) => { o.cor(0xfffaf0, 0.6).tubo(0.62, 0.62, 0.07, 0, 0, -0.16, PI / 2, 0, 0, 36).cor(cor, 0.5).aro(0.62, 0.055, 0, 0, -0.12, 0, 0, 0, PI * 2, 38); desenha(o, e); }));

const PAREDE = [0xe08a5c, 0xf0bd62, 0xe9a3a0, 0xf4dfbd, 0xa3c9d9, 0xd0685a, 0xf2cf8c, 0xb9d3a6], JANELA = [0x3f7a5a, 0x4f8fb4, 0x8a4a3a, 0x5a8a48];
/** Uma casa de frente para a água: a frente fica em z = 0 e a casa vai para trás. */
function casinha(o: Obra, w: number, h: number, k: number, fundo = 0.9): void {
  const c = PAREDE[k % 8], j = JANELA[k % 4], leve = economia.leve, n = w > 1.5 ? 3 : 2, a = Math.floor((h - 0.9) / 0.78);
  o.cor(c, 0.9).cubo(w, h, fundo, 0, 0, -fundo / 2, 0, 0, 0, 0.03).cor(0xe9dcc4, 0.85).cubo(w + 0.02, 0.2, fundo + 0.04, 0, 0, -fundo / 2, 0, 0, 0, 0.02).cubo(w + 0.1, 0.07, fundo + 0.14, 0, h - 0.02, -fundo / 2, 0, 0, 0, 0.02);
  o.cor([0xc96f48, 0xbd6240, 0xd27c52][k % 3], 0.85).tubo(0.5, 0.74, 0.34, 0, h + 0.04, -fundo / 2, 0, PI / 4, 0, 4); // some atrás do telhadinho da frente
  o.cubo(w + 0.16, 0.05, 0.34, 0, h + 0.05, -0.02, 0.5, 0, 0, 0.02);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n;
    for (let y0 = 0; y0 < a; y0++) {
      const y = 1.02 + y0 * 0.78; o.cor(0xfff6e4, 0.7).cubo(0.28, 0.44, 0.03, x, y - 0.03, 0.005, 0, 0, 0, 0.01).cor(0x4d6f8c, 0.25).cubo(0.2, 0.3, 0.02, x, y, 0.02, 0, 0, 0, 0.008).bola(0.1, x, y + 0.3, 0.02, 1, 1, 0.14, 0, 0, 0, 12);
      if (!leve) for (const s of [-1, 1]) o.cor(j, 0.75, 'madeira').cubo(0.1, 0.4, 0.03, x + s * 0.18, y - 0.02, 0.03, 0, s * 0.35, 0, 0.008);
      if ((i + y0 + k) % 3 === 0) { o.cor(0xa5623c, 0.8).cubo(0.32, 0.08, 0.1, x, y - 0.1, 0.06, 0, 0, 0, 0.015); for (let q = 0; q < (leve ? 2 : 4); q++) o.cor(q % 2 ? 0xe2574b : 0xf08aa8, 0.8).bola(0.05, x - 0.11 + q * (leve ? 0.2 : 0.073), y, 0.08, 1, 0.9, 1, 0, 0, 0, 8).cor(0x6fae57, 0.85).bola(0.04, x - 0.08 + q * 0.06, y - 0.03, 0.1, 1.2, 0.7, 1, 0, 0, 0, 8); }
    }
    // no chão: porta ou arco
    if (i === k % n) o.cor(0xfff6e4, 0.7).cubo(0.36, 0.64, 0.03, x, 0.1, 0.005, 0, 0, 0, 0.01).cor(j, 0.7, 'madeira').cubo(0.28, 0.5, 0.03, x, 0.1, 0.018, 0, 0, 0, 0.01).bola(0.14, x, 0.6, 0.018, 1, 1, 0.12, 0, 0, 0, 14).cor(0xe7b23a, 0.3).bola(0.02, x + 0.08, 0.34, 0.045);
    else o.cor(0x4d6f8c, 0.3).cubo(0.18, 0.24, 0.02, x, 0.4, 0.006, 0, 0, 0, 0.01);
  }
}
/** Uma calçadinha de pedra com a beirada mais clara. `s`: de que lado da água. */
const calcada = (o: Obra, x: number, z: number, l: number, s: number): void => { o.cor(0xd8cbb4, 0.9).cubo(CALCADA, 0.3, l, x + (s * CALCADA) / 2, -0.18, z - l / 2, 0, 0, 0, 0.01).cor(0xf0e6d2, 0.85).cubo(0.08, 0.06, l, x + s * 0.03, 0.09, z - l / 2, 0, 0, 0, 0.01); };
const lampiao = (o: Obra, x: number, z: number, f: number): void => { o.cor(0x3f4a4c, 0.5).tubo(0.018, 0.024, 0.9, x, 0.1, z, 0, 0, 0, 8).cor(0xffe2a0, 0.4, 'liso', 0.8).bola(0.07, x, 1.05, z, 1, 1.2, 1, 0, 0, 0, 10).cor(0x3f4a4c, 0.5).tubo(0.01, 0.08, 0.06, x, 1.12, z, 0, 0, 0, 8); if (!economia.leve) o.halo(x, 1.06, z, 0xffdf9a, 0.45, f, 0.35); };
/** Um pedaço de canal com casas dos dois lados, de z = 0 até -PEDACO. */
export const pedaco = (k: number): THREE.Group => semSombra(monta((o) => {
  for (const s of [-1, 1]) {
    const q = k * 3 + (s > 0 ? 5 : 0), w1 = 1.75 + ((q * 7) % 5) * 0.11, w2 = PEDACO - w1; calcada(o, s * MEIO, 0, PEDACO, s);
    o.em(s * (MEIO + CALCADA), 0, -w1 / 2, () => casinha(o, w1 - 0.02, 3.35 + (q % 3) * 0.42, q), -s * (PI / 2)); o.em(s * (MEIO + CALCADA), 0, -w1 - w2 / 2, () => casinha(o, w2 - 0.02, 3.9 - (q % 2) * 0.5, q + 3), -s * (PI / 2));
    lampiao(o, s * (MEIO + 0.17), -0.4 - ((k + (s > 0 ? 1 : 0)) % 3) * 1.2, k * 0.3 + s);
  }
}));
/** A ponte em arco de um canal, com lugar para o prato lá em cima. */
function ponte(o: Obra, x: number, z: number): void {
  const n = economia.leve ? 9 : 13, L = MEIO + 0.2; for (let i = 0; i < n; i++) { const a = -L + (2 * L * (i + 0.5)) / n, y = 1.5 + 0.4 * (1 - (a / L) ** 2); o.cor(i % 2 ? 0xf0e6d2 : 0xe6d8bd, 0.85).cubo((2 * L) / n + 0.01, 0.16, 0.8, x + a, y, z, 0, 0, -(0.8 * a) / (L * L), 0.015); for (const s of [-1, 1]) o.cor(0xd9a066, 0.8).cubo((2 * L) / n + 0.01, 0.05, 0.06, x + a, y + 0.36, z + s * 0.37, 0, 0, -(0.8 * a) / (L * L), 0.01).cor(0xf7eedc, 0.8).tubo(0.022, 0.028, 0.24, x + a, y + 0.14, z + s * 0.37, 0, 0, 0, 8); }
  for (const s of [-1, 1]) o.cor(0xe0d2b6, 0.9).cubo(0.34, 1.62, 0.9, x + s * (L + 0.1), 0, z, 0, 0, 0, 0.03);
}
/** Uma ponte sozinha: ela sai da frente depois que o barco passa. */
export const pontinha = (): THREE.Group => semSombra(monta((o) => ponte(o, 0, 0)));
/** A encruzilhada: a água abre, um quarteirão no meio e um canal de cada lado. */
export const encruzilhada = (k: number): THREE.Group => semSombra(monta((o) => {
  const fora = RUMO + MEIO; for (const s of [-1, 1]) {
    calcada(o, s * fora, 0, CRUZA, s); let z = 0; [2.1, 1.9, 2, 2.1, 1.9, 2].forEach((w, i) => { const q = k + i * 3 + (s > 0 ? 4 : 0); o.em(s * (fora + CALCADA), 0, -z - w / 2, () => casinha(o, w - 0.02, 3.4 + (q % 3) * 0.4, q), -s * (PI / 2)); z += w; });
    lampiao(o, s * (fora + 0.17), -3.4, s + k); calcada(o, s * (RUMO - MEIO), -4.6, CRUZA - 4.6, -s);
  }
  const l = (RUMO - MEIO) * 2; o.cor(0xd8cbb4, 0.9).cubo(l, 0.3, 1.1, 0, -0.18, -5.1, 0, 0, 0, 0.02).cor(0xf0e6d2, 0.85).cubo(l, 0.06, 0.08, 0, 0.09, -4.58, 0, 0, 0, 0.01);
  o.em(0, 0, -5.6, () => casinha(o, l - CALCADA * 2, 3.3, k + 1, 0.9)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.em(s * (l / 2 - CALCADA), 0, -6.55 - i * 1.82 - 0.9, () => casinha(o, 1.8, 2.7 + ((i + k) % 2) * 0.5, k + i * 2 + 2), s * (PI / 2));
}));
/** A placa de madeira: duas setas, cada uma com um desenho. As setas giram no poste quando alguém conserta. */
export function placa(esq: Emblema, dir: Emblema): { g: THREE.Group; setas: [THREE.Group, THREE.Group] } {
  const g = new THREE.Group(); g.add(monta((o) => { o.cor(0xa86e3c, 0.8, 'madeira').tubo(0.05, 0.06, 1.72, 0, 0, 0, 0, 0, 0, 12).cor(0xe2574b, 0.5).bola(0.08, 0, 1.76, 0); }));
  const uma = (s: number, e: Emblema, y: number): THREE.Group => { const q = new THREE.Group(); q.add(monta((o) => { const f = new THREE.Shape(); f.moveTo(-0.12 * s, 0.19); f.lineTo(0.56 * s, 0.19); f.lineTo(0.82 * s, 0); f.lineTo(0.56 * s, -0.19); f.lineTo(-0.12 * s, -0.19); f.closePath(); o.cor(s < 0 ? 0xf4c440 : 0xf7b65a, 0.75, 'madeira').forma(f, 0.05, 0, 0, 0.05); })); const d = emblema(e); d.scale.setScalar(0.34); d.position.set(0.3 * s, 0, 0.16); q.add(d); q.position.y = y; g.add(q); return q; };
  const setas: [THREE.Group, THREE.Group] = [uma(-1, esq, 1.42), uma(1, dir, 0.98)]; return { g, setas };
}
/** A gôndola preta de filetes dourados, com a ponta virada para longe de nós. Comprida: z de -1.45 a 1.45. */
export const gondola = (): THREE.Group => monta((o) => {
  const n = economia.leve ? 14 : 22, L = 1.45, larg = (k: number): number => 0.37 * (1 - Math.abs(k) ** 2.6), alto = (k: number): number => 0.17 + 0.42 * Math.abs(k) ** 3.4, preto = 0x2c2530;
  for (let i = 0; i < n; i++) { const k0 = -1 + (2 * i) / n, k1 = -1 + (2 * (i + 1)) / n, m = (k0 + k1) / 2; for (const s of [-1, 1]) o.cor(preto, 0.3).barra([s * larg(k0), alto(k0) - 0.06, k0 * L], [s * larg(k1), alto(k1) - 0.06, k1 * L], 0.065, 0.065, 8).cor(0xe7b23a, 0.3).barra([s * larg(k0) * 1.06, alto(k0) + 0.012, k0 * L], [s * larg(k1) * 1.06, alto(k1) + 0.012, k1 * L], 0.016, 0.016, 6); if (larg(m) > 0.16) o.cor(preto, 0.35).cubo(larg(m) * 2, 0.09, (2 * L) / n + 0.02, 0, alto(m) * 0.55 - 0.1, m * L, 0, 0, 0, 0.01); }
  o.cor(0x8a4a3a, 0.8, 'madeira').cubo(0.52, 0.03, 1.5, 0, 0.055, 0, 0, 0, 0, 0.01).cor(0xc9473f, 0.9, 'pano').cubo(0.5, 0.1, 0.34, 0, 0.08, 0.02, 0, 0, 0, 0.045).cor(0xe7b23a, 0.35).cubo(0.53, 0.02, 0.37, 0, 0.08, 0.02, 0, 0, 0, 0.008);
  // o pente de metal da proa e a voltinha de trás
  o.cor(0xdfe5ea, 0.2).cubo(0.035, 0.34, 0.09, 0, 0.5, -1.47, -0.15, 0, 0, 0.015).bola(0.07, 0, 0.86, -1.44, 0.3, 0.8, 1); for (let i = 0; i < 5; i++) o.cubo(0.03, 0.028, 0.12, 0, 0.53 + i * 0.06, -1.55, -0.15, 0, 0, 0.01); o.cor(0xe7b23a, 0.3).aro(0.06, 0.02, 0, 0.62, 1.47, 0, PI / 2, 0, PI * 2, 16);
  for (const s of [-1, 1]) o.cor(0xe2574b, 0.8).bola(0.05, s * 0.31, 0.25, -0.62, 1, 1, 1, 0, 0, 0, 10).cor(0xfff3d8, 0.8).bola(0.035, s * 0.33, 0.28, -0.56, 1, 1, 1, 0, 0, 0, 8);
});
export const remo = (): THREE.Group => monta((o) => { o.cor(0xd9a066, 0.7, 'madeira').tubo(0.02, 0.022, 1.5, 0, -0.95, 0, 0, 0, 0, 9).cubo(0.14, 0.42, 0.025, 0, -1.25, 0, 0, 0, 0, 0.012).cor(0xe2574b, 0.6).cubo(0.142, 0.07, 0.027, 0, -1.08, 0, 0, 0, 0, 0.01); });
/** O poste listrado de amarrar barco. */
export const poste = (k: number): THREE.Group => monta((o) => { const c = [0xe2574b, 0x4f8fd4, 0x62b356][k % 3]; for (let i = 0; i < 8; i++) o.cor(i % 2 ? c : 0xfffaf0, 0.6).tubo(0.075, 0.075, 0.165, 0, -0.1 + i * 0.16, 0, 0, 0, 0, 14); o.cor(0xe7b23a, 0.3).bola(0.1, 0, 1.24, 0, 1, 0.9, 1).cor(0xffffff, 0.3, 'liso', 0.25).aro(0.15, 0.018, 0, 0.012, 0, PI / 2, 0, 0, PI * 2, 22, 1, 1, 0.3); });
/** O barquinho da feira, com laranjas ou flores. */
export const feira = (k: number): THREE.Group => monta((o) => {
  const c = [0x4f8fd4, 0x62b356, 0xe2574b][k % 3]; o.cor(c, 0.6).torno([[0.001, 0], [0.24, 0], [0.36, 0.1], [0.42, 0.24], [0.38, 0.24], [0.32, 0.12], [0.001, 0.08]], 0, -0.05, 0, 26, 1).cor(0xfff3d8, 0.6).aro(0.4, 0.028, 0, 0.19, 0, PI / 2, 0, 0, PI * 2, 30);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + i * 0.026; o.cor(k % 2 ? [0xf08aa8, 0xf4c440, 0xffffff][i % 3] : [0xf0973c, 0xf3a94e][i % 2], 0.6).bola(0.085, cos(a) * r, 0.2 + (9 - i) * 0.012, sin(a) * r, 1, 1, 1, 0, 0, 0, 12); } o.cor(0xffffff, 0.3, 'liso', 0.25).aro(0.5, 0.02, 0, 0.012, 0, PI / 2, 0, 0, PI * 2, 30, 1, 1, 0.3);
});
/** A pata com os patinhos, em fila. */
export const patos = (): THREE.Group => monta((o) => { const um = (x: number, t: number, c: number, b: number): void => { o.em(x, 0, 0, () => { o.cor(c, 0.8).bola(0.14, 0, 0.07, 0, 1.35, 0.85, 1, 0, 0, 0, 16).bola(0.085, 0.15, 0.24, 0, 1, 1, 1, 0, 0, 0, 14).bola(0.06, -0.19, 0.14, 0, 1.2, 0.7, 0.8, 0, 0, 0.5, 10).cor(0xf0973c, 0.5).bola(0.035, 0.245, 0.225, 0, 1.5, 0.5, 1).cor(0x2f2622, 0.3).bola(0.016, 0.19, 0.27, 0.07).bola(0.016, 0.19, 0.27, -0.07).cor(b, 0.8).bola(0.09, -0.02, 0.1, 0.1, 1.3, 0.7, 0.4).bola(0.09, -0.02, 0.1, -0.1, 1.3, 0.7, 0.4); }, 0, t); }; um(0.26, 1.15, 0xffffff, 0xf0e8da); um(-0.1, 0.72, 0xf6d860, 0xeec843); um(-0.34, 0.66, 0xf6d860, 0xeec843); });
/** A florzinha que boia e vale pontos. */
export const florzinha = (): THREE.Group => semSombra(monta((o) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.cor(i % 2 ? 0xf7a3bb : 0xf58bab, 0.6).bola(0.085, cos(a) * 0.1, 0.07, sin(a) * 0.1, 1, 0.5, 1, 0, 0, 0, 12); } o.cor(0xf4c440, 0.5).bola(0.06, 0, 0.1, 0, 1, 0.8, 1).cor(0x6fae57, 0.7).tubo(0.2, 0.2, 0.012, 0, 0.012, 0, 0, 0, 0, 18).cor(0xfff6c9, 0.4, 'liso', 0.3).halo(0, 0.14, 0, 0xffd3e0, 0.6, 0.2, 0.3); }));
/** O pierzinho de madeira onde se sobe e se desce. */
export const pier = (): THREE.Group => monta((o) => { o.cor(0xc98d52, 0.8, 'madeira').cubo(0.56, 0.06, 1.1, 0, 0.12, 0, 0, 0, 0, 0.015); for (const z of [-0.5, 0.5]) o.cor(0xa86e3c, 0.8, 'madeira').tubo(0.04, 0.045, 0.4, -0.24, -0.1, z, 0, 0, 0, 10).cor(0xe2574b, 0.6).bola(0.055, -0.24, 0.32, z); });
/** A praça das cenas: o chão de pedra, as casas ao fundo, a torre do sino e um pedacinho de canal com a gôndola. */
export const praca = (): THREE.Group => { const g = monta((o) => {
  o.cor(0xe9dcc4, 0.9).cubo(16, 0.06, 13, 0, -0.045, 3.5, 0, 0, 0, 0.01); const n = economia.leve ? 5 : 8; for (let i = -n; i <= n; i++) for (let j = 0; j < 14; j++) if ((i + j) % 2) o.cor(0xdccbad, 0.9).cubo(0.82, 0.01, 0.82, i * 0.84, 0.009, -2.5 + j * 0.84, 0, 0, 0, 0.004);
  o.cor(0xf0e6d2, 0.85).cubo(16, 0.1, 0.16, 0, 0, -3, 0, 0, 0, 0.02).cor(0x4fb3b4, 0.3).cubo(16, 0.02, 2.4, 0, 0.005, -4.2, 0, 0, 0, 0.004);
  [[-4.9, 2.1, 3.6], [-2.9, 1.9, 4.3], [-1.05, 1.8, 3.5], [1.0, 2.1, 4], [3.05, 1.9, 3.4], [5, 2, 4.2]].forEach(([x, w, h], i) => o.em(x, -0.1, -5.3, () => casinha(o, w - 0.03, h, i * 3 + 1, 1)));
  o.em(2.1, 0, -6.9, () => { o.cor(0xd0685a, 0.9).cubo(0.95, 5.2, 0.95, 0, 0, 0, 0, 0, 0, 0.03).cor(0xfff6e4, 0.8).cubo(1.08, 0.9, 1.08, 0, 5.2, 0, 0, 0, 0, 0.03).cor(0x6b4a5a, 0.6).cubo(0.4, 0.6, 0.02, 0, 5.3, 0.55, 0, 0, 0, 0.01).cor(0x6fae8f, 0.6).tubo(0.01, 0.78, 1.3, 0, 6.1, 0, 0, PI / 4, 0, 4).cor(0xe7b23a, 0.3).bola(0.08, 0, 7.45, 0); });
  for (const x of [-3.2, 3.3]) { lampiao(o, x, -2.6, x); }
}), b = gondola(); b.rotation.y = PI / 2; b.position.set(-0.2, 0.03, -3.75); b.scale.setScalar(1.15); g.add(semSombra(b)); return g; };
/** A água do canal: o desenho das ondinhas anda com o passeio. */
export function aguaDoCanal(): { o: THREE.Mesh; anda(x: number, s: number, t: number): void } {
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d')!; q.fillStyle = '#4fb3b4'; q.fillRect(0, 0, 256, 256);
  const onda = (x: number, y: number, l: number, cor: string, w: number): void => { q.strokeStyle = cor; q.lineWidth = w; q.lineCap = 'round'; for (const dx of [-256, 0, 256]) { q.beginPath(); q.moveTo(x + dx, y); q.quadraticCurveTo(x + dx + l / 4, y - 7, x + dx + l / 2, y); q.quadraticCurveTo(x + dx + (l * 3) / 4, y + 7, x + dx + l, y); q.stroke(); } };
  for (let i = 0; i < 26; i++) onda((i * 97) % 256, 8 + ((i * 53) % 240), 34 + ((i * 31) % 50), i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(24,104,122,.24)', i % 3 ? 3 : 5);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.wrapS = m.wrapT = THREE.RepeatWrapping; const W = 18, L = 44, U = 2.6; m.repeat.set(W / U, L / U); m.anisotropy = 4;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(W, L).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: m, roughness: 0.34 })); o.receiveShadow = true; o.position.z = -L / 2 + 8; return { o, anda: (x, s, t) => m.offset.set(x / U + sin(t * 0.5) * 0.02, s / U + sin(t * 0.8) * 0.012) };
}
