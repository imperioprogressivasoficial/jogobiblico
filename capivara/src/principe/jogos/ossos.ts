/** Ossinhos escondidos: a criança escolhe um montinho, ele cava, e a cor e as patinhas contam se o ossinho está perto ou longe. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { inteiro, macio, mola, sorteio, v3 } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import { RodadaDele, jogoDele, marca } from './base';

const DX = 0.84, DZ = 0.94, ATRAS = 0.44;
const QUENTE = 0xe2574b, MORNO = 0xf4b93a, FRIO = 0x4f9ad8;
export function osso(tam = 1): THREE.Group {
  const o = new Obra(); o.cor(0xfff4dc, 0.55).capsula(0.05 * tam, 0.2 * tam, 0, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-1, 1]) for (const y of [-1, 1]) o.bola(0.068 * tam, x * 0.13 * tam, y * 0.048 * tam, 0, 1, 1, 0.9);
  return o.fecha();
}
function patinha(): THREE.Group {
  const o = new Obra(); o.cor(0x7a4a2c, 1).bola(0.052, 0, 0.012, 0.02, 1, 0.2, 0.85);
  for (const [x, z] of [[-0.05, -0.04], [-0.018, -0.066], [0.018, -0.066], [0.05, -0.04]]) o.bola(0.02, x, 0.012, z, 1, 0.4, 1.2);
  return o.fecha();
}
interface Monte { c: number; l: number; p: THREE.Vector3; g: THREE.Group; terra: THREE.Object3D; buraco: THREE.Object3D; luz: THREE.Group; aberto: boolean; pes: THREE.Object3D[] }
class Ossos extends RodadaDele {
  private readonly montes: Monte[] = [];
  private readonly col: number; private readonly lin: number; private readonly z0: number;
  private certo!: Monte; private cavou = 0; private ocupado = true; private readonly deGraca: number;
  private readonly osso = this.poe(osso(1.25));
  private readonly pe = patinha();
  private raia = 0;
  constructor(p: Palco) {
    const [c, l] = [[3, 3], [4, 3], [4, 4]][p.nivel], z0 = -0.15 - ((l - 1) * DZ) / 2 + 0.55;
    super(p, [-1.02, z0 - 1.25, 0.35], [0.35, z0 - ATRAS, 0], 0.5, [], 0.72);
    this.col = c; this.lin = l; this.z0 = z0;
    this.total = [3, 4, 4][p.nivel] + Math.floor(p.fase / 5);
    this.tolera = [1, 4]; this.deGraca = [3, 4, 5][p.nivel];
    p.meta(0, this.total);
    const mt = new Obra(); mt.cor(0x8f5c34, 1).bola(0.3, 0, 0, 0, 1, 0.16, 0.94, 0, 0, 0, 20).cor(0xa56f42, 1).bola(0.23, 0, 0.01, 0, 1, 0.66, 0.94, 0, 0, 0, 18).cor(0xbd8856, 1); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.045; mt.bola(0.016 + (i % 3) * 0.006, Math.cos(a) * r, 0.01 + Math.sqrt(Math.max(0, 1 - (r / 0.23) ** 2)) * 0.15, Math.sin(a) * r * 0.94, 1, 0.8, 1); }
    const molde = mt.fecha();
    const bo = new Obra(); bo.cor(0x8f5c34, 1).aro(0.2, 0.05, 0, 0.005, 0, Math.PI / 2, 0, 0, Math.PI * 2, 24, 1, 1, 0.6).cor(0x4a2c18, 1).tubo(0.19, 0.19, 0.006, 0, 0.008, 0, 0, 0, 0, 22);
    const furo = bo.fecha();
    for (let y = 0; y < l; y++) for (let x = 0; x < c; x++) {
      const g = this.poe(new THREE.Group(), (x - (c - 1) / 2) * DX, 0, z0 + y * DZ), terra = molde.clone(), buraco = furo.clone(), luz = marca(0xffffff, 0.34);
      terra.rotation.y = x * 2.1 + y; buraco.visible = luz.visible = false; g.add(terra, buraco, luz);
      this.montes.push({ c: x, l: y, p: g.position, g, terra, buraco, luz, aberto: false, pes: [] });
    }
    this.osso.visible = false;
    p.fala(p.nivel ? 'j_pr_ossos2' : 'j_pr_ossos');
    this.esconde();
  }
  vista() { const fundo = (this.lin - 1) * DZ; return { alvo: v3(0, 0.1, this.z0 + fundo / 2 - 1.12), l: this.col * DX + 0.62, a: fundo + 3.0, de: v3(0, 1.25, 1) }; }
  private esconde(): void {
    const antes = this.certo; do this.certo = this.montes[inteiro(0, this.montes.length - 1)]; while (this.certo === antes);
    this.cavou = 0; this.ocupado = false; this.preso = 0.2;
  }
  /** A terra volta para todos os buracos. */
  private arruma(): void {
    for (const m of this.montes) { if (!m.aberto) continue; m.aberto = false; m.luz.visible = false; m.buraco.visible = false; m.terra.visible = true; this.cresce(m.terra, Math.random() * 0.15, 0.32); m.pes.forEach((x) => x.removeFromParent()); m.pes = []; }
  }
  /** Ele anda pelos corredores entre os montinhos, sem pisar em nenhum. */
  private vaiAte(m: Monte, fim: () => void): void {
    const d = this.dog, raia = m.l, z = this.z0 + raia * DZ - ATRAS, chega = () => { d.angulo = 0; this.raia = raia; fim(); };
    if (raia === this.raia) { if (Math.abs(d.p.x - m.p.x) < 0.03) { chega(); return; } d.vai(m.p.x, z, 2.5, chega); return; }
    const lado = d.p.x > m.p.x ? 1 : -1, vao = m.p.x + (lado * DX) / 2;
    d.vai(vao, d.p.z, 2.6, () => d.vai(vao, z, 2.6, () => d.vai(m.p.x, z, 2.4, chega)));
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || this.ocupado) return;
    const m = this.perto(d, this.montes.filter((x) => !x.aberto), (x) => x.p, 58); if (!m) return;
    this.ocupado = true; this.preso = 99; this.m.som.fx('mole1', 0.25, 1.1); this.anima(0.2, (k) => m.terra.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.1));
    this.vaiAte(m, () => this.cava(m));
  };
  private cava(m: Monte): void {
    this.focinho(0.75); this.lulu.olhar.set(0, -0.6);
    for (let i = 0; i < 3; i++) this.depois(0.24 + i * 0.16, () => { this.m.som.fx('mato1', 0.22, 0.8 + i * 0.12); for (let j = 0; j < 3; j++) this.m.solta('migalha', v3(m.p.x + sorteio(-0.1, 0.1), 0.12, m.p.z), sorteio(0.03, 0.06), v3(sorteio(-0.9, 0.9), sorteio(0.9, 1.7), sorteio(0.1, 0.9)), 0.55, 6); });
    this.anima(0.5, (k) => m.terra.scale.set(1 + k * 0.1, 1 - k * 0.95, 1 + k * 0.1), () => { m.terra.visible = false; m.terra.scale.setScalar(1); m.buraco.visible = true; m.aberto = true; this.lulu.olhar.set(0, 0); if (m === this.certo) this.achou(m); else this.longe(m); }, 0.24);
  }
  private achou(m: Monte): void {
    const o = this.osso; o.visible = true; o.position.set(m.p.x, 0.05, m.p.z); o.rotation.set(0, 0, 0);
    const ultima = this.feito + 1 >= this.total;
    this.anima(0.5, (k) => { o.position.y = 0.05 + mola(k) * 0.42; o.position.z = m.p.z + macio(k) * 0.3; o.rotation.y = k * Math.PI * 2; o.scale.setScalar(0.6 + 0.4 * k); });
    this.lulu.abana = 1; this.late('feliz'); this.faz('pula');
    this.depois(0.3, () => this.acertou(v3(m.p.x, 1.0, m.p.z), 10 + Math.max(0, this.deGraca - this.cavou) * 2, !ultima));
    this.depois(0.95, () => { this.leva(o, v3(this.ela.p.x + 0.42, 0.72, this.ela.p.z + 0.4), 0.5, 0.5, () => { this.m.som.fx('mole2', 0.3, 1.2); this.some2(o); this.lulu.abana = null; if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.jeito = 'senta'; this.vence(0.1); return; } this.arruma(); this.depois(0.3, () => this.esconde()); }); });
  }
  private some2(o: THREE.Object3D): void { this.anima(0.2, (k) => o.scale.setScalar(Math.max(0.001, 1 - k)), () => { o.visible = false; }); }
  private longe(m: Monte): void {
    this.cavou++; this.seguidos = 0; this.parada = 0; if (this.cavou > this.deGraca) this.erros++;
    const c = this.certo, d = Math.max(Math.abs(c.c - m.c), Math.abs(c.l - m.l)), cor = d <= 1 ? QUENTE : d === 2 ? MORNO : FRIO;
    m.luz.visible = true; m.luz.children.forEach((x, i) => { const q = (x as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material; q.color.setHex(cor); q.opacity = i ? 0.95 : 0.34; }); this.cresce(m.luz, 0, 0.3);
    this.m.som.sino(d <= 1 ? 740 : d === 2 ? 560 : 392);
    this.lulu.abana = d <= 1 ? 1 : d === 2 ? 0.45 : 0.1;
    if (d <= 1) this.late('chama'); else if (d > 2 || this.cavou % 2 === 0) this.faz('inclina');
    // no fácil as patinhas apontam o caminho; nas outras dificuldades só a cor fala
    if (this.nivel === 0 || (this.nivel === 1 && this.p.fase < 4)) {
      const r = v3(c.p.x - m.p.x, 0, c.p.z - m.p.z).normalize();
      for (let i = 0; i < 2; i++) { const q = this.pe.clone(); q.position.set(m.p.x + r.x * (0.4 + i * 0.13) + (i ? 0.03 : -0.03) * r.z, 0.012, m.p.z + r.z * (0.4 + i * 0.13) - (i ? 0.03 : -0.03) * r.x); q.rotation.y = Math.atan2(-r.x, -r.z); q.scale.setScalar(1.15); this.g.add(q); this.cresce(q, 0.12 + i * 0.12, 0.25, 1.15); m.pes.push(q); }
    }
    this.depois(0.35, () => { this.ocupado = false; this.preso = 0; });
  }
  protected roda(): void { this.p.olhar.set(THREE.MathUtils.clamp(0.3 + this.dog.p.x * 0.25, -0.4, 0.7), -0.35); }
  gesto() { return this.ocupado ? null : { de: this.certo.p.clone().setY(0.1) }; }
}
export const ossosDele = jogoDele('ossos', 'Ossinhos escondidos', 4, (p) => new Ossos(p), 72);
