import * as THREE from 'three';
import { LANE_X } from '../config';
import { GoliasModel } from './GoliasModel';

/**
 * Chefe da fase do Davi (1 Samuel 17): Golias, o gigante filisteu.
 * - Ele fica à frente, de frente para o herói, e atira lanças em uma pista (a pista
 *   pisca em vermelho antes): troque de pista para desviar.
 * - Pela pista vêm 5 pedras lisas do riacho (1 Sm 17:40): passe por cima para pegar.
 * - Com as 5 pedras, a criança toca na tela e o Davi atira com a funda: Golias cai.
 */
export type BossEvent = 'land' | 'hit' | 'stone' | 'ready' | 'win';
type Phase = 'enter' | 'fight' | 'ready' | 'throw' | 'fall' | 'done';

const STONES = 5;
const BOSS_Z = -20;
/** Entrada em close: ele cai do céu, ri, e a câmera volta para o Davi (s). */
const LANDING = 0.5;
const INTRO = 3.1;
const SPEAR_SPEED = 24;
const STONE_SPEED = 13;
const TELEGRAPH = 1.05;
/** Segundo do clipe 'Throw' em que a lança sai da mão. */
const THROW_RELEASE = 0.9;
/** Queda: tempo tonto, tempo tombando e altura do corpo deitado (m). */
const DIZZY = 1.3;
const TUMBLE = 0.7;
const LYING = 1.2;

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
  private readonly model = new GoliasModel();
  private t = 0;
  private nextAttack = 0;
  private nextStone = 0;
  private spears: Spear[] = [];
  private stoneList: Stone[] = [];
  private warnMeshes: THREE.Mesh[] = [];
  private shot: THREE.Mesh;
  private shotT = 0;
  private readonly spearGeo: THREE.BufferGeometry;
  private readonly tipGeo = new THREE.ConeGeometry(0.13, 0.5, 8).rotateX(Math.PI / 2);
  private readonly spearMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.7 });
  private readonly tipMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.6, roughness: 0.35 });
  private readonly stoneGeo = new THREE.IcosahedronGeometry(0.32, 1);
  private readonly stoneMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.55, emissive: 0x5a5040, emissiveIntensity: 0.35 });

  constructor(scene: THREE.Scene) {
    this.group.add(this.model.root);
    this.spearGeo = new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8);
    this.spearGeo.rotateX(Math.PI / 2);
    // faixas vermelhas de aviso no chão (uma por pista)
    const warnGeo = new THREE.PlaneGeometry(1.9, -BOSS_Z);
    warnGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3b2f, transparent: true, opacity: 0, depthWrite: false }));
      m.position.set(LANE_X[i], 0.04, BOSS_Z / 2);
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

  /** 'pedras' = fase do riacho: só juntar as 5 pedras, sem o gigante. */
  private stonesOnly = false;

  /** Deixa o gigante pronto durante a corrida, para ele entrar sem engasgo. */
  prepare(): Promise<void> {
    return this.model.load();
  }

  start(mode: 'golias' | 'pedras' = 'golias'): void {
    this.stonesOnly = mode === 'pedras';
    if (!this.stonesOnly) void this.model.load();
    this.phase = this.stonesOnly ? 'fight' : 'enter';
    this.t = 0;
    this.stones = 0;
    this.nextAttack = 2.2;
    this.group.visible = !this.stonesOnly;
    this.nextStone = this.stonesOnly ? 0.6 : 1.4;
    this.group.position.set(0, this.stonesOnly ? 0 : 16, BOSS_Z);
    this.group.rotation.set(0, 0, 0);
    this.model.play('Idle');
  }

  stop(): void {
    this.phase = 'done';
    this.group.visible = false;
    this.shot.visible = false;
    this.clearAttacks();
  }

  /** Some com lanças, avisos e pedras que ainda estavam na pista. */
  private clearAttacks(): void {
    for (const s of this.spears) s.mesh.removeFromParent();
    for (const s of this.stoneList) s.mesh.removeFromParent();
    this.spears.length = 0;
    this.stoneList.length = 0;
    for (const w of this.warnMeshes) (w.material as THREE.MeshBasicMaterial).opacity = 0;
  }

  get active(): boolean {
    return this.phase !== 'done';
  }

  /** Entrada: a câmera mostra o gigante de perto (posição e mira em `pos`/`look`). */
  introShot(pos: THREE.Vector3, look: THREE.Vector3): boolean {
    if (this.phase !== 'enter' || this.t > INTRO - 0.35) return false;
    const k = Math.min(1, this.t / INTRO);
    pos.set(2.6 - k * 1.7, 5.6 + k * 1.1, BOSS_Z + 11 - k * 3.6);
    look.set(0, 5.7 + k * 0.75, BOSS_Z);
    return true;
  }

  /** Velocidade em que o Davi corre em cada momento da luta. */
  get pace(): number {
    return this.phase === 'enter' ? 3 : this.phase === 'fall' ? 2.5 : 8;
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
    if (this.group.visible) {
      const recua = this.phase === 'fight' || this.phase === 'ready' || this.phase === 'throw';
      this.model.update(dt, recua ? 1 : 0); // anda para trás, encarando o Davi
    }
    const scene = this.group.parent!;

    if (this.phase === 'enter') {
      // o gigante pula do alto e aterrissa com um tranco
      const k = Math.min(1, this.t / LANDING);
      if (k >= 1 && this.group.position.y > 0) {
        events.push('land');
        this.model.play('Laugh');
      }
      this.group.position.y = 16 * (1 - k * k);
      if (this.t > INTRO) {
        this.phase = 'fight';
        this.t = 0;
      }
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
        this.model.play('Throw', THROW_RELEASE / TELEGRAPH); // solta a lança quando o aviso acaba
      }
      this.nextStone -= dt;
      // sempre vem outra pedra até juntar as 5: quem erra muitas nunca fica preso na luta
      if (this.nextStone <= 0 && this.stoneList.length < 2) {
        const l = Math.floor(Math.random() * 3);
        const m = new THREE.Mesh(this.stoneGeo, this.stoneMat);
        m.castShadow = true;
        scene.add(m);
        this.stoneList.push({ mesh: m, lane: l, z: BOSS_Z + 4 });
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
          // com as 5 pedras a criança já ganhou o direito de atirar: nenhuma lança no ar pode derrubá-la agora
          this.clearAttacks();
          this.phase = 'ready';
          events.push('ready');
          return;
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
      const head = this.model.forehead(new THREE.Vector3());
      this.shot.position.lerpVectors(new THREE.Vector3(LANE_X[lane], 1.6, 0), head, k);
      this.shot.position.y += Math.sin(k * Math.PI) * 2.5;
      if (k >= 1) {
        this.shot.visible = false;
        this.phase = 'fall';
        this.t = 0;
        this.model.play('Hit');
      }
    } else if (this.phase === 'fall') {
      // "a pedra se cravou na testa, e ele caiu com o rosto em terra" (1 Sm 17:49)
      // primeiro fica tonto (engraçado), depois tomba para a frente, cada vez mais rápido
      const k = Math.min(1, Math.max(0, this.t - DIZZY) / TUMBLE);
      const quique = this.t > DIZZY + TUMBLE ? Math.max(0, Math.sin((this.t - DIZZY - TUMBLE) * 9)) * Math.exp(-(this.t - DIZZY - TUMBLE) * 6) * 0.12 : 0;
      this.group.rotation.x = (Math.PI / 2) * k * k - quique;
      this.group.position.y = k * k * LYING;
      if (this.t > DIZZY + TUMBLE + 0.8) {
        this.phase = 'done';
        events.push('win');
      }
    }
  }

  private makeSpear(lane: number): THREE.Group {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(this.spearGeo, this.spearMat);
    const tip = new THREE.Mesh(this.tipGeo, this.tipMat);
    tip.position.z = 1.8;
    g.add(shaft, tip);
    g.position.set(LANE_X[lane], 1.15, BOSS_Z + 2);
    g.visible = false;
    this.group.parent!.add(g);
    return g;
  }
}
