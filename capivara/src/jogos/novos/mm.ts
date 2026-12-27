/** Letra grande, letra pequena: cada filhote (minúscula) procura a mãe (maiúscula). */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, cubinho, mesona, mistura, v3 } from './base';
import { ALFABETO } from './palavras';

/** Fáceis: a pequena é parecida com a grande; difíceis: mudam muito ou confundem (b, d, p, q). */
const FACEIS = 'CIOPSUVXZ'.split(''), DIFICEIS = 'ABDEGHNQRT'.split('');
interface Par { c: string; mae: THREE.Group; casa: THREE.Vector3; filho: THREE.Group; ninho: THREE.Vector3; junto: boolean }

class MM extends Rodada {
  private pares: Par[] = [];
  private pega: Par | null = null;
  constructor(p: Palco) {
    super(p, [-0.95, -1.8, 0.35], [[VIZINHOS[(p.fase + 2) % 4], 1.05, -1.85, -0.35, 0.78]], 0.96);
    const { nivel: n, fase: f } = p;
    this.total = ([3, 4, 5][n]) * ([3, 3, 3][n] + Math.floor(f / 5));
    this.tolera = [2, 6];
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.6, 2.9, 0.5); o.cor(0xcf9f5f, 1, 'palha').cubo(3.35, 0.05, 0.86, 0, 0.49, -0.6, 0, 0, 0, 0.02).cor(0xfff3d8, 0.9, 'pano').cubo(3.35, 0.025, 0.86, 0, 0.49, 0.72, 0, 0, 0, 0.01); });
    p.fala('j_mm');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.3, -0.2), l: 3.65, a: 4.3, de: v3(0, 0.8, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase, k = [3, 4, 5][n];
    for (const q of this.pares.splice(0)) { this.some(q.mae); this.some(q.filho); }
    const letras = n === 0 ? mistura(f < 5 ? FACEIS : [...FACEIS, ...mistura(DIFICEIS).slice(0, 4)]) : n === 1 ? mistura(ALFABETO) : [...mistura('BDPQ'.split('')).slice(0, f < 5 ? 2 : 3), ...mistura(ALFABETO.filter((c) => !'BDPQ'.includes(c)))].slice(0, k);
    const l = mistura(letras.slice(0, k)), passo = 3.3 / k, ordem = mistura(l.map((_, i) => i)), tam = Math.min(0.62, passo * 0.82);
    l.forEach((c, i) => {
      const casa = v3((i - (k - 1) / 2) * passo, 0.54, -0.62), ninho = v3((ordem[i] - (k - 1) / 2) * passo, 0.515, 0.72);
      const cor = CORES6[(i + this.feito) % 6];
      const mae = this.poe(cubinho(c, cor, tam), casa.x, casa.y, casa.z), filho = this.poe(cubinho(c.toLowerCase(), n === 0 && f < 3 ? cor : 0xb58a5a, tam * 0.92, '#ffffff'), ninho.x, ninho.y, ninho.z);
      mae.rotation.x = -0.22; filho.rotation.x = -0.3;
      this.cresce(mae, i * 0.07); this.cresce(filho, 0.3 + ordem[i] * 0.07);
      this.pares.push({ c, mae, casa, filho, ninho, junto: false });
    });
    this.preso = 0.7;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo === 'desce') { this.pega = this.perto(d, this.pares.filter((q) => !q.junto), (q) => q.ninho.clone().setY(0.72), 56); if (this.pega) { this.m.som.fx('toc', 0.25, 1.3); this.alcance = 0.5; } return; }
    const q = this.pega;
    if (!q) return;
    if (tipo === 'anda') { const e = this.junto(d, q.ninho.clone().setY(0.95)); q.filho.position.set(e.x, Math.max(0.5, e.y - 0.05), e.z); return; }
    this.pega = null;
    const mae = this.perto(d, this.pares.filter((x) => !x.junto), (x) => x.casa.clone().setY(0.85), 62);
    if (mae !== q) { if (mae) this.errou(mae.mae); this.leva(q.filho, q.ninho, 0.3, 0.2); return; }
    q.junto = true;
    this.alcance = 1;
    this.leva(q.filho, q.casa.clone().add(v3(0, 0, 0.5)), 0.25, 0.15, () => { this.m.som.fx('mole2', 0.25, 1.3); this.pula(q.mae, 0.16); this.pula(q.filho, 0.22); });
    this.m.solta('coracao', q.casa.clone().add(v3(0, 0.8, 0.2)), 0.13, v3(0, 0.7, 0), 1, 0);
    this.acertou(q.casa.clone().add(v3(0, 0.9, 0.2)));
    if (this.acabando || this.pares.some((x) => !x.junto)) return;
    this.preso = 9;
    this.depois(1.1, () => { this.preso = 0; this.nova(); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); for (const q of this.pares) if (!q.junto && q !== this.pega) q.filho.rotation.z = Math.sin(this.t * 2.4 + q.ninho.x * 3) * 0.05; this.p.olhar.set(0.35, -0.4); }
  gesto() { const q = this.pares.find((x) => !x.junto); return q ? { de: q.ninho.clone().setY(0.72), ate: q.casa.clone().setY(0.85) } : null; }
}
export const mm: Jogo = { id: 'mm', tipo: 'letras', abre: 6, nome: 'Letra mãe e filhote', foco: 40, icone: 'j_mm', cria: (p) => new MM(p), objeto: () => { const g = new THREE.Group(); const a = cubinho('B', CORES6[1], 0.62), b = cubinho('b', CORES6[2], 0.42); a.position.x = -0.22; b.position.set(0.4, 0, 0.18); g.add(a, b); return g; } };
