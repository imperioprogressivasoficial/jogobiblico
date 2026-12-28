/** O que todo joguinho das visitas da casa tem em comum: a barra em cima, a fala sem atropelo e o palco vazio atrás. */
import * as THREE from 'three';
import type { Briga } from '../brigas/lista';
import { Cena } from '../brigas/cena';
import type { Palco } from '../palco';

export type Idade = 0 | 1 | 2;
export const DO = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319], macio = (k: number) => k * k * (3 - 2 * k);
export abstract class Visita {
  agora = ''; /** Viram estrelas no fim. */ erros = 0;
  protected readonly c: Cena;
  protected presa = true;
  private falou = -9;
  private topo: HTMLElement;
  constructor(readonly p: Palco, readonly idade: Idade, foto: string) {
    this.c = new Cena(p, { jeito: 'vez' } as Briga);
    p.tela.insertAdjacentHTML('afterbegin', `<div class="nc-topo"><img src="${foto}" alt=""><span class="nc-barra"><i></i></span></div>`);
    this.topo = p.tela.querySelector('.nc-topo')!;
  }
  protected barra(k: number): void { this.topo.querySelector<HTMLElement>('i')!.style.width = `${Math.min(1, k) * 100}%`; }
  protected diz(id: string, seg = 4): void { if (this.p.t - this.falou > seg) { this.falou = this.p.t; void this.p.diz('capi', id, false); } }
  protected brilha(o: THREE.Vector3, n = 5): void { for (let i = 0; i < n; i++) this.p.m.solta('brilho', o.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.1 + Math.random() * 0.15, 0.08)), 0.045, new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.9, 0.2), 0.8); }
  /** Festa do fim, com a fala que fecha a história. */
  protected async acaba(fala: string): Promise<void> { const { p } = this; this.agora = ''; this.barra(1); p.dica(''); p.falaBaixo = false; p.faz('comemora', 'capi'); this.c.som.festa(); p.confete(); p.coracoes(p.a('capi'), 5); await p.diz('capi', fala); await p.espera(0.4); }
  protected abstract joga(): Promise<void>;
  async faz(): Promise<number> {
    const { p } = this; p.cenario.g.visible = false;
    try { await this.joga(); return this.erros; } finally { const a = p.atores.get('capi'); if (a) { a.livre = false; a.c.jeito = null; } }
  }
}
