/** Jardim com sede: as flores vão murchando e a criança rega antes que elas deitem. As lagartas também aparecem para passear. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { chao } from '../terreiro';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, sorteio, um, v3 } from './base';

function flor(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(0x4f9a3f, 0.8).tubo(0.03, 0.04, 0.5, 0, 0, 0).bola(0.13, 0.13, 0.2, 0, 1, 0.32, 0.5, 0, 0, 0.5).bola(0.13, -0.13, 0.28, 0, 1, 0.32, 0.5, 0, 0, -0.5);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.2832; o.cor(cor, 0.65).bola(0.13, Math.cos(a) * 0.17, 0.62 + Math.sin(a) * 0.17, 0.02, 1, 1, 0.45); }
  o.cor(0xf9cf4a, 0.7).bola(0.12, 0, 0.62, 0.07, 1, 1, 0.6);
  for (const s of [-1, 1]) o.cor(0x3a2a22, 0.3).bola(0.019, s * 0.045, 0.64, 0.135, 1, 1.3, 0.6);
  o.fio([[-0.035, 0.59, 0.138], [0, 0.575, 0.142], [0.035, 0.59, 0.138]], 0.008, 8);
  return o.fecha();
}
function regador(): THREE.Group {
  const o = new Obra();
  o.cor(0x4f8fd4, 0.35).torno([[0, 0], [0.2, 0], [0.21, 0.03], [0.18, 0.3], [0.13, 0.32], [0, 0.3]], 0, 0, 0, 26).barra([0.16, 0.08, 0], [0.42, 0.3, 0], 0.035, 0.028).torno([[0.03, 0], [0.09, 0.06], [0.09, 0.075], [0, 0.075]], 0.42, 0.3, 0, 18, 1, 0, 0, -0.85).aro(0.13, 0.022, -0.2, 0.17, 0).aro(0.1, 0.02, 0, 0.32, 0);
  o.cor(0xf4c440, 0.5).tubo(0.206, 0.212, 0.05, 0, 0.08, 0, 0, 0, 0, 26);
  return o.fecha();
}
const GOTA = new THREE.LatheGeometry([[0, -0.13], [0.07, -0.11], [0.115, -0.03], [0.1, 0.05], [0.045, 0.15], [0, 0.23]].map(([a, b]) => new THREE.Vector2(a, b)), 22);
interface Pe { o: THREE.Group; haste: THREE.Group; x: number; z: number; sede: number; v: number; gota: THREE.Mesh; caiu: number; bicho: THREE.Group; tem: number }

class Jardim extends Rodada {
  private readonly pes: Pe[] = [];
  private readonly lata = this.poe(regador(), 1.2, 0.9, 0.2);
  private readonly quer: number;
  constructor(p: Palco) {
    super(p, [-0.8, -2.3, 0.25], [[VIZINHOS[(p.fase + 3) % 4], 0.95, -2.35, -0.3, 0.78]], 0.94);
    const { nivel: n, fase: f } = p;
    this.total = [10, 15, 20][n] + f;
    this.quer = Math.min(5, [1.6, 2.5, 3.4][n] + f * 0.1);
    this.tolera = [1, 4];
    p.meta(0, this.total);
    const terra = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.1).rotateX(-Math.PI / 2), chao(0x8c5d3a, 'terra')); terra.receiveShadow = true;
    this.poe(terra, 0, 0.015, 0);
    this.obra((o) => { o.cor(0xc99a5a, 0.8, 'madeira'); for (const z of [-1.55, 1.55]) o.cubo(3.7, 0.14, 0.1, 0, 0, z, 0, 0, 0, 0.03); for (const x of [-1.8, 1.8]) o.cubo(0.1, 0.14, 3.1, x, 0, 0, 0, 0, 0, 0.03); });
    const cols = n === 0 && f < 4 ? 2 : 3, lins = n === 2 ? 3 : 2;
    const moldes = CORES6.map(flor);
    const lag = new Obra(); for (let i = 0; i < 4; i++) lag.cor(i % 2 ? 0x7cc04f : 0xa4d96b, 0.6).bola(0.075, -0.13 + i * 0.1, 0.075 + (i === 3 ? 0.03 : 0), 0); for (const s of [-1, 1]) lag.cor(0x2b2422, 0.3).bola(0.016, 0.225, 0.125, s * 0.035);
    const lagarta = lag.fecha();
    for (let i = 0; i < cols * lins; i++) {
      const [x, z] = [((i % cols) - (cols - 1) / 2) * (cols === 2 ? 1.5 : 1.12), (Math.floor(i / cols) - (lins - 1) / 2) * (lins === 3 ? 0.98 : 1.3) + 0.05];
      const o = this.poe(new THREE.Group(), x, 0.02, z);
      const haste = new THREE.Group(); haste.add(moldes[(i * 2 + f) % 6].clone()); o.add(haste);
      const gota = new THREE.Mesh(GOTA, new THREE.MeshStandardMaterial({ color: 0x3d9ff0, roughness: 0.15 })); gota.position.set(0.3, 0.95, 0); gota.visible = false; o.add(gota);
      const b = lagarta.clone(); b.position.set(0.05, 0.02, 0.3); b.visible = false; o.add(b);
      this.cresce(o, i * 0.05);
      this.pes.push({ o, haste, x, z, sede: 0, v: 0, gota, caiu: 0, bicho: b, tem: 0 });
    }
    p.fala('j_jardim');
    this.preso = 0.4;
  }
  vista() { return { alvo: v3(0, 0.95, -0.35), l: 3.75, a: 4.6, de: v3(0, 0.95, 1) }; }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.pes, (x) => v3(x.x, 0.45, x.z), 60);
    if (!q) return;
    if (q.tem) { q.tem = 0; this.m.som.fx('mole1', 0.3, 1.6); this.p.ganha(5, v3(q.x, 0.8, q.z), '#c9f29a'); const de = q.bicho.position.clone(); this.anima(0.7, (k) => { q.bicho.position.set(de.x + k * 1.2 * Math.sign(q.x || 1), Math.abs(Math.sin(k * 9)) * 0.15, de.z); }, () => { q.bicho.visible = false; q.bicho.position.copy(de); }); return; }
    if (!q.v) { this.errou(q.o); return; }
    const urgente = q.sede > 0.6;
    q.v = 0; q.gota.visible = false;
    this.alcance = 1;
    this.preso = 0.12;
    // o regador vai até ela e despeja
    const l = this.lata;
    this.anima(0.12, (k) => { l.position.lerp(v3(q.x - 0.45, 1.05, q.z + 0.1), k); });
    this.anima(0.45, (k) => { l.position.set(q.x - 0.45, 1.05, q.z + 0.1); l.rotation.z = -0.75 * Math.sin(Math.min(1, k * 2) * Math.PI / 2); if (Math.random() < 0.7) this.m.solta('agua', v3(q.x - 0.05 + sorteio(-0.08, 0.08), 0.98, q.z + 0.1), 0.045, v3(sorteio(-0.1, 0.1), -0.6, 0), 0.35, 5); }, () => { l.rotation.z = 0; }, 0.12);
    this.m.som.fx('agua1', 0.35, 1.3);
    const de = q.sede;
    this.anima(0.5, (k) => { q.sede = de * (1 - k); }, () => this.pula(q.haste, 0.1, 0.35), 0.2);
    this.acertou(v3(q.x, 1.15, q.z), urgente ? 12 : 10);
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    const { nivel: n } = this;
    const quietas = this.pes.filter((q) => !q.v && q.caiu <= 0 && q.sede < 0.05);
    if (!this.acabando && quietas.length && this.pes.filter((q) => q.v).length < this.quer && Math.random() < dt * 3.2) { const q = um(quietas); q.v = 1 / sorteio(...([[5, 6.5], [3.8, 5], [2.9, 4]][n] as [number, number])); q.gota.visible = true; this.m.som.fx('bolha', 0.12, 1.3); }
    if (n > 0 && !this.acabando && Math.random() < dt * 0.12 * n) { const q = um(this.pes); if (!q.tem) { q.tem = 1; q.bicho.visible = true; this.cresce(q.bicho, 0, 0.3); } }
    for (const q of this.pes) {
      if (q.v && !this.acabando) q.sede = Math.min(1, q.sede + q.v * dt);
      if (q.v && q.sede >= 1) { q.v = 0; q.caiu = 1.6; q.gota.visible = false; this.errou(q.o); }
      if (q.caiu > 0) { q.caiu -= dt; if (q.caiu <= 0) { const de = q.sede; this.anima(0.5, (k) => { q.sede = de * (1 - k); }); } }
      q.haste.rotation.z = -1.15 * q.sede * q.sede + Math.sin(this.t * 2 + q.x * 3) * 0.05;
      q.haste.scale.y = 1 - 0.2 * q.sede;
      if (q.gota.visible) { q.gota.position.y = 0.95 + Math.sin(this.t * 5) * 0.04; const s = 1 + q.sede * 0.6 + (q.sede > 0.6 ? Math.sin(this.t * 16) * 0.12 : 0); q.gota.scale.setScalar(s); }
    }
    this.p.olhar.set(Math.sin(this.t) * 0.3, -0.45);
  }
  gesto() { const q = this.pes.filter((x) => x.v && !x.tem).sort((a, b) => b.sede - a.sede)[0]; const b = this.pes.find((x) => x.tem && x.v); const e = q ?? b; return e ? { de: v3(e.x, 0.45, e.z) } : null; }
}
export const jardim: Jogo = { id: 'jardim', tipo: 'agilidade', abre: 3, nome: 'Jardim com sede', foco: 40, icone: 'j_jardim', cria: (p) => new Jardim(p), objeto: () => { const g = new THREE.Group(); const r = regador(); r.scale.setScalar(1.35); r.position.set(-0.3, 0.05, 0); const f = flor(CORES6[0]); f.position.set(0.42, 0, 0.05); f.scale.setScalar(0.85); g.add(r, f); return g; } };
