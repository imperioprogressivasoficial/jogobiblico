/** O que cada criança já sabe. O jogo sobe ou desce a dificuldade de cada matéria sozinho, sem nota e sem castigo. */
import type { Estado } from './dados';

export type Materia = 'conta' | 'letra' | 'hora' | 'troco';
export interface Saber { /** Degrau de agora. */ n: number; /** Acertos de primeira e erros seguidos neste degrau. */ bons: number; ruins: number; certas: number; total: number }

/** Faixas de idade (nunca a data de nascimento: não é preciso saber mais que isto). */
export const IDADES = ['Até 5', '6 a 8', '9 a 12'] as const;
export const FIGURAS = ['capi', 'ovelha', 'coelho', 'leao', 'jumento', 'tartaruga'] as const;
export const DEGRAUS: Record<Materia, string[]> = {
  conta: ['contar até 4', 'contar até 6', 'contar até 9', 'juntar até 5', 'somar até 10', 'tirar até 10', 'somar e tirar até 20', 'contas até 100', 'tabuada do 2, do 5 e do 10', 'tabuada do 3, do 4 e do 6', 'tabuada do 7, do 8 e do 9', 'dividir', 'resolver probleminhas'],
  letra: ['a primeira letra', 'letras parecidas', 'o primeiro pedacinho', 'o pedacinho que falta', 'ler palavras', 'contar as sílabas', 'palavras com X e CH', 'S, SS, Ç, Z, G e J', 'o plural', 'os contrários', 'os acentos'],
  hora: ['hora cheia', 'meia hora', 'quinze minutos', 'de 5 em 5 minutos', 'que horas serão'],
  troco: ['contar moedas', 'somar moedas', 'moedas maiores', 'dar o troco', 'troco de duas compras'],
};
export const NOME_MATERIA: Record<Materia, string> = { conta: 'Contas', letra: 'Letras', hora: 'Relógio', troco: 'Dinheiro' };
const COMECO: Record<Materia, [number, number, number]> = { conta: [0, 3, 8], letra: [0, 2, 6], hora: [0, 0, 2], troco: [0, 1, 2] };
const MATERIAS = Object.keys(DEGRAUS) as Materia[];

const inteiro = (v: unknown, max: number, pad = 0) => (Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v as number))) : pad);
export const faixaDe = (e: Pick<Estado, 'idade'>): 0 | 1 | 2 => (e.idade === 1 || e.idade === 2 ? e.idade : 0);
export function saber(e: Estado, m: Materia): Saber {
  return (e.escola[m] ??= { n: COMECO[m][faixaDe(e)], bons: 0, ruins: 0, certas: 0, total: 0 });
}
/** Conta uma resposta. Três de primeira seguidas sobem um degrau; dois erros seguidos descem um. Devolve o que mudou. */
export function responde(e: Estado, m: Materia, dePrimeira: boolean): -1 | 0 | 1 {
  const s = saber(e, m);
  s.total++;
  if (dePrimeira) { s.certas++; s.bons++; s.ruins = 0; } else { s.ruins++; s.bons = 0; }
  if (s.bons >= 3 && s.n < DEGRAUS[m].length - 1) { s.n++; s.bons = 0; return 1; }
  if (s.ruins >= 2 && s.n > 0) { s.n--; s.ruins = 0; return -1; }
  return 0;
}
/** Trocou de idade: cada matéria recomeça do ponto certo para a faixa nova. */
export function mudaIdade(e: Estado, idade: number): void {
  if (e.idade === idade) return;
  e.idade = idade;
  for (const m of MATERIAS) if (e.escola[m]) Object.assign(e.escola[m]!, { n: COMECO[m][faixaDe(e)], bons: 0, ruins: 0 });
}
/** Arruma o que veio salvo: valor estranho vira o padrão. */
export function lerEsperto(s: Partial<Estado>): Pick<Estado, 'idade' | 'foto' | 'escola' | 'aulas' | 'uso'> {
  const aulas = Object.fromEntries(Object.entries(s.aulas && typeof s.aulas === 'object' ? s.aulas : {}).filter(([k, n]) => /^[a-z]{4,10}\.[a-z0-9]{2,14}$/.test(k) && [1, 2, 3].includes(n)));
  const escola: Estado['escola'] = {}, uso: Estado['uso'] = {};
  for (const m of MATERIAS) {
    const v = s.escola?.[m];
    if (v && typeof v === 'object') { const total = inteiro(v.total, 1e6); escola[m] = { n: inteiro(v.n, DEGRAUS[m].length - 1), bons: inteiro(v.bons, 3), ruins: inteiro(v.ruins, 2), certas: Math.min(total, inteiro(v.certas, 1e6)), total }; }
  }
  if (s.uso && typeof s.uso === 'object') for (const [d, v] of Object.entries(s.uso)) if (/^\d{4}-\d\d-\d\d$/.test(d)) uso[d] = inteiro(v, 86400);
  return { idade: [0, 1, 2].includes(s.idade as number) ? s.idade! : -1, foto: (FIGURAS as readonly string[]).includes(s.foto ?? '') ? s.foto! : '', escola, aulas, uso };
}

const dois = (n: number) => String(n).padStart(2, '0');
export const diaDe = (d = new Date()) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
let sobra = 0;
/** Tempo de jogo de cada dia, para o adulto ver. Guarda só as duas últimas semanas. */
export function contaUso(e: Estado, dt: number): void {
  if ((sobra += Math.min(dt, 1)) < 5) return;
  const d = diaDe();
  if (!(d in e.uso)) for (const v of Object.keys(e.uso).sort().slice(0, -13)) delete e.uso[v];
  e.uso[d] = (e.uso[d] ?? 0) + sobra;
  sobra = 0;
}
