/** O colete salva-vidas: gominhos amarelos, duas cintas e as fivelas. Só aparece no surfe, não está na loja. */
import type { Roupa } from '../catalogo';
import { massa, pano } from '../estampas';
import { chapa, cola, F, fita, tor, torN } from '../modela';
import { FORMATOS, type Pedaco } from '../pecas';

FORMATOS.corpo.salvavidas = (t) => {
  const cinta = (y: number): Pedaco => ({ g: fita(Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * 2 * Math.PI, z = a > Math.PI ? a - 2 * Math.PI : a; return { p: tor(z, y, 0.1), n: torN(z, y) }; }), 0.062, 0.026, { fecha: true }), m: pano({ a: t.b }), em: 'tronco' });
  const fivela = (y: number): Pedaco => { const p = tor(0, y, 0.125); return { g: cola(chapa(F.caixa(0.15, 0.1, 0.025), 0.03), p, torN(0, y)), m: massa(t.c, { rug: 0.4 }), em: 'tronco', firme: [p.x, p.y, p.z] }; };
  return [...FORMATOS.corpo.colete(t), cinta(0.5), cinta(0.74), fivela(0.5), fivela(0.74)];
};
export const COLETE: Roupa = { id: 'praia_colete', parte: 'corpo', nome: 'Colete salva-vidas', preco: 0, nivel: 1, para: 'todos', forma: 'salvavidas', a: 'amarelo', b: 'marinho', c: 'coral', est: 'liso' };
