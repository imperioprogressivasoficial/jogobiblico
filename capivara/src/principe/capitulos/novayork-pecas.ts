/** As peças do capítulo 8: os balões coloridos, o balão-Príncipe, a pombinha na bolha, as caixas de presente, os terraços e a cidade grande. */
import * as THREE from 'three';
import { coracao, economia, estrela, Obra as Base } from '../../festas/obra';

const { PI, sin, cos, max, min } = Math;
/** Aqui os blocos são medidos pelo meio, e não pela base. */
class Obra extends Base { override cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { const q = new THREE.Vector3(0, -h / 2, 0).applyEuler(new THREE.Euler(rx, ry, rz)); return super.cubo(w, h, d, x + q.x, y + q.y, z + q.z, rx, ry, rz, r); } }
const monta = (f: (o: Obra) => unknown): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** Vermelho, amarelo, azul, verde e roxo; cada cor tem também a sua figura, para quem confunde as cores. */
export const CORES = [0xe5453c, 0xf7bd22, 0x3a8be0, 0x49b257, 0xa263d6] as const;
const TIJOLO = 0xb5644c, TIJOLO2 = 0x9c5340, CREME = 0xf3e4cb, MADEIRA = 0xb9773f, CINZA = 0xc9cbd2;

/* ---------- os balões ---------- */
/** As figuras dos balões numa tira só: coração, estrela, gota, trevo e flor. */
function figuras(): THREE.CanvasTexture {
  const L = 128, c = document.createElement('canvas'); c.width = L * 5; c.height = L; const x = c.getContext('2d')!; x.fillStyle = '#fff';
  const em = (i: number, f: () => void): void => { x.save(); x.translate(i * L + L / 2, L / 2); x.beginPath(); f(); x.fill(); x.restore(); };
  em(0, () => { x.moveTo(0, 42); x.bezierCurveTo(-62, 2, -44, -46, 0, -18); x.bezierCurveTo(44, -46, 62, 2, 0, 42); });
  em(1, () => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 21 : 46, a = (i / 10) * PI * 2 - PI / 2; x.lineTo(cos(a) * r, sin(a) * r); } x.closePath(); });
  em(2, () => { x.moveTo(0, -48); x.bezierCurveTo(14, -18, 36, 0, 32, 20); x.arc(0, 16, 32, 0.12, PI - 0.12); x.bezierCurveTo(-36, 0, -14, -18, 0, -48); });
  em(3, () => { for (const [a, b] of [[-19, -4], [19, -4], [0, -28]]) { x.moveTo(a + 20, b); x.arc(a, b, 20, 0, 7); } x.moveTo(-4, 0); x.lineTo(4, 0); x.lineTo(9, 42); x.lineTo(-9, 42); });
  em(4, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 - PI / 2; x.moveTo(cos(a) * 25 + 17, sin(a) * 25); x.arc(cos(a) * 25, sin(a) * 25, 17, 0, 7); } x.moveTo(12, 0); x.arc(0, 0, 12, 0, 7); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const PERFIL = new THREE.SplineCurve([[0.03, -0.43], [0.11, -0.37], [0.235, -0.22], [0.325, -0.03], [0.355, 0.13], [0.325, 0.28], [0.235, 0.39], [0.115, 0.445], [0.001, 0.46]].map(([a, b]) => new THREE.Vector2(a, b)));
/** A borracha: clara na beirada, onde a luz atravessa, com o brilho da janela e um reflexo embaixo. */
function borracha(): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34 });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 n = normalize(normal), o = normalize(vViewPosition); float f = pow(1. - max(dot(n, o), 0.), 2.2); vec3 c = diffuseColor.rgb;
totalEmissiveRadiance += c * (.10 + .34 * f) + vec3(.55) * smoothstep(.935, .965, dot(n, normalize(vec3(-.42, .5, .76)))) + vec3(.16) * smoothstep(.95, .985, dot(n, normalize(vec3(.46, -.42, .74)))); }`);
  };
  return m;
}
/** Todos os balões de uma vez só: borracha, figura e barbante são três desenhos, com quantos balões forem. */
export class Baloes {
  readonly g = new THREE.Group(); private readonly corpo: THREE.InstancedMesh; private readonly fio: THREE.InstancedMesh; private readonly fig: THREE.InstancedMesh; private readonly qual: THREE.InstancedBufferAttribute; private readonly o = new THREE.Object3D(); private readonly c = new THREE.Color();
  constructor(readonly n: number, comFio = true) {
    const l = economia.leve ? 16 : 24, p = PERFIL.getPoints(economia.leve ? 14 : 20); p.unshift(new THREE.Vector2(0.001, -0.485), new THREE.Vector2(0.062, -0.48), new THREE.Vector2(0.05, -0.455));
    this.corpo = new THREE.InstancedMesh(new THREE.LatheGeometry(p, l), borracha(), n); this.corpo.castShadow = true;
    this.fio = new THREE.InstancedMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.48, 0], [0.03, -0.62, 0], [-0.02, -0.78, 0], [0.02, -0.92, 0]].map((q) => new THREE.Vector3(...(q as [number, number, number])))), 8, 0.0065, 4), new THREE.MeshBasicMaterial({ color: 0xfff3de }), comFio ? n : 0);
    const q = new THREE.PlaneGeometry(0.4, 0.4, 4, 4), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sqrt(max(0, 0.37 ** 2 - P.getX(i) ** 2 - P.getY(i) ** 2 * 0.7)) - 0.006); q.translate(0, 0.09, 0);
    this.qual = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); q.setAttribute('aQual', this.qual);
    const mf = new THREE.MeshBasicMaterial({ map: figuras(), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }); mf.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aQual;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((uv.x + aQual) / 5., uv.y);'); };
    this.fig = new THREE.InstancedMesh(q, mf, n); this.fig.renderOrder = 2;
    for (const m of [this.corpo, this.fio, this.fig]) { m.frustumCulled = false; m.raycast = () => {}; this.g.add(m); } for (let i = 0; i < n; i++) this.tira(i); this.fecha();
  }
  poe(i: number, x: number, y: number, z: number, tam: number, rz: number, cor: number, luz = 1, ry = 0, hex?: number): void {
    const { o } = this; o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.setScalar(max(0.0001, tam)); o.updateMatrix(); this.corpo.setMatrixAt(i, o.matrix); this.fig.setMatrixAt(i, o.matrix); if (i < this.fio.instanceMatrix.count) this.fio.setMatrixAt(i, o.matrix);
    this.corpo.setColorAt(i, this.c.setHex(hex ?? CORES[cor]).multiplyScalar(luz)); this.qual.setX(i, cor);
  }
  tira(i: number): void { this.poe(i, 0, -50, 0, 0, 0, 0); }
  fecha(quantos = this.n): void { for (const m of [this.corpo, this.fio, this.fig]) { m.instanceMatrix.needsUpdate = true; m.count = min(quantos, m.instanceMatrix.count); } if (this.corpo.instanceColor) this.corpo.instanceColor.needsUpdate = true; this.qual.needsUpdate = true; }
}
/** Os pedacinhos de borracha de quando um balão estoura. */
export class Cacos {
  readonly o: THREE.InstancedMesh; private readonly l: { p: THREE.Vector3; v: THREE.Vector3; t: number; g: number }[] = []; private i = 0; private readonly q = new THREE.Object3D(); private readonly c = new THREE.Color();
  constructor(n = 84) { this.o = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 5).scale(1, 0.62, 1), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n); this.o.frustumCulled = false; this.o.raycast = () => {}; for (let i = 0; i < n; i++) { this.l.push({ p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), t: 0, g: i }); this.o.setColorAt(i, this.c.set(0xffffff)); } this.passa(0); }
  solta(p: THREE.Vector3, cor: number, n = 8): void { for (let k = 0; k < n; k++) { const i = this.i++ % this.l.length, q = this.l[i], a = (k / n) * PI * 2 + Math.random(), f = 1.5 + Math.random() * 1.7; q.p.copy(p).add(new THREE.Vector3(cos(a) * 0.18, sin(a) * 0.2, 0.1)); q.v.set(cos(a) * f, sin(a) * f + 0.9, 0.4 + Math.random()); q.t = 0.62 + Math.random() * 0.25; this.o.setColorAt(i, this.c.setHex(cor)); } this.o.instanceColor!.needsUpdate = true; }
  passa(dt: number): void { this.l.forEach((q, i) => { if (q.t > 0) { q.t -= dt; q.v.y -= 7.5 * dt; q.v.multiplyScalar(1 - 1.6 * dt); q.p.addScaledVector(q.v, dt); } const o = this.q; o.position.copy(q.p); o.rotation.set(q.g + q.t * 11, q.g * 2 + q.t * 8, q.g); o.scale.setScalar(q.t > 0 ? min(1, q.t * 4) : 0.0001); o.updateMatrix(); this.o.setMatrixAt(i, o.matrix); }); this.o.instanceMatrix.needsUpdate = true; }
}
/** O risco do dedo de um balão até o outro. */
export class Risco {
  readonly o: THREE.InstancedMesh; private readonly q = new THREE.Object3D();
  constructor(n = 26) { this.o = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.055, 1, 3, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: 0.92, depthTest: false }), n); this.o.frustumCulled = false; this.o.renderOrder = 8; this.o.raycast = () => {}; this.mostra([]); }
  mostra(p: THREE.Vector3[]): void { const n = min(this.o.instanceMatrix.count, max(0, p.length - 1)); this.o.count = n; this.o.visible = n > 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], o = this.q, d = a.distanceTo(b); o.position.lerpVectors(a, b, 0.5); o.rotation.set(0, 0, Math.atan2(b.y - a.y, b.x - a.x) - PI / 2); o.scale.set(1, max(0.01, d), 1); o.updateMatrix(); this.o.setMatrixAt(i, o.matrix); } this.o.instanceMatrix.needsUpdate = true; }
}
/** O balão-Príncipe: de borracha, com carinha pintada e coroa de papel. A origem fica no meio. */
export const falso = (): THREE.Group => monta((o) => {
  const P = 0xfbf3e2; o.cor(P, 0.22, 'liso', 0.1).bola(0.24, 0, -0.13, -0.03, 1, 0.92, 1.08, 0, 0, 0, 24).bola(0.215, 0, 0.17, 0.06, 1.04, 0.96, 1, 0, 0, 0, 24).bola(0.1, 0, 0.1, 0.235, 1.05, 0.8, 0.8).bola(0.12, 0, 0.02, -0.28, 1, 1.1, 0.9); for (const l of [1, -1]) o.bola(0.078, l * 0.145, 0.33, 0.04, 1, 1, 0.7).bola(0.075, l * 0.125, -0.33, 0.1, 1, 0.9, 1.1).bola(0.08, l * 0.14, -0.3, -0.13, 1, 0.9, 1);
  o.cor(0xf2dcc0, 0.4).bola(0.046, 0.145, 0.33, 0.085, 1, 1, 0.4).bola(0.046, -0.145, 0.33, 0.085, 1, 1, 0.4).cor(0x2b2024, 0.25).bola(0.034, 0, 0.145, 0.315, 1.2, 0.85, 0.7); for (const l of [1, -1]) o.bola(0.028, l * 0.082, 0.215, 0.248, 1, 1.1, 0.5).cor(0xffffff, 0.2, 'liso', 0.5).bola(0.009, l * 0.082 + 0.009, 0.226, 0.263, 1, 1, 0.5, 0, 0, 0, 8).cor(0xf7a9a0, 0.6).bola(0.032, l * 0.15, 0.135, 0.205, 1, 0.7, 0.3).cor(0x2b2024, 0.25);
  o.aro(0.032, 0.006, -0.03, 0.098, 0.316, 0, 0, PI, PI, 12).aro(0.032, 0.006, 0.03, 0.098, 0.316, 0, 0, PI, PI, 12); o.cor(0xf5c03a, 0.35, 'liso', 0.1).tubo(0.095, 0.085, 0.05, 0, 0.36, 0.03, 0, 0, 0, 18); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; o.torno([[0.03, 0], [0.018, 0.04], [0.001, 0.075]], sin(a) * 0.075, 0.4, 0.03 + cos(a) * 0.075, 8); }
  o.cor(P, 0.3).torno([[0.001, -0.06], [0.045, -0.055], [0.02, -0.02], [0.03, 0]], 0, -0.36, 0, 12).cor(0xfff3de, 0.8).fio([[0, -0.41, 0], [0.03, -0.54, 0], [-0.02, -0.68, 0], [0.02, -0.8, 0]], 0.0065);
});
/** A pele de uma bolha de sabão: quase nada no meio, e colorida na beirada. `canto`: o brilho fica na beirada, longe do rosto de quem está dentro. */
export const peleDeBolha = (canto = false): THREE.ShaderMaterial => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n, o; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); o = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, o; void main(){ vec3 m = normalize(n); float f = pow(1. - max(dot(m, normalize(o)), 0.), 2.4); vec3 c = mix(vec3(.7, .9, 1.), vec3(1., .78, .95), .5 + .5 * sin(m.y * 4. + m.x * 3.)); float b = ' + (canto ? 'smoothstep(.966, .98, dot(m, normalize(vec3(-.64, .62, .46))))' : 'smoothstep(.93, .96, dot(m, normalize(vec3(-.42, .5, .76))))') + '; gl_FragColor = vec4(mix(c, vec3(1.), b), .12 + .7 * f + .7 * b); }' });
/** A pombinha presa numa bolha. `asas` batem; `bolha` some quando ela sai. */
export function pomba(): { g: THREE.Group; asas: THREE.Object3D[]; bolha: THREE.Mesh; ave: THREE.Group } {
  const g = new THREE.Group(), ave = monta((o) => { o.cor(0xf6f5fa, 0.8).bola(0.145, 0, -0.03, 0, 0.94, 0.92, 1.28, -0.25, 0, 0, 20).bola(0.1, 0, 0.12, 0.12, 1, 1, 1, 0, 0, 0, 18).capsula(0.07, 0.07, 0, 0.05, 0.08, 0.5).cor(0xe3e6f2, 0.85).cubo(0.15, 0.022, 0.19, 0, -0.01, -0.23, 0.25, 0, 0, 0.01).cor(0xf0a14a, 0.5).torno([[0.026, 0], [0.018, 0.035], [0.001, 0.07]], 0, 0.11, 0.2, 10, 1, PI / 2 + 0.15).cor(0x2b2024, 0.2); for (const l of [1, -1]) o.bola(0.018, l * 0.07, 0.145, 0.178, 0.7, 1, 1).cor(0xf9b9b4, 0.7).bola(0.02, l * 0.075, 0.1, 0.172, 0.6, 0.8, 1).cor(0xe08a4a, 0.6).barra([l * 0.05, -0.14, 0.01], [l * 0.055, -0.22, 0.03], 0.012).cor(0x2b2024, 0.2); });
  const asas = [1, -1].map((l) => { const a = monta((o) => o.cor(0xe9ebf6, 0.8).bola(0.14, l * 0.12, 0, -0.03, 1, 0.16, 0.66, 0, l * 0.3, 0, 16).cor(0xcfd5ea, 0.85).bola(0.1, l * 0.17, -0.008, -0.07, 1, 0.14, 0.6, 0, l * 0.5, 0, 14)); a.position.set(l * 0.09, 0.03, 0); ave.add(a); return a; });
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(0.37, 26, 18), peleDeBolha()); bolha.renderOrder = 4;
  for (const q of [ave, bolha]) q.traverse((x) => { x.raycast = () => {}; }); g.add(ave, bolha); return { g, asas, bolha, ave };
}
/** O balão-estrela: chama o Leleco, que limpa a fila inteira. */
export const estrelao = (): THREE.Group => monta((o) => { o.cor(0xffd24a, 0.22, 'liso', 0.28).forma(estrela(), 0.1, 0, 0.02, -0.05, 0, 0, 0, 0.36, 0.07).cor(0x6a4a10, 0.4); for (const l of [1, -1]) o.bola(0.028, l * 0.075, 0.05, 0.135, 1, 1.3, 0.4).cor(0xf79a6a, 0.6).bola(0.03, l * 0.13, -0.015, 0.13, 1, 0.7, 0.3).cor(0x6a4a10, 0.4); o.aro(0.05, 0.009, 0, 0, 0.135, 0, 0, PI, PI, 14).cor(0xfff3de, 0.8).fio([[0, -0.3, 0], [0.03, -0.48, 0], [-0.02, -0.66, 0], [0.02, -0.82, 0]], 0.0065); });

/* ---------- as caixas de presente ---------- */
export const CAIXA = { l: 0.84, a: 0.8 };
/** Uma caixa aberta em cima, com a tampa solta. A origem fica no chão; a tampa fecha quando está em y = CAIXA.a. */
export function caixa(cor: number, fita: number): { g: THREE.Group; tampa: THREE.Group } {
  const { l, a } = CAIXA, e = 0.05, g = monta((o) => { o.cor(cor, 0.7).cubo(l, e, l, 0, e / 2, 0); for (const s of [1, -1]) o.cubo(l, a, e, 0, a / 2, s * (l - e) / 2, 0, 0, 0, 0.015).cubo(e, a, l - e * 2, s * (l - e) / 2, a / 2, 0, 0, 0, 0, 0.015); o.cor(fita, 0.5); for (const s of [1, -1]) o.cubo(0.15, a, 0.014, 0, a / 2, s * (l / 2 + 0.004), 0, 0, 0, 0.005).cubo(0.014, a, 0.15, s * (l / 2 + 0.004), a / 2, 0, 0, 0, 0, 0.005); o.cor(0xffffff, 0.7); for (const s of [1, -1]) for (const y of [0.22, 0.56]) o.forma(y > 0.4 ? estrela() : coracao(), 0.006, s * 0.25, y, l / 2 + 0.002, 0, 0, 0, 0.075, 0.004); });
  const tampa = monta((o) => { o.cor(new THREE.Color(cor).multiplyScalar(1.12).getHex(), 0.65).cubo(l + 0.1, 0.13, l + 0.1, 0, 0.03, 0, 0, 0, 0, 0.03).cor(fita, 0.45).cubo(0.16, 0.14, l + 0.115, 0, 0.032, 0, 0, 0, 0, 0.02).cubo(l + 0.115, 0.14, 0.16, 0, 0.032, 0, 0, 0, 0, 0.02); for (const s of [1, -1]) o.aro(0.105, 0.034, s * 0.11, 0.17, 0, 0.1, s * 0.3, 0, PI * 2, 22, 1.15, 0.8, 1.2).barra([s * 0.03, 0.12, 0.03], [s * 0.2, 0.1, 0.2], 0.03, 0.022); o.bola(0.06, 0, 0.15, 0.01, 1, 0.85, 1); });
  tampa.position.y = a; g.add(tampa); return { g, tampa };
}
/** A nave roxa do Crisinhe, com o lugar dele aberto em cima. */
export const naveRoxa = (): THREE.Group => monta((o) => { o.cor(0x6d4fa3, 0.4).torno([[0.001, -0.34], [0.5, -0.28], [0.98, -0.06], [1.06, 0.03], [0.9, 0.13], [0.52, 0.2], [0.44, 0.19], [0.4, 0.05], [0.001, 0.03]], 0, 0, 0, 40).cor(0xb9c3d6, 0.35).aro(1.03, 0.045, 0, 0.02, 0, PI / 2, 0, 0, PI * 2, 44).aro(0.49, 0.04, 0, 0.2, 0, PI / 2, 0, 0, PI * 2, 32); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; o.cor(i % 2 ? 0xf5c542 : 0x8fd6c0, 0.4, 'liso', 0.3).bola(0.06, cos(a) * 0.8, 0.14, sin(a) * 0.8, 1, 0.55, 1); } o.halo(0, -0.34, 0, 0xc9a6ff, 1.5, 0, 0.4); });

/* ---------- a cidade ---------- */
/** Os prédios ao longe: um desenho só, com as janelas feitas na hora em cada parede. */
export function predios(l: readonly (readonly [x: number, z: number, w: number, topo: number, cor: number])[], pe = -16): THREE.InstancedMesh {
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff }); mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vF; varying float vS, vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 e = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vL = position * e; vF = normal; vS = fract(instanceMatrix[3].x * .371 + instanceMatrix[3].z * .173); vA = e.y * .5 - vL.y; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vF; varying float vS, vA;\nfloat sorte(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }').replace('#include <color_fragment>', `#include <color_fragment>
if (abs(vF.y) < .5) { vec2 g = vec2(.3 + .12 * step(.5, vS), .42 + .1 * vS), p = (abs(vF.x) > .5 ? vL.zy : vL.xy) / g + vec2(.5, 0.), i = floor(p), f = abs(fract(p) - .5), w = fwidth(p) * .9; vec2 j = 1. - smoothstep(vec2(.27, .3) - w, vec2(.27, .3) + w, f); float r = sorte(i + vS * 57.), q = j.x * j.y * step(.34, vA);
vec3 v = mix(vec3(.36, .55, .76), vec3(.62, .8, .93), r * .8); v = mix(v, vec3(1., .86, .56), step(.84, r)); diffuseColor.rgb = mix(diffuseColor.rgb, v, q * .72); diffuseColor.rgb *= 1. + .1 * step(vA, .26); } else diffuseColor.rgb *= .92;`);
  };
  const o = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, l.length), q = new THREE.Object3D(), c = new THREE.Color(); l.forEach(([x, z, w, topo, cor], i) => { q.position.set(x, (topo + pe) / 2, z); q.scale.set(w, topo - pe, w * 0.9); q.updateMatrix(); o.setMatrixAt(i, q.matrix); o.setColorAt(i, c.setHex(cor)); }); o.frustumCulled = false; o.raycast = () => {}; return o;
}
const PAREDES = [0xd9b8a4, 0xe9dcc6, 0xbfcbdc, 0xcfa590, 0xdfe3ea, 0xc8b6c9, 0xe6c9a8];
/** Uma fileira de prédios de tamanhos variados, de `a` até `b`. */
export const fileira = (a: number, b: number, z: number, baixo: number, alto: number, s: number): [number, number, number, number, number][] => { const l: [number, number, number, number, number][] = []; for (let x = a, i = 0; x < b; i++) { const q = (((i + 1) * 0.618 + s) % 1), w = 1.5 + ((i * 0.37 + s) % 1) * 1.3; l.push([x + w / 2, z - q * 1.4, w, baixo + (alto - baixo) * q * q, PAREDES[(i * 3 + Math.round(s * 10)) % 7]]); x += w + 0.14; } return l; };
/** Os marcos da cidade: a torre em degraus, a torre de coroa prateada, a ponte e a estátua da capibara com a tocha. */
export const marcos = (): THREE.Group => monta((o) => {
  const torre = (x: number, z: number, t: number, c: number): void => void o.em(x, 0, z, () => { o.cor(c, 0.85); let y = -9; for (const [w, h] of [[2.1, 11.4], [1.6, 1.6], [1.15, 1.2], [0.72, 0.7]] as [number, number][]) { o.cubo(w, h, w, 0, y + h / 2, 0, 0, 0, 0, 0.03); for (let i = -2; i <= 2; i++) o.cor(new THREE.Color(c).multiplyScalar(0.8).getHex(), 0.9).cubo(w * 0.07, h * 0.94, 0.03, i * w * 0.19, y + h / 2 - 0.05, w / 2 + 0.005, 0, 0, 0, 0.004).cor(c, 0.85); y += h; } o.cor(0xe8edf5, 0.35).tubo(0.16, 0.26, 0.45, 0, y, 0, 0, 0, 0, 14).tubo(0.012, 0.05, 1.5, 0, y + 0.45, 0, 0, 0, 0, 8).cor(0xf0603c, 0.4, 'liso', 0.5).bola(0.06, 0, y + 1.98, 0); }, 0, t);
  torre(-1.9, -17.5, 1.15, 0xdcd0c0);
  o.em(3.2, 0, -16.5, () => { o.cor(0xc7cfdb, 0.7).cubo(1.5, 12, 1.5, 0, -3.4, 0, 0, 0, 0, 0.03); for (let i = -2; i <= 2; i++) o.cor(0x9fb0c6, 0.8).cubo(0.1, 11.6, 0.03, i * 0.28, -3.5, 0.755, 0, 0, 0, 0.004); o.cor(0xdfe7f0, 0.25); for (let i = 0; i < 4; i++) { const r = 0.66 - i * 0.15; o.torno([[r, 0], [r * 0.93, r * 0.5], [r * 0.7, r * 0.95], [r * 0.42, r * 1.25]], 0, 2.6 + i * 0.42, 0, 20).cor(0xffe39a, 0.4, 'liso', 0.35); for (let k = -1; k <= 1; k++) o.torno([[0.05, 0], [0.001, 0.13]], k * r * 0.42, 2.68 + i * 0.42, r * 0.95, 4); o.cor(0xdfe7f0, 0.25); } o.tubo(0.01, 0.1, 1.6, 0, 4.3, 0, 0, 0, 0, 10); });
  // a ponte, bem ao fundo
  o.em(13, -1.4, -22, () => { o.cor(0xb98a72, 0.9); for (const x of [-3.4, 3.4]) { for (const s of [-1, 1]) o.cubo(0.42, 6.4, 0.6, x + s * 0.5, 0, 0, 0, 0, 0, 0.03); o.cubo(1.5, 0.45, 0.62, x, 3.1, 0, 0, 0, 0, 0.04).cubo(1.4, 0.35, 0.6, x, 0.2, 0, 0, 0, 0, 0.03); } o.cor(0x8d98ab, 0.7).cubo(20, 0.26, 0.5, 0, -0.9, 0); const f = (x: number): number => { const u = Math.abs(x) < 3.4 ? x / 3.4 : (6.8 - Math.abs(x)) / 3.4; return -0.5 + 3.7 * u * u * (Math.abs(x) > 6.8 ? 0 : 1); }; o.cor(0xdfe4ee, 0.7).fio(Array.from({ length: 29 }, (_, i) => { const x = -6.8 + i * 0.486; return [x, f(x), 0.2] as [number, number, number]; }), 0.045, 56); for (let i = 1; i < 28; i++) { const x = -6.8 + i * 0.486; o.barra([x, -0.85, 0.2], [x, f(x), 0.2], 0.014); } });
  // a estátua: uma capibara de coroa e tocha
  o.em(-7.4, -1.5, -15, () => { const V = 0x86bfa6; o.cor(0xd8cdb8, 0.95).cubo(2, 1, 2, 0, -0.2, 0, 0, 0, 0, 0.05).cubo(1.4, 1.5, 1.4, 0, 0.9, 0, 0, 0, 0, 0.05).cubo(1.7, 0.16, 1.7, 0, 1.7, 0, 0, 0, 0, 0.03).cor(V, 0.8).torno([[0.62, 0], [0.55, 0.5], [0.42, 1.1], [0.36, 1.5], [0.3, 1.7], [0.001, 1.75]], 0, 1.76, 0, 22); for (let i = 0; i < 7; i++) o.cor(0x78b199, 0.85).barra([sin(i * 0.5 - 1.5) * 0.6, 1.8, cos(i * 0.5 - 1.5) * 0.6], [sin(i * 0.5 - 1.5) * 0.36, 3.1, cos(i * 0.5 - 1.5) * 0.36], 0.05, 0.03); o.cor(V, 0.8).bola(0.34, 0, 3.72, 0.02, 1, 1, 1.05, 0, 0, 0, 20).bola(0.24, 0, 3.62, 0.28, 1, 0.82, 0.9).bola(0.09, 0.26, 3.98, -0.06).bola(0.09, -0.26, 3.98, -0.06).cor(0x5c907b, 0.8).bola(0.045, 0.16, 3.82, 0.3).bola(0.045, -0.16, 3.82, 0.3).bola(0.07, 0, 3.7, 0.49, 1.3, 0.7, 0.5).cor(V, 0.8).tubo(0.3, 0.3, 0.1, 0, 3.98, 0); for (let i = -3; i <= 3; i++) o.barra([sin(i * 0.42) * 0.26, 4.05 + cos(i * 0.42) * 0.02, 0.1], [sin(i * 0.42) * 0.62, 4.1 + cos(i * 0.42) * 0.42, 0.1], 0.045, 0.01); o.barra([-0.34, 3.2, 0], [-0.62, 3.9, 0.05], 0.12, 0.09).barra([-0.62, 3.85, 0.05], [-0.62, 4.35, 0.05], 0.06, 0.1).cubo(0.34, 0.46, 0.1, 0.42, 2.95, 0.2, 0, -0.3, -0.25, 0.02).cor(0xffc53a, 0.4, 'liso', 0.7).torno([[0.11, 0], [0.13, 0.12], [0.06, 0.28], [0.001, 0.42]], -0.62, 4.36, 0.05, 12); });
});
/** As nuvens do fundo. */
export const nuvens = (): THREE.Group => { const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.9 }), g = new THREE.Group(), e = new THREE.SphereGeometry(1, 16, 12), L: [number, number, number][] = []; for (const [x, y, t] of [[-7, 6.6, 1.1], [1.5, 8.6, 0.9], [8, 7.1, 1.3], [17, 8.2, 1], [25, 6.8, 1.2]]) for (const [a, b, r] of [[0, 0, 0.8], [0.9, -0.14, 0.6], [-0.9, -0.12, 0.62], [0.42, 0.34, 0.55], [-0.4, 0.3, 0.5], [1.55, -0.28, 0.36], [-1.5, -0.26, 0.36]]) L.push([x + a * t, y + b * t, r * t]); const o = new THREE.InstancedMesh(e, m, L.length), q = new THREE.Object3D(); L.forEach(([x, y, r], i) => { q.position.set(x, y, 0); q.scale.set(r, r * 0.8, r * 0.3); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }); o.frustumCulled = false; o.raycast = () => {}; g.add(o); return g; };

/* ---------- os terraços ---------- */
export const TERRACO = { l: 6.5, fundo: -2.55, frente: 7.6 };
/** Um terraço de prédio: o chão, a mureta de tijolo e a parede que desce. Cada um tem a sua graça: caixa-d'água, jardim, festa e pouso. */
/** `largo`: com o celular deitado os balões vão de ponta a ponta, e nada alto fica na frente deles. */
export function terraco(i: number, largo = false): THREE.Group {
  const { l, fundo, frente } = TERRACO, p = frente - fundo, z = (frente + fundo) / 2; return monta((o) => {
    o.cor([0xd8cfc4, 0xcfd6c6, 0xe0cdb6, 0xc9cdd8][i % 4], 0.95, 'pedra').cubo(l, 0.1, p, 0, -0.05, z, 0, 0, 0, 0.01).cor([0xcbc1b5, 0xc0c9b6, 0xd3bda4, 0xbabfcd][i % 4], 0.95, 'pedra'); for (let a = 0; a < 7; a++) for (let b = 0; b < 10; b++) if ((a + b) % 2) o.cubo(0.88, 0.02, 0.96, (a - 3) * 0.91, -0.004, fundo + 0.75 + b * 1.0, 0, 0, 0, 0.004);
    const c = i % 2 ? CREME : TIJOLO, c2 = i % 2 ? 0xdcc8a8 : TIJOLO2; o.cor(c, 0.95, 'pedra').cubo(l, 15, p - 0.1, 0, -7.6, z, 0, 0, 0, 0.02);
    // a mureta, tijolo por tijolo na frente de quem olha
    for (const s of [-1, 1]) o.cor(c, 0.95, 'pedra').cubo(0.24, 0.42, p, s * (l / 2 - 0.12), 0.18, z, 0, 0, 0, 0.02).cor(0xf1ece2, 0.9).cubo(0.34, 0.08, p + 0.06, s * (l / 2 - 0.12), 0.42, z, 0, 0, 0, 0.02); o.cor(c2, 0.95, 'pedra').cubo(l, 0.42, 0.2, 0, 0.18, fundo + 0.1, 0, 0, 0, 0.01).cor(c, 0.95, 'pedra').varia(0.05); for (let y = 0; y < 3; y++) for (let k = 0; k < 13; k++) { const x = -l / 2 + 0.25 + k * 0.5 + (y % 2 ? 0.25 : 0); if (x < l / 2 - 0.2) o.cubo(0.46, 0.11, 0.03, x, 0.05 + y * 0.13, fundo + 0.21, 0, 0, 0, 0.008); } o.cor(0xf1ece2, 0.9).cubo(l + 0.06, 0.08, 0.32, 0, 0.42, fundo + 0.1, 0, 0, 0, 0.02);
    const chamine = (x: number, zz: number): void => { o.cor(CINZA, 0.5).tubo(0.13, 0.13, 0.5, x, 0, zz, 0, 0, 0, 16).torno([[0.14, 0], [0.24, 0.02], [0.22, 0.12], [0.1, 0.2], [0.001, 0.21]], x, 0.5, zz, 16); };
    if (i % 4 === 0) { // a caixa-d'água de madeira
      if (largo) { chamine(-2.6, -1.7); chamine(-2.3, -1.95); } else o.em(-2.62, 0, -1.5, () => { o.cor(0x6b5a50, 0.8); for (const a of [-1, 1]) for (const b of [-1, 1]) o.barra([a * 0.34, 0, b * 0.34], [a * 0.3, 1.1, b * 0.3], 0.035); o.barra([-0.34, 0.2, 0.34], [0.32, 0.95, 0.32], 0.02).barra([0.34, 0.2, 0.34], [-0.32, 0.95, 0.32], 0.02).cor(MADEIRA, 0.85, 'madeira').tubo(0.5, 0.52, 1, 0, 1.1, 0, 0, 0, 0, 22).cor(0x8c5630, 0.9); for (const y of [1.25, 1.6, 1.95]) o.aro(0.515, 0.016, 0, y, 0, PI / 2, 0, 0, PI * 2, 28); o.cor(0x7c8794, 0.7).torno([[0.58, 0], [0.3, 0.26], [0.001, 0.44]], 0, 2.1, 0, 24); }); chamine(2.6, -1.7); chamine(2.3, -1.95);
    } else if (i % 4 === 1) { // o jardim
      for (const s of [-1, 1]) o.em(s * 2.62, 0, -1.3, () => { o.cor(0xa8683c, 0.85, 'madeira').cubo(0.7, 0.34, 1.5, 0, 0.17, 0, 0, 0, 0, 0.03).cor(0x5d4030, 1).cubo(0.6, 0.05, 1.4, 0, 0.34, 0, 0, 0, 0, 0.01); for (let k = 0; k < 6; k++) { const a = k * 2.4, q = k % 3; o.cor([0x5fa84e, 0x78bb59, 0x4f9a52][q], 0.9).varia(0.05).bola(0.2 + (k % 2) * 0.05, sin(a) * 0.14, 0.5 + q * 0.06, -0.55 + k * 0.22, 1, 1, 1).cor([0xf08aa8, 0xffe27a, 0xffffff][q], 0.7); for (let f = 0; f < 3; f++) o.bola(0.05, sin(a + f * 2) * 0.24, 0.62 + f * 0.04, -0.5 + k * 0.22, 1, 0.8, 1); } }); o.cor(0xe7e2d8, 0.6).tubo(0.02, 0.02, 1.5, 2.95, 0.3, -2.2).tubo(0.02, 0.02, 1.5, -2.95, 0.3, -2.2);
    } else if (i % 4 === 2) { // a festa no terraço
      o.em(-2.45, 0, -1.35, () => { o.cor(0xffffff, 0.9, 'pano').tubo(0.46, 0.5, 0.52, 0, 0, 0, 0, 0, 0, 24).cor(0xf7a9c0, 0.6).tubo(0.24, 0.25, 0.2, 0, 0.53, 0, 0, 0, 0, 22).cor(0xfff3e0, 0.6).tubo(0.25, 0.25, 0.05, 0, 0.73, 0, 0, 0, 0, 22).cor(0x8fd6c0, 0.6).tubo(0.15, 0.16, 0.15, 0, 0.78, 0, 0, 0, 0, 20); for (let k = 0; k < 3; k++) o.cor([0xe5453c, 0xf7bd22, 0x3a8be0][k], 0.6).tubo(0.012, 0.012, 0.12, (k - 1) * 0.08, 0.93, 0, 0, 0, 0, 8).cor(0xffd25a, 0.3, 'liso', 0.9).bola(0.016, (k - 1) * 0.08, 1.07, 0, 0.8, 1.4, 0.8, 0, 0, 0, 8); }); o.em(2.5, 0, -1.5, () => { for (const [x, c, t] of [[0, 0x3a8be0, 0.42], [0.42, 0xf7bd22, 0.32]] as [number, number, number][]) o.cor(c, 0.7).cubo(t, t, t, x, t / 2, 0, 0, 0.3, 0, 0.03).cor(0xffffff, 0.6).cubo(t * 0.2, t * 1.02, t * 1.02, x, t / 2, 0, 0, 0.3, 0, 0.01).cubo(t * 1.02, t * 1.02, t * 0.2, x, t / 2, 0, 0, 0.3, 0, 0.01); });
    } else { o.cor(0xf4f6fa, 0.8).aro(1.25, 0.05, 0, 0.004, 0.2, PI / 2, 0, 0, PI * 2, 44, 1, 1, 0.2); o.cor(0xf0a13c, 0.5, 'liso', 0.3); for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; o.bola(0.05, sin(a) * 1.5, 0.02, 0.2 + cos(a) * 1.5, 1, 0.7, 1); } chamine(-2.6, -1.7); }
    // o varal de bandeirinhas na mureta
    o.cor(0x7a5a44, 0.8); const V = (k: number): [number, number, number] => [-l / 2 + 0.15 + k * (l - 0.3), 0.36 - sin(k * PI * 4 % PI) * 0.1, fundo + 0.27]; for (let k = 0; k < 24; k++) { const [x, y, zz] = V((k + 0.5) / 24); o.cor([...CORES][(k + i) % 5], 0.8, 'pano').torno([[0.001, -0.14], [0.07, 0]], x, y, zz, 4, 1); }
  });
}
/** O terraço das cenas, com a cidade em volta e um céu só dele. `passa` balança os balões; `quantos` é quanto deles já apareceu (0 a 1). */
export function cobertura(i: number): { g: THREE.Group; passa(t: number, quantos: number): void } {
  const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d')!, d = x.createLinearGradient(0, 256, 0, 0); ['#f9ead2', '#cfe6f2', '#98d0ee', '#69b5e6', '#4a97d6'].forEach((q, k) => d.addColorStop([0.1, 0.19, 0.28, 0.4, 0.62][k], q)); x.fillStyle = d; x.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), new THREE.MeshBasicMaterial({ map: t, fog: false })); ceu.position.set(0, 12.6, -18); const te = terraco(i), chao = monta((o) => o.cor([0xd8cfc4, 0xcfd6c6, 0xe0cdb6, 0xc9cdd8][i % 4], 0.95, 'pedra').cubo(30, 0.06, 12, 0, -0.022, 7.6, 0, 0, 0, 0.01).cubo(12, 0.06, 9.6, 9.2, -0.022, -1.9, 0, 0, 0, 0.01).cubo(12, 0.06, 9.6, -9.2, -0.022, -1.9, 0, 0, 0, 0.01)); te.position.y = 0.014; chao.position.y = 0.004;
  const pr = predios([...fileira(-13, 13, -4.9, 0.9, 2.5, 0.2), ...fileira(-16, 16, -8, 2.3, 4.6, 0.7)], -6), ma = marcos(), nu = nuvens(), b = new Baloes(20); ma.scale.setScalar(0.72); nu.position.set(0, -0.6, -17); nu.scale.set(0.8, 0.8, 1); g.add(ceu, te, chao, pr, ma, nu, b.g); for (const q of [pr, ma, nu]) q.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return { g, passa: (s, k) => { for (let n = 0; n < 20; n++) { const a = n * 2.399, e = min(1, max(0, k * 20 - n)), y = 2 + ((n * 0.618) % 1) * 3.4; b.poe(n, sin(a) * (1.3 + (n % 5) * 0.55), y + sin(s * 1.1 + a) * 0.09 - (1 - e) * 1.2, -2.1 - ((n * 0.37) % 1) * 1.6, 0.92 * e, sin(s * 0.9 + a) * 0.08, n % 5, 1, sin(a) * 0.3); } b.fecha(); } };
}
