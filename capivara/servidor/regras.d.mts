type Formas = Record<string, Record<string, (v: unknown) => boolean>>;
export const TAMANHO: number;
export const DESENHOS: number;
export const CODIGO: number;
export const NAO: { codigo: 0; espera: 1; cheio: 2; venceu: 3; acabou: 4 };
export type Ficha = { t: 'ficha'; cor: number; sexo: number; idade: number; roupa: number[]; batom: number; peso: number; a: number };
export type Entre =
  | Ficha | { t: 'anda'; x: number; z: number } | { t: 'gesto'; g: number } | { t: 'fruta'; f: number } | { t: 'bola'; q: number; n: number }
  | { t: 'pausa'; v: number } | { t: 'brinca'; l: number; b: number } | { t: 'jogo'; j: number; n: number; f: number; v: number } | { t: 'dado'; q: number; v: number; s: number[] } | { t: 'impulso' } | { t: 'troca' } | { t: 'conta'; n: number } | { t: 'estado'; b: number; s: number[] };
export type Pede = { t: 'chama' } | { t: 'entra'; c: number[] } | { t: 'volta'; k: string } | { t: 'sinal'; n: number } | { t: 'tchau' };
export type Diz =
  | { t: 'sala'; c: number[]; k: string } | { t: 'junto'; k: string; lado: number } | { t: 'voltou'; junto: number } | { t: 'nao'; q: number } | { t: 'sinal'; n: number }
  | { t: 'sumiu' } | { t: 'apareceu' } | { t: 'fim' };
export const ENTRE: Formas & { readonly _?: Entre };
export const PEDE: Formas & { readonly _?: Pede };
export const DIZ: Formas & { readonly _?: Diz };
export function limpa<T>(tipos: Formas & { readonly _?: T }, m: unknown): T | null;
export function le<T>(tipos: Formas & { readonly _?: T }, texto: unknown): T | null;
export function cifra(id: string): number;
