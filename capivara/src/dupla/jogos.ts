/** Os joguinhos que dá para jogar em dupla. A posição na lista é o número que viaja pela rede: jogo novo entra sempre no fim. */
export const JOGOS_DUPLA = ['kart', 'corrida', 'laranjas', 'corda', 'amarelinha', 'varetas', 'encaixa', 'chamines'];
/** Neste as duas correm na mesma pista; nos outros cada uma joga na sua tela e o placar das duas aparece. */
export const JUNTAS = 'kart';
/** Assuntos do recado `dado`. De 10 em diante quem entende é o próprio joguinho. */
export const [PONTOS, FIM, TORCE] = [0, 1, 2];
export const FASES = 12;

/** Onde as duas estão: quintal ou parquinho, em que brinquedo, ou em que joguinho e em que rodada. */
export interface Onde { l: number; b: number; j: number; n: number; f: number; v: number }
export const CASA: Onde = { l: 0, b: -1, j: -1, n: 0, f: 0, v: 0 };
export const igual = (a: Onde, b: Onde): boolean => a.j === b.j && (a.j >= 0 ? a.v === b.v : a.l === b.l && a.b === b.b);

/** A tela não apaga sozinha enquanto as duas brincam: era isso que derrubava a dupla no iPhone. */
export class TelaAcesa {
  private quer = false;
  private trava: WakeLockSentinel | null = null;
  constructor() { document.addEventListener('visibilitychange', () => { if (!document.hidden && this.quer) void this.pede(); }); }
  liga(sim: boolean): void {
    if (sim === this.quer) return;
    this.quer = sim;
    if (sim) void this.pede(); else { void this.trava?.release().catch(() => 0); this.trava = null; }
  }
  private async pede(): Promise<void> {
    try {
      const t = await navigator.wakeLock?.request('screen');
      if (!t) return;
      if (this.quer) this.trava = t; else void t.release();
    } catch { /* bateria fraca ou aparelho antigo: segue sem */ }
  }
}

/** O convite pelo link: cada desenho do código vira uma letra (quem lê é `volta.ts`). */
export const conviteDe = (c: number[]): string => c.map((d) => 'abcdefghijkl'[d]).join('');
