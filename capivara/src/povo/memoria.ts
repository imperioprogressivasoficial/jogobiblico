/** O que cada morador lembra dela, quando a história dele continua e o que ele escolhe dizer. É tudo conta feita no aparelho: nada sai dele. */
import type { Estado } from '../dados';
import { nivel } from '../dados';
import { diaDe } from '../esperto';

export type Gesto = 'abraco' | 'ora' | 'forca';
/** A amizade com um morador. */
export interface Laco {
  /** Capítulos já vividos (0 a 4). */ c: number;
  /** Tarefas já feitas para ele: a de número 1 abre o capítulo 2, e a 2 abre o 3. */ p: number;
  /** Último dia de verdade em que os dois conversaram. */ v: string;
  /** Quantas conversas. */ n: number;
  /** Pontos de amizade. */ a: number;
  /** O que ela fez quando ele estava triste. */ g: Gesto | '';
  /** Dia do jogo em que ela ajudou e ele ainda não agradeceu (-1: nada pendente). */ j: number;
  /** A roupa com que ele viu ela da última vez. */ r: string;
  /** O que ele já disse hoje, da mais antiga para a mais nova. */ t: string[];
  /** Dia de verdade em que a história terminou. */ f: string;
  /** Já comentou a história do vizinho? */ o: boolean;
}
export const CAPITULOS = 4;
/** Depois destes capítulos ele pede uma tarefa (povo/tarefas.ts) e só então conta o resto. O 3 já é uma tarefa na rua. */
export const PEDE = 2;
/** O nível em que cada um começa a contar a história dele. */
export const ABRE: Record<string, number> = { teo: 1, bambu: 1, lili: 2, nuvem: 2, bia: 3, tonico: 4, nino: 5, calma: 6, luli: 7, bento: 8, rubi: 9, leoncio: 10, tuca: 11, duda: 12, zeca: 13, flora: 14, rui: 16, iris: 18, cosmo: 20, vera: 22 };
export const DA_HISTORIA = Object.keys(ABRE);
/** De quem cada um comenta, quando a história do outro já terminou. */
const VIZINHO: Record<string, string> = { rubi: 'nino', nuvem: 'rubi', nino: 'nuvem', bambu: 'bento', calma: 'lili', lili: 'bambu', bento: 'calma', tonico: 'bia', leoncio: 'teo', bia: 'tonico', teo: 'leoncio', tuca: 'duda', duda: 'tuca', luli: 'tuca', zeca: 'rui', flora: 'zeca', rui: 'flora', iris: 'cosmo', cosmo: 'vera', vera: 'iris' };

/* ---------- o que ela viveu ---------- */
/** O último dia em que cada coisa aconteceu: é assim que a cidade fica sabendo. */
const VIVEU = /^(praia_[a-z]+|cinema|hospital|aula|horta|atelie|musica|oracao|versos|sorvete|foto|parque|academia|brinquedo|cozinhou|dupla)/;
export function lembra(e: Estado): void {
  if (e.hoje.dia !== new Date().toLocaleDateString('pt-BR')) return;
  const d = diaDe();
  for (const f of e.hoje.feitos) { const k = VIVEU.exec(f)?.[1]; if (k && e.viveu[k] !== d) e.viveu[k] = d; }
}
const dias = (de: string, ate = diaDe()): number => (de ? Math.round((Date.parse(ate) - Date.parse(de)) / 864e5) : 0);
const faz = (e: Estado, k: string): boolean => !!e.viveu[k] && dias(e.viveu[k]) <= 7;
/** O assunto que só aquele morador puxa. */
const ASSUNTO: Record<string, (e: Estado) => boolean> = {
  rubi: (e) => e.tem.length >= 8, nuvem: (e) => e.banho >= 75, nino: (e) => !!e.veiculo, bambu: (e) => faz(e, 'horta'), calma: (e) => e.orou !== '', lili: (e) => faz(e, 'aula'), bento: (e) => e.versos >= 3,
  tonico: (e) => faz(e, 'horta'), leoncio: (e) => faz(e, 'academia'), bia: (e) => e.mascote.lista.length > 0, teo: (e) => faz(e, 'parque'), tuca: (e) => faz(e, 'praia_salva'), duda: (e) => faz(e, 'praia_surfe'), luli: (e) => faz(e, 'praia_castelo'),
  zeca: (e) => faz(e, 'cinema'), flora: (e) => faz(e, 'hospital'), rui: (e) => !!e.veiculo && !['bicicleta', 'moto'].includes(e.veiculo), iris: (e) => e.passaporte.length > 0, cosmo: (e) => e.passaporte.includes('lua'), vera: (e) => e.passaporte.length > 0,
};

/* ---------- a amizade ---------- */
export const lacoNovo = (): Laco => ({ c: 0, p: 0, v: '', n: 0, a: 0, g: '', j: -1, r: '', t: [], f: '', o: false });
export const laco = (e: Estado, id: string): Laco => (e.lacos[id] ??= lacoNovo());
const DEGRAUS = [1, 5, 10, 18, 28];
/** Corações de amizade, de 0 a 5. */
export const amizade = (l: Laco | undefined): number => (l ? DEGRAUS.filter((d) => l.a >= d).length : 0);
export const NOME_AMIZADE = ['Ainda não conversamos', 'Conhecido', 'Colega', 'Amigo', 'Grande amigo', 'Amigo do coração'];
/** Quanto falta para o próximo coração, de 0 a 1. */
export const caminho = (l: Laco | undefined): number => { const q = amizade(l), de = q ? DEGRAUS[q - 1] : 0, ate = DEGRAUS[q]; return ate === undefined ? 1 : ((l?.a ?? 0) - de) / (ate - de); };
/** O nível dela já abre a história dele? */
const aberta = (e: Estado, id: string): boolean => id in ABRE && nivel(e.xp) >= ABRE[id];
/** O capítulo que ele acabou de contar e que espera a ajuda dela (1 ou 2); 0 é nenhum. */
export function tarefa(e: Estado, id: string): number { const l = e.lacos[id]; return l && l.c >= 1 && l.c <= PEDE && l.p < l.c && aberta(e, id) ? l.c : 0; }
/** Qual capítulo ele quer contar agora (1 a 4); 0 é nenhum. Nada de esperar outro dia: ela ajuda, e ele continua. */
export function capitulo(e: Estado, id: string): number { const c = e.lacos[id]?.c ?? 0; return aberta(e, id) && c < CAPITULOS && !tarefa(e, id) ? c + 1 : 0; }
/** Viveu o capítulo: a amizade cresce. */
export function viveu(e: Estado, id: string, g?: Gesto): void {
  const l = laco(e, id);
  l.c = Math.min(CAPITULOS, l.c + 1); l.a += 4; l.v = diaDe();
  if (g) l.g = g;
  if (l.c === CAPITULOS) l.f = diaDe();
}
/** Fez a tarefa que ele pediu. */
export function fezTarefa(e: Estado, id: string): void { const l = laco(e, id); l.p = Math.min(PEDE, l.c); l.a += 1; }
export function ajudou(e: Estado, id: string): void { const l = laco(e, id); l.a += 2; l.j = e.rel.d; }
/** Há quantos dias de verdade a história terminou (a árvore cresce com isso). */
export const terminouHa = (l: Laco | undefined): number => (l?.f ? Math.max(0, dias(l.f)) : 0);

/* ---------- a escolha da fala ---------- */
export interface Agora { chuva: boolean; noite: boolean; roupa: string }
const LEMBRANCA: Record<Gesto, string> = { abraco: 'ma', ora: 'mo', forca: 'mf' };
/** O que ele tem de mais importante para dizer agora. Muda o que ele lembra: chame uma vez por conversa. `pode` tira as falas que ele não tem. */
export function escolhe(e: Estado, id: string, agora: Agora, sorte = Math.random, pode: (k: string) => boolean = () => true): string {
  const l = laco(e, id), hoje = diaDe(), longe = l.v ? dias(l.v, hoje) : 0, primeira = !l.n;
  if (l.v !== hoje) { l.t = []; l.a += 1; }
  const disse = (k: string) => l.t.includes(k), tem = id in ABRE;
  const urgentes: [string, boolean][] = tem ? [
    ['sd', longe >= 2],
    ['ch', agora.chuva && !disse('ch')],
    ['cu', (!!e.saude.mal || Math.min(e.fome, e.sede, e.sono) < 28) && !disse('cu')],
    ['lb', l.j >= 0 && e.rel.d > l.j],
    ['rp', !!agora.roupa && l.n > 0 && l.r !== agora.roupa],
    ['fo', !l.o && e.lacos[VIZINHO[id]]?.c === CAPITULOS],
    ['es', !disse('es') && ASSUNTO[id](e)],
  ] : [];
  let k = primeira ? 'oi' : urgentes.find(([q, sim]) => sim && pode(q))?.[0] ?? '';
  if (!k) {
    // conversa solta: nunca o que ele acabou de dizer
    const l2 = ['a', 'b', ...(agora.noite ? ['n'] : []), ...(l.g && l.c >= 3 ? [LEMBRANCA[l.g]] : [])].filter((x) => x === 'a' || pode(x)), novas = l2.filter((x) => !disse(x)), outras = l2.filter((x) => x !== l.t[l.t.length - 1]);
    const de = novas.length ? novas : outras.length ? outras : l2;
    k = de[Math.floor(sorte() * de.length)];
  }
  if (k === 'lb') l.j = -1;
  if (k === 'fo') l.o = true;
  l.r = agora.roupa; l.v = hoje; l.n = Math.min(9999, l.n + 1);
  l.t = [...l.t.filter((x) => x !== k), k].slice(-12);
  return k;
}

/* ---------- guardar ---------- */
const num = (v: unknown, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : a);
const txt = (v: unknown, r: RegExp): string => (typeof v === 'string' && r.test(v) ? v : '');
const DATA = /^\d{4}-\d\d-\d\d$/;
/** Lê o salvo com cuidado: o que estiver estragado volta ao começo. */
export function lerLacos(v: unknown): Record<string, Laco> {
  const s: Record<string, Laco> = {};
  if (v && typeof v === 'object') for (const [id, q] of Object.entries(v as Record<string, Partial<Laco>>)) {
    if (!/^[a-z]{2,12}$/.test(id) || !q || typeof q !== 'object') continue;
    s[id] = { c: num(q.c, 0, CAPITULOS), p: num(q.p, 0, PEDE), v: txt(q.v, DATA), n: num(q.n, 0, 9999), a: num(q.a, 0, 9999), g: txt(q.g, /^(abraco|ora|forca)$/) as Gesto | '', j: num(q.j, -1, 1e6), r: txt(q.r, /^[\w,-]{0,120}$/), t: Array.isArray(q.t) ? q.t.filter((x) => typeof x === 'string' && /^[a-z]{1,3}$/.test(x)).slice(-12) : [], f: txt(q.f, DATA), o: q.o === true };
  }
  return s;
}
export const lerViveu = (v: unknown): Record<string, string> => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, d]) => /^[a-z_]{2,24}$/.test(k) && typeof d === 'string' && DATA.test(d)).slice(0, 60)) as Record<string, string>;
