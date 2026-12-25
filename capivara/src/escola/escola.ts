/** A escola: uma aula tem cinco acertos. O que ela errou volta mais adiante, e a dificuldade se ajusta sozinha. */
import { seguro } from '../texto';
import type { Capivara } from '../capivara';
import type { Estado } from '../dados';
import { DEGRAUS, responde, saber, type Materia } from '../esperto';
import type { Som } from '../som';
import { pergunta, type Pergunta } from './perguntas';
import './escola.css';

export interface Sala {
  e: Estado; som: Som; capi: Capivara; fotos: Record<string, string>;
  fala(id: string, quem?: undefined, semBalao?: boolean): unknown; onde(): string; fechaJanela(): void; salva(): void; coracoes(n: number): void;
  cartao(html: string, classe?: string): HTMLElement; fim(titulo: string, moedas: number, foto: string, denovo: () => void): void; ganhou(o: string, xp: number, moedas: number): number;
}
const um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
/** Perguntas de uma aula; a escolinha do bebê é mais curta (dia.ts). */
const ACERTOS = 5;

export function escola(m: Sala) {
  const { e, som, capi } = m;
  const ajudante = { foto: (id: string) => `<img src="${m.fotos[id]}" alt="" draggable="false">`, nome: seguro(e.nome || 'A capibara') };

  /** Qual aula está valendo: sair e abrir outra matéria depressa não pode trazer a pergunta da anterior. */
  let qual = 0;
  function aula(tipo: Materia, certos = ACERTOS): void {
    const eu = ++qual;
    /** Erradas esperando a vez de voltar: [pergunta, quantas faltam para ela]. */
    const volta: [Pergunta, number][] = [];
    const comecou = saber(e, tipo).n;
    let feitas = 0, dePrimeira = 0, ultima = '';
    ajudante.nome = seguro(e.nome || 'A capibara');

    const proxima = (): void => {
      if (feitas === certos) { acaba(); return; }
      volta.forEach((v) => v[1]--);
      const k = volta.findIndex((v) => v[1] <= 0), repetida = k >= 0;
      const q = repetida ? volta.splice(k, 1)[0][0] : pergunta(tipo, saber(e, tipo).n, ajudante, ultima);
      ultima = q.chave;
      mostra(q, repetida);
    };

    const mostra = (q: Pergunta, repetida: boolean): void => {
      const opcoes = repetida ? q.opcoes.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : q.opcoes;
      const j = m.cartao(`<div class="bolinhas">${Array.from({ length: certos }, (_, i) => `<i class="${i < feitas ? 'foi' : ''}"></i>`).join('')}</div>${q.titulo ? `<p class="pede">${q.titulo}</p>` : ''}<div class="quadro-negro">${q.meio}</div><div class="ajudinha" hidden>${q.ajuda ?? ''}</div><div class="opcoes ${q.larga ? 'emfila' : ''}">${opcoes.map((o) => `<button data-o="${o}" class="${o.length > 3 ? 'comprida' : ''}">${o}</button>`).join('')}</div>`, 'aula');
      j.dataset.certo = q.certo;
      som.faz('giz');
      void m.fala(q.fala);
      let primeira = true, feito = false;
      j.querySelectorAll<HTMLButtonElement>('[data-o]').forEach((b) => {
        b.onclick = () => {
          if (feito) return;
          if (b.dataset.o !== q.certo) {
            b.classList.add('errou');
            b.disabled = true;
            som.faz('errado');
            capi.negar();
            void m.fala('quase');
            if (q.ajuda) { j.querySelector<HTMLElement>('.ajudinha')!.hidden = false; som.faz('dica'); }
            // conta um erro por pergunta, e ela volta daqui a duas (só uma vez)
            if (primeira) { responde(e, tipo, false); if (!repetida) volta.push([q, 2]); }
            primeira = false;
            return;
          }
          feito = true;
          feitas++;
          if (primeira) { dePrimeira++; if (!repetida) responde(e, tipo, true); }
          b.classList.add('acertou');
          const u = j.querySelector('.quadro-negro u');
          if (u) u.textContent = q.encaixa ?? q.certo;
          som.faz('certo', 1, [0, 2, 4, 7, 9][feitas - 1] ?? 0);
          capi.agir(um(['palmas', 'gira', 'comemora'] as const));
          void m.fala(um(['certo1', 'certo2']));
          m.salva();
          setTimeout(() => { if (eu === qual && j.classList.contains('aula') && m.onde() === 'escola') proxima(); }, 1500);
        };
      });
    };

    const acaba = (): void => {
      const s = saber(e, tipo), subiu = s.n > comecou;
      m.fechaJanela();
      som.esquece();
      capi.agir('comemora');
      m.coracoes(8);
      const estrelas = dePrimeira >= certos ? 3 : dePrimeira >= certos * 0.6 ? 2 : 1;
      m.fim(subiu ? 'Você avançou!' : 'Parabéns!', m.ganhou(tipo, 6, 2 + estrelas), `<div class="simbolo letras">${Array.from({ length: 3 }, (_, i) => `<img src="./arte/i/m_estrela.webp" alt="" class="${i < estrelas ? '' : 'falta'}">`).join('')}</div><p class="menor">${subiu ? `Agora vem: ${DEGRAUS[tipo][s.n]}.` : `Treinando: ${DEGRAUS[tipo][s.n]}.`}</p>`, () => aula(tipo));
      som.estrelinhas(estrelas);
      if (subiu) som.faz('avanca');
      void m.fala(subiu ? 'esc_sobe' : 'licao', undefined, true);
    };
    proxima();
  }
  return { aula };
}
