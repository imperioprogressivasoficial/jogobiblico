/**
 * Ela aprende a rotina da criança, só neste aparelho: a que horas ela toma café, almoça e janta, quando costuma voltar
 * e de que joguinho mais gosta. Nada disso sai daqui, e o adulto pode ver, desligar e apagar (pais.ts).
 *
 * Como ela aprende um horário: cada refeição começa com um palpite (almoço ao meio-dia). Quando ela pergunta "já almoçou?"
 * às 11h40 e a criança diz "já", o almoço foi antes disso, e o palpite desce; "ainda não" empurra o palpite para a frente.
 * No começo cada resposta pesa muito; depois de umas dez, pesa pouco, e um dia diferente não bagunça o que ela já sabe.
 * Dia de semana e fim de semana têm palpites separados.
 */
import { diaDe } from './esperto';

export type Habito = 'cafe' | 'almoco' | 'jantar' | 'agua' | 'dentes';
export const HABITOS: Record<Habito, { nome: string; /** Primeiro palpite, em horas. */ hora: number; /** Só pergunta neste pedaço do dia. */ de: number; ate: number; fala: string; sim: string; nao: string; foto: string }> = {
  cafe: { nome: 'Café da manhã', hora: 7.5, de: 5, ate: 10.5, fala: 'ro_cafe', sim: 'ro_cafe_sim', nao: 'ro_comer_nao', foto: 'fome' },
  almoco: { nome: 'Almoço', hora: 12, de: 10.75, ate: 15, fala: 'ro_almoco', sim: 'ro_comer_sim', nao: 'ro_comer_nao', foto: 'fome' },
  agua: { nome: 'Beber água', hora: 15.5, de: 9, ate: 20, fala: 'ro_agua', sim: '', nao: '', foto: 'agua' },
  jantar: { nome: 'Jantar', hora: 19, de: 17.5, ate: 21.5, fala: 'ro_jantar', sim: 'ro_comer_sim', nao: 'ro_comer_nao', foto: 'fome' },
  dentes: { nome: 'Escovar os dentes', hora: 20, de: 18.5, ate: 23, fala: 'ro_dentes', sim: 'ro_dentes_sim', nao: 'ro_dentes_nao', foto: 'escova' },
};
const NOMES = Object.keys(HABITOS) as Habito[];
/** Refeições: só destas ela aprende a hora. A água e os dentes são lembretes. */
const REFEICOES: Habito[] = ['cafe', 'almoco', 'jantar'];

export interface Rotina {
  /** O adulto pode desligar. */
  on: boolean;
  /** `almoco0` (dia de semana) ou `almoco1` (fim de semana): [hora, quantas respostas]. */
  hora: Record<string, [number, number]>;
  /** O dia das anotações abaixo. */
  dia: string;
  /** Hábitos que já terminaram hoje: a criança disse que sim, ou não quis conversar. */
  feito: string[];
  /** Quando perguntar de novo para quem disse "ainda não". */
  volta: Record<string, number>;
  /** Vezes seguidas que a criança fechou sem responder: ela pergunta cada vez menos. */
  calou: Record<string, number>;
  /** Quantas perguntas já fez hoje. */
  hoje: number;
  /** Em que horas a criança costuma abrir o jogo (24 pesos que vão sumindo). */
  vem: number[];
  /** Quanto ela gosta de cada joguinho. */
  gosta: Record<string, number>;
  /** Convites para o joguinho preferido: [aceitos, feitos]. */
  convite: [number, number];
}
type E = { habitos: Rotina };
export const rotinaNova = (): Rotina => ({ on: true, hora: {}, dia: '', feito: [], volta: {}, calou: {}, hoje: 0, vem: Array(24).fill(0), gosta: {}, convite: [0, 0] });

const horaDe = (d: Date) => d.getHours() + d.getMinutes() / 60;
const chave = (h: Habito, d: Date) => `${h}${d.getDay() === 0 || d.getDay() === 6 ? 1 : 0}`;
/** A hora em que ela acha que a criança faz isto hoje. No fim de semana, sem nada aprendido, usa o que sabe da semana. */
export function palpite(e: E, h: Habito, d = new Date()): number {
  const r = e.habitos.hora, outro = `${h}${chave(h, d).endsWith('1') ? 0 : 1}`;
  return (r[chave(h, d)] ?? r[outro])?.[0] ?? HABITOS[h].hora;
}
function viraDia(e: E, d: Date): Rotina {
  const r = e.habitos, dia = diaDe(d);
  if (r.dia !== dia) Object.assign(r, { dia, feito: [], volta: {}, hoje: 0 });
  return r;
}

/** Muitas perguntas cansam: no máximo cinco por dia, e quem não responde é perguntado cada vez menos. */
const POR_DIA = 5;
/** O que ela quer perguntar agora, ou nada. */
export function pergunta(e: E, d = new Date()): Habito | '' {
  const r = viraDia(e, d), t = horaDe(d);
  if (!r.on || r.hoje >= POR_DIA) return '';
  return NOMES.find((h) => {
    const x = HABITOS[h], calou = r.calou[h] ?? 0;
    if (r.feito.includes(h) || t < x.de || t > x.ate || t < (r.volta[h] ?? 0)) return false;
    // depois de três silêncios, só pergunta de três em três dias
    if (calou >= 3 && Math.floor(d.getTime() / 864e5) % 3) return false;
    // um pouquinho depois da hora prevista: é quando a resposta costuma ser "já"
    return t >= Math.min(x.ate - 0.5, palpite(e, h, d) + 0.1);
  }) ?? '';
}
/** `true` já fez, `false` ainda não, `null` fechou sem responder. */
export function respondeu(e: E, h: Habito, v: boolean | null, d = new Date()): void {
  const r = viraDia(e, d), t = horaDe(d);
  r.hoje++;
  if (v === null) { r.calou[h] = Math.min(9, (r.calou[h] ?? 0) + 1); r.feito.push(h); return; }
  delete r.calou[h];
  if (REFEICOES.includes(h)) {
    const k = chave(h, d), [antes, n] = r.hora[k] ?? [palpite(e, h, d), 0], x = HABITOS[h];
    // "já": foi antes de agora, e depois da última vez em que disse que não. "Ainda não": vai ser daqui a pouco
    const disseNao = r.volta[h] ? r.volta[h] - ESPERA : 0;
    const alvo = v ? Math.min(antes, disseNao ? (disseNao + t) / 2 : t - 0.25) : Math.max(antes, t + 0.4);
    const certo = v && disseNao ? (disseNao + t) / 2 : alvo;
    const peso = Math.max(0.15, 1 / (n + 2));
    r.hora[k] = [Math.min(x.ate - 0.5, Math.max(x.de, antes + (certo - antes) * peso)), Math.min(999, n + 1)];
  }
  if (v || r.volta[h]) r.feito.push(h);
  else r.volta[h] = t + ESPERA;
}
/** Quem ainda não comeu ouve a pergunta mais uma vez, quarenta minutos depois. */
const ESPERA = 2 / 3;

/** A criança abriu o jogo. Devolve verdadeiro se ela já esperava a criança nesta hora. */
export function chegou(e: E, d = new Date()): boolean {
  const v = e.habitos.vem, h = d.getHours(), total = v.reduce((a, b) => a + b, 0);
  if (!e.habitos.on) return false;
  // a hora de agora e as vizinhas; sozinho o acaso daria uns 3 em 15
  const perto = v[h] + (v[(h + 1) % 24] + v[(h + 23) % 24]) * 0.6;
  const sabia = total > 3.2 && perto / total > 0.4;
  for (let i = 0; i < 24; i++) v[i] = Math.round(v[i] * 0.94 * 1000) / 1000;
  v[h] = Math.round((v[h] + 1) * 1000) / 1000;
  return sabia;
}
/** Terminou um joguinho: `gostou` de 0 a 1 (as estrelas). O que ela joga hoje pesa mais do que o do mês passado. */
export function jogou(e: E, id: string, gostou = 0.5): void {
  if (!e.habitos.on) return;
  const g = e.habitos.gosta;
  for (const k of Object.keys(g)) { g[k] = Math.round(g[k] * 0.93 * 1000) / 1000; if (g[k] < 0.05) delete g[k]; }
  g[id] = Math.round(((g[id] ?? 0) + 0.7 + gostou * 0.6) * 1000) / 1000;
}
/** O joguinho de que ela mais gosta, quando já dá para saber: jogado umas três vezes e à frente do segundo. */
export function preferido(e: E, tem: (id: string) => boolean = () => true): string {
  const [a, b] = Object.entries(e.habitos.gosta).filter(([k]) => tem(k)).sort((x, y) => y[1] - x[1]);
  return a && a[1] > 2 && a[1] > (b?.[1] ?? 0) * 1.15 ? a[0] : '';
}
/** Vale convidar agora? Quem sempre aceita é convidado mais; quem recusa, quase nunca. `sorte` de 0 a 1. */
export const convida = (e: E, sorte = Math.random()): boolean => { const [a, n] = e.habitos.convite; return e.habitos.on && sorte < Math.max(0.08, (a + 2) / (n + 3)); };
export function convidou(e: E, aceitou: boolean): void {
  const c = e.habitos.convite;
  if (c[1] >= 12) { c[0] *= 0.8; c[1] *= 0.8; }
  e.habitos.convite = [c[0] + (aceitou ? 1 : 0), c[1] + 1];
}

const relogio = (h: number) => { const m = Math.round((h * 60) / 5) * 5; return `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`; };
/** Para os pais: o que ela já aprendeu, em frases curtas. */
export function aprendido(e: E, nomeDoJogo: (id: string) => string): [string, string][] {
  const l: [string, string][] = [];
  for (const h of REFEICOES) {
    const s = e.habitos.hora[`${h}0`], f = e.habitos.hora[`${h}1`];
    if (s || f) l.push([HABITOS[h].nome, [s && `${relogio(s[0])} na semana`, f && `${relogio(f[0])} no fim de semana`].filter(Boolean).join(', ')]);
  }
  const v = e.habitos.vem, total = v.reduce((a, b) => a + b, 0), melhor = v.indexOf(Math.max(...v));
  if (total > 2.5) l.push(['Costuma brincar', `perto das ${melhor}h`]);
  const p = preferido(e);
  if (p && nomeDoJogo(p)) l.push(['Joguinho preferido', nomeDoJogo(p)]);
  return l;
}

/** O que veio do aparelho pode ser de um jogo antigo ou estar estragado. */
export function lerHabitos(v: unknown): Rotina {
  const r = rotinaNova();
  if (!v || typeof v !== 'object' || Array.isArray(v)) return r;
  const s = v as Record<string, unknown>;
  const num = (x: unknown, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max;
  const tabela = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.entries(x as Record<string, unknown>) : []);
  r.on = s.on !== false;
  for (const [k, x] of tabela(s.hora)) if (REFEICOES.some((h) => k === `${h}0` || k === `${h}1`) && Array.isArray(x) && num(x[0], 24) && num(x[1], 999)) r.hora[k] = [x[0], Math.floor(x[1])];
  if (typeof s.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.dia)) r.dia = s.dia;
  if (Array.isArray(s.feito)) r.feito = NOMES.filter((h) => (s.feito as unknown[]).includes(h));
  for (const [k, x] of tabela(s.volta)) if (k in HABITOS && num(x, 25)) r.volta[k] = x;
  for (const [k, x] of tabela(s.calou)) if (k in HABITOS && num(x, 9)) r.calou[k] = Math.floor(x);
  if (num(s.hoje, 99)) r.hoje = Math.floor(s.hoje);
  if (Array.isArray(s.vem) && s.vem.length === 24 && s.vem.every((x) => num(x, 99))) r.vem = [...(s.vem as number[])];
  for (const [k, x] of tabela(s.gosta).slice(0, 40)) if (/^[a-z]{2,16}$/.test(k) && num(x, 99)) r.gosta[k] = x;
  if (Array.isArray(s.convite) && num(s.convite[0], 99) && num(s.convite[1], 99)) r.convite = [Math.min(s.convite[0], s.convite[1]), s.convite[1]];
  return r;
}
