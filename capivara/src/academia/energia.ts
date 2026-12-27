/** Energia: o que a academia mostra no lugar de peso. Treinar deixa o corpo leve, dá um pouco de fome, sede e soninho. */
import { faixa, type Estado } from '../dados';

const TREINOS = ['academia_esteira', 'academia_bici', 'academia_peso', 'academia_corda'];
/** De 0 a 100. Sobe a cada treino do dia e conforme o corpo volta ao ponto. */
export function energia(e: Estado): number {
  const hoje = e.hoje.dia === new Date().toLocaleDateString('pt-BR') ? TREINOS.filter((x) => e.hoje.feitos.includes(x)).length : 0;
  return Math.round(Math.min(100, Math.max(10, 76 - 58 * Math.max(0, e.peso) - 36 * Math.max(0, -e.peso) + 8 * hoje)));
}
/** Quer se mexer: hora de convidar para a academia. */
export const querMexer = (e: Estado): boolean => faixa(e.peso) > 0;
/** Uma estrelinha do treino. O peso só desce até o ponto certo, e nada chega perto do zero. */
export function treina(e: Estado, q = 1): void {
  if (e.peso > 0) e.peso = Math.max(0, e.peso - 0.015 * q);
  const gasta = (m: 'fome' | 'sede' | 'sono', v: number) => { e[m] = Math.max(Math.min(e[m], 18), e[m] - v * q); };
  gasta('fome', 0.5); gasta('sede', 1); gasta('sono', 0.4);
}
