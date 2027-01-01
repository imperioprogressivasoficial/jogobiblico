import { MAIS_VERSICULOS } from './versiculos';
import { cadernoNovo, lerCaderno, type Caderno } from './descobertas/plano';
import { arruma, entre, palavras, lerEscolhas } from './guarda';
import { nomeLimpo } from './texto';
import { lerEsperto, type Materia, type Saber } from './esperto';
import { lerHabitos, rotinaNova, type Rotina } from './aprende';
import { mudou } from './cofre';
import type { FichaJogo } from './jogos/nucleo';
import { lerCanil, type Canil } from './canil';
import { NOVAS } from './novas';
import type { Roupa } from './catalogo';
import { lerRel } from './relogio';
import { lerSaude, type Mal } from './males';
import { hortaNova, lerHorta, type EstadoHorta } from './horta/dados';
import { barracaNova, lerBarraca, type EstadoBarraca } from './barraca/dados';
import { lerNegocio, negocioNovo, type EstadoNegocio } from './negocio/dados';
import { casasNovas, lerCasas, type EstadoCasas } from './casas/dados';
import { cuidaNova, lerCuida, type EstadoCuida } from './cuida/dados';
import { lerSonhos, type EstadoSonhos } from './sonhos/dados';
import { lerMedalhas, type EstadoMedalhas } from './parede/dados';
import { lerReceitas, receitasNovas, type EstadoReceitas } from './receitas/dados';
import { lerVisitas, visitasNovas, type EstadoVisitas } from './visitas/dados';
import { lerNiver, niverNovo, type EstadoNiver } from './niver/dados';
import { lerRaposa, raposaNova, type EstadoRaposa } from './raposa/dados';
import { ficha, lerPrincipe, principeNovo, type EstadoPrincipe } from './principe/dados';
import { lerPasseios, type EstadoPasseios } from './passeios/dados';
import { lerTempo, type EstadoTempo } from './tempo/dados';
import { lerVivo, type EstadoVivo } from './vivo/dados';
import { LARES, conforto, lerLar, type EstadoLar, type Lar } from './lar/dados';
import { amigaNova, lerAmiga, type EstadoAmiga } from './amiga/dados';
import { lerRadio, radioNovo, type EstadoRadio } from './radio/estacoes';
import { lerTv, tvNova, type EstadoTv } from './tv/dados';
import { lerGrandes, type EstadoGrandes } from './missoes/guarda';
import { lerDiario, passaALimpo, type Diario } from './diario';
import { lembra, lerLacos, lerViveu, type Laco } from './povo/memoria';
import { lerOficina, oficinaNova, type Oficina } from './oficina/itens';

export const COMIDAS = [
  { id: 'agua', nome: 'Água', preco: 0, fome: 0, alegria: 1, som: 'bebe' },
  { id: 'suco', nome: 'Suco de laranja', preco: 4, fome: 3, alegria: 6, som: 'bebe' },
  { id: 'alface', nome: 'Alface', preco: 0, fome: 10, alegria: 0, som: 'folha' },
  { id: 'laranja', nome: 'Laranja', preco: 3, fome: 14, alegria: 4, som: 'suco' },
  { id: 'banana', nome: 'Banana', preco: 4, fome: 18, alegria: 3, som: 'mole' },
  { id: 'maca', nome: 'Maçã', preco: 4, fome: 16, alegria: 3, som: 'croc' },
  { id: 'cenoura', nome: 'Cenoura', preco: 3, fome: 16, alegria: 1, som: 'croc' },
  { id: 'pao', nome: 'Pão', preco: 2, fome: 15, alegria: 2, som: 'mole' },
  { id: 'capim', nome: 'Capim', preco: 0, fome: 12, alegria: 0, som: 'folha' },
  { id: 'ovo', nome: 'Ovo', preco: 3, fome: 16, alegria: 2, som: 'mole' },
  { id: 'pera', nome: 'Pera', preco: 4, fome: 17, alegria: 3, som: 'croc' },
  { id: 'uva', nome: 'Uva', preco: 5, fome: 15, alegria: 5, som: 'suco' },
  { id: 'kiwi', nome: 'Kiwi', preco: 5, fome: 14, alegria: 5, som: 'suco' },
  { id: 'morango', nome: 'Morango', preco: 5, fome: 12, alegria: 7, som: 'suco' },
  { id: 'melancia', nome: 'Melancia', preco: 8, fome: 30, alegria: 8, som: 'suco' },
  { id: 'milho', nome: 'Milho', preco: 4, fome: 20, alegria: 3, som: 'croc' },
  { id: 'abacate', nome: 'Abacate', preco: 6, fome: 24, alegria: 3, som: 'mole' },
  { id: 'queijo', nome: 'Queijo', preco: 6, fome: 19, alegria: 4, som: 'mole' },
  { id: 'sopa', nome: 'Sopa', preco: 7, fome: 32, alegria: 4, som: 'mole' },
  { id: 'tapioca', nome: 'Tapioca', preco: 8, fome: 28, alegria: 7, som: 'mole' },
  { id: 'prato', nome: 'Almoço', preco: 10, fome: 45, alegria: 5, som: 'mole' },
  { id: 'pipoca', nome: 'Pipoca', preco: 6, fome: 9, alegria: 12, som: 'croc' },
  { id: 'picole', nome: 'Picolé', preco: 8, fome: 8, alegria: 16, som: 'gelo' },
  { id: 'rosquinha', nome: 'Rosquinha', preco: 10, fome: 14, alegria: 18, som: 'mole' },
  { id: 'bolinho', nome: 'Bolinho', preco: 12, fome: 18, alegria: 22, som: 'mole' },
  { id: 'bolo', nome: 'Bolo', preco: 14, fome: 20, alegria: 24, som: 'mole' },
] as const;

export type Parte = 'cabeca' | 'rosto' | 'pescoco' | 'corpo' | 'maos' | 'pes' | 'costas';
/** Amigos que chegam conforme o nível. */
export const AMIGOS = [
  { id: 'ovelha', nome: 'Lãzinha', nivel: 1 },
  { id: 'coelho', nome: 'Pulinho', nivel: 3 },
  { id: 'leao', nome: 'Judá', nivel: 5 },
  { id: 'jumento', nome: 'Tobias', nivel: 8 },
] as const;

/** Almeida, edição de 1911 (domínio público), conferidos palavra por palavra; só a grafia é a de hoje. */
export const VERSICULOS = [
  ['O Senhor é o meu pastor; nada me faltará.', 'Salmos 23:1'],
  ['Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.', 'Salmos 118:24'],
  ['Em paz também me deitarei e dormirei.', 'Salmos 4:8'],
  ['Tudo quanto tem fôlego louve ao Senhor.', 'Salmos 150:6'],
  ['A tua palavra é uma lâmpada para os meus pés e uma luz para o meu caminho.', 'Salmos 119:105'],
  ['Regozijai-vos sempre no Senhor.', 'Filipenses 4:4'],
  ['Deixai vir os meninos a mim.', 'Marcos 10:14'],
  ['E viu Deus tudo quanto tinha feito, e eis que era muito bom.', 'Gênesis 1:31'],
  ['O Senhor teu Deus é contigo, por onde quer que andares.', 'Josué 1:9'],
  ['O homem vê o que está diante dos olhos, porém o Senhor olha para o coração.', '1 Samuel 16:7'],
  ['Em qualquer tempo que eu temer, me confiarei de ti.', 'Salmos 56:3'],
  ['Servi ao Senhor com alegria.', 'Salmos 100:2'],
  ['Louvai ao Senhor, porque ele é bom.', 'Salmos 136:1'],
  ['Em todo o tempo ama o amigo.', 'Provérbios 17:17'],
  ['Vós sois a luz do mundo.', 'Mateus 5:14'],
  ['Eis que eu estou convosco todos os dias.', 'Mateus 28:20'],
  ['Glória a Deus nas alturas, paz na terra, boa vontade para os homens.', 'Lucas 2:14'],
  ['Que vos ameis uns aos outros, assim como eu vos amei.', 'João 15:12'],
  ['Sede uns para com os outros benignos.', 'Efésios 4:32'],
  ['Regozijai-vos sempre.', '1 Tessalonicenses 5:16'],
  ['Em tudo dai graças.', '1 Tessalonicenses 5:18'],
  ['Nós o amamos a ele porque ele nos amou primeiro.', '1 João 4:19'],
];
const TODOS_VERSICULOS = [...VERSICULOS, ...MAIS_VERSICULOS];
export const totalVersos = TODOS_VERSICULOS.length;
/** O texto de um versículo da lista, pela referência. */
export const versiculo = (ref: string): string[] => TODOS_VERSICULOS.find((v) => v[1] === ref) ?? VERSICULOS[0];
/** Um versículo novo a cada oração: passa pela lista inteira antes de repetir, pulando de livro em livro. */
export function proximoVerso(e: Estado): string[] {
  const n = TODOS_VERSICULOS.length;
  const comeco = [...e.nome].reduce((s, c) => s + c.charCodeAt(0), 0); // cada capibara começa num lugar da lista
  return TODOS_VERSICULOS[(comeco + e.versos++ * SALTO) % n];
}
/** Primo, maior que qualquer divisor da lista: dando saltos dele, todos os versículos passam uma vez. */
const SALTO = 157;

/** Quanto cada bebida mata a sede. */
export const SEDE: Record<string, number> = { agua: 45, suco: 32 };
export type Medida = 'fome' | 'sede' | 'banho' | 'alegria' | 'sono';
export interface Estado {
  nome: string;
  sexo: 'menina' | 'menino';
  cor: string;
  aprendeu: boolean;
  /** A rotina que ela aprendeu da criança (aprende.ts). */
  habitos: Rotina;
  moedas: number;
  xp: number;
  fome: number;
  sede: number;
  banho: number;
  alegria: number;
  sono: number;
  /** -1 magrinha, 0 no ponto, 1 bem gordinha. */
  peso: number;
  tem: string[];
  usa: Record<Parte, string>;
  /** Roupas que a criança criou no ateliê. */
  criadas: Roupa[];
  orou: string;
  casa: Casa;
  garagem: string[];
  /** Os da loja do shopping; o último usado fica no fim. */
  brinquedos: string[];
  veiculo: string;
  /** Pintura, adesivos, rodas, enfeites e buzina dos veículos. */
  oficina: Oficina;
  /** Comidas trazidas do mercado, prontas para usar na cozinha. */
  despensa: Record<string, number>;
  /** Histórias dos bichos que ela já resolveu. */
  ajudou: string[];
  /** Os últimos problemas dos amigos que apareceram, para não repetir. */
  vistas: string[];
  /** Os filhotinhos de estimação. */
  mascote: Canil;
  /** A última comida e quantas vezes seguidas: repetida demais, enjoa. */
  repete: { id: string; n: number };
  /** Quantas vezes a criança ajudou em cada sentimento. */
  sentiu: Record<string, number>;
  /** Pintura do rosto (imagem pequena) e a cor do batom. */
  maquiagem: { folha: string; batom: string };
  /** O que já rendeu moedas hoje. */
  hoje: { dia: string; feitos: string[]; /** Experiência já ganha hoje. */ xp?: number; /** Missões do dia e o que já aconteceu para elas. */ missoes?: string[]; viu?: string[]; /** Partidas de joguinho hoje. */ jogos?: number; /** Quantas vezes cada atividade já foi feita e quanto cada grupo já pagou hoje (dinheiro.ts). */ vezes?: Record<string, number>; ganho?: Partial<Record<string, number>>; /** Conselhos já dados hoje. */ dicas?: Record<string, number> };
  /** Conselhos da educação positiva: [boas escolhas, todas]. */
  escolhas: Record<string, [number, number]>;
  /** O dia do jogo (relogio.ts): qual dia é, os segundos já vividos nele, se já foi à escola e o que o relógio já chamou. */
  rel: { d: number; t: number; foi: boolean; viu: string[] };
  /** A mamadeira do bebê: 0 nunca mamou, 1 está mamando, 2 já cresceu e se despediu dela. */
  mama: number;
  /** Quantos anjinhos já vieram chamar para orar: o próximo é sempre outro (anjos.ts). */
  anjo: number;
  /** Quantos versículos já recebeu (o próximo é sempre novo). */
  versos: number;
  /** O que ela está juntando moeda para comprar (ganhar.ts). */
  meta: string;
  /** Uma por missão cumprida; nunca diminui. */
  estrelas: number;
  /** Lugares da cidade que ficam abertos para sempre, mesmo antes do nível (quem já jogava antes das travas; estrada.ts). */
  livres: string[];
  /** Carimbos do passaporte: os lugares aonde já foi de avião, e a Lua. */
  passaporte: string[];
  /** Quantos carinhos cada bicho solto já ganhou: eles se lembram dela. */
  carinhos: Record<string, number>;
  /** A amizade com cada morador da cidade e o que ele lembra dela (povo/memoria.ts). */
  lacos: Record<string, Laco>;
  /** O último dia em que cada coisa aconteceu: é disso que os moradores puxam assunto. */
  viveu: Record<string, string>;
  /** Novidades da estrada da vida que já foram mostradas. */
  estrada: number;
  /** Qual régua de níveis este salvo usa (a 2 é a da jornada longa). */
  regua: number;
  recorde: number;
  /** Mais sobre Deus: histórias ouvidas, frutos da árvore (os de agora, os que ela ainda não viu e o dia de cada um), colheitas e agradecimentos. */
  fe: { ouviu: string[]; frutos: string[]; novos: string[]; dias: Record<string, string>; sentidos: number; cestas: number; gratos: number };
  /** Surpresas escondidas que a criança já achou. */
  surpresas: string[]; /** O caderno de descobertas (descobertas/plano.ts). */ caderno: Caderno;
  /** Prêmios (premios.ts): baús de nível já abertos, presentes do dia já pegos e o dia do último, e o dia da última volta da roda. */
  /** A saúde (saude.ts): do que está dodói, o dia em que ficou, quantas vezes o protetor ainda dá, o último dia com protetor e com casaco, e quantas vezes o Doutor Zelo cuidou dela. */
  /** A hortinha do quintal: canteiros, galinhas e passarinhos. */ horta: EstadoHorta;
  /** A barraquinha dela: fregueses, tamanho e onde já vendeu hoje. */ barraca: EstadoBarraca;
  /** O que está pronto para vender, a equipe e o caixa. */ negocio: EstadoNegocio;
  /** Os terrenos, as casas que ela construiu e os lugares da cidade que são dela. */ casas: EstadoCasas;
  /** O que está sujo ou fora do lugar em cada cômodo. */ cuida: EstadoCuida;
  /** Os sonhos que ela já teve. */ sonhos: EstadoSonhos;
  /** O rádio da casa. */ radio: EstadoRadio;
  /** As novidades do jogo que já foram contadas para ela (novas.ts). */ novas: string[];
  /** A TV do quarto e as Histórias do Vô Bento. */ tv: EstadoTv;
  /** As medalhas já penduradas na parede do quarto: 1 bronze, 2 prata, 3 ouro. */ medalhas: EstadoMedalhas;
  /** O caderno de receitas: estrelas, visitas e fãs (receitas/dados.ts). */ receitas: EstadoReceitas;
  /** As visitas às casas dos amigos (visitas/dados.ts). */ visitas: EstadoVisitas;
  /** Os aniversários dela: quantos anos, a próxima festa e a que está no meio (niver/dados.ts). */ niver: EstadoNiver;
  /** A história da Faísca, a raposa do susto (raposa/dados.ts). */ raposa: EstadoRaposa;
  /** O lulu da Pomerânia que mora com ela (principe/dados.ts). */ principe: EstadoPrincipe;
  /** Quantas vezes foi em cada passeio da ilha (passeios/dados.ts). */ passeios: EstadoPasseios;
  /** Quantas vezes foi em cada época (tempo/dados.ts). */ tempo: EstadoTempo;
  /** O que já descobriu tocando no cenário (vivo/dados.ts). */ vivo: EstadoVivo;
  /** As outras casas em que ela já morou ou pode morar. */ lar: EstadoLar;
  /** O que ela faz junto com a criança e como foi cada dia (amiga/dados.ts). */ amiga: EstadoAmiga;
  /** As missões grandes, uma por nível: quantas etapas ela já venceu. */ grandes: EstadoGrandes;
  saude: { mal: Mal | ''; dia: number; creme: number; passou: number; casaco: number; curas: number };
  /** A missão dos piratas: quantas paradas do mapa já ganhou e se o tesouro já foi pago. */
  piratas: { fase: number; pago: boolean };
  premios: { baus: number; dias: number; dia: string; roda: string };
  /** Estrelas e recordes dos joguinhos. */
  jogos: Record<string, FichaJogo>;
  /** Faixa de idade: 0 até 5, 1 de 6 a 8, 2 de 9 a 12 (-1 ainda não perguntou). */
  idade: number;
  /** Figurinha do jogador na tela de entrada. */
  foto: string;
  /** O que já sabe em cada matéria da escola. */
  escola: Partial<Record<Materia, Saber>>;
  /** As aulas da escola já feitas ('ciencias.agua') e as estrelas de cada uma, de 1 a 3. */
  aulas: Record<string, number>;
  /** Quantas perguntas da escola ela já acertou na vida (medalhas em escola/momentos.ts). */
  acertos: number;
  /** O que aprendeu e cuidou em cada dia (diario.ts). */
  diario: Diario;
  /** Segundos de jogo por dia, só para o adulto ver. */
  uso: Record<string, number>;
  quando: number;
}

/** O que a criança escolheu num cômodo; o que falta fica como veio. */
export interface Comodo { parede?: string; piso?: string; quadro?: string; canto?: string; cores?: Record<string, string> }
export type NomeComodo = 'cozinha' | 'banho' | 'quarto';
export interface Casa { modelo: string; parede: string; telhado: string; porta?: string; janela?: string; cerca?: string; jardim?: string; comodos?: Partial<Record<NomeComodo, Comodo>>; /** papéis e pisos já comprados */ tenho?: string[]; /** Onde a casa fica (lar/dados.ts). */ lar?: Lar; /** Quantas melhorias já tem, de 0 a 3. */ grau?: number }
export const casaPadrao = (): Casa => ({ modelo: 'casinha', parede: 'amarela', telhado: 'vermelho' });
export const CASAS = [{ id: 'casinha', nome: 'Casinha' }, { id: 'sobrado', nome: 'Sobrado' }, { id: 'cogumelo', nome: 'Cogumelo' }, { id: 'castelo', nome: 'Castelo' }];
export const PAREDES = [
  { id: 'amarela', nome: 'Amarela', tom: '#f7bd55' }, { id: 'rosa', nome: 'Rosa', tom: '#f48fb1' }, { id: 'azul', nome: 'Azul', tom: '#62b4ec' }, { id: 'verde', nome: 'Verde', tom: '#86cf74' },
  { id: 'lilas', nome: 'Lilás', tom: '#ab8fe2' }, { id: 'laranja', nome: 'Laranja', tom: '#ff9650' }, { id: 'branca', nome: 'Branca', tom: '#f8eedd' },
];
export const TELHADOS = [
  { id: 'vermelho', nome: 'Vermelho', tom: '#d9483b' }, { id: 'azul', nome: 'Azul', tom: '#3c6fd1' }, { id: 'verde', nome: 'Verde', tom: '#3f9a52' }, { id: 'roxo', nome: 'Roxo', tom: '#7a4fc0' },
  { id: 'marrom', nome: 'Marrom', tom: '#8a5230' }, { id: 'pink', nome: 'Pink', tom: '#ee5f95' }, { id: 'turquesa', nome: 'Turquesa', tom: '#22a7a0' },
];
/** Os preços andam juntos com o que cada atividade paga (dinheiro.ts); quem já comprou continua com o seu. O carro é de gente grande: chega quando ela fica adulta. */
export const VEICULOS = [
  { id: 'bicicleta', nome: 'Bicicleta', preco: 450, nivel: 2 }, { id: 'moto', nome: 'Moto', preco: 600, nivel: 5 }, { id: 'carro', nome: 'Carro', preco: 950, nivel: 10 },
  { id: 'van', nome: 'Van', preco: 1600, nivel: 13 }, { id: 'carrao', nome: 'Carrão esportivo', preco: 2600, nivel: 18 }, { id: 'corrida', nome: 'Carro de corrida', preco: 4200, nivel: 24 },
  // a loja de carros abre no nível 10: cinco modelos para deixar com a cara dela
  { id: 'joaninha', nome: 'Joaninha', preco: 1300, nivel: 10 }, { id: 'jipe', nome: 'Jipe', preco: 1500, nivel: 10 }, { id: 'picape', nome: 'Picape', preco: 1700, nivel: 10 },
  { id: 'conversivel', nome: 'Conversível', preco: 2100, nivel: 10 }, { id: 'futuro', nome: 'Carro do futuro', preco: 2900, nivel: 10 },
];
/** Histórias da Bíblia; quem conta é um amigo (as frases h1 a h4 em falas.json). */
export const HISTORIAS = [
  { quem: 'ovelha', nome: 'A ovelhinha perdida', ref: 'Lucas 15' }, { quem: 'coelho', nome: 'Deus criou tudo', ref: 'Gênesis 1' },
  { quem: 'leao', nome: 'Daniel e os leões', ref: 'Daniel 6' }, { quem: 'jumento', nome: 'O jumentinho de Jesus', ref: 'Lucas 19' },
] as const;

export const CORES = [
  { id: '', nome: 'Caramelo', tom: '#c08350' }, { id: 'chocolate', nome: 'Chocolate', tom: '#70442b' }, { id: 'mel', nome: 'Mel', tom: '#eda93f' },
  { id: 'branca', nome: 'Neve', tom: '#f3e9dc' }, { id: 'cinza', nome: 'Cinza', tom: '#8c919e' }, { id: 'rosa', nome: 'Rosa', tom: '#f08fb0' },
];

/** Cada criança tem o seu perfil. Tudo fica só neste aparelho. */
export interface Perfil { id: string; jogador: string }
const LISTA = 'capivara.perfis';
const ANTIGA = 'capivara.v1';
let atual = '';
const ID = /^[\w-]{1,24}$/;
const chave = () => `${ANTIGA}.${atual}`;
export function perfis(): Perfil[] {
  try {
    const l = JSON.parse(localStorage.getItem(LISTA) ?? '[]') as Perfil[];
    if (Array.isArray(l)) return l.filter((p) => p && typeof p.id === 'string' && ID.test(p.id) && typeof p.jogador === 'string').slice(0, 30).map((p) => ({ id: p.id, jogador: nomeLimpo(p.jogador, 14) || 'Jogador' }));
  } catch { /* estragou: refaz logo abaixo */ }
  return achaPerfis();
}
/** Se a lista de jogadores estragar, cada um volta pelo próprio salvo, com o nome da capivara dele. */
function achaPerfis(): Perfil[] {
  const l: Perfil[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (k.startsWith(`${ANTIGA}.`)) { const id = k.slice(ANTIGA.length + 1); if (ID.test(id)) l.push({ id, jogador: espiar(id).nome || 'Jogador' }); }
    }
  } catch { /* navegação privada */ }
  return l;
}
export function novoPerfil(jogador: string): Perfil {
  const p = { id: Date.now().toString(36), jogador };
  try {
    const l = perfis();
    // quem já jogava antes dos perfis continua de onde parou
    const antes = l.length ? null : localStorage.getItem(ANTIGA);
    if (antes) { localStorage.setItem(`${ANTIGA}.${p.id}`, antes); localStorage.removeItem(ANTIGA); }
    localStorage.setItem(LISTA, JSON.stringify([...l, p]));
  } catch { /* navegação privada */ }
  return p;
}
export function renomeia(id: string, jogador: string): void {
  try { localStorage.setItem(LISTA, JSON.stringify(perfis().map((p) => (p.id === id ? { ...p, jogador } : p)))); } catch { /* navegação privada */ }
}
export function entrar(id: string): Estado {
  atual = id;
  const e = ler();
  // uma cópia por entrada: se o celular desligar no meio de uma gravação, a capibara da criança não se perde
  if (e.nome) try { localStorage.setItem(`${COPIA}.${id}`, JSON.stringify({ ...e, quando: Date.now() })); } catch { /* sem espaço: segue sem a cópia */ }
  return e;
}
/** Conta excluída fica 30 dias na lixeira: dedo errado de criança não apaga a capivara de ninguém. */
const LIXO = 'capivara.lixo';
const GUARDA_LIXO = 30 * 864e5;
export interface Excluida { id: string; jogador: string; estado: string; quando: number }
export function lixeira(): Excluida[] {
  try {
    const l = JSON.parse(localStorage.getItem(LIXO) ?? '[]') as Excluida[];
    if (Array.isArray(l)) return l.filter((p) => p && ID.test(p.id) && typeof p.estado === 'string' && Number.isFinite(p.quando) && Date.now() - p.quando < GUARDA_LIXO).slice(0, 6).map((p) => ({ ...p, jogador: nomeLimpo(String(p.jogador), 14) || 'Jogador' }));
  } catch { /* estragou: começa outra */ }
  return [];
}
const poeLixo = (l: Excluida[]): void => { try { if (l.length) localStorage.setItem(LIXO, JSON.stringify(l.slice(0, 6))); else localStorage.removeItem(LIXO); } catch { /* sem espaço: apaga sem guardar */ } };
/** Ao abrir o jogo: o que passou de 30 dias some de vez. */
export function limpaLixeira(): void { try { if (localStorage.getItem(LIXO)) poeLixo(lixeira()); } catch { /* navegação privada */ } }
/** Quantos dias faltam para sumir de vez. */
export const diasNoLixo = (p: Excluida): number => Math.max(1, Math.ceil((p.quando + GUARDA_LIXO - Date.now()) / 864e5));
export function devolve(id: string): void {
  const p = lixeira().find((x) => x.id === id);
  if (!p) return;
  try {
    localStorage.setItem(`${ANTIGA}.${id}`, p.estado);
    localStorage.setItem(LISTA, JSON.stringify([...perfis().filter((x) => x.id !== id), { id, jogador: p.jogador }]));
  } catch { return; }
  poeLixo(lixeira().filter((x) => x.id !== id));
  mudou(true);
}
export function apagaDeVez(id: string): void { poeLixo(lixeira().filter((x) => x.id !== id)); mudou(true); }
export function apagarPerfil(id: string): void {
  try {
    const p = perfis().find((x) => x.id === id), estado = localStorage.getItem(`${ANTIGA}.${id}`);
    if (p && estado) poeLixo([{ id, jogador: p.jogador, estado, quando: Date.now() }, ...lixeira().filter((x) => x.id !== id)]);
    localStorage.removeItem(`${ANTIGA}.${id}`);
    localStorage.removeItem(`${COPIA}.${id}`);
    localStorage.setItem(LISTA, JSON.stringify(perfis().filter((p) => p.id !== id)));
  } catch { /* navegação privada */ }
  if (atual === id) atual = '';
  mudou(true);
}
/** Muda alguma coisa no jogo de uma criança que não está jogando agora. */
export function mexeNoSalvo(id: string, f: (e: Estado) => void): void { const a = atual; atual = id; const e = ler(); f(e); gravar(e); atual = a; }
/** Para de gravar: o que está no aparelho acabou de ser trocado. */
export const perfilDeAgora = (): string => atual;
export function larga(): void { atual = ''; }
/** Lê só para mostrar no cartão do perfil. */
export function espiar(id: string): Estado { const a = atual; atual = id; const e = ler(); atual = a; return e; }
/** Quanto cada medida cai por hora (com o jogo aberto ou fechado). */
const QUEDA: Record<Medida, number> = { fome: 22, sede: 20, banho: 13, alegria: 18, sono: 12 };
/** Abaixo disto ela começa a emagrecer. */
const FAMINTA = 25;
/** Comer sem fome engorda; comer depois de emagrecer recupera. Doce engorda um pouco mais. */
export function engorda(e: Estado, c: { fome: number; alegria: number }): void {
  if (e.peso < 0) e.peso = Math.min(0, e.peso + c.fome * 0.014);
  else if (e.fome > 70) e.peso = Math.min(1, e.peso + 0.05 + Math.max(0, e.fome + c.fome - 100) * 0.007 + (c.alegria > 10 ? 0.05 : 0));
}
/** -1 magrinha, 0 no ponto, 1 gordinha. */
export const faixa = (peso: number) => (peso > 0.35 ? 1 : peso < -0.35 ? -1 : 0);
export const FASES = [{ nivel: 1, menina: 'Bebê', menino: 'Bebê' }, { nivel: 5, menina: 'Jovem', menino: 'Jovem' }, { nivel: 10, menina: 'Adulta', menino: 'Adulto' }] as const;
/** 0 bebê, 1 jovem, 2 adulta. */
export const fase = (xp: number) => (nivel(xp) >= FASES[2].nivel ? 2 : nivel(xp) >= FASES[1].nivel ? 1 : 0);
export const MEDIDAS: Medida[] = ['fome', 'sede', 'banho', 'alegria', 'sono'];

const feNova = (): Estado['fe'] => ({ ouviu: [], frutos: [], novos: [], dias: {}, sentidos: 0, cestas: 0, gratos: 0 });
/** O que já existia antes das travas: continua aberto para quem já jogava. */
const ANTIGOS = ['atelie', 'roupas', 'academia', 'praia', 'shopping'];
const LUGARES_CADERNO = ['cozinha', 'banho', 'quarto', 'quintal', 'vila', 'igreja', 'escola', 'mercado', 'parque', 'academia', 'atelie', 'praia', 'shopping', 'medico', 'horta'];
const novo = (): Estado => ({ novas: NOVAS.map((n) => n.id), tv: tvNova(), caderno: cadernoNovo(), medalhas: {}, receitas: receitasNovas(), visitas: visitasNovas(), niver: niverNovo(), raposa: raposaNova(), principe: principeNovo(), passeios: {}, tempo: {}, vivo: {}, lar: {}, amiga: amigaNova(), grandes: {}, livres: [], passaporte: [], carinhos: {}, lacos: {}, viveu: {}, estrada: 0, horta: hortaNova(), barraca: barracaNova(), negocio: negocioNovo(), casas: casasNovas(), sonhos: {}, radio: radioNovo(), cuida: cuidaNova(), saude: lerSaude(null), anjo: 0, versos: 0, acertos: 0, diario: {}, fe: feNova(), surpresas: [], piratas: { fase: 0, pago: false }, premios: { baus: 0, dias: 0, dia: '', roda: '' }, nome: '', sexo: 'menina', cor: '', aprendeu: false, habitos: rotinaNova(), moedas: 30, xp: 0, regua: 2, estrelas: 0, meta: '', mama: 0, rel: { d: 0, t: 0, foi: false, viu: [] }, fome: 45, sede: 55, banho: 40, alegria: 60, sono: 70, peso: 0, tem: [], repete: { id: '', n: 0 }, sentiu: {}, escolhas: {}, maquiagem: { folha: '', batom: '' }, usa: { cabeca: '', rosto: '', pescoco: '', corpo: '', maos: '', pes: '', costas: '' }, criadas: [], jogos: {}, orou: '', casa: casaPadrao(), brinquedos: [], garagem: [], veiculo: '', oficina: oficinaNova(), despensa: {}, ajudou: [], vistas: [], mascote: lerCanil(null), hoje: { dia: '', feitos: [] }, recorde: 0, idade: -1, foto: '', escola: {}, aulas: {}, uso: {}, quando: Date.now() });

const COPIA = 'capivara.copia';
/** O que está guardado; se o arquivo estragou, a cópia de quando ela entrou da última vez. */
function salvo(): unknown {
  for (const k of [chave(), `${COPIA}.${atual}`]) try { const s: unknown = JSON.parse(localStorage.getItem(k) ?? 'null'); if (s && typeof s === 'object' && !Array.isArray(s)) return s; } catch { /* estragado: tenta a cópia */ }
  return null;
}
/* O tipo certo de cada pedacinho, para um campo estragado não travar o jogo. */
const conta = (v: unknown): number => (typeof v === 'number' ? Math.floor(entre(v, 0, 1e6)) : 0);
const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const textos = (v: unknown): string[] => (Array.isArray(v) ? palavras(v) : []);
const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const contas = (v: unknown): Record<string, number> => Object.fromEntries(Object.entries(objeto(v)).map(([k, n]) => [k, conta(n)]));
const soTextos = (v: unknown): Record<string, string> => Object.fromEntries(Object.entries(objeto(v)).filter((x): x is [string, string] => typeof x[1] === 'string'));
const daLista = (v: string, l: readonly { id: string }[], p: string): string => (l.some((x) => x.id === v) ? v : p);
function lerCasa(v: unknown): Casa {
  const o = objeto(v), c = { ...casaPadrao(), ...soTextos(o) } as Casa;
  c.modelo = daLista(c.modelo, CASAS, 'casinha'); c.parede = daLista(c.parede, PAREDES, 'amarela'); c.telhado = daLista(c.telhado, TELHADOS, 'vermelho');
  if (!LARES.includes(c.lar as Lar)) delete c.lar;
  c.grau = typeof o.grau === 'number' ? Math.floor(entre(o.grau, 0, 3)) : 0;
  if (o.tenho) c.tenho = textos(o.tenho);
  if (o.comodos) c.comodos = Object.fromEntries(Object.entries(objeto(o.comodos)).map(([k, x]) => [k, { ...soTextos(x), ...(objeto(x).cores ? { cores: soTextos(objeto(x).cores) } : {}) }]));
  return c;
}
export function ler(): Estado {
  try {
    const cru = salvo(), s = arruma(novo(), cru);
    const e = { ...novo(), ...s, ...lerEsperto(s) };
    e.nome = nomeLimpo(e.nome, 12);
    if (e.sexo !== 'menino') e.sexo = 'menina';
    if (!CORES.some((c) => c.id === e.cor)) e.cor = '';
    for (const m of MEDIDAS) e[m] = entre(e[m], 0, 100);
    e.peso = entre(e.peso, -1, 1);
    for (const [k, max] of [['moedas', 1e6], ['xp', 3e6], ['estrelas', 1e6], ['recorde', 1e6]] as const) e[k] = Math.floor(entre(e[k], 0, max));
    e.quando = entre(e.quando, 0, Date.now());
    if (s.regua !== 2) { e.xp = paraRegua2(e.xp); e.regua = 2; }
    e.tem = palavras(e.tem); e.garagem = palavras(e.garagem).filter((x) => VEICULOS.some((v) => v.id === x)); e.ajudou = palavras(e.ajudou); e.vistas = palavras(e.vistas).slice(-40); e.brinquedos = palavras(e.brinquedos);
    if (!e.garagem.includes(e.veiculo)) e.veiculo = '';
    e.oficina = lerOficina(e.oficina, VEICULOS);
    if (cru) e.novas = textos(objeto(cru).novas); // quem já jogava é avisado do que chegou
    e.usa = { ...novo().usa, ...soTextos(e.usa) }; // quem jogava antes ganha as partes novas
    e.tem = e.tem.filter((x) => x !== 'laranja');
    if (e.usa.cabeca === 'laranja') e.usa.cabeca = ''; // a laranja saiu da cabeça de vez
    e.criadas = e.criadas.filter((r) => r && typeof r.id === 'string' && r.forma === 'criada' && !!r.extra).slice(0, 40).map((r) => ({ ...r, nome: nomeLimpo(String(r.nome ?? ''), 16) || 'Minha roupa' }));
    e.casa = lerCasa(e.casa); e.lar = lerLar(e.lar, lerCasa);
    e.jogos = Object.fromEntries(Object.entries(e.jogos).filter(([, f]) => Array.isArray(f?.e) && Array.isArray(f.r)).map(([id, f]) => [id, { e: [0, 1, 2].map((k) => (Array.isArray(f.e[k]) ? f.e[k] : []).slice(0, 12).map((q) => Math.floor(entre(Number(q) || 0, 0, 3)))), r: [0, 1, 2].map((k) => Math.floor(entre(Number(f.r[k]) || 0, 0, 1e6))), n: entre(Math.floor(Number(f.n) || 0), 0, 2) as 0 | 1 | 2, viu: !!f.viu, s: entre(Number(f.s) || 0, -9, 9) }]));
    e.despensa = Object.fromEntries(Object.entries(e.despensa).filter(([, q]) => typeof q === 'number' && q > 0).map(([id, q]) => [id, Math.floor(Math.min(q, 999))]));
    e.mascote = lerCanil(e.mascote); e.principe = lerPrincipe(e.principe);
    if (e.principe.veio && !e.mascote.lista.some((b) => b.tipo === 'principe')) { e.mascote.lista.push(ficha()); e.mascote.com = Math.max(0, e.mascote.com); }
    const r = objeto(e.repete), m = objeto(e.maquiagem), h = objeto(e.hoje), ms = textos(h.missoes);
    e.repete = { id: texto(r.id), n: conta(r.n) };
    e.maquiagem = { folha: texto(m.folha), batom: texto(m.batom) };
    e.sentiu = contas(e.sentiu);
    e.acertos = conta(e.acertos); e.anjo = conta(e.anjo); e.versos = conta(e.versos); e.diario = lerDiario(e.diario);
    e.hoje = { dia: texto(h.dia), feitos: textos(h.feitos), xp: conta(h.xp), jogos: conta(h.jogos), viu: textos(h.viu), dicas: contas(h.dicas), vezes: contas(h.vezes), ganho: contas(h.ganho), ...(ms.length === 3 ? { missoes: ms } : {}) };
    const f = objeto(e.fe);
    e.fe = { ouviu: textos(f.ouviu), frutos: textos(f.frutos), novos: textos(f.novos), dias: soTextos(f.dias), sentidos: conta(f.sentidos), cestas: conta(f.cestas), gratos: conta(f.gratos) };
    e.surpresas = textos(e.surpresas); e.caderno = lerCaderno(e.caderno, LUGARES_CADERNO);
    e.livres = cru && !('livres' in (cru as object)) ? [...ANTIGOS] : textos(e.livres); e.estrada = conta(e.estrada); e.passaporte = textos(e.passaporte);
    e.lacos = lerLacos(e.lacos); e.viveu = lerViveu(e.viveu);
    e.carinhos = Object.fromEntries(Object.entries(e.carinhos && typeof e.carinhos === 'object' ? e.carinhos : {}).filter(([k, v]) => /^[a-z]{2,12}$/.test(k) && Number.isFinite(v)).slice(0, 40).map(([k, v]) => [k, conta(v)]));
    e.saude = lerSaude(e.saude); e.horta = lerHorta(e.horta); e.barraca = lerBarraca(e.barraca); e.negocio = lerNegocio(e.negocio); e.casas = lerCasas(e.casas); e.cuida = lerCuida(e.cuida); e.sonhos = lerSonhos(e.sonhos); e.radio = lerRadio(e.radio); e.tv = lerTv(e.tv); e.medalhas = lerMedalhas(cru && !('medalhas' in (cru as object)) ? null : e.medalhas); e.receitas = lerReceitas(e.receitas); e.visitas = lerVisitas(e.visitas); e.niver = lerNiver(e.niver); e.raposa = lerRaposa(e.raposa); e.passeios = lerPasseios(e.passeios); e.tempo = lerTempo(e.tempo); e.vivo = lerVivo(e.vivo); e.amiga = lerAmiga(e.amiga); e.grandes = lerGrandes(e.grandes);
    const pi = objeto(e.piratas);
    e.piratas = { fase: Math.min(7, conta(pi.fase)), pago: pi.pago === true };
    const pr = objeto(e.premios);
    e.premios = { baus: conta(pr.baus), dias: conta(pr.dias), dia: texto(pr.dia), roda: texto(pr.roda) };
    e.escolhas = lerEscolhas(e.escolhas); e.meta = texto(e.meta).slice(0, 60); e.rel = lerRel(s); e.mama = e.mama === 1 || e.mama === 2 ? e.mama : 0;
    e.habitos = lerHabitos(e.habitos);
    passou(e);
    return e;
  } catch {
    return novo();
  }
}
/** O tempo com o jogo fechado (ou escondido atrás de outro aplicativo). */
export function passou(e: Estado): void {
  const horas = Math.min(24, Math.max(0, (Date.now() - e.quando) / 36e5));
  // com o jogo fechado: quem estava gordinha volta ao normal, e com fome vai emagrecendo
  const comFome = Math.max(0, horas - Math.max(0, (e.fome - FAMINTA) / QUEDA.fome));
  e.peso = Math.max(Math.min(0, e.peso), e.peso - (horas - comFome) * 0.1);
  e.peso = Math.max(Math.min(e.peso, -0.75), e.peso - comFome * 0.12);
  // ela nunca chega a zero sozinha: fica com saudade, não sofre
  for (const m of MEDIDAS) e[m] = Math.max(Math.min(e[m], 12), e[m] - QUEDA[m] * horas);
}

export function gravar(e: Estado): void {
  if (!atual) return;
  passaALimpo(e); lembra(e);
  e.quando = Date.now();
  try {
    localStorage.setItem(chave(), JSON.stringify(e));
    mudou();
  } catch {
    /* navegação privada: segue sem salvar */
  }
}

/** Com o jogo aberto o tempo corre mais depressa, para a criança ver o que muda. */
const RITMO = 3;
export function gastar(e: Estado, dt: number, dormindo: boolean): void {
  if (e.fome < FAMINTA) e.peso = Math.max(-1, e.peso - dt / 260);
  else if (e.peso > 0) e.peso = Math.max(0, e.peso - dt / 900);
  for (const m of MEDIDAS) {
    if (m === 'sono' && dormindo) e.sono = Math.min(100, e.sono + dt * 5);
    else e[m] = Math.max(0, e[m] - ((QUEDA[m] * RITMO) / 3600) * dt * (dormindo ? 0.4 : 1) * conforto(e.casa));
  }
}

/** Experiência que pede o segundo nível; até o 30, cada nível pede bem mais que o anterior (5 em alguns dias, 10 em semanas, 30 em meses). */
const PASSO = 30;
/** O fim da jornada. Do 30 em diante o nível ainda fica mais comprido, mas devagar: meia hora por dia chega no 100 em uns três anos. */
export const NIVEL_MAX = 100;
const CURVA = 30, DEPOIS = 1770, CRESCE = 9;
/** Com quanta experiência o nível `n` começa. */
export const comeco = (n: number): number => (n <= CURVA ? (n - 1) ** 2 * PASSO : (CURVA - 1) ** 2 * PASSO + DEPOIS * (n - CURVA) + CRESCE * (n - CURVA) * (n - CURVA - 1));
export const nivel = (xp: number): number => {
  if (xp < comeco(CURVA)) return 1 + Math.floor(Math.sqrt(xp / PASSO));
  let n = CURVA;
  while (n < NIVEL_MAX && xp >= comeco(n + 1)) n++;
  return n;
};
/** Depois do nível 100 a jornada continua: cada estrela dourada pede isto. */
const DOURADA = 3000;
export const douradas = (xp: number): number => Math.max(0, Math.floor((xp - comeco(NIVEL_MAX)) / DOURADA));
/** Quem já jogava na régua antiga continua com os amigos, o tamanho e o pedaço da barra que tinha. */
function paraRegua2(xp: number): number {
  const antigo = 1 + Math.floor(Math.sqrt(xp / 18));
  const parte = (xp - (antigo - 1) ** 2 * 18) / ((2 * antigo - 1) * 18);
  const agora = antigo > 5 ? antigo + 4 : [1, 3, 5, 8, 9][antigo - 1];
  return Math.floor(PASSO * ((agora - 1) ** 2 + parte * (2 * agora - 1)));
}
/** Quanto a experiência vale agora: no mesmo dia ela rende cada vez menos, e amanhã volta a valer inteira. */
const calendario = new Intl.DateTimeFormat('pt-BR');
function vale(e: Estado, xp: number): number {
  const ja = e.hoje.dia === calendario.format(new Date()) ? (e.hoje.xp ?? 0) : 0;
  return Math.round(xp * (ja < 120 ? 1 : ja < 200 ? 0.5 : 0.2) * 10) / 10;
}
export function rende(e: Estado, xp: number): number {
  const dia = calendario.format(new Date()), v = vale(e, xp);
  if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
  e.hoje.xp = (e.hoje.xp ?? 0) + v;
  return v;
}
/** Este prêmio faz subir de nível? (para a tela de fim de jogo dar a vez à festa) */
export const sobeCom = (e: Estado, xp: number) => { const v = e.xp + vale(e, xp); return nivel(v) > nivel(e.xp) || douradas(v) > douradas(e.xp); };
/** O pedaço da barra já cheio (no nível 100, o caminho da próxima estrela dourada). */
export const faltaNivel = (xp: number) => {
  const n = nivel(xp), a = comeco(n);
  return n === NIVEL_MAX ? ((xp - a) % DOURADA) / DOURADA : (xp - a) / (comeco(n + 1) - a);
};
