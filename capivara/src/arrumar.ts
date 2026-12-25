/**
 * Arrumar para a escola: uma faixa com poucos passos no lugar das medidas, um de cada vez. Os cuidados são os que já existem
 * (banho, dentes, comida); a farda e a mochila são daqui e vestem por cima da roupa dela, que volta sozinha depois.
 * Tudo pode ser pulado: tocar noutro passo vai direto nele, a escolinha no fim da faixa leva do jeito que ela estiver.
 */
import './arrumar.css';
import { achaRoupa } from './catalogo';
import type { Estado, Parte } from './dados';
import { doDia } from './jornada';
import { foto } from './foto';
import type { Rumo } from './ganhar';
import { I } from './icones';
import type { Lugar } from './cenarios';
import type { Som } from './som';

type Id = 'banho' | 'dentes' | 'cafe' | 'farda' | 'mochila';
interface Passo { id: Id; nome: string; foto: string; fala: string; rumo: Rumo }
export interface Quarto {
  e: Estado; som: Som; bebe(): boolean; fala(id: string): unknown; onde(): Lugar;
  /** Leva ao lugar e mostra o que tocar. */ leva(r: Rumo): void; cortina(f: () => void, l: Lugar): void;
  /** Está sem nada na frente e sem falar: pode seguir. */ livre(): boolean; /** Sem nada na frente: o toque da criança vale mesmo no meio de uma fala. */ calma(): boolean;
  premio(xp: number, motivo: string): void; veste(): void; vestiu(): void; bandeja(): void;
  /** Todos os passos feitos, ou foi do jeito que estava. */ pronta(tudo: boolean): void;
}
const arte = (id: string) => `./arte/i/${id}.webp`;
/** Ninguém tocou em nada por este tempo (segundos): a faixa vai embora sozinha. */
const ESQUECEU = 150;

export class Arrumar {
  ativa = false;
  /** O que ela já está vestindo da escola. */
  farda = false;
  mochila = false;
  private passos: (Passo & { feito: boolean })[] = [];
  private faixa = document.createElement('div');
  private parada = 0;
  /** Segundos até ela ir para o próximo passo. */
  private espera = 0;
  private vai: (() => void) | null = null;

  constructor(private readonly m: Quarto) {
    this.faixa.id = 'arruma';
    document.querySelector('#ui header')!.append(this.faixa);
  }
  private get roupa(): string { return this.m.e.sexo === 'menino' ? 'farda_menino' : 'farda_menina'; }
  /** A farda e a mochila vão por cima do que ela estava usando. */
  traje(usa: Partial<Record<Parte, string>>): Partial<Record<Parte, string>> {
    return { ...usa, ...(this.farda ? { corpo: this.roupa, pescoco: undefined } : {}), ...(this.mochila ? { costas: 'mochila_escola' } : {}) };
  }

  comeca(): void {
    if (this.ativa) return;
    const { e } = this.m, bebe = this.m.bebe(), l: Passo[] = [];
    if (e.banho < 70) l.push({ id: 'banho', nome: 'Banho', foto: arte('banho'), fala: 'ar_banho', rumo: { lugar: 'banho', toca: '[data-ferramenta=esponja]' } });
    // bebê não escova sozinho: o caminho dele é mais curto
    if (!bebe && !doDia(e).viu?.includes(`dentes_${e.rel.d}`)) l.push({ id: 'dentes', nome: 'Dentes', foto: arte('escova'), fala: 'ar_dentes', rumo: { lugar: 'banho', toca: '#b-escovar', ja: true } });
    if (e.fome <= 88 && bebe) l.push({ id: 'cafe', nome: 'Mamadeira', foto: './fotos/d_mama.webp', fala: 'ar_mama', rumo: { lugar: 'cozinha', toca: '#b-mama' } });
    else if (e.fome <= 88) l.push({ id: 'cafe', nome: 'Café', foto: arte('fome'), fala: 'ar_cafe', rumo: { lugar: 'cozinha', toca: `[data-comida=${e.moedas < 6 ? 'alface' : 'banana'}]` } });
    l.push({ id: 'farda', nome: 'Farda', foto: `peca:${this.roupa}`, fala: 'ar_farda', rumo: { lugar: 'quarto', toca: '#b-farda' } });
    l.push({ id: 'mochila', nome: 'Mochila', foto: 'peca:mochila_escola', fala: 'ar_mochila', rumo: { lugar: 'quarto', toca: '#b-mochila' } });
    this.passos = l.map((x) => ({ ...x, feito: false }));
    this.ativa = true;
    this.parada = this.espera = 0;
    this.vai = null;
    document.body.classList.add('arrumando');
    this.monta();
    this.segue(0.2);
  }
  /** Fecha a faixa. `tira`: devolve a roupa de antes também. */
  sai(tira = true): void {
    if (tira && (this.farda || this.mochila)) { this.farda = this.mochila = false; this.m.veste(); }
    if (!this.ativa) return;
    this.ativa = false;
    this.vai = null;
    document.body.classList.remove('arrumando');
    this.faixa.innerHTML = '';
    if (this.m.onde() === 'quarto') this.m.bandeja();
  }
  /** Fez todos os passos? */
  get pronta(): boolean { return this.ativa && !this.atual; }
  private get atual() { return this.passos.find((x) => !x.feito); }

  private monta(): void {
    this.faixa.innerHTML = `${this.passos.map((x) => `<button data-passo="${x.id}" aria-label="${x.nome}">${x.foto.startsWith('peca:') ? `<img data-peca="${x.foto.slice(5)}" alt="">` : `<img src="${x.foto}" alt="">`}<i>${I.certo}</i></button>`).join('')}<button id="b-ir-escola" aria-label="Ir para a escola"><img src="./fotos/d_escola.webp" alt=""></button><button id="b-arruma-sai" aria-label="Deixar para depois">${I.fechar}</button>`;
    this.faixa.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => foto(i, achaRoupa(i.dataset.peca!)!));
    this.faixa.querySelectorAll<HTMLElement>('[data-passo]').forEach((b) => { b.onclick = () => { this.m.som.toque(); const x = this.passos.find((q) => q.id === b.dataset.passo)!; if (!x.feito) this.mostra(x); }; });
    this.faixa.querySelector<HTMLElement>('#b-ir-escola')!.onclick = () => { this.m.som.toque(); this.vaiEscola(); };
    this.faixa.querySelector<HTMLElement>('#b-arruma-sai')!.onclick = () => { this.m.som.toque(); this.sai(); };
    this.pinta();
  }
  private pinta(): void {
    const a = this.atual;
    for (const x of this.passos) { const b = this.faixa.querySelector(`[data-passo=${x.id}]`)!; b.classList.toggle('foi', x.feito); b.classList.toggle('vez', x === a); }
    this.faixa.querySelector('#b-ir-escola')!.classList.toggle('vez', !a);
  }
  /** Mostra um passo: diz o que é, leva ao lugar e acende o que tocar. */
  private mostra(x: Passo): void {
    this.parada = 0;
    this.vai = null;
    void this.m.fala(x.fala);
    if (this.m.onde() === 'quarto' && x.rumo.lugar === 'quarto') this.m.bandeja();
    this.m.leva(x.rumo);
  }
  private segue(daqui = 1.4): void {
    this.espera = daqui;
    const x = this.atual;
    this.vai = x ? () => this.mostra(x) : () => this.vaiEscola();
  }
  private vaiEscola(): void {
    if (!this.ativa || !this.m.calma()) return;
    const tudo = !this.atual;
    this.sai(false);
    this.m.pronta(tudo);
  }
  /** Aconteceu alguma coisa no jogo: era o passo de agora? */
  viu(q: string): void {
    if (q === 'escovou') { const v = (doDia(this.m.e).viu ??= []); const d = `dentes_${this.m.e.rel.d}`; if (!v.includes(d)) v.push(d); }
    if (!this.ativa) return;
    this.parada = 0;
    const id = ({ limpou: 'banho', escovou: 'dentes', comeu: 'cafe', mamou: 'cafe', farda: 'farda', mochila: 'mochila' } as Record<string, Id>)[q], x = this.passos.find((p) => p.id === id);
    if (!x || x.feito) return;
    x.feito = true;
    this.m.som.sino(1318);
    this.m.premio(1, 'passo');
    this.pinta();
    if (!this.atual) { void this.m.fala('ar_pronta'); this.segue(2.6); } else this.segue(q === 'comeu' || q === 'mamou' ? 2.4 : 1.4);
  }
  /** No quarto, na hora de se vestir, a fila de baixo mostra a farda e a mochila. */
  botoes(l: Lugar): boolean {
    if (!this.ativa || l !== 'quarto' || !this.passos.some((x) => !x.feito && (x.id === 'farda' || x.id === 'mochila'))) return false;
    const b = document.querySelector<HTMLElement>('#bandeja')!, itens: ['farda' | 'mochila', string, string][] = [['farda', 'Farda', this.roupa], ['mochila', 'Mochila', 'mochila_escola']];
    b.innerHTML = itens.map(([id, nome, peca]) => `<button class="item grande" id="b-${id}"${this[id] ? ' disabled' : ''}><img data-peca="${peca}" alt=""><span>${nome}</span></button>`).join('');
    b.querySelectorAll<HTMLImageElement>('[data-peca]').forEach((i) => foto(i, achaRoupa(i.dataset.peca!)!));
    for (const [id] of itens) b.querySelector<HTMLElement>(`#b-${id}`)!.onclick = () => {
      if (this[id] || !this.m.calma()) return;
      this[id] = true;
      this.m.veste();
      this.m.vestiu();
      this.viu(id);
      this.m.bandeja();
    };
    return true;
  }
  passo(dt: number): void {
    if (!this.ativa) return;
    if (this.vai && this.m.livre() && (this.espera -= dt) <= 0) { const f = this.vai; this.vai = null; f(); }
    // esqueceu dela, em qualquer passo (até com a escova na mão): a faixa vai embora sozinha
    if ((this.parada += dt) > ESQUECEU) this.sai();
  }
}
