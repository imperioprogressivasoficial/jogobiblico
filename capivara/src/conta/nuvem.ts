/**
 * O jogo guardado na conta da família. Só funciona depois que o adulto cria a conta; sem ela, nada sai do aparelho.
 *
 * O jogo de quem está brincando nunca é trocado no meio. Se dois celulares mexeram no mesmo jogo sem se falar,
 * fica o que está mais longe na jornada.
 */
import { apagarPerfil, perfilDeAgora, perfis, type Perfil } from '../dados';
import { mudou } from '../cofre';
import { NO_APP } from './endereco';

export const SERVIDOR: string = location.hostname.startsWith('appassets.') && !NO_APP ? '' : __CONTAS__;
const CHAVE = 'capivara.conta', SABE = 'capivara.nuvem', JOGO = 'capivara.v1.', COPIA = 'capivara.copia.', LISTA = 'capivara.perfis';

export interface Conta { email: string; /** Vazia: a entrada venceu, precisa da senha de novo. */ chave: string; /** A última vez que tudo ficou guardado. */ salvo: number }
/** O que este aparelho sabe de cada jogo na conta: a versão e o momento do salvo daqui quando os dois ficaram iguais. */
type Sabe = Record<string, { rev: number; quando: number; /** O adulto trouxe de volta um jogo excluído. */ volta?: true; /** O adulto preferiu deixar só neste aparelho. */ fora?: true }>;
const leia = <T>(k: string): T | null => { try { const v: unknown = JSON.parse(localStorage.getItem(k) ?? 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : null; } catch { return null; } };
const poe = (k: string, v: unknown): void => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch { /* sem espaço ou navegação privada */ } };
export function conta(): Conta | null { const c = SERVIDOR ? leia<Conta>(CHAVE) : null; return c && typeof c.email === 'string' && typeof c.chave === 'string' ? { ...c, salvo: Number(c.salvo) || 0 } : null; }
const sabe = (): Sabe => leia<Sabe>(SABE) ?? {};
const anota = (id: string, s: Sabe[string] | null): void => { const t = sabe(); if (s) t[id] = s; else delete t[id]; poe(SABE, t); };

/* ---------- falar com o servidor ---------- */
export class Falha extends Error { constructor(readonly qual: string, readonly codigo = 0, readonly mais: Record<string, unknown> = {}) { super(qual); } }
async function pede<T>(metodo: string, rota: string, corpo?: unknown, saindo = false): Promise<T> {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000), chave = conta()?.chave, cabeca: Record<string, string> = { ...(chave ? { authorization: `Bearer ${chave}` } : {}) };
  try {
    let body: BodyInit | undefined; if (corpo !== undefined) { const s = JSON.stringify(corpo); body = s; cabeca['content-type'] = 'application/json'; if (s.length > 2000 && 'CompressionStream' in window) { body = await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer(); cabeca['content-encoding'] = 'gzip'; } }
    const r = await fetch(`${SERVIDOR}/${rota}`, { method: metodo, headers: cabeca, body, signal: c.signal, keepalive: saindo && body instanceof ArrayBuffer && body.byteLength < 6e4, cache: 'no-store', credentials: 'omit' }).catch(() => { throw new Falha('rede'); });
    const d = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (!r.ok) { const erro = typeof d.erro === 'string' ? d.erro : 'servidor'; if (r.status === 401 && erro === 'entre' && chave && conta()?.chave === chave) poe(CHAVE, { ...conta()!, chave: '' }); throw new Falha(erro, r.status, d); }
    return d as T;
  } finally { clearTimeout(t); }
}

/* ---------- a conta ---------- */
export const pedeCodigo = (email: string, trocar = false) => pede(`POST`, trocar ? 'esqueci' : 'criar', trocar ? { email } : { email, adulto: true, aceite: __ACEITE__ });
async function entrou(r: Promise<{ chave: string; email: string }>): Promise<void> { const { chave, email } = await r; if (conta()?.email !== email) poe(SABE, null); poe(CHAVE, { email, chave, salvo: 0 }); mudou(true); }
export const cria = (email: string, codigo: string, senha: string) => entrou(pede('POST', 'confirmar', { email, codigo, senha, adulto: true, aceite: __ACEITE__ }));
export const troca = (email: string, codigo: string, senha: string) => entrou(pede('POST', 'trocar', { email, codigo, senha }));
export const entra = (email: string, senha: string) => entrou(pede('POST', 'entrar', { email, senha }));
const esquece = () => { poe(CHAVE, null); poe(SABE, null); mudou(true); };
/** Sai deste aparelho. Os jogos continuam aqui e na conta. */
export async function sai(): Promise<void> { await pede('POST', 'sair', {}).catch(() => 0); esquece(); }
/** Apaga a conta e tudo o que está guardado nela. O que está no aparelho continua. */
export async function exclui(senha: string): Promise<void> { await pede('POST', 'excluir', { senha }); esquece(); }

/* ---------- os jogos ---------- */
const cru = (id: string): Record<string, unknown> | null => leia(JOGO + id);
const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/** Isto é da criança e não do jogo (horários, tempo de tela, o que ela contou do dia): nunca vai para a conta. */
const SO_AQUI = ['uso', 'diario', 'habitos'];
const objeto = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export function paraConta(e: Record<string, unknown>): Record<string, unknown> { const s = { ...e }; for (const k of SO_AQUI) delete s[k]; if (s.amiga) s.amiga = { ...objeto(s.amiga), dias: {}, recado: '' }; return s; }
function daConta(novo: Record<string, unknown>, aqui: Record<string, unknown> | null): Record<string, unknown> { const s = paraConta(novo); if (aqui) { for (const k of SO_AQUI) if (k in aqui) s[k] = aqui[k]; const a = objeto(aqui.amiga); if (aqui.amiga) s.amiga = { ...objeto(s.amiga), dias: a.dias ?? {}, recado: a.recado ?? '' }; } return s; }

interface NaConta { id: string; rev: number; quando?: number; xp?: number; jogador?: string; apagado?: number }
async function sobe(p: Perfil, base: number, saindo = false): Promise<boolean> {
  const e = cru(p.id); if (!e?.nome) return false; const quando = numero(e.quando);
  const { rev } = await pede<{ rev: number }>('PUT', 'jogo', { id: p.id, jogador: p.jogador, base, quando, xp: numero(e.xp), estado: JSON.stringify(paraConta(e)) }, saindo); anota(p.id, { rev, quando }); return true;
}
async function desce(g: NaConta): Promise<boolean> {
  const r = await pede<{ rev: number; jogador: string; estado: string }>('GET', `jogo?id=${encodeURIComponent(g.id)}`), veio: unknown = JSON.parse(r.estado); if (!veio || typeof veio !== 'object' || Array.isArray(veio)) throw new Falha('jogo');
  if (perfilDeAgora() === g.id) return false; // começou a brincar enquanto vinha: fica para a próxima
  const aqui = cru(g.id), e = daConta(veio as Record<string, unknown>, aqui); if (aqui) poe(COPIA + g.id, aqui); localStorage.setItem(JOGO + g.id, JSON.stringify(e));
  const l = perfis(), p = { id: g.id, jogador: r.jogador }; localStorage.setItem(LISTA, JSON.stringify(l.some((x) => x.id === g.id) ? l.map((x) => (x.id === g.id ? p : x)) : [...l, p])); anota(g.id, { rev: r.rev, quando: numero(e.quando) }); return true;
}
const salvou = (): void => { const c = conta(); if (c) poe(CHAVE, { ...c, salvo: Date.now() }); };
let correndo: Promise<boolean> | null = null;
/** Deixa o aparelho e a conta iguais. Devolve se algum jogo daqui mudou. */
export function sincroniza(): Promise<boolean> { return (correndo ??= tudo().finally(() => { correndo = null; })); }
async function tudo(): Promise<boolean> {
  if (!conta()?.chave) return false; let falhou: Falha | null = null; const { jogos } = await pede<{ jogos: NaConta[] }>('GET', 'jogos'), la = new Map(jogos.filter((g) => /^[\w-]{1,24}$/.test(g?.id)).map((g) => [g.id, g])); let mexeu = false;
  /** Um jogo que não pôde ir (cheio, estragado, outro celular guardou agora mesmo) não segura os outros. */
  const tenta = async (f: () => Promise<void>) => { try { await f(); } catch (e) { if (!(e instanceof Falha) || ![400, 404, 409, 413].includes(e.codigo)) throw e; falhou = e; } };
  for (const g of la.values()) await tenta(async () => {
    const p = perfis().find((x) => x.id === g.id), s = sabe()[g.id], jogando = perfilDeAgora() === g.id, e = p ? cru(g.id) : null, quando = numero(e?.quando);
    if (g.apagado) { if (!p) anota(g.id, null); else if (s?.volta || quando > g.apagado || jogando) await sobe(p, g.rev); else { apagarPerfil(g.id); anota(g.id, null); mexeu = true; } return; }
    if (!p) { // excluído neste aparelho, e ninguém mexeu nele em outro: sai da conta também
      if (s && s.rev === g.rev) { await pede('DELETE', `jogo?id=${encodeURIComponent(g.id)}`); anota(g.id, null); } else if (await desce(g)) mexeu = true; return;
    }
    const mudei = !s || quando > s.quando; if (s?.rev === g.rev) { if (mudei) await sobe(p, g.rev); return; }
    const xp = numero(e?.xp), meu = !!e?.nome && mudei && (xp !== g.xp ? xp > (g.xp ?? 0) : quando >= (g.quando ?? 0)); if (meu) await sobe(p, g.rev); else if (!jogando && await desce(g)) mexeu = true;
  });
  for (const p of perfis()) if (!la.has(p.id) && !sabe()[p.id]?.fora) await tenta(async () => { await sobe(p, 0); });
  mudou(true); if (falhou) throw falhou; salvou(); return mexeu;
}
/** O adulto trouxe de volta um jogo excluído: ele volta para a conta também. */
export function voltou(id: string): void { if (conta() && !eDaqui(id)) { anota(id, { rev: 0, quando: -1, volta: true }); emSilencio(); } }
/** Os jogos daqui que a conta ainda não conhece. Ao entrar na conta em um celular emprestado, o adulto escolhe se eles vão junto. */
export async function soDaqui(): Promise<Perfil[]> { const { jogos } = await pede<{ jogos: NaConta[] }>('GET', 'jogos'); return perfis().filter((p) => !jogos.some((g) => g.id === p.id) && !!cru(p.id)?.nome); }
export const deixaFora = (ids: string[]): void => ids.forEach((id) => anota(id, { rev: 0, quando: 0, fora: true }));
export const eDaqui = (id: string): boolean => !!sabe()[id]?.fora;
export const junta = (id: string): void => { anota(id, null); emSilencio(); };
/** Saindo do jogo: um pedido só, com o jogo de quem estava brincando, porque o celular fecha tudo logo. */
function aoSair(): void {
  const id = perfilDeAgora(), p = perfis().find((x) => x.id === id), s = sabe()[id]; if (!conta()?.chave || correndo || navigator.onLine === false) return;
  if (!p || !s || s.volta || s.fora) { emSilencio(); return; } if (numero(cru(id)?.quando) <= s.quando) return;
  correndo = sobe(p, s.rev, true).then(() => { salvou(); return false; }, () => false).finally(() => { correndo = null; });
}
/** Guarda o que houver de novo, sem incomodar ninguém se não der. */
export function emSilencio(): void { if (conta()?.chave && navigator.onLine !== false) void sincroniza().catch(() => 0); }
/** Espera um pouquinho a conta terminar de chegar, para a criança não abrir o jogo velho. */
export const espera = (ms: number): Promise<unknown> => (correndo ? Promise.race([correndo.catch(() => 0), new Promise((r) => setTimeout(r, ms))]) : Promise.resolve());
/** Liga uma vez, ao abrir o jogo: traz o que mudou em outro celular e, brincando, guarda a cada dois minutos e ao sair da tela. */
export function liga(aoMudar: () => void): void {
  if (!SERVIDOR) return; if (conta()?.chave) void sincroniza().then((m) => { if (m) aoMudar(); }, () => 0);
  setInterval(() => { const id = perfilDeAgora(); if (!document.hidden && id && numero(cru(id)?.quando) > (sabe()[id]?.quando ?? 0)) emSilencio(); }, 120000);
  addEventListener('visibilitychange', () => { if (document.hidden) aoSair(); }); addEventListener('online', emSilencio);
}
