export const COMIDAS = [
  { id: 'alface', nome: 'Alface', preco: 0, fome: 10, alegria: 0 },
  { id: 'laranja', nome: 'Laranja', preco: 3, fome: 14, alegria: 4 },
  { id: 'cenoura', nome: 'Cenoura', preco: 3, fome: 16, alegria: 1 },
  { id: 'maca', nome: 'Maçã', preco: 4, fome: 16, alegria: 3 },
  { id: 'banana', nome: 'Banana', preco: 4, fome: 18, alegria: 3 },
  { id: 'melancia', nome: 'Melancia', preco: 8, fome: 30, alegria: 8 },
  { id: 'picole', nome: 'Picolé', preco: 8, fome: 8, alegria: 16 },
  { id: 'rosquinha', nome: 'Rosquinha', preco: 10, fome: 14, alegria: 18 },
  { id: 'bolinho', nome: 'Bolinho', preco: 12, fome: 18, alegria: 22 },
] as const;

export type Parte = 'cabeca' | 'corpo' | 'rosto';
/** `nivel`: a partir de quando aparece para comprar. */
export const ROUPAS: { id: string; parte: Parte; nome: string; preco: number; nivel: number }[] = [
  { id: 'laranja', parte: 'cabeca', nome: 'Laranjinha', preco: 0, nivel: 1 },
  { id: 'passadeira_laco', parte: 'cabeca', nome: 'Passadeira de laço', preco: 25, nivel: 1 },
  { id: 'passadeira_flor', parte: 'cabeca', nome: 'Passadeira de flor', preco: 40, nivel: 2 },
  { id: 'toalha', parte: 'cabeca', nome: 'Toalhinha', preco: 30, nivel: 2 },
  { id: 'passadeira_estrela', parte: 'cabeca', nome: 'Passadeira de estrela', preco: 60, nivel: 3 },
  { id: 'chapeu', parte: 'cabeca', nome: 'Chapéu de palha', preco: 80, nivel: 4 },
  { id: 'passadeira_perola', parte: 'cabeca', nome: 'Passadeira de pérola', preco: 110, nivel: 5 },
  { id: 'coroa', parte: 'cabeca', nome: 'Coroa', preco: 180, nivel: 6 },
  { id: 'listras', parte: 'corpo', nome: 'Camiseta listrada', preco: 30, nivel: 1 },
  { id: 'bolinhas', parte: 'corpo', nome: 'Camiseta de bolinha', preco: 50, nivel: 2 },
  { id: 'coracao', parte: 'corpo', nome: 'Camiseta de coração', preco: 70, nivel: 3 },
  { id: 'estrela', parte: 'corpo', nome: 'Camiseta de estrela', preco: 90, nivel: 4 },
  { id: 'cruz', parte: 'corpo', nome: 'Camiseta da cruz', preco: 110, nivel: 5 },
  { id: 'oculos', parte: 'rosto', nome: 'Óculos rosa', preco: 50, nivel: 2 },
  { id: 'oculos_azul', parte: 'rosto', nome: 'Óculos azul', preco: 70, nivel: 3 },
];

/** Amigos que chegam conforme o nível. */
export const AMIGOS = [
  { id: 'ovelha', nome: 'Lãzinha', nivel: 1 },
  { id: 'coelho', nome: 'Pulinho', nivel: 2 },
  { id: 'leao', nome: 'Judá', nivel: 3 },
  { id: 'jumento', nome: 'Tobias', nivel: 4 },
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

export type Medida = 'fome' | 'banho' | 'alegria' | 'sono';
export interface Estado {
  nome: string;
  sexo: 'menina' | 'menino';
  cor: string;
  aprendeu: boolean;
  moedas: number;
  xp: number;
  fome: number;
  banho: number;
  alegria: number;
  sono: number;
  tem: string[];
  usa: Record<Parte, string>;
  orou: string;
  recorde: number;
  som: boolean;
  quando: number;
}

export const CORES = [
  { id: '', nome: 'Caramelo', tom: '#c08350' }, { id: 'chocolate', nome: 'Chocolate', tom: '#70442b' }, { id: 'mel', nome: 'Mel', tom: '#eda93f' },
  { id: 'branca', nome: 'Neve', tom: '#f3e9dc' }, { id: 'cinza', nome: 'Cinza', tom: '#8c919e' }, { id: 'rosa', nome: 'Rosa', tom: '#f08fb0' },
];

/** Cada criança tem o seu perfil. Tudo fica só neste aparelho. */
export interface Perfil { id: string; jogador: string }
const LISTA = 'capivara.perfis';
const ANTIGA = 'capivara.v1';
let atual = '';
const chave = () => `${ANTIGA}.${atual}`;
export function perfis(): Perfil[] {
  try {
    const l = JSON.parse(localStorage.getItem(LISTA) ?? '[]') as Perfil[];
    return Array.isArray(l) ? l.filter((p) => p && typeof p.id === 'string' && typeof p.jogador === 'string') : [];
  } catch { return []; }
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
export function entrar(id: string): Estado { atual = id; return ler(); }
/** Lê só para mostrar no cartão do perfil. */
export function espiar(id: string): Estado { const a = atual; atual = id; const e = ler(); atual = a; return e; }
/** Quanto cada medida cai por hora (com o jogo aberto ou fechado). */
const QUEDA: Record<Medida, number> = { fome: 22, banho: 13, alegria: 18, sono: 12 };
export const MEDIDAS: Medida[] = ['fome', 'banho', 'alegria', 'sono'];

const novo = (): Estado => ({ nome: '', sexo: 'menina', cor: '', aprendeu: false, moedas: 40, xp: 0, fome: 45, banho: 40, alegria: 60, sono: 70, tem: ['laranja'], usa: { cabeca: '', corpo: '', rosto: '' }, orou: '', recorde: 0, som: true, quando: Date.now() });

export function ler(): Estado {
  try {
    const s = JSON.parse(localStorage.getItem(chave()) ?? 'null') as Partial<Estado> | null;
    if (!s || typeof s !== 'object') return novo();
    const e = { ...novo(), ...s };
    for (const m of MEDIDAS) e[m] = Number.isFinite(e[m]) ? e[m] : 50;
    if (!Array.isArray(e.tem)) e.tem = ['laranja'];
    if (!e.usa || typeof e.usa !== 'object') e.usa = novo().usa;
    const horas = Math.min(24, Math.max(0, (Date.now() - e.quando) / 36e5));
    // ela nunca chega a zero sozinha: fica com saudade, não sofre
    for (const m of MEDIDAS) e[m] = Math.max(Math.min(e[m], 12), e[m] - QUEDA[m] * horas);
    return e;
  } catch {
    return novo();
  }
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

export function gastar(e: Estado, dt: number, dormindo: boolean): void {
  for (const m of MEDIDAS) {
    if (m === 'sono' && dormindo) e.sono = Math.min(100, e.sono + dt * 5);
    else e[m] = Math.max(0, e[m] - (QUEDA[m] / 3600) * dt * (dormindo ? 0.4 : 1));
  }
}

export const nivel = (xp: number) => 1 + Math.floor(Math.sqrt(xp / 18));
export const faltaNivel = (xp: number) => {
  const n = nivel(xp);
  const a = (n - 1) ** 2 * 18;
  return (xp - a) / (n * n * 18 - a);
};
