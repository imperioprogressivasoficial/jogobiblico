/** A raposa que dava susto: sete capítulos, um por dia. A criança ajuda a Faísca a descobrir que ser do bem é mais gostoso. */

/** Nível em que ela aparece pela primeira vez. */
export const COMECA = 3;
export interface Capitulo { id: string; nome: string; /** O que a criança aprende, em poucas palavras. */ licao: string; moedas: number; verso: [texto: string, ref: string] }
export const CAPITULOS: Capitulo[] = [
  { id: 'susto', nome: 'O susto', licao: 'Quando dá medo, a gente respira.', moedas: 30, verso: ['Quando eu tiver medo, colocarei a minha confiança em ti.', 'Salmos 56:3'] },
  { id: 'pegadas', nome: 'As pegadas', licao: 'Quem procura com calma encontra.', moedas: 35, verso: ['Busquem, e encontrarão.', 'Mateus 7:7'] },
  { id: 'luz', nome: 'A luz e o monstro', licao: 'Todo mundo sente medo às vezes.', moedas: 40, verso: ['O Senhor é a minha luz e a minha salvação.', 'Salmos 27:1'] },
  { id: 'toca', nome: 'A toca', licao: 'Paciência também é carinho.', moedas: 45, verso: ['Vençam o mal com o bem.', 'Romanos 12:21'] },
  { id: 'devolver', nome: 'Devolver', licao: 'Errou? Devolve e pede desculpa.', moedas: 50, verso: ['Sejam bondosos uns para com os outros.', 'Efésios 4:32'] },
  { id: 'vontade', nome: 'A vontade de aprontar', licao: 'Dá para mudar de ideia antes.', moedas: 60, verso: ['O fruto do Espírito é amor, alegria, paz, paciência.', 'Gálatas 5:22'] },
  { id: 'festa', nome: 'O susto do bem', licao: 'Todo mundo pode começar de novo.', moedas: 200, verso: ['Eis que todas as coisas se tornaram novas.', '2 Coríntios 5:17'] },
];
export const QUANTOS = CAPITULOS.length;

export interface EstadoRaposa {
  /** Quantos capítulos já foram. */ cap: number;
  /** O dia do último capítulo: o próximo só no outro dia. */ dia: string;
  /** O dia em que já foi chamada. */ viu: string;
  /** Depois de amiga: o dia da última visita e quantas foram. */ veio: string; n: number;
}
export const raposaNova = (): EstadoRaposa => ({ cap: 0, dia: '', viu: '', veio: '', n: 0 });
const data = (v: unknown): string => (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : '');
const int = (v: unknown, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(b, Math.floor(v))) : 0);
export function lerRaposa(v: unknown): EstadoRaposa {
  const q = (v && typeof v === 'object' ? v : {}) as Partial<EstadoRaposa>;
  return { cap: int(q.cap, QUANTOS), dia: data(q.dia), viu: data(q.viu), veio: data(q.veio), n: int(q.n, 99999) };
}
/** Virou amiga: a história toda já passou. */
export const amigaDela = (s: EstadoRaposa): boolean => s.cap >= QUANTOS;
/** O capítulo de hoje, ou `null` (nível baixo, já foi um hoje, ou acabou). */
export const doDia = (s: EstadoRaposa, nivel: number, hoje: string): Capitulo | null => (nivel < COMECA || amigaDela(s) || s.dia === hoje ? null : CAPITULOS[s.cap]);
