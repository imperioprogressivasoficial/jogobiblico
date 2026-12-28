/** Mundos: o ambiente inteiro muda. Céu, luz, chão, parede, janela, enfeites, o que flutua e quem passa. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import './mundos.css';
import type { Lugar } from '../cenarios';
import { ar, type Vao, type Voa } from '../festas/ar';
import type { Luz } from '../festas/ceu';
import { Nublado } from '../festas/clima';
import { Obra, solta3D, tempo } from '../festas/obra';
import { ave, peca, Passante, type Peca } from '../festas/passantes';
import { arruma, type Conjunto } from '../festas/pecas';
import { ARCO, arcoiris, arca, conjuntoArca } from './arca';
import { conjuntoEspaco, estrelinha, foguete, planeta } from './espaco';
import type { Mundo } from './lista';
import { baleia, conjuntoMar } from './mar';
import { boneco, conjuntoNeve, monte, pinheiro, pinguim } from './neve';

export const LUZ_MUNDO: Record<Mundo, { fora: Luz; casa: Luz }> = {
  arca: { fora: { topo: 0x6fb0d9, base: 0xfbeacf, estrelas: 0, sol: 0xfff0d4, forca: 1, ar: 0xfff4e4, arForca: 1.06 }, casa: { topo: 0, base: 0xdcecf4, estrelas: 0, sol: 0xfff3de, forca: 0.98, ar: 0xf2f7fa, arForca: 1.12 } },
  espaco: { fora: { topo: 0x1e2552, base: 0x6f6aa8, estrelas: 1, sol: 0xdcdcff, forca: 0.74, ar: 0xc0c2ff, arForca: 1.3 }, casa: { topo: 0, base: 0x3d437a, estrelas: 0, sol: 0xe6e2ff, forca: 0.84, ar: 0xcfcfff, arForca: 1.25 } },
  mar: { fora: { topo: 0x2f7fa8, base: 0x9ad6da, estrelas: 0, sol: 0xd9f5fb, forca: 0.84, ar: 0xaee4ec, arForca: 1.25 }, casa: { topo: 0, base: 0x74bccb, estrelas: 0, sol: 0xe2f7fa, forca: 0.88, ar: 0xbfe9ef, arForca: 1.25 } },
  neve: { fora: { topo: 0x88afd8, base: 0xe8eff7, estrelas: 0, sol: 0xfff0e2, forca: 0.9, ar: 0xdfeafa, arForca: 1.12 }, casa: { topo: 0, base: 0xd9e6f2, estrelas: 0, sol: 0xfff2e6, forca: 0.95, ar: 0xe6effa, arForca: 1.15 } },
};
/** Do rodapé para o alto. */
const PAREDE: Record<Mundo, [number, string][]> = {
  arca: [[0, '#f6e7cb'], [0.22, '#e6ecdf'], [0.5, '#b5d9e8'], [1, '#7fb9db']], espaco: [[0, '#6d6aa6'], [0.3, '#4d5190'], [0.62, '#343b74'], [1, '#262c5c']],
  mar: [[0, '#cfe3cf'], [0.16, '#a5d9d6'], [0.5, '#66b3c4'], [1, '#3d89a8']], neve: [[0, '#f7f9fb'], [0.3, '#dfeaf4'], [0.65, '#b9d1e8'], [1, '#92b5d9']],
};
export const TINTA: Record<Mundo, number> = { arca: 0xf3f7f6, espaco: 0xa5a6d8, mar: 0xbfe6ea, neve: 0xeaf2fb };
export function paredeMundo(m: Mundo): THREE.Texture {
  const c = document.createElement('canvas'); [c.width, c.height] = [8, 256];
  const x = c.getContext('2d')!, d = x.createLinearGradient(0, 256, 0, 0); PAREDE[m].forEach(([a, b]) => d.addColorStop(a, b)); x.fillStyle = d; x.fillRect(0, 0, 8, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Cor do chão lá fora; sem cor, a grama fica. */
export const CHAO: Partial<Record<Mundo, number>> = { espaco: 0x9a99ab, mar: 0xd8c79c, neve: 0xe6eef7 };
const CONJ: Record<Mundo, Conjunto> = { arca: conjuntoArca, espaco: conjuntoEspaco, mar: conjuntoMar, neve: conjuntoNeve };
export const SOM: Record<Mundo, string> = { arca: 'passaro2', espaco: 'estrelas', mar: 'bolhas', neve: 'guizos' };
/** O que ela diz em cada mundo (com `2`, a outra frase). */
export const FALA: Record<Mundo, string> = { arca: 'mundo_arca', espaco: 'mundo_espaco', mar: 'mundo_mar', neve: 'mundo_neve' };
const cs = '#include <colorspace_fragment>';
/** O que é só deste mundo é jogado fora com ele. */
const meu = <T extends THREE.Object3D>(m: T): T => { m.userData.meu = true; return m; };

/** As pecinhas do varal são muitas e pequenas: menos lados nelas. */
const miudo = (c: Conjunto): Conjunto => ({ ...c, varal: (o, ...r) => { const p = o.poupa; o.poupa *= 0.7; c.varal(o, ...r); o.poupa = p; } });

/* ---------- lá longe ---------- */
/** Arco-íris clarinho no céu: some nas pontas. */
export function arcoNoCeu(r: number): THREE.Mesh {
  const c = ARCO.slice().reverse().map((h) => new THREE.Color(h)), m = new THREE.Mesh(new THREE.RingGeometry(r * 0.74, r, 72, 1, 0, Math.PI), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uC: { value: c }, uR: { value: r } },
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; uniform vec3 uC[6]; uniform float uR; void main() { float k = clamp((length(q) / uR - .74) / .26, 0., 1.); vec3 c = uC[0]; for (int i = 1; i < 6; i++) c = mix(c, uC[i], smoothstep(-.11, .11, k - float(i) / 6.));
      float a = smoothstep(0., .1, k) * smoothstep(1., .9, k) * smoothstep(.02, .55, q.y / uR) * .72; gl_FragColor = vec4(mix(c, vec3(1.), .12), a); \n${cs}\n }` }));
  m.renderOrder = -5; m.frustumCulled = false; m.raycast = () => {}; return meu(m);
}
/** Raios de luz descendo pela água, bem de leve. */
function raios(): THREE.Mesh {
  const l = [[-3.4, 1.5, 0.2], [-1.5, 1.0, 0.5], [0.6, 1.8, 0.1], [2.7, 1.2, 0.75], [4.4, 1.5, 0.4]].map(([x, w, f]) => { const g = new THREE.PlaneGeometry(w, 9, 1, 1), p = g.attributes.position, c = new Float32Array(p.count).fill(f); for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) * 2 - 1.6); g.translate(x, 4.6, 0); g.setAttribute('aF', new THREE.BufferAttribute(c, 1)); return g; });
  const m = new THREE.Mesh(mergeGeometries(l), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uT: tempo },
    vertexShader: 'attribute float aF; varying vec2 u; varying float f; uniform float uT; void main() { u = uv; f = .55 + .45 * sin(uT * .45 + aF * 17.); vec3 p = position; p.x += sin(uT * .22 + aF * 9.) * .25 * (1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec2 u; varying float f; void main() { float a = smoothstep(0., .5, u.x) * smoothstep(1., .5, u.x) * smoothstep(.02, .9, u.y); gl_FragColor = vec4(vec3(.78, .95, .95), a * f * .2); \n${cs}\n }` }));
  l.forEach((g) => g.dispose()); m.frustumCulled = false; m.renderOrder = 52; m.raycast = () => {}; return meu(m);
}
/** Peixinhos nadando em bando: um desenho só, e quem nada é a placa de vídeo. `vao` é [meia largura, y de baixo, y do alto, z do fundo, z da frente]. */
function cardume(n: number, vao: Vao, tam: number): THREE.Mesh {
  const cor = (g: THREE.BufferGeometry, f: (x: number) => number[]) => { const p = g.attributes.position, c: number[] = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i))); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.index ? g : g.setIndex(Array.from({ length: p.count }, (_, i) => i)); };
  const claro = [1, 0.95, 0.84], um = [0, 0, 0]; // [0,0,0] = pega a cor de cada peixe
  const corpo = cor(new THREE.SphereGeometry(0.2, 16, 12).scale(1.25, 0.92, 0.5), (x) => (Math.abs(x - 0.05) < 0.03 || Math.abs(x + 0.13) < 0.028 ? claro : um));
  const f = new THREE.Shape(); f.moveTo(0.03, 0); f.quadraticCurveTo(-0.1, 0.2, -0.24, 0.17); f.quadraticCurveTo(-0.17, 0, -0.24, -0.17); f.quadraticCurveTo(-0.1, -0.2, 0.03, 0);
  const rabo = cor(new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 5 }).translate(-0.21, 0, -0.01), () => claro);
  const asa = cor(new THREE.SphereGeometry(0.1, 8, 6).scale(1.2, 0.7, 0.16).rotateZ(-0.35).translate(-0.02, 0.17, 0), () => claro);
  const olho = [1, -1].map((l) => cor(new THREE.SphereGeometry(0.03, 8, 6).translate(0.155, 0.04, 0.076 * l), () => [0.03, 0.02, 0.03]));
  const brilho = [1, -1].map((l) => cor(new THREE.SphereGeometry(0.011, 6, 4).translate(0.165, 0.055, 0.1 * l), () => [1.4, 1.4, 1.4]));
  const partes = [corpo, rabo, asa, ...olho, ...brilho], b = mergeGeometries(partes), g = new THREE.InstancedBufferGeometry(); partes.forEach((p) => p.dispose());
  g.index = b.index; for (const k of ['position', 'normal', 'color']) g.setAttribute(k, b.attributes[k]);
  const cores = [0xe2a183, 0x8fbfd0, 0xdcbb78, 0xc79fb8, 0xa9c79e].map((h) => new THREE.Color(h)), s: number[] = [], c: number[] = [];
  for (let i = 0; i < n; i++) { s.push(Math.random(), (i + Math.random()) / n, Math.random(), Math.random()); cores[i % cores.length].toArray(c, c.length); }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(s), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(c), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexColors: true, uniforms: { uT: tempo, uX: { value: vao[0] }, uY: { value: new THREE.Vector4(vao[1], vao[2], vao[3], vao[4]) }, uE: { value: tam } },
    vertexShader: `attribute vec4 aS; attribute vec3 aC; uniform float uT, uX, uE; uniform vec4 uY; varying vec3 vC; void main() {
      float l = aS.z > .5 ? 1. : -1., v = .22 + .2 * aS.w, e = uE * (.75 + .6 * aS.w), x = mod(aS.x * uX * 2. + l * uT * v, uX * 2.) - uX; vec3 p = position; p.z += sin(p.x * 7. + uT * (5. + 3. * aS.w) + aS.x * 30.) * .045 * smoothstep(.12, -.4, p.x);
      p.x *= l; p.z *= l; vec3 n = normal; n.x *= l; n.z *= l; float some = smoothstep(0., .5, uX - abs(x)); vec3 q = vec3(x, mix(uY.x, uY.y, aS.y) + sin(uT * .6 * (.6 + aS.w) + aS.x * 20.) * .14, mix(uY.z, uY.w, aS.w)) + p * e * some;
      vC = (color.r + color.g + color.b < .01 ? aC : color) * (.7 + .22 * n.y + .24 * max(0., n.z)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
    fragmentShader: `varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.); \n${cs}\n }` }));
  b.dispose(); m.frustumCulled = false; m.raycast = () => {}; return meu(m);
}

/* ---------- a janela dos cômodos ---------- */
const VISTA: Record<Mundo, string> = {
  arca: `c = mix(vec3(.98, .9, .76), vec3(.42, .68, .86), smoothstep(.12, .95, u.y)); { vec2 q = p - vec2(uR * .52, .12); float k = (length(q) / (uR * .52) - .72) / .3; vec3 a = mix(mix(mix(vec3(.62,.56,.76), vec3(.5,.68,.83), smoothstep(.1, .28, k)), mix(vec3(.6,.77,.58), vec3(.92,.81,.55), smoothstep(.45, .62, k)), smoothstep(.28, .45, k)), vec3(.85, .55, .52), smoothstep(.7, .9, k)); c = mix(c, a, .7 * smoothstep(0., .12, k) * smoothstep(1., .86, k) * smoothstep(.0, .3, q.y)); }
    float m = .2 + .05 * sin(p.x * 3.2 + .5); c = mix(vec3(.52, .7, .42), c, smoothstep(m - .01, m + .015, u.y));`,
  espaco: `c = mix(vec3(.36, .33, .6), vec3(.09, .11, .3), smoothstep(0., .8, u.y)); { vec2 g = p * 9., id = floor(g), f = fract(g) - .5; float r = h(id); vec2 o = (vec2(h(id + 3.1), h(id + 8.7)) - .5) * .6; c += step(.62, r) * smoothstep(.13 * fract(r * 9.) + .05, 0., length(f - o)) * (.6 + .4 * sin(uT * (.8 + r) + r * 40.)) * vec3(1., .95, .82); }
    { vec2 q = p - vec2(uR * .7, .62); float d = length(q) / .2; vec3 s = mix(vec3(.89, .72, .56), vec3(.72, .5, .4), smoothstep(-.6, .8, dot(q / .2, vec2(.6, -.7)))) * (.94 + .08 * sin(q.y * 60.)); c = mix(c, s, smoothstep(1.03, .97, d)); vec2 a = mat2(.94, .34, -.34, .94) * q; float e = length(a * vec2(1., 3.6)) / .2; float an = smoothstep(1.32, 1.4, e) * smoothstep(1.85, 1.76, e) * (1. - step(0., a.y) * step(d, 1.)); c = mix(c, vec3(.93, .85, .7), an * .9); }`,
  mar: `c = mix(vec3(.62, .84, .82), vec3(.2, .5, .66), smoothstep(0., 1., u.y)); c += vec3(.16, .2, .18) * smoothstep(.5, 1., sin(p.x * 5. - p.y * 2.2 + uT * .25)) * u.y * .7; { float m = .14 + .03 * sin(p.x * 6.); c = mix(vec3(.86, .78, .6), c, smoothstep(m - .01, m + .015, u.y)); }
    for (int i = 0; i < 2; i++) { float k = float(i); vec2 g = vec2(p.x * (7. + k * 4.), p.y * (4. + k * 2.) - uT * (.32 + k * .1)), id = floor(g), f = fract(g) - .5; float r = h(id + k * 9.); vec2 o = vec2(h(id + 2.) - .5 + .12 * sin(uT + r * 9.), h(id + 5.) - .5) * .5; float d = length((f - o) / vec2(1., (4. + k * 2.) / (7. + k * 4.))) / (.09 + .07 * r); c += step(.55, r) * smoothstep(1., .8, d) * (.08 + .4 * smoothstep(.55, .95, d) + .6 * smoothstep(.35, .1, length((f - o) / (.09 + .07 * r) - vec2(-.35, .3)))) * vec3(.8, .95, 1.); }`,
  neve: `c = mix(vec3(.95, .96, .98), vec3(.58, .74, .9), smoothstep(.15, 1., u.y)); { float m = .3 + .07 * sin(p.x * 2.6 + 1.); c = mix(vec3(.86, .91, .96), c, smoothstep(m - .01, m + .02, u.y)); m = .19 + .04 * sin(p.x * 4.); c = mix(vec3(.97, .98, 1.), c, smoothstep(m - .01, m + .02, u.y)); }
    for (int i = 0; i < 3; i++) { float k = float(i); vec2 g = vec2(p.x * (6. + k * 3.) + sin(uT * .5 + k) * .3, p.y * (6. + k * 3.) + uT * (.5 - k * .1)), id = floor(g), f = fract(g) - .5; float r = h(id + k * 7.); vec2 o = (vec2(h(id + 1.3), h(id + 6.1)) - .5) * .6; c = mix(c, vec3(1.), step(.4, r) * smoothstep(.13 + .06 * r, .03, length(f - o)) * .95); }
    { vec2 q = min(u, 1. - u) * vec2(uR, 1.); float d = min(q.x, q.y) + .02 * sin(p.x * 21.) * sin(p.y * 17.); c = mix(vec3(1.), c, .25 + .75 * smoothstep(.0, .14, d)); }`,
};
function janela(v: THREE.Mesh, m: Mundo, claro: { value: THREE.Color }): THREE.Mesh {
  const { width: w, height: h } = (v.geometry as THREE.PlaneGeometry).parameters;
  const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { uT: tempo, uR: { value: w / h }, uE: claro }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float uT, uR; uniform vec3 uE; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5453); } void main() { vec2 p = vec2(u.x * uR, u.y); vec3 c; ${VISTA[m]} gl_FragColor = vec4(c * uE, 1.); }` }));
  x.position.copy(v.position); x.position.z += 0.008; x.raycast = () => {}; return meu(x);
}

/* ---------- quem passa ---------- */
const PASSA: Record<Exclude<Mundo, 'arca'>, (g: THREE.Group) => Peca> = {
  espaco: (g) => {
    const f = new THREE.Group(); f.add(peca((o) => { o.em(-1.2, 0, 0, () => foguete(o), 0, 1, 0, -Math.PI / 2); })); const fogo = peca((o) => { for (const [r, h, c, l] of [[0.17, 0.75, 0xe9a25e, 0.6], [0.11, 0.52, 0xf6dc98, 0.8]]) o.cor(c, 0.6, 'liso', l).torno([[0.001, 0], [r * 0.7, 0.06], [r, 0.2], [r * 0.5, h * 0.7], [0.001, h]], 0, 0, 0, 16, 1, 0, 0, Math.PI / 2); o.halo(-0.2, 0, 0, 0xffd8a0, 1.4, 0, 0.35); }); fogo.position.x = -1.02; f.add(fogo);
    const s = peca((o) => { for (let i = 0; i < 9; i++) estrelinha(o, -1.7 - i * 0.24, Math.sin(i * 2.1) * (0.1 + i * 0.035), Math.cos(i * 1.7) * 0.1, 0.1 - i * 0.006, i % 2 ? 0xf4ead0 : 0xe4bb69, i); }); g.add(f, s);
    return { l: 2.3, a: 0.62, dur: 9, balanca: 0.05, mexe: (t, c) => { fogo.scale.set(1 + Math.sin(t * 9) * 0.12 + c * 0.3, 1, 1); f.rotation.x = t * 0.5; f.rotation.z = Math.sin(t * 1.3) * 0.05 + c * Math.sin(t * 5) * 0.12; } };
  },
  mar: (g) => { const b = new THREE.Group(); b.add(peca((o) => { o.em(0, -0.6, 0, () => baleia(o, 0.12)); })); g.add(b, peca((o) => { for (let i = 0; i < 8; i++) o.cor(0xe6f6f9, 0.12, 'liso', 0.35).bola(0.035 + (i % 3) * 0.02, 0.5 - i * 0.16, 0.75 + (i % 4) * 0.16, 0.1, 1, 1, 1, 0, 0, 0, 9); })); return { l: 1.5, a: 0.8, dur: 13, balanca: 0.06, mexe: (t, c) => { b.rotation.z = Math.sin(t * 1.1) * 0.07; b.rotation.y = Math.sin(t * 1.6) * 0.1; b.rotation.x = c * Math.sin(t * 4) * 0.15; } }; },
  neve: (g) => { const gorro = (cor: number) => (o: Obra) => { o.cor(cor, 0.95, 'pano', 0.12).torno([[0.24, 0], [0.22, 0.1], [0.13, 0.24], [0.001, 0.3]], 0.44, 0.4, 0, 18, 1, 0, 0, 0.15).cor(0xf6efe0, 0.95, 'pano', 0.12).aro(0.225, 0.04, 0.44, 0.41, 0, Math.PI / 2, 0.15, 0, 6.283, 20).bola(0.06, 0.38, 0.72, 0).cor(cor, 0.95, 'pano', 0.12).aro(0.24, 0.05, 0.3, 0.1, 0, Math.PI / 2, 0.9, 0, 6.283, 18); };
    const a = ave(g, 0.75, 0.12, 0.92, 0x8fb0cf, 0xf6f1e6, 0xe5a85e, gorro(0xc9696a)), b = ave(g, -0.75, -0.18, 0.78, 0xd9a89a, 0xf6f1e6, 0xe5a85e, gorro(0x7fae95)); return { l: 1.6, a: 0.62, dur: 9, balanca: 0.05, mexe: (t, c) => { a(t, c); b(t, c); } }; },
};

const FORA = (l: Lugar) => l === 'quintal' || l === 'horta' || l === 'vila' || l === 'parque' || l === 'academia' || l === 'praia';
/** Dentro de casa nada flutua na frente do rostinho dela. */
const VAO = (l: Lugar): Vao => (l === 'vila' ? [4.4, 0, 5.4, -7, 3] : FORA(l) ? [3.6, 0, 6.2, -7, 1.6] : [1.9, 0.1, 4.2, -2.4, -0.7]);
const VOA: Record<Mundo, { casa?: Voa; fora?: Voa; tam: number }> = { arca: { tam: 1 }, espaco: { casa: 'poeira', fora: 'poeira', tam: 0.8 }, mar: { casa: 'bolha', fora: 'bolha', tam: 0.85 }, neve: { fora: 'neve', tam: 1 } };
/** Do céu do quintal para o de cada lugar: tamanho e altura. */
export const LONGE: Partial<Record<Lugar, [number, number]>> = { quintal: [1, 0], parque: [1.05, 1.5], academia: [1.05, 1.5], vila: [0.6, 0.3], praia: [1.3, -0.6] };

/** O raio do chão grande (o redondo antigo ou o de anéis); 0 se não é chão. */
const raioDoChao = (q: THREE.Mesh): number => { const g = q.geometry; return g.type === 'CircleGeometry' ? (g as THREE.CircleGeometry).parameters.radius : g.type === 'RingGeometry' ? (g as THREE.RingGeometry).parameters.outerRadius : 0; };
/** O mundo montado num lugar. */
export class Ambiente {
  readonly g = new THREE.Group();
  /** Fica no meio da tela enquanto a cidade anda. */
  private fundo = new THREE.Group();
  private enfeites: THREE.Object3D | null = null;
  private nuvens: Nublado | null = null;
  private volta: (() => void)[] = [];
  constructor(readonly mundo: Mundo, private l: Lugar, private grupo: THREE.Group, o: { leve: boolean; parado: boolean; sozinho: boolean; /** Ela mora aqui: nada de peixe nem bolha voando dentro do quarto. */ calmo?: boolean; claro: { value: THREE.Color } }) {
    const fora = FORA(l), { g, fundo } = this;
    g.name = 'clima'; g.add(fundo);
    // os enfeites grandes dão lugar aos da festa, quando tem festa
    if (o.sozinho) { const q = new Obra(); q.soltos = []; q.poupa = o.leve || l === 'vila' ? 0.58 : 0.72; const chao = CHAO[mundo]; if (l === 'quintal' && chao !== undefined) q.cor(chao, 1).bola(4.66, 0, -2.85, -8.4, 1.25, 1, 0.8, 0, 0, 0, 40); arruma(miudo(CONJ[mundo]))(q, l); this.enfeites = q.fecha(); g.add(this.enfeites); }
    if (fora) this.longe(mundo, l);
    if (!o.parado) {
      const v = VOA[mundo], qual = fora ? v.fora : o.calmo ? undefined : v.casa; if (qual) fundo.add(meu(ar(qual, VAO(l), o.leve, (fora ? 1.6 : 1) * v.tam)));
      if (mundo === 'mar' && l !== 'praia' && (fora || !o.calmo)) fundo.add(fora ? cardume(o.leve ? 9 : 16, l === 'vila' ? [3.4, 1.9, 4.3, -6.5, -1.2] : [4.2, 1.6, 5.4, -7.5, -2.4], l === 'vila' ? 0.75 : 1) : cardume(o.leve ? 5 : 8, [2.3, 2.15, 3.75, -2.35, -1.7], 0.5));
    }
    const vidro = grupo.getObjectByName('vidro') as THREE.Mesh | undefined;
    if (vidro) g.add(janela(vidro, mundo, o.claro));
    grupo.add(g);
  }
  private longe(m: Mundo, l: Lugar): void {
    const [e, y] = LONGE[l] ?? [1, 0], ceu = new THREE.Group(); ceu.scale.setScalar(e); ceu.position.y = y; this.fundo.add(ceu);
    const pinta = (f: (o: Obra) => void) => { const o = new Obra(); f(o); const q = o.fecha(); q.traverse((x) => { x.castShadow = x.receiveShadow = false; x.raycast = () => {}; }); ceu.add(q); };
    if (m === 'arca') { const a = arcoNoCeu(6.2); a.position.set(0.7, 1.4, -19.5); ceu.add(a); this.nuvens = new Nublado(l === 'academia' || l === 'horta' ? 'parque' : l, false, true); this.fundo.add(this.nuvens.g); }
    if (m === 'espaco') pinta((o) => { o.em(-2.5, 6.4, -15, () => planeta(o, 0, 0.18), 0.3, 0.95); o.em(2.7, 7.5, -16, () => planeta(o, 1, 0.18), 0, 0.5); o.em(2.3, 5.2, -14, () => planeta(o, 3, 0.2), -0.3, 0.72); o.em(0.3, 7.9, -17, () => planeta(o, 2, 0.18), 0, 0.34); o.em(-4.6, 4.4, -16, () => planeta(o, 4, 0.18), 0, 0.45); });
    if (m === 'mar') { const r = raios(); r.position.set(0, 0, -9); ceu.add(r); if (l !== 'praia') pinta((o) => { for (const [x, z, t] of [[-5.5, -15, 2.4], [-2.2, -17, 1.9], [1.6, -17.5, 2.1], [5.4, -15.5, 2.6]]) o.cor(0x7fb4bf, 1, 'pedra').bola(t, x, -0.4, z, 1.5, 0.62, 0.7, 0, x, 0, 22); }); }
    if (m === 'neve' && l !== 'praia') pinta((o) => { for (const [x, z, t] of [[-6, -16, 3], [-1.8, -19, 2.6], [2.6, -18.5, 3], [7, -16, 3.2]]) monte(o, x, z, t, 0.5); });
    // o chão ganha a cor do mundo, e as plantas saem quando não combinam
    const cor = CHAO[m];
    if (cor !== undefined && l !== 'praia') this.grupo.traverse((x) => { const q = x as THREE.Mesh, r = q.isMesh ? raioDoChao(q) : 0; if (r < 39) return; const antes = q.material as THREE.MeshStandardMaterial, novo = antes.clone(); novo.color.set(cor); q.material = novo; this.volta.push(() => { q.material = antes; novo.dispose(); }); });
    if (m === 'neve') this.neva();
    const sai = m === 'mar' || m === 'espaco' ? /^(tree|pine|bush|grass|flower|clover|plant|arvores$|mato$)/ : m === 'neve' ? /^(grass|flower|clover|mato$)/ : null;
    if (sai && l !== 'praia') this.grupo.traverse((x) => { if (x.visible && x.name && sai.test(x.name)) { x.visible = false; this.volta.push(() => { x.visible = true; }); } });
  }
  /** Neve por cima do que olha para o céu: telhado, árvore, banco. */
  private neva(): void {
    const novos = new Map<THREE.Material, THREE.Material>();
    const olha = (x: THREE.Object3D): void => {
      if (/^(povo|clima|festa|asfalto|patinha|mundo)$/.test(x.name)) return;
      const q = x as THREE.Mesh, a = q.material as THREE.MeshStandardMaterial;
      if (q.isMesh && !(q as THREE.SkinnedMesh).isSkinnedMesh && !Array.isArray(a) && a.isMeshStandardMaterial && a.name !== 'vidrocasa' && !a.transparent && q.geometry.type !== 'CircleGeometry' && raioDoChao(q) < 39) {
        let n = novos.get(a);
        if (!n) {
          n = a.clone();
          n.onBeforeCompile = (s, r) => { a.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .86, .93), .9 * smoothstep(.3, .75, dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz))));\n#include <lights_physical_fragment>'); };
          n.customProgramCacheKey = () => `${a.customProgramCacheKey()}|neve`;
          novos.set(a, n);
        }
        q.material = n; this.volta.push(() => { q.material = a; });
      }
      x.children.forEach(olha);
    };
    olha(this.grupo);
    this.volta.push(() => novos.forEach((n) => n.dispose()));
  }
  passo(): void { this.nuvens?.passo(); if (this.l === 'vila') this.fundo.position.x = -this.grupo.position.x; }
  /** Tocou num enfeite? Devolve o ponto. */
  toca(raio: THREE.Raycaster): THREE.Vector3 | null { return (this.enfeites && raio.intersectObject(this.enfeites, true)[0]?.point) || null; }
  solta(): void { this.volta.forEach((f) => f()); this.volta = []; this.nuvens?.solta(); this.g.traverse((x) => { if (x.userData.meu) ((x as THREE.Mesh).material as THREE.Material).dispose(); }); solta3D(this.g); }
}
export const passanteDo = (m: Mundo, faisca: (p: THREE.Vector3) => void): Passante => new Passante(m === 'arca' ? 'pascoa' : PASSA[m], faisca);
/** A troca vem com um véu da cor do mundo novo, para não dar tranco. */
export function veu(cor: number, faz: () => void): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { faz(); return; }
  document.querySelector('#veu')?.remove();
  const d = document.createElement('i'); d.id = 'veu'; d.style.background = `#${new THREE.Color(cor).getHexString()}`; document.querySelector('#ui')!.before(d);
  setTimeout(() => { faz(); requestAnimationFrame(() => setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 900); }, 60)); }, 260);
}
/** Retratos para o painel (só para gerar public/arte/festa_*.webp). */
export function arteMundo(m: Mundo): THREE.Object3D {
  const o = new Obra();
  if (m === 'arca') { o.em(0, 1.55, -1.9, () => arcoiris(o), 0, 1.75); o.em(0.75, 0, -1.1, () => arca(o), -0.12, 0.92); }
  if (m === 'espaco') { o.em(-1.15, 2.2, -1.3, () => planeta(o, 0), 0, 0.4); o.em(0.15, 2.75, -1.5, () => planeta(o, 1), 0, 0.2); o.em(1.02, 0, -0.75, () => foguete(o), -0.1, 1.05); for (const [x, y, r] of [[-0.45, 2.95, 0.1], [1.62, 2.75, 0.11], [-1.75, 1.35, 0.09], [1.75, 1.5, 0.08], [-1.7, 2.95, 0.07]]) estrelinha(o, x, y, -1.4, r, 0xf1d691, x); }
  if (m === 'mar') { o.em(1.12, 0, -0.8, () => CONJ.mar.canto(o), 0, 0.95); o.em(-1.3, 0, -0.7, () => CONJ.mar.chao(o), 0.3, 0.8); o.em(-0.95, 2.15, -1.2, () => baleia(o), 0.15, 0.62); }
  if (m === 'neve') { o.em(1.12, 0, -0.55, () => boneco(o), -0.2, 0.92); o.em(-1.2, 0, -0.7, () => pinheiro(o, 2.3)); o.em(-0.98, 0, 0.32, () => pinguim(o), 0.35, 0.62); monte(o, 0.2, -1.2, 1.7, 0.14); }
  return o.fecha();
}
