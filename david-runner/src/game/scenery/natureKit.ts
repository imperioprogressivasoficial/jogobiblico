import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import natureUrl from '../../assets/kit/nature.glb?url';

/**
 * Pacote profissional de natureza (Quaternius "Stylized Nature MegaKit", licença CC0),
 * montado por ferramentas/arte/montar_kit_natureza.py num único .glb leve.
 *
 * Todas as peças dividem UMA textura e UM material. Por isso um canteiro inteiro
 * (dezenas de árvores, pedras e tufos) é juntado numa malha só e custa um desenho por quadro.
 * As versões "_far" são as árvores leves da mata do fundo.
 */
export type KitPiece =
  | 'tree_a' | 'tree_b' | 'tree_c' | 'tree_d' | 'twisted_a' | 'twisted_b' | 'pine_a' | 'pine_b'
  | 'tree_a_far' | 'tree_b_far' | 'tree_c_far' | 'pine_a_far' | 'pine_b_far' | 'twisted_a_far'
  | 'bush_a' | 'bush_b' | 'rock_a' | 'rock_b' | 'rock_c' | 'grass_a' | 'grass_b'
  | 'flower_a' | 'flower_b' | 'fern' | 'plant' | 'clover' | 'pebble' | 'mushroom';

/** Uma peça colocada no canteiro (posição no chão, giro e escala). */
export interface Placement {
  id: KitPiece;
  x: number;
  z: number;
  s: number;
  ry: number;
  y?: number;
}

const ATTRS = ['position', 'normal', 'uv', 'color'] as const;
const SIZE = { position: 3, normal: 3, uv: 2, color: 3 } as const;

interface PieceData {
  position: Float32Array;
  normal: Float32Array;
  uv: Float32Array;
  color: Float32Array;
  index: Uint32Array;
}

const pieces = new Map<string, PieceData>();
let loading: Promise<void> | null = null;
/** Relógio do vento, compartilhado por todo o cenário. */
const wind = { value: 0 };

/** Material único do pacote. */
export const natureMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 });
natureMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.drWind = wind;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float drWind;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
	{
		// brisa: quanto mais alto, mais balança (o pé fica parado)
		float drH = clamp( position.y, 0.0, 7.0 );
		float drP = drWind * 1.5 + position.x * 0.55 + position.z * 0.4;
		transformed.x += ( sin( drP ) + 0.4 * sin( drP * 2.3 ) ) * drH * 0.014;
		transformed.z += cos( drP * 0.8 ) * drH * 0.009;
	}`,
    );
  // folha é um cartão: os dois lados recebem a mesma luz (sem manchas escuras na copa)
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\n\tnormal = normalize( vNormal );',
  );
};
natureMaterial.customProgramCacheKey = () => 'dr-natureza';

export function updateWind(dt: number): void {
  wind.value += dt;
}

/** Copia um atributo para Float32 comum (o .glb guarda cores em inteiros normalizados). */
function readAttr(geo: THREE.BufferGeometry, name: string, size: number, m?: THREE.Matrix4): Float32Array {
  const a = geo.getAttribute(name);
  const out = new Float32Array(a.count * size);
  const v = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) {
    if (size === 2) {
      out[i * 2] = a.getX(i);
      out[i * 2 + 1] = a.getY(i);
      continue;
    }
    v.set(a.getX(i), a.getY(i), a.getZ(i));
    if (m && name === 'position') v.applyMatrix4(m);
    if (m && name === 'normal') v.transformDirection(m);
    v.toArray(out, i * 3);
  }
  return out;
}

/** Começa a baixar o pacote (uma vez só). */
export function loadNatureKit(): Promise<void> {
  loading ??= new GLTFLoader()
    .loadAsync(natureUrl)
    .then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const map = (m.material as THREE.MeshStandardMaterial).map;
        if (map && !natureMaterial.map) {
          map.anisotropy = 4;
          natureMaterial.map = map;
          natureMaterial.needsUpdate = true;
        }
        pieces.set(m.name, {
          position: readAttr(m.geometry, 'position', 3, m.matrixWorld),
          normal: readAttr(m.geometry, 'normal', 3, m.matrixWorld),
          uv: readAttr(m.geometry, 'uv', 2),
          color: readAttr(m.geometry, 'color', 3),
          index: Uint32Array.from(m.geometry.index!.array),
        });
        m.geometry.dispose();
      });
    })
    .catch((e) => {
      console.warn('[natureKit] falhou', e);
    });
  return loading;
}

export const natureKitReady = (): boolean => pieces.size > 0;

/** Junta todas as peças de um canteiro numa malha só. */
export function buildPatch(list: Placement[]): THREE.BufferGeometry {
  let nv = 0;
  let ni = 0;
  for (const p of list) {
    const d = pieces.get(p.id);
    if (!d) continue;
    nv += d.position.length / 3;
    ni += d.index.length;
  }
  const arr = {
    position: new Float32Array(nv * 3),
    normal: new Float32Array(nv * 3),
    uv: new Float32Array(nv * 2),
    color: new Float32Array(nv * 3),
  };
  const index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v0 = 0;
  let i0 = 0;
  for (const p of list) {
    const d = pieces.get(p.id);
    if (!d) continue;
    const c = Math.cos(p.ry);
    const s = Math.sin(p.ry);
    const n = d.position.length / 3;
    for (let i = 0; i < n; i++) {
      const o = (v0 + i) * 3;
      const k = i * 3;
      const x = d.position[k];
      const z = d.position[k + 2];
      arr.position[o] = (x * c + z * s) * p.s + p.x;
      arr.position[o + 1] = d.position[k + 1] * p.s + (p.y ?? 0);
      arr.position[o + 2] = (z * c - x * s) * p.s + p.z;
      const nx = d.normal[k];
      const nz = d.normal[k + 2];
      arr.normal[o] = nx * c + nz * s;
      arr.normal[o + 1] = d.normal[k + 1];
      arr.normal[o + 2] = nz * c - nx * s;
    }
    arr.uv.set(d.uv, v0 * 2);
    arr.color.set(d.color, v0 * 3);
    for (let i = 0; i < d.index.length; i++) index[i0 + i] = d.index[i] + v0;
    v0 += n;
    i0 += d.index.length;
  }
  const g = new THREE.BufferGeometry();
  for (const name of ATTRS) g.setAttribute(name, new THREE.BufferAttribute(arr[name], SIZE[name]));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  return g;
}

/** Peças de cada faixa, com peso de sorteio e escala. */
export interface KitChoice {
  id: KitPiece;
  w: number;
  s: [number, number];
}
/** Beira da estrada: perto da câmera, projetam sombra. */
export const KIT_NEAR: KitChoice[] = [
  { id: 'bush_a', w: 4, s: [0.8, 1.15] },
  { id: 'bush_b', w: 3, s: [0.8, 1.15] },
  { id: 'rock_a', w: 2, s: [0.35, 0.55] },
  { id: 'rock_b', w: 2, s: [0.35, 0.55] },
  { id: 'rock_c', w: 1, s: [0.35, 0.5] },
  { id: 'tree_a', w: 3, s: [0.65, 0.8] },
  { id: 'tree_b', w: 3, s: [0.65, 0.8] },
  { id: 'twisted_a', w: 1, s: [0.3, 0.36] },
  { id: 'plant', w: 1, s: [0.7, 0.9] },
];
/** Mata do fundo: versões leves. */
export const KIT_FAR: KitChoice[] = [
  { id: 'tree_a_far', w: 4, s: [0.9, 1.25] },
  { id: 'tree_b_far', w: 4, s: [0.9, 1.25] },
  { id: 'tree_c_far', w: 2, s: [0.8, 1.0] },
  { id: 'pine_a_far', w: 2, s: [1.0, 1.4] },
  { id: 'pine_b_far', w: 1, s: [1.0, 1.4] },
  { id: 'twisted_a_far', w: 2, s: [0.42, 0.55] },
];
/** Capim, flores e samambaias espalhados no gramado, perto da estrada. */
export const KIT_GROUND: KitPiece[] = ['grass_a', 'grass_a', 'grass_a', 'flower_a', 'flower_b', 'fern', 'clover', 'grass_b'];
