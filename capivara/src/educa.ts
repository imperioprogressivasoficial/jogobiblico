/* Educação positiva. Antes de uma escolha que não faz bem, ela avisa com carinho, conta o porquê e mostra o jeito certo.
   Nunca dá bronca, não tira nada de ninguém e não repete demais; quando a criança escolhe bem, ela agradece. */
import './educa.css';
import type { Estado } from './dados';
import { doDia } from './jornada';
import type { Som } from './som';
import { saco } from './variar';

/** O que aparece no papinho. */
export interface Papo { fala: string; porque: string; foto: string; certo: string; outro?: string }
interface Conselho { fala: string; porque: string; certo: string; /** Figura do conselho. */ foto: string; /** Quem prefere seguir assim mesmo. Sem ele, só o jeito certo (segurança). */ outro?: string; /** Quantas vezes por dia. */ vezes: number; /** Para o resumo dos pais. */ nome: string; /** Já tem a sua própria resposta. */ calada?: boolean }
export const CONSELHOS = {
  dentes: { fala: 'ed_dentes', porque: 'Assim a cárie não chega perto.', certo: 'Escovar os dentes', foto: 'escova', outro: 'Só deitar', vezes: 2, nome: 'Escovar os dentes antes de dormir', calada: true },
  noite: { fala: 'ed_noite', porque: 'Assim o soninho é bem melhor.', certo: 'Vamos!', foto: 'sono', outro: 'Só deitar', vezes: 2, nome: 'Banho, dentes e oração antes de dormir', calada: true },
  doce: { fala: 'ed_doce', porque: 'Muito doce faz a barriga doer.', certo: 'Escolher uma fruta', foto: 'fome', outro: 'Só mais este', vezes: 3, nome: 'Trocar o doce por fruta' },
  cheia: { fala: 'ed_cheia', porque: 'Comer além da fome dói a barriga.', certo: 'Vamos brincar', foto: 'quintal', outro: 'Dar mais um pouco', vezes: 2, nome: 'Parar de comer sem fome' },
  suja: { fala: 'ed_suja', porque: 'Sujeira na comida deixa a gente doente.', certo: 'Tomar banho', foto: 'm_limpa', outro: 'Comer assim', vezes: 2, nome: 'Se limpar antes de comer' },
  doente: { fala: 'do_vamos', porque: 'Primeiro a gente sara, depois brinca.', certo: 'Ir ao médico', foto: 'z_maleta', outro: 'Agora não', vezes: 2, nome: 'Cuidar da saúde antes de brincar', calada: true },
  sono: { fala: 'ed_sono', porque: 'Quem dorme bem brinca melhor.', certo: 'Dormir um pouco', foto: 'sono', outro: 'Só uma partida', vezes: 2, nome: 'Descansar antes de brincar' },
  gasta: { fala: 'ed_gasta', porque: 'Moeda guardada ajuda depois.', certo: 'Guardar moedas', foto: 'fome', outro: 'Comprar mesmo assim', vezes: 2, nome: 'Guardar um pouco das moedas' },
  capacete: { fala: 'ed_capacete', porque: 'Se a gente cair, ele protege a cabeça.', certo: 'Pôr o capacete', foto: 'capacete', vezes: 9, nome: 'Usar capacete', calada: true },
  cinto: { fala: 'ed_cinto', porque: 'Ele segura a gente no banco.', certo: 'Pôr o cinto', foto: 'v_carro', vezes: 9, nome: 'Usar cinto', calada: true },
  pausa: { fala: 'ed_pausa', porque: 'Beba água e olhe pela janela. Eu espero!', certo: 'Vou descansar', foto: 'agua', outro: 'Só mais um pouquinho', vezes: 4, nome: 'Fazer uma pausa', calada: true },
  tarde: { fala: 'ed_tarde', porque: 'Quem dorme cedo cresce forte.', certo: 'Vou dormir', foto: 'sono', outro: 'Só mais um pouquinho', vezes: 1, nome: 'Dormir cedo', calada: true },
} satisfies Record<string, Conselho>;
export type Dica = keyof typeof CONSELHOS;
export const DOCES = ['picole', 'rosquinha', 'bolinho', 'bolo', 'sorvete'];
const MEIA_HORA = 30 * 60, MAIS_UM_POUCO = 15 * 60;

/** Cartão que o jogo abriu sozinho: fica acima da barra, e o toque num lugar passa por ele. Senão a criança toca no quintal e nada acontece. */
export function deixaPassar(d: HTMLElement): void {
  const alto = document.querySelector('nav')?.getBoundingClientRect();
  if (!alto?.height) return;
  d.classList.add('livre');
  d.style.setProperty('--barra', `${Math.round(innerHeight - alto.top)}px`);
  d.addEventListener('click', (ev) => {
    if (ev.target !== d) return;
    for (const x of document.elementsFromPoint(ev.clientX, ev.clientY)) { const b = x.closest<HTMLElement>('nav button'); if (b) { b.click(); return; } }
  });
}
export interface Casa { e: Estado; som: Som; texto(id: string): string; fala(id: string): unknown; foto(id: string): string; elogia(): void; salva(): void }
export class Educa {
  /** Está conversando: o resto do jogo espera a escolha. */
  aberto = false;
  /** Tempo seguido de brincadeira até ela propor uma pausa. */
  private ate = MEIA_HORA;
  constructor(private readonly p: Casa) {}
  private get dicas(): Record<string, number> { return (doDia(this.p.e).dicas ??= {}); }

  /** Conversa antes de seguir. Devolve falso quando não é hora de conselho: aí quem chamou segue normal. */
  aconselha(id: Dica, certo: () => void, segue?: () => void): boolean {
    const c: Conselho = CONSELHOS[id], { p } = this;
    if (this.aberto || !p.e.aprendeu || (this.dicas[id] ?? 0) >= c.vezes) return this.aberto;
    this.dicas[id] = (this.dicas[id] ?? 0) + 1;
    this.papo({ ...c, foto: p.foto(c.foto) }, (bom) => {
      const [boas, todas] = p.e.escolhas[id] ?? [0, 0];
      p.e.escolhas[id] = [boas + (bom ? 1 : 0), todas + 1];
      if (bom) p.elogia();
      p.salva();
      if (bom) { certo(); if (!c.calada) setTimeout(() => { if (!this.aberto) p.fala(saco('ed_boa', ['ed_boa1', 'ed_boa2', 'ed_boa3', 'ed_boa4'])); }, 900); } else segue?.();
    }, id !== 'cinto' && id !== 'capacete' && !document.querySelector('#janela.on')); // segurança não dá para pular; nos outros, o toque num lugar abre o lugar
    return true;
  }
  /** Um convite, que não é conselho (o relógio chamando para a escola): só os dois botões, sem contar escolha. */
  convite(c: Papo, sim: () => void): void { if (!this.aberto) this.papo(c, (bom) => { if (bom) sim(); }, true); }
  /** Foi para outro lugar com o cartão aberto: ele sai sem escolher nada. */
  sai(): void { if (this.livre) { this.aberto = this.livre = false; document.body.classList.remove('conversando'); document.querySelector('#conselho')?.remove(); } }
  private livre = false;
  private papo(c: Papo, escolheu: (certo: boolean) => void, livre = false): void {
    const { p } = this;
    this.aberto = true;
    const d = document.createElement('div');
    d.id = 'conselho';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-labelledby', 'ed-fala');
    d.innerHTML = `<div class="papo"><img src="${c.foto}" alt=""><div><h2 id="ed-fala">${p.texto(c.fala)}</h2><p>${c.porque}</p></div><button class="acao verde" data-e="certo"><span>${c.certo}</span></button>${c.outro ? `<button class="texto" data-e="outro">${c.outro}</button>` : ''}</div>`;
    document.body.append(d);
    document.body.classList.add('conversando');
    this.livre = livre;
    if (livre) deixaPassar(d);
    const fim = (bom: boolean) => {
      if (!this.aberto) return;
      this.aberto = this.livre = false;
      document.body.classList.remove('conversando');
      d.remove();
      p.som.toque();
      escolheu(bom);
    };
    d.querySelector<HTMLElement>('[data-e=certo]')!.onclick = () => fim(true);
    const outro = d.querySelector<HTMLElement>('[data-e=outro]');
    if (outro) outro.onclick = () => fim(false);
    p.som.faz('dica');
    p.fala(c.fala);
  }
  /** Doces de hoje. O terceiro já pede conversa. */
  doce(): number { return (this.dicas.n_doce = (this.dicas.n_doce ?? 0) + 1); }
  get doces(): number { return this.dicas.n_doce ?? 0; }

  /** Brincou meia hora seguida, ou já é noite de verdade: ela propõe parar um pouco. */
  relogio(dt: number, livre: () => boolean, pausa: () => void, dormir: () => void, hora = new Date().getHours()): void {
    if (this.aberto) return;
    this.ate -= Math.min(dt, 1);
    if (this.ate <= 0 && livre()) { this.ate = MAIS_UM_POUCO; this.aconselha('pausa', () => { this.ate = MEIA_HORA; pausa(); }); return; }
    if ((hora >= 21 || hora < 5) && !this.dicas.tarde && livre()) this.aconselha('tarde', dormir);
  }
}

/** Para os pais: que cuidados a criança já escolhe sozinha. */
export function boasEscolhas(e: Estado): string {
  const l = (Object.keys(CONSELHOS) as Dica[]).filter((k) => e.escolhas[k]?.[1]);
  if (!l.length) return '';
  const [b, t] = l.reduce(([x, y], k) => [x + e.escolhas[k][0], y + e.escolhas[k][1]], [0, 0]);
  return `<h3>Boas escolhas: ${b} de ${t}</h3><ul class="saberes">${l.map((k) => { const [x, y] = e.escolhas[k]; return `<li><strong>${CONSELHOS[k].nome}</strong><u><i style="width:${Math.round((x / y) * 100)}%"></i></u><em>${x} de ${y} vezes</em></li>`; }).join('')}</ul>`;
}
