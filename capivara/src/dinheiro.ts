/**
 * O dinheirinho da capibara, num lugar só: quanto vale cada atividade e como ela rende no dia.
 *
 * - Cada atividade paga cheia na primeira vez do dia, menos na segunda e na terceira, e depois só uma moedinha.
 * - Cada grupo (cuidar, escola, ajudar, brincar, fé) também cansa: passou de um tanto no dia, rende a metade.
 *   Por isso fazer de tudo um pouco rende mais do que repetir a mesma coisa.
 * - Quem passa por três grupos no dia abre um baú, e por todos os cinco abre outro.
 *
 * Amanhã tudo volta a valer inteiro. Nada aqui tira moeda de ninguém. `testes/rotina.cjs dinheiro` mede em quantos dias
 * a criança chega na bicicleta, na moto e no carro; mexeu num número daqui ou num preço, rode de novo.
 */
import type { Estado } from './dados';

export type Grupo = 'cuidar' | 'escola' | 'ajudar' | 'brincar' | 'fe';
export const GRUPOS: { id: Grupo; nome: string }[] = [{ id: 'cuidar', nome: 'Cuidar' }, { id: 'escola', nome: 'Escola' }, { id: 'ajudar', nome: 'Ajudar' }, { id: 'brincar', nome: 'Brincar' }, { id: 'fe', nome: 'Fé' }];

/** Quanto vale a primeira vez do dia. `historia_noe` e `historia_davi` valem o mesmo que `historia`, e cada uma tem a sua primeira vez. */
export const VALE: Record<string, [Grupo, number]> = {
  limpou: ['cuidar', 5], escovou: ['cuidar', 2], dormiu: ['cuidar', 3], mamou: ['cuidar', 3], pet: ['cuidar', 6], emocao: ['cuidar', 2], maquiou: ['cuidar', 2], horta: ['cuidar', 6], casa: ['cuidar', 5], noite: ['cuidar', 4], maos: ['cuidar', 1], junto: ['cuidar', 3], faxina: ['cuidar', 6], cozinhar: ['cuidar', 13],
  vivo: ['escola', 2], passo: ['escola', 1], pronta: ['escola', 4], escola: ['escola', 6], aula: ['escola', 5], leu: ['escola', 2], atelie: ['escola', 6],
  amigo: ['ajudar', 5], amigonovo: ['ajudar', 12], briga: ['ajudar', 8], povo: ['ajudar', 5], conto: ['ajudar', 6], mercado: ['ajudar', 6], venda: ['escola', 12], conselho: ['ajudar', 1], conversa: ['ajudar', 8], caso: ['ajudar', 4], desafio: ['ajudar', 10], dupla: ['ajudar', 5], hospital: ['ajudar', 8], visitar: ['ajudar', 14], raposa: ['ajudar', 30], raposavem: ['ajudar', 5],
  jogo: ['brincar', 5], passeio: ['brincar', 12], tempo: ['brincar', 14], niver: ['brincar', 40], sonho: ['brincar', 7], brinquedo: ['brincar', 3], parque: ['brincar', 5], praia: ['brincar', 5], academia: ['brincar', 5], sorvete: ['brincar', 4], pula: ['brincar', 5], surpresa: ['brincar', 3], radio: ['brincar', 2], cinema: ['brincar', 0], viagem: ['brincar', 0], lua: ['brincar', 0],
  orou: ['fe', 6], tvnova: ['fe', 15], tv: ['fe', 4], historia: ['fe', 5], musica: ['fe', 6], gratidao: ['fe', 3], oracao: ['fe', 3], versos: ['fe', 5], colheita: ['fe', 5],
};
/** O que precisa sobrar depois de uma compra para a comidinha do dia: com menos que isso, ela conversa antes de gastar. */
export const LANCHE = 20;
/** As missões, os presentes e os baús. */
export const MISSAO = 5;
export const presenteEstrela = (t: number): number => 15 + t * 10;
export const presenteNivel = (n: number): number => 10 + n * 2;
export const BAUS: [grupos: number, moedas: number][] = [[3, 5], [5, 10]];

const VEZ = [1, 0.6, 0.4];
/** Até aqui o grupo paga inteiro; depois, metade; depois, uma ou duas moedinhas. */
const CHEIO = 10, MEIO = 16;
/** Depois de tantas vezes a mesma coisa no dia, só a alegria. */
const ULTIMA = 9;
/** O caminho da escola tem valor certo: não cansa nem cansa o grupo. */
const FIXO = new Set(['passo', 'pronta', 'escola']);
const OUTRO: Record<string, string> = { conta: 'aula', letra: 'aula', hora: 'aula', troco: 'aula', ajuda: 'amigo' };

export type Hoje = Estado['hoje'];
const calendario = new Intl.DateTimeFormat('pt-BR');
const dia = () => calendario.format(new Date());
export const hoje = (e: Pick<Estado, 'hoje'>): Hoje => (e.hoje.dia === dia() ? e.hoje : (e.hoje = { dia: dia(), feitos: [] }));
/** `parque_roda` é da família `parque`. */
export const familia = (motivo: string): string => { const f = motivo in VALE ? motivo : motivo.split('_')[0]; return OUTRO[f] ?? f; };
export const grupoDe = (motivo: string): Grupo | undefined => VALE[familia(motivo)]?.[0];

/** Quanto esta atividade vale agora. `cheio`: o valor da primeira vez, quando não é o da tabela (os joguinhos pagam pelas estrelas). `piso`: o mínimo, mesmo com o grupo cansado (aula nova). */
export function quanto(e: Pick<Estado, 'hoje'>, motivo: string, cheio?: number, piso = 1): number {
  const f = familia(motivo), v = VALE[f], base = cheio ?? v?.[1] ?? 0;
  if (!base) return 0;
  const h = hoje(e), n = h.vezes?.[motivo] ?? 0, g = v && !FIXO.has(f) ? h.ganho?.[v[0]] ?? 0 : 0;
  if (n >= ULTIMA) return 0;
  return Math.max(piso, Math.round(base * (VEZ[n] ?? 0) * (g < CHEIO ? 1 : g < MEIO ? 0.5 : 0.2)));
}
/** Anota que ela fez e devolve as moedas que entram. */
export function paga(e: Pick<Estado, 'hoje'>, motivo: string, cheio?: number, piso = 1): number {
  const q = quanto(e, motivo, cheio, piso), f = familia(motivo), g = grupoDe(motivo), h = hoje(e);
  (h.vezes ??= {})[motivo] = (h.vezes[motivo] ?? 0) + 1;
  if (g) (h.ganho ??= {})[g] = (h.ganho[g] ?? 0) + (FIXO.has(f) ? 0 : q);
  return q;
}
/** Ganhou um valor que não vem da tabela (a venda da barraca): conta para o baú do dia sem cansar o grupo. */
export function anota(e: Pick<Estado, 'hoje'>, motivo: string): void { const g = grupoDe(motivo), h = hoje(e); (h.vezes ??= {})[motivo] = (h.vezes[motivo] ?? 0) + 1; if (g) (h.ganho ??= {})[g] = h.ganho[g] ?? 0; }
/** Já fez hoje? */
export const fez = (e: Pick<Estado, 'hoje'>, motivo: string): boolean => Object.keys(hoje(e).vezes ?? {}).some((x) => x === motivo || familia(x) === motivo);
/** Os grupos por onde ela já passou hoje. */
export const gruposFeitos = (e: Pick<Estado, 'hoje'>): Grupo[] => { const g = hoje(e).ganho ?? {}; return GRUPOS.map((x) => x.id).filter((x) => x in g); };
/** O baú que está pronto para abrir (o índice em BAUS), ou -1. */
export const bauPronto = (e: Pick<Estado, 'hoje'>): number => { const n = gruposFeitos(e).length; return BAUS.findIndex(([q], i) => n >= q && !hoje(e).feitos.includes(`bau_${i}`)); };
export function abreBau(e: Pick<Estado, 'hoje'>): number {
  const i = bauPronto(e);
  if (i < 0) return 0;
  hoje(e).feitos.push(`bau_${i}`);
  return BAUS[i][1];
}
/** Está repetindo demais: hora de sugerir outra coisa, com carinho (no máximo duas vezes no dia). */
export function cansou(e: Pick<Estado, 'hoje'>): boolean {
  const h = hoje(e), q = Object.entries(h.vezes ?? {}).find(([m, n]) => n >= 4 && !FIXO.has(m) && !h.feitos.includes(`cansou_${m}`))?.[0];
  if (!q || h.feitos.filter((x) => x.startsWith('cansou_')).length > 1) return false;
  h.feitos.push(`cansou_${q}`);
  return true;
}
