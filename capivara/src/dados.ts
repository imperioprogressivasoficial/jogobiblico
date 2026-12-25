import { lerEsperto, type Materia, type Saber } from './esperto';
import type { FichaJogo } from './jogos/nucleo';
import { lerCanil, type Canil } from './canil';
import type { Roupa } from './catalogo';

export const COMIDAS = [
  { id: 'agua', nome: 'Água', preco: 0, fome: 0, alegria: 1, som: 'bebe' },
  { id: 'alface', nome: 'Alface', preco: 0, fome: 10, alegria: 0, som: 'folha' },
  { id: 'laranja', nome: 'Laranja', preco: 3, fome: 14, alegria: 4, som: 'suco' },
  { id: 'suco', nome: 'Suco de laranja', preco: 4, fome: 3, alegria: 6, som: 'bebe' },
  { id: 'cenoura', nome: 'Cenoura', preco: 3, fome: 16, alegria: 1, som: 'croc' },
  { id: 'maca', nome: 'Maçã', preco: 4, fome: 16, alegria: 3, som: 'croc' },
  { id: 'banana', nome: 'Banana', preco: 4, fome: 18, alegria: 3, som: 'mole' },
  { id: 'melancia', nome: 'Melancia', preco: 8, fome: 30, alegria: 8, som: 'suco' },
  { id: 'picole', nome: 'Picolé', preco: 8, fome: 8, alegria: 16, som: 'gelo' },
  { id: 'rosquinha', nome: 'Rosquinha', preco: 10, fome: 14, alegria: 18, som: 'mole' },
  { id: 'bolinho', nome: 'Bolinho', preco: 12, fome: 18, alegria: 22, som: 'mole' },
] as const;

export type Parte = 'cabeca' | 'rosto' | 'pescoco' | 'corpo' | 'maos' | 'pes' | 'costas';
/** Amigos que chegam conforme o nível. */
export const AMIGOS = [
  { id: 'ovelha', nome: 'Lãzinha', nivel: 1 },
  { id: 'coelho', nome: 'Pulinho', nivel: 3 },
  { id: 'leao', nome: 'Judá', nivel: 5 },
  { id: 'jumento', nome: 'Tobias', nivel: 8 },
] as const;

/** Almeida Revista e Corrigida antiga (domínio público). */
export const VERSICULOS = [
  ['O Senhor é o meu pastor; nada me faltará.', 'Salmos 23:1'],
  ['Este é o dia que fez o Senhor; regozijemo-nos e alegremo-nos nele.', 'Salmos 118:24'],
  ['Em paz também me deitarei e dormirei.', 'Salmos 4:8'],
  ['Tudo quanto tem fôlego louve ao Senhor.', 'Salmos 150:6'],
  ['Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.', 'Salmos 119:105'],
  ['Regozijai-vos, sempre, no Senhor.', 'Filipenses 4:4'],
  ['Deixai vir os pequeninos a mim.', 'Marcos 10:14'],
];

/** Quanto cada bebida mata a sede. */
export const SEDE: Record<string, number> = { agua: 45, suco: 32 };
export type Medida = 'fome' | 'sede' | 'banho' | 'alegria' | 'sono';
export interface Estado {
  nome: string;
  sexo: 'menina' | 'menino';
  cor: string;
  aprendeu: boolean;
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
  veiculo: string;
  /** Comidas trazidas do mercado, prontas para usar na cozinha. */
  despensa: Record<string, number>;
  /** Histórias dos bichos que ela já resolveu. */
  ajudou: string[];
  /** Os filhotinhos de estimação. */
  mascote: Canil;
  /** A última comida e quantas vezes seguidas: repetida demais, enjoa. */
  repete: { id: string; n: number };
  /** Quantas vezes a criança ajudou em cada sentimento. */
  sentiu: Record<string, number>;
  /** Pintura do rosto (imagem pequena) e a cor do batom. */
  maquiagem: { folha: string; batom: string };
  /** O que já rendeu moedas hoje. */
  hoje: { dia: string; feitos: string[]; /** Experiência já ganha hoje. */ xp?: number; /** Missões do dia e o que já aconteceu para elas. */ missoes?: string[]; viu?: string[]; /** Partidas de joguinho hoje. */ jogos?: number };
  /** Uma por missão cumprida; nunca diminui. */
  estrelas: number;
  /** Qual régua de níveis este salvo usa (a 2 é a da jornada longa). */
  regua: number;
  recorde: number;
  /** Estrelas e recordes dos joguinhos. */
  jogos: Record<string, FichaJogo>;
  /** Faixa de idade: 0 até 5, 1 de 6 a 8, 2 de 9 a 12 (-1 ainda não perguntou). */
  idade: number;
  /** Figurinha do jogador na tela de entrada. */
  foto: string;
  /** O que já sabe em cada matéria da escola. */
  escola: Partial<Record<Materia, Saber>>;
  /** Segundos de jogo por dia, só para o adulto ver. */
  uso: Record<string, number>;
  quando: number;
}

/** O que a criança escolheu num cômodo; o que falta fica como veio. */
export interface Comodo { parede?: string; piso?: string; quadro?: string; canto?: string; cores?: Record<string, string> }
export type NomeComodo = 'cozinha' | 'banho' | 'quarto';
export interface Casa { modelo: string; parede: string; telhado: string; porta?: string; janela?: string; cerca?: string; jardim?: string; comodos?: Partial<Record<NomeComodo, Comodo>>; /** papéis e pisos já comprados */ tenho?: string[] }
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
export const VEICULOS = [
  { id: 'bicicleta', nome: 'Bicicleta', preco: 60, nivel: 2 }, { id: 'moto', nome: 'Moto', preco: 220, nivel: 5 }, { id: 'carro', nome: 'Carro', preco: 450, nivel: 9 },
  { id: 'van', nome: 'Van', preco: 700, nivel: 13 }, { id: 'carrao', nome: 'Carrão esportivo', preco: 1200, nivel: 18 }, { id: 'corrida', nome: 'Carro de corrida', preco: 2000, nivel: 24 },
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
/** Guardada uma vez a cada entrada: salva a criança se o salvo de verdade estragar. */
const copia = () => `capivara.copia.${atual}`;
export function perfis(): Perfil[] {
  try {
    const l = JSON.parse(localStorage.getItem(LISTA) ?? '[]') as Perfil[];
    if (Array.isArray(l)) return l.filter((p) => p && typeof p.id === 'string' && ID.test(p.id) && typeof p.jogador === 'string');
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
  atual = id; const e = ler();
  try { if (e.nome) localStorage.setItem(copia(), JSON.stringify({ ...e, quando: Date.now() })); } catch { /* sem lugar para a cópia */ }
  return e;
}
export function apagarPerfil(id: string): void {
  try {
    localStorage.removeItem(`${ANTIGA}.${id}`); localStorage.removeItem(`capivara.copia.${id}`);
    localStorage.setItem(LISTA, JSON.stringify(perfis().filter((p) => p.id !== id)));
  } catch { /* navegação privada */ }
  if (atual === id) atual = '';
}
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

const novo = (): Estado => ({ nome: '', sexo: 'menina', cor: '', aprendeu: false, moedas: 40, xp: 0, regua: 2, estrelas: 0, fome: 45, sede: 55, banho: 40, alegria: 60, sono: 70, peso: 0, tem: [], repete: { id: '', n: 0 }, sentiu: {}, maquiagem: { folha: '', batom: '' }, usa: { cabeca: '', rosto: '', pescoco: '', corpo: '', maos: '', pes: '', costas: '' }, criadas: [], jogos: {}, orou: '', casa: casaPadrao(), garagem: [], veiculo: '', despensa: {}, ajudou: [], mascote: lerCanil(null), hoje: { dia: '', feitos: [] }, recorde: 0, idade: -1, foto: '', escola: {}, uso: {}, quando: Date.now() });

/* Um salvo estragado (campo faltando, texto no lugar de número, valor absurdo) não pode travar nem zerar o jogo. */
const numero = (v: unknown, p: number, a = 0, b = 100): number => { const n = typeof v === 'string' && v.trim() ? Number(v) : v; return typeof n === 'number' && Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : p; };
const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const textos = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : []);
const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const contas = (v: unknown, max: number): Record<string, number> => Object.fromEntries(Object.entries(objeto(v)).map(([k, n]) => [k, Math.floor(numero(n, 0, 0, max))]));
const soTextos = (v: unknown): Record<string, string> => Object.fromEntries(Object.entries(objeto(v)).filter((x): x is [string, string] => typeof x[1] === 'string'));
const daLista = (v: unknown, l: readonly { id: string }[], p: string): string => (l.some((x) => x.id === v) ? (v as string) : p);
function lerFicha(v: unknown): FichaJogo {
  const f = objeto(v), e = Array.isArray(f.e) ? f.e : [], r = Array.isArray(f.r) ? f.r : [];
  return { e: [0, 1, 2].map((i) => (Array.isArray(e[i]) ? e[i].map((q: unknown) => numero(q, 0, 0, 3)) : [])), r: [0, 1, 2].map((i) => numero(r[i], 0, 0, 1e6)), n: Math.floor(numero(f.n, 0, 0, 2)) as FichaJogo['n'], viu: f.viu === true };
}
function lerCasa(v: unknown): Casa {
  const o = objeto(v), c = { ...casaPadrao(), ...soTextos(o) } as Casa;
  c.modelo = daLista(c.modelo, CASAS, 'casinha'); c.parede = daLista(c.parede, PAREDES, 'amarela'); c.telhado = daLista(c.telhado, TELHADOS, 'vermelho');
  if (o.tenho) c.tenho = textos(o.tenho);
  if (o.comodos) c.comodos = Object.fromEntries(Object.entries(objeto(o.comodos)).map(([k, x]) => [k, { ...soTextos(x), ...(objeto(x).cores ? { cores: soTextos(objeto(x).cores) } : {}) }]));
  return c;
}
/** O salvo da vez; se ele veio cortado, vale a cópia do último dia bom. */
function salvo(): Record<string, unknown> | null {
  for (const k of [chave(), copia()]) {
    try { const s = JSON.parse(localStorage.getItem(k) ?? 'null'); if (s && typeof s === 'object' && !Array.isArray(s)) return s; } catch { /* tenta a cópia */ }
  }
  return null;
}
export function ler(): Estado {
  let s: Partial<Estado> | null = null;
  try { s = salvo(); } catch { /* navegação privada */ }
  if (!s) return novo();
  const n = novo(), e = { ...n, ...s, ...lerEsperto(s) };
  e.nome = texto(s.nome).slice(0, 12); e.sexo = s.sexo === 'menino' ? 'menino' : 'menina'; e.cor = daLista(s.cor, CORES, ''); e.aprendeu = s.aprendeu === true; e.orou = texto(s.orou);
  for (const m of MEDIDAS) e[m] = numero(s[m], 50);
  e.peso = numero(s.peso, 0, -1, 1);
  e.moedas = Math.floor(numero(s.moedas, n.moedas, 0, 999999));
  e.xp = numero(s.xp, 0, 0, 3e6);
  e.estrelas = Math.floor(numero(s.estrelas, 0, 0, 99999));
  e.recorde = numero(s.recorde, 0, 0, 1e6);
  if (s.regua !== 2) { e.xp = paraRegua2(e.xp); e.regua = 2; }
  e.tem = textos(s.tem).filter((x) => x !== 'laranja');
  e.usa = { ...n.usa, ...soTextos(s.usa) }; // quem jogava antes ganha as partes novas
  if (e.usa.cabeca === 'laranja') e.usa.cabeca = ''; // a laranja saiu da cabeça de vez
  e.criadas = Array.isArray(s.criadas) ? s.criadas.filter((r) => r && typeof r.id === 'string' && r.forma === 'criada' && !!r.extra) : [];
  e.casa = lerCasa(s.casa);
  e.garagem = textos(s.garagem).filter((x) => VEICULOS.some((v) => v.id === x));
  e.veiculo = e.garagem.includes(texto(s.veiculo)) ? texto(s.veiculo) : '';
  e.jogos = Object.fromEntries(Object.entries(objeto(s.jogos)).map(([k, f]) => [k, lerFicha(f)]));
  e.despensa = contas(s.despensa, 999);
  e.ajudou = textos(s.ajudou);
  e.mascote = lerCanil(s.mascote);
  e.repete = { id: texto(s.repete?.id), n: numero(s.repete?.n, 0) };
  e.maquiagem = { folha: texto(s.maquiagem?.folha), batom: texto(s.maquiagem?.batom) };
  e.sentiu = contas(s.sentiu, 1e6);
  const h = objeto(s.hoje), ms = textos(h.missoes);
  e.hoje = { dia: texto(h.dia), feitos: textos(h.feitos), xp: numero(h.xp, 0, 0, 1e6), jogos: numero(h.jogos, 0, 0, 1e4), viu: textos(h.viu), ...(ms.length === 3 ? { missoes: ms } : {}) };
  e.quando = numero(s.quando, Date.now(), 0, Date.now()); // relógio que voltou no tempo não conta ao contrário
  passou(e);
  return e;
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
  e.quando = Date.now();
  try {
    localStorage.setItem(chave(), JSON.stringify(e));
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
    else e[m] = Math.max(0, e[m] - ((QUEDA[m] * RITMO) / 3600) * dt * (dormindo ? 0.4 : 1));
  }
}

/** Experiência que pede o segundo nível; cada nível seguinte pede bem mais que o anterior (5 em alguns dias, 10 em semanas, 30 em meses). */
const PASSO = 30;
export const nivel = (xp: number) => 1 + Math.floor(Math.sqrt(xp / PASSO));
/** Quem já jogava na régua antiga continua com os amigos, o tamanho e o pedaço da barra que tinha. */
function paraRegua2(xp: number): number {
  const antigo = 1 + Math.floor(Math.sqrt(xp / 18));
  const parte = (xp - (antigo - 1) ** 2 * 18) / ((2 * antigo - 1) * 18);
  const agora = antigo > 5 ? antigo + 4 : [1, 3, 5, 8, 9][antigo - 1];
  return Math.floor(PASSO * ((agora - 1) ** 2 + parte * (2 * agora - 1)));
}
/** Quanto a experiência vale agora: no mesmo dia ela rende cada vez menos, e amanhã volta a valer inteira. */
function vale(e: Estado, xp: number): number {
  const ja = e.hoje.dia === new Date().toLocaleDateString('pt-BR') ? (e.hoje.xp ?? 0) : 0;
  return Math.round(xp * (ja < 120 ? 1 : ja < 200 ? 0.5 : 0.2) * 10) / 10;
}
export function rende(e: Estado, xp: number): number {
  const dia = new Date().toLocaleDateString('pt-BR'), v = vale(e, xp);
  if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
  e.hoje.xp = (e.hoje.xp ?? 0) + v;
  return v;
}
/** Conta mais uma partida de joguinho hoje e devolve quantas já foram, com esta. */
export function maisUmaPartida(e: Estado): number {
  const dia = new Date().toLocaleDateString('pt-BR');
  if (e.hoje.dia !== dia) e.hoje = { dia, feitos: [] };
  return (e.hoje.jogos = (e.hoje.jogos ?? 0) + 1);
}
/** Este prêmio faz subir de nível? (para a tela de fim de jogo dar a vez à festa) */
export const sobeCom = (e: Estado, xp: number) => nivel(e.xp + vale(e, xp)) > nivel(e.xp);
export const faltaNivel = (xp: number) => {
  const n = nivel(xp);
  const a = (n - 1) ** 2 * PASSO;
  return (xp - a) / (n * n * PASSO - a);
};
