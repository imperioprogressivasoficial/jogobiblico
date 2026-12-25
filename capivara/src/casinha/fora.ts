/** O que muda do lado de fora: porta, janelas, cerca e jardim. */
import * as THREE from 'three';
import type { Casa } from '../dados';
import { Obra } from '../festas/obra';
import { FOLHA, flor, folha } from '../festas/pecas';
import { tomDe, TINTAS } from './cores';

const cores = (l: string[]) => l.map((id) => TINTAS.find((t) => t.id === id)!);
export const PORTAS = [{ id: '', nome: 'Como era', tom: '#a5693a' }, ...cores(['neve', 'manteiga', 'coral', 'rosa', 'cereja', 'lilas', 'azul', 'ceu', 'turquesa', 'verde', 'chocolate'])];
export const JANELAS = [{ id: '', nome: 'Como era', tom: '#fff6e4' }, ...cores(['manteiga', 'coral', 'rosa', 'cereja', 'lilas', 'azul', 'ceu', 'turquesa', 'verde', 'caramelo', 'chocolate'])];
export const CERCAS = [{ id: '', nome: 'Nenhuma' }, { id: 'branca', nome: 'Branquinha' }, { id: 'madeira', nome: 'Madeira' }, { id: 'pedra', nome: 'Pedrinhas' }, { id: 'arbusto', nome: 'Arbustos' }, { id: 'lapis', nome: 'Lápis de cor' }];
export const JARDINS = [{ id: '', nome: 'Nenhum' }, { id: 'flores', nome: 'Flores' }, { id: 'girassois', nome: 'Girassóis' }, { id: 'horta', nome: 'Horta' }, { id: 'fonte', nome: 'Fonte' }, { id: 'balanco', nome: 'Balanço' }];

/** Cerca seguindo os pontos [x, z]. */
export function cerca(o: Obra, id: string, pts: [number, number][], t = 1): void {
  if (!id) return;
  const lapis = [0xd9584f, 0xf0a13f, 0xf0cf52, 0x6bb36a, 0x5a9bd6, 0x9a7cc9];
  let n = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [[x0, z0], [x1, z1]] = [pts[k], pts[k + 1]], longo = Math.hypot(x1 - x0, z1 - z0) / t;
    // cada trecho é feito deitado no eixo x e depois girado para o lugar
    o.em(x0, 0, z0, () => {
      if (id === 'branca' || id === 'lapis') {
        const q = Math.max(2, Math.round(longo / 0.115)), p = longo / q;
        o.cor(id === 'branca' ? 0xfdf8ec : 0xd9a76a, 0.7, 'madeira');
        for (const y of [0.1, 0.24]) o.cubo(longo, 0.035, 0.022, longo / 2, y, -0.02, 0, 0, 0, 0.008);
        for (let i = k ? 1 : 0; i <= q; i++, n++) {
          const x = i * p, grosso = i === 0 || i === q;
          if (id === 'branca') { o.cor(0xfffaf0, 0.65, 'madeira').cubo(grosso ? 0.075 : 0.06, grosso ? 0.37 : 0.31, grosso ? 0.06 : 0.026, x, 0, 0, 0, 0, 0, 0.012); if (grosso) o.bola(0.05, x, 0.4, 0); else o.tubo(0.001, 0.043, 0.05, x, 0.305, 0, 0, Math.PI / 4, 0, 4); } else {
            const c = lapis[n % 6], h = 0.27 + 0.05 * ((n * 7) % 3) * 0.5;
            o.cor(c, 0.4).tubo(0.04, 0.04, h, x, 0, 0.012, 0, 0.3, 0, 6).cor(0xf0d2a4, 0.8, 'madeira').tubo(0.014, 0.04, 0.062, x, h, 0.012, 0, 0.3, 0, 6).cor(c, 0.4).tubo(0.001, 0.014, 0.026, x, h + 0.062, 0.012, 0, 0, 0, 6);
          }
        }
      } else if (id === 'madeira') {
        const q = Math.max(1, Math.round(longo / 0.48)), p = longo / q;
        for (let i = k ? 1 : 0; i <= q; i++) o.cor(0x9b6a3d, 0.85, 'madeira').varia(0.06).tubo(0.043, 0.05, 0.38, i * p, 0, 0, 0, i, 0, 10).cor(0xcf9b62, 0.8, 'madeira').tubo(0.034, 0.043, 0.012, i * p, 0.38, 0, 0, 0, 0, 10);
        for (let i = 0; i < q; i++) for (const y of [0.13, 0.27]) o.cor(0xb98450, 0.85, 'madeira').varia(0.07).barra([i * p - 0.04, y + o.s(-0.012, 0.012), 0.012], [(i + 1) * p + 0.04, y + o.s(-0.012, 0.012), 0.012], 0.026, 0.023, 10);
      } else if (id === 'pedra') {
        for (let f = 0; f < 3; f++) { const q = Math.max(2, Math.round(longo / (0.15 - f * 0.012))); for (let i = 0; i <= q; i++) o.cor(o.um([0xb9ab9a, 0xa79a8c, 0xc9bda9, 0x9d9488]), 0.95, 'pedra').varia(0.06).bola(0.075 - f * 0.007, (Math.min(q, i + (f % 2) * 0.5) / q) * longo, 0.05 + f * 0.083, o.s(-0.012, 0.012), 1.25, 0.78, 1, o.s(-0.2, 0.2), o.s(0, 3), o.s(-0.15, 0.15), 11); }
      } else {
        const q = Math.max(2, Math.round(longo / 0.13));
        for (let i = 0; i <= q; i++) {
          const x = (i / q) * longo;
          for (const [y, r] of [[0.09, 0.11], [0.2, 0.095]]) o.cor(o.um(FOLHA), 0.95).varia(0.08).bola(r, x + o.s(-0.02, 0.02), y, o.s(-0.02, 0.02), 1, 0.95, 0.9, 0, o.s(0, 3), 0, 12);
          for (let j = 0; j < 5; j++) { const a = o.s(0, 6.28), h = o.s(0.1, 0.27); folha(o, x + Math.cos(a) * 0.085, h, Math.sin(a) * 0.085, 0.07, -Math.cos(a) * 0.9, -a); }
          if (i % 2) flor(o, x, 0.21 + o.s(-0.05, 0.05), 0.105, 0.034, [0xf4a3b5, 0xffffff, 0xf4cf66][(i >> 1) % 3], 0xf2b632, 5);
        }
      }
    }, -Math.atan2(z1 - z0, x1 - x0), t);
  }
}

function canteiro(o: Obra, w: number, d: number): void {
  o.cor(0x74492c, 1, 'pedra').cubo(w, 0.05, d, 0, 0, 0, 0, 0, 0, 0.03).cor(0xb98450, 0.85, 'madeira');
  for (const l of [-1, 1]) o.varia(0.05).cubo(w + 0.06, 0.085, 0.04, 0, 0, (d / 2) * l, 0, 0, 0, 0.012).cubo(0.04, 0.085, d, (w / 2) * l, 0, 0, 0, 0, 0, 0.012);
}
/** Um canto de jardim em volta da origem, com uns 90 cm de largura quando t = 1. */
export function jardim(o: Obra, id: string, t = 1): void {
  o.em(0, 0, 0, () => {
    if (id === 'flores') {
      canteiro(o, 0.86, 0.38);
      const c = [0xe8708f, 0xffffff, 0xf4b942, 0x9a7cc9, 0xf08a6a];
      for (let i = 0; i < 13; i++) { const x = -0.36 + (i % 5) * 0.18 + (i > 9 ? 0.09 : 0) + o.s(-0.02, 0.02), z = -0.12 + Math.floor(i / 5) * 0.12, h = 0.33 - Math.floor(i / 5) * 0.09 + o.s(-0.03, 0.03); o.cor(0x5a9a4c, 0.85).barra([x, 0.04, z], [x + 0.01, h, z], 0.009, 0.007, 6); flor(o, x + 0.01, h, z + 0.015, 0.06, c[(i * 3) % 5], c[(i * 3) % 5] === 0xf4b942 ? 0xa8642c : 0xf6cf57, 7, -0.45); for (const l of [-1, 1]) folha(o, x, 0.05, z, 0.12, 0.75 * l, 0.3); }
    } else if (id === 'girassois') {
      canteiro(o, 0.8, 0.3);
      [[-0.29, 0.62, -0.03], [-0.1, 0.8, -0.06], [0.1, 0.66, 0.0], [0.29, 0.75, -0.04]].forEach(([x, h, z], i) => {
        o.cor(0x5a9a4c, 0.85).fio([[x, 0.03, z], [x + 0.015, h * 0.5, z], [x, h, z]], 0.015, 8);
        for (let j = 0; j < 3; j++) folha(o, x, h * (0.18 + j * 0.2), z, 0.19, j % 2 ? 0.95 : -0.95, 0.4);
        o.em(x, h, z + 0.035, () => {
          for (let j = 0; j < 14; j++) { const a = (j / 14) * 6.283; o.cor(j % 2 ? 0xf6c23c : 0xf0ab2f, 0.75).bola(0.052, Math.cos(a) * 0.092, Math.sin(a) * 0.092, 0, 1.15, 0.46, 0.22, 0, 0, a, 9); }
          o.cor(0x7a4a26, 0.95, 'palha').bola(0.068, 0, 0, 0.012, 1, 1, 0.45, 0, 0, 0, 14).cor(0x9a6234, 0.9).bola(0.034, 0, 0, 0.036, 1, 1, 0.35, 0, 0, 0, 10);
        }, i % 2 ? 0.2 : -0.2, 1, -0.2);
      });
    } else if (id === 'horta') {
      canteiro(o, 0.9, 0.44);
      for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22; o.cor(0xec8433, 0.7).tubo(0.036, 0.022, 0.06, x, 0.035, -0.12, 0, 0, 0, 12).bola(0.036, x, 0.093, -0.12, 1, 0.45, 1); for (let j = 0; j < 5; j++) folha(o, x, 0.1, -0.12, 0.15, (j - 2) * 0.33, j * 1.25); }
      for (let i = 0; i < 3; i++) { const x = -0.29 + i * 0.24; for (let a = 0; a < 3; a++) for (let j = 0; j < 7; j++) { const g = (j / 7) * 6.283 + a * 0.5; o.cor([0x5f9f3f, 0x86bf55, 0xb4d97c][a], 0.85).varia(0.05).bola(0.056 - a * 0.012, x + Math.cos(g) * (0.066 - a * 0.022), 0.075 + a * 0.022, 0.08 + Math.sin(g) * (0.066 - a * 0.022), 1, 0.9, 0.3, -0.35, -g + 1.57, 0, 9); } }
      o.em(0.36, 0.045, 0.08, () => { for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283; o.cor(0xe88a35, 0.7).bola(0.055, Math.cos(a) * 0.035, 0.05, Math.sin(a) * 0.035, 0.75, 0.95, 0.75, 0, -a, 0, 10); } o.cor(0x5a8a3c, 0.85).barra([0, 0.09, 0], [0.012, 0.135, 0], 0.012, 0.009, 6); });
    } else if (id === 'fonte') {
      o.cor(0xcfc3b1, 0.9, 'pedra').torno([[0.001, 0.02], [0.4, 0.02], [0.42, 0.06], [0.42, 0.17], [0.4, 0.2], [0.35, 0.2], [0.33, 0.17], [0.33, 0.1], [0.001, 0.1]], 0, 0, 0, 34).torno([[0.001, 0.1], [0.075, 0.1], [0.05, 0.18], [0.045, 0.34], [0.06, 0.38], [0.2, 0.42], [0.22, 0.46], [0.2, 0.47], [0.17, 0.45], [0.001, 0.43]], 0, 0, 0, 26)
        .cor(0x8fd0e6, 0.12).tubo(0.335, 0.335, 0.02, 0, 0.145, 0, 0, 0, 0, 34).tubo(0.18, 0.18, 0.02, 0, 0.443, 0, 0, 0, 0, 26);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, [c, s] = [Math.cos(a), Math.sin(a)]; o.cor(0xc9ecf5, 0.1).fio([[c * 0.01, 0.46, s * 0.01], [c * 0.05, 0.6, s * 0.05], [c * 0.11, 0.6, s * 0.11], [c * 0.145, 0.47, s * 0.145]], 0.009, 10).fio([[c * 0.21, 0.462, s * 0.21], [c * 0.245, 0.4, s * 0.245], [c * 0.26, 0.17, s * 0.26]], 0.01, 8); }
      for (const [x, z, c] of [[-0.22, 0.2, 0xf4a3b5], [0.24, 0.16, 0xffffff]]) o.cor(0x5fa148, 0.7).tubo(0.05, 0.05, 0.008, x, 0.166, z, 0, 0, 0, 14).cor(c, 0.8).em(x, 0.18, z, () => { for (let j = 0; j < 6; j++) { const a = (j / 6) * 6.283; o.bola(0.022, Math.cos(a) * 0.02, 0.008, Math.sin(a) * 0.02, 1.2, 0.8, 0.5, 0, -a, 0.6, 7); } });
    } else if (id === 'balanco') {
      o.cor(0xc58d55, 0.8, 'madeira').barra([-0.42, 0.8, 0], [0.42, 0.8, 0], 0.03, 0.03, 12);
      for (const l of [-1, 1]) for (const d of [-1, 1]) o.varia(0.05).barra([0.44 * l, 0, 0.24 * d], [0.38 * l, 0.82, 0], 0.028, 0.024, 10);
      o.cor(0xf3e3c3, 0.95, 'palha'); for (const l of [-1, 1]) o.barra([0.15 * l, 0.8, 0], [0.15 * l, 0.2, 0.05], 0.009, 0.009, 7);
      o.cor(0xe0675f, 0.6, 'madeira').cubo(0.38, 0.035, 0.15, 0, 0.185, 0.05, 0, 0, 0, 0.012);
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { const x = l * (0.43 + i * 0.012), y = 0.16 + i * 0.2, z = (l > 0 ? 1 : -1) * (0.2 - i * 0.05); folha(o, x, y, z, 0.09, l * 0.8); flor(o, x, y + 0.06, z + 0.03, 0.036, i % 2 ? 0xffffff : 0xf4a3b5, 0xf6cf57, 5); }
    }
  }, 0, t);
}

/** Cerca e jardim em volta da casa, na rua. */
export function terreno(c: Casa): THREE.Group {
  const o = new Obra(), x = c.modelo === 'sobrado' ? -2.05 : -1.58;
  if (c.cerca) { cerca(o, c.cerca, [[-3.1, 0.7], [-3.1, 1.6], [x - 0.33, 1.6]], 0.92); cerca(o, c.cerca, [[x + 0.33, 1.6], [-0.72, 1.6], [-0.72, 1.05]], 0.92); }
  if (c.jardim) o.em(-2.48, 0, 1.26, () => jardim(o, c.jardim!, c.jardim === 'balanco' ? 0.78 : 0.85), 0.12);
  const g = o.fecha();
  g.name = 'terreno';
  return g;
}
export const tomPorta = (c: Casa) => tomDe(c.porta);
export const tomJanela = (c: Casa) => tomDe(c.janela);
