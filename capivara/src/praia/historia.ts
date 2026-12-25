/** A história de Jonas e o peixão, contada pela Filó com o mar da praia de palco: quatro cenas calmas, sem susto. */
import * as THREE from 'three';
import FALAS from '../falas.json';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { mar } from './lugar';
import { areiaEm, type Crista } from './mar';
import { barquinho, faz, pegadas, peixao } from './pecas';

const CENAS = 4, REF = 'Jonas 1 a 3';
const suave = THREE.MathUtils.smoothstep;

export class Historia extends Jogo {
  readonly id = 'historia' as const;
  toque = '';
  readonly total = CENAS;
  private barco = faz(barquinho);
  private peixe = faz(peixao);
  private pes = faz((o) => pegadas(o));
  private n = 1;
  private t = 0;
  private lista: Crista[] = [];
  private pulou = false;

  constructor(m: Mesa, r: Regras) { super(m, r); this.grupo.add(this.barco, this.peixe, this.pes); }
  comeca(): void {
    this.vez++;
    const { capi } = this.m, s = capi.tamanho;
    // ela assiste de costas para a gente, olhando o mar
    capi.raiz.position.set(-1.12 * s, 0, 1.0);
    capi.raiz.rotation.set(0, Math.PI - 0.6, 0);
    this.lista = [-9, -16, -23].map((z) => ({ z, alto: 0, espuma: 0 }));
    mar.manda = this.lista;
    mar.vaivem = { base: -2.4, sobe: 0.7, volta: 6.4 };
    this.pes.position.set(0.95, areiaEm(0.95, -1.2) + 0.004, -1.5);
    this.cena(1);
  }
  private cena(n: number): void {
    this.n = n;
    this.t = 0;
    this.pulou = false;
    this.barco.visible = n < 3;
    this.peixe.visible = n > 2;
    this.pes.visible = n === 4;
  }
  abre(): void { void this.m.fala('jo1', 'tartaruga', true); }
  cartao(): string {
    const t = (FALAS.tartaruga as Record<string, string>)[`jo${this.n}`];
    return `<div class="pr-conto"><img src="./amigos/tartaruga.webp" alt="Filó"><p>${t}</p><div class="pr-pontos">${[1, 2, 3, 4].map((k) => `<i class="${k <= this.n ? 'foi' : ''}"></i>`).join('')}<small>${REF}</small></div><button class="acao verde" id="b-segue"><span>${this.n < CENAS ? 'Continuar' : 'Amém'}</span></button></div>`;
  }
  /** Continuar, ou o Amém do fim. */
  segue(): void {
    this.m.som.toque();
    this.r.conta();
    if (this.n < CENAS) {
      this.cena(this.n + 1);
      this.r.botoes();
      void this.m.fala(`jo${this.n}`, 'tartaruga', true);
      return;
    }
    const { capi } = this.m, de = capi.raiz.rotation.y;
    void this.anima(0.5, (k) => { capi.raiz.rotation.y = de + (0.1 - de) * suave(k, 0, 1); });
    this.r.acaba();
  }
  toca(): void { /* só o botão vira a página */ }
  vista(): Vista { return { alvo: new THREE.Vector3(0, 1.35, -1.6), vira: 0, inclina: 0.2, largo: 3.6, alto: 4.1 }; }
  passo(dt: number, t: number): void {
    this.t += dt;
    const { barco: b, peixe: p, lista, n } = this;
    // só na segunda cena o mar fica mais agitado
    lista.forEach((o) => {
      o.z += dt * 1.5;
      if (o.z > -1.9) o.z = Math.min(...lista.map((x) => x.z)) - 7;
      const k = suave(o.z, -20, -9) * (1 - suave(o.z, -3.6, -2.2)), alto = n === 2 ? 0.34 : 0.13;
      o.alto += (alto * k - o.alto) * Math.min(1, dt * 2);
      o.espuma += ((n === 2 ? 0.9 : 0.35) * k - o.espuma) * Math.min(1, dt * 2);
    });
    if (b.visible) {
      const x = n === 1 ? -0.9 + 1.7 * suave(this.t, 0, 9) : 0.8 + Math.sin(t * 0.5) * 0.25, z = -7.2, f = n === 2 ? 1 : 0.35;
      b.position.set(x, mar.nivel(x, z) + 0.08, z);
      b.rotation.set(Math.sin(t * 1.3) * 0.08 * f, 0.3, Math.sin(t * 1.05) * 0.2 * f);
      b.scale.setScalar(1.05);
      if (n === 2 && !this.pulou && this.t > 1.6) { this.pulou = true; this.m.som.mergulho(); for (let i = 0; i < 2; i++) this.espirra(new THREE.Vector3(1.9, 0.1, z + 0.5), 14, 1.25); }
    }
    if (p.visible) {
      if (n === 3) {
        // sobe do fundo, sorri e fica nadando devagarinho
        const k = suave(this.t, 0.2, 2), x = 0.85 + Math.sin(t * 0.45) * 0.35, z = -6.6;
        p.position.set(x, mar.nivel(x, z) - 1.7 * (1 - k) + 0.24 + Math.sin(t * 1.2) * 0.08, z);
        p.rotation.set(0, -0.5 + Math.sin(t * 0.45 + 1) * 0.12, 0.1 * (1 - k) + Math.sin(t * 1.2 + 1) * 0.05);
        if (!this.pulou && this.t > 0.7) { this.pulou = true; this.m.som.fx('agua2', 0.5, 0.85); this.espirra(new THREE.Vector3(x, 0.1, z + 0.6), 16, 1.1); }
      } else {
        // encosta na beirinha, e as pegadas seguem pela areia
        const k = suave(this.t, 0, 2.6), z = -6.4 + 1.7 * k, x = 0.75 + 0.1 * k;
        p.position.set(x, mar.nivel(x, z) + 0.2 + Math.sin(t * 1.2) * 0.05, z);
        p.rotation.set(0, -0.95, Math.sin(t * 1.2 + 1) * 0.04);
        this.pes.visible = this.t > 1.8;
      }
      p.scale.setScalar(1.12);
    }
  }
  larga(): void { super.larga(); this.lista = []; mar.manda = null; }
}
