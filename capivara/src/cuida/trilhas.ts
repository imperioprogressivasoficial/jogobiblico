/** Os caminhos dos queijos: o que vem escrito em cada um, na ordem certa. São muitos, e um só volta depois que todos já vieram. */
import { saco } from '../variar';

export interface Trilha { /** A fala que explica. */ fala: string; dica: string; certos: string[]; outros: string[]; /** Em vez de escrito, a ordem está no tamanho do queijo. */ tamanho?: boolean }
type Feita = [fala: string, dica: string, certos: string, outros?: string, tamanho?: boolean];
const F: Feita[][] = [[
  ['conta', 'Em ordem: 1, 2, 3…', '1 2 3 4 5'], ['conta', 'Em ordem: 2, 3, 4…', '2 3 4 5 6'], ['conta', 'Em ordem: 4, 5, 6…', '4 5 6 7 8'], ['conta', 'Em ordem: 6, 7, 8…', '6 7 8 9 10'],
  ['volta', 'De trás para frente: 5, 4, 3…', '5 4 3 2 1'], ['volta', 'De trás para frente: 10, 9, 8…', '10 9 8 7 6'], ['vogais', 'As vogais: A, E, I…', 'A E I O U'], ['letras', 'O alfabeto: A, B, C…', 'A B C D E'], ['letras', 'O alfabeto: F, G, H…', 'F G H I J'], ['letras', 'O alfabeto: M, N, O…', 'M N O P Q'],
  ['cresce', 'Do menor para o maior', '1 2 3 4 5', '', true], ['diminui', 'Do maior para o menor', '5 4 3 2 1', '', true],
], [
  ['pula', 'De 2 em 2', '2 4 6 8 10', '3 7'], ['pula', 'De 5 em 5', '5 10 15 20 25', '12 18'], ['pula', 'De 10 em 10', '10 20 30 40 50', '15 35'], ['pula', 'De 3 em 3', '3 6 9 12 15', '5 10'], ['pula', 'Os ímpares: 1, 3, 5…', '1 3 5 7 9', '4 8'],
  ['volta', 'De 10 em 10, voltando do 50', '50 40 30 20 10', '25 45'], ['palavra', 'Escreva RATO', 'R A T O', 'P L'], ['palavra', 'Escreva AMIGO', 'A M I G O', 'E T'], ['palavra', 'Escreva LIMPO', 'L I M P O', 'A R'], ['palavra', 'Escreva CUIDAR', 'C U I D A R', 'O'], ['palavra', 'Escreva PAZ', 'P A Z', 'S E'],
  ['semana', 'Os dias da semana', 'seg ter qua qui sex', ''], ['letras', 'O alfabeto: P, Q, R…', 'P Q R S T', 'B L'], ['letras', 'O alfabeto: U, V, W…', 'U V W X Y', 'K A'],
], [
  ['pula', 'De 3 em 3', '3 6 9 12 15 18', '8 14 16'], ['pula', 'De 4 em 4', '4 8 12 16 20 24', '10 14 18'], ['pula', 'De 6 em 6', '6 12 18 24 30 36', '16 22 32'], ['pula', 'De 7 em 7', '7 14 21 28 35 42', '18 27 36'], ['pula', 'De 8 em 8', '8 16 24 32 40 48', '18 30 42'], ['pula', 'De 9 em 9', '9 18 27 36 45 54', '19 35 46'],
  ['desafio', 'Sempre o dobro: 1, 2, 4…', '1 2 4 8 16 32', '6 12 24'], ['desafio', 'Números romanos', 'I II III IV V VI', 'X'], ['desafio', '1×1, 2×2, 3×3…', '1 4 9 16 25 36', '6 12 20'], ['volta', 'Voltando de 7 em 7, do 42', '42 35 28 21 14 7', '30 24 18'], ['meses', 'Os meses do ano', 'jan fev mar abr mai jun', 'out dez'],
  ['ingles', 'Rato em inglês: MOUSE', 'M O U S E', 'A R T'], ['ingles', 'Casa em inglês: HOUSE', 'H O U S E', 'C A L'], ['desafio', 'Meio em meio: 0,5, 1…', '0,5 1 1,5 2 2,5 3', '1,2 4'],
]];
export function trilha(idade: 0 | 1 | 2, qual = saco(`cu_trilha${idade}`, F[idade].map((_, i) => `${i}`))): Trilha {
  const [fala, dica, certos, outros = '', tamanho] = F[idade][+qual];
  return { fala: `cu_t_${fala}`, dica, certos: certos.split(' '), outros: outros ? outros.split(' ') : [], tamanho };
}
export const TRILHAS = F;
