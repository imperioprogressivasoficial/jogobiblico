/**
 * A lista fechada do jogo em dupla. O servidor e o celular conferem tudo por aqui: o que não está na lista é jogado fora.
 * Só passam números (e a chave sorteada pelo servidor para voltar à sala). Não existe campo de texto.
 */
const int = (a, b) => (v) => Number.isInteger(v) && v >= a && v <= b;
const num = (a, b) => (v) => typeof v === 'number' && v >= a && v <= b;
const lista = (serve, min, max) => (v) => Array.isArray(v) && v.length >= min && v.length <= max && v.every(serve);
const chave = (v) => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v);

/** Letras de uma mensagem, no máximo. */
export const TAMANHO = 1024;
/** Quantos desenhos existem para o código e quantos ele usa. */
export const DESENHOS = 12;
export const CODIGO = 4;
const codigo = lista(int(0, DESENHOS - 1), CODIGO, CODIGO);
const id = int(0, 0xffffffff);

/** De um celular para o outro. */
export const ENTRE = {
  /** Como ela é: cor e roupas vão como número (ver `cifra`); `a` é o apelido da lista do jogo. */
  ficha: { cor: id, sexo: int(0, 1), idade: int(0, 2), roupa: lista(id, 0, 8), batom: int(0, 6), peso: int(-10, 10), a: int(0, 7) },
  anda: { x: num(-3, 3), z: num(-3, 3) },
  /** oi, dança, pulo, coração, palmas, gira */
  gesto: { g: int(0, 5) },
  fruta: { f: int(0, 3) },
  /** vamos, joga, pegou, caiu, parou; `n` é a conta. */
  bola: { q: int(0, 4), n: int(0, 9999) },
  pausa: { v: int(0, 1) },
  /** Passeio: lugar (0 quintal, 1 parquinho) e brinquedo (-1 = nenhum). Quem entrou pede, quem chamou decide. */
  brinca: { l: int(0, 1), b: int(-1, 3) },
  /** Joguinho para duas: qual (lista em src/dupla/jogos.ts), dificuldade, fase e o número da rodada. */
  jogo: { j: int(0, 31), n: int(0, 2), f: int(0, 11), v: int(0, 9999) },
  /** Dentro do joguinho: o assunto, a rodada e poucos números (pontos, carro, largada, chegada). Jogo novo não precisa mudar o servidor. */
  dado: { q: int(0, 31), v: int(0, 9999), s: lista(num(-1e6, 1e6), 0, 16) },
  /** No brinquedo: um impulso, trocar quem empurra, quantas vezes já foram, e como ele está. */
  impulso: {}, troca: {}, conta: { n: int(0, 9999) },
  estado: { b: int(0, 3), s: lista(num(-1e4, 1e4), 1, 12) },
};
/** Do celular para o servidor. */
export const PEDE = { chama: {}, entra: { c: codigo }, volta: { k: chave }, sinal: { n: int(0, 1e9) }, tchau: {} };
/** Do servidor para o celular. */
export const DIZ = {
  sala: { c: codigo, k: chave }, junto: { k: chave, lado: int(0, 1) }, voltou: { junto: int(0, 1) }, nao: { q: int(0, 4) }, sinal: { n: int(0, 1e9) },
  sumiu: {}, apareceu: {}, fim: {},
};
/** Motivos de um `nao`. */
export const NAO = { codigo: 0, espera: 1, cheio: 2, venceu: 3, acabou: 4 };

/** Devolve a mensagem só com os campos da lista, ou nulo se algo estiver fora dela. */
export function limpa(tipos, m) {
  if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string' || !Object.hasOwn(tipos, m.t)) return null;
  const campos = tipos[m.t];
  const nomes = Object.keys(campos);
  if (Object.keys(m).length !== nomes.length + 1) return null;
  const s = { t: m.t };
  for (const n of nomes) {
    if (!Object.hasOwn(m, n) || !campos[n](m[n])) return null;
    s[n] = m[n];
  }
  return s;
}
export function le(tipos, texto) {
  if (typeof texto !== 'string' || texto.length > TAMANHO) return null;
  try { return limpa(tipos, JSON.parse(texto)); } catch { return null; }
}
/** Transforma o nome de uma cor ou roupa do jogo num número: assim nenhum texto viaja. São centenas de roupas, então 32 bits para duas não darem o mesmo número. */
export function cifra(id) {
  if (!id) return 0;
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return h || 1;
}
