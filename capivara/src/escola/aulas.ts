/**
 * As aulas da escola: nove matérias, cada uma com a sua trilha. Os textos ficam em materias/*.ts, um bloco por aula:
 *
 *   # faixa id figura Nome da aula              faixa 0 = até 5 anos (só figura e voz), 1 = 6 a 8, 2 = 9 a 12
 *   pergunta|certa|errada|errada|figura         a figura é opcional
 *   c pergunta|certas|erradas                   sorteia uma certa e duas erradas (separadas por espaço)
 *   w figura palavra_em_inglês tradução         ouvir e achar a figura, ou ver a figura e achar a palavra
 *   s pergunta|lista em ordem                   o que vem depois?
 *   g materia grau                              a conta inventada na hora (perguntas.ts)
 *
 * Mudou uma pergunta? A voz dela é outra: rode ferramentas/vozes_aulas.py. Figura nova: ferramentas/figuras_aulas.py.
 */
import type { Materia } from '../esperto';
import { pergunta, type Ajudante, type Pergunta } from './perguntas';

export const DISCIPLINAS = [
  { id: 'portugues', nome: 'Português', foto: '📖' }, { id: 'matematica', nome: 'Matemática', foto: '🧮' }, { id: 'ingles', nome: 'Inglês', foto: '🇺🇸' },
  { id: 'ciencias', nome: 'Ciências', foto: '🔬' }, { id: 'historia', nome: 'História', foto: '🏛️' }, { id: 'geografia', nome: 'Geografia', foto: '🌎' },
  { id: 'arte', nome: 'Artes', foto: '🎨' }, { id: 'corpo', nome: 'Saúde', foto: '⚽' }, { id: 'biblia', nome: 'Bíblia', foto: '🕊️' },
] as const;
export type Disciplina = (typeof DISCIPLINAS)[number]['id'];
/** `id` é "ciencias.agua": é com ele que as estrelas ficam guardadas, então não muda mais. */
export interface Aula { id: string; d: Disciplina; faixa: 0 | 1 | 2; foto: string; nome: string; linhas: string[] }
/** Quantas são, para contar antes de elas chegarem (o teste confere). */
export const TOTAL = 164;

const TEXTOS: Record<Disciplina, () => Promise<{ default: string }>> = {
  portugues: () => import('./materias/portugues'), matematica: () => import('./materias/matematica'), ingles: () => import('./materias/ingles'),
  ciencias: () => import('./materias/ciencias'), historia: () => import('./materias/historia'), geografia: () => import('./materias/geografia'),
  arte: () => import('./materias/arte'), corpo: () => import('./materias/corpo'), biblia: () => import('./materias/biblia'),
};
let vozes = new Set<string>();
export const VOZES = () => [...vozes];
const feitas = new Map<Disciplina, Promise<Aula[]>>();
/** A trilha de uma matéria, na ordem. Só chega quando a criança abre a matéria. */
export function trilhaDe(d: Disciplina): Promise<Aula[]> {
  const pronta = feitas.get(d) ?? Promise.all([TEXTOS[d](), import('./vozes.json')]).then(([t, v]) => {
    vozes = new Set(v.default);
    const l: Aula[] = [];
    for (const linha of t.default.trim().split('\n')) {
      if (!linha.startsWith('# ')) { l.at(-1)!.linhas.push(linha); continue; }
      const [, faixa, id, foto, ...nome] = linha.split(' ');
      l.push({ id: `${d}.${id}`, d, faixa: Number(faixa) as 0 | 1 | 2, foto, nome: nome.join(' '), linhas: [] });
    }
    return l;
  });
  pronta.catch(() => feitas.delete(d)); // sem sinal: tenta de novo da próxima vez
  feitas.set(d, pronta);
  return pronta;
}

/** Até onde a criança pode ir: tudo que é das idades antes da dela, e as três próximas que ainda não fez. */
export function abertas(l: Aula[], estrelas: Record<string, number>, faixa: 0 | 1 | 2): Set<string> {
  const s = new Set(l.filter((a) => a.faixa < faixa || estrelas[a.id]).map((a) => a.id));
  for (const a of l.filter((x) => !s.has(x.id)).slice(0, 3)) s.add(a.id);
  return s;
}
/* ---------- figuras e vozes ---------- */
const FIGURA = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9]\uFE0F\u20E3)/u;
const pedacos = (t: string) => [...new Intl.Segmenter().segment(t)].map((x) => x.segment);
/** As figuras de um texto feito só de desenhos (ou nada, se for palavra). */
export const desenho = (t: string): string => (FIGURA.test(t) ? pedacos(t).map((g) => `<img src="./aulas/${[...g].map((x) => x.codePointAt(0)!).filter((x) => x !== 0xfe0f).map((x) => x.toString(16)).join('-')}.webp" alt="${g}" draggable="false">`).join('') : '');
/** O nome do arquivo da voz de uma frase (o mesmo cálculo está em ferramentas/vozes_aulas.py). */
export function codigo(t: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}
const voz = (...t: string[]) => t.map(codigo).filter((c) => vozes.has(c));
/** Sem a voz da palavra não há o que escutar: aí ela lê. */
const LEIA = 'Leia a palavra em inglês e toque na figura.';
export const OUVE = 'Escute a palavra em inglês e toque na figura.', DIGA = 'Como se diz em inglês?';

/* ---------- as perguntas ---------- */
const mistura = <T>(l: readonly T[]) => l.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Todas as perguntas que esta aula pode fazer, embaralhadas. As contas (`g`) são inventadas na hora. */
export function perguntas(a: Aula, ajuda: Ajudante): (() => Pergunta)[] {
  const palavras = a.linhas.filter((l) => l.startsWith('w ')).map((l) => { const [, foto, en, pt] = l.split(' '); return { foto, en: en.replace(/_/g, ' '), pt: pt.replace(/_/g, ' ') }; });
  let ultima = '';
  const pronta = (pede: string, certo: string, erradas: string[], meio = ''): Pergunta => {
    const opcoes = mistura([certo, ...mistura(erradas).slice(0, 2)]);
    return { chave: pede + certo, fala: '', voz: voz(pede), titulo: pede, meio, opcoes, certo, larga: !FIGURA.test(certo) && opcoes.some((o) => o.length > 3) };
  };
  return mistura(a.linhas.flatMap((l): (() => Pergunta)[] => {
    if (l.startsWith('g ')) {
      const [, m, grau] = l.split(' ');
      return Array.from({ length: 9 }, () => () => { const q = pergunta(m as Materia, Number(grau), ajuda, ultima); ultima = q.chave; return q; });
    }
    if (l.startsWith('c ')) {
      const [pede, sim, nao] = l.slice(2).split('|');
      return sim.split(' ').map((certo) => () => pronta(pede, certo, nao.split(' ')));
    }
    if (l.startsWith('s ')) {
      const [pede, tudo] = l.slice(2).split('|'), fila = tudo.split(' ');
      return fila.slice(0, -1).map((x, i) => () => pronta(pede, fila[i + 1], mistura([fila[i + 2], fila[i - 1], fila[i + 3], fila[i - 2]].filter((y) => y && y !== x && y !== fila[i + 1])), `<div class="continha">${x}</div>`));
    }
    if (l.startsWith('w ')) {
      const p = palavras[a.linhas.filter((x) => x.startsWith('w ')).indexOf(l)], outras = palavras.filter((x) => x !== p);
      return [() => {
        const diz = voz(`en:${p.en}`);
        // quem ainda não lê sempre ouve a palavra e acha a figura; os maiores também fazem o contrário
        if (!a.faixa || Math.random() < 0.5) return { ...pronta(diz.length ? OUVE : LEIA, p.foto, outras.map((x) => x.foto), `<div class="continha ingles">${p.en}</div>`), voz: diz.length ? [...voz(OUVE), ...diz] : [] };
        return { ...pronta(DIGA, p.en, outras.map((x) => x.en), `<div class="figura">${desenho(p.foto)}</div><p class="dica">${p.pt}</p>`), larga: true, sabe: diz };
      }];
    }
    const [pede, certo, e1, e2, foto] = l.split('|');
    return [() => pronta(pede, certo, [e1, e2], foto ? `<div class="figura">${desenho(foto)}</div>` : '')];
  }));
}
