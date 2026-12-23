import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import natureUrl from '../../assets/kit/nature.glb?url';

/**
 * Pacote profissional de natureza (Quaternius "Stylized Nature MegaKit", licença CC0),
 * convertido no Blender para um único .glb com um objeto por peça: árvores, pinheiros,
 * arbustos, pedras, capim, flores, samambaias. Substitui as árvores e pedras feitas em código.
 */
export type KitPiece =
  | 'tree_a' | 'tree_b' | 'tree_c' | 'tree_d' | 'twisted_a' | 'twisted_b' | 'pine_a' | 'pine_b'
  | 'bush_a' | 'bush_b' | 'rock_a' | 'rock_b' | 'rock_c' | 'grass_a' | 'grass_b'
  | 'flower_a' | 'flower_b' | 'fern' | 'plant' | 'clover' | 'path_a' | 'pebble';

let pieces: Map<string, THREE.Object3D> | null = null;
let loading: Promise<void> | null = null;

/** Começa a baixar o pacote (uma vez só). */
export function loadNatureKit(): Promise<void> {
  if (!loading) {
    loading = new GLTFLoader()
      .loadAsync(natureUrl)
      .then((gltf) => {
        const map = new Map<string, THREE.Object3D>();
        for (const child of [...gltf.scene.children]) {
          child.position.set(0, 0, 0);
          child.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            m.castShadow = true;
            m.receiveShadow = true;
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            for (const mat of mats) {
              const s = mat as THREE.MeshStandardMaterial;
              // folhas são recortes com transparência: alphaTest evita bordas quadradas
              if (s.map && s.transparent) {
                s.transparent = false;
                s.alphaTest = 0.5;
              }
              s.side = THREE.DoubleSide;
              s.roughness = 1;
              s.metalness = 0;
            }
          });
          map.set(child.name, child);
        }
        pieces = map;
      })
      .catch((e) => {
        console.warn('[natureKit] falhou', e);
      });
  }
  return loading;
}

export const natureKitReady = (): boolean => pieces !== null;

/** Uma cópia da peça (compartilha malha e material; barato). */
export function kitPiece(name: KitPiece): THREE.Object3D | null {
  const src = pieces?.get(name);
  return src ? src.clone(true) : null;
}

/** Peças usadas na beira da estrada e no fundo, com peso de sorteio e escala. */
export const KIT_NEAR: { id: KitPiece; w: number; s: [number, number] }[] = [
  { id: 'bush_a', w: 4, s: [0.8, 1.1] },
  { id: 'bush_b', w: 3, s: [0.8, 1.1] },
  { id: 'rock_a', w: 2, s: [0.35, 0.55] },
  { id: 'rock_b', w: 2, s: [0.35, 0.55] },
  { id: 'rock_c', w: 1, s: [0.35, 0.5] },
  { id: 'tree_a', w: 3, s: [0.65, 0.8] },
  { id: 'tree_b', w: 3, s: [0.65, 0.8] },
  { id: 'plant', w: 2, s: [0.8, 1.0] },
];
export const KIT_FAR: { id: KitPiece; w: number; s: [number, number] }[] = [
  { id: 'tree_a', w: 3, s: [0.9, 1.2] },
  { id: 'tree_b', w: 3, s: [0.9, 1.2] },
  { id: 'tree_c', w: 2, s: [0.8, 1.0] },
  { id: 'tree_d', w: 2, s: [0.8, 1.0] },
  { id: 'pine_a', w: 2, s: [1.0, 1.3] },
  { id: 'pine_b', w: 2, s: [1.0, 1.3] },
  { id: 'twisted_a', w: 1, s: [0.45, 0.55] },
  { id: 'twisted_b', w: 1, s: [0.45, 0.55] },
  { id: 'rock_c', w: 1, s: [0.8, 1.1] },
];
/** Capim, flores e samambaias espalhados no gramado, perto da estrada. */
export const KIT_GROUND: KitPiece[] = ['grass_a', 'grass_b', 'grass_a', 'flower_a', 'flower_b', 'fern', 'clover', 'grass_b'];
