/** O caderninho dos dias: o que a criança aprendeu e cuidou em cada dia, para o adulto acompanhar. Fica só no aparelho. */
import type { Estado } from './dados';
import { diaDe } from './esperto';

/** `aulas`, `certas` e `todas` contam; os hábitos são 1 quando aconteceram no dia. */
export type Nota = 'aulas' | 'certas' | 'todas' | 'orou' | 'escovou' | 'banho' | 'agua' | 'dormiu' | 'ajudou' | 'maos';
export type Diario = Record<string, Partial<Record<Nota, number>>>;
const NOTAS: Nota[] = ['aulas', 'certas', 'todas', 'orou', 'escovou', 'banho', 'agua', 'dormiu', 'ajudou', 'maos'];
/** Cada hábito e o acontecimento do dia que conta para ele. */
const HABITO: [Nota, RegExp][] = [['orou', /^orou$/], ['escovou', /^escovou$/], ['banho', /^limpou$/], ['agua', /^bebeu$/], ['dormiu', /^dormiu$/], ['ajudou', /^ajuda_/], ['maos', /^lavou_maos$/]];
export const HABITOS: [Nota, string][] = [['orou', 'Orou'], ['escovou', 'Escovou os dentes'], ['banho', 'Tomou banho'], ['maos', 'Lavou as mãos'], ['agua', 'Bebeu água'], ['ajudou', 'Ajudou um amigo']];
const DIAS = 35;

const pagina = (e: Estado) => {
  const d = diaDe();
  if (!e.diario[d]) { for (const v of Object.keys(e.diario).sort().slice(0, 1 - DIAS)) delete e.diario[v]; e.diario[d] = {}; }
  return e.diario[d];
};
export function anota(e: Estado, k: Nota, q = 1): void { const p = pagina(e); p[k] = (p[k] ?? 0) + q; }
/** Passa a limpo os hábitos de hoje. Roda a cada vez que o jogo é guardado. */
export function passaALimpo(e: Estado): void {
  if (e.hoje.dia !== new Date().toLocaleDateString('pt-BR')) return;
  const fez = [...e.hoje.feitos, ...(e.hoje.viu ?? [])];
  for (const [k, r] of HABITO) if (fez.some((x) => r.test(x)) && !e.diario[diaDe()]?.[k]) pagina(e)[k] = 1;
}
export function lerDiario(v: unknown): Diario {
  const d: Diario = {};
  if (v && typeof v === 'object') for (const [dia, p] of Object.entries(v)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(dia) || !p || typeof p !== 'object') continue;
    d[dia] = {};
    for (const k of NOTAS) { const n = (p as Record<string, unknown>)[k]; if (typeof n === 'number' && Number.isFinite(n) && n > 0) d[dia][k] = Math.min(9999, Math.floor(n)); }
  }
  return d;
}

export interface Dia { dia: string; nome: string; hoje: boolean; uso: number; notas: Partial<Record<Nota, number>> }
const NOMES = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/** Sete dias, do mais antigo ao mais novo. `atras`: 0 é a semana que termina hoje; 1, a de antes. */
export function semana(e: Estado, atras = 0): Dia[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i - atras * 7);
    const dia = diaDe(d), hoje = !atras && i === 6;
    return { dia, nome: hoje ? 'hoje' : NOMES[d.getDay()], hoje, uso: e.uso[dia] ?? 0, notas: e.diario[dia] ?? {} };
  });
}
export const soma = (l: Dia[], k: Nota): number => l.reduce((a, d) => a + (d.notas[k] ?? 0), 0);
