import type { Lugar } from '../cenarios';

/** As surpresas do álbum, na ordem dos lugares. Metade lembra uma história da Bíblia. */
export interface Ficha { id: string; nome: string; lugar: Lugar; dica: string; verso?: [string, string] }
export const FICHAS: Ficha[] = [
  { id: 'radio', nome: 'Radinho dançante', lugar: 'cozinha', dica: 'Vire a cozinha para o lado. Tem alguém ali doido para cantar!' },
  { id: 'paes', nome: 'Torradeira sem fim', lugar: 'cozinha', dica: 'Uma torrada é pouco... E se eu tocar três vezes seguidas?', verso: ['E Jesus tomou os pães e, havendo dado graças, repartiu-os.', 'João 6:11'] },
  { id: 'meia', nome: 'Meia fujona', lugar: 'banho', dica: 'A máquina de lavar está com soluço. Cutuque três vezes!' },
  { id: 'belem', nome: 'Estrela de Belém', lugar: 'quarto', dica: 'Toque, toque, toque... na janela do quarto!', verso: ['E, vendo eles a estrela, alegraram-se muito com grande alegria.', 'Mateus 2:10'] },
  { id: 'vagalumes', nome: 'Coração de vaga-lumes', lugar: 'quarto', dica: 'As estrelas da parede do quarto têm cócegas.', verso: ['Vós sois a luz do mundo.', 'Mateus 5:14'] },
  { id: 'urso', nome: 'Rei Ursinho', lugar: 'quarto', dica: 'Quem mora na estante também quer carinho. Três carinhos!' },
  { id: 'borboleta', nome: 'Borboleta no nariz', lugar: 'quintal', dica: 'Ela foge... vá atrás! Na terceira vez ela pousa.' },
  { id: 'arco', nome: 'Arco-íris', lugar: 'quintal', dica: 'Faça cócegas no céu do quintal, lá no alto.', verso: ['O meu arco tenho posto na nuvem.', 'Gênesis 9:13'] },
  { id: 'passarinho', nome: 'Visita de penas', lugar: 'quintal', dica: 'Psiu! No quintal, fique quietinho sem tocar em nada.', verso: ['Olhai para as aves do céu.', 'Mateus 6:26'] },
  { id: 'lua', nome: 'Lua sorridente', lugar: 'quintal', dica: 'Ela só aparece no quintal depois do jantar.' },
  { id: 'pomba', nome: 'Pombinha do raminho', lugar: 'vila', dica: 'Quando você ouvir a história da arca, olhe o telhado da igreja!', verso: ['Eis, arrancada, uma folha de oliveira no seu bico.', 'Gênesis 8:11'] },
  { id: 'vitral', nome: 'Vidros que cantam', lugar: 'igreja', dica: 'Os dois vidros coloridos da igreja: um, depois o outro.' },
  { id: 'ovelha', nome: 'Ovelha número cem', lugar: 'parque', dica: 'Tem uma lãzinha branca espiando lá no parque.', verso: ['Alegrai-vos comigo, porque já achei a minha ovelha perdida.', 'Lucas 15:6'] },
  { id: 'zaqueu', nome: 'Quem subiu na árvore?', lugar: 'parque', dica: 'Alguém baixinho subiu para ver melhor. Chame três vezes!', verso: ['Zaqueu, desce depressa.', 'Lucas 19:5'] },
  { id: 'caracol', nome: 'Caracol atleta', lugar: 'academia', dica: 'Tem um atleta bem devagar na academia. Torça por ele!' },
  { id: 'laranjas', nome: 'Pipoca de laranja', lugar: 'mercado', dica: 'As frutas do mercado adoram pular. Conte até três!' },
  { id: 'novelo', nome: 'Novelo levado', lugar: 'atelie', dica: 'No ateliê, um novelo rola... e alguém corre atrás!' },
  { id: 'peixao', nome: 'O peixão de Jonas', lugar: 'praia', dica: 'Bata três vezes no mar. Alguém enorme vai responder!', verso: ['Preparou pois o Senhor um grande peixe.', 'Jonas 1:17'] },
  { id: 'jonas', nome: 'Jonas salvo do mar', lugar: 'praia', dica: 'Às vezes alguém acena lá no mar da praia, pedindo ajuda. Toque nele!', verso: ['Tu ouviste a minha voz.', 'Jonas 2:2'] },
];
