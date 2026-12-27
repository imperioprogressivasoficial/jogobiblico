/** Jogo das argolas: puxe a argola, mire com a sombra no chão e solte no pino que está brilhando. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, inteiro, sorteio, v3 } from './base';

function pino(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(0xeabb80, 0.7, 'madeira').tubo(0.3, 0.34, 0.09, 0, 0, 0, 0, 0, 0, 32).cor(cor, 0.45).tubo(0.055, 0.07, 0.72, 0, 0.08, 0, 0, 0, 0, 20).bola(0.095, 0, 0.84, 0).cor(0xffffff, 0.5).tubo(0.068, 0.07, 0.07, 0, 0.35, 0, 0, 0, 0, 20);
  return o.fecha();
}
function argolinha(cor: number): THREE.Group { const o = new Obra(); o.cor(cor, 0.35).aro(0.25, 0.05, 0, 0.05, 0, Math.PI / 2); o.cor(0xffffff, 0.4); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.bola(0.03, Math.cos(a) * 0.25, 0.095, Math.sin(a) * 0.25, 1.4, 0.5, 1.4); } return o.fecha(); }
interface Pino { o: THREE.Group; x: number; z: number; cor: number; n: number; a: number; v: number; vai: number }
const CASA = v3(0, 0.34, 1.62);

class Argola extends Rodada {
  private readonly pinos: Pino[] = [];
  private alvo!: Pino;
  private arg!: THREE.Group;
  private pega: { x: number; z: number } | null = null;
  private readonly mira: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly luz: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private readonly aros = CORES6.map(argolinha);
  private ponto = v3();
  constructor(p: Palco) {
    super(p, [-1.15, -2.55, 0.4], [[VIZINHOS[(p.fase + 2) % 4], 1.2, -2.6, -0.4, 0.78]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = [7, 10, 13][n] + Math.floor(f / 2);
    p.meta(0, this.total);
    const l: [number, number][] = n === 0 && f < 4 ? [[-0.95, -0.7], [0.95, -0.7], [0, -1.45]] : n < 2 ? [[-1.05, -0.35], [1.05, -0.35], [-0.55, -1.4], [0.6, -1.4]] : [[-1.1, -0.2], [1.1, -0.2], [0, -0.75], [-0.75, -1.6], [0.8, -1.6]];
    l.forEach(([x, z], i) => { const o = this.poe(pino(CORES6[i]), x, 0.02, z); this.cresce(o, 0.1 * i); this.pinos.push({ o, x, z, cor: i, n: 0, a: i * 1.7, v: 0.7 + n * 0.15 + i * 0.07, vai: n === 2 ? 0.3 + f * 0.012 : n === 1 && f > 4 && i > 1 ? 0.24 : 0 }); });
    this.obra((o) => { o.cor(0xfff3d8, 0.9).cubo(2.6, 0.02, 0.07, 0, 0.005, 1.12, 0, 0, 0, 0.008).cor(0xb67c48, 0.8, 'madeira').tubo(0.36, 0.4, 0.26, CASA.x, 0, CASA.z, 0, 0, 0, 30).cor(0xeabb80, 0.7, 'madeira').tubo(0.38, 0.38, 0.06, CASA.x, 0.25, CASA.z, 0, 0, 0, 30); });
    this.mira = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.31, 34).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
    this.mira.visible = false; this.g.add(this.mira);
    this.luz = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, depthWrite: false }));
    this.g.add(this.luz);
    p.fala('j_argola');
    this.pede();
  }
  vista() { return { alvo: v3(0, 0.35, -0.55), l: 3.5, a: 4.9, de: v3(0, 0.95, 1) }; }
  private pede(): void {
    let q = this.pinos[inteiro(0, this.pinos.length - 1)];
    while (q === this.alvo) q = this.pinos[inteiro(0, this.pinos.length - 1)];
    this.alvo = q;
    this.arg = this.poe(this.aros[q.cor].clone(), CASA.x, CASA.y, CASA.z);
    this.cresce(this.arg, 0, 0.25);
    this.preso = 0.2;
  }
  /** O dedo anda um pouco e a sombra anda mais: dá para alcançar o pino do fundo sem tampar a vista. */
  private aponta(q: THREE.Vector3): THREE.Vector3 { const k = 1.7; return v3(THREE.MathUtils.clamp((q.x - this.pega!.x) * k, -1.7, 1.7), 0.03, THREE.MathUtils.clamp(CASA.z + (q.z - this.pega!.z) * k, -2.2, 1.7)); }
  protected toca = (tipo: string, d: Dedo): void => {
    const q = this.noPlano(d, 0.3);
    if (!q) return;
    if (tipo === 'desce') { this.pega = { x: q.x, z: q.z }; this.m.som.fx('mole1', 0.2, 1.5); return; }
    if (!this.pega) return;
    this.ponto.copy(this.aponta(q));
    const longe = CASA.z - this.ponto.z > 0.5;
    if (tipo === 'anda') { this.mira.visible = longe; this.mira.position.copy(this.ponto); const p = this.alvo; this.mira.material.color.set(Math.hypot(this.ponto.x - this.px(p, 0.5), this.ponto.z - p.z) < 0.3 ? 0x9cf07a : 0xffffff); this.arg.position.set(this.ponto.x * 0.08, CASA.y + 0.12, CASA.z + 0.05); return; }
    this.pega = null;
    this.mira.visible = false;
    if (!longe) { this.arg.position.copy(CASA); return; }
    this.joga(this.ponto.clone());
  };
  private px(p: Pino, depois = 0): number { return p.x + Math.sin(p.a + depois * p.v) * p.vai; }
  private joga(para: THREE.Vector3): void {
    this.preso = 9;
    this.alcance = 1;
    this.m.som.fx('vupt2', 0.35, 1.2);
    const a = this.arg;
    const de = a.position.clone();
    const ima = this.pinos.find((p) => Math.hypot(para.x - this.px(p, 0.5), para.z - p.z) < [0.42, 0.36, 0.31][this.nivel]);
    this.anima(0.5, (k) => {
      const [x, z] = ima ? [this.px(ima), ima.z] : [para.x, para.z];
      a.position.set(de.x + (x - de.x) * k, de.y + (1 - de.y) * k * (ima ? 1 : 0) + Math.sin(k * Math.PI) * 0.95 * (ima ? 0.9 : 1) - (ima ? 0 : (de.y - 0.03) * k), de.z + (z - de.z) * k);
      a.rotation.set(Math.sin(k * 9) * 0.35 * (1 - k), k * 7, 0);
    }, () => {
      if (!ima) { this.m.som.fx('toc', 0.35, 0.9); this.errou(); this.some(a, 0.35, 0.25); this.depois(0.55, () => { this.preso = 0; this.nova(); }); return; }
      const alto = 0.11 + Math.min(5, ima.n) * 0.1;
      ima.o.attach(a);
      const y0 = a.position.y;
      this.anima(0.28, (k) => { a.position.set(0, y0 + (alto - y0) * k * k, 0); a.rotation.set(0, a.rotation.y, 0); }, () => { this.m.som.fx('toc', 0.45, 1.3); this.anima(0.3, (k) => { a.rotation.z = Math.sin(k * 14) * 0.12 * (1 - k); }); });
      if (ima === this.alvo) { ima.n++; this.acertou(v3(this.px(ima), 1.35, ima.z), 10); if (ima.n > 5) { ima.n = 0; ima.o.children.slice().filter((c) => c !== a && c.type === 'Group').forEach((c) => this.some(c, 0.3)); } } else { this.errou(ima.o); this.some(a, 0.45, 0.25); }
      if (!this.acabando) this.depois(0.42, () => { this.preso = 0; this.nova(); });
    });
  }
  private nova(): void { this.pede(); }
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    for (const p of this.pinos) { p.a += p.v * dt; p.o.position.x = this.px(p); }
    this.luz.position.set(this.px(this.alvo), 0.03, this.alvo.z);
    this.luz.material.opacity = 0.65 + Math.sin(this.t * 5) * 0.3;
    this.luz.scale.setScalar(1 + Math.sin(this.t * 5) * 0.06);
    this.luz.visible = !this.acabando;
    this.p.olhar.set(0.35, -0.4);
  }
  gesto() { const k = 1.7, p = this.alvo; return { de: CASA.clone().setY(0.3), ate: v3(this.px(p, 0.62) / k, 0.3, CASA.z + (p.z - CASA.z) / k) }; }
}
void sorteio;
export const argola: Jogo = { id: 'argola', tipo: 'agilidade', abre: 7, nome: 'Jogo das argolas', foco: 40, icone: 'j_argola', cria: (p) => new Argola(p), objeto: () => { const g = new THREE.Group(); g.add(pino(CORES6[0])); [1, 2, 3].forEach((c, i) => { const a = argolinha(CORES6[c]); a.position.y = 0.11 + i * 0.1; if (i === 2) { a.position.set(0.06, 0.52, 0); a.rotation.z = -0.35; } g.add(a); }); return g; } };
