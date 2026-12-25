/** A vila da noite de Natal: casas de telhado fofo, chaminés, morros com neve, lua e neve caindo. Tudo em poucas malhas, reaproveitadas enquanto o trenó passa. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Ceu } from '../festas/ceu';
import { presente } from '../festas/natal';
import { Noel } from '../festas/noel';
import { laco, Obra, pisca } from '../festas/obra';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const [NEVE, CREME, MADEIRA, OURO, VINHO, VERDE] = [0xf1f5ff, 0xf6e6c8, 0x6b4429, 0xf3b52e, 0xc3303a, 0x2c7a45];
const LUZ = [0xffc94d, 0xff5a4a, 0x4fc36a, 0x4aa8ff];
const SOMBRA = '#include <colorspace_fragment>';
/** Altura do beiral e da cumeeira. */
const [E, R] = [1.72, 2.95];
/** Beiral da frente, cumeeira e beiral de trás das casas de telhado virado para nós. */
const [ZF, ZR, ZT] = [1.3, -0.1, -1.35];
/** A neve em cima da telha. */
const FOFO = 0.2;
/** Do pé (no telhado) até a boca da chaminé. */
export const BOCA = 0.8;

export interface Planta {
  corpo: THREE.BufferGeometry; janelas: THREE.BufferGeometry; largura: number;
  /** Onde a chaminé pode ficar. */
  vagas: number[];
  /** Altura da neve do telhado em `x`, na linha do trenó. */
  alto(x: number): number;
  /** Onde o presente para depois de escorregar, e quanto ele se inclina no caminho. */
  beira(x: number): { x: number; y: number; z: number; rx: number; rz: number };
}
interface Desenho { w: number; cor: number; telha: number; porta: number; corPorta: number; janela: number; lado?: boolean; sotao?: number; vagas: number[] }
type Vidro = [x: number, y: number, z: number, w: number, h: number];

const DESENHOS: Desenho[] = [
  { w: 2.9, cor: 0xc7705c, telha: 0x6e3b35, porta: -0.78, corPorta: 0x2f6b57, janela: 0.5, sotao: 0.62, vagas: [-0.62, -0.5] },
  { w: 2.6, cor: 0x6f95c4, telha: 0x4a4766, porta: 0.55, corPorta: 0xb23c3c, janela: -0.5, lado: true, vagas: [0.6, -0.6] },
  { w: 2.8, cor: 0xe0ad5e, telha: 0x7a4a33, porta: 0.76, corPorta: 0x3b6fa8, janela: -0.48, vagas: [0.55, 0, -0.55] },
  { w: 2.6, cor: 0xd8c7a6, telha: 0x8a3f3a, porta: -0.55, corPorta: 0x7a4a2c, janela: 0.5, lado: true, vagas: [-0.6, 0.6] },
  { w: 2.9, cor: 0x7fa877, telha: 0x4d5a52, porta: 0.8, corPorta: 0xc3303a, janela: -0.5, sotao: -0.66, vagas: [0.55, 0.45] },
];

/** Perfil dobrado do telhado (um V de cabeça para baixo), com `t` de grossura. */
function dobra(a: number, topo: number, b: number, e: number, r: number, t: number, fofo: boolean): THREE.Shape {
  const s = new THREE.Shape();
  const k = fofo ? 0.13 : 0;
  s.moveTo(b, e);
  if (k) s.quadraticCurveTo(b + k * 1.7, e, b + k, e + t); else s.lineTo(b, e + t);
  const [pb, pa] = [(r - e) / (b - topo), (r - e) / (topo - a)];
  const c = fofo ? 0.3 : 0.001;
  s.lineTo(topo + c, r + t - c * pb); s.quadraticCurveTo(topo, r + t + c * 0.25, topo - c, r + t - c * pa);
  s.lineTo(a - k, e + t);
  if (k) s.quadraticCurveTo(a - k * 1.7, e, a, e); else s.lineTo(a, e);
  s.lineTo(topo, r);
  s.closePath();
  return s;
}
/** Paredes de empena: um quadrado com bico. */
const empena = (a: number, topo: number, b: number, e: number, r: number) => { const s = new THREE.Shape(); s.moveTo(a, 0); s.lineTo(b, 0); s.lineTo(b, e); s.lineTo(topo, r); s.lineTo(a, e); s.closePath(); return s; };
/** Caixinha de quinas vivas, para o que é fino ou pequeno; `y` é a base. */
const caixa = (o: Obra, w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => o.geo(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y + h / 2, z));
/** Montinhos macios na beirada da neve, para ela não acabar em linha reta. */
function fofos(o: Obra, n: number, f: (u: number) => [number, number, number], r = 0.17): void {
  o.cor(NEVE, 1, 'pedra', 0.06);
  for (let i = 0; i < n; i++) { const [x, y, z] = f((i + 0.5) / n + o.s(-0.25, 0.25) / n); o.bola(r * o.s(0.75, 1.2), x, y, z, 1.35, 0.72, 1.15, 0, 0, 0, 7); }
}
function pingentes(o: Obra, n: number, f: (u: number) => [number, number, number]): void {
  o.cor(0xcfe4ff, 0.15, 'liso', 0.12);
  for (let i = 0; i < n; i++) { const [x, y, z] = f(o.s(0.05, 0.95)); const h = o.s(0.1, 0.24); o.tubo(0.03, 0.002, h, x, y - h, z, 0, 0, 0, 4); }
}
const luzinhas = (o: Obra, l: [number, number, number][], barriga: number, n: number) => { const antes = o.poupa; o.poupa = 0.5; pisca(o, l, barriga, n, LUZ, 0.078, 0x24513a, 0); o.poupa = antes; };
function janela(o: Obra, [x, y, z, w, h]: Vidro): void {
  o.cor(0x27345f, 0.25); caixa(o, w, h, 0.08, x, y - h / 2, z);
  o.cor(CREME, 0.8, 'madeira');
  for (const l of [-1, 1]) caixa(o, 0.075, h + 0.13, 0.1, x + l * (w / 2 + 0.03), y - h / 2 - 0.065, z + 0.03);
  caixa(o, w + 0.2, 0.08, 0.11, x, y + h / 2, z + 0.03); caixa(o, w + 0.26, 0.08, 0.16, x, y - h / 2 - 0.08, z + 0.05);
  caixa(o, 0.035, h, 0.04, x, y - h / 2, z + 0.07); caixa(o, w, 0.035, 0.04, x, y, z + 0.07);
  o.cor(NEVE, 1, 'pedra', 0.06).bola(0.1, x - w * 0.22, y - h / 2 + 0.01, z + 0.1, w * 3.1, 0.5, 0.8, 0, 0, 0, 9).bola(0.08, x + w * 0.3, y - h / 2, z + 0.1, w * 2.2, 0.5, 0.8, 0, 0, 0, 7);
}
function porta(o: Obra, x: number, z: number, cor: number): void {
  const s = new THREE.Shape();
  s.moveTo(-0.27, 0); s.lineTo(0.27, 0); s.lineTo(0.27, 0.8); s.absarc(0, 0.8, 0.27, 0, Math.PI, false); s.closePath();
  o.cor(CREME, 0.8, 'madeira').forma(s, 0.08, x, 0.02, z, 0, 0, 0, 1.16, 0.015, 8);
  o.cor(cor, 0.6, 'madeira').forma(s, 0.08, x, 0.02, z + 0.04, 0, 0, 0, 1, 0.01, 8);
  o.cor(OURO, 0.3, 'liso', 0.1).bola(0.032, x + 0.17, 0.52, z + 0.12, 1, 1, 1, 0, 0, 0, 8);
  // guirlanda na porta e um degrau de neve
  o.cor(0x2f7a45, 0.95, 'palha', 0.05).aro(0.13, 0.048, x, 0.84, z + 0.11, 0, 0, 0, Math.PI * 2, 14);
  for (let i = 0; i < 6; i++) o.cor(i % 2 ? OURO : 0xd3303a, 0.3, 'liso', 0.15).bola(0.024, x + Math.cos(i * 1.05 + 0.3) * 0.13, 0.84 + Math.sin(i * 1.05 + 0.3) * 0.13, z + 0.155, 1, 1, 1, 0, 0, 0, 5);
  o.poupa = 0.45; laco(o, x, 0.7, z + 0.16, 0.085, VINHO); o.poupa = 0.62;
  o.cor(NEVE, 1, 'pedra', 0.05).cubo(0.8, 0.12, 0.42, x, 0, z + 0.2, 0, 0, 0, 0.05);
}
/** Telhado de duas águas com o bico virado para nós. */
function bico(o: Obra, w: number, e: number, r: number, zf: number, zt: number, cor: number, telha: number, base: number, n: number): void {
  const [m, f, meio] = [w / 2, zf - zt, (zf + zt) / 2];
  o.cor(cor, 0.9, 'madeira', 0.03).forma(empena(-m + 0.16, 0, m - 0.16, e - base + 0.08, r - base - 0.1), f - 0.3, 0, base, meio, 0, 0, 0, 1, 0.02, 4);
  o.cor(telha, 0.85, 'madeira', 0.03).forma(dobra(-m, 0, m, e - 0.12, r - 0.12, 0.13, false), f, 0, 0, meio, 0, 0, 0, 1, 0.01, 4);
  o.cor(NEVE, 1, 'pedra', 0.06).forma(dobra(-m, 0, m, e, r, FOFO, true), f - 0.04, 0, 0, meio, 0, 0, 0, 1, 0.05, 8);
  for (const l of [-1, 1]) fofos(o, n, (u) => [l * u * (m + 0.06), r + FOFO * 0.62 - (r - e) * u, zf + 0.0], 0.13 * Math.min(1, w / 2));
}

function planta(q: Desenho): Planta {
  const o = new Obra();
  o.poupa = 0.62;
  const { w, cor, telha, lado } = q;
  const m = w / 2;
  const frente = lado ? 1.0 : 0.96;
  const vidros: Vidro[] = [[q.janela, 0.98, frente, 0.82, 0.7]];
  const beira = m + 0.02;
  o.em(0, 0, 0, () => {
    o.cor(0x8d8fa6, 0.95, 'pedra'); caixa(o, w - 0.24, 0.17, 2.0, 0, 0, 0);
    if (lado) {
      bico(o, w, E - 0.12, R + 0.12, 1.15, -1.1, cor, telha, 0, 6);
      for (const l of [-1, 1]) fofos(o, 4, (u) => [l * (m + 0.05), E, 1.1 - u * 2.1], 0.17);
      pingentes(o, 5, (u) => [(u - 0.5) * w * 0.96, E - 0.1 + (1 - Math.abs(u - 0.5) * 2) * (R - E + 0.18), 1.16]);
      // janelinha redonda do sótão, sempre acesa
      o.cor(CREME, 0.8, 'madeira').aro(0.2, 0.045, 0, 2.02, frente + 0.03, 0, 0, 0, Math.PI * 2, 20).cor(0xffc262, 0.5, 'liso', 0.75).tubo(0.19, 0.19, 0.03, 0, 2.02, frente, Math.PI / 2, 0, 0, 18);
      o.cor(CREME, 0.8, 'madeira'); caixa(o, 0.03, 0.38, 0.03, 0, 1.83, frente + 0.035); caixa(o, 0.38, 0.03, 0.03, 0, 2.005, frente + 0.035);
      luzinhas(o, [[-m + 0.05, E - 0.16, 1.2], [0, R - 0.1, 1.2], [m - 0.05, E - 0.16, 1.2]], 0.05, 12);
    } else {
      o.cor(cor, 0.9, 'madeira', 0.03).forma(empena(-0.94, ZR, 0.94, E + 0.12, R - 0.12), w - 0.34, 0, 0, 0, 0, -Math.PI / 2, 0, 1, 0.02, 4);
      o.cor(telha, 0.85, 'madeira', 0.03).forma(dobra(ZT, ZR, ZF, E - 0.12, R - 0.12, 0.13, false), w + 0.02, 0, 0, 0, 0, -Math.PI / 2, 0, 1, 0.01, 4);
      o.cor(NEVE, 1, 'pedra', 0.06).forma(dobra(ZT, ZR, ZF, E, R, FOFO, true), w - 0.02, 0, 0, 0, 0, -Math.PI / 2, 0, 1, 0.05, 8);
      fofos(o, 9, (u) => [(u - 0.5) * (w - 0.1), E + 0.06, ZF + 0.08], 0.19);
      for (const l of [-1, 1]) fofos(o, 4, (u) => [l * (m - 0.02), R + 0.1 - (R - E) * u, ZR + (ZF - ZR) * u], 0.13);
      fofos(o, 6, (u) => [(u - 0.5) * (w - 0.2), R + 0.12, ZR], 0.16);
      pingentes(o, 7, (u) => [(u - 0.5) * (w - 0.2), E - 0.04, ZF + 0.05]);
      luzinhas(o, [[-m + 0.05, E - 0.1, ZF + 0.06], [0, E - 0.1, ZF + 0.06], [m - 0.05, E - 0.1, ZF + 0.06]], 0.09, 11);
      if (q.sotao) {
        o.em(q.sotao, 0, 0, () => bico(o, 1.02, 2.46, 2.96, 1.02, 0.1, cor, telha, 1.95, 3));
        vidros.push([q.sotao, 2.33, 0.88, 0.42, 0.36]);
      }
    }
    // cantos de madeira, porta e janelas
    o.cor(CREME, 0.8, 'madeira');
    for (const l of [-1, 1]) caixa(o, 0.12, E - 0.14, 0.12, l * (m - 0.2), 0, frente - 0.03);
    porta(o, q.porta, frente, q.corPorta);
    vidros.forEach((v) => janela(o, v));
    fofos(o, 5, (u) => [(u - 0.5) * w, 0.03, 1.12], 0.24);
  }, 0, 1, 0, 0, 0.55);
  const g = (o.fecha().children[0] as THREE.Mesh).geometry;
  const [sobe, topo] = lado ? [(R - E + 0.24) / m, R + 0.12] : [(R - E) / (ZF - ZR), R];
  return {
    corpo: g, janelas: vidracas(vidros), largura: w, vagas: q.vagas,
    alto: (x) => (lado ? topo + FOFO - Math.abs(x) * sobe : topo + FOFO + ZR * sobe),
    beira: (x) => {
      if (lado) { const l = x < 0 ? -1 : 1; return { x: l * (beira - 0.14), y: topo + FOFO - (beira - 0.14) * sobe, z: 0.62, rx: 0, rz: -l * Math.atan(sobe) }; }
      // desvia da janelinha do sótão
      const d = q.sotao !== undefined && Math.abs(x - q.sotao) < 0.78 ? q.sotao + (x < q.sotao ? -0.78 : 0.78) : x;
      const z = 1.12;
      return { x: THREE.MathUtils.clamp(d, -m + 0.3, m - 0.3), y: topo + FOFO - (z - ZR) * sobe, z, rx: Math.atan(sobe), rz: 0 };
    },
  };
}

/** Os vidros que acendem: um painel por janela, com a luz vazando em volta. `aJ` é a metade da janela. */
function vidracas(l: Vidro[]): THREE.BufferGeometry {
  return mergeGeometries(l.map(([x, y, z, w, h]) => {
    const g = new THREE.PlaneGeometry(w + 1.5, h + 1.5);
    const n = g.attributes.position.count;
    g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(g.attributes.position.array), 3));
    g.setAttribute('aJ', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [w / 2, h / 2]).flat(), 2));
    return g.translate(x, y, z + 0.045);
  }));
}
export const luzDaJanela = () => new THREE.ShaderMaterial({
  uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, premultipliedAlpha: true,
  vertexShader: 'attribute vec3 aP; attribute vec2 aJ; varying vec2 p, j; void main() { p = aP.xy; j = aJ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 p, j; uniform float uA;
    void main() { vec2 q = abs(p) - j; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
      float v = 1. - smoothstep(-.01, .012, d), f = pow(max(0., 1. - max(d, 0.) / .72), 2.6) * .5 * (1. - v);
      vec3 c = mix(vec3(.95, .36, .06), vec3(1., .6, .2), smoothstep(j.y, -j.y, p.y));
      gl_FragColor = vec4(c * v + vec3(.9, .38, .09) * f, v) * uA; \n${SOMBRA}\n }`,
});

/** A chaminé: tijolinhos, boca de pedra oca e neve na beirada. A origem fica no telhado; `w` é a largura. */
function chamine(w: number): THREE.BufferGeometry {
  const o = new Obra();
  const [d, p] = [0.74, 0.1];
  const tijolo = (x: number, y: number, z: number, l: number, h: number, f: number) => { o.cor(o.um([0xb0583f, 0xa34c38, 0xbd674a, 0x97473a]), 0.95, 'pedra', 0.04).varia(0.08).geo(new THREE.BoxGeometry(l, h, f), new THREE.Matrix4().makeTranslation(x, y, z)); };
  o.em(0, 0, 0, () => {
    o.cor(0x6d3a30, 1, 'pedra'); caixa(o, w, 1.5, d, 0, -1.2, 0);
    for (const l of [-1, 1]) { caixa(o, p, BOCA - 0.35, d, l * (w - p) / 2, 0.28, 0); caixa(o, w, BOCA - 0.35, p, 0, 0.28, l * (d - p) / 2); }
    const [h, n] = [0.135, Math.max(2, Math.round(w / 0.27))];
    for (let f = 0; f < 9; f++) {
      const y = BOCA - 0.18 - f * h;
      for (let i = 0; i <= n; i++) {
        const [a, b] = [Math.max(-w / 2, -w / 2 + ((i - (f % 2) * 0.5) / n) * w), Math.min(w / 2, -w / 2 + ((i + 1 - (f % 2) * 0.5) / n) * w)];
        if (b - a > 0.05) tijolo((a + b) / 2, y, d / 2 + 0.006, b - a - 0.028, h - 0.026, 0.03);
      }
      for (const l of [-1, 1]) for (let i = 0; i < 2; i++) tijolo(l * (w / 2 + 0.006), y, (i - 0.5) * d * 0.5 + (f % 2 ? 0.03 : -0.03), 0.03, h - 0.026, d * 0.46);
    }
    // fundo escuro lá dentro e a boca de pedra
    o.cor(0x150c0c, 1); caixa(o, w - p, 0.02, d - p, 0, 0.3, 0);
    o.cor(0xa9a6b8, 0.9, 'pedra', 0.05);
    const b = 0.16;
    for (const l of [-1, 1]) { caixa(o, b, 0.15, d + 0.14, l * (w / 2 - 0.02), BOCA - 0.11, 0); caixa(o, w + 0.12, 0.15, b, 0, BOCA - 0.11, l * (d / 2 - 0.02)); }
  }, 0, 1, 0, 0, 0.5);
  // neve só na beirada, sem tapar a boca
  o.cor(NEVE, 1, 'pedra', 0.06);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 / Math.max(Math.abs(c), Math.abs(s));
    o.bola(0.1 * o.s(0.8, 1.15), c * k * (w / 2 - 0.01), BOCA + 0.045, s * k * (d / 2 - 0.01), 1.25, 0.62, 1.1, 0, 0, 0, 7);
  }
  return (o.fecha().children[0] as THREE.Mesh).geometry;
}

/* ---------- o fundo, que se repete ---------- */
/** Comprimento de um pedaço da paisagem. */
export const PEDACO = 26;
function pinheiro(o: Obra, x: number, z: number, h: number): void {
  o.em(x, 0, z, () => {
    o.cor(MADEIRA, 0.9, 'madeira').tubo(0.07, 0.09, 0.3, 0, 0, 0, 0, 0, 0, 7);
    for (let k = 0; k < 4; k++) {
      const [y, r] = [0.2 + k * 0.42, 0.62 - k * 0.135];
      o.cor(o.um([0x2c6b57, 0x2f7560, 0x27604f]), 0.95, 'palha', 0.03).tubo(0.02, r, 0.66, 0, y, 0, 0, o.s(0, 3), 0, 9);
      o.cor(NEVE, 1, 'pedra', 0.05).tubo(0.015, r * 0.66, 0.44, 0, y + 0.245, 0, 0, o.s(0, 3), 0, 8);
    }
  }, 0, h);
}
function casinha(o: Obra, x: number, z: number, t: number, cor: number): void {
  o.em(x, 0, z, () => {
    o.cor(cor, 0.9, 'madeira', 0.03).forma(empena(-0.8, 0, 0.8, 0.95, 1.65), 1.3, 0, 0, 0, 0, 0, 0, 1, 0.02, 3);
    o.cor(NEVE, 1, 'pedra', 0.06).forma(dobra(-1, 0, 1, 0.86, 1.72, 0.2, true), 1.6, 0, 0, 0, 0, 0, 0, 1, 0.05, 5);
    o.cor(0x8a4a3c, 1, 'pedra'); caixa(o, 0.26, 0.9, 0.26, 0.45, 1.1, -0.1); o.cor(NEVE, 1, 'pedra', 0.06); caixa(o, 0.34, 0.1, 0.34, 0.45, 1.98, -0.1);
    o.cor(0xffc262, 0.5, 'liso', 0.95);
    for (const l of [-1, 1]) o.geo(new THREE.BoxGeometry(0.32, 0.36, 0.05), new THREE.Matrix4().makeTranslation(l * 0.38, 0.54, 0.66));
    o.halo(0, 0.55, 0.9, 0xffb45a, 2.6, 0, 0.34);
  }, o.s(-0.25, 0.25), t);
}
/** Capelinha com a cruz, no alto do morro. */
function capela(o: Obra, x: number, y: number, z: number, t: number): void {
  o.em(x, y, z, () => {
    o.cor(0xe9dfcf, 0.9, 'liso', 0.04).forma(empena(-0.85, 0, 0.85, 1.25, 2.05), 2.2, 0, 0, -0.6, 0, 0, 0, 1, 0.02, 3);
    o.cor(NEVE, 1, 'pedra', 0.06).forma(dobra(-1.05, 0, 1.05, 1.15, 2.12, 0.2, true), 2.4, 0, 0, -0.6, 0, 0, 0, 1, 0.05, 5);
    o.cor(0xe9dfcf, 0.9, 'liso', 0.04).geo(new THREE.BoxGeometry(0.86, 2.7, 0.86), new THREE.Matrix4().makeTranslation(0, 1.35, 0.6));
    o.cor(NEVE, 1, 'pedra', 0.06).tubo(0.02, 0.72, 1.15, 0, 2.66, 0.6, 0, Math.PI / 4, 0, 4);
    o.cor(0xffd45c, 0.3, 'liso', 0.7); caixa(o, 0.07, 0.56, 0.07, 0, 3.76, 0.6); caixa(o, 0.34, 0.07, 0.07, 0, 4.05, 0.6);
    o.cor(0xffc262, 0.5, 'liso', 0.95).tubo(0.17, 0.17, 0.06, 0, 1.95, 1.0, Math.PI / 2, 0, 0, 16).capsula(0.15, 0.34, 0, 0.55, 1.02, 0, 0, 0, 1, 1, 0.3);
    o.halo(0, 1.2, 1.4, 0xffb45a, 4.2, 0, 0.4).halo(0, 4.05, 0.8, 0xffe08a, 1.7, 0, 0.5);
  }, 0.25, t);
}
function bonecoDeNeve(o: Obra, x: number, z: number, t: number, ry: number): void {
  o.em(x, 0, z, () => {
    o.cor(NEVE, 1, 'pedra', 0.06).bola(0.34, 0, 0.28, 0, 1, 0.9, 1).bola(0.25, 0, 0.7, 0).bola(0.19, 0, 1.03, 0);
    o.cor(0xf08a3c, 0.7).tubo(0.004, 0.035, 0.17, 0, 1.03, 0.17, Math.PI / 2, 0, 0, 8);
    o.cor(0x1b1412, 0.3); for (const l of [-1, 1]) o.bola(0.024, 0.07 * l, 1.09, 0.165, 1, 1, 1, 0, 0, 0, 8); for (let i = 0; i < 3; i++) o.bola(0.026, 0, 0.58 + i * 0.11, 0.235 - Math.abs(i - 1) * 0.012, 1, 1, 1, 0, 0, 0, 8);
    o.cor(VERDE, 0.95, 'pano', 0.05).aro(0.17, 0.05, 0, 0.88, 0, Math.PI / 2, 0, 0, Math.PI * 2, 20).capsula(0.05, 0.2, 0.11, 0.72, 0.18, 0.15, 0, 0.2);
    o.cor(VINHO, 0.95, 'pano', 0.05).bola(0.175, 0, 1.13, -0.01, 1, 0.75, 1).cor(CREME, 1, 'pano', 0.05).aro(0.165, 0.035, 0, 1.13, 0, Math.PI / 2, 0, 0, Math.PI * 2, 20).bola(0.055, 0, 1.3, 0);
    o.cor(MADEIRA, 0.9, 'madeira'); for (const l of [-1, 1]) o.barra([0.2 * l, 0.75, 0], [0.5 * l, 0.95, 0.06], 0.02, 0.012, 6);
  }, ry, t);
}
function poste(o: Obra, x: number, z: number): void {
  o.em(x, 0, z, () => {
    o.cor(0x2e3a4d, 0.5).tubo(0.035, 0.05, 1.5, 0, 0, 0, 0, 0, 0, 10).tubo(0.09, 0.11, 0.12, 0, 0, 0, 0, 0, 0, 10).tubo(0.1, 0.05, 0.06, 0, 1.48, 0, 0, 0, 0, 10);
    o.cor(0xffd184, 0.4, 'liso', 1).tubo(0.1, 0.07, 0.22, 0, 1.54, 0, 0, 0, 0, 10).cor(NEVE, 1, 'pedra', 0.06).bola(0.14, 0, 1.79, 0, 1, 0.6, 1, 0, 0, 0, 12);
    o.cor(VINHO, 0.8, 'pano', 0.1).aro(0.07, 0.028, 0, 1.3, 0, Math.PI / 2);
    o.halo(0, 1.65, 0.1, 0xffbf66, 1.9, 0, 0.42);
  });
}
function paisagem(): THREE.Group {
  const o = new Obra();
  o.poupa = 0.48;
  const P = PEDACO;
  const onda = (x: number, z: number) => { const a = (x / P) * Math.PI * 2; const longe = THREE.MathUtils.smoothstep(Math.abs(z) - 1.6, 0, 4); return (Math.sin(a * 2 + z * 0.35) * 0.16 + Math.sin(a * 3 - z * 0.6) * 0.1) * longe - 0.02; };
  const chao = new THREE.PlaneGeometry(P, 44, 26, 22).rotateX(-Math.PI / 2).translate(0, 0, -12);
  const q = chao.attributes.position;
  for (let i = 0; i < q.count; i++) q.setY(i, onda(q.getX(i), q.getZ(i)));
  chao.computeVertexNormals();
  o.cor(0xdfe7fb, 1, 'pedra', 0.03).geo(chao, new THREE.Matrix4());
  for (const [x, z, r, h, c] of [[-9, -33, 9, 3.7, 0x8f9fdc], [1, -35, 11, 4.6, 0x8595d6], [10.5, -33, 9, 3.4, 0x96a6e0], [-4.5, -26, 7, 2.3, 0xa9b7ea], [6, -27, 8, 2.8, 0xa2b1e7]] as const) o.cor(c, 1, 'pedra', 0.03).bola(1, x, -0.3, z, r, h, r * 0.55, 0, 0, 0, 34);
  capela(o, 5.6, 2.3, -26, 1.1);
  for (const [x, z, t, c] of [[-10.6, -11, 1.35, 0xc7705c], [-7.0, -14, 1.4, 0xe0ad5e], [-2.4, -12, 1.3, 0x7f9fcb], [1.4, -15.5, 1.45, 0xc98a6a], [5.0, -11.5, 1.35, 0x8fb086], [9.2, -14, 1.45, 0xd1737a]] as const) casinha(o, x, z, t, c);
  for (const [x, z, h] of [[-12.2, -7.2, 1.35], [-8.8, -8.6, 1.6], [-5.0, -8, 1.45], [-0.4, -8, 1.4], [3.2, -8.8, 1.7], [7.9, -9.6, 1.8], [11.6, -8.6, 1.5], [-9.6, -20, 2], [-6.6, -21, 2.3], [3.4, -21, 2.2], [9.8, -21, 2.3], [12.2, -19, 2]] as const) pinheiro(o, x, z, h);
  poste(o, -8.4, 2.3); poste(o, 4.6, 2.3);
  bonecoDeNeve(o, -3.2, 2.7, 0.95, 0.35);
  o.cor(NEVE, 1, 'pedra', 0.05);
  for (let i = 0; i < 15; i++) o.bola(o.s(0.4, 0.75), -P / 2 + (i + o.s(0.1, 0.9)) * (P / 15), -0.12, o.s(3.0, 6.8), 1.8, 0.62, 1.1, 0, 0, 0, 16);
  // cerquinha baixa, em pedaços
  for (const x0 of [-11.6, -0.6, 6.6]) {
    for (let i = 0; i < 5; i++) o.cor(0xe9e2dc, 0.85, 'madeira', 0.03).geo(new THREE.BoxGeometry(0.11, 0.52, 0.06), new THREE.Matrix4().makeTranslation(x0 + i * 0.32, 0.26, 1.95)).cor(NEVE, 1, 'pedra', 0.05).bola(0.075, x0 + i * 0.32, 0.53, 1.95, 1.1, 0.7, 1, 0, 0, 0, 8);
    o.cor(0xe9e2dc, 0.85, 'madeira', 0.03).geo(new THREE.BoxGeometry(1.5, 0.07, 0.04), new THREE.Matrix4().makeTranslation(x0 + 0.64, 0.275, 1.92));
  }
  return o.fecha();
}

/** Reparte a malha: o longe numa só, e o perto em faixas lado a lado, para desenhar só as que aparecem. Os vértices são os mesmos para todas. */
const [FAIXAS, LONGE] = [4, -17];
function emFaixas(g: THREE.Group): void {
  const m = g.children.find((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh)!;
  const { geometry: geo, material } = m;
  const pos = geo.attributes.position;
  const ix = geo.index ? geo.index.array : Uint32Array.from({ length: pos.count }, (_, i) => i);
  const partes: number[][] = Array.from({ length: FAIXAS + 1 }, () => []);
  for (let i = 0; i < ix.length; i += 3) {
    const v = [ix[i], ix[i + 1], ix[i + 2]];
    const x = v.reduce((a, k) => a + pos.getX(k), 0) / 3;
    const longe = v.some((k) => pos.getZ(k) < LONGE);
    partes[longe ? FAIXAS : THREE.MathUtils.clamp(Math.floor((x / PEDACO + 0.5) * FAIXAS), 0, FAIXAS - 1)].push(...v);
  }
  partes.forEach((f, i) => {
    const q = new THREE.BufferGeometry();
    for (const k in geo.attributes) q.setAttribute(k, geo.attributes[k]);
    q.setIndex(f);
    const o = new THREE.Mesh(q, material);
    if (i < FAIXAS) o.userData.x = ((i + 0.5) / FAIXAS - 0.5) * PEDACO;
    g.add(o);
  });
  g.remove(m);
}

/* ---------- lua e neve ---------- */
function lua(): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true, fog: false,
    vertexShader: 'varying vec2 p; void main() { p = position.xy * 2.4; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p;
      float c(vec2 o, float r) { return smoothstep(r, r * .55, length(p - o)); }
      void main() { float d = length(p); float v = 1. - smoothstep(.985, 1.01, d); float som = clamp(dot(p, normalize(vec2(.5, -.6))) * .5 + .35, 0., 1.);
        float m = c(vec2(-.35, .3), .3) + c(vec2(.28, .42), .2) + c(vec2(.42, -.15), .26) + c(vec2(-.2, -.38), .34) + c(vec2(-.62, -.1), .16) + c(vec2(.1, .08), .13);
        vec3 k = mix(vec3(1., .93, .74), vec3(.93, .76, .5), som * .55 + min(1., m) * .22);
        float g = pow(max(0., 1. - (d - .9) / 1.5), 3.) * .16 * (1. - v); gl_FragColor = vec4(k * v * .9 + vec3(.75, .72, .85) * g, v); \n${SOMBRA}\n }`,
  }));
  m.renderOrder = -9;
  m.raycast = () => {};
  return m;
}
/** Flocos caindo; `uX` é quanto o trenó andou (e o vento empurrou), para a neve passar junto com a vila. */
function nevando(): THREE.Points {
  const n = 130;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aS', new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, () => Math.random()), 4));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uX: { value: 0 }, uH: { value: 800 }, uL: { value: 11 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aS; varying float a; uniform float uT, uX, uH, uL;
      void main() { float h = 15., y = mod(aS.y * h - uT * (.55 + .6 * aS.w), h); float x = mod(aS.x * uL - uX + sin(uT * .8 + aS.z * 30.) * .25, uL) - uL * .5;
        gl_Position = projectionMatrix * viewMatrix * vec4(x, y - 2.5, mix(-6., 5., aS.z), 1.); gl_PointSize = (.05 + .07 * aS.w) * uH * projectionMatrix[1][1] / gl_Position.w; a = smoothstep(0., .8, y) * smoothstep(h, h - 1., y) * (.5 + .4 * aS.w); }`,
    fragmentShader: `varying float a; void main() { gl_FragColor = vec4(.95, .97, 1., a * smoothstep(1., .35, length(gl_PointCoord - .5) * 2.)); \n${SOMBRA}\n }`,
  }));
  p.onBeforeRender = (r) => { (p.material as THREE.ShaderMaterial).uniforms.uH.value = r.domElement.height; };
  p.frustumCulled = false;
  p.renderOrder = 62;
  p.raycast = () => {};
  return p;
}

/** Gorrinho de Natal dela (a origem fica no alto da cabeça). */
function gorro(): THREE.BufferGeometry {
  const o = new Obra();
  o.poupa = 0.7;
  const [v, b] = [0xc9242c, 0xfff6ea];
  o.em(0, -0.13, 0.02, () => {
    o.cor(v, 0.85, 'pano', 0.1).bola(0.33, 0, 0.06, 0, 1, 0.9, 1, 0, 0, 0, 22).barra([0.03, 0.2, -0.02], [-0.2, 0.52, -0.06], 0.27, 0.15, 18).bola(0.15, -0.2, 0.52, -0.06).barra([-0.2, 0.52, -0.06], [-0.47, 0.42, -0.02], 0.15, 0.075, 14);
    o.cor(b, 1, 'pedra', 0.1);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; o.bola(0.1, Math.cos(a) * 0.32, 0.03 + Math.sin(i * 2.4) * 0.008, Math.sin(a) * 0.32, 1, 0.95, 1, 0, 0, 0, 10); }
    o.bola(0.125, -0.52, 0.36, -0.01, 1, 1, 1, 0, 0, 0, 14);
  }, 0, 1, -0.08, -0.1);
  return (o.fecha().children[0] as THREE.Mesh).geometry;
}

/* ---------- tudo junto ---------- */
/** Uma casa na rua. Quando sai da tela, vira outra lá na frente. */
export class Casa {
  readonly g = new THREE.Group();
  planta!: Planta;
  readonly corpo: THREE.Mesh;
  readonly chamine: THREE.Mesh;
  private readonly luz: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  /** Lugar da casa e da boca da chaminé na rua. */
  x = 0;
  xc = 0;
  boca = 0;
  feita = false;
  /** A janela vai acendendo. */
  acesa = 0;
  private quer = 0;
  private espera = 0;
  /** A chaminé engole o presente: amassa e estica. */
  gole = 0;
  private vg = 0;
  constructor(material: THREE.Material) {
    this.corpo = new THREE.Mesh(undefined, material);
    this.chamine = new THREE.Mesh(undefined, material);
    this.luz = new THREE.Mesh(undefined as unknown as THREE.BufferGeometry, luzDaJanela());
    this.luz.renderOrder = 20;
    this.g.add(this.corpo, this.chamine, this.luz);
  }
  vira(p: Planta, x: number, vaga: number, boca: number): void {
    this.planta = p;
    this.corpo.geometry = p.corpo;
    this.luz.geometry = p.janelas;
    [this.x, this.xc, this.boca] = [x, x + vaga, boca];
    this.feita = false;
    this.acesa = this.quer = this.gole = this.vg = 0;
    this.chamine.position.set(vaga, boca - BOCA, 0);
  }
  acende(espera = 0): void { this.quer = 1; this.espera = espera; }
  engole(q = 3.4): void { this.vg -= q; }
  passo(dt: number, andou: number): void {
    this.g.position.x = this.x - andou;
    if ((this.espera -= dt) <= 0) this.acesa += (this.quer - this.acesa) * (1 - Math.exp(-dt * 7));
    this.vg += (-this.gole * 260 - this.vg * 13) * dt;
    this.gole += this.vg * dt;
    const k = THREE.MathUtils.clamp(this.gole, -0.22, 0.22);
    this.chamine.scale.set(1 - k * 0.55, 1 + k, 1 - k * 0.55);
    this.luz.visible = this.acesa > 0.01;
    this.luz.material.uniforms.uA.value = this.acesa * (1 + Math.max(0, -k) * 1.2);
  }
  solta(): void { this.luz.material.dispose(); }
}

/** O que custa montar. Fica guardado de uma fase para a outra, e vai embora quando a criança sai do jogo. */
export class Vila {
  readonly plantas = DESENHOS.map(planta);
  readonly presentes: THREE.BufferGeometry[];
  readonly monte: THREE.BufferGeometry;
  readonly material: THREE.Material;
  readonly gorro = gorro();
  readonly noel = new Noel({ faisca() {}, meio() {} });
  readonly ceu = new Ceu();
  readonly lua = lua();
  readonly neve = nevando();
  readonly fundo: THREE.Group[];
  private readonly canos = new Map<number, THREE.BufferGeometry>();
  constructor() {
    const forma = (f: (o: Obra) => void) => { const o = new Obra(); f(o); return o.fecha().children[0] as THREE.Mesh; };
    const caixas = ([[VINHO, OURO], [0x2f6fc4, 0xfff1d6], [VERDE, OURO], [0xf4e6cd, VINHO], [0x8d5bb0, 0xffe08a]] as const).map(([c, f]) => forma((o) => { o.poupa = 0.6; presente(o, 0, 0, 0, 1, 0.82, 0.92, 0, c, f); }));
    this.presentes = caixas.map((c) => c.geometry);
    this.material = caixas[0].material as THREE.Material;
    this.monte = forma((o) => { o.cor(NEVE, 1, 'pedra', 0.06); for (const [x, y, z, r] of [[0, 0, 0.1, 0.62], [-0.5, -0.06, 0.12, 0.42], [0.52, -0.05, 0.08, 0.44], [0.2, -0.04, 0.42, 0.4], [-0.24, -0.06, 0.4, 0.38], [0, -0.1, -0.3, 0.5]]) o.bola(r, x, y, z, 1.1, 0.6, 1, 0, 0, 0, 12); }).geometry;
    // o rastro de estrelas do trenó começa atrás da capibara, e não em cima dela
    this.noel.g.traverse((m) => { const q = (m as THREE.Points).isPoints && m.parent && ((m as THREE.Points).geometry.attributes.position as THREE.BufferAttribute); if (q) for (let i = 0; i < q.count; i++) if (q.getX(i) < -1) { q.setX(i, q.getX(i) - 1); const h = (m as THREE.Points).geometry.attributes.aH; h.setW(i, h.getW(i) * 0.36); } });
    const a = paisagem();
    emFaixas(a);
    this.fundo = [a, a.clone()];
    for (const g of this.fundo) g.traverse((m) => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; });
    this.ceu.pinta({ topo: 0x101a4c, base: 0x5b6bc0, estrelas: 1, sol: 0, forca: 1, ar: 0, arForca: 1 });
  }
  cano(w: number): THREE.BufferGeometry { let g = this.canos.get(w); if (!g) this.canos.set(w, (g = chamine(w))); return g; }
  /** Põe a paisagem no lugar; `perto` e `longe` são quanto se enxerga para cada lado. */
  passa(x0: number, perto: number, longe: number): void {
    this.fundo.forEach((g, i) => {
      const x = (g.position.x = i * PEDACO - x0);
      g.visible = Math.abs(x) - PEDACO / 2 < longe;
      for (const m of g.children) if (m.userData.x !== undefined) m.visible = Math.abs(x + m.userData.x) - PEDACO / FAIXAS / 2 < perto;
    });
  }
  solta(): void {
    for (const o of [this.noel.g, this.fundo[0]]) o.traverse((m) => (m as THREE.Mesh).geometry?.dispose());
    for (const g of [...this.plantas.flatMap((p) => [p.corpo, p.janelas]), ...this.presentes, this.monte, this.gorro, ...this.canos.values()]) g.dispose();
    for (const m of [this.ceu.malha, this.lua, this.neve]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  }
}

/** Punhado de neve ou de estrelinhas: uma malha só para todos os grãos, sem criar nada no meio do jogo. */
export class Punhado {
  readonly malha: THREE.InstancedMesh;
  private readonly l: { p: THREE.Vector3; v: THREE.Vector3; t: number; vida: number; tam: number; peso: number; gira: number }[];
  private vez = 0;
  private readonly o = new THREE.Object3D();
  constructor(g: THREE.BufferGeometry, m: THREE.Material, n = 40) {
    this.malha = new THREE.InstancedMesh(g, m, n);
    this.malha.frustumCulled = false;
    this.malha.visible = false;
    this.malha.raycast = () => {};
    this.l = Array.from({ length: n }, () => ({ p: v3(), v: v3(), t: 1, vida: 1, tam: 0, peso: 0, gira: 0 }));
  }
  solta(x: number, y: number, z: number, vx: number, vy: number, vz: number, tam: number, vida: number, peso = 3): void {
    const q = this.l[(this.vez = (this.vez + 1) % this.l.length)];
    q.p.set(x, y, z); q.v.set(vx, vy, vz);
    q.t = 0; q.vida = vida; q.tam = tam; q.peso = peso; q.gira = (Math.random() - 0.5) * 7;
  }
  passo(dt: number, andou: number): void {
    let vivos = 0;
    this.l.forEach((q, i) => {
      q.t += dt;
      const u = q.t / q.vida;
      if (u < 1) { vivos++; q.v.y -= q.peso * dt; q.v.multiplyScalar(1 - dt * 1.4); q.p.addScaledVector(q.v, dt); q.p.x -= andou; }
      this.o.position.copy(q.p);
      this.o.rotation.z = q.gira * q.t;
      this.o.scale.setScalar(u < 1 ? q.tam * Math.min(1, u * 9) * (1 - u * u) : 0);
      this.o.updateMatrix();
      this.malha.setMatrixAt(i, this.o.matrix);
    });
    this.malha.visible = vivos > 0;
    this.malha.instanceMatrix.needsUpdate = true;
  }
  solto(): void { this.malha.removeFromParent(); this.malha.dispose(); this.malha.geometry.dispose(); (this.malha.material as THREE.Material).dispose(); }
}
