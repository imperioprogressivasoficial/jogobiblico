import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { AnimState } from './characterAnimator';
import daviUrl from '../../assets/heroes/davi.glb?url';
import daviAnimsUrl from '../../assets/heroes/davi-anims.json?url';

/**
 * Heróis com modelo 3D profissional (gerado a partir da arte conceitual, com esqueleto e
 * animações de verdade). Quem está aqui troca o boneco feito em código pelo modelo .glb;
 * os outros heróis continuam com o modelo antigo até ganharem o seu.
 *
 * Cada .glb traz a malha com textura e as animações com os nomes "run", "jump" e "idle".
 */
const HEROES: Record<string, string> = { davi: daviUrl };

/**
 * Animações profissionais extras (Quaternius "Universal Animation Library" 1 e 2, licença CC0),
 * convertidas para o esqueleto de cada herói sem tocar no .glb dele (ferramenta em tools/retarget).
 * Cada clipe traz rotações por osso e a posição do quadril, a 30 quadros por segundo.
 */
const EXTRA_ANIMS: Record<string, string> = { davi: daviAnimsUrl };

interface ExtraClip {
  duration: number;
  loop: boolean;
  times: number[];
  q: Record<string, number[]>;
  hips: number[];
}

const extraCache = new Map<string, Promise<THREE.AnimationClip[]>>();
function loadExtra(id: string): Promise<THREE.AnimationClip[]> {
  const url = EXTRA_ANIMS[id];
  if (!url) return Promise.resolve([]);
  let p = extraCache.get(id);
  if (!p) {
    p = fetch(url)
      .then((r) => r.json() as Promise<Record<string, ExtraClip>>)
      .then((data) =>
        Object.entries(data).map(([name, c]) => {
          const tracks: THREE.KeyframeTrack[] = Object.entries(c.q).map(
            ([bone, q]) => new THREE.QuaternionKeyframeTrack(`${bone}.quaternion`, c.times, q),
          );
          tracks.push(new THREE.VectorKeyframeTrack('Hips.position', c.times, c.hips));
          const clip = new THREE.AnimationClip(name, c.duration, tracks);
          clip.userData = { loop: c.loop };
          return clip;
        }),
      )
      .catch((e) => {
        console.warn('animações extras não carregaram', e);
        return [];
      });
    extraCache.set(id, p);
  }
  return p;
}

export const hasGlbHero = (id: string): boolean => id in HEROES;

const cache = new Map<string, Promise<GLTF>>();
function load(id: string): Promise<GLTF> {
  let p = cache.get(id);
  if (!p) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    p = loader.loadAsync(HEROES[id]);
    cache.set(id, p);
  }
  return p;
}

/** Animação profissional preferida para cada estado (se o herói tiver), senão a original. */
const PRO_CLIP_FOR: Partial<Record<AnimState, string>> = {
  run: 'sprint',
  laneLeft: 'sprint',
  laneRight: 'sprint',
  stumble: 'hit',
  slide: 'slide',
  jump: 'ninja_jump',
  idle: 'idle2',
  celebrate: 'yes',
  crash: 'knockback',
};

/** Qual animação do modelo cada estado do jogo usa. */
const CLIP_FOR: Record<AnimState, string> = {
  run: 'run',
  laneLeft: 'run',
  laneRight: 'run',
  stumble: 'run',
  slide: 'run',
  jump: 'jump',
  idle: 'idle',
  celebrate: 'idle',
  crash: 'idle',
};

export class GlbHero {
  /** Vai dentro do rig antigo (que continua dando posição, pulo e colisão). */
  readonly object = new THREE.Group();
  ready = false;
  private model: THREE.Object3D | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private actions: Record<string, THREE.AnimationAction> = {};
  private current = '';
  private state: AnimState = 'idle';
  private disposed = false;
  /** Agachamento do deslize (0..1), suavizado. */
  private crouch = 0;
  /** Tem as animações profissionais extras. */
  private pro = false;

  constructor(id: string, private height = 1.6, onReady?: () => void, onFail?: () => void) {
    Promise.all([load(id), loadExtra(id)])
      .then(([gltf, extra]) => {
        if (this.disposed) return;
        const model = SkeletonUtils.clone(gltf.scene);
        // altura e pés no chão
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model, true);
        const size = box.getSize(new THREE.Vector3());
        const s = this.height / Math.max(0.001, size.y);
        model.scale.setScalar(s);
        model.updateMatrixWorld(true);
        box.setFromObject(model, true);
        model.position.y -= box.min.y;
        // o modelo vem olhando para +z; o herói do jogo olha para -z (para onde corre)
        model.rotation.y = Math.PI;
        model.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            keepColors(m.material as THREE.Material);
            m.castShadow = true;
            m.receiveShadow = false;
            m.frustumCulled = false;
          }
        });
        this.object.add(model);
        this.model = model;
        this.mixer = new THREE.AnimationMixer(model);
        for (const clip of [...gltf.animations, ...extra]) {
          const a = this.mixer.clipAction(clip);
          const once = clip.name === 'jump' || (clip.userData as { loop?: boolean }).loop === false;
          if (once) {
            a.setLoop(THREE.LoopOnce, 1);
            a.clampWhenFinished = true;
          }
          this.actions[clip.name] = a;
        }
        // clipe de uma vez só tocado por fora do estado (arremesso, gesto): ao acabar volta ao normal
        this.mixer.addEventListener('finished', (ev) => {
          if (ev.action === this.actions[this.current] && this.current !== this.clipFor(this.state)) this.play(this.state);
        });
        this.pro = extra.length > 0;
        this.ready = true;
        this.play(this.state, true);
        onReady?.();
      })
      .catch((e) => {
        console.warn('modelo 3D do herói não carregou', e);
        onFail?.();
      });
  }

  setState(s: AnimState): void {
    if (s === this.state) return;
    this.state = s;
    this.play(s);
  }

  private clipFor(s: AnimState): string {
    const pro = PRO_CLIP_FOR[s];
    if (this.pro && pro && this.actions[pro]) return pro;
    return this.actions[CLIP_FOR[s]] ? CLIP_FOR[s] : Object.keys(this.actions)[0];
  }

  /** Toca um clipe pelo nome (cenas especiais: abertura, comemoração, arremesso da funda). */
  playClip(name: string): boolean {
    if (!this.actions[name]) return false;
    const next = this.actions[name];
    const prev = this.actions[this.current];
    next.reset().setEffectiveWeight(1).play();
    if (prev && prev !== next) prev.crossFadeTo(next, 0.2, false);
    this.current = name;
    return true;
  }

  private play(s: AnimState, instant = false): void {
    const name = this.clipFor(s);
    if (!name || name === this.current) {
      const a = name ? this.actions[name] : undefined;
      if (a && a.loop === THREE.LoopOnce) a.reset().play();
      return;
    }
    const next = this.actions[name];
    const prev = this.actions[this.current];
    next.reset().setEffectiveWeight(1).play();
    if (prev && !instant) prev.crossFadeTo(next, 0.18, false);
    else if (prev) prev.stop();
    this.current = name;
  }

  /** lean: inclinação ao trocar de pista (-1..1); speed: velocidade da corrida (m/s). */
  update(dt: number, lean: number, speed: number): void {
    if (!this.mixer || !this.model) return;
    const run = this.actions.run;
    if (run) run.timeScale = THREE.MathUtils.clamp(speed / 11, 0.85, 1.5);
    const sprint = this.actions.sprint;
    if (sprint) sprint.timeScale = THREE.MathUtils.clamp(speed / 12, 0.8, 1.35);
    this.mixer.update(dt);
    this.object.rotation.z = THREE.MathUtils.lerp(this.object.rotation.z, -lean * 0.22, Math.min(1, dt * 10));
    // deslize: o corpo abaixa e inclina para trás
    // (com a animação profissional de deslize, o próprio clipe abaixa o corpo)
    const want = this.state === 'slide' && !this.pro ? 1 : 0;
    this.crouch += (want - this.crouch) * Math.min(1, dt * 14);
    this.object.scale.y = 1 - this.crouch * 0.42;
    this.object.rotation.x = -this.crouch * 0.35;
    // queda: deita de costas
    const down = this.state === 'crash' && !this.pro ? 1 : 0;
    this.model.rotation.x = THREE.MathUtils.lerp(this.model.rotation.x, -down * 1.35, Math.min(1, dt * 8));
  }

  dispose(): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.object.removeFromParent();
  }
}

/**
 * O cenário ficou menos saturado, mas as cores do herói devem continuar como na arte:
 * compensa a saturação só no material do modelo 3D.
 */
function keepColors(mat: THREE.Material): void {
  if ((mat.userData as { drKeep?: boolean }).drKeep) return;
  (mat.userData as { drKeep?: boolean }).drKeep = true;
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
	diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, 1.16 );`,
    );
  };
  mat.needsUpdate = true;
}
