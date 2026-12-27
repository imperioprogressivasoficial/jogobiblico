/** O sapinho atravessa o lago: um toque e ele pula para a próxima vitória-régia, na hora certa. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, sorteio, v3 } from './base';
import { coisa } from './objetos';

export function sapinho(): THREE.Group {
  const o = new Obra();
  o.cor(0x5cb04a, 0.55).bola(0.24, 0, 0.2, 0, 1.12, 0.82, 1.05).bola(0.19, 0, 0.32, 0.1, 1.25, 0.8, 1).bola(0.1, -0.24, 0.12, -0.08, 0.9, 0.9, 1.5).bola(0.1, 0.24, 0.12, -0.08, 0.9, 0.9, 1.5).bola(0.055, -0.17, 0.03, 0.2, 1.3, 0.5, 1.4).bola(0.055, 0.17, 0.03, 0.2, 1.3, 0.5, 1.4);
  o.cor(0xdff0b0, 0.7).bola(0.17, 0, 0.17, 0.12, 1.05, 0.85, 0.8);
  for (const s of [-1, 1]) { o.cor(0x5cb04a, 0.55).bola(0.09, s * 0.13, 0.47, 0.1).cor(0xffffff, 0.25).bola(0.066, s * 0.135, 0.48, 0.145).cor(0x2b2422, 0.2).bola(0.036, s * 0.135, 0.485, 0.192).cor(0xf29a9a, 0.7).bola(0.035, s * 0.19, 0.31, 0.225, 1.2, 0.8, 0.5); }
  o.cor(0x3c7a30, 0.6).fio([[-0.1, 0.3, 0.262], [0, 0.272, 0.285], [0.1, 0.3, 0.262]], 0.012, 12);
  return o.fecha();
}
function folha(flor: boolean): THREE.Group {
  const o = new Obra();
  const f = new THREE.Shape(); f.absarc(0, 0, 0.44, 0.35, 5.95, false); f.lineTo(0.1, 0); f.closePath();
  o.cor(0x4ea04a, 0.7).forma(f, 0.05, 0, 0.02, 0, -Math.PI / 2, 0, -Math.PI / 2, 1, 0.02, 26).cor(0x79bf5f, 0.8); for (let i = 1; i < 7; i++) { const a = (i / 7) * 5.6 + 0.35 - Math.PI / 2; o.barra([0, 0.055, 0], [Math.cos(a) * 0.36, 0.055, -Math.sin(a) * 0.36], 0.008); }
  if (flor) { for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.2832; o.cor(0xf7a8c4, 0.6).bola(0.07, -0.26 + Math.cos(a) * 0.07, 0.1, -0.2 + Math.sin(a) * 0.07, 0.6, 1, 0.6); } o.cor(0xf9d768, 0.6).bola(0.05, -0.26, 0.13, -0.2); }
  return o.fecha();
}
interface Fila { z: number; v: number; folhas: { o: THREE.Group; x: number }[]; mosca: THREE.Group | null }
const VAO = 0.86, MEIO = 2.3;

class Sapo extends Rodada {
  private readonly filas: Fila[] = [];
  private readonly sapo = this.poe(sapinho());
  private onde = -1;
  private em: { o: THREE.Group; x: number } | null = null;
  private x = 0;
  private noAr = 0;
  private readonly moldes = [folha(false), folha(true)];
  private readonly quantas: number;
  constructor(p: Palco) {
    super(p, [-0.95, p.nivel ? -4.2 : -3.35, 0.3], [[VIZINHOS[p.fase % 4], 1.0, p.nivel ? -4.25 : -3.4, -0.3, 0.76]], 0.92);
    const { nivel: n, fase: f } = p;
    this.quantas = n === 0 ? 4 : 5;
    const voltas = [2, 3, 3][n] + Math.floor(f / 5);
    this.total = voltas * (this.quantas + 1);
    this.tolera = [2, 6];
    p.meta(0, this.total);
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(9, this.fim - 0.45 - (this.ini + 0.45)).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3f9fcb, roughness: 0.2 }));
    agua.geometry = new THREE.PlaneGeometry(9, Math.abs(this.ini - this.fim) - 0.7).rotateX(-Math.PI / 2);
    agua.receiveShadow = true;
    this.poe(agua, 0, 0.02, (this.ini + this.fim) / 2);
    this.obra((o) => { for (const z of [this.ini - 0.36, this.fim + 0.36]) for (let i = 0; i < 24; i++) o.cor(o.um([0xb9b2a4, 0xa39c90, 0xcac2b2]), 0.95, 'pedra').bola(o.s(0.1, 0.17), -2.7 + i * 0.235, 0.02, z + o.s(-0.05, 0.05), 1.3, 0.7, 1, 0, o.s(0, 3)); });
    for (let i = 0; i < this.quantas; i++) {
      const v = (0.42 + n * 0.22 + f * 0.022 + sorteio(0, 0.12)) * (i % 2 ? -1 : 1) * (n === 0 && f < 3 && i % 2 === 0 ? 0.55 : 1);
      const z = this.ini - (i + 1) * VAO;
      const passo = [1.5, 1.7, 1.95][n];
      const fila: Fila = { z, v, folhas: [], mosca: null };
      for (let k = 0; k < Math.ceil((MEIO * 2 + 0.9) / passo); k++) fila.folhas.push({ o: this.poe(this.moldes[(i + k) % 3 === 0 ? 1 : 0].clone(), 0, 0.03, z), x: -MEIO + k * passo + sorteio(0, 0.3) });
      this.filas.push(fila);
    }
    p.fala('j_sapo');
    this.volta();
  }
  private get ini(): number { return 1.55; }
  private get fim(): number { return this.ini - (this.quantas + 1) * VAO; }
  vista() { const m = (this.ini + this.fim) / 2; return { alvo: v3(0, 0.35, m - 0.4), l: 3.4, a: this.quantas > 4 ? 6.7 : 5.9, de: v3(0, 1.1, 1) }; }
  private volta(): void { this.onde = -1; this.em = null; this.x = 0; this.sapo.position.set(0, 0.04, this.ini); this.sapo.rotation.y = Math.PI; this.cresce(this.sapo, 0, 0.3); this.preso = 0.4; }
  private readonly dur = 0.34;
  /** A folha em que ele cairia se pulasse agora. */
  private alvo(folga = 0): { o: THREE.Group; x: number } | null | 'margem' {
    const f = this.filas[this.onde + 1];
    if (!f) return 'margem';
    const r = [0.5, 0.45, 0.42][this.nivel] - folga;
    return f.folhas.find((q) => Math.abs(q.x + f.v * this.dur - this.x) < r) ?? null;
  }
  protected toca = (tipo: string): void => {
    if (tipo !== 'desce' || this.noAr) return;
    const q = this.alvo();
    const z = this.ini - (this.onde + 2) * VAO;
    const de = this.sapo.position.clone();
    this.noAr = 1;
    this.preso = this.dur + 0.12;
    this.m.som.fx('boing', 0.28, 1.5);
    const f = this.filas[this.onde + 1];
    const ateX = q && q !== 'margem' ? q.x + f.v * this.dur : this.x;
    this.anima(this.dur, (k) => { this.sapo.position.set(de.x + (ateX - de.x) * k, 0.05 + Math.sin(k * Math.PI) * 0.62, de.z + (z - de.z) * k); this.sapo.scale.set(1 - 0.12 * Math.sin(k * Math.PI), 1 + 0.2 * Math.sin(k * Math.PI), 1); }, () => {
      this.noAr = 0;
      if (!q) { this.splash(); return; }
      this.onde++;
      this.x = ateX;
      this.sapo.scale.set(1, 1, 1);
      this.m.som.fx(q === 'margem' ? 'mato1' : 'mole1', 0.35, 1.2);
      this.acertou(v3(this.x, 0.9, z), q === 'margem' ? 20 : 10);
      if (q === 'margem') { this.em = null; this.m.coracoes(3); this.alcance = 1; this.pula(this.sapo, 0.3, 0.6); if (!this.acabando) { this.preso = 9; this.depois(0.9, () => { this.preso = 0; this.volta(); }); } return; }
      this.em = q;
      this.anima(0.3, (k) => { q.o.position.y = 0.03 - Math.sin(k * Math.PI) * 0.05; });
    });
  };
  /** Caiu na água: respinga e nada de volta para a folha de antes (ou para a margem). */
  private splash(): void {
    const p = this.sapo.position.clone();
    this.m.som.fx('agua3', 0.45, 1.1);
    for (let i = 0; i < 10; i++) this.m.solta('agua', p.clone().setY(0.1), 0.07, v3(sorteio(-0.9, 0.9), sorteio(1.2, 2.2), sorteio(-0.5, 0.5)), 0.55, 5);
    this.errou();
    this.preso = 0.7;
    this.sapo.position.y = -0.25;
    this.depois(0.55, () => {
      this.sapo.scale.set(1, 1, 1);
      if (this.em) { this.x = THREE.MathUtils.clamp(this.em.x, -1.3, 1.3); if (Math.abs(this.em.x) > 1.35) this.em.x = this.x; } else { this.x = 0; this.sapo.position.set(0, 0.04, this.ini); }
    });
  }
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    for (const f of this.filas) for (const q of f.folhas) {
      // a folha em que ele está bate na beirada e volta; as outras dão a volta por fora da tela
      q.x += f.v * dt;
      const largo = f.folhas.length * [1.5, 1.7, 1.95][this.nivel];
      if (q !== this.em) { if (q.x > largo / 2) q.x -= largo; if (q.x < -largo / 2) q.x += largo; }
      q.o.position.x = q.x;
      q.o.rotation.y = Math.sin(this.t * 0.8 + q.x) * 0.12;
    }
    if (this.em && !this.noAr) {
      const f = this.filas[this.onde];
      if (Math.abs(this.em.x) > 1.32 && Math.sign(this.em.x) === Math.sign(f.v)) f.v *= -1;
      if (this.sapo.position.y > -0.1) { this.x = this.em.x; this.sapo.position.set(this.x, 0.09 + Math.sin(this.t * 3) * 0.008, f.z); }
    }
    this.p.olhar.set(THREE.MathUtils.clamp(0.4 + this.x * 0.2, -0.6, 0.7), -0.5);
  }
  gesto() { return this.noAr || !this.alvo(0.16) ? null : { de: this.sapo.position.clone().setY(0.25) }; }
}
void coisa;
export const sapo: Jogo = { id: 'sapo', tipo: 'agilidade', abre: 4, nome: 'O pulo do sapinho', foco: 40, icone: 'j_sapo', cria: (p) => new Sapo(p), objeto: () => { const g = new THREE.Group(); g.add(folha(true)); const s = sapinho(); s.position.y = 0.06; g.add(s); return g; } };
