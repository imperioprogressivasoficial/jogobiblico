/** As coisinhas que têm nome para ler e escrever. Sem acento na palavra de montar, para a criança não travar. */
export interface Palavra { id: string; nome: string }
const L = 'bola=BOLA casinha=CASA dado=DADO flor=FLOR lua=LUA sol=SOL sino=SINO urso=URSO balde=BALDE barco=BARCO livro=LIVRO peixinho=PEIXE chave=CHAVE coroa=COROA foguete=FOGUETE aviao=AVIÃO estrela=ESTRELA harpa=HARPA tambor=TAMBOR violao=VIOLÃO vela=VELA xicara=XÍCARA oculos=ÓCULOS maca=MAÇÃ uva=UVA kiwi=KIWI pera=PERA banana=BANANA laranja=LARANJA milho=MILHO cenoura=CENOURA nuvem=NUVEM gota=GOTA folha=FOLHA arca=ARCA concha=CONCHA chapeu=CHAPÉU sapato=SAPATO relogio=RELÓGIO panela=PANELA colher=COLHER escova=ESCOVA lampada=LÂMPADA lapis=LÁPIS joaninha=JOANINHA borboleta=BORBOLETA caracol=CARACOL piao=PIÃO presente=PRESENTE morango=MORANGO melancia=MELANCIA queijo=QUEIJO rosquinha=ROSQUINHA abacate=ABACATE cogumelo=COGUMELO passarinho=PÁSSARO sabonete=SABONETE bolo=BOLO coracao=CORAÇÃO';
export const PALAVRAS: Palavra[] = L.split(' ').map((q) => { const [id, nome] = q.split('='); return { id, nome }; });
export const simples = (l: Palavra[]): Palavra[] => l.filter((q) => /^[A-Z]+$/.test(q.nome));
/** A letra sem o acento, para comparar. */
export const base = (c: string): string => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const ALFABETO = 'ABCDEFGHIJLMNOPQRSTUVXZ'.split('');
/** Letras que se parecem: as mais difíceis de separar. */
export const PARECIDAS: Record<string, string> = { B: 'PRD', P: 'BRF', D: 'OBP', O: 'QCD', Q: 'OGC', C: 'GOQ', G: 'COQ', M: 'NHV', N: 'MHZ', F: 'EPT', E: 'FLB', T: 'FIL', L: 'IET', I: 'LTJ', J: 'ILU', U: 'VJO', V: 'UAN', R: 'PBK', S: 'ZXC', X: 'KVZ', K: 'XRH', H: 'NMK', A: 'VRH', Z: 'SNX' };
