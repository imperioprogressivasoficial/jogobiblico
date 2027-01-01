/** O que os joguinhos do Príncipe têm em comum: ele no lugar, o latido, a bolinha na boca e a volta para casa no fim. Ele nunca fala: quem explica é ela. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import { Ator } from '../../jogos/ator';
import { Rodada, macio, v3, type Quem } from '../../jogos/novos/base';
import type { Jogo, Mesa, Palco, Partida } from '../../jogos/nucleo';
import { buscaPrincipe, comoBicho, type LuluAtor } from '../ator';
import { late, type Latindo } from '../late';
import type { Gesto, Jeito, Lulu } from '../lulu';

let dele: LuluAtor | null = null;
/** Ele chega da internet uma vez só; o pelo fica no médio, para o jogo correr liso. */
export const prepara = async (m: Mesa): Promise<void> => { dele = await buscaPrincipe(Math.min(9, m.pelo?.() ?? 5), !!m.e.principe?.coroa); };
/** Uma linha da lista: a figura é a própria foto do jogo, para não pesar na abertura. */
export const jogoDele = (id: string, nome: string, abre: number, cria: (p: Palco) => Partida, foco = 50): Jogo => ({ id: `pr_${id}`, tipo: 'principe', dele: true, abre, nome, foco, icone: `./jogos/pr_${id}.webp`, prepara, cria });

/** Quanto tempo depois do toque o pulo dele fica lá no alto, e quanto ele sobe (no tamanho 1). */
export const AUGE = 0.43;
export abstract class RodadaDele extends Rodada {
  readonly dog: Ator;
  readonly lulu: Lulu;
  private readonly a: LuluAtor;
  private mudo = 0;
  /** O que ele leva na boca. */
  carrega: THREE.Object3D | null = null;
  constructor(p: Palco, ela: [number, number, number], dog: [x: number, z: number, angulo: number], tam = 0.6, amigos: [Quem, number, number, number, number?][] = [], tamEla = 0.86) {
    super(p, ela, amigos, tamEla);
    const a = (this.a = dele!);
    this.g.add(a.raiz);
    a.raiz.visible = true; a.humor = 'feliz'; a.careta = ''; a.ajusta();
    this.lulu = a.lulu;
    this.lulu.jeito = 'pe'; this.lulu.boca = 'auto'; this.lulu.abana = null; this.lulu.olhar.set(0, 0); this.lulu.extra.set(0, 0, 0); this.lulu.baixa = 0;
    this.dog = new Ator(comoBicho(a), tam).poe(...dog);
  }
  /** Um latido, com o "Au!" subindo de onde ele está. Não late em cima do último. */
  late(h: Latindo, mostra = true, quieto = true): void {
    if (this.mudo > 0) return;
    const { t, seg } = late(this.m.som, this.lulu, h, 0.8, quieto);
    this.mudo = seg * 0.8;
    if (mostra) this.p.letreiro(t.split(/[!…]/)[0].trim() + '!', this.cabeca(), '#fff3d8');
  }
  faz(g: Gesto): void { this.lulu.faz(g); }
  /** Abaixa o focinho até o chão e levanta macio (para pegar, cheirar ou cavar). */
  focinho(seg = 0.4): void { this.lulu.comendo = seg; }
  /** Uma volta inteira no lugar, com três pulinhos. */
  gira(dur = 1.1): void {
    const de = this.dog.angulo;
    this.anima(dur, (k) => { this.dog.angulo = de + macio(k) * Math.PI * 2; this.dog.chao = Math.abs(Math.sin(k * Math.PI * 3)) * 0.07; }, () => { this.dog.angulo = de; this.dog.chao = 0; });
  }
  set jeito(j: Jeito) { this.lulu.jeito = j; }
  cabeca(): THREE.Vector3 { return this.lulu.topo.getWorldPosition(v3()).add(v3(0, 0.32 * this.dog.c.raiz.scale.y, 0)); }
  boca(): THREE.Vector3 { return this.g.worldToLocal(this.lulu.topo.localToWorld(v3(0, -0.3, 0.4))); }
  /** Vira para um ponto do chão. */
  viraPara(x: number, z: number): void { this.dog.angulo = Math.atan2(x - this.dog.p.x, z - this.dog.p.z); }
  passo(dt: number): number {
    this.mudo -= dt;
    const q = super.passo(dt);
    this.dog.passo(dt);
    if (this.carrega) { this.a.raiz.updateMatrixWorld(true); this.carrega.position.copy(this.boca()); }
    return q;
  }
  acaba(): void {
    super.acaba();
    this.dog.larga(); this.carrega = null;
    this.a.raiz.removeFromParent();
    this.a.raiz.position.set(0, 0, 0); this.a.raiz.rotation.set(0, 0, 0);
    this.lulu.jeito = 'pe'; this.lulu.boca = 'auto'; this.lulu.abana = null; this.lulu.olhar.set(0, 0); this.lulu.extra.set(0, 0, 0); this.lulu.baixa = 0;
  }
}
/** Uma luz deitada no chão (círculo cheio e borda), que dá para mover e pintar. */
export function marca(cor: number, r = 1): THREE.Group {
  const g = new THREE.Group(), m = (o: number) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: o, depthWrite: false, toneMapped: false });
  const meio = new THREE.Mesh(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2), m(0.26)), borda = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 40).rotateX(-Math.PI / 2), m(0.95));
  meio.position.y = 0.02; borda.position.y = 0.026; g.add(meio, borda);
  return g;
}
/** Uma poça de três redondos, com a terra molhada em volta e dois brilhos. */
export function poca(r: number): THREE.Group {
  const o = new Obra(), rodas = [[0, 0, 0.8], [0.34, 0.12, 0.58], [-0.36, -0.1, 0.56]];
  o.cor(0x9a7448, 1); for (const [x, z, k] of rodas) o.tubo(r * (k + 0.1), r * (k + 0.1), 0.01, x * r, 0.002, z * r, 0, 0, 0, 30);
  o.cor(0x86bfdd, 0.15, 'liso'); for (const [x, z, k] of rodas) o.tubo(r * k, r * k, 0.014, x * r, 0.003, z * r, 0, 0, 0, 30);
  o.cor(0xeaf6fc, 0.3).bola(r * 0.16, -r * 0.3, 0.017, -r * 0.3, 1.5, 0.02, 0.5).bola(r * 0.08, r * 0.42, 0.017, -r * 0.1, 1.5, 0.02, 0.5);
  return o.fecha();
}
/** Um canteirinho redondo: terra, pedrinhas em volta e flores de duas cores. */
export function canteiro(r: number, cores = [0xf08aa8, 0xffe27a]): THREE.Group {
  const o = new Obra(), n = Math.round(r * 30);
  o.cor(0x7d5233, 1).tubo(r * 0.86, r * 0.92, 0.05, 0, 0, 0, 0, 0, 0, 28);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; o.cor(i % 2 ? 0xd9d2c4 : 0xc2bbae, 0.95).bola(0.06, Math.cos(a) * r * 0.92, 0.03, Math.sin(a) * r * 0.92, 1, 0.8, 1); }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, d = i ? r * (0.28 + (i % 3) * 0.17) : 0, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.17 + (i % 3) * 0.035;
    o.cor(0x5aa648, 0.9).tubo(0.009, 0.012, y, x, 0.03, z).bola(0.04, x + 0.03, 0.08, z, 1.4, 0.4, 0.8).cor(cores[i % 2], 0.8);
    for (let p = 0; p < 5; p++) o.bola(0.03, x + Math.cos(p * 1.257) * 0.036, y + 0.03, z + Math.sin(p * 1.257) * 0.036, 1, 0.55, 1);
    o.cor(cores[(i + 1) % 2], 0.7).bola(0.022, x, y + 0.042, z, 1, 0.7, 1);
  }
  return o.fecha();
}
