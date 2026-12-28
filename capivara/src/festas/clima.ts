/** Clima do jogo: céu de nuvens fofas e tarde roxa com chuva mansinha. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Lugar } from '../cenarios';
import type { Luz } from './ceu';
import { economia, Obra, tempo } from './obra';
import type { Clima } from './temas';

type P4 = [number, number, number, number];
export const LUZES: Record<'nuvens' | 'chuva', { fora: Luz; casa: Luz }> = {
  nuvens: { fora: { topo: 0x3f9fe6, base: 0xdff2fc, estrelas: 0, sol: 0xfff4e0, forca: 1, ar: 0xe6f4ff, arForca: 1.15 }, casa: { topo: 0, base: 0xd9f0fb, estrelas: 0, sol: 0xfff6e6, forca: 0.98, ar: 0xe2f3ff, arForca: 1.2 } },
  chuva: { fora: { topo: 0x55408f, base: 0xb7a0e0, estrelas: 0, sol: 0xcdb6ff, forca: 0.72, ar: 0xb79cff, arForca: 1.3 }, casa: { topo: 0, base: 0x8a72c8, estrelas: 0, sol: 0xe2ceff, forca: 0.78, ar: 0xc3a8ff, arForca: 1.25 } },
};

/* ---------- nuvens de verdade, com volume ---------- */
/** Tira os triângulos que ficam inteiros dentro de outra bola da nuvem: ninguém vê, mas o celular desenhava. */
function semDentro(g: THREE.BufferGeometry, outras: P4[]): THREE.BufferGeometry {
  const p = g.attributes.position.array, ix = g.index!.array, fica: number[] = [];
  const quem = Array.from({ length: p.length / 3 }, (_, i) => new Set(outras.filter(([x, y, z, r]) => Math.hypot(p[i * 3] - x, p[i * 3 + 1] - y, p[i * 3 + 2] - z) < r * 0.96)));
  for (let i = 0; i < ix.length; i += 3) if (![...quem[ix[i]]].some((o) => quem[ix[i + 1]].has(o) && quem[ix[i + 2]].has(o))) fica.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setIndex(fica);
  return g;
}
let bolota: THREE.BufferGeometry | null = null;
function nuvem(): THREE.BufferGeometry {
  if (bolota) return bolota;
  const l: THREE.BufferGeometry[] = [];
  const o = new Obra();
  const bolas: P4[] = [[0, 0.34, 0, 0.5], [-0.5, 0.18, 0.05, 0.38], [0.52, 0.2, 0.02, 0.4], [-0.95, 0.02, 0, 0.27], [0.97, 0.03, 0.02, 0.28], [0.22, 0.56, 0.02, 0.33], [-0.24, 0.52, 0.06, 0.31], [0.02, 0.05, 0.26, 0.38], [-0.42, 0.02, 0.24, 0.29], [0.45, 0.02, 0.25, 0.31], [-0.72, 0.26, -0.02, 0.24], [0.76, 0.3, 0, 0.23], [-0.02, 0.76, -0.02, 0.2], [0.42, 0.62, 0.08, 0.18]];
  for (let i = 0; i < 16; i++) { const a = o.s(-1.5, 1.5); bolas.push([Math.sin(a) * o.s(0.4, 0.92), 0.16 + Math.cos(a) * 0.48 + o.s(-0.08, 0.05), o.s(-0.05, 0.22), o.s(0.13, 0.2)]); }
  for (const [x, y, z, r] of bolas) l.push(semDentro(new THREE.SphereGeometry(r, economia.leve ? 11 : 16, economia.leve ? 8 : 11).translate(x, y, z), bolas.filter((b) => b[0] !== x || b[1] !== y || b[2] !== z)));
  const g = mergeGeometries(l);
  // as bolas se juntam: a luz enxerga a nuvem inteira, com a barriga mais fria
  const [p, n] = [g.attributes.position, g.attributes.normal];
  const c = new Float32Array(p.count * 3), v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    q.set(p.getX(i) * 0.5, (p.getY(i) + 0.1) * 1.2, p.getZ(i) * 1.3 + 0.25).normalize();
    v.fromBufferAttribute(n, i).lerp(q, 0.42).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    const k = THREE.MathUtils.smoothstep(p.getY(i), -0.36, 0.3);
    c.set([0.88 + k * 0.12, 0.93 + k * 0.07, 1], i * 3);
    if (p.getY(i) < -0.22) p.setY(i, -0.22 + (p.getY(i) + 0.22) * 0.62);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.deleteAttribute('uv');
  return (bolota = g);
}
const algodao = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0xaecbe8, emissiveIntensity: 0.5 });
const algodaoCinza = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb4c0cb, roughness: 1, emissive: 0x5d6d7c, emissiveIntensity: 0.4 });
const algodaoRoxo = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb09ae0, roughness: 1, emissive: 0x4a3a86, emissiveIntensity: 0.4 });

/** x, y, z, tamanho. As baixinhas (y < 1) ficam paradas, como um tapete de nuvem. */
const CEU_FORA: P4[] = [[-3.4, 5.4, -15, 2], [3.2, 6.3, -17, 2.3], [0.2, 7.2, -19, 2.2], [-1.5, 3.5, -6.4, 0.62], [1.7, 3.1, -5.8, 0.55], [-6, 7.6, -18, 2.4], [6.5, 5.4, -15, 1.9], [0.4, 4.3, -9, 0.95], [-2.5, 0.2, -3.0, 0.85], [2.7, 0.18, -3.1, 0.95], [0.1, 0.2, -4.4, 1.25], [-1.2, 0.1, -3.7, 0.7], [1.4, 0.12, -3.8, 0.72]];
const NA_VILA: P4[] = [[-3.3, 3.4, -6.5, 0.95], [2.9, 3.7, -7, 1.05], [-0.4, 4.3, -8.5, 1.1], [-2.6, 2.7, 1.2, 0.42], [2.7, 2.9, 0.6, 0.45], [0.1, 3.4, -5.6, 0.6], [-1.2, 2.9, 2.1, 0.3]];
/** Na praia só no céu: no chão elas boiariam no mar. */
const NA_PRAIA: P4[] = [[-6, 5.6, -22, 1.5], [3.4, 6.2, -24, 1.7], [-1.2, 5.2, -27, 1.35], [8.5, 5.4, -25, 1.45], [-11, 6.4, -28, 1.9], [0.8, 7.6, -20, 1.7]];
const NO_PARQUE: P4[] = [[-5.4, 7.4, -17, 2.2], [4.6, 8.4, -18, 2.4], [0.2, 9.4, -19, 2.1], [-2.6, 5.6, -8.5, 0.85], [3.0, 5.2, -8, 0.75], [0.8, 6.6, -11, 1.05], [-3.7, 0.22, -3.4, 1.0], [3.9, 0.2, -3.0, 1.05], [-3.0, 0.12, -2.7, 0.7], [3.1, 0.12, -2.3, 0.66], [0.3, 0.24, -9.6, 1.4]];
const EM_CASA: P4[] = [[-1.42, 2.62, -2.3, 0.4], [1.44, 2.86, -2.3, 0.4], [-0.9, 3.4, -2.35, 0.33], [1.0, 2.14, -2.4, 0.24], [0.6, 3.5, -2.3, 0.3], [-1.72, 1.98, -2.4, 0.26], [-1.55, 0.1, -0.75, 0.42], [1.62, 0.09, -0.6, 0.44], [-1.05, 0.05, -1.05, 0.3], [1.1, 0.05, -1.0, 0.28]];

export class Nublado {
  readonly g = new THREE.Group();
  private onde: P4[];
  private m: THREE.InstancedMesh;
  private anda: number;
  private q = new THREE.Object3D();
  constructor(l: Lugar, roxo: boolean | 'cinza', soCeu = false) {
    if (l === 'horta') l = 'parque';
    const fora = l === 'quintal' || l === 'vila' || l === 'parque' || l === 'praia';
    this.onde = l === 'quintal' ? CEU_FORA : l === 'praia' ? NA_PRAIA : l === 'parque' ? NO_PARQUE : l === 'vila' ? NA_VILA : EM_CASA;
    if (soCeu) this.onde = this.onde.filter((q) => q[1] > 2.4 && q[2] < -4).slice(0, 5);
    this.anda = l === 'quintal' || l === 'parque' || l === 'praia' ? 0.16 : l === 'vila' ? 0.07 : 0;
    this.m = new THREE.InstancedMesh(nuvem(), roxo === 'cinza' ? algodaoCinza : roxo ? algodaoRoxo : algodao, this.onde.length);
    this.m.frustumCulled = false;
    this.m.castShadow = !fora;
    this.m.raycast = () => {};
    this.g.add(this.m);
    this.passo();
  }
  solta(): void { this.m.removeFromParent(); this.m.dispose(); }
  passo(): void {
    const t = tempo.value;
    this.onde.forEach(([x, y, z, e], i) => {
      const vao = Math.abs(z) * 0.62 + 2;
      const anda = y < 1 ? 0 : this.anda;
      const px = anda ? ((((x + t * anda * (0.7 + (i % 3) * 0.3) + vao) % (vao * 2)) + vao * 2) % (vao * 2)) - vao : x + Math.sin(t * 0.32 + i * 2) * 0.09;
      const some = anda ? Math.min(1, (vao - Math.abs(px)) / 1.2) : 1;
      this.q.position.set(px, y + Math.sin(t * 0.5 + i * 1.7) * 0.045 * (anda ? 2 : 1) * (y < 1 ? 0.4 : 1), z);
      this.q.rotation.y = i % 2 ? 0.25 : -0.2;
      this.q.scale.set(e * (i % 2 ? 1.12 : 0.95) * some, e * (0.92 + Math.sin(t * 0.7 + i) * 0.02) * some, e * some);
      this.q.updateMatrix();
      this.m.setMatrixAt(i, this.q.matrix);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- chuva mansinha ---------- */
const cs = '#include <colorspace_fragment>';
export function chuva(l: Lugar, leve: boolean, roxa = true): THREE.Object3D {
  if (l === 'horta') l = 'parque';
  const g = new THREE.Group();
  const caixa = l === 'quintal' ? [4, 6.4, -8, 2.6] : l === 'parque' || l === 'praia' ? [5.6, 8.6, -9, 5.5] : [4.6, 5.6, -7, 3.2];
  const u = { uT: tempo, uV: { value: new THREE.Vector4(...(caixa as P4)) } };
  const inst = (base: THREE.BufferGeometry, n: number, vert: string, frag: string) => {
    const b = new THREE.InstancedBufferGeometry();
    b.index = base.index;
    b.setAttribute('position', base.attributes.position);
    b.setAttribute('aS', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, () => Math.random()), 4));
    const m = new THREE.Mesh(b, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aS; varying vec2 vQ; varying float vA; uniform float uT; uniform vec4 uV; void main() { vQ = position.xy; ${vert} }`, fragmentShader: `varying vec2 vQ; varying float vA; void main() { ${frag} \n${cs}\n}` }));
    m.frustumCulled = false;
    m.renderOrder = 58;
    m.raycast = () => {};
    g.add(m);
  };
  inst(new THREE.PlaneGeometry(1, 1), leve ? 90 : 190, `float y = mod(aS.y * uV.y - uT * (4.2 + aS.w * 1.6), uV.y); vec3 p = vec3((aS.x * 2. - 1.) * uV.x + y * .06, y, mix(uV.z, uV.w, aS.z));
    vec4 a = viewMatrix * vec4(p, 1.), b = viewMatrix * vec4(p + vec3(.02, .3 + .14 * aS.w, 0.), 1.); vec4 e = mix(a, b, position.y + .5); e.x += position.x * .013; vA = .5 * smoothstep(0., .25, y) * smoothstep(uV.y, uV.y - .8, y); gl_Position = projectionMatrix * e;`,
  'float b = (1. - abs(vQ.x) * 2.) * smoothstep(.5, -.3, vQ.y); gl_FragColor = vec4(.86, .82, 1., b * vA);');
  inst(new THREE.PlaneGeometry(2, 2), leve ? 18 : 40, `float k = uT * (.7 + .4 * aS.w) + aS.z * 7., t = fract(k); vec2 r = fract(aS.xy + floor(k) * vec2(.379, .617)); vec3 p = vec3((r.x * 2. - 1.) * uV.x * .8, .03, mix(uV.z * .5, uV.w, r.y)); vA = 1. - t; p.xz += position.xy * (.03 + .19 * t); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);`,
    'float d = length(vQ); gl_FragColor = vec4(.93, .9, 1., .6 * vA * smoothstep(.72, .86, d) * smoothstep(1., .9, d));');
  // poças que refletem o céu
  const o = l === 'quintal' ? [[-1.35, 0.95, 0.5], [1.3, 1.3, 0.42], [0.1, 1.95, 0.55], [2.0, -0.9, 0.5], [-2.1, -1.1, 0.45]] : l === 'parque' ? [[-1.7, 2.3, 0.5], [1.5, 2.6, 0.55], [0.2, 3.3, 0.45], [2.7, 0.9, 0.5], [-2.9, 0.4, 0.45]] : [[0.24, 0.95, 0.24], [-0.22, -0.75, 0.22], [1.75, 2.55, 0.34], [-1.6, 2.42, 0.3], [-0.3, 3.1, 0.26], [0.95, 2.85, 0.2]];
  const formas = o.map(([x, z, r], i) => {
    const s = new THREE.CircleGeometry(r, 40);
    const p = s.attributes.position;
    for (let k = 1; k < p.count; k++) { const a = Math.atan2(p.getY(k), p.getX(k)), q = 1 + 0.16 * Math.sin(a * 2 + i * 2) + 0.1 * Math.sin(a * 3 + i); p.setXY(k, p.getX(k) * q * 1.35, p.getY(k) * q * 0.72); }
    return s.rotateX(-Math.PI / 2).translate(x, 0.016 + i * 0.001, z);
  });
  const poca = new THREE.Mesh(mergeGeometries(formas), new THREE.MeshStandardMaterial({ color: roxa ? 0xada3e2 : 0xa7c2d6, roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.82, envMapIntensity: 5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  poca.receiveShadow = true;
  poca.raycast = () => {};
  g.add(poca);
  return g;
}
/** Vidro molhado: a tarde roxa lá fora e as gotas escorrendo. */
export function vidroMolhado(v: THREE.Mesh, claro: { value: THREE.Color }, roxa = true): THREE.Mesh {
  const { width: w, height: h } = (v.geometry as THREE.PlaneGeometry).parameters;
  const m = new THREE.Mesh(v.geometry, new THREE.ShaderMaterial({
    uniforms: { uT: tempo, uR: { value: w / h }, uE: claro, uK: { value: roxa ? 0 : 1 } },
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float uT, uR, uK; uniform vec3 uE;
      float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
      void main() { vec2 p = vec2(u.x * uR, u.y); vec3 c = mix(mix(vec3(.55, .43, .78), vec3(.2, .13, .42), smoothstep(.1, 1., u.y)), mix(vec3(.62, .73, .8), vec3(.3, .42, .54), smoothstep(.1, 1., u.y)), uK);
        float m = .17 + .05 * sin(p.x * 3.6) + .025 * sin(p.x * 9. + 1.); c = mix(mix(vec3(.17, .14, .34), vec3(.22, .37, .3), uK), c, smoothstep(m - .012, m + .02, u.y));
        for (int i = 0; i < 2; i++) { float k = float(i); vec2 q = vec2((p.x + p.y * .1) * (30. + k * 16.), p.y * (2.6 + k) + uT * (3.4 - k)); float r = h(floor(q) + k * 7.); vec2 f = fract(q); c += vec3(.2, .18, .3) * (1. - k * .4) * step(.68, r) * smoothstep(.22, .0, abs(f.x - .5)) * smoothstep(0., .25, f.y) * smoothstep(1., .5, f.y); }
        vec2 g = p * 8.; vec2 id = floor(g), f = fract(g) - .5; float r = h(id), vida = fract(r * 9. + uT * .09); vec2 o = (vec2(h(id + 3.1), h(id + 8.7)) - .5) * .5; float t = (.1 + .15 * r) * smoothstep(0., .15, vida); vec2 n = (f - o) / t; float gota = smoothstep(1., .82, length(n)) * smoothstep(1., .8, vida);
        c = mix(c, c * 1.15 - n.y * .1 + .1, gota * .85); c += gota * smoothstep(.38, .1, length(n - vec2(-.35, .4))) * .6;
        float x = p.x * 4.5, col = floor(x), s = h(vec2(col, 5.)); float y = 1.15 - fract(uT * (.09 + .07 * s) + s * 7.) * 1.35 , dx = fract(x) - .5 - (s - .5) * .4 - .05 * sin(u.y * 26. + s * 9.);
        float cab = smoothstep(1., .75, length(vec2(dx / .11, (u.y - y) / .034))), fio = smoothstep(.055, .02, abs(dx)) * step(y, u.y) * smoothstep(y + .5, y, u.y); c = mix(c, c * 1.12 + .09, max(cab, fio * .55)); c += cab * smoothstep(.5, .1, length(vec2(dx / .11 + .3, (u.y - y) / .034 - .35))) * .55;
        gl_FragColor = vec4(c * uE, 1.); \n${cs}\n }`,
  }));
  m.position.copy(v.position);
  m.position.z += 0.008;
  m.raycast = () => {};
  return m;
}
/** A janela no fim da tarde e à noite: o céu da hora, os morros, as estrelas e a lua. De dia ela some e fica a pintura de sempre. */
export interface CeuNaJanela { malha: THREE.Mesh; poe(topo: THREE.Color, base: THREE.Color, estrelas: number, claro: number): void }
export function vidroCeu(v: THREE.Mesh): CeuNaJanela {
  const { width: w, height: h } = (v.geometry as THREE.PlaneGeometry).parameters;
  const u = { uT: tempo, uR: { value: w / h }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, uL: { value: new THREE.Vector3(1, 0, 0) }, uP: { value: null as THREE.Texture | null }, uK: { value: 0 } };
  const m = new THREE.Mesh(v.geometry, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float uT, uR, uK; uniform vec3 a, b, uL; uniform sampler2D uP;
      float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); }
      void main() { vec2 p = vec2(u.x * uR, u.y); vec3 c = mix(b, a, smoothstep(.15, .95, u.y));
        vec2 g = p * 11., id = floor(g), f = fract(g) - .5; float r = h(id); vec2 o = (vec2(h(id + 3.1), h(id + 8.7)) - .5) * .6;
        c += uL.y * step(.66, r) * smoothstep(.02 + .1 * fract(r * 9.), .0, length(f - o)) * (.6 + .4 * sin(uT * (1. + r * 2.) + r * 50.)) * vec3(1., .95, .8);
        vec2 q = (p - vec2(uR * .76, .7)) / .1; float k = length(q), m = .1 * (smoothstep(.34, .2, length(q - vec2(-.3, .25))) + smoothstep(.24, .12, length(q - vec2(.34, -.1))));
        c += uL.y * vec3(1., .97, .86) * .3 * exp(-k * k * .3); c = mix(c, vec3(1., .97, .86) * (1. - m), uL.y * smoothstep(1.04, .96, k));
        float t = .2 + .05 * sin(p.x * 3.2 + .5) + .02 * sin(p.x * 8.); vec4 q4 = texture2D(uP, u); c = uK > .5 ? mix(c, q4.rgb * mix(vec3(.2, .27, .42), vec3(1.), uL.x), q4.a) : mix(mix(vec3(.16, .25, .22), vec3(.47, .66, .33), uL.x), c, smoothstep(t - .01, t + .012, u.y));
        gl_FragColor = vec4(c, uL.z); \n${cs}\n }`,
  }));
  m.position.copy(v.position);
  m.position.z += 0.006;
  m.raycast = () => {};
  return { malha: m, poe: (topo, base, estrelas, claro) => { u.uP.value = (v.userData.terra as THREE.Texture) ?? null; u.uK.value = +!!u.uP.value; u.a.value.copy(topo); u.b.value.copy(base); u.uL.value.set(claro, estrelas, THREE.MathUtils.smoothstep(1 - claro, 0.005, 0.06)); m.visible = claro < 0.995; } };
}
/** Papel de parede do clima: um degradê suave do chão para o alto. */
export function paredeClima(c: Clima): THREE.Texture {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [8, 256];
  const x = cv.getContext('2d')!, d = x.createLinearGradient(0, 256, 0, 0);
  (c === 'nuvens' ? [[0, '#e6f6fd'], [0.2, '#bfe4f8'], [0.45, '#6fbdec'], [1, '#3f97dc']] : [[0, '#a893dc'], [0.22, '#8a74c6'], [0.5, '#5f4aa0'], [1, '#43327c']]).forEach(([a, b]) => d.addColorStop(a as number, b as string));
  x.fillStyle = d;
  x.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function guardaChuva(o: Obra, t = 1): void {
  o.em(0, 0, 0, () => {
    const cores = [0xf2b84b, 0xf6e7c8, 0xe8708f, 0xf6e7c8];
    for (let i = 0; i < 8; i++) { const s = new THREE.SphereGeometry(0.95, 6, 8, (i / 8) * 6.2832, 6.2832 / 8, 0, 1.12); const p = s.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), -p.getX(k)), b = ((((a / 6.2832) * 8) % 1) + 1) % 1; const q = 1 - 0.1 * Math.sin(b * Math.PI) * (1 - p.getY(k) / 0.95); p.setXYZ(k, p.getX(k) * q, p.getY(k), p.getZ(k) * q); } s.computeVertexNormals(); o.cor(cores[i % 4], 0.7, 'pano', 0.08).geo(s, new THREE.Matrix4().makeTranslation(0, 0.55, 0)); }
    o.cor(0x8a5a2e, 0.7, 'madeira').tubo(0.024, 0.024, 1.75, 0, -0.2, 0, 0, 0, 0, 10).cor(0xf2b84b, 0.4).bola(0.045, 0, 1.55, 0).cor(0x8a5a2e, 0.6, 'madeira').aro(0.11, 0.027, 0.11, -0.2, 0, 0, 0, Math.PI, Math.PI, 16);
  }, 0, t);
}
/** Retratos do clima para o painel. */
export function arteClima(c: Clima): THREE.Group {
  const g = new THREE.Group();
  if (c === 'normal') return g;
  const m = new THREE.InstancedMesh(nuvem(), c === 'chuva' ? algodaoRoxo : algodao, 7), q = new THREE.Object3D();
  ([[-1.2, 2.1, -0.8, 0.62], [1.25, 2.2, -0.9, 0.68], [0.1, 2.75, -1.6, 0.6], [-0.95, 0.12, -0.45, 0.6], [0.98, 0.1, -0.5, 0.62], [-1.5, 0.0, 0.3, 0.45], [1.5, 0.0, 0.3, 0.45]] as P4[]).forEach(([x, y, z, e], i) => { q.position.set(x, y, z); q.scale.setScalar(c === 'chuva' && i > 2 ? 0 : e); q.updateMatrix(); m.setMatrixAt(i, q.matrix); });
  g.add(m);
  if (c === 'chuva') { const o = new Obra(); o.em(0.62, 1.05, 0.1, () => guardaChuva(o, 0.95), 0.2, 1, -0.1, -0.16); for (let i = 0; i < 30; i++) o.cor(0xcfc6ff, 0.15, 'liso', 0.3).bola(0.035, o.s(-1.5, 1.5), o.s(0.1, 1.95), o.s(-0.7, -0.4), 0.7, 2.2, 0.7, 0, 0, 0, 8); g.add(o.fecha()); }
  return g;
}
