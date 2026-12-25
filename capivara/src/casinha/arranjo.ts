/** O que a criança pendura e põe no cômodo: cortina, quadro em relevo e um enfeite de chão. */
import * as THREE from 'three';
import { modelo, sombreia } from '../cenarios';
import type { Comodo, NomeComodo } from '../dados';
import { arcoIris, cruzQuadro } from './relevos';
import { Obra, coracao, estrela, laco } from '../festas/obra';
import { folha, flor } from '../festas/pecas';
import { tomDe } from './cores';

type P3 = [number, number, number];
/** Janela de cada cômodo (x, y, largura, altura) e o lugar do quadro e do enfeite de chão. */
export const LUGAR: Record<NomeComodo, { janela: [number, number, number, number]; quadro: P3; tam: number; canto: P3 }> = {
  cozinha: { janela: [-0.35, 3.05, 1.7, 1.35], quadro: [1.14, 2.12, -2.66], tam: 0.44, canto: [-1.22, 0, -0.62] },
  banho: { janela: [-0.3, 3.15, 1.4, 1.2], quadro: [0.86, 2.6, -2.66], tam: 0.56, canto: [-1.24, 0, -1.3] },
  quarto: { janela: [0.35, 3.05, 1.5, 1.35], quadro: [-0.74, 2.12, -2.66], tam: 0.5, canto: [-0.9, 0, -1.25] },
};
/* ---------- quadros: moldura de madeira com um desenho em relevo ---------- */
export const QUADROS: { id: string; nome: string; f?: (o: Obra) => void }[] = [
  { id: '', nome: 'Nenhum' },
  { id: 'arcoiris', nome: 'Arco-íris', f: (o) => { fundo(o, 0xbfe3f5); arcoIris(o); } },
  { id: 'coracao', nome: 'Coração', f: (o) => { fundo(o, 0xfbe6df); o.cor(0xe0607a, 0.6, 'pano').forma(coracao(), 0.3, 0, 0.02, 0.06, 0, 0, 0, 0.27, 0.16, 12).cor(0xf6b8c4, 0.6, 'pano').forma(coracao(), 0.3, -0.24, 0.24, 0.05, 0, 0, 0.3, 0.08, 0.16, 6).forma(coracao(), 0.3, 0.25, -0.22, 0.05, 0, 0, -0.3, 0.09, 0.16, 6); } },
  { id: 'cruz', nome: 'Cruz', f: (o) => { fundo(o, 0xf6ebcf); cruzQuadro(o); } },
  { id: 'sol', nome: 'Sol', f: (o) => { fundo(o, 0xcdeaf4); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; o.cor(i % 2 ? 0xf6b63c : 0xf2994a, 0.6).capsula(0.028, i % 2 ? 0.09 : 0.05, Math.cos(a) * 0.275, Math.sin(a) * 0.275, 0.05, 0, 0, a - 1.5708); } o.cor(0xf8cf55, 0.6).bola(0.2, 0, 0, 0.04, 1, 1, 0.42, 0, 0, 0, 28).cor(0x5a3520, 0.4).bola(0.021, -0.065, 0.03, 0.125).bola(0.021, 0.065, 0.03, 0.125).aro(0.055, 0.011, 0, -0.012, 0.118, 0, 0, Math.PI + 0.35, Math.PI - 0.7, 12).cor(0xf09a72, 0.8).bola(0.027, -0.115, -0.035, 0.105, 1, 0.8, 0.4).bola(0.027, 0.115, -0.035, 0.105, 1, 0.8, 0.4); } },
  { id: 'lua', nome: 'Boa noite', f: (o) => { fundo(o, 0x3f4f94); const s = new THREE.Shape(); s.absarc(0, 0, 0.24, 0.9, 5.6, false); s.absarc(0.12, 0.02, 0.19, 5.2, 1.25, true); o.cor(0xf8dc85, 0.6).forma(s, 0.05, -0.04, 0, 0.05, 0, 0, 0, 1, 0.014, 18); for (const [x, y, t] of [[0.2, 0.2, 0.075], [0.27, -0.1, 0.05], [-0.28, 0.26, 0.05], [0.13, -0.26, 0.045]]) o.cor(0xfff0c0, 0.6).forma(estrela(5, 0.5), 0.3, x, y, 0.05, 0, 0, 0.2, t, 0.1); } },
  { id: 'flores', nome: 'Flores', f: (o) => { fundo(o, 0xf5efdf); for (const [x, y, r, c] of [[-0.17, 0.12, 0.12, 0xe8708f], [0.16, 0.17, 0.13, 0xf4b942], [0.02, -0.03, 0.12, 0x8a7ad0]]) { o.cor(0x5a9a4c, 0.85).barra([x * 0.2, -0.33, 0.03], [x, y, 0.04], 0.014, 0.012, 6); flor(o, x, y, 0.07, r, c, c === 0xf4b942 ? 0xa8642c : 0xf6cf57); } folha(o, -0.06, -0.22, 0.04, 0.14, 0.9); folha(o, 0.06, -0.26, 0.04, 0.14, -0.9); } },
  { id: 'peixe', nome: 'Peixinho', f: (o) => { fundo(o, 0x9fd8e2); o.cor(0xf08a4b, 0.55).bola(0.19, -0.03, 0.02, 0.05, 1.25, 0.85, 0.4, 0, 0, 0, 24).cor(0xf6b06a, 0.6).forma(coracao(), 0.3, 0.25, 0.02, 0.05, 0, 0, -1.5708, 0.1, 0.14, 8).bola(0.07, 0.0, 0.0, 0.12, 1.2, 0.7, 0.35, 0, 0, 0.5).cor(0xffffff, 0.35).bola(0.036, -0.15, 0.06, 0.1).cor(0x33211a, 0.3).bola(0.019, -0.16, 0.062, 0.133); for (const [x, y, r] of [[-0.27, 0.2, 0.03], [-0.22, 0.29, 0.02], [-0.3, 0.12, 0.018]]) o.cor(0xf2fbff, 0.15).bola(r, x, y, 0.05); for (const [x, k] of [[-0.28, 0.2], [0.05, 0.13], [0.27, 0.24]]) for (const d of [-0.03, 0.03]) o.cor(0x4f9d6a, 0.8).fio([[x + d, -0.36, 0.04], [x + d * 2, -0.36 + k * 0.5, 0.05], [x + d * 0.6, -0.36 + k, 0.04]], 0.013, 8); } },
];
function fundo(o: Obra, cor: number): void {
  o.cor(cor, 0.95, 'pano').cubo(0.86, 0.86, 0.03, 0, -0.43, 0, 0, 0, 0, 0.01).cor(0xfdf8ec, 0.8);
  for (const l of [-1, 1]) o.cubo(0.07, 0.86, 0.045, 0.4 * l, -0.43, 0.012, 0, 0, 0, 0.006).cubo(0.86, 0.07, 0.045, 0, 0.4 * l - 0.035, 0.012, 0, 0, 0, 0.006);
  o.cor(0xa86a36, 0.7, 'madeira');
  for (const l of [-1, 1]) o.cubo(0.1, 1.06, 0.12, 0.48 * l, -0.53, 0.02, 0, 0, 0, 0.03).cubo(1.06, 0.1, 0.12, 0, 0.48 * l - 0.05, 0.021, 0, 0, 0, 0.03);
}
export function quadro(id: string): THREE.Object3D | null {
  const q = QUADROS.find((x) => x.id === id);
  if (!q?.f) return null;
  const o = new Obra();
  o.em(0, 0, 0, () => q.f!(o), 0, 1, 0, 0, 0.35);
  return o.fecha();
}

/* ---------- enfeites de chão ---------- */
const almofada = (o: Obra, c: number, x: number, y: number, z: number, t: number, ry = 0) => o.em(x, y, z, () => { o.cor(c, 0.95, 'pano').geo(fofa(), new THREE.Matrix4()).cor(0xffffff, 0.8, 'pano').bola(0.04, 0, 0.255, 0, 1, 0.5, 1); }, ry, t);
/** Almofada quadrada, cheia no meio e com os cantos puxados. */
function fofa(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55, r = Math.max(Math.abs(e(x)), Math.abs(e(z))); p.setXYZ(i, e(x) * 0.5, y * 0.24 * (1 - 0.35 * r ** 4) - (Math.hypot(x, z) < 0.16 && y > 0 ? 0.03 : 0), e(z) * 0.5); }
  g.computeVertexNormals();
  return g;
}
function cesto(o: Obra, corpo: number): void {
  o.cor(corpo, 0.95, 'palha').torno([[0.001, 0.02], [0.28, 0.02], [0.33, 0.1], [0.37, 0.4], [0.34, 0.42], [0.31, 0.38], [0.001, 0.34]], 0, 0, 0, 30);
  for (let i = 0; i < 6; i++) o.varia(0.09).aro(0.295 + i * 0.0145, 0.028, 0, 0.06 + i * 0.066, 0, Math.PI / 2, 0, 0, Math.PI * 2, 34);
  for (const l of [-1, 1]) o.cor(0x8a5a2e, 0.8, 'madeira').aro(0.09, 0.02, 0.37 * l, 0.42, 0, 0, Math.PI / 2, 0, Math.PI, 14);
}
export const CANTOS: { id: string; nome: string; f?: () => THREE.Object3D }[] = [
  { id: '', nome: 'Nenhum' },
  { id: 'planta', nome: 'Planta', f: () => modelo('pottedplant', 1.5) },
  { id: 'banquinho', nome: 'Banquinho', f: () => { const o = new Obra(); o.em(0, 0, 0, () => { o.cor(0xd9a062, 0.75, 'madeira').tubo(0.3, 0.29, 0.07, 0, 0.5, 0, 0, 0, 0, 34); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; o.barra([Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27], [Math.cos(a) * 0.17, 0.52, Math.sin(a) * 0.17], 0.034, 0.042, 12); } o.aro(0.21, 0.02, 0, 0.2, 0, Math.PI / 2); }, 0, 1, 0, 0, 0.5); almofada(o, 0x8cc6ea, 0, 0.62, 0, 0.56, 0.3); return o.fecha(); } },
  { id: 'almofadas', nome: 'Almofadas', f: () => { const o = new Obra(); o.em(0, 0, 0, () => { almofada(o, 0xe88a9e, -0.02, 0.17, 0, 0.78, 0.2); almofada(o, 0xf4c95e, 0.03, 0.46, 0, 0.68, -0.3); almofada(o, 0x8fcdb6, -0.02, 0.7, 0.01, 0.58, 0.5); }, 0, 1, 0, 0, 0.5); return o.fecha(); } },
  { id: 'luminaria', nome: 'Luz de pé', f: () => modelo('lamproundfloor', 1.75) },
  { id: 'laranjas', nome: 'Laranjas', f: () => { const o = new Obra(); cesto(o, 0xd9ad68); const g = o.fecha(); [[0, 0.44, 0], [0.17, 0.42, 0.08], [-0.16, 0.42, 0.1], [0.02, 0.42, -0.18], [0.04, 0.57, 0.05]].forEach(([x, y, z], i) => g.add(modelo('c_laranja', 0.24, x, y - 0.1, z, i))); return g; } },
  { id: 'brinquedos', nome: 'Brinquedos', f: () => { const o = new Obra(); cesto(o, 0xb98fd0); o.em(0.05, 0.52, 0, () => o.cor(0x57a8e0, 0.4).bola(0.17, -0.14, 0, 0.05, 1, 1, 1, 0, 0, 0, 24).cor(0xffffff, 0.4).aro(0.171, 0.022, -0.14, 0, 0.05, 1.2, 0.3).cor(0xf4c04a, 0.7, 'madeira').cubo(0.18, 0.18, 0.18, 0.12, -0.06, 0.04, 0.3, 0.5, 0.2).cor(0xe26d6d, 0.7, 'madeira').cubo(0.15, 0.15, 0.15, 0.04, 0.05, -0.12, 0.2, 0.2, 0.5)); laco(o, 0, 0.3, 0.37, 0.13, 0xfff0d0); return o.fecha(); } },
];
export const canto = (id: string): THREE.Object3D | null => CANTOS.find((x) => x.id === id)?.f?.() ?? null;

/* ---------- cortina ---------- */
/** Duas folhas de pano com pregas, presas de lado por um laço, e o varão de madeira. */
function cortina(c: NomeComodo): THREE.Group {
  const [x, y, w, h] = LUGAR[c].janela, g = new THREE.Group();
  g.name = 'cortina';
  const pano = sombreia(new THREE.MeshStandardMaterial({ name: 'cortina', color: 0xffffff, roughness: 0.95, side: THREE.DoubleSide }), 'tecido');
  const alto = h + 0.2, larga = w * 0.42;
  for (const l of [-1, 1]) {
    const f = new THREE.PlaneGeometry(1, 1, 60, 26), p = f.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5, v = 0.5 - p.getY(i);
      // aberta em cima, apertada no laço e solta de novo na barra
      const a = v < 0.66 ? 1 - 0.62 * THREE.MathUtils.smoothstep(v, 0.05, 0.66) : 0.38 + 0.3 * THREE.MathUtils.smoothstep(v, 0.66, 1);
      const cai = 0.09 * u * Math.sin(Math.min(1, v / 0.66) * Math.PI) * larga;
      p.setXYZ(i, l * (w / 2 + 0.17 - u * larga * a), h / 2 + 0.17 - v * alto - cai, 0.032 * Math.sin(u * 6.283 * 5 + v * 1.5) * (0.5 + 0.5 * a) + 0.02 * Math.sin(v * 3));
    }
    f.computeVertexNormals();
    const m = new THREE.Mesh(f, pano);
    m.position.set(x, y, -2.54);
    m.castShadow = m.receiveShadow = true;
    m.name = 'cortina';
    g.add(m);
  }
  const o = new Obra();
  o.cor(0xa86a36, 0.6, 'madeira').barra([x - w / 2 - 0.3, y + h / 2 + 0.2, -2.53], [x + w / 2 + 0.3, y + h / 2 + 0.2, -2.53], 0.028).bola(0.055, x - w / 2 - 0.32, y + h / 2 + 0.2, -2.53).bola(0.055, x + w / 2 + 0.32, y + h / 2 + 0.2, -2.53);
  for (const l of [-1, 1]) for (let i = 0; i < 6; i++) o.cor(0xd9a85c, 0.4).aro(0.042, 0.01, x + l * (w / 2 + 0.13 - i * larga * 0.18), y + h / 2 + 0.19, -2.53, 0, Math.PI / 2, 0, Math.PI * 2, 12);
  for (const l of [-1, 1]) o.cor(0xfff3dc, 0.8, 'pano').aro(0.115, 0.02, x + l * (w / 2 + 0.03), y + h / 2 + 0.17 - alto * 0.66, -2.54, Math.PI / 2, 0, 0, Math.PI * 2, 18, 1, 0.5, 1);
  g.add(o.fecha());
  return g;
}

/** Junta tudo o que foi escolhido para o cômodo num grupo só. */
export function arranja(c: NomeComodo, q: Comodo = {}): THREE.Group {
  const g = new THREE.Group(), L = LUGAR[c];
  g.name = 'arranjo';
  if (tomDe(q.cores?.['janela.cortina'])) g.add(cortina(c));
  const a = quadro(q.quadro ?? '');
  if (a) { a.name = 'quadro'; a.position.set(...L.quadro); a.scale.setScalar(L.tam); g.add(a); }
  const b = canto(q.canto ?? '');
  if (b) { const p = new THREE.Group(); p.name = 'canto'; p.add(b); p.position.set(...L.canto); g.add(p); }
  return g;
}
/** Só a geometria feita na hora é jogada fora; a dos modelos é dividida com o resto do jogo. */
export function desarranja(g: THREE.Object3D): void {
  const proprias: THREE.Object3D[] = [];
  g.traverse((o) => { if (o.name === 'obra' || (o.name === 'cortina' && (o as THREE.Mesh).isMesh)) proprias.push(o); });
  proprias.forEach((o) => (o as THREE.Mesh).geometry.dispose());
  g.removeFromParent();
}
