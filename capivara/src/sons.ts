/** Uma camada de um som: gravações de public/som/fx (sorteia uma), volume, afinação, atraso e tempo entre as notas, em segundos.
 *  Afinação em número é a velocidade da gravação (varia um tiquinho sozinha); em lista são notas, em semitons, no tom da música que toca. */
export type Camada = [grav: string, vol: number, tom?: number | number[], atraso?: number, passo?: number];
const CUIC = 'cuic1 cuic2 cuic3', PALMA = 'palma1 palma2 palma3', PASSARO = 'passaro1 passaro2 passaro3';

/** Todos os sons do jogo, por acontecimento. kal, caixinha e gloc são kalimba, caixinha de música e sininho. */
export const SONS = {
  // botões, janelas e letras
  toque: [['pop1 pop2 pop3', 0.8], ['kal', 0.16, [0]]],
  confirma: [['pop2', 0.6, 1.1], ['kal', 0.38, [7, 12], 0, 0.07]],
  fecha: [['pop1', 0.8, 0.85], ['kal', 0.24, [7, 0], 0, 0.07]],
  aba: [['tique', 0.9, 1.1], ['kal', 0.14, [12]]],
  nao: [['toc', 0.6, 0.8], ['toc', 0.5, 0.66, 0.13]],
  abre: [['vupt', 0.35, 1.2], ['kal', 0.18, [0, 4, 7], 0.04, 0.05]],
  some: [['vupt', 0.28, 0.9]],
  aviso: [['caixinha', 0.26, [7, 12], 0, 0.1]],
  tecla: [['tique', 0.7]], apaga: [['tique', 0.6, 0.75]], desliza: [['tique', 0.4, 1.2]], chave: [['chave', 0.9]],
  pagina: [['papel', 0.8]], pincel: [['pincel', 0.8], ['kal', 0.16, [4, 9], 0.1, 0.09]], obra: [['toc', 0.6, 1.1], ['toc', 0.65, 1.1, 0.14], ['toc', 0.7, 1.3, 0.28]],
  // comida, moedas e compras
  pega: [['pop2', 0.7, 1.15], ['swish', 0.5]], devolve: [['pop1', 0.7, 0.8], ['swish', 0.4, 0.8]], voa: [['vupt', 0.45, 1.3]],
  paga: [['moedas', 0.35, 1.1]], moeda: [['moedas', 0.5], ['gloc', 0.3, [0, 4], 0, 0.07]],
  compra: [['registra', 0.7], ['pano1', 0.6, 1, 0.35], ['kal', 0.5, [0, 4, 7, 12], 0.5, 0.09], ['estrelas', 0.5, 1, 0.8]],
  veste: [['pano1', 0.8], ['kal', 0.2, [4, 9], 0.2, 0.08]], tira: [['pano2', 0.8, 0.9]],
  leitor: [['leitor', 0.55], ['cesta', 0.6, 1, 0.1]], registra: [['registra', 0.8]], carrinho: [['carrinho', 0.8]],
  // conquistas
  festa: [['kal', 0.55, [0, 4, 7, 12], 0, 0.1], ['caixinha', 0.3, [0, 4, 7], 0.42, 0], ['estrelas', 0.5, 1, 0.35]],
  nivel: [['kal', 0.55, [0, 4, 7, 12, 16, 19], 0, 0.09], ['caixinha', 0.32, [0, 4, 7, 12], 0.6, 0], ['estrelas', 0.6, 1, 0.5], ['gloc', 0.2, [7, 12], 0.85, 0.14]],
  cresce: [['carrilhao', 0.6], ['kal', 0.5, [0, 2, 4, 7, 9, 12, 14, 16, 19, 24], 0.1, 0.11], ['caixinha', 0.34, [0, 4, 7, 12], 1.35, 0], ['estrelas', 0.5, 1, 1.3]],
  limpo: [['estrelas', 0.6], ['kal', 0.45, [0, 2, 4, 7, 9, 12, 16], 0, 0.06], ['caixinha', 0.32, [0, 4, 7], 0.5, 0]],
  enche: [['kal', 0.26, [0, 4], 0, 0.09]], brilho: [['estrelas', 0.55, 1.05], ['gloc', 0.13, [0, 4, 7], 0, 0.07]], coracao: [['caixinha', 0.26, [4, 9], 0, 0.11]],
  noponto: [['kal', 0.45, [0, 7, 12], 0, 0.1]], engorda: [['boing', 0.55, 0.8]], emagrece: [['boing', 0.45, 1.3]],
  // ela: jeito, gestos e passos
  cuic: [[CUIC, 0.7]], cocega: [[CUIC, 0.65, 1.1], [CUIC, 0.5, 1.2, 0.2]], oi: [['oi', 0.6]], carinho: [['rom1 rom2', 0.75]], triste: [[CUIC, 0.35, 0.78]], mosca: [['mosca', 0.6]], ronco: [['ronca', 0.9]],
  seca: [['lambe', 0.4], [CUIC, 0.28, 0.9, 0.45]], desanima: [['kal', 0.3, [4, 0], 0, 0.24], [CUIC, 0.3, 0.8, 0.5]], sonolenta: [['boceja', 0.45, 1.05]],
  pulo: [['vupt', 0.5, 1.15]], pouso: [['pouso', 0.75]], palma: [[PALMA, 0.75]], batida: [['maraca', 0.6]], acena: [['swish', 0.45], ['swish', 0.35, 1.12, 0.26]],
  gira: [['swish', 0.5, 0.75, 0.05], ['vupt', 0.45, 0.85, 0.2]], comemora: [[CUIC, 0.4, 1.1, 0.1], ['vupt', 0.35, 1.2]], espreguica: [['boceja', 0.28, 1.3, 0.2]], boceja: [['boceja', 0.5, 1.12, 0.1]], coca: [['coca', 0.8, 1, 0.15]], olha: [['oi', 0.42]],
  passo_madeira: [['pmad1 pmad2 pmad3', 0.8]], passo_azulejo: [['pazu1 pazu2 pazu3', 0.65]], passo_grama: [['pgra1 pgra2', 0.9]],
  // dormir, acordar e orar
  dorme: [['chave', 1], ['kal', 0.36, [12, 7, 4, 0], 0.3, 0.3]], acorda: [['chave', 1, 1.15], ['kal', 0.38, [0, 4, 7, 12], 0.15, 0.12], [PASSARO, 0.6, 1, 0.55]],
  reza: [['carrilhao', 0.45], ['kal', 0.22, [0, 7, 12], 0.4, 0.4]], amem: [['caixinha', 0.24, [5, 9, 12], 0, 0], ['caixinha', 0.24, [4, 7, 12], 0.55, 0]],
  // pegar laranjas
  conta: [['toc', 0.6, 1.2], ['kal', 0.35, [0]]], ja: [['kal', 0.45, [0, 4, 7, 12], 0, 0.04], ['vupt', 0.4, 1.2, 0.1]],
  toing: [['pop2', 0.6, 0.9], ['boing', 0.4, 1.2, 0.04]], cai: [['vupt', 0.14, 1.5]], pegou: [['cesta', 0.8, 1.1], ['kal', 0.45, [0]]], bonus: [['cesta', 0.9, 0.85], ['kal', 0.45, [0, 4, 7, 12], 0, 0.06], ['gloc', 0.25, [0, 4, 7, 12], 0.03, 0.06]],
  espinho: [['toc', 0.65, 0.62], ['boing', 0.5, 0.95, 0.03]], escapou: [['plof', 0.45]], acelera: [['kal', 0.35, [0, 2, 4, 7], 0, 0.06], ['vupt', 0.45, 1.2, 0.1]],
  fimjogo: [['kal', 0.45, [7, 4, 0], 0, 0.17], ['caixinha', 0.24, [0, 4, 7], 0.55, 0]], recorde: [['kal', 0.5, [0, 4, 7, 12, 7, 12, 16, 19], 0, 0.1], ['caixinha', 0.3, [0, 4, 7, 12], 0.85, 0], ['estrelas', 0.6, 1, 0.8], [PALMA, 0.6, 1, 0.9], [PALMA, 0.6, 1, 1.12], [PALMA, 0.6, 1, 1.34]],
  // escola
  certo: [['kal', 0.45, [7, 12], 0, 0.09], ['gloc', 0.22, [12], 0.09]], errado: [['toc', 0.5, 0.85], ['kal', 0.26, [4, 2], 0.05, 0.13]], giz: [['giz', 0.7]],
  // natureza, amigos e portas
  passarinho: [[PASSARO, 0.8]], ovelha: [['ovelha', 0.7]], coelho: [['coelho', 0.8]], leao: [['leao', 0.7]], jumento: [['jumento', 0.65]],
  porta_casa: [['porta', 0.7]], porta_igreja: [['portaigreja', 0.7]], porta_escola: [['porta', 0.6, 0.92], ['recreio', 0.45, 1, 0.3]], porta_mercado: [['loja', 0.7]], porta_parque: [['recreio', 0.5], ['mato1', 0.5]], porta_academia: [['sineta', 0.4, 1.04], ['recreio', 0.35, 1.06, 0.3]], porta_praia: [['sopro', 0.35, 0.55], ['agua3', 0.4, 0.85, 0.3]], porta_shopping: [['loja', 0.7], ['kal', 0.25, [4, 7, 12], 0.5, 0.12]],
  // cada veículo saindo e parando
  parte_pe: [['oi', 0.5, 1.1], ['pano1', 0.4, 1.1]], parte_bicicleta: [['sineta', 0.75]], parte_moto: [['moto', 0.8]],
  parte_carro: [['buzina', 0.4], ['carro', 0.8, 1, 0.25]], parte_van: [['portacarro', 0.6, 0.85], ['carro', 0.8, 0.85, 0.2]], parte_carrao: [['portacarro', 0.6, 1.1], ['carro', 0.75, 0.94, 0.2]], parte_corrida: [['carro', 0.8, 1.18]],
  para_bicicleta: [['sineta', 0.35, 1.06]], para_moto: [['motofim', 0.7]], para_carro: [['portacarro', 0.6, 1, 0.12]], para_van: [['portacarro', 0.65, 0.85, 0.12]], para_carrao: [['portacarro', 0.6, 1.08, 0.12]], para_corrida: [['portacarro', 0.55, 1.15, 0.12]],
} satisfies Record<string, Camada[]>;
export type Nome = keyof typeof SONS;

/** Descanso mínimo de cada som, em segundos (o normal é 0,06): nada vira metralhadora. */
export const PAUSA: Partial<Record<Nome, number>> = {
  desliza: 0.08, cuic: 0.3, cocega: 0.4, oi: 1.5, olha: 2, carinho: 1.1, triste: 9, mosca: 8, moeda: 0.15, brilho: 0.4, coracao: 0.6, enche: 0.5, aviso: 0.5, nao: 0.2, pulo: 0.15, pouso: 0.18, palma: 0.12, batida: 0.2,
  comemora: 0.6, gira: 0.5, acena: 0.8, espreguica: 1.5, boceja: 2, sonolenta: 4, coca: 1.5, passo_madeira: 0.17, passo_azulejo: 0.17, passo_grama: 0.17, cai: 0.25, espinho: 0.3, ovelha: 1.2, coelho: 1, leao: 1.2, jumento: 1.2, giz: 0.4,
};
/** Durante uma festa grande, os sonzinhos miúdos esperam. */
export const GRANDES: Nome[] = ['festa', 'nivel', 'cresce', 'limpo', 'recorde', 'compra'];
export const MIUDOS: Nome[] = ['brilho', 'coracao', 'enche', 'aviso', 'abre', 'comemora', 'moeda'];

/** Gravações que cada lugar busca ao chegar ('' é a base, buscada logo depois do primeiro toque). */
export const PACOTES: Record<string, string> = {
  '': `pop1 pop2 pop3 kal tique vupt swish toc chave gloc caixinha moedas ${CUIC} oi estrelas pano1 papel pouso pmad1 pmad2 pmad3 pazu1 pazu2 pazu3 sopro cesta agua2 bolhas bolha desce mato1 mato2 ${PASSARO} giz carro sineta moto portacarro buzina rom1 rom2 boing maraca ${PALMA} boceja coca carrilhao pincel guizos`,
  filme: `guizos ${PASSARO} sopro mato1 pop2 boing ${CUIC} vupt pouso carro turbo caixinha kal gloc estrelas ovelha coelho leao jumento`,
  casa: 'croc1 croc2 croc3 folha1 folha2 mole1 mole2 suco chupa lambe engole arroto ronca mosca registra pano2 trovao',
  banho: 'agua1 agua3 chuveiro esponja', quarto: 'respira', quintal: 'pgra1 pgra2 mole1 plof ovelha coelho leao jumento', jogo: 'plof',
  vila: 'motor lambreta turbo corrente motofim porta portaigreja loja recreio registra', igreja: 'papel', escola: 'giz recreio', mercado: 'leitor registra carrinho pano2', shopping: 'leitor registra pano2 loja lambe chupa engole mole1 mole2 croc1 croc2 croc3 maraca',
};
/** O chão de cada lugar. */
export const PISO: Record<string, 'madeira' | 'azulejo' | 'grama'> = { casa: 'azulejo', banho: 'azulejo', quarto: 'madeira', quintal: 'grama', jogo: 'grama', vila: 'azulejo', igreja: 'madeira', escola: 'madeira', mercado: 'azulejo', shopping: 'azulejo' };
/** Som de cada veículo andando: gravação, volume e afinação. */
export const RODANDO: Record<string, [string, number, number]> = { bicicleta: ['corrente', 0.8, 1], moto: ['lambreta', 0.7, 1], carro: ['motor', 0.6, 1], van: ['motor', 0.65, 0.82], carrao: ['motor', 0.6, 0.92], corrida: ['turbo', 0.6, 1] };
/** Notas que sobem a cada laranja seguida (combinam sempre, em qualquer ordem). */
export const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
