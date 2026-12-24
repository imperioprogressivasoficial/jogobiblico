import * as THREE from 'three';
import { Rng } from '../rng';
import { Sheep } from '../models/Sheep';
import { buildPatch, natureMaterial, type KitPiece, type Placement } from './natureKit';

/**
 * CAMPO DE BELÉM — o lugar onde o Davi fica no lobby e na abertura.
 *
 * Cenário montado à mão com as peças do pacote de natureza: a oliveira velha, a trilha que
 * sobe para as colinas, pedras, flores e o bosque ao longe. O Davi fica na origem olhando
 * para -z e a câmera olha para +z; na tela, +x é a ESQUERDA.
 */

/** Centro da trilha para cada z: sai dos pés do Davi e serpenteia até as colinas. */
export const lobbyTrail = (z: number): number => Math.sin(z * 0.13) * Math.min(3.4, Math.max(0, z) * 0.22) - Math.max(0, z - 26) * 0.12;
const trailHalf = (z: number): number => (z < 0 ? 0.95 : 0.95 + Math.min(0.35, z * 0.03)) + Math.sin(z * 0.9) * 0.08;

/** Altura do chão: plano em volta do Davi, colinas suaves depois. */
export function lobbyGround(x: number, z: number): number {
  const d = Math.hypot(x, z);
  const k = THREE.MathUtils.smoothstep(d, 8, 46);
  const roll = Math.sin(x * 0.085 + 1.2) * 1.5 + Math.cos(z * 0.1 + x * 0.045) * 1.2 + Math.sin((x + z) * 0.21) * 0.35;
  return k * (roll + 2.6 + d * 0.035);
}

/** Onde ficam as ovelhas do rebanho em volta do Davi. */
const FLOCK: { x: number; z: number; ry: number }[] = [
  { x: -1.95, z: 4.1, ry: 0.85 },
  { x: -2.75, z: 9.2, ry: 2.9 },
  { x: 2.8, z: 6.3, ry: 1.9 },
];

const GRASS = new THREE.Color('#7da352');
const GRASS_SUN = new THREE.Color('#a9bd62');
const GRASS_DARK = new THREE.Color('#5f8a45');
const DIRT = new THREE.Color('#c0a176');
const DIRT_DARK = new THREE.Color('#a38259');

export class LobbySet {
  readonly root = new THREE.Group();
  private flock: { sheep: Sheep; wait: number; up: boolean }[] = [];

  constructor() {
    this.root.visible = false;
  }

  build(): void {
    if (this.root.children.length) return;
    const ground = new THREE.Mesh(groundGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
    ground.receiveShadow = true;

    const rng = new Rng(77);
    const near: Placement[] = [];
    const rest: Placement[] = [];
    const add = (list: Placement[], id: KitPiece, x: number, z: number, s: number, ry = rng.range(0, 6.28)) => list.push({ id, x, z, s, ry, y: lobbyGround(x, z) - 0.03 });

    // a oliveira velha, à esquerda, com pedras e flores no pé
    add(near, 'twisted_a', 3.7, 7.6, 0.33, 0.6);
    add(near, 'rock_a', 2.35, 4.6, 0.3, 0.4);
    add(near, 'rock_b', 2.9, 3.9, 0.2, 2.1);
    add(near, 'bush_b', 4.4, 6.0, 0.7);
    // à direita: pedra grande, arbusto e uma árvore que fecha o quadro
    add(near, 'rock_c', -2.9, 2.6, 0.4, 1.2);
    add(near, 'bush_a', -4.0, 4.0, 0.85);
    add(near, 'tree_b', -6.4, 9.5, 0.72, 1.0);
    add(near, 'tree_a', -8.6, 14, 0.85, 2.0);
    add(near, 'bush_b', -4.9, 7.8, 0.75);
    add(near, 'tree_a', 10.5, 15, 0.8, 0.3);
    add(near, 'bush_a', 6.6, 8.6, 0.9);
    // canteiros de flores
    for (const [cx, cz, n] of [[-1.9, 1.7, 5], [2.0, 2.4, 5], [-3.2, 6.2, 4], [3.0, 9, 4]] as const) {
      for (let i = 0; i < n; i++) add(near, i % 2 ? 'flower_a' : 'flower_b', cx + rng.range(-0.7, 0.7), cz + rng.range(-0.6, 0.6), rng.range(0.2, 0.32));
    }
    // capim que contorna a trilha e cobre o campo perto da câmera
    for (let i = 0; i < 230; i++) {
      const z = i < 90 ? rng.range(-2.6, 4) : rng.range(3, 19);
      const side = i % 2 ? 1 : -1;
      const x = lobbyTrail(z) + side * (trailHalf(z) + 0.02 + Math.pow(rng.next(), 1.5) * (2.4 + Math.max(0, z) * 0.4));
      const id: KitPiece = rng.pick((z < 3 ? ['grass_a', 'grass_a', 'grass_a', 'clover'] : ['grass_a', 'grass_a', 'grass_b', 'clover', 'fern']) as KitPiece[]);
      // baixinho em volta do Davi, para nunca tapar as pernas dele nas tomadas de lado
      const off = x - lobbyTrail(z);
      const filmPath = z > 7 && off > 1.2 && off < 4; // por aqui passa a câmera da abertura
      const s = Math.hypot(x, z) < 3.6 || filmPath ? rng.range(0.09, 0.15) : rng.range(0.2, 0.32) + Math.max(0, z) * 0.012;
      add(rest, id, x, z, id === 'fern' ? s * 0.8 : id === 'clover' ? s * 1.1 : s);
    }
    for (let i = 0; i < 22; i++) {
      const z = rng.range(-3, 16);
      add(rest, 'pebble', lobbyTrail(z) + (rng.chance(0.5) ? 1 : -1) * trailHalf(z) * rng.range(0.82, 1.15), z, rng.range(0.35, 0.8));
    }
    // bosque nas colinas
    const far: KitPiece[] = ['tree_a_far', 'tree_b_far', 'tree_a_far', 'tree_c_far', 'pine_a_far', 'pine_b_far', 'twisted_a_far'];
    for (let i = 0; i < 88; i++) {
      const a = rng.range(-1.35, 1.35);
      const d = 20 + Math.sqrt(rng.next()) * 48;
      const x = Math.sin(a) * d;
      const z = Math.cos(a) * d;
      if (Math.abs(x - lobbyTrail(z)) < 4 + d * 0.06) continue;
      const id = rng.pick(far);
      add(rest, id, x, z, (id === 'twisted_a_far' ? 0.48 : 1) * rng.range(0.85, 1.35));
    }

    const nearMesh = new THREE.Mesh(buildPatch(near), natureMaterial);
    nearMesh.castShadow = nearMesh.receiveShadow = true;
    const restMesh = new THREE.Mesh(buildPatch(rest), natureMaterial);
    restMesh.receiveShadow = true;
    this.root.add(ground, nearMesh, restMesh);

    for (const f of FLOCK) {
      const sheep = new Sheep();
      sheep.root.position.set(f.x, lobbyGround(f.x, f.z), f.z);
      sheep.root.rotation.y = f.ry;
      this.root.add(sheep.root);
      this.flock.push({ sheep, wait: 0, up: Math.random() < 0.5 });
    }
  }

  /** As ovelhas pastam e, de vez em quando, levantam a cabeça. */
  update(dt: number): void {
    for (const f of this.flock) {
      if ((f.wait -= dt) <= 0) {
        f.up = !f.up;
        f.wait = f.up ? 2 + Math.random() * 3 : 4 + Math.random() * 5;
        f.sheep.play(f.up ? 'Idle' : 'Graze', 0, 0.8);
      }
      f.sheep.update(dt);
    }
  }
}

/** Colinas de capim com a trilha de terra pintada na cor dos vértices (malha mais fina perto do Davi). */
function groundGeometry(): THREE.BufferGeometry {
  const N = 110;
  const g = new THREE.PlaneGeometry(2, 2, N, N);
  g.rotateX(-Math.PI / 2);
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const rng = new Rng(5);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i);
    const v = pos.getZ(i);
    const x = Math.sign(u) * (Math.abs(u) * 14 + Math.pow(Math.abs(u), 3) * 90);
    const z = 5 + Math.sign(v) * (Math.abs(v) * 16 + Math.pow(Math.abs(v), 3) * 90);
    pos.setXYZ(i, x, lobbyGround(x, z), z);
    const n = Math.sin(x * 0.35 + 2) * Math.cos(z * 0.28) * 0.5 + 0.5;
    c.copy(GRASS).lerp(GRASS_SUN, n * 0.6).lerp(GRASS_DARK, rng.range(0, 0.22));
    const t = 1 - THREE.MathUtils.smoothstep(Math.abs(x - lobbyTrail(z)), trailHalf(z) * 0.8, trailHalf(z) * 1.25);
    if (t > 0) c.lerp(DIRT_DARK.clone().lerp(DIRT, rng.range(0.55, 1)), t);
    c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
