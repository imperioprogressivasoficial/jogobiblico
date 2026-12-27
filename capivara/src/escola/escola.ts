/**
 * A escola: uma aula tem cinco acertos, e o que ela errou volta mais adiante. São dois jeitos de estudar: as contas, letras, horas e moedas
 * inventadas na hora, que ajustam a dificuldade sozinhas (`aula`), e as aulas prontas de cada matéria (`licao`, textos em materias/).
 */
import { seguro } from '../texto';
import type { Capivara } from '../capivara';
import type { Estado } from '../dados';
import { anota } from '../diario';
import { DEGRAUS, faixaDe, responde, saber, type Materia } from '../esperto';
import type { Som } from '../som';
import { pergunta, type Pergunta } from './perguntas';
import { DISCIPLINAS, desenho, perguntas, trilhaDe, type Aula, type Disciplina } from './aulas';
import { trilhas } from './trilha';
import { hoje, quanto } from '../dinheiro';
import { I } from '../icones';
import { marco, type Momentos } from './momentos';
import './escola.css';
import './trilha.css';
import './turma-na-tela.css';

export interface Sala {
  e: Estado; som: Som; capi: Capivara; fotos: Record<string, string>;
  fala(id: string, quem?: undefined, semBalao?: boolean): unknown; onde(): string; fechaJanela(): void; salva(): void; coracoes(n: number): void;
  /** Com `aula` na classe, a câmera sobe a turma para cima do cartão. */ cartao(html: string, classe?: string): HTMLElement; fim(titulo: string, moedas: number, foto: string, denovo: () => void, rotulo?: string, volta?: () => void): void; ganhou(o: string, xp: number, moedas: number, piso?: number): number; aviso(t: string): void;
  /** As festinhas de quem acerta. */ momentos: Momentos; /** O cartão descansa e a câmera mostra a turma inteira, até a próxima pergunta. */ respira(): void;
}
const um = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
/** Perguntas de uma aula; a escolinha do bebê é mais curta (dia.ts). */
const ACERTOS = 5;

export function escola(m: Sala) {
  const { e, som, capi } = m;
  const ajudante = { foto: (id: string) => `<img src="${m.fotos[id]}" alt="" draggable="false">`, nome: seguro(e.nome || 'A capibara') };

  /** Qual aula está valendo: sair e abrir outra matéria depressa não pode trazer a pergunta da anterior. */
  let qual = 0;
  /** A medalha desta aula, para o cartão do fim. */
  let medalha = '';
  /** Uma aula inteira: `nova` traz a próxima pergunta, `conta` sabe se ela acertou de primeira, e `pronto` recebe as estrelas (1 a 3). */
  function roda(certos: number, nova: (ultima: string) => Pergunta, conta: (ok: boolean) => void, pronto: (estrelas: number) => void): void {
    const eu = ++qual;
    /** Erradas esperando a vez de voltar: [pergunta, quantas faltam para ela]. */
    const volta: [Pergunta, number][] = [];
    let feitas = 0, dePrimeira = 0, seguidas = 0, ultima = '';
    const sabia = e.acertos;
    const ditas = new Set<string>();
    ajudante.nome = seguro(e.nome || 'A capibara');

    const proxima = (): void => {
      if (feitas === certos) { acaba(); return; }
      volta.forEach((v) => v[1]--);
      const k = volta.findIndex((v) => v[1] <= 0), repetida = k >= 0;
      const q = repetida ? volta.splice(k, 1)[0][0] : nova(ultima);
      ultima = q.chave;
      mostra(q, repetida);
    };

    const mostra = (q: Pergunta, repetida: boolean): void => {
      const opcoes = repetida ? q.opcoes.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : q.opcoes;
      const j = m.cartao(`<div class="bolinhas">${Array.from({ length: certos }, (_, i) => `<i class="${i < feitas ? 'foi' : ''}"></i>`).join('')}</div>${q.titulo ? `<p class="pede ${q.titulo.length > 46 ? 'longo' : ''}">${q.titulo}</p>` : ''}${q.voz?.length ? `<button class="ouvir" aria-label="Ouvir de novo">${I.som}</button>` : ''}<div class="quadro-negro">${q.meio}</div><div class="ajudinha" hidden>${q.ajuda ?? ''}</div><div class="opcoes ${q.larga ? 'emfila' : ''}">${opcoes.map((o) => `<button data-o="${o}" class="${desenho(o) ? 'desenho' : q.voz && o.length > 3 ? 'texto' : o.length > 3 ? 'comprida' : ''}">${desenho(o) || o}</button>`).join('')}</div>`, q.larga && /<(svg|img)/.test(q.meio) && opcoes.every((o) => o.length < 23) ? 'aula ao-lado' : 'aula');
      j.dataset.certo = q.certo;
      som.faz('giz');
      if (q.fala) void m.fala(q.fala);
      if (q.voz?.length) {
        // "Escute e toque na figura" é dito só na primeira vez; depois, vai direto na palavra
        diga(q.voz.length > 1 && ditas.has(q.voz[0]) ? q.voz.slice(1) : q.voz, j);
        ditas.add(q.voz[0]);
        j.querySelector<HTMLElement>('.ouvir')!.onclick = () => { som.cala(); diga(q.voz!, j); };
      }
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
            if (primeira) { conta(false); if (!repetida) volta.push([q, 2]); }
            primeira = false;
            seguidas = 0;
            return;
          }
          feito = true;
          feitas++;
          e.acertos++;
          if (primeira) { dePrimeira++; seguidas++; if (!repetida) conta(true); }
          if (!repetida) { anota(e, 'todas'); if (primeira) anota(e, 'certas'); }
          b.classList.add('acertou');
          const u = j.querySelector('.quadro-negro u');
          if (u) u.textContent = q.encaixa ?? q.certo;
          som.faz('certo', 1, [0, 2, 4, 7, 9][feitas - 1] ?? 0);
          capi.agir(um(['palmas', 'gira', 'comemora'] as const));
          const tudo = dePrimeira === certos, tres = seguidas === 3 && feitas < certos, festa = tudo || tres;
          if (q.sabe?.length) diga(q.sabe, j); else if (!festa) void m.fala(um(['certo1', 'certo2']));
          if (seguidas === 2 && feitas < certos) m.momentos.palmas();
          m.salva();
          const vale = () => eu === qual && j.classList.contains('aula') && m.onde() === 'escola';
          setTimeout(() => {
            if (!vale()) return;
            if (!festa) { proxima(); return; }
            // o cartão desce e a sala vira festa; quem fechar a aula no meio não é incomodado
            j.classList.add('descansa');
            m.respira();
            setTimeout(() => { if (vale()) proxima(); }, (tudo ? m.momentos.final() : m.momentos.surpresa()) * 1000);
          }, festa ? 1000 : 1500);
        };
      });
    };

    const acaba = (): void => {
      m.fechaJanela();
      som.esquece();
      capi.agir('comemora');
      m.coracoes(8);
      // a conta de tudo o que ela já acertou: cada medalha vem com um agrado para a despensa
      medalha = '';
      for (let n = sabia + 1; n <= e.acertos; n++) {
        const x = marco(n);
        if (!x) continue;
        e.despensa[x.ganha] = (e.despensa[x.ganha] ?? 0) + x.q;
        medalha = `<div class="marco"><img src="${m.fotos[x.ganha]}" alt=""><p><strong>${n} respostas certas!</strong> Você ganhou ${x.nome}.</p></div>`;
      }
      const estrelas = dePrimeira >= certos ? 3 : dePrimeira >= certos * 0.6 ? 2 : 1;
      pronto(estrelas);
      som.estrelinhas(estrelas);
    };
    proxima();
  }
  /** A professora diz estas frases, uma depois da outra, enquanto a pergunta `j` estiver na tela. */
  async function diga(ids: string[], j: HTMLElement): Promise<void> {
    const certo = j.dataset.certo;
    for (const id of ids) {
      const s = await som.fala(`aula/${id}`, 1, () => {});
      if (id !== ids.at(-1)) await new Promise((r) => setTimeout(r, s * 1000 + 120));
      if (!j.classList.contains('aula') || j.dataset.certo !== certo) return;
    }
  }
  const premio = (n: number) => `<div class="simbolo letras">${Array.from({ length: 3 }, (_, i) => `<img src="./arte/i/m_estrela.webp" alt="" class="${i < n ? '' : 'falta'}">`).join('')}</div>`;

  function aula(tipo: Materia, certos = ACERTOS): void {
    const comecou = saber(e, tipo).n;
    roda(certos, (ultima) => pergunta(tipo, saber(e, tipo).n, ajudante, ultima), (ok) => { responde(e, tipo, ok); }, (estrelas) => {
      const s = saber(e, tipo), subiu = s.n > comecou;
      anota(e, 'aulas');
      m.fim(subiu ? 'Você avançou!' : 'Parabéns!', m.ganhou(tipo, 6, 2 + estrelas), `${premio(estrelas)}<p class="menor">${subiu ? `Agora vem: ${DEGRAUS[tipo][s.n]}.` : `Treinando: ${DEGRAUS[tipo][s.n]}.`}</p>${medalha}`, () => aula(tipo));
      if (subiu) som.faz('avanca');
      void m.fala(subiu ? 'esc_sobe' : 'licao', undefined, true);
    });
  }

  /* ---------- as aulas de cada matéria ---------- */
  /** Aula nova paga pelas estrelas, e nunca menos de 2 moedas; a que já tem 3 estrelas rende pouquinho. */
  const cheio = (a: Aula, estrelas: number) => (e.aulas[a.id] === 3 ? 2 : 2 + estrelas), piso = (a: Aula) => (e.aulas[a.id] ? 1 : 2);
  const caminho = trilhas({ e, som, cartao: m.cartao, fecha: m.fechaJanela, aviso: m.aviso, vale: (a) => (hoje(e).feitos.includes(`aula_${a.id}`) ? 0 : quanto(e, `aula_${a.id}`, cheio(a, 3), piso(a))), estuda: (a) => licao(a) });
  function licao(a: Aula, certos = ACERTOS): void {
    let fila: (() => Pergunta)[] = [];
    roda(certos, (ultima) => {
      let q: Pergunta;
      do { if (!fila.length) fila = perguntas(a, ajudante); q = fila.pop()!(); } while (q.chave === ultima && fila.length);
      return q;
    }, () => {}, (estrelas) => {
      const q = m.ganhou(`aula_${a.id}`, 6, cheio(a, estrelas), piso(a));
      e.aulas[a.id] = Math.max(e.aulas[a.id] ?? 0, estrelas);
      anota(e, 'aulas');
      m.salva();
      void trilhaDe(a.d).then((l) => {
        const seguinte = l.slice(l.findIndex((x) => x.id === a.id) + 1).find((x) => !e.aulas[x.id]);
        m.fim('Parabéns!', q, `${premio(estrelas)}<p class="menor">${a.nome}</p>${medalha}`, () => licao(seguinte ?? a), seguinte ? 'Próxima aula' : 'De novo', () => void caminho.abre(a.d));
        void m.fala('licao', undefined, true);
      });
    });
  }
  /** A aula do dia (dia.ts): cada dia é de uma matéria, na próxima aula que ela ainda não fez. */
  async function doDia(dia: number, certos?: number): Promise<void> {
    const d = DISCIPLINAS[dia % DISCIPLINAS.length].id as Disciplina, minha = faixaDe(e);
    try {
      const l = await trilhaDe(d), minhas = l.filter((a) => a.faixa === minha);
      if (m.onde() === 'escola') licao(minhas.find((a) => !e.aulas[a.id]) ?? um(minhas), certos);
    } catch { if (m.onde() === 'escola') aula(dia % 2 ? 'letra' : 'conta', certos); }
  }
  return { aula, /** Abre uma aula pelo id ('ciencias.agua'). */ abre: async (id: string) => { const a = (await trilhaDe(id.split('.')[0] as Disciplina)).find((x) => x.id === id); if (a) licao(a); }, doDia, materias: caminho.materias };
}
