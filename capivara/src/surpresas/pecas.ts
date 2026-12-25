/** Os personagens das surpresas: lua, radinho, borboleta, vaga-lumes, meia fujona, caracol, novelo e a ovelhinha que espia. */
import * as THREE from 'three';
import { Obra } from '../festas/obra';
import { faz } from '../fe/pecas';

const CARA = 0x4a2512;
const rosto = (o: Obra, y: number, z: number, t: number, feliz = true): void => {
  for (const l of [-1, 1]) o.cor(CARA, 0.3).bola(0.045 * t, l * 0.16 * t, y + 0.05 * t, z, 0.9, 1.25, 0.5, 0, 0, 0, 12).cor(0xff9a8a, 0.75).bola(0.07 * t, l * 0.29 * t, y - 0.07 * t, z - 0.03 * t, 1, 0.65, 0.4, 0, 0, 0, 12);
  if (feliz) o.cor(CARA, 0.4).fio([[-0.09 * t, y - 0.06 * t, z], [-0.04 * t, y - 0.11 * t, z + 0.01], [0.04 * t, y - 0.11 * t, z + 0.01], [0.09 * t, y - 0.06 * t, z]], 0.014 * t, 12);
};
/** Lua cheia de sorriso, com crateras e brilho em volta. */
export const lua = (): THREE.Group => faz((o) => {
  o.cor(0xfff0b8, 0.7, 'liso', 0.55).bola(0.7, 0, 0, 0, 1, 1, 0.9, 0, 0, 0, 40);
  for (const [x, y, r] of [[-0.36, 0.36, 0.13], [0.42, 0.26, 0.09], [0.22, -0.46, 0.12], [-0.46, -0.24, 0.08]]) o.cor(0xf0d78e, 0.8, 'liso', 0.4).bola(r, x, y, Math.sqrt(0.49 - x * x - y * y) * 0.87, 1, 1, 0.3, 0, 0, 0, 16);
  rosto(o, 0, 0.625, 1.25);
  o.halo(0, 0, -0.1, 0xfff0b8, 3.4, 0, 0.42);
});
/** Radinho de pilha, com dois alto-falantes e alça. */
export const radio = (): THREE.Group => faz((o) => {
  o.cor(0xe8604c, 0.45).cubo(0.66, 0.4, 0.2, 0, 0, 0, 0, 0, 0, 0.07).cor(0xfff3dc, 0.6).cubo(0.56, 0.09, 0.02, 0, 0.27, 0.1, 0, 0, 0, 0.008);
  for (const l of [-1, 1]) o.cor(0x5b3a24, 0.8).bola(0.115, l * 0.17, 0.14, 0.095, 1, 1, 0.18, 0, 0, 0, 22).cor(0xffd45c, 0.4).aro(0.115, 0.014, l * 0.17, 0.14, 0.108).cor(0xffd45c, 0.5).bola(0.034, l * 0.17, 0.14, 0.115, 1, 1, 0.4, 0, 0, 0, 12);
  o.cor(0xe5453c, 0.4).cubo(0.014, 0.08, 0.012, 0.08, 0.275, 0.112, 0, 0, 0, 0.004).cor(0x5b3a24, 0.5).fio([[-0.25, 0.39, 0], [-0.22, 0.52, 0], [0.22, 0.52, 0], [0.25, 0.39, 0]], 0.021, 26);
  o.cor(0xb8bec6, 0.3).barra([0.27, 0.4, -0.06], [0.42, 0.78, -0.06], 0.009).bola(0.02, 0.42, 0.78, -0.06, 1, 1, 1, 0, 0, 0, 10);
});
/** Borboleta que bate as asas. */
export function borboleta(cor = 0xf28db4, cor2 = 0xffd45c): { g: THREE.Group; bate(t: number): void } {
  const g = faz((o) => { o.cor(0x5b3a24, 0.7).capsula(0.022, 0.16, 0, 0, 0, Math.PI / 2); for (const l of [-1, 1]) o.fio([[l * 0.008, 0.01, 0.1], [l * 0.035, 0.05, 0.15], [l * 0.06, 0.055, 0.19]], 0.006, 8).bola(0.012, l * 0.06, 0.055, 0.19, 1, 1, 1, 0, 0, 0, 8); });
  const asas = [1, -1].map((l) => { const a = faz((o) => { o.cor(cor, 0.6, 'liso', 0.12).bola(0.13, l * 0.12, 0, 0.05, 1, 0.06, 0.86, 0, l * -0.35, 0, 18).bola(0.095, l * 0.095, 0, -0.085, 1, 0.07, 0.9, 0, l * 0.35, 0, 16).cor(cor2, 0.6, 'liso', 0.15).bola(0.05, l * 0.15, 0.007, 0.06, 1, 0.06, 1, 0, 0, 0, 12).bola(0.035, l * 0.11, 0.007, -0.09, 1, 0.07, 1, 0, 0, 0, 12); }); g.add(a); return a; });
  return { g, bate: (t) => asas.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.35 + Math.sin(t * 13) * 0.75); }) };
}
/** Meia listrada com carinha: a que sempre some na máquina de lavar. */
export const meia = (): THREE.Group => faz((o) => {
  const c = [0x5aa9e0, 0xfff3dc];
  for (let i = 0; i < 6; i++) o.cor(c[i % 2], 0.95, 'pano').tubo(0.125, 0.125, 0.082, 0, 0.13 + i * 0.08, 0, 0, 0, 0, 20);
  o.cor(0xe8604c, 0.95, 'pano').aro(0.125, 0.026, 0, 0.62, 0, Math.PI / 2).cor(0x5aa9e0, 0.95, 'pano').bola(0.135, 0, 0.13, 0.02, 1, 0.95, 1, 0, 0, 0, 18).cor(0xfff3dc, 0.95, 'pano').bola(0.12, 0, 0.115, 0.13, 1, 0.92, 1, 0, 0, 0, 18).cor(0xe8604c, 0.95, 'pano').bola(0.118, 0, 0.11, 0.22, 1, 0.92, 0.95, 0, 0, 0, 18);
  rosto(o, 0.4, 0.128, 0.42);
});
/** Caracol de casco enrolado, com olhinhos no alto. */
export const caracol = (medalha = false): THREE.Group => faz((o) => {
  o.cor(0xf0c48a, 0.6).capsula(0.09, 0.5, 0.02, 0.09, 0, 0, 0, Math.PI / 2, 1, 1, 1).bola(0.13, 0.32, 0.2, 0, 0.9, 1.35, 0.95, 0, 0, -0.2, 18).bola(0.135, 0.36, 0.33, 0, 1, 0.92, 1, 0, 0, 0, 18);
  for (const l of [-1, 1]) o.cor(0xf0c48a, 0.6).barra([0.37, 0.4, l * 0.05], [0.42, 0.58, l * 0.085], 0.018).cor(0xffffff, 0.3).bola(0.05, 0.425, 0.6, l * 0.088, 1, 1, 1, 0, 0, 0, 14).cor(CARA, 0.2).bola(0.027, 0.463, 0.603, l * 0.094, 0.6, 1, 1, 0, 0, 0, 12).cor(0xff9a8a, 0.8).bola(0.035, 0.45, 0.3, l * 0.09, 0.5, 0.7, 1, 0, 0, 0, 10);
  o.cor(CARA, 0.4).fio([[0.482, 0.31, -0.035], [0.492, 0.29, 0], [0.482, 0.31, 0.035]], 0.008, 8);
  o.cor(0xd8784a, 0.4).bola(0.27, -0.06, 0.33, 0, 1, 1, 0.62, 0, 0, 0, 28);
  for (const l of [-1, 1]) o.cor(0xffe0a8, 0.45).fio(Array.from({ length: 22 }, (_, i) => { const a = i * 0.52, r = 0.235 - i * 0.0102; return [-0.06 + Math.cos(a) * r, 0.33 + Math.sin(a) * r, l * (0.07 + Math.sqrt(Math.max(0, 1 - (r / 0.27) ** 2)) * 0.105)] as [number, number, number]; }), 0.017, 70);
  if (medalha) o.cor(0xe5453c, 0.7, 'pano').aro(0.12, 0.018, 0.33, 0.22, 0, Math.PI / 2, 0.35).cor(0xffcf3a, 0.3, 'liso', 0.15).tubo(0.065, 0.065, 0.02, 0.455, 0.14, 0, 0, 0, -Math.PI / 2, 22);
});
/** Novelo de lã. */
export const novelo = (): THREE.Group => faz((o) => {
  o.cor(0xf07ba0, 0.95, 'pano').bola(0.2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 24);
  for (let i = 0; i < 15; i++) o.cor(i % 2 ? 0xf794b4 : 0xe5668e, 0.95, 'pano').aro(0.2, 0.013, 0, 0, 0, o.s(0, 3.1), o.s(0, 3.1), o.s(0, 3.1));
});
/** Cabecinha de ovelha que espia (só o que aparece por trás do esconderijo). */
export const ovelhinha = (): THREE.Group => faz((o) => {
  for (let i = 0; i < 62; i++) { const y = 1 - (i + 0.5) / 31, r = Math.sqrt(1 - y * y), a = i * 2.4; o.cor(0xfbf3e4, 1, 'pedra').varia(0.04).bola(0.105, Math.cos(a) * r * 0.26, 0.3 + y * 0.2, Math.sin(a) * r * 0.22 - 0.06, 1, 1, 1, 0, 0, 0, 9); }
  o.cor(0x6a5148, 0.85); for (const [a, b] of [[-0.14, 0.05], [0.14, 0.05]]) o.tubo(0.045, 0.05, 0.16, a, -0.02, b, 0, 0, 0, 12);
  o.cor(0xf6dcc6, 0.8).bola(0.18, 0, 0.52, 0.16, 1, 0.95, 0.9, 0, 0, 0, 22);
  o.cor(0xfbf3e4, 1, 'pedra'); for (const [x, y] of [[-0.12, 0.66], [0, 0.71], [0.12, 0.66], [-0.05, 0.63], [0.06, 0.63]]) o.bola(0.085, x, y, 0.14, 1, 0.9, 1, 0, 0, 0, 12);
  for (const l of [-1, 1]) o.cor(0xf0c9b0, 0.8).bola(0.075, l * 0.23, 0.52, 0.08, 1.35, 0.55, 0.6, 0, 0, l * -0.4, 14);
  o.em(0, 0.52, 0, () => rosto(o, 0, 0.325, 0.52));
});
/** Vaga-lumes: pontinhos de luz que se juntam num coração. `k` 0 espalhados, 1 coração. */
export function vagalumes(n = 26): { g: THREE.Points; poe(t: number, k: number, brilho: number): void } {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const u = { b: { value: 0 }, h: { value: 700 } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'uniform float h; varying float v; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; v = fract(position.x * 7.3 + position.y * 3.1); gl_PointSize = .36 * h * projectionMatrix[1][1] / gl_Position.w; }',
    fragmentShader: 'uniform float b; varying float v; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) + smoothstep(.24, .1, d) * .8; gl_FragColor = vec4(1., .9, .45, a * b * (.75 + v * .25)); }',
  }));
  o.frustumCulled = false; o.raycast = () => {};
  return { g: o, poe(t, k, brilho) {
    u.b.value = brilho; u.h.value = innerHeight * Math.min(2, devicePixelRatio);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283, s = i * 1.7;
      const c = [Math.sin(a) ** 3 * 1.0, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16.5];
      const l = [Math.sin(s * 3.1 + t * 0.5) * 2.1, Math.sin(s * 5.3 + t * 0.7) * 1.1, Math.sin(s + t * 0.4) * 0.6];
      pos.set([l[0] + (c[0] - l[0]) * k + Math.sin(t * 2 + s) * 0.025, l[1] + (c[1] - l[1]) * k + Math.cos(t * 1.7 + s) * 0.025, l[2] * (1 - k)], i * 3);
    }
    g.attributes.position.needsUpdate = true;
  } };
}
/** Coroa pequenina para o ursinho. */
export const coroinha = (): THREE.Group => faz((o) => {
  o.cor(0xffcf3a, 0.3, 'liso', 0.08).torno([[0.13, 0], [0.145, 0], [0.145, 0.06], [0.13, 0.06], [0.13, 0]], 0, 0, 0, 24);
  for (let i = 0; i < 6; i++) { const a = i * 1.047; o.cor(0xffcf3a, 0.3, 'liso', 0.08).tubo(0.004, 0.036, 0.1, Math.sin(a) * 0.137, 0.05, Math.cos(a) * 0.137, 0, 0, 0, 10).cor([0xe5534b, 0x5aa9e0][i % 2], 0.25).bola(0.021, Math.sin(a) * 0.142, 0.155, Math.cos(a) * 0.142, 1, 1, 1, 0, 0, 0, 10); }
});
