/** As novidades do jogo, da mais antiga para a mais nova. Modo novo entra aqui no fim: quem já joga é avisado uma vez; conta nova já nasce sabendo de tudo. */
export interface Novidade { id: string; nome: string; texto: string; foto: string; /** Só avisa quem já pode usar. */ nivel?: number; /** Só para quem já tem o Príncipe. */ principe?: true }
export const NOVAS: readonly Novidade[] = [
  { id: 'mochila', nome: 'Mochila', texto: 'Loja, amigos, foto e missão agora moram aqui dentro!', foto: './arte/i/mochila.webp' },
  { id: 'roleta', nome: 'Roleta de prêmios', texto: 'Ela está sempre do lado da tela. Faça uma aula e gire!', foto: 'roleta' },
  { id: 'casa', nome: 'Casa maior', texto: 'Cada cômodo ganhou dois lados novos. Toque na setinha e mexa em tudo!', foto: './fotos/casa_sobrado.webp' },
  { id: 'principejogos2', nome: 'Jogos do Príncipe', texto: 'Agora são 11 jogos! Tem bolinha, pista de obstáculos, cabo de guerra, ovelhinhas, fotos e muito mais.', foto: './jogos/pr_bolinha.webp', principe: true },
  { id: 'principehist', nome: 'O Time do Príncipe', texto: 'Leleco, Tom e Crisinhe chegaram! Conserte a nave e devolva a cor de Paris.', foto: './principe/paris.webp', principe: true },
  { id: 'principeveneza', nome: 'Veneza', texto: 'Guie a gôndola com o dedo e ache o caminho certo. Abre no nível 8!', foto: './principe/veneza.webp', principe: true },
  { id: 'principeegito', nome: 'Pirâmide do Egito', texto: 'Entre no labirinto escuro com a lanterna e acenda as tochas. Abre no nível 10!', foto: './principe/egito.webp', principe: true },
  { id: 'principetoquio', nome: 'Festival no Japão', texto: 'Toque os tambores na batida da música e vença o duelo de dança. Abre no nível 13!', foto: './principe/toquio.webp', principe: true },
  { id: 'principeislandia', nome: 'Trenó na Islândia', texto: 'Desça a neve com o Príncipe, derreta o gelo com o dedo e acenda a joia da paz. Abre no nível 16!', foto: './principe/islandia.webp', principe: true },
  { id: 'principenovayork', nome: 'Balões em Nova York', texto: 'Ligue os balões iguais, e o escudo do Tom estoura todos! Depois ache o Príncipe nas caixas. Abre no nível 20!', foto: './principe/novayork.webp', principe: true },
  { id: 'principeaustralia', nome: 'Cangurus na Austrália', texto: 'Limpe a areia, siga as pegadas e pule de carona na bolsa da mamãe canguru. Abre no nível 25!', foto: './principe/australia.webp', principe: true },
  { id: 'principechina', nome: 'Dragão na China', texto: 'Voe com a pipa de dragão, acenda as lanternas da muralha e desenrole o Crisinhe. Abre no nível 30!', foto: './principe/china.webp', principe: true },
  { id: 'principeoficina', nome: 'Oficina das Estrelas', texto: 'Pule de planetinha em planetinha e gire o céu até as estrelas formarem um desenho. Abre no nível 36!', foto: './principe/oficina.webp', principe: true },
  { id: 'principecastelo', nome: 'Castelo de Lata', texto: 'O fim da grande aventura: passe pelas paredes, gire o escudo e salve o Crisinhe. Abre no nível 42!', foto: './principe/castelo.webp', principe: true },
  { id: 'principepedidos', nome: 'Passaporte do Príncipe', texto: 'São 33 missões novas! Farejar, juntar e guiar filhotes pelo mundo. Cada lugar dá um carimbo, uma lembrança e um chapéu para ele usar.', foto: './principe/passaporte.webp', principe: true },
  { id: 'principepapel', nome: 'O papel do Príncipe', texto: 'Ele late quando está apertado. Leve ele ao papel e troque por um limpinho!', foto: './principe/papel.webp', principe: true },
];
