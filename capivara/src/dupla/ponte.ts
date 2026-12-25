import type { Capivara } from '../capivara';
import type { Brinquedo, NomeBrinquedo } from '../parque/contrato';
import type { Entre } from '../../servidor/regras.mjs';

/**
 * Leva um brinquedo do parquinho para os dois celulares. Quem chamou o amigo manda no estado; o outro prevê na hora
 * e acerta macio com o que recebe. Em cada celular `a` é a capibara dele, então o estado chega espelhado.
 */
export const NOMES: NomeBrinquedo[] = ['gangorra', 'balanco', 'escorregador', 'roda'];
/** Um brinquedo pode dizer como fica o estado visto do outro lado; senão vale o jeito daqui. */
export type EmDupla = Brinquedo & { espelha?(s: number[]): number[] };
const ESPELHO: Record<NomeBrinquedo, (s: number[]) => number[]> = {
  // um lado sobe, o outro desce
  gangorra: (s) => s.map((x) => -x),
  // metade é o balanço de uma, metade o da outra
  balanco: (s) => { const m = s.length >> 1; return [...s.slice(m), ...s.slice(0, m)]; },
  escorregador: (s) => s, roda: (s) => s,
};

export class Ponte {
  brinquedo: EmDupla | null = null;
  private falta = 0;
  /** Depois do próprio impulso, espera a resposta de quem manda antes de acertar: senão o brinquedo daria um passo para trás. */
  private confia = 0;
  constructor(private readonly con: { readonly lado: number; readonly rtt: number; manda(m: Entre): void }) {}

  private get b(): number { return this.brinquedo ? NOMES.indexOf(this.brinquedo.id) : -1; }
  async senta(b: EmDupla, minha: Capivara, amiga: Capivara): Promise<void> {
    this.brinquedo = b;
    this.falta = this.confia = 0;
    await b.senta(minha, amiga);
  }
  /** Esta criança empurrou. */
  impulso(): void {
    if (!this.brinquedo) return;
    this.brinquedo.impulso(0);
    this.confia = Math.min(0.9, this.con.rtt / 1000 + 0.16);
    this.con.manda({ t: 'impulso' });
  }
  recebe(m: Entre): void {
    if (!this.brinquedo) return;
    // quem entrou recebe o empurrão do outro já dentro do estado; aqui ele só adianta o movimento
    if (m.t === 'impulso') this.brinquedo.impulso(1);
    else if (m.t === 'estado' && this.con.lado === 1 && m.b === this.b && this.confia <= 0) {
      const s = this.brinquedo.espelha?.(m.s) ?? ESPELHO[this.brinquedo.id](m.s);
      if (s.length === this.brinquedo.estado().length) this.brinquedo.poe(s);
    }
  }
  passo(dt: number): void {
    const b = this.brinquedo;
    if (!b) return;
    b.passo(dt);
    this.confia -= dt;
    if (this.con.lado !== 0 || (this.falta -= dt) > 0) return;
    this.falta = 0.12;
    this.con.manda({ t: 'estado', b: this.b, s: b.estado().map((x) => Math.round(x * 1000) / 1000) });
  }
  async sai(): Promise<void> { const b = this.brinquedo; this.brinquedo = null; await b?.sai(); }
}
