/** A arca de Noé: jogo da memória. Cada par de bichinhos que aparece sobe na arca. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, macio, mistura, v3 } from './base';

const BICHOS: [string, string, number][] = [['./amigos/ovelha.webp', '../../bichos/me1', 1], ['./amigos/leao.webp', 'leao', 1.2], ['./amigos/coelho.webp', 'coelho', 1], ['./amigos/jumento.webp', 'jumento', 1], ['./amigos/tartaruga.webp', 'mole1', 0.8], ['./bichos/gatinho.webp', '../../bichos/miau', 1.1], ['./bichos/cachorrinho.webp', '../../bichos/auau', 1.2], ['./bichos/patinho.webp', '../../bichos/piu', 1], ['./bichos/porquinho.webp', 'ronca', 1.4], ['./bichos/ursinho.webp', 'leao', 1.6], ['./bichos/macaquinho.webp', 'mole2', 1.5], ['./fotos/h_a_tucano.webp', 'passaro1', 1], ['./fotos/h_a_arara.webp', 'passaro2', 0.9], ['./fotos/h_a_coruja.webp', 'passaro3', 0.7], ['./fotos/h_galinha.webp', '../../bichos/piu', 0.7]];
const figuras = new Map<string, THREE.Texture>();
const figura = (u: string): THREE.Texture => { let t = figuras.get(u); if (!t) { t = new THREE.TextureLoader().load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; figuras.set(u, t); } return t; };
function arca(): THREE.Group {
  const o = new Obra();
  o.cor(0xb8783f, 0.8, 'madeira').geo(new THREE.SphereGeometry(1, 30, 12, 0, 6.2832, Math.PI / 2, Math.PI / 2), new THREE.Matrix4().makeScale(1.35, 0.72, 0.55).setPosition(0, 0.74, 0));
  o.cor(0x8a5630, 0.8, 'madeira').geo(new THREE.TorusGeometry(1, 0.05, 8, 40).rotateX(Math.PI / 2), new THREE.Matrix4().makeScale(1.36, 1.2, 0.56).setPosition(0, 0.74, 0)).geo(new THREE.CylinderGeometry(1, 1, 0.04, 36), new THREE.Matrix4().makeScale(1.33, 1, 0.53).setPosition(0, 0.72, 0));
  o.cor(0xe6b878, 0.8, 'madeira').cubo(1.2, 0.46, 0.62, 0, 0.74, 0, 0, 0, 0, 0.03);
  const t = new THREE.Shape(); t.moveTo(-0.48, 0); t.lineTo(0.48, 0); t.lineTo(0, 0.36); t.closePath(); o.cor(0xc4533f, 0.8).forma(t, 1.36, 0, 1.2, 0, 0, Math.PI / 2, 0);
  for (const x of [-0.36, 0, 0.36]) o.cor(0x6b3f22, 0.7).tubo(0.11, 0.11, 0.03, x, 0.98, 0.3, Math.PI / 2, 0, 0, 22);
  o.cor(0xffffff, 0.7).bola(0.07, 0.5, 1.62, 0, 1.4, 0.8, 0.8).bola(0.045, 0.6, 1.68, 0);
  return o.fecha();
}
interface Carta { b: number; o: THREE.Group; p: THREE.Vector3; aberta: boolean; fora: boolean; vista: boolean }

class Arca extends Rodada {
  private cartas: Carta[] = [];
  private abertas: Carta[] = [];
  private readonly barco: THREE.Group;
  private readonly pares: number;
  private rodada = 0;
  private readonly rodadas: number;
  constructor(p: Palco) {
    super(p, [-1.15, -2.35, 0.4], [[VIZINHOS[p.fase % 4], 1.25, -2.4, -0.4, 0.72]], 0.84);
    const { nivel: n, fase: f } = p;
    this.pares = [f < 2 ? 3 : f < 7 ? 4 : 6, f < 5 ? 6 : 8, f < 6 ? 8 : 10][n];
    this.rodadas = n === 0 ? 2 : 1;
    this.total = this.pares * this.rodadas;
    this.tolera = [Math.ceil(this.pares * 0.5), Math.ceil(this.pares * 1.3)];
    p.meta(0, this.total);
    this.barco = this.poe(arca(), 0, 0, -1.75);
    this.barco.scale.setScalar(0.8);
    p.fala('j_arca');
    this.arma();
  }
  vista() { return { alvo: v3(0, 0.6, -0.35), l: 3.5, a: 4.6, de: v3(0, 1.15, 1) }; }
  private arma(): void {
    this.rodada++;
    for (const c of this.cartas.splice(0)) c.o.removeFromParent();
    const qt = this.pares * 2;
    const cols = qt <= 6 ? 3 : qt <= 16 ? 4 : 5;
    const lins = Math.ceil(qt / cols);
    const [dx, dz] = [Math.min(0.94, 3.15 / cols), Math.min(0.94, 2.95 / lins)];
    const lado = Math.min(dx, dz) * 0.9;
    const costas = new Obra();
    costas.cor(0x4f8fd4, 0.6).cubo(lado, 0.07, lado, 0, -0.035, 0, 0, 0, 0, 0.03).cor(0xfff6e2, 0.9).cubo(lado * 0.9, 0.012, lado * 0.9, 0, -0.046, 0, 0, 0, 0, 0.005);
    [0xe2574b, 0xf4c440, 0x62b356].forEach((c, i) => costas.cor(c, 0.6).aro((0.34 - i * 0.075) * lado, 0.034 * lado, 0, 0.036, 0.13 * lado, -Math.PI / 2, 0, 0, Math.PI, 22, 1, 1, 0.5));
    for (const s of [-1, 1]) costas.cor(0xffffff, 0.8).bola(0.09 * lado, s * 0.27 * lado, 0.036, 0.16 * lado, 1.3, 0.3, 0.8);
    const molde = costas.fecha();
    const quais = mistura(BICHOS.map((_, i) => i)).slice(0, this.pares);
    mistura([...quais, ...quais]).forEach((b, i) => {
      const l = Math.floor(i / cols), na = Math.min(cols, qt - l * cols);
      const q = v3(((i % cols) - (na - 1) / 2) * dx, 0.09, (l - (lins - 1) / 2) * dz + 0.35);
      const o = this.poe(molde.clone(), q.x, q.y, q.z);
      const cara = new THREE.Mesh(new THREE.PlaneGeometry(lado * 0.84, lado * 0.84).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: figura(BICHOS[b][0]), transparent: true, toneMapped: false }));
      cara.position.y = -0.056;
      o.add(cara);
      this.cresce(o, i * 0.03, 0.3);
      this.cartas.push({ b, o, p: q, aberta: false, fora: false, vista: false });
    });
    this.preso = 0.4 + qt * 0.03;
    // espia rápida no começo, para dar uma chance à memória
    const espia = [1.6, 1.3, 1.1][this.nivel];
    this.depois(this.preso, () => { this.preso = espia + 0.7; this.cartas.forEach((c) => this.vira(c, true, false)); this.depois(espia, () => this.cartas.forEach((c) => this.vira(c, false, false))); });
    this.preso += 0.1;
  }
  private vira(c: Carta, sim: boolean, som = true): void {
    const [de, ate] = [c.o.rotation.z, sim ? Math.PI : 0];
    if (som) this.m.som.fx('vupt', 0.25, 1.4);
    this.anima(0.26, (k) => { const e = macio(k); c.o.rotation.z = de + (ate - de) * e; c.o.position.y = c.p.y + Math.sin(k * Math.PI) * 0.32; });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const c = this.perto(d, this.cartas.filter((x) => !x.fora && !x.aberta), (x) => x.p, 46);
    if (!c) return;
    c.aberta = true;
    this.vira(c, true);
    this.abertas.push(c);
    const [voz, tom] = BICHOS[c.b].slice(1) as [string, number];
    this.depois(0.2, () => this.m.som.fx(voz, 0.35, tom));
    if (this.abertas.length < 2) return;
    const [a, b] = this.abertas.splice(0);
    this.preso = 9;
    this.depois(0.55, () => {
      if (a.b === b.b) {
        a.fora = b.fora = true;
        this.alcance = 1;
        this.acertou(b.p.clone().setY(0.6));
        [a, b].forEach((q, i) => { const s = q.o.scale.x; this.anima(0.55, (k) => q.o.scale.setScalar(s * (1 - 0.6 * k)), undefined, i * 0.13); this.leva(q.o, v3(0.1 + i * 0.1, 0.75, -1.45), 0.55, 0.9, () => { q.o.removeFromParent(); this.m.som.fx('pmad1', 0.35, 1.2); this.pula(this.barco, 0.08, 0.3); }, i * 0.13); });
        if (this.acabando) return;
        if (this.cartas.every((q) => q.fora)) this.depois(1.0, () => this.arma()); else this.preso = 0.25;
      } else {
        // só conta como erro quando já tinha visto a carta
        if (a.vista && b.vista) { this.erros++; this.seguidos = 0; }
        a.vista = b.vista = true;
        this.preso = 0.75;
        this.depois(0.35, () => { a.aberta = b.aberta = false; this.vira(a, false); this.vira(b, false); });
      }
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.barco.rotation.z = Math.sin(this.t * 1.3) * 0.025; this.p.olhar.set(0.35, -0.45); }
  gesto() { const f = this.cartas.filter((c) => !c.fora && !c.aberta); const a = this.abertas[0]; const q = a ? f.find((c) => c.b === a.b) : f[0]; return q ? { de: q.p.clone() } : null; }
}
export const arcaDeNoe: Jogo = { id: 'arca', tipo: 'pensar', abre: 3, nome: 'Memória da arca', foco: 40, icone: 'j_arca', cria: (p) => new Arca(p), objeto: arca };
