/** Para entrar no mar: o colete salva-vidas (gominhos amarelos, duas cintas e as fivelas) ou as boias de braço. Só aparecem no surfe, não estão na loja. */
import type { Roupa } from '../catalogo';
import { massa, pano } from '../estampas';
import { chapa, cola, F, fita, junta, noBraco, poe, sup, tor, torN } from '../modela';
import { FORMATOS, type Pedaco } from '../pecas';

FORMATOS.corpo.salvavidas = (t) => {
  const cinta = (y: number): Pedaco => ({ g: fita(Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * 2 * Math.PI, z = a > Math.PI ? a - 2 * Math.PI : a; return { p: tor(z, y, 0.1), n: torN(z, y) }; }), 0.062, 0.026, { fecha: true }), m: pano({ a: t.b }), em: 'tronco' });
  const fivela = (y: number): Pedaco => { const p = tor(0, y, 0.125); return { g: cola(chapa(F.caixa(0.15, 0.1, 0.025), 0.03), p, torN(0, y)), m: massa(t.c, { rug: 0.4 }), em: 'tronco', firme: [p.x, p.y, p.z] }; };
  return [...FORMATOS.corpo.colete(t), cinta(0.5), cinta(0.74), fivela(0.5), fivela(0.74)];
};
FORMATOS.corpo.boias = (t) => {
  const gomo = (onde: number, larg: number, gordo: number) => junta([1, -1].map((s) => poe(sup(34, 14, (u, v) => { const a = v * 2 * Math.PI; return noBraco(onde + Math.cos(a) * larg * 0.5, u * 2 * Math.PI, 0.17 + Math.sin(a) * gordo); }, { fecha: true, vira: false }), { e: [s, 1, 1] })));
  return [{ g: gomo(0.15, 0.13, 0.075), m: massa(t.a, { rug: 0.35 }), em: 'braco' }, { g: gomo(0.27, 0.12, 0.066), m: massa(t.b, { rug: 0.35 }), em: 'braco' }];
};
const peca = (id: string, nome: string, forma: string, a: string, b: string, c: string): Roupa => ({ id, parte: 'corpo', nome, preco: 0, nivel: 1, para: 'todos', forma, a, b, c, est: 'liso' });
export const COLETE = peca('praia_colete', 'Colete salva-vidas', 'salvavidas', 'amarelo', 'marinho', 'coral');
export const BOIAS = peca('praia_boias', 'Boias de braço', 'boias', 'coral', 'creme', 'coral');
