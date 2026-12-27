/**
 * Arrumar para a escola (e, de noite, para dormir: banho, dentes e oração): uma faixa com poucos passos no lugar das medidas, um de cada vez. Os cuidados são os que já existem
 * (banho, dentes, comida); a farda e a mochila são daqui e vestem por cima da roupa dela, que volta sozinha depois.
 * Tudo pode ser pulado: tocar noutro passo vai direto nele, a escolinha no fim da faixa leva do jeito que ela estiver.
 */
import './arrumar.css';
import type { Estado, Parte } from './dados';
import { doDia } from './jornada';
import type { Rumo } from './ganhar';
import { I } from './icones';
import type { Lugar } from './cenarios';
import { parte } from './relogio';
import type { Som } from './som';

type Id = 'banho' | 'dentes' | 'cafe' | 'farda' | 'mochila' | 'orar';
export type Modo = 'escola' | 'noite';
interface Passo { id: Id; nome: string; foto: string; fala: string; rumo: Rumo }
export interface Quarto {
  e: Estado; som: Som; bebe(): boolean; fala(id: string): unknown; onde(): Lugar;
  /** Leva ao lugar e mostra o que tocar. */ leva(r: Rumo): void; cortina(f: () => void, l: Lugar): void;
  /** Está sem nada na frente e sem falar: pode seguir. */ livre(): boolean; /** Sem nada na frente: o toque da criança vale mesmo no meio de uma fala. */ calma(): boolean;
  premio(xp: number, motivo: string): void; veste(): void; vestiu(): void; bandeja(): void;
  /** Todos os passos feitos, ou foi do jeito que estava. */ pronta(tudo: boolean, modo: Modo): void;
}
const arte = (id: string) => `./arte/i/${id}.webp`;
/** Ninguém tocou em nada por este tempo (segundos): a faixa vai embora sozinha. */
const ESQUECEU = 150;

export const visto = (e: Estado, k: string) => !!doDia(e).viu?.includes(k);
const marca = (e: Estado, k: string) => { const v = (doDia(e).viu ??= []); if (!v.includes(k)) v.push(k); };
/** Orou neste dia dela? De noite só conta a oração da noite. */
export const orouHoje = (e: Estado): boolean => visto(e, `orou_${e.rel.d}${parte(e) === 'noite' ? 'n' : ''}`);
/** O que falta antes de dormir. Bebê não escova sozinho. */
export const faltaNoite = (e: Estado, bebe: boolean): Id[] => (['banho', 'dentes', 'orar'] as const).filter((id) => !(id === 'dentes' && bebe) && !visto(e, `${id === 'orar' ? 'orou' : id}_${e.rel.d}n`));

export class Arrumar {
  ativa = false;
  modo: Modo = 'escola';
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
  /** A farda fica no lugar da roupa; colar, asas e mochila de passeio também saem, senão atravessam a camisa. */
  traje(usa: Partial<Record<Parte, string>>): Partial<Record<Parte, string>> {
    return { ...usa, ...(this.farda ? { corpo: this.roupa, pescoco: undefined, costas: undefined } : {}), ...(this.mochila ? { costas: 'mochila_escola' } : {}) };
  }

  private daNoite(): Passo[] {
    const P: Partial<Record<Id, Passo>> = {
      banho: { id: 'banho', nome: 'Banho', foto: arte('banho'), fala: 'no_banho', rumo: { lugar: 'banho', toca: '[data-ferramenta=esponja]' } },
      dentes: { id: 'dentes', nome: 'Dentes', foto: arte('escova'), fala: 'ar_dentes', rumo: { lugar: 'banho', toca: '#b-escovar', ja: true } },
      orar: { id: 'orar', nome: 'Orar', foto: arte('orar'), fala: 'no_orar', rumo: { lugar: 'quarto', toca: '#b-orar' } },
    };
    return faltaNoite(this.m.e, this.m.bebe()).map((id) => P[id]!);
  }
  private daManha(): Passo[] {
    const { e } = this.m, bebe = this.m.bebe(), l: Passo[] = [];
    if (e.banho < 70) l.push({ id: 'banho', nome: 'Banho', foto: arte('banho'), fala: 'ar_banho', rumo: { lugar: 'banho', toca: '[data-ferramenta=esponja]' } });
    // bebê não escova sozinho: o caminho dele é mais curto
    if (!bebe && !doDia(e).viu?.includes(`dentes_${e.rel.d}`)) l.push({ id: 'dentes', nome: 'Dentes', foto: arte('escova'), fala: 'ar_dentes', rumo: { lugar: 'banho', toca: '#b-escovar', ja: true } });
    if (e.fome <= 88 && bebe) l.push({ id: 'cafe', nome: 'Mamadeira', foto: './fotos/d_mama.webp', fala: 'ar_mama', rumo: { lugar: 'cozinha', toca: '#b-mama' } });
    else if (e.fome <= 88) l.push({ id: 'cafe', nome: 'Café', foto: arte('fome'), fala: 'ar_cafe', rumo: { lugar: 'cozinha', toca: `[data-comida=${e.moedas < 6 ? 'alface' : 'banana'}]` } });
    l.push({ id: 'farda', nome: 'Farda', foto: this.retrato('farda'), fala: 'ar_farda', rumo: { lugar: 'quarto', toca: '#b-farda' } });
    l.push({ id: 'mochila', nome: 'Mochila', foto: this.retrato('mochila'), fala: 'ar_mochila', rumo: { lugar: 'quarto', toca: '#b-mochila' } });
    return l;
  }
  comeca(modo: Modo = 'escola'): void {
    if (this.ativa) return;
    this.modo = modo;
    const l = modo === 'noite' ? this.daNoite() : this.daManha();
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
    this.faixa.innerHTML = `${this.passos.map((x) => `<button data-passo="${x.id}" aria-label="${x.nome}"><img src="${x.foto}" alt=""><i>${I.certo}</i></button>`).join('')}<button id="b-ir-escola" aria-label="${this.modo === 'noite' ? 'Ir dormir' : 'Ir para a escola'}"><img src="${this.fim}" alt=""></button><button id="b-arruma-sai" aria-label="Deixar para depois">${I.fechar}</button>`;
    this.faixa.querySelectorAll<HTMLElement>('[data-passo]').forEach((b) => { b.onclick = () => { this.m.som.toque(); const x = this.passos.find((q) => q.id === b.dataset.passo)!; if (!x.feito) this.mostra(x); }; });
    this.faixa.querySelector<HTMLElement>('#b-ir-escola')!.onclick = () => { this.m.som.toque(); this.vaiEscola(); };
    this.faixa.querySelector<HTMLElement>('#b-arruma-sai')!.onclick = () => { this.m.som.toque(); this.sai(); };
    this.pinta();
  }
  private get fim(): string { return this.modo === 'noite' ? arte('sono') : './fotos/d_escola.webp'; }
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
    this.m.pronta(tudo, this.modo);
  }
  /** Aconteceu alguma coisa no jogo: era o passo de agora? */
  viu(q: string): void {
    const { e } = this.m, k = ({ escovou: 'dentes', limpou: 'banho', orou: 'orou' } as Record<string, string>)[q];
    if (k) { marca(e, `${k}_${e.rel.d}`); if (parte(e) === 'noite') marca(e, `${k}_${e.rel.d}n`); }
    if (!this.ativa) return;
    this.parada = 0;
    const id = ({ limpou: 'banho', escovou: 'dentes', comeu: 'cafe', mamou: 'cafe', farda: 'farda', mochila: 'mochila', orou: 'orar' } as Record<string, Id>)[q], x = this.passos.find((p) => p.id === id);
    if (!x || x.feito) return;
    x.feito = true;
    this.m.som.sino(1318);
    this.m.premio(1, 'passo');
    this.pinta();
    if (!this.atual) { void this.m.fala(this.modo === 'noite' ? 'no_pronta' : 'ar_pronta'); this.segue(2.6); } else this.segue(q === 'comeu' || q === 'mamou' ? 2.4 : 1.4);
  }
  /** No quarto, na hora de se vestir, a fila de baixo mostra só o que falta pôr; com tudo pronto, o botão da escola. */
  botoes(l: Lugar): boolean {
    if (!this.ativa || l !== 'quarto') return false;
    const noite = this.modo === 'noite', b = document.querySelector<HTMLElement>('#bandeja')!, vestir = noite ? [] : (['farda', 'mochila'] as const).filter((id) => !this[id]);
    const quer = vestir.length ? vestir.map((id) => `b-${id}`) : this.atual ? [] : ['b-ja-vou'];
    if (!quer.length) return false;
    // os botões certos já estão na tela: ficam quietos (refazer a fila fazia tudo sumir e cair de novo, e o toque se perdia)
    if ([...b.children].map((x) => x.id).join() === quer.join()) return true;
    if (!vestir.length) {
      b.innerHTML = `<button class="acao verde" id="b-ja-vou"><img src="${this.fim}" alt=""><span>${noite ? 'Dormir' : 'Escola'}</span></button>`;
      b.querySelector<HTMLElement>('#b-ja-vou')!.onclick = () => { this.m.som.toque(); this.vaiEscola(); };
      return true;
    }
    b.innerHTML = vestir.map((id) => `<button class="item grande" id="b-${id}"><img src="${this.retrato(id)}" alt="" draggable="false"><span>${id === 'farda' ? 'Farda' : 'Mochila'}</span></button>`).join('');
    for (const id of vestir) b.querySelector<HTMLElement>(`#b-${id}`)!.onclick = () => this.poe(id);
    return true;
  }
  private retrato(id: 'farda' | 'mochila'): string { return `./fotos/d_${id === 'farda' ? this.roupa : 'mochila_escola'}.webp`; }
  /** Veste no meio da voltinha, e o botão que já serviu sai. Tocou enquanto ela ainda chegava ou falava: espera um instante, não ignora. */
  private poe(id: 'farda' | 'mochila', vez = 0): void {
    if (this[id] || !this.ativa || this.m.onde() !== 'quarto') return;
    if (!this.m.calma()) { if (vez < 20) setTimeout(() => this.poe(id, vez + 1), 150); return; }
    this[id] = true;
    document.querySelector(`#bandeja #b-${id}`)?.remove();
    this.m.vestiu();
    setTimeout(() => this.m.veste(), 240);
    this.viu(id);
    this.m.bandeja();
  }
  passo(dt: number): void {
    if (!this.ativa) return;
    if (this.vai && this.m.livre() && (this.espera -= dt) <= 0) { const f = this.vai; this.vai = null; f(); }
    // esqueceu dela, em qualquer passo (até com a escova na mão): a faixa vai embora sozinha
    if ((this.parada += dt) > ESQUECEU) this.sai();
  }
}
