/* Ela conversa: pergunta se a criança já tomou café, chama para o joguinho preferido e responde perguntas em desenho.
   Quem aprende os horários e os gostos é aprende.ts; aqui fica só a conversa na tela. Tudo no aparelho, com falas já gravadas. */
import './conversa.css';
import { HABITOS, convida, convidou, pergunta, preferido, respondeu, type Habito, type Rotina } from './aprende';
import { deixaPassar } from './educa';
import { I } from './icones';
import type { Som } from './som';

/** O que a criança pode perguntar. São desenhos: quem ainda não lê também conversa. */
export const PERGUNTAS: { id: string; nome: string; fala: string; foto: string }[] = [
  { id: 'comer', nome: 'Por que comer bem?', fala: 'ro_porque_comer', foto: 'fome' },
  { id: 'agua', nome: 'Por que beber água?', fala: 'ro_porque_agua', foto: 'agua' },
  { id: 'dormir', nome: 'Por que dormir?', fala: 'ro_porque_dormir', foto: 'sono' },
  { id: 'dentes', nome: 'Por que escovar os dentes?', fala: 'ro_porque_dentes', foto: 'escova' },
  { id: 'gosta', nome: 'Do que você gosta?', fala: 'ro_gosta', foto: 'alegria' },
  { id: 'medo', nome: 'Você sente medo?', fala: 'ro_medo', foto: 'abraco' },
  { id: 'moedas', nome: 'Como ganho moedas?', fala: 'ro_moedas', foto: 'moeda' },
  { id: 'ajuda', nome: 'Tenho um problema', fala: 'ro_adulto', foto: 'conversar' },
  { id: 'outra', nome: 'Outra pergunta', fala: 'ro_nao_sei', foto: 'luz' },
];
/** A aba "Conversar" do quadro da medalha. */
export const telaConversa = (foto: (id: string) => string): string => `<div class="perguntas">${PERGUNTAS.map((p) => `<button data-pergunta="${p.id}"><img src="${foto(p.foto)}" alt=""><strong>${p.nome}</strong></button>`).join('')}</div><p>Pergunte para mim!</p>`;

export interface Casa {
  e: { habitos: Rotina; aprendeu: boolean };
  som: Som;
  texto(id: string): string;
  fala(id: string): unknown;
  foto(id: string): string;
  /** O joguinho existe e está aberto para esta criança. */
  temJogo(id: string): boolean;
  fotoJogo(id: string): string;
  /** Ela comemora a boa notícia. */
  oba(): void;
  bebe(): void;
  joga(id: string): void;
  /** Ela tem uma coisa para fazer junto ou quer saber do dia: chama e devolve verdadeiro. */
  amiga?(): boolean;
  salva(): void;
}
export class Conversa {
  /** Está perguntando: o resto do jogo espera. */
  aberto = false;
  /** Segundos de brincadeira até a próxima conversa. */
  private falta = 25;
  private convidei = false;
  constructor(private readonly p: Casa) {}

  /** `livre`: ninguém está fazendo nada e não há outra janela aberta. */
  passo(dt: number, livre: () => boolean): void {
    if (this.aberto || !this.p.e.aprendeu) return;
    this.falta -= Math.min(dt, 1);
    if (this.falta > 0) return;
    if (!livre()) { this.falta = 3; return; }
    const h = pergunta(this.p.e);
    if (h) { this.falta = 9 * 60; this.habito(h); return; }
    if (this.p.amiga?.()) { this.falta = 9 * 60; return; }
    const j = this.convidei ? '' : preferido(this.p.e, this.p.temJogo);
    this.falta = 60;
    if (!j) return;
    this.convidei = true; // uma vez por visita
    if (convida(this.p.e)) { this.falta = 9 * 60; this.convite(j); }
  }
  habito(h: Habito): void {
    const x = HABITOS[h], { p } = this, agua = h === 'agua';
    this.cartao(p.foto(x.foto), x.fala, agua ? 'Vamos!' : 'Já!', agua ? 'Agora não' : 'Ainda não', (v) => {
      respondeu(p.e, h, agua && v === false ? null : v);
      if (v && agua) p.bebe();
      else if (v) { p.oba(); void p.fala(x.sim); }
      else if (v === false && x.nao) void p.fala(x.nao);
    });
  }
  convite(id: string): void {
    const { p } = this;
    this.cartao(p.fotoJogo(id), 'ro_preferido', 'Vamos!', 'Agora não', (v) => { convidou(p.e, v === true); if (v) p.joga(id); });
  }
  /** Uma pergunta de fora daqui, no mesmo cartão. */
  pede(foto: string, fala: string, sim: string, nao: string, deu: (v: boolean | null) => void): void { if (!this.aberto) this.cartao(foto, fala, sim, nao, deu); }
  private cartao(foto: string, fala: string, sim: string, nao: string, deu: (v: boolean | null) => void): void {
    const { p } = this;
    this.aberto = true;
    const d = document.createElement('div');
    d.id = 'conselho';
    d.className = 'pergunta';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-labelledby', 'co-fala');
    d.innerHTML = `<div class="papo"><button class="redondo fechar" data-c="x" aria-label="Fechar">${I.fechar}</button><img src="${foto}" alt=""><h2 id="co-fala">${p.texto(fala)}</h2><button class="acao verde" data-c="sim"><span>${sim}</span></button><button class="acao azul" data-c="nao"><span>${nao}</span></button></div>`;
    document.body.append(d);
    document.body.classList.add('conversando');
    deixaPassar(d);
    d.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => {
      b.onclick = () => {
        if (!this.aberto) return;
        this.aberto = false;
        document.body.classList.remove('conversando');
        d.remove();
        p.som.toque();
        deu(b.dataset.c === 'x' ? null : b.dataset.c === 'sim');
        p.salva();
      };
    });
    p.som.faz('dica');
    void p.fala(fala);
  }
  /** O botão voltar do Android fecha sem responder. */
  fecha(): void { document.querySelector<HTMLElement>('#conselho.pergunta [data-c=x]')?.click(); }
}
