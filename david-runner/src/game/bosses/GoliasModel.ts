import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import goliasUrl from '../../assets/bosses/golias.glb?url';
import { paintedCharacter } from '../models/materials';

export type GoliasMove = 'Idle' | 'Laugh' | 'Throw' | 'Hit';

/** Altura até a ponta da lança (m). O Davi tem 1,6 m. */
const HEIGHT = 9.6;
/** Marcha para trás: giro das coxas (rad) e passos por segundo. */
const SWING = 0.32;
const STEPS = 2.5;

const turn = new THREE.Quaternion();

/**
 * Golias em 3D, feito a partir da arte aprovada (ver ferramentas/arte/LEIAME.md).
 * 'Idle' repete; os outros movimentos tocam uma vez e voltam para ele (menos 'Hit').
 */
export class GoliasModel {
  readonly root = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private clips: THREE.AnimationClip[] = [];
  private action: THREE.AnimationAction | null = null;
  private head: THREE.Object3D | null = null;
  private legs: { bone: THREE.Object3D; axis: THREE.Vector3; side: number; knee: boolean }[] = [];
  private walk = 0;
  private stride = 0;
  private pending: [GoliasMove, number] = ['Idle', 1];

  constructor() {
    this.root.scale.setScalar(HEIGHT);
  }

  private loading: Promise<void> | null = null;

  /** Baixa e monta o gigante (só na fase dele: a abertura do jogo fica mais leve). */
  load(): Promise<void> {
    this.loading ??= new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(goliasUrl)
      .then((gltf) => {
        gltf.scene.traverse((o) => {
          if (o.name === 'Head') this.head = o;
          const m = o as THREE.SkinnedMesh;
          if (!m.isSkinnedMesh) return;
          m.material = paintedCharacter((m.material as THREE.MeshStandardMaterial).map);
          m.castShadow = true;
          m.frustumCulled = false;
        });
        this.root.add(gltf.scene);
        gltf.scene.updateMatrixWorld(true);
        const q = new THREE.Quaternion();
        for (const [name, side] of [['LeftUpLeg', 1], ['LeftLeg', 1], ['RightUpLeg', -1], ['RightLeg', -1]] as const) {
          const bone = gltf.scene.getObjectByName(name);
          if (bone) this.legs.push({ bone, side, knee: !name.includes('Up'), axis: new THREE.Vector3(1, 0, 0).applyQuaternion(bone.getWorldQuaternion(q).invert()) });
        }
        this.clips = gltf.animations;
        this.mixer = new THREE.AnimationMixer(gltf.scene);
        this.mixer.addEventListener('finished', () => {
          if (this.pending[0] !== 'Hit') this.play('Idle');
        });
        this.play(...this.pending);
      })
      .catch((e) => {
        console.warn('modelo do Golias não carregou', e);
        this.loading = null; // tenta de novo na próxima vez
      });
    return this.loading;
  }

  play(move: GoliasMove, speed = 1): void {
    this.pending = [move, speed];
    const clip = this.clips.find((c) => c.name === move);
    if (!this.mixer || !clip) return;
    const next = this.mixer.clipAction(clip);
    const once = move !== 'Idle';
    next.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.timeScale = speed;
    next.play();
    if (this.action && this.action !== next) next.crossFadeFrom(this.action, 0.18, false);
    this.action = next;
  }

  /** `walk` (0..1): marcha de costas por cima do movimento que estiver tocando. */
  update(dt: number, walk = 0): void {
    if (!this.mixer) return;
    this.mixer.update(dt);
    this.walk += (walk - this.walk) * (1 - Math.exp(-dt * 6));
    if (this.walk < 0.01) return;
    this.stride -= dt * STEPS * Math.PI;
    for (const { bone, axis, side, knee } of this.legs) {
      const ph = Math.sin(this.stride + (side > 0 ? 0 : Math.PI));
      const lift = Math.max(0, Math.cos(this.stride + (side > 0 ? 0 : Math.PI)));
      bone.quaternion.multiply(turn.setFromAxisAngle(axis, this.walk * (knee ? lift * 0.6 : -ph * SWING - lift * 0.1)));
    }
    this.root.position.y = Math.abs(Math.cos(this.stride)) * 0.16 * this.walk;
    this.root.rotation.z = Math.sin(this.stride) * 0.035 * this.walk;
  }

  /** Ponto da testa no mundo (onde a pedra acerta). */
  forehead(out: THREE.Vector3): THREE.Vector3 {
    if (!this.head) return this.root.getWorldPosition(out).add(new THREE.Vector3(0, HEIGHT * 0.74, 0));
    return this.head.localToWorld(out.set(0, 0.1, 0)).add(new THREE.Vector3(0, 0, HEIGHT * 0.1));
  }
}
