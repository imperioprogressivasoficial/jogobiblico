/** Repartir é amar: dê a mesma quantidade para cada amigo. O que sobrar vai para a cesta de quem precisa. */
import * as THREE from 'three';
import { Obra } from '../../festas/obra';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { CORES6, Rodada, VIZINHOS, inteiro, mesona, mistura, placa, v3 } from './base';
import { DOCES, FRUTAS, coisa, usaveis } from './objetos';

interface Prato { o: THREE.Group; p: THREE.Vector3; n: number; quem: number }

class Reparte extends Rodada {
  private pratos: Prato[] = [];
  private pilha: THREE.Group[] = [];
  private cada = 1;
  private sobra = 0;
  private readonly bandeja = v3(0, 0.52, 0.72);
  private readonly cesta: THREE.Group;
  private readonly cestaEm = v3(1.28, 0.5, 0.75);
  private readonly quadro = placa(1.5, 0.5, 0.02);
  private noCesto = 0;
  private soltas: THREE.Group[] = [];
  private ultima = '';
  constructor(p: Palco) {
    const { nivel: n, fase: f } = p;
    const k = Math.min(4, [2, 3, 3][n] + (f > 4 ? 1 : 0));
    const x = (i: number) => (i - k / 2) * (3.5 / (k + 1));
    // ela e os amigos ficam lado a lado, cada um com o seu prato
    super(p, [x(0), -1.55, 0.2], mistura(VIZINHOS).slice(0, k).map((q, i): [(typeof VIZINHOS)[number], number, number, number, number] => [q, x(i + 1), -1.55, -x(i + 1) * 0.2, k > 3 ? 0.62 : 0.72]), k > 3 ? 0.72 : 0.84);
    this.total = [4, 5, 5][n] + Math.floor(f / 4);
    this.tolera = [1, 4];
    p.meta(0, this.total);
    const prato = CORES6.map((c) => { const o = new Obra(); o.cor(0xffffff, 0.35).torno([[0, 0], [0.24, 0], [0.36, 0.05], [0.37, 0.065], [0.24, 0.03], [0, 0.03]], 0, 0, 0, 32).cor(c, 0.4).aro(0.33, 0.016, 0, 0.055, 0, Math.PI / 2); return o.fecha(); });
    this.obra((o) => { mesona(o, 3.7, 2.5, 0.5); o.cor(0xc99a5a, 1, 'palha').tubo(0.66, 0.62, 0.05, this.bandeja.x, 0.49, this.bandeja.z, 0, 0, 0, 36).cor(0xb37f41, 1, 'palha').aro(0.65, 0.04, this.bandeja.x, 0.55, this.bandeja.z, Math.PI / 2); });
    for (let i = 0; i <= k; i++) { const q = v3(x(i), 0.51, -0.55); const o = this.poe(prato[i % 6].clone(), q.x, q.y, q.z); if (k > 3) o.scale.setScalar(0.86); this.pratos.push({ o, p: q, n: 0, quem: i }); }
    const c = new Obra(); c.cor(0xcf9f5f, 1, 'palha').torno([[0, 0], [0.24, 0], [0.33, 0.24], [0.35, 0.26], [0.31, 0.27], [0.22, 0.05], [0, 0.05]], 0, 0, 0, 28).cor(0xe2574b, 0.5).bola(0.07, -0.045, 0.16, 0.31, 1, 1, 0.5).bola(0.07, 0.045, 0.16, 0.31, 1, 1, 0.5).bola(0.075, 0, 0.1, 0.3, 1, 1.1, 0.5).cor(0xb37f41, 1, 'palha').aro(0.3, 0.025, 0, 0.26, 0, 0, 0, 0, Math.PI);
    this.cesta = this.poe(c.fecha(), this.cestaEm.x, this.cestaEm.y, this.cestaEm.z); this.cesta.visible = n > 0;
    this.poe(this.quadro, -1.13, 0.5, 0.95); this.quadro.scale.setScalar(0.66); this.quadro.visible = n < 2;
    p.fala('j_reparte');
    this.nova();
  }
  vista() { return { alvo: v3(0, 0.98, -0.25), l: 3.7, a: 4.2, de: v3(0, 0.85, 1) }; }
  private nova(): void {
    const { nivel: n } = this;
    const f = this.p.fase;
    const k = this.pratos.length;
    for (const o of this.soltas.splice(0)) this.some(o);
    for (const q of this.pratos) q.n = 0;
    this.noCesto = 0;
    let c = '';
    do { this.cada = inteiro(1, [f < 4 ? 2 : 3, k > 3 ? 3 : 4, k > 3 ? 3 : 4][n]); this.sobra = n === 0 ? 0 : inteiro(0, n === 1 ? 1 + (f > 6 ? 1 : 0) : k - 1); c = `${this.cada},${this.sobra}`; } while (c === this.ultima);
    this.ultima = c;
    const quantos = this.cada * k + this.sobra;
    this.quadro.userData.escreve(`${quantos} ÷ ${k}`);
    const id = mistura(usaveis([...FRUTAS, ...DOCES])).slice(0, 1)[0];
    for (let i = 0; i < quantos; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i + 0.3); const o = this.poe(coisa(id, 0.36), this.bandeja.x + Math.cos(a) * r, 0.54 + (r > 0.42 ? 0 : 0), this.bandeja.z + Math.sin(a) * r * 0.92); this.cresce(o, 0.1 + i * 0.03, 0.3); this.pilha.push(o); }
    this.preso = 0.6;
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce' || !this.pilha.length) return;
    const cesta = this.nivel > 0 ? [{ o: this.cesta, p: this.cestaEm, n: 0, quem: -1 }] : [];
    const q = this.perto(d, [...this.pratos, ...cesta], (x) => (x.quem < 0 ? x.p.clone().setY(0.66) : x.p.clone().add(v3(0, 0.25, -0.2))), 62);
    if (!q) return;
    const naCesta = q.quem < 0;
    // na cesta só vai o que não dá para dividir igual
    if (naCesta ? this.pratos.some((x) => x.n < this.cada) : q.n >= this.cada) { this.errou(q.o); return; }
    const o = this.pilha.pop()!;
    this.soltas.push(o);
    this.alcance = 1;
    this.preso = 0.08;
    const i = naCesta ? this.noCesto++ : q.n++;
    const [dx, dz] = naCesta ? [Math.cos(i * 2.4) * 0.12, Math.sin(i * 2.4) * 0.1] : this.cada === 1 ? [0, 0] : [Math.cos((i / this.cada) * 6.28 + 0.8) * 0.16, Math.sin((i / this.cada) * 6.28 + 0.8) * 0.14];
    this.leva(o, v3(q.p.x + dx, q.p.y + (naCesta ? 0.14 : 0.03), q.p.z + dz), 0.32, 0.4, () => this.m.som.fx('mole2', 0.25, 1.2));
    this.m.som.fx('pop1', 0.2, 1 + i * 0.1);
    this.p.ganha(3, q.p.clone().add(v3(0, 0.7, 0)), '#ffe27a');
    if (this.pilha.length) return;
    this.preso = 9;
    this.depois(0.5, () => {
      this.acertou(v3(0, 1.6, -0.5), 12);
      this.ela.c.agir('come' as never); this.turma.forEach((a) => a.c.agir('comemora'));
      this.m.coracoes(4);
      if (!this.acabando) this.depois(1.3, () => { this.preso = 0; this.nova(); });
    });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(0.2, -0.45); }
  gesto() { if (!this.pilha.length) return null; const q = this.pratos.filter((x) => x.n < this.cada).sort((a, b) => a.n - b.n)[0]; return { de: q ? q.p.clone().add(v3(0, 0.25, -0.2)) : this.cestaEm.clone().setY(0.66) }; }
}
export const reparte: Jogo = { id: 'reparte', tipo: 'numeros', abre: 5, nome: 'Repartir é amar', foco: 40, icone: 'j_reparte', cria: (p) => new Reparte(p), objeto: () => { const g = new THREE.Group(); const o = new Obra(); for (const s of [-1, 1]) o.cor(0xffffff, 0.35).torno([[0, 0], [0.24, 0], [0.4, 0.06], [0.42, 0.075], [0.24, 0.03], [0, 0.03]], s * 0.45, 0, 0, 32).cor(CORES6[s < 0 ? 0 : 1], 0.4).aro(0.37, 0.02, s * 0.45, 0.065, 0, Math.PI / 2); g.add(o.fecha()); for (const s of [-1, 1]) for (const k of [-1, 1]) { const c = coisa('bolinho', 0.34); c.position.set(s * 0.45 + k * 0.15, 0.04, k * 0.05); g.add(c); } return g; } };
