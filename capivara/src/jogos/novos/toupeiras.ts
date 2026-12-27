/** Toupeirinhas com fome: elas aparecem nos buracos da horta e a criança dá uma cenoura para cada uma. Quem está de touca está dormindo. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { chao } from '../terreiro';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, macio, mola, sorteio, um, v3 } from './base';
import { coisa } from './objetos';

export function toupeira(dorme: boolean): THREE.Group {
  const o = new Obra();
  o.cor(0x7b6256, 0.95, 'pano').capsula(0.27, 0.42, 0, 0.42, 0).bola(0.1, -0.27, 0.34, 0.14, 0.8, 1.2, 0.8).bola(0.1, 0.27, 0.34, 0.14, 0.8, 1.2, 0.8);
  o.cor(0xd9b8a0, 0.9, 'pano').bola(0.21, 0, 0.56, 0.12, 1, 0.75, 0.8);
  o.cor(0xf2a0a2, 0.5).bola(0.075, 0, 0.66, 0.29, 1.15, 0.85, 0.8);
  for (const s of [-1, 1]) for (const d of [-0.05, 0, 0.05]) o.cor(0xf2b6a8, 0.6).bola(0.028, s * 0.28 + d, 0.27, 0.22, 0.8, 0.8, 1.4);
  if (dorme) {
    o.cor(0x3a2d29, 0.6); for (const s of [-1, 1]) o.aro(0.05, 0.012, s * 0.11, 0.76, 0.235, -0.2, 0, Math.PI, Math.PI);
    o.cor(0x5d8fc9, 0.9, 'pano').torno([[0.27, 0], [0.24, 0.13], [0.13, 0.27], [0, 0.34]], 0, 0.82, -0.02, 20).fio([[0, 1.14, 0], [0.16, 1.2, 0.02], [0.27, 1.06, 0.06]], 0.05, 10);
    o.cor(0xfff8ea, 1, 'pano').aro(0.26, 0.05, 0, 0.83, -0.02, Math.PI / 2).bola(0.075, 0.29, 1.0, 0.07);
  } else {
    for (const s of [-1, 1]) { o.cor(0x2f2523, 0.2).bola(0.047, s * 0.11, 0.78, 0.215, 1, 1.2, 0.7); o.cor(0xffffff, 0.2).bola(0.015, s * 0.11 + 0.014, 0.8, 0.25); }
    o.cor(0x8c3a3a, 0.7).bola(0.095, 0, 0.53, 0.265, 1.05, 0.85, 0.5); o.cor(0xffffff, 0.4).cubo(0.07, 0.05, 0.03, 0, 0.565, 0.305, 0, 0, 0, 0.01);
  }
  return o.fecha();
}
interface Buraco { x: number; z: number; o: THREE.Group; olho: THREE.Group; sono: THREE.Group; e: 'vazio' | 'sobe' | 'fora' | 'come' | 'desce'; t: number; dorme: boolean; dura: number }
const FUNDO = -1.0;

class Toupeiras extends Rodada {
  readonly buracos: Buraco[] = [];
  private proxima = 1.1;
  private readonly cabe: number;
  constructor(p: Palco) {
    super(p, [-0.55, -2.35, 0.15], [[VIZINHOS[(p.fase + 2) % 4], 0.95, -2.4, -0.3, 0.72]], 0.9);
    const { nivel: n, fase: f } = p;
    this.total = [8, 13, 18][n] + f;
    this.cabe = Math.min(4, [1, 2, 3][n] + (f > 5 ? 1 : 0));
    p.meta(0, this.total);
    const terra = new THREE.Mesh(new THREE.CircleGeometry(1, 44).scale(2.0, 2.05, 1), chao(0x9a6b42, 'terra'));
    terra.rotation.x = -Math.PI / 2; terra.receiveShadow = true;
    this.poe(terra, 0, 0.014, 0.1);
    const lugares: [number, number][] = n === 0 && f < 4 ? [[-0.85, -0.75], [0.85, -0.75], [0, 0.15], [-0.85, 1.05], [0.85, 1.05]] : [-0.85, 0.1, 1.05].flatMap((z) => [-1.02, 0, 1.02].map((x): [number, number] => [x, z]));
    const anel = new Obra();
    anel.cor(0x7a4f30, 1, 'pedra');
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.2832; anel.varia(0.08).bola(anel.s(0.085, 0.125), Math.cos(a) * 0.36, 0.015, Math.sin(a) * 0.36, 1.2, 0.72, 1); }
    const molde = anel.fecha();
    // embaixo da terra ninguém a vê: o próprio chão esconde
    const [olho, sono] = [toupeira(false), toupeira(true)];
    for (const [x, z] of lugares) {
      const o = this.poe(new THREE.Group(), x, 0, z);
      const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.34, 26), new THREE.MeshBasicMaterial({ color: 0x3d2717 }));
      fundo.rotation.x = -Math.PI / 2; fundo.position.y = 0.022;
      const [a, b] = [olho.clone(), sono.clone()];
      for (const q of [a, b]) { q.position.y = FUNDO; q.visible = false; }
      o.add(fundo, molde.clone(), a, b);
      this.buracos.push({ x, z, o, olho: a, sono: b, e: 'vazio', t: 0, dorme: false, dura: 2 });
    }
    this.obra((o) => { o.cor(0xc99a5a, 1, 'palha').torno([[0, 0], [0.3, 0], [0.38, 0.3], [0.34, 0.3], [0.28, 0.05], [0, 0.05]], 0, 0, 0, 22).aro(0.37, 0.035, 0, 0.3, 0, Math.PI / 2); }, 0.2, 0, -2.0);
    for (let i = 0; i < 5; i++) { const c = this.poe(coisa('cenoura', 0.42), 0.2 + Math.cos(i * 1.3) * 0.14, 0.2, -2.0 + Math.sin(i * 1.3) * 0.12); c.rotation.set(0.3 * Math.sin(i), i, 0.4 * Math.cos(i)); }
    p.fala('j_toca');
  }
  vista() { return { alvo: v3(0, 0.45, -0.55), l: 3.5, a: 4.6, de: v3(0, 0.95, 1) }; }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const b = this.perto(d, this.buracos.filter((q) => q.e === 'sobe' || q.e === 'fora'), (q) => v3(q.x, 0.5, q.z), 60);
    if (!b) return;
    if (b.dorme) { b.e = 'desce'; b.t = 0; this.erros++; this.seguidos = 0; this.m.som.fx('mole2', 0.3, 1.2); this.p.fala('j_toca2'); return; }
    b.e = 'come'; b.t = 0;
    this.alcance = 1;
    const c = this.poe(coisa('cenoura', 0.5), 0.0, 0.9, -1.9);
    this.m.som.fx('vupt', 0.3, 1.3);
    this.anima(0.34, (k) => { c.position.lerpVectors(v3(0, 0.9, -1.9), v3(b.x, 0.5, b.z + 0.3), k); c.position.y += Math.sin(k * Math.PI) * 0.7; c.rotation.set(k * 5, 0.4, k * 3); }, () => {
      c.rotation.set(0.2, 0, 1.2); this.m.som.fx('croc1', 0.5, 1.2); this.acertou(v3(b.x, 0.95, b.z));
      this.anima(0.75, (k) => { c.position.y = 0.5 + Math.abs(Math.sin(k * 12)) * 0.03; c.scale.setScalar(Math.max(0.001, 1 - k)); if (Math.random() < 0.3) this.m.solta('migalha', c.position.clone(), 0.04, v3(sorteio(-0.5, 0.5), 0.8, 0.3), 0.4, 4); }, () => { c.removeFromParent(); this.m.solta('coracao', v3(b.x, 1, b.z), 0.12, v3(0, 0.8, 0), 0.9, -0.2); });
    });
  };
  protected roda(dt: number): void {
    this.alcance *= Math.exp(-dt * 4);
    const { nivel: n } = this;
    const fora = this.buracos.filter((b) => b.e !== 'vazio');
    if ((this.proxima -= dt) <= 0 && fora.length < this.cabe && !this.acabando) {
      const b = um(this.buracos.filter((q) => q.e === 'vazio' && !fora.some((w) => w === q)));
      b.dorme = Math.random() < [0.16, 0.26, 0.34][n] && fora.some((w) => !w.dorme || n > 0) && this.feito > 1;
      b.e = 'sobe'; b.t = 0; b.dura = [3.2, 2.1, 1.55][n] - this.p.fase * 0.035;
      b.olho.visible = !b.dorme; b.sono.visible = b.dorme;
      this.m.som.fx(um(['mato1', 'mato2']), 0.22, 1.4);
      this.proxima = [0.7, 0.5, 0.34][n];
    }
    for (const b of this.buracos) {
      if (b.e === 'vazio') continue;
      b.t += dt;
      const o = b.dorme ? b.sono : b.olho;
      if (b.e === 'sobe') { o.position.y = FUNDO + (0.98) * mola(Math.min(1, b.t / 0.4)); if (b.t > 0.4) { b.e = 'fora'; b.t = 0; } }
      else if (b.e === 'fora') { o.position.y = -0.02 + Math.sin(this.t * 5 + b.x) * 0.02; o.rotation.y = Math.sin(this.t * 2.4 + b.z) * (b.dorme ? 0.05 : 0.25); if (b.t > b.dura) { b.e = 'desce'; b.t = 0; } }
      else if (b.e === 'come') { o.rotation.y *= 0.8; o.position.y = -0.02 + (b.t > 0.36 ? Math.abs(Math.sin(b.t * 13)) * 0.045 : 0); if (b.t > 1.25) { b.e = 'desce'; b.t = 0; } }
      else { o.position.y = FUNDO * macio(Math.min(1, b.t / 0.3)); if (b.t > 0.3) { b.e = 'vazio'; o.visible = false; } }
    }
    const alvo = fora.find((b) => !b.dorme);
    this.p.olhar.set(alvo ? alvo.x * 0.6 : 0, -0.5);
  }
  gesto() { const b = this.buracos.find((q) => q.e === 'fora' && !q.dorme); return b ? { de: v3(b.x, 0.5, b.z) } : null; }
}
export const toupeiras: Jogo = { id: 'toupeiras', tipo: 'agilidade', abre: 2, nome: 'Toupeirinhas com fome', foco: 45, icone: 'j_toupeiras', cria: (p) => new Toupeiras(p), objeto: () => { const g = new THREE.Group(); g.add(toupeira(false)); return g; } };
