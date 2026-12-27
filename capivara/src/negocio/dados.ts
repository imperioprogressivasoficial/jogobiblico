/**
 * O negócio dela: colhe na horta, prepara na cozinha e vende na barraca. Sozinha no começo; depois, com a equipe.
 *
 * - Só se vende o que está pronto na prateleira, e só se prepara com o que veio da horta ou do mercado.
 * - Cada ajudante recebe o dia adiantado, e o dia dele só conta quando ele trabalhou. Ficou sem serviço: espera, sem gastar.
 * - De vez em quando alguma coisa quebra e pede conserto. Ninguém fica devendo: sem moeda, a equipe descansa.
 * - O tempo é o do relógio de verdade, então a equipe também trabalha com o jogo fechado, até encher um dia. Voltar mais vezes
 *   não é obrigação: nada estraga e ninguém vai embora por causa disso.
 *
 * Sem 3D, para o começo do jogo não carregar nada a mais. `testes/negocio.cjs contas` mede quanto rende um dia.
 */
import type { Estado } from '../dados';
import { nivel } from '../dados';
import { ABRE, PLANTAS, planta, relogioHorta, type Cultura } from '../horta/dados';
import { LUGAR, ONDES, PRODUTOS, VENDE, abertoEm, balcao, tamanho, type Onde, type Produto } from '../barraca/dados';
import { LANCHE } from '../dinheiro';

/* ---------- receitas ---------- */
export type Jeito = 'forno' | 'liqui' | 'panela' | 'tabua';
export interface Receita { jeito: Jeito; /** Cada vaga aceita um destes ingredientes da despensa. */ precisa: string[][]; /** Não vem da despensa: compra pronto, por este preço. */ compra?: number; /** O que se vê na bancada quando é comprado. */ mostra?: [string, string] }
const FRUTAS = ['morango', 'melancia', 'banana', 'maca', 'uva', 'kiwi', 'pera', 'laranja'];
export const RECEITAS: Record<Produto, Receita> = {
  bolinho: { jeito: 'forno', precisa: [['ovo'], ['cenoura', 'milho', 'banana', 'maca']] },
  suco: { jeito: 'liqui', precisa: [['laranja', 'cenoura'], ['cenoura', 'morango', 'melancia', 'laranja']] },
  salada: { jeito: 'tabua', precisa: [FRUTAS, FRUTAS] },
  sanduiche: { jeito: 'tabua', precisa: [['alface'], ['cenoura', 'queijo', 'ovo']] },
  brigadeiro: { jeito: 'panela', precisa: [], compra: 3, mostra: ['leite', 'chocolate'] },
  pipoca: { jeito: 'panela', precisa: [['milho'], ['milho']] },
  milho: { jeito: 'panela', precisa: [['milho'], ['milho']] },
  limonada: { jeito: 'liqui', precisa: [], compra: 2, mostra: ['limao', 'gelo'] },
  maca: { jeito: 'panela', precisa: [['maca'], ['maca']] },
  churros: { jeito: 'panela', precisa: [], compra: 4, mostra: ['farinha', 'leite'] },
  picole: { jeito: 'liqui', precisa: [['morango', 'uva', 'kiwi', 'melancia', 'laranja'], ['morango', 'uva', 'kiwi', 'melancia', 'laranja']] },
  geladinho: { jeito: 'liqui', precisa: [['uva', 'morango', 'melancia'], ['uva', 'morango', 'melancia', 'kiwi']] },
  queijo: { jeito: 'tabua', precisa: [['queijo'], ['queijo']] },
  coco: { jeito: 'tabua', precisa: [], compra: 5, mostra: ['coco', 'coco'] },
  acaraje: { jeito: 'panela', precisa: [], compra: 7, mostra: ['feijao', 'camarao'] },
};
/** Quantos saem de cada receita, e quanto cabe na prateleira. */
export const LOTE = 8;
export const CABE = 96;
const POR_PRODUTO = 32;

/* ---------- a equipe ---------- */
export type Posto = 'horta' | 'cozinha' | 'venda';
export type Ajudante = 'bento' | 'calma' | 'tonico' | 'rubi' | 'nuvem' | 'duda' | 'nino' | 'tuca' | 'leoncio';
export const POSTOS: Record<Posto, { nome: string; nivel: number; gente: [Ajudante, Ajudante, Ajudante] }> = {
  horta: { nome: 'Horta', nivel: 7, gente: ['bento', 'calma', 'tonico'] },
  cozinha: { nome: 'Cozinha', nivel: 8, gente: ['rubi', 'nuvem', 'duda'] },
  venda: { nome: 'Barraca', nivel: 9, gente: ['nino', 'tuca', 'leoncio'] },
};
export const LISTA_POSTOS = Object.keys(POSTOS) as Posto[];
export const NOME_AJUDANTE: Record<Ajudante, string> = { bento: 'Vô Bento', calma: 'Dona Calma', tonico: 'Seu Tonico', rubi: 'Rubi', nuvem: 'Dona Nuvem', duda: 'Duda', nino: 'Nino', tuca: 'Dona Tuca', leoncio: 'Leôncio' };
/** Quem sabe mais trabalha mais depressa e ganha mais. `depois`: níveis a mais do que o posto pede. */
export const JEITOS = [{ nome: 'Está aprendendo', paga: 8, ritmo: 0.6, depois: 0 }, { nome: 'Já sabe', paga: 12, ritmo: 1, depois: 3 }, { nome: 'Sabe tudo', paga: 18, ritmo: 1.6, depois: 10 }];
export const jeitoDe = (p: Posto, q: Ajudante): number => Math.max(0, POSTOS[p].gente.indexOf(q));
/** Um turno, e quantos cabem num dia de trabalho. Fora do jogo a equipe adianta no máximo um dia. */
export const TURNO = 57e3;
export const DIA = 20;
/** Serviço de um turno no ritmo 1: cuidados na horta, receitas na cozinha, unidades vendidas. */
const FAZ: Record<Posto, number> = { horta: 2, cozinha: 0.5, venda: 4 };
export const CONSERTO: Record<Posto, { nome: string; preco: number }> = { horta: { nome: 'O regador furou', preco: 8 }, cozinha: { nome: 'O forno parou', preco: 12 }, venda: { nome: 'O toldo rasgou', preco: 10 } };

export interface Vaga { quem: Ajudante | ''; /** Turnos que faltam do dia já pago. */ resta: number; /** O pedaço de serviço que sobrou do turno. */ f: number }
export interface EstadoNegocio {
  /** Pronto para vender. */ pronto: Partial<Record<Produto, number>>; equipe: Record<Posto, Vaga>;
  /** O que a barraca vendeu sem ela e espera por ela. */ caixa: number; /** Até quando a equipe já trabalhou (relógio de verdade). */ visto: number;
  /** O que está quebrado. */ quebrou: Posto | ''; /** Turnos até a próxima coisa quebrar. */ ate: number;
  /** Receitas feitas por ela na vida. */ fez: number; contas: { dia: string; entrou: number; salario: number; compra: number };
}
const vaga = (): Vaga => ({ quem: '', resta: 0, f: 0 });
/** Começa com um tantinho pronto: a primeira venda é logo. */
export const negocioNovo = (): EstadoNegocio => ({ pronto: { bolinho: 6, suco: 6 }, equipe: { horta: vaga(), cozinha: vaga(), venda: vaga() }, caixa: 0, visto: 0, quebrou: '', ate: 34, fez: 0, contas: { dia: '', entrou: 0, salario: 0, compra: 0 } });
const conta = (v: unknown, max: number, pad = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : pad);
/** O que vem do disco pode ser antigo ou estar estragado. */
export function lerNegocio(x: unknown): EstadoNegocio {
  const n = negocioNovo(), v = x as Partial<EstadoNegocio> | null;
  if (!v || typeof v !== 'object') return n;
  if (v.pronto && typeof v.pronto === 'object') { n.pronto = {}; for (const p of Object.keys(PRODUTOS) as Produto[]) { const q = conta(v.pronto[p], POR_PRODUTO + LOTE); if (q) n.pronto[p] = q; } }
  for (const p of LISTA_POSTOS) { const q = v.equipe?.[p]; if (q && typeof q === 'object' && POSTOS[p].gente.includes(q.quem as Ajudante)) n.equipe[p] = { quem: q.quem, resta: conta(q.resta, DIA), f: typeof q.f === 'number' && q.f >= 0 && q.f < 9 ? q.f : 0 }; }
  n.caixa = conta(v.caixa, 9999); n.visto = conta(v.visto, 9e15); n.ate = conta(v.ate, 99, 34); n.fez = conta(v.fez, 99999);
  if (LISTA_POSTOS.includes(v.quebrou as Posto)) n.quebrou = v.quebrou as Posto;
  const c = v.contas; if (c && typeof c === 'object') n.contas = { dia: typeof c.dia === 'string' ? c.dia.slice(0, 10) : '', entrou: conta(c.entrou, 99999), salario: conta(c.salario, 99999), compra: conta(c.compra, 99999) };
  return n;
}
type E = Pick<Estado, 'negocio' | 'barraca' | 'horta' | 'despensa' | 'moedas' | 'xp' | 'rel'>;

/* ---------- contas ---------- */
const dia = () => new Date().toLocaleDateString('pt-BR');
export function contas(e: Pick<Estado, 'negocio'>): EstadoNegocio['contas'] { const n = e.negocio; if (n.contas.dia !== dia()) n.contas = { dia: dia(), entrou: 0, salario: 0, compra: 0 }; return n.contas; }
/** Tira do caixa primeiro e depois das moedas dela, deixando sempre o lanche. Não deu: não tira nada. */
export function gasta(e: Pick<Estado, 'negocio' | 'moedas'>, v: number, em: 'salario' | 'compra', sobra = LANCHE): boolean {
  const n = e.negocio, dela = Math.max(0, v - n.caixa);
  if (dela && e.moedas - dela < sobra) return false;
  n.caixa -= v - dela; e.moedas -= dela; contas(e)[em] += v;
  return true;
}
/** As moedas do caixa vão para ela. */
export function recolhe(e: Pick<Estado, 'negocio' | 'moedas'>): number { const q = e.negocio.caixa; e.negocio.caixa = 0; e.moedas += q; return q; }

/* ---------- prateleira e cozinha ---------- */
export const tem = (e: Pick<Estado, 'negocio'>, p: Produto): number => e.negocio.pronto[p] ?? 0;
export const total = (e: Pick<Estado, 'negocio'>): number => (Object.values(e.negocio.pronto) as number[]).reduce((a, b) => a + b, 0);
export const lugares = (e: Pick<Estado, 'xp'>): Onde[] => ONDES.filter((o) => abertoEm(e, o));
/** O que ela já sabe fazer: o que cabe no balcão de cada lugar aberto. */
export const sabe = (e: Pick<Estado, 'xp' | 'barraca'>): Produto[] => { const l = lugares(e).flatMap((o) => balcao(o, tamanho(e))); return l.length ? l : balcao('escola', 0); };
/** O que dá para vender naquele lugar agora. */
export const naVitrine = (e: Pick<Estado, 'negocio'>, o: Onde): Produto[] => VENDE[o].filter((p) => tem(e, p) > 0);
/** Os ingredientes que vão para a tigela, ou nulo se falta. Prefere duas coisas diferentes e o que tem de sobra. `guarda`: quanto deixa de cada para o lanche dela. */
export function ingredientes(e: Pick<Estado, 'despensa'>, p: Produto, guarda = 0): string[] | null {
  const l: string[] = [];
  for (const v of RECEITAS[p].precisa) {
    const resta = (c: string) => (e.despensa[c] ?? 0) - l.filter((x) => x === c).length - guarda;
    const c = v.filter((x) => resta(x) > 0).sort((a, b) => +l.includes(a) - +l.includes(b) || resta(b) - resta(a))[0];
    if (!c) return null;
    l.push(c);
  }
  return l;
}
export const cheia = (e: Pick<Estado, 'negocio'>, p: Produto): boolean => tem(e, p) >= POR_PRODUTO || total(e) >= CABE;
/** Gasta os ingredientes e põe um lote na prateleira. Devolve o que usou. */
export function prepara(e: E, p: Produto, guarda = 0): string[] | null {
  const r = RECEITAS[p];
  if (cheia(e, p)) return null;
  const l = ingredientes(e, p, guarda);
  if (!l || (r.compra && !gasta(e, r.compra, 'compra', guarda ? LANCHE : 0))) return null;
  for (const c of l) e.despensa[c]--;
  e.negocio.pronto[p] = tem(e, p) + LOTE;
  return r.mostra ? [...r.mostra] : l;
}

/* ---------- a equipe trabalhando ---------- */
export interface Relato { turnos: number; vendeu: number; ganhou: number; gastou: number; colheu: number; fez: number; /** Alguém ficou sem o dia pago. */ parou: Posto[]; quebrou: Posto | '' }
const vazio = (): Relato => ({ turnos: 0, vendeu: 0, ganhou: 0, gastou: 0, colheu: 0, fez: 0, parou: [], quebrou: '' });
export const equipe = (e: Pick<Estado, 'negocio'>): Posto[] => LISTA_POSTOS.filter((p) => e.negocio.equipe[p].quem);

/** Um cuidado na horta. Devolve quanto colheu, ou -1 se não tinha nada para fazer. `fora`: com o jogo fechado, as plantas também crescem no serviço dele. */
function cuida(e: E, fora: boolean): number {
  const h = e.horta, t = relogioHorta(e), nv = nivel(e.xp), l = h.c.filter((_, i) => nv >= ABRE[i]);
  for (const c of l) if (c.p && c.r && t >= c.r) { c.f = Math.min(3, c.f + 1); c.r = 0; }
  const semeia = (c: (typeof l)[number], quer?: Cultura): void => {
    const pode = PLANTAS.filter((p) => p.nivel <= nv && p.id !== 'girassol').sort((a, b) => (e.despensa[a.id] ?? 0) - (e.despensa[b.id] ?? 0)), p = (quer && quer !== 'girassol' && planta(quer)) || pode[0];
    // quem cuida guarda semente da colheita: só paga quando troca de planta
    const q = !p.preco || p.id === quer || gasta(e, p.preco, 'compra') ? p.id : 'alface';
    Object.assign(c, { p: q, f: 0, r: 0, l: false });
  };
  const madura = l.find((c) => c.p && c.f === 3);
  if (madura) { const p = planta(madura.p)!; if (p.id === 'girassol') h.sementes = Math.min(99, h.sementes + p.rende); else e.despensa[p.id] = Math.min(999, (e.despensa[p.id] ?? 0) + p.rende); h.colheu[p.id] = (h.colheu[p.id] ?? 0) + 1; madura.p = ''; semeia(madura, e.despensa[p.id] > 24 ? undefined : p.id); return p.rende; }
  const praga = l.find((c) => c.l); if (praga) { praga.l = false; if (!praga.r) praga.r = t + planta(praga.p)!.fase; return 0; }
  const seca = l.find((c) => c.p && !c.r && c.f < 3); if (seca) { seca.r = t + planta(seca.p)!.fase; return 0; }
  const limpo = l.find((c) => !c.p); if (limpo) { semeia(limpo); return 0; }
  const cresce = fora && l.find((c) => c.p && c.r); if (cresce) { cresce.f = Math.min(3, cresce.f + 1); cresce.r = 0; return 0; }
  return -1;
}
/** Vende uma unidade do que tem mais. */
function vendeUm(e: E): number {
  const p = [...new Set(lugares(e).flatMap((o) => naVitrine(e, o)))].sort((a, b) => tem(e, b) - tem(e, a))[0];
  if (!p) return 0;
  e.negocio.pronto[p] = tem(e, p) - 1; if (!e.negocio.pronto[p]) delete e.negocio.pronto[p];
  return PRODUTOS[p].preco;
}
/** A equipe adianta o serviço até agora. Chame de tempos em tempos e quando o jogo abre. */
export function trabalha(e: E, agora = Date.now()): Relato {
  const n = e.negocio, r = vazio(), quem = equipe(e);
  if (!quem.length || !n.visto || agora < n.visto) { n.visto = agora; return r; }
  const q = Math.floor((agora - n.visto) / TURNO), turnos = Math.min(DIA, q), fora = q > 2;
  if (!turnos) return r;
  n.visto = q > DIA ? agora : n.visto + q * TURNO;
  const antes = { ...contas(e) };
  for (let i = 0; i < turnos; i++) for (const p of ['venda', 'cozinha', 'horta'] as Posto[]) {
    const v = n.equipe[p];
    if (!v.quem || n.quebrou === p) continue;
    const jeito = JEITOS[jeitoDe(p, v.quem)];
    if (!v.resta) { if (!gasta(e, jeito.paga, 'salario')) { if (!r.parou.includes(p)) r.parou.push(p); continue; } v.resta = DIA; }
    v.f = Math.min(8, v.f + FAZ[p] * jeito.ritmo);
    let fez = false, espera = false;
    for (; v.f >= 1; v.f--) {
      if (p === 'horta') { const c = cuida(e, fora); if (c < 0) { espera = true; break; } r.colheu += c; }
      else if (p === 'cozinha') { const quer = [...new Set(sabe(e))].filter((x) => !cheia(e, x)).sort((a, b) => +!!RECEITAS[a].compra - +!!RECEITAS[b].compra || tem(e, a) - tem(e, b)); if (!quer.some((x) => prepara(e, x, 2))) { espera = true; break; } r.fez += LOTE; }
      else { const m = vendeUm(e); if (!m) { espera = true; break; } n.caixa = Math.min(9999, n.caixa + m); contas(e).entrou += m; r.vendeu++; r.ganhou += m; e.barraca.lucro += m; if (r.vendeu % 2) e.barraca.n++; }
      fez = true;
    }
    if (espera) { v.f = Math.min(v.f, 0.99); if (!fez) continue; } // ficou sem serviço: não acumula, e o dia dele não anda
    v.resta--;
    if (n.quebrou) continue;
    if (--n.ate <= 0) { n.quebrou = r.quebrou = p; n.ate = 60 + Math.floor(Math.random() * 40); }
  }
  r.turnos = turnos;
  r.gastou = contas(e).salario + contas(e).compra - antes.salario - antes.compra;
  return r;
}
export const podeContratar = (e: Pick<Estado, 'xp'>, p: Posto, jeito = 0): boolean => nivel(e.xp) >= POSTOS[p].nivel + JEITOS[jeito].depois;
/** Paga o primeiro dia e começa. Falso se não deu para pagar. */
export function contrata(e: E, p: Posto, quem: Ajudante, agora = Date.now()): boolean {
  if (!podeContratar(e, p, jeitoDe(p, quem)) || !gasta(e, JEITOS[jeitoDe(p, quem)].paga, 'salario', 0)) return false;
  if (!equipe(e).length) e.negocio.visto = agora;
  e.negocio.equipe[p] = { quem, resta: DIA, f: 0 };
  return true;
}
export function dispensa(e: Pick<Estado, 'negocio'>, p: Posto): void { e.negocio.equipe[p] = vaga(); if (e.negocio.quebrou === p) e.negocio.quebrou = ''; }
export function conserta(e: Pick<Estado, 'negocio' | 'moedas'>): boolean { const n = e.negocio; if (!n.quebrou || !gasta(e, CONSERTO[n.quebrou].preco, 'compra', 0)) return false; n.quebrou = ''; return true; }
/** Tem alguma coisa pedindo por ela no negócio? Para o botão avisar. */
export const chamaNegocio = (e: Pick<Estado, 'negocio' | 'xp'>): boolean => nivel(e.xp) >= LUGAR.escola.nivel && (e.negocio.caixa >= 5 || !!e.negocio.quebrou);
/** Dá para vender alguma coisa agora? */
export const podeVender = (e: Pick<Estado, 'negocio' | 'xp'>): boolean => lugares(e).some((o) => naVitrine(e, o).length > 0);
