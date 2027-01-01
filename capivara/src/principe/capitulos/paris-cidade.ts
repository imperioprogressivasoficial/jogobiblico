/** Paris de longe, a torre inteira (para as cenas) e a ponta dela (para o fim da subida). Tudo inventado e arredondado, no jeito do jogo. */
import * as THREE from 'three';
import { economia, Obra } from '../../festas/obra';

const { PI, sin, cos } = Math;
const PAREDE = [0xf6e6c8, 0xf3dcc0, 0xf8ecd6, 0xefd9b8], TETO = [0x7f93ad, 0x6f86a4, 0x8a9db6], FERRO = 0xc98d52, FERRO2 = 0xa86e3c;
/** Um prédio clarinho de telhado azul, com janelas e sacadas. */
function predio(o: Obra, x: number, z: number, w: number, h: number, k: number): void {
  o.em(x, 0, z, () => {
    o.cor(PAREDE[k % 4], 0.85).cubo(w, h, 0.9, 0, 0, 0, 0, 0, 0, 0.04).cor(0xe3c9a2, 0.85).cubo(w + 0.08, 0.07, 1, 0, h - 0.04, 0, 0, 0, 0, 0.02);
    o.cor(TETO[k % 3], 0.6).tubo(w * 0.56, w * 0.69, 0.55, 0, h, 0, 0, PI / 4, 0, 4).cor(0xd98a6a, 0.85).cubo(0.14, 0.34, 0.14, w * 0.26, h + 0.44, 0, 0, 0, 0, 0.02);
    const n = Math.max(2, Math.round(w / 0.42)), a = Math.floor((h - 0.5) / 0.68);
    for (let i = 0; i < n; i++) { const q = -w / 2 + (w * (i + 0.5)) / n; for (let j = 0; j < a; j++) { const y = h - 0.62 - j * 0.68; o.cor(0x6f8fae, 0.3).cubo(0.17, 0.34, 0.02, q, y, 0.45, 0, 0, 0, 0.01); if (!economia.leve && j % 2 === 0) o.cor(0x55606e, 0.6).cubo(0.25, 0.09, 0.05, q, y - 0.02, 0.47, 0, 0, 0, 0.01).cor([0xe2574b, 0xf4c440, 0xe88aa6][(i + j + k) % 3], 0.8).bola(0.05, q - 0.05, y + 0.1, 0.49, 1, 0.8, 0.7, 0, 0, 0, 7).bola(0.05, q + 0.06, y + 0.09, 0.49, 1, 0.8, 0.7, 0, 0, 0, 7); } }
  });
}
function arvore(o: Obra, x: number, y: number, z: number, t: number): void { o.cor(0x8a5f3d, 0.9).tubo(0.05 * t, 0.07 * t, 0.5 * t, x, y, z, 0, 0, 0, 8).cor(0x6fae57, 0.9).bola(0.34 * t, x, y + 0.72 * t, z, 1, 0.95, 1, 0, 0, 0, 12).cor(0x86c069, 0.9).bola(0.22 * t, x - 0.14 * t, y + 0.9 * t, z + 0.14 * t, 1, 0.9, 1, 0, 0, 0, 10); }
/** As ruas, as árvores e as nuvens. `perto`: para as cenas no chão, com a linha dos prédios mais baixa. */
export function parisAoLonge(perto = false): THREE.Group {
  const o = new Obra(), b = perto ? -0.35 : -3.4, e = perto ? 0.62 : 1;
  o.em(0, b, perto ? -8.2 : -7.5, () => {
    [[-5, 1.7, 3.7], [-3.35, 1.45, 4.5], [-1.85, 1.4, 3.5], [-0.4, 1.35, 4.1], [1, 1.5, 3.6], [2.55, 1.5, 4.6], [4.2, 1.7, 3.9]].forEach(([x, w, h], i) => predio(o, x, i % 2 ? -0.5 : 0, w, h, i));
    for (let i = 0; i < 9; i++) arvore(o, -4.9 + i * 1.22, 0, 1.1, 1.1 + (i % 3) * 0.16);
    o.cor(0xd9cfc0, 0.95).cubo(14, 0.1, 3, 0, -0.1, 1.2, 0, 0, 0, 0.02);
  }, 0, e);
  if (!perto) for (const [x, y, t] of [[-2.1, 4.4, 0.8], [2.2, 6, 1], [-1.6, 8.4, 0.9], [1.8, 10.6, 1.1], [-2, 12.4, 0.9]]) o.em(x, y, -7, () => o.cor(0xffffff, 1, 'liso', 0.12).bola(0.5, 0, 0, 0, 1.3, 0.72, 0.6, 0, 0, 0, 12).bola(0.36, 0.56, -0.07, 0.05, 1.2, 0.7, 0.6, 0, 0, 0, 10).bola(0.34, -0.56, -0.09, 0.05, 1.2, 0.66, 0.6, 0, 0, 0, 10), 0, t);
  const g = o.fecha(); g.traverse((m) => { m.castShadow = false; }); return g;
}
/** O perfil da torre: meia largura em cada altura (0 a 1). */
const perfil = (k: number): number => 0.2 + 0.8 * (1 - k) ** 2.3;
/** A torre inteira, com `alto` de altura e o pé no chão. */
export function torreAoLonge(alto = 6): THREE.Group {
  const o = new Obra(), L = alto * 0.235, n = 11, P = (k: number, s: number, f = 0): [number, number, number] => [s * (perfil(k) * L - f), k * alto * 0.9, 0];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, f = (k: number) => (k < 0.72 ? 0.34 * L * (1 - k * 0.9) : 0), r = 0.05 - a * 0.026;
    o.cor(FERRO, 0.5).barra(P(a, s), P(b, s), r, r, 7); if (f(a) > 0.04) o.barra(P(a, s, f(a)), P(b, s, Math.max(0.03, f(b))), r * 0.8, r * 0.8, 6).cor(FERRO2, 0.5).barra(P(a, s), P(b, s, Math.max(0.03, f(b))), r * 0.5, r * 0.5, 5).barra(P(a, s, f(a)), P(b, s), r * 0.5, r * 0.5, 5); else o.cor(FERRO2, 0.5).barra(P(a, s), P(b, -s), r * 0.5, r * 0.5, 5);
  }
  for (const [k, h] of [[0.2, 0.15], [0.42, 0.12], [0.86, 0.1]] as const) { const w = perfil(k) * L * 2 + 0.26; o.cor(0xd9a066, 0.5).cubo(w, h, 0.5, 0, k * alto * 0.9, 0, 0, 0, 0, 0.03).cor(0xe2574b, 0.5).cubo(w + 0.02, 0.035, 0.52, 0, k * alto * 0.9 + h * 0.4, 0, 0, 0, 0, 0.01); }
  const arco: [number, number, number][] = Array.from({ length: 15 }, (_, i) => { const a = PI - (i / 14) * PI; return [cos(a) * L * 0.55, 0.05 + sin(a) * alto * 0.135, 0.06]; }); o.cor(FERRO, 0.5).fio(arco, 0.035, 40);
  o.cor(0xd9a066, 0.5).tubo(0.05, 0.14, 0.3, 0, alto * 0.9, 0, 0, 0, 0, 12).cor(0xe7a92f, 0.35).tubo(0.008, 0.016, alto * 0.08, 0, alto * 0.92 + 0.2, 0, 0, 0, 0, 6).bola(0.04, 0, alto + 0.2, 0);
  return o.fecha();
}
/** O último andar: o terraço com grade, a antena e a bandeira. */
export function pontaDaTorre(): THREE.Group {
  const o = new Obra();
  o.cor(0xd9a066, 0.7, 'madeira').cubo(3, 0.1, 1.3, 0, -0.1, -0.1, 0, 0, 0, 0.03).cor(FERRO, 0.5).cubo(3.1, 0.14, 0.08, 0, -0.2, 0.52, 0, 0, 0, 0.02).cor(0xe2574b, 0.5).cubo(3.1, 0.05, 0.09, 0, -0.08, 0.53, 0, 0, 0, 0.015);
  for (let i = 0; i <= 12; i++) { const x = -1.44 + i * 0.24; o.cor(FERRO2, 0.5).barra([x, 0, -0.68], [x, 0.44, -0.68], 0.014, 0.014, 6); } o.cor(FERRO, 0.5).cubo(3, 0.05, 0.05, 0, 0.44, -0.68, 0, 0, 0, 0.02);
  for (const s of [-1, 1]) o.cor(FERRO, 0.5).barra([s * 1.2, -0.2, -0.4], [s * 0.3, -1.6, -0.5], 0.04, 0.04, 6).barra([s * 1.44, 0, -0.68], [s * 1.44, 0.44, -0.68], 0.03, 0.03, 6).cor(0xffe2a0, 0.5, 'liso', 0.8).bola(0.06, s * 1.44, 0.5, -0.68).halo(s * 1.44, 0.5, -0.66, 0xffdf9a, 0.4, 0.3, 0.35);
  o.cor(FERRO, 0.5).tubo(0.05, 0.1, 1.9, 0.98, 0, -0.5, 0, 0, 0, 12).cor(0xe7a92f, 0.35).bola(0.075, 0.98, 1.95, -0.5);
  const b = new THREE.Shape(); b.moveTo(0, 0); b.quadraticCurveTo(0.2, 0.06, 0.55, 0); b.lineTo(0.55, 0.34); b.quadraticCurveTo(0.2, 0.4, 0, 0.34); b.closePath();
  o.cor(0xe2574b, 0.7, 'pano').forma(b, 0.012, 1.02, 1.5, -0.5, 0, 0, 0, 1, 0.004);
  return o.fecha();
}
