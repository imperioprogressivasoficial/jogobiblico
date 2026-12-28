/** O caminho do dedo em cada letra, número e desenho: M começa, L vai reto, A faz a curva (centro, raios, de que grau a que grau). Caixa de 0 a 1 na altura, y para baixo. */
const T: Record<string, [number, string]> = {
  A: [0.74, 'M .37 0 L 0 1 M .37 0 L .74 1 M .13 .64 L .61 .64'], B: [0.62, 'M 0 0 L 0 1 M 0 0 L .3 0 A .3 .24 .26 .24 -90 90 L 0 .48 M .3 .48 A .32 .74 .3 .26 -90 90 L 0 1'], C: [0.78, 'A .42 .5 .42 .5 -45 -315'], D: [0.72, 'M 0 0 L 0 1 M 0 0 L .24 0 A .24 .5 .48 .5 -90 90 L 0 1'],
  E: [0.58, 'M 0 0 L 0 1 M 0 0 L .58 0 M 0 .5 L .48 .5 M 0 1 L .58 1'], F: [0.56, 'M 0 0 L 0 1 M 0 0 L .56 0 M 0 .48 L .46 .48'], G: [0.82, 'A .42 .5 .42 .5 -45 -360 M .82 .54 L .5 .54'], H: [0.7, 'M 0 0 L 0 1 M .7 0 L .7 1 M 0 .5 L .7 .5'],
  I: [0.12, 'M .06 0 L .06 1'], J: [0.5, 'M .5 0 L .5 .74 A .25 .74 .25 .26 0 170'], K: [0.64, 'M 0 0 L 0 1 M .62 0 L 0 .58 M .2 .4 L .64 1'], L: [0.54, 'M 0 0 L 0 1 L .54 1'], M: [0.88, 'M 0 1 L 0 0 L .44 .66 L .88 0 L .88 1'], N: [0.7, 'M 0 1 L 0 0 L .7 1 L .7 0'],
  O: [0.88, 'A .44 .5 .44 .5 -90 -450'], P: [0.6, 'M 0 0 L 0 1 M 0 0 L .3 0 A .3 .27 .3 .27 -90 90 L 0 .54'], Q: [0.9, 'A .44 .5 .44 .5 -90 -450 M .56 .7 L .9 1.04'], R: [0.64, 'M 0 0 L 0 1 M 0 0 L .3 0 A .3 .26 .3 .26 -90 90 L 0 .52 M .26 .52 L .64 1'],
  S: [0.62, 'A .32 .25 .29 .25 -30 -270 A .32 .75 .3 .25 -90 150'], T: [0.66, 'M 0 0 L .66 0 M .33 0 L .33 1'], U: [0.7, 'M 0 0 L 0 .65 A .35 .65 .35 .35 180 0 L .7 0'], V: [0.72, 'M 0 0 L .36 1 L .72 0'], X: [0.7, 'M 0 0 L .7 1 M .7 0 L 0 1'], Y: [0.7, 'M 0 0 L .35 .5 M .7 0 L .35 .5 L .35 1'], Z: [0.64, 'M 0 0 L .64 0 L 0 1 L .64 1'],
  0: [0.66, 'A .33 .5 .33 .5 -90 -450'], 1: [0.32, 'M 0 .22 L .28 0 L .28 1'], 2: [0.62, 'A .31 .29 .3 .29 180 380 L 0 1 L .62 1'], 3: [0.6, 'A .28 .26 .28 .26 -150 90 A .28 .75 .31 .25 -90 150'], 4: [0.7, 'M .48 1 L .48 0 L 0 .68 L .7 .68'], 5: [0.6, 'M .54 0 L .08 0 L .04 .44 A .29 .69 .3 .31 -125 150'],
  6: [0.62, 'M .5 0 L .1 .5 A .31 .7 .31 .3 210 -150'], 7: [0.62, 'M 0 0 L .62 0 L .2 1'], 8: [0.6, 'A .3 .25 .25 .25 -90 -450 A .3 .75 .3 .25 -90 270'], 9: [0.62, 'A .31 .3 .31 .3 0 -360 M .62 .3 L .42 1'],
  coracao: [1.0, 'M .5 1 L .06 .5 A .27 .27 .27 .27 150 330 A .73 .27 .27 .27 210 390 L .5 1'], estrela: [1.05, 'M .525 0 L .85 1 L 0 .38 L 1.05 .38 L .2 1 L .525 0'], casa: [0.95, 'M 0 .45 L .475 0 L .95 .45 M .1 .38 L .1 1 L .85 1 L .85 .38 M .37 1 L .37 .66 L .58 .66 L .58 1'],
  sol: [1.05, 'A .525 .5 .25 .25 -90 270 M .525 .15 L .525 0 M .525 .85 L .525 1 M .175 .5 L .02 .5 M .875 .5 L 1.03 .5 M .27 .25 L .16 .14 M .78 .25 L .89 .14 M .27 .75 L .16 .86 M .78 .75 L .89 .86'], lua: [0.76, 'A .5 .5 .5 .5 -60 -300 A .82 .5 .42 .5 118 242'], peixe: [1.2, 'A .5 .5 .5 .32 0 -360 M .98 .42 L 1.2 .2 L 1.2 .8 L .98 .58 M .28 .42 L .3 .42'],
  flor: [0.8, 'A .4 .3 .1 .1 -90 270 A .4 .1 .1 .1 90 -270 A .6 .3 .1 .1 180 540 A .4 .5 .1 .1 -90 270 A .2 .3 .1 .1 0 360 M .4 .6 L .4 1 M .4 .85 L .6 .72'], barco: [1.1, 'M 0 .66 L 1.1 .66 L .88 1 L .22 1 L 0 .66 M .52 .66 L .52 0 L .95 .52 L .52 .52'], cruz: [0.66, 'M .33 0 L .33 1 M 0 .3 L .66 .3'], maca: [0.9, 'A .45 .62 .43 .38 -70 250 M .45 .28 L .5 .02 M .5 .14 L .72 .04'],
  nuvem: [1.3, 'M .24 .85 A .24 .62 .23 .23 90 270 A .52 .42 .26 .3 190 330 A .92 .55 .28 .28 -100 80 L .24 .85'], pao: [1.15, 'M .1 .9 L 1.05 .9 L 1.05 .52 A .575 .5 .5 .36 0 -180 L .1 .9 M .4 .3 L .34 .5 M .62 .28 L .56 .48 M .84 .32 L .78 .5'],
};
export interface Traco { largo: number; /** Pontos do caminho, bem juntinhos, na ordem de escrever. */ pontos: [number, number][]; /** Onde começa cada risco. */ inicios: number[] }
export const tem = (q: string): boolean => q in T;
export function traco(q: string, passo = 0.035): Traco {
  const [largo, s] = T[q], t = s.split(' '), pontos: [number, number][] = [], inicios: number[] = []; let x = 0, y = 0, novo = true;
  const poe = (a: number, b: number) => { if (novo) { inicios.push(pontos.length); novo = false; } pontos.push([a, b]); x = a; y = b; };
  for (let i = 0; i < t.length;) {
    const o = t[i++];
    if (o === 'M') { novo = true; poe(+t[i++], +t[i++]); }
    else if (o === 'L') { const a = +t[i++], b = +t[i++], x0 = x, y0 = y, n = Math.max(1, Math.round(Math.hypot(a - x, b - y) / passo)); for (let k = 1; k <= n; k++) poe(x0 + (a - x0) * k / n, y0 + (b - y0) * k / n); }
    else { const [cx, cy, rx, ry, g0, g1] = t.slice(i, i + 6).map(Number); i += 6; const r = Math.PI / 180, n = Math.max(2, Math.round(Math.abs(g1 - g0) * r * (rx + ry) / 2 / passo)), px = cx + Math.cos(g0 * r) * rx, py = cy + Math.sin(g0 * r) * ry; if (!pontos.length || Math.hypot(px - x, py - y) > 0.08) novo = true; for (let k = 0; k <= n; k++) { const g = (g0 + (g1 - g0) * k / n) * r; poe(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry); } }
  }
  return { largo, pontos, inicios };
}
