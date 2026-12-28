import type { Parte } from './dados';
import { CORES, PANOS } from './estampas';
import { ROUPAS_FESTA } from './festas/temas';
import { TEMAS, chapeuDe } from './niver/temas';
import { LENDAS } from './lendas';

/** Uma roupinha da loja (ou feita no ateliê). para: quem costuma usar (o filtro da loja), mas todo mundo pode vestir tudo. */
export interface Roupa { id: string; parte: Parte; nome: string; preco: number; nivel: number; para: 'menina' | 'menino' | 'todos'; forma: string; a: string; b: string; c: string; est: string; /** Presente de uma festa: só aparece para quem ganhou. */ festa?: boolean; /** Do Passe da Capivara. */ lenda?: boolean; extra?: unknown }

const TODOS = 'vermelho.branco.marinho azul.creme.amarelo amarelo.branco.coral verde.creme.marrom menta.branco.coral marinho.vermelho.branco coral.creme.mar mar.branco.amarelo caramelo.creme.marrom cinza.branco.vermelho ceu.branco.marinho mostarda.branco.marinho roxo.amarelo.branco pessego.branco.mar preto.branco.vermelho'.split(' ');
const MENINA = 'rosa.branco.pink lilas.branco.roxo bebe.pink.branco menta.rosa.branco coral.bebe.branco amarelo.rosa.branco roxo.lilas.branco ceu.rosa.branco pink.bebe.branco pessego.branco.coral vinho.bebe.ouro branco.rosa.pink'.split(' ');
const MENINO = 'azul.branco.marinho verde.creme.marrom marinho.ceu.branco vermelho.marinho.branco caramelo.marrom.creme cinza.azul.branco mostarda.marinho.branco musgo.caramelo.creme ceu.marinho.branco marrom.creme.caramelo mar.marinho.branco preto.cinza.vermelho'.split(' ');
/** Nomes do que não é estampa de tecido. */
const OUTROS: Record<string, string> = {
  coelho: 'de coelho', gato: 'de gatinho', urso: 'de ursinho', panda: 'de panda', sapo: 'de sapinho', leao: 'de leão', abelha: 'de abelhinha', clara: '', escura: '', prata: '', perolas: 'de pérolas',
  coracao: 'de coração', estrela: 'de estrela', cruz: 'da cruz', pata: 'de patinha', flor: 'de flor', peixe: 'de peixinho', nuvem: 'de nuvem', pomba: 'de pombinha', coroa: 'de coroa', sol: 'de sol', arco: 'de arco-íris', barco: 'de barquinho', foguete: 'de foguete', sete: 'número 7', borboleta: 'de borboleta', capi: 'da Capibara', morango: 'de morango', nota: 'de música', raio: 'de raio', lua: 'de lua', folha: 'de folha', cereja: 'de cereja',
};
/** [formato, nome, gênero (m, f, mp, fp), para (a menina, o menino, t todos), preço, nível, quantas, jeitos]. Jeito com ':' já traz as cores. */
type Linha = [string, string, 'm' | 'f' | 'mp' | 'fp', 'a' | 'o' | 't', number, number, number, string];
const LINHAS: Record<Parte, Linha[]> = {
  cabeca: [
    ['lacinhos', 'Lacinhos', 'mp', 'a', 25, 1, 5, 'bolinhas liso xadrez coracoes listrinhas'], ['bone', 'Boné', 'm', 'o', 30, 1, 6, 'liso listras camuflado xadrez raios foguetes'], ['gorro', 'Gorro', 'm', 't', 35, 1, 6, 'listras noruega liso zigue bolinhas losango'],
    ['lacao', 'Laço grande', 'm', 'a', 40, 1, 5, 'bolinhas liso listras flores estrelas'], ['passadeira', 'Passadeira', 'f', 'a', 45, 2, 6, 'flores coracoes estrelas borboletas cruzes luas'], ['lenco', 'Lenço', 'm', 't', 30, 2, 5, 'bolinhas flores patinhas xadrez estrelas'],
    ['boina', 'Boina', 'f', 't', 50, 2, 5, 'liso xadrez liso escoces bolinhas'], ['festa', 'Chapéu de festa', 'm', 't', 45, 3, 5, 'listras confete zigue estrelas bolinhas'], ['praia', 'Chapéu de praia', 'm', 'a', 80, 3, 5, 'bolinhas flores listras xadrez morangos'],
    ['bichinho', 'Touca', 'f', 't', 90, 3, 8, 'coelho:branco.rosa.pink urso:caramelo.creme.marrom sapo:verde.creme.amarelo gato:cinza.rosa.branco leao:amarelo.caramelo.marrom panda:branco.preto.preto abelha:amarelo.preto.branco coelho:bebe.branco.rosa'], ['marinheiro', 'Chapéu de marinheiro', 'm', 'o', 70, 3, 4, 'liso listrinhas liso barcos'], ['bombeiro', 'Capacete', 'm', 'o', 85, 4, 4, 'estrelas cruzes coracoes estrelas'],
    ['cozinheiro', 'Chapéu de cozinheiro', 'm', 't', 65, 4, 4, 'liso:branco.vermelho.creme xadrez:branco.azul.creme bolinhas:branco.rosa.creme risca:creme.verde.branco'], ['vaqueiro', 'Chapéu de vaqueiro', 'm', 'o', 95, 4, 5, 'liso'], ['fones', 'Fones', 'mp', 't', 100, 5, 5, 'coracoes estrelas coracoes estrelas coracoes'], ['jardim', 'Coroa de flores', 'f', 'a', 110, 5, 5, 'flores'],
    ['aviador', 'Gorro de piloto', 'm', 'o', 120, 5, 4, 'liso'], ['cartola', 'Cartola', 'f', 'o', 120, 6, 4, 'liso'], ['tiara', 'Tiara', 'f', 'a', 160, 6, 5, 'liso:pink.ouro.branco prata:azul.ceu.branco liso:roxo.lilas.branco prata:rosa.bebe.branco liso:verde.menta.branco'], ['formatura', 'Chapéu de formatura', 'm', 't', 140, 7, 3, 'liso:marinho.amarelo.branco liso:vinho.ouro.branco liso:preto.vermelho.branco'],
    ['coroinha', 'Coroa', 'f', 't', 190, 7, 4, 'liso:vermelho.azul.branco liso:roxo.pink.branco prata:azul.mar.branco liso:verde.vermelho.branco'],
  ],
  rosto: [
    ['redondo', 'Óculos redondos', 'mp', 't', 30, 1, 9, 'escura clara'], ['quadrado', 'Óculos quadrados', 'mp', 'o', 35, 1, 9, 'clara escura'], ['coracao', 'Óculos de coração', 'mp', 'a', 45, 1, 8, 'escura'], ['gatinho', 'Óculos de gatinha', 'mp', 'a', 50, 2, 8, 'escura clara'], ['estrela', 'Óculos de estrela', 'mp', 't', 60, 2, 8, 'escura'], ['hexagono', 'Óculos hexagonais', 'mp', 't', 55, 3, 7, 'clara escura'],
    ['florzinha', 'Óculos de flor', 'mp', 'a', 65, 3, 8, 'escura clara'], ['aviadores', 'Óculos aviador', 'mp', 'o', 80, 4, 6, 'escura:ouro.ouro.marrom escura:prata.prata.marinho escura:ouro.ouro.verde escura:prata.prata.preto escura:ouro.ouro.azul escura:prata.prata.roxo'], ['nuvem', 'Óculos de nuvem', 'mp', 't', 70, 4, 7, 'escura'], ['esporte', 'Óculos de esporte', 'mp', 'o', 85, 5, 8, 'escura'], ['sol', 'Óculos de solzinho', 'mp', 't', 90, 5, 7, 'escura'], ['mergulho', 'Máscara de mergulho', 'f', 't', 100, 6, 8, 'escura'], ['borboleta', 'Óculos de borboleta', 'mp', 'a', 110, 6, 8, 'escura clara'],
  ],
  pescoco: [
    ['borboleta', 'Gravata-borboleta', 'f', 'o', 25, 1, 9, 'liso bolinhas listras xadrez estrelas'], ['lacarote', 'Laçarote', 'm', 'a', 25, 1, 8, 'bolinhas liso listrinhas coracoes xadrez'], ['lencinho', 'Lencinho', 'm', 't', 30, 1, 10, 'bolinhas flores xadrez patinhas listras folhas estrelas'], ['micangas', 'Colar de miçangas', 'm', 't', 35, 2, 8, 'coracoes estrelas flores cruzes'], ['gravata', 'Gravata', 'f', 'o', 40, 2, 10, 'listras liso bolinhas losango escoces peixes'], ['cachecol', 'Cachecol', 'm', 't', 50, 2, 10, 'listras escoces liso noruega zigue bolinhas'],
    ['sininho', 'Coleira de sininho', 'f', 't', 45, 3, 8, 'liso patinhas bolinhas estrelas'], ['renda', 'Gola de babado', 'f', 'a', 60, 3, 8, 'liso flores bolinhas coracoes'], ['havaiano', 'Colar de flores', 'm', 't', 65, 4, 8, 'liso'], ['pingente', 'Colar', 'm', 't', 80, 4, 10, 'coracoes:vermelho.ouro.branco cruzes:ouro.ouro.branco estrelas:amarelo.ouro.branco flores:rosa.prata.branco peixes:azul.prata.branco folhas:verde.ouro.branco gotas:ceu.prata.branco cruzes:prata.prata.branco coracoes:pink.prata.branco estrelas:roxo.prata.branco'],
    ['medalha', 'Medalha', 'f', 'o', 110, 5, 7, 'listras:vermelho.branco.ouro cruzes:azul.branco.ouro risca:verde.amarelo.ouro coracoes:rosa.branco.prata listras:marinho.vermelho.prata liso:roxo.lilas.ouro listras:amarelo.azul.ouro'], ['perolas', 'Colar de pérolas', 'm', 'a', 130, 6, 6, 'liso:branco.branco.rosa flores:bebe.branco.pink liso:creme.creme.verde flores:branco.lilas.roxo liso:ceu.ceu.azul flores:creme.pessego.coral'],
  ],
  corpo: [
    ['camiseta', 'Camiseta', 'f', 't', 30, 1, 14, 'capi foguete arco barco borboleta pata sol sete nuvem peixe raio pomba morango coroa'], ['regata', 'Regata', 'f', 't', 30, 1, 7, 'listras sol morangos raio folhas nota bolinhas'], ['mangalonga', 'Blusa', 'f', 't', 45, 1, 8, 'listras lua listrinhas folha bolinhas zigue flor ondas'], ['vestido', 'Vestido', 'm', 'a', 70, 2, 9, 'flores bolinhas morangos xadrez listras cerejas coracoes liso borboletas'], ['moletom', 'Moletom', 'm', 't', 75, 2, 8, 'liso estrela listras coracao raio camuflado pata nuvem'],
    ['jardineira', 'Jardineira', 'f', 't', 80, 2, 7, 'listras liso bolinhas listrinhas xadrez liso flores'], ['polo', 'Camisa polo', 'f', 'o', 55, 3, 6, 'liso listras risca peixes listrinhas losango'], ['pijama', 'Pijama', 'm', 't', 60, 3, 6, 'luas nuvens estrelas patinhas listras foguetes'], ['sueter', 'Suéter', 'm', 't', 85, 3, 6, 'noruega listras losango zigue liso coracoes'], ['bata', 'Bata', 'f', 'a', 75, 3, 6, 'flores liso folhas bolinhas borboletas cerejas'],
    ['social', 'Camisa', 'f', 'o', 90, 4, 6, 'risca xadrez liso escoces bolinhas barcos'], ['colete', 'Colete fofinho', 'm', 't', 95, 4, 5, 'liso'], ['chuva', 'Capa de chuva', 'f', 't', 100, 4, 5, 'liso:amarelo.azul.branco gotas:ceu.branco.azul bolinhas:rosa.branco.pink liso:verde.amarelo.branco liso:vermelho.creme.branco'], ['bailarina', 'Roupa de bailarina', 'f', 'a', 130, 5, 6, 'liso'], ['jaqueta', 'Jaqueta', 'f', 'o', 140, 5, 5, 'liso'], ['tunica', 'Túnica de José', 'f', 'o', 150, 6, 5, 'listras:vermelho.amarelo.azul listrinhas:azul.amarelo.vermelho listras:verde.creme.mostarda listrinhas:roxo.mostarda.menta risca:caramelo.creme.vinho'], ['princesa', 'Vestido de princesa', 'm', 'a', 200, 6, 6, 'liso'],
  ],
  maos: [
    ['mitene', 'Luvinhas', 'fp', 't', 25, 1, 10, 'liso listras noruega bolinhas zigue coracoes'], ['pulseira', 'Pulseiras', 'fp', 'a', 30, 1, 8, 'coracoes estrelas flores cruzes'], ['munhequeira', 'Munhequeiras', 'fp', 'o', 25, 1, 8, 'liso listras'], ['dedos', 'Luvas', 'fp', 't', 40, 2, 9, 'liso bolinhas listras estrelas risca'], ['semdedo', 'Luvas sem dedo', 'fp', 'o', 35, 2, 8, 'listras liso listrinhas losango'], ['pelinho', 'Luvas de pelinho', 'fp', 'a', 55, 3, 8, 'liso flores liso coracoes'],
    ['patinha', 'Luvas de patinha', 'fp', 't', 60, 3, 8, 'liso:caramelo.creme.marrom liso:cinza.rosa.branco liso:branco.rosa.bebe liso:amarelo.marrom.creme liso:preto.rosa.cinza liso:lilas.pink.branco liso:verde.creme.amarelo liso:pessego.coral.branco'], ['jardineiro', 'Luvas de jardim', 'fp', 't', 50, 3, 7, 'flores folhas bolinhas xadrez'], ['forno', 'Luvas de cozinha', 'fp', 't', 45, 4, 8, 'xadrez morangos bolinhas cerejas losango'], ['goleiro', 'Luvas de goleiro', 'fp', 'o', 80, 4, 8, 'liso'], ['fantoche', 'Luvas', 'fp', 't', 90, 5, 8, 'coelho:branco.bebe.rosa urso:caramelo.creme.marrom panda:branco.creme.preto gato:cinza.branco.rosa urso:pessego.branco.coral coelho:ceu.branco.azul gato:amarelo.creme.coral urso:lilas.branco.roxo'], ['heroi', 'Luvas de herói', 'fp', 'o', 95, 5, 6, 'liso'], ['longa', 'Luvas de princesa', 'fp', 'a', 110, 6, 8, 'liso'],
  ],
  pes: [
    ['meia', 'Meias', 'fp', 't', 20, 1, 9, 'listras bolinhas noruega coracoes zigue estrelas patinhas'], ['chinelo', 'Chinelos', 'mp', 't', 25, 1, 7, 'listras flores ondas folhas'], ['tenis', 'Tênis', 'm', 't', 45, 1, 9, 'liso listras raios xadrez bolinhas'], ['sandalia', 'Sandálias', 'fp', 't', 35, 2, 6, 'liso listras liso flores'], ['galocha', 'Galochas', 'fp', 't', 50, 2, 8, 'liso gotas bolinhas patinhas nuvens'], ['boneca', 'Sapatos de boneca', 'mp', 'a', 55, 2, 7, 'liso bolinhas coracoes'],
    ['pantufa', 'Pantufas', 'fp', 't', 60, 3, 8, 'coelho:branco.bebe.rosa urso:caramelo.creme.marrom sapo:verde.menta.creme panda:branco.creme.preto gato:cinza.branco.rosa coelho:bebe.branco.pink urso:lilas.branco.roxo gato:pessego.creme.coral'], ['canoalto', 'Tênis de cano alto', 'm', 't', 70, 3, 8, 'liso estrelas raios xadrez liso camuflado flores'], ['bailarina', 'Sapatilhas', 'fp', 'a', 65, 3, 6, 'liso'], ['neve', 'Botas de neve', 'fp', 't', 85, 4, 8, 'liso noruega liso xadrez'], ['vaqueira', 'Botas de vaqueiro', 'fp', 'o', 95, 4, 6, 'liso'], ['social', 'Sapatos de festa', 'mp', 'o', 90, 5, 5, 'listras losango liso'], ['lua', 'Botas de astronauta', 'fp', 'o', 120, 5, 6, 'liso'], ['patins', 'Patins', 'mp', 't', 150, 6, 7, 'liso'],
  ],
  costas: [
    ['escolar', 'Mochila da escola', 'f', 't', 40, 1, 14, 'liso estrelas bolinhas foguetes flores raios coracoes camuflado listras borboletas xadrez peixes'], ['bicho', 'Mochila', 'f', 't', 60, 1, 9, 'urso:caramelo.creme.marrom coelho:branco.bebe.rosa sapo:verde.creme.amarelo gato:cinza.branco.rosa panda:branco.creme.preto urso:lilas.branco.roxo coelho:bebe.branco.pink gato:pessego.creme.coral sapo:mar.menta.creme'], ['almofada', 'Mochila', 'f', 'a', 65, 2, 8, 'coracoes:pink.bebe.branco estrelas:amarelo.pessego.branco flores:lilas.rosa.branco nuvens:ceu.branco.rosa coracoes:vermelho.bebe.branco estrelas:menta.branco.rosa flores:coral.amarelo.branco nuvens:branco.rosa.ceu'], ['cesta', 'Cestinha de frutas', 'f', 't', 70, 2, 7, 'xadrez bolinhas listras flores'], ['capa', 'Capa de herói', 'f', 'o', 80, 2, 10, 'estrelas:vermelho.amarelo.branco liso:azul.vermelho.branco cruzes:branco.vermelho.ouro raios:roxo.amarelo.branco coracoes:pink.branco.ouro estrelas:marinho.ouro.branco liso:verde.amarelo.branco luas:preto.roxo.amarelo listras:mar.branco.ouro coroas:vinho.ouro.branco'], ['acampar', 'Mochila de passeio', 'f', 'o', 90, 3, 8, 'liso camuflado liso folhas'],
    ['joaninha', 'Asas de joaninha', 'fp', 'a', 90, 3, 5, 'liso:vermelho.preto.branco liso:amarelo.preto.branco liso:rosa.vinho.branco liso:azul.marinho.branco liso:menta.verde.branco'], ['casco', 'Casco de tartaruga', 'm', 'o', 95, 4, 6, 'liso:verde.musgo.caramelo liso:mar.menta.creme liso:caramelo.creme.marrom liso:azul.ceu.marinho liso:roxo.lilas.branco liso:coral.pessego.creme'], ['fada', 'Asas de borboleta', 'fp', 'a', 120, 4, 9, 'liso'], ['violao', 'Violão', 'm', 't', 130, 5, 7, 'liso:caramelo.marrom.creme listras:vermelho.preto.branco zigue:azul.amarelo.branco flores:rosa.pink.branco liso:mar.marinho.branco estrelas:roxo.amarelo.branco folhas:verde.creme.branco'], ['foguete', 'Mochila-foguete', 'f', 'o', 160, 5, 8, 'liso listras estrelas raios'], ['anjo', 'Asas de anjo', 'fp', 't', 180, 6, 6, 'liso:branco.creme.ouro liso:bebe.branco.pink liso:ceu.branco.azul liso:creme.ouro.vermelho liso:lilas.branco.roxo liso:menta.branco.mar'],
  ],
};
/** Peças de antes: continuam com quem já comprou. */
const DE_ANTES: [string, Parte, string, number, number, string, string][] = [
  ['passadeira_laco', 'cabeca', 'Passadeira de laço', 25, 1, 'lacao', 'pink.rosa.branco/liso'], ['passadeira_flor', 'cabeca', 'Passadeira de flor', 40, 2, 'passadeira', 'verde.branco.rosa/flores'], ['toalha', 'cabeca', 'Toalhinha', 30, 2, 'toalha', 'branco.ceu.azul/liso'], ['passadeira_estrela', 'cabeca', 'Passadeira de estrela', 60, 3, 'passadeira', 'roxo.amarelo.lilas/estrelas'], ['chapeu', 'cabeca', 'Chapéu de palha', 80, 4, 'praia', 'vermelho.creme.branco/liso'], ['passadeira_perola', 'cabeca', 'Passadeira de pérola', 110, 5, 'passadeira', 'bebe.branco.branco/perolas'], ['coroa', 'cabeca', 'Coroa', 180, 6, 'coroinha', 'vinho.azul.branco/liso'],
  ['listras', 'corpo', 'Camiseta listrada', 30, 1, 'camiseta', 'azul.branco.marinho/listras'], ['bolinhas', 'corpo', 'Camiseta de bolinha', 50, 2, 'camiseta', 'rosa.branco.pink/bolinhas'], ['coracao', 'corpo', 'Camiseta de coração', 70, 3, 'camiseta', 'amarelo.vermelho.branco/coracao'], ['estrela', 'corpo', 'Camiseta de estrela', 90, 4, 'camiseta', 'roxo.amarelo.branco/estrela'], ['cruz', 'corpo', 'Camiseta da cruz', 110, 5, 'camiseta', 'branco.mostarda.ouro/cruz'],
  ['oculos', 'rosto', 'Óculos rosa', 50, 2, 'redondo', 'rosa.pink.preto/escura'], ['oculos_azul', 'rosto', 'Óculos azul', 70, 3, 'redondo', 'azul.ceu.preto/escura'],
];
/** Só estas mudam de jeito no plural; cor com nome de coisa (caramelo, menta, vinho) fica igual. */
const PLURAL: Record<string, string> = { vermelho: 'vermelhos', vermelha: 'vermelhas', amarelo: 'amarelos', amarela: 'amarelas', roxo: 'roxos', roxa: 'roxas', branco: 'brancos', branca: 'brancas', preto: 'pretos', preta: 'pretas', verde: 'verdes', azul: 'azuis', marrom: 'marrons' };
/** Nome da cor combinando com a peça: vermelho, vermelha, vermelhos, vermelhas. */
export function nomeCor(c: string, g: 'm' | 'f' | 'mp' | 'fp'): string {
  const [, m, f] = CORES[c] ?? [0, '']; const p = g[0] === 'f' ? f ?? m : m;
  return g.length > 1 ? PLURAL[p] ?? p : p;
}
function faz(parte: Parte, l: Linha, k: number): Roupa[] {
  const [forma, nome, g, para, preco, nivel, n, jeitos] = l;
  const j = jeitos.split(' '); const cores = para === 'a' ? MENINA : para === 'o' ? MENINO : TODOS.flatMap((c, i) => (i % 3 === 2 ? [c, MENINA[(i / 3) | 0]] : [c]));
  return Array.from({ length: n }, (_, i) => {
    const [est, dela] = j[i % j.length].split(':');
    const [a, b, c] = (dela ?? cores[(k * 5 + i * (cores.length % 7 ? 7 : 5)) % cores.length]).split('.');
    const comoE = forma === 'aviadores' ? `de lente ${nomeCor(c, 'f')}` : forma === 'jardim' || forma === 'tunica' ? '' : OUTROS[est] ?? PANOS[est]?.nome ?? '';
    return { id: `${forma}_${parte[0]}${i}`, parte, forma, a, b, c, est, nivel: Math.max(1, nivel - 2) + (i < n * 0.55 ? 0 : Math.ceil((i - n * 0.55) * 1.2)), preco: preco + i * 5 + (est === 'liso' ? 0 : 5), para: para === 'a' ? 'menina' : para === 'o' ? 'menino' : 'todos', nome: [nome, forma === 'aviadores' ? '' : nomeCor(a, g), forma === 'pingente' ? comoE.replace('corações', 'coração').replace('cruzinhas', 'cruz').replace('estrelas', 'estrela').replace('flores', 'flor').replace('peixinhos', 'peixinho').replace('folhas', 'folha').replace('gotinhas', 'gotinha') : comoE].filter(Boolean).join(' ') };
  });
}
export const ROUPAS: Roupa[] = [
  ...DE_ANTES.map(([id, parte, nome, preco, nivel, forma, t]): Roupa => { const [c, est] = t.split('/'); const [a, b, d] = c.split('.'); return { id, parte, nome, preco, nivel, forma, a, b, c: d, est, para: /passadeira/.test(id) || id === 'bolinhas' || id === 'oculos' ? 'menina' : 'todos' }; }),
  ...(Object.keys(LINHAS) as Parte[]).flatMap((p) => LINHAS[p].flatMap((l, k) => faz(p, l, k))),
  ...ROUPAS_FESTA.map((r): Roupa => ({ ...r, para: 'todos', forma: 'objeto', a: 'amarelo', b: 'branco', c: 'vermelho', est: 'liso' })),
  ...TEMAS.map(({ id, nome, chapeu: [a, b, c, est] }): Roupa => ({ id: chapeuDe(id), parte: 'cabeca', nome: `Chapéu: ${nome}`, preco: 0, nivel: 1, para: 'todos', forma: 'festa', a, b, c, est, festa: true })), // um de cada festa de aniversário
  ...LENDAS.map((l): Roupa => ({ id: l.roupa, parte: l.parte, nome: l.nome, forma: l.forma, preco: 0, nivel: 1, para: 'todos', a: 'ouro', b: 'branco', c: 'vermelho', est: 'liso', festa: true, lenda: true })),
];
/**
 * Do nível 1 ao 100, com novidade em todos eles: mais da metade até o 30, quando os níveis são curtos, e o resto dali até o 100.
 * O preço e o nível escritos nas LINHAS só dizem o que é mais bonito: o mais simples abre primeiro.
 */
const ULTIMO = 100, COMECO = 6, MEIO = 30, CEDO = 0.58;
const CONTA: [number, number][] = [[1, 25], [5, 88], [10, 215], [20, 540], [30, 1000], [60, 1500], [100, 2400]];
const meio = (n: number): number => { const k = Math.max(1, CONTA.findIndex(([x]) => x >= n)), [a, p] = CONTA[k - 1], [b, q] = CONTA[k]; return p + ((q - p) * (n - a)) / (b - a); };
/** `vez`: cada parte começa num ponto diferente, para as novidades não caírem todas no mesmo nível. */
function espalha(l: Roupa[], vez: number): void {
  const formas = new Map<string, Roupa[]>(); for (const r of l) formas.set(r.forma, [...(formas.get(r.forma) ?? []), r]);
  const vale = (q: Roupa[]) => q.reduce((s, r) => s + r.preco, 0) / q.length;
  const nota = new Map<Roupa, number>();
  [...formas.values()].sort((a, b) => vale(a) - vale(b)).forEach((q, i, t) => q.sort((a, b) => a.preco - b.preco).forEach((r, k) => nota.set(r, (i + 0.5) / t.length + (0.34 * k) / q.length)));
  const fila = l.sort((a, b) => nota.get(a)! - nota.get(b)!), cedo = COMECO + Math.round((fila.length - COMECO) * CEDO), tarde = fila.length - cedo;
  fila.forEach((r, i) => { r.nivel = i < COMECO ? 1 : i < cedo ? 2 + Math.floor(((i - COMECO) * (MEIO - 1)) / (cedo - COMECO)) : MEIO + 1 + Math.floor(((i - cedo + vez) * (ULTIMO - MEIO)) / tarde); });
  for (let n = 1; n <= ULTIMO; n++) fila.filter((r) => r.nivel === n).forEach((r, i, q) => { const p = meio(n) * (0.8 + (0.45 * (i + 0.5)) / q.length), passo = p < 100 ? 5 : p < 400 ? 10 : 50; r.preco = Math.round(p / passo) * passo; });
}
(Object.keys(LINHAS) as Parte[]).forEach((p, i, t) => espalha(ROUPAS.filter((r) => r.parte === p && !r.festa), i / t.length));
// nível nenhum fica sem novidade, para menina ou para menino: quem ficou vazio pega uma peça do vizinho que tem mais
for (let n = MEIO + 1; n <= ULTIMO; n++) for (const s of ['menina', 'menino']) {
  const tem = (q: number) => ROUPAS.filter((r) => !r.festa && r.nivel === q && (r.para === 'todos' || r.para === s));
  if (tem(n).length) continue;
  const l = [n - 1, n + 1, n - 2, n + 2].filter((q) => q > MEIO && q <= ULTIMO).map(tem).sort((a, b) => b.length - a.length)[0];
  const r = l.find((x) => x.para === s) ?? l[l.length - 1];
  if (l.length > 1) r.nivel = n;
}
const POR_ID = new Map(ROUPAS.map((r) => [r.id, r]));
/** Roupas que a criança criou no ateliê entram aqui. */
let criadas: () => Roupa[] = () => [];
export function poeCriadas(f: () => Roupa[]): void { criadas = f; }
/** Não se compra: aparece sozinho na cabeça quando ela anda de bicicleta ou de moto. */
const CAPACETE = { id: 'capacete', nome: 'Capacete', parte: 'cabeca', forma: 'capacete', a: 'vermelho', b: 'azul', c: 'branco', est: 'liso', nivel: 1, preco: 0, para: 'todos' } as Roupa;
/** Também não se compra: a farda e a mochila aparecem na hora da escola e saem na volta (arrumar.ts). */
const DA_ESCOLA = [['farda_menina', 'Farda', 'corpo', 'farda', 'branco', 'marinho', 'ouro', 'saia'], ['farda_menino', 'Farda', 'corpo', 'farda', 'branco', 'marinho', 'ouro', 'bermuda'], ['mochila_escola', 'Mochila', 'costas', 'escolinha', 'vermelho', 'marinho', 'amarelo', 'liso']].map(([id, nome, parte, forma, a, b, c, est]) => ({ id, nome, parte, forma, a, b, c, est, nivel: 1, preco: 0, para: 'todos' }) as Roupa);
const ESPECIAIS = new Map([CAPACETE, ...DA_ESCOLA].map((r) => [r.id, r]));
export const achaRoupa = (id: string): Roupa | undefined => ESPECIAIS.get(id) ?? POR_ID.get(id) ?? criadas().find((r) => r.id === id);
export const daParte = (p: Parte): Roupa[] => [...criadas().filter((r) => r.parte === p), ...ROUPAS.filter((r) => r.parte === p)].sort((a, b) => a.nivel - b.nivel || a.preco - b.preco);
/** O que mostrar quando ela sobe de nível: três novidades, uma de cada tipo. */
export const chegaram = (n: number, sexo: string): Roupa[] => { const visto = new Set<Parte>(); return ROUPAS.filter((r) => r.nivel === n && !r.festa && (r.para === 'todos' || r.para === sexo) && !visto.has(r.parte) && visto.add(r.parte)).sort((a, b) => b.preco - a.preco).slice(0, 3); };
