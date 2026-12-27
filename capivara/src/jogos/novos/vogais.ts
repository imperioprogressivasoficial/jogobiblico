/** Caça-letras: as letras caem devagar de paraquedas; a criança pega só as que a placa pede. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, cubinho, mistura, placa, sorteio, um, v3 } from './base';
import { ALFABETO, PARECIDAS } from './palavras';

const VOGAIS = 'AEIOU'.split('');
interface Queda { c: string; o: THREE.Group; x: number; y: number; v: number; f: number; certa: boolean }

class Vogais extends Rodada {
  private readonly quadro = placa(1.7, 0.62, 0.55);
  private pede: string[] = [];
  private faltam = 0;
  private readonly caindo: Queda[] = [];
  private prox = 0.4;
  private readonly panos: THREE.Group[];
  private vez = 0;
  constructor(p: Palco) {
    super(p, [-1.2, -1.3, 0.4], [[VIZINHOS[p.fase % 4], 1.25, -1.35, -0.4, 0.78]], 0.92);
    const { nivel: n, fase: f } = p;
    this.total = [10, 14, 18][n] + f;
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.poe(this.quadro, 0, 0, -1.1);
    this.panos = CORES6.map((c) => { const o = new Obra(); for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfffaf0 : c, 0.9, 'pano').geo(new THREE.SphereGeometry(0.36, 5, 8, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1, 0.75, 1).setPosition(0, 0.74, 0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.cor(0xf5ead2, 0.8).barra([Math.cos(a) * 0.35, 0.75, Math.sin(a) * 0.35], [Math.cos(a) * 0.12, 0.44, Math.sin(a) * 0.12], 0.007); } return o.fecha(); });
    this.obra((o) => { o.cor(0xcf9f5f, 1, 'palha').torno([[0, 0], [0.62, 0], [0.78, 0.34], [0.82, 0.36], [0.78, 0.4], [0.68, 0.36], [0.56, 0.06], [0, 0.06]], 0, 0, 0.55, 34).cor(0xe2574b, 0.8, 'pano').aro(0.78, 0.045, 0, 0.37, 0.55, Math.PI / 2); });
    p.fala('j_vogais');
    this.escolhe();
  }
  vista() { return { alvo: v3(0, 1.62, 0), l: 3.4, a: 4.4, de: v3(0, 0.2, 1) }; }
  private escolhe(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    // fácil: uma letra; médio: as vogais (ou duas letras); difícil: três letras, com parecidas caindo
    this.pede = n === 0 ? [f < 5 ? um(VOGAIS) : um(ALFABETO)] : n === 1 ? (this.vez % 2 === 0 ? VOGAIS.slice() : mistura(ALFABETO).slice(0, 2)) : mistura(ALFABETO).slice(0, 3);
    this.vez++;
    this.quadro.userData.escreve(this.pede.join(' '));
    this.pula(this.quadro, 0.12);
    this.faltam = n === 0 ? 5 : 6;
    for (const q of this.caindo) q.certa = this.pede.includes(q.c);
  }
  private nasce(): void {
    const { nivel: n } = this;
    const tem = this.caindo.filter((q) => q.certa).length;
    const certa = tem < 1 || (tem < 3 && Math.random() < 0.45);
    const erradas = n === 2 ? this.pede.flatMap((c) => (PARECIDAS[c] ?? '').split('')).filter((c) => c && ALFABETO.includes(c) && !this.pede.includes(c)) : [];
    const c = certa ? um(this.pede) : um(erradas.length && Math.random() < 0.7 ? erradas : ALFABETO.filter((x) => !this.pede.includes(x)));
    let x = 0;
    for (let i = 0; i < 12; i++) { x = sorteio(-1.3, 1.3); if (this.caindo.every((q) => Math.abs(q.x - x) > 0.62 || q.y < 2.4)) break; }
    const o = this.poe(new THREE.Group(), x, 3.9, 0.35);
    const cor = Math.floor(Math.random() * 6);
    o.add(cubinho(c, CORES6[cor], 0.5), this.panos[(cor + 3) % 6].clone());
    this.caindo.push({ c, o, x, y: 3.9, v: ([0.5, 0.66, 0.82][n] + this.p.fase * 0.015) * sorteio(0.9, 1.12), f: Math.random() * 6, certa });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.caindo, (x) => x.o.position.clone().add(v3(0, 0.3, 0.2)), 56);
    if (!q) return;
    if (!q.certa) { this.errou(); q.v += 0.5; return; }
    this.caindo.splice(this.caindo.indexOf(q), 1);
    this.alcance = 1;
    this.m.som.fx('pop1', 0.3, 1.2);
    this.acertou(q.o.position.clone().add(v3(0, 0.6, 0.2)));
    this.some(q.o.children[1], 0, 0.2);
    this.leva(q.o, v3(sorteio(-0.3, 0.3), 0.2, 0.55), 0.42, 0.25, () => { this.m.som.fx('cesta', 0.35, 1.2); this.some(q.o, 0.3, 0.2); });
    if (--this.faltam <= 0 && !this.acabando) this.escolhe();
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 3);
    if (!this.acabando) { this.prox -= dt; if (this.prox <= 0) { this.prox = [1.15, 0.92, 0.72][this.nivel]; if (this.caindo.length < 7) this.nasce(); } }
    for (const q of this.caindo.slice()) {
      q.y -= q.v * dt;
      q.o.position.set(q.x + Math.sin(this.t * 1.3 + q.f) * 0.1, q.y, 0.35);
      q.o.rotation.z = Math.sin(this.t * 1.3 + q.f) * 0.1;
      if (q.y < 0.25) { this.caindo.splice(this.caindo.indexOf(q), 1); this.some(q.o, 0, 0.25); if (q.certa && this.nivel === 2 && !this.acabando) { this.erros += 0.34; this.seguidos = 0; } }
    }
    this.p.olhar.set(0.2, 0.25);
  }
  gesto() { const q = this.caindo.filter((x) => x.certa && x.y < 2.75 && x.y > 0.45).sort((a, b) => a.y - b.y)[0]; return q ? { de: q.o.position.clone().add(v3(0, 0.3, 0.2)) } : null; }
}
export const vogais: Jogo = { id: 'vogais', tipo: 'letras', abre: 3, nome: 'Chuva de letras', foco: 40, icone: 'j_vogais', cria: (p) => new Vogais(p), objeto: () => { const g = new THREE.Group(); const c = cubinho('A', CORES6[0], 0.5); const o = new Obra(); for (let i = 0; i < 8; i++) o.cor(i % 2 ? 0xfffaf0 : CORES6[1], 0.9, 'pano').geo(new THREE.SphereGeometry(0.42, 5, 8, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1, 0.75, 1).setPosition(0, 0.76, 0)); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; o.cor(0xf5ead2, 0.8).barra([Math.cos(a) * 0.4, 0.77, Math.sin(a) * 0.4], [Math.cos(a) * 0.14, 0.46, Math.sin(a) * 0.14], 0.01); } g.add(c, o.fecha()); return g; } };
