import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import daviUrl from '../../assets/heroes/davi.glb?url';
import animsUrl from '../../assets/heroes/davi-anims.json?url';
import { GRAVITY, JUMP_VELOCITY, SLIDE_DURATION } from '../config';

/** O que o Davi está fazendo. */
export type HeroState = 'idle' | 'run' | 'jump' | 'slide' | 'crash' | 'celebrate';

/** Animação de cada estado; a segunda é a reserva, caso o arquivo de animações não carregue. */
const CLIP: Record<HeroState, [string, string]> = {
  idle: ['idle2', 'idle'],
  run: ['sprint', 'run'],
  jump: ['ninja_jump', 'jump'],
  slide: ['roll', 'run'],
  crash: ['knockback', 'idle'],
  celebrate: ['dance', 'idle'],
};

/** Tempo (s) que cada estado leva para entrar: ações rápidas entram rápido, para responder na hora. */
const FADE: Record<HeroState, number> = { idle: 0.25, run: 0.14, jump: 0.09, slide: 0.1, crash: 0.08, celebrate: 0.25 };

/**
 * Trecho (s) usado de cada animação e quanto ele deve durar no jogo: o pulo termina junto com a queda
 * e a cambalhota junto com o deslize. `maxY` limita a altura do quadril (a física já levanta o corpo).
 */
const CUT: Record<string, { from: number; to: number; lasts: number; maxY?: number }> = {
  ninja_jump: { from: 0.07, to: 0.68, lasts: (2 * JUMP_VELOCITY) / GRAVITY },
  roll: { from: 0.42, to: 1.0, lasts: SLIDE_DURATION, maxY: 43 },
};

const HEIGHT = 1.62;

interface ExtraClip {
  duration: number;
  loop: boolean;
  times: number[];
  q: Record<string, number[]>;
  hips: number[];
}

/** Animações extras (Quaternius "Universal Animation Library", CC0) no esqueleto do Davi. */
async function loadClips(): Promise<THREE.AnimationClip[]> {
  const data = (await (await fetch(animsUrl)).json()) as Record<string, ExtraClip>;
  return Object.entries(data).map(([name, c]) => {
    const cut = CUT[name];
    if (cut?.maxY) for (let i = 1; i < c.hips.length; i += 3) c.hips[i] = Math.min(cut.maxY, c.hips[i]);
    const tracks: THREE.KeyframeTrack[] = Object.entries(c.q).map(([bone, q]) => new THREE.QuaternionKeyframeTrack(`${bone}.quaternion`, c.times, q));
    tracks.push(new THREE.VectorKeyframeTrack('Hips.position', c.times, c.hips));
    let clip = new THREE.AnimationClip(name, c.duration, tracks);
    if (cut) clip = THREE.AnimationUtils.subclip(clip, name, Math.round(cut.from * 60), Math.round(cut.to * 60), 60);
    clip.userData = { loop: c.loop, speed: cut ? clip.duration / cut.lasts : 1 };
    return clip;
  });
}

/** O Davi 3D: modelo, animações e o brilho de fogo na borda do corpo. */
export class DaviModel {
  readonly object = new THREE.Group();
  ready = false;
  state: HeroState = 'idle';
  private mixer: THREE.AnimationMixer | null = null;
  private actions: Record<string, THREE.AnimationAction> = {};
  /** Peso de cada animação tocando; a soma é sempre 1, então a mistura nunca dá tranco. */
  private weights = new Map<string, number>();
  private current = '';
  private fade = 0.15;
  private head: THREE.Object3D | null = null;
  // movimentos de desenho animado somados à animação
  private squash = 0;
  private squashVel = 0;
  private wobbleT = 1;
  private readonly glow = { uGlow: { value: new THREE.Color(0xff6a10) }, uGlowK: { value: 0 } };

  constructor() {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const clips = loadClips().catch((e) => {
      console.warn('animações do Davi não carregaram', e);
      return [] as THREE.AnimationClip[];
    });
    Promise.all([loader.loadAsync(daviUrl), clips])
      .then(([gltf, extra]) => this.setup(gltf.scene, [...gltf.animations, ...extra]))
      .catch((e) => {
        console.warn('modelo do Davi não carregou', e);
        this.ready = true; // não prende a tela de abertura
      });
  }

  private setup(model: THREE.Object3D, clips: THREE.AnimationClip[]): void {
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true);
    model.scale.setScalar(HEIGHT / Math.max(0.001, box.max.y - box.min.y));
    model.updateMatrixWorld(true);
    box.setFromObject(model, true);
    model.position.y -= box.min.y;
    model.rotation.y = Math.PI; // o modelo olha para +z; o jogo corre para -z
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      this.patchMaterial(m.material as THREE.Material);
      m.castShadow = true;
      m.frustumCulled = false;
    });
    this.head = model.getObjectByName('Head') ?? null;
    this.object.add(model);
    this.mixer = new THREE.AnimationMixer(model);
    for (const clip of clips) {
      const a = this.mixer.clipAction(clip);
      const { loop, speed } = clip.userData as { loop?: boolean; speed?: number };
      a.timeScale = speed ?? 1;
      if (loop === false) {
        a.setLoop(THREE.LoopOnce, 1);
        a.clampWhenFinished = true;
      }
      this.actions[clip.name] = a;
    }
    // gesto de uma vez só: ao acabar, volta para o que o Davi estava fazendo
    this.mixer.addEventListener('finished', (ev) => {
      if (ev.action === this.actions[this.current] && this.current !== this.clipOf(this.state)) this.start(this.clipOf(this.state), 0.25);
    });
    this.ready = true;
    this.start(this.clipOf(this.state), 0);
    this.update(0, 0, 0, 0);
  }

  private clipOf(s: HeroState): string {
    const [main, spare] = CLIP[s];
    return this.actions[main] ? main : spare;
  }

  setState(s: HeroState): void {
    if (s === this.state) return;
    if (s === 'jump') this.squashVel = 2.4;
    else if (this.state === 'jump') this.squashVel = -2.6;
    this.state = s;
    this.start(this.clipOf(s), FADE[s]);
  }

  /** Toca um gesto pelo nome (apresentação, funda, lobby). */
  playClip(name: string): void {
    this.start(name, 0.2);
  }

  /** Volta ao movimento do estado atual, interrompendo um gesto. */
  endClip(): void {
    this.start(this.clipOf(this.state), 0.25);
  }

  private start(name: string, fade: number): void {
    const a = this.actions[name];
    if (!a) return;
    const again = name === this.current && a.loop !== THREE.LoopOnce;
    this.fade = fade;
    this.current = name;
    if (again) return;
    // recomeça do início só se a animação não estava mais aparecendo (senão daria um salto)
    if ((this.weights.get(name) ?? 0) < 0.05 || a.loop === THREE.LoopOnce) a.reset();
    a.enabled = true;
    a.play();
    if (fade <= 0) {
      for (const n of this.weights.keys()) if (n !== name) this.actions[n].stop();
      this.weights.clear();
      this.weights.set(name, 1);
    } else if (!this.weights.has(name)) this.weights.set(name, 0);
  }

  /** A animação atual ganha peso e as outras dividem o que sobra, na mesma proporção. */
  private blend(dt: number): void {
    const w0 = this.weights.get(this.current) ?? 1;
    const w1 = this.fade > 0 ? Math.min(1, w0 + dt / this.fade) : 1;
    const rest = w0 < 1 ? (1 - w1) / (1 - w0) : 0;
    for (const [n, w] of this.weights) {
      const v = n === this.current ? w1 : w * rest;
      if (n !== this.current && v < 0.002) {
        this.actions[n].stop();
        this.weights.delete(n);
        continue;
      }
      this.weights.set(n, v);
      this.actions[n].setEffectiveWeight(v);
    }
  }

  /** Tropeço: o corpo balança para a frente sem parar de correr. */
  stumble(): void {
    this.wobbleT = 0;
  }

  /** Brilho na borda do corpo (0..1): fogo do poder ou proteção. */
  setGlow(color: THREE.ColorRepresentation, k: number): void {
    this.glow.uGlow.value.set(color);
    this.glow.uGlowK.value = k;
  }

  /** Posição da cabeça no mundo. */
  headPosition(out: THREE.Vector3): THREE.Vector3 {
    return (this.head ?? this.object).getWorldPosition(out);
  }

  /** speed: m/s; lean: troca de pista (-1..1); vy: velocidade vertical no pulo. */
  update(dt: number, speed: number, lean: number, vy: number): void {
    if (!this.mixer) return;
    const sprint = this.actions[this.clipOf('run')];
    if (sprint && speed > 0) sprint.timeScale = THREE.MathUtils.clamp(speed / 12, 0.85, 1.4);
    this.blend(dt);
    this.mixer.update(dt);

    const h = Math.min(dt, 1 / 30);
    this.squashVel += (-260 * this.squash - 20 * this.squashVel) * h;
    this.squash = THREE.MathUtils.clamp(this.squash + this.squashVel * h, -0.14, 0.14);
    this.object.scale.set(1 - this.squash * 0.5, 1 + this.squash, 1 - this.squash * 0.5);

    this.wobbleT = Math.min(1, this.wobbleT + dt / 0.45);
    const wobble = Math.sin(this.wobbleT * Math.PI) * -0.42;
    const air = this.state === 'jump' ? THREE.MathUtils.clamp(vy / JUMP_VELOCITY, -1, 1) * 0.14 : 0;
    const k = 1 - Math.exp(-dt * 14);
    const r = this.object.rotation;
    r.x += (wobble + air - r.x) * k;
    r.y += (-lean * 0.42 - r.y) * k;
    r.z += (-lean * 0.2 - r.z) * k;
  }

  /** Mantém as cores da arte no cenário menos saturado e soma o brilho da borda. */
  private patchMaterial(mat: THREE.Material): void {
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.glow);
      sh.fragmentShader =
        'uniform vec3 uGlow;\nuniform float uGlowK;\n' +
        sh.fragmentShader
          .replace(
            '#include <map_fragment>',
            `#include <map_fragment>
	diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, 1.16 );`,
          )
          .replace(
            '#include <opaque_fragment>',
            `float rim = pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.0 );
	outgoingLight += uGlow * uGlowK * ( rim * 0.9 + 0.04 );
	#include <opaque_fragment>`,
          );
    };
    mat.needsUpdate = true;
  }
}
