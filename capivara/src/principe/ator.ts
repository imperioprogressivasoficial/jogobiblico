/** O Príncipe nas histórias: o palquinho (palco.ts) fala com ele como fala com os outros bichos. */
import * as THREE from 'three';
import type { Ato, Capivara } from '../capivara';
import { coroaDe } from './coroa';
import { Lulu, type Gesto } from './lulu';

/** Cada ato dos outros bichos, do jeito que um lulu faz. */
const COMO: Partial<Record<Ato, Gesto>> = { danca: 'gira', gira: 'gira', comemora: 'pula', palmas: 'pula', olha: 'inclina', abraca: 'patinha', boceja: 'boceja', coca: 'cocar', bebe: 'cheira', espreguica: 'reverencia' };
const P = new THREE.Vector3();

export class LuluAtor {
  readonly raiz: THREE.Group; readonly topo: THREE.Group; readonly olhar: THREE.Vector2;
  readonly assento = new THREE.Vector3(); readonly tamanho = 1;
  humor = 'normal'; careta = ''; jeito: unknown = null; molhado = 0; ocupada = false;
  private antes = new THREE.Vector3(); private vel = 0; private visto = false;
  constructor(readonly lulu: Lulu) { this.raiz = lulu.raiz; this.topo = lulu.topo; this.olhar = lulu.olhar; }
  get agindo(): boolean { return this.lulu.agindo; }
  ajusta(): void { this.visto = false; }
  freia(): void { /* as patas dele já freiam sozinhas */ }
  agir(a: Ato): void { const g = COMO[a]; if (g) this.lulu.faz(g); }
  falar(seg: number): void { this.lulu.falar(seg); }
  acenar(): void { this.lulu.faz('patinha'); }
  pular(): void { this.lulu.faz('pula'); }
  abrirBoca(q: number): void { this.lulu.ofega = q; }
  acariciar(): void { this.lulu.faz('inclina'); }
  pelagem(q: number): void { this.lulu.pelagem(q > 9 ? 2 : q > 4 ? 1 : 0); }
  /** Correndo sem sair do lugar (quem anda é o chão): a velocidade das patas. `null` volta ao normal. */
  passada: number | null = null;
  atualizar(dt: number, anda = 0): void {
    this.raiz.getWorldPosition(P); if (!this.visto) { this.antes.copy(P); this.visto = true; }
    // a passada sai do caminho que ele andou de verdade: a pata não escorrega
    const v = this.passada ?? (dt > 0 ? Math.hypot(P.x - this.antes.x, P.z - this.antes.z) / dt / Math.max(0.1, this.raiz.scale.y) : 0); this.antes.copy(P);
    this.vel += ((v > 12 ? 0 : v) - this.vel) * (1 - Math.exp(-dt * 12));
    this.lulu.humor = this.careta === 'triste' || this.humor === 'triste' ? 'triste' : 'feliz';
    this.lulu.atualizar(dt, Math.min(1, Math.max(anda, this.vel / 0.5) * +(this.vel > 0.05)), this.vel);
  }
}
let guardado: Promise<LuluAtor> | null = null;
/** Um só para todas as histórias. */
export function buscaPrincipe(pelo: number, coroa: boolean): Promise<LuluAtor> {
  guardado ??= new Lulu().carregar().then((l) => { const a = new LuluAtor(l); coroaDe(l).name = 'coroa'; return a; });
  guardado.catch(() => { guardado = null; });
  return guardado.then((a) => { a.pelagem(pelo); poeCoroa(a, coroa); return a; });
}
export function poeCoroa(a: LuluAtor, sim: boolean): void { const c = a.topo.getObjectByName('coroa'); if (c) c.visible = sim; }
export const comoBicho = (a: LuluAtor): Capivara => a as unknown as Capivara;
