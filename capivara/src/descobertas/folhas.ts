/** As figuras do caderno: uma folha por coleção (cinco por linha), tiradas do modelo de verdade. Só o teste usa: node testes/descobertas.cjs folhas. */
import type { Object3D, Points } from 'three';
import { tira, traca } from '../foto';
import { monta } from './kit';
import { busca } from './lista';

export const COLUNAS = 5, LADO = 148;
export async function folha(id: string): Promise<string> {
  const c = await busca(id), t = document.createElement('canvas'); t.width = COLUNAS * LADO; t.height = Math.ceil(c.l.length / COLUNAS) * LADO;
  const x = t.getContext('2d')!; x.imageSmoothingQuality = 'high';
  c.l.forEach((_, i) => { const f = traca(tira(null as never, { nome: `${id}${i}`, faz: () => { const g = monta(c, i), luz: Object3D[] = []; g.traverse((o) => { if ((o as Points).isPoints) luz.push(o); }); luz.forEach((o) => o.removeFromParent()); return g; }, rx: 0.16, ry: -0.32, exata: true })); x.drawImage(f, (i % COLUNAS) * LADO, Math.floor(i / COLUNAS) * LADO, LADO, LADO); });
  return t.toDataURL('image/webp', 0.86);
}
