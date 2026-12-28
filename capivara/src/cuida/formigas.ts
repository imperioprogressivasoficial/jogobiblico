/** As formigas: cada folha-barquinho leva a quantidade certa de volta para o formigueiro. Contar, somar, tirar e repartir. */
import * as THREE from 'three';
import { sala } from '../negocio/pecas';
import { v3 } from '../palco';
import { saco } from '../variar';
import { DO, Visita, macio } from './base';
import { LUGAR_FOLHA, folha, formiga, formigueiro } from './miudos';

/** A conta da folha, pela idade: [o que está escrito, quantas formigas]. */
const CONTAS: [string, number][][] = [
  [['2', 2], ['3', 3], ['4', 4], ['5', 5], ['6', 6], ['7', 7], ['8', 8]],
  [['2 + 3', 5], ['4 + 2', 6], ['3 + 4', 7], ['5 + 3', 8], ['6 + 3', 9], ['8 − 3', 5], ['9 − 5', 4], ['10 − 4', 6], ['7 − 4', 3], ['10 − 2', 8], ['5 + 5', 10], ['6 − 4', 2]],
  [['2 × 4', 8], ['3 × 3', 9], ['2 × 5', 10], ['12 ÷ 4', 3], ['18 ÷ 3', 6], ['20 ÷ 5', 4], ['35 ÷ 5', 7], ['16 ÷ 2', 8], ['21 − 14', 7], ['32 − 27', 5], ['½ de 12', 6], ['¼ de 20', 5], ['7 × 0 + 3', 3]],
];
interface Bicho { o: THREE.Object3D; casa: THREE.Vector3; /** Lugar na folha, ou -1. */ vaga: number; indo: boolean; fase: number }
const FOLHA = v3(0.02, 0.06, 0.66), TOCA = v3(1.02, 0.05, -0.72), RODADAS = 4, BARCO = 1.42, NA_FOLHA = 0.8;
export class JogoFormigas extends Visita {
  rodada = 0; quer = 0; bichos: Bicho[] = [];
  private barco!: THREE.Object3D;
  get subiram(): number { return this.bichos.filter((b) => b.vaga >= 0).length; }
  protected async joga(): Promise<void> {
    const { p, c } = this;
    c.poe(sala(), 0, 0, 0); c.poe(formigueiro(), TOCA.x, TOCA.y, TOCA.z, 1.05);
    await p.entra('capi', -0.72, -0.62, 0.25);
    p.camera(0, 0.3, 1.0, 2.86, 3.8, 0, 0.62);
    for (let i = 0; i < 10; i++) { const casa = v3(-0.96 + (i % 5) * 0.48, 0.05, 1.86 + Math.floor(i / 5) * 0.74); this.bichos.push({ o: c.poe(formiga(i), casa.x, casa.y, casa.z, 1.12, (i % 3 - 1) * 0.3), casa, vaga: -1, indo: false, fase: i * 1.3 }); }
    c.quadro = () => { for (const b of this.bichos) if (!b.indo) { b.o.position.y = (b.vaga < 0 ? b.casa.y : this.barco.position.y + 0.04) + Math.max(0, Math.sin(p.t * 3 + b.fase) - 0.7) * 0.09; b.o.rotation.z = Math.sin(p.t * 4 + b.fase) * 0.05; } this.escreve(); };
    this.barco = c.poe(folha(), FOLHA.x, FOLHA.y, FOLHA.z, BARCO); c.brota(this.barco);
    p.certo = () => { if (this.presa || this.agora !== 'conta') return null; const n = this.subiram; const b = n === this.quer ? null : this.bichos.find((x) => !x.indo && (n < this.quer) === (x.vaga < 0)); return b ? { de: b.o.position.clone().add(v3(0, 0.15, 0)) } : null; };
    p.aoPegar = (d) => this.toca(d.x, d.y);
    await p.diz('capi', 'cu_f_oi');
    for (this.rodada = 0; this.rodada < RODADAS; this.rodada++) await this.leva();
    await this.acaba('cu_f_fim');
  }
  private escreve(): void { const { p } = this, q = this.barco.position; p.etiqueta('conta', this.agora === 'conta' ? this.texto : '', v3(q.x, q.y + 0.47 * BARCO, q.z - 0.24 * BARCO)); if (!this.idade) p.etiqueta('tem', this.agora === 'conta' && this.subiram ? `${this.subiram}` : '', v3(q.x + 1.08, q.y + 0.3, q.z + 0.3)); }
  private texto = '';
  private async leva(): Promise<void> {
    const { p, c, idade } = this, l = CONTAS[idade];
    const [t, n] = l[+saco(`cu_formiga${idade}`, l.map((_, i) => `${i}`))]; this.texto = t; this.quer = n;
    this.agora = 'conta'; this.presa = false;
    if (!this.rodada) this.diz(idade ? 'cu_f_conta' : 'cu_f_num', 0);
    const b = p.baixo('<button class="acao verde" id="cu-vai">Partiu!</button>');
    let vai = false; b.querySelector<HTMLElement>('#cu-vai')!.onclick = () => { if (!this.presa && this.subiram && !this.bichos.some((x) => x.indo)) vai = true; };
    for (;;) {
      await p.ate(() => vai); vai = false;
      if (this.subiram === this.quer) break;
      this.erros++; c.som.nao(); p.a('capi').c.negar(); this.falouQuase(); this.presa = true;
      await c.anima(0.5, (k) => { this.barco.rotation.z = Math.sin(k * 20) * 0.06 * (1 - k); }); this.presa = false;
    }
    this.presa = true; this.agora = ''; p.baixo(''); c.som.brilho(); this.brilha(this.barco.position.clone(), 10); p.faz('palmas', 'capi');
    await this.navega();
    this.barra((this.rodada + 1) / RODADAS);
  }
  private falouQuase(): void { this.diz(this.subiram > this.quer ? 'cu_f_mais' : 'cu_f_menos', 2); }
  /** A folha escorrega até o formigueiro, elas descem e as próximas chegam pela esquerda. */
  private async navega(): Promise<void> {
    const { p, c } = this, foi = this.bichos.filter((b) => b.vaga >= 0), de = this.barco.position.clone(), ate = v3(0.5, 0.06, 0.24), dentro = foi.map((b) => b.o.position.clone().sub(de));
    foi.forEach((b) => { b.indo = true; }); c.som.fx('vupt', 0.25, 1.1);
    await c.anima(0.9, (k) => { this.barco.position.lerpVectors(de, ate, macio(k)); this.barco.rotation.z = Math.sin(k * 9) * 0.04; foi.forEach((b, i) => { b.o.position.copy(this.barco.position).add(dentro[i]); }); });
    await Promise.all(foi.map(async (b, i) => { await p.espera(i * 0.09); c.som.sino(DO[i]); await c.leva(b.o, TOCA.clone().add(v3(0, 0.38, 0)), 0.42, 0.34); b.o.visible = false; }));
    const volta = this.barco.position.clone(); await c.anima(0.5, (k) => this.barco.position.lerpVectors(volta, FOLHA, macio(k)));
    if (this.rodada >= RODADAS - 1) return;
    await Promise.all(foi.map(async (b, i) => { b.vaga = -1; const s = 1.12, x0 = -2.0 - i * 0.2; b.o.scale.setScalar(s); b.o.visible = true; await c.anima(0.7, (k) => { b.o.position.set(x0 + (b.casa.x - x0) * macio(k), b.casa.y + Math.abs(Math.sin(k * 14)) * 0.06, b.casa.z); }); b.indo = false; }));
  }
  private toca(x: number, y: number): void {
    const { p, c } = this; if (this.presa || this.agora !== 'conta') return;
    const q = this.bichos.filter((b) => !b.indo).map((b) => { const a = p.naTela(b.o.position.clone().add(v3(0, 0.15, 0))); return { b, d: Math.hypot(a.x - x, a.y - y) }; }).sort((a, z) => a.d - z.d)[0];
    if (!q || q.d > 46) return;
    const { b } = q; b.indo = true;
    if (b.vaga >= 0) { b.vaga = -1; c.som.fx('pop2', 0.3, 0.9); void c.leva(b.o, b.casa, 0.36, 0.4, 1.12).then(() => { b.indo = false; }).catch(() => 0); return; }
    const livre = LUGAR_FOLHA.findIndex((_, i) => !this.bichos.some((z) => z.vaga === i)); if (livre < 0) { b.indo = false; return; }
    b.vaga = livre; c.som.sino(DO[Math.min(9, this.subiram - 1)]); c.som.fx('pop1', 0.25, 1.1);
    void c.leva(b.o, this.barco.position.clone().add(LUGAR_FOLHA[livre].clone().multiplyScalar(BARCO)), 0.36, 0.42, NA_FOLHA).then(() => { b.indo = false; }).catch(() => 0);
  }
}
