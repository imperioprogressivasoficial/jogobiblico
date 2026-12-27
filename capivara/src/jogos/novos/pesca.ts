/** Pescaria dos números: a placa pede um número (ou uma conta) e a criança pesca o peixinho certo. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, escrito, inteiro, macio, mistura, placa, sorteio, um, v3 } from './base';
import { coisa } from './objetos';

const TONS = [0xef8a3a, 0x4f97d6, 0xe86f94, 0x62b356, 0x9a6cd0, 0xf0bf3a];
/** Visto de cima: corpo, rabo e nadadeiras. A frente é +z. */
function peixe(cor: number): THREE.Group {
  const o = new Obra();
  o.cor(cor, 0.4).bola(0.3, 0, 0, 0, 0.72, 0.62, 1.25, 0, 0, 0, 22).bola(0.16, 0.1, 0, -0.46, 0.75, 0.3, 1.1, 0, -0.5).bola(0.16, -0.1, 0, -0.46, 0.75, 0.3, 1.1, 0, 0.5).bola(0.11, 0.25, -0.02, 0.05, 1.3, 0.25, 0.8, 0, 0.6).bola(0.11, -0.25, -0.02, 0.05, 1.3, 0.25, 0.8, 0, -0.6);
  for (const s of [-1, 1]) { o.cor(0xffffff, 0.3).bola(0.065, s * 0.13, 0.1, 0.24); o.cor(0x2b2422, 0.2).bola(0.036, s * 0.145, 0.135, 0.275); }
  return o.fecha();
}
interface Peixe { o: THREE.Group; corpo: THREE.Group; n: number; a: number; r: number; v: number; f: number; fora: boolean }
const CX = 0, CZ = 0.35, RX = 1.45, RZ = 1.5;

class Pesca extends Rodada {
  readonly peixes: Peixe[] = [];
  private readonly moldes = TONS.map(peixe);
  private readonly quadro = placa(1.5, 0.74, 0.62);
  private readonly agua: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly linha: THREE.Line;
  private readonly balde = v3(1.12, 0, -1.35);
  resposta = 0;
  private ultima = '';
  private noBalde = 0;
  constructor(p: Palco) {
    super(p, [-0.82, -1.95, 0.3], [[VIZINHOS[p.fase % 4], 1.42, -2.35, -0.35, 0.66]], 0.9);
    const { nivel: n, fase: f } = p;
    this.total = [6, 8, 10][n] + Math.floor(f / 2);
    p.meta(0, this.total);
    // o lago: borda de pedras, água funda no meio e brilhos
    this.obra((o) => {
      o.cor(0xd9c08e, 1, 'pedra').geo(new THREE.TorusGeometry(1, 0.075, 8, 60), new THREE.Matrix4().makeRotationX(Math.PI / 2).scale(v3(RX + 0.14, RZ + 0.14, 0.7)));
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832 + o.s(-0.06, 0.06); o.cor(o.um([0xb9b2a4, 0xa39c90, 0xcac2b2]), 0.95, 'pedra').bola(o.s(0.1, 0.19), Math.cos(a) * (RX + 0.2), 0.02, Math.sin(a) * (RZ + 0.2), 1.25, 0.7, 1, 0, o.s(0, 3)); }
      for (const [x, z] of [[-1.25, 1.5], [1.38, 1.35], [-1.5, -0.55]]) { for (let i = 0; i < 4; i++) o.cor(0x4f8f3d, 0.9).barra([x + o.s(-0.12, 0.12), 0, z + o.s(-0.1, 0.1)], [x + o.s(-0.2, 0.2), o.s(0.35, 0.6), z], 0.018, 0.006); }
    }, CX, 0, CZ);
    this.agua = new THREE.Mesh(new THREE.CircleGeometry(1, 60).rotateX(-Math.PI / 2).scale(RX + 0.1, 1, RZ + 0.1), new THREE.MeshStandardMaterial({ color: 0x3f9fcb, roughness: 0.18 }));
    this.agua.receiveShadow = true;
    this.poe(this.agua, CX, 0.03, CZ);
    this.poe(this.quadro, 0.52, 0, -1.72);
    this.obra((o) => { o.cor(0x5fa9d8, 0.4).torno([[0, 0], [0.24, 0], [0.32, 0.42], [0.34, 0.44], [0.3, 0.45], [0.22, 0.04], [0, 0.04]], 0, 0, 0, 24).tubo(0.285, 0.27, 0.02, 0, 0.3, 0); }, this.balde.x, 0, this.balde.z);
    const vara = this.obra((o) => { o.cor(0xa8743d, 0.7, 'madeira').barra([0, 0, 0], [0.36, 0.86, 0.82], 0.03, 0.012); });
    vara.position.set(-1.3, 0.48, -1.5);
    this.linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(), v3()]), new THREE.LineBasicMaterial({ color: 0xffffff }));
    this.linha.frustumCulled = false;
    this.g.add(this.linha);
    this.puxaLinha(v3(-0.94, 0.8, -0.62));
    p.fala('j_pesca');
    this.pede();
  }
  vista() { return { alvo: v3(0, 0.35, -0.35), l: 3.6, a: 4.7, de: v3(0, 1.05, 1) }; }
  private puxaLinha(ate: THREE.Vector3): void { const a = this.linha.geometry.attributes.position as THREE.BufferAttribute; a.setXYZ(0, -0.94, 1.34, -0.68); a.setXYZ(1, ate.x, ate.y, ate.z); a.needsUpdate = true; }
  private pede(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    let [r, c] = [0, ''];
    do {
      if (n === 0) { r = inteiro(1, f < 4 ? 5 : 10); c = String(r); }
      else {
        const teto = n === 1 ? Math.min(10, 5 + Math.floor(f / 2)) : Math.min(20, 10 + f);
        const menos = n === 2 ? Math.random() < 0.45 : f > 5 && Math.random() < 0.3;
        if (menos) { const a = inteiro(3, teto), b = inteiro(1, a - 1); r = a - b; c = `${a} − ${b}`; } else { r = inteiro(2, teto); const a = inteiro(1, r - 1); c = `${a} + ${r - a}`; }
      }
    } while (c === this.ultima);
    this.ultima = c;
    this.resposta = r;
    this.quadro.userData.escreve(c);
    this.pula(this.quadro, 0.12);
    if (n === 0) this.p.fala(`num${r}`);
    const quer = Math.min(8, 4 + n + Math.floor(f / 4));
    // sempre um certo; os outros números ficam perto dele, para a criança pensar
    if (!this.peixes.some((q) => q.n === r && !q.fora)) { const velho = this.peixes.filter((q) => !q.fora); if (velho.length >= quer) this.numera(um(velho), r); else this.nasce(r); }
    while (this.peixes.filter((q) => !q.fora).length < quer) this.nasce(this.outro());
  }
  private outro(): number { const tem = new Set(this.peixes.map((q) => q.n)); const max = this.nivel === 2 ? 20 : this.nivel === 0 && this.p.fase < 4 ? 5 : 10; const l = mistura(Array.from({ length: max }, (_, i) => i + 1)).filter((q) => q !== this.resposta && !tem.has(q)); return l.sort((a, b) => Math.abs(a - this.resposta) - Math.abs(b - this.resposta))[Math.min(l.length - 1, inteiro(0, 3))] ?? inteiro(1, max); }
  private numera(q: Peixe, n: number): void { q.n = n; ((q.o.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial).map = escrito(String(n), '#4a2a18', '', 128, 128, 88); }
  private nasce(n: number): void {
    const o = new THREE.Group();
    const corpo = this.moldes[this.peixes.length % 6 === 0 ? inteiro(0, 5) : inteiro(0, 5)].clone();
    corpo.scale.setScalar(1.12);
    const chapa = new THREE.Mesh(new THREE.CircleGeometry(0.2, 26), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true }));
    chapa.position.y = 0.33; chapa.rotation.x = -0.82; chapa.renderOrder = 3;
    const roda = new THREE.Mesh(new THREE.CircleGeometry(0.225, 26), new THREE.MeshBasicMaterial({ color: 0xfff3d8, toneMapped: false }));
    roda.position.set(0, 0.32, -0.008); roda.rotation.x = -0.82;
    o.add(corpo, chapa, roda);
    const q: Peixe = { o, corpo, n, a: Math.random() * 6.28, r: sorteio(0.25, 0.8), v: sorteio(0.22, 0.4) * (Math.random() < 0.5 ? -1 : 1) * [0.8, 1, 1.25][this.nivel], f: Math.random() * 6, fora: false };
    this.numera(q, n);
    this.g.add(o);
    this.cresce(o, 0, 0.4);
    this.peixes.push(q);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.peixes.filter((x) => !x.fora), (x) => x.o.position.clone().add(v3(0, 0.2, 0)), 56);
    if (!q) { this.m.som.fx('agua1', 0.25, 1.2); return; }
    if (q.n !== this.resposta) { this.errou(); q.v *= -1; this.m.som.fx('agua2', 0.3, 1.2); return; }
    q.fora = true;
    this.preso = 1.15;
    this.alcance = 1;
    const de = q.o.position.clone();
    this.m.som.fx('agua3', 0.5, 1.1);
    this.anima(0.22, (k) => this.puxaLinha(v3(-0.94, 0.8, -0.62).lerp(de, k)), () => {
      for (let i = 0; i < 8; i++) this.m.solta('agua', de.clone(), 0.06, v3(sorteio(-0.8, 0.8), sorteio(1, 2), sorteio(-0.5, 0.5)), 0.5, 5);
      this.acertou(de.clone().add(v3(0, 0.4, 0)));
      this.anima(0.62, (k) => { const e = macio(k); q.o.position.lerpVectors(de, v3(this.balde.x, 0.3, this.balde.z), e); q.o.position.y += Math.sin(k * Math.PI) * 1.1; q.corpo.rotation.x = -1.2 * Math.sin(k * Math.PI); q.o.scale.setScalar(1 - 0.45 * e); this.puxaLinha(k < 0.75 ? q.o.position : v3(-0.94, 0.8, -0.62)); }, () => { this.m.som.fx('plof', 0.4, 1.2); q.o.removeFromParent(); this.peixes.splice(this.peixes.indexOf(q), 1); this.enche(); if (!this.acabando) this.pede(); });
    });
  };
  private enche(): void { const i = this.noBalde++; if (i > 6) return; const o = this.poe(coisa('peixinho', 0.3), this.balde.x + Math.cos(i * 2.4) * 0.13, 0.32 + i * 0.012, this.balde.z + Math.sin(i * 2.4) * 0.13); o.rotation.set(0.4 * Math.sin(i), i * 1.7, 1.2); }
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 2.4);
    this.agua.material.color.setHSL(0.55, 0.56, 0.52 + Math.sin(this.t * 1.4) * 0.012);
    for (const q of this.peixes) {
      if (q.fora) continue;
      q.a += q.v * dt;
      const r = q.r + Math.sin(this.t * 0.5 + q.f) * 0.09;
      const [x, z] = [CX + Math.cos(q.a) * RX * r, CZ + Math.sin(q.a) * RZ * r];
      const [dx, dz] = [x - q.o.position.x, z - q.o.position.z];
      if (Math.hypot(dx, dz) > 1e-4) q.corpo.rotation.y = Math.atan2(dx, dz) + Math.sin(this.t * 7 + q.f) * 0.13;
      q.o.position.set(x, 0.07 + Math.sin(this.t * 2 + q.f) * 0.015, z);
    }
    // um peixe não fica em cima do outro
    for (const a of this.peixes) for (const b of this.peixes) if (a !== b && !a.fora && !b.fora) { const e = a.o.position.distanceTo(b.o.position); if (e < 0.6) { a.r = Math.min(0.84, Math.max(0.16, a.r + (a.r >= b.r ? 1 : -1) * dt * 0.5)); a.a += Math.sign(a.a - b.a) * dt * 0.35; } }
    this.p.olhar.set(0.2, -0.5);
  }
  gesto() { const q = this.peixes.find((x) => !x.fora && x.n === this.resposta); return q ? { de: q.o.position.clone().add(v3(0, 0.2, 0)) } : null; }
}
export const pesca: Jogo = { id: 'pesca', tipo: 'numeros', abre: 2, nome: 'Pescaria dos números', foco: 45, icone: 'j_pesca', cria: (p) => new Pesca(p), objeto: () => coisa('peixinho', 1) };
