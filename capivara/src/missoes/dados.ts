/** O que fica guardado das missões grandes e quanto cada uma vale. */
import { NIVEL_MAX, nivel, type Estado } from '../dados';
import { I } from '../icones';
import { PAGO } from './guarda';
import { deCasa, type Voz } from '../palco';
import { GRANDES, type Grande } from './lista';

export { PAGO } from './guarda';
/** De cinco em cinco níveis a missão é maior: mais etapas, mais moedas e um mundo dos sonhos no fim. */
export const especial = (n: number): boolean => n % 5 === 0;
/** Moedas da missão deste nível. Cresce com ela; as de dez em dez valem o dobro. `testes/rotina.cjs dinheiro` conta com isto. */
export function vale(n: number): number {
  if (n >= NIVEL_MAX) return 10000;
  // os primeiros níveis passam depressa: ali o prêmio começa menor, senão a moto chegava na primeira semana
  const q = Math.min(60 + 30 * n, 40 + 8 * n + 3 * n * n) * (n % 10 === 0 ? 2 : especial(n) ? 1.5 : 1), passo = q < 200 ? 10 : 50;
  return Math.round(q / passo) * passo;
}
export const experiencia = (n: number): number => 10 + n * 2;
export const total = (g: Grande): number => g.etapas.length;
export const feitas = (e: Estado, g: Grande): number => Math.min(total(g), e.grandes[g.nivel] ?? 0);
export const paga = (e: Estado, g: Grande): boolean => e.grandes[g.nivel] === PAGO;
/** Ganhou todas as etapas, mas ainda não pegou o prêmio. */
export const pronta = (e: Estado, g: Grande): boolean => !paga(e, g) && feitas(e, g) >= total(g);
export const abertas = (e: Estado): Grande[] => GRANDES.slice(0, Math.min(NIVEL_MAX, nivel(e.xp)));
/** A missão que está esperando: a que ela já começou, ou a mais nova. */
export function daVez(e: Estado): Grande | null {
  const l = abertas(e).filter((g) => !paga(e, g));
  return l.find((g) => pronta(e, g)) ?? l.filter((g) => feitas(e, g) > 0).pop() ?? l.pop() ?? null;
}
/** Estrelas para passar da etapa: os pequenos passam sempre; depois do nível 5 é preciso jogar bem. */
export const precisa = (e: Estado, g: Grande): number => (e.idade === 0 || g.nivel < 5 ? 1 : 2);
/** Dificuldade e fase do joguinho: sobe com o nível da missão e com cada etapa. */
export function dureza(e: Estado, g: Grande, i: number): [0 | 1 | 2, number] {
  const n = Math.min(2, e.idade + (g.nivel >= 40 ? 1 : 0)) as 0 | 1 | 2;
  return [n, Math.min(11, Math.floor(g.nivel / (e.idade ? 9 : 14)) + i + (e.idade ? 1 : 0))];
}
export const rosto = (q: Voz): string => `./amigos/${deCasa(q) ? (q === 'ovelha2' ? 'ovelha' : q) : `viz_${q}`}.webp`;
export const milhar = (n: number): string => n.toLocaleString('pt-BR');
/** O convite que leva para o mapa da missão (`data-grande`): na festa do nível, nas missões do dia e em Ganhar moedas. */
export function convite(e: Estado, g: Grande | null = daVez(e)): string {
  if (!g) return '';
  const f = feitas(e, g);
  return `<button class="gr-convite" data-grande="${g.nivel}"><img src="${rosto(g.quem)}" alt=""><span><small>${pronta(e, g) ? 'Prêmio esperando!' : f ? `Etapa ${f + 1} de ${total(g)}` : 'Missão do nível'}</small><strong>${g.nome}</strong></span><em>${I.moeda}${milhar(vale(g.nivel))}</em></button>`;
}
/** A bandeirinha da missão em cada nível da estrada. */
export function selo(e: Estado, n: number): string {
  const g = GRANDES[n - 1];
  if (!g || n > nivel(e.xp)) return '';
  const ok = paga(e, g);
  return `<button class="gr-selo ${ok ? 'paga' : 'falta'}" data-grande="${n}" aria-label="Missão do nível ${n}">${ok ? '★' : '!'}</button>`;
}
