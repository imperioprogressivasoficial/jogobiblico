/** Aula do primeiro login: uma luz mostra onde tocar, a mãozinha faz o gesto e ela explica com a voz. */
import type { Lugar } from './cenarios';

interface Licao {
  /** Botão a mostrar, ou um ponto da cena: `ela` ou `lago`. */
  mostra: string;
  fala: string;
  /** O que precisa acontecer para passar adiante. */
  ate: string;
  lugar: Lugar;
  arrasta?: boolean;
  /** Segundos de espera antes de mostrar (deixa a cena anterior terminar). */
  espera?: number;
  /** Só existe para a bebê: quem já cresceu e quer rever a aula passa direto. */
  bebe?: boolean;
}
export const LICOES: Licao[] = [
  { mostra: 'ela', fala: 'tut_oi', ate: 'carinho', lugar: 'cozinha' },
  { mostra: '#b-mama', fala: 'tut_mama', ate: 'mamou', lugar: 'cozinha', espera: 1.6, bebe: true },
  { mostra: '[data-comida=agua]', fala: 'tut_beber', ate: 'bebeu', lugar: 'cozinha', arrasta: true, espera: 3.4 },
  { mostra: '[data-lugar=banho]', fala: 'tut_banho', ate: 'foi_banho', lugar: 'cozinha', espera: 4.2 },
  { mostra: '[data-ferramenta=esponja]', fala: 'tut_esponja', ate: 'ensaboou', lugar: 'banho', arrasta: true },
  { mostra: '[data-ferramenta=ducha]', fala: 'tut_ducha', ate: 'limpou', lugar: 'banho', arrasta: true },
  { mostra: '[data-lugar=quarto]', fala: 'tut_quarto', ate: 'foi_quarto', lugar: 'banho', espera: 3 },
  { mostra: '#b-dormir', fala: 'tut_dormir', ate: 'dormiu', lugar: 'quarto' },
  { mostra: '#b-dormir', fala: 'tut_acordar', ate: 'acordou', lugar: 'quarto', espera: 2.5 },
  { mostra: '[data-lugar=quintal]', fala: 'tut_quintal', ate: 'foi_quintal', lugar: 'quarto', espera: 3.4 },
  { mostra: 'lago', fala: 'tut_lago', ate: 'lago', lugar: 'quintal' },
  { mostra: '#b-moedas', fala: 'g_convite', ate: 'moedas', lugar: 'quintal', espera: 3.4 },
];
export interface Turma {
  lugar(): Lugar;
  bebe(): boolean;
  fala(id: string): unknown;
  /** Onde um ponto da cena aparece na tela, com o raio da luz. */
  ponto(nome: string): { x: number; y: number; r: number };
  /** Pode mostrar agora? (sem cortina, sem cena de perto, sem nada na mão) */
  livre(): boolean;
  /** O botão está guardado na gaveta? Então a mãozinha mostra a barrinha primeiro. */
  guarda(b: Element): boolean;
  fim(pulou: boolean): void;
}
const $ = (s: string) => document.querySelector<HTMLElement>(s);
const SEM_RESPOSTA = 9;

export class Aula {
  private n = -1;
  private espera = 0;
  private mostrando = false;
  private quieta = 0;
  constructor(private t: Turma) {}
  get dando(): boolean { return this.n >= 0; }
  comeca(n = 0): void {
    this.n = n;
    this.prepara();
    const a = $('#aula')!;
    a.className = 'on';
    document.body.classList.add('aprendendo');
    a.innerHTML = `<span>${LICOES.map(() => '<i></i>').join('')}</span><button>Pular aula</button>`;
    a.querySelector('button')!.onclick = () => this.acaba(true);
    this.conta();
  }
  private conta(): void { document.querySelectorAll('#aula i').forEach((x, i) => { x.className = i < this.n ? 'feita' : i === this.n ? 'agora' : ''; }); }
  private prepara(): void { this.espera = LICOES[this.n].espera ?? 0.5; this.mostrando = false; this.apaga(); }
  /** Algo aconteceu no jogo. */
  viu(oque: string): void {
    if (this.n < 0) return;
    if (LICOES[this.n].ate !== oque) { if (oque.startsWith('foi_')) this.prepara(); return; }
    do this.n++; while (LICOES[this.n]?.bebe && !this.t.bebe());
    this.conta();
    if (this.n >= LICOES.length) { this.acaba(false); return; }
    this.prepara();
  }
  private acaba(pulou: boolean): void {
    this.n = -1;
    this.apaga();
    $('#aula')!.className = '';
    document.body.classList.remove('aprendendo');
    this.t.fim(pulou);
  }
  private apaga(): void { $('#mao')!.className = ''; $('#foco')!.className = ''; document.querySelectorAll('.daaula').forEach((x) => x.classList.remove('daaula')); }
  passo(dt: number): void {
    if (this.n < 0) return;
    if (!this.t.livre()) { if (this.mostrando) { $('#foco')!.className = ''; $('#mao')!.classList.add('some'); } this.quieta = 0; return; }
    if (!this.mostrando) {
      this.espera -= dt;
      if (this.espera > 0) return;
      this.mostrando = true;
      this.quieta = 0;
      this.explica();
      return;
    }
    if ($('#mao')!.classList.contains('some') || !$('#mao')!.className) this.aponta();
    // a criança parou? ela pede de novo
    this.quieta += dt;
    if (this.quieta > SEM_RESPOSTA) { this.quieta = 0; this.explica(); }
  }
  private explica(): void { void this.t.fala(LICOES[this.n].fala); this.aponta(); }
  /** Luz e mãozinha no lugar certo. Se a criança foi para outro cômodo, mostra o caminho de volta. */
  aponta(): void {
    if (this.n < 0 || !this.mostrando) return;
    const l = LICOES[this.n];
    const fora = l.lugar !== this.t.lugar() && !l.ate.startsWith('foi_');
    let guardado = false;
    const alvo = fora ? `[data-lugar=${l.lugar}]` : l.mostra;
    const [mao, foco, ui] = [$('#mao')!, $('#foco')!, $('#ui')!.getBoundingClientRect()];
    let p: { x: number; y: number; r: number; /** Botão comprido: a luz acompanha o formato dele. */ l?: number; a?: number };
    this.apaga();
    if (alvo === 'ela' || alvo === 'lago') p = this.t.ponto(alvo);
    else {
      let b = $(alvo);
      if (!b) return;
      if (this.t.guarda(b)) { b = $('#puxador')!; guardado = true; }
      b.classList.add('daaula');
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const q = b.getBoundingClientRect();
      p = { x: q.left + q.width / 2, y: q.top + q.height / 2, r: Math.max(q.width, q.height) * 0.56 + 6, ...(guardado ? { l: q.width + 20, a: q.height + 20 } : {}) };
    }
    const puxa = !!l.arrasta && !fora && !guardado;
    foco.style.cssText = `left:${p.x - ui.left}px;top:${p.y}px;width:${p.l ?? p.r * 2}px;height:${p.a ?? p.r * 2}px${p.a ? ';border-radius:36px' : ''}`;
    foco.className = puxa ? 'on leve' : 'on';
    mao.style.left = `${p.x - ui.left}px`;
    mao.style.top = `${Math.min(p.y, ui.height - 66)}px`;
    const e = this.t.ponto('ela');
    mao.style.setProperty('--dx', `${e.x - p.x}px`);
    mao.style.setProperty('--dy', `${e.y - p.y}px`);
    mao.className = puxa ? 'arrasta' : alvo === 'ela' ? 'esfrega' : 'toca';
  }
}
