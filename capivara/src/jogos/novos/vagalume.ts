/** Pote de vaga-lumes: é noite, e a criança junta as luzinhas para iluminar o caminho. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, sorteio, um, v3 } from './base';

const LUZES = [0xffe25a, 0x7df0a0, 0xff9ad0, 0x7cc8ff];
const NOMES = ['amar', 'verde', 'rosa', 'azul'];
let clarao: THREE.Texture | null = null;
function halo(): THREE.Texture {
  if (clarao) return clarao;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.85)'); g.addColorStop(0.4, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  clarao = new THREE.CanvasTexture(c);
  return clarao;
}
function pote(): THREE.Group {
  const o = new Obra();
  o.cor(0xb67c48, 0.8, 'madeira').tubo(0.36, 0.36, 0.1, 0, 0.92, 0, 0, 0, 0, 28).cor(0xe2574b, 0.7, 'pano').aro(0.35, 0.03, 0, 0.88, 0, Math.PI / 2);
  const g = o.fecha();
  const v = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.38, 0], [0.45, 0.06], [0.46, 0.7], [0.35, 0.86], [0.34, 0.92]].map(([a, b]) => new THREE.Vector2(a, b)), 34), new THREE.MeshStandardMaterial({ color: 0xcfeefb, roughness: 0.08, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
  g.add(v);
  return g;
}
interface Luz { s: THREE.Sprite; corpo: THREE.Sprite; cor: number; p: THREE.Vector3; a: number; v: number; vira: number; f: number; preso: boolean }

class Vagalume extends Rodada {
  private readonly luzes: Luz[] = [];
  private readonly noite: THREE.Mesh;
  private readonly brilho: THREE.Sprite;
  private readonly casa = v3(0, 0, 0.75);
  private quer = -1;
  private faltam = 0;
  private dentro = 0;
  private readonly placa: THREE.Sprite;
  constructor(p: Palco) {
    super(p, [-1.0, 0.0, 0.35], [[VIZINHOS[(p.fase + 1) % 4], 1.05, -0.05, -0.35, 0.78]], 0.92);
    const { nivel: n, fase: f } = p;
    this.total = [10, 14, 18][n] + f;
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => o.cor(0x9a6b42, 0.9, 'madeira').tubo(0.55, 0.62, 0.22, 0, 0, 0, 0, 0, 0, 30).cor(0xe6c08a, 0.9, 'madeira').tubo(0.53, 0.53, 0.02, 0, 0.215, 0, 0, 0, 0, 30), this.casa.x, 0, this.casa.z);
    const j = this.poe(pote(), this.casa.x, 0.24, this.casa.z);
    j.traverse((q) => { q.renderOrder = 12; });
    // a noite é um véu azul na frente de tudo; as luzes são desenhadas por cima dele
    this.noite = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x0c1440, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
    this.noite.renderOrder = 10; this.noite.position.set(0, 2, 1.9); this.g.add(this.noite);
    this.anima(0.9, (k) => { (this.noite.material as THREE.MeshBasicMaterial).opacity = 0.62 * k; });
    this.brilho = this.ponto(0xffe9a0, 0.01, 0.55); this.brilho.position.set(this.casa.x, 0.68, this.casa.z);
    this.placa = this.ponto(0xffffff, 0.01, 1);
    this.placa.position.set(0, 2.95, 0);
    p.fala('j_vagalume');
    this.escolhe();
    for (let i = 0; i < [6, 8, 9][n]; i++) this.nasce();
  }
  vista() { return { alvo: v3(0, 1.55, 0), l: 3.4, a: 4.4, de: v3(0, 0.2, 1) }; }
  private ponto(cor: number, tam: number, op = 1): THREE.Sprite { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false })); s.scale.setScalar(tam); s.renderOrder = 14; this.g.add(s); return s; }
  private escolhe(): void {
    // fácil: vale qualquer luz; médio e difícil: a cor que ela pedir
    if (this.nivel === 0 && this.p.fase < 6) return;
    let q = this.quer;
    while (q === this.quer) q = inteiro(0, this.nivel === 0 ? 1 : 3);
    this.quer = q; this.faltam = 4;
    this.placa.material.color.set(LUZES[q]);
    this.anima(0.4, (k) => this.placa.scale.setScalar(0.95 * k));
    if (this.feito) this.p.fala(`j_b_${NOMES[q]}`); else this.depois(2.6, () => this.p.fala(`j_b_${NOMES[this.quer]}`));
    if (!this.luzes.some((l) => l.cor === q && !l.preso)) for (const l of this.luzes.filter((x) => !x.preso).slice(0, 2)) this.pinta(l, q);
  }
  private pinta(l: Luz, c: number): void { l.cor = c; l.s.material.color.set(LUZES[c]); }
  private nasce(): void {
    const cor = this.quer < 0 ? inteiro(0, 1) * 1 : this.luzes.filter((l) => l.cor === this.quer && !l.preso).length < 2 ? this.quer : inteiro(0, this.nivel === 0 ? 1 : 3);
    const l: Luz = { s: this.ponto(LUZES[cor], 0.62), corpo: this.ponto(0xffffff, 0.16), cor, p: v3(sorteio(-1.3, 1.3), sorteio(1.55, 2.9), sorteio(-0.4, 0.8)), a: Math.random() * 6.28, v: sorteio(0.35, 0.6) * [0.9, 1.35, 1.8][this.nivel], vira: 0, f: Math.random() * 6, preso: false };
    this.luzes.push(l);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const l = this.perto(d, this.luzes.filter((x) => !x.preso), (x) => x.p, 54);
    if (!l) return;
    if (this.quer >= 0 && l.cor !== this.quer) { this.errou(); l.v += 0.4; return; }
    l.preso = true;
    this.alcance = 1;
    this.m.som.fx('vupt', 0.2, 1.6);
    const de = l.p.clone(), i = this.dentro++;
    const ate = v3(this.casa.x + Math.cos(i * 2.4) * 0.2, 0.42 + (i % 6) * 0.1, this.casa.z + Math.sin(i * 2.4) * 0.16);
    this.acertou(l.p.clone().add(v3(0, 0.25, 0)));
    this.anima(0.5, (k) => { l.p.lerpVectors(de, ate, k); l.p.y += Math.sin(k * Math.PI) * 0.35; l.s.scale.setScalar(0.62 - 0.28 * k); }, () => { this.m.som.fx('gloc', 0.25, 1.4); this.brilho.scale.setScalar(Math.min(3.2, 0.8 + this.dentro * 0.13)); if (i > 13) { l.s.removeFromParent(); l.corpo.removeFromParent(); this.luzes.splice(this.luzes.indexOf(l), 1); } });
    if (this.acabando) { this.anima(1.2, (k) => { this.brilho.scale.setScalar(3 + k * 5); (this.noite.material as THREE.MeshBasicMaterial).opacity = 0.62 - 0.4 * k; }); return; }
    if (this.quer >= 0 && --this.faltam <= 0) this.escolhe();
    this.depois(0.35, () => this.nasce());
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    for (const l of this.luzes) {
      if (!l.preso) {
        l.vira += (sorteio(-1, 1) * 9 - l.vira * 2.5) * dt; l.a += l.vira * dt;
        l.p.x += Math.cos(l.a) * l.v * dt; l.p.y += Math.sin(l.a) * l.v * dt * 0.8;
        if (Math.abs(l.p.x) > 1.35) { l.p.x = Math.sign(l.p.x) * 1.35; l.a = Math.PI - l.a; }
        if (l.p.y < 1.4 || l.p.y > 3.0) { l.p.y = THREE.MathUtils.clamp(l.p.y, 1.4, 3.0); l.a = -l.a; }
      }
      l.s.position.copy(l.p); l.corpo.position.copy(l.p);
      l.s.material.opacity = 0.72 + Math.sin(this.t * 4 + l.f) * 0.28;
    }
    this.p.olhar.set(Math.sin(this.t * 0.8) * 0.4, 0.35);
  }
  gesto() { const l = this.luzes.find((x) => !x.preso && (this.quer < 0 || x.cor === this.quer)); return l ? { de: l.p.clone() } : null; }
}
void um;
export const vagalume: Jogo = { id: 'vagalume', tipo: 'agilidade', abre: 2, nome: 'Pote de vaga-lumes', foco: 60, icone: 'j_vagalume', cria: (p) => new Vagalume(p), objeto: () => { const g = pote(); const o = new Obra(); for (const [x, y, z] of [[-0.12, 0.3, 0.1], [0.15, 0.45, 0.05], [-0.05, 0.62, 0.12], [0.1, 0.2, 0.15], [0.18, 0.68, 0]]) o.cor(0xffe25a, 0.4, 'liso', 0.8).bola(0.06, x, y, z); g.add(o.fecha()); return g; } };
