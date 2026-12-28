/** Figurino das histórias da TV: túnica, lenço, coroa, elmo e barba, para os bichos fazerem o papel das pessoas. */
import type { Obra } from '../festas/obra';
import { lenco } from '../fe/pecas';
import { OSSO, type Peca, type Raca, type Roupinha } from '../povo/bicho';
import { naCabeca } from '../povo/coisas';

export interface Ficha { raca: Raca; cor?: string; tinge?: number; roupa?: Roupinha; veste?: Peca[]; tam?: number; cabeca?: number }
const M = Math.PI;
/** Túnica comprida, com a barra de outra cor. */
export const tunica = (cor: number, barra = 0xf3e3c4): Roupinha => ({ jeito: 1, cor, barra, manga: 0.52, pe: 0.13 });
export const LISTRADA: Roupinha = { ...tunica(0xd8483f, 0xf6e2b0), listras: true };
export const pano = (cor: number, fita: number): Peca => naCabeca((o) => o.em(0, 1.9, 0, () => lenco(cor, fita)(o)));
/** Véu das moças: cobre o alto e cai atrás, com uma faixinha. */
export const veu = (cor: number, fita: number): Peca => naCabeca((o) => o.em(0, 1.5, -0.07, () => { o.cor(cor, 0.92, 'pano').geoMeia(0.565, 0, 0, 0, -0.16).bola(0.44, 0, -0.42, -0.3, 1.02, 1.05, 0.42, 0.16, 0, 0, 20).cor(fita, 0.8, 'pano').aro(0.55, 0.026, 0, 0.13, 0.02, M / 2 - 0.5, 0, 0, M * 2, 30); }));
export const faixinha = (cor: number): Peca => naCabeca((o) => o.cor(cor, 0.9, 'pano').em(0, 1.655, 0.02, () => o.aro(0.505, 0.042, 0, 0, 0, M / 2, 0, 0, M * 2, 30, 1.02, 0.98, 1.5), 0, 1, -0.16));
export function coroa(o: Obra): void { o.cor(0xf3c544, 0.28, 'liso', 0.08).torno([[0.33, 0], [0.35, 0.01], [0.36, 0.13], [0.34, 0.14], [0.32, 0.13], [0.31, 0.01]], 0, 0, 0, 30); for (let i = 0; i < 8; i++) { const a = (i / 8) * M * 2; o.cor(0xf3c544, 0.28, 'liso', 0.08).tubo(0.004, 0.062, 0.16, Math.sin(a) * 0.345, 0.12, Math.cos(a) * 0.345, Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12, 8).cor([0xd8483f, 0x4b8fd0, 0x67ad4a, 0xb667c4][i % 4], 0.2).bola(0.036, Math.sin(a) * 0.36, 0.07, Math.cos(a) * 0.36, 1, 1, 1, 0, 0, 0, 10); } }
export const reino = (): Peca => naCabeca((o) => o.em(0, 1.72, -0.02, () => coroa(o), 0, 1.08, -0.1));
export const tiara = (): Peca => naCabeca((o) => o.em(0, 1.72, 0.04, () => { o.cor(0xf3c544, 0.28, 'liso', 0.08).aro(0.44, 0.024, 0, 0, 0, M / 2, 0, 0, M * 2, 30); for (let i = -3; i <= 3; i++) o.cor(0xf3c544, 0.28, 'liso', 0.08).tubo(0.004, 0.04, 0.2 - Math.abs(i) * 0.035, Math.sin(i * 0.24) * 0.44, 0.01, Math.cos(i * 0.24) * 0.44, 0.1, 0, 0, 8); o.cor(0x5fc0e0, 0.15).bola(0.045, 0, 0.08, 0.46, 1, 1.2, 0.7, 0, 0, 0, 12); }, 0, 1, -0.12));
/** Barbicha branca de gente mais velha, embaixo da boca. */
export const barba = (cor = 0xf5f1e8): Peca => naCabeca((o) => { for (const [x, y, r] of [[0, 0.98, 0.13], [-0.13, 1.04, 0.09], [0.13, 1.04, 0.09], [0, 0.85, 0.09]]) o.cor(cor, 0.95, 'palha').bola(r, x, y, 0.56 - Math.abs(x) * 0.5, 1, 1.15, 0.6, 0.15, 0, 0, 14); });
export const cinto = (cor: number): Peca => ({ osso: OSSO.corpo, faz: (o) => o.cor(cor, 0.85, 'pano').aro(0.5, 0.035, 0, 0.62, 0.02, M / 2, 0, 0, M * 2, 30, 1, 1, 1.4) });
