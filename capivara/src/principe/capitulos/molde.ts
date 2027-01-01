/** Os bichos esculpidos dos capítulos (ferramentas/canguru.py e panda.py): lê o arquivo, veste a pelagem e monta os ossos. */
import * as THREE from 'three';
import { baixa } from '../../baixa';
import { Obra } from '../../festas/obra';

const CAMADAS = 5;
interface Ficha { n: number; t: number; pos: number; nor: number; cor: number; pelo: number; osso: number; peso: number; ind: number; ossos: [string, number, [number, number, number]][] }
export interface Molde { g: THREE.InstancedBufferGeometry; ossos: Ficha['ossos'] }
const vindo = new Map<string, Promise<Molde>>();
/** Baixa uma vez só; se a internet cair no meio, a próxima chamada tenta de novo. */
export function buscaMolde(url: string): Promise<Molde> {
  let q = vindo.get(url); if (q) return q;
  q = baixa(url).then((buf) => {
    const k = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, k))) as Ficha, o = 4 + k, n = h.n, g = new THREE.InstancedBufferGeometry(), A = (a: THREE.TypedArray, t: number, nn = false): THREE.BufferAttribute => new THREE.BufferAttribute(a, t, nn);
    g.setAttribute('position', A(Float32Array.from(new Int16Array(buf, o + h.pos, n * 3), (v) => (v / 32767) * 2.5), 3)); g.setAttribute('normal', A(new Int8Array(buf, o + h.nor, n * 3), 3, true)); g.setAttribute('color', A(Float32Array.from(new Uint8Array(buf, o + h.cor, n * 3), (v) => (v / 255) ** 2), 3)); g.setAttribute('aPelo', A(new Uint8Array(buf, o + h.pelo, n), 1, true));
    g.setAttribute('skinIndex', A(new Uint8Array(buf, o + h.osso, n * 4), 4)); g.setAttribute('skinWeight', A(new Uint8Array(buf, o + h.peso, n * 4), 4, true)); g.setIndex(A(new Uint16Array(buf, o + h.ind, h.t), 1)); g.setAttribute('aL', new THREE.InstancedBufferAttribute(Float32Array.from({ length: CAMADAS }, (_, i) => i / (CAMADAS - 1)), 1)); g.instanceCount = CAMADAS; g.computeBoundingSphere(); g.boundingSphere!.radius *= 1.3; return { g, ossos: h.ossos };
  }).catch((e) => { vindo.delete(url); throw e; });
  vindo.set(url, q); return q;
}
const H1 = 'float h1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }';
/** Pelo em camadas: o comprimento, para onde ele cai e quantos fios por medida. */
function pelagem(comp: number, cai: [number, number, number], fios: number): THREE.MeshStandardMaterial {
  const f = (v: number): string => v.toFixed(4), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, alphaToCoverage: true }); m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPelo, aL; varying vec3 vRep; varying float vPelo, vL;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvRep = position; vL = aL; vPelo = aPelo; { float c = ${f(comp)} * aPelo; transformed += normal * (aL * c) + vec3(${cai.map(f).join(',')}) * (aL * aL * c); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRep; varying float vPelo, vL; ${H1}`).replace('#include <color_fragment>', `#include <color_fragment>
      float fio = .5; if (vL > 0.) { vec3 q = mat3(.36,.48,-.8, -.8,.6,0., .48,.64,.6) * vRep * ${f(fios)}, id = floor(q), c = fract(q) - .5 - (vec3(h1(id + 3.1), h1(id + 7.7), h1(id + 11.3)) - .5) * .5; fio = h1(id); float fino = 1. - vL / (fio * .55 + .5); if (vPelo < .06 || fino <= 0.) discard; float ra = .28 + .5 * fino, dc = length(c); diffuseColor.a = 1. - smoothstep(ra - fwidth(dc), ra + fwidth(dc), dc); if (diffuseColor.a < .05) discard; }
      diffuseColor.rgb *= mix(mix(.80, 1., 1. - min(1., vPelo * 1.3)), 1.12, vL) * (.95 + .1 * fio);`).replace('#include <opaque_fragment>', `float borda = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += diffuseColor.rgb * vec3(1., .82, .6) * borda * .3 * (.35 + .65 * vL);\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `molde-pelo-${comp}-${fios}`; return m;
}
export const peca = (f: (o: Obra) => void): THREE.Group => { const o = new Obra(); f(o); return o.fecha(); };
/** A malha com os ossos no lugar, e onde cada osso descansa. */
export function veste(m: Molde, comp: number, cai: [number, number, number], fios: number): { corpo: THREE.SkinnedMesh; o: Record<string, THREE.Bone>; casa: Record<string, THREE.Vector3>; solta(): void } {
  const o: Record<string, THREE.Bone> = {}, casa: Record<string, THREE.Vector3> = {}, l = m.ossos.map(([n, pai, p]) => { const b = new THREE.Bone(), d = new THREE.Vector3(...p); b.name = n; if (pai >= 0) d.sub(new THREE.Vector3(...m.ossos[pai][2])); b.position.copy(d); o[n] = b; casa[n] = d.clone(); return b; }); m.ossos.forEach(([, pai], i) => { if (pai >= 0) l[pai].add(l[i]); });
  const corpo = new THREE.SkinnedMesh(m.g, pelagem(comp, cai, fios)); corpo.add(l[0]); corpo.bind(new THREE.Skeleton(l)); corpo.castShadow = corpo.receiveShadow = true; corpo.raycast = () => {};
  return { corpo, o, casa, solta: () => { (corpo.material as THREE.Material).dispose(); corpo.skeleton.dispose(); } };
}
