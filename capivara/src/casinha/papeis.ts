/** Papéis de parede e pisos da casinha: cada um é calculado ponto a ponto, com relevo, veio e luz, e se repete sem emenda. */
import * as THREE from 'three';

type Cor = [number, number, number];
/** Devolve a cor e a altura (0 a 1) do ponto (u, v) do ladrilho. */
type Ponto = (u: number, v: number) => [Cor, number];
export interface Papel { id: string; nome: string; preco: number; /** tamanho do ladrilho no mundo */ lado: number; /** força do relevo */ fundo: number; f: Ponto }

const C = (h: number): Cor => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const mix = (a: Cor, b: Cor, k: number): Cor => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const vezes = (a: Cor, k: number): Cor => [a[0] * k, a[1] * k, a[2] * k];
const liga = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const sobra = (x: number, m = 1) => ((x % m) + m) % m;
const sorte = (a: number, b: number, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Ruído macio que se repete a cada `p` por `q` quadros. */
const ruido = (u: number, v: number, p: number, q = p, s = 0) => {
  const [x, y] = [u * p, v * q], [i, j] = [Math.floor(x), Math.floor(y)], [a, b] = [liga(0, 1, x - i), liga(0, 1, y - j)];
  const n = (k: number, l: number) => sorte(sobra(k, p), sobra(l, q), s);
  return (n(i, j) * (1 - a) + n(i + 1, j) * a) * (1 - b) + (n(i, j + 1) * (1 - a) + n(i + 1, j + 1) * a) * b;
};
const nevoa = (u: number, v: number, p: number, s = 0) => ruido(u, v, p, p, s) * 0.55 + ruido(u, v, p * 2, p * 2, s + 1) * 0.3 + ruido(u, v, p * 4, p * 4, s + 2) * 0.15;
/** Borda chanfrada de uma peça de `w` por `h` (0 na junta, 1 no meio). */
const bisel = (x: number, y: number, w: number, h: number, junta: number, curva: number) => liga(junta, junta + curva, Math.min(x, w - x, y, h - y));

/* ---------- jeitos de fazer ---------- */
const reboco = (c: Cor): Ponto => (u, v) => { const n = nevoa(u, v, 6), m = ruido(u, v, 40); return [vezes(c, 0.975 + n * 0.04 + m * 0.015), n * 0.5 + m * 0.12]; };
/** Tábuas correndo na direção v. */
const tabuas = (cores: Cor[], n: number, cortes: number, junta = 0.012): Ponto => (u, v) => {
  const i = Math.floor(u * n), x = sobra(u * n), y0 = cortes ? v * cortes + sorte(i, 3) : v, j = cortes ? sobra(Math.floor(y0), cortes) : 0, y = cortes ? sobra(y0) : 0.5;
  const r = sorte(i, j, 5), veio = ruido(u, v, n * 9, 3, i + j) * 0.55 + ruido(u, v, n * 26, 5, i) * 0.45, no = ruido(u + r, v, n * 2, 4, 9);
  const c = mix(cores[Math.floor(r * cores.length)], cores[(Math.floor(r * cores.length) + 1) % cores.length], veio * 0.35);
  const b = Math.min(liga(junta, junta + 0.05, Math.min(x, 1 - x)), cortes ? liga(junta / 3, junta / 3 + 0.02, Math.min(y, 1 - y)) : 1);
  return [vezes(c, (0.86 + veio * 0.17 + no * 0.05) * (0.62 + 0.38 * b)), b * 0.8 + veio * 0.12];
};
const tijolos = (cores: Cor[], massa: Cor, linhas: number, colunas: number, liso = false): Ponto => (u, v) => {
  const l = Math.floor(v * linhas), x0 = u * colunas + (l % 2) * 0.5, k = sobra(Math.floor(x0), colunas), x = sobra(x0) / colunas, y = sobra(v * linhas) / linhas;
  const b = bisel(x, y, 1 / colunas, 1 / linhas, liso ? 0.006 : 0.011, liso ? 0.014 : 0.012), r = sorte(k, l, 2), n = nevoa(u, v, 12, 4);
  const c = vezes(mix(cores[Math.floor(r * cores.length)], cores[Math.floor(sorte(k, l, 7) * cores.length)], 0.4), liso ? 0.98 + 0.05 * (y * linhas) : 0.86 + n * 0.28);
  return [mix(massa, c, b), liso ? b : b * (0.75 + n * 0.35)];
};
const placas = (cor: (i: number, j: number, x: number, y: number, u: number, v: number) => Cor, n: number, junta: Cor, larga = 0.008, curva = 0.012): Ponto => (u, v) => {
  const [i, j] = [Math.floor(u * n), Math.floor(v * n)], [x, y] = [sobra(u * n), sobra(v * n)], b = bisel(x / n, y / n, 1 / n, 1 / n, larga, curva);
  return [mix(junta, cor(i, j, x, y, u, v), b), b];
};
/** Repete um desenho em duas posições alternadas; `d` devolve a distância (negativa dentro). */
const estampa = (fundo: Cor, tintas: Cor[], n: number, d: (x: number, y: number, k: number) => number, borda = 0.02, gordo = 1): Ponto => (u, v) => {
  let melhor = 9, qual = 0;
  const [x, y] = [u * n, v * n];
  for (let a = 0; a < 2; a++) { const [p, q] = [x + a * 0.5, y + a * 0.5]; const k = sobra(Math.floor(p), n) + sobra(Math.floor(q), n) * n + a * n * n; const e = d(sobra(p) - 0.5, sobra(q) - 0.5, k); if (e < melhor) { melhor = e; qual = k; } }
  const k = 1 - liga(-borda, borda, melhor), r = nevoa(u, v, 8);
  return [vezes(mix(fundo, tintas[qual % tintas.length], k), 0.975 + r * 0.05), Math.min(1, Math.max(0, -melhor * 5)) * 0.6 * gordo + r * 0.15];
};
/** Pedras arredondadas que se encaixam. */
const pedras = (cores: Cor[], massa: Cor, n: number, vao: number, bola: number): Ponto => (u, v) => {
  const [x, y] = [u * n, v * n], [i, j] = [Math.floor(x), Math.floor(y)];
  let [a, b, q] = [9, 9, 0];
  for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const [g, h] = [sobra(i + k, n), sobra(j + l, n)]; const d = Math.hypot(i + k + 0.18 + 0.64 * sorte(g, h) - x, j + l + 0.18 + 0.64 * sorte(g, h, 4) - y); if (d < a) { b = a; a = d; q = sorte(g, h, 8); } else if (d < b) b = d; }
  const e = liga(vao, vao + bola, b - a), r = nevoa(u, v, 10);
  return [mix(massa, vezes(cores[Math.floor(q * cores.length)], 0.88 + r * 0.2), e), e * 0.9 + r * 0.14];
};
const fofo = (c: Cor, d: Cor): Ponto => (u, v) => { const a = ruido(u, v, 46), b = ruido(u, v, 90, 90, 3), n = nevoa(u, v, 5); return [mix(d, c, 0.2 + a * 0.45 + b * 0.35 + (n - 0.5) * 0.25), a * 0.6 + b * 0.5]; };

const sdCoracao = (x: number, y: number, t: number) => { const a = Math.abs(x) / t, b = y / t + 0.12; return (a + b > 1 ? Math.hypot(a - 0.25, b - 0.75) - 0.3536 : Math.min(Math.hypot(a, b - 1), Math.hypot(a - Math.max(a + b, 0) * 0.5, b - Math.max(a + b, 0) * 0.5)) * Math.sign(a - b)) * t; };
const sdEstrela = (x: number, y: number, t: number) => { const a = sobra(Math.atan2(x, y), 1.2566) - 0.6283, r = Math.hypot(x, y); return r * Math.cos(Math.abs(a) - 0.6283) * 0.9 + Math.abs(Math.sin(0.6283 - Math.abs(a)) * r) * 0.62 - t * 0.78; };
const sdFlor = (x: number, y: number, t: number) => Math.hypot(x, y) - t * (0.74 + 0.26 * Math.cos(Math.atan2(y, x) * 5));
const sdNuvem = (x: number, y: number, t: number) => Math.min(Math.hypot(x, y - 0.02) - t * 0.62, Math.hypot(x + t * 0.72, y + t * 0.16) - t * 0.42, Math.hypot(x - t * 0.74, y + t * 0.14) - t * 0.45, Math.hypot(x - t * 0.3, y + t * 0.2) - t * 0.42, Math.hypot(x + t * 0.3, y + t * 0.2) - t * 0.4);

const [CREME, BRANCO] = [C(0xfff3df), C(0xfbf8f1)];
/* ---------- a lista ---------- */
const flor: Ponto = (() => { const f = estampa(C(0xfbe3d2), [C(0xf29a8e), C(0xf7bd62), C(0xfff6ea)], 3, (x, y) => sdFlor(x, y, 0.19)); return (u, v) => { const [c, h] = f(u, v); let k = 0; for (let a = 0; a < 2; a++) { const [x, y] = [sobra(u * 3 + a * 0.5) - 0.5, sobra(v * 3 + a * 0.5) - 0.5]; k = Math.max(k, 1 - liga(0.045, 0.065, Math.hypot(x, y))); } return [mix(c, C(0xb8743a), k), h + k * 0.2]; }; })();
const folhas: Ponto = estampa(C(0xeef3dc), [C(0x7fae6a), C(0x9cc286), C(0x5f9a62)], 3, (x, y, k) => { const a = k * 1.9 + 0.6, [c, s] = [Math.cos(a), Math.sin(a)], [p, q] = [x * c - y * s, x * s + y * c]; return Math.max(Math.hypot(p - 0.17, q) - 0.29, Math.hypot(p + 0.17, q) - 0.29); });
const escamas: Ponto = (u, v) => { const n = 5; let [c, h]: [Cor, number] = [C(0x4fa5a8), 0]; for (let l = -1; l < 2; l++) { const y0 = Math.floor(v * n) + l, x0 = u * n + (sobra(y0, 2) ? 0.5 : 0); const [x, y] = [sobra(x0) - 0.5, v * n - y0 - 0.1]; const d = Math.hypot(x, y * 0.92); if (d < 0.56 && y > -0.62) { const r = sorte(sobra(Math.floor(x0), n), sobra(y0, n), 2); c = mix(mix(C(0x5bb8b4), C(0x8fd3c4), r), CREME, (1 - liga(0.02, 0.05, Math.abs(d - 0.5))) * 0.75); h = 0.35 + (0.56 - d); break; } } return [c, h]; };
const almofada: Ponto = (u, v) => { const n = 4, [a, b] = [sobra((u + v) * n), sobra((u - v) * n)], m = Math.min(a, 1 - a, b, 1 - b), k = liga(0, 0.36, m), q = Math.hypot(Math.min(a, 1 - a), Math.min(b, 1 - b)); return q < 0.075 ? [vezes(C(0xf2c36a), 1.02 - q), 0.5 + (0.075 - q) * 5] : [vezes(C(0xdba6cf), 0.8 + 0.22 * k), k]; };
const xadrezPano: Ponto = (u, v) => { const n = 6, a = sobra(u * n) < 0.5 ? 1 : 0, b = sobra(v * n) < 0.5 ? 1 : 0, t = (Math.sin(u * 402) + Math.sin(v * 402)) * 0.012; return [vezes(mix(BRANCO, C(0xe8867c), (a + b) * 0.42), 0.98 + t), t * 3]; };
const espinha: Ponto = (u, v) => { const n = 8, L = 4; const [x, y] = [u * n, v * n], [i, j] = [Math.floor(x), Math.floor(y)]; const d = sobra(i - j, 2 * L), deitada = d < L; const [a, b] = deitada ? [d + x - i, y - j] : [2 * L - 1 - d + y - j, x - i]; const k = deitada ? sorte(sobra(i - d, n), j) : sorte(i, sobra(j - (2 * L - 1 - d), n), 6); const veio = deitada ? ruido(u, v, 4, 64, 2) : ruido(u, v, 64, 4, 3); const e = Math.min(liga(0.02, 0.09, Math.min(b, 1 - b)), liga(0.02, 0.09, Math.min(a, L - a))); return [vezes(mix(C(0xc98f54), C(0xe3b478), k), (0.84 + veio * 0.2) * (0.66 + 0.34 * e)), e + veio * 0.12]; };
const marmore: Ponto = placas((i, j, _x, _y, u, v) => { const s = i * 3 + j * 7, w = nevoa(u, v, 4, s), l = Math.abs(Math.sin((u * 3 + v * 2 + w * 2.6 + s) * 3.14)), m = Math.abs(Math.sin((u * 2 - v * 3 + w * 3.2 + s * 2) * 3.14)); return mix(mix(C(0xf6f1ea), C(0xb9b4c4), (1 - liga(0, 0.16, l)) * 0.55), C(0xd9c6a8), (1 - liga(0, 0.1, m)) * 0.4 + w * 0.12); }, 2, C(0xcfc6bb), 0.004, 0.006);
const granilite: Ponto = (u, v) => { const n = 9; let c: Cor = vezes(C(0xf4ece0), 0.97 + nevoa(u, v, 9) * 0.05), h = 0.3; const cs = [0xe48a78, 0x7fb3a6, 0xf0c06a, 0x8d9cc9, 0xb98a68, 0xd9a7b8].map(C); for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const [i, j] = [Math.floor(u * n) + k, Math.floor(v * n) + l], [g, q] = [sobra(i, n), sobra(j, n)]; const [x, y] = [u * n - i - 0.2 - 0.6 * sorte(g, q), v * n - j - 0.2 - 0.6 * sorte(g, q, 1)], a = sorte(g, q, 2) * 6.3, r = 0.13 + 0.2 * sorte(g, q, 3); const [p, o] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; const d = Math.max(Math.abs(p) * 1.1 + Math.abs(o) * 0.5, Math.abs(o) * 1.4) - r; if (d < 0.015) { c = mix(cs[Math.floor(sorte(g, q, 5) * cs.length)], c, liga(-0.015, 0.015, d)); h = 0.36; } } return [c, h]; };
const ladrilho: Ponto = placas((_i, _j, x, y) => { const [a, b] = [Math.abs(x - 0.5) * 2, Math.abs(y - 0.5) * 2], r = Math.hypot(a, b), t = Math.atan2(b, a); let c = C(0xf5ead6); if (Math.hypot(1 - a, 1 - b) < 0.55) c = C(0x5b8fb9); if (Math.hypot(1 - a, 1 - b) < 0.36) c = C(0xf0c36c); if (Math.hypot(1 - a, 1 - b) < 0.2) c = C(0x37608c); if (r < 0.62 * (0.62 + 0.38 * Math.abs(Math.cos(t * 2)))) c = C(0xd97b62); if (r < 0.2) c = C(0xf5ead6); return c; }, 3, C(0xd9cbb4), 0.003, 0.006);
const grama: Ponto = (u, v) => { const a = ruido(u, v, 60, 22, 1), b = ruido(u, v, 34, 60, 2), n = nevoa(u, v, 5, 4); return [mix(C(0x4f9440), C(0x9ccb62), a * 0.5 + b * 0.3 + n * 0.25), a * 0.7 + b * 0.4]; };
const tatame: Ponto = (u, v) => { const n = 4, x = sobra(u * n), y = sobra(v * n), t = (Math.floor(u * n) + Math.floor(v * n)) % 2, [a, b] = t ? [x, y] : [y, x]; const f = Math.sin(a * 88) * 0.5 + 0.5, r = ruido(u, v, t ? 90 : 6, t ? 6 : 90), e = bisel(x, y, 1, 1, 0.012, 0.05); return [vezes(mix(C(0xc9a75e), C(0xe8cf8d), f * 0.5 + r * 0.5), (0.7 + 0.3 * e) * (0.97 + b * 0.03)), f * 0.4 * e + e * 0.6]; };

const P = (id: string, nome: string, preco: number, lado: number, fundo: number, f: Ponto): Papel => ({ id, nome, preco, lado, fundo, f });
const TINTAS: [string, string, number][] = [['creme', 'Creme', 0xfbe7c6], ['pessego', 'Pêssego', 0xf8c3a0], ['rosa', 'Rosa', 0xf3b3c4], ['coral', 'Coral', 0xec8f7f], ['sol', 'Sol', 0xf6cd6b], ['menta', 'Menta', 0xa9dcc3], ['mato', 'Mato', 0x8dbb78], ['ceu', 'Céu', 0x9ed2ee], ['azul', 'Azul', 0x7ba6d9], ['lilas', 'Lilás', 0xbfaae2]];
export const PAPEIS: Papel[] = [
  ...TINTAS.map(([id, nome, c]) => P(`t_${id}`, nome, 0, 2.4, 0.5, reboco(C(c)))),
  P('listras', 'Listras', 0, 1.1, 0.4, (u, v) => { const x = sobra(u * 4), n = nevoa(u, v, 8); return [vezes(x < 0.5 ? C(0xf7c8cf) : x > 0.62 && x < 0.66 || x > 0.84 && x < 0.88 ? C(0xe79aa8) : CREME, 0.975 + n * 0.05), n * 0.2]; }),
  P('poa', 'Bolinhas', 0, 1.5, 0.7, estampa(C(0x8fcfc4), [CREME], 3, (x, y) => Math.hypot(x, y) - 0.13)),
  P('xadrez', 'Xadrez', 15, 1.2, 0.6, xadrezPano),
  P('coracoes', 'Corações', 20, 1.6, 0.8, estampa(C(0xfadbe1), [C(0xe8748e), C(0xf4a3b5)], 3, (x, y) => sdCoracao(x, y + 0.1, 0.24))),
  P('estrelas', 'Estrelas', 20, 1.8, 0.8, estampa(C(0x4d62ad), [C(0xf8d678), C(0xfff2c9)], 3, (x, y, k) => sdEstrela(x, y, 0.13 + 0.05 * (k % 2)))),
  P('flores', 'Florzinhas', 25, 1.7, 0.8, flor),
  P('folhas', 'Folhas', 25, 1.6, 0.8, folhas),
  P('nuvens', 'Nuvens', 25, 2.4, 0.9, (u, v) => { const f = estampa(mix(C(0x86c5ec), C(0xa6d8f3), 0.5), [BRANCO], 2, (x, y) => sdNuvem(x, y, 0.27), 0.025, 1.3); return f(u, v); }),
  P('escamas', 'Ondinhas', 30, 1.7, 1, escamas),
  P('lambri', 'Madeira branca', 30, 1.6, 1.1, tabuas([C(0xf4efe4), C(0xe9e2d4)], 5, 0, 0.03)),
  P('chale', 'Chalé', 35, 1.8, 1.2, (u, v) => tabuas([C(0xc98d52), C(0xd9a165), C(0xbb7d45)], 5, 0, 0.03)(v, u)),
  P('tijolinho', 'Tijolinho', 35, 1.8, 1.4, tijolos([C(0xc8694c), C(0xd98262), C(0xb65a43)], C(0xe7d8c4), 8, 4)),
  P('tijolobranco', 'Tijolo branco', 35, 1.8, 1.3, tijolos([C(0xf4efe6), C(0xe8e1d5), C(0xfaf6ee)], C(0xd9d0c2), 8, 4)),
  P('metro', 'Azulejo', 40, 1.5, 1.1, tijolos([C(0x9fd6cf), C(0x8ccbc6), C(0xb2e0d8)], C(0xf4f1e8), 8, 4, true)),
  P('pedra', 'Castelo', 45, 2.2, 1.5, pedras([C(0xb7b0ab), C(0xc9c1b8), C(0xa39e9f)], C(0x8d8580), 5, 0.05, 0.2)),
  P('almofada', 'Almofadinha', 50, 1.8, 1.7, almofada),
];
export const PISOS: Papel[] = [
  P('tabua', 'Tábua clara', 0, 2.6, 1, tabuas([C(0xe6bf8a), C(0xd9ac73), C(0xefcf9f)], 5, 2)),
  P('mel', 'Tábua mel', 0, 2.6, 1, tabuas([C(0xc4803f), C(0xb27036), C(0xd1904f)], 5, 2)),
  P('lajota', 'Lajota', 0, 2, 1.2, placas((i, j, _x, _y, u, v) => vezes(mix(C(0xcf7a52), C(0xdf9068), sorte(i, j)), 0.88 + nevoa(u, v, 9) * 0.22), 3, C(0xe8d3b8), 0.008, 0.02)),
  P('dama', 'Xadrez', 15, 2.2, 0.8, placas((i, j, _x, _y, u, v) => vezes((i + j) % 2 ? C(0xfaf3e6) : C(0x86b8d6), 0.96 + nevoa(u, v, 6) * 0.07), 4, C(0xd9d2c6), 0.004, 0.008)),
  P('chocolate', 'Chocolate', 20, 2.6, 1, tabuas([C(0x7d4f33), C(0x6d432b), C(0x8c5c3d)], 5, 2)),
  P('cinza', 'Madeira cinza', 20, 2.6, 1, tabuas([C(0xb9b2aa), C(0xaaa39b), C(0xc8c1b8)], 5, 2)),
  P('carpeteazul', 'Carpete azul', 20, 1.6, 0.9, fofo(C(0x9cc4e4), C(0x6697c4))),
  P('carpeterosa', 'Carpete rosa', 20, 1.6, 0.9, fofo(C(0xf5c0cd), C(0xdb8ba0))),
  P('espinha', 'Zigue-zague', 30, 2.6, 1, espinha),
  P('tijolo', 'Tijolo', 30, 2, 1.3, tijolos([C(0xc06a4d), C(0xd0805f), C(0xad5b43)], C(0xdccbb4), 8, 4)),
  P('tatame', 'Palhinha', 30, 2, 0.9, tatame),
  P('grama', 'Graminha', 35, 1.6, 1.1, grama),
  P('ladrilho', 'Ladrilho', 40, 2.4, 0.8, ladrilho),
  P('granilite', 'Pedrinhas', 40, 2.2, 0.4, granilite),
  P('marmore', 'Mármore', 45, 3.2, 0.5, marmore),
  P('seixos', 'Seixos', 45, 2.2, 1.6, pedras([C(0xcfc0ab), C(0xb9ab9c), C(0xe0d4c1), C(0xa89c94)], C(0x8a7d70), 7, 0.06, 0.28)),
];
export const papel = (id: string | undefined) => PAPEIS.find((p) => p.id === id);
export const piso = (id: string | undefined) => PISOS.find((p) => p.id === id);

/** Pinta o ladrilho num quadro de n por n pontos, com a luz vindo do alto à esquerda. */
export function ladrilha(p: Papel, n: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const x = cv.getContext('2d')!, im = x.createImageData(n, n);
  const cor = new Float32Array(n * n * 3), alto = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [c, h] = p.f((i + 0.5) / n, 1 - (j + 0.5) / n); cor.set(c, (j * n + i) * 3); alto[j * n + i] = h; }
  const k = (p.fundo * n) / 256;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const h = (a: number, b: number) => alto[((j + b + n) % n) * n + ((i + a + n) % n)];
    const dx = (h(1, 0) - h(-1, 0)) * k, dy = (h(0, 1) - h(0, -1)) * k;
    const luz = Math.max(0.6, Math.min(1.2, 1 + (dx * 0.34 + dy * 0.62) * 0.62));
    const q = (j * n + i) * 4, o = (j * n + i) * 3;
    im.data[q] = cor[o] * luz; im.data[q + 1] = cor[o + 1] * luz; im.data[q + 2] = cor[o + 2] * luz; im.data[q + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return cv;
}
const prontas = new Map<string, THREE.Texture>();
/** Textura pronta para um plano de w por h. */
export function textura(p: Papel, w: number, h: number): THREE.Texture {
  const ch = `${p.id}|${w}|${h}`;
  let t = prontas.get(ch);
  if (!t) {
    t = new THREE.CanvasTexture(ladrilha(p, p.id.startsWith('t_') ? 128 : 384));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(w / p.lado, h / p.lado);
    prontas.set(ch, t);
  }
  return t;
}
const figuras = new Map<string, string>();
/** Figurinha para o painel. */
export function figurinha(p: Papel): string {
  let u = figuras.get(p.id);
  if (!u) { u = ladrilha(p, 112).toDataURL('image/jpeg', 0.86); figuras.set(p.id, u); }
  return u;
}
