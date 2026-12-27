/** Pintura, adesivos, rodas e enfeites em cima de qualquer veículo da garagem. A tinta e o adesivo são feitos na própria cor da lataria: não pesam nada. */
import * as THREE from 'three';
import { Obra, coracao, economia, estrela, laco, pisca } from '../festas/obra';
import { arranjo, bandeirinha } from '../festas/pecas';
import { FABRICA, PLACAS } from '../carros/modelos';
import { veiculo, type Veiculo } from '../vila';
import type { Estado } from '../dados';
import { PINTURAS, RODAS, temDeco, type Deco } from './itens';

type P3 = [number, number, number];
interface Base { obj: THREE.Object3D; rodas: THREE.Object3D[]; raioRoda: number }
/** Medidas de cada veículo, em metros, de frente para +z. */
interface Medida {
  /** Cor da lataria quando não vem de figura. */ tinta?: number; aro?: number;
  /** Quadradinho da paleta onde fica a cor da lataria e a do aro: [u0, u1, v0, v1]. */ lata?: [number, number, number, number]; calota?: [number, number, number, number];
  /** Onde vai o adesivo: de lado [z, y, tamanho], em cima [z, tamanho] e na frente [y, tamanho]. */ lado: P3; topo: [number, number]; frente: [number, number];
  /** Rodas: [x de fora, altura do meio, z da frente, z de trás, raio da calota]. */ rodas: [number, number, number, number, number];
  laco: [number, number, number, number]; antena: P3; bandeira: P3; flores: P3[]; /** Faróis: [x, y, z, tamanho]. */ farois: [number, number, number, number][]; asas: [number, number, number, number]; luzes: P3[];
  /** Nos carros: altura do fio de luzinhas (abaixo dos vidros) e meia largura do canteiro de flores. */ fio?: number; canteiro?: number; /** Não tem farol: ganha um par de faroizinhos. */ semFarol?: boolean;
  /** Carro da loja: feito em código, com a cor dos detalhes separada. */ tinta2?: number; mede?: boolean;
  /** Atrás, em cima do porta-malas: [z, meia largura, altura mínima]. */ mala?: P3;
}
const cel = (u: number, v: number): [number, number, number, number] => [u - 0.05, u + 0.05, v, v + 0.24];
/** Fio de luzinhas dos dois lados, de trás para a frente. */
const dosLados = (l: P3[]): P3[] => [...l.map(([x, y, z]): P3 => [-x, y, z]), ...[...l].reverse()];
export const MEDIDAS: Record<string, Medida> = {
  bicicleta: { tinta: 0x2bb3c0, aro: 0xe9eef2, lado: [0.4, 0.645, 0.15], topo: [0.4, 0], frente: [0.645, 0.16], rodas: [0.028, 0.24, 0.42, -0.42, 0.15], laco: [0, 0.79, 0.29, 0.075], antena: [-0.12, 0.5, -0.4], bandeira: [0.1, 0.42, -0.46], flores: [[-0.12, 0.73, 0.5], [-0.04, 0.745, 0.51], [0.04, 0.745, 0.51], [0.12, 0.73, 0.5]], farois: [[-0.08, 0.65, 0.505, 0.075], [0.08, 0.65, 0.505, 0.075]], semFarol: true, asas: [0.06, 0.42, -0.3, 0.75], luzes: [[0, 0.52, -0.16], [0.03, 0.27, -0.04], [0.03, 0.5, 0.27], [0.03, 0.55, -0.12]] },
  moto: { tinta: 0xf0503c, aro: 0xdfe5ea, lado: [-0.38, 0.43, 0.25], topo: [0.47, 0], frente: [0.5, 0.25], rodas: [0.066, 0.22, 0.47, -0.47, 0.12], laco: [0, 0.6, 0.45, 0.085], antena: [-0.13, 0.57, -0.58], bandeira: [0.13, 0.57, -0.6], flores: [[-0.16, 0.86, 0.3], [-0.08, 0.875, 0.31], [0.08, 0.875, 0.31], [0.16, 0.86, 0.3]], farois: [[0, 0.72, 0.42, 0.1]], asas: [0.17, 0.42, -0.42, 0.85], luzes: dosLados([[0.18, 0.6, -0.6], [0.19, 0.57, -0.38], [0.19, 0.52, -0.12], [0.17, 0.34, 0.06], [0.2, 0.42, 0.3], [0.2, 0.74, 0.27]]) },
  carro: { lata: cel(0.469, 0.255), calota: cel(0.719, 0.505), lado: [-0.01, 0.39, 0.2], topo: [0.6, 0.27], frente: [0, 0], fio: 0.462, canteiro: 0.24, rodas: [0.373, 0.185, 0.513, -0.483, 0.118], laco: [0, 0.445, 0.83, 0.145], antena: [0.2, 0.6, -0.6], bandeira: [-0.24, 0.6, -0.62], flores: [], farois: [[-0.275, 0.355, 0.79, 0.13], [0.275, 0.355, 0.79, 0.13]], asas: [0.37, 0.46, -0.42, 1], luzes: [] },
  van: { lata: cel(0.969, 0.255), calota: cel(0.719, 0.505), lado: [-0.24, 0.675, 0.3], topo: [0.71, 0.2], frente: [0, 0], fio: 0.505, canteiro: 0.26, rodas: [0.403, 0.2, 0.53, -0.495, 0.124], laco: [0, 0.525, 0.88, 0.145], antena: [0.24, 0.9, -0.66], bandeira: [-0.26, 0.9, -0.68], flores: [], farois: [[-0.3, 0.48, 0.83, 0.12], [0.3, 0.48, 0.83, 0.12]], asas: [0.45, 0.62, -0.46, 1.1], luzes: [] },
  carrao: { lata: cel(0.844, 0.255), calota: cel(0.719, 0.505), lado: [0.02, 0.487, 0.255], topo: [0.66, 0.32], frente: [0, 0], fio: 0.575, canteiro: 0.27, rodas: [0.462, 0.23, 0.523, -0.487, 0.142], laco: [0, 0.545, 0.91, 0.15], antena: [0.28, 0.68, -0.66], bandeira: [-0.3, 0.68, -0.68], flores: [], farois: [[-0.315, 0.52, 0.86, 0.14], [0.315, 0.52, 0.86, 0.14]], asas: [0.46, 0.56, -0.44, 1.1], luzes: [] },
  corrida: { lata: cel(0.844, 0.255), calota: cel(0.594, 0.255), lado: [-0.24, 0.27, 0.22], topo: [0.42, 0.24], frente: [0, 0], fio: 0, canteiro: 0.13, semFarol: true, rodas: [0.535, 0.245, 0.524, -0.72, 0.2], laco: [0, 0.38, 0.8, 0.14], antena: [0.17, 0.44, -0.9], bandeira: [-0.17, 0.44, -0.92], flores: [], farois: [[-0.09, 0.26, 0.9, 0.085], [0.09, 0.26, 0.9, 0.085]], asas: [0.34, 0.42, -0.36, 0.95], luzes: [] },
  joaninha: { ...FABRICA.joaninha, mede: true, lado: [-0.12, 0.42, 0.23], topo: [0.47, 0.26], frente: [0, 0], fio: 0.5, canteiro: 0.2, rodas: [0.475, 0.205, 0.5, -0.5, 0.125], laco: [0, 0.5, 0.72, 0.13], antena: [0.2, 0.6, -0.62], bandeira: [-0.2, 0.6, -0.64], flores: [], farois: [[-0.19, 0.6, 0.72, 0.13], [0.19, 0.6, 0.72, 0.13]], asas: [0.42, 0.5, -0.32, 1.05], luzes: [], mala: [-0.62, 0.24, 0.55] },
  jipe: { ...FABRICA.jipe, mede: true, lado: [-0.15, 0.37, 0.19], topo: [0.55, 0.3], frente: [0, 0], fio: 0.42, canteiro: 0.26, rodas: [0.55, 0.265, 0.54, -0.5, 0.165], laco: [0, 0.6, 0.86, 0.14], antena: [0.32, 0.6, -0.68], bandeira: [-0.32, 0.6, -0.7], flores: [], farois: [[-0.255, 0.48, 0.89, 0.085], [0.255, 0.48, 0.89, 0.085]], asas: [0.42, 0.52, -0.34, 1.05], luzes: [], mala: [-0.66, 0.3, 0.6] },
  picape: { ...FABRICA.picape, mede: true, lado: [-0.12, 0.46, 0.17], topo: [0.62, 0.28], frente: [0, 0], fio: 0.53, canteiro: 0.26, rodas: [0.548, 0.23, 0.6, -0.62, 0.142], laco: [0, 0.57, 0.95, 0.13], antena: [0.36, 0.58, -0.43], bandeira: [-0.36, 0.58, -0.97], flores: [], farois: [[-0.37, 0.47, 0.91, 0.085], [0.37, 0.47, 0.91, 0.085]], asas: [0.45, 0.5, -0.24, 1], luzes: [], mala: [-0.46, 0.34, 0.58] },
  conversivel: { ...FABRICA.conversivel, mede: true, lado: [0.24, 0.32, 0.15], topo: [0.62, 0.3], frente: [0, 0], fio: 0.49, canteiro: 0.24, rodas: [0.49, 0.21, 0.63, -0.64, 0.128], laco: [0, 0.47, 1.0, 0.13], antena: [0.24, 0.52, -0.86], bandeira: [-0.24, 0.52, -0.9], flores: [], farois: [[-0.32, 0.41, 1.01, 0.08], [0.32, 0.41, 1.01, 0.08]], asas: [0.45, 0.48, -0.3, 1.05], luzes: [], mala: [-0.86, 0.28, 0.5] },
  futuro: { ...FABRICA.futuro, mede: true, lado: [-0.12, 0.36, 0.2], topo: [0.6, 0.28], frente: [0, 0], fio: 0.44, canteiro: 0.2, rodas: [0.55, 0.205, 0.56, -0.58, 0.13], laco: [0, 0.41, 0.86, 0.13], antena: [0.1, 0.55, -0.72], bandeira: [-0.1, 0.55, -0.76], flores: [], farois: [[-0.2, 0.36, 0.93, 0.085], [0.2, 0.36, 0.93, 0.085]], semFarol: true, asas: [0.45, 0.42, -0.2, 1], luzes: [], mala: [-0.7, 0.16, 0.5] },
};
MEDIDAS.carro.mala = [-0.72, 0.3, 0.5]; MEDIDAS.van.mala = [-0.5, 0.3, 0.85]; MEDIDAS.carrao.mala = [-0.72, 0.32, 0.6]; MEDIDAS.corrida.mala = [-0.6, 0.12, 0.42];

/* ---------- adesivos ---------- */
const TINTA = '#4a2b1c';
/** Desenha uma vez a forma com contorno branco, como adesivo de verdade. */
function desenha(c: CanvasRenderingContext2D, id: string): void {
  const bola = (x: number, y: number, r: number, cor: string) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = cor; c.fill(); };
  const forma = (pinta: () => void, cor: string) => { c.lineJoin = 'round'; c.beginPath(); pinta(); c.lineWidth = 34; c.strokeStyle = '#fffaf0'; c.stroke(); c.fillStyle = cor; c.fill(); };
  const pontas = (n: number, r1: number, r2: number) => { for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, r = i % 2 ? r2 : r1; c.lineTo(128 + Math.cos(a) * r, 132 + Math.sin(a) * r); } c.closePath(); };
  if (id === 'coracao') { forma(() => { c.moveTo(128, 214); c.bezierCurveTo(28, 142, 26, 48, 88, 48); c.bezierCurveTo(112, 48, 128, 66, 128, 82); c.bezierCurveTo(128, 66, 144, 48, 168, 48); c.bezierCurveTo(230, 48, 228, 142, 128, 214); }, '#e8506a'); c.beginPath(); c.ellipse(82, 88, 13, 21, 0.6, 0, 6.3); c.fillStyle = '#ffb4c0'; c.fill(); }
  if (id === 'estrela') { forma(() => pontas(5, 104, 50), '#f6c22f'); c.beginPath(); c.ellipse(104, 104, 9, 20, 0.5, 0, 6.3); c.fillStyle = '#ffe99a'; c.fill(); }
  if (id === 'flor') { const p = [0, 1, 2, 3, 4].map((i) => [128 + Math.sin(i * 1.2566) * 56, 130 - Math.cos(i * 1.2566) * 56]); for (const [x, y] of p) bola(x, y, 57, '#fffaf0'); for (const [x, y] of p) bola(x, y, 42, '#f285ad'); bola(128, 130, 33, '#f6c22f'); bola(119, 121, 9, '#ffe99a'); }
  if (id === 'laranja') { c.save(); c.translate(148, 58); c.rotate(-0.5); c.beginPath(); c.ellipse(28, 0, 40, 19, 0, 0, 6.3); c.lineWidth = 28; c.strokeStyle = '#fffaf0'; c.stroke(); c.restore(); bola(120, 146, 96, '#fffaf0'); c.save(); c.translate(148, 58); c.rotate(-0.5); c.beginPath(); c.ellipse(28, 0, 40, 19, 0, 0, 6.3); c.fillStyle = '#5fa148'; c.fill(); c.restore(); bola(120, 146, 80, '#f0862a'); c.beginPath(); c.ellipse(90, 116, 15, 24, 0.7, 0, 6.3); c.fillStyle = '#ffc27a'; c.fill(); bola(134, 82, 7, '#7d4f2b'); }
  if (id === 'patinha') { const d: [number, number, number, number][] = [[66, 118, 24, 32], [106, 74, 25, 34], [152, 74, 25, 34], [192, 118, 24, 32]]; for (const k of [1, 0]) { c.fillStyle = k ? '#fffaf0' : '#8a5230'; for (const [x, y, a, b] of d) { c.beginPath(); c.ellipse(x, y, a + k * 15, b + k * 15, 0, 0, 6.3); c.fill(); } c.beginPath(); c.ellipse(129, 172, 52 + k * 15, 44 + k * 15, 0, 0, 6.3); c.fill(); } }
  if (id === 'raio') forma(() => { for (const [x, y] of [[150, 26], [62, 146], [118, 146], [98, 232], [196, 104], [138, 104]]) c.lineTo(x, y); c.closePath(); }, '#ffcb30');
}
const figuras = new Map<string, HTMLCanvasElement>();
export function figuraAdesivo(id: string): HTMLCanvasElement {
  let t = figuras.get(id);
  if (t) return t;
  t = document.createElement('canvas');
  t.width = t.height = 256;
  const c = t.getContext('2d')!;
  if (id === 'bolinhas' || id === 'listras') {
    // na figura do botão; no carro o desenho é feito na própria tinta
    c.save(); c.beginPath(); c.roundRect(26, 26, 204, 204, 46); c.fillStyle = '#5fa6dd'; c.fill(); c.clip(); c.fillStyle = '#fffaf0';
    if (id === 'listras') { c.fillRect(74, 0, 38, 256); c.fillRect(144, 0, 38, 256); } else for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(40 + j * 58 + (i % 2) * 29, 34 + i * 50, 15, 0, 6.3); c.fill(); }
    c.restore(); c.strokeStyle = TINTA; c.lineWidth = 0;
  } else desenha(c, id);
  figuras.set(id, t);
  return t;
}
const nada = new THREE.DataTexture(new Uint8Array(4), 1, 1);
nada.needsUpdate = true;
const texturas = new Map<string, THREE.Texture>();
function textura(id: string): THREE.Texture {
  let t = texturas.get(id);
  if (!t) { t = new THREE.CanvasTexture(figuraAdesivo(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texturas.set(id, t); }
  return t;
}

/* ---------- a pintura ---------- */
const cor = new THREE.Color();
const tom = (l: { id: string; tom?: string }[], id: string): THREE.Vector3 => { const t = l.find((x) => x.id === id)?.tom; if (!t) return new THREE.Vector3(id === 'arcoiris' ? -2 : -1, 0, 0); cor.set(t); return new THREE.Vector3(cor.r, cor.g, cor.b); };
/** Passa a tinta nova e cola o adesivo na lataria desta peça. `ate`: do espaço da peça para o do veículo. */
function pinta(velho: THREE.MeshStandardMaterial, ate: THREE.Matrix4, d: Deco, m: Medida): THREE.MeshStandardMaterial {
  const novo = velho.clone(), modo = d.adesivo === 'listras' ? 2 : d.adesivo === 'bolinhas' ? 3 : d.adesivo ? 1 : 0;
  const u = { uAte: { value: ate }, uTinta: { value: tom(PINTURAS, d.cor) }, uAro: { value: tom(RODAS, d.roda) }, uLata: { value: new THREE.Vector4(...(m.lata ?? [0, 0, 0, 0])) }, uCalota: { value: new THREE.Vector4(...(m.calota ?? [0, 0, 0, 0])) },
    uModo: { value: modo }, uDes: { value: modo === 1 ? textura(d.adesivo) : nada }, uLado: { value: new THREE.Vector3(...m.lado) }, uTopo: { value: new THREE.Vector2(...m.topo) }, uFrente: { value: new THREE.Vector2(...m.frente) } };
  novo.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vNo; uniform mat4 uAte;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = (uAte * vec4(position, 1.)).xyz; vNo = mat3(uAte) * normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO, vNo; uniform vec3 uTinta, uAro, uLado; uniform vec4 uLata, uCalota; uniform vec2 uTopo, uFrente; uniform float uModo; uniform sampler2D uDes;
      float cela(vec2 p, vec4 c) { return step(c.x, p.x) * step(p.x, c.y) * step(c.z, p.y) * step(p.y, c.w); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float lata = 1., claro = 1.;
        #ifdef USE_MAP
          lata = cela(vMapUv, uLata); claro = mix(1.1, .8, clamp((vMapUv.y - uLata.z) / .24, 0., 1.));
          if (uAro.x >= 0.) diffuseColor.rgb = mix(diffuseColor.rgb, uAro * mix(1.05, .85, clamp((vMapUv.y - uCalota.z) / .24, 0., 1.)), cela(vMapUv, uCalota));
        #endif
        vec3 n = normalize(vNo), a = abs(n), tinta = uTinta.x >= 0. ? uTinta * claro : diffuseColor.rgb;
        if (uTinta.x < -1.5) { vec3 h = .5 + .5 * cos(6.2832 * (vO.z * .52 + .12 + vec3(0., .67, .33))); tinta = mix(h * h * .8, vec3(.8, .66, .5), .36) * claro * .95; }
        float lateral = step(max(a.y, a.z), a.x), cima = (1. - lateral) * step(a.z, a.y);
        if (uModo > 2.5) { vec2 q = lateral > .5 ? vO.zy : cima > .5 ? vO.xz : vO.xy; q /= .125; q.x += .5 * step(1., mod(q.y, 2.)); float r = length(fract(q) - .5), w = fwidth(q.y) * .7 + .02; tinta = mix(tinta, vec3(.96, .9, .8), 1. - smoothstep(.24 - w, .24 + w, r)); }
        else if (uModo > 1.5) { float p = lateral > .5 ? abs(vO.y - uLado.y) + .055 : abs(vO.x), w = fwidth(p) + .002; tinta = mix(tinta, vec3(.96, .9, .8), smoothstep(.045 - w, .045 + w, p) * (1. - smoothstep(.105 - w, .105 + w, p))); }
        else if (uModo > .5) {
          vec2 q = lateral > .5 ? vec2(-(vO.z - uLado.x) * sign(n.x), vO.y - uLado.y) / uLado.z : cima > .5 ? vec2(vO.x, uTopo.x - vO.z) / max(uTopo.y, 1e-4) : vec2(vO.x * sign(n.z), vO.y - uFrente.x) / max(uFrente.y, 1e-4);
          float vale = lateral > .5 ? 1. : cima > .5 ? step(0., n.y) * step(.001, uTopo.y) : step(0., n.z) * step(.001, uFrente.y);
          vec4 t = texture2D(uDes, q + .5); vec2 b = step(abs(q), vec2(.5)); tinta = mix(tinta, t.rgb / max(t.a, .01), t.a * b.x * b.y * vale); }
        diffuseColor.rgb = mix(diffuseColor.rgb, tinta, lata); }`);
  };
  novo.customProgramCacheKey = () => 'lataria';
  return novo;
}

/* ---------- rodas ---------- */
/** Calota redonda virada para fora (+x). */
function calota(o: Obra, id: string, r: number): void {
  const fora = (f: () => void) => o.em(0, 0, 0, f, Math.PI / 2, r);
  if (id === 'flor') fora(() => { o.cor(0x7cc07a, 0.6).tubo(1, 1, 0.12, 0, 0, 0, Math.PI / 2, 0, 0, 26); o.cor(0xfff4e2, 0.6); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; o.bola(0.34, Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0.12, 1, 1, 0.4, 0, 0, 0, 12); } o.cor(0xf2b632, 0.5).bola(0.3, 0, 0, 0.16, 1, 1, 0.55, 0, 0, 0, 14); });
  if (id === 'estrela') fora(() => o.cor(0x5b8fdc, 0.6).tubo(1, 1, 0.12, 0, 0, 0, Math.PI / 2, 0, 0, 26).cor(0xf6c22f, 0.45).forma(estrela(5, 0.5), 0.14, 0, 0, 0.12, 0, 0, 0, 0.8, 0.05).cor(0xfff4e2, 0.5).bola(0.16, 0, 0, 0.26, 1, 1, 0.5, 0, 0, 0, 12));
  if (id === 'laranja') fora(() => {
    o.cor(0xee8428, 0.6).tubo(1, 1, 0.12, 0, 0, 0, Math.PI / 2, 0, 0, 28).cor(0xfff0d2, 0.7).tubo(0.86, 0.86, 0.03, 0, 0, 0.12, Math.PI / 2, 0, 0, 28);
    const gomo = new THREE.Shape(); gomo.moveTo(0, 0.12); gomo.quadraticCurveTo(-0.34, 0.6, -0.25, 0.72); gomo.quadraticCurveTo(0, 0.86, 0.25, 0.72); gomo.quadraticCurveTo(0.34, 0.6, 0, 0.12);
    for (let i = 0; i < 8; i++) o.cor(0xf69a35, 0.4).varia(0.05).forma(gomo, 0.03, 0, 0, 0.16, 0, 0, (i * Math.PI) / 4, 1, 0.015, 4);
  });
}
const GIRAM = new Set(['flor', 'estrela', 'laranja']);

/* ---------- enfeites ---------- */
function patinho(o: Obra): void {
  o.cor(0xf7cb3e, 0.7).bola(0.5, 0, 0.36, -0.06, 0.95, 0.78, 1.15).bola(0.36, 0, 0.98, 0.14).bola(0.18, 0, 0.5, -0.66, 0.8, 0.7, 1.1, -0.5);
  for (const l of [1, -1]) o.cor(0xefbb2c, 0.7).bola(0.3, 0.44 * l, 0.4, -0.12, 0.35, 0.62, 1.05, 0.15).cor(0x2a1a14, 0.2).bola(0.062, 0.15 * l, 1.06, 0.45).cor(0xffffff, 0.3).bola(0.02, 0.165 * l, 1.085, 0.505).cor(0xf4a3a0, 0.8).bola(0.06, 0.25 * l, 0.93, 0.38, 1, 0.8, 0.5);
  o.cor(0xf08a2c, 0.5).bola(0.15, 0, 0.93, 0.5, 1.15, 0.5, 1.1);
}
function asa(o: Obra, l: number): void {
  // três penas grandes e a ombreira, abertas para trás
  [[0.52, 0.62, 0.95], [0.36, 0.42, 0.72], [0.2, 0.26, 0.5]].forEach(([y, a, c], i) => o.cor([0xfffaf2, 0xf6ecdf, 0xeaddcb][i], 0.8).bola(0.16, l * 0.05, y * 0.42 + Math.sin(a) * c * 0.17, -c * 0.2, 0.3, 0.52, c * 1.35, a, 0, 0, 14));
  o.cor(0xfffaf2, 0.8).bola(0.07, l * 0.04, 0.05, 0.04, 0.6, 1, 1, 0, 0, 0, 12);
}
function cilios(o: Obra, [x, y, z, t]: [number, number, number, number]): void {
  const lado = Math.sign(x) || 1;
  o.cor(0x33201a, 0.55);
  // quatro fios grossos, abertos para fora e virados na ponta
  for (const k of x ? [-0.5, -0.05, 0.4, 0.85] : [-0.9, -0.32, 0.32, 0.9]) { const u = (x ? lado : 1) * k, a = 1 - Math.abs(k) * 0.12; o.fio([[x + u * t * 0.62, y + t * 0.3, z - t * 0.05], [x + u * t * 0.86, y + t * 0.62 * a, z + t * 0.34], [x + u * t * 1.35, y + t * 1.12 * a, z + t * 0.46]], t * 0.1, 7).bola(t * 0.1, x + u * t * 1.35, y + t * 1.12 * a, z + t * 0.46, 1, 1, 1, 0, 0, 0, 7); }
}
/** Duas malas de viagem amarradas com cinta. */
function malas(o: Obra, w: number): void {
  const L = Math.min(0.44, w * 1.5);
  o.cor(0xb8794a, 0.7).cubo(L, 0.15, 0.22, 0, 0, 0, 0, 0.06, 0, 0.03).cor(0xe9c06a, 0.4); for (const l of [1, -1]) o.cubo(0.03, 0.156, 0.226, l * L * 0.3, -0.002, 0, 0, 0.06, 0, 0.012);
  o.cor(0x6aa7c9, 0.7).cubo(L * 0.7, 0.12, 0.19, -L * 0.08, 0.152, 0, 0, -0.14, 0, 0.028).cor(0xfff4e2, 0.7).forma(coracao(), 0.03, -L * 0.06, 0.212, 0.098, 0, -0.14, 0, 0.034, 0);
  o.cor(0x5a3b28, 0.6).aro(0.032, 0.008, -L * 0.08, 0.278, 0, 0, -0.14, 0, Math.PI, 12);
}
/** Prancha de surfe em pé, com faixa e flor. */
function prancha(o: Obra): void {
  o.cor(0x7fd0c4, 0.4).bola(0.5, 0, 0.44, 0, 0.27, 1, 0.045, 0, 0, 0, 26).cor(0xfff4e2, 0.45).bola(0.5, 0, 0.44, 0.002, 0.07, 0.97, 0.047, 0, 0, 0, 22).cor(0xf2899f, 0.5);
  for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; o.bola(0.028, Math.sin(a) * 0.036, 0.62 + Math.cos(a) * 0.036, 0.026, 1, 1, 0.35, 0, 0, 0, 10); }
  o.cor(0xf6c944, 0.5).bola(0.02, 0, 0.62, 0.032, 1, 1, 0.5, 0, 0, 0, 10);
}
/** Foguetinho deitado, com fogo de brincadeira. */
function foguete(o: Obra): void {
  o.cor(0xf4efe6, 0.35).tubo(0.062, 0.066, 0.26, 0, 0, -0.13, Math.PI / 2, 0, 0, 20).cor(0xe5574c, 0.4).torno([[0.063, 0], [0.056, 0.05], [0.03, 0.1], [0, 0.125]], 0, 0, 0.13, 20, 1, Math.PI / 2).tubo(0.068, 0.068, 0.03, 0, 0, -0.06, Math.PI / 2, 0, 0, 20);
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; o.em(0, 0, 0, () => o.cubo(0.014, 0.07, 0.1, 0, 0.055, -0.1, 0.25, 0, 0, 0.006), 0, 1, 0, a); }
  o.cor(0x4a4e5c, 0.4).tubo(0.05, 0.04, 0.04, 0, 0, -0.17, Math.PI / 2, 0, 0, 18).cor(0xffb347, 0.4, 'liso', 0.7).torno([[0.036, 0], [0.042, 0.04], [0.02, 0.11], [0, 0.16]], 0, 0, -0.165, 16, 1, -Math.PI / 2).cor(0xfff0a8, 0.4, 'liso', 0.8).torno([[0.02, 0], [0.024, 0.03], [0, 0.1]], 0, 0, -0.18, 12, 1, -Math.PI / 2);
}
/** A placa do carro, com o nome dela. */
function placa(nome: string): THREE.Mesh {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80;
  const x = c.getContext('2d')!, t = nome.toUpperCase().slice(0, 10);
  x.fillStyle = '#4a2b1c'; x.beginPath(); x.roundRect(0, 0, 256, 80, 18); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(6, 6, 244, 68, 13); x.fill(); x.fillStyle = '#5fa6dd'; x.beginPath(); x.roundRect(6, 6, 244, 12, [13, 13, 0, 0]); x.fill();
  let q = 46; do x.font = `400 ${q}px 'Lilita One'`; while (x.measureText(t).width > 222 && (q -= 2) > 16);
  x.fillStyle = '#4a2b1c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 48);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 4;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.084), new THREE.MeshStandardMaterial({ map: m, transparent: true, roughness: 0.6 }));
  p.name = 'placa';
  return p;
}
/** Mede a lataria com um raio: assim o enfeite encosta certinho em qualquer carro. */
function trena(obj: THREE.Object3D) {
  const r = new THREE.Raycaster(), ir = (o: P3, d: P3) => { r.set(new THREE.Vector3(...o), new THREE.Vector3(...d)); return r.intersectObject(obj, true)[0]?.point; };
  return { topo: (x: number, z: number, y = 0) => ir([x, 3, z], [0, -1, 0])?.y ?? y, frente: (x: number, y: number, z = 0) => ir([x, y, 3], [0, 0, -1])?.z ?? z, lado: (y: number, z: number, x = 0) => ir([3, y, z], [-1, 0, 0])?.x ?? x };
}
export function enfeitar(o: Obra, id: string, m: Medida, mede?: ReturnType<typeof trena>): void {
  if (id === 'laco') { const [x, y, z, t] = m.laco; laco(o, x, y, (mede ? mede.frente(x, y, z) : z) + t * 0.18, t, 0xee5f95, -0.12); }
  if (id === 'antena') { const [x, y0, z] = m.antena, y = (mede?.topo(x, z, y0) ?? y0) - 0.02; o.cor(0x5a5f6e, 0.4).barra([x, y, z], [x, y + 0.36, z], 0.009).cor(0xe5574c, 0.5).bola(0.022, x, y + 0.02, z); o.em(x, y + 0.34, z, patinho, x > 0 ? -0.25 : 0.25, 0.125); }
  if (id === 'bandeira') {
    const [x, y0, z] = m.bandeira, y = (mede?.topo(x, z, y0) ?? y0) - 0.02;
    o.cor(0xf5e8cf, 0.6).barra([x, y, z], [x, y + 0.56, z], 0.011).cor(0xf2b632, 0.4).bola(0.026, x, y + 0.57, z);
    o.em(x, y + 0.43, z, () => { o.em(0, 0, 0, () => bandeirinha(o, 0x4b9fe0, 0.2, false), 0, 1, 0, -Math.PI / 2); o.cor(0xfff4e2, 0.8, 'pano', 0, 0, 0.5).forma(coracao(), 0.05, -0.075, 0, 0, 0, 0, 0, 0.036, 0); }, Math.PI / 2);
  }
  if (id === 'flores') {
    // no pé do para-brisa; na bicicleta e na moto, no guidão
    const pts = m.flores.length ? m.flores : mede ? [-1, -0.5, 0, 0.5, 1].map((k): P3 => { const x = k * m.canteiro!, z = m.topo[0] - m.topo[1] * 0.62; return [x, mede.topo(x, z) + 0.03, z]; }) : [];
    o.em(0, 0, 0, () => arranjo(o, pts, 0.062, [0xf285ad, 0xfff4e2, 0xf6c944, 0xa184d8], 2));
  }
  if (id === 'cilios') for (const f of m.farois) { cilios(o, [f[0], f[1], (mede ? mede.frente(f[0], f[1], f[2]) : f[2]) + 0.01, f[3]]); if (m.semFarol) o.cor(0xcfd6dc, 0.4).bola(f[3] * 0.56, f[0], f[1], mede ? mede.frente(f[0], f[1], f[2]) : f[2], 1, 1, 0.35, 0, 0, 0, 14).cor(0xfff3c4, 0.25, 'liso', 0.15).bola(f[3] * 0.45, f[0], f[1], (mede ? mede.frente(f[0], f[1], f[2]) : f[2]) + f[3] * 0.1, 1, 1, 0.5, 0, 0, 0, 14); }
  if (id === 'asas') for (const l of [1, -1]) { const [x, y, z, t] = m.asas; o.em(l * ((mede ? mede.lado(y, z, x) : x) + 0.012), y, z, () => asa(o, l), 0, t, 0, -l * 0.35); }
  if (m.mala && ['malas', 'aerofolio', 'prancha', 'foguetes'].includes(id)) {
    const [z, w, y0] = m.mala, y = (mede?.topo(w * 0.5, z, y0) ?? y0) - 0.012;
    if (id === 'malas') o.em(0, y, z, () => malas(o, w), 0, 1);
    if (id === 'aerofolio') { const L = Math.max(0.34, m.rodas[0] * 0.82); o.cor(0x4a4e5c, 0.4); for (const l of [1, -1]) o.barra([l * w * 0.7, y - 0.01, z], [l * w * 0.7, y + 0.2, z - 0.07], 0.016); o.cor(0xe5574c, 0.4).cubo(L * 2, 0.026, 0.17, 0, y + 0.2, z - 0.09, 0.14, 0, 0, 0.012).cor(0xfff4e2, 0.45).cubo(L * 1.2, 0.006, 0.05, 0, y + 0.226, z - 0.09, 0.14, 0, 0, 0.002).cor(0xc94439, 0.4); for (const l of [1, -1]) o.cubo(0.022, 0.1, 0.2, l * L, y + 0.16, z - 0.09, 0.14, 0, 0, 0.01); }
    if (id === 'prancha') o.em(-w * 0.55, y, z - 0.02, () => prancha(o), 0.5, 1, -0.2, 0.12);
    if (id === 'foguetes') for (const l of [1, -1]) o.em(l * Math.max(0.2, w * 0.85), y + 0.085, z - 0.02, () => foguete(o), 0, 1);
  }
  if (id === 'pisca') {
    // no carro o fio passa logo abaixo dos vidros; no de corrida, por cima do bico
    const pts = m.luzes.length ? m.luzes : !mede ? [] : m.fio ? dosLados([-0.8, -0.45, -0.1, 0.25, 0.55, 0.78].map((z): P3 => { const L = m.rodas[0], alto = Math.min(m.fio!, mede.topo(L * 0.8, z, m.fio) - 0.02); return [mede.lado(alto, z, L) + 0.012, alto, z]; }))
      : dosLados(([[0.2, -0.5], [0.2, -0.24], [0.19, 0.1], [0.14, 0.4], [0.1, 0.7]] as const).map(([x, z]): P3 => [x, mede.topo(x, z) + 0.05, z]));
    if (pts.length) pisca(o, pts, 0.012, m.luzes.length ? 14 : 22, [0xffd65c, 0xff7d8f, 0x7fd0ff, 0x9be07f], 0.034, 0x5a4632, 0.55);
  }
}

const pecas = (g: THREE.Object3D): THREE.BufferGeometry[] => { const l: THREE.BufferGeometry[] = []; g.traverse((x) => { const q = (x as THREE.Mesh).geometry; if (q) l.push(q); }); return l; };
/** Veste o veículo com o que ela escolheu. */
export function decora<T extends Base>(v: T, id: string, d: Deco): T {
  const m = MEDIDAS[id];
  if (!m) return v;
  v.obj.updateMatrixWorld(true);
  const volta = v.obj.matrixWorld.clone().invert(), mede = m.lata || m.mede ? trena(v.obj) : undefined;
  const o = new Obra(), meus: { dispose(): void }[] = [];
  for (const e of d.enfeite) enfeitar(o, e, m, mede);
  if (d.cor || d.cor2 || d.adesivo || d.roda) {
    const aros = new Set<THREE.Object3D>(v.rodas.flatMap((r) => r.children)), aro = d.roda ? new THREE.MeshStandardMaterial({ color: RODAS.find((x) => x.id === d.roda)?.tom, roughness: 0.4 }) : null;
    const detalhe = m.tinta2 !== undefined && d.cor2 ? new THREE.MeshStandardMaterial({ color: PINTURAS.find((x) => x.id === d.cor2)?.tom, roughness: 0.42 }) : null;
    if (aro) meus.push(aro);
    if (detalhe) meus.push(detalhe);
    v.obj.traverse((x) => {
      const p = x as THREE.Mesh, mt = p.material as THREE.MeshStandardMaterial;
      if (!p.isMesh || Array.isArray(mt)) return;
      const c = mt.color.getHex();
      if (p.name === 'obra' || p.name === 'placa') return;
      if (aros.has(p)) { if (aro && c === m.aro) p.material = aro; }
      else if (detalhe && c === m.tinta2) p.material = detalhe;
      // na bicicleta o adesivo vai na caixinha da frente
      else if (m.lata ? !!mt.map : c === m.tinta) meus.push((p.material = pinta(mt, volta.clone().multiply(p.matrixWorld), id === 'bicicleta' ? { ...d, adesivo: '' } : d, m)));
      else if (id === 'bicicleta' && c === 0xe0a050 && d.adesivo) meus.push((p.material = pinta(mt, volta.clone().multiply(p.matrixWorld), { ...d, cor: '' }, m)));
    });
  }
  if (GIRAM.has(d.roda)) {
    const [x, y, zf, zt, r] = m.rodas, uma = (() => { const c = new Obra(); for (const l of [1, -1]) c.em(l * x, 0, 0, () => calota(c, d.roda, r), l > 0 ? 0 : Math.PI); return c.fecha(); })();
    meus.push(...pecas(uma));
    if (v.rodas.length) for (const g of v.rodas) g.add(uma.clone());
    else for (const z of [zf, zt]) { const g = uma.clone(); g.position.set(0, y, z); v.obj.add(g); v.rodas.push(g); }
  }
  v.raioRoda = m.rodas[1];
  if (d.enfeite.length) { const g = o.fecha(); meus.push(...pecas(g)); v.obj.add(g); }
  // no celular simples só o veículo faz sombra: a dos enfeites, pequenininha, pesaria à toa
  if (economia.leve) v.obj.traverse((x) => { const q = (x as THREE.Mesh).geometry; if (q && meus.includes(q)) x.castShadow = false; });
  v.obj.userData.solta = () => { for (const x of meus) x.dispose(); };
  return v;
}

/** Latinha de tinta aberta, com a tinta escorrendo na beirada. */
export function lata(o: Obra, x: number, y: number, z: number, tom: THREE.ColorRepresentation, r: number): void {
  o.cor(0xdfe3e6, 0.35).tubo(r, r * 0.96, r * 1.9, x, y, z, 0, 0, 0, 22).cor(0xb9c0c6, 0.35).aro(r, r * 0.09, x, y + r * 1.9, z, Math.PI / 2).cor(tom, 0.35).tubo(r * 0.94, r * 0.94, 0.012, x, y + r * 1.9, z, 0, 0, 0, 22).tubo(r * 1.03, r * 1.0, r * 0.95, x, y + r * 0.4, z, 0, 0, 0, 22);
  o.bola(r * 0.2, x - r * 0.45, y + r * 1.62, z + r * 0.93, 1, 1.9, 0.5).bola(r * 0.16, x + r * 0.1, y + r * 1.7, z + r * 1.0, 1, 1.5, 0.5);
}
/** O veículo dela já decorado; `prova` mostra outra decoração sem guardar. */
export function veiculoDe(e: Estado, id: string, prova?: Deco): Veiculo {
  const v = veiculo(id), d = prova ?? e.oficina.usa[id];
  // bicicleta e moto são feitas na hora: a forma antiga sai da memória junto com o veículo
  const M = MEDIDAS[id], formas = M?.lata || M?.mede ? [] : pecas(v.obj);
  if (temDeco(d)) decora(v, id, d);
  for (const [y, z, tras] of PLACAS[id] ?? []) { const p = placa(e.nome || 'Capibara'); p.position.set(0, y, z); if (tras) p.rotation.y = Math.PI; v.obj.add(p); formas.push(p.geometry); const mt = p.material as THREE.MeshStandardMaterial, ma = v.obj.userData.solta as (() => void) | undefined; v.obj.userData.solta = () => { ma?.(); mt.map?.dispose(); mt.dispose(); }; }
  const solta = v.obj.userData.solta as (() => void) | undefined;
  v.obj.userData.solta = () => { solta?.(); for (const f of formas) f.dispose(); };
  return v;
}

/** O veículo que ela usa agora, já decorado (a pé, vale o `padrao`). É o jeito de pedir "o carro dela" em qualquer joguinho; ao sair, chame `obj.userData.solta()`. */
export const veiculoDela = (e: Estado, padrao = 'corrida'): Veiculo => veiculoDe(e, e.veiculo || padrao);

/* ---------- figuras dos botões ---------- */
/** Uma peça sozinha, para a foto do botão. */
export function pecaFoto(id: string): THREE.Object3D {
  const [aba, qual] = [id.split('_')[1], id.split('_')[2]], o = new Obra();
  if (id === 'of_lata' || id === 'of_lata2') { lata(o, 0, 0, 0, id === 'of_lata' ? '#ee86ad' : '#6fb9d6', 0.5); o.cor(0x8d98a8, 0.4).fio([[-0.5, 0.86, 0], [-0.42, 1.25, 0], [0, 1.5, 0], [0.42, 1.25, 0], [0.5, 0.86, 0]], 0.03); }
  if (aba === 'roda') { const t = RODAS.find((x) => x.id === qual)?.tom ?? '#cfd6dc'; o.cor(0x34343c, 0.85).aro(0.8, 0.26, 0, 0, 0, 0, Math.PI / 2, 0, Math.PI * 2, 34); o.cor(t, 0.45).tubo(0.72, 0.72, 0.2, -0.08, 0, 0, 0, 0, -Math.PI / 2, 30); if (GIRAM.has(qual)) o.em(0.16, 0, 0, () => calota(o, qual, 0.68)); else { o.cor(0xfff4e2, 0.5); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; o.bola(0.11, 0.13, Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.5, 1, 1); } o.bola(0.17, 0.13, 0, 0, 0.5, 1, 1); } }
  if (aba === 'enfeite') {
    if (qual === 'malas') malas(o, 0.3);
    if (qual === 'prancha') o.em(0, 0, 0, () => prancha(o), 0.2, 1, 0, -0.35);
    if (qual === 'foguetes') for (const l of [1, -1]) o.em(l * 0.1, 0, 0, () => foguete(o), 0, 1);
    if (qual === 'aerofolio') enfeitar(o, 'aerofolio', { ...MEDIDAS.carro, mala: [0, 0.3, 0] });
    if (qual === 'laco') laco(o, 0, 0, 0, 1, 0xee5f95);
    if (qual === 'antena') o.cor(0x5a5f6e, 0.4).tubo(0.07, 0.07, 0.8, 0, -0.8, 0).em(0, 0, 0, patinho, 0.45);
    if (qual === 'bandeira') enfeitar(o, 'bandeira', { ...MEDIDAS.carro, bandeira: [0, 0, 0] });
    if (qual === 'flores') arranjo(o, [[-0.5, -0.1, 0], [0, 0.16, 0.1], [0.5, -0.1, 0], [-0.22, -0.4, 0.12], [0.26, -0.42, 0.1]], 0.32, [0xf285ad, 0xfff4e2, 0xf6c944, 0xa184d8, 0xf0923a], 3);
    if (qual === 'cilios') for (const l of [1, -1]) { o.cor(0xfff3c4, 0.25, 'liso', 0.1).bola(0.42, l * 0.55, 0, 0, 1, 1, 0.4).cor(0xcfd6dc, 0.4).aro(0.43, 0.06, l * 0.55, 0, 0.02); cilios(o, [l * 0.55, 0.05, 0.12, 0.62]); }
    if (qual === 'pisca') pisca(o, [[-1, 0.4, 0], [0, 0.4, 0], [1, 0.4, 0]], 0.42, 7, [0xffd65c, 0xff7d8f, 0x7fd0ff, 0x9be07f], 0.2, 0x5a4632, 0);
    if (qual === 'asas') for (const l of [1, -1]) o.em(l * 0.1, 0, 0, () => asa(o, 1), -l * 1.15 + (l < 0 ? Math.PI : 0) + (l > 0 ? 0 : 0), 1);
  }
  if (aba === 'buzina') {
    if (qual === 'bibi') o.cor(0xf1b832, 0.35).torno([[0.1, 0], [0.12, 0.5], [0.2, 0.85], [0.5, 1.15], [0.52, 1.2], [0.46, 1.18], [0.12, 0.8]], 0, 0, 0, 26, 1, 0, 0, -1.2).cor(0xd9483b, 0.6).bola(0.3, -0.24, -0.1, 0, 1.15, 0.95, 0.95, 0, 0, 0.35).cor(0xf1b832, 0.35).aro(0.13, 0.045, 0, 0, 0, 0, 1.2, 0);
    if (qual === 'plim') o.cor(0xcfd6dc, 0.25).bola(0.55, 0, 0, 0, 1, 0.72, 1).cor(0x5a5f6e, 0.5).tubo(0.62, 0.62, 0.1, 0, -0.1, 0, 0, 0, 0, 30).cor(0xe5574c, 0.4).bola(0.11, 0, 0.42).cor(0x5a5f6e, 0.4).barra([0.45, -0.06, 0.2], [0.85, -0.1, 0.4], 0.06);
    if (qual === 'guizo') for (const [x, y, c] of [[-0.42, 0, 0xf1b832], [0.42, 0, 0xf1b832], [0, 0.4, 0xe5574c]] as const) o.cor(c, 0.3).bola(0.36, x, y).cor(0x3a2119, 0.8).cubo(0.4, 0.05, 0.08, x, y - 0.14, 0.32).cor(c, 0.3).aro(0.09, 0.03, x, y + 0.38, 0);
    if (qual === 'musica') o.cor(0x6b57c9, 0.4).bola(0.24, -0.38, -0.4, 0, 1.2, 0.85, 0.6, 0, 0, 0.35).bola(0.24, 0.38, -0.28, 0, 1.2, 0.85, 0.6, 0, 0, 0.35).barra([-0.16, -0.36, 0], [-0.16, 0.5, 0], 0.055).barra([0.6, -0.24, 0], [0.6, 0.62, 0], 0.055).cubo(0.82, 0.2, 0.13, 0.22, 0.46, 0, 0, 0, 0.155);
  }
  return o.fecha();
}
export const FOTOS_OFICINA = ['of_lata', 'of_lata2', ...RODAS.map((r) => `of_roda_${r.id}`), ...['laco', 'bandeira', 'antena', 'flores', 'cilios', 'pisca', 'asas', 'malas', 'prancha', 'aerofolio', 'foguetes'].map((x) => `of_enfeite_${x}`), ...['bibi', 'plim', 'guizo', 'musica'].map((x) => `of_buzina_${x}`)];
/** Giro de cada peça na foto. */
export const giroFoto = (id: string): number => (id.includes('_roda_') ? -Math.PI / 2 + 0.45 : id.endsWith('_bandeira') ? -Math.PI / 2 : id.endsWith('_prancha') || id.endsWith('_guizo') || id.endsWith('_cilios') || id.endsWith('_asas') ? 0 : -0.25);
