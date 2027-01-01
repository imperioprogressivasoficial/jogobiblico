/** A ovelhinha perdida: ela se esconde atrás das moitas, dá uma espiada, e a criança procura. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, inteiro, macio, mistura, sorteio, um, v3 } from './base';
import { coisa } from './objetos';

export function ovelhinha(): THREE.Group {
  const o = new Obra();
  o.cor(0xfffaf0, 1, 'pano').bola(0.3, 0, 0.36, 0, 1.05, 0.95, 0.95);
  for (let i = 0; i < 16; i++) { const [a, b] = [i * 2.4, 0.5 + (i % 5) * 0.42]; o.bola(0.11, Math.cos(a) * Math.sin(b) * 0.26, 0.38 + Math.cos(b) * 0.25, Math.sin(a) * Math.sin(b) * 0.24); }
  o.cor(0xf3d9c4, 0.9, 'pano').bola(0.17, 0, 0.64, 0.2, 1, 1.05, 0.95).bola(0.07, -0.2, 0.68, 0.14, 1.7, 0.7, 0.6, 0, 0, 0.5).bola(0.07, 0.2, 0.68, 0.14, 1.7, 0.7, 0.6, 0, 0, -0.5);
  o.cor(0xfffaf0, 1, 'pano').bola(0.1, -0.07, 0.8, 0.17).bola(0.11, 0.05, 0.83, 0.15).bola(0.08, 0.13, 0.78, 0.17);
  for (const s of [-1, 1]) { o.cor(0x2f2523, 0.2).bola(0.034, s * 0.075, 0.66, 0.35, 1, 1.25, 0.6).cor(0xffffff, 0.2).bola(0.011, s * 0.075 + 0.01, 0.675, 0.372).cor(0xf4a9a8, 0.8).bola(0.03, s * 0.115, 0.59, 0.325, 1.2, 0.8, 0.4).cor(0x8a6a58, 0.8).tubo(0.045, 0.05, 0.14, s * 0.13, 0, 0.12).tubo(0.045, 0.05, 0.14, s * 0.13, 0, -0.12); }
  o.cor(0xd98a8a, 0.6).bola(0.026, 0, 0.6, 0.37, 1.3, 0.8, 0.5);
  return o.fecha();
}
interface Moita { x: number; z: number; o: THREE.Group; tem: 'ovelha' | 'outro' | ''; olhou: boolean }

class Ovelha extends Rodada {
  private moitas: Moita[] = [];
  private readonly ovelhas: { o: THREE.Group; em: Moita | null; t: number; sobe: number }[] = [];
  private readonly acham: number;
  private readonly curral = v3(0.95, 0, -2.3);
  private noCurral = 0;
  constructor(p: Palco) {
    super(p, [-0.95, -2.35, 0.35], [], 0.96);
    const { nivel: n, fase: f } = p;
    this.acham = [1, 1, 2][n] + (f > 6 ? 1 : 0);
    this.total = this.acham * ([4, 5, 4][n] + Math.floor(f / 4));
    this.tolera = [[3, 7], [3, 7], [4, 9]][n] as [number, number];
    p.meta(0, this.total);
    const lugares: [number, number][] = n === 0 ? (f < 4 ? [[-0.95, -0.9], [0.85, -0.85], [-0.75, 0.55], [0.9, 0.7]] : [[-1.1, -1.0], [0.1, -1.05], [1.15, -0.75], [-0.75, 0.35], [0.7, 0.6]]) : [-1.05, 0.05, 1.15].flatMap((z, l) => (l === 1 && n === 1 ? [-0.6, 0.6] : [-1.1, 0, 1.1]).map((x): [number, number] => [x + (l === 1 && n === 2 ? 0.12 : 0), z]));
    const moldes = [0, 1, 2].map(() => { const o = new Obra(); for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.2832; o.varia(0.09).cor(o.um([0x4f9a3f, 0x5aa648, 0x468c38]), 0.95).bola(o.s(0.17, 0.23), Math.cos(a) * o.s(0.2, 0.34), o.s(0.14, 0.42), Math.sin(a) * 0.2, 1, 0.95, 0.9); } o.cor(0x57a345, 0.95).bola(0.34, 0, 0.3, 0, 1.15, 0.95, 0.8); for (let i = 0; i < 6; i++) o.cor(o.um([0xf7b6cc, 0xffffff, 0xf9d768]), 0.7).bola(0.035, o.s(-0.36, 0.36), o.s(0.25, 0.55), o.s(0.22, 0.3)); return o.fecha(); });
    lugares.forEach(([x, z], i) => { const o = this.poe(moldes[i % 3].clone(), x, 0, z); o.rotation.y = sorteio(-0.3, 0.3); this.cresce(o, i * 0.05); this.moitas.push({ x, z, o, tem: '', olhou: false }); });
    this.obra((o) => { o.cor(0xc99a5a, 0.85, 'madeira'); for (let i = 0; i < 5; i++) o.cubo(0.09, 0.5, 0.09, -0.66 + i * 0.33, 0, 0.42, 0, 0, 0, 0.03); o.cubo(1.45, 0.08, 0.05, 0, 0.32, 0.45, 0, 0, 0, 0.02).cubo(1.45, 0.08, 0.05, 0, 0.14, 0.45, 0, 0, 0, 0.02); }, this.curral.x, 0, this.curral.z);
    for (let i = 0; i < this.acham; i++) { const o = this.poe(ovelhinha()); o.visible = false; this.ovelhas.push({ o, em: null, t: 0, sobe: 0 }); }
    p.fala('j_ovelha');
    this.preso = 0.8;
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.45, -0.5), l: 3.85, a: 4.6, de: v3(0, 0.85, 1) }; }
  private nova(): void {
    const l = mistura(this.moitas);
    for (const m of this.moitas) { m.tem = ''; m.olhou = false; }
    this.ovelhas.forEach((v, i) => { v.em = l[i]; l[i].tem = 'ovelha'; v.t = -0.3 - i * 0.5; v.sobe = 0; v.o.visible = true; v.o.scale.setScalar(1); });
    if (l[this.acham]) l[this.acham].tem = 'outro';
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const m = this.perto(d, this.moitas, (x) => v3(x.x, 0.35, x.z), 62);
    if (!m) return;
    this.m.som.fx(um(['mato1', 'mato2']), 0.4, 1.1);
    this.treme(m.o, 0.35);
    const v = this.ovelhas.find((q) => q.em === m);
    if (!v) {
      if (m.olhou) return;
      m.olhou = true;
      this.errou();
      // tinha outra coisa ali: uma borboleta sai voando
      const o = this.poe(coisa(um(['borboleta', 'joaninha', 'passarinho']), 0.32), m.x, 0.4, m.z);
      this.anima(1.1, (k) => { o.position.set(m.x + Math.sin(k * 9) * 0.2, 0.4 + k * 1.9, m.z); o.scale.setScalar(1 - k * 0.5); }, () => o.removeFromParent());
      return;
    }
    v.em = null; m.tem = '';
    this.preso = 0.5;
    this.alcance = 1;
    this.m.som.fx('../../bichos/me1', 0.45, 1.15);
    this.acertou(v3(m.x, 1.2, m.z));
    if (this.feito === 1) this.p.fala('j_ovelha2');
    const i = this.noCurral++;
    const casa = v3(this.curral.x + ((i % 4) - 1.5) * 0.34, 0, this.curral.z - Math.floor(i / 4) * 0.25);
    const de = v3(m.x, 0, m.z);
    this.anima(0.3, (k) => { v.o.position.set(m.x, Math.sin(k * Math.PI) * 0.6, m.z + k * 0.35); });
    this.anima(0.95, (k) => { const e = macio(k); v.o.position.set(de.x + (casa.x - de.x) * e, Math.abs(Math.sin(k * Math.PI * 4)) * 0.22, de.z + 0.35 + (casa.z - de.z - 0.35) * e); v.o.rotation.y = Math.atan2(casa.x - de.x, casa.z - de.z) * (1 - k); }, () => {
      // fica uma no curral e a de verdade volta a se esconder
      if (i < 8) { const c = this.poe(v.o.clone(), casa.x, 0, casa.z); c.scale.setScalar(0.72); }
      v.o.visible = false;
      if (this.acabando || this.ovelhas.some((q) => q.em)) return;
      this.preso = 0.4;
      this.nova();
    }, 0.3);
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    const [fica, some] = [[1.5, 1.0, 0.7][this.nivel], [1.0, 1.7, 2.4][this.nivel]];
    for (const v of this.ovelhas) {
      if (!v.em) continue;
      v.t += dt;
      const ciclo = fica + some;
      const q = ((v.t % ciclo) + ciclo) % ciclo;
      const alvo = v.t > 0 && q < fica ? 1 : 0;
      if (alvo && v.sobe < 0.02) { this.m.som.fx('mato1', 0.16, 1.5); if (this.nivel === 0) this.m.som.fx('../../bichos/me2', 0.14, 1.3); }
      v.sobe += (alvo - v.sobe) * (1 - Math.exp(-dt * 11));
      v.o.position.set(v.em.x + 0.02, -0.42 + v.sobe * [0.86, 0.8, 0.72][this.nivel] + Math.sin(this.t * 5) * 0.02 * v.sobe, v.em.z - 0.16);
      v.o.rotation.set(0, Math.sin(this.t * 4) * 0.18 * v.sobe, 0);
      // depois de algumas espiadas, no difícil ela troca de moita
      if (this.nivel === 2 && !alvo && v.sobe < 0.05 && v.t > ciclo * 2) { const l = this.moitas.filter((m) => !m.tem); if (l.length) { v.em.tem = ''; v.em = um(l); v.em.tem = 'ovelha'; v.em.olhou = false; this.treme(v.em.o, 0.3); } v.t = -0.2; }
    }
    this.p.olhar.set(Math.sin(this.t * 0.7) * 0.4, -0.35);
  }
  gesto() { const v = this.ovelhas.find((q) => q.em); return v?.em ? { de: v3(v.em.x, 0.35, v.em.z) } : null; }
}
void inteiro;
export const ovelha: Jogo = { id: 'ovelha', tipo: 'pensar', abre: 1, nome: 'A ovelhinha perdida', foco: 40, icone: 'j_ovelha', cria: (p) => new Ovelha(p), objeto: ovelhinha };
