/**
 * Os momentos especiais da aula, conforme a criança acerta:
 * dois seguidos, a turma bate palmas; três seguidos, uma surpresa na sala; todos de primeira, o grande final.
 * E a conta de tudo o que ela já acertou na vida rende uma medalha com um agrado (nunca por sorte: é sempre o mesmo).
 */
import * as THREE from 'three';
import type { Capivara } from '../capivara';
import type { Estado } from '../dados';
import type { Som } from '../som';
import { ar, type Voa } from '../festas/ar';

export interface Palco {
  e: Estado; som: Som; capi: Capivara; amigos: Capivara[]; cena: THREE.Object3D;
  /** Celular fraco: metade das coisas no ar. */ leve(): boolean;
  brilhos(n: number): void; coracoes(n: number): void;
  /** A Professora Lili acena e fala por tantos segundos. */ lili(seg: number): void;
  fala(id: string, quem?: string, semBalao?: boolean): unknown;
}

/** Cada surpresa: o que voa na sala, o que a turma faz e o que ela diz. */
const SURPRESAS: { voa: Voa; ato: 'danca' | 'gira' | 'comemora'; fala: string; som: 'brilho' | 'festa' }[] = [
  { voa: 'estrelinha', ato: 'comemora', fala: 'aula_tres1', som: 'brilho' },
  { voa: 'aviao', ato: 'gira', fala: 'aula_tres2', som: 'brilho' },
  { voa: 'bolha', ato: 'danca', fala: 'aula_tres3', som: 'brilho' },
  { voa: 'borboleta', ato: 'danca', fala: 'aula_tres1', som: 'brilho' },
  { voa: 'coracao', ato: 'comemora', fala: 'aula_tres3', som: 'brilho' },
];
/** Medalhas pela conta de acertos da vida toda, e o que vai para a despensa. */
export const MARCOS: { n: number; ganha: string; q: number; nome: string }[] = [
  { n: 10, ganha: 'maca', q: 1, nome: 'uma maçã' },
  { n: 25, ganha: 'banana', q: 2, nome: 'duas bananas' },
  { n: 50, ganha: 'melancia', q: 1, nome: 'uma melancia' },
  { n: 100, ganha: 'bolinho', q: 1, nome: 'um bolinho' },
  { n: 200, ganha: 'melancia', q: 2, nome: 'duas melancias' },
  { n: 350, ganha: 'picole', q: 2, nome: 'dois picolés' },
  { n: 500, ganha: 'bolinho', q: 3, nome: 'três bolinhos' },
  { n: 1000, ganha: 'bolinho', q: 5, nome: 'cinco bolinhos' },
];
export const marco = (n: number) => MARCOS.find((m) => m.n === n);

interface NoAr { o: THREE.Object3D; u: THREE.Vector4; tam: number; t: number; dura: number }

export class Momentos {
  private noAr: NoAr[] = [];
  /** A ordem das surpresas: só repete depois que todas passaram. */
  private fila: number[] = [];
  constructor(private p: Palco) {}

  /** Enche a sala de alguma coisa por `dura` segundos: cresce, voa e encolhe, sem aparecer nem sumir de repente. */
  private solta(v: Voa, dura: number): void {
    const o = ar(v, [2, 0.1, 4.2, -1.2, 2.1], this.p.leve(), v === 'aviao' || v === 'borboleta' ? 1.9 : v === 'bolha' ? 2 : 2.7);
    const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uJ.value as THREE.Vector4;
    const tam = u.w;
    u.w = 0;
    this.p.cena.add(o);
    this.noAr.push({ o, u, tam, t: 0, dura });
  }
  passo(dt: number): void {
    for (const x of this.noAr) {
      x.t += dt;
      x.u.w = x.tam * THREE.MathUtils.smoothstep(x.t, 0, 0.5) * (1 - THREE.MathUtils.smoothstep(x.t, x.dura - 0.6, x.dura));
    }
    if (this.noAr.some((x) => x.t >= x.dura)) this.limpa((x) => x.t >= x.dura);
  }
  /** Tira do ar (tudo, ao sair da escola). */
  limpa(quais: (x: NoAr) => boolean = () => true): void {
    this.noAr = this.noAr.filter((x) => {
      if (!quais(x)) return true;
      x.o.removeFromParent();
      const m = x.o as THREE.Mesh;
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      return false;
    });
  }
  private turma(ato: 'palmas' | 'danca' | 'gira' | 'comemora', ela = true): void {
    if (ela) this.p.capi.agir(ato);
    // um de cada vez, como gente: ninguém pula no mesmo instante
    this.p.amigos.forEach((a, i) => setTimeout(() => { if (a.raiz.visible) a.agir(ato); }, 90 + i * 130));
  }

  /** Dois seguidos: palmas da turma, com a pergunta ainda na tela. */
  palmas(): void {
    this.turma('palmas', false);
    this.p.brilhos(7);
  }
  /** Três seguidos: o cartão desce e a sala vira festa. Devolve quantos segundos dura. */
  surpresa(): number {
    if (!this.fila.length) this.fila = SURPRESAS.map((_, i) => i).sort(() => Math.random() - 0.5);
    const s = SURPRESAS[this.fila.pop()!];
    this.solta(s.voa, 3.6);
    this.turma(s.ato);
    this.p.lili(2.4);
    this.p.brilhos(10);
    void this.p.fala(s.fala);
    return 3.1;
  }
  /** Acertou tudo de primeira: sino, confete, a turma inteira pula e a estrela dourada. */
  final(): number {
    this.p.som.sino(784);
    setTimeout(() => this.p.som.sino(1047), 260);
    setTimeout(() => this.p.som.festa(), 420);
    this.solta('confete', 4.6);
    this.solta('estrelinha', 4.6);
    this.turma('comemora');
    setTimeout(() => this.turma('danca'), 1900);
    this.p.lili(3.4);
    this.p.brilhos(16);
    this.p.coracoes(8);
    void this.p.fala('aula_tudo');
    return 3.9;
  }
}
