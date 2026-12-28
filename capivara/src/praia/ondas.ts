/** Pular ondas de boia: a onda vem lá do fundo, e ela pula. Se passar sem pular, só molha e dá risada. */
import * as THREE from 'three';
import { Mola, Passageiro } from '../parque/pose';
import { Jogo, type Mesa, type Regras, type Vista } from './jogo';
import { mar } from './lugar';
import type { Crista } from './mar';
import { boia, faz } from './pecas';

const TOTAL = 6, MAXIMO = 12, ONDE = -4.7;
/** O mar serpenteia um pouco diferente em cada onda: aqui, quanto cada uma está adiantada bem na frente dela. */
const ADIANTA = [0, 1, 2].map((i) => 0.45 * Math.sin(i * 2.1) + 0.16 * Math.sin(i));
interface Onda extends Crista { passou: boolean }
const DURA = 0.95;

export class Ondas extends Jogo {
  readonly id = 'ondas' as const;
  toque = 'Pula!';
  readonly total = TOTAL;
  private boia = faz((o) => boia(o));
  private quem: Passageiro | null = null;
  private lista: Onda[] = [];
  private vel = 2.5;
  private pulo = 0;
  private alto = 0;
  private pulos = 0;
  private foram = 0;
  private molhou = 0;
  private riso = 0;
  private acabou = false;
  private bate = new Mola(0, 7, 0.45);

  constructor(m: Mesa, r: Regras) { super(m, r); this.grupo.add(this.boia); }
  private get s(): number { return this.m.capi.tamanho; }

  comeca(): void {
    const { capi } = this.m;
    this.vez++;
    Object.assign(this, { pulo: 0, alto: 0, pulos: 0, foram: 0, molhou: 0, riso: 0, acabou: false, vel: 2.5 });
    this.quem = new Passageiro(capi);
    const largo = this.s * (1 + 0.42 * Math.max(0, capi.peso)); // boia do tamanho da barriga
    this.boia.scale.set(largo, this.s, largo);
    capi.raiz.position.set(0, -0.6 * this.s, ONDE);
    capi.raiz.rotation.set(0, 0, 0);
    this.lista = [-12.5, -19.5, -26.5].map((z) => ({ z, alto: 0, espuma: 0, passou: false }));
    mar.manda = this.lista;
    mar.vaivem = { base: -2.3, sobe: 0.6, volta: 6 };
  }
  /** Quanto falta para a próxima onda chegar nela, em segundos. */
  private get chega(): number { return Math.min(9, ...this.lista.map((o, i) => (o.passou ? 9 : (ONDE - o.z - ADIANTA[i]) / this.vel))); }
  toca(): void {
    if (this.pulo > 0 || this.acabou) return;
    const { som, capi } = this.m;
    this.pulo = 0.0001;
    som.pulo();
    som.fx('agua3', 0.3, 1.2);
    capi.pular();
    this.espirra(new THREE.Vector3(0, 0, ONDE + 0.35), 7, 0.75);
  }
  /** A crista está passando por ela agora. */
  private passa(): void {
    const { som, capi } = this.m;
    this.foram++;
    const p = new THREE.Vector3(0, 0.12, ONDE + 0.4);
    if (this.pulo > 0.04 && this.pulo < 0.97) {
      const n = ++this.pulos;
      this.r.conta();
      som.pegou();
      this.riso = 0.9;
      this.m.solta('brilho', p.clone().setY(1.2 * this.s), 0.08, new THREE.Vector3(0.3, 0.9, 0.2), 0.9);
      if (n === 1 || n === 4) void this.m.fala('praia_pulo');
    } else {
      // passou por cima: água no rosto e gargalhada
      som.fx('agua2', 0.5, 1.15);
      som.faz('cocega');
      this.espirra(p, 20, 1.05);
      capi.molhado = 1;
      this.riso = 1.7;
      this.bate.v += 5;
      if (++this.molhou === 1) void this.m.fala('praia_molhou');
    }
    if (this.pulos >= TOTAL || this.foram >= MAXIMO) { this.acabou = true; void this.anima(1.3).then((ok) => { if (ok) this.r.acaba(); }); }
  }
  vista(): Vista { return { alvo: new THREE.Vector3(0, 1.06 * this.s, ONDE + 0.2), vira: 0, inclina: 0.23, largo: 3.1, alto: 2.55 * this.s + 0.4 }; }
  /** O botão acende quando a onda está quase chegando. */
  hora(): number { const c = this.chega; return this.pulo > 0 || this.acabou ? 0 : c > 1.15 || c < 0.02 ? 0 : Math.min(1, (1.15 - c) / 0.35); }
  passo(dt: number, t: number): void {
    const { quem: q, lista } = this, { capi } = this.m;
    if (!q) return;
    lista.forEach((o, i) => {
      o.z += this.vel * dt;
      const perto = THREE.MathUtils.smoothstep(o.z, -17, -7.5);
      o.alto = (0.1 + 0.3 * perto) * (1 - THREE.MathUtils.smoothstep(o.z, -3.4, -2.0));
      o.espuma = perto * (1 - THREE.MathUtils.smoothstep(o.z, -2.7, -1.9));
      if (!o.passou && o.z + ADIANTA[i] >= ONDE) { o.passou = true; if (!this.acabou) this.passa(); }
      if (o.z > -1.6) { o.z = Math.min(...lista.map((x) => x.z)) - 7; o.passou = false; this.m.som.faz('ondinha'); }
    });
    if (this.pulo > 0) { this.pulo += dt / DURA; if (this.pulo >= 1) { this.pulo = 0; this.bate.v -= 3.2; this.m.som.fx('agua1', 0.4, 1.05); this.espirra(new THREE.Vector3(0, 0, ONDE + 0.35), 9, 0.8); } }
    this.riso = Math.max(0, this.riso - dt);
    this.alto = this.pulo ? 4 * this.pulo * (1 - this.pulo) * 0.7 * this.s : 0;
    const agua = mar.nivel(0, ONDE), balanco = this.bate.passo(0, dt) * 0.12;
    // a boia segura ela na cinturinha: as duas sobem e descem com a água
    const base = agua + balanco - 0.56 * this.s;
    capi.raiz.position.set(0, base + this.alto, ONDE);
    capi.raiz.rotation.set(Math.sin(t * 1.3) * 0.03 - (this.pulo ? 0.06 : 0), Math.sin(t * 0.7) * 0.07, Math.sin(t * 1.1) * 0.035);
    for (const i of [0, 1] as const) q.ergue[i].passo(this.pulo ? 1 : this.riso > 0.4 ? 0.55 : 0.3, dt);
    q.riso.passo(this.riso > 0 || this.pulo > 0 ? 1 : 0, dt);
    q.aplica(dt);
    this.boia.position.copy(capi.raiz.position).y = base + this.alto * 0.93 + 0.58 * this.s;
    this.boia.rotation.set(capi.raiz.rotation.x + Math.sin(t * 1.7) * 0.03, 0.3, capi.raiz.rotation.z * 1.5);
    if (capi.molhado && this.riso <= 0) capi.molhado = 0.45;
  }
  larga(): void {
    super.larga();
    this.quem?.livra();
    this.quem = null;
    this.lista = [];
    this.m.capi.molhado = 0;
    mar.manda = null;
  }
}
