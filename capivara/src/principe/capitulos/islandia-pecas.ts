/** As peças do capítulo 7: a pista de neve que faz curva e sobe e desce, o trenó, as casinhas de telhado de grama, as montanhas, a aurora, os papagaios-do-mar, o gelo que derrete no dedo, o gêiser, a nave congelada e o cobertor. */
import * as THREE from 'three';
import { economia, Obra as Base } from '../../festas/obra';
import { monte, NEVE, pinheiro } from '../../mundos/neve';

const { PI, sin, cos, abs, max, min } = Math;
/** Aqui os blocos são medidos pelo meio, e não pela base. */
class Obra extends Base { override cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { const q = new THREE.Vector3(0, -h / 2, 0).applyEuler(new THREE.Euler(rx, ry, rz)); return super.cubo(w, h, d, x + q.x, y + q.y, z + q.z, rx, ry, rz, r); } }
const monta = (f: (o: Obra) => unknown): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
const MADEIRA = 0xb9773f, VERMELHO = 0xd8433a, GELO = 0xbfe4fb;

/* ---------- a pista ---------- */
/** Tamanho de um pedaço, de quantos em quantos a curva se repete, e meia largura da pista. */
export const PED = 8, VOLTA = 4, PISTA = 1.5;
const W = (PI * 2) / (PED * VOLTA);
/** Para que lado e para que altura a pista vai, a `s` metros do começo. */
export const curva = (s: number): number => 1.15 * sin(W * s);
export const inclina = (s: number): number => 1.15 * W * cos(W * s);
export const altura = (s: number): number => 0.26 * sin(W * 2 * s + 0.8);
export const ladeira = (s: number): number => 0.26 * W * 2 * cos(W * 2 * s + 0.8);
const lisa = (a: number, b: number, x: number): number => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Quanto a neve sobe dos lados (x medido do meio da pista). */
export const barranco = (x: number, s: number): number => { const a = abs(x); return lisa(PISTA + 0.12, PISTA + 0.75, a) * 0.24 + lisa(2.4, 8, a) * 1.5 + lisa(1.8, 3, a) * (0.1 * sin(W * 3 * s + x) + 0.06 * sin(W * 7 * s - x * 2)); };
const chao = (x: number, s: number): number => altura(s) + barranco(x, s);

/** Um pedaço de pista com a neve dos lados: `k` diz qual das curvas ele é. */
export function pista(k: number): THREE.Mesh {
  const X = [-26, -17, -11, -7.5, -5.4, -4, -3.1, -2.6, -2.2, -1.9, -1.65, -1.5, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.5, 1.65, 1.9, 2.2, 2.6, 3.1, 4, 5.4, 7.5, 11, 17, 26], n = economia.leve ? 10 : 16, pos: number[] = [], nor: number[] = [], cor: number[] = [], ind: number[] = [], c = new THREE.Color(), v = new THREE.Vector3();
  for (let j = 0; j <= n; j++) for (const x of X) {
    const l = (j / n) * PED, s = k * PED + l, y = chao(x, s), e = 0.05; pos.push(curva(s) + x, y, -l);
    const dx = (chao(x + e, s) - chao(x - e, s)) / (2 * e), ds = (chao(x, s + e) - chao(x, s - e)) / (2 * e) - dx * inclina(s); v.set(-dx, 1, ds).normalize(); nor.push(v.x, v.y, v.z);
    // no meio a neve está amassada e mais azul; as beiradas são fofas e claras
    const a = abs(x), meio = 1 - lisa(PISTA - 0.25, PISTA + 0.3, a), g = 0.03 * sin(s * 5.1 + x * 3) + 0.02 * sin(s * 11 - x * 7); c.setRGB(0.93 + g, 0.955 + g, 1); c.lerp(new THREE.Color(0.76, 0.86, 0.97), meio * 0.8 + 0.1 * lisa(0.02, 0.3, y)); cor.push(c.r, c.g, c.b);
  }
  const m = X.length; for (let j = 0; j < n; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i; ind.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(ind);
  const o = new THREE.Mesh(geo, neve()); o.receiveShadow = true; return o;
}
let matNeve: THREE.MeshStandardMaterial | null = null;
const neve = (): THREE.MeshStandardMaterial => (matNeve ??= new THREE.MeshStandardMaterial({ color: 0xdfe8fb, vertexColors: true, roughness: 0.92 }));

/** Casinha de telhado de grama, com a neve em cima e a janela acesa. */
function casinha(o: Obra, cor: number): void {
  o.cor(cor, 0.85, 'madeira').cubo(1.5, 0.9, 1.3, 0, 0.45, 0, 0, 0, 0, 0.03); const t = new THREE.Shape([new THREE.Vector2(-0.78, 0), new THREE.Vector2(0.78, 0), new THREE.Vector2(0, 0.72)]); o.forma(t, 1.3, 0, 0.88, 0, 0, 0, 0, 1, 0.01);
  for (const l of [1, -1]) { o.cor(0x6f9a55, 1, 'palha').cubo(1.2, 0.13, 1.56, l * 0.47, 1.27, 0, 0, 0, -l * 0.745, 0.05).cor(NEVE, 1).cubo(0.92, 0.09, 1.5, l * 0.36, 1.45, 0, 0, 0, -l * 0.745, 0.045); }
  o.cor(NEVE, 1).capsula(0.09, 1.34, 0, 1.68, 0, PI / 2);
  o.cor(0xfff7ea, 0.7).cubo(0.4, 0.62, 0.05, -0.34, 0.33, 0.66, 0, 0, 0, 0.015).cor(0x7a4a2c, 0.8, 'madeira').cubo(0.32, 0.56, 0.05, -0.34, 0.3, 0.68, 0, 0, 0, 0.015).cor(0xf5c542, 0.4).bola(0.025, -0.23, 0.3, 0.72);
  o.cor(0xfff7ea, 0.7).cubo(0.5, 0.44, 0.05, 0.32, 0.52, 0.66, 0, 0, 0, 0.015).cor(0xffd98a, 0.6, 'liso', 0.75).cubo(0.4, 0.34, 0.05, 0.32, 0.52, 0.68, 0, 0, 0, 0.01).cor(0xfff7ea, 0.7).cubo(0.03, 0.34, 0.06, 0.32, 0.52, 0.69, 0, 0, 0, 0.005).cubo(0.4, 0.03, 0.06, 0.32, 0.52, 0.69, 0, 0, 0, 0.005);
  monte(o, 0.9, 0.5, 0.32); monte(o, -0.95, 0.35, 0.36);
}
/** Pedras de gelo azul saindo da neve. */
function cristais(o: Obra, t = 1): void { o.cor(GELO, 0.18, 'liso', 0.12); for (const [x, z, h, a, b] of [[0, 0, 0.9, 0.08, -0.1], [0.24, 0.08, 0.6, 0.1, -0.42], [-0.24, 0.04, 0.68, 0.06, 0.4], [0.08, 0.22, 0.4, 0.42, -0.1], [-0.1, 0.2, 0.34, 0.5, 0.3]]) o.torno([[0.13 * t, -0.1], [0.15 * t, h * 0.62 * t], [0.001, h * t]], x * t, 0, z * t, 6, 1, a, 0, b); monte(o, 0, 0.1, 0.34 * t, 0.3); }
function pedra(o: Obra, t = 1): void { o.cor(0x7f8ba6, 0.95, 'pedra').bola(0.3 * t, 0, 0.13 * t, 0, 1.1, 0.8, 0.9, 0, 0.5, 0, 9).bola(0.2 * t, 0.2 * t, 0.09 * t, 0.1 * t, 1, 0.8, 1, 0, 1.2, 0, 8).cor(NEVE, 1, 'pedra', 0.05).bola(0.27 * t, -0.01, 0.29 * t, -0.01, 1, 0.38, 0.85, 0, 0.5, 0.05, 18).bola(0.15 * t, 0.2 * t, 0.2 * t, 0.1 * t, 1, 0.4, 0.95, 0, 0, 0, 14); }
function estaca(o: Obra, cor: number): void { o.cor(MADEIRA, 0.85, 'madeira').tubo(0.032, 0.04, 0.78, 0, -0.06, 0, 0, 0, 0, 10).cor(cor, 0.8, 'pano').cubo(0.27, 0.17, 0.02, 0.15, 0.62, 0, 0, 0.2, 0.03, 0.01).cor(NEVE, 1).bola(0.055, 0, 0.73, 0, 1, 0.6, 1); }
/** O que enfeita os dois lados de um pedaço. Nada encosta na pista. */
export const lados = (k: number): THREE.Group => monta((o) => {
  const em = (x: number, l: number, f: () => void, giro = 0, tam = 1): void => { const s = k * PED + l; o.em(curva(s) + x, chao(x, s) - 0.04, -l, f, giro, tam); }, sim = economia.leve ? 1 : 0;
  for (const l of [1, 5]) for (const q of [1, -1]) em(q * (PISTA + 0.34), l + (q > 0 ? 0 : 2), () => estaca(o, q > 0 ? VERMELHO : 0x4f8fd4), q > 0 ? 0 : PI);
  const [a, b] = k % 2 ? [1, -1] : [-1, 1]; em(a * 4.1, 3.2, () => casinha(o, [VERMELHO, 0x4f8fd4, 0xe3a63c, 0x6b4a78][k]), -a * 0.55, 0.92);
  em(b * 3.1, 2.1, () => pinheiro(o, 2), k, 1.05); em(b * 4.3, 4.4, () => pinheiro(o, 2), k + 1, 1.35); em(b * 2.75, 6.2, () => cristais(o, 0.8), b * 0.3); em(a * 3, 6.6, () => pedra(o, 1.2), 1); em(a * 5.2, 6.4, () => pinheiro(o, 2), 2, 1.5);
  if (!sim) { em(b * 6.2, 1.2, () => pinheiro(o, 2), 3, 1.7); em(b * 8.6, 5.6, () => pinheiro(o, 2), 1, 2); em(a * 7.6, 1.6, () => pinheiro(o, 2), 2, 1.9); em(a * 10.5, 5, () => pinheiro(o, 2), 4, 2.3); em(b * 11.5, 3, () => casinha(o, [0xe3a63c, VERMELHO, 0x4f8fd4, 0xe3a63c][k]), -b * 0.5, 1.3); em(a * 2.5, 1, () => cristais(o, 0.5)); }
});

/* ---------- o céu ---------- */
/** As montanhas de gelo lá longe: duas filas, a de trás mais clara. */
export function montanhas(): THREE.Mesh {
  const pos: number[] = [], cor: number[] = [], A = new THREE.Color(), lados = 9;
  const uma = (x: number, z: number, r: number, h: number, base: number, alto: number, sm: number): void => { const pt = (i: number, k: number): [number, number, number] => { const a = (i / lados) * PI * 2, q = r * (1 - k) * (1 + 0.16 * sin(i * 2.7 + sm) * (k > 0 ? 1 : 0.4)); return [x + cos(a) * q, h * k + 0.05 * h * sin(i * 3.9 + sm * 2) * (k > 0 && k < 1 ? 1 : 0), z + sin(a) * q * 0.5]; };
    const F = [0, 0.34, 0.62, 1]; for (let j = 0; j < 3; j++) for (let i = 0; i < lados; i++) { const q = [pt(i, F[j]), pt(i + 1, F[j]), pt(i, F[j + 1]), pt(i + 1, F[j + 1])]; for (const t of j === 2 ? [[0, 2, 1]] : [[0, 2, 1], [1, 2, 3]]) for (const e of t) { pos.push(...q[e]); const luz = 0.84 + 0.16 * sin((i / lados) * PI * 2 + 0.6); A.set(j === 0 ? base : j === 1 && (i + sm) % 2 < 1 ? base : alto).multiplyScalar(luz); cor.push(A.r, A.g, A.b); } } };
  for (const [x, r, h, m] of [[-19, 8, 8, 1], [-9.5, 6.5, 6.6, 2], [-1.5, 7.5, 8.8, 3], [8, 6.5, 6.4, 4], [17, 8, 8.4, 5], [27, 8, 7, 6], [-29, 9, 7.4, 7]]) uma(x, -4, r, h, 0x6679ae, 0xb7c8ec, m);
  for (const [x, r, h, m] of [[-13.5, 5.5, 4.4, 2], [-4.8, 4.6, 3.6, 5], [4.2, 5.4, 4.6, 1], [13, 5.2, 4, 3], [22, 6, 4.6, 4], [-23, 6, 4.8, 6]]) uma(x, 0, r, h, 0x7e93c6, 0xe4ecfb, m);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); o.frustumCulled = false; return o;
}
/** A aurora: cortinas de luz que balançam. `forca` vai de 0 (céu quieto) a 1 (céu inteiro aceso). */
export function aurora(l = 60, a = 17): { o: THREE.Mesh; passa(t: number, forca: number): void } {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, f: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float t, f;
      float h(float n){ return fract(sin(n * 127.1) * 43758.5); }
      float r(float x){ float i = floor(x), q = fract(x); return mix(h(i), h(i + 1.), q * q * (3. - 2. * q)); }
      void main(){ vec3 c = vec3(0.); for (int i = 0; i < 3; i++) { float k = float(i), x = u.x * 7. + k * 3.7, b = .2 + k * .13 + .1 * sin(x * .9 + t * .22 + k) + .05 * sin(x * 2.3 - t * .31), d = u.y - b, a = smoothstep(-.03, .04, d) * exp(-max(d, 0.) * (3.4 - k * .4)), raio = .45 + .55 * r(x * 7. + t * .35 + k * 9.) * (.6 + .4 * r(x * 19. - t * .5)), vai = smoothstep(.15, .6, r(x * .7 - t * .09 + k * 5.) + f * .55 - .1);
        vec3 cor = mix(vec3(.2, .8, .45), i == 1 ? vec3(.6, .3, .8) : vec3(.18, .5, .74), smoothstep(.04, .4, d)); c += cor * a * raio * vai * (.7 - k * .12); } c = c / (1. + c * .55);
        float borda = smoothstep(0., .1, u.x) * smoothstep(1., .9, u.x) * smoothstep(1., .72, u.y); gl_FragColor = vec4(c * f * borda, 1.); }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(l, a), mat); o.frustumCulled = false; o.renderOrder = -2; return { o, passa: (t, f) => { mat.uniforms.t.value = t; mat.uniforms.f.value = f; } };
}
/** Flocos caindo devagar na frente de tudo; `corre` empurra a neve para trás quando o trenó anda. */
export function flocos(n: number, caixa: [number, number, number], meio: THREE.Vector3): { o: THREE.InstancedMesh; passa(t: number, corre?: number): void } {
  const o = new THREE.InstancedMesh(new THREE.CircleGeometry(0.02, 7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false }), n), q = new THREE.Object3D(), f = (x: number): number => ((x % 1) + 1) % 1; o.frustumCulled = false;
  return { o, passa: (t, corre = 0) => { for (let i = 0; i < n; i++) { const a = i * 2.399, k = f(i * 0.618 + t * (0.07 + (i % 5) * 0.012)); q.position.set(meio.x + (f(i * 0.377) - 0.5) * caixa[0] + sin(t * 0.8 + a) * 0.16, meio.y + (0.5 - k) * caixa[1], meio.z + (f(i * 0.713 + corre / caixa[2]) - 0.5) * caixa[2]); q.scale.setScalar(0.6 + (i % 4) * 0.24); q.updateMatrix(); o.setMatrixAt(i, q.matrix); } o.instanceMatrix.needsUpdate = true; } };
}

/* ---------- o trenó e o que tem na pista ---------- */
/** O trenó de madeira, com os esquis vermelhos virados para cima na frente (a frente é -z). */
export const treno = (): THREE.Group => monta((o) => {
  for (const l of [1, -1]) { const x = l * 0.26; o.cor(VERMELHO, 0.45); const P: [number, number, number][] = [[x, 0.03, 0.62], [x, 0.022, 0.2], [x, 0.022, -0.3], [x, 0.05, -0.56], [x, 0.16, -0.74], [x, 0.31, -0.76], [x, 0.37, -0.66]]; o.fio(P, 0.03, 30).bola(0.045, x, 0.37, -0.65).cor(0xf5c542, 0.4).bola(0.036, x, 0.03, 0.62); for (const z of [-0.3, 0.06, 0.42]) o.cor(MADEIRA, 0.8, 'madeira').tubo(0.02, 0.024, 0.15, x, 0.03, z, 0, 0, 0, 9); }
  o.cor(MADEIRA, 0.75, 'madeira'); for (let i = 0; i < 5; i++) o.cor(i % 2 ? 0xc98a50 : MADEIRA, 0.75, 'madeira').cubo(0.125, 0.04, 1.16, -0.27 + i * 0.135, 0.195, 0.03, 0, 0, 0, 0.014); o.cor(0x8c5630, 0.8, 'madeira').cubo(0.68, 0.035, 0.07, 0, 0.165, -0.32, 0, 0, 0, 0.012).cubo(0.68, 0.035, 0.07, 0, 0.165, 0.4, 0, 0, 0, 0.012);
  o.cor(0xf3e1c0, 0.9, 'pano').cubo(0.5, 0.06, 0.44, 0, 0.24, 0.02, 0, 0, 0, 0.03).barra([-0.26, 0.37, -0.65], [0.26, 0.37, -0.65], 0.024, 0.024);
  // o lampião da frente guarda o calor que ela pega
  o.cor(0x5a4636, 0.5).tubo(0.05, 0.06, 0.025, 0, 0.39, -0.65, 0, 0, 0, 14).tubo(0.02, 0.055, 0.045, 0, 0.535, -0.65, 0, 0, 0, 14).aro(0.03, 0.008, 0, 0.59, -0.65).cor(0xffb648, 0.3, 'liso', 0.9).bola(0.05, 0, 0.475, -0.65, 1, 1.15, 1, 0, 0, 0, 14);
});
/** O cobertor dobrado, que vai na parte de trás do trenó. */
export const dobrado = (): THREE.Group => monta((o) => { for (let i = 0; i < 3; i++) o.cor([0xd8433a, 0xf3e1c0, 0xd8433a][i], 0.95, 'pano').cubo(0.46 - i * 0.012, 0.062, 0.26 - i * 0.01, 0, 0.032 + i * 0.058, 0, 0, 0, 0, 0.029); o.cor(0xf3e1c0, 0.95, 'pano').cubo(0.075, 0.19, 0.272, -0.1, 0.092, 0, 0, 0, 0, 0.02).cubo(0.075, 0.19, 0.272, 0.1, 0.092, 0, 0, 0, 0, 0.02); });
/** O cobertor enrolado nos ombros de alguém de altura 1: aberto na frente, com as listras e a franja. */
export function manta(): THREE.Group {
  const g = new THREE.Group(), n = 40, m = 9, pos: number[] = [], cor: number[] = [], ind: number[] = [], V = new THREE.Color(0xd8433a), C = new THREE.Color(0xf3e1c0);
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const k = j / m, q = i / n, a = 0.34 + q * (PI * 2 - 0.68), onda = 1 + 0.05 * sin(q * 34) * k, r = (0.205 + 0.1 * k + 0.03 * sin(k * PI)) * onda; pos.push(sin(a) * r, 0.62 - k * 0.5 + 0.03 * (1 - k) * cos(a), cos(a) * r * 0.9 - 0.015); const c = (j === 2 || j === 6) ? C : V; cor.push(c.r, c.g, c.b); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ind.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(ind); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); o.castShadow = true; g.add(o);
  g.add(monta((q) => { q.cor(0xf3e1c0, 0.95, 'pano').aro(0.205, 0.034, 0, 0.625, -0.015, PI / 2, 0, PI / 2 + 0.34, PI * 2 - 0.68, 34, 1, 0.9); for (let i = 0; i <= 26; i++) { const a = 0.34 + (i / 26) * (PI * 2 - 0.68); q.capsula(0.011, 0.035, sin(a) * 0.305, 0.095, cos(a) * 0.275 - 0.015); } })); return g;
}
/** A faísca quentinha: uma gota de fogo redonda, clara no meio. */
export const faisca = (): THREE.Group => { const g = monta((o) => { o.cor(0xff8a2a, 0.6, 'liso', 0.7).torno([[0.001, -0.1], [0.07, -0.085], [0.105, -0.03], [0.1, 0.03], [0.055, 0.1], [0.018, 0.17], [0.001, 0.2]], 0, 0, 0, 18).cor(0xffe08a, 0.5, 'liso', 0.9).torno([[0.001, -0.08], [0.045, -0.065], [0.062, -0.02], [0.05, 0.03], [0.014, 0.09], [0.001, 0.1]], 0, 0, 0.055, 14); }); g.traverse((o) => { o.castShadow = false; }); return g; };
let claro: THREE.Texture | null = null;
/** Um brilho redondo e macio, sempre virado para nós. */
export function brilho(cor: number, tam: number, forca = 0.7): THREE.Sprite {
  if (!claro) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, d = x.createRadialGradient(32, 32, 1, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.35, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 64, 64); claro = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: claro, color: cor, opacity: forca, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(tam); return s;
}
export const pedregulho = (): THREE.Group => monta((o) => pedra(o, 1.05));
export const bolaDeNeve = (): THREE.Group => monta((o) => { o.cor(NEVE, 0.98, 'pedra', 0.05).bola(0.3, 0, 0, 0, 1, 1, 1, 0, 0, 0, 22); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 1 - (i + 0.5) / 6, r = Math.sqrt(1 - y * y); o.cor(i % 2 ? 0xe2ebf8 : NEVE, 1).bola(0.1, cos(a) * r * 0.25, y * 0.25, sin(a) * r * 0.25, 1, 1, 1, 0, 0, 0, 9); } });
/** Poça de gelo liso: em cima dela o trenó roda. */
export const poca = (): THREE.Group => monta((o) => { o.cor(0x9fd2f4, 0.08, 'liso', 0.1); for (const [x, z, r] of [[0, 0, 0.44], [0.3, 0.16, 0.3], [-0.3, -0.14, 0.3]]) o.tubo(r, r, 0.012, x, 0.004, z, 0, 0, 0, 30); o.cor(0xffffff, 0.3).cubo(0.3, 0.006, 0.03, -0.06, 0.019, 0.1, 0, 0.6, 0, 0.003).cubo(0.16, 0.006, 0.025, 0.16, 0.019, -0.04, 0, 0.6, 0, 0.003); });
/** Quanto a rampa sobe a `d` metros do meio dela. */
export const PERFIL = [[-0.75, 0], [-0.3, 0.05], [0.15, 0.17], [0.55, 0.33]] as const;
const sobe = (d: number): number => { if (d <= -0.75) return 0; for (let i = 0; i < 3; i++) if (d <= PERFIL[i + 1][0]) { const k = (d - PERFIL[i][0]) / (PERFIL[i + 1][0] - PERFIL[i][0]); return PERFIL[i][1] + (PERFIL[i + 1][1] - PERFIL[i][1]) * k; } return PERFIL[3][1]; };
/** A rampa de neve, da largura da pista, que acompanha a curva: dela o trenó voa. A origem é o ponto `s` do meio da pista. */
export function rampa(s: number): THREE.Group {
  const X = [-1.62, -1.5, -1.34, -0.9, -0.45, 0, 0.45, 0.9, 1.34, 1.5, 1.62], D = [-0.95, -0.75, -0.5, -0.3, -0.1, 0.15, 0.36, 0.55, 0.6, 0.66], pos: number[] = [], cor: number[] = [], ind: number[] = [], A = new THREE.Color(0xf4f9ff), B = new THREE.Color(0xa9c8ee), c = new THREE.Color();
  for (const d of D) for (const x of X) { const beira = abs(x) > 1.5 ? 0 : abs(x) > 1.4 ? 0.85 : 1, h = d > 0.56 ? (d > 0.62 ? -0.1 : 0.24) : sobe(d) * beira; pos.push(curva(s + d) - curva(s) + x, altura(s + d) - altura(s) + h + (d > 0.62 || beira === 0 ? -0.03 : 0.012), -d); c.copy(A).lerp(B, d > 0.56 ? 0.9 : 0.55 - 0.5 * lisa(-0.8, 0.5, d)); cor.push(c.r, c.g, c.b); }
  const m = X.length; for (let j = 0; j < D.length - 1; j++) for (let i = 0; i < m - 1; i++) { const a = j * m + i; ind.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(ind); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, neve()); o.castShadow = o.receiveShadow = true;
  const g = monta((q) => { for (const l of [1, -1]) q.em(curva(s + 0.3) - curva(s) + l * 1.66, altura(s + 0.3) - altura(s) - 0.02, -0.3, () => estaca(q, 0xf0973c), l > 0 ? 0 : PI, 1.15);
    // as setas laranja mostram que ali se voa
    for (let i = -1; i <= 1; i++) for (const d of [-0.08, 0.28]) { const in_ = Math.atan2(sobe(d + 0.1) - sobe(d - 0.1), 0.2); q.em(curva(s + d) - curva(s) + i * 0.86, altura(s + d) - altura(s) + sobe(d) + 0.022, -d, () => { q.cor(0xf0862c, 0.7); for (const l of [1, -1]) q.cubo(0.075, 0.014, 0.28, l * 0.085, 0, 0.03, 0, l * 0.72, 0, 0.006); }, 0, 1, in_); } });
  g.add(o); return g;
}

/* ---------- quem está no gelo ---------- */
/** Papagaio-do-mar: preto e branco, com o bicão laranja. 0,62 de altura; `asa` abre as asas. */
export function papagaio(): { g: THREE.Group; asas: THREE.Object3D[] } {
  const P = 0x35394a, g = monta((o) => {
    o.cor(P, 0.85).bola(0.17, 0, 0.23, -0.02, 1, 1.2, 0.95, 0, 0, 0, 24).cor(0xfdfaf2, 0.9).bola(0.15, 0, 0.21, 0.045, 0.94, 1.12, 0.9, 0, 0, 0, 24).cor(P, 0.85).bola(0.135, 0, 0.47, 0, 1, 1, 1, 0, 0, 0, 24);
    for (const l of [1, -1]) { o.cor(0xfdfaf2, 0.9).bola(0.096, l * 0.06, 0.475, 0.068, 0.86, 1, 0.78, 0, l * 0.5, 0, 18).cor(0x1d1e26, 0.2).bola(0.023, l * 0.072, 0.49, 0.136, 1, 1.15, 0.6).cor(0xffffff, 0.3).bola(0.008, l * 0.078, 0.5, 0.15).cor(0xf0862c, 0.6).bola(0.062, l * 0.075, 0.02, 0.06, 0.9, 0.35, 1.4).tubo(0.014, 0.014, 0.06, l * 0.07, 0.03, 0.02); }
    o.cor(0xf0702c, 0.5).bola(0.095, 0, 0.44, 0.2, 0.52, 0.92, 1.15, 0.16, 0, 0, 20).cor(0xf7c948, 0.5).bola(0.098, 0, 0.447, 0.165, 0.55, 0.98, 0.34, 0.16, 0, 0, 18).cor(0x4f6fae, 0.5).bola(0.1, 0, 0.45, 0.138, 0.55, 0.99, 0.34, 0.16, 0, 0, 18); o.cor(P, 0.85).cubo(0.13, 0.03, 0.12, 0, 0.1, -0.2, -0.5, 0, 0, 0.014);
  }), asas = [1, -1].map((l) => { const a = monta((o) => o.cor(0x2c303f, 0.85).bola(0.12, 0, -0.1, 0, 0.3, 1.15, 0.75, 0, 0, 0, 16)); a.position.set(l * 0.165, 0.33, -0.01); a.rotation.z = l * 0.22; g.add(a); return a; }); return { g, asas };
}
/** O bloco de gelo em volta de alguém: cada pedaço some com o dedo. Mede 1 de altura por 0,8 de largura. */
export class Gelo {
  readonly o: THREE.InstancedMesh; readonly n: number; readonly vida: number[]; private readonly p: THREE.Vector3[] = []; private readonly r: THREE.Euler[] = []; private readonly t: number[] = []; private readonly q = new THREE.Object3D();
  constructor(larg = 0.4, alto = 1) {
    const geo = new THREE.IcosahedronGeometry(0.21, 0), P: [number, number, number][] = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const a = ((i + (j % 2) * 0.5) / 7) * PI * 2; P.push([sin(a) * larg * (1 - j * 0.07), (0.1 + j * 0.25) * alto, cos(a) * larg * 0.85 * (1 - j * 0.07)]); } for (let i = 0; i < 4; i++) P.push([cos(i * 1.571 + 0.4) * larg * 0.42, alto * 1, sin(i * 1.571 + 0.4) * larg * 0.42]);
    this.n = P.length; this.vida = P.map(() => 1); const mat = new THREE.MeshStandardMaterial({ color: 0xc6e8ff, roughness: 0.12, metalness: 0, flatShading: true, transparent: true, opacity: 0.66, emissive: 0x3f7fc0, emissiveIntensity: 0.16 }); this.o = new THREE.InstancedMesh(geo, mat, this.n); this.o.frustumCulled = false; this.o.castShadow = true;
    P.forEach((p, i) => { this.p.push(new THREE.Vector3(...p)); this.r.push(new THREE.Euler(i * 1.7, i * 2.3, i * 0.9)); this.t.push(0.92 + ((i * 7) % 5) * 0.07); }); this.arruma();
  }
  arruma(): void { const { q } = this; for (let i = 0; i < this.n; i++) { const v = max(0, this.vida[i]); q.position.copy(this.p[i]); q.position.y -= (1 - v) * 0.1; q.rotation.copy(this.r[i]); q.scale.setScalar(v <= 0 ? 0.0001 : this.t[i] * (0.45 + 0.55 * v)); q.updateMatrix(); this.o.setMatrixAt(i, q.matrix); } this.o.instanceMatrix.needsUpdate = true; }
  /** Onde está o pedaço `i`, no mundo. */
  onde(i: number, v: THREE.Vector3): THREE.Vector3 { return this.o.localToWorld(v.copy(this.p[i])); }
  get resta(): number { return this.vida.reduce((a, b) => a + max(0, b), 0) / this.n; }
}
/** A nave do Crisinhe, de lata roxa, atolada na neve e cheia de gelinhos pendurados. */
export const naveFria = (): THREE.Group => monta((o) => {
  o.em(0, 0.52, 0, () => { o.cor(0x6d4fa3, 0.4, 'liso').torno([[0.001, -0.34], [0.5, -0.28], [0.98, -0.06], [1.06, 0.03], [0.9, 0.13], [0.5, 0.22], [0.001, 0.24]], 0, 0, 0, 40).cor(0xb9c3d6, 0.35).aro(1.03, 0.045, 0, 0.02, 0, PI / 2, 0, 0, PI * 2, 44).cor(0xa8d8ee, 0.12, 'liso', 0.2).bola(0.46, 0, 0.2, 0, 1, 0.9, 1, 0, 0, 0, 28).cor(0xb9c3d6, 0.35).aro(0.46, 0.035, 0, 0.21, 0, PI / 2, 0, 0, PI * 2, 32).tubo(0.014, 0.018, 0.3, 0, 0.58, 0).cor(0xe2577f, 0.4).bola(0.055, 0, 0.9, 0);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; o.cor(i % 2 ? 0xf5c542 : 0x8fd6c0, 0.4, 'liso', 0.12).bola(0.06, cos(a) * 0.86, 0.13, sin(a) * 0.86, 1, 0.55, 1); } o.cor(0x8d6bc9, 0.5).cubo(0.34, 0.2, 0.03, 0.34, -0.14, 0.72, -0.9, 0.44, 0, 0.01);
    o.cor(0xd4efff, 0.1, 'liso', 0.1); for (let i = 0; i < 15; i++) { const a = (i / 15) * PI * 2 + 0.1; o.torno([[0.001, -0.14 - ((i * 5) % 4) * 0.055], [0.034, 0], [0.001, 0.02]], cos(a) * 1.03, -0.01, sin(a) * 1.03, 8); }
    o.cor(NEVE, 1, 'pedra', 0.05).bola(0.5, 0, 0.44, -0.05, 0.86, 0.36, 0.86, 0, 0, 0, 24).bola(0.36, 0.56, 0.17, -0.3, 1.1, 0.26, 1, 0, 0, -0.1, 18).bola(0.32, -0.62, 0.15, -0.1, 1.1, 0.26, 1, 0, 0, 0.1, 18); }, 0, 1, -0.05, -0.2);
  monte(o, 0.9, 0.3, 0.55, 0.45); monte(o, -0.95, 0.1, 0.42, 0.4); monte(o, 0, -0.5, 0.7, 0.5);
});
/** O gêiser: a boca de pedra, a tampa de gelo e a coluna de água quente. */
export function geiser(): { g: THREE.Group; tampa: THREE.Group; agua: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> } {
  const g = monta((o) => { o.cor(0xa79a92, 0.95, 'pedra').torno([[0.5, -0.05], [0.4, 0.07], [0.27, 0.15], [0.19, 0.15], [0.15, 0.05], [0.001, 0.03]], 0, 0, 0, 26).cor(0x6fc3dc, 0.2, 'liso', 0.25).tubo(0.17, 0.17, 0.01, 0, 0.09, 0, 0, 0, 0, 20); for (let i = 0; i < 9; i++) { const a = i * 0.7; o.cor(i % 2 ? 0xbcb0a7 : 0x94877f, 0.95, 'pedra').bola(0.08, cos(a) * 0.4, 0.05, sin(a) * 0.4, 1.1, 0.7, 1, 0, a, 0, 8); } }), tampa = monta((o) => { o.cor(GELO, 0.12, 'liso', 0.12).bola(0.21, 0, 0.15, 0, 1, 0.55, 1, 0, 0, 0, 10).torno([[0.06, 0], [0.05, 0.16], [0.001, 0.26]], 0.03, 0.2, 0, 6, 1, 0, 0, -0.15); });
  const agua = new THREE.Mesh(new THREE.LatheGeometry([[0.1, 0], [0.085, 0.5], [0.1, 1], [0.17, 1.45], [0.28, 1.68], [0.2, 1.8], [0.001, 1.86]].map(([a, b]) => new THREE.Vector2(a, b)), 20), new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.8, depthWrite: false })); agua.position.y = 0.1; agua.visible = false; g.add(tampa, agua); return { g, tampa, agua };
}
/** As marcas que o trenó e as patinhas deixam na neve. */
export class Marcas {
  readonly o: THREE.InstancedMesh; private i = 0; private readonly q = new THREE.Object3D();
  constructor(private readonly n = economia.leve ? 90 : 160) { this.o = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x93acd6, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n); this.o.frustumCulled = false; this.q.scale.setScalar(0); this.q.updateMatrix(); for (let i = 0; i < n; i++) this.o.setMatrixAt(i, this.q.matrix); }
  poe(x: number, y: number, z: number, giro: number, l: number, c: number, rx = 0): void { const { q } = this; q.position.set(x, y, z); q.rotation.set(rx, giro, 0, 'YXZ'); q.scale.set(l, 1, c); q.updateMatrix(); this.o.setMatrixAt(this.i++ % this.n, q.matrix); this.o.instanceMatrix.needsUpdate = true; }
}
export const joiaVerde = (): THREE.Group => monta((o) => { o.cor(0x62b356, 0.15, 'liso', 0.55).bola(0.13, 0, 0, 0, 1, 1.15, 0.7, 0, 0, 0, 20).cor(0xffffff, 0.2, 'liso', 0.8).bola(0.03, -0.045, 0.06, 0.08, 1, 1, 0.5).cor(0xf5c542, 0.3).aro(0.135, 0.018, 0, 0, 0, 0, 0, 0, PI * 2, 30, 1, 1.15); });
/** O lugar das cenas: a neve, as casinhas, a nave congelada, as montanhas e a aurora. */
export function vale(): { g: THREE.Group; passa(t: number, forca: number): void } {
  const g = new THREE.Group(), chaoG = new THREE.CircleGeometry(20, 60).rotateX(-PI / 2), P = chaoG.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); if (Math.hypot(x, z) > 6) P.setY(i, 0.2); } chaoG.computeVertexNormals(); const chaoO = new THREE.Mesh(chaoG, new THREE.MeshStandardMaterial({ color: 0xe9f1ff, roughness: 0.95 })); chaoO.position.y = 0.012; chaoO.receiveShadow = true;
  const coisas = monta((o) => { o.em(-3.3, 0, -3, () => casinha(o, VERMELHO), 0.55, 1); o.em(-1.1, 0, -4.6, () => casinha(o, 0xe3a63c), 0.15, 0.9); o.em(3.6, 0, -2.9, () => casinha(o, 0x4f8fd4), -0.6, 1); for (const [x, z, t] of [[-4.6, -1.4, 1.3], [-2.2, -3.9, 1.2], [0.9, -5.6, 1.6], [2.3, -4.6, 1.3], [4.9, -1.5, 1.4], [-5.6, -3.6, 1.7], [5.8, -4, 1.8]]) o.em(x, 0, z, () => pinheiro(o, 2), x, t); o.em(-2.3, 0, -0.9, () => cristais(o, 0.7)); o.em(2.5, 0, -1.2, () => cristais(o, 0.8), 1); monte(o, -2.9, 0.6, 0.6); monte(o, 2.9, 0.5, 0.6); monte(o, 0.2, -3.2, 0.9); monte(o, -1.9, 2.5, 0.42, 0.2); monte(o, 1.6, 3.1, 0.5, 0.2); monte(o, -0.5, 4.1, 0.4, 0.18); });
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(90, 46), new THREE.ShaderMaterial({ fog: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } void main(){ vec3 c = mix(vec3(.38,.45,.72), vec3(.07,.1,.27), smoothstep(.2, .62, u.y)); vec2 q = u * vec2(150., 76.), i = floor(q); float e = h(i); c += step(.985, e) * smoothstep(.34, .05, length(fract(q) - .5)) * (.35 + .5 * h(i + 3.)) * smoothstep(.4, .6, u.y); gl_FragColor = vec4(pow(c, vec3(1. / 1.1)), 1.); }' })); ceu.position.set(0, 12, -17); ceu.frustumCulled = false;
  const m = montanhas(); m.scale.set(0.62, 0.4, 0.62); m.position.set(0, -0.3, -13); m.renderOrder = -1; const a = aurora(46, 15); a.o.position.set(0, 8.4, -16.2); g.add(ceu, a.o, m, chaoO, coisas); return { g, passa: a.passa };
}
