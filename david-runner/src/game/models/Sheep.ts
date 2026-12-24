import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import sheepUrl from '../../assets/bichos/ovelha.glb?url';
import { Materials } from './materials';

/**
 * Ovelha animada do rebanho do Davi (Quaternius "Farm Animals", CC0), com lã e rosto
 * acabados por ferramentas/arte/montar_ovelha.py. Olha para +x, como os outros bichos.
 */
export type SheepMove = 'Idle' | 'Graze' | 'Walk' | 'Run';

/** Velocidade (m/s) em que as patas não escorregam no chão. */
const PACE: Partial<Record<SheepMove, number>> = { Walk: 0.77, Run: 4 };

let source: THREE.Object3D | null = null;
let clips: THREE.AnimationClip[] = [];
let loading: Promise<void> | null = null;

export function loadSheep(): Promise<void> {
  loading ??= new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(sheepUrl)
    .then((gltf) => {
      gltf.scene.rotation.y = Math.PI / 2;
      gltf.scene.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isSkinnedMesh) return;
        m.material = Materials.animal;
        m.castShadow = true;
      });
      source = gltf.scene;
      clips = gltf.animations;
    })
    .catch((e) => console.warn('ovelha não carregou', e));
  return loading;
}

export class Sheep {
  readonly root = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private action: THREE.AnimationAction | null = null;
  private move: SheepMove = 'Idle';
  private speed = 0;

  constructor() {
    this.root.userData.sheep = this;
    void loadSheep().then(() => {
      if (!source) return;
      const model = clone(source);
      model.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isSkinnedMesh) return;
        m.computeBoundingSphere();
        m.boundingSphere!.radius *= 1.3; // folga para o passo e o pescoço
      });
      this.root.add(model);
      this.mixer = new THREE.AnimationMixer(model);
      this.start(0);
    });
  }

  /** Troca de movimento; `speed` (m/s) acerta o ritmo das patas. */
  play(move: SheepMove, speed = 0, fade = 0.35): void {
    const same = move === this.move && speed === this.speed;
    this.move = move;
    this.speed = speed;
    if (!same) this.start(fade);
  }

  private start(fade: number): void {
    const clip = clips.find((c) => c.name === this.move);
    if (!this.mixer || !clip) return;
    const next = this.mixer.clipAction(clip);
    const pace = PACE[this.move];
    next.timeScale = pace && this.speed ? this.speed / pace : 1;
    if (next === this.action) return;
    next.reset().play();
    next.time = Math.random() * clip.duration; // cada ovelha no seu tempo
    if (this.action) next.crossFadeFrom(this.action, fade, false);
    this.action = next;
  }

  update(dt: number): void {
    this.mixer?.update(dt);
  }
}
