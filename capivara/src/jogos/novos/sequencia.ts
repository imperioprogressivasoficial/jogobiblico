/** O que vem depois?: uma fila que segue uma regra, e a criança escolhe quem continua. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, etiqueta, inteiro, mesona, mistura, um, v3 } from './base';
import { DOCES, FRUTAS, OBJETOS, coisa, usaveis } from './objetos';

const TONS = [0xe2574b, 0x4f8fd4, 0xf4c440, 0x62b356, 0x8d6bc9, 0xf0973c];
/** O que aparece na fila: uma coisinha, um cubo com número ou uma coisinha maior e menor. */
interface Item { chave: string; faz(): THREE.Group }
const cubo = (n: number): Item => ({ chave: `n${n}`, faz: () => { const o = new Obra(); o.cor(TONS[n % 6], 0.5).cubo(0.48, 0.48, 0.48, 0, 0, 0, 0, 0, 0, 0.07); const g = o.fecha(); const e = etiqueta(String(n), 0.4, 0.4, '#ffffff'); e.position.set(0, 0.24, 0.247); g.add(e); return g; } });
const peca = (id: string, tam = 0.52): Item => ({ chave: `${id}${tam}`, faz: () => coisa(id, tam) });
const comuns = () => usaveis([...OBJETOS, ...FRUTAS, ...DOCES]);

class Sequencia extends Rodada {
  private fila: THREE.Group[] = [];
  private escolhas: { chave: string; o: THREE.Group; p: THREE.Vector3 }[] = [];
  private certa = '';
  private readonly vazio: THREE.Group;
  private ultima = '';
  constructor(p: Palco) {
    super(p, [0, -1.85, 0], [[VIZINHOS[p.fase % 4], 1.25, -1.75, -0.35, 0.74], [VIZINHOS[(p.fase + 2) % 4], -1.25, -1.75, 0.35, 0.74]], 0.98);
    const { nivel: n, fase: f } = p;
    this.total = [5, 6, 7][n] + Math.floor(f / 3);
    this.tolera = [1, 3];
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.4, 2.5, 0.5); o.cor(0xf6e4bf, 0.9).cubo(3.2, 0.05, 0.78, 0, 0.49, -0.5, 0, 0, 0, 0.02); for (let i = 0; i < 3; i++) o.cor(0xa8703c, 0.8, 'madeira').tubo(0.4, 0.44, 0.08, (i - 1) * 1.0, 0.49, 0.72, 0, 0, 0, 32).cor(0xfff3d8, 0.9).tubo(0.36, 0.36, 0.02, (i - 1) * 1.0, 0.57, 0.72, 0, 0, 0, 32); });
    this.vazio = this.obra((o) => { o.cor(0xfff3d8, 0.6).cubo(0.5, 0.5, 0.5, 0, 0, 0, 0, 0, 0, 0.09); });
    const e = etiqueta('?', 0.42, 0.42, '#8a5a33'); e.position.set(0, 0.25, 0.258); this.vazio.add(e);
    p.fala('j_sequencia');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.72, -0.3), l: 3.45, a: 4.2, de: v3(0, 0.8, 1) }; }
  /** Sorteia a regra conforme a dificuldade. */
  private regra(): { l: Item[]; certa: Item; outras: Item[] } {
    const { nivel: n } = this;
    const f = this.p.fase;
    const q = mistura(comuns()).slice(0, 5).map((id) => peca(id));
    const tipos = n === 0 ? ['ab', 'ab', ...(f > 3 ? ['aab', 'abc'] : []), ...(f > 6 ? ['conta'] : [])] : n === 1 ? ['aab', 'abb', 'abc', 'conta', ...(f > 3 ? ['tam', 'volta'] : []), ...(f > 6 ? ['dois'] : [])] : ['abc', 'abac', 'dois', 'volta', 'tam', ...(f > 3 ? ['cinco', 'tres'] : []), ...(f > 6 ? ['dobro', 'soma'] : [])];
    let t = um(tipos);
    if (tipos.length > 2) while (t === this.ultima) t = um(tipos);
    this.ultima = t;
    const repete = (m: string): { l: Item[]; certa: Item; outras: Item[] } => { const l = Array.from({ length: 6 }, (_, i) => q['abc'.indexOf(m[i % m.length])]); return { l: l.slice(0, 5), certa: l[5], outras: q }; };
    const numeros = (l: number[]): { l: Item[]; certa: Item; outras: Item[] } => { const c = l[l.length - 1]; const v = [...new Set([c + 1, c - 1, c + 2, l[l.length - 2], c + 10])].filter((x) => x > 0 && x !== c); return { l: l.slice(0, -1).map(cubo), certa: cubo(c), outras: mistura(v).map(cubo) }; };
    const conta = (a: number, p: number) => numeros(Array.from({ length: 6 }, (_, i) => a + i * p));
    switch (t) {
      case 'conta': return conta(inteiro(1, n === 0 ? 4 : 12), 1);
      case 'volta': return conta(inteiro(6, 6 + n * 7), -1);
      case 'dois': return conta(inteiro(1, 6), 2);
      case 'tres': return conta(inteiro(1, 5), 3);
      case 'cinco': return conta(um([5, 10]), um([5, 10]));
      case 'dobro': return numeros([1, 2, 4, 8, 16, 32].slice(0, 6));
      case 'soma': return numeros([1, 2, 4, 7, 11, 16]);
      case 'tam': { const id = um(comuns()); const s = [0.24, 0.31, 0.38, 0.45, 0.52, 0.59]; const l = (Math.random() < 0.5 ? s : s.slice().reverse()).map((x) => peca(id, x)); return { l: l.slice(0, 5), certa: l[5], outras: [l[0], l[2], l[3]] }; }
      default: return repete(t === 'abac' ? 'abac' : t);
    }
  }
  private nova(): void {
    for (const o of this.fila.splice(0)) this.some(o);
    for (const e of this.escolhas.splice(0)) this.some(e.o);
    const { l, certa, outras } = this.regra();
    this.certa = certa.chave;
    const x = (i: number) => (i - 2.5) * 0.545;
    l.forEach((q, i) => { const o = this.poe(q.faz(), x(i), 0.54, -0.5); this.fila.push(o); this.cresce(o, 0.12 + i * 0.1, 0.36, 0.94); });
    this.vazio.position.set(x(5), 0.54, -0.5);
    this.vazio.visible = true;
    this.cresce(this.vazio, 0.7, 0.36, 0.94);
    const usa = new Set([certa.chave]);
    const falsas = outras.filter((q) => !usa.has(q.chave) && usa.add(q.chave)).slice(0, 2);
    mistura([certa, ...falsas]).forEach((q, i) => { const p = v3((i - 1) * 1.0, 0.58, 0.72); const o = this.poe(q.faz(), p.x, p.y, p.z); this.cresce(o, 0.85 + i * 0.08); this.escolhas.push({ chave: q.chave, o, p }); });
    this.preso = 1.1;
    for (let i = 0; i < 5; i++) this.depois(0.14 + i * 0.1, () => this.m.som.fx('mole1', 0.16, 1.2 + i * 0.1));
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.escolhas, (x) => x.p.clone().setY(0.8), 66);
    if (!q) return;
    if (q.chave !== this.certa) { this.errou(q.o); return; }
    this.preso = 9;
    this.alcance = 1;
    this.m.som.fx('pop1', 0.3, 1.2);
    this.leva(q.o, v3(this.vazio.position.x, 0.54, -0.5), 0.4, 0.45, () => {
      this.vazio.visible = false;
      this.m.som.fx('toc', 0.4, 1.2);
      this.acertou(v3(this.vazio.position.x - 0.1, 1.25, -0.5));
      // a fila inteira faz a onda, para mostrar que a regra continuou
      [...this.fila, q.o].forEach((o, i) => this.depois(i * 0.07, () => this.pula(o, 0.22, 0.4)));
      if (!this.acabando) this.depois(1.05, () => { this.preso = 0; this.nova(); });
    });
    this.escolhas.splice(this.escolhas.indexOf(q), 1);
    this.fila.push(q.o);
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(Math.sin(this.t * 0.8) * 0.3, -0.45); if (this.vazio.visible && this.preso <= 0) this.vazio.rotation.y = Math.sin(this.t * 2) * 0.14; }
  gesto() { const q = this.escolhas.find((x) => x.chave === this.certa); return q ? { de: q.p.clone().setY(0.8) } : null; }
}
export const sequencia: Jogo = { id: 'sequencia', tipo: 'pensar', abre: 4, nome: 'O que vem depois?', foco: 40, icone: 'j_sequencia', cria: (p) => new Sequencia(p), objeto: () => { const g = new THREE.Group(); [1, 2, 3].forEach((n, i) => { const c = cubo(n).faz(); c.position.set((i - 1) * 0.4, i === 1 ? 0.48 : 0, 0); if (i !== 1) c.position.x *= 0.68; g.add(c); }); return g; } };
