/** As peças do parquinho. Tudo é medido no corpo dela adulta (2 de altura); o brinquedo inteiro encolhe quando ela é bebê. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modelo } from '../cenarios';
import { Obra } from '../festas/obra';

type P3 = [number, number, number];
export const TINTA = { coral: 0xd9654f, turquesa: 0x3f9d98, mostarda: 0xe3aa3c, creme: 0xf5e8cf, madeira: 0xb67c48, escura: 0x7d4f2b, ceu: 0x5d9fc4, folha: 0x6fa84a, ferro: 0x8d979d, borracha: 0x34363b };
const T = TINTA;

/* ---------- gangorra (comprida no eixo x) ---------- */
export const GANGORRA = { eixo: 0.78, alca: 0.42, pneu: 1.42, alturaPneu: 0.24, banco: 0.1 };
export function gangorraPe(o: Obra): void {
  const h = GANGORRA.eixo;
  for (const z of [-0.27, 0.27]) {
    o.cor(T.turquesa, 0.5);
    for (const l of [-1, 1]) o.barra([0.36 * l, 0, z * 1.35], [0.02 * l, h, z], 0.062, 0.05, 12);
    o.barra([-0.2, 0.36, z * 1.18], [0.2, 0.36, z * 1.18], 0.034, 0.034, 10);
    o.cor(T.mostarda, 0.45).bola(0.085, 0, h, z * 1.1, 1, 1, 0.8);
    for (const l of [-1, 1]) o.cor(T.creme, 0.8).tubo(0.1, 0.115, 0.05, 0.37 * l, 0, z * 1.36);
  }
  o.cor(T.ferro, 0.35).barra([0, h, -0.33], [0, h, 0.33], 0.045, 0.045, 12);
}
/** A tábua, com os dois bancos; o zero é o eixo. */
export function gangorraTabua(o: Obra): void {
  o.cor(T.coral, 0.5).cubo(3.3, 0.095, 0.2, 0, -0.05, 0, 0, 0, 0, 0.04);
  o.cor(T.creme, 0.6).cubo(0.5, 0.105, 0.21, 0, -0.055, 0, 0, 0, 0, 0.03);
  o.cor(T.mostarda, 0.45).tubo(0.09, 0.09, 0.3, 0, 0, -0.15, Math.PI / 2, 0, 0, 20);
  for (const l of [-1, 1]) {
    const c = l < 0 ? T.mostarda : T.turquesa;
    // banco macio, com encosto baixinho que abraça as costas
    o.cor(c, 0.55).geo(new THREE.SphereGeometry(1, 30, 18), new THREE.Matrix4().makeScale(0.54, 0.075, 0.42).setPosition(1.06 * l, 0.045, 0));
    o.cor(T.creme, 0.6).aro(0.5, 0.034, 1.09 * l, 0.17, 0, Math.PI / 2, 0, l < 0 ? Math.PI * 0.6 : -Math.PI * 0.4, Math.PI * 0.8, 24);
    for (const z of [-0.33, 0, 0.33]) o.cor(T.creme, 0.6).barra([(z ? 1.36 : 1.52) * l, 0.0, z * 0.85], [(z ? 1.465 : 1.59) * l, 0.17, z], 0.024, 0.024, 8);
    o.cor(T.escura, 0.7).cubo(0.34, 0.05, 0.3, GANGORRA.pneu * l, -0.095, 0, 0, 0, 0, 0.02);
  }
}
/** Onde a palma segura, a partir do pé da alça (z para a frente de quem senta). */
export const PEGADA: P3 = [0.21, 0.56, 0];
export function alca(o: Obra): void {
  const [x, y] = PEGADA;
  o.cor(T.creme, 0.45).barra([0, 0.0, 0.05], [0, y - 0.12, 0], 0.04, 0.034, 12);
  o.fio([[-0.1, y, 0], [-0.1, y - 0.06, 0], [0, y - 0.13, 0], [0.1, y - 0.06, 0], [0.1, y, 0]], 0.03, 20);
  o.barra([-x - 0.1, y, 0], [x + 0.1, y, 0], 0.032, 0.032, 12);
  for (const l of [-1, 1]) o.cor(T.coral, 0.8).barra([(x - 0.07) * l, y, 0], [(x + 0.1) * l, y, 0], 0.046, 0.046, 14).bola(0.056, (x + 0.11) * l, y, 0);
}
/** Meio pneu saindo do chão; o zero é o chão. */
export function pneu(o: Obra): void {
  o.cor(T.borracha, 0.95, 'pedra').aro(0.25, 0.115, 0, GANGORRA.alturaPneu - 0.365, 0, 0, 0, 0, Math.PI * 2, 30, 1, 1, 1.25);
  for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * 2.44; o.cor(0x26282c, 1).cubo(0.03, 0.02, 0.24, Math.cos(a) * 0.36, GANGORRA.alturaPneu - 0.365 + Math.sin(a) * 0.36, 0, 0, 0, a - Math.PI / 2, 0.008); }
}

/* ---------- balanço (vai e vem no eixo z) ---------- */
export const BALANCO = { alto: 3.25, corda: 2.55, lado: 0.9, poste: 1.72 };
export function balancoPe(o: Obra): void {
  const { alto, poste: x0 } = BALANCO;
  for (const l of [-1, 1]) {
    const x = x0 * l;
    // um poste só de cada lado, com pé em cruz: nada passa na frente de quem balança
    o.cor(T.turquesa, 0.5).tubo(0.075, 0.095, alto, x, 0, 0, 0, 0, 0, 18).barra([x, 0.05, -0.72], [x, 0.05, 0.72], 0.06, 0.06, 12).barra([x, 0.05, 0], [x + 0.42 * l, 0.05, 0], 0.06, 0.06, 12);
    for (const f of [-1, 1]) o.cor(T.turquesa, 0.5).barra([x, 0.72, 0], [x, 0.06, 0.6 * f], 0.045, 0.045, 10).cor(T.creme, 0.85).bola(0.1, x, 0.05, 0.74 * f, 1, 0.8, 1);
    o.cor(T.creme, 0.6).tubo(0.09, 0.094, 0.34, x, 1.0, 0, 0, 0, 0, 18).cor(T.creme, 0.85).bola(0.1, x + 0.44 * l, 0.05, 0, 1, 0.8, 1);
    o.cor(T.turquesa, 0.5).fio([[x, alto - 0.62, 0], [x - 0.12 * l, alto - 0.24, 0], [x - 0.56 * l, alto - 0.03, 0]], 0.045, 14);
    o.cor(T.mostarda, 0.45).bola(0.13, x, alto + 0.03, 0);
  }
  o.cor(T.coral, 0.5).barra([-x0, alto, 0], [x0, alto, 0], 0.075, 0.075, 16);
  for (const l of [-1, 1]) o.cor(T.ferro, 0.35).aro(0.1, 0.028, BALANCO.lado * l, alto, 0, 0, Math.PI / 2, 0, Math.PI * 2, 18);
}
/** O que balança; o zero é a barra lá em cima. */
export function balancoCadeira(o: Obra): void {
  const { corda, lado } = BALANCO;
  for (const l of [-1, 1]) {
    // corda torcida
    for (const f of [0, Math.PI]) o.cor(f ? 0xd9b98a : 0xc9a470, 0.95, 'palha').fio(Array.from({ length: 34 }, (_, i): P3 => [lado * l + Math.cos(i * 1.35 + f) * 0.013, -0.09 - (i / 33) * (corda - 0.11), Math.sin(i * 1.35 + f) * 0.013]), 0.021, 66);
    o.cor(T.ferro, 0.35).aro(0.045, 0.016, lado * l, -0.09, 0, 0, Math.PI / 2, 0, Math.PI * 2, 14);
    o.cor(0xc9a470, 0.95, 'palha').bola(0.052, lado * l, -corda - 0.05, 0, 1, 0.9, 1);
  }
  o.cor(T.coral, 0.55).cubo(lado * 2 + 0.16, 0.075, 0.52, 0, -corda - 0.035, 0, 0, 0, 0, 0.035);
  for (const l of [-1, 1]) o.cor(T.mostarda, 0.5).cubo(0.1, 0.085, 0.53, (lado - 0.16) * l, -corda - 0.04, 0, 0, 0, 0, 0.03);
}

/* ---------- escorregador (desce para +z) ---------- */
/** O caminho de quem desce: [z, y] do fundo da calha. */
export const CALHA: [number, number][] = [[-0.55, 1.6], [-0.2, 1.6], [0.12, 1.5], [0.55, 1.16], [1.05, 0.76], [1.5, 0.46], [1.95, 0.3], [2.45, 0.26]];
export const DEGRAUS = { n: 6, z0: -2.35, z1: -1.2, alto: 1.6 };
export function escorregador(o: Obra): void {
  const c = new THREE.CatmullRomCurve3(CALHA.map(([z, y]) => new THREE.Vector3(0, y, z)));
  const fatia = (r: number, dy: number, g: number, cor: number, asp: number) => {
    // calha em meia-lua, varrida pela curva
    const [n, m] = [40, 14];
    const p: number[] = [], ix: number[] = [];
    for (let i = 0; i <= n; i++) {
      const q = c.getPointAt(i / n);
      const t = c.getTangentAt(i / n);
      const nz = -t.y, ny = t.z;
      for (const [k, e] of [[0, 0], [1, g]] as const) for (let j = 0; j <= m; j++) {
        const a = Math.PI + (j / m) * Math.PI;
        const x = Math.cos(a) * (r - (k ? -e : 0));
        const h = dy + 0.36 * (1 + Math.sin(a)) ** 1.15 - (k ? e : 0);
        p.push(x, q.y + ny * h, q.z + nz * h);
      }
    }
    const l = (m + 1) * 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const a = i * l + j, b = a + l, d = a + m + 1, f = d + l;
      ix.push(a, b, a + 1, a + 1, b, b + 1, d, d + 1, f, d + 1, f + 1, f);
    }
    for (let i = 0; i < n; i++) for (const j of [0, m]) { const a = i * l + j, b = a + l, d = a + m + 1, f = d + l; if (j) ix.push(a, b, d, d, b, f); else ix.push(a, d, b, b, d, f); }
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    gg.setIndex(ix);
    gg.computeVertexNormals();
    o.cor(cor, asp).geo(gg, new THREE.Matrix4());
  };
  fatia(0.6, 0, 0.045, T.mostarda, 0.35);
  for (const l of [-1, 1]) o.cor(T.coral, 0.5).fio(CALHA.map(([z, y], i): P3 => { const t = c.getTangentAt(i / (CALHA.length - 1)); return [0.62 * l, y + 0.36 * t.z, z - 0.36 * t.y]; }), 0.05, 44);
  // torre com telhadinho
  for (const x of [-0.72, 0.72]) for (const z of [-1.2, -0.42]) {
    o.cor(T.madeira, 0.85, 'madeira').barra([x, 0, z], [x, 3.78, z], 0.075, 0.07, 12);
    o.cor(T.creme, 0.85).tubo(0.12, 0.14, 0.07, x, 0, z);
  }
  o.cor(T.madeira, 0.85, 'madeira'); for (let i = 0; i < 4; i++) o.varia(0.05).cubo(1.5, 0.07, 0.235, 0, 1.5, -1.17 + i * 0.245, 0, 0, 0, 0.02);
  for (const x of [-0.72, 0.72]) { o.cor(T.turquesa, 0.5).barra([x, 2.2, -1.2], [x, 2.2, -0.42], 0.04, 0.04, 10); for (const z of [-1.0, -0.81, -0.62]) o.barra([x, 1.55, z], [x, 2.2, z], 0.026, 0.026, 8); }
  o.cor(T.coral, 0.6); for (const l of [-1, 1]) o.cubo(1.12, 0.08, 1.35, 0.44 * l, 3.85, -0.81, 0, 0, -0.62 * l, 0.03);
  o.cor(T.creme, 0.6).barra([0, 4.23, -1.52], [0, 4.23, -0.1], 0.06, 0.06, 12);
  for (const z of [-1.52, -0.1]) o.cor(T.mostarda, 0.5).bola(0.085, 0, 4.23, z);
  // escadinha com corrimão
  const { n, z0, z1, alto } = DEGRAUS;
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; o.cor(i % 2 ? T.creme : T.madeira, 0.85, 'madeira').cubo(1.3, 0.075, 0.27, 0, alto * ((i + 1) / (n + 1)) - 0.07, z0 + (z1 - z0) * k, 0, 0, 0, 0.025); }
  for (const x of [-0.69, 0.69]) {
    o.cor(T.turquesa, 0.5).barra([x, 0.02, z0 - 0.1], [x, alto - 0.03, z1 + 0.02], 0.06, 0.06, 10);
    o.fio([[x, 0.0, z0 - 0.16], [x, 0.75, z0 - 0.12], [x, 0.95, z0 + 0.1], [x, 2.3, z1 - 0.1], [x, 2.36, z1 + 0.0]], 0.036, 30);
  }
  // apoio da ponta e tapete fofo
  o.cor(T.turquesa, 0.5); for (const l of [-1, 1]) o.barra([0.42 * l, 0, 1.5], [0.36 * l, 0.5, 1.42], 0.05, 0.05, 10);
  o.cor(T.ceu, 0.95, 'pano').cubo(1.7, 0.13, 1.25, 0, 0, 3.0, 0, 0, 0, 0.06).cor(T.creme, 0.95, 'pano'); for (const x of [-0.42, 0.42]) o.cubo(0.09, 0.135, 1.26, x, 0, 3.0, 0, 0, 0, 0.04);
}

/* ---------- roda (gira-gira) ---------- */
export const RODA = { alto: 0.34, raio: 1.62, banco: 1.0, alca: 0.42 };
export function rodaPe(o: Obra): void { o.cor(T.ferro, 0.4).tubo(0.24, 0.34, 0.2, 0, 0, 0, 0, 0, 0, 24); }
export function rodaDisco(o: Obra): void {
  const { alto, raio } = RODA;
  // gomos coloridos, com a borda arredondada
  const cores = [T.coral, T.creme, T.turquesa, T.creme, T.mostarda, T.creme, T.ceu, T.creme];
  cores.forEach((k, i) => o.cor(k, 0.6).geo(new THREE.CylinderGeometry(raio, raio, 0.09, 8, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4), new THREE.Matrix4().makeTranslation(0, alto - 0.055, 0)));
  o.cor(T.madeira, 0.8, 'madeira').aro(raio, 0.06, 0, alto - 0.05, 0, Math.PI / 2, 0, 0, Math.PI * 2, 56);
  o.cor(T.turquesa, 0.5).tubo(0.09, 0.11, 0.86, 0, alto - 0.02, 0, 0, 0, 0, 18).cor(T.mostarda, 0.45).bola(0.13, 0, alto + 0.88, 0);
  // volante do meio: as duas seguram nele
  o.cor(T.creme, 0.45).aro(RODA.alca, 0.036, 0, alto + 0.1 + PEGADA[1], 0, Math.PI / 2, 0, 0, Math.PI * 2, 40);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; o.barra([0, alto + 0.6, 0], [Math.cos(a) * RODA.alca, alto + 0.1 + PEGADA[1], Math.sin(a) * RODA.alca], 0.026, 0.026, 8); }
  for (const l of [-1, 1]) {
    o.cor(l < 0 ? T.mostarda : T.coral, 0.55).geo(new THREE.SphereGeometry(1, 28, 16), new THREE.Matrix4().makeScale(0.42, 0.1, 0.44).setPosition(RODA.banco * l, alto + 0.03, 0));
    // arco de apoio atrás de cada uma
    o.cor(T.turquesa, 0.5).fio(Array.from({ length: 9 }, (_, i): P3 => { const a = -0.42 + (i / 8) * 0.84; const h = Math.sin((i / 8) * Math.PI); return [Math.cos(a) * (raio - 0.07) * l, alto + Math.min(1, h * 1.9) * 0.42, Math.sin(a) * (raio - 0.07)]; }), 0.036, 34);
  }
}

/* ---------- a pracinha ---------- */
/** Ipê-amarelo: tronco torto e copa de florzinhas. */
export function ipe(o: Obra, x: number, z: number, tam: number, cor = 0xf0bd2f): void {
  o.em(x, 0, z, () => {
    o.cor(0x6e4d35, 1, 'madeira').fio([[0, -0.1, 0], [0.08, 0.8, 0], [-0.05, 1.7, 0.05], [0.04, 2.5, 0]], 0.15, 16);
    for (const [a, b, c] of [[0.9, 3.0, 0.2], [-0.85, 3.1, -0.1], [0.1, 3.4, -0.6], [0.05, 3.2, 0.6]]) o.barra([0, 1.9, 0], [a, b, c], 0.09, 0.05, 8);
    for (const [a, b, c, r] of [[0, 3.7, 0, 1.0], [0.95, 3.35, 0.15, 0.78], [-0.95, 3.4, -0.05, 0.8], [0.25, 3.3, 0.75, 0.68], [-0.3, 3.35, -0.75, 0.7], [0.45, 4.3, -0.1, 0.66], [-0.5, 4.25, 0.1, 0.62]]) {
      o.cor(cor, 1, 'pedra').varia(0.07).geo(new THREE.IcosahedronGeometry(r, 2), new THREE.Matrix4().makeScale(1, 0.8, 1).setPosition(a, b, c));
      for (let i = 0; i < 34; i++) { const u = o.s(-1, 1), f = o.s(0, 6.28), q = Math.sqrt(1 - u * u); o.cor(o.um([cor, 0xf7d25a, 0xe2a422, 0xf0bd2f]), 1).varia(0.06).bola(o.s(0.1, 0.17), a + Math.cos(f) * q * r * 0.96, b + u * r * 0.78, c + Math.sin(f) * q * r * 0.96, 1, 0.75, 1, 0, 0, 0, 6); }
    }
    for (let i = 0; i < 46; i++) { const a = o.s(0, 6.28), r = Math.sqrt(o.s(0, 1)) * 1.9; o.cor(cor, 1).varia(0.1).bola(0.05, Math.cos(a) * r, 0.015, Math.sin(a) * r, 1, 0.25, 1, 0, 0, 0, 5); }
  }, o.s(0, 6), tam);
}
function banco(o: Obra, x: number, z: number, ry: number): void {
  o.em(x, 0, z, () => {
    for (let i = 0; i < 3; i++) o.cor(T.madeira, 0.85, 'madeira').varia(0.06).cubo(1.7, 0.055, 0.135, 0, 0.43, -0.16 + i * 0.16, 0, 0, 0, 0.02);
    for (let i = 0; i < 2; i++) o.cor(T.madeira, 0.85, 'madeira').varia(0.06).cubo(1.7, 0.14, 0.05, 0, 0.6 + i * 0.19, -0.29 - i * 0.03, -0.14, 0, 0, 0.02);
    for (const l of [-1, 1]) o.cor(T.creme, 0.8, 'pedra').cubo(0.1, 0.43, 0.48, 0.66 * l, 0, -0.02, 0, 0, 0, 0.03).cubo(0.08, 0.5, 0.07, 0.66 * l, 0.42, -0.3, -0.14, 0, 0, 0.02);
  }, ry);
}
function poste(o: Obra, x: number, z: number): void {
  o.cor(0x3d5a50, 0.55).tubo(0.1, 0.16, 0.24, x, 0, z).tubo(0.045, 0.06, 2.6, x, 0.2, z).tubo(0.1, 0.05, 0.1, x, 2.76, z);
  o.cor(0xfff0c4, 0.4, 'liso', 0.35).bola(0.2, x, 3.02, z).cor(0x3d5a50, 0.55).tubo(0.02, 0.17, 0.13, x, 3.18, z);
}
/** Carrinho de pipoca, com toldo listrado e pipoca de verdade no vidro. */
export function pipoca(o: Obra, x: number, z: number, ry = 0, tam = 1): void {
  o.em(x, 0, z, () => {
    o.cor(T.coral, 0.5).cubo(1.15, 0.6, 0.7, 0, 0.42, 0, 0, 0, 0, 0.05).cor(T.creme, 0.6).cubo(1.24, 0.07, 0.8, 0, 1.0, 0, 0, 0, 0, 0.03).cubo(0.8, 0.34, 0.02, 0, 0.55, 0.36, 0, 0, 0, 0.01);
    for (const a of [-0.5, 0.5]) for (const b of [-0.3, 0.3]) o.cor(T.mostarda, 0.4).barra([a, 1.05, b], [a, 1.98, b], 0.024, 0.024, 8);
    for (let i = 0; i < 130; i++) { const u = o.s(-0.45, 0.45), w = o.s(-0.26, 0.26); o.cor(o.um([0xfff6dc, 0xfdeec2, 0xf7dc94]), 0.9).bola(o.s(0.045, 0.07), u, 1.1 + o.s(0, 0.34) * (1 - (u / 0.5) ** 2), w, 1, 0.9, 1, 0, 0, 0, 6); }
    for (let i = 0; i < 8; i++) o.cor(i % 2 ? T.creme : T.coral, 0.85, 'pano').geo(new THREE.CylinderGeometry(0.12, 0.92, 0.36, 4, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4), new THREE.Matrix4().makeScale(1, 1, 0.72).setPosition(0, 2.14, 0));
    o.cor(T.mostarda, 0.45).bola(0.09, 0, 2.38, 0);
    for (const l of [-1, 1]) { o.cor(T.escura, 0.7).aro(0.28, 0.035, 0.3, 0.29, 0.39 * l).cor(T.mostarda, 0.5).bola(0.05, 0.3, 0.29, 0.4 * l); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; o.cor(T.escura, 0.7).barra([0.3 - Math.cos(a) * 0.27, 0.29 - Math.sin(a) * 0.27, 0.39 * l], [0.3 + Math.cos(a) * 0.27, 0.29 + Math.sin(a) * 0.27, 0.39 * l], 0.014, 0.014, 6); } o.cor(T.escura, 0.7).barra([-0.45, 0, 0.25 * l], [-0.45, 0.45, 0.25 * l], 0.03, 0.03, 8); }
    for (const l of [-1, 1]) o.cor(T.escura, 0.7).barra([-0.55, 0.9, 0.25 * l], [-0.95, 0.98, 0.25 * l], 0.022, 0.022, 8); o.barra([-0.95, 0.98, -0.28], [-0.95, 0.98, 0.28], 0.026, 0.026, 8);
  }, ry, tam);
}
/** Cerquinha baixa de madeira, colorida de leve. */
function cerca(o: Obra, de: [number, number], ate: [number, number]): void {
  const [dx, dz] = [ate[0] - de[0], ate[1] - de[1]];
  const n = Math.round(Math.hypot(dx, dz) / 0.34);
  const ry = -Math.atan2(dz, dx);
  for (let i = 0; i <= n; i++) { const k = i / n; const g = i % 8 === 0; o.cor(g ? T.coral : T.creme, 0.8, 'madeira').varia(0.05).geo(new THREE.BoxGeometry(g ? 0.13 : 0.15, g ? 0.86 : 0.66, 0.05), new THREE.Matrix4().makeRotationY(ry).setPosition(de[0] + dx * k, g ? 0.43 : 0.33, de[1] + dz * k)); if (g) o.cor(T.mostarda, 0.6).bola(0.075, de[0] + dx * k, 0.92, de[1] + dz * k, 1, 1, 1, 0, 0, 0, 10); }
  for (const y of [0.18, 0.44]) o.cor(0xe4d3b2, 0.85, 'madeira').cubo(Math.hypot(dx, dz), 0.06, 0.04, (de[0] + ate[0]) / 2, y, (de[1] + ate[1]) / 2 - 0.04, 0, ry, 0, 0.015);
}
/** Onde cada brinquedo fica [x, z, giro]. */
export const ONDE = { gangorra: [0, -1.7, -0.16], balanco: [-2.15, -6.4, 0], escorregador: [2.3, -6.6, 0], roda: [-4.4, 1.1, 0] } as const;

export function pracinha(o: Obra): void {
  // pisos fofos embaixo de cada brinquedo, com aro
  const piso = (x: number, z: number, r: number, c: number, sz = 1) => { o.cor(c, 1, 'pedra').tubo(r, r + 0.03, 0.03, x, 0, z, 0, 0, 0, 44).cor(T.creme, 0.95, 'pedra').aro(r, 0.05, x, 0.012, z, Math.PI / 2, 0, 0, Math.PI * 2, 60, 1, sz, 1); };
  piso(ONDE.gangorra[0], ONDE.gangorra[1], 2.35, 0xd7a06c);
  piso(ONDE.balanco[0], ONDE.balanco[1], 2.5, 0x78b3b0);
  piso(ONDE.escorregador[0], ONDE.escorregador[1] + 0.3, 2.75, 0xe0b878);
  piso(ONDE.roda[0], ONDE.roda[1], 2.35, 0xd98c78);
  poste(o, -5.55, -8.7); poste(o, 5.0, -8.4); poste(o, 0.2, -10.1);
  banco(o, 6.4, -8.2, -0.5); banco(o, -4.0, -9.55, 0.06);
  // longe de quem empurra o balanço e de quem dá a volta no escorregador
  pipoca(o, -0.45, -9.35, -0.15, 1.05);
  cerca(o, [-7.6, -10.4], [7.6, -10.4]); cerca(o, [-11.4, -6.4], [-7.9, -10.3]); cerca(o, [7.9, -10.3], [11.4, -6.4]);
  ipe(o, -4.2, -12.0, 1.15); ipe(o, 5.6, -12.4, 1.2, 0xe58fb0); ipe(o, 13.2, -9.2, 1.15);
  // canteiros com pedrinhas brancas
  for (const [x, z, r] of [[-0.1, -4.2, 0.55], [4.75, -5.0, 0.6], [-7.0, -6.9, 0.6]]) {
    o.cor(0x6b4630, 1, 'pedra').bola(r, x, -0.02, z, 1, 0.22, 1, 0, 0, 0, 18);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283; o.cor(0xf1ece0, 0.9, 'pedra').varia(0.06).bola(0.1, x + Math.cos(a) * r, 0.04, z + Math.sin(a) * r, 1.15, 0.8, 0.9, 0, a, 0, 9); }
    for (let i = 0; i < 26; i++) { const a = o.s(0, 6.28), q = Math.sqrt(o.s(0, 0.8)) * r * 0.9, h = o.s(0.2, 0.36); const [u, w] = [x + Math.cos(a) * q, z + Math.sin(a) * q]; o.cor(0x4f8a35, 1).barra([u, 0.05, w], [u + o.s(-0.04, 0.04), h, w], 0.013, 0.01, 5).cor(o.um([0xe2607c, 0xf5e8cf, 0xe3aa3c, 0xb67fc4]), 0.9).bola(0.062, u, h + 0.02, w, 1, 0.7, 1, 0, 0, 0, 8).cor(0xf3cf5a, 0.9).bola(0.026, u, h + 0.06, w, 1, 1, 1, 0, 0, 0, 6); }
  }
}

/** Calçadinha de pedra portuguesa, com as ondas de praça. */
export function calcada(): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  let s = 11;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
    const onda = Math.sin(((j + 0.5) / 32) * Math.PI * 2) * 5;
    const escuro = ((((i + 0.5 + onda) % 16) + 16) % 16) < 7;
    const v = (escuro ? 104 : 232) + (r() - 0.5) * 26;
    x.fillStyle = '#b3a68f'; x.fillRect(i * 8, j * 8, 8, 8);
    x.fillStyle = `rgb(${v},${v * 0.97},${v * 0.9})`; x.fillRect(i * 8 + 0.6, j * 8 + 0.6, 6.8, 6.8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  // faixa que vem da entrada e se abre numa rodinha
  const curva = new THREE.CatmullRomCurve3([[0, 9], [0, 4.6], [0.1, 2.2]].map(([a, b]) => new THREE.Vector3(a, 0, b)));
  const [p, uv, ix]: number[][] = [[], [], []];
  const poe = (a: number, b: number) => { p.push(a, 0, b); uv.push(a / 1.6, b / 1.6); };
  for (let i = 0; i <= 20; i++) { const q = curva.getPoint(i / 20); poe(q.x - 1.0, q.z); poe(q.x + 1.0, q.z); if (i < 20) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const n = p.length / 3;
  poe(0.05, 1.9);
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; poe(0.05 + Math.sin(a) * 2.15, 1.9 + Math.cos(a) * 1.25); if (i) ix.push(n, n + i, n + i + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.position.y = 0.014;
  m.receiveShadow = true;
  return m;
}

/** Muitas plantas numa malha só: [nome, tamanho, x, z]. */
export function mata(l: [string, number, number, number][], sombra: boolean): THREE.Mesh {
  const partes: THREE.BufferGeometry[] = [];
  let m: THREE.Material | undefined;
  l.forEach(([n, t, x, z], i) => {
    const o = modelo(`n_${n}`, t, x, 0, z, (Math.sin(i * 127.1) * 43758.5) % 6.28);
    o.updateMatrixWorld(true);
    o.traverse((f) => { if (f instanceof THREE.Mesh) { m = f.material as THREE.Material; partes.push(f.geometry.clone().applyMatrix4(f.matrixWorld)); } });
  });
  const g = new THREE.Mesh(partes.length ? mergeGeometries(partes) : new THREE.BufferGeometry(), m);
  partes.forEach((p) => p.dispose());
  g.castShadow = sombra;
  g.receiveShadow = true;
  return g;
}

/** O pedacinho de parquinho que aparece na cidade. */
export function parquinhoMini(): THREE.Group {
  const o = new Obra();
  o.cor(0xe0b878, 1, 'pedra').tubo(1.02, 1.05, 0.05, 0, 0, 0, 0, 0, 0, 40).cor(T.creme, 0.95, 'pedra').aro(1.02, 0.05, 0, 0.03, 0, Math.PI / 2, 0, 0, Math.PI * 2, 44);
  o.em(-0.42, 0.05, -0.3, () => { balancoPe(o); o.em(0, BALANCO.alto, 0, () => balancoCadeira(o), 0, 1, 0.22); }, 0.35, 0.36);
  o.em(0.5, 0.05, -0.12, () => escorregador(o), -0.35, 0.33);
  o.em(-0.1, 0.05, 0.62, () => { gangorraPe(o); o.em(0, GANGORRA.eixo, 0, () => { gangorraTabua(o); for (const l of [-1, 1]) o.em(GANGORRA.alca * l, 0, 0, () => alca(o), (-Math.PI / 2) * l); }, 0, 1, 0, 0.2); }, 0.12, 0.36);
  return o.fecha();
}

/** Um de cada brinquedo, para a foto dos botões. */
export function retratosParque(): [string, THREE.Object3D, number][] {
  const faz = (f: (o: Obra) => void) => { const o = new Obra(); f(o); return o.fecha(); };
  return [
    ['gangorra', faz((o) => { gangorraPe(o); o.em(0, GANGORRA.eixo, 0, () => { gangorraTabua(o); for (const l of [-1, 1]) o.em(GANGORRA.alca * l, 0.04, 0, () => alca(o), (-Math.PI / 2) * l); }, 0, 1, 0, 0.24); }), -0.35],
    ['balanco', faz((o) => { balancoPe(o); o.em(0, BALANCO.alto, 0, () => balancoCadeira(o), 0, 1, -0.3); }), -0.55],
    ['escorregador', faz(escorregador), -0.8],
    ['roda', faz((o) => { rodaPe(o); rodaDisco(o); }), 0.4],
  ];
}
