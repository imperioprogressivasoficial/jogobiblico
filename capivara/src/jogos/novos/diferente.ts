/** Qual é o diferente?: uma porção de coisinhas iguais na mesa e uma que não combina. */
import * as THREE from 'three';
import type { Dedo, Jogo, Palco } from '../nucleo';
import { Rodada, VIZINHOS, inteiro, mesona, mistura, um, v3 } from './base';
import { DOCES, FRUTAS, OBJETOS, coisa, usaveis } from './objetos';

/** Parecidos de propósito, para olhar com atenção. */
const PARES = 'sol=estrela lua=banana bola=joaninha chapeu=cogumelo maca=laranja pera=abacate barco=arca xicara=panela tambor=bolo violao=harpa borboleta=passarinho sino=lampada colher=escova presente=dado casinha=arca foguete=lapis rosquinha=bola peixinho=passarinho livro=presente coroa=bolinho'.split(' ').map((q) => q.split('='));
interface Peca { o: THREE.Group; p: THREE.Vector3; certa: boolean }

class Diferente extends Rodada {
  private pecas: Peca[] = [];
  private ultimo = '';
  constructor(p: Palco) {
    super(p, [-0.85, -1.95, 0.3], [[VIZINHOS[(p.fase + 1) % 4], 0.95, -2.0, -0.35, 0.78]], 0.96);
    this.total = [6, 8, 10][p.nivel] + Math.floor(p.fase / 3);
    p.meta(0, this.total);
    this.obra((o) => { mesona(o, 3.4, 2.9, 0.5); o.cor(0xf6e4bf, 0.9).cubo(3.16, 0.03, 2.66, 0, 0.49, 0, 0, 0, 0, 0.014); });
    p.fala('j_diferente');
    this.nova();
  }
  vista() { return { alvo: v3(0, 1.0, -0.3), l: 3.5, a: 4.4, de: v3(0, 0.95, 1) }; }
  private nova(): void {
    for (const q of this.pecas.splice(0)) this.some(q.o);
    const { nivel: n } = this;
    const f = this.p.fase;
    const quantos = n === 0 ? (f < 3 ? 4 : f < 8 ? 6 : 9) : n === 1 ? (f < 5 ? 9 : 12) : f < 5 ? 12 : 16;
    const cols = quantos === 4 ? 2 : quantos < 12 ? 3 : 4;
    const linhas = quantos / cols;
    const jeito = um(n === 0 ? ['outro', 'outro', 'tam'] : n === 1 ? ['par', 'par', 'tam', 'vira'] : ['par', 'par', 'tam', 'vira', 'vira']);
    const [dx, dz] = [Math.min(1.1, 3.0 / cols), Math.min(1.1, 2.6 / linhas)];
    const tam = Math.min(0.66, dx * 0.72, dz * 0.86);
    let [a, b] = ['', ''];
    do {
      if (jeito === 'par') { [a, b] = mistura(um(PARES)); if (usaveis([a, b]).length < 2) continue; } else { const l = mistura(usaveis([...OBJETOS, ...FRUTAS, ...DOCES])); a = l[0]; b = jeito === 'outro' ? l[1] : a; }
    } while (!a || !usaveis([a, b]).length || a === this.ultimo);
    this.ultimo = a;
    const certa = inteiro(0, quantos - 1);
    for (let i = 0; i < quantos; i++) {
      const e = i === certa;
      const p = v3(((i % cols) - (cols - 1) / 2) * dx, 0.52, (Math.floor(i / cols) - (linhas - 1) / 2) * dz + 0.05);
      const t = e && jeito === 'tam' ? (n === 2 ? 0.74 : 0.6) : 1;
      const o = this.poe(coisa(e ? b : a, tam), p.x, p.y, p.z);
      if (e && jeito === 'vira') { const c = o.children[0]; c.rotation.z = Math.PI; c.position.y = tam * 0.9; }
      this.cresce(o, 0.05 + i * 0.03, 0.34, t);
      this.pecas.push({ o, p, certa: e });
    }
    this.preso = 0.5;
    this.m.som.fx('mole1', 0.2, 1.3);
  }
  protected toca = (tipo: string, d: Dedo): void => {
    if (tipo !== 'desce') return;
    const q = this.perto(d, this.pecas, (x) => x.p.clone().setY(0.7), 60);
    if (!q) return;
    if (!q.certa) { this.errou(q.o); return; }
    this.preso = 9;
    this.alcance = 1;
    this.acertou(q.p.clone().setY(1.1));
    this.leva(q.o, v3(q.p.x * 0.6, 0.9, q.p.z * 0.6 + 0.3), 0.3, 0.3);
    const [e, s] = [q.o.scale.x, Math.max(1.25, q.o.scale.x * 1.5)];
    this.anima(0.7, (k) => { q.o.rotation.y = k * Math.PI * 2; q.o.scale.setScalar(e + (s - e) * Math.min(1, k * 2.5)); });
    if (!this.acabando) this.depois(0.95, () => { this.preso = 0; this.nova(); });
  };
  protected roda(dt: number): void { this.alcance *= Math.exp(-dt * 3); this.p.olhar.set(Math.sin(this.t * 0.9) * 0.4, -0.5); }
  gesto() { const q = this.pecas.find((x) => x.certa); return q ? { de: q.p.clone().setY(0.7) } : null; }
}
export const diferente: Jogo = { id: 'diferente', tipo: 'pensar', abre: 2, nome: 'Qual é o diferente?', foco: 40, icone: 'j_diferente', cria: (p) => new Diferente(p), objeto: () => { const g = new THREE.Group(); [['bola', -0.3, 0.42], ['bola', 0.3, 0.42], ['bola', -0.3, 0], ['estrela', 0.3, 0]].forEach(([id, x, y]) => { const o = coisa(id as string, 0.42); o.position.set(x as number, (y as number) * 1.1, 0); g.add(o); }); return g; } };
