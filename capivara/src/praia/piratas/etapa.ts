/** O que os sete desafios dos piratas têm em comum. */
import { Jogo, type NomeJogo } from '../jogo';

export abstract class Etapa extends Jogo {
  abstract readonly id: Extract<NomeJogo, `pi_${string}`>;
  readonly missao = true;
  /** 1 na primeira vez que o jogo aparece no mapa, 2 na volta mais difícil. */
  nivel = 1;
  abre(): void { void this.m.fala(this.nivel > 1 ? `${this.id}2` : this.id); }
  /** Começo de todos: zera o que sobrou da outra vez. */
  protected inicio(vidas: number, foto: string): void { this.vez++; this.vidas = vidas; this.fotoVida = foto; }
  /** Fala e espera a voz começar, mas nunca fica preso nela. Devolve quanto a fala dura, ou -1 se a brincadeira parou. */
  protected async ouve(id: string, quem?: string): Promise<number> {
    let d = -1;
    void this.m.fala(id, quem).then((x) => { d = x; });
    for (let i = 0; i < 14 && d < 0; i++) if (!(await this.anima(0.3))) return -1;
    return d < 0 ? 2.5 : Math.min(d, 8);
  }
  /** Gasta uma chance. Devolve quantas sobraram. */
  protected gasta(): number { this.vidas = Math.max(0, (this.vidas ?? 0) - 1); this.r.pinta(); return this.vidas; }
}
export const sorteia = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
export const embaralha = <T,>(l: readonly T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
