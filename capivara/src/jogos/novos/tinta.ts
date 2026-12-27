/** Mistura de tintas: junte as cores para fazer a que está no quadro. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, mesona, mistura, v3 } from './base';

/** As tintas dos potes e o que dá quando se misturam (na ordem r a m b p = vermelho, azul, amarelo, branco, preto). */
const TINTA: Record<string, number> = { r: 0xe0392f, a: 0x2f6fd0, m: 0xf7cf2d, b: 0xfdfbf4, p: 0x3a3433 };
const MISTURAS: { de: string; cor: number; nome: string; n: number }[] = [
  { de: 'mr', cor: 0xf28a2c, nome: 'Laranja', n: 0 }, { de: 'am', cor: 0x54ab45, nome: 'Verde', n: 0 }, { de: 'ar', cor: 0x7d4bb8, nome: 'Roxo', n: 0 },
  { de: 'br', cor: 0xf59ab0, nome: 'Rosa', n: 1 }, { de: 'ab', cor: 0x8cc4f0, nome: 'Azul-claro', n: 1 }, { de: 'bm', cor: 0xfdeb9c, nome: 'Creme', n: 1 }, { de: 'bp', cor: 0xa7a29d, nome: 'Cinza', n: 1 }, { de: 'pr', cor: 0x7a2320, nome: 'Vinho', n: 1 }, { de: 'ap', cor: 0x1f3a6e, nome: 'Azul-escuro', n: 1 },
  { de: 'mmr', cor: 0xf9ae2b, nome: 'Dourado', n: 2 }, { de: 'mrr', cor: 0xec5f2b, nome: 'Vermelho-fogo', n: 2 }, { de: 'amm', cor: 0xa9cf3e, nome: 'Verde-limão', n: 2 }, { de: 'aam', cor: 0x26897a, nome: 'Verde-mar', n: 2 }, { de: 'arr', cor: 0xa9376f, nome: 'Uva', n: 2 }, { de: 'aar', cor: 0x4a3fae, nome: 'Anil', n: 2 },
  { de: 'abr', cor: 0xc3a2e6, nome: 'Lilás', n: 2 }, { de: 'abm', cor: 0xa6dba0, nome: 'Verde-água', n: 2 }, { de: 'bmr', cor: 0xfbc48f, nome: 'Pêssego', n: 2 }, { de: 'amr', cor: 0x7d5533, nome: 'Marrom', n: 2 }];

const mancha = (): THREE.Shape => { const f = new THREE.Shape(); const n = 9; const p = Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.2832, r = i % 2 ? 0.36 : 0.46 + 0.05 * Math.sin(i * 2.3); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.86); }); f.moveTo(p[0].x, p[0].y); f.splineThru([...p.slice(1), p[0]]); return f; };

class Tinta extends Rodada {
  private readonly potes: { t: string; p: THREE.Vector3; o: THREE.Group }[] = [];
  private alvo = MISTURAS[0];
  private dentro = '';
  private readonly tela: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly tigela: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly letra = etiqueta(' ', 1.36, 0.27);
  private saco: typeof MISTURAS = [];
  private readonly pinta: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  constructor(p: Palco) {
    super(p, [-1.12, -1.75, 0.45], [[VIZINHOS[(p.fase + 3) % 4], 1.2, -1.9, -0.45, 0.76]], 0.94);
    const { nivel: n, fase: f } = p;
    this.total = [5, 6, 7][n] + Math.floor(f / 4);
    this.tolera = [1, 3];
    p.meta(0, this.total);
    this.obra((o) => {
      mesona(o, 3.5, 2.6, 0.5); o.cor(0xffffff, 0.9).cubo(3.3, 0.012, 2.4, 0, 0.497, 0, 0, 0, 0, 0.005);
      for (const s of [-1, 1]) o.cor(0xa8703c, 0.8, 'madeira').barra([s * 0.42, 0.5, -0.84], [s * 0.1, 2.12, -1.06], 0.035);
      o.cor(0xa8703c, 0.8, 'madeira').cubo(1.1, 0.06, 0.16, 0, 0.72, -0.68, 0, 0, 0, 0.02).cor(0xfffdf6, 0.95).cubo(1.42, 1.16, 0.06, 0, 0.79, -0.76, -0.12, 0, 0, 0.02);
      o.cor(0xffffff, 0.3).torno([[0, 0], [0.3, 0], [0.46, 0.2], [0.5, 0.22], [0.47, 0.25], [0.42, 0.2], [0, 0.12]], 0, 0.5, 0.05, 34);
      for (const [x, z, c, r] of [[-1.35, -0.4, 0xe0392f, 0.09], [1.3, -0.2, 0x2f6fd0, 0.11], [1.15, 0.12, 0xf7cf2d, 0.07], [-1.2, 0.0, 0x54ab45, 0.08]] as const) o.cor(c, 0.4).bola(r, x, 0.505, z, 1.2, 0.08, 1);
    });
    const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 });
    this.tela = new THREE.Mesh(new THREE.ShapeGeometry(mancha(), 10), mat(0xffffff));
    this.tela.rotation.x = -0.12; this.poe(this.tela, 0, 1.47, -0.79 + 0.02); this.tela.position.z = -0.8;
    this.letra.rotation.x = -0.12; this.poe(this.letra, 0, 0.97, -0.715);
    this.tigela = new THREE.Mesh(new THREE.CircleGeometry(0.41, 40).rotateX(-Math.PI / 2), mat(0xf3efe6)); this.poe(this.tigela, 0, 0.68, 0.05);
    this.pinta = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), mat(0xffffff)); this.pinta.visible = false; this.g.add(this.pinta);
    const usa = n === 0 ? (f > 6 ? 'ramb' : 'ram') : 'rambp';
    const moldes = new Map<string, THREE.Group>();
    usa.split('').forEach((t, i) => {
      const o = new Obra();
      o.cor(0xe9edf0, 0.35).torno([[0, 0], [0.24, 0], [0.25, 0.42], [0.235, 0.42], [0.225, 0.05], [0, 0.05]], 0, 0, 0, 28).cor(TINTA[t], 0.4).tubo(0.232, 0.232, 0.03, 0, 0.33, 0, 0, 0, 0, 28).tubo(0.256, 0.251, 0.2, 0, 0.1, 0, 0, 0, 0, 28).bola(0.045, 0.16, 0.36, 0.17, 1, 2.6, 0.6).bola(0.04, -0.08, 0.37, 0.235, 1, 2, 0.6);
      const passo = Math.min(0.9, 3.2 / usa.length);
      const q = v3((i - (usa.length - 1) / 2) * passo, 0.5, 0.92);
      const g = this.poe(o.fecha(), q.x, q.y, q.z);
      g.scale.setScalar(usa.length > 4 ? 0.98 : 1.12);
      moldes.set(t, g);
      this.potes.push({ t, p: q, o: g });
    });
    p.fala('j_tinta');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.12, -0.25), l: 3.55, a: 4.2, de: v3(0, 0.62, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    if (!this.saco.length) this.saco = mistura(MISTURAS.filter((q) => (n === 0 ? (f > 6 ? q.n < 2 && !q.de.includes('p') : q.n === 0) : n === 1 ? q.n < 2 : q.n > 0)));
    if (this.saco[this.saco.length - 1] === this.alvo && this.saco.length > 1) this.saco.reverse();
    this.alvo = this.saco.pop()!;
    this.tela.material.color.set(this.alvo.cor);
    this.cresce(this.tela, 0.05, 0.4);
    // o nome da cor aparece no fácil e no médio; no difícil também conta quantos pingos são
    this.letra.userData.muda(n === 2 ? `${this.alvo.nome} · ${this.alvo.de.length}` : this.alvo.nome);
    this.esvazia();
    this.preso = 0.45;
  }
  private esvazia(): void { this.dentro = ''; const c = this.tigela.material.color.clone(); const b = new THREE.Color(0xf3efe6); this.anima(0.25, (k) => this.tigela.material.color.lerpColors(c, b, k)); }
  private cabe(t: string): boolean { const s = this.dentro + t; const alvo = this.alvo.de.split(''); for (const c of s) { const i = alvo.indexOf(c); if (i < 0) return false; alvo.splice(i, 1); } return true; }
  private cor(): number {
    const d = this.dentro.split('').sort().join('');
    const pronta = MISTURAS.find((q) => q.de === d);
    if (pronta) return pronta.cor;
    const c = new THREE.Color(0, 0, 0);
    for (const t of d) c.add(new THREE.Color(TINTA[t]));
    return c.multiplyScalar(1 / d.length).getHex();
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.potes, (x) => x.p.clone().setY(0.75), 62);
    if (!q) return;
    this.alcance = 1;
    if (!this.cabe(q.t)) { this.errou(q.o); if (this.dentro) this.esvazia(); return; }
    this.dentro += q.t;
    const fim = this.dentro.length === this.alvo.de.length;
    this.preso = fim ? 9 : 0.4;
    const pinga = this.pinta;
    pinga.material.color.set(TINTA[q.t]);
    pinga.visible = true;
    pinga.position.copy(q.p).setY(0.9);
    this.pula(q.o, 0.12, 0.3);
    this.m.som.fx('gloc', 0.35, 1 + this.dentro.length * 0.12);
    this.leva(pinga, v3(0, 0.7, 0.05), 0.32, 0.45, () => {
      pinga.visible = false;
      this.m.som.fx('plof', 0.3, 1.4);
      const a = this.tigela.material.color.clone(), b = new THREE.Color(this.cor());
      this.anima(fim ? 0.55 : 0.3, (k) => { this.tigela.material.color.lerpColors(a, b, k); this.tigela.rotation.y = k * 6; });
      if (!fim) return;
      this.m.som.fx('pincel', 0.35, 1.1);
      this.depois(0.55, () => {
        this.acertou(v3(0, 1.75, -0.6), 15);
        for (let i = 0; i < 8; i++) this.m.solta('brilho', v3(0, 0.8, 0.05), 0.07, v3((i - 3.5) * 0.25, 1.4, 0.2), 0.7, 2.4);
        this.pula(this.tela, 0.12, 0.5);
        if (!this.acabando) this.depois(1.0, () => { this.preso = 0; this.nova(); });
      });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.45, -0.3); }
  gesto() { const q = this.potes.find((x) => this.cabe(x.t)); return q ? { de: q.p.clone().setY(0.75) } : null; }
}
export const tinta: Jogo = { id: 'tinta', tipo: 'faz', abre: 3, nome: 'Mistura de tintas', foco: 38, icone: 'j_tinta', cria: (p) => new Tinta(p), objeto: () => { const o = new Obra(); const f = new THREE.Shape(); f.absellipse(0, 0, 0.6, 0.46, 0, 6.2832); const h = new THREE.Path(); h.absellipse(0.3, -0.2, 0.1, 0.08, 0, 6.2832); f.holes.push(h); o.cor(0xd9a566, 0.7, 'madeira').forma(f, 0.08, 0, 0.5, 0, 0, 0, 0, 1, 0.025, 28); [[-0.38, 0.55, 'r'], [-0.18, 0.76, 'm'], [0.12, 0.8, 'a'], [0.38, 0.66, 'b']].forEach(([x, y, t]) => o.cor(t === 'b' ? 0x54ab45 : TINTA[t as string], 0.35).bola(0.115, x as number, y as number, 0.07, 1, 1, 0.45)); o.cor(0xa8703c, 0.7).barra([-0.42, 0.06, 0.12], [0.24, 0.62, 0.16], 0.03).cor(0xc9d0d6, 0.3).barra([0.24, 0.62, 0.16], [0.32, 0.69, 0.165], 0.04).cor(0xe0392f, 0.5).bola(0.06, 0.39, 0.75, 0.17, 1.5, 0.8, 0.8, 0, 0, 0.7); return o.fecha(); } };
