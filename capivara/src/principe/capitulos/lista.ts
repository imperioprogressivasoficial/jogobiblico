/** A história do Príncipe, capítulo por capítulo. Cada um abre num nível e só depois do anterior; o jogo de cada capítulo é diferente dos outros. */
import type { Missao } from '../dados';

/** A luz de cada joia da coroa: o fruto que ela guarda (Gálatas 5:22) e a cor. */
export const JOIAS = [
  { nome: 'amor', cor: '#e2574b' }, { nome: 'alegria', cor: '#4f8fd4' }, { nome: 'paz', cor: '#62b356' }, { nome: 'bondade', cor: '#f0973c' }, { nome: 'fidelidade', cor: '#8d6bc9' },
] as const;
export interface Capitulo { id: Missao; nivel: number; onde: string; nome: string; /** Como fica depois de terminado. */ denovo: string; premio: number; /** Número da joia que acende no fim. */ joia?: number; licao: string; ref: string }
export const CAPITULOS: readonly Capitulo[] = [
  { id: 'glasgow', nivel: 3, onde: 'Glasgow, na Escócia', nome: 'Recuperar a coroa', denovo: 'Correr atrás da coroa de novo', premio: 500, licao: 'Quem quiser tornar-se grande entre vocês deverá ser o seu servo.', ref: 'Marcos 10:43' },
  { id: 'conserto', nivel: 4, onde: 'Na nave do Leleco', nome: 'Consertar a nave', denovo: 'Consertar a nave de novo', premio: 400, licao: 'É melhor ter companhia do que estar sozinho.', ref: 'Eclesiastes 4:9' },
  { id: 'paris', nivel: 6, onde: 'Paris, na França', nome: 'Devolver a cor', denovo: 'Subir a torre de novo', premio: 700, joia: 0, licao: 'O amor é paciente, o amor é bondoso.', ref: '1 Coríntios 13:4' },
  { id: 'veneza', nivel: 8, onde: 'Veneza, na Itália', nome: 'Achar o caminho', denovo: 'Passear de gôndola de novo', premio: 900, licao: 'Alegrem-se com os que se alegram; chorem com os que choram.', ref: 'Romanos 12:15' },
  { id: 'egito', nivel: 10, onde: 'Na pirâmide, no Egito', nome: 'Acender a luz', denovo: 'Entrar na pirâmide de novo', premio: 1100, joia: 1, licao: 'A tua palavra é lâmpada que ilumina os meus passos e luz que clareia o meu caminho.', ref: 'Salmos 119:105' },
  { id: 'toquio', nivel: 13, onde: 'Tóquio, no Japão', nome: 'Trazer a música', denovo: 'Tocar no festival de novo', premio: 1300, licao: 'Louvem o nome dele com danças; ofereçam a ele música com tambores e harpas.', ref: 'Salmos 149:3' },
  { id: 'islandia', nivel: 16, onde: 'Islândia, a terra do gelo', nome: 'Devolver o calor', denovo: 'Descer a neve de novo', premio: 1500, joia: 2, licao: 'Felizes os que trabalham pela paz, pois serão chamados filhos de Deus.', ref: 'Mateus 5:9' },
  { id: 'novayork', nivel: 20, onde: 'Nova York, nos Estados Unidos', nome: 'Soltar as pombinhas', denovo: 'Estourar os balões de novo', premio: 1700, licao: 'Abandone a mentira e fale a verdade ao seu próximo.', ref: 'Efésios 4:25' },
  { id: 'australia', nivel: 25, onde: 'Austrália, a terra dos cangurus', nome: 'Achar o filhote', denovo: 'Pular com a mamãe canguru de novo', premio: 2000, joia: 3, licao: 'Sejam bondosos e compassivos uns para com os outros.', ref: 'Efésios 4:32' },
  { id: 'china', nivel: 30, onde: 'China, a Grande Muralha', nome: 'Acender as lanternas', denovo: 'Voar com o dragão de novo', premio: 2300, licao: 'É melhor ter paciência do que ser orgulhoso.', ref: 'Eclesiastes 7:8' },
  { id: 'oficina', nivel: 36, onde: 'Oficina das Estrelas', nome: 'Montar o céu', denovo: 'Pular nos planetinhas de novo', premio: 2600, licao: 'Ele conta as estrelas e chama cada uma pelo nome.', ref: 'Salmos 147:4' },
  { id: 'castelo', nivel: 42, onde: 'Castelo de Lata', nome: 'Salvar o Crisinhe', denovo: 'Voltar ao Castelo de Lata', premio: 3500, joia: 4, licao: 'O amigo ama em todos os momentos.', ref: 'Provérbios 17:17' },
];
/** O que aparece embaixo da lista, enquanto o próximo capítulo não chega. */
export const PROXIMA = 'A coroa está inteira, e a nave é de vocês: escolha um lugar e viaje de novo!';
