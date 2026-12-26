import * as THREE from 'three';
import { CABECA, ROSTO } from './pecas-cabeca';
import { CORPO, COSTAS, PESCOCO, type Corte } from './pecas-corpo';
import { LENDARIAS } from './pecas-lenda';
import { MAOS, PES } from './pecas-patas';
import type { Parte } from './dados';

/** Onde a peça fica presa. */
export type Onde = 'cabeca' | 'tronco' | 'braco' | 'mao' | 'pe';
/** Um pedaço da roupa. corte: usa a malha do próprio corpo; firme: ponto da pele que ele acompanha sem esticar; cobre: até onde a luva esconde a pata. */
export interface Pedaco { g: THREE.BufferGeometry; m: THREE.Material; em: Onde; firme?: [number, number, number]; corte?: Corte; cobre?: number }
export interface Tinta { a: string; b: string; c: string; est: string; extra?: unknown }
export type Faz = (t: Tinta) => Pedaco[];
/** Todos os formatos, por parte do corpo. */
const DA_LOJA: Record<Parte, Record<string, Faz>> = { cabeca: CABECA, rosto: ROSTO, corpo: CORPO, pescoco: PESCOCO, maos: MAOS, pes: PES, costas: COSTAS };
export const FORMATOS = Object.fromEntries((Object.keys(DA_LOJA) as Parte[]).map((p) => [p, { ...DA_LOJA[p], ...LENDARIAS[p] }])) as Record<Parte, Record<string, Faz>>;
