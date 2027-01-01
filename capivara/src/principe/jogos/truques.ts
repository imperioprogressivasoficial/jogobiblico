/** Truques do Príncipe: ele faz uma fila de truques, e a criança pede tudo de novo na mesma ordem, nas plaquinhas. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { etiqueta, inteiro, v3 } from '../../jogos/novos/base';
import type { Dedo, Palco } from '../../jogos/nucleo';
import type { Gesto, Jeito } from '../lulu';
import { RodadaDele, jogoDele } from './base';

/** Nome na plaquinha, postura, para onde ele olha, gesto, cor, nota e quanto tempo ele precisa para mostrar. */
const TRUQUES: { id: string; nome: string; j: Jeito; lado: number; g?: Gesto | 'volta'; cor: number; tom: number; dura: number }[] = [
  { id: 'senta', nome: 'Senta', j: 'senta', lado: 0, cor: 0xe8746a, tom: 523, dura: 0.95 },
  { id: 'gira', nome: 'Gira', j: 'pe', lado: 0, g: 'volta', cor: 0xf4b93a, tom: 659, dura: 1.3 },
  { id: 'pata', nome: 'Patinha', j: 'senta', lado: -1.05, g: 'patinha', cor: 0x6dbb62, tom: 784, dura: 1.65 },
  { id: 'deita', nome: 'Deita', j: 'deita', lado: -0.8, cor: 0x5b9bd8, tom: 988, dura: 1.05 }];
const foto = (id: string): THREE.Texture => { const t = new THREE.TextureLoader().load(`./principe/t_${id}.webp`); t.colorSpace = THREE.SRGBColorSpace; return t; };
interface Placa { g: THREE.Group; luz: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; p: THREE.Vector3 }

class Truques extends RodadaDele {
  private readonly placas: Placa[] = [];
  private readonly fotos: THREE.Texture[] = [];
  private fila: number[] = []; private vez = 0; private ouve = false;
  private readonly pontos: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  constructor(p: Palco) {
    super(p, [-1.12, -0.75, 0.55], [0.3, -0.55, 0], 0.78, [], 0.86);
    const { nivel: n, fase: f } = p;
    this.total = [4, 5, 5][n] + Math.floor(f / 6);
    this.tolera = [1, 3];
    p.meta(0, this.total);
    this.obra((o) => { o.cor(0x8d6bc9, 0.95, 'pano').tubo(0.78, 0.78, 0.02, 0.3, 0, -0.5, 0, 0, 0, 44).cor(0xf4c440, 0.9, 'pano').aro(0.72, 0.02, 0.3, 0.022, -0.5, Math.PI / 2, 0, 0, Math.PI * 2, 44, 1, 1, 0.5); });
    TRUQUES.forEach((q, i) => {
      const o = new Obra(); o.cor(q.cor, 0.5).tubo(0.4, 0.4, 0.07, 0, 0, 0, Math.PI / 2, 0, 0, 40).cor(0xfff3d8, 0.8).tubo(0.345, 0.345, 0.03, 0, 0, 0.045, Math.PI / 2, 0, 0, 40).cubo(0.74, 0.2, 0.05, 0, -0.44, 0.085, 0, 0, 0, 0.024);
      const g = this.poe(o.fecha(), (i - 1.5) * 0.84, 0.48, 1.2); g.rotation.x = -0.5;
      const f2 = new THREE.Mesh(new THREE.CircleGeometry(0.335, 36), new THREE.MeshBasicMaterial({ map: this.fotos[this.fotos.push(foto(q.id)) - 1], toneMapped: false })); f2.position.z = 0.085; g.add(f2);
      const luz = new THREE.Mesh(new THREE.CircleGeometry(0.42, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); luz.position.z = 0.095; g.add(luz);
      const nome = etiqueta(q.nome, 0.68, 0.19); nome.position.set(0, -0.34, 0.117); g.add(nome);
      this.cresce(g, i * 0.07); this.placas.push({ g, luz, p: g.position });
    });
    const bola = new THREE.SphereGeometry(0.055, 12, 9);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); this.pontos.push(this.poe(b)); b.visible = false; }
    p.fala('j_pr_truques'); this.preso = 99;
    this.depois(1.6, () => this.mostra(true));
  }
  vista() { return { alvo: v3(0, 1.2, -0.05), l: 3.95, a: 3.7, de: v3(0, 0.42, 1) }; }
  private truque(i: number, toque = false): void {
    const q = TRUQUES[i], x = this.placas[i];
    this.jeito = q.j; this.dog.angulo = q.lado; if (q.g === 'volta') this.gira(); else if (q.g) this.faz(q.g);
    this.m.som.sino(q.tom);
    this.anima(toque ? 0.32 : 0.6, (k) => { x.luz.material.opacity = 0.7 * (1 - k); x.g.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.12); }, () => { x.luz.material.opacity = 0; x.g.scale.setScalar(1); });
  }
  private bolinhas(): void { const n = this.fila.length; this.pontos.forEach((b, i) => { b.visible = i < n; b.position.set(0.3 + (i - (n - 1) / 2) * 0.2, 1.72, -0.55); b.material.color.setHex(i < this.vez ? TRUQUES[this.fila[i]].cor : 0xffffff); }); }
  /** Ele mostra a fila; `nova` sorteia outra, sem repetir o truque de antes. */
  private mostra(nova: boolean): void {
    this.ouve = false; this.preso = 99; this.vez = 0;
    if (nova) {
      const { nivel: n, fase: f } = this.p, q = Math.min([3, 4, 6][n] + (f > 7 ? 1 : 0), [2, 2, 3][n] + Math.floor((this.feito + f / 4) / 2), 6);
      this.fila = []; while (this.fila.length < q) { const i = inteiro(0, 3); if (i !== this.fila[this.fila.length - 1]) this.fila.push(i); }
    }
    this.jeito = 'pe'; this.dog.angulo = 0; this.bolinhas();
    const ritmo = [1.1, 1, 0.92][this.nivel]; let t = 0.5;
    for (const i of this.fila) { this.depois(t, () => this.truque(i)); t += TRUQUES[i].g ? TRUQUES[i].dura * Math.max(1, ritmo) : TRUQUES[i].dura * ritmo; }
    this.depois(t + 0.1, () => { this.jeito = 'pe'; this.dog.angulo = 0; this.ouve = true; this.preso = 0; this.parada = 0; this.late('chama'); });
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || !this.ouve) return;
    const x = this.perto(d, this.placas, (q) => q.p, 52); if (!x) return;
    const i = this.placas.indexOf(x);
    if (i !== this.fila[this.vez]) { this.ouve = false; this.faz('inclina'); this.late('curto'); this.errou(x.g); this.preso = 99; this.depois(1.1, () => this.mostra(false)); return; }
    this.truque(i, true); this.vez++; this.parada = 0; this.preso = 0.16; this.bolinhas();
    if (this.vez < this.fila.length) return;
    this.ouve = false; this.preso = 99; const ultima = this.feito + 1 >= this.total;
    this.depois(TRUQUES[i].dura * (TRUQUES[i].g ? 1 : 0.75), () => {
      this.acertou(v3(0.3, 1.5, -0.5), 8 + this.fila.length * 2, !ultima); this.jeito = 'pe'; this.dog.angulo = 0; this.faz('pula'); this.late('feliz', true);
      if (ultima) { this.feito = this.total; this.p.meta(this.total, this.total); this.vence(0.3); return; }
      this.depois(1.15, () => this.mostra(true));
    });
  };
  protected roda(): void { this.lulu.olhar.set(0, -0.05); this.p.olhar.set(0.45, -0.1); }
  acaba(): void { super.acaba(); for (const f of this.fotos) f.dispose(); }
  gesto() { return this.ouve ? { de: this.placas[this.fila[this.vez]].p.clone() } : null; }
}
export const truquesDele = jogoDele('truques', 'Truques do Príncipe', 5, (p) => new Truques(p), 74);
