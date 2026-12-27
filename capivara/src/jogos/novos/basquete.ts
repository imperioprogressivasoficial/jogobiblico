/** Cesta de três: puxe a bola para trás e solte. Quanto mais puxa, mais longe ela vai. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, sorteio, v3 } from './base';

function bolaDeBasquete(): THREE.Group {
  const o = new Obra();
  o.cor(0xe8803a, 0.6).bola(0.2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 30).cor(0x4a2a18, 0.7).aro(0.2, 0.0075, 0, 0, 0).aro(0.2, 0.0075, 0, 0, 0, Math.PI / 2).aro(0.2, 0.0075, 0, 0, 0, 0, Math.PI / 2).aro(0.165, 0.0075, 0, 0, 0.115).aro(0.165, 0.0075, 0, 0, -0.115);
  return o.fecha();
}
/** `PUXA`: quantos metros a bola anda a cada metro puxado (curto, para o dedo não sair da tela). */
const INI = v3(0, 0.24, 1.35), PUXA = 3, FOLGA = [0.5, 0.42, 0.36];

class Basquete extends Rodada {
  private readonly bola = this.poe(bolaDeBasquete(), INI.x, INI.y, INI.z);
  private readonly cesta: THREE.Group;
  private readonly rede: THREE.Group;
  private readonly pontos: THREE.Mesh[] = [];
  private pega: { x: number; y: number } | null = null;
  private voa = false;
  private cx = 0;
  private cz = -1.6;
  private readonly alto: number;
  private vai = 0;
  private escala = 1;
  constructor(p: Palco) {
    super(p, [-1.25, 0.35, 0.6], [[VIZINHOS[(p.fase + 2) % 4], 1.35, 0.2, -0.6, 0.72]], 0.82);
    const { nivel: n, fase: f } = p;
    this.total = [6, 8, 10][n] + Math.floor(f / 3);
    this.tolera = [[3, 8], [3, 8], [4, 9]][n] as [number, number];
    this.alto = 1.75;
    this.vai = n === 0 ? 0 : [0, f < 5 ? 0 : 0.45, 0.55 + f * 0.03][n];
    p.meta(0, this.total);
    this.obra((o) => { o.cor(0xd98b52, 0.9).tubo(1.1, 1.1, 0.012, 0, 0, INI.z, 0, 0, 0, 44).cor(0xffffff, 0.8).aro(1.08, 0.025, 0, 0.012, INI.z, Math.PI / 2, 0, 0, Math.PI * 2, 60, 1, 1, 0.3); });
    const c = new Obra();
    c.cor(0x8a97a0, 0.4).tubo(0.07, 0.09, 2.1, 0, 0, -0.62).barra([0, 2.05, -0.62], [0, 2.05, -0.44], 0.05).cor(0xffffff, 0.5).cubo(1.25, 0.88, 0.07, 0, this.alto - 0.08, -0.42, 0, 0, 0, 0.04).cor(0xe2574b, 0.5);
    for (const s of [-1, 1]) c.cubo(0.035, 0.36, 0.02, s * 0.24, this.alto + 0.1, -0.375).cubo(0.05, 0.88, 0.02, s * 0.59, this.alto - 0.08, -0.375);
    c.cubo(0.5, 0.035, 0.02, 0, this.alto + 0.43, -0.375).cubo(0.5, 0.035, 0.02, 0, this.alto + 0.1, -0.375).cubo(1.2, 0.05, 0.02, 0, this.alto + 0.75, -0.375).cubo(1.2, 0.05, 0.02, 0, this.alto - 0.08, -0.375);
    c.aro(0.33, 0.035, 0, this.alto, 0, Math.PI / 2).barra([0, this.alto, -0.4], [0, this.alto, -0.3], 0.04);
    this.cesta = this.poe(c.fecha());
    const r = new Obra(); r.cor(0xffffff, 0.8);
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const a = (i / 12) * 6.2832, b = a + s * 0.52; r.barra([Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33], [Math.cos((a + b) / 2) * 0.24, -0.22, Math.sin((a + b) / 2) * 0.24], 0.011).barra([Math.cos((a + b) / 2) * 0.24, -0.22, Math.sin((a + b) / 2) * 0.24], [Math.cos(b) * 0.2, -0.42, Math.sin(b) * 0.2], 0.011); }
    this.rede = r.fecha(); this.rede.position.y = this.alto; this.cesta.add(this.rede);
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, toneMapped: false })); b.visible = false; this.pontos.push(this.poe(b)); }
    p.fala('j_basquete');
    this.lugar(true);
  }
  vista() { return { alvo: v3(0, 0.95, -0.35), l: 3.6, a: 6.1, de: v3(0, 0.42, 1) }; }
  private lugar(ja = false): void {
    const { nivel: n } = this;
    const [x0, z0] = [this.cx, this.cz];
    const [x, z] = n === 0 && this.p.fase < 3 ? [0, -1.5] : [sorteio(-0.75, 0.75) * (n ? 1 : 0.7), sorteio(-1.9, -0.9)];
    if (ja) { this.cx = x; this.cz = z; } else this.anima(0.5, (k) => { this.cx = x0 + (x - x0) * k; this.cz = z0 + (z - z0) * k; });
  }
  /** O quanto puxou (em pontos da tela) vira o lugar onde a bola passa na altura da cesta. */
  private cai(dx: number, dy: number): THREE.Vector3 { return v3((-dx / this.escala) * 1.25, this.alto, INI.z - Math.max(0, dy / this.escala) * PUXA); }
  /** O caminho da bola: sobe e desce até o ponto `m`, com `k` de 0 a 1. */
  private arco(m: THREE.Vector3, k: number): THREE.Vector3 { const q = INI.clone().lerp(m, k); const topo = 0.95 + INI.distanceTo(m) * 0.16; q.y = INI.y + (m.y - INI.y) * k + 4 * k * (1 - k) * topo; return q; }
  protected toca = (tipo: string, d: Dedo): void => {
    if (this.voa) return;
    if (tipo === 'desce') { const [x, y] = this.p.tela(INI); const [x1] = this.p.tela(INI.clone().add(v3(1, 0, 0))); this.escala = x1 - x; if (Math.hypot(d.x - x, d.y - y) < 120) { this.pega = { x: d.x, y: d.y }; this.m.som.fx('mole1', 0.2, 1.2); } return; }
    if (!this.pega) return;
    const [dx, dy] = [d.x - this.pega.x, d.y - this.pega.y];
    const forte = dy > 14;
    if (tipo === 'anda') {
      const m = this.cai(dx, dy);
      const ate = [1, 0.62, 0.42][this.nivel];
      this.pontos.forEach((b, i) => { b.visible = forte; b.position.copy(this.arco(m, ((i + 1) / 9) * ate)); });
      this.bola.position.set(THREE.MathUtils.clamp((dx / this.escala) * 0.5, -0.4, 0.4), INI.y - Math.min(0.03, dy * 0.0005), INI.z + THREE.MathUtils.clamp((dy / this.escala) * 0.35, 0, 0.35));
      this.bracoE = this.alcance = forte ? 0.6 : 0;
      return;
    }
    this.pega = null;
    this.pontos.forEach((b) => { b.visible = false; });
    if (!forte) { this.leva(this.bola, INI, 0.15, 0); return; }
    this.lanca(this.cai(dx, dy));
  };
  private lanca(m: THREE.Vector3): void {
    this.voa = true; this.preso = 9;
    this.ela.c.agir('forca');
    this.m.som.fx('vupt2', 0.3, 0.9);
    const dur = 0.62 + INI.distanceTo(m) * 0.06;
    this.anima(dur, (k) => { this.bola.position.copy(this.arco(m, k)); this.bola.rotation.x = -k * 9; }, () => {
      const cesta = this.cesta.position, longe = Math.hypot(m.x - cesta.x, m.z - cesta.z);
      if (longe < FOLGA[this.nivel]) {
        const de = this.bola.position.clone(), c = v3(cesta.x, this.alto, cesta.z);
        this.m.som.fx('pano1', 0.45, 1.2);
        this.anima(0.24, (k) => { this.bola.position.lerpVectors(de, c.clone().setY(this.alto - 0.45), k); this.rede.scale.set(1 + Math.sin(k * Math.PI) * 0.18, 1 + Math.sin(k * Math.PI) * 0.25, 1 + Math.sin(k * Math.PI) * 0.18); }, () => this.quica());
        const limpa = longe < 0.14;
        this.acertou(c.add(v3(0, 0.55, 0.3)), limpa ? 20 : 10);
        if (limpa) this.m.brilhos(5);
        this.ela.c.agir('comemora'); this.turma[0].c.agir('palmas');
        if (!this.acabando) this.depois(1.0, () => { this.lugar(); this.volta(0.5); });
        return;
      }
      // bateu no aro ou passou direto
      this.m.som.fx(longe < 0.75 ? 'toc' : 'mole1', 0.4, 0.8);
      if (longe < 0.75) this.treme(this.cesta);
      const de = this.bola.position.clone(), fora = v3(m.x + Math.sign(m.x - cesta.x || 1) * 0.5, 0.2, m.z + 0.3);
      this.anima(0.5, (k) => { this.bola.position.lerpVectors(de, fora, k); this.bola.position.y = de.y + (0.2 - de.y) * k * k; }, () => this.m.som.fx('plof', 0.3, 0.9));
      this.errou();
      this.volta(0.95);
    });
  }
  private quica(): void { const de = this.bola.position.clone(); this.anima(0.75, (k) => { const h = k < 0.35 ? 1 - (k / 0.35) ** 2 : Math.abs(Math.sin(((k - 0.35) / 0.65) * Math.PI)) * 0.28; this.bola.position.set(de.x, 0.2 + (de.y - 0.2) * h, de.z + k * 0.5); }); this.depois(0.27, () => this.m.som.fx('plof', 0.3, 1)); }
  private volta(s: number): void { this.depois(s, () => { this.bola.position.copy(INI); this.cresce(this.bola, 0, 0.25); this.voa = false; this.preso = 0.2; }); }
  private fora = 0;
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 4); this.bracoE *= Math.exp(-dt * 4);
    if (this.vai && !this.voa && !this.acabando && !this.pega) this.fora += dt;
    this.cesta.position.set(this.cx + (this.vai ? Math.sin(this.fora * 1.3) * this.vai * 0.25 : 0), 0, this.cz);
    this.p.olhar.set(0.35, -0.1);
  }
  /** Onde a cesta está mesmo (nos níveis mais altos ela passeia, e para enquanto a criança mira). */
  gesto() {
    if (this.voa) return null;
    const [x, y] = this.p.tela(INI), [x1] = this.p.tela(INI.clone().add(v3(1, 0, 0))); this.escala = x1 - x;
    const alvo = this.cesta.position;
    const [dx, dy] = [(-alvo.x / 1.25) * this.escala, ((INI.z - alvo.z) / PUXA) * this.escala];
    // devolve o ponto do mundo que cai naquele lugar da tela
    const [, y1] = this.p.tela(INI.clone().add(v3(0, 0, 0.5)));
    let z = INI.z + (dy / Math.max(1, y1 - y)) * 0.5, q = v3(dx / this.escala, INI.y, z);
    for (let i = 0; i < 12; i++) { const [a, b] = this.p.tela(q); q = q.add(v3((x + dx - a) / this.escala, 0, ((y + dy - b) / Math.max(1, y1 - y)) * 0.42)); z = q.z; }
    return { de: INI.clone(), ate: q };
  }
}
export const basquete: Jogo = { id: 'basquete', tipo: 'agilidade', abre: 8, nome: 'Bola na cesta', foco: 45, icone: 'j_basquete', cria: (p) => new Basquete(p), objeto: () => { const g = bolaDeBasquete(); g.position.y = 0.2; g.rotation.set(0.4, 0.6, 0.2); const h = new THREE.Group(); h.add(g); return h; } };
