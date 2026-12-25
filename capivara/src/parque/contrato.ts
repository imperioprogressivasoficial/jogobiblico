import type { Capivara } from '../capivara';

/** Os brinquedos do parquinho falam esta língua. O jogo em dupla (`src/dupla/`) usa a mesma para mostrar o outro celular. */
export type NomeBrinquedo = 'gangorra' | 'balanco' | 'escorregador' | 'roda';
export interface Brinquedo {
  readonly id: NomeBrinquedo;
  /** Põe as duas no lugar: `a` é a capibara deste celular, `b` é o amigo (bicho do jogo ou a capibara do outro celular). */
  senta(a: Capivara, b: Capivara): Promise<void>;
  /** Impulso de um lado: 0 = `a`, 1 = `b`. Fora do tempo certo faz pouco, nunca atrapalha. */
  impulso(lado: 0 | 1): void;
  passo(dt: number): void;
  /** Poucos números que dizem como o brinquedo está agora (ângulo, velocidade...). */
  estado(): number[];
  /** Aproxima o brinquedo do estado recebido, macio, sem pular. */
  poe(s: number[]): void;
  sai(): Promise<void>;
  /** O mesmo estado visto do outro celular, onde os lados são trocados. Sem ele, basta inverter o primeiro número. */
  espelha?(s: number[]): number[];
  /** Troca quem senta e quem empurra (só no balanço). */
  troca?(): Promise<void>;
}
export interface Parque {
  /** Brinquedo em uso, se houver. */
  readonly brincando: Brinquedo | null;
  brinquedo(id: NomeBrinquedo): Brinquedo;
  /** Usa este amigo em vez dos bichos do jogo; `null` volta ao normal. */
  convidado(c: Capivara | null): void;
}
