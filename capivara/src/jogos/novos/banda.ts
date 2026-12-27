/** Bandinha: as teclas acendem e tocam uma musiquinha; a criança repete na mesma ordem, e ela vai crescendo. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, mesona, v3 } from './base';

const TOM = [523, 587, 659, 784, 880, 1047];
const COR = [0xe2574b, 0xf4c440, 0x62b356, 0x4f8fd4, 0x8d6bc9, 0xf08a3a];
/** Musiquinhas de domínio público, em números de tecla (para a fase não ser sempre sorteio). */
interface Tecla { o: THREE.Group; luz: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; x: number }

class Banda extends Rodada {
  private readonly teclas: Tecla[] = [];
  private musica: number[] = [];
  private mostra = 0;
  private vez = 0;
  private readonly baqueta: THREE.Group;
  private readonly ritmo: number;
  private readonly cabe: number;
  private readonly comeca: number;
  constructor(p: Palco) {
    super(p, [-0.95, -1.75, 0.3], [[VIZINHOS[p.fase % 4], 1.0, -1.8, -0.3, 0.8]], 0.96);
    const { nivel: n, fase: f } = p;
    const teclas = Math.min(6, [3, 4, 5][n] + (f > 5 ? 1 : 0));
    this.comeca = [1, 2, 3][n] + (f > 7 ? 1 : 0);
    this.cabe = [4, 5, 6][n] + Math.floor(f / 6);
    this.total = this.cabe;
    this.tolera = [1, 3];
    this.ritmo = [0.62, 0.5, 0.4][n] - f * 0.008;
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.5, 2.3, 0.5); o.cor(0x8a5a33, 0.8, 'madeira'); for (const z of [-0.36, 0.5]) o.barra([-1.6, 0.56, z * 1.1 + 0.15], [1.6, 0.56, z * 0.8 + 0.15], 0.05); });
    const passo = 3.2 / teclas;
    for (let i = 0; i < teclas; i++) {
      const x = (i - (teclas - 1) / 2) * passo, c = 1.55 - i * 0.14;
      const o = new Obra();
      o.cor(COR[i], 0.3).cubo(passo * 0.84, 0.12, c, 0, 0, 0, 0, 0, 0, 0.05).cor(0xffffff, 0.3).bola(0.045, 0, 0.12, c * 0.4, 1, 0.5, 1).bola(0.045, 0, 0.12, -c * 0.4, 1, 0.5, 1);
      const g = this.poe(o.fecha(), x, 0.6, 0.15);
      const luz = new THREE.Mesh(new THREE.PlaneGeometry(passo * 0.84, c).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
      luz.position.y = 0.128; g.add(luz);
      this.cresce(g, i * 0.06);
      this.teclas.push({ o: g, luz, x });
    }
    const b = new Obra(); b.cor(0xeabb80, 0.7, 'madeira').barra([0, 0.12, 0], [0.28, 0.72, 0.1], 0.025).cor(0xe2574b, 0.5).bola(0.1, 0, 0.08, 0); this.baqueta = this.poe(b.fecha(), 0, 1.05, 0.4); this.baqueta.visible = false;
    for (let i = 0; i < this.comeca - 1; i++) this.junta();
    p.fala('j_banda');
    this.preso = 9;
    this.depois(2.6, () => this.toca2());
  }
  vista() { return { alvo: v3(0, 1.0, -0.25), l: 3.55, a: 4.1, de: v3(0, 0.75, 1) }; }
  private junta(): void { let q = inteiro(0, this.teclas.length - 1); const l = this.musica; if (l.length > 1 && q === l[l.length - 1] && q === l[l.length - 2]) q = (q + 1) % this.teclas.length; l.push(q); }
  private soa(i: number, forte = 1): void {
    const t = this.teclas[i];
    this.m.som.sino(TOM[i] * (this.teclas.length < 5 ? 1 : 0.84));
    this.anima(0.34, (k) => { t.luz.material.opacity = 0.75 * (1 - k); t.o.position.y = 0.6 - Math.sin(k * Math.PI) * 0.05 * forte; }, () => { t.luz.material.opacity = 0; t.o.position.y = 0.6; });
    this.m.solta('brilho', v3(t.x, 0.95, 0.2), 0.08, v3(0, 1.1, 0), 0.6, 1);
  }
  /** A música da vez: a de antes com mais uma nota. */
  private toca2(): void {
    this.junta();
    this.vez = 0;
    this.baqueta.visible = true;
    this.mostra = this.musica.length;
    this.preso = 9;
    this.musica.forEach((q, i) => this.depois(0.25 + i * this.ritmo, () => {
      const de = this.baqueta.position.x;
      this.anima(this.ritmo * 0.32, (k) => { this.baqueta.position.x = de + (this.teclas[q].x - de) * k; this.baqueta.position.y = 1.05 - 0.33 * k; }, () => { this.soa(q); this.anima(this.ritmo * 0.35, (k) => { this.baqueta.position.y = 0.72 + 0.33 * k; }); });
      this.turma[0].c.agir('palmas');
    }));
    this.depois(0.35 + this.musica.length * this.ritmo, () => { this.preso = 0; this.mostra = 0; this.baqueta.visible = false; });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const t = this.perto(d, this.teclas, (x) => v3(x.x, 0.72, 0.15), 74);
    if (!t) return;
    const i = this.teclas.indexOf(t);
    if (i !== this.musica[this.vez]) { this.errou(t.o); this.preso = 9; this.musica.pop(); this.depois(0.9, () => this.toca2()); return; }
    this.soa(i);
    this.alcance = 1;
    this.vez++;
    this.p.ganha(2, v3(t.x, 1.2, 0.2), '#ffe27a');
    if (this.vez < this.musica.length) return;
    this.preso = 9;
    this.depois(0.4, () => { this.acertou(v3(0, 1.7, -0.3), 12); this.ela.c.agir('danca'); if (!this.acabando) this.depois(0.85, () => this.toca2()); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(this.mostra ? THREE.MathUtils.clamp(this.baqueta.position.x * 0.4 + 0.3, -0.5, 0.7) : 0.3, -0.45); }
  gesto() { const q = this.teclas[this.musica[this.vez]]; return q && !this.mostra ? { de: v3(q.x, 0.72, 0.15) } : null; }
}
export const banda: Jogo = { id: 'banda', tipo: 'faz', abre: 4, nome: 'Bandinha', foco: 40, icone: 'j_banda', cria: (p) => new Banda(p), objeto: () => { const o = new Obra(); o.cor(0x8a5a33, 0.8, 'madeira').barra([-0.62, 0.05, -0.16], [0.62, 0.05, -0.1], 0.04).barra([-0.62, 0.05, 0.22], [0.62, 0.05, 0.14], 0.04); for (let i = 0; i < 5; i++) o.cor(COR[i], 0.35).cubo(0.21, 0.08, 0.86 - i * 0.11, -0.5 + i * 0.25, 0.09, 0.02, 0, 0, 0, 0.03); o.cor(0xeabb80, 0.7).barra([-0.1, 0.24, 0.1], [0.4, 0.66, 0.3], 0.028).cor(0xe2574b, 0.4).bola(0.09, -0.12, 0.23, 0.1); const g = o.fecha(); g.rotation.x = 0.35; const h = new THREE.Group(); h.add(g); return h; } };
