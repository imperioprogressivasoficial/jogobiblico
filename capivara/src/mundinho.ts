/** O cenário do filme de abertura: um mundinho redondo, com céu, sol, nuvens, arco-íris e o nome do jogo em 3D. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import LETRAS from './letras.json';
import { casaPadrao } from './dados';
import { economia } from './festas/obra';
import { casa, escolaFora, igrejaFora, mercadoFora } from './vila';

export const RAIO = 10;
/** Altura do chão a x e z metros do topo do mundinho. */
export const chao = (x: number, z: number) => Math.sqrt(RAIO * RAIO - x * x - z * z) - RAIO;

/** Sorteio fixo: o mundinho sai sempre igual. */
function sorteio(semente: number): () => number {
  let s = semente;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

/** Lugar no mundinho: a = volta em torno do eixo, x = metros para o lado da estrada. */
function ponto(a: number, x: number, giro = 0, alto = 0, tam = 1): THREE.Matrix4 {
  const b = x / RAIO;
  const n = new THREE.Vector3(Math.sin(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a));
  const f = new THREE.Vector3(0, -Math.sin(a), Math.cos(a));
  const d = new THREE.Vector3().crossVectors(n, f).normalize();
  f.crossVectors(d, n);
  const m = new THREE.Matrix4().makeBasis(d, n, f).multiply(new THREE.Matrix4().makeRotationY(giro)).scale(new THREE.Vector3(tam, tam, tam));
  return m.setPosition(n.multiplyScalar(RAIO + alto));
}

/** O mundinho é cortado em gomos, como uma laranja: só são desenhados os que a câmera pode ver. */
const GOMOS = 14;
/** Junta muitas formas pequenas em poucas malhas (uma por gomo), cada uma com a sua cor (leve para o celular). */
class Monte {
  private partes: THREE.BufferGeometry[][] = Array.from({ length: GOMOS }, () => []);
  poe(g: THREE.BufferGeometry, cor: number, m: THREE.Matrix4, claro = 0): void {
    const n = g.clone();
    if (!n.index) n.setIndex(Array.from({ length: n.attributes.position.count }, (_, i) => i));
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k);
    const c = new THREE.Color(cor);
    const nor = n.attributes.normal;
    const cores = new Float32Array(nor.count * 3);
    // mais escuro embaixo e mais claro em cima, como sombra macia
    for (let i = 0; i < nor.count; i++) { const k = 1 + claro * nor.getY(i); cores.set([c.r * k, c.g * k, c.b * k], i * 3); }
    n.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    const volta = Math.atan2(m.elements[14], m.elements[13]) / (Math.PI * 2);
    this.partes[Math.floor((volta + 1) * GOMOS) % GOMOS].push(n.applyMatrix4(m));
  }
  malhas(sombra: boolean): THREE.Mesh[] {
    const tinta = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    return this.partes.flatMap((l, i) => {
      if (!l.length) return [];
      const m = new THREE.Mesh(mergeGeometries(l), tinta);
      m.castShadow = sombra; m.receiveShadow = true; m.userData.gomo = ((i + 0.5) / GOMOS) * Math.PI * 2;
      l.forEach((p) => p.dispose());
      return [m];
    });
  }
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const em = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz));
let bola = new THREE.SphereGeometry(1, 14, 10);
let bolinha = new THREE.SphereGeometry(1, 8, 6);
const tronco = new THREE.CylinderGeometry(0.07, 0.11, 0.7, 8);
let cone = new THREE.ConeGeometry(1, 1, 14);
let capim: THREE.BufferGeometry = new THREE.ConeGeometry(0.022, 0.15, 4);
/** No aparelho simples as mesmas formas saem com menos lados. */
function simplifica(): void {
  bola = new THREE.SphereGeometry(1, 10, 7); bolinha = new THREE.SphereGeometry(1, 6, 4); cone = new THREE.ConeGeometry(1, 1, 9); capim = new THREE.ConeGeometry(0.022, 0.15, 3, 1, true);
}

function arvore(m: Monte, base: THREE.Matrix4, verde: number, laranjas: boolean, s: () => number): void {
  const p = (g: THREE.BufferGeometry, c: number, l: THREE.Matrix4, k = 0) => m.poe(g, c, base.clone().multiply(l), k);
  p(tronco, 0x9a6236, em(0, 0.33, 0));
  for (const [x, y, z, r] of [[0, 1.02, 0, 0.5], [-0.33, 0.84, 0.08, 0.35], [0.34, 0.86, 0.02, 0.36], [0.05, 0.8, 0.32, 0.34], [-0.05, 1.36, -0.02, 0.34], [0, 0.84, -0.32, 0.34]]) p(bola, verde, em(x, y, z, r, r * 0.94, r), 0.24);
  if (laranjas) for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + s(), h = 0.72 + s() * 0.55; const r = 0.6 - Math.abs(h - 0.9) * 0.35; p(bolinha, 0xff9a2e, em(Math.sin(a) * r, h, Math.cos(a) * r, 0.075)); }
}
function pinheiro(m: Monte, base: THREE.Matrix4, verde: number): void {
  const p = (g: THREE.BufferGeometry, c: number, l: THREE.Matrix4, k = 0) => m.poe(g, c, base.clone().multiply(l), k);
  p(tronco, 0x8a552f, em(0, 0.2, 0));
  for (const [y, r, h] of [[0.72, 0.52, 0.8], [1.12, 0.42, 0.7], [1.48, 0.3, 0.6]]) p(cone, verde, em(0, y, 0, r, h, r), 0.22);
}
function flor(m: Monte, base: THREE.Matrix4, cor: number): void {
  const p = (g: THREE.BufferGeometry, c: number, l: THREE.Matrix4) => m.poe(g, c, base.clone().multiply(l));
  p(capim, 0x4f9b3a, em(0, 0.08, 0, 0.7, 1.1, 0.7));
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; p(bolinha, cor, em(Math.sin(a) * 0.045, 0.17 + Math.cos(a) * 0.045, 0.015, 0.032, 0.032, 0.02)); }
  p(bolinha, 0xffd84a, em(0, 0.17, 0.03, 0.026));
}

/** Pedaço de estrada que acompanha a curva do mundinho. */
function faixa(a0: number, a1: number, larg: number, alto: number, cor: number, tracos = false): THREE.Mesh {
  const pos: number[] = [];
  const n = tracos ? Math.round((a1 - a0) / 0.08) : 160;
  const v = (a: number, x: number) => { const p = new THREE.Vector3().setFromMatrixPosition(ponto(a, x, 0, alto)); return [p.x, p.y, p.z]; };
  for (let i = 0; i < n; i++) {
    if (tracos && i % 2) continue;
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, h = larg / 2;
    pos.push(...v(p, -h), ...v(q, -h), ...v(p, h), ...v(p, h), ...v(q, -h), ...v(q, h));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((x) => x / RAIO), 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, roughness: 1, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}

export interface Mundinho { giro: THREE.Group; nuvens: THREE.Group }
/** Fim do passeio: o campo florido onde todos se encontram. */
export const CAMPO = 3.62;
export function mundinho(): Mundinho {
  if (economia.leve) simplifica();
  const s = sorteio(77);
  const giro = new THREE.Group();
  const terra = new THREE.IcosahedronGeometry(RAIO, economia.leve ? 20 : 28);
  const tp = terra.attributes.position;
  const cores = new Float32Array(tp.count * 3);
  const [c1, c2, c] = [new THREE.Color(0x5fa544), new THREE.Color(0x80bb55), new THREE.Color()];
  for (let i = 0; i < tp.count; i++) {
    const [x, y, z] = [tp.getX(i), tp.getY(i), tp.getZ(i)];
    c.lerpColors(c1, c2, 0.5 + 0.5 * Math.sin(x * 1.3 + Math.sin(z * 0.9) * 1.6) * Math.cos(y * 0.8 + z * 0.7));
    cores.set([c.r, c.g, c.b], i * 3);
  }
  terra.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  // superfície lisa: sem as quinas dos triângulos
  terra.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(tp.array, (v) => v / RAIO), 3));
  const bolaTerra = new THREE.Mesh(terra, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  bolaTerra.receiveShadow = true;
  giro.add(bolaTerra, faixa(-1.25, 3.05, 1.72, 0.018, 0xf3dfb6), faixa(-1.25, 3.05, 1.42, 0.03, 0x767b88), faixa(-1.2, 3.0, 0.07, 0.04, 0xfff3c8, true));

  const predio = (o: THREE.Object3D, a: number, x: number, g: number, tam = 1) => { o.applyMatrix4(ponto(a, x, g, -0.05, tam)); o.userData.gomo = a; giro.add(o); };
  predio(casa(casaPadrao()), 0, -2.25, 0.16);
  predio(mercadoFora(), -0.02, 2.35, -0.16);
  predio(igrejaFora(), -0.42, -2.35, 0.14);
  predio(escolaFora(), -0.44, 2.45, -0.14);
  predio(casa({ modelo: 'cogumelo', parede: 'branca', telhado: 'vermelho' }), 0.98, -2.5, 0.3, 0.9);
  predio(casa({ modelo: 'castelo', parede: 'rosa', telhado: 'roxo' }), 1.62, 2.6, -0.3, 0.95);
  predio(casa({ modelo: 'sobrado', parede: 'azul', telhado: 'vermelho' }), 2.2, -2.5, 0.25, 0.9);

  const ocupados: [number, number, number][] = [[0, -2.25, 1.75], [-0.02, 2.35, 1.75], [-0.42, -2.35, 1.7], [-0.44, 2.45, 1.75], [0.98, -2.5, 1.7], [1.62, 2.6, 1.7], [2.2, -2.5, 1.6]];
  const livre = (a: number, x: number, folga: number) => {
    const n = new THREE.Vector3().setFromMatrixPosition(ponto(a, x));
    if (a > -1.4 && a < 3.15 && Math.abs(x) < 1.05 + folga) return false;
    if (a > CAMPO - 0.3 && a < CAMPO + 0.95 && Math.abs(x) < 1.9 + Math.max(0, a - CAMPO) * 1.5) return false; // espaço para os amigos e para a câmera
    return ocupados.every(([b, y, r]) => n.distanceTo(new THREE.Vector3().setFromMatrixPosition(ponto(b, y))) > r * 0.72 + folga);
  };
  const verdes = [0x4fa045, 0x5fae45, 0x3f9550, 0x74b848];
  const m = new Monte();
  for (let i = 0, k = 0; i < 700 && k < 82; i++) {
    const a = -1.5 + s() * 6.28, x = (s() - 0.5) * 15;
    if (!livre(a, x, 0.5)) continue;
    k++;
    const p = ponto(a, x, s() * 6, -0.04, 0.8 + s() * 0.5);
    if (s() < 0.26) pinheiro(m, p, 0x3a8d5a); else arvore(m, p, verdes[Math.floor(s() * 4)], s() < 0.5, s);
    ocupados.push([a, x, 0.75]);
  }
  for (let i = 0; i < 90; i++) {
    const a = -1.5 + s() * 6.28, x = (s() - 0.5) * 9;
    if (!livre(a, x, 0.1)) continue;
    const p = ponto(a, x, s() * 6, 0, 0.7 + s() * 0.6);
    for (const [bx, by, r] of [[0, 0.16, 0.26], [0.24, 0.1, 0.19], [-0.23, 0.1, 0.2]]) m.poe(bolinha, verdes[i % 4], p.clone().multiply(em(bx, by, 0, r)), 0.25);
  }
  giro.add(...m.malhas(true));
  const f = new Monte();
  const tons = [0xff7fa6, 0xffffff, 0xffb03a, 0xb48cf2, 0xff6b5e];
  for (let i = 0; i < 420; i++) {
    const campo = i < 130;
    const a = campo ? CAMPO + (s() - 0.45) * 1.1 : -1.5 + s() * 6.28, x = (s() - 0.5) * (campo ? 5 : 9);
    if (campo ? Math.abs(x) < 1.3 && a > CAMPO - 0.12 && a < CAMPO + 0.12 : !livre(a, x, 0)) continue;
    flor(f, ponto(a, x, (s() - 0.5) * 1.4, 0, 1 + s() * 0.7), tons[Math.floor(s() * 5)]);
  }
  for (let i = 0; i < 900; i++) {
    const a = -1.5 + s() * 6.28, x = (s() - 0.5) * 9;
    if (a > -1.4 && a < 3.1 && Math.abs(x) < 0.95) continue;
    const p = ponto(a, x, s() * 6, 0, 0.8 + s() * 0.7);
    for (const g of [-0.35, 0, 0.35]) f.poe(capim, 0x5aa63c, p.clone().multiply(new THREE.Matrix4().makeRotationZ(g)).multiply(em(0, 0.06, 0)), 0);
  }
  giro.add(...f.malhas(false));
  // os gomos que estão do outro lado do mundinho nem são mandados para a placa de vídeo
  const gomos = giro.children.filter((o) => o.userData.gomo !== undefined), anda = giro.updateMatrixWorld;
  giro.updateMatrixWorld = function (force) { for (const o of gomos) o.visible = Math.cos(o.userData.gomo + giro.rotation.x) > -0.25; anda.call(this, force); };

  const nuvens = new THREE.Group();
  const nm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.22 });
  for (let i = 0; i < 26; i++) {
    const partes = [[0, 0, 0.62], [0.62, -0.1, 0.46], [-0.62, -0.08, 0.48], [0.3, 0.3, 0.46], [-0.28, 0.24, 0.4], [1.08, -0.2, 0.3], [-1.08, -0.2, 0.3]].map(([x, y, r]) => bola.clone().applyMatrix4(em(x, y, (s() - 0.5) * 0.3, r, r * 0.86, r)));
    const n = new THREE.Mesh(mergeGeometries(partes), nm);
    const a = (i / 26) * 6.28 + s() * 0.2;
    n.applyMatrix4(ponto(a, (i % 2 ? 1 : -1) * (2 + s() * s() * 6), 0, 3 + s() * 2, 0.6 + s() * 0.6));
    nuvens.add(n);
  }
  return { giro, nuvens };
}

/* ---------- céu ---------- */
export type Ceu = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
export function ceu(): Ceu {
  const u = { alto: { value: new THREE.Color() }, baixo: { value: new THREE.Color() }, luz: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 0, -1) }, t: { value: 0 }, noite: { value: 0 }, raios: { value: 0 }, foco: { value: new THREE.Vector3(0, 0.2, -1) } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(60, 40, 28), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform vec3 alto, baixo, luz, sol, foco; uniform float t, noite, raios; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 plano(vec3 v, vec3 e){ vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), e)); return vec2(dot(v, x), dot(v, cross(e, x))); }
      void main(){
        vec3 v = normalize(d);
        vec3 c = mix(baixo, alto, pow(clamp(v.y * 1.5 + 0.22, 0.0, 1.0), 0.75));
        // estrelas da madrugada
        vec2 q = vec2(atan(v.x, -v.z), v.y) * 26.0; vec2 id = floor(q); float e = h(id);
        vec2 o = (vec2(h(id + 3.7), h(id + 9.1)) - 0.5) * 0.72; float br = smoothstep(0.05 + 0.08 * fract(e * 57.0), 0.0, length(fract(q) - 0.5 - o)) * step(0.72, e) * (0.6 + 0.4 * sin(t * 3.0 + e * 60.0));
        c += br * noite * step(0.05, v.y);
        // sol de desenho, com raios girando devagar
        float f = max(dot(v, sol), 0.0);
        c = mix(c, luz, pow(f, 6.0) * 0.4 + pow(f, 40.0) * 0.35);
        vec2 p = plano(v, sol); float r = length(p), a = atan(p.y, p.x) + t * 0.25;
        float ponta = abs(fract(a * 14.0 / 6.28318) - 0.5) * 2.0;
        float raio = smoothstep(0.02, -0.02, r - 0.125 - 0.055 * (1.0 - ponta) * step(0.0, f)) * smoothstep(0.1, 0.11, r);
        if (dot(v, sol) > 0.0) { c = mix(c, vec3(1.0, 0.84, 0.36), raio * 0.95); c = mix(c, vec3(1.0, 0.93, 0.6), smoothstep(0.1, 0.095, r)); }
        // raios largos atrás do nome do jogo
        vec2 g = plano(v, foco); float ra = atan(g.y, g.x) * 9.0 + t * 0.9;
        c = mix(c, vec3(1.0, 0.97, 0.82), raios * 0.3 * smoothstep(-0.12, 0.12, sin(ra)) * smoothstep(0.75, 0.05, length(g)));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  m.renderOrder = -10;
  m.frustumCulled = false;
  return m;
}
export const clima = (c: Ceu) => c.material.uniforms;

/* ---------- arco-íris, que se desenha de um lado ao outro ---------- */
/** Meio círculo de raio 1 com pernas retas até o chão (y = -perna). */
export function arcoIris(perna = 1.2): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const n = 72, total = Math.PI + perna * 2;
  for (let i = 0; i <= n + 2; i++) {
    const a = Math.PI * (1 - clamp01((i - 1) / n));
    const baixo = i === 0 || i === n + 2 ? -perna : 0;
    const ao = i === 0 ? 0 : i === n + 2 ? 1 : (perna + Math.PI - a) / total;
    for (const r of [0.74, 1]) { pos.push(Math.cos(a) * r, Math.sin(a) * r + baixo, 0); uv.push(ao, (r - 0.74) / 0.26); }
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ate: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float ate; varying vec2 p;
      void main(){
        if (p.x > ate) discard;
        int i = int(clamp((1.0 - p.y) * 6.0, 0.0, 5.99));
        vec3 c = i == 0 ? vec3(0.93, 0.38, 0.38) : i == 1 ? vec3(0.98, 0.62, 0.3) : i == 2 ? vec3(0.98, 0.84, 0.38) : i == 3 ? vec3(0.48, 0.77, 0.45) : i == 4 ? vec3(0.38, 0.66, 0.92) : vec3(0.65, 0.52, 0.87);
        gl_FragColor = vec4(c, 0.88 * smoothstep(0.0, 0.03, p.y) * smoothstep(1.0, 0.97, p.y));
      }`,
  }));
}


/* ---------- o nome do jogo ---------- */
type Traco = [string, ...number[]];
export interface Letra { o: THREE.Group; x: number }
/** Letras gordinhas com contorno. A largura total é 1; cada letra gira e estica pela base. */
export function nome(texto: string): { grupo: THREE.Group; letras: Letra[] } {
  const L = LETRAS as unknown as Record<string, { largura: number; traco: Traco[] }>, q = economia.leve;
  const tons = [0xffc21a, 0xff7d1f, 0xfff6e6];
  const contorno = new THREE.MeshStandardMaterial({ color: 0x5b2f17, roughness: 0.55 });
  const total = [...texto].reduce((s, c) => s + L[c].largura + 0.035, 0);
  const grupo = new THREE.Group();
  const letras: Letra[] = [];
  let x = -total / 2;
  [...texto].forEach((c, i) => {
    const p = new THREE.ShapePath();
    for (const [op, ...n] of L[c].traco) {
      if (op === 'M') p.moveTo(n[0], n[1]);
      else if (op === 'L') p.lineTo(n[0], n[1]);
      else if (op === 'Q') p.quadraticCurveTo(n[0], n[1], n[2], n[3]);
      else p.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
    }
    const formas = p.toShapes();
    const meio = L[c].largura / 2;
    const frente = new THREE.ExtrudeGeometry(formas, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.05, bevelOffset: -0.022, bevelSegments: q ? 3 : 6, curveSegments: q ? 5 : 10 }).translate(-meio, 0, 0.1);
    const fundo = new THREE.ExtrudeGeometry(formas, { depth: 0.13, bevelSize: 0.062, bevelThickness: 0.045, bevelSegments: q ? 2 : 5, curveSegments: q ? 5 : 10 }).translate(-meio, 0, -0.03);
    const o = new THREE.Group();
    const a = new THREE.Mesh(frente, new THREE.MeshPhysicalMaterial({ color: tons[i % 3], roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, emissive: tons[i % 3], emissiveIntensity: 0.1 }));
    const b = new THREE.Mesh(fundo, contorno);
    a.castShadow = b.castShadow = true;
    o.add(b, a);
    const cx = x + meio;
    letras.push({ o, x: cx });
    o.position.x = cx;
    grupo.add(o);
    x += L[c].largura + 0.035;
  });
  const fora = new THREE.Group();
  grupo.scale.setScalar(1 / (total + 0.09));
  fora.add(grupo);
  return { grupo: fora, letras };
}
