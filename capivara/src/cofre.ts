/**
 * Para a criança não perder a capibara dela.
 *
 * 1. Pede ao navegador para não apagar o jogo quando faltar espaço.
 * 2. Guarda uma segunda cópia de tudo em outro lugar do aparelho (IndexedDB). Se a primeira sumir, o jogo volta sozinho.
 * 3. O adulto pode guardar uma cópia num arquivo e trazer de volta, neste ou em outro celular.
 * Nada é enviado: o arquivo só sai daqui se o adulto mandar para alguém.
 */
import { nomeLimpo } from './texto';

const PREFIXO = 'capivara.';
const LISTA = 'capivara.perfis';
/** A senha dos pais, a trava dela, as contas excluídas e a entrada na conta da família não saem no arquivo. */
const SEGREDO = /^capivara\.(pais|trava|lixo|libera|conta|nuvem)$/;
type Tudo = Record<string, string>;

function tudo(): Tudo {
  const t: Tudo = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(PREFIXO)) t[k] = localStorage.getItem(k)!; }
  return t;
}
function banco(): Promise<IDBDatabase> {
  return new Promise((ok, nao) => {
    const a = indexedDB.open('capibara', 1);
    a.onupgradeneeded = () => a.result.createObjectStore('cofre');
    a.onsuccess = () => ok(a.result);
    a.onerror = () => nao(a.error);
    a.onblocked = () => nao(new Error('ocupado'));
  });
}
export async function noBanco<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const b = await banco();
  try {
    return await new Promise<T>((ok, nao) => { const t = b.transaction('cofre', modo), r = f(t.objectStore('cofre')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nao(t.error); });
  } finally { b.close(); }
}

let espera = 0;
/** Mudou alguma coisa: a segunda cópia é feita em meio minuto (ou já, quando o jogo sai da tela). */
export function mudou(ja = false): void {
  if (ja) { clearTimeout(espera); espera = 0; void copia(); return; }
  espera ||= window.setTimeout(() => { espera = 0; void copia(); }, 30000);
}
async function copia(): Promise<void> {
  try {
    const t = tudo();
    // sem nenhum jogador guardado aqui não há o que copiar; e assim a cópia boa nunca é trocada por uma vazia
    if (t[LISTA] === undefined) return;
    await noBanco('readwrite', (s) => s.put(t, 'tudo'));
  } catch { /* navegação privada, ou sem espaço */ }
}
addEventListener('visibilitychange', () => { if (document.hidden && espera) mudou(true); });

/** Antes de tudo: se o jogo guardado sumiu do lugar de sempre, traz de volta a segunda cópia. */
export async function resgata(): Promise<boolean> {
  try {
    if (localStorage.getItem(LISTA) !== null) return false;
    const t = await Promise.race([noBanco<Tudo | undefined>('readonly', (s) => s.get('tudo')), new Promise<undefined>((r) => setTimeout(r, 1500))]);
    if (!t || typeof t !== 'object' || typeof t[LISTA] !== 'string') return false;
    for (const [k, v] of Object.entries(t)) if (k.startsWith(PREFIXO) && typeof v === 'string') localStorage.setItem(k, v);
    return true;
  } catch { return false; }
}
/** Pede para o navegador guardar o jogo de verdade. O Firefox abriria uma pergunta em cima da criança: lá não pede. */
export function pedeLugar(): void {
  if (/firefox/i.test(navigator.userAgent)) return;
  void navigator.storage?.persist?.().catch(() => false);
}

/* ---------- o arquivo do adulto ---------- */
const MARCA = 'CAPIBARA1:';
const LIMITE = 30e6;
const corrente = async (b: Blob, t: GenericTransformStream) => new Uint8Array(await new Response(b.stream().pipeThrough(t as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
const texto64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };

/** Um arquivo de texto com os jogos de todas as crianças deste aparelho. */
export async function arquivo(so = '', hoje = new Date()): Promise<File> {
  let t = Object.fromEntries(Object.entries(tudo()).filter(([k]) => !SEGREDO.test(k) && !k.startsWith('capivara.copia.')));
  let nome = '';
  if (so) { // só a conta de uma criança
    const l = (JSON.parse(t[LISTA] ?? '[]') as { id: string; jogador: string }[]).filter((p) => p.id === so);
    t = { [LISTA]: JSON.stringify(l), [`capivara.v1.${so}`]: t[`capivara.v1.${so}`] ?? '{}' };
    nome = `-${(l[0]?.jogador ?? '').normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;
  }
  const cru = new Blob([JSON.stringify(t)]);
  const corpo = 'CompressionStream' in window ? `z${texto64(await corrente(cru, new CompressionStream('gzip')))}` : `t${texto64(new Uint8Array(await cru.arrayBuffer()))}`;
  return new File([`${MARCA}${corpo}`], `capibara${nome}-${hoje.getDate()}-${hoje.getMonth() + 1}-${hoje.getFullYear()}.txt`, { type: 'text/plain' });
}
/** Entrega o arquivo: pela folha de compartilhar do celular, ou direto nos downloads. Falso se o adulto desistiu. */
export async function guarda(so = ''): Promise<boolean> {
  const f = await arquivo(so);
  const app = (window as { aparelho?: { guarda(nome: string, texto: string): void } }).aparelho; // só dentro dos aplicativos das lojas
  if (app) { app.guarda(f.name, await f.text()); return true; }
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], title: 'Cópia do Capibara' }); return true; } catch (e) { if ((e as Error).name === 'AbortError') return false; /* não deu: baixa */ }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}
export interface Trazido { id: string; jogador: string; estado: string; /** Já existe aqui um jogador com este jogo. */ troca: boolean }
const ID = /^[\w-]{1,24}$/;
/** Abre o arquivo e confere tudo antes de mostrar. Devolve nada se não for um arquivo do jogo. */
export async function abre(f: Blob): Promise<Trazido[]> {
  try {
    if (f.size > LIMITE) return [];
    const s = (await f.text()).trim();
    if (!s.startsWith(MARCA)) return [];
    const bytes = Uint8Array.from(atob(s.slice(MARCA.length + 1)), (c) => c.charCodeAt(0));
    const cru = s[MARCA.length] === 'z' ? await corrente(new Blob([bytes]), new DecompressionStream('gzip')) : bytes;
    if (cru.length > LIMITE * 3) return [];
    const t = JSON.parse(new TextDecoder().decode(cru)) as Tudo;
    const l = JSON.parse(t[LISTA]) as { id?: unknown; jogador?: unknown }[], daqui = tudo();
    if (!Array.isArray(l)) return [];
    return l.slice(0, 30).flatMap((p) => {
      const id = String(p?.id ?? ''), estado = t[`capivara.v1.${id}`];
      if (!ID.test(id) || typeof estado !== 'string') return [];
      const e: unknown = JSON.parse(estado);
      if (!e || typeof e !== 'object' || Array.isArray(e)) return [];
      return [{ id, jogador: nomeLimpo(String(p.jogador ?? ''), 14) || 'Jogador', estado, troca: `capivara.v1.${id}` in daqui }];
    });
  } catch { return []; }
}
/** Põe os jogos trazidos no lugar. Quem já estava aqui com o mesmo jogo é trocado; os outros continuam. */
export function traz(l: Trazido[]): void {
  let aqui: { id: string; jogador: string }[] = [];
  try { const v: unknown = JSON.parse(localStorage.getItem(LISTA) ?? '[]'); if (Array.isArray(v)) aqui = v as typeof aqui; } catch { /* lista estragada: começa outra */ }
  for (const p of l) {
    localStorage.setItem(`capivara.v1.${p.id}`, p.estado);
    localStorage.removeItem(`capivara.copia.${p.id}`);
    aqui = [...aqui.filter((x) => x?.id !== p.id), { id: p.id, jogador: p.jogador }];
  }
  localStorage.setItem(LISTA, JSON.stringify(aqui));
  mudou(true);
}
