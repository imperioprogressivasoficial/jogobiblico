/** O Príncipe não fala: ele late. Cada humor tem vários latidos (ritmo, tom e quantidade), e nunca sai o mesmo duas vezes seguidas. Quem explica o que ele quis dizer é a capibara. */
import type { Palco, Voz } from '../palco';
import type { Som } from '../som';
import { saco } from '../variar';
import type { LuluAtor } from './ator';
import type { Gesto, Lulu } from './lulu';

export type Latindo = 'feliz' | 'chama' | 'triste' | 'brinca' | 'conta' | 'curto' | 'duas' | 'um';
/** Gravações em domínio público (ferramentas/efeitos_bichos.py): dois latidos de filhote, um bem curtinho, o gemidinho e o ronco de brincadeira. */
const VOZ = { l: 'auau', m: 'uau', c: 'au', g: 'gane', r: 'ronrom' } as const;
/** Quanto demora para a boca abrir depois que a gravação começa. */
const ENTRA = { l: 0.05, m: 0.03, c: 0, g: 0, r: 0 } as const;
type Som1 = [qual: keyof typeof VOZ, quando: number, tom: number, vol: number];
interface Jeito { /** O que aparece no balão. */ t: string; s: Som1[]; /** Quanto dura tudo. */ seg: number; g?: Gesto }

const JEITOS: Record<Latindo, Record<string, Jeito>> = {
  feliz: {
    a: { t: 'Au, au!', s: [['l', 0, 1.16, 0.4], ['l', 0.32, 1.26, 0.44]], seg: 1.3 },
    b: { t: 'Au! Au, au!', s: [['m', 0, 1.14, 0.44], ['l', 0.52, 1.24, 0.34], ['l', 0.79, 1.32, 0.4]], seg: 1.7 },
    c: { t: 'Au, au, au!', s: [['m', 0, 1.1, 0.38], ['m', 0.27, 1.18, 0.4], ['m', 0.54, 1.28, 0.44]], seg: 1.6, g: 'pula' },
    d: { t: 'Au!', s: [['m', 0, 1.24, 0.46]], seg: 1.1, g: 'gira' },
  },
  chama: {
    a: { t: 'Au! … Au!', s: [['l', 0, 1.1, 0.42], ['l', 0.78, 1.18, 0.44]], seg: 1.7 },
    b: { t: 'Au, au! … Au!', s: [['l', 0, 1.14, 0.38], ['l', 0.29, 1.14, 0.38], ['m', 1.02, 1.16, 0.46]], seg: 2 },
    c: { t: 'Au, au!', s: [['m', 0, 1.02, 0.42], ['m', 0.44, 1.14, 0.44]], seg: 1.4 },
  },
  triste: {
    a: { t: 'Auuu…', s: [['g', 0, 0.96, 0.4]], seg: 1.5, g: 'uiva' },
    b: { t: 'Au… auuu…', s: [['c', 0, 0.9, 0.2], ['g', 0.5, 1.04, 0.36]], seg: 1.9 },
    c: { t: 'Auuu… auuu…', s: [['g', 0, 1.08, 0.34], ['g', 1, 0.92, 0.38]], seg: 2.3, g: 'uiva' },
  },
  brinca: {
    a: { t: 'Rrrr… au!', s: [['r', 0, 1.9, 0.2], ['m', 0.95, 1.2, 0.42]], seg: 1.8, g: 'reverencia' },
    b: { t: 'Au! Rrrr…', s: [['c', 0, 1.02, 0.38], ['r', 0.34, 2, 0.2]], seg: 1.7, g: 'reverencia' },
    c: { t: 'Rrr… au, au!', s: [['r', 0, 2.1, 0.18], ['c', 0.82, 1.06, 0.36], ['l', 1.06, 1.3, 0.38]], seg: 1.9, g: 'sacode' },
  },
  conta: {
    a: { t: 'Au, au! Au! Au, au, au!', s: [['l', 0, 1.14, 0.36], ['m', 0.3, 1.12, 0.38], ['c', 0.86, 0.98, 0.36], ['l', 1.4, 1.2, 0.34], ['l', 1.67, 1.28, 0.36], ['m', 1.96, 1.24, 0.42]], seg: 2.9 },
    b: { t: 'Au! Au, au! Rrrr… au!', s: [['m', 0, 1.08, 0.4], ['l', 0.5, 1.22, 0.34], ['l', 0.78, 1.16, 0.36], ['r', 1.25, 1.9, 0.18], ['m', 2.15, 1.26, 0.42]], seg: 3.1 },
    c: { t: 'Au, au, au! … Au, au!', s: [['c', 0, 1.02, 0.34], ['c', 0.24, 1.08, 0.34], ['m', 0.5, 1.1, 0.4], ['l', 1.3, 1.26, 0.36], ['m', 1.6, 1.18, 0.42]], seg: 2.6 },
  },
  // sempre dois latidos, porque a capibara conta quantos foram
  duas: {
    a: { t: 'Au, au!', s: [['l', 0, 1.18, 0.4], ['m', 0.4, 1.16, 0.42]], seg: 1.3, g: 'patinha' },
    b: { t: 'Au! Au!', s: [['m', 0, 1.1, 0.42], ['l', 0.55, 1.22, 0.4]], seg: 1.5, g: 'inclina' },
    c: { t: 'Au, au!', s: [['c', 0, 0.98, 0.38], ['m', 0.34, 1.22, 0.42]], seg: 1.2, g: 'pula' },
  },
  // um latido só, para contar junto (jogo dos pedacinhos da palavra)
  um: {
    a: { t: 'Au!', s: [['l', 0, 1.18, 0.42]], seg: 0.36 },
    b: { t: 'Au!', s: [['m', 0, 1.12, 0.44]], seg: 0.36 },
    c: { t: 'Au!', s: [['c', 0, 1.02, 0.42]], seg: 0.36 },
  },
  curto: {
    a: { t: 'Au!', s: [['l', 0, 1.18, 0.4]], seg: 0.9 },
    b: { t: 'Au!', s: [['m', 0, 1.1, 0.42]], seg: 0.9 },
    c: { t: 'Au, au!', s: [['c', 0, 1, 0.36], ['c', 0.25, 1.1, 0.38]], seg: 1.1 },
    d: { t: 'Au, au!', s: [['l', 0, 1.28, 0.34], ['m', 0.28, 1.16, 0.4]], seg: 1.1 },
  },
};
/** O que os testes conferem: tudo o que pode aparecer no balão dele. */
export const BALOES = Object.values(JEITOS).flatMap((j) => Object.values(j).map((x) => x.t));

let ultimo = '';
/** Ele late: o som sai, a boca abre em cada latido e volta o texto do balão, com a duração. `quieto`: sem gesto de corpo (na corrida e no colo). */
export function late(som: Som, lulu: Lulu, humor: Latindo, vol = 1, quieto = false): { t: string; seg: number } {
  const l = JEITOS[humor], tira = (): Jeito => l[saco(`pr_late_${humor}`, Object.keys(l))]; let j = tira();
  // cada humor já não repete; isto vale também de um humor para o outro
  for (let i = 0; i < 4 && j.t === ultimo; i++) j = tira();
  ultimo = j.t;
  for (const [q, quando, tom, v] of j.s) som.fx(`../../bichos/${VOZ[q]}`, v * vol, tom, quando);
  lulu.late(j.s.filter(([q]) => q !== 'r').map(([q, quando, , v]) => [quando + ENTRA[q], q === 'g' ? 0.5 : 0.6 + v, q === 'g' ? 0.6 : 0.22]));
  if (j.g && !quieto) lulu.faz(j.g);
  return { t: j.t, seg: j.seg };
}

export const PR = 'principe' as Voz;
/** Ele late no palquinho: o balão mostra só o latido, sem nenhuma palavra. */
export function ladra(p: Palco, humor: Latindo, espera = true, quieto = false): Promise<void> {
  const { t, seg } = late(p.m.som, (p.a(PR).c as unknown as LuluAtor).lulu, humor, 1, quieto); return p.som(PR, t, seg + 0.35, espera);
}
