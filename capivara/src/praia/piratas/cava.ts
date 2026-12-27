/** Cavar na areia: cada buraco mostra um número, quantos passos faltam até o tesouro mais perto. São três tesouros e poucas pazadas. */
import * as THREE from 'three';
import { Passageiro } from '../../parque/pose';
import { TINTA as T } from '../../parque/pecas';
import { areiaEm } from '../mar';
import { faz, pazinha } from '../pecas';
import type { Mesa, Regras, Vista } from '../jogo';
import { Etapa, embaralha } from './etapa';
import { buraco, mapinha, plaquinha, v3, xis } from './nau';

const COL = 5, LIN = 4, TESOUROS = 3, PAZADAS = 11, QUENTE = ['#2fae4a', '#e5432f', '#f08a24', '#e8c02c', '#5aa7d8', '#5a83d0', '#6b6fc0', '#6b6fc0'];
interface Casa { x: number; z: number; c: number; l: number; xis: THREE.Group; buraco: THREE.Group; num: THREE.Sprite | null; tem: boolean; feita: boolean }

export class Cava extends Etapa {
  readonly id = 'pi_cava' as const;
  toque = '';
  readonly total = TESOUROS;
  private casas: Casa[] = [];
  private mapas = Array.from({ length: TESOUROS }, () => faz((o) => mapinha(o)));
  private pa = faz((o) => pazinha(o, 0, 0, 0, 0, 0, 0, 1.5, T.coral));
  private quem: Passageiro | null = null;
  private achados = 0;
  private ocupada = false;
  private bate = 0;

  constructor(m: Mesa, r: Regras) {
    super(m, r);
    for (let l = 0; l < LIN; l++) for (let c = 0; c < COL; c++) {
      const x = (c - (COL - 1) / 2) * 0.56, z = -0.15 + l * 0.5, y = areiaEm(x, z), h: Casa = { x, z, c, l, xis: faz((o) => xis(o)), buraco: faz((o) => buraco(o)), num: null, tem: false, feita: false };
      h.xis.position.set(x, y, z); h.buraco.position.set(x, y + 0.012, z); this.casas.push(h); this.grupo.add(h.xis, h.buraco);
    }
    this.grupo.add(this.pa, ...this.mapas);
  }
  comeca(): void {
    const { capi } = this.m;
    this.inicio(PAZADAS, 'q_pi_pa');
    Object.assign(this, { achados: 0, ocupada: false, bate: 0 });
    const onde = new Set(embaralha(this.casas).slice(0, TESOUROS));
    for (const h of this.casas) { this.tiraNum(h); h.tem = onde.has(h); h.feita = false; h.xis.visible = true; h.xis.scale.setScalar(1); h.buraco.visible = false; }
    for (const p of this.mapas) p.visible = false;
    this.pa.visible = false;
    capi.raiz.position.set(0, areiaEm(0, -1.05), -1.05); capi.raiz.rotation.set(0, 0, 0);
    this.quem = new Passageiro(capi);
  }
  private tiraNum(h: Casa): void { if (!h.num) return; h.num.removeFromParent(); h.num.material.map?.dispose(); h.num.material.dispose(); h.num = null; }
  private poeNum(h: Casa): void {
    const falta = this.casas.filter((x) => x.tem && !x.feita);
    this.tiraNum(h);
    if (h.tem || !falta.length) return;
    const n = Math.min(...falta.map((x) => Math.abs(x.c - h.c) + Math.abs(x.l - h.l)));
    h.num = plaquinha(n, QUENTE[n]); h.num.position.set(h.x, h.buraco.position.y + 0.14, h.z + 0.04); this.grupo.add(h.num);
  }
  toca(p?: { x: number; y: number }): void {
    if (!p || this.ocupada) return;
    const l = this.casas.map((h) => { const q = this.naTela(v3(h.x, h.buraco.position.y, h.z)); return { h, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
    if (l.d < innerWidth * 0.13 && !l.h.feita) void this.cava(this.casas.indexOf(l.h));
  }
  async cava(i: number): Promise<void> {
    const h = this.casas[i], { som, capi } = this.m;
    if (this.ocupada || h.feita || !this.vidas) return;
    this.ocupada = true; h.feita = true; this.gasta();
    this.pa.visible = true;
    let n = 0;
    capi.raiz.rotation.y = Math.atan2(h.x - capi.raiz.position.x, h.z - capi.raiz.position.z) * 0.8;
    if (!(await this.anima(0.55, (k) => {
      const c = k * 2, u = c % 1; this.pa.position.set(h.x + 0.2, h.buraco.position.y + 0.34 - Math.sin(u * Math.PI) * 0.26, h.z + 0.05); this.pa.rotation.set(0.5, 0, -0.5 + Math.sin(u * Math.PI) * 0.6);
      h.xis.scale.setScalar(1 - k * 0.7); this.bate = Math.sin(u * Math.PI);
      if (Math.floor(c) >= n && n < 2) { n++; som.faz('areia'); this.poeira(v3(h.x, h.buraco.position.y, h.z), 9, 1); }
    }))) return;
    this.pa.visible = false; h.xis.visible = false; h.buraco.visible = true; this.bate = 0;
    if (h.tem) {
      const q = this.mapas[this.achados++]; q.visible = true;
      som.pegou(); som.festa(); this.m.brilhos(6); this.r.conta(); capi.agir('comemora');
      for (const x of this.casas) if (x.feita) this.poeNum(x);
      if (!(await this.anima(0.8, (k) => { q.position.set(h.x, h.buraco.position.y + 0.1 + Math.sin(Math.min(1, k * 1.25) * Math.PI / 2) * 0.32, h.z + 0.05); q.rotation.set(-0.5, Math.sin(k * 6) * 0.3, 0); q.scale.setScalar(0.4 + Math.min(1, k * 2) * 0.55); }))) return;
      if (this.achados >= TESOUROS) { if (await this.anima(0.5)) this.r.acaba(); return; }
    } else { this.poeNum(h); som.fx('pop1', 0.5, 1.1); }
    if (!this.vidas) {
      // mostra onde estavam, para a criança entender o número
      for (const x of this.casas) if (x.tem && !x.feita) { x.xis.visible = false; x.buraco.visible = true; const q = this.mapas[this.achados++]; if (q) { q.visible = true; q.position.set(x.x, x.buraco.position.y + 0.2, x.z); q.rotation.set(-0.9, 0, 0); q.scale.setScalar(0.7); } }
      if (await this.anima(1.4)) this.r.perde();
      return;
    }
    this.ocupada = false;
  }
  /** Para os testes: jogar bem é usar os números. */
  dica(): number {
    const pode = this.casas.map((h, i) => ({ h, i })).filter(({ h }) => !h.feita && this.casas.every((n) => !n.feita || n.tem || !n.num || Math.abs(n.c - h.c) + Math.abs(n.l - h.l) >= this.passos(n)));
    return (pode[Math.floor(pode.length / 2)] ?? { i: this.casas.findIndex((h) => !h.feita) }).i;
  }
  private passos(n: Casa): number { return Math.min(...this.casas.filter((x) => x.tem && !x.feita).map((x) => Math.abs(x.c - n.c) + Math.abs(x.l - n.l))); }
  vista(): Vista { const s = this.m.capi.tamanho; return { alvo: v3(0, 0.45 + 0.25 * s, 0.05), vira: 0, inclina: 0.62, largo: 3.0, alto: 2.7 + 0.5 * s }; }
  passo(dt: number, t: number): void {
    const q = this.quem;
    if (!q) return;
    for (const h of this.casas) if (!h.feita) h.xis.position.y = h.buraco.position.y - 0.012 + Math.max(0, Math.sin(t * 2.4 - h.c * 0.7 - h.l * 0.5)) * 0.02;
    q.ergue[0].passo(this.bate * 0.4, dt); q.ergue[1].passo(this.bate * 0.4, dt); q.cabeca.passo(0.22, dt); q.aplica(dt);
  }
}
