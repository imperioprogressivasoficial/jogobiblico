import * as THREE from 'three';
import type { CameraController } from '../CameraController';
import type { ParticleSystem } from '../ParticleSystem';
import type { PlayerController } from '../PlayerController';
import { lobbyGround, lobbyTrail } from '../scenery/lobbySet';

/** Momentos da abertura que a tela acompanha com som e luz. */
export type OpeningEvent = 'jump' | 'land' | 'throw' | 'hit';

/** Tempos (s) de cada tomada. */
const SIDE_END = 1.5;
const RUN_END = 2.9;
const JUMP_END = 3.5;
const THROW_AT = 3.75;
const RELEASE_AT = THROW_AT + 0.42;
const HIT_AT = RELEASE_AT + 0.24;

const START_Z = 21;
const JUMP_Z = 4.2;
const JUMP_HEIGHT = 1.5;

/**
 * Abertura do jogo: o Davi desce a trilha de Belém correndo, salta na frente da câmera e atira
 * uma pedra com a funda em direção à tela. O impacto vira o clarão de onde sai o logo.
 */
export class Opening {
  private t = 0;
  private pos = new THREE.Vector3();
  private look = new THREE.Vector3();
  private hand = new THREE.Vector3();
  private stepAcc = 0;

  constructor(
    private player: PlayerController,
    private camera: CameraController,
    private particles: ParticleSystem,
    private stone: THREE.Mesh,
    private onEvent: (e: OpeningEvent) => void,
  ) {
    player.hero.setState('run');
    this.update(0);
  }

  /** Avança o filme; retorna false quando acaba. */
  update(dt: number): boolean {
    const t0 = this.t;
    const t = (this.t += dt);
    const at = (s: number) => t0 < s && t >= s;
    const p = this.player;

    // o Davi: corre pela trilha, salta e para no lugar do lobby
    const z = t < RUN_END ? THREE.MathUtils.lerp(START_Z, JUMP_Z, t / RUN_END) : JUMP_Z * (1 - Math.min(1, (t - RUN_END) / (JUMP_END - RUN_END)));
    const k = THREE.MathUtils.clamp((t - RUN_END) / (JUMP_END - RUN_END), 0, 1);
    const x = lobbyTrail(z);
    const ground = lobbyGround(x, z);
    p.x = x;
    p.y = 4 * JUMP_HEIGHT * k * (1 - k);
    p.place.set(0, ground, z);
    p.body.rotation.y = t < JUMP_END ? Math.atan2(lobbyTrail(z) - lobbyTrail(z - 0.5), 0.5) : p.body.rotation.y * Math.exp(-dt * 10);
    if (at(RUN_END)) {
      p.hero.setState('jump');
      p.hero.playClip('jump_loop');
      this.onEvent('jump');
    }
    if (at(JUMP_END)) {
      p.hero.setState('idle');
      this.particles.burst(0, 0.05, 0, '#d9c49a', 16, 3.2, 1);
      this.camera.addShake(0.55);
      this.onEvent('land');
    }
    if (at(THROW_AT)) {
      p.hero.playClip('throw');
      this.onEvent('throw');
    }
    // poeirinha a cada passada
    this.stepAcc += t < RUN_END ? dt : 0;
    if (this.stepAcc > 0.17) {
      this.stepAcc = 0;
      this.particles.burst(x, ground + 0.05, z + 0.2, '#d9c49a', 3, 1, 0.5);
    }

    this.shoot(t, x, ground, z);

    // a pedra vem em direção à tela
    const f = (t - RELEASE_AT) / (HIT_AT - RELEASE_AT);
    this.stone.visible = f >= 0 && f < 1;
    if (this.stone.visible) {
      this.hand.set(-0.3, 1.35, -0.5);
      this.stone.position.lerpVectors(this.hand, this.pos, f * 0.96);
      this.stone.rotation.x += dt * 20;
    }
    if (at(HIT_AT)) this.onEvent('hit');
    return t < HIT_AT;
  }

  /** As tomadas: de lado na colina, de frente recuando, do chão para o salto e o tiro. */
  private shoot(t: number, x: number, ground: number, z: number): void {
    const { pos, look } = this;
    let fov = 46;
    if (t < SIDE_END) {
      const k = t / SIDE_END;
      pos.set(x + 3.1 - k * 0.7, ground + 1.5 - k * 0.5, z - 1.3 - k * 0.6);
      look.set(x - 0.2, ground + 0.95, z - 0.12);
    } else if (t < RUN_END) {
      const k = (t - SIDE_END) / (RUN_END - SIDE_END);
      const cz = z - 3.5 + k * 0.7;
      const cx = lobbyTrail(cz) - 0.35;
      pos.set(cx, lobbyGround(cx, cz) + 0.75, cz);
      look.set(x, ground + 1.0, z);
    } else {
      const k = THREE.MathUtils.smoothstep(t, JUMP_END, HIT_AT);
      pos.set(-0.75 + k * 0.45, 0.42 + k * 0.55, -3.5 - k * 0.2);
      look.set(x * 0.5, 0.95 + this.player.y * 0.6, z * 0.35);
      fov = 50 - k * 6;
    }
    this.camera.film(pos, look, fov);
  }

  /** Termina (ou pula) a abertura, com o Davi no lugar do lobby. */
  finish(): void {
    this.stone.visible = false;
    this.player.x = 0;
    this.player.y = 0;
    this.player.place.set(0, 0, 0);
    this.player.hero.setState('idle');
    this.camera.endFilm(this.t < JUMP_END);
  }
}
