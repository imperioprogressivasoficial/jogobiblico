/** O corpo da gente da história (Leleco, Tom e Crisinhe): uma malha só, com ossos, num arquivo pequeno feito por ferramentas/gente.py. */
import * as THREE from 'three';
import { baixa } from '../baixa';
import { economia } from '../leve/economia';
import { tinta, uniforme, type Medidas, type Uni } from './tinta';

export type Nome = 'leleco' | 'tom' | 'crisinhe';
type Tipo = 'i2' | 'u2' | 'i1' | 'u1';
interface Cabeca { nome: Nome; rosto: Medidas; ossos: [string, number, [number, number, number]][]; partes: Record<string, [number, number, Tipo]> }
const LE = { i2: Int16Array, u2: Uint16Array, i1: Int8Array, u1: Uint8Array };

export interface Corpo { malha: THREE.SkinnedMesh; ossos: Record<string, THREE.Bone>; uni: Uni; rosto: Medidas }
/** Baixa e monta. Nos celulares simples a mesma malha usa a lista leve (um terço dos triângulos). */
export async function corpo(nome: string, base = './modelos/'): Promise<Corpo> {
  const buf = await baixa(`${base}gente_${nome}.bin`), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Cabeca;
  const le = (k: string) => { const [o, q, t] = h.partes[k]; return new LE[t](buf, 4 + n + o, q); };
  const g = new THREE.BufferGeometry(), pos = Float32Array.from(le('pos'), (v) => (v / 32767) * 2.2);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(le('nor'), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(le('cor'), 3, true));
  g.setAttribute('aMat', new THREE.BufferAttribute(le('mat'), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(le('osso'), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(le('peso'), 4, true));
  g.setIndex(new THREE.BufferAttribute(le(economia.leve ? 'leve' : 'ind'), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2);
  const lista = h.ossos.map(([nome_]) => Object.assign(new THREE.Bone(), { name: nome_ })), ossos: Record<string, THREE.Bone> = {};
  h.ossos.forEach(([nome_, p, o], i) => { const q = p < 0 ? [0, 0, 0] : h.ossos[p][2]; lista[i].position.set(o[0] - q[0], o[1] - q[1], o[2] - q[2]); if (p >= 0) lista[p].add(lista[i]); ossos[nome_] = lista[i]; });
  const uni = uniforme(h.rosto);
  if (h.partes.tatu) { const t = new THREE.DataTexture(new Uint8Array(le('tatu')), 128, 256, THREE.RedFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; uni.uTatu.value = t; }
  const malha = new THREE.SkinnedMesh(g, tinta(uni)); lista[0].updateMatrixWorld(true);
  malha.add(lista[0]); malha.bind(new THREE.Skeleton(lista), new THREE.Matrix4()); malha.frustumCulled = false; malha.castShadow = malha.receiveShadow = true; malha.raycast = () => {}; malha.name = nome;
  return { malha, ossos, uni, rosto: h.rosto };
}
