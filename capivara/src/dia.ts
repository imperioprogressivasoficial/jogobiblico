/** O dia da capibara na tela: o relógio que chama, o convite para a escola, o caminho até lá e a volta. As horas moram em relogio.ts. */
import './relogio.css';
import { Arrumar, faltaNoite, type Quarto } from './arrumar';
import type { Lugar } from './cenarios';
import type { Estado, Parte } from './dados';
import type { Rumo } from './ganhar';
import { trancado } from './estrada';
import * as rel from './relogio';
import type { Som } from './som';

/** O convite usa o mesmo papinho dos conselhos (educa.ts). */
export interface Convite { fala: string; porque: string; foto: string; certo: string; outro: string }
export interface Agenda {
  e: Estado; som: Som; bebe(): boolean; onde(): Lugar; fala(id: string): unknown;
  /** A professora recebe com alegria; avisa quando acaba de falar. */ professora(): Promise<unknown>;
  /** Nada na frente, nem fala: pode chamar a criança. */ livre(): boolean; /** Nada na frente. */ calma(): boolean;
  /** Já passou da aulinha e está dentro do jogo. */ valendo(): boolean;
  /** Os convites aparecem sozinhos? (nos testes, só quando pedem) */ sozinho: boolean;
  convite(c: Convite, sim: () => void): void; ganhos(): void; leva(r: Rumo): void; cortina(f: () => void, l: Lugar): void; vai(l: Lugar): void; dorme(): void; /** Vai para a cama sem mais perguntas. */ deita(tudo: boolean): void;
  premio(xp: number, motivo: string): number; veste(): void; vestiu(): void; bandeja(): void; salva(): void;
  /** A figura e o nome do tempo de agora. */ ceu(): [string, string] | null;
  /** Começa a aula de hoje. */ aula(curta: boolean): void; cartao(titulo: string, moedas: number, foto: string, casa: () => void): void;
}
const CASA: Lugar[] = ['cozinha', 'banho', 'quarto', 'quintal'];
const CONVITES: Record<rel.Chamado, Convite> = {
  escola: { fala: 'rel_escola', porque: 'Hoje tem aula com a professora Lili.', foto: './fotos/d_escola.webp', certo: 'Vamos!', outro: 'Agora não' },
  passeio: { fala: 'rel_passeio', porque: 'Sábado não tem escola.', foto: './fotos/q_gangorra.webp', certo: 'Vamos!', outro: 'Agora não' },
  igreja: { fala: 'rel_igreja', porque: 'Domingo é dia de cantar e agradecer.', foto: './fe/biblia.webp', certo: 'Vamos!', outro: 'Agora não' },
  dormir: { fala: 'rel_noite', porque: 'Quem dorme bem acorda forte.', foto: './arte/i/sono.webp', certo: 'Vamos dormir', outro: 'Só mais um pouquinho' },
};

/** O despertador na tela: a figura é 3D (objetos-dia.ts) e o ponteiro gira por cima. */
function mostrador(toca: () => void, ceu: () => [figura: string, nome: string] | null): { mostra(e: Estado): void; soa(sim: boolean): void } {
  const b = document.createElement('button');
  b.id = 'b-relogio';
  b.innerHTML = '<span><img src="./fotos/d_relogio.webp" alt="" draggable="false"><i></i></span><em></em><b></b>';
  b.onclick = toca;
  document.querySelector('#ui')!.append(b);
  const ponteiro = b.querySelector('i')!, texto = b.querySelector('b')!, tempo = b.querySelector('em')!;
  let antes = '';
  return {
    mostra(e) {
      const g = Math.round(rel.giro(e) * 180) * 2, h = Math.floor(rel.horas(e)), c = ceu(), agora = `${g}|${h}|${c?.[0]}`;
      if (agora === antes) return; // só mexe na tela quando o ponteiro anda
      antes = agora;
      ponteiro.style.rotate = `${g}deg`;
      texto.textContent = `${h}h`;
      if (tempo.dataset.t !== (c?.[0] ?? '')) { tempo.dataset.t = c?.[0] ?? ''; tempo.innerHTML = c ? `<img src="${c[0]}" alt="">` : ''; }
      b.dataset.parte = rel.parte(e);
      b.setAttribute('aria-label', `São ${h} horas de ${rel.SEMANA[rel.semana(e)]}${c ? `, ${c[1].toLowerCase()}` : ''}. Ver o que fazer`);
    },
    soa: (sim) => b.classList.toggle('soa', sim),
  };
}

export function ligaDia(m: Agenda) {
  const { e } = m, relogio = mostrador(toca, m.ceu);
  const arruma = new Arrumar({ ...m, premio: (xp, motivo) => void m.premio(xp, motivo), pronta: (tudo, modo) => { if (modo === 'noite') m.deita(tudo); else m.cortina(() => { arrumada = tudo; veio = true; m.vai('escola'); }, 'escola'); } } as Quarto);
  /** Chegou com tudo pronto: ganha o bônus. `veio`: pelo caminho do relógio, e aí a aula começa sozinha. */
  let arrumada = false, veio = false;
  /** Está na escola no horário: falta a aula. */
  let naAula = false, olha = 0, abre = 0;

  function convida(q: rel.Chamado): void {
    rel.chamou(e, q);
    m.convite(CONVITES[q], () => {
      if (q === 'escola') arruma.comeca();
      else if (q === 'dormir' && faltaNoite(e, m.bebe()).length) arruma.comeca('noite');
      else if (q === 'dormir') m.leva({ lugar: 'quarto', toca: '#b-dormir', ja: true });
      else { e.rel.foi = true; m.leva({ lugar: q === 'igreja' ? 'igreja' : rel.semana(e) && e.rel.d % 2 && !trancado(e, 'praia') ? 'praia' : 'parque' }); }
      m.salva();
    });
  }
  /** Tocou no relógio: se tem um chamado esperando, é ele; se não, mostra o que fazer. */
  function toca(): void {
    m.som.toque();
    if (!m.calma() || arruma.ativa) return;
    if (rel.parte(e) !== 'manha' && rel.aberta(e) && m.onde() !== 'escola') convida(rel.programa(e) as rel.Chamado);
    else if (rel.parte(e) === 'noite') convida('dormir');
    else m.ganhos();
  }
  /** Mudou de lugar: a farda só serve em casa, enquanto ela se arruma, e na escola. Devolve `true` se a professora é quem fala. */
  function chega(l: Lugar): boolean {
    naAula = false;
    if (l !== 'escola') {
      arrumada = veio = false;
      if (!(arruma.ativa && (CASA.includes(l) || l === 'vila'))) arruma.sai();
      return false;
    }
    if (arruma.ativa) { veio = true; arrumada = arruma.pronta; arruma.sai(false); }
    if (!m.valendo() || !rel.aberta(e) || rel.programa(e) !== 'escola') return false;
    naAula = true;
    const aqui = () => naAula && m.onde() === 'escola';
    setTimeout(() => {
      if (!aqui()) return;
      if (arrumada) { arrumada = false; m.premio(2, 'pronta'); }
      const comeca = (resta = 16) => { if (!veio || !aqui()) return; if (m.livre()) { veio = false; m.aula(m.bebe()); } else if (resta) setTimeout(comeca, 400, resta - 1); };
      void m.professora().then(() => setTimeout(comeca, 250));
    }, 1100);
    return true;
  }
  return {
    arruma, chega,
    /** O cartão da escola na tela das moedas. */
    escola(): void { if (m.onde() === 'escola') m.aula(m.bebe()); else convida('escola'); },
    get noite() { return rel.parte(e) === 'noite'; },
    abriu(fora: number): void { rel.abriu(e, fora); relogio.mostra(e); },
    /** Acordou: se era noite, é um dia novo. */
    acordou(): void { if (rel.parte(e) === 'noite') { rel.amanhece(e); relogio.mostra(e); } },
    traje: (usa: Partial<Record<Parte, string>>) => arruma.traje(usa),
    /** Terminou uma aula. Se era a escola de hoje, vem o dinheirinho e a volta para casa. */
    formou(moedas: number, foto: string): boolean {
      if (!naAula) return false;
      naAula = false;
      const q = m.premio(6, 'escola');
      rel.voltou(e);
      relogio.mostra(e);
      m.salva();
      m.cartao('Que aula boa!', moedas + q, foto, () => { m.cortina(() => m.vai('quarto'), 'quarto'); setTimeout(() => { if (m.onde() === 'quarto' && m.livre()) void m.fala('ar_voltei'); }, 2400); });
      return true;
    },
    passo(dt: number, dormindo: boolean): void {
      if (!m.valendo()) return;
      arruma.passo(dt);
      // enquanto ela se arruma, estuda ou dorme, o relógio espera
      if (!arruma.ativa && !naAula && !dormindo) rel.anda(e, dt);
      if ((olha -= dt) > 0) return;
      olha = 0.4;
      relogio.mostra(e);
      const q = rel.chama(e);
      relogio.soa(!arruma.ativa && !naAula && (!!q || (rel.aberta(e) && rel.parte(e) === 'escola' && m.onde() !== 'escola')));
      if (!q || !m.sozinho || !m.livre() || arruma.ativa || naAula) { abre = 0; return; }
      // primeiro o relógio balança e toca; o convite vem logo depois
      if (!abre) { abre = 3; m.som.despertador(); } else if (!--abre) convida(q);
    },
  };
}
export type Dia = ReturnType<typeof ligaDia>;
