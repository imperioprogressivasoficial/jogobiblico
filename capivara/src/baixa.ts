import { solta } from './leve/aperto';

/** Baixa os arquivos do jogo. Na internet vem a versão apertada (.y ou .z, menos da metade do tamanho); no app vem o arquivo normal. */
const NA_WEB = 'DecompressionStream' in window && !location.hostname.startsWith('appassets.');
const partes = new Map<string, number>();
let avisa: (q: number) => void = () => {};
/** Mostra o andamento (0 a 1) de tudo que foi pedido até agora. */
export function aoBaixar(f: (q: number) => void): void { avisa = f; }
const conta = (url: string, q: number) => {
  partes.set(url, q);
  avisa([...partes.values()].reduce((a, b) => a + b, 0) / partes.size);
};
async function pega(url: string, id: string, aperta: boolean): Promise<ArrayBuffer> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(`${url} ${r.status}`);
  const total = Number(r.headers.get('content-length')) || 0;
  const pedacos: Uint8Array<ArrayBuffer>[] = [];
  const leitor = r.body.getReader();
  for (let li = 0; ;) {
    const { done, value } = await leitor.read();
    if (done) break;
    pedacos.push(value as Uint8Array<ArrayBuffer>);
    li += value.length;
    if (total) conta(id, Math.min(0.99, li / total));
  }
  const b = new Blob(pedacos);
  return aperta ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.arrayBuffer();
}
export async function baixa(url: string): Promise<ArrayBuffer> {
  conta(url, 0);
  let b: ArrayBuffer | null = null;
  if (NA_WEB && !/(cor_\w+|gente_\w+|povo|leves|principe)\.bin$/.test(url)) b = await pega(`${url}.y`, url, true).then(solta).catch(() => null);
  if (NA_WEB && !b) b = await pega(`${url}.z`, url, true).catch(() => null);
  // sinal fraco: tenta de novo antes de desistir
  for (let i = 0; !b; i++) {
    try { b = await pega(url, url, false); } catch (e) { if (i === 3) throw e; await new Promise((r) => setTimeout(r, 600 * (i + 1))); }
  }
  conta(url, 1);
  return b;
}
