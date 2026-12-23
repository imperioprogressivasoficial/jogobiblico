import * as THREE from 'three';
import type { CharacterLook } from '../../data/characters';
import { LANE_X } from '../config';
import { buildCharacter, type CharacterRig } from '../models/characterModel';
import { CharacterAnimator } from '../models/characterAnimator';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
/** Modelo 3D do Golias, se já existir em src/assets/bosses/ (senão fica o boneco feito em código). */
const goliasUrl = Object.values(import.meta.glob('../../assets/bosses/golias.glb', { eager: true, query: '?url', import: 'default' }))[0] as string | undefined;

/**
 * Chefe da fase do Davi (1 Samuel 17): Golias, o gigante filisteu.
 * - Ele fica à frente, de frente para o herói, e atira lanças em uma pista (a pista
 *   pisca em vermelho antes): troque de pista para desviar.
 * - Pela pista vêm 5 pedras lisas do riacho (1 Sm 17:40): passe por cima para pegar.
 * - Com as 5 pedras, a criança toca na tela e o Davi atira com a funda: Golias cai.
 */
export type BossEvent = 'hit' | 'stone' | 'ready' | 'win';
type Phase = 'enter' | 'fight' | 'ready' | 'throw' | 'fall' | 'done';

const STONES = 5;
const BOSS_Z = -26;
const SPEAR_SPEED = 24;
const STONE_SPEED = 13;
const TELEGRAPH = 1.05;

const GOLIAS: CharacterLook = {
  skin: '#c99a72',
  hair: '#1f140c',
  hairStyle: 'short',
  beard: 'long',
  beardColor: '#1f140c',
  tunic: '#7a5a34',
  tunicTrim: '#c9a14a',
  belt: '#3a2614',
  longSleeves: false,
  robeLength: 'short',
  bag: false,
  bagColor: '#000',
  headwear: 'none',
  headwearColor: '#000',
  accessory: 'none',
  sandal: '#3a2614',
  bulk: 1.35,
  headScale: 0.9,
};

interface Spear {
  mesh: THREE.Group;
  lane: number;
  z: number;
  warn: number;
}
interface Stone {
  mesh: THREE.Mesh;
  lane: number;
  z: number;
}

export class GoliasBoss {
  readonly group = new THREE.Group();
  phase: Phase = 'done';
  stones = 0;
  private rig: CharacterRig;
  private anim: CharacterAnimator;
  private t = 0;
  private nextAttack = 0;
  private nextStone = 0;
  private stonesSpawned = 0;
  private spears: Spear[] = [];
  private stoneList: Stone[] = [];
  private warnMeshes: THREE.Mesh[] = [];
  private shot: THREE.Mesh;
  /** Boneco antigo (some quando o modelo 3D da arte aprovada carrega). */
  private body: THREE.Group;
  /** Modelo 3D do Golias (arte aprovada), com movimentos feitos em código. */
  private model: THREE.Object3D | null = null;
  private lunge = 0;
  private shotT = 0;
  private readonly spearGeo: THREE.BufferGeometry;
  private readonly spearMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.7 });
  private readonly tipMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.6, roughness: 0.35 });
  private readonly stoneGeo = new THREE.IcosahedronGeometry(0.32, 1);
  private readonly stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.55, emissive: 0x5a5040, emissiveIntensity: 0.35 });

  constructor(scene: THREE.Scene) {
    this.rig = buildCharacter(GOLIAS);
    this.anim = new CharacterAnimator(this.rig);
    this.anim.setState('idle');
    const body = new THREE.Group();
    body.add(this.rig.root);
    body.scale.setScalar(4.3);
    body.rotation.y = Math.PI; // de frente para o herói
    this.group.add(body);
    this.addArmor();
    this.body = body;
    this.loadModel();
    this.spearGeo = new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8);
    this.spearGeo.rotateX(Math.PI / 2);
    // faixas vermelhas de aviso no chão (uma por pista)
    const warnGeo = new THREE.PlaneGeometry(1.9, 26);
    warnGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0, depthWrite: false }));
      m.position.set(LANE_X[i], 0.04, -13);
      m.renderOrder = 1;
      this.warnMeshes.push(m);
      scene.add(m);
    }
    this.shot = new THREE.Mesh(this.stoneGeo, this.stoneMat);
    this.shot.visible = false;
    scene.add(this.shot);
    this.group.visible = false;
    scene.add(this.group);
  }

  private loadModel(): void {
    if (!goliasUrl) return;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader
      .loadAsync(goliasUrl)
      .then((gltf) => {
        const m = gltf.scene;
        m.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(m, true);
        const size = box.getSize(new THREE.Vector3());
        m.scale.setScalar(7 / Math.max(0.001, size.y)); // gigante: ~7 m na tela (Davi tem 1,6 m)
        m.updateMatrixWorld(true);
        box.setFromObject(m, true);
        const c = box.getCenter(new THREE.Vector3());
        m.position.set(-c.x, -box.min.y, -c.z);
        m.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.frustumCulled = false;
          }
        });
        const holder = new THREE.Group();
        holder.add(m);
        if (this.model) this.model.removeFromParent();
        this.group.add(holder);
        this.model = holder;
        this.body.visible = false;
      })
      .catch((e) => console.warn('modelo do Golias não carregou', e));
  }

  /** Capacete e couraça de bronze, e a lança enorme (1 Sm 17:5-7). */
  private addArmor(): void {
    const bronze = new THREE.MeshStandardMaterial({ color: 0xb8863b, metalness: 0.75, roughness: 0.35 });
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 1.8), bronze);
    helmet.position.y = 0.12;
    this.rig.head.add(helmet);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.3), new THREE.MeshStandardMaterial({ color: 0xa8322a, roughness: 0.8 }));
    crest.position.y = 0.3;
    this.rig.head.add(crest);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.32, 14), bronze);
    plate.position.y = 0.12;
    this.rig.torso.add(plate);
    const spear = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), this.spearMat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 8), this.tipMat);
    tip.position.y = 1.05;
    spear.add(shaft, tip);
    spear.position.set(0, -0.15, 0);
    this.rig.foreR.add(spear);
  }

  /** 'pedras' = fase do riacho: só juntar as 5 pedras, sem o gigante. */
  private stonesOnly = false;

  start(mode: 'golias' | 'pedras' = 'golias'): void {
    this.stonesOnly = mode === 'pedras';
    this.phase = this.stonesOnly ? 'fight' : 'enter';
    this.t = 0;
    this.stones = 0;
    this.stonesSpawned = 0;
    this.nextAttack = 2.2;
    this.nextStone = 1.4;
    this.group.visible = !this.stonesOnly;
    this.nextStone = this.stonesOnly ? 0.6 : 1.4;
    this.group.position.set(0, -9, BOSS_Z);
    this.group.rotation.set(0, 0, 0);
    this.anim.setState('idle');
  }

  stop(): void {
    this.phase = 'done';
    this.group.visible = false;
    this.shot.visible = false;
    for (const s of this.spears) s.mesh.removeFromParent();
    for (const s of this.stoneList) s.mesh.removeFromParent();
    this.spears.length = 0;
    this.stoneList.length = 0;
    for (const w of this.warnMeshes) (w.material as THREE.MeshBasicMaterial).opacity = 0;
  }

  get active(): boolean {
    return this.phase !== 'done';
  }

  /** A criança tocou para atirar (só vale com as 5 pedras). */
  throwStone(fromX: number, fromY: number): boolean {
    if (this.phase !== 'ready') return false;
    this.phase = 'throw';
    this.shotT = 0;
    this.shot.visible = true;
    this.shot.position.set(fromX, fromY + 1.4, 0);
    return true;
  }

  update(dt: number, lane: number, playerY: number, events: BossEvent[]): void {
    if (this.phase === 'done') return;
    this.t += dt;
    this.anim.update(dt, 0);
    if (this.model) {
      // respira, balança e dá um "bote" ao atirar a lança (desenho animado)
      this.lunge = Math.max(0, this.lunge - dt * 2.5);
      this.model.scale.set(1, 1 + Math.sin(this.t * 2.2) * 0.02, 1);
      this.model.rotation.z = Math.sin(this.t * 1.1) * 0.05;
      this.model.rotation.x = this.lunge * 0.35;
    }
    const scene = this.group.parent!;

    if (this.phase === 'enter') {
      // o gigante sobe do vale
      this.group.position.y = Math.min(0, -9 + this.t * 6);
      if (this.t > 1.6) this.phase = 'fight';
      return;
    }

    if (this.phase === 'fight') {
      // balança de um lado para o outro, ameaçador
      this.group.position.x = Math.sin(this.t * 0.7) * 1.2;
      this.nextAttack -= dt;
      if (this.nextAttack <= 0 && !this.stonesOnly) {
        const l = Math.floor(Math.random() * 3);
        this.spears.push({ mesh: this.makeSpear(l), lane: l, z: BOSS_Z + 2, warn: TELEGRAPH });
        this.nextAttack = Math.max(1.5, 2.6 - this.stones * 0.2);
        this.lunge = 1;
        this.anim.setState('celebrate');
      }
      this.nextStone -= dt;
      if (this.nextStone <= 0 && this.stonesSpawned < STONES + (this.stonesOnly ? 30 : 3) && this.stoneList.length < 2) {
        const l = Math.floor(Math.random() * 3);
        const m = new THREE.Mesh(this.stoneGeo, this.stoneMat);
        m.castShadow = true;
        scene.add(m);
        this.stoneList.push({ mesh: m, lane: l, z: BOSS_Z + 4 });
        this.stonesSpawned++;
        this.nextStone = this.stonesOnly ? 1.3 : 2.4;
      }
    }

    // avisos e lanças
    const warn = [0, 0, 0];
    for (let i = this.spears.length - 1; i >= 0; i--) {
      const s = this.spears[i];
      if (s.warn > 0) {
        s.warn -= dt;
        warn[s.lane] = Math.max(warn[s.lane], 0.35 + 0.25 * Math.sin(this.t * 24));
        s.mesh.visible = false;
        if (s.warn <= 0 && this.anim.state === 'celebrate') this.anim.setState('idle');
        continue;
      }
      s.mesh.visible = true;
      s.z += SPEAR_SPEED * dt;
      s.mesh.position.set(LANE_X[s.lane], 1.15, s.z);
      if (Math.abs(s.z) < 0.6 && s.lane === lane && playerY < 1.6) {
        events.push('hit');
        s.mesh.removeFromParent();
        this.spears.splice(i, 1);
        continue;
      }
      if (s.z > 8) {
        s.mesh.removeFromParent();
        this.spears.splice(i, 1);
      }
    }
    this.warnMeshes.forEach((w, i) => ((w.material as THREE.MeshBasicMaterial).opacity = warn[i]));

    // pedras do riacho
    for (let i = this.stoneList.length - 1; i >= 0; i--) {
      const s = this.stoneList[i];
      s.z += STONE_SPEED * dt;
      s.mesh.position.set(LANE_X[s.lane], 0.45 + Math.sin(this.t * 4 + i) * 0.12, s.z);
      s.mesh.rotation.y += dt * 2;
      if (Math.abs(s.z) < 0.8 && s.lane === lane && playerY < 1.4 && this.phase === 'fight') {
        this.stones++;
        events.push('stone');
        s.mesh.removeFromParent();
        this.stoneList.splice(i, 1);
        if (this.stones >= STONES) {
          if (this.stonesOnly) {
            this.stop();
            events.push('win');
            return;
          }
          this.phase = 'ready';
          events.push('ready');
        }
        continue;
      }
      if (s.z > 6) {
        s.mesh.removeFromParent();
        this.stoneList.splice(i, 1);
      }
    }

    if (this.phase === 'throw') {
      // a pedra voa até a testa do gigante
      this.shotT += dt / 0.55;
      const k = Math.min(1, this.shotT);
      const head = new THREE.Vector3(this.group.position.x, 7.1, BOSS_Z);
      this.shot.position.lerpVectors(new THREE.Vector3(LANE_X[lane], 1.6, 0), head, k);
      this.shot.position.y += Math.sin(k * Math.PI) * 2.5;
      if (k >= 1) {
        this.shot.visible = false;
        this.phase = 'fall';
        this.t = 0;
        this.anim.setState('crash');
      }
    } else if (this.phase === 'fall') {
      // "a pedra se cravou na testa, e ele caiu com o rosto em terra" (1 Sm 17:49)
      this.group.rotation.x = Math.min(Math.PI / 2, this.t * 1.8);
      this.group.position.y = -Math.min(1, this.t) * 0.6;
      if (this.t > 1.4) {
        this.phase = 'done';
        events.push('win');
      }
    }
  }

  private makeSpear(lane: number): THREE.Group {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(this.spearGeo, this.spearMat);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 8), this.tipMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 1.8;
    g.add(shaft, tip);
    g.position.set(LANE_X[lane], 1.15, BOSS_Z + 2);
    g.visible = false;
    this.group.parent!.add(g);
    return g;
  }
}
