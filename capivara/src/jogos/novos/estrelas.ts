/** Desenho no céu: ligue as estrelas na ordem dos números e a figura aparece. */
import * as THREE from 'three';
import { Obra, estrela } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, mistura, v3 } from './base';

/** Os pontos de cada figura (0 a 10 de largura, 0 a 10 de altura, de baixo para cima); o último liga no primeiro. */
const FIGURAS: { nome: string; p: string; n: number }[] = [
  { nome: 'Casa', p: '2,1 8,1 8,6 5,9 2,6', n: 0 }, { nome: 'Estrela', p: '5,9 6.3,6 9.4,5.8 7,3.8 8,.8 5,2.6 2,.8 3,3.8 .6,5.8 3.7,6', n: 1 }, { nome: 'Barco', p: '1,3 3,1 7,1 9,3 5.4,3 5.4,9 1.6,4.2 5,4.2', n: 1 }, { nome: 'Peixe', p: '1,5 4,7.6 7,5.6 9.4,7.6 9.4,2.4 7,4.4 4,2.4', n: 1 },
  { nome: 'Pipa', p: '5,9.6 8.4,6 5,.6 1.6,6', n: 0 }, { nome: 'Coração', p: '5,.8 1,5 1.2,7.8 3.2,8.8 5,7.2 6.8,8.8 8.8,7.8 9,5', n: 1 }, { nome: 'Coroa', p: '1.4,1.6 .8,8 3.4,5.4 5,9 6.6,5.4 9.2,8 8.6,1.6', n: 1 }, { nome: 'Árvore', p: '4.2,.6 4.2,3 1,3 3.2,5.4 2,5.4 5,9.4 8,5.4 6.8,5.4 9,3 5.8,3 5.8,.6', n: 2 },
  { nome: 'Cruz', p: '4,.4 4,5.4 1.4,5.4 1.4,7.6 4,7.6 4,9.8 6,9.8 6,7.6 8.6,7.6 8.6,5.4 6,5.4 6,.4', n: 2 }, { nome: 'Pomba', p: '.8,5.4 3,6.2 4.4,9.4 6.2,6.2 9.4,7.4 8.4,4.6 9.4,2.6 6.4,3.4 3.6,2.2 2.4,4.6', n: 2 }, { nome: 'Triângulo', p: '1.2,1.4 8.8,1.4 5,8.8', n: 0 }, { nome: 'Presente', p: '1.6,1 8.4,1 8.4,6 6,6 7.6,8.6 5,6.6 2.4,8.6 4,6 1.6,6', n: 2 },
  { nome: 'Foguete', p: '5,9.8 6.8,7.4 6.8,4 8.8,1.8 6.2,2.4 5,.8 3.8,2.4 1.2,1.8 3.2,4 3.2,7.4', n: 2 }, { nome: 'Folha', p: '5,.6 1.6,4 2.4,7.4 5,9.6 7.6,7.4 8.4,4', n: 0 }, { nome: 'Quadrado', p: '1.8,1.8 8.2,1.8 8.2,8.2 1.8,8.2', n: 0 }, { nome: 'Borboleta', p: '5,4 1.6,.8 1,4.4 3,5.4 .8,8.8 5,6.4 9.2,8.8 7,5.4 9,4.4 8.4,.8', n: 2 }];
const Z = -1.35;

class Estrelas extends Rodada {
  private pontos: { o: THREE.Group; p: THREE.Vector3; n: number; e: THREE.Mesh }[] = [];
  private linhas: THREE.Mesh[] = [];
  private vez = 0;
  private salto = 1;
  private saco: typeof FIGURAS = [];
  private agora = FIGURAS[0];
  private readonly nome = etiqueta(' ', 1.8, 0.4, '#fff3c4');
  private readonly molde: THREE.Group;
  private readonly brilho = new THREE.MeshBasicMaterial({ color: 0xffe48a, toneMapped: false });
  constructor(p: Palco) {
    super(p, [-1.0, -0.1, 0.35], [[VIZINHOS[(p.fase + 2) % 4], 1.05, -0.15, -0.35, 0.72]], 0.82);
    const { nivel: n, fase: f } = p;
    this.total = [3, 3, 4][n] + Math.floor(f / 6);
    this.tolera = [2, 6];
    p.meta(0, this.total);
    // o céu da noite numa moldura grande, como uma janela
    this.obra((o) => { o.cor(0xa8703c, 0.8, 'madeira').cubo(3.5, 3.2, 0.12, 0, 1.32, Z - 0.12, 0, 0, 0, 0.09); });
    const ceu = document.createElement('canvas'); ceu.width = 64; ceu.height = 256;
    const x = ceu.getContext('2d')!; const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1c2358'); g.addColorStop(0.7, '#3d3f8a'); g.addColorStop(1, '#6b5aa8'); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.1})`; x.fillRect((i * 37) % 64, (i * 53) % 230, 1, 3); }
    const t = new THREE.CanvasTexture(ceu); t.colorSpace = THREE.SRGBColorSpace;
    this.poe(new THREE.Mesh(new THREE.PlaneGeometry(3.28, 2.98), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), 0, 2.93, Z - 0.05);
    const o = new Obra(); o.cor(0xffd95a, 0.4, 'liso', 0.55).forma(estrela(), 0.06, 0, 0, 0, 0, 0, 0, 0.21, 0.025); this.molde = o.fecha();
    this.poe(this.nome, 0, 1.58, Z + 0.02);
    p.fala('j_estrelas');
    this.nova();
  }
  vista() { return { alvo: v3(0, 2.62, -0.6), l: 3.6, a: 5.3, de: v3(0, 0.1, 1) }; }
  private nova(): void {
    for (const q of this.pontos.splice(0)) this.some(q.o);
    for (const l of this.linhas.splice(0)) this.some(l);
    this.nome.userData.muda(' ');
    const { nivel: n } = this;
    if (!this.saco.length) this.saco = mistura(FIGURAS.filter((q) => q.n <= n && q.n >= n - 1));
    this.agora = this.saco.pop()!;
    // no médio e no difícil os números às vezes pulam de 2 em 2, de 5 em 5 ou de 10 em 10
    this.salto = n === 0 ? 1 : n === 1 ? (this.p.fase > 5 && this.feito % 2 ? 2 : 1) : [1, 2, 5, 10][(this.feito + this.p.fase) % 4];
    this.agora.p.split(' ').forEach((q, i) => {
      const [x, y] = q.split(',').map(Number);
      const p = v3((x - 5) * 0.285, 1.86 + y * 0.232, Z + 0.06);
      const o = this.poe(this.molde.clone(), p.x, p.y, p.z);
      const e = etiqueta(String((i + 1) * this.salto), 0.34, 0.26, '#ffffff');
      // o número fica para fora da figura, para não ficar embaixo da linha
      const fora = v3(p.x, p.y - 3.02, 0).normalize().multiplyScalar(0.27);
      e.position.set(fora.x, fora.y, 0.05);
      o.add(e);
      this.cresce(o, 0.05 + i * 0.05);
      this.pontos.push({ o, p, n: i, e });
    });
    this.vez = 0;
    this.preso = 0.4;
  }
  private liga(a: THREE.Vector3, b: THREE.Vector3): void {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 8), this.brilho);
    const d = b.clone().sub(a);
    l.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize());
    this.poe(l, a.x, a.y, a.z - 0.03);
    this.linhas.push(l);
    this.anima(0.2, (k) => { l.scale.y = Math.max(0.001, d.length() * k); l.position.copy(a).addScaledVector(d, k / 2).add(v3(0, 0, -0.03)); });
  }
  private toque(q: { n: number; o: THREE.Group; p: THREE.Vector3 }): void {
    const fecha = this.vez === this.pontos.length;
    if (this.vez) this.liga(this.pontos[this.vez - 1].p, q.p);
    this.vez++;
    this.m.som.sino([523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568][this.vez % 12]);
    this.pula(q.o, 0.12, 0.3);
    this.p.ganha(3, q.p.clone().add(v3(0, 0.3, 0)), '#ffe27a');
    if (!fecha) return;
    this.preso = 9;
    this.depois(0.25, () => {
      this.nome.userData.muda(this.agora.nome);
      this.acertou(v3(0, 4.0, Z), 15);
      for (let i = 0; i < 12; i++) this.m.solta('brilho', this.pontos[i % this.pontos.length].p.clone(), 0.08, v3((i - 5.5) * 0.12, 0.5, 0.6), 0.9, 1);
      this.pontos.forEach((x, i) => { x.e.visible = false; this.depois(i * 0.05, () => this.pula(x.o, 0.16, 0.45)); });
      if (!this.acabando) this.depois(1.6, () => { this.preso = 0; this.nova(); });
    });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'sobe') return;
    const q = this.perto(d, this.pontos, (x) => x.p, tipo === 'desce' ? 46 : 30);
    if (!q) return;
    const certo = this.pontos[this.vez % this.pontos.length];
    if (q === certo) { this.toque(q); return; }
    // arrastando, passar por cima de outra estrela não é erro; e a de agora também não
    if (tipo === 'desce' && this.pontos[this.vez - 1] !== q) this.errou(q.o);
  };
  protected roda(): void { const c = this.pontos[this.vez % Math.max(1, this.pontos.length)]; for (const q of this.pontos) q.o.rotation.z = q === c && this.nivel === 0 ? Math.sin(this.t * 6) * 0.25 : 0; this.p.olhar.set(0.25, 0.5); }
  gesto() { const q = this.pontos[this.vez % Math.max(1, this.pontos.length)]; return q ? { de: q.p.clone() } : null; }
}
export const estrelas: Jogo = { id: 'estrelas', tipo: 'numeros', abre: 2, nome: 'Desenho no céu', foco: 60, icone: 'j_estrelas', cria: (p) => new Estrelas(p), objeto: () => { const o = new Obra(); o.cor(0x2c3478, 0.7).bola(0.62, 0, 0.6, -0.12, 1, 1, 0.16, 0, 0, 0, 34); const p = [[-0.34, 0.42], [-0.12, 0.92], [0.16, 0.62], [0.36, 0.86], [0.3, 0.34]]; for (let i = 0; i < 4; i++) o.cor(0xffe48a, 0.4, 'liso', 0.4).barra([p[i][0], p[i][1], 0.02], [p[i + 1][0], p[i + 1][1], 0.02], 0.018); for (const [x, y] of p) o.cor(0xffd95a, 0.4, 'liso', 0.4).forma(estrela(), 0.06, x, y, 0.05, 0, 0, 0, 0.15, 0.02); return o.fecha(); } };
