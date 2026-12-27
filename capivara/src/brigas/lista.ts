/**
 * As brigas e os problemas dos amigos: quem, por quê, como se acalmam e como se resolve. As falas ficam em `falas.json`:
 * `bg_<id>` na voz de cada um dos dois (o que cada um reclama) e na voz dela (o que ela conclui no fim).
 * Para pôr outra: uma linha aqui, três falas lá e a figurinha (`node testes/bichos.cjs figurinhas <id>`).
 */
import type { Voz } from '../palco';
import { MAIS_VERSICULOS } from '../versiculos';

export type Calma = 'carinho' | 'respira' | 'conta' | 'agua' | 'abraco';
export type Jeito = 'dividir' | 'partir' | 'vez' | 'achar' | 'montar' | 'sorteio' | 'arrumar' | 'sentir' | 'tinta' | 'juntos' | 'musica' | 'troca';
export interface Briga { id: string; nome: string; a: Voz; b: Voz; calma: Calma; jeito: Jeito; /** As coisas da briga (chocolate, bola…) e, em `dividir`, quantas. */ com: string[]; verso: string }

/* id | nome | um | outro | como se acalmam | como se resolve | versículo */
export const BRIGAS: Briga[] = `
choco|O chocolate|coelho|leao|respira|partir chocolate|2 Coríntios 9:7
bombons|Os bombons|bia|teo|conta|dividir bombom 6|Atos 20:35
pipa|A pipa colorida|nino|bia|carinho|vez pipa|1 Coríntios 13:4
bone|O boné sumido|teo|nino|respira|achar bone|Romanos 12:18
torre|A torre de blocos|leao|coelho|conta|montar torre|Gálatas 6:2
cerca|A cor da cerca|tonico|nuvem|agua|tinta azul amarelo verde cerca|Eclesiastes 4:9
risada|A risada que doeu|coelho|tartaruga|abraco|sentir triste|Romanos 12:15
caixa|A caixa pesada|jumento|leao|agua|juntos caixa|Eclesiastes 4:9
brinquedos|A grande bagunça|ovelha|jumento|conta|arrumar bola bloco|Colossenses 3:17
bolo|O maior pedaço|rubi|ovelha|respira|partir bolo|Mateus 22:39
escorrega|Quem vai primeiro|bia|luli|carinho|sorteio escorrega|Mateus 5:9
cantiga|Quem canta mais alto|ovelha2|coelho|respira|musica|Salmos 33:3
lanche|A troca do lanche|ovelha|tartaruga|carinho|troca pao queijo|Lucas 6:31
morangos|Os morangos do jardim|rubi|nuvem|conta|dividir morango 8|2 Coríntios 9:7
bola|A bola nova|leao|teo|respira|vez bola|Lucas 6:31
oculos|Os óculos perdidos|lili|leoncio|agua|achar oculos|Provérbios 16:24
castelo|O castelo pisado|luli|teo|abraco|montar castelo|Colossenses 3:13
barco|A cor do barco|duda|luli|conta|tinta vermelho amarelo laranja barco|Romanos 12:18
apelido|O apelido|rubi|jumento|abraco|sentir triste|Provérbios 16:24
pedra|A pedra teimosa|tonico|leoncio|agua|juntos pedra|Gálatas 6:2
folhas|O jardim cheio de folhas|calma|tonico|respira|arrumar folha flor|Gálatas 6:2
pizza|A última pizza|teo|luli|conta|partir pizza|Atos 20:35
domino|O jogo de dominó|bento|bambu|agua|sorteio domino|Filipenses 4:5
banda|A banda da praça|bento|leoncio|carinho|musica|Salmos 95:1
chapeu|O chapéu e a flor|tuca|calma|carinho|troca flor chapeu|Atos 20:35
conchas|As conchinhas|luli|duda|respira|dividir concha 10|Lucas 6:31
cavalo|O cavalinho|ovelha|coelho|conta|vez cavalo|Gálatas 5:22
apito|Os apitos iguais|leoncio|duda|carinho|achar apito|Mateus 5:9
robo|O robô quebrado|nino|jumento|respira|montar robo|1 João 3:18
parede|A cor da parede|bia|rubi|agua|tinta vermelho branco rosa parede|Mateus 5:9
sozinha|Quem ficou de fora|bia|luli|abraco|sentir triste|João 13:34
carroca|Cada um para um lado|bambu|nino|conta|juntos carroca|Mateus 18:20
lixo|O lixo na areia|duda|tuca|agua|arrumar garrafa papel|Gálatas 6:9
melancia|A melancia gigante|tonico|bambu|agua|partir melancia|Lucas 6:31
brincadeira|Do que a gente brinca|coelho|tartaruga|carinho|sorteio cata|João 14:27
figurinhas|As figurinhas|nino|coelho|respira|dividir figurinha 8|Atos 20:35
xilofone|O xilofone|luli|rubi|carinho|vez xilofone|Romanos 12:15
ursinho|O ursinho perdido|ovelha|leao|abraco|achar urso|Provérbios 3:3
casinha|A casinha caiu|ovelha2|tartaruga|conta|montar casinha|Eclesiastes 4:9
balao|A cor do balão|coelho|ovelha|respira|tinta azul vermelho roxo balao|Eclesiastes 4:9
promessa|A promessa|teo|nino|abraco|sentir triste|1 João 3:18
lapis|Os lápis no chão|lili|teo|conta|arrumar lapis borracha|Colossenses 3:17
sanduiche|Um sanduíche só|jumento|nino|carinho|partir sanduiche|2 Coríntios 9:7
chefe|Quem é o chefe|leao|rubi|respira|sorteio coroa|Romanos 12:18
cenouras|As cenouras|coelho|jumento|agua|dividir cenoura 8|2 Coríntios 9:7
trem|O trenzinho|teo|ovelha2|conta|vez trem|1 Coríntios 13:4
chave|A chave da loja|bambu|tonico|carinho|achar chave|Romanos 12:18
carrinho|O carrinho quebrou|teo|leao|agua|montar carrinho|Gálatas 6:2
amigonovo|O amigo novo|ovelha2|leao|abraco|sentir triste a|1 João 4:11
frutas|As frutas da feira|bambu|rubi|respira|arrumar laranja maca|Gálatas 6:2
biscoitos|Os biscoitos da Dona Calma|calma|bento|conta|dividir biscoito 6|Lucas 6:31
foguete|O astronauta|coelho|nino|agua|vez foguete|Lucas 6:31
botao|O botão do vestido|nuvem|rubi|agua|achar botao|Provérbios 16:24
medroso|O medo do trovão|teo|leao|abraco|sentir medo|Isaías 41:10
bambole|O bambolê|rubi|bia|conta|vez bambole|Gálatas 5:22
janela|O lugar da janela|nuvem|tuca|carinho|sorteio janela|Mateus 5:9
bengala|A bengala do Vô|bento|calma|abraco|achar bengala|Mateus 5:9
empurrao|O empurrão|leao|nino|respira|sentir raiva a|Colossenses 3:13
livro|O livro de histórias|tartaruga|lili|carinho|vez livro|Romanos 12:15
`.trim().split('\n').map((l) => { const [id, nome, a, b, calma, jogo, verso] = l.split('|'), [jeito, ...com] = jogo.split(' '); return { id, nome, a: a as Voz, b: b as Voz, calma: calma as Calma, jeito: jeito as Jeito, com, verso }; });

/** O texto do versículo, igual ao que ela conta depois da oração. */
export const textoDe = (ref: string): string => MAIS_VERSICULOS.find((x) => x[1] === ref)?.[0] ?? '';
