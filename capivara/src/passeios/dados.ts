/** Os passeios da ilha: os pontos do mapa grande que viram lugar para visitar, cada um com uma coisa para fazer com as mãos. */
export interface Passeio {
  id: string; nome: string; /** Nível em que abre. */ nivel: number;
  /** Onde fica no mapa: x, z e a altura do nome. */ mapa: [x: number, z: number, alto: number];
  /** O que se faz lá. */ oque: string; licao: string; verso: [texto: string, ref: string];
}
export const PASSEIOS: Passeio[] = [
  { id: 'fazenda', nome: 'Fazenda', nivel: 4, mapa: [-3, -14.5, 2.4], oque: 'Dar comida aos bichos', licao: 'Cuidar dos bichos é cuidar do que Deus fez.', verso: ['O justo tem consideração pela vida dos seus animais.', 'Provérbios 12:10'] },
  { id: 'cachoeira', nome: 'Cachoeira', nivel: 5, mapa: [-13.4, -21, 2.8], oque: 'Deixar o lago limpinho', licao: 'A natureza é um presente. A gente cuida.', verso: ['Do Senhor é a terra e a sua plenitude.', 'Salmos 24:1'] },
  { id: 'acampamento', nome: 'Acampamento', nivel: 6, mapa: [-22.5, 7.8, 1.5], oque: 'Fogueira e estrelas', licao: 'Deus conhece cada estrela. E conhece você!', verso: ['Ele conta o número das estrelas. Ele chama a todas pelos seus nomes.', 'Salmos 147:4'] },
  { id: 'labirinto', nome: 'Labirinto', nivel: 7, mapa: [13.5, 7.6, 1.2], oque: 'Achar o amigo escondido', licao: 'Errou o caminho? Volta e tenta outro.', verso: ['A tua palavra é lâmpada para os meus pés, e luz para o meu caminho.', 'Salmos 119:105'] },
  { id: 'farol', nome: 'Farol', nivel: 9, mapa: [-36, 13, 4.6], oque: 'Guiar os barcos de noite', licao: 'Uma luz pequena ajuda muita gente.', verso: ['Vós sois a luz do mundo.', 'Mateus 5:14'] },
  { id: 'circo', nome: 'Circo', nivel: 11, mapa: [23, 8.2, 3.2], oque: 'Girar os pratos no picadeiro', licao: 'Caiu? Treina e tenta de novo.', verso: ['Não nos cansemos de fazer o bem.', 'Gálatas 6:9'] },
  { id: 'castelo', nome: 'Castelo', nivel: 14, mapa: [-33.5, -17, 3.9], oque: 'Vestir a armadura de Deus', licao: 'Coragem é escolher o bem.', verso: ['Seja forte e corajoso. Não tenha medo.', 'Josué 1:9'] },
  { id: 'arca', nome: 'Arca de Noé', nivel: 18, mapa: [-9, -35.6, 9.4], oque: 'Tapar as goteiras da chuva', licao: 'Depois da chuva vem o arco-íris.', verso: ['Coloco o meu arco-íris na nuvem.', 'Gênesis 9:13'] },
];
export const passeioDe = (id: string): Passeio | undefined => PASSEIOS.find((x) => x.id === id);
/** Quantas vezes já foi em cada lugar. */
export type EstadoPasseios = Record<string, number>;
export function lerPasseios(v: unknown): EstadoPasseios {
  const r: EstadoPasseios = {}; if (!v || typeof v !== 'object') return r;
  for (const { id } of PASSEIOS) { const n = (v as Record<string, unknown>)[id]; if (typeof n === 'number' && Number.isFinite(n) && n > 0) r[id] = Math.min(9999, Math.floor(n)); }
  return r;
}
/** O nível que falta alcançar (0: já abriu). Quem já foi uma vez não perde o lugar. */
export const presoAte = (p: Passeio, nivel: number, foi: EstadoPasseios): number => (nivel >= p.nivel || foi[p.id] ? 0 : p.nivel);
