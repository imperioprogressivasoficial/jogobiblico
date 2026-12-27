import type { Capivara } from '../capivara';
import type { Balanco } from '../parque/balanco';
import type { Base } from '../parque/base';
import type { Brinquedo, NomeBrinquedo } from '../parque/contrato';
import type { Entre } from '../../servidor/regras.mjs';

/**
 * Leva um brinquedo do parquinho para os dois celulares. Quem chamou o amigo manda no estado; o outro prevê na hora
 * e acerta macio com o que recebe. Em cada celular `a` é a capibara dele, então o estado chega espelhado.
 */
export const NOMES: NomeBrinquedo[] = ['gangorra', 'balanco', 'escorregador', 'roda'];
/** O estado visto do outro lado. Os que não estão aqui sabem se espelhar. */
const ESPELHO: Partial<Record<NomeBrinquedo, (s: number[]) => number[]>> = {
  // um lado sobe, o outro desce
  gangorra: (s) => s.map((x) => -x),
  // cada criança vê a sua subir pelo mesmo lado: a roda é igual nos dois, sem precisar dar meia-volta
  roda: (s) => s,
};

export class Ponte {
  brinquedo: Base | null = null;
  /** O outro celular está longe: este cuida do brinquedo sozinho, e a amiga embala como os bichos do parquinho. */
  so = false;
  private saindo = false;
  private falta = 0;
  /** Depois do próprio impulso, espera a resposta de quem manda antes de acertar: senão o brinquedo daria um passo para trás. */
  private confia = 0;
  constructor(private readonly con: { readonly lado: number; readonly rtt: number; manda(m: Entre): void }, private readonly espera: (seg: number) => Promise<void>) {}

  private get b(): number { return this.brinquedo ? NOMES.indexOf(this.brinquedo.id) : -1; }
  async senta(b: Base, minha: Capivara, amiga: Capivara): Promise<void> {
    this.brinquedo = b;
    this.saindo = false;
    this.falta = this.confia = 0;
    b.dupla = true; // o tamanho do brinquedo é a média das duas
    // no balanço quem chamou senta primeiro, nos dois celulares
    if (b.id === 'balanco') (b as Balanco).primeiro = this.con.lado ? 1 : 0;
    await b.senta(minha, amiga);
  }
  /** Esta criança empurrou. */
  impulso(): void {
    if (!this.brinquedo || this.saindo) return;
    this.brinquedo.impulso(0);
    this.confia = Math.min(0.9, this.con.rtt / 1000 + 0.16);
    this.con.manda({ t: 'impulso' });
  }
  /** Trocar quem senta e quem empurra: quem entrou pede, e a troca começa junto nos dois. */
  troca(): void {
    const b = this.brinquedo as Balanco | null;
    if (b?.id !== 'balanco' || !b.ativo || this.saindo) return;
    this.con.manda({ t: 'troca' });
    if (this.con.lado === 0 || this.so) void b.troca();
  }
  recebe(m: Entre): void {
    const b = this.brinquedo;
    if (!b || this.saindo) return;
    // quem entrou recebe o empurrão do outro já dentro do estado; aqui ele só adianta o movimento
    if (m.t === 'impulso') b.impulso(1);
    else if (m.t === 'troca') { if (this.con.lado === 0) this.troca(); else if (b.id === 'balanco') void (b as Balanco).troca(); }
    else if (m.t === 'estado' && this.con.lado === 1 && m.b === this.b && this.confia <= 0) {
      const s = ESPELHO[b.id]?.(m.s) ?? (b as Brinquedo).espelha?.(m.s);
      if (s?.length === b.estado().length) b.poe(s);
    }
  }
  /** Um quadro do brinquedo, depois da pose normal das duas. */
  passo(dt: number): void {
    const b = this.brinquedo;
    if (!b) return;
    b.dupla = !this.so;
    b.passo(dt);
    this.confia -= dt;
    if (this.con.lado !== 0 || this.saindo || (this.falta -= dt) > 0) return;
    this.falta = 0.12;
    this.con.manda({ t: 'estado', b: this.b, s: b.estado().map((x) => Math.round(x * 1000) / 1000) });
  }
  /** Descem com calma. Se ainda estão subindo, espera sentar: descer no meio do pulo ficaria estranho. */
  async sai(): Promise<void> {
    const b = this.brinquedo;
    if (!b || this.saindo) return;
    this.saindo = true;
    for (let i = 0; i < 90 && !b.ativo && this.brinquedo === b; i++) await this.espera(0.08);
    if (this.brinquedo !== b) return;
    await b.sai();
    if (this.brinquedo === b) this.larga();
  }
  /** Solta na hora, atrás da passagem. */
  larga(): void {
    const b = this.brinquedo;
    this.brinquedo = null;
    this.saindo = false;
    if (!b) return;
    b.larga();
    if (b.id === 'balanco') (b as Balanco).primeiro = 0;
  }
}
