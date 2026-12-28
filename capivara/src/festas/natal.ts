/** Natal: o nascimento de Jesus. Presépio, estrela, árvore, luzinhas e presentes. */
import type { Lugar } from '../cenarios';
import { Obra, coracao, estrela, laco, pisca } from './obra';

const LUZ = [0xffc94d, 0xff5a4a, 0x4fc36a, 0x4aa8ff, 0xffc94d, 0xff8a3a];
const VERDE = [0x1f6236, 0x2a7841, 0x35894a, 0x458f45];
const OURO = 0xf3b52e, VINHO = 0xb8262f, CREME = 0xfff1d6;

/** Raminho verde: um cone achatado virado para fora. */
const ramo = (o: Obra, x: number, y: number, z: number, comp: number, larg: number, desce: number, gira: number) => o.cor(o.um(VERDE), 0.9, 'palha').varia(0.12).em(x, y, z, () => o.tubo(0.004, larg, comp, 0, 0, 0, 0, 0, 0, 6), gira, 1, Math.PI / 2 + desce);

export function arvore(o: Obra, h: number): void {
  o.em(0, 0, 0, () => {
    o.cor(0xa8622f, 0.8, 'palha').torno([[0.001, 0], [0.24, 0], [0.3, 0.1], [0.32, 0.27], [0.28, 0.29], [0.001, 0.26]], 0, 0, 0, 20);
    for (const y of [0.06, 0.15, 0.24]) o.cor(0xc77f45, 0.8, 'palha').aro(0.25 + y * 0.24, 0.026, 0, y, 0, Math.PI / 2);
    o.cor(0x6b3f22, 0.9, 'madeira').tubo(0.06, 0.085, 0.5, 0, 0.2, 0);
    const R = 0.86, topo = h - 0.16;
    for (let k = 0; k < 9; k++) {
      const u = k / 9, r = R * (1 - u) ** 0.92, y = 0.52 + (topo - 0.62) * u, n = Math.round(15 - u * 9);
      o.cor(VERDE[0], 0.95).tubo(r * 0.18, r * 0.62, (topo - 0.5) / 7.2, 0, y - 0.06, 0, 0, 0, 0, 12);
      for (let i = 0; i < n; i++) { const a = ((i + (k % 2) * 0.5) / n) * 6.283 + o.s(-0.08, 0.08); ramo(o, Math.sin(a) * r * 0.32, y + 0.1, Math.cos(a) * r * 0.32, r * 0.72 * o.s(0.9, 1.1), 0.05 + r * 0.2, o.s(0.28, 0.46), a); }
    }
    // festão dourado em espiral, bolas e luzinhas
    const pega = (u: number) => R * (1 - u) ** 0.92 * 0.88;
    for (let i = 0; i < 74; i++) { const u = 0.05 + (i / 74) * 0.86, a = i * 0.36; const r = pega(u) + 0.04; o.cor(OURO, 0.28).bola(0.021, Math.sin(a) * r, 0.55 + (topo - 0.62) * u, Math.cos(a) * r, 1, 1, 1, 0, 0, 0, 8); }
    const bolas = [0xd3303a, OURO, 0xf6efe2, 0x2f6fc4, 0xd3303a, OURO];
    for (let i = 0; i < 27; i++) {
      const u = 0.02 + (i / 27) * 0.84, a = i * 2.4 + 0.5, r = pega(u) + 0.03, t = 0.075 - u * 0.028;
      const [x, y, z] = [Math.sin(a) * r, 0.48 + (topo - 0.62) * u, Math.cos(a) * r];
      o.cor(bolas[i % 6], 0.16).bola(t, x, y, z, 1, 1, 1, 0, 0, 0, 14).cor(OURO, 0.35).tubo(t * 0.26, t * 0.26, t * 0.36, x, y + t * 0.88, z, 0, 0, 0, 8);
    }
    for (let i = 0; i < 38; i++) { const u = 0.01 + (i / 38) * 0.9, a = i * 2.4 + 1.6, r = pega(u) + 0.05, f = 0.05 + ((i * 0.41) % 0.95), c = LUZ[i % LUZ.length]; const [x, y, z] = [Math.sin(a) * r, 0.53 + (topo - 0.62) * u, Math.cos(a) * r]; o.cor(c, 0.3, 'liso', 1.3, f).bola(0.021, x, y, z, 1, 1.3, 1, 0, 0, 0, 8); if (z > -0.2) o.halo(x, y, z + 0.03, c, 0.34, f, 0.36); }
    o.cor(0xffcf4a, 0.3, 'liso', 0.55).forma(estrela(5, 0.46), 0.05, 0, h + 0.02, 0, 0, 0, 0, 0.19, 0.022).halo(0, h + 0.02, 0.1, 0xffd870, 1.35, 0, 0.6);
  }, 0, 1, 0, 0, 0.62);
}

export function presente(o: Obra, x: number, y: number, z: number, w: number, h: number, d: number, gira: number, cor: number, fita: number): void {
  if (o.soltos) { o.solta(x, y, z, gira, { w, h, d, cor, fita }); return; }
  o.em(x, y, z, () => {
    o.cor(cor, 0.62).cubo(w, h, d, 0, 0, 0, 0, 0, 0, 0.018).cor(cor, 0.6).varia(0.05).cubo(w + 0.022, h * 0.24, d + 0.022, 0, h * 0.8, 0, 0, 0, 0, 0.016);
    const q = Math.min(w, d) * 0.17;
    o.cor(fita, 0.42).cubo(q, h * 1.045 + 0.004, d + 0.036, 0, 0, 0, 0, 0, 0, 0.006).cubo(w + 0.036, h * 1.045 + 0.004, q, 0, 0, 0, 0, 0, 0, 0.006);
    laco(o, 0, h * 1.06 + w * 0.05, 0, w * 0.34, fita, -0.5, 0.3);
  }, gira);
}

/** Só a tampa, com o laço (a origem fica embaixo dela). */
export function tampaDe(o: Obra, w: number, h: number, d: number, cor: number, fita: number): void {
  const q = Math.min(w, d) * 0.17;
  o.cor(cor, 0.6).cubo(w + 0.022, h * 0.24, d + 0.022, 0, 0, 0, 0, 0, 0, 0.016);
  o.cor(fita, 0.42).cubo(q, h * 0.25, d + 0.036, 0, 0, 0, 0, 0, 0, 0.006).cubo(w + 0.036, h * 0.25, q, 0, 0, 0, 0, 0, 0, 0.006);
  laco(o, 0, h * 0.26 + w * 0.05, 0, w * 0.34, fita, -0.5, 0.3);
}

export function guirlanda(o: Obra, x: number, y: number, z: number, r: number, ry = 0): void {
  o.em(x, y, z, () => {
    o.cor(VERDE[0], 0.95).aro(1, 0.2);
    for (let i = 0; i < 84; i++) { const a = (i / 84) * 6.283 + o.s(-0.04, 0.04), q = 1 + o.s(-0.18, 0.18); o.cor(o.um(VERDE), 0.9, 'palha').varia(0.14).em(Math.cos(a) * q, Math.sin(a) * q, 0.12, () => o.tubo(0.01, 0.075, 0.42, 0, 0, 0, 0, 0, 0, 5), 0, 1, o.s(0.2, 1.1), a + o.s(-0.7, 0.7)); }
    for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283 + 0.2; for (const [dx, dy] of i % 3 ? [[0, 0]] : [[0, 0], [0.1, 0.05], [0.03, 0.12]]) o.cor(i % 3 ? OURO : 0xd3303a, 0.2).bola(i % 3 ? 0.085 : 0.07, Math.cos(a) * 1.02 + dx, Math.sin(a) * 1.02 + dy, 0.33, 1, 1, 1, 0, 0, 0, 10); }
    laco(o, 0, -0.98, 0.42, 0.52, VINHO);
  }, ry, r, 0, 0, 0.5);
}

function sino(o: Obra, x: number, y: number, z: number, t: number, rz: number): void {
  o.em(x, y, z, () => o.cor(OURO, 0.24).torno([[0.001, 0.3], [0.5, 0.06], [0.66, -0.03], [0.68, 0.02], [0.56, 0.16], [0.42, 0.5], [0.34, 0.8], [0.2, 0.95], [0, 0.98]]).cor(0xd3932a, 0.3).bola(0.15, 0, -0.03, 0), 0, t, 0, rz);
}

/** Boneco de madeira singelo, com manto. */
function pessoa(o: Obra, x: number, z: number, h: number, ry: number, manto: number, veste: number, pele: number, jose = false): void {
  o.em(x, 0, z, () => {
    o.cor(veste, 0.92, 'pano').torno([[0.001, 0], [0.27, 0], [0.285, 0.03], [0.25, 0.3], [0.19, 0.56], [0.15, 0.66], [0.001, 0.7]], 0, 0, 0, 26);
    // manto aberto na frente
    const m = (r: number) => r;
    o.cor(manto, 0.92, 'pano');
    for (let i = 0; i < 13; i++) { const a = 0.62 + (i / 12) * (6.283 - 1.24); const s = Math.sin(a), c = Math.cos(a); o.barra([s * m(0.27), 0.02, c * m(0.27)], [s * 0.135, 0.69, c * 0.135], 0.078, 0.052, 8); }
    o.cor(pele, 0.72).bola(0.158, 0, 0.83, 0.012, 1, 1.05, 1, 0, 0, 0, 22);
    o.cor(manto, 0.92, 'pano').geoMeia(0.186, 0, 0.845, -0.012);
    if (jose) {
      o.cor(0x5a3722, 0.95, 'palha').bola(0.115, 0, 0.745, 0.075, 1.12, 0.92, 0.82, 0.2, 0, 0, 14).cor(0xb98a4e, 0.8).aro(0.178, 0.018, 0, 0.9, -0.012, Math.PI / 2 - 0.16);
      o.cor(0x8a5a2e, 0.85, 'madeira').barra([0.3, 0, 0.2], [0.27, 1.02, 0.16], 0.018).fio([[0.27, 1.0, 0.16], [0.27, 1.1, 0.16], [0.22, 1.13, 0.16], [0.18, 1.07, 0.16]], 0.017);
    }
    // olhinhos fechados olhando para o menino, bochecha e as mãos juntas
    for (const l of [-1, 1]) { o.cor(0x3a2016, 0.8).aro(0.026, 0.0066, 0.056 * l, 0.832, 0.165, 0.16, 0.28 * l, Math.PI, Math.PI, 10); o.cor(0xd9785c, 0.9).bola(0.021, 0.084 * l, 0.79, 0.135, 1, 0.75, 0.4, 0, 0, 0, 10); }
    o.cor(veste, 0.92, 'pano').varia(0.03); if (!jose) o.barra([-0.17, 0.52, 0.08], [-0.02, 0.5, 0.25], 0.05, 0.036).barra([0.17, 0.52, 0.08], [0.02, 0.5, 0.25], 0.05, 0.036); else o.barra([-0.17, 0.52, 0.08], [-0.03, 0.44, 0.23], 0.05, 0.036).barra([0.18, 0.54, 0.06], [0.27, 0.56, 0.17], 0.05, 0.036);
    o.cor(pele, 0.72).bola(0.036, jose ? 0.275 : 0, jose ? 0.57 : 0.515, jose ? 0.19 : 0.28, 0.9, 1.3, 0.9, 0.5);
  }, ry, h);
}

function carneirinho(o: Obra, x: number, z: number, t: number, ry: number): void {
  o.em(x, 0, z, () => {
    o.cor(0x4a3a34, 0.9); for (const [a, b] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]]) o.tubo(0.035, 0.04, 0.22, a, 0, b);
    for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 23, r = Math.sqrt(1 - y * y), a = i * 2.4; o.cor(0xfbf3e4, 1, 'pedra').varia(0.04).bola(0.098, Math.cos(a) * r * 0.17, 0.36 + y * 0.15, Math.sin(a) * r * 0.27, 1, 1, 1, 0, 0, 0, 9); }
    o.cor(0x5a4740, 0.85).bola(0.115, 0, 0.5, 0.35, 0.86, 1, 1.12, 0.3, 0, 0, 16); o.cor(0xfbf3e4, 1, 'pedra'); for (const [a, b] of [[-0.05, 0], [0.05, 0], [0, 0.03]]) o.bola(0.062, a, 0.6, 0.3 + b, 1, 1, 1, 0, 0, 0, 10);
    for (const l of [-1, 1]) o.cor(0x5a4740, 0.85).bola(0.05, 0.125 * l, 0.52, 0.31, 1.5, 0.55, 0.8, 0, 0, -0.4 * l, 10).cor(0x140c0a, 0.2).bola(0.019, 0.052 * l, 0.53, 0.452, 1, 1.1, 0.6, 0, 0, 0, 10);
  }, ry, t);
}

/** Estábulo, manjedoura com o Menino Jesus, Maria, José e as ovelhinhas. Uns 2,3 de largura. */
export function presepio(o: Obra, estrelaAlta = 2.35, carneiros = true): void {
  o.em(0, 0, 0, () => {
    o.cor(0xb98b4f, 1, 'palha').tubo(1.24, 1.32, 0.07, 0, 0, 0.12, 0, 0, 0, 36);
    // fundo de tábuas, esteios e telhado de palha
    for (let i = 0; i < 9; i++) o.cor(0x8d5c33, 0.9, 'madeira').varia(0.16).cubo(0.2, 1.12 + (1 - Math.abs(i - 4) / 4) * 0.42, 0.05, -0.84 + i * 0.21, 0.05, -0.46, 0, 0, o.s(-0.012, 0.012), 0.012);
    for (const x of [-0.95, 0.95]) for (const z of [-0.42, 0.5]) o.cor(0x6f4526, 0.9, 'madeira').barra([x, 0.02, z], [x * 0.985, 1.2, z], 0.056, 0.048, 10);
    for (const z of [-0.42, 0.5]) o.cor(0x6f4526, 0.9, 'madeira').barra([-1.12, 1.12, z], [0, 1.72, z], 0.045).barra([1.12, 1.12, z], [0, 1.72, z], 0.045).barra([-0.96, 1.18, z], [0.96, 1.18, z], 0.04);
    for (const l of [-1, 1]) for (let c = 0; c < 6; c++) for (let i = 0; i < 17; i++) {
      const u = c / 5.4, z = -0.56 + (i / 16) * 1.2 + o.s(-0.02, 0.02);
      o.cor(o.um([0xd9ac57, 0xe5bd69, 0xc99845, 0xefcb7d]), 1, 'palha').em(l * (0.06 + u * 0.98), 1.8 - u * 0.52 + o.s(0, 0.025), z, () => o.tubo(0.05, 0.03, 0.34, 0, -0.17, 0, 0, 0, 0, 6), 0, 1, o.s(-0.07, 0.07), l * 1.085 + o.s(-0.05, 0.05));
    }
    o.cor(0xc99845, 1, 'palha').capsula(0.07, 1.14, 0, 1.815, 0.04, Math.PI / 2);
    // palha no chão
    for (let i = 0; i < 70; i++) { const a = o.s(0, 6.28), r = o.s(0.2, 1.12); o.cor(o.um([0xe5bd69, 0xefcb7d, 0xd0a050]), 1, 'palha').em(Math.cos(a) * r, 0.08, 0.15 + Math.sin(a) * r * 0.8, () => o.tubo(0.012, 0.009, 0.2, 0, 0, 0, 0, 0, 0, 3), o.s(0, 6.28), 1, Math.PI / 2 - o.s(0, 0.16)); }
    // manjedoura
    o.em(0, 0.06, 0.34, () => {
      for (const z of [-0.2, 0.2]) o.cor(0x7a4c2a, 0.9, 'madeira').barra([-0.2, 0, z], [0.2, 0.42, z], 0.024).barra([0.2, 0, z], [-0.2, 0.42, z], 0.024);
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) o.cor(0x96643a, 0.9, 'madeira').varia(0.1).cubo(0.03, 0.085, 0.56, l * (0.085 + i * 0.045), 0.2 + i * 0.076, 0, 0, 0, -l * 0.52, 0.01);
      for (let i = 0; i < 80; i++) o.cor(o.um([0xf2d188, 0xe5bd69, 0xf7dc9d]), 1, 'palha').em(o.s(-0.17, 0.17), o.s(0.33, 0.4), o.s(-0.28, 0.28), () => o.tubo(0.012, 0.009, 0.15, 0, 0, 0, 0, 0, 0, 3), o.s(0, 6.28), 1, o.s(0.7, 1.5));
      // o Menino, enroladinho, com a cabeça na luz
      o.em(0, 0.45, 0, () => {
        o.cor(0xfff8ea, 0.95, 'pano').bola(0.14, 0, 0, 0.075, 0.95, 0.78, 1.55, 0, 0, 0, 20);
        for (const [z, r] of [[0.0, 0.128], [0.1, 0.133], [0.2, 0.108]]) o.cor(0xf0dfc0, 0.95, 'pano').aro(r, 0.012, 0, 0, z, 0.2, 0, 0, Math.PI * 2, 22, 0.98, 0.82, 1);
        o.cor(0xd49a72, 0.72).bola(0.1, 0, 0.035, -0.155, 1, 1, 1, 0, 0, 0, 18).cor(0x4a2c1a, 0.95).geoMeia(0.107, 0, 0.034, -0.172, -1.15);
        for (const l of [-1, 1]) o.cor(0x3a2016, 0.8).aro(0.016, 0.0045, 0.034 * l, 0.118, -0.118, -0.75, 0, Math.PI, Math.PI, 8).cor(0xe08a6d, 0.9).bola(0.015, 0.058 * l, 0.086, -0.09, 1, 0.8, 0.6, 0, 0, 0, 8);
        o.cor(0xffd35a, 0.3, 'liso', 0.8).aro(0.165, 0.0085, 0, 0.05, -0.22, -0.5, 0, 0, Math.PI * 2, 32);
      }, 0, 1.12, 0.5);
    });
    pessoa(o, -0.56, 0.22, 0.98, 1.02, 0x3d72bd, 0xf3e4cf, 0xcf9670);
    pessoa(o, 0.6, 0.12, 1.12, -0.98, 0x5f8f5a, 0xe2c48f, 0xcf9670, true);
    if (carneiros) { carneirinho(o, 1.02, 0.72, 0.62, -2.2); carneirinho(o, -0.92, 0.82, 0.55, 2.3); }
  }, 0, 1, 0, 0, 0.72);
  o.aquece(0, 0.62, 0.55, 1.5, 0.62).halo(0, 0.56, 0.5, 0xffc766, 1.9, 0, 0.3);
  if (estrelaAlta) estrelaBelem(o, 0, estrelaAlta, -0.1, 0.3);
}
export function estrelaBelem(o: Obra, x: number, y: number, z: number, t: number): void {
  o.cor(0xffd45c, 0.3, 'liso', 0.9).forma(estrela(8, 0.27, 2.1), 0.05, x, y, z, 0, 0, 0, t, 0.016);
  o.halo(x, y, z + 0.12, 0xffdf8a, t * 9, 0, 0.75).halo(x, y, z + 0.14, 0xffffff, t * 3, 0, 0.6);
}
const vela = (o: Obra, x: number, y: number, z: number, h: number, r = 0.05, cor = CREME) => o.cor(cor, 0.5).tubo(r, r * 1.05, h, x, y, z).cor(0xffb23c, 0.4, 'liso', 1.4, 0.3).bola(r * 0.5, x, y + h + r * 0.85, z, 1, 1.9, 1, 0, 0, 0, 10).halo(x, y + h + r, z + 0.05, 0xffb14d, r * 11, 0.3, 0.6);

/** O panetone com o laço. */
function panetone(o: Obra, x: number, y: number, z: number, t: number): void {
  o.em(x, y, z, () => {
    o.cor(0xc8322f, 0.75).tubo(0.4, 0.37, 0.4, 0, 0, 0, 0, 0, 0, 30).cor(0xf6d9a0, 0.6).aro(0.4, 0.02, 0, 0.4, 0, Math.PI / 2);
    o.cor(0xb06a2c, 0.8, 'pedra').bola(0.44, 0, 0.44, 0, 1, 0.74, 1, 0, 0, 0, 26);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.06 + i * 0.024; const q = r / 0.44; o.cor(i % 3 ? 0x5a2a18 : i % 2 ? 0x3f9a4a : 0xd3303a, 0.4).bola(0.04, Math.cos(a) * r, 0.44 + Math.sqrt(1 - q * q) * 0.325, Math.sin(a) * r, 1.1, 0.7, 1, 0, 0, 0, 8); }
    laco(o, 0, 0.21, 0.4, 0.19, OURO);
    o.cor(OURO, 0.4).aro(0.392, 0.028, 0, 0.19, 0, Math.PI / 2, 0, 0, Math.PI * 2, 32, 1, 1, 1.4);
  }, 0, t, 0, 0, 0.5);
}

/** Presentes que a criança pode abrir (ficam na frente, longe dos amigos, para o dedo achar). */
export const PRESENTES_NATAL = { cozinha: 2, quarto: 3, quintal: 4, vila: 3, escola: 3 };

/** Os enfeites de cada lugar, no espaço que aparece no celular. */
export function natal(o: Obra, l: Lugar): void {
  if (l === 'cozinha') {
    pisca(o, [[-1.95, 3.25, -2.5], [-1.2, 2.98, -2.5], [0.5, 2.98, -2.5], [1.6, 3.2, -1.95]], 0.17, 18, LUZ, 0.062);
    guirlanda(o, -1.34, 2.3, -1.42, 0.2, 0.12);
    panetone(o, 1.22, 1.43, -1.72, 0.52);
    vela(o, 0.86, 1.43, -1.98, 0.2); vela(o, 1.6, 1.43, -2.0, 0.27);
    presente(o, 1.12, 0, -0.62, 0.42, 0.38, 0.38, -0.35, VINHO, OURO);
    presente(o, 1.0, 0.41, -0.66, 0.28, 0.2, 0.26, 0.3, 0x2c7a45, CREME);
  }
  if (l === 'banho') {
    pisca(o, [[-1.9, 3.25, -2.5], [-1.08, 3.0, -2.5], [0.5, 3.0, -2.5], [1.9, 3.25, -2.5]], 0.18, 18, LUZ, 0.062);
    guirlanda(o, 1.14, 2.4, -2.5, 0.3);
    sino(o, -1.42, 1.98, -2.45, 0.27, 0.42); sino(o, -1.12, 1.96, -2.38, 0.27, -0.38); laco(o, -1.27, 2.36, -2.34, 0.15, VINHO);
  }
  if (l === 'quarto') {
    o.em(-1.08, 0, -1.25, () => arvore(o, 2.35), 0.2, 0.98);
    pisca(o, [[-0.55, 3.1, -2.5], [0.35, 3.0, -2.5], [1.2, 3.05, -2.5], [2.0, 3.25, -2.5]], 0.2, 14, LUZ, 0.062);
    guirlanda(o, 1.42, 2.2, -2.55, 0.29);
    presente(o, 1.1, 0, 0.12, 0.42, 0.34, 0.38, -0.3, 0x2c7a45, OURO);
    presente(o, 1.06, 0.37, 0.1, 0.28, 0.2, 0.26, 0.25, 0xf4e6cd, VINHO);
    presente(o, -1.02, 0, -0.3, 0.42, 0.36, 0.38, 0.35, 0x2f6fc4, CREME);
  }
  if (l === 'quintal') {
    // o presépio no alto da colina, debaixo da estrela
    o.cor(0x3f8f2c, 1).bola(4.6, 0, -2.85, -8.4, 1.25, 1, 0.8, 0, 0, 0, 40);
    o.em(0, 1.66, -6.5, () => presepio(o, 2.36), 0, 1.08);
    o.em(1.95, 0, -2.6, () => arvore(o, 2.7), -0.3, 1.05);
    pisca(o, [[-4.4, 3.5, -4.4], [-2.5, 2.7, -3.4], [-0.9, 3.6, -5.4]], 0.32, 15, LUZ, 0.085);
    pisca(o, [[0.9, 3.6, -5.4], [2.6, 2.95, -4], [4.6, 3.8, -4.4]], 0.32, 15, LUZ, 0.085);
    presente(o, -1.3, 0, 1.75, 0.46, 0.4, 0.42, 0.4, 0x2f6fc4, CREME);
    presente(o, -0.76, 0, 2.0, 0.36, 0.28, 0.34, -0.25, VINHO, OURO);
    presente(o, 1.3, 0, 1.75, 0.46, 0.36, 0.42, -0.35, 0x2c7a45, OURO);
    presente(o, 0.78, 0, 2.0, 0.34, 0.32, 0.32, 0.2, 0xf4e6cd, VINHO);
  }
  if (l === 'vila') {
    o.cor(0xd9cdbb, 0.95, 'pedra').tubo(0.94, 0.98, 0.07, 0, 0, -4.2, 0, 0, 0, 40).cor(0xb8a890, 0.95, 'pedra').tubo(0.78, 0.8, 0.1, 0, 0, -4.2, 0, 0, 0, 40);
    o.em(0, 0.1, -4.35, () => arvore(o, 2.5), 0, 0.92);
    presente(o, -0.6, 0.1, -3.62, 0.5, 0.42, 0.46, 0.3, 0x2f6fc4, CREME);
    presente(o, 0.02, 0.1, -3.42, 0.48, 0.34, 0.44, -0.12, 0xf4e6cd, VINHO);
    presente(o, 0.62, 0.1, -3.62, 0.5, 0.46, 0.46, -0.3, VINHO, OURO);
    for (const [z, y, x] of [[1.15, 1.95, 1.0], [-1.0, 2.05, 1.05]]) pisca(o, [[-x, y, z], [0, y - 0.1, z + 0.05], [x, y, z]], 0.24, 15, LUZ, 0.09, 0x24513a, 0.7);
    o.em(-0.74, 0, 1.35, () => presepio(o, 2.2), 0.25, 0.34);
  }
  if (l === 'parque') {
    // luzinhas de poste a poste, por trás dos brinquedos, e uma guirlanda em cada um
    pisca(o, [[-4.7, 3.1, -8.4], [-2.3, 2.75, -8.6], [0.1, 3.1, -9.0]], 0.3, 15, LUZ, 0.1);
    pisca(o, [[0.1, 3.1, -9.0], [2.6, 2.75, -8.6], [5.0, 3.1, -8.4]], 0.3, 15, LUZ, 0.1);
    guirlanda(o, -4.7, 2.2, -8.26, 0.34); guirlanda(o, 0.1, 2.2, -8.86, 0.34); guirlanda(o, 5.0, 2.2, -8.26, 0.34);
  }
  // de coqueiro a coqueiro, por cima do mar
  if (l === 'praia') pisca(o, [[-4.5, 4.5, -1.7], [-2.2, 3.4, -2.1], [0, 3.0, -2.3], [2.3, 3.4, -2.4], [4.8, 4.6, -2.4]], 0.2, 24, LUZ, 0.09);
  if (l === 'academia') {
    // luzinhas na viga da frente e guirlandas nos postes
    pisca(o, [[-2.95, 4.18, 1.62], [-1.5, 3.82, 1.62], [0, 4.14, 1.62], [1.5, 3.82, 1.62], [2.95, 4.18, 1.62]], 0.24, 24, LUZ, 0.085);
    guirlanda(o, -3.05, 2.75, 1.64, 0.3); guirlanda(o, 3.05, 2.75, 1.64, 0.3);
  }
  if (l === 'igreja') {
    pisca(o, [[-2.2, 3.5, -2.45], [-1.42, 3.92, -2.45], [-0.6, 3.2, -2.45], [0.6, 3.2, -2.45], [1.42, 3.92, -2.45], [2.2, 3.5, -2.45]], 0.14, 26, [0xffc94d, 0xffe2a0], 0.055);
    o.cor(0xfff6e6, 0.95, 'pano').cubo(1.2, 1.26, 0.6, 0.86, 0, -2.3, 0, 0, 0, 0.05).cor(OURO, 0.5, 'pano').cubo(1.22, 0.05, 0.62, 0.86, 1.1, -2.3).em(0.86, 1.26, -2.3, () => presepio(o, 0), -0.12, 0.5);
  }
  if (l === 'escola' || l === 'mercado') {
    pisca(o, [[-2.2, 3.62, -2.45], [-0.8, 3.44, -2.45], [0.8, 3.44, -2.45], [2.2, 3.62, -2.45]], 0.17, 20, LUZ, 0.062);
    if (l === 'escola') {
      o.em(-1.36, 0, -1.9, () => arvore(o, 2.5), 0.3, 0.98);
      presente(o, -1.22, 0, 1.12, 0.42, 0.36, 0.38, 0.35, VINHO, OURO);
      presente(o, 1.28, 0, 1.08, 0.44, 0.38, 0.4, -0.35, 0x2f6fc4, CREME);
      presente(o, 0.84, 0, 1.36, 0.32, 0.26, 0.3, 0.2, 0x2c7a45, OURO);
    } else guirlanda(o, 0, 2.62, -2.0, 0.27);
  }
}

/** O retrato do tema: a capivara fica no meio. */
export function pecaNatal(o: Obra): void {
  o.em(-1.02, 0, -1.0, () => arvore(o, 2.7), 0.2, 1.02);
  o.em(1.12, 0, -0.75, () => presepio(o, 2.2), -0.2, 0.82);
  presente(o, -0.98, 0, 0.35, 0.44, 0.38, 0.4, 0.3, 0x2f6fc4, CREME);
}

/** Tiara com a estrela de Belém (origem no alto da cabeça). */
export function tiaraNatal(o: Obra): void {
  const [cy, cz] = [-0.44, 0.1];
  const ponto = (a: number, r = 0.505): [number, number, number] => [Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, cz];
  o.cor(VERDE[0], 0.9).fio(Array.from({ length: 13 }, (_, i) => ponto(0.2 + (i / 12) * 2.74)), 0.03, 40);
  for (let i = 0; i < 96; i++) { const a = 0.2 + (i / 95) * 2.74; const [x, y, z] = ponto(a, 0.512); o.cor(o.um(VERDE), 0.9, 'palha').varia(0.12).em(x, y, z + o.s(-0.02, 0.03), () => o.tubo(0.003, 0.017, 0.074, 0, 0, 0, 0, 0, 0, 5), 0, 1, o.s(-0.9, 0.9), a - Math.PI / 2 + o.s(-1, 1)); }
  for (const a of [0.62, 0.98, 2.16, 2.52]) { const [x, y, z] = ponto(a, 0.53); for (const [p, q] of [[0, 0], [0.036, 0.014], [0.008, 0.038]]) o.cor(0xd3303a, 0.2).bola(0.026, x + p, y + q, z + 0.04, 1, 1, 1, 0, 0, 0, 12); }
  o.cor(0xffc93a, 0.26, 'liso', 0.22).forma(estrela(8, 0.32, 1.5), 0.1, 0, 0.2, cz + 0.03, 0, 0, 0, 0.17, 0.045);
}
export const enfeiteCoracao = coracao;
