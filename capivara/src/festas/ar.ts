/** O que voa no ar em cada festa. A placa de vídeo faz todo o movimento: um desenho só por quadro. */
import * as THREE from 'three';
import { coracao, estrela, tempo } from './obra';

export type Voa = 'poeira' | 'confete' | 'petala' | 'coracao' | 'faisca' | 'bolha' | 'aviao' | 'estrelinha' | 'borboleta' | 'fogos' | 'neve';
interface Jeito { n: number; tam: number; vel: number; vento: number; gira: number; cores: number[]; luz?: boolean }
const JEITO: Record<Voa, Jeito> = {
  poeira: { n: 46, tam: 0.1, vel: 0.13, vento: 0.22, gira: 0, cores: [0xffd873, 0xfff0bf, 0xffc24d], luz: true },
  faisca: { n: 40, tam: 0.085, vel: -0.42, vento: 0.2, gira: 0, cores: [0xffa63a, 0xff7a2a, 0xffd05c], luz: true },
  confete: { n: 54, tam: 0.042, vel: 0.36, vento: 0.2, gira: 2.2, cores: [0xf6c12f, 0xfff4dc, 0xe8b83c, 0x4a9be0, 0xf07a9b, 0x5fbe6c] },
  petala: { n: 38, tam: 0.05, vel: 0.24, vento: 0.42, gira: 1.1, cores: [0xffffff, 0xffc7d8, 0xffe39a, 0xf9a9c1] },
  coracao: { n: 24, tam: 0.042, vel: -0.2, vento: 0.24, gira: 0.35, cores: [0xf0567d, 0xff9db7, 0xd93a5e, 0xffc9d6] },
  bolha: { n: 22, tam: 0.085, vel: -0.2, vento: 0.3, gira: 0, cores: [0xd9f3ff, 0xffe3f1, 0xe6ffe6], luz: false },
  aviao: { n: 9, tam: 0.12, vel: 0.1, vento: 0.9, gira: 0.4, cores: [0xffffff, 0xcfe6fb, 0xffe9b0] },
  borboleta: { n: 9, tam: 0.1, vel: 0.05, vento: 0.95, gira: 0, cores: [0xf7a13a, 0x6fb6e8, 0xf28fb0, 0xf7d04a] },
  fogos: { n: 7 * 46, tam: 0.26, vel: 0, vento: 0, gira: 0, cores: [0xffd36b, 0xff9db4, 0x9fd0ff, 0xfff1c9, 0xb8f0b0, 0xffc07a, 0xd8b6ff], luz: true },
  neve: { n: 64, tam: 0.042, vel: 0.26, vento: 0.34, gira: 0, cores: [0xffffff, 0xf3f8ff, 0xe6f0fb] },
  estrelinha: { n: 26, tam: 0.05, vel: 0.15, vento: 0.2, gira: 0.7, cores: [0xffd34a, 0xfff0b5] },
};
const forma = (t: Voa): THREE.BufferGeometry => {
  if (t === 'coracao') return new THREE.ShapeGeometry(coracao(), 6);
  if (t === 'estrelinha') return new THREE.ShapeGeometry(estrela(5, 0.46));
  if (t === 'aviao') { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 1.2, -0.75, 0.12, -0.8, -0.08, 0, -0.8, 0, 0, 1.2, 0.08, 0, -0.8, 0.75, 0.12, -0.8, 0, 0, 1.2, -0.08, 0, -0.8, 0, -0.34, -0.8, 0, 0, 1.2, 0, -0.34, -0.8, 0.08, 0, -0.8], 3)); g.computeVertexNormals(); return g; }
  if (t === 'borboleta') {
    // duas asas (x é a distância do corpo) e o corpinho
    const v: number[] = [];
    const asa = (l: number, cx: number, cy: number, rx: number, ry: number) => { for (let i = 0; i < 9; i++) { const [a, b] = [(i / 9) * 6.283, ((i + 1) / 9) * 6.283]; v.push(l * cx, 0, cy, l * (cx + Math.cos(a) * rx), 0, cy + Math.sin(a) * ry, l * (cx + Math.cos(b) * rx), 0, cy + Math.sin(b) * ry); } };
    for (const l of [-1, 1]) { asa(l, 0.62, 0.3, 0.6, 0.55); asa(l, 0.46, -0.42, 0.42, 0.4); }
    v.push(-0.07, 0.03, -0.6, 0.07, 0.03, -0.6, 0, 0.03, 0.75);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); return g;
  }
  if (t === 'petala') { const g = new THREE.CircleGeometry(1, 8); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 0.7 * (1 - p.getY(i) * 0.3), p.getY(i), p.getX(i) ** 2 * 0.5 + p.getY(i) ** 2 * 0.3); g.computeVertexNormals(); return g; }
  if (t === 'bolha' || t === 'neve') return new THREE.CircleGeometry(1, t === 'neve' ? 10 : 20);
  return new THREE.PlaneGeometry(1, 1.5);
};
export type Vao = [x: number, y0: number, y1: number, z0: number, z1: number];

export function ar(t: Voa, v: Vao, leve: boolean, tamanho = 1): THREE.Object3D {
  const j = JEITO[t];
  const n = Math.round(j.n * (leve ? 0.5 : 1));
  const u = { uT: tempo, uV: { value: new THREE.Vector3(v[0], v[1], v[2]) }, uZ: { value: new THREE.Vector2(v[3], v[4]) }, uJ: { value: new THREE.Vector4(j.vel, j.vento, j.gira, j.tam * tamanho) } };
  const anda = `uniform float uT; uniform vec3 uV; uniform vec2 uZ; uniform vec4 uJ; varying vec3 vC; varying float vA;
    vec3 lugar(vec4 s, out float some) { float h = uV.z - uV.y, d = uT * uJ.x * (.7 + .6 * s.w); float y = mod(s.y * h - d, h); some = smoothstep(0., .1, y / h) * smoothstep(1., .88, y / h);
      return vec3((s.x * 2. - 1.) * uV.x + sin(uT * .5 * (.6 + s.w) + s.z * 40.) * uJ.y, uV.y + y, mix(uZ.x, uZ.y, s.z) + cos(uT * .4 + s.x * 30.) * uJ.y * .4); }`;
  // cada rojão abre em bola e cai devagarinho, num canto diferente do céu
  const rojao = `uniform float uT; uniform vec3 uV; uniform vec2 uZ; uniform vec4 uJ; varying vec3 vC; varying float vA;
    float sr(float n) { return fract(sin(n * 78.233) * 43758.5453); }
    vec3 lugar(vec4 s, out float some) { float k = floor(s.w * 7.), q = uT / 4.6 + k / 7., v = floor(q), t = fract(q); float n = k * 13. + mod(v, 50.);
      vec3 c = vec3((sr(n) * 2. - 1.) * uV.x, mix(uV.y, uV.z, sr(n + 3.)), mix(uZ.x, uZ.y, sr(n + 5.)));
      float a = s.x * 6.283, h = s.y * 2. - 1.; vec3 d = vec3(cos(a) * sqrt(1. - h * h), h, sin(a) * sqrt(1. - h * h)); float ab = 1. - exp(-t * 7.);
      some = smoothstep(0., .03, t) * pow(1. - smoothstep(.12, .62, t), 1.4) * .75; return c + d * (.75 + .5 * sr(n + 7.)) * (.85 + .3 * s.z) * ab - vec3(0., t * t * 1.5, 0.); }`;
  const cor = new THREE.Color();
  const sorte = () => [Math.random(), Math.random(), Math.random(), Math.random()];
  if (j.luz) {
    const g = new THREE.BufferGeometry();
    const [s, c]: [number[], number[]] = [[], []];
    for (let i = 0; i < n; i++) { s.push(...sorte()); if (t === 'fogos') s[s.length - 1] = ((i % 7) + 0.5) / 7; cor.set(j.cores[i % j.cores.length]).toArray(c, c.length); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 4));
    g.setAttribute('aC', new THREE.Float32BufferAttribute(c, 3));
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...u, uH: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 aS; attribute vec3 aC; uniform float uH; ${t === 'fogos' ? rojao : anda} void main() { float some; vec3 p = lugar(aS, some); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        gl_PointSize = uJ.w * (.6 + .8 * aS.w) * uH * projectionMatrix[1][1] / gl_Position.w; vC = aC; vA = some * (.45 + .55 * sin(uT * (1.4 + aS.x * 2.) + aS.z * 20.)); }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; float b = pow(max(0., 1. - d), 2.) + smoothstep(.22, .1, d); gl_FragColor = vec4(vC, b * max(0., vA)); \n#include <colorspace_fragment>\n}` }));
    p.onBeforeRender = (r) => { ((p.material as THREE.ShaderMaterial).uniforms.uH as { value: number }).value = r.domElement.height; };
    p.frustumCulled = false;
    p.renderOrder = 70;
    p.raycast = () => {};
    return p;
  }
  const g = new THREE.InstancedBufferGeometry();
  const f = forma(t);
  g.index = f.index;
  g.setAttribute('position', f.attributes.position);
  g.setAttribute('normal', f.attributes.normal);
  const [s, c]: [number[], number[]] = [[], []];
  for (let i = 0; i < n; i++) { s.push(...sorte()); cor.set(j.cores[i % j.cores.length]).toArray(c, c.length); }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(s), 4));
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(c), 3));
  const [neve, bor] = [t === 'neve', t === 'borboleta'], bolha = neve || t === 'bolha';
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: bolha, depthWrite: !bolha,
    vertexShader: `attribute vec4 aS; attribute vec3 aC; varying vec2 vQ; ${anda}
      mat3 gira(vec3 a) { vec3 s = sin(a), c = cos(a); return mat3(c.y * c.z, s.x * s.y * c.z + c.x * s.z, -c.x * s.y * c.z + s.x * s.z, -c.y * s.z, -s.x * s.y * s.z + c.x * c.z, c.x * s.y * s.z + s.x * c.z, s.y, -s.x * c.y, c.x * c.y); }
      void main() { float some; vec3 p = lugar(aS, some); ${bor ? 'p.y += .16 * sin(uT * 2.1 + aS.z * 20.);' : ''} mat3 r = gira(${bor ? 'vec3(-.75, sin(uT * .5 * (.6 + aS.w) + aS.z * 40. + 1.57) * 1.3, 0.)' : bolha ? 'vec3(0.)' : t === 'coracao' ? 'vec3(.2 * sin(uT + aS.x * 9.), sin(uT * uJ.z * 2. + aS.z * 20.) * .9, .35 * sin(uT * .8 + aS.w * 9.))' : 'uT * uJ.z * (aS.xzw + .4) + aS.zwx * 6.28'});
        vec3 q = position * uJ.w * (.7 + .7 * aS.w) * some; vQ = position.x${bor ? 'z' : 'y'}; ${bor ? 'float ab = .5 + .75 * sin(uT * 11. + aS.x * 30.); q = vec3(q.x * cos(ab), abs(q.x) * sin(ab), q.z);' : ''} ${bolha ? 'vec4 e = viewMatrix * vec4(p, 1.); e.xyz += q; gl_Position = projectionMatrix * e; vA = some;' : 'gl_Position = projectionMatrix * viewMatrix * vec4(p + r * q, 1.); vA = .78 + .3 * abs((r * normal).z);'} vC = aC; }`,
    fragmentShader: neve ? `varying vec3 vC; varying float vA; varying vec2 vQ; void main() { gl_FragColor = vec4(vC, smoothstep(1., .3, length(vQ)) * .9 * vA); \n#include <colorspace_fragment>\n}`
      : bolha
      ? `varying vec3 vC; varying float vA; varying vec2 vQ; void main() { float d = length(vQ); float b = .08 + .55 * smoothstep(.72, .98, d) + .95 * smoothstep(.2, .1, length(vQ - vec2(-.36, .42))) + .4 * smoothstep(.12, .04, length(vQ - vec2(.4, -.4))); vec3 c = mix(vC, .6 + .4 * cos(6.28 * (vQ.x * .5 + vQ.y * .3 + vec3(0., .33, .67))), .35 * d); gl_FragColor = vec4(c, b * .75); \n#include <colorspace_fragment>\n}`
      : `varying vec3 vC; varying float vA; varying vec2 vQ; void main() { ${bor ? 'float d = min(length((vec2(abs(vQ.x), vQ.y) - vec2(.62, .3)) / vec2(.6, .55)), length((vec2(abs(vQ.x), vQ.y) - vec2(.46, -.42)) / vec2(.42, .4))); vec3 c = mix(vC, vec3(.2, .1, .07), max(smoothstep(.78, .9, d), step(abs(vQ.x), .07))); gl_FragColor = vec4(c * vA, 1.);' : 'gl_FragColor = vec4(vC * vA, 1.);'} \n#include <colorspace_fragment>\n}`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 55;
  m.raycast = () => {};
  return m;
}
