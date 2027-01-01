/** Oficina de enfeites: junta muitas formas coloridas numa malha só (um desenho por quadro), com veio, trama, sombra de canto e luzinhas que piscam. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CaixaRedonda } from '../leve/caixa';
import { grandesPrimeiro, semMiudos } from '../leve/fatias';
import { economia } from '../leve/economia';

type P3 = [number, number, number];
/** Relógio de tudo que balança ou pisca. */
export const tempo = { value: 0 };
/** Sobe quando a criança toca num enfeite e desce sozinho. */
export const alegria = { value: 0 };
const alturaTela = { value: 700 };
export const medeHalo = (px: number) => { alturaTela.value = px; };

const RUIDO = `float hz(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float rz(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hz(i), hz(i + vec3(1,0,0)), f.x), mix(hz(i + vec3(0,1,0)), hz(i + vec3(1,1,0)), f.x), f.y), mix(mix(hz(i + vec3(0,0,1)), hz(i + vec3(1,0,1)), f.x), mix(hz(i + vec3(0,1,1)), hz(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/** aM = aspereza, luz própria, fase do pisca, balanço · aL = lugar na peça e tipo de matéria. */
const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
mat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, { uT: tempo, uA: alegria });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM, aL; varying vec4 vM, vL; uniform float uT;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM; vL = aL; transformed += vec3(.35, 0., 1.) * aM.w * .07 * sin(uT * 1.9 + position.x * 2.7 + position.y * 1.3);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vM, vL; uniform float uT, uA;${RUIDO}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = vL.xyz; float k = vL.w, v;
        if (k < .5) v = .95 + .08 * rz(q * 19.);
        else if (k < 1.5) { v = rz(vec3(q.x * 52., q.y * 4.5, q.z * 52.)) * .26 + rz(q * vec3(13., 2., 13.) + 5.) * .22 + .74; }
        else if (k < 2.5) v = .86 + .12 * rz(q * vec3(110., 34., 110.)) + .12 * rz(q * 9.);
        else if (k < 3.5) v = .76 + .3 * rz(q * 17.) + .14 * rz(q * 61.);
        else v = .78 + .36 * rz(q * vec3(30., 5., 30.));
        diffuseColor.rgb *= v; }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.x;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float p = vM.z > 0. ? .4 + .6 * smoothstep(-.5, .5, sin(uT * 1.8 + vM.z * 6.283)) : 1.; totalEmissiveRadiance += vColor.rgb * vM.y * mix(p, 1.5, uA * step(.001, vM.z)); }`);
};
mat.customProgramCacheKey = () => 'obra';

const luzes = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: tempo, uA: alegria, uH: alturaTela },
  vertexShader: `attribute vec4 aH; varying vec4 vC; uniform float uT, uA, uH;
    void main() { vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m;
      float e = length(modelMatrix[0].xyz); gl_PointSize = min(420., aH.w * e * uH * projectionMatrix[1][1] / gl_Position.w);
      float p = normal.x > 0. ? .4 + .6 * smoothstep(-.5, .5, sin(uT * 1.8 + normal.x * 6.283)) : .9 + .1 * sin(uT * 2.3 + position.x); vC = vec4(aH.rgb, normal.y * mix(p, 1.5, uA)); }`,
  fragmentShader: `varying vec4 vC; void main() { float d = length(gl_PointCoord - .5) * 2.; float b = pow(max(0., 1. - d), 2.4); gl_FragColor = vec4(vC.rgb, b * vC.a);
    #include <colorspace_fragment>
  }`,
});

/** No aparelho fraco (main.ts avisa), o que for montado dali em diante sai com menos lados. */
export { economia };

/** Bolinha de 12 pontos, para as miudezas do aparelho simples. */
let molde12: THREE.BufferGeometry | null = null;
function bolinha(): THREE.BufferGeometry {
  if (!molde12) {
    const t = (1 + Math.sqrt(5)) / 2, k = 1 / Math.hypot(1, t);
    const v = [-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1].map((x) => x * k);
    molde12 = new THREE.BufferGeometry().setIndex([0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]);
    molde12.setAttribute('normal', new THREE.Float32BufferAttribute(v, 3));
    molde12.setAttribute('position', new THREE.Float32BufferAttribute(v.map((x) => x * 1.1), 3)); // um tico maior, para ocupar o mesmo espaço da redonda
  }
  return molde12.clone();
}

const M = () => new THREE.Matrix4();
const eul = new THREE.Euler();
const qua = new THREE.Quaternion();
const poeM = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => M().compose(new THREE.Vector3(x, y, z), qua.setFromEuler(eul.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

export type Materia = 'liso' | 'madeira' | 'pano' | 'pedra' | 'palha';
const TIPO: Record<Materia, number> = { liso: 0, madeira: 1, pano: 2, pedra: 3, palha: 4 };
interface Tinta { cor: THREE.Color; asp: number; luz: number; fase: number; bal: number; tipo: number }

/** Um presente que fica fora da peça única, para poder abrir. */
export interface Solto { m: THREE.Matrix4; w: number; h: number; d: number; cor: number; fita: number }

export class Obra {
  /** Quando existe, os presentes vêm para cá em vez de grudar no resto. */
  soltos: Solto[] | null = null;
  solta(x: number, y: number, z: number, gira: number, s: Omit<Solto, 'm'>): void { this.soltos?.push({ m: poeM(x, y, z, 0, gira, 0), ...s }); }
  private partes: THREE.BufferGeometry[] = [];
  private halos: { p: THREE.Vector3; c: THREE.Color; t: number; f: number; k: number }[] = [];
  private t: Tinta = { cor: new THREE.Color(), asp: 0.85, luz: 0, fase: 0, bal: 0, tipo: 0 };
  private semente = 7;
  /** Abaixo de 1, as formas redondas saem com menos lados (peça pequena ou de longe). */
  poupa = economia.leve ? 0.62 : 1;
  /** Quina até este tanto (em metros) sai reta: de longe ninguém vê o arredondado. */
  quina = economia.leve ? 0.03 : 0;
  private lados(n: number): number { return Math.max(6, Math.round(n * this.poupa)); }
  /** Barras, tubos e cápsulas só perdem lados no aparelho fraco. */
  private roda(n: number): number { return economia.leve && n > 7 ? Math.max(7, Math.round(n * 0.62)) : n; }
  /** Sorte que dá sempre o mesmo resultado. */
  s = (a = 0, b = 1) => { this.semente = (this.semente * 16807) % 2147483647; return a + ((this.semente % 10007) / 10007) * (b - a); };
  um = <T>(l: readonly T[]) => l[Math.floor(this.s(0, 0.9999) * l.length)];

  /** Escolhe a tinta das próximas formas. */
  cor(c: THREE.ColorRepresentation, asp = 0.85, tipo: Materia = 'liso', luz = 0, fase = 0, bal = 0): this {
    this.t = { cor: new THREE.Color(c), asp, luz, fase, bal, tipo: TIPO[tipo] };
    return this;
  }
  /** Um tantinho mais clara ou mais escura. */
  varia(q = 0.12): this { this.t.cor.multiplyScalar(1 + this.s(-q, q)); return this; }
  /** Monta um pedaço em outro lugar, girado e em outro tamanho. Com `ao`, ganha sombra nos cantos de verdade. */
  em(x: number, y: number, z: number, f: (o: this) => void, ry = 0, tam = 1, rx = 0, rz = 0, ao = 0): this {
    const [antes, h, n] = [this.partes, this.halos.length, this.soltos?.length ?? 0];
    this.partes = [];
    f(this);
    if (ao) escurece(this.partes, ao);
    const m = poeM(x, y, z, rx, ry, rz, tam);
    for (const g of this.partes) g.applyMatrix4(m);
    for (const s of this.soltos?.slice(n) ?? []) s.m.premultiply(m);
    for (const a of this.halos.slice(h)) { a.p.applyMatrix4(m); a.t *= tam; }
    this.partes = antes.concat(this.partes);
    return this;
  }
  /** Põe uma forma qualquer. */
  geo(g0: THREE.BufferGeometry, m: THREE.Matrix4, deitada = false): this {
    const g = g0.index ? g0 : g0.clone();
    const n = g.attributes.position.count;
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const { cor, asp, luz, fase, bal, tipo } = this.t;
    const [c, a, l] = [new Float32Array(n * 3), new Float32Array(n * 4), new Float32Array(n * 4)];
    const p = g.attributes.position;
    const e = new THREE.Vector3().setFromMatrixScale(m);
    const d = this.s(0, 9);
    for (let i = 0; i < n; i++) {
      cor.toArray(c, i * 3);
      a.set([asp, luz, fase, bal], i * 4);
      const [x, y, z] = [p.getX(i) * e.x, p.getY(i) * e.y, p.getZ(i) * e.z];
      l.set(deitada ? [y + d, x, z, tipo] : [x + d, y, z, tipo], i * 4);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('aM', new THREE.BufferAttribute(a, 4));
    g.setAttribute('aL', new THREE.BufferAttribute(l, 4));
    g.applyMatrix4(m);
    this.partes.push(g);
    return this;
  }
  bola(r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, lados = 16): this {
    lados = this.lados(lados);
    if (economia.leve) { const R = r * Math.max(sx, sy, sz); lados = Math.min(lados, R < 0.05 ? 6 : R < 0.09 ? 7 : R < 0.16 ? 9 : 14); if (lados <= 6 && R < 0.5) return this.geo(bolinha().scale(r, r, r), poeM(x, y, z, rx, ry, rz, sx, sy, sz)); }
    return this.geo(new THREE.SphereGeometry(r, lados, Math.round(lados * 0.7)), poeM(x, y, z, rx, ry, rz, sx, sy, sz));
  }
  /** `y` é a base da caixa. */
  cubo(w: number, h: number, d: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, r = 0.03): this { r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); return this.geo(r <= this.quina ? new THREE.BoxGeometry(w, h, d) : new CaixaRedonda(w, h, d, r > 0.045 && !economia.leve ? 2 : 1, r, false), poeM(x, y, z, rx, ry, rz).multiply(M().makeTranslation(0, h / 2, 0)), w > h); }
  tubo(r1: number, r2: number, h: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, lados = 16): this { return this.geo(new THREE.CylinderGeometry(r1, r2, h, this.roda(lados)), poeM(x, y, z, rx, ry, rz).multiply(M().makeTranslation(0, h / 2, 0))); }
  capsula(r: number, h: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1): this { return this.geo(new THREE.CapsuleGeometry(r, h, economia.leve ? 2 : 4, this.roda(12)), poeM(x, y, z, rx, ry, rz, sx, sy, sz)); }
  /** Barra arredondada de um ponto a outro. */
  barra(a: P3, b: P3, r: number, r2 = r, lados = 9): this {
    const [A, B] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const h = A.distanceTo(B);
    qua.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return this.geo(new THREE.CylinderGeometry(r2, r, h, this.roda(lados)), M().compose(A.add(B).multiplyScalar(0.5), qua, new THREE.Vector3(1, 1, 1)));
  }
  torno(pts: [number, number][], x = 0, y = 0, z = 0, lados = 24, tam = 1, rx = 0, ry = 0, rz = 0): this { return this.geo(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), this.lados(lados)), poeM(x, y, z, rx, ry, rz, tam)); }
  aro(r: number, t: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, arco = Math.PI * 2, seg = 28, sx = 1, sy = 1, sz = 1): this { return this.geo(new THREE.TorusGeometry(r, t, this.lados(8), this.lados(seg), arco), poeM(x, y, z, rx, ry, rz, sx, sy, sz)); }
  /** Touca: esfera aberta na frente (o rosto fica de fora). */
  geoMeia(r: number, x: number, y: number, z: number, rx = 0): this { return this.geo(new THREE.SphereGeometry(r, 26, 14, Math.PI * 0.0, Math.PI * 2, 0, Math.PI * 0.62), poeM(x, y, z, -0.82 + rx, 0, 0)); }
  forma(s: THREE.Shape, fundo: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, tam = 1, bisel = 0.02, curva = 10): this {
    const g = new THREE.ExtrudeGeometry(s, { depth: fundo, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: curva });
    g.translate(0, 0, -fundo / 2);
    return this.geo(g, poeM(x, y, z, rx, ry, rz, tam));
  }
  fio(pts: P3[], r: number, seg = pts.length * 4): this { return this.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), this.lados(seg), r, 6), M()); }
  /** Brilho macio em volta de uma luz. */
  halo(x: number, y: number, z: number, c: THREE.ColorRepresentation, tam: number, fase = 0, forca = 0.5): this { this.halos.push({ p: new THREE.Vector3(x, y, z), c: new THREE.Color(c), t: tam, f: fase, k: forca }); return this; }

  /** Luz quentinha de mentira: acende de leve o que está perto do ponto, só no pedaço que está sendo montado. */
  aquece(x: number, y: number, z: number, raio: number, forca: number): this {
    for (const g of this.partes) { const [p, a] = [g.attributes.position, g.attributes.aM as THREE.BufferAttribute]; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z) / raio; if (d < 1) a.setY(i, a.getY(i) + forca * (1 - d) ** 2); } }
    return this;
  }

  /** Desenha uma coisa pronta do tamanho certo para caber num círculo de raio `r`, de frente e meio achatada (medalha, plaquinha). Sem brilhos. */
  encaixa(x: number, y: number, z: number, r: number, f: (o: Obra) => void, ry = 0, chato = 0.55): this {
    const o = new Obra(); o.poupa = this.poupa; o.quina = this.quina; f(o); const c = new THREE.Box3(), gira = new THREE.Matrix4().makeRotationY(ry);
    for (const g of o.partes) { g.applyMatrix4(gira); g.computeBoundingBox(); c.union(g.boundingBox!); }
    const t = c.getSize(new THREE.Vector3()), k = (r * 2) / Math.hypot(t.x, t.y), m = c.getCenter(new THREE.Vector3());
    const p = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(k, k, k * chato)).multiply(new THREE.Matrix4().makeTranslation(-m.x, -m.y, -c.min.z));
    for (const g of o.partes) { g.applyMatrix4(p); this.partes.push(g); }
    return this;
  }
  fecha(): THREE.Group {
    const g = new THREE.Group();
    if (this.partes.length) {
      const grandes = economia.leve ? grandesPrimeiro(this.partes) : 0;
      const m = new THREE.Mesh(mergeGeometries(this.partes), mat);
      if (grandes) semMiudos(m, grandes);
      for (const p of this.partes) p.dispose();
      m.castShadow = m.receiveShadow = true;
      m.name = 'obra';
      g.add(m);
    }
    if (this.halos.length) {
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute(this.halos.flatMap((h) => h.p.toArray()), 3));
      b.setAttribute('aH', new THREE.Float32BufferAttribute(this.halos.flatMap((h) => [h.c.r, h.c.g, h.c.b, h.t]), 4));
      b.setAttribute('normal', new THREE.Float32BufferAttribute(this.halos.flatMap((h) => [h.f, h.k, 0]), 3));
      const p = new THREE.Points(b, luzes);
      p.renderOrder = 60;
      p.raycast = () => {};
      g.add(p);
    }
    this.partes = [];
    this.halos = [];
    return g;
  }
}
export const solta3D = (g: THREE.Object3D): void => { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); }); };

const DIRS = Array.from({ length: 20 }, (_, i) => { const y = 1 - (i + 0.5) / 10, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const RUMOS = Float64Array.from(DIRS.flat()), LONGE = [2.1, 3.4, 5.2, 8];
/** Sombra de canto: marca o espaço ocupado numa grade e vê quanto céu cada ponto enxerga. */
function escurece(l: THREE.BufferGeometry[], forca: number): void {
  const cx = new THREE.Box3();
  for (const g of l) { g.computeBoundingBox(); cx.union(g.boundingBox!); }
  const t = cx.getSize(new THREE.Vector3());
  const cel = Math.max(t.x, t.y, t.z) / 52;
  const n = [t.x, t.y, t.z].map((v) => Math.ceil(v / cel) + 3);
  const grade = new Uint8Array(n[0] * n[1] * n[2]);
  const o = cx.min.clone().subScalar(cel * 1.5);
  const [n0, n1, n2] = n, [ox, oy, oz] = [o.x, o.y, o.z], chaoY = cx.min.y;
  for (const g of l) {
    const p = g.attributes.position.array, ix = g.index!.array;
    for (let i = 0; i < ix.length; i += 3) {
      const u = ix[i] * 3, v = ix[i + 1] * 3, w = ix[i + 2] * 3, ax = p[u], ay = p[u + 1], az = p[u + 2];
      const bx = p[v] - ax, by = p[v + 1] - ay, bz = p[v + 2] - az, dx = p[w] - ax, dy = p[w + 1] - ay, dz = p[w + 2] - az;
      const q = Math.min(24, Math.ceil(Math.sqrt(Math.max(bx * bx + by * by + bz * bz, dx * dx + dy * dy + dz * dz)) / (cel * 0.8)));
      for (let a = 0; a <= q; a++) for (let b = 0; a + b <= q; b++) {
        const x = Math.floor((ax + (bx * a + dx * b) / q - ox) / cel), y = Math.floor((ay + (by * a + dy * b) / q - oy) / cel), z = Math.floor((az + (bz * a + dz * b) / q - oz) / cel);
        if (x >= 0 && y >= 0 && z >= 0 && x < n0 && y < n1 && z < n2) grade[x + n0 * (y + n1 * z)] = 1;
      }
    }
  }
  for (const g of l) {
    const p = g.attributes.position.array, nm = g.attributes.normal.array, c = g.attributes.color.array;
    for (let i = 0; i < p.length; i += 3) {
      const [px, py, pz, nx, ny, nz] = [p[i], p[i + 1], p[i + 2], nm[i], nm[i + 1], nm[i + 2]];
      let tapa = 0, soma = 0;
      for (let k = 0; k < RUMOS.length; k += 3) {
        const x = RUMOS[k], y = RUMOS[k + 1], z = RUMOS[k + 2], d = x * nx + y * ny + z * nz;
        if (d < 0.18) continue;
        soma += d;
        for (let w = 0; w < 4; w++) {
          const q = LONGE[w], Y = py + (y * q + ny) * cel;
          let cheio = Y < chaoY;
          if (!cheio) {
            const X = Math.floor((px + (x * q + nx) * cel - ox) / cel), J = Math.floor((Y - oy) / cel), Z = Math.floor((pz + (z * q + nz) * cel - oz) / cel);
            cheio = X >= 0 && J >= 0 && Z >= 0 && X < n0 && J < n1 && Z < n2 && grade[X + n0 * (J + n1 * Z)] === 1;
          }
          if (cheio) { tapa += d * (1 - q * 0.075); break; }
        }
      }
      const v = 1 - forca * (tapa / soma);
      c[i] *= v; c[i + 1] *= v * (0.94 + 0.06 * v); c[i + 2] *= v * (0.88 + 0.12 * v);
    }
  }
}

/* ---------- peças que servem para muitas festas ---------- */
export function estrela(pontas = 5, dentro = 0.45, longa = 1): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < pontas * 2; i++) {
    const a = (i * Math.PI) / pontas;
    const r = i % 2 ? dentro : i % 4 && pontas > 5 ? 0.62 : i === pontas ? longa : 1;
    const [x, y] = [Math.sin(a) * r, Math.cos(a) * r];
    if (i) s.lineTo(x, y); else s.moveTo(x, y);
  }
  s.closePath();
  return s;
}
export function coracao(): THREE.Shape {
  const f = new THREE.Shape();
  f.moveTo(0, -0.9); f.bezierCurveTo(-1.5, 0.1, -1, 1.2, 0, 0.45); f.bezierCurveTo(1, 1.2, 1.5, 0.1, 0, -0.9);
  return f;
}
/** Pontos de um cordão pendurado, com barriga em cada vão. */
export function cordao(ganchos: P3[], barriga: number, passos = 8): P3[] {
  const l: P3[] = [];
  for (let i = 0; i < ganchos.length - 1; i++) {
    const [a, b] = [ganchos[i], ganchos[i + 1]];
    for (let k = 0; k < passos; k++) { const u = k / passos; l.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - barriga * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]); }
  }
  l.push(ganchos[ganchos.length - 1]);
  return l;
}
/** Anda pelo cordão em passos iguais. */
export function reparte(l: P3[], n: number, f: (p: P3, i: number) => void): void {
  const c = new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p)));
  for (let i = 0; i < n; i++) { const p = c.getPointAt((i + 0.5) / n); f([p.x, p.y, p.z], i); }
}
/** Pisca-pisca. */
export function pisca(o: Obra, ganchos: P3[], barriga: number, n: number, cores: number[], tam = 0.05, fioCor: number = 0x24513a, halo = 1): void {
  const l = cordao(ganchos, barriga);
  o.cor(fioCor, 0.7).fio(l, tam * 0.16);
  reparte(l, n, ([x, y, z], i) => {
    const c = cores[i % cores.length];
    const f = 0.05 + ((i * 0.37) % 0.95);
    o.cor(fioCor, 0.6).tubo(tam * 0.32, tam * 0.36, tam * 0.5, x, y - tam * 0.5, z, 0, 0, 0, 8);
    o.cor(c, 0.25, 'liso', 1.15, f).bola(tam * 0.55, x, y - tam * 1.05, z, 1, 1.35, 1, 0, 0, 0, 10);
    if (halo) o.halo(x, y - tam, z + tam, c, tam * 7.5 * halo, f, 0.3);
  });
}
/** Laço de fita. */
export function laco(o: Obra, x: number, y: number, z: number, t: number, cor: number, rx = 0, ry = 0, rz = 0): void {
  o.em(x, y, z, () => {
    o.cor(cor, 0.5, 'pano');
    for (const l of [1, -1]) {
      o.aro(0.5, 0.17, 0.52 * l, 0.16, 0, 0, 0, 0, Math.PI * 2, 18, 1, 0.62, 1.5);
      o.capsula(0.12, 0.8, 0.34 * l, -0.52, 0.05, 0, 0, 0.42 * l, 1.25, 1, 0.45);
    }
    o.varia(0).bola(0.24, 0, 0.12, 0.12, 1, 0.9, 0.9);
  }, ry, t, rx, rz);
}
