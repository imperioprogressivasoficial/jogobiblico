/** As épocas da máquina do tempo e o que o jogo guarda delas. Sem dependências: `dados.ts` importa daqui. */
export interface Epoca {
  id: string; nome: string; /** Nível em que abre. */ nivel: number;
  /** O que aparece no contador do túnel: um ano, ou palavras quando ninguém sabe o ano. */ ano: number | string; /** Para que lado do tempo. */ frente?: boolean;
  /** O que se faz lá. */ oque: string; /** O que ela traz para o museu. */ lembranca: string; licao: string; verso: [texto: string, ref: string];
}
export const EPOCAS: Epoca[] = [
  { id: 'criacao', nome: 'O começo de tudo', nivel: 13, ano: 'No começo de tudo', oque: 'Ver Deus criar o mundo', lembranca: 'Vidrinho de luz', licao: 'Deus fez tudo. E achou muito bom!', verso: ['No princípio, Deus criou os céus e a terra.', 'Gênesis 1:1'] },
  { id: 'dinos', nome: 'Dinossauros', nivel: 14, ano: 'Muito, muito tempo atrás', oque: 'Ajudar os filhotes', lembranca: 'Fóssil', licao: 'Deus fez os grandões e os pequenininhos.', verso: ['Senhor, quão numerosas são as tuas obras!', 'Salmos 104:24'] },
  { id: 'egito', nome: 'Egito antigo', nivel: 16, ano: 'No tempo de José', oque: 'Escrever com desenhos', lembranca: 'Papiro', licao: 'Guardar um pouco hoje ajuda amanhã.', verso: ['José armazenou cereal como a areia do mar.', 'Gênesis 41:49'] },
  { id: 'muro', nome: 'O muro de Neemias', nivel: 19, ano: 'No tempo de Neemias', oque: 'Levantar o muro juntos', lembranca: 'Pedrinha do muro', licao: 'Juntos a gente consegue.', verso: ['Assim construímos o muro, pois o povo tinha ânimo para trabalhar.', 'Neemias 4:6'] },
  { id: 'imprensa', nome: 'A primeira Bíblia impressa', nivel: 23, ano: 1455, oque: 'Imprimir uma página', lembranca: 'Letrinha de metal', licao: 'A Palavra de Deus é para todo mundo.', verso: ['A revelação das tuas palavras traz luz.', 'Salmos 119:130'] },
  { id: 'brasil', nome: 'Brasil dos povos indígenas', nivel: 27, ano: 1450, oque: 'Jogar peteca e aprender tupi', lembranca: 'Peteca', licao: 'Cuidar da floresta é cuidar da vida.', verso: ['Do Senhor é a terra e a sua plenitude.', 'Salmos 24:1'] },
  { id: 'voo', nome: 'O avião de Santos Dumont', nivel: 32, ano: 1906, oque: 'Voar no catorze bis', lembranca: 'Hélice', licao: 'Errou? Tenta de novo.', verso: ['Eles subirão com asas como águias.', 'Isaías 40:31'] },
  { id: 'futuro', nome: 'Cidade do futuro', nivel: 40, ano: 2126, frente: true, oque: 'Ensinar um robô a plantar', lembranca: 'Sementinha do futuro', licao: 'O futuro começa com o que a gente faz hoje.', verso: ['Pensamentos de paz, para dar a vocês esperança e um futuro.', 'Jeremias 29:11'] },
];
export const epocaTempo = (id: string): Epoca | undefined => EPOCAS.find((x) => x.id === id);
/** Quantas vezes já foi em cada época; `museu` guarda o prêmio de completar todas. */
export type EstadoTempo = Record<string, number>;
export function lerTempo(v: unknown): EstadoTempo {
  const r: EstadoTempo = {}; if (!v || typeof v !== 'object') return r;
  for (const id of [...EPOCAS.map((x) => x.id), 'museu']) { const n = (v as Record<string, unknown>)[id]; if (typeof n === 'number' && Number.isFinite(n) && n > 0) r[id] = id === 'museu' ? 1 : Math.min(9999, Math.floor(n)); }
  return r;
}
/** O nível que falta alcançar (0: já abriu). Quem já foi uma vez não perde a época. */
export const fechadaAte = (p: Epoca, nivel: number, foi: EstadoTempo): number => (nivel >= p.nivel || foi[p.id] ? 0 : p.nivel);

/** A hora que a telinha pede: cheia para os pequenos, meia hora para os médios, de 15 em 15 para os maiores. Em minutos. */
export function pedeHora(n: 0 | 1 | 2, sorte = Math.random): { hora: number; de: number } {
  const passo = [60, 30, 15][n], voltas = 720 / passo; let hora = Math.floor(sorte() * voltas) * passo; if (n === 1 && hora % 60 === 0 && sorte() < 0.7) hora = (hora + 30) % 720; if (n === 2 && hora % 30 === 0 && sorte() < 0.8) hora = (hora + 15) % 720;
  // começa perto, para o ponteiro grande não precisar dar muitas voltas
  const longe = n === 0 ? (2 + Math.floor(sorte() * 4)) * 60 : (2 + Math.floor(sorte() * (n === 1 ? 2 : 4))) * passo;
  return { hora, de: (hora - longe + 720) % 720 };
}
export const horaEscrita = (m: number): string => `${Math.floor(m / 60) || 12}:${String(m % 60).padStart(2, '0')}`;
