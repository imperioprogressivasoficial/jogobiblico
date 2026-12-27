/**
 * Casas e lugares: ela compra um terreno, constrói, vende ou aluga, e com o tempo compra lugares da cidade.
 *
 * - O terreno é dela para sempre. Vendeu a casa? Os balões levam a casa para a família nova, e o terreno fica livre para outra.
 * - O preço sai do que ela fez: o modelo, o lugar e o capricho (de 1 a 3 estrelas). Sempre aparecem as três contas: gastou, vendeu, sobrou.
 * - Aluguel e lugares da cidade rendem devagar, no relógio de verdade, até encher um dia. O que rende cai no caixa do negócio.
 * - De vez em quando um lugar pede conserto. Ninguém fica devendo: sem conserto, ele só descansa.
 * - Escola, igreja e hospital não estão à venda: são de todo mundo. Neles ela pode ajudar.
 *
 * Sem 3D, para o começo do jogo não carregar nada a mais. `testes/casas.cjs contas` mede quanto rende.
 */
import type { Estado } from '../dados';
import { nivel } from '../dados';
import { LANCHE } from '../dinheiro';
import { DIA, TURNO, contas } from '../negocio/dados';
import type { Predio } from '../vila';

/* ---------- terrenos ---------- */
export type Lote = 'pracinha' | 'riacho' | 'morro' | 'mirante';
/** `vale`: quanto o lugar puxa o preço da casa. */
export const LOTES: Record<Lote, { nome: string; perto: string; nivel: number; preco: number; vale: number }> = {
  pracinha: { nome: 'Terreno da pracinha', perto: 'Perto da pracinha', nivel: 12, preco: 250, vale: 1 },
  riacho: { nome: 'Terreno do riacho', perto: 'Pertinho do riacho', nivel: 14, preco: 450, vale: 1.1 },
  morro: { nome: 'Terreno do morro', perto: 'No alto do morro', nivel: 17, preco: 800, vale: 1.22 },
  mirante: { nome: 'Terreno do mirante', perto: 'Com a vista mais bonita', nivel: 21, preco: 1300, vale: 1.35 },
};
export const LISTA_LOTES = Object.keys(LOTES) as Lote[];

/* ---------- casas ---------- */
export type Planta = 'chale' | 'varanda' | 'sobrado' | 'arvore' | 'cogumelo' | 'castelo';
/** `material`: o que ela gasta para construir. `valor`: quanto a casa vale com duas estrelas, num terreno comum. `seca`: minutos que a massa pede. */
export const PLANTAS_CASA: Record<Planta, { nome: string; nivel: number; material: number; valor: number; seca: number }> = {
  chale: { nome: 'Chalezinho', nivel: 12, material: 120, valor: 190, seca: 1 },
  varanda: { nome: 'Casa com varanda', nivel: 14, material: 200, valor: 310, seca: 1.5 },
  sobrado: { nome: 'Sobrado', nivel: 17, material: 340, valor: 520, seca: 2 },
  cogumelo: { nome: 'Casa-cogumelo', nivel: 20, material: 520, valor: 800, seca: 2.5 },
  arvore: { nome: 'Casa na árvore', nivel: 24, material: 760, valor: 1170, seca: 3 },
  castelo: { nome: 'Castelinho', nivel: 30, material: 1200, valor: 1850, seca: 4 },
};
export const LISTA_CASAS = Object.keys(PLANTAS_CASA) as Planta[];
/** O que falta fazer: base, paredes, telhado e pintura. 4 é pronta. */
export type Etapa = 0 | 1 | 2 | 3 | 4;
export const ETAPAS = ['Base', 'Paredes', 'Telhado', 'Pintura'];
export const TINTAS_CASA = [0xf6d27a, 0xf2a58e, 0xf4b8c8, 0xa9d8c0, 0x9fcdea, 0xc9b6e6, 0xfff4e0];
export type Morador = 'iris' | 'cosmo' | 'vera' | 'zeca' | 'flora' | 'rui' | 'rubi' | 'nuvem' | 'bambu' | 'lili' | 'teo' | 'bia';
export const MORADORES: Record<Morador, string> = { iris: 'Íris', cosmo: 'Cosmo', vera: 'Vera', zeca: 'Zeca', flora: 'Flora', rui: 'Rui', rubi: 'Rubi', nuvem: 'Dona Nuvem', bambu: 'Bambu', lili: 'Lili', teo: 'Téo', bia: 'Bia' };
const GENTE = Object.keys(MORADORES) as Morador[];
export interface Oferta { quem: Morador; paga: number }
export interface CasaDela {
  planta: Planta; etapa: Etapa; /** Pontos de capricho, de 0 a 3 em cada etapa. */ capricho: number[]; cor: number; /** Quanto já gastou nela. */ gastou: number;
  /** Até quando a massa seca (relógio de verdade). */ seca: number; /** Quem alugou. */ mora: Morador | ''; /** As ofertas de hoje. */ ofertas: Oferta[]; dia: string;
}

/* ---------- lugares da cidade ---------- */
export type Compra = Extract<Predio, 'roupas' | 'atelie' | 'academia' | 'cinema' | 'mercado' | 'carros' | 'shopping' | 'aeroporto' | 'foguete'>;
/** `rende`: moedas por dia de jogo. `conserto`: o que quebra de vez em quando. */
export const LUGARES: Record<Compra, { nome: string; nivel: number; preco: number; rende: number; conserto: [string, number] }> = {
  roupas: { nome: 'Loja de roupas', nivel: 14, preco: 900, rende: 34, conserto: ['A vitrine embaçou', 18] },
  atelie: { nome: 'Ateliê', nivel: 16, preco: 1400, rende: 50, conserto: ['A máquina de costura parou', 26] },
  academia: { nome: 'Academia', nivel: 18, preco: 2000, rende: 70, conserto: ['A esteira parou', 36] },
  cinema: { nome: 'Cinema', nivel: 21, preco: 3000, rende: 102, conserto: ['A pipoqueira entupiu', 52] },
  mercado: { nome: 'Mercado', nivel: 25, preco: 4200, rende: 140, conserto: ['A geladeira esquentou', 72] },
  carros: { nome: 'Loja de carros', nivel: 29, preco: 5800, rende: 188, conserto: ['O elevador travou', 96] },
  shopping: { nome: 'Shopping', nivel: 35, preco: 9000, rende: 280, conserto: ['A escada rolante parou', 140] },
  aeroporto: { nome: 'Aeroporto', nivel: 43, preco: 14000, rende: 420, conserto: ['A luz da pista queimou', 210] },
  foguete: { nome: 'Estação de foguete', nivel: 52, preco: 21000, rende: 610, conserto: ['A torre pede parafusos', 300] },
};
export const LISTA_LUGARES = Object.keys(LUGARES) as Compra[];
/** De todo mundo: não se compram, se ajudam. */
export type DeTodos = 'escola' | 'hospital' | 'igreja';
export const DE_TODOS: Record<DeTodos, { nome: string; pede: string; vale: number }> = {
  escola: { nome: 'Escola', pede: 'Livros novos', vale: 20 }, hospital: { nome: 'Hospital', pede: 'Curativos', vale: 30 }, igreja: { nome: 'Igreja', pede: 'Pão para quem tem fome', vale: 10 },
};
export const LISTA_DE_TODOS = Object.keys(DE_TODOS) as DeTodos[];

export interface EstadoCasas {
  /** Os terrenos dela (para sempre) e a casa que está em cada um. */ tenho: Lote[]; lotes: Partial<Record<Lote, CasaDela>>;
  lugares: Partial<Record<Compra, { /** Pedacinho de moeda guardado. */ f: number; quebrou: boolean; ate: number }>>;
  visto: number; f: number;
  /** Na vida: casas vendidas, lucro das casas e ajudas dadas. */ vendeu: number; lucro: number; ajudou: number;
}
export const casasNovas = (): EstadoCasas => ({ tenho: [], lotes: {}, lugares: {}, visto: 0, f: 0, vendeu: 0, lucro: 0, ajudou: 0 });
const inteiro = (v: unknown, max: number, pad = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : pad);
const pedaco = (v: unknown) => (typeof v === 'number' && v >= 0 && v < 1 ? v : 0);
const ehMorador = (v: unknown): v is Morador => typeof v === 'string' && v in MORADORES;
function lerCasa(x: unknown): CasaDela | null {
  const v = x as Partial<CasaDela> | null;
  if (!v || typeof v !== 'object' || !LISTA_CASAS.includes(v.planta as Planta)) return null;
  const ofertas = (Array.isArray(v.ofertas) ? v.ofertas : []).filter((o) => o && ehMorador(o.quem) && inteiro(o.paga, 1e5) > 0).slice(0, 3).map((o) => ({ quem: o.quem, paga: inteiro(o.paga, 1e5) }));
  return { planta: v.planta as Planta, etapa: inteiro(v.etapa, 4) as Etapa, capricho: (Array.isArray(v.capricho) ? v.capricho : []).slice(0, 4).map((c) => inteiro(c, 3)), cor: inteiro(v.cor, TINTAS_CASA.length - 1), gastou: inteiro(v.gastou, 99999), seca: Math.min(inteiro(v.seca, 9e15), Date.now() + 6e5), mora: ehMorador(v.mora) ? v.mora : '', ofertas, dia: typeof v.dia === 'string' ? v.dia.slice(0, 10) : '' };
}
/** O que vem do disco pode ser antigo ou estar estragado. */
export function lerCasas(x: unknown): EstadoCasas {
  const n = casasNovas(), v = x as Partial<EstadoCasas> | null;
  if (!v || typeof v !== 'object') return n;
  for (const l of LISTA_LOTES) { const c = lerCasa(v.lotes?.[l]); if (c) n.lotes[l] = c; if (c || (Array.isArray(v.tenho) && v.tenho.includes(l))) n.tenho.push(l); }
  for (const l of LISTA_LUGARES) { const q = v.lugares?.[l]; if (q && typeof q === 'object') n.lugares[l] = { f: pedaco(q.f), quebrou: q.quebrou === true, ate: inteiro(q.ate, 200, 60) }; }
  n.visto = inteiro(v.visto, 9e15); n.f = pedaco(v.f); n.vendeu = inteiro(v.vendeu, 99999); n.lucro = inteiro(v.lucro, 9e6); n.ajudou = inteiro(v.ajudou, 99999);
  return n;
}
type E = Pick<Estado, 'casas' | 'negocio' | 'moedas' | 'xp'>;

/* ---------- comprar ---------- */
/** Paga com as moedas dela e, se faltar, com o caixa do negócio. Deixa sempre o lanche. */
function paga(e: E, v: number): boolean {
  const n = e.negocio, dela = Math.min(v, Math.max(0, e.moedas - LANCHE));
  if (v - dela > n.caixa) return false;
  e.moedas -= dela; n.caixa -= v - dela; contas(e).compra += v;
  return true;
}
/** Quantas moedas faltam para esta compra (0: já dá). */
export const falta = (e: Pick<Estado, 'moedas' | 'negocio'>, v: number): number => Math.max(0, v - Math.max(0, e.moedas - LANCHE) - e.negocio.caixa);
export const temLote = (e: Pick<Estado, 'casas'>, l: Lote): boolean => e.casas.tenho.includes(l);
export const casaEm = (e: Pick<Estado, 'casas'>, l: Lote): CasaDela | null => e.casas.lotes[l] ?? null;
export function compraLote(e: E, l: Lote): boolean {
  if (temLote(e, l) || nivel(e.xp) < LOTES[l].nivel || !paga(e, LOTES[l].preco)) return false;
  e.casas.tenho.push(l);
  return true;
}
/** Compra o material e começa. */
export function comeca(e: E, l: Lote, p: Planta): boolean {
  const c = PLANTAS_CASA[p];
  if (!temLote(e, l) || casaEm(e, l) || nivel(e.xp) < c.nivel || !paga(e, c.material)) return false;
  e.casas.lotes[l] = { planta: p, etapa: 0, capricho: [], cor: 0, gastou: c.material, seca: 0, mora: '', ofertas: [], dia: '' };
  return true;
}
/** Terminou uma etapa com este capricho (1 a 3). Base e paredes pedem um tempinho para secar; na primeira casa da vida, é bem rápido. */
export function fezEtapa(e: Pick<Estado, 'casas'>, l: Lote, capricho: number, agora = Date.now()): void {
  const c = casaEm(e, l);
  if (!c || c.etapa > 3) return;
  c.capricho[c.etapa] = Math.max(1, Math.min(3, Math.round(capricho)));
  if (c.etapa < 2) c.seca = agora + PLANTAS_CASA[c.planta].seca * 6e4 * (e.casas.vendeu ? 1 : 0.35);
  c.etapa = (c.etapa + 1) as Etapa;
}
export const secando = (c: CasaDela, agora = Date.now()): number => Math.max(0, c.seca - agora);
/** De 1 a 3 estrelas: a média do capricho. */
export const estrelas = (c: CasaDela): number => Math.max(1, Math.min(3, Math.round(c.capricho.reduce((a, b) => a + b, 0) / Math.max(1, c.capricho.length))));

/* ---------- vender e alugar ---------- */
/** Quanto a casa vale, pelo modelo, pelo lugar e pelo capricho. */
export const valor = (l: Lote, c: CasaDela): number => Math.round((PLANTAS_CASA[c.planta].valor * LOTES[l].vale * [0.86, 1, 1.16][estrelas(c) - 1]) / 5) * 5;
/** O aluguel de um dia: quem espera ganha mais do que quem vende, mas devagar. */
export const aluguel = (l: Lote, c: CasaDela): number => Math.max(4, Math.round(valor(l, c) * 0.055));
const hoje = () => new Date().toLocaleDateString('pt-BR');
const sorteia = <T>(l: T[], n: number): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r.slice(0, n); };
/** As três ofertas do dia: uma paga menos do que ela gastou, uma é justa e uma é boa. Amanhã vêm outras. */
export function ofertas(e: Pick<Estado, 'casas'>, l: Lote): Oferta[] {
  const c = casaEm(e, l);
  if (!c || c.etapa < 4) return [];
  if (c.dia !== hoje() || c.ofertas.length < 3) {
    const v = valor(l, c), mora = LISTA_LOTES.map((x) => casaEm(e, x)?.mora), quem = sorteia(GENTE.filter((g) => !mora.includes(g)), 3), r5 = (n: number) => Math.round(n / 5) * 5;
    c.ofertas = sorteia([r5(c.gastou * (0.78 + Math.random() * 0.12)), r5(v * (0.93 + Math.random() * 0.04)), r5(v * (1.02 + Math.random() * 0.1))], 3).map((paga, i) => ({ quem: quem[i], paga }));
    c.dia = hoje();
  }
  return c.ofertas;
}
/** Vende: o dinheiro entra, a casa vai embora e o terreno fica. Devolve quanto sobrou. */
export function vende(e: E, l: Lote, o: Oferta): number {
  const c = casaEm(e, l);
  if (!c || c.etapa < 4 || c.mora) return 0;
  const sobrou = o.paga - c.gastou;
  e.moedas += o.paga; contas(e).entrou += o.paga; e.casas.vendeu++; e.casas.lucro += Math.max(0, sobrou); delete e.casas.lotes[l];
  return sobrou;
}
export function aluga(e: E, l: Lote, quem: Morador, agora = Date.now()): boolean {
  const c = casaEm(e, l);
  if (!c || c.etapa < 4 || c.mora) return false;
  if (!rendendo(e)) e.casas.visto = agora;
  c.mora = quem;
  return true;
}
/** A família se despede, e a casa fica livre para vender ou alugar de novo. */
export function desocupa(e: Pick<Estado, 'casas'>, l: Lote): void { const c = casaEm(e, l); if (c) { c.mora = ''; c.dia = ''; } }

/* ---------- lugares da cidade ---------- */
export const dona = (e: Pick<Estado, 'casas'>, l: string): boolean => l in e.casas.lugares;
export function compraLugar(e: E, l: Compra, agora = Date.now()): boolean {
  if (dona(e, l) || nivel(e.xp) < LUGARES[l].nivel || !paga(e, LUGARES[l].preco)) return false;
  if (!rendendo(e)) e.casas.visto = agora;
  e.casas.lugares[l] = { f: 0, quebrou: false, ate: 50 + Math.floor(Math.random() * 40) };
  return true;
}
export function consertaLugar(e: E, l: Compra): boolean { const q = e.casas.lugares[l]; if (!q?.quebrou || !paga(e, LUGARES[l].conserto[1])) return false; q.quebrou = false; q.ate = 60 + Math.floor(Math.random() * 50); return true; }
export function ajuda(e: E, l: DeTodos): boolean { if (falta(e, DE_TODOS[l].vale) || !paga(e, DE_TODOS[l].vale)) return false; e.casas.ajudou++; return true; }

/* ---------- o que rende ---------- */
const rendendo = (e: Pick<Estado, 'casas'>): boolean => LISTA_LUGARES.some((l) => dona(e, l)) || LISTA_LOTES.some((l) => casaEm(e, l)?.mora);
/** Quanto entra por dia de jogo, agora. */
export const porDia = (e: Pick<Estado, 'casas'>): number => LISTA_LOTES.reduce((a, l) => { const c = casaEm(e, l); return a + (c?.mora ? aluguel(l, c) : 0); }, 0) + LISTA_LUGARES.reduce((a, l) => a + (e.casas.lugares[l] && !e.casas.lugares[l]!.quebrou ? LUGARES[l].rende : 0), 0);
export interface Rendeu { turnos: number; moedas: number; quebrou: Compra | '' }
/** Põe no caixa o que rendeu até agora. Chame de tempos em tempos e quando o jogo abre. */
export function rende(e: Pick<Estado, 'casas' | 'negocio'>, agora = Date.now()): Rendeu {
  const s = e.casas, r: Rendeu = { turnos: 0, moedas: 0, quebrou: '' };
  if (!rendendo(e) || !s.visto || agora < s.visto) { s.visto = agora; return r; }
  const q = Math.floor((agora - s.visto) / TURNO), turnos = Math.min(DIA, q);
  if (!turnos) return r;
  s.visto = q > DIA ? agora : s.visto + q * TURNO;
  for (let i = 0; i < turnos; i++) {
    for (const l of LISTA_LOTES) { const c = casaEm(e, l); if (c?.mora) s.f += aluguel(l, c) / DIA; }
    for (const l of LISTA_LUGARES) {
      const p = s.lugares[l];
      if (!p || p.quebrou) continue;
      s.f += LUGARES[l].rende / DIA;
      if (--p.ate <= 0 && !r.quebrou && !LISTA_LUGARES.some((x) => s.lugares[x]?.quebrou)) { p.quebrou = true; r.quebrou = l; }
    }
  }
  const m = Math.floor(s.f + 1e-9); s.f = Math.max(0, s.f - m);
  e.negocio.caixa = Math.min(9999, e.negocio.caixa + m); contas(e).entrou += m;
  r.turnos = turnos; r.moedas = m;
  return r;
}
/** Tem casa pronta para mexer, oferta esperando ou lugar pedindo conserto? */
export const chamaCasas = (e: Pick<Estado, 'casas'>, agora = Date.now()): boolean => LISTA_LUGARES.some((l) => e.casas.lugares[l]?.quebrou) || LISTA_LOTES.some((l) => { const c = casaEm(e, l); return !!c && !c.mora && (c.etapa === 4 ? c.dia !== hoje() : c.etapa > 0 && !secando(c, agora)); });
/** O nível em que tudo isto abre. */
export const NIVEL_CASAS = Math.min(...LISTA_LOTES.map((l) => LOTES[l].nivel));
