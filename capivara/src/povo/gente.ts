/** Quem mora na cidade: nome, jeito, roupa, trabalho e o que faz em cada hora do dia. Lugares medidos a partir do meio do bairro. */
import type { Peca, Raca, Roupinha } from './bicho';
import * as C from './coisas';

export type Hora = 'manha' | 'tarde' | 'noite';
export type Faz = 'varre' | 'rastela' | 'rega' | 'passeia' | 'acena' | 'conversa' | 'mostra' | 'segura' | 'le' | 'treina' | 'senta' | 'brinca' | 'ora';
/** Onde fica [x, z, para onde olha], o que faz e, se passeia, por onde. `com` é com quem conversa. */
export interface Turno { onde: [number, number, number]; faz: Faz; rota?: [number, number][]; com?: string }
/** Pedido simples: achar as coisas que caíram por perto. */
export interface Ajuda { peca: 'laranja' | 'botao' | 'concha' | 'muda'; quantas: number }
export interface Morador {
  id: string; nome: string; bairro: number; raca: Raca; cor?: string; tinge?: number; tam: number; cabeca?: number; roupa?: Roupinha; veste: Peca[];
  /** O que leva na mão enquanto trabalha (`sempre`: não larga nunca). */ mao?: Peca[]; sempre?: boolean;
  manha: Turno; tarde: Turno; noite: Turno; ajuda?: Ajuda;
}
/** A posição de cada um em `BAIRROS` (vila.ts); primeiro as Viagens e a Avenida. */
const [VIAGEM, AVENIDA, SHOP, CENTRO, PARQUE, PRAIA] = [0, 1, 2, 3, 4, 5];
/** Do mais importante de cada bairro para o que some primeiro no celular simples. */
/** A foto do rosto de cada um. */
export const rosto = (id: string): string => `./amigos/viz_${id}.webp`;
export const GENTE: Morador[] = [
  { id: 'rubi', nome: 'Rubi', bairro: SHOP, raca: 'raposa', tam: 0.4, roupa: { jeito: 2, cor: 0xc9a5d8, barra: 0xfff1dc }, veste: [C.fitaMetrica(), C.flor(0xf2a2b6)], mao: [C.vassoura()],
    manha: { onde: [-0.7, 1.45, 0.35], faz: 'varre' }, tarde: { onde: [-0.7, 1.45, 0.35], faz: 'acena' }, noite: { onde: [-0.7, 1.45, 0.35], faz: 'varre' }, ajuda: { peca: 'botao', quantas: 4 } },
  { id: 'nuvem', nome: 'Dona Nuvem', bairro: SHOP, raca: 'ovelha', tam: 0.4, tinge: 0xf6ead9, roupa: { jeito: 2, cor: 0x8fc5b4, barra: 0xfff1dc }, veste: [C.lencinho(0xe98c86, 0xfff4e4)], mao: [C.caixote(0xc99a63, 'roupa')],
    manha: { onde: [1.24, 1.58, -0.1], faz: 'segura' }, tarde: { onde: [2.8, 1.5, -0.25], faz: 'segura' }, noite: { onde: [1.24, 1.58, -0.1], faz: 'acena' } },
  { id: 'nino', nome: 'Nino', bairro: SHOP, raca: 'macaco', tam: 0.36, cabeca: 1.06, roupa: { jeito: 1, cor: 0x6fa6d6, barra: 0xfff1dc }, veste: [C.bone(0xe07a55, 0xf5d58a)], mao: [C.caixote(0xd8aa70, 'pacote')],
    manha: { onde: [0.68, -3.2, 0], faz: 'passeia', rota: [[0.68, -3.2], [0.68, 1.55]] }, tarde: { onde: [0.68, 1.55, 0], faz: 'passeia', rota: [[0.68, 1.55], [0.68, -3.2]] }, noite: { onde: [0.68, 1.5, -0.2], faz: 'acena' } },
  { id: 'bambu', nome: 'Seu Bambu', bairro: CENTRO, raca: 'panda', tam: 0.42, roupa: { jeito: 2, cor: 0x7fb069, barra: 0xfff1dc }, veste: [C.boina(0x9c6b46)], mao: [C.vassoura()],
    manha: { onde: [0.66, 1.5, -0.1], faz: 'varre' }, tarde: { onde: [0.66, 1.5, -0.1], faz: 'conversa', com: 'bento' }, noite: { onde: [0.66, 1.5, -0.1], faz: 'varre' }, ajuda: { peca: 'laranja', quantas: 5 } },
  { id: 'calma', nome: 'Dona Calma', bairro: CENTRO, raca: 'preguica', tam: 0.42, roupa: { jeito: 3, cor: 0xe3a7ad, barra: 0xfff1dc }, veste: [C.flor(0xf7e08c, -0.3)], mao: C.regador(0x7ab6c9),
    manha: { onde: [-0.4, -3.0, -0.75], faz: 'rega' }, tarde: { onde: [-0.4, -3.0, -0.75], faz: 'rega' }, noite: { onde: [-0.4, -3.0, 0.2], faz: 'ora' } },
  { id: 'lili', nome: 'Professora Lili', bairro: CENTRO, raca: 'coelho', tam: 0.4, tinge: 0xf3d9c6, roupa: { jeito: 1, cor: 0xf0c869, barra: 0xfff1dc }, veste: [C.oculos(0xb0553f), C.gravatinha(0x6fa6a0)], mao: [C.livro(0xc65a4d)],
    manha: { onde: [2.9, 1.5, -0.3], faz: 'acena' }, tarde: { onde: [2.9, 1.5, -0.3], faz: 'le' }, noite: { onde: [2.9, 1.5, -0.3], faz: 'le' } },
  { id: 'bento', nome: 'Vô Bento', bairro: CENTRO, raca: 'capi', cor: 'cinza', tam: 0.41, roupa: { jeito: 3, cor: 0x7f8fb5, barra: 0xf3e3c4 }, veste: [C.boina(0x6d7fa8), C.lencoPescoco(0xd8b27a)], mao: [C.bengala()], sempre: true,
    manha: { onde: [-0.66, 1.55, 0], faz: 'passeia', rota: [[-0.66, 1.55], [-2.9, 1.58]] }, tarde: { onde: [-0.62, 1.55, 0], faz: 'conversa', com: 'bambu' }, noite: { onde: [-0.66, 1.5, 0.2], faz: 'acena' } },
  { id: 'tonico', nome: 'Seu Tonico', bairro: PARQUE, raca: 'jumento', tam: 0.42, tinge: 0xf0cda6, roupa: { jeito: 1, cor: 0xd98a6a, barra: 0xfff1dc }, veste: [C.chapeuPalha(0x7aa36a), C.lencoPescoco(0x7aa36a)], mao: [C.rastelo()],
    manha: { onde: [0.8, 1.52, -0.2], faz: 'rastela' }, tarde: { onde: [0.8, 1.52, -0.2], faz: 'rastela' }, noite: { onde: [0.8, 1.52, -0.2], faz: 'acena' }, ajuda: { peca: 'muda', quantas: 4 } },
  { id: 'leoncio', nome: 'Professor Leôncio', bairro: PARQUE, raca: 'leao', tam: 0.42, roupa: { jeito: 1, cor: 0x5fa8a0, barra: 0xfff1dc }, veste: [C.faixa(0xe8695a), C.apito(0xe8695a)],
    manha: { onde: [0.66, 0.35, -0.1], faz: 'treina' }, tarde: { onde: [0.66, 0.35, -0.1], faz: 'treina' }, noite: { onde: [0.66, 0.35, -0.1], faz: 'acena' } },
  { id: 'bia', nome: 'Bia', bairro: PARQUE, raca: 'capi', cor: 'mel', tam: 0.31, cabeca: 1.15, roupa: { jeito: 1, cor: 0xf0a9bd, barra: 0xfff4e4 }, veste: [C.flor(0xfff0f4, 0.32, 1.78, 0.18)], mao: [C.baloes()],
    manha: { onde: [-0.7, 1.55, 0.4], faz: 'mostra' }, tarde: { onde: [-0.7, 1.55, 0.4], faz: 'mostra' }, noite: { onde: [-0.7, 1.55, 0.3], faz: 'mostra' } },
  { id: 'teo', nome: 'Téo', bairro: PARQUE, raca: 'capi', cor: 'chocolate', tam: 0.31, cabeca: 1.15, roupa: { jeito: 1, cor: 0x9ec6e6, barra: 0xfff4e4 }, veste: [C.bone(0x6f9c62, 0xf3d47c)],
    manha: { onde: [-0.36, -0.75, 0.2], faz: 'brinca' }, tarde: { onde: [-0.36, -0.75, 0.2], faz: 'brinca' }, noite: { onde: [-0.36, -0.75, 0.2], faz: 'senta' } },
  { id: 'tuca', nome: 'Dona Tuca', bairro: PRAIA, raca: 'tartaruga', tam: 0.41, veste: [C.chapeuPalha(0xe8705f, 0.1)], mao: [C.cocoGelado()],
    manha: { onde: [0.76, 1.5, -0.1], faz: 'mostra' }, tarde: { onde: [0.76, 1.5, -0.1], faz: 'mostra' }, noite: { onde: [0.76, 1.5, -0.1], faz: 'acena' } },
  { id: 'duda', nome: 'Duda', bairro: PRAIA, raca: 'raposa', tam: 0.4, tinge: 0xffe3c2, roupa: { jeito: 1, cor: 0xe0685a, barra: 0xfff4e4 }, veste: [C.bone(0xf5d06a, 0xe0685a), C.apito(0xf5d06a)],
    manha: { onde: [-0.66, 1.5, 0], faz: 'passeia', rota: [[-0.66, 1.52], [-2.9, 1.58]] }, tarde: { onde: [-0.7, 1.5, 0.3], faz: 'acena' }, noite: { onde: [-0.7, 1.5, 0.3], faz: 'acena' } },
  { id: 'luli', nome: 'Luli', bairro: PRAIA, raca: 'macaco', tam: 0.31, cabeca: 1.15, tinge: 0xffe8d0, roupa: { jeito: 1, cor: 0x8ecfc0, barra: 0xfff4e4 }, veste: [C.escuros(0xe8705f)], mao: [C.sorvete(0xf4a9bb)],
    manha: { onde: [-0.64, -0.6, 0.3], faz: 'mostra' }, tarde: { onde: [-0.64, -0.6, 0.3], faz: 'mostra' }, noite: { onde: [-0.64, -0.6, 0.3], faz: 'mostra' }, ajuda: { peca: 'concha', quantas: 4 } },
  { id: 'zeca', nome: 'Zeca', bairro: AVENIDA, raca: 'panda', tam: 0.41, roupa: { jeito: 2, cor: 0xd9654f, barra: 0xfff1dc }, veste: [C.bone(0xfff1dc, 0xd9654f)], mao: [C.vassoura()],
    manha: { onde: [-0.72, 1.5, 0.25], faz: 'varre' }, tarde: { onde: [-0.72, 1.5, 0.25], faz: 'acena' }, noite: { onde: [-0.72, 1.5, 0.25], faz: 'acena' } },
  { id: 'flora', nome: 'Flora', bairro: AVENIDA, raca: 'ovelha', tam: 0.4, tinge: 0xf8efe2, roupa: { jeito: 2, cor: 0xffffff, barra: 0x8fcbb8 }, veste: [C.lencinho(0xffffff, 0x8fcbb8)], mao: [C.livro(0x5fa8a0)],
    manha: { onde: [0.68, -3.0, 0], faz: 'passeia', rota: [[0.68, -3.0], [0.68, 1.5]] }, tarde: { onde: [0.68, 1.5, 0], faz: 'passeia', rota: [[0.68, 1.5], [0.68, -3.0]] }, noite: { onde: [0.68, -2.9, -0.2], faz: 'acena' } },
  { id: 'rui', nome: 'Rui', bairro: AVENIDA, raca: 'raposa', tam: 0.4, tinge: 0xffe3c2, roupa: { jeito: 1, cor: 0x4f86b8, barra: 0xfff1dc }, veste: [C.lencoPescoco(0xf0b64a)], mao: [C.balde(0xe0ac3f)],
    manha: { onde: [2.85, 1.5, -0.3], faz: 'segura' }, tarde: { onde: [2.85, 1.5, -0.3], faz: 'acena' }, noite: { onde: [2.85, 1.5, -0.3], faz: 'acena' } },
  { id: 'iris', nome: 'Comandante Íris', bairro: VIAGEM, raca: 'coelho', tam: 0.41, tinge: 0xe9e2da, roupa: { jeito: 1, cor: 0x3f6f96, barra: 0xf2c14e }, veste: [C.bone(0x3f6f96, 0xf2c14e), C.lencoPescoco(0xfff1dc)],
    manha: { onde: [-0.72, 1.5, 0.25], faz: 'acena' }, tarde: { onde: [-0.72, 1.5, 0.25], faz: 'acena' }, noite: { onde: [-0.72, 1.5, 0.25], faz: 'acena' } },
  { id: 'cosmo', nome: 'Cosmo', bairro: VIAGEM, raca: 'macaco', tam: 0.38, cabeca: 1.06, roupa: { jeito: 1, cor: 0xf0964a, barra: 0xfff1dc }, veste: [C.oculos(0x3f6f96)], mao: [C.livro(0x3a3f78)],
    manha: { onde: [2.95, 1.5, -0.3], faz: 'le' }, tarde: { onde: [2.95, 1.5, -0.3], faz: 'mostra' }, noite: { onde: [2.95, 1.5, -0.3], faz: 'acena' } },
  { id: 'vera', nome: 'Vera', bairro: VIAGEM, raca: 'tartaruga', tam: 0.4, veste: [C.chapeuPalha(0xd9654f, 0.1), C.lencoPescoco(0x8fc4d8)], mao: [C.caixote(0xc98a5a, 'pacote')],
    manha: { onde: [0.68, -3.1, 0], faz: 'passeia', rota: [[0.68, -3.1], [0.68, 1.5]] }, tarde: { onde: [0.68, 1.5, 0], faz: 'passeia', rota: [[0.68, 1.5], [0.68, -3.1]] }, noite: { onde: [0.68, 1.5, -0.2], faz: 'acena' } },
];
export function hora(): Hora {
  const q = new URLSearchParams(location.search).get('hora'), h = q ? Number(q) : new Date().getHours();
  return h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
}
