/** Ano Novo, Páscoa, Mães, São João, Pais e Crianças: as peças e a roupinha de cada festa. */
import * as THREE from 'three';
import { Obra, coracao, estrela, laco, pisca } from './obra';
import { FOLHA, arranjo, baloes, balao, bandeirinha, bolo, coracaozinho, coroa, flor, folha, noCoracao, rosa, varal, vaso, vela, type Conjunto, type P3 } from './pecas';

const OURO = 0xf0b63a, CREME = 0xfff4de, PRATA = 0xd9dee8, TABUA = 0x9a6638;
const estrelinha = (o: Obra, x: number, y: number, z: number, t: number, cor = OURO, luz = 0.1) => o.cor(cor, 0.3, 'liso', luz).forma(estrela(5, 0.48), 0.3, x, y, z, 0, 0, 0, t, 0.12);
const grama = (o: Obra, r: number, n = 26) => { for (let i = 0; i < n; i++) { const a = o.s(0, 6.28), q = r * Math.sqrt(o.s(0.1, 1)); folha(o, Math.cos(a) * q, 0, Math.sin(a) * q * 0.6, 0.16, o.s(-0.5, 0.5), o.s(-1, 1)); } };

/* ---------- Ano Novo: dourado, relógio na meia-noite, balões e fogos lá longe ---------- */
function relogio(o: Obra): void {
  o.cor(OURO, 0.3).aro(1, 0.13).cor(0xfffaf0, 0.6).tubo(0.96, 0.96, 0.08, 0, 0, -0.04, Math.PI / 2, 0, 0, 40);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.cor(0x4a2512, 0.7).cubo(i % 3 ? 0.05 : 0.09, i % 3 ? 0.12 : 0.2, 0.03, Math.sin(a) * (i % 3 ? 0.72 : 0.64), Math.cos(a) * (i % 3 ? 0.72 : 0.64), 0.06, 0, 0, -a, 0.012); }
  o.cor(0x4a2512, 0.6).cubo(0.1, 0.5, 0.03, 0, 0, 0.1, 0, 0, 0.05, 0.014).cubo(0.07, 0.72, 0.03, 0, 0, 0.13, 0, 0, -0.03, 0.014).cor(OURO, 0.3).bola(0.1, 0, 0, 0.13, 1, 1, 0.6);
  laco(o, 0, 1.1, 0.1, 0.4, 0xfff1d6);
}
/** Vasinho azul com laço que segura os balões. */
const peso = (o: Obra, t: number) => o.em(0, 0, 0, () => { o.cor(0x37508f, 0.5).torno([[0.001, 0], [0.17, 0], [0.22, 0.06], [0.24, 0.24], [0.27, 0.27], [0.25, 0.31], [0.21, 0.29], [0.001, 0.27]], 0, 0, 0, 28).cor(OURO, 0.35).aro(0.245, 0.02, 0, 0.2, 0, Math.PI / 2); laco(o, 0, 0.2, 0.25, 0.15, OURO); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i / 14) * 0.18; o.cor(i % 2 ? OURO : CREME, 0.45).bola(0.05, Math.cos(a) * r, 0.3, Math.sin(a) * r, 1, 1, 1, 0, 0, 0, 8); } }, 0, t);
export const anoNovo: Conjunto = {
  papel: [[0xfff4de, OURO], [0x37508f, OURO], [0xe9c56a, 0xfffaf0]],
  varal: (o, g, b, n, t) => { varal(o, g, b, n, 0xd6b25a, (i) => { o.barra([0, 0, 0], [0, -0.05 * t, 0], 0.005, 0.005, 4); if (i % 2) o.cor(CREME, 0.5).bola(0.052 * t, 0, -0.1 * t, 0, 1, 1, 1, 0, 0, 0, 12); else estrelinha(o, 0, -0.13 * t, 0, 0.085 * t); }); pisca(o, g.map(([x, y, z]) => [x, y + 0.03, z - 0.04] as P3), b * 0.6, Math.round(n * 0.7), [0xffd77a, 0xfff0c4], 0.036 * t, 0xc9a24a, 0.9); },
  parede: relogio,
  mesa: (o) => { bolo(o, 0xfff6e6, OURO, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; o.cor(CREME, 0.5).bola(0.05, Math.cos(a) * 0.33, 0.66, Math.sin(a) * 0.33, 1, 0.9, 1, 0, 0, 0, 8); } estrelinha(o, 0, 0.98, 0, 0.17); o.cor(CREME, 0.6).tubo(0.012, 0.012, 0.3, 0, 0.6, -0.02, 0, 0, 0, 6); for (const x of [-0.2, 0.2]) vela(o, x, 0.62, 0.08, 0.16, 0.022, 0xf7d37a); }, 0.62); },
  chao: (o) => { baloes(o, [OURO, 0xfff7e8, PRATA, OURO, 0xf7dfa0, 0xffffff, OURO], 7); peso(o, 1); },
  cena: (o) => {
    o.cor(0xefe2c8, 0.8, 'pedra').cubo(1.1, 0.22, 0.9, 0, 0, 0, 0, 0, 0, 0.04).cubo(0.86, 0.16, 0.7, 0, 0.22, 0, 0, 0, 0, 0.04).cor(0xfaf0da, 0.75).cubo(0.62, 1.28, 0.5, 0, 0.38, 0, 0, 0, 0, 0.05).cor(OURO, 0.35).cubo(0.74, 0.1, 0.62, 0, 1.6, 0, 0, 0, 0, 0.03);
    o.cor(0x37508f, 0.7).torno([[0.52, 0], [0.4, 0.14], [0.16, 0.5], [0.001, 0.72]], 0, 1.7, 0, 4, 1, 0, Math.PI / 4).em(0, 1.12, 0.27, () => relogio(o), 0, 0.27);
    estrelinha(o, 0, 2.52, 0, 0.15, 0xffd45c, 0.8); o.halo(0, 2.52, 0.2, 0xffdf8a, 1.3, 0, 0.55).aquece(0, 1.1, 0.7, 1.1, 0.25);
    for (const l of [-1, 1]) o.em(l * 0.95, -0.05, 0.1, () => baloes(o, l > 0 ? [OURO, 0xffffff, PRATA] : [0xffffff, OURO, 0xf7dfa0], 5, 0.95));
  },
  canto: (o) => { baloes(o, [OURO, 0xffffff, PRATA, 0xf7dfa0, OURO, 0xffffff, PRATA], 9, 1.25); peso(o, 1.25); },
  praca: (o) => { o.cor(0xefe2c8, 0.8, 'pedra').tubo(0.42, 0.5, 0.22, 0, 0, 0, 0, 0, 0, 28).cor(0x37508f, 0.6).torno([[0.13, 0], [0.09, 0.2], [0.075, 1.2], [0.12, 1.35], [0.001, 1.4]], 0, 0.22, 0, 16).em(0, 1.95, 0, () => { relogio(o); o.em(0, 0, -0.1, () => relogio(o), Math.PI); }, 0, 0.42); o.halo(0, 1.95, 0.3, 0xffe2a0, 1.8, 0, 0.3); for (const l of [-1, 1]) o.em(l * 0.62, 0, 0.1, () => baloes(o, [OURO, 0xffffff, PRATA], 5, 0.7)); },
};
export function chapeuFesta(o: Obra): void {
  o.em(0, -0.09, 0, () => {
    o.cor(0xfff4de, 0.7).torno([[0.3, 0], [0.24, 0.13], [0.13, 0.4], [0.02, 0.62], [0.001, 0.63]], 0, 0, 0, 32);
    for (let i = 0; i < 4; i++) { const y = 0.05 + i * 0.145, r = 0.3 - y * 0.455; const pts: P3[] = Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * 6.4; return [Math.cos(a) * (r + 0.004 - k * 0.0014), y + k * 0.0032, Math.sin(a) * (r + 0.004 - k * 0.0014)]; }); o.cor(i % 2 ? 0x37508f : OURO, 0.4).fio(pts, 0.021, 40); }
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; o.cor(i % 2 ? OURO : CREME, 0.6).bola(0.036, Math.cos(a) * 0.3, 0.005, Math.sin(a) * 0.3, 1, 1, 1, 0, 0, 0, 8); }
    for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.5) / 11, r = Math.sqrt(1 - y * y), a = i * 2.4; o.cor(i % 2 ? OURO : 0xffe7a6, 0.6, 'palha').em(0, 0.66, 0, () => o.tubo(0.003, 0.03, 0.14, 0, 0, 0, 0, 0, 0, 5), a, 1, Math.acos(y) * (r > -1 ? 1 : 1)); }
  }, 0, 1.05, -0.06, 0.12);
}

/* ---------- Páscoa: a cruz florida, o túmulo vazio, jardim ---------- */
const PASCOA = [0xffffff, 0xf6c944, 0xf7a8bd, 0xffffff, 0xc9a4e0];
function cruz(o: Obra, h: number, flores = true): void {
  const w = h * 0.075;
  o.cor(TABUA, 0.9, 'madeira').cubo(w * 2, h, w * 1.7, 0, 0, 0, 0, 0, 0, 0.03).cubo(h * 0.58, w * 2, w * 1.6, 0, h * 0.62, 0.005, 0, 0, 0, 0.03);
  // o pano branco: Jesus não está mais aqui
  const y = h * 0.72, z = w * 1.15, pts: P3[] = Array.from({ length: 21 }, (_, i) => { const u = (i / 20) * 2 - 1; return [u * h * 0.215, y - (1 - u * u) * h * 0.13, z + (1 - u * u) * 0.05]; });
  o.cor(0xfffdf6, 0.95, 'pano'); for (const k of [-0.026, 0, 0.026]) o.fio(pts.map(([a, b, c]) => [a, b + k * h, c - Math.abs(k) * 0.4] as P3), h * 0.021, 30);
  for (const l of [-1, 1]) for (const k of [0, 1, 2]) o.barra([l * h * (0.2 + k * 0.018), y + 0.01, z * 0.95], [l * h * (0.205 + k * 0.026), y - h * (0.3 - k * 0.03), z * 0.9], h * 0.019, h * 0.021, 7);
  if (flores) arranjo(o, Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, q = h * 0.05 * Math.sqrt(i); return [Math.cos(a) * q * 1.6, h * 0.06 + (10 - i) * h * 0.012, w + 0.04 + Math.sin(a) * q * 0.4] as P3; }), h * 0.05, PASCOA, 3);
}
function cesta(o: Obra): void {
  o.cor(0xc08a4c, 0.9, 'palha').torno([[0.001, 0], [0.3, 0], [0.38, 0.12], [0.42, 0.28], [0.39, 0.3], [0.001, 0.22]], 0, 0, 0, 26);
  for (const y of [0.05, 0.12, 0.19, 0.27]) o.cor(y > 0.25 ? 0xa56f36 : 0xd29d5d, 0.9, 'palha').aro(0.325 + y * 0.36, 0.03, 0, y, 0, Math.PI / 2, 0, 0, Math.PI * 2, 30);
  o.cor(0xb07a40, 0.9, 'palha').aro(0.36, 0.026, 0, 0.28, 0, 0, 0, 0, Math.PI, 26, 1, 1.35);
  const ovo = (x: number, y: number, z: number, c: number, f: number, rz: number) => o.em(x, y, z, () => { o.cor(c, 0.4).bola(0.13, 0, 0, 0, 0.86, 1.14, 0.86, 0, 0, 0, 16).cor(f, 0.45); for (const h of [-0.04, 0.045]) o.aro(0.116 - Math.abs(h) * 0.22, 0.012, 0, h, 0, Math.PI / 2, 0, 0, Math.PI * 2, 22); }, 0, 1, 0.2, rz);
  ovo(-0.18, 0.36, 0.1, 0xf7a8bd, CREME, 0.4); ovo(0.17, 0.36, 0.12, 0x8fc7e8, CREME, -0.35); ovo(0, 0.41, -0.05, 0xf6d25c, 0xffffff, 0.1); ovo(0.02, 0.35, 0.22, 0xb9dd9a, 0xffffff, -0.1);
  laco(o, 0, 0.74, 0.06, 0.13, 0xf2a7bd); arranjo(o, [[-0.33, 0.3, 0.22], [0.34, 0.3, 0.2]], 0.075, [0xffffff, 0xf6c944], 2);
}
function arvoreFlorida(o: Obra, h: number, cores: number[]): void {
  o.em(0, 0, 0, () => {
    o.cor(0x7a5236, 0.9, 'madeira').fio([[0, 0, 0], [0.04, h * 0.25, 0], [-0.03, h * 0.45, 0.02], [0.02, h * 0.62, 0]], h * 0.034, 14).barra([0, h * 0.42, 0], [-h * 0.17, h * 0.62, 0.05], h * 0.02).barra([0, h * 0.45, 0], [h * 0.18, h * 0.64, 0.02], h * 0.019);
    for (const [x, y, z, r] of [[0, 0.8, 0, 0.25], [-0.2, 0.68, 0.04, 0.18], [0.2, 0.7, 0.02, 0.19], [0.03, 0.66, 0.15, 0.17]]) {
      o.cor(cores[0], 0.9, 'pedra').varia(0.05).bola(r * h * 0.86, x * h, y * h, z * h, 1, 0.9, 1, 0, 0, 0, 14);
      for (let i = 0; i < 64; i++) { const q = 1 - (i + 0.5) / 32, s = Math.sqrt(1 - q * q), a = i * 2.4; if (Math.sin(a) * s < -0.4) continue; o.cor(cores[(i * 7) % cores.length], 0.85, 'pedra').varia(0.08).bola(r * h * o.s(0.13, 0.19), (x + Math.cos(a) * s * r * 0.86) * h, (y + q * r * 0.8) * h, (z + Math.sin(a) * s * r * 0.86) * h, 1, 0.8, 1, 0, 0, 0, 6); }
    }
  }, 0, 1, 0, 0, 0.55);
}
export const pascoa: Conjunto = {
  papel: [[0xf7d774, 0xffffff], [0xa9d8b8, 0xfff1d6], [0xf4b9c8, 0xffffff]],
  varal: (o, g, b, n, t) => { varal(o, g, b, n, FOLHA[0], (i) => { folha(o, 0, 0, 0, 0.13 * t, 2.3); folha(o, 0, 0, 0, 0.13 * t, -2.3); if (i % 2 === 0) flor(o, 0, -0.01, 0.04, 0.085 * t, PASCOA[(i / 2) % 5], i % 10 === 2 ? 0xb8742a : 0xf2b632); }); },
  parede: (o) => { o.cor(0x9a7446, 0.9, 'palha').aro(1, 0.09); coroa(o, PASCOA, 14); },
  mesa: (o) => o.em(0, 0, 0, () => cesta(o), 0, 0.68, 0, 0, 0.5),
  chao: (o) => { o.em(0, 0, 0, () => { o.cor(0x8a5a2e, 0.9, 'madeira').tubo(0.3, 0.34, 0.5, 0, 0, 0, 0, 0, 0, 20); o.em(0, 0.5, 0, () => vaso(o, 0x7fb6d6, PASCOA, 13, 1.35)); }); },
  cena: (o) => {
    o.em(0, 0, 0, () => {
      o.em(-0.62, 0, 0, () => cruz(o, 2.0));
      // o túmulo vazio, com a pedra rolada e a luz saindo
      o.em(0.72, 0, -0.1, () => {
        for (const [x, y, z, r, a, b] of [[0, 0.3, -0.35, 0.72, 1.15, 0.95], [-0.52, 0.18, -0.1, 0.42, 1, 1], [0.55, 0.2, -0.12, 0.44, 1, 1], [0, 0.82, -0.28, 0.45, 1.3, 0.62]] as const) o.cor(0xb9ab95, 0.95, 'pedra').varia(0.06).bola(r, x, y, z, a, b, 0.9, 0, 0, 0, 18);
        o.cor(0xffe9b0, 0.9, 'liso', 0.75).tubo(0.33, 0.33, 0.05, 0, 0.36, 0.33, Math.PI / 2, 0, 0, 26).cor(0xcabda6, 0.95, 'pedra').aro(0.36, 0.075, 0, 0.36, 0.34);
        o.cor(0xa99b85, 0.95, 'pedra').tubo(0.38, 0.38, 0.14, 0.62, 0.38, 0.42, Math.PI / 2, 0.25, 0, 26).cor(0xfffdf6, 0.95, 'pano').cubo(0.26, 0.05, 0.14, -0.02, 0.1, 0.4, 0, 0.1).halo(0, 0.38, 0.5, 0xffe39a, 1.7, 0, 0.5);
      }, -0.12);
      grama(o, 1.4, 34);
      arranjo(o, Array.from({ length: 16 }, (_, i) => [-1.4 + i * 0.185 + o.s(-0.06, 0.06), o.s(0.1, 0.2), 0.5 + o.s(-0.08, 0.16)] as P3), 0.08, PASCOA, 2);
    }, 0, 1, 0, 0, 0.45);
  },
  canto: (o) => { o.em(0.25, 0, 0, () => arvoreFlorida(o, 2.7, [0xf7b6c8, 0xfcd3dd, 0xf49db5, 0xffe9ee])); arranjo(o, [[-0.4, 0.14, 0.4], [0.3, 0.12, 0.5], [0.05, 0.16, 0.56], [-0.15, 0.1, 0.62]], 0.1, PASCOA, 3); },
  praca: (o) => { cruz(o, 2.1); arranjo(o, Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283; return [Math.cos(a) * 0.66, 0.1, Math.sin(a) * 0.66] as P3; }), 0.1, PASCOA, 3); },
  igreja: (o) => { for (const x of [-0.92, 0.92]) o.em(x, 0, -2.2, () => { o.cor(0x8a5a2e, 0.85, 'madeira').tubo(0.17, 0.22, 1.2); o.em(0, 1.2, 0, () => vaso(o, 0xfff4dc, [0xffffff, 0xffffff, 0xf6c944], 13, 0.9)); }); },
};
export function coroaLirios(o: Obra): void {
  const n = 11;
  for (let i = 0; i < 34; i++) { const a = 0.24 + (i / 33) * 2.66; folha(o, Math.cos(a) * 0.5, -0.44 + Math.sin(a) * 0.455, 0.08 + o.s(-0.02, 0.05), 0.1, a - Math.PI / 2 + o.s(-1.1, 1.1), o.s(-0.6, 0.6)); }
  for (let i = 0; i < n; i++) { const a = 0.36 + (i / (n - 1)) * 2.42, g = 0.085 + 0.032 * Math.sin(((i + 0.5) / n) * Math.PI); flor(o, Math.cos(a) * 0.52, -0.44 + Math.sin(a) * 0.475, 0.16, g, [0xffffff, 0xf7a8bd, 0xf6c944][i % 3], i % 3 === 2 ? 0xb8742a : 0xf2b632, 6, -0.2, 0); }
}

/* ---------- Dia das Mães: corações, rosas e café da manhã ---------- */
const ROSAS = [0xe8638a, 0xf7a8bd, 0xfff0ea, 0xd9476f];
export const maes: Conjunto = {
  papel: [[0xf08aa4, 0xffffff], [0xfff1e6, 0xd9486a], [0xc9486a, 0xffd9e0]],
  varal: (o, g, b, n, t) => varal(o, g, b, n, 0xb98a6a, (i) => { o.barra([0, 0, 0], [0, -0.04 * t, 0], 0.005, 0.005, 4); coracaozinho(o, 0, -0.12 * t, 0, 0.075 * t, ROSAS[i % 3]); }),
  parede: (o) => coroa(o, ROSAS, 15, noCoracao, 'rosa'),
  mesa: (o) => { bolo(o, 0xf9c5cf, 0xfff3ea, () => { coracaozinho(o, 0, 0.82, 0, 0.16, 0xd9476f); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; rosa(o, Math.cos(a) * 0.33, 0.65, Math.sin(a) * 0.33, 0.07, ROSAS[i % 2]); } }, 0.66); },
  chao: (o) => { o.cor(0xfff0ea, 0.7, 'madeira').tubo(0.26, 0.3, 0.52, 0, 0, 0, 0, 0, 0, 22); o.em(0, 0.52, 0, () => { vaso(o, 0xf7b9c6, ROSAS, 15, 1.4, 'rosa'); laco(o, 0, 0.5, 0.34, 0.18, 0xfff0ea); }); },
  cena: (o) => {
    // arco de rosas com o banquinho para as duas
    o.em(0, 0, 0, () => {
      const pts: P3[] = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI; return [Math.cos(a) * 1.02, 0.78 + Math.sin(a) * 1.16, 0]; });
      o.cor(0xfff6ee, 0.7, 'madeira'); for (const z of [-0.14, 0.14]) o.fio(pts.map(([x, y]) => [x, y, z] as P3), 0.035, 40).barra([-1.02, 0, z], [-1.02, 0.78, z], 0.035).barra([1.02, 0, z], [1.02, 0.78, z], 0.035);
      const l: P3[] = []; for (let i = 0; i < 30; i++) { const a = -0.45 + (i / 29) * (Math.PI + 0.9); l.push([Math.cos(a) * 1.04, a < 0 || a > Math.PI ? 0.78 - Math.min(0.7, Math.abs(a < 0 ? a : a - Math.PI) * 1.5) : 0.78 + Math.sin(a) * 1.17, 0.18 + o.s(-0.05, 0.05)]); if (a < 0 || a > Math.PI) l[i][0] = Math.sign(l[i][0]) * 1.04; }
      arranjo(o, l, 0.13, ROSAS, 3, 'rosa');
      o.cor(0xfff6ee, 0.75, 'madeira'); for (const y of [0.42, 0.52]) o.cubo(1.1, 0.06, 0.13, 0, y === 0.42 ? 0.4 : 0.4, y === 0.42 ? 0.08 : -0.08); for (const y of [0.56, 0.72]) o.cubo(1.1, 0.1, 0.05, 0, y, -0.2, -0.12); for (const x of [-0.46, 0.46]) o.cubo(0.07, 0.42, 0.34, x, 0, 0).cubo(0.07, 0.85, 0.06, x, 0, -0.2, -0.05);
      coracaozinho(o, -0.17, 0.62, 0.02, 0.15, 0xd9476f, -0.15); coracaozinho(o, 0.2, 0.58, 0.04, 0.11, 0xf7a8bd, -0.15);
    }, 0, 1, 0, 0, 0.4);
    grama(o, 1.3, 26);
  },
  canto: (o) => o.em(0.2, 0, 0, () => arvoreFlorida(o, 2.6, [0xf08aa8, 0xf7b6c8, 0xe8638a, 0xffdbe4])),
  praca: (o) => { o.cor(0xfff6ee, 0.75, 'pedra').tubo(0.4, 0.48, 0.3, 0, 0, 0, 0, 0, 0, 28).cor(FOLHA[2], 0.9).tubo(0.07, 0.09, 0.5, 0, 0.3, 0); o.em(0, 1.45, 0, () => { o.cor(FOLHA[2], 0.95, 'pedra').forma(coracao(), 0.3, 0, 0, -0.05, 0, 0, 0, 0.86, 0.12); const l: P3[] = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 + r * 6; i++) { const [x, y] = noCoracao((i / (6 + r * 6)) * 6.283 + r); l.push([x * (0.2 + r * 0.26), y * (0.2 + r * 0.26), 0.16]); } arranjo(o, l, 0.125, ROSAS, 1, 'rosa'); }, 0, 0.9); arranjo(o, Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283; return [Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62] as P3; }), 0.1, ROSAS, 2, 'rosa'); },
};
export function tiaraCoracoes(o: Obra): void {
  const p = (a: number, r = 0.5): P3 => [Math.cos(a) * r, -0.44 + Math.sin(a) * r * 0.9, 0.1];
  o.cor(0xf7a8bd, 0.5, 'pano').fio(Array.from({ length: 13 }, (_, i) => p(0.2 + (i / 12) * 2.74)), 0.032, 40);
  for (const l of [-1, 1]) o.cor(0xf5dfe4, 0.5).fio([[l * 0.17, 0.0, 0.1], [l * 0.2, 0.12, 0.1], [l * 0.24, 0.2, 0.11]], 0.012, 10).em(0, 0, 0, () => coracaozinho(o, l * 0.255, 0.3, 0.11, 0.115, 0xe0557c, 0, 0, -l * 0.2));
  arranjo(o, [p(1.9, 0.52), p(1.571, 0.53), p(1.24, 0.52)].map(([x, y, z]) => [x, y, z + 0.05] as P3), 0.07, [0xfff0ea, 0xe8638a, 0xfff0ea], 2, 'rosa');
}

/* ---------- São João: bandeirinhas, fogueira, balão de papel e milho ---------- */
const JUNHO = [0xe0503f, 0xf3b733, 0x3f8fd0, 0x55a854, 0xf08a3a, 0xc05a9e];
export function fogueira(o: Obra, t: number): void {
  o.em(0, 0, 0, () => {
    o.em(0, 0, 0, () => {
      for (let c = 0; c < 4; c++) for (const l of [-1, 1]) { const y = 0.09 + c * 0.17, q = 0.4 - c * 0.055; if (c % 2) o.cor(0x7d4d2a, 0.9, 'madeira').varia(0.1).barra([-q - 0.1, y, l * q * 0.8], [q + 0.1, y, l * q * 0.8], 0.078, 0.072, 10); else o.cor(0x8d5a33, 0.9, 'madeira').varia(0.1).barra([l * q * 0.8, y, -q - 0.1], [l * q * 0.8, y, q + 0.1], 0.078, 0.072, 10); }
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; o.cor(0x9b948c, 0.95, 'pedra').varia(0.12).bola(0.11, Math.cos(a) * 0.72, 0.05, Math.sin(a) * 0.72, 1.1, 0.8, 1, 0, a, 0, 9); }
    }, 0, 1, 0, 0, 0.6);
    o.aquece(0, 0.45, 0, 0.95, 0.75);
    const chama = (x: number, z: number, r: number, h: number, cor: number, luz: number) => o.cor(cor, 0.6, 'liso', luz, 0, 1.3).torno([[0.001, 0], [r * 0.7, h * 0.06], [r, h * 0.24], [r * 0.82, h * 0.45], [r * 0.4, h * 0.72], [r * 0.12, h * 0.92], [0.001, h]], x, 0.22, z, 14);
    chama(0, 0, 0.34, 1.35, 0xf0661f, 0.85); chama(-0.2, 0.06, 0.2, 0.86, 0xf27a24, 0.85); chama(0.21, 0.05, 0.2, 0.94, 0xf27a24, 0.85); chama(0.03, 0.2, 0.22, 0.86, 0xffb02e, 1); chama(-0.08, 0.27, 0.13, 0.55, 0xffd968, 1.1);
    o.halo(0, 0.75, 0.3, 0xff9a3a, 3.6, 0.21, 0.5).halo(0, 0.55, 0.35, 0xffd27a, 1.7, 0.33, 0.45);
  }, 0, t);
}
function milho(o: Obra, x: number, y: number, z: number, t: number, rz = 0, ry = 0): void {
  o.em(x, y, z, () => {
    o.cor(0xf5c33a, 0.5, 'pedra').capsula(0.13, 0.46, 0, 0.36, 0, 0, 0, 0, 1, 1, 1);
    for (let f = 0; f < 8; f++) for (let i = 0; i < 9; i++) { const a = (f / 8) * 6.283, k = 0.13 * Math.sqrt(1 - ((i - 3) / 7) ** 2); o.cor(0xf8cf52, 0.45).varia(0.07).bola(0.038, Math.cos(a) * k, 0.12 + i * 0.062, Math.sin(a) * k, 1.1, 0.8, 1.1, 0, 0, 0, 6); }
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.6; o.cor(i % 2 ? 0x7fb04a : 0x95c25c, 0.85, 'palha').em(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07, () => o.bola(0.5, 0, 0.42, 0, 0.36, 1, 0.1, 0, 0, 0, 8), -a + Math.PI / 2, 0.62, 0.42); }
  }, ry, t, 0, rz);
}
function balaoPapel(o: Obra, t: number, cores: number[], luz = 0.55): void {
  o.em(0, 0, 0, () => {
    const g = new THREE.LatheGeometry([[0.13, -0.62], [0.42, -0.2], [0.5, 0.12], [0.36, 0.46], [0.001, 0.66]].map(([a, b]) => new THREE.Vector2(a, b)), 8).toNonIndexed(); g.computeVertexNormals();
    // cada gomo de uma cor
    const p = g.attributes.position, n: number[][] = cores.map(() => []);
    for (let i = 0; i < p.count; i += 3) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2); const s = Math.floor(((Math.atan2(z, x) + Math.PI) / 6.2832) * 8) % cores.length; for (let k = 0; k < 3; k++) n[s].push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); }
    n.forEach((v, i) => { if (!v.length) return; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.computeVertexNormals(); o.cor(cores[i], 0.9, 'pano', luz, 0, 0.35).geo(q, new THREE.Matrix4()); });
    o.cor(0x8a5a2e, 0.8).aro(0.13, 0.016, 0, -0.62, 0, Math.PI / 2).halo(0, -0.12, 0.35, 0xffb85a, 1.9, 0, 0.32);
  }, 0.2, t);
}
const feno = (o: Obra, x: number, y: number, z: number, ry: number, t = 1) => o.em(x, y, z, () => { o.cor(0xe0b65c, 1, 'palha').cubo(0.72, 0.42, 0.44, 0, 0, 0, 0, 0, 0, 0.06); for (const l of [-0.2, 0.2]) o.cor(0xa8713a, 0.9).cubo(0.03, 0.435, 0.455, l, -0.006, 0, 0, 0, 0, 0.01); for (let i = 0; i < 22; i++) o.cor(o.um([0xefcb7d, 0xd9ac57]), 1, 'palha').em(o.s(-0.36, 0.36), o.s(0.02, 0.43), o.s(-0.1, 0.24), () => o.tubo(0.009, 0.006, 0.16, 0, 0, 0, 0, 0, 0, 3), o.s(0, 6), 1, o.s(0.6, 1.8)); }, ry, t);
export const saoJoao: Conjunto = {
  papel: [[0xd9483b, 0xf6c23c], [0x3f7fc0, 0xfff1d6], [0xf0a63c, 0xd9483b]],
  varal: (o, g, b, n, t) => varal(o, g, b, Math.round(n * 1.25), 0xe8dcc0, (i) => bandeirinha(o, JUNHO[i % 6], 0.15 * t)),
  parede: (o) => { o.cor(0xd9a857, 0.95, 'palha').tubo(0.92, 0.92, 0.06, 0, 0, -0.03, Math.PI / 2, 0, 0, 32).cor(0xb97a3c, 0.9, 'madeira').aro(0.95, 0.1); milho(o, -0.2, -0.55, 0.16, 1.25, 0.28); milho(o, 0.24, -0.55, 0.12, 1.25, -0.3); laco(o, 0, -0.42, 0.42, 0.42, 0xe0503f); for (const [x, c] of [[-0.62, 0], [0, 1], [0.62, 2]]) flor(o, x, x ? 0.42 : 0.66, 0.1, 0.24, JUNHO[c], 0xf6d25c, 8); },
  mesa: (o) => { o.em(0, 0, 0, () => { o.cor(0xc77f45, 0.7).torno([[0.001, 0], [0.42, 0], [0.5, 0.07], [0.48, 0.08], [0.001, 0.04]], 0, 0, 0, 28); milho(o, -0.3, 0.13, 0.1, 0.85, -1.35, 0.3); milho(o, -0.3, 0.17, -0.14, 0.85, -1.3, -0.15); milho(o, -0.28, 0.32, 0, 0.8, -1.32, 0.1);
    o.em(0.52, 0, 0.12, () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; o.cor(i % 2 ? 0xe0503f : CREME, 0.7).barra([Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14], [Math.cos(a) * 0.19, 0.36, Math.sin(a) * 0.19], 0.05, 0.062, 6); } for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 0.2 * Math.sqrt(i / 40); o.cor(i % 4 ? 0xfff6dc : 0xf9e3a4, 0.85, 'pedra').bola(0.05, Math.cos(a) * q, 0.4 + (1 - i / 40) * 0.1 + o.s(-0.02, 0.02), Math.sin(a) * q, 1, 0.85, 1, 0, 0, 0, 6); } }); }, 0, 0.72, 0, 0, 0.5); },
  chao: (o) => { feno(o, 0, 0, 0, 0.12, 1.25); feno(o, 0.06, 0.52, -0.02, -0.18, 1); milho(o, -0.25, 0.94, 0.05, 0.8, 0.15); milho(o, 0.05, 0.94, 0.05, 0.9, -0.1); milho(o, 0.32, 0.94, 0.05, 0.75, -0.3); o.em(0, 2.1, 0.1, () => balaoPapel(o, 0.5, [0xe0503f, 0xf6d25c, 0x3f8fd0, 0xfff0d0], 0.35)); },
  cena: (o) => {
    fogueira(o, 1.18); feno(o, -1.25, 0, 0.1, 0.35, 1.05); feno(o, 1.25, 0, 0.1, -0.35, 1.05); feno(o, 1.2, 0.44, 0.06, -0.2, 0.8);
    // balões de papel presos no céu, com luz dentro
    for (const [x, y, z, t] of [[-1.7, 2.5, -1.5, 0.62], [1.55, 2.95, -2, 0.55], [-0.15, 3.0, -3.2, 0.5]]) o.em(x, y, z, () => balaoPapel(o, t * 1.25, x < 0 && x > -1 ? [0xf6d25c, 0xe0503f] : x < 0 ? [0xe0503f, 0xfff0d0, 0x3f8fd0, 0xf6d25c] : [0x55a854, 0xf6d25c, 0xc05a9e, 0xfff0d0]));
  },
  canto: (o) => {
    // barraquinha do milho
    o.em(0, 0, 0, () => {
      o.cor(TABUA, 0.9, 'madeira'); for (const x of [-0.72, 0.72]) for (const z of [-0.35, 0.35]) o.barra([x, 0, z], [x, 1.9, z], 0.045);
      for (let i = 0; i < 6; i++) o.cor(0xa9713f, 0.9, 'madeira').varia(0.12).cubo(0.25, 0.8, 0.05, -0.63 + i * 0.252, 0, 0.36, 0, 0, 0, 0.012); o.cor(0xc48b52, 0.8, 'madeira').cubo(1.66, 0.07, 0.5, 0, 0.8, 0.28);
      for (let i = 0; i < 9; i++) o.cor(i % 2 ? CREME : 0xe0503f, 0.95, 'pano').cubo(0.205, 0.03, 1.15, -0.82 + i * 0.205, 1.93, 0.1, 0.32, 0, 0, 0.01).bola(0.1025, -0.82 + i * 0.205, 1.755, 0.66, 1, 1, 0.25, 0, 0, 0, 10);
      milho(o, -0.45, 0.87, 0.3, 0.7, 0.1); milho(o, -0.2, 0.87, 0.32, 0.75, -0.08); milho(o, 0.05, 0.87, 0.3, 0.7, 0.05);
    }, 0, 1.12, 0, 0, 0.45);
    varal(o, [[-0.8, 1.85, 0.72], [0.8, 1.85, 0.72]], 0.1, 7, 0xe8dcc0, (i) => bandeirinha(o, JUNHO[(i + 1) % 6], 0.17));
  },
  praca: (o) => { o.em(0, 0, 0.3, () => fogueira(o, 0.72)); o.cor(CREME, 0.8, 'madeira').barra([0, 0, -0.35], [0, 2.5, -0.35], 0.05, 0.04); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; o.cor(JUNHO[i], 0.9, 'pano', 0.05).fio([[0, 2.45, -0.35], [Math.cos(a) * 0.4, 1.6, -0.35 + Math.sin(a) * 0.35], [Math.cos(a) * 0.85, 0.95, -0.35 + Math.sin(a) * 0.65]], 0.026, 14); } estrelinha(o, 0, 2.62, -0.35, 0.16, 0xffd45c, 0.7); },
};
export function chapeuPalha(o: Obra): void {
  o.em(0, -0.1, 0, () => {
    o.cor(0xe6bb62, 0.95, 'palha').torno([[0.001, 0.3], [0.13, 0.3], [0.235, 0.25], [0.275, 0.12], [0.285, 0.02], [0.44, 0.0], [0.6, 0.05], [0.59, 0.03], [0.43, -0.03], [0.27, -0.02]], 0, 0, 0, 44);
    for (const r of [0.34, 0.41, 0.48, 0.55]) o.cor(0xd4a448, 0.95, 'palha').aro(r, 0.007, 0, 0.01 + Math.max(0, r - 0.44) * 0.3, 0, Math.PI / 2, 0, 0, Math.PI * 2, 40);
    for (let i = 0; i < 74; i++) { const a = (i / 74) * 6.283 + o.s(-0.03, 0.03), h = o.s(0.05, 0.11); o.cor(o.um([0xf0cc7c, 0xd9ac57, 0xe6bb62]), 1, 'palha').barra([Math.cos(a) * 0.585, 0.045, Math.sin(a) * 0.585], [Math.cos(a + o.s(-0.05, 0.05)) * (0.6 + h), 0.05 + o.s(-0.03, 0.03), Math.sin(a) * (0.6 + h)], 0.0075, 0.004, 3); }
    o.cor(0xd2453a, 0.9, 'pano').tubo(0.28, 0.292, 0.075, 0, 0.022, 0, 0, 0, 0, 40);
    for (let i = 0; i < 11; i++) { const a = -0.25 + (i / 10) * 3.64; o.em(Math.cos(a) * 0.296, 0.1, Math.sin(a) * 0.296, () => bandeirinha(o, JUNHO[(i + 1) % 6], 0.085), Math.PI / 2 - a); }
    flor(o, 0.2, 0.1, 0.24, 0.085, 0xf6c944, 0x8a4a22, 8, 0, 0.6);
  }, 0, 1, -0.1, 0.04);
}

/* ---------- Dia dos Pais: acampamento, gravatas e troféu ---------- */
const PAIS = [0x3f78b8, 0xe39a3c, 0x4f9a8c, 0xc9503f, 0x6a5fa8];
function gravata(o: Obra, cor: number, t: number): void {
  const s = new THREE.Shape(); ([[-0.2, 0], [0.2, 0], [0.13, -0.3], [0.34, -1.35], [0, -1.7], [-0.34, -1.35], [-0.13, -0.3]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  o.em(0, 0, 0, () => { o.cor(cor, 0.85, 'pano', 0.04, 0, 0.3).forma(s, 0.08, 0, 0, 0, 0, 0, 0, 1, 0.03).cor(CREME, 0.85, 'pano', 0.04, 0, 0.3); for (const y of [-0.62, -0.95, -1.28]) o.cubo(0.24 + (-y - 0.4) * 0.3, 0.09, 0.15, 0, y, 0, 0, 0, 0.42, 0.01); }, 0, t);
}
function trofeu(o: Obra, t: number): void {
  o.em(0, 0, 0, () => {
    o.cor(0x6b3f22, 0.6, 'madeira').cubo(0.5, 0.2, 0.42, 0, 0, 0, 0, 0, 0, 0.03).cor(0xf4c247, 0.22).torno([[0.17, 0.2], [0.13, 0.26], [0.06, 0.34], [0.06, 0.44], [0.13, 0.5], [0.27, 0.66], [0.33, 0.92], [0.34, 1.08], [0.3, 1.08], [0.25, 0.8], [0.001, 0.62]], 0, 0, 0, 28);
    for (const l of [-1, 1]) o.aro(0.17, 0.034, l * 0.36, 0.86, 0, 0, 0, 0, Math.PI * 2, 20, 0.85, 1);
    coracaozinho(o, 0, 0.86, 0.31, 0.12, 0xc9503f, -0.12);
  }, 0, t, 0, 0, 0.4);
}
function barraca(o: Obra): void {
  const t = new THREE.Shape(); ([[-0.95, 0], [0.95, 0], [0, 1.45]] as const).forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath();
  const f = new THREE.Path(); ([[-0.36, 0.02], [0, 1.12], [0.36, 0.02]] as const).forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); f.closePath(); t.holes.push(f);
  o.cor(0xe39a3c, 0.9, 'pano').forma(t, 0.04, 0, 0, 0.6, 0, 0, 0, 1, 0.01);
  for (const l of [-1, 1]) for (let i = 0; i < 3; i++) o.cor(i === 1 ? CREME : 0xd9822f, 0.9, 'pano').em(l * 0.475, 0.725, -0.38 + i * 0.41, () => o.cubo(0.05, 1.74, 0.41, 0, -0.87, 0, 0, 0, 0, 0.012), 0, 1, 0, l * 0.58);
  o.cor(0x5a3318, 0.95, 'pano').cubo(1.6, 0.03, 1.1, 0, 0.0, 0.05).cor(0x6f9fd0, 0.95, 'pano').cubo(0.5, 0.12, 0.8, 0, 0.03, 0.1, 0, 0, 0, 0.05).cor(0xffdca0, 0.8, 'liso', 0.45).cubo(1.0, 0.9, 0.03, 0, 0.02, -0.5, 0, 0, 0, 0.01);
  o.cor(TABUA, 0.9, 'madeira').barra([0, 1.4, -0.68], [0, 1.52, 0.72], 0.035); for (const l of [-1, 1]) o.cor(0xefe2c8, 0.8).barra([l * 0.95, 0.03, 0.62], [l * 1.25, 0, 0.85], 0.012, 0.012, 5);
  o.halo(0, 0.55, 0.4, 0xffcf7a, 1.3, 0, 0.35);
}
/** Pódio de madeira do melhor papai. */
const podio = (o: Obra) => o.em(0, 0, 0, () => { o.cor(0x3f78b8, 0.75).cubo(0.86, 0.12, 0.7, 0, 0, 0, 0, 0, 0, 0.03).cor(0xc08a55, 0.8, 'madeira').cubo(0.7, 0.72, 0.56, 0, 0.12, 0, 0, 0, 0, 0.03).cor(0x3f78b8, 0.75).cubo(0.8, 0.1, 0.64, 0, 0.82, 0, 0, 0, 0, 0.03).cor(CREME, 0.6).tubo(0.23, 0.23, 0.04, 0, 0.47, 0.27, Math.PI / 2, 0, 0, 28); coracaozinho(o, 0, 0.47, 0.32, 0.14, 0xe39a3c); }, 0, 1, 0, 0, 0.4);
export const pais: Conjunto = {
  papel: [[0x3f78b8, CREME], [0xe39a3c, 0x3f78b8], [0x4f9a8c, CREME]],
  varal: (o, g, b, n, t) => varal(o, g, b, n, 0x8a6a48, (i) => (i % 2 ? gravata(o, PAIS[((i - 1) / 2) % 5], 0.125 * t) : bandeirinha(o, [CREME, 0x8fbde6, 0xf3c777][(i / 2) % 3], 0.13 * t, false))),
  parede: (o) => { o.cor(0x8a5a2e, 0.85, 'madeira').tubo(0.95, 0.95, 0.1, 0, 0, -0.05, Math.PI / 2, 0, 0, 32).cor(CREME, 0.8).tubo(0.78, 0.78, 0.12, 0, 0, -0.04, Math.PI / 2, 0, 0, 32); o.em(0, 0.06, 0.12, () => { for (const [x, c, q] of [[-0.3, 0x3f78b8, 0.46], [0.36, 0xe39a3c, 0.3]] as const) coracaozinho(o, x, q > 0.4 ? 0.02 : -0.16, 0, q, c); }); laco(o, 0, 1.02, 0.08, 0.36, 0x3f78b8); },
  mesa: (o) => { trofeu(o, 0.52); o.em(0.42, 0, 0.14, () => { o.cor(0x3f78b8, 0.4).torno([[0.001, 0], [0.13, 0], [0.14, 0.02], [0.14, 0.27], [0.12, 0.27], [0.12, 0.05], [0.001, 0.04]], 0, 0, 0, 24).aro(0.075, 0.02, 0.16, 0.14, 0, 0, 0, 0, Math.PI * 2, 16).cor(0x5a3018, 0.4).tubo(0.12, 0.12, 0.01, 0, 0.22, 0); coracaozinho(o, 0, 0.13, 0.13, 0.055, CREME); }, -0.3); },
  chao: (o) => { podio(o); o.em(0, 0.92, 0, () => trofeu(o, 0.94)); },
  cena: (o) => {
    o.em(-0.55, 0, 0, () => barraca(o), 0.22, 1.08, 0, 0, 0.4); o.em(1.05, 0, 0.35, () => fogueira(o, 0.52));
    o.em(1.05, 0, -0.3, () => { o.cor(0x9b6a3e, 0.9, 'madeira').barra([-0.55, 0.22, 0], [0.55, 0.22, 0], 0.15, 0.14, 14).cor(0xe5c493, 0.9).tubo(0.13, 0.13, 0.02, 0.56, 0.22, 0, 0, 0, -Math.PI / 2, 14); o.cor(0x7a4c2a, 0.8, 'madeira').barra([0.45, 0.1, 0.05], [0.72, 1.7, -0.1], 0.018, 0.008).cor(0xffffff, 0.6).barra([0.72, 1.7, -0.1], [1.0, 0.5, 0.1], 0.004, 0.004, 3); });
    grama(o, 1.5, 24);
  },
  canto: (o) => {
    // pipa presa num mourão
    o.cor(TABUA, 0.9, 'madeira').barra([0, 0, 0], [0, 0.9, 0], 0.07, 0.06).fio([[0, 0.8, 0], [-0.14, 1.3, 0.1], [-0.1, 1.9, 0.12]], 0.008, 10);
    o.em(-0.08, 2.35, 0.1, () => { const q = new THREE.Shape(); ([[0, 0.95], [0.66, 0.15], [0, -0.95], [-0.66, 0.15]] as const).forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); o.cor(0xc9503f, 0.9, 'pano', 0.05).forma(q, 0.03, 0, 0, 0, 0, 0, 0, 1, 0.01).cor(0xf3c04a, 0.9, 'pano', 0.05).forma(q, 0.05, 0, 0.02, 0, 0, 0, 0, 0.6, 0.01).cor(0x3f78b8, 0.9, 'pano', 0.05).forma(q, 0.07, 0, 0.03, 0, 0, 0, 0, 0.28, 0.01); const l: P3[] = [[0, -0.95, 0], [0.2, -1.3, 0.05], [-0.05, -1.65, 0.05], [0.2, -2.0, 0.1]]; o.cor(CREME, 0.8).fio(l, 0.012, 20); l.slice(1).forEach(([x, y, z], i) => laco(o, x, y, z, 0.13, PAIS[i], 0, 0, 0.6)); }, 0.1, 0.72, 0, -0.3);
  },
  praca: (o) => { o.cor(0xefe2c8, 0.8, 'pedra').tubo(0.46, 0.54, 0.3, 0, 0, 0, 0, 0, 0, 28); o.em(0, 0.3, 0, () => trofeu(o, 1.75)); o.halo(0, 1.6, 0.6, 0xffe2a0, 2, 0, 0.25); },
};
/** Boina xadrez, igual à do papai. */
export function boina(o: Obra): void {
  o.em(0, -0.09, 0.02, () => {
    const g = new THREE.SphereGeometry(0.4, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), m = new THREE.Matrix4().makeScale(1.02, 0.56, 1.06);
    o.cor(0x55749c, 0.95, 'pano').geo(g, m).cor(0x3f5a80, 0.95, 'pano').torno([[0.405, 0.03], [0.42, 0], [0.4, -0.045], [0.33, -0.05]], 0, 0, 0, 40);
    // listras do xadrez correndo pelo pano
    for (const [q, c, e] of [[-0.24, 0xe8d9b8, 0.009], [-0.08, 0xc9713f, 0.012], [0.08, 0xe8d9b8, 0.009], [0.24, 0xc9713f, 0.012]] as const) { const arco = (f: (a: number, b: number) => P3) => o.cor(c, 0.95, 'pano').fio(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI, k = Math.sqrt(0.4 * 0.4 - q * q); return f(Math.cos(a) * k, Math.sin(a) * k); }), e, 28); arco((a, b) => [q * 1.02, b * 0.56 + 0.002, a * 1.06]); arco((a, b) => [a * 1.02, b * 0.56 + 0.002, q * 1.06]); }
    o.cor(0x55749c, 0.9, 'pano').bola(0.04, 0, 0.23, 0, 1, 0.6, 1);
    o.cor(0x3f5a80, 0.9, 'pano').em(0, -0.02, 0.33, () => o.bola(0.31, 0, 0, 0, 1, 0.13, 0.72, 0, 0, 0, 24), 0, 1, 0.24);
  }, 0, 1, -0.06, -0.05);
}

/* ---------- Dia das Crianças: castelinho, blocos, balões e cata-vento ---------- */
const FESTA = [0xe8574a, 0xf6c23c, 0x4aa3df, 0x63b765, 0xf0884a, 0xa877cf];
function catavento(o: Obra, t: number): void {
  o.em(0, 0, 0, () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.12, 0.72); s.quadraticCurveTo(0.62, 0.92, 0.72, 0.5); s.closePath(); o.cor(FESTA[i % 6], 0.6, 'liso', 0.04).forma(s, 0.03, 0, 0, i % 2 ? 0.05 : 0.09, 0, 0, a, 1.15, 0.012, 8); } o.cor(CREME, 0.4).bola(0.15, 0, 0, 0.14, 1, 1, 0.7); }, 0, t);
}
function blocos(o: Obra): void {
  const b = (x: number, y: number, z: number, t: number, c: number, ry: number, f: number) => o.em(x, y, z, () => { o.cor(c, 0.7, 'madeira').cubo(1, 1, 1, 0, 0, 0, 0, 0, 0, 0.09); for (const q of [0, Math.PI / 2, -Math.PI / 2]) o.em(0, 0.5, 0, () => { o.cor(CREME, 0.7).cubo(0.74, 0.74, 0.03, 0, -0.37, 0.5, 0, 0, 0, 0.05); if (f === 0) estrelinha(o, 0, 0, 0.53, 0.25, c); else if (f === 1) coracaozinho(o, 0, 0, 0.53, 0.2, c); else o.cor(c, 0.6).tubo(0.23, 0.23, 0.08, 0, 0, 0.5, Math.PI / 2, 0, 0, 20); }, q); }, ry, t);
  b(-0.24, 0, 0, 0.42, FESTA[2], 0.25, 0); b(0.24, 0, 0.05, 0.42, FESTA[0], -0.2, 1); b(0, 0.42, 0.02, 0.4, FESTA[1], 0.1, 2);
}
export function balaoCesto(o: Obra, t: number, cores = FESTA): void {
  o.em(0, 0, 0, () => {
    const g = new THREE.LatheGeometry([[0.17, 0.62], [0.32, 0.86], [0.62, 1.28], [0.7, 1.62], [0.62, 1.98], [0.36, 2.26], [0.001, 2.36]].map(([a, b]) => new THREE.Vector2(a, b)), 48).toNonIndexed();
    const p = g.attributes.position, q = g.attributes.normal, n: [number[], number[]][] = FESTA.map(() => [[], []]);
    for (let i = 0; i < p.count; i += 3) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2); const s = Math.floor(((Math.atan2(z, x) + Math.PI) / 6.2832) * 12) % 6; for (let k = 0; k < 3; k++) { n[s][0].push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); n[s][1].push(q.getX(i + k), q.getY(i + k), q.getZ(i + k)); } }
    n.forEach(([v, w], i) => { const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(w, 3)); o.cor(cores[i], 0.6, 'liso', 0.05).geo(h, new THREE.Matrix4()); });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o.cor(0xefe2c8, 0.8).barra([x * 0.15, 0.3, z * 0.15], [x * 0.13, 0.68, z * 0.13], 0.01, 0.01, 4);
    o.cor(0xb97f45, 0.9, 'palha').cubo(0.4, 0.32, 0.4, 0, 0, 0, 0, 0, 0, 0.05).cor(0x8a5a2e, 0.9, 'palha').cubo(0.45, 0.06, 0.45, 0, 0.29, 0, 0, 0, 0, 0.03);
  }, 0.13, t, 0, 0, 0.35);
}
export const criancas: Conjunto = {
  papel: [[0x4aa3df, 0xf6c23c], [0xe8574a, 0xffffff], [0xa877cf, 0xf6c23c]],
  varal: (o, g, b, n, t) => varal(o, g, b, Math.round(n * 1.1), 0xfff0d0, (i) => (i % 5 === 4 ? balao(o, 0, -0.12 * t, 0, 0.085 * t, FESTA[i % 6], [0, 0, 0]) : bandeirinha(o, FESTA[(i * 5) % 6], 0.15 * t, false))),
  parede: (o) => catavento(o, 1),
  mesa: (o) => o.em(0, 0, 0, () => blocos(o), 0, 0.62, 0, 0, 0.4),
  chao: (o) => { baloes(o, FESTA, 8, 1.05); o.em(0, 0, 0, () => blocos(o), 0.2, 1, 0, 0, 0.4); },
  cena: (o) => {
    // castelinho com escorregador
    o.em(0, 0, 0, () => {
      const torre = (x: number, h: number, r: number, c: number, teto: number) => { o.cor(c, 0.75).tubo(r, r * 1.04, h, x, 0, -0.1, 0, 0, 0, 24).cor(CREME, 0.7).aro(r * 1.02, 0.035, x, h, -0.1, Math.PI / 2, 0, 0, Math.PI * 2, 24).cor(teto, 0.7).torno([[r * 1.22, 0], [r * 0.6, 0.38], [0.001, 0.85]], x, h, -0.1, 24).cor(OURO, 0.3).bola(0.05, x, h + 0.88, -0.1); o.cor(0x5a3b2a, 0.8).bola(0.13, x, h * 0.72, r - 0.12, 0.8, 1.15, 0.25, 0, 0, 0, 14).cor(CREME, 0.7).aro(0.13, 0.025, x, h * 0.72, r - 0.09, 0, 0, 0, Math.PI * 2, 18, 0.8, 1.15); };
      torre(-0.85, 1.35, 0.33, 0x7fc4ea, FESTA[0]); torre(0.3, 1.05, 0.29, 0xf9d77a, FESTA[2]);
      o.cor(0xfbeed2, 0.8).cubo(0.9, 0.85, 0.42, -0.28, 0, -0.1, 0, 0, 0, 0.04); for (let i = 0; i < 4; i++) o.cubo(0.15, 0.15, 0.42, -0.61 + i * 0.22, 0.83, -0.1, 0, 0, 0, 0.03);
      o.cor(0x9a6638, 0.85, 'madeira').tubo(0.21, 0.21, 0.05, -0.28, 0.36, 0.1, Math.PI / 2, 0, 0, 22).cubo(0.42, 0.37, 0.05, -0.28, 0, 0.125, 0, 0, 0, 0.01).cor(FESTA[1], 0.5).aro(0.22, 0.032, -0.28, 0.37, 0.14, 0, 0, 0, Math.PI, 20);
      // escorregador
      const e: P3[] = [[0.5, 0.98, 0], [0.75, 0.9, 0.06], [1.05, 0.52, 0.14], [1.3, 0.16, 0.2], [1.62, 0.08, 0.24]]; for (const [d, r, c] of [[0, 0.085, 0xf0884a], [0.09, 0.05, 0xf6a56c], [-0.09, 0.05, 0xf6a56c]] as const) o.cor(c, 0.35).fio(e.map(([x, y, z]) => [x, y + (d ? 0.05 : 0), z + d * 1.6] as P3), r, 30); o.cor(FESTA[0], 0.5).barra([1.05, 0, 0.14], [1.05, 0.5, 0.14], 0.03);
      o.cor(FESTA[3], 0.9, 'pano', 0.05, 0, 0.6); o.em(-0.85, 2.3, -0.1, () => o.barra([0, -0.1, 0], [0, 0.3, 0], 0.012).em(0.02, 0.28, 0, () => bandeirinha(o, FESTA[3], 0.24, false), 0, 1, 0, Math.PI / 2));
    }, -0.06, 1.08, 0, 0, 0.42);
    o.em(-1.5, 0, 0.25, () => baloes(o, FESTA, 5, 0.85)); grama(o, 1.5, 20);
  },
  canto: (o) => { baloes(o, FESTA, 10, 1.25); o.em(0, 0, 0.1, () => blocos(o), 0.2, 1.25, 0, 0, 0.4); },
  praca: (o) => { balaoCesto(o, 1.12); o.cor(0xefe2c8, 0.8).barra([0.2, 0.12, 0.2], [0.6, 0, 0.5], 0.012, 0.012, 4).barra([-0.2, 0.12, 0.2], [-0.6, 0, 0.5], 0.012, 0.012, 4); },
};
export function helice(o: Obra): void {
  o.em(0, -0.1, 0, () => {
    const g = (i: number) => new THREE.SphereGeometry(0.4, 8, 14, (i / 6) * Math.PI * 2, Math.PI / 3, 0, Math.PI * 0.5);
    for (let i = 0; i < 6; i++) o.cor(FESTA[i], 0.8, 'pano').geo(g(i), new THREE.Matrix4().makeScale(1, 0.62, 1));
    o.cor(CREME, 0.8, 'pano').aro(0.4, 0.034, 0, 0.0, 0, Math.PI / 2, 0, 0, Math.PI * 2, 36).cor(FESTA[0], 0.5).tubo(0.02, 0.025, 0.14, 0, 0.23, 0, 0, 0, 0, 10);
    o.em(0, 0.38, 0, () => { o.cor(FESTA[2], 0.4).bola(0.19, 0.18, 0, 0, 1, 0.12, 0.34, 0.35, 0, 0, 16).cor(FESTA[1], 0.4).bola(0.19, -0.18, 0, 0, 1, 0.12, 0.34, -0.35, 0, 0, 16).cor(FESTA[0], 0.35).bola(0.05, 0, 0.01, 0, 1, 0.9, 1, 0, 0, 0, 12); }, 0.45);
  }, 0, 1, -0.05, 0.1);
}
