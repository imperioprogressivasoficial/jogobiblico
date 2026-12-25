/** As telas de escolher a aula: primeiro a matéria, depois a trilha dela. */
import type { Estado } from '../dados';
import { faixaDe } from '../esperto';
import { I } from '../icones';
import type { Som } from '../som';
import { DISCIPLINAS, TOTAL, abertas, desenho, trilhaDe, type Aula, type Disciplina } from './aulas';

export interface Porta { e: Estado; som: Som; cartao(html: string, classe?: string): HTMLElement; fecha(): void; aviso(t: string): void; /** Quantas moedas esta aula paga agora. */ vale(a: Aula): number; estuda(a: Aula): void }
const PARTES = ['Para começar', 'Avançando', 'Craque'];
const feitas = (e: Estado, d?: Disciplina) => Object.keys(e.aulas).filter((k) => !d || k.startsWith(`${d}.`)).length;
/** O tamanho de cada trilha só se sabe depois de abrir: até lá, a barra usa este número (o teste confere). */
export const TAMANHO: Record<Disciplina, number> = { portugues: 27, matematica: 27, ingles: 22, ciencias: 20, historia: 14, geografia: 16, arte: 12, corpo: 13, biblia: 13 };

export function trilhas(p: Porta) {
  const { e, som } = p;
  let ultima: Disciplina | null = null;
  function materias(): void {
    void som.fala('povo_lili_escolhe', 1, () => {});
    const total = Math.min(TOTAL, feitas(e));
    const j = p.cartao(`<h2>Aulas</h2><p class="total">${total ? `<b>${total}</b> de ${TOTAL} aulas feitas` : 'Escolha uma matéria'}</p>
      <div class="disciplinas">${DISCIPLINAS.map((d) => { const n = Math.min(TAMANHO[d.id], feitas(e, d.id)); return `<button data-d="${d.id}">${desenho(d.foto)}<strong>${d.nome}</strong><i><u style="width:${(n / TAMANHO[d.id]) * 100}%"></u></i><em>${n} de ${TAMANHO[d.id]}</em></button>`; }).join('')}</div>`, 'escolhe');
    j.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => { b.onclick = () => { som.toque(); void abre(b.dataset.d as Disciplina); }; });
  }
  async function abre(d: Disciplina): Promise<void> {
    ultima = d;
    const nome = DISCIPLINAS.find((x) => x.id === d)!.nome;
    let l: Aula[];
    try { l = await trilhaDe(d); } catch { p.aviso('Sem internet agora. Tente de novo daqui a pouco!'); return; }
    if (ultima !== d) return;
    const pode = abertas(l, e.aulas, faixaDe(e)), vez = l.find((a) => a.faixa >= faixaDe(e) && !e.aulas[a.id])?.id ?? l.find((a) => !e.aulas[a.id])?.id;
    const j = p.cartao(`<button class="redondo volta" aria-label="Voltar">${I.volta}</button><h2>${nome}</h2><div class="trilha-aulas">${[0, 1, 2].map((f) => `<h3>${PARTES[f]}</h3><div>${l.filter((a) => a.faixa === f).map((a) => {
      const n = e.aulas[a.id] ?? 0, abre = pode.has(a.id);
      return `<button data-a="${a.id}" class="${abre ? '' : 'presa'} ${a.id === vez ? 'vez' : ''}">${desenho(a.foto)}<strong>${a.nome}</strong>${!abre ? `<span class="tranca">${I.cadeado}</span>` : n ? `<span class="ganhas">${[1, 2, 3].map((i) => `<img src="./arte/i/m_estrela.webp" alt="" class="${i <= n ? '' : 'falta'}">`).join('')}</span>` : `<span class="paga">${I.moeda}${p.vale(a)}</span>`}</button>`;
    }).join('')}</div>`).join('')}</div>`, 'escolhe');
    j.querySelector<HTMLElement>('.volta')!.onclick = () => { som.toque(); ultima = null; materias(); };
    j.querySelectorAll<HTMLElement>('[data-a]').forEach((b) => {
      b.onclick = () => {
        if (b.classList.contains('presa')) { som.nao(); p.aviso('Faça as aulas de antes para abrir esta!'); return; }
        som.toque();
        p.estuda(l.find((a) => a.id === b.dataset.a)!);
      };
    });
    j.querySelector<HTMLElement>('.vez')?.scrollIntoView({ block: 'center' });
  }
  return { materias, abre };
}
