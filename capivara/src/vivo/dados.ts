/**
 * O cenário vivo: em cada lugar, o que responde ao toque e as cenas que podem acontecer ali (`vivo.ts` sabe fazer cada uma).
 * As caixas são [x, y, z] do canto de trás até o canto da frente. `ceu` e `chao` pegam o que sobrou do lado de fora.
 */
import type { Lugar } from '../cenarios';

type Caixa = [number, number, number, number, number, number];
export interface Ponto { id: string; c: Caixa[] | 'ceu' | 'chao'; f: string[]; /** Parede e chão de dentro: só quando o dedo não achou mais nada. */ fundo?: true }
const PAREDE: Caixa[] = [[-7, 1.2, -2.8, 7, 8, -2.62]], PISO: Caixa[] = [[-7, -0.1, -2.7, 7, 0.02, 6]];
const CEU: Ponto = { id: 'ceu', c: 'ceu', f: ['nuvemForma', 'arcoiris', 'balaoQuente', 'pipa', 'aviao'] };

export const PONTOS: Partial<Record<Lugar, Ponto[]>> = {
  igreja: [
    { id: 'cruz', c: [[-0.75, 1.9, -2.75, 0.75, 3.8, -2.3]], f: ['pombas', 'luz'] },
    { id: 'plantas', c: [[-1.35, 0, -2.5, -0.7, 1.25, -1.9], [0.7, 0, -2.5, 1.35, 1.25, -1.9]], f: ['joaninha', 'borboletas'] },
    { id: 'bancos', c: [[-3.6, 0, -1.95, -1.5, 1, 0.5], [1.5, 0, -1.95, 3.6, 1, 0.5]], f: ['biblia', 'musica'] },
    { id: 'tapete', c: [[-0.95, -0.05, 0.9, 0.95, 0.06, 3.8]], f: ['petalas', 'passos'] },
    { id: 'parede', c: PAREDE, f: ['sino', 'estrelas'], fundo: true },
    { id: 'chao', c: PISO, f: ['rato', 'ovelhinha', 'formigas'], fundo: true },
  ],
  escola: [
    { id: 'lousa', c: [[-1.45, 1.75, -2.75, 1.45, 3.35, -2.5]], f: ['lousa'] },
    { id: 'estante', c: [[-3.15, 0, -2.65, -1.2, 1.92, -1.9]], f: ['traca', 'joaninha'] },
    { id: 'urso', c: [[-2.3, 1.92, -2.45, -1.5, 2.6, -1.95]], f: ['dancaUrso'] },
    { id: 'janela', c: [[1.5, 2.3, -2.8, 3.1, 3.75, -2.5]], f: ['aviao', 'passarinhos'] },
    { id: 'mesa', c: [[0.9, 0, -2.45, 2.7, 1.55, -1.4]], f: ['maca', 'globo'] },
    { id: 'parede', c: PAREDE, f: ['estrelas', 'balao'], fundo: true },
    { id: 'chao', c: PISO, f: ['piao', 'formigas', 'passos'], fundo: true },
  ],
  mercado: [
    { id: 'freezer', c: [[-0.9, 0, -2.7, 0.9, 1.8, -1.8]], f: ['pinguim', 'picoles'] },
    { id: 'leites', c: [[-2.8, 0, -2.5, -0.95, 2.3, -0.7]], f: ['leites', 'picoles', 'joaninha'] },
    { id: 'sacos', c: [[0.95, 0, -2.5, 2.8, 2.3, -0.75]], f: ['pipocas', 'borboletas'] },
    { id: 'frutas', c: [[-2, 0, -0.85, -0.85, 1.1, 0.25]], f: ['maca', 'borboletas'] },
    { id: 'carrinho', c: [[0.5, 0, -0.2, 1.85, 0.9, 1.25]], f: ['carrinho'] },
    { id: 'caixa', c: [[1.2, 0, -0.95, 2.9, 1.15, 0.7]], f: ['moedas'] },
    { id: 'parede', c: PAREDE, f: ['balao', 'estrelas'], fundo: true },
    { id: 'chao', c: PISO, f: ['casca', 'pinguim', 'formigas', 'rato'], fundo: true },
  ],
  atelie: [
    { id: 'espelho', c: [[-0.2, 0, -2.5, 1.2, 2.8, -1.9]], f: ['espelho', 'borboletas'] },
    { id: 'prateleira', c: [[-2.6, 0, -2.6, -0.85, 2.5, -1.95]], f: ['novelo', 'joaninha'] },
    { id: 'carreteis', c: [[1.35, 1.7, -2.6, 3, 3.05, -2.35]], f: ['carreteis'] },
    { id: 'bandeiras', c: [[-3.4, 2.8, -2.6, 3.4, 3.5, -2.4]], f: ['musica'] },
    { id: 'costura', c: [[0.7, 0, -2.5, 3, 2.15, 0.45]], f: ['fita', 'botoes'] },
    { id: 'tapete', c: [[-1.4, -0.05, -1.3, 1.4, 0.05, 1.65]], f: ['passos', 'petalas'] },
    { id: 'parede', c: PAREDE, f: ['estrelas', 'balao'], fundo: true },
    { id: 'chao', c: PISO, f: ['rato', 'formigas'], fundo: true },
  ],
  parque: [
    { id: 'arvore', c: [[2.1, 0.9, -6.1, 4.8, 4.3, -3.1]], f: ['passarinhos', 'folhas'] },
    { id: 'escorrega', c: [[1.2, 0, -9.1, 3.3, 4.3, -3]], f: ['desliza', 'borboletas'] },
    { id: 'balanco', c: [[-4.5, 0, -7.2, 0.15, 3.5, -5.5]], f: ['pipa', 'abelha'] },
    { id: 'cerca', c: [[-14, 0, -9.6, 14, 1.2, -8.6]], f: ['musica'] },
    { ...CEU, f: [...CEU.f, 'passarinhos', 'folhas'] }, { id: 'chao', c: 'chao', f: ['formigas', 'sapo', 'toupeira', 'cogumelo', 'joaninha'] },
  ],
  academia: [
    { id: 'esteira', c: [[-3.3, 0, -2.4, -0.45, 1.15, 1]], f: ['ratoCorre'] },
    { id: 'bicicleta', c: [[0.75, 0, -2.2, 3.1, 1.75, 0.9]], f: ['sineta', 'passarinhos'] },
    { id: 'tenis', c: [[-1.2, 0, 1, 1.6, 0.42, 2.2]], f: ['tenisAnda'] },
    { id: 'cerca', c: [[-6, 0.6, -2.7, 6, 2.6, -2]], f: ['sol', 'musica'], fundo: true },
    CEU, { id: 'chao', c: 'chao', f: ['formigaForte', 'sapo', 'joaninha', 'formigas'] },
  ],
  praia: [
    { id: 'mar', c: [[-60, -0.4, -50, 60, 0.02, -4.6]], f: ['golfinho', 'peixes'], fundo: true },
    { id: 'guardasol', c: [[0.8, 0.5, -0.9, 3.7, 3, 1.5]], f: ['sombra', 'passarinhos'] },
    { id: 'balde', c: [[-2.2, 0, 2.1, -1.35, 0.55, 3.1]], f: ['caranguejoBalde'] },
    { id: 'bola', c: [[1.4, 0, 2, 2.3, 0.65, 3.1]], f: ['bola'] },
    CEU, { id: 'chao', c: 'chao', f: ['ostra', 'caranguejo', 'estrelaDoMar'] },
  ],
  medico: [
    { id: 'girafa', c: [[-1.6, 0.4, -2.75, -0.45, 3.6, -2.2]], f: ['regua'] },
    { id: 'formas', c: [[1.1, 2.35, -2.75, 2.2, 3.8, -2.55]], f: ['formas'] },
    { id: 'potes', c: [[0.8, 0.9, -2.75, 3.1, 2.15, -1.6]], f: ['coragem', 'remedio'] },
    { id: 'urso', c: [[-2.2, 0.75, -1.95, -1.35, 1.45, -1.3]], f: ['ursoDodoi'] },
    { id: 'janela', c: [[-0.45, 2.3, -2.8, 1.05, 3.75, -2.5]], f: ['passarinhos', 'borboletas'] },
    { id: 'parede', c: PAREDE, f: ['coracao', 'estrelas'], fundo: true },
    { id: 'chao', c: PISO, f: ['fita', 'rato'], fundo: true },
  ],
  horta: [
    { id: 'espantalho', c: [[-0.75, 0.8, -5, 0.75, 2.4, -4.3]], f: ['passarinhos'] },
    { id: 'galinheiro', c: [[-4, 0, -4.6, -1.25, 2.3, -2.2]], f: ['pintinhos', 'musica'] },
    { id: 'cerca', c: [[-8, 0, -6.6, 8, 1.35, -5.8]], f: ['musica'] },
    { id: 'chao', c: 'chao', f: ['minhoca', 'toupeira', 'abelha', 'passarinhos', 'sapo', 'joaninha', 'borboletas'] },
  ],
  cozinha: [{ id: 'parede', c: PAREDE, f: ['panelas', 'leites', 'borboletas'], fundo: true }],
  banho: [{ id: 'parede', c: PAREDE, f: ['bolhas', 'patinho'], fundo: true }],
  quarto: [{ id: 'parede', c: PAREDE, f: ['estrelas', 'cuco', 'aviao'], fundo: true }],
  quintal: [CEU, { id: 'chao', c: 'chao', f: ['sapo', 'toupeira', 'minhoca', 'cogumelo', 'formigas', 'joaninha'] }],
  vila: [CEU, { id: 'chao', c: 'chao', f: ['flores', 'sapo', 'minhoca', 'joaninha'] }],
  shopping: [{ id: 'ceu', c: 'ceu', f: ['balao', 'aviao'] }, { id: 'chao', c: 'chao', f: ['rato', 'passos'] }],
};
/** Quantas coisas respondem em cada lugar, contando cada cena diferente. */
export const quantas = (l: Lugar): number => new Set((PONTOS[l] ?? []).flatMap((p) => p.f)).size;
export const LUGARES_VIVOS = Object.keys(PONTOS) as Lugar[];
export const TODAS = LUGARES_VIVOS.reduce((n, l) => n + quantas(l), 0);

/** O que já foi achado: `igreja` → as cenas vistas ali. */
export type EstadoVivo = Record<string, string[]>;
export function lerVivo(v: unknown): EstadoVivo {
  const r: EstadoVivo = {}; if (!v || typeof v !== 'object') return r;
  for (const l of LUGARES_VIVOS) { const a = (v as Record<string, unknown>)[l]; if (!Array.isArray(a)) continue; const ok = new Set(PONTOS[l]!.flatMap((p) => p.f)), n = [...new Set(a.filter((x): x is string => typeof x === 'string' && ok.has(x)))]; if (n.length) r[l] = n; }
  return r;
}
export const achadas = (v: EstadoVivo, l: Lugar): number => v[l]?.length ?? 0;
export const somaVivo = (v: EstadoVivo): number => LUGARES_VIVOS.reduce((n, l) => n + achadas(v, l), 0);
