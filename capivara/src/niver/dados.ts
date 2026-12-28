/** O aniversário dela: a primeira festa vem logo no nível 3 e, daí em diante, toda semana ela faz mais um aninho. A festa espera a criança: ninguém perde aniversário. */
import { fase, nivel, type Estado } from '../dados';
import { diaDe } from '../esperto';
import type { Voz } from '../palco';
import { TEMAS, temaDe, type Tema } from './temas';
export { TEMAS, chapeuDe, temaDe, type Tema } from './temas';

export const COMECA = 3, SEMANA = 7;
/** Do bolo: o sabor dos dois andares, a cobertura e cada enfeite (qual e onde: x, y, z em centésimos). */
export interface Bolo { a: number; b: number; c: number; t: [q: number, x: number, y: number, z: number][] }
export interface EstadoNiver {
  /** Quantos anos já fez. */ n: number;
  /** O dia da próxima festa ('' antes da primeira). */ prox: string;
  /** O tema da festa que está no meio e até onde ela já foi. */ tema: string; parte: number;
  bolo: Bolo;
  /** O último desejo, para lembrar dele no outro ano. */ des: string;
  /** Os temas que já foram, do mais antigo para o mais novo. */ foi: string[];
  /** O dia em que ela já convidou para a festa. */ viu: string;
}
/** O que ela pode desejar: a figura e a palavra do botão. */
export const DESEJOS: Record<string, [string, string]> = {
  amigos: ['./arte/i/abraco.webp', 'Amigos'], saude: ['./arte/i/alegria.webp', 'Saúde'], saber: ['./aulas/1f4da.webp', 'Aprender'],
  viagem: ['./fotos/pr_aeroporto.webp', 'Viajar'], coragem: ['./arte/i/m_estrela.webp', 'Coragem'], paz: ['./arte/i/orar.webp', 'Paz'],
};
export const PARTES = ['balao', 'bolo', 'chega', 'canta', 'reparte', 'brinca', 'abre'] as const;

export const niverNovo = (): EstadoNiver => ({ n: 0, prox: '', tema: '', parte: 0, bolo: { a: 1, b: 0, c: 0, t: [] }, des: '', foi: [], viu: '' });
const int = (v: unknown, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : a);
const data = (v: unknown): string => (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : '');
export function lerNiver(v: unknown): EstadoNiver {
  const s = niverNovo(), q = (v && typeof v === 'object' ? v : {}) as Partial<EstadoNiver>, eTema = (x: unknown): x is string => TEMAS.some((t) => t.id === x);
  s.n = int(q.n, 0, 999); s.prox = data(q.prox); s.viu = data(q.viu); if (eTema(q.tema)) { s.tema = q.tema; s.parte = int(q.parte, 0, PARTES.length - 1); }
  if (typeof q.des === 'string' && Object.prototype.hasOwnProperty.call(DESEJOS, q.des)) s.des = q.des;
  if (Array.isArray(q.foi)) s.foi = [...new Set(q.foi.filter(eTema))];
  const b = q.bolo as Partial<Bolo> | undefined;
  if (b && typeof b === 'object') { s.bolo.a = int(b.a, 0, 2); s.bolo.b = int(b.b, 0, 2); s.bolo.c = int(b.c, 0, 3); if (Array.isArray(b.t)) s.bolo.t = b.t.filter((x) => Array.isArray(x) && x.length === 4 && x.every((y) => typeof y === 'number' && Math.abs(y) < 100)).slice(0, 24).map((x) => [int(x[0], 0, 5), x[1], x[2], x[3]]); }
  return s;
}

const dias = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const maisDias = (d: string, n: number): string => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
/** Quantos dias faltam (0: é hoje, e continua sendo até ter festa; -1: ela ainda é pequenininha). Relógio adiantado e depois acertado não deixa a festa longe. */
export function falta(e: Estado, hoje = diaDe()): number {
  if (nivel(e.xp) < COMECA) return -1;
  if (!e.niver.prox || e.niver.tema) return 0;
  return Math.max(0, Math.min(SEMANA, dias(hoje, e.niver.prox)));
}
/** Quantos anos ela vai fazer: uma jovem não faz um aninho. */
export const vaiFazer = (e: Estado): number => Math.max(e.niver.n + 1, [1, 5, 10][fase(e.xp)]);
/** Quem vem: os amigos que já chegaram e, para a festa não ficar vazia, a Filó e a Canela. */
export const convidados = (e: Estado, quantos = 4): Voz[] => ([['ovelha', 1], ['coelho', 3], ['leao', 5], ['jumento', 8], ['tartaruga', 1], ['ovelha2', 1]] as [Voz, number][]).filter(([, n]) => nivel(e.xp) >= n).map((x) => x[0]).slice(0, quantos);
/** Três temas para escolher: primeiro os que ainda não foram, depois os que foram há mais tempo. */
export function ofertas(e: Estado): Tema[] {
  const faltam = TEMAS.filter((t) => !e.niver.foi.includes(t.id)), l = [...faltam.sort((a, b) => ordem(e, a.id) - ordem(e, b.id)), ...e.niver.foi.map(temaDe)];
  return l.slice(0, 3);
}
/** Cada capibara tem a sua ordem, que não muda se fechar e abrir de novo. */
const ordem = (e: Estado, id: string): number => { let h = 7 + e.niver.n * 13; for (const c of `${e.nome}${id}`) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
export function festejou(e: Estado, hoje = diaDe()): { anos: number; repetido: boolean } {
  const s = e.niver, anos = vaiFazer(e), repetido = s.foi.includes(s.tema);
  s.n = anos; s.prox = maisDias(hoje, SEMANA); s.foi = [...s.foi.filter((x) => x !== s.tema), s.tema]; s.tema = ''; s.parte = 0;
  return { anos, repetido };
}
