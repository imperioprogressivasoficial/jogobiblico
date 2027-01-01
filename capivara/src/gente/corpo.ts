/** O corpo da gente da história (Leleco, Tom e Crisinhe): uma malha só, com ossos, num arquivo pequeno feito por ferramentas/gente.py. */
import * as THREE from 'three';
import { baixa } from '../baixa';
import { economia } from '../leve/economia';
import { tinta, uniforme, type Medidas, type Uni } from './tinta';

export type Nome = 'leleco' | 'tom' | 'crisinhe';
type Tipo = 'i2' | 'u2' | 'i1' | 'u1';
/** Onde começa e acaba cada peça na lista de pontos. */
export type Partes = Record<string, [number, number]>;
interface Cabeca { nome: string; rosto: Medidas; ossos: [string, number, [number, number, number]][]; pecas: Partes; partes: Record<string, [number, number, Tipo]> }
const LE = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array };

/** Baixa um arquivo de ferramentas/gente.py. Nos celulares simples a mesma malha usa a lista leve (um terço dos triângulos). */
export async function le(nome: string, base = './modelos/'): Promise<{ g: THREE.BufferGeometry; h: Cabeca; tatu: Uint8Array | null }> {
  const buf = await baixa(`${base}gente_${nome}.bin`), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Cabeca;
  const parte = (k: string) => { const [o, q, t] = h.partes[k]; return new LE[t](buf, 4 + n + o, q); };
  const g = new THREE.BufferGeometry(), pos = Float32Array.from(parte('pos'), (v) => (v / 32767) * 2.2);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(parte('nor'), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(parte('cor'), 3, true));
  g.setAttribute('aMat', new THREE.BufferAttribute(parte('mat'), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(parte('osso'), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(parte('peso'), 4, true));
  g.setIndex(new THREE.BufferAttribute(parte(economia.leve ? 'leve' : 'ind'), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2);
  return { g, h, tatu: h.partes.tatu ? new Uint8Array(parte('tatu')) : null };
}
export interface Corpo { malha: THREE.SkinnedMesh; ossos: Record<string, THREE.Bone>; uni: Uni; rosto: Medidas; pecas: Partes }
/** Baixa e monta. */
export async function corpo(nome: string, base?: string): Promise<Corpo> {
  const { g, h, tatu } = await le(nome, base), lista = h.ossos.map(([nome_]) => Object.assign(new THREE.Bone(), { name: nome_ })), ossos: Record<string, THREE.Bone> = {};
  h.ossos.forEach(([nome_, p, o], i) => { const q = p < 0 ? [0, 0, 0] : h.ossos[p][2]; lista[i].position.set(o[0] - q[0], o[1] - q[1], o[2] - q[2]); if (p >= 0) lista[p].add(lista[i]); ossos[nome_] = lista[i]; });
  const uni = uniforme(h.rosto);
  if (tatu) { const t = new THREE.DataTexture(tatu, 128, 256, THREE.RedFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; uni.uTatu.value = t; }
  const malha = veste(g, tinta(uni)); lista[0].updateMatrixWorld(true);
  malha.add(lista[0]); malha.bind(new THREE.Skeleton(lista), new THREE.Matrix4()); malha.name = nome;
  return { malha, ossos, uni, rosto: h.rosto, pecas: h.pecas };
}
/** Uma malha de gente; com `dono`, ela usa os ossos dele. */
export function veste(g: THREE.BufferGeometry, m: THREE.Material, dono?: THREE.SkinnedMesh): THREE.SkinnedMesh {
  const x = new THREE.SkinnedMesh(g, m); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; x.raycast = () => {};
  if (dono) { x.bind(dono.skeleton, dono.bindMatrix); dono.add(x); } return x;
}
/** Separa a lista de triângulos em duas: os que `fica` aceita e os outros. */
export function separa(g: THREE.BufferGeometry, fica: (i: number, a: number, b: number) => boolean): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const I = g.index!.array, s: number[] = [], n: number[] = []; for (let i = 0; i < I.length; i += 3) (fica(I[i], I[i + 1], I[i + 2]) ? s : n).push(I[i], I[i + 1], I[i + 2]);
  return [s, n].map((l) => { const x = new THREE.BufferGeometry(); for (const k in g.attributes) x.setAttribute(k, g.attributes[k]); x.setIndex(new THREE.BufferAttribute(new Uint16Array(l), 1)); x.boundingSphere = g.boundingSphere; return x; }) as [THREE.BufferGeometry, THREE.BufferGeometry];
}
