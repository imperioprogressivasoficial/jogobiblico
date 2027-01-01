/** O que vai na cabeça do Príncipe: a coroa ou o chapéu de um lugar que ele já ajudou. Na história ele usa sempre a coroa. */
import type * as THREE from 'three';
import { coroaDe } from './coroa';
import type { Lugar } from './dados';
import type { Lulu } from './lulu';
import { JEITOS } from './pedidos/bichinhos';
import { obra } from './pedidos/lugares';

/** Onde cada chapéu assenta entre as orelhas dele: tamanho, altura e para a frente. */
const ASSENTA: Record<Lugar, [tam: number, y: number, z: number]> = { glasgow: [1.12, 0.02, -0.01], paris: [1.15, 0.01, -0.01], veneza: [0.98, -0.01, -0.01], egito: [1.05, 0.05, -0.02], toquio: [1.42, 0.0, -0.03], islandia: [1.05, 0.05, -0.02], novayork: [1.1, 0.02, -0.02], australia: [0.98, -0.02, -0.01], china: [0.98, 0.01, -0.01], oficina: [1.1, -0.02, -0.02], castelo: [1.5, 0.02, 0.0] };
export const moda = { /** O chapéu escolhido ('' = a coroa). */ chapeu: '' as '' | Lugar, /** Está num capítulo da história. */ historia: false };
export const naCabeca = (): '' | Lugar => (moda.historia ? '' : moda.chapeu);
/** Veste o que é para vestir agora. `coroa` diz se ele já tem a coroa de volta. */
export function veste(l: Lulu, coroa: boolean): void {
  const q = coroa ? naCabeca() : '', achou = (n: string) => l.topo.children.find((o) => o.name === n); let c = achou('coroa'); if (!c && coroa && !q) { c = coroaDe(l); c.name = 'coroa'; } if (c) c.visible = coroa && !q;
  for (const o of l.topo.children) if (o.name.startsWith('chapeu_')) o.visible = o.name === `chapeu_${q}`;
  if (q && !achou(`chapeu_${q}`)) { const g: THREE.Group = obra(JEITOS[q].chapeu), [s, y, z] = ASSENTA[q]; g.name = `chapeu_${q}`; g.scale.setScalar(s); g.position.set(0, y, z); g.rotation.x = -0.08; l.topo.add(g); }
}
