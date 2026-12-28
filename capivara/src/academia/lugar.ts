/** O cenário da academia da praça: o galpãozinho aberto e, para a bicicleta, a ciclovia no meio das árvores. */
import * as THREE from 'three';
import { chaoLargo } from '../leve/chao';
import type { Cenario } from '../cenarios';
import { Obra } from '../festas/obra';
import { ipe, mata } from '../parque/pecas';
import { TRECHO, galpao, trecho } from './pecas';

export interface Praca extends Cenario { galpao: THREE.Group; passeio: THREE.Group; trechos: THREE.Group[] }
type Planta = [string, number, number, number];

export function academia(): Praca {
  const g = new THREE.Group();
  const grama = new THREE.Mesh(chaoLargo(42), new THREE.MeshStandardMaterial({ color: 0x57a52c, roughness: 1 }));
  grama.rotation.x = -Math.PI / 2;
  grama.position.y = -0.004;
  grama.receiveShadow = true;
  // árvores e morros ao longe, para os dois lugares
  const longe: Planta[] = [];
  for (let i = 0; i < 22; i++) { const a = -2.35 + (i / 21) * 3.5; const r = 21 + (i % 3) * 2.8; longe.push([['tree_a_far', 'pine_a_far', 'tree_b_far', 'tree_c_far', 'pine_b_far'][i % 5], 0.72 + (i % 4) * 0.1, Math.sin(a) * r, -Math.cos(a) * r + 2]); }
  const m = new Obra();
  for (const [x, z, r, c] of [[-17, -31, 11, 0x8bb978], [2, -36, 13, 0x7fb084], [20, -32, 11, 0x93bd76], [-33, -16, 11, 0x82b27e]]) m.cor(c, 1).geo(new THREE.SphereGeometry(r, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.Matrix4().makeScale(1.25, 0.52, 0.7).setPosition(x, -0.4, z));

  const praca = new THREE.Group();
  const o = new Obra();
  galpao(o);
  ipe(o, -4.6, -6.6, 1.1); ipe(o, 5.4, -7.2, 1.15, 0xe58fb0);
  o.cor(0xe3cfa2, 1, 'pedra').cubo(2.1, 0.03, 7, 0, -0.012, 6.6, 0, 0, 0, 0.004);
  const perto: Planta[] = [['tree_a', 0.6, -7.6, -5.4], ['tree_c', 0.6, 8.2, -4.8], ['bush_a', 0.7, -3.9, -2.9], ['bush_b', 0.66, 4.0, -3.0], ['bush_b', 0.6, -4.4, 0.6], ['bush_a', 0.62, 4.5, 0.9], ['bush_a', 0.66, -1.7, -3.4], ['bush_b', 0.6, 1.8, -3.5]];
  const flores: Planta[] = [];
  let s = 9;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; flores.length < 26 && i < 200; i++) { const [x, z] = [(r() - 0.5) * 11, -4 + r() * 9]; if ((Math.abs(x) < 3.6 && z > -2.8 && z < 3.6) || Math.abs(x) < 1.4) continue; flores.push([['grass_a', 'flower_a', 'clover', 'flower_b'][i % 4], 0.19, x, z]); }
  praca.add(o.fecha(), mata(perto, true), mata(flores, false));

  // três trechos iguais que se revezam: uma malha só para os três
  const passeio = new THREE.Group();
  const t = new Obra();
  trecho(t);
  const um = new THREE.Group();
  const verdes: Planta[] = [];
  const nomes = ['tree_a', 'tree_c', 'pine_a', 'tree_b', 'tree_d'];
  for (let i = 0; i < 9; i++) verdes.push([nomes[i % 5], 0.5 + (i % 3) * 0.07, -5.6 - (i % 3) * 1.9, -TRECHO / 2 + 1.4 + i * 2.9]);
  for (let i = 0; i < 8; i++) verdes.push([i % 2 ? 'bush_a' : 'bush_b', 0.55 + (i % 3) * 0.06, -4.1 - (i % 2) * 0.5, -TRECHO / 2 + 2.7 + i * 3.2]);
  um.add(t.fecha(), mata(verdes, false));
  const trechos = [1, 0, -1].map((k) => { const c = k === 1 ? um : um.clone(); c.position.z = k * TRECHO; passeio.add(c); return c; });
  passeio.visible = false;
  g.add(grama, m.fecha(), mata(longe, false), praca, passeio);
  return { grupo: g, ceu: 0x5bbcf2, galpao: praca, passeio, trechos };
}
