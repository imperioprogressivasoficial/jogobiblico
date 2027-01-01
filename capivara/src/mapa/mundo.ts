/** O mundo em volta da cidade, que só aparece de cima: a ilha, o mar, as montanhas com a arca, a fazenda, a vilinha, a floresta. */
import * as THREE from 'three';
import { Obra, economia, solta3D, tempo } from '../festas/obra';

type P2 = [number, number];
const VERDE = 0x62b033, AREIA = 0xe8cf9b;
/** O contorno da ilha, em volta dos seis bairros. O pedaço da Praia já tem areia e mar próprios. */
const COSTA: P2[] = [[-42, -5], [-40.5, -17], [-39, -29], [-31, -39], [-18, -43.5], [-4, -43], [7, -41.5], [12.4, -37], [12.8, -23], [13.6, -13.5], [18, -8.9], [25, -8], [33, -8], [38, -4.6], [39.4, 2], [37.5, 10], [31, 15.5], [21, 18], [10, 17], [-2, 19], [-14, 17.6], [-26, 19.5], [-36, 16], [-41, 7]];
/** A mesma volta, mais para fora (ou para dentro). */
function contorno(sobra: number): THREE.Shape {
  const c = new THREE.CatmullRomCurve3(COSTA.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal').getSpacedPoints(120);
  c.pop();
  const l = c.map((p, i) => { const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length], n = new THREE.Vector2(b.z - a.z, a.x - b.x).normalize(), q = sobra * (1 + 0.16 * Math.sin(i * 0.42) + 0.08 * Math.sin(i * 0.97)); return new THREE.Vector2(p.x + n.x * q, -(p.z + n.y * q)); });
  return new THREE.Shape(l);
}
/** A beirada da Praia vista do alto: tampa o mar de perto, que é um retângulo, e emenda com o contorno da ilha. */
function baia(): THREE.Mesh[] {
  const c = new THREE.CatmullRomCurve3(COSTA.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal').getSpacedPoints(240).filter((p, i, l) => i < l.length - 1 && p.x > 9.5 && p.z < 3.5);
  const n = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; return new THREE.Vector2(b.z - a.z, a.x - b.x).normalize(); });
  const fita = (de: (p: THREE.Vector3) => number, ate: number, cor: THREE.Color, y: number, brilho: number): THREE.Mesh => {
    const v: number[] = [], f: number[] = [];
    c.forEach((p, i) => { for (const q of [de(p), ate]) v.push(p.x + n[i].x * q, 0, p.z + n[i].y * q); if (i) { const k = i * 2; f.push(k - 2, k, k - 1, k, k + 1, k - 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(f);
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, roughness: brilho, transparent: true })); if (cor.getHex() !== AREIA) limpo(o.material as THREE.Material); o.position.y = y; o.receiveShadow = true; o.renderOrder = 10 - Math.round((y - 0.1) * 100); return o;
  };
  return [fita((p) => (p.z > -10 && p.x > 15 ? -5 : p.x > 15 ? -3.4 : -0.3), 1.6, new THREE.Color(AREIA), 0.16, 1), fita(() => 1.6, 1.95, new THREE.Color(0xf2fbfa), 0.15, 1), fita(() => 1.95, 3.6, RASO, 0.14, 0.5), fita(() => 3.6, 6.5, MEIO, 0.13, 0.45), fita(() => 6.5, 34, FUNDO, 0.12, 0.35)];
}
const FUNDO = new THREE.Color(0.026, 0.215, 0.33), MEIO = new THREE.Color(0.045, 0.32, 0.4), RASO = new THREE.Color(0.12, 0.52, 0.52);
const CINZA = new THREE.Color(0x9aa6b8);
const limpo = <M extends THREE.Material>(m: M): M => { m.userData.limpo = true; return m; };
const liso = (cor: THREE.ColorRepresentation, brilho = 1): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: cor, roughness: brilho });
function chapa(g: THREE.BufferGeometry, m: THREE.Material, y: number): THREE.Mesh { const o = new THREE.Mesh(g.rotateX(-Math.PI / 2), m); o.position.y = y; o.receiveShadow = true; return o; }

/* ---------- plantas ---------- */
const FOLHA = [0x3f8f3a, 0x4d9d3d, 0x5aa945, 0x387f3a], PINHO = [0x2f7550, 0x2a6a49, 0x3a8058];
function arvore(o: Obra, x: number, z: number, t: number): void {
  o.cor(0x8a5c3a).tubo(0.07 * t, 0.1 * t, 0.5 * t, x, 0, z, 0, 0, 0, 6).cor(o.um(FOLHA), 0.95).varia(0.08);
  o.bola(0.42 * t, x, 0.86 * t, z, 1, 0.95, 1, 0, o.s(0, 3), 0, 9).bola(0.29 * t, x + 0.26 * t, 0.7 * t, z + 0.1 * t, 1, 0.9, 1, 0, 0, 0, 8).bola(0.27 * t, x - 0.25 * t, 0.76 * t, z - 0.06 * t, 1, 0.9, 1, 0, 0, 0, 8);
}
function pinho(o: Obra, x: number, z: number, t: number): void {
  o.cor(0x7a5236).tubo(0.06 * t, 0.08 * t, 0.3 * t, x, 0, z, 0, 0, 0, 6).cor(o.um(PINHO), 0.95).varia(0.08);
  o.tubo(0, 0.42 * t, 0.7 * t, x, 0.22 * t, z, 0, o.s(0, 3), 0, 8).tubo(0, 0.33 * t, 0.62 * t, x, 0.58 * t, z, 0, o.s(0, 3), 0, 8).tubo(0, 0.23 * t, 0.5 * t, x, 0.94 * t, z, 0, 0, 0, 8);
}
function coqueiro(o: Obra, x: number, z: number, t: number): void {
  const d = o.s(-0.22, 0.22) * t;
  o.cor(0xb98755).barra([x, 0, z], [x + d, 1.25 * t, z + 0.1 * t], 0.09 * t, 0.06 * t, 6).cor(o.um([0x5cb84a, 0x52ab48, 0x6ac255]), 0.85);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + d * 3; o.bola(0.46 * t, x + d + Math.cos(a) * 0.38 * t, 1.22 * t, z + 0.1 * t + Math.sin(a) * 0.38 * t, 1, 0.16, 0.36, 0, -a, -0.42, 7); }
  o.cor(0x8a5c3a).bola(0.1 * t, x + d + 0.08 * t, 1.12 * t, z + 0.22 * t, 1, 1, 1, 0, 0, 0, 6);
}
/** Espalha sem encostar em estrada nem em quem já está lá. */
function espalha(o: Obra, [x0, z0, x1, z1]: [number, number, number, number], n: number, folga: number, faz: (x: number, z: number) => void, livre: (x: number, z: number) => boolean = () => true): void {
  const ja: P2[] = [];
  for (let i = 0; i < n * 8 && ja.length < n; i++) { const x = o.s(x0, x1), z = o.s(z0, z1); if (!livre(x, z) || ja.some(([a, b]) => Math.hypot(a - x, b - z) < folga)) continue; ja.push([x, z]); faz(x, z); }
}

/* ---------- montanhas ---------- */
/** Montanha gordinha de desenho, com o gelo acompanhando as pedras. */
function monte(o: Obra, x: number, z: number, r: number, h: number, cor: number, neve = 0.6): void {
  const f = o.s(0, 9), jeito = (a: number, k: number) => 1 + 0.13 * Math.sin(a * 3 + f) * (1 - k) + 0.09 * Math.sin(a * 5 + f * 2 + k * 5);
  const cone = (de: number, sobra: number, dente: number) => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 18, 7, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)); let k = p.getY(i) + 0.5;
      if (k < 0.02) k = dente * Math.max(0, Math.sin(a * 6 + f)); // a beirada do gelo é recortada
      k = de + (1 - de) * k;
      const q = r * (Math.pow(1 - k, 1.12) * 0.94 + 0.06 * (k < 0.999 ? 1 : 0)) * jeito(a, k) + sobra;
      p.setXYZ(i, Math.cos(a) * q, h * (k - 0.08 * Math.pow(k, 6)) + sobra, Math.sin(a) * q);
    }
    g.computeVertexNormals(); return g;
  };
  o.cor(cor, 0.95, 'pedra').geo(cone(0, 0, 0), new THREE.Matrix4().makeTranslation(x, 0, z));
  if (neve < 1) o.cor(0xf7fbff, 0.7).geo(cone(neve, 0.07, 0.3), new THREE.Matrix4().makeTranslation(x, 0, z));
}
/** A arca descansando no alto, com o arco-íris por cima. */
function arca(o: Obra): void {
  o.cor(0xa86b3c, 0.9, 'madeira').geo((() => { const g = new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 1.35, 1.8); g.scale(1.75, 0.85, 0.72); return g; })(), new THREE.Matrix4().makeTranslation(0, 0.72, 0));
  o.cor(0x8a5530, 0.9, 'madeira').cubo(3.3, 0.12, 1.3, 0, 0.84, 0).cor(0xc98a50, 0.9, 'madeira').cubo(1.9, 0.62, 0.86, 0, 0.94, 0).cor(0xd9574a, 0.85);
  for (const l of [-1, 1]) o.cubo(2.2, 0.07, 0.68, 0, 1.6, 0.25 * l, 0.6 * l);
  o.cor(0x5a3520); for (const x of [-0.6, 0, 0.6]) o.cubo(0.24, 0.26, 0.04, x, 1.12, 0.43);
  // a girafa e o elefante olhando para fora
  o.cor(0xf0bd52).barra([-1.25, 0.9, 0.1], [-1.4, 1.95, 0.15], 0.1, 0.08, 7).bola(0.16, -1.47, 2.0, 0.2, 1.4, 0.9, 0.9, 0, 0, 0, 8).cor(0x9aa7b5).bola(0.3, 1.25, 1.2, 0.1, 1, 1, 1, 0, 0, 0, 10).bola(0.17, 1.2, 1.24, 0.36, 0.4, 1.1, 1, 0, 0.5, 0, 8);
}
function arcoIris(o: Obra, r: number): void { [0xef5b5b, 0xf6a04a, 0xf8d84f, 0x6cc46a, 0x55a6e8, 0x9a78d8].forEach((c, i) => o.cor(c, 0.6, 'liso', 0.35).aro(r - i * 0.24, 0.125, 0, 0, 0, 0, 0, 0, Math.PI, 30)); }

/* ---------- casas e coisas ---------- */
function casinha(o: Obra, x: number, z: number, ry: number, cor: number, teto: number, t = 1): void {
  o.em(x, 0, z, () => {
    o.cor(cor, 0.9).cubo(1.15, 0.8, 0.95, 0, 0, 0).cor(teto, 0.85);
    for (const l of [-1, 1]) o.cubo(1.35, 0.08, 0.78, 0, 0.98, 0.28 * l, 0.72 * l);
    o.cor(cor, 0.9).em(0, 0.8, 0, () => { const s = new THREE.Shape(); s.moveTo(-0.45, 0); s.lineTo(0.45, 0); s.lineTo(0, 0.4); s.closePath(); for (const l of [-1, 1]) o.forma(s, 0.04, 0.53 * l, 0, 0, 0, Math.PI / 2, 0, 1, 0); });
    o.cor(0x7a4a2c).cubo(0.24, 0.42, 0.04, 0, 0, 0.48).cor(0xfff2b8, 0.6, 'liso', 0.25); for (const l of [-1, 1]) o.cubo(0.22, 0.22, 0.04, 0.36 * l, 0.3, 0.48);
    o.cor(0xc9b49a).cubo(0.16, 0.36, 0.16, 0.34, 1.05, -0.14);
  }, ry, t);
}
function celeiro(o: Obra): void {
  o.cor(0xd2473c, 0.9, 'madeira').cubo(2.1, 1.25, 1.7).cor(0xf7efe0, 0.9);
  o.cubo(0.8, 0.86, 0.05, 0, 0, 0.86).cor(0xb23a31).cubo(0.68, 0.74, 0.06, 0, 0.04, 0.87).cor(0xf7efe0); for (const l of [-1, 1]) o.barra([-0.32 * l, 0.06, 0.91], [0.32 * l, 0.76, 0.91], 0.035, 0.035, 5);
  o.cor(0x6f7a88, 0.8); for (const l of [-1, 1]) { o.cubo(2.35, 0.09, 0.78, 0, 1.4, 0.7 * l, 1.0 * l).cubo(2.35, 0.09, 0.72, 0, 1.78, 0.26 * l, 0.42 * l); }
  o.cor(0xd2473c, 0.9, 'madeira'); for (const l of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-0.84, 0); s.lineTo(0.84, 0); s.lineTo(0.52, 0.45); s.lineTo(0, 0.66); s.lineTo(-0.52, 0.45); s.closePath(); o.forma(s, 0.05, 1.02 * l, 1.23, 0, 0, Math.PI / 2, 0, 1, 0); }
  o.cor(0xdfe4e8, 0.6).tubo(0.42, 0.42, 1.9, 1.75, 0, -0.2, 0, 0, 0, 14).cor(0x9fb0bf, 0.6).bola(0.43, 1.75, 1.9, -0.2, 1, 0.6, 1, 0, 0, 0, 14);
}
function farol(o: Obra): void {
  o.cor(0x9c948a, 0.95, 'pedra').tubo(1.0, 1.35, 0.5, 0, 0, 0, 0, 0, 0, 12);
  for (let i = 0; i < 5; i++) o.cor(i % 2 ? 0xf7f1e6 : 0xe0564a, 0.8).tubo(0.62 - (i + 1) * 0.055, 0.62 - i * 0.055, 0.66, 0, 0.5 + i * 0.66, 0, 0, 0, 0, 16);
  o.cor(0x4a5563).tubo(0.55, 0.5, 0.1, 0, 3.8, 0, 0, 0, 0, 16).cor(0xfff0a8, 0.3, 'liso', 0.8).tubo(0.27, 0.27, 0.42, 0, 3.9, 0, 0, 0, 0, 12).cor(0xe0564a, 0.7).tubo(0.05, 0.42, 0.36, 0, 4.32, 0, 0, 0, 0, 14).halo(0, 4.1, 0, 0xffe9a0, 2.6, 0, 0.6);
}
function castelo(o: Obra): void {
  const p = 0xe9ddca, t = 0x7c6bc4;
  o.cor(p, 0.95, 'pedra').cubo(3.2, 1.3, 2.4).cubo(1.5, 2.1, 1.3, 0, 0, -0.3);
  for (const x of [-1.7, 1.7]) for (const z of [-1.2, 1.2]) { o.cor(p, 0.95, 'pedra').tubo(0.42, 0.46, 1.9, x, 0, z, 0, 0, 0, 12).cor(t, 0.8).tubo(0, 0.56, 0.95, x, 1.9, z, 0, 0, 0, 14); }
  o.cor(t, 0.8).tubo(0, 1.06, 1.1, 0, 2.1, -0.3, 0, 0.785, 0, 4); o.cor(0x7a4a2c, 0.9, 'madeira').cubo(0.7, 0.85, 0.08, 0, 0, 1.2).cor(0xf0b64a, 0.6); for (const x of [-0.9, 0.9]) o.cubo(0.24, 0.34, 0.05, x, 0.55, 1.2);
  o.cor(0xffd75e, 0.6).bola(0.1, 0, 3.25, -0.3, 1, 1, 1, 0, 0, 0, 8);
}
function circo(o: Obra): void {
  for (let i = 0; i < 14; i++) o.cor(i % 2 ? 0xfdf4e2 : 0xe0564a, 0.85, 'pano').geo(new THREE.CylinderGeometry(1.7, 1.55, 1, 2, 1, true, (i / 14) * 6.2832, 6.2832 / 14), new THREE.Matrix4().makeTranslation(0, 0.5, 0)).geo(new THREE.CylinderGeometry(0.06, 1.9, 1.35, 2, 1, true, (i / 14) * 6.2832, 6.2832 / 14), new THREE.Matrix4().makeTranslation(0, 1.66, 0));
  o.cor(0xf0b64a).tubo(0.03, 0.03, 0.7, 0, 2.3, 0, 0, 0, 0, 6).cor(0x4f86b8).cubo(0.4, 0.22, 0.03, 0.22, 2.75, 0);
}
function barco(o: Obra, casco: number, vela: number): void {
  o.cor(casco, 0.8).geo((() => { const g = new THREE.SphereGeometry(1, 12, 6, 0, 6.2832, 1.5, 1.6); g.scale(0.85, 0.5, 0.36); return g; })(), new THREE.Matrix4().makeTranslation(0, 0.32, 0)).cor(0xc98a50, 0.9, 'madeira').cubo(1.5, 0.05, 0.58, 0, 0.34, 0).tubo(0.03, 0.035, 1.7, 0.05, 0.35, 0, 0, 0, 0, 6);
  const v = (l: number, h: number) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(l, 0.06); s.quadraticCurveTo(l * 0.55, h * 0.45, 0, h); s.closePath(); return s; };
  o.cor(vela, 0.9, 'pano').forma(v(0.72, 1.35), 0.02, 0.1, 0.55, 0, 0, 0.15, 0, 1, 0).cor(0xfdf4e2, 0.9, 'pano').forma(v(-0.6, 1.15), 0.02, 0, 0.55, 0, 0, 0.15, 0, 1, 0);
}
function balao(o: Obra, a: number, b: number): void {
  for (let i = 0; i < 12; i++) o.cor(i % 2 ? a : b, 0.75, 'pano').geo((() => { const g = new THREE.SphereGeometry(1, 2, 9, (i / 12) * 6.2832, 6.2832 / 12); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), q = y < 0 ? 1 - 0.55 * y * y : 1; p.setXYZ(k, p.getX(k) * q, y * 1.14, p.getZ(k) * q); } g.computeVertexNormals(); return g; })(), new THREE.Matrix4().makeTranslation(0, 1.9, 0));
  o.cor(0x8a5530, 0.9, 'madeira').cubo(0.42, 0.32, 0.42, 0, 0.06, 0); o.cor(0x5a4632); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) o.barra([x, 0.36, z], [x * 1.9, 0.92, z * 1.9], 0.012, 0.012, 4);
}
function carrinho(o: Obra, cor: number): void { o.cor(cor, 0.5).cubo(0.86, 0.24, 0.44, 0, 0.1, 0, 0, 0, 0, 0.08).cor(0xe9f4fb, 0.4).cubo(0.46, 0.2, 0.38, -0.04, 0.33, 0, 0, 0, 0, 0.07).cor(cor, 0.5).cubo(0.4, 0.05, 0.36, -0.04, 0.52, 0).cor(0x333a44); for (const x of [-0.26, 0.26]) o.barra([x, 0.1, -0.23], [x, 0.1, 0.23], 0.1, 0.1, 9); }
function baleia(o: Obra): void {
  o.cor(0x4f7fae, 0.5).bola(1, 0, 0.1, 0, 1.5, 0.75, 0.8, 0, 0, 0, 16).cor(0xe6eef5, 0.6).bola(0.95, 0.12, -0.08, 0, 1.4, 0.62, 0.74, 0, 0, 0, 14).cor(0x4f7fae, 0.5).barra([-1.2, 0.2, 0], [-2.1, 0.75, 0], 0.36, 0.12, 9);
  for (const l of [-1, 1]) o.bola(0.42, -2.2, 0.85, 0.32 * l, 0.6, 0.16, 1.1, 0.2 * l, 0.4 * l, 0, 9).cor(0x2a2320, 0.3).bola(0.07, 1.0, 0.28, 0.58 * l, 1, 1, 1, 0, 0, 0, 7).cor(0x4f7fae, 0.5);
}

/* ---------- a chuva vista do alto ---------- */
/** O pedaço da ilha que está na tela: o meio, meia largura, a altura e quanto mede um ponto da tela lá embaixo. */
export interface Vista { x: number; z: number; larga: number; alto: number; ponto: number }
/** Chuva do tamanho do que aparece: de perto ou com a ilha inteira na tela, o pingo tem sempre o mesmo tamanho para o olho. */
class ChuvaDoAlto {
  readonly g = new THREE.Group();
  private u = { uT: tempo, uM: { value: new THREE.Vector4(0, 0, 4, 9) }, uP: { value: 0.014 }, uF: { value: 0 } };
  constructor(leve: boolean) {
    const inst = (base: THREE.BufferGeometry, n: number, vert: string, frag: string): void => {
      const b = new THREE.InstancedBufferGeometry(); b.index = base.index; b.setAttribute('position', base.attributes.position);
      b.setAttribute('aS', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, () => Math.random()), 4));
      const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        // cada pingo cai num lugar novo; quem sai por um lado da tela volta pelo outro, então andar com o mapa não leva a chuva junto
        vertexShader: `attribute vec4 aS; varying vec2 vQ; varying float vA; uniform float uT, uP, uF; uniform vec4 uM;
          vec2 cai(float k) { vec2 c = uM.zw * 2., q = fract(aS.xz + floor(k) * vec2(.379, .617)) * c; return uM.xy + mod(q - uM.xy, c) - uM.zw; }
          void main() { vQ = position.xy; ${vert} }`,
        fragmentShader: `varying vec2 vQ; varying float vA; uniform float uF; void main() { ${frag} \n#include <colorspace_fragment>\n}` }));
      m.frustumCulled = false; m.renderOrder = 58; m.raycast = () => {}; this.g.add(m);
    };
    // o dia fecha um pouco e a sombra das nuvens passa devagar por cima de tudo
    const veu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, depthTest: false,
      vertexShader: 'varying vec2 vC; uniform vec4 uM; void main() { vec2 q = uM.xy + position.xy * uM.zw * vec2(1.3, 1.5); vC = q; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(q.x, 0., q.y, 1.); }',
      fragmentShader: 'varying vec2 vC; uniform float uT, uF; void main() { vec2 p = vC * .16 + vec2(uT * .035, uT * .012); float n = sin(p.x + sin(p.y * 1.7) * .8) + sin(p.y * 1.3 - p.x * .6 + 2.) * .8; gl_FragColor = vec4(.035, .075, .16, uF * (.2 + .13 * smoothstep(-.3, 1.3, n)));\n#include <colorspace_fragment>\n}' }));
    veu.material.side = THREE.DoubleSide; veu.frustumCulled = false; veu.renderOrder = 57; veu.raycast = () => {}; this.g.add(veu);
    inst(new THREE.PlaneGeometry(1, 1), leve ? 230 : 480, `float k = uT * (1.15 + .5 * aS.w) + aS.y * 9., t = fract(k), y = uP * 330. * (1. - t); vec2 q = cai(k); vec3 p = vec3(q.x + y * .14, y, q.y), r = vec3(.14, 1., 0.) * uP * (34. + 30. * aS.w);
      vec4 a = viewMatrix * modelMatrix * vec4(p, 1.), b = viewMatrix * modelMatrix * vec4(p + r, 1.), e = mix(a, b, position.y + .5); e.x += position.x * uP * (1.9 + aS.w); vA = smoothstep(0., .12, t) * (.6 + .4 * aS.w); gl_Position = projectionMatrix * e;`,
      'float b = (1. - abs(vQ.x) * 1.7) * smoothstep(.5, -.35, vQ.y); gl_FragColor = vec4(.9, .95, 1., b * vA * uF);');
    inst(new THREE.PlaneGeometry(2, 2), leve ? 70 : 140, `float k = uT * (.9 + .5 * aS.w) + aS.y * 7., t = fract(k); vec2 q = cai(k); vec3 p = vec3(q.x, .06, q.y); p.xz += position.xy * uP * (1.5 + 8. * t); vA = 1. - t; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.);`,
      'float d = length(vQ); gl_FragColor = vec4(.93, .97, 1., .75 * vA * uF * smoothstep(.55, .8, d) * smoothstep(1., .85, d));');
  }
  mostra(v: Vista, forca: number): void { this.u.uM.value.set(v.x, v.z - v.alto * 0.08, v.larga * 1.35, v.alto * 0.85); this.u.uP.value = v.ponto; this.u.uF.value = forca; }
}

/* ---------- o mundo ---------- */
/** Uma peça que cresce quando a câmera sobe: `de` é a altura do mapa (0 a 1) em que começa. */
interface Peca { g: THREE.Object3D; de: number; k: number }
export class Mundo {
  readonly grupo = new THREE.Group();
  pronto = false;
  private pecas: Peca[] = [];
  private fila: (() => void)[] = [];
  private mexe: ((t: number, dt: number) => void)[] = [];
  private t = 0;
  private nuvens = new THREE.Group();
  private praia: THREE.Mesh[] = [];
  constructor() {
    this.grupo.name = 'mundo'; this.grupo.visible = false;
    const poe = (de: number, faz: (o: Obra) => void, x = 0, z = 0): THREE.Group => { const o = new Obra(); o.quina = 0.05; faz(o); const g = o.fecha(); g.position.set(x, 0, z); this.grupo.add(g); this.pecas.push({ g, de, k: 0 }); g.scale.y = 0.001; return g; };
    const [n, meia] = economia.leve ? [0.5, true] : [1, false];
    // o mar e o contorno da ilha, um por cima do outro
    this.fila.push(() => {
      const mar = chapa(new THREE.PlaneGeometry(420, 420), limpo(new THREE.MeshStandardMaterial({ color: FUNDO, roughness: 0.35 })), -0.5);
      const raso2 = chapa(new THREE.ShapeGeometry(contorno(6.5)), limpo(liso(MEIO, 0.45)), -0.36), raso = chapa(new THREE.ShapeGeometry(contorno(3.6)), limpo(liso(RASO, 0.5)), -0.27);
      const espuma = chapa(new THREE.ShapeGeometry(contorno(1.95)), limpo(liso(0xf2fbfa)), -0.18), areia = chapa(new THREE.ShapeGeometry(contorno(1.6)), liso(AREIA), -0.1), grama = chapa(new THREE.ShapeGeometry(contorno(0)), liso(VERDE), -0.012);
      this.grupo.add(mar, raso2, raso, espuma, areia, grama); this.praia = baia(); this.grupo.add(...this.praia);
      this.mexe.push((t) => { espuma.position.y = -0.18 + Math.sin(t * 0.9) * 0.02; espuma.scale.setScalar(1 + Math.sin(t * 0.9) * 0.0035); });
      // as ruas que ficavam soltas agora dão a volta
      const via = (w: number, d: number, x: number, z: number, cor: number, y: number) => { const o = chapa(new THREE.PlaneGeometry(w, d), limpo(liso(cor)), y); o.position.set(x, y, z); this.grupo.add(o); };
      for (const [a, b, z] of [[-27.6, 18.6, 12], [-27.6, 9.6, -28]]) { via(b - a, 1.2, (a + b) / 2, z, 0xf0dcb4, 0.01); via(b - a - 0.24, 0.96, (a + b) / 2, z, 0x6f7480, 0.016); }
    });
    // montanhas lá no fundo, com a arca no pico
    this.fila.push(() => { poe(0.12, (o) => { monte(o, -9, -36, 6.2, 8.2, 0x8f8a84); monte(o, -17.5, -37, 5.2, 6.4, 0x9a9288, 0.62); monte(o, -1.5, -37.5, 4.8, 5.2, 0x958d86, 0.64); monte(o, -25, -35.5, 4.8, 5.4, 0x8b8a88, 0.6); monte(o, 5, -37, 3.6, 3.5, 0x8fa07a, 1); monte(o, -31.5, -31.5, 4.2, 3.8, 0x7fa06a, 1); monte(o, -13.4, -33.2, 3.2, 3.4, 0x7f9a6c, 1); }); });
    this.fila.push(() => { poe(0.3, (o) => { o.em(0, 0, 0, () => arca(o), 0.35, 1.15); }, -9, -35.6).position.y = 7.15; const g = poe(0.55, (o) => { arcoIris(o, 5.4); }, -9, -36.4); g.position.y = 5.6; });
    // cachoeira, lago e barquinho
    this.fila.push(() => {
      const agua = limpo(new THREE.MeshStandardMaterial({ color: 0x3fa7dc, roughness: 0.25 })), lago = (r: number, x: number, z: number, y: number, m: THREE.Material, s = 0.72) => { const o = chapa(new THREE.CircleGeometry(r, 36), m, y); o.scale.set(1, 1, s); o.position.set(x, y, z); this.grupo.add(o); return o; };
      lago(3.05, -13.4, -20.5, 0.004, liso(AREIA)); lago(2.75, -13.4, -20.5, 0.02, agua);
      const rio = new THREE.Shape(); rio.moveTo(-14.0, 30.5); rio.bezierCurveTo(-14.9, 27, -12.9, 25.5, -13.9, 22); rio.lineTo(-12.9, 22); rio.bezierCurveTo(-11.8, 25.5, -13.9, 27, -12.9, 30.5); rio.closePath(); this.grupo.add(chapa(new THREE.ShapeGeometry(rio), agua, 0.022));
      poe(0.35, (o) => { o.cor(0x8f8a84, 0.95, 'pedra').cubo(2.6, 2.5, 1.2, 0, 0, -0.75, 0, 0, 0, 0.35).cor(0x6cc4ee, 0.35).cubo(1.05, 2.45, 0.14, 0, 0.12, -0.08, 0, 0, 0, 0.06).cor(0xf4fbff, 0.4, 'liso', 0.1); for (let i = 0; i < 4; i++) o.cubo(0.1, 2.2, 0.06, -0.36 + i * 0.24, 0.2, 0.0, 0, 0, 0, 0.02); for (let i = 0; i < 5; i++) o.bola(0.3, -0.6 + i * 0.3, 0.1, 0.25 + (i % 2) * 0.14, 1, 0.6, 1, 0, 0, 0, 8); }, -13.4, -30.6);
      const b = poe(0.4, (o) => { o.em(0, 0, 0, () => barco(o, 0xe0564a, 0xf6cf4f), 0, 0.72); }, -13.4, -20.5);
      this.mexe.push((t) => { b.position.x = -13.4 + Math.cos(t * 0.16) * 1.3; b.position.z = -20.5 + Math.sin(t * 0.16) * 0.7; b.rotation.y = -t * 0.16 - Math.PI / 2; });
    });
    // florestas
    const ruas = [-27, -18, -9, 0, 9, 18], fora = (x: number) => ruas.every((r) => Math.abs(x - r) > 1.25);
    this.fila.push(() => { poe(0.16, (o) => espalha(o, [-38, -27, -28.4, -10], 46 * n, 1.05, (x, z) => pinho(o, x, z, o.s(1.1, 1.8)), (x, z) => Math.hypot(x + 33.5, z + 17) > 3.4 && !(x > -29 && z > -11))); });
    this.fila.push(() => { poe(0.2, (o) => espalha(o, [-26, -26.5, -19.2, -11], 40 * n, 0.98, (x, z) => (o.s() < 0.6 ? pinho : arvore)(o, x, z, o.s(1.05, 1.7)), (x) => fora(x))); });
    this.fila.push(() => { poe(0.24, (o) => { espalha(o, [-24, -33, 9, -29.4], 30 * n, 1.2, (x, z) => pinho(o, x, z, o.s(1.1, 1.7)), (x) => Math.abs(x + 13.4) > 1.6); espalha(o, [-37, 4, -28.6, 15], 22 * n, 1.3, (x, z) => arvore(o, x, z, o.s(1.1, 1.8)), (x, z) => Math.hypot(x + 36, z - 12.5) > 3.2 && (z > 5.5 || x < -33)); }); });
    this.fila.push(() => { poe(0.26, (o) => { espalha(o, [-17, -26.5, -10, -11], 14 * n, 1.2, (x, z) => arvore(o, x, z, o.s(1.1, 1.6)), (x, z) => fora(x) && Math.hypot((x + 13.4) / 3.7, (z + 20.5) / 3) > 1); espalha(o, [1.2, -26.6, 7.8, -11], 15 * n, 1.3, (x, z) => arvore(o, x, z, o.s(1.1, 1.7)), (x, z) => Math.hypot(x - 4.5, z + 18.5) > 4.2); espalha(o, [-26, 13.4, 34, 16.2], 22 * n, 1.6, (x, z) => coqueiro(o, x, z, o.s(1.2, 1.7))); }); });
    // o castelo no meio da mata e o farol na ponta
    this.fila.push(() => { poe(0.34, (o) => castelo(o), -33.5, -17).scale.set(1.15, 0.001, 1.15); poe(0.34, (o) => farol(o), -36.6, 13); });
    // o morro da oração
    this.fila.push(() => { poe(0.22, (o) => { o.cor(0x74bd45, 0.95).bola(3.6, 0, 0, 0, 1, 0.42, 1, 0, 0, 0, 26).cor(0xf0dcb4, 0.95); for (let i = 0; i < 16; i++) { const a = 1.2 + i * 0.36, r = 3.45 - i * 0.19; o.bola(0.24, Math.cos(a) * r, Math.sqrt(Math.max(0, 1 - (r / 3.6) ** 2)) * 1.51, Math.sin(a) * r, 1, 0.25, 1, 0, 0, 0, 8); } o.cor(0xfdf8ee, 0.7).cubo(0.24, 2.1, 0.24, 0, 1.45, 0).cubo(1.25, 0.24, 0.24, 0, 2.75, 0).halo(0, 2.7, 0.15, 0xfff0b8, 1.7, 0, 0.3); }, 4.5, -18.5); });
    // a fazenda: plantações, celeiro, ovelhinhas e o moinho
    this.fila.push(() => {
      poe(0.24, (o) => {
        ([[-6.9, -13.2, 0x8f5f3c, 0x7cc04a], [-6.9, -16.6, 0xa06a3e, 0xf2c94c], [-6.9, -20, 0x8f5f3c, 0x58a63f]] as const).forEach(([x, z, terra, planta]) => { o.cor(terra, 1).cubo(3.2, 0.07, 2.9, x, 0, z, 0, 0, 0, 0.02).cor(planta, 0.95); for (let i = 0; i < 6; i++) o.capsula(0.15, 2.5, x - 1.25 + i * 0.5, 0.14, z, Math.PI / 2, 0, 0, 1, 1, 0.9); });
        o.em(-3, 0, -13.4, () => celeiro(o), 0.1, 1.05); o.cor(0xf7efe0); for (let i = 0; i < 9; i++) { o.cubo(0.07, 0.42, 0.07, -4.6 + i * 0.44, 0, -17.2); if (i < 8) o.cubo(0.44, 0.06, 0.04, -4.38 + i * 0.44, 0.24, -17.2); }
        for (let i = 0; i < 6; i++) { const x = o.s(-4.4, -1.4), z = o.s(-21.6, -18); o.cor(0xfdfaf2, 1).bola(0.25, x, 0.3, z, 1.25, 0.95, 1, 0, o.s(0, 3), 0, 9).cor(0x4a3c36).bola(0.12, x + 0.3, 0.34, z, 1, 1, 1, 0, 0, 0, 7); }
        o.cor(0xf0c95a, 1, 'palha'); for (const [x, z] of [[-1.9, -15.4], [-2.6, -15.7], [-6, -23], [-7.2, -23.4]]) o.barra([x - 0.24, 0.27, z], [x + 0.24, 0.27, z], 0.27, 0.27, 12);
      });
      poe(0.3, (o) => { o.cor(0xf3e6cf, 0.9).tubo(0.5, 0.78, 2.3, 0, 0, 0, 0, 0, 0, 12).cor(0xc9513f, 0.8).tubo(0.04, 0.66, 0.75, 0, 2.3, 0, 0, 0, 0, 14).cor(0x7a4a2c).cubo(0.4, 0.62, 0.06, 0, 0, 0.74).cor(0x5a4632).barra([0, 2.35, 0.4], [0, 2.35, 0.85], 0.08, 0.08, 7); }, -4.6, -24.4);
      const pas = new Obra(); for (let i = 0; i < 4; i++) pas.em(0, 0, 0, () => { pas.cor(0x8a5530, 0.9, 'madeira').barra([0, 0, 0], [0, 1.75, 0], 0.045, 0.03, 5).cor(0xfdf4e2, 0.9, 'pano').cubo(0.44, 1.25, 0.03, 0.2, 0.42, 0); }, 0, 1, 0, (i * Math.PI) / 2);
      const g = pas.fecha(); g.position.set(0, 2.35, 0.86); this.pecas.at(-1)!.g.add(g); this.mexe.push((_, dt) => { g.rotation.z -= dt * 0.9; });
    });
    // na frente: acampamento, campo de bola, pomar, vilinha, labirinto e parque de diversões
    this.fila.push(() => { poe(0.2, (o) => { espalha(o, [-26, 4.4, -19.2, 11], 20 * n, 1.05, (x, z) => pinho(o, x, z, o.s(1, 1.5)), (x, z) => fora(x) && Math.hypot(x + 22.5, z - 8) > 2.2); for (const [x, z, c, r] of [[-23.3, 7.4, 0xf2994a, 0.5], [-21.6, 7.5, 0x4f9bc9, -0.5]] as const) o.em(x, 0, z, () => { o.cor(c, 0.9, 'pano'); for (const l of [-1, 1]) o.cubo(1.15, 0.05, 1.0, 0, 0.36, 0.28 * l, 0.92 * l); o.cor(0x5a4632).cubo(0.05, 0.6, 0.3, 0.56, 0, 0); }, r + Math.PI / 2); o.cor(0x7a5236); for (let i = 0; i < 4; i++) o.barra([-22.5 + Math.cos(i * 1.57) * 0.3, 0.05, 9 + Math.sin(i * 1.57) * 0.3], [-22.5, 0.28, 9], 0.05, 0.05, 5); o.cor(0xffa53a, 0.4, 'liso', 0.8).tubo(0, 0.17, 0.5, -22.5, 0.1, 9, 0, 0, 0, 7).halo(-22.5, 0.4, 9, 0xffb050, 1.5, 0, 0.6); }); });
    this.fila.push(() => { poe(0.18, (o) => {
      o.cor(0x4f9c2b, 1).cubo(5.6, 0.03, 4.6, -13.5, 0, 7.8, 0, 0, 0, 0.01).cor(0x5cad34, 1); for (let i = 0; i < 3; i++) o.cubo(0.93, 0.035, 4.6, -15.4 + i * 1.87, 0, 7.8, 0, 0, 0, 0.01);
      o.cor(0xfdfdf6, 0.9); for (const x of [-16.2, -13.5, -10.8]) o.cubo(0.07, 0.045, 4.5, x, 0, 7.8, 0, 0, 0, 0.01); for (const z of [5.55, 10.05]) o.cubo(5.4, 0.045, 0.07, -13.5, 0, z, 0, 0, 0, 0.01); o.aro(0.75, 0.035, -13.5, 0.03, 7.8, Math.PI / 2, 0, 0, 6.2832, 28);
      for (const l of [-1, 1]) { const x = -13.5 + 2.75 * l; o.cor(0xffffff, 0.6).barra([x, 0, 7], [x, 0.7, 7], 0.05, 0.05, 6).barra([x, 0, 8.6], [x, 0.7, 8.6], 0.05, 0.05, 6).barra([x, 0.7, 7], [x, 0.7, 8.6], 0.05, 0.05, 6).cor(0xdfe7ea, 0.9).cubo(0.03, 0.66, 1.6, x + 0.3 * l, 0, 7.8, 0, 0, 0.35 * l); }
      o.cor(0xffffff, 0.6).bola(0.14, -13.1, 0.16, 7.4, 1, 1, 1, 0, 0, 0, 10);
    }); });
    this.fila.push(() => { poe(0.2, (o) => { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const x = -7.2 + i * 1.75, z = 5 + k * 1.75; if (i === 3 && k === 3) continue; arvore(o, x, z, 1.18); o.cor([0xf5882e, 0xe0453c, 0xf6cf4f, 0xf5882e][k], 0.6); for (let j = 0; j < 7; j++) { const a = j * 0.9, r = 0.47; o.bola(0.085, x + Math.cos(a) * r, 1.02 + Math.sin(j * 2.1) * 0.28, z + Math.sin(a) * r * 0.9 + 0.1, 1, 1, 1, 0, 0, 0, 6); } } o.em(-1.9, 0, 10.3, () => { o.cor(0xd2473c, 0.5).cubo(0.8, 0.34, 0.44, 0, 0.26, 0, 0, 0, 0, 0.06).cubo(0.4, 0.34, 0.42, -0.3, 0.6, 0, 0, 0, 0, 0.05).cor(0x333a44); for (const [x, r] of [[-0.36, 0.3], [0.36, 0.18]]) for (const l of [-1, 1]) o.barra([x, r, 0.2 * l], [x, r, 0.32 * l], r, r, 12); }, -0.5, 1.2); }); });
    this.fila.push(() => { poe(0.2, (o) => { ([[1.9, 5.2, 0, 0xfbe3b0, 0xd9574a], [4.4, 5.0, 0, 0xcfe6f2, 0x4f7fae], [6.9, 5.2, 0, 0xf6cdd2, 0x8a5cc9], [1.9, 9.2, 0, 0xd6ecc8, 0xe08a3a], [4.5, 9.4, 0, 0xfdf0d8, 0x3f9c8a], [7.0, 9.2, 0, 0xe8daf4, 0xd9574a]] as const).forEach(([x, z, r, c, t]) => casinha(o, x, z, r, c, t, 1.22)); o.cor(0xf0dcb4, 1).cubo(6.6, 0.03, 0.62, 4.4, 0, 7.4, 0, 0, 0, 0.01); for (const x of [1.9, 4.4, 6.9]) for (const z of [6.4]) o.cubo(0.34, 0.032, 1.5, x, 0, z, 0, 0, 0, 0.01); o.cor(0x9fb0bf, 0.8, 'pedra').tubo(0.5, 0.55, 0.22, 4.4, 0, 7.4, 0, 0, 0, 14).cor(0x59b7e6, 0.3).tubo(0.42, 0.42, 0.05, 4.4, 0.2, 7.4, 0, 0, 0, 14).cor(0x9fb0bf, 0.8, 'pedra').tubo(0.08, 0.1, 0.5, 4.4, 0.2, 7.4, 0, 0, 0, 8).bola(0.16, 4.4, 0.75, 7.4, 1, 0.6, 1, 0, 0, 0, 9); arvore(o, 3.1, 7.9, 0.8); arvore(o, 5.7, 8, 0.8); arvore(o, 8, 6.9, 1); }); });
    this.fila.push(() => { poe(0.2, (o) => { // labirinto de cerca viva, com uma estrela no meio
      o.cor(0xeeddb8, 1).cubo(5.6, 0.03, 5.6, 13.5, 0, 7.6, 0, 0, 0, 0.01).cor(0x3f8f3a, 1);
      const m = ['###########', '#...#.....#', '#.#.#.###.#', '#.#...#...#', '#.#####.#.#', '#.#...*.#.#', '#.#.#####.#', '#...#.....#', '###.#.###.#', '#...#...#.#', '#####.#####'];
      m.forEach((l, i) => { for (let k = 0; k < l.length;) { if (l[k] !== '#') { k++; continue; } let q = k; while (l[q] === '#') q++; if (q - k > 1 || (m[i - 1]?.[k] !== '#' && m[i + 1]?.[k] !== '#')) o.cubo((q - k) * 0.5, 0.42, 0.42, 13.5 + ((k + q - 1) / 2 - 5) * 0.5, 0, 7.6 + (i - 5) * 0.5, 0, 0, 0, 0.08); k = q; } });
      for (let k = 0; k < 11; k++) for (let i = 0; i < 11;) { if (m[i][k] !== '#') { i++; continue; } let q = i; while (m[q]?.[k] === '#') q++; if (q - i > 1) o.cubo(0.42, 0.42, (q - i) * 0.5, 13.5 + (k - 5) * 0.5, 0, 7.6 + ((i + q - 1) / 2 - 5) * 0.5, 0, 0, 0, 0.08); i = q; }
      o.cor(0xffd75e, 0.4, 'liso', 0.4).tubo(0.16, 0.2, 0.7, 14, 0, 7.6, 0, 0, 0, 8).bola(0.22, 14, 0.85, 7.6, 1, 1, 1, 0, 0, 0, 10);
    }); });
    this.fila.push(() => {
      poe(0.26, (o) => { o.em(23, 0, 8.2, () => circo(o), 0, 1.15); espalha(o, [20, 4.6, 36, 13.4], meia ? 6 : 12, 1.8, (x, z) => coqueiro(o, x, z, o.s(1.2, 1.7)), (x, z) => Math.hypot(x - 23, z - 8.2) > 2.8 && Math.hypot(x - 29.5, z - 8) > 3); });
      poe(0.3, (o) => { o.cor(0xf7efe0, 0.7); for (const l of [-1, 1]) for (const q of [-1, 1]) o.barra([1.3 * l, 0, 0.42 * q], [0, 2.7, 0.3 * q], 0.08, 0.07, 7); o.cor(0xc9b49a).cubo(3.4, 0.12, 1.5, 0, 0, 0); }, 29.5, 8);
      const r = new Obra(); r.cor(0xe0564a, 0.6).aro(2.2, 0.075, 0, 0, 0.17, 0, 0, 0, 6.2832, 34).aro(2.2, 0.075, 0, 0, -0.17, 0, 0, 0, 6.2832, 34).cor(0xfdf4e2, 0.7); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832; r.barra([0, 0, 0], [Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0], 0.035, 0.035, 5); } r.cor(0xffd75e, 0.5).bola(0.28, 0, 0, 0, 1, 1, 1.4, 0, 0, 0, 12);
      const roda = r.fecha(), cabines: THREE.Group[] = []; roda.position.set(0, 2.7, 0); this.pecas.at(-1)!.g.add(roda);
      for (let i = 0; i < 8; i++) { const c = new Obra(); c.cor([0x4f9bc9, 0xf6cf4f, 0x7fae5f, 0xb79ad8][i % 4], 0.6).cubo(0.52, 0.34, 0.44, 0, -0.52, 0, 0, 0, 0, 0.06).cor(0xfdf4e2, 0.7).tubo(0.05, 0.36, 0.18, 0, -0.1, 0, 0, 0, 0, 10); const g = c.fecha(), a = (i / 8) * 6.2832; g.position.set(Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0); roda.add(g); cabines.push(g); }
      this.mexe.push((_, dt) => { roda.rotation.z += dt * 0.28; for (const c of cabines) c.rotation.z = -roda.rotation.z; });
    });
    // no mar e no céu
    this.fila.push(() => {
      ([[0xe0564a, 0x4f9bc9, 6, 23.5, 0.05], [0x3f7f9c, 0xf6a04a, -20, 24.5, -0.04], [0xf0b64a, 0xe06f8b, 24, -22, 0.06]] as const).forEach(([a, b, x, z, v], i) => { const g = poe(0.3, (o) => { o.em(0, -0.12, 0, () => barco(o, a, b), 0, 1.3); }, x, z); this.mexe.push((t) => { g.position.set(x + Math.sin(t * v + i) * (i === 2 ? 3.5 : 9), Math.sin(t * 1.3 + i) * 0.05, z + Math.cos(t * v * 1.7) * 0.8); g.rotation.set(0, Math.cos(t * v + i) * v > 0 ? 0 : Math.PI, Math.sin(t * 1.1 + i) * 0.06); }); });
      const w = poe(0.4, (o) => baleia(o), 28, -30); this.mexe.push((t) => { const k = (t * 0.11) % 1, s = Math.sin(k * Math.PI); w.position.set(24 + k * 7, -1.5 + s * 1.5, -30 + k * 3); w.rotation.set(0, -0.4, 0.5 - k); });
      ([[0xe0564a, 0xfdf4e2, -21, 6, 7.5], [0x4f86b8, 0xf6cf4f, 14, -14, 9]] as const).forEach(([a, b, x, z, y], i) => { const g = poe(0.45, (o) => { o.em(0, 0, 0, () => balao(o, a, b), 0, 1.15); }, x, z); this.mexe.push((t) => { g.position.set(x + Math.sin(t * 0.07 + i * 2) * 4, y + Math.sin(t * 0.5 + i) * 0.35, z + Math.cos(t * 0.05 + i) * 1.6); g.rotation.y = t * 0.08; }); });
      const nuvem = new Obra(); nuvem.cor(0xffffff, 1, 'liso', 0.22); for (const [r, x, y, z] of [[0.95, 0, 0, 0], [0.7, 0.95, -0.12, 0.1], [0.66, -0.95, -0.15, 0], [0.55, 0.35, 0.42, -0.1], [0.45, 1.6, -0.25, 0], [0.42, -1.55, -0.28, 0.1]]) nuvem.bola(r, x, y, z, 1, 0.72, 0.85, 0, 0, 0, 12);
      const molde = nuvem.fecha(), geo = (molde.children[0] as THREE.Mesh).geometry, m = (molde.children[0] as THREE.Mesh).material as THREE.Material;
      const onde: [number, number, number, number][] = [[-34, 9, -26, 1.5], [-22, 11, -38, 1.7], [-3, 11.5, -40, 1.5], [16, 10, -30, 1.4], [32, 9, -14, 1.5], [-38, 9, 4, 1.4], [38, 9, 12, 1.5], [-6, 10, 22, 1.5], [18, 10, 23, 1.3], [-30, 9, 22, 1.3]];
      for (const [x, y, z, t] of onde) { const c = new THREE.Mesh(geo, m); c.position.set(x, y, z); c.scale.setScalar(t); this.nuvens.add(c); }
      this.grupo.add(this.nuvens); this.mexe.push((t) => { this.nuvens.children.forEach((c, i) => { c.position.x = onde[i][0] + Math.sin(t * 0.045 + i * 1.7) * 3; }); });
      // carrinhos dando a volta no quarteirão
      const pista: P2[] = [[-27, 12], [18, 12], [18, 2.5], [9, 2.5], [9, -28], [-27, -28]], volta = new THREE.CurvePath<THREE.Vector3>(); pista.forEach(([x, z], i) => { const [a, b] = pista[(i + 1) % pista.length]; volta.add(new THREE.LineCurve3(new THREE.Vector3(x, 0, z), new THREE.Vector3(a, 0, b))); });
      [0xf6cf4f, 0x4f9bc9, 0xe06f8b, 0x7fae5f].slice(0, meia ? 2 : 4).forEach((c, i) => { const g = poe(0.24, (o) => { o.em(0, 0, 0, () => carrinho(o, c), 0, 1.05); }), a = new THREE.Vector3(), q = volta.getLength(); this.mexe.push((t) => { const k = (((t * 1.7) / q + i / 4) % 1); volta.getPoint(k, a); const d = volta.getTangent(k); g.position.set(a.x + d.z * 0.24, 0.02, a.z - d.x * 0.24); g.rotation.y = Math.atan2(-d.z, d.x); }); });
    });
  }
  /** Levanta um pedaço por vez, para ninguém sentir. */
  monta(tudo = false): void { do { this.fila.shift()?.(); } while (tudo && this.fila.length); this.pronto = !this.fila.length; this.preparaNeve(); }
  private branco = { value: 0 }; private pintados = new WeakSet<THREE.Material>(); private copias = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  /** Neve na cidade, neve na ilha: o que olha para o céu fica branco (menos a água e o asfalto). */
  neva(sim: boolean): void { this.branco.value = sim ? 1 : 0; }
  private preparaNeve(): void {
    this.grupo.traverse((o) => {
      const q = o as THREE.Mesh, m = q.material as THREE.MeshStandardMaterial | undefined; if (!m?.isMeshStandardMaterial || this.pintados.has(m) || m.userData.limpo) return;
      // o material das peças é o mesmo do jogo todo: aqui vai uma cópia, para a neve não aparecer em outro lugar
      let n = this.copias.get(m); if (!n) { n = m.clone(); this.copias.set(m, n); this.pintados.add(n);
        n.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.uBranco = this.branco; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBranco;').replace('#include <lights_physical_fragment>', `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .86, .93), uBranco * ${o.name === 'obra' ? '.62' : '.9'} * smoothstep(.3, .75, dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz))));\n#include <lights_physical_fragment>`); };
        n.customProgramCacheKey = () => `${m.customProgramCacheKey()}|branco${o.name}`; }
      q.material = n;
    });
  }
  private pingos: ChuvaDoAlto | null = null; private molha = { quer: 0, k: 0 }; private corNuvem: THREE.MeshStandardMaterial | null = null;
  private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Chuva na cidade, chuva na ilha: os riscos e as gotas do tamanho do que aparece, e as nuvens de volta ficam cinza. */
  chove(sim: boolean, v: Vista): void {
    this.molha.quer = sim ? 1 : 0;
    if (sim && !this.pingos && !this.calmo && this.grupo.visible) { this.pingos = new ChuvaDoAlto(economia.leve); this.grupo.add(this.pingos.g); }
    this.pingos?.mostra(v, this.molha.k * THREE.MathUtils.smoothstep(this.subida, 0.05, 0.2));
  }
  private subida = 0;
  private nubla(dt: number): void {
    const q = this.molha; if (q.k === q.quer && !q.k) { if (this.pingos) this.pingos.g.visible = false; return; }
    q.k += (q.quer - q.k) * (1 - Math.exp(-dt * 1.6)); if (Math.abs(q.quer - q.k) < 0.004) q.k = q.quer;
    if (this.pingos) this.pingos.g.visible = q.k > 0;
    if (!this.corNuvem && this.nuvens.children.length) { this.corNuvem = ((this.nuvens.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).clone(); for (const c of this.nuvens.children) (c as THREE.Mesh).material = this.corNuvem; }
    this.corNuvem?.color.setRGB(1, 1, 1).lerp(CINZA, q.k);
  }
  private mar?: THREE.Object3D;
  /** `m`: quanto a câmera subiu, de 0 (na rua) a 1 (a ilha toda). */
  passo(dt: number, m: number): void {
    this.subida = m; this.grupo.visible = m > 0.02;
    if (!this.grupo.visible) { if (this.praia[0]?.visible) { for (const o of this.praia) o.visible = false; const mar = (this.mar ??= this.grupo.parent?.getObjectByName('mar-perto')); if (mar) mar.visible = true; } return; }
    this.t += dt; this.nubla(dt);
    for (const p of this.pecas) { const k = THREE.MathUtils.smoothstep(m, p.de * 0.7, p.de * 0.7 + 0.24), y = k <= 0 ? 0.001 : k * (1 + Math.sin(k * Math.PI) * 0.12); p.g.visible = k > 0; if (y !== p.k) { p.k = y; p.g.scale.y = y * p.g.scale.x; } }
    this.nuvens.scale.setScalar(Math.max(0.001, THREE.MathUtils.smoothstep(m, 0.5, 0.85)));
    this.nuvens.visible = m > 0.5;
    const b = THREE.MathUtils.smoothstep(m, 0.24, 0.46); for (const o of this.praia) { o.visible = b > 0; const k = o.material as THREE.MeshStandardMaterial; k.opacity = b; if (k.transparent !== b < 1) { k.transparent = b < 1; k.needsUpdate = true; } }
    const mar = (this.mar ??= this.grupo.parent?.getObjectByName('mar-perto')); if (mar) mar.visible = b < 1;
    for (const f of this.mexe) f(this.t, dt);
  }
  solta(): void { solta3D(this.grupo); }
}
