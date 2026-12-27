/** Os bichinhos da poeira: a criança acha os pares espalhados pelo quarto, e eles trocam as coisas de lugar para brincar. */
import * as THREE from 'three';
import { v3 } from '../palco';
import { saco } from '../variar';
import { DO, Visita } from './base';
import { GAVETA, parzinho, poeirinha, quartinho, type Fofo, type Pinta, type Tipo } from './miudos';

const CORES = [0xe0705f, 0x5f9fcf, 0xf0bd4a, 0x74b06c, 0xa680c2, 0xef9cb4], CLARAS = [0xfff1dc, 0xfde08a, 0xffffff, 0xd9efc8, 0xf3d9f5, 0xfff6e8], PINTAS: Pinta[] = ['lisa', 'listra', 'bola', 'coracao', 'estrela'];
/** Quanto as coisas deitam para trás no tapete. */
const TOMBA = 0.85;
interface Item { o: THREE.Object3D; par: number; casa: THREE.Vector3; foi: boolean; vai: boolean }
const mistura = <T>(l: T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export class JogoPoeira extends Visita {
  itens: Item[] = []; escolhido: Item | null = null; pares = 0; feitos = 0;
  readonly tipo: Tipo = saco('cu_pares', ['meia', 'luva', 'chinelo'] as const);
  private fofos: (Fofo & { casa: THREE.Vector3; fase: number })[] = [];
  private folga = 9;
  protected async joga(): Promise<void> {
    const { p, c, idade } = this;
    c.poe(quartinho(), 0, 0, 0);
    await p.entra('capi', -0.78, -0.55, 0.25);
    p.camera(0, 0.36, 0.95, 2.86, 3.8, 0, 0.6);
    this.monta();
    for (let i = 0; i < 3; i++) { const f = poeirinha(i), casa = [v3(-0.04, 0.05, -0.66), v3(0.36, 0.05, -0.16), v3(1.14, 0.05, -0.2)][i]; c.poe(f.g, casa.x, casa.y, casa.z, [1.0, 0.8, 0.9][i], [0.2, -0.1, -0.3][i]); c.brota(f.g); this.fofos.push({ ...f, casa, fase: i * 1.9 }); }
    c.quadro = (dt) => this.quadro(dt);
    p.certo = () => { if (this.presa) return null; const a = this.escolhido ?? this.itens.find((x) => !x.foi && !x.vai), b = this.escolhido && this.itens.find((x) => x !== a && x.par === a!.par && !x.foi); const q = b || a; return q ? { de: q.o.position.clone().add(v3(0, 0.12, 0)) } : null; };
    p.aoPegar = (d) => { if (!this.presa) this.toca(d.x, d.y); };
    await p.diz('capi', 'cu_p_oi');
    this.agora = 'pares'; this.presa = false; this.diz(`cu_p_${this.tipo}`, 0); p.dica('Toque nos dois iguais');
    if (idade) p.dica('Iguais na cor e no desenho');
    await p.ate(() => this.feitos >= this.pares && !this.presa);
    this.presa = true;
    // sem bagunça para brincar, eles vão morar lá fora
    void Promise.all(this.fofos.map(async (f, i) => { await p.espera(0.4 + i * 0.25); const de = f.g.position.clone(); await c.anima(1.3, (k) => { f.g.position.set(de.x + (2.6 - de.x) * k, 0.05 + (de.y - 0.05) * Math.max(0, 1 - k * 4) + Math.abs(Math.sin(k * Math.PI * 4)) * 0.3, de.z + (0.9 - de.z) * k); f.g.rotation.y = 1.2; }); f.g.visible = false; })).catch(() => 0);
    await this.acaba('cu_p_fim');
  }
  private monta(): void {
    const { c, idade } = this; this.pares = [3, 4, 6][idade]; const cores = mistura([0, 1, 2, 3, 4, 5]), pintas = mistura([...PINTAS]);
    // os menores acham pela cor; os maiores precisam olhar a cor e o desenho
    const quais: [number, Pinta][] = idade === 0 ? cores.slice(0, 3).map((q, i) => [q, pintas[i]]) : idade === 1 ? [0, 1].flatMap((i) => [0, 1].map((j) => [cores[i], pintas[j]] as [number, Pinta])) : [0, 1, 2].flatMap((i) => [0, 1].map((j) => [cores[i], pintas[j]] as [number, Pinta]));
    const n = this.pares * 2, col = n <= 6 ? 3 : 4, filas = Math.ceil(n / col), larg = col === 3 ? 0.8 : 0.64, tam = n > 8 ? 0.92 : n > 6 ? 1.0 : 1.18, alto = 0.05 + 0.29 * tam * Math.cos(TOMBA);
    const casas = mistura(Array.from({ length: n }, (_, i) => v3((i % col - (col - 1) / 2) * larg + (Math.floor(i / col) % 2 ? 0.06 : -0.06), alto, (filas > 2 ? 0.72 : 0.86) + Math.floor(i / col) * (filas > 2 ? 0.86 : 1.16))));
    quais.forEach(([q, d], par) => { for (const l of [0, 1]) { const casa = casas[par * 2 + l], o = c.poe(parzinho(this.tipo, CORES[q], CLARAS[q], d, !!l), casa.x, casa.y, casa.z, tam); o.rotation.x = -TOMBA; c.brota(o); this.itens.push({ o, par, casa, foi: false, vai: false }); } });
  }
  private quadro(dt: number): void {
    const { p } = this;
    for (const f of this.fofos) { const s = Math.sin(p.t * 3.2 + f.fase); f.corpo.scale.set(1 - s * 0.03, 1 + s * 0.045, 1 - s * 0.03); f.corpo.rotation.z = Math.sin(p.t * 1.7 + f.fase) * 0.07; }
    for (const q of this.itens) if (!q.foi && !q.vai) { const sobe = q === this.escolhido ? 0.24 : 0; q.o.position.y += (q.casa.y + sobe + Math.sin(p.t * 5) * (sobe ? 0.02 : 0) - q.o.position.y) * Math.min(1, dt * 12); q.o.rotation.z = q === this.escolhido ? Math.sin(p.t * 7) * 0.1 : q.o.rotation.z * 0.85; }
    // de vez em quando eles trocam duas coisas de lugar
    if (this.idade && this.agora === 'pares' && !this.presa && !this.escolhido && (this.folga -= dt) <= 0) { this.folga = 11; void this.travessura().catch(() => 0); }
  }
  private async travessura(): Promise<void> {
    const { c } = this, l = mistura(this.itens.filter((q) => !q.foi && !q.vai)); const [a, b] = l; if (!b || a.par === b.par) return;
    a.vai = b.vai = true; const pa = a.casa, pb = b.casa; a.casa = pb; b.casa = pa; c.som.fx('cuic2', 0.16, 1.9); const f = this.fofos[Math.floor(Math.random() * 2)], y = f.casa.y; void c.anima(0.6, (k) => { f.g.position.y = y + Math.sin(k * Math.PI) * 0.35; }).catch(() => 0);
    await Promise.all([c.leva(a.o, pb, 0.7, 0.55), c.leva(b.o, pa, 0.7, 0.3)]); a.vai = b.vai = false;
  }
  private toca(x: number, y: number): void {
    const { p, c } = this;
    const q = this.itens.filter((k) => !k.foi && !k.vai).map((k) => { const a = p.naTela(k.o.position); return { k, d: Math.hypot(a.x - x, a.y - y) }; }).sort((a, b) => a.d - b.d)[0];
    if (!q || q.d > 44) return;
    const k = q.k, a = this.escolhido;
    if (!a) { this.escolhido = k; c.som.fx('pop1', 0.35, 1.1); return; }
    if (a === k) { this.escolhido = null; c.som.fx('pop2', 0.3, 0.9); return; }
    this.escolhido = null;
    if (a.par !== k.par) { this.erros++; c.som.nao(); this.diz('cu_p_quase', 4); for (const z of [a, k]) { z.vai = true; void c.anima(0.42, (s) => { z.o.rotation.z = Math.sin(s * 22) * 0.2 * (1 - s); }).then(() => { z.vai = false; }).catch(() => 0); } return; }
    this.presa = true; a.foi = k.foi = true;
    void (async () => {
      const meio = a.o.position.clone().lerp(k.o.position, 0.5).add(v3(0, 0.35, 0.1)); c.som.sino(DO[this.feitos]);
      await Promise.all([c.leva(a.o, meio.clone().add(v3(-0.1, 0, 0)), 0.3, 0.1), c.leva(k.o, meio.clone().add(v3(0.1, 0, 0.03)), 0.3, 0.1)]); this.brilha(meio, 8); c.som.sino(DO[this.feitos + 2]);
      this.feitos++; this.barra(this.feitos / this.pares); if (this.feitos % 2) p.faz('palmas', 'capi');
      if (this.feitos < this.pares) this.presa = false; // já pode procurar o próximo enquanto este vai para a gaveta
      const s = a.o.scale.x; await Promise.all([a, k].map((z, i) => c.leva(z.o, GAVETA.clone().add(v3(i * 0.12 - 0.06, 0, 0)), 0.55, 0.7, s * 0.6))); for (const z of [a, k]) c.tira(z.o); c.som.fx('pano1', 0.3); this.presa = false;
    })().catch(() => 0);
  }
}
