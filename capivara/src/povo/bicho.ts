/** Bicho leve para a rua: o pelo inteiro sai num desenho só, e rosto com roupa em outro. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { baixa } from '../baixa';
import { PAIS, PANO, PIVOS, dobra } from '../capivara';
import { Obra } from '../festas/obra';
import { envolve, frenteDe } from '../medidas';
import { DURA, Movimento, SALTO, type Ato, type Fazendo, type Pose } from '../movimento';

export type Raca = 'raposa' | 'panda' | 'preguica' | 'macaco' | 'leao' | 'jumento' | 'coelho' | 'ovelha' | 'tartaruga' | 'capi';
interface Traco { pelo: number; fio: number; nariz: 'capi' | 'bolinha' | 'fendas'; tom: number; orelha: [number, number, number]; olho: [number, number]; tam?: number }
const TRACOS: Record<Raca, Traco> = {
  raposa: { pelo: 0.055, fio: 66, nariz: 'bolinha', tom: 0x2f1d1a, orelha: [0.3, 1.72, -0.06], olho: [0.255, 1.475] },
  panda: { pelo: 0.055, fio: 60, nariz: 'bolinha', tom: 0x2f272a, orelha: [0.36, 1.68, -0.08], olho: [0.27, 1.465] },
  preguica: { pelo: 0.075, fio: 46, nariz: 'bolinha', tom: 0x4a3429, orelha: [0.3, 1.7, -0.1], olho: [0.255, 1.46], tam: 1.35 },
  macaco: { pelo: 0.05, fio: 68, nariz: 'fendas', tom: 0x8a5a41, orelha: [0.5, 1.46, -0.06], olho: [0.225, 1.49] },
  leao: { pelo: 0.06, fio: 62, nariz: 'bolinha', tom: 0x6b3420, orelha: [0.36, 1.72, 0.02], olho: [0.25, 1.48] },
  jumento: { pelo: 0.042, fio: 72, nariz: 'fendas', tom: 0x4a3735, orelha: [0.28, 1.76, -0.1], olho: [0.27, 1.5] },
  coelho: { pelo: 0.05, fio: 68, nariz: 'bolinha', tom: 0xf27f97, orelha: [0.18, 1.8, -0.08], olho: [0.25, 1.47] },
  ovelha: { pelo: 0.075, fio: 40, nariz: 'bolinha', tom: 0xb9675c, orelha: [0.42, 1.6, -0.04], olho: [0.25, 1.46] },
  tartaruga: { pelo: 0, fio: 80, nariz: 'fendas', tom: 0x4d6b35, orelha: [0.3, 1.7, -0.1], olho: [0.265, 1.485] },
  capi: { pelo: 0.05, fio: 70, nariz: 'capi', tom: 0x2b1712, orelha: [0.32, 1.72, -0.08], olho: [0.285, 1.475] },
};
/** Osso onde a peça fica presa. */
export const OSSO = { corpo: 0, cabeca: 1, peito: 8, maoE: 9, maoD: 10 } as const;
const MAX = 7;
/** Quantas camadas de pelo a rua desenha (o aparelho decide). */
const camadas = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
let quantas = 5;
const corpos: THREE.InstancedBufferGeometry[] = [];
export function pelagemDaRua(q: number): void {
  quantas = Math.min(MAX, Math.max(2, q));
  for (let i = 0; i < MAX; i++) camadas.setX(i, Math.min(1, i / (quantas - 1)));
  camadas.needsUpdate = true;
  corpos.forEach((g) => { g.instanceCount = g.userData.liso ? 1 : quantas; });
}

const RU = `float h1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float ru(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
/** O mesmo pelo da capivara, com a roupa pintada no corpo: 1 camisa, 2 avental, 3 colete. */
const VESTE = `${PANO} uniform float uVeste;
  float roupaD(vec3 p, vec3 z){ if (uVeste < .5) return -1.;
    if (uVeste < 1.5) return panoD(p, z);
    if (uVeste < 2.5) { float l = p.y > .66 ? .27 : .43 - .10 * smoothstep(.5, .16, p.y); float f = min(l - abs(p.x), min(p.y - .17, .90 - p.y));
      f = max(f, min(.035 - abs(abs(p.x) - .235 - .5 * max(0., p.y - .88)), min(p.y - .85, 1.02 - p.y))); f = min(f, p.z - .02);
      return min(min(max(f, .034 - abs(p.y - .64)), (.42 - z.x) * .3), (.6 - z.y) * .3); }
    float d = panoD(p, z); return min(d, max(abs(p.x) - .13 - .16 * smoothstep(.5, .95, p.y), .04 - p.z)); }`;
interface Uni { [k: string]: { value: unknown } }
function pelo(uni: Uni): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, alphaToCoverage: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute float aPelo, aL; attribute vec3 aZona; uniform float uPelo, uAr; varying vec3 vRep, vZona; varying float vPelo, vL;${VESTE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRep = position; vZona = aZona; vL = aL; float pano = step(0., roupaD(position, aZona)); vPelo = aPelo; float comp = uPelo * aPelo * (1. - pano);
        float barriga = exp(-pow((position.y - .58) / .34, 2.)) * (1. - clamp(aZona.x + aZona.y, 0., 1.)); transformed.xz *= 1. + uAr * .3 * barriga;
        transformed += normal * (aL * comp + .014 * pano) + vec3(0., -.55, .12) * (aL * aL * comp);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uFio, uListra, uGuax; uniform vec3 uCor, uBarra; varying vec3 vRep, vZona; varying float vPelo, vL;${VESTE}${RU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tufo = ru(vRep * 7.), fio = .5, d = roupaD(vRep, vZona);
        if (uGuax > .5 && d <= 0.) { // guaxinim: corpo cinza quentinho, máscara macia nos olhos, sobrancelha clara e rabo de argolas
          vec3 q = vRep; float ax = abs(q.x), cla = smoothstep(.2, .5, diffuseColor.b), esc = 1. - smoothstep(.15, .38, diffuseColor.r), rosto = step(1.05, q.y) * smoothstep(-.02, .12, q.z);
          vec3 c = mix(mix(vec3(.40, .33, .285), vec3(.88, .80, .70), cla), vec3(.15, .115, .105), esc);
          c = mix(c, vec3(.90, .83, .74), rosto * (1. - smoothstep(.75, 1.15, length(vec2((ax - .25) / .30, (q.y - 1.59 + ax * .10) / .16)))));
          c = mix(c, vec3(.90, .83, .74), rosto * (1. - smoothstep(.8, 1.12, length(vec2(ax / .29, (q.y - 1.25) / .20)))));
          c = mix(c, vec3(.17, .125, .112), rosto * (1. - smoothstep(.82, 1.08, length(vec2((ax - .29) / .235, (q.y - 1.445 + (ax - .29) * .42) / .135)))));
          c = mix(c, vec3(.24, .185, .165), rosto * (1. - smoothstep(.035, .075, ax)) * smoothstep(1.40, 1.46, q.y) * (1. - smoothstep(1.72, 1.86, q.y)));
          if (vZona.y > .85 && q.y < 1. && q.z < -.3) c = mix(vec3(.60, .52, .46), vec3(.15, .115, .105), smoothstep(-.3, .3, sin(dot(q.xy, vec2(.73, .68)) * 25. - 1.2)));
          diffuseColor.rgb = c;
        }
        if (d > 0.) { if (vL > 0.) discard; vec3 lis = uCor; if (uListra > .5) { float b = mod(floor((vZona.x > .4 ? abs(vRep.x) : vRep.y) * 9.), 6.); lis = b < 1. ? vec3(.7, .07, .05) : b < 2. ? vec3(.88, .35, .05) : b < 3. ? vec3(.92, .63, .07) : b < 4. ? vec3(.13, .42, .07) : b < 5. ? vec3(.05, .27, .55) : vec3(.25, .11, .43); }
          diffuseColor.rgb = mix(uBarra, lis, smoothstep(.022, .03, d)) * (.86 + .1 * tufo + .1 * ru(vRep * vec3(90., 34., 90.))); }
        else {
          if (vL > 0.) {
            vec3 q = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6) * vRep * uFio, id = floor(q), c = fract(q) - .5 - (vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 11.3)) - .5) * .5;
            fio = h1(id); float fino = 1. - vL / ((fio * .5 + .5) * (.82 + .36 * tufo)); if (vPelo < .06 || fino <= 0.) discard;
            float ra = .28 + .5 * fino, dc = length(c); diffuseColor.a = 1. - smoothstep(ra - fwidth(dc), ra + fwidth(dc), dc); if (diffuseColor.a < .05) discard;
          }
          diffuseColor.rgb *= mix(mix(.72, 1., 1. - min(1., vPelo * 1.4)), 1.14, vL) * (.95 + .1 * tufo) * (.93 + .14 * fio);
        }`)
      .replace('#include <opaque_fragment>', `float borda = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
        outgoingLight += diffuseColor.rgb * vec3(1., .82, .6) * borda * .3 * (.35 + .65 * vL);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'povo-pelo';
  return m;
}
/** Rosto, roupa e objetos. aM: aspereza, brilho próprio e o que mexe (1 olho, 2 olho fechado, 3 boca aberta, 4 sorriso, 5 aparece com `solta`); aC: o centro disso. */
function pecas(uni: Uni): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM, aC; uniform vec4 uVivo; varying vec2 vM;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vM = aM.xy; { vec3 e = vec3(1.); float k = aM.z;
          if (k > .5) e = k < 1.5 ? vec3(1., max(.02, 1. - uVivo.x), 1.) * step(uVivo.x, .88) : k < 2.5 ? vec3(step(.88, uVivo.x)) : k < 3.5 ? vec3(.75 + uVivo.y * .35, uVivo.y, 1.) * step(.05, uVivo.y) : k < 4.5 ? vec3(1. - step(.3, uVivo.y)) : vec3(uVivo.z);
          if (k > 3.5 && k < 4.5) { float x = abs(position.x); transformed.y += uVivo.w * (.05 * sin(x / .15 * 3.1416) - x * .12 - x * x * 3. - .006); } // triste ou bravo: a boca vira para baixo
          transformed = aC + (transformed - aC) * e; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.x;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vM.y;');
  };
  m.customProgramCacheKey = () => 'povo-pecas';
  return m;
}

interface Ficha { n: number; t: number; pos: number; nor: number; cor: number; pelo: number; osso: number; peso: number; ind: number; cores: Record<string, number> }
interface Molde { raca: Raca; tr: Traco; pivos: number[][]; corpo: THREE.InstancedBufferGeometry; cores: Record<string, THREE.BufferAttribute>; rosto: THREE.BufferGeometry }
const moldes = new Map<Raca, Molde>();
let dados: { buf: ArrayBuffer; h: Record<string, Ficha>; o: number } | null = null;
let vindo: Promise<void> | null = null;
/** Busca os moradores (um arquivo só, 300 KB na internet). */
export function buscaPovo(): Promise<void> {
  return (vindo ??= baixa('./modelos/povo.bin').then((buf) => { const n = new DataView(buf).getUint32(0, true); dados = { buf, h: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o: 4 + n }; }).catch((e) => { vindo = null; throw e; }));
}

/** Prende uma peça num osso só e deixa os atributos do jeito do desenho das peças. */
export function prende(g: THREE.BufferGeometry, osso: number, mexe = 0, centro?: [number, number, number]): THREE.BufferGeometry {
  const n = g.attributes.position.count, aM = g.getAttribute('aM') as THREE.BufferAttribute;
  const [m, c, i, w] = [new Float32Array(n * 3), new Float32Array(n * 3), new Uint8Array(n * 4), new Float32Array(n * 4)];
  for (let k = 0; k < n; k++) { m.set([aM.getX(k), aM.getY(k), mexe], k * 3); if (centro) c.set(centro, k * 3); i[k * 4] = osso; w[k * 4] = 1; }
  g.deleteAttribute('aL');
  g.setAttribute('aM', new THREE.BufferAttribute(m, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(i, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
  return g;
}
/** Monta uma peça na oficina de enfeites e devolve só a malha. */
export function oficina(f: (o: Obra) => void): THREE.BufferGeometry { const o = new Obra(); f(o); return (o.fecha().children[0] as THREE.Mesh).geometry; }

function fazRosto(tr: Traco, corpo: THREE.BufferGeometry): THREE.BufferGeometry {
  const frente = frenteDe(corpo);
  const l: THREE.BufferGeometry[] = [], poe = (f: (o: Obra) => void, mexe = 0, c?: [number, number, number]) => l.push(prende(oficina(f), OSSO.cabeca, mexe, c));
  const linha = 0x2b1712;
  for (const s of [1, -1]) {
    const [x, y] = [tr.olho[0] * s, tr.olho[1]], z = frente(x, y) + 0.022;
    poe((o) => o.em(x, y, z, () => o.cor(0x1b0f0c, 0.07).bola(0.115, 0, 0, 0, 1, 1.12, 0.62, 0, 0, 0, 14).cor(0xffffff, 1, 'liso', 1).bola(0.031, 0.032, 0.046, 0.058, 1, 1, 0.35, 0, 0, 0, 8).bola(0.015, -0.036, -0.036, 0.056, 1, 1, 0.35, 0, 0, 0, 6), 0.34 * s), 1, [x, y - 0.02, z]);
    poe((o) => o.em(x, y - 0.045, z + 0.062, () => o.cor(linha, 0.7).aro(0.09, 0.018, 0, 0, 0, 0, 0, Math.PI * 0.1, Math.PI * 0.8, 10, 1, 0.75), 0.34 * s), 2, [x, y, z]);
    if (tr.nariz !== 'bolinha') { const nx = 0.095 * s; poe((o) => o.cor(tr.tom, 0.4).bola(0.036, nx, 1.415, frente(nx, 1.415) + 0.01, 1, 0.72, 0.4, 0, 0, -0.35 * s, 9)); }
  }
  const t = tr.tam ?? 1;
  if (tr.nariz === 'bolinha') poe((o) => o.cor(tr.tom, 0.35).bola(0.062 * t, 0, 1.345, frente(0, 1.345) + 0.028, 1.15, 0.78, 0.7, 0, 0, 0, 12));
  const p: [number, number, number][] = [];
  for (let i = -5; i <= 5; i++) { const x = (i / 5) * 0.15, y = 1.19 + Math.abs(x) * 0.12 - 0.05 * Math.sin((Math.abs(x) / 0.15) * Math.PI); p.push([x, y, frente(x, y) + 0.014]); }
  poe((o) => o.cor(linha, 0.7).fio(p, 0.016, 20), 4, [0, 1.19, frente(0, 1.19) - 0.1]);
  poe((o) => o.cor(linha, 0.7).fio([1.2, 1.24, 1.29].map((y) => [0, y, frente(0, y) + 0.014]), 0.013, 5));
  const z = frente(0, 1.115) - 0.012;
  poe((o) => { o.cor(0x5a1a1c, 0.8).bola(0.12, 0, 1.115, z, 1, 1, 0.45, 0, 0, 0, 12).cor(0xf07d86, 0.5).bola(0.075, 0, 1.06, z + 0.032, 1, 0.6, 0.4, 0, 0, 0, 10); }, 3, [0, 1.15, z]);
  return mergeGeometries(l);
}

function molde(raca: Raca): Molde {
  const ja = moldes.get(raca);
  if (ja) return ja;
  const { buf, h, o } = dados!, f = h[raca], n = f.n, tr = TRACOS[raca];
  const g = new THREE.InstancedBufferGeometry();
  const inteiro = new Int16Array(buf, o + f.pos, n * 3), nor = new Int8Array(buf, o + f.nor, n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(inteiro, (v) => (v / 32767) * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor, (v) => v / 127), 3));
  const cor = (i: number) => new THREE.BufferAttribute(Float32Array.from(new Uint8Array(buf, o + i, n * 3), (v) => (v / 255) ** 2), 3);
  const cores: Molde['cores'] = { '': cor(f.cor) };
  for (const k in f.cores) cores[k] = cor(f.cores[k]);
  g.setAttribute('color', cores['']);
  g.setAttribute('aPelo', new THREE.BufferAttribute(new Uint8Array(buf, o + f.pelo, n), 1, true));
  const [oo, pp] = [new Uint8Array(buf, o + f.osso, n * 2), new Uint8Array(buf, o + f.peso, n)];
  const [si, sw, zona] = [new Uint8Array(n * 4), new Float32Array(n * 4), new Float32Array(n * 3)];
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const b = oo[i * 2 + k], w = k ? 1 - pp[i] / 255 : pp[i] / 255;
    si[i * 4 + k] = b; sw[i * 4 + k] = w;
    if (b === 4 || b === 5) zona[i * 3] += w; else if (b >= 1 && b <= 3) zona[i * 3 + 1] += w; else if (b >= 6) zona[i * 3 + 2] += w;
  }
  // o rabo (o que sai do contorno do corpo, por trás) não leva pano nem engorda com a barriga
  const LARGO = [0.68, 0.69, 0.68, 0.67, 0.61, 0.56, 0.55], FUNDO = [0.57, 0.58, 0.57, 0.56, 0.52, 0.49, 0.45], pos = g.attributes.position;
  if (raca !== 'tartaruga') for (let i = 0; i < n; i++) {
    const y = pos.getY(i); if (y > 1 || zona[i * 3] > 0.2 || zona[i * 3 + 2] > 0.4) continue;
    const k = Math.min(5.999, Math.max(0, (y - 0.35) / 0.1)), q = Math.floor(k), l = LARGO[q] + (LARGO[q + 1] - LARGO[q]) * (k - q), f2 = FUNDO[q] + (FUNDO[q + 1] - FUNDO[q]) * (k - q);
    if (pos.getZ(i) < 0.1 && Math.hypot(pos.getX(i) / l, pos.getZ(i) / f2) > 1.13) zona[i * 3 + 1] = 1;
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setAttribute('aZona', new THREE.BufferAttribute(zona, 3));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o + f.ind, f.t), 1));
  dobra(g);
  g.setAttribute('aL', camadas);
  g.userData.liso = !tr.pelo; g.instanceCount = tr.pelo ? quantas : 1;
  corpos.push(g);
  const [x, y, z] = tr.orelha;
  const m: Molde = { raca, tr, corpo: g, cores, pivos: PIVOS.map((p, i) => (i === 2 ? [x, y, z] : i === 3 ? [-x, y, z] : p)), rosto: fazRosto(tr, g) };
  moldes.set(raca, m);
  return m;
}
/** Outra pelagem da mesma raça: divide tudo, menos a cor. */
const pelagens = new Map<string, THREE.InstancedBufferGeometry>();
function vestida(m: Molde, cor: string): THREE.InstancedBufferGeometry {
  if (!cor || !m.cores[cor]) return m.corpo;
  const id = m.raca + cor;
  let g = pelagens.get(id);
  if (!g) {
    g = new THREE.InstancedBufferGeometry();
    for (const k in m.corpo.attributes) g.setAttribute(k, k === 'color' ? m.cores[cor] : m.corpo.attributes[k]);
    g.setIndex(m.corpo.index); g.userData = m.corpo.userData; g.instanceCount = m.corpo.instanceCount;
    corpos.push(g); pelagens.set(id, g);
  }
  return g;
}

/** Até onde vai a frente do corpo parado em cada ponto (x, y), para encostar botão, bolso e óculos. */
export const frenteDoBicho = (raca: Raca): ((x: number, y: number) => number) => frenteDe(molde(raca).corpo);

export interface Roupinha { jeito: 1 | 2 | 3; cor: number; barra?: number; /** Até onde desce a manga e a barra (a túnica das histórias é comprida). */ manga?: number; pe?: number; /** Listrada de todas as cores. */ listras?: boolean }
/** Uma peça presa num osso. `solta` só aparece quando o morador pede (água do regador, por exemplo). */
export interface Peca {
  osso: number; faz: (o: Obra) => void; solta?: [number, number, number];
  /** Coisa na mão: é montada em pé, com a palma na origem, nesta pose. */
  pose?: (p: Pose) => void;
}

export class Bicho {
  readonly raiz = Object.assign(new THREE.Group(), { name: 'gente' });
  readonly olhar = new THREE.Vector2();
  feliz = true;
  triste = false;
  /** Nas brigas: bate o pé de bravo, ou fica preocupado. */
  careta: '' | 'bravo' | 'aflito' = '';
  dorme = false;
  /** 0 a 1: sentado no chão ou no banco. */
  senta = 0;
  reza = false;
  /** Quanto aparece da peça solta. */
  solta = 0;
  /** Cabeça um pouco maior nas crianças. */
  cabeca = 1;
  private ossos: THREE.Bone[] = [];
  private pes = { peE: new THREE.Vector3(), peD: new THREE.Vector3() };
  private vivo = { value: new THREE.Vector4() };
  private ar = { value: 0 };
  private mov = new Movimento();
  private f: Fazendo = { olharX: 0, olharY: 0, andando: 0, triste: 0, dorme: 0, feliz: 1, reza: 0, joelho: 0, medo: 0, raiva: 0, carinho: 0, aceno: 0, recusa: 0, fala: 0, mastiga: 0, pede: 0, sentada: 0, ato: null, salto: -1, tam: 1 };
  private ato: { nome: Ato; t: number } | null = null;
  private falando = 0;
  private acenando = 0;
  private carinho = 0;
  private salto = -1;
  private piscar = 1 + Math.random() * 3;
  private t = Math.random() * 9;
  private tr: Traco;
  private malha: THREE.SkinnedMesh;
  private extras: THREE.SkinnedMesh;
  private esq: THREE.Skeleton;

  constructor(readonly raca: Raca, cor = '', roupa?: Roupinha, coisas: Peca[] = [], tinge = 0xffffff) {
    const m = molde(raca), tr = (this.tr = m.tr);
    this.mov.quem = 'povo';
    this.ossos = PIVOS.map(() => new THREE.Bone());
    this.ossos.forEach((b, i) => { const p = PAIS[i], o = p >= 0 ? m.pivos[p] : [0, 0, 0]; b.position.set(m.pivos[i][0] - o[0], m.pivos[i][1] - o[1], m.pivos[i][2] - o[2]); if (p >= 0) this.ossos[p].add(b); });
    this.raiz.add(this.ossos[0]);
    this.pes.peE.copy(this.ossos[6].position); this.pes.peD.copy(this.ossos[7].position);
    this.ossos[0].updateMatrixWorld(true);
    this.esq = new THREE.Skeleton(this.ossos);
    const parados = this.ossos.map((b) => b.matrixWorld.clone());
    const c = (n: number) => new THREE.Color(n);
    const manga = roupa?.jeito === 3 ? 0.01 : 0.27;
    const mp = pelo({ uPelo: { value: tr.pelo }, uFio: { value: tr.fio }, uAr: this.ar, uVeste: { value: roupa?.jeito ?? 0 }, uCorte: { value: new THREE.Vector4(roupa?.manga ?? manga, roupa?.pe ?? 0.3, 0, 0) }, uListra: { value: roupa?.listras ? 1 : 0 }, uGuax: { value: cor === 'guaxinim' ? 1 : 0 }, uGola: { value: new THREE.Vector3(0.1, 0.24, 1) }, uCor: { value: c(roupa?.cor ?? 0xffffff) }, uBarra: { value: c(roupa?.barra ?? roupa?.cor ?? 0xffffff) } });
    mp.color.set(tinge);
    const g = vestida(m, cor);
    this.malha = new THREE.SkinnedMesh(g, mp);
    // na sombra basta a pele, sem as camadas do pelo
    let antes = 1;
    this.malha.onBeforeShadow = () => { antes = g.instanceCount; g.instanceCount = 1; };
    this.malha.onAfterShadow = () => { g.instanceCount = antes; };
    const partes = [m.rosto, ...coisas.map((p) => { const q = oficina(p.faz); const c = p.solta && new THREE.Vector3(...p.solta); if (p.pose) { const v = this.naPalma(p.osso, p.pose, parados[p.osso]); q.applyMatrix4(v); c?.applyMatrix4(v); } return prende(q, p.osso, c ? 5 : 0, c?.toArray()); })];
    this.extras = new THREE.SkinnedMesh(mergeGeometries(partes), pecas({ uVivo: this.vivo }));
    partes.slice(1).forEach((p) => p.dispose());
    for (const o of [this.malha, this.extras]) { o.bind(this.esq, new THREE.Matrix4()); o.frustumCulled = false; o.receiveShadow = true; o.raycast = () => {}; envolve(o); this.raiz.add(o); }
    this.malha.castShadow = true;
    this.extras.renderOrder = 1;
  }

  /** Leva o que foi montado em volta da palma, na pose, para o corpo esculpido. */
  private naPalma(osso: number, pose: (p: Pose) => void, parado: THREE.Matrix4): THREE.Matrix4 {
    const b = this.ossos[osso], mov = new Movimento(), [corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD] = this.ossos;
    mov.jeito = pose; mov.ja({ ...this.f, olharX: 0, feliz: 0 }); mov.aplica({ corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD }, this.pes, 1);
    this.ossos[0].updateMatrixWorld(true);
    const l = osso === OSSO.maoE ? 1 : -1, palma = b.localToWorld(new THREE.Vector3(0.25 * l, -0.17, 0.13));
    return parado.clone().multiply(b.matrixWorld.clone().invert()).multiply(new THREE.Matrix4().makeTranslation(palma));
  }
  set jeito(f: ((p: Pose) => void) | null) { this.mov.jeito = f; }
  osso(i: number): THREE.Bone { return this.ossos[i]; }
  falar(s: number): void { this.falando = s; }
  get fala(): number { return this.falando; }
  acenar(s = 1.9): void { this.acenando = s; }
  acariciar(): void { this.carinho = 0.9; }
  /** O corpo sente uma parada brusca. */ freia(q = 1.3): void { this.mov.tranco(q); }
  pular(): void { if (this.salto < 0) this.salto = 0; }
  agir(nome: Ato): void { if (!this.ato) this.ato = { nome, t: 0 }; }
  get agindo(): boolean { return !!this.ato || this.acenando > 0 || this.salto >= 0; }

  /** `andando` 0 a 1 e o ritmo do passo. */
  atualizar(dt: number, andando = 0, ritmo = 1.2): void {
    const f = this.f; this.t += dt;
    const vai = (c: 'olharX' | 'olharY' | 'andando' | 'triste' | 'dorme' | 'feliz' | 'reza' | 'aceno' | 'fala' | 'sentada' | 'raiva' | 'carinho', a: number, v: number) => { f[c] += (a - f[c]) * (1 - Math.exp(-dt * v)); };
    this.falando = Math.max(0, this.falando - dt); this.acenando = Math.max(0, this.acenando - dt); this.carinho = Math.max(0, this.carinho - dt);
    if (this.salto >= 0) { this.salto += dt; if (this.salto > SALTO.agacha + SALTO.ar) this.salto = -1; }
    vai('olharX', this.olhar.x, 5); vai('olharY', this.olhar.y, 5); vai('andando', andando, 9); vai('triste', this.triste ? 1 : this.careta === 'aflito' ? 0.45 : 0, 3); vai('raiva', +(this.careta === 'bravo' && this.falando <= 0), 5); vai('carinho', +(this.carinho > 0.2), 8); vai('dorme', +this.dorme, 3); vai('feliz', +(this.feliz && !this.triste && !this.dorme && !this.careta) * 0.35, 3);
    vai('reza', +this.reza, 5); vai('aceno', +(this.acenando > 0.25), 10); vai('fala', +(this.falando > 0.15), 6);
    f.salto = this.salto;
    let boca = this.falando > 0 ? 0.18 + 0.5 * Math.abs(Math.sin(this.t * 9.5) * Math.sin(this.t * 5.3 + 1)) : 0, fecha = this.dorme || f.reza > 0.4 || this.salto > 0.3 || f.carinho > 0.5;
    if (this.ato) {
      this.ato.t += dt; const u = this.ato.t / DURA[this.ato.nome];
      if (u >= 1) this.ato = null;
      else if (['danca', 'gira'].includes(this.ato.nome)) boca = 0.45;
      else if (['palmas', 'comemora'].includes(this.ato.nome)) { boca = 0.6; fecha ||= u > 0.12 && u < 0.8; } else if (['espreguica', 'boceja', 'coca'].includes(this.ato.nome)) fecha ||= u > 0.15 && u < 0.75;
    }
    f.ato = this.ato;
    this.mov.passo(f, dt, ritmo);
    const [corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD] = this.ossos;
    this.mov.aplica({ corpo, cabeca, orE, orD, brE, brD, peE, peD, peito, anE, anD }, this.pes, 1);
    if (this.senta > 0) { corpo.position.y -= 0.13 * this.senta; for (const p of [peE, peD]) { p.rotation.x -= 1.25 * this.senta; p.position.z += 0.16 * this.senta; p.position.y += 0.1 * this.senta; } }
    cabeca.scale.setScalar(this.cabeca);
    this.ar.value = this.mov.ar;
    this.piscar -= dt; if (this.piscar < -0.12) this.piscar = 1.8 + Math.random() * 3.6;
    const v = this.vivo.value, k = (q: number) => 1 - Math.exp(-dt * q);
    v.x += (+(fecha || this.piscar < 0) - v.x) * k(32); v.y += (boca - v.y) * k(20); v.z = this.solta;
    v.w = Math.max(this.f.triste, this.f.raiva);
  }
  /** Onde ficam os olhos, para pôr sobrancelha. */
  get olho(): { x: number; y: number; z: number; tom: number } { const [x, y] = this.tr.olho; return { x, y, z: frenteDe(this.malha.geometry)(x, y + 0.13), tom: this.tr.tom }; }
  dispose(): void { this.raiz.removeFromParent(); this.extras.geometry.dispose(); (this.extras.material as THREE.Material).dispose(); (this.malha.material as THREE.Material).dispose(); this.esq.dispose(); }
}
pelagemDaRua(5);
