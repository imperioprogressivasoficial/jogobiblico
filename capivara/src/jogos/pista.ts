/** A pista da Corrida dos Amigos: um só jeito de fazer curva e subidinha, que vale para o chão, os carros e o cenário, e três lugares para correr (campo, praia e noite com luzinhas). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { modelo } from '../cenarios';
import { Ceu } from '../festas/ceu';
import { economia, estrela, Obra, pisca, solta3D, tempo } from '../festas/obra';
import { barquinho, boia, coqueiro, guardaSol, prancha, quiosque, toalha, torre } from '../praia/pecas';
import { escolaFora, igrejaFora, mercadoFora, placa } from '../vila';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { clamp } = THREE.MathUtils;
export type Lugar = 'campo' | 'praia' | 'noite' | 'glasgow';
export const LUGARES: Lugar[] = ['campo', 'praia', 'noite'];
/** Meia largura do asfalto. */
export const MEIA = 2.2;
/** De quantos em quantos metros há um poste, à noite. */
const POSTE = 9;
/** Sorte que dá sempre a mesma pista na mesma fase. */
export const dados = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- a curva ---------- */
/** O rumo da pista: soma de ondas compridas. Tudo é medido a partir de onde ela está (`s`), olhando para a frente. */
export class Rumo {
  s = 0;
  /** Vão para o desenho do chão: altura da onda, rapidez e em que ponto dela estamos. */
  readonly c = [v3(), v3()];
  readonly m = [v3(), v3()];
  private readonly fc: number[] = [];
  private readonly fm: number[] = [];
  constructor(sorte: () => number, forca: number) {
    const l = sorte() < 0.5 ? 1 : -1;
    // na largada a pista é reta: a curva começa no alto da onda
    this.c[0].set(0.34 * forca, (Math.PI * 2) / (60 + sorte() * 14), 0); this.fc[0] = (l * Math.PI) / 2;
    this.c[1].set(0.17 * forca, (Math.PI * 2) / (33 + sorte() * 8), 0); this.fc[1] = (sorte() < 0.5 ? 1 : -1) * Math.PI / 2;
    this.m[0].set(0.5, (Math.PI * 2) / (46 + sorte() * 12), 0); this.fm[0] = sorte() * 6;
    this.m[1].set(0.2, (Math.PI * 2) / (27 + sorte() * 6), 0); this.fm[1] = sorte() * 6;
    this.vai(0);
  }
  vai(s: number): void {
    this.s = s;
    for (const i of [0, 1]) { this.c[i].z = (this.c[i].y * s + this.fc[i]) % (Math.PI * 2); this.m[i].z = (this.m[i].y * s + this.fm[i]) % (Math.PI * 2); }
  }
  /** Quanto a pista já foi para o lado, `d` metros à frente. */
  lado(d: number): number { let q = 0; for (const { x: a, y: w, z: f } of this.c) q += a * ((Math.cos(f) - Math.cos(f + w * d)) / w - d * Math.sin(f)); return q; }
  gira(d: number): number { let q = 0; for (const { x: a, y: w, z: f } of this.c) q += a * (Math.sin(f + w * d) - Math.sin(f)); return q; }
  alto(d: number): number { let q = 0; for (const { x: a, y: w, z: f } of this.m) q += a * (Math.sin(f + w * d) - Math.sin(f) - d * w * Math.cos(f)); return q; }
  rampa(d: number): number { let q = 0; for (const { x: a, y: w, z: f } of this.m) q += a * w * (Math.cos(f + w * d) - Math.cos(f)); return q; }
  /** O quanto a pista faz curva neste ponto do caminho: 0 é reta, positivo é para a direita, perto de 1 é a curva mais fechada. */
  curva(s = this.s): number { let q = 0, f = 0; this.c.forEach(({ x: a, y: w }, i) => { q += a * w * Math.cos(w * s + this.fc[i]); f += a * w; }); return f ? q / f : 0; }
  /** Para onde a pista aponta, e o quanto ela sobe, no mundo de longe. */
  rumo(): number { let q = 0; for (const { x: a, z: f } of this.c) q += a * Math.sin(f); return q; }
  subida(): number { let q = 0; for (const { x: a, y: w, z: f } of this.m) q += a * w * Math.cos(f); return q; }
}
const CURVA_GLSL = `uniform vec3 uC[2], uM[2]; uniform float uS, uCam; varying float vX, vS;
  vec4 entorta(float d) { vec4 r = vec4(0.); // para o lado, giro, altura, rampa
    for (int i = 0; i < 2; i++) { vec3 c = uC[i], m = uM[i];
      r.x += c.x * ((cos(c.z) - cos(c.z + c.y * d)) / c.y - d * sin(c.z)); r.y += c.x * (sin(c.z + c.y * d) - sin(c.z));
      r.z += m.x * (sin(m.z + m.y * d) - sin(m.z) - d * m.y * cos(m.z)); r.w += m.x * m.y * (cos(m.z + m.y * d) - cos(m.z)); }
    return r; }`;

/* ---------- o chão ---------- */
const TINTAS: Record<Lugar, { ceu: [number, number]; estrelas: number; nevoa: [number, number]; via: number; beira: number; zebra: [number, number]; fora: [number, number]; morro: number[] }> = {
  campo: { ceu: [0x58b8ee, 0xcfeefb], estrelas: 0, nevoa: [20, 60], via: 0x7b818c, beira: 0xe3cd9f, zebra: [0xe2675a, 0xfff4e2], fora: [0x6fa246, 0x8cb958], morro: [0x86bd5c, 0x79b252, 0x93c768] },
  praia: { ceu: [0x4fa5da, 0xd4eef0], estrelas: 0, nevoa: [20, 60], via: 0x8a8790, beira: 0xf0dcae, zebra: [0x3fa8a8, 0xfff6e2], fora: [0xdfc08a, 0xeed6a4], morro: [0x7fb07c, 0x8fbf86, 0x74a57a] },
  /** Glasgow ao anoitecer: o rio Clyde de um lado, os prédios de pedra do outro (missão do Príncipe). */
  glasgow: { ceu: [0x1c1f66, 0x8f6aa6], estrelas: 0.4, nevoa: [24, 64], via: 0x5b5f84, beira: 0xa79bb4, zebra: [0x7a4fc0, 0xf3ead8], fora: [0x6a6284, 0x7b7294], morro: [0x2b2f6e, 0x34377a, 0x262a62] },
  noite: { ceu: [0x141f55, 0x56649f], estrelas: 0.85, nevoa: [18, 58], via: 0x5d648c, beira: 0x8b86ac, zebra: [0xb57ad8, 0xf3ead8], fora: [0x3d6a62, 0x4f7f6c], morro: [0x34467f, 0x3b4f8a, 0x2f3f74] },
};
/** Onde os postes ficam acesos. */
export const NOITE = new Set<Lugar>(['noite', 'glasgow']);
function piso(r: Rumo, u: Record<string, THREE.IUniform>, lugar: Lugar): THREE.Mesh {
  // de lado a lado: mato, beirinha, zebra arredondada e asfalto
  const K = MEIA, Z = 0.05;
  const corte: [number, number, number, number][] = [[-52, 0, 0, 1], [-20, 0, 0, 1], [-9, 0, 0, 1], [-5, 0, 0, 1], [-K - 0.24, 0, 0, 1], [-K - 0.24, 0, -0.8, 0.6], [-K - 0.17, Z, -0.3, 0.95], [-K - 0.07, Z, 0.3, 0.95], [-K, 0.004, 0.8, 0.6], [-K, 0.004, 0, 1], [0, 0.012, 0, 1]];
  const perfil = [...corte, ...corte.slice(0, -1).reverse().map(([x, y, a, b]): [number, number, number, number] => [-x, y, -a, b])];
  const passos: number[] = [];
  for (let d = -58; d < 64; d += d < -14 ? 4 : d < -6 ? 2 : d < 26 ? 1 : 1.6) passos.push(d);
  const [p, n, ix] = [[] as number[], [] as number[], [] as number[]], L = perfil.length;
  passos.forEach((d, i) => { for (const [x, y, a, b] of perfil) { p.push(x, y, -d); n.push(a, b, 0); } if (i) for (let k = 0; k < L - 1; k++) { const a = (i - 1) * L + k, c = i * L + k; ix.push(a, a + 1, c, a + 1, c + 1, c); } });
  const g = new THREE.BufferGeometry().setIndex(ix);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  const t = TINTAS[lugar], c = (h: number) => { const q = new THREE.Color(h); return `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`; };
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  const { leve } = economia; // no aparelho fraco, sem o granulado miudinho de perto
  m.customProgramCacheKey = () => `pista-${lugar}-${leve}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uC: { value: r.c }, uM: { value: r.m }, uT: tempo });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${CURVA_GLSL}`).replace('#include <begin_vertex>', `vec3 transformed; { float d = -position.z; vec4 e = entorta(d); vX = position.x; vS = uS + d;
      transformed = vec3(e.x + position.x - uCam, position.y + e.z, position.z + clamp(position.x, -6., 6.) * sin(e.y)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vX, vS; uniform float uFim, uT, uS; uniform vec2 uFarol;
      float hp(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float rp(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hp(i), hp(i + vec2(1, 0)), f.x), mix(hp(i + vec2(0, 1)), hp(i + vec2(1, 1)), f.x), f.y); }
      float faixa(float a, float b, float v, float f) { return smoothstep(a - f, a + f, v) - smoothstep(b - f, b + f, v); }
      float brilhoP;`)
      .replace('#include <color_fragment>', `{
        vec2 q = vec2(vX, vS); float ax = abs(vX), fx = fwidth(vX) + .0005, fs = fwidth(vS) + .0005, perto = 1. - smoothstep(9., 24., vS - uS); brilhoP = 1.;
        float g = rp(q * .9 + 40.) * .6 + rp(q * 2.7 + 9.) * .4;
        vec3 fora = mix(${c(t.fora[0])}, ${c(t.fora[1])}, smoothstep(.2, .8, g));
        ${leve ? '' : `fora *= 1. + (rp(q * vec2(${lugar === 'praia' ? '9., 26.' : '46., 15.'}) + rp(q * 3.) * 5.) - .5) * ${lugar === 'praia' ? '.13' : '.32'} * perto;`}
        ${lugar === 'praia' ? `{ // o mar, à direita, com espuma na beirinha
          float b = 7.6 + .5 * sin(vS * .21) + .3 * sin(vS * .47 + 1.) + .28 * sin(uT * .8 + vS * .12), k = vX - b;
          fora = mix(fora, fora * vec3(.8, .74, .68), smoothstep(-1.1, -.1, k));
          vec3 mar = mix(${c(0x74cfc9)}, ${c(0x2f93b4)}, smoothstep(0., 9., k)); float o = rp(vec2(vX * .8 - uT * .55, vS * .35)) * .6 + rp(vec2(vX * 2.1 - uT * .8, vS * .9)) * .4;
          mar = mix(mar, vec3(1.), smoothstep(.64, .74, o) * .34); float a = smoothstep(-.05, .05, k); fora = mix(fora, mar, a);
          fora = mix(fora, vec3(1., .99, .95), .9 * smoothstep(.34 + .16 * rp(q * 3.), .1, abs(k - .12))); brilhoP = mix(1., .38, a); }` : ''}
        ${lugar === 'glasgow' ? `{ // à esquerda, calçada de pedra; à direita, a beira do cais e o rio com as luzes da cidade
          vec2 pd = vec2(vX / .74, vS / 1.1 + .5 * step(1., mod(vX / .74, 2.))), pf = abs(fract(pd) - .5), pw = fwidth(pd) + .001; float junta = max(smoothstep(.5 - pw.x * 1.4 - .02, .5 - pw.x * .4, pf.x), smoothstep(.5 - pw.y * 1.4 - .02, .5 - pw.y * .4, pf.y));
          fora = mix(fora * (.92 + .16 * hp(floor(pd))), fora * .72, junta * perto);
          float k = vX - 4.75, on = rp(vec2(vX * 1.2 - uT * .35, vS * .5)) * .6 + rp(vec2(vX * 3.1 + uT * .5, vS * 1.4)) * .4;
          vec3 rio = mix(${c(0x38408e)}, ${c(0x232a6c)}, smoothstep(0., 12., k)) * (.82 + .4 * on);
          for (int i = 0; i < 3; i++) { float f = float(i), passo = 7.3 + f * 2.1, d = mod(vS + vX * (.55 + f * .12) + f * 2.7 + (on - .5) * 1.5, passo) - passo * .5; vec3 luz = i == 0 ? ${c(0xffc36a)} : i == 1 ? ${c(0xc07cff)} : ${c(0x7fb4ff)};
            rio += luz * exp(-d * d * (2.6 + f)) * (.75 - .13 * f) * smoothstep(.34, .66, on) * smoothstep(0., 2.5, k); }
          float a = smoothstep(0., .04, k); brilhoP = mix(1., .3, a); fora = mix(fora, rio, a);
          fora = mix(fora, ${c(0xb9aec6)} * (.9 + .16 * rp(vec2(vX * 6., vS * 1.7))), step(-.42, k) * (1. - a)); }` : ''}
        float gr = ${leve ? '0.' : 'rp(q * 34.) - .5'};
        vec3 beira = ${c(t.beira)} * (.92 + .16 * rp(q * 5.)) * (1. + gr * .16 * perto);
        vec3 cor = mix(fora, beira, smoothstep(${(MEIA + 0.98).toFixed(2)}, ${(MEIA + 0.7).toFixed(2)}, ax + (rp(q * 2.2) - .5) * .34));
        // zebra: de longe as listras viram uma cor só, sem tremer
        float z = fract(vS / 1.5), zf = fs / 1.5, lz = mix(smoothstep(0., zf * 2., z) - smoothstep(.5, .5 + zf * 2., z), .5, smoothstep(.18, .5, zf));
        cor = mix(cor, mix(${c(t.zebra[1])}, ${c(t.zebra[0])}, lz), smoothstep(${(MEIA + 0.25).toFixed(2)} + fx, ${(MEIA + 0.25).toFixed(2)} - fx, ax));
        vec3 via = ${c(t.via)} * (.93 + .14 * rp(q * vec2(1.6, .5))) * (1. + gr * .13 * perto);
        via *= 1. - .07 * (faixa(.42, .68, abs(ax - .1), .16)); // por onde os pneus passam
        float r = fract(vS / 3.2), rf = fs / 3.2, tr = mix(smoothstep(0., rf * 2., r) - smoothstep(.45, .45 + rf * 2., r), .45, smoothstep(.2, .5, rf));
        via = mix(via, ${c(0xfff6dc)}, max(faixa(.7, .78, ax, fx) * tr * .8, faixa(${(MEIA - 0.17).toFixed(2)}, ${(MEIA - 0.08).toFixed(2)}, ax, fx) * .9));
        // xadrez da largada e da chegada
        float dl = min(abs(vS - 1.9), abs(vS - uFim)); vec2 xq = vec2(vX / .4, (vS - (abs(vS - 1.9) < 3. ? 1.9 : uFim)) / .4 + .5);
        if (dl < .62) { vec2 xf = abs(fract(xq * .5) - .5) * 2. - .5, xw = vec2(fx, fs) / .4; vec2 xs = clamp(xf / xw + .5, 0., 1.); float xa = xs.x + xs.y - 2. * xs.x * xs.y; via = mix(via, mix(${c(0x34374a)}, ${c(0xfffaf0)}, xa), smoothstep(.61, .61 - fs, dl)); }
        cor = mix(cor, via, smoothstep(${MEIA.toFixed(2)} + fx, ${MEIA.toFixed(2)} - fx, ax));
        diffuseColor.rgb = cor; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = brilhoP;');
    if (NOITE.has(lugar)) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `{ // a luz dos postes no chão e o farol dela
      float dp = mod(vS + ${(POSTE / 2).toFixed(1)}, ${POSTE.toFixed(1)}) - ${(POSTE / 2).toFixed(1)}, ax = abs(vX), k = exp(-(dp * dp * .16 + (ax - 2.5) * (ax - 2.5) * .34));
      float d = vS - uS, l = (vX - uFarol.x) / (.34 + .17 * max(d, 0.)), f = exp(-l * l * 1.4) * smoothstep(.5, 1.5, d) * smoothstep(9., 2., d) * uFarol.y;
      totalEmissiveRadiance += diffuseColor.rgb * (vec3(1., .66, .32) * k * .95 + vec3(1., .9, .68) * f * .8); }`);
  };
  const o = new THREE.Mesh(g, m);
  o.receiveShadow = true; o.frustumCulled = false; o.raycast = () => {};
  return o;
}

/* ---------- o que fica na beira ---------- */
interface Pe { s: number; x: number; t: number; g: number; y?: number; z?: number }
const primeira = (o: THREE.Object3D): { g: THREE.BufferGeometry; m: THREE.Material; base: THREE.Matrix4 } => { o.updateMatrixWorld(true); let r: THREE.Mesh | null = null; o.traverse((q) => { if (!r && (q as THREE.Mesh).isMesh) r = q as THREE.Mesh; }); const k = r! as THREE.Mesh; return { g: k.geometry, m: k.material as THREE.Material, base: k.matrixWorld.clone() }; };
const mz = new THREE.Matrix4(), ob = new THREE.Object3D();
/** Muitas peças iguais num desenho só; as de longe usam o modelo simples. */
class Mata {
  readonly malhas: THREE.InstancedMesh[] = [];
  private readonly base: THREE.Matrix4[] = [];
  constructor(private readonly pes: Pe[], private readonly volta: number, private readonly divisa: number, perto: THREE.Object3D, longe?: THREE.Object3D, sombra = true) {
    for (const o of longe ? [perto, longe] : [perto]) {
      const { g, m, base } = primeira(o);
      const i = new THREE.InstancedMesh(g, m, pes.length);
      i.frustumCulled = false; i.receiveShadow = true; i.castShadow = sombra && !this.malhas.length; i.raycast = () => {};
      this.malhas.push(i); this.base.push(base);
    }
  }
  passo(p: Pista): void {
    let [a, b] = [0, 0];
    for (const q of this.pes) {
      const d = p.volta(q.s, this.volta);
      if (d > p.longe || (this.malhas.length < 2 && d > this.divisa) || p.livre(d, q.x)) continue;
      p.poe(ob, d, q.x, q.y ?? 0, q.g);
      if (q.z) ob.rotation.z = q.z;
      ob.scale.setScalar(q.t * p.nasce(d)); ob.updateMatrix();
      const k = this.malhas.length > 1 && d > this.divisa ? 1 : 0;
      this.malhas[k].setMatrixAt(k ? b++ : a++, mz.multiplyMatrices(ob.matrix, this.base[k]));
    }
    this.malhas.forEach((m, k) => { m.count = k ? b : a; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; });
  }
}
interface Peca { o: THREE.Object3D; t: number; s: number; x: number; y: number; g: number; boia?: number }

/** Casinha de brinquedo; à noite, com a luz acesa. */
function casinha(parede: number, teto: number, acesa: boolean): THREE.Group {
  const o = new Obra();
  o.em(0, 0, 0, () => {
    o.cor(parede, 0.9).cubo(1.7, 1.15, 1.3, 0, 0, 0, 0, 0, 0, 0.05);
    o.cor(teto, 0.85, 'palha').geo(new THREE.CylinderGeometry(1, 1, 1.62, 3, 1).scale(0.95, 1, 0.62).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, 1.43, 0));
    o.cor(0x7a4a2c, 0.8, 'madeira').cubo(0.42, 0.72, 0.06, 0, 0, 0.66, 0, 0, 0, 0.03).cor(0xffd45a, 0.3).bola(0.03, 0.13, 0.36, 0.71);
    o.cor(0xb8604a, 0.9, 'pedra').cubo(0.24, 0.6, 0.24, 0.5, 1.55, -0.2, 0, 0, 0, 0.03);
  }, 0, 1, 0, 0, 0.4);
  for (const l of [-1, 1]) {
    o.cor(0xfff4e2, 0.8).cubo(0.4, 0.44, 0.05, 0.52 * l, 0.4, 0.65, 0, 0, 0, 0.03);
    if (acesa) o.cor(0xffc268, 0.5, 'liso', 1.1).cubo(0.31, 0.35, 0.05, 0.52 * l, 0.445, 0.665, 0, 0, 0, 0.02).halo(0.52 * l, 0.62, 0.72, 0xffb050, 1.1, 0, 0.35);
    else o.cor(0x8fd0ee, 0.25).cubo(0.31, 0.35, 0.05, 0.52 * l, 0.445, 0.665, 0, 0, 0, 0.02);
    o.cor(0xfff4e2, 0.8).cubo(0.03, 0.35, 0.05, 0.52 * l, 0.445, 0.68, 0, 0, 0, 0.005).cubo(0.31, 0.03, 0.05, 0.52 * l, 0.6, 0.68, 0, 0, 0, 0.005);
    // atrás também tem janela: na largada a câmera olha para trás
    o.cubo(0.4, 0.44, 0.05, 0.42 * l, 0.4, -0.65, 0, 0, 0, 0.03).cor(acesa ? 0xffc268 : 0x8fd0ee, 0.4, 'liso', acesa ? 1.1 : 0).cubo(0.31, 0.35, 0.05, 0.42 * l, 0.445, -0.665, 0, 0, 0, 0.02);
  }
  return o.fecha();
}
const faz = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** Bandeirinha de corrida num mastro. */
const mastro = (cor: number): THREE.Group => faz((o) => {
  o.cor(0xfff4e2, 0.7).tubo(0.022, 0.028, 1.15, 0, 0, 0, 0, 0, 0, 8).cor(0xffc83d, 0.35).bola(0.05, 0, 1.17, 0, 1, 1, 1, 0, 0, 0, 10);
  o.cor(cor, 0.85, 'pano', 0, 0, 0.6).forma(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, -0.17), new THREE.Vector2(0, -0.34)]), 0.012, 0.03, 1.12, 0, 0, 0, 0, 1, 0.006);
});
const poste = (): THREE.Group => faz((o) => {
  o.cor(0x3d4468, 0.6).tubo(0.04, 0.055, 1.62, 0, 0, 0, 0, 0, 0, 10).tubo(0.09, 0.12, 0.12, 0, 0, 0, 0, 0, 0, 12).tubo(0.13, 0.06, 0.07, 0, 1.6, 0, 0, 0, 0, 12);
  o.cor(0xffd58a, 0.4, 'liso', 1.15).bola(0.15, 0, 1.8, 0, 1, 1.08, 1, 0, 0, 0, 14).cor(0x3d4468, 0.6).tubo(0.02, 0.13, 0.1, 0, 1.93, 0, 0, 0, 0, 12);
});
/** Arco de luzinhas por cima da pista. */
const arco = (cores: number[]): THREE.Group => faz((o) => {
  for (const l of [-1, 1]) o.cor(0x3d4468, 0.6).tubo(0.05, 0.07, 3, 3.1 * l, 0, 0, 0, 0, 0, 10).cor(0xffc83d, 0.35, 'liso', 0.3).bola(0.1, 3.1 * l, 3.05, 0, 1, 1, 1, 0, 0, 0, 12);
  pisca(o, [[-3.1, 3, 0], [0, 3.25, 0], [3.1, 3, 0]], 0.3, economia.leve ? 14 : 20, cores, 0.13, 0x2f3860, 0.8);
});
/** Prédio de Glasgow: três andares de pedra, janelas salientes acesas e chaminés; um deles é o moderno do rio, de telhado azul. */
function predioDeGlasgow(k: number): THREE.Group {
  return faz((o) => {
    const pedra = [0xa8655c, 0xc6a488, 0x6a6c9e, 0xb87a62][k], claro = [0xc98a7c, 0xe0c6aa, 0x8c8fc4, 0xd69c80][k], luz = [0xffcf7a, 0xffbd5c, 0xffe3a6], W = 5.3, acesa = (i: number) => (i * 7 + k * 3) % 5 !== 0;
    const vidro = (x: number, y: number, z: number, w: number, h: number, i: number) => { o.cor(claro, 0.85).cubo(w + 0.1, h + 0.1, 0.05, x, y - 0.05, z); if (acesa(i)) o.cor(luz[i % 3], 0.5, 'liso', 0.95).cubo(w, h, 0.05, x, y, z + 0.015); else o.cor(0x343a78, 0.2, 'liso', 0.12).cubo(w, h, 0.05, x, y, z + 0.015); o.cor(claro, 0.8).cubo(0.035, h, 0.05, x, y, z + 0.03).cubo(w, 0.035, 0.05, x, y + h / 2, z + 0.03); };
    if (k === 2) {
      // o comprido de vidro, com o telhado azul da beira do rio
      o.cor(pedra, 0.7).cubo(W, 3.3, 1.8, 0, 0, 0).cor(0x4a7fe0, 0.45, 'liso', 0.22).cubo(W + 0.3, 0.2, 2.2, 0, 3.3, 0.05, 0.06, 0, 0, 0.04);
      for (let a = 0; a < 3; a++) for (let i = 0; i < 6; i++) vidro(-2.2 + i * 0.88, 0.25 + a * 1.02, 0.9, 0.6, 0.74, a * 6 + i);
      for (let i = 0; i < 7; i++) o.cor(claro, 0.7).cubo(0.09, 3.3, 0.12, -2.62 + i * 0.873, 0, 0.94);
      return;
    }
    o.cor(pedra, 0.95, 'pedra').cubo(W, 3.7, 1.8, 0, 0, 0).cor(claro, 0.85).cubo(W + 0.06, 0.14, 1.96, 0, 3.66, 0, 0, 0, 0, 0.03).cubo(W + 0.04, 0.09, 1.9, 0, 1.18, 0, 0, 0, 0, 0.02);
    // telhado de ardósia e chaminés com os potinhos
    o.cor(0x4a4a78, 0.9).cubo(W - 0.1, 0.36, 1.5, 0, 3.8, -0.1, -0.1, 0, 0, 0.04); for (const x of [-1.9, 1.9]) { o.cor(pedra, 0.95).cubo(0.8, 0.6, 0.4, x, 3.95, -0.2, 0, 0, 0, 0.02); for (const q of [-0.24, 0, 0.24]) o.cor(0xc98a6a, 0.9).tubo(0.06, 0.075, 0.2, x + q, 4.55, -0.2, 0, 0, 0, 8); }
    // janelas salientes dos dois lados e as do meio
    for (const x of [-1.6, 1.6]) { o.cor(pedra, 0.95, 'pedra').cubo(1.2, 2.4, 0.34, x, 1.22, 1.02, 0, 0, 0, 0.03).cor(claro, 0.85).cubo(1.28, 0.1, 0.42, x, 3.58, 1.02, 0, 0, 0, 0.02); for (const a of [0, 1]) for (const q of [-0.28, 0.28]) vidro(x + q, 1.42 + a * 1.16, 1.19, 0.4, 0.74, a * 4 + (x > 0 ? 9 : 2) + (q > 0 ? 1 : 0)); }
    for (const a of [0, 1]) vidro(0, 1.42 + a * 1.16, 0.9, 0.56, 0.78, a + 5);
    // no térreo: a porta e, em dois deles, a lojinha acesa com toldo xadrez
    if (k === 1 || k === 3) {
      vidro(-1.3, 0.24, 0.92, 1.7, 0.72, 1); vidro(1.3, 0.24, 0.92, 1.7, 0.72, 2);
      for (const x of [-1.3, 1.3]) for (let i = 0; i < 6; i++) o.cor(i % 2 ? 0xf3ead8 : [0, 0x2f7a5c, 0, 0xb8404e][k], 0.85, 'pano').cubo(0.32, 0.04, 0.5, x - 0.8 + i * 0.32, 1.02, 1.14, 0.42, 0, 0, 0.01);
    } else for (const x of [-1.6, 1.6]) for (const q of [-0.3, 0.3]) vidro(x + q, 0.28, 0.92, 0.42, 0.66, x > 0 ? 3 : 7);
    o.cor([0x2f5a8a, 0x7a3040, 0, 0x2f6a4a][k], 0.6).cubo(0.52, 0.94, 0.08, 0, 0, 0.92, 0, 0, 0, 0.02).cor(0xffd45a, 0.3).bola(0.035, 0.16, 0.46, 0.98, 1, 1, 1, 0, 0, 0, 8).cor(0xffe3a6, 0.4, 'liso', 1).bola(0.075, 0, 1.06, 0.98, 1, 1, 1, 0, 0, 0, 10);
  });
}
/** A cabine telefônica vermelha. */
const cabine = (): THREE.Group => faz((o) => {
  const V = 0xd63a3a; o.cor(V, 0.45).cubo(0.52, 0.09, 0.52, 0, 0, 0, 0, 0, 0, 0.02).cubo(0.52, 0.2, 0.52, 0, 1.2, 0, 0, 0, 0, 0.03).cubo(0.44, 0.08, 0.44, 0, 1.4, 0, 0, 0, 0, 0.04);
  for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) o.cubo(0.07, 1.15, 0.07, x, 0.07, z, 0, 0, 0, 0.01);
  o.cor(0xffeec2, 0.4, 'liso', 0.7).cubo(0.4, 1.1, 0.4, 0, 0.09, 0).cor(0xfff6e2, 0.5, 'liso', 0.5).cubo(0.38, 0.09, 0.02, 0, 1.25, 0.262).cubo(0.02, 0.09, 0.38, 0.262, 1.25, 0);
  o.cor(V, 0.45); for (const y of [0.32, 0.56, 0.8, 1.02]) o.cubo(0.44, 0.025, 0.02, 0, y, 0.21).cubo(0.02, 0.025, 0.44, 0.21, y, 0).cubo(0.02, 0.025, 0.44, -0.21, y, 0); for (const q of [-0.08, 0.08]) o.cubo(0.02, 1.1, 0.02, q, 0.09, 0.21).cubo(0.02, 1.1, 0.02, 0.21, 0.09, q);
});
function semeia(n: number, volta: number, sorte: () => number, de: number, ate: number, t: [number, number], lado = 0): Pe[] {
  return Array.from({ length: n }, (_, i) => ({ s: ((i + sorte() * 0.7) / n) * volta, x: (lado || (i % 2 ? 1 : -1)) * (de + sorte() * (ate - de)), t: t[0] + sorte() * (t[1] - t[0]), g: sorte() * 6.28 }));
}

/** Uma casinha de janela acesa, em escala de cidade grande: o fundo de Glasgow, com a ponte em arco sobre o rio. */
function glasgowLonge(sorte: () => number, partes: THREE.BufferGeometry[], pinta: (geo: THREE.BufferGeometry, cor: number, some: number, claro?: number) => THREE.BufferGeometry): void {
  const chapa = (g: THREE.BufferGeometry, cor: number, forca = 1): void => { const k = new THREE.Color(cor).multiplyScalar(forca), l = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < l.length; i += 3) k.toArray(l, i); g.setAttribute('color', new THREE.BufferAttribute(l, 3)); g.deleteAttribute('uv'); partes.push(g.index ? g : g); };
  const janela = [0xffcf7a, 0xffb455, 0xffe6b0, 0xffa24a, 0xcfe0ff];
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + (sorte() - 0.5) * 0.05, D = 57 + sorte() * 5, w = 4 + sorte() * 4.4, h = 3 + sorte() * sorte() * 11 * (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36 ? 0.5 : 1), onde = (x: number, y: number, z: number, g: THREE.BufferGeometry) => g.translate(x, y, z).rotateY(-a).translate(Math.sin(a) * D, -1.2, -Math.cos(a) * D);
    partes.push(pinta(onde(0, h / 2, 0, new THREE.BoxGeometry(w, h, 2.4)), [0x2b2f6e, 0x373a7c, 0x413a78, 0x2a2c60][i % 4], 2.4, 0.2));
    const nx = Math.floor(w / 0.72), ny = Math.floor((h - 1.4) / 0.95);
    for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) if (sorte() < 0.44) chapa(onde((x - (nx - 1) / 2) * 0.72, 1.7 + y * 0.95, 1.24, new THREE.PlaneGeometry(0.34, 0.46)), janela[Math.floor(sorte() * 5)], 0.75 + sorte() * 0.3);
  }
  // a Clyde Arc: um arco branco aceso de roxo que cruza o rio na diagonal, com os cabos e o tabuleiro cheio de luzes
  const A = 0.10, L = 29, H = 14.5, R = 52, pe = (k: number): THREE.Vector3 => v3((k - 0.5) * L, 0, (k - 0.5) * -7), topo = (k: number): THREE.Vector3 => v3((0.06 + k * 0.88 - 0.5) * L, 0.3 + Math.sin(Math.PI * k) ** 0.82 * H, (0.94 - k * 0.88 - 0.44) * 11);
  const leva = (g: THREE.BufferGeometry) => g.rotateY(-A).translate(Math.sin(A) * R, 0.9, -Math.cos(A) * R), tubo = (l: THREE.Vector3[], r: number, n: number) => leva(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), n, r, 7));
  const pts = Array.from({ length: 25 }, (_, i) => topo(i / 24));
  chapa(tubo(pts, 0.62, 48), 0xa45cff, 0.9); chapa(tubo(pts.map((p) => p.clone().add(v3(0, 0.12, 0.42))), 0.34, 48), 0xf6e6ff, 1.05);
  for (let i = 1; i < 14; i++) { const k = i / 14, q = topo(k), b = pe(THREE.MathUtils.clamp(k + (i % 2 ? 0.05 : -0.05), 0.04, 0.96)).add(v3(0, 0.5, 0)); chapa(tubo([q, q.clone().lerp(b, 0.5), b], 0.055, 2), 0xd9b8ff, 0.8); }
  partes.push(pinta(leva(new THREE.BoxGeometry(L * 1.5, 0.7, 1.8).rotateY(0.235).translate(0, 0.2, 0)), 0x4a4688, 0.1, 0.15));
  for (let i = 0; i < 34; i++) { const q = pe(i / 33 * 1.44 - 0.22); chapa(leva(new THREE.SphereGeometry(0.2, 6, 5).translate(q.x, 0.95, q.z + 1.1)), 0xffcf7a, 1.05); }
  // o guindaste grande do porto
  const G = -0.62, gu = (g: THREE.BufferGeometry) => g.rotateY(-G).translate(Math.sin(G) * 55, 0, -Math.cos(G) * 55);
  partes.push(pinta(gu(new THREE.BoxGeometry(1.7, 11, 1.7).translate(0, 5.5, 0)), 0x4b4a8c, 1, 0.2), pinta(gu(new THREE.BoxGeometry(14, 1.1, 1.5).translate(2.4, 11.4, 0)), 0x55529a, 0.1, 0.2)); chapa(gu(new THREE.SphereGeometry(0.28, 8, 6).translate(9.2, 12.4, 0)), 0xff6a5a, 1);
}
/** O fundo: morros, nuvens, lua, ilha. Fica longe e só gira com as curvas. */
function fundo(lugar: Lugar, sorte: () => number): THREE.Group {
  const g = new THREE.Group(), t = TINTAS[lugar], base = new THREE.Color(t.ceu[1]), c = new THREE.Color(), luz = v3(0.45, 0.75, 0.5).normalize(), q = v3();
  const pinta = (geo: THREE.BufferGeometry, cor: number, some: number, claro = 0.3) => {
    const [p, n] = [geo.attributes.position, geo.attributes.normal], l = new Float32Array(p.count * 3), k = new THREE.Color(cor);
    // embaixo a cor se perde na neblina do chão
    for (let i = 0; i < p.count; i++) { c.copy(k).multiplyScalar(1 - claro + claro * 1.7 * Math.max(0, q.fromBufferAttribute(n, i).dot(luz))); c.lerp(base, 0.38 + 0.62 * (1 - THREE.MathUtils.smoothstep(p.getY(i), 0, some))); c.toArray(l, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(l, 3)); geo.deleteAttribute('uv');
    return geo;
  };
  const partes: THREE.BufferGeometry[] = [];
  if (lugar === 'glasgow') glasgowLonge(sorte, partes, pinta);
  const n = lugar === 'praia' ? 11 : lugar === 'glasgow' ? 0 : 21;
  for (let i = 0; i < n; i++) {
    const a = lugar === 'praia' ? 0 - i * 0.3 - 0.4 : (i / n) * Math.PI * 2, D = 58 + sorte() * 4, r = 11 + sorte() * 8, h = (lugar === 'praia' ? 3 : 4.4) + sorte() * 3.6;
    partes.push(pinta(new THREE.SphereGeometry(1, 20, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, h, r * 0.4).rotateY(-a).translate(Math.sin(a) * D, -1.2, -Math.cos(a) * D), t.morro[i % 3], 4.2));
  }
  if (lugar === 'praia') for (const [a, r, h] of [[0.75, 6, 3.4], [0.88, 4, 2.2]]) partes.push(pinta(new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(r, h, r * 0.4).rotateY(-a).translate(Math.sin(a) * 60, -0.8, -Math.cos(a) * 60), 0x6fae8a, 1.6));
  if (!NOITE.has(lugar)) for (const [a, y, r] of [[-0.62, 17, 1.7], [-0.2, 22, 2.2], [0.24, 18, 1.8], [0.66, 23, 2.4], [1.2, 18, 2], [-1.15, 21, 2.2]])
    for (const [x, b, k] of [[0, 0, 1], [1.05, -0.12, 0.78], [-1.1, -0.15, 0.72], [0.5, 0.45, 0.72], [-0.45, 0.38, 0.66], [1.85, -0.3, 0.45], [-1.85, -0.32, 0.42]]) {
      const e = new THREE.SphereGeometry(k, 10, 7).translate(x, b, 0).scale(r, r * 0.62, r * 0.7).rotateY(-a).translate(Math.sin(a) * 60, y, -Math.cos(a) * 60), w = new Float32Array(e.attributes.position.count * 3);
      for (let i = 0; i < w.length; i += 3) { c.set(0xffffff).lerp(base, 0.55 * (0.5 - 0.5 * e.attributes.normal.getY(i / 3))); c.toArray(w, i); }
      e.setAttribute('color', new THREE.BufferAttribute(w, 3)); e.deleteAttribute('uv'); partes.push(e);
    }
  else {
    const e = new THREE.SphereGeometry(lugar === 'glasgow' ? 2.1 : 3, 26, 18).translate(-15, 27, -56), w = new Float32Array(e.attributes.position.count * 3);
    for (let i = 0; i < w.length; i += 3) { const k = i / 3; c.set(0xfff2cc).multiplyScalar(0.93 + 0.07 * Math.sin(e.attributes.position.getX(k) * 2.1 + e.attributes.position.getY(k) * 1.7)); c.toArray(w, i); }
    e.setAttribute('color', new THREE.BufferAttribute(w, 3)); e.deleteAttribute('uv'); partes.push(e);
  }
  const m = new THREE.Mesh(mergeGeometries(partes), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }));
  partes.forEach((e) => e.dispose());
  m.frustumCulled = false; m.raycast = () => {};
  g.add(m);
  return g;
}
/** Clarões macios das lâmpadas, todos num desenho só. */
function clarao(n: number): THREE.Points {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uH: { value: 800 } },
    vertexShader: 'uniform float uH; varying float vA; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(300., 1.7 * uH * projectionMatrix[1][1] / gl_Position.w); vA = smoothstep(46., 16., -m.z); }',
    fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .74, .42, pow(max(0., 1. - d), 2.3) * .5 * vA);\n#include <colorspace_fragment>\n }' });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = 60; p.raycast = () => {};
  p.onBeforeRender = (r) => { m.uniforms.uH.value = r.domElement.height; };
  return p;
}

/** Solta também a pintura das plaquinhas, que é feita na hora. */
export function soltaPlacas(o: THREE.Object3D): void { o.traverse((q) => { const m = (q as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.map && (m.map as THREE.CanvasTexture).isCanvasTexture) { m.map.dispose(); m.dispose(); } }); }

export class Pista {
  readonly grupo = new THREE.Group();
  readonly rumo: Rumo;
  readonly longe = economia.leve ? 40 : 50;
  /** Quanto a câmera acompanha ela para o lado. */
  cam = 0;
  private readonly u = { uS: { value: 0 }, uCam: { value: 0 }, uFim: { value: 0 }, uFarol: { value: new THREE.Vector2() } };
  private readonly ceu = new Ceu();
  private readonly atras: THREE.Group;
  private readonly matas: Mata[] = [];
  private readonly pecas: Peca[] = [];
  private readonly feitas: THREE.Object3D[] = [];
  private readonly luzes: THREE.Points | null = null;
  private readonly VOLTA = economia.leve ? 54 : 64;

  constructor(readonly lugar: Lugar, readonly fim: number, sorte: () => number, curvas: number) {
    this.rumo = new Rumo(sorte, curvas);
    this.u.uFim.value = fim;
    const t = TINTAS[lugar];
    this.ceu.pinta({ topo: t.ceu[0], base: t.ceu[1], estrelas: t.estrelas, sol: 0, forca: 1, ar: 0, arForca: 1 });
    this.atras = fundo(lugar, sorte);
    const chao = piso(this.rumo, this.u, lugar);
    this.feitas.push(chao, this.atras, this.ceu.malha);
    this.grupo.add(this.ceu.malha, this.atras, chao);
    if (lugar === 'campo') this.campo(sorte); else if (lugar === 'praia') this.praia(sorte); else { if (lugar === 'glasgow') this.glasgow(sorte); else this.noite(sorte); this.luzes = clarao(16); this.grupo.add(this.luzes); this.feitas.push(this.luzes); }
    this.passo(0, 0);
  }
  /** Cor da neblina e de onde até onde ela vai. */
  nevoa(): THREE.Fog { const { ceu, nevoa: [a, b] } = TINTAS[this.lugar]; return new THREE.Fog(ceu[1], a, economia.leve ? b - 10 : b); }

  private mata(pes: Pe[], perto: THREE.Object3D, longe?: THREE.Object3D, divisa = 15, sombra = true): void { const m = new Mata(pes, this.VOLTA, divisa, perto, longe, sombra); this.matas.push(m); this.grupo.add(...m.malhas); }
  /** Peça feita aqui, usada muitas vezes. */
  private feita(o: THREE.Object3D): THREE.Object3D { this.feitas.push(o); return o; }
  private peca(o: THREE.Object3D, s: number, x: number, g = 0, y = 0, boia?: number): void { this.feitas.push(o); o.traverse((q) => { q.raycast = () => {}; if (economia.leve) q.castShadow = false; }); this.grupo.add(o); this.pecas.push({ o, t: o.scale.x, s, x, y, g, boia }); }
  private arvores(nomes: string[], n: number, sorte: () => number, t: [number, number], de: number, ate: number, lado = 0): void { const todas = semeia(n, this.VOLTA, sorte, de, ate, t, lado); nomes.forEach((q, i) => this.mata(todas.filter((_, k) => k % nomes.length === i), modelo(`n_${q}`), modelo(`n_${q}_far`), economia.leve ? 6 : 16)); }
  private campo(sorte: () => number): void {
    const { leve } = economia;
    this.arvores(['tree_a', 'pine_a', 'tree_c'], leve ? 15 : 24, sorte, [0.6, 0.85], 4.6, 8);
    this.mata(semeia(8, this.VOLTA, sorte, 3.6, 4.6, [0.36, 0.5]), modelo('n_bush_a'), undefined, 26);
    this.mata(semeia(leve ? 8 : 16, this.VOLTA, sorte, 3.3, 4.6, [0.2, 0.26]), modelo('n_flower_a'), undefined, 16, false);
    if (!leve) this.mata(semeia(12, this.VOLTA, sorte, 3.3, 5, [0.2, 0.26]), modelo('n_flower_b'), undefined, 16, false);
    this.mata(Array.from({ length: 8 }, (_, i) => ({ s: i * (this.VOLTA / 8), x: (i % 2 ? 1 : -1) * (MEIA + 0.62), t: 1, g: 0 })), this.feita(mastro(0xe2675a)), undefined, 60, !leve);
    this.mata(Array.from({ length: 8 }, (_, i) => ({ s: (i + 0.5) * (this.VOLTA / 8), x: (i % 2 ? 1 : -1) * (MEIA + 0.62), t: 1, g: 0 })), this.feita(mastro(0x4aa3dd)), undefined, 60, !leve);
    // um trecho de cerca de cada lado
    const cerca = faz((o) => { o.cor(0xfff7e8, 0.8, 'madeira'); for (const y of [0.24, 0.5]) o.cubo(0.045, 0.085, 1.24, 0, y, 0, 0, 0, 0, 0.015); for (const z of [-0.4, 0, 0.4]) o.cubo(0.05, 0.74, 0.14, 0.03, 0, z, 0, 0, 0, 0.02); });
    this.mata(Array.from({ length: 16 }, (_, i) => ({ s: 14 + (i % 8) * 1.2 + (i > 7 ? this.VOLTA / 2 : 0), x: i > 7 ? 3.6 : -3.6, t: 1, g: i > 7 ? Math.PI : 0 })), this.feita(cerca));
    this.predio(mercadoFora(), 5, 6.4); this.predio(igrejaFora(), this.VOLTA * 0.38, -6.5); this.predio(escolaFora(), this.VOLTA * 0.72, 6.6);
    for (const [p, t, s, x] of [[0xf6d38a, 0xc65b45, 0.2, -6.2], [0x9fd0e8, 0x5b6fb0, 0.55, 6.3], [0xf3b7a4, 0x7a5a8a, 0.86, -6.4]]) this.predio(casinha(p, t, false), this.VOLTA * s, x, 1.25);
  }
  private praia(sorte: () => number): void {
    const { leve } = economia;
    const palma = (det: number) => this.feita(faz((o) => { o.poupa = 0.62; coqueiro(o, 0, 0, 3.4, 0, 0.16, 0, det); }));
    this.mata(semeia(leve ? 8 : 12, this.VOLTA, sorte, 3.9, 6.4, [0.82, 1.1]), palma(0.5), palma(0.25), leve ? 9 : 16);
    this.arvores(['tree_c'], leve ? 7 : 10, sorte, [0.7, 0.95], 9, 15, -1);
    this.mata(semeia(8, this.VOLTA, sorte, 3.5, 7, [0.34, 0.5], -1), modelo('n_bush_b'), undefined, 28);
    this.mata(semeia(8, this.VOLTA, sorte, 3.5, 5, [0.3, 0.42]), modelo('n_rock_a'), undefined, 22, false);
    this.mata(Array.from({ length: 8 }, (_, i) => ({ s: i * (this.VOLTA / 8), x: (i % 2 ? 1 : -1) * (MEIA + 0.62), t: 1, g: 0 })), this.feita(mastro(0x3fa8a8)), undefined, 60, !leve);
    this.mata(Array.from({ length: 8 }, (_, i) => ({ s: (i + 0.5) * (this.VOLTA / 8), x: (i % 2 ? 1 : -1) * (MEIA + 0.62), t: 1, g: 0 })), this.feita(mastro(0xf08a5c)), undefined, 60, !leve);
    for (const [s, x, a, b] of [[0.06, 5.6, 0xe5735f, 0xfff4e2], [0.34, 5.9, 0x3fa8a8, 0xfff4e2], [0.66, 5.5, 0xeaa93c, 0xfff4e2], [0.5, -5.4, 0x8a7fd0, 0xfff4e2]]) this.peca(faz((o) => { guardaSol(o, 0, 0, 0.95, 0.16, a, b); toalha(o, 0.75, 0.2, 0.3, 0.9, b === 0xfff4e2 ? a : b); }), this.VOLTA * s, x);
    this.peca(faz((o) => quiosque(o, 0, 0, 1.05)), this.VOLTA * 0.2, -6, 0.75);
    this.peca(faz((o) => { prancha(o, 0, 0, 1, 0.3); prancha(o, 0.5, 0.1, 0.9, 0.5, -0.08, 0x3fa8a8, 0xfff4e2); }), this.VOLTA * 0.8, 4.7, 0);
    this.peca(faz((o) => { torre(o, 0.9); }), this.VOLTA * 0.45, 4.3);
    this.peca(faz((o) => barquinho(o)), this.VOLTA * 0.27, 13.5, 0.7, 0.05, 1); this.peca(faz((o) => barquinho(o)), this.VOLTA * 0.77, 17, -0.6, 0.05, 2.2);
    this.peca(faz((o) => boia(o)), this.VOLTA * 0.55, 10.4, 0, 0.12, 0.5);
    for (const [p, t, s, x] of [[0xfff0d2, 0x3f9aa8, 0.4, -8], [0xf7c9b0, 0xd8674e, 0.93, -7.6]]) this.predio(casinha(p, t, false), this.VOLTA * s, x, 1.3);
  }
  private noite(sorte: () => number): void {
    const { leve } = economia;
    this.arvores(['pine_a', 'tree_c'], leve ? 12 : 18, sorte, [0.65, 0.95], 4.8, 8.5);
    this.mata(semeia(8, this.VOLTA, sorte, 3.7, 4.7, [0.36, 0.5]), modelo('n_bush_a'), undefined, 24);
    // os postes seguem a pista de verdade, de nove em nove metros
    const p = this.feita(poste()), n = Math.ceil(60 / POSTE);
    const m = new Mata(Array.from({ length: n * 2 }, (_, i) => ({ s: (i >> 1) * POSTE, x: (i % 2 ? 1 : -1) * 2.9, t: 1, g: 0 })), n * POSTE, 60, p);
    this.matas.push(m); this.grupo.add(...m.malhas);
    this.peca(arco([0xffd45a, 0xff8fa0, 0x8fd0ff, 0x9be08a]), this.VOLTA * 0.2, 0); this.peca(arco([0xffc46a, 0xffe6a8]), this.VOLTA * 0.7, 0);
    for (const [q, t, s, x] of [[0xe0b98a, 0x9a4a52, 0.08, -6], [0x8fa8d8, 0x4d4a8a, 0.36, 6.1], [0xd89a9a, 0x5a4a7a, 0.58, -6.2], [0xb0c89a, 0x7a4a5a, 0.86, 6]]) this.predio(casinha(q, t, true), this.VOLTA * s, x, 1.3);
    this.predio(igrejaFora(), this.VOLTA * 0.46, -7.2);
  }
  private glasgow(sorte: () => number): void {
    const { leve } = economia, V = this.VOLTA;
    // a rua: uma parede de prédios de pedra com as janelas acesas, cada um de um jeito
    const n = Math.round(V / 5.4), jeitos = [0, 1, 2, 3].map((k) => this.feita(predioDeGlasgow(k)));
    jeitos.forEach((o, k) => this.mata(Array.from({ length: Math.ceil((n - k) / 4) }, (_, i) => ({ s: ((k + i * 4) / n) * V, x: -7.35, t: 1, g: Math.PI / 2 })), o, undefined, 70, false));
    // a grade do cais, as cabines vermelhas e os canteiros
    this.mata(Array.from({ length: 32 }, (_, i) => ({ s: (i / 32) * V, x: 4.5, t: 1, g: 0 })), this.feita(faz((o) => { o.cor(0x2f3260, 0.5).tubo(0.028, 0.034, 0.62, 0, 0, 0, 0, 0, 0, 8).cor(0xffd45a, 0.35, 'liso', 0.25).bola(0.045, 0, 0.65, 0, 1, 1, 1, 0, 0, 0, 8).cor(0x3a3e74, 0.5); for (const y of [0.24, 0.5]) o.cubo(0.03, 0.035, V / 32 + 0.05, 0, y, 0, 0, 0, 0, 0.01); })), undefined, 34, false);
    this.mata([0.14, 0.62].map((s) => ({ s: s * V, x: -3.75, t: 1, g: 0.5 })), this.feita(cabine()), undefined, 60, !leve);
    this.mata(semeia(leve ? 5 : 8, V, sorte, 3.5, 3.9, [0.3, 0.4], -1), modelo('n_bush_a'), undefined, 26, false);
    const p = this.feita(poste()), m = new Mata(Array.from({ length: Math.ceil(60 / POSTE) * 2 }, (_, i) => ({ s: (i >> 1) * POSTE, x: (i % 2 ? 1 : -1) * 2.9, t: 1, g: 0 })), Math.ceil(60 / POSTE) * POSTE, 60, p);
    this.matas.push(m); this.grupo.add(...m.malhas);
    this.peca(arco([0xb48cff, 0xffffff, 0x8fb8ff, 0xffd45a]), V * 0.3, 0); this.peca(arco([0xffc46a, 0xffe6a8, 0xd0a8ff]), V * 0.8, 0);
  }
  /** Casa virada para a pista, um pouquinho de frente para quem vem. */
  private predio(o: THREE.Object3D, s: number, x: number, t = 1.45): void { o.scale.multiplyScalar(t); this.peca(o, s, x, -Math.sign(x) * 0.7); }

  /** Distância até uma coisa que se repete: some atrás dela e volta lá na frente, na neblina. */
  volta(s: number, v: number): number { return ((((s - this.rumo.s + 8) % v) + v) % v) - 8; }
  /** Do lado direito da largada não fica nada: é por ali que a câmera dá a volta. */
  livre(d: number, x: number): boolean { return x > 2.85 && this.rumo.s + d < 11; }
  /** Lá no fim as coisas brotam do chão devagarinho, sem aparecer de repente nem virar vulto na neblina. */
  nasce(d: number): number { return THREE.MathUtils.smoothstep(-d, -this.longe, 8 - this.longe); }
  /** Põe uma coisa na pista: `d` metros à frente dela, `x` para o lado. */
  poe(o: THREE.Object3D, d: number, x: number, y = 0, giro = 0): void {
    const { rumo } = this, a = rumo.gira(d);
    o.position.set(rumo.lado(d) + x - this.cam, rumo.alto(d) + y, -d + clamp(x, -6, 6) * Math.sin(a));
    o.rotation.set(Math.atan(rumo.rampa(d)), giro - a, 0);
  }
  passo(s: number, x: number): void {
    const { rumo, u } = this;
    rumo.vai(s);
    u.uS.value = s; u.uCam.value = this.cam; u.uFarol.value.set(x, 1);
    this.atras.rotation.y = rumo.rumo(); this.ceu.malha.rotation.y = rumo.rumo();
    this.atras.position.y = -rumo.subida() * 52;
    for (const m of this.matas) m.passo(this);
    for (const q of this.pecas) {
      const d = this.volta(q.s, this.VOLTA);
      // arco nenhum por cima da largada nem da chegada
      q.o.visible = d < this.longe && !this.livre(d, q.x) && (q.x !== 0 || (Math.abs(s + d - this.fim) > 9 && s + d > 6));
      if (!q.o.visible) continue;
      this.poe(q.o, d, q.x, q.y, q.g); q.o.scale.setScalar(q.t * this.nasce(d));
      if (q.boia) { q.o.position.y += Math.sin(tempo.value * 1.3 + q.boia * 3) * 0.06; q.o.rotation.z = Math.sin(tempo.value * 1.1 + q.boia) * 0.06; }
    }
    if (this.luzes) {
      const p = this.luzes.geometry.attributes.position as THREE.BufferAttribute;
      let k = 0;
      for (let n = Math.ceil((s - 5) / POSTE); k < 14; n++) for (const l of [-1, 1]) { const d = n * POSTE - s; if (this.livre(d, 2.9 * l)) continue; this.poe(ob, d, 2.9 * l, 1.8); p.setXYZ(k++, ob.position.x, ob.position.y, ob.position.z); }
      this.luzes.geometry.setDrawRange(0, k); p.needsUpdate = true;
    }
  }
  /** O portal da chegada: colunas listradas, faixa quadriculada e bandeirinhas. */
  portal(): THREE.Group {
    const o = new Obra(), L = MEIA + 0.46;
    for (const l of [-1, 1]) {
      for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfff4e2 : 0xe2675a, 0.7).tubo(0.13, 0.13, 0.36, L * l, i * 0.36, 0, 0, 0, 0, 18);
      o.cor(0xffc83d, 0.35, 'liso', 0.1).bola(0.21, L * l, 3.02, 0).cor(0x7c5a3c, 0.9, 'madeira').tubo(0.22, 0.27, 0.13, L * l, 0, 0, 0, 0, 0, 18);
    }
    const n = 22, w = (L * 2) / n;
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) o.cor((i + k) % 2 ? 0xfffaf0 : 0x34374a, 0.8).cubo(w, w, 0.07, (i - (n - 1) / 2) * w, 2.5 + k * w, 0, 0, 0, 0, 0.01);
    for (let i = 0; i < 13; i++) { const u = i / 12 - 0.5; o.cor([0xe2675a, 0xffc83d, 0x59b7f0, 0x6cc65a, 0xb48cf2][i % 5], 0.8, 'pano', 0, 0, 0.5).forma(new THREE.Shape([new THREE.Vector2(-0.15, 0), new THREE.Vector2(0.15, 0), new THREE.Vector2(0, -0.3)]), 0.01, u * 4.7, 2.42 + u * u * 0.3 - 0.08, 0.06, 0, 0, 0, 1, 0.004); }
    for (const x of [-0.95, 0, 0.95]) o.cor(0xffd45a, 0.3, 'liso', 0.25).forma(estrela(5, 0.5), 0.05, x, 3.3, 0, 0, 0, 0, x ? 0.2 : 0.28, 0.012);
    const g = o.fecha();
    placa(g, 'Chegada', 1.8, 0.4, 0, 2.56, 0.06, '#e2574c');
    this.feitas.push(g);
    return g;
  }
  solta(): void {
    for (const m of this.matas) for (const i of m.malhas) { i.removeFromParent(); i.dispose(); }
    for (const o of this.feitas) { soltaPlacas(o); solta3D(o); }
    for (const m of [this.luzes?.material, this.ceu.malha.material]) (m as THREE.Material | undefined)?.dispose();
    this.grupo.clear();
  }
}
