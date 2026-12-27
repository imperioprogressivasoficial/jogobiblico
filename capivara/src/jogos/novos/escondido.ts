/** Caça ao tesouro da bagunça: achar no meio de tudo só o que está na lista. */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, mistura, sorteio, v3 } from './base';
import { coisa, usaveis } from './objetos';

const TUDO = 'bola carrinho urso piao dado estrela coracao flor chave guardachuva sapato chapeu livro lapis sino barco aviao foguete casinha presente vela xicara panela colher escova sabonete relogio tambor violao maca banana laranja uva morango cenoura milho bolinho'.split(' ');
interface Coisinha { id: string; o: THREE.Group; p: THREE.Vector3 }
interface Pedido { id: string; o: THREE.Group; p: THREE.Vector3; achou: boolean }

class Escondido extends Rodada {
  private chao: Coisinha[] = [];
  private lista: Pedido[] = [];
  private readonly quantas: number;
  constructor(p: Palco) {
    super(p, [-0.72, -2.72, 0.15], [[VIZINHOS[(p.fase + 1) % 4], 0.78, -2.72, -0.15, 0.84]], 0.98);
    const { nivel: n, fase: f } = p;
    this.quantas = [3, 4, 4][n];
    this.total = this.quantas * ([3, 3, 4][n] + Math.floor(f / 6));
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => {
      // tapete redondo da bagunça e a prateleira com a lista
      o.cor(0x7a9fd0, 1, 'pano').tubo(1.86, 1.86, 0.03, 0, 0, 0.3, 0, 0, 0, 54).cor(0xf6e7c6, 1, 'pano').tubo(1.68, 1.68, 0.035, 0, 0, 0.3, 0, 0, 0, 54).cor(0x9dbce0, 1, 'pano').tubo(1.52, 1.52, 0.04, 0, 0, 0.3, 0, 0, 0, 54);
      o.cor(0xa8703c, 0.8, 'madeira').cubo(3.0, 0.82, 0.1, 0, 0, -1.92, 0, 0, 0, 0.05).cor(0xfff3d8, 0.9).cubo(2.84, 0.66, 0.03, 0, 0.08, -1.86, 0, 0, 0, 0.012);
    });
    p.fala('j_escondido');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.95, -0.55), l: 3.85, a: 4.9, de: v3(0, 1.0, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    for (const q of this.chao.splice(0)) this.some(q.o);
    for (const q of this.lista.splice(0)) this.some(q.o);
    const quantos = [10, 15, 20][n] + Math.floor(f / 4);
    const ids = mistura(usaveis(TUDO)).slice(0, quantos);
    // lugares espalhados no tapete, com um pouco de confusão
    const lugares: THREE.Vector3[] = [];
    const cols = n === 0 ? 4 : 5, lins = Math.ceil(quantos / cols), larg = 2.75, alt = 2.45;
    for (let i = 0; i < quantos; i++) { const l = Math.floor(i / cols), na = Math.min(cols, quantos - l * cols), z = (l - (lins - 1) / 2) * (alt / lins), aperta = Math.sqrt(Math.max(0.35, 1 - (z / 1.75) ** 2)); lugares.push(v3((((i % cols) - (na - 1) / 2) * larg * aperta) / cols * 1.05 + sorteio(-0.07, 0.07), 0.045, 0.32 + z + sorteio(-0.07, 0.07))); }
    const onde = mistura(lugares), tam = n === 0 ? 0.56 : n === 1 ? 0.5 : 0.46;
    ids.forEach((id, i) => { const o = this.poe(coisa(id, tam), onde[i].x, onde[i].y, onde[i].z); o.rotation.set(n ? sorteio(-0.25, 0.1) : 0, sorteio(-0.8, 0.8) * (n ? 1.2 : 0.5), n ? sorteio(-0.5, 0.5) : 0); this.cresce(o, 0.05 + i * 0.02, 0.35); this.chao.push({ id, o, p: onde[i] }); });
    const k = Math.min(this.quantas, this.total - this.feito);
    mistura(ids).slice(0, k).forEach((id, i) => { const p = v3((i - (k - 1) / 2) * 0.68, 0.14, -1.74); const o = this.poe(coisa(id, 0.5), p.x, p.y, p.z); this.cresce(o, 0.35 + i * 0.08); this.lista.push({ id, o, p, achou: false }); });
    this.preso = 0.6;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.chao, (x) => x.p.clone().setY(0.22), 44);
    if (!q) return;
    const l = this.lista.find((x) => x.id === q.id && !x.achou);
    if (!l) { this.errou(q.o); return; }
    l.achou = true;
    this.chao.splice(this.chao.indexOf(q), 1);
    this.alcance = 1;
    this.m.som.fx('vupt', 0.2, 1.3);
    this.anima(0.5, (e) => { q.o.scale.setScalar(1 + Math.sin(e * Math.PI) * 0.5 - e * 0.3); q.o.rotation.y += 0.16; });
    this.leva(q.o, l.p.clone().add(v3(0, 0, 0.15)), 0.5, 0.8, () => { this.m.som.fx('mole2', 0.25, 1.4); this.some(q.o, 0, 0.12); this.pula(l.o, 0.18); const c = this.obra((o) => o.cor(0x45a83a, 0.5).barra([-0.09, 0, 0], [-0.02, -0.08, 0], 0.042).barra([-0.02, -0.08, 0], [0.13, 0.11, 0], 0.042), l.p.x + 0.2, l.p.y + 0.4, l.p.z + 0.12); this.cresce(c); this.lista.push({ id: '', o: c, p: l.p, achou: true }); });
    this.acertou(q.p.clone().setY(0.7));
    if (this.acabando || this.lista.some((x) => !x.achou)) return;
    this.preso = 9;
    this.depois(1.3, () => { this.preso = 0; this.nova(); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.35, -0.5); }
  gesto() { const l = this.lista.find((x) => !x.achou), q = l && this.chao.find((x) => x.id === l.id); return q ? { de: q.p.clone().setY(0.22) } : null; }
}
export const escondido: Jogo = { id: 'escondido', tipo: 'pensar', abre: 7, nome: 'Ache na bagunça', foco: 45, icone: 'j_escondido', cria: (p) => new Escondido(p), objeto: () => { const g = new THREE.Group(); ([['urso', -0.35, 0, 0.62], ['bola', 0.32, 0.15, 0.42], ['foguete', 0.12, -0.25, 0.7], ['dado', -0.05, 0.38, 0.3], ['flor', 0.55, -0.15, 0.55]] as [string, number, number, number][]).forEach(([id, x, z, t]) => { const o = coisa(id, t); o.position.set(x, 0, z); g.add(o); }); return g; } };
