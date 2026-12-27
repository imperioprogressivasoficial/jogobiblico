/** Hora do gol: arraste a bola na direção do canto e solte. O goleiro corre de um lado para o outro. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, sorteio, v3 } from './base';
import { Ator } from '../ator';

const GZ = -2.4, GX = 1.55, GY = 1.75;
function bolaDeFutebol(): THREE.Group {
  const o = new Obra();
  o.cor(0xffffff, 0.45).bola(0.2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 30);
  const f = (1 + Math.sqrt(5)) / 2;
  o.cor(0x37302e, 0.6);
  for (const [x, y, z] of [[0, 1, f], [0, 1, -f], [0, -1, f], [0, -1, -f], [1, f, 0], [1, -f, 0], [-1, f, 0], [-1, -f, 0], [f, 0, 1], [f, 0, -1], [-f, 0, 1], [-f, 0, -1]]) { const n = v3(x, y, z).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), n); o.geo(new THREE.SphereGeometry(0.203, 5, 2, 0, 6.2832, 0, 0.36).rotateX(Math.PI / 2), new THREE.Matrix4().makeRotationFromQuaternion(q)); }
  return o.fecha();
}
class Gol extends Rodada {
  private readonly bola = this.poe(bolaDeFutebol());
  private readonly goleiro: Ator;
  private gx = 0;
  private gv = 1;
  private pega: { x: number; y: number } | null = null;
  private readonly pontos: THREE.Mesh[] = [];
  private readonly alvo: THREE.Group;
  private ax = 0;
  private ay = 0.9;
  private voa = false;
  private chutes = 0;
  constructor(p: Palco) {
    super(p, [-1.2, 0.95, 0.7], [[VIZINHOS[(p.fase + 1) % 4], 0, GZ + 0.25, 0, 0.8]], 0.86);
    const { nivel: n, fase: f } = p;
    this.goleiro = this.turma[0];
    this.total = [6, 8, 10][n] + Math.floor(f / 3);
    this.tolera = [3, 7];
    this.gv = ([0.75, 1.3, 1.75][n] + f * 0.04) * (f % 2 ? 1 : -1);
    p.meta(0, this.total);
    this.obra((o) => {
      o.cor(0xffffff, 0.4).tubo(0.06, 0.06, GY, -GX, 0, GZ, 0, 0, 0, 16).tubo(0.06, 0.06, GY, GX, 0, GZ, 0, 0, 0, 16).barra([-GX, GY, GZ], [GX, GY, GZ], 0.06);
      o.cor(0xf4f6f8, 0.9);
      for (let i = 0; i <= 12; i++) { const x = -GX + (i * GX) / 6; o.barra([x, GY, GZ], [x, 0.02, GZ - 0.75], 0.009); }
      for (let i = 1; i < 7; i++) { const k = i / 7; o.barra([-GX, GY * (1 - k), GZ - 0.75 * k], [GX, GY * (1 - k), GZ - 0.75 * k], 0.009); }
      o.cor(0xffffff, 0.9).cubo(3.8, 0.012, 0.06, 0, 0.004, GZ + 0.06, 0, 0, 0, 0.004).cubo(3.0, 0.012, 0.05, 0, 0.004, -0.55, 0, 0, 0, 0.004).cubo(0.05, 0.012, 1.9, -1.5, 0.004, -1.5, 0, 0, 0, 0.004).cubo(0.05, 0.012, 1.9, 1.5, 0.004, -1.5, 0, 0, 0, 0.004).tubo(0.07, 0.07, 0.012, 0, 0.004, 0.95, 0, 0, 0, 20);
    });
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95 })); b.visible = false; this.pontos.push(this.poe(b)); }
    const a = new Obra(); a.cor(0xe2574b, 0.6).aro(0.27, 0.035, 0, 0, 0).cor(0xffffff, 0.6).aro(0.19, 0.03, 0, 0, 0).cor(0xf4c440, 0.5, 'liso', 0.3).bola(0.1, 0, 0, 0, 1, 1, 0.25);
    this.alvo = this.poe(a.fecha()); this.alvo.visible = n > 0;
    p.fala('j_gol');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.75, -0.7), l: 3.6, a: 4.4, de: v3(0, 0.55, 1) }; }
  private nova(): void {
    this.bola.position.set(0, 0.2, 0.95); this.bola.rotation.set(0, 0, 0);
    this.cresce(this.bola, 0, 0.25);
    this.voa = false; this.preso = 0.15;
    if (this.nivel > 0) { this.ax = sorteio(0.7, 1.15) * (Math.random() < 0.5 ? -1 : 1); this.ay = inteiro(0, 1) ? 1.3 : 0.5; this.alvo.position.set(this.ax, this.ay, GZ + 0.08); this.cresce(this.alvo, 0, 0.3); }
  }
  /** O dedo, na distância do gol: é ali que a bola vai chegar. */
  private mira(d: Dedo): THREE.Vector3 {
    const [bx, by] = this.p.tela(v3(0, 0.2, 0.95));
    const [ex] = this.p.tela(v3(GX, 0.8, GZ)), [mx] = this.p.tela(v3(0, 0.8, GZ)), [, cy] = this.p.tela(v3(0, GY, GZ)), [, chao] = this.p.tela(v3(0, 0, GZ));
    // a linha da bola até o dedo segue reto até o gol
    const [dx, dy] = [d.x - bx, Math.max(1, by - d.y)];
    const alturaTela = (chao - cy) / GY;
    const y = THREE.MathUtils.clamp((chao - d.y) / alturaTela, 0.22, GY - 0.25);
    const sobe = by - (chao - y * alturaTela);
    return v3(THREE.MathUtils.clamp(((dx / dy) * Math.max(dy, sobe)) / ((ex - mx) / GX), -GX - 0.5, GX + 0.5), y, GZ);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (this.voa) return;
    if (tipo === 'desce') { this.pega = { x: d.x, y: d.y }; return; }
    if (!this.pega) return;
    const longe = this.pega.y - d.y > 26;
    const m = this.mira(d);
    if (tipo === 'anda') { this.pontos.forEach((b, i) => { b.visible = longe; const k = (i + 1) / 7; b.position.lerpVectors(v3(0, 0.2, 0.95), m, k); b.position.y += Math.sin(k * Math.PI) * 0.35; }); return; }
    this.pega = null;
    this.pontos.forEach((b) => { b.visible = false; });
    if (longe) this.chuta(m);
  };
  private chuta(m: THREE.Vector3): void {
    this.voa = true; this.preso = 9; this.chutes++;
    this.ela.c.agir('forca');
    this.m.som.fx('kal', 0.4, 0.8); this.m.som.fx('vupt2', 0.3, 1);
    const de = this.bola.position.clone();
    // o goleiro tenta alcançar: no difícil ele adivinha um pouco o lado
    const vem = this.gx + this.gv * 0.42;
    const pulo = Math.sign(m.x - vem) * Math.min(Math.abs(m.x - vem), [0, 0.12, 0.3][this.nivel]);
    const chega = THREE.MathUtils.clamp(vem + pulo, -1.1, 1.1);
    const fora = Math.abs(m.x) > GX - 0.12;
    const pegou = !fora && Math.abs(m.x - chega) < 0.46 && m.y < 1.35;
    this.anima(0.42, (k) => { this.bola.position.lerpVectors(de, m, k); this.bola.position.y += Math.sin(k * Math.PI) * 0.35; this.bola.rotation.x = -k * 14; }, () => {
      if (pegou) { this.goleiro.c.agir('comemora'); this.m.som.fx('mole2', 0.4, 0.9); this.erra(v3(m.x * 0.5, 0.2, -0.9)); return; }
      if (fora) { this.m.som.fx('toc', 0.4, 0.8); this.erra(v3(Math.sign(m.x) * 2.3, 0.2, GZ - 0.3)); return; }
      this.m.som.fx('pano1', 0.4, 0.8);
      this.anima(0.5, (k) => { this.bola.position.set(m.x, m.y + (0.2 - m.y) * k * k, GZ - 0.4 * Math.min(1, k * 2)); });
      const noAlvo = this.nivel > 0 && Math.hypot(m.x - this.ax, m.y - this.ay) < 0.36;
      this.acertou(v3(m.x, m.y + 0.4, GZ), noAlvo ? 20 : 10);
      if (noAlvo) { this.m.brilhos(5); this.some(this.alvo.clone()); }
      this.ela.c.agir('comemora');
      if (this.feito % 3 === 1) this.p.fala('j_gol2');
      if (!this.acabando) this.depois(0.95, () => this.nova());
    });
    // ele escorrega para o lado do chute
    const g0 = this.gx; this.anima(0.42, (k) => { this.gx = g0 + (chega - g0) * k; });
  }
  private erra(para: THREE.Vector3): void { this.leva(this.bola, para, 0.45, 0.35); this.errou(); this.depois(0.95, () => this.nova()); }
  protected roda(dt: number): void {
    if (!this.voa && !this.acabando) { this.gx += this.gv * dt; if (Math.abs(this.gx) > 1.0) { this.gx = Math.sign(this.gx); this.gv = -Math.sign(this.gx) * Math.abs(this.gv); } }
    const g = this.goleiro;
    g.p.x = this.gx; g.p.y = Math.abs(Math.sin(this.t * 6)) * 0.05 * (this.voa ? 0 : 1);
    this.alvo.scale.setScalar(this.alvo.scale.x > 0.9 ? 1 + Math.sin(this.t * 5) * 0.06 : this.alvo.scale.x);
    this.p.olhar.set(THREE.MathUtils.clamp(0.5 + this.gx * 0.2, -0.6, 0.7), -0.15);
  }
  gesto() {
    if (this.voa) return null;
    const vem = this.gx + this.gv * 0.42;
    const x = this.nivel > 0 && Math.abs(this.ax - vem) > 0.8 ? this.ax : vem > 0 ? -1.12 : 1.12;
    if (Math.abs(x - vem) < 0.8) return null;
    return { de: v3(0, 0.2, 0.95), ate: v3(x, this.nivel > 0 && x === this.ax ? this.ay : 1.0, GZ) };
  }
}
export const gol: Jogo = { id: 'gol', tipo: 'agilidade', abre: 6, nome: 'Hora do gol', foco: 45, icone: 'j_gol', cria: (p) => new Gol(p), objeto: () => { const g = bolaDeFutebol(); g.position.y = 0.2; g.rotation.set(0.4, 0.5, 0); const h = new THREE.Group(); h.add(g); return h; } };
