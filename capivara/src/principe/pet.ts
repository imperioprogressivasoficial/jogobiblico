/** O Príncipe em casa: o mesmo jeito dos outros filhotes por fora (filhote.ts), com o corpo de lulu por dentro. */
import * as THREE from 'three';
import type { Companheiro, Graca, Pose } from '../filhote';
import { naCabeca, veste } from './chapeu';
import { Lulu, type Gesto } from './lulu';

/** Tamanho dele perto dela: menor que o Pulinho, maior que os filhotinhos. */
export const TAM_PRINCIPE = 0.5;
const GESTO: Record<Graca, Gesto> = { pula: 'pula', gira: 'gira', sacode: 'sacode', cheira: 'cheira', late: 'late', empina: 'patinha' };
/** O que ele inventa sozinho: de pé e sentado. */
const ARTES: Record<'pe' | 'senta', Gesto[]> = { pe: ['reverencia', 'gira', 'pula', 'cheira', 'inclina', 'uiva', 'sacode'], senta: ['patinha', 'inclina', 'cocar', 'boceja', 'uiva', 'inclina'] };

export class PrincipeDeCasa implements Companheiro {
  readonly raiz = new THREE.Group();
  readonly especie = 'principe' as const;
  readonly pato = false;
  readonly olhar = new THREE.Vector2();
  pose: Pose = 'pe';
  humor: 'normal' | 'feliz' | 'saudade' = 'normal';
  idade = 1; sujo = 0; molhado = 0; vento = 0;
  readonly lulu = new Lulu();
  private temCoroa = false; private usando = '';
  private carinho = 0; private ultima: Gesto | null = null; private t = 0;

  async carregar(): Promise<this> { await this.lulu.carregar(); this.raiz.add(this.lulu.raiz); return this; }
  /** A coroa só aparece depois que ele a recupera. */
  set coroa(sim: boolean) { this.temCoroa = sim; this.usando = naCabeca(); veste(this.lulu, sim); }
  get coroa(): boolean { return this.temCoroa; }
  /** A conta vem em camadas de pelo dos outros: aqui vira simples, comum ou caprichado. */
  pelagem(q: number): void { this.lulu.pelagem(q >= 9 ? 2 : q >= 4 ? 1 : 0); }
  sombra(sim: boolean): void { let feito = false; this.lulu.raiz.traverse((o) => { if (!feito && (o as THREE.SkinnedMesh).isSkinnedMesh) { o.castShadow = sim; feito = true; } }); }
  poeColeira(): void { /* ele não usa coleira */ }
  solta(): void { this.lulu.raiz.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); (m.material as THREE.Material).dispose(); }); }
  agir(g: Graca): void { this.lulu.faz(GESTO[g]); }
  /** Uma arte diferente da última. */
  apronta(): void { const l = ARTES[this.pose === 'pe' ? 'pe' : 'senta'].filter((g) => g !== this.ultima); this.lulu.faz((this.ultima = l[Math.floor(Math.random() * l.length)])); }
  get agindo(): boolean { return this.lulu.agindo; }
  acariciar(): void { if (this.carinho <= 0) this.lulu.faz('inclina'); this.carinho = 1; }
  get noCarinho(): boolean { return this.carinho > 0.2; }
  comer(seg: number): void { this.lulu.comendo = seg; }
  falar(seg = 0.35): void { this.lulu.falar(seg); }
  boca3(out = new THREE.Vector3()): THREE.Vector3 { return this.lulu.topo.localToWorld(out.set(0, -0.32, 0.34)); }
  cabeca(out = new THREE.Vector3()): THREE.Vector3 { return this.lulu.topo.getWorldPosition(out).add(new THREE.Vector3(0, 0.12 * this.raiz.scale.y, 0)); }
  atualizar(dt: number, vel = 0): void {
    const l = this.lulu, k = 1 - Math.exp(-dt * 3); this.t += dt; this.carinho = Math.max(0, this.carinho - dt);
    l.jeito = l.comendo > 0 ? 'pe' : this.pose;
    const feliz = this.humor === 'feliz' || this.carinho > 0.1;
    l.humor = this.pose === 'deita' && l.comendo <= 0 ? 'dormindo' : this.humor === 'saudade' && !feliz ? 'triste' : 'feliz';
    l.abana = l.humor === 'feliz' ? (feliz ? 0.95 : 0.4) : null;
    if (this.temCoroa && this.usando !== naCabeca()) this.coroa = true; // trocou o chapéu
    l.olhar.copy(this.olhar);
    l.uni.uMolha.value += (this.molhado - l.uni.uMolha.value) * k; l.uni.uSujo.value += (this.sujo - l.uni.uSujo.value) * k;
    l.extra.set(Math.sin(this.t * 7) * 0.06, 0.16 + Math.sin(this.t * 11) * 0.05, -0.62).multiplyScalar(this.vento);
    l.atualizar(dt, Math.min(1, vel / 0.25), vel / Math.max(0.1, this.raiz.scale.y));
  }
}
