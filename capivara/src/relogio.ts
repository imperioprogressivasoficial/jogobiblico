/**
 * O dia da capibara. O relógio é do jogo, não da parede: só anda enquanto a criança brinca, e cada visita começa de manhã.
 *
 * Um dia dela dura uns 19 minutos: manhã curtinha (para arrumar), escola, uma tarde comprida e a noite, que espera até ela
 * dormir. Dormiu à noite, amanhece o dia seguinte. Voltou antes de vinte minutos, o dia continua de onde parou.
 * De segunda a sexta tem escola (menos no primeiro dia de todos); sábado é dia de passear e domingo, de igreja.
 */
import type { Estado } from './dados';

export type Hora = 'manha' | 'escola' | 'tarde' | 'noite';
/** O que o relógio chama para fazer. */
export type Chamado = 'escola' | 'passeio' | 'igreja' | 'dormir';
/** [parte do dia, minutos de brincadeira, hora em que começa, hora em que termina] */
export const DIA: [Hora, number, number, number][] = [['manha', 1.25, 7, 8], ['escola', 6, 8, 12], ['tarde', 7, 12, 18], ['noite', 4.5, 18, 21]];
export const SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
/** Horas com o jogo fechado até amanhecer de novo. */
const VOLTA = 1 / 3;
type E = Pick<Estado, 'rel'>;
const comeca = (h: Hora): number => { let s = 0; for (const [p, m] of DIA) { if (p === h) break; s += m * 60; } return s; };
const FIM = DIA.reduce((s, x) => s + x[1] * 60, 0);

/** Em que pedaço do dia ela está, e quanto dele já passou (0 a 1). */
function onde(e: E): [number, number] {
  let s = e.rel.t;
  for (let i = 0; i < DIA.length; i++) { const d = DIA[i][1] * 60; if (s < d || i === DIA.length - 1) return [i, Math.min(1, s / d)]; s -= d; }
  return [3, 1];
}
export const parte = (e: E): Hora => DIA[onde(e)[0]][0];
/** A hora no relógio dela: 8.5 é oito e meia. */
export const horas = (e: E): number => { const [i, k] = onde(e); return DIA[i][2] + (DIA[i][3] - DIA[i][2]) * k; };
/** Volta do ponteiro (0 a 1): cada parte do dia ocupa um quarto do mostrador. */
export const giro = (e: E): number => { const [i, k] = onde(e); return (i + Math.min(0.98, k)) / 4; };
/** 0 é segunda; 5, sábado; 6, domingo. */
export const semana = (e: E): number => (Math.max(1, e.rel.d) - 1) % 7;

export function amanhece(e: E): void { e.rel = { d: e.rel.d + 1, t: 0, foi: false, viu: [] }; }
/** Abriu o jogo: começa um dia novo, ou continua o de agora há pouco. `fora`: horas com ele fechado. */
export function abriu(e: E, fora: number): void { if (!e.rel.d || fora > VOLTA) amanhece(e); }
/** Passou um tantinho de brincadeira. À noite o relógio para e espera ela dormir. */
export function anda(e: E, dt: number): void { e.rel.t = Math.min(FIM - 1, e.rel.t + dt); }

/** O que tem para fazer na hora da escola de hoje. */
export const programa = (e: E): Chamado | '' => (e.rel.d < 2 ? '' : semana(e) < 5 ? 'escola' : semana(e) === 5 ? 'passeio' : 'igreja');
/** Ainda dá para ir? Quem se adianta ou se atrasa é bem-vinda; só de noite é que não. */
export const aberta = (e: E): boolean => !!programa(e) && !e.rel.foi && parte(e) !== 'noite';
/** O chamado da vez, uma vez só por dia cada um. */
export function chama(e: E): Chamado | '' {
  const h = parte(e), q = h === 'noite' ? 'dormir' : h === 'escola' && !e.rel.foi ? programa(e) : '';
  return q && !e.rel.viu.includes(q) ? q : '';
}
export function chamou(e: E, q: Chamado): void { if (!e.rel.viu.includes(q)) e.rel.viu.push(q); }
/** Chegou da escola (ou do passeio): já é hora do almoço. */
export function voltou(e: E): void { e.rel.foi = true; e.rel.t = Math.max(e.rel.t, comeca('tarde')); }

/** O que se lê do disco pode vir de um jogo antigo ou estragado. */
export function lerRel(s: Partial<Estado>): Estado['rel'] {
  const r = s.rel as Partial<Estado['rel']> | undefined, n = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0);
  // quem já brincava antes de o relógio existir entra no segundo dia: já pode ir à escola
  if (!r || typeof r !== 'object') return { d: s.aprendeu ? 2 : 0, t: 0, foi: false, viu: [] };
  return { d: Math.floor(n(r.d, 1e5)), t: n(r.t, FIM - 1), foi: r.foi === true, viu: Array.isArray(r.viu) ? r.viu.filter((x) => typeof x === 'string').slice(0, 6) : [] };
}
